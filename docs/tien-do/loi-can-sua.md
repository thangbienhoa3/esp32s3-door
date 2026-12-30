# Lỗi cần sửa (ghi ngày 28/12/2026, cập nhật 30/12/2026 theo kit ESP32-P4-NANO)

**File tạm.** Sửa xong mục nào thì kiểm lại rồi đánh dấu `[x]`, kèm ngày và bằng chứng. Khi mọi mục đã xong, nhắc người dùng xoá file này; không tự xoá.

Mục chỉ thuộc kit ESP32-S3-CAM, camera OV5640 hoặc nguồn 2,8 V đã bỏ khỏi danh sách: E1, E2, E3, E8, E11, E12, C7b. Nội dung cũ còn trong git (`e4c4214`).

Bằng chứng: báo cáo [kiểm mạch P4-NANO 30/12/2026](../kiem-thu/2026-12-30-mach-p4-nano.html), [quy tắc Espressif](../ky-thuat/quy-tac-espressif.md), báo cáo [lỗ hổng kiểm tra](../kiem-thu/2026-12-28-lo-hong-kiem-tra-kicad-cuprio.html).

## Trước khi đặt board

- [x] **A1. Tamper 1,65 V lúc khởi động.** Xong 28/12/2026 trên sơ đồ, PCB, mã LCSC, `pinmap.md`, bảng yêu cầu: R3 = 560 Ω, R12 = 300 Ω, R13 = 200 Ω. TT-01 đạt, cao nhất 1,201 V; TT-02 đạt, cách nhau ít nhất 194 mV. Đồng và lỗ khoan không đổi. Ngưỡng firmware chuyển sang B4.
- [ ] **A2. Cắm USB vào kit khi chưa có 12 V.** Kit có điện, còn U6 và màn thì không, dòng có thể chạy ngược qua chân tín hiệu. Suy luận từ netlist, chưa đo. Tạm thời cấp 12 V trước, hoặc rút hai cáp dẹt ở phía PCB rồi mới nạp.
- [ ] **A10. 5 V tại kit có thể thấp.** U5 ra 5,1 V, D3 (SSL34) sụt tối đa 0,45 V ở 3 A nên kit nhận khoảng 4,65 V, thấp hơn nữa khi tải nhảy. IC nguồn trên kit cần ít nhất 4,5 V (MP1658 tr. 3). Mô phỏng Cuprio 30/12/2026 (ép điện áp ở `KIT_5V`): 4,71 V khi kit lấy 1,06 A, 4,67 V khi lấy 2,0 A, chưa tính cáp dẹt và lúc tải nhảy. Đo tại chân 5 V của kit khi tải nặng (CT-12 trong đặc tả).
- [ ] **A11. Có thể không lên nguồn khi kit kéo tải nặng.** Một lần mô phỏng Cuprio với nguồn giới hạn 2 A và tải 2 A cho +5V chỉ 3,2 V; nguồn 3 A hoặc tải 1,7 A thì bình thường. Chạy lại cùng ngày: trạng thái sụp lặp lại khi tính tĩnh, nhưng mô phỏng bật nguồn từ 0 V thì +5V lên đủ 5,11 V, kể cả nguồn chỉ cho 1 A và tải 2 A. Vậy có hai trạng thái, và chỉ có thể rơi vào trạng thái sụp khi 12 V đang chạy mà tụt sâu. Ở đầu vào 9 V, giới hạn 1 A, tải 2 A thì không lên được, vì cần khoảng 1,25 A. Mô hình không có việc U7 ngắt rồi thử lại. Vẫn phải thử trên board thật.
- [x] **A12. Dọn PCB trong giao diện KiCad.** Xong 30/12/2026: xoá chữ in của kit cũ, 32 nhãn kỹ thuật cũ ở B.Fab, vùng cấm anten, 5 via thừa cùng các đoạn dây cụt đi kèm; gỡ các tên linh kiện đè nhau. DRC 0 lỗi, 0 dây hở, không còn `via_dangling`. `fab/devkit/` đã xuất lại, `check_devkit.py` ĐẠT 35/36.
- [x] **C1. DRC qua MCP không so sơ đồ với PCB.** Xong 28/12/2026: `tests/check_devkit.py` so từng chân (nay là 201) (DB-01 đến DB-04), agent độc lập đã kiểm. Phải xuất lại rồi chạy sau mỗi lần sửa mạch.
- [x] **C6. Gói xuất xưởng của `devkit/`.** Xong 28/12/2026: đủ Gerber, file khoan, BOM, file vị trí, netlist, ERC, DRC trong `fab/devkit/`. Agent độc lập đã kiểm nhóm 7–8 và tìm ra 6 lỗi script, đã sửa hết. Phải xuất lại sau khi sửa mạch.
- [ ] **C7. Hai chỗ script chưa kiểm được.** Chập hai net chỉ dựa vào DRC; hình trong Gerber và file khoan chưa so với PCB. Chờ người dùng duyệt thành yêu cầu, xem "Đề xuất thêm" trong `yeu-cau-kiem-thu.md`. Đã kiểm một lần bằng script tạm ngày 30/12/2026 trên gói đang có: khớp 302 lỗ khoan, 436 pad mặt trên, 300 pad mặt dưới. 12 lỗ tản nhiệt của U7 không mở lớp phủ hàn. Sau khi xoá 5 via thừa cùng ngày, file khoan còn 297 lỗ, đúng số phải có; chưa so lại vị trí. Sửa mạch thì phải kiểm lại.
- [x] **A7. Board ngoài không có bảo vệ quá dòng.** Xong 29/12/2026 trên sơ đồ và PCB, người dùng duyệt: U7 `TPS26600PWPR` (LCSC C544399; C202261 là bản `PWPT`, cùng chip khác cuộn), HTSSOP-16, thay cho D2, kèm C26 và R24. ERC 0, DRC 0 lỗi, 0 dây hở. Chưa đo trên board thật. Nguồn: TI SLVSDG2G.
  - Thứ tự: J4 → D4 → tụ 1 µF 50 V (`CL10A105KB8NNNC`, đã có trong BOM) → IC → 12V_P (C3, FB1 giữ nguyên).
  - `ILIM`: 12 kΩ 1% xuống RTN, giới hạn 0,95–1,05 A (tr. 7).
  - `UVLO` nối vào IN. **Không nối RTN**: ngưỡng có sẵn là 14,25–15,75 V, board 12 V sẽ không lên điện (tr. 7, 19).
  - `OVP` nối RTN: ngắt ở 31–34 V, dưới mức làm việc 36 V của U5 (tr. 7).
  - `MODE` để hở: quá dòng 4 ms thì ngắt, thử lại sau 540 ms (tr. 21–23). `dVdT`, `IMON`, `FLT`, `SHDN` để hở. Datasheet không viết rõ việc để hở `SHDN`; suy từ hình 69 và áp tự có 2,7 V (tr. 7, 37).
  - **RTN và pad giữa là một đảo đồng riêng, không được nối GND**: nối vào thì mất chống ngược cực và IC hỏng khi đấu ngược (tr. 26, 37).
  - Mô phỏng Cuprio (board riêng `082330fc-82de-4b8e-9efc-7759499dc545`, bản 9): 0 lỗi ở tải thường. Cuprio không mô phỏng được việc U7 ngắt dòng, quá áp, đấu ngược. Khi có board, thử bằng nguồn chỉnh được: đấu ngược cực, tăng tải qua 1 A, chập 12V_P.
  - Không bảo vệ được khi chập trước IC (J4, D4, dây), nên demo riêng hộp ngoài vẫn cần cầu chì 1 A trên dây dương.

## Mạch, mức thấp

- [ ] **A5.** Bảy footprint lệch thư viện `cuprio` (DRC, DR-03), không ảnh hưởng điện. R22, C23 không lắp. C5, C28, C29, R25, R26 lệch vì đã sửa chữ in trên board; **đừng bấm cập nhật footprint từ thư viện**, chữ in sai sẽ quay lại.
- [x] **A8. R22 quá công suất nếu lắp cùng C23 1 nF.** Hết hiệu lực 30/12/2026: U5 mới chạy 400 kHz, mô phỏng còn 68 mW so với mức 100 mW. Hai con vẫn không lắp.
- [ ] **A9. Trở phân cực RS-485 ở board trong (chưa vẽ).** Board ngoài đã có C24 nối tiếp R11, nên với 390 Ω lúc rảnh còn ít nhất 0,417 V so với ngưỡng 0,200 V. Board trong phải làm giống vậy: trở cuối 120 Ω nối tiếp tụ 1 nF. Nếu không có tụ thì chỉ còn 0,222 V.
- [x] **A6. Linh kiện không lắp lọt vào file vị trí.** Xong 29/12/2026: xuất file vị trí bằng `run_jobset` với `devkit/vi-tri.kicad_jobset` (bật `exclude_dnp`), ra `.local/pos/Door_face_terminal-all-pos.csv`, rồi chép đè `fab/devkit/Door_face_terminal-pos.csv`. **Không dùng `export_positions`**: tool đó không bỏ linh kiện "không lắp".
- [ ] **A3.** `RS485_TX` (J12 chân 11 tới U6 chân 4) thiếu trở nối tiếp. Hướng dẫn của ESP32-S3 khuyên có, không cho trị số. Nay tín hiệu còn đi qua cáp dẹt; chưa đối chiếu hướng dẫn của ESP32-P4.
- [ ] **A4.** `LCD_SCL` có R19 33 Ω nhưng thiếu tụ xuống GND. R19 nằm trên PCB, cách chip bằng cả đoạn cáp dẹt. Chạy 20 MHz trước, xem sóng rồi mới tăng.

## Firmware, trước khi nạp

Mã trong `firmware/` là bản xem trước camera cho ESP32-S3, không dùng được với kit P4. Viết mới theo Task 7 của [kế hoạch 30/12](ke-hoach-2026-12-30-p4-nano.md).

- [ ] **B1.** Đèn nền ở GPIO5, mức cao là sáng.
- [ ] **B2.** Màn là ST7796U, cảm ứng FT6336U ở địa chỉ 0x38.
- [x] **B3.** Console USB trùng chân RS-485. Hết hiệu lực 30/12/2026: RS-485 nay ở GPIO2, 3, 53.
- [ ] **B4.** Tamper: đọc GPIO20 bằng ATTEN2, ngưỡng đề xuất 0,72 / 1,00 / 1,40 V, đọc lặp vài lần để chống dội tiếp điểm.
- [ ] **B5.** Lúc khởi động: GPIO54 thấp để tắt Wi-Fi, GPIO53 (`RS485_DE`) thấp để không phát lên cáp.

## Cách kiểm tra

- [ ] **C2.** ERC coi phần lớn chân là passive, nên 0 lỗi không chứng minh nguồn và đầu ra nối đúng. Khai loại chân; giá trị, cực tính và điện áp kéo lên kiểm bằng script.
- [ ] **C3.** Bề rộng dây theo từng net nay do `tests/check_devkit.py` kiểm (DR-06), và DR-04 chặn việc tắt thêm phép kiểm DRC. Còn 9 phép DRC đang tắt, chưa xét từng phép có nên bật lại không.
- [ ] **C4.** Cuprio không tự cập nhật theo KiCad. Sau mỗi lần sửa phải đưa sang lại. Board đang dùng `2e687dd1-5713-44f6-be50-c009b1271c09` (bản 6, 30/12/2026), nhập thẳng từ KiCad: 52 linh kiện, 218 via, đủ mối nối. Bản nhập làm sai: mất giá trị linh kiện, mất tên chân U3, U5, D3, vùng GND thành thermal, và bít lớp phủ hàn dưới bụng U5, U7. Đã sửa trên Cuprio; nhập lại thì phải sửa lại. Chỉ đặt board bằng Gerber của KiCad. Board `ffdca114-6f15-44bf-8ae6-3356dfc95e7b` dựng từ IPC-2581, còn SS34. Board `61c47e79-f41f-43d9-b69d-c879e93ff7bf` chỉ có sơ đồ.
- [ ] **C5.** Cuprio vẽ được lúc bật nguồn (`scope: startup`) nhưng không có phần U7 giới hạn dòng, và không giả lập firmware bản này; điện áp các đường nguồn tính như không tải, trừ khi đặt `load: full`. Khai `loads` và `watts` thì phần nhiệt, sụt áp dây và tải tăng đột ngột tính được. Vẫn phải đo trên board thật.
- [ ] **C6b. Nhiệt nguồn.** Mô phỏng Cuprio 30/12/2026 trên board có đủ PCB, không khí 60 °C, +5V 2 A (gồm +3V3 0,3 A, kit 1,7 A qua D3): D3 124 °C; U5 109 °C (111 °C trên board nhập từ KiCad) và U3 104 °C, mức đặt ra 110 °C. **Đã đổi D3 từ SS34 (125 °C) sang SSL34 (150 °C)**, cùng vỏ, dư khoảng 26 °C. Đã thử thêm đồng quanh D3: vẫn 107 °C ở mặt board, nên không thêm. Kit lấy 1,06 A thì D3 100 °C, U3 98 °C, U5 91 °C. +3V3 lên 0,5 A thì U3 121 °C. Số cũ tính từ sơ đồ (U3 111 và 144 °C, U5 84 °C, chưa có D3) bỏ. Nhiệt D3 khai tay 0,75 W (1,7 A × 0,44 V) vì Cuprio không tự tính dòng qua D3. CT-06 đã hạ từ 0,5 xuống 0,37 A; ở mức này U3 khoảng 111 °C, quá mức đặt ra 1 °C. U5 không còn dư ở 2 A. Dòng tải vẫn là giả định: đo dòng thật của kit, màn, camera rồi so với CT-05 và CT-06 trong [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md).
- [ ] **C6c. Tụ X5R ở vùng nóng.** Các tụ Samsung mã `CL..A` là X5R, chỉ bảo đảm tới 85 °C. Ở ca nặng nhất (hộp 60 °C, +5V 2 A), mặt board quanh U5, L1 mô phỏng khoảng 99 đến 103 °C, nên C2, C4, C5, C27, C28, C29 có thể quá mức này. Có từ trước, không do đổi trở 30/12/2026. Đo nhiệt khi có board; nếu quá thì đổi sang X7R hoặc giảm tải.
- [ ] **C8. 12V_IN gần U7 (mức thấp).** Mô phỏng 30/12/2026 trên board có đủ PCB: ở 12 V, 0,93 A, Cuprio báo 12V_IN dao động gấp 1,2 lần mức 5% ở khoảng 140 kHz, vì trước U7 chỉ có C26 1 µF. Cuprio coi U7 là tải, còn thật ra U7 chỉ cho dòng đi qua và C3 10 µF nằm ngay sau nó, nên có thể báo quá. Chưa sửa mạch; đo khi có board, hoặc thêm tụ 10 µF 50 V nếu còn sửa PCB. Lần chạy chỉ có sơ đồ không báo lỗi này vì chưa có dây đồng. Nhiễu dội về nguồn 12 V của U5 ở 2 A nằm đúng mức giới hạn (0 dB dư); Cuprio khuyên thêm 10 µF ở `VIN`.

## Tài liệu

- [x] **D1.** Đặc tả gate ghi màn chịu 60 °C (số của MSP4031). Xong 29/12/2026: màn nay là MSP3526, lớp cảm ứng chạy tới 70 °C, tấm LCD tới 80 °C (specification tr. 5–6). Đã sửa phần dư nhiệt. Ngưỡng thử trong hộp giữ 60 °C, vì module chỉ chịu 65 °C.
- [x] **D2.** Đặc tả gate còn lấy Cuprio làm nguồn dữ liệu. Xong 30/12/2026: đã ghi chú đầu trang, bản gốc là KiCad `devkit/`.

## Cần đo hoặc bổ sung

- [ ] **E7.** C25 ở đầu ra U3 là tụ gốm 22 µF, datasheet AMS1117 tr. 4 ghi tụ tantalum. Đo xem U3 có dao động không.
- [ ] **E9. Thử công tắc tamper thật.** Mạch nay cho ít nhất 1,85 mA qua mỗi công tắc (trước là 0,08 mA). D2F-01L cần 1 mA ở 5 V (datasheet tr. 2); mức khoảng 1,56 mA ở 3,2 V là suy từ đồ thị tr. 5, Omron không vẽ vùng dưới 5 V.
- [ ] **E10.** J6 là tamper sau (tường), J7 là tamper trước (nắp): đã ghi vào `pinmap.md`, chưa ghi lên sơ đồ và mặt in PCB. Tấm gá và chỗ gắn hai công tắc đã có trong `enclosure/` (28/12/2026), chưa in thử.
- [ ] **E4.** Đo lúc bộ lưu điện 12 V chuyển nguồn, để biết có cần chip giám sát nguồn không.
- [ ] **E5.** Thiếu datasheet FB1 `GZ2012D101TF` và camera `OV5647`.
- [ ] **E6.** Đối chiếu [quy tắc Espressif](../ky-thuat/quy-tac-espressif.md) với bản hướng dẫn phần cứng của ESP32-P4, vì bản hiện có soạn từ tài liệu ESP32-S3.
- [ ] **E13. Đo kit và cáp thật.** Thứ tự chân và chiều rãnh của hai cáp dẹt, đầu IDC có vướng giắc loa ở P1 không, dòng tiêu thụ của kit, độ nét camera ở 50–70 cm.
