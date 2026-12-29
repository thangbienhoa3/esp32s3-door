# Repository Guidelines

## Project Structure

Open `devkit/Door_face_terminal.kicad_pro` in KiCad 10. The `.kicad_sch` and `.kicad_pcb` files in `devkit/` contain the schematic and board layout. Its library tables point to symbols in `devkit/cuprio.kicad_sym` and footprints in `devkit/cuprio.pretty/`.

- Check `docs/ky-thuat/pinmap.md` before changing connections. Update it alongside the schematic and the expected pin assignments in `docs/ky-thuat/yeu-cau-kiem-thu.md`.
- Edit enclosure dimensions in `enclosure/enclosure.py`. Recheck connector cutouts and mounting holes whenever you move those features on the PCB.
- Keep manufacturing exports in `fab/`.
- Technical references live in `docs/ky-thuat/`, status notes in `docs/tien-do/`.
- The 3D web page source is in `web/3d-san-pham/nguon/`. `index.html` is build output from `dung.sh` and is not committed.

## Build and Test

Run commands from the project root.

1. After electrical or layout changes, update the PCB from the schematic. Run KiCad’s electrical and design rule checks (ERC and DRC).
2. Export the XML netlist, JSON check reports, bill of materials and placement CSVs to `fab/devkit/`. Export Gerbers and drill files to `fab/devkit/gerber/`. Preserve the existing filenames.
3. Run `python3 tests/check_devkit.py`. This standalone Python script reads the exports, so stale files can hide design changes. It checks pin assignments, boot configuration, component lists, rule reports and required fabrication files. Resolve failures before submitting.

For enclosure work, run `python3 -m pip install manifold3d numpy matplotlib` in a virtual environment. Run `python3 enclosure/enclosure.py` to check geometry and regenerate the three STL files, the preview and the KiCad 3D model. Inspect `enclosure/preview.png` for fit.

## Coding Style and Naming

Use four spaces for Python indentation, `snake_case` for functions and `UPPER_CASE` for dimensions in millimetres. Follow existing net names such as `CAM_XCLK` and `LCD_BL`. Extend the existing design checker for new connections.

## Commits and Pull Requests

Use a short imperative subject such as `Align USB cutout with J1`. Describe the change, link any related issue and report the checks you ran. Include a layout screenshot or enclosure preview for physical changes and flag any fit checks that still need hardware.
