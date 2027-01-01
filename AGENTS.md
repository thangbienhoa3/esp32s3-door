# Repository Guidelines

## Project Structure

Open `devkit/Door_face_terminal.kicad_pro` in KiCad 10. The `.kicad_sch` and `.kicad_pcb` files in `devkit/` contain the schematic and board layout of the outdoor unit, which connects to an ESP32-P4-NANO kit through two 2×13 ribbon cables (J10, J12). Its library tables point to symbols in `devkit/cuprio.kicad_sym` and footprints in `devkit/cuprio.pretty/`.

- Check `docs/ky-thuat/pinmap.md` before changing connections. Update it alongside the schematic and the expected pin assignments in `docs/ky-thuat/yeu-cau-kiem-thu.md`.
- Edit enclosure dimensions in `enclosure/enclosure.py`. It models the box for the ESP32-P4-NANO kit and the MSP4031 screen; open enclosure tasks are `VO-*` in `docs/tien-do/ke-hoach.md`. Recheck connector cutouts and mounting holes whenever you move those features on the PCB.
- Keep manufacturing exports in `fab/`.
- Technical references live in `docs/ky-thuat/`, status notes in `docs/tien-do/`.
- `docs/tien-do/ke-hoach.md` is the only plan: tasks, open defects, decisions and a dated log. Never create another plan, to-do or defect file. Follow the update rules at its top, then run `docs/tien-do/ke-hoach.py` to rebuild the HTML.
- The 3D web page source is in `web/product-3d/src/`. `index.html` is build output from `build.sh` and is not committed.

## Build and Test

Run commands from the project root.

1. After electrical or layout changes, update the PCB from the schematic. Run KiCad’s electrical and design rule checks (ERC and DRC).
2. Export the XML netlist, JSON check reports, bill of materials and placement CSVs to `fab/devkit/`. Export Gerbers and drill files to `fab/devkit/gerber/`. Preserve the existing filenames.
3. Run `python3 tests/check_devkit.py`. This standalone Python script reads the exports, so stale files can hide design changes. It checks pin assignments, boot configuration, component lists, rule reports and required fabrication files. Resolve failures before submitting.

For enclosure work, run `python3 -m pip install manifold3d numpy matplotlib` in a virtual environment. Run `python3 enclosure/enclosure.py` to check geometry and regenerate the three STL files, the preview and the KiCad 3D model. Inspect `enclosure/preview.png` for fit.

For requirement changes, edit `docs/ky-thuat/requirements.json` first. Run `python3 tests/requirements_p4.py` to refresh the existing rule rows in both Markdown files. Review the diff, including pin and MPN tables maintained separately. Include the JSON in the first review pass.

## Independent P4 test review

When changing the ESP32-P4 rules or their tests, automatically use one read-only subagent for the two-pass review in section 12 of `docs/ky-thuat/yeu-cau-kiem-thu.md`. Start with a fresh context. Give it the requirements, `docs/ky-thuat/quy-tac-espressif.md`, datasheets and exports first. Ask for expected failures before sharing the implementation. Then have the same agent check the predictions against the scripts on temporary copies and report missed faults, false positives and untested assumptions. The main agent fixes issues and reruns `python3 tests/check_devkit.py` and `python3 tests/test_checkers.py`. If subagents are unavailable, disclose that the independent review is pending.

## Coding Style and Naming

Use four spaces for Python indentation, `snake_case` for functions and `UPPER_CASE` for dimensions in millimetres. Follow existing net names such as `RS485_TX` and `LCD_BL`. Extend the existing design checker for new connections.

## Commits and Pull Requests

Use a short imperative subject such as `Align USB cutout with J1`. Describe the change, link any related issue and report the checks you ran. Include a layout screenshot or enclosure preview for physical changes and flag any fit checks that still need hardware.
