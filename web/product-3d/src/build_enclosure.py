"""Đưa vỏ hộp, đường cáp và vị trí vít từ enclosure/enclosure.py sang enclosure.json cho trang 3D.
Chạy: uv run --with manifold3d --with numpy python build_enclosure.py <enclosure.json>. Toạ độ hộp: mm, y từ mép trên xuống, z từ lưng ra."""
import base64, json, sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "enclosure"))
import enclosure as e


def luoi(m):
    me = m.to_mesh()
    b = lambda a: base64.b64encode(a.tobytes()).decode()
    d = np.round(np.asarray(me.vert_properties)[:, :3] * 100)     # 0,01 mm, vừa int16 vì hộp dài 188 mm
    assert abs(d).max() < 32767
    return {"d": b(d.astype("<i2")), "i": b(np.asarray(me.tri_verts).astype("<u4"))}


def deu(c, n):
    """n điểm cách đều nhau trên đường c."""
    c = np.asarray(c, float)
    s = np.append(0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1)))
    return np.round([np.interp(np.linspace(0, s[-1], n), s, c[:, k]) for k in range(3)], 3).T.tolist()


base, lid, plate, parts = e.make_base(), e.make_lid(), e.make_plate(), e.mocks()
e.check(base, lid, parts)       # hộp còn va chạm thì không đưa lên trang
a, b = e.cam_closed()
b[0, 0] -= e.CAM_W / 2          # nửa ô vuông của nếp gấp vẽ riêng
rib, top = e.ribbons(), e.KIT[2] + e.KIT_T
pin = top + 2.5
Path(sys.argv[1]).write_text(json.dumps({
    "W": e.W, "L": e.L, "H": e.H, "LID_T": e.LID_T, "BAN_LE": e.WALL, "KIT": [*e.KIT[:2], top], "PCB": [e.OFF_X - 119, e.OFF_Y - 65, e.PCB_Z],
    "luoi": {"de": luoi(base), "nap": luoi(e.close(lid)), "ga": luoi(plate)},
    "vit": {"kit": e.KIT_HOLES, "pcb": [e.b2e(*h) for h in e.HOLES], "tuong": [*e.WALL_HOLES, e.TAB_HOLE], "man": e.LCD_HOLES, "cam": e.CAM_HOLES,
            "canh": [(x, z) for x in e.SCREW_X for z in (e.H - e.SCREW_DZ, e.LOCK_Z)]},
    "cap": {"p1": deu(rib["cáp P1"], 60), "p2": deu(rib["cáp P2"], 100), "man": deu(e.ffc_closed()[::-1], 160), "camA": deu(a[:-1], 20), "camB": deu(b, 240)},
    "dau": [["P1", *e.P1_C, pin + e.RISER, "kit"], ["P2", *e.P2_C, pin + e.P2_UP, "kit"], ["P1", *e.J10_C, e.PCB_Z + e.PCB_T + 5, "mach"], ["P2", *e.J12_C, e.PCB_Z + e.PCB_T + 5, "mach"]],
    "rao": [*e.P1_C, pin, pin + e.RISER], "day": e.SIGNAL, "cong": [[*e.J6_C, e.J6_PAD], [*e.J7_C, e.J7_PAD]], "dauGat": e.SW_TIP, "jack": e.JACK, "capTuong": e.CABLE,
    "camera": {"tam": e.CAM_C, "mep": e.CAM_EDGE, "bo": e.CAM_S, "ong": e.CAM_LENS, "z": e.H - e.CAM_POST, "cong": e.CAM_PORT},
}, ensure_ascii=False, separators=(",", ":")))
