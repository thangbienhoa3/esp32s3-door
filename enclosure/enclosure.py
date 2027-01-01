"""Hộp nylon (SLS/MJF) cho board ngoài `devkit/`, kit ESP32-P4-NANO và màn 4.0" MSP4031: tấm gá tường (plate) + đế (base) + nắp trước (lid).
Kit nằm trên, PCB nằm dưới, cùng tựa vào lưng đế; màn và camera bắt vào nắp.

Chạy: python enclosure.py  (cần: pip install manifold3d numpy matplotlib)
Ra: base.stl, lid.stl, plate.stl, thu-camera.stl (miếng in thử lỗ camera), preview.png cùng thư mục. Dừng nếu có linh kiện va vào vỏ.

Toạ độ hộp: x sang phải, y từ mép trên xuống, z từ mặt lưng ra ngoài.
Board toạ độ KiCad (bx, by) -> hộp: x = bx - 119 + OFF_X, y = by - 65 + OFF_Y.
Nắp: móc 2 ngàm ở mép trên, siết 2 vít M3 ở cạnh dưới; mặt trước không có vít.
Tấm gá nằm lọt trong viền lưng đế (z âm), bắt tường bằng vít M4. Đế móc vào 2 móc trên, ngả vào, siết 2 vít M3 ở cạnh dưới.
Điện: demo thì cắm adapter vào jack DC ở cạnh dưới; lắp thật thì cáp âm tường vào lưng hộp.
Hai công tắc tamper D2F-01L: J6 tì vào miếng rời của tấm gá, J7 bị chốt trên nắp đè.
"""
import os
from itertools import combinations
import numpy as np
from manifold3d import CrossSection, Manifold, OpType

HERE = os.path.dirname(os.path.abspath(__file__))

# ---- Board (đo từ board KiCad) ----
PCB_W, PCB_L, PCB_T = 60.0, 80.0, 1.6
HOLES = [(122.5, 109.5), (173.5, 93.0), (175.0, 141.0)]  # H1..H3, M3
REST = (121.5, 79.0)        # cột đỡ không vít cho góc trên trái (không có chỗ khoan lỗ)
J4_X = (155.2, 171.4)       # bề ngang cầu đấu J4
# ---- Kit ESP32-P4-NANO (file STEP và bản vẽ cơ khí của Waveshare), xoay 90 độ ngược chiều kim đồng hồ: P1 ở dưới, USB-C quay sang trái ----
KIT = (17.8, 4.5, 7.7)      # góc trên trái và mặt dưới của bo; cách lưng 5.5 vì linh kiện mặt dưới sâu 2.2 và móc tấm gá nằm dưới kit
KIT_S, KIT_T = 50.0, 1.6
KIT_HOLES = [(KIT[0] + x, KIT[1] + y) for x in (2.45, 47.55) for y in (2.45, 47.55)]    # lỗ 2.7, vít M2.5
KIT_PILOT = 2.1             # lỗ mồi vít M2.5 tự ren
# ---- Hai cáp dẹt 2x13: đầu IDC 38 x 6.1 (chưa đo). P1 cắm qua rào nối cao vì giắc loa nằm sát hàng chân ----
IDC = (38.0, 6.1, 8.7)      # dài, rộng, cao
P1_C, P2_C = (39.8, 51.7), (39.8, 7.3)      # tâm hàng chân trên kit
J10_C, J12_C = (39.79, 62.13), (35.49, 77.13)   # tâm J10, J12 trên PCB (từ KiCad)
P2_UP = 0.9                 # góc đầu cáp P2 đè lên nút RESET 0.2 mm nên cắm cao hơn chừng này (đo lại theo đầu cáp thật)
RISER = 8.5                 # rào nối cao cắm thêm ở P1
RIBBON_W = 33.0

# ---- Màn MSP4031 (bản vẽ của hãng, docs/datasheets/man-hinh/MSP4031_size.pdf) ----
# Màn lắp xuôi: cổng cáp dẹt P2 ở mép trên, miệng quay lên. Hàng chân cắm ở mép dưới để trống.
LCD_W, LCD_L = 60.88, 108.0
LCD_HOLE = (54.88, 102.0)   # khoảng cách tâm lỗ
LCD_VA = (55.98, 83.82)     # vùng nhìn thấy của kính
LCD_VA_TOP = 9.21           # mép trên bo -> mép trên vùng nhìn
LCD_AA = (55.68, 83.52)     # vùng có hình
LCD_GLASS = (6.71, 94.57)   # kính: cách mép trên bo, chiều dài
LCD_FACE = 4.85             # mặt kính -> mặt trước bo
LCD_BACK = 6.45             # mặt kính -> mặt sau bo
LCD_SMD = 8.65              # tính cả linh kiện mặt sau
LCD_PINS = 13.93            # mép trái bo -> chân cắm đầu tiên
P2_MOUTH = 6.79             # mép trên bo -> miệng cổng P2, nằm giữa bề ngang
# ---- Cáp màn: cáp dẹt mua sẵn, 14 sợi, bước 0.5, dài 80 ----
FFC_W, FFC_PLUG = 7.5, 3.5      # bề rộng, phần cắm trong mỗi đầu (đo lại theo đầu nối thật)
FFC_LEN = 80                    # cáp 100 cũng xếp vừa (check thử cả hai)
J3_X, J3_MOUTH = 149.0, 133.4   # KiCad: tâm và miệng J3 (nằm ngang, miệng quay lên phía kit)

# ---- Thông số hộp ----
WALL, BACK, LID_T = 2.2, 2.2, 2.4
R = 8.0                     # bo góc đứng
EDGE = 2.0                  # bo cạnh mặt trước (nhỏ hơn LID_T)
GAP = 7.0                   # hai bên board
STANDOFF = 5.0              # chừa chân xuyên lỗ của rào cắm và cầu đấu
ABOVE = 33.0                # mặt board tới mặt trong nắp
PILOT = 2.6                 # lỗ mồi vít M3 tự ren
FIT = 0.3                   # khe lắp, theo dung sai nylon
# ---- Camera OV5647, bo 25 x 24 xoay 90 độ cho ảnh dọc, cổng cáp quay sang trái. CHƯA ĐO hàng thật: in thu-camera.stl thử trước ----
CAM_C = (39.2, 30.0)            # tâm ống kính
CAM_EDGE = 14.5                 # tâm ống kính -> mép có cổng cáp (bên trái)
CAM_S = (24.0, 25.0, 1.2)       # bề ngang sau khi xoay, bề dọc, dày
CAM_HOLES = [(CAM_C[0] + x, CAM_C[1] + y) for x in (-5.0, 7.5) for y in (-10.5, 10.5)]     # lỗ M2, cách nhau 12.5 x 21
CAM_LENS = (7.6, 5.9)           # đường kính vành, cao tính từ mặt trước bo
CAM_POST = 4.6                  # trụ trên nắp: vành ống kính ló qua lỗ, thụt 1.1 so với mặt ngoài
CAM_D = 9.2                     # lỗ trên nắp
CAM_PORT = 2.6                  # cổng cáp nhô ra sau bo
CSI = (29.5, 38.8, 15.0)        # tâm khe và đỉnh cổng CAM trên kit, miệng quay lên
CAM_W, CAM_FREE = 16.0, 150 - 2 * 4.0       # cáp 15 chân dài 150, cắm trong mỗi đầu 4
LCD_TOP = 69.5              # mép trên bo màn
LCD_GAP = 0.2               # nắp không tì lên kính

OFF_X, OFF_Y = WALL + GAP, 57.2
W = PCB_W + 2 * (GAP + WALL)
L = 188.2
PCB_Z = BACK + STANDOFF     # mặt dưới board
H = PCB_Z + PCB_T + ABOVE   # mặt trong của nắp
CX = W / 2
LOW = 48.0                  # nửa dưới của hộp cũ (jack, cầu chì, dây, tamper, vít khoá) dời xuống nguyên khối chừng này
LCD_X0 = CX - LCD_W / 2
LCD_HOLES = [(CX + sx * LCD_HOLE[0] / 2, LCD_TOP + LCD_L / 2 + sy * LCD_HOLE[1] / 2)
             for sx in (-1, 1) for sy in (-1, 1)]
TAB_X = (26.0, W - 26.0)    # ngàm mép trên
SCREW_X = (16.0, W - 16.0)  # vít cạnh dưới
SCREW_DZ = 5.5              # tâm vít cạnh dưới, tính từ mặt trong nắp

# ---- Tấm gá tường ----
PLATE_T = 4.0               # viền lưng đế sâu bằng đây, che kín tấm gá
PLATE_FIT = 0.8             # khe quanh tấm gá, đủ để ngả hộp khi treo
HOOK_X = (31.0, 52.0)       # nằm giữa hai trụ trên của kit
HOOK_Y = (3.3, 5.8, 9.4)    # đỉnh lưỡi móc, mặt trên và mặt dưới cổ móc
LOCK_Z, LOCK_Y = 5.0, (LOW + 126.5, LOW + 135.8)    # vít M3 khoá đế vào tấm gá, ngay dưới 2 vít nắp
WALL_HOLES = [(13.0, 30.0), (W - 13.0, 30.0), (13.0, LOW + 118.0), (W - 13.0, LOW + 118.0)]
BOX_C, BOX_PITCH = LOW + 65.0, 83.5   # đế âm chữ nhật: tâm y, khoảng cách 2 lỗ vít (đo lại theo đế âm thật)
CABLE = (sum(J4_X) / 2 - 119 + OFF_X, LOW + 108.0)    # cáp từ tường vào, thẳng dưới J4, trong lòng đế âm
CABLE_HOLE = 9.5            # lỗ lắp gioăng cao su cho đuôi cáp J4 bốn lõi khoảng 5.5 mm (đo lại theo cáp thật)

# ---- Jack nguồn 12 V cho demo: XKB DC-022B-2.0 (LCSC C319097, docs/datasheets/nguon/DC-022B-2.0_C319097.pdf), lỗ tròn ở cạnh dưới ----
JACK = (14.9, 22.0)         # tâm lỗ x, z: bên trái, cùng phía cầu chì để dây 12 V không đi ngang hai công tắc tamper; giữa vít khoá và vít nắp
JACK_HOLE = 8.4             # ren M8x0.75, dài 8.1; vành ngoài 10 x 4.1; đai ốc 9.6 x 2; chân hàn dài thêm 6
# ---- Cầu chì 1 A nối dây (vỏ cầu chì 5x20), nằm dọc trên hai gối, siết bằng dây rút ----
FUSE_X, FUSE_Z, FUSE_Y = 13.0, 21.0, (LOW + 66.0, LOW + 116.0)  # tâm x, z và khoảng chừa theo y (đầu trên gác qua mép board); chưa đo vỏ thật nên chừa 50 mm
FUSE_D = 13.0               # đường kính lớn nhất nhận được
FUSE_REST = (LOW + 94.5, LOW + 109.0)   # tâm y của hai gối
SPLICE = (25.5, LOW + 114.0, 24.0)    # cút nối cần gạt 2 dây kiểu WAGO 221, nằm ngang, hai lỗ dây quay sang trái: mép trái x, tâm y, tâm z
SPLICE_BOX = (18.6, 13.2, 8.4)  # dài x, rộng y, cao z
SPLICE_REST = (7.0, 13.5)   # gối đỡ, tính từ mép trái cút nối; nằm giữa dây rút của hai trụ
# ---- Dây trong hộp: các điểm đi qua. Dây 12 V ở nửa trái, dây tamper đi từ bên phải, luồn dưới cút nối ----
J4_PIN = [sum(J4_X) / 2 - 119 + 9.2 + (i - 1.5) * 3.81 for i in range(4)]
TRUNK_Y, TRUNK_Z = (LOW + 106.4, LOW + 108.4), 14.3     # dây đỏ và đen đi sát nhau, ngang tầm lỗ vặn vít của phích J4
POST_X = (30.5, 41.0)       # hai trụ buộc bó dây; dây rút 2.5 mm
TIE_W, TIE_T = 2.5, 1.1     # dây rút 2.5 x 100 mm
COS = (LOW + 100.6, LOW + 104.8, 2.6)   # cổ nhựa của đầu cos pin rỗng 0.5 mm2: từ y, tới y, đường kính; phần đầu nằm trong lỗ J4
CO_NHIET = (33.9, 37.6)     # ống co nhiệt gom hai dây, x từ - tới, giữa hai trụ
POWER = {
    "jack tới cút nối": [(12.2, 127.2, 22), (13.2, 122.5, 23), (18, 119.8, 24.5), (22.5, 117.6, 24), (27.5, 117.2, 24)],
    "cút nối tới cầu chì": [(27.5, 110.8, 24), (23.5, 111, 23.5), (20.8, 114.5, 21.5), (16.5, 117.2, 21), (13, 115.5, 21), (13, 111, 21)],
    "cầu chì tới J4": [(13, 71, 21), (13.6, 67, 21.5), (18.5, 66, 22), (22.6, 71, 22), (23.4, 90, 20), (24.2, 101, 15.8), (27, TRUNK_Y[0] - LOW - 0.1, TRUNK_Z + 0.1), (34, TRUNK_Y[0] - LOW, TRUNK_Z), (44, TRUNK_Y[0] - LOW, TRUNK_Z), (J4_PIN[0] - 0.9, TRUNK_Y[0] - LOW - 0.6, TRUNK_Z), (J4_PIN[0], 104.6, TRUNK_Z), (J4_PIN[0], 99, TRUNK_Z)],
    "âm tới J4": [(17.6, 127.2, 22), (20, 121, 17), (22.2, 115.5, 13), (23.6, 111, 13.8), (27, TRUNK_Y[1] - LOW + 0.1, TRUNK_Z), (34, TRUNK_Y[1] - LOW, TRUNK_Z), (45, TRUNK_Y[1] - LOW, TRUNK_Z), (J4_PIN[1] - 1.6, TRUNK_Y[1] - LOW - 1, TRUNK_Z), (J4_PIN[1], 105.2, TRUNK_Z), (J4_PIN[1], 99, TRUNK_Z)],
}
SIGNAL = {
    "J6": [(62, 52, 16.5), (67, 55, 15.5), (71.6, 64, 13.5), (71.6, 98, 13.5), (67, 112, 17), (59, 118, 18)],
    "J7": [(62, 43, 16.5), (67, 45, 17), (71.6, 54, 18.5), (71.6, 98, 18.5), (68, 110, 16), (60, 116.5, 18), (54, 117, 18), (46, 117, 17.5), (39, 117.2, 14.5), (30, 118.1, 9)],
}
POWER, SIGNAL = ({k: [(x, y + LOW, z) for x, y, z in v] for k, v in d.items()} for d in (POWER, SIGNAL))
POWER_GAP = 3.0             # khoảng hở tối thiểu từ dây 12 V tới công tắc tamper, chân hàn và chốt trên nắp

# ---- Công tắc tamper Omron D2F-01L (datasheet tr. 3, 4): gốc ở giữa hai lỗ vít, cần gạt hướng lên ----
SW_L, SW_W = 12.8, 5.8      # dài, dày
SW_UP, SW_DOWN = 5.0, 1.5   # thân phía trên, phía dưới tâm lỗ
SW_PIN, SW_PITCH = 3.5, 6.5 # chân dài thêm, khoảng cách lỗ M2
SW_TIP = 5.4                # tâm công tắc -> đầu cần gạt
SW_SET = (5.0, 8.0)         # tâm lỗ -> mặt tì: điểm tác động 6.8 +-1.5 trừ 0.3, nên lỗ vít phải là rãnh
J6_C, J6_PAD = (46.0, LOW + 124.0), 3.5       # tâm công tắc tường, mặt tì cao hơn lưng đế
J7_C, J7_PAD = (28.4, LOW + 128.8), 22.0      # tâm công tắc nắp (nằm dọc y), mặt tì = đầu chốt trên nắp
TAB = (33.0, LOW + 116.5, 55.5, LOW + 130.0)        # miếng rời của tấm gá: có vít tường riêng, chỉ dính bằng cầu mỏng
TAB_HOLE = (40.0, LOW + 123.0)


def b2e(bx, by):
    return bx - 119 + OFF_X, by - 65 + OFF_Y


def box(x0, y0, z0, x1, y1, z1):
    return Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])


def cyl(x, y, z0, z1, d, d_top=None):
    return Manifold.cylinder(z1 - z0, d / 2, (d_top or d) / 2, 64).translate([x, y, z0])


def ycyl(x, z, y0, y1, d, d_end=None):
    """Trụ nằm dọc trục y, từ y0 tới y1."""
    return Manifold.cylinder(y1 - y0, d / 2, (d_end or d) / 2, 64).rotate([-90, 0, 0]).translate([x, y0, z])


def rounded(inset, z0, z1):
    core = CrossSection.square([W - 2 * R, L - 2 * R]).translate([R, R])
    return core.offset(R - inset, quality=96).extrude(z1 - z0).translate([0, 0, z0])


def rib(x0, x1, yz):
    """Tấm dày từ x0 tới x1, mặt cắt là đa giác lồi (y, z)."""
    return Manifold.hull_points(np.array([(x, y, z) for x in (x0, x1) for y, z in yz], float))


def j6_mount():
    """Vách bắt công tắc tường: mặt vách vuông góc trục y, vít M2 từ phía mép dưới hộp."""
    (x, y), y0 = J6_C, J6_C[1] + SW_W / 2 + 0.2
    zs = [J6_PAD + h for h in SW_SET]
    m = box(x - 7.5, y0, BACK - 0.1, x + 7.5, y0 + 3, zs[1] + 3)
    for x0 in (x - 7.5, x + 5.5):
        m += rib(x0, x0 + 2, [(y0 + 1, BACK - 0.1), (y0 + 5, BACK - 0.1), (y0 + 1, zs[1] + 3)])
    for s in (-1, 1):
        m -= Manifold.batch_hull([ycyl(x + s * SW_PITCH / 2, z, y0 - 1, y0 + 4, 2.4) for z in zs])
    return m


def j7_mount():
    """Vách bắt công tắc nắp: mặt vách vuông góc trục x, nằm giữa công tắc và khe gió để chắn que chọc."""
    (x, y), x0 = J7_C, J7_C[0] + SW_W / 2 + 0.2
    zs = [J7_PAD - h for h in SW_SET[::-1]]
    m = box(x0, y - 8, BACK - 0.1, x0 + 3, L - WALL + 0.1, zs[1] + 3)
    for y0 in (y - 8, y + 6):
        m += Manifold.hull_points(np.array([(a, b, c) for b in (y0, y0 + 2) for a, c in
                                            ((x0 + 1, BACK - 0.1), (x0 + 6.5, BACK - 0.1), (x0 + 1, zs[1] + 3))], float))
    for s in (-1, 1):
        m -= Manifold.batch_hull([Manifold.cylinder(5, 1.2, 1.2, 64).rotate([0, 90, 0]).translate([x0 - 1, y + s * SW_PITCH / 2, z]) for z in zs])
    return m


def cable_post():
    """Cột giữ cáp: cáp đứng thẳng trong rãnh, siết bằng dây rút luồn qua hai khe."""
    x, y = CABLE
    y0, top = y + 1.8, 19.0
    m = box(x - 6, y0, BACK - 0.1, x + 6, y0 + 5, top) - cyl(x, y, 0, top + 1, 5.6)
    m += rib(x - 1.5, x + 1.5, [(y0 + 4, BACK - 0.1), (y0 + 9, BACK - 0.1), (y0 + 4, top - 7)])
    for s in (-1, 1):
        m -= box(x + s * 4.2 - 0.8, y0 - 1, top - 6, x + s * 4.2 + 0.8, y0 + 6, top - 2)
    return m


def fuse_rests():
    """Hai gối đỡ vỏ cầu chì; dây rút luồn qua lỗ dưới lòng gối."""
    m = Manifold()
    for y in FUSE_REST:
        m += box(FUSE_X - 7, y - 3, BACK - 0.1, FUSE_X + 7, y + 3, FUSE_Z - 2) - ycyl(FUSE_X, FUSE_Z, y - 4, y + 4, FUSE_D + 0.4)
        m -= box(FUSE_X - 8, y - 1.8, FUSE_Z - 11, FUSE_X + 8, y + 1.8, FUSE_Z - 9)
    return m


def splice_rest():
    """Gối đỡ cút nối, siết bằng dây rút; vách bên cạnh chặn dây 12 V chùng sang công tắc J7."""
    x, y, z = SPLICE
    top, half = z - SPLICE_BOX[2] / 2, SPLICE_BOX[1] / 2 + FIT
    a, b = SPLICE_REST
    m = box(x + a, y - 4, BACK - 0.1, x + b, y + 1.5, top - 0.1) - box(x + a - 1, y - 1.8, top - 5, x + b + 1, y + 2, top - 2.5)     # khe hở một bên để dây rút nằm giữa hai lỗ dây
    return m + box(x - 3.2, y + half + 0.2, BACK - 0.1, x - 1.4, y + half + 3, z + 3)     # thấp hơn chân cắm của màn 1.3


def wire_posts():
    """Hai trụ đỡ bó dây 12 V trước phích J4: hai rãnh giữ dây, khe dưới luồn dây rút."""
    m = Manifold()
    for x in POST_X:
        m += box(x - 3, TRUNK_Y[0] - 2, BACK - 0.1, x + 3, TRUNK_Y[1] + 2, TRUNK_Z - 0.3)
        for y in TRUNK_Y:
            m -= Manifold.cylinder(8, 1.25, 1.25, 32).rotate([0, 90, 0]).translate([x - 4, y, TRUNK_Z])
        m -= box(x - 1.8, TRUNK_Y[0] - 3, TRUNK_Z - 5, x + 1.8, TRUNK_Y[1] + 3, TRUNK_Z - 2.8)
    return m


def ties():
    """Dây rút đã siết: vòng ôm sát vật cần giữ và chui qua khe của gối."""
    def ring(pts, at, along_x):     # pts: (ngang, z); along_x: dây rút ôm bó dây chạy dọc trục x
        c = CrossSection.hull_points(np.array(pts, float)).offset(0.03, quality=32)
        m = (c.offset(TIE_T, quality=32) - c).extrude(TIE_W).translate([0, 0, -TIE_W / 2])
        # (u, v, w) của mặt cắt -> (at, u, v) hoặc (u, at, v)
        t = [[0, 0, 1, at], [1, 0, 0, 0], [0, 1, 0, 0]] if along_x else [[1, 0, 0, 0], [0, 0, -1, at], [0, 1, 0, 0]]
        return m.transform(np.array(t, float))
    def disc(u, v, r):
        return [(u + r * np.cos(a), v + r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 48, endpoint=False)]
    y0, y1 = TRUNK_Y[0] - 2.05, TRUNK_Y[1] + 2.05
    m = {f"trụ {i + 1}": ring(disc(TRUNK_Y[0], TRUNK_Z, 0.9) + disc(TRUNK_Y[1], TRUNK_Z, 0.9)
                              + [(y, z) for y in (y0, y1) for z in (TRUNK_Z - 3.1, TRUNK_Z - 0.3)], x, True) for i, x in enumerate(POST_X)}
    m |= {f"cầu chì {i + 1}": ring(disc(FUSE_X, FUSE_Z, FUSE_D / 2) + [(FUSE_X + s * 7.05, FUSE_Z - h) for s in (-1, 1) for h in (9.3, 1.95)], y, False)
          for i, y in enumerate(FUSE_REST)}
    x, y, z = SPLICE
    a, b = z - SPLICE_BOX[2] / 2, z + SPLICE_BOX[2] / 2
    return m | {"cút nối": ring([(u, v) for u in (x, x + SPLICE_BOX[0]) for v in (a, b)] + [(x + SPLICE_REST[0] - 0.05, a - 2.8), (x + SPLICE_REST[1] + 0.05, a - 2.8)], y - 0.1, False)}


def sleeves():
    """Cổ nhựa đầu cos ở hai lỗ J4 và ống co nhiệt quanh bó dây."""
    m = {f"đầu cos {i + 1}": ycyl(J4_PIN[i], TRUNK_Z, *COS) for i in (0, 1)}
    c = CrossSection.batch_hull([CrossSection.circle(1.3, 32).translate([y, TRUNK_Z]) for y in TRUNK_Y])
    m["ống co nhiệt"] = c.extrude(CO_NHIET[1] - CO_NHIET[0]).transform(np.array([[0, 0, 1, CO_NHIET[0]], [1, 0, 0, 0], [0, 1, 0, 0]], float))
    return m


def check_ties(base, lid, parts):
    """Dây rút luồn lọt khe, không xuyên linh kiện, dây dẫn hay nắp."""
    solid = {"đế": base, "nắp": close(lid), **{k: v for k, v in parts.items() if k != "cáp vào"}, **{k: wire(v) for k, v in {**POWER, **SIGNAL}.items()}}
    for n, t in {**ties(), **sleeves()}.items():
        for k, m in solid.items():
            if n in sleeves() and (k in POWER or k == "phích J4"):     # cos và ống co nhiệt vốn bọc ngoài dây
                continue
            v = (t ^ m).volume()
            assert v < 0.05, f"đồ buộc {n} xuyên {k}: {v:.2f} mm3"


def wire(points, r=0.9):
    """Ống dây tròn đi qua các điểm."""
    ball = [Manifold.sphere(r, 12).translate(list(map(float, c))) for c in smooth(points)]
    return Manifold.batch_boolean([Manifold.batch_hull([a, b]) for a, b in zip(ball, ball[1:])], OpType.Add)


def check_wires(base, lid, parts):
    """Dây 12 V không xuyên vỏ hay linh kiện, cách công tắc và dây tamper đủ xa ở mọi mức chỉnh."""
    ends = ("jack DC", "cầu chì", "cút nối", "phích J4", "cáp vào")   # cáp tường chỉ nối khi đã tháo dây jack
    keep = {f"công tắc {n} chỉnh {h}": switch(n, h) for n in ("J6", "J7") for h in SW_SET} | {"chốt nắp": lid_pin()}
    low = {n: wire(v, 1.4) for n, v in SIGNAL.items()}
    near = 99.0
    for name, pts in POWER.items():
        w = wire(pts)
        for k, m in {"đế": base, "nắp": close(lid), **{k: v for k, v in parts.items() if k not in ends}}.items():
            v = (w ^ m).volume()
            assert v < 0.05, f"dây {name} xuyên {k}: {v:.2f} mm3"
        for k, m in keep.items():
            g = w.min_gap(m, 30)
            near = min(near, g)
            assert g >= POWER_GAP, f"dây {name} chỉ cách {k} {g:.1f} mm"
        for k, m in low.items():
            assert w.min_gap(m, 30) >= 2, f"dây {name} quá gần dây tamper {k}"
    for n, other in (("J6", "J7"), ("J7", "J6")):    # dây của công tắc này không tì lên công tắc kia
        for h in SW_SET:
            g = low[n].min_gap(switch(other, h), 30)
            assert g >= 2.5, f"dây tamper {n} chỉ cách công tắc {other} {g:.1f} mm"
    for n, w in low.items():
        for k, m in {"đế": base, **{k: v for k, v in parts.items() if k not in ("công tắc J6", "công tắc J7", "J6 J7 + dây")}}.items():
            v = (w ^ m).volume()
            assert v < 0.05, f"dây tamper {n} xuyên {k}: {v:.2f} mm3"
    return near


def jack():
    """Jack DC đã bắt vào cạnh dưới: vành ở ngoài, đai ốc và chân hàn ở trong."""
    x, z = JACK
    return ycyl(x, z, L + 0.01, L + 4.1, 10.0) + ycyl(x, z, L - 8.1, L + 0.1, 8.0) \
        + ycyl(x, z, L - WALL - 2.01, L - WALL - 0.01, 9.6 / np.cos(np.pi / 6)) + box(x - 3, L - 14.1, z - 1.1, x + 3, L - 8, z + 1.1)


def make_base():
    m = rounded(0, -PLATE_T, H) - rounded(WALL, BACK, H + 1) - rounded(WALL, -PLATE_T - 1, 0)
    for bx, by in HOLES:
        x, y = b2e(bx, by)
        m += cyl(x, y, BACK - 0.1, PCB_Z, 6.0) - cyl(x, y, BACK, PCB_Z + 1, PILOT)
    m += cyl(*b2e(*REST), BACK - 0.1, PCB_Z, 5.0)
    for x, y in KIT_HOLES:
        m += cyl(x, y, BACK - 0.1, KIT[2], 5.6) - cyl(x, y, BACK - 0.8, KIT[2] + 1, KIT_PILOT)
    m += j6_mount() + j7_mount() + cable_post() + fuse_rests() + splice_rest() + wire_posts()
    m -= cyl(*CABLE, -1, BACK + 1, CABLE_HOLE)
    for x in HOOK_X:            # khe nhận móc của tấm gá
        m -= box(x - 6.5, HOOK_Y[1] - 0.3, -1, x + 6.5, 13.0, BACK + 1)
    (x, y), t = J6_C, SW_TIP    # cửa cho mặt tì của J6
    m -= box(x + t - 4.5, y - 2.7, -1, x + t + 3.5, y + 2.7, BACK + 1)
    for x in TAB_X:             # hốc ngàm, không thủng ra ngoài
        m -= box(x - 6.5, WALL - 1.5, H - 4.4, x + 6.5, WALL + 1, H - 2.0)
    for x in SCREW_X:           # cạnh dưới, vít M3 đầu bằng: trên siết nắp, dưới khoá vào tấm gá
        m -= box(x - 6, LOCK_Y[0] - 0.5, -1, x + 6, LOCK_Y[1] + 0.6, BACK + 1)
        m += box(x - 6.5, LOCK_Y[1] + 0.7, 0, x + 6.5, L - WALL + 0.1, 11)      # thành dày thêm chỗ vít khoá
        for z in (H - SCREW_DZ, LOCK_Z):
            m -= ycyl(x, z, L - WALL - 3, L + 1, 3.4)
            m -= ycyl(x, z, L - 1.7, L + 0.01, 3.4, 6.6)
    m -= ycyl(*JACK, L - WALL - 1, L + 1, JACK_HOLE)
    for i in range(-2, 3):      # khe thoát nhiệt: gió vào cạnh dưới, ra cạnh trên
        m -= box(46.5 + i * 4 - 1, L - WALL - 1, 13, 46.5 + i * 4 + 1, L + 1, 31)
    for i in range(-6, 7):
        m -= box(CX + i * 4 - 1, -1, 14, CX + i * 4 + 1, WALL + 1, 28)
    for y0, y1, sides in ((40, 52, (0, 1)), (76, 108, (0, 1)), (122, 142, (1,))):   # hai vách: vùng kit, U3, U5; bên trái phía dưới là dây 12 V nên không khoét
        for y in range(y0, y1 + 1, 4):
            for right in sides:
                m -= box(W - WALL - 1 if right else -1, y - 1, 13, W + 1 if right else WALL + 1, y + 1, 27)
    return m


def csk(x, y, dy=0.0):
    """Lỗ vít M4 đầu bằng trên tấm gá; dy > 0 thì là lỗ dài theo chiều dọc."""
    top = -0.2
    at = (y - dy, y + dy)
    return Manifold.batch_hull([cyl(x, v, -PLATE_T - 1, 1, 4.5) for v in at]) \
        + Manifold.batch_hull([cyl(x, v, top - 1.9, top + 0.01, 4.5, 8.5) for v in at])


def make_plate():
    top = -0.2                  # hở 0.2 với lưng đế
    m = rounded(WALL + PLATE_FIT, -PLATE_T, top)
    # miếng rời của J6: rãnh 1 mm quanh, giữ bằng 4 cầu mỏng. Cạy tấm gá thì miếng này ở lại tường, công tắc nhả
    x0, y0, x1, y1 = TAB
    ring = box(x0 - 1, y0 - 1, -PLATE_T - 1, x1 + 1, y1 + 1, 1) - box(x0, y0, -PLATE_T - 1, x1, y1, 1)
    for y in (y0 - 1.1, y1 - 0.1):
        for x in (x0 + 5, x1 - 5):
            ring -= box(x - 0.8, y, -PLATE_T, x + 0.8, y + 1.2, -PLATE_T + 1.2)
    m -= ring
    (x, y), t = J6_C, SW_TIP
    m += box(x + t - 4, y - 2.2, top - 0.1, x + t + 3, y + 2.2, J6_PAD)
    for p in WALL_HOLES + [TAB_HOLE]:
        m -= csk(*p)
    for s in (-1, 1):
        m -= csk(CX, BOX_C + s * BOX_PITCH / 2, 2.0)
    m -= cyl(*CABLE, -PLATE_T - 1, 1, 12.0)
    for x in HOOK_X:
        a, b, c = HOOK_Y
        m += box(x - 6, b, top - 0.1, x + 6, c, BACK + 2.9) + box(x - 6, a, BACK + 0.3, x + 6, c, BACK + 2.9)
    for x in SCREW_X:           # trụ nhận vít khoá
        m += box(x - 5.5, LOCK_Y[0], top - 0.1, x + 5.5, LOCK_Y[1], 8.9)
        m -= ycyl(x, LOCK_Z, LOCK_Y[0] + 1.0, LOCK_Y[1] + 1, PILOT)
    return m


def lid_pin():
    """Chốt trên nắp đè cần gạt J7, theo toạ độ hộp đã đóng."""
    x, y = J7_C[0], J7_C[1] + SW_TIP
    root = Manifold.batch_hull([box(x - 5, y - 2, H, x + 4, y + 2, H + 0.1), box(x - 2.5, y - 2, H - 5, x + 2.5, y + 2, H)])
    return box(x - 2.5, y - 2, J7_PAD, x + 2.5, y + 2, H + 0.1) + root


def switch(name, h):
    """Khối bao công tắc khi tâm lỗ cách mặt tì h; gồm cả chân hàn."""
    body = box(-SW_L / 2, -SW_W / 2, -SW_DOWN, SW_L / 2, SW_W / 2, SW_UP) + box(-5.6, -0.3, -SW_DOWN - SW_PIN, 5.6, 0.3, 0)
    if name == "J6":            # úp mặt vào tường
        return body.rotate([180, 0, 0]).translate([*J6_C, J6_PAD + h])
    return body.rotate([0, 0, 90]).translate([*J7_C, J7_PAD - h])


def make_lid():
    """Vẽ úp mặt: z=0 là mặt ngoài, z tăng vào trong hộp."""
    t, inn = LID_T, LID_T - 0.1     # cắm 0.1 vào tấm nắp cho dính khối
    slabs = [rounded(EDGE * (1 - np.sin(a)), EDGE * (1 - np.cos(a)), EDGE * (1 - np.cos(a)) + 0.01)
             for a in np.linspace(0, np.pi / 2, 9)]
    m = Manifold.batch_hull(slabs + [rounded(0, EDGE, t)])
    # ô màn hình, vát 45 độ
    vx, vy = LCD_VA[0] / 2 + 0.3, LCD_VA[1] / 2 + 0.3
    cy = LCD_TOP + LCD_VA_TOP + LCD_VA[1] / 2

    def window(grow, z0, z1):
        return box(CX - vx - grow, cy - vy - grow, z0, CX + vx + grow, cy + vy + grow, z1)
    m -= window(0, -1, t + 1) + Manifold.batch_hull([window(1.3, -0.01, 0), window(0, 1.3, 1.31)])
    # 4 trụ bắt màn bằng vít M3x6
    for x, y in LCD_HOLES:
        m += cyl(x, y, inn, t + LCD_FACE + LCD_GAP, 6.0)
        m -= cyl(x, y, t - 1.0, t + LCD_FACE + LCD_GAP + 1, PILOT)
    # camera: lỗ vát ngoài, 4 trụ vít M2
    for x, y in CAM_HOLES:
        m += cyl(x, y, inn, t + CAM_POST, 4.5)
        m -= cyl(x, y, t - 1.0, t + CAM_POST + 1, 1.6)
    m -= cyl(*CAM_C, -1, t + 1, CAM_D) + cyl(*CAM_C, -0.01, 1.2, CAM_D + 2.4, CAM_D)
    # gờ hai bên định vị nắp
    for x0, y0 in ((WALL + FIT, 20), (W - WALL - FIT - 1.5, 20)):
        m += box(x0, y0, inn, x0 + 1.5, L - 20, t + 4)
    # 2 ngàm mép trên
    y0 = WALL + FIT
    for x in TAB_X:
        m += box(x - 6, y0, inn, x + 6, y0 + 1.8, t + 5) + box(x - 6, WALL - 1.2, t + 2.4, x + 6, y0 + 0.1, t + 4.0)
    # 2 khối nhận vít cạnh dưới
    y1 = L - WALL - FIT
    for x in SCREW_X:
        m += box(x - 4.5, y1 - 6.2, inn, x + 4.5, y1, t + 10)
        m -= ycyl(x, t + SCREW_DZ, y1 - 7, y1 + 1, PILOT)
    return m + close(lid_pin())     # lật hai lần về đúng chỗ


def fpc(c, w0, width, th=0.3):
    """Cáp dẹt đi theo dãy điểm c (n x 3), bề rộng theo hướng w0. Cáp màn, cáp camera vẽ dày 0.3, thật 0.12. Trả về (khối, chiều dài)."""
    c, w0 = np.asarray(c, float), np.array(w0, float)
    c = c[np.append(True, np.linalg.norm(np.diff(c, axis=0), axis=1) > 1e-6)]
    m, rings = [], []
    for q, tan in zip(c, np.gradient(c, axis=0)):
        n = np.cross(tan, w0)
        n = n / np.linalg.norm(n) * th / 2
        rings.append([q + a * w0 * width / 2 + b * n for a in (-1, 1) for b in (-1, 1)])
    for a, b in zip(rings, rings[1:]):
        m.append(Manifold.hull_points(np.array(a + b)))
    return Manifold.batch_boolean(m, OpType.Add), length(c)


def length(c):
    return np.linalg.norm(np.diff(c, axis=0), axis=1).sum()


def arc(u, v, r, a0, a1):
    """Cung tròn tâm (u, v) từ góc a0 tới a1 (độ)."""
    return [(u + r * np.cos(a), v + r * np.sin(a)) for a in np.radians(np.linspace(a0, a1, 17))]


def solve(path, want, lo, hi):
    """Tham số để path(k) dài đúng want; path phải dài dần theo k."""
    assert length(path(lo)) <= want <= length(path(hi)), f"cáp {want:.0f} mm không xếp vừa: {length(path(lo)):.1f} tới {length(path(hi)):.1f}"
    for _ in range(40):
        k = (lo + hi) / 2
        lo, hi = (k, hi) if length(path(k)) < want else (lo, k)
    return path(lo)


def ffc_closed(total=FFC_LEN):
    """Đường cáp màn khi đóng nắp: từ P2 đi lên, quay đầu, chạy xuống giữa màn và PCB, quay đầu hai lần cho hết phần dư rồi vào J3 từ phía trên."""
    y0, z0 = LCD_TOP + P2_MOUTH, H - LCD_GAP - LCD_BACK - 1.1
    y1, z1 = b2e(0, J3_MOUTH)[1], PCB_Z + PCB_T + 1.1
    r = 2.6                 # bán kính quay đầu ở P2
    ya, zb = y0 - 1.5, z0 - 2 * r

    def path(k):            # k: độ vồng của đoạn giữa, 0 là đi gần thẳng
        a, b = np.array((ya, zb)), np.array((y1 - 3, z1))
        t = np.linspace(0, 1, 49)[1:, None]
        mid = (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * (a + (14 + 2.2 * k, 0)) + 3 * (1 - t) * t ** 2 * (b - (14 + 2.2 * k, 0)) + t ** 3 * b
        yz = [(y0, z0)] + arc(ya, z0 - r, r, 90, 270) + [tuple(q) for q in mid] + [(y1, z1)]
        return np.array([(CX, y, z) for y, z in yz])
    return solve(path, total - 2 * FFC_PLUG, 0, 40)


def cam_closed():
    """Đường cáp camera khi đóng nắp, hai đoạn nối nhau ở nếp gấp 45 độ: đứng lên khỏi cổng CAM, ngả về phía trên, gấp sang trái;
    vòng lên ở vách trái, chạy qua lại một lần trên cáp P2 cho hết phần dư rồi vào cổng của camera."""
    x, y, z = CSI
    zf, yc = z + 2.0, CAM_C[1]
    a = [(x, v, w) for v, w in arc(y - 2.0, z, 2.0, 0, 90)] + [(x, yc, zf)]
    z1, z2, z3 = 28.6, 31.4, H - CAM_POST - CAM_S[2] - 1.3
    rl, xl, end = (z1 - zf) / 2, 10.2, CAM_C[0] - CAM_EDGE

    def path(xr):
        xz = [(x, zf)] + arc(xl, zf + rl, rl, 270, 90) + arc(xr, (z1 + z2) / 2, (z2 - z1) / 2, -90, 90) + arc(8.0, (z2 + z3) / 2, (z3 - z2) / 2, 270, 90) + [(end, z3)]
        return np.array([(u, yc, w) for u, w in xz])
    return np.array(a), solve(path, CAM_FREE - length(np.array(a)), 12, 66)


def smooth(points):
    """Đường cong Catmull-Rom centripetal qua các điểm, giống CatmullRomCurve3 của trang 3D."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for q in (p[i:i + 4] for i in range(len(p) - 3)):
        t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1) ** 0.5)])
        for u in np.linspace(t[1], t[2], 9):
            a = [((t[i + 1] - u) * q[i] + (u - t[i]) * q[i + 1]) / (t[i + 1] - t[i]) for i in range(3)]
            b = [((t[i + 2] - u) * a[i] + (u - t[i]) * a[i + 1]) / (t[i + 2] - t[i]) for i in range(2)]
            c = ((t[2] - u) * b[0] + (u - t[1]) * b[1]) / (t[2] - t[1])
            if not out or np.linalg.norm(c - out[-1]) > 1e-6:
                out.append(c)
    return np.array(out)


def ribbons():
    """Hai cáp dẹt 26 sợi: P1 sang J10 đi dưới, P2 sang J12 đi trên. Trả về {tên: đường tâm}."""
    top = KIT[2] + KIT_T + 2.5
    e, zp = IDC[1] / 2, PCB_Z + PCB_T + 12.4
    p1, p2 = top + RISER + 7.1, top + P2_UP + 7.1
    x1, x2 = J10_C[0], J12_C[0]
    return {
        "cáp P1": smooth([(P1_C[0], P1_C[1] + e, p1), (P1_C[0], 57.5, p1 + 2.6), (x1, 62.0, p1 + 3.0), (x1, 66.2, p1 - 0.5), (x1, 67.6, p1 - 4), (x1, 66.9, zp + 0.6), (x1, J10_C[1] + e, zp)]),
        "cáp P2": smooth([(P2_C[0], P2_C[1] + e, p2), (39.8, 13.5, 23.2), (39.8, 19.0, 25.7), (39.6, 41.0, 25.7), (39.2, 46.0, 30.4), (38.6, 53.0, 33.6), (37.6, 62.0, 34.2), (36.6, 67.0, 31.5),
                          (36.0, 70.2, 26.5), (x2, 72.0, 22.6), (x2, J12_C[1] - e, zp)])}


def close(lid):
    """Lật nắp vào đúng vị trí đã đóng."""
    return lid.mirror([0, 0, 1]).translate([0, 0, H + LID_T])


def mocks():
    """Khối bao linh kiện ở vị trí đã lắp, dùng để kiểm va chạm. Số đo kit và PCB lấy từ file STEP của Waveshare và mô hình 3D của KiCad."""
    top, glass = PCB_Z + PCB_T, H - LCD_GAP

    def on(x0, y0, x1, y1, z1, z0=top):
        return box(x0, y0, z0 + 0.01, x1, y1, z1)
    pcb = box(OFF_X, OFF_Y, PCB_Z + 0.01, OFF_X + PCB_W, OFF_Y + PCB_L, top)
    for x0, y0, x1, y1 in ((23.5, 60, 56, 64.3), (19.4, 75, 51.6, 79.2), (56, 88, 62, 110), (43, 125, 62, 136)):   # chân xuyên lỗ dưới board
        pcb += box(x0, y0, PCB_Z - 2.0, x1, y1, PCB_Z + 0.02)
    # kit
    kx, ky, kz = KIT
    kt = kz + KIT_T
    kit = box(kx, ky, kz + 0.01, kx + KIT_S, ky + KIT_S, kt)
    for x0, y0, x1, y1 in ((24, 5.2, 61.5, 54.2), (17.8, 10.5, 24.1, 48.5), (61.4, 10.5, 68.5, 48.5)):     # mặt dưới
        kit += box(x0, y0, kz - 2.2, x1, y1, kz + 0.02)
    for x0, y0, x1, y1, h in ((16.6, 24.7, 24.1, 34.3, 3.3), (17.3, 9.6, 21.0, 19.0, 3.3), (23.5, 10.4, 28.7, 12.9, 2.5), (23.9, 11.3, 27.3, 12.0, 8.3), (47.5, 32.2, 68.9, 48.3, 13.7), (50.3, 24.3, 69.5, 31.3, 14.5),
                              (22.6, 4.7, 56.8, 9.9, 2.4), (22.6, 49.1, 55.8, 54.4, 2.4), (55.9, 49.4, 61.8, 54.1, 4.7), (18.3, 36.6, 40.7, 41.0, 5.7 - 0.05),
                              (18.3, 43.7, 40.7, 48.9, 5.7), (46.4, 20.8, 49.2, 30.8, 8.3), (52.0, 9.9, 67.7, 22.9, 2.6), (44.5, 14.0, 49.5, 17.2, 4.8)):
        kit += on(x0, y0, x1, y1, kt + h, kt - 0.02)
    usbc = box(kx - 1.2 - 14.0, 24.9 + 0.5, kt - 1.4, kx - 1.25, 34.0 - 0.5, kt + 4.6)     # chỗ cho đầu USB-C vuông góc

    def idc(c, z, h=IDC[2]):
        return box(c[0] - IDC[0] / 2, c[1] - IDC[1] / 2, z, c[0] + IDC[0] / 2, c[1] + IDC[1] / 2, z + h)

    def header(c):
        body = on(c[0] - 20.5, c[1] - 4.5, c[0] + 20.5, c[1] + 4.5, top + 9.1)
        return body + idc(c, top + 5.0, 8.8)
    pin = kt + 2.5
    # màn
    lcd = box(LCD_X0, LCD_TOP, glass - LCD_BACK, LCD_X0 + LCD_W, LCD_TOP + LCD_L, glass - LCD_FACE)
    gy = LCD_TOP + LCD_GLASS[0]
    lcd += box(LCD_X0, gy, glass - LCD_FACE - 0.01, LCD_X0 + LCD_W, gy + LCD_GLASS[1], glass)
    lcd += box(LCD_X0 + 1, LCD_TOP + P2_MOUTH + 6.1, glass - LCD_SMD, LCD_X0 + LCD_W - 5, LCD_TOP + LCD_L - 8, glass - LCD_BACK + 0.01)
    y0, back = LCD_TOP + P2_MOUTH, glass - LCD_BACK
    pins = LCD_X0 + LCD_PINS, LCD_TOP + LCD_L - 2.0    # hàng chân cắm 1x14, chừa cả khi đã hàn chân dài 8.34
    # camera
    cx0, cz = CAM_C[0] - CAM_EDGE, H - CAM_POST
    cam = box(cx0, CAM_C[1] - CAM_S[1] / 2, cz - CAM_S[2], cx0 + CAM_S[0], CAM_C[1] + CAM_S[1] / 2, cz - 0.01)
    cam += box(CAM_C[0] - 4.5, CAM_C[1] - 4.5, cz - 0.02, CAM_C[0] + 4.5, CAM_C[1] + 4.5, cz + 3.0) + cyl(*CAM_C, cz, cz + CAM_LENS[1], CAM_LENS[0])
    port = box(cx0, CAM_C[1] - 10.5, cz - CAM_S[2] - CAM_PORT, cx0 + 5.5, CAM_C[1] + 10.5, cz - CAM_S[2] - 0.01)
    # cáp dẹt: màn và camera vẽ đúng chiều dài thật
    ffc, m = fpc(ffc_closed(), (1, 0, 0), FFC_W)
    a, b = cam_closed()
    assert abs(m - FFC_LEN + 2 * FFC_PLUG) < 0.3 and abs(length(a) + length(b) - CAM_FREE) < 0.3, "cáp vẽ sai chiều dài"
    k = CAM_W / 2           # hai đoạn chồng lên nhau ở ô vuông của nếp gấp
    fold = fpc(np.vstack([a, a[-1] - (0, k, 0)]), (1, 0, 0), CAM_W)[0] + fpc(np.vstack([b[0] + (k, 0, 0), b]), (0, 1, 0), CAM_W)[0]
    rib = {n: fpc(c, (1, 0, 0), RIBBON_W, 1.0)[0] for n, c in ribbons().items()}
    return {
        "PCB": pcb, "bo kit": kit, "đầu USB-C": usbc, "đầu cáp P1": box(23.2, 49.1, pin, 55.8, 54.3, pin + RISER + 0.01) + idc(P1_C, pin + RISER), "đầu cáp P2": idc(P2_C, pin + P2_UP),
        "đầu J10": header(J10_C), "đầu J12": header(J12_C), **rib,
        "L1": on(14.8, 113.1, 20.9, 119.3, 13.4), "J4": on(J4_X[0] - 119 + OFF_X, 125.2, J4_X[1] - 119 + OFF_X, 137.2, 22.8),
        "J3": on(33.0, 125.7, 45.4, 131.2, 11.7), "J6 J7 + dây": on(56.2, 87.0, 61.2, 104.0, 16.0), "J5": on(54.7, 104.8, 64.9, 109.7, 17.0),
        "U3": on(11.5, 84.0, 19.0, 92.2, 11.0), "U5 U7": on(12.0, 120.0, 32.0, 136.0, 11.0),
        "màn hình": lcd, "cổng P2 của màn": box(CX - 6.0, y0, back - 2.2, CX + 6.0, y0 + 6.0, back - 0.01),
        "chân cắm màn": box(pins[0] - 1.27, pins[1] - 1.27, back - 8.34, pins[0] + 34.29, pins[1] + 1.27, back - 0.01),
        "cáp màn": ffc, "camera": cam, "cổng camera": port, "cáp camera": fold,
        "công tắc J6": switch("J6", 6.3), "công tắc J7": switch("J7", 6.3),
        "cáp vào": cyl(*CABLE, -PLATE_T, 22.0, 5.5), "phích J4": on(J4_X[0] - 119 + OFF_X, 137.25, J4_X[1] - 119 + OFF_X, 150.2, 20.8),     # phích chưa đo
        "jack DC": jack(), "cầu chì": ycyl(FUSE_X, FUSE_Z, *FUSE_Y, FUSE_D),
        "cút nối": box(SPLICE[0], SPLICE[1] - SPLICE_BOX[1] / 2, SPLICE[2] - SPLICE_BOX[2] / 2, SPLICE[0] + SPLICE_BOX[0], SPLICE[1] + SPLICE_BOX[1] / 2, SPLICE[2] + SPLICE_BOX[2] / 2),
    }


# cặp chạm nhau có chủ ý: cáp cắm vào cổng của nó, dây tamper vào đầu cắm
MATED = {frozenset(p) for p in (("cáp P1", "đầu cáp P1"), ("cáp P1", "đầu J10"), ("cáp P2", "đầu cáp P2"), ("cáp P2", "đầu J12"), ("cáp màn", "cổng P2 của màn"),
                                ("cáp màn", "J3"), ("cáp camera", "cổng camera"), ("cáp camera", "bo kit"))}
ON_LID = ("màn hình", "cổng P2 của màn", "chân cắm màn", "camera", "cổng camera")


def swing(m, a):
    """Mở nắp a độ quanh mép trên."""
    return m.translate([0, -WALL, -H]).rotate([a, 0, 0]).translate([0, WALL, H])


def check_motion(base, plate, parts):
    """Treo hộp: móc trên vào trước khi đang nghiêng, hạ xuống, rồi ngả đáy vào tường. Mở nắp: màn, camera, chốt J7 không quẹt phần gắn ở đế."""
    box_side = base + parts["bo kit"] + parts["PCB"]
    y0 = HOOK_Y[1]
    key = [(7.5, -2.5, 12), (7.5, -2.5, 1), (7, -2.25, 0.5), (6.5, -1.75, 0.25), (3, 0, 0.25), (2.5, 0, 0), (0, 0, 0)]   # góc, lên, ra
    path = [q for a, b in zip(key, key[1:]) for q in np.linspace(a, b, 12)]
    for a, dy, dz in path:
        v = (box_side.translate([0, -y0, 0]).rotate([a, 0, 0]).translate([0, y0 + dy, dz]) ^ plate).volume()
        assert v < 0.05, f"treo hộp kẹt ở góc {a:.2f}, dy {dy:.1f}, dz {dz:.2f}: {v:.2f} mm3"
    front = lid_pin() + Manifold.batch_boolean([parts[k] for k in ON_LID], OpType.Add)
    still = box_side + Manifold.batch_boolean([m for k, m in parts.items() if k not in ON_LID and not k.startswith("cáp ")], OpType.Add)
    for a in np.linspace(0, 45, 46):
        v = (swing(front, a) ^ still).volume()
        assert v < 0.05, f"mở nắp {a:.0f} độ thì quẹt: {v:.2f} mm3"


def check(base, lid, parts):
    plate = make_plate()
    check_motion(base, plate, parts)
    assert abs(close(lid).bounding_box()[2] - J7_PAD) < 1e-3, "chốt trên nắp không tới mặt tì J7"
    for name in ("J6", "J7"):   # công tắc phải vừa ở cả hai đầu rãnh chỉnh
        for h in SW_SET:
            for k, m in (("đế", base), ("nắp", close(lid)), ("tấm gá", plate), *((k, v) for k, v in parts.items() if name not in k)):
                assert (switch(name, h) ^ m).volume() < 0.05, f"công tắc {name} chỉnh {h} va {k}"
    for name, m in (("đế", base), ("nắp", lid), ("tấm gá", plate)):
        assert m.status().name == "NoError" and len(m.decompose()) == 1, f"{name}: khối lỗi hoặc rời mảnh"
    every = {"đế": base, "nắp": close(lid), "tấm gá": plate, **parts}
    hits = [(a, b, round((every[a] ^ every[b]).volume(), 2)) for a, b in combinations(every, 2) if frozenset((a, b)) not in MATED]
    hits = [h for h in hits if h[2] > 0.05]
    assert not hits, f"va chạm (mm3): {hits}"
    for total in (80, 100):     # cáp màn dài hơn cũng phải xếp vừa
        f = fpc(ffc_closed(total), (1, 0, 0), FFC_W)[0]
        bad = [k for k, m in every.items() if k not in ("cáp màn", "cổng P2 của màn", "J3") and (f ^ m).volume() > 0.05]
        assert not bad, f"cáp màn {total} mm va {bad}"


def write_stl(m, path):
    mesh = m.to_mesh()
    tri = np.asarray(mesh.vert_properties)[:, :3].astype(np.float32)[np.asarray(mesh.tri_verts)]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    rec = np.zeros(len(tri), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")])
    rec["n"], rec["v"] = n, tri
    with open(path, "wb") as f:
        f.write(b"esp32s3-door enclosure".ljust(80, b" "))
        f.write(np.uint32(len(tri)).tobytes())
        f.write(rec.tobytes())


def preview(base, lid, plate, parts, path):
    """Bản vẽ cắt theo khối thật (không phải ảnh render)."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import PathPatch
    from matplotlib.path import Path

    def draw(ax, m, z, color):
        verts, codes = [], []
        for poly in m.slice(z).to_polygons():
            pts = np.vstack([poly, poly[:1]]) * [1, -1]
            verts += list(pts)
            codes += [Path.MOVETO] + [Path.LINETO] * (len(pts) - 2) + [Path.CLOSEPOLY]
        if verts:
            ax.add_patch(PathPatch(Path(verts, codes), facecolor=color, edgecolor="#333", lw=0.6))
    fig, axs = plt.subplots(1, 5, figsize=(21, 8.5))
    for ax, m, z, title in [(axs[0], lid, 1.9, "Nắp nhìn từ ngoài"), (axs[1], base, PCB_Z - 1, "Đế, mạch và màn"),
                            (axs[2], base, 1.0, "Lưng đế: khe móc, lỗ dây, cửa J6"), (axs[3], plate, -3.0, "Tấm gá, nhìn từ phía hộp")]:
        draw(ax, m, z, "#b0b8c1")
        ax.set_title(title, fontsize=11)
        ax.set_xlim(-3, W + 3)
    draw(axs[3], plate, 1.0, "#455a64")   # móc, trụ khoá, mặt tì J6
    for name, m in parts.items():
        x0, y0, _, x1, y1, _ = m.bounding_box()
        c = "#1565c0" if "màn" in name else "#2e7d32" if name == "PCB" else "#c62828"
        axs[1].add_patch(plt.Rectangle((x0, -y1), x1 - x0, y1 - y0, fill=False, ec=c, lw=1.1))
        ty = {"màn hình": y1 - 30, "PCB": y0 + 38, "cáp màn": y1 - 5}.get(name, (y0 + y1) / 2)
        axs[1].text((x0 + x1) / 2, -ty, name, ha="center", va="center", fontsize=7, color=c)
    cut = CX        # mặt phẳng x cắt qua kit, cáp màn, ống kính
    for m, c in [(base, "#b0b8c1"), (close(lid), "#78909c"), (plate, "#455a64")] + [(p, "#ffcc80") for p in parts.values()]:
        draw(axs[4], m.translate([-cut, 0, 0]).rotate([0, 90, 0]), 0, c)
    axs[4].set_title("Cắt dọc qua bo kit (tường bên trái)", fontsize=11)
    axs[4].set_xlim(-PLATE_T - 3, H + LID_T + 3)
    for ax in axs:
        ax.set_ylim(-L - 3, 3)
        ax.set_aspect("equal")
        ax.set_xlabel("mm")
    fig.tight_layout()
    fig.savefig(path, dpi=100)


if __name__ == "__main__":
    base, lid, plate, parts = make_base(), make_lid(), make_plate(), mocks()
    check(base, lid, parts)
    near = check_wires(base, lid, parts)
    check_ties(base, lid, parts)
    write_stl(base, os.path.join(HERE, "base.stl"))
    write_stl(lid, os.path.join(HERE, "lid.stl"))
    write_stl(plate, os.path.join(HERE, "plate.stl"))
    preview(base, lid, plate, parts, os.path.join(HERE, "preview.png"))
    write_stl(lid ^ box(CX - 18, 12, -1, CX + 18, 48, 20), os.path.join(HERE, "thu-camera.stl"))
    print(f"Hộp ngoài: {W:.1f} x {L:.1f} x {PLATE_T + H + LID_T:.1f} mm, nhựa {(base.volume() + lid.volume() + plate.volume()) / 1000:.0f} cm3")
    print(f"Dây 12 V gần công tắc tamper nhất: {near:.1f} mm (yêu cầu {POWER_GAP:.0f} mm)")
