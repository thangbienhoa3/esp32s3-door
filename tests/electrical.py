"""Chập net, vai trò chân IC và định mức linh kiện. Chạy: python3 tests/electrical.py
Số liệu và nguồn nằm ở docs/ky-thuat/dinh-muc.json. Chỉ đọc file xuất trong fab/devkit/."""
import json, math, pathlib, sys
import xml.etree.ElementTree as ET
from collections import defaultdict

import copper

GOC = pathlib.Path(__file__).resolve().parent.parent
TEN = "fab/devkit/Door_face_terminal"
DAY_MIN = 0.2  # mm, đề xuất trong yeu-cau-kiem-thu.md, chưa duyệt


def result(id, status, reason, **k):
    return {"id": id, "status": status, "reason": reason, **k}


def load_design(root=GOC):
    dm = json.loads((root / "docs/ky-thuat/dinh-muc.json").read_text(encoding="utf-8"))
    r = ET.parse(root / f"{TEN}.xml").getroot()
    mpn = {c.get("ref"): c.findtext("value") for c in r.iter("comp")}
    chan = {(x.get("ref"), x.get("pin")): (n.get("name"), x.get("pintype")) for n in r.iter("net") for x in n.iter("node")}
    return dm, mpn, chan


def check_pins(dm, chan):
    """Như ERC, nhưng dùng loại chân thật của U3, U6 (thư viện cuprio đang khai passive)."""
    loai = {(r, p): t for r, ps in dm["pin_types"].items() for p, t in ps.items() if p != "nguon"}
    la = sorted(set(loai) - set(chan))
    theo = defaultdict(list)
    for k, (net, t) in chan.items():
        theo[net].append((k, loai.get(k, (t or "").split("+")[0])))
    co_nguon = set(dm["net_sources"]) | {n for n, ks in theo.items() if any(t in ("output", "power_out") for _, t in ks)}
    for _ in theo:  # nguồn đi tiếp qua hạt ferrite và cuộn cảm
        co_nguon |= {chan[r, q][0] for (r, p), (n, _) in chan.items() if n in co_nguon and r.startswith(("FB", "L")) for q in "12"}
    ten = lambda ks: ", ".join(".".join(k) for k in sorted(ks))
    day, doi = [], []
    for net, ks in sorted(theo.items()):
        phat = [k for k, t in ks if t in ("output", "power_out")]
        ba = [k for k, t in ks if t == "tri_state"]
        if len(phat) > 1 or phat and ba:
            day.append(f"{net}: {ten(phat + ba)} cùng đẩy")
        an = [k for k, t in ks if t == "power_in"]
        if an and net not in co_nguon:
            doi.append(f"{net}: {ten(an)} không có nguồn")
    if la:
        doi.append(f"không có trong netlist: {ten(la)}")
    return [result("KN-CHAN-PHAT", "FAIL" if day else "PASS", "; ".join(day) or "Không có hai đầu ra trên cùng net"),
            result("KN-CHAN-NGUON", "FAIL" if doi else "PASS", "; ".join(doi) or "Mọi chân nhận nguồn đều có nguồn")]


def check_copper(hinh, rong):
    chap = [f"{a} chạm {b} ở {lop} ({x:.2f}, {y:.2f})" for a, b, lop, (x, y) in copper.touching_nets(hinh)]
    manh = [f"{n}: {min(t):g} mm" for n, t in sorted(rong.items()) if min(t) < DAY_MIN - 1e-6]
    return [result("KN-CHAP-DONG", "FAIL" if chap else "PASS", "; ".join(chap) or f"{len(hinh)} net, không cặp nào chạm nhau"),
            result("KN-DAY-MANH", "WARN" if manh else "PASS", "; ".join(manh) or f"Không có dây dưới {DAY_MIN:g} mm")]


def trace_rise(amps, width, thick):
    """Độ tăng nhiệt (°C) của dây lớp ngoài theo IPC-2221: I = 0,048 × ΔT^0,44 × A^0,725, A tính bằng mil²."""
    return (amps / (0.048 * (width * thick / 0.0254 ** 2) ** 0.725)) ** (1 / 0.44)


def check_trace_heat(dm, rong):
    """Lấy bề rộng mảnh nhất, kể cả đoạn thắt ngắn. Không tính via, mảng đồng và nhiệt từ linh kiện bên cạnh."""
    d = dm["trace_currents"]
    thieu = sorted(set(d["amps"]) - set(rong))
    if thieu:
        return [result("KN-DAY-NHIET", "FAIL", f"không có dây: {', '.join(thieu)}", source=d["nguon"])]
    nong = {n: trace_rise(a, min(rong[n]), d["copper_mm"]) for n, a in d["amps"].items()}
    qua = [n for n in nong if not nong[n] <= d["max_rise_c"]]
    ke = lambda ns: "; ".join(f"{n} {d['amps'][n]:g} A, {min(rong[n]):g} mm: +{nong[n]:.1f} °C" for n in ns)
    return [result("KN-DAY-NHIET", "FAIL" if qua else "PASS", f"{ke(qua or [max(nong, key=nong.get)])} (cho phép {d['max_rise_c']} °C)", source=d["nguon"])]


def check_ratings(dm, mpn):
    ra = []
    for d in dm["ratings"]:
        k = {x: d[x] for x in ("metric", "unit", "observed", "limit", "source")}
        so = [d["observed"], d["limit"]]
        if mpn.get(d["ref"]) != d["mpn"]:
            ra.append(result(d["id"], "NOT_VERIFIED", f"{d['ref']} nay là {mpn.get(d['ref'])}, định mức ghi cho {d['mpn']}", **k))
        elif None in so or not d["source"]:
            ra.append(result(d["id"], "NOT_VERIFIED", f"{d['ref']}: thiếu {'định mức' if d['limit'] is None else 'số đo'}. {d['basis']}", **k))
        elif d["unit"] != "A" or not all(isinstance(x, (int, float)) and math.isfinite(x) and 0 < x < 50 for x in so):
            ra.append(result(d["id"], "ERROR", f"{d['ref']}: số hoặc đơn vị không hợp lệ", **k))
        else:
            ra.append(result(d["id"], "PASS" if so[0] <= so[1] else "FAIL", f"{d['ref']} {d['mpn']}: cần {so[0]:g} A, chịu {so[1]:g} A. {d['basis']}", **k))
    return ra


def run(root=GOC):
    dm, mpn, chan = load_design(root)
    hinh, rong = copper.read_copper(ET.parse(root / f"{TEN}-ipc2581.xml").getroot())
    return check_pins(dm, chan) + check_copper(hinh, rong) + check_trace_heat(dm, rong) + check_ratings(dm, mpn)


if __name__ == "__main__":
    kq = run()
    if "--json" in sys.argv:
        print(json.dumps(kq, ensure_ascii=False))
    else:
        for r in kq:
            print(f"{r['status']:13}{r['id']:16}{r['reason']}")
