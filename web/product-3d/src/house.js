// Khung cảnh: tường, cánh cửa, khoá điện, bộ lưu điện, laptop và dây nối. z dương là ngoài đường, z âm là trong nhà. Đơn vị mm, sàn ở y = 0.
import { INDOOR_L, INDOOR_W } from "./indoor-box.js";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { chat, gop, vaiAnh, chuVua, dai, KIM, DEN, NHUADEN, TRANG } from "./shapes.js";

export const YC = 1486;   // tâm hộp ngoài: ống kính cao 1.550 mm (docs/ky-thuat/camera-placement.md)
const P = (x, y, z) => new THREE.Vector3(x, y, z), T = 55, CX0 = 260, CX1 = 1130, CY = 2060;
const nn = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

export function createHouse({ HN, HT }) {
  const goc = new THREE.Group(), g = (phan, cha = goc) => { const o = new THREE.Group(); o.userData.phan = phan; cha.add(o); return o; };
  const luoi = (cha, geo, m, p) => { const h = new THREE.Mesh(geo, m); if (p) h.position.copy(p); h.castShadow = h.receiveShadow = true; cha.add(h); return h; };
  const hop = (cha, x0, y0, z0, x1, y1, z1, m) => luoi(cha, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const bo = (cha, x0, y0, z0, x1, y1, z1, r, m) => luoi(cha, new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 4, r), m, P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const trz = (cha, x, y, z0, z1, d, m) => { const h = luoi(cha, new THREE.CylinderGeometry(d / 2, d / 2, z1 - z0, 32), m, P(x, y, (z0 + z1) / 2)); h.rotation.x = Math.PI / 2; return h; };
  const try_ = (cha, x, y0, y1, z, d, m) => luoi(cha, new THREE.CylinderGeometry(d / 2, d / 2, y1 - y0, 20), m, P(x, (y0 + y1) / 2, z));
  const vua = (w, h, ve, tile, m = {}) => new THREE.MeshStandardMaterial({ map: vaiAnh(w, h, ve, tile), roughness: 0.9, ...m });

  // ---- Tường, sàn, khuôn cửa ----
  const vuaTuong = (mau, sam, s) => { const m = vua(200, 200, (c) => { c.fillStyle = mau; c.fillRect(0, 0, 200, 200); const r = nn(s); for (let i = 0; i < 26000; i++) { c.fillStyle = r() > 0.5 ? sam + "12" : "#ffffff18"; c.beginPath(); c.arc(r() * 200, r() * 200, 0.15 + r() * 0.35, 0, 7); c.fill(); } }, 3); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1 / 420, 1 / 420); return m; };
  const tuong = g("tuong"), mNgoai = vuaTuong("#cfc6b4", "#5b4f3a", 7), mTrong = vuaTuong("#eceae4", "#6a675f", 11);
  { const s = new THREE.Shape([[-620, 0], [1460, 0], [1460, 2420], [-620, 2420]].map((p) => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[CX0 - 38, 0], [CX0 - 38, CY + 38], [CX1 + 38, CY + 38], [CX1 + 38, 0]].map((p) => new THREE.Vector2(...p))));
    const ld = new THREE.Path(); ld.absarc(14.3, YC - 62, 12, 0, Math.PI * 2); s.holes.push(ld);
    for (const [z0, z1, m] of [[0, T, mNgoai], [-T, 0, mTrong]]) luoi(tuong, new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), m).position.z = z0;
    for (const [x0, x1] of [[-620, CX0 - 100], [CX1 + 100, 1460]]) { hop(tuong, x0, 0, -T - 14, x1, 95, -T, TRANG); hop(tuong, x0, 0, T, x1, 120, T + 12, chat(0x8b8274, 0.9)); } }
  const san = g("tuong"), go = vua(600, 600, (c) => { const r = nn(5); for (let i = 0; i < 6; i++) { const l = 52 + r() * 9; c.fillStyle = `hsl(28 34% ${l}%)`; c.fillRect(0, i * 100, 600, 99); c.fillStyle = "#0002"; c.fillRect(0, i * 100 + 99, 600, 1); for (let j = 0; j < 40; j++) { c.fillStyle = "#6b431c14"; c.fillRect(r() * 600, i * 100 + r() * 98, 60 + r() * 200, 0.8); } c.fillStyle = "#0002"; c.fillRect(r() * 600, i * 100, 1, 99); } }, 1.6, { roughness: 0.55 });
  hop(san, -620, -30, -900, 1460, 0, -T + 40, go); hop(san, -620, -30, T - 40, 1460, -8, 800, vua(600, 260, (c) => { c.fillStyle = "#8d8b85"; c.fillRect(0, 0, 600, 260); const r = nn(9); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { c.fillStyle = `hsl(40 5% ${60 + r() * 6}%)`; c.fillRect(i * 100 + 1, j * 100 + 1, 98, 98); } }, 1.6));
  bo(san, 420, -8, 140, 980, 4, 500, 4, vua(560, 360, (c) => { c.fillStyle = "#4a4d4a"; c.fillRect(0, 0, 560, 360); const r = nn(3); for (let i = 0; i < 5000; i++) { c.fillStyle = r() > 0.5 ? "#0003" : "#ffffff14"; c.fillRect(r() * 560, r() * 360, 1, 4); } }, 1));
  const mKhuon = chat(0x5e4027, 0.6), khuon = g("cua");
  for (const [x0, x1] of [[CX0 - 38, CX0 - 3], [CX1 + 3, CX1 + 38]]) hop(khuon, x0, 0, -T - 4, x1, CY + 38, T + 4, mKhuon); hop(khuon, CX0 - 38, CY + 3, -T - 4, CX1 + 38, CY + 38, T + 4, mKhuon);
  for (const z of [T, -T - 14]) { for (const [x0, x1] of [[CX0 - 95, CX0 - 30], [CX1 + 30, CX1 + 95]]) bo(khuon, x0, 0, z, x1, CY + 95, z + 14, 4, mKhuon); bo(khuon, CX0 - 95, CY + 30, z, CX1 + 95, CY + 95, z + 14, 4, mKhuon); }
  hop(khuon, CX0 - 3, 0, -14, CX0 + 14, CY + 3, 6, mKhuon); hop(khuon, CX1 - 14, 0, -14, CX1 + 3, CY + 3, 6, mKhuon);   // gờ chặn

  // ---- Cánh cửa, quay quanh bản lề ----
  const canh = g("cua"); canh.position.set(CX0, 0, -T); const C = (x) => x - CX0, Zc = (z) => z + T;
  const vanGo = (w, h, s) => vua(w, h, (c) => { const r = nn(s); c.fillStyle = "#8a5a34"; c.fillRect(0, 0, w, h); for (let i = 0; i < w * 0.9; i++) { const x = r() * w, a = 2 + r() * 9; c.strokeStyle = r() > 0.5 ? "#5a341726" : "#c08a5a22"; c.lineWidth = 0.6 + r() * 1.8; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + a, h * 0.33, x - a, h * 0.66, x + a * 0.4, h); c.stroke(); } }, 1.4, { roughness: 0.52 });
  { const go1 = vanGo(870, 2050, 21), go2 = vanGo(560, 700, 33), h = hop(canh, C(CX0 + 1), 8, Zc(-T), C(CX1 - 1), CY - 2, Zc(-15), go1); h.name = "canh";
    for (const [y0, y1] of [[180, 900], [1230, 1900]]) for (const s of [0, 1]) { const z = s ? Zc(-15) : Zc(-T), d = s ? 1 : -1, f = (a, b) => [Math.min(a, b), Math.max(a, b)]; const [a, b] = f(z - d * 2, z + d * 5), [e, k] = f(z - d * 2, z + d * 8); bo(canh, 170, y0, e, 700, y1, k, 3, chat(0x7a4d2b, 0.55)); bo(canh, 200, y0 + 30, a - (s ? 0 : 6), 670, y1 - 30, b + (s ? 6 : 0), 4, go2); }
    // phía ngoài: tay nắm, ổ chìa
    for (const y of [960, 1180]) trz(canh, 800, y, Zc(-16), Zc(28), 14, KIM); try_(canh, 800, 930, 1210, Zc(30), 24, chat(0xb9bdc2, 0.25, 0.95)); }
  for (const y of [260, 1030, 1800]) { try_(khuon, CX0 - 1, y - 45, y + 45, -T - 5, 13, KIM); hop(khuon, CX0 - 36, y - 45, -T - 6, CX0 - 2, y + 45, -T - 3.8, KIM); hop(canh, 2, y - 45, -2.2, 36, y + 45, 0, KIM); }
  const chia = g("chia", canh); trz(chia, 800, 1060, Zc(-16), Zc(-4), 46, KIM); trz(chia, 800, 1060, Zc(-4), Zc(2), 26, chat(0xc8a23a, 0.3, 0.9)); hop(chia, 798.4, 1052, Zc(1.9), 801.6, 1068, Zc(2.2), DEN);
  // phía trong: thân khoá điện, chốt, cần gạt
  const khoa = g("khoa", canh), KY = 1060; bo(khoa, 716, KY - 62, -36, 852, KY + 62, 0, 6, chat(0x565b62, 0.4, 0.55)); bo(khoa, 728, KY - 50, -37.5, 840, KY + 50, -35, 5, chat(0x6a7078, 0.35, 0.6));
  for (const [x, y] of [[724, -54], [844, -54], [724, 54], [844, 54]]) trz(khoa, x, KY + y, -37, -35, 7, KIM); trz(khoa, 778, KY, -44, -36, 34, KIM);
  const gat = new THREE.Group(); gat.userData.giu = true; gat.position.set(778, KY, -50); khoa.add(gat); luoi(gat, new RoundedBoxGeometry(12, 62, 14, 4, 5), KIM);
  const denKhoa = new THREE.MeshStandardMaterial({ color: 0x401410, roughness: 0.3, emissive: 0xff2a1a, emissiveIntensity: 1 }); trz(khoa, 744, KY + 34, -38.6, -37, 7, denKhoa);
  const chot = new THREE.Group(); chot.userData.giu = true; khoa.add(chot); for (const y of [-26, 0, 26]) { const h = luoi(chot, new THREE.CylinderGeometry(7, 7, 60, 24), chat(0xd4d7da, 0.2, 0.95), P(852, KY + y, -18)); h.rotation.z = Math.PI / 2; }
  const oChot = g("khoa"); for (const y of [-46, 40]) bo(oChot, CX1 + 1, KY + y, -T - 34, CX1 + 44, KY + y + 6, -T, 1.5, chat(0x565b62, 0.4, 0.55)); bo(oChot, CX1 + 34, KY - 46, -T - 34, CX1 + 44, KY + 46, -T, 1.5, chat(0x565b62, 0.4, 0.55)); hop(oChot, CX1 + 1, KY - 46, -T - 3, CX1 + 44, KY + 46, -T, chat(0x565b62, 0.4, 0.55)); bo(oChot, CX1 + 1, KY - 46, -T - 35, CX1 + 44, KY + 46, -T - 31, 1.5, chat(0x565b62, 0.4, 0.55)).removeFromParent();

  // ---- Bộ lưu điện, ổ điện, adapter, laptop ----
  const ups = g("ups"), denUps = new THREE.MeshStandardMaterial({ color: 0x39b54a, emissive: 0x39b54a, emissiveIntensity: 0.9 });
  bo(ups, -45, 640, -T - 44, 135, 750, -T, 8, NHUADEN); { const h = luoi(ups, new THREE.PlaneGeometry(110, 34), vua(110, 34, (c) => { c.fillStyle = "#1e2023"; c.fillRect(0, 0, 110, 34); c.fillStyle = "#e6e6e2"; chuVua(c, "Bộ lưu điện 12 V", 55, 12, 100, 12); c.fillStyle = "#9a9da2"; chuVua(c, "Pin dự phòng khi mất điện lưới", 55, 26, 100, 7, 400); }, 8), P(45, 700, -T - 44.3)); h.rotation.y = Math.PI; h.castShadow = false; } for (let i = 0; i < 4; i++) { const h = trz(ups, 100 - i * 12, 662, -T - 45, -T - 43.5, 5, denUps); h.castShadow = false; }
  const oD = g("adapter"), ad = g("adapter"); bo(oD, 0, 330, -T - 9, 90, 460, -T, 5, TRANG); for (const y of [368, 424]) for (const x of [38, 52]) hop(oD, x - 2, y - 5, -T - 9.4, x + 2, y + 5, -T - 8, DEN); bo(ad, 14, 398, -T - 52, 76, 450, -T - 9, 6, NHUADEN); const denAd = new THREE.MeshStandardMaterial({ color: 0x39b54a, emissive: 0x39b54a, emissiveIntensity: 1 }); trz(ad, 28, 438, -T - 53, -T - 51.5, 4, denAd);
  const lap = g("laptop"), mGo = vanGo(420, 260, 55); bo(lap, -560, 700, -T - 290, -190, 726, -T, 4, mGo); for (const x of [-520, -240]) { hop(lap, x, 560, -T - 14, x + 14, 700, -T, KIM); const h = hop(lap, x, 0, 0, x + 14, 250, 8, KIM); h.position.set(x + 7, 632, -T - 90); h.rotation.x = Math.PI / 4; h.scale.y = 0.75; }
  { bo(lap, -540, 727, -T - 262, -225, 740, -T - 50, 4, chat(0xa9adb2, 0.35, 0.8)); hop(lap, -515, 740, -T - 160, -250, 740.6, -T - 72, DEN); hop(lap, -430, 740, -T - 245, -335, 740.5, -T - 178, chat(0x8d9196, 0.4, 0.7)); const m = new THREE.Group(); m.position.set(-382.5, 738, -T - 52); m.rotation.x = 0.2; lap.add(m); luoi(m, new RoundedBoxGeometry(315, 205, 7, 3, 3), chat(0xa9adb2, 0.35, 0.8), P(0, 103, 0));
    const h = luoi(m, new THREE.PlaneGeometry(300, 188), new THREE.MeshBasicMaterial({ toneMapped: false, map: vaiAnh(300, 188, (c) => { c.fillStyle = "#f7f7f5"; c.fillRect(0, 0, 300, 188); c.fillStyle = "#161616"; c.fillRect(0, 0, 300, 24); c.fillStyle = "#fff"; chuVua(c, "Nhật ký ra vào", 14, 12.5, 200, 12, 600, "left"); [["07:42", "Mở bằng khuôn mặt"], ["11:55", "Khuôn mặt lạ"], ["12:03", "Ảnh giả bị chặn"], ["17:30", "Mở bằng khuôn mặt"], ["18:10", "Mất điện, chạy pin"], ["18:26", "Có điện lại"]].forEach(([a, b], i) => { c.fillStyle = i % 2 ? "#efefec" : "#f7f7f5"; c.fillRect(0, 28 + i * 25, 300, 25); c.fillStyle = "#555"; chuVua(c, a, 14, 41 + i * 25, 60, 11, 500, "left"); c.fillStyle = "#161616"; chuVua(c, b, 66, 41 + i * 25, 220, 11, 500, "left"); }); }, 4) }), P(0, 103, -3.8)); h.rotation.y = Math.PI; h.castShadow = false; }

  // ---- Đặt hai hộp ----
  HN.goc.position.set(0, YC, T + 24); HT.goc.rotation.y = Math.PI; HT.goc.position.set(93.3 - INDOOR_W / 2, YC - 79 + INDOOR_L / 2, -T - 20);   // cạnh dưới và lỗ lưng giữ nguyên chỗ
  goc.add(HN.goc, HT.goc);

  // ---- Dây trên tường ----
  const yb = YC - 82, CONG = {}, ong = (id, ps, r, m) => { const c = CONG[id] = dai(ps.map((p) => P(...p))); luoi(g("day." + id), new THREE.TubeGeometry(c, 220, r, 10), m); return c; };
  const kep = (cha, x, y, ngang) => bo(cha, x - (ngang ? 4 : 7), y - (ngang ? 7 : 4), -T - 14, x + (ngang ? 4 : 7), y + (ngang ? 7 : 4), -T, 1.5, TRANG), nk = g("tuong");
  const xk = 61.8, xn = 44.8, xc = -9.7;   // cạnh dưới hộp trong, nhìn từ ngoài vào
  ong("nguon", [[xn, yb, -66], [xn, yb - 80, -64], [xn, 900, -62], [xn, 800, -62], [xn, 762, -62], [xn, 748, -70]], 2.7, chat(0x2a2c30, 0.6));
  // Adapter cắm vào jack DC cái cọc vít. Đường điện CONG.adapter chạy suốt qua jack
  CONG.adapter = dai([[45, 642, -78], [45, 630, -62], [45, 600, -62], [45, 490, -62], [45, 464, -62], [45, 448, -72]].map((p) => P(...p)));
  { const day = (id, r, m, ...ps) => luoi(g(id), new THREE.TubeGeometry(dai(ps.map((p) => P(...p))), 200, r, 10), m), vo = chat(0x17181a, 0.6), j = g("jack"), do_ = chat(0xc6281e, 0.55);
    day("day.adapter", 2.6, vo, [45, 448, -72], [45, 464, -62], [45, 490, -62], [45, 512, -62]); try_(g("day.adapter"), 45, 508, 532, -62, 10, vo);
    bo(j, 38, 530, -69, 52, 552, -T, 1, DEN); bo(j, 37.5, 552, -68, 52.5, 566, -T, 0.8, chat(0x2f9e44, 0.5)); for (const x of [41.3, 48.7]) { trz(j, x, 559, -68.6, -67.5, 5, KIM); hop(j, x - 2, 558.6, -68.8, x + 2, 559.4, -68.5, DEN); }
    { const h = luoi(j, new THREE.PlaneGeometry(13, 6), vua(13, 6, (c) => { c.fillStyle = "#17181a"; c.fillRect(0, 0, 13, 6); c.fillStyle = "#f4f4ee"; chuVua(c, "−", 2.8, 3.1, 5, 5); chuVua(c, "+", 10.2, 3.1, 5, 5); }, 24), P(45, 547, -69.1)); h.rotation.y = Math.PI; h.castShadow = false; }
    day("day.adapter", 1.1, do_, [41.3, 564, -61], [41.3, 572, -61], [44, 584, -62], [44, 592, -62]); day("day.adapter", 1.1, chat(0x2b2d31, 0.55), [48.7, 564, -61], [48.7, 572, -61], [46, 584, -62], [46, 592, -62]);
    day("day.adapter", 2.6, vo, [45, 588, -62], [45, 600, -62], [45, 630, -62], [45, 642, -78]); }
  // Nẹp nhựa trắng che hết dây trên tường
  const nepG = g("tuong"), nep = (x0, y0, x1, y1) => bo(nepG, x0, y0, -T - 16, x1, y1, -T, 1.5, TRANG);
  nep(35, 752, 72, yb - 3); nep(35, KY - 10, CX0 - 100, KY + 10); nep(36, 458, 54, 500); nep(36, 594, 54, 636);
  // Dây khoá vòng chùng ở bản lề: dựng lại khi cánh cửa quay
  const gKhoa = g("day.khoa"), mKhoa = chat(0x5b3a22, 0.6), CT = [[xk, yb, -66], [xk, yb - 70, -63], [xk, KY + 14, -62], [xk + 12, KY, -62], [CX0 - 115, KY, -62], [CX0 - 92, KY, -73], [CX0 - 30, KY, -74]], CC = [[24, KY - 6, -30], [50, KY, -8], [120, KY, -5], [600, KY, -5], [718, KY, -10]]; let oKhoa;
  for (const x of [120, 330, 560]) bo(canh, x - 4, KY - 7, -13, x + 4, KY + 7, 0, 1.5, TRANG);
  function veKhoa() { const q = CC.map((p) => P(...p).applyAxisAngle(P(0, 1, 0), canh.rotation.y).add(canh.position)); CONG.khoa = dai([...CT.map((p) => P(...p)), ...q]); oKhoa?.geometry.dispose(); oKhoa?.removeFromParent(); oKhoa = luoi(gKhoa, new THREE.TubeGeometry(CONG.khoa, 260, 2.7, 10), mKhoa); }
  // Cáp bốn lõi xuyên tường, từ phích lưng hộp ngoài tới lỗ lưng hộp trong
  const capT = g("day.tuong"); CONG.tuong = dai([P(14.3, YC - 62, T + 4), P(14.3, YC - 62.4, 10), P(14.3, YC - 62.4, -30), P(14.3, YC - 62, -T)]); luoi(capT, new THREE.TubeGeometry(CONG.tuong, 40, 2.8, 12), chat(0x5d7f9c, 0.6));

  HN.goc.userData.giu = HT.goc.userData.giu = gKhoa.userData.giu = true; gop(goc);
  const st = { cua: 0, chot: 0 };
  function dat() { const r = st.cua * 0.62; if (canh.rotation.y !== r || !oKhoa) { canh.rotation.y = r; veKhoa(); } chot.position.x = 30 * (1 - st.chot); gat.rotation.z = -st.chot * Math.PI / 2; denKhoa.emissive.set(st.chot > 0.5 ? 0x39d060 : 0xff2a1a); }
  // ---- Mặt cắt tường qua tâm lỗ cáp, nhìn từ bên trái ----
  const XC = 14.3, dao = new THREE.Plane(P(1, 0, 0), 700), lat = g("tuong"); lat.userData.giu = true;
  for (const m of [mNgoai, mTrong]) { m.clippingPlanes = [dao]; m.clipShadows = true; }
  { const m = vua(2 * T, 150, (c) => { c.fillStyle = "#c9c3b6"; c.fillRect(0, 0, 110, 150); for (const [y, x0] of [[5, 15], [80, -30]]) for (let x = x0; x < 95; x += 88) { const a = Math.max(15, x), b = Math.min(95, x + 80); c.fillStyle = "#a9674a"; c.fillRect(a, y, b - a, 65); } }, 4); m.map.wrapT = THREE.RepeatWrapping;
    for (const [y0, y1] of [[0, YC - 74], [YC - 50, 2420]]) { const q = new THREE.PlaneGeometry(2 * T, y1 - y0), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (u.getY(i) * (y1 - y0) + y0) / 150); luoi(lat, q, m, P(0, (y0 + y1) / 2, 0)).rotation.y = -Math.PI / 2; } }
  /** u = 1: tường nguyên; u = 0: cắt tới tâm lỗ cáp. */
  function xuyen(u) { const x = XC - u * 700; dao.constant = -x; lat.position.x = x - 0.1; lat.visible = u < 1; if (u < 1) nk.visible = nepG.visible = false; }
  // ---- Cáp lúc đang luồn, chưa có hộp: hai đầu để trần ----
  const capLap = g("day.tuong"), mCap = chat(0x5d7f9c, 0.6), yc = YC - 62; capLap.userData.giu = true; capLap.visible = false;
  const ong4 = luoi(capLap, new THREE.TubeGeometry(dai([P(XC, yc - 46, 112), P(XC, yc - 24, 107), P(XC, yc - 4, 84), P(XC, yc, 50), P(XC, yc, -50), P(XC, yc - 4, -84), P(XC, yc - 24, -107), P(XC, yc - 46, -112)]), 160, 2.8, 12), mCap), loi4 = new THREE.Group(); capLap.add(loi4);
  [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec].forEach((m, i) => { const d = i - 1.5; luoi(loi4, new THREE.TubeGeometry(dai([P(XC + d * 1.2, yc - 44, 112), P(XC + d * 2, yc - 54, 112 + d * 3), P(XC + d * 3, yc - 66, 112 + d * 8)]), 20, 0.85, 8), chat(m, 0.55)); });
  { const q = loi4.clone(); q.position.z = 0; q.scale.z = -1; capLap.add(q); }
  /** v: 0 chưa luồn, 1 đầu dây đã ra tới ngoài. */
  function luon(v) { const n = ong4.geometry.index.count, a = Math.round((1 - v) * n / 72 * 0.62) * 72; ong4.geometry.setDrawRange(a, n - a); loi4.visible = v === 1; }
  xuyen(1); dat(); return { goc, st, dat, CONG, xuyen, dao, luon, capLap, canh, khoa, chia, ups, ad, denAd, denUps, tuong, san, capT, nep: nepG, YC, T };
}
