# Lỗi cần sửa (ghi ngày 28/12/2026)

**File tạm.** Sửa xong mục nào thì kiểm lại rồi đánh dấu `[x]`, kèm ngày và bằng chứng. Khi mọi mục đã xong, nhắc người dùng xoá file này; không tự xoá.

Bằng chứng: [quy tắc Espressif](../ky-thuat/quy-tac-espressif.md), báo cáo [lỗ hổng kiểm tra](../kiem-thu/2026-12-28-lo-hong-kiem-tra-kicad-cuprio.html).

## Trước khi đặt board

- [x] **A1. Tamper 1,65 V lúc khởi động.** Xong 28/12/2026 trên sơ đồ, PCB, mã LCSC, `pinmap.md`, bảng yêu cầu: R3 = 560 Ω, R12 = 300 Ω, R13 = 200 Ω. TT-01 đạt, cao nhất 1,201 V; TT-02 đạt, cách nhau ít nhất 194 mV. Đồng và lỗ khoan không đổi. Ngưỡng firmware chuyển sang B4.
- [ ] **A2. Cắm USB vào kit khi chưa có 12 V.** ESP32 có điện, còn U6, màn, camera thì không, dòng có thể chạy ngược. Suy luận từ netlist, chưa đo. Tạm thời cấp 12 V trước, hoặc rút kit ra để nạp.
- [x] **C1. DRC qua MCP không so sơ đồ với PCB.** Xong 28/12/2026: `tests/check_devkit.py` so 232 chân (DB-01 đến DB-04), agent độc lập đã kiểm. Phải xuất lại rồi chạy sau mỗi lần sửa mạch.
- [x] **C6. Gói xuất xưởng của `devkit/`.** Xong 28/12/2026: đủ Gerber, file khoan, BOM, file vị trí, netlist, ERC, DRC trong `fab/devkit/`. Agent độc lập đã kiểm nhóm 7–8 và tìm ra 6 lỗi script, đã sửa hết. Phải xuất lại sau khi sửa mạch.
- [ ] **C7. Hai chỗ script chưa kiểm được.** Chập hai net chỉ dựa vào DRC; hình trong Gerber và file khoan chưa so với PCB. Chờ người dùng duyệt thành yêu cầu, xem "Đề xuất thêm" trong `yeu-cau-kiem-thu.md`. Nếu chưa làm thì soát bằng mắt trên hình xem trước của xưởng. Kiểm một lần bằng script tạm ngày 29/12/2026, trên gói đang có: không có hai net nào gần nhau dưới 0,195 mm; 416 dây lớp trên và 140 dây lớp dưới trong Gerber khớp PCB; 308 lỗ khoan khớp vị trí và đường kính; viền kín 60 × 80 mm; đủ ba lỗ vít 3,2 mm. Chưa so mảng đồng, pad và lớp phủ. Sửa mạch thì phải kiểm lại.
- [x] **A7. Board ngoài không có bảo vệ quá dòng.** Xong 29/12/2026 trên sơ đồ và PCB, người dùng duyệt: U7 `TPS26600PWPR` (LCSC C544399; C202261 là bản `PWPT`, cùng chip khác cuộn), HTSSOP-16, thay cho D2, kèm C26 và R24. ERC 0, DRC 0 lỗi, 0 dây hở. Chưa đo trên board thật. Nguồn: TI SLVSDG2G.
  - Thứ tự: J4 → D4 → tụ 1 µF 50 V (`CL10A105KB8NNNC`, đã có trong BOM) → IC → 12V_P (C3, FB1 giữ nguyên).
  - `ILIM`: 12 kΩ 1% xuống RTN, giới hạn 0,95–1,05 A (tr. 7).
  - `UVLO` nối vào IN. **Không nối RTN**: ngưỡng có sẵn là 14,25–15,75 V, board 12 V sẽ không lên điện (tr. 7, 19).
  - `OVP` nối RTN: ngắt ở 31–34 V, dưới mức 35 V của U5 (tr. 7).
  - `MODE` để hở: quá dòng 4 ms thì ngắt, thử lại sau 540 ms (tr. 21–23). `dVdT`, `IMON`, `FLT`, `SHDN` để hở. Datasheet không viết rõ việc để hở `SHDN`; suy từ hình 69 và áp tự có 2,7 V (tr. 7, 37).
  - **RTN và pad giữa là một đảo đồng riêng, không được nối GND**: nối vào thì mất chống ngược cực và IC hỏng khi đấu ngược (tr. 26, 37).
  - Mô phỏng Cuprio (board riêng `082330fc-82de-4b8e-9efc-7759499dc545`, bản 9): 0 lỗi ở tải thường. Cuprio không mô phỏng được việc U7 ngắt dòng, quá áp, đấu ngược. Khi có board, thử bằng nguồn chỉnh được: đấu ngược cực, tăng tải qua 1 A, chập 12V_P.
  - Không bảo vệ được khi chập trước IC (J4, D4, dây), nên demo riêng hộp ngoài vẫn cần cầu chì 1 A trên dây dương.
- [x] **E1. Đo và xem kit thật:** khoảng cách hai hàng chân (22,86 mm thì dùng J11, 25,4 mm thì dùng J12), chữ trên module phải là `N16R8`, vị trí anten. **Đo 28/12/2026:** người dùng đếm 11 lỗ tính cả hai đầu, tức 25,4 mm, nên dùng J12 và bỏ J11. Kit là bo ESP32-S3-CAM 40 chân, cắm vào vị trí 2–21, lỗ 1 và 22 để trống. Ảnh thật: module ghi `ESP32-S3-N16R8`, hai hàng chân đo trên ảnh khoảng 25,8 mm (gần 25,4, không phải 22,86), bo khoảng 28 × 50 mm, anten chìa khoảng 6 mm, USB chìa khoảng 2 mm (sai số khoảng 1 mm). Đọc đủ 40 nhãn trên ảnh thật, tất cả khớp thứ tự J10 và J12 ở vị trí 2–21.
- [x] **E2. LED RGB của kit.** Kit thật là bo ESP32-S3-CAM, LED RGB ở GPIO48 (theo ảnh chân của shop), không trùng `LCD_RES`. Nó trùng `LCD_SDA`, nên LED có thể nháy khi vẽ màn.
- [x] **E11. Đổi sang J12.** Đã làm 29/12/2026 trên sơ đồ và PCB: J12 lắp (LCSC C7499337), J11 không lắp, in vạch cắm kit lỗ 2–21 và hướng anten, sửa SX-04, `KHONG_LAP`, `pinmap.md`. Cùng đợt thêm J5 (I2C, LCSC C131334). ERC 0, DRC 0 lỗi, 0 dây hở. File vị trí đã bỏ J11 (xem A6). Cắm lệch một lỗ thì 5 V chạm GND.
- [ ] **E12. Đèn `IO2` trên kit nằm ở GPIO2, trùng `TAMPER`.** Đo bốn mức điện áp tamper khi đã cắm kit; lệch thì gỡ đèn. Theo [mô phỏng ngspice 29/12/2026](../kiem-thu/2026-12-29-mo-phong-ngspice.html): đèn nối xuống GND thì không sao, nối lên 3,3 V qua 1 kΩ thì có lần đọc sai.

## Mạch, mức thấp

- [ ] **A5.** R22 và C23 (đều không lắp) có footprint lệch thư viện `cuprio` (DRC, DR-03). Cập nhật footprint từ thư viện.
- [ ] **A8. C23 = 1 nF làm R22 quá công suất nếu lắp.** Theo [mô phỏng ngspice 29/12/2026](../kiem-thu/2026-12-29-mo-phong-ngspice.html), R22 chịu khoảng 185 mW, loại 0603 chỉ được 100 mW. Đổi trị số C23 trên sơ đồ sang 330 pF (khoảng 70 mW). Hai con đang không lắp, nên chưa ảnh hưởng board đặt bây giờ.
- [ ] **A9. Trở phân cực RS-485 ở board trong (chưa vẽ).** Đặc tả ghi 390 Ω, lúc rảnh chỉ còn 0,222 V so với ngưỡng 0,200 V. Dùng 330 Ω thì còn 0,260 V. Sửa đặc tả khi vẽ board trong.
- [x] **A6. Linh kiện không lắp lọt vào file vị trí.** Xong 29/12/2026: xuất file vị trí bằng `run_jobset` với `devkit/vi-tri.kicad_jobset` (bật `exclude_dnp`), ra `.local/pos/Door_face_terminal-all-pos.csv`, rồi chép đè `fab/devkit/Door_face_terminal-pos.csv`. **Không dùng `export_positions`**: tool đó không bỏ linh kiện "không lắp".
- [ ] **A3.** `RS485_TX` (J11 chân 20 tới U6 chân 4) thiếu trở nối tiếp. Guide không cho trị số ở câu này.
- [ ] **A4.** `LCD_SCL` có R19 33 Ω nhưng thiếu tụ xuống GND. Guide không cho trị số.

## Firmware, trước khi nạp

- [ ] **B1.** Mức bật đèn nền GPIO41 bị ngược: board mới nối thẳng, mức cao là sáng.
- [ ] **B2.** Đang dùng driver ST7789, màn thật (MSP3526) là ST7796U.
- [ ] **B3.** Console USB dùng GPIO19/20, trùng RS-485. Chuyển sang UART0.
- [ ] **B4.** Tamper: đọc GPIO2 bằng ATTEN2, ngưỡng đề xuất 0,72 / 1,00 / 1,40 V, đọc lặp vài lần để chống dội tiếp điểm.

## Cách kiểm tra

- [ ] **C2.** ERC coi cả 209 chân có nối dây là passive. Khai loại chân; giá trị, cực tính và điện áp kéo lên kiểm bằng script.
- [ ] **C3.** Bề rộng dây theo từng net nay do `tests/check_devkit.py` kiểm (DR-06), và DR-04 chặn việc tắt thêm phép kiểm DRC. Còn 9 phép DRC đang tắt, chưa xét từng phép có nên bật lại không.
- [ ] **C4.** Cuprio giữ r61, không tự cập nhật theo KiCad. So lại netlist sau mỗi lần sửa. Board chép mới `082330fc-82de-4b8e-9efc-7759499dc545` (bản 9): 255/255 chân khớp KiCad, ngày 29/12/2026.
- [ ] **C5.** Cuprio không mô phỏng được lúc bật nguồn và không giả lập firmware bản này; điện áp các đường nguồn vẫn tính như không tải. Khai `loads` và `watts` thì phần nhiệt, sụt áp dây và tải tăng đột ngột tính được. Vẫn phải đo trên board thật.
- [ ] **C6b. Nhiệt nguồn (mô phỏng Cuprio r61 và bản có U7, 29/12/2026: U5 144 và 145 °C, U3 107 °C ở tải nặng, coi như không đổi).** Dòng tải là giả định, tổn hao U5 đọc từ đồ thị hiệu suất AP63205 hình 4.
  - Tải dự tính (+5V tổng 1,1 A, trong đó +3V3 0,5 A): U3 khoảng 75 °C ở phòng 25 °C; chạy được tới khoảng 64 °C quanh board.
  - Tải nặng (+5V tổng 2 A, +3V3 0,8 A): U5 khoảng 144 °C, vượt 125 °C; U3 khoảng 107 °C. Lúc đó đầu vào chỉ khoảng 0,92 A, nên eFuse 1 A không ngắt.
  - Việc cần làm: đo dòng thật của kit + màn + camera trên +5V; nếu trên 1,1 A (hoặc +3V3 trên 0,5 A) thì sửa mạch nguồn, theo CT-05 và CT-06 trong [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md). Mốc cũ 1,5 A không đạt khi trong hộp 60 °C: U5 khoảng 142 °C.
- [ ] **C7b. +2V8 khi tải camera tăng đột ngột: chưa kết luận.** Cuprio ước sụt 210 mV mỗi 100 mA nhưng chỉ đếm C12 1 µF. Mạch thật còn C13, C14 (1 µF, sau trở 0 Ω) và C16 10 µF (sau FB5), nên sụt thật nhỏ hơn; chia theo 3 µF thì khoảng 70 mV. Chưa sửa mạch; đo bằng máy hiện sóng khi có board. Theo [mô phỏng ngspice 29/12/2026](../kiem-thu/2026-12-29-mo-phong-ngspice.html): tải camera và mô-tơ lấy nét cùng tăng thì +2V8 chỉ giữ trên 2,60 V nếu U4 nhanh cỡ 50 kHz trở lên; datasheet không cho số này.
- [ ] **C8. 12V_IN gần U7 (mức thấp).** Ở tải nặng giả định (12 V, 0,92 A), Cuprio báo 12V_IN dao động gấp 1,2 lần mức 5% ở khoảng 140 kHz, vì trước U7 chỉ có C26 1 µF. Cuprio coi U7 là tải, còn thật ra U7 chỉ cho dòng đi qua và C3 10 µF nằm ngay sau nó, nên có thể báo quá. Chưa sửa mạch; đo khi có board, hoặc thêm tụ 10 µF 50 V nếu còn sửa PCB.

## Tài liệu

- [x] **D1.** Đặc tả gate ghi màn chịu 60 °C (số của MSP4031). Xong 29/12/2026: màn nay là MSP3526, lớp cảm ứng chạy tới 70 °C, tấm LCD tới 80 °C (specification tr. 5–6). Đã sửa phần dư nhiệt. Ngưỡng thử trong hộp giữ 60 °C, vì module chỉ chịu 65 °C.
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
