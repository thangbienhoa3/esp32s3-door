"""Kiểm tra gói sản xuất board ngoài vẽ trên Cuprio (fab/cuprio-r31): chân ↔ net, strapping, vị trí cơ khí,
BOM ↔ CPL ↔ DNP, DRC, đủ lớp Gerber. Chạy: python3 tests/check_cuprio.py"""
import csv, pathlib, re, sys, zipfile
from collections import defaultdict

D = pathlib.Path(__file__).resolve().parent.parent / "fab" / "cuprio-r31"
def f(pat):
    hits = list(D.glob(pat))
    assert len(hits) == 1, f"{pat}: {len(hits)} file"
    return hits[0]

# Netlist IPC-D-356A lấy từ đồng thật, đơn vị 0,0001 inch, gốc ở góc dưới trái
nets, pos, vias = defaultdict(set), defaultdict(list), []
for l in f("Fabrication/*netlist.ipc").read_text().splitlines():
    if l[:3] not in ("317", "327", "367"): continue
    net, ref, pin = l[3:17].strip(), l[20:26].strip(), l[27:31].strip()
    x, y = (int(v) * 0.00254 for v in re.search(r"X([+-]\d+)Y([+-]\d+)", l).groups())
    if ref == "VIA": vias.append((net, x, 80 - y)); continue
    nets[ref, pin].add(net); pos[ref, pin].append((x, 80 - y))

def table(ref, s, start=1): return {(ref, str(i)): n for i, n in enumerate(s.split(), start)}
expect = {
    **table("U1", "GND +3V3 EN CAM_SIOD CAM_SIOC CAM_VSYNC CAM_HREF XCLK_R CAM_Y9 CAM_Y8 CAM_Y7 CAM_Y4 USB_DM USB_DP "
                  "N/C N/C CAM_Y3 CAM_Y5 CAM_Y2 CAM_Y6 CAM_PCLK I2C_SCL RS485_DE LCD_SCL_R LCD_SDA_R N/C GPIO0 "
                  "N/C N/C N/C LCD_RES LCD_DC_R LCD_CS LCD_BL TOUCH_INT RS485_RX RS485_TX LED I2C_SDA GND GND"),
    **table("J2", "N/C GND CAM_SIOD CAM_AVDD CAM_SIOC CAM_RESET CAM_VSYNC CAM_PWDN CAM_HREF CAM_DVDD CAM_DOVDD CAM_Y9 "
                  "CAM_XCLK CAM_Y8 GND CAM_Y7 CAM_PCLK CAM_Y6 CAM_Y2 CAM_Y5 CAM_Y3 CAM_Y4 GND CAM_AFVDD"),
    **table("J3", "LCD_VCC GND LCD_CS LCD_RES LCD_DC LCD_SDA LCD_SCL LCD_BL N/C I2C_SCL LCD_RES I2C_SDA TOUCH_INT N/C"),
    **table("J4", "12V_IN GND RS485_A RS485_B"),
    **table("J5", "+3V3 GND I2C_SDA I2C_SCL TOUCH_INT +5V"),
    **table("J6", "+5V TSW1"), **table("J7", "+5V TSW2"),
    **table("U2", "USB_DP GND USB_DM USB_DM VBUS USB_DP"), **table("U3", "GND +3V3 +5V +3V3"),
    **table("U4", "+3V3 GND +3V3 N/C +2V8"), **table("U5", "+5V VIN VIN GND SW BST"),
    **table("U6", "RS485_RX RS485_DE RS485_DE RS485_TX GND RS485_A RS485_B +3V3"),
    **table("D2", "12V_P 12V_IN"), **table("D3", "+5V VBUS"), **table("D5", "RS485_A RS485_B GND"),
    **{("J1", p): n for p, n in dict(A5="CC1", B5="CC2", A6="USB_DP", B6="USB_DP", A7="USB_DM", B7="USB_DM").items()},
    ("U7", "1"): "GND", ("U7", "2"): "GND", ("U7", "3"): "GND", ("U7", "4"): "TAMPER1", ("U7", "5"): "TAMPER2",
    ("U7", "14"): "I2C_SCL", ("U7", "15"): "I2C_SDA", ("U7", "16"): "+3V3",
}
err = [f"{r}.{p}: {sorted(nets[r, p])} != {n}" for (r, p), n in expect.items() if nets[r, p] != {n}]

def on(net): return {r for (r, _), s in list(nets.items()) if net in s}
for net, refs in {"EN": {"U1", "R3", "C10", "SW1"}, "GPIO0": {"U1", "R4", "SW2"}, "RS485_DE": {"U1", "U6", "R10"},
                  "CAM_DVDD": {"J2", "C15"}, "VBUS": {"J1", "U2", "D3", "C24"}}.items():
    if on(net) != refs: err.append(f"{net} nối {sorted(on(net))}, cần {sorted(refs)}")
for ref, s in {"R1": {"CC1", "GND"}, "R2": {"CC2", "GND"}, "R3": {"EN", "+3V3"}, "R4": {"GPIO0", "+3V3"},
               "R10": {"RS485_DE", "GND"}, "R11": {"RS485_A", "RS485_B"}, "R18": {"XCLK_R", "CAM_XCLK"}}.items():
    if nets[ref, "1"] | nets[ref, "2"] != s: err.append(f"{ref} sai net")

# Vị trí vỏ hộp cần: tâm J2 y = 8,8; tâm J3 x = 30 và chân 1 bên phải; J5 quanh (56, 41)
mid = lambda ref, a, b, k: (pos[ref, a][0][k] + pos[ref, b][0][k]) / 2
for what, got, want in (("J2 tâm y", mid("J2", "1", "24", 1), 8.8), ("J3 tâm x", mid("J3", "1", "14", 0), 30),
                        ("J5 x", mid("J5", "1", "6", 0), 56), ("J5 y", mid("J5", "1", "6", 1), 41)):
    if abs(got - want) > 0.1: err.append(f"{what} = {got:.2f}, cần {want}")
if pos["J3", "1"][0][0] < pos["J3", "14"][0][0]: err.append("J3 chân 1 không ở bên phải")

rows = lambda p: list(csv.DictReader(f(p).open(encoding="utf-8-sig")))
bom = {r.strip() for x in rows("Assembly/*BOM.csv") for r in x["Designator"].split(",")}
cpl = {x["Designator"] for x in rows("Assembly/*CPL.csv")}
dnp = {x["Designator"] for x in rows("Assembly/*DNP.csv")}
if bom != cpl: err.append(f"BOM khác CPL: {sorted(bom ^ cpl)}")
if dnp != {"R22", "C23"} or dnp & bom: err.append(f"DNP sai: {sorted(dnp)}")
if any(not x["LCSC Part #"] for x in rows("Assembly/*BOM.csv")): err.append("BOM thiếu mã LCSC")
if " 0 errors" not in f("Documentation/*drc.txt").read_text(): err.append("DRC còn lỗi")
names = zipfile.ZipFile(f("Fabrication/*gerbers.zip")).namelist()
for s in "F_Cu B_Cu F_Mask B_Mask F_Paste F_Silkscreen Edge_Cuts PTH NPTH".split():
    if not any(re.search(rf"-{s}\.", n) for n in names): err.append(f"thiếu lớp {s}")

print("\n".join(err) or f"ĐẠT: {len(expect)} chân, {len(bom)} linh kiện, {len(vias)} via")
sys.exit(bool(err))
