# 25 quy tắc Espressif, áp cho board dùng kit ESP32-P4-NANO (nháp, chờ duyệt)

Soạn ngày 28/12/2026 từ tài liệu của ESP32-S3. Ngày 30/12/2026 đánh giá lại theo mạch dùng kit ESP32-P4-NANO. Chưa quy tắc nào được dùng để chặn.

**Chưa đối chiếu với bản hướng dẫn phần cứng của ESP32-P4.** Quy tắc chung (nguồn, reset, trở nối tiếp, tụ lọc) vẫn dùng được để soát. Quy tắc gắn với chân hoặc ngưỡng riêng của ESP32-S3 ghi là "Không áp dụng".

Nguồn: **HDG** = [ESP32-S3 Hardware Design Guidelines, bản 14/12/2026](../datasheets/esp32/ESP32-S3_hardware-design-guidelines_2026-12-14.pdf); **WROOM** = [datasheet ESP32-S3-WROOM-1 v1.8](../datasheets/esp32/ESP32-S3-WROOM-1.pdf). Số trang là trang của file PDF. Bằng chứng về kit lấy từ [sơ đồ ESP32-P4-NANO](../datasheets/esp32/ESP32-P4-NANO-schematic.pdf) và [datasheet ESP32-P4 v0.7](../datasheets/esp32/ESP32-P4_datasheet_v0.7.pdf).

Cột Mức do người soạn phân loại theo lời văn của tài liệu, cần bạn soát: **Bắt buộc** là sai thì có thể không chạy hoặc hỏng; **Khuyến nghị** là tài liệu ghi "recommended", "suggested" hoặc tương đương; **Có điều kiện** là chỉ áp dụng trong một số trường hợp.

Kết quả: không áp dụng 13, chưa kiểm 4, đạt 4, đạt một phần 2, cần quyết định 1, không đạt 1.

## Cần xử lý

1. **UART-02, RS-485.** Thêm một trở nối tiếp giữa J12 chân 11 và U6 chân 4. Tài liệu không cho trị số ở câu này.
2. **SPI-01, màn hình.** Trở R19 nằm trên PCB, cách chip bằng cả đoạn cáp dẹt, và chưa có chỗ hàn tụ xuống GND. Chạy 20 MHz trước, đo sóng rồi mới quyết định sửa.
3. **Tìm bản hướng dẫn phần cứng của ESP32-P4** và đối chiếu lại cả bảng.

## Nguồn

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| PWR-01 | Nguồn 3,3 V cấp cho chip phải ra được ít nhất 500 mA | Khuyến nghị | Agent | **Chưa kiểm** | Nguồn 3,3 V của chip do kit tự tạo (MP1658). Chưa đo khi camera, màn và nhận diện cùng chạy |
| PWR-02 | Đầu vào nguồn có diode chống xung và tụ từ 10 µF | Khuyến nghị | Script | **Đạt** | D4 trên 12V_IN, C3 10 µF ngay sau IC bảo vệ U7 |
| PWR-03 | Có tụ 0,1 µF sát các chân nguồn số của chip | Khuyến nghị | Script | **Không áp dụng** | Nằm trên kit |
| PWR-04 | Tín hiệu vào GPIO không vượt VDD + 0,3 V | Bắt buộc | Script | **Đạt** | Mọi trở kéo lên của GPIO trên PCB này nối +3V3 (GT-05). Chưa xét lúc chỉ cắm USB vào kit, xem A2 trong danh sách lỗi |

## Reset

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| EN-01 | Chân EN không được thả nổi | Bắt buộc | Script | **Không áp dụng** | Nằm trên kit. EN không ra J10 hay J12 |
| EN-02 | EN có mạch trễ RC, thường là 10 kΩ và 1 µF | Khuyến nghị | Script | **Không áp dụng** | Nằm trên kit: kéo lên 10 kΩ ∥ 10 kΩ, tụ 1 µF + 100 nF |
| EN-03 | Nguồn lên chậm, chập chờn hoặc bật tắt nhiều thì thêm chip giám sát nguồn, ngưỡng khoảng 3,0 V | Có điều kiện | Đo | **Cần quyết định** | Hệ thống có bộ lưu điện 12 V. Phải đo lúc chuyển nguồn mới biết có cần không |

## Khởi động

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| BOOT-01 | GPIO0, 3, 45, 46 phải đúng mức khi bật nguồn | Bắt buộc | Script | **Đạt** | Chân strapping của ESP32-P4 là GPIO34–38. GPIO36, 37, 38 có ở J10 và để trống; GPIO34, 35 không ra J10, J12 (BC-03) |
| BOOT-02 | GPIO0 có trở kéo lên, không gắn tụ lớn | Bắt buộc | Script | **Không áp dụng** | GPIO0 của ESP32-P4 không phải chân strapping, và để trống ở J12 |

## GPIO

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| IO-01 | Không dùng GPIO33–37 khi có PSRAM octal | Bắt buộc | Script | **Không áp dụng** | Riêng của ESP32-S3. Trên ESP32-P4, GPIO32 và 33 dùng cho màn |
| IO-02 | Chân điều khiển phải an toàn khi có xung lúc bật nguồn | Bắt buộc | Script + đo | **Chưa kiểm** | RS485_DE ở GPIO53 có R10 kéo xuống và trở 10 kΩ trên kit. Chưa có danh sách chân có xung lúc bật nguồn của ESP32-P4, phải đo |
| IO-03 | Module đuôi R16V chạy GPIO47, 48 ở 1,8 V, không phải 3,3 V | Bắt buộc | Agent | **Không áp dụng** | Riêng của ESP32-S3. Điều tương tự trên kit P4: GPIO39–48 lấy điện từ `LDO_VO4`, đã để trống |
| IO-04 | Chân không dùng và đang thả nổi thì bật kéo lên hoặc kéo xuống | Khuyến nghị | Agent | **Chưa kiểm** | Việc của firmware |

## ADC

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| ADC-01 | Chân ADC có tụ lọc 0,1 µF xuống GND | Khuyến nghị | Script | **Đạt** | C21 100 nF trên net TAMPER |
| ADC-02 | Ưu tiên ADC1 | Khuyến nghị | Script | **Không áp dụng** | Cách chia ADC của ESP32-P4 khác. TAMPER ở GPIO20 |
| ADC-03 | Điện áp chân ADC phải ≤ 1,4 V hoặc ≥ 2,0 V trong 5 ms đầu sau khi EN lên | Bắt buộc | Script | **Không áp dụng** | Ngưỡng riêng của ESP32-S3. Mạch vẫn giữ mức này: cao nhất 1,201 V khi chỉ J6 nhấn (TT-01) |

## UART

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| UART-01 | U0TXD có trở nối tiếp 499 Ω | Khuyến nghị | Script | **Không áp dụng** | UART0 chỉ dùng trên kit |
| UART-02 | UART cho ứng dụng: tránh UART0, thêm trở nối tiếp ở dây TX | Khuyến nghị | Script | **Không đạt** | RS485_TX đi thẳng từ J12 chân 11 tới U6 chân 4, không có trở |

## SPI

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| SPI-01 | Dây xung SPI có trở nối tiếp và tụ xuống GND, đặt sát chân chip | Khuyến nghị | Script | **Đạt một phần** | Có R19 33 Ω nhưng ở cuối cáp dẹt, không sát chip; không có tụ xuống GND trên LCD_SCL |

## USB

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| USB-01 | D+/D− đi song song, dài bằng nhau, trở kháng 90 Ω ± 10% | Khuyến nghị | Agent | **Không áp dụng** | Board không có dây USB, dùng cổng USB của kit |
| USB-02 | Dùng GPIO19, 20 cho việc khác thì phải chịu được xung mức cao lúc bật nguồn | Bắt buộc | Script + đo | **Không áp dụng** | Riêng của ESP32-S3. Trên ESP32-P4, GPIO20 đọc TAMPER, không dùng GPIO19 |

## PCB

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| PCB-01 | Board 2 lớp: không đặt linh kiện ở mặt dưới, hạn chế dây ở mặt dưới | Khuyến nghị | Script | **Đạt một phần** | Mọi linh kiện ở mặt trên. Chưa đo lượng dây mặt dưới |
| PCB-02 | Anten chìa ra ngoài mép board, hoặc sát mép và cắt bỏ phần board quanh anten | Khuyến nghị | Agent | **Không áp dụng** | PCB không có module phát sóng. ESP32-C6 trên kit bị tắt bằng GPIO54 |
| PCB-03 | Trong hộp, quanh anten trống ít nhất 15 mm mọi hướng | Khuyến nghị | Agent | **Không áp dụng** | Như PCB-02 |

## Firmware

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| FW-01 | Không dùng sóng thì không khởi động phần RF | Khuyến nghị | Script | **Chưa kiểm** | Firmware cho P4 chưa viết. Phải giữ GPIO54 thấp để tắt ESP32-C6 |

## Câu trích để đối chiếu

| Mã | Tài liệu, trang | Câu gốc |
|---|---|---|
| PWR-01 | HDG tr. 8 | the output current is no less than 500 mA |
| PWR-02 | HDG tr. 8 | add an ESD protection diode and at least 10 μF capacitor at the main power entrance |
| PWR-03 | HDG tr. 8 | add a 0.1 μF capacitor close to the digital power supply pins |
| PWR-04 | WROOM tr. 27 | VIH tối đa: VDD + 0.3 V (bảng 6-3) |
| EN-01 | HDG tr. 11 | CHIP_PU must not be left floating. |
| EN-02 | HDG tr. 11 | it is advised to add an RC delay circuit at the CHIP_PU pin |
| EN-03 | HDG tr. 12 | please reserve a power monitor chip to reset the chip when the power supply is abnormal |
| BOOT-01 | HDG tr. 18 | Pay attention to the states of strapping pins during power-up. |
| BOOT-02 | HDG tr. 18 | Do not add high-value capacitors at GPIO0, or the chip may enter download mode. |
| IO-01 | HDG tr. 7 | GPIO33 ~ GPIO37 are occupied and cannot be used for other functions |
| IO-02 | HDG tr. 18 | Some pins will have glitches during power-up. |
| IO-03 | WROOM tr. 12 | the working voltage for GPIO47 and GPIO48 is also 1.8 V |
| IO-04 | HDG tr. 18 | it is recommended to add a pull-up or pull-down resistor or enable the internal pull during software initialization |
| ADC-01 | HDG tr. 21 | Please add a 0.1 μF filter capacitor between ESP pins and ground when using the ADC function |
| ADC-02 | HDG tr. 21 | ADC1 is recommended for use. |
| ADC-03 | HDG tr. 21 | ensure that the voltage on the ADC GPIOs stays at or below 1.4 V or above 2.0 V for the first 5 ms |
| UART-01 | HDG tr. 17 | series resistor to the U0TXD line to suppress harmonics |
| UART-02 | HDG tr. 17 | Add a series resistor on the TX line to suppress harmonics. |
| SPI-01 | HDG tr. 17 | add a series resistor (or ferrite bead) and a capacitor to ground on the SPI_CLK trace |
| USB-01 | HDG tr. 33 | Use differential pairs and route them in parallel at equal lengths. |
| USB-02 | HDG tr. 20 | GPIO19 and GPIO20 pins both have two high-level glitches during chip power-up |
| PCB-01 | HDG tr. 23 | Do not place any components on this layer and keep traces to a minimum. |
| PCB-02 | HDG tr. 33 | on-board PCB antenna outside the base board |
| PCB-03 | HDG tr. 33 | A clearance of at least 15 mm is recommended in all directions. |
| FW-01 | HDG tr. 16 | it is recommended not to initialize the RF stack in firmware |

## Giới hạn

- "Đạt" nghĩa là khớp netlist hoặc vị trí linh kiện hiện tại, chưa đo trên board thật.
- "Không áp dụng" vì phần đó nằm trên kit. Nếu hàn chip hoặc module trực tiếp thì phải kiểm lại các mục này.
- Bỏ qua các mục chỉ dành cho mạch dùng chip trần: thạch anh, mạch RF, flash ngoài, EPAD của chip.
