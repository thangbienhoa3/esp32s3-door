"""Kiểm chính check_devkit.py bằng cách cài lỗi vào bản sao (nhóm 12, docs/ky-thuat/yeu-cau-kiem-thu.md).

Chạy: python3 tests/test_checkers.py"""
import csv, json, os, pathlib, re, shutil, subprocess, sys, tempfile, unittest
from concurrent.futures import ProcessPoolExecutor
from unittest import mock
import xml.etree.ElementTree as ET

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import check_devkit as c

GOC = pathlib.Path(__file__).resolve().parent.parent
NET, PCB = (f"fab/devkit/{c.FILE[k]}" for k in ("net", "pcb"))
YC = "docs/ky-thuat/yeu-cau-kiem-thu.md"
NEN = (set(), {"TT-08", "DR-03"})  # KC-02: lỗi đã biết của bản hiện tại


def sua_xml(p, ham):
    t = ET.parse(p)
    ham(t.getroot())
    t.write(p, encoding="utf-8", xml_declaration=True)


class BanSao:
    """Bản sao devkit/, fab/devkit/ và file yêu cầu; mọi thay đổi chỉ nằm ở đây."""

    doi_net = False

    def __init__(self, d):
        self.d = pathlib.Path(d)
        for x in ("devkit", "fab/devkit"):
            shutil.copytree(GOC / x, self.d / x)
        (self.d / YC).parent.mkdir(parents=True)
        shutil.copy2(GOC / YC, self.d / YC)

    def chu(self, f, a, b):
        t = (self.d / f).read_text(encoding="utf-8")
        assert a in t, (f, a)
        (self.d / f).write_text(t.replace(a, b), encoding="utf-8")

    def so_do_net(self, ref, chan, net):
        def ham(r):
            nets = r.find("nets")
            cu, nut = next((n, x) for n in nets for x in n.findall("node") if (x.get("ref"), x.get("pin")) == (ref, chan))
            cu.remove(nut)
            if net:
                moi = next((n for n in nets if n.get("name") == net), None)
                (ET.SubElement(nets, "net", name=net) if moi is None else moi).append(nut)
        sua_xml(self.d / NET, ham)

    def pcb_net(self, ref, chan, net, lop=".Cu"):
        """Đổi net của đúng một chân; net=None là pad không thuộc net nào."""
        self.doi_net = True

        def ham(r):
            thay = 0
            for l in r.iter():
                if c.the(l) != "LayerFeature" or not l.get("layerRef", "").endswith(lop):
                    continue
                for s in list(l):
                    for pad in list(s):
                        if any(c.the(x) == "PinRef" and (x.get("componentRef"), x.get("pin")) == (ref, chan) for x in pad):
                            s.remove(pad)
                            ET.SubElement(l, s.tag, {"net": net} if net else {}).append(pad)
                            thay += 1
            assert thay, (ref, chan)
        sua_xml(self.d / PCB, ham)

    def noi(self, ref, chan, net):
        """Đổi net ở cả sơ đồ lẫn PCB, như khi người vẽ nối sai rồi cập nhật PCB."""
        self.so_do_net(ref, chan, net)
        self.pcb_net(ref, chan, net)

    def mpn(self, ref, moi, bang=None, xoa_lcsc=True):
        """Đổi MPN ở sơ đồ và PCB. `bang`: trị số mới thì sửa luôn bảng yêu cầu."""
        def ham(r):
            k = next(x for x in r.find("components") if x.get("ref") == ref)
            self.cu = k.findtext("value")
            k.find("value").text = moi
            for f in k.iter("field"):
                if f.get("name") == "MPN":
                    f.text = moi
                elif f.get("name") == "LCSC" and xoa_lcsc:
                    f.text = None
        sua_xml(self.d / NET, ham)

        self.dong_csv("bom", ref, Value=moi)
        self.dong_csv("pos", ref, Val=moi)

        def ham2(r):
            k = next(x for x in r.iter() if c.the(x) == "Component" and x.get("refDes") == ref)
            k.set("part", k.get("part").replace(self.cu, moi))
            self.pcb_mpn(r, ref, moi)
        sua_xml(self.d / PCB, ham2)
        if bang:
            t = (self.d / YC).read_text(encoding="utf-8")
            t, n = re.subn(rf"^\| {ref} \| {re.escape(self.cu)} \| [^|]+ \|", f"| {ref} | {moi} | {bang} |", t, flags=re.M)
            assert n == 1, ref
            (self.d / YC).write_text(t, encoding="utf-8")

    def dong_csv(self, k, ref, xoa=False, lap=False, **cot):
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
    def pcb_mpn(r, ref, moi):
        k = next(b for b in r.iter() if c.the(b) == "BomItem" and any(c.the(x) == "RefDes" and x.get("name") == ref for x in b))
        for x in k.iter():
            if x.get("textualCharacteristicName") in ("MPN", "Value"):
                x.set("textualCharacteristicValue", moi)

    def xoa_pcb(self, ref):
        def ham(r):
            for cha in list(r.iter()):
                for x in list(cha):
                    if c.the(x) == "Component" and x.get("refDes") == ref or c.the(x) == "PinRef" and x.get("componentRef") == ref:
                        cha.remove(x)
        sua_xml(self.d / PCB, ham)

    def ket_qua(self, ghi=True):
        """Chạy như người dùng chạy: (mã LỖI, mã CẢNH BÁO), đồng thời kiểm mã thoát."""
        if ghi:
            c.viet_ma(self.d)
        r = subprocess.run([sys.executable, c.__file__, "--root", self.d], capture_output=True, text=True)
        self.in_ra = r.stdout + r.stderr
        loi, canh = (set(re.findall(rf"^{x} +(\w\w-\d\d) ", r.stdout, re.M)) for x in ("LỖI", "CẢNH BÁO"))
        assert r.returncode == bool(loi) and ("KHÔNG ĐẠT" in r.stdout) == bool(loi), (r.returncode, self.in_ra)
        return loi, canh


def them_linh_kien(b):
    def ham(r):
        k = ET.SubElement(r.find("components"), "comp", ref="R99")
        ET.SubElement(k, "value").text = "0603WAF1002T5E"
        ET.SubElement(k, "libsource", lib="x", part="x")
        for n in r.find("nets"):
            if n.get("name") in ("GND", "+3V3"):
                ET.SubElement(n, "node", ref="R99", pin="1" if n.get("name") == "GND" else "2")
    sua_xml(b.d / NET, ham)


def nguoc(b, ref, n1, n2):
    b.noi(ref, "1", n2)
    b.noi(ref, "2", n1)


# Chép riêng từ sơ đồ kit, không lấy từ script: script thiếu chân thì bài kiểm phải thấy
CHAN_CAM = [("J10", "13", "GPIO3"), ("J10", "14", "GPIO46"),
            *((j, p, g) for j in ("J11", "J12") for p, g in (("11", "GPIO37"), ("12", "GPIO36"), ("13", "GPIO35"), ("14", "GPIO0"), ("15", "GPIO45")))]


def khong_lap(b, ref):
    sua_xml(b.d / NET, lambda r: ET.SubElement(next(k for k in r.find("components") if k.get("ref") == ref), "property", name="dnp"))


def them_vao_tamper(b):
    """R99 lên TAMPER, có đủ ở sơ đồ, PCB và bảng yêu cầu: chỉ phần tính toán mới thấy sai."""
    def sd(r):
        k = ET.fromstring(ET.tostring(next(x for x in r.find("components") if x.get("ref") == "R3")))
        k.set("ref", "R99")
        r.find("components").append(k)
        for n in r.find("nets"):
            if n.get("name") in ("TAMPER", "GND"):
                ET.SubElement(n, "node", ref="R99", pin="1" if n.get("name") == "TAMPER" else "2")
    sua_xml(b.d / NET, sd)

    def pcb(r):
        for cha in list(r.iter()):
            for x in list(cha):
                if c.the(x) == "Component" and x.get("refDes") == "R3" or c.the(x) == "BomItem" and any(y.get("name") == "R3" for y in x):
                    m = ET.fromstring(ET.tostring(x).replace(b'refDes="R3"', b'refDes="R99"').replace(b'name="R3"', b'name="R99"'))
                    cha.append(m)
        lop = next(l for l in r.iter() if c.the(l) == "LayerFeature" and l.get("layerRef") == "F.Cu")
        for chan, net in (("1", "TAMPER"), ("2", "GND")):
            ET.SubElement(ET.SubElement(lop, "Set", net=net), "PinRef", componentRef="R99", pin=chan)
    sua_xml(b.d / PCB, pcb)
    b.chu(YC, "| R3 | 0603WAF5600T5E |", "| R99 | 0603WAF1002T5E | 10 kΩ | TAMPER | GND | |\n| R3 | 0603WAF5600T5E |")


def sua_bao_cao(b, k, ham):
    p = b.d / "fab/devkit" / c.FILE[k]
    d = json.loads(p.read_text())
    ham(d)
    p.write_text(json.dumps(d))


def loi_drc(b, muc, loai="clearance"):
    sua_bao_cao(b, "drc", lambda d: d["violations"].append({"type": loai, "severity": muc, "description": "thử", "items": []}))


def day(b, net, ham, lop=".Cu"):
    """Áp `ham(cha, đoạn dây)` lên mọi đoạn dây của net."""
    def sua(r):
        n = 0
        for l in r.iter():
            if c.the(l) == "LayerFeature" and l.get("layerRef", "").endswith(lop):
                for s in l:
                    if s.get("net") == net:
                        for cha in list(s.iter()):
                            for x in list(cha):
                                if c.the(x) == "Line":
                                    ham(cha, x)
                                    n += 1
        assert n, net
    sua_xml(b.d / PCB, sua)


def rong_day(b, net, w, so=None):
    dem = []

    def ham(_, x):
        if so is None or len(dem) < so:
            x[0].set("lineWidth", str(w))
            dem.append(1)
    day(b, net, ham)


def bo_via(b, net):
    def sua(r):
        l = next(l for l in r.iter() if c.the(l) == "LayerFeature" and l.get("layerRef") == "F.Cu_B.Cu")
        bo = [s for s in l if s.get("net") == net and s[0].get("platingStatus") == "VIA"]
        assert bo, net
        for s in bo:
            l.remove(s)
    sua_xml(b.d / PCB, sua)


def vi_tri_pcb(b, ref, **thuoc_tinh):
    sua_xml(b.d / PCB, lambda r: [x.attrib.update(thuoc_tinh) for x in r.iter() if c.the(x) == "Component" and x.get("refDes") == ref])


def doi_footprint(b, ref, cu, moi):
    """Đổi footprint ở mọi file, như khi người vẽ chọn nhầm cỡ."""
    b.chu(NET, f"cuprio:{cu}_{ref}<", f"cuprio:{moi}_{ref}<")
    b.chu(PCB, f"cuprio_{cu}_{ref}_", f"cuprio_{moi}_{ref}_")
    b.dong_csv("bom", ref, Footprint=f"cuprio:{moi}_{ref}")
    b.dong_csv("pos", ref, Package=f"{moi}_{ref}")


def dich_pad(b, ref, chan):
    def sua(r):
        for pad in r.iter():
            if c.the(pad) == "Pad" and any(c.the(x) == "PinRef" and (x.get("componentRef"), x.get("pin")) == (ref, chan) for x in pad):
                next(x for x in pad if c.the(x) == "Location").set("x", "0")
    sua_xml(b.d / PCB, sua)


def o_vi_tri(b, ref, cot):
    h = csv.DictReader((b.d / "fab/devkit" / c.FILE["pos"]).read_text().splitlines())
    return float(next(x[cot] for x in h if x["Ref"] == ref))


def cat_nua(p):
    d = p.read_bytes()
    p.write_bytes(d[:len(d) // 2])


def bo_tro_cu(b):
    for r, m, v in (("R3", "1002", "10 kΩ"), ("R12", "1002", "10 kΩ"), ("R13", "4701", "4,7 kΩ")):
        b.mpn(r, f"0603WAF{m}T5E", v)


def footprint(b):
    b.chu(PCB, "cuprio_C0805_C25_", "cuprio_C1206_C25_")


def chan_hai_net(b):
    sua_xml(b.d / NET, lambda r: ET.SubElement(next(n for n in r.find("nets") if n.get("name") == "GND"), "node", ref="J10", pin="4"))


def chan_hai_net_pcb(b):
    def ham(r):
        s = next(s for l in r.iter() if c.the(l) == "LayerFeature" and l.get("layerRef") == "F.Cu" for s in l if s.get("net") == "GND")
        ET.SubElement(s, "PinRef", componentRef="J10", pin="4")
    sua_xml(b.d / PCB, ham)


def co_lap(b, ref):
    def ham(r):
        k = next(k for k in r.find("components") if k.get("ref") == ref)
        k.remove(next(x for x in k.findall("property") if x.get("name") == "dnp"))
    sua_xml(b.d / NET, ham)
    b.dong_csv("bom", ref, DNP="")


def day_khong_net(b, w):
    def ham(r):
        l = next(l for l in r.iter() if c.the(l) == "LayerFeature" and l.get("layerRef") == "F.Cu")
        x = ET.SubElement(ET.SubElement(l, "Set"), "Line", startX="122", startY="-70", endX="123", endY="-70")
        ET.SubElement(x, "LineDesc", lineWidth=str(w))
    sua_xml(b.d / PCB, ham)


def lcsc_va_mpn(b, ref, truong, moi):
    sua_xml(b.d / NET, lambda r: [setattr(f, "text", moi) for k in r.find("components") if k.get("ref") == ref
                                  for f in k.iter("field") if f.get("name") == truong])


# KC-03: (các mã phải đỏ, thêm vào nền; mã đầu là mã nhắm tới), mô tả, cách cài
# "-MÃ": lỗi cài tình cờ làm mất lỗi có sẵn của nền
LOI = [
    ("DB-01 DB-02 DB-04 SX-03", "PCB mất C17", lambda b: b.xoa_pcb("C17")),
    ("DB-01", "PCB thừa một linh kiện", lambda b: b.chu(PCB, 'refDes="H1"', 'refDes="X1"')),
    ("DB-01 DB-03 SX-03", "PCB có hai R3", lambda b: b.chu(PCB, 'refDes="H1"', 'refDes="R3"')),
    ("DB-02", "PCB nối R14.2 vào +5V, sơ đồ đúng", lambda b: b.pcb_net("R14", "2", "+5V")),
    ("DB-02 BC-01", "Sơ đồ đổi camera D0, PCB chưa cập nhật", lambda b: b.so_do_net("J10", "17", "CAM_Y3")),
    ("DB-02", "J10.4 mặt dưới khác net mặt trên", lambda b: b.pcb_net("J10", "4", "CAM_SIOC", "B.Cu")),
    ("DB-02", "J10.4 mặt trên không có net", lambda b: b.pcb_net("J10", "4", None, "F.Cu")),
    ("DB-02 BC-01", "J10.4 thuộc hai net trên sơ đồ", lambda b: chan_hai_net(b)),
    ("DB-02 BC-01", "J10.4 thuộc hai net ở cả sơ đồ lẫn PCB", lambda b: (chan_hai_net(b), chan_hai_net_pcb(b))),
    ("DB-03", "PCB dùng MPN khác", lambda b: b.chu(PCB, "R3_0603WAF5600T5E", "R3_0603WAF5601T5E")),
    ("DB-03", "PCB dùng footprint khác", lambda b: footprint(b)),
    ("DB-03", "Trường MPN trên PCB khác Value", lambda b: sua_xml(b.d / PCB, lambda r: b.pcb_mpn(r, "R13", "0603WAF4702T5E"))),
    ("DB-04 DB-02 BC-01 BC-02", "Netlist mất một chân", lambda b: b.so_do_net("C17", "2", None)),
    ("BC-01", "Đảo camera D0 với D1", lambda b: (b.noi("J10", "17", "CAM_Y3"), b.noi("J10", "15", "CAM_Y2"))),
    ("BC-01", "Đảo RS-485 A với B ở J4", lambda b: nguoc_ab(b)),
    ("BC-01 TT-02 TT-03 TT-05 TT-06 TT-01", "Đầu ra U3 nối vào +5V", lambda b: (b.noi("U3", "2", "+5V"), b.noi("U3", "4", "+5V"))),
    ("BC-01", "J3.14 (SD_CS) phải để trống", lambda b: b.noi("J3", "14", "GND")),
    ("BC-02 DB-01 DB-02 GT-02 SX-01 SX-02 SX-07", "Thêm R99 ngoài bảng", lambda b: them_linh_kien(b)),
    ("BC-04 BC-01", "J12 khác J11", lambda b: b.noi("J12", "6", "LCD_CS")),
    ("GT-01 TT-02 TT-03 TT-04 TT-05 TT-06 TT-01", "U3 thành bản 5 V", lambda b: b.mpn("U3", "AMS1117-5.0")),
    ("GT-01 GT-02 TT-02", "R12 thành 10 MΩ", lambda b: b.mpn("R12", "0603WAF1005T5E")),
    ("GT-01 DB-03 SX-01 SX-02 SX-07", "Trường MPN khác Value", lambda b: lcsc_va_mpn(b, "D5", "MPN", "SM05")),
    ("GT-02", "Bảng và mạch cùng ghi MPN 100 Ω cho trở 10 kΩ", lambda b: b.mpn("R9", "0603WAF1000T5E", "10 kΩ")),
    ("GT-02", "Tụ 100 pF ghi là 100 nF", lambda b: b.mpn("C17", "CC0603KRX7R9BB101", "100 nF")),
    ("GT-03 BC-01", "C17 hai đầu cùng GND", lambda b: b.noi("C17", "1", "GND")),
    ("BC-01", "Pad giữa U7 nối GND", lambda b: b.noi("U7", "17", "GND")),
    ("BC-01", "UVLO của U7 nối EF_RTN thay vì 12V_IN", lambda b: b.noi("U7", "3", "EF_RTN")),
    ("GT-01 GT-02", "R24 = 1,2 kΩ, giới hạn dòng sai 10 lần", lambda b: b.mpn("R24", "0603WAF1201T5E")),
    ("GT-04 BC-01", "D3 ngược", lambda b: nguoc(b, "D3", "KIT_5V", "+5V")),
    ("GT-05 BC-01", "R14 kéo lên +5V", lambda b: b.noi("R14", "2", "+5V")),
    ("GT-05 BC-01", "R14 kéo lên 12 V", lambda b: b.noi("R14", "2", "12V_IN")),
    ("GT-05 BC-01 TT-07", "SIOD (J10) kéo lên KIT_5V", lambda b: b.noi("R6", "2", "KIT_5V")),
    ("GT-05 BC-01", "LCD_SCL kéo lên +5V, qua trở 33 Ω", lambda b: (b.noi("R15", "1", "LCD_SCL"), b.noi("R15", "2", "+5V"))),
    ("GT-06", "Hai mã LCSC cho cùng một MPN", lambda b: lcsc_va_mpn(b, "R8", "LCSC", "C1")),
    ("GT-06", "Một mã LCSC cho hai MPN", lambda b: lcsc_va_mpn(b, "U4", "LCSC", "C6186")),
    ("TT-02", "R12 = 200 Ω, trùng mức với J7", lambda b: b.mpn("R12", "0603WAF2000T5E", "200 Ω")),
    ("TT-02", "R12 = 261 Ω, vừa dưới 100 mV", lambda b: b.mpn("R12", "0603WAF2610T5E", "261 Ω")),
    ("TT-03 SX-07", "C21 = 22 µF", lambda b: b.mpn("C21", "CL21A226MAQNNNE", "22 µF")),
    ("TT-04 BC-01", "U3 lấy nguồn từ +3V3", lambda b: b.noi("U3", "3", "+3V3")),
    ("TT-05 BC-01", "U4 lấy nguồn từ +2V8", lambda b: b.noi("U4", "1", "+2V8")),
    ("TT-06 BC-01", "U6 lấy nguồn từ +5V", lambda b: b.noi("U6", "8", "+5V")),
    ("TT-06 BC-01", "U6 lấy nguồn từ +2V8", lambda b: b.noi("U6", "8", "+2V8")),
    ("TT-07 BC-01", "SIOD kéo lên +3V3", lambda b: b.noi("R6", "2", "+3V3")),
    ("TT-09 GT-01", "D4 thành loại 14 V", lambda b: b.mpn("D4", "SMBJ14CA")),
    ("DR-01", "ERC có một vi phạm", lambda b: sua_bao_cao(b, "erc", lambda d: d["sheets"][-1]["violations"].append({"type": "pin_not_connected", "severity": "warning"}))),
    ("DR-01", "Báo cáo ERC mất trang Tamper", lambda b: sua_bao_cao(b, "erc", lambda d: d.update(sheets=[s for s in d["sheets"] if s["path"] != "/Tamper/"]))),
    ("DR-02", "DRC thấy sơ đồ lệch PCB", lambda b: sua_bao_cao(b, "drc", lambda d: d["schematic_parity"].append({"type": "net_conflict", "severity": "error", "items": []}))),
    ("DR-02", "DRC có lỗi khoảng cách", lambda b: loi_drc(b, "error")),
    ("DR-02", "DRC có lỗi không ghi mức", lambda b: loi_drc(b, None)),
    ("DR-02", "DRC còn dây chưa nối", lambda b: sua_bao_cao(b, "drc", lambda d: d["unconnected_items"].append({"description": "thiếu", "items": []}))),
    ("DR-04", "DRC tắt thêm phép kiểm", lambda b: sua_bao_cao(b, "drc", lambda d: d["ignored_checks"].append({"key": "clearance"}))),
    ("DR-04", "ERC tắt thêm phép kiểm", lambda b: sua_bao_cao(b, "erc", lambda d: d["ignored_checks"].append({"key": "pin_to_pin"}))),
    ("DR-04", "DRC không chạy mức cảnh báo", lambda b: sua_bao_cao(b, "drc", lambda d: d.update(included_severities=["error"]))),
    ("DR-04", "DRC không ghi danh sách phép bị tắt", lambda b: sua_bao_cao(b, "drc", lambda d: d.pop("ignored_checks"))),
    ("DR-05 DR-06", "Dây mảnh không thuộc net nào", lambda b: day_khong_net(b, 0.05)),
    ("DR-05", "Dây đủ rộng nhưng không thuộc net nào", lambda b: day_khong_net(b, 0.5)),
    ("DR-05 SX-08", "Mất mọi via của +3V3", lambda b: bo_via(b, "+3V3")),
    ("DR-05 DR-06", "Mất dây SW", lambda b: day(b, "SW", lambda cha, x: cha.remove(x))),
    ("DR-05", "Pad R14.2 dịch xa khỏi dây", lambda b: dich_pad(b, "R14", "2")),
    ("DR-06", "Dây +5V còn 0,2 mm", lambda b: rong_day(b, "+5V", 0.2)),
    ("DR-06", "Một dây tín hiệu 0,19 mm", lambda b: rong_day(b, "CAM_Y2", 0.19, 1)),
    ("SX-01", "BOM ghi sai trị số R13", lambda b: b.dong_csv("bom", "R13", Value="0603WAF4702T5E")),
    ("SX-01", "BOM thiếu C25", lambda b: b.dong_csv("bom", "C25", xoa=True)),
    ("SX-01", "BOM lặp C25", lambda b: b.dong_csv("bom", "C25", lap=True)),
    ("SX-01", "BOM ghi FB2 không lắp", lambda b: b.dong_csv("bom", "FB2", DNP="DNP")),
    ("SX-01", "BOM ghi số lượng 0", lambda b: b.dong_csv("bom", "U5", Qty="0")),
    ("SX-01", "BOM ghi số lượng 2 cho một linh kiện", lambda b: b.dong_csv("bom", "U5", Qty="2")),
    ("SX-01", "BOM sai footprint", lambda b: b.dong_csv("bom", "C25", Footprint="cuprio:C0603_C25")),
    ("SX-02", "File vị trí thiếu D3", lambda b: b.dong_csv("pos", "D3", xoa=True)),
    ("SX-02", "File vị trí lặp D3", lambda b: b.dong_csv("pos", "D3", lap=True)),
    ("SX-02", "File vị trí ghi sai MPN", lambda b: b.dong_csv("pos", "R13", Val="0603WAF4702T5E")),
    ("SX-02", "File vị trí ghi sai footprint", lambda b: b.dong_csv("pos", "R13", Package="R0805_R13")),
    ("SX-03", "D3 xoay 90° trong file vị trí", lambda b: b.dong_csv("pos", "D3", Rot=str(o_vi_tri(b, "D3", "Rot") + 90))),
    ("SX-03", "D3 lệch 0,02 mm", lambda b: b.dong_csv("pos", "D3", PosX=str(o_vi_tri(b, "D3", "PosX") + 0.02))),
    ("SX-03", "U6 xoay 180° trong file vị trí", lambda b: b.dong_csv("pos", "U6", Rot=str(o_vi_tri(b, "U6", "Rot") + 180))),
    ("SX-03", "U5 ghi mặt dưới", lambda b: b.dong_csv("pos", "U5", Side="bottom")),
    ("SX-03", "D3 lệch 1 mm", lambda b: b.dong_csv("pos", "D3", PosX="0")),
    ("SX-03", "U5 nằm mặt dưới trên PCB và file vị trí", lambda b: (vi_tri_pcb(b, "U5", layerRef="B.Cu"), b.dong_csv("pos", "U5", Side="bottom"))),
    ("SX-04", "FB2 không lắp ở mọi file", lambda b: (khong_lap(b, "FB2"), b.dong_csv("bom", "FB2", DNP="DNP"), b.dong_csv("pos", "FB2", xoa=True))),
    ("SX-04 SX-02", "R22 bị đổi thành có lắp", lambda b: co_lap(b, "R22")),
    ("SX-05 GT-01", "C3 là tụ 25 V trên 12V_P", lambda b: b.mpn("C3", "CL31A106KAHNNNE")),
    ("SX-05 GT-01", "C23 là tụ 25 V trên SNUB", lambda b: b.mpn("C23", "CL10B102KA8NNNC")),
    ("SX-05 GT-01", "C4 là tụ 10 V, chưa gấp đôi 5,05 V", lambda b: b.mpn("C4", "CL21A226MPQNNNE")),
    ("SX-05 BC-01", "C17 nối vào net lạ, không biết điện áp", lambda b: b.noi("C17", "1", "NET_LA")),
    ("SX-05 GT-01", "C2 là tụ 6,3 V trên đường 12 V", lambda b: b.mpn("C2", "CL31A106KQHNNNE")),
    ("SX-05 GT-01", "C2 là tụ 25 V, chưa gấp đôi 15 V", lambda b: b.mpn("C2", "CL31A106KAHNNNE")),
    ("GT-01", "D4 loại 20 V kẹp ở 32,4 V, SX-06 vẫn đạt", lambda b: b.mpn("D4", "SMBJ20CA")),
    ("SX-06 GT-01", "D4 loại 22 V kẹp ở 35,5 V", lambda b: b.mpn("D4", "SMBJ22CA")),
    ("SX-06 GT-01", "D4 loại 150 V", lambda b: b.mpn("D4", "SMBJ150CA")),
    ("SX-07", "C25 (0805) đặt trên footprint 0603", lambda b: doi_footprint(b, "C25", "C0805", "C0603")),
    ("SX-07", "D3 (SMA) đặt trên footprint SMB", lambda b: doi_footprint(b, "D3", "SMA_L4.3-W2.6-LS5.2-RD", "SMB_L4.6-W3.6-LS5.4-BI")),
    ("SX-07", "U6 thân hẹp đặt trên SOIC-8 thân rộng", lambda b: doi_footprint(b, "U6", "SOIC-8", "SOIC-8_L5.3-W7.5-P1.27")),
    ("SX-07 GT-01 TT-06", "U6 đổi sang MPN lạ", lambda b: b.mpn("U6", "MAX3485ESA")),
    ("SX-08", "Thiếu Gerber mặt sau", lambda b: (b.d / "fab/devkit" / c.GERBER[1]).unlink()),
    ("SX-08", "Gerber mặt sau không có hình", lambda b: (b.d / "fab/devkit" / c.GERBER[1]).write_text(
        "%TF.ProjectId,Door_face_terminal,x*%\n%TF.FileFunction,Copper,L2,Bot*%\n%MOMM*%\nG04 D01*\nG04 APERTURE END LIST*\nM02*\n")),
    ("SX-08", "Gerber mặt trên bị cụt", lambda b: cat_nua(b.d / "fab/devkit" / c.GERBER[0])),
    ("SX-08", "Gerber của board cũ", lambda b: b.chu("fab/devkit/" + c.GERBER[0], "ProjectId,Door_face_terminal", "ProjectId,esp32s3-door")),
    ("SX-08", "Gerber mặt trên ghi đơn vị inch", lambda b: b.chu("fab/devkit/" + c.GERBER[0], "%MOMM*%", "%MOIN*%")),
    ("SX-08", "File khoan ghi đơn vị inch", lambda b: b.chu("fab/devkit/" + c.KHOAN, "METRIC", "INCH")),
    ("SX-08", "File khoan thiếu một lỗ", lambda b: b.chu("fab/devkit/" + c.KHOAN, "X173.5Y-93.0\n", "")),
    ("SX-08", "Mất file khoan", lambda b: (b.d / "fab/devkit" / c.KHOAN).unlink()),
    *((f"BC-03 BC-01{'' if j == 'J10' else ' BC-04'}", f"{g} ({j}.{p}) bị nối vào GND", lambda b, j=j, p=p: b.noi(j, p, "GND"))
      for j, p, g in CHAN_CAM),
    ("GT-05 BC-01", "R14 kéo lên net lạ VCC_5V", lambda b: b.noi("R14", "2", "VCC_5V")),
    ("GT-05 BC-01", "R14 kéo lên net lạ VCC_5V0", lambda b: b.noi("R14", "2", "VCC_5V0")),
    ("BC-01", "R14 kéo lên net lạ VCC_2.8V, GT-05 không được báo nhầm", lambda b: b.noi("R14", "2", "VCC_2.8V")),
    ("GT-05 GT-04 BC-01", "R14 lên +5V qua diode D3", lambda b: (b.noi("R14", "2", "X1"), b.noi("D3", "1", "X1"))),
    ("TT-02 BC-01 TT-01", "J6.1 nối +3V3 thay vì GND", lambda b: b.noi("J6", "1", "+3V3")),
    ("TT-02 BC-01 BC-04 TT-01", "GPIO21 nối chung TAMPER", lambda b: b.noi("J12", "18", "TAMPER")),
    ("TT-02 BC-01 TT-01", "R9 nối nhầm vào TSW1", lambda b: b.noi("R9", "1", "TSW1")),
    ("TT-02 BC-01 TT-01", "R9 nối nhầm vào TSW2", lambda b: b.noi("R9", "1", "TSW2")),
    ("TT-02 TT-03 SX-01 SX-02 SX-04 TT-01", "R3 đánh dấu không lắp", lambda b: khong_lap(b, "R3")),
    ("TT-07 SX-01 SX-02 SX-04", "R6 không lắp", lambda b: khong_lap(b, "R6")),
    ("TT-06 TT-02 TT-03 TT-04 TT-05 SX-01 SX-02 SX-04 TT-01", "U3 không lắp", lambda b: khong_lap(b, "U3")),
    ("TT-04 BC-01", "Chân hồi tiếp U5 nối +3V3", lambda b: b.noi("U5", "1", "+3V3")),
    ("TT-09 BC-01", "Nguồn vào J4.1 bỏ qua D4", lambda b: b.noi("J4", "1", "12V_P")),
    ("TT-08 GT-01 GT-02", "FB4 thành 10 kΩ", lambda b: b.mpn("FB4", "0603WAF1002T5E")),
]


def nguoc_ab(b):
    b.noi("J4", "3", "RS485_B")
    b.noi("J4", "4", "RS485_A")


# Hình tự vẽ, biết trước đáp án: số nhóm chân tách rời
def h_pad(i, x, y, chan, quay=0):
    return (f'<Pad><Xform rotation="{quay}"/><Location x="{x}" y="{y}"/><StandardPrimitiveRef id="{i}"/>'
            f'<PinRef componentRef="{chan}" pin="1"/></Pad>')


def h_day(x1, y1, x2, y2):
    return f'<Line startX="{x1}" startY="{y1}" endX="{x2}" endY="{y2}"><LineDesc lineWidth="0.2"/></Line>'


def h_mang(*pts):
    return "<Polygon>" + "".join(f'<{"PolyStepSegment" if i else "PolyBegin"} x="{x}" y="{y}"/>' for i, (x, y) in enumerate(pts)) + "</Polygon>"


def h_lo(ma="PLATED", net="N"):
    return f'<Set net="{net}"><Hole x="0" y="0" diameter="0.5" platingStatus="{ma}"/></Set>'


def h_goc(tren, duoi="", lo=""):
    return ET.fromstring(
        '<r><EntryStandard id="C"><Circle diameter="1"/></EntryStandard><EntryStandard id="R"><RectCenter width="2" height="0.5"/></EntryStandard>'
        '<EntryStandard id="O"><Oval width="2" height="0.5"/></EntryStandard><EntryStandard id="D"><Oval width="0.5" height="2"/></EntryStandard>'
        f'<LayerFeature layerRef="F.Cu"><Set net="N">{tren}</Set></LayerFeature><LayerFeature layerRef="B.Cu"><Set net="N">{duoi}</Set></LayerFeature>'
        f'<LayerFeature layerRef="F.Cu_B.Cu">{lo}</LayerFeature></r>')


VUONG = h_mang((0, 0), (10, 0), (10, 10), (0, 10))
KHUNG = h_mang((0, 0), (10, 0), (10, 10), (0, 10), (0, 5), (3, 5), (3, 7), (7, 7), (7, 3), (3, 3), (3, 5), (0, 5))  # lỗ khoét 3..7
DAO = h_mang((4, 4), (6, 4), (6, 6), (4, 6))
A, B = h_pad("C", 0, 0, "A"), h_pad("C", 1, 1, "B")
HAI_MAT = h_pad("C", 0, 0, "A"), h_pad("C", 0, 0, "B")
HINH = [
    ("pad trong lỗ khoét", 2, (KHUNG + h_pad("C", 5, 5, "A") + B,)),
    ("pad trong lỗ khoét, chạm mép", 1, (KHUNG + h_pad("C", 6.6, 5, "A") + B,)),
    ("đảo đồng trong lỗ khoét", 2, (KHUNG + DAO + h_pad("C", 5, 5, "A") + B,)),
    ("đảo đồng nối bằng dây", 1, (KHUNG + DAO + h_day(5.5, 5, 8, 5) + h_pad("C", 5, 5, "A") + B,)),
    ("pad ngoài mảng đồng", 2, (VUONG + h_pad("C", 12, 5, "A") + B,)),
    ("pad chữ nhật ghi trước mảng đồng", 1, (h_pad("R", 5, 5, "A") + VUONG + h_pad("R", 8, 8, "B"),)),
    ("hai pad tròn chéo nhau, hở 0,018 mm", 2, (A + h_pad("C", .72, .72, "B"),)),
    ("chữ nhật xoay 45° chạm", 1, (h_pad("R", 0, 0, "A", 45) + h_pad("C", 1, 1, "B"),)),
    ("chữ nhật xoay -45° không chạm", 2, (h_pad("R", 0, 0, "A", -45) + h_pad("C", 1, 1, "B"),)),
    ("oval ngang chạm", 1, (h_pad("O", 0, 0, "A") + h_pad("C", 1.4, 0, "B"),)),
    ("oval ngang xoay 90°", 2, (h_pad("O", 0, 0, "A", 90) + h_pad("C", 1.4, 0, "B"),)),
    ("oval dọc xoay 90°", 1, (h_pad("D", 0, 0, "A", 90) + h_pad("C", 1.4, 0, "B"),)),
    ("hai pad tròn cách 0,1 mm", 2, (A + h_pad("C", 1.1, 0, "B"),)),
    ("lỗ mạ nối hai mặt", 1, (*HAI_MAT, h_lo())),
    ("lỗ không mạ", 2, (*HAI_MAT, h_lo("NONPLATED"))),
    ("lỗ mạ của net khác", 2, (*HAI_MAT, h_lo(net="M"))),
    ("hai dây cắt nhau", 1, (h_day(0, 0, 4, 4) + h_day(0, 4, 4, 0) + A + h_pad("C", 0, 4, "B"),)),
    ("hai dây cắt nhau khác mặt", 2, (h_day(0, 0, 4, 4) + A, h_day(0, 4, 4, 0) + h_pad("C", 0, 4, "B"))),
    ("dây chữ T", 1, (h_day(0, 0, 4, 0) + h_day(2, 0, 2, 4) + A + h_pad("C", 2, 4, "B"),)),
    ("dây hở 5 µm", 2, (h_day(0, 0, 1, 0) + h_day(1.205, 0, 3, 0) + A + h_pad("C", 3, 0, "B"),)),
]


def anh_chup():
    return {**{r: c.bam(p) for r, p in c.file_nguon(GOC).items()}, "ma": (GOC / "fab/devkit" / c.MA).read_bytes()}


def mot_ca(i):
    """Chạy ca thứ i trong tiến trình riêng; lỗi được trả về để subTest nêu tên ca hỏng."""
    with tempfile.TemporaryDirectory() as d:
        b = BanSao(d)
        try:
            LOI[i][2](b)
            return b.ket_qua(), b.in_ra, b.doi_net
        except Exception as e:
            return e, "", False


class KiemScript(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.truoc = anh_chup()

    @classmethod
    def tearDownClass(cls):  # KC-06
        assert anh_chup() == cls.truoc, "bài kiểm đã làm đổi devkit/ hoặc fab/devkit/"

    def ban(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        return BanSao(d.name)

    def test_kc01_ban_dung_khong_bao_loi(self):
        """Bộ trở khác cũng đạt: 1 kΩ / 510 Ω / 330 Ω."""
        b = self.ban()
        for r, m, v in (("R3", "1001", "1 kΩ"), ("R12", "5100", "510 Ω"), ("R13", "3300", "330 Ω")):
            b.mpn(r, f"0603WAF{m}T5E", v)
        self.assertEqual(b.ket_qua(), (set(), NEN[1]), b.in_ra)

    def test_kc02_ban_hien_tai(self):
        self.assertEqual(c.ket_luan(*c.kiem(GOC)), NEN)

    def test_kc03_kc04_cai_loi(self):
        with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as p:
            ra = list(p.map(mot_ca, range(len(LOI))))
        for (ma, ten, _), (kq, in_ra, doi_net) in zip(LOI, ra):
            with self.subTest(ma=ma, loi=ten):
                if isinstance(kq, Exception):
                    raise kq
                ma = ma.split()
                bo = {m[1:] for m in ma if m[0] == "-"}
                them = {m for m in ma if m[0] != "-"}
                canh = {m for m in them if m in ("TT-03", "TT-08")}
                loi, nhe = kq
                if doi_net and "DR-05" not in them:
                    loi.discard("DR-05")  # pad đổi net mà dây chưa đi lại, nên đồng luôn đứt
                self.assertEqual((loi, nhe), ((NEN[0] | them - canh) - bo, (NEN[1] | canh) - bo), in_ra)

    def test_dong_hinh_tu_ve(self):
        for ten, can, hinh in HINH:
            with self.subTest(ten):
                nhom = c.dong.cum(c.dong.doc_dong(h_goc(*hinh))[0]["N"])
                self.assertEqual((len(nhom), set.union(*nhom)), (can, {"A.1", "B.1"}))

    def test_dr05_net_khong_co_dong(self):
        hinh, rong = c.dong.doc_dong(ET.parse(GOC / PCB).getroot())
        del hinh["TSW1"]
        with mock.patch.object(c.dong, "doc_dong", return_value=(hinh, rong)):
            self.assertEqual(c.kiem(GOC)[1]["DR-05"], ["TSW1: không có đồng"])

    def test_sx08_tung_lop_gerber(self):
        """Mỗi file mang nội dung của lớp kế tiếp: cả 8 phải bị nêu tên."""
        b = self.ban()
        ps = [b.d / "fab/devkit" / f for f in c.GERBER]
        nd = [p.read_bytes() for p in ps]
        for p, x in zip(ps, nd[1:] + nd[:1]):
            p.write_bytes(x)
        self.assertEqual(b.ket_qua()[0], {"SX-08"})
        self.assertEqual([f for f in c.GERBER if f"SX-08 {f}" not in b.in_ra], [])

    def test_ma_dien_ap_tu(self):
        """Chép từ Samsung CL tr. 4 và Yageo tr. 2, không lấy từ script."""
        for mpn, v in (("CL10A105KQ8NNNC", 6.3), ("CL21A226MPQNNNE", 10), ("CL10A105KO8NNNC", 16), ("CL21A106KAYNNNE", 25), ("CL31A106KLHNNNE", 35),
                       ("CL31A106KBHNNNE", 50), ("CC0603KRX7R5BB104", 6.3), ("CC0603KRX7R6BB104", 10), ("CC0603KRX7R7BB104", 16),
                       ("CC0603KRX7R8BB104", 25), ("CC0603KRX7R9BB104", 50), ("CC0603KRX7R0BB104", 100), ("GRM188", None)):
            self.assertEqual(c.ap_chiu(mpn), v, mpn)

    def test_net_dien_ap_cao(self):
        for n in ("VIN", "VBUS", "SW", "BST", "SNUB", "+5V", "KIT_5V", "12V_IN", "VCC_4V", "VCC_5V0", "VBAT_4V2", "VCC_4.2V", "3V3_5V"):
            self.assertTrue(c.net_cao(n), n)
        for n in ("GND", "+3V3", "+2V8", "VCC_2.8V", "VCC_3.9V", "VCC_1V8", "CAM_Y5", "RS485_A"):
            self.assertFalse(c.net_cao(n), n)

    def test_kc03_tt01(self):
        for ten, cai, chu in (
                ("Bộ trở cũ 10 / 10 / 4,7 kΩ", bo_tro_cu, "chỉ J6 nhấn: 1.584–1.716 V"),
                ("R12 = 390 Ω, vừa quá 1,4 V", lambda b: b.mpn("R12", "0603WAF3900T5E", "390 Ω"), "chỉ J6 nhấn: "),
                ("R12 = 370 Ω loại ±5%, ±1% thì đạt", lambda b: b.mpn("R12", "0603WAJ0371T5E", "370 Ω"), "chỉ J6 nhấn: "),
                ("Thêm R99 từ TAMPER xuống GND", them_vao_tamper, "không tính được: TAMPER phải có đúng 4")):
            with self.subTest(ten):
                b = self.ban()
                cai(b)
                self.assertIn("TT-01", b.ket_qua()[0])
                self.assertIn(f"TT-01 {chu}", b.in_ra)
                self.assertFalse({"DB-01", "DB-02", "BC-02"} & b.ket_qua()[0], b.in_ra)

    def test_nguong_sat_bien(self):
        """Dịch số liệu IC quanh ngưỡng: ngay trong thì đạt, ngay ngoài thì đỏ."""
        for ma, ic, trong, ngoai in (
                ("TT-03", "AMS1117-3.3", (2.01, 3.3), (2.0, 3.3)),
                ("TT-04", "AP63205WU-7", (4.70, 5), (4.69, 5)),
                ("TT-05", "AMS1117-3.3", (3.08, 3.3), (3.07, 3.3)),
                ("TT-06", "AMS1117-3.3", (3.14, 3.46), (3.13, 3.46)),
                ("TT-06", "AMS1117-3.3", (3.14, 3.46), (3.14, 3.47)),
                ("TT-07", "ME6211C28M5G-N", (2.8, 3.0), (2.8, 3.01)),
                ("TT-08", "ME6211C28M5G-N", (2.76, 2.8), (2.74, 2.8))):
            for v, do in ((trong, False), (ngoai, True)):
                with self.subTest(ma=ma, v=v), mock.patch.dict(c.IC_NGUON, {ic: v}):
                    self.assertEqual(bool(c.kiem(GOC)[1][ma]), do)

    def test_kc03_tt08_het_canh_bao_khi_du_ap(self):
        b = self.ban()
        b.noi("FB4", "1", "+3V3")
        self.assertNotIn("TT-08", set.union(*b.ket_qua()))

    def test_kc03_tt08_khong_coi_10k_la_0_ohm(self):
        b = self.ban()
        b.mpn("FB4", "0603WAF1002T5E")
        b.ket_qua()
        self.assertIn("TT-08 không tính được", b.in_ra)

    def test_kc03_dr03(self):
        for ten, ham, canh in (("sạch", lambda d: d["violations"].clear(), False),
                               ("chỉ có cảnh báo in lụa", lambda d: d.update(violations=[{"type": "silk_overlap", "severity": "warning"}]), False),
                               ("cảnh báo khác", lambda d: d.update(violations=[{"type": "track_dangling", "severity": "warning"}]), True)):
            with self.subTest(ten):
                b = self.ban()
                sua_bao_cao(b, "drc", ham)
                self.assertEqual("DR-03" in b.ket_qua()[1], canh, b.in_ra)

    def test_doan_that_2_mm(self):
        """+5V đang có 1,1 mm dây 0,3 mm (chân hồi tiếp U5). Tổng quá 2 mm mới là lỗi."""
        import xml.etree.ElementTree as E
        goc = E.parse(GOC / PCB).getroot()
        for them, do in ((0.8, False), (1.0, True)):
            hinh, rong = c.dong.doc_dong(goc)
            rong["+5V"][0.3] += them
            with self.subTest(them), mock.patch.object(c.dong, "doc_dong", return_value=(hinh, rong)):
                self.assertEqual(bool(c.kiem(GOC)[1]["DR-06"]), do)

    def test_hinh_la_khong_bi_bo_qua(self):
        b = self.ban()
        sua_xml(b.d / PCB, lambda r: next(x for x in r.iter() if c.the(x) == "LineDesc").set("x", "1") or [
            setattr(x, "tag", x.tag.replace("PolyStepSegment", "PolyStepCurve")) for x in list(r.iter())[:200000] if c.the(x) == "PolyStepSegment"])
        b.ket_qua()
        for ma in ("DR-05", "DR-06"):
            self.assertIn(f"{ma} không tính được", b.in_ra)

    def test_kc03_moi_ma_co_loi_cai(self):
        muc = c.doc_yeu_cau(GOC)[0]
        rieng = {"NG-01", "NG-02", "NG-03", "TT-01", "TT-08", "DR-03"}  # có bài riêng ở trên và dưới
        self.assertEqual(set(muc), {m.split()[0] for m, *_ in LOI} | rieng)

    def test_kc05_file_thieu_rong_hong(self):
        for f in c.FILE.values():
            for ten, cai in (("mất", pathlib.Path.unlink), ("rỗng", lambda p: p.write_text("")),
                             ("cụt", lambda p: p.write_bytes(p.read_bytes()[:len(p.read_bytes()) // 2]))):
                with self.subTest(file=f, kieu=ten):
                    if f.endswith(".csv") and ten == "cụt":
                        continue  # CSV cụt vẫn đọc được; NG-03 bắt, xem bài dưới
                    b = self.ban()
                    cai(b.d / "fab/devkit" / f)
                    self.assertIn("NG-01", b.ket_qua()[0])
                    self.assertIn(f"NG-01 {f}", b.in_ra)

    def test_ng01_bao_cao_thieu_noi_dung(self):
        for k, ten, ham in (("erc", "không trang nào", lambda d: d.update(sheets=[])), ("erc", "trang thiếu kết quả", lambda d: d["sheets"][0].pop("violations")),
                            ("erc", "của board khác", lambda d: d.update(source="x")), ("drc", "của board khác", lambda d: d.update(source="x")),
                            ("drc", "thiếu violations", lambda d: d.pop("violations")), ("drc", "thiếu phần so sơ đồ", lambda d: d.pop("schematic_parity")), ("drc", "thiếu unconnected", lambda d: d.pop("unconnected_items")),
                            ("drc", "kết quả null", lambda d: d.update(violations=None, unconnected_items=None))):
            with self.subTest(k=k, ten=ten):
                b = self.ban()
                sua_bao_cao(b, k, ham)
                self.assertIn("NG-01", b.ket_qua()[0])

    def test_ng01_csv_thua_hoac_thieu_cot(self):
        for them in ('"C2","CL31A106KBHNNNE","cuprio:C1206_C2","1","","thay bằng 25 V"', '"C2 đổi sang loại khác"'):
            with self.subTest(them):
                b = self.ban()
                p = b.d / "fab/devkit" / c.FILE["bom"]
                p.write_text(p.read_text().rstrip("\n") + f"\n{them}\n")
                self.assertIn("NG-01", b.ket_qua()[0])

    def test_ng01_xuat_tu_board_cu(self):
        b = self.ban()
        b.chu(NET, f"devkit/{c.TEN}", "esp32s3-door")
        self.assertIn("NG-01", b.ket_qua()[0])

    def test_ng02_file_thiet_ke_doi(self):
        for ten, cai in (("sửa", lambda d: (d / "devkit/fp-lib-table").write_text("x")),
                         ("mất", lambda d: (d / "devkit/fp-lib-table").unlink()),
                         ("thêm", lambda d: (d / "devkit/moi").write_text("x"))):
            with self.subTest(ten):
                b = self.ban()
                cai(b.d)
                self.assertIn("NG-02", b.ket_qua(ghi=False)[0])

    def test_ng03_file_xuat_doi(self):
        for ten, cai in (("cụt", lambda d: d.write_bytes(d.read_bytes()[:500])), ("thừa", lambda d: shutil.copy(d, f"{d}.cu"))):
            with self.subTest(ten):
                b = self.ban()
                cai(b.d / "fab/devkit" / c.FILE["bom"])
                self.assertIn("NG-03", b.ket_qua(ghi=False)[0])

    def test_ng03_file_la_du_da_ghi_ma(self):
        for ten in ("cu.csv", "cu-backups.csv"):
            b = self.ban()
            (b.d / "fab/devkit" / ten).write_text("x")
            self.assertIn("NG-03", b.ket_qua()[0])
            with self.assertRaises(SystemExit):
                c.ghi_ma(b.d)

    def test_ng_mat_danh_sach_ma(self):
        b = self.ban()
        (b.d / "fab/devkit" / c.MA).unlink()
        self.assertIn("NG-02", b.ket_qua(ghi=False)[0])

    def test_ghi_ma_tu_choi_file_xuat_cu(self):
        b = self.ban()
        (b.d / "devkit/fp-lib-table").touch()
        with self.assertRaises(SystemExit):
            c.ghi_ma(b.d)

    def test_ghi_ma_tu_dong_lenh(self):
        b = self.ban()
        goc = (b.d / "fab/devkit" / c.MA).read_bytes()
        (b.d / "fab/devkit" / c.MA).unlink()
        subprocess.run([sys.executable, c.__file__, "--ghi-ma", "--root", b.d], capture_output=True)
        self.assertEqual((b.d / "fab/devkit" / c.MA).read_bytes(), goc)

    def test_ma_chua_kiem_la_loi(self):
        b = self.ban()
        b.chu(YC, "| TT-09 |", "| TT-10 | Mã mới | | Chặn |\n| TT-09 |")
        self.assertIn("TT-10", b.ket_qua()[0])


if __name__ == "__main__":
    unittest.main()
