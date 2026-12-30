# Việc còn lại

Cập nhật 30/12/2026. Mạch đang dùng là `devkit/Door_face_terminal` cho kit ESP32-P4-NANO. Thứ tự làm theo [kế hoạch 30/12](ke-hoach-2026-12-30-p4-nano.md): mạch xong tới Task 5; tiếp theo là hộp, firmware, trang 3D. Lỗi ghi ở [lỗi cần sửa](loi-can-sua.md), chân ở [bảng chân](../ky-thuat/pinmap.md).

## Mua và đo

- Kit ESP32-P4-NANO mua rời, không mua bộ KIT-A vì camera của bộ đó quá hẹp.
- Camera OV5647 tiêu cự 3,6 mm, bo 25 × 24 mm, cáp 15 chân. Thử nét ở 50–70 cm.
- Hai cáp dẹt 2×13. Đo đầu IDC có vướng giắc loa cạnh P1 không.
- Đo màn thật: bo 55,5 × 98 mm, lỗ 49,5 × 92 mm, thứ tự 14 chân so với J3.
- Đo phích J4, công tắc tamper, đường kính dây, jack và vỏ cầu chì.

## Trước khi đặt board

- Chạy thử màn, camera và nhận diện cùng lúc trên kit: phím dưới 100 ms, camera từ 10 hình/giây, nhận người trong 2 giây. Đo dòng 5 V của kit lúc đó.
- Xử lý các mục còn mở trong [lỗi cần sửa](loi-can-sua.md), trước hết là A2, A10 và C7.
- Xác nhận với xưởng: via 0,6/0,3, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe 0,2, dày 1,6 mm.
- Khai loại chân nguồn và đầu ra để ERC có tác dụng, xét bật lại luật courtyard trong DRC.

## Firmware

Mã hiện có chỉ xem trước camera trên ESP32-S3, không dùng được với kit P4.

- Màn ST7796, cảm ứng FT6336U, đèn nền GPIO5 mức cao là sáng.
- Camera OV5647 qua `esp_video`.
- Bàn phím PIN 6 số. Board trong nhà xét PIN và khoá sau 5 lần sai.
- Nhận diện khuôn mặt, yêu cầu quay đầu ngẫu nhiên.
- RS-485 ở GPIO2 (TX), 3 (RX), 53 (DE); tamper đọc ADC GPIO20.

## Khi có board

- Làm đủ các bước L1–L5 "Lần cấp điện đầu tiên" trong kế hoạch trước khi nối kit.
- Đo nhiệt U3, U5 khi đóng hộp, sụt áp, và 5 V tại chân kit.
- Hộp có khe gió, chưa thử chống nước.

## Vỏ hộp cũ (cho kit ESP32-S3-CAM)

Hộp trong `enclosure/` không chứa được kit P4. Người dùng đã chốt làm lại: dài, mỏng, kit ở trên, PCB ở dưới, ước tính 78 × 188 × 44 mm (Task 6 của [kế hoạch 30/12](ke-hoach-2026-12-30-p4-nano.md)). Phần dưới giữ lại vì tấm gá, tamper, jack và dây 12 V sẽ dùng lại; kích thước tổng và số đo cáp màn thì không.

Hộp thành ba phần in: `plate.stl` (tấm gá), `base.stl` (đế), `lid.stl` (nắp). Kích thước **78,4 × 140,2 × 49,0 mm**. Người dùng chốt: demo chỉ cần chỗ bắt vít, chưa lắp vít.

- Treo hộp: nghiêng khoảng 7°, nâng 2,5 mm, đưa vào hai móc trên, hạ xuống rồi ngả đáy vào tường. Khoá bằng hai vít M3 ở cạnh dưới.
- J6 tì vào miếng rời của tấm gá (vít tường riêng, dính bằng bốn cầu mỏng). J7 bị chốt trên nắp đè. Lỗ vít công tắc là rãnh 3 mm: nới vít, đẩy tới khi nghe tách, đẩy thêm 0,3 mm rồi siết.
- Cáp vào lưng hộp qua lỗ 9,5 mm có gioăng, siết dây rút vào cột giữ, để dư khoảng 15 cm trong đế âm. Không đi chung ống với điện 220 V.
- `enclosure.py` tự kiểm: va chạm, đường treo hộp, đường quay của chốt J7, công tắc ở hai đầu rãnh chỉnh.

Đo trước khi in: khoảng cách lỗ đế âm (đang lấy 83,5 mm), phích J4 (đang lấy sâu 13 mm, cao 12 mm), đường kính cáp và gioăng, công tắc thật. Hộp có khe gió, không chống nước.

### Jack nguồn và dây 12 V (29/12/2026)

Từ mặt kit tới mặt sau màn còn khoảng 9 mm, nên không cần đo chiều cao kit nữa.

- Cạnh dưới, góc trái, có lỗ tròn 8,4 mm cho jack `DC-022B-2.0` (LCSC C319097, ren M8, 30 V 2 A). Bản vẽ của hãng ở `docs/datasheets/nguon/`.
- Bên trái có hai gối đỡ vỏ cầu chì 5×20, nhận đường kính tới 13 mm, chừa dài 50 mm. Chưa chọn mã, đo trước khi in.
- Dây 12 V đi hết ở nửa trái, không ngang qua hai công tắc tamper. Có gối buộc cút nối và một vách chắn cạnh J7. `enclosure.py` tự kiểm: dây 12 V cách công tắc ít nhất 3 mm (đang là 4,6 mm), dây tamper này cách công tắc kia ít nhất 2,5 mm. Đường dây là đường dự kiến, khi lắp phải buộc dây rút.
- Bắt công tắc J7 trước rồi mới gắn jack, vì jack nằm sát chỗ vặn vít.
- Khe thoát gió cạnh trên tăng từ 5 lên 13, khe hút gió cạnh dưới dài thêm 4 mm.
- Nắp chỉ mở tới 40° khi cáp màn còn cắm (trước là 45°). Cáp màn dư khoảng 3 mm.
- Nối dây không cần hàn: jack có sẵn dây, vỏ cầu chì có sẵn dây, một cút nối cần gạt 2 lỗ, đầu kia vặn vít vào phích J4. Hỏi đường kính ren của jack trước khi in.
- Công tắc tamper D2F-01L chỉ có chân hàn: nhờ tiệm hàn sẵn dây vào COM và NO, đầu kia là đầu PH 2,0 mm 2 chân cho J6, J7. Chưa có công tắc thì nối hai dây PH bằng cút nối để demo.
- Jack chỉ để demo. Lắp lên tường thì tháo dây jack khỏi J4 rồi mới nối cáp tường.
- Bó dây 12 V trước J4: hai trụ in liền đế, dây đỏ và đen đi sát nhau, ống co nhiệt ở giữa, đầu cos pin rỗng ở J4. Dây rút 2,5 × 100 mm, 5 cái (2 cầu chì, 1 cút nối, 2 trụ). Nhãn `12V+`, `GND`, `J6`, `J7`. `enclosure.py` tự kiểm dây rút luồn lọt khe và không chạm linh kiện. Dây lấy đường kính 1,8 mm (cỡ 0,5 mm²), chưa đo dây thật.
- Đã kiểm bằng `enclosure.py` và `render.py`: không va chạm, treo hộp và mở nắp không kẹt. Chưa in thử.
- `product.glb` đã dựng lại bằng `enclosure/glb.py`.

### Màn 3.5 inch (29/12/2026)

Người dùng chốt màn 3.5 inch cảm ứng điện dung. Mã dùng để vẽ là `MSP3526` (ST7796U, FT6336U), 320 × 480 điểm ảnh, 14 chân, cổng cáp dẹt `P2`.

- Mạch không phải sửa. Cáp dẹt 14 sợi, 0,5 mm, dài 80 mm, tiếp điểm cùng mặt (LCSC C5371209). Cáp 30 cm kèm theo màn là loại khác, không dùng.
- Bề ngang hộp do board 60 mm và cáp camera quyết định, bề sâu do kit và cáp màn.
- Lỗ cáp trên tấm gá còn 12 mm. Đế âm chữ nhật: tâm cách mép trên hộp 65 mm.
- Vách chắn cạnh J7 ngắn còn 2,8 mm, nên phải buộc chặt dây ở cút nối.
- Link shop ghi 2.8/3.2/3.5 và "Mps4031". Phải chọn đúng 3.5 inch, cảm ứng điện dung, có cổng cáp dẹt 14 chân. Đo bo 55,5 × 98 mm và lỗ 49,5 × 92 mm trước khi in nắp.

## Cắm điện cho demo

**Trang này còn theo kit cũ, không dùng để đấu dây cho mạch P4.** Trang có bốn tab: giới thiệu, mô hình 3D, sơ đồ nguyên lý (7 trang) và mạch in (10 lớp), nét vẽ lấy từ SVG do KiCad xuất. Sửa mạch thì xuất lại SVG rồi chạy `web/3d-san-pham/nguon/dung.sh`. Địa chỉ công khai: https://www.vuquangthang.xyz/3d-san-pham/, chạy trên Worker Cloudflare `esp32s3-door-3d`, đưa bản mới lên qua MCP cloudflare. Đổi hình hộp thì chạy `web/3d-san-pham/nguon/chup_anh.cjs` để chụp lại ảnh tab Giới thiệu trước khi dựng.

Trang [mô hình 3D](https://www.vuquangthang.xyz/3d-san-pham/), nút **Cắm điện**: thử adapter, cách đấu dây, và 9 bước cắm điện thật lần đầu.

- Chỉ demo hộp ngoài: adapter 12 V một chiều, 2 A, dương ở giữa, cầu chì 1 A trên dây dương, cắm vào jack ở cạnh dưới hộp, dây trong hộp tới J4 chân 1 (+) và 2 (−). Demo cả bộ trong nhà và khoá: 12 V 3 A, cắm vào bộ trong nhà.
- Không dùng adapter AC, 15 V trở lên hoặc sạc laptop: D4 dẫn từ 16,7 V.
- Cấp 12 V trước, cắm USB sau; cất thì rút USB trước (lỗi A2).
- Trang đang chạy là bản 29/12/2026, theo kit ESP32-S3-CAM và mạch cũ, chưa đổi sang P4: có điện thì trang tự lại gần board, dòng chạy theo đường đồng thật, kèm số ampe từng chặng. Dòng tải là giả định.
- Trang diễn cảnh cắm jack, cắm ổ điện, cầu chì đứt, màn hình bật và hai công tắc tamper đóng mở. Nội dung trên màn là minh hoạ, firmware chưa viết.
- Kết quả tính từ netlist và datasheet, chưa đo trên board thật. Logic ở `web/3d-san-pham/nguon/dien_tinh.js`, kiểm bằng `node web/3d-san-pham/nguon/thu_dien.mjs`.
