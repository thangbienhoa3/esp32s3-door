"""Rút gọn SVG do KiCad xuất thành drawings.json cho hai tab Sơ đồ nguyên lý và Mạch in.
Chạy (cần numpy): python3 build_drawings.py <thư mục sơ đồ> <thư mục lớp> <drawings.json>. Nét vẽ và màu giữ nguyên như KiCad, chỉ bỏ phần lặp và chữ ẩn."""
import json, re, sys
from pathlib import Path
import xml.etree.ElementTree as ET

GOC = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC / "tests"))
import copper

SVG = "{http://www.w3.org/2000/svg}"
KHUNG = "#C872AB"      # màu khung bản vẽ trên PCB
TRANG = [("Tổng thể", ""), ("Nguồn 12 V và 5 V", "-12 V input and 5 V"), ("Kit ESP32-P4-NANO", "-Processor"),
         ("Màn hình và cảm ứng", "-Screen and touch"), ("RS-485", "-RS-485"), ("Tamper", "-Tamper")]
LOP = ["FCu", "BCu", "FSilk", "BSilk", "FMask", "BMask", "FPaste", "Edge", "FCrtYd", "FFab"]


def so(m):
    v = f"{float(m[0]):.3f}".rstrip("0").rstrip(".")
    return "0" if v in ("-0", "") else v


def gon(d):
    return re.sub(r"\s*([MLACZ])\s*", r"\1", re.sub(r"\s+", " ", re.sub(r"-?\d+\.\d+", so, d))).strip()


def doc(tep):
    """Danh sách (thẻ, kiểu, thuộc tính, phép xoay) theo thứ tự vẽ; kèm chữ ẩn có toạ độ."""
    ra, chu = [], []
    def di(e, kieu, xoay):
        kieu = {**kieu, **dict(p.split(":", 1) for p in re.sub(r"\s", "", e.get("style") or "").split(";") if ":" in p)}
        xoay = " ".join(filter(None, [xoay, e.get("transform") if "translate(0 0)" not in (e.get("transform") or "") else ""]))
        t = e.tag.replace(SVG, "")
        if t == "text":
            chu.append((e.text or "", float(e.get("x")), float(e.get("y"))))
        elif t in ("path", "circle", "rect"):
            ra.append((t, kieu, dict(e.attrib), xoay))
        elif t in ("image", "polyline", "ellipse", "line", "polygon"):
            raise SystemExit(f"{tep}: chưa hỗ trợ thẻ {t}")
        for c in e:
            di(c, kieu, xoay)
    di(ET.parse(tep).getroot(), {}, "")
    return ra, chu


def ve(ds, mau=None):
    """Gộp các nét liền nhau cùng kiểu vào một <path>."""
    ra, cu, d = [], None, []
    def xa():
        if d:
            ra.append(f'<path{cu} d="{"".join(d)}"/>')
            d.clear()
    for t, k, a, xoay in ds:
        fill, net = k.get("fill", "none"), k.get("stroke", "none")
        kieu = f' fill="{fill if fill == "none" else mau or fill}"'
        if fill != "none" and float(k.get("fill-opacity", 1)) < 1: kieu += f' fill-opacity="{so([k["fill-opacity"]])}"'
        if k.get("fill-rule"): kieu += f' fill-rule="{k["fill-rule"]}"'
        if net != "none":
            kieu += f' stroke="{mau or net}" stroke-width="{so([k.get("stroke-width", "0")])}"'
            if k.get("stroke-dasharray"): kieu += f' stroke-dasharray="{k["stroke-dasharray"]}"'
        if xoay: kieu += f' transform="{xoay}"'
        if t == "path":
            # nét đặc phải để riêng, gộp lại thì luật chẵn lẻ khoét lỗ chỗ chồng nhau
            if kieu != cu or fill != "none": xa()
            cu = kieu; d.append(gon(a["d"]))
        else:
            xa(); cu = None
            ra.append(f"<{t}{kieu} " + " ".join(f'{n}="{so([a[n]])}"' for n in ("cx", "cy", "r", "x", "y", "width", "height", "rx") if n in a) + "/>")
    xa()
    return "".join(ra)


def hop(t, a):
    if t == "circle":
        x, y, r = (float(a[k]) for k in ("cx", "cy", "r"))
        return x - r, y - r, x + r, y + r
    p = [float(v) for v in re.findall(r"-?\d+\.\d+", a["d"])]
    return min(p[::2]), min(p[1::2]), max(p[::2]), max(p[1::2])


def net_cua_mang():
    """[(lớp, hộp bao theo toạ độ KiCad, net)] của mọi mảng đồng, đọc từ IPC-2581."""
    hinh = copper.read_copper(ET.parse(GOC / "fab/devkit/Door_face_terminal-ipc2581.xml").getroot())[0]
    return [(l, (min(p[0] for p in h.pts), min(-p[1] for p in h.pts), max(p[0] for p in h.pts), max(-p[1] for p in h.pts)), n)
            for n, hs in hinh.items() for h in hs if not h.chan and len(h.pts) > 2 for l in h.lop]


def mach_in(goc):
    vung = net_cua_mang()
    lop, lo = {}, []
    for ten in LOP:
        ds = [x for x in doc(goc / ten / "Door_face_terminal.svg")[0]]
        mau = lambda x: x[1]["stroke"] if x[1].get("fill", "none") == "none" else x[1]["fill"]
        if ten == "FCu":
            lo = [(float(a["cx"]), float(a["cy"]), float(a["r"])) for t, k, a, _ in ds if t == "circle" and mau((t, k, a)) == "#FFFFFF"]
            vit = [(float(a["cx"]), float(a["cy"]), float(a["r"])) for t, k, a, _ in ds if t == "circle" and mau((t, k, a)) == "#000000"]   # lỗ vít không mạ
            lop["khung"] = ve([x for x in ds if mau(x) == KHUNG])
        ds = [x for x in ds if mau(x) not in (KHUNG, "#FFFFFF", "#000000")]
        if not ten.endswith("Cu"):
            lop[ten] = ve(ds)
            continue
        mang, day, xuyen, tam = [], [], [], {(round(x, 2), round(y, 2)): r for x, y, r in lo}
        for x in ds:
            x0, y0, x1, y1 = hop(x[0], x[2])
            trong = [c for x, y, c in lo if x0 < x - c and x + c < x1 and y0 < y - c and y + c < y1]   # pad tản nhiệt chứa nhiều lỗ thì không phải pad xuyên lỗ
            r = len(trong) < 2 and (tam.get((round((x0 + x1) / 2, 2), round((y0 + y1) / 2, 2))) or next((c for c in trong if c >= 0.25), None))
            if r and (x[1].get("fill", "none") != "none" or float(x[1]["stroke-width"]) > 2 * r) and x1 - x0 < 6 and y1 - y0 < 6:
                xuyen.append((r, x))
            elif x[1].get("fill-rule") and (len(x[2]["d"]) > 1500 or (x1 - x0) * (y1 - y0) > 40):
                mang.append(x)
            else:
                day.append(x)
        m = ""
        for x in mang:
            hb, l = hop(x[0], x[2]), ten[0] + ".Cu"
            sai, n = min((max(abs(a - b) for a, b in zip(hb, v[1])), v[2]) for v in vung if v[0] == l)
            assert sai < 0.15, f"{ten}: mảng {hb} không khớp net nào, gần nhất {n} lệch {sai:.2f}"
            m += ve([x]).replace("<path", f'<path data-net="{n}"', 1)
        lop[ten] = f'<g class="mang">{m}</g>' + ve(day)
        assert len(xuyen) == len(lo), f"{ten}: {len(xuyen)} pad cho {len(lo)} lỗ"
        print(ten, "mảng", len(mang), "dây, pad", len(day), "pad xuyên lỗ, via", len(xuyen))
        if ten == "FCu":      # màu KiCad: via xám, chân cắm vàng
            lop["via"] = ve([x for r, x in xuyen if r < 0.25], "#ECECEC")
            lop["chan"] = ve([x for r, x in xuyen if r >= 0.25], "#E3B72E")
    khoan = len(re.findall(r"^X", (GOC / "fab/devkit/gerber/Door_face_terminal.drl").read_text(), re.M))
    assert len(lo) + len(vit) == khoan, f"số lỗ {len(lo)} + {len(vit)}, file khoan {khoan}"
    lop["lo"] = "".join(f'<circle fill="{"#E3B72E" if r < 0.25 else "#001023"}" cx="{so([x])}" cy="{so([y])}" r="{so([r])}"/>' for x, y, r in lo)
    lop["lo"] += "".join(f'<circle fill="#1AC4D2" cx="{so([x])}" cy="{so([y])}" r="{so([r])}"/>' for x, y, r in vit)
    return lop


def so_do(goc):
    trang, cho = [], {}
    for i, (ten, duoi) in enumerate(TRANG):
        ds, chu = doc(goc / f"Door_face_terminal{duoi}.svg")
        for t, x, y in chu:
            if re.fullmatch(r"(?:J|U|R|C|L|D|FB|H|TP|SW|Q)\d+", t.strip()): cho.setdefault(t.strip(), [i, round(x, 2), round(y, 2)])
        kho = ET.parse(goc / f"Door_face_terminal{duoi}.svg").getroot().get("viewBox").split()
        trang.append({"ten": ten, "kho": [round(float(v)) for v in kho[2:]], "svg": ve(ds)})
    return trang, cho


if __name__ == "__main__":
    trang, cho = so_do(Path(sys.argv[1]))
    ra = {"trang": trang, "cho": cho, "lop": mach_in(Path(sys.argv[2]))}
    Path(sys.argv[3]).write_text(json.dumps(ra, ensure_ascii=False, separators=(",", ":")))
    print("linh kiện trên sơ đồ:", len(cho), {k: len(v) for k, v in ra["lop"].items()}, [len(t["svg"]) for t in trang])
