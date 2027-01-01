// Chạy: node test_wires.mjs <board-data.json>. Kiểm chiều đếm sợi của cáp dẹt và mọi sợi đều có chú thích.
import assert from "node:assert"; import { readFileSync } from "node:fs"; import { wireNote } from "./wires.js";
const D = JSON.parse(readFileSync(process.argv[2])), g = (j, n, i) => wireNote(D, `ngoai.cap/${j}`, (i + 0.5) / n);
for (const [j, n] of [["J3", 14], ["J10", 26], ["J12", 26]]) for (let i = 0; i < n; i++) {
  const so = j === "J3" ? n - i : i + 1, net = D.lk[j].chan[so], t = g(j, n, i);
  assert.equal(t[1], `${j} chân ${so} trên mạch in`); assert(t[0].endsWith(net ? net.replace(/_R$/, "") : "để trống")); assert(!net || t[3] !== net + ".", `${net} chưa có lời`);
}
const x = (j) => Object.fromEntries(Object.values(D.dong).flatMap((d) => d.pad).filter((p) => p[0] === j).map((p) => [p[1], p[3]]));   // thứ tự chân theo x trên mạch thật
assert(x("J3")[1] > x("J3")[14]); for (const j of ["J10", "J12"]) assert(x(j)[1] < x(j)[25]);
assert.match(g("J10", 26, 6)[2], /P1 chân 7 của kit \(GPIO23\)/); assert.equal(wireNote(D, "khong-co"), null);
console.log("wires: đạt");
