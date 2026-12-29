# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Board khoá cửa nhận diện khuôn mặt, ESP32-S3. Quy tắc chung + bài học MCP kicad ở ../CLAUDE.md; quy trình ở skill `kicad-esp32-board`. Handoff gốc: ../esp32c3-mau/handoff-esp32s3-door.md.

## Cấu hình đã chốt (không hỏi lại)
- Cắm bo kit ESP32-S3-CAM N16R8 (40 chân) vào J10, J12. PSRAM octal chiếm GPIO35/36/37 → không dùng; GPIO26–32 không ra chân.
- Thư viện symbol và footprint nằm trong `devkit/` (`cuprio`).
- Camera OV5640 lấy nét tự động (Seeed 114993115) qua FPC 24 chân J2, cấp 2,8 V, gán chân theo ESP32-S3-EYE. Bảng chân: docs/ky-thuat/pinmap.md.
- Màn MSP3526 3.5 inch 320×480, ST7796U (SPI), cảm ứng điện dung FT6336U (I2C 0x38), cáp dẹt 14 chân vào J3. Chỉ cấp 3,3 V. Đèn nền GPIO41, mức cao là sáng.
- Board ngoài không có relay: relay và lệnh mở khoá nằm ở bộ trong nhà, nối bằng RS-485. GPIO điều khiển relay ở đó không phải strapping và không lên mức cao lúc boot (khoá không được mở khi khởi động).
- USB, RESET, BOOT dùng của bo kit. GPIO19/20 là RS-485, nên nạp chương trình qua cổng UART của kit.
- LDO 3.3V ≥800mA (AP2112K KHÔNG đủ; dùng loại ~1A dropout thấp hoặc AMS1117-3.3).
- PCB 2 lớp 60×80mm, anten kit chìa mép trên, GND cả hai lớp.

## Vai trò công cụ (người dùng chốt 28/12/2026)
- KiCad (MCP kicad) là nơi vẽ chính và là bản gốc duy nhất: sơ đồ, PCB, ERC/DRC, xuất file xưởng.
- Cuprio chỉ để mô phỏng và kiểm tra. Đưa linh kiện + netlist từ KiCad sang một board Cuprio riêng cho mô phỏng, không ghi đè nhánh Main (r31) hay nhánh DevKit (r60).
- Cuprio báo lỗi thì sửa trong KiCad rồi đưa sang lại. Không sửa mạch trên Cuprio.
- Bản gốc hiện tại: `devkit/Door_face_terminal` (chuyển từ Cuprio r61 ngày 28/12/2026). Bản cũ `esp32s3-door` ở gốc dự án (relay, chưa có DevKit) đã xoá ngày 29/12/2026, còn trong lịch sử git (`d9c8edb`).
- Đường dẫn mặc định của MCP kicad vẫn trỏ vào bản cũ đã xoá: LUÔN truyền schematic_path/pcb_path/output_dir tới `devkit/`.
- ERC của `devkit/` yếu: mọi chân đang khai là passive, nên 0 lỗi không chứng minh nguồn/đầu ra nối đúng. Phải so netlist với bảng chân.

## Kiểm tra
- docs/ky-thuat/pinmap.md phải có trước khi vẽ sơ đồ. (Quy tắc chung ở ../CLAUDE.md ghi docs/pinmap.md; dự án này để ở docs/ky-thuat/.)
- Xuất `fab/devkit/` rồi chạy `python3 tests/check_devkit.py`; phải kiểm chân kit ↔ net cho toàn bộ camera, màn, cảm ứng, RS-485, tamper và chân strapping không bị dùng sai.
- Báo cáo nêu rủi ro: an toàn relay/điện áp khoá cửa, trở kháng USB, thông số xưởng cần người dùng xác nhận.
