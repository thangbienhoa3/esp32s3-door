"""Gom đường đồng, bảng nối dây và kết quả kiểm tra của board thành board-data.json cho trang 3D.
Chạy: uv run --with numpy python build_data.py <board-data.json>
Dây lấy từ fab/devkit/, tên chân kit lấy từ docs/ky-thuat/pinmap.md. Toạ độ giữ nguyên như KiCad (mm, y hướng xuống)."""
import heapq, json, math, re, sys
from collections import defaultdict
from pathlib import Path
import xml.etree.ElementTree as ET

GOC = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC / "tests"))
import numpy as np
import copper


def bang_noi():
    net = ET.parse(GOC / "fab/devkit/Door_face_terminal.xml").getroot()
    chan = defaultdict(dict)
    for n in net.find("nets"):
        for k in n:
            chan[k.get("ref")][int(k.get("pin"))] = None if n.get("name").startswith("unconnected") else n.get("name")
    kit = {}
    for l in (GOC / "docs/ky-thuat/pinmap.md").read_text().split("## Kit: J10 và J12")[1].split("\n## ")[0].splitlines():
        if m := re.fullmatch(r"\| (\d+) \| (\w+) \| ([\w-]+) \| (\w+) \| ([\w-]+) \|", l):
            for ref, ten, ghi in (("J10", m[2], m[3]), ("J12", m[4], m[5])):
                assert (chan[ref][int(m[1])] or "-") == ghi, f"{ref}.{m[1]}: pinmap ghi {ghi}, mạch là {chan[ref][int(m[1])]}"
                if ghi not in ("-", "GND"):
                    kit.setdefault(ghi, {"dau": ref, "chan": int(m[1]), "ten": ten})
    assert len(kit) == 16, sorted(kit)

    def toi_kit(n):
        """(chân kit, các net đi qua, linh kiện nối tiếp) của một net, cho phép qua một điện trở nối tiếp."""
        if n in kit:
            return kit[n], [n], None
        for ref, c in chan.items() if not re.match(r"GND|\+", n) else ():
            if ref[0] == "R" and n in c.values():
                m = next(x for x in c.values() if x != n)
                if m in kit:
                    return kit[m], [n, m], ref
        return None, [n], None
    noi = {}
    for ref in ("J3", "J4", "J5", "J6", "J7", "U6"):
        noi[ref] = []
        for so, n in sorted(chan[ref].items()):
            if n:
                k, nets, qua = toi_kit(n)
                noi[ref].append({"chan": so, "net": n, "kit": k, "nets": nets, "qua": qua})
    lk = {c.get("ref"): {"mpn": c.findtext("value"), "chan": chan[c.get("ref")]} for c in net.find("components")}
    return noi, lk, kit


def kiem():
    """Kết quả ERC, DRC và số lỗ khoan từ gói xuất xưởng."""
    f = GOC / "fab/devkit"
    drc, erc = (json.loads((f / f"Door_face_terminal-{k}.json").read_text()) for k in ("drc", "erc"))
    v = drc["violations"]
    return {"loi": sum(x["severity"] == "error" for x in v), "canh": sum(x["severity"] == "warning" for x in v), "chu": sum(x["type"].startswith("silk") for x in v),
            "ho": len(drc["unconnected_items"]), "erc": sum(len(s["violations"]) for s in erc["sheets"]),
            "lo": len(re.findall(r"^X", (f / "gerber/Door_face_terminal.drl").read_text(), re.M))}


def dong_theo_net():
    goc = ET.parse(GOC / "fab/devkit/Door_face_terminal-ipc2581.xml").getroot()
    ra, hinh = {}, copper.read_copper(goc)[0]
    for n, hs in hinh.items():
        x = {"day": [], "via": [], "pad": []}
        for h in hs:
            p = [[round(a, 3), round(-b, 3)] for a, b in h.pts]
            lop = int("B.Cu" in h.lop)
            if h.chan:
                x["pad"].append([*h.chan, lop, *np.round(np.mean(p, axis=0), 3).tolist(), [round(h.hop[2] - h.hop[0], 3), round(h.hop[3] - h.hop[1], 3)]])
            elif len(h.lop) == 2:
                x["via"].append(p[0])
            elif len(p) == 2:
                x["day"].append([lop, *p[0], *p[1], round(2 * h.r, 3)])
        ra[n] = x
    return ra, duong_dong(hinh)


# Đường từ chân tới chân: (điện áp hoặc "th" là tín hiệu, net, chân vào, chân ra). Giữa hai chặng là đi xuyên qua linh kiện.
VAO = [("12", "12V_IN", "J4.1", "U7.1"), ("12", "12V_P", "U7.15", "FB1.1"), ("12", "VIN", "FB1.2", "U5.2"), ("5", "SW", "U5.8", "L1.1")]
V33 = VAO + [("5", "+5V", "L1.2", "U3.3")]
DUONG = {
    "kit": VAO + [("5", "+5V", "L1.2", "U8.3"), ("5", "KIT_5V", "U8.2", "J10.2")],
    "man": V33 + [("3.3", "+3V3", "U3.2", "FB2.1"), ("3.3", "LCD_VCC", "FB2.2", "J3.1")],
    "rs": V33 + [("3.3", "+3V3", "U3.2", "U6.8")],
    "gui": [("th", "RS485_TX", "J12.11", "U6.4"), ("th", "RS485_A", "U6.6", "F1.2"), ("th", "RS485_A_IN", "F1.1", "J4.3")],
    "nhan": [("th", "RS485_B_IN", "J4.4", "F2.1"), ("th", "RS485_B", "F2.2", "U6.7"), ("th", "RS485_RX", "U6.1", "J12.9")],
    "hinh": [("th", "LCD_SDA_R", "J10.24", "R20.1"), ("th", "LCD_SDA", "R20.2", "J3.6")],
    "tamper": [("th", "TSW1", "J6.2", "R12.1"), ("th", "TAMPER", "R12.2", "J10.13")],
}


def duong_dong(hinh):
    """Đường ngắn nhất theo đồng thật cho từng tải: {tải: [[x, y, lớp, điện áp], ...]}."""
    def mang(net):
        hs, nut = hinh[net], {}   # điểm -> bán kính đồng quanh nó
        for h in hs:
            for l in h.lop:
                for n in [(*(round(float(v), 3) for v in p), l) for p in ([np.mean(h.pts, axis=0)] if h.chan else h.pts if len(h.pts) < 3 else [])]:
                    nut[n] = max(nut.get(n, 0), 0 if h.chan else h.r)
        ke = defaultdict(dict)
        def noi(a, b, he=1.0):
            ke[a][b] = ke[b][a] = min(ke[a].get(b, 1e9), he * math.dist(a[:2], b[:2]) + 1e-4)
        for h in hs:
            trong = [n for n in nut if n[2] in h.lop and copper.touches(copper.Shape({n[2]}, [n[:2]], nut[n]), h)]
            if len(h.pts) == 2 and not h.chan:                      # đoạn dây: nối các điểm theo thứ tự dọc dây
                trong.sort(key=lambda n: math.dist(n[:2], h.pts[0]))
                for a, b in zip(trong, trong[1:]): noi(a, b)
            else:                                    # pad, via, mảng đồng: đi thẳng, ưu tiên dây hơn mảng
                for i, a in enumerate(trong):
                    for b in trong[i + 1:]: noi(a, b, 1.0 if h.chan or len(h.pts) == 1 else 1.3)
        return ke

    def tam(net, chan):
        ref, so = chan.split(".")
        h = next(h for h in hinh[net] if h.chan == (ref, so))
        return (*(round(float(v), 3) for v in np.mean(h.pts, axis=0)), min(h.lop, key=lambda l: l != "F.Cu"))

    ke, nho, ra = {}, {}, {}
    for tai, chang in DUONG.items():
        ra[tai] = []
        for v, net, tu, den in chang:
            if (net, tu, den) not in nho:
                ke.setdefault(net, mang(net))
                a, b = tam(net, tu), tam(net, den)
                xa, truoc, hang = {a: 0}, {}, [(0, a)]
                while hang:
                    d, n = heapq.heappop(hang)
                    if n == b: break
                    if d > xa[n]: continue
                    for m, w in ke[net][n].items():
                        if d + w < xa.get(m, 1e9): xa[m], truoc[m] = d + w, n; heapq.heappush(hang, (d + w, m))
                assert b in xa, f"{net}: không có đường đồng từ {tu} tới {den}"
                p = [b]
                while p[-1] != a: p.append(truoc[p[-1]])
                nho[net, tu, den] = p[::-1]
            ra[tai] += [[round(x, 3), round(-y, 3), int(l == "B.Cu"), v] for x, y, l in nho[net, tu, den]]
    return ra


if __name__ == "__main__":
    noi, lk, kit = bang_noi()
    day, duong = dong_theo_net()
    d = {"lech": [0, 0], "dong": day, "duong": duong, "kiem": kiem(), "noi": noi, "lk": lk, "kit": kit}
    Path(sys.argv[1]).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print({k: len(v) for k, v in duong.items()}, d["kiem"], len(json.dumps(d)))
