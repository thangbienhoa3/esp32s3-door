// Bo Waveshare ESP32-S3-Relay-1CH. Vị trí linh kiện đọc từ ảnh mặt trước, mặt sau và ảnh kích thước của hãng, chưa đo hàng thật; chiều cao linh kiện và cách gá mạch trong vỏ là ước lượng.
// Toạ độ: nhìn thẳng mặt trước, x ngang 23,3, y dọc từ đầu nguồn xuống 87,3, z từ lưng ra mặt trước 58,7
import * as THREE from "three";
import { createShapeKit, chat, vaiAnh, chuVua, gop, KIM, VANG, DEN, IC, TRANG, NHUADEN } from "./shapes.js";

export const BW = 23.3, BL = 87.3, BD = 58.7, T = 34.6;   // T: mặt trên của mạch
const MACH = 0x12407a, VO = chat(0xf4f3ef, 0.55);
const a = (px, py) => [21.35 - (py - 228) / 21.8, (px - 60) / 21.8];   // điểm trên ảnh mặt trước phóng 3 lần sang mm
const s = (px, py) => [23.3 - 21.35 + (py - 168) / 21.8, (1912 - px) / 21.8 + 2];   // ảnh mặt sau, x đã lật

/** Ruột bo. Vỏ relay vẽ trong để thấy lá thép. */
export function createRelayCore(cha) {
  const B = createShapeKit(cha, BW, BL), { khoi, bo, tru, ic, coc, chan, smd, nhan, tam, led, nhom, V, them } = B, p2 = (ps) => ps.map(([x, y]) => new THREE.Vector2(x - BW / 2, BL / 2 - y));
  const hinh = new THREE.Shape(p2([[1.95, 2], [21.35, 2], [21.35, 37.4], [19.8, 38.6], [19.8, 49.8], [21.35, 51], [21.35, 85.5], [1.95, 85.5], [1.95, 51], [3.7, 49.6], [3.7, 38.8], [1.95, 37.4]]));
  for (const [x0, y0, x1, y1] of [[5.7, 51.2, 13.5, 53.2], [12.4, 72.9, 17.6, 75.4], [5.2, 72.9, 6.6, 75.9]]) hinh.holes.push(new THREE.Path(p2([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])));   // rãnh cách điện quanh relay
  B.lo(hinh, ...a(457, 437), 1.45); tam(cha, hinh, T - 1.6, T, chat(MACH, 0.5));
  const chu = (t, px, py, w, h, doc) => nhan(cha, t, ...a(px, py), T + 0.03, w, h, "#12407a", "#f4f4ee", doc ? -Math.PI / 2 : 0);
  coc(cha, 11.75, 0.5, 21.91, 10.9, T, 10, 2, "t"); coc(cha, 1.49, 76.1, 21.81, 86.7, T, 10, 4, "d");
  // Type-C đứng cao, cổng SH1.0 nằm dưới nó
  bo(cha, 2, 0.6, T + 3.7, 11, 8.6, T + 7, 1.2, KIM); bo(cha, 2.9, 0.5, T + 4.5, 10.1, 1, T + 6.2, 0.7, DEN); for (const x of [2.3, 10.7]) khoi(cha, x - 0.3, 3, T, x + 0.3, 7.6, T + 4, KIM);
  bo(cha, 3.9, 0.9, T, 9.3, 5, T + 3.1, 0.3, TRANG); khoi(cha, 4.5, 0.8, T + 0.8, 8.7, 1, T + 2.3, DEN);
  chan(cha, a(0, 265)[0], a(534, 0)[1], T, 10, 2, true, 2);
  { const [x, y] = a(665, 433); ic(cha, x, y, 7, 7, T, 0.9, 12, "", true); nhan(cha, "ESP32-S3", x, y, T + 0.93, 5.4, 1.5, "#1c1d20", "#c9ccd0", -Math.PI / 2); }
  { const [x, y] = a(382, 500); bo(cha, x - 1.9, y - 2.1, T, x + 1.9, y + 2.1, T + 3, 0.3, TRANG); for (const d of [-0.5, 0.5]) khoi(cha, x + d - 0.15, y - 1, T + 3, x + d + 0.15, y + 1, T + 3.05, VANG); chu("RTC", 380, 432, 2.6, 1.1, 1); }
  { const [x, y] = a(540, 626); khoi(cha, x - 0.9, y - 3.2, T, x + 0.9, y + 3.2, T + 0.9, chat(0xd02a22, 0.35)); for (const d of [-2.9, 2.9]) khoi(cha, x - 0.95, y + d - 0.4, T, x + 0.95, y + d + 0.4, T + 0.95, KIM); }   // anten gốm
  { const [x, y] = a(700, 597); khoi(cha, x - 1.3, y - 1.3, T, x + 1.3, y + 1.3, T + 0.4, TRANG); tru(cha, x, y, T + 0.4, T + 1.2, 2, VANG, 20); }
  for (const [px, py, t] of [[937, 300, "BOOT"], [1110, 300, "RESET"]]) { const [x, y] = a(px, py); bo(cha, x - 1.5, y - 2, T, x + 1.5, y + 2, T + 1.6, 0.2, KIM); tru(cha, x, y, T + 1.6, T + 2.3, 2, TRANG, 20); chu(t, px, 351, 3.6, 1, 1); }
  { const [x, y] = a(1018, 412); ic(cha, x, y, 4.6, 6.4, T, 3.4, 2); } { const [x, y] = a(1035, 532); bo(cha, x - 3.1, y - 5.9, T, x + 3.1, y + 5.9, T + 9.8, 0.3, NHUADEN); }   // cách ly quang, nguồn cách ly
  for (const [px, py, w, h] of [[1275, 243, 1.5, 3.4], [1275, 280, 1.5, 3.4], [1358, 262, 2.4, 1.6], [330, 372, 3.6, 1.4], [362, 372, 3.6, 1.4], [308, 497, 2, 1.1], [538, 352, 2, 1.8]]) { const [x, y] = a(px, py); khoi(cha, x - w / 2, y - h / 2, T + 0.1, x + w / 2, y + h / 2, T + 1.1, IC); }
  { const [x, y] = a(1455, 253); khoi(cha, x - 1.3, y - 1.9, T, x + 1.3, y + 1.9, T + 0.8, IC); for (const d of [-1.6, 1.6]) khoi(cha, x - 1.35, y + d - 0.35, T, x + 1.35, y + d + 0.35, T + 0.85, KIM); }   // cầu chì tự phục hồi
  for (const [px, py, doc] of [[418, 338, 1], [478, 338, 1], [412, 380], [440, 380], [570, 342], [604, 334, 1], [533, 407, 1], [533, 468], [565, 455, 1], [565, 490, 1], [458, 480, 1], [458, 503, 1], [450, 538], [482, 538], [514, 538], [546, 538], [603, 545, 1], [603, 580, 1], [884, 404, 1], [884, 428, 1], [884, 451, 1], [1150, 404, 1], [1150, 428, 1], [1150, 451, 1], [856, 500], [878, 500], [1525, 255]]) smd(cha, ...a(px, py), T, !doc, undefined, 1.2, 0.65);
  // Cầu nối 120 Ω: mũ cắm sẵn ở phía NC, tức là để hở
  { const [x, y] = a(1628, 259), VG = chat(0xf3d21c, 0.5); khoi(cha, x - 1.27, y - 3.8, T, x + 1.27, y + 3.8, T + 2.5, VG); for (const d of [-2.54, 0, 2.54]) khoi(cha, x - 0.32, y + d - 0.32, T + 2.5, x + 0.32, y + d + 0.32, T + 8.5, VANG); bo(cha, x - 1.3, y - 1.2, T + 2.6, x + 1.3, y + 3.75, T + 7.6, 0.3, VG); chu("120R  NC", 1628, 297, 5.4, 0.9, 1); }
  // Ba đèn 3 mm chân dài, đưa đầu đèn lên sát mặt vỏ
  const denRelay = new THREE.MeshStandardMaterial({ color: 0x9fd8a6, roughness: 0.35, emissive: 0x35d05a, emissiveIntensity: 0 });
  for (const [py, m, t] of [[315, chat(0xe0332a, 0.3), "PWR"], [437, denRelay, "RELAY"], [570, chat(0xc9ced4, 0.25), "RS485"]]) { const [x, y] = a(813, py); for (const d of [-1.27, 1.27]) tru(cha, x, y + d * 0.5, T, 53, 0.45, KIM, 8); tru(cha, x, y, 52.6, 53.4, 3.5, m, 24); tru(cha, x, y, 53.4, 56.4, 3, m, 24); const q = them(cha, new THREE.SphereGeometry(1.5, 20, 10), m, V(x, y, 56.4)); q.castShadow = false; chu(t, 772, py, 3.6, 1, 1); }
  // Relay HLS8L-DC5V-S-C
  const [rx, ry] = a(1425, 480), x0 = rx - 7.55, x1 = rx + 7.55, y0 = ry - 9.8, y1 = ry + 9.8; let canRelay = null;
  {
    const vo = bo(cha, x0, y0, T, x1, y1, T + 15.3, 0.8, new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.15, transparent: true, opacity: 0.34, depthWrite: false })); vo.castShadow = false; vo.renderOrder = 3; khoi(cha, x0 + 0.3, y0 + 0.3, T, x1 - 0.3, y1 - 0.3, T + 1.2, NHUADEN);
    for (let i = 0; i < 9; i++) tru(cha, rx, y0 + 12.2, T + 1.6 + i * 0.95, T + 2.45 + i * 0.95, 7.4, chat(0xb8692e, 0.35, 0.7)); tru(cha, rx, y0 + 12.2, T + 1.4, T + 10.8, 3.6, KIM);
    canRelay = nhom(null, cha); canRelay.userData.giu = true; canRelay.position.copy(V(rx, y0 + 17, T + 12.4)); them(canRelay, new THREE.BoxGeometry(6.4, 12.6, 0.8), KIM, new THREE.Vector3(0, 6, 0)); them(canRelay, new THREE.BoxGeometry(2.4, 5, 0.4), chat(0xc98642, 0.3, 0.8), new THREE.Vector3(0, 13.2, -0.2)); tru(cha, rx, y0 + 2.4, T + 1.2, T + 10.2, 1.8, VANG);
  }
  // Mặt sau: các chip và hai đường đồng dày của relay
  { const g = new THREE.Group(); g.rotation.y = Math.PI; cha.add(g); const S = createShapeKit(g, BW, BL), z = 40 - (T - 1.6);
    for (const [px, py, w, h, n] of [[1030, 375, 3.9, 9.9, 8], [1373, 330, 5.3, 5.2, 4], [900, 300, 5, 3.9, 4]]) { const [x, y] = s(px, py); n === 4 && h < 4 || px === 1030 ? S.ic(g, x, y, px === 1030 ? 9.9 : w, px === 1030 ? 3.9 : h, z, 1.6, n) : S.ic(g, x, y, h, w, z, 1.8, n, "", false, true); }
    { const [x, y] = s(1685, 390); S.ic(g, x, y, 3, 3, z, 0.9, 5, "", true); }
    for (const ps of [[[185, 430], [330, 430], [385, 470], [490, 470], [545, 430], [790, 430]], [[185, 545], [220, 560], [480, 560]]]) S.ong(g, ps.map(([px, py]) => [...s(px, py), z]), 0.75, KIM, 60);
    S.nhan(g, "ESP32-S3-Relay-1CH", ...s(1625, 540), z + 0.03, 14, 1.6, "#12407a", "#f4f4ee", Math.PI / 2); }
  return { canRelay, denRelay };
}

/** Nhãn mặt trước, vẽ theo điểm ảnh của hãng: 180 × 412. */
const matTruoc = () => vaiAnh(19.5, 44.6, (c, w, h) => {
  c.scale(w / 180, h / 412); const X = "#59b52c", chu = (t, x, y, r, co, dam = 500, can) => { c.fillStyle = "#f4f4f2"; chuVua(c, t, x, y, r, co, dam, can); }, net = (ps, mau = X, day = 1.6) => { c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  c.fillStyle = "#0c0d0e"; c.fillRect(0, 0, 180, 412);
  c.fillStyle = X; c.beginPath(); c.roundRect(18, 10, 60, 30, 5); c.fill(); c.strokeStyle = "#f4f4f2"; c.lineWidth = 3; c.beginPath(); c.roundRect(27, 17, 42, 16, 8); c.stroke(); net([[37, 25], [59, 25]], "#f4f4f2", 4);
  net([[111, 42], [111, 51], [153, 51], [153, 42]]); net([[25, 372], [25, 363], [32, 363]]); net([[36, 352], [64, 361], [67, 372]]); net([[111, 372], [111, 366], [155, 366], [155, 372]]);
  for (const [x, y, t] of [[111, 25, "GND"], [153, 25, "VCC"], [25, 388, "NO"], [67, 388, "COM"], [111, 388, "B-"], [155, 388, "A+"]]) { c.fillStyle = X; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); chu(t, x, y + 1, 31, t.length < 3 ? 17 : 14, 600); }
  chu("DC 5V", 134, 66, 60, 15); chu("Relay", 46, 342, 52, 16); chu("RS485", 131, 342, 62, 16);
  for (const [y, t, m] of [[49, "GND", "#0c0d0e"], [58, "3V3", "#d8281e"], [67, "IO2", "#e8902a"], [76, "IO1", "#efd02c"]]) { chu(t, 20, y, 20, 10, 500, "left"); c.fillStyle = m; c.fillRect(44, y - 3.5, 18, 7); if (t === "GND") { c.strokeStyle = "#f4f4f2"; c.lineWidth = 1; c.strokeRect(44, y - 3.5, 18, 7); } }
  c.fillStyle = "#f4f4f2"; c.fillRect(61, 46, 11, 33); c.fillRect(71, 53, 6, 19);
  for (const [x, t] of [[31, "RS485"], [90, "Relay"], [149, "PWR"]]) { c.fillStyle = "#33373b"; c.beginPath(); c.arc(x, 103, 16, 0, 7); c.fill(); chu(t, x, 129, 42, 12); }
  for (const [x, d] of [[86, 1], [95, -1]]) { net([[x, 152], [x, 325]], X, 2.4); const y = d > 0 ? 325 : 152; net([[x - d * 7, y - d * 12], [x, y]], X, 2.4); }
  for (const [t, x, r, co, dam] of [["ESP32-S3-Relay-1CH", 60, 172, 17, 500], ["WAVESHARE", 124, 150, 23, 700]]) { c.save(); c.translate(x, 238); c.rotate(Math.PI / 2); chu(t, 0, 0, r, co, dam); c.restore(); }
}, 40);

/** Vỏ bo: đế vào nhóm de, nắp vào nhóm nap. MA: chất liệu má trái của nắp. */
export function createRelayCase(de, nap, MA) {
  const v = createShapeKit(nap, BW, BL), { khoi, tru, V, them } = v;
  /** Đùn hình cắt dọc [z, y] theo bề ngang, từ x0 tới x1. */
  const hong = (g, ps, x0, x1, vat = 0, m = VO) => { const t = new THREE.ExtrudeGeometry(new THREE.Shape(ps.map(([z, y]) => new THREE.Vector2(z - 20, BL / 2 - y))), { depth: x1 - x0 - 2 * vat, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: 3 }), h = them(g, t, m); h.rotation.y = -Math.PI / 2; h.position.x = x1 - BW / 2 - vat; return h; };
  const ZC = 14, bac = [[46, 0], [46, 11], [54, 11], [54, 20], [BD, 20], [BD, 67.3], [54, 67.3], [54, 76.3], [46, 76.3], [46, BL]];
  // Đế: có rãnh ray 35 mm; ngàm ray màu cam đã tháo nên không vẽ
  hong(de, [[ZC - 0.1, 0], [ZC - 0.1, BL], [0, BL], [0, 61.5], [6, 61.5], [6, 26], [0, 26], [0, 0]], 0, BW, 0.5);
  for (const [x, y] of [[11.6, 18.2], [6, 46], [17, 46], [11.6, 80]]) tru(de, x, y, ZC - 0.2, T - 1.6, 3, VO);
  // Nắp: hai má, vành theo bậc, hai tường đầu chừa cửa cho cọc nối
  for (const x of [0, BW - 1.5]) hong(nap, [[ZC, 0], ...bac, [ZC, BL], [ZC, 61], [16, 61], [16, 50], [19, 50], [19, 42], [16, 42], [16, 27], [ZC, 27]], x, x + 1.5, 0.5, x ? VO : MA);
  hong(nap, [[44.8, 0.3], [45.7, 0.3], [45.7, 11.3], [53.7, 11.3], [53.7, 20.3], [BD - 0.3, 20.3], [BD - 0.3, 67], [53.7, 67], [53.7, 76], [45.7, 76], [45.7, 87], [44.8, 87], [44.8, 74.8], [52.4, 74.8], [52.4, 65.8], [57, 65.8], [57, 21.5], [52.4, 21.5], [52.4, 12.5], [44.8, 12.5]], 1.2, BW - 1.2);
  for (const [y0, y1] of [[0.3, 1.6], [85.7, 87]]) khoi(nap, 1.2, y0, ZC, BW - 1.2, y1, T - 1, VO);
  for (const [y, xs] of [[5.6, [4, 9.1, 14.2, 19.3]], [81.6, [4, 9.1, 14.2, 19.3]]]) for (const x of xs) { const vit = y > 10 || x > 12; tru(nap, x, y, 45.6, 45.74, 4, vit ? chat(0x5f6a63, 0.7) : DEN); if (vit) { tru(nap, x, y, 45.74, 45.8, 3.3, KIM); const r = khoi(nap, x - 1.5, y - 0.25, 45.8, x + 1.5, y + 0.25, 45.83, DEN); r.rotation.z = 0.7; } }   // lỗ vặn vít; hai lỗ phía Type-C không có vít
  { const o = them(nap, new THREE.PlaneGeometry(19.5, 44.6), new THREE.MeshStandardMaterial({ map: matTruoc(), roughness: 0.35 }), V(11.65, 43.65, BD - 0.27)); o.castShadow = false; }
  for (const [x0, y0, x1, y1] of [[0.4, 20.3, 1.9, 67], [21.4, 20.3, 22.9, 67], [1.9, 20.3, 21.4, 21.35], [1.9, 65.95, 21.4, 67]]) khoi(nap, x0, y0, BD - 0.4, x1, y1, BD, VO);   // gờ quanh nhãn
  for (const [x, m] of [[5.25, 0x7f93a8], [11.65, 0x8a9a78], [18.05, 0xa04840]]) tru(nap, x, 32.5, BD - 0.3, BD - 0.05, 3, chat(m, 0.25));
}
