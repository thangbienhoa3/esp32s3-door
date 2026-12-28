# Kết quả kiểm thử Door face terminal trên Cuprio

PCB đã duyệt, phiên làm việc r37. Firmware mẫu Arduino 8aee9405-d0e7-4f4d-86a5-3d3df21ee893. Không nạp chip thật. Các bài dưới đây chỉ kiểm tra firmware mẫu nháy LED. Không có chức năng nhận diện hoặc mở khóa trong chương trình này.

## Vấn đề cần xử lý

- Thư viện Cuprio sinh trong lib/cuprio_board/src/board.cpp gọi `Wire.begin(PIN_LCD_SDA_R, PIN_I2C_SCL, I2C0_HZ)` và `Wire1.begin(PIN_I2C_SDA, PIN_LCD_SCL_R, I2C1_HZ)`. Cả hai ghép sai. U7 và cảm ứng cần SDA GPIO1, SCL GPIO14. GPIO48 và GPIO47 dành cho dữ liệu và xung màn hình. Hàm begin() đặt s_missing bằng 0 rồi trả về thành công mà không dò thiết bị.
- USB không có đoạn ghép cặp được kiểm soát. Trở kháng ước tính 120 Ω so với mục tiêu 90 Ω. Lệch 2,50 mm so với giới hạn cấu hình 0,15 mm.
- Chưa xác nhận RESET vật lý, truyền thông RS-485, ngắt cảm ứng thực, camera, hiển thị, PWM đèn nền, RF, USB native, dòng đỉnh, nhiệt độ hoặc chuyển nguồn 12 V/USB. Serial giả lập đi qua UART0. Không thể suy ra độ ổn định khi vận hành từ các bài bên dưới.

## Firmware

Cả board và selftest đều biên dịch được với cảnh báo hàm không sử dụng. Lệnh chạy giả lập không chọn được môi trường selftest. Host tests không chạy vì thiếu thư mục test.

### Khởi động

```text
- held: “Door face terminal” came at 0.45 s
- held: LED: switched 9 times
- held: “panic” was never printed
[0.450 s] Door face terminal: Blinks and reports that it is alive
```

### Nhấn và thả BOOT sau khởi động

```text
- held: GPIO0 at 1.5 s: Pressed
- held: GPIO0 at 2.5 s: Released
- held: “panic” was never printed
[0.427 s] Door face terminal: Blinks and reports that it is alive
[1.181 s bench] SW2 pressed
[2.161 s bench] SW2 let go
```

### Chạy 10 giây

```text
- held: RS485_DE: Low
- held: I2C_SDA: High
- held: I2C_SCL: High
- held: LCD_RES: Off
- held: LCD_CS: Off
- held: LED: switched 21 times
- held: “panic” was never printed
[0.391 s] Door face terminal: Blinks and reports that it is alive
```

### Ép mức thấp rồi cao trên TOUCH_INT

```text
- held: TOUCH_INT at 1.5 s: Idle
- held: TOUCH_INT at 2.5 s: Asserted
- held: “panic” was never printed
[0.404 s] Door face terminal: Blinks and reports that it is alive
[1.158 s bench] TOUCH_INT at 0 V
[2.163 s bench] TOUCH_INT at 3.3 V
```

### Ngắt và cấp lại J1

```text
- held: “Door face terminal” came at 2.425 s
- held: LED: switched 6 times
- held: “panic” was never printed
[0.419 s] Door face terminal: Blinks and reports that it is alive
[1.173 s bench] USB at J1 switched off
[1.203 s note] ESP32-S3 has no power: +3V3 is at 0.00 V.
[2.003 s bench] USB at J1 switched on
[2.425 s] Door face terminal: Blinks and reports that it is alive
```

### RESET bằng SW1

```text
- FAILED: “Door face terminal” was never printed after 1.1 s
- held: “panic” was never printed
Nothing on this board is called SW1: those steps did nothing. connect_firmware section hardware has the names.
[0.407 s] Door face terminal: Blinks and reports that it is alive
```

### RESET bằng EN

```text
- FAILED: “Door face terminal” was never printed after 1.1 s
- held: “panic” was never printed
Nothing on this board is called EN: those steps did nothing. connect_firmware section hardware has the names.
[0.398 s] Door face terminal: Blinks and reports that it is alive
```

### Chuyển nguồn, thao tác J4 bị bỏ qua

```text
- held: LED: switched 6 times
- held: “panic” was never printed
Nothing on this board is called J4: those steps did nothing. connect_firmware section hardware has the names.
[0.412 s] Door face terminal: Blinks and reports that it is alive
[1.166 s bench] USB at J1 switched off
[1.201 s note] ESP32-S3 has no power: +3V3 is at 0.00 V.
[2.001 s bench] USB at J1 switched on
[2.407 s] Door face terminal: Blinks and reports that it is alive
```

## Nguồn

Mô hình bỏ qua 9 linh kiện. Dòng 2,8 V gần bằng 0 nên chưa đại diện cho camera. Cả hai lệnh tắt riêng VBUS và 12V_IN bằng cách đặt 0 V đều trả về hai nguồn đang bật. Kết quả tải 500 mA chỉ đạt 346 mA. Các dòng dưới là đầu ra mô hình, không dùng để duyệt tải.

| Điều kiện yêu cầu | 5 V | 3,3 V | 2,8 V | Dòng U3 |
|---|---:|---:|---:|---:|
| Mặc định | 4.99875 | 3.29383 | 2.8 | 101.91 mA |
| 252 mA | 4.99875 | 3.29306 | 2.8 | 251.36 mA |
| 500 mA | 4.99875 | 3.29271 | 2.8 | 346.14 mA |
| Chỉ USB (không hợp lệ) | 4.99875 | 3.29383 | 2.8 | 101.91 mA |
| Chỉ 12 V (không hợp lệ) | 4.99875 | 3.29383 | 2.8 | 101.91 mA |

Trong 20 ms đầu ở tải mặc định, đỉnh đường 2,8 V đạt 2,866 V. Cuprio không tính được sụt áp dọc đường đồng trên VIN, VBUS, +5V, +3V3 và +2V8.

## Xung vuông thử nghiệm

Tín hiệu kích chủ động với duty 50%. Không có mô hình đầy đủ của thiết bị ngoại vi, điện cảm dây hay gợn nguồn. XCLK yêu cầu 20 MHz nhưng công cụ chỉ trả 5 MHz. Hai kênh tamper, LED, EN, GPIO0 và DE được thử lại ở 1 kHz vì mô hình không giải được ở tần số thấp ban đầu. Ép EN bằng nguồn xung không kiểm tra được thời hằng thả RESET. Hai đường RS-485 A/B đều đứng ở 0 khi chỉ kích DE.

| Kích | Tần số thực (Hz) | Quan sát | Min (V) | Max (V) |
|---|---:|---|---:|---:|
| TSW1 | 1000 | TSW1 | 0.0005 | 4.952 |
| TSW1 | 1000 | TAMPER1 | 0.0193 | 3.165 |
| TSW2 | 1000 | TSW2 | 0.0005 | 4.952 |
| TSW2 | 1000 | TAMPER2 | 0.0193 | 3.165 |
| EN | 1000 | EN | 0.0131 | 3.3 |
| GPIO0 | 1000 | GPIO0 | 0.0131 | 3.3 |
| LED | 1000 | LED | 0.1015 | 3.3 |
| LED | 1000 | LED_A | 0.7554 | 3.294 |
| RS485_DE | 1000 | RS485_DE | 0.0000 | 3.287 |
| RS485_DE | 1000 | RS485_A | 0.0000 | 0 |
| RS485_DE | 1000 | RS485_B | 0.0000 | 0 |
| XCLK_R | 5000000 | XCLK_R | 0.0000 | 3.3 |
| XCLK_R | 5000000 | CAM_XCLK | 0.0000 | 3.3 |
| LCD_SCL_R | 1000000 | LCD_SCL_R | 0.0000 | 3.3 |
| LCD_SCL_R | 1000000 | LCD_SCL | 0.0000 | 3.3 |
| LCD_SDA_R | 1000000 | LCD_SDA_R | 0.0000 | 3.3 |
| LCD_SDA_R | 1000000 | LCD_SDA | 0.0000 | 3.3 |
| LCD_DC_R | 1000 | LCD_DC_R | 0.0000 | 3.3 |
| LCD_DC_R | 1000 | LCD_DC | 0.0000 | 3.3 |
| I2C_SCL | 100000 | I2C_SCL | 0.0278 | 3.3 |
| I2C_SDA | 100000 | I2C_SDA | 0.0278 | 3.3 |
| CAM_SIOC | 100000 | CAM_SIOC | 0.0236 | 2.8 |
| CAM_SIOD | 100000 | CAM_SIOD | 0.0236 | 2.8 |
| CAM_PWDN | 1000 | CAM_PWDN | 0.0000 | 2.789 |
| CAM_RESET | 1000 | CAM_RESET | 0.0113 | 2.8 |

Cuprio từ chối kích LCD_BL, LCD_RES và RS485_TX. Mức I²C được ép bằng nguồn, chưa thử giao dịch với slave.

## PCB và gia công

Đủ 208/208 kết nối. JLCPCB và PCBWay không trả thêm lỗi riêng. Cuprio báo 0 lỗi chặn và 6 cảnh báo.

- USB_DP/USB_DM: the saved copper has no shared controlled-pair path outside its terminal escapes. Route both signals together at the required spacing; matching lengths and a nominal 90 Ω estimate alone do not establish the pair.
- USB_DP/USB_DM: one side is 2.50 mm longer (0.15 mm allowed); match them.
- USB_DP/USB_DM: nominal estimate 120 Ω on top (as laid: 0.2 mm lines 0.2 mm apart, the ground pour 0.26 mm off them), target 90 Ω. Verify the fabrication stack-up and resize the pair width/gap before approval.
- 2 bends are 90° or sharper. Check CAM_DOVDD at (46.1, 8.6) on top, CAM_Y8 at (31.6, 9.3) on top. Prefer 45° bends where clearance, junctions and pair spacing allow.
- U2 · Pin functions unavailable. Verify against the datasheet.
- D5 · Pin functions unavailable. Verify against the datasheet.

Kiểm tra cục bộ riêng biệt

- `python3 tests/check_cuprio.py` đạt cho gói fab/cuprio-r31, 143 chân, 73 linh kiện lắp, 335 via.
- `python3 tests/check_design.py` đạt cho bản KiCad riêng. Kết quả này không xác nhận PCB Cuprio.
