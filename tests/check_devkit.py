"""Kiểm `devkit/` theo docs/ky-thuat/yeu-cau-kiem-thu.md (nhóm 1–8, phần tĩnh). Chỉ đọc file xuất trong fab/devkit/.

Kiểm:                  python3 tests/check_devkit.py
Ngay sau khi xuất lại: python3 tests/check_devkit.py --ghi-ma
Kiểm một bản sao:      python3 tests/check_devkit.py --root THU_MUC
Mã thoát 0 khi không có lỗi mức Chặn; cảnh báo không làm đổi mã thoát."""
import argparse, csv, hashlib, json, math, pathlib, re, sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

import copper
from requirements_p4 import CATALOG, P4_DOC, TEST_DOC, P4_STATIC, P4_MANUAL, read_catalog, sync_rows
from copper import KHONG_NET, local_tag

TEN = "Door_face_terminal"
FILE = {"net": f"{TEN}.xml", "pcb": f"{TEN}-ipc2581.xml", "bom": f"{TEN}-bom.csv",
        "pos": f"{TEN}-pos.csv", "erc": f"{TEN}-erc.json", "drc": f"{TEN}-drc.json"}
MA = "nguon.sha256"
# Đuôi file và chức năng phải ghi bên trong file (SX-08)
LOP = {"-F_Cu.gtl": "Copper,L1,Top", "-B_Cu.gbl": "Copper,L2,Bot", "-F_Mask.gts": "Soldermask,Top", "-B_Mask.gbs": "Soldermask,Bot",
       "-F_Paste.gtp": "Paste,Top", "-F_Silkscreen.gto": "Legend,Top", "-B_Silkscreen.gbo": "Legend,Bot", "-Edge_Cuts.gm1": "Profile,NP"}
GERBER = [f"gerber/{TEN}{x}" for x in LOP]
KHOAN, VIEC = f"gerber/{TEN}.drl", f"gerber/{TEN}-job.gbrjob"
XUAT_KICAD = [*FILE.values(), *GERBER, KHOAN, VIEC]
# File đặt hàn ở JLCPCB, --ghi-ma sinh ra từ netlist và file vị trí (SX-09)
JLC_BOM, JLC_CPL = f"{TEN}-bom-jlcpcb.csv", f"{TEN}-cpl-jlcpcb.csv"
BO_XUAT = [*XUAT_KICAD, JLC_BOM, JLC_CPL]
NGUON_VAO_MAX = 15.0  # người dùng chốt 28/12/2026
LO_VIT = {"H1", "H2", "H3"}
# Điện áp ra (thấp nhất, cao nhất) theo MPN. Trang datasheet: xem mục 5 của file yêu cầu
# LMR33630ADDAR: đây là điện áp hồi tiếp VFB, điện áp ra còn nhân với R25, R26
IC_NGUON = {"AMS1117-3.3": (3.201, 3.399), "LMR33630ADDAR": (0.985, 1.015)}
NGUON_TU = {"+3V3": ("U3", "2", "+3V3"), "+5V": ("U5", "5", "FB_5V")}  # IC, chân và net của chân đó
# Chân kit phải để trống, lấy từ sơ đồ ESP32-P4-NANO chứ không từ bảng 3.1
CHAN_CAM = {("J10", p): g for p, g in (("1", "3V3"), ("8", "GPIO37"), ("10", "GPIO38"), ("17", "3V3"), ("18", "GPIO24"), ("19", "GPIO25"), ("26", "GPIO36"))}
CHAN_CAM.update({("J12", p): g for p, g in (("2", "LDO_VO4"), ("5", "3V3"), ("6", "GPIO0"), ("8", "GPIO1"), ("12", "GPIO6"), ("13", "GPIO54"), ("15", "GPIO47"), ("16", "GPIO48"),
                                           ("17", "GPIO46"), ("19", "GPIO45"), ("20", "C6_U0RXD"), ("21", "C6_IO12"), ("22", "C6_U0TXD"), ("23", "C6_IO13"), ("24", "C6_IO9"))})
GPIO_KIT = [("J10", p) for p in ("3", "5", "7", "11", "12", "13", "15", "16", "21", "22", "23", "24")] + [("J12", p) for p in ("9", "11", "14")]
KHONG_LAP = {"R22", "C23"}
# Phép kiểm đang tắt ngày 28/12/2026; tắt thêm là lỗi (DR-04)
DA_TAT = {"erc": {"single_global_label", "four_way_junction", "simulation_model_issue", "footprint_filter"},
          "drc": {"courtyards_overlap", "missing_courtyard", "malformed_courtyard", "track_not_centered_on_via", "tuning_profile_track_geometries",
                  "footprint_filters_mismatch", "pth_inside_courtyard", "npth_inside_courtyard", "footprint_type_mismatch"}}
RONG_KHAC, THAT_MAX = 0.2, 2.0  # mm (DR-06)
# Điện áp cao nhất của net có tụ (SX-05)
AP_MAX = {"GND": 0, "12V_IN": 15, "12V_P": 15, "VIN": 15, "SNUB": 15, "+5V": 5.261, "+3V3": 3.399, "LCD_VCC": 3.399, "TAMPER": 3.399,
          "VCC_5V": 5.5, "RS485_TERM": 15, "RS485_B": 15}  # VCC: LMR33630 tr. 6; RS485_*: đấu nhầm 12 V
AP_BST = 6.0  # BST so với SW, LMR33630 tr. 6 cho tối đa 5,5 V
AP_SAMSUNG = {"R": 4, "Q": 6.3, "P": 10, "O": 16, "A": 25, "L": 35, "B": 50, "C": 100}
AP_YAGEO = {"5": 6.3, "6": 10, "7": 16, "8": 25, "9": 50, "0": 100}
# Điện áp kẹp theo loại, SMBJ tr. 2 (SX-06)
KEP = {"SMBJ12CA": 19.9, "SMBJ13CA": 21.5, "SMBJ14CA": 23.2, "SMBJ15CA": 24.4, "SMBJ16CA": 26.0, "SMBJ17CA": 27.6, "SMBJ18CA": 29.2, "SMBJ19CA": 30.8, "SMBJ20CA": 32.4, "SMBJ22CA": 35.5}
# (mẫu MPN, đầu tên footprint) (SX-07)
CO = [(r"0603WA", "R0603"), (r"CL10|CC0603", "C0603"), (r"CL21", "C0805"), (r"CL31", "C1206"), (r"MPZ2012", "L0805"),
      (r"SSL34$", "SMA_"), (r"SMBJ", "SMB_"), (r"SM712$", "SOT-23-3_"), (r"AMS1117-", "SOT-223-3_"),
      (r"LMR33630ADDA", "SOIC-8-1EP_3.9x4.9mm"), (r"SP3485EN-L", "SOIC-8_U"), (r"TPS26600PWP", "HTSSOP-16-1EP_4.4x5mm"), (r"SWPA6045S", "IND-SMD_L6.0-W6.0_SWPA6045S"),
      (r"XF2M-1415-1A", "FPC-SMD_14P-P0.50_XF2M-1415-1A"),
      (r"WJ15EDGRC-3\.81-04P", "CONN-TH_WJ15EDGRC-3.81-4P"), (r"B2B-PH-K-S", "CONN-TH_B2B-PH-K-S"), (r"B4B-PH-K-S", "JST_PH_B4B-PH-K_"),
      (r"ZX-IDC2\.54-2-13PZZ$", "IDC-Header_2x13_P2.54mm_Vertical"), (r"BSMD1206-", "Fuse_1206_3216Metric")]


class CannotCompute(Exception):
    pass


def nominal_voltage(n):
    """Đọc tên nguồn như 5V, 5V0, 4V2, 4.2V."""
    ap = [float(a if "." in a else f"{a}.{b}0") for a, b in re.findall(r"(\d+(?:\.\d+)?)V(\d*)", n)]
    return max(ap, default=0)


def is_high_voltage_net(n):
    return n in ("VIN", "VBUS", "SW", "BST", "SNUB") or nominal_voltage(n) >= 4


def sha256_of(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def source_files(root):
    """Mọi file trong devkit/ và fab/devkit/. Trong devkit/ bỏ file KiCad tự sinh khi mở, trong fab/devkit/ thì không bỏ gì."""
    ra = {}
    for d in ("devkit", "fab/devkit"):
        for p in sorted((root / d).rglob("*")):
            r = str(p.relative_to(root))
            tu_sinh = d == "devkit" and (p.suffix in (".kicad_prl", ".lck") or "-backups/" in r or "/.history/" in r)
            if p.is_file() and not tu_sinh and p.name != ".DS_Store" and r != f"fab/devkit/{MA}":
                ra[r] = p
    return ra


def unexpected_files(fs):
    return [r for r in fs if r.startswith("fab/") and r not in {f"fab/devkit/{f}" for f in BO_XUAT}]


def record_hashes(root):
    fs = source_files(root)
    xuat = [root / "fab/devkit" / f for f in XUAT_KICAD]
    thieu = [p.name for p in xuat if not p.is_file()]
    if thieu:
        sys.exit(f"Chưa ghi mã: thiếu {', '.join(thieu)}")
    if unexpected_files(fs):
        sys.exit(f"Chưa ghi mã: có file lạ {', '.join(unexpected_files(fs))}")
    moi_nhat = max(p.stat().st_mtime for r, p in fs.items() if r.startswith("devkit/"))
    cu = [p.name for p in xuat if p.stat().st_mtime < moi_nhat]
    if cu:
        sys.exit(f"Chưa ghi mã: {', '.join(cu)} cũ hơn file thiết kế. Xuất lại qua MCP trước")
    if thieu := write_jlc(root):
        sys.exit(f"Chưa ghi mã: thiếu mã LCSC ở {', '.join(thieu)}")
    write_hashes(root)


def write_jlc(root):
    """Ghi BOM và file vị trí theo mẫu JLCPCB, chỉ gồm linh kiện cần lắp. Trả về các linh kiện thiếu mã LCSC."""
    fab = root / "fab/devkit"
    lk = {r: x for r, x in read_netlist(fab / FILE["net"])[0].items() if x["lap"]}
    pos = read_csv(fab / FILE["pos"], "Ref")
    nhom = defaultdict(list)
    for r, x in lk.items():
        nhom[x["MPN"] or "", re.sub(r"_[A-Z]+\d+$", "", x["fp"].split(":")[-1]), x["LCSC"] or ""].append(r)
    bom = [(m, ",".join(sorted(rs, key=lambda r: (r.rstrip("0123456789"), len(r), r))), fp, ma) for (m, fp, ma), rs in nhom.items()]
    for f, dau, hang in ((JLC_BOM, ("Comment", "Designator", "Footprint", "JLCPCB Part #"), sorted(bom, key=lambda h: h[1])),
                         (JLC_CPL, ("Designator", "Mid X", "Mid Y", "Layer", "Rotation"),
                          [(h["Ref"], h["PosX"], h["PosY"], h["Side"].capitalize(), h["Rot"]) for h in pos])):
        with (fab / f).open("w", newline="", encoding="utf-8") as o:
            csv.writer(o).writerows([dau, *hang])
    return sorted(r for r, x in lk.items() if not x["LCSC"])


def write_hashes(root):
    (root / "fab/devkit" / MA).write_text("".join(f"{sha256_of(p)}  {r}\n" for r, p in source_files(root).items()))


def table_rows(t, dau, cuoi):
    """Các hàng dữ liệu của bảng markdown nằm giữa hai mốc."""
    if t.count(dau) != 1 or cuoi not in t.split(dau)[1]:
        raise ValueError(f"file yêu cầu không có đúng một mục '{dau}'")
    doan = dau + t.split(dau)[1].split(cuoi)[0]
    hang = [[c.strip() for c in l.strip().strip("|").split("|")] for l in doan.splitlines() if l.startswith("|")]
    i = next(i for i, h in enumerate(hang) if set("".join(h)) <= set("-:"))
    return hang[i + 1:]


def read_requirements(root):
    t = (root / "docs/ky-thuat/yeu-cau-kiem-thu.md").read_text(encoding="utf-8")
    muc = dict(re.findall(r"^\| ((?:NG|DB|BC|GT|TT|DR|SX)-\d\d) \|.*\| (Chặn|Cảnh báo) \|$", t, re.M))
    chan, mpn, tri = {}, {}, {}
    for h in table_rows(t, "### 3.1.", "### 3.3."):
        chan["J10", h[0]] = h[2]
        chan["J12", h[0]] = h[4]
    for h in table_rows(t, "### 3.3.", "### 3.4."):
        chan.update({("J3", h[i]): h[i + 1] for i in range(0, 8, 2) if h[i]})
    for h in table_rows(t, "### 3.4.", "## 4."):
        chan.update({(h[0], c.split("=")[0]): c.split("=")[1] for c in h[1].split()})
    for h in table_rows(t, "| Ref | MPN | Giá trị |", "| Ref nhiều chân"):
        mpn[h[0]], tri[h[0]], chan[h[0], "1"], chan[h[0], "2"] = h[1:5]
    for h in table_rows(t, "| Ref nhiều chân | MPN |", "## 5."):
        mpn[h[0]] = h[1]
    rong = {h[0]: float(h[1].replace(",", ".")) for h in table_rows(t, "| Net | Rộng tối thiểu, mm |", "Net khác")}
    return muc, chan, mpn, tri, rong


def read_netlist(p):
    r = ET.parse(p).getroot()
    so_chan = {(l.get("lib"), l.get("part")): len(l.findall("pins/pin")) for l in r.iter("libpart")}
    lk = {}
    for c in r.findall("components/comp"):
        s = c.find("libsource")
        f = {x.get("name"): x.text for x in c.iter("field")}
        lk[c.get("ref")] = {"gia_tri": c.findtext("value"), "MPN": f.get("MPN"), "LCSC": f.get("LCSC"),
                            "lap": all(x.get("name") != "dnp" for x in c.findall("property")),
                            "fp": c.findtext("footprint") or "", "so_chan": so_chan.get((s.get("lib"), s.get("part")), 0)}
    net = defaultdict(set)
    for n in r.findall("nets/net"):
        for x in n.findall("node"):
            net[x.get("ref"), x.get("pin")].add(n.get("name"))
    nguon = r.findtext("design/source") or ""
    trang = {s.get("name") for s in r.iter("sheet")}
    if not lk or not net or not trang:
        raise ValueError("không có linh kiện, net hoặc trang")
    if not nguon.endswith(f"devkit/{TEN}.kicad_sch"):
        raise ValueError(f"xuất từ {nguon}, không phải devkit/")
    return lk, dict(net), trang


def read_pcb(p):
    """[(ref, part, MPN)] và {(ref, chân): tập net}. Chỉ xét lớp đồng; pad đồng không có net được ghi là KHONG_NET."""
    r = ET.parse(p).getroot()
    mpn = {}
    for b in r.iter():
        if local_tag(b) == "BomItem":
            m = next((x.get("textualCharacteristicValue") for x in b.iter() if x.get("textualCharacteristicName") == "MPN"), None)
            mpn.update({x.get("name"): m for x in b if local_tag(x) == "RefDes"})
    lk, vi_tri = [], {}
    for e in r.iter():
        if local_tag(e) == "Component":
            ref = e.get("refDes")
            lk.append((ref, e.get("part"), mpn.get(ref)))
            con = {local_tag(x): x for x in e}
            vi_tri[ref] = (float(con["Location"].get("x")), float(con["Location"].get("y")),
                           float(con["Xform"].get("rotation", 0)) if "Xform" in con else 0.0, e.get("layerRef"))
    net = defaultdict(set)
    for lop in r.iter():
        if local_tag(lop) == "LayerFeature" and lop.get("layerRef", "").endswith(".Cu"):
            for s in lop:
                for x in s.iter():
                    if local_tag(x) == "PinRef":
                        net[x.get("componentRef"), x.get("pin")].add(s.get("net") or KHONG_NET)
    if not lk or not net:
        raise ValueError("không có linh kiện hoặc chân")
    lo = Counter(f"{float(h.get('diameter')):.3f}" for h in r.iter() if local_tag(h) == "Hole")
    return lk, dict(net), vi_tri, lo, r


def read_csv(p, cot):
    h = list(csv.DictReader(p.read_text(encoding="utf-8-sig").splitlines()))
    if not h or cot not in h[0]:
        raise ValueError(f"không có dữ liệu ở cột {cot}")
    if lech := [x[cot] for x in h if None in x or None in x.values()]:
        raise ValueError(f"dòng thừa hoặc thiếu cột: {lech}")
    return h


def read_json(p, nguon, du_muc):
    d = json.loads(p.read_text())
    if d.get("source") != nguon or not du_muc(d):
        raise ValueError(f"thiếu mục kết quả hoặc không phải báo cáo của {nguon}")
    return d


def decode_mpn(mpn):
    """(loại, trị số, sai số) từ MPN; R theo ohm, C theo farad."""
    if m := re.fullmatch(r"0603WA([FJ])(\d{3})([0-9JKL])T5E", mpn or ""):
        mu = {"J": -1, "K": -2, "L": -3}.get(m[3])
        return "R", int(m[2]) * 10.0 ** (int(m[3]) if mu is None else mu), {"F": .01, "J": .05}[m[1]]
    if m := re.fullmatch(r"CL\d\d[A-Z](\d\d)(\d)([KM])\w+", mpn or ""):
        return "C", int(m[1]) * 10.0 ** int(m[2]) * 1e-12, {"K": .1, "M": .2}[m[3]]
    if m := re.fullmatch(r"CC0603([KM])RX7R\dBB(\d\d)(\d)", mpn or ""):
        return "C", int(m[2]) * 10.0 ** int(m[3]) * 1e-12, {"K": .1, "M": .2}[m[1]]
    return None


def voltage_rating(mpn):
    """Điện áp chịu của tụ theo mã trong MPN."""
    if m := re.fullmatch(r"CL\d\d[A-Z]\d{3}[KM]([A-Z])\w+", mpn or ""):
        return AP_SAMSUNG.get(m[1])
    if m := re.fullmatch(r"CC0603[KM]RX7R(\d)BB\d{3}", mpn or ""):
        return AP_YAGEO.get(m[1])
    return None


def read_drill(p):
    """{đường kính: số lỗ} của file khoan Excellon."""
    co, dem, dang = {}, Counter(), None
    dong_chu = p.read_text().splitlines()
    if "METRIC" not in dong_chu:
        raise ValueError("không ghi đơn vị METRIC")
    for l in dong_chu:
        if m := re.fullmatch(r"T(\d+)C([\d.]+)", l):
            co[m[1]] = f"{float(m[2]):.3f}"
        elif m := re.fullmatch(r"T(\d+)", l):
            dang = co.get(m[1])
        elif l.startswith("X"):
            dem[dang] += 1
    return dem


def parse_value(s):
    m = re.fullmatch(r"([\d,]+) ([pnµkM]?)(Ω|F)", s or "")
    if not m:
        return None
    return ("R" if m[3] == "Ω" else "C"), float(m[1].replace(",", ".")) * {"p": 1e-12, "n": 1e-9, "µ": 1e-6, "": 1, "k": 1e3, "M": 1e6}[m[2]]


def tamper_levels(r3, r12, r13, vdd=IC_NGUON["AMS1117-3.3"]):
    """{trạng thái: (thấp nhất, cao nhất)}; mỗi trở là (ohm, sai số)."""
    ra = {"cả hai nhả": vdd}
    for ten, nhanh in (("cả hai nhấn", (r12, r13)), ("chỉ J7 nhấn", (r13,)), ("chỉ J6 nhấn", (r12,))):
        muc = []
        for dau, v in ((-1, vdd[0]), (1, vdd[1])):
            duoi = 1 / sum(1 / (r * (1 + dau * s)) for r, s in nhanh)
            muc.append(v * duoi / (duoi + r3[0] * (1 - dau * r3[1])))
        ra[ten] = tuple(muc)
    return ra


def p4_wiring(parts, nets, rules):
    errors = defaultdict(list)
    counts = Counter(n for names in nets.values() for n in names)
    for code in sorted(P4_STATIC):
        design = rules[code]["design"]
        groups = design.get("pins", {})
        for target, pins in groups.items():
            for pin in pins.split():
                ref, number = pin.split(".")
                names = nets.get((ref, number), set())
                if not parts.get(ref, {}).get("lap"):
                    errors[code].append(f"{ref} thiếu hoặc không lắp")
                if target == "-":
                    if len(names) != 1 or not all(n.startswith("unconnected-") and counts[n] == 1 for n in names):
                        errors[code].append(f"{pin} phải để trống, thấy {sorted(names)}")
                elif names != {target}:
                    errors[code].append(f"{pin} cần {target}, thấy {sorted(names)}")
        for ref, value in design.get("values_si", {}).items():
            actual = decode_mpn(parts.get(ref, {}).get("MPN"))
            if not actual or actual[0] != ref[0] or not math.isclose(actual[1], value):
                errors[code].append(f"{ref} cần {value:g} {'F' if ref[0] == 'C' else 'Ω'}")
    return errors


def adc_thresholds(levels, design):
    thresholds, error = design["thresholds_v"], design["error_v"]
    errors = []
    states = ("cả hai nhấn", "chỉ J7 nhấn", "chỉ J6 nhấn", "cả hai nhả")
    for state, low, high in zip(states, (0, *thresholds), (*thresholds, math.inf)):
        a, b = levels[state]
        # Khi cả hai nhả, ADC có thể bão hòa nhưng vẫn phải vượt ngưỡng cuối.
        if not (low <= a - error and a <= b and b + error < high):
            errors.append(f"{state}: {a:.3f}–{b:.3f} V ±{error*1000:g} mV vượt khoảng [{low:g}, {high:g}) V")
    return errors


def run_checks(root):
    """Trả về (muc, loi, xong): mức của từng mã, lỗi theo mã, các mã đã kiểm."""
    root = pathlib.Path(root)
    fab = root / "fab/devkit"
    loi, xong = defaultdict(list), set()
    doc = CATALOG
    try:
        rules = read_catalog(root)
        for doc in (P4_DOC, TEST_DOC):
            loi["NG-01"] += sync_rows(root / doc, rules)
        muc, chan, mpn, tri, rong_min = read_requirements(root)
    except (OSError, ValueError, TypeError, IndexError, OverflowError, StopIteration) as e:
        loi["NG-01"].append(f"{doc}: {e}")
        return {"NG-01": "Chặn"}, loi, {"NG-01"}
    muc.update({code: r["severity"] for code, r in rules.items() if "static" in r["verification"]})

    # 1. Nguồn gốc
    xong |= {"NG-01", "NG-02", "NG-03"}
    du = {}
    doc = {"net": read_netlist, "pcb": read_pcb, "bom": lambda p: read_csv(p, "Refs"), "pos": lambda p: read_csv(p, "Ref"),
           "erc": lambda p: read_json(p, f"{TEN}.kicad_sch",
                                     lambda d: d.get("sheets") and all(isinstance(s.get("violations"), list) for s in d["sheets"])),
           "drc": lambda p: read_json(p, f"{TEN}.kicad_pcb",
                                     lambda d: all(isinstance(d.get(k), list) for k in ("violations", "unconnected_items", "schematic_parity")))}
    for k, ham in doc.items():
        try:
            du[k] = ham(fab / FILE[k])
        except Exception as e:  # file hỏng kiểu nào cũng phải thành lỗi, không được bỏ qua
            loi["NG-01"].append(f"{FILE[k]}: {type(e).__name__}: {e}")
    co = source_files(root)
    try:
        ghi = dict(reversed(l.split("  ", 1)) for l in (fab / MA).read_text().splitlines())
    except (OSError, ValueError) as e:
        ghi = {}
        loi["NG-02"].append(f"không đọc được {MA}: {e}")
    loi["NG-03"] += [f"{r}: file lạ, không thuộc bộ xuất" for r in unexpected_files(co)]
    for r in sorted(set(co) | set(ghi)):
        ma = "NG-03" if r.startswith("fab/") else "NG-02"
        if r not in ghi:
            loi[ma].append(f"{r}: không có trong danh sách mã")
        elif r not in co:
            loi[ma].append(f"{r}: đã mất")
        elif sha256_of(co[r]) != ghi[r]:
            loi[ma].append(f"{r}: đã đổi sau khi xuất")
    if "net" not in du or "pcb" not in du:
        return muc, loi, xong

    lk, net_s, trang = du["net"]
    lk_p, net_p, vi_tri, lo, cay = du["pcb"]
    n1 = {k: min(v) for k, v in net_s.items()}
    nc = lambda n: n is not None and n.startswith("unconnected-")

    # 2. Sơ đồ khớp PCB
    xong |= {"DB-01", "DB-02", "DB-03", "DB-04"}
    dem = Counter(r for r, *_ in lk_p)
    part = {r: (p, m) for r, p, m in lk_p}
    loi["DB-01"] += [f"{r}: có trên sơ đồ, không có trên PCB" for r in sorted(set(lk) - set(dem))]
    loi["DB-01"] += [f"{r}: có trên PCB, không có trên sơ đồ" for r in sorted(set(dem) - set(lk) - LO_VIT)]
    loi["DB-01"] += [f"{r}: xuất hiện {c} lần trên PCB" for r, c in dem.items() if c > 1]
    so = 0
    for k in sorted(set(net_s) | {k for k in net_p if k[0] not in LO_VIT}):
        a, b = net_s.get(k, set()), net_p.get(k, set())
        so += bool(a and b)
        if a != b or len(a) != 1:
            loi["DB-02"].append(f"{k[0]}.{k[1]}: sơ đồ {sorted(a) or 'không có'}, PCB {sorted(b) or 'không có'}")
    for r in sorted(set(lk) & set(part)):
        muon = (f"cuprio_{lk[r]['fp'].split(':')[-1]}_{lk[r]['gia_tri']}", lk[r]["MPN"])
        if part[r] != muon:
            loi["DB-03"].append(f"{r}: sơ đồ {muon}, PCB {part[r]}")
    tong = sum(c["so_chan"] for c in lk.values())
    if so != tong or not so:
        loi["DB-04"].append(f"so được {so} chân, thư viện sơ đồ có {tong} chân")

    # 3. Bảng chân
    xong |= {"BC-01", "BC-02", "BC-03"}
    dung_net = Counter(n for v in net_s.values() for n in v)
    trong = lambda k: k in n1 and nc(n1[k]) and dung_net[n1[k]] == 1
    for k, m in chan.items():
        if not trong(k) if m == "-" else net_s.get(k) != {m}:
            loi["BC-01"].append(f"{k[0]}.{k[1]} = {'/'.join(sorted(net_s.get(k, ['không có chân này'])))}, cần {'để trống' if m == '-' else m}")
    loi["BC-02"] += [f"{r}.{p}: không có trong bảng" for r, p in sorted(set(n1) - set(chan))]
    loi["BC-02"] += [f"{r}.{p}: có trong bảng, không có trong netlist" for r, p in sorted(set(chan) - set(n1))]
    loi["BC-02"] += [f"{r}: linh kiện {'không có trong bảng' if r in lk else 'bị thiếu'}" for r in sorted(set(lk) ^ set(mpn))]
    loi["BC-03"] += [f"{k[0]}.{k[1]} ({g}) = {n1.get(k)}, phải để trống" for k, g in CHAN_CAM.items() if not trong(k)]

    # 4. Giá trị, cực tính, kéo lên
    xong |= {f"GT-0{i}" for i in range(1, 7)}
    for r in sorted(set(lk) & set(mpn)):
        if {lk[r]["gia_tri"], lk[r]["MPN"]} != {mpn[r]}:
            loi["GT-01"].append(f"{r}: Value {lk[r]['gia_tri']}, MPN {lk[r]['MPN']}, cần {mpn[r]}")
    for r in sorted(lk):
        g = decode_mpn(lk[r]["MPN"])
        if g or re.match(r"[RC]\d", r):
            can = parse_value(tri.get(r))
            if not g or not can or g[0] != can[0] or not math.isclose(g[1], can[1], rel_tol=1e-6, abs_tol=1e-15):
                loi["GT-02"].append(f"{r}: {lk[r]['MPN']} giải mã ra {g and g[1]}, bảng ghi '{tri.get(r)}'")
    cua = defaultdict(list)
    for (r, p), n in sorted(n1.items()):
        cua[r].append(n)
    hai = {r: v for r, v in cua.items() if len(v) == 2}
    loi["GT-03"] += [f"{r}: hai đầu cùng net {v[0]}" for r, v in hai.items() if v[0] == v[1]]
    for r, k, a in (("D3", "KIT_5V", "+5V"),):
        if (n1.get((r, "1")), n1.get((r, "2"))) != (k, a):
            loi["GT-04"].append(f"{r}: cực âm {n1.get((r, '1'))}, cực dương {n1.get((r, '2'))}; cần {k}, {a}")
    # Đi qua trở, hạt ferrite, cuộn cảm, diode; dừng ở đất và nguồn an toàn
    noi = defaultdict(list)
    for r, (a, b) in hai.items():
        if re.match(r"(R|FB|L|D)\d", r):
            noi[a].append((b, r))
            noi[b].append((a, r))
    for k in GPIO_KIT:
        hang, da = [(n1.get(k), "nối thẳng")], set()
        while hang:
            n, qua = hang.pop()
            if n is None or n in da:
                continue
            da.add(n)
            if is_high_voltage_net(n):
                loi["GT-05"].append(f"{k[0]}.{k[1]} ({n1[k]}) tới {n}, qua {qua}")
            elif n not in ("GND", "+3V3"):
                if nominal_voltage(n) > 3.3:
                    loi["PWR-04"].append(f"{k[0]}.{k[1]} tới {n}, qua {qua}")
                hang += noi[n]
    cap = [(lk[r]["MPN"], lk[r]["LCSC"]) for r in sorted(lk) if lk[r]["LCSC"]]
    for i, ten in ((0, "MPN"), (1, "LCSC")):
        nhom = defaultdict(set)
        for c in cap:
            nhom[c[i]].add(str(c[1 - i]))
        loi["GT-06"] += [f"{ten} {a} ứng với nhiều mã: {', '.join(sorted(b))}" for a, b in nhom.items() if len(b) > 1]

    # 5. Tính toán
    # Từ đây chỉ tính linh kiện có lắp
    n1 = {k: n for k, n in n1.items() if lk.get(k[0], {}).get("lap")}
    hai = {r: v for r, v in hai.items() if lk.get(r, {}).get("lap")}

    def supply_range(net):
        """Dải điện áp của net, lần theo FB* (hạt ferrite hoặc 0 Ω) về IC nguồn."""
        hang, da = [net], set()
        while hang:
            n = hang.pop()
            if n in NGUON_TU:
                ic, chan_ic, net_ic = NGUON_TU[n]
                m = lk.get(ic, {}).get("MPN")
                if m not in IC_NGUON:
                    raise CannotCompute(f"không có số liệu cho {ic} = {m}")
                if n1.get((ic, chan_ic)) != net_ic or n == "+5V" and (n1.get((ic, "8")) != "SW" or ("SW", "L1") not in noi[n]):
                    raise CannotCompute(f"{ic} không cấp cho {n}")
                if n != "+5V":
                    return IC_NGUON[m]
                require_only_pins(net_ic, 2, {"U5.5"})
                (tren, st), (duoi, sd) = part_between(n, net_ic, "R"), part_between(net_ic, "GND", "R")
                return tuple(v * (1 + tren * (1 + d * st) / (duoi * (1 - d * sd))) for d, v in zip((-1, 1), IC_NGUON[m]))
            da.add(n)
            hang += [b for b, r in noi[n] if b not in da and r in hai and r.startswith("FB")
                     and (decode_mpn(lk[r]["MPN"]) or ("R", 0))[1] == 0]
        raise CannotCompute(f"không tìm được nguồn của {net}")

    def part_between(a, b, loai):
        """Linh kiện duy nhất nối hai net: (trị số, sai số)."""
        rs = [r for r, v in hai.items() if set(v) == {a, b} and (decode_mpn(lk[r]["MPN"]) or [""])[0] == loai]
        if len(rs) != 1:
            raise CannotCompute(f"cần đúng một {loai} giữa {a} và {b}, thấy {rs}")
        return decode_mpn(lk[rs[0]]["MPN"])[1:]

    def require_only_pins(net, so, bo):
        """Phép tính chỉ đúng khi net không còn chân nào khác, nên có thêm thứ lạ là không tính."""
        rs = {f"{r}.{p}" for (r, p), n in n1.items() if n == net} - bo
        if len(rs) != so:
            raise CannotCompute(f"{net} phải có đúng {so} chân ngoài {', '.join(sorted(bo))}, thấy {sorted(rs)}")

    def require_part(ref, m):
        if lk.get(ref, {}).get("MPN") != m or not lk[ref]["lap"]:
            raise CannotCompute(f"không có số liệu cho {ref} = {lk.get(ref, {}).get('MPN')}")

    def tamper_ranges():
        if net_s.get(("J10", "13")) != {"TAMPER"} or ("J10", "13") not in n1:
            raise CannotCompute("GPIO20 ở J10.13 không nhận TAMPER")
        require_only_pins("TAMPER", 4, {"J10.13"})  # ba trở và tụ lọc
        require_only_pins("TSW1", 1, {"J6.2"})
        require_only_pins("TSW2", 1, {"J7.2"})
        if {n1.get(("J6", "1")), n1.get(("J7", "1"))} != {"GND"}:
            raise CannotCompute("chân 1 của J6, J7 không nối GND")
        part_between("TAMPER", "GND", "C")
        return tamper_levels(part_between("TAMPER", "+3V3", "R"), part_between("TAMPER", "TSW1", "R"), part_between("TAMPER", "TSW2", "R"), supply_range("+3V3"))

    def check_tt01():
        return [f"{t}: {a:.3f}–{b:.3f} V chạm vùng cấm 1,4–2,0 V" for t, (a, b) in tamper_ranges().items() if b > 1.4 and a < 2.0]

    def check_tt02():
        s = sorted((a, b, t) for t, (a, b) in tamper_ranges().items())
        return [f"'{x[2]}' và '{y[2]}' cách nhau {1000 * (y[0] - x[1]):.0f} mV" for x, y in zip(s, s[1:]) if y[0] - x[1] < 0.1]

    def check_tt03():
        (r, sr), (c, sc) = part_between("TAMPER", "+3V3", "R"), part_between("TAMPER", "GND", "C")
        v = supply_range("+3V3")[0]
        if v <= 2.0:
            return [f"+3V3 chỉ {v} V, TAMPER không bao giờ vượt 2,0 V"]
        t = -r * (1 + sr) * c * (1 + sc) * math.log(1 - 2.0 / v)
        en = 4950 * 0.99e-6 * math.log(4)  # kit P4: 10 kΩ ∥ 10 kΩ ±1%, 1 µF + 100 nF ±10%, EN lên ở 0,75 × VDD
        return [f"TAMPER cần {1000 * t:.1f} ms, EN lên sau {1000 * en:.1f} ms"] if t >= en else []

    def check_tt04():
        require_part("U3", "AMS1117-3.3")
        v = supply_range(n1.get(("U3", "3")))[0] - 1.3
        return [f"U3 còn {v:.3f} V, cần trên 3,399 V"] if v <= 3.399 else []

    def check_tt06():
        require_part("U6", "SP3485EN-L/TR")
        a, b = supply_range(n1.get(("U6", "8")))
        return [f"U6 được cấp {a}–{b} V, cần 3,135–3,465 V"] if a < 3.135 or b > 3.465 else []

    def check_tt09():
        m = re.fullmatch(r"SMBJ(\d+)CA", lk.get("D4", {}).get("MPN") or "")
        if not m or set(hai.get("D4", [])) != {"12V_IN", "GND"}:
            raise CannotCompute("D4 không phải SMBJ…CA nối 12V_IN với GND")
        if n1.get(("J4", "1")) != "12V_IN":
            raise CannotCompute("nguồn vào J4.1 không qua D4")
        return [f"D4 chỉ chịu {m[1]} V, nguồn vào tới {NGUON_VAO_MAX:g} V"] if int(m[1]) < NGUON_VAO_MAX else []

    for ma, ham in {"TT-01": check_tt01, "TT-02": check_tt02, "TT-03": check_tt03, "TT-04": check_tt04,
                    "TT-06": check_tt06, "TT-09": check_tt09}.items():
        xong.add(ma)
        try:
            loi[ma] += ham()
        except CannotCompute as e:
            loi[ma].append(f"không tính được: {e}")

    # 6. Phần tĩnh của hướng dẫn ESP32-P4 trên bo ngoài.
    xong.update(P4_STATIC)
    loi.update(p4_wiring(lk, net_s, rules))
    loi["PWR-04"] += loi["GT-05"]
    try:
        require_part("U3", "AMS1117-3.3")
        vmax = supply_range("+3V3")[1]
        limit = rules["PWR-04"]["design"]["max_v"]
        if vmax > limit:
            loi["PWR-04"].append(f"U3 lên tới {vmax:g} V, quá {limit:g} V với GPIO cấp 3,3 V")
    except CannotCompute as e:
        loi["PWR-04"].append(f"không kiểm được nguồn kéo lên: {e}")
    try:
        loi["ADC-03"] += adc_thresholds(tamper_ranges(), rules["ADC-03"]["design"])
    except CannotCompute as e:
        loi["ADC-03"].append(f"không tính được: {e}")

    # 7. ERC, DRC và đồng
    xong |= {f"DR-0{i}" for i in range(1, 7)}
    erc, drc = du.get("erc"), du.get("drc")
    for k, d, cac_ma in (("erc", erc, ("DR-01", "DR-04")), ("drc", drc, ("DR-02", "DR-03", "DR-04"))):
        if d is None:
            for m in cac_ma:
                loi[m].append(f"không đọc được báo cáo {k.upper()}")
            continue
        tat = d.get("ignored_checks")
        if not isinstance(tat, list) or not {"error", "warning"} <= set(d.get("included_severities") or []):
            loi["DR-04"].append(f"{k.upper()} không ghi đủ mức kiểm hoặc danh sách phép bị tắt")
        else:
            loi["DR-04"] += [f"{k.upper()} tắt thêm {x}" for x in sorted({x.get("key") for x in tat} - DA_TAT[k], key=str)]
    if erc:
        loi["DR-01"] += [f"{t}: báo cáo ERC không có trang này" for t in sorted(trang - {s.get("path") for s in erc["sheets"]})]
        loi["DR-01"] += [f"{s.get('path')}: {v.get('type')}: {v.get('description')}" for s in erc["sheets"] for v in s["violations"]]
    if drc:
        vi_pham = drc["violations"] + drc["schematic_parity"]
        canh_bao = [v for v in vi_pham if v.get("severity") == "warning"]
        mo_ta = lambda v: f"{v.get('type')}: {v.get('description')}"
        loi["DR-02"] += [mo_ta(v) for v in vi_pham if v not in canh_bao]
        loi["DR-02"] += [f"chưa nối: {v.get('description')} {[i.get('description') for i in v.get('items', [])]}" for v in drc["unconnected_items"]]
        loi["DR-03"] += [mo_ta(v) for v in canh_bao if not str(v.get("type")).startswith("silk")]
    try:
        hinh, rong = copper.read_copper(cay)
        if tha := hinh.pop(KHONG_NET, []):
            loi["DR-05"].append(f"{len(tha)} hình đồng không thuộc net nào")
        for n, hs in sorted(hinh.items()):
            nhom = copper.connected_groups(hs)
            loi["DR-05"] += [f"{n}: {', '.join(sorted(x)[:6])} không nối với phần còn lại" for x in nhom[1:]]
        nhieu_chan = {n for n, d in dung_net.items() if d > 1}
        loi["DR-05"] += [f"{n}: không có đồng" for n in sorted(nhieu_chan - set(hinh))]
        for n, theo in sorted(rong.items()):
            can, that = (rong_min[n], THAT_MAX) if n in rong_min else (RONG_KHAC, 0)
            dai = sum(d for w, d in theo.items() if w < can - 1e-6)
            if dai > that:
                loi["DR-06"].append(f"{n}: {dai:.1f} mm dây mảnh hơn {can:g} mm, mảnh nhất {min(theo):g} mm")
        loi["DR-06"] += [f"{n}: có trong bảng bề rộng nhưng không có dây" for n in sorted(set(rong_min) - set(rong))]
    except Exception as e:  # hình lạ hoặc dữ liệu hỏng: không được coi là đã kiểm
        for m in ("DR-05", "DR-06"):
            loi[m].append(f"không tính được: {type(e).__name__}: {e}")

    # 8. File gửi xưởng
    xong |= {f"SX-0{i}" for i in range(1, 10)}
    ten_fp = lambda r: lk[r]["fp"].split(":")[-1]
    if "bom" in du:
        bom = [(r.strip(), h) for h in du["bom"] for r in h["Refs"].split(",")]
        dem = Counter(r for r, _ in bom)
        loi["SX-01"] += [f"{r}: {dem[r]} lần trong BOM, sơ đồ có {int(r in lk)}" for r in sorted(set(dem) | set(lk)) if dem[r] != (r in lk)]
        for r, h in bom:
            if r in lk and (h.get("Value"), h.get("Footprint"), h.get("DNP") == "") != (lk[r]["MPN"], lk[r]["fp"], lk[r]["lap"]):
                loi["SX-01"].append(f"{r}: BOM {h.get('Value')}, {h.get('Footprint')}, DNP '{h.get('DNP')}'; sơ đồ {lk[r]['MPN']}, {lk[r]['fp']}, {'lắp' if lk[r]['lap'] else 'không lắp'}")
        loi["SX-01"] += [f"{h['Refs']}: Qty {h.get('Qty')}" for h in du["bom"] if h.get("Qty") != str(len(h["Refs"].split(",")))]
    else:
        loi["SX-01"].append("không đọc được BOM")
    if "pos" in du:
        dem = Counter(h["Ref"] for h in du["pos"])
        can_lap = {r for r in lk if lk[r]["lap"]}
        loi["SX-02"] += [f"{r}: {dem[r]} dòng trong file vị trí, cần {int(r in can_lap)}" for r in sorted(set(dem) | can_lap) if dem[r] != (r in can_lap)]
        for h in du["pos"]:
            r = h["Ref"]
            if r in lk and (h.get("Val"), h.get("Package")) != (lk[r]["MPN"], ten_fp(r)):
                loi["SX-02"].append(f"{r}: file vị trí ghi {h.get('Val')}, {h.get('Package')}")
            try:
                x, y, g, lop = vi_tri[r]
                lech = max(abs(float(h["PosX"]) - x), abs(float(h["PosY"]) - y))
                quay = abs((float(h["Rot"]) - g + 180) % 360 - 180)
                if not (lech <= 0.01 and quay <= 0.1 and lop == "F.Cu" and h["Side"] == "top"):
                    loi["SX-03"].append(f"{r}: lệch {lech:.2f} mm, quay {quay:.1f}°, PCB ở {lop}, file vị trí ghi {h['Side']}")
            except (KeyError, TypeError, ValueError) as e:
                loi["SX-03"].append(f"{r}: không so được ({type(e).__name__}: {e})")
    else:
        loi["SX-02"].append("không đọc được file vị trí")
        loi["SX-03"].append("không đọc được file vị trí")
    loi["SX-03"] += [f"{r}: nằm ở {vi_tri[r][3]}" for r in sorted(lk) if r in vi_tri and vi_tri[r][3] != "F.Cu"]
    bo = {r for r in lk if not lk[r]["lap"]}
    loi["SX-04"] += [f"{r}: {'không lắp, ngoài danh sách' if r in bo else 'phải để không lắp'}" for r in sorted(bo ^ KHONG_LAP)]
    for r in sorted(r for r in lk if (decode_mpn(lk[r]["MPN"]) or [""])[0] == "C" or re.match(r"C\d", r)):
        chiu, nets = voltage_rating(lk[r]["MPN"]), set(cua[r])
        dat = AP_BST if nets == {"BST", "SW"} else max(AP_MAX[n] for n in nets) if nets and nets <= set(AP_MAX) else None
        if chiu is None or dat is None:
            loi["SX-05"].append(f"{r}: không tính được, MPN {lk[r]['MPN']}, net {sorted(nets)}")
        elif chiu < 2 * dat:
            loi["SX-05"].append(f"{r}: chịu {chiu} V, cần ít nhất {2 * dat:g} V")
    m = lk.get("D4", {}).get("MPN")
    if KEP.get(m, 99) > 35:
        loi["SX-06"].append(f"D4 = {m}: kẹp ở {KEP.get(m, 'không rõ')} V, chỉ cho tới 35 V (U5 làm việc tới 36 V)")
    for r in sorted(lk):
        co_dung = [f for mau, f in CO if re.match(mau, lk[r]["MPN"] or "")]
        if not any(ten_fp(r).startswith(f) for f in co_dung):
            loi["SX-07"].append(f"{r}: {lk[r]['MPN']} trên footprint {ten_fp(r)}, cần {co_dung or 'MPN có trong danh sách cỡ'}")
    for f, viec in zip(GERBER, LOP.values()):
        try:
            t = (fab / f).read_text()
            if f"%TF.FileFunction,{viec}*%" not in t or "%MOMM*%" not in t:
                loi["SX-08"].append(f"{f}: không phải lớp {viec} tính bằng mm")
            if f"TF.ProjectId,{TEN}," not in t or not re.search(r"D0[13]\*", t.split("APERTURE END LIST")[-1]) or not t.rstrip().endswith("M02*"):
                loi["SX-08"].append(f"{f}: trống, cụt hoặc của dự án khác")
        except (OSError, UnicodeDecodeError) as e:
            loi["SX-08"].append(f"{f}: {type(e).__name__}")
    try:
        khoan = read_drill(fab / KHOAN)
        loi["SX-08"] += [f"lỗ {d} mm: file khoan {khoan[d]}, PCB {lo[d]}" for d in sorted(set(khoan) | set(lo), key=str) if khoan[d] != lo[d]]
    except (OSError, ValueError) as e:
        loi["SX-08"].append(f"{KHOAN}: {type(e).__name__}: {e}")
    try:
        bom = Counter((r, h["Comment"], h["JLCPCB Part #"]) for h in read_csv(fab / JLC_BOM, "Designator") for r in h["Designator"].split(","))
        can = Counter((r, x["MPN"] or "", x["LCSC"] or "") for r, x in lk.items() if x["lap"])
        loi["SX-09"] += [f"{JLC_BOM}: {' '.join(x)} không khớp sơ đồ" for x in sorted((bom - can) + (can - bom))]
        cpl = Counter((h["Designator"], h["Mid X"], h["Mid Y"], h["Layer"].lower(), h["Rotation"]) for h in read_csv(fab / JLC_CPL, "Designator"))
        can = Counter((h["Ref"], h["PosX"], h["PosY"], h["Side"], h["Rot"]) for h in du.get("pos", []))
        loi["SX-09"] += [f"{JLC_CPL}: {' '.join(x)} không khớp file vị trí" for x in sorted((cpl - can) + (can - cpl))]
    except (OSError, KeyError, ValueError) as e:
        loi["SX-09"].append(f"file JLCPCB: {type(e).__name__}: {e}")
    return muc, loi, xong


def verdict(muc, loi, xong):
    """(mã bị chặn, mã cảnh báo). Mã chưa kiểm, hoặc không có trong file yêu cầu, tính là chặn."""
    do = {m for m, l in loi.items() if l}
    canh = {m for m in do if muc.get(m) == "Cảnh báo"}
    return (do - canh) | (set(muc) ^ xong), canh


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", type=pathlib.Path, default=pathlib.Path(__file__).resolve().parent.parent)
    ap.add_argument("--ghi-ma", action="store_true", help="ghi mã SHA-256; chỉ chạy ngay sau khi xuất lại qua MCP")
    a = ap.parse_args()
    if a.ghi_ma:
        record_hashes(a.root)
    try:
        muc, loi, xong = run_checks(a.root)
    except Exception as e:
        sys.exit(f"KHÔNG ĐẠT: script không chạy hết: {type(e).__name__}: {e}")
    chan, canh = verdict(muc, loi, xong)
    for m in sorted(chan | canh):
        for l in loi[m] or ["chưa kiểm được"]:
            print(f"{'LỖI     ' if m in chan else 'CẢNH BÁO'} {m} {l}")
    print(f"{'KHÔNG ĐẠT' if chan else 'ĐẠT'}: {len(set(muc) - chan - canh)}/{len(muc)} mã đạt, {len(chan)} lỗi, {len(canh)} cảnh báo. Chưa kiểm nhóm 9–11.")
    print(f"P4: {len(P4_STATIC & xong - chan - canh)}/{len(P4_STATIC)} phép kiểm tĩnh đạt. Chưa tự động kiểm {len(P4_MANUAL)} mục: {', '.join(sorted(P4_MANUAL))}.")
    print("Chưa xác nhận phép đo, thiết kế bên trong kit hay cấu hình firmware.")
    sys.exit(bool(chan))


if __name__ == "__main__":
    main()
