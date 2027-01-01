#!/usr/bin/env python3
"""Hook Stop: mạch, file xuất hoặc yêu cầu đổi thì chạy ci/run.py --profile board. Không đạt thì trả việc lại cho Claude,
mỗi trạng thái một lần để không lặp mãi. Hook không tự xuất file KiCad: việc đó phải qua MCP."""
import hashlib, json, pathlib, subprocess, sys

GOC = pathlib.Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(GOC / "tests"))
from check_devkit import MA, sha256_of, source_files

NHO = GOC / "build/board/hook-state.json"
CACH_SUA = """Board chưa đạt. Nếu NG-02 báo file xuất cũ thì làm lần lượt qua MCP kicad, luôn truyền đường dẫn devkit/ và fab/devkit/:
1. run_erc, run_drc, export_netlist, export_ipc2581, export_bom, export_gerbers, run_jobset (vị trí); giữ đúng tên file trong fab/devkit/.
2. python3 tests/check_devkit.py --ghi-ma
Lỗi khác: sửa trong KiCad qua MCP. Không nới ngưỡng hay sửa yêu cầu để cho qua. Nếu người dùng đang sửa dở hoặc cần họ quyết thì dừng và báo lại."""


def state():
    fs = [*source_files(GOC).values(), GOC / "fab/devkit" / MA, *sorted((GOC / "tests").glob("*.py")), GOC / "ci/run.py",
          *sorted((GOC / "docs/ky-thuat").glob("*.json")), *sorted((GOC / "docs/ky-thuat").glob("*.md"))]
    return hashlib.sha256("".join(f"{p}{sha256_of(p)}" for p in fs if p.is_file()).encode()).hexdigest()


def main():
    nay = state()
    try:
        cu = json.loads(NHO.read_text())
    except (OSError, ValueError):
        cu = {}
    if cu.get("state") == nay:
        if cu["rc"]:
            print(json.dumps({"systemMessage": "Board vẫn chưa đạt, xem build/board/report.html"}, ensure_ascii=False))
        return 0
    r = subprocess.run([sys.executable, "ci/run.py", "--profile", "board"], cwd=GOC, capture_output=True, text=True)
    NHO.parent.mkdir(parents=True, exist_ok=True)
    NHO.write_text(json.dumps({"state": nay, "rc": r.returncode}))
    if r.returncode:
        print(f"{CACH_SUA}\n\n{(r.stdout + r.stderr)[-6000:]}", file=sys.stderr)
        return 2
    print(json.dumps({"systemMessage": "Kiểm board: " + r.stdout.strip().splitlines()[-1]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
