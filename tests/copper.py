"""Đọc đồng trong IPC-2581 và tự tính các chân cùng net có nối liền không (DR-05, DR-06).

Mỗi hình là một lõi (điểm, đoạn thẳng hoặc đa giác) phình ra bán kính r. Hai hình chạm nhau khi cùng lớp
và khoảng cách hai lõi không quá tổng hai bán kính. Gặp hình chưa hỗ trợ thì báo lỗi, không bỏ qua."""
import math
from collections import defaultdict

DUOC = {"Features", "UserSpecial", "Line", "LineDesc", "Contour", "Polygon", "PolyBegin", "PolyStepSegment", "Pad",
        "Location", "Xform", "StandardPrimitiveRef", "PinRef", "FillDesc"}


KHONG_NET = "(không net)"


def local_tag(e):
    return e.tag.split("}")[-1]


def rotate(pts, goc, x, y):
    c, s = math.cos(math.radians(goc)), math.sin(math.radians(goc))
    return [(x + a * c - b * s, y + a * s + b * c) for a, b in pts]


def shape_core(e):
    """Lõi và bán kính của một hình chuẩn, tâm ở gốc toạ độ."""
    w, h = float(e.get("width", 0)), float(e.get("height", 0))
    if local_tag(e) == "Circle":
        return [(0, 0)], float(e.get("diameter")) / 2
    if local_tag(e) == "RectCenter":
        return [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], 0
    if local_tag(e) == "RectRound":
        if float(e.get("radius")) and any(e.get(k) == "false" for k in ("upperRight", "upperLeft", "lowerRight", "lowerLeft")):
            raise ValueError("chưa hỗ trợ RectRound chỉ bo một số góc")
        r = float(e.get("radius"))
        w, h = w / 2 - r, h / 2 - r
        return [(-w, -h), (w, -h), (w, h), (-w, h)], r
    if local_tag(e) == "Oval":
        d = abs(w - h) / 2
        return ([(-d, 0), (d, 0)] if w > h else [(0, -d), (0, d)]), min(w, h) / 2
    raise ValueError(f"chưa hỗ trợ hình {local_tag(e)}")


class Shape:
    def __init__(self, lop, pts, r, chan=None):
        self.lop, self.pts, self.r, self.chan = lop, pts, r, chan
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        self.hop = min(xs) - r, min(ys) - r, max(xs) + r, max(ys) + r
        self.canh = list(zip(pts, pts[1:] + pts[:1])) if len(pts) > 2 else [(pts[0], pts[-1])]

    def contains(self, p):
        if len(self.pts) < 3:
            return False
        x, y = p
        trong = False
        for (x1, y1), (x2, y2) in self.canh:
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                trong = not trong
        return trong


def point_segment_distance(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    l = dx * dx + dy * dy
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) if l else 0
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def segment_distance(a, b, c, d):
    ben = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if ben(a, b, c) * ben(a, b, d) < 0 and ben(c, d, a) * ben(c, d, b) < 0:
        return 0
    return min(point_segment_distance(a, c, d), point_segment_distance(b, c, d), point_segment_distance(c, a, b), point_segment_distance(d, a, b))


def touches(a, b, sai=0.001):
    """Hai hình có chạm nhau không; `sai` là 1 µm, bằng độ mịn toạ độ của file."""
    if not a.lop & b.lop or a.hop[0] > b.hop[2] + sai or b.hop[0] > a.hop[2] + sai or a.hop[1] > b.hop[3] + sai or b.hop[1] > a.hop[3] + sai:
        return False
    if a.contains(b.pts[0]) or b.contains(a.pts[0]):
        return True
    r = a.r + b.r + sai
    gan = lambda h, o: [(p, q) for p, q in h.canh if max(p[0], q[0]) + r >= o.hop[0] and min(p[0], q[0]) - r <= o.hop[2]
                        and max(p[1], q[1]) + r >= o.hop[1] and min(p[1], q[1]) - r <= o.hop[3]]
    return any(segment_distance(*x, *y) <= r for x in gan(a, b) for y in gan(b, a))


def standard_shapes(goc):
    return {e.get("id"): e[0] for e in goc.iter() if local_tag(e) == "EntryStandard"}


def pad_shape(x, chuan, lop):
    con = {local_tag(y): y for y in x}
    pts, r = shape_core(chuan[con["StandardPrimitiveRef"].get("id")])
    goc_xoay = float(con["Xform"].get("rotation", 0)) if "Xform" in con else 0
    noi = con["Location"]
    chan = (con["PinRef"].get("componentRef"), con["PinRef"].get("pin")) if "PinRef" in con else None
    return Shape({lop}, rotate(pts, goc_xoay, float(noi.get("x")), float(noi.get("y"))), r, chan)


def read_copper(goc):
    """({net: [Hinh]}, {net: {bề rộng: tổng chiều dài}}) từ gốc cây IPC-2581. Đồng không thuộc net nào nằm ở KHONG_NET."""
    chuan = standard_shapes(goc)
    hinh, rong = defaultdict(list), defaultdict(lambda: defaultdict(float))
    for lop in (e for e in goc.iter() if local_tag(e) == "LayerFeature"):
        ten = lop.get("layerRef", "")
        for s in lop:
            net = s.get("net") or KHONG_NET
            if ten == "F.Cu_B.Cu":
                for h in s:
                    if h.get("platingStatus") in ("VIA", "PLATED"):
                        hinh[net].append(Shape({"F.Cu", "B.Cu"}, [(float(h.get("x")), float(h.get("y")))], float(h.get("diameter")) / 2))
            elif ten.endswith(".Cu"):
                la = {local_tag(x) for x in s.iter()} - DUOC - {"Set"}
                if la:
                    raise ValueError(f"chưa hỗ trợ {', '.join(sorted(la))} ở net {net}")
                for x in s.iter():
                    if local_tag(x) == "Line":
                        a, b = ((float(x.get(f"{k}X")), float(x.get(f"{k}Y"))) for k in ("start", "end"))
                        w = next(float(y.get("lineWidth")) for y in x if local_tag(y) == "LineDesc")
                        hinh[net].append(Shape({ten}, [a, b], w / 2))
                        rong[net][w] += math.dist(a, b)
                    elif local_tag(x) == "Polygon":
                        hinh[net].append(Shape({ten}, [(float(p.get("x")), float(p.get("y"))) for p in x if local_tag(p).startswith("Poly")], 0))
                    elif local_tag(x) == "Pad":
                        hinh[net].append(pad_shape(x, chuan, ten))
    return hinh, rong


def connected_groups(hs):
    """Các nhóm chân nối liền nhau trong một net."""
    cha = list(range(len(hs)))

    def find_root(i):
        while cha[i] != i:
            cha[i] = cha[cha[i]]
            i = cha[i]
        return i

    thu_tu = sorted(range(len(hs)), key=lambda i: -len(hs[i].pts))  # mảng đồng trước, để gộp sớm
    for n, i in enumerate(thu_tu):
        for j in thu_tu[n + 1:]:
            if find_root(i) != find_root(j) and touches(hs[i], hs[j]):
                cha[find_root(j)] = find_root(i)
    nhom = defaultdict(set)
    for i, h in enumerate(hs):
        if h.chan:
            nhom[find_root(i)].add(f"{h.chan[0]}.{h.chan[1]}")
    return sorted(nhom.values(), key=len, reverse=True)


def touching_nets(hinh, khe=0):
    """[(net a, net b, lớp, (x, y))] của các hình khác net cách nhau không quá `khe` trên cùng lớp; mỗi cặp net ghi một chỗ."""
    ds = sorted(((h, n) for n, hs in hinh.items() for h in hs), key=lambda x: x[0].hop[0])
    ra, mo = {}, []
    for h, n in ds:
        mo = [x for x in mo if x[0].hop[2] + khe >= h.hop[0]]
        for k, m in mo:
            cap = tuple(sorted((m, n)))
            if m != n and cap not in ra and touches(k, h, khe):
                nho = min((k, h), key=lambda x: len(x.pts))
                ra[cap] = (*cap, "/".join(sorted(k.lop & h.lop)), nho.pts[0])
        mo.append((h, n))
    return list(ra.values())
