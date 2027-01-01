"""Cấy lỗi vào phép kiểm điện, mô phỏng nguồn và bộ gộp kết quả. Chạy: python3 tests/test_ci.py"""
import copy, json, pathlib, sys, tempfile, unittest
from unittest import mock

GOC = pathlib.Path(__file__).resolve().parent.parent
sys.path[:0] = [str(GOC / "tests"), str(GOC / "ci")]
import check_devkit, copper, electrical, jlcpcb, run
import xml.etree.ElementTree as ET
from copper import Shape

DM, MPN, CHAN = electrical.load_design()
trang_thai = lambda ds: {d["id"]: d["status"] for d in ds}


class PinTests(unittest.TestCase):
    def pins(self, **doi):
        chan = dict(CHAN)
        for k, net in doi.items():
            r, p = k.split("_")
            chan[r, p] = (net, chan[r, p][1])
        return trang_thai(electrical.check_pins(DM, chan))

    def test_current_design(self):
        self.assertEqual(self.pins(), {"KN-CHAN-PHAT": "PASS", "KN-CHAN-NGUON": "PASS"})

    def test_two_drivers(self):
        self.assertEqual(self.pins(U3_2="VCC_5V")["KN-CHAN-PHAT"], "FAIL")

    def test_lost_supply(self):
        self.assertEqual(self.pins(U6_8="RIENG")["KN-CHAN-NGUON"], "FAIL")
        self.assertEqual(self.pins(L1_1="HO")["KN-CHAN-NGUON"], "FAIL")
        self.assertEqual(self.pins(FB1_1="HO")["KN-CHAN-NGUON"], "FAIL")


class CopperTests(unittest.TestCase):
    def cap(self, a, b):
        return [x[:3] for x in copper.touching_nets({"A": [a], "B": [b]})]

    def test_touching(self):
        day = Shape({"F.Cu"}, [(0, 0), (10, 0)], 0.1)
        self.assertEqual(self.cap(day, Shape({"F.Cu"}, [(5, -1), (5, 1)], 0.1)), [("A", "B", "F.Cu")])
        self.assertEqual(self.cap(day, Shape({"B.Cu"}, [(5, -1), (5, 1)], 0.1)), [])
        self.assertEqual(self.cap(day, Shape({"F.Cu", "B.Cu"}, [(5, 0.3)], 0.3)), [("A", "B", "F.Cu")])
        self.assertEqual(self.cap(day, Shape({"F.Cu"}, [(5, 0.45)], 0.3)), [])
        self.assertEqual(self.cap(Shape({"F.Cu"}, [(-1, -1), (11, -1), (11, 1), (-1, 1)], 0), day), [("A", "B", "F.Cu")])

    def test_reports_real_short(self):
        h = {"+5V": [Shape({"F.Cu"}, [(0, 0), (1, 0)], 0.1)], "TAMPER": [Shape({"F.Cu"}, [(1, 0), (2, 0)], 0.025)]}
        kq = trang_thai(electrical.check_copper(h, {"+5V": {0.05: 1.0}}))
        self.assertEqual(kq, {"KN-CHAP-DONG": "FAIL", "KN-DAY-MANH": "WARN"})


class TraceHeatTests(unittest.TestCase):
    def test_heat(self):
        self.assertAlmostEqual(electrical.trace_rise(2.0, 0.78, 0.035), 10, delta=0.5)  # IPC-2221, tính tay
        du = {n: {1.0: 5.0} for n in DM["trace_currents"]["amps"]}
        xet = lambda r: trang_thai(electrical.check_trace_heat(DM, r))["KN-DAY-NHIET"]
        self.assertEqual(xet(du), "PASS")
        self.assertEqual(xet({**du, "+5V": {1.0: 5.0, 0.2: 3.0}}), "FAIL")
        self.assertEqual(xet({n: t for n, t in du.items() if n != "SW"}), "FAIL")


class JlcTests(unittest.TestCase):
    """Board giả 20 × 20 mm: một dây, một via net A, một chân mạ net B, một lỗ vít."""
    def status(self, rong=0.2, y_b=2, via=(0.3, 0.6), chan=(1.0, 1.6), x_via2=12, x_vit=16, mep=20, mask=3.0, net_in=0.15, y_in=8, day=1.6):
        pad = lambda id, x, y, c="": f'<Pad><Location x="{x}" y="{y}"/><StandardPrimitiveRef id="{id}"/>{c}</Pad>'
        pin = lambda p: f'<PinRef componentRef="J1" pin="{p}"/>'
        lop = lambda l: (f'<LayerFeature layerRef="{l}"><Set net="A">{pad("V", 5, 5)}{pad("V", x_via2, 5)}'
                         + (f'<Line startX="2" startY="2" endX="8" endY="2"><LineDesc lineWidth="{rong}"/></Line>' if l == "F.Cu" else "")
                         + f'</Set><Set net="B">{pad("P", 5, 12, pin(1))}'
                         + (f'<Line startX="10" startY="{y_b}" endX="14" endY="{y_b}"><LineDesc lineWidth="0.2"/></Line>' if l == "F.Cu" else "") + "</Set></LayerFeature>")
        lo = lambda x, y, d, k: f'<Hole x="{x}" y="{y}" diameter="{d}" platingStatus="{k}"/>'
        xml = (f'<r><EntryStandard id="V"><Circle diameter="{via[1]}"/></EntryStandard><EntryStandard id="P"><Circle diameter="{chan[1]}"/></EntryStandard>'
               f'<Profile><Polygon><PolyBegin x="0" y="0"/><PolyStepSegment x="{mep}" y="0"/><PolyStepSegment x="{mep}" y="20"/><PolyStepSegment x="0" y="20"/></Polygon></Profile>'
               f'{lop("F.Cu")}{lop("B.Cu")}<LayerFeature layerRef="F.Cu_B.Cu"><Set net="A">{lo(5, 5, via[0], "VIA")}{lo(x_via2, 5, via[0], "VIA")}</Set>'
               f'<Set net="B">{lo(5, 12, chan[0], "PLATED")}</Set><Set>{lo(x_vit, 16, 3.2, "NONPLATED")}</Set></LayerFeature>'
               f'<LayerFeature layerRef="F.Mask"><Set>{pad("P", 5, 12, pin(1))}{pad("P", 5 + mask, 12, pin(2))}</Set></LayerFeature></r>')
        job = {"GeneralSpecs": {"Size": {"X": 20, "Y": 20}, "LayerNumber": 2, "BoardThickness": day}, "MaterialStackup": [{"Type": "Copper", "Thickness": 0.035}] * 2}
        silk = jlcpcb.read_silk(f"%ADD10C,{net_in}*%\nD10*\nX2000000Y{int(y_in * 1e6)}D02*\nX8000000Y{int(y_in * 1e6)}D01*")
        return {k for k, v in trang_thai(jlcpcb.check(ET.fromstring(xml), job, {"F": silk, "B": silk}, DM["jlcpcb"])).items() if v != "PASS"}

    def test_each_rule(self):
        self.assertEqual(self.status(), set())
        for ma, doi in (("JLC-DAY", {"rong": 0.09}), ("JLC-LO", {"chan": (6.5, 7.5)}), ("JLC-VANH", {"chan": (1.0, 1.3)}), ("JLC-VANH", {"via": (0.3, 0.38)}), ("JLC-LO-LO", {"x_via2": 5.45}),
                        ("JLC-LO-DONG", {"y_b": 4.7}), ("JLC-MEP", {"mep": 14.2, "x_vit": 9}), ("JLC-BO", {"day": 1.2}), ("JLC-GIA", {"via": (0.2, 0.4)}),
                        ("JLC-MASK", {"mask": 1.65}), ("JLC-IN", {"net_in": 0.12}), ("JLC-IN", {"y_in": 11}), ("JLC-KHE", {"y_b": 4.5})):
            with self.subTest(ma, **doi):
                self.assertIn(ma, self.status(**doi))


class RatingTests(unittest.TestCase):
    def one(self, mpn=None, **doi):
        d = {**next(x for x in DM["ratings"] if x["ref"] == "FB1"), **doi}
        return electrical.check_ratings({"ratings": [d]}, {**MPN, **(mpn or {})})[0]["status"]

    def test_status(self):
        self.assertEqual(self.one(), "PASS")
        self.assertEqual(self.one(limit=0.8), "FAIL")
        self.assertEqual(self.one(source=None), "NOT_VERIFIED")
        self.assertEqual(self.one(mpn={"FB1": "GZ2012D101TF"}), "NOT_VERIFIED")
        self.assertEqual(self.one(unit="mA"), "ERROR")
        self.assertEqual(self.one(limit=800), "ERROR")
        self.assertEqual(self.one(limit=float("nan")), "ERROR")


class ReportTests(unittest.TestCase):
    def job(self, muc, rc=0, ten="electrical"):
        return {"job": ten, "rc": rc, "out": muc if isinstance(muc, str) else json.dumps(muc), "err": "", "lenh": "x"}

    def full(self):
        return [{"id": i, "status": "PASS", "reason": "x"} for i in run.CO_JSON["electrical"] | {d["id"] for d in DM["ratings"]}]

    def code(self, j, profile="pr"):
        return run.exit_code(run.collect([j], DM), profile)

    def test_collect(self):
        self.assertEqual(self.code(self.job(self.full())), 0)
        self.assertEqual(self.code(self.job(self.full()[1:])), 2)
        self.assertEqual(self.code(self.job(self.full() + self.full()[:1])), 2)
        self.assertEqual(self.code(self.job("")), 2)
        self.assertEqual(self.code(self.job(self.full(), rc=1)), 2)
        self.assertEqual(self.code({**self.job("", rc=1, ten="devkit")}), 1)
        self.assertEqual(self.code({**self.job("", rc=-1, ten="devkit")}), 2)
        self.assertEqual(run.exit_code([], "pr"), 2)
        loi = run.collect([{**self.job("LỖI      NG-02 file cũ\nP4: 15/15 đạt", rc=1, ten="devkit")}], DM)
        self.assertEqual(loi[0]["reason"], "NG-02 file cũ")

    def test_known_expires_with_part(self):
        goc = [{"id": "MP-TAI-NHAY", "status": "FAIL", "reason": "x"}]
        for mpn, pr in ((MPN, 0), ({**MPN, "U8": "KHAC"}, 1)):
            m = copy.deepcopy(goc)
            run.mark_known(m, DM, mpn)
            self.assertEqual((run.exit_code(m, "pr"), run.exit_code(m, "release")), (pr, 1))

    def test_not_verified_blocks_release_only(self):
        m = [{"id": "x", "status": "NOT_VERIFIED", "reason": "x"}]
        self.assertEqual((run.exit_code(m, "pr"), run.exit_code(m, "release")), (0, 1))


class HashTests(unittest.TestCase):
    def test_kicad_history_skipped(self):
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d)
            for f in ("devkit/.history/x", "devkit/a.txt", "fab/devkit/.history/y"):
                (d / f).parent.mkdir(parents=True, exist_ok=True)
                (d / f).touch()
            self.assertEqual(set(check_devkit.source_files(d)), {"devkit/a.txt", "fab/devkit/.history/y"})


class PowerTests(unittest.TestCase):
    def test_j4_loop(self):
        import simulate
        self.assertAlmostEqual(simulate.J4_LOOP_OHM, 0.106)
        self.assertAlmostEqual(simulate.SOURCE_OHM, 0.206)
        import power_scenarios as p
        with mock.patch.object(p, "run_spice", side_effect=RuntimeError("probe")) as spice:
            with self.assertRaisesRegex(RuntimeError, "probe"):
                p.simulate_power([(0, 12)], [(0, 1.0)], 12e-3)
        line = next(s for s in spice.call_args.args[0].splitlines() if s.startswith("Rs s in "))
        self.assertAlmostEqual(float(line.split()[-1]), 0.206)

    def test_j4_limits(self):
        import power_scenarios as p
        r = dict(t=[0, 0.005], nguon=[9, 15], vao=[0.7, 0.7], kit=[4.5, 4.5], v5=[4.7, 4.7])
        self.assertTrue(p.cable_ok(r))
        for values in (dict(nguon=[8.8, 12]), dict(nguon=[12, 16]), dict(vao=[0.7, 0.95]),
                       dict(vao=[0.9, 0.9]), dict(kit=[4.49, 4.5]), dict(v5=[4.69, 5])):
            self.assertFalse(p.cable_ok({**r, **values}), values)

    def test_longest_over(self):
        import power_scenarios as p
        self.assertEqual(p.longest_over([1, 2, 3, 4, 5, 6], [0, 2, 2, 0, 2, 0], 1), 1)
        self.assertEqual(p.longest_over([0, 2, 5], [2, 2, 2], 1), 5)

    def test_simulation_error_is_not_pass(self):
        import power_scenarios as p
        for sai in (mock.Mock(side_effect=RuntimeError("no convergence")), mock.Mock(return_value={k: [float("nan")] for k in ("time", "i(vm)", "v(o)", "v(kit)", "v(in)")})):
            with mock.patch.object(p, "run_spice", sai):
                self.assertEqual([m["status"] for m in p.run()[0]], ["ERROR"])


if __name__ == "__main__":
    unittest.main()
