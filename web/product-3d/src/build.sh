#!/bin/sh
# Dựng lại ../index.html: sh build.sh <board.glb> <thư mục tạm> <kit.glb> [thư mục ảnh]. Cần uv, node.
# board.glb: xuất GLB của mạch bằng export_3d (MCP kicad), rồi: gltf-transform quantize ra.glb board.glb
# kit.glb: file STEP trong files.waveshare.com/wiki/ESP32-P4-NANO/ESP32-P4-Nano.zip đổi sang GLB bằng gói cascadio (tol 0.2, angular 1.2), rồi:
#   gltf-transform optimize vao.glb kit.glb --compress quantize --simplify true --simplify-error 0.0008 --simplify-ratio 0.3 --texture-compress false
# Thư mục tạm cần có schematic/ (export_schematic svg) và layers/{FCu,BCu,FMask,BMask,FSilk,BSilk,FPaste,Edge,FCrtYd,FFab}/ xuất từ KiCad dạng SVG, mỗi thư mục một lớp.
# npm i gsap@3.13.0 three@0.188.0 esbuild@0.28.2 trong thư mục tạm (tham số 2) trước khi chạy.
set -e
N=$(cd "$(dirname "$0")" && pwd); T=$(cd "$2" && pwd)
PYTHONDONTWRITEBYTECODE=1 uv run --no-project --with numpy python "$N/build_data.py" "$T/board-data.json"
uv run --no-project --with manifold3d --with numpy python -B "$N/build_enclosure.py" "$T/enclosure.json"
cp "$1" "$T/board.glb"; cp "$3" "$T/kit.glb"; cp "$N"/*.js "$T/"
uv run --no-project --with numpy python -B "$N/build_drawings.py" "$T/schematic" "$T/layers" "$T/drawings.json"
node "$N/test_power.mjs"; node "$N/test_tamper.mjs"; node "$N/test_wires.mjs" "$T/board-data.json"
node "$N/render_board.cjs" "$T/layers" "$N/../../../fab/devkit/gerber/Door_face_terminal.drl" "$T"
cd "$T" && npx esbuild main.js --bundle --minify --format=iife --charset=utf8 --loader:.glb=binary --loader:.webp=dataurl --alias:board-data=./board-data.json --alias:drawings=./drawings.json --alias:board=./board.glb --alias:kit=./kit.glb --alias:enclosure=./enclosure.json --outfile=ma.js --log-level=warning
uv run --no-project --with pillow python - "$N/page.html" ma.js "$N/../index.html" "${4:-$N/images}" <<'P'
import base64, re, sys
from pathlib import Path
from PIL import Image
h, m = open(sys.argv[1]).read(), open(sys.argv[2]).read().replace("</script", "<\\/script")
A = Path(sys.argv[4])
h = re.sub(r"@([wh]):([\w-]+)@", lambda k: str(Image.open(A / (k[2] + ".webp")).size["wh".index(k[1])]), h)
h = re.sub(r"@anh:([\w-]+)@", lambda k: "data:image/webp;base64," + base64.b64encode((A / (k[1] + ".webp")).read_bytes()).decode(), h)
open(sys.argv[3], "w").write(h.replace("/*MA*/", m))
P
ls -la "$N/../index.html"
