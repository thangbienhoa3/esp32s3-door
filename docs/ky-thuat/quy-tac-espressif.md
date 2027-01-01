# 25 mục kiểm tra phần cứng ESP32-P4-NANO

Đối chiếu ngày 30/12/2026 cho `devkit/Door_face_terminal`. Chip ESP32-P4 và nguồn của chip nằm trên kit Waveshare. Bo ngoài nối với kit qua J10 và J12, cấp `KIT_5V` cho kit và dùng U3 để cấp 3,3 V cho các ngoại vi. Cần phân biệt hai đường nguồn này khi tính tải và đo điện áp.

## Việc cần làm trước khi chốt thiết kế

- **Nguồn và reset.** Đo đồng thời điện áp tại J4, chân 5 V trên kit và nguồn 3,3 V của kit khi bật camera, tăng sáng màn và chuyển sang nguồn dự phòng. Kiểm tra `CHIP_PU` nếu kit khởi động lại. Xem [bảng tải thử và CT-12](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#tải-thử-trước-khi-có-số-đo-phần-cứng).
- **Màn hình.** Giữ GPIO26/27 cho LCD. Bắt đầu ở 20 MHz theo kế hoạch dự án, đo xung tại J3.7 rồi mới tăng tốc. R19 nằm sau cáp J10 nên chưa đáp ứng đầy đủ khuyến nghị đặt mạch lọc sát nguồn phát.
- **RS-485.** Dùng UART1–4, kiểm tra GPIO53 giữ bộ phát tắt trong lúc reset. Mục UART của hướng dẫn P4 không yêu cầu trở nối tiếp TX. Quyết định có thêm trở dựa trên dạng sóng đo tại U6.4.

## Nguồn và cách đọc

Các dòng có mã lấy từ [danh mục yêu cầu](requirements.json). Xem [cách cập nhật và đối chiếu](yeu-cau-kiem-thu.md#nguồn-yêu-cầu).

- **SCH** — [Espressif, ESP32-P4 Schematic Checklist](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32p4/schematic-checklist-esp32p4.html). Tra theo tên mục ở cột cuối.
- **PCB** — [Espressif, ESP32-P4 PCB Layout Design](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32p4/pcb-layout-design-esp32p4.html).
- **DS** — [ESP32-P4 Series Datasheet](https://documentation.espressif.com/esp32-p4_datasheet_en.pdf), các mục Boot Configurations và Electrical Characteristics. [Bản v0.7 trong thư mục dự án](../datasheets/esp32/ESP32-P4_datasheet_v0.7.pdf).
- **SP3485** — [MaxLinear, SP3485 Rev. 2.0.2](https://www.maxlinear.com/ds/sp3485.pdf), tr. 2 và 4. Chân 3 DE tích cực mức cao. Khi IC hoạt động trong điều kiện quy định, mức thấp tối đa ở DE là 0,8 V. Chân 2 /RE tích cực mức thấp.
- **Kit** — [Sơ đồ Waveshare ESP32-P4-NANO](https://files.waveshare.com/wiki/ESP32-P4-NANO/ESP32-P4-NANO-schematic.pdf), [bảng chân](pinmap.md), [netlist KiCad](../../fab/devkit/Door_face_terminal.xml) và [yêu cầu kiểm thử](yeu-cau-kiem-thu.md).

Giữ mã cũ để tra lịch sử. **Khớp** chỉ xác nhận những gì đọc được từ thiết kế. **Trên kit** chỉ phần do Waveshare thiết kế. **Cần đo** và **Chờ firmware** là việc còn mở. Chạy `python3 tests/check_devkit.py` để kiểm phần tĩnh của 15 mục. [Nhóm 6 trong yêu cầu kiểm thử](yeu-cau-kiem-thu.md#6-esp32-p4) ghi rõ phạm vi của từng phép kiểm. Mười mục còn lại cần kiểm trên kit, trên firmware hoặc khi lắp ráp. Kết quả tĩnh không thay thế phép đo.

## Nguồn và reset

| Mã | Hướng dẫn P4 | Đối chiếu với thiết kế | Nguồn |
|---|---|---|---|
| PWR-01 | Nếu dùng một nguồn, Espressif khuyên dùng 3,3 V. Chip cùng flash và PSRAM cần nguồn cấp tối thiểu 380 mA. Tính thêm ngoại vi. | **Cần đo.** MP1658 trên kit tạo 3,3 V cho chip. Không lấy 380 mA làm dòng đầu vào 5 V của kit hoặc tải của U3 trên bo ngoài. | SCH, Power Supply |
| PWR-02 | Khuyến nghị tụ 10 µF tại mỗi đầu vào nguồn của thiết kế chip. | **Cần đo.** J4 là đầu vào 12 V của hệ thống. D4 và C26 1 µF nằm trước U7, C3 10 µF nằm sau U7. Không tính C3 như tụ đặt ngay tại J4. Đo xung cắm nóng và nhiễu trước, sau U7. Thử cáp xuyên tường 1 m, hai lõi nguồn đồng 22 AWG và một đôi xoắn RS-485 120 Ω. Kiểm CT-07 và CT-08 ngay tại J4 khi có tải. | SCH, Power Supply |
| PWR-03 | Chọn tụ theo từng miền nguồn. Ví dụ, đặt 0,1 µF gần mỗi chân VDD_HP và 10 µF ở nguồn chính của miền này. | **Trên kit.** Các tụ lọc ở U3 và màn không thay thế tụ sát chip P4. | SCH, Digital Power Supply |
| PWR-04 | Giới hạn trên của điện áp đầu vào mức cao là VDD của miền GPIO tương ứng cộng 0,3 V. | **Khớp một phần.** GT-05 kiểm đường kéo lên trên bo. Cần đo khi chỉ cấp USB và khi một bên mất nguồn. Kiểm cả trở kéo trên màn và module J5. | DS, DC Characteristics, tr. 89 |
| EN-01 | Không để CHIP_PU thả nổi. Giữ đường reset ngắn. | **Trên kit.** CHIP_PU không ra J10/J12. GPIO54 điều khiển ESP32-C6, không phải reset của P4. | SCH, Power-up and Reset Timing |
| EN-02 | Chờ nguồn ổn định ít nhất 50 µs trước khi đưa CHIP_PU lên cao. Khi reset, giữ thấp ít nhất 1 ms. RC 10 kΩ và 1 µF là giá trị tham khảo. | **Cần đo.** Kiểm hai khoảng thời gian tại kit. TT-03 chỉ so thời gian lên áp của tamper với mạch RC. | SCH, Power-up and Reset Timing |
| EN-03 | Nếu nguồn lên chậm, chập chờn hoặc bật tắt liên tục, cân nhắc IC reset hay watchdog, ngưỡng tham khảo khoảng 3,0 V. | **Cần đo.** Thử chuyển nguồn dự phòng và bật lại nhanh. Ngưỡng này áp dụng cho nguồn của chip, không dùng làm ngưỡng cắt J4. | SCH, Power-up and Reset Timing |

## Khởi động và GPIO

| Mã | Hướng dẫn P4 | Đối chiếu với thiết kế | Nguồn |
|---|---|---|---|
| BOOT-01 | GPIO34–38 là các chân lấy mẫu cấu hình khi reset. GPIO34 liên quan đến JTAG, GPIO35–38 chọn chế độ khởi động. Giữ cấu hình ít nhất 3 ms sau khi CHIP_PU lên cao. | **Khớp.** GPIO34/35 không ra hai đầu cáp. J10.26, J10.8 và J10.10 tương ứng GPIO36, 37, 38 đều để trống theo BC-03. | SCH, Strapping Pins và DS, Boot Configurations |
| BOOT-02 | GPIO35 ở mức cao để khởi động từ flash. Dự phòng trở kéo lên và tránh tụ lớn tại chân này. | **Trên kit.** GPIO0 ở J12.6 không quyết định chế độ boot của P4. | SCH, Strapping Pins |
| IO-01 | PSRAM tích hợp trong vỏ chip, không đưa chân ra ngoài. Flash ngoài có nhóm chân riêng. | **Khớp.** GPIO32/33 dùng cho LCD_CS và LCD_SDA_R. Không áp dụng giới hạn GPIO33–37 của S3 dùng PSRAM octal. | SCH, Flash and PSRAM |
| IO-02 | Dự án yêu cầu bộ phát RS-485 tắt khi bật nguồn, reset và nạp firmware. DE tích cực mức cao. GPIO53 không có kéo xuống mặc định được ghi trong bảng IO MUX. | **Cần đo.** R10 10 kΩ kéo RS485_DE xuống GND. Đo J12.14 và U6.2/3 khi bật, reset và nạp firmware. GPIO53 còn điều khiển loa trên kit. | SCH, GPIO và sơ đồ kit. SP3485 Rev. 2.0.2, tr. 2 và 4 |
| IO-03 | GPIO39–48 thuộc VDD_IO_5. Mức logic phụ thuộc nguồn thực của miền này. | **Khớp.** Kit dùng LDO_VO4 cho miền này. Bo ngoài để trống các chân đó và J12.2 theo BC-03. | SCH, GPIO, SDIO và sơ đồ kit |
| IO-04 | Với chân trở kháng cao, chọn kéo lên hoặc xuống phù hợp để tránh thả nổi. | **Chờ firmware.** Đối chiếu thiết bị đang nối trên kit trước khi bật trở kéo nội. Chân trống ở đầu cáp vẫn có thể nối ngoại vi trên kit. | SCH, GPIO |

## Tamper và ADC

| Mã | Hướng dẫn P4 | Đối chiếu với thiết kế | Nguồn |
|---|---|---|---|
| ADC-01 | Đặt tụ 0,1 µF từ chân ADC xuống GND, sát chân đo. | **Khớp một phần.** C21 100 nF nằm trên TAMPER ở bo ngoài, cách GPIO20 qua cáp J10. Đo nhiễu khi màn và camera cùng chạy. | SCH, ADC |
| ADC-02 | GPIO20 tương ứng ADC1 kênh 4. | **Khớp.** TAMPER tới J10.13. Cấu hình ADC1 kênh 4, hiệu chuẩn và đọc lặp để chống dội. | SCH, ADC và bảng chân kit |
| ADC-03 | Với ATTEN2, dải hiệu chuẩn 0–1,9 V, sai số ±12 mV theo điều kiện đo của hãng. | **Cần đo.** Dùng ngưỡng dự án 0,72 / 1,00 / 1,40 V. Khi cả hai công tắc nhả, khoảng 3,3 V vượt dải đo, chỉ phân loại trên ngưỡng cuối. Khoảng tránh 1,4–2,0 V của TT-01 là tiêu chí dự án, không phải yêu cầu khởi động của P4. | DS, ADC Characteristics, tr. 90 |

## UART, SPI và USB

| Mã | Hướng dẫn P4 | Đối chiếu với thiết kế | Nguồn |
|---|---|---|---|
| UART-01 | UART0 thường dành cho nạp và ghi log, TX ở GPIO37 và RX ở GPIO38. | **Khớp.** Bo ngoài để trống hai chân này. Hướng dẫn P4 không quy định trở 499 Ω cho TX trong mục UART. | SCH, UART |
| UART-02 | Espressif khuyên dùng UART1–4 cho giao tiếp ứng dụng. | **Chờ firmware.** Gán TX GPIO2, RX GPIO3, DE GPIO53. J12.11 đi thẳng tới U6.4. Chỉ cân nhắc thêm trở TX nếu phép đo cho thấy cần giảm rung hoặc nhiễu. | SCH, UART |
| SPI-01 | Để giảm nhiễu, đặt trở nối tiếp hoặc hạt ferrite và tụ xuống GND trên đường xung, gần chip hoặc module. Nếu đủ chỗ, dự phòng tương tự trên các đường SPI khác. | **Khớp một phần.** R19 33 Ω nằm giữa J10.21 và J3.7, sau cáp từ kit. Chưa có tụ xuống GND trên đường xung. R20 33 Ω và R21 33 Ω lần lượt ở đường dữ liệu và D/C. | SCH, SPI |
| USB-01 | Đi D+/D− song song, cùng chiều dài, trở kháng vi sai 90 Ω ±10%. | **Trên kit.** Bo ngoài không đi dây USB. Không áp dụng thông số này cho cáp SPI màn hình. | PCB, USB |
| USB-02 | USB Serial/JTAG mặc định dùng GPIO24/25. USB OTG Full-Speed mặc định dùng GPIO26/27. | **Chờ firmware.** Giữ GPIO24/25 cho USB Serial/JTAG. Không bật USB OTG Full-Speed trên GPIO26/27 khi hai chân này đang làm xung và D/C của màn. | SCH, USB |

## PCB và firmware

| Mã | Phạm vi hướng dẫn | Đối chiếu với thiết kế | Nguồn |
|---|---|---|---|
| PCB-01 | Espressif hướng dẫn dùng tối thiểu bốn lớp cho bo đặt trực tiếp P4, với mặt phẳng GND liên tục ở lớp 2. | **Trên kit.** Bo ngoài hai lớp không đặt chip P4. Cần kiểm riêng đường hồi dòng GND của SPI qua hai đầu nối và cáp. | PCB, bố trí lớp |
| PCB-02 | Xem xét nhiễu từ tín hiệu tốc độ cao nếu có module vô tuyến. | **Trên kit.** ESP32-C6 nằm trên kit. Camera nối thẳng CSI trên kit. Đánh giá nhiễu khi lắp trong vỏ nếu dùng vô tuyến. | SCH, MIPI và PCB, bố trí lớp |
| PCB-03 | Vùng trống quanh anten phụ thuộc thiết kế anten và module thực tế. | **Theo cấu hình.** Không dùng mốc 15 mm của tài liệu S3 làm tiêu chí P4. Nếu bật C6, cần kiểm theo tài liệu của module và vị trí lắp kit. | Phạm vi dự án và sơ đồ kit |
| FW-01 | Dự án chọn tắt Wi-Fi trên kit khi không dùng. | **Chờ firmware.** Điều khiển GPIO54 trên kit để giữ C6 ở trạng thái tắt, xác minh khi reset và sau khởi động. J12.13 vẫn để trống. | Sơ đồ kit và bảng chân dự án |
