# Lỗi cần sửa (ghi ngày 28/12/2026)

**File tạm.** Sửa xong mục nào thì kiểm lại rồi đánh dấu `[x]`, kèm ngày và bằng chứng. Khi mọi mục đã xong, nhắc người dùng xoá file này; không tự xoá.

Bằng chứng: [quy tắc Espressif](quy-tac-espressif.md), báo cáo [lỗ hổng kiểm tra](kiem-thu/2026-12-28-lo-hong-kiem-tra-kicad-cuprio.html).

## Trước khi đặt board

- [x] **A1. Tamper 1,65 V lúc khởi động.** Xong 28/12/2026 trên sơ đồ, PCB, mã LCSC, `pinmap.md`, bảng yêu cầu: R3 = 560 Ω, R12 = 300 Ω, R13 = 200 Ω. TT-01 đạt, cao nhất 1,201 V; TT-02 đạt, cách nhau ít nhất 194 mV. Đồng và lỗ khoan không đổi. Ngưỡng firmware chuyển sang B4.
- [ ] **A2. Cắm USB vào kit khi chưa có 12 V.** ESP32 có điện, còn U6, màn, camera thì không, dòng có thể chạy ngược. Suy luận từ netlist, chưa đo. Tạm thời cấp 12 V trước, hoặc rút kit ra để nạp.
- [x] **C1. DRC qua MCP không so sơ đồ với PCB.** Xong 28/12/2026: `tests/check_devkit.py` so 232 chân (DB-01 đến DB-04), agent độc lập đã kiểm. Phải xuất lại rồi chạy sau mỗi lần sửa mạch.
- [x] **C6. Gói xuất xưởng của `devkit/`.** Xong 28/12/2026: đủ Gerber, file khoan, BOM, file vị trí, netlist, ERC, DRC trong `fab/devkit/`. Agent độc lập đã kiểm nhóm 7–8 và tìm ra 6 lỗi script, đã sửa hết. Phải xuất lại sau khi sửa mạch.
- [ ] **C7. Hai chỗ script chưa kiểm được.** Chập hai net chỉ dựa vào DRC; hình trong Gerber và file khoan chưa so với PCB. Chờ người dùng duyệt thành yêu cầu, xem "Đề xuất thêm" trong `yeu-cau-kiem-thu.md`. Nếu chưa làm thì soát bằng mắt trên hình xem trước của xưởng.
- [ ] **A7. Board ngoài không có cầu chì.** `12V_IN` từ J4 đi thẳng vào D4 và D2; PTC 1,1 A nằm ở board trong, chưa làm. Khi demo riêng hộp ngoài, bắt buộc gắn cầu chì 1 A trên dây dương. Cân nhắc thêm cầu chì lên board trước khi đặt.
- [ ] **E1. Đo và xem kit thật:** khoảng cách hai hàng chân (22,86 mm thì dùng J11, 25,4 mm thì dùng J12), chữ trên module phải là `N16R8`, vị trí anten.
- [ ] **E2. LED RGB trên kit V1.1 ở GPIO38, trùng `LCD_RES`.** Xem kit là bản nào.

## Mạch, mức thấp

- [ ] **A5.** R22 và C23 (đều không lắp) có footprint lệch thư viện `cuprio` (DRC, DR-03). Cập nhật footprint từ thư viện.
- [ ] **A6.** Trên sơ đồ, R22, C23, J12 chỉ có dấu "không lắp", chưa bật "Exclude from position files". Đồng bộ sơ đồ sang PCB sẽ làm chúng lọt vào file vị trí (SX-02 bắt được). Bật ô này cho cả ba trong KiCad; MCP không làm được.
- [ ] **A3.** `RS485_TX` (J11 chân 20 tới U6 chân 4) thiếu trở nối tiếp. Guide không cho trị số ở câu này.
- [ ] **A4.** `LCD_SCL` có R19 33 Ω nhưng thiếu tụ xuống GND. Guide không cho trị số.

## Firmware, trước khi nạp

- [ ] **B1.** Mức bật đèn nền GPIO41 bị ngược: board mới nối thẳng, mức cao là sáng.
- [ ] **B2.** Đang dùng driver ST7789, màn thật là ST7796S.
- [ ] **B3.** Console USB dùng GPIO19/20, trùng RS-485. Chuyển sang UART0.
- [ ] **B4.** Tamper: đọc GPIO2 bằng ATTEN2, ngưỡng đề xuất 0,72 / 1,00 / 1,40 V, đọc lặp vài lần để chống dội tiếp điểm.

## Cách kiểm tra

- [ ] **C2.** ERC coi cả 209 chân có nối dây là passive. Khai loại chân; giá trị, cực tính và điện áp kéo lên kiểm bằng script.
- [ ] **C3.** Bề rộng dây theo từng net nay do `tests/check_devkit.py` kiểm (DR-06), và DR-04 chặn việc tắt thêm phép kiểm DRC. Còn 9 phép DRC đang tắt, chưa xét từng phép có nên bật lại không.
- [ ] **C4.** Cuprio giữ r61, không tự cập nhật theo KiCad. So lại netlist sau mỗi lần sửa.
- [ ] **C5.** Mô phỏng nguồn của Cuprio bỏ qua tải, không chạy được lúc bật nguồn, không giả lập firmware bản này. Thay bằng phép đo trên board thật.

## Tài liệu

- [ ] **D1.** Đặc tả gate ghi màn chịu 60 °C. Đúng là chạy tới 50 °C, cất giữ tới 60 °C; sửa cả phần dư nhiệt và ngưỡng thử.
- [ ] **D2.** Đặc tả gate còn lấy Cuprio làm nguồn dữ liệu. Đổi sang KiCad `devkit/`.

## Cần đo hoặc bổ sung

- [ ] **E3.** Camera: bản vẽ module ghi `DOVDD` 1,8 V, mạch cấp 2,8 V. Cảm biến cho phép 1,71–3,0 V; đo khi có camera.
- [ ] **E7.** C25 ở đầu ra U3 là tụ gốm 22 µF, datasheet AMS1117 tr. 4 ghi tụ tantalum. Đo xem U3 có dao động không.
- [ ] **E8.** Mức cao từ camera sát ngưỡng ESP32: xấu nhất 2,470 V so với 2,475 V. Đo khi có camera.
- [ ] **E9. Thử công tắc tamper thật.** Mạch nay cho ít nhất 1,85 mA qua mỗi công tắc (trước là 0,08 mA). D2F-01L cần 1 mA ở 5 V (datasheet tr. 2); mức khoảng 1,56 mA ở 3,2 V là suy từ đồ thị tr. 5, Omron không vẽ vùng dưới 5 V.
- [ ] **E10.** J6 là tamper sau (tường), J7 là tamper trước (nắp): đã ghi vào `pinmap.md`, chưa ghi lên sơ đồ và mặt in PCB. Tấm gá và chỗ gắn hai công tắc đã có trong `enclosure/` (28/12/2026), chưa in thử.
- [ ] **E4.** Đo lúc bộ lưu điện 12 V chuyển nguồn, để biết có cần chip giám sát nguồn không.
- [ ] **E5.** Thiếu datasheet FB1 `GZ2012D101TF`, FB5 `GZ1608D601TF`.
- [ ] **E6.** Người dùng duyệt 25 quy tắc Espressif, rồi kiểm nốt 5 quy tắc còn ghi "Chưa kiểm".
