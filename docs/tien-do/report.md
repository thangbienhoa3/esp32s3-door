# Báo cáo board Door face terminal

Cập nhật 01/01/2027. Board ngoài của khoá cửa nhận diện khuôn mặt: `devkit/Door_face_terminal`, PCB 2 lớp 60 × 80 mm, nối với kit ESP32-P4-NANO bằng hai cáp dẹt 2×13. Sơ đồ và PCB đã vẽ xong, **chưa đặt hàng**. Trang 3D đã đổi sang mạch P4 và đưa lên mạng. Hộp mới đã vẽ chi tiết, chưa in; firmware P4 chưa viết. Báo cáo của mạch dùng ESP32-S3-CAM còn trong lịch sử git (`e4c4214`).

## Cấu hình

- **Màn:** MSP4031, 4.0 inch, 320 × 480, ST7796S, cảm ứng điện dung FT6336U, cấp 3,3 V.
- **Camera:** OV5647 tiêu cự 3,6 mm, cắm thẳng cổng CSI của kit, không qua PCB.
- **Nguồn:** 12 V vào J4, qua D4 và U7 (TPS26600, giới hạn khoảng 1 A), xuống 5,1 V (U5, LMR33630), 3,3 V (U3).
- **Ra bộ trong nhà:** RS-485 (U6) qua cầu chì tự phục hồi F1, F2. Relay khoá nằm ở bộ trong nhà.
- **Tamper:** hai công tắc, đọc chung bằng ADC ở GPIO20.

## MACH-4

**Hai hộp dùng cáp bốn lõi dài khoảng 1 m, hai đầu lắp sẵn phích.** Giữ J4 và R24 12 kΩ. [Sơ đồ đấu dây](../ky-thuat/pinmap.md#j4-cáp-ra-bộ-trong-nhà) dùng hai lõi đồng 22 AWG cho nguồn, một đôi xoắn 120 Ω cho RS-485. Khi thử lần đầu, đặt tải kit 0,8 A và U3 0,30 A. Cần đo tải thật khi màn hình, camera và nhận diện cùng chạy.

### Nguồn qua cáp 1 m

[80 ca ngspice](../kiem-thu/2027-01-01-j4-1m-ngspice.csv) gồm nguồn 9, 12 và 15 V, tải đều, khởi động, tăng tải và tình huống nguồn 12 V sụt xuống 6 V trong 10 ms. Bảng lấy nguồn 12 V trước cáp. J4 và dòng vào là kết quả tải đều. Điện áp cuối bảng là mức thấp nhất tại kit khi tải tăng từ 0,3 A trong 2 µs và U5 ở cận thấp.

| Đường nguồn | Tải kit quy đổi | J4 | Dòng vào | Kit khi tăng tải |
|---|---:|---:|---:|---:|
| KiCad D3 | 0,8 A | 11,891 V | 0,530 A | 4,524 V |
| KiCad D3 | 1,0 A | 11,870 V | 0,630 A | 4,487 V |
| KiCad D3 | 1,3 A | 11,839 V | 0,784 A | 4,429 V |
| KiCad D3 | 1,7 A | 11,795 V | 0,994 A | 4,349 V |
| Cuprio U8 | 0,8 A | 11,895 V | 0,509 A | 4,796 V |
| Cuprio U8 | 1,0 A | 11,876 V | 0,604 A | 4,752 V |
| Cuprio U8 | 1,3 A | 11,845 V | 0,750 A | 4,683 V |
| Cuprio U8 | 1,7 A | 11,804 V | 0,952 A | 4,588 V |

Giả định mỗi lõi nguồn 0,053 Ω/m. Hai chiều cộng lại 0,106 Ω, nối tiếp nội trở nguồn 0,1 Ω. Với U8 ở 1,7 A, riêng dây mất khoảng 0,101 V. So với cáp 20 m dùng ba đôi nguồn trước đây, J4 tăng từ 10,72 lên 11,80 V. Dòng vào giảm từ 1,051 xuống 0,952 A, vẫn sát mức phải dưới 0,95 A. Khi tăng tải, dòng vào đạt đỉnh 1,051 A. Cả hai bản đều có nguy cơ U7 ngắt ở tải cao này và đều mất áp khi nguồn sụt sâu. Nguồn đặt đúng 9 V trước dây cho J4 dưới 9 V khi có tải.

Ngspice dùng cáp dẹt 40 mΩ, U3 lấy 0,30 A, hiệu suất U5 90%, tải kit quy đổi theo công suất ở 4,75 V. Mô hình U8 dùng 60 mΩ, đường đồng hai phía 18,68 và 14,96 mΩ, thêm C30 và C31 còn 0,6 µF mỗi tụ. Chưa tính điện trở PTC và tiếp điểm thực. Trong CSV, `dc` là tải đều, `step` là bước tải, `start` lấy cực trị sau 12 ms và `sag` là sụt nguồn. Cột `trip_estimate` xét toàn khoảng khởi động hoặc sau 3 ms ở các ca khác. Mô hình chỉ đánh dấu thời gian quá dòng. Điện áp sau thời điểm dự đoán ngắt không còn đại diện cho mạch thật.

### Dữ liệu RS-485

Ở 115200 baud, đôi xoắn 1 m có trở kháng giả định 120 Ω, điện trở 0,084 Ω mỗi lõi và trễ đường dây 5 ns. Bo trong nhà ESP32-S3-Relay-1CH có hai trở phân cực 4,7 kΩ. Để hở cầu nối 120 Ω trên bo thì điện áp vi sai lúc nghỉ nằm trong khoảng 1,79–1,91 V qua 2.000 mẫu; cắm cầu nối thì chỉ còn 0,04 V, dưới ngưỡng 0,2 V. Với chuỗi 10 bit thử và cầu nối hở, điện áp giữa bit đúng cực tính và có biên độ thấp nhất 3,127 V. Mẫu cuối chưa qua ngưỡng 0,2 V nằm cách cạnh phát khoảng 12,1 ns. Mô hình coi hai đầu chung GND, trong khi RS-485 trên bo cách ly. Bước tính là 1 ns. Vẫn cần thử nhiễu khi khoá đóng và chạy liên tục 24 giờ.

### Điều kiện ngắt của U7

Với MODE hở, [TPS2660 tr. 7–9, 22–23](../datasheets/nguon/TPS2660_eFuse-12V.pdf) quy định chế độ cầu dao. Mức 0,95–1,05 A thuộc chế độ giới hạn dòng chủ động. CI nội suy ngưỡng ngắt thấp khoảng 0,87 A với 12 kΩ và 1,42 A với 7,5 kΩ từ hai điểm của TI. CI lấy gần đúng dòng điển hình bằng 12/R24 − 0,03 A (R24 tính bằng kΩ) theo bảng tr. 7. Công thức 4 trên bản PDF có dấu cộng. Không dùng các giá trị xấp xỉ này để bảo đảm ngưỡng ngắt.

### Đối chiếu trên Cuprio

[Board Cuprio](https://cuprio.dev/app/connect/ffdca114-6f15-44bf-8ae6-3356dfc95e7b) bản 29 dùng U8. [Bốn mức tải và nhiệt](../kiem-thu/2027-01-01-j4-1m-cuprio.csv) được thử bằng cách điều chỉnh điện áp cấp cho tới khi J4 khớp 12 V − 0,206 Ω × dòng vào trong phạm vi 6 mV. Mô hình nguồn Cuprio đã có khoảng 0,05 Ω, nên chỉ trừ thêm 0,156 Ω × dòng vào ở mỗi lượt. Cách này chỉ mô phỏng tải đều. Ngspice mô phỏng trực tiếp điện trở dây khi tải thay đổi.

Ở mức đặt 1,7 A, Cuprio cho J4 11,81 V và dòng vào 0,937 A. Ngspice cho 11,804 V và 0,952 A. Hai giá trị dòng nằm hai phía giới hạn CT-07. Hai mô hình dùng tải và hiệu suất khác nhau. Chưa thể kết luận đạt. Cuprio chưa kiểm chứng được thời điểm ngắt và tự thử lại của U7.

**Bản 31, J5 không hàn, 01/01/2027.** Chạy lại bốn mức tải: điện áp tại kit và nhiệt độ U5, U3, U7, U8 trùng bảng cũ, dòng vào thấp hơn 3 mA (0,501 / 0,595 / 0,739 / 0,934 A). Bộ phép thử mặc định cho kết quả giống hệt bản 30, nên chênh 3 mA không do J5; chưa rõ nguyên nhân. Tám phép thử ở tải đầy không chạy được vì Cuprio hết giờ. Cuprio cảnh báo đấu ngược J4 vì mô hình không tính phần chống ngược cực có sẵn trong U7; phải thử trên board thật.

**Bản 33, sửa layout chống nhiễu, 01/01/2027.** Thêm C32 10 µF ở `VIN`, dời `LCD_SCL_R`, thêm 10 via GND cho khớp KiCad. 155/155 kết nối, 0 lỗi chặn, vẫn hai cảnh báo cũ. Ở tải nhẹ, nhiễu dội về nguồn 12 V tại 400 kHz giảm từ 12,3 còn 6,3 dBµV. Phát xạ của U5 qua cáp vẫn thấp hơn giới hạn Class B khoảng 29 dB; mô hình không báo riêng xung nhịp màn. Các phép thử ở tải đầy vẫn không chạy được vì Cuprio hết giờ. Nhiệt ở ca nặng nhất (kit 1,7 A, hộp 60 °C, hiệu suất U5 90%) không đổi: U5 127 °C, U3 99 °C. Đồ thị của TI cho U5 khoảng 94–95% ở 25 °C; tính 93% thì U5 còn khoảng 109 °C (chạy ở bản 31).

**Bản 34, soát lỗi, 01/01/2027.** Chỉ sửa bản sao Cuprio cho khớp KiCad: pad lỗ tản nhiệt U7 từ 0,5 lên 0,6 mm (vành 0,20 mm), đặt tên chân D5 theo datasheet SM712 (chân 1, 2 là hai dây, chân 3 là chung). 155/155 kết nối, 0 lỗi, JLCPCB và PCBWay không báo lỗi gia công. Khai dòng đầy tải (12 V 0,95 A, `+5V` 2 A, `KIT_5V` 1,7 A, `+3V3` 0,37 A): dây nóng thêm tối đa 4 °C, sụt áp tối đa 37 mV, via mang nhiều nhất 2,0 A so với giới hạn 3,0 A. Các phép thử ở tải đầy vẫn không chạy được vì Cuprio hết giờ.

**Bản 39, vát góc dây, 01/01/2027.** Vát 45° mọi góc dây từ 90° trở xuống mà Cuprio báo (26 góc, rồi 4 góc nữa ở `KIT_5V`, `EF_RTN` và `+5V`), làm trong KiCad trước rồi làm y hệt trên Cuprio. Chỗ thường vát 0,5 mm, chỗ chật vát ngắn hơn. Kết nối và bề rộng dây giữ nguyên. Kết quả: KiCad ERC 0, DRC 0, 0 dây hở; Cuprio 155/155 kết nối, 0 lỗi, 0 cảnh báo, JLCPCB và PCBWay không báo lỗi gia công. Trong `fab/devkit/` chỉ hai lớp đồng đổi.

Đối chiếu với phương án cũ trong [612 ca ngspice](../kiem-thu/2027-01-01-mach4-ngspice.csv) và [24 ca Cuprio](../kiem-thu/2027-01-01-mach4-cuprio.csv). Các phép thử cũ dùng cáp CAT5e hoặc đặt điện áp trực tiếp tại nguồn.

### Nhiệt ở không khí 60 °C

Cuprio tính trên PCB có U8. Nhập riêng tổn hao U5 theo hiệu suất giả định 90%, U3 là 0,54 W, U7 và U8 theo tải mô phỏng. Điện áp đặt lần lượt 11,921, 11,907, 11,884 và 11,854 V. Cột U8 là nhiệt độ mặt board vì mô hình thiếu thông số nhiệt của vỏ.

| Kit | Tổn hao U5 | Lõi U5 | Lõi U3 | PCB tại U8 |
|---|---:|---:|---:|---:|
| 0,8 A | 0,623 W | 98 °C | 93 °C | 79 °C |
| 1,0 A | 0,737 W | 104 °C | 95 °C | 82 °C |
| 1,3 A | 0,907 W | 114 °C | 96 °C | 89 °C |
| 1,7 A | 1,133 W | 127 °C | 99 °C | 98 °C |

U5 vượt mục tiêu 110 °C ở hai mức tải cao. Cần đo hiệu suất và nhiệt trong hộp, kể cả tụ X5R gần U5. Với D3, bước tải lên 1 A đã có thể làm điện áp kit còn 4,487 V dù tải đều đạt. Vì vậy không coi 1 A là mức tải đã xác nhận cho cả hai mạch.

### Kiểm tra trước khi sản xuất

- KiCad 10.0.8 kiểm cả hai trị số trên cùng sơ đồ và PCB, 0 lỗi ERC, DRC, 0 dây hở và 0 sai lệch sơ đồ. Đã trả R24 về 12 kΩ, giữ nguyên file sản xuất. Tác vụ nguồn của CI với netlist 7,5 kΩ đạt `MP-CAU-DAO`, vẫn trượt `MP-TAI-NHAY`.
- CI cục bộ trên bản KiCad 12 kΩ có 59 mục đạt, 2 không đạt, 6 chưa xác minh, 1 cảnh báo chữ in và 0 lỗi công cụ. `MP-J4-1M` đạt ở tải đều 1 A, J4 còn 11,870 V và dòng vào 0,630 A. Hồ sơ PR trả mã 0 vì đã ghi nhận MACH-3 và MACH-4. Hồ sơ release trả mã 1, chặn sản xuất.
- Cuprio bản 30 chỉ thêm ghi chú. Đủ 153/153 kết nối. Còn 26 góc dây từ 90° trở xuống và thiếu tên chức năng chân D5. Kiểm tra JLCPCB báo vành đồng U7.17 chỉ 0,15 mm so với 0,18 mm yêu cầu. Bản KiCad có 0,20 mm. Chưa dùng bản Cuprio để đặt hàng.

## Kết quả kiểm tra

**Bản KiCad dùng U8, 01/01/2027.** ERC 0, DRC 0 lỗi, 0 cảnh báo, 0 dây hở. 55 linh kiện, 213 chân. `check_devkit.py` đạt 52/52. `jlcpcb.py`: 10 mã đạt, 1 cảnh báo `JLC-IN` (nét in 0,12 mm, chữ in sát pad J10, J12). `MP-TAI-NHAY` đạt, kit lấy tới 2,04 A vẫn còn từ 4,5 V. `MP-CAU-DAO` chưa đạt: nguồn 12 V chỉ tới 1,51 A, dưới trần 1,7 A. Các mục "KiCad D3" trong báo cáo này là số của bản trước.

[Báo cáo ban đầu ngày 30/12/2026](../kiem-thu/2026-12-30-mach-p4-nano.html) ghi nhận tình trạng trước khi sửa U7 và chữ in. Các kết quả bên dưới là mốc đối chiếu của bản KiCad dùng D3 ngày 31/12/2026, trừ các mục ghi rõ ngày chạy lại.

- KiCad báo 0 lỗi ERC, 0 lỗi và 0 cảnh báo DRC, 0 dây hở. Phần lớn chân khai là passive nên cần kiểm thêm bảng chân. `python3 tests/check_devkit.py` đạt 52/52 phép kiểm tự động, gồm 37 phép kiểm chung và 15 phép kiểm tĩnh bổ sung cho P4.
- Đặt JLCPCB hàn linh kiện thì tải lên `fab/devkit/Door_face_terminal-bom-jlcpcb.csv` và `Door_face_terminal-cpl-jlcpcb.csv`, không dùng `-bom.csv` và `-pos.csv`. `--ghi-ma` tự sinh hai file này. Vẫn phải soát chân 1 và góc xoay trên hình xem trước của JLCPCB.
- Trong [25 mục hướng dẫn P4](../ky-thuat/quy-tac-espressif.md), 10 mục cần kiểm riêng trên kit, firmware hoặc khi lắp ráp. Với 15 mục còn lại, [bảng phạm vi kiểm thử](../ky-thuat/yeu-cau-kiem-thu.md#6-esp32-p4) phân biệt kết quả đọc từ file với các điều kiện cần đo. Chẳng hạn, mạch có trở kéo xuống ở GPIO53 nhưng cần đo chân DE lúc reset để xác nhận bộ phát RS-485 vẫn tắt.
- U7 có 12 pad tản nhiệt đường kính 0,60 mm với lỗ 0,20 mm. Vành đồng tăng từ 0,15 lên 0,20 mm. Khi thử lại kích thước cũ, quy tắc mới bắt đúng 12 lỗi. Không đổi vị trí linh kiện, 554 đoạn dây và 218 via. Cuprio chấp nhận phép thử hình học trên bản 8 với 142/142 kết nối. Phép thử không lưu thay đổi lên Cuprio.
- Chạy lại với cáp 1 m ngày 01/01/2027, `python3 tests/logic.py` đạt 37/37 tình huống và bắt được 8/8 lỗi cấy vào netlist. Hai tình huống quá tải đạt vì phát hiện đúng điều kiện bất lợi. Khi yêu cầu 2 A trên đường 5 V, mô hình cho 3,84 V sau D3 ở nguồn 9 V và dòng vào 0,992 A ở nguồn 12 V. Đây là kết quả tại cuối bước mô phỏng, chưa mô tả chu kỳ tự ngắt của U7.
- [Bảng tải thử](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#tải-thử-trước-khi-có-số-đo-phần-cứng) giữ giới hạn dòng vào dưới 0,95 A. Với nguồn 12 V, tải tổng 1,80 A, trong đó U3 cấp 0,30 A, Cuprio ước tính D3 khoảng 117 °C, U3 và U5 khoảng 102 °C ở nhiệt độ trong hộp 60 °C. Ở 13 V và 2 A, U5 lên khoảng 109 °C, sát ngưỡng 110 °C của dự án.
- `python3 tests/simulate.py` quét 30 ca tải bước. Khi tăng từ 0,50 lên 1,80 A, điện áp thấp nhất trước D3 là 4,784 V. Nếu lấy sụt áp D3 bằng 0,30 V + 0,05 Ω × 1,50 A theo mô hình trong `logic.py`, đầu cáp chỉ còn khoảng 4,41 V. Đây là ước tính kết hợp hai mô hình, chưa tính cáp và tụ trên kit. Cần đo CT-12 bằng máy hiện sóng ngay tại kit trước khi chốt tải.

![Mặt trước bên trái và mặt sau bên phải, nhìn từ phía lắp ráp từng mặt](../kiem-thu/2026-12-30-p4-pcb.png)

## Chi phí

Cuprio ước tính theo giá JLCPCB ngày 30/12/2026, chưa gồm vận chuyển và thuế. Phần lớn là phí nạp linh kiện "extended" (3,07 USD mỗi loại mỗi đơn), không phải tiền linh kiện.

| Cách đặt | Cả đơn | Mỗi board có linh kiện |
|---|---|---|
| Trước khi tối ưu, 5 board, JLCPCB hàn hết | 85,53 USD | 17,11 USD |
| Đổi R25, R26 sang loại basic (đã làm) | 82,47 USD | 16,49 USD |
| Thêm: tự hàn J4, J5, J6, J7, J10, J12 | khoảng 57,7 USD, chưa gồm đầu cắm mua rời | khoảng 11,5 USD |

- C1 giữ `CL10B224KB8NNNC`: LMR33630 yêu cầu 220 nF X7R, không có loại basic cùng cỡ.
- U5, U7, L1, F1, F2, J3 không có loại basic thay thẳng được. U7 đắt nhất (1,62 USD) nhưng giữ việc giới hạn dòng và chống ngược cực.

## Chưa làm, chưa kiểm

- Chưa có board, kit, màn hay camera thật để đo.
- FB1 đã đổi sang TDK `MPZ2012S101AT000`, 4 A, ngày 31/12/2026 (`MACH-1`). Nhiệt của FB1 chưa đo.
- Hộp mới đã vẽ chi tiết trong `enclosure/`, chưa in vì chờ đo hàng thật. Firmware cho P4 chưa viết.
- Các mục còn mở: [kế hoạch chung](ke-hoach.md).

## Rủi ro

- **Cáp dẹt cắm ngược ở phía kit:** 5 V có thể vào thẳng GPIO và làm hỏng chip. Đo thông mạch trước khi cấp điện.
- **5 V tại kit:** ước tính khoảng 4,65 V khi tải đều, có thể còn khoảng 4,41 V khi tải nhảy, dưới mức 4,5 V mà kit cần (`MACH-3`).
- **USB và 12 V:** cắm USB vào kit khi chưa có 12 V thì dòng có thể chạy ngược vào U6 và màn. Cấp 12 V trước.
- **Khoá cửa:** chỉ dùng khoá 12 V một chiều ở bộ trong nhà, không đưa điện 220 V vào hộp nào.
- **Thông số xưởng cần người dùng xác nhận:** via 0,6/0,3 mm, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe từ 0,2 mm, dày 1,6 mm.
