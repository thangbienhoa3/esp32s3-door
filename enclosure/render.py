"""Dựng ảnh product*.png từ enclosure.py (cần thêm pillow).
Chạy: python render.py [tên ảnh ...], không ghi tên thì dựng hết. Dựng song song: chạy mỗi ảnh một tiến trình."""
import sys
import numpy as np
from PIL import Image
import enclosure as e

base, lid = e.make_base(), e.close(e.make_lid())
p = e.mocks()
g = e.H - e.LCD_GAP
cy0 = e.LCD_TOP + 9.95
aa = e.box(e.CX - 24.48, cy0, g, e.CX + 24.48, cy0 + 73.44, g + 0.05)
lens = e.cyl(*e.CAM_C, e.H - 1, e.H + 1.2, 6.0)
glint = e.cyl(*e.CAM_C, e.H + 1.2, e.H + 1.25, 3.0)
SH = (52, 54, 58)
closed = [(base, SH), (lid, SH), (p["màn hình"], (12, 12, 14)), (aa, (70, 120, 150)), (lens, (15, 15, 18)), (glint, (60, 70, 110)), (p["jack DC"], (20, 20, 22))]
A = 40      # góc mở nắp quanh mép trên: hết tầm an toàn của cáp màn


def swing(m):
    return m.translate([0, -e.WALL, -e.H]).rotate([A, 0, 0]).translate([0, e.WALL, e.H])


def at(q):
    """Điểm gắn trên nắp, sau khi mở nắp."""
    a, (x, y, z) = np.radians(A), np.subtract(q, (0, e.WALL, e.H))
    return np.array([x, y * np.cos(a) - z * np.sin(a) + e.WALL, y * np.sin(a) + z * np.cos(a) + e.H])


CT = (40, 120, 80)
ga = e.make_plate()
opened = [(base, SH), (p["công tắc J6"], CT), (p["công tắc J7"], CT), (p["cáp vào"], (90, 100, 115)), (p["phích J4"], (60, 170, 80))] + [(p[k], c) for k, c in {
    "PCB": (30, 110, 60), "rào cắm": (25, 25, 25), "bo kit": (40, 70, 130), "L1": (90, 90, 95), "J4": (60, 170, 80),
    "J3": (220, 215, 200), "J6 J7 + dây": (230, 225, 205), "J2": (220, 215, 200), "J5": (230, 225, 205), "jack DC": (20, 20, 22), "cầu chì": (200, 175, 110), "cút nối": (225, 120, 40)}.items()] + \
    [(e.wire(v), (25, 25, 27) if "âm" in k else (190, 40, 30)) for k, v in e.POWER.items()] + [(m, (235, 235, 230)) for m in e.ties().values()] + [(m, (20, 20, 22) if "ống" in k else (245, 245, 245)) for k, m in e.sleeves().items()] + \
    [(swing(m), c) for m, c in closed[1:-1]] + [(swing(p[k]), c) for k, c in {"cổng P2": (220, 215, 200), "chân cắm màn": (25, 25, 25), "camera": (15, 15, 18), "tản nhiệt camera": (40, 40, 44)}.items()]

n_de = len(opened) - len(closed[1:-1]) - 4     # các khối gắn với đế

top = e.PCB_Z + e.PCB_T


def bezier(*q):
    t = np.linspace(0, 1, 33)[:, None]
    p0, p1, p2, p3 = map(np.array, q)
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3


def fit(curve, want):
    """Tăng độ vồng tới khi đường cong dài đúng want mm."""
    size = lambda k: np.linalg.norm(np.diff(curve(k), axis=0), axis=1).sum()
    lo, hi = 1.0, 150.0
    assert size(lo) < want < size(hi), f"cáp {want:.0f} mm không với tới: cần {size(lo):.0f}"
    for _ in range(40):
        lo, hi = (lo, (lo + hi) / 2) if size((lo + hi) / 2) > want else ((lo + hi) / 2, hi)
    return curve(lo)


# cáp màn khi mở nắp: từ J3 vòng lên sát cạnh dưới bo kit rồi vồng tới P2
q = e.ffc_closed()
drop = np.array([(e.CX, y, z) for y, z in e.ffc_drop()])
drop_len = np.linalg.norm(np.diff(drop, axis=0), axis=1).sum()
q0, q1 = at(q[0]), drop[0]
out = at(q[0] - (0, 1, 0)) - q0
bow = fit(lambda k: bezier(q0, q0 + k * out, q1 + (0, 0, k), q1), e.FFC_FREE - drop_len)
ffc, ffc_len = e.fpc(np.vstack([bow, drop[1:]]), (1, 0, 0), (1, 0, 0), neck=e.FFC_W, tail=e.FFC_W)
print(f"cáp màn mở nắp {A} độ: {ffc_len:.1f} mm, đúng bằng cáp thật")
hits = {n: v for n, m in [("đế", base), ("nắp", swing(lid))] + [(k, p[k]) for k in ("PCB", "bo kit", "rào cắm")]
        + [(k, swing(p[k])) for k in ("màn hình", "camera", "tản nhiệt camera")] if (v := (ffc ^ m).volume()) > 0.05}
assert not hits, f"cáp màn va khi mở nắp: {hits}"
FFC = (245, 245, 240)
opened.append((ffc, FFC))
FPC = (196, 122, 30)
s0 = at((e.CAM_C[0] + e.CAM_BODY / 2, e.CAM_C[1], e.H - e.CAM_FPC_Z))
s1 = np.array([e.b2e(e.J2_MOUTH, 0)[0], e.CAM_C[1], top + 1.2])
wid = at((0, 1, 0)) - at((0, 0, 0))
cam, cam_len = e.fpc(fit(lambda k: bezier(s0, s0 + (k, 0, 0), s1 + (0.55 * k, 0, 0), s1), e.CAM_FREE), wid)
print(f"cáp camera mở nắp {A} độ: {cam_len:.1f} mm, đúng bằng cáp thật")
hit = (cam ^ base).volume()
print(f"cáp camera chạm đế khi mở nắp: {hit:.3f} mm3"); assert hit < 0.01
opened.append((cam, FPC))
inside = opened[:n_de] + [(p["cáp camera"], FPC), (p["camera"], (15, 15, 18)), (p["tản nhiệt camera"], (40, 40, 44)), (p["cổng P2"], (220, 215, 200)), (p["cáp màn"], FFC)]


def render(parts, yaw, pitch, scale, path, size):
    S = 2
    w, h = size[0] * S, size[1] * S
    ya, pi = np.radians(yaw), np.radians(pitch)
    # x phải, y xuống, z ra người xem
    Ry = np.array([[np.cos(ya), 0, np.sin(ya)], [0, 1, 0], [-np.sin(ya), 0, np.cos(ya)]])
    Rx = np.array([[1, 0, 0], [0, np.cos(pi), -np.sin(pi)], [0, np.sin(pi), np.cos(pi)]])
    M = Rx @ Ry
    img = np.full((h, w, 3), 238.0); zb = np.full((h, w), -1e9)
    light = np.array([-0.35, -0.55, 0.75]); light /= np.linalg.norm(light)
    c = np.array([e.W / 2, e.L / 2, e.H / 2 if len(parts) < 9 else e.H / 2 + 22])
    for m, col in parts:
        me = m.to_mesh()
        v = (np.asarray(me.vert_properties)[:, :3] - c) @ M.T
        for t in np.asarray(me.tri_verts):
            q = v[t]; n = np.cross(q[1] - q[0], q[2] - q[0]); ln = np.linalg.norm(n)
            if ln < 1e-9: continue
            n /= ln
            if n[2] <= 0: continue
            s = q[:, :2] * scale * S + [w / 2, h / 2]
            x0, y0 = np.maximum(np.floor(s.min(0)).astype(int), 0)
            x1, y1 = np.minimum(np.ceil(s.max(0)).astype(int) + 1, [w, h])
            if x1 <= x0 or y1 <= y0: continue
            X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
            a, b, cc = s
            D = (b[1] - cc[1]) * (a[0] - cc[0]) + (cc[0] - b[0]) * (a[1] - cc[1])
            if abs(D) < 1e-9: continue
            l1 = ((b[1] - cc[1]) * (X - cc[0]) + (cc[0] - b[0]) * (Y - cc[1])) / D
            l2 = ((cc[1] - a[1]) * (X - cc[0]) + (a[0] - cc[0]) * (Y - cc[1])) / D
            l3 = 1 - l1 - l2
            z = l1 * q[0, 2] + l2 * q[1, 2] + l3 * q[2, 2]
            sub = zb[y0:y1, x0:x1]
            ok = (l1 >= -1e-6) & (l2 >= -1e-6) & (l3 >= -1e-6) & (z > sub)
            sub[ok] = z[ok]
            img[y0:y1, x0:x1][ok] = np.clip(np.array(col) * (0.55 + 0.75 * max(0, n @ light)) + 12, 0, 255)
    Image.fromarray(img.astype(np.uint8)).resize(size, 3).save(path)


VIEWS = {"product": (closed, 28, -12, 5, (700, 950)), "product-open": (opened, 48, -14, 4.6, (900, 900)),
         "product-open-right": (opened, -48, -14, 4.6, (900, 900)), "product-bottom": (closed, 20, 40, 5, (700, 900)),
         "product-cable": (inside, 0, 0, 5.6, (560, 900)),
         "product-back": ([(base, SH), (ga.translate([0, 0, -45]), (170, 175, 182))], 145, -14, 4.6, (900, 900)),
         "product-plate": ([(ga, (170, 175, 182))], 30, -20, 5, (700, 900))}
if __name__ == "__main__":
    for name in sys.argv[1:] or VIEWS:
        parts, yaw, pitch, scale, size = VIEWS[name]
        render(parts, yaw, pitch, scale, f"{e.HERE}/{name}.png", size)
