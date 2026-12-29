# Đổi kit ESP32-S3-CAM sang ESP32-P4-NANO: kế hoạch 30/12/2026

> **Cho agent thực thi:** dùng superpowers:executing-plans, làm lần lượt từng task. Đọc trước `../CLAUDE.md` và skill `kicad-esp32-board`.

**Mục tiêu:** `devkit/` nối được với ESP32-P4-NANO, xuất lại `fab/devkit/` và qua hết phép kiểm.

**Cách làm:** giữ nguyên mạch hôm nay, chỉ đổi đầu cắm kit và số GPIO, bỏ phần camera cũ. J10 và J12 thành hai đầu cắm hộp 2×13, nối thẳng chân 1–26 sang P1 và P2 của kit bằng hai cáp dẹt. Tài liệu và script kiểm sửa trước, mạch sửa sau.

**Công cụ:** KiCad qua MCP, Python 3, ngspice.

**Căn cứ:** `docs/datasheets/esp32/` (sơ đồ P4-NANO, datasheet ESP32-P4 v0.7, MP1658), `docs/ky-thuat/yeu-cau-kiem-thu.md`.

## Ràng buộc chung

- Giữ nguyên: viền 60 × 80 mm, lỗ H1–H3, vị trí J3, J4, J5, J6, J7, toàn bộ mạch 12 V, 5 V, 3,3 V, RS-485, trị số tamper.
- Chỉ dùng tool MCP với file KiCad (theo `../CLAUDE.md`). Luôn truyền đường dẫn tới `devkit/`.
- Dây ≥ 0,2 mm, khe ≥ 0,2 mm, via 0,6/0,3 mm. Bề rộng nguồn theo DR-06.
- Thử trên bản sao trong scratchpad trước, đạt mới chép vào `devkit/`.
- Không làm trong đợt này: vỏ hộp, trụ đỡ kit, firmware, trang 3D, đặt hàng. Trụ đỡ bắt vào vỏ hộp, không khoan thêm lỗ trên PCB.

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

Bỏ 19: J2, U4, FB3–FB5, C11–C16, R6–R9, R18, J10, J11, J12 cũ. Thêm 2: J10, J12 mới. Tổng 61 thành 44 linh kiện, 255 thành 182 chân.

## Điểm dễ sai

1. Cáp cắm ngược đầu hoặc đổi P1 với P2: 5 V chạm GND hoặc `LDO_VO4`. Đầu trên PCB có rãnh chống ngược, đầu trên kit thì không. In chữ ở Task 4, đo thông mạch trước khi cấp điện.
2. Đảo hàng chẵn và lẻ khi đặt footprint: bắt bằng ca lỗi ở Task 2, so chân 1 và 2 ở Task 4.
3. Via cũ của camera còn sót thành đồng không có net: DR-05 phải bắt, dọn ở Task 4.
4. Đầu cắm hộp to hơn rào cũ, đè linh kiện. Luật courtyard của DRC đang tắt nên DRC không báo: so khung bao ở Task 4.
5. Điện áp 5 V tại kit thấp: xem mục Rủi ro.

---

### Task 1: Chốt tài liệu

**Sửa:** `docs/ky-thuat/pinmap.md`, `docs/ky-thuat/yeu-cau-kiem-thu.md`, `docs/datasheets/README.md`, `CLAUDE.md`

**Tạo ra cho task sau:** bảng 3.1 mới, là đầu vào của `read_requirements()`.

- [x] **1.1** Commit phần sửa dở ngày 29/12, tạo nhánh `p4-nano`. Xong 29/12.
- [ ] **1.2** `pinmap.md`: thay phần kit bằng bảng trên, đổi cột GPIO của J3, bỏ mục J2, sửa J5 và GPIO tamper.
- [ ] **1.3** `yeu-cau-kiem-thu.md`:
  - Mục 3.1 dùng bảng trên. Xoá mục 3.2 (camera), giữ nguyên số 3.3 và 3.4.
  - Xoá hàng của 19 linh kiện cũ ở mục 3.4 và 4. Sửa hàng J5, thêm J10 và J12 vào bảng linh kiện nhiều chân.
  - Xoá mã BC-04, TT-05, TT-07, TT-08. BC-03 đổi thành: mọi chân ghi `-` ở J10, J12 phải để trống.
  - DB-04 ghi 182 chân. SX-04 còn R22, C23. DR-06 bỏ `+2V8`, `CAM_AFVDD`, `CAM_AVDD`, `CAM_DOVDD`.
  - TT-03: EN của kit P4 là 10 kΩ ∥ 10 kΩ với 1 µF + 100 nF. TT-01 giữ vùng cấm 1,4–2,0 V của S3; ADC của P4 ở ATTEN2 đo tới 1,9 V, sai số ±12 mV (datasheet tr. 90).
  - KC-02: nền chỉ còn cảnh báo DR-03.
- [ ] **1.4** Chọn mã đầu cắm hộp IDC đực 2×13, bước 2,54 mm, thẳng, xuyên lỗ, có rãnh, còn hàng ở JLCPCB. Đọc bản vẽ, so với footprint KiCad `IDC-Header_2x13_P2.54mm_Vertical`: khoảng cách chân, lỗ, vị trí chân 1. Ghi MPN và LCSC vào bảng mục 4. **Không có mã đạt thì dừng, hỏi người dùng** (dự phòng: rào đực 2×13 không vỏ, mất chống cắm ngược).
- [ ] **1.5** `CLAUDE.md`: thay các dòng về S3-CAM, OV5640, GPIO19/20, GPIO41, chân strapping bằng cấu hình P4. Strapping của P4 là GPIO34–38. Ghi camera OV5647 cắm cổng CSI của kit, kit gắn trụ đỡ trong vỏ hộp và nối hai cáp dẹt (người dùng chốt 29/12).

**Đạt khi:** mỗi GPIO xuất hiện một lần, `pinmap.md` và mục 3.1 giống nhau từng hàng.

### Task 2: Sửa script kiểm, cho đỏ trước

**Sửa:** `tests/check_devkit.py`, `tests/test_checkers.py`, `tests/simulate.py`

- [ ] **2.1** Hằng số trong `check_devkit.py`:
  - `CHAN_CAM`: J10 chân 1, 8, 10, 17, 18, 19, 26; J12 chân 2, 5, 6, 8, 12, 13, 15, 16, 17, 19–24.
  - `GPIO_KIT`: J10 chân 3, 5, 7, 11, 12, 13, 15, 16, 21–24; J12 chân 9, 11, 14.
  - `KHONG_LAP = {"R22", "C23"}`. Bỏ `+2V8`, `CAM_*`, ME6211, XF2M-2415, ZX-PM2.54 khỏi các bảng. Thêm mã đầu cắm mới vào `CO`.
- [ ] **2.2** `read_requirements()` đọc J10, J12 từ 3.1 (kết thúc ở `### 3.3.`), bỏ J11 và J2. `tamper_ranges()` dùng `{"J10.13"}`. `check_tt03()` dùng `en = 4950 * 0.99e-6 * math.log(4)`. Xoá BC-04, `check_tt05`, `check_tt07`, `check_tt08`.
- [ ] **2.3** `test_checkers.py`: `NEN = (set(), {"DR-03"})`. Xoá ca của mã đã bỏ. Ca nào mượn linh kiện đã bỏ thì chuyển sang linh kiện còn lại cùng loại (R9 → R10, CAM_Y2 → LCD_CS, J10.4 → J10.3). Thêm ba ca:

```python
("BC-01 BC-03", "J10 đảo hàng chẵn với hàng lẻ", swap_j10_rows),
("BC-01 BC-03", "RS485_TX nằm ở GPIO46 (nguồn VO4)", lambda b: (b.set_net("J12", "17", "RS485_TX"), b.set_net("J12", "11", "GND"))),
("BC-01 BC-03", "KIT_5V vào LDO_VO4", lambda b: b.set_net("J12", "2", "KIT_5V")),
```

  `swap_j10_rows(b)` đổi net của chân 2k−1 với 2k, k = 1…13. Chạy rồi bổ sung mã phụ bị kéo theo nếu giải thích được.
- [ ] **2.4** `simulate.py`: bỏ `load_step_2v8` và `xclk_overshoot`, sai số ADC thành 0,012.
- [ ] **2.5** Chạy `python3 tests/check_devkit.py`. **Phải KHÔNG ĐẠT**, trong đó có BC-01 và BC-02, vì `fab/` còn là mạch cũ.

### Task 3: Sơ đồ nguyên lý

**Sửa:** `processor.kicad_sch`, `screen_and_touch.kicad_sch`, `Door_face_terminal.kicad_sch`, `cuprio.pretty/`. **Bỏ:** `camera.kicad_sch`

- [ ] **3.1** Chép cả `devkit/` sang scratchpad, làm trên bản sao.
- [ ] **3.2** `cp` footprint `IDC-Header_2x13_P2.54mm_Vertical` của KiCad vào `cuprio.pretty/`.
- [ ] **3.3** Gỡ trang camera bằng `remove_hierarchical_sheet`. Cả 16 linh kiện trên trang đều nằm trong danh sách bỏ. Kiểm lại không còn nhãn hay chân trang nào treo ở trang gốc.
- [ ] **3.4** Trang processor: bỏ J10, J11, J12 cùng dây, nhãn, ký hiệu nguồn cũ; giữ D3. Đặt J10, J12 bằng `Connector_Generic:Conn_02x13_Odd_Even`. Nối bằng `wire_pins_to_net` theo bảng, chân `-` dùng `no_connect_pin`.
- [ ] **3.5** Đặt Value, MPN, LCSC, Footprint cho J10, J12. Đổi nhãn J5 chân 3, 4 sang `KIT_SDA`, `KIT_SCL`; R14, R15 ở lại bus cảm ứng.
- [ ] **3.6** `run_erc` ra 0 vi phạm. `export_netlist`, rồi so từng chân J10, J12 với bảng. **ERC không đủ làm bằng chứng**, vì mọi chân đang khai là passive.

**Đạt khi:** 44 linh kiện, 182 chân, không còn net `CAM_*`, `+2V8`, `XCLK_R`.

### Task 4: PCB

**Sửa:** `Door_face_terminal.kicad_pcb` (bản sao trước)

- [ ] **4.1** Trước khi cập nhật: `remove_traces` theo tên cho 22 net camera và các net đổi chỗ: `LCD_BL`, `LCD_CS`, `LCD_RES`, `LCD_DC*`, `LCD_SCL*`, `LCD_SDA*`, `I2C_*`, `TOUCH_INT`, `TAMPER`, `RS485_RX`, `RS485_TX`, `RS485_DE`, `KIT_5V`. Giữ dây 12 V, `SW`, `+5V`, `+3V3`, `RS485_A/B`.
- [ ] **4.2** `update_pcb_from_schematic` với `delete_stale=true`.
- [ ] **4.3** **Bước làm trong giao diện KiCad**, vì MCP không có tool xoá via, nét in và vùng cấm. Riêng net camera cũ có 38 via. Mở bản sao:
  - Tools → Cleanup Tracks & Vias, chọn xoá via chỉ nối một lớp. Xem danh sách trước khi bấm; không được mất via GND.
  - Xoá vạch và chữ cắm kit S3 trên lớp in, xoá vùng cấm anten ở mép trên (135–155; 65–68,7).
  - Lưu, đóng KiCad.
- [ ] **4.4** Đặt J10 ở (135,6; 74), J12 ở (156,6; 74), xoay 0°, chân 1 ở góc trên trái. Dời R19, R20, R21 vào khoảng x 144–150, gần J10. Đây là toạ độ khởi điểm.
- [ ] **4.5** `get_footprint_bounds` cho J10, J12 và các linh kiện quanh đó. Khung bao không được chồng nhau. Sát nhất: C25 (mép phải 131,73) với J10, C21 (mép trái 163,7) với J12.
- [ ] **4.6** In chữ mặt trên: `P1` cạnh J10, `P2` cạnh J12, `1` ở chân 1, `ESP32-P4-NANO`.
- [ ] **4.7** Đi tay `KIT_5V` rộng ≥ 0,8 mm tới J10 chân 2, 4 và J12 chân 1. `autoroute_pcb` không truyền `output_dir`. Sau đó đặt lại dây tín hiệu 0,2 mm, giữ bề rộng dây nguồn.
- [ ] **4.8** `fill_zones`, `run_drc` tới 0 lỗi, 0 dây hở. Xuất ảnh hai mặt và nhìn lại chữ, chân 1, đảo đồng.
- [ ] **4.9** Đạt thì chép bản sao đè vào `devkit/` và bỏ file trang camera.

### Task 5: Xuất và kiểm

- [ ] **5.1** Xuất lại đủ bộ `fab/devkit/`: netlist XML, IPC-2581, BOM, Gerber, khoan, ERC, DRC. File vị trí xuất bằng `run_jobset` với `devkit/vi-tri.kicad_jobset`, không dùng `export_positions`.
- [ ] **5.2** `python3 tests/check_devkit.py --ghi-ma`. Cần: ĐẠT, 0 lỗi, tổng 36 mã, chỉ cảnh báo DR-03.
- [ ] **5.3** Chạy đủ `python3 tests/test_checkers.py` và `python3 tests/simulate.py`, song song và chạy nền. Bộ đầu mất khoảng 10 phút (đo 29/12), nên chia theo tên bài thành vài tiến trình. Cần: mọi ca đạt, tamper không có lần đọc sai.
- [ ] **5.4** So lại Gerber và file khoan với PCB như lần kiểm C7 ngày 29/12, vì mạch đã đổi.

### Task 6: Ghi nhận

- [ ] **6.1** `loi-can-sua.md`: đánh dấu hết hiệu lực các mục chỉ thuộc S3 hoặc camera cũ (E3, E8, E12, C7b), giữ A2, sửa B1–B4 theo GPIO mới, thêm mục Rủi ro bên dưới.
- [ ] **6.2** `report.md`, `viec-con-lai.md`: ghi kết quả, phần chưa làm. Ghi rõ trang 3D vẫn là mạch cũ và `web/3d-san-pham/nguon/du_lieu.py` phải sửa trước khi dựng lại.
- [ ] **6.3** Hỏi người dùng rồi commit.

## Rủi ro còn lại, phải đo trước khi đặt board

- **5 V tại kit sát ngưỡng.** U5 thấp nhất 4,95 V, trừ D3 tối đa 0,55 V ở 3 A còn 4,40 V, chưa trừ cáp. IC nguồn 3,3 V của kit cần ít nhất 4,5 V (MP1658 tr. 3), ngưỡng bật tối đa 4,35 V (tr. 4). Dòng thật nhỏ hơn 3 A nên sụt ít hơn. Giữ D3, đo ở chân 5 V của kit khi tải nặng.
- **Dòng của kit chưa biết.** Espressif yêu cầu nguồn 3,3 V ít nhất 380 mA cho riêng chip và bộ nhớ, chưa gồm ESP32-C6, mạng dây và camera.
- **Đầu cáp có thể không vừa trên kit.** Đầu IDC dài hơn hàng chân, có thể chạm ốc, giắc loa hoặc micro ở hai đầu. Đo kit thật. Nếu vướng thì dùng đầu DuPont 2×13; PCB không phải sửa.
- **SPI của màn đi qua cáp dẹt.** Bắt đầu 20 MHz, cáp ngắn, rồi tăng dần.
- **Chiều cao trong hộp chưa biết.** Vỏ hiện tại vẽ cho kit S3; phải làm lại trong đợt riêng.
- **A2 còn nguyên:** cắm USB vào kit khi chưa có 12 V thì kit chạy, màn và U6 thì không.
