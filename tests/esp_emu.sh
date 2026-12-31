#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
build="$PWD/.local/esp-emu/build"
export IDF_COMPONENT_MANAGER=0
python "$IDF_PATH/tools/idf.py" -C firmware/test/esp_emu -B "$build" \
    -D IDF_TARGET=esp32p4 -D SDKCONFIG="$build/sdkconfig" build merge-bin

# ESP-IDF 5.4 dùng ROM P4 đời đầu. ROM mặc định của esp-emu 1.7 là v3.
python .local/esp-emu/make-efuse.py --chip esp32p4 --chip-rev 1.0 -o "$build/efuse.bin"
"${ESP_EMU:-esp-emu}" --chip esp32p4 --firmware "$build/merged-binary.bin" \
    --rom "$ESP_ROM_ELF_DIR/esp32p4_rev0_rom.elf" --efuse "$build/efuse.bin" \
    --psram-size 32M --timeout 30s --fail-text 'FAIL:' --fail-text 'Rebooting...' \
    --exit-on 'PASS door P4 PSRAM' 2>&1 | tee "$build/boot.log"
# esp-emu 1.7 cũng trả mã 0 khi hết giờ.
grep -q '^PASS door P4 PSRAM' "$build/boot.log"
