# Trang giới thiệu: cửa 3D và mạch P4-NANO

Ngày 30/12/2026. Người dùng đã duyệt. Trang giữ khung cũ bốn tab; tab "Mô hình 3D" đổi thành "Cửa 3D", mạch và chữ đổi sang ESP32-P4-NANO.

## Thiết kế

- **Giới thiệu:** giữ bố cục, ảnh chụp lại từ chính mô hình 3D của trang.
- **Cửa 3D:** cánh cửa gắn trên tường, xem từ Mặt trước, Mặt sau, Xuyên tường. Bấm vào hộp để tới gần, mở nắp, tách lớp, xem riêng mạch. Bấm vào từng phần để đọc công dụng và dây nối. Có nút quay lại.
- **Tình huống:** nối dây xuyên tường (7 bước, thêm 01/01/2027), mở cửa (8 bước), mất điện (5), cạy hộp (5), cắt cáp (4), cắm sai điện. Tự chạy, dừng được, bấm được từng bước.
- **Chống cạy và cấp điện:** giữ phần thử tương tác, số liệu tính theo mạch mới.
- **Sơ đồ nguyên lý:** sáu trang xuất từ KiCad.
- **Mạch in:** thêm nút Bản vẽ 2D / Mạch 3D, bấm được linh kiện ở cả hai.

## Nguồn của từng hình

| Phần | Nguồn |
|---|---|
| Mạch in | Mô hình xuất từ KiCad. U5, R22, C23 vẽ bù vì thư viện không có mô hình |
| Kit P4-NANO | File STEP của Waveshare, đã giảm chi tiết |
| Màn, camera, công tắc | Vẽ theo kích thước của hãng, chưa đo hàng thật |
| Bo relay trong nhà | Cỡ ngoài, nhãn mặt trước và vị trí linh kiện theo ảnh của Waveshare ESP32-S3-Relay-1CH. Chiều cao linh kiện là ước lượng, chưa đo. |
| Hạ áp trong nhà | Cỡ theo datasheet WG-12S0503; vị trí bốn dây ước theo ảnh |
| Vỏ hộp ngoài, đường cáp, vị trí vít | `enclosure/enclosure.py` qua `build_enclosure.py`, chưa in thử |
| Vỏ hộp trong nhà | Bản phác 02/01/2027, chưa in thử |
| Tường, cửa, khoá, bộ lưu điện | Minh hoạ |

Khi mở nắp hoặc tách lớp, cáp được vẽ dài hơn thật (cáp màn thật dài 80 mm). Trang có ghi điều này.

## Kiểm tra

`test_power.mjs` và `test_tamper.mjs` kiểm phần tính, `test_wires.mjs` kiểm chú thích từng sợi cáp dẹt khớp netlist. `test_tabs.cjs` bấm qua mọi cách xem và mọi bước tình huống ở 375, 1024, 1440 px. Dựng lại: `sh build.sh <board.glb> <thư mục tạm> <kit.glb>`; hai file GLB để ở `.local/3d-san-pham/`, cách tạo ghi trong `build.sh`.

## Ngoài phạm vi

Không sửa mạch. Đã đưa lên vuquangthang.xyz/3d-san-pham ngày 30/12/2026.
