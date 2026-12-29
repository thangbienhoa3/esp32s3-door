# Bảng gán chân — `devkit/Door_face_terminal`

Bảng này mô tả mạch đang dùng, cắm bo kit ESP32-S3-CAM N16R8. Đối chiếu với `fab/devkit/Door_face_terminal.xml` ngày 29/12/2026. Bảng chân của mạch cũ (relay, module hàn thẳng) còn trong lịch sử git (`ed8d68c`).

Nguồn đối chiếu:
- Sơ đồ ESP32-S3-EYE-MB v2.2 (Espressif): gán GPIO camera, thứ tự 24 chân FPC.
- arduino-esp32 `camera_pins.h` (CAMERA_MODEL_ESP32S3_EYE): khớp với sơ đồ EYE.
- ESP32-S3 Hardware Design Guidelines: strapping, PSRAM octal chiếm GPIO35–37.
- Bản vẽ và hướng dẫn của màn `MSP3526`, camera `MJY5OAF-F3M-V1`: xem [datasheet](../datasheets/README.md).

Không dùng chân strapping (0/3/45/46) cho camera, màn hay RS-485. GPIO26–32 không ra chân module.

## J3: màn MSP3526, 3.5 inch cảm ứng điện dung

ST7796U (SPI) và FT6336U (I2C, địa chỉ 0x38). J3 là đầu cáp dẹt 14 chân 0,5 mm `XF2M-1415-1A`, tâm x = 130, miệng y = 118,4 quay lên phía kit, chân 1 bên phải. Nối sang cổng `P2` của màn bằng cáp dẹt 80 mm, tiếp điểm cùng mặt.

| J3 | Màn | Net | GPIO |
|---|---|---|---|
| 1 | VCC | LCD_VCC (3,3 V qua FB2) | |
| 2 | GND | GND | |
| 3 | LCD_CS | LCD_CS | 40 |
| 4 | LCD_RST | LCD_RES | 38 |
| 5 | LCD_RS | LCD_DC | 39 |
| 6 | SDI | LCD_SDA | 48 |
| 7 | SCK | LCD_SCL | 47 |
| 8 | LED | LCD_BL, mức cao là sáng | 41 |
| 9 | SDO | — | |
| 10 | CTP_SCL | I2C_SCL | 14 |
| 11 | CTP_RST | LCD_RES (reset chung) | 38 |
| 12 | CTP_SDA | I2C_SDA | 1 |
| 13 | CTP_INT | TOUCH_INT | 42 |
| 14 | SD_CS | — | |
| 15, 16 | tai hàn vỏ | GND | |

- **Chỉ cấp 3,3 V cho màn.** Trở trên màn kéo CTP_SCL và CTP_SDA lên VCC, nên cấp 5 V thì GPIO1 và GPIO14 chịu khoảng 3,8 V, vượt mức 3,6 V. Hãng ghi điện áp làm việc 5 V, nhưng phần hỏi đáp (tr. 11) cho phép cấp 3,3 V; độ sáng ở 3,3 V chưa đo.
- Trước khi cấp điện, đo thông mạch chân 1 và chân 2 giữa J3 và màn.

## J2: camera OV5640 lấy nét tự động, FPC 24 chân

Seeed 114993115 (`MJY5OAF-F3M-V1`). Đầu cắm `XF2M-2415-1A`. Firmware dùng cấu hình ESP32-S3-EYE (PWDN = −1, RESET = −1).

| J2 | Tín hiệu | Net | GPIO |
|---|---|---|---|
| 1 | STROBE | — | |
| 2 | AGND | GND | |
| 3 | SDA | CAM_SIOD | 4 |
| 4 | AVDD | CAM_AVDD (2,8 V) | |
| 5 | SCL | CAM_SIOC | 5 |
| 6 | RESET | CAM_RESET | |
| 7 | VSYNC | CAM_VSYNC | 6 |
| 8 | PWDN | CAM_PWDN | |
| 9 | HREF | CAM_HREF | 7 |
| 10 | DVDD | CAM_DVDD (chỉ nối tụ) | |
| 11 | DOVDD | CAM_DOVDD (2,8 V) | |
| 12 | Y9 | CAM_Y9 | 16 |
| 13 | XCLK | CAM_XCLK | 15 |
| 14 | Y8 | CAM_Y8 | 17 |
| 15 | DGND | GND | |
| 16 | Y7 | CAM_Y7 | 18 |
| 17 | PCLK | CAM_PCLK | 13 |
| 18 | Y6 | CAM_Y6 | 12 |
| 19 | Y2 | CAM_Y2 | 11 |
| 20 | Y5 | CAM_Y5 | 10 |
| 21 | Y3 | CAM_Y3 | 9 |
| 22 | Y4 | CAM_Y4 | 8 |
| 23 | AF-GND | GND | |
| 24 | AFVDD | CAM_AFVDD (2,8 V qua FB5) | |

## J4: cáp ra bộ trong nhà

1 = 12V_IN, 2 = GND, 3 = RS485_A, 4 = RS485_B.

## Bản cắm bo kit: J10, J11, J12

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
