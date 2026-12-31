# Thử khởi động ESP32-P4 trên ESP Emulator

Chạy từ thư mục gốc của repo. Trên máy đã cấu hình sẵn, dùng `bash .local/esp-emu/run.sh`.

Để thiết lập lại, kích hoạt môi trường ESP-IDF 5.4.3 có toolchain RISC-V,
Ninja và `ESP_ROM_ELF_DIR` chứa `esp32p4_rev0_rom.elf`. Tải
[esp-emu 1.7.0](https://github.com/espressif/esp-emulator/releases/tag/v1.7.0)
đúng nền tảng, đối chiếu SHA256SUMS và đặt chương trình vào PATH
hoặc đặt biến `ESP_EMU` trỏ tới file thực thi. Lấy công cụ tạo eFuse ảo cùng phiên bản.

```sh
mkdir -p .local/esp-emu
curl -fsSL https://raw.githubusercontent.com/espressif/esp-emulator/v1.7.0/tools/make-efuse.py -o .local/esp-emu/make-efuse.py
bash tests/esp_emu.sh
```

Script build ứng dụng thử riêng với flash 16 MB, tạo lại eFuse ảo v1.0
để khớp ROM đời đầu và chạy với PSRAM 32 MiB. Không cần cắm kit.
Ứng dụng ghi rồi đối chiếu 4096 byte trong PSRAM. Phải thấy
`PASS door P4 PSRAM` qua UART trong 30 giây. Xem log ở
`.local/esp-emu/build/boot.log`.

Ca này chỉ kiểm tra quá trình khởi động và truy cập bộ nhớ giả lập.
Phiên bản chip thật, camera, màn hình và đường tín hiệu trên PCB vẫn cần kiểm tra riêng.
