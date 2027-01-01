"""So file xuất với giới hạn gia công JLCPCB công bố. Chạy: python3 tests/jlcpcb.py [--json]
Ngưỡng và nguồn nằm ở mục "jlcpcb" trong docs/ky-thuat/dinh-muc.json. Đồng, lỗ, mask, viền đọc từ IPC-2581; chữ in đọc từ Gerber.
Không kiểm: chiều cao chữ in, tồn kho linh kiện, góc xoay khi hàn."""
import json, math, re, sys
import xml.etree.ElementTree as ET
from collections import defaultdict

from copper import Shape, local_tag, pad_shape, point_segment_distance, read_copper, standard_shapes, touches, touching_nets
from electrical import GOC, TEN, result


def read_holes(goc):
    """[(x, y, đường kính, loại, net)]"""
    return [(float(h.get("x")), float(h.get("y")), float(h.get("diameter")), h.get("platingStatus"), s.get("net"))
            for s in goc.iter() if local_tag(s) == "Set" for h in s if local_tag(h) == "Hole"]


def read_silk(t):
    """Nét in trong một file Gerber: [Shape]. Vùng tô G36 chỉ lấy viền."""
    co = {a: float(w) for a, w in re.findall(r"%ADD(\d+)C,([\d.]+)\*%", t)}
    ra, w, truoc, vung = [], None, None, False
    for l in t.splitlines():
        if l in ("G36*", "G37*"):
            vung = l == "G36*"
        elif m := re.fullmatch(r"D(\d\d+)\*", l):
            w = co.get(m[1])
        elif m := re.fullmatch(r"(?:G01)?X(-?\d+)Y(-?\d+)D0([123])\*", l):
            p = int(m[1]) / 1e6, int(m[2]) / 1e6
            if m[3] == "1":
                if w is None and not vung:
                    raise ValueError("nét in dùng đầu vẽ không phải hình tròn")
                ra.append(Shape({"in"}, [truoc, p], 0 if vung else w / 2))
            truoc = p
    if not ra:
        raise ValueError("không có nét in")
    return ra


def to_edge(p, h):
    """Từ tâm lỗ tới mép đồng: dương là nằm ngoài, âm là nằm trong hình."""
    d = min(point_segment_distance(p, *c) for c in h.canh)
    return -d - h.r if h.contains(p) else d - h.r


def check(goc, job, silk, g):
    hinh, rong = read_copper(goc)
    lo = read_holes(goc)
    if not lo or not rong:
        raise ValueError("không có lỗ hoặc dây")
    loi = {i: [] for i in ("JLC-DAY", "JLC-KHE", "JLC-LO", "JLC-VANH", "JLC-LO-LO", "JLC-LO-DONG", "JLC-MEP", "JLC-BO", "JLC-GIA", "JLC-MASK", "JLC-IN")}
    be = lambda a, b: a < b - 0.0015  # file chỉ ghi tới 1 µm
    o = lambda x: f"({x[0]:.2f}, {x[1]:.2f})"

    loi["JLC-DAY"] += [f"{n}: {min(t):g} mm" for n, t in rong.items() if be(min(t), g["track"])]
    loi["JLC-KHE"] += [f"{a} và {b} ở {lop} {o(p)}" for a, b, lop, p in touching_nets(hinh, g["copper_gap"] - 0.0015)]

    for h in lo:
        x, y, d, loai, net = h
        nho, lon = g["npth"] if loai == "NONPLATED" else g["pth"]
        if not nho <= d <= lon:
            loi["JLC-LO"].append(f"{loai} {d:g} mm {o(h)}")
        if loai != "NONPLATED":
            for lop in ("F.Cu", "B.Cu"):
                # pad có chân, hoặc pad tròn của via; không lấy dây và mảng đồng
                pad = [-to_edge((x, y), z) for z in hinh[net] if z.lop == {lop} and (z.chan or len(z.pts) == 1) and z.hop[0] <= x <= z.hop[2] and z.hop[1] <= y <= z.hop[3]]
                vanh = max(pad, default=0) - d / 2
                if be(vanh, g["via_ring"] if loai == "VIA" else g["pth_ring"]):
                    loi["JLC-VANH"].append(f"{loai} {d:g} mm {o(h)} {lop}: {vanh:.3f} mm")
                if d < 0.2 or d < 0.3 and be(d + 2 * vanh, 0.45):
                    loi["JLC-GIA"].append(f"{loai} {d:g} mm {o(h)}")
        can = g["hole_to_copper"][loai]
        for n, hs in hinh.items():
            if n == net:
                continue
            gan = [to_edge((x, y), z) - d / 2 for z in hs if z.hop[0] - 4 < x < z.hop[2] + 4 and z.hop[1] - 4 < y < z.hop[3] + 4]
            if gan and be(min(gan), can):
                loi["JLC-LO-DONG"].append(f"{loai} {d:g} mm {o(h)} cách {n} {min(gan):.3f} mm, cần {can:g}")
    for i, a in enumerate(lo):
        for b in lo[:i]:
            can = g["pth_to_pth"] if a[3] == b[3] == "PLATED" else g["hole_to_hole"]
            k = math.dist(a[:2], b[:2]) - (a[2] + b[2]) / 2
            if be(k, can):
                loi["JLC-LO-LO"].append(f"{o(a)} và {o(b)}: {k:.3f} mm, cần {can:g}")

    vien = [[(float(p.get("x")), float(p.get("y"))) for p in x] for e in goc.iter() if local_tag(e) == "Profile" for x in e.iter() if local_tag(x) in ("Polygon", "Cutout")]
    if not vien:
        raise ValueError("không có viền board")
    canh = [Shape({"F.Cu", "B.Cu"}, [a, b], 0) for v in vien for a, b in zip(v, v[1:] + v[:1]) if a != b]
    loi["JLC-MEP"] += sorted({f"{n} gần {o(c.pts[0])}" for n, hs in hinh.items() for z in hs for c in canh if touches(z, c, g["edge"] - 0.0015)})

    sp = job["GeneralSpecs"]
    kt = sorted((sp["Size"]["X"], sp["Size"]["Y"]))
    dong = [l["Thickness"] for l in job["MaterialStackup"] if l["Type"] == "Copper"]
    if not (g["size"][0] <= kt[0] and kt[0] <= g["size"][1] and kt[1] <= g["size"][2]) or (sp["LayerNumber"], sp["BoardThickness"], dong) != (2, 1.6, [0.035] * 2):
        loi["JLC-BO"].append(f"{kt} mm, {sp['LayerNumber']} lớp, dày {sp['BoardThickness']}, đồng {dong}; ngưỡng chỉ đúng cho 2 lớp, 1,6 mm, 1 oz")

    chuan, mo = standard_shapes(goc), defaultdict(list)
    for l in goc.iter():
        if local_tag(l) == "LayerFeature" and l.get("layerRef") in ("F.Mask", "B.Mask"):
            mo[l.get("layerRef")[0]] += [pad_shape(x, chuan, "in") for x in l.iter() if local_tag(x) == "Pad"]
    if not mo["F"]:
        raise ValueError("không có lớp mask")
    for m, ds in mo.items():
        ten = lambda z: ".".join(z.chan) if z.chan else "pad"
        # Hai ô chồng nhau trong cùng linh kiện là một pad tản nhiệt chia phần, không phải khe mask
        chung = lambda a, b: a.chan == b.chan or a.chan and b.chan and a.chan[0] == b.chan[0] and touches(a, b, 0)
        loi["JLC-MASK"] += sorted({f"{ten(a)}–{ten(b)} ({m})" for i, a in enumerate(ds) for b in ds[:i] if touches(a, b, g["mask_gap"] - 0.0015) and not chung(a, b)})
        manh = {round(2 * s.r, 3) for s in silk[m] if s.r and be(2 * s.r, g["silk_width"])}
        loi["JLC-IN"] += [f"nét in {w:g} mm ({m})" for w in sorted(manh)]
        de = sorted({ten(a).split(".")[0] for a in ds for s in silk[m] if touches(a, s, g["silk_to_pad"] - 0.0015)})
        if de:
            loi["JLC-IN"].append(f"chữ in cách pad dưới {g['silk_to_pad']:g} mm ở {', '.join(de)} ({m})")

    dat = {"JLC-DAY": f"Dây mảnh nhất {min(min(t) for t in rong.values()):g} mm, cần {g['track']:g}", "JLC-KHE": f"Khe giữa hai net từ {g['copper_gap']:g} mm",
           "JLC-LO": f"{len(lo)} lỗ trong khoảng khoan được", "JLC-VANH": f"Vành đồng via từ {g['via_ring']:g}, lỗ chân từ {g['pth_ring']:g} mm", "JLC-LO-LO": "Khoảng cách giữa các lỗ đủ",
           "JLC-LO-DONG": "Lỗ cách đồng của net khác đủ", "JLC-MEP": f"Đồng cách mép từ {g['edge']:g} mm", "JLC-BO": f"{kt[0]:g} × {kt[1]:g} mm, 2 lớp, 1,6 mm, 1 oz",
           "JLC-GIA": "Không có lỗ bị tính thêm tiền", "JLC-MASK": f"Khe mở mask từ {g['mask_gap']:g} mm", "JLC-IN": "Nét in và khoảng cách tới pad đủ"}
    # Ba mã cuối xưởng vẫn làm được (tính thêm tiền, gộp mask hoặc cắt chữ in), nên chỉ cảnh báo
    return [result(i, ("WARN" if i in ("JLC-GIA", "JLC-MASK", "JLC-IN") else "FAIL") if l else "PASS",
                   "; ".join(l[:6]) + (f"; và {len(l) - 6} chỗ khác" if len(l) > 6 else "") if l else dat[i], source=g["nguon"]) for i, l in loi.items()]


def load(root=GOC):
    fab = root / f"{TEN}"
    gb = fab.parent / "gerber" / fab.name
    doc = lambda d: gb.with_name(gb.name + d).read_text(encoding="utf-8")
    return (ET.parse(f"{fab}-ipc2581.xml").getroot(), json.loads(doc("-job.gbrjob")), {"F": read_silk(doc("-F_Silkscreen.gto")), "B": read_silk(doc("-B_Silkscreen.gbo"))},
            json.loads((root / "docs/ky-thuat/dinh-muc.json").read_text(encoding="utf-8"))["jlcpcb"])


if __name__ == "__main__":
    kq = check(*load())
    print(json.dumps(kq, ensure_ascii=False) if "--json" in sys.argv else "\n".join(f"{r['status']:6}{r['id']:13}{r['reason']}" for r in kq))
