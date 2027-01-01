# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Board khoá cửa nhận diện khuôn mặt, kit ESP32-P4-NANO (đổi từ ESP32-S3-CAM ngày 30/12/2026). Quy tắc chung + bài học MCP kicad ở ../CLAUDE.md; quy trình ở skill `kicad-esp32-board`. Handoff gốc: ../esp32c3-mau/handoff-esp32s3-door.md.

## Cấu hình đã chốt (không hỏi lại)
- Kit ESP32-P4-NANO gắn trụ đỡ trong vỏ hộp, nối PCB bằng hai cáp dẹt 2×13: J10 sang P1, J12 sang P2, nối thẳng chân 1–26. Bảng chân: docs/ky-thuat/pinmap.md.
- Không nối tín hiệu vào GPIO39–48 (nguồn `LDO_VO4` do phần mềm chỉnh), GPIO6, GPIO54 (nối ESP32-C6). Strapping của P4 là GPIO34–38, để trống.
- Thư viện symbol và footprint nằm trong `devkit/` (`cuprio`).
- Camera OV5647 tiêu cự 3,6 mm, bo 25 × 24 mm, cáp 15 chân cắm cổng CSI của kit, không qua PCB.
- Màn MSP4031 4.0 inch 320×480 (đổi từ MSP3526 3.5 inch ngày 31/12/2026), ST7796S (SPI), cảm ứng điện dung FT6336U (I2C 0x38), cáp dẹt 14 chân vào J3. Chỉ cấp 3,3 V. Đèn nền GPIO5, mức cao là sáng.
- Board ngoài không có relay: relay và lệnh mở khoá nằm ở bộ trong nhà, nối bằng RS-485. GPIO điều khiển relay ở đó không phải strapping và không lên mức cao lúc boot (khoá không được mở khi khởi động).
- USB, RESET, BOOT dùng của bo kit. RS-485 ở GPIO2 (TX), GPIO3 (RX), GPIO53 (DE), qua cầu chì F1, F2.
- U5 là LMR33630ADDAR ra 5,1 V (người dùng chốt 30/12/2026); U7 giới hạn 12 V ở khoảng 1 A nên đường 5 V tối đa khoảng 2,1 A.
- LDO 3.3V ≥800mA (AP2112K KHÔNG đủ; dùng loại ~1A dropout thấp hoặc AMS1117-3.3).
- PCB 2 lớp 60×80mm, GND cả hai lớp.

## Vai trò công cụ (người dùng chốt 28/12/2026)
- KiCad (MCP kicad) là nơi vẽ chính và là bản gốc duy nhất: sơ đồ, PCB, ERC/DRC, xuất file xưởng.
- Cuprio chỉ để mô phỏng và kiểm tra. Đưa linh kiện + netlist từ KiCad sang một board Cuprio riêng cho mô phỏng, không ghi đè nhánh Main (r31) hay nhánh DevKit (r60).
- Cuprio báo lỗi thì sửa trong KiCad rồi đưa sang lại. Không sửa mạch trên Cuprio.
- Bản gốc hiện tại: `devkit/Door_face_terminal` (chuyển từ Cuprio r61 ngày 28/12/2026). Bản cũ `esp32s3-door` ở gốc dự án (relay, chưa có DevKit) đã xoá ngày 29/12/2026, còn trong lịch sử git (`d9c8edb`).
- Đường dẫn mặc định của MCP kicad vẫn trỏ vào bản cũ đã xoá: LUÔN truyền schematic_path/pcb_path/output_dir tới `devkit/`.
- ERC của `devkit/` yếu: mọi chân đang khai là passive, nên 0 lỗi không chứng minh nguồn/đầu ra nối đúng. Phải so netlist với bảng chân.

## Kế hoạch (người dùng chốt 30/12/2026)
- Chỉ có một file kế hoạch: `docs/tien-do/ke-hoach.md` (việc, lỗi cần sửa, quyết định, nhật ký). Không tạo file kế hoạch, danh sách việc hay danh sách lỗi khác, kể cả khi một skill bảo tạo.
- Có thay đổi thì sửa mục liên quan và thêm dòng nhật ký có ngày, rồi chạy `docs/tien-do/ke-hoach.py` để dựng lại HTML. Không sửa tay `ke-hoach.html`.
- Đầu phiên đọc file này. Nếu "Tổng hợp gần nhất" cũ hơn ngày mới nhất trong nhật ký và ngày đó đã qua, tổng hợp lại theo quy tắc ở đầu file trước khi làm việc khác. Người dùng nói "tổng kết ngày" thì tổng hợp ngay.

## Kiểm tra
- Một lệnh cho mọi phép kiểm: `python3 ci/run.py --profile board` (khoảng 10 giây). Hook Stop `.claude/hooks/check_board.py` tự chạy lệnh này cuối lượt khi `devkit/`, `fab/devkit/`, yêu cầu hoặc script kiểm đổi; không đạt thì làm theo hướng dẫn nó in ra. Thêm yêu cầu mới thì thêm vào `docs/ky-thuat/` và script trong `tests/`, không tạo công cụ riêng.
- docs/ky-thuat/pinmap.md phải có trước khi vẽ sơ đồ. (Quy tắc chung ở ../CLAUDE.md ghi docs/pinmap.md; dự án này để ở docs/ky-thuat/.)
- Xuất `fab/devkit/` rồi chạy `python3 tests/check_devkit.py`; phải kiểm chân kit ↔ net cho toàn bộ màn, cảm ứng, I2C, RS-485, tamper và các chân phải để trống.
- Báo cáo nêu rủi ro: an toàn relay/điện áp khoá cửa, trở kháng USB, thông số xưởng cần người dùng xác nhận.
