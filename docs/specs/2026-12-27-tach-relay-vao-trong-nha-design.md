# Khoá cửa bằng khuôn mặt và PIN: đặc tả hệ thống hai board

Ngày 27/12/2026. Trạng thái: đã duyệt ngày 27/12/2026. Phần đăng ký người dùng thêm và duyệt ngày 28/12/2026. Phần chỉ tiêu kỹ thuật thêm ngày 29/12/2026, các mức nhiệt và dòng còn phải đo trên board thật.

Khoá cửa chuyển sang hai board nối nhau bằng cáp 4 sợi. **Board ngoài** (ESP32-S3) giữ camera, màn hình và hai công tắc tamper. **Board trong** (cũng ESP32-S3) giữ relay, danh sách PIN, quyền quyết định mở cửa và nhật ký ra vào. Lý do: ai cạy hộp ngoài cửa cũng không còn chạm được vào dây khoá, và lệnh mở phải qua xác thực. Cửa chỉ mở khi đúng cả khuôn mặt lẫn PIN. Camera là `OV5640` lấy nét tự động, thấy rõ mặt khi đứng cách một cánh tay. Khi mất điện, bộ lưu điện nuôi hệ thống chạy tiếp. Khi hết pin, chốt vẫn khoá: bên ngoài mở bằng chìa, bên trong gạt tay là ra. Chủ nhà xem trạng thái và nhật ký qua cổng mạng dây trong nhà, không dùng Wi-Fi. Người mới đăng ký khuôn mặt trước webcam của laptop trong nhà, không phải ra cửa. Bản đầu tiên làm cho đồ án tốt nghiệp, nên phần trong nhà ghép từ kit có sẵn. Không còn điểm nào chờ duyệt.

![Hộp ngoài nhìn từ trước, mở nắp 40° thấy cáp màn, bỏ nắp và màn nhìn thẳng vào thấy cả hai cáp](hinh/vo-hop.jpg)

*Hình 1. Hộp ngoài: mặt trước, mở nắp 40°, và bỏ nắp để thấy cáp màn (trắng) cùng cáp camera (cam). Cả hai cáp vẽ đúng chiều dài. Hộp dựng theo màn 3.5 inch MSP3526, ngày 29/12/2026. Màn hình và linh kiện là khối mô phỏng.*

## Mục tiêu

- Chập, cắt hoặc nghe lén dây ngoài cửa phải không mở được khoá.
- Board trong phải báo động trong 500 ms khi có tamper và trong 2,5 giây khi mất liên lạc.
- Người ở trong phải ra được bằng cần gạt tay, kể cả khi mất điện hoặc firmware treo.
- Mất điện không được làm cửa tự mở. Người ở ngoài phải mở được bằng chìa.
- Bộ lưu điện phải nuôi hệ thống ít nhất 2 giờ khi màn hình luôn bật.
- Mọi lần cửa mở phải có trong nhật ký, kể cả mở bằng chìa hoặc cần gạt.
- Không trang web nào mở được cửa. Trang giám sát chỉ để xem, hệ thống quản trị chỉ sửa danh sách người dùng.
- Hộp ngoài phải giữ nguyên board 60 × 80 mm và vị trí U1, J1.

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
| Phần trong nhà | Kit ESP32-S3, module relay, RS-485, `W5500`, `DS3231`, hạ áp 12 V xuống 5 V, và cảm biến từ gắn cửa | PCB riêng theo mục Board trong |
| Cáp nối | 2 m | Tối đa 20 m |
| EMI | Theo quy tắc layout, không thuê phòng thử | Đo ở phòng thử |
| Secure Boot, Flash Encryption | Không bật | Bật |

Module mua sẵn phải đạt các điều kiện sau:

- Module relay kích ở mức cao và nhận được mức 3,3 V. Loại kích ở mức thấp có thể đóng relay lúc kit khởi động.
- Module RS-485 chạy 3,3 V và có chân `DE`. Loại dùng `MAX485` chạy 5 V nên không dùng.
- Module `DS3231` chạy 3,3 V, dùng pin `CR2032`. Nếu module có mạch sạc pin thì phải ngắt mạch đó, vì `CR2032` không sạc được.
- Dây SPI từ kit tới module `W5500` dài tối đa 10 cm.
- Gắn thêm trở 10k kéo xuống ở chân relay và chân `DE`, và một PTC 1,1 A ở nhánh 12 V ra cáp.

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
  component "Board ngoài ESP32-S3" as S3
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

Dùng cáp mạng CAT5e lõi đồng 24 AWG, dài tối đa 20 m. Board ngoài dự tính lấy khoảng 0,5 A ở 12 V. Với điện trở 0,084 Ω/m, sụt áp là 0,84 V ở 10 m và 1,7 V ở 20 m. Nguồn 12 V phải chịu ít nhất 3 A, gồm tổng hai board khoảng 0,7 A (board ngoài 0,5 A, board trong 0,2 A), khoá tối đa 1 A và phần sạc của bộ lưu điện.

## Board ngoài

> **Cập nhật 29/12/2026.** Mạch đã vẽ xong trong `devkit/` và khác mục này ở vài điểm: cắm bo kit thay cho module hàn, tamper đọc bằng ADC GPIO2 thay cho `TCA9534`, RS-485 dùng GPIO19/20, bảo vệ 12 V bằng `TPS26600`. Màn là `MSP3526` 3.5 inch, cảm ứng điện dung. Khi hai bên khác nhau thì theo [bảng chân](../ky-thuat/pinmap.md).

![Ảnh dựng 3D của board ngoài hiện tại, đánh dấu relay và cầu đấu khoá sẽ bỏ, các đầu nối giữ nguyên](hinh/board-ngoai.svg)

*Hình 4. Mạch cũ có relay và các phần đã sửa. Mạch đang dùng nằm ở devkit/.*

### Bỏ đi

`K1`, `J4`, `Q1`, `D2`, `D3`, `R11`, `R12`, `R13`, và khe cách ly giữa relay với phần logic. Các net `RELAY*` và `LOCK_*` không còn trên board này.

`U5` (nguồn 1,3 V của camera) để trống, chỉ giữ chân hàn. Lý do ở mục Camera.

### Thêm vào

| Khối | Linh kiện đề xuất | Yêu cầu |
|---|---|---|
| Đầu nối cáp | Cầu đấu rút 4 chân, bước 3,81 mm | Nằm ở vùng `J4` cũ, cao không quá 14 mm khi đã cắm |
| Bảo vệ 12 V | Diode Schottky chống ngược cực, TVS `SMBJ15A` | Đấu ngược cực không làm hỏng board |
| Hạ áp 12 V xuống 5 V | `AP63205WU-7` | Cấp ít nhất 1,5 A cho net `+5V` về điện. Dòng chạy liên tục theo CT-05 ở mục Chỉ tiêu kỹ thuật |
| Tách nguồn USB | Schottky từ `VBUS` sang `+5V` | Cắm USB khi đang có 12 V không đẩy dòng ngược vào máy tính |
| RS-485 | `SP3483` (sườn xung chậm, tối đa 250 kbps), TVS `SM712`, trở cuối 120 Ω | `DE` và `/RE` nối chung, kéo xuống 10k |
| Đọc tamper | `TCA9534` ở địa chỉ `0x20` | Không dùng `TCA9534A`, vì dải địa chỉ `0x38` trùng chip cảm ứng |
| Đầu cắm tamper | Hai đầu cắm 2 chân | Mỗi công tắc một đầu riêng |

LDO `U3` chuyển từ `VBUS` sang `+5V`. Màn hình (`J3` chân 1) chuyển từ `VBUS` sang `+3V3`, vì điện trở `R4`, `R6` trên màn kéo I²C cảm ứng lên đúng điện áp này. Cấp 5 V thì chân ESP32-S3 chịu khoảng 3,8 V, vượt mức tối đa 3,6 V. Hãng ghi màn chạy được ở 3,3 V, đèn nền hơi tối hơn. Nguồn camera ở `J2` cũng đổi, xem mục Camera.

`J3` đổi từ hàng chân cắm sang đầu cáp dẹt 14 chân, bước 0,5 mm, `XF2M-1415-1A` của Omron, tiếp điểm hai mặt. Đầu này nằm ngang, tâm ở KiCad x = 130 mm, miệng ở y = 118,4 mm và quay lên phía bo kit. Cáp nối sang cổng `P2` có sẵn trên màn. Hai đầu cắm cũ chĩa vào nhau nên dây bị gập gắt, cáp dẹt chỉ còn một vòng cong.

Chân 1 (`VCC`) của `J3` phải nằm bên phải khi nhìn vào mặt trên board, để cáp đi thẳng sang chân 1 của `P2`. Trước khi cấp điện, phải đo thông mạch chân 1 và chân 2 giữa hai board.

Đèn nền: bỏ `Q2` và `R10`, nối GPIO41 thẳng vào `J3` chân 8, mức cao là sáng. Trên màn đã có transistor và điện trở kéo lên, nên `Q2` khi ngắt không tắt được đèn. Firmware phải đảo cực PWM.

`J2` và `J5` phải đổi chỗ cho nhau:

- `J2` (camera) nằm gần cạnh phải, tâm ở KiCad y = 58,8 mm, đúng tầm ống kính. Miệng quay ra cạnh phải, ở x = 156,9 mm, tức là lùi vào 3 mm so với hiện tại để cáp có chỗ quay đầu. Vị trí cũ thấp hơn ống kính 33 mm nên cáp dẹt bị vặn.
- `J5` còn 6 chân, nằm ở cạnh phải, chỗ của `J2` cũ.
- `R14`, `R15` và các dây camera phải đi lại theo vị trí mới.

### Gán chân thay đổi

| GPIO | Trước | Sau |
|---|---|---|
| 21 | Relay | `RS485_DE` |
| 43 | U0TXD ra `J5` | `RS485_TX` |
| 44 | U0RXD ra `J5` | `RS485_RX` |
| 1, 14 | I²C cảm ứng | I²C cảm ứng và `TCA9534` |

ROM của ESP32-S3 in log ra GPIO43 khi khởi động. `RS485_DE` ở mức thấp lúc đó nên log không ra cáp. `J5` còn 6 chân: `+3V3`, `GND`, GPIO1, GPIO14, GPIO42, `+5V`. Nạp chương trình và xem log qua USB.

### Mạch tamper

Công tắc `D2F-01L` nối từ `+5V` qua chân COM và NO, rồi vào mạch chia áp 1,5 kΩ và 2,7 kΩ xuống GND. Điểm giữa vào `TCA9534`.

- Công tắc đang bị nhấn: dòng khoảng 1,2 mA, đạt mức tải tối thiểu 1 mA ở 5 V của Omron. Điểm giữa là 3,2 V.
- Công tắc nhả, đứt dây hoặc tuột đầu cắm: điểm giữa là 0 V, tức là có tamper.
- Firmware đọc mỗi 20 ms và phải thấy 3 lần giống nhau mới đổi trạng thái. Đọc I²C lỗi 3 lần liên tiếp cũng tính là tamper.

## Camera

Chọn `OV5640` lấy nét tự động, bán ở Seeed với mã `114993115` (tên module `MJY5OAF-F3M-V1`), giá 11,99 USD chưa gồm vận chuyển. Camera này nét hơn `OV2640` (5 MP so với 2 MP) và lấy nét được ở 60–70 cm. Hãng công bố đủ bản vẽ và bảng chân, và driver `esp32-camera` của Espressif hỗ trợ cả cảm biến lẫn lấy nét. Dùng bản có cáp dài kèm tản nhiệt. Bản `OV5640` gắn sẵn trên kit XIAO không lấy nét được.

![Bên trái: mặt cắt hộp, cáp camera đi ra phải rồi quay đầu cắm vào J2. Bên phải: khung hình ở 65 cm, khuôn mặt chiếm khoảng một phần ba](hinh/camera.svg)

*Hình 5. Đường cáp camera khi đóng nắp và khung hình ở 65 cm. Kích thước camera lấy từ bản vẽ của hãng, vị trí trong hộp lấy từ mô hình CAD.*

### Tầm nhìn

Ống kính 3,29 mm, F2.8, góc 69° theo đường chéo. Camera lắp dọc nên góc theo chiều cao là 57,8°, theo chiều ngang là 45°. Mặt mẫu rộng 170 mm, cao 240 mm.

| Đứng cách | Vùng nhìn thấy, rộng × cao | Mặt chiếm bề ngang | Bề rộng mặt trong ảnh 480 × 640 | Tâm mặt được lệch lên hoặc xuống |
|---:|---:|---:|---:|---:|
| 40 cm | 331 × 441 mm | 51% | 247 px | 101 mm |
| 50 cm | 414 × 552 mm | 41% | 197 px | 156 mm |
| 65 cm | 538 × 717 mm | 32% | 152 px | 238 mm |
| 70 cm | 579 × 772 mm | 29% | 141 px | 266 mm |

Đứng từ 50 cm trở ra thì mặt lọt trọn khung khi tâm mặt cao từ 1,40 m đến 1,70 m, với ống kính ở 1,55 m.

Khi mô-tơ lấy nét chưa chạy, hãng ghi ảnh nét từ 100 cm trở ra. Firmware phải ra lệnh lấy nét khi thấy có người. Nếu lấy nét lỗi, ảnh ở 65 cm mờ khoảng 1 điểm ảnh ở cỡ 480 × 640 theo tính toán, nên vẫn có thể dùng tiếp.

### Nối điện ở `J2`

Thứ tự 24 chân trong bản vẽ khớp với `J2` hiện tại. Nguồn thì phải sửa:

| Chân | Hiện tại | Phải đổi thành | Lý do |
|---|---|---|---|
| 11, `DOVDD` | 3,3 V | 2,8 V từ `U4` | Datasheet `OV5640` cho làm việc tối đa 3,0 V. Board mẫu ESP32-S3-EYE của Espressif cũng dùng 2,8 V |
| 10, `DVDD` | 1,3 V từ `U5` | Chỉ nối tụ `C9`, để trống `U5` | Cảm biến tự tạo 1,5 V. Cấp 1,3 V từ ngoài là sai mức |
| 23, `AF-GND` | Bỏ trống | GND | Đường về của mô-tơ lấy nét |
| 24, `AFVDD` | Bỏ trống | 2,8 V từ `U4`, qua hạt ferrite và tụ 10 µF | Nguồn mô-tơ lấy nét |

- Điện trở kéo lên của `CAM_SIOD`, `CAM_SIOC` và `CAM_RESET` phải nối lên 2,8 V.
- `U4` (`ME6211C28`) nuôi cả ba nhánh 2,8 V. Riêng cảm biến lấy tối đa 112 mA ở VGA và 180 mA ở 5 MP. Hãng không ghi dòng của mô-tơ, nên phải đo.
- Giữ chân hàn của `U5`. Nếu đo chân 10 không thấy khoảng 1,5 V thì mới lắp `TLV70215DBVR` (1,5 V).
- Xung `CAM_XCLK` giữ 20 MHz. Espressif từng ghi nhận nhiễu sọc trên `OV5640` khi chạy 22 MHz.
- Đổi `J2` sang `XF2M-2415-1A` của Omron, loại có tiếp điểm ở cả hai mặt. Sau khi quay đầu, tiếp điểm của cáp ngửa lên, nên đầu tiếp điểm dưới như hiện nay không bắt được. Footprint khác `FH12`, phải vẽ mới và kiểm vị trí chân 1.

### Cáp và cơ khí

| Mục | Giá trị |
|---|---|
| Thân camera | 8,5 × 8,5 mm, cao 5,4 mm |
| Chiều dài cả module | 70,5 mm, trong đó cáp từ mép thân tới đầu cắm là 62 mm |
| Phần cáp tự do sau khi cắm | 58,5 mm, tính cắm sâu 3,5 mm |
| Bề rộng cáp | 6 mm, đầu cắm 12,5 mm |
| Đóng nắp | Cáp đi vừa sát vách phải, góc bo 6 mm, cách vách khoảng 1,2 mm |
| Mở nắp 45° | Đường ngắn nhất cần 51,3 mm, còn dư 7 mm |
| Mở nắp 60° | Đường ngắn nhất cần 54,4 mm, chỉ còn dư 4 mm |

Không mở nắp quá 40° khi cáp còn cắm. Muốn mở hẳn thì rút cáp ở `J2` trước. `XF2M` chịu 20 lần cắm rút, đủ cho lắp và bảo trì.

Hình lên thẳng khi cáp ra bên phải, theo hình hướng chụp trên bản vẽ. Firmware xoay ảnh 90°.

`OV5640` nóng khi chạy lâu. Dán tản nhiệt nhỏ 7 × 6 × 7 mm đi kèm vào lưng camera, chạy ở cỡ VGA, và cho camera ngủ khi màn hình nghỉ. Chân `PWDN` không nối GPIO, nên firmware cho ngủ bằng lệnh qua `CAM_SIOD` và `CAM_SIOC`, rồi mới tắt `CAM_XCLK`.

## Board trong

Bản đồ án dùng kit và module, giữ nguyên bảng gán chân bên dưới. PCB riêng cho bản lắp thật nằm ở `../esp32s3-door-indoor/`, dùng lại phần module, USB-C, `RESET` và `BOOT` của board ngoài. Board 2 lớp, tối đa 80 × 100 mm.

| Khối | Yêu cầu |
|---|---|
| Nguồn vào 12 V | Cầu đấu vít, cầu chì tổng, chống ngược cực, TVS |
| Nhánh 12 V ra cáp | PTC 1,1 A riêng, để chập ngoài cửa không làm tắt board trong |
| Nguồn 5 V và 3,3 V | `AP63205WU-7`, rồi LDO 3,3 V. Schottky tách `VBUS` như board ngoài |
| Relay | `SRD-05VDC-SL-C`, MOSFET `AO3400A`, diode ngược, LED. Cổng MOSFET kéo xuống 10k |
| Cầu đấu khoá | COM, NO, NC. Đường đồng 1,5 mm, chỉ dùng 12 V DC, chịu 2 A |
| Báo mất điện | Chia áp 33 kΩ và 10 kΩ từ 12 V **trước** bộ lưu điện, thêm tụ 100 nF |
| RS-485 | Như board ngoài, thêm hai trở phân cực 390 Ω để đường truyền có mức xác định khi rảnh |
| Báo hiệu | Còi 5 V và một LED: sáng đều khi bình thường, nháy chậm khi chạy pin, nháy nhanh khi báo động |
| Cảm biến cửa | Công tắc từ, cửa đóng thì tiếp điểm đóng. Kéo lên 10k, thêm tụ 100 nF |
| Đồng hồ | `DS3231` có pin `CR2032`, giữ giờ khi hết điện |
| Mạng dây | `W5500` và đầu RJ45 có biến áp cách ly |
| Nút xác nhận | Một nút nhấn, dùng để tắt báo động, vào chế độ bảo trì và xác nhận đăng ký |

![Sơ đồ đấu nối kit ESP32-S3 trong nhà với các module và số GPIO](hinh/dau-noi-trong-nha.svg)

*Hình 6. Đấu nối phần trong nhà ở bản đồ án.*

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

*Hình 7. Đường nguồn. Công suất là ước tính, chưa đo.*

| Tình huống | Hệ thống phải làm |
|---|---|
| Mất điện lưới | Chuyển sang pin mà không board nào khởi động lại. Còi kêu ngắn một lần, LED nháy chậm |
| Đang chạy pin | Khuôn mặt, PIN, tamper và báo động vẫn hoạt động. Camera và màn hình tắt sau 10 giây không chạm, chạm vào thì bật lại |
| Hết pin | Relay nhả, cửa vẫn khoá. Ngoài dùng chìa, trong dùng cần gạt |
| Có điện lại | Tự về bình thường. Cờ báo động và số lần sai PIN vẫn còn |

Bộ lưu điện phải có ngõ ra ổn định 12 V, chịu ít nhất 2 A (hai board và khoá lấy tối đa khoảng 1,7 A), pin từ 27 Wh và mạch bảo vệ pin.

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

*Hình 8. Phác thảo bố cục trang giám sát. Địa chỉ, tên và giờ trong hình là ví dụ.*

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

### Điểm yếu của board ngoài hiện tại

| Đo trên board hiện tại | Vì sao dễ trượt | Phải sửa |
|---|---|---|
| `CAM_XCLK` 20 MHz dài 53 mm, có 2 via, không có trở nối tiếp | Hài của xung nhịp phát xạ từ dây dài | Đi hết ở mặt trên, ngắn nhất có thể, thêm trở 33 Ω sát `U1` |
| `LCD_SCL` 20 MHz đi tiếp vào cáp màn hình 200 mm, cả cáp chỉ có một sợi GND | Cáp thành anten | Dùng cáp dẹt 80 mm. Thêm trở 33 Ω sát `U1` cho `LCD_SCL`, `LCD_SDA`, `LCD_DC` |
| Khoảng 1,1 m dây tín hiệu và nguồn nằm ở mặt sau | Cắt vụn mặt GND, dòng về phải đi vòng | Dồn dây lên mặt trên. Mặt sau chỉ còn đoạn nhảy ngắn |
| Cả board chỉ có 23 via GND | Hai mặt GND nối nhau kém | Khâu via theo quy tắc bên dưới |
| `USB_D-` có 4 via, `USB_D+` có 2 via | Cặp dây lệch nhau | Hai dây đi song song, cùng số via, có via GND cạnh chỗ đổi lớp |

### Quy tắc cho cả hai board

| Phần | Quy tắc |
|---|---|
| Mặt GND | Mặt sau phải là GND liền. Không dây tín hiệu nào được chạy ngang khe hở của mặt GND |
| Via GND | Khâu quanh mép board và quanh vùng đổ đồng, cách nhau tối đa 7 mm. Mỗi via đổi lớp của xung nhịp phải có một via GND cạnh nó |
| Nguồn xung 12 V xuống 5 V | Tụ vào 100 nF và 10 µF đặt sát chân VIN và GND của `AP63205WU-7`, cùng mặt với chip. Vòng tụ vào, chip, GND phải nhỏ nhất |
| Nút SW | Đồng ngắn, vừa đủ dòng, không đi sang mặt sau. Cuộn cảm loại có che từ, đặt xa anten và đầu `J2` |
| Đầu vào 12 V | Thứ tự từ đầu nối: TVS, lọc LC hoặc hạt ferrite, tụ, rồi mới tới nguồn xung. Dây vào và dây ra của bộ lọc không chạy cạnh nhau |
| RS-485 | `SM712` đặt sát đầu nối. A và B đi song song, có GND liền bên dưới. Chừa chỗ cho cuộn lọc chế độ chung và một TVS thứ hai ở phía `SP3483` |
| Mạng dây | Cặp TX và RX đi 100 Ω vi sai, ngắn, `W5500` sát đầu RJ45. Không đổ đồng GND dưới biến áp. Chỉ có ở board trong |
| Đầu nối cáp | Mọi dây ra ngoài gom về một cạnh board. Không đi xung nhịp hay nút SW trong vùng này |
| Tụ lọc | Mỗi chân nguồn IC một tụ 100 nF, có via GND ngay cạnh chân tụ |
| Anten | Phần anten của module chìa ra khỏi mép board. Vỏ và dây cách anten ít nhất 15 mm nếu còn chỗ |
| Relay và khoá | Diode dập xung đặt sát cuộn relay. Diode của khoá lắp tại khoá. Dây khoá không chạy cạnh cáp RS-485 |
| Mép board | Xung nhịp cách mép ít nhất 5 mm |

Khoảng cách via 7 mm lấy từ một phần hai mươi bước sóng ở 1 GHz trong FR4. Mức 5 mm và trở 33 Ω là giá trị khởi đầu, phải chỉnh lại theo kết quả đo.

### Chỗ chờ linh kiện

Hai board phải có sẵn chân hàn cho các linh kiện sau, để sửa EMI mà không phải làm lại PCB:

- Cuộn lọc chế độ chung ở RS-485 và ở đường 12 V, lúc đầu nối tắt bằng trở 0 Ω.
- Mạch RC dập dao động ở nút SW, lúc đầu để trống.
- Hạt ferrite ở nguồn màn hình và ba nhánh 2,8 V của camera, lúc đầu lắp 0 Ω.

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

**Hình 9**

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

**Hình 10**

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

**Hình 11**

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
- Webcam và `OV5640` cho ảnh khác nhau, nên tỉ lệ nhận diện ở cửa có thể thấp hơn. Nếu phép thử ở mục Kiểm thử không đạt, bản sau có thể thêm chụp bổ sung bằng camera ngoài.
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

- Bỏ lỗ USB-C ở cạnh trên. Muốn nạp board ngoài qua USB thì phải mở nắp. Người bảo trì phải chuyển board trong sang `MAINTENANCE` trước, nếu không sẽ có báo động.
- Màn lắp xuôi, cổng cáp dẹt `P2` ở mép trên, sát ngàm nắp. Cáp dẹt 80 mm đủ để mở nắp 40°, giới hạn do chính cáp này đặt ra. Khi đóng nắp, cáp chỉ quay đầu một vòng, bán kính nhỏ nhất 9 mm, cách tản nhiệt camera 1,5 mm.
- Hàng 14 chân cắm có sẵn trên màn nằm ở mép dưới và để trống.
- Khung giữ camera rộng 8,9 mm cho thân 8,5 mm, mở sang bên phải cho cáp đi ra. Đường cáp và giới hạn mở nắp nằm ở mục Camera.
- Lỗ ống kính thu từ 8,5 mm xuống 7,5 mm để vòng mút trên camera tì kín vào nắp. Góc nhìn không bị che theo tính toán.
- Phía sau camera chừa chỗ cho tản nhiệt cao 7 mm.
- Lỗ dây ở mặt lưng phải thẳng với đầu nối cáp mới.
- Cáp phải có đoạn dư đủ để nhấc hộp khỏi tấm gá rồi rút đầu nối.

## Phương án đã loại

| Phương án | Lý do loại |
|---|---|
| Camera `OV2640` | Chỉ 2 MP và lấy nét cố định. Không tìm thấy bản cáp đủ dài có công bố bản vẽ |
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
| Tạo mẫu khuôn mặt ngay trên laptop | Laptop phải chạy đúng mô hình đã nén của ESP32-S3 thì mẫu mới so được |

## Chỉ tiêu kỹ thuật

Các mức dưới đây áp dụng cho board ngoài, đo khi đã đóng nắp hộp. Mỗi mức lấy giới hạn trong datasheet rồi trừ phần dư, hoặc suy từ phép tính ghi ở cột Căn cứ. Đây là mức của dự án, không trích từ tiêu chuẩn nào. Số trang là trang của file PDF.

Nhiệt độ lõi là nhiệt độ bên trong chip, cao hơn vỏ chip và cao hơn không khí quanh nó. Một linh kiện quá nhiệt khi vượt mức ở bảng này, kể cả khi chưa tự ngắt.

Ký hiệu linh kiện ở mục này theo mạch trong `devkit/`: `U3` là `AMS1117-3.3`, `U4` là `ME6211C28`, `U5` là `AP63205`, `U6` là `SP3485`, `U7` là `TPS26600`, `D4` là `SMBJ15CA`. `U5` ở mục Board ngoài và mục Camera là nguồn 1,3 V của mạch cũ, không phải con này.

| Mã | Hạng mục | Mức phải đạt | Căn cứ |
|---|---|---|---|
| CT-01 | Không khí trong hộp | Tối đa 60 °C khi không khí bên ngoài 45 °C | Module N16R8 chịu tới 65 °C: [ESP32-S3-WROOM-1](../datasheets/esp32/ESP32-S3-WROOM-1.pdf) tr. 3. Màn chịu tới 70 °C: [MSP3526](../datasheets/man-hinh/MSP3526_specification.pdf) tr. 6. Chừa 5 °C so với module |
| CT-02 | Lõi `U5` | Tối đa 110 °C | Hãng giới hạn 125 °C: [AP63205](../datasheets/nguon/U5_AP63205WU-7_C2071056.pdf) tr. 12. Chừa 15 °C |
| CT-03 | Lõi `U3` | Tối đa 110 °C | Hãng giới hạn 125 °C: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 5. Chừa 15 °C |
| CT-04 | Lưng camera | Phải dưới 60 °C, nên từ 50 °C trở xuống | Lõi cảm biến chạy tới 70 °C, ảnh chỉ ổn định tới 50 °C: [OV5640](../datasheets/camera/OV5640_sensor.pdf) tr. 165 |
| CT-05 | Dòng `+5V` chạy liên tục, gồm cả phần cấp cho `U3` | Tối đa 1,1 A | Ở 1,1 A mô phỏng nhiệt còn đạt CT-02 và CT-03, ở 1,5 A thì không. `U5` cấp được 2 A về điện: [AP63205](../datasheets/nguon/U5_AP63205WU-7_C2071056.pdf) tr. 15 |
| CT-06 | Dòng `+3V3` chạy liên tục | Tối đa 0,5 A | `U3` tỏa (5 − 3,3) × 0,5 = 0,85 W. Hãng chỉ bảo đảm tới 1,2 W: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 3, chú thích 2 |
| CT-07 | Dòng 12 V vào board | Dưới 0,95 A | `U7` với `R24` 12 kΩ bắt đầu giới hạn trong khoảng 0,95–1,05 A: [TPS2660](../datasheets/nguon/TPS2660_eFuse-12V.pdf) tr. 7 |
| CT-08 | Điện áp 12 V tại đầu vào board | Từ 9 V đến 15 V | `D4` chịu liên tục 15 V: [SMBJ15CA](../datasheets/nguon/D4_SMBJ15CA_C19077570.pdf) tr. 2. Mức 9 V theo bài thử Cáp ở mục Kiểm thử |
| CT-09 | `+5V`, kể cả lúc tải tăng đột ngột | Từ 4,70 V trở lên | `U3` ra cao nhất 3,399 V, cộng sụt áp tối đa 1,3 V: [AMS1117](../datasheets/nguon/U3_AMS1117-3.3_C6186.pdf) tr. 2–3 |
| CT-10 | `+3V3` | Từ 3,135 V đến 3,465 V | `U6` cần 3,3 V ±5%: [SP3485](../datasheets/rs485/U6_SP3485EN_C8963.pdf) tr. 2 |
| CT-11 | `+2V8` cấp cho camera | Từ 2,7 V đến 2,9 V khi chạy ổn định, không tụt dưới 2,60 V lúc tải tăng đột ngột | `AVDD` cho phép 2,6–3,0 V: [OV5640](../datasheets/camera/OV5640_sensor.pdf) tr. 166 |

Mô phỏng ngày 29/12/2026 mới cho số ước tính, vì dòng tải là giả định. Ở 1,1 A và không khí 25 °C, `U3` khoảng 75 °C, `U5` thấp hơn. Cộng 35 °C để quy về hộp 60 °C thì `U3` khoảng 110 °C, tức vừa chạm CT-03. Ở 1,5 A, `U5` lên khoảng 142 °C trong hộp 60 °C, không đạt CT-02. CT-11 chưa kết luận được, vì datasheet `U4` không ghi tốc độ đáp ứng.

Nếu dòng đo được vượt CT-05 hoặc CT-06 thì phải giảm tải hoặc sửa mạch nguồn, rồi đo lại. Hướng sửa đề xuất là thay `U3` bằng `AP63203`, hạ thẳng 12 V xuống 3,3 V.

Lõi chip không đo trực tiếp được nên bài thử đo vỏ. Chênh lệch giữa lõi và vỏ của `U5` khoảng 39 °C/W × 0,35 W = 14 °C (AP63205 tr. 4), của `U3` khoảng 15 °C/W × 0,85 W = 13 °C (AMS1117 tr. 3).

## Kiểm thử

| Phần | Cách kiểm | Đạt khi |
|---|---|---|
| Mạch board ngoài | ERC, DRC và `tests/check_devkit.py` | 0 vi phạm, 0 lỗi DRC, 0 dây chưa nối |
| Board ngoài | Kiểm netlist | Không còn net `RELAY` hay `LOCK_*`, đúng chân RS-485 |
| Relay lúc khởi động | Đo chân điều khiển relay bằng máy hiện sóng, 50 lần bật nguồn và 50 lần reset | Relay không đóng lần nào |
| Giao thức | Test chạy trên máy tính: phát lại, sửa 1 bit, sai khoá, trễ quá 100 ms, trùng mã sự kiện | Không trường hợp nào làm relay đóng |
| Tamper | Nhả công tắc, rút đầu cắm, 20 lần mỗi kiểu | Báo động trong 500 ms |
| Cáp | Chạy 24 giờ với cáp sẽ dùng (đồ án là 2 m), màn hình sáng tối đa | Không lần nào vào `ALARM`, điện áp vào board ngoài từ 9 V trở lên |
| Chìa và cần gạt | Rút hết nguồn, mở bằng chìa từ ngoài và cần gạt từ trong, 20 lần mỗi kiểu | Lần nào cũng mở được, thả ra thì chốt khoá lại |
| Mất điện | Rút nguồn 12 V 20 lần, trong đó 5 lần đúng lúc đang mở khoá | Không board nào khởi động lại, không báo động giả, LED báo chạy pin |
| Thời gian chạy pin | Sạc đầy, rút điện, để màn hình luôn bật | Từ 2 giờ trở lên. Khi hết pin, cửa vẫn khoá |
| Nhật ký ra vào | Mở bằng khuôn mặt, chìa, cần gạt, 20 lần mỗi kiểu | Đủ mọi lần, đúng người hoặc đúng loại, giờ lệch không quá 2 giây |
| Nhật ký khi mất điện | Ngắt nguồn 50 lần trong lúc đang ghi | Chỉ có thể mất bản ghi đang ghi, các bản ghi khác còn nguyên |
| Nhật ký đầy | Ghi 20.000 sự kiện giả | Vẫn ghi tiếp, còn ít nhất 16.000 sự kiện mới nhất |
| Trang giám sát | Gọi mọi địa chỉ khi chưa đăng nhập, thử sai mật khẩu, tìm lệnh mở cửa | Không lộ dữ liệu, bị khoá sau 5 lần, không có lệnh mở cửa |
| Quá tải mạng | Gửi dồn dập vào cổng mạng trong lúc mở cửa và cạy hộp | Vẫn mở được cửa, vẫn báo động trong 500 ms |
| Nguồn camera | Đo chân 4, 10, 11, 24 của `J2` khi camera đang chạy và lấy nét | Chân 4, 11, 24 từ 2,7 V đến 2,9 V, chân 10 từ 1,43 V đến 1,57 V |
| Camera ở một cánh tay | Đứng ở 50, 65 và 70 cm, ban ngày và ban đêm có đèn hiên, 10 lần mỗi khoảng cách | Mặt nằm trọn trong khung, lấy nét xong trong 2 giây, phát hiện được mặt |
| Nhiệt board ngoài | Đóng nắp, đặt trong không khí 45 °C, chạy 8 giờ với màn sáng tối đa, camera và RS-485 chạy liên tục. Gắn cảm biến nhiệt vào không khí trong hộp, vỏ `U5` và tai tản nhiệt `U3` | Không khí trong hộp tối đa 60 °C (CT-01). Vỏ `U5` và tai `U3` tối đa 95 °C, tương ứng lõi 110 °C (CT-02, CT-03). Không khởi động lại |
| Dòng và điện áp nguồn | Đo dòng 12 V, `+5V`, `+3V3` khi màn, camera, lấy nét và nhận diện cùng chạy. Đo `+5V`, `+3V3`, `+2V8` bằng máy hiện sóng lúc camera bật và lúc lấy nét | Đạt CT-05 đến CT-11 |
| Nhiệt camera | Chạy liên tục 30 phút khi đóng nắp | Lưng camera dưới 60 °C, ảnh không ám màu |
| Cáp camera | Lắp camera thật, mở nắp tới 40° rồi đóng 20 lần, xem hình sau mỗi lần | Hình không mất, không sọc, cáp không gấp nếp, ống kính không lệch |
| Cáp màn | Lắp màn thật, mở nắp tới 40° rồi đóng 20 lần | Hình và cảm ứng không mất, cáp không gấp nếp, không chạm tản nhiệt camera |
| Mức điện áp cảm ứng | Đo chân 10 và 12 của `J3` khi màn đã có điện | Không quá 3,4 V |
| Màn cảm ứng | Bấm 4 góc và giữa màn, nhìn nghiêng từ bốn phía | Bấm đúng chỗ, chữ vẫn đọc được |
| Nhiệt độ khoá | Mở 5 giây, nghỉ 10 giây, lặp lại 20 lần | Vỏ cuộn dây dưới 60 °C |
| Layout EMI | Kiểm trên board: chiều dài và via của xung nhịp, khoảng cách via GND, khe hở mặt GND | Đúng mọi quy tắc ở mục Layout chống nhiễu |
| Phát xạ sơ bộ (bản lắp thật) | Đầu dò trường gần và máy phân tích phổ, cáp 20 m, camera và màn hình chạy hết mức | Tìm ra và ghi lại các đỉnh nhiễu trước khi gửi mẫu |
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

1. Mua một camera `114993115`, đo thân, cáp và chiều tiếp điểm. Cùng lúc sửa board ngoài, sau khi sao lưu vào `.local/backup/`.
2. Ghép phần trong nhà từ kit và module, kiểm relay không đóng lúc khởi động.
3. Viết giao thức và test trên máy tính, rồi chạy thử giữa hai kit phát triển.
4. Đo linh kiện thật, rồi xuất file sản xuất board ngoài khi bước 3 đạt.
5. Làm nhật ký, trang giám sát và đăng ký từ laptop, chạy test ghi nhật ký và test phiên đăng ký trên máy tính trước.
6. Lắp khoá và bộ lưu điện, chạy đủ các bài kiểm thử không ghi "bản lắp thật".
7. PCB board trong chỉ vẽ khi làm bản lắp thật.
