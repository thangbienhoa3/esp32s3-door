"""Mô phỏng devkit/ bằng ngspice (brew install ngspice). Chạy: python3 tests/simulate.py [kết-quả.json]
Trị số R, C, L lấy từ MPN trong fab/devkit/Door_face_terminal.xml. Dòng có chữ "GIẢ ĐỊNH" không có trong datasheet hoặc chưa đo."""
import itertools, json, pathlib, random, re, subprocess, sys, tempfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor

GOC = pathlib.Path(__file__).resolve().parent.parent
MPN = {c.get("ref"): c.findtext("value") for c in ET.parse(GOC / "fab/devkit/Door_face_terminal.xml").getroot().iter("comp")}


def resistance(ref):
    a, b = re.fullmatch(r"0603WAF(\d{3})(.)T5E", MPN[ref]).groups()
    return int(a) * 10.0 ** (-1 if b == "J" else int(b))


def capacitance(ref):
    m = re.search(r"^CL\d\d[AB](\d\d)(\d)|BB(\d\d)(\d)$", MPN[ref])
    a, b = [x for x in m.groups() if x]
    return int(a) * 10.0 ** int(b) * 1e-12


def run_spice(mach, lenh="op"):
    """Chạy một mạch, trả {tên: [giá trị]}; ngspice lỗi thì dừng hẳn."""
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d, "m.cir")
        f.write_text(f"* mach\n{mach}\n.control\nset filetype=ascii\n{lenh}\nwrite {d}/r.raw\nquit\n.endc\n.end\n")
        p = subprocess.run(["ngspice", "-b", str(f)], capture_output=True, text=True)
        raw = pathlib.Path(d, "r.raw")
        if not raw.exists() or re.search(r"singular|too small|aborted|no convergence", p.stdout + p.stderr, re.I):
            raise RuntimeError((p.stdout + p.stderr)[-1500:])
        dau, so = raw.read_text().split("Values:\n")
    ten = [l.split()[1].lower() for l in dau.split("Variables:\n")[1].splitlines() if l.strip()]
    v = [float(x) for x in so.split()]
    n = len(ten) + 1
    return {t: v[i + 1 :: n] for i, t in enumerate(ten)}


def samples_after(r, ten, t0):
    return [v for t, v in zip(r["time"], r[ten]) if t >= t0]


def self_check():
    """So ngspice với công thức tay: chia áp và nạp RC."""
    assert abs(run_spice("V1 a 0 3\nR1 a b 1k\nR2 b 0 2k")["v(b)"][0] - 2) < 1e-6
    r = run_spice("V1 a 0 PWL(0 0 1n 1)\nR1 a b 1k\nC1 b 0 1u", "tran 1u 1m")
    assert abs(r["v(b)"][-1] - 0.63212) < 1e-3
    assert resistance("R3") == 560 and resistance("R22") == 10 and abs(capacitance("C23") - 1e-9) < 1e-15 and abs(capacitance("C6") - 1e-7) < 1e-13


NG = (0.72, 1.00, 1.40)   # ngưỡng firmware đề xuất, loi-can-sua B4
ADC = 0.010               # ESP32-S3 datasheet tr. 66, ATTEN2
TT = ("Cả hai nhấn", "Chỉ J7 nhấn", "Chỉ J6 nhấn", "Cả hai nhả")


def tamper_levels(n=2000, led=""):
    """2000 board ngẫu nhiên, mỗi board 4 trạng thái. Trở ±1% và ±100 ppm/K trong ±45 K; +3V3 theo AMS1117 tr. 2; tiếp điểm và dây 0-1 ohm (GIẢ ĐỊNH)."""
    U = random.Random(2912).uniform
    m = [".model DO D(IS=1e-18 N=2)", ".model XANH D(IS=1e-17 N=3)"]
    for i in range(n):
        s = lambda ref: resistance(ref) * U(0.99, 1.01) * U(0.9955, 1.0045)
        r3, r12, r13, c6, c7 = s("R3"), s("R12"), s("R13"), U(0, 1), U(0, 1)
        m.append(f"V{i} p{i} 0 {U(3.201, 3.399)}")
        for k, (j6, j7) in enumerate(((1, 1), (0, 1), (1, 0), (0, 0))):
            x = f"t{k}_{i}"
            m += [f"RA{x} p{i} {x} {r3}", f"RB{x} {x} 0 {r12 + c6 if j6 else 1e9}", f"RC{x} {x} 0 {r13 + c7 if j7 else 1e9}"]
            if led == "do": m += [f"RL{x} {x} l{x} 1k", f"DL{x} l{x} 0 DO"]
            if led == "xanh": m += [f"RL{x} {x} l{x} 1k", f"DL{x} l{x} 0 XANH"]
            if led == "do_len_3v3": m += [f"RL{x} p{i} l{x} 1k", f"DL{x} l{x} {x} DO"]
    r = run_spice("\n".join(m))
    ra, sai = [], 0
    for k in range(4):
        v = [r[f"v(t{k}_{i})"][0] for i in range(n)]
        lo, hi = (0, *NG)[k], (*NG, 9)[k]
        sai += sum(not (lo <= x - ADC and x + ADC < hi) for x in v)
        ra.append({"ten": TT[k], "min": min(v), "max": max(v), "du": min(min(v) - ADC - lo if k else 9, hi - max(v) - ADC)})
    return {"led": led, "muc": ra, "sai": sai, "n": n * 4}


def hot_plug(a):
    """Cắm adapter đang có điện. U7 lúc đầu chưa dẫn nên chỉ còn C26 và D4. Dây 1,5 m (GIẢ ĐỊNH 0,5-3 uH), C26 mất điện dung theo áp (GIẢ ĐỊNH 40-100%)."""
    v, l, k, co = a
    d4 = "D4 0 x TVS\n.model TVS D(BV=16.7 IBV=1m RS=0.24 IS=1e-14)\n" if co else ""     # RS từ (24,4-18,5)/24,6, SMBJ15CA tr. 2
    r = run_spice(f"V1 s 0 PWL(0 0 100n {v})\nR1 s q 0.1\nL1 q x {l}\nC26 x c {capacitance('C26') * k}\nRe c 0 5m\n{d4}Rz x 0 100k", "tran 5n 60u 0 5n")
    return {"v": v, "l": l, "k": k, "d4": co, "dinh": max(r["v(x)"]), "i": max(r["i(l1)"])}


def load_step_5v(a):
    """U5 mô hình trung bình: vòng PI dòng băng thông fc, giới hạn 2,5 A (AP63205 tr. 5). Tải nhảy i0 -> i1 trong 1 us."""
    fc, c, i0, i1 = a
    g = 6.2832 * fc * c
    r = run_spice(f"""Vr r 0 4.95
Be e 0 V=max(-0.5,min(0.5,V(r)-V(o)))
Bi 0 n I={6.2832 * fc / 5}*V(e)
Cn n 0 1
Bo 0 o I=max(0,min(2.5,{g}*(V(e)+V(n))+{i0}))
Co o c {c}
Re c 0 3m
Il o 0 PWL(0 {i0} 200u {i0} 201u {i1})
.ic v(o)=4.95 v(n)=0""", "tran 0.5u 1.2m uic")
    v = min(samples_after(r, "v(o)", 1.9e-4))
    return {"fc": fc, "c": c, "i0": i0, "i1": i1, "min": v, "sut": 4.95 - v}


C_5V = sum(map(capacitance, ("C4", "C5", "C7")))
# AP63205 tr. 8 hình 17: 1 -> 2 A tụt khoảng 0,27 V (đọc đồ thị, chụp trên AP63200). Coi mạch thử của hãng có 2 x 22 uF còn 60% (GIẢ ĐỊNH).
HANG_SUT, HANG_C = 0.27, 44e-6 * 0.6
FC_U5 = 17e3


def load_step_2v8(a):
    """U4: PI băng thông fc không có trong datasheet, nên quét để tìm mức cần có. Cảm biến tăng i ampe trong 1 us, mô-tơ lấy nét af ampe sau FB5 (đều GIẢ ĐỊNH). Tụ còn 60-100% (GIẢ ĐỊNH)."""
    fc, k, i, af = a
    c1, c16 = sum(map(capacitance, ("C12", "C13", "C14"))) * k, capacitance("C16") * k
    g = 6.2832 * fc * (c1 + c16)
    r = run_spice(f"""Vr r 0 {2.8 * 0.98}
Be e 0 V=max(-0.3,min(0.3,V(r)-V(o)))
Bi 0 n I={6.2832 * fc / 5}*V(e)
Cn n 0 1
Bo 0 o I=max(0,min(0.45,{g}*(V(e)+V(n))+0.02))
C1 o c {c1}
Re c 0 5m
L5 o f 1u
R5 f af 0.3
C16 af d {c16}
Rd d 0 5m
Il o 0 PWL(0 0.02 300u 0.02 301u {0.02 + i})
Im af 0 PWL(0 0 300u 0 301u {af})
.ic v(o)={2.8 * 0.98} v(af)={2.8 * 0.98} v(n)=0""", "tran 0.5u 2m uic")
    return {"fc": fc, "k": k, "i": i, "af": af, "min": min(samples_after(r, "v(o)", 2.9e-4))}


def switch_node(a):
    """U5 đóng ngắt thật: 125/68 mohm, 1,1 MHz (tr. 5). Điện cảm vòng 3 nH, điện dung nút 250 pF, sườn 3 ns đều GIẢ ĐỊNH: gai áp chỉ để so, công suất R22 thì tin được."""
    ten, cs, v = a
    I, T, dcr = 1.1, 1 / 1.1e6, 0.034
    D = (5 + I * dcr + I * 0.068) / (v - I * 0.125 + I * 0.068)
    snub = f"R22 sw sn {resistance('R22')}\nC23 sn 0 {cs}" if cs else "Rk sn 0 1k"
    r = run_spice(f"""V1 v 0 {v}
Lp v vi 3n
Rp v vi 30
Vh gh 0 PULSE(0 5 0 3n 3n {D * T - 3e-9} {T})
Vl gl 0 PULSE(5 0 0 3n 3n {D * T - 3e-9} {T})
S1 vi sw gh 0 H
S2 sw 0 gl 0 L
.model H SW(VT=2.5 VH=-1.5 RON=0.125 ROFF=1Meg)
.model L SW(VT=2.5 VH=-1.5 RON=0.068 ROFF=1Meg)
Cs sw 0 250p
{snub}
L1 sw y {4.7e-6} ic={I - (v - 5) * D * T / 4.7e-6 / 2}
Rl y o {dcr}
Co o c {(capacitance('C4') + capacitance('C5') + capacitance('C7')) * 0.6} ic=5
Re c z 3m
Le z 0 0.5n
Il o 0 {I}""", "tran 0.5n 14u 0 0.5n uic")
    t0 = 14e-6 - 4 * T
    o = samples_after(r, "v(o)", 14e-6 - T)
    p = 0
    if cs:
        q = [(t, (x - y) ** 2 / resistance("R22")) for t, x, y in zip(r["time"], r["v(sw)"], r["v(sn)"]) if t >= t0]
        p = sum((b[0] - a[0]) * (a[1] + b[1]) / 2 for a, b in zip(q, q[1:])) / (q[-1][0] - q[0][0])
    return {"ten": ten, "v": v, "dinh": max(samples_after(r, "v(sw)", t0)), "p_r22": p, "gon": max(o) - min(o)}


def rs485_idle(n=2000):
    """Đường dây rảnh, chỉ còn hai trở phân cực 390 ohm ±1% ở board trong. Đo tại U6. Cáp 0,084 ohm/m; nguồn board trong 3,3 V ±3% (GIẢ ĐỊNH)."""
    U, ra = random.Random(2912).uniform, {}
    for rb in (390, 330, 270):
        m = []
        for i in range(n):
            s = lambda x: x * U(0.99, 1.01)
            d = 0.084 * 20 * U(0, 1)
            m += [f"V{i} p{i} 0 {3.3 * U(0.97, 1.03)}", f"R1{i} p{i} x{i} {s(rb)}", f"R2{i} y{i} 0 {s(rb)}", f"R3{i} x{i} y{i} {s(120)}", f"R4{i} x{i} a{i} {d}", f"R5{i} y{i} b{i} {d}",
                  f"R6{i} a{i} b{i} {s(resistance('R11'))}", f"R7{i} a{i} 0 12k", f"R8{i} b{i} 0 12k", f"R9{i} x{i} 0 12k", f"R0{i} y{i} 0 12k"]
        r = run_spice("\n".join(m))
        v = [r[f"v(a{i})"][0] - r[f"v(b{i})"][0] for i in range(n)]
        ra[rb] = {"min": min(v), "max": max(v), "duoi": sum(x < 0.2 for x in v) / n}
    return ra


def rs485_transmit(m):
    """115200 baud, bộ phát yếu nhất (1,5 V trên 54 ohm, nguồn 3,135 V, SP3485 tr. 2), sườn 5 ns, cáp 100 ohm 5 ns/m, D5 75 pF mỗi chân ở hai đầu."""
    bit, b = 8.68e-6, "0110100111"
    ro, e = 54 * (3.135 / 1.5 - 1), 3.135
    w = [(0, -e)] + [q for i, (x, y) in enumerate(zip(b, b[1:]), 1) if x != y for q in ((i * bit, e if x == "1" else -e), (i * bit + 5e-9, e if y == "1" else -e))]
    r = run_spice(f"""V1 s 0 PWL({' '.join(f'{t} {v}' for t, v in w)})
Ro s a {ro}
R1 a 0 {resistance('R11')}
C1 a 0 37.5p
T1 a 0 k 0 Z0=100 TD={5e-9 * m}
Rc k f {2 * 0.084 * m}
R2 f 0 120
C2 f 0 37.5p
R3 f 0 24k""", f"tran 5n {bit * len(b)} 0 5n")
    giua = [abs(v) for t, v in zip(r["time"], r["v(f)"]) if 0.25 < (t / bit) % 1 < 0.75]
    # thời gian từ lúc bộ phát đổi mức tới lúc bộ thu qua hẳn ±0,2 V
    tre = 0
    for i, (x, y) in enumerate(zip(b, b[1:]), 1):
        if x != y:
            s = 1 if y == "1" else -1
            xau = [t - i * bit for t, v in zip(r["time"], r["v(f)"]) if i * bit <= t < (i + 1) * bit and s * v < 0.2]
            tre = max(tre, max(xau))
    return {"m": m, "min": min(giua), "tre_ns": tre * 1e9}


def xclk_overshoot(a):
    """XCLK 20 MHz, 3,3 V qua R18 vào camera 10 pF (OV5640 tr. 167). Điện trở ra, sườn GPIO và đường dây 70 ohm 0,5 ns đều GIẢ ĐỊNH."""
    ro, tr = a
    r = run_spice(f"V1 s 0 PULSE(0 3.399 5n {tr} {tr} {25e-9 - tr} 50n)\nRo s a {ro}\nRs a b {resistance('R18')}\nT1 b 0 c 0 Z0=70 TD=0.5n\nC1 c 0 10p", "tran 0.05n 200n 0 0.05n")
    v = samples_after(r, "v(c)", 5e-8)
    return {"ro": ro, "tr": tr, "max": max(v), "min": min(v)}


def resistor_power():
    """Công suất lớn nhất từng trở, giới hạn 100 mW (UNI-ROYAL tr. 4). R11: chặn trên, coi như bộ phát ra đủ 3,399 V."""
    v, w = 3.399, 0.99
    m = f"V1 p 0 {v}\nV2 q 0 2.856\nVd a b {v}\nRgb b 0 1k\nR3 p t {resistance('R3') * w}\nR12 t 0 {resistance('R12') * w}\nR13 t 0 {resistance('R13') * w}\nR11 a b {resistance('R11') * w}\n"
    m += "".join(f"{x} {n} 0 {resistance(x) * w}\n" for x, n in (("R6", "q"), ("R7", "q"), ("R8", "q"), ("R9", "p"), ("R10", "p"), ("R14", "p"), ("R15", "p"), ("R23", "p")))
    r = run_spice(m)
    n = {"p": v, "q": 2.856, "t": r["v(t)"][0]}
    ra = {x: n[k] ** 2 / (resistance(x) * w) for x, k in (("R12", "t"), ("R13", "t"), ("R6", "q"), ("R7", "q"), ("R8", "q"), ("R9", "p"), ("R10", "p"), ("R14", "p"), ("R15", "p"), ("R23", "p"))}
    ra["R3"] = (v - n["t"]) ** 2 / (resistance("R3") * w)
    ra["R11"] = (r["v(a)"][0] - r["v(b)"][0]) ** 2 / (resistance("R11") * w)
    return ra


def calibration_check():
    """Mô hình U5 phải ra đúng đồ thị hãng, và R22 phải nóng xấp xỉ C×V²×f."""
    assert abs(load_step_5v((FC_U5, HANG_C, 1, 2))["sut"] - HANG_SUT) < 0.03
    p = switch_node(("1 nF", 1e-9, 12))["p_r22"]
    assert 0.95 < p / (1e-9 * 12 ** 2 * 1.1e6) < 1.25, p


def main():
    self_check()
    calibration_check()
    viec = {
        "tamper": (tamper_levels, [dict(led=x) for x in ("", "do", "xanh", "do_len_3v3")]),
        "hot_plug": (hot_plug, list(itertools.product((12, 12.6), (0.5e-6, 1.5e-6, 3e-6), (0.4, 1.0), (True, False)))),
        "load_step_5v": (load_step_5v, [(fc, C_5V * k, 0.5, i1) for fc in (FC_U5, 50e3) for k in (0.4, 0.6, 0.9) for i1 in (1.1, 2.0)]),
        "load_step_2v8": (load_step_2v8, [(fc, k, i, af) for i, af in ((0.1, 0), (0.16, 0.1)) for fc in (10e3, 20e3, 50e3, 100e3) for k in (0.6, 1.0)]),
        "switch_node": (switch_node, [(t, c, v) for v in (12, 12.6) for t, c in (("Không lắp", 0), ("1 nF", capacitance("C23")), ("470 pF", 470e-12), ("330 pF", 330e-12))]),
        "rs485_idle": (rs485_idle, [{}]),
        "rs485_transmit": (rs485_transmit, [2, 20]),
        "xclk": (xclk_overshoot, list(itertools.product((20, 40), (1e-9, 3e-9)))),
        "resistor_power": (resistor_power, [{}]),
    }
    with ThreadPoolExecutor(6) as p:
        f = {k: [p.submit(h, **a) if isinstance(a, dict) else p.submit(h, a) for a in ds] for k, (h, ds) in viec.items()}
        kq = {k: [x.result() for x in v] for k, v in f.items()}
    if len(sys.argv) > 1:
        pathlib.Path(sys.argv[1]).write_text(json.dumps(kq, ensure_ascii=False, indent=1))
    for k, v in kq.items():
        print("==", k)
        for x in v:
            print("  ", json.dumps(x, ensure_ascii=False))


if __name__ == "__main__":
    main()
