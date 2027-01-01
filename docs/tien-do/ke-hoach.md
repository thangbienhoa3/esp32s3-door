# Kế hoạch chung: khoá cửa nhận diện khuôn mặt

Cập nhật 01/01/2027. Tổng hợp gần nhất: 31/12/2026. **Đây là file kế hoạch duy nhất của dự án.** Việc còn lại, lỗi cần sửa, quyết định và nhật ký đều nằm ở đây. Kết quả kiểm tra board ở [báo cáo](report.md), thiết kế ở [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md), chân ở [bảng chân](../ky-thuat/pinmap.md).

**Tình hình:** Phần cứng và phần mềm chạy song song, xong trước 15/05/2027. Có bảy chặng và bảy mốc ghép hai phần lại. Gấp nhất là đặt mua kit, màn và cáp trước 05/01. Mạch ngoài đã vẽ xong, chờ đo dòng của kit thật rồi mới đặt.

**Cách cập nhật**

1. Có thay đổi thì sửa ngay mục liên quan, rồi thêm một dòng vào [nhật ký](#12-nhật-ký) dưới ngày hôm đó: `Thêm`, `Đổi`, `Bỏ` hoặc `Xong`, kèm mã việc và lý do.
2. Cuối mỗi ngày tổng hợp một lần, chưa kịp thì làm ngay đầu phiên kế tiếp: soát mục 1 đến 11 cho khớp nhật ký, bỏ ý trùng, chuyển việc xong sang mục 11, soát hạn trong lịch ở mục 1, rút nhật ký của ngày còn vài dòng, ghi lại ngày "Tổng hợp gần nhất".
3. Không tạo file kế hoạch, danh sách việc hay danh sách lỗi khác. Bản cũ xem trong lịch sử git.
4. Sửa xong chạy `docs/tien-do/ke-hoach.py` để dựng lại `ke-hoach.html`. Không sửa tay file HTML.
5. Mã việc gồm tên phần và số nguyên: `MUA` mua và đo, `MACH` mạch, `KIEM` cách kiểm tra, `VO` vỏ hộp, `FW` firmware, `NHA` board trong nhà, `DIEN` cấp điện và thử, `BC` báo cáo. Việc mới lấy số kế tiếp trong phần đó. Không đánh số lại, không dùng lại mã đã bỏ. Số không phải thứ tự làm.
6. Nhắc tới một việc thì viết tên kèm mã, ví dụ "Đổi FB1 (`MACH-1`)". Mã cũ như A13, 7.1 tra ở [bảng đổi mã](#mã-cũ-sang-mã-mới).
7. Chỉ đánh dấu `[x]` khi có bằng chứng.
8. Sau tên việc ghi việc đó đang chờ gì, in nghiêng: *Cần bạn mua hoặc chốt.*, *Chờ hàng về để đo.*, *Chờ việc trước xong.* hoặc *Chờ có board.* Không ghi gì là làm được ngay.
9. Dòng "Tình hình" ở đầu file là tiêu đề của trang HTML: câu đầu là kết luận, sửa mỗi lần tổng hợp. Đồ thị tiến độ tự dựng từ các bảng ở mục 1, không vẽ tay.
10. Hạn của việc chỉ ghi ở bảng chặng trong mục 1, mỗi việc còn mở có đúng một dòng và thuộc đúng một khối trong bảng "Khối việc trên đồ thị". Việc con nằm ngay dưới việc, dạng `- [ ] 20/01. Tên`, hạn không muộn hơn việc mẹ. Dời hạn thì sửa bảng và ghi nhật ký kèm lý do. `ke-hoach.py` báo lỗi khi thiếu hạn hoặc hạn lệch.

## 1. Lịch theo chặng

Phần cứng và phần mềm chạy song song, gặp nhau ở bảy mốc ghép. Phần mềm viết trên máy tính và hai kit, nên board về muộn cũng không phải dừng. Hạn cuối là 15/05/2027, ngày 14 và 15/05 để dự phòng.

**Giả định, chưa có nguồn xác nhận:** hàng trong nước về trước 20/01; board đặt ngày 20/02 về trước 10/03; trường không có mốc nộp sớm hơn. Sai cái nào thì dời hạn cái đó.

### Bảy mốc ghép

| Ngày | Mốc | Phần cứng giao | Phần mềm giao | Đạt khi |
|---|---|---|---|---|
| 20/01 | Kit về | Kit, màn, camera | Phần lõi đã test | Nạp được firmware, màn hiện hình |
| 02/02 | Biết dòng của kit | Cách đo, đồng hồ | Firmware chạy đủ tải | Có số đo để chốt nguồn |
| 27/02 | Hai kit nối nhau | Phần trong nhà trên bàn | Giao thức mã hoá | Đúng mặt và PIN thì relay đóng |
| 13/03 | Board thật | Board đã qua kiểm cấp điện | Firmware từ chặng 2 | Kit chạy trên board, 5 V từ 4,5 V |
| 28/03 | Đóng hộp | Hộp đã in, khoá, pin | Firmware đủ tính năng | Mở được khoá thật khi đóng nắp |
| 25/04 | Thử xong | Cả bộ đã lắp | Bản firmware cuối | Chạy đủ bài thử trong đặc tả |
| 15/05 | Demo | Cả bộ và nguồn | Bản đã đóng băng | Demo trọn ba lần liền |

**Không được trễ:** đặt mua kit, màn, cáp ngày 05/01; đặt board ngày 20/02; nếu phải sửa mạch thì đặt lại trước 26/03 để hàng về trước 12/04.

**Nếu trễ quá một tuần, đề xuất cắt theo thứ tự:** chống ảnh giả lớp 2 (`FW-8`), rồi trang giám sát qua mạng (phần W5500 trong `NHA-4`, nhật ký vẫn xem qua USB). Không cắt thử relay lúc khởi động, mã hoá, đo nguồn và báo cáo. Bạn quyết định trước khi cắt.

### Chặng 1, 01/01 đến 17/01: mua hàng và viết phần lõi

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Phần cứng | Đơn hàng kit, màn, cáp, module trong nhà | Đã đặt đủ, có ngày giao ghi trong từng việc. |
| Phần cứng | Bản mạch ngoài đã soát: tên tamper, câu trả lời của xưởng, script so Gerber | ERC 0 vi phạm, DRC 0 lỗi, CI không có lỗi mới. Xưởng trả lời đủ câu hỏi. |
| Phần mềm | Dự án `firmware/` cho `esp32p4` | `idf.py build` không lỗi; số chân trong `board.h` trùng `pinmap.md`. |
| Phần mềm | Ba phần lõi: tamper, nhập PIN, quay đầu ngẫu nhiên | Test trên máy tính đạt hết, có ca sai hướng, quá hạn, mất mặt, đổi người. |
| Chung | Báo cáo chặng 1 | Bạn duyệt; có mẫu báo cáo và lịch nộp của trường. |

**Không đạt thì:** Hàng giao muộn thì phần mềm làm tiếp giao thức `NHA-2` trên máy tính, không ngồi chờ.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 05/01 | Mua kit ESP32-P4-NANO (`MUA-1`) | Phần cứng | Bạn |
| 05/01 | Mua hai cáp dẹt và rào nối cao (`MUA-3`) | Phần cứng | Bạn |
| 05/01 | Mua màn MSP4031 (`MUA-4`) | Phần cứng | Bạn |
| 10/01 | Mua bo relay và đồ đấu dây trong nhà (`MUA-10`) | Phần cứng | Bạn |
| 10/01 | Chốt cách nạp USB (`MACH-2`) | Phần cứng | Bạn |
| 12/01 | Ghi tên hai công tắc tamper lên mạch (`MACH-10`) | Phần cứng | Claude |
| 13/01 | Soát lại phạm vi dùng Cuprio (`KIEM-3`) | Phần cứng | Claude |
| 14/01 | Xét các phép DRC đang tắt (`KIEM-2`) | Phần cứng | Cả hai |
| 14/01 | So Gerber và file khoan bằng script (`KIEM-5`) | Phần cứng | Cả hai |
| 15/01 | Xác nhận thông số với xưởng (`MACH-12`) | Phần cứng | Bạn |
| 06/01 | Đổi target sang `esp32p4` (`FW-1`) | Phần mềm | Claude |
| 08/01 | Khai chân trong `board.h` (`FW-2`) | Phần mềm | Claude |
| 12/01 | Phần lõi: tamper và nhập PIN (`FW-3`) | Phần mềm | Claude |
| 15/01 | Chống ảnh giả lớp 1 (`FW-7`) | Phần mềm | Claude |
| 17/01 | Báo cáo chặng 1 (`BC-1`) | Chung | Cả hai |

### Chặng 2, 18/01 đến 03/02: đo hàng thật và chạy trên kit

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Phần cứng | Bảng số đo kit, camera, đầu cáp, phích | Mọi kích thước đang giả định trong `enclosure.py` có số đo thật. |
| Phần cứng | Khung chống cắm ngược và miếng thử camera đã in | Cắm đúng thì vào, xoay 180° không vào; camera lắp vừa, ảnh rõ ở 50–70 cm. |
| Phần cứng | Số đo dòng 5 V của kit | Có dòng khi màn, camera, nhận diện cùng chạy, để quyết định nguồn. |
| Phần mềm | Firmware chạy trên kit: màn, cảm ứng, camera, nhận diện | Phím dưới 100 ms, camera từ 10 hình/giây, nhận người trong 2 giây. |
| Phần mềm | Test giao thức trên máy tính | Phát lại, sửa 1 bit, sai khoá, trễ quá 100 ms, trùng mã: không ca nào mở khoá. |
| Chung | Báo cáo chặng 2 | Bạn duyệt; số đo có ảnh chụp kèm theo. |

**Không đạt thì:** Dòng trung bình trên 0,8 A thì xem lại nguồn trước khi đặt board. Nhận diện quá 2 giây thì giảm cỡ ảnh, đo lại.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 21/01 | Đo phích và công tắc (`MUA-5`) | Phần cứng | Bạn |
| 22/01 | Đo kit, camera và cáp thật (`MUA-6`) | Phần cứng | Bạn |
| 26/01 | In thử chỗ gắn camera (`VO-7`) | Phần cứng | Cả hai |
| 29/01 | Khung chống cắm ngược (`VO-6`) | Phần cứng | Cả hai |
| 02/02 | Đo dòng khi màn, camera, nhận diện cùng chạy (`MUA-8`) | Phần cứng | Bạn |
| 25/01 | Trình điều khiển màn, cảm ứng, tamper, RS-485 (`FW-4`) | Phần mềm | Claude |
| 27/01 | Chạy camera (`FW-5`) | Phần mềm | Claude |
| 31/01 | Phát hiện và nhận diện mặt (`FW-6`) | Phần mềm | Claude |
| 03/02 | Báo cáo chặng 2 (`BC-2`) | Chung | Cả hai |

### Nghỉ Tết, 04/02 đến 14/02

Không xếp việc. Chặng 1 hoặc 2 trễ thì dùng những ngày này để bù.

### Chặng 3, 15/02 đến 28/02: đặt board, hai kit nói chuyện được

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Phần cứng | Đơn đặt board ngoài và board đấu dây, kèm file xưởng | CI đạt trừ lỗi đã biết và có lý do; đã xem DFM và góc xoay U8. |
| Phần cứng | Phần trong nhà chạy trên bàn bằng module | Bật nguồn, RESET, nạp firmware, mỗi việc 10 lần: relay không đóng lần nào. |
| Phần cứng | Đơn mua khoá, bộ lưu điện, module đợt hai | Bộ lưu điện chọn theo dòng đã đo. |
| Phần mềm | Giao thức mã hoá chạy giữa hai kit | Đúng mặt và PIN thì relay trong nhà đóng; PIN sai 5 lần thì khoá 5 phút, rút điện vẫn khoá. |
| Phần mềm | Giao diện trên màn | Bạn duyệt bản mẫu; bấm đúng 4 góc và giữa, nhìn nghiêng vẫn đọc được. |
| Chung | Báo cáo chặng 3 | Bạn duyệt. |

**Không đạt thì:** Chưa đủ số đo để chốt nguồn thì lùi đặt board tối đa một tuần. Phần mềm vẫn chạy tiếp trên hai kit.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 20/02 | Đặt board (`MACH-14`) | Phần cứng | Cả hai |
| 20/02 | Mua khoá, bộ lưu điện, module đợt hai (`MUA-11`) | Phần cứng | Bạn |
| 24/02 | Lắp phần trong nhà bằng bo Relay-6CH (`NHA-1`) | Phần cứng | Cả hai |
| 25/02 | Kiểm mức RS-485 trong nhà (`NHA-3`) | Phần cứng | Bạn |
| 25/02 | Giao diện trên màn hình (`FW-9`) | Phần mềm | Claude |
| 27/02 | Giao thức mã hoá (`NHA-2`) | Phần mềm | Claude |
| 28/02 | Báo cáo chặng 3 (`BC-3`) | Chung | Cả hai |

### Chặng 4, 01/03 đến 21/03: board thật lên điện, phần mềm đủ tính năng

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Phần cứng | Board ngoài chạy với kit thật | 5 V tại kit từ 4,5 V, +5V từ 4,70 V, +3V3 trong 3,135–3,465 V, dòng 12 V dưới 0,95 A. |
| Phần cứng | Bảng đo nhiệt và nguồn, so với mô phỏng | Lõi U3, U5 tối đa 110 °C; bật nguồn 20 lần với tải lớn nhất, U7 không ngắt lặp lại. |
| Phần cứng | Board đấu dây, khoá và bộ lưu điện | Mở bằng chìa và cần gạt khi mất điện, 20 lần mỗi kiểu đều được; rút điện 20 lần không board nào khởi động lại. |
| Phần mềm | Đăng ký người dùng từ laptop | Các ca lỗi không lưu mẫu, PIN hay quyền; không nhấn nút xác nhận thì không đăng ký được; laptop không giữ ảnh và PIN. |
| Phần mềm | Nhật ký và trang giám sát | Ngắt nguồn khi đang ghi chỉ mất bản ghi đang ghi; trang không có lệnh mở cửa, sai mật khẩu 5 lần thì khoá. |
| Chung | Báo cáo chặng 4 | Bạn duyệt và chốt có đặt lại board không. |

**Không đạt thì:** Nguồn không đạt thì sửa mạch và đặt lại trước 26/03. Phần mềm vẫn chạy tiếp trên hai kit.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 11/03 | Cấp 12 V khi chưa nối kit (`DIEN-1`) | Phần cứng | Bạn |
| 11/03 | Đo thông mạch hai cáp (`DIEN-2`) | Phần cứng | Bạn |
| 12/03 | Đo điện ở đầu cáp phía kit (`DIEN-3`) | Phần cứng | Bạn |
| 13/03 | Nối kit, nâng dần dòng (`DIEN-4`) | Phần cứng | Bạn |
| 13/03 | Kiểm phích J4 (`DIEN-5`) | Phần cứng | Bạn |
| 16/03 | Thử công tắc tamper thật (`DIEN-8`) | Phần cứng | Bạn |
| 16/03 | Khoá và bộ lưu điện (`NHA-5`) | Phần cứng | Bạn |
| 16/03 | PCB chuyển đổi trong nhà (`NHA-8`) | Phần cứng | Cả hai |
| 17/03 | Đo `RS485_TX` với cáp thật (`DIEN-6`) | Phần cứng | Bạn |
| 17/03 | Xem sóng SPI của màn (`DIEN-7`) | Phần cứng | Bạn |
| 18/03 | 5 V tại kit (`MACH-3`) | Phần cứng | Cả hai |
| 18/03 | U7 ngắt khi tải nặng (`MACH-4`) | Phần cứng | Cả hai |
| 18/03 | Nguồn yếu và tải nặng (`MACH-5`) | Phần cứng | Cả hai |
| 19/03 | Nhiệt nguồn (`MACH-6`) | Phần cứng | Cả hai |
| 19/03 | Tụ X5R ở vùng nóng (`MACH-7`) | Phần cứng | Bạn |
| 19/03 | Dao động 12V_IN gần U7 (`MACH-8`) | Phần cứng | Bạn |
| 19/03 | Tụ đầu ra U3 (`MACH-9`) | Phần cứng | Bạn |
| 20/03 | Đo phần Cuprio không mô phỏng được (`KIEM-4`) | Phần cứng | Cả hai |
| 14/03 | Đăng ký người dùng từ laptop (`NHA-6`) | Phần mềm | Claude |
| 21/03 | Nhật ký và trang giám sát (`NHA-4`) | Phần mềm | Claude |
| 21/03 | Báo cáo chặng 4 (`BC-4`) | Chung | Cả hai |

### Chặng 5, 22/03 đến 11/04: đóng hộp và ghép thành một bộ

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Phần cứng | Hộp ngoài đã in và lắp đủ | Mở đóng nắp 20 lần, hình và cảm ứng không mất; dây 12 V cách tamper ít nhất 3 mm. |
| Phần cứng | Số đo khi đóng hộp và khi chuyển sang pin | 5 V tại kit từ 4,5 V; lưng camera dưới 60 °C; không khởi động lại khi chuyển nguồn. |
| Phần mềm | Bản firmware ứng viên | Build sạch, test đạt hết, chạy trên board thật trong hộp. |
| Phần mềm | Bảng thử giả mạo | Đủ bốn loại, mỗi loại 20 lần, ghi tỉ lệ lọt và từ chối nhầm. Chưa có ngưỡng đạt, bạn chốt trước 08/04. |
| Chung | Một bộ hoàn chỉnh và báo cáo chặng 5 | Mở được khoá thật bằng khuôn mặt và PIN, 10 lần liền. |

**Không đạt thì:** Hộp kẹt hoặc nóng thì in lại phần lỗi, phần mềm thử tiếp với board để ngoài. Mô hình AI không đạt thì tắt, giữ quay đầu và PIN.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 28/03 | In và lắp hộp (`VO-12`) | Phần cứng | Cả hai |
| 28/03 | Vẽ và in hộp trong nhà (`VO-13`) | Phần cứng | Cả hai |
| 01/04 | Đo lúc bộ lưu điện chuyển nguồn (`DIEN-9`) | Phần cứng | Bạn |
| 05/04 | Nhiệt và sụt áp khi đóng hộp (`DIEN-10`) | Phần cứng | Bạn |
| 05/04 | Ghi rõ giới hạn chống nước (`DIEN-11`) | Phần cứng | Cả hai |
| 08/04 | Chống ảnh giả lớp 2, thử nghiệm (`FW-8`) | Phần mềm | Cả hai |
| 10/04 | Build sạch, thử giả mạo (`FW-10`) | Phần mềm | Cả hai |
| 11/04 | Báo cáo chặng 5 (`BC-5`) | Chung | Cả hai |

### Chặng 6, 12/04 đến 29/04: thử cả hệ thống

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Chung | Bảng kết quả mọi bài thử của bản đồ án | Chạy đủ bài, có số đo; bài không đạt ghi rõ lý do và cách xử lý. |
| Chung | Kết quả relay và tamper | Relay không đóng qua 50 lần bật nguồn và 50 lần reset; cạy hộp báo động trong 500 ms. |
| Chung | Kết quả nhận diện | 5 người đã đăng ký, mỗi người đúng ít nhất 19/20 lần; không người lạ nào được nhận. |
| Chung | Kết quả chạy lâu | 24 giờ với cáp 1 m không báo động giả; chạy pin từ 2 giờ. |
| Chung | Báo cáo chặng 6 | Bạn duyệt; số liệu khớp `report.md` và đặc tả. |

**Không đạt thì:** Lỗi an toàn (relay tự đóng, người lạ mở được) phải sửa xong mới demo. Lỗi khác ghi thành giới hạn.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 25/04 | Thử cả hệ thống (`DIEN-12`) | Chung | Cả hai |
| 28/04 | Soát cuối (`KIEM-6`) | Chung | Claude |
| 29/04 | Báo cáo chặng 6 (`BC-6`) | Chung | Cả hai |

### Chặng 7, 30/04 đến 15/05: báo cáo tổng và demo

| Bên | Sản phẩm | Thành công khi |
|---|---|---|
| Chung | Quyển báo cáo tổng | Đúng mẫu của trường, giảng viên đã góp ý, bản nộp chốt ngày 09/05. |
| Chung | Slide, kịch bản và video dự phòng | Demo trọn ba lần liền không lỗi. |

**Không đạt thì:** Demo trực tiếp hỏng thì chiếu video dự phòng.

| Hạn | Việc | Bên | Ai làm |
|---|---|---|---|
| 09/05 | Báo cáo tổng (`BC-7`) | Chung | Cả hai |
| 13/05 | Slide và tập demo (`BC-8`) | Chung | Cả hai |

### Khối việc trên đồ thị

Đồ thị ở đầu trang HTML dựng từ bảng này. Ngày kết thúc lấy theo hạn muộn nhất của các việc trong khối.

| Bên | Khối việc | Bắt đầu | Gồm |
|---|---|---|---|
| Phần cứng | Mua hàng | 02/01 | `MUA-1`, `MUA-3`, `MUA-4`, `MUA-10` |
| Phần cứng | Soát mạch, hỏi xưởng | 05/01 | `MACH-2`, `MACH-10`, `MACH-12`, `KIEM-2`, `KIEM-3`, `KIEM-5` |
| Phần cứng | Đo hàng, in thử | 20/01 | `MUA-5`, `MUA-6`, `MUA-8`, `VO-6`, `VO-7` |
| Phần cứng | Đặt board | 15/02 | `MACH-14` |
| Phần cứng | Lắp phần trong nhà | 15/02 | `MUA-11`, `NHA-1`, `NHA-3` |
| Phần cứng | PCB chuyển đổi trong nhà | 17/02 | `NHA-8` |
| Phần cứng | Khoá, pin | 01/03 | `NHA-5` |
| Phần cứng | Cấp điện, đo board | 10/03 | `DIEN-1`, `DIEN-2`, `DIEN-3`, `DIEN-4`, `DIEN-5`, `DIEN-6`, `DIEN-7`, `DIEN-8`, `MACH-3`, `MACH-4`, `MACH-5`, `MACH-6`, `MACH-7`, `MACH-8`, `MACH-9`, `KIEM-4` |
| Phần cứng | In, lắp và đo hộp | 22/03 | `VO-12`, `VO-13`, `DIEN-9`, `DIEN-10`, `DIEN-11` |
| Phần mềm | Lõi trên máy tính | 02/01 | `FW-1`, `FW-2`, `FW-3`, `FW-7` |
| Phần mềm | Giao thức mã hoá | 18/01 | `NHA-2` |
| Phần mềm | Firmware trên kit | 20/01 | `FW-4`, `FW-5`, `FW-6` |
| Phần mềm | Giao diện màn hình | 15/02 | `FW-9` |
| Phần mềm | Đăng ký từ laptop | 24/02 | `NHA-6` |
| Phần mềm | Nhật ký, trang giám sát | 01/03 | `NHA-4` |
| Phần mềm | Chống ảnh giả, bản cuối | 22/03 | `FW-8`, `FW-10` |
| Chung | Thử cả hệ thống | 12/04 | `DIEN-12`, `KIEM-6` |
| Chung | Báo cáo tổng, slide | 30/04 | `BC-7`, `BC-8` |
| Chung | Báo cáo từng chặng | theo hạn | `BC-1`, `BC-2`, `BC-3`, `BC-4`, `BC-5`, `BC-6` |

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
| 01/01/2027 | Phần trong nhà của bản đồ án dùng bo làm sẵn Waveshare ESP32-S3-Relay-6CH, thêm module W5500 và DS3231. Không vẽ PCB nào cho phần này (`NHA-1`, `MUA-10`). PCB riêng để dành cho bản lắp thật |
| 01/01/2027 | Trong hộp trong nhà không dùng dây dupont rời. Phương án chính, tạm chốt: một PCB chuyển đổi nhỏ có đầu JST XH, cắm lên bo Relay-6CH, W5500 và DS3231 cắm thẳng lên đó (`NHA-8`). Dự phòng nếu không kịp: cáp bấm sẵn và bo Pico-RTC-DS3231. Quyết định ngày 20/02. Thay phần "không vẽ PCB nào" ở dòng trên |
| 01/01/2027 | Máng đi dây trong hộp trong nhà là máng răng lược mua rời, lắp vào hộp, không in liền với vỏ (`MUA-10`). Chốt loại 25 × 25 mm, đặt nằm ngang dưới bo relay cho dây 12 V; dây ngoài máng giữ bằng kẹp |

## 3. Mua và đo

### Danh sách mua kèm hình

Chia ba đợt theo hạn đặt. Ảnh kit, bo relay của Waveshare, ảnh màn của LCDWiki; hình còn lại chụp từ mô hình 3D của dự án hoặc vẽ minh hoạ, hàng thật có thể khác dáng. Giá USD là giá trên trang hãng ngày 01/01/2027, chưa gồm phí gửi và thuế. Ô ghi "hỏi shop" là chưa có giá.

**Đợt 1, đặt trước 05/01: hộp ngoài.** Cần sớm nhất, vì phải đo dòng của kit rồi mới đặt được mạch in.

| Món | Hình | Phải đúng | Số lượng | Giá và nơi mua |
|---|---|---|---|---|
| Kit ESP32-P4-NANO (`MUA-1`) | ![Kit ESP32-P4-NANO](hinh/kit.webp) | Bản mua rời, không mua bộ KIT-A | 1 | Từ 19,99 USD, [Waveshare](https://www.waveshare.com/esp32-p4-nano.htm) |
| Màn MSP4031 4.0 inch (`MUA-4`) | ![Màn MSP4031 mặt trước](hinh/man.webp) | Cảm ứng điện dung, 320 × 480, ST7796S. Không lấy MSP4030, MSP4021 | 1 | Hỏi shop, [Shopee](https://shopee.vn/product/972724310/27616112294) |
| Cổng cáp của màn (`MUA-4`) | ![Mặt sau màn MSP4031 có cổng cáp dẹt](hinh/man-sau.webp) | Dùng ảnh này để hỏi shop: mặt sau phải có cổng cáp dẹt 14 chân | đi kèm màn | |
| Cáp dẹt của màn (`MUA-4`) | ![Cáp dẹt 14 sợi dài 80 mm](hinh/ffc.svg) | 14 sợi, bước 0,5 mm, dài 80 mm, tiếp điểm cùng mặt. Cáp 100 mm cũng xếp vừa | 2, một để dự phòng | Hỏi shop |
| Cáp dẹt 2×13 (`MUA-3`) | ![Cáp dẹt hai đầu IDC 2×13](hinh/idc.webp) | 26 sợi, bước 2,54 mm. Khoảng cách giữa hai đầu: một sợi 30 mm, một sợi 85 mm. Đầu dài không quá 38 mm | 2, kèm 1 rào nối cao 2×13 (8,5 mm) | Hỏi shop, có thể phải đặt bấm |
| Camera OV5647 (`MUA-2`) | ![Camera OV5647 và cáp](hinh/camera.webp) | **Đã mua 30/12/2026** | 1 | |

**Đợt 2, đặt trước 10/01: bộ trong nhà và đồ đấu dây.**

| Món | Hình | Phải đúng | Số lượng | Giá và nơi mua |
|---|---|---|---|---|
| Bo ESP32-S3-Relay-6CH (`MUA-10`) | ![Bo Waveshare ESP32-S3-Relay-6CH](hinh/relay.webp) | SKU 26756. Không lấy bản 8DI-8DO hoặc 8DI-8RO | 1 | 28,99 USD, [Waveshare](https://www.waveshare.com/esp32-s3-relay-6ch.htm) |
| Nguồn 12 V (`MUA-10`) | ![Adapter 12 V](hinh/adapter.webp) | 12 V một chiều, 3 A, dương ở giữa. Không lấy loại AC | 1 | Hỏi shop |
| Cút nối và cầu chì (`MUA-10`) | ![Cút nối năm lỗ và cầu chì](hinh/cut.webp) | Cút cần gạt năm lỗ. Cầu chì ống 3 A và 1 A, kèm vỏ có dây; mua dư vài ống 1 A | 2 cút, 2 vỏ | Hỏi shop |
| Máng răng lược có nắp (`MUA-10`) | ![Máng răng lược nằm ngang giữa bo relay và hai cút nối](hinh/mang.webp) | 25 × 25 mm, có nắp, nhựa PVC. Bán cây 1,7 m, cắt lấy một đoạn 88 mm; hỏi shop cắt giúp | 1 cây | 42.500 đồng, [Bảo An](https://baoanjsc.com.vn/products/wiring-ducts-taiphaco-TPGR-25x25x1700_545215_en.aspx) |
| Kẹp dây dán hoặc bắt vít (`MUA-10`) | | Giữ bó dây dưới 5 mm, chân rộng dưới 7 mm cho mép trái hộp | 10 cái | Hỏi shop |
| Cáp bốn lõi (`MUA-10`) | ![Cáp bốn lõi xuyên tường](hinh/cap4.webp) | Hai lõi nguồn 22 AWG và một đôi xoắn 120 Ω. Chọn cáp DeviceNet loại mảnh, xem bảng dây bên dưới | khoảng 1 m, mua 2 m | Hỏi shop |
| Phích J4 cho hộp ngoài (`MUA-10`) | ![Phích vít bốn cực cắm vào J4](hinh/phich.webp) | Phích cái bắt vít 4 cực, bước 3,81 mm, hợp đế [WJ15EDGRC-3.81-4P](https://www.lcsc.com/product-detail/C7245.html) | 2, một để dự phòng | Hỏi shop |
| Công tắc chống cạy (`MUA-10`) | ![Hai công tắc tamper có dây](hinh/tamper.webp) | Omron D2F-01L, có cần gạt. Kèm phích JST PH 2 chân, bước 2,0 mm, bấm sẵn dây | 2 công tắc, 2 phích | Hỏi shop |
| Linh kiện nhỏ (`MUA-10`) | ![Diode, trở và ống co nhiệt](hinh/do-nho.svg) | Diode 1N4007 gắn tại khoá; trở 33 kΩ và 10 kΩ chia áp báo mất điện | 1 diode, mỗi loại 1 trở, nên mua dư | Hỏi shop |

Mua thêm, không cần hình: dây cắm đực cái (chỉ để thử trên bàn), dây rút, băng dính hai mặt, vít M2, M2.5, M3, M4. Nếu demo riêng hộp ngoài thì thêm jack DC, một cầu chì 1 A và một cút nối hai dây.

**Dây và đầu cos, loại công nghiệp.** Dây tín hiệu và đầu JST đặt trước 25/01 cùng đợt 3, còn lại đặt trước 10/01. Chiều dài là tạm tính, đo đường đi thật rồi mới cắt. Giá đều phải hỏi shop.

| Dùng cho | Mua loại | Số lượng | Lưu ý |
|---|---|---|---|
| Cáp qua tường, J4 tới hộp trong nhà (`MUA-10`) | Cáp DeviceNet loại mảnh (thin): một đôi nguồn 22 AWG, một đôi tín hiệu 24 AWG, có lưới chống nhiễu. Mẫu: [LAPP 2170341](https://products.lappgroup.com/artno=2170341) hoặc 2170343, đường kính 6,9 mm; Belden 3084A | 2 m | Hỏi shop đôi tín hiệu có đúng 120 Ω không. Nối theo số chân J4, không theo màu. Lưới chỉ nối GND ở hộp trong nhà, đầu kia cắt và bọc kín. Cáp cứng, LAPP ghi bán kính uốn khoảng 10 cm: tuốt vỏ ngay sau lỗ vào hộp |
| Dây 12 V trong hộp trong nhà và từ bộ lưu điện (`MUA-10`) | Dây đơn lõi đồng mềm nhiều sợi 0,75 mm² hoặc 18 AWG, chuẩn H05V-K hoặc UL1007. Đoạn ngoài hộp dùng cáp 2 × 0,75 mm² có vỏ | Đỏ 3 m, đen 3 m, cáp có vỏ 2 m | Cỡ này chọn theo cầu chì tổng 3 A; đặt cầu chì gần bộ lưu điện nhất có thể. Không lấy dây nhôm mạ đồng (CCA) |
| Cáp khoá, qua bản lề (`MUA-10`) | Cáp mềm 2 × 0,75 mm², lõi cấp 5. Mẫu: [LAPP ÖLFLEX CLASSIC 110, 1119809](https://products.lappgroup.com/artno=1119809), 5,4 mm | 5 m | Loại này chỉ chịu uốn không thường xuyên, bán kính từ 54 mm, nên phải để vòng chùng ở bản lề. Cửa đóng mở nhiều thì hỏi loại uốn liên tục như igus chainflex CF880.07.02, chưa đọc được trang hãng |
| Cáp cảm biến cửa (`MUA-11`) | Cáp tín hiệu 2 × 0,25 mm² có lưới, kiểu LiYCY | 3 m | Lưới nối GND ở hộp trong nhà. Đầu vào hộp bấm JST XH |
| Dây cho nút, đèn, báo mất điện, tamper (`MUA-10`, `MUA-11`) | Dây UL1007 24 AWG, lõi đồng mạ thiếc nhiều sợi | 4 màu, mỗi màu 2 m | Chọn 24 AWG vì vừa cả đầu JST XH và PH. Đầu PH không nhận dây to hơn 24 AWG |
| Dây mạng (`MUA-11`) | Dây nhảy Cat5e hoặc Cat6, lõi đồng nguyên chất, đúc sẵn hai đầu RJ45 | 1 sợi, dài theo chỗ đặt máy tính | Không lấy loại CCA |
| Đầu cos pin rỗng (`MUA-10`) | Có vỏ nhựa, DIN 46228-4: 0,25, 0,34 và 0,75 mm² | Mỗi cỡ 20 cái | Cho J4 và cọc vít của bo relay. Cần kìm bấm cos pin rỗng. Cút cần gạt không cần cos |
| Đầu bấm JST (`MUA-10`, `MUA-11`) | Mua dây đã bấm sẵn. Tự bấm thì dùng SXH-001T-P0.6 cho XH, SPH-002T-P0.5S cho PH | Theo số phích | Hàng nhái XH, PH dễ lỏng: kéo thử từng sợi trước khi lắp |

Thông số của Belden, igus, đầu JST và đường kính UL1007 mới lấy từ trang bán hàng, chưa đối chiếu datasheet. Hai mã LAPP có liên kết đã đọc trên trang hãng. Chưa đo cọc vít của bo relay nên phải thử cos 0,75 mm² khi hàng về.

**Chỉ mua khi ngày 20/02 phải chuyển sang dự phòng:**

| Món | Hình | Phải đúng | Số lượng | Giá và nơi mua |
|---|---|---|---|---|
| Bo Pico-RTC-DS3231 (`NHA-8`) | ![Bo Waveshare Pico-RTC-DS3231](hinh/pico-rtc-ds3231.webp) | Bo Waveshare 52 × 21 mm, dùng GPIO4, 5 | 1, kèm pin CR1220 | 8,99 USD, [Waveshare](https://www.waveshare.com/pico-rtc-ds3231.htm) |
| Cáp bấm sẵn (`NHA-8`) | ![Cáp bấm sẵn cho W5500 và cảm biến cửa](hinh/cap-bam-san.svg) | Nhiều dây chung một vỏ, bước 2,54 mm. Cáp W5500 dài tối đa 10 cm. Kèm ống lưới và kẹp giữ dây | 1 bộ | Hỏi shop |

**Đợt 3, đặt trước 20/02: khoá, pin và module.** W5500 và DS3231 cần đặt trước 25/01 để có hàng mà đo. Chọn bộ lưu điện sau khi đo dòng ở `MUA-8`, nên đừng mua sớm.

| Món | Hình | Phải đúng | Số lượng | Giá và nơi mua |
|---|---|---|---|---|
| Chốt điện 12 V (`MUA-11`) | ![Chốt điện có cần gạt](hinh/khoa.webp) | Thường khoá: mất điện vẫn khoá. Tối đa 1 A, có ổ chìa ngoài và cần gạt trong | 1 | Hỏi shop |
| Bộ lưu điện 12 V (`MUA-11`) | ![Bộ lưu điện 12 V](hinh/ups.webp) | Ngõ ra ổn định 12 V. Đặc tả ghi ít nhất 2 A; nên chọn 3 A vì tổng có thể tới 2,2 A. Pin từ 27 Wh, có mạch bảo vệ | 1 | Hỏi shop |
| Module mạng W5500 (`MUA-11`) | ![Module W5500](hinh/w5500.webp) | Chạy 3,3 V, có cổng RJ45, giao tiếp SPI | 1 | Hỏi shop |
| Đồng hồ DS3231 (`MUA-11`) | ![Module DS3231](hinh/ds3231.webp) | Module rời chạy 3,3 V, có chỗ lắp pin cúc áo. Nếu có mạch sạc pin thì phải ngắt khi dùng CR2032 | 1, kèm pin | Hỏi shop |
| Đầu JST XH (`NHA-8`) | | 2 chân, bước 2,5 mm: đế hàn lên PCB và phích bấm sẵn dây. Cho cảm biến cửa, nút, LED, báo mất điện | 4 cặp, mua dư 2 | Hỏi shop |
| Nút có đèn (`MUA-11`) | ![Nút nhấn 16 mm có đèn xanh lá](hinh/nut.webp) | Nút 16 mm nhấn nhả (momentary), không lấy loại nhấn giữ. Đèn xanh lá 3 V hoặc 3–6 V, không lấy loại chỉ có 12 V, 24 V. Bốn chân, chân đèn tách riêng chân nút. Phần sau mặt nút dài tối đa 30 mm. Kèm trở 220 Ω nếu đèn chưa có trở | 1 nút, 1 trở | Mẫu tham khảo [Adafruit 1440](https://www.adafruit.com/products/1440), 1,50 USD chưa gồm phí gửi. Trong nước: hỏi shop |
| Cảm biến cửa (`MUA-11`) | ![Công tắc từ gắn cửa](hinh/cambien.webp) | Công tắc từ hai dây, đóng mạch khi cửa đóng | 1 cặp | Hỏi shop |

Mạch in đặt riêng ở `MACH-14`, không nằm trong ba đợt này.

### Việc mua và đo

- [ ] **MUA-1. Mua kit ESP32-P4-NANO.** *Cần bạn mua hoặc chốt.* Mua rời, không mua bộ KIT-A vì camera của bộ đó quá hẹp (ống kính 6 mm, phải đứng cách khoảng 0,9 m).
  - [ ] 03/01. Hỏi shop: đúng bản mua rời, còn hàng, ngày giao.
  - [ ] 05/01. Đặt mua, ghi ngày giao dự kiến vào đây.
- [ ] **MUA-3. Mua hai cáp dẹt 2×13.** *Cần bạn mua hoặc chốt.* Theo mô hình hộp, đo giữa hai đầu cáp: P1 khoảng 30 mm, P2 khoảng 85 mm. Đầu P1 cần thêm một rào nối cao 2×13 (8,5 mm) để vượt giắc loa. Đo đầu IDC: mô hình lấy 38 × 6,1 × 8,7 mm; nếu dài hơn 38 mm thì đầu P2 đè lên nút RESET.
  - [ ] 05/01. Đặt hai cáp và rào nối cao 2×13.
  - [ ] 05/01. Hỏi chiều dài đầu IDC, không quá 38 mm.
- [ ] **MUA-4. Mua màn MSP4031.** *Cần bạn mua hoặc chốt.* Đổi từ MSP3526 3.5 inch ngày 31/12/2026. Chọn đúng 4.0 inch, cảm ứng điện dung, có cổng cáp dẹt 14 chân; MSP4030 là bản không cảm ứng, MSP4021 là cảm ứng điện trở, đều không dùng. [Shopee](https://shopee.vn/product/972724310/27616112294) ghi chung 2.8/3.2/3.5 và "Mps4031" nên phải hỏi có đúng bản 4.0 inch không. Đo màn thật: bo 60,88 × 108 mm, lỗ 54,88 × 102 mm, thứ tự 14 chân so với J3.
  - [ ] 03/01. Hỏi shop đúng bản 4.0 inch, cảm ứng điện dung.
  - [ ] 05/01. Đặt mua màn, kèm cáp dẹt 14 sợi 80 mm.
- [ ] **MUA-5. Đo phích và công tắc.** *Chờ hàng về để đo.* Lỗ cáp ở lưng hộp ngoài là 9,5 mm (`CABLE_HOLE`), phích bốn cực bước 3,81 mm rộng khoảng 15 mm, nên phích lắp sẵn không chui qua được. Phải để trần đầu phía ngoài, luồn xong mới siết phích, hoặc khoét lỗ rộng hơn. Cần chốt thêm chỗ để phần dây thừa của cáp 1 m. Đo phích J4, công tắc tamper, đường kính dây, jack và vỏ cầu chì.
  - [ ] 21/01. Đo phích J4, công tắc tamper, dây, jack, vỏ cầu chì.
  - [ ] 21/01. Chốt cách luồn phích qua lỗ 9,5 mm và chỗ để dây thừa.
- [ ] **MUA-6. Đo kit và cáp thật.** *Chờ hàng về để đo.* Thứ tự chân và chiều rãnh của hai cáp dẹt, đầu IDC có vướng giắc loa ở P1 không, dòng tiêu thụ của kit, độ nét camera ở 50–70 cm. Với camera, xem thêm: tiêu cự khoảng 3,6 mm, có kính lọc hồng ngoại, bo khoảng 25 × 24 mm, cáp 15 chân, ảnh lúc thiếu sáng (thiếu thì thêm đèn trắng).
  - [ ] 20/01. Đo đầu IDC, thứ tự chân, chiều rãnh.
  - [ ] 21/01. Đo bo camera và tiêu cự.
  - [ ] 22/01. Chụp thử ở 50–70 cm, ban ngày và thiếu sáng.
- [ ] **MUA-8. Chạy thử màn, camera và nhận diện cùng lúc trên kit.** *Chờ hàng về để đo.* Phím dưới 100 ms, camera từ 10 hình/giây, nhận người trong 2 giây. Đo dòng 5 V của kit lúc đó.
  - [ ] 01/02. Đo tốc độ phím, camera, nhận diện.
  - [ ] 02/02. Đo dòng 5 V trung bình khi tất cả cùng chạy.
  - [ ] 02/02. Chọn bước tiếp theo theo mốc 0,5 A và 0,8 A bên dưới.
  - Chỉ có đồng hồ vạn năng: đo ở lỗ 10 A, mắc nối tiếp dây 5 V, giữ Wi-Fi tắt. Đồng hồ chỉ cho dòng trung bình, không thấy đỉnh ngắn.
  - Mốc tạm, tự đặt để chừa chỗ cho đỉnh: trung bình dưới 0,5 A thì rủi ro thấp; 0,5–0,8 A thì mượn máy hiện sóng đo đỉnh; trên 0,8 A thì xem lại nguồn (`MACH-3`, `MACH-4`).
  - Ước lượng 31/12/2026: khoảng 0,66 A ở 4,5 V khi tắt Wi-Fi. Camera 250 mA và hiệu suất 85% là giả định, chưa có số đo công bố của kit.
- [ ] **MUA-10. Mua bo relay và đồ đấu dây cho phần trong nhà.** *Cần bạn mua hoặc chốt.* Dùng cho `NHA-1`. Xem [hình 3D hộp trong nhà](https://www.vuquangthang.xyz/3d-san-pham/#mo-hinh), bấm "Mặt sau", "Mở nắp".
  - [ ] 06/01. Bạn hỏi shop giá, phí gửi, thuế và ngày giao của bo relay.
  - [ ] 10/01. Đặt bo relay, nguồn, cút nối, cầu chì, diode, máng.
  - [ ] 10/01. Đặt cáp bốn lõi, dây 12 V, cáp khoá, đầu cos, phích J4, hai công tắc tamper và phích JST PH.
  - **Bo [Waveshare ESP32-S3-Relay-6CH](https://www.waveshare.com/esp32-s3-relay-6ch.htm)** (SKU 26756): giá của hãng 28,99 USD, chưa gồm phí gửi và thuế. Không mua bản `8DI-8DO`: ngõ ra chỉ chịu 500 mA, không đóng được khoá 1 A. Không mua bản `8DI-8RO`: relay đi qua chip mở rộng, ESP32 treo thì relay có thể giữ nguyên.
  - **Nguồn** 12 V một chiều 3 A.
  - **Đấu dây:** hai cút nối năm lỗ, cầu chì 3 A và 1 A kèm vỏ có dây, một diode 1N4007 gắn tại khoá, trở 33 kΩ và 10 kΩ, dây cắm đầu đực cái để thử trên bàn, đầu cos pin rỗng.
  - **Máng răng lược có nắp:** loại 25 × 25 mm, người dùng chốt 01/01/2027, cắt một đoạn 88 mm, đặt ngang dưới bo relay. Bắt vào đáy hộp bằng hai vít M3 đầu chìm, kèm băng dính hai mặt. Đo máng thật rồi mới chốt vỏ hộp: lệch thì sửa `RM` (bề rộng) và `ZM` (cao) trong `web/product-3d/src/indoor-box.js`.
  - **Bo không về kịp 17/02** thì quay lại bộ module rời: kit ESP32-S3, relay, RS-485, hạ áp, khoảng 350 nghìn đồng mua trong nước.
- [ ] **MUA-11. Mua khoá, bộ lưu điện và module đợt hai.** *Cần bạn mua hoặc chốt.* Tách từ `MUA-10`. Dùng cho `NHA-4`, `NHA-5`.
  - [ ] 25/01. Đặt W5500, DS3231, đầu JST XH, dây tín hiệu và cáp cảm biến cửa trước Tết, để có hàng thật mà đo khi vẽ `NHA-8`.
  - [ ] 18/02. Chọn bộ lưu điện 12 V theo dòng đo được ở `MUA-8`.
  - [ ] 20/02. Đặt mua tất cả.
  - **Chốt điện 12 V** thường khoá, tối đa 1 A, có ổ chìa ngoài và cần gạt trong.
  - **Module:** W5500, DS3231, nút 16 mm có đèn, công tắc từ. Còi đã có trên bo relay.
  - **Nút có đèn** bắt trên giá in liền đáy hộp, ló qua lỗ nắp khoảng 19 mm. Khi hàng về, đo đường kính ren, mặt nút và chiều dài rồi mới chốt vỏ hộp. Đèn có sẵn trở cho 5 V có thể sáng yếu ở 3,3 V, phải thử bằng GPIO.

## 4. Trước khi đặt board

**Còn chặn việc đặt board:** Ba lỗi nguồn (`MACH-3`, `MACH-4`, `MACH-6`) cần số đo dòng thật của kit, vì có thể phải đổi linh kiện. Cần chọn cách nạp USB (`MACH-2`). Sửa mạch xong phải xuất lại `fab/devkit/` và so lại Gerber, file khoan (`KIEM-5`).

### Mạch

- [ ] **MACH-2. Cắm USB vào kit khi chưa có 12 V.** *Cần bạn mua hoặc chốt.* Kit có điện, còn U6 và màn thì không, dòng có thể chạy ngược qua chân tín hiệu. Suy luận từ netlist, chưa đo. `logic.py` mô phỏng riêng ca chỉ cắm USB: dòng ngược về +5V 2,9 mA, +5V nổi 2,10 V. Tạm thời cấp 12 V trước, hoặc rút hai cáp dẹt ở phía PCB rồi mới nạp. **Thêm 01/01/2027:** thử riêng kit bằng USB, không nối cáp dẹt, thì không phải sửa mạch. Kit có Q2 và U13 chặn dòng từ 5 V về cổng USB (sơ đồ kit, khối POWER), nên cắm USB khi đã có 12 V không đẩy điện về máy tính. Ca nối cáp mà chỉ có USB vẫn chưa kết luận được: mô phỏng không có diode bảo vệ chân của U6 và màn.
  - [ ] 08/01. Claude viết cách nạp an toàn, một trang.
  - [ ] 10/01. Bạn chốt: rút cáp dẹt khi nạp hay sửa mạch.
  - **Cuprio, bản xuất 25.** Khi ngắt 12 V và giữ `KIT_5V` ở 5 V, Cuprio tính dòng ngược qua U8 khoảng 1 µA. Kết quả này chỉ xét đường nguồn, chưa loại trừ dòng qua GPIO.
- [ ] **MACH-3. 5 V tại kit có thể thấp.** *Chờ hàng về để đo.* U5 ra 5,1 V, D3 (SSL34) sụt tối đa 0,45 V ở 3 A nên kit nhận khoảng 4,65 V, thấp hơn nữa khi tải nhảy. IC nguồn trên kit cần ít nhất 4,5 V (MP1658 tr. 3). Mô phỏng Cuprio 30/12/2026 (ép điện áp ở `KIT_5V`): 4,71 V khi kit lấy 1,06 A, 4,67 V khi lấy 2,0 A, chưa tính cáp dẹt và lúc tải nhảy. Đo tại chân 5 V của kit khi tải nặng (CT-12 trong đặc tả). Tải nhảy từ 0,50 lên 1,80 A: `simulate.py` cho 4,784 V trước D3, trừ sụt áp D3 thì đầu cáp chỉ còn khoảng 4,41 V, **dưới mức 4,5 V**. Số này ghép hai mô hình, chưa tính cáp và tụ trên kit. **Mô phỏng 31/12/2026** (`tests/power_scenarios.py`, cáp 0,04 Ω giả định): kit còn từ 4,5 V khi tải nhảy từ 0,3 A lên tối đa 0,92 A với linh kiện xấu nhất, 1,78 A với linh kiện điển hình. Trần thiết kế là 1,7 A. Ca xấu nhất cộng dồn mọi dung sai và coi tải nhảy trong 2 µs, nên là cận dưới.
  - [ ] 18/02. Chạy lại mô phỏng bằng dòng đo được ở `MUA-8`, kết luận có đổi linh kiện không.
  - [ ] 18/03. Đo 5 V tại chân kit trên board thật, theo CT-12.
  - **KiCad dùng U8, 01/01/2027.** `MP-TAI-NHAY` đạt: kit lấy tới 2,04 A vẫn còn từ 4,5 V. Cũng mô hình đó, tải nhảy 0,3 lên 1,7 A, nếu U8 nóng lên 107 mΩ thì kit còn 4,50 V, thêm tụ chỉ còn 40% thì 4,43 V. Datasheet chỉ cho điện trở tới 105 °C, nên vẫn phải đo.
  - **Cuprio, bản xuất 25.** Ở nguồn 12 V, tải tăng từ 0,3 lên 1,7 A trong 2 µs, cáp 40 mΩ và U5 ở cận thấp, ngspice cho 4,35 V với D3 và 4,65 V với U8 giả định 60 mΩ. Tính thêm điện trở đường đồng và hai tụ mới, điện áp còn 4,59 V. Khi giả định U8 có điện trở 107 mΩ và tụ còn 40% điện dung danh định, điện áp xuống 4,44 V, dưới mức yêu cầu 4,5 V.
- [ ] **MACH-4. U7 có thể ngắt khi kit tải nặng.** *Chờ hàng về để đo.* [Kết quả 01/01](report.md#mach-4). Giữ R24 12 kΩ. Với nguồn 12 V, cáp 1 m, kit 1,7 A và U3 0,3 A, ngspice cho 0,994 A ở KiCad D3 và 0,952 A ở bản U8. Cuprio cho 0,937 A ở U8. Chưa kết luận đạt CT-07. Ngưỡng thấp 0,87 A với 12 kΩ là nội suy. Cuprio không xác minh được ngắt sau 4 ms và tự thử lại sau 540 ms. Bắt đầu đo với kit 0,8 A quy đổi, kiểm tra J4, 5 V ngay tại kit và dòng qua U7 khi bật nguồn, đóng khoá và tăng tải.
  - [ ] 18/02. Kết luận giữ hay đổi R24 theo dòng đo được.
  - [ ] 18/03. Bật nguồn 20 lần với tải lớn nhất, U7 không ngắt lặp lại.
- [ ] **MACH-5. Nguồn yếu và tải nặng.** *Chờ hàng về để đo.* Đã thêm [bảng tải thử theo điện áp J4](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#tải-thử-trước-khi-có-số-đo-phần-cứng) và ca quá tải 9 V, 12 V. Giữ R24 ở 12 kΩ. Mức thử liên tục tối đa cho +5V: 1,30 A ở 9 đến dưới 12 V, 1,80 A ở 12 đến dưới 13 V, 2,00 A ở 13 đến 15 V. Chưa xác định tải thực của kit, cần đo đồng thời CT-07 và CT-12.
  - [ ] 18/02. So dòng đo được với bảng tải thử.
  - [ ] 18/03. Đo ở 9, 12 và 15 V.
- [ ] **MACH-6. Nhiệt nguồn.** *Chờ hàng về để đo.* Mô phỏng Cuprio 30/12/2026 trên board có đủ PCB, không khí 60 °C, +5V 2 A (gồm +3V3 0,3 A, kit 1,7 A qua D3): D3 124 °C; U5 109 °C (111 °C trên board nhập từ KiCad) và U3 104 °C, mức đặt ra 110 °C. **Đã đổi D3 từ SS34 (125 °C) sang SSL34 (150 °C)**, cùng vỏ, dư khoảng 26 °C ([datasheet](../datasheets/nguon/D3_SSL34_C382787.pdf) tr. 1). Datasheet tr. 2 còn giảm dòng cho phép khi vỏ trên 100 °C: ở 125 °C chỉ còn 1,5 A, nên phải đo nhiệt vỏ D3. Đã thử thêm đồng quanh D3: vẫn 107 °C ở mặt board, nên không thêm. Kit lấy 1,06 A thì D3 100 °C, U3 98 °C, U5 91 °C. +3V3 lên 0,5 A thì U3 121 °C. Số cũ tính từ sơ đồ (U3 111 và 144 °C, U5 84 °C, chưa có D3) bỏ. Nhiệt D3 khai tay 0,75 W (1,7 A × 0,44 V) vì Cuprio không tự tính dòng qua D3. CT-06 đã hạ từ 0,5 xuống 0,37 A; ở mức này U3 khoảng 111 °C, quá mức đặt ra 1 °C. U5 không còn dư ở 2 A. Ở mức thử 1,80 A với nguồn 12 V: D3 khoảng 117 °C, U3 và U5 khoảng 102 °C. Dòng tải vẫn là giả định: đo dòng thật của kit, màn, camera rồi so với CT-05 và CT-06 trong [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md). **Thêm 31/12/2026:** kit 1,3 A (tổng +5V 1,6 A), không khí 60 °C: D3 104 °C, U3 100 °C, U5 96 °C, đều dưới 110 °C.
  - [ ] 18/02. Tính lại nhiệt bằng dòng đo được.
  - [ ] 19/03. Đo nhiệt U3, U5, U8, FB1 trên board thật.
  - **Cuprio bản 29, cáp 1 m.** Không khí 60 °C, U5 giả định hiệu suất 90%, kit 0,8 / 1,0 / 1,3 / 1,7 A và U3 0,3 A. Lõi U5 ước tính 98 / 104 / 114 / 127 °C. Hai mức cao vượt CT-02. Mặt board tại U8 đạt 79 / 82 / 89 / 98 °C. Chưa biết nhiệt độ lõi U8. Xem [báo cáo](report.md#mach-4).
- [ ] **MACH-7. Tụ X5R ở vùng nóng.** *Chờ có board.* Các tụ Samsung mã `CL..A` là X5R, chỉ bảo đảm tới 85 °C. Ở ca nặng nhất (hộp 60 °C, +5V 2 A), mặt board quanh U5, L1 mô phỏng khoảng 99 đến 103 °C, nên C2, C4, C5, C27, C28, C29 có thể quá mức này. Có từ trước, không do đổi trở 30/12/2026. Đo nhiệt khi có board; nếu quá thì đổi sang X7R hoặc giảm tải.
- [ ] **MACH-8. 12V_IN gần U7 (mức thấp).** *Chờ có board.* Mô phỏng 30/12/2026 trên board có đủ PCB: ở 12 V, 0,93 A, Cuprio báo 12V_IN dao động gấp 1,2 lần mức 5% ở khoảng 140 kHz, vì trước U7 chỉ có C26 1 µF. Cuprio coi U7 là tải, còn thật ra U7 chỉ cho dòng đi qua và C3 10 µF nằm ngay sau nó, nên có thể báo quá. Chưa sửa mạch; đo khi có board, hoặc thêm tụ 10 µF 50 V nếu còn sửa PCB. Lần chạy chỉ có sơ đồ không báo lỗi này vì chưa có dây đồng. Nhiễu dội về nguồn 12 V của U5 ở 2 A nằm đúng mức giới hạn (0 dB dư); Cuprio khuyên thêm 10 µF ở `VIN`.
- [ ] **MACH-9. Tụ đầu ra U3.** *Chờ có board.* C25 ở đầu ra U3 là tụ gốm 22 µF, datasheet AMS1117 tr. 4 ghi tụ tantalum. Đo xem U3 có dao động không.
- [ ] **MACH-10. Ghi tên hai công tắc tamper lên sơ đồ và PCB.** J6 là tamper sau (tường), J7 là tamper trước (nắp): đã ghi vào `pinmap.md`, chưa ghi lên sơ đồ và mặt in PCB. Tấm gá và chỗ gắn hai công tắc đã có trong hộp P4 (`VO-10`), chưa in thử.
  - [ ] 10/01. Thêm chữ bằng công cụ MCP.
  - [ ] 12/01. Kiểm ERC, DRC và xuất lại `fab/devkit/`.
- [ ] **MACH-12. Xác nhận thông số với xưởng.** *Cần bạn mua hoặc chốt.* Via 0,6/0,3, lỗ tản nhiệt 0,2 mm dưới U7, dây và khe 0,2, dày 1,6 mm, đồng 1 oz (35 µm).
  - [ ] 12/01. Gửi xưởng câu hỏi về via, lỗ tản nhiệt, độ dày, đồng.
  - [ ] 15/01. Ghi câu trả lời vào đây.
  - **KiCad 01/01/2027:** vành đồng 12 lỗ này là 0,20 mm, đạt mức 0,18 mm (`KIEM-9`). Dòng dưới chỉ đúng cho bản Cuprio.
  - **Cuprio, bản xuất 25.** Cuprio báo 12 lỗ tản nhiệt U7 có vành đồng 0,15 mm. Nếu xưởng xếp chúng vào nhóm lỗ xuyên mạ trên board hai lớp, đồng 1 oz, mức tối thiểu của [JLCPCB](https://jlcpcb.com/capabilities/Capab) là 0,18 mm. Hỏi xưởng áp dụng quy định nào cho các lỗ này.

- [ ] **MACH-14. Đặt board.** *Chờ việc trước xong.* Cần kết luận từ số đo kit (`MACH-3`, `MACH-4`, `MACH-5`, `MACH-6`), cách nạp USB (`MACH-2`) và câu trả lời của xưởng (`MACH-12`).
  - [ ] 18/02. Chốt linh kiện theo số đo, sửa KiCad nếu cần.
  - [ ] 19/02. Xuất lại `fab/devkit/`, chạy CI, so Gerber và file khoan.
  - [ ] 20/02. Xem DFM và góc xoay U8 trên trang JLCPCB, bạn đặt hàng.

### Cách kiểm tra

- [ ] **KIEM-2. Phép kiểm DRC đang tắt.** Bề rộng dây theo từng net nay do `tests/check_devkit.py` kiểm (DR-06), và DR-04 chặn việc tắt thêm phép kiểm DRC. Còn 9 phép DRC đang tắt, chưa xét từng phép có nên bật lại không, trước hết là luật courtyard. **Thử 31/12/2026** trên bản sao với mức luật mặc định của KiCad: bật lại luật courtyard sẽ báo 2 lỗi, U7 sát FB1 và J3 sát J4. Phải dời linh kiện hoặc chấp nhận có lý do; chưa sửa. MCP không có lệnh bật luật, phải bật trong Board Setup.
  - [ ] 12/01. Claude lập danh sách 9 phép, đề xuất bật hay giữ tắt.
  - [ ] 14/01. Bạn bật trong Board Setup, Claude sửa lỗi lộ ra.
- [ ] **KIEM-3. Phạm vi dùng Cuprio.** Board này nay ở bản 30, mạch giống bản 25 (có U8). Ghi chú dưới viết cho bản 8, chưa soát lại cho bản 25. [Cuprio bản 8](https://cuprio.dev/app/connect/ffdca114-6f15-44bf-8ae6-3356dfc95e7b) dùng để mô phỏng điện. Bản này còn FB1 cũ, pad nhiệt U7 cũ và chữ in trước khi sửa. Dùng file KiCad và Gerber trong `fab/devkit/` để kiểm gia công. Không dùng gói sản xuất của Cuprio bản 8.
- [ ] **KIEM-4. Phần Cuprio không mô phỏng được.** *Chờ có board.* Cuprio vẽ được lúc bật nguồn (`scope: startup`) nhưng không có phần U7 giới hạn dòng, và không giả lập firmware bản này; điện áp các đường nguồn tính như không tải, trừ khi đặt `load: full`. Khai `loads` và `watts` thì phần nhiệt, sụt áp dây và tải tăng đột ngột tính được. Vẫn phải đo trên board thật.
- [ ] **KIEM-5. Hai chỗ script chưa kiểm được.** *Cần bạn mua hoặc chốt.* Chập hai net chỉ dựa vào DRC; hình trong Gerber và file khoan chưa được `check_devkit.py` so với PCB. Chờ người dùng duyệt thành yêu cầu, xem "Đề xuất thêm" trong `yeu-cau-kiem-thu.md`. Đã so tay ngày 30/12/2026 (PCB lúc đó có SHA-256 `f933d056…`): 8 lớp Gerber khớp, 297/297 lỗ khớp vị trí và đường kính ([bước 5.4](../kiem-thu/2026-12-30-mach-p4-nano.html#gate56)). Sau đó đổi FB1 làm mã SHA-256 của PCB khác đi. So lần xuất 31/12/2026 với lần ngay trước đó thì Gerber và file khoan chỉ khác ngày giờ. Sửa mạch thì phải so lại. Từ 31/12/2026 `tests/electrical.py` tự tìm hai net chạm nhau trên cùng lớp: 72 net, không có cặp nào. Phần so hình Gerber vẫn chưa làm.
  - [ ] 10/01. Bạn duyệt yêu cầu.
  - [ ] 14/01. Viết script so Gerber, file khoan với PCB, đưa vào `ci/run.py`.
- [ ] **KIEM-6. Soát cuối.** *Chờ việc trước xong.* Ghi kết quả, kích thước hộp mới và phần chưa thử vào `report.md` và đặc tả; soát toàn bộ thay đổi; hỏi người dùng trước khi commit.
  - [ ] 26/04. Cập nhật `report.md` và đặc tả theo số đo.
  - [ ] 28/04. Chạy toàn bộ CI, soát thay đổi, hỏi bạn trước khi commit.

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
  - [ ] 27/01. Vẽ khung theo số đo `MUA-6`.
  - [ ] 29/01. In thử, cắm xuôi và ngược.
- [ ] **VO-7. Chỗ gắn camera.** *Chờ hàng về để đo.* Đã vẽ: bo xoay 90° cho ảnh dọc, cổng cáp quay sang trái, 4 trụ vít M2, lỗ ống kính 9,2 mm. Vị trí lỗ vít (12,5 × 21 mm), tâm ống kính (cách mép cổng cáp 14,5 mm) và chiều cao ống kính (5,9 mm) là số giả định của bo OV5647 thông dụng. In `thu-camera.stl` (36 × 36 mm) thử với camera thật trước khi in nắp; sai thì sửa nhóm hằng số `CAM_`.
  - [ ] 23/01. Sửa nhóm hằng số `CAM_` theo số đo.
  - [ ] 26/01. In `thu-camera.stl`, lắp camera thật.

- [ ] **VO-12. In và lắp hộp.** *Chờ việc trước xong.* Chỉ in sau khi có số đo `MUA-5`, `MUA-6` và khung `VO-6`, chỗ camera `VO-7` đã thử vừa.
  - [ ] 22/03. Sửa kích thước theo board và hàng thật, chạy lại kiểm va chạm.
  - [ ] 25/03. In đế, nắp, tấm gá.
  - [ ] 28/03. Lắp đủ, mở đóng nắp 20 lần, xem hình và cảm ứng.
- [ ] **VO-13. Vẽ và in hộp trong nhà.** *Chờ hàng về để đo.* Hiện chỉ có bản phác 200 × 182 × 38 mm trên trang 3D (`web/product-3d/src/indoor-box.js`), chưa có file STL và chưa kiểm va chạm. Chỉ vẽ sau khi đo bo relay và hai module (`NHA-8`), nút, máng, cút nối, vỏ cầu chì (`MUA-10`, `MUA-11`).
  - [ ] 22/03. Vẽ đế và hai nắp theo số đo, kiểm va chạm, xuất STL. Chốt chiều sâu: PCB chuyển đổi chỉ cách linh kiện cao nhất của bo relay khoảng 1 mm.
  - [ ] 25/03. In đế và hai nắp.
  - [ ] 28/03. Lắp đủ đồ, đóng mở nắp, cắm rút các cáp. **Đạt khi:** không vật nào chạm nhau, nắp đóng không đè dây, nút nhấn nhả không kẹt.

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
  - [ ] 05/01. Dựng dự án, build rỗng cho `esp32p4`.
  - [ ] 06/01. Ghi bản ESP-IDF và cấu hình flash, PSRAM.
- [ ] **FW-2. Khai chân trong `main/board.h`.** Mọi GPIO theo bảng chân. Thêm phép kiểm vào `tests/test_checkers.py`: số trong `board.h` phải trùng `pinmap.md`. Lúc khởi động: GPIO54 thấp để tắt Wi-Fi, `RS485_DE` (GPIO53) thấp để không phát lên cáp.
  - [ ] 07/01. Viết phép so `board.h` với `pinmap.md`, thấy báo lỗi trước.
  - [ ] 08/01. Viết `board.h` và mức chân lúc khởi động.
- [ ] **FW-3. Phần lõi thử được trên máy tính.** Viết test trước:
  - [ ] 09/01. Test rồi viết `tamper_classify`.
  - [ ] 12/01. Test rồi viết `pin_entry`.
  - `tamper_classify(int mv)`: ngưỡng 720, 1000, 1400 mV, cần 3 lần đọc giống nhau để chống dội tiếp điểm. Đọc GPIO20 bằng ATTEN2.
  - `pin_entry`: 6 chữ số, xoá được, tự xoá khi hết giờ. Hộp ngoài không tự xét PIN đúng hay sai; board trong nhà giữ quyền đó.
- [ ] **FW-4. Trình điều khiển màn, cảm ứng, tamper, RS-485.** *Chờ việc trước xong.* Màn ST7796S (MSP4031, tấm nền TN nên dùng chuỗi khởi tạo của hãng) qua SPI bắt đầu 20 MHz (`esp_lcd_st7796`), cảm ứng FT6336U ở địa chỉ 0x38, đèn nền GPIO5 mức cao là sáng, tamper qua ADC ATTEN2, RS-485 bán song công với DE tự động.
  - [ ] 21/01. Màn hiện hình ở 20 MHz.
  - [ ] 22/01. Cảm ứng đúng toạ độ.
  - [ ] 23/01. Tamper qua ADC.
  - [ ] 25/01. RS-485 gửi nhận với module.
- [ ] **FW-5. Chạy camera OV5647.** *Chờ việc trước xong.* Dùng `esp_video` 2.6 và `esp_cam_sensor` 2.7, chế độ 800 × 640, RAW8, 50 hình/giây. Xoay ảnh theo chiều gắn trong hộp.
  - [ ] 26/01. Ra hình 800 × 640.
  - [ ] 27/01. Xoay ảnh, đo số hình mỗi giây.
- [ ] **FW-6. Phát hiện và nhận diện mặt.** *Chờ việc trước xong.* Dùng model P4, nối với lõi của `kit-console`. Trỏ đường dẫn tới `~/IoT`, **không chép mã sang repo này vì repo công khai**.
  - [ ] 29/01. Chạy phát hiện mặt trên kit.
  - [ ] 31/01. Nhận diện, đo thời gian và ngưỡng.
- [ ] **FW-7. Chống ảnh giả, lớp 1: quay đầu ngẫu nhiên.** Viết test trước, phần chọn yêu cầu và xét kết quả phải chạy được trên máy tính. Dùng `face_pose` của `kit-console`.
  - [ ] 13/01. Test chuỗi yêu cầu: sai hướng, quá hạn, mất mặt, đổi người.
  - [ ] 15/01. Viết phần chọn yêu cầu và xét kết quả.
  - Màn hình đưa ra chuỗi yêu cầu ngẫu nhiên (trái, phải, nhìn thẳng), mỗi yêu cầu có hạn vài giây. Sai hướng, quá hạn hoặc mất mặt thì làm lại từ đầu với chuỗi mới.
  - Kiểm vẫn là cùng một người suốt chuỗi, để không đổi ảnh giữa chừng được. Đạt lớp 1 vẫn phải nhập PIN.
- [ ] **FW-8. Chống ảnh giả, lớp 2: mô hình AI.** *Cần bạn mua hoặc chốt.* **Thử nghiệm, không chặn các bước sau.** Mô hình [Silent-Face-Anti-Spoofing](https://github.com/minivision-ai/Silent-Face-Anti-Spoofing) (Apache 2.0, ảnh vào 80 × 80, khoảng 0,43 triệu tham số). Chuyển sang ONNX rồi ESP-DL bằng `esp-ppq`. Chưa ai thử trên P4 trong dự án này.
  - [ ] 28/03. Chuyển mô hình sang ESP-DL.
  - [ ] 04/04. Đo thời gian và độ chính xác trên kit.
  - [ ] 08/04. Bạn chốt bật hay tắt.
  - Đo thời gian chạy và độ chính xác trước và sau khi lượng tử hoá. Tác giả ghi kết quả đổi theo camera và ánh sáng, nên có thể phải huấn luyện thêm bằng ảnh từ OV5647.
  - Không kịp hoặc không đạt thì tắt lớp này, giữ lớp 1 và PIN.
- [ ] **FW-9. Giao diện trên màn hình.** *Chờ việc trước xong.* Xem trước camera, trạng thái khuôn mặt, bàn phím PIN, cảnh báo tamper.
  - [ ] 18/02. Bản mẫu các màn hình, bạn duyệt.
  - [ ] 23/02. Viết trên kit.
  - [ ] 25/02. Thử bấm 4 góc và giữa, nhìn nghiêng.
- [ ] **FW-10. Build sạch, chạy hết test trên máy.** *Chờ việc trước xong.* Viết danh sách thử khi có kit: từng chân, màn, cảm ứng, camera, tốc độ nhận diện, dòng điện. Khi có kit, thử giả mạo: ảnh in, ảnh trên điện thoại, video trên điện thoại, người thật, mỗi loại 20 lần. Ghi tỉ lệ lọt và tỉ lệ từ chối nhầm.
  - [ ] 06/04. Build sạch, chạy hết test.
  - [ ] 08/04. Danh sách thử trên kit.
  - [ ] 10/04. Thử giả mạo bốn loại, mỗi loại 20 lần.

**Đạt khi:** `idf.py build` thành công cho `esp32p4`, test trên máy đạt hết. Giao thức mã hoá và đăng ký từ laptop nằm ở `NHA-2`, `NHA-6`. Không dùng ToF hay module nhận diện rời (người dùng chốt 30/12/2026).

## 7. Board trong nhà

- [ ] **NHA-1. Lắp phần trong nhà bằng bo Relay-6CH.** *Chờ hàng về để đo.* Mua theo `MUA-10`, chân theo [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#chân-trên-bo-relay-6ch). Khoá dùng relay CH1 (GPIO1). Firmware gồm relay khoá, xét PIN và khoá sau 5 lần sai, nhận lệnh qua RS-485.
  - [ ] 19/02. Đấu bo trên bàn, chưa nối khoá.
  - [ ] 22/02. Firmware relay, tự ngắt sau 5 giây, watchdog.
  - [ ] 24/02. Bật nguồn, RESET, nạp, mỗi việc 10 lần.
  - [ ] 24/02. Sửa lại hình 3D theo số đo thật và phương án chốt ở `NHA-8`. Hình hiện là bản phác PCB chuyển đổi.
  - **Đạt khi:** bật nguồn, nhấn RESET và nạp firmware, mỗi việc 10 lần, relay không đóng lần nào. Thử khi chưa nối khoá.
- [ ] **NHA-2. Giao thức mã hoá với hộp ngoài.** Theo mục [Giao thức](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#giao-thức) của đặc tả. Đăng ký từ laptop tách sang `NHA-6`.
  - [ ] 28/01. Test trên máy tính: phát lại, sửa 1 bit, sai khoá, trễ quá 100 ms, trùng mã.
  - [ ] 20/02. Viết khung, mã hoá và ghép cặp.
  - [ ] 27/02. Chạy giữa hai kit, xét PIN ở phía trong.
- [ ] **NHA-3. Kiểm mức RS-485 lúc rảnh ở bo trong nhà.** *Chờ việc trước xong.* Mức thấp. Bo Relay-6CH có sẵn trở phân cực 4,7 kΩ. Để hở cầu nối 120 Ω thì lúc rảnh còn khoảng 1,9 V (tính theo sơ đồ, chưa đo), ngưỡng là 0,200 V. Cắm cầu nối đó vào thì chỉ còn khoảng 0,06 V, không đủ. Đo trên hàng thật. Bo tự chuyển chiều phát, nên hộp ngoài phải đợi ít nhất 200 µs rồi mới trả lời.

- [ ] **NHA-4. Nhật ký và trang giám sát.** Theo mục [Giám sát và nhật ký](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#giám-sát-và-nhật-ký).
  - [ ] 06/03. Test trên máy tính: ghi, đầy bộ nhớ, mất điện giữa chừng.
  - [ ] 14/03. Ghi nhật ký trên kit, giờ từ DS3231, cảm biến cửa.
  - [ ] 21/03. Trang giám sát qua W5500, có đăng nhập, không có lệnh mở cửa.
  - **Dây SPI dài quá mức.** Đặc tả cho tối đa 10 cm. Theo hình 3D, dây dài khoảng 12–15 cm (trước khi có máng là 11–14 cm). PCB chuyển đổi bỏ hẳn dây này (`NHA-8`). Nếu dùng dự phòng thì phải dời W5500 lại gần bo relay cho vừa cáp 10 cm; không dời được thì chạy SPI chậm rồi thử trên hàng thật.
- [ ] **NHA-5. Khoá và bộ lưu điện.** *Chờ việc trước xong.* Chỉ nối khoá sau khi `NHA-1` đạt. Chọn bộ lưu điện theo dòng đo được.
  - [ ] 13/03. Nối khoá với diode và cầu chì, mở 20 lần, đo nhiệt cuộn dây.
  - [ ] 14/03. Rút hết nguồn, mở bằng chìa và cần gạt, 20 lần mỗi kiểu.
  - [ ] 16/03. Nối bộ lưu điện, rút điện 20 lần.
- [ ] **NHA-6. Đăng ký người dùng từ laptop.** Tách từ `NHA-2` ngày 01/01/2027. Theo mục [Đăng ký người dùng](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#đăng-ký-người-dùng), mã ở `web/console/`.
  - [ ] 28/02. Test phiên đăng ký: thiếu góc, hai mặt, trùng người, hết giờ, mất mảnh.
  - [ ] 09/03. Trang đăng ký bằng webcam, gửi ảnh qua RS-485.
  - [ ] 14/03. Nút xác nhận, xoá người, kiểm laptop không giữ ảnh và PIN.
- [ ] **NHA-8. PCB chuyển đổi có đầu JST cho bo Relay-6CH.** *Chờ hàng về để đo.* Claude vẽ bằng KiCad, bạn duyệt và đặt. Bo 2 lớp: hàng chân cắm lên bo relay, đế cho W5500 và DS3231, bốn đầu JST XH 2 chân cho cảm biến cửa, nút, LED, báo mất điện. Chân giữ theo [đặc tả](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#chân-trên-bo-relay-6ch).
  - [ ] 17/02. Đo bo relay, W5500, DS3231 thật: hàng chân đực hay cái, lỗ ốc, chiều cao trong hộp sâu 38 mm, hướng cổng RJ45.
  - [ ] 19/02. Vẽ xong, ERC và DRC 0 lỗi, so netlist với bảng chân.
  - [ ] 20/02. Quyết định: đạt thì đặt cùng board ngoài, chưa đạt thì mua đồ dự phòng ở mục 3.
  - [ ] 16/03. Hàn đầu cắm, đo thông mạch, lắp thay dây thử.
  - **Bản phác trên hình 3D:** hai module bắt vít vào đáy hộp, PCB nằm trên và cắm xuống cả bo relay lẫn hai module, nên không phải tăng chiều sâu hộp. Cỡ khoảng 133 × 44 mm, dài hơn 100 mm nên hỏi lại giá xưởng. Mặt dưới PCB cách linh kiện cao nhất của bo relay khoảng 1 mm theo ảnh của hãng, phải đo thật. Cần hàng chân dài để cắm xuống bo.
  - **Trong lúc chờ:** thử trên bàn bằng dây dupont, `NHA-1` không phải đợi PCB này.
  - **Dây 12 V, khoá và RS-485** vẫn vào cọc vít của bo relay, không qua PCB này.
  - **Nếu dùng dự phòng:** chân W5500 nằm rải ở hai hàng, nên phải đổi GPIO cho liền nhau trước khi đặt cáp. Chân đồng hồ không đổi, hai phương án đều dùng GPIO4, 5.

## 8. Khi có board

### Lần cấp điện đầu tiên

Chưa làm được ngày 30/12, chờ có board và kit thật. Mục đích: phát hiện cáp sai hoặc ngược trước khi 5 V chạm tới chip.

- [ ] **DIEN-1. Cấp 12 V khi chưa nối kit.** *Chờ có board.* Cấp 12 V bằng nguồn chỉnh được, giới hạn khoảng 0,2 A. Đo `KIT_5V` ở J10 chân 2, 4 và J12 chân 1: khoảng 4,5–5 V.
- [ ] **DIEN-2. Đo thông mạch hai sợi cáp.** *Chờ có board.* Tắt nguồn trước. Cần đúng: chân 1 với 1, 26 với 26; 5 V không thông với GND.
- [ ] **DIEN-3. Đo điện ở đầu cáp phía kit.** *Chờ có board.* Cắm cáp vào PCB, **chưa cắm vào kit**. Bật nguồn, đo ở đầu cáp phía kit: 5 V chỉ có ở lỗ 2, 4 của cáp P1 và lỗ 1 của cáp P2.
- [ ] **DIEN-4. Nối kit, nâng dần giới hạn dòng.** *Chờ có board.* Tắt nguồn, cắm vào kit qua khung chống ngược. Bật lại, nâng dần giới hạn dòng, theo dõi dòng và nhiệt. Đo 5 V ở chân kit khi tải nặng.
  - [ ] 13/03. Nâng dần giới hạn dòng, ghi dòng và nhiệt.
  - [ ] 13/03. Đo 5 V tại chân kit khi tải nặng.
- [ ] **DIEN-5. Kiểm phích J4.** *Chờ có board.* Đo dây ở phích J4 đúng thứ tự 12V, GND, A, B; thử phích có xoay ngược được không. Về sau chỉ rút cắm cả phích, và chỉ tháo cáp dẹt ở phía PCB.

### Sau khi lên điện

- [ ] **DIEN-6. Đo `RS485_TX` tại U6.4 khi dùng cáp thật.** *Chờ có board.* Mức thấp. Mục UART của [hướng dẫn P4](../ky-thuat/quy-tac-espressif.md#uart-spi-và-usb) khuyên dùng UART1–4 và không yêu cầu trở nối tiếp TX. Chỉ cân nhắc thêm trở nếu có rung hoặc nhiễu.
- [ ] **DIEN-7. Xem sóng SPI của màn.** *Chờ có board.* Mức thấp. [SPI-01 của P4](../ky-thuat/quy-tac-espressif.md#uart-spi-và-usb) khuyến nghị lọc xung sát nguồn phát. `LCD_SCL` có R19 33 Ω nhưng chưa có tụ xuống GND. R19 nằm trên PCB, cách chip bằng cả đoạn cáp dẹt. Chạy 20 MHz trước, xem sóng rồi mới tăng.
- [ ] **DIEN-8. Thử công tắc tamper thật.** *Chờ hàng về để đo.* Mạch nay cho ít nhất 1,85 mA qua mỗi công tắc (trước là 0,08 mA). D2F-01L cần 1 mA ở 5 V (datasheet tr. 2); mức khoảng 1,56 mA ở 3,2 V là suy từ đồ thị tr. 5, Omron không vẽ vùng dưới 5 V.
- [ ] **DIEN-9. Đo lúc bộ lưu điện 12 V chuyển nguồn.** *Chờ có board.* Để biết có cần chip giám sát nguồn không.
- [ ] **DIEN-10. Đo nhiệt và sụt áp khi đóng hộp.** *Chờ có board.* Nhiệt U3, U5, sụt áp, và 5 V tại chân kit.
- [ ] **DIEN-11. Hộp chưa thử chống nước.** *Chờ có board.* Hộp có khe gió.

### Thử cả hệ thống

- [ ] **DIEN-12. Thử cả hệ thống.** *Chờ việc trước xong.* Chạy bảng [Kiểm thử](../specs/2026-12-27-tach-relay-vao-trong-nha-design.md#kiểm-thử) của đặc tả, trừ các dòng ghi "bản lắp thật". Ghi số đo từng bài, kể cả bài không đạt.
  - [ ] 14/04. Relay không đóng qua 50 lần bật nguồn và 50 lần reset.
  - [ ] 16/04. Tamper, khoá PIN, mất điện, chìa và cần gạt.
  - [ ] 18/04. Chạy 24 giờ với cáp 1 m.
  - [ ] 20/04. Nhiệt: đóng nắp 8 giờ. Màn chỉ chịu 50 °C (`MUA-9`), chốt nhiệt độ thử trước khi chạy.
  - [ ] 23/04. Nhận diện: 5 người đã đăng ký và 5 người lạ, mỗi người 20 lần.
  - [ ] 25/04. Sửa lỗi và thử lại bài không đạt.

### Cắm điện cho demo

- Chỉ demo hộp ngoài: adapter 12 V một chiều, 2 A, dương ở giữa, cầu chì 1 A trên dây dương, vào J4 chân 1 (+) và 2 (−). Demo cả bộ trong nhà và khoá: 12 V 3 A, cắm vào bộ trong nhà.
- Không dùng adapter AC, 15 V trở lên hoặc sạc laptop: D4 dẫn từ 16,7 V.
- Cấp 12 V trước, cắm USB sau; cất thì rút USB trước (`MACH-2`).
- Lần đầu cấp điện: làm đủ `DIEN-1` đến `DIEN-5` trong [mục 8](#lần-cấp-điện-đầu-tiên).

## 9. Báo cáo

Mỗi chặng một báo cáo ở `docs/bao-cao/chang-<số>.html`. Claude soạn nháp từ số đo, log và nhật ký; bạn bổ sung ảnh, sửa và duyệt. Báo cáo chỉ ghi kết quả có bằng chứng, việc chưa xong ghi là chưa xong. Các báo cáo này ghép lại thành báo cáo tổng, nên không phải viết từ đầu vào tháng 5.

Mỗi báo cáo gồm: mục tiêu chặng, việc đã làm, kết quả và số đo, lỗi gặp và cách xử lý, phần chưa xong, việc chặng sau.

- [ ] **BC-1. Báo cáo chặng 1.** *Chờ việc trước xong.* Đề tài, yêu cầu, kiến trúc hai hộp, mạch ngoài, phần lõi firmware.
  - [ ] 10/01. Bạn lấy mẫu báo cáo và lịch nộp của trường.
  - [ ] 16/01. Claude soạn nháp.
  - [ ] 17/01. Bạn duyệt.
- [ ] **BC-2. Báo cáo chặng 2.** *Chờ việc trước xong.* Số đo hàng thật, dòng của kit, tốc độ camera và nhận diện.
  - [ ] 02/02. Gom ảnh và số đo, soạn nháp.
  - [ ] 03/02. Bạn duyệt.
- [ ] **BC-3. Báo cáo chặng 3.** *Chờ việc trước xong.* Lý do chốt nguồn, hồ sơ đặt board, phần trong nhà, giao thức mã hoá, giao diện.
  - [ ] 27/02. Soạn nháp.
  - [ ] 28/02. Bạn duyệt.
- [ ] **BC-4. Báo cáo chặng 4.** *Chờ việc trước xong.* So số đo trên board với mô phỏng, khoá và bộ lưu điện, đăng ký, nhật ký, quyết định có đặt lại board không.
  - [ ] 20/03. Soạn nháp, đề xuất có sửa mạch và đặt lại board không.
  - [ ] 21/03. Bạn duyệt và chốt việc đặt lại.
- [ ] **BC-5. Báo cáo chặng 5.** *Chờ việc trước xong.* Vỏ hộp, ghép hệ thống, số đo khi đóng hộp, kết quả chống ảnh giả.
  - [ ] 10/04. Soạn nháp.
  - [ ] 11/04. Bạn duyệt.
- [ ] **BC-6. Báo cáo chặng 6.** *Chờ việc trước xong.* Bảng kết quả từng bài thử, tỉ lệ nhận đúng và nhận nhầm, giới hạn còn lại.
  - [ ] 27/04. Soạn nháp.
  - [ ] 29/04. Bạn duyệt.
- [ ] **BC-7. Báo cáo tổng.** *Chờ việc trước xong.* Ghép sáu báo cáo chặng theo mẫu của trường. Chưa có mẫu, xem `BC-1`.
  - [ ] 03/05. Ghép nháp đầy đủ, thống nhất số liệu và hình.
  - [ ] 06/05. Bạn đọc, gửi giảng viên hướng dẫn góp ý.
  - [ ] 09/05. Sửa theo góp ý, chốt bản nộp.
- [ ] **BC-8. Slide và tập demo.** *Chờ việc trước xong.*
  - [ ] 10/05. Slide và kịch bản demo.
  - [ ] 12/05. Quay video dự phòng khi demo trực tiếp hỏng.
  - [ ] 13/05. Demo trọn ba lần liền, đúng mục "Cắm điện cho demo".

## 10. Rủi ro khác

- **Cáp dẹt cắm ngược hoặc đổi P1 với P2:** 5 V chạm GND, `LDO_VO4` hoặc vào thẳng GPIO32, có thể hỏng chip. Đầu trên PCB có rãnh chống ngược, đầu trên kit thì không. F1, F2 không bảo vệ chỗ này. Đo thông mạch trước khi cấp điện.
- **5 V tại kit sát ngưỡng.** IC nguồn 3,3 V của kit cần ít nhất 4,5 V (MP1658 tr. 3), ngưỡng bật tối đa 4,35 V (tr. 4). U8 đã giảm sụt áp, nhưng ca xấu nhất mô phỏng vẫn còn 4,43 V (`MACH-3`). Đo ngay tại chân 5 V của kit khi tải tăng.
- **Dòng của kit chưa biết.** Espressif yêu cầu nguồn 3,3 V ít nhất 380 mA cho riêng chip và bộ nhớ, chưa gồm ESP32-C6, mạng dây và camera.
- **Đầu cáp IDC sẽ vướng giắc loa ở P1.** Theo file STEP, giắc loa chỉ cách hàng chân 0,7 mm và cao 4,7 mm, trong khi đầu IDC dài hơn hàng chân khoảng 2,3 mm mỗi bên (ước tính). Cách xử lý: cắm thêm rào nối cao 2×13 để nâng đầu cáp, hoặc dùng đầu DuPont 2×13. Hộp đã chừa thêm chiều sâu cho cách đầu. PCB không phải sửa.
- **SPI của màn đi qua cáp dẹt.** Bắt đầu 20 MHz, cáp ngắn, rồi tăng dần.
- **Hộp mới chỉ kiểm trên máy tính.** Đầu cáp IDC, bo camera, phích J4, vỏ cầu chì và đế âm chưa đo trên hàng thật (`VO-7`, `MUA-3`, `MUA-5`).
- **Firmware chưa chạy trên kit.** Build được không chứng minh màn, camera hay nhận diện chạy đúng. Chưa biết bản chip trên kit.

## 11. Đã xong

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

## 12. Nhật ký

### 01/01/2027

- **Thêm:** việc vẽ và in hộp trong nhà (`VO-13`), người dùng duyệt. Trước đó kế hoạch chỉ có việc in hộp ngoài. Hạn 28/03, cùng đợt in với `VO-12`.
- **Thêm:** rê chuột lên một dây ở trang 3D thì hiện dây gì, nối từ đâu tới đâu, để làm gì, người dùng yêu cầu. Chú thích tới từng sợi, kể cả từng sợi của cáp dẹt J10, J12, J3 (tra từ netlist KiCad). Lời ghi ở `web/product-3d/src/wires.js`. Đã đăng lên web ở phiên bản 25.
- **Đổi:** đi lại dây 12 V trong hộp trong nhà cho gọn, người dùng duyệt (`NHA-1`). Cút GND quay miệng xuống phía cáp; cút +12 V xếp lỗ theo thứ tự cầu chì 3 A, relay, bo, cầu chì 1 A. Dây từ relay ra khoá đi dọc mép trái, không qua máng. Máng còn 6 sợi thay vì 10. Cáp KHOÁ và NGUỒN đổi chỗ cho nhau, cả trên tường. Còn một chỗ cắt nhau: dây GND của khoá luồn sát đáy, dưới cáp NGUỒN. Cụm cút và cầu chì dịch phải 4 mm; phải đo cút và vỏ cầu chì thật rồi mới chốt vỏ hộp. Cỡ hộp và mạch điện không đổi. Đã đăng lên web ở phiên bản 24.
- **Thêm:** nút "Tên dây" ở trang 3D, người dùng yêu cầu chú thích các dây. Bật lên thì nhãn linh kiện đổi thành nhãn dây có chấm màu và vạch nối vào đúng sợi, ở ba chỗ: mặt sau cửa (5 dây), hộp ngoài mở nắp (6), hộp trong nhà (11). Đã đăng lên web ở phiên bản 24.
- **Đổi:** máng răng lược trong hộp trong nhà đặt nằm ngang dưới bo relay cho dây 12 V, người dùng duyệt. Chốt loại 25 × 25 mm vì chưa thấy nơi bán loại rộng 15 mm; cắt 88 mm thay vì 96 mm. Cụm cút và cầu chì lùi xuống 18 mm, hộp cao từ 164 lên 182 mm. Thanh vách dời xuống dưới máng vì chỗ cũ chặn nắp máng. Ba đoạn máng nhỏ đổi thành kẹp dây. Hình 3D vẽ nắp máng trong suốt, có chú thích riêng. Đã đăng lên web, phiên bản 23.
- **Thêm:** bảng dây và đầu cos loại công nghiệp vào danh sách mua (`MUA-10`, `MUA-11`), người dùng yêu cầu. Cáp qua tường chọn loại DeviceNet mảnh vì có sẵn đôi nguồn 22 AWG và đôi tín hiệu xoắn, khớp bảng chân J4.
- **Đổi:** nút và đèn ở hộp trong nhà (`MUA-11`) từ miếng bo đục lỗ tự hàn sang một nút 16 mm có đèn bên trong, người dùng chốt. Lý do: mua sẵn được, bỏ được miếng bo; vẫn dùng GPIO16, GPIO7 và hai đầu JST cũ. Đã sửa hình 3D và đặc tả. Cỡ vẽ theo Adafruit 1440, chưa đo hàng thật. Đã đăng lên web ở phiên bản 23.
- **Bỏ:** dọn phần đã cũ, người dùng yêu cầu: trang mười món `web/indoor-kit/`, 17 ảnh web không dùng, datasheet của MSP3526, SS34, SSL34, GZ2012D101TF, bản mẫu giao diện kế hoạch và file tạm của công cụ. Chuyển vào Thùng rác, thư mục `esp32s3-door-cu-20270101`. Sửa `AGENTS.md`, mục datasheet và báo cáo cho khớp mạch hiện tại. Bỏ thêm ba trang 3D ghép nối ngày 30/12 trong `docs/specs/` và file tính nháp nguồn trong `build/`; giữ lại [so sánh phương án nguồn](../kiem-thu/2027-01-01-so-sanh-nguon-d3-u8.md).
- **Đổi:** chú thích trang 3D ghi rõ món có sẵn trên bo Waveshare (sáu relay, cọc vít, RS-485, còi) và món làm thêm (PCB chuyển đổi, W5500, DS3231, nút và đèn), người dùng yêu cầu. Sửa "nút mở cửa" thành "nút xác nhận" cho khớp đặc tả: nút này không mở cửa. Đã đăng lên web, phiên bản 22, gồm cả hình PCB chuyển đổi và đầu JST.
- **Đổi:** hộp trong nhà bỏ dây dupont rời, người dùng yêu cầu. Lúc đầu chọn cáp bấm sẵn, sau đó người dùng tạm chốt PCB chuyển đổi có đầu JST (`NHA-8`), cáp bấm sẵn thành dự phòng. Lý do: đầu cắm có khoá, bỏ được dây SPI dài tới W5500. Chưa tìm thấy bo làm sẵn nào lắp được. Đồng hồ dùng GPIO4, 5, cảm biến cửa sang GPIO8, báo mất điện sang GPIO9; đã sửa đặc tả.
- **Đổi:** hình 3D hộp trong nhà vẽ PCB chuyển đổi, bốn đầu JST và cáp bọc lưới có kẹp, thay cáp dẹt và máng răng lược giữa bo và hai module, người dùng yêu cầu. Hai module dời 16 mm về phía bo relay. Đã đăng lên web ở phiên bản 22. Máng răng lược giữ lại cho dây 12 V, xem dòng cùng ngày ở trên.
- **Đổi:** phần trong nhà dùng bo làm sẵn Waveshare ESP32-S3-Relay-6CH thay kit, relay, hạ áp và RS-485 rời, người dùng chốt. Đã đối chiếu sơ đồ mạch của hãng, chưa thử bo thật. Đổi theo: `MUA-10`, `NHA-1`, `NHA-3`, bảng chân trong đặc tả.
- **Bỏ:** board đấu dây trong nhà (việc thứ bảy của phần `NHA`, không dùng lại số này), vì bo relay đã có cọc vít, chống ngược cực và trở phân cực. Cầu chì và cút nối đi rời.
- **Đổi:** trang 3D vẽ lại hộp trong nhà theo bo mới, cỡ 190 × 164 × 38 mm. Đã đăng lên web, phiên bản 15. Sau đó đi lại dây mặt sau trên hình 3D (phiên bản 16): dây trên tường nằm trong nẹp trắng, dây cảm biến cửa ra cạnh trên hộp, trong hộp dùng cáp dẹt và máng có nắp. Phiên bản 17: dây tín hiệu trong hộp tô màu theo nhóm, 3,3 V màu hồng để không nhầm với 12 V màu đỏ. Phiên bản 18: thêm nắp che mỏng cho bo Relay-6CH và nút bỏ nắp bo; nắp này là bản phác, chưa có chỗ gài. Phiên bản 19: nắp vẽ lại theo vỏ đen của Waveshare, bắt vào bốn lỗ ốc của bo, thấp hơn vỏ thật cho vừa hộp. Phiên bản 20: sửa phía cắm dây của bo theo ảnh hãng, tách các bó dây, bấm vào một bó thì các dây khác mờ đi. Trang mười món ở `web/indoor-kit/` thành bản cũ.
- **Đổi:** hình 3D hộp trong nhà thêm máng răng lược có nắp, rộng 15 mm, giữa bo relay và hai module; dây tín hiệu gom thành cáp dẹt, người dùng yêu cầu vẽ thử. Hộp rộng từ 190 lên 200 mm. Đã đăng lên web, phiên bản 21. Lộ ra dây SPI tới W5500 dài quá mức 10 cm (`NHA-4`).
- **Thêm:** chốt dùng máng mua rời lắp vào hộp, không in liền vỏ, người dùng chọn. Thêm máng vào `MUA-10`.
- **Thêm:** danh sách mua kèm hình ở mục 3, chia ba đợt, người dùng yêu cầu. Bổ sung món chưa có trong việc nào: cáp dẹt của màn (`MUA-4`), cáp bốn lõi, phích J4, công tắc tamper (`MUA-10`).
- **Đổi:** phần cứng và phần mềm làm song song, người dùng yêu cầu. Giao thức, giao diện, đăng ký và nhật ký làm sớm hơn trên hai kit, không chờ board (`NHA-2`, `FW-9`, `NHA-6`, `NHA-4`). Mua đợt hai và nối khoá cũng sớm hơn (`MUA-11`, `NHA-5`).
- **Thêm:** sản phẩm, tiêu chí thành công và cách xử lý khi không đạt cho từng chặng; bảy mốc ghép.
- **Đổi:** trang HTML thay bản đồ tuyến bằng đồ thị theo thời gian, vì bản đồ không cho thấy hai phần chạy cùng lúc.
- **Thêm:** trang 3D xoay được cho mười món của `MUA-10`, ở `web/indoor-kit/`, người dùng yêu cầu. Xếp trong hộp 156 × 164 × 38 mm, dây 12 V đi trong máng răng lược, theo yêu cầu cho gọn, dễ bảo trì. Chưa đưa lên web. Đã bỏ cùng ngày, xem dòng dọn dẹp.
- **Đổi:** chia kế hoạch thành bảy chặng có hạn, xong trước 15/05/2027, người dùng yêu cầu. Mục 1 thành lịch theo chặng, việc lớn có việc con kèm ngày.
- **Thêm:** báo cáo từng chặng và báo cáo tổng (`BC-1` đến `BC-8`), người dùng yêu cầu. Các mục sau đánh số lùi một.
- **Thêm:** việc còn thiếu để đủ bản đồ án: đặt board (`MACH-14`), in hộp (`VO-12`), nhật ký và trang giám sát (`NHA-4`), khoá và bộ lưu điện (`NHA-5`), thử cả hệ thống (`DIEN-12`). Tách khoá, bộ lưu điện và module đợt hai khỏi `MUA-10` thành `MUA-11`. Tách đăng ký từ laptop khỏi `NHA-2` thành `NHA-6`.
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
