#include <stdio.h>
#include "esp_heap_caps.h"
#include "esp_psram.h"

void app_main(void)
{
    volatile unsigned char *buf = heap_caps_malloc(4096, MALLOC_CAP_SPIRAM);
    if (!buf) {
        puts("FAIL: PSRAM allocation");
        return;
    }
    for (int i = 0; i < 4096; i++) {
        buf[i] = (unsigned char)(i ^ (i >> 8));
    }
    for (int i = 0; i < 4096; i++) {
        if (buf[i] != (unsigned char)(i ^ (i >> 8))) {
            printf("FAIL: PSRAM byte %d\n", i);
            return;
        }
    }
    heap_caps_free((void *)buf);
    printf("PSRAM %zu bytes\n", esp_psram_get_size());
    puts("PASS door P4 PSRAM");
}
