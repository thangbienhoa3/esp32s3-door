# Nguồn ESP32-P4-NANO · 01/01/2027

Đã thay D3 trên board Cuprio hiện có bằng U8 LM66200DRLR (C3235556). Bản xuất KiCad 25, bản 26 thêm ghi chú. Chưa dùng để đặt PCB. Bản gốc trong devkit và fab vẫn dùng SSL34.

## So sánh ở cùng điều kiện

Nguồn 12 V, U3 lấy 0,30 A, tải kit từ 0,30 A tăng trong 2 µs. Mô hình tải công suất không đổi lấy 4,75 V làm chuẩn. Trị số A là mức đặt quy đổi. U5 danh định 5,10 V, cận thấp 4,944 V. Cáp cả hai chiều 40 mΩ. Tụ còn 60% danh định. Các cột là V thấp nhất tại kit trước khi xét việc U7 ngắt.

| Phương án | 1,3 A danh định | 1,3 A cận thấp | 1,7 A danh định | 1,7 A cận thấp |
|---|---:|---:|---:|---:|
| SSL34 ban đầu |4,593|4,429|4,517|4,349|
| C28 và C29 từ 22 lên 47 µF, tổng từ 98 lên 148 µF |4,623|4,460|4,560|4,394|
| R25 giả định 84 kΩ để ra 5,20 V |4,698|4,530|4,623|4,453|
| Cáp còn 20 mΩ |4,621|4,457|4,555|4,388|
| LM66200 giả định 60 mΩ |4,893|4,729|4,818|4,651|

Tăng tụ giảm sụt áp ngắn, vẫn mất điện trên D3. Phải xét điện dung thực dưới điện áp DC, dòng nạp và đáp ứng vòng điều khiển. Tăng U5 cho thêm khoảng 0,10 V nhưng U3 tỏa thêm khoảng 30 mW ở 0,3 A, điện áp ra phía cao có thể lên 5,36 V trước D3 theo cùng dung sai. Giảm điện trở cáp một nửa chỉ tiết kiệm khoảng 34 mV ở dòng cố định 1,7 A. Cả ba cách giữ nguồn nhiệt D3.

LM66200 giảm tổn hao tại phần tử chặn dòng ngược. Hai đầu ra 2,7 nối KIT_5V. Chân 3 nhận +5V, chân 1,4,5,6 nối GND. R27 100 kΩ kéo ST lên +5V. C30 và C31 1 µF đặt hai phía. [TI, mục 6.5](https://www.ti.com/lit/ds/symlink/lm66200.pdf) nêu 60 mΩ ở 5 V, 200 mA tới 105 °C. Dùng ở 1,7 A là ngoại suy. Mô hình ngspice chỉ xấp xỉ nhánh dẫn thuận, chưa tái hiện đóng ngắt, khởi động mềm hoặc thời gian chặn dòng ngược.

## Đối chiếu bản đã đi dây

- CI release cục bộ của bản D3 có 47 mục đạt, 2 không đạt, 6 chưa xác minh. Với mỗi phương án, chạy riêng tác vụ nguồn qua run_job và collect của CI, dùng mô hình biến thể tách khỏi mã nguồn. 60 ca trong base, cap, volt, cable và lm.csv. Không có kết quả toàn bộ CI xanh cho U8.
- stress.csv gồm 24 ca kiểm lại với netlist mới, bước tính 0,5 µs, hai tụ mới và điện trở toàn đường +5V 18,68 mΩ, KIT_5V 14,96 mΩ do Cuprio ước lượng. Ở 12 V và 1,7 A, mức 60 mΩ, tụ 60% cho 4,594 V. Tụ 40% cho 4,533 V. Cuprio dùng mô hình điển hình có tỷ số sụt áp trên dòng xấp xỉ 107 mΩ. Thử độ nhạy với tỷ số này và tụ 40% cho 4,441 V. Đây là giả định bất lợi, chưa phải giới hạn do TI bảo đảm. Với tải 1,3 A cùng điều kiện đạt 4,579 V.
- Cuprio tĩnh ở 25 °C cho 4,958 V và 4,917 V trước cáp ở 1,3 và 1,7 A. Công suất U8 lần lượt 0,182 và 0,308 W. Mô hình 60 mΩ ở 1,7 A cho 0,173 W. D3 trước đây giả định 0,75 W. Mô phỏng nhiệt toàn tải tại 60 °C hết thời gian, chưa biết nhiệt độ thực. Khi giữ KIT_5V ở 5 V và ngắt 12 V, dòng ngược qua U8 khoảng 1 µA. Chưa bao gồm mọi đường qua GPIO.
- Cuprio thử tụ và R25 bằng tham số tạm. Giá trị R25 trong báo cáo nhiệt cũ không làm thay đổi U5. Thử bằng điều khiển trực tiếp trên bản U8 cho U5 5,199 V. Cuprio không mô phỏng trực tiếp cáp ngoài, tải 1,687 A chỉ là phép thử gần đúng thay đổi tải. Dùng ngspice để so sánh điện áp sau cáp.
- U7 vẫn là giới hạn. Mô hình ở ngưỡng thấp nội suy cho trần xấp xỉ 1,09 A tại 9 V, 1,55 A tại 12 V và 2,01 A tại 15 V nếu chỉ xét U7. Không nâng trần thiết kế. Mức 1,3 A có thể ngắt tại 9 V. Đo dạng sóng J4, dòng qua U7, KIT_5V tại kit và nhiệt U8/U5/U3 ở tải thực trong hộp.
- KiCad khớp 55 linh kiện, 213 chân. ERC 0, chân hở 0. C23 và R22 không lắp có cảnh báo thư viện và loại khỏi BOM. Bật kiểm tra khoảng trống thấy U7–FB1, J3–J4. Cuprio cảnh báo 26 góc gấp và thiếu tên chân D5. Với 12 lỗ U7, vành đồng 0,15 mm dưới mức [JLCPCB](https://jlcpcb.com/capabilities/Capab) 0,18 mm nếu xếp vào PTH hai lớp 1 oz. Cần xưởng xác nhận phân loại. Tổng đoạn dưới 0,8 mm trên KIT_5V dài 1,959 mm, dưới trần 2 mm.
