# Datasheet linh kiện

Theo BOM của `devkit/`, tải ngày 28/12/2026, bổ sung D3, FB1 và OV5647 ngày 30/12/2026, màn MSP4031 ngày 31/12/2026. File PDF không đưa lên git vì repo công khai và tài liệu thuộc bản quyền của hãng; tải lại bằng link ở cột cuối.

| Linh kiện | File | Nguồn |
|---|---|---|
| Màn `MSP4031` 4.0 inch (đang dùng): thông số | [specification](man-hinh/MSP4031_specification.pdf) | [LCDWiki](https://www.lcdwiki.com/4.0inch_Capacitive_SPI_Module_ST7796) |
| Màn `MSP4031`: sơ đồ mạch | [schematic](man-hinh/MSP4031_schematic.pdf) | như trên |
| Màn `MSP4031`: kích thước | [size](man-hinh/MSP4031_size.pdf) | như trên |
| Màn `MSP4031`: hướng dẫn | [user manual](man-hinh/MSP4031_user-manual.pdf) | như trên |
| Màn `MSP3526` 3.5 inch (bản trước): thông số | [specification](man-hinh/MSP3526_specification.pdf) | [LCDWiki](https://www.lcdwiki.com/3.5inch_IPS_SPI_Module_ST7796) |
| Màn `MSP3526`: sơ đồ mạch | [schematic](man-hinh/MSP3526_schematic.pdf) | như trên |
| Màn `MSP3526`: kích thước | [size](man-hinh/MSP3526_size.pdf) | như trên |
| Màn `MSP3526`: hướng dẫn | [user manual](man-hinh/MSP3526_user-manual.pdf) | như trên |
| Chip điều khiển màn `ST7796S` | [driver](man-hinh/ST7796S_driver.pdf) | như trên |
| Chip cảm ứng `FT6336U` | [touch](man-hinh/FT6336U_touch.pdf) | như trên |
| Cáp dẹt màn `JS05A-14P-080-4-8` | [cáp](man-hinh/JS05A-14P-080-4-8_cap-det_C5371209.pdf) | [LCSC C5371209](https://www.lcsc.com/product-detail/C5371209.html) |
| Cảm biến camera `OV5647`, bản sơ bộ 1.0 ngày 03/11/2009, 140 trang | [OV5647](camera/OV5647_datasheet_v1.0.pdf) | [UCTRONICS](https://www.uctronics.com/download/Image_Sensor/OV5647_DS.pdf) |
| Công tắc tamper `D2F-01L` | [D2F](tamper/D2F-01L_Omron-D2F.pdf) | [Omron](https://omronfs.omron.com/en_US/ecb/products/pdf/en-d2f.pdf) |
| J6, J7 đầu cắm tamper `B2B-PH-K-S` | [PH](tamper/J6-J7_B2B-PH-K-S_C131337.pdf) | [LCSC C131337](https://www.lcsc.com/product-detail/C131337.html) |
| Kit `ESP32-P4-NANO`: sơ đồ mạch | [schematic](esp32/ESP32-P4-NANO-schematic.pdf) | [Waveshare](https://files.waveshare.com/wiki/ESP32-P4-NANO/ESP32-P4-NANO-schematic.pdf) |
| Kit `ESP32-P4-NANO`: hình chân, kích thước, bản vẽ cơ khí 31/03/2026 | [chân](esp32/ESP32-P4-NANO-pinout.jpg), [kích thước](esp32/ESP32-P4-NANO-kich-thuoc.jpg), [cơ khí](esp32/ESP32-P4-NANO-co-khi-20260331.pdf) | Waveshare, chưa ghi lại link |
| Hướng dẫn thiết kế phần cứng `ESP32-P4` | [Bảng đối chiếu cho P4-NANO](../ky-thuat/quy-tac-espressif.md) | [Sơ đồ](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32p4/schematic-checklist-esp32p4.html), [PCB](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32p4/pcb-layout-design-esp32p4.html) |
| Chip `ESP32-P4`, bản v0.7 | [chip](esp32/ESP32-P4_datasheet_v0.7.pdf) | [Espressif](https://documentation.espressif.com/esp32-p4_datasheet_en.pdf) |
| IC nguồn 3,3 V trên kit, `MP1658` | [MP1658](esp32/ESP32-P4-NANO_U3_MP1658.pdf) | Chưa ghi lại link |
| Module `ESP32-S3-WROOM-1`, cho board trong nhà | [module](esp32/ESP32-S3-WROOM-1.pdf) | [Espressif](https://documentation.espressif.com/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf) |
| Chip `ESP32-S3`, cho board trong nhà | [chip](esp32/ESP32-S3.pdf) | [Espressif](https://documentation.espressif.com/esp32-s3_datasheet_en.pdf) |
| Hướng dẫn thiết kế phần cứng `ESP32-S3`, bản 14/12/2026 | [guidelines](esp32/ESP32-S3_hardware-design-guidelines_2026-12-14.pdf) | [Espressif](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32s3/esp-hardware-design-guidelines-en-master-esp32s3.pdf) |
| U5 `LMR33630ADDAR` | [U5](nguon/U5_LMR33630ADDAR_C841384.pdf) | [TI SNVSAN3F](https://www.ti.com/lit/ds/symlink/lmr33630.pdf) |
| U7 `TPS26600PWPR` | [TPS2660](nguon/TPS2660_eFuse-12V.pdf) | [TI SLVSDG2G](https://www.ti.com/lit/ds/symlink/tps2660.pdf) |
| U3 `AMS1117-3.3` | [U3](nguon/U3_AMS1117-3.3_C6186.pdf) | [LCSC C6186](https://www.lcsc.com/product-detail/C6186.html) |
| D3 `SSL34` | [D3](nguon/D3_SSL34_C382787.pdf); bản [SS34](nguon/D2-D3_SS34_C8678.pdf) là loại cũ, đã thay 30/12/2026 | [LCSC C382787](https://www.lcsc.com/product-detail/C382787.html) |
| FB1 `MPZ2012S101AT000` | [FB1](nguon/FB1_MPZ2012S101AT000_C15957.pdf); bản [GZ2012D101TF](nguon/FB1_GZ2012D101TF_C1015.pdf) là loại cũ, đã thay 31/12/2026 | [JLCPCB C15957](https://jlcpcb.com/partdetail/C15957) |
| D4 `SMBJ15CA` | [D4](nguon/D4_SMBJ15CA_C19077570.pdf) | [LCSC C19077570](https://www.lcsc.com/product-detail/C19077570.html) |
| Jack nguồn `DC-022B-2.0`, bắt trên vỏ hộp | [jack](nguon/DC-022B-2.0_C319097.pdf) | [LCSC C319097](https://www.lcsc.com/product-detail/C319097.html) |
| L1 `SWPA6045S4R7MT` | [L1](nguon/L1_SWPA6045S4R7MT_C78804.pdf) | [Sunlord, bản trên diễn đàn TI](https://e2e.ti.com/cfs-file/__key/communityserver-discussions-components-files/196/SWPA6045-Series.pdf) |
| U6 `SP3485EN-L/TR` | [U6](rs485/U6_SP3485EN_C8963.pdf) | [MaxLinear](https://www.maxlinear.com/ds/sp3485.pdf) |
| D5 `SM712` | [D5](rs485/D5_SM712_C7420375.pdf) | [LCSC C7420375](https://www.lcsc.com/product-detail/C7420375.html) |
| J3 `XF2M-1415-1A` | [XF2M](dau-noi/J2-J3_XF2M_Omron.pdf) | [LCSC C397114](https://www.lcsc.com/product-detail/C397114.html) |
| J4 `WJ15EDGRC-3.81-04P-14-00A` | [J4](dau-noi/J4_WJ15EDGRC-3.81-4P_C7245.pdf) | [LCSC C7245](https://www.lcsc.com/product-detail/C7245.html) |
| J10, J12 `ZX-IDC2.54-2-13PZZ` | [đầu cắm hộp](dau-noi/J10-J12_ZX-IDC2.54-2-13PZZ_C7501247.pdf) | [LCSC C7501247](https://www.lcsc.com/product-detail/C7501247.html) |
| F1, F2 `BSMD1206-020-30V` | [PTC](rs485/F1-F2_BSMD1206-020-30V_C883118.pdf) | [LCSC C883118](https://www.lcsc.com/product-detail/C883118.html) |
| Tụ Samsung CL10, CL21, CL31 | [CL](thu-dong/tu-gom_Samsung-CL.pdf) | [LCSC C13585](https://www.lcsc.com/product-detail/C13585.html) |
| Tụ 100 nF `CC0603KRX7R9BB104` | [Yageo](thu-dong/C100nF_CC0603KRX7R9BB104_C14663.pdf) | [LCSC C14663](https://www.lcsc.com/product-detail/C14663.html) |
| Điện trở 0603 UNI-ROYAL, FB2 (0 Ω) | [0603WAF](thu-dong/dien-tro_UNI-ROYAL-0603WAF.pdf) | [LCSC C25804](https://www.lcsc.com/product-detail/C25804.html) |

Chưa có: bản vẽ bo camera 25 × 24 mm, xin của shop bán camera. Tài liệu của OV5640, ME6211, AP63205 và màn MSP4031 đã bỏ ngày 30/12/2026 vì mạch không còn dùng.
