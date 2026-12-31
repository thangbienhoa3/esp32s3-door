"""Đọc nguồn yêu cầu của devkit và đồng bộ hai bảng hướng dẫn."""
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = "docs/ky-thuat/requirements.json"
P4_DOC = "docs/ky-thuat/quy-tac-espressif.md"
TEST_DOC = "docs/ky-thuat/yeu-cau-kiem-thu.md"
# Danh sách phép kiểm đã triển khai, độc lập với dữ liệu đầu vào.
WIRING = set("PWR-01 PWR-02 BOOT-01 IO-01 IO-02 IO-03 ADC-01 ADC-02 UART-01 UART-02 SPI-01 USB-02 FW-01".split())
P4_STATIC = WIRING | {"PWR-04", "ADC-03"}
P4_MANUAL = set("PWR-03 EN-01 EN-02 EN-03 BOOT-02 IO-04 USB-01 PCB-01 PCB-02 PCB-03".split())
VALUES = {"PWR-02": {"C26", "C3"}, "IO-02": {"R10"}, "ADC-01": {"C21"}, "SPI-01": {"R19", "R20", "R21"}}


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"trùng khóa {key}")
        result[key] = value
    return result


def positive(x):
    return type(x) in (int, float) and math.isfinite(x) and x > 0


def valid_text(x):
    return isinstance(x, str) and bool(x.strip()) and not any(c in x for c in "|\r\n")


def read_catalog(root):
    rules = json.loads((root / CATALOG).read_text(encoding="utf-8"), object_pairs_hook=unique)
    expected = P4_STATIC | P4_MANUAL | {f"KC-{n:02}" for n in range(1, 7)}
    if not isinstance(rules, dict):
        raise ValueError("cần một bảng yêu cầu theo mã")
    if expected - rules.keys():
        raise ValueError(f"thiếu {sorted(expected - rules.keys())}")
    for code, r in rules.items():
        p4 = code in P4_STATIC | P4_MANUAL
        fields = {"severity", "source", "requirement", "verification"}
        if p4:
            fields |= {"name", "design"}
        elif not re.fullmatch(r"(NG|DB|BC|GT|TT|DR|SX|KC)-\d\d", code):
            raise ValueError(f"{code}: mã lạ")
        if (not isinstance(r, dict) or set(r) != fields
                or not all(valid_text(r[k]) for k in fields - {"design", "verification"})):
            raise ValueError(f"{code}: thiếu hoặc sai trường yêu cầu")
        v = r["verification"]
        if not isinstance(v, dict) or not all(map(valid_text, v.values())):
            raise ValueError(f"{code}: thiếu cách kiểm")
        if not p4:
            target = {"regression": "tests/test_checkers.py"} if code.startswith("KC-") else {"static": "tests/check_devkit.py"}
            if v != target or r["severity"] not in ("Chặn", "Cảnh báo"):
                raise ValueError(f"{code}: sai script hoặc mức lỗi")
            continue
        if r["severity"] != ("Chặn" if code in P4_STATIC else "Chưa phân mức") or ("static" in v) != (code in P4_STATIC):
            raise ValueError(f"{code}: sai phân loại")
        if set(v) - {"static", "hardware", "kit", "firmware", "pcb", "simulation"} or not (v.keys() & {"hardware", "kit", "firmware"}):
            raise ValueError(f"{code}: thiếu hoặc sai phương pháp xác minh")
        d = r["design"]
        keys = {"note"} | ({"pins"} if code in WIRING else set()) | ({"values_si"} if code in VALUES else set())
        keys |= {"ADC-03": {"thresholds_v", "error_v"}, "IO-02": {"gpio"}, "PWR-04": {"max_v"}}.get(code, set())
        if not isinstance(d, dict) or set(d) != keys or not valid_text(d["note"]):
            raise ValueError(f"{code}: sai trường thiết kế")
        if code in WIRING:
            pins = d["pins"]
            if not isinstance(pins, dict) or not pins or not all(valid_text(n) and valid_text(ps) for n, ps in pins.items()):
                raise ValueError(f"{code}: bảng chân không hợp lệ")
            flat = [p for group in pins.values() for p in group.split()]
            if not all(re.fullmatch(r"[A-Z]+\d+\.\d+", pin) for pin in flat):
                raise ValueError(f"{code}: sai tên chân")
            if len(set(flat)) != len(flat):
                raise ValueError(f"{code}: chân bị lặp")
        if code in VALUES:
            values = d["values_si"]
            if not isinstance(values, dict) or values.keys() != VALUES[code] or not all(map(positive, values.values())):
                raise ValueError(f"{code}: sai trị số")
    adc = rules["ADC-03"]["design"]
    t = adc["thresholds_v"]
    if not isinstance(t, list) or len(t) != 3 or not all(map(positive, t)) or not t[0] < t[1] < t[2] or not positive(adc["error_v"]):
        raise ValueError("ADC-03: sai ngưỡng hoặc sai số")
    if not positive(rules["PWR-04"]["design"]["max_v"]) or rules["IO-02"]["design"]["gpio"] != 53:
        raise ValueError("kiểm tra giới hạn PWR-04 và GPIO53 của IO-02")
    return rules


def render(text, d):
    for ref, value in d.get("values_si", {}).items():
        if ref.startswith("R"):
            unit = f"{value/1000:g} kΩ" if value >= 1000 else f"{value:g} Ω"
        else:
            unit = f"{value*1e6:g} µF" if value >= 1e-6 else f"{value*1e9:g} nF"
        text = text.replace("{" + ref + "}", unit.replace(".", ","))
    if "thresholds_v" in d:
        volts = " / ".join(f"{v:.2f}" for v in d["thresholds_v"]).replace(".", ",")
        text = text.replace("{thresholds_v}", volts).replace("{error_mv}", f'{1000*d["error_v"]:g}')
    if "max_v" in d:
        text = text.replace("{max_v}", f'{d["max_v"]:g}'.replace(".", ","))
    if "{" in text or "}" in text:
        raise ValueError(f"tham số không xác định trong {text}")
    return text


def parameters(d):
    cells = [f"{net} → {pins}" if net != "-" else f"Để trống {pins}" for net, pins in d.get("pins", {}).items()]
    for ref in d.get("values_si", {}):
        cells.append(render(ref + " {" + ref + "}", d))
    if "max_v" in d:
        cells.append(render("U3 ≤ {max_v} V", d))
    if "thresholds_v" in d:
        cells.append(render("{thresholds_v} V ±{error_mv} mV", d))
    return "<br>".join(cells)


def sync_rows(path, rules, write=False):
    p4 = path.name == Path(P4_DOC).name
    expected = P4_STATIC | P4_MANUAL if p4 else rules.keys() - P4_MANUAL
    lines = path.read_text(encoding="utf-8").splitlines()
    seen, errors = set(), []
    for i, line in enumerate(lines):
        match = re.match(r"^\s*\|\s*([A-Za-z]\w*-[^|\s]*)\s*\|", line)
        if not match:
            continue
        code = match[1]
        if code not in expected or code in seen:
            raise ValueError(f"{code}: mã lạ hoặc trùng ở dòng {i+1}")
        seen.add(code)
        r = rules[code]
        v = r["verification"]
        if p4:
            cells = [r["requirement"], render(r["design"]["note"], r["design"]), r["source"]]
        elif code in P4_STATIC:
            cells = [render(v["static"], r["design"]), parameters(r["design"]), " ".join(s for k, s in v.items() if k in ("hardware", "kit", "firmware"))]
        else:
            cells = [r["requirement"], r["severity"]]
            if code.startswith("TT-"):
                columns = line.strip().strip("|").split("|")
                if len(columns) != 4:
                    raise ValueError(f"{code}: cần 4 cột để giữ nguyên kết quả cũ")
                cells.insert(1, columns[2].strip())
        row = "| " + " | ".join([code, *cells]) + " |"
        if line != row:
            errors.append(f"{path.name}: {code} khác {CATALOG}")
            lines[i] = row
    if expected - seen:
        raise ValueError(f"{path.name}: thiếu {sorted(expected - seen)}")
    if write and errors:
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return errors


if __name__ == "__main__":
    data = read_catalog(ROOT)
    for doc in (P4_DOC, TEST_DOC):
        sync_rows(ROOT / doc, data)
    for doc in (P4_DOC, TEST_DOC):
        print(doc, len(sync_rows(ROOT / doc, data, write=True)), "dòng cập nhật")
