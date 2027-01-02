// Hộp ngoài cửa. Vỏ, vị trí vít, đường cáp lấy từ enclosure/enclosure.py qua build_enclosure.py, nên sửa hộp thì chỉ cần chạy lại build.sh.
// Màn MSP4031 (docs/datasheets/man-hinh/MSP4031_size.pdf): bo 60,88 × 108, mép trên bo ở y = 69,5.
// Kit là mô hình STEP của Waveshare, PCB là mô hình KiCad; màn, camera, công tắc vẽ theo kích thước hãng.
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import VO from "enclosure";
import { createShapeKit, chat, gop, vaiAnh, dai, xoan, KIM, VANG, DEN, IC, TRANG, NHUADEN } from "./shapes.js";
import { createScreen } from "./screen.js";

export const { W, L, H } = VO;
const [KX, KY, KZ] = VO.KIT, [PX, PY, PZ] = VO.PCB, VIT = VO.vit;   // KZ: mặt trên bo kit
const TACH = { ga: 0, de: 34, mach: 112, kit: 112, man: 205, cam: 232, nap: 268 };   // khoảng dời từng lớp khi tách rời
// Hành trình cần gạt: Omron D2F tr. 4 (FP tối đa 10, OP 6,8, chênh lệch nhấn nhả tối đa 0,5 mm)
const FP = 10, OP = 6.8, MD = 0.5, NHAN = 6.3;

export function createOutdoorBox({ board, kitGlb }) {
  const goc = new THREE.Group(), may = new THREE.Group(); goc.userData.phan = may.userData.phan = "ngoai"; goc.add(may);
  const v = createShapeKit(may, W, L), { V, nhom, khoi, bo, tru, nhan, ic, coc } = v;
  const NHUA = chat(0x3a3d42, 0.72), IN3D = chat(0x55585d, 0.75), st = { mo: 0, tach: 0, ho: 0, k6: true, k7: true, cat6: false, cat7: false };

  // ---- Tấm gá và đế ----
  const doc = (s, K) => new K(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);
  function vo(cha, ten, m) {   // y của hộp hướng xuống nên đảo chiều tam giác
    const { d, i } = VO.luoi[ten], p = doc(d, Int16Array), t = doc(i, Uint32Array), q = new Float32Array(p.length), g = new THREE.BufferGeometry();
    for (let k = 0; k < p.length; k += 3) V(p[k] / 100, p[k + 1] / 100, p[k + 2] / 100).toArray(q, k);
    for (let k = 0; k < t.length; k += 3) [t[k], t[k + 1]] = [t[k + 1], t[k]];
    g.setAttribute("position", new THREE.BufferAttribute(q, 3)); g.setIndex(new THREE.BufferAttribute(t, 1)); return v.them(cha, toCreasedNormals(g, 0.5), m);
  }
  const truY = (cha, x, z, y0, y1, d, m, n = 32) => v.them(cha, new THREE.CylinderGeometry(d / 2, d / 2, y1 - y0, n), m, V(x, (y0 + y1) / 2, z));
  const ga = nhom("ngoai.vo", goc); vo(ga, "ga", chat(0xaab0b7, 0.6));
  for (const [x, y] of VIT.tuong) { tru(ga, x, y, -1.9, -0.3, 7.6, KIM); khoi(ga, x - 2.3, y - 0.45, -0.3, x + 2.3, y + 0.45, -0.27, DEN); khoi(ga, x - 0.45, y - 2.3, -0.3, x + 0.45, y + 2.3, -0.27, DEN); }
  const de = nhom("ngoai.vo"); vo(de, "de", NHUA);
  for (const [x, z] of VIT.canh) { truY(de, x, z, L - 1.6, L - 0.1, 6, KIM); truY(de, x, z, L - 0.11, L - 0.07, 2.4, DEN, 6); }
  { const [x, z] = VO.jack; truY(de, x, z, L, L + 4.1, 10, NHUADEN); truY(de, x, z, L + 4.1, L + 4.13, 6.4, KIM); truY(de, x, z, L + 4.13, L + 4.16, 5.6, DEN); truY(de, x, z, L - 8.1, L, 8, NHUADEN); truY(de, x, z, L - 4.2, L - 2.2, 11, KIM, 6); khoi(de, x - 3, L - 14.1, z - 1.1, x + 3, L - 8, z + 1.1, KIM); }   // jack demo, khi lắp thật thì không đấu dây

  // ---- Kit và PCB ----
  const kit = nhom("ngoai.kit"), pcb = nhom("ngoai.mach"); board.g.position.set(PX - W / 2, L / 2 - PY, PZ - 20); pcb.add(board.g);
  kitGlb.scale.multiplyScalar(1000); kitGlb.rotation.z = Math.PI / 2; kitGlb.position.set(KX + 50 - W / 2, L / 2 - KY - 50, KZ - 20); kitGlb.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); kitGlb.userData.giu = true; kit.add(kitGlb);
  for (const [x, y] of VIT.pcb) { tru(pcb, x, y, 8.8, 10.4, 5.6, KIM); tru(pcb, x, y, 10.4, 10.42, 2.6, DEN, 6); }
  for (const [x, y] of VIT.kit) { tru(kit, x, y, KZ, KZ + 1.4, 4.4, KIM); tru(kit, x, y, KZ + 1.4, KZ + 1.42, 2, DEN, 6); }

  // ---- Nắp: vỏ, màn, camera, quay quanh mép trên ----
  const khop = new THREE.Group(); khop.position.copy(V(W / 2, VO.BAN_LE, H)); may.add(khop); const lui = khop.position.clone().negate();
  const lop = (phan) => { const g = nhom(phan, khop), h = nhom(null, g); h.position.copy(lui); return [g, h]; };
  const [nap, napV] = lop("ngoai.vo"), [man, manV] = lop("ngoai.man"), [cam, camV] = lop("ngoai.cam");
  vo(napV, "nap", NHUA);
  { khoi(manV, 8.76, 69.5, 35.15, 69.64, 177.5, 36.75, chat(0x15407a, 0.55)); bo(manV, 8.76, 76.21, 36.75, 69.64, 170.78, H - 0.2, 0.4, chat(0x08090b, 0.12, 0.1));
    for (const [x, y] of VIT.man) tru(manV, x, y, 33.85, 35.15, 5.4, KIM);
    // mặt sau màn: cổng cáp, khe thẻ, hàng lỗ, linh kiện
    const m = nhom(null, manV); khoi(m, 33.2, 75.5, 33.05, 45.2, 80.9, 35.15, TRANG); khoi(m, 33.2, 74.7, 33.25, 45.2, 75.7, 34.65, DEN); bo(m, 11, 114, 33.35, 26, 129, 35.15, 0.3, KIM);
    for (let i = 0; i < 14; i++) tru(m, 22.7 + i * 2.54, 175.5, 34.95, 35.17, 1.7, VANG, 12); khoi(m, 22, 151, 33.65, 28, 157, 35.15, IC); khoi(m, 46, 122, 33.85, 50, 125, 35.15, IC);
    for (let i = 0; i < 9; i++) khoi(m, 32 + (i % 3) * 5, 150 + Math.floor(i / 3) * 4, 34.45, 34 + (i % 3) * 5, 151.2 + Math.floor(i / 3) * 4, 35.15, i % 2 ? chat(0xb98a4a, 0.6) : IC); }
  const MH = createScreen({ rong: 55.68, cao: 83.52 }); MH.h.userData.giu = true; MH.h.position.copy(V(39.2, 120.62, H - 0.14)); manV.add(MH.h);
  { const { tam: [x, y], mep, bo: [w, h, t], ong: [d, cao], z, cong } = VO.camera, x0 = x - mep, y0 = y - h / 2;   // bo xoay 90 độ, cổng cáp quay sang trái
    bo(camV, x0, y0, z - t, x0 + w, y0 + h, z, 0.3, chat(0x14603f, 0.5)); khoi(camV, x0 + 1, y - 10.5, z - t - cong, x0 + 5.5, y + 10.5, z - t, DEN); khoi(camV, x0, y - 10.5, z - t - cong + 0.2, x0 + 1.2, y + 10.5, z - t - 0.6, TRANG);
    for (const [a, b] of VIT.cam) tru(camV, a, b, z - t - 1.2, z - t, 3.6, KIM);
    bo(camV, x - 4.5, y - 4.5, z, x + 4.5, y + 4.5, z + 2.2, 0.3, DEN); tru(camV, x, y, z + 2.2, z + cao, d, NHUADEN, 40); tru(camV, x, y, z + cao, z + cao + 0.1, 5.4, chat(0x0b0d18, 0.05, 0.4), 40); tru(camV, x, y, z + cao + 0.1, z + cao + 0.15, 2.4, chat(0x2b3a78, 0.05, 0.5), 32); }

  // ---- Công tắc tamper D2F-01L ----
  const ct = nhom("ngoai.tamper"), mDo = chat(0x1f7a4d, 0.5), mNha = chat(0xc22f22, 0.5);
  function congTac(x, y, z, lat) {   // gốc ở tâm lỗ bắt vít, cần gạt hướng +z
    const c = nhom(null, ct); c.userData.giu = true; const h = (x0, y0, z0, x1, y1, z1, m, cha = c) => v.them(cha, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); c.position.copy(V(x, y, z)); if (lat) c.rotation.x = Math.PI; else c.rotation.z = -Math.PI / 2;
    h(-6.4, -2.9, -1.6, 6.4, 2.9, 4.9, NHUADEN); const vong = h(-6.45, -2.95, 2.6, 6.45, 2.95, 3.4, mDo); for (const i of [-1, 0, 1]) h(i * 5.08 - 0.5, -0.15, -5, i * 5.08 + 0.5, 0.15, -1.6, KIM);
    const nut = h(0.6, -0.8, 4.9, 2.2, 0.8, 5.6, chat(0xb8482f, 0.5)), can = nhom(null, c); can.position.set(-5.4, 0, 5.1); h(0, -1.6, -0.15, 10.8, 1.6, 0.15, KIM, can);
    return (cao, dong) => { can.rotation.y = -Math.asin(Math.min(0.6, (cao - 5.1) / 10.8)); nut.position.z = 4.95 + Math.min(0.55, (cao - 5.4) * 0.3); vong.material = dong ? mDo : mNha; };
  }
  const [[X6, Y6, Z6], [X7, Y7, Z7]] = VO.cong, c6 = congTac(X6, Y6, Z6 + NHAN, true), c7 = congTac(X7, Y7, Z7 - NHAN, false);

  // ---- Cáp: mỗi điểm bám theo hai đầu nên nắp mở hay tách lớp thì cáp đi theo ----
  const X1 = new THREE.Vector3(1, 0, 0), HINGE = khop.position.clone();
  function noi(than, p) {   // p theo toạ độ hộp đóng kín -> chỗ của nó khi thân "than" đã dời
    const q = p.clone(), t = TACH[than] ? TACH[than] * st.tach : 0; if (than === "tuong") { q.z -= st.ho; return q; } q.z += t;
    if (than === "nap" || than === "man" || than === "cam") q.sub(HINGE).applyAxisAngle(X1, -st.mo).add(HINGE); return q;
  }
  const caps = [];
  function vaiCap(soi, nen, soc) { const t = vaiAnh(64, 1, (c) => { c.fillStyle = nen; c.fillRect(0, 0, 64, 1); for (let i = 0; i < soi; i++) { c.fillStyle = i === 0 && soc ? "#c0261c" : "#00000038"; c.fillRect(i * 64 / soi + (soc ? 0 : 0.7), 0, soc ? (i ? 0.45 : 64 / soi) : 64 / soi * 0.45, 1); } }, 8); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }); }
  /** Dải cáp dẹt đi đúng đường của enclosure.py. ps: các điểm cách đều; đoạn đầu bám thân a, từ phần tu tới den chuyển dần sang bám thân b. */
  function capDet(phan, khoa, a, b, ps, rong, mat, ngang = [1, 0, 0], tu = 0.15, den = 0.85) {
    const N = ps.length, g = new THREE.BufferGeometry(), idx = [], uv = []; for (let i = 0; i < N; i++) { uv.push(0, i / N, 1, i / N); if (i < N - 1) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const h = v.them(nhom(phan), g, mat), u0 = new THREE.Vector3(...ngang), diem = ps.map((p, i) => [V(...p), THREE.MathUtils.smoothstep(i / (N - 1), tu, den)]); h.userData.giu = true; h.userData.day = khoa; h.frustumCulled = false;
    caps.push(() => {
      const pos = g.attributes.position, quay = b === "cam" || b === "man" ? st.mo : 0;
      diem.forEach(([p, k], i) => { const q = noi(a, p).lerp(noi(b, p), k), u = u0.clone().applyAxisAngle(X1, -quay * k).multiplyScalar(rong / 2); pos.setXYZ(2 * i, q.x - u.x, q.y - u.y, q.z - u.z); pos.setXYZ(2 * i + 1, q.x + u.x, q.y + u.y, q.z + u.z); }); pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    });
    return (t) => { const i = 2 * Math.round(t * (N - 1)), p = g.attributes.position, q = new THREE.Vector3().fromBufferAttribute(p, i); return h.localToWorld(q.lerp(new THREE.Vector3().fromBufferAttribute(p, i + 1), 0.5)); };   // chỗ giữa dải cáp, t từ 0 đến 1
  }
  function day(khoa, a, b, ps, w, r, mau, an = () => false) {   // khoa: "phần/sợi", chú thích ở wires.js
    const g = nhom(khoa.split("/")[0]); g.userData.giu = true; g.userData.day = khoa; let h; const o = {};
    caps.push(() => { h?.geometry.dispose(); h?.removeFromParent(); o.cong = dai(ps.map((p, i) => noi(a, V(...p)).lerp(noi(b, V(...p)), w[i]))); const c = an() ? Object.assign(new THREE.Curve(), { getPoint: (t) => o.cong.getPoint(t * 0.5) }) : o.cong; h = v.them(g, new THREE.TubeGeometry(c, Math.max(70, ps.length * 3), r, 9), mau); });
    return o;
  }
  const idc = (cha, x, y, z0, z1, id) => { bo(cha, x - 19, y - 3.05, z0, x + 19, y + 3.05, z1 - 2.2, 0.4, NHUADEN); bo(cha, x - 18.6, y - 2.6, z1 - 1.5, x + 18.6, y + 2.6, z1, 0.5, NHUADEN); nhan(cha, id, x, y, z1 + 0.05, 9, 4.4, "#f2c230", "#111"); };
  const B26 = vaiCap(26, "#9da1a6", true), P1 = nhom("ngoai.cap", kit), P1b = nhom("ngoai.cap", pcb);
  for (const [id, x, y, z, than] of VO.dau) idc(than === "kit" ? P1 : P1b, x, y, z, z + 8.7, id);
  { const [x, y, z0, z1] = VO.rao; khoi(P1, x - 16.4, y - 2.55, z0, x + 16.4, y + 2.55, z1, DEN); }   // rào nối cao ở P1
  capDet("ngoai.cap", "ngoai.cap/J10", "kit", "mach", VO.cap.p1, 33, B26); const CAP = { kit: capDet("ngoai.cap", "ngoai.cap/J12", "kit", "mach", VO.cap.p2, 33, B26) };
  CAP.man = capDet("ngoai.man", "ngoai.cap/J3", "mach", "man", VO.cap.man, 7.5, vaiCap(14, "#eef0ec"));
  const FFC = vaiCap(15, "#e9ebe6"), g15 = nhom("ngoai.cam", kit);
  { const [x, y, z] = VO.cap.camA.at(-1), ps = VO.cap.camA, n = ps.length, g = new THREE.BufferGeometry(), t = new THREE.BufferGeometry(), yg = VO.camera.tam[1] - 8, idx = [];   // đoạn đứng khỏi cổng CAM và nếp gấp 45 độ
    g.setAttribute("position", new THREE.Float32BufferAttribute(ps.flatMap((p) => [V(p[0] - 8, p[1], p[2]), V(p[0] + 8, p[1], p[2])].flatMap((q) => q.toArray())), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(ps.flatMap((_, i) => [0, i / n, 1, i / n]), 2)); for (let i = 0; i < n - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(idx); g.computeVertexNormals();
    t.setFromPoints([V(x - 8, y, z), V(x - 8 + y - yg, y, z), V(x - 8, yg, z)]); t.computeVertexNormals(); for (const [k, m] of [[g, FFC], [t, chat(0xe9ebe6, 0.6, 0, { side: 2 })]]) { const h = v.them(g15, k, m); h.castShadow = false; h.userData.giu = true; h.userData.day = "ngoai.cam/cap"; } }
  CAP.cam = capDet("ngoai.cam", "ngoai.cam/cap", "kit", "cam", VO.cap.camB, 16, FFC, [0, 1, 0], 0.1, 0.75);
  // J6, J7: hai sợi mềm về hai công tắc
  const DAYTM = {}; for (const [id, mau, ch] of [["J7", 0xe8e4d8, (s) => [X7, Y7 + (s < 0 ? -5.1 : 0), Z7 - NHAN - 5]], ["J6", 0xe0b83a, (s) => [X6 + (s < 0 ? 5.1 : 0), Y6, Z6 + NHAN + 5]]]) {
    const ps = VO.day[id], y = ps[0][1]; DAYTM[id] = [-1, 1].map((s) => day(`ngoai.tamper/${id}-${s < 0 ? 1 : 2}`, "mach", "de", [[59.2, y + s, 16], ...ps.map((p) => [p[0] - s * 0.5, p[1] + s * 0.6, p[2]]), ch(s)], [0, 0, 0.15, 0.6, ...ps.slice(3).map(() => 1), 1], 0.55, chat(s < 0 ? 0x24272b : mau, 0.6), () => st[id === "J6" ? "cat6" : "cat7"]));
    const p = nhom("ngoai.tamper", pcb); bo(p, 57, y - 2.8, 12, 61.4, y + 2.8, 16.8, 0.3, TRANG); nhan(p, id, 49.5, y, 9.2, 5, 3.4, "#f2c230"); }
  // J4: phích, bốn lõi, siết vào cột, ra lưng hộp
  const M4 = [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec].map((c) => chat(c, 0.55)), pX = (i) => 53.5 + (i - 1.5) * 3.81, p4 = nhom("ngoai.day", pcb); coc(p4, 45.6, 137.8, 61.4, 148.2, 9.6, 8.6, 4);
  const [CTX, CTY] = VO.capTuong, WL = [0, 0, 0.3, 0.6, 0.9, 1, 1], duong = (x0, x1, x2, x3) => [[x0, 148.2, 13], [CTX + x1, 150.8, 17.5], [CTX + x2, 154, 21.6], [CTX + x3, CTY, 19], [CTX + x3, CTY, 0], [CTX + x3, CTY, -12], [CTX + x3, CTY, -20]];
  // Chân 3, 4 là A, B của RS-485: xoắn đôi tới sát phích. Tính một lần ở tư thế đóng hộp, rồi day() kéo theo hộp như sợi thường
  const giua = dai(duong(pX(2.5), 2.6, 2, 1.05).map((p) => new THREE.Vector3(...p))), DX = Array.from({ length: 81 }, (_, i) => i / 80), WX = DX.map((u) => { const k = giua.getUtoTmapping(u) * 6, j = Math.min(5, Math.floor(k)); return WL[j] + (WL[j + 1] - WL[j]) * (k - j); });
  const doi = xoan(giua, 0.82, 6, new THREE.Vector3(-1.905, 0, 0), new THREE.Vector3(-0.6, 0, 0), [3.5, 20]).map((c) => DX.map((u) => c.getPoint(u).toArray()));
  const LOI = M4.map((m, i) => day(`ngoai.day/${i + 1}`, "mach", "tuong", i < 2 ? duong(pX(i), (i - 1.5) * 2.6, (i - 1.5) * 1.6, (i - 1.5) * 1.2) : doi[i - 2], i < 2 ? WL : WX, 0.8, m));
  const giu = nhom("ngoai.day", de); tru(giu, CTX, CTY, -4, 18.6, 5.5, chat(0x5d7f9c, 0.6)).userData.day = "ngoai.day/vo"; v.them(giu, new THREE.TorusGeometry(3.9, 1.3, 10, 28), DEN, V(CTX, CTY, 1)); khoi(giu, CTX - 4.6, CTY - 3.4, 13.7, CTX + 4.6, CTY - 2.7, 16.3, TRANG);   // vỏ cáp siết vào cột bằng dây rút
  // Đường tín hiệu, dòng điện bên trong hộp, để cho hạt chạy
  function dat() {
    may.position.z = st.ho; for (const [g, k] of [[ga, "ga"], [de, "de"], [ct, "de"], [pcb, "mach"], [kit, "kit"], [nap, "nap"], [man, "man"], [cam, "cam"]]) g.position.z = TACH[k] * st.tach;
    khop.rotation.x = -st.mo; for (const f of caps) f(); capTamper();
  }
  /** Độ cao cần gạt tính từ khoảng hở thật; nhả muộn hơn nhấn như công tắc thật. */
  function capTamper() {
    const h6 = Math.min(FP, NHAN + st.ho + TACH.de * st.tach), h7 = Math.min(FP, NHAN + (Y7 + VO.dauGat - VO.BAN_LE) * Math.sin(st.mo) + (TACH.nap - TACH.de) * st.tach);
    st.k6 = h6 < (st.k6 ? OP + MD : OP); st.k7 = h7 < (st.k7 ? OP + MD : OP); c6(h6, st.k6); c7(h7, st.k7);
  }
  gop(may);
  return { goc, may, st, dat, MH, V, ga, de, pcb, kit, nap, man, cam, ct, khop, DAYTM, LOI, CAP, TACH };
}
