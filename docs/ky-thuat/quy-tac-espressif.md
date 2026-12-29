# 25 quy tắc Espressif cho ESP32-S3 (nháp, chờ duyệt)

Soạn ngày 28/12/2026, đánh giá sơ bộ trên `devkit/`. Chưa quy tắc nào được dùng để chặn.

Nguồn: **HDG** = [ESP32-S3 Hardware Design Guidelines, bản 14/12/2026](../datasheets/esp32/ESP32-S3_hardware-design-guidelines_2026-12-14.pdf); **WROOM** = [datasheet ESP32-S3-WROOM-1 v1.8](../datasheets/esp32/ESP32-S3-WROOM-1.pdf). Số trang là trang của file PDF. Cả 25 câu trích đã được máy đối chiếu với đúng trang.

Cột Mức do người soạn phân loại theo lời văn của tài liệu, cần bạn soát: **Bắt buộc** là sai thì có thể không chạy hoặc hỏng; **Khuyến nghị** là tài liệu ghi "recommended", "suggested" hoặc tương đương; **Có điều kiện** là chỉ áp dụng trong một số trường hợp.

Kết quả: đạt 10, chưa kiểm 5, không áp dụng 5, đạt một phần 3, không đạt 1, cần quyết định 1.

## Cần xử lý

1. **ADC-03, tamper: đã sửa 28/12/2026.** Bản cũ cho 1,65 V khi J6 nhấn còn J7 nhả, trong khoảng cấm 1,4–2,0 V. Nay R3/R12/R13 = 560/300/200 Ω, mức này còn 1,15 V, xấu nhất 1,201 V.
2. **UART-02, RS-485.** Thêm một trở nối tiếp giữa J11 chân 20 và U6 chân 4. Tài liệu không cho trị số ở câu này.
3. **SPI-01, màn hình.** Thêm chỗ hàn tụ xuống GND trên LCD_SCL, sát J11, để trống lúc đầu. Tài liệu không cho trị số.
4. **IO-03.** Đọc chữ trên module của kit, phải đúng `N16R8`.


## Nguồn

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| PWR-01 | Nguồn 3,3 V cấp cho chip phải ra được ít nhất 500 mA | Khuyến nghị | Agent | **Chưa kiểm** | LDO nằm trên kit: V1.1 chính hãng dùng SGM2212-3.3. Phải xem kit thật |
| PWR-02 | Đầu vào nguồn có diode chống xung và tụ từ 10 µF | Khuyến nghị | Script | **Đạt** | D4 trên 12V_IN, C3 10 µF ngay sau IC bảo vệ U7 |
| PWR-03 | Có tụ 0,1 µF sát các chân nguồn số của chip | Khuyến nghị | Script | **Không áp dụng** | Nằm trong module trên kit |
| PWR-04 | Tín hiệu vào GPIO không vượt VDD + 0,3 V | Bắt buộc | Script | **Đạt** | Mọi trở kéo lên của GPIO nối +3V3 hoặc +2V8. Chưa xét lúc chỉ có một trong hai nguồn |

## Reset

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| EN-01 | Chân EN không được thả nổi | Bắt buộc | Script | **Không áp dụng** | Nằm trên kit: V1.1 có R5 10 kΩ kéo lên. J10 chân 3 để trống |
| EN-02 | EN có mạch trễ RC, thường là 10 kΩ và 1 µF | Khuyến nghị | Script | **Không áp dụng** | Nằm trên kit: V1.1 có R5 10 kΩ và C6 1 µF |
| EN-03 | Nguồn lên chậm, chập chờn hoặc bật tắt nhiều thì thêm chip giám sát nguồn, ngưỡng khoảng 3,0 V | Có điều kiện | Đo | **Cần quyết định** | Hệ thống có bộ lưu điện 12 V. Phải đo lúc chuyển nguồn mới biết có cần không |

## Khởi động

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| BOOT-01 | GPIO0, 3, 45, 46 phải đúng mức khi bật nguồn | Bắt buộc | Script | **Đạt** | Cả bốn chân để trống ở J10, J11 và J12 |
| BOOT-02 | GPIO0 có trở kéo lên, không gắn tụ lớn | Bắt buộc | Script | **Đạt một phần** | Không có tụ lớn. Kit V1.1 không có trở kéo lên ngoài cho GPIO0, chỉ dựa vào kéo lên bên trong chip |

## GPIO

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| IO-01 | Không dùng GPIO33–37 khi có PSRAM octal | Bắt buộc | Script | **Đạt** | GPIO35, 36, 37 để trống. GPIO33, 34 không ra chân |
| IO-02 | Chân điều khiển phải an toàn khi có xung lúc bật nguồn | Bắt buộc | Script + đo | **Đạt** | RS485_DE dùng GPIO21, không có trong bảng xung, và có R10 kéo xuống. Còn phải đo |
| IO-03 | Module đuôi R16V chạy GPIO47, 48 ở 1,8 V, không phải 3,3 V | Bắt buộc | Agent | **Chưa kiểm** | Hai chân này là LCD_SCL và LCD_SDA. Phải đọc chữ trên module: cần đúng N16R8 |
| IO-04 | Chân không dùng và đang thả nổi thì bật kéo lên hoặc kéo xuống | Khuyến nghị | Agent | **Chưa kiểm** | Việc của firmware |

## ADC

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| ADC-01 | Chân ADC có tụ lọc 0,1 µF xuống GND | Khuyến nghị | Script | **Đạt** | C21 100 nF trên net TAMPER |
| ADC-02 | Ưu tiên ADC1 | Khuyến nghị | Script | **Đạt** | TAMPER ở GPIO2, tức ADC1_CH1 |
| ADC-03 | Điện áp chân ADC phải ≤ 1,4 V hoặc ≥ 2,0 V trong 5 ms đầu sau khi EN lên | Bắt buộc | Script | **Đạt** | Đã sửa 28/12/2026: cao nhất 1,201 V khi chỉ J6 nhấn (TT-01) |

## UART

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| UART-01 | U0TXD có trở nối tiếp 499 Ω | Khuyến nghị | Script | **Không áp dụng** | UART0 chỉ dùng trên kit |
| UART-02 | UART cho ứng dụng: tránh UART0, thêm trở nối tiếp ở dây TX | Khuyến nghị | Script | **Không đạt** | RS485_TX đi thẳng từ J11 chân 20 tới U6 chân 4, không có trở |

## SPI

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| SPI-01 | Dây xung SPI có trở nối tiếp và tụ xuống GND, đặt sát chân chip | Khuyến nghị | Script | **Đạt một phần** | Có R19 33 Ω, không có tụ xuống GND trên LCD_SCL |

## USB

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| USB-01 | D+/D− đi song song, dài bằng nhau, trở kháng 90 Ω ± 10% | Khuyến nghị | Agent | **Không áp dụng** | Board không có dây USB. GPIO19, 20 dùng cho RS-485 |
| USB-02 | Dùng GPIO19, 20 cho việc khác thì phải chịu được xung mức cao lúc bật nguồn | Bắt buộc | Script + đo | **Đạt** | U6 không phát khi RS485_DE thấp, nên xung trên TX không ra đường dây. Còn phải đo |

## PCB

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| PCB-01 | Board 2 lớp: không đặt linh kiện ở mặt dưới, hạn chế dây ở mặt dưới | Khuyến nghị | Script | **Đạt một phần** | Mọi linh kiện ở mặt trên. Chưa đo lượng dây mặt dưới |
| PCB-02 | Anten chìa ra ngoài mép board, hoặc sát mép và cắt bỏ phần board quanh anten | Khuyến nghị | Agent | **Chưa kiểm** | Phải đo kit thật. Mức ưu tiên thấp nếu không dùng Wi-Fi hay Bluetooth |
| PCB-03 | Trong hộp, quanh anten trống ít nhất 15 mm mọi hướng | Khuyến nghị | Agent | **Chưa kiểm** | Cần đo trên mô hình vỏ hộp. Ưu tiên thấp như PCB-02 |

## Firmware

| Mã | Yêu cầu | Mức | Kiểm bằng | `devkit/` | Bằng chứng |
|---|---|---|---|---|---|
| FW-01 | Không dùng sóng thì không khởi động phần RF | Khuyến nghị | Script | **Đạt** | preview.c không gọi Wi-Fi hay Bluetooth |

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
- "Không áp dụng" vì phần đó nằm trên kit. Nếu quay lại hàn module trực tiếp thì phải kiểm lại các mục này.
- Bỏ qua các mục chỉ dành cho mạch dùng chip trần: thạch anh, mạch RF, flash ngoài, EPAD của chip.
