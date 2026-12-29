# Kiểm tra mẫu thử ngày 16/12/2026

Đã thêm H1–H3, sửa silkscreen, bỏ via GPIO0 thừa, đi lại một phần USB, thêm đồng tản nhiệt U3 và đổi U5 sang 1,3 V. Đã xuất lại bộ file chế tạo. Xem [kích thước và góc lắp](camera-placement.md).

- Đối chiếu điện áp, chiều tiếp xúc FPC, tiêu cự và góc nhìn của camera thực tế. Kiểm tra XCLK và hình ảnh với cáp đã lắp.
- Đo màn MSP4031 thật và đối chiếu thứ tự 14 chân in trên màn với J3 trước khi in hộp. Thử vít M3, cáp USB-C và dây camera.
- Đo nhiệt U3 khi đóng hộp, kiểm tra sụt áp và thử USB. Xác nhận trở kháng với xưởng.
- Kiểm tra việc bảo vệ phần điều khiển khoá trước khi lắp ngoài cửa. Hộp chưa được thử chống nước.

## Bản 27/12/2026: màn 4 inch cảm ứng, chốt khuôn mặt + PIN

Đã xong:
- Mạch: J3 thành 14 chân, nằm ngang, đúng tâm màn, cấp 5 V. Cảm ứng I2C ở GPIO1/14, ngắt GPIO42. Đi lại dây toàn bộ.
- Hộp: 78,4 × 150,2 × 41,0 mm (dày thêm 3,5 mm để đủ chỗ cho đầu dây J3). Mã nguồn vỏ hộp 2,8 inch: `.local/backup/pre-touch-20261227/enclosure/enclosure-2.8inch.py`.

Còn lại:
- Firmware: hiện chỉ có xem trước camera cho ST7789. Cần viết ST7796, cảm ứng, bàn phím PIN 6 số (khoá sau 5 lần sai), nhận diện khuôn mặt, yêu cầu quay đầu ngẫu nhiên.
- Chốt hộp lắp trong hay ngoài cửa. Nếu ngoài, relay phải nằm phía trong, trên mạch riêng, lệnh mã hoá chống phát lại; khi đó bỏ trống relay trên board này.
- Sơ đồ của hãng cho thấy màn kéo cảm ứng (chân 10, 12) lên VCC. **Không cắm màn vào PCB hiện tại, vì đang cấp 5 V.** Sau khi đổi sang 3,3 V thì đo lại.
- Camera đã chốt 27/12/2026: OV5640 lấy nét tự động, Seeed 114993115, dài 70,5 mm. Đủ dài khi J2 dời lên ngang ống kính. Mục Camera trong [đặc tả](specs/2026-12-27-tach-relay-vao-trong-nha-design.md) ghi các chỗ phải sửa trên mạch. **Không cắm camera này vào PCB hiện tại**: nguồn I/O 3,3 V và nguồn lõi 1,3 V đều sai mức.
- Đo màn, camera và relay thật trước khi in.

## Cáp dẹt cho màn (27/12/2026)

Thay cho phương án lật màn 180°. Màn lắp xuôi, nối bằng cáp dẹt 14 sợi, 0,5 mm, dài 80 mm, tiếp điểm cùng mặt (LCSC C5371209, xem lại datasheet trước khi mua). Đầu cắm trên mạch: XF2M-1415-1A (LCSC C397114, xem lại tồn kho).

Đã xong: vỏ hộp và hình dựng.

Còn lại trên PCB: đổi J3 theo [bảng chân](pinmap.md), cấp màn 3,3 V, bỏ Q2 và R10. Đổi chỗ J2 với J5 (J2 tâm y = 58,8, miệng ở x = 156,9, đổi sang XF2M-2415-1A), sửa nguồn camera, sửa `tests/check_design.py`, dựng lại `product.glb`. Firmware: đảo cực PWM đèn nền. **Vỏ mới và PCB hiện tại chưa khớp nhau.**

## Board ngoài vẽ trên Cuprio (27/12/2026)

Bản r31 đã được người dùng Sign off, đi dây 208/208, DRC 0 lỗi. Gói sản xuất cho JLCPCB nằm ở `fab/cuprio-r31/`, kiểm tra bằng `python3 tests/check_cuprio.py`. Bản này đã gồm các thay đổi J2, J3, nguồn camera và RS-485 ghi ở trên. PCB KiCad trong thư mục dự án vẫn là bản cũ, **không dùng để đặt**.

Còn lại trước khi đặt:
- Đo màn và camera thật, đối chiếu thứ tự chân với J2, J3.
- Xác nhận với xưởng: via 0,6/0,3, dây và khe 0,2, dày 1,6 mm. Via nằm trong pad tản nhiệt U3 không cần bịt nhựa.
- Còn 3 cảnh báo USB: đi dây chưa thành cặp, lệch 2,5 mm, trở kháng ước tính 110–120 Ω (chuẩn 90 Ω). Chấp nhận được với USB 12 Mbit/s của ESP32-S3, dây dài khoảng 30 mm. Sửa thì phải Sign off lại.
- Dựng lại `product.glb` theo board mới.

## Nhánh giảm chi phí trên Cuprio (28/12/2026)

Nhánh "Giam chi phi duoi 60 USD", r47: ước tính 59,32 USD cho 5 board (bản cũ 127,25), chưa gồm vận chuyển và thuế. **Chưa Sign off, chưa tải gói sản xuất.** Bản đã duyệt vẫn ở nhánh Main.

- Tự mua, tự hàn: U1 (ESP32-S3-WROOM-1-N16R8), J4 (WJ15EDGRC-3.81-04P-14-00A), J5 (header 1x6 2,54 mm), J6 và J7 (B2B-PH-K-S).
- Đổi linh kiện: U6 SP3485EN (C8963), U2 SRV05-4 (C7420376), D4 SMBJ15CA (C19077570), FB1 GZ2012D101TF 0,8 A (C1015), SW1 và SW2 TS-1088 (C720477).
- Sau khi Sign off: sửa đường dẫn và danh sách DNP trong `tests/check_cuprio.py`, đổi SP3483 thành SP3485 trong đặc tả.

## Bản cắm bo kit (28/12/2026)

Người dùng ngại hàn nên chọn cắm bo kit. Nhánh Cuprio "Cam bo kit DevKitC-1", r59: ước tính 53,60 USD cho 2 board lắp sẵn, chưa gồm vận chuyển và thuế. **Chưa Sign off.** Thay cho nhánh "Giam chi phi duoi 60 USD".

- Đo hai hàng chân của kit thật: 22,86 mm thì để nguyên (hàn J11), 25,4 mm thì đổi sang hàn J12 và bỏ J11 trước khi Sign off.
- Bỏ U7, J5, LED trạng thái, USB-C, RESET và BOOT trên mạch. Bảng chân mới ở docs/pinmap.md.
- Hộp đã sửa theo: bịt lỗ USB, dời lỗ dây. Hộp vẫn 78,4 x 150,2 x 41,0 mm. `product.glb` chưa dựng lại.
- Sau khi Sign off: sửa `tests/check_cuprio.py` theo bảng chân mới, cập nhật đặc tả (SP3485, tamper, nguồn, J3 ở y = 118,4).
- Firmware: RS-485 sang GPIO19/20, tamper đọc ADC GPIO2, bỏ TCA9534.

## Chuyển về vẽ chính bằng KiCad (28/12/2026)

Người dùng chốt: KiCad vẽ chính, Cuprio mô phỏng và kiểm tra. Mạch DevKit đã chuyển từ Cuprio r61 (đã Sign off) sang `devkit/`.

- Đã kiểm: 209/209 chân có net khớp r60 ở cả sơ đồ và PCB, 58 linh kiện, 213 via, ERC 0, DRC 0 lỗi, 0 dây hở, 2 cảnh báo lib_footprint_mismatch (R22, C23).
- Đã ghi thuộc tính `LCSC` cho 55 linh kiện theo BOM r61 vào sơ đồ `devkit/` (chưa đẩy sang PCB). R22, C23, J12 để trống vì không lắp.
- Còn: khai loại chân nguồn/đầu ra để ERC có tác dụng, bật lại luật courtyard trong DRC, xem cực tính D4 trên lớp in (D4 hai chiều).
- Còn: viết kiểm tra cho `devkit/` trong `tests/`.

## Vỏ hộp có tấm gá, tamper và dây âm tường (28/12/2026)

Hộp thành ba phần in: `plate.stl` (tấm gá), `base.stl` (đế), `lid.stl` (nắp). Kích thước 78,4 × 150,2 × 45,0 mm. Người dùng chốt: demo chỉ cần chỗ bắt vít, chưa lắp vít.

- Treo hộp: nghiêng khoảng 7°, nâng 2,5 mm, đưa vào hai móc trên, hạ xuống rồi ngả đáy vào tường. Khoá bằng hai vít M3 ở cạnh dưới.
- J6 tì vào miếng rời của tấm gá (vít tường riêng, dính bằng bốn cầu mỏng). J7 bị chốt trên nắp đè. Lỗ vít công tắc là rãnh 3 mm: nới vít, đẩy tới khi nghe tách, đẩy thêm 0,3 mm rồi siết.
- Cáp vào lưng hộp qua lỗ 9,5 mm có gioăng, siết dây rút vào cột giữ, để dư khoảng 15 cm trong đế âm. Không đi chung ống với điện 220 V.
- `enclosure.py` tự kiểm: va chạm, đường treo hộp, đường quay của chốt J7, công tắc ở hai đầu rãnh chỉnh.

Đo trước khi in: khoảng cách lỗ đế âm (đang lấy 83,5 mm), phích J4 (đang lấy sâu 13 mm, cao 12 mm), đường kính cáp và gioăng, công tắc thật. Hộp có khe gió, không chống nước. `product.glb` chưa dựng lại.

### Nới hộp và thêm jack nguồn (29/12/2026)

Hộp nay 78,4 × 150,2 × 49,0 mm, sâu thêm 4 mm. Từ mặt kit tới mặt sau màn còn khoảng 9 mm, nên không cần đo chiều cao kit nữa.

- Cạnh dưới, góc trái, có lỗ tròn 8,4 mm cho jack `DC-022B-2.0` (LCSC C319097, ren M8, 30 V 2 A). Bản vẽ của hãng ở `docs/datasheets/nguon/`.
- Bên trái có hai gối đỡ vỏ cầu chì 5×20, nhận đường kính tới 13 mm, chừa dài 50 mm. Chưa chọn mã, đo trước khi in.
- Dây 12 V đi hết ở nửa trái, không ngang qua hai công tắc tamper. Có gối buộc cút nối và một vách chắn cạnh J7. `enclosure.py` tự kiểm: dây 12 V cách công tắc ít nhất 3 mm (đang là 5,1 mm), dây tamper này cách công tắc kia ít nhất 2,5 mm. Đường dây là đường dự kiến, khi lắp phải buộc dây rút.
- Bắt công tắc J7 trước rồi mới gắn jack, vì jack nằm sát chỗ vặn vít.
- Khe thoát gió cạnh trên tăng từ 5 lên 13, khe hút gió cạnh dưới dài thêm 4 mm.
- Nắp chỉ mở tới 40° khi cáp màn còn cắm (trước là 45°). Cáp màn dư khoảng 3 mm.
- Nối dây không cần hàn: jack có sẵn dây, vỏ cầu chì có sẵn dây, một cút nối cần gạt 2 lỗ, đầu kia vặn vít vào phích J4. Hỏi đường kính ren của jack trước khi in.
- Công tắc tamper D2F-01L chỉ có chân hàn: nhờ tiệm hàn sẵn dây vào COM và NO, đầu kia là đầu PH 2,0 mm 2 chân cho J6, J7. Chưa có công tắc thì nối hai dây PH bằng cút nối để demo.
- Jack chỉ để demo. Lắp lên tường thì tháo dây jack khỏi J4 rồi mới nối cáp tường.
- Đã kiểm bằng `enclosure.py` và `render.py`: không va chạm, treo hộp và mở nắp không kẹt. Chưa in thử.
- `product.glb` đã dựng lại bằng `enclosure/glb.py`.

## Cắm điện cho demo (28/12/2026)

Trang [mô hình 3D](3d-san-pham/index.html), nút **Cắm điện**: thử adapter, cách đấu dây, và 9 bước cắm điện thật lần đầu.

- Chỉ demo hộp ngoài: adapter 12 V một chiều, 2 A, dương ở giữa, cầu chì 1 A trên dây dương, cắm vào jack ở cạnh dưới hộp, dây trong hộp tới J4 chân 1 (+) và 2 (−). Demo cả bộ trong nhà và khoá: 12 V 3 A, cắm vào bộ trong nhà.
- Không dùng adapter AC, 15 V trở lên hoặc sạc laptop: D4 dẫn từ 16,7 V.
- Cấp 12 V trước, cắm USB sau; cất thì rút USB trước (lỗi A2).
- Dựng lại 29/12/2026 theo mạch có U7, J12: có điện thì trang tự lại gần board, dòng chạy theo đường đồng thật, kèm số ampe từng chặng. Dòng tải là giả định.
- Trang diễn cảnh cắm jack, cắm ổ điện, cầu chì đứt, màn hình bật và hai công tắc tamper đóng mở. Nội dung trên màn là minh hoạ, firmware chưa viết.
- Kết quả tính từ netlist và datasheet, chưa đo trên board thật. Logic ở `nguon/dien_tinh.js`, kiểm bằng `node nguon/thu_dien.mjs`.
