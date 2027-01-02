# Bảng gán chân — `devkit/Door_face_terminal`

Bảng này mô tả mạch nối với kit ESP32-P4-NANO (đổi ngày 30/12/2026). Bảng chân của kit ESP32-S3-CAM còn trong lịch sử git (`e4c4214`).

Nguồn đối chiếu:
- Sơ đồ ESP32-P4-NANO (netlist trong PDF) và hình chân của Waveshare: hai nguồn khớp nhau.
- Datasheet ESP32-P4 v0.7: nguồn của từng GPIO, chân strapping (GPIO34–38), ADC.
- Bản vẽ và hướng dẫn của màn `MSP4031`: xem [datasheet](../datasheets/README.md).

## Kit: J10 và J12

Kit gắn trụ đỡ trong vỏ hộp. J10 nối thẳng chân 1–26 sang **P1**, J12 sang **P2** bằng hai cáp dẹt 2×13. Dấu - là để trống.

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

- **Cắm ngược cáp có thể hỏng chip.** Đầu trên PCB có rãnh chống ngược, đầu trên kit thì không. Đo thông mạch trước khi cấp điện.
- GPIO39–48 lấy điện từ `LDO_VO4`, nguồn do phần mềm chỉnh, nên không nối tín hiệu 3,3 V vào.
- GPIO6 nối GPIO2 của ESP32-C6, GPIO54 nối chân bật của ESP32-C6. Để trống; firmware kéo GPIO54 xuống thấp để tắt Wi-Fi.
- GPIO2–5 cũng là JTAG. Gỡ lỗi bằng USB ở GPIO24, 25.
- GPIO53 còn bật mạch loa trên kit, có sẵn trở 10 kΩ kéo xuống. Không cắm loa.
- `KIT_5V` vào J10 chân 2, 4 và J12 chân 1.

## J3: màn MSP4031, 4.0 inch cảm ứng điện dung

ST7796S (SPI) và FT6336U (I2C, địa chỉ 0x38). J3 là đầu cáp dẹt 14 chân 0,5 mm `XF2M-1415-1A`, tâm x = 130, miệng y = 118,4 quay lên phía kit, chân 1 bên phải. Nối sang cổng `P2` của màn bằng cáp dẹt 80 mm, tiếp điểm cùng mặt.

| J3 | Màn | Net | GPIO |
|---|---|---|---|
| 1 | VCC | LCD_VCC (3,3 V qua FB2) | |
| 2 | GND | GND | |
| 3 | LCD_CS | LCD_CS | 32 |
| 4 | LCD_RST | LCD_RES | 21 |
| 5 | LCD_RS | LCD_DC | 27 |
| 6 | SDI | LCD_SDA | 33 |
| 7 | SCK | LCD_SCL | 26 |
| 8 | LED | LCD_BL, mức cao là sáng | 5 |
| 9 | SDO | — | |
| 10 | CTP_SCL | I2C_SCL | 23 |
| 11 | CTP_RST | LCD_RES (reset chung) | 21 |
| 12 | CTP_SDA | I2C_SDA | 22 |
| 13 | CTP_INT | TOUCH_INT | 4 |
| 14 | SD_CS | — | |
| 15, 16 | tai hàn vỏ | GND | |

- **Chỉ cấp 3,3 V cho màn.** Trở trên màn kéo CTP_SCL và CTP_SDA lên VCC, nên cấp 5 V thì GPIO22 và GPIO23 chịu khoảng 3,8 V, vượt mức 3,6 V. Hãng ghi 5,0/3,3 V, khuyên dùng 5 V (tr. 6, 9): cấp 3,3 V thì đèn nền hơi tối, độ sáng chưa đo.
- Trước khi cấp điện, đo thông mạch chân 1 và chân 2 giữa J3 và màn.

## Camera

OV5647 tiêu cự 3,6 mm, bo 25 × 24 mm, cáp 15 chân cắm thẳng cổng CSI của kit. Không đi qua PCB này.

## J4: cáp ra bộ trong nhà

Hai hộp lắp hai phía tường, nối bằng cáp bốn lõi dài khoảng 1 m tính cả phần dây chừa để thao tác. Lắp sẵn hai phích bốn cực tương thích, nối thẳng 1–1, 2–2, 3–3, 4–4. Hai lõi nguồn đồng 22 AWG đi vào chân 1 (+12 V, cam) và 2 (GND, trắng cam). Đôi xoắn RS-485 120 Ω dùng chân 3 (A, xanh dương) và 4 (B, trắng xanh dương). Màu dây chỉ để minh hoạ. Ngắt điện, kiểm thông mạch theo số chân và kiểm tra cực tính trước khi cắm vào hộp.

Ở bản đồ án, đầu trong nhà của đôi xoắn bắt vào cọc A+ (J4 chân 3) và B− (J4 chân 4) của bo Waveshare ESP32-S3-Relay-1CH. Để hở cầu nối 120 Ω trên bo đó. Chân GPIO của bo nằm ở [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#chân-trên-bo-relay-1ch).

1 = 12V_IN, 2 = GND, 3 = RS485_A_IN, 4 = RS485_B_IN. Hai dây RS-485 qua cầu chì tự phục hồi F1, F2 rồi mới tới D5 và U6 (net `RS485_A`, `RS485_B`). Trở cuối R11 nối tiếp C24 1 nF để không nóng khi đấu nhầm 12 V.

## J5: cảm biến I2C

**Bản đầu không hàn J5** (DNP, người dùng chốt 01/01/2027); lỗ và dây vẫn còn trên PCB, cần thì hàn thêm. JST PH 4 chân, `B4B-PH-K-S`: 1 GND, 2 +3V3, 3 KIT_SDA (GPIO7), 4 KIT_SCL (GPIO8). Trở kéo lên 2,2 kΩ có sẵn trên kit. Chỉ cắm module chạy 3,3 V và không kéo I2C lên 5 V. Bus này dùng chung với chip âm thanh trên kit; cảm ứng nằm ở bus khác.

## J6, J7: tamper

Hai tamper đọc chung bằng ADC ở GPIO20: R3 560 Ω kéo lên 3,3 V, J6 (tamper sau, tường) qua R12 300 Ω, J7 (tamper trước, nắp) qua R13 200 Ω xuống GND. Điện áp tính toán: cả hai nhấn 0,58 V; chỉ J7 nhấn 0,87 V; chỉ J6 nhấn 1,15 V; cả hai nhả hoặc đứt dây 3,3 V. Firmware đọc bằng ATTEN2, ngưỡng đề xuất 0,72 / 1,00 / 1,40 V, và phải đọc lặp vài lần để chống dội tiếp điểm.
