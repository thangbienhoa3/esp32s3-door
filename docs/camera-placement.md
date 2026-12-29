# Camera placement and live preview

Start with the **lens 1,550 mm above the floor**, facing straight out from a vertical wall. Stand **500 mm from the lens**. These are prototype dimensions for the assumptions below. Measure the actual camera before drilling.

![Closed case](../enclosure/product.png)

The [assembly](../enclosure/product.glb) combines the KiCad board and printable shells with a simplified camera, screen and screen cable, with the lid lifted. It still shows the earlier camera, J2 and screen cable; the [front view without the lid](../enclosure/product-cable.png) is current. Screws, the camera ribbon and adhesive are omitted. See the [cross-sections](../enclosure/preview.png) for mounting points.

## Calculate height and tilt

All dimensions are in mm. Assume face centres from 1,400 to 1,700, a face height of 240 and width of 170. These are design inputs, not population measurements. The midpoint is (1,400 + 1,700) / 2 = 1,550.

For lens height H, desired face centre F and horizontal distance D, use
**pitch = atan((F − H) / D)** in degrees. Positive means up. Keep yaw at 0° for a centred approach.

| H | F | D | Pitch |
|---:|---:|---:|---:|
| 1,550 | 1,550 | 500 | 0° |
| 1,500 | 1,550 | 500 | +5.7° |
| 1,450 | 1,550 | 500 | +11.3° |

The supplied lid holds the lens square to the wall. Use the first row. For another height, tilt the whole box with a separate wedge or reposition it. Tilting only the lens may clip the image.

## Check the field of view

Camera: OV5640 autofocus, Seeed 114993115 (module MJY5OAF-F3M-V1, [drawing](https://files.seeedstudio.com/wiki/OV5640_for_ESP32S3_sense/OV5640_Datasheet.pdf)). Mount it in portrait, cable to the right, so the image's positive X axis points down. EFL 3.29 mm on a 3.63 × 2.72 mm array gives 69° diagonal, **57.8° along the long axis** and 45° across. This assumes the capture mode uses the full array.

With a level camera, visible height = 1.103D and width = 0.827D. Pixel values are for a 480 × 640 portrait frame.

| Distance | Visible width × height | 170 mm face width | Face-centre tolerance vertically |
|---:|---:|---:|---:|
| 400 | 331 × 441 | 247 px | ±101 mm |
| 500 | 414 × 552 | 197 px | ±156 mm |
| 650 | 538 × 717 | 152 px | ±238 mm |
| 700 | 579 × 772 | 141 px | ±266 mm |

The required half-height is 150 + 120 = 270 mm, so the minimum distance for this range is 270 / 0.5515 = **490 mm**. Without autofocus the module is specified sharp only from 1,000 mm, so trigger autofocus at arm's length (600–700 mm).

Tape a ruler to a wall and measure the visible span S at distance D in the actual preview. Substitute 2 atan(S / (2D)) for the assumed angle. Check the four corners for lens obstruction with the lid on.

## Case and display

The case measures 78.4 × 150.2 × 49.0. The lens centre is 39.2 from the left and 18 from the top. At the recommended height, mark the top edge at 1,568 and the display centre at 1,484. The screen centre is 66 below the lens, a 7.5° downward glance at 500. The rear mounting holes are at (39.2, 16), (16, 125) and (62.4, 125) measured from the top left **as viewed from the front**. Check the printed base against the wall first.

- Screen: MSP4031, 4-inch ST7796 with capacitive touch, 60.88 × 108 board, four M3 holes on 54.88 × 102. It is mounted upright, FPC port P2 at the top, pin header unused at the bottom. Connect P2 to J3 on the revised PCB with an 80 mm, 14-way, 0.5 mm FFC with contacts on the same side at both ends. J3 becomes an Omron XF2M-1415-1A (x = 130, mouth y = 107, facing the ESP32 module). With the lid closed the cable makes one U-turn, minimum radius 9. **Do not connect this screen to the current PCB:** it supplies 5 V, which pulls the touch lines to about 3.8 V. Check pins 1 and 2 with a meter before power-up. See [the pin map](pinmap.md).
- Camera body 8.5 × 8.5 × 5.4 in an 8.9 holder open to the right; lens opening 7.5. The whole module is 70.5 long, 62 from body edge to cable end. That fits only with J2 on the revised PCB (centre y = 58.8, mouth x = 156.9). With the ribbon connected, open the lid no more than 40° (limited by the 80 mm screen cable).
- The ribbon contacts face up at J2 after the U-turn: use the dual-sided Omron [XF2M-2415-1A](https://omronfs.omron.com/en_US/ecb/products/pdf/en-xf2m.pdf). Check pin 1 with a meter before power-up.
- **Do not connect this camera to the current PCB.** Its I/O supply is 3.3 V (OV5640 maximum 3.0 V) and pin 10 is driven at 1.3 V (core is 1.5 V, generated inside). Supply changes are in the [specification](specs/2026-12-27-tach-relay-vao-trong-nha-design.md).
- The screen takes four M3 × 6 screws. Retain the camera with thin electronics-grade adhesive on its inactive border, and stick the supplied 7 × 6 × 7 heat sink on its back.
- At 0.5 A the 5 V to 3.3 V regulator dissipates (5 − 3.3) × 0.5 = 0.85 W. The new copper area helps spread heat. Check temperature and supply droop with the lid closed at maximum backlight and intended load. No thermal or USB impedance measurements have been made.

## Run the preview

With ESP-IDF 5.4.3 activated, run from the repository root on a dedicated prototype. Flashing replaces the installed application.

```sh
cd firmware
idf.py set-target esp32s3
idf.py build
idf.py -p /dev/cu.usbmodemXXXX flash monitor
```

The preview runs continuously without storing or transmitting frames. It uses the ST7789 axis swap for a mirror view. Check orientation with a printed letter and confirm colours before securing the sensor. The demo has no access-control functions.
