"""Dựng ảnh product*.png từ enclosure.py (cần thêm pillow).
Chạy: python render.py [tên ảnh ...], không ghi tên thì dựng hết. Dựng song song: chạy mỗi ảnh một tiến trình."""
import sys
import numpy as np
from PIL import Image
import enclosure as e

base, lid = e.make_base(), e.close(e.make_lid())
ga = e.make_plate()
p = e.mocks()
g = e.H - e.LCD_GAP
aa_y = e.LCD_TOP + 9.36
aa = e.box(e.CX - e.LCD_AA[0] / 2, aa_y, g, e.CX + e.LCD_AA[0] / 2, aa_y + e.LCD_AA[1], g + 0.05)
glint = e.cyl(*e.CAM_C, e.H - e.CAM_POST + e.CAM_LENS[1], e.H - e.CAM_POST + e.CAM_LENS[1] + 0.05, 3.0)
SH, DEN, KEM, CAP, FFC = (52, 54, 58), (20, 20, 22), (225, 220, 205), (165, 168, 172), (245, 245, 240)
A = 100     # ảnh mở nắp: đã rút cáp màn và cáp camera, vì cáp màn 80 mm chỉ cho hé khoảng 17 độ

# phần gắn ở đế, phần gắn ở nắp
de = [(base, SH)] + [(p[k], c) for k, c in {
    "PCB": (30, 110, 60), "bo kit": (40, 70, 130), "đầu cáp P1": DEN, "đầu cáp P2": DEN, "đầu J10": DEN, "đầu J12": DEN, "cáp P1": CAP, "cáp P2": CAP,
    "L1": (90, 90, 95), "U3": DEN, "J4": (60, 170, 80), "phích J4": (60, 170, 80), "J3": KEM, "J6 J7 + dây": KEM, "J5": KEM, "công tắc J6": (40, 120, 80), "công tắc J7": (40, 120, 80),
    "cáp vào": (90, 100, 115), "jack DC": DEN, "cầu chì": (200, 175, 110), "cút nối": (225, 120, 40)}.items()] \
    + [(e.wire(v), (25, 25, 27) if "âm" in k else (190, 40, 30)) for k, v in e.POWER.items()] + [(e.wire(v, 1.2), KEM) for v in e.SIGNAL.values()] \
    + [(m, (235, 235, 230)) for m in e.ties().values()] + [(m, DEN if "ống" in k else FFC) for k, m in e.sleeves().items()]
nap = [(lid, SH), (p["màn hình"], (12, 12, 14)), (aa, (70, 120, 150)), (p["camera"], (30, 95, 60)), (glint, (60, 70, 110)), (p["cổng P2 của màn"], KEM), (p["cổng camera"], KEM), (p["chân cắm màn"], DEN)]
closed = [(base, SH), (p["jack DC"], DEN)] + nap
opened = de + [(e.swing(m, A), c) for m, c in nap]
inside = de + [(p["cáp màn"], FFC), (p["cáp camera"], FFC), (p["cổng camera"], KEM)]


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
    c = np.array([e.W / 2, e.L / 2, e.H / 2 if parts is not opened else e.H / 2 + 60])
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


VIEWS = {"product": (closed, 28, -12, 4.2, (700, 950)), "product-open": (opened, 40, -16, 3.6, (900, 950)),
         "product-open-right": (opened, -40, -16, 3.6, (900, 950)), "product-bottom": (closed, 20, 40, 4.2, (700, 900)),
         "product-cable": (inside, 0, 0, 4.6, (460, 920)),
         "product-back": ([(base, SH), (ga.translate([0, 0, -45]), (170, 175, 182))], 145, -14, 3.8, (900, 900)),
         "product-plate": ([(ga, (170, 175, 182))], 30, -20, 4.2, (700, 900)), "product-lid": ([(m, c) for m, c in nap], 160, -12, 4.2, (700, 950))}
if __name__ == "__main__":
    for name in sys.argv[1:] or VIEWS:
        parts, yaw, pitch, scale, size = VIEWS[name]
        render(parts, yaw, pitch, scale, f"{e.HERE}/{name}.png", size)
