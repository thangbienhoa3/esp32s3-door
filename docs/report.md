# Báo cáo board esp32s3-door

> Báo cáo này mô tả bản cũ `esp32s3-door`, dùng camera OV2640. File KiCad, file xưởng và `check_design.py` của bản này đã xoá ngày 29/12/2026, còn trong lịch sử git (`d9c8edb`). Bản đang dùng là `devkit/`. Từ 27/12/2026 camera đổi sang OV5640 và PCB phải sửa theo [đặc tả](specs/2026-12-27-tach-relay-vao-trong-nha-design.md).

Board khoá cửa nhận diện khuôn mặt dùng ESP32-S3-WROOM-1-N16R8. PCB 2 lớp, 60×80 mm. Dựng toàn bộ bằng MCP kicad (KiCad 10.0.8).

## Kết quả kiểm tra
- **ERC:** 0 vi phạm (`fab/esp32s3-door-erc.json`).
- **DRC:** 0 lỗi, 0 kết nối thiếu, 0 khác biệt với sơ đồ. Còn 5 cảnh báo chữ in đè lên pad (tên U1, K1, J4 và nhãn "1 VCC"), không ảnh hưởng điện.
- **`python3 tests/check_design.py`:** OK. Test kiểm tra:
  - chân module ↔ net: USB, EN, BOOT, toàn bộ camera, LCD, relay, header;
  - đủ 22 chân FPC;
  - strapping GPIO3/45/46 và PSRAM 35–37 để trống;
  - GPIO0 chỉ nối kéo lên + nút BOOT;
  - các cặp trở/tụ;
  - BOM khớp CPL;
  - DRC và ERC;
  - J3 nằm ngang, đúng tâm màn;
  - có đủ Gerber và file khoan.

  Đã thử cố tình sửa sai netlist: test báo lỗi đúng.
- **`fab/`:** `gerber/` (đủ các lớp + `esp32s3-door.drl`), BOM, CPL (`-pos.csv`), netlist XML, báo cáo DRC/ERC.

## Đi dây
- **Đi tay trước khi autoroute:**
  - tiếp điểm khoá LOCK_COM/NO/NC: 1.5 mm;
  - VBUS: 0.5–0.8 mm;
  - cuộn relay: 0.6 mm;
  - +3V3 từ LDO đến module: 0.6 mm; trục xuống J3/U4/U5 rộng 0.8 mm ở mặt sau;
  - VBUS tới J3 (nguồn màn): 0.8 mm;
  - cặp USB và via GND riêng cho các chân GND của camera, LDO, tụ lọc.
- **Các đường còn lại:** autoroute (Freerouting), sau đó đặt lại 0.2 mm cho các đoạn bị thắt 0.15 mm.
- **Đổ đồng GND:** cả hai lớp, không thermal relief, clearance 0.25.
- **Via khâu GND:** 0.6/0.3, thêm ở các mảng GND rời và 4 via tản nhiệt dưới module.
- **Keepout:**
  - dải 0.7 mm dọc mép board;
  - dưới anten: không đồng cả hai lớp;
  - vùng relay/cầu đấu: không đổ đồng.

  Có khe cách ly Edge.Cuts (121–150, 103–104) giữa relay và phần logic.
- **Sao lưu:** `.local/backup/pre-touch-20261227/` (vỏ hộp và tài liệu bản màn 2,8 inch, không còn file KiCad).

## Sai lệch so với yêu cầu
- **DOVDD camera:** dùng 3.3 V, không phải 2.8 V như ESP32-S3-EYE. OV2640 chịu được 3.3 V, nhưng mức logic sẽ khác board mẫu.
- **DVDD** dùng TLV70213DBVR 1,3 V cho module nhận nguồn lõi ngoài. Xem [tính toán và điều kiện lắp](camera-placement.md).
- **LCD:** dùng GPIO 47/48/38/39/40/41, khác ESP32-S3-EYE. Firmware phải khai báo lại chân.
- **Màn:** dùng MSP4031 4 inch cảm ứng (14 chân, 5 V) thay ST7789 8 chân, vì đã chốt khuôn mặt + PIN.


## Chưa làm / chưa kiểm
- Đã đi lại một phần USB, vẫn còn 2 via D+ và 4 via D−. Chưa xác nhận 90 Ω hoặc thử truyền dữ liệu. Không có điện trở nối tiếp.
- Chưa mô phỏng nhiệt AMS1117: từ 5 V xuống 3.3 V, ~0.5–0.8 A sẽ toả 0.85–1.4 W trên SOT-223. Cần thêm đồng toả nhiệt hoặc dùng buck nếu tải thực tế lớn.
- Hình hộp và mặt cắt nằm trong `enclosure/`. Kích thước màn theo bản vẽ của hãng, chưa đo hàng thật.

## Rủi ro người dùng phải biết
- **An toàn relay/khoá:**
  - SRD-05VDC-SL-C chịu tiếp điểm 10 A 250 VAC, nhưng khe cách ly và đồng 1.5 mm trên board chỉ phù hợp với **khoá điện 12 V DC (~1–2 A)**. Không đưa điện lưới 220 V vào board này: khoảng cách creepage chưa được thiết kế cho điện áp đó.
  - Khoá solenoid tạo xung ngược, nên lắp diode/TVS ngay tại khoá.
- **Khoá không mở lúc boot:** GPIO21 không glitch khi bật nguồn, và cổng MOSFET có R12 10k kéo xuống. Firmware vẫn phải đặt mức thấp sớm.
- **Thông số xưởng cần bạn xác nhận:** via 0.6/0.3 mm, dây ≥ 0.2 mm, clearance ≥ 0.2 mm (zone 0.25), board 1.6 mm, đồng 1 oz. Board cũng có một vài khe hở sát 0.2 mm quanh đầu FPC.
- **Định dạng file:** sau autoroute board được lưu ở định dạng KiCad 10, nên KiCad 9 có thể không mở được.
