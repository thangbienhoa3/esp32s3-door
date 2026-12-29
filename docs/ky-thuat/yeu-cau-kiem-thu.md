# Yêu cầu kiểm thử `devkit/`

Soạn ngày 28/12/2026, gồm nhóm 1–5, 7, 8 và 12. Người dùng duyệt ngày 28/12/2026. Đây là chuẩn chung cho người viết script và agent kiểm thử; muốn đổi ngưỡng thì sửa file này trước.

- **Chặn:** không đạt thì không được đặt board. **Cảnh báo:** in ra, người dùng quyết định.
- Không đọc được, thiếu dữ liệu hoặc gặp thứ không có trong bảng đều tính là **không đạt**, không được bỏ qua.
- Script chỉ đọc file xuất trong `fab/devkit/`, không gọi KiCad và không phân tích file KiCad. Riêng NG-02 băm nguyên file để so mã.
- Số trang là trang của file PDF trong `docs/datasheets/`. "Thiết kế" nghĩa là lựa chọn của dự án, không có datasheet bắt buộc, nên cần người dùng soát.

## 1. Nguồn gốc dữ liệu

| Mã | Yêu cầu | Mức |
|---|---|---|
| NG-01 | Có đủ và đọc được: netlist sơ đồ (KiCad XML), IPC-2581 của PCB, BOM, file vị trí, báo cáo ERC, báo cáo DRC | Chặn |
| NG-02 | Mã SHA-256 của các file thiết kế trong `devkit/` (trừ `.kicad_prl`, khoá `.lck` và thư mục `-backups` do KiCad tự sinh khi mở) khớp danh sách ghi lúc xuất. File nào đổi thì báo tên | Chặn |
| NG-03 | Mã SHA-256 của từng file xuất khớp danh sách ghi lúc xuất, không thừa và không thiếu file. Gerber nằm trong `fab/devkit/gerber/` | Chặn |

Giới hạn: danh sách mã chỉ đúng nếu được ghi ngay sau khi xuất. Ghi lại mã mà không xuất lại thì script không phát hiện được.

## 2. Sơ đồ khớp PCB

| Mã | Yêu cầu | Mức |
|---|---|---|
| DB-01 | Tập linh kiện hai bên giống nhau. PCB chỉ được thừa ba lỗ vít H1, H2, H3 | Chặn |
| DB-02 | Mỗi chân có trên sơ đồ phải có trên PCB và cùng tên net, so cả hai chiều. Mỗi chân chỉ thuộc một net | Chặn |
| DB-03 | MPN và footprint của từng linh kiện giống nhau ở hai bên | Chặn |
| DB-04 | Số chân so được phải bằng tổng số chân của sơ đồ (hiện là 255). Không được đạt khi so 0 chân | Chặn |

## 3. Bảng chân

| Mã | Yêu cầu | Mức |
|---|---|---|
| BC-01 | Net của từng chân trong bảng 3.1–3.4 và mục 4 đúng như bảng. `-` là phải để trống | Chặn |
| BC-02 | Mọi chân trong netlist đều có trong các bảng. Linh kiện hoặc chân lạ là không đạt | Chặn |
| BC-03 | Kit GPIO0, 3, 45, 46 (strapping) và GPIO35, 36, 37 (PSRAM) phải để trống. Nguồn: hướng dẫn phần cứng tr. 17 (strapping), tr. 7 và 18 (PSRAM) | Chặn |
| BC-04 | J12 giống J11 ở mọi chân | Chặn |

### 3.1. Kit DevKitC-1

Nguồn: sơ đồ kit V1.1 tr. 2 (J1, J3 của kit) và `docs/ky-thuat/pinmap.md`.

| Chân | J10: kit | J10: net | J11, J12: kit | J11, J12: net |
|---|---|---|---|---|
| 1 | 3V3 | - | GND | GND |
| 2 | 3V3 | - | TX | - |
| 3 | RST | - | RX | - |
| 4 | GPIO4 | CAM_SIOD | GPIO1 | I2C_SDA |
| 5 | GPIO5 | CAM_SIOC | GPIO2 | TAMPER |
| 6 | GPIO6 | CAM_VSYNC | GPIO42 | TOUCH_INT |
| 7 | GPIO7 | CAM_HREF | GPIO41 | LCD_BL |
| 8 | GPIO15 | XCLK_R | GPIO40 | LCD_CS |
| 9 | GPIO16 | CAM_Y9 | GPIO39 | LCD_DC_R |
| 10 | GPIO17 | CAM_Y8 | GPIO38 | LCD_RES |
| 11 | GPIO18 | CAM_Y7 | GPIO37 | - |
| 12 | GPIO8 | CAM_Y4 | GPIO36 | - |
| 13 | GPIO3 | - | GPIO35 | - |
| 14 | GPIO46 | - | GPIO0 | - |
| 15 | GPIO9 | CAM_Y3 | GPIO45 | - |
| 16 | GPIO10 | CAM_Y5 | GPIO48 | LCD_SDA_R |
| 17 | GPIO11 | CAM_Y2 | GPIO47 | LCD_SCL_R |
| 18 | GPIO12 | CAM_Y6 | GPIO21 | RS485_DE |
| 19 | GPIO13 | CAM_PCLK | GPIO20 | RS485_RX |
| 20 | GPIO14 | I2C_SCL | GPIO19 | RS485_TX |
| 21 | 5V | KIT_5V | GND | GND |
| 22 | GND | GND | GND | GND |

### 3.2. Camera J2

Nguồn: bản vẽ `MJY5OAF-F3M-V1` tr. 3; cách nối GPIO theo ESP32-S3-EYE. Chân 25, 26 là tai hàn vỏ đầu nối. Chân 5 của module là SCL và chân 13 là MCLK.

| Chân | Net | Chân | Net | Chân | Net | Chân | Net |
|---|---|---|---|---|---|---|---|
| 1 | - | 8 | CAM_PWDN | 15 | GND | 22 | CAM_Y4 |
| 2 | GND | 9 | CAM_HREF | 16 | CAM_Y7 | 23 | GND |
| 3 | CAM_SIOD | 10 | CAM_DVDD | 17 | CAM_PCLK | 24 | CAM_AFVDD |
| 4 | CAM_AVDD | 11 | CAM_DOVDD | 18 | CAM_Y6 | 25 | GND |
| 5 | CAM_SIOC | 12 | CAM_Y9 | 19 | CAM_Y2 | 26 | GND |
| 6 | CAM_RESET | 13 | CAM_XCLK | 20 | CAM_Y5 | | |
| 7 | CAM_VSYNC | 14 | CAM_Y8 | 21 | CAM_Y3 | | |

Chân 1 là STROBE (đèn chớp), không dùng nên để trống.

### 3.3. Màn J3

Nguồn: hướng dẫn MSP3526 tr. 4–5. Chân 15, 16 là tai hàn vỏ.

| Chân | Net | Chân | Net | Chân | Net | Chân | Net |
|---|---|---|---|---|---|---|---|
| 1 | LCD_VCC | 5 | LCD_DC | 9 | - | 13 | TOUCH_INT |
| 2 | GND | 6 | LCD_SDA | 10 | I2C_SCL | 14 | - |
| 3 | LCD_CS | 7 | LCD_SCL | 11 | LCD_RES | 15 | GND |
| 4 | LCD_RES | 8 | LCD_BL | 12 | I2C_SDA | 16 | GND |

### 3.4. IC và đầu nối khác

| Ref | Chân = net | Nguồn |
|---|---|---|
| U3 | 1=GND 2=+3V3 3=+5V 4=+3V3 | AMS1117 tr. 1 (tai tản nhiệt là đầu ra) |
| U4 | 1=+3V3 2=GND 3=+3V3 4=- 5=+2V8 | ME6211 tr. 2 |
| U5 | 1=+5V 2=VIN 3=VIN 4=GND 5=SW 6=BST | AP63205 tr. 2 |
| U6 | 1=RS485_RX 2=RS485_DE 3=RS485_DE 4=RS485_TX 5=GND 6=RS485_A 7=RS485_B 8=+3V3 | SP3485 tr. 4 |
| U7 | 1=12V_IN 2=12V_IN 3=12V_IN 4=- 5=EF_RTN 6=- 7=- 8=EF_RTN 9=GND 10=- 11=EF_ILIM 12=- 13=- 14=- 15=12V_P 16=12V_P 17=EF_RTN | TPS26600 (TI SLVSDG2G) tr. 7, 19, 26, 37. Chân 17 là pad giữa. EF_RTN là đảo đồng riêng, **không được nối GND**: nối vào thì mất chống ngược cực |
| D5 | 1=RS485_A 2=RS485_B 3=GND | SM712 tr. 1 |
| J4 | 1=12V_IN 2=GND 3=RS485_A 4=RS485_B | Thiết kế |
| J5 | 1=GND 2=+3V3 3=I2C_SDA 4=I2C_SCL | Chừa cho cảm biến I2C, người dùng chốt 29/12/2026 |
| J6 | 1=GND 2=TSW1 | Tamper sau (tường), người dùng chốt |
| J7 | 1=GND 2=TSW2 | Tamper trước (nắp), người dùng chốt |

## 4. Giá trị, cực tính, điện áp kéo lên

| Mã | Yêu cầu | Mức |
|---|---|---|
| GT-01 | MPN của từng linh kiện đúng như bảng dưới | Chặn |
| GT-02 | Giải mã trị số ngay từ MPN của R, C (ví dụ `1002` là 10 kΩ, `106` là 10 µF), rồi so với cột Giá trị. Bắt được cả khi bảng ghi sai | Chặn |
| GT-03 | Hai đầu một linh kiện hai chân không cùng net | Chặn |
| GT-04 | Diode đúng chiều: D3 cực âm ở KIT_5V. Chân 1 là cực âm | Chặn |
| GT-05 | Net nối tới GPIO của kit không được có trở kéo lên nguồn trên 3,3 V. Script tự lần qua R, FB, L, D tới net nguồn, không dựa vào bảng. Net nguồn nhận theo tên có từ 4 V trở lên, hoặc VIN, VBUS, SW, BST, SNUB. Nguồn: module tr. 27, VIH tối đa VDD + 0,3 V | Chặn |
| GT-06 | Linh kiện có mã LCSC thì cùng một MPN phải cùng một mã, và ngược lại | Chặn |

| Ref | MPN | Giá trị | Chân 1 | Chân 2 | Vai trò, nguồn |
|---|---|---|---|---|---|
| D4 | SMBJ15CA | TVS 15 V hai chiều | 12V_IN | GND | Chống xung đầu vào, thiết kế |
| C26 | CL10A105KB8NNNC | 1 µF | 12V_IN | GND | Tụ sát chân IN của U7, thiết kế |
| R24 | 0603WAF1202T5E | 12 kΩ | EF_ILIM | EF_RTN | Giới hạn dòng 0,95–1,05 A: TPS26600 tr. 7 |
| D3 | SS34 | Schottky | KIT_5V | +5V | Chặn 5 V từ USB kit, thiết kế |
| FB1 | GZ2012D101TF | Hạt ferrite | 12V_P | VIN | Lọc nhiễu, thiết kế |
| C1 | CC0603KRX7R9BB104 | 100 nF | VIN | GND | Lọc cao tần, thiết kế |
| C2 | CL31A106KBHNNNE | 10 µF | VIN | GND | AP63205 tr. 2: C1 10 µF |
| C3 | CL31A106KBHNNNE | 10 µF | 12V_P | GND | Đầu vào nguồn, thiết kế |
| C6 | CC0603KRX7R9BB104 | 100 nF | BST | SW | AP63205 tr. 2: C3 100 nF |
| L1 | SWPA6045S4R7MT | 4,7 µH | SW | +5V | AP63205 tr. 2: L 4,7 µH |
| C4 | CL21A226MAQNNNE | 22 µF | +5V | GND | AP63205 tr. 2: C2 2 × 22 µF |
| C5 | CL21A226MAQNNNE | 22 µF | +5V | GND | như C4 |
| R22 | 0603WAF100JT5E | 10 Ω | SW | SNUB | Dập nhiễu, thiết kế |
| C23 | CL10B102KB8NNNC | 1 nF | SNUB | GND | Dập nhiễu, thiết kế |
| C7 | CL21A106KAYNNNE | 10 µF | +5V | GND | Đầu vào U3, thiết kế |
| C25 | CL21A226MAQNNNE | 22 µF | +3V3 | GND | AMS1117 tr. 4: 22 µF, xem câu hỏi 3 |
| C11 | CL10A105KB8NNNC | 1 µF | +3V3 | GND | ME6211 tr. 4: CIN 1 µF |
| C12 | CL10A105KB8NNNC | 1 µF | +2V8 | GND | ME6211 tr. 4: CL 1 µF |
| FB3 | 0603WAF0000T5E | 0 Ω | +2V8 | CAM_AVDD | Chỗ chờ lọc nhiễu, thiết kế |
| FB4 | 0603WAF0000T5E | 0 Ω | +2V8 | CAM_DOVDD | như FB3 |
| FB5 | GZ1608D601TF | Hạt ferrite | +2V8 | CAM_AFVDD | Tách nguồn mô tơ lấy nét, thiết kế |
| C13 | CL10A105KB8NNNC | 1 µF | CAM_AVDD | GND | Thiết kế |
| C14 | CL10A105KB8NNNC | 1 µF | CAM_DOVDD | GND | Thiết kế |
| C15 | CL10A105KB8NNNC | 1 µF | CAM_DVDD | GND | Camera tự tạo 1,5 V, chỉ gắn tụ: bản vẽ tr. 3 |
| C16 | CL21A106KAYNNNE | 10 µF | CAM_AFVDD | GND | Thiết kế |
| R6 | 0603WAF4701T5E | 4,7 kΩ | CAM_SIOD | +2V8 | SIOC, SIOD tối đa 3,0 V: OV5640 tr. 167 |
| R7 | 0603WAF4701T5E | 4,7 kΩ | CAM_SIOC | +2V8 | như R6 |
| R8 | 0603WAF1002T5E | 10 kΩ | CAM_RESET | +2V8 | Không giữ camera ở trạng thái reset, thiết kế |
| R9 | 0603WAF1002T5E | 10 kΩ | CAM_PWDN | GND | Camera luôn chạy, thiết kế |
| R18 | 0603WAF330JT5E | 33 Ω | XCLK_R | CAM_XCLK | Giảm nhiễu, thiết kế |
| C17 | CC0603KRX7R9BB104 | 100 nF | +3V3 | GND | Tụ lọc U6, thiết kế |
| R10 | 0603WAF1002T5E | 10 kΩ | RS485_DE | GND | Không phát lúc khởi động, thiết kế |
| R23 | 0603WAF1002T5E | 10 kΩ | RS485_RX | +3V3 | RX ở mức nghỉ khi U6 đang phát, thiết kế |
| R11 | 0603WAF1200T5E | 120 Ω | RS485_A | RS485_B | Trở cuối đường dây, thiết kế |
| FB2 | 0603WAF0000T5E | 0 Ω | +3V3 | LCD_VCC | Chỗ chờ lọc nhiễu, thiết kế |
| C19 | CC0603KRX7R9BB104 | 100 nF | LCD_VCC | GND | Thiết kế |
| C20 | CL21A106KAYNNNE | 10 µF | LCD_VCC | GND | Thiết kế |
| R14 | 0603WAF4701T5E | 4,7 kΩ | I2C_SDA | +3V3 | Không được kéo lên 5 V, xem GT-05 |
| R15 | 0603WAF4701T5E | 4,7 kΩ | I2C_SCL | +3V3 | như R14 |
| R19 | 0603WAF330JT5E | 33 Ω | LCD_SCL_R | LCD_SCL | Hướng dẫn phần cứng tr. 17 |
| R20 | 0603WAF330JT5E | 33 Ω | LCD_SDA_R | LCD_SDA | Thiết kế |
| R21 | 0603WAF330JT5E | 33 Ω | LCD_DC_R | LCD_DC | Thiết kế |
| R3 | 0603WAF5600T5E | 560 Ω | TAMPER | +3V3 | `pinmap.md`, chốt 28/12/2026 |
| R12 | 0603WAF3000T5E | 300 Ω | TSW1 | TAMPER | `pinmap.md`, chốt 28/12/2026 |
| R13 | 0603WAF2000T5E | 200 Ω | TSW2 | TAMPER | `pinmap.md`, chốt 28/12/2026 |
| C21 | CC0603KRX7R9BB104 | 100 nF | TAMPER | GND | Hướng dẫn phần cứng tr. 21 |

| Ref nhiều chân | MPN |
|---|---|
| U3 | AMS1117-3.3 |
| U4 | ME6211C28M5G-N |
| U5 | AP63205WU-7 |
| U6 | SP3485EN-L/TR |
| U7 | TPS26600PWPR |
| D5 | SM712 |
| J2 | XF2M-2415-1A BY OMZ |
| J3 | XF2M-1415-1A |
| J4 | WJ15EDGRC-3.81-04P-14-00A |
| J5 | B4B-PH-K-S(LF)(SN) |
| J6 | B2B-PH-K-S(LF)(SN) |
| J7 | B2B-PH-K-S(LF)(SN) |
| J10 | ZX-PM2.54-1-22PY |
| J11 | ZX-PM2.54-1-22PY |
| J12 | ZX-PM2.54-1-22PY |

## 5. Tính toán, trường hợp xấu nhất

Đầu vào: trở `F` ±1%; +3V3 từ 3,201 đến 3,399 V (AMS1117 tr. 2); +5V từ 4,95 đến 5,05 V (AP63205 tr. 5); +2V8 là 2,8 V ±2% (ME6211 tr. 4). Trị số R lấy từ MPN trong netlist, không gõ tay.

| Mã | Yêu cầu | Hiện tại | Mức |
|---|---|---|---|
| TT-01 | Cả bốn trạng thái tamper không rơi vào khoảng 1,4–2,0 V. Nguồn: hướng dẫn phần cứng tr. 21 | Đạt, cao nhất 1,201 V khi J6 nhấn, J7 nhả | Chặn |
| TT-02 | Hai trạng thái tamper liền nhau cách nhau ít nhất 100 mV | Đạt, nhỏ nhất 194 mV | Chặn |
| TT-03 | Khi cả hai công tắc nhả, TAMPER vượt 2,0 V trước khi EN của kit lên (R3 × C21 so với 10 kΩ × 1 µF trên kit) | Đạt, khoảng 0,06 ms so với 12 ms | Cảnh báo |
| TT-04 | U3 đủ áp vào: 4,95 V trừ sụt áp tối đa 1,3 V phải lớn hơn 3,399 V. Nguồn: AMS1117 tr. 3 | Đạt, dư 0,25 V | Chặn |
| TT-05 | U4 đủ áp vào: 3,201 V trừ 0,22 V (điển hình ở 200 mA, ME6211 tr. 4) phải lớn hơn 2,856 V | Đạt, dư 0,13 V | Chặn |
| TT-06 | +3V3 nằm trong 3,3 V ±5% của U6. Nguồn: SP3485 tr. 2 | Đạt | Chặn |
| TT-07 | +2V8 không quá 3,0 V trên SIOC, SIOD. Nguồn: OV5640 tr. 167 | Đạt, cao nhất 2,856 V | Chặn |
| TT-08 | Mức cao từ camera (0,9 × +2V8) không thấp hơn VIH của ESP32 (0,75 × 3,3 V). Nguồn: OV5640 tr. 167, module tr. 27 | **Sát ngưỡng:** thấp nhất 2,470 V so với 2,475 V | Cảnh báo |
| TT-09 | Nguồn vào cao nhất không quá 15 V, mức chịu liên tục của D4. Nguồn: SMBJ15CA tr. 2 | Giới hạn 15 V, người dùng chốt ngày 28/12/2026; đo bộ nguồn thật | Chặn |

TT-08 suy ra hệ số 0,9 từ 1,62 V ở DOVDD 1,8 V. Datasheet không cho số ở 2,8 V, nên để cảnh báo và đo khi có camera.

Mức tamper từ thấp nhất đến cao nhất, và dòng nhỏ nhất qua một công tắc:

| R3 / R12 / R13 | Cả hai nhấn | Chỉ J7 nhấn | Chỉ J6 nhấn | Dư tới 1,4 V | Khoảng cách nhỏ nhất | Dòng |
|---|---|---|---|---|---|---|
| 10 kΩ / 10 kΩ / 4,7 kΩ (cũ) | 0,764–0,836 | 1,010–1,102 | 1,584–1,716 | Không đạt | 174 mV | 0,08 mA |
| **560 / 300 / 200 Ω (đang dùng)** | 0,556–0,610 | 0,830–0,908 | 1,102–1,201 | 199 mV | 194 mV | 1,85 mA |

Công tắc D2F-01L cần tối thiểu 1 mA ở 5 V (datasheet tr. 2). Đường giới hạn ở tr. 5 xấp xỉ 5 mW, suy ra khoảng 1,56 mA ở 3,2 V; phải thử với công tắc thật.

## 7. ERC, DRC và đồng

| Mã | Yêu cầu | Mức |
|---|---|---|
| DR-01 | ERC không có vi phạm nào ở mọi trang | Chặn |
| DR-02 | DRC không có lỗi và không còn dây chưa nối | Chặn |
| DR-03 | DRC không có cảnh báo nào ngoài cảnh báo in lụa (`silk_*`) | Cảnh báo |
| DR-04 | ERC, DRC chạy với cả mức lỗi và cảnh báo, và không tắt thêm phép kiểm nào ngoài 9 phép của DRC, 4 phép của ERC đang tắt ngày 28/12/2026 | Chặn |
| DR-05 | Mọi chân cùng net thật sự nối liền bằng đồng. Script tự tính từ hình học dây, via, pad và mảng đồng trong IPC-2581, không dựa vào DRC | Chặn |
| DR-06 | Dây của từng net không mảnh hơn bảng dưới. Cho phép đoạn thắt tổng cộng tối đa 2 mm mỗi net | Chặn |

| Net | Rộng tối thiểu, mm | Nguồn |
|---|---|---|
| 12V_IN | 1,0 | Quy tắc bản Cuprio |
| 12V_P | 1,0 | Quy tắc bản Cuprio |
| VIN | 1,0 | Quy tắc bản Cuprio |
| SW | 1,0 | Theo mạch hiện tại |
| +5V | 0,8 | Quy tắc bản Cuprio |
| KIT_5V | 0,8 | Theo mạch hiện tại |
| +3V3 | 0,5 | Theo mạch hiện tại |
| +2V8 | 0,4 | Theo mạch hiện tại |
| LCD_VCC | 0,4 | Theo mạch hiện tại |
| CAM_AFVDD | 0,25 | Theo mạch hiện tại |
| CAM_AVDD | 0,25 | Theo mạch hiện tại |
| CAM_DOVDD | 0,25 | Theo mạch hiện tại |

Net khác: tối thiểu 0,2 mm, không cho thắt.

## 8. File gửi xưởng

| Mã | Yêu cầu | Mức |
|---|---|---|
| SX-01 | BOM khớp sơ đồ từng linh kiện: MPN, footprint, số lượng, có lắp hay không | Chặn |
| SX-02 | File vị trí có đúng các linh kiện cần lắp, mỗi linh kiện một dòng, đúng MPN và footprint | Chặn |
| SX-03 | Toạ độ, góc xoay và mặt trong file vị trí khớp PCB. Mọi linh kiện nằm mặt trên | Chặn |
| SX-04 | Linh kiện không lắp đúng là J11, R22, C23 | Chặn |
| SX-05 | Điện áp chịu của mỗi tụ ít nhất gấp đôi điện áp cao nhất đặt lên nó. Mã điện áp: Samsung CL tr. 4, Yageo tr. 2 | Chặn |
| SX-06 | D4 kẹp ở tối đa 35 V, mức chịu của U5. Nguồn: SMBJ tr. 2, AP63205 tr. 4 | Chặn |
| SX-07 | Cỡ footprint khớp MPN, ví dụ `CL21` phải là 0805 | Chặn |
| SX-08 | Đủ 8 lớp Gerber và file khoan, đúng dự án, lớp nào cũng có hình. Số lỗ theo từng đường kính khớp PCB | Chặn |

"Gấp đôi" ở SX-05 là lựa chọn thiết kế, vì tụ gốm mất nhiều điện dung khi áp gần mức chịu. SX-03 chỉ so hai file xuất từ KiCad; góc xoay theo quy ước của xưởng vẫn phải soát trên hình xem trước của xưởng.

## 12. Kiểm chính các script

| Mã | Yêu cầu | Mức |
|---|---|---|
| KC-01 | Bản đúng khác (bộ trở tamper 1 kΩ / 510 Ω / 330 Ω trong bản sao) không báo lỗi nào | Chặn |
| KC-02 | Bản hiện tại không có lỗi, chỉ có cảnh báo TT-08 và DR-03. Thêm hoặc bớt lỗi nào đều phải giải thích được | Chặn |
| KC-03 | Mỗi mã ở nhóm 1–5, 7, 8 có ít nhất một lỗi cài riêng, và lỗi đó phải làm **đúng mã ấy** báo đỏ | Chặn |
| KC-04 | Bảy lỗi đã thử đều bị bắt: U3 thành bản 5 V; R14 lên +5V; D3 ngược; sơ đồ khác PCB; mất C17 trên PCB; U3 nối đầu ra vào +5V. Lỗi thứ bảy: dây +5V còn 0,2 mm (DR-06) | Chặn |
| KC-05 | Thiếu file, file rỗng, XML hỏng: báo lỗi rõ tên file, mã thoát khác 0, không báo đạt | Chặn |
| KC-06 | Cài lỗi trên bản sao trong thư mục tạm. Mã SHA-256 của `devkit/` và `fab/devkit/` không đổi sau khi chạy | Chặn |

### Agent kiểm thử độc lập

1. Lượt đầu chỉ nhận file này, datasheet và `fab/devkit/`, chưa được đọc script. Agent tự nghĩ ít nhất 20 lỗi, ghi trước mã nào phải báo đỏ, trong đó có ít nhất 5 lỗi nằm ngoài các mã ở trên.
2. Lượt sau mới đọc và chạy script, đối chiếu với dự đoán, rồi tìm mã bị bỏ sót, ngưỡng sai, hoặc phép kiểm không bao giờ đỏ.
3. Chỉ báo cáo, không sửa script. Sửa xong thì chạy lại toàn bộ.

Đạt khi mọi lỗi mức Chặn thuộc nhóm 1–5, 7, 8 bị bắt và không có báo nhầm trên bản đúng. Lỗi nằm ngoài bảng mà bị lọt thì ghi thành yêu cầu mới để duyệt.

## Quyết định của người dùng và điểm còn mở

1. **Đã chốt:** nguồn vào không quá 15 V, kể cả lúc bộ lưu điện sạc đầy (TT-09).
2. **Đã chốt:** hai mức tamper liền nhau cách nhau ít nhất 100 mV (TT-02). Hướng dẫn phần cứng tr. 21: sai số ADC ±10 mV ở ATTEN2 (0–1600 mV), ±50 mV ở ATTEN3, nên firmware phải đọc bằng ATTEN2. Vẫn đo lại khi có board. R3, R12, R13 đã chốt 560 Ω, 300 Ω, 200 Ω ngày 28/12/2026.
3. **C25 là tụ gốm 22 µF, còn datasheet AMS1117 tr. 4 ghi tụ tantalum 22 µF.** Loại ổn áp này có thể dao động với tụ gốm. Đề xuất đo trên board đầu tiên, chưa đặt thành yêu cầu chặn.

## Đề xuất thêm, chưa duyệt

| Đề xuất | Lỗi lọt đã chứng minh |
|---|---|
| Đủ ba lỗ vít, đúng chỗ (nên làm cùng nhóm vỏ hộp) | Mất H2 |
| Mã LCSC đúng với MPN, tra từ nguồn ngoài | Mã của SS34 sai đều ở mọi nơi |
| Hai net khác nhau không được chạm đồng. Hiện chỉ dựa vào DRC, vì DR-05 chỉ kiểm chỗ đứt | Chập CAM_Y2 với CAM_Y3, 12V_IN với GND, +5V với TAMPER |
| So hình trong Gerber và file khoan với PCB. SX-08 chỉ kiểm đúng lớp, đúng đơn vị, có hình và số lỗ | Dời một lỗ, lỗ J4 thành không mạ, mất 20 đoạn dây ở F_Cu, mất một cạnh viền |
| Đoạn thắt ở DR-06 không mảnh hơn 0,2 mm | Đoạn 0,05 mm trên +5V vẫn đạt |
| SX-06 dùng mức làm việc 32 V thay cho mức phá hỏng 35 V của U5 (AP63205 tr. 1). Hiện kẹp 24,4 V nên vẫn đạt | Chưa có |

## Chưa bao gồm

- Nhóm 6 (Espressif), firmware và vỏ hộp: đợt sau.
- Dòng tải thật, nhiệt độ, dòng chạy ngược khi chỉ cắm USB: phải đo.
- Chiều cáp dẹt, vị trí vật lý của chân 1, vạch cực âm trên footprint: người soát bằng mắt trên hình lắp ráp.
