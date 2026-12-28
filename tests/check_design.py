"""Kiểm tra tự động board esp32s3-door: chân module ↔ net (theo docs/pinmap.md, ESP32-S3-WROOM-1 datasheet,
ESP32-S3-EYE v2.2), chân strapping, relay an toàn khi boot, BOM ↔ CPL, DRC/ERC, đủ file fab.
Chạy: python3 tests/check_design.py  (sau khi xuất fab/ bằng MCP)"""
import csv, json, pathlib, sys, xml.etree.ElementTree as ET

fab = pathlib.Path(__file__).resolve().parent.parent / "fab"
N = "esp32s3-door"
nets = {}
for n in ET.parse(fab / f"{N}.xml").getroot().iter("net"):
    for node in n.iter("node"):
        nets[(node.get("ref"), node.get("pin"))] = n.get("name").lstrip("/")
def net(ref, pin): return nets.get((ref, str(pin)))

expect = {
    # module: nguồn, reset, boot, USB
    ("U1", 1): "GND", ("U1", 40): "GND", ("U1", 41): "GND", ("U1", 2): "+3V3", ("U1", 3): "EN",
    ("U1", 27): "GPIO0", ("U1", 13): "USB_D-", ("U1", 14): "USB_D+",
    # camera (gán như ESP32-S3-EYE để chạy ESP-WHO)
    ("U1", 4): "CAM_SIOD", ("U1", 5): "CAM_SIOC", ("U1", 6): "CAM_VSYNC", ("U1", 7): "CAM_HREF",
    ("U1", 8): "CAM_XCLK", ("U1", 9): "CAM_Y9", ("U1", 10): "CAM_Y8", ("U1", 11): "CAM_Y7",
    ("U1", 12): "CAM_Y4", ("U1", 17): "CAM_Y3", ("U1", 18): "CAM_Y5", ("U1", 19): "CAM_Y2",
    ("U1", 20): "CAM_Y6", ("U1", 21): "CAM_PCLK",
    # LCD, relay, LED, header
    ("U1", 24): "LCD_SCL", ("U1", 25): "LCD_SDA", ("U1", 31): "LCD_RES", ("U1", 32): "LCD_DC",
    ("U1", 33): "LCD_CS", ("U1", 34): "LCD_BL_N", ("U1", 23): "RELAY", ("U1", 38): "LED",
    ("U1", 22): "GPIO14", ("U1", 35): "GPIO42", ("U1", 39): "GPIO1", ("U1", 36): "U0RXD", ("U1", 37): "U0TXD",
    # USB-C
    ("J1", "A6"): "USB_D+", ("J1", "B6"): "USB_D+", ("J1", "A7"): "USB_D-", ("J1", "B7"): "USB_D-",
    ("J1", "A5"): "CC1", ("J1", "B5"): "CC2", ("U2", 1): "USB_D+", ("U2", 3): "USB_D-", ("U2", 5): "VBUS", ("U2", 2): "GND",
    # LDO 3V3
    ("U3", 3): "VBUS", ("U3", 2): "+3V3", ("U3", 1): "GND",
    # LDO camera
    ("U4", 1): "+3V3", ("U4", 5): "AVDD_2V8", ("U5", 1): "+3V3", ("U5", 5): "DVDD_1V3",
    # J3 nối thẳng 1-1 với header 14 chân của màn MSP4031
    ("J3", 1): "VBUS", ("J3", 2): "GND", ("J3", 3): "LCD_CS", ("J3", 4): "LCD_RES", ("J3", 5): "LCD_DC",
    ("J3", 6): "LCD_SDA", ("J3", 7): "LCD_SCL", ("J3", 8): "LCD_BL", ("J3", 10): "GPIO14",
    ("J3", 11): "LCD_RES", ("J3", 12): "GPIO1", ("J3", 13): "GPIO42",
    ("Q2", 1): "LCD_BL_N", ("Q2", 2): "+3V3", ("Q2", 3): "LCD_BL",
    # relay: N-MOSFET kéo cuộn dây từ VBUS, diode ngược, tiếp điểm ra cầu đấu
    ("Q1", 1): "RELAY_G", ("Q1", 2): "GND", ("Q1", 3): "RELAY_COIL",
    ("K1", 2): "VBUS", ("K1", 5): "RELAY_COIL", ("K1", 1): "LOCK_COM", ("K1", 3): "LOCK_NO", ("K1", 4): "LOCK_NC",
    ("J4", 1): "LOCK_COM", ("J4", 2): "LOCK_NO", ("J4", 3): "LOCK_NC",
}
fpc = {2: "GND", 3: "CAM_SIOD", 4: "AVDD_2V8", 5: "CAM_SIOC", 6: "CAM_RESET", 7: "CAM_VSYNC", 8: "CAM_PWDN",
       9: "CAM_HREF", 10: "DVDD_1V3", 11: "+3V3", 12: "CAM_Y9", 13: "CAM_XCLK", 14: "CAM_Y8", 15: "GND",
       16: "CAM_Y7", 17: "CAM_PCLK", 18: "CAM_Y6", 19: "CAM_Y2", 20: "CAM_Y5", 21: "CAM_Y3", 22: "CAM_Y4"}
expect.update({("J2", p): n for p, n in fpc.items()})
err = [f"{r}.{p}: {net(r, p)} != {n}" for (r, p), n in expect.items() if net(r, p) != n]

# strapping GPIO3/46/45 (chân 15/16/26) và PSRAM 35/36/37 (28–30) phải để trống
for p in (15, 16, 26, 28, 29, 30):
    if not (net("U1", p) or "unconnected").startswith("unconnected"):
        err.append(f"U1.{p} (strapping/PSRAM) bị dùng: {net('U1', p)}")
# GPIO0 chỉ được nối kéo lên + nút BOOT, không tải điều khiển
g0 = {r for (r, _), n in nets.items() if n == "GPIO0"}
if g0 != {"U1", "R4", "SW2"}: err.append(f"GPIO0 nối lạ: {sorted(g0)}")

pair = lambda ref: {net(ref, 1), net(ref, 2)}
for ref, s in {"R1": {"CC1", "GND"}, "R2": {"CC2", "GND"}, "R3": {"EN", "+3V3"}, "C5": {"EN", "GND"},
               "R4": {"GPIO0", "+3V3"}, "SW1": {"EN", "GND"}, "SW2": {"GPIO0", "GND"},
               "R6": {"CAM_SIOD", "+3V3"}, "R7": {"CAM_SIOC", "+3V3"}, "R8": {"CAM_RESET", "+3V3"},
               "R9": {"CAM_PWDN", "GND"}, "R10": {"LCD_BL_N", "+3V3"},
               "R14": {"GPIO1", "+3V3"}, "R15": {"GPIO14", "+3V3"},
               "R11": {"RELAY", "RELAY_G"}, "R12": {"RELAY_G", "GND"},  # kéo xuống: khoá không mở khi boot
               "D2": {"VBUS", "RELAY_COIL"}, "C3": {"+3V3", "GND"}, "C4": {"+3V3", "GND"}}.items():
    if pair(ref) != s: err.append(f"{ref}: {pair(ref)} != {s}")

rows = list(csv.DictReader(open(fab / f"{N}-bom.csv")))
if not any(row["Refs"] == "U5" and row["Value"] == "TLV70213DBVR" for row in rows):
    err.append("U5 phải cấp 1.3 V cho DVDD")
bom = {r.strip() for row in rows for r in (row.get("Refs") or "").replace(";", ",").split(",") if r.strip()}
pos = {row["Ref"]: row for row in csv.DictReader(open(fab / f"{N}-pos.csv"))}
cpl = set(pos)
# J3 đúng tâm bo (x=130) và nằm ngang, để cáp sang màn đi thẳng, không xoắn
j3 = pos["J3"]
if abs(float(j3["PosX"]) + 16.51 - 130) > 0.05 or float(j3["Rot"]) != 90: err.append(f"J3 lệch tâm màn: {j3}")
if bom != cpl: err.append(f"BOM≠CPL: {sorted(bom ^ cpl)}")

drc = json.load(open(fab / f"{N}-drc.json"))
# CLAUDE.md: chỉ chấp nhận cảnh báo silkscreen
drc["violations"] = [v for v in drc["violations"] if not (v["severity"] == "warning" and v["type"].startswith("silk_"))]
for key in ("violations", "unconnected_items", "schematic_parity"):
    if drc[key]: err.append(f"DRC {key}: {len(drc[key])}")
if any(sheet["violations"] for sheet in json.load(open(fab / f"{N}-erc.json"))["sheets"]):
    err.append("ERC còn vi phạm")

g = fab / "gerber"
drill = g / f"{N}.drl"
if drill.exists():
    lines = drill.read_text().splitlines()
    tool = next((line.split("C")[0] for line in lines if line.endswith("C3.200")), None)
    holes = set()
    active = False
    for line in lines:
        if line.startswith("T"): active = line == tool
        if active and line.startswith("X"):
            holes.add(tuple(map(float, line[1:].split("Y"))))
    if holes != {(103.5, -94.5), (154.5, -78), (156, -126)}:
        err.append(f"Lỗ M3 không khớp với hộp: {holes}")
for f in (f"{N}-F_Cu.gtl", f"{N}-B_Cu.gbl", f"{N}-Edge_Cuts.gm1", f"{N}-F_Mask.gts", f"{N}.drl"):
    if not (g / f).exists(): err.append(f"thiếu {f}")

print("\n".join(err) or "OK: pinout, strapping, relay, BOM/CPL, DRC/ERC, Gerber đều đạt"); sys.exit(bool(err))
