"""Mô phỏng đường nguồn J4 → U7 → FB1 → U5 → U8 → cáp → kit theo tình huống dùng. Chạy: python3 tests/power_scenarios.py [--json]

U7 để hở MODE nên là cầu dao: dòng quá I(CB) trong 4 ms thì ngắt, 540 ms sau thử lại (TPS2660 tr. 9, 22-23). Không ghì dòng ở 1 A.
Các số ghi GIẢ ĐỊNH chưa đo. Dòng của kit là giả định, nên kết quả chính là mức dòng lớn nhất mạch còn chịu được."""
import json, sys
from concurrent.futures import ThreadPoolExecutor

from simulate import C_5V, SOURCE_OHM, V5_MIN, VO, capacitance, resistance, run_spice

ILIM = 12e3 / resistance("R24")
CB_TYP = ILIM - 0.03                          # GIẢ ĐỊNH theo hai điểm điển hình tr. 7, xem MACH-4
CB_MIN = 0.045 + (ILIM - 0.1) * (2 - 0.045) / (12 / 5.36 - 0.1)  # GIẢ ĐỊNH: nội suy mức thấp nhất giữa 120 kΩ và 5,36 kΩ, tr. 7
FASTRIP = 1.87 * ILIM + 0.015                 # tr. 8
T_CB = 4e-3
KIT_MIN, V5_CT09 = 4.5, 4.70                  # CT-12, CT-09
U3_A = 0.30                                   # GIẢ ĐỊNH: màn, U6 và cảm biến trên +3V3
CAP_OHM = 0.04                                # GIẢ ĐỊNH: 15 cm cáp 28 AWG, 3 dây 5 V, 11 dây GND, tiếp điểm 30 mohm
U8_OHM = 0.06                                 # LM66200 tr. 5, lớn nhất ở 5 V, tới 105 °C
DONG_OHM = 0.034                              # GIẢ ĐỊNH: đường đồng hai phía U8, Cuprio bản 29 (report.md, MACH-4)
FB1_OHM = 0.02                                # MPZ2012S101AT000 tr. 1, lớn nhất
# GIẢ ĐỊNH: ampe ở 5 V của kit trong từng giai đoạn, 8 ms mỗi giai đoạn
GIAI_DOAN = (("chờ", 0.30), ("bật màn", 0.40), ("bật camera", 0.70), ("nhận diện", 1.10), ("tất cả + RS-485", 1.30), ("về chờ", 0.30))
BUOC = 8e-3


def simulate_power(nguon, tai, dai, vo=VO, cap=CAP_OHM, bat_nguon=False):
    """nguon, tai: [(giây, trị số)] nối bằng đoạn thẳng. Trả {tên: dãy số}, bỏ 3 ms đầu nếu không xét lúc bật nguồn."""
    pwl = lambda ds: "PWL(" + " ".join(f"{t:.9g} {v:.9g}" for t, v in ds) + ")"
    fc, c5 = 25e3, C_5V * 0.6
    g = 6.2832 * fc * c5
    v0 = nguon[0][1]
    # Bật nguồn: U7 lên 23,9 V mỗi 1,6 ms (tr. 21), U5 khởi động mềm khoảng 5 ms (GIẢ ĐỊNH)
    doc = pwl([(0, 0), (1e-4, 0), (3.3e-3, 47.8)]) if bat_nguon else "100"
    ref = pwl([(0, 0), (1.7e-3, 0), (6.7e-3, vo)]) if bat_nguon else f"{vo}"
    dau = (0, 0, 0, 0) if bat_nguon else (v0, v0, vo, vo - 0.03)
    r = run_spice(f""".options method=gear
Vs s 0 {pwl(nguon)}
Rs s in {SOURCE_OHM}
C26 in 0 {capacitance('C26') * 0.6}
Vd d 0 {doc}
Vm in m 0
Bu7 m p I=max(0,min({FASTRIP},(min(V(in),V(d))-V(p))/0.15))
C3 p 0 {capacitance('C3') * 0.6}
Rfb p vin {FB1_OHM}
C2 vin 0 {(capacitance('C2') + capacitance('C32')) * 0.6}
Vr r 0 {ref}
Be e 0 V=max(-0.5,min(0.5,V(r)-V(o)))
Bi 0 n I={6.2832 * fc / 5}*V(e)*((V(e)>0 && V(n)>{3.5 / g}) || (V(e)<0 && V(n)<-0.2) ? 0 : 1)
Cn n 0 1
Bx x 0 V=max(0,min(3.5,{g}*(V(e)+V(n))))*max(0,min(1,(V(vin)-V(o)-0.3)/0.3))
Bo 0 o I=V(x)
Bin vin 0 I=V(x)*max(0,V(o))/(0.9*max(3.8,V(vin)))
C5 o 0 {c5}
Bu3 o 0 I={U3_A}*max(0,min(1,V(o)-3))
Bu8 o k I=max(0,V(o)-V(k))/{U8_OHM + DONG_OHM}
C31 k 0 {capacitance('C31') * 0.6}
Rc k kit {cap}
Ck kit 0 10u
Vt t 0 {pwl(tai)}
Bk kit 0 I=V(t)*4.75/max(3.7,V(kit))*max(0,min(1,(V(kit)-3.7)/0.1))
.ic v(in)={dau[0]} v(p)={dau[1]} v(vin)={dau[1]} v(o)={dau[2]} v(k)={dau[3]} v(kit)={dau[3]} v(n)=0""", f"tran 5u {dai} 0 5u uic")
    if abs(r["time"][-1] - dai) > 1e-6 or any(x != x for v in r.values() for x in v):
        raise RuntimeError("mô phỏng dừng sớm hoặc có NaN")
    i0 = 0 if bat_nguon else next(i for i, t in enumerate(r["time"]) if t >= 3e-3)
    return {k: r[n][i0:] for k, n in (("t", "time"), ("vao", "i(vm)"), ("v5", "v(o)"), ("kit", "v(kit)"), ("nguon", "v(in)"))}


def longest_over(t, i, nguong):
    """Quãng dài nhất dòng liên tục trên ngưỡng, giây."""
    dai, bat = 0, None
    for a, x in zip(t, i):
        if x <= nguong:
            bat = None
        else:
            bat = a if bat is None else bat
            dai = max(dai, a - bat)
    return dai


def summarize(r):
    return {"kit_min": min(r["kit"]), "v5_min": min(r["v5"]), "vao_max": max(r["vao"]),
            "ngat_typ": longest_over(r["t"], r["vao"], CB_TYP) >= T_CB, "ngat_min": longest_over(r["t"], r["vao"], CB_MIN) >= T_CB}


def day_profile(he_so=1.0):
    ds, t = [], 0.0
    for _, a in GIAI_DOAN:
        ds += [(t + (2e-6 if ds else 0), a * he_so), (t + BUOC, a * he_so)]
        t += BUOC
    return ds, t


def step(i0, i1):
    return [(0, i0), (5e-3, i0), (5.002e-3, i1), (12e-3, i1)]


def highest_load(dat, lo=0.3, hi=2.4, vong=6):
    """Dòng kit lớn nhất còn đạt; đạt phải đơn điệu theo dòng."""
    if not dat(lo):
        return 0.0
    for _ in range(vong):
        g = (lo + hi) / 2
        lo, hi = (g, hi) if dat(g) else (lo, g)
    return lo


def limits(u, ngat="ngat_min", vo=V5_MIN):
    """Dòng kit lớn nhất ở nguồn u: (cầu dao U7 không ngắt, áp tại kit và +5V còn đủ khi tải nhảy từ 0,3 A). Mặc định lấy giả định bất lợi."""
    def giu(a):
        s = summarize(simulate_power([(0, u)], [(0, a)], 9e-3))
        return not s[ngat]
    def ap(a):
        s = summarize(simulate_power([(0, u)], step(0.3, a), 8e-3, vo=vo))
        return s["kit_min"] >= KIT_MIN and s["v5_min"] >= V5_CT09
    return highest_load(giu), highest_load(ap)


def brownout(a, day_v=6.0, dai=10e-3):
    """Nguồn 12 V tụt còn day_v trong `dai` rồi trở lại, kit đang lấy a ampe. Trả (tóm tắt, bật lại có được không)."""
    s = summarize(simulate_power([(0, 12), (5e-3, 12), (5.1e-3, day_v), (5.1e-3 + dai, day_v), (5.2e-3 + dai, 12), (25e-3, 12)], [(0, a)], 25e-3))
    lai = simulate_power([(0, 12)], [(0, a)], 16e-3, bat_nguon=True)
    b = summarize(lai)
    return s, {"len_du": lai["kit"][-1] >= KIT_MIN, "ngat_lai": b["ngat_min"]}


def losses(a, u3=U3_A):
    """Công suất toả (W) để đưa sang mô phỏng nhiệt."""
    p_ra = VO * (a + u3)
    return {"U8": a * a * U8_OHM, "U3": (VO - 3.3) * u3, "U5": p_ra * (1 / 0.9 - 1)}


def cable_ok(r):
    return (min(r["nguon"]) >= 9 and max(r["nguon"]) <= 15
            and 0 < max(r["vao"]) < 0.95 and min(r["kit"]) >= KIT_MIN
            and min(r["v5"]) >= V5_CT09 and not summarize(r)["ngat_min"])


def run():
    from electrical import result
    viec = {f"ngay{u}": (lambda u=u: summarize(simulate_power([(0, u)], *day_profile(), vo=V5_MIN))) for u in (9, 12, 15)}
    viec.update({f"tran{u}": (lambda u=u: limits(u)) for u in (9, 12, 15)})
    viec["dien_hinh"] = lambda: limits(12, "ngat_typ", VO)
    viec["tut"] = lambda: brownout(1.3)
    viec["cap"] = lambda: summarize(simulate_power([(0, 12)], step(0.3, 1.3), 8e-3, vo=V5_MIN, cap=0.4))
    # Dòng và áp ổn định tại J4, trước khi xét U7 ngắt.
    viec["day"] = lambda: simulate_power([(0, 12)], [(0, 1.0)], 12e-3)
    with ThreadPoolExecutor(6) as ex:
        f = {k: ex.submit(h) for k, h in viec.items()}
        k = {}
        loi = {}
        for ten, x in f.items():
            try:
                k[ten] = x.result()
            except Exception as e:
                loi[ten] = f"{type(e).__name__}: {str(e)[-200:]}"
    if loi:
        return [result("MP-CHAY", "ERROR", "; ".join(f"{a}: {b}" for a, b in loi.items()))], k
    ra = [result("MP-CHAY", "PASS", f"{len(viec)} ca chạy hết")]
    r = k["day"]
    c = k["day"] = {**summarize(r), "j4": min(r["nguon"])}
    ra.append(result("MP-J4-1M", "PASS" if cable_ok(r) else "FAIL",
                     f"Tải đều 12 V, 1 m, kit 1 A, U3 0,30 A. J4 {c['j4']:.3f} V, "
                     f"{c['vao_max']:.3f} A. Kit {c['kit_min']:.2f} V, +5V {c['v5_min']:.2f} V. U7 {'có thể ngắt' if c['ngat_min'] else 'chưa tới ngưỡng ngắt'}"))
    # Dụng cụ thử: cáp xấu phải làm hỏng áp tại kit trong khi +5V vẫn đạt
    c = k["cap"]
    ok = c["kit_min"] < KIT_MIN and c["v5_min"] >= V5_CT09
    ra.append(result("MP-BAT-CAP-XAU", "PASS" if ok else "ERROR", f"Cáp 0,4 Ω: kit {c['kit_min']:.2f} V, +5V {c['v5_min']:.2f} V"))
    can = 1.7  # CT-05: tổng 2,0 A trừ 0,3 A cho U3
    giu, ap = {u: k[f"tran{u}"][0] for u in (9, 12, 15)}, {u: k[f"tran{u}"][1] for u in (9, 12, 15)}
    for id, d, ly, th in (("MP-CAU-DAO", giu, "U7 không ngắt", k["dien_hinh"][0]), ("MP-TAI-NHAY", ap, "kit còn từ 4,5 V khi tải nhảy", k["dien_hinh"][1])):
        ra.append(result(id, "PASS" if min(d.values()) >= can else "FAIL",
                         f"Dòng kit lớn nhất để {ly}: " + ", ".join(f"nguồn {u} V {a:.2f} A" for u, a in d.items()) + f" (giả định bất lợi); nguồn 12 V, linh kiện điển hình {th:.2f} A; trần thiết kế {can} A",
                         metric="Dòng kit lớn nhất", unit="A", observed=round(min(d.values()), 2), limit=can, source="TPS2660 tr. 7-9, 22-23; MP1658 tr. 3"))
    for u in (9, 12, 15):
        s = k[f"ngay{u}"]
        ra.append(result(f"MP-MOT-LUOT-{u}V", "NOT_VERIFIED", f"Chờ → màn → camera → nhận diện → tất cả, đỉnh {max(a for _, a in GIAI_DOAN)} A giả định: "
                         f"kit thấp nhất {s['kit_min']:.2f} V, dòng vào cao nhất {s['vao_max']:.2f} A, U7 {'có thể ngắt' if s['ngat_min'] else 'không ngắt'}. Cần đo dòng kit (MUA-8)"))
    s, b = k["tut"]
    ra.append(result("MP-TUT-NGUON", "NOT_VERIFIED", f"12 V tụt còn 6 V trong 10 ms, kit 1,3 A: U7 {'ngắt' if s['ngat_typ'] else 'không ngắt'}, "
                     f"sau 540 ms bật lại {'được' if b['len_du'] and not b['ngat_lai'] else 'không chắc được'}. Cần đo dòng kit và mức tụt thật"))
    k["ton_hao"] = {a: losses(a) for a in (0.7, 1.3, 1.7)}
    return ra, k


if __name__ == "__main__":
    kq, so = run()
    if "--json" in sys.argv:
        print(json.dumps(kq, ensure_ascii=False))
    else:
        for r in kq:
            print(f"{r['status']:13}{r['id']:18}{r['reason']}")
        print(json.dumps(so, ensure_ascii=False, indent=1))
