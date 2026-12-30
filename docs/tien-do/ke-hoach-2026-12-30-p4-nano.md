# Đổi kit ESP32-S3-CAM sang ESP32-P4-NANO: kế hoạch 30/12/2026

> **Cho agent thực thi:** dùng superpowers:executing-plans, làm lần lượt từng task. Đọc trước `../CLAUDE.md` và skill `kicad-esp32-board`.

**Mục tiêu:** mạch nối được với ESP32-P4-NANO, hộp mới chứa vừa kit, firmware P4 build được, trang 3D dựng lại theo mạch và hộp mới. Mỗi phần qua phép kiểm riêng.

**Cách làm:** giữ nguyên mạch hôm nay, chỉ đổi đầu cắm kit và số GPIO, bỏ phần camera cũ. J10 và J12 thành hai đầu cắm hộp 2×13, nối thẳng chân 1–26 sang P1 và P2 của kit bằng hai cáp dẹt. Tài liệu và script kiểm sửa trước, mạch sửa sau. Hộp vẽ lại theo mạch mới, trang 3D dựng sau cùng. Firmware chỉ cần bảng chân nên làm lúc nào cũng được sau Task 1.

**Thứ tự công cụ (người dùng yêu cầu 29/12):** nối MCP KiCad để vẽ, rồi nối MCP Cuprio để tham khảo và mô phỏng, rồi kiểm kĩ. Cuprio báo lỗi thì sửa trong KiCad và đưa sang lại, không sửa mạch trên Cuprio.

**Công cụ:** KiCad qua MCP, Cuprio qua MCP (chỉ tham khảo, mô phỏng), Python 3, ngspice, manifold3d, ESP-IDF, three.js.

**Căn cứ:** `docs/datasheets/esp32/` (sơ đồ P4-NANO, datasheet ESP32-P4 v0.7, MP1658, bản vẽ cơ khí 31/03/2026), `docs/ky-thuat/yeu-cau-kiem-thu.md`.

## Ràng buộc chung

- Giữ nguyên: viền 60 × 80 mm, lỗ H1–H3, vị trí J3, J4, J5, J6, J7, toàn bộ mạch 12 V, 5 V, 3,3 V, RS-485, trị số tamper. Ngoại lệ: U5 và linh kiện đi kèm, nếu 1.4c chốt đổi.
- Chỉ dùng tool MCP với file KiCad (theo `../CLAUDE.md`). Luôn truyền đường dẫn tới `devkit/`.
- Dây ≥ 0,2 mm, khe ≥ 0,2 mm, via 0,6/0,3 mm. Bề rộng nguồn theo DR-06.
- Thử trên bản sao trong scratchpad trước, đạt mới chép vào `devkit/`.
- Trụ đỡ kit bắt vào vỏ hộp, không khoan thêm lỗ trên PCB.
- Chưa có kit thật: không ghi "chạy được" cho phần nào chưa thử trên kit. Không đặt board, không in hộp, không đưa trang 3D lên mạng khi người dùng chưa bảo.

## Bảng chân đã đối chiếu

Số chân khớp ở cả hai nguồn: netlist trong PDF sơ đồ và hình chân của Waveshare.

| Chân | J10: kit P1 | J10: net | J12: kit P2 | J12: net |
|---|---|---|---|---|
| 1 | 3V3 | - | 5V | KIT_5V |
| 2 | 5V | KIT_5V | LDO_VO4 | - |
| 3 | GPIO7 | KIT_SDA | GND | GND |
| 4 | 5V | KIT_5V | GND | GND |
| 5 | GPIO8 | KIT_SCL | 3V3 | - |
| 6 | GND | GND | GPIO0 | - |
| 7 | GPIO23 | I2C_SCL | GND | GND |
| 8 | GPIO37 | - | GPIO1 | - |
| 9 | GND | GND | GPIO3 | RS485_RX |
| 10 | GPIO38 | - | GND | GND |
| 11 | GPIO5 | LCD_BL | GPIO2 | RS485_TX |
| 12 | GPIO4 | TOUCH_INT | GPIO6 | - |
| 13 | GPIO20 | TAMPER | GPIO54 | - |
| 14 | GND | GND | GPIO53 | RS485_DE |
| 15 | GPIO21 | LCD_RES | GPIO47 | - |
| 16 | GPIO22 | I2C_SDA | GPIO48 | - |
| 17 | 3V3 | - | GPIO46 | - |
| 18 | GPIO24 | - | GND | GND |
| 19 | GPIO25 | - | GPIO45 | - |
| 20 | GND | GND | C6_U0RXD | - |
| 21 | GPIO26 | LCD_SCL_R | C6_IO12 | - |
| 22 | GPIO27 | LCD_DC_R | C6_U0TXD | - |
| 23 | GPIO32 | LCD_CS | C6_IO13 | - |
| 24 | GPIO33 | LCD_SDA_R | C6_IO9 | - |
| 25 | GND | GND | GND | GND |
| 26 | GPIO36 | - | GND | GND |

J5 đổi chân 3 sang `KIT_SDA`, chân 4 sang `KIT_SCL`. Trở kéo lên 2,2 kΩ đã có trên kit (R48, R50). J3 không đổi.

**Khác bảng dự kiến ngày 29/12:**

- **RS-485 rời GPIO46–48 sang GPIO2, 3, 53.** GPIO39–48 lấy điện từ `VDD_IO_5` (datasheet tr. 16). Trên kit, chân này nối `ESP_LDO_VO4`, tức nguồn chỉnh bằng phần mềm. Mức mặc định chưa rõ: Waveshare ghi 1,8 V, Espressif ghi "default output is 0". U6 xuất 3,3 V vào đó có thể quá áp.
- **Đèn nền rời GPIO6 sang GPIO5.** Kit nối GPIO6 sang GPIO2 của chip ESP32-C6 qua R52 0 Ω.
- **ToF không dùng GPIO54.** Chân này nối vào chân bật của ESP32-C6 qua R54 0 Ω. Để trống; firmware kéo xuống thấp để tắt Wi-Fi. J5 giữ 4 chân như hôm nay, không vẽ dây ngắt.
- GPIO2–5 cũng là JTAG. Dùng làm GPIO được; gỡ lỗi bằng USB ở GPIO24/25.
- GPIO53 còn bật mạch loa trên kit. Không cắm loa. Kit có sẵn trở 10 kΩ kéo chân này xuống thấp, hợp với `RS485_DE`.

## Linh kiện

Bỏ 19: J2, U4, FB3–FB5, C11–C16, R6–R9, R18, J10, J11, J12 cũ. Thêm 4: J10, J12 mới, F1 và F2 (cầu chì tự phục hồi trên RS-485, người dùng chốt 29/12). Tổng 61 thành 46 linh kiện, 255 thành 186 chân.

**F1, F2:** F1 nối J4 chân 3 (`RS485_A_IN`) với `RS485_A`, F2 nối J4 chân 4 (`RS485_B_IN`) với `RS485_B`. D5, R11, U6 nằm phía sau cầu chì. Tham khảo F1, F2 trong sơ đồ [86_Panel_Bottom_Board](https://files.waveshare.com/wiki/ESP32-P4-WIFI6-Touch-LCD-4B/86_Panel_Bottom_Board.pdf) của Waveshare (`BSMD1206-020/30`).

## Điểm dễ sai

1. Cáp cắm ngược đầu hoặc đổi P1 với P2: 5 V chạm GND hoặc `LDO_VO4`. Đầu trên PCB có rãnh chống ngược, đầu trên kit thì không. Xoay 180° ở đầu kit P1 thì 5 V còn vào thẳng GPIO32 (J10 chân 4 sang P1 chân 23), có thể hỏng chip. F1, F2 không bảo vệ chỗ này. In chữ ở Task 4, đo thông mạch trước khi cấp điện.
2. Đảo hàng chẵn và lẻ khi đặt footprint: bắt bằng ca lỗi ở Task 2, so chân 1 và 2 ở Task 4.
3. Via cũ của camera còn sót thành đồng không có net: DR-05 phải bắt, dọn ở Task 4.
4. Đầu cắm hộp to hơn rào cũ, đè linh kiện. Luật courtyard của DRC đang tắt nên DRC không báo: so khung bao ở Task 4.
5. Điện áp 5 V tại kit thấp: xem mục Rủi ro.

---

### Task 1: Chốt tài liệu

**Sửa:** `docs/ky-thuat/pinmap.md`, `docs/ky-thuat/yeu-cau-kiem-thu.md`, `docs/datasheets/README.md`, `CLAUDE.md`

**Tạo ra cho task sau:** bảng 3.1 mới, là đầu vào của `read_requirements()`.

- [x] **1.0** Đầu phiên, thử cả hai MCP trước khi sửa gì: KiCad `get_version` và `list_schematic_components` với sơ đồ gốc trong `devkit/`; Cuprio `connect_guide` và đọc được board `082330fc-82de-4b8e-9efc-7759499dc545`. MCP nào không nối được thì báo người dùng ngay, không vẽ bằng cách khác.
- [x] **1.1** Commit phần sửa dở ngày 29/12, tạo nhánh `p4-nano`. Xong 29/12.
- [x] **1.2** `pinmap.md`: thay phần kit bằng bảng trên, đổi cột GPIO của J3, bỏ mục J2, sửa J5 và GPIO tamper.
- [x] **1.3** `yeu-cau-kiem-thu.md`:
  - Mục 3.1 dùng bảng trên. Xoá mục 3.2 (camera), giữ nguyên số 3.3 và 3.4.
  - Xoá hàng của 19 linh kiện cũ ở mục 3.4 và 4. Sửa hàng J5, thêm J10 và J12 vào bảng linh kiện nhiều chân.
  - Xoá mã BC-04, TT-05, TT-07, TT-08. BC-03 đổi thành: mọi chân ghi `-` ở J10, J12 phải để trống.
  - Thêm F1, F2 và hai net `RS485_A_IN`, `RS485_B_IN`; J4 chân 3, 4 đổi sang hai net này.
  - DB-04 ghi 186 chân. SX-04 còn R22, C23. DR-06 bỏ `+2V8`, `CAM_AFVDD`, `CAM_AVDD`, `CAM_DOVDD`.
  - TT-03: EN của kit P4 là 10 kΩ ∥ 10 kΩ với 1 µF + 100 nF. TT-01 giữ vùng cấm 1,4–2,0 V của S3; ADC của P4 ở ATTEN2 đo tới 1,9 V, sai số ±12 mV (datasheet tr. 90).
  - KC-02: nền chỉ còn cảnh báo DR-03.
- [x] **1.4** Chọn mã đầu cắm hộp IDC đực 2×13, bước 2,54 mm, thẳng, xuyên lỗ, có rãnh, còn hàng ở JLCPCB. Đọc bản vẽ, so với footprint KiCad `IDC-Header_2x13_P2.54mm_Vertical`: khoảng cách chân, lỗ, vị trí chân 1. Ghi MPN và LCSC vào bảng mục 4. **Không có mã đạt thì dừng, hỏi người dùng** (dự phòng: rào đực 2×13 không vỏ, mất chống cắm ngược).
- [x] **1.4b** Chọn mã cầu chì cho F1, F2: đọc datasheet lấy dòng giữ, dòng ngắt, điện áp tối đa (ít nhất 16 V), điện trở; còn hàng ở JLCPCB. Ứng viên `BSMD1206-020/30`, chưa kiểm. **Tính ca đấu nhầm 12 V và GND vào B và A:** R11 120 Ω chỉ kéo khoảng 0,1 A, dưới dòng giữ 0,2 A (đọc từ tên mã) nên cầu chì có thể không ngắt, trong khi R11 (0603) chịu tới khoảng 1,2 W. Đề xuất cách xử lý R11 rồi hỏi người dùng.
- [x] **1.4c** **Xem xét đổi U5**. Xong 30/12: người dùng chốt LMR33630ADDAR, ra 5,1 V. Yêu cầu gốc: (người dùng yêu cầu 29/12): AP63205 mô phỏng khoảng 144 °C khi đường 5 V tải 2 A, vượt mức 125 °C của hãng. Tìm IC hạ áp 3,5–5 A có tấm tản nhiệt dưới bụng, còn hàng ở JLCPCB. Ứng viên AP64351, AP64501, **chưa kiểm datasheet**. Lập bảng so với AP63205: điện áp vào tối đa, hiệu suất ở 12 V sang 5 V, nhiệt lõi dự tính ở 1,1 A, 2 A và 3 A khi trong hộp 60 °C, số linh kiện, diện tích, giá. Tính lại L1, tụ vào, tụ ra. Ưu tiên bản chỉnh được điện áp, để xét nâng nhẹ 5 V bù sụt áp qua D3 và cáp. Xem lại giới hạn dòng của U7 và bộ nguồn 12 V nếu tải tăng. **Đưa bảng cho người dùng chốt trước khi vẽ.** Không đổi thì bỏ qua 3.5c và 4.4c.
- [x] **1.5** `CLAUDE.md`: thay các dòng về S3-CAM, OV5640, GPIO19/20, GPIO41, chân strapping bằng cấu hình P4. Strapping của P4 là GPIO34–38. Ghi camera OV5647 tiêu cự 3,6 mm, bo 25 × 24 mm, cắm cổng CSI của kit, kit gắn trụ đỡ trong vỏ hộp và nối hai cáp dẹt (người dùng chốt 29/12).

**Đạt khi:** mỗi GPIO xuất hiện một lần, `pinmap.md` và mục 3.1 giống nhau từng hàng.

### Task 2: Sửa script kiểm, cho đỏ trước

**Sửa:** `tests/check_devkit.py`, `tests/test_checkers.py`, `tests/simulate.py`

- [x] **2.1** Hằng số trong `check_devkit.py`:
  - `CHAN_CAM`: J10 chân 1, 8, 10, 17, 18, 19, 26; J12 chân 2, 5, 6, 8, 12, 13, 15, 16, 17, 19–24.
  - `GPIO_KIT`: J10 chân 3, 5, 7, 11, 12, 13, 15, 16, 21–24; J12 chân 9, 11, 14.
  - `KHONG_LAP = {"R22", "C23"}`. Bỏ `+2V8`, `CAM_*`, ME6211, XF2M-2415, ZX-PM2.54 khỏi các bảng. Thêm mã đầu cắm mới vào `CO`.
- [x] **2.2** `read_requirements()` đọc J10, J12 từ 3.1 (kết thúc ở `### 3.3.`), bỏ J11 và J2. `tamper_ranges()` dùng `{"J10.13"}`. `check_tt03()` dùng `en = 4950 * 0.99e-6 * math.log(4)`. Xoá BC-04, `check_tt05`, `check_tt07`, `check_tt08`.
- [x] **2.3** `test_checkers.py`: `NEN = (set(), {"DR-03"})`. Xoá ca của mã đã bỏ. Ca nào mượn linh kiện đã bỏ thì chuyển sang linh kiện còn lại cùng loại (R9 → R10, CAM_Y2 → LCD_CS, J10.4 → J10.3). Thêm ba ca:

```python
("BC-01 BC-03", "J10 đảo hàng chẵn với hàng lẻ", swap_j10_rows),
("BC-01 BC-03", "RS485_TX nằm ở GPIO46 (nguồn VO4)", lambda b: (b.set_net("J12", "17", "RS485_TX"), b.set_net("J12", "11", "GND"))),
("BC-01 BC-03", "KIT_5V vào LDO_VO4", lambda b: b.set_net("J12", "2", "KIT_5V")),
```

  `swap_j10_rows(b)` đổi net của chân 2k−1 với 2k, k = 1…13. Chạy rồi bổ sung mã phụ bị kéo theo nếu giải thích được.
- [x] **2.4** `simulate.py`: bỏ `load_step_2v8` và `xclk_overshoot`, sai số ADC thành 0,012.
- [x] **2.5** Chạy `python3 tests/check_devkit.py`. **Phải KHÔNG ĐẠT**, trong đó có BC-01 và BC-02, vì `fab/` còn là mạch cũ.

### Task 3: Sơ đồ nguyên lý

**Sửa:** `processor.kicad_sch`, `screen_and_touch.kicad_sch`, `Door_face_terminal.kicad_sch`, `cuprio.pretty/`. **Bỏ:** `camera.kicad_sch`

- [x] **3.1** Chép cả `devkit/` sang scratchpad, làm trên bản sao.
- [x] **3.2** `cp` footprint `IDC-Header_2x13_P2.54mm_Vertical` của KiCad vào `cuprio.pretty/`.
- [x] **3.3** Gỡ trang camera bằng `remove_hierarchical_sheet`. Cả 16 linh kiện trên trang đều nằm trong danh sách bỏ. Kiểm lại không còn nhãn hay chân trang nào treo ở trang gốc.
- [x] **3.4** Trang processor: bỏ J10, J11, J12 cùng dây, nhãn, ký hiệu nguồn cũ; giữ D3. Đặt J10, J12 bằng `Connector_Generic:Conn_02x13_Odd_Even`. Nối bằng `wire_pins_to_net` theo bảng, chân `-` dùng `no_connect_pin`.
- [x] **3.5** Đặt Value, MPN, LCSC, Footprint cho J10, J12. Đổi nhãn J5 chân 3, 4 sang `KIT_SDA`, `KIT_SCL`; R14, R15 ở lại bus cảm ứng.
- [x] **3.5b** Chèn F1, F2 giữa J4 và `RS485_A`, `RS485_B`, theo mã đã chọn ở 1.4b.
- [x] **3.5c** Nếu 1.4c chốt đổi: thay U5 cùng L1, tụ và trở hồi tiếp theo datasheet mới. Sửa trước các hàng U5, L1, tụ, số linh kiện và số chân trong `yeu-cau-kiem-thu.md`, `check_devkit.py`, `test_checkers.py`, `simulate.py`.
- [x] **3.6** `run_erc` ra 0 vi phạm. `export_netlist`, rồi so từng chân J10, J12 với bảng. **ERC không đủ làm bằng chứng**, vì mọi chân đang khai là passive.
- [x] **3.7** Mô phỏng sớm, trước khi làm PCB: tạo **board Cuprio mới**, đưa linh kiện và netlist từ KiCad sang, so đủ từng chân. Không ghi đè Main (r31), DevKit (r60) hay board `082330fc`. Chạy `connect_electrical` và `connect_simulate` ở tải thường, tải nặng. Lỗi thì quay lại 3.4–3.6.

**Đạt khi:** 46 linh kiện, 186 chân, không còn net `CAM_*`, `+2V8`, `XCLK_R`.

### Task 4: PCB

**Sửa:** `Door_face_terminal.kicad_pcb` (bản sao trước)

- [x] **4.1** Trước khi cập nhật: `remove_traces` theo tên cho 22 net camera và các net đổi chỗ: `LCD_BL`, `LCD_CS`, `LCD_RES`, `LCD_DC*`, `LCD_SCL*`, `LCD_SDA*`, `I2C_*`, `TOUCH_INT`, `TAMPER`, `RS485_RX`, `RS485_TX`, `RS485_DE`, `KIT_5V`. Giữ dây 12 V, `SW`, `+5V`, `+3V3`, `RS485_A/B`.
- [x] **4.2** `update_pcb_from_schematic` với `delete_stale=true`.
- [x] **4.3** **Bước làm trong giao diện KiCad**, vì MCP không có tool xoá via, nét in và vùng cấm. Riêng net camera cũ có 38 via. Mở bản sao:
  - Tools → Cleanup Tracks & Vias, chọn xoá via chỉ nối một lớp. Xem danh sách trước khi bấm; không được mất via GND.
  - Xoá vạch và chữ cắm kit S3 trên lớp in, xoá vùng cấm anten ở mép trên (135–155; 65–68,7).
  - Lưu, đóng KiCad.
- [x] **4.4** Đặt J10 ở (133,8; 73) và J12 ở (133,8; 85), xoay 90°: chân 1 bên trái, hàng lẻ ở dưới. Hai đầu cắm nằm ngang để cáp dẹt đi thẳng lên kit, không phải gập. Dời R14 sang khoảng (172,5; 72,2) và R21 xuống khoảng (152,9; 91). Đây là toạ độ khởi điểm.
- [x] **4.4b** Đặt F1, F2 sát J4, trước D5. Xoá và đi lại đoạn dây từ J4 chân 3, 4 tới D5; phần `RS485_A/B` còn lại giữ nguyên.
- [x] **4.4c** Nếu 1.4c chốt đổi: xoá dây vùng U5 cũ rồi đặt lại theo hình mẫu của hãng. Tụ vào sát chân, vòng `SW` ngắn, tấm tản nhiệt hàn xuống mảng GND có via đặt bằng `add_via` (không dùng `add_thermal_vias`). Mô phỏng lại nhiệt ở 5.5.
- [x] **4.5** `get_footprint_bounds` cho J10, J12 và linh kiện quanh đó. Khung bao dự kiến: J10 từ (128,2; 66,8) tới (169,9; 76,7), J12 từ (128,2; 78,8) tới (169,9; 88,7). Không được chồng lên nhau, lên C7 hay lỗ H2 (173,5; 93). Chân xuyên lỗ không chạm cột đỡ của hộp ở (121,5; 79).
- [x] **4.6** In chữ mặt trên: `P1` cạnh J10, `P2` cạnh J12, `1` ở chân 1, `ESP32-P4-NANO`.
- [x] **4.7** Đi tay `KIT_5V` rộng ≥ 0,8 mm tới J10 chân 2, 4 và J12 chân 1. `autoroute_pcb` không truyền `output_dir`. Sau đó đặt lại dây tín hiệu 0,2 mm, giữ bề rộng dây nguồn.
- [x] **4.8** `fill_zones`, `run_drc` tới 0 lỗi, 0 dây hở. Xuất ảnh hai mặt và nhìn lại chữ, chân 1, đảo đồng.
- [x] **4.9** Đạt thì chép bản sao đè vào `devkit/` và bỏ file trang camera.

### Task 5: Xuất và kiểm

- [x] **5.1** Xuất lại đủ bộ `fab/devkit/`: netlist XML, IPC-2581, BOM, Gerber, khoan, ERC, DRC. File vị trí xuất bằng `run_jobset` với `devkit/vi-tri.kicad_jobset`, không dùng `export_positions`.
- [x] **5.2** `python3 tests/check_devkit.py --ghi-ma`. Cần: ĐẠT, 0 lỗi, tổng 36 mã, chỉ cảnh báo DR-03.
- [x] **5.3** Chạy đủ `python3 tests/test_checkers.py` và `python3 tests/simulate.py`, song song và chạy nền. Bộ đầu mất khoảng 10 phút (đo 29/12), nên chia theo tên bài thành vài tiến trình. Cần: mọi ca đạt, tamper không có lần đọc sai.
- [x] **5.4** So lại Gerber và file khoan với PCB như lần kiểm C7 ngày 29/12, vì mạch đã đổi.
- [x] **5.5** Xong 30/12 trên board Cuprio có đủ PCB `ffdca114-6f15-44bf-8ae6-3356dfc95e7b`; kết quả ở mục C6b của loi-can-sua.md. Yêu cầu gốc: Đưa netlist cuối từ KiCad sang board Cuprio ở 3.7, so lại từng chân, chạy lại kiểm điện và mô phỏng: 12 V, 5 V, 3,3 V, nhiệt U3 và U5, `KIT_5V` khi kit tải nặng. Ghi số đo và dòng tải giả định. **Cuprio không mô phỏng được:** lúc bật nguồn, U7 ngắt dòng, đấu ngược cực; các ca này ghi là chưa kiểm, chờ đo trên board.
- [ ] **5.6** **Cổng chất lượng:** ERC 0, DRC 0 lỗi và 0 dây hở, 5.2–5.5 đều đạt. Mỗi lỗi sửa xong thì xuất và chạy lại từ 5.1, không chỉ chạy lại phép vừa trượt. Lưu kết quả vào `docs/kiem-thu/`, ghi rõ phần chưa kiểm được.

### Task 6: Thiết kế lại hộp

**Sửa:** `enclosure/enclosure.py`, `enclosure/render.py`, `docs/ky-thuat/camera-placement.md`. **Dựng lại:** các file STL, PNG, GLB trong `enclosure/`

Hộp mới dài và mỏng (người dùng chốt 29/12): kit nằm trên, PCB nằm dưới, cùng tựa vào lưng hộp. Kích thước ước tính **78 × 188 × 44 mm** (hộp cũ 78,4 × 140,2 × 49). Nếu xếp kit chồng lên PCB thì hộp khoảng 78 × 140 × 65 mm và kit nằm ngay trên mạch nguồn nóng.

- [ ] **6.1** Dựng khối thô kiểu dài và mỏng, xuất ảnh mặt trước và mặt cắt. **Cho người dùng xem trước khi vẽ chi tiết.**
- [ ] **6.2** Viết khối kiểm trước, theo file STEP của Waveshare (z = 0 là mặt trên kit):
  - Bo 50 × 50 × 1,6. Bốn lỗ 2,7 mm, cách nhau 45,10 × 45,09, tâm cách mép 2,45.
  - RJ45 cao 13,63, thò ra 1,12. USB-A cao 14,45, thò ra 1,65. USB-C cao 3,25, thò ra 1,2. Mặt dưới sâu thêm 2,2.
  - Đầu cáp IDC trên kit: lấy tạm 38 × 6,1 mm, đo lại theo cáp mua được.
  - Chạy với đế cũ: `check()` phải báo va chạm.
- [ ] **6.3** Đặt kit xoay 90° ngược chiều kim đồng hồ: P1 ở dưới, sát PCB, chân 1 bên trái. USB-C quay sang vách trái, RJ45 và USB-A quay sang vách phải. P1 nối J10, P2 nối J12, hai cáp lồng nhau, không vặn.
- [ ] **6.4** `OFF_Y` tăng khoảng 48 mm. Các hằng số tuyệt đối ở nửa dưới (jack, cầu chì, cút nối, dây 12 V, J6, J7, lỗ cáp, lỗ tường dưới, vít khoá, đế âm) cộng cùng khoảng dời đó, không gõ lại từng số.
- [ ] **6.5** Bốn trụ đỡ kit cao khoảng 4 mm, vít M2,5, liền với đế. Vách trái chừa chỗ rút cáp USB-C khi mở nắp. Khe gió đặt cả ở vùng kit lẫn vùng U3, U5.
- [ ] **6.5b** **Khung chống cắm ngược phía kit** (người dùng chốt 29/12): khung in rời, bắt chung 4 vít của kit, ôm hàng chân P1 và P2, có rãnh nhận gờ của đầu cáp IDC nên xoay 180° không vào được. In nổi `P1`, `P2` và dấu chân 1. Tính cả rào nối cao ở P1 và giắc loa sát bên. Cáp P1 ngắn hơn cáp P2, không với tới P2. Chỉ chốt kích thước sau khi đo đầu cáp và kit thật. **Đạt khi:** mô hình đầu cáp xoay 180° va vào khung, cắm đúng thì không.
- [ ] **6.6** Camera: bỏ khung giữ OV5640 và tản nhiệt. Làm chỗ bắt bo camera 25 × 24 mm trên nắp, lỗ ống kính theo bản vẽ hoặc hàng thật. Cáp 15 chân, dài khoảng 15 cm, từ cổng CAM của kit; phần dư gấp gọn sau camera.
- [ ] **6.7** Màn giữ nguyên cách bắt. Tính lại đường cáp màn 80 mm vì không còn đi vòng qua kit S3; không vừa thì đổi độ dài cáp, không dời J3.
- [ ] **6.8** `camera-placement.md`: tính lại chiều cao gắn hộp và góc nhìn theo camera đã chọn.
- [ ] **6.9** Chạy `enclosure.py`, `render.py`, `glb.py`. Xem ảnh mặt trước, mặt lưng, mặt dưới, mở nắp, cắt dọc.

**Đạt khi:** không va chạm giữa mọi khối, treo hộp và mở nắp không kẹt, dây 12 V cách công tắc tamper ít nhất 3 mm, cả hai cáp dẹt có đường đi thật trong mô hình.

### Task 7: Firmware cho P4

**Sửa:** `firmware/`. **Dùng lại, không sửa:** `~/IoT/firmware/kit-console/core/` (nhận diện, tư thế mặt, kho mẫu)

Máy đã có ESP-IDF 5.4.3, bộ biên dịch RISC-V và model nhận diện bản P4 trong `~/IoT/.local/face-smoke-session/`.

- [ ] **7.1** Đổi target sang `esp32p4`, flash 16 MB, bật PSRAM, console UART0. Bản chip v3.x cần ESP-IDF mới hơn (Waveshare khuyên 5.5.4); chưa biết kit thuộc bản nào, nên build bằng 5.4.3 trước và ghi rõ.
- [ ] **7.2** `main/board.h`: mọi GPIO theo bảng chân. Thêm phép kiểm vào `tests/test_checkers.py`: số trong `board.h` phải trùng `pinmap.md`. Lúc khởi động: GPIO54 thấp để tắt Wi-Fi, `RS485_DE` thấp.
- [ ] **7.3** Phần lõi thử được trên máy tính, viết test trước:
  - `tamper_classify(int mv)`: ngưỡng 720, 1000, 1400 mV, cần 3 lần đọc giống nhau.
  - `pin_entry`: 6 chữ số, xoá được, tự xoá khi hết giờ. Hộp ngoài không tự xét PIN đúng hay sai; board trong nhà giữ quyền đó.
- [ ] **7.4** Trình điều khiển: màn ST7796 qua SPI bắt đầu 20 MHz (`esp_lcd_st7796`), cảm ứng FT6336U ở địa chỉ 0x38, đèn nền mức cao là sáng, tamper qua ADC ATTEN2, RS-485 bán song công với DE tự động.
- [ ] **7.5** Camera OV5647 bằng `esp_video` 2.6 và `esp_cam_sensor` 2.7, chế độ 800 × 640, RAW8, 50 hình/giây. Xoay ảnh theo chiều gắn trong hộp.
- [ ] **7.6** Phát hiện và nhận diện mặt bằng model P4, nối với lõi của `kit-console`. Trỏ đường dẫn tới `~/IoT`, **không chép mã sang repo này vì repo công khai**.
- [ ] **7.7** Màn hình: xem trước camera, trạng thái khuôn mặt, bàn phím PIN, cảnh báo tamper.
- [ ] **7.8** Build sạch, chạy hết test trên máy. Viết danh sách thử khi có kit: từng chân, màn, cảm ứng, camera, tốc độ nhận diện, dòng điện.

**Đạt khi:** `idf.py build` thành công cho `esp32p4`, test trên máy đạt hết. Để đợt sau: giao thức mã hoá với board trong nhà, đăng ký người dùng từ laptop, chống ảnh giả bằng ToF.

### Task 8: Trang 3D

**Sửa:** `web/3d-san-pham/nguon/`. Làm sau Task 5 và Task 6.

- [x] **8.1** `du_lieu.py`: đọc bảng chân mới, số net kit theo bảng mới thay cho 28, bỏ J2, bỏ đường 2,8 V, `KIT_5V` vào J10 chân 2, `DX, DY` theo hộp mới.
- [x] **8.2** `trang.js`: vẽ kit P4-NANO bằng khối đơn giản theo số đo ở 6.2, thêm hai cáp dẹt, camera cắm thẳng vào kit. Không nhúng file STEP 25 MB.
- [x] **8.3** `dien_tinh.js`, `dien.js`, `thu_dien.mjs`: bỏ nguồn 2,8 V, camera tính vào dòng của kit. Sửa test trước.
- [x] **8.4** `trang.html`, `banve.js`, `ban_ve.py`: sửa chữ về ESP32-S3, OV5640, J2, J11, kích thước hộp, cách cắm kit; bỏ trang sơ đồ camera.
- [x] **8.5** Xuất lại SVG sơ đồ và lớp mạch, mô hình board từ KiCad. Chạy `chup_anh.cjs`, rồi `dung.sh`.
- [x] **8.6** Chạy `thu_dien.mjs` và `thu_tab.cjs`. Chụp bốn tab ở 375px và 1440px, sửa lỗi hiển thị.
- [x] **8.7** Cho người dùng xem bản trên máy. Chỉ đưa lên `vuquangthang.xyz` khi người dùng bảo.

Làm rộng hơn dự tính theo yêu cầu ngày 30/12: tab 3D thành cánh cửa hai mặt, kit dùng mô hình STEP đã giảm còn 2,1 MB (thay cho khối đơn giản ở 8.2). Xem `docs/specs/2026-12-30-trang-cua-3d-design.md`. Vỏ hộp trên trang là bản phác, Task 6 xong thì vẽ lại.

**Đạt khi:** không còn chữ hay hình của kit S3 và OV5640, mọi dây trên trang khớp netlist mới.

### Task 9: Ghi nhận và soát cuối

- [ ] **9.1** `loi-can-sua.md`: đánh dấu hết hiệu lực các mục chỉ thuộc S3 hoặc camera cũ (E3, E8, E12, C7b), giữ A2, cập nhật B1–B4 theo firmware mới, thêm mục Rủi ro bên dưới.
- [ ] **9.2** `report.md`, `viec-con-lai.md`, đặc tả: ghi kết quả, kích thước hộp mới, phần chưa thử trên kit thật.
- [ ] **9.3** Soát toàn bộ thay đổi một lần, sửa lỗi, rồi hỏi người dùng trước khi commit.

## Lần cấp điện đầu tiên

Chưa làm được ngày 30/12, chờ có board và kit thật. Mục đích: phát hiện cáp sai hoặc ngược trước khi 5 V chạm tới chip.

- [ ] **L1** Chưa nối kit. Cấp 12 V bằng nguồn chỉnh được, giới hạn khoảng 0,2 A. Đo `KIT_5V` ở J10 chân 2, 4 và J12 chân 1: khoảng 4,5–5 V.
- [ ] **L2** Tắt nguồn. Đo thông mạch hai sợi cáp: chân 1 với 1, 26 với 26; 5 V không thông với GND.
- [ ] **L3** Cắm cáp vào PCB, **chưa cắm vào kit**. Bật nguồn, đo ở đầu cáp phía kit: 5 V chỉ có ở lỗ 2, 4 của cáp P1 và lỗ 1 của cáp P2.
- [ ] **L4** Tắt nguồn, cắm vào kit qua khung chống ngược. Bật lại, nâng dần giới hạn dòng, theo dõi dòng và nhiệt. Đo 5 V ở chân kit khi tải nặng.
- [ ] **L5** Đo dây ở phích J4 đúng thứ tự 12V, GND, A, B; thử phích có xoay ngược được không. Về sau chỉ rút cắm cả phích, và chỉ tháo cáp dẹt ở phía PCB.

## Rủi ro còn lại, phải đo trước khi đặt board

- **5 V tại kit sát ngưỡng.** U5 thấp nhất 4,94 V, trừ D3 (SSL34) tối đa 0,45 V ở 3 A còn 4,49 V, chưa trừ cáp. IC nguồn 3,3 V của kit cần ít nhất 4,5 V (MP1658 tr. 3), ngưỡng bật tối đa 4,35 V (tr. 4). Dòng thật nhỏ hơn 3 A nên sụt ít hơn. Giữ D3, đo ở chân 5 V của kit khi tải nặng.
- **U5 quá nóng khi tải nặng: đã xử lý.** Đổi sang LMR33630, mô phỏng có PCB từ 109 đến 111 °C ở 2 A trong hộp 60 °C (mạch cũ khoảng 144 °C). Nóng nhất là D3, khoảng 124 °C, nên đã đổi sang SSL34 chịu 150 °C. Dòng tải vẫn là giả định.
- **Dòng của kit chưa biết.** Espressif yêu cầu nguồn 3,3 V ít nhất 380 mA cho riêng chip và bộ nhớ, chưa gồm ESP32-C6, mạng dây và camera.
- **Camera của bộ KIT-A quá hẹp.** Waveshare ghi ống kính 6 mm, góc chéo 43°. Để thấy mặt người cao thấp khác nhau (vùng cao 540 mm) phải đứng cách khoảng 0,9 m. Loại OV5647 tiêu cự 3,6 mm chỉ cần khoảng 0,54 m. Người dùng đã chốt loại 3,6 mm, bo 25 × 24 mm, cáp 15 chân: mua kit rời, không mua KIT-A. Thử nét ở 50–70 cm vì loại này lấy nét cố định.
- **Đầu cáp IDC sẽ vướng giắc loa ở P1.** Theo file STEP, giắc loa chỉ cách hàng chân 0,7 mm và cao 4,7 mm, trong khi đầu IDC dài hơn hàng chân khoảng 2,3 mm mỗi bên (ước tính). Cách xử lý: cắm thêm rào nối cao 2×13 để nâng đầu cáp, hoặc dùng đầu DuPont 2×13. Hộp đã chừa thêm chiều sâu cho cách đầu. PCB không phải sửa.
- **SPI của màn đi qua cáp dẹt.** Bắt đầu 20 MHz, cáp ngắn, rồi tăng dần.
- **Kích thước hộp là ước tính** tới khi Task 6 kiểm va chạm xong. Chiều cao đầu cáp IDC và bo camera chưa đo trên hàng thật.
- **Firmware chưa chạy trên kit.** Build được không chứng minh màn, camera hay nhận diện chạy đúng. Chưa biết bản chip trên kit.
- **A2 còn nguyên:** cắm USB vào kit khi chưa có 12 V thì kit chạy, màn và U6 thì không.
