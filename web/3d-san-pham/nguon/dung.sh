#!/bin/sh
# Dựng lại ../index.html. Cần uv, node và mô hình board .glb xuất từ KiCad (tham số 1).
# Thư mục tạm cần có so-do/ (export_schematic svg) và lop/{FCu,BCu,FMask,BMask,FSilk,BSilk,FPaste,Edge,FCrtYd,FFab}/ xuất từ KiCad dạng SVG, mỗi thư mục một lớp.
# npm i gsap@3.13.0 three@0.188.0 esbuild@0.28.2 trong thư mục tạm (tham số 2) trước khi chạy.
set -e
N=$(cd "$(dirname "$0")" && pwd); T=$(cd "$2" && pwd)
PYTHONDONTWRITEBYTECODE=1 uv run --no-project --with manifold3d --with numpy --with pillow --with matplotlib python "$N/du_lieu.py" "$T/du-lieu.json"
cp "$1" "$T/board.glb"; cp "$N/trang.js" "$N/tamper.js" "$N/dien.js" "$N/manhinh.js" "$N/dien_tinh.js" "$N/banve.js" "$N/ke.js" "$T/"
uv run --no-project --with numpy python -B "$N/ban_ve.py" "$T/so-do" "$T/lop" "$T/ban-ve.json"
node "$N/thu_dien.mjs"
node "$N/mat_board.cjs" "$T/lop" "$N/../../../fab/devkit/gerber/Door_face_terminal.drl" "$T"
cd "$T" && npx esbuild trang.js --bundle --minify --format=iife --charset=utf8 --loader:.glb=binary --loader:.webp=dataurl --alias:du-lieu=./du-lieu.json --alias:ban-ve=./ban-ve.json --alias:board=./board.glb --outfile=ma.js --log-level=warning
python3 - "$N/trang.html" ma.js "$N/../index.html" <<'P'
import base64, re, sys
from pathlib import Path
h, m = open(sys.argv[1]).read(), open(sys.argv[2]).read().replace("</script", "<\\/script")
A = Path(sys.argv[1]).parent / "anh"
h = re.sub(r"@anh:([\w-]+)@", lambda k: "data:image/webp;base64," + base64.b64encode((A / (k[1] + ".webp")).read_bytes()).decode(), h)
open(sys.argv[3], "w").write(h.replace("/*MA*/", m))
P
ls -la "$N/../index.html"
