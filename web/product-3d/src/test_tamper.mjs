// Chạy: node test_tamper.mjs. Số vôn phải khớp docs/ky-thuat/pinmap.md.
import assert from "node:assert/strict";
import { mach, classifyVoltage } from "./tamper.js";
const R = { r3: 560, r6: 300, r7: 200 };
for (const [i6, i7, v, p] of [[1, 1, 0.58, 0], [0, 1, 0.87, 1], [1, 0, 1.15, 2], [0, 0, 3.3, 3]]) { const m = mach(R, i6, i7); assert(Math.abs(m.v - v) < 0.006, `${i6}${i7}: ${m.v}`); assert.equal(classifyVoltage(m.v), p); }
console.log("đạt");
