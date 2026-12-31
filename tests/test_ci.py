"""Cấy lỗi vào phép kiểm điện, mô phỏng nguồn và bộ gộp kết quả. Chạy: python3 tests/test_ci.py"""
import copy, json, pathlib, sys, tempfile, unittest
from unittest import mock

GOC = pathlib.Path(__file__).resolve().parent.parent
sys.path[:0] = [str(GOC / "tests"), str(GOC / "ci")]
import check_devkit, copper, electrical, run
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

    def test_known_expires_with_part(self):
        goc = [{"id": "MP-TAI-NHAY", "status": "FAIL", "reason": "x"}]
        for mpn, pr in ((MPN, 0), ({**MPN, "D3": "KHAC"}, 1)):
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
