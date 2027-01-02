# Yêu cầu kiểm thử `devkit/`

Soạn ngày 28/12/2026, gồm nhóm 1–5, 7, 8 và 12. Người dùng duyệt ngày 28/12/2026. Ngày 30/12/2026 chuyển các dòng có mã sang [danh mục yêu cầu](requirements.json).

- **Chặn:** không đạt thì không được đặt board. **Cảnh báo:** in ra, người dùng quyết định.
- Không đọc được, thiếu dữ liệu hoặc gặp thứ không có trong bảng đều tính là **không đạt**, không được bỏ qua.
- Script chỉ đọc file xuất trong `fab/devkit/`, không gọi KiCad và không phân tích file KiCad. Riêng NG-02 băm nguyên file để so mã.
- Số trang là trang của file PDF trong `docs/datasheets/`. "Thiết kế" nghĩa là lựa chọn của dự án, không có datasheet bắt buộc, nên cần người dùng soát.

## Nguồn yêu cầu

[Danh mục JSON](requirements.json) dùng mã làm khóa. Có 37 tiêu chí thiết kế chung, 25 quy tắc P4 và 6 tiêu chí kiểm chính bộ test. Mã KC đánh giá script riêng. Trong 25 mục P4 chỉ 15 mục có phần tĩnh, nên tối đa 52 mã được tính trong một lần kiểm thiết kế.

### Cách lập danh mục

- [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html) mô tả quy trình và thông tin cần quản lý trong vòng đời yêu cầu. Dự án tách căn cứ, yêu cầu và cách thực hiện. JSON là lựa chọn của dự án.
- [NASA Systems Engineering Handbook, phụ lục C và D](https://www.nasa.gov/reference/system-engineering-handbook-appendix/) hướng dẫn viết yêu cầu có thể kiểm chứng và lập ma trận theo mã, nguồn. Giữ nguyên mã khi sửa câu chữ để truy lại lịch sử bằng Git.
- [ECSS-E-ST-10-02C Rev.1, phụ lục B](https://ecss.nl/standard/ecss-e-st-10-02c-rev-1-verification-1-february-2018/) tách kế hoạch xác minh khỏi bằng chứng và việc kết luận đạt. Dự án áp dụng cách phân biệt này cho kiểm tra thiết kế, phân tích và đo trên bo. Đây là các tài liệu tham khảo phương pháp. Dự án chưa đánh giá sự phù hợp đầy đủ với các tiêu chuẩn.

### Đọc một bản ghi

| Trường | Ý nghĩa |
|---|---|
| Khóa ngoài | Mã duy nhất, ví dụ `IO-02`. Dùng mã này để tìm yêu cầu, lỗi và ca thử. |
| `source` | Tên hoặc ký hiệu tài liệu và vị trí tra cứu. Tra SCH, PCB, DS và kit trong [bảng nguồn P4](quy-tac-espressif.md#nguồn-và-cách-đọc), linh kiện ở [danh sách datasheet](../datasheets/README.md). “Dự án” chỉ tiêu chí do dự án đặt ra. |
| `requirement` | Điều kiện cần kiểm, khuyến nghị hoặc giới hạn của linh kiện. Phân biệt khuyến nghị với yêu cầu bắt buộc khi xét phạm vi áp dụng. |
| `severity` | Mức xử lý của script. “Chưa phân mức” giữ các mục thủ công ở trạng thái cần xác minh. Đây không phải thang rủi ro an toàn. |
| `name`, `design` | Riêng nhóm P4 ghi tên, giải pháp và tham số. `pins` nhóm chân theo net, `-` là từng chân không nối riêng biệt. `values_si` dùng Ω cho R và F cho C. Các trường đuôi `_v` dùng volt. |
| `verification` | `static` do check_devkit kiểm theo mã, `regression` do test_checkers kiểm. Các khóa `pcb`, `simulation`, `hardware`, `kit`, `firmware` mô tả cách xác minh bổ sung. Có khóa chưa chứng minh đã làm. |

Ví dụ với **IO-02**, dự án cần giữ bộ phát tắt khi khởi động. MaxLinear quy định mức logic DE. Người thiết kế chọn R10 kéo xuống. Kiểm netlist theo IO-02, kiểm pad và đồng theo DB-02 và DR-05, chạy tình huống GPIO thả nổi trong `tests/logic.py`. Để kết luận khi reset, lưu dạng sóng U6.3 kèm nguồn U6, trạng thái kit và phiên bản firmware. Mô hình logic chưa đo được xung ngắn trong lúc nguồn lên.

### Cập nhật

1. Sửa bản ghi JSON, dẫn tài liệu và vị trí cụ thể. Trong ghi chú và mô tả phép kiểm tĩnh P4, dùng `{R10}` để chèn trị số kèm đơn vị, `{thresholds_v}`, `{error_mv}` và `{max_v}` để chèn các số tương ứng. Với mã mới, thêm dòng có mã vào đúng bảng và bổ sung phép kiểm, ca lỗi. Cập nhật riêng bảng chân, MPN, kích thước và thuật toán nếu bị ảnh hưởng.
2. Chạy `python3 tests/requirements_p4.py` để cập nhật các dòng có mã đã tồn tại trong hai tài liệu. Soát diff trước khi giữ thay đổi. Cột “Hiện tại” của nhóm TT được giữ riêng vì đó là quan sát cũ.
3. Chạy `python3 tests/check_devkit.py` và `python3 tests/test_checkers.py`. Chạy thêm `python3 tests/logic.py` và `python3 tests/simulate.py` khi thay đổi ngưỡng hay giả định mô phỏng. Tài liệu lệch với nguồn hoặc JSON không hợp lệ sẽ chặn ở NG-01.
4. Ghi bằng chứng theo mã, phiên bản thiết kế, phương pháp, điều kiện thử và kết quả. Các dòng mô tả trong JSON không tự cập nhật thuật toán Python. Khi thay đổi ý nghĩa yêu cầu cần rà lại mã và ca lỗi theo mục 12.

## 1. Nguồn gốc dữ liệu

| Mã | Yêu cầu | Mức |
|---|---|---|
| NG-01 | Có đủ và đọc được: netlist sơ đồ (KiCad XML), IPC-2581 của PCB, BOM, file vị trí, báo cáo ERC, báo cáo DRC | Chặn |
| NG-02 | Mã SHA-256 của các file thiết kế trong `devkit/` (trừ `.kicad_prl`, khoá `.lck`, thư mục `-backups` và `.history` do KiCad tự sinh khi mở) khớp danh sách ghi lúc xuất. File nào đổi thì báo tên | Chặn |
| NG-03 | Mã SHA-256 của từng file xuất khớp danh sách ghi lúc xuất, không thừa và không thiếu file. Gerber nằm trong `fab/devkit/gerber/` | Chặn |

Giới hạn: danh sách mã chỉ đúng nếu được ghi ngay sau khi xuất. Ghi lại mã mà không xuất lại thì script không phát hiện được.

## 2. Sơ đồ khớp PCB

| Mã | Yêu cầu | Mức |
|---|---|---|
| DB-01 | Tập linh kiện hai bên giống nhau. PCB chỉ được thừa ba lỗ vít H1, H2, H3 | Chặn |
| DB-02 | Mỗi chân có trên sơ đồ phải có trên PCB và cùng tên net, so cả hai chiều. Mỗi chân chỉ thuộc một net | Chặn |
| DB-03 | MPN và footprint của từng linh kiện giống nhau ở hai bên | Chặn |
| DB-04 | Số chân so được phải bằng tổng số chân của sơ đồ (hiện là 201). Không được đạt khi so 0 chân | Chặn |

## 3. Bảng chân

| Mã | Yêu cầu | Mức |
|---|---|---|
| BC-01 | Net của từng chân trong bảng 3.1–3.4 và mục 4 đúng như bảng. `-` là phải để trống | Chặn |
| BC-02 | Mọi chân trong netlist đều có trong các bảng. Linh kiện hoặc chân lạ là không đạt | Chặn |
| BC-03 | Mọi chân ghi `-` ở J10, J12 phải để trống: nguồn 3,3 V và `LDO_VO4` của kit, GPIO39–48 (chạy bằng `LDO_VO4`), GPIO6 và GPIO54 (nối sang ESP32-C6), GPIO34–38 (strapping), chân ESP32-C6. Script giữ danh sách riêng, không lấy từ bảng 3.1. Nguồn: sơ đồ ESP32-P4-NANO, datasheet ESP32-P4 v0.7 tr. 16 | Chặn |

### 3.1. Kit ESP32-P4-NANO

Nguồn: sơ đồ kit ESP32-P4-NANO và hình chân của Waveshare (`docs/datasheets/esp32/`), giống bảng trong `docs/ky-thuat/pinmap.md`. J10 nối thẳng chân 1–26 sang P1 của kit, J12 sang P2. Mục 3.2 (camera J2) đã bỏ ngày 30/12/2026 vì camera cắm thẳng vào kit.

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

### 3.3. Màn J3

Nguồn: [bản vẽ MSP4031](../datasheets/man-hinh/MSP4031_size.pdf), cùng thứ tự chân với MSP3526. Chân 15, 16 là tai hàn vỏ.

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
| U5 | 1=GND 2=VIN 3=VIN 4=- 5=FB_5V 6=VCC_5V 7=BST 8=SW 9=GND | LMR33630 bản DDA tr. 5. Chân 3 (EN) nối thẳng VIN, chân 4 (PG) để hở, chân 9 là tấm tản nhiệt, phải hàn xuống GND |
| U6 | 1=RS485_RX 2=RS485_DE 3=RS485_DE 4=RS485_TX 5=GND 6=RS485_A 7=RS485_B 8=+3V3 | SP3485 tr. 4 |
| U7 | 1=12V_IN 2=12V_IN 3=12V_IN 4=- 5=EF_RTN 6=- 7=- 8=EF_RTN 9=GND 10=- 11=EF_ILIM 12=- 13=- 14=- 15=12V_P 16=12V_P 17=EF_RTN | TPS26600 (TI SLVSDG2G) tr. 7, 19, 26, 37. Chân 17 là pad giữa. EF_RTN là đảo đồng riêng, **không được nối GND**: nối vào thì mất chống ngược cực |
| U8 | 1=GND 2=KIT_5V 3=+5V 4=GND 5=GND 6=GND 7=KIT_5V 8=IDEAL_ST | LM66200 tr. 3. Chặn 5 V từ USB kit chạy ngược. Chân 4 (ON) nối GND là luôn bật, chân 6 (VIN2) không dùng nên nối GND |
| D5 | 1=RS485_A 2=RS485_B 3=GND | SM712 tr. 1 |
| J4 | 1=12V_IN 2=GND 3=RS485_A_IN 4=RS485_B_IN | Thiết kế, qua F1, F2 rồi mới tới RS485_A, RS485_B |
| J5 | 1=GND 2=+3V3 3=KIT_SDA 4=KIT_SCL | Chừa cho cảm biến I2C, không hàn (người dùng chốt 01/01/2027), bus riêng của kit; trở kéo lên 2,2 kΩ có sẵn trên kit (R48, R50) |
| J6 | 1=GND 2=TSW1 | Tamper sau (tường), người dùng chốt |
| J7 | 1=GND 2=TSW2 | Tamper trước (nắp), người dùng chốt |

## 4. Giá trị, cực tính, điện áp kéo lên

| Mã | Yêu cầu | Mức |
|---|---|---|
| GT-01 | MPN của từng linh kiện đúng như bảng dưới | Chặn |
| GT-02 | Giải mã trị số ngay từ MPN của R, C (ví dụ `1002` là 10 kΩ, `106` là 10 µF), rồi so với cột Giá trị. Bắt được cả khi bảng ghi sai | Chặn |
| GT-03 | Hai đầu một linh kiện hai chân không cùng net | Chặn |
| GT-04 | U8 (diode lý tưởng) đúng chiều: VIN1 (chân 3) ở +5V, VOUT (chân 2, 7) ở KIT_5V | Chặn |
| GT-05 | Net nối tới GPIO của kit không được có trở kéo lên nguồn trên 3,3 V. Script tự lần qua R, FB, L, D tới net nguồn, không dựa vào bảng. Net nguồn nhận theo tên có từ 4 V trở lên, hoặc VIN, VBUS, SW, BST, SNUB. Theo [datasheet ESP32-P4, tr. 89](https://documentation.espressif.com/esp32-p4_datasheet_en.pdf#page=89), VIH tối đa bằng VDD của miền GPIO tương ứng cộng 0,3 V | Chặn |
| GT-06 | Linh kiện có mã LCSC thì cùng một MPN phải cùng một mã, và ngược lại | Chặn |

| Ref | MPN | Giá trị | Chân 1 | Chân 2 | Vai trò, nguồn |
|---|---|---|---|---|---|
| D4 | SMBJ15CA | TVS 15 V hai chiều | 12V_IN | GND | Chống xung đầu vào, thiết kế |
| C26 | CL10A105KB8NNNC | 1 µF | 12V_IN | GND | Tụ sát chân IN của U7, thiết kế |
| R24 | 0603WAF1202T5E | 12 kΩ | EF_ILIM | EF_RTN | MODE hở, cầu dao tự thử lại. TPS26600 tr. 7–9, 22–23 |
| C30 | CL10A105KB8NNNC | 1 µF | +5V | GND | Tụ vào của U8: LM66200 tr. 13, 1 µF |
| C31 | CL10A105KB8NNNC | 1 µF | KIT_5V | GND | Tụ ra của U8: LM66200 tr. 9, ít nhất 0,1 µF |
| R27 | 0603WAF1003T5E | 100 kΩ | IDEAL_ST | +5V | Kéo lên chân ST cực máng hở: LM66200 tr. 3, 10 |
| FB1 | MPZ2012S101AT000 | Hạt ferrite | 12V_P | VIN | Lọc nhiễu, thiết kế |
| C1 | CL10B224KB8NNNC | 220 nF | VIN | GND | Lọc cao tần sát chân VIN: LMR33630 tr. 23, bắt buộc 220 nF 50 V X7R |
| C2 | CL31A106KBHNNNE | 10 µF | VIN | GND | LMR33630 tr. 20: CIN 10 µF |
| C32 | CL31A106KBHNNNE | 10 µF | VIN | GND | Giảm nhiễu dội về nguồn 12 V, thiết kế. Cùng mã với C2, C3 |
| C3 | CL31A106KBHNNNE | 10 µF | 12V_P | GND | Đầu vào nguồn, thiết kế |
| C6 | CC0603KRX7R9BB104 | 100 nF | BST | SW | LMR33630 tr. 5: CBOOT 100 nF |
| L1 | SWPA6045S4R7MT | 4,7 µH | SW | +5V | LMR33630 tr. 22 công thức 5: ít nhất 3,5 µH. Dòng bão hoà 4,97 A, trên mức giới hạn dòng 4,1 A của U5 |
| C4 | CL21A226MAQNNNE | 22 µF | +5V | GND | LMR33630 tr. 20: COUT 4 × 22 µF |
| C5 | CL21A226MAQNNNE | 22 µF | +5V | GND | như C4 |
| C28 | CL21A226MAQNNNE | 22 µF | +5V | GND | như C4 |
| C29 | CL21A226MAQNNNE | 22 µF | +5V | GND | như C4 |
| C27 | CL10A105KB8NNNC | 1 µF | VCC_5V | GND | LMR33630 tr. 5: tụ 1 µF ở chân VCC |
| R25 | 0603WAF8202T5E | 82 kΩ | +5V | FB_5V | Hồi tiếp, LMR33630 tr. 20: khuyên 100 kΩ, trở nhỏ hơn ít nhiễu hơn. +5V = 1 V × (1 + R25/R26) = 5,10 V, người dùng chốt 5,1 V ngày 30/12/2026. Chọn cặp 82/20 kΩ vì cả hai là loại basic của JLCPCB |
| R26 | 0603WAF2002T5E | 20 kΩ | FB_5V | GND | như R25 |
| R22 | 0603WAF100JT5E | 10 Ω | SW | SNUB | Dập nhiễu, thiết kế |
| C23 | CL10B102KB8NNNC | 1 nF | SNUB | GND | Dập nhiễu, thiết kế |
| C7 | CL21A106KAYNNNE | 10 µF | +5V | GND | Đầu vào U3, thiết kế |
| C25 | CL21A226MAQNNNE | 22 µF | +3V3 | GND | AMS1117 tr. 4: 22 µF, xem câu hỏi 3 |
| C17 | CC0603KRX7R9BB104 | 100 nF | +3V3 | GND | Tụ lọc U6, thiết kế |
| R10 | 0603WAF1002T5E | 10 kΩ | RS485_DE | GND | Không phát lúc khởi động, thiết kế |
| R23 | 0603WAF1002T5E | 10 kΩ | RS485_RX | +3V3 | RX ở mức nghỉ khi U6 đang phát, thiết kế |
| R11 | 0603WAF1200T5E | 120 Ω | RS485_A | RS485_TERM | Trở cuối đường dây, thiết kế |
| C24 | CL10B102KB8NNNC | 1 nF | RS485_TERM | RS485_B | Chặn dòng một chiều qua R11 khi đấu nhầm 12 V vào A, B; người dùng chốt 30/12/2026 |
| F1 | BSMD1206-020-30V | PTC giữ 0,2 A, ngắt 0,46 A, 30 V | RS485_A_IN | RS485_A | Cầu chì tự phục hồi: BSMD1206 tr. 2, người dùng chốt 29/12/2026 |
| F2 | BSMD1206-020-30V | như F1 | RS485_B_IN | RS485_B | như F1 |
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
| U5 | LMR33630ADDAR |
| U6 | SP3485EN-L/TR |
| U7 | TPS26600PWPR |
| U8 | LM66200DRLR |
| D5 | SM712 |
| J3 | XF2M-1415-1A |
| J4 | WJ15EDGRC-3.81-04P-14-00A |
| J5 | B4B-PH-K-S(LF)(SN) |
| J6 | B2B-PH-K-S(LF)(SN) |
| J7 | B2B-PH-K-S(LF)(SN) |
| J10 | ZX-IDC2.54-2-13PZZ |
| J12 | ZX-IDC2.54-2-13PZZ |

## 5. Tính toán, trường hợp xấu nhất

Đầu vào: trở `F` ±1%; +3V3 từ 3,201 đến 3,399 V (AMS1117 tr. 2); +5V từ 4,943 đến 5,261 V (VFB 0,985–1,015 V: LMR33630 tr. 7; R25, R26 ±1%). Trị số R lấy từ MPN trong netlist, không gõ tay.

| Mã | Yêu cầu | Hiện tại | Mức |
|---|---|---|---|
| TT-01 | Cả bốn trạng thái tamper không rơi vào khoảng 1,4–2,0 V. Đây là khoảng dự phòng của dự án. ADC của ESP32-P4 ở ATTEN2 đo tới 1,9 V, sai số ±12 mV (datasheet tr. 90) | Đạt, cao nhất 1,201 V khi J6 nhấn, J7 nhả | Chặn |
| TT-02 | Hai trạng thái tamper liền nhau cách nhau ít nhất 100 mV | Đạt, nhỏ nhất 194 mV | Chặn |
| TT-03 | Khi cả hai công tắc nhả, TAMPER vượt 2,0 V trước khi EN của kit lên (R3 × C21 so với 10 kΩ ∥ 10 kΩ và 1 µF + 100 nF trên kit P4) | Đạt, khoảng 0,07 ms so với 6,8 ms | Cảnh báo |
| TT-04 | U3 đủ áp vào: 4,943 V trừ sụt áp tối đa 1,3 V phải lớn hơn 3,399 V. Nguồn: AMS1117 tr. 3 | Đạt, dư 0,24 V | Chặn |
| TT-06 | +3V3 nằm trong 3,3 V ±5% của U6. Nguồn: SP3485 tr. 2 | Đạt | Chặn |
| TT-09 | Nguồn vào cao nhất không quá 15 V, mức chịu liên tục của D4. Nguồn: SMBJ15CA tr. 2 | Giới hạn 15 V, người dùng chốt ngày 28/12/2026; đo bộ nguồn thật | Chặn |

Mức tamper từ thấp nhất đến cao nhất, và dòng nhỏ nhất qua một công tắc:

| R3 / R12 / R13 | Cả hai nhấn | Chỉ J7 nhấn | Chỉ J6 nhấn | Dư tới 1,4 V | Khoảng cách nhỏ nhất | Dòng |
|---|---|---|---|---|---|---|
| 10 kΩ / 10 kΩ / 4,7 kΩ (cũ) | 0,764–0,836 | 1,010–1,102 | 1,584–1,716 | Không đạt | 174 mV | 0,08 mA |
| **560 / 300 / 200 Ω (đang dùng)** | 0,556–0,610 | 0,830–0,908 | 1,102–1,201 | 199 mV | 194 mV | 1,85 mA |

Công tắc D2F-01L cần tối thiểu 1 mA ở 5 V (datasheet tr. 2). Đường giới hạn ở tr. 5 xấp xỉ 5 mW, suy ra khoảng 1,56 mA ở 3,2 V; phải thử với công tắc thật.

### Thử tải nguồn P4

Dùng [cáp bốn lõi 1 m](pinmap.md#j4-cáp-ra-bộ-trong-nhà). Kiểm tra hai phích có cùng thứ tự chân và lỗ luồn vừa đầu phích. Đo điện trở vòng, kể cả tiếp điểm. Trong `tests/simulate.py`, kiểm RS-485 ở 115200 baud với đôi xoắn 120 Ω, giả định mỗi lõi 24 AWG, trễ 5 ns/m. Điện áp vi sai giữa bit phải đúng dấu và có biên độ ít nhất 0,2 V.

CI chạy `MP-J4-1M` trong `tests/power_scenarios.py`. Nguồn 12 V qua 0,1 Ω và hai lõi nguồn 22 AWG dài 1 m (cả vòng 0,106 Ω), kit 1 A quy đổi, U3 0,30 A, tải đều. Yêu cầu J4 luôn trong 9–15 V, dòng vào dưới 0,95 A, kit từ 4,5 V, +5V từ 4,70 V và không vượt ngưỡng ngắt ước tính liên tục 4 ms. Đọc riêng `MP-TAI-NHAY` và `MP-CAU-DAO` trước khi kết luận. Đo lại khi khởi động, khi khoá hút và trong hộp nóng. Xem [kết quả MACH-4](../tien-do/report.md#mach-4).

Chạy `python3 tests/logic.py` với các điểm tải [CT-05 đến CT-08](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md). Kiểm dòng vào dưới 0,95 A và điện áp ở cả ba chân cấp kit. Hai ca đối chứng yêu cầu 2 A kiểm khả năng phát hiện sụt áp ở 9 V và vượt dòng ở 12 V theo mô hình hiệu suất 90%. Khi hai ca này báo đạt, chương trình đã **phát hiện quá tải**. CT-12 vẫn phải đo tại kit sau cáp.

## 6. ESP32-P4

Ngày 30/12/2026 bổ sung kiểm tra tĩnh cho [25 quy tắc P4-NANO](quy-tac-espressif.md). Chạy `python3 tests/check_devkit.py` từ thư mục gốc. Mỗi mã phải xuất hiện đúng một lần trong tài liệu quy tắc. Thiếu file, thiếu mã, trùng mã hay thêm mã chưa phân loại đều báo NG-01.

**15 mục có phần kiểm tự động.** Nếu mạch sai kết nối, thiếu linh kiện cần lắp hoặc sai trị số trong bảng dưới, script trả mã thoát khác 0. Các trị số và cách nối là lựa chọn của dự án. Không dùng kết quả này để kết luận đã đo đạt hướng dẫn của hãng.

| Mã | Phần kiểm tự động | Tham số từ JSON | Phần còn phải xác minh |
|---|---|---|---|
| PWR-01 | U8 nối đúng chiều tới J10.2, J10.4 và J12.1, ON nối GND nên luôn bật | KIT_5V → U8.2 U8.7 J10.2 J10.4 J12.1<br>+5V → U8.3<br>GND → U8.1 U8.4 U8.5 U8.6 | Dòng và áp thực tại kit |
| PWR-02 | D4 và C26 1 µF trước U7, C3 10 µF sau U7 | 12V_IN → J4.1 D4.1 C26.1 U7.1 U7.2 U7.3<br>12V_P → U7.15 U7.16 C3.1<br>GND → J4.2 D4.2 C26.2 C3.2<br>C26 1 µF<br>C3 10 µF | Xung cắm nóng, nhiễu |
| PWR-04 | Lần đường kéo lên như GT-05, kể cả vị trí dự phòng chưa lắp. Kiểm thêm tên nguồn trên 3,3 V (ví dụ +3V8), U3 đúng bản 3,3 V và điện áp cực đại của U3 không vượt 3,6 V với GPIO cấp 3,3 V. | U3 ≤ 3,6 V | Miền nguồn thực tế, cấp USB đơn lẻ, module ngoài |
| BOOT-01 | J10.8, J10.10 và J10.26 để trống | Để trống J10.8 J10.10 J10.26 | Mức chân lúc reset và thời gian giữ |
| IO-01 | GPIO32, GPIO33 ra đúng net màn | LCD_CS → J10.23 J3.3<br>LCD_SDA_R → J10.24 | Cấu hình chân |
| IO-02 | GPIO53 tới U6.2/3 và R10 10 kΩ xuống GND | RS485_DE → J12.14 R10.1 U6.2 U6.3<br>GND → R10.2<br>R10 10 kΩ | Đo U6.3 khi bật, reset và nạp. Khi U6 trong dải nguồn quy định, DE phải ≤ 0,8 V cho tới khi cho phép phát. |
| IO-03 | Để trống LDO_VO4 và các GPIO miền này ra J12 | Để trống J12.2 J12.15 J12.16 J12.17 J12.19 | Cấu hình nguồn kit |
| ADC-01 | C21 100 nF từ TAMPER xuống GND | TAMPER → C21.1<br>GND → C21.2<br>C21 100 nF | Nhiễu và ảnh hưởng cáp |
| ADC-02 | TAMPER tới J10.13 | TAMPER → J10.13 | Firmware chọn ADC1 kênh 4 |
| ADC-03 | So dải dung sai của từng trạng thái với ngưỡng 0,72 / 1,00 / 1,40 V và sai số ±12 mV. Mức đúng ngưỡng thuộc khoảng phía trên. | 0,72 / 1,00 / 1,40 V ±12 mV | Hiệu chuẩn, bão hòa khi cả hai nhả, dội tiếp điểm |
| UART-01 | Để trống J10.8 và J10.10 | Để trống J10.8 J10.10 | UART dùng để nạp và ghi log |
| UART-02 | TX, RX và DE đúng chân, không đòi trở nối tiếp TX | RS485_TX → J12.11 U6.4<br>RS485_RX → J12.9 U6.1<br>RS485_DE → J12.14 | Chọn UART1–4 và đo dạng sóng |
| SPI-01 | Kiểm hai phía R19/R20/R21 từ J10 đến J3 | LCD_SCL_R → J10.21 R19.1<br>LCD_SCL → R19.2 J3.7<br>LCD_SDA_R → J10.24 R20.1<br>LCD_SDA → R20.2 J3.6<br>LCD_DC_R → J10.22 R21.1<br>LCD_DC → R21.2 J3.5<br>R19 33 Ω<br>R20 33 Ω<br>R21 33 Ω | Vị trí lọc sau cáp, thiếu tụ xung và chất lượng tín hiệu |
| USB-02 | GPIO24/25 để trống, GPIO26/27 dành cho màn | Để trống J10.18 J10.19<br>LCD_SCL_R → J10.21<br>LCD_DC_R → J10.22 | Không bật USB trên chân đang chạy LCD |
| FW-01 | J12.13 không bị bo ngoài kéo mức | Để trống J12.13 | GPIO54 có thực sự tắt C6 hay không |

**10 mục không tính vào số đạt.** PWR-03, EN-01, EN-02, EN-03 và BOOT-02 cần kiểm nguồn, reset và cấu hình trên kit. IO-04 cần firmware. USB-01, PCB-01, PCB-02 và PCB-03 cần kiểm thiết kế kit hoặc bố trí cơ khí. Không áp yêu cầu bốn lớp của bo gắn chip P4 cho bo ngoài.

## 7. ERC, DRC và đồng

KiCad kiểm riêng vành đồng của U7.17 bằng quy tắc `U7 thermal PTH annular ring`. Với 12 lỗ mạ đường kính 0,20 mm, pad tròn 0,60 mm cho vành đồng 0,20 mm. Kiểm tra ngược bằng cách giảm pad còn 0,50 mm trên bản sao, DRC phải báo 12 lỗi. Mức tối thiểu 0,18 mm theo [JLCPCB, PTH annular ring, 2 lớp 1 oz](https://jlcpcb.com/capabilities/Capabilities?type=1).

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
| LCD_VCC | 0,4 | Theo mạch hiện tại |

Net khác: tối thiểu 0,2 mm, không cho thắt.

`tests/electrical.py` (mã `KN-DAY-NHIET`) tính độ tăng nhiệt của tám net trên theo IPC-2221 từ dòng trong `dinh-muc.json`, cho phép tối đa 20 °C. Giả định đồng 1 oz (35 µm), chưa tính via và nhiệt từ linh kiện bên cạnh.

### Giới hạn gia công JLCPCB

`tests/jlcpcb.py` (11 mã `JLC-*`) so file xuất với [thông số JLCPCB công bố](https://jlcpcb.com/capabilities/pcb-capabilities), đọc ngày 01/01/2027, cho FR-4 2 lớp, 1,6 mm, đồng 1 oz. Ngưỡng nằm ở mục `jlcpcb` của `dinh-muc.json`; xưởng đổi thông số thì sửa ở đó. Khe đồng lấy 0,15 mm (mức giữa hai pad SMD) cho mọi loại đồng, chặt hơn mức 0,10 mm giữa hai dây. Lỗ chân và via cạnh nhau lấy mức 0,20 mm của via, vì JLCPCB không ghi riêng trường hợp này. `JLC-GIA`, `JLC-MASK`, `JLC-IN` chỉ cảnh báo. Chưa kiểm: chiều cao chữ in (tối thiểu 1,0 mm), tồn kho linh kiện, chân 1 và góc xoay khi hàn.

## 8. File gửi xưởng

| Mã | Yêu cầu | Mức |
|---|---|---|
| SX-01 | BOM khớp sơ đồ từng linh kiện: MPN, footprint, số lượng, có lắp hay không | Chặn |
| SX-02 | File vị trí có đúng các linh kiện cần lắp, mỗi linh kiện một dòng, đúng MPN và footprint | Chặn |
| SX-03 | Toạ độ, góc xoay và mặt trong file vị trí khớp PCB. Mọi linh kiện nằm mặt trên | Chặn |
| SX-04 | Linh kiện không lắp đúng là R22, C23, J5 | Chặn |
| SX-05 | Điện áp chịu của mỗi tụ ít nhất gấp đôi điện áp cao nhất đặt lên nó. Mã điện áp: Samsung CL tr. 4, Yageo tr. 2 | Chặn |
| SX-06 | D4 kẹp ở tối đa 35 V, dưới mức làm việc cao nhất 36 V của U5. Nguồn: SMBJ tr. 2, LMR33630 tr. 6 | Chặn |
| SX-07 | Cỡ footprint khớp MPN, ví dụ `CL21` phải là 0805 | Chặn |
| SX-08 | Đủ 8 lớp Gerber và file khoan, đúng dự án, lớp nào cũng có hình. Số lỗ theo từng đường kính khớp PCB | Chặn |
| SX-09 | Hai file đặt hàn ở JLCPCB (`-bom-jlcpcb.csv`, `-cpl-jlcpcb.csv`) chỉ gồm linh kiện cần lắp, đúng MPN và mã LCSC của sơ đồ, đúng toạ độ, mặt và góc của file vị trí. `--ghi-ma` sinh hai file này và từ chối nếu linh kiện cần lắp thiếu mã LCSC | Chặn |

"Gấp đôi" ở SX-05 là lựa chọn thiết kế, vì tụ gốm mất nhiều điện dung khi áp gần mức chịu. SX-03 chỉ so hai file xuất từ KiCad; góc xoay theo quy ước của xưởng vẫn phải soát trên hình xem trước của xưởng.

## 12. Kiểm chính các script

| Mã | Yêu cầu | Mức |
|---|---|---|
| KC-01 | Bản đúng khác (bộ trở tamper 1 kΩ / 510 Ω / 330 Ω trong bản sao) không báo lỗi nào | Chặn |
| KC-02 | Bản hiện tại phải có 0 lỗi và 0 cảnh báo, kể cả DR-03. Mọi thay đổi kết quả phải giải thích được | Chặn |
| KC-03 | Mỗi mã tự động ở nhóm 1–8 có ít nhất một lỗi cài riêng, và lỗi đó phải làm **đúng mã ấy** báo đỏ | Chặn |
| KC-04 | Bảy lỗi đã thử đều bị bắt: U3 thành bản 5 V; R14 lên +5V; U8 ngược; sơ đồ khác PCB; mất C17 trên PCB; U3 nối đầu ra vào +5V. Lỗi thứ bảy: dây +5V còn 0,2 mm (DR-06) | Chặn |
| KC-05 | Thiếu file, file rỗng, XML hỏng: báo lỗi rõ tên file, mã thoát khác 0, không báo đạt | Chặn |
| KC-06 | Cài lỗi trên bản sao trong thư mục tạm. Mã SHA-256 của `devkit/` và `fab/devkit/` không đổi sau khi chạy | Chặn |

### Chạy lại nhóm 6

- `python3 tests/check_devkit.py` kiểm thiết kế hiện tại. Các lỗi đấu dây trên PCB khác sơ đồ còn được kiểm riêng theo DB-02.
- `python3 tests/test_checkers.py -k test_p4` kiểm danh mục, chân trống, chân thuộc nhiều net, linh kiện và ngưỡng ADC. Lệnh này chỉ chạy các ca nhanh.
- `python3 tests/test_checkers.py` chạy toàn bộ, kể cả cấy lỗi trên bản sao và đối chiếu tập mã báo lỗi. Chạy lại sau khi sửa quy tắc.
- `python3 tests/simulate.py` và `python3 tests/logic.py` dùng chung các ngưỡng tamper với bộ kiểm tĩnh. Các ca biên độc lập trong `test_checkers.py` dùng trực tiếp số liệu ở mục 6 để phát hiện sai ngưỡng.

### Chạy tất cả bằng một lệnh

`python3 ci/run.py --profile pr` chạy mọi script song song và ghi `build/pr/report.html`. `quick` chỉ kiểm file xuất, vài giây. `release` chặn cả mục chưa xác minh, dùng trước khi đặt board. Mã thoát 0 là đạt, 1 là thiết kế chưa đạt, 2 là công cụ lỗi.

Ở `quick` và `pr`, lỗi đã có việc trong kế hoạch vẫn hiện là không đạt nhưng không chặn. Danh sách nằm ở `known` trong [định mức](dinh-muc.json) và tự hết hiệu lực khi đổi linh kiện liên quan. Mã `KN`, `DM`, `MP` là phép kiểm quan sát, chưa duyệt thành yêu cầu.

### Agent kiểm thử độc lập

Khi Codex sửa quy tắc hoặc test P4, [AGENTS.md](../../AGENTS.md) yêu cầu gọi một subagent chỉ đọc theo hai lượt bên dưới. Các lệnh Python chạy cục bộ và không tự gọi dịch vụ AI.

1. Lượt đầu nhận [JSON](requirements.json), file này, [quy tắc P4](quy-tac-espressif.md), datasheet và `fab/devkit/`, chưa được đọc script. Agent tự nghĩ ít nhất 20 lỗi, ghi trước mã nào phải báo đỏ, trong đó có ít nhất 5 lỗi nằm ngoài các mã ở trên.
2. Lượt sau mới đọc và chạy script, đối chiếu với dự đoán, rồi tìm mã bị bỏ sót, ngưỡng sai, hoặc phép kiểm không bao giờ đỏ.
3. Chỉ báo cáo, không sửa script. Sửa xong thì chạy lại toàn bộ.

Đạt khi mọi lỗi mức Chặn thuộc phần tự động của nhóm 1–8 bị bắt và không có báo nhầm trên bản đúng. Lỗi nằm ngoài bảng mà bị lọt thì ghi thành yêu cầu mới để duyệt.

## Quyết định của người dùng và điểm còn mở

1. **Đã chốt:** nguồn vào không quá 15 V, kể cả lúc bộ lưu điện sạc đầy (TT-09).
2. **Đã chốt:** hai mức tamper liền nhau cách nhau ít nhất 100 mV (TT-02). Dùng ATTEN2, dải hiệu chuẩn 0–1900 mV, sai số ±12 mV theo [datasheet ESP32-P4, tr. 90](https://documentation.espressif.com/esp32-p4_datasheet_en.pdf#page=90). Khi cả hai công tắc nhả, ADC có thể bão hoà. Chỉ cần phân biệt mức trên ngưỡng 1,40 V. Đo lại trên bo thật.
3. **C25 là tụ gốm 22 µF, còn datasheet AMS1117 tr. 4 ghi tụ tantalum 22 µF.** Loại ổn áp này có thể dao động với tụ gốm. Đề xuất đo trên board đầu tiên, chưa đặt thành yêu cầu chặn.

## Đề xuất thêm, chưa duyệt

| Đề xuất | Lỗi lọt đã chứng minh |
|---|---|
| Đủ ba lỗ vít, đúng chỗ (nên làm cùng nhóm vỏ hộp) | Mất H2 |
| Mã LCSC đúng với MPN, tra từ nguồn ngoài | Mã của SSL34 sai đều ở mọi nơi |
| Hai net khác nhau không được chạm đồng. Hiện chỉ dựa vào DRC, vì DR-05 chỉ kiểm chỗ đứt | Chập CAM_Y2 với CAM_Y3, 12V_IN với GND, +5V với TAMPER |
| So hình trong Gerber và file khoan với PCB. SX-08 chỉ kiểm đúng lớp, đúng đơn vị, có hình và số lỗ | Dời một lỗ, lỗ J4 thành không mạ, mất 20 đoạn dây ở F_Cu, mất một cạnh viền |
| Đoạn thắt ở DR-06 không mảnh hơn 0,2 mm | Đoạn 0,05 mm trên +5V vẫn đạt |

## Chưa bao gồm

- Các phép đo và mục thủ công của nhóm 6, firmware và vỏ hộp.
- Dòng tải thật, nhiệt độ, dòng chạy ngược khi chỉ cắm USB: phải đo.
- Chiều cáp dẹt, vị trí vật lý của chân 1, vạch cực âm trên footprint: người soát bằng mắt trên hình lắp ráp.
