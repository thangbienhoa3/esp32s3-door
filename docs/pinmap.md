# Bảng gán chân — esp32s3-door (ESP32-S3-WROOM-1-N16R8)

Nguồn đối chiếu:
- Sơ đồ ESP32-S3-EYE-MB v2.2 (Espressif, SCH_ESP32-S3-EYE-MB_20211201_V2.2.pdf): thứ tự chân module, gán GPIO camera, chân FPC 24.
- arduino-esp32 `camera_pins.h` (CAMERA_MODEL_ESP32S3_EYE): khớp với sơ đồ EYE.
- ESP32-S3 Hardware Design Guidelines / schematic checklist: EN 10k+1µF, GPIO0 kéo lên, strapping, glitch lúc bật nguồn, PSRAM octal chiếm GPIO33–37.
- Symbol chính thức Espressif `ESP32-S3-WROOM-1` (kicad-libraries).

## Chân module

| Chân | GPIO | Chức năng | Net | Ghi chú |
|---|---|---|---|---|
| 1, 40, 41 | — | GND (41 = EPAD) | GND | |
| 2 | — | 3V3 | +3V3 | 10µF + 0.1µF sát chân |
| 3 | EN | Reset | EN | 10k lên +3V3, 1µF xuống GND, nút RESET |
| 4 | 4 | Camera SIOD | CAM_SIOD | kéo lên 4.7k |
| 5 | 5 | Camera SIOC | CAM_SIOC | kéo lên 4.7k |
| 6 | 6 | Camera VSYNC | CAM_VSYNC | |
| 7 | 7 | Camera HREF | CAM_HREF | |
| 8 | 15 | Camera XCLK | CAM_XCLK | |
| 9 | 16 | Camera Y9 (D7) | CAM_Y9 | |
| 10 | 17 | Camera Y8 (D6) | CAM_Y8 | |
| 11 | 18 | Camera Y7 (D5) | CAM_Y7 | |
| 12 | 8 | Camera Y4 (D2) | CAM_Y4 | |
| 13 | 19 | USB D− | USB_D- | |
| 14 | 20 | USB D+ | USB_D+ | |
| 15 | 3 | strapping (JTAG source) | — | để trống |
| 16 | 46 | strapping (boot/ROM log) | — | để trống (kéo xuống nội) |
| 17 | 9 | Camera Y3 (D1) | CAM_Y3 | |
| 18 | 10 | Camera Y5 (D3) | CAM_Y5 | |
| 19 | 11 | Camera Y2 (D0) | CAM_Y2 | |
| 20 | 12 | Camera Y6 (D4) | CAM_Y6 | |
| 21 | 13 | Camera PCLK | CAM_PCLK | |
| 22 | 14 | Cảm ứng SCL (I2C) | GPIO14 | kéo lên 4.7k (R15); cũng ra header J5 |
| 23 | 21 | Relay | RELAY | không glitch, không pull lúc reset → 10k kéo xuống ở cổng MOSFET: khoá KHÔNG mở khi boot |
| 24 | 47 | LCD SCL | LCD_SCL | |
| 25 | 48 | LCD SDA | LCD_SDA | |
| 26 | 45 | strapping (VDD_SPI) | — | để trống (kéo xuống nội = 3.3V flash) |
| 27 | 0 | BOOT | GPIO0 | 10k lên +3V3, nút BOOT |
| 28–30 | 35/36/37 | PSRAM octal | — | không dùng (NC) |
| 31 | 38 | LCD RES | LCD_RES | |
| 32 | 39 | LCD DC | LCD_DC | |
| 33 | 40 | LCD CS | LCD_CS | |
| 34 | 41 | LCD BL (PWM, tích cực mức thấp) | LCD_BL_N | qua P-MOSFET, 10k kéo lên = đèn tắt khi boot |
| 35 | 42 | Cảm ứng INT | GPIO42 | cũng ra header J5 |
| 36 | 44 | U0RXD | U0RXD | header |
| 37 | 43 | U0TXD | U0TXD | header |
| 38 | 2 | LED trạng thái | LED | 1k + LED |
| 39 | 1 | Cảm ứng SDA (I2C) | GPIO1 | kéo lên 4.7k (R14); cũng ra header J5 |

Không dùng chân strapping (0/3/45/46) cho camera/LCD/relay. GPIO26–32 không ra chân module.

## Đầu FPC camera 24 chân (theo ESP32-S3-EYE J4)

| FPC | Tín hiệu | Net |
|---|---|---|
| 1 | NC | — |
| 2 | AGND | GND |
| 3 | SDA | CAM_SIOD |
| 4 | AVDD | AVDD_2V8 |
| 5 | SCL | CAM_SIOC |
| 6 | RESET | CAM_RESET (10k lên +3V3, không dùng GPIO) |
| 7 | VSYNC | CAM_VSYNC |
| 8 | PWDN | CAM_PWDN (10k xuống GND = luôn chạy) |
| 9 | HREF | CAM_HREF |
| 10 | DVDD | DVDD_1V3 |
| 11 | DOVDD | +3V3 |
| 12 | Y9 | CAM_Y9 |
| 13 | XCLK | CAM_XCLK |
| 14 | Y8 | CAM_Y8 |
| 15 | DGND | GND |
| 16 | Y7 | CAM_Y7 |
| 17 | PCLK | CAM_PCLK |
| 18 | Y6 | CAM_Y6 |
| 19 | Y2 | CAM_Y2 |
| 20 | Y5 | CAM_Y5 |
| 21 | Y3 | CAM_Y3 |
| 22 | Y4 | CAM_Y4 |
| 23, 24 | NC (Y1/Y0) | — |

Firmware ESP-WHO / esp32-camera: dùng cấu hình ESP32-S3-EYE (PWDN = −1, RESET = −1).

## Sai lệch so với ESP32-S3-EYE (có chủ đích, theo handoff)
- J2.10 dùng DVDD 1,3 V ngoài từ U5 (TLV70213DBVR). J2.11 dùng DOVDD 3,3 V. Xác nhận module trước khi cấp nguồn.
- LCD dùng GPIO38–41/47/48 (EYE dùng 43/44 cho LCD); giữ UART0 43/44 ra header để nạp/debug.

## Sẽ đổi khi sửa PCB cho camera OV5640 (chưa làm)

Camera chốt: Seeed 114993115 (MJY5OAF-F3M-V1). Bảng 24 chân ở trên vẫn đúng thứ tự, trừ nguồn: chân 11 sang 2,8 V, chân 10 chỉ nối tụ (bỏ U5), chân 23 nối GND, chân 24 nối 2,8 V. SIOD, SIOC, RESET kéo lên 2,8 V. Khi sửa, cập nhật cả `tests/check_design.py`.

## Đầu nối khác
- Màn J3 (1×14, 2.54mm), nối thẳng 1-1 với header của màn MSP4031 (ST7796 + cảm ứng), chân 1 bên trái ở cả hai đầu:

| J3 | Màn | Net |
|---|---|---|
| 1 | VCC | VBUS (5 V) |
| 2 | GND | GND |
| 3 | LCD_CS | LCD_CS |
| 4 | LCD_RST | LCD_RES |
| 5 | LCD_RS | LCD_DC |
| 6 | SDI | LCD_SDA |
| 7 | SCK | LCD_SCL |
| 8 | LED | LCD_BL (ngõ ra P-MOSFET) |
| 9 | SDO | — |
| 10 | CTP_SCL | GPIO14 |
| 11 | CTP_RST | LCD_RES (reset chung) |
| 12 | CTP_SDA | GPIO1 |
| 13 | CTP_INT | GPIO42 |
| 14 | SD_CS | — |

  Bảng trên là PCB hiện tại. Bản sửa (chưa làm): J3 đổi sang đầu cáp dẹt 14 chân 0,5 mm XF2M-1415-1A, tâm x = 130, miệng y = 107 quay lên phía U1, chân 1 bên phải. Thứ tự tín hiệu giữ nguyên, trừ chân 1 sang +3V3 và chân 8 nối thẳng GPIO41 (bỏ Q2, R10).

  **Không cắm màn vào PCB hiện tại:** R4, R6 trên màn kéo CTP_SCL, CTP_SDA lên VCC. Với 5 V, GPIO14 và GPIO1 chịu khoảng 3,8 V, vượt mức 3,6 V.

- Header J5 (1×8; GPIO1/14/42 dùng chung với cảm ứng, chỉ gắn thêm thiết bị I2C): 1 +3V3, 2 GND, 3 GPIO1, 4 GPIO14, 5 GPIO42, 6 U0TXD, 7 U0RXD, 8 VBUS.
- Relay K1 (SRD-05VDC-SL-C): 1 COM, 4 NC, 3 NO, cuộn 2/5. Cầu đấu J4: 1 COM, 2 NO, 3 NC.

## Bản cắm bo kit DevKitC-1 (nhánh Cuprio r59, 28/12/2026, chưa Sign off)

Nguồn: bảng J1, J3 trong hướng dẫn ESP32-S3-DevKitC-1 của Espressif. J10 là hàng trái (J1 của kit), J12 là hàng phải (J3 của kit), **đang lắp**, cho kit có hai hàng chân cách 25,4 mm. J11 cùng net, dành cho kit cách 22,86 mm, **không lắp** (đổi ngày 29/12/2026). Kit thật là bo ESP32-S3-CAM 40 chân: cắm vào lỗ 2–21, để trống lỗ 1 và 22, anten quay về phía lỗ 1. Dấu - là có lỗ cắm nhưng không nối.

| Số | J10: chân kit | Net | J11/J12: chân kit | Net |
|---|---|---|---|---|
| 1 | 3V3 | - | G | GND |
| 2 | 3V3 | - | TX | - |
| 3 | RST | - | RX | - |
| 4 | 4 | CAM_SIOD | 1 | I2C_SDA |
| 5 | 5 | CAM_SIOC | 2 | TAMPER |
| 6 | 6 | CAM_VSYNC | 42 | TOUCH_INT |
| 7 | 7 | CAM_HREF | 41 | LCD_BL |
| 8 | 15 | XCLK_R | 40 | LCD_CS |
| 9 | 16 | CAM_Y9 | 39 | LCD_DC_R |
| 10 | 17 | CAM_Y8 | 38 | LCD_RES |
| 11 | 18 | CAM_Y7 | 37 | - |
| 12 | 8 | CAM_Y4 | 36 | - |
| 13 | 3 | - | 35 | - |
| 14 | 46 | - | 0 | - |
| 15 | 9 | CAM_Y3 | 45 | - |
| 16 | 10 | CAM_Y5 | 48 | LCD_SDA_R |
| 17 | 11 | CAM_Y2 | 47 | LCD_SCL_R |
| 18 | 12 | CAM_Y6 | 21 | RS485_DE |
| 19 | 13 | CAM_PCLK | 20 | RS485_RX |
| 20 | 14 | I2C_SCL | 19 | RS485_TX |
| 21 | 5V | KIT_5V | G | GND |
| 22 | G | GND | G | GND |

- RS-485 dùng GPIO19/20, nên **không dùng cổng ghi USB trên kit**; nạp chương trình qua cổng UART.
- Hai tamper đọc chung bằng ADC ở GPIO2: R3 560 Ω kéo lên 3,3 V, J6 (tamper sau, tường) qua R12 300 Ω, J7 (tamper trước, nắp) qua R13 200 Ω xuống GND. Điện áp tính toán: cả hai nhấn 0,58 V; chỉ J7 nhấn 0,87 V; chỉ J6 nhấn 1,15 V; cả hai nhả hoặc đứt dây 3,3 V. Firmware đọc bằng ATTEN2, ngưỡng đề xuất 0,72 / 1,00 / 1,40 V, và phải đọc lặp vài lần để chống dội tiếp điểm.
- J5 (JST PH 4 chân, B4B-PH-K-S) chừa cho cảm biến I2C, chung bus với cảm ứng: 1 GND, 2 +3V3, 3 I2C_SDA, 4 I2C_SCL. Chỉ cắm module chạy 3,3 V và không kéo I2C lên 5 V. Địa chỉ 0x38 đã dùng cho cảm ứng.
