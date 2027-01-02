"""Kiểm chính check_devkit.py bằng cách cài lỗi vào bản sao (nhóm 12, docs/ky-thuat/yeu-cau-kiem-thu.md).

Chạy: python3 tests/test_checkers.py"""
import contextlib, copy, csv, json, os, pathlib, re, shutil, subprocess, sys, tempfile, unittest
from concurrent.futures import ProcessPoolExecutor
from unittest import mock
import xml.etree.ElementTree as ET

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import check_devkit as c

GOC = pathlib.Path(__file__).resolve().parent.parent
NET, PCB = (f"fab/devkit/{c.FILE[k]}" for k in ("net", "pcb"))
YC = "docs/ky-thuat/yeu-cau-kiem-thu.md"
RULES = c.read_catalog(GOC)
NEN = (set(), set())  # KC-02


def edit_xml(p, ham):
    t = ET.parse(p)
    ham(t.getroot())
    t.write(p, encoding="utf-8", xml_declaration=True)


class DesignCopy:
    """Bản sao devkit/, fab/devkit/ và file yêu cầu; mọi thay đổi chỉ nằm ở đây."""

    doi_net = False
    sua_jlc = False  # True thì giữ nguyên hai file JLCPCB đã cài lỗi

    def __init__(self, d):
        self.d = pathlib.Path(d)
        for x in ("devkit", "fab/devkit"):
            shutil.copytree(GOC / x, self.d / x)
        (self.d / YC).parent.mkdir(parents=True)
        shutil.copy2(GOC / YC, self.d / YC)
        shutil.copy2(GOC / c.CATALOG, self.d / c.CATALOG)
        shutil.copy2(GOC / c.P4_DOC, self.d / c.P4_DOC)

    def replace_text(self, f, a, b):
        t = (self.d / f).read_text(encoding="utf-8")
        assert a in t, (f, a)
        (self.d / f).write_text(t.replace(a, b), encoding="utf-8")

    def set_schematic_net(self, ref, chan, net):
        def edit(r):
            nets = r.find("nets")
            cu, nut = next((n, x) for n in nets for x in n.findall("node") if (x.get("ref"), x.get("pin")) == (ref, chan))
            cu.remove(nut)
            if net:
                moi = next((n for n in nets if n.get("name") == net), None)
                (ET.SubElement(nets, "net", name=net) if moi is None else moi).append(nut)
        edit_xml(self.d / NET, edit)

    def set_pcb_net(self, ref, chan, net, lop=".Cu"):
        """Đổi net của đúng một chân; net=None là pad không thuộc net nào."""
        self.doi_net = True

        def edit(r):
            thay = 0
            for l in r.iter():
                if c.local_tag(l) != "LayerFeature" or not l.get("layerRef", "").endswith(lop):
                    continue
                for s in list(l):
                    for pad in list(s):
                        if any(c.local_tag(x) == "PinRef" and (x.get("componentRef"), x.get("pin")) == (ref, chan) for x in pad):
                            s.remove(pad)
                            ET.SubElement(l, s.tag, {"net": net} if net else {}).append(pad)
                            thay += 1
            assert thay, (ref, chan)
        edit_xml(self.d / PCB, edit)

    def set_net(self, ref, chan, net):
        """Đổi net ở cả sơ đồ lẫn PCB, như khi người vẽ nối sai rồi cập nhật PCB."""
        self.set_schematic_net(ref, chan, net)
        self.set_pcb_net(ref, chan, net)

    def set_mpn(self, ref, moi, bang=None, xoa_lcsc=True):
        """Đổi MPN ở sơ đồ và PCB. `bang`: trị số mới thì sửa luôn bảng yêu cầu."""
        def edit(r):
            k = next(x for x in r.find("components") if x.get("ref") == ref)
            self.cu = k.findtext("value")
            k.find("value").text = moi
            for f in k.iter("field"):
                if f.get("name") == "MPN":
                    f.text = moi
                elif f.get("name") == "LCSC" and xoa_lcsc:
                    f.text = None
        edit_xml(self.d / NET, edit)

        self.edit_csv_row("bom", ref, Value=moi)
        self.edit_csv_row("pos", ref, Val=moi)

        def edit_pcb(r):
            k = next(x for x in r.iter() if c.local_tag(x) == "Component" and x.get("refDes") == ref)
            k.set("part", k.get("part").replace(self.cu, moi))
            self.set_pcb_mpn(r, ref, moi)
        edit_xml(self.d / PCB, edit_pcb)
        if bang:
            t = (self.d / YC).read_text(encoding="utf-8")
            t, n = re.subn(rf"^\| {ref} \| {re.escape(self.cu)} \| [^|]+ \|", f"| {ref} | {moi} | {bang} |", t, flags=re.M)
            assert n == 1, ref
            (self.d / YC).write_text(t, encoding="utf-8")

    def edit_csv_row(self, k, ref, xoa=False, lap=False, **cot):
        """Sửa, xoá hoặc lặp dòng của `ref` trong BOM hay file vị trí. Linh kiện không lắp thì không có dòng vị trí."""
        p = self.d / "fab/devkit" / c.FILE[k]
        h = list(csv.DictReader(p.read_text().splitlines()))
        o = h[0].keys()
        moi = [dict(x, **cot) if next(iter(x.values())) == ref else x for x in h]
        if xoa:
            moi = [x for x in moi if next(iter(x.values())) != ref]
        if lap:
            moi += [x for x in moi if next(iter(x.values())) == ref]
        with p.open("w", newline="") as f:
            w = csv.DictWriter(f, o)
            w.writeheader()
            w.writerows(moi)

    @staticmethod
    def set_pcb_mpn(r, ref, moi):
        cha, k = next((a, b) for a in r.iter() for b in a if c.local_tag(b) == "BomItem" and any(c.local_tag(x) == "RefDes" and x.get("name") == ref for x in b))
        rieng = copy.deepcopy(k)  # C2, C32 chung một mục: tách ra để chỉ đổi `ref`
        for muc, giu in ((k, False), (rieng, True)):
            for x in [x for x in muc if c.local_tag(x) == "RefDes" and (x.get("name") == ref) != giu]:
                muc.remove(x)
        cha.append(rieng)
        for x in rieng.iter():
            if x.get("textualCharacteristicName") in ("MPN", "Value"):
                x.set("textualCharacteristicValue", moi)

    def remove_from_pcb(self, ref):
        def edit(r):
            for cha in list(r.iter()):
                for x in list(cha):
                    if c.local_tag(x) == "Component" and x.get("refDes") == ref or c.local_tag(x) == "PinRef" and x.get("componentRef") == ref:
                        cha.remove(x)
        edit_xml(self.d / PCB, edit)

    def run_checker(self, ghi=True):
        """Chạy như người dùng chạy: (mã LỖI, mã CẢNH BÁO), đồng thời kiểm mã thoát."""
        if ghi:
            if not self.sua_jlc:
                with contextlib.suppress(Exception):  # netlist hoặc file vị trí hỏng: để nguyên, NG-01 bắt
                    c.write_jlc(self.d)
            c.write_hashes(self.d)
        r = subprocess.run([sys.executable, c.__file__, "--root", self.d], capture_output=True, text=True)
        self.in_ra = r.stdout + r.stderr
        loi, canh = (set(re.findall(rf"^{x} +([A-Z]+-\d\d) ", r.stdout, re.M)) for x in ("LỖI", "CẢNH BÁO"))
        assert r.returncode == bool(loi) and ("KHÔNG ĐẠT" in r.stdout) == bool(loi), (r.returncode, self.in_ra)
        return loi, canh


def add_part(b):
    def edit(r):
        k = ET.SubElement(r.find("components"), "comp", ref="R99")
        ET.SubElement(k, "value").text = "0603WAF1002T5E"
        ET.SubElement(k, "libsource", lib="x", part="x")
        for n in r.find("nets"):
            if n.get("name") in ("GND", "+3V3"):
                ET.SubElement(n, "node", ref="R99", pin="1" if n.get("name") == "GND" else "2")
    edit_xml(b.d / NET, edit)


def swap_pins(b, ref, n1, n2):
    b.set_net(ref, "1", n2)
    b.set_net(ref, "2", n1)


# Chép riêng từ sơ đồ kit, không lấy từ script: script thiếu chân thì bài kiểm phải thấy
CHAN_CAM = [*(("J10", p, g) for p, g in (("1", "3V3"), ("8", "GPIO37"), ("10", "GPIO38"), ("17", "3V3"), ("18", "GPIO24"), ("19", "GPIO25"), ("26", "GPIO36"))),
            *(("J12", p, g) for p, g in (("2", "LDO_VO4"), ("5", "3V3"), ("6", "GPIO0"), ("8", "GPIO1"), ("12", "GPIO6"), ("13", "GPIO54"), ("15", "GPIO47"), ("16", "GPIO48"),
                                         ("17", "GPIO46"), ("19", "GPIO45"), ("20", "C6 RX"), ("21", "C6 IO12"), ("22", "C6 TX"), ("23", "C6 IO13"), ("24", "C6 IO9")))]


def mark_dnp(b, ref):
    edit_xml(b.d / NET, lambda r: ET.SubElement(next(k for k in r.find("components") if k.get("ref") == ref), "property", name="dnp"))


def add_part_on_tamper(b):
    """R99 lên TAMPER, có đủ ở sơ đồ, PCB và bảng yêu cầu: chỉ phần tính toán mới thấy sai."""
    def edit_schematic(r):
        k = ET.fromstring(ET.tostring(next(x for x in r.find("components") if x.get("ref") == "R3")))
        k.set("ref", "R99")
        r.find("components").append(k)
        for n in r.find("nets"):
            if n.get("name") in ("TAMPER", "GND"):
                ET.SubElement(n, "node", ref="R99", pin="1" if n.get("name") == "TAMPER" else "2")
    edit_xml(b.d / NET, edit_schematic)

    def edit_pcb(r):
        for cha in list(r.iter()):
            for x in list(cha):
                if c.local_tag(x) == "Component" and x.get("refDes") == "R3" or c.local_tag(x) == "BomItem" and any(y.get("name") == "R3" for y in x):
                    m = ET.fromstring(ET.tostring(x).replace(b'refDes="R3"', b'refDes="R99"').replace(b'name="R3"', b'name="R99"'))
                    cha.append(m)
        lop = next(l for l in r.iter() if c.local_tag(l) == "LayerFeature" and l.get("layerRef") == "F.Cu")
        for chan, net in (("1", "TAMPER"), ("2", "GND")):
            ET.SubElement(ET.SubElement(lop, "Set", net=net), "PinRef", componentRef="R99", pin=chan)
    edit_xml(b.d / PCB, edit_pcb)
    b.replace_text(YC, "| R3 | 0603WAF5600T5E |", "| R99 | 0603WAF1002T5E | 10 kΩ | TAMPER | GND | |\n| R3 | 0603WAF5600T5E |")


def edit_report(b, k, ham):
    p = b.d / "fab/devkit" / c.FILE[k]
    d = json.loads(p.read_text())
    ham(d)
    p.write_text(json.dumps(d))


def add_drc_violation(b, muc, loai="clearance"):
    edit_report(b, "drc", lambda d: d["violations"].append({"type": loai, "severity": muc, "description": "thử", "items": []}))


def edit_traces(b, net, ham, lop=".Cu"):
    """Áp `ham(cha, đoạn dây)` lên mọi đoạn dây của net."""
    def edit(r):
        n = 0
        for l in r.iter():
            if c.local_tag(l) == "LayerFeature" and l.get("layerRef", "").endswith(lop):
                for s in l:
                    if s.get("net") == net:
                        for cha in list(s.iter()):
                            for x in list(cha):
                                if c.local_tag(x) == "Line":
                                    ham(cha, x)
                                    n += 1
        assert n, net
    edit_xml(b.d / PCB, edit)


def set_trace_width(b, net, w, so=None):
    dem = []

    def edit(_, x):
        if so is None or len(dem) < so:
            x[0].set("lineWidth", str(w))
            dem.append(1)
    edit_traces(b, net, edit)


def remove_vias(b, net):
    def edit(r):
        l = next(l for l in r.iter() if c.local_tag(l) == "LayerFeature" and l.get("layerRef") == "F.Cu_B.Cu")
        bo = [s for s in l if s.get("net") == net and s[0].get("platingStatus") == "VIA"]
        assert bo, net
        for s in bo:
            l.remove(s)
    edit_xml(b.d / PCB, edit)


def set_pcb_placement(b, ref, **thuoc_tinh):
    edit_xml(b.d / PCB, lambda r: [x.attrib.update(thuoc_tinh) for x in r.iter() if c.local_tag(x) == "Component" and x.get("refDes") == ref])


def change_footprint(b, ref, cu, moi):
    """Đổi footprint ở mọi file, như khi người vẽ chọn nhầm cỡ."""
    b.replace_text(NET, f"cuprio:{cu}_{ref}<", f"cuprio:{moi}_{ref}<")
    b.replace_text(PCB, f"cuprio_{cu}_{ref}_", f"cuprio_{moi}_{ref}_")
    b.edit_csv_row("bom", ref, Footprint=f"cuprio:{moi}_{ref}")
    b.edit_csv_row("pos", ref, Package=f"{moi}_{ref}")


def move_pad(b, ref, chan):
    def edit(r):
        for pad in r.iter():
            if c.local_tag(pad) == "Pad" and any(c.local_tag(x) == "PinRef" and (x.get("componentRef"), x.get("pin")) == (ref, chan) for x in pad):
                next(x for x in pad if c.local_tag(x) == "Location").set("x", "0")
    edit_xml(b.d / PCB, edit)


def position_value(b, ref, cot):
    h = csv.DictReader((b.d / "fab/devkit" / c.FILE["pos"]).read_text().splitlines())
    return float(next(x[cot] for x in h if x["Ref"] == ref))


def truncate_half(p):
    d = p.read_bytes()
    p.write_bytes(d[:len(d) // 2])


def use_old_resistors(b):
    for r, m, v in (("R3", "1002", "10 kΩ"), ("R12", "1002", "10 kΩ"), ("R13", "4701", "4,7 kΩ")):
        b.set_mpn(r, f"0603WAF{m}T5E", v)


def mismatch_footprint(b):
    b.replace_text(PCB, "cuprio_C0805_C25_", "cuprio_C1206_C25_")


def pin_on_two_nets(b):
    edit_xml(b.d / NET, lambda r: ET.SubElement(next(n for n in r.find("nets") if n.get("name") == "GND"), "node", ref="J10", pin="3"))


def pin_on_two_nets_pcb(b):
    def edit(r):
        s = next(s for l in r.iter() if c.local_tag(l) == "LayerFeature" and l.get("layerRef") == "F.Cu" for s in l if s.get("net") == "GND")
        ET.SubElement(s, "PinRef", componentRef="J10", pin="3")
    edit_xml(b.d / PCB, edit)


def unmark_dnp(b, ref):
    def edit(r):
        k = next(k for k in r.find("components") if k.get("ref") == ref)
        k.remove(next(x for x in k.findall("property") if x.get("name") == "dnp"))
    edit_xml(b.d / NET, edit)
    b.edit_csv_row("bom", ref, DNP="")


def add_netless_trace(b, w):
    def edit(r):
        l = next(l for l in r.iter() if c.local_tag(l) == "LayerFeature" and l.get("layerRef") == "F.Cu")
        x = ET.SubElement(ET.SubElement(l, "Set"), "Line", startX="122", startY="-70", endX="123", endY="-70")
        ET.SubElement(x, "LineDesc", lineWidth=str(w))
    edit_xml(b.d / PCB, edit)


def edit_part_field(b, ref, truong, moi):
    edit_xml(b.d / NET, lambda r: [setattr(f, "text", moi) for k in r.find("components") if k.get("ref") == ref
                                  for f in k.iter("field") if f.get("name") == truong])


# KC-03: (các mã phải đỏ, thêm vào nền; mã đầu là mã nhắm tới), mô tả, cách cài
P4_NC = {"GPIO36": "BOOT-01", "GPIO37": "BOOT-01 UART-01", "GPIO38": "BOOT-01 UART-01",
         "GPIO24": "USB-02", "GPIO25": "USB-02", "GPIO54": "FW-01",
         "LDO_VO4": "IO-03", "GPIO45": "IO-03", "GPIO46": "IO-03", "GPIO47": "IO-03", "GPIO48": "IO-03"}

# "-MÃ": lỗi cài tình cờ làm mất lỗi có sẵn của nền
LOI = [
    ("BC-01 PWR-01", "J10.4 bỏ qua U8", lambda b: b.set_net("J10", "4", "+5V")),
    ("BC-01 IO-01", "Mất chọn màn tại GPIO32", lambda b: b.set_net("J10", "23", "GND")),
    ("BC-01 IO-02", "U6.2 không theo DE", lambda b: b.set_net("U6", "2", "GND")),
    ("BC-01 ADC-02 TT-01 TT-02 ADC-03", "GPIO20 mất tamper", lambda b: b.set_net("J10", "13", "GND")),
    ("BC-01 UART-02", "U6.4 không nhận TX", lambda b: b.set_net("U6", "4", "GND")),
    ("BC-01 SPI-01", "Màn mất xung SPI", lambda b: b.set_net("J3", "7", "GND")),
    ("DB-01 DB-02 DB-04 SX-03", "PCB mất C17", lambda b: b.remove_from_pcb("C17")),
    ("DB-01", "PCB thừa một linh kiện", lambda b: b.replace_text(PCB, 'refDes="H1"', 'refDes="X1"')),
    ("DB-01 DB-03 SX-03", "PCB có hai R3", lambda b: b.replace_text(PCB, 'refDes="H1"', 'refDes="R3"')),
    ("DB-02", "PCB nối R14.2 vào +5V, sơ đồ đúng", lambda b: b.set_pcb_net("R14", "2", "+5V")),
    ("DB-02 BC-01 SPI-01 USB-02", "Sơ đồ đổi chân LCD_DC, PCB chưa cập nhật", lambda b: b.set_schematic_net("J10", "22", "LCD_SCL_R")),
    ("DB-02", "J10.3 mặt dưới khác net mặt trên", lambda b: b.set_pcb_net("J10", "3", "KIT_SCL", "B.Cu")),
    ("DB-02", "J10.3 mặt trên không có net", lambda b: b.set_pcb_net("J10", "3", None, "F.Cu")),
    ("DB-02 BC-01", "J10.3 thuộc hai net trên sơ đồ", lambda b: pin_on_two_nets(b)),
    ("DB-02 BC-01", "J10.3 thuộc hai net ở cả sơ đồ lẫn PCB", lambda b: (pin_on_two_nets(b), pin_on_two_nets_pcb(b))),
    ("DB-03", "PCB dùng MPN khác", lambda b: b.replace_text(PCB, "R3_0603WAF5600T5E", "R3_0603WAF5601T5E")),
    ("DB-03", "PCB dùng footprint khác", lambda b: mismatch_footprint(b)),
    ("DB-03", "Trường MPN trên PCB khác Value", lambda b: edit_xml(b.d / PCB, lambda r: b.set_pcb_mpn(r, "R13", "0603WAF4702T5E"))),
    ("DB-04 DB-02 BC-01 BC-02", "Netlist mất một chân", lambda b: b.set_schematic_net("C17", "2", None)),
    ("BC-01 SPI-01 USB-02", "Đảo LCD_SCL với LCD_DC", lambda b: (b.set_net("J10", "21", "LCD_DC_R"), b.set_net("J10", "22", "LCD_SCL_R"))),
    ("BC-01", "Đảo RS-485 A với B ở J4", lambda b: swap_rs485_ab(b)),
    ("BC-01 TT-02 TT-03 TT-06 TT-01 ADC-03 PWR-04", "Đầu ra U3 nối vào +5V", lambda b: (b.set_net("U3", "2", "+5V"), b.set_net("U3", "4", "+5V"))),
    ("BC-01", "J3.14 (SD_CS) phải để trống", lambda b: b.set_net("J3", "14", "GND")),
    ("BC-02 DB-01 DB-02 GT-02 SX-01 SX-02 SX-07", "Thêm R99 ngoài bảng", lambda b: add_part(b)),
    ("GT-01 TT-02 TT-03 TT-04 TT-06 TT-01 ADC-03 PWR-04", "U3 thành bản 5 V", lambda b: b.set_mpn("U3", "AMS1117-5.0")),
    ("GT-01 GT-02 TT-02 ADC-03", "R12 thành 10 MΩ", lambda b: b.set_mpn("R12", "0603WAF1005T5E")),
    ("GT-01 DB-03 SX-01 SX-02 SX-07", "Trường MPN khác Value", lambda b: edit_part_field(b, "D5", "MPN", "SM05")),
    ("GT-02 IO-02", "Bảng và mạch cùng ghi MPN 100 Ω cho trở 10 kΩ", lambda b: b.set_mpn("R10", "0603WAF1000T5E", "10 kΩ")),
    ("GT-02", "Tụ 100 pF ghi là 100 nF", lambda b: b.set_mpn("C17", "CC0603KRX7R9BB101", "100 nF")),
    ("GT-03 BC-01", "C17 hai đầu cùng GND", lambda b: b.set_net("C17", "1", "GND")),
    ("BC-01", "Pad giữa U7 nối GND", lambda b: b.set_net("U7", "17", "GND")),
    ("BC-01 PWR-02", "UVLO của U7 nối EF_RTN thay vì 12V_IN", lambda b: b.set_net("U7", "3", "EF_RTN")),
    ("GT-01 GT-02", "R24 = 1,2 kΩ, giới hạn dòng sai 10 lần", lambda b: b.set_mpn("R24", "0603WAF1201T5E")),
    ("GT-04 BC-01 PWR-01", "U8 ngược", lambda b: (b.set_net("U8", "3", "KIT_5V"), b.set_net("U8", "2", "+5V"), b.set_net("U8", "7", "+5V"))),
    ("GT-05 BC-01 PWR-04", "R14 kéo lên +5V", lambda b: b.set_net("R14", "2", "+5V")),
    ("GT-05 BC-01 PWR-04", "R14 kéo lên 12 V", lambda b: b.set_net("R14", "2", "12V_IN")),
    ("GT-05 BC-01 PWR-04", "KIT_SDA kéo lên KIT_5V", lambda b: (b.set_net("R14", "1", "KIT_SDA"), b.set_net("R14", "2", "KIT_5V"))),
    ("GT-05 BC-01 PWR-04", "LCD_SCL kéo lên +5V, qua trở 33 Ω", lambda b: (b.set_net("R15", "1", "LCD_SCL"), b.set_net("R15", "2", "+5V"))),
    ("GT-06", "Hai mã LCSC cho cùng một MPN", lambda b: edit_part_field(b, "R10", "LCSC", "C1")),
    ("GT-06", "Một mã LCSC cho hai MPN", lambda b: edit_part_field(b, "U6", "LCSC", "C6186")),
    ("TT-02 ADC-03", "R12 = 200 Ω, trùng mức với J7", lambda b: b.set_mpn("R12", "0603WAF2000T5E", "200 Ω")),
    ("TT-02 ADC-03", "R12 = 261 Ω, vừa dưới 100 mV", lambda b: b.set_mpn("R12", "0603WAF2610T5E", "261 Ω")),
    ("TT-03 SX-07 ADC-01", "C21 = 22 µF", lambda b: b.set_mpn("C21", "CL21A226MAQNNNE", "22 µF")),
    ("TT-04 BC-01", "U3 lấy nguồn từ +3V3", lambda b: b.set_net("U3", "3", "+3V3")),
    ("TT-06 BC-01", "U6 lấy nguồn từ +5V", lambda b: b.set_net("U6", "8", "+5V")),
    ("TT-09 GT-01", "D4 thành loại 14 V", lambda b: b.set_mpn("D4", "SMBJ14CA")),
    ("DR-01", "ERC có một vi phạm", lambda b: edit_report(b, "erc", lambda d: d["sheets"][-1]["violations"].append({"type": "pin_not_connected", "severity": "warning"}))),
    ("DR-01", "Báo cáo ERC mất trang Tamper", lambda b: edit_report(b, "erc", lambda d: d.update(sheets=[s for s in d["sheets"] if s["path"] != "/Tamper/"]))),
    ("DR-02", "DRC thấy sơ đồ lệch PCB", lambda b: edit_report(b, "drc", lambda d: d["schematic_parity"].append({"type": "net_conflict", "severity": "error", "items": []}))),
    ("DR-02", "DRC có lỗi khoảng cách", lambda b: add_drc_violation(b, "error")),
    ("DR-02", "DRC có lỗi không ghi mức", lambda b: add_drc_violation(b, None)),
    ("DR-02", "DRC còn dây chưa nối", lambda b: edit_report(b, "drc", lambda d: d["unconnected_items"].append({"description": "thiếu", "items": []}))),
    ("DR-04", "DRC tắt thêm phép kiểm", lambda b: edit_report(b, "drc", lambda d: d["ignored_checks"].append({"key": "clearance"}))),
    ("DR-04", "ERC tắt thêm phép kiểm", lambda b: edit_report(b, "erc", lambda d: d["ignored_checks"].append({"key": "pin_to_pin"}))),
    ("DR-04", "DRC không chạy mức cảnh báo", lambda b: edit_report(b, "drc", lambda d: d.update(included_severities=["error"]))),
    ("DR-04", "DRC không ghi danh sách phép bị tắt", lambda b: edit_report(b, "drc", lambda d: d.pop("ignored_checks"))),
    ("DR-05 DR-06", "Dây mảnh không thuộc net nào", lambda b: add_netless_trace(b, 0.05)),
    ("DR-05", "Dây đủ rộng nhưng không thuộc net nào", lambda b: add_netless_trace(b, 0.5)),
    ("DR-05 SX-08", "Mất mọi via của +3V3", lambda b: remove_vias(b, "+3V3")),
    ("DR-05 DR-06", "Mất dây SW", lambda b: edit_traces(b, "SW", lambda cha, x: cha.remove(x))),
    ("DR-05", "Pad R14.2 dịch xa khỏi dây", lambda b: move_pad(b, "R14", "2")),
    ("DR-06", "Dây +5V còn 0,2 mm", lambda b: set_trace_width(b, "+5V", 0.2)),
    ("DR-06", "Một dây tín hiệu 0,19 mm", lambda b: set_trace_width(b, "LCD_CS", 0.19, 1)),
    ("SX-01", "BOM ghi sai trị số R13", lambda b: b.edit_csv_row("bom", "R13", Value="0603WAF4702T5E")),
    ("SX-01", "BOM thiếu C25", lambda b: b.edit_csv_row("bom", "C25", xoa=True)),
    ("SX-01", "BOM lặp C25", lambda b: b.edit_csv_row("bom", "C25", lap=True)),
    ("SX-01", "BOM ghi FB2 không lắp", lambda b: b.edit_csv_row("bom", "FB2", DNP="DNP")),
    ("SX-01", "BOM ghi số lượng 0", lambda b: b.edit_csv_row("bom", "U5", Qty="0")),
    ("SX-01", "BOM ghi số lượng 2 cho một linh kiện", lambda b: b.edit_csv_row("bom", "U5", Qty="2")),
    ("SX-01", "BOM sai footprint", lambda b: b.edit_csv_row("bom", "C25", Footprint="cuprio:C0603_C25")),
    ("SX-02", "File vị trí thiếu U8", lambda b: b.edit_csv_row("pos", "U8", xoa=True)),
    ("SX-02", "File vị trí lặp U8", lambda b: b.edit_csv_row("pos", "U8", lap=True)),
    ("SX-02", "File vị trí ghi sai MPN", lambda b: b.edit_csv_row("pos", "R13", Val="0603WAF4702T5E")),
    ("SX-02", "File vị trí ghi sai footprint", lambda b: b.edit_csv_row("pos", "R13", Package="R0805_R13")),
    ("SX-03", "U8 xoay 90° trong file vị trí", lambda b: b.edit_csv_row("pos", "U8", Rot=str(position_value(b, "U8", "Rot") + 90))),
    ("SX-03", "U8 lệch 0,02 mm", lambda b: b.edit_csv_row("pos", "U8", PosX=str(position_value(b, "U8", "PosX") + 0.02))),
    ("SX-03", "U6 xoay 180° trong file vị trí", lambda b: b.edit_csv_row("pos", "U6", Rot=str(position_value(b, "U6", "Rot") + 180))),
    ("SX-03", "U5 ghi mặt dưới", lambda b: b.edit_csv_row("pos", "U5", Side="bottom")),
    ("SX-03", "U8 lệch 1 mm", lambda b: b.edit_csv_row("pos", "U8", PosX="0")),
    ("SX-03", "U5 nằm mặt dưới trên PCB và file vị trí", lambda b: (set_pcb_placement(b, "U5", layerRef="B.Cu"), b.edit_csv_row("pos", "U5", Side="bottom"))),
    ("SX-04", "FB2 không lắp ở mọi file", lambda b: (mark_dnp(b, "FB2"), b.edit_csv_row("bom", "FB2", DNP="DNP"), b.edit_csv_row("pos", "FB2", xoa=True))),
    ("SX-04 SX-02", "R22 bị đổi thành có lắp", lambda b: unmark_dnp(b, "R22")),
    ("SX-05 GT-01", "C3 là tụ 25 V trên 12V_P", lambda b: b.set_mpn("C3", "CL31A106KAHNNNE")),
    ("SX-05 GT-01", "C23 là tụ 25 V trên SNUB", lambda b: b.set_mpn("C23", "CL10B102KA8NNNC")),
    ("SX-05 GT-01", "C4 là tụ 10 V, chưa gấp đôi 5,28 V", lambda b: b.set_mpn("C4", "CL21A226MPQNNNE")),
    ("SX-05 BC-01", "C17 nối vào net lạ, không biết điện áp", lambda b: b.set_net("C17", "1", "NET_LA")),
    ("SX-05 GT-01", "C2 là tụ 6,3 V trên đường 12 V", lambda b: b.set_mpn("C2", "CL31A106KQHNNNE")),
    ("SX-05 GT-01", "C2 là tụ 25 V, chưa gấp đôi 15 V", lambda b: b.set_mpn("C2", "CL31A106KAHNNNE")),
    ("GT-01", "D4 loại 20 V kẹp ở 32,4 V, SX-06 vẫn đạt", lambda b: b.set_mpn("D4", "SMBJ20CA")),
    ("SX-06 GT-01", "D4 loại 22 V kẹp ở 35,5 V", lambda b: b.set_mpn("D4", "SMBJ22CA")),
    ("SX-06 GT-01", "D4 loại 150 V", lambda b: b.set_mpn("D4", "SMBJ150CA")),
    ("SX-07", "C25 (0805) đặt trên footprint 0603", lambda b: change_footprint(b, "C25", "C0805", "C0603")),
    ("SX-07", "D4 (SMB) đặt trên footprint SMA", lambda b: change_footprint(b, "D4", "SMB_L4.6-W3.6-LS5.4-BI", "SMA_L4.3-W2.6-LS5.2-RD")),
    ("SX-07", "U6 thân hẹp đặt trên SOIC-8 thân rộng", lambda b: change_footprint(b, "U6", "SOIC-8", "SOIC-8_L5.3-W7.5-P1.27")),
    ("SX-07 GT-01 TT-06", "U6 đổi sang MPN lạ", lambda b: b.set_mpn("U6", "MAX3485ESA")),
    ("SX-08", "Thiếu Gerber mặt sau", lambda b: (b.d / "fab/devkit" / c.GERBER[1]).unlink()),
    ("SX-08", "Gerber mặt sau không có hình", lambda b: (b.d / "fab/devkit" / c.GERBER[1]).write_text(
        "%TF.ProjectId,Door_face_terminal,x*%\n%TF.FileFunction,Copper,L2,Bot*%\n%MOMM*%\nG04 D01*\nG04 APERTURE END LIST*\nM02*\n")),
    ("SX-08", "Gerber mặt trên bị cụt", lambda b: truncate_half(b.d / "fab/devkit" / c.GERBER[0])),
    ("SX-08", "Gerber của board cũ", lambda b: b.replace_text("fab/devkit/" + c.GERBER[0], "ProjectId,Door_face_terminal", "ProjectId,esp32s3-door")),
    ("SX-08", "Gerber mặt trên ghi đơn vị inch", lambda b: b.replace_text("fab/devkit/" + c.GERBER[0], "%MOMM*%", "%MOIN*%")),
    ("SX-08", "File khoan ghi đơn vị inch", lambda b: b.replace_text("fab/devkit/" + c.KHOAN, "METRIC", "INCH")),
    ("SX-08", "File khoan thiếu một lỗ", lambda b: b.replace_text("fab/devkit/" + c.KHOAN, "X173.5Y-93.0\n", "")),
    ("SX-08", "Mất file khoan", lambda b: (b.d / "fab/devkit" / c.KHOAN).unlink()),
    *(("BC-03 BC-01 " + P4_NC.get(g, ""), f"{g} ({j}.{p}) bị nối vào GND", lambda b, j=j, p=p: b.set_net(j, p, "GND"))
      for j, p, g in CHAN_CAM),
    ("GT-05 BC-01 PWR-04", "R14 kéo lên net lạ VCC_5V", lambda b: b.set_net("R14", "2", "VCC_5V")),
    ("GT-05 BC-01 PWR-04", "R14 kéo lên net lạ VCC_5V0", lambda b: b.set_net("R14", "2", "VCC_5V0")),
    ("BC-01 PWR-04", "R14 kéo lên +3V8, dưới mốc GT-05", lambda b: b.set_net("R14", "2", "+3V8")),
    ("BC-01", "R14 kéo lên net lạ VCC_2.8V, GT-05 không được báo nhầm", lambda b: b.set_net("R14", "2", "VCC_2.8V")),
    ("GT-05 BC-01 PWR-04", "R14 lên +5V qua trở R27", lambda b: (b.set_net("R14", "2", "X1"), b.set_net("R27", "1", "X1"))),
    ("TT-02 BC-01 TT-01 ADC-03", "J6.1 nối +3V3 thay vì GND", lambda b: b.set_net("J6", "1", "+3V3")),
    ("TT-02 BC-01 TT-01 ADC-03 IO-02 UART-02", "GPIO53 nối chung TAMPER", lambda b: b.set_net("J12", "14", "TAMPER")),
    ("TT-02 BC-01 TT-01 ADC-03 IO-02", "R10 nối nhầm vào TSW1", lambda b: b.set_net("R10", "1", "TSW1")),
    ("TT-02 BC-01 TT-01 ADC-03 IO-02", "R10 nối nhầm vào TSW2", lambda b: b.set_net("R10", "1", "TSW2")),
    ("TT-02 TT-03 SX-01 SX-02 SX-04 TT-01 ADC-03", "R3 đánh dấu không lắp", lambda b: mark_dnp(b, "R3")),
    ("TT-06 TT-02 TT-03 TT-04 SX-01 SX-02 SX-04 TT-01 ADC-03 PWR-04", "U3 không lắp", lambda b: mark_dnp(b, "U3")),
    ("TT-04 BC-01", "Chân hồi tiếp U5 nối +3V3", lambda b: b.set_net("U5", "5", "+3V3")),
    ("TT-04", "R26 = 30 kΩ, +5V chỉ còn 4,3 V", lambda b: b.set_mpn("R26", "0603WAF3002T5E", "30 kΩ")),
    ("BC-01", "Chân EN của U5 nối GND", lambda b: b.set_net("U5", "3", "GND")),
    ("BC-01", "J4.3 bỏ qua cầu chì F1", lambda b: b.set_net("J4", "3", "RS485_A")),
    ("BC-01 BC-03 GT-05 TT-01 TT-02 PWR-04 ADC-03 BOOT-01 UART-01 PWR-01 ADC-02 IO-01 SPI-01 USB-02", "J10 đảo hàng chẵn với hàng lẻ", lambda b: swap_j10_rows(b)),
    ("BC-01 BC-03 IO-03 UART-02", "RS485_TX nằm ở GPIO46 (nguồn VO4)", lambda b: (b.set_net("J12", "17", "RS485_TX"), b.set_net("J12", "11", "GND"))),
    ("BC-01 BC-03 IO-03", "KIT_5V vào LDO_VO4", lambda b: b.set_net("J12", "2", "KIT_5V")),
    ("TT-09 BC-01 PWR-02", "Nguồn vào J4.1 bỏ qua D4", lambda b: b.set_net("J4", "1", "12V_P")),
]


def swap_rs485_ab(b):
    b.set_net("J4", "3", "RS485_B_IN")
    b.set_net("J4", "4", "RS485_A_IN")


def swap_j10_rows(b):
    """Đổi net chân 2k−1 với 2k, như khi đặt footprint đảo hàng."""
    net = {x.get("pin"): n.get("name") for n in ET.parse(b.d / NET).getroot().find("nets") for x in n.findall("node") if x.get("ref") == "J10"}
    for k in range(1, 27, 2):
        for a, x in ((k, k + 1), (k + 1, k)):
            b.set_net("J10", str(a), net[str(x)])


# Hình tự vẽ, biết trước đáp án: số nhóm chân tách rời
def pad_xml(i, x, y, chan, quay=0):
    return (f'<Pad><Xform rotation="{quay}"/><Location x="{x}" y="{y}"/><StandardPrimitiveRef id="{i}"/>'
            f'<PinRef componentRef="{chan}" pin="1"/></Pad>')


def line_xml(x1, y1, x2, y2):
    return f'<Line startX="{x1}" startY="{y1}" endX="{x2}" endY="{y2}"><LineDesc lineWidth="0.2"/></Line>'


def polygon_xml(*pts):
    return "<Polygon>" + "".join(f'<{"PolyStepSegment" if i else "PolyBegin"} x="{x}" y="{y}"/>' for i, (x, y) in enumerate(pts)) + "</Polygon>"


def hole_xml(ma="PLATED", net="N"):
    return f'<Set net="{net}"><Hole x="0" y="0" diameter="0.5" platingStatus="{ma}"/></Set>'


def board_xml(tren, duoi="", lo=""):
    return ET.fromstring(
        '<r><EntryStandard id="C"><Circle diameter="1"/></EntryStandard><EntryStandard id="R"><RectCenter width="2" height="0.5"/></EntryStandard>'
        '<EntryStandard id="O"><Oval width="2" height="0.5"/></EntryStandard><EntryStandard id="D"><Oval width="0.5" height="2"/></EntryStandard>'
        f'<LayerFeature layerRef="F.Cu"><Set net="N">{tren}</Set></LayerFeature><LayerFeature layerRef="B.Cu"><Set net="N">{duoi}</Set></LayerFeature>'
        f'<LayerFeature layerRef="F.Cu_B.Cu">{lo}</LayerFeature></r>')


VUONG = polygon_xml((0, 0), (10, 0), (10, 10), (0, 10))
KHUNG = polygon_xml((0, 0), (10, 0), (10, 10), (0, 10), (0, 5), (3, 5), (3, 7), (7, 7), (7, 3), (3, 3), (3, 5), (0, 5))  # lỗ khoét 3..7
DAO = polygon_xml((4, 4), (6, 4), (6, 6), (4, 6))
A, B = pad_xml("C", 0, 0, "A"), pad_xml("C", 1, 1, "B")
HAI_MAT = pad_xml("C", 0, 0, "A"), pad_xml("C", 0, 0, "B")
HINH = [
    ("pad trong lỗ khoét", 2, (KHUNG + pad_xml("C", 5, 5, "A") + B,)),
    ("pad trong lỗ khoét, chạm mép", 1, (KHUNG + pad_xml("C", 6.6, 5, "A") + B,)),
    ("đảo đồng trong lỗ khoét", 2, (KHUNG + DAO + pad_xml("C", 5, 5, "A") + B,)),
    ("đảo đồng nối bằng dây", 1, (KHUNG + DAO + line_xml(5.5, 5, 8, 5) + pad_xml("C", 5, 5, "A") + B,)),
    ("pad ngoài mảng đồng", 2, (VUONG + pad_xml("C", 12, 5, "A") + B,)),
    ("pad chữ nhật ghi trước mảng đồng", 1, (pad_xml("R", 5, 5, "A") + VUONG + pad_xml("R", 8, 8, "B"),)),
    ("hai pad tròn chéo nhau, hở 0,018 mm", 2, (A + pad_xml("C", .72, .72, "B"),)),
    ("chữ nhật xoay 45° chạm", 1, (pad_xml("R", 0, 0, "A", 45) + pad_xml("C", 1, 1, "B"),)),
    ("chữ nhật xoay -45° không chạm", 2, (pad_xml("R", 0, 0, "A", -45) + pad_xml("C", 1, 1, "B"),)),
    ("oval ngang chạm", 1, (pad_xml("O", 0, 0, "A") + pad_xml("C", 1.4, 0, "B"),)),
    ("oval ngang xoay 90°", 2, (pad_xml("O", 0, 0, "A", 90) + pad_xml("C", 1.4, 0, "B"),)),
    ("oval dọc xoay 90°", 1, (pad_xml("D", 0, 0, "A", 90) + pad_xml("C", 1.4, 0, "B"),)),
    ("hai pad tròn cách 0,1 mm", 2, (A + pad_xml("C", 1.1, 0, "B"),)),
    ("lỗ mạ nối hai mặt", 1, (*HAI_MAT, hole_xml())),
    ("lỗ không mạ", 2, (*HAI_MAT, hole_xml("NONPLATED"))),
    ("lỗ mạ của net khác", 2, (*HAI_MAT, hole_xml(net="M"))),
    ("hai dây cắt nhau", 1, (line_xml(0, 0, 4, 4) + line_xml(0, 4, 4, 0) + A + pad_xml("C", 0, 4, "B"),)),
    ("hai dây cắt nhau khác mặt", 2, (line_xml(0, 0, 4, 4) + A, line_xml(0, 4, 4, 0) + pad_xml("C", 0, 4, "B"))),
    ("dây chữ T", 1, (line_xml(0, 0, 4, 0) + line_xml(2, 0, 2, 4) + A + pad_xml("C", 2, 4, "B"),)),
    ("dây hở 5 µm", 2, (line_xml(0, 0, 1, 0) + line_xml(1.205, 0, 3, 0) + A + pad_xml("C", 3, 0, "B"),)),
]


def break_jlc(b, f, a, moi):
    b.sua_jlc = True
    b.replace_text(f"fab/devkit/{f}", a, moi)


LOI += [
    ("SX-09", "BOM JLCPCB sai mã LCSC của U5", lambda b: break_jlc(b, c.JLC_BOM, "C841384", "C841385")),
    ("SX-09", "BOM JLCPCB thiếu C29", lambda b: break_jlc(b, c.JLC_BOM, ",C29", "")),
    ("SX-09", "BOM JLCPCB có R22 không lắp", lambda b: break_jlc(b, c.JLC_BOM, "R19,", "R19,R22,")),
    ("SX-09", "File vị trí JLCPCB xoay U7", lambda b: break_jlc(b, c.JLC_CPL, "U7,139.000000,-135.600000,Top,180", "U7,139.000000,-135.600000,Top,0")),
    ("SX-09", "File vị trí JLCPCB mất cột Layer", lambda b: break_jlc(b, c.JLC_CPL, "Layer", "Lop")),
]


def snapshot():
    return {**{r: c.sha256_of(p) for r, p in c.source_files(GOC).items()}, "ma": (GOC / "fab/devkit" / c.MA).read_bytes()}


def run_case(i):
    """Chạy ca thứ i trong tiến trình riêng; lỗi được trả về để subTest nêu tên ca hỏng."""
    with tempfile.TemporaryDirectory() as d:
        b = DesignCopy(d)
        try:
            LOI[i][2](b)
            return b.run_checker(), b.in_ra, b.doi_net
        except Exception as e:
            return e, "", False


class CheckerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.truoc = snapshot()

    @classmethod
    def tearDownClass(cls):  # KC-06
        assert snapshot() == cls.truoc, "bài kiểm đã làm đổi devkit/ hoặc fab/devkit/"

    def make_copy(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        return DesignCopy(d.name)

    def test_kc01_valid_design_passes(self):
        """Bộ trở khác cũng đạt: 1 kΩ / 510 Ω / 330 Ω."""
        b = self.make_copy()
        for r, m, v in (("R3", "1001", "1 kΩ"), ("R12", "5100", "510 Ω"), ("R13", "3300", "330 Ω")):
            b.set_mpn(r, f"0603WAF{m}T5E", v)
        self.assertEqual(b.run_checker(), (set(), NEN[1]), b.in_ra)

    def test_kc02_current_design(self):
        self.assertEqual(c.verdict(*c.run_checks(GOC)), NEN)

    def test_kc03_kc04_injected_faults(self):
        with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as p:
            ra = list(p.map(run_case, range(len(LOI))))
        for (ma, ten, _), (kq, in_ra, doi_net) in zip(LOI, ra):
            with self.subTest(ma=ma, loi=ten):
                if isinstance(kq, Exception):
                    raise kq
                ma = ma.split()
                bo = {m[1:] for m in ma if m[0] == "-"}
                them = {m for m in ma if m[0] != "-"}
                canh = {m for m in them if m == "TT-03"}
                loi, nhe = kq
                if doi_net and "DR-05" not in them:
                    loi.discard("DR-05")  # pad đổi net mà dây chưa đi lại, nên đồng luôn đứt
                self.assertEqual((loi, nhe), ((NEN[0] | them - canh) - bo, (NEN[1] | canh) - bo), in_ra)

    def test_copper_synthetic_shapes(self):
        for ten, can, hinh in HINH:
            with self.subTest(ten):
                nhom = c.copper.connected_groups(c.copper.read_copper(board_xml(*hinh))[0]["N"])
                self.assertEqual((len(nhom), set.union(*nhom)), (can, {"A.1", "B.1"}))

    def test_dr05_net_without_copper(self):
        hinh, rong = c.copper.read_copper(ET.parse(GOC / PCB).getroot())
        del hinh["TSW1"]
        with mock.patch.object(c.copper, "read_copper", return_value=(hinh, rong)):
            self.assertEqual(c.run_checks(GOC)[1]["DR-05"], ["TSW1: không có đồng"])

    def test_sx08_each_gerber_layer(self):
        """Mỗi file mang nội dung của lớp kế tiếp: cả 8 phải bị nêu tên."""
        b = self.make_copy()
        ps = [b.d / "fab/devkit" / f for f in c.GERBER]
        nd = [p.read_bytes() for p in ps]
        for p, x in zip(ps, nd[1:] + nd[:1]):
            p.write_bytes(x)
        self.assertEqual(b.run_checker()[0], {"SX-08"})
        self.assertEqual([f for f in c.GERBER if f"SX-08 {f}" not in b.in_ra], [])

    def test_capacitor_voltage_codes(self):
        """Chép từ Samsung CL tr. 4 và Yageo tr. 2, không lấy từ script."""
        for mpn, v in (("CL10A105KQ8NNNC", 6.3), ("CL21A226MPQNNNE", 10), ("CL10A105KO8NNNC", 16), ("CL21A106KAYNNNE", 25), ("CL31A106KLHNNNE", 35),
                       ("CL31A106KBHNNNE", 50), ("CC0603KRX7R5BB104", 6.3), ("CC0603KRX7R6BB104", 10), ("CC0603KRX7R7BB104", 16),
                       ("CC0603KRX7R8BB104", 25), ("CC0603KRX7R9BB104", 50), ("CC0603KRX7R0BB104", 100), ("GRM188", None)):
            self.assertEqual(c.voltage_rating(mpn), v, mpn)

    def test_high_voltage_nets(self):
        for n in ("VIN", "VBUS", "SW", "BST", "SNUB", "+5V", "KIT_5V", "12V_IN", "VCC_4V", "VCC_5V0", "VBAT_4V2", "VCC_4.2V", "3V3_5V"):
            self.assertTrue(c.is_high_voltage_net(n), n)
        for n in ("GND", "+3V3", "+2V8", "VCC_2.8V", "VCC_3.9V", "VCC_1V8", "CAM_Y5", "RS485_A"):
            self.assertFalse(c.is_high_voltage_net(n), n)

    def test_kc03_tt01(self):
        for ten, cai, chu in (
                ("Bộ trở cũ 10 / 10 / 4,7 kΩ", use_old_resistors, "chỉ J6 nhấn: 1.584–1.716 V"),
                ("R12 = 390 Ω, vừa quá 1,4 V", lambda b: b.set_mpn("R12", "0603WAF3900T5E", "390 Ω"), "chỉ J6 nhấn: "),
                ("R12 = 370 Ω loại ±5%, ±1% thì đạt", lambda b: b.set_mpn("R12", "0603WAJ0371T5E", "370 Ω"), "chỉ J6 nhấn: "),
                ("Thêm R99 từ TAMPER xuống GND", add_part_on_tamper, "không tính được: TAMPER phải có đúng 4")):
            with self.subTest(ten):
                b = self.make_copy()
                cai(b)
                self.assertIn("TT-01", b.run_checker()[0])
                self.assertIn(f"TT-01 {chu}", b.in_ra)
                self.assertFalse({"DB-01", "DB-02", "BC-02"} & b.run_checker()[0], b.in_ra)

    def test_threshold_edges(self):
        """Dịch số liệu IC quanh ngưỡng: ngay trong thì đạt, ngay ngoài thì đỏ."""
        for ma, ic, trong, ngoai in (
                ("PWR-04", "AMS1117-3.3", (3.2, 3.6), (3.2, 3.601)),
                ("TT-03", "AMS1117-3.3", (2.01, 3.3), (2.0, 3.3)),
                ("TT-04", "LMR33630ADDAR", (0.937, 1.015), (0.936, 1.015)),
                ("TT-06", "AMS1117-3.3", (3.14, 3.46), (3.13, 3.46)),
                ("TT-06", "AMS1117-3.3", (3.14, 3.46), (3.14, 3.47))):
            for v, do in ((trong, False), (ngoai, True)):
                with self.subTest(ma=ma, v=v), mock.patch.dict(c.IC_NGUON, {ic: v}):
                    self.assertEqual(bool(c.run_checks(GOC)[1][ma]), do)

    def test_kc03_dr03(self):
        for ten, ham, canh in (("sạch", lambda d: d["violations"].clear(), False),
                               ("chỉ có cảnh báo in lụa", lambda d: d.update(violations=[{"type": "silk_overlap", "severity": "warning"}]), False),
                               ("cảnh báo khác", lambda d: d.update(violations=[{"type": "track_dangling", "severity": "warning"}]), True)):
            with self.subTest(ten):
                b = self.make_copy()
                edit_report(b, "drc", ham)
                self.assertEqual("DR-03" in b.run_checker()[1], canh, b.in_ra)

    def test_neck_2_mm(self):
        """+5V không có đoạn thắt nào. Thêm đoạn 0,3 mm: tổng quá 2 mm mới là lỗi."""
        import xml.etree.ElementTree as E
        goc = E.parse(GOC / PCB).getroot()
        for them, do in ((1.9, False), (2.1, True)):
            hinh, rong = c.copper.read_copper(goc)
            rong["+5V"][0.3] += them
            with self.subTest(them), mock.patch.object(c.copper, "read_copper", return_value=(hinh, rong)):
                self.assertEqual(bool(c.run_checks(GOC)[1]["DR-06"]), do)

    def test_unknown_shape_not_ignored(self):
        b = self.make_copy()
        edit_xml(b.d / PCB, lambda r: next(x for x in r.iter() if c.local_tag(x) == "LineDesc").set("x", "1") or [
            setattr(x, "tag", x.tag.replace("PolyStepSegment", "PolyStepCurve")) for x in list(r.iter())[:200000] if c.local_tag(x) == "PolyStepSegment"])
        b.run_checker()
        for ma in ("DR-05", "DR-06"):
            self.assertIn(f"{ma} không tính được", b.in_ra)

    def test_p4_catalog(self):
        b = self.make_copy()
        path = b.d / c.P4_DOC
        text = path.read_text()
        self.assertEqual(len(c.P4_STATIC | c.P4_MANUAL), 25)
        self.assertTrue(c.P4_STATIC.isdisjoint(c.P4_MANUAL))
        self.assertEqual(set(RULES["BOOT-01"]["design"]["pins"]["-"].split()), {"J10.8", "J10.10", "J10.26"})
        self.assertEqual(RULES["ADC-03"]["design"]["thresholds_v"], [.72, 1, 1.4])
        self.assertEqual(RULES["ADC-03"]["design"]["error_v"], .012)
        self.assertEqual(RULES["IO-02"]["design"]["values_si"]["R10"], 10000)
        self.assertFalse(c.sync_rows(path, RULES))
        for bad in (text.replace("| EN-01 |", "| |"), text + "   | BOOT-01 | trùng |\n",
                    text + "| INVAL_1-01 | lạ |\n", text + "| ZZ-XX | sai định dạng |\n"):
            path.write_text(bad)
            with self.assertRaises(ValueError):
                c.sync_rows(path, RULES)
        path.write_bytes(b"\xff")
        self.assertIn("NG-01", b.run_checker()[0])
        self.assertIn(c.P4_DOC, b.in_ra)

    def test_p4_catalog_source(self):
        b = self.make_copy()
        path = b.d / c.CATALOG
        original = path.read_text()
        for bad in ("{", original.replace('"gpio": 53', '"gpio": 53, "gpio": 53'),
                    original.replace('"R10": 10000', '"R10": true'),
                    original.replace('"error_v": 0.012', '"error_v": -1'),
                    original.replace('"source": "SCH, Power Supply"', '"source": ""'),
                    original.replace('"hardware":', '"unknown":')):
            path.write_text(bad)
            with self.assertRaises(ValueError):
                c.read_catalog(b.d)
        self.assertEqual(b.run_checker()[0], {"NG-01"})
        path.write_text(original.replace('"R10": 10000', '"R10": 47000'))
        self.assertEqual(b.run_checker()[0], {"NG-01", "IO-02"})
        changed = c.read_catalog(b.d)
        for doc in (c.P4_DOC, YC):
            c.sync_rows(b.d / doc, changed, write=True)
            self.assertIn("R10 47 kΩ", (b.d / doc).read_text())
            self.assertFalse(c.sync_rows(b.d / doc, changed))
        self.assertEqual(b.run_checker()[0], {"IO-02"})
        for doc in (c.P4_DOC, YC):
            c.sync_rows(b.d / doc, RULES, write=True)
        path.write_text(original)
        b.replace_text(c.P4_DOC, "R10 10 kΩ", "R10 47 kΩ")
        self.assertEqual(b.run_checker()[0], {"NG-01"})

    def test_p4_nc_and_multiple_nets(self):
        parts, nets, _ = c.read_netlist(GOC / NET)
        self.assertFalse(c.p4_wiring(parts, nets, RULES))
        for wrong in (set(), {"GND"}, {"GND", *nets["J10", "8"]}, nets["J10", "10"]):
            with self.subTest(nets=wrong):
                errors = c.p4_wiring(parts, {**nets, ("J10", "8"): wrong}, RULES)
                self.assertEqual(set(errors), {"BOOT-01", "UART-01"})
        self.assertIn("ADC-02", c.p4_wiring(parts, {**nets, ("J10", "13"): {"TAMPER", "GND"}}, RULES))

    def test_p4_missing_or_wrong_parts(self):
        parts, nets, _ = c.read_netlist(GOC / NET)
        for code, refs in (("PWR-02", "C3 C26"), ("ADC-01", "C21"), ("IO-02", "R10"), ("SPI-01", "R19 R20 R21")):
            for ref in refs.split():
                for fault in ({"lap": False}, {"MPN": "CC0603KRX7R9BB102"}, {"MPN": None}):
                    with self.subTest(ref=ref, fault=fault):
                        bad = {**parts, ref: {**parts[ref], **fault}}
                        self.assertEqual(set(c.p4_wiring(bad, nets, RULES)), {code})

    def test_p4_adc_boundaries(self):
        levels = {"cả hai nhấn": (.55, .61), "chỉ J7 nhấn": (.83, .91),
                  "chỉ J6 nhấn": (1.10, 1.21), "cả hai nhả": (3.2, 3.4)}
        self.assertFalse(c.adc_thresholds(levels, RULES["ADC-03"]["design"]))
        for i, threshold in enumerate((.72, 1.00, 1.40)):
            below, above = list(levels)[i:i + 2]
            for state, value, fails in ((below, threshold - .013, False), (below, threshold - .012, True),
                                        (above, threshold + .011, True), (above, threshold + .012, False)):
                with self.subTest(state=state, value=value):
                    self.assertEqual(bool(c.adc_thresholds({**levels, state: (value, value)}, RULES["ADC-03"]["design"])), fails)

    def test_kc03_every_code_has_fault(self):
        muc = c.read_requirements(GOC)[0]
        rieng = {"NG-01", "NG-02", "NG-03", "TT-01", "DR-03"}  # có bài riêng ở trên và dưới
        cases = {code for m, *_ in LOI for code in m.split()}
        self.assertTrue(c.P4_STATIC <= cases, c.P4_STATIC - cases)
        self.assertEqual(set(muc), {m.split()[0] for m, *_ in LOI} | rieng)

    def test_kc05_missing_empty_broken_files(self):
        for f in c.FILE.values():
            for ten, cai in (("mất", pathlib.Path.unlink), ("rỗng", lambda p: p.write_text("")),
                             ("cụt", lambda p: p.write_bytes(p.read_bytes()[:len(p.read_bytes()) // 2]))):
                with self.subTest(file=f, kieu=ten):
                    if f.endswith(".csv") and ten == "cụt":
                        continue  # CSV cụt vẫn đọc được; NG-03 bắt, xem bài dưới
                    b = self.make_copy()
                    cai(b.d / "fab/devkit" / f)
                    self.assertIn("NG-01", b.run_checker()[0])
                    self.assertIn(f"NG-01 {f}", b.in_ra)

    def test_ng01_incomplete_report(self):
        for k, ten, ham in (("erc", "không trang nào", lambda d: d.update(sheets=[])), ("erc", "trang thiếu kết quả", lambda d: d["sheets"][0].pop("violations")),
                            ("erc", "của board khác", lambda d: d.update(source="x")), ("drc", "của board khác", lambda d: d.update(source="x")),
                            ("drc", "thiếu violations", lambda d: d.pop("violations")), ("drc", "thiếu phần so sơ đồ", lambda d: d.pop("schematic_parity")), ("drc", "thiếu unconnected", lambda d: d.pop("unconnected_items")),
                            ("drc", "kết quả null", lambda d: d.update(violations=None, unconnected_items=None))):
            with self.subTest(k=k, ten=ten):
                b = self.make_copy()
                edit_report(b, k, ham)
                self.assertIn("NG-01", b.run_checker()[0])

    def test_ng01_csv_extra_or_missing_column(self):
        for them in ('"C2","CL31A106KBHNNNE","cuprio:C1206_C2","1","","thay bằng 25 V"', '"C2 đổi sang loại khác"'):
            with self.subTest(them):
                b = self.make_copy()
                p = b.d / "fab/devkit" / c.FILE["bom"]
                p.write_text(p.read_text().rstrip("\n") + f"\n{them}\n")
                self.assertIn("NG-01", b.run_checker()[0])

    def test_ng01_exported_from_old_board(self):
        b = self.make_copy()
        b.replace_text(NET, f"devkit/{c.TEN}", "esp32s3-door")
        self.assertIn("NG-01", b.run_checker()[0])

    def test_ng02_design_file_changed(self):
        for ten, cai in (("sửa", lambda d: (d / "devkit/fp-lib-table").write_text("x")),
                         ("mất", lambda d: (d / "devkit/fp-lib-table").unlink()),
                         ("thêm", lambda d: (d / "devkit/moi").write_text("x"))):
            with self.subTest(ten):
                b = self.make_copy()
                cai(b.d)
                self.assertIn("NG-02", b.run_checker(ghi=False)[0])

    def test_ng03_exported_file_changed(self):
        for ten, cai in (("cụt", lambda d: d.write_bytes(d.read_bytes()[:500])), ("thừa", lambda d: shutil.copy(d, f"{d}.cu"))):
            with self.subTest(ten):
                b = self.make_copy()
                cai(b.d / "fab/devkit" / c.FILE["bom"])
                self.assertIn("NG-03", b.run_checker(ghi=False)[0])

    def test_ng03_unexpected_file_even_if_hashed(self):
        for ten in ("cu.csv", "cu-backups.csv"):
            b = self.make_copy()
            (b.d / "fab/devkit" / ten).write_text("x")
            self.assertIn("NG-03", b.run_checker()[0])
            with self.assertRaises(SystemExit):
                c.record_hashes(b.d)

    def test_ng_missing_hash_list(self):
        b = self.make_copy()
        (b.d / "fab/devkit" / c.MA).unlink()
        self.assertIn("NG-02", b.run_checker(ghi=False)[0])

    def test_record_hashes_rejects_stale_exports(self):
        b = self.make_copy()
        (b.d / "devkit/fp-lib-table").touch()
        with self.assertRaises(SystemExit):
            c.record_hashes(b.d)

    def test_record_hashes_rejects_missing_lcsc(self):
        b = self.make_copy()
        edit_part_field(b, "U5", "LCSC", "")
        with self.assertRaises(SystemExit):
            c.record_hashes(b.d)

    def test_record_hashes_from_cli(self):
        b = self.make_copy()
        goc = (b.d / "fab/devkit" / c.MA).read_bytes()
        (b.d / "fab/devkit" / c.MA).unlink()
        for f in c.XUAT_KICAD:  # git clone không giữ giờ sửa file
            (b.d / "fab/devkit" / f).touch()
        r = subprocess.run([sys.executable, c.__file__, "--ghi-ma", "--root", b.d], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual((b.d / "fab/devkit" / c.MA).read_bytes(), goc)

    def test_unchecked_code_is_error(self):
        b = self.make_copy()
        b.replace_text(YC, "| TT-09 |", "| TT-10 | Mã mới | | Chặn |\n| TT-09 |")
        self.assertIn("NG-01", b.run_checker()[0])
        path = b.d / c.CATALOG
        rules = json.loads(path.read_text())
        rules["TT-10"] = {**rules["TT-09"], "requirement": "Mã mới"}
        path.write_text(json.dumps(rules))
        self.assertIn("TT-10", b.run_checker()[0])


if __name__ == "__main__":
    unittest.main()
