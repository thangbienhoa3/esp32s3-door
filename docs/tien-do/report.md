# Báo cáo board Door face terminal

Cập nhật 30/12/2026. Board ngoài của khoá cửa nhận diện khuôn mặt: `devkit/Door_face_terminal`, PCB 2 lớp 60 × 80 mm, nối với kit ESP32-P4-NANO bằng hai cáp dẹt 2×13. Sơ đồ và PCB đã vẽ xong, **chưa đặt hàng**. Hộp, firmware và trang 3D vẫn theo kit cũ. Báo cáo của mạch dùng ESP32-S3-CAM còn trong lịch sử git (`e4c4214`).

## Cấu hình

- **Màn:** MSP3526, 3.5 inch, 320 × 480, ST7796U, cảm ứng điện dung FT6336U, cấp 3,3 V.
- **Camera:** OV5647 tiêu cự 3,6 mm, cắm thẳng cổng CSI của kit, không qua PCB.
- **Nguồn:** 12 V vào J4, qua D4 và U7 (TPS26600, giới hạn khoảng 1 A), xuống 5,1 V (U5, LMR33630), 3,3 V (U3).
- **Ra bộ trong nhà:** RS-485 (U6) qua cầu chì tự phục hồi F1, F2. Relay khoá nằm ở bộ trong nhà.
- **Tamper:** hai công tắc, đọc chung bằng ADC ở GPIO20.

## Kết quả kiểm tra

Chi tiết ở [báo cáo 30/12/2026](../kiem-thu/2026-12-30-mach-p4-nano.html).

- `python3 tests/check_devkit.py`: 35/36 mã đạt, 0 lỗi, 1 cảnh báo DR-03 (7 footprint lệch thư viện: R22, C23 không lắp; C5, C28, C29, R25, R26 do sửa chữ in, pad không đổi).
- ERC 0 lỗi, DRC 0 lỗi, 0 dây hở. ERC coi phần lớn chân là passive, nên không chứng minh được nguồn và đầu ra nối đúng; phần này do script so với bảng chân.
- `python3 tests/logic.py`: 34/34 tình huống đạt, bắt được 8/8 lỗi cấy vào netlist. Mạch dựng từ netlist, thử nguồn, đấu ngược cực, chỉ cắm USB, RS-485 hai chiều, tamper, từng chân màn và I2C. IC là mô hình bảng chân lý, chưa thử firmware, tốc độ và cáp dẹt.
- Mô phỏng có PCB, trong hộp 60 °C, +5V 2 A (gồm +3V3 0,3 A, kit 1,7 A): D3 khoảng 124 °C (đã đổi sang SSL34, chịu 150 °C), U5 từ 109 đến 111 °C (mức đặt ra 110 °C), U3 khoảng 105 °C. Dòng tải là giả định; phải đo dòng kit và nhiệt D3 khi có board.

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
- Hộp mới chưa vẽ, firmware cho P4 chưa viết, trang 3D chưa đổi.
- Các mục còn mở: [lỗi cần sửa](loi-can-sua.md) và [việc còn lại](viec-con-lai.md).

## Rủi ro

- **Cáp dẹt cắm ngược ở phía kit:** 5 V có thể vào thẳng GPIO và làm hỏng chip. Đo thông mạch trước khi cấp điện.
- **5 V tại kit:** ước tính khoảng 4,6 V, sát mức 4,5 V mà kit cần.
- **USB và 12 V:** cắm USB vào kit khi chưa có 12 V thì dòng có thể chạy ngược vào U6 và màn. Cấp 12 V trước.
- **Khoá cửa:** chỉ dùng khoá 12 V một chiều ở bộ trong nhà, không đưa điện 220 V vào hộp nào.
- **Thông số xưởng cần người dùng xác nhận:** via 0,6/0,3 mm, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe từ 0,2 mm, dày 1,6 mm.
