#include "driver/gpio.h"
#include "driver/spi_master.h"
#include "esp_camera.h"
#include "esp_lcd_panel_io.h"
#include "esp_lcd_panel_ops.h"
#include "esp_lcd_panel_vendor.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"

enum { BACKLIGHT_N = 41, WIDTH = 320, HEIGHT = 240 };

static bool frame_sent(esp_lcd_panel_io_handle_t io,
                       esp_lcd_panel_io_event_data_t *event, void *done)
{
    BaseType_t wake = pdFALSE;
    xSemaphoreGiveFromISR(done, &wake);
    return wake == pdTRUE;
}

void app_main(void)
{
    ESP_ERROR_CHECK(gpio_set_level(BACKLIGHT_N, 1));
    ESP_ERROR_CHECK(gpio_set_direction(BACKLIGHT_N, GPIO_MODE_OUTPUT));
    const camera_config_t camera = {
        .pin_pwdn = -1, .pin_reset = -1, .pin_xclk = 15,
        .pin_sccb_sda = 4, .pin_sccb_scl = 5,
        .pin_d0 = 11, .pin_d1 = 9, .pin_d2 = 8, .pin_d3 = 10,
        .pin_d4 = 12, .pin_d5 = 18, .pin_d6 = 17, .pin_d7 = 16,
        .pin_vsync = 6, .pin_href = 7, .pin_pclk = 13,
        .xclk_freq_hz = 20000000, .ledc_timer = LEDC_TIMER_0,
        .ledc_channel = LEDC_CHANNEL_0, .pixel_format = PIXFORMAT_RGB565,
        .frame_size = FRAMESIZE_QVGA, .fb_count = 1, .fb_location = CAMERA_FB_IN_PSRAM,
    };
    ESP_ERROR_CHECK(esp_camera_init(&camera));

    SemaphoreHandle_t done = xSemaphoreCreateBinary();
    ESP_ERROR_CHECK(done ? ESP_OK : ESP_ERR_NO_MEM);
    const spi_bus_config_t bus = {
        .sclk_io_num = 47, .mosi_io_num = 48, .miso_io_num = -1,
        .quadwp_io_num = -1, .quadhd_io_num = -1, .max_transfer_sz = WIDTH * 16 * 2,
    };
    ESP_ERROR_CHECK(spi_bus_initialize(SPI2_HOST, &bus, SPI_DMA_CH_AUTO));
    const esp_lcd_panel_io_spi_config_t spi = {
        .dc_gpio_num = 39, .cs_gpio_num = 40, .pclk_hz = 20000000,
        .lcd_cmd_bits = 8, .lcd_param_bits = 8, .trans_queue_depth = 1,
        .on_color_trans_done = frame_sent, .user_ctx = done,
    };
    esp_lcd_panel_io_handle_t io;
    ESP_ERROR_CHECK(esp_lcd_new_panel_io_spi(SPI2_HOST, &spi, &io));
    const esp_lcd_panel_dev_config_t config = {
        .reset_gpio_num = 38, .bits_per_pixel = 16, .rgb_ele_order = LCD_RGB_ELEMENT_ORDER_RGB,
    };
    esp_lcd_panel_handle_t panel;
    ESP_ERROR_CHECK(esp_lcd_new_panel_st7789(io, &config, &panel));
    ESP_ERROR_CHECK(esp_lcd_panel_reset(panel));
    ESP_ERROR_CHECK(esp_lcd_panel_init(panel));
    ESP_ERROR_CHECK(esp_lcd_panel_invert_color(panel, true));
    // The sensor's +X points down. Transpose for a mirrored portrait without a second frame.
    ESP_ERROR_CHECK(esp_lcd_panel_swap_xy(panel, true));
    ESP_ERROR_CHECK(esp_lcd_panel_disp_on_off(panel, true));
    while (true) {
        camera_fb_t *frame = esp_camera_fb_get();
        ESP_ERROR_CHECK(frame ? ESP_OK : ESP_ERR_TIMEOUT);
        ESP_ERROR_CHECK(frame->width == WIDTH && frame->height == HEIGHT &&
                        frame->len == WIDTH * HEIGHT * 2 && frame->format == PIXFORMAT_RGB565
                        ? ESP_OK : ESP_ERR_INVALID_SIZE);
        ESP_ERROR_CHECK(esp_lcd_panel_draw_bitmap(panel, 0, 0, WIDTH, HEIGHT, frame->buf));
        ESP_ERROR_CHECK(xSemaphoreTake(done, pdMS_TO_TICKS(1000)) ? ESP_OK : ESP_ERR_TIMEOUT);
        esp_camera_fb_return(frame);
        ESP_ERROR_CHECK(gpio_set_level(BACKLIGHT_N, 0));
    }
}
