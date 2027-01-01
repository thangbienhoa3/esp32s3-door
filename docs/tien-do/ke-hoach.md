# Kế hoạch chung: khoá cửa nhận diện khuôn mặt

Cập nhật 01/01/2027. Tổng hợp gần nhất: 31/12/2026. **Đây là file kế hoạch duy nhất của dự án.** Việc còn lại, lỗi cần sửa, quyết định và nhật ký đều nằm ở đây. Kết quả kiểm tra board ở [báo cáo](report.md), thiết kế ở [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md), chân ở [bảng chân](../ky-thuat/pinmap.md).

**Tình hình:** Chưa đặt board được. Giữ R24 12 kΩ và dùng cáp bốn lõi 1 m qua tường. U8 đã thay D3 trong `devkit/` và `fab/devkit/` ngày 01/01/2027, đạt luật JLCPCB. Còn phải đo tải và nhiệt của kit trước khi đặt. Trong lúc chờ hàng, làm firmware phần thử được trên máy tính.

**Cách cập nhật**

1. Có thay đổi thì sửa ngay mục liên quan, rồi thêm một dòng vào [nhật ký](#11-nhật-ký) dưới ngày hôm đó: `Thêm`, `Đổi`, `Bỏ` hoặc `Xong`, kèm mã việc và lý do.
2. Cuối mỗi ngày tổng hợp một lần, chưa kịp thì làm ngay đầu phiên kế tiếp: soát mục 1 đến 10 cho khớp nhật ký, bỏ ý trùng, chuyển việc xong sang mục 10, chọn lại việc tiếp theo, rút nhật ký của ngày còn vài dòng, ghi lại ngày "Tổng hợp gần nhất".
3. Không tạo file kế hoạch, danh sách việc hay danh sách lỗi khác. Bản cũ xem trong lịch sử git.
4. Sửa xong chạy `docs/tien-do/ke-hoach.py` để dựng lại `ke-hoach.html`. Không sửa tay file HTML.
5. Mã việc gồm tên phần và số nguyên: `MUA` mua và đo, `MACH` mạch, `KIEM` cách kiểm tra, `VO` vỏ hộp, `FW` firmware, `NHA` board trong nhà, `DIEN` cấp điện và thử. Việc mới lấy số kế tiếp trong phần đó. Không đánh số lại, không dùng lại mã đã bỏ. Số không phải thứ tự làm.
6. Nhắc tới một việc thì viết tên kèm mã, ví dụ "Đổi FB1 (`MACH-1`)". Mã cũ như A13, 7.1 tra ở [bảng đổi mã](#mã-cũ-sang-mã-mới).
7. Chỉ đánh dấu `[x]` khi có bằng chứng.
8. Sau tên việc ghi việc đó đang chờ gì, in nghiêng: *Cần bạn mua hoặc chốt.*, *Chờ hàng về để đo.*, *Chờ việc trước xong.* hoặc *Chờ có board.* Không ghi gì là làm được ngay.
9. Dòng "Tình hình" ở đầu file là tiêu đề của trang HTML: câu đầu là kết luận, sửa mỗi lần tổng hợp. Bản đồ tuyến nằm trong `ke-hoach.mau.html`, chỉ sửa khi thêm hoặc bỏ một chặng lớn.

## 1. Việc tiếp theo

| Thứ tự | Việc | Ai làm | Chờ gì |
|---|---|---|---|
| 1 | Mua kit, màn, hai cáp dẹt kèm một rào nối cao 2×13 (`MUA-1`, `MUA-3`, `MUA-4`) | Người dùng | Không |
| 2 | Firmware phần thử được trên máy tính (`FW-1` đến `FW-3`, `FW-7`) | Claude | Không |
| 3 | Đo camera, đầu cáp, màn thật rồi in thử `thu-camera.stl` (`MUA-6`, `VO-7`) | Người dùng | Hàng về |
| 4 | Đo dòng và điện áp của kit khi tải nặng (`MUA-8`, `MACH-3`, `MACH-4`, `MACH-6`) | Người dùng | Kit |
| 5 | Đặt board | Người dùng | Việc 4, chốt cách nạp USB (`MACH-2`), xưởng xác nhận thông số (`MACH-12`) |
| 6 | Mua module cho phần trong nhà rồi lắp thử trên bàn (`MUA-10`, `NHA-1`) | Người dùng lắp, Claude viết firmware | Không |

## 2. Quyết định đã chốt

| Ngày | Quyết định |
|---|---|
| Trước 30/12/2026 | Mở khoá bằng khuôn mặt và PIN. Relay ở board trong nhà, nối RS-485. Không Wi-Fi, không Bluetooth. Có bộ lưu điện 12 V, chìa ngoài, gạt tay trong |
| 28/12/2026 | Đăng ký khuôn mặt bằng webcam laptop trong nhà. KiCad là bản gốc, Cuprio chỉ mô phỏng |
| 29/12/2026 | Kit ESP32-P4-NANO mua rời, nối bằng hai cáp dẹt. Hộp dài, mỏng, kit ở trên, PCB ở dưới. Có khung chống cắm ngược |
| 30/12/2026 | U5 là LMR33630 ra 5,1 V. D3 là SSL34. R11 nối tiếp tụ 1 nF |
| 30/12/2026 | Camera OV5647 bản 70° thường, không đèn hồng ngoại. Cửa không cần chạy trong tối hoàn toàn |
| 30/12/2026 | Chống ảnh giả bằng phần mềm: quay đầu ngẫu nhiên (bắt buộc) và mô hình AI (thử nghiệm). Không mua cảm biến ToF hay module nhận diện rời |
| 31/12/2026 | Màn đổi sang 4.0 inch MSP4031, thay MSP3526 3.5 inch. Chấp nhận mức 50 °C, không lắp nơi nắng (`MUA-9`) |
| 01/01/2027 | Thử U8 [LM66200DRLR](https://www.ti.com/lit/ds/symlink/lm66200.pdf) thay D3 trên [board Cuprio hiện có](https://cuprio.dev/app/connect/ffdca114-6f15-44bf-8ae6-3356dfc95e7b) để giảm sụt áp. Giữ U5 ở 5,1 V. Cùng ngày đã đưa vào KiCad (`MACH-13`). |
| 01/01/2027 | [Cáp J4 xuyên tường](../ky-thuat/pinmap.md#j4-cáp-ra-bộ-trong-nhà) dài khoảng 1 m, hai đầu lắp phích, không đổi chân PCB. |
| 01/01/2027 | Phần trong nhà của bản đồ án lắp bằng kit ESP32-S3 và module có sẵn, không vẽ PCB (`NHA-1`). PCB riêng để dành cho bản lắp thật |

## 3. Mua và đo

- [ ] **MUA-1. Mua kit ESP32-P4-NANO.** *Cần bạn mua hoặc chốt.* Mua rời, không mua bộ KIT-A vì camera của bộ đó quá hẹp (ống kính 6 mm, phải đứng cách khoảng 0,9 m).
- [ ] **MUA-3. Mua hai cáp dẹt 2×13.** *Cần bạn mua hoặc chốt.* Theo mô hình hộp, đo giữa hai đầu cáp: P1 khoảng 30 mm, P2 khoảng 85 mm. Đầu P1 cần thêm một rào nối cao 2×13 (8,5 mm) để vượt giắc loa. Đo đầu IDC: mô hình lấy 38 × 6,1 × 8,7 mm; nếu dài hơn 38 mm thì đầu P2 đè lên nút RESET.
- [ ] **MUA-4. Mua màn MSP4031.** *Cần bạn mua hoặc chốt.* Đổi từ MSP3526 3.5 inch ngày 31/12/2026. Chọn đúng 4.0 inch, cảm ứng điện dung, có cổng cáp dẹt 14 chân; MSP4030 là bản không cảm ứng, MSP4021 là cảm ứng điện trở, đều không dùng. [Shopee](https://shopee.vn/product/972724310/27616112294) ghi chung 2.8/3.2/3.5 và "Mps4031" nên phải hỏi có đúng bản 4.0 inch không. Đo màn thật: bo 60,88 × 108 mm, lỗ 54,88 × 102 mm, thứ tự 14 chân so với J3.
- [ ] **MUA-5. Đo phích và công tắc.** *Chờ hàng về để đo.* Lỗ cáp ở lưng hộp ngoài là 9,5 mm (`CABLE_HOLE`), phích bốn cực bước 3,81 mm rộng khoảng 15 mm, nên phích lắp sẵn không chui qua được. Phải để trần đầu phía ngoài, luồn xong mới siết phích, hoặc khoét lỗ rộng hơn. Cần chốt thêm chỗ để phần dây thừa của cáp 1 m. Đo phích J4, công tắc tamper, đường kính dây, jack và vỏ cầu chì.
- [ ] **MUA-6. Đo kit và cáp thật.** *Chờ hàng về để đo.* Thứ tự chân và chiều rãnh của hai cáp dẹt, đầu IDC có vướng giắc loa ở P1 không, dòng tiêu thụ của kit, độ nét camera ở 50–70 cm. Với camera, xem thêm: tiêu cự khoảng 3,6 mm, có kính lọc hồng ngoại, bo khoảng 25 × 24 mm, cáp 15 chân, ảnh lúc thiếu sáng (thiếu thì thêm đèn trắng).
- [ ] **MUA-8. Chạy thử màn, camera và nhận diện cùng lúc trên kit.** *Chờ hàng về để đo.* Phím dưới 100 ms, camera từ 10 hình/giây, nhận người trong 2 giây. Đo dòng 5 V của kit lúc đó.
  - Chỉ có đồng hồ vạn năng: đo ở lỗ 10 A, mắc nối tiếp dây 5 V, giữ Wi-Fi tắt. Đồng hồ chỉ cho dòng trung bình, không thấy đỉnh ngắn.
  - Mốc tạm, tự đặt để chừa chỗ cho đỉnh: trung bình dưới 0,5 A thì rủi ro thấp; 0,5–0,8 A thì mượn máy hiện sóng đo đỉnh; trên 0,8 A thì xem lại nguồn (`MACH-3`, `MACH-4`).
  - Ước lượng 31/12/2026: khoảng 0,66 A ở 4,5 V khi tắt Wi-Fi. Camera 250 mA và hiệu suất 85% là giả định, chưa có số đo công bố của kit.
- [ ] **MUA-10. Mua kit và module cho phần trong nhà.** *Cần bạn mua hoặc chốt.* Dùng cho `NHA-1`. Chưa chọn mã hàng, chưa hỏi giá.
  - **Kit ESP32-S3** có sẵn chân cắm, đủ các GPIO trong [bảng gán chân board trong](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#gán-chân-board-trong). Kit S3 cũ còn thì xem lại có dùng được không.
  - **Đế mở rộng có vít** đúng số chân và bề rộng của kit, để bắt dây khỏi hàn.
  - **Module relay 1 kênh:** cuộn 5 V, kích mức cao, nhận tín hiệu 3,3 V. Không mua loại kích mức thấp: cửa có thể tự mở lúc khởi động.
  - **Module RS-485** chạy 3,3 V (MAX3485 hoặc SP3485), có chân DE/RE. Không mua MAX485 loại 5 V: có thể làm hỏng chân ESP32-S3.
  - **Module hạ áp 12 V xuống 5 V:** ra 5 V cố định, từ 2 A.
  - **Chốt điện 12 V** thường khoá, tối đa 1 A, có ổ chìa ngoài và cần gạt trong.
  - **Bảo vệ:** cầu chì tổng 3 A, cầu chì 1 A cho dây 12 V ra hộp ngoài, diode 1N4007 gắn ngay tại khoá, hai trở 10 kΩ kéo GPIO21 và GPIO6 xuống GND.
  - **Nguồn** 12 V một chiều 3 A, cút nối dây.
  - **Mua thêm sau:** W5500, DS3231, còi 5 V, LED, nút nhấn, công tắc từ, bộ lưu điện 12 V.

## 4. Trước khi đặt board

**Còn chặn việc đặt board:** Ba lỗi nguồn (`MACH-3`, `MACH-4`, `MACH-6`) cần số đo dòng thật của kit, vì có thể phải đổi linh kiện. Cần chọn cách nạp USB (`MACH-2`). Sửa mạch xong phải xuất lại `fab/devkit/` và so lại Gerber, file khoan (`KIEM-5`).

### Mạch

- [ ] **MACH-2. Cắm USB vào kit khi chưa có 12 V.** *Cần bạn mua hoặc chốt.* Kit có điện, còn U6 và màn thì không, dòng có thể chạy ngược qua chân tín hiệu. Suy luận từ netlist, chưa đo. `logic.py` mô phỏng riêng ca chỉ cắm USB: dòng ngược về +5V 2,9 mA, +5V nổi 2,10 V. Tạm thời cấp 12 V trước, hoặc rút hai cáp dẹt ở phía PCB rồi mới nạp. **Thêm 01/01/2027:** thử riêng kit bằng USB, không nối cáp dẹt, thì không phải sửa mạch. Kit có Q2 và U13 chặn dòng từ 5 V về cổng USB (sơ đồ kit, khối POWER), nên cắm USB khi đã có 12 V không đẩy điện về máy tính. Ca nối cáp mà chỉ có USB vẫn chưa kết luận được: mô phỏng không có diode bảo vệ chân của U6 và màn.
  - **Cuprio, bản xuất 25.** Khi ngắt 12 V và giữ `KIT_5V` ở 5 V, Cuprio tính dòng ngược qua U8 khoảng 1 µA. Kết quả này chỉ xét đường nguồn, chưa loại trừ dòng qua GPIO.
- [ ] **MACH-3. 5 V tại kit có thể thấp.** *Chờ hàng về để đo.* U5 ra 5,1 V, D3 (SSL34) sụt tối đa 0,45 V ở 3 A nên kit nhận khoảng 4,65 V, thấp hơn nữa khi tải nhảy. IC nguồn trên kit cần ít nhất 4,5 V (MP1658 tr. 3). Mô phỏng Cuprio 30/12/2026 (ép điện áp ở `KIT_5V`): 4,71 V khi kit lấy 1,06 A, 4,67 V khi lấy 2,0 A, chưa tính cáp dẹt và lúc tải nhảy. Đo tại chân 5 V của kit khi tải nặng (CT-12 trong đặc tả). Tải nhảy từ 0,50 lên 1,80 A: `simulate.py` cho 4,784 V trước D3, trừ sụt áp D3 thì đầu cáp chỉ còn khoảng 4,41 V, **dưới mức 4,5 V**. Số này ghép hai mô hình, chưa tính cáp và tụ trên kit. **Mô phỏng 31/12/2026** (`tests/power_scenarios.py`, cáp 0,04 Ω giả định): kit còn từ 4,5 V khi tải nhảy từ 0,3 A lên tối đa 0,92 A với linh kiện xấu nhất, 1,78 A với linh kiện điển hình. Trần thiết kế là 1,7 A. Ca xấu nhất cộng dồn mọi dung sai và coi tải nhảy trong 2 µs, nên là cận dưới.
  - **KiCad dùng U8, 01/01/2027.** `MP-TAI-NHAY` đạt: kit lấy tới 2,04 A vẫn còn từ 4,5 V. Cũng mô hình đó, tải nhảy 0,3 lên 1,7 A, nếu U8 nóng lên 107 mΩ thì kit còn 4,50 V, thêm tụ chỉ còn 40% thì 4,43 V. Datasheet chỉ cho điện trở tới 105 °C, nên vẫn phải đo.
  - **Cuprio, bản xuất 25.** Ở nguồn 12 V, tải tăng từ 0,3 lên 1,7 A trong 2 µs, cáp 40 mΩ và U5 ở cận thấp, ngspice cho 4,35 V với D3 và 4,65 V với U8 giả định 60 mΩ. Tính thêm điện trở đường đồng và hai tụ mới, điện áp còn 4,59 V. Khi giả định U8 có điện trở 107 mΩ và tụ còn 40% điện dung danh định, điện áp xuống 4,44 V, dưới mức yêu cầu 4,5 V.
- [ ] **MACH-4. U7 có thể ngắt khi kit tải nặng.** *Chờ hàng về để đo.* [Kết quả 01/01](report.md#mach-4). Giữ R24 12 kΩ. Với nguồn 12 V, cáp 1 m, kit 1,7 A và U3 0,3 A, ngspice cho 0,994 A ở KiCad D3 và 0,952 A ở bản U8. Cuprio cho 0,937 A ở U8. Chưa kết luận đạt CT-07. Ngưỡng thấp 0,87 A với 12 kΩ là nội suy. Cuprio không xác minh được ngắt sau 4 ms và tự thử lại sau 540 ms. Bắt đầu đo với kit 0,8 A quy đổi, kiểm tra J4, 5 V ngay tại kit và dòng qua U7 khi bật nguồn, đóng khoá và tăng tải.
- [ ] **MACH-5. Nguồn yếu và tải nặng.** *Chờ hàng về để đo.* Đã thêm [bảng tải thử theo điện áp J4](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#tải-thử-trước-khi-có-số-đo-phần-cứng) và ca quá tải 9 V, 12 V. Giữ R24 ở 12 kΩ. Mức thử liên tục tối đa cho +5V: 1,30 A ở 9 đến dưới 12 V, 1,80 A ở 12 đến dưới 13 V, 2,00 A ở 13 đến 15 V. Chưa xác định tải thực của kit, cần đo đồng thời CT-07 và CT-12.
- [ ] **MACH-6. Nhiệt nguồn.** *Chờ hàng về để đo.* Mô phỏng Cuprio 30/12/2026 trên board có đủ PCB, không khí 60 °C, +5V 2 A (gồm +3V3 0,3 A, kit 1,7 A qua D3): D3 124 °C; U5 109 °C (111 °C trên board nhập từ KiCad) và U3 104 °C, mức đặt ra 110 °C. **Đã đổi D3 từ SS34 (125 °C) sang SSL34 (150 °C)**, cùng vỏ, dư khoảng 26 °C ([datasheet](../datasheets/nguon/D3_SSL34_C382787.pdf) tr. 1). Datasheet tr. 2 còn giảm dòng cho phép khi vỏ trên 100 °C: ở 125 °C chỉ còn 1,5 A, nên phải đo nhiệt vỏ D3. Đã thử thêm đồng quanh D3: vẫn 107 °C ở mặt board, nên không thêm. Kit lấy 1,06 A thì D3 100 °C, U3 98 °C, U5 91 °C. +3V3 lên 0,5 A thì U3 121 °C. Số cũ tính từ sơ đồ (U3 111 và 144 °C, U5 84 °C, chưa có D3) bỏ. Nhiệt D3 khai tay 0,75 W (1,7 A × 0,44 V) vì Cuprio không tự tính dòng qua D3. CT-06 đã hạ từ 0,5 xuống 0,37 A; ở mức này U3 khoảng 111 °C, quá mức đặt ra 1 °C. U5 không còn dư ở 2 A. Ở mức thử 1,80 A với nguồn 12 V: D3 khoảng 117 °C, U3 và U5 khoảng 102 °C. Dòng tải vẫn là giả định: đo dòng thật của kit, màn, camera rồi so với CT-05 và CT-06 trong [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md). **Thêm 31/12/2026:** kit 1,3 A (tổng +5V 1,6 A), không khí 60 °C: D3 104 °C, U3 100 °C, U5 96 °C, đều dưới 110 °C.
  - **Cuprio bản 29, cáp 1 m.** Không khí 60 °C, U5 giả định hiệu suất 90%, kit 0,8 / 1,0 / 1,3 / 1,7 A và U3 0,3 A. Lõi U5 ước tính 98 / 104 / 114 / 127 °C. Hai mức cao vượt CT-02. Mặt board tại U8 đạt 79 / 82 / 89 / 98 °C. Chưa biết nhiệt độ lõi U8. Xem [báo cáo](report.md#mach-4).
- [ ] **MACH-7. Tụ X5R ở vùng nóng.** *Chờ có board.* Các tụ Samsung mã `CL..A` là X5R, chỉ bảo đảm tới 85 °C. Ở ca nặng nhất (hộp 60 °C, +5V 2 A), mặt board quanh U5, L1 mô phỏng khoảng 99 đến 103 °C, nên C2, C4, C5, C27, C28, C29 có thể quá mức này. Có từ trước, không do đổi trở 30/12/2026. Đo nhiệt khi có board; nếu quá thì đổi sang X7R hoặc giảm tải.
- [ ] **MACH-8. 12V_IN gần U7 (mức thấp).** *Chờ có board.* Mô phỏng 30/12/2026 trên board có đủ PCB: ở 12 V, 0,93 A, Cuprio báo 12V_IN dao động gấp 1,2 lần mức 5% ở khoảng 140 kHz, vì trước U7 chỉ có C26 1 µF. Cuprio coi U7 là tải, còn thật ra U7 chỉ cho dòng đi qua và C3 10 µF nằm ngay sau nó, nên có thể báo quá. Chưa sửa mạch; đo khi có board, hoặc thêm tụ 10 µF 50 V nếu còn sửa PCB. Lần chạy chỉ có sơ đồ không báo lỗi này vì chưa có dây đồng. Nhiễu dội về nguồn 12 V của U5 ở 2 A nằm đúng mức giới hạn (0 dB dư); Cuprio khuyên thêm 10 µF ở `VIN`.
- [ ] **MACH-9. Tụ đầu ra U3.** *Chờ có board.* C25 ở đầu ra U3 là tụ gốm 22 µF, datasheet AMS1117 tr. 4 ghi tụ tantalum. Đo xem U3 có dao động không.
- [ ] **MACH-10. Ghi tên hai công tắc tamper lên sơ đồ và PCB.** J6 là tamper sau (tường), J7 là tamper trước (nắp): đã ghi vào `pinmap.md`, chưa ghi lên sơ đồ và mặt in PCB. Tấm gá và chỗ gắn hai công tắc đã có trong hộp P4 (`VO-10`), chưa in thử.
- [ ] **MACH-12. Xác nhận thông số với xưởng.** *Cần bạn mua hoặc chốt.* Via 0,6/0,3, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe 0,2, dày 1,6 mm, đồng 1 oz (35 µm).
  - **KiCad 01/01/2027:** vành đồng 12 lỗ này là 0,20 mm, đạt mức 0,18 mm (`KIEM-9`). Dòng dưới chỉ đúng cho bản Cuprio.
  - **Cuprio, bản xuất 25.** Cuprio báo 12 lỗ tản nhiệt U7 có vành đồng 0,15 mm. Nếu xưởng xếp chúng vào nhóm lỗ xuyên mạ trên board hai lớp, đồng 1 oz, mức tối thiểu của [JLCPCB](https://jlcpcb.com/capabilities/Capab) là 0,18 mm. Hỏi xưởng áp dụng quy định nào cho các lỗ này.

### Cách kiểm tra

- [ ] **KIEM-2. Phép kiểm DRC đang tắt.** Bề rộng dây theo từng net nay do `tests/check_devkit.py` kiểm (DR-06), và DR-04 chặn việc tắt thêm phép kiểm DRC. Còn 9 phép DRC đang tắt, chưa xét từng phép có nên bật lại không, trước hết là luật courtyard. **Thử 31/12/2026** trên bản sao với mức luật mặc định của KiCad: bật lại luật courtyard sẽ báo 2 lỗi, U7 sát FB1 và J3 sát J4. Phải dời linh kiện hoặc chấp nhận có lý do; chưa sửa. MCP không có lệnh bật luật, phải bật trong Board Setup.
- [ ] **KIEM-3. Phạm vi dùng Cuprio.** Board này nay ở bản 30, mạch giống bản 25 (có U8). Ghi chú dưới viết cho bản 8, chưa soát lại cho bản 25. [Cuprio bản 8](https://cuprio.dev/app/connect/ffdca114-6f15-44bf-8ae6-3356dfc95e7b) dùng để mô phỏng điện. Bản này còn FB1 cũ, pad nhiệt U7 cũ và chữ in trước khi sửa. Dùng file KiCad và Gerber trong `fab/devkit/` để kiểm gia công. Không dùng gói sản xuất của Cuprio bản 8.
- [ ] **KIEM-4. Phần Cuprio không mô phỏng được.** *Chờ có board.* Cuprio vẽ được lúc bật nguồn (`scope: startup`) nhưng không có phần U7 giới hạn dòng, và không giả lập firmware bản này; điện áp các đường nguồn tính như không tải, trừ khi đặt `load: full`. Khai `loads` và `watts` thì phần nhiệt, sụt áp dây và tải tăng đột ngột tính được. Vẫn phải đo trên board thật.
- [ ] **KIEM-5. Hai chỗ script chưa kiểm được.** *Cần bạn mua hoặc chốt.* Chập hai net chỉ dựa vào DRC; hình trong Gerber và file khoan chưa được `check_devkit.py` so với PCB. Chờ người dùng duyệt thành yêu cầu, xem "Đề xuất thêm" trong `yeu-cau-kiem-thu.md`. Đã so tay ngày 30/12/2026 (PCB lúc đó có SHA-256 `f933d056…`): 8 lớp Gerber khớp, 297/297 lỗ khớp vị trí và đường kính ([bước 5.4](../kiem-thu/2026-12-30-mach-p4-nano.html#gate56)). Sau đó đổi FB1 làm mã SHA-256 của PCB khác đi. So lần xuất 31/12/2026 với lần ngay trước đó thì Gerber và file khoan chỉ khác ngày giờ. Sửa mạch thì phải so lại. Từ 31/12/2026 `tests/electrical.py` tự tìm hai net chạm nhau trên cùng lớp: 72 net, không có cặp nào. Phần so hình Gerber vẫn chưa làm.
- [ ] **KIEM-6. Soát cuối.** *Chờ việc trước xong.* Ghi kết quả, kích thước hộp mới và phần chưa thử vào `report.md` và đặc tả; soát toàn bộ thay đổi; hỏi người dùng trước khi commit.

### Đã xong nhưng còn phải nhớ

- [x] **MACH-11. Board ngoài không có bảo vệ quá dòng.** Xong 29/12/2026 trên sơ đồ và PCB, người dùng duyệt: U7 `TPS26600PWPR` (LCSC C544399; C202261 là bản `PWPT`, cùng chip khác cuộn), HTSSOP-16, thay cho D2, kèm C26 và R24. ERC 0, DRC 0 lỗi, 0 dây hở. Chưa đo trên board thật. Nguồn: TI SLVSDG2G.
  - Thứ tự: J4 → D4 → tụ 1 µF 50 V (`CL10A105KB8NNNC`, đã có trong BOM) → IC → 12V_P (C3, FB1 giữ nguyên).
  - `ILIM`: 12 kΩ 1% xuống RTN. Khoảng 0,95–1,05 A ở tr. 7 là giới hạn dòng chủ động. Với MODE hở xem MACH-4.
  - `UVLO` nối vào IN. **Không nối RTN**: ngưỡng có sẵn là 14,25–15,75 V, board 12 V sẽ không lên điện (tr. 7, 19).
  - `OVP` nối RTN: ngắt ở 31–34 V, dưới mức làm việc 36 V của U5 (tr. 7).
  - `MODE` để hở: quá dòng 4 ms thì ngắt, thử lại sau 540 ms (tr. 21–23). `dVdT`, `IMON`, `FLT`, `SHDN` để hở. Datasheet không viết rõ việc để hở `SHDN`; suy từ hình 69 và áp tự có 2,7 V (tr. 7, 37).
  - **RTN và pad giữa là một đảo đồng riêng, không được nối GND**: nối vào thì mất chống ngược cực và IC hỏng khi đấu ngược (tr. 26, 37).
  - Mô phỏng Cuprio (board riêng `082330fc-82de-4b8e-9efc-7759499dc545`, bản 9): 0 lỗi ở tải thường. Cuprio không mô phỏng được việc U7 ngắt dòng, quá áp, đấu ngược. Khi có board, thử bằng nguồn chỉnh được: đấu ngược cực, tăng tải qua 1 A, chập 12V_P.
  - Không bảo vệ được khi chập trước IC (J4, D4, dây), nên demo riêng hộp ngoài vẫn cần cầu chì 1 A trên dây dương.

## 5. Vỏ hộp

**Sửa:** `enclosure/enclosure.py`, `enclosure/render.py`, `docs/ky-thuat/camera-placement.md`. **Dựng lại:** các file STL, PNG, GLB trong `enclosure/`

**Màn 4.0 inch không làm hộp to ra.** Bo màn 60,88 × 108 mm đặt từ y = 69,5 tới 177,5, cao hơn màn cũ 11,5 mm; cửa màn 56,6 × 84,4 mm. Bản chi tiết siết nắp ở cạnh dưới nên không còn trụ vít sát màn, và vẫn đủ chỗ nếu hàng chân cắm sau màn đã hàn sẵn.

Hộp mới dài và mỏng (người dùng chốt 29/12): kit nằm trên, PCB nằm dưới, cùng tựa vào lưng hộp. Kích thước **78,4 × 188,2 × 48,2 mm** kể cả tấm gá (hộp cũ 78,4 × 140,2 × 49). Nếu xếp kit chồng lên PCB thì hộp khoảng 78 × 140 × 65 mm và kit nằm ngay trên mạch nguồn nóng.

- [ ] **VO-6. Khung chống cắm ngược phía kit.** *Chờ hàng về để đo.* Người dùng chốt 29/12. Khung in rời, bắt chung 4 vít của kit, ôm hàng chân P1 và P2, có rãnh nhận gờ của đầu cáp IDC nên xoay 180° không vào được. In nổi `P1`, `P2` và dấu chân 1. Tính cả rào nối cao ở P1 và giắc loa sát bên. Cáp P1 ngắn hơn cáp P2, không với tới P2. Chỉ chốt kích thước sau khi đo đầu cáp và kit thật. **Đạt khi:** mô hình đầu cáp xoay 180° va vào khung, cắm đúng thì không.
- [ ] **VO-7. Chỗ gắn camera.** *Chờ hàng về để đo.* Đã vẽ: bo xoay 90° cho ảnh dọc, cổng cáp quay sang trái, 4 trụ vít M2, lỗ ống kính 9,2 mm. Vị trí lỗ vít (12,5 × 21 mm), tâm ống kính (cách mép cổng cáp 14,5 mm) và chiều cao ống kính (5,9 mm) là số giả định của bo OV5647 thông dụng. In `thu-camera.stl` (36 × 36 mm) thử với camera thật trước khi in nắp; sai thì sửa nhóm hằng số `CAM_`.

**Đạt khi:** không va chạm giữa mọi khối, treo hộp và mở nắp không kẹt, dây 12 V cách công tắc tamper ít nhất 3 mm, cả hai cáp dẹt có đường đi thật trong mô hình.

[Bản phác 31/12/2026](../ky-thuat/phac-vo-p4.pdf) là 78,4 × 188,2 × 48,2 mm, đã thay bằng mô hình chi tiết trong `enclosure/`. Sửa số thì chạy lại `enclosure.py`, `render.py`, `glb.py`.

### Phần của hộp cũ sẽ dùng lại

- **Ba phần in:** tấm gá, đế, nắp. Treo vào hai móc trên rồi ngả đáy vào tường, khoá bằng hai vít M3 ở cạnh dưới. Demo chỉ cần chỗ bắt vít.
- **Tamper:** J6 tì vào miếng rời của tấm gá, J7 bị chốt trên nắp đè. Lỗ vít công tắc là rãnh 3 mm: nới vít, đẩy tới khi nghe tách, đẩy thêm 0,3 mm rồi siết.
- **Cáp tường:** qua lỗ ở lưng hộp có gioăng, siết dây rút, để dư khoảng 15 cm. Không đi chung ống với điện 220 V.
- **Jack nguồn `DC-022B-2.0`** (LCSC C319097, 30 V 2 A): lỗ tròn 8,4 mm ở cạnh dưới, góc trái. Hỏi đường kính ren trước khi in. Bắt J7 trước rồi mới gắn jack. Jack chỉ để demo; lắp lên tường thì tháo dây jack khỏi J4 rồi mới nối cáp tường.
- **Cầu chì 5×20:** gối đỡ nhận vỏ tới 13 mm, chừa dài 50 mm. Chưa chọn mã.
- **Dây 12 V:** đi hết ở nửa trái, cách công tắc tamper ít nhất 3 mm, buộc 5 dây rút 2,5 × 100 mm. Không cần hàn: jack và vỏ cầu chì có sẵn dây, nối bằng cút cần gạt, đầu cos pin rỗng ở J4. Nhãn `12V+`, `GND`, `J6`, `J7`.
- **Công tắc `D2F-01L`** chỉ có chân hàn: nhờ tiệm hàn sẵn dây vào COM và NO, đầu kia là đầu PH 2,0 mm 2 chân.
- **Cáp màn:** 14 sợi, 0,5 mm, dài 80 mm, tiếp điểm cùng mặt (LCSC C5371209). Vừa hộp mới, xem `VO-8`. Cáp 30 cm kèm theo màn là loại khác, không dùng.

Đo trước khi in: khoảng cách lỗ đế âm (đang lấy 83,5 mm), phích J4, đường kính cáp, gioăng và dây, công tắc thật. Hộp có khe gió, không chống nước.

Khi mua màn: xem `MUA-4` và `MUA-9`.

## 6. Firmware P4

Viết mới. Mã xem trước camera cho ESP32-S3 đã xoá ngày 30/12/2026, còn trong git (`c9ce105`).

**Sửa:** `firmware/`. **Dùng lại, không sửa:** `~/IoT/firmware/kit-console/core/` (nhận diện, tư thế mặt, kho mẫu)

Máy đã có ESP-IDF 5.4.3, bộ biên dịch RISC-V và model nhận diện bản P4 trong `~/IoT/.local/face-smoke-session/`.

- [ ] **FW-1. Đổi target sang `esp32p4`.** Flash 16 MB, bật PSRAM, console UART0. Bản chip v3.x cần ESP-IDF mới hơn (Waveshare khuyên 5.5.4); chưa biết kit thuộc bản nào, nên build bằng 5.4.3 trước và ghi rõ.
- [ ] **FW-2. Khai chân trong `main/board.h`.** Mọi GPIO theo bảng chân. Thêm phép kiểm vào `tests/test_checkers.py`: số trong `board.h` phải trùng `pinmap.md`. Lúc khởi động: GPIO54 thấp để tắt Wi-Fi, `RS485_DE` (GPIO53) thấp để không phát lên cáp.
- [ ] **FW-3. Phần lõi thử được trên máy tính.** Viết test trước:
  - `tamper_classify(int mv)`: ngưỡng 720, 1000, 1400 mV, cần 3 lần đọc giống nhau để chống dội tiếp điểm. Đọc GPIO20 bằng ATTEN2.
  - `pin_entry`: 6 chữ số, xoá được, tự xoá khi hết giờ. Hộp ngoài không tự xét PIN đúng hay sai; board trong nhà giữ quyền đó.
- [ ] **FW-4. Trình điều khiển màn, cảm ứng, tamper, RS-485.** *Chờ việc trước xong.* Màn ST7796S (MSP4031, tấm nền TN nên dùng chuỗi khởi tạo của hãng) qua SPI bắt đầu 20 MHz (`esp_lcd_st7796`), cảm ứng FT6336U ở địa chỉ 0x38, đèn nền GPIO5 mức cao là sáng, tamper qua ADC ATTEN2, RS-485 bán song công với DE tự động.
- [ ] **FW-5. Chạy camera OV5647.** *Chờ việc trước xong.* Dùng `esp_video` 2.6 và `esp_cam_sensor` 2.7, chế độ 800 × 640, RAW8, 50 hình/giây. Xoay ảnh theo chiều gắn trong hộp.
- [ ] **FW-6. Phát hiện và nhận diện mặt.** *Chờ việc trước xong.* Dùng model P4, nối với lõi của `kit-console`. Trỏ đường dẫn tới `~/IoT`, **không chép mã sang repo này vì repo công khai**.
- [ ] **FW-7. Chống ảnh giả, lớp 1: quay đầu ngẫu nhiên.** Viết test trước, phần chọn yêu cầu và xét kết quả phải chạy được trên máy tính. Dùng `face_pose` của `kit-console`.
  - Màn hình đưa ra chuỗi yêu cầu ngẫu nhiên (trái, phải, nhìn thẳng), mỗi yêu cầu có hạn vài giây. Sai hướng, quá hạn hoặc mất mặt thì làm lại từ đầu với chuỗi mới.
  - Kiểm vẫn là cùng một người suốt chuỗi, để không đổi ảnh giữa chừng được. Đạt lớp 1 vẫn phải nhập PIN.
- [ ] **FW-8. Chống ảnh giả, lớp 2: mô hình AI.** *Cần bạn mua hoặc chốt.* **Thử nghiệm, không chặn các bước sau.** Mô hình [Silent-Face-Anti-Spoofing](https://github.com/minivision-ai/Silent-Face-Anti-Spoofing) (Apache 2.0, ảnh vào 80 × 80, khoảng 0,43 triệu tham số). Chuyển sang ONNX rồi ESP-DL bằng `esp-ppq`. Chưa ai thử trên P4 trong dự án này.
  - Đo thời gian chạy và độ chính xác trước và sau khi lượng tử hoá. Tác giả ghi kết quả đổi theo camera và ánh sáng, nên có thể phải huấn luyện thêm bằng ảnh từ OV5647.
  - Không kịp hoặc không đạt thì tắt lớp này, giữ lớp 1 và PIN.
- [ ] **FW-9. Giao diện trên màn hình.** *Chờ việc trước xong.* Xem trước camera, trạng thái khuôn mặt, bàn phím PIN, cảnh báo tamper.
- [ ] **FW-10. Build sạch, chạy hết test trên máy.** *Chờ việc trước xong.* Viết danh sách thử khi có kit: từng chân, màn, cảm ứng, camera, tốc độ nhận diện, dòng điện. Khi có kit, thử giả mạo: ảnh in, ảnh trên điện thoại, video trên điện thoại, người thật, mỗi loại 20 lần. Ghi tỉ lệ lọt và tỉ lệ từ chối nhầm.

**Đạt khi:** `idf.py build` thành công cho `esp32p4`, test trên máy đạt hết. Để đợt sau: giao thức mã hoá với board trong nhà, đăng ký người dùng từ laptop. Không dùng ToF hay module nhận diện rời (người dùng chốt 30/12/2026).

## 7. Board trong nhà

- [ ] **NHA-1. Lắp phần trong nhà bằng module.** *Chờ hàng về để đo.* Không vẽ PCB cho bản đồ án. Mua theo `MUA-10`, đấu theo [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#board-trong). Firmware gồm relay khoá, xét PIN và khoá sau 5 lần sai, nhận lệnh qua RS-485. Trở cuối RS-485 làm theo `NHA-3`.
  - **Đạt khi:** bật nguồn, nhấn RESET và nạp firmware, mỗi việc 10 lần, relay không đóng lần nào. Thử khi chưa nối khoá.
- [ ] **NHA-2. Giao thức mã hoá với hộp ngoài.** *Chờ việc trước xong.* Kèm đăng ký người dùng từ laptop.
- [ ] **NHA-3. Trở phân cực RS-485 ở phần trong nhà.** *Chờ việc trước xong.* Mức thấp. Board ngoài đã có C24 nối tiếp R11, nên với 390 Ω lúc rảnh còn ít nhất 0,417 V so với ngưỡng 0,200 V. Board trong phải làm giống vậy: trở cuối 120 Ω nối tiếp tụ 1 nF. Nếu không có tụ thì chỉ còn 0,222 V. Module RS-485 mua sẵn thường có trở 120 Ω mắc thẳng giữa A và B: kiểm tra trên hàng thật, có thì tháo ra hoặc mắc nối tiếp tụ.

## 8. Khi có board

### Lần cấp điện đầu tiên

Chưa làm được ngày 30/12, chờ có board và kit thật. Mục đích: phát hiện cáp sai hoặc ngược trước khi 5 V chạm tới chip.

- [ ] **DIEN-1. Cấp 12 V khi chưa nối kit.** *Chờ có board.* Cấp 12 V bằng nguồn chỉnh được, giới hạn khoảng 0,2 A. Đo `KIT_5V` ở J10 chân 2, 4 và J12 chân 1: khoảng 4,5–5 V.
- [ ] **DIEN-2. Đo thông mạch hai sợi cáp.** *Chờ có board.* Tắt nguồn trước. Cần đúng: chân 1 với 1, 26 với 26; 5 V không thông với GND.
- [ ] **DIEN-3. Đo điện ở đầu cáp phía kit.** *Chờ có board.* Cắm cáp vào PCB, **chưa cắm vào kit**. Bật nguồn, đo ở đầu cáp phía kit: 5 V chỉ có ở lỗ 2, 4 của cáp P1 và lỗ 1 của cáp P2.
- [ ] **DIEN-4. Nối kit, nâng dần giới hạn dòng.** *Chờ có board.* Tắt nguồn, cắm vào kit qua khung chống ngược. Bật lại, nâng dần giới hạn dòng, theo dõi dòng và nhiệt. Đo 5 V ở chân kit khi tải nặng.
- [ ] **DIEN-5. Kiểm phích J4.** *Chờ có board.* Đo dây ở phích J4 đúng thứ tự 12V, GND, A, B; thử phích có xoay ngược được không. Về sau chỉ rút cắm cả phích, và chỉ tháo cáp dẹt ở phía PCB.

### Sau khi lên điện

- [ ] **DIEN-6. Đo `RS485_TX` tại U6.4 khi dùng cáp thật.** *Chờ có board.* Mức thấp. Mục UART của [hướng dẫn P4](../ky-thuat/quy-tac-espressif.md#uart-spi-và-usb) khuyên dùng UART1–4 và không yêu cầu trở nối tiếp TX. Chỉ cân nhắc thêm trở nếu có rung hoặc nhiễu.
- [ ] **DIEN-7. Xem sóng SPI của màn.** *Chờ có board.* Mức thấp. [SPI-01 của P4](../ky-thuat/quy-tac-espressif.md#uart-spi-và-usb) khuyến nghị lọc xung sát nguồn phát. `LCD_SCL` có R19 33 Ω nhưng chưa có tụ xuống GND. R19 nằm trên PCB, cách chip bằng cả đoạn cáp dẹt. Chạy 20 MHz trước, xem sóng rồi mới tăng.
- [ ] **DIEN-8. Thử công tắc tamper thật.** *Chờ hàng về để đo.* Mạch nay cho ít nhất 1,85 mA qua mỗi công tắc (trước là 0,08 mA). D2F-01L cần 1 mA ở 5 V (datasheet tr. 2); mức khoảng 1,56 mA ở 3,2 V là suy từ đồ thị tr. 5, Omron không vẽ vùng dưới 5 V.
- [ ] **DIEN-9. Đo lúc bộ lưu điện 12 V chuyển nguồn.** *Chờ có board.* Để biết có cần chip giám sát nguồn không.
- [ ] **DIEN-10. Đo nhiệt và sụt áp khi đóng hộp.** *Chờ có board.* Nhiệt U3, U5, sụt áp, và 5 V tại chân kit.
- [ ] **DIEN-11. Hộp chưa thử chống nước.** *Chờ có board.* Hộp có khe gió.

### Cắm điện cho demo

- Chỉ demo hộp ngoài: adapter 12 V một chiều, 2 A, dương ở giữa, cầu chì 1 A trên dây dương, vào J4 chân 1 (+) và 2 (−). Demo cả bộ trong nhà và khoá: 12 V 3 A, cắm vào bộ trong nhà.
- Không dùng adapter AC, 15 V trở lên hoặc sạc laptop: D4 dẫn từ 16,7 V.
- Cấp 12 V trước, cắm USB sau; cất thì rút USB trước (`MACH-2`).
- Lần đầu cấp điện: làm đủ `DIEN-1` đến `DIEN-5` trong [mục 8](#lần-cấp-điện-đầu-tiên).

## 9. Rủi ro khác

- **Cáp dẹt cắm ngược hoặc đổi P1 với P2:** 5 V chạm GND, `LDO_VO4` hoặc vào thẳng GPIO32, có thể hỏng chip. Đầu trên PCB có rãnh chống ngược, đầu trên kit thì không. F1, F2 không bảo vệ chỗ này. Đo thông mạch trước khi cấp điện.
- **5 V tại kit sát ngưỡng.** Ở bản KiCad dùng D3, U5 thấp nhất 4,94 V, trừ D3 (SSL34) tối đa 0,45 V ở 3 A còn 4,49 V, chưa trừ cáp. IC nguồn 3,3 V của kit cần ít nhất 4,5 V (MP1658 tr. 3), ngưỡng bật tối đa 4,35 V (tr. 4). Dòng thật nhỏ hơn 3 A nên sụt ít hơn. Bản Cuprio dùng U8 vẫn có thể xuống dưới 4,5 V (`MACH-3`). Đo ngay tại chân 5 V của kit khi tải tăng.
- **Dòng của kit chưa biết.** Espressif yêu cầu nguồn 3,3 V ít nhất 380 mA cho riêng chip và bộ nhớ, chưa gồm ESP32-C6, mạng dây và camera.
- **Đầu cáp IDC sẽ vướng giắc loa ở P1.** Theo file STEP, giắc loa chỉ cách hàng chân 0,7 mm và cao 4,7 mm, trong khi đầu IDC dài hơn hàng chân khoảng 2,3 mm mỗi bên (ước tính). Cách xử lý: cắm thêm rào nối cao 2×13 để nâng đầu cáp, hoặc dùng đầu DuPont 2×13. Hộp đã chừa thêm chiều sâu cho cách đầu. PCB không phải sửa.
- **SPI của màn đi qua cáp dẹt.** Bắt đầu 20 MHz, cáp ngắn, rồi tăng dần.
- **Hộp mới chỉ kiểm trên máy tính.** Đầu cáp IDC, bo camera, phích J4, vỏ cầu chì và đế âm chưa đo trên hàng thật (`VO-7`, `MUA-3`, `MUA-5`).
- **Firmware chưa chạy trên kit.** Build được không chứng minh màn, camera hay nhận diện chạy đúng. Chưa biết bản chip trên kit.

## 10. Đã xong

- [x] **Vẽ mạch P4** (30/12/2026): 52 linh kiện, 201 chân. ERC 0, DRC 0 lỗi và 0 dây hở, kiểm tự động 52/52. Xem [báo cáo](report.md) và [kiểm mạch 30/12](../kiem-thu/2026-12-30-mach-p4-nano.html).
- [x] **Trang 3D** (30/12/2026).
- [x] **MUA-2. Mua camera OV5647.** Người dùng báo đã mua ngày 30/12/2026, bản 70° thường, không đèn hồng ngoại. Hàng về thì đo và thử ở `MUA-6`.
- [x] **MUA-7. Tìm datasheet camera `OV5647`.** Xong 30/12/2026: [bản sơ bộ 1.0](../datasheets/camera/OV5647_datasheet_v1.0.pdf), 140 trang, tải từ UCTRONICS. Dòng tiêu thụ trong đó còn để trống (TBD, bảng 8-3), nên vẫn phải đo ở `MUA-8`. Bản này không có bản vẽ bo camera, đo trên hàng thật ở `MUA-6`.
- [x] **MUA-9. Chốt màn 4.0 inch theo nhiệt độ.** Người dùng chốt ngày 31/12/2026: giữ MSP4031. Hãng cho tấm nền chạy tới 50 °C ([thông số](../datasheets/man-hinh/MSP4031_specification.pdf) tr. 5), nên không lắp nơi nắng chiếu; ca hộp 60 °C (`CT-01`) không đạt với màn này.
- [x] **MACH-1. Đổi FB1 sang TDK `MPZ2012S101AT000`.** Xong 31/12/2026, mã LCSC [C15957](https://jlcpcb.com/partdetail/C15957). Chịu 4 A khi thân dưới 85 °C, điện trở tối đa 0,020 Ω, vẫn 100 Ω ở 100 MHz ([datasheet](../datasheets/nguon/FB1_MPZ2012S101AT000_C15957.pdf) tr. 1). Loại cũ `GZ2012D101TF` chỉ chịu 0,8 A, trong khi CT-07 cho phép 0,95 A.
  - Thân 2,0 × 1,25 mm vừa pad cũ nên giữ footprint, Gerber và file khoan không đổi. Chỉ Value, MPN, LCSC trong sơ đồ, PCB, BOM và file vị trí đổi. ERC 0, DRC 0, `check_devkit.py` 52/52.
  - Dự phòng khi hết hàng: [TAI-TECH HCB2012KF-121T30](https://jlcpcb.com/partdetail/C356987), 3 A, 120 Ω.
  - Đổi FB1 không sửa được `MACH-3` và `MACH-4`. Trên 85 °C phải giảm dòng theo đồ thị datasheet, nên đo thêm nhiệt FB1 cùng `MACH-6`.
- [x] **KIEM-1. Khai loại chân U3, U6 trong KiCad.** Xong 31/12/2026: người dùng sửa thư viện `cuprio` và cập nhật sơ đồ. U5, U7 vốn đã đúng. ERC liền báo cờ `PWR_FLAG` `#FLG005` trên `+3V3` bị thừa vì U3 nay tự khai là nguồn, đã gỡ. ERC 0 vi phạm. So netlist: 52 linh kiện, 201 chân, không net, MPN hay LCSC nào đổi, chỉ 11 chân đổi loại. Đã xuất lại `fab/devkit/`; Gerber và file khoan không đổi ngoài ngày giờ.
- [x] **MACH-13. Đưa U8 vào KiCad.** Xong 01/01/2027, người dùng yêu cầu. Bỏ D3, thêm U8 `LM66200DRLR` (LCSC C3235556), C30, C31, R27: 55 linh kiện, 213 chân. Chân đối chiếu datasheet TI tr. 3. ERC 0, DRC 0 lỗi, 0 cảnh báo, 0 dây hở; `check_devkit.py` 52/52; luật JLCPCB không có lỗi chặn.
  - Khác bản Cuprio: C30 nằm bên trái U8, chân VIN1 và VOUT nối bằng mảng đồng. Dây 0,3 mm như Cuprio bị `KN-DAY-NHIET` báo nóng thêm 48 °C ở 2 A. Phép này không tính mảng đồng, nên vẫn đo nhiệt U8 khi có board.
  - Lúc đặt hàn phải soát góc xoay của U8 trên hình xem trước JLCPCB: footprint KiCad ghi 0°, footprint EasyEDA của cùng linh kiện lệch 90°.
- [x] **VO-1. Dựng khối thô kiểu dài và mỏng.** Người dùng cho vẽ chi tiết ngày 31/12/2026.
- [x] **VO-2. Viết khối kiểm va chạm trước.** `check()` dùng số đo từ STEP của Waveshare và mô hình KiCad. Cài 8 lỗi (dời móc, hạ kit, dời màn, dời camera, bỏ rào nối, cáp ngắn, lệch lỗ kit, giảm chiều sâu) đều bị bắt. Kiểm thêm 400.000 điểm trên mô hình thật của kit và của PCB: chỉ chạm vỏ ở mặt trụ đỡ.
- [x] **VO-3. Đặt kit xoay 90° ngược chiều kim đồng hồ.** P1 ở dưới, sát PCB. Cáp P1 đi dưới, cáp P2 vòng ở trên.
- [x] **VO-4. Dời nửa dưới của hộp.** Dời nguyên khối 48 mm (`LOW`).
- [x] **VO-5. Trụ đỡ kit và khe gió.** Bốn trụ cao 5,5 mm, vít M2,5 × 6. Nâng từ 4 lên 5,5 mm và dời hai móc tấm gá vào giữa, vì ở chỗ cũ móc đụng trụ kit. Bên cổng USB-C chừa 14,4 mm: dùng đầu USB-C vuông góc, đầu thẳng không vừa. Khe gió ở mép trên, mép dưới và hai vách; vách trái phía dưới không khoét vì có dây 12 V.
- [x] **VO-8. Đường cáp màn.** Cáp 80 mm và cáp 100 mm đều xếp vừa khi đóng nắp. Cáp 80 mm chỉ cho hé nắp khoảng 17°, phải thò tay rút ở J3; cáp 100 mm ước tính 32°. Không dời J3.
- [x] **VO-9. Chiều cao gắn hộp và góc nhìn.** Ghi trong [camera-placement.md](../ky-thuat/camera-placement.md): tâm ống kính cách mép trên hộp 30 mm, ngang hai lỗ vít trên của tấm gá.
- [x] **VO-10. Dựng lại file in và xem ảnh.** `enclosure/`: `base.stl`, `lid.stl`, `plate.stl`, `thu-camera.stl`, 8 ảnh và `product.glb`. **Chưa in**: chờ đo hàng thật (`VO-7`, `MUA-3`, `MUA-5`).
- [x] **VO-11. Đưa hộp chi tiết lên trang 3D.** Vỏ, vị trí vít và đường cáp trên trang lấy thẳng từ `enclosure/enclosure.py` qua `web/product-3d/src/build_enclosure.py`; sửa hộp thì chạy lại `build.sh`. Đã chụp lại ảnh, bấm thử ở 375, 1024 và 1440 px. Bản phác PDF giữ nguyên làm lịch sử. Đã đưa lên trang công khai ngày 31/12/2026 (phiên bản 13).
- [x] **Lỗi đã đóng (mã cũ, không có mã mới):** vành đồng U7.17, A1, A5, A6, A8, A12, B3, C1, C6, D1, D2, E6. Mục chỉ thuộc kit S3 đã bỏ: E1, E2, E3, E8, E11, E12, C7b.
- [x] **KIEM-7. Đưa Hardware CI lên GitHub.** Xong 31/12/2026: lần chạy đầu đạt ở [PR #3](https://github.com/thangbienhoa3/esp32s3-door/pull/3), hết 5 phút 53 giây, kết quả giống trên máy: 47 mục đạt, 0 công cụ lỗi, 2 không đạt (`MACH-3`, `MACH-4`), 6 chưa xác minh vì thiếu số đo. Hai mục không đạt là lỗi đã biết nên không làm CI báo đỏ. Chạy trên máy bằng `python3 ci/run.py`, báo cáo ở `build/pr/report.html`. GitHub chỉ kiểm bản xuất đã commit trong `fab/`, không xuất lại từ KiCad.
- [x] **KIEM-8. Tự kiểm board mỗi khi mạch đổi.** Xong 01/01/2027: hook cuối lượt của Claude Code (`.claude/hooks/check_board.py`) chạy `ci/run.py --profile board`, gồm kiểm file xuất, điện và ba bộ mô phỏng, khoảng 10 giây. Đã thử ba ca: đạt, không đổi, và có file lạ trong `devkit/` thì bị chặn. Sửa tay trong KiCad thì tới lượt Claude kế tiếp mới kiểm. Thêm `KN-DAY-NHIET`: độ tăng nhiệt của dây theo IPC-2221, cao nhất 9,6 °C ở `+5V` 2 A.
- [x] **KIEM-9. Kiểm giới hạn gia công JLCPCB.** Xong 01/01/2027: `tests/jlcpcb.py` chạy cùng hook và CI, ngưỡng lấy từ trang thông số công bố của JLCPCB. Board hiện tại: 10 mã đạt, 1 cảnh báo `JLC-IN` (nét in 0,12 mm, dưới mức 0,15; chữ in sát pad J10, J12), không ảnh hưởng điện. Vẫn phải xem bản kiểm DFM và vị trí linh kiện trên trang JLCPCB lúc đặt.

### Trang 3D

https://www.vuquangthang.xyz/3d-san-pham/ đã theo mạch P4 từ ngày 30/12/2026, chạy trên Worker Cloudflare `esp32s3-door-3d`. Vỏ hộp ngoài lấy từ bản vẽ in 3D (từ 31/12/2026); hộp trong nhà còn là bản phác. Cách dựng và kiểm ở [thiết kế trang](../specs/2026-12-30-trang-cua-3d-design.md). Sửa mạch hoặc hộp thì phải xuất lại hình rồi dựng lại, trang không tự cập nhật.

## 11. Nhật ký

### 01/01/2027

- **Đổi:** `NHA-1` từ vẽ board thành lắp bằng module, người dùng chốt. Đặc tả vốn đã ghi bản đồ án dùng kit và module.
- **Thêm:** danh sách mua cho phần trong nhà (`MUA-10`), người dùng yêu cầu.
- **Xong:** trang 3D có thêm mục và tình huống "Nối dây xuyên tường" (7 bước), "Xuyên tường" chuyển sang mặt cắt tường. Dựng lại theo mạch U8, chụp lại ảnh. Kiểm thử tab đạt ở 375, 1024, 1440 px. Đã đưa lên web, phiên bản 14.
- **Đổi:** mã nguồn trang 3D đổi tên sang tiếng Anh theo yêu cầu người dùng: `web/3d-san-pham/nguon/` thành `web/product-3d/src/`. Địa chỉ web giữ nguyên.
- **Xong:** đưa U8 thay D3 vào KiCad và xuất lại `fab/devkit/` (`MACH-13`), người dùng yêu cầu. Kiểm lại luật JLCPCB: 10 mã đạt, 1 cảnh báo chữ in như cũ. `MP-TAI-NHAY` từ không đạt thành đạt (`MACH-3`), `MP-CAU-DAO` vẫn không đạt (`MACH-4`). Bảng yêu cầu, script và mã nguồn trang 3D đổi theo.
- **Đổi:** hai hộp lắp qua một bức tường nên dùng cáp bốn lõi 1 m có phích sẵn, nguồn 22 AWG và đôi RS-485 120 Ω. Giữ R24 12 kΩ (`MACH-4`, `MACH-5`). CI kiểm `MP-J4-1M`. [Báo cáo](report.md#mach-4) có 80 ca ngspice, bốn mức tải và nhiệt Cuprio bản 29 (`MACH-3`, `MACH-6`). Bản 30 chỉ thêm ghi chú. CI release còn hai mục không đạt.

- **Đổi:** thay D3 bằng U8 trên Cuprio để giảm sụt áp (`MACH-3`), thêm C30 và C31 mỗi tụ 1 µF, R27 100 kΩ. Bản xuất 25 có 153/153 kết nối, 55 linh kiện và 213 chân; `devkit/` vẫn là 52 linh kiện và 201 chân, chưa có U8 (`MACH-13`). Bản 26 chỉ thêm ghi chú. Đã chạy 60 ca so sánh và 24 ca kiểm tra độ nhạy. Vẫn chờ đo dòng và nhiệt (`MACH-4`, `MACH-6`).

- **Đổi:** soát kế hoạch với Cuprio và KiCad: tách việc đưa U8 vào KiCad thành `MACH-13`, sửa số linh kiện của `devkit/`, ghi vành đồng U7 trong KiCad là 0,20 mm (`MACH-12`).
- **Thêm:** người dùng muốn thử kit bằng USB trước. Thử riêng kit thì không phải sửa mạch (`MACH-2`).
- **Xong:** chạy lại toàn bộ phép kiểm trên bản KiCad dùng D3: 47 đạt, 2 không đạt (`MACH-3`, `MACH-4`), 6 chưa xác minh. ERC 0, DRC 0, 0 dây hở. Xuất lại Gerber, file khoan và netlist thì khớp `fab/devkit/`, chỉ khác ngày giờ.
- **Xong:** tự kiểm board mỗi khi mạch đổi và kiểm nhiệt dây theo IPC-2221 (`KIEM-8`), người dùng yêu cầu gộp các phép kiểm vào một công cụ. Thêm đồng 1 oz vào `MACH-12`.
- **Xong:** thêm phép kiểm giới hạn gia công JLCPCB (`KIEM-9`), người dùng hỏi cách kiểm.

### 31/12/2026

- **Đổi:** màn sang 4.0 inch MSP4031 (`MUA-4`), người dùng chốt và chấp nhận mức 50 °C (`MUA-9`). Kích thước hộp và mạch không đổi.
- **Xong:** hộp chi tiết cho P4 (`VO-1` đến `VO-5`, `VO-8` đến `VO-10`) và đưa lên trang 3D công khai, phiên bản 13 (`VO-11`). Còn `VO-6`, `VO-7` chờ đo hàng thật.
- **Xong:** đổi FB1 sang TDK 4 A (`MACH-1`), vì hao điện ít nhất trong ba phương án mô phỏng; khai loại chân U3, U6 (`KIEM-1`). Đã xuất lại `fab/devkit/`.
- **Thêm:** `ci/run.py`, kiểm định mức, dò chập net và mô phỏng nguồn theo tình huống (Phase 0–3 của kế hoạch Hardware CI). Phần chưa xong: `KIEM-2`.
- **Đổi:** cách U7 bảo vệ quá dòng trong `MACH-4`: ngắt rồi thử lại, không ghì dòng ở 1 A.
- **Thêm:** cách đo dòng kit bằng đồng hồ vạn năng và mốc tạm (`MUA-8`), vì không có máy hiện sóng.
- **Xong:** CI chạy lần đầu trên GitHub, đạt (`KIEM-7`).
- **Xong:** gộp [PR #3](https://github.com/thangbienhoa3/esp32s3-door/pull/3) vào `main` (`e82019c`), người dùng yêu cầu.
- **Đổi:** tổng hợp ngày: đưa firmware lên việc thứ 2 vì không phải chờ hàng, chuyển việc xong sang mục 10, sửa các chỗ đã cũ ở `MACH-4`, `MACH-10`, `KIEM-5`, `KIEM-7`.

### 30/12/2026

- **Xong:** vẽ mạch P4, trang 3D.
- **Thêm:** đổi FB1 (`MACH-1`), vì FB1 chỉ chịu 800 mA; phải xong trước khi đặt board.
- **Đổi:** camera sang OV5647 bản 70° thường, vì không cần chạy trong tối hoàn toàn (mục 2, 3).
- **Thêm:** chống ảnh giả hai lớp bằng phần mềm (`FW-7`, `FW-8`); bài thử giả mạo ở `FW-10`.
- **Bỏ:** cảm biến ToF. Sai số ở 50 cm từ ±2,5 đến ±5,5 cm, ngang độ nhô của mũi ([datasheet](https://www.st.com/resource/en/datasheet/vl53l5cx.pdf) tr. 23).
- **Đổi:** gộp ba file `ke-hoach-2026-12-30-p4-nano`, `viec-con-lai`, `loi-can-sua` vào file này.
- **Đổi:** mã việc về một kiểu, tên phần kèm số, vì mã cũ có ba kiểu và trùng tên linh kiện (C2, C4, C5, L1). Mỗi việc chuyển về đúng mục của phần mình.
- **Đổi:** trang HTML sang giao diện bản đồ tuyến (mẫu A), người dùng chốt.
- **Xong:** datasheet `OV5647` (`MUA-7`). Thêm giới hạn nhiệt của camera vào `VO-5`.
- **Xong:** mua camera (`MUA-2`), người dùng báo. Phần kiểm hàng chuyển sang `MUA-6`.

### Mã cũ sang mã mới

Đổi ngày 30/12/2026. Các mã mới không có ở đây là việc trước đó chưa có mã.

| Phần | Mã cũ → mã mới |
|---|---|
| Mua và đo | E13 → `MUA-6`, E5 → `MUA-7` |
| Mạch | A13 → `MACH-1`, A2 → `MACH-2`, A10 → `MACH-3`, A11 → `MACH-4`, C6b → `MACH-6`, C6c → `MACH-7`, C8 → `MACH-8`, E7 → `MACH-9`, E10 → `MACH-10`, A7 → `MACH-11` |
| Cách kiểm tra | C2 → `KIEM-1`, C3 → `KIEM-2`, C4 → `KIEM-3`, C5 → `KIEM-4`, C7 → `KIEM-5`, Task 9 → `KIEM-6` |
| Vỏ hộp (Task 6) | 6.1 → `VO-1`, 6.2 → `VO-2`, 6.3 → `VO-3`, 6.4 → `VO-4`, 6.5 → `VO-5`, 6.5b → `VO-6`, 6.6 → `VO-7`, 6.7 → `VO-8`, 6.8 → `VO-9`, 6.9 → `VO-10` |
| Firmware (Task 7) | B5 → `FW-2`, B4 → `FW-3`, B1 và B2 → `FW-4`, 7.1 → `FW-1`, 7.2 → `FW-2`, 7.3 → `FW-3`, 7.4 → `FW-4`, 7.5 → `FW-5`, 7.6 → `FW-6`, 7.6a → `FW-7`, 7.6b → `FW-8`, 7.7 → `FW-9`, 7.8 → `FW-10` |
| Board trong nhà | A9 → `NHA-3` |
| Cấp điện và thử | L1 → `DIEN-1`, L2 → `DIEN-2`, L3 → `DIEN-3`, L4 → `DIEN-4`, L5 → `DIEN-5`, A3 → `DIEN-6`, A4 → `DIEN-7`, E9 → `DIEN-8`, E4 → `DIEN-9` |
