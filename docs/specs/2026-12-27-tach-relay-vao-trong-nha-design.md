# Khoá cửa bằng khuôn mặt và PIN: đặc tả hệ thống hai board

Ngày 27/12/2026. Trạng thái: đã duyệt ngày 27/12/2026. Phần đăng ký người dùng thêm và duyệt ngày 28/12/2026. Phần chỉ tiêu kỹ thuật thêm ngày 29/12/2026, các mức nhiệt và dòng còn phải đo trên board thật. Ngày 30/12/2026 đổi board ngoài sang kit ESP32-P4-NANO, camera `OV5647` và nguồn `LMR33630`, theo các quyết định đã chốt ngày 29 và 30/12/2026.

Khoá cửa chuyển sang hai board nối nhau bằng cáp 4 sợi. **Board ngoài** (kit ESP32-P4-NANO) giữ camera, màn hình và hai công tắc tamper. **Board trong** (kit ESP32-S3) giữ relay, danh sách PIN, quyền quyết định mở cửa và nhật ký ra vào. Lý do: ai cạy hộp ngoài cửa cũng không còn chạm được vào dây khoá, và lệnh mở phải qua xác thực. Cửa chỉ mở khi đúng cả khuôn mặt lẫn PIN. Camera là `OV5647` tiêu cự 3,6 mm, thấy trọn mặt khi đứng cách từ khoảng 54 cm; độ nét ở khoảng cách này chưa thử. Khi mất điện, bộ lưu điện nuôi hệ thống chạy tiếp. Khi hết pin, chốt vẫn khoá: bên ngoài mở bằng chìa, bên trong gạt tay là ra. Chủ nhà xem trạng thái và nhật ký qua cổng mạng dây trong nhà, không dùng Wi-Fi. Người mới đăng ký khuôn mặt trước webcam của laptop trong nhà, không phải ra cửa. Bản đầu tiên làm cho đồ án tốt nghiệp, nên phần trong nhà ghép từ kit có sẵn. Không còn điểm nào chờ duyệt.

![Hộp ngoài nhìn từ trước, mở nắp 40° thấy cáp màn, bỏ nắp và màn nhìn thẳng vào thấy cả hai cáp](hinh/vo-hop.jpg)

*Hình 1. Hộp ngoài: mặt trước, mở nắp 40°, và bỏ nắp để thấy cáp màn (trắng) cùng cáp camera (cam). Cả hai cáp vẽ đúng chiều dài. Đây là hộp ngày 29/12/2026, dựng cho kit ESP32-S3-CAM; hộp cho ESP32-P4-NANO chưa vẽ. Màn hình và linh kiện là khối mô phỏng.*

## Mục tiêu

- Chập, cắt hoặc nghe lén dây ngoài cửa phải không mở được khoá.
- Board trong phải báo động trong 500 ms khi có tamper và trong 2,5 giây khi mất liên lạc.
- Người ở trong phải ra được bằng cần gạt tay, kể cả khi mất điện hoặc firmware treo.
- Mất điện không được làm cửa tự mở. Người ở ngoài phải mở được bằng chìa.
- Bộ lưu điện phải nuôi hệ thống ít nhất 2 giờ khi màn hình luôn bật.
- Mọi lần cửa mở phải có trong nhật ký, kể cả mở bằng chìa hoặc cần gạt.
- Không trang web nào mở được cửa. Trang giám sát chỉ để xem, hệ thống quản trị chỉ sửa danh sách người dùng.
- PCB ngoài phải giữ viền 60 × 80 mm, ba lỗ vít H1 đến H3 và vị trí J3 đến J7.

## Ngoài phạm vi

- Hình dạng tấm gá tường và phần in lại vỏ. Phần này có đặc tả riêng, trừ các ràng buộc ở mục [Ảnh hưởng tới vỏ hộp](#vo-hop).
- Truy cập từ Internet, ứng dụng điện thoại, gửi thông báo ra ngoài.
- Lưu ảnh hoặc video người ra vào.
- Tự ghép pin lithium. Bộ lưu điện là loại bán sẵn, có mạch bảo vệ pin.
- Nhận biết ai dùng chìa hoặc cần gạt. Nhật ký chỉ ghi được giờ cửa mở.
- Thuật toán nhận diện khuôn mặt và chống giả bằng ảnh.
- Đấu nối với hệ thống báo cháy.

## Bản đồ án

| Phần | Bản đồ án | Bản lắp thật sau này |
|---|---|---|
| Board ngoài | PCB tự thiết kế, 2 lớp, theo đủ đặc tả này | Như bản đồ án |
| Phần trong nhà | Bo Waveshare ESP32-S3-Relay-6CH (có sẵn relay, RS-485, hạ áp), module `W5500`, `DS3231`, và cảm biến từ gắn cửa | PCB riêng theo mục Board trong |
| Cáp nối | 1 m, bốn lõi | 1 m qua tường |
| EMI | Theo quy tắc layout, không thuê phòng thử | Đo ở phòng thử |
| Secure Boot, Flash Encryption | Không bật | Bật |

Đồ mua sẵn phải đạt các điều kiện sau:

- Bo Relay-6CH nhận 7–36 V, relay 10 A kích mức cao, mỗi kênh có 100 kΩ kéo xuống. Khoá dùng relay CH1. Không dùng CH5, CH6 vì nối vào chân strapping GPIO45, 46.
- RS-485 trên bo tự chuyển chiều, không có chân `DE`. Để hở cầu nối 120 Ω, vì cắm vào thì mức lúc rảnh chỉ còn khoảng 0,06 V. Hộp ngoài đợi ít nhất 200 µs rồi mới trả lời.
- Nối bo Relay-6CH với `W5500`, `DS3231`, cảm biến cửa, nút, LED và báo mất điện qua một PCB chuyển đổi có đầu JST XH, hai module cắm thẳng lên đó. Không kịp thì dùng cáp bấm sẵn và bo Pico-RTC-DS3231. Không dùng dây dupont rời trong bản lắp.
- Module `DS3231` chạy 3,3 V, dùng pin `CR2032`. Nếu module có mạch sạc pin thì phải ngắt mạch đó, vì `CR2032` không sạc được.
- Dây SPI từ bo tới module `W5500` dài tối đa 10 cm.
- Cầu chì tổng 3 A, và cầu chì 1 A riêng cho nhánh 12 V ra cáp.

## Kiến trúc

![Mặt bằng cửa nhìn từ trên xuống: hộp ngoài gắn ở tường phía ngoài, board trong, bộ lưu điện và máy tính ở phía trong, khoá gắn trên cánh cửa](hinh/vi-tri-lap.svg)

*Hình 2. Vị trí lắp, nhìn từ trên xuống, không theo tỉ lệ. Chỉ cáp 4 sợi đi ra ngoài. Đoạn dây khoá qua bản lề phải dùng dây mềm và để chùng.*

**Hình 3**

```plantuml
@startuml
' uml: component
left to right direction
node "Ngoài cửa" as OUT {
  component "Màn hình, camera" as UI
  component "Board ngoài ESP32-P4" as S3
  component "Hai công tắc tamper" as TAMPER
  component "Ổ chìa" as KEY
}
node "Trong nhà" as INN {
  component "Board trong ESP32-S3" as C3
  component "Cảm biến cửa" as DOOR
  component "Cổng mạng dây W5500" as ETH
  component "Relay" as RELAY
  component "Khoá điện" as LOCK
  component "Cần gạt tay" as LEVER
  component "Bộ lưu điện 12 V" as UPS
}
S3 ..> UI
S3 ..> TAMPER
S3 ..> C3 : RS-485 mã hoá
C3 ..> RELAY
RELAY ..> LOCK
KEY ..> LOCK
LEVER ..> LOCK
C3 ..> UPS
C3 ..> DOOR
C3 ..> ETH
@enduml
```

Board ngoài chỉ gửi yêu cầu. Board trong kiểm tra rồi mới đóng relay. Nguồn 12 V cũng đi từ trong ra. Chìa và cần gạt tác động thẳng vào chốt, không qua điện.

### Cáp nối

| Sợi | Tín hiệu | Ghi chú |
|---|---|---|
| 1 | +12 V | Đi qua PTC (cầu chì tự phục hồi) ở board trong |
| 2 | GND | Đi cặp với +12 V |
| 3 | RS-485 A | Cặp xoắn với B |
| 4 | RS-485 B | Cặp xoắn với A |

Hai hộp lắp hai phía tường, nối bằng cáp bốn lõi dài khoảng 1 m tính cả phần dây chừa để thao tác. Đầu ngoài lắp phích bốn cực của J4. Đầu trong nhà ở bản đồ án nối thẳng: lõi 1 vào cầu chì 1 A, lõi 2 vào cút GND, lõi 3 và 4 vào cọc A+ và B−. Hai lõi nguồn đồng 22 AWG đi vào chân 1 (+12 V, cam) và 2 (GND, trắng cam). Đôi xoắn RS-485 120 Ω dùng chân 3 (A, xanh dương) và 4 (B, trắng xanh dương). Màu dây chỉ để minh hoạ. Ngắt điện, kiểm thông mạch theo số chân và kiểm tra cực tính trước khi cắm vào hộp.

Giả định mỗi lõi nguồn 0,053 Ω/m. Cả vòng là 0,106 Ω, sụt 53 mV ở 0,5 A. Mô hình còn tính 0,1 Ω của nguồn, chưa tính PTC và tiếp điểm. Kiểm tra điện áp tại J4 khi khoá đóng và khi kit khởi động. Nguồn 12 V dự kiến ít nhất 3 A cho cả hai board, khoá tối đa 1 A và bộ sạc. Phải kiểm tra lại dự toán của kit cũ, cả PTC 1,1 A và bộ lưu điện.

## Board ngoài

Mạch nằm trong `devkit/Door_face_terminal`, vẽ xong ngày 30/12/2026, chưa đặt hàng. Số chân từng net ở [bảng chân](../ky-thuat/pinmap.md), trị số từng linh kiện ở [yêu cầu kiểm thử](../ky-thuat/yeu-cau-kiem-thu.md). Khi hai bên khác nhau thì theo hai tài liệu đó.

Bo kit ESP32-P4-NANO gắn trên trụ đỡ trong vỏ hộp, không cắm thẳng lên PCB. Hai cáp dẹt 2×13 nối thẳng chân 1–26: `J10` sang `P1`, `J12` sang `P2`. PCB này không có relay, không có net nào nối tới khoá và không có đường camera.

### Các khối trên PCB

| Khối | Linh kiện | Yêu cầu |
|---|---|---|
| Đầu nối cáp ra trong nhà, `J4` | Cầu đấu rút 4 chân, bước 3,81 mm | Thứ tự 12 V, GND, RS-485 A, RS-485 B |
| Bảo vệ 12 V | TVS `SMBJ15CA` (`D4`), IC `TPS26600` (`U7`) | Đấu ngược cực không làm hỏng board. MODE để hở, U7 ngắt khi quá tải kéo dài rồi tự thử lại |
| Hạ áp 12 V xuống 5,1 V | `LMR33630ADDAR` (`U5`) | Giới hạn tải theo điện áp thực tại J4 và dòng qua U7, xem CT-05 và CT-07 |
| Nguồn 3,3 V | `AMS1117-3.3` (`U3`) | Nuôi màn, RS-485, tamper và đầu cắm `J5`. Kit tự tạo 3,3 V riêng |
| Cấp nguồn cho kit | Diode lý tưởng `LM66200DRLR` (`U8`) từ `+5V` sang `KIT_5V` | Cắm USB vào kit không đẩy dòng ngược về `+5V` |
| RS-485 | `SP3485` (`U6`), TVS `SM712`, trở cuối 120 Ω nối tiếp tụ 1 nF, cầu chì tự phục hồi `F1`, `F2` | `DE` và `/RE` nối chung, kéo xuống 10k để không phát lúc khởi động |
| Màn hình, `J3` | Đầu cáp dẹt 14 chân 0,5 mm `XF2M-1415-1A` | Chỉ cấp 3,3 V |
| Cảm biến thêm, `J5` | JST PH 4 chân, I²C của kit | Chỉ cắm module 3,3 V |
| Tamper, `J6` và `J7` | Hai đầu cắm 2 chân | `J6` là công tắc phía tường, `J7` là công tắc trên nắp |

Màn `MSP4031` 4.0 inch nhận hình qua SPI, cảm ứng qua I²C. Màn phải dùng 3,3 V, vì điện trở trên màn kéo I²C lên đúng điện áp nguồn: cấp 5 V thì chân kit chịu khoảng 3,8 V, vượt mức 3,6 V. Trước khi cấp điện, phải đo thông mạch chân 1 và chân 2 giữa `J3` và màn.

### Chân của kit

| Chức năng | GPIO |
|---|---|
| RS-485 `TX`, `RX`, `DE` | 2, 3, 53 |
| Màn: `SCL`, `SDA`, `DC`, `CS`, `RES`, đèn nền | 26, 33, 27, 32, 21, 5 |
| Cảm ứng: `SDA`, `SCL`, ngắt | 22, 23, 4 |
| Cảm biến thêm: `SDA`, `SCL` | 7, 8 |
| Tamper, đọc bằng ADC | 20 |

Không nối tín hiệu vào các chân sau:

- GPIO39–48 lấy điện từ `LDO_VO4`, điện áp do phần mềm chỉnh. Đưa 3,3 V vào có thể quá áp.
- GPIO6 và GPIO54 nối sang chip ESP32-C6 trên kit. Firmware giữ GPIO54 ở mức thấp để tắt Wi-Fi.
- GPIO34–38 là chân strapping.

Cáp dẹt cắm ngược ở phía kit có thể đưa 5 V vào GPIO và làm hỏng chip, vì hàng chân trên kit không có rãnh chống ngược. Hộp phải có khung chặn việc này, và phải đo thông mạch hai cáp trước lần cấp điện đầu tiên.

### Mạch tamper

Hai công tắc `D2F-01L` dùng chung một chân ADC. `R3` 560 Ω kéo lên 3,3 V, `J6` qua 300 Ω và `J7` qua 200 Ω xuống GND.

| Trạng thái | Điện áp tính toán |
|---|---|
| Cả hai đang nhấn, bình thường | 0,58 V |
| Chỉ `J7` nhấn, tức là hộp rời tường | 0,87 V |
| Chỉ `J6` nhấn, tức là nắp mở | 1,15 V |
| Cả hai nhả, đứt dây hoặc tuột đầu cắm | 3,3 V |

- Ngưỡng đề xuất là 0,72, 1,00 và 1,40 V. Mô phỏng 2.000 board ngẫu nhiên không có lần đọc sai, còn dư ít nhất 76 mV. Chưa đo trên board thật.
- Mỗi công tắc nhận ít nhất 1,85 mA. Omron yêu cầu 1 mA ở 5 V, chưa ghi mức cho 3,3 V, nên phải thử với công tắc thật.
- Firmware đọc mỗi 20 ms và phải thấy 3 lần giống nhau mới đổi trạng thái.

## Camera

Camera là loại dùng cảm biến `OV5647`, ống kính 3,6 mm lấy nét cố định, bo 25 × 24 mm. Cáp 15 chân cắm thẳng vào cổng CSI của kit, không đi qua PCB ngoài. Người dùng chốt ngày 29/12/2026, thay cho `OV5640`.

Không dùng camera của bộ KIT-A: Waveshare ghi ống kính 6 mm, góc chéo 43°, nên muốn thấy trọn mặt phải đứng cách khoảng 0,9 m.

### Tầm nhìn

Số dưới đây tính cho ảnh dọc, dùng hết cảm biến 3,63 × 2,72 mm: góc 53,5° theo chiều cao và 41,4° theo chiều ngang. Mặt mẫu rộng 170 mm, cao 240 mm. Nếu chế độ chụp cắt bớt cảm biến thì vùng nhìn thấy nhỏ hơn, nên phải đo bằng hình thật.

| Đứng cách | Vùng nhìn thấy, rộng × cao | Mặt chiếm bề ngang | Tâm mặt được lệch lên hoặc xuống |
|---:|---:|---:|---:|
| 40 cm | 302 × 403 mm | 56% | 82 mm |
| 50 cm | 378 × 504 mm | 45% | 132 mm |
| 54 cm | 408 × 544 mm | 42% | 152 mm |
| 65 cm | 491 × 655 mm | 35% | 208 mm |
| 70 cm | 529 × 706 mm | 32% | 233 mm |

Đứng từ 54 cm trở ra thì mặt lọt trọn khung khi tâm mặt cao từ 1,40 m đến 1,70 m, với ống kính ở 1,55 m.

### Còn phải thử

- Độ nét ở 50–70 cm. Ống kính lấy nét cố định, nên nếu mờ thì phải vặn lại ống kính hoặc đổi camera trước khi in nắp.
- Kích thước bo, vị trí lỗ và chiều tiếp điểm của cáp, đo trên hàng thật.
- Tốc độ hình và nhận diện khi màn cùng chạy. Driver dự kiến là `esp_video` với chế độ 800 × 640.

Khi màn hình nghỉ, firmware phải dừng luồng camera để giảm nhiệt và nhiễu.

## Board trong

Bản đồ án dùng bo làm sẵn, chân ở mục [Chân trên bo Relay-6CH](#chân-trên-bo-relay-6ch). Các khối và bảng gán chân dưới đây dành cho PCB riêng của bản lắp thật. PCB riêng cho bản lắp thật nằm ở `../esp32s3-door-indoor/`, phần module, USB-C, `RESET` và `BOOT` lấy theo mạch cũ trong lịch sử git (`d9c8edb`). Board 2 lớp, tối đa 80 × 100 mm.

| Khối | Yêu cầu |
|---|---|
| Nguồn vào 12 V | Cầu đấu vít, cầu chì tổng, chống ngược cực, TVS |
| Nhánh 12 V ra cáp | PTC 1,1 A riêng, để chập ngoài cửa không làm tắt board trong |
| Nguồn 5 V và 3,3 V | `AP63205WU-7`, rồi LDO 3,3 V. Schottky từ `VBUS` sang đường 5 V, để cắm USB không đẩy dòng ngược vào máy tính |
| Relay | `SRD-05VDC-SL-C`, MOSFET `AO3400A`, diode ngược, LED. Cổng MOSFET kéo xuống 10k |
| Cầu đấu khoá | COM, NO, NC. Đường đồng 1,5 mm, chỉ dùng 12 V DC, chịu 2 A |
| Báo mất điện | Chia áp 33 kΩ và 10 kΩ từ 12 V **trước** bộ lưu điện, thêm tụ 100 nF |
| RS-485 | Như board ngoài, thêm hai trở phân cực 390 Ω để đường truyền có mức xác định khi rảnh |
| Báo hiệu | Còi 5 V và một LED nằm trong nút xác nhận: sáng đều khi bình thường, nháy chậm khi chạy pin, nháy nhanh khi báo động |
| Cảm biến cửa | Công tắc từ, cửa đóng thì tiếp điểm đóng. Kéo lên 10k, thêm tụ 100 nF |
| Đồng hồ | `DS3231` có pin `CR2032`, giữ giờ khi hết điện |
| Mạng dây | `W5500` và đầu RJ45 có biến áp cách ly |
| Nút xác nhận | Một nút nhấn nhả 16 mm có LED xanh lá bên trong, dùng để tắt báo động, vào chế độ bảo trì và xác nhận đăng ký. Chân nút và chân LED tách riêng; LED nối tiếp trở 220 Ω |

![Sơ đồ đấu nối bo Relay-6CH trong nhà với các module và số GPIO](hinh/dau-noi-trong-nha.svg)

*Hình 4. Đấu nối phần trong nhà ở bản đồ án.*

### Gán chân board trong

| GPIO | Chức năng |
|---|---|
| 1 | Cảm biến cửa, mức thấp là cửa đóng |
| 2 | Reset `W5500` |
| 4 | `RS485_TX` |
| 5 | `RS485_RX` |
| 6 | `RS485_DE`, kéo xuống 10k |
| 7 | LED |
| 8, 9 | I²C SDA, SCL của `DS3231` |
| 10, 11, 12, 13 | SPI CS, MOSI, SCLK, MISO của `W5500` |
| 14 | Ngắt của `W5500` |
| 15 | Còi |
| 16 | Nút xác nhận |
| 17 | Báo mất điện, mức thấp là đang chạy pin |
| 19, 20 | USB D−, D+ |
| 21 | Relay, kéo xuống 10k |
| 43, 44 | UART0, để xem log |

GPIO0, 3, 45 và 46 là chân strapping nên không gắn tải. GPIO35, 36, 37 để trống vì PSRAM octal dùng. Theo datasheet ESP32-S3 v2.2, GPIO21 không nằm trong danh sách chân có xung nhiễu khi bật nguồn, nên hợp với relay. Bảng này phải nằm trong `docs/pinmap.md` của dự án mới trước khi vẽ.

### Chân trên bo Relay-6CH

| GPIO | Chức năng ở bản đồ án |
|---|---|
| 1 | Relay CH1, khoá |
| 4, 5 | I²C SDA, SCL của `DS3231` |
| 7 | LED |
| 8 | Cảm biến cửa, mức thấp là cửa đóng, kéo lên trong chip |
| 9 | Báo mất điện, mức thấp là đang chạy pin |
| 10, 11, 12, 13 | SPI CS, MOSI, SCLK, MISO của `W5500` |
| 14, 15 | Ngắt và reset của `W5500` |
| 16 | Nút xác nhận |
| 17, 18 | RS-485 TX, RX, có sẵn trên bo |
| 21 | Còi, có sẵn trên bo, loại thụ động nên phải phát xung |

Theo [sơ đồ mạch của hãng](https://files.waveshare.com/wiki/ESP32-S3-Relay-6CH/ESP32-S3-Relay-6CH.pdf), chưa thử trên bo thật. GPIO2, 41, 42, 45 và 46 đã nối vào năm relay còn lại nên để trống.

### Khoá

Dùng chốt điện từ 12 V loại thường khoá: lò xo giữ chốt ở vị trí khoá, có điện thì chốt mới thụt vào. Khoá phải có ổ chìa ở mặt ngoài và cần gạt ở mặt trong.

| Cách mở | Từ phía nào | Cần điện |
|---|---|---|
| Khuôn mặt và PIN | Ngoài | Có |
| Chìa | Ngoài | Không |
| Cần gạt tay | Trong | Không |

- Khoá lấy tối đa 1 A ở 12 V. Đấu 12 V qua COM và NO, chân NC để trống. Mất nguồn hoặc treo firmware thì relay nhả và cửa vẫn khoá.
- Cuộn dây nóng nhanh nếu giữ điện lâu. Firmware phải tự ngắt relay sau tối đa 5 giây và dùng watchdog để ngắt khi bị treo.
- Diode dập xung phải lắp ngay tại khoá.
- Cần gạt phải mở được bằng một động tác, không cần chìa, để thoát nhanh khi có sự cố.
- Ổ chìa là điểm yếu cơ khí nằm ngoài sự bảo vệ của mạch. Bản lắp thật phải chọn ổ khoá chống cạy.

## Mất điện

Bộ lưu điện mini 12 V bán sẵn đặt giữa nguồn 12 V và board trong. Nó nuôi cả hai board và khoá.

![Đường nguồn từ điện lưới qua bộ lưu điện tới board trong, khoá và hộp ngoài](hinh/duong-nguon.svg)

*Hình 5. Đường nguồn. Công suất là ước tính, chưa đo.*

| Tình huống | Hệ thống phải làm |
|---|---|
| Mất điện lưới | Chuyển sang pin mà không board nào khởi động lại. Còi kêu ngắn một lần, LED nháy chậm |
| Đang chạy pin | Khuôn mặt, PIN, tamper và báo động vẫn hoạt động. Camera và màn hình tắt sau 10 giây không chạm, chạm vào thì bật lại |
| Hết pin | Relay nhả, cửa vẫn khoá. Ngoài dùng chìa, trong dùng cần gạt |
| Có điện lại | Tự về bình thường. Cờ báo động và số lần sai PIN vẫn còn |

Bộ lưu điện phải có ngõ ra ổn định 12 V, chịu ít nhất 2 A (hai board và khoá lấy tối đa khoảng 1,7 A), pin từ 27 Wh và mạch bảo vệ pin. Số 1,7 A tính với kit cũ. Nếu board ngoài lấy tới 0,95 A thì tổng lên khoảng 2,2 A, vượt mức 2 A, nên phải đo dòng thật rồi mới chọn bộ lưu điện.

Khi màn hình và camera luôn bật, hai board lấy khoảng 8 W. Pin 27 Wh với hiệu suất 90% nuôi được khoảng 3 giờ. Đây là số tính toán, chưa đo.

Mạch chia áp cho 2,8 V khi có điện, cao hơn ngưỡng mức cao 2,5 V của ESP32-S3. Firmware phải thấy mức thấp liên tục 500 ms mới coi là mất điện.

## Giám sát và nhật ký

### Ghi những gì

| Sự kiện | Nội dung ghi |
|---|---|
| Mở bằng khuôn mặt và PIN | Giờ, tên người |
| PIN sai, khoá PIN 5 phút | Giờ, người có khuôn mặt khớp |
| Khuôn mặt lạ | Giờ, tối đa một lần mỗi 10 giây |
| Cửa mở, cửa đóng | Giờ |
| Mở bằng chìa hoặc cần gạt | Giờ. Không biết là ai, không phân biệt được hai cách |
| Cửa để mở quá 60 giây | Giờ, còi kêu ngắn |
| Tamper, mất liên lạc, tắt báo động | Giờ |
| Mất điện, có điện lại | Giờ |
| Thêm người, xoá người, đổi khuôn mặt, đổi PIN, đăng ký bị từ chối, đổi giờ, đăng nhập sai | Giờ |

Cửa mở mà không có lệnh mở trong 10 giây trước đó thì ghi là mở bằng chìa hoặc cần gạt. Việc này không gây báo động, vì đó là cách ra vào hợp lệ. Dây cảm biến bị đứt sẽ hiện là cửa đang mở.

### Lưu ở đâu

- Nhật ký nằm trong flash của board trong, phân vùng riêng 512 KB. Mỗi bản ghi 32 byte, giữ được khoảng 16.000 sự kiện gần nhất. Khi đầy thì xoá phần cũ nhất.
- Mỗi bản ghi có số thứ tự tăng dần và CRC32. Bản ghi hỏng do mất điện giữa chừng phải bị bỏ qua, không làm hỏng các bản ghi khác.
- Giờ lấy từ `DS3231`. Nếu đồng hồ chưa được đặt hoặc hết pin, bản ghi phải mang dấu "giờ chưa chắc".
- Ghi nhật ký lỗi không được chặn việc mở cửa. Trang giám sát phải hiện cảnh báo.

### Xem ở đâu

Cắm dây mạng từ board trong vào router hoặc thẳng vào máy tính, rồi mở trang giám sát bằng trình duyệt. Trang có:

- Trạng thái hiện tại: cửa đóng hay mở, điện lưới hay pin, liên lạc với board ngoài, tamper, trạng thái hệ thống.
- Nhật ký, lọc theo ngày và theo người, tải về file CSV.
- Đặt giờ theo máy tính đang xem.

![Phác thảo trang giám sát: trạng thái ở trên, nhật ký ra vào ở dưới](hinh/trang-giam-sat.svg)

*Hình 6. Phác thảo bố cục trang giám sát. Địa chỉ, tên và giờ trong hình là ví dụ.*

### Bảo mật của trang giám sát

- Cổng mạng chỉ có ở board trong nhà. Cáp ra ngoài cửa không mang Ethernet.
- Trang **không có lệnh mở cửa** và không xem hay sửa được PIN. PIN đặt từ hệ thống quản trị và phải có người nhấn nút trong nhà, xem mục Đăng ký người dùng.
- Dùng HTTPS với chứng chỉ tự tạo khi ghép cặp. Trình duyệt sẽ cảnh báo ở lần đầu, người dùng phải đối chiếu mã chứng chỉ in ra qua USB.
- Có mật khẩu quản trị ít nhất 10 ký tự, đặt qua USB, chỉ lưu dạng băm có muối. Không có mật khẩu mặc định. Sai 5 lần thì khoá đăng nhập 5 phút. Phiên hết hạn sau 15 phút không dùng.
- Không được mở cổng router ra Internet.
- Mạng bị đứt, treo hoặc bị tấn công không được làm chậm việc mở cửa và báo động. Phần mạng chạy ở mức ưu tiên thấp nhất.
- Nhật ký có tên và giờ ra vào, là dữ liệu cá nhân. Người dùng cửa phải được báo trước, và khi xoá một người thì tên người đó trong nhật ký đổi thành mã số.

<a id="emi"></a>

## Layout chống nhiễu (EMI)

Mục tiêu thiết kế là phát xạ đạt CISPR 32 Class B, mức dành cho thiết bị dùng trong nhà. Vỏ nylon không chắn sóng, nên phải giảm nhiễu ngay trên mạch và tại chỗ cáp đi ra. Layout tốt làm tăng khả năng đạt, nhưng chỉ phép đo ở phòng thử mới xác nhận được. Báo cáo đồ án phải ghi là "thiết kế theo hướng dẫn, chưa đo".

### Điểm yếu còn lại của board ngoài

| Trên board hiện tại | Vì sao dễ trượt | Phải sửa |
|---|---|---|
| `LCD_SCL` từ 20 MHz đi qua cáp dẹt từ kit, qua PCB, rồi qua cáp màn | Cáp thành anten | Đã có trở 33 Ω ở `LCD_SCL`, `LCD_SDA`, `LCD_DC`. Cáp ngắn nhất có thể, chạy 20 MHz trước rồi mới tăng |

### Quy tắc cho cả hai board

| Phần | Quy tắc |
|---|---|
| Mặt GND | Mặt sau phải là GND liền. Không dây tín hiệu nào được chạy ngang khe hở của mặt GND |
| Via GND | Khâu quanh mép board và quanh vùng đổ đồng, cách nhau tối đa 7 mm. Mỗi via đổi lớp của xung nhịp phải có một via GND cạnh nó |
| Nguồn xung 12 V xuống 5 V | Tụ vào 220 nF và 10 µF đặt sát chân VIN và GND của `LMR33630`, cùng mặt với chip. Vòng tụ vào, chip, GND phải nhỏ nhất. Board trong dùng chip khác thì theo datasheet của chip đó |
| Nút SW | Đồng ngắn, vừa đủ dòng, không đi sang mặt sau. Cuộn cảm loại có che từ, đặt xa `J10`, `J12` và cáp dẹt |
| Đầu vào 12 V | Thứ tự từ đầu nối: TVS, lọc LC hoặc hạt ferrite, tụ, rồi mới tới nguồn xung. Dây vào và dây ra của bộ lọc không chạy cạnh nhau |
| RS-485 | `SM712` đặt sát đầu nối. A và B đi song song, có GND liền bên dưới. Chừa chỗ cho cuộn lọc chế độ chung và một TVS thứ hai ở phía `SP3483` |
| Mạng dây | Cặp TX và RX đi 100 Ω vi sai, ngắn, `W5500` sát đầu RJ45. Không đổ đồng GND dưới biến áp. Chỉ có ở board trong |
| Đầu nối cáp | Mọi dây ra ngoài gom về một cạnh board. Không đi xung nhịp hay nút SW trong vùng này |
| Tụ lọc | Mỗi chân nguồn IC một tụ 100 nF, có via GND ngay cạnh chân tụ |
| Relay và khoá | Diode dập xung đặt sát cuộn relay. Diode của khoá lắp tại khoá. Dây khoá không chạy cạnh cáp RS-485 |
| Mép board | Xung nhịp cách mép ít nhất 5 mm |

Khoảng cách via 7 mm lấy từ một phần hai mươi bước sóng ở 1 GHz trong FR4. Mức 5 mm và trở 33 Ω là giá trị khởi đầu, phải chỉnh lại theo kết quả đo.

### Chỗ chờ linh kiện

Các chỗ chờ sau giúp sửa EMI mà không phải làm lại PCB. Board ngoài đã có mạch RC ở nút SW và chỗ ferrite ở nguồn màn, chưa có chỗ cho cuộn lọc chế độ chung:

- Cuộn lọc chế độ chung ở RS-485 và ở đường 12 V, lúc đầu nối tắt bằng trở 0 Ω.
- Mạch RC dập dao động ở nút SW, lúc đầu để trống.
- Hạt ferrite ở nguồn màn hình, lúc đầu lắp 0 Ω.

### Firmware

- Phải đặt mức kích dòng GPIO thấp nhất mà vẫn đạt các phép thử camera và màn cảm ứng ở mục Kiểm thử.
- Không được đưa Wi-Fi và Bluetooth vào firmware của cả hai board. Việc này vừa giảm nhiễu, vừa bỏ hẳn đường tấn công không dây.
- Phải tắt xung camera và màn hình khi màn hình nghỉ.

### Số lớp PCB

Bản này giữ 2 lớp như đã chốt. Espressif khuyên dùng 4 lớp với một lớp GND liền. Nếu đo sơ bộ còn cách giới hạn dưới 6 dB sau khi đã dùng hết chỗ chờ, board ngoài phải chuyển sang 4 lớp.

## Giao thức

RS-485 bán song công, 115200 baud, 8N1. Board trong hỏi mỗi 200 ms, board ngoài chỉ trả lời khi được hỏi. Khung được đóng gói COBS, kết thúc bằng byte `0x00`.

| Trường | Byte | Ghi chú |
|---|---|---|
| Phiên bản, loại khung | 2 | `POLL`, `REPLY` hoặc `DATA` |
| IV | 12 | Ngẫu nhiên cho từng khung |
| Nội dung | 32 | Độ dài cố định, để người nghe lén không biết lúc nào có PIN. Riêng `DATA` dài 1040 byte |
| Thẻ xác thực | 16 | AES-256-GCM |

- `POLL` mang số thách thức ngẫu nhiên 16 byte, trạng thái, mã sự kiện đã xử lý và kết quả.
- `REPLY` mang trạng thái hai tamper và tối đa một sự kiện. Số thách thức của `POLL` nằm trong dữ liệu xác thực kèm theo.
- Board trong phải bỏ `REPLY` không khớp số thách thức hiện tại hoặc đến sau 100 ms. Phát lại khung cũ luôn bị loại.
- Mỗi cặp board có một khoá gốc 32 byte. Hai chiều dùng hai khoá riêng, tạo từ khoá gốc bằng HKDF-SHA256.
- Mỗi sự kiện có mã ngẫu nhiên 32 bit. Board ngoài phải gửi lại tới khi mã được xác nhận hoặc quá 3 giây. Board trong phải bỏ qua mã trùng với sự kiện vừa xử lý.
- Số ngẫu nhiên lấy từ `CTR_DRBG` của mbedTLS. Bộ này phải được gieo từ nguồn entropy phần cứng lúc khởi động, trước khi bật camera.

Bố cục 32 byte nội dung của `POLL` và `REPLY`, số nhiều byte xếp byte thấp trước. Bố cục `DATA` nằm ở mục Đăng ký người dùng. Byte dự trữ phải bằng 0.

| Khung | Byte | Trường |
|---|---|---|
| `POLL` | 0 đến 15 | Số thách thức |
| `POLL` | 16 | Trạng thái: 0 `LINK_WAIT`, 1 `NORMAL`, 2 `PIN_LOCKED`, 3 `ALARM`, 4 `MAINTENANCE` |
| `POLL` | 17 đến 20 | Mã sự kiện đã xử lý gần nhất |
| `POLL` | 21 | Kết quả: 0 không có, 1 mở, 2 từ chối |
| `POLL` | 22 | Mã người dùng mà lệnh ở byte 24 áp dụng, 0 khi không có lệnh |
| `POLL` | 23 | Nguồn: 0 là điện lưới, 1 là đang chạy pin |
| `POLL` | 24 | Lệnh: 0 không có, 1 đăng ký khuôn mặt, 2 xoá mẫu của một người, 3 huỷ phiên |
| `POLL` | 25 đến 31 | Mã phiên lấy từ `REPLY` gần nhất, bằng 0 khi không có lệnh |
| `REPLY` | 0 | Tamper: bit 0 là tường, bit 1 là nắp |
| `REPLY` | 1 | Loại sự kiện: 0 không có, 1 `UNLOCK_REQ`, 2 `FACE_UNKNOWN` |
| `REPLY` | 2 đến 5 | Mã sự kiện |
| `REPLY` | 6 | Mã người dùng, từ 1 đến 255. Bằng 0 với `FACE_UNKNOWN` |
| `REPLY` | 7 đến 12 | PIN, 6 chữ số ASCII. Bằng 0 với `FACE_UNKNOWN` |
| `REPLY` | 13 đến 19 | Mã phiên do board ngoài sinh |
| `REPLY` | 20 | Tiến độ lệnh: 0 rảnh, 1 đang nhận ảnh, 2 đang kiểm ảnh, 3 đã xong, 4 bị từ chối |
| `REPLY` | 21 | Ảnh đang cần hoặc ảnh bị lỗi, từ 0 đến 4 |
| `REPLY` | 22 | Mảnh cần gửi tiếp theo, từ 0 đến 19 |
| `REPLY` | 23 | Mã lỗi: 0 không có, 1 không có mặt, 2 nhiều mặt, 3 mặt nhỏ, 4 sai góc, 5 không cùng một người, 6 trùng người khác, 7 hết giờ, 8 kho đầy, 9 lỗi ghi, 10 đã huỷ |
| `REPLY` | 24 đến 31 | Dự trữ |

### Luồng mở cửa

**Hình 7**

```plantuml
@startuml
' uml: sequence
actor "Người dùng" as U
participant "Board ngoài" as O
participant "Board trong" as I
participant "Relay" as R
U -> O : khuôn mặt, PIN 6 số
O -> O : nhận diện ra mã người dùng
I -> O : POLL(thách thức)
O -->> I : REPLY(UNLOCK_REQ, mã người dùng, PIN)
I -> I : kiểm khung, trạng thái, PIN
alt PIN đúng và trạng thái NORMAL
  I ->> R : đóng 3 giây
  I -> O : POLL(kết quả: mở)
else PIN sai, trạng thái NORMAL
  I -> I : tăng số lần sai
  I -> O : POLL(kết quả: từ chối)
else trạng thái khác NORMAL
  I -> O : POLL(kết quả: từ chối, trạng thái)
end
O -->> U : hiện kết quả
@enduml
```

Board ngoài chỉ gửi `UNLOCK_REQ` khi khuôn mặt đã khớp. Board trong kiểm PIN của đúng người đó, nên người lạ biết PIN của người khác vẫn không mở được. Khi trạng thái khác `NORMAL`, board trong từ chối mà không kiểm PIN. Relay phải đóng 3 giây theo mặc định, chỉnh được từ 1 đến 5 giây.

## Trạng thái board trong

**Hình 8**

```plantuml
@startuml
' uml: state
state LINK_WAIT
state NORMAL
state PIN_LOCKED
state ALARM
state MAINTENANCE
state BOOT <<choice>>
state READY <<choice>>
[*] --> BOOT
BOOT --> ALARM : [còn cờ báo động]
BOOT --> LINK_WAIT : [else]
LINK_WAIT --> READY : REPLY hợp lệ, không tamper
READY --> PIN_LOCKED : [đủ 5 lần sai]
READY --> NORMAL : [else]
LINK_WAIT --> ALARM : tamper hoặc quá 30 giây
NORMAL --> PIN_LOCKED : sai PIN lần thứ 5
PIN_LOCKED --> NORMAL : hết 5 phút
NORMAL --> ALARM : tamper hoặc mất liên lạc
PIN_LOCKED --> ALARM : tamper hoặc mất liên lạc
ALARM --> LINK_WAIT : giữ nút 3 giây [tamper đóng, có liên lạc]
NORMAL --> MAINTENANCE : giữ nút 3 giây
MAINTENANCE --> LINK_WAIT : giữ nút 3 giây hoặc hết 15 phút
@enduml
```

Chỉ `NORMAL` cho phép mở khoá từ ngoài. Cờ báo động và số lần sai PIN nằm trong NVS, nên rút điện rồi cắm lại không xoá được.

- Mất liên lạc nghĩa là 2 giây liên tục không có `REPLY` hợp lệ.
- `ALARM` chỉ tắt bằng nút ở trong nhà. Nhấn ngắn thì tắt còi nhưng vẫn giữ báo động. Ở `NORMAL`, nhấn ngắn chỉ có tác dụng khi đang có yêu cầu chờ xác nhận.
- `MAINTENANCE` không báo tamper và từ chối mọi yêu cầu mở từ ngoài.
- Số lần sai về 0 khi nhập đúng PIN hoặc khi hết 5 phút khoá.

## Đăng ký người dùng

Trạng thái mục này: đã duyệt ngày 28/12/2026.

Người mới đăng ký khuôn mặt trong nhà, trước webcam của laptop, không phải ra cửa. Hệ thống quản trị chạy trên laptop trong mạng nhà. Hệ thống gửi 5 ảnh tới board trong qua mạng dây, rồi board trong chuyển ảnh ra board ngoài qua RS-485. Board ngoài tạo mẫu khuôn mặt bằng đúng mô hình dùng để nhận diện ở cửa, rồi xoá ảnh.

### Các bước

1. Quản trị viên đăng nhập hệ thống quản trị, tạo người mới và nhập tên.
2. Người mới ngồi trước webcam. Trang hướng dẫn chụp 5 góc: chính diện, trái, phải, ngẩng, cúi. Góc quay nên khoảng 15 đến 20 độ.
3. Người mới tự nhập PIN 6 số hai lần. Trang phải che số đang nhập.
4. Quản trị viên bấm gửi. Board trong kêu một tiếng ngắn và chờ nhấn nút xác nhận trong 60 giây.
5. Sau khi có người nhấn nút, board trong gửi ảnh ra board ngoài. Ảnh nào không đạt thì trang báo đúng góc đó để chụp lại, không phải nhấn nút lần nữa.
6. Đủ 5 mẫu đạt thì board ngoài lưu mẫu, board trong lưu PIN và bật quyền. Trang báo hoàn tất.

**Hình 9**

```plantuml
@startuml
' uml: sequence
actor "Người mới" as U
participant "Hệ thống quản trị" as L
participant "Board trong" as I
participant "Board ngoài" as O
actor "Người trong nhà" as H
U -> L : tên, 5 ảnh webcam, PIN hai lần
L -> I : yêu cầu đăng ký (HTTPS)
H ->> I : nhấn nút trong 60 giây
I -> O : POLL(lệnh đăng ký, mã người dùng)
loop tới khi đủ 5 ảnh đạt hoặc hết 5 phút
  O -->> I : REPLY(ảnh và mảnh cần gửi)
  I ->> O : DATA(một mảnh ảnh)
  O -> O : kiểm ảnh, tạo mẫu, xoá ảnh
end
alt đủ 5 mẫu đạt
  O -> O : ghi 5 mẫu trong một lần
  O -->> I : REPLY(đã lưu)
  I -> I : lưu PIN, bật quyền
  I -->> L : hoàn tất
else trùng người khác, hết giờ hoặc lỗi
  O -> O : bỏ mọi mẫu của phiên
  O -->> I : REPLY(mã lỗi)
  I -->> L : lý do
end
L -->> U : hiện kết quả
@enduml
```

Board trong chỉ bật quyền sau khi board ngoài báo đã lưu. Nếu mất điện giữa hai bước, board ngoài có thể còn mẫu của người chưa có quyền. Người đó không mở được cửa, và board trong phải ra lệnh xoá mẫu thừa khi có liên lạc lại.

### Dữ liệu nằm ở đâu

| Dữ liệu | Hệ thống quản trị | Board trong | Board ngoài |
|---|---|---|---|
| Hồ sơ: tên, ghi chú | Lưu | Lưu tên để ghi nhật ký | Không |
| Danh sách người có quyền | Đọc từ board trong | Lưu, bản chính | Không |
| PIN | Chỉ chuyển qua, không lưu | Lưu dạng băm có muối | Chỉ giữ trong RAM khi mở cửa |
| Ảnh đăng ký | Chỉ trong bộ nhớ trình duyệt | Chỉ trong RAM, xoá khi hết phiên | Chỉ trong RAM, xoá sau khi tạo mẫu |
| Mẫu khuôn mặt | Không | Không | Lưu, 5 mẫu mỗi người |

Cửa phải mở được khi laptop tắt. Khi laptop không kết nối được board trong, trang phải báo lỗi và không nhận thay đổi về người, PIN hoặc quyền.

### Quy tắc

- Trang phải chụp trực tiếp từ webcam và không có chỗ tải file ảnh lên.
- Webcam chỉ chạy khi mở trang bằng `localhost` trên chính laptop đó, hoặc qua HTTPS.
- Mỗi ảnh là JPEG 320 × 240, tối đa 20 KB.
- Board ngoài phải từ chối ảnh không có mặt, có nhiều mặt, mặt nhỏ hơn 40 × 40 điểm ảnh hoặc sai góc.
- Bốn góc còn lại phải giống ảnh chính diện từ 0,40 trở lên. Mẫu mới giống người khác từ 0,55 trở lên thì board ngoài phải từ chối cả phiên. Hai mức này lấy từ firmware `kit-console` và phải đo lại.
- Tối đa 6 người, mỗi người 5 mẫu, vì firmware đang giới hạn 32 mẫu.
- Phiên kéo dài tối đa 5 phút tính từ lúc nhấn nút. Hết giờ, mất liên lạc với board ngoài hoặc huỷ thì không lưu gì.
- Board trong chỉ nhận đăng ký khi ở trạng thái `NORMAL`. Trong lúc nhận ảnh, board ngoài tạm ngừng nhận diện ở cửa và màn hình báo đang cập nhật.
- Mã của người đã xoá không được cấp lại, để nhật ký cũ không bị gán nhầm.

### Sửa và xoá

| Thao tác | Nhấn nút trong nhà | Kết quả |
|---|---|---|
| Chụp lại khuôn mặt | Có | 5 mẫu mới thay 5 mẫu cũ trong một lần. Chưa đạt thì mẫu cũ vẫn dùng |
| Đổi PIN | Có | PIN cũ hết hiệu lực ngay khi lưu |
| Xoá người | Không | Board trong bỏ quyền ngay, rồi ra lệnh cho board ngoài xoá mẫu tới khi nhận được xác nhận |

### Gửi ảnh qua RS-485

Khung `DATA` chỉ đi từ board trong ra board ngoài, ngay sau một `REPLY`, mỗi chu kỳ 200 ms tối đa một khung. Board ngoài không trả lời riêng cho `DATA`, mà báo mảnh cần tiếp theo trong `REPLY` sau. Nhờ vậy board trong vẫn đọc tamper ở mọi chu kỳ.

| Byte trong nội dung `DATA` | Trường |
|---|---|
| 0 đến 6 | Mã phiên |
| 7 | Số thứ tự ảnh, từ 0 đến 4 |
| 8 | Số thứ tự mảnh, từ 0 đến 19 |
| 9 đến 10 | Kích thước ảnh |
| 11 đến 12 | Số byte dữ liệu trong mảnh |
| 13 đến 15 | Dự trữ |
| 16 đến 1039 | Dữ liệu ảnh, 1024 byte, phần thừa bằng 0 |

Một khung `DATA` dài khoảng 1076 byte, mất 94 ms ở 115200 baud. Năm ảnh cỡ tối đa cần 100 khung, tức 20 giây khi không phải gửi lại. Đây là số tính toán, chưa đo.

Board ngoài sinh mã phiên ngẫu nhiên 7 byte khi khởi động và sau mỗi lệnh đã xong, rồi gửi mã đó trong `REPLY`. Lệnh và `DATA` phải mang đúng mã hiện tại, nên ghi lại rồi phát lại một lần đăng ký cũ không có tác dụng.

### Giới hạn

- Nút xác nhận chặn người chiếm được tài khoản quản trị từ xa. Nút không chặn được người ở trong nhà cố ý đăng ký cho người lạ, hoặc giơ ảnh trước webcam.
- Webcam và `OV5647` cho ảnh khác nhau, nên tỉ lệ nhận diện ở cửa có thể thấp hơn. Nếu phép thử ở mục Kiểm thử không đạt, bản sau có thể thêm chụp bổ sung bằng camera ngoài.
- PIN 6 số dò được nếu đọc được flash của board trong, kể cả khi đã băm. Bản lắp thật dựa vào mã hoá NVS và Flash Encryption.

## Dữ liệu và khoá bí mật

- PIN và danh sách người có quyền chỉ lưu ở board trong. Board ngoài xoá PIN khỏi RAM sau khi sự kiện kết thúc.
- Mẫu khuôn mặt lưu ở board ngoài. Board ngoài chỉ ghi mẫu mới khi `POLL` mang lệnh đăng ký cho một mã người dùng cụ thể.
- Thêm người, xoá người và đặt PIN làm từ hệ thống quản trị. Ghép cặp hai board và đặt mật khẩu quản trị làm qua cổng USB của board trong.
- Khi ghép cặp, board trong sinh khoá gốc. Người lắp chép khoá sang board ngoài qua USB trước khi đóng hộp.
- Bản lắp thật phải bật Secure Boot v2, Flash Encryption và mã hoá NVS trên cả hai board. Bản thử không bật, vì eFuse ghi rồi không hoàn lại được.

Giới hạn còn lại: ai chạy được mã riêng trên board ngoài và biết PIN của một người thì vẫn mở được cửa. Tamper, Secure Boot và Flash Encryption làm việc này khó hơn, nhưng không loại bỏ hẳn.

## Lỗi và trường hợp biên

| Tình huống | Hệ thống phải làm |
|---|---|
| Cắt cáp hoặc mất nguồn board ngoài | Báo động trong 2,5 giây, relay giữ nguyên trạng thái nhả |
| Chập A với B, hoặc với GND | Như mất liên lạc |
| Chập +12 V với GND ở ngoài cửa | PTC ngắt nhánh cáp, board trong vẫn chạy |
| Chèn hoặc phát lại khung | Bỏ khung, không đổi trạng thái |
| Mất gói kết quả sau khi đã mở | Board ngoài gửi lại, board trong thấy mã trùng nên không mở lần hai |
| Board trong khởi động lại khi đang mở | Relay nhả ngay |
| Hết pin rồi có điện lại | Hai board khởi động cùng lúc, có 30 giây để bắt liên lạc |
| Tamper xảy ra khi đã hết pin | Phát hiện khi có điện lại, nếu công tắc vẫn đang nhả |
| Không ai nhấn nút trong 60 giây | Huỷ yêu cầu đăng ký, không gửi ảnh ra board ngoài |
| Laptop tắt hoặc đứt mạng sau khi đã nhấn nút | Đủ 5 ảnh đạt thì vẫn hoàn tất. Còn thiếu ảnh thì huỷ khi hết 5 phút |
| Tamper hoặc mất liên lạc khi đang đăng ký | Vào `ALARM` như thường lệ, bỏ phiên đăng ký, không lưu gì |
| Mất điện khi đang ghi 5 mẫu | Còn nguyên bộ mẫu cũ hoặc có đủ bộ mẫu mới, không có bộ dở dang |
| Board ngoài mất liên lạc khi đang xoá người | Board trong đã bỏ quyền nên cửa không mở. Lệnh xoá mẫu gửi lại khi có liên lạc |

<a id="vo-hop"></a>

## Ảnh hưởng tới vỏ hộp

Hộp trong `enclosure/` vẫn là bản cho kit ESP32-S3-CAM và không dùng được với mạch mới. Người dùng đã chốt làm lại theo kiểu dài và mỏng: kit ở trên, PCB ở dưới, cùng tựa vào lưng hộp. [Bản phác 30/12/2026](../ky-thuat/phac-vo-p4.pdf) là 78,4 × 188,2 × 48,2 mm, chưa kiểm va chạm. Hộp mới phải đạt các điều kiện sau:

- Có bốn trụ đỡ kit và khung chặn cắm ngược cáp dẹt ở phía kit.
- Không có lỗ USB-C ra ngoài. Muốn nạp board ngoài qua USB thì phải mở nắp. Người bảo trì phải chuyển board trong sang `MAINTENANCE` trước, nếu không sẽ có báo động.
- Màn lắp xuôi, nối `J3` bằng cáp dẹt. Độ dài cáp và góc mở nắp phải tính lại, vì số 80 mm và 40° là của hộp cũ.
- Có chỗ bắt bo camera 25 × 24 mm trên nắp, lỗ ống kính không che góc nhìn, và lối cho cáp 15 chân tới kit.
- Khe gió ở cả vùng kit lẫn vùng `U3`, `U5`.
- Lỗ dây ở mặt lưng phải thẳng với `J4`. Cáp phải có đoạn dư đủ để nhấc hộp khỏi tấm gá rồi rút đầu nối.

## Phương án đã loại

| Phương án | Lý do loại |
|---|---|
| Kit ESP32-S3-CAM cho board ngoài | Đã dùng hết chân an toàn, không còn chỗ cho cảm biến chống ảnh giả |
| Camera `OV5640` lấy nét tự động | Dùng cổng song song của ESP32-S3. Kit ESP32-P4-NANO nhận camera qua cổng CSI |
| Camera góc rộng 120° | Ở 65 cm khuôn mặt chỉ còn khoảng 13% bề ngang khung hình |
| ESP-NOW không dây | Vẫn phải kéo dây nguồn, và bị phá sóng được |
| Bộ điều khiển Wiegand bán sẵn | Wiegand không mã hoá, ghi lại rồi phát lại được |
| Wi-Fi để xem nhật ký | Thêm một đường tấn công không dây |
| Board trong dùng ESP32-C3 | Không đủ chân cho cổng mạng, cảm biến cửa và đồng hồ |
| Đưa nhật ký lên máy chủ ngoài Internet | Dữ liệu ra vào rời khỏi nhà, phải bảo vệ thêm một hệ thống |
| Khoá hút nam châm | Tự mở khi mất điện, tốn điện liên tục |
| Màn lắp ngược 180°, dây cắm 14 sợi | Hai đầu cắm chĩa vào nhau, dây uốn khoảng 320° và gập gắt |
| Giữ relay ở hộp ngoài, thêm tamper | Kẻ trộm chập dây khoá trước khi có người phản ứng |
| Đăng ký ở camera ngoài cửa | Người dùng phải ra ngoài đứng quét mặt |
| Tải file ảnh lên trang web | Có ảnh của ai là đăng ký được người đó, và trang phải nhận ảnh có sẵn |
| Để kit cũ trong nhà làm trạm đăng ký | Cần tổng cộng ba kit, vẫn phải viết phần chuyển mẫu sang board ngoài |
| Tạo mẫu khuôn mặt ngay trên laptop | Laptop phải chạy đúng mô hình đã nén của ESP32-P4 thì mẫu mới so được |

## Chỉ tiêu kỹ thuật

Các mức dưới đây áp dụng cho board ngoài, đo khi đã đóng nắp hộp. Mỗi mức lấy giới hạn trong datasheet rồi trừ phần dư, hoặc suy từ phép tính ghi ở cột Căn cứ. Đây là mức của dự án, không trích từ tiêu chuẩn nào. Số trang là trang của file PDF.

Nhiệt độ lõi là nhiệt độ bên trong chip, cao hơn vỏ chip và cao hơn không khí quanh nó. Một linh kiện quá nhiệt khi vượt mức ở bảng này, kể cả khi chưa tự ngắt.

Ký hiệu linh kiện theo mạch trong `devkit/`: `U3` là `AMS1117-3.3`, `U5` là `LMR33630`, `U6` là `SP3485`, `U7` là `TPS26600`, `U8` là `LM66200DRLR`, `D4` là `SMBJ15CA`. Mã CT-11 (nguồn 2,8 V của camera) đã bỏ ngày 30/12/2026, vì camera lấy nguồn từ kit.

| Mã | Hạng mục | Mức phải đạt | Căn cứ |
|---|---|---|---|
| CT-01 | Không khí trong hộp | Tối đa 60 °C khi không khí bên ngoài 45 °C | Màn **không đạt mức này**: hãng chỉ cho tấm nền chạy tới 50 °C, [MSP4031](../datasheets/man-hinh/MSP4031_specification.pdf) tr. 5. Người dùng vẫn chọn màn này ngày 31/12/2026 (`MUA-9`), nên không lắp nơi nắng chiếu. Chip ESP32-P4 chịu tới 85 °C: [ESP32-P4](../datasheets/esp32/ESP32-P4_datasheet_v0.7.pdf) tr. 89. Chưa có mức của cả bo kit |
| CT-02 | Lõi `U5` | Tối đa 110 °C | Hãng giới hạn 125 °C: [LMR33630](../datasheets/nguon/U5_LMR33630ADDAR_C841384.pdf) tr. 1. Chừa 15 °C |
| CT-03 | Lõi `U3` | Tối đa 110 °C | Hãng giới hạn 125 °C: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 5. Chừa 15 °C |
| CT-04 | Lưng camera | Phải dưới 60 °C, nên từ 50 °C trở xuống | Giữ mức đặt cho `OV5640`. Chưa có datasheet `OV5647` để đối chiếu |
| CT-05 | Dòng `+5V` liên tục, gồm cả phần cấp cho U3 | Trần 2,0 A, đồng thời phải đạt CT-02, CT-03 và CT-07 | Dùng bảng tải thử bên dưới. Không mặc định cấp được 2 A trong toàn dải CT-08 |
| CT-06 | Dòng `+3V3` chạy liên tục | Tối đa 0,37 A | Trong hộp 60 °C, mức này đưa lõi `U3` lên khoảng 110 °C (CT-03). `U3` tỏa (5,1 − 3,3) × 0,37 = 0,67 W. Hãng chỉ bảo đảm tới 1,2 W: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 3, chú thích 2 |
| CT-07 | Dòng 12 V vào board | Dưới 0,95 A | `U7` với `R24` 12 kΩ, MODE hở. CT-07 là giới hạn thiết kế. Khoảng 0,95–1,05 A là thông số giới hạn dòng chủ động, không phải ngưỡng ngắt bảo đảm: [TPS2660](../datasheets/nguon/TPS2660_eFuse-12V.pdf) tr. 7. `FB1` chịu 4 A ([datasheet](../datasheets/nguon/FB1_MPZ2012S101AT000_C15957.pdf) tr. 1) |
| CT-08 | Điện áp tại J4 khi có tải | 9–15 V | D4 chịu liên tục 15 V. Khi sụt áp trên cáp, lấy mức thấp nhất đo được tại J4 để chọn tải thử |
| CT-09 | `+5V`, kể cả lúc tải tăng đột ngột | Từ 4,70 V trở lên | `U3` ra cao nhất 3,399 V, cộng sụt áp tối đa 1,3 V: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 2–3 |
| CT-10 | `+3V3` | Từ 3,135 V đến 3,465 V | `U6` cần 3,3 V ±5%: [SP3485](../datasheets/rs485/U6_SP3485EN_C8963.pdf) tr. 2 |
| CT-12 | `KIT_5V` đo tại chân 5 V của kit khi tải nặng | Từ 4,5 V trở lên | IC nguồn 3,3 V trên kit cần ít nhất 4,5 V: [MP1658](../datasheets/esp32/ESP32-P4-NANO_U3_MP1658.pdf) tr. 3 |

Từ 01/01/2027 `D3` đã thay bằng `U8` ([LM66200](../datasheets/nguon/U8_LM66200DRLR_C3235556.pdf), tối đa 60 mΩ tới 105 °C, tr. 5) để giảm sụt áp. Hai đoạn dưới là số của bản dùng `D3`; số của `U8` ở [báo cáo](../tien-do/report.md#mach-4).

[Mô phỏng ngày 30/12/2026](../kiem-thu/2026-12-30-mach-p4-nano.html) có tính lớp đồng của PCB, nhưng dòng tải và nhiệt của `D3` là giả định. Ca nặng nhất là hộp 60 °C, `+5V` tải 2 A, gồm `+3V3` 0,3 A và kit 1,7 A qua `D3`. Khi đó `U5` từ 109 đến 111 °C tùy lần dựng board mô phỏng, ngang mức CT-02, còn `U3` khoảng 105 °C, đạt CT-03. `D3` khoảng 124 °C. Loại `SS34` cũ chỉ chịu 125 °C, nên ngày 30/12/2026 đổi sang `SSL34` cùng vỏ, chịu 150 °C ([SSL34](../datasheets/nguon/D3_SSL34_C382787.pdf) tr. 1). Khi kit chỉ lấy 1,06 A thì `D3` khoảng 100 °C. Khi `+3V3` lấy 0,37 A, đúng mức CT-06, `U3` khoảng 111 °C, ngang mức CT-03. Lấy 0,5 A thì `U3` khoảng 121 °C. Phải đo dòng kit, dòng `+3V3` và nhiệt `D3`, `U3`, `U5` trong hộp.

Khi tải `+5V` nhảy từ 0,5 lên 2,1 A, ca xấu nhất còn 4,75 V, đạt CT-09. CT-12 chưa chắc đạt: `D3` sụt tối đa 0,45 V ở 3 A nên kit nhận khoảng 4,65 V khi `+5V` là 5,1 V, và ca xấu nhất có thể dưới 4,5 V.

### Tải thử trước khi có số đo phần cứng

Giữ R24 ở 12 kΩ. Với nguồn 12 V và cáp 1 m, bắt đầu ở tổng tải 1,10 A (kit 0,80 A và U3 0,30 A). Mức 1,30 A trong bảng chỉ thử tải đều vì chưa đo được điện áp tại kit khi tải tăng. Ở tải kit 1,70 A, cả hai mô hình ngspice đều vượt CT-07. [TI phân biệt giới hạn dòng và ngưỡng ngắt](https://www.ti.com/lit/ds/symlink/tps2660.pdf#page=7). Ở 9 V, ngân sách theo CT-07 chỉ có 8,55 W ngay cả khi bỏ qua tổn hao. Tải 5,1 V × 2 A cần 10,2 W.

| Điện áp thấp nhất tại J4 | Tải thử tổng +5V | Phần của kit nếu U3 lấy 0,30 A | Cuprio D3 (cũ) | ngspice D3 (1 m) |
|---|---:|---:|---:|---:|
| 9 đến dưới 12 V | 1,30 A | 1,00 A | 0,793 A | 0,861 A |
| 12 đến dưới 13 V | 1,80 A | 1,50 A | 0,828 A | 0,889 A |
| 13 đến 15 V | 2,00 A | 1,70 A | 0,852 A | 0,911 A |

Chọn tải theo điện áp đo tại J4. Các cột dòng chỉ để tham khảo. Cột Cuprio là bản 8 trước khi đổi cáp. Cột ngspice dùng logic.py, nguồn đặt trước dây ở 9, 12 và 13 V, hiệu suất U5 giả định 90%. Ví dụ, 9 V ở đầu nguồn sẽ cho dưới 9 V tại J4 khi có tải, trượt CT-08. Ở nguồn 12 V và tải tổng 2 A, mô hình này cho 0,992 A, vượt CT-07. Chưa xác nhận tải liên tục trong hộp.

Đây là các điểm thử đề xuất. Mạch chưa có cơ chế tự giảm tải theo bảng. Nếu nguồn có thể tụt tới 9 V, kiểm với mức 1,30 A cho cả chu kỳ. Đo đồng thời dòng J4, nhiệt U3/U5 và điện áp sau cáp khi bật camera, màn hình và nhận diện. Nếu không đạt CT-02, CT-03, CT-05 đến CT-10 hoặc CT-12 thì giảm tải hoặc sửa nguồn rồi đo lại.

Lõi chip không đo trực tiếp được nên bài thử đo vỏ. Lõi `U5` chỉ nóng hơn mặt trên của vỏ khoảng 4,3 °C cho mỗi watt chip tỏa ra (LMR33630 tr. 7). Lõi `U3` nóng hơn vỏ khoảng 15 °C/W × 0,67 W = 10 °C (AMS1117 tr. 3).

## Kiểm thử

| Phần | Cách kiểm | Đạt khi |
|---|---|---|
| Mạch board ngoài | ERC, DRC và `tests/check_devkit.py` | 0 vi phạm, 0 lỗi DRC, 0 dây chưa nối |
| Board ngoài | Kiểm netlist | Không còn net `RELAY` hay `LOCK_*`, đúng chân RS-485 |
| Relay lúc khởi động | Đo chân điều khiển relay bằng máy hiện sóng, 50 lần bật nguồn và 50 lần reset | Relay không đóng lần nào |
| Giao thức | Test chạy trên máy tính: phát lại, sửa 1 bit, sai khoá, trễ quá 100 ms, trùng mã sự kiện | Không trường hợp nào làm relay đóng |
| Tamper | Nhả công tắc, rút đầu cắm, 20 lần mỗi kiểu | Báo động trong 500 ms |
| Cáp | Chạy 24 giờ với cáp bốn lõi 1 m, màn hình sáng tối đa | Không lần nào vào `ALARM`, điện áp vào board ngoài từ 9 V trở lên |
| Chìa và cần gạt | Rút hết nguồn, mở bằng chìa từ ngoài và cần gạt từ trong, 20 lần mỗi kiểu | Lần nào cũng mở được, thả ra thì chốt khoá lại |
| Mất điện | Rút nguồn 12 V 20 lần, trong đó 5 lần đúng lúc đang mở khoá | Không board nào khởi động lại, không báo động giả, LED báo chạy pin |
| Thời gian chạy pin | Sạc đầy, rút điện, để màn hình luôn bật | Từ 2 giờ trở lên. Khi hết pin, cửa vẫn khoá |
| Nhật ký ra vào | Mở bằng khuôn mặt, chìa, cần gạt, 20 lần mỗi kiểu | Đủ mọi lần, đúng người hoặc đúng loại, giờ lệch không quá 2 giây |
| Nhật ký khi mất điện | Ngắt nguồn 50 lần trong lúc đang ghi | Chỉ có thể mất bản ghi đang ghi, các bản ghi khác còn nguyên |
| Nhật ký đầy | Ghi 20.000 sự kiện giả | Vẫn ghi tiếp, còn ít nhất 16.000 sự kiện mới nhất |
| Trang giám sát | Gọi mọi địa chỉ khi chưa đăng nhập, thử sai mật khẩu, tìm lệnh mở cửa | Không lộ dữ liệu, bị khoá sau 5 lần, không có lệnh mở cửa |
| Quá tải mạng | Gửi dồn dập vào cổng mạng trong lúc mở cửa và cạy hộp | Vẫn mở được cửa, vẫn báo động trong 500 ms |
| Nguồn của kit | Đo chân 2 và 4 của `J10` ở đầu cáp phía kit khi màn, camera và nhận diện cùng chạy | Đạt CT-12 |
| Bật nguồn khi kit tải nặng | Bật 12 V 20 lần với kit đang kéo tải lớn nhất đo được | Lần nào `+5V` cũng lên trên 4,70 V, `U7` không ngắt lặp lại |
| Camera ở một cánh tay | Đứng ở 54, 65 và 70 cm, ban ngày và ban đêm có đèn hiên, 10 lần mỗi khoảng cách | Mặt nằm trọn trong khung, đủ nét để phát hiện được mặt |
| Nhiệt board ngoài | Đóng nắp, đặt trong không khí 45 °C, chạy 8 giờ với màn sáng tối đa, camera và RS-485 chạy liên tục. Gắn cảm biến nhiệt vào không khí trong hộp, vỏ `U5` và tai tản nhiệt `U3` | Không khí trong hộp tối đa 60 °C (CT-01). Vỏ `U5` và tai `U3` tối đa 95 °C, giữ lõi không quá 110 °C (CT-02, CT-03). Không khởi động lại |
| Dòng và điện áp nguồn | Đo dòng 12 V, `+5V`, `+3V3` khi màn, camera và nhận diện cùng chạy. Đo `+5V`, `+3V3` bằng máy hiện sóng lúc camera bật | Đạt CT-05 đến CT-10 |
| Nhiệt camera | Chạy liên tục 30 phút khi đóng nắp | Lưng camera dưới 60 °C, ảnh không ám màu |
| Cáp camera | Lắp camera thật, mở nắp tới góc cho phép của hộp mới rồi đóng 20 lần, xem hình sau mỗi lần | Hình không mất, không sọc, cáp không gấp nếp, ống kính không lệch |
| Cáp màn | Lắp màn thật, mở nắp tới góc cho phép của hộp mới rồi đóng 20 lần | Hình và cảm ứng không mất, cáp không gấp nếp |
| Cáp dẹt của kit | Đo thông mạch từng chân hai cáp, thử cắm ngược ở phía kit | Đúng chân 1–26, khung trong hộp không cho cắm ngược |
| Mức điện áp cảm ứng | Đo chân 10 và 12 của `J3` khi màn đã có điện | Không quá 3,4 V |
| Màn cảm ứng | Bấm 4 góc và giữa màn, nhìn nghiêng từ bốn phía | Bấm đúng chỗ, chữ vẫn đọc được |
| Nhiệt độ khoá | Mở 5 giây, nghỉ 10 giây, lặp lại 20 lần | Vỏ cuộn dây dưới 60 °C |
| Layout EMI | Kiểm trên board: chiều dài và via của xung nhịp, khoảng cách via GND, khe hở mặt GND | Đúng mọi quy tắc ở mục Layout chống nhiễu |
| Phát xạ sơ bộ (bản lắp thật) | Đầu dò trường gần và máy phân tích phổ, cáp 1 m, camera và màn hình chạy hết mức | Tìm ra và ghi lại các đỉnh nhiễu trước khi gửi mẫu |
| Phát xạ chính thức (bản lắp thật) | Phòng thử, theo CISPR 32 Class B | Thấp hơn giới hạn ít nhất 6 dB |
| Miễn nhiễm (bản lắp thật) | Phòng thử, theo EN 50130-4, gồm tĩnh điện, xung nhanh, xung sét và sóng vô tuyến | Relay không tự đóng, liên lạc tự phục hồi |
| Khoá PIN | Nhập sai 5 lần, rút điện, cắm lại | Vẫn bị khoá 5 phút |
| Phiên đăng ký | Test trên máy tính: thiếu một góc, hai mặt, trùng người, hết giờ, huỷ, phát lại phiên cũ, mất từng khung `DATA` | Không ca lỗi nào lưu mẫu, PIN hoặc quyền. Mất khung thì gửi lại đúng mảnh |
| Nút xác nhận | Gửi yêu cầu đăng ký và đổi PIN 20 lần mà không nhấn nút | Không lần nào ảnh ra tới board ngoài hoặc PIN bị đổi |
| Mất điện khi đăng ký | Ngắt nguồn 20 lần ở các thời điểm khác nhau | Không có bộ mẫu dở dang, không ai có quyền khi thiếu mẫu hoặc PIN |
| Không lưu ảnh và PIN trên laptop | Đăng ký một người, rồi tìm ảnh và PIN trong cơ sở dữ liệu, log và thư mục tạm | Không tìm thấy |
| Tamper khi đang gửi ảnh | Nhả công tắc 20 lần giữa lúc truyền | Báo động trong 500 ms |
| Đăng ký bằng webcam, nhận diện ở cửa | 5 người đã đăng ký, mỗi người thử 20 lần ở 50 đến 70 cm. 5 người lạ, mỗi người thử 20 lần | Mỗi người đã đăng ký được nhận đúng ít nhất 19 lần. Không người lạ nào được nhận |

## Tiêu chuẩn tham chiếu

Các tiêu chuẩn dưới đây dùng để định hướng thiết kế. Sản phẩm chưa được thử theo tiêu chuẩn nào, nên không được ghi là "đạt". Số hiệu và năm tra ngày 27/12/2026, chưa đọc toàn văn.

| Tiêu chuẩn | Áp dụng cho | Tra cứu |
|---|---|---|
| IEC 60839-11-1:2013 | Yêu cầu hệ thống và thiết bị kiểm soát ra vào | Khớp |
| IEC 60839-11-2:2014 | Lắp đặt và vận hành hệ thống kiểm soát ra vào | Khớp |
| IEC 60839-11-5:2020 (OSDP) | Đối chiếu giao thức giữa hai board. Bản này dùng giao thức riêng, không tương thích OSDP | Khớp |
| TIA-485-A | Mức điện của RS-485, trở cuối, trở phân cực | Nguồn mâu thuẫn về hiệu lực |
| NIST SP 800-38D (2007) | Dùng AES-256-GCM và IV | Khớp, NIST đang sửa đổi |
| RFC 5869 (2010) | Tạo hai khoá từ khoá gốc bằng HKDF | Khớp |
| IPC-2221C (2023) | Bề rộng dây đồng và khoảng cách trên PCB | Khớp |
| IEC 61000-4-2:2025 | Thử phóng tĩnh điện vào màn hình, vỏ và cổng USB | Khớp |
| IEC 61000-4-5:2014 và AMD1:2017 | Thử xung sét lan truyền trên cáp nối | Khớp |
| CISPR 32:2015 và AMD1:2019 | Giới hạn phát xạ của hai board | Khớp, bản mới đang soạn |
| EN 50130-4:2011 và A1:2014 | Miễn nhiễm của hệ thống báo động và kiểm soát ra vào | Khớp |
| IEC 61000-4-3:2020 | Thử miễn nhiễm sóng vô tuyến | Khớp |
| IEC 61000-4-4:2012 | Thử miễn nhiễm xung nhanh trên cáp | Khớp |
| IEC 61000-4-6:2023 | Thử miễn nhiễm nhiễu dẫn trên cáp | Khớp số hiệu, chưa thấy trang IEC |
| QCVN 118:2018/BTTTT | Phát xạ của thiết bị đa phương tiện tại Việt Nam | Khớp số hiệu, chưa rõ còn hiệu lực năm 2026 |
| QCVN 54:2020/BTTTT, QCVN 18:2022/BTTTT | Chỉ khi bật Wi-Fi hoặc Bluetooth | Khớp số hiệu, chưa rõ còn hiệu lực năm 2026 |
| IEC 62368-1:2023 | An toàn điện của thiết bị | Khớp |
| IEC 60529, TCVN 4255:2025 | Cấp chống bụi và nước của hộp ngoài | Khớp |
| IEC 62262:2002 và AMD1:2021 | Cấp chịu va đập của hộp ngoài | Khớp |
| TCVN 14227:2025 | Kế hoạch ghi là cấp chịu va đập (IK) | Không tìm thấy, chưa dùng |
| IEC 60706-2:2006 | Khả năng bảo trì | Khớp |
| ISO 273:1979 | Lỗ thông vít | Khớp |
| ISO 10642:2026 | Vít đầu côn lục giác chìm, nếu dùng | Khớp |
| QCVN 06:2022/BXD và Sửa đổi 1:2023 | An toàn cháy, cửa trên lối thoát nạn | Khớp số hiệu, chưa tra điều khoản |

Trước khi lắp trên lối thoát nạn, người lắp phải kiểm tra điều khoản về cửa trong QCVN 06 với đơn vị phòng cháy.

## Thứ tự làm

1. Mua kit ESP32-P4-NANO và camera `OV5647`, đo kích thước, cáp và dòng tiêu thụ. Mạch board ngoài đã vẽ xong ngày 30/12/2026.
2. Ghép phần trong nhà từ bo Relay-6CH và hai module, kiểm relay không đóng lúc khởi động.
3. Viết giao thức và test trên máy tính, rồi chạy thử giữa hai kit phát triển.
4. Đo linh kiện thật, rồi xuất file sản xuất board ngoài khi bước 3 đạt.
5. Làm nhật ký, trang giám sát và đăng ký từ laptop, chạy test ghi nhật ký và test phiên đăng ký trên máy tính trước.
6. Lắp khoá và bộ lưu điện, chạy đủ các bài kiểm thử không ghi "bản lắp thật".
7. PCB board trong chỉ vẽ khi làm bản lắp thật.
