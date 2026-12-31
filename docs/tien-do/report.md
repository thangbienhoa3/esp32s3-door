# Báo cáo board Door face terminal

Cập nhật 30/12/2026. Board ngoài của khoá cửa nhận diện khuôn mặt: `devkit/Door_face_terminal`, PCB 2 lớp 60 × 80 mm, nối với kit ESP32-P4-NANO bằng hai cáp dẹt 2×13. Sơ đồ và PCB đã vẽ xong, **chưa đặt hàng**. Trang 3D đã đổi sang mạch P4 và đưa lên mạng. Hộp mới mới có bản phác, firmware P4 chưa viết. Báo cáo của mạch dùng ESP32-S3-CAM còn trong lịch sử git (`e4c4214`).

## Cấu hình

- **Màn:** MSP3526, 3.5 inch, 320 × 480, ST7796U, cảm ứng điện dung FT6336U, cấp 3,3 V.
- **Camera:** OV5647 tiêu cự 3,6 mm, cắm thẳng cổng CSI của kit, không qua PCB.
- **Nguồn:** 12 V vào J4, qua D4 và U7 (TPS26600, giới hạn khoảng 1 A), xuống 5,1 V (U5, LMR33630), 3,3 V (U3).
- **Ra bộ trong nhà:** RS-485 (U6) qua cầu chì tự phục hồi F1, F2. Relay khoá nằm ở bộ trong nhà.
- **Tamper:** hai công tắc, đọc chung bằng ADC ở GPIO20.

## Kết quả kiểm tra

[Báo cáo ban đầu ngày 30/12/2026](../kiem-thu/2026-12-30-mach-p4-nano.html) ghi nhận tình trạng trước khi sửa U7 và chữ in. Kết quả dưới đây áp dụng cho bản KiCad sau khi sửa.

- KiCad báo 0 lỗi ERC, 0 lỗi và 0 cảnh báo DRC, 0 dây hở. Phần lớn chân khai là passive nên cần kiểm thêm bảng chân. `python3 tests/check_devkit.py` đạt 52/52 phép kiểm tự động, gồm 37 phép kiểm chung và 15 phép kiểm tĩnh bổ sung cho P4.
- Đặt JLCPCB hàn linh kiện thì tải lên `fab/devkit/Door_face_terminal-bom-jlcpcb.csv` và `Door_face_terminal-cpl-jlcpcb.csv`, không dùng `-bom.csv` và `-pos.csv`. `--ghi-ma` tự sinh hai file này. Vẫn phải soát chân 1 và góc xoay trên hình xem trước của JLCPCB.
- Trong [25 mục hướng dẫn P4](../ky-thuat/quy-tac-espressif.md), 10 mục cần kiểm riêng trên kit, firmware hoặc khi lắp ráp. Với 15 mục còn lại, [bảng phạm vi kiểm thử](../ky-thuat/yeu-cau-kiem-thu.md#6-esp32-p4) phân biệt kết quả đọc từ file với các điều kiện cần đo. Chẳng hạn, mạch có trở kéo xuống ở GPIO53 nhưng cần đo chân DE lúc reset để xác nhận bộ phát RS-485 vẫn tắt.
- U7 có 12 pad tản nhiệt đường kính 0,60 mm với lỗ 0,20 mm. Vành đồng tăng từ 0,15 lên 0,20 mm. Khi thử lại kích thước cũ, quy tắc mới bắt đúng 12 lỗi. Không đổi vị trí linh kiện, 554 đoạn dây và 218 via. Cuprio chấp nhận phép thử hình học trên bản 8 với 142/142 kết nối. Phép thử không lưu thay đổi lên Cuprio.
- `python3 tests/logic.py` đạt 37/37 tình huống và bắt được 8/8 lỗi cấy vào netlist. Hai tình huống quá tải đạt vì phát hiện đúng điều kiện bất lợi. Khi yêu cầu 2 A trên đường 5 V, mô hình cho 3,68 V sau D3 ở nguồn 9 V và dòng vào 0,989 A ở nguồn 12 V. Đây là kết quả tại cuối bước mô phỏng, chưa mô tả chu kỳ tự ngắt của U7.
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

- D3 giữ `SSL34`: loại basic `SS34`, `SS54` chỉ chịu 125 °C, D3 mô phỏng khoảng 124 °C.
- C1 giữ `CL10B224KB8NNNC`: LMR33630 yêu cầu 220 nF X7R, không có loại basic cùng cỡ.
- U5, U7, L1, F1, F2, J3 không có loại basic thay thẳng được. U7 đắt nhất (1,62 USD) nhưng giữ việc giới hạn dòng và chống ngược cực.

## Chưa làm, chưa kiểm

- Chưa có board, kit, màn hay camera thật để đo.
- **FB1 phải đổi trước khi đặt board** (`MACH-1`): chỉ chịu 800 mA, dòng vào có thể tới 0,95 A. BOM trong `fab/devkit/` vẫn là FB1 cũ.
- Hộp mới chỉ có [bản phác](../ky-thuat/phac-vo-p4.pdf), firmware cho P4 chưa viết.
- Các mục còn mở: [kế hoạch chung](ke-hoach.md).

## Rủi ro

- **Cáp dẹt cắm ngược ở phía kit:** 5 V có thể vào thẳng GPIO và làm hỏng chip. Đo thông mạch trước khi cấp điện.
- **5 V tại kit:** ước tính khoảng 4,65 V khi tải đều, có thể còn khoảng 4,41 V khi tải nhảy, dưới mức 4,5 V mà kit cần (`MACH-3`).
- **USB và 12 V:** cắm USB vào kit khi chưa có 12 V thì dòng có thể chạy ngược vào U6 và màn. Cấp 12 V trước.
- **Khoá cửa:** chỉ dùng khoá 12 V một chiều ở bộ trong nhà, không đưa điện 220 V vào hộp nào.
- **Thông số xưởng cần người dùng xác nhận:** via 0,6/0,3 mm, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe từ 0,2 mm, dày 1,6 mm.
