// Hộp ngoài cửa theo bản phác 30/12/2026 (docs/specs/2026-12-30-ghep-noi-hop-p4.html): kit trên, PCB dưới, màn và camera trên nắp.
// Kit là mô hình STEP của Waveshare, PCB là mô hình KiCad; vỏ, màn, camera, công tắc vẽ theo kích thước hãng.
import * as THREE from "three";
import { taoVe, chat, gop, vaiAnh, dai, KIM, VANG, DEN, IC, TRANG, NHUADEN } from "./khoi3d.js";
import { taoMan } from "./manhinh.js";

export const W = 78.4, L = 188.2, H = 41.8, KX = 17.8, KY = 4.5, PX = 109.8, PY = 7.8, PZ = 7.2;
const TACH = { ga: 0, de: 34, mach: 112, kit: 112, man: 205, cam: 232, nap: 268 };   // khoảng dời từng lớp khi tách rời
// Hành trình cần gạt: Omron D2F tr. 4 (FP tối đa 10, OP 6,8, chênh lệch nhấn nhả tối đa 0,5 mm)
const FP = 10, OP = 6.8, MD = 0.5, NHAN = 6.3, DAI_MAN = 73;   // cáp màn 80 mm trừ hai đầu cắm

export function taoHopNgoai({ board, kitGlb }) {
  const goc = new THREE.Group(), may = new THREE.Group(); goc.userData.phan = may.userData.phan = "ngoai"; goc.add(may);
  const v = taoVe(may, W, L), { V, nhom, khoi, bo, tru, chuNhat, lo, tam, ong, nhan, ic, smd, coc } = v;
  const NHUA = chat(0x3a3d42, 0.72), IN3D = chat(0x55585d, 0.75), st = { mo: 0, tach: 0, ho: 0, k6: true, k7: true, cat6: false, cat7: false };

  // ---- Tấm gá và đế ----
  const ga = nhom("ngoai.vo", goc), gv = chat(0xaab0b7, 0.6);
  { const p = chuNhat(3, 3, W - 3, L - 3, 6); p.holes.push(chuNhat(43, 148, 64, 164, 3)); for (const x of [13, 65.4]) for (const y of [30, 140]) lo(p, x, y, 2.2); tam(ga, p, -4, 0, gv, 0.4);
    for (const x of [20, 58.4]) { khoi(ga, x - 5, 4, 0, x + 5, 6, 3.5, gv); khoi(ga, x - 5, 4, 2.2, x + 5, 9, 3.5, gv); }
    for (const x of [13, 65.4]) for (const y of [30, 140]) { tru(ga, x, y, -0.6, 0.9, 7.4, KIM); khoi(ga, x - 2.3, y - 0.45, 0.9, x + 2.3, y + 0.45, 0.93, DEN); khoi(ga, x - 0.45, y - 2.3, 0.9, x + 0.45, y + 2.3, 0.93, DEN); } }
  const de = nhom("ngoai.vo");
  { const s = lo(chuNhat(0, 0, W, L, 8), 53.5, 156, 4.75); s.holes.push(chuNhat(40, 169.2, 52, 175.8, 1)); for (const x of [20, 58.4]) s.holes.push(chuNhat(x - 6, 3.4, x + 6, 10, 0.8)); tam(de, s, 0, 2.2, NHUA, 0.6);
    const t = chuNhat(0, 0, W, L, 8); t.holes.push(chuNhat(2.2, 2.2, W - 2.2, L - 2.2, 6)); tam(de, t, 2.2, H, NHUA);
    for (const y0 of [18, 74, 128]) for (let i = 0; i < 5; i++) for (const s2 of [0, 1]) khoi(de, s2 ? W - 0.25 : -0.05, y0 + i * 5, 13, s2 ? W + 0.05 : 0.25, y0 + i * 5 + 2, 27, DEN);   // khe gió
    for (const x of [2.45, 47.55]) for (const y of [2.45, 47.55]) tru(de, KX + x, KY + y, 2.2, 6.2, 5.6, IN3D);
    for (const [x, y] of [[122.5, 109.5], [173.5, 93], [175, 141]]) tru(de, x - PX, y - PY, 2.2, PZ, 6.6, IN3D);
    for (const [x, y] of [[8, 60], [70.4, 60], [8, 181], [70.4, 181]]) { tru(de, x, y, 2.2, H - 0.4, 6, IN3D); tru(de, x, y, H - 0.5, H - 0.3, 3.6, VANG); }   // trụ bắt nắp có đai ốc cấy
    khoi(de, 47.5, 158.2, 2.2, 59.5, 162.8, 17, IN3D); for (const x of [11.6, 72]) khoi(de, x, 54.7, 2.2, x + 2.8, 57, 31, IN3D); bo(de, 11.6, 54.7, 31, 74.8, 57, 33.4, 0.6, IN3D); }

  // ---- Kit và PCB ----
  const kit = nhom("ngoai.kit"), pcb = nhom("ngoai.mach"); board.g.position.set(-PX - W / 2, L / 2 + PY, PZ - 20); pcb.add(board.g);
  kitGlb.scale.multiplyScalar(1000); kitGlb.rotation.z = Math.PI / 2; kitGlb.position.set(KX + 50 - W / 2, L / 2 - KY - 50, 7.8 - 20); kitGlb.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); kitGlb.userData.giu = true; kit.add(kitGlb);
  for (const [x, y] of [[122.5, 109.5], [173.5, 93], [175, 141]]) { tru(pcb, x - PX, y - PY, 8.8, 10.4, 5.6, KIM); tru(pcb, x - PX, y - PY, 10.4, 10.42, 2.6, DEN, 6); }
  for (const x of [2.45, 47.55]) for (const y of [2.45, 47.55]) { tru(kit, KX + x, KY + y, 7.8, 9.2, 4.4, KIM); tru(kit, KX + x, KY + y, 9.2, 9.22, 2, DEN, 6); }
  for (const [y0, y1, d] of [[KY - 0.4, KY + 6.4, 0], [KY + 43.6, KY + 50.4, 1]]) { const a = KX + 2.6, b = KX + 41.4; khoi(kit, a - 1.6, y0, 9.4, a, y1, 16, IN3D); khoi(kit, b, y0, 9.4, b + 1.6, y1, 16, IN3D); khoi(kit, a, d ? y1 - 1 : y0, 9.4, b, d ? y1 : y0 + 1, 16, IN3D); }   // khung chống cắm ngược

  // ---- Nắp: vỏ, màn, camera, quay quanh mép trên ----
  const khop = new THREE.Group(); khop.position.copy(V(W / 2, 0, H)); may.add(khop); const lui = khop.position.clone().negate();
  const lop = (phan) => { const g = nhom(phan, khop), h = nhom(null, g); h.position.copy(lui); return [g, h]; };
  const [nap, napV] = lop("ngoai.vo"), [man, manV] = lop("ngoai.man"), [cam, camV] = lop("ngoai.cam");
  { const s = lo(chuNhat(0, 0, W, L, 8), W / 2, 30, 4.6); s.holes.push(chuNhat(14.4, 90.6, 64, 164.7, 1)); tam(napV, s, H, H + 2.4, NHUA, 1);
    const g = chuNhat(3, 3, W - 3, L - 3, 6); g.holes.push(chuNhat(5, 5, W - 5, L - 5, 5)); tam(napV, g, H - 2.4, H, IN3D);
    for (const [x, y] of [[14.45, 84], [63.95, 84], [14.45, 176], [63.95, 176]]) tru(napV, x, y, 37.3, H, 5, IN3D);
    khoi(napV, 25.2, 179.8, 26, 31.2, 184.4, H, IN3D);   // chốt đè công tắc J7
    for (const [x, y] of [[29.2, 20.5], [49.2, 20.5], [29.2, 39.5], [49.2, 39.5]]) tru(napV, x, y, 37.2, H, 4, IN3D); }
  { khoi(manV, 11.45, 81, 35.7, 66.95, 179, 37.3, chat(0x15407a, 0.55)); bo(manV, 12, 87.5, 37.3, 66.4, 172.5, H - 0.2, 0.4, chat(0x08090b, 0.12, 0.1));
    for (const [x, y] of [[14.45, 84], [63.95, 84], [14.45, 176], [63.95, 176]]) tru(manV, x, y, 34.4, 35.7, 5.4, KIM);
    // mặt sau màn: cổng cáp, khe thẻ, hàng lỗ, linh kiện
    const m = nhom(null, manV); khoi(m, 33.2, 87, 33.6, 45.2, 92.4, 35.7, TRANG); khoi(m, 33.2, 86.2, 33.8, 45.2, 87.2, 35.2, DEN); bo(m, 20, 150, 33.9, 35, 165, 35.7, 0.3, KIM);
    for (let i = 0; i < 14; i++) tru(m, 22.7 + i * 2.54, 82.6, 35.5, 35.72, 1.7, VANG, 12); khoi(m, 47, 118, 34.2, 53, 124, 35.7, IC); khoi(m, 28, 104, 34.4, 32, 107, 35.7, IC);
    for (let i = 0; i < 9; i++) khoi(m, 22 + (i % 3) * 7, 122 + Math.floor(i / 3) * 5, 35, 24 + (i % 3) * 7, 123.2 + Math.floor(i / 3) * 5, 35.7, i % 2 ? chat(0xb98a4a, 0.6) : IC); }
  const MH = taoMan({ rong: 49.6, cao: 74.1 }); MH.h.userData.giu = true; MH.h.position.copy(V(39.2, 127.65, H - 0.14)); manV.add(MH.h);
  { bo(camV, 26.7, 18, 36, 51.7, 42, 37.2, 0.3, chat(0x14603f, 0.5)); khoi(camV, 28.7, 38.2, 33.4, 49.7, 42.4, 36, DEN); khoi(camV, 28.7, 41.6, 33.6, 49.7, 42.9, 35.4, TRANG);
    for (const x of [28.7, 49.7]) for (const y of [20, 32.5]) tru(camV, x, y, 34.8, 36, 3.6, KIM);
    bo(camV, 34.7, 25.5, 37.2, 43.7, 34.5, 39.4, 0.3, DEN); tru(camV, 39.2, 30, 39.4, 43.1, 7.6, NHUADEN, 40); tru(camV, 39.2, 30, 43.1, 43.2, 5.4, chat(0x0b0d18, 0.05, 0.4), 40); tru(camV, 39.2, 30, 43.2, 43.25, 2.4, chat(0x2b3a78, 0.05, 0.5), 32);
    for (const [x, y] of [[30, 26], [30, 28.4], [47.5, 26], [47.5, 29], [33, 21], [36, 21]]) smd(camV, x, y, 37.2); ic(camV, 45, 22, 3, 3, 37.2, 0.9, 0); }

  // ---- Công tắc tamper D2F-01L ----
  const ct = nhom("ngoai.tamper"), mDo = chat(0x1f7a4d, 0.5), mNha = chat(0xc22f22, 0.5);
  function congTac(x, y, z, lat) {   // gốc ở tâm lỗ bắt vít, cần gạt hướng +z
    const c = nhom(null, ct); c.userData.giu = true; const h = (x0, y0, z0, x1, y1, z1, m, cha = c) => v.them(cha, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); c.position.copy(V(x, y, z)); if (lat) c.rotation.x = Math.PI; else c.rotation.z = -Math.PI / 2;
    h(-6.4, -2.9, -1.6, 6.4, 2.9, 4.9, NHUADEN); const vong = h(-6.45, -2.95, 2.6, 6.45, 2.95, 3.4, mDo); for (const i of [-1, 0, 1]) h(i * 5.08 - 0.5, -0.15, -5, i * 5.08 + 0.5, 0.15, -1.6, KIM);
    const nut = h(0.6, -0.8, 4.9, 2.2, 0.8, 5.6, chat(0xb8482f, 0.5)), can = nhom(null, c); can.position.set(-5.4, 0, 5.1); h(0, -1.6, -0.15, 10.8, 1.6, 0.15, KIM, can);
    return (cao, dong) => { can.rotation.y = -Math.asin(Math.min(0.6, (cao - 5.1) / 10.8)); nut.position.z = 4.95 + Math.min(0.55, (cao - 5.4) * 0.3); vong.material = dong ? mDo : mNha; };
  }
  const c6 = congTac(46, 172.5, NHAN, true), c7 = congTac(28.2, 176.8, 26 - NHAN, false); khoi(ct, 24, 169, 2.2, 32.4, 184.4, 17.8, IN3D);

  // ---- Cáp: mỗi điểm bám theo hai đầu nên nắp mở hay tách lớp thì cáp đi theo ----
  const X1 = new THREE.Vector3(1, 0, 0), HINGE = khop.position.clone();
  function noi(than, p) {   // p theo toạ độ hộp đóng kín -> chỗ của nó khi thân "than" đã dời
    const q = p.clone(), t = TACH[than] ? TACH[than] * st.tach : 0; if (than === "tuong") { q.z -= st.ho; return q; } q.z += t;
    if (than === "nap" || than === "man" || than === "cam") q.sub(HINGE).applyAxisAngle(X1, -st.mo).add(HINGE); return q;
  }
  const caps = [];
  function vaiCap(soi, nen, soc) { const t = vaiAnh(64, 1, (c) => { c.fillStyle = nen; c.fillRect(0, 0, 64, 1); for (let i = 0; i < soi; i++) { c.fillStyle = i === 0 && soc ? "#c0261c" : "#00000038"; c.fillRect(i * 64 / soi + (soc ? 0 : 0.7), 0, soc ? (i ? 0.45 : 64 / soi) : 64 / soi * 0.45, 1); } }, 8); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }); }
  /** Dải cáp dẹt. ps: điểm, w: trọng số 0 = theo thân a, 1 = theo thân b. */
  function capDet(phan, a, b, ps, w, rong, mat, ngang = [1, 0, 0]) {
    const N = 64, g = new THREE.BufferGeometry(), idx = [], uv = []; for (let i = 0; i < N; i++) { uv.push(0, i / N, 1, i / N); if (i < N - 1) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const h = v.them(nhom(phan), g, mat); h.userData.giu = true; h.frustumCulled = false; const u0 = new THREE.Vector3(...ngang); let cong;
    caps.push(() => {
      const theo = (p, k) => noi(a, p).lerp(noi(b, p), k); cong = dai(ps.map((p, i) => theo(V(...p), w[i]))); const pos = g.attributes.position, qs = cong.getSpacedPoints(N - 1), quay = b === "cam" || b === "man" ? st.mo : 0;
      qs.forEach((q, i) => { const u = u0.clone().applyAxisAngle(X1, -quay * w[Math.min(w.length - 1, Math.round(i / N * w.length))]).multiplyScalar(rong / 2); pos.setXYZ(2 * i, q.x - u.x, q.y - u.y, q.z - u.z); pos.setXYZ(2 * i + 1, q.x + u.x, q.y + u.y, q.z + u.z); }); pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    });
    return { cong: () => cong };
  }
  function day(phan, a, b, ps, w, r, mau, an = () => false) {
    const g = nhom(phan); g.userData.giu = true; let h; const o = {};
    caps.push(() => { h?.geometry.dispose(); h?.removeFromParent(); o.cong = dai(ps.map((p, i) => noi(a, V(...p)).lerp(noi(b, V(...p)), w[i]))); const c = an() ? Object.assign(new THREE.Curve(), { getPoint: (t) => o.cong.getPoint(t * 0.5) }) : o.cong; h = v.them(g, new THREE.TubeGeometry(c, 70, r, 9), mau); });
    return o;
  }
  const idc = (cha, x, y, z0, z1, id) => { bo(cha, x - 19, y - 3.05, z0, x + 19, y + 3.05, z1 - 2.2, 0.4, NHUADEN); bo(cha, x - 18.6, y - 2.6, z1 - 1.5, x + 18.6, y + 2.6, z1, 0.5, NHUADEN); nhan(cha, id, x, y, z1 + 0.05, 9, 4.4, "#f2c230", "#111"); };
  const B26 = vaiCap(26, "#9da1a6", true), P1 = nhom("ngoai.cap", kit), P1b = nhom("ngoai.cap", pcb);
  idc(P1, 39.8, KY + 47.2, 10.6, 18.4, "P1"); idc(P1, 39.8, KY + 2.8, 10.6, 18.4, "P2"); idc(P1b, 39.8, 62.8, 13, 22.6, "P1"); idc(P1b, 35.45, 77.8, 13, 22.6, "P2");
  const w2 = (n, g = 0.5) => Array.from({ length: n }, (_, i) => +(i / (n - 1) > g));
  capDet("ngoai.cap", "kit", "mach", [[39.8, 53.5, 16.6], [39.8, 55.3, 22], [39.8, 57.4, 27.6], [39.8, 59.6, 26], [39.8, 60.2, 21.2]], w2(5), 33, B26);
  capDet("ngoai.cap", "kit", "mach", [[39.8, 9.6, 16.6], [39.8, 13, 21.8], [39.7, 20, 24], [39.2, 42, 24.8], [38, 55, 30], [37, 65, 28.8], [36, 72.5, 25], [35.5, 75, 21.2]], w2(8), 33, B26);
  const chuS = (k) => [[87.8, 34.6], [84.6, 34.2], [82.8, 31.4], [85.5, 28.6], [96, 27.4], [105 + k, 26], [108 + k, 22.5], [105 + k, 19.5], [107 - k, 15.5], [112, 11.4], [119, 10], [125.6, 9.8]].map((p) => [39.2, ...p]);
  let k0 = -6, k1 = 14; for (let i = 0; i < 24; i++) { const k = (k0 + k1) / 2; dai(chuS(k).map((p) => V(...p))).getLength() < DAI_MAN ? (k0 = k) : (k1 = k); }
  capDet("ngoai.man", "mach", "man", chuS(k0).reverse(), [0, 0, 0, 0, 0.12, 0.3, 0.5, 0.7, 0.88, 1, 1, 1], 7.5, vaiCap(14, "#eef0ec"));
  const FFC = vaiCap(15, "#e9ebe6"), g15 = nhom("ngoai.cam", kit);
  { const h = khoi(g15, 21.2, 37.75, 11, 37.2, 38.05, 14, FFC), t = new THREE.BufferGeometry().setFromPoints([V(21.2, 37.9, 14), V(37.2, 37.9, 14), V(21.2, 21.9, 14)]); t.computeVertexNormals(); const m = v.them(g15, t, chat(0xe9ebe6, 0.6, 0, { side: 2 })); h.castShadow = m.castShadow = false; }
  capDet("ngoai.cam", "kit", "cam", [[21.2, 29.9, 14], [12, 29.9, 14.4], [6.5, 29.9, 19], [9, 29.9, 26.5], [20, 29.9, 28.6], [56, 29.9, 29], [60, 29.9, 30.6], [56, 29.9, 32], [26, 29.9, 32.2], [22.6, 29.9, 33.6], [28.7, 33, 34.6]], [0, 0, 0, 0.1, 0.5, 1, 1, 1, 1, 1, 1], 16, FFC, [0, 1, 0]);
  // J6, J7: hai sợi mềm về hai công tắc
  const DAYTM = {}; for (const [id, y, lan, cuoi, mau] of [["J7", 91.2, 71.2, [[60, 167.5, 15], [42, 167, 15], [30, 168, 14], [28.2, 170.6, 14.6]], 0xe8e4d8], ["J6", 100, 73.2, [[66, 171, 9], [58, 172, 11], [51, 172.4, 11.4]], 0xe0b83a]]) {
    DAYTM[id] = [-1, 1].map((s) => day("ngoai.tamper", "mach", "de", [[59.2, y + s, 16], [61.5, y + s, 18.5], [66, y + s, 17], [lan + s * 0.3, y + 6 + s, 14], [lan + s * 0.5, 130, 13], [lan + s * 0.5, 158, 13], ...cuoi.map((p) => [p[0], p[1] + s, p[2]])], [0, 0, 0.1, 0.4, 0.8, 1, ...cuoi.map(() => 1)], 0.62, chat(s < 0 ? 0x24272b : mau, 0.6), () => st[id === "J6" ? "cat6" : "cat7"]));
    const p = nhom("ngoai.tamper", pcb); bo(p, 57, y - 2.8, 12, 61.4, y + 2.8, 16.8, 0.3, TRANG); nhan(p, id, 49.5, y, 9.2, 5, 3.4, "#f2c230"); }
  // J4: phích, bốn lõi, siết vào cột, ra lưng hộp
  const M4 = [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec].map((c) => chat(c, 0.55)), pX = (i) => 53.5 + (i - 1.5) * 3.81, p4 = nhom("ngoai.day", pcb); coc(p4, 45.6, 137.8, 61.4, 148.2, 9.6, 8.6, 4);
  const LOI = M4.map((m, i) => day("ngoai.day", "mach", "tuong", [[pX(i), 148.2, 13], [53.5 + (i - 1.5) * 2, 152, 13], [53.5 + (i - 1.5) * 1.4, 155.2, 9], [53.5 + (i - 1.5) * 1.3, 156, 0], [53.5 + (i - 1.5) * 1.3, 156, -12], [pX(i), 156, -20]], [0, 0, 0.35, 0.8, 1, 1], 0.8, m));
  const giu = nhom("ngoai.day", de); khoi(giu, 48, 157.8, 13.4, 59, 158.4, 14.8, TRANG); const duoi = nhom("ngoai.day", ga); bo(duoi, 45.4, 151, -31, 61.6, 161, -20, 0.5, chat(0x2f9b48, 0.5));
  // Đường tín hiệu, dòng điện bên trong hộp, để cho hạt chạy
  function dat() {
    may.position.z = st.ho; for (const [g, k] of [[ga, "ga"], [de, "de"], [ct, "de"], [pcb, "mach"], [kit, "kit"], [nap, "nap"], [man, "man"], [cam, "cam"]]) g.position.z = TACH[k] * st.tach;
    khop.rotation.x = -st.mo; for (const f of caps) f(); capTamper();
  }
  /** Độ cao cần gạt tính từ khoảng hở thật; nhả muộn hơn nhấn như công tắc thật. */
  function capTamper() {
    const h6 = Math.min(FP, NHAN + st.ho + TACH.de * st.tach), h7 = Math.min(FP, NHAN + 182 * Math.sin(st.mo) + (TACH.nap - TACH.de) * st.tach);
    st.k6 = h6 < (st.k6 ? OP + MD : OP); st.k7 = h7 < (st.k7 ? OP + MD : OP); c6(h6, st.k6); c7(h7, st.k7);
  }
  // Góc mở lớn nhất khi cáp màn 80 mm vẫn còn đủ dài (đường thẳng nối hai đầu cắm)
  gop(may); let gocMax = 0; for (const a = V(39.2, 125.6, 9.8); gocMax < 1.2; gocMax += 0.01) if (V(39.2, 87.8, 34.6).sub(HINGE).applyAxisAngle(X1, -gocMax).add(HINGE).distanceTo(a) > DAI_MAN * 0.93) break;
  return { goc, may, st, dat, MH, V, gocMax, ga, de, pcb, kit, nap, man, cam, ct, khop, DAYTM, LOI, TACH };
}
