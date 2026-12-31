# Camera placement

Start with the **lens 1,550 mm above the floor**, facing straight out from a vertical wall. Stand **at least 540 mm from the lens**. These are calculated values for an OV5647 module with a 3.6 mm lens. Nothing has been measured on real hardware, so do not drill from this page yet.

The box is drawn in `enclosure/` (78.4 × 188.2 × 48.2 mm with the wall plate) and checked for collisions on the computer only. The camera board is turned 90° for a portrait image, ribbon port to the left. Its hole pattern and lens position are assumed, so print `thu-camera.stl` and try the real camera first.

With the lens at 1,550 mm:

| Point | Below the box top | Height above the floor |
|---|---:|---:|
| Box top | 0 | 1,580 |
| Lens centre and the two upper wall holes | 30 | 1,550 |
| Two lower wall holes | 166 | 1,414 |
| Box bottom | 188.2 | 1,391.8 |

The left and right wall holes are 52.4 mm apart. The box hangs flat, so pitch is 0°.

## Calculate height and tilt

All dimensions are in mm. Assume face centres from 1,400 to 1,700, a face height of 240 and width of 170. These are design inputs, not population measurements. The midpoint is (1,400 + 1,700) / 2 = 1,550.

For lens height H, desired face centre F and horizontal distance D, use
**pitch = atan((F − H) / D)** in degrees. Positive means up. Keep yaw at 0° for a centred approach.

| H | F | D | Pitch |
|---:|---:|---:|---:|
| 1,550 | 1,550 | 500 | 0° |
| 1,500 | 1,550 | 500 | +5.7° |
| 1,450 | 1,550 | 500 | +11.3° |

Hold the lens square to the wall and use the first row. For another height, tilt the whole box with a separate wedge or reposition it. Tilting only the lens may clip the image.

## Check the field of view

Camera: OV5647, 3.6 mm fixed-focus lens, 25 × 24 mm board, 15-way ribbon straight into the kit's CSI port. In portrait, a 3.63 × 2.72 mm array gives **53.5° along the long axis** and 41.4° across. This assumes the capture mode uses the full array; the planned 800 × 640 mode may crop it.

With a level camera, visible height = 1.008D and width = 0.756D.

| Distance | Visible width × height | Face share of width | Face-centre tolerance vertically |
|---:|---:|---:|---:|
| 400 | 302 × 403 | 56% | ±82 mm |
| 500 | 378 × 504 | 45% | ±132 mm |
| 540 | 408 × 544 | 42% | ±152 mm |
| 650 | 491 × 655 | 35% | ±208 mm |
| 700 | 529 × 706 | 32% | ±233 mm |

The required half-height is 150 + 120 = 270 mm, so the minimum distance for this range is 270 / 0.504 = **536 mm**. The 6 mm camera in Waveshare's KIT-A bundle needs about 900 mm, so do not use it.

The lens is fixed focus. Check sharpness at 500–700 mm before drawing the lid. Tape a ruler to a wall and measure the visible span S at distance D in the actual preview, then substitute 2 atan(S / (2D)) for the assumed angle. Check the four corners for lens obstruction with the lid on.

## Screen

MSP4031, 4.0-inch ST7796S with capacitive touch, 60.88 × 108 board, four M3 holes on 54.88 × 102. Mount it upright, FPC port P2 at the top. P2 connects to J3 with a 14-way, 0.5 mm FFC with contacts on the same side at both ends. The 80 mm length still reaches in the 31/12/2026 sketch, with about 7 mm to spare; check it on real parts. **Supply this screen with 3.3 V only**, as J3 does: at 5 V its pull-ups would raise the touch lines to about 3.8 V. Check pins 1 and 2 with a meter before power-up. See [the pin map](pinmap.md).

## Live preview

There is no preview for this hardware yet. The old ESP32-S3 preview code was removed on 30/12/2026 (still in git, `c9ce105`). The ESP32-P4 firmware is tasks `FW-1` to `FW-10` of the plan.
