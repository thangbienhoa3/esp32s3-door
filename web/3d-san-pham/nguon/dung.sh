#!/bin/sh
# Dựng lại ../index.html: sh dung.sh <board.glb> <thư mục tạm> <kit.glb> [thư mục ảnh]. Cần uv, node.
# board.glb: xuất GLB của mạch bằng export_3d (MCP kicad), rồi: gltf-transform quantize ra.glb board.glb
# kit.glb: file STEP trong files.waveshare.com/wiki/ESP32-P4-NANO/ESP32-P4-Nano.zip đổi sang GLB bằng gói cascadio (tol 0.2, angular 1.2), rồi:
#   gltf-transform optimize vao.glb kit.glb --compress quantize --simplify true --simplify-error 0.0008 --simplify-ratio 0.3 --texture-compress false
# Thư mục tạm cần có so-do/ (export_schematic svg) và lop/{FCu,BCu,FMask,BMask,FSilk,BSilk,FPaste,Edge,FCrtYd,FFab}/ xuất từ KiCad dạng SVG, mỗi thư mục một lớp.
# npm i gsap@3.13.0 three@0.188.0 esbuild@0.28.2 trong thư mục tạm (tham số 2) trước khi chạy.
set -e
N=$(cd "$(dirname "$0")" && pwd); T=$(cd "$2" && pwd)
PYTHONDONTWRITEBYTECODE=1 uv run --no-project --with numpy python "$N/du_lieu.py" "$T/du-lieu.json"
uv run --no-project --with manifold3d --with numpy python -B "$N/vo.py" "$T/vo.json"
cp "$1" "$T/board.glb"; cp "$3" "$T/kit.glb"; cp "$N"/*.js "$T/"
uv run --no-project --with numpy python -B "$N/ban_ve.py" "$T/so-do" "$T/lop" "$T/ban-ve.json"
node "$N/thu_dien.mjs"; node "$N/thu_tamper.mjs"
node "$N/mat_board.cjs" "$T/lop" "$N/../../../fab/devkit/gerber/Door_face_terminal.drl" "$T"
cd "$T" && npx esbuild trang.js --bundle --minify --format=iife --charset=utf8 --loader:.glb=binary --loader:.webp=dataurl --alias:du-lieu=./du-lieu.json --alias:ban-ve=./ban-ve.json --alias:board=./board.glb --alias:kit=./kit.glb --alias:vo=./vo.json --outfile=ma.js --log-level=warning
uv run --no-project --with pillow python - "$N/trang.html" ma.js "$N/../index.html" "${4:-$N/anh}" <<'P'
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
