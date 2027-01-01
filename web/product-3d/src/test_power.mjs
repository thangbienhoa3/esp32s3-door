// Chạy: node test_power.mjs
import assert from "node:assert/strict";
import { calculatePower, stageCurrents } from "./power-model.js";
const t = (x = {}) => calculatePower({ cam: true, v: 12, ac: false, a: 2, day: "dung", cauChi: true, usb: false, chap: "", ...x });
const muc = (x, m, hong = []) => { const r = t(x); assert.equal(r.muc, m, JSON.stringify(x) + " " + r.ten); assert.deepEqual(r.hong, hong, JSON.stringify(x)); return r; };
muc({}, "tot"); muc({ usb: true }, "tot"); muc({ a: 3 }, "tot"); muc({ a: 1 }, "tot"); muc({ v: 9 }, "tot");
muc({ a: 0.5 }, "canh"); muc({ cauChi: false }, "canh"); muc({ v: 5 }, "canh"); muc({ v: 15 }, "canh"); muc({ day: "nguoc" }, "canh");
muc({ v: 19 }, "hong", ["D4"]); muc({ v: 24 }, "hong", ["D4"]); muc({ ac: true }, "hong", ["D4"]);
muc({ v: 19, day: "nguoc" }, "hong", ["D4"]);   // D4 hai chiều nên quá áp ngược cực cũng hỏng
muc({ day: "nham" }, "canh"); muc({ day: "nham", v: 15 }, "hong", ["D5"]); muc({ day: "nham", ac: true }, "hong", ["D5"]);
muc({ chap: "truoc" }, "canh"); muc({ chap: "truoc", cauChi: false }, "hong", ["J4"]); muc({ chap: "sau", cauChi: false }, "canh");
muc({ tai: "nang" }, "canh"); assert(t({ tai: "nang" }).chay); assert.equal(t({ tai: "nang", v: 9 }).chay, false);   // 9 V tải nặng vượt mức U7
const I = stageCurrents("duTinh", 12); assert(Math.abs(I.v5 - 1.1) < 1e-9 && Math.abs(I.v33 - 0.3) < 1e-9 && Math.abs(I.vao - 0.519) < 0.001); assert(Math.abs(stageCurrents("nang", 12).vao - 0.944) < 0.001);
assert.equal(t({ day: "nguoc" }).ap.J4, -12); assert.equal(t({ day: "nguoc" }).ap.V5, 0); assert.equal(t().ap.V5, 5.1); assert(Math.abs(t().ap.KIT - 5) < 1e-9);
muc({ cam: false }, "tat"); muc({ cam: false, usb: true }, "canh");
for (const v of [5, 9, 12, 15, 19, 24]) for (const ac of [false, true]) for (const a of [0.5, 1, 2, 3]) for (const day of ["dung", "nguoc", "nham"]) for (const cauChi of [true, false]) for (const usb of [true, false]) for (const chap of ["", "truoc", "sau"]) for (const tai of ["duTinh", "nang"]) {
  const r = t({ v, ac, a, day, cauChi, usb, chap, tai });
  if (r.muc === "tot") assert(!ac && v >= 9 && v <= 12 && day === "dung" && cauChi && !chap, "báo an toàn sai");
  if (r.muc === "hong" || day !== "dung") assert.equal(r.chay, false);
}
console.log("đạt");
