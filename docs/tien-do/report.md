# Báo cáo board Door face terminal

Cập nhật 29/12/2026. Board ngoài của khoá cửa nhận diện khuôn mặt: `devkit/Door_face_terminal`, PCB 2 lớp 60 × 80 mm, cắm bo kit ESP32-S3-CAM N16R8. Báo cáo của mạch cũ có relay còn trong lịch sử git (`ed8d68c`).

## Cấu hình

- **Màn:** MSP3526, 3.5 inch, 320 × 480, ST7796U, cảm ứng điện dung FT6336U, cấp 3,3 V.
- **Camera:** OV5640 lấy nét tự động, Seeed 114993115, cấp 2,8 V.
- **Nguồn:** 12 V vào J4, qua D4 và U7 (TPS26600), xuống 5 V (U5), 3,3 V (U3), 2,8 V (U4).
- **Ra bộ trong nhà:** RS-485 (U6). Relay khoá nằm ở bộ trong nhà.
- **Tamper:** hai công tắc, đọc chung bằng ADC ở GPIO2.
- **Hộp:** 78,4 × 140,2 × 49,0 mm, ba phần in.

## Kết quả kiểm tra

- `python3 tests/check_devkit.py`: 38/40 mã đạt, 0 lỗi, 2 cảnh báo. Footprint R22, C23 (không lắp) lệch thư viện; mức cao từ camera thấp nhất 2,470 V, ESP32 cần 2,475 V.
- ERC 0 lỗi, DRC 0 lỗi, 0 dây hở. ERC đang coi mọi chân là passive, nên không chứng minh được nguồn và đầu ra nối đúng; phần này do script so với bảng chân.
- `enclosure/enclosure.py`: không va chạm, dây 12 V cách công tắc tamper 4,6 mm (yêu cầu 3 mm).

## Chưa làm, chưa kiểm

- Chưa có board, màn hay hộp thật để đo. Kích thước màn lấy từ bản vẽ của hãng.
- Firmware chưa viết cho màn và mạch này.
- Các mục còn mở: [lỗi cần sửa](loi-can-sua.md) và [việc còn lại](viec-con-lai.md).

## Rủi ro

- **USB và 12 V:** cắm USB vào kit khi chưa có 12 V thì dòng có thể chạy ngược vào U6, màn, camera. Cấp 12 V trước.
- **Nhiệt:** ở tải nặng giả định, U5 lên khoảng 144 °C theo mô phỏng, vượt mức 125 °C. Phải đo dòng thật.
- **Cắm kit:** cắm lệch một lỗ thì 5 V chạm GND.
- **Khoá cửa:** chỉ dùng khoá 12 V một chiều ở bộ trong nhà, không đưa điện 220 V vào hộp nào.
- **Thông số xưởng cần người dùng xác nhận:** via 0,6/0,3 mm, dây và khe từ 0,2 mm, dày 1,6 mm.
