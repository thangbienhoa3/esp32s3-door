"""Thử logic cả mạch devkit/: dựng mạch ngspice từ netlist, đóng vai kit, màn và bộ trong nhà rồi so kết quả. Chạy: python3 tests/logic.py
IC là mô hình bảng chân lý theo datasheet, không phải mô hình của hãng. Không thử firmware, thời gian hay cáp dẹt."""
import os, re, sys
import xml.etree.ElementTree as ET
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from simulate import GOC, NG, SOURCE_OHM, resistance, run_spice

NET = {(n.get("ref"), n.get("pin")): "0" if net.get("name") == "GND" else "n_" + re.sub(r"\W", "_", net.get("name")).lower()
       for net in ET.parse(GOC / "fab/devkit/Door_face_terminal.xml").getroot().iter("net") for n in net.iter("node")}
# Chân kit theo sơ đồ ESP32-P4-NANO; chân màn theo tài liệu MSP4031 (docs/ky-thuat/pinmap.md)
GPIO = {7: ("J10", "3"), 8: ("J10", "5"), 23: ("J10", "7"), 5: ("J10", "11"), 4: ("J10", "12"), 20: ("J10", "13"), 21: ("J10", "15"), 22: ("J10", "16"),
        26: ("J10", "21"), 27: ("J10", "22"), 32: ("J10", "23"), 33: ("J10", "24"), 3: ("J12", "9"), 2: ("J12", "11"), 53: ("J12", "14")}
MAN = {32: ("3",), 21: ("4", "11"), 27: ("5",), 33: ("6",), 26: ("7",), 5: ("8",), 23: ("10",), 22: ("12",)}
TX, RX, DE, TAMPER = 2, 3, 53, 20
# CT-05: tải kit sau U8, ngoài 0,30 A cấp U3.
KIT_LOADS = ((9, 1.0), (12, 1.5), (13, 1.7), (15, 1.7))
INPUT_LIMIT = 0.95  # CT-07, TPS26600 với R24 = 12 kΩ


def transceiver(k, ro, re_, de, di, a, b, vcc, gnd="0"):
    """SP3485: DE cao thì phát, RE thấp thì thu, ngõ ra 1 khi A-B trên -0,05 V (ngưỡng tr. 2 là ±0,2 V)."""
    on = f"(V({vcc})>3)"
    return f"""Ba{k} a{k} 0 V=V({di})>1.5 ? 2.6 : 0.5
Bb{k} b{k} 0 V=V({di})>1.5 ? 0.5 : 2.6
Bia{k} {a} 0 I=({on}&&(V({de})>1.5)) ? (V({a})-V(a{k}))/15 : V({a})/12k
Bib{k} {b} 0 I=({on}&&(V({de})>1.5)) ? (V({b})-V(b{k}))/15 : V({b})/12k
Bro{k} {ro} 0 I=({on}&&(V({re_})<1.5)) ? (V({ro})-((V({a})-V({b}))>-0.05 ? V({vcc}) : 0))/50 : V({ro})/1meg"""


def circuit(net, nguon=12, gpio={}, cong_tac=(1, 1), trong_nha=None, kit_a=1.5, usb=False):
    """gpio {chân: 0/1}, chân không ghi thì thả nổi. cong_tac (J6, J7): 1 là đóng. trong_nha: mức bộ trong nhà phát, None là đang nghe."""
    p = lambda ref, *c: " ".join(net.get((ref, x), f"ho_{ref}_{x}".lower()) for x in c)
    m = [".options method=gear"]
    m += [f"{r} {p(r, '1', '2')} {resistance(r)}" for r in ("R3", "R10", "R11", "R12", "R13", "R14", "R15", "R19", "R20", "R21", "R23", "R24", "R25", "R26")]
    m += [f"R{r} {p(r, '1', '2')} {v}" for r, v in (("FB1", 0.02), ("FB2", 0.05), ("F1", 2), ("F2", 2), ("L1", 0.034))]
    a, k = p("U8", "3"), p("U8", "2")
    m += [f"Bu8 {a} {k} I=max(0,V({a})-V({k}))/0.06 - max(0,V({k})-V({a}))*50n"]  # LM66200: tối đa 60 mohm (tr. 5), rò ngược dưới 0,25 µA (tr. 8)
    vi, vo, vin, sw, fb = p("U7", "1"), p("U7", "15"), p("U5", "2"), p("U5", "8"), p("U5", "5")
    en, u5g, v5, v33 = p("U5", "3"), p("U5", "1"), p("U3", "3"), p("U3", "2")
    # shortcut: U7 thật để hở MODE nên ngắt sau 4 ms chứ không ghì dòng; xem power_scenarios.py khi xét quá tải
    # U7: 150 mohm, giới hạn 12/R24 A (TPS2660 tr. 7, 19), chặn ngược. U5: hạ áp có hồi tiếp thật qua R25, R26; U3: sụt 1,1 V
    m += [f"Bu7 {vi} {vo} I=max(0,min({12e3 / resistance('R24')},(V({vi})-V({vo}))/0.15))",
          f"Bg5 0 e5 I=(V({en})>1.3 && V({vin})>3.8) ? 1m*max(-1,min(1,1-V({fb}))) : -1m*V(e5)", "Ce5 e5 0 100n", "Re5 e5 0 100meg",
          f"Bu5 {u5g} {sw} I=max(0,min(4.1,(min(V(e5),V({vin}))-V({sw}))/0.05))", f"Bi5 {vin} 0 I=max(0,min(4.1,(min(V(e5),V({vin}))-V({sw}))/0.05))*max(0,V({sw}))/(0.9*max(4,V({vin})))",
          f"Bu3 {v5} {v33} I=max(0,min(1,(min(3.3,V({v5})-1.1)-V({v33}))/0.05))", f"Bl3 {v33} 0 I=0.3*max(0,min(1,V({v33})-1))"]
    m += [transceiver("t", *p("U6", "1", "2", "3", "4", "6", "7", "8").split())]
    m += [f"Rn{k} {n} 0 10meg\nCn{k} {n} 0 1n" for k, n in enumerate(sorted(set(net.values()) - {"0"}))]
    # Kit: tải ở 5 V, trở kéo xuống 10k ở GPIO53, kéo lên 2,2k ở GPIO7, 8
    k5 = p("J12", "1")
    m += [f"Bk {k5} 0 I=V({k5})>3 ? {kit_a}*min(1,V({k5})-3) : 0", f"Rk53 {p(*GPIO[DE])} 0 10k", "Vk33 k33 0 3.3", f"Rk7 {p(*GPIO[7])} k33 2.2k", f"Rk8 {p(*GPIO[8])} k33 2.2k"]
    m += [f"Vg{g} g{g} 0 {3.3 * v}\nRg{g} g{g} {p(*GPIO[g])} 40" for g, v in gpio.items()]
    m += [f"Vusb usb 0 5\nRusb usb {k5} 0.05"] if usb else []
    m += [f"Rj{j} {p(j, '1', '2')} 0.5" for j, s in zip(("J6", "J7"), cong_tac) if s]
    # Bộ trong nhà là bo Waveshare Relay-1CH: hai trở phân cực 4,7k có sẵn, cầu nối 120 ohm để hở. Bo cách ly RS-485, ở đây coi như chung GND
    m += [f"Vj s 0 PWL(0 0 100u {nguon})\nRs s {p('J4', '1')} {SOURCE_OHM}\nRgj {p('J4', '2')} 0 0.001", "Vtn vtn 0 3.3", f"Rb1 vtn {p('J4', '3')} 4.7k\nRb2 {p('J4', '4')} 0 4.7k",
          f"Vtd tnde 0 {0 if trong_nha is None else 3.3}\nVti tndi 0 {3.3 * (trong_nha or 0)}", transceiver("n", "tnro", "tnde", "tnde", "tndi", *p("J4", "3", "4").split(), "vtn")]
    r = run_spice("\n".join(m), "tran 20u 12m uic")
    return lambda ref, pin: r[f"v({p(ref, pin)})"][-1] if p(ref, pin) != "0" else 0.0, lambda n: r[f"v({n})"][-1]


def scenarios(net, *, overload=False):
    """Trả [(tên, đạt, số đo)]."""
    cao, thap, ra = lambda v: v > 2.4, lambda v: v < 0.5, []
    def chay(ten, dat, **a):
        try:
            v, n = circuit(net, **a)
            ok, so = dat(v, n)
        except (RuntimeError, KeyError) as e:
            ok, so = None, f"không chạy được: {str(e)[-80:]}"
        return ten, ok, so
    kit = lambda v, g: v(*GPIO[g])
    f = lambda **k: "; ".join(f"{a} {b:.2f} V" for a, b in k.items())
    viec = []
    them = lambda ten, dat, **a: viec.append((ten, dat, a))

    def input_amps(v, n):
        return (n("s") - v("J4", "1")) / SOURCE_OHM  # Rs

    def power_ok(v, n):
        amps = input_amps(v, n)
        ok = (0 < amps < INPUT_LIMIT and abs(v("U3", "3") - 5.1) < 0.1
              and abs(v("U3", "2") - 3.3) < 0.1 and v("J3", "1") > 3.2
              and min(v("J12", "1"), v("J10", "2"), v("J10", "4")) >= 4.5)
        return ok, f"{amps:.3f} A, " + f(v5=v("U3", "3"), v33=v("U3", "2"), kit=v("J12", "1"))

    for u, load in KIT_LOADS:
        them(f"Nguồn {u} V, kit {load} A: CT-07 và áp tại đầu cáp", power_ok, nguon=u, kit_a=load)
    if overload:
        them("Quá tải 9 V, yêu cầu 2 A: phát hiện sụt áp tại kit",
             lambda v, n: (v("J12", "1") < 4.5, f(kit=v("J12", "1"))), nguon=9, kit_a=1.7)
        them("Quá tải 12 V, yêu cầu 2 A: phát hiện vượt CT-07 trong mô hình hiệu suất 90%",
             lambda v, n: (input_amps(v, n) >= INPUT_LIMIT, f"{input_amps(v, n):.3f} A"), nguon=12, kit_a=1.7)
    them("Đấu ngược 12 V: không ra áp âm, không ra 5 V", lambda v, n: (abs(v("U7", "15")) < 0.3 and abs(v("U3", "3")) < 0.3, f(sau_U7=v("U7", "15"), v5=v("U3", "3"))), nguon=-12)
    def usb(v, n):
        nguoc = (n("usb") - v("J12", "1")) / 0.05 - 0.5  # dòng USB trừ phần kit dùng; U8 rò dưới 0,25 µA (LM66200 tr. 8), phần còn lại đi qua trở kéo và chân tín hiệu
        return v("J12", "1") > 4.8 and nguoc < 0.006, f"đẩy ngược {nguoc * 1e3:.1f} mA; +5V nổi {v('U3', '3'):.2f} V"
    them("Chỉ cắm USB vào kit: dòng đẩy ngược dưới 6 mA", usb, nguon=0, usb=True, kit_a=0.5)
    them("Lúc khởi động, mọi GPIO thả nổi: không phát RS-485, RX nghỉ", lambda v, n: (thap(kit(v, DE)) and cao(kit(v, RX)) and cao(n("tnro")), f(DE=kit(v, DE), RX=kit(v, RX), trong_nha=n("tnro"))))
    for b in (0, 1):
        them(f"Kit phát {b}: bộ trong nhà nhận {b}, RX của kit vẫn nghỉ", lambda v, n, b=b: ((cao if b else thap)(n("tnro")) and cao(kit(v, RX)), f(trong_nha=n("tnro"), RX=kit(v, RX), AB=v("U6", "6") - v("U6", "7"))), gpio={DE: 1, TX: b})
        them(f"Bộ trong nhà phát {b}: kit nhận {b}", lambda v, n, b=b: ((cao if b else thap)(kit(v, RX)), f(RX=kit(v, RX), AB=v("U6", "6") - v("U6", "7"))), gpio={DE: 0, TX: 1}, trong_nha=b)
    for (s6, s7), (lo, hi), ten in zip(((1, 1), (0, 1), (1, 0), (0, 0)), ((0.1, NG[0]), (NG[0], NG[1]), (NG[1], NG[2]), (NG[2], 3.4)), ("cả hai đóng", "J6 hở", "J7 hở", "cả hai hở hoặc đứt dây")):
        them(f"Tamper, {ten}: từ {lo} đến {hi} V", lambda v, n, lo=lo, hi=hi: (lo < kit(v, TAMPER) < hi, f(GPIO20=kit(v, TAMPER))), cong_tac=(s6, s7))
    # Mỗi lần chỉ một GPIO khác các chân còn lại: đúng chân màn đổi theo, chân khác đứng yên
    for g in MAN:
        for b in (0, 1):
            def dat(v, n, g=g, b=b):
                sai = [f"J3.{c} {v('J3', c):.2f} V" for h, ch in MAN.items() for c in ch if (v("J3", c) > 1.65) != (b if h == g else 1 - b)]
                return not sai, ", ".join(sai) or f"J3 chân {', '.join(MAN[g])} đúng"
            them(f"Màn: GPIO{g} = {b}, các chân khác = {1 - b}", dat, gpio={h: b if h == g else 1 - b for h in MAN})
    them("I2C cảm ứng thả ra: kéo lên 3,3 V, không quá 3,4 V", lambda v, n: (all(3 < v("J3", c) < 3.4 for c in ("10", "12")), f(SCL=v("J3", "10"), SDA=v("J3", "12"))))
    for g, c in ((7, "3"), (8, "4")):
        them(f"I2C cảm biến: kéo GPIO{g} xuống thì chỉ J5 chân {c} xuống", lambda v, n, c=c: (thap(v("J5", c)) and cao(v("J5", {"3": "4", "4": "3"}[c])), f(chan3=v("J5", "3"), chan4=v("J5", "4"))), gpio={g: 0})
    them("Ngắt cảm ứng: J3 chân 13 nối thẳng GPIO4", lambda v, n: (net[("J3", "13")] == net[GPIO[4]] and abs(v("J3", "13") - 3.3) < 0.1, f(chan13=v("J3", "13"))), gpio={4: 1})
    with ThreadPoolExecutor(6) as ex:
        return list(ex.map(lambda x: chay(x[0], x[1], **x[2]), viec))


def swapped(a, b):
    n = dict(NET)
    n[a], n[b] = n[b], n[a]
    return n


# Lỗi cấy vào netlist: bộ thử phải bắt được hết
LOI = {"đảo A/B ở U6": swapped(("U6", "6"), ("U6", "7")), "đảo TX/RX": swapped(("J12", "9"), ("J12", "11")), "DE nối +3V3": {**NET, ("U6", "3"): NET[("U3", "2")], ("U6", "2"): NET[("U3", "2")]},
       "U8 ngược": swapped(("U8", "3"), ("U8", "2")), "đảo J6/J7": swapped(("J6", "2"), ("J7", "2")), "đảo DC/CS của màn": swapped(("J3", "3"), ("J3", "5")), "đảo SDA/SCL cảm ứng": swapped(("J3", "10"), ("J3", "12")),
       "đảo R25/R26": {**NET, ("R25", "1"): NET[("R26", "1")], ("R25", "2"): NET[("R26", "2")], ("R26", "1"): NET[("R25", "1")], ("R26", "2"): NET[("R25", "2")]}}

def is_caught(ten):
    return any(ok is False for _, ok, _ in scenarios(LOI[ten]))


if __name__ == "__main__":
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) // 3)) as ex:
        bat = ex.map(is_caught, LOI)
        kq = scenarios(NET, overload=True)
        sot = [t for t, b in zip(LOI, bat) if not b]
    for ten, ok, so in kq:
        print("ĐẠT " if ok else "LỖI ", ten, "|", so)
    print(f"{sum(bool(k[1]) for k in kq)}/{len(kq)} tình huống đạt; bắt được {len(LOI) - len(sot)}/{len(LOI)} lỗi cấy" + (f", SÓT: {sot}" if sot else ""))
    sys.exit(bool(sot) or not all(k[1] for k in kq))
