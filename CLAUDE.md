# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Board khoá cửa nhận diện khuôn mặt, ESP32-S3. Quy tắc chung + bài học MCP kicad ở ../CLAUDE.md; quy trình ở skill `kicad-esp32-board`. Handoff gốc: ../esp32c3-mau/handoff-esp32s3-door.md.

## Cấu hình đã chốt (không hỏi lại)
- Module ESP32-S3-WROOM-1-N16R8. PSRAM octal chiếm GPIO35/36/37 → không dùng; GPIO26–32 không ra chân.
- Chép sẵn lib/Espressif.kicad_sym, Espressif.pretty, fp-lib-table từ ../esp32c3-mau; tạo sym-lib-table bằng create_sym_lib_table.
- Camera OV2640 qua FPC 24 chân, gán chân theo ESP32-S3-EYE để chạy thẳng ESP-WHO (nhớ: XCLK=15, SIOD=4, SIOC=5, D0..D7=11,9,8,10,12,18,17,16, VSYNC=6, HREF=7, PCLK=13 — PHẢI kiểm lại từ schematic chính thức). SIOD/SIOC kéo lên. LDO riêng 2.8V (AVDD) + 1.2V (DVDD), DOVDD 3.3V.
- LCD ST7789 240×320 SPI, header 2.54mm 8 chân VCC,GND,SCL,SDA,RES,DC,CS,BL; BL qua transistor/MOSFET, 1 GPIO PWM.
- Relay 5V lấy thẳng VBUS: NPN/MOSFET + diode ngược + LED + kéo xuống ở cổng; cầu đấu vít COM/NO/NC; đồng tải rộng đi tay trước autoroute; khe cách ly relay ↔ logic. GPIO relay không phải strapping và không lên mức cao lúc boot (khoá không được mở khi khởi động).
- Giữ từ board C3: USB-C (CC1/CC2 5.1k xuống GND), D−=GPIO19, D+=GPIO20, ESD cho D+/D−/VBUS; RESET (EN 10k + 1µF), BOOT (GPIO0 kéo lên 10k); LED trạng thái; header GPIO còn trống.
- LDO 3.3V ≥800mA (AP2112K KHÔNG đủ; dùng loại ~1A dropout thấp hoặc AMS1117-3.3).
- PCB 2 lớp ~60×80mm, anten chìa mép, relay + cầu đấu ở mép đối diện anten, GND cả hai lớp.

## Vai trò công cụ (người dùng chốt 28/12/2026)
- KiCad (MCP kicad) là nơi vẽ chính và là bản gốc duy nhất: sơ đồ, PCB, ERC/DRC, xuất file xưởng.
- Cuprio chỉ để mô phỏng và kiểm tra. Đưa linh kiện + netlist từ KiCad sang một board Cuprio riêng cho mô phỏng, không ghi đè nhánh Main (r31) hay nhánh DevKit (r60).
- Cuprio báo lỗi thì sửa trong KiCad rồi đưa sang lại. Không sửa mạch trên Cuprio.
- Bản gốc hiện tại: `devkit/Door_face_terminal` (chuyển từ Cuprio r61 ngày 28/12/2026). Bản cũ `esp32s3-door` ở gốc dự án (relay, chưa có DevKit) đã xoá ngày 29/12/2026, còn trong lịch sử git (`d9c8edb`).
- Đường dẫn mặc định của MCP kicad vẫn trỏ vào bản cũ đã xoá: LUÔN truyền schematic_path/pcb_path/output_dir tới `devkit/`.
- ERC của `devkit/` yếu: mọi chân đang khai là passive, nên 0 lỗi không chứng minh nguồn/đầu ra nối đúng. Phải so netlist với bảng chân.

## Kiểm tra
- docs/pinmap.md phải có trước khi vẽ sơ đồ.
- Xuất `fab/devkit/` rồi chạy `python3 tests/check_devkit.py`; phải kiểm chân module ↔ net cho USB, EN, BOOT, toàn bộ camera, LCD, relay và chân strapping không bị dùng sai.
- Báo cáo nêu rủi ro: an toàn relay/điện áp khoá cửa, trở kháng USB, thông số xưởng cần người dùng xác nhận.
