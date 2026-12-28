#!/bin/bash
# Chặn đọc/sửa trực tiếp file KiCad và kicad-cli; chỉ dùng MCP kicad (xem ../CLAUDE.md).
in=$(cat)
tool=$(jq -r '.tool_name' <<<"$in")
re='\.kicad_(sch|pcb|sym|mod|pro)\b'
if [ "$tool" = Bash ]; then
  cmd=$(jq -r '.tool_input.command' <<<"$in")
  if grep -q 'kicad-cli' <<<"$cmd"; then
    echo "Cấm chạy kicad-cli: dùng tool MCP kicad (run_erc/run_drc/export_*)." >&2; exit 2
  fi
  # shortcut: chỉ xét từ đầu tiên, lệnh ghép "cp ...; cat x.kicad_pcb" lọt qua; siết lại nếu thấy bị lách.
  if grep -qE "$re" <<<"$cmd" && ! grep -qE '^[[:space:]]*(cp|mv|ls|mkdir)[[:space:]]' <<<"$cmd"; then
    echo "Cấm đụng trực tiếp file .kicad_*: chỉ cp/mv/ls được; còn lại dùng tool MCP kicad." >&2; exit 2
  fi
else
  f=$(jq -r '.tool_input.file_path // empty' <<<"$in")
  if grep -qE "$re" <<<"$f"; then
    echo "Cấm $tool trực tiếp $f: dùng tool MCP kicad." >&2; exit 2
  fi
fi
exit 0
