"""Chạy toàn bộ phép kiểm và gộp kết quả. Chạy: python3 ci/run.py [--profile quick|board|pr|release]

quick: kiểm file xuất. board: thêm mọi mô phỏng, hook tự chạy khi mạch đổi. pr: thêm test cấy lỗi. release: như pr, nhưng mục chưa xác minh cũng chặn.
Kết quả ở build/<profile>/summary.json, report.html và logs/. Mã thoát: 0 đạt, 1 thiết kế chưa đạt, 2 công cụ lỗi."""
import argparse, datetime, html, json, os, pathlib, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

GOC = pathlib.Path(__file__).resolve().parent.parent
PY = sys.executable
NHANH = {"devkit": ["tests/check_devkit.py"], "electrical": ["tests/electrical.py", "--json"], "jlcpcb": ["tests/jlcpcb.py", "--json"], "test_ci": ["tests/test_ci.py"]}
DAY_DU = {"logic": ["tests/logic.py"], "power": ["tests/power_scenarios.py", "--json"], "simulate": ["tests/simulate.py"]}
CO_JSON = {"jlcpcb": {"JLC-DAY", "JLC-KHE", "JLC-LO", "JLC-VANH", "JLC-LO-LO", "JLC-LO-DONG", "JLC-MEP", "JLC-BO", "JLC-GIA", "JLC-MASK", "JLC-IN"},
           "electrical": {"KN-CHAN-PHAT", "KN-CHAN-NGUON", "KN-CHAP-DONG", "KN-DAY-MANH", "KN-DAY-NHIET"},
           "power": {"MP-CHAY", "MP-J4-1M", "MP-BAT-CAP-XAU", "MP-CAU-DAO", "MP-TAI-NHAY", "MP-MOT-LUOT-9V", "MP-MOT-LUOT-12V", "MP-MOT-LUOT-15V", "MP-TUT-NGUON"}}
TRANG_THAI = ("ERROR", "FAIL", "NOT_VERIFIED", "WARN", "PASS")
NHAN = {"ERROR": "Công cụ lỗi", "FAIL": "Không đạt", "NOT_VERIFIED": "Chưa xác minh", "WARN": "Cảnh báo", "PASS": "Đạt"}


def jobs(profile):
    if profile == "quick":
        return NHANH
    if profile == "board":
        return {**DAY_DU, **NHANH}
    ten = re.findall(r"^    def (test_\w+)", (GOC / "tests/test_checkers.py").read_text(encoding="utf-8"), re.M)
    # Ca nặng nhất tự chia tiến trình nên cho chạy trước
    ten.sort(key=lambda t: "injected_faults" not in t)
    return {**{f"checker:{t}": ["tests/test_checkers.py", f"CheckerTests.{t}"] for t in ten}, **DAY_DU, **NHANH}


def run_job(ten, lenh, logs):
    t = time.time()
    try:
        r = subprocess.run([PY, *lenh], cwd=GOC, capture_output=True, text=True, timeout=1200, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1"})
        ma, ra, loi = r.returncode, r.stdout, r.stderr
    except subprocess.TimeoutExpired:
        ma, ra, loi = -1, "", "quá 20 phút"
    (logs / f"{ten.replace(':', '-')}.log").write_text(f"$ python3 {' '.join(lenh)}\n{ra}\n{loi}\nmã thoát {ma}\n", encoding="utf-8")
    return {"job": ten, "rc": ma, "giay": round(time.time() - t, 1), "lenh": "python3 " + " ".join(lenh), "out": ra, "err": loi}


def collect(kq, dinh_muc):
    """Gộp kết quả các job thành danh sách mục; thiếu mã, trùng mã hoặc trạng thái lạ đều là ERROR."""
    ra = []
    for j in kq:
        if j["job"] not in CO_JSON:
            dong = [l for l in (j["out"] + "\n" + j["err"]).splitlines() if l.strip()]
            tom = next((l for l in reversed(dong) if re.search(r"đạt|ĐẠT|Ran \d+|Error", l)), dong[-1] if dong else "không in gì")
            if j["rc"] > 0:  # nêu lỗi thật thay cho dòng tổng kết
                tom = "; ".join(l[4:].strip() for l in dong if l.startswith("LỖI ")) or tom
            ra.append({"id": j["job"], "status": "PASS" if j["rc"] == 0 else "ERROR" if j["rc"] < 0 else "FAIL", "reason": tom[:300], "lenh": j["lenh"]})
            continue
        try:
            muc = json.loads(j["out"]) if j["rc"] == 0 else None
            assert isinstance(muc, list) and all(m["status"] in TRANG_THAI and m["id"] and m["reason"] for m in muc)
        except (ValueError, AssertionError, KeyError, TypeError):
            ra.append({"id": j["job"], "status": "ERROR", "reason": f"mã thoát {j['rc']}, không đọc được kết quả: {j['err'][-200:]}", "lenh": j["lenh"]})
            continue
        ra += [{**m, "lenh": j["lenh"]} for m in muc]
        can = CO_JSON[j["job"]] | ({d["id"] for d in dinh_muc["ratings"]} if j["job"] == "electrical" else set())
        co = [m["id"] for m in muc]
        ra += [{"id": i, "status": "ERROR", "reason": "thiếu hoặc trùng kết quả", "lenh": j["lenh"]} for i in sorted(can) if co.count(i) != 1]
    return ra


def mark_known(muc, dinh_muc, mpn):
    """Lỗi đã có việc trong kế hoạch. Đổi linh kiện liên quan thì miễn trừ tự hết hiệu lực."""
    for m in muc:
        k = dinh_muc["known"].get(m["id"])
        if m["status"] == "FAIL" and k and all(mpn.get(r) == v for r, v in k["mpn"].items()):
            m["da_biet"] = k["viec"]


def exit_code(muc, profile):
    if not muc or any(m["status"] == "ERROR" for m in muc):
        return 2
    if profile == "release":
        return int(any(m["status"] in ("FAIL", "NOT_VERIFIED") for m in muc))
    return int(any(m["status"] == "FAIL" and "da_biet" not in m for m in muc))


def git(*a):
    return subprocess.run(["git", *a], cwd=GOC, capture_output=True, text=True).stdout.strip()


def report_html(s):
    e = lambda x: html.escape(str(x))
    dem = s["dem"]
    chan = dem["ERROR"] + dem["FAIL"] + dem["NOT_VERIFIED"]
    ket = f"Còn {chan} mục chặn đặt board" if chan else "Không còn mục nào chặn đặt board" if s["profile"] != "quick" else "Kiểm nhanh đạt, chưa chạy mô phỏng"
    muc = sorted(s["muc"], key=lambda m: TRANG_THAI.index(m["status"]))
    hang = "".join(f'<tr><td class="{m["status"]}">{NHAN[m["status"]]}</td><td><code>{e(m["id"])}</code></td><td>{e(m["reason"])}'
                   + (f'. <b>Việc {e(m["da_biet"])}.</b>' if "da_biet" in m else "") + (f' <span>Nguồn: {e(m["source"])}</span>' if m.get("source") else "") + "</td></tr>" for m in muc)
    return f"""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hardware CI: {e(ket)}</title>
<style>:root{{color-scheme:light dark}}body{{font:16px/1.5 system-ui,sans-serif;max-width:1080px;margin:0 auto;padding:24px 16px;color:light-dark(#1d2226,#e6e9eb);background:light-dark(#fff,#15191c)}}
h1{{font-size:1.6rem;line-height:1.25;margin:0 0 8px}}p{{margin:0 0 16px;max-width:75ch}}table{{border-collapse:collapse;width:100%}}td,th{{text-align:left;vertical-align:top;padding:8px 12px 8px 0;border-top:1px solid light-dark(#d5dadd,#343b40);overflow-wrap:anywhere}}
td:first-child{{white-space:nowrap;font-weight:600}}code{{font-size:.86em}}span{{color:light-dark(#59636a,#a0aab1)}}.ERROR,.FAIL{{color:light-dark(#b3261e,#ff8f87)}}.NOT_VERIFIED,.WARN{{color:light-dark(#8a5300,#f0b35a)}}.PASS{{color:light-dark(#1b6e3c,#7fd19b)}}
@media(max-width:600px){{thead{{display:none}}tr{{display:block;padding:10px 0;border-top:1px solid light-dark(#d5dadd,#343b40)}}td{{display:block;border:0;padding:0}}}}</style>
<h1>{e(ket)}</h1><p>{", ".join(f"{NHAN[t].lower()} {dem[t]}" for t in TRANG_THAI).capitalize()}. Đây là kiểm thiết kế và mô phỏng, chưa đo trên board thật.</p>
<p>Chạy {e(s["luc"])}, profile {e(s["profile"])}, {s["giay"]} giây, commit <code>{e(s["sha"][:10])}</code>{" và " + str(s["thay_doi"]) + " mục chưa commit" if s["thay_doi"] else ""}. Python {e(s["python"])}, {e(s["ngspice"])}.</p>
<table><thead><tr><th>Kết quả</th><th>Mã</th><th>Chi tiết</th></tr></thead><tbody>{hang}</tbody></table></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--profile", choices=("quick", "board", "pr", "release"), default="pr")
    profile = ap.parse_args().profile
    out = GOC / "build" / profile
    (out / "logs").mkdir(parents=True, exist_ok=True)
    for f in [*(out / "logs").glob("*.log"), out / "summary.json", out / "report.html"]:  # không để lẫn kết quả cũ
        f.unlink(missing_ok=True)
    t = time.time()
    dinh_muc = json.loads((GOC / "docs/ky-thuat/dinh-muc.json").read_text(encoding="utf-8"))
    viec = jobs(profile)
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 2) // 2)) as ex:
        kq = list(ex.map(lambda x: run_job(*x, out / "logs"), viec.items()))
    muc = collect(kq, dinh_muc)
    sys.path.insert(0, str(GOC / "tests"))
    from electrical import load_design
    mark_known(muc, dinh_muc, load_design(GOC)[1])
    try:
        ng = subprocess.run(["ngspice", "--version"], capture_output=True, text=True).stdout
        ng = (re.search(r"ngspice-\d+", ng) or ["ngspice không rõ bản"])[0]
    except OSError:
        ng = "không có ngspice"
    s = {"profile": profile, "luc": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"), "giay": round(time.time() - t), "sha": git("rev-parse", "HEAD"),
         "thay_doi": len(git("status", "--short").splitlines()), "python": sys.version.split()[0], "ngspice": ng,
         "dem": {x: sum(m["status"] == x for m in muc) for x in TRANG_THAI}, "muc": muc,
         "job": [{k: j[k] for k in ("job", "rc", "giay", "lenh")} for j in kq]}
    (out / "summary.json").write_text(json.dumps(s, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "report.html").write_text(report_html(s), encoding="utf-8")
    for m in muc:
        if m["status"] != "PASS":
            print(f"{NHAN[m['status']]:14}{m['id']:18}{m['reason']}" + (f" [{m['da_biet']}]" if "da_biet" in m else ""))
    ma = exit_code(muc, profile)
    print(f"{s['giay']} giây; " + ", ".join(f"{NHAN[x].lower()} {n}" for x, n in s["dem"].items()) + f"; mã thoát {ma}. Báo cáo: {out / 'report.html'}")
    sys.exit(ma)


if __name__ == "__main__":
    main()
