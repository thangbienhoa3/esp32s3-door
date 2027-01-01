// Hộp trong nhà: bo Waveshare ESP32-S3-Relay-6CH bỏ vỏ, hai module, PCB chuyển đổi, cút nối và cầu chì rời. Vị trí linh kiện trên bo đo từ ảnh chụp thẳng của hãng (bo 122 × 88 mm), sai số khoảng 1 mm.
import * as THREE from "three";
import { createShapeKit, chat, vaiAnh, chuVua, gop, KIM, VANG, DEN, IC, TRANG, NHUADEN, XANHCOC } from "./shapes.js";

// RM: bề rộng máng răng lược mua về. Ngăn đấu dây và chiều cao hộp tự giãn theo; MY0, MY1: mép trên, dưới của máng; D: ngăn đấu dây lùi xuống
const RM = 25, D = RM - 7, MY0 = 102.5, MY1 = MY0 + RM;
export const INDOOR_L = 164 + D;
const W = 200, L = INDOOR_L, H = 36, Z = 5, M = Z + 1.6, BX = 9, BY = 9;   // BX, BY: góc trên trái của bo
export function createIndoorBox() {
  const goc = new THREE.Group(); goc.userData.phan = "trong"; const v = createShapeKit(goc, W, L), { V, nhom, khoi, bo, tru, chuNhat, lo, tam, nhan, mach, ic, coc, chan, smd, tuHoa, led } = v;
  const VO = chat(0xdcdad3, 0.7), IN = chat(0xcfcdc6, 0.75), st = { mo: 0, bo: 0, relay: 0 }, CONG = {}, phan = {}, GOC4 = [[8, 104], [W - 8, 104], [8, L - 8], [W - 8, L - 8]];
  // ---- Vỏ ----
  const de = nhom("trong.vo");
  { tam(de, lo(chuNhat(0, 0, W, L, 10), 79, 147 + D, 6), 0, 2.2, VO, 0.5); const t = chuNhat(0, 0, W, L, 10); t.holes.push(chuNhat(2.2, 2.2, W - 2.2, L - 2.2, 8)); tam(de, t, 2.2, H, VO);
    khoi(de, 2.2, MY1 + 2, 24, W - 2.2, MY1 + 3.6, H - 3, IN);   // nằm dưới máng để bật được nắp máng
    for (let i = 0; i < 29; i++) khoi(de, 14 + i * 6.1, 152 + D, 2.2, 17 + i * 6.1, 156 + D, 9, IN);   // thanh lược kẹp dây
    for (let i = 0; i < 9; i++) for (const s of [0, 1]) khoi(de, s ? W - 0.25 : -0.05, 20 + i * 8, 12, s ? W + 0.05 : 0.25, 23 + i * 8, 26, DEN);
    for (const [x, y] of GOC4) { tru(de, x, y, 2.2, H - 0.4, 6, IN); tru(de, x, y, H - 0.5, H - 0.3, 3.6, VANG); } }
  const tru4 = (x0, y0, x1, y1) => { for (const x of [x0 + 3, x1 - 3]) for (const y of [y0 + 3, y1 - 3]) tru(de, x, y, 2.2, Z, 5, IN); };
  const module = (id, x0, y0, x1, y1, mau, chu, vit) => { const g = phan[id] = nhom("trong." + id); tru4(x0, y0, x1, y1); mach(g, x0, y0, x1, y1, Z, mau, chu, vit); return g; };
  // Chân của từng đầu cắm: CHAN[module][tên chân] = [x, y]. Dây bên dưới lấy toạ độ từ đây nên luôn trúng chân.
  const CHAN = {}, dau = (id, x, y, ten, b = 2.54) => { CHAN[id] = {}; ten.forEach((t, i) => { CHAN[id][t] = [x + (i - (ten.length - 1) / 2) * b, y]; }); }, chuChan = (id, dx, dy, co = 0.95) => Object.entries(CHAN[id]).map(([t, [x, y]]) => [t, x + dx, y + dy, 9, co]);
  dau("dongho", 144, 45, ["VCC", "SCL", "GND", "SDA"]); dau("mang", 145.8, 69.8, ["CS", "3V3", "MISO", "INT", "RST", "GND", "MOSI", "SCK"], 2.2);
  // Hai hàng lỗ cắm trên bo, đọc từ trái sang theo sơ đồ chân của hãng. hang: 0 trên, 1 dưới
  const HANG = [["TXD", "RXD", "GND", "13", "14", "15", "16", "GND", "47", "48", "17", "18", "GND", "35", "36", "37", "38", "GND", "11", "12"], ["5V", "VSYS", "GND", "3V3", "3V3", "10", "9", "GND", "8", "7", "3V3", "6", "GND", "5", "4", "40", "39", "GND", "3", "21"]], YH = [BY + 56, BY + 73.5], xh = (i) => BX + 25.6 + i * 2.54;

  // ---- Bo ESP32-S3-Relay-6CH ----
  const COC6 = chat(0x58b85a, 0.5), BO = 0x17181b, KENH = [1, 2, 41, 42, 45, 46], xr = (k) => BX + 20.6 + k * 16.4, xcoc = (k, i) => BX + 16.3 + (k * 3 + i + 0.5) * 5.08;   // xcoc: cực i (0 đến 2) của relay k
  { const B = (x, y) => [BX + x, BY + y], g = module("kit", BX, BY, BX + 122, BY + 88, BO, [["ESP32-S3-Relay-6CH", ...B(50, 64.8), 32, 3], ...KENH.map((n, k) => [`CH${k + 1}  IO${n}`, xr(k), BY + 11.8, 13, 1.5]), ...HANG.flatMap((h, j) => h.map((t, i) => [t, xh(i), YH[j] + (j ? -3.4 : 3.4), 2.2, 1.1])), ["+", ...B(81, 76.6), 3, 2.2], ["−", ...B(86, 76.6), 3, 2.2], ["A+", ...B(93.9, 76.6), 4, 2], ["B−", ...B(99, 76.6), 4, 2], ["G", ...B(104.1, 76.6), 4, 2], ...["RGB", "PWR", "RXD", "TXD"].map((t, i) => [t, ...B(66 + i * 3, 86.2), 3.6, 1.6, true])], [[4.5, 4.5], [117.5, 4.5], [4.5, 83.5], [117.5, 83.5]]);
    coc(g, ...B(16.3, 0), ...B(107.74, 10.2), M, 10, 18, "t", COC6); coc(g, ...B(78.4, 78), ...B(88.6, 89.6), M, 10, 2, "d", COC6); coc(g, ...B(91.3, 78), ...B(106.6, 89.6), M, 10, 3, "d", COC6);
    for (let k = 0; k < 6; k++) { const x = xr(k) - BX; if (k) { bo(g, ...B(x - 7.7, 13), M, ...B(x + 7.7, 32), M + 15.5, 0.5, NHUADEN); nhan(g, "5 V DC  10 A", ...B(x, 22.5), M + 15.54, 12, 3, "#232528", "#c9ccd0"); led(g, ...B(x + 5, 42.5), M, chat(0x6a2a26, 0.4)); } ic(g, ...B(x - 1, 36.5), 6.4, 4.4, M, 3.4, 2); smd(g, ...B(x + 5.6, 36.5), M, true); smd(g, ...B(x - 6, 41.5), M); }
    bo(g, ...B(4, 46), M, ...B(22, 71.5), M + 0.8, 0.2, chat(0x101113, 0.5)); bo(g, ...B(4.6, 52), M + 0.8, ...B(21.4, 71), M + 3.2, 0.4, KIM); nhan(g, "ESP32-S3-WROOM-1U", ...B(13, 60), M + 3.23, 14, 2.4, "#c9ccd0", "#333"); bo(g, ...B(13.8, 78.6), M, ...B(20.2, 81.4), M + 6.4, 0.3, VANG); for (const [y0, y1, d, n] of [[81, 90.6, 5.4, 24], [83, 85.2, 8, 6]]) v.them(g, new THREE.CylinderGeometry(d / 2, d / 2, y1 - y0, n), VANG, V(...B(17, (y0 + y1) / 2), M + 3.6)); v.them(g, new THREE.CylinderGeometry(1.5, 1.5, 0.1, 16), DEN, V(...B(17, 90.62), M + 3.6));
    for (const y of YH) { khoi(g, xh(0) - 1.3, y - 1.25, M, xh(19) + 1.3, y + 1.25, M + 3.5, DEN); for (let i = 0; i < 20; i++) khoi(g, xh(i) - 0.5, y - 0.5, M + 3.5, xh(i) + 0.5, y + 0.5, M + 3.53, VANG); }
    for (const x of [30.5, 38]) { bo(g, ...B(x - 3, 82), M, ...B(x + 3, 88), M + 3.4, 0.3, KIM); tru(g, ...B(x, 85), M + 3.4, M + 4.4, 3.4, TRANG, 16); } bo(g, ...B(43, 79), M, ...B(51.6, 87.6), M + 4, 0.4, NHUADEN); tru(g, ...B(47.3, 83.3), M + 4, M + 4.05, 2, KIM, 16);
    bo(g, ...B(53.6, 79), M, ...B(62.6, 88.6), M + 3.2, 0.9, KIM); khoi(g, ...B(54.6, 88.4), M + 0.9, ...B(61.6, 88.75), M + 2.4, DEN); for (let i = 0; i < 4; i++) led(g, ...B(66 + i * 3, 83), M, chat([0xeceae0, 0xe23b2e, 0x2f6fd0, 0x39b54a][i], 0.4));
    bo(g, ...B(88.4, 42.5), M, ...B(95, 62), M + 10, 0.3, DEN); bo(g, ...B(78, 45), M, ...B(86.4, 53.6), M + 5, 0.8, chat(0x55585d, 0.5)); tuHoa(g, ...B(73.6, 47), M, 6, 6); tuHoa(g, ...B(83.8, 67), M, 8, 9); ic(g, ...B(103.5, 48.6), 9.6, 6.4, M, 2.4, 8); ic(g, ...B(99, 60), 4.6, 3.6, M, 1.6, 4); ic(g, ...B(80.5, 58), 4.6, 3.6, M, 1.6, 4); ic(g, ...B(58.6, 46.6), 8, 3.6, M, 1.6, 7); ic(g, ...B(39, 48.5), 6, 3.4, M, 1.7, 3); tru(g, ...B(97.5, 72), M, M + 4, 4, TRANG, 16); for (let i = 0; i < 12; i++) smd(g, ...B(26 + (i % 6) * 3.4, 78.2 + Math.floor(i / 6) * 1.9), M); chan(g, ...B(110.5, 72.4), M, 3, 1, true); }
  // ---- Relay CH1: vỏ trong để thấy tiếp điểm ----
  let canRelay; const denRelay = new THREE.MeshStandardMaterial({ color: 0x4a1512, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 0 });
  { const g = phan.relay = nhom("trong.relay"), x = xr(0), y = BY + 13, vo = new THREE.MeshStandardMaterial({ color: 0x2b6cc4, roughness: 0.15, transparent: true, opacity: 0.36, depthWrite: false }); led(g, x + 5, BY + 42.5, M, denRelay);
    const h = bo(g, x - 7.7, y, M, x + 7.7, y + 19, M + 15.5, 0.8, vo); h.castShadow = false; h.renderOrder = 3; khoi(g, x - 7.5, y + 0.2, M, x + 7.5, y + 18.8, M + 1.2, NHUADEN);
    for (let i = 0; i < 9; i++) tru(g, x, y + 12.6, M + 1.6 + i * 0.95, M + 2.45 + i * 0.95, 8.6, chat(0xb8692e, 0.35, 0.7)); tru(g, x, y + 12.6, M + 1.4, M + 10.8, 4, KIM);
    canRelay = nhom(null, g); canRelay.userData.giu = true; canRelay.position.copy(V(x, y + 17.6, M + 12.4)); v.them(canRelay, new THREE.BoxGeometry(8.6, 13, 0.8), KIM, new THREE.Vector3(0, 6.2, 0)); v.them(canRelay, new THREE.BoxGeometry(2.4, 5, 0.4), chat(0xc98642, 0.3, 0.8), new THREE.Vector3(0, 13.6, -0.2)); tru(g, x, y + 2.6, M + 1.2, M + 10.2, 1.8, VANG); }
  // ---- Đồng hồ DS3231 ----
  { const g = module("dongho", 133, 8, 155, 46, 0x1d4f91, [["DS3231", 148.4, 38.4, 9, 1.8], ...chuChan("dongho", 0, -2.5)]); tru(g, 144, 24, M, M + 1.6, 22, KIM, 36); tru(g, 144, 24, M + 1.6, M + 4.6, 20, chat(0xd4d7da, 0.25, 0.9), 40); nhan(g, "CR2032", 144, 22, M + 4.65, 11, 3, "#d4d7da", "#666"); nhan(g, "+", 144, 27.5, M + 4.65, 4, 4, "#d4d7da", "#666"); khoi(g, 142, 11.6, M + 4.4, 146, 16, M + 5.2, KIM); ic(g, 139.4, 38.6, 5, 3, M, 1.6, 4); chan(g, 144, 45, M, 4); }
  // ---- Mạng W5500 ----
  { const g = module("mang", 133, 66, 161, 121, 0x9c2b2b, [["W5500", 138.2, 79.4, 7, 1.8], ...chuChan("mang", 0, 2.5, 0.82)]); chan(g, 145.8, 69.8, M, 8, 1, false, 2.2); ic(g, 147, 84, 7, 7, M, 1.4, 8, "W5500", true); bo(g, 154, 79, M, 158, 82, M + 1.4, 0.5, KIM); for (let i = 0; i < 6; i++) smd(g, 138.5 + i * 3.4, 92.5, M, true);
    bo(g, 139, 99, M, 155, 121.4, M + 13.4, 0.4, KIM); khoi(g, 141, 121.3, M + 2, 153, 121.6, M + 10.6, DEN); for (const [x, m] of [[140.6, 0x39b54a], [152, 0xe0a020]]) khoi(g, x, 121.35, M + 11, x + 1.6, 121.65, M + 12.4, chat(m, 0.4)); }
  // ---- PCB chuyển đổi: cắm xuống hai hàng lỗ của bo relay và chân đực của hai module, dây ra bằng đầu JST XH. Bản phác, chưa vẽ mạch ----
  const ZP = 17.6, ZT = ZP + 1.6, JST = [["cua", "CỬA", 47, 1, 8], ["den", "ĐÈN", 54.8, 1, 9], ["nut", "NÚT", 62.6, 0, 6], ["bao", "ĐIỆN", 70.4, 1, 6]];   // [dây, chữ in, y, hàng, thứ tự chân]
  { const g = phan.pcb = nhom("trong.pcb"), s = new THREE.Shape(), XANH = 0x17553a, X0 = 32, Y0 = 42.5, X1 = 164.5, Y1 = 86;
    [[X0, 61], [131.8, 61], [131.8, Y0], [X1, Y0], [X1, 79.5], [88, 79.5], [88, Y1], [X0, Y1]].forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x - W / 2, L / 2 - y)); s.closePath(); tam(g, s, ZP, ZT, chat(XANH, 0.5));
    const moi = (x, y) => { tru(g, x, y, ZT, ZT + 0.06, 1.7, VANG, 14); tru(g, x, y, ZT, ZT + 0.5, 0.8, KIM, 8); };
    for (const y of YH) { khoi(g, xh(0) - 1.27, y - 1.25, ZP - 2.5, xh(19) + 1.27, y + 1.25, ZP, DEN); for (let i = 0; i < 20; i++) { khoi(g, xh(i) - 0.32, y - 0.32, M + 3.5, xh(i) + 0.32, y + 0.32, ZP - 2.5, VANG); moi(xh(i), y); } }
    for (const c of Object.values(CHAN)) { const ps = Object.values(c), x = ps.map((p) => p[0]), y = ps[0][1]; khoi(g, Math.min(...x) - 1.2, y - 1.25, M + 2.5, Math.max(...x) + 1.2, y + 1.25, ZP, DEN); ps.forEach((p) => moi(...p)); }
    for (const x of [136, 149]) { tru(g, x, 57, 2.2, ZP, 5, VANG, 6); tru(g, x, 57, ZT, ZT + 1.6, 5, KIM); tru(g, x, 57, ZT + 1.6, ZT + 1.62, 2.2, DEN, 6); }
    const t = vaiAnh(X1 - X0, Y1 - Y0, (c) => { c.translate(-X0, -Y0); c.fillStyle = "#f4f4ee"; chuVua(c, "PCB CHUYỂN ĐỔI  RELAY-6CH", 62, 68.8, 46, 2.5); chuVua(c, "DS3231", 144, 48.6, 12, 2); chuVua(c, "W5500", 145.8, 66.6, 12, 2); chuVua(c, "1", xh(0), 67.6, 3, 2); chuVua(c, "1", xh(0), 79.9, 3, 2); }, 18);
    const o = v.them(g, new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, depthWrite: false }), V((X0 + X1) / 2, (Y0 + Y1) / 2, ZT + 0.05)); o.castShadow = false;
    for (const [, ten, y] of JST) { const m = chat(0xf0ebdc, 0.55); bo(g, 155, y - 3.7, ZT, 164, y + 3.7, ZT + 6, 0.3, m); khoi(g, 163.9, y - 2.95, ZT + 0.8, 164.05, y + 2.95, ZT + 5.4, DEN); nhan(g, ten, 159.4, y, ZT + 6.03, 7.6, 2.8, "#f0ebdc", "#1b1c1f"); } }

  // ---- Cút nối và cầu chì ----
  const YC5 = 116 + D, xcut = (x0, i) => x0 + 2.9 + i * 5.8, C12 = 17, CGND = 51.8, XCHI = 89.5, XCHI3 = 10;   // lỗ cút, bước 5,8; hai cầu chì. Mép trái chừa 4 mm cho dây relay. Cút +12 V quay miệng lên máng, cút GND quay miệng xuống phía cáp
  { const g = phan.bo = nhom("trong.bo");
    for (const [x0, t, y] of [[C12, "+12 V", (a) => YC5 + a], [CGND, "GND", (a) => YC5 + 18.5 - a]]) { for (const x of [x0 + 4, x0 + 25]) khoi(de, x - 1.5, Math.min(y(18.5), y(21)), 2.2, x + 1.5, Math.max(y(18.5), y(21)), 14, IN); bo(g, x0, YC5, 11, x0 + 29, YC5 + 18.5, 19.3, 1, chat(0xd5d8da, 0.3, 0, { transparent: true, opacity: 0.82 }));
      for (let i = 0; i < 5; i++) { bo(g, xcut(x0, i) - 2.3, Math.min(y(5.6), y(17.6)), 18.9, xcut(x0, i) + 2.3, Math.max(y(5.6), y(17.6)), 21.1, 0.6, chat(0xe8760c, 0.5)); const o = tru(g, 0, 0, 0, 2.2, 2.4, DEN, 12); o.rotation.x = 0; o.position.copy(V(xcut(x0, i), y(0.9), 14)); } nhan(g, t, x0 + 14.5, y(3), 19.35, 16, 4); }
    for (const [x, t] of [[XCHI3, "3 A"], [XCHI, "1 A"]]) { const doc = (y0, y1, d, m) => { const o = tru(g, 0, 0, 0, y1 - y0, d, m, 20); o.rotation.x = 0; o.position.copy(V(x, (y0 + y1) / 2 + D, 6.6)); }; doc(118, 140, 6.4, chat(0xdfe8ec, 0.15, 0, { transparent: true, opacity: 0.35, depthWrite: false })); doc(120, 138, 0.5, chat(0x8a4b12, 0.4)); doc(117, 122, 6.6, NHUADEN); doc(136, 141, 6.6, NHUADEN); nhan(g, t, x, 129 + D, 10, 6, 3.6); } }
  // ---- Nút 16 mm có đèn bên trong, bắt trên giá in liền đáy và ló qua lỗ nắp, nên mở nắp không kéo theo dây. Cỡ theo Adafruit 1440: dài 29,4, thân ren 15, mặt 18 mm; vị trí bốn chân là minh hoạ ----
  const denLed = new THREE.MeshStandardMaterial({ color: 0x39b54a, roughness: 0.3, emissive: 0x39b54a, emissiveIntensity: 0.9 }), XN = 185, YN = 34, YCHAN = 35, CHAN_NUT = { den: [180.5, 183], nut: [187, 189.5] };
  { const g = phan.nut = nhom("trong.nut"); tam(de, lo(chuNhat(174.8, 21.8, 195.6, 46.2, 2), XN, YN, 7.8), 33, 35, IN); for (const x of [177, 193.4]) for (const y of [24, 44]) tru(de, x, y, 2.2, 33, 4, IN);
    tru(g, XN, YN, 16.3, 35, 15, NHUADEN, 40); tru(g, XN, YN, 30, 33, 19, DEN, 6); tru(g, XN, YN, 35, 39.4, 18, DEN, 48); tru(g, XN, YN, 39.4, 41, 13, denLed, 48);
    for (const x of Object.values(CHAN_NUT).flat()) khoi(g, x - 0.9, YCHAN - 0.25, 11.6, x + 0.9, YCHAN + 0.25, 16.3, KIM); }

  // ---- Dây trong hộp: đi vuông góc như dây thật được nắn ----
  function vuong(ps, r = 4) { const c = new THREE.CurvePath(), q = ps.map((p) => V(...p)); let a = q[0]; for (let i = 1; i < q.length; i++) { if (i === q.length - 1) { c.add(new THREE.LineCurve3(a, q[i])); break; } const t = q[i].clone().sub(a).normalize(), n = q[i + 1].clone().sub(q[i]), k = Math.min(r, q[i].distanceTo(a) * 0.49, n.length() * 0.49); n.normalize(); const x = q[i].clone().addScaledVector(t, -k), y = q[i].clone().addScaledVector(n, k); c.add(new THREE.LineCurve3(a, x)); c.add(new THREE.QuadraticBezierCurve3(x, q[i].clone(), y)); a = y; } return c; }
  const DO12 = 0xc6281e, DEND = 0x1b1c1f, M4 = [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec], AM = 0x50555c;   // AM: dây GND tín hiệu, xám đậm để còn thấy trên bo đen
  const day = {}, bo_ = (id) => (day[id] ??= nhom("trong.day." + id)), ghi = (id, luoi) => { luoi.userData.day = "trong.day." + id; return luoi; };
  /** Một sợi dây. id: "bó/sợi", chú thích ở wires.js. chinh: đường này cũng là đường cho hạt điện chạy. */
  function soi(id, mau, r, ps, chinh = false) { const c = vuong(ps, 2.2), b = id.split("/")[0]; if (chinh) CONG[b] = c; ghi(id, v.them(bo_(b), new THREE.TubeGeometry(c, Math.ceil(c.getLength() / 0.9), r, 8), chat(mau, 0.55))); }
  // Đường đồng trên PCB: đoạn ngang ở mặt trên, đoạn dọc ở mặt dưới nên chỉ thấy lỗ via. Nguồn 3,3 V và GND đi bằng mảng đồng
  const DONG = chat(0x6fc795, 0.45, 0.2);
  [["mang", 0, 19, CHAN.mang.SCK[0]], ["mang", 0, 18, CHAN.mang.MOSI[0]], ["mang", 0, 5, CHAN.mang.RST[0]], ["mang", 0, 4, CHAN.mang.INT[0]], ["mang", 0, 3, CHAN.mang.MISO[0]], ["mang", 1, 5, CHAN.mang.CS[0]], ["gio", 1, 13, 136.2], ["gio", 1, 14, 137.4], ...JST.map(([id, , , h, i]) => [id, h, i, 154])].forEach(([id, hang, i, x], k) => {
    const g = bo_(id), y = 71.4 + k * 0.62, x0 = xh(i); ghi(`${id}/dong-${HANG[hang][i]}`, khoi(g, x0, y - 0.15, ZT, x, y + 0.15, ZT + 0.05, DONG)); for (const a of [x0, x]) tru(g, a, y, ZT, ZT + 0.08, 0.62, VANG, 10); });
  // Cáp bấm sẵn: phích JST, hai sợi, rồi ống lưới. Sợi tín hiệu theo màu nhóm, GND xám đậm
  const LUOI = vaiAnh(4, 4, (c) => { c.fillStyle = "#26282b"; c.fillRect(0, 0, 4, 4); c.strokeStyle = "#62676d"; c.lineWidth = 0.45; for (const d of [-4, 0, 4]) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 4, 4); c.moveTo(d + 4, 0); c.lineTo(d, 4); c.stroke(); } }, 16);
  const ZJ = ZT + 3, XB = 170.4;
  function cap(id, mau, ps, dau2) { const g = bo_(id), y = JST.find((j) => j[0] === id)[2]; bo(g, 162, y - 2.8, ZT + 0.9, 168.6, y + 2.8, ZT + 5.2, 0.4, TRANG);
    for (const k of [0, 1]) { const ten = id + (k ? "/gnd" : "/tin"); soi(ten, k ? AM : mau, 0.5, [[168.4, y + (k ? 1.25 : -1.25), ZJ], [XB - 0.6, y + (k ? 0.55 : -0.55), ZJ], [XB + 0.6, y + (k ? 0.5 : -0.5), ZJ]]); soi(ten, k ? AM : mau, 0.5, dau2(k)); }
    const c = vuong([[XB, y, ZJ], ...ps], 3), t = LUOI.clone(), d = c.getLength(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(d / 2.4, 3); t.needsUpdate = true;
    v.them(g, new THREE.TubeGeometry(c, Math.ceil(d / 0.9), 1.2, 12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); for (const [a, b] of [[0, 2.4 / d], [1 - 2.4 / d, 1]]) v.them(g, new THREE.TubeGeometry(new THREE.LineCurve3(c.getPointAt(a), c.getPointAt(b)), 1, 1.4, 12), DEN); }
  /** Kẹp giữ dây bắt vào đáy hộp. ngang: dây chạy theo x. */
  function kep(id, x, y, ngang = false) { const g = bo_(id), b = (a, c, z0, z1, m) => (ngang ? bo(g, x - c, y - a, z0, x + c, y + a, z1, 0.4, m) : bo(g, x - a, y - c, z0, x + a, y + c, z1, 0.4, m)); b(4.6, 2, 2.2, 3.3, NHUADEN); b(1.9, 2, 2.2, 6, NHUADEN); for (const d of [-3.3, 3.3]) tru(g, ngang ? x : x + d, ngang ? y + d : y, 3.3, 3.8, 1.9, KIM, 14); }
  const ZD = 4, XD = 172.4;   // ZD, XD: cáp nằm sát đáy, trong rãnh giữa module và giá nút
  cap("cua", 0xf4f3ee, [[XD, 47, ZJ], [XD, 47, ZD], [XD, 5.3, ZD], [140.5, 5.3, ZD], [140.5, 5.3, 11], [140.5, 3, 11]], (k) => [[140 + k, 3.4, 11], [140 + k, 1, 11]]); kep("cua", XD, 34); kep("cua", XD, 15);
  for (const [id, mau, y] of [["den", 0x93d998, 54.8], ["nut", 0x2b9a44, 62.6]]) { const [a, b] = CHAN_NUT[id], x = (a + b) / 2;
    cap(id, mau, [[x, y, ZJ], [x, 50, ZJ]], (k) => { const c = k ? b : a; return [[c, 50.6, ZJ], [c, 46, ZJ], [c, 46, 8], [c, YCHAN, 8], [c, YCHAN, 12.4]]; }); }
  ghi("den/tro", v.them(bo_("den"), new THREE.TubeGeometry(new THREE.LineCurve3(V(CHAN_NUT.den[0], 43.6, 8), V(CHAN_NUT.den[0], 37.4, 8)), 1, 1.1, 12), DEN));   // trở 220 Ω của đèn trong ống co nhiệt
  cap("bao", 0xe0c020, [[XD, 70.4, ZJ], [XD, 70.4, ZD], [XD, 125, ZD], [112, 125, ZD], [112, 108, ZD], [105, 108, ZD], [103, 108, 5], [68, 108, 5]], (k) => [[68.6, 107.5 + k, 5], [64, 107.5 + k, 5]]); kep("bao", XD, 84); kep("bao", XD, 112); kep("bao", 126, 125, true);
  // 12 V: nguồn, cầu chì 3 A, cút +12 V; từ cút ra bo, relay và cầu chì 1 A
  // Trong máng: dây vào ra qua khe ở xk(i), z từ 5 trở lên
  const YG = YC5 + 17.5, xk = (i) => xcut(C12, 0) + i * 5.8, hc = (i, y) => [[xcut(C12, i), YC5 + 1, 14], [xcut(C12, i), y, 14]], DUOI = BY + 89.6, xP = BX + 80.95, xN = BX + 86.05;
  soi("nguon/12v", DO12, 0.8, [[46.2, 151 + D, 8], [46.2, 145 + D, 7], [46.2, 145 + D, 4], [XCHI3, 145 + D, 4], [XCHI3, 142.5 + D, 6.6], [XCHI3, 140.5 + D, 6.6]]);
  // Cút +12 V, từ trái: cầu chì 3 A, relay, bo, cầu chì 1 A. Mỗi dây một làn trong máng nên lồng nhau, không cắt nhau
  soi("12v/chi", DO12, 0.8, [[XCHI3, 117.5 + D, 6.6], [XCHI3, 121, 6.6], [XCHI3, 121, 14], [xk(0), 121, 14], [xk(0), YC5 + 1, 14]]);
  soi("12v/bo", DO12, 0.8, [...hc(2, 105.6), [xk(12), 105.6, 14], [xk(12), 101.4, 12], [xP, 100.2, 10.2], [xP, DUOI - 0.5, 10.2]], true);
  // GND của bo: làn riêng trong máng, xuống qua khe giữa hai cút rồi vòng vào lỗ đầu của cút GND
  soi("12v/gnd", DEND, 0.8, [[xcut(CGND, 0), YG, 14], [xcut(CGND, 0), 155.5, 14], [xcut(CGND, 0), 155.5, 6], [49.7, 155.5, 6], [49.7, 110.9, 6], [49.7, 110.9, 14], [xk(13), 110.9, 14], [xk(13), 101.4, 12], [xN, 100.2, 10.2], [xN, DUOI - 0.5, 10.2]]);
  soi("nguon/gnd", DEND, 0.8, [[50.5, 151 + D, 8], [50.5, 159.5, 8], [xcut(CGND, 1), 159.5, 8], [xcut(CGND, 1), 156, 14], [xcut(CGND, 1), YG, 14]]);
  // Relay CH1: cực giữa là COM, cực trái là NO. Hai dây chồng nhau dọc mép trái, ôm sát đáy hộp; dây NO đi thẳng xuống cáp KHOÁ, không qua máng
  soi("relay-tai/com", DO12, 0.7, [...hc(1, 114), [3.7, 114, 14], [3.7, 114, 5.8], [3.7, 4.4, 5.8], [xcoc(0, 1), 4.4, 5.8], [xcoc(0, 1), 4.4, 10.2], [xcoc(0, 1), BY + 0.5, 10.2]]);
  soi("relay-tai/no", 0x8f1d1d, 0.7, [[xcoc(0, 0), BY + 0.5, 10.2], [xcoc(0, 0), 6, 10.2], [xcoc(0, 0), 6, 4.2], [3.7, 6, 4.2], [3.7, 148 + D, 4.2], [29.5, 148 + D, 4.2], [29.5, 151 + D, 8]], true);
  for (const y of [25, 58, 92]) { bo(bo_("relay-tai"), 2.3, y - 2, 2.2, 8, y + 2, 3.2, 0.3, NHUADEN); bo(bo_("relay-tai"), 2.3, y - 2, 2.2, 5.1, y + 2, 7.4, 0.4, NHUADEN); tru(bo_("relay-tai"), 6.6, y, 3.2, 3.7, 1.9, KIM, 14); } bo(bo_("relay-tai"), 13, 3, 2.2, 17, 7.2, 7.4, 0.4, NHUADEN);
  // GND của khoá luồn sát đáy, dưới ba lõi của cáp NGUỒN: chỗ duy nhất hai cáp phải cắt nhau
  soi("khoa/gnd", DEND, 0.7, [[33.5, 151 + D, 8], [33.5, 147.5 + D, 3.6], [xcut(CGND, 2), 147.5 + D, 3.6], [xcut(CGND, 2), 157, 3.6], [xcut(CGND, 2), 157, 14], [xcut(CGND, 2), YG, 14]]);
  // Bốn lõi ra hộp ngoài: 12 V qua cầu chì 1 A, GND, rồi A và B vào cọc RS-485 của bo
  soi("ngoai/chi", DO12, 0.7, [...hc(3, 113.4), [XCHI, 113.4, 14], [XCHI, 113.4, 6.6], [XCHI, 117.5 + D, 6.6]]);
  soi("ngoai/12v", M4[0], 0.7, [[XCHI, 140.5 + D, 6.6], [XCHI, 142.8 + D, 6.6], [78.7, 142.8 + D, 6.6], [78.7, 148 + D, 6.6]]);
  soi("ngoai/gnd", M4[1], 0.7, [[77.1, 148 + D, 6.6], [77.1, 159, 6.6], [xcut(CGND, 4), 156, 14], [xcut(CGND, 4), YG, 14]]);
  for (const [i, x, y] of [[0, 80.2, 145 + D], [1, 81.8, 146.8 + D]]) { const xa = BX + 93.85 + i * 5.1; soi("rs485/" + "ab"[i], M4[2 + i], 0.65, [[xa, DUOI - 0.5, 10.2], [xa, 102, 10.2], [xa, 105, 7], [xa, 114, 7], [xa, 118, 4], [xa, y, 4], [x, y, 4], [x, 148.4 + D, 6.6]], !i); }
  kep("nguon", 20, 146.5 + D, true); kep("rs485", 94, 145.9 + D, true);
  // Báo mất điện (GPIO9): hai trở chia áp nằm trong ống co nhiệt, trước cáp bấm sẵn
  soi("bao/12v", 0xe0c020, 0.5, [[47.9, 151 + D, 7], [47.9, 148 + D, 6], [47.9, 108, 6], [52, 108, 5]], true);
  { const o = ghi("bao/tro", tru(bo_("bao"), 0, 0, 0, 14, 3, DEN, 16)); o.rotation.set(0, 0, Math.PI / 2); o.position.copy(V(58, 108, 5)); }
  // Cáp ra ngoài: vỏ cáp qua thanh lược, nhãn kẹp trên cáp; "HỘP NGOÀI" chui qua lỗ lưng
  function ra(id, ten, x, vo) { const g = bo_(id), ngoai = id === "ngoai"; CONG[id] = vuong(ngoai ? [[x, 145 + D, 7], [x, 147 + D, 6], [x, 147 + D, -20]] : [[x, 149 + D, 9], [x, 171 + D, 11]]); v.them(g, new THREE.TubeGeometry(vuong(ngoai ? [[x, 147 + D, 7.5], [x, 147 + D, -20]] : [[x, 150 + D, 9], [x, 156 + D, 11], [x, 171 + D, 11]]), 60, 2.9, 12), chat(vo, 0.6)); nhan(g, ten, x, (ngoai ? 154 : 158.4) + D, 14.4, ngoai ? 17 : 13, 3.6, "#f2c230"); }
  ra("khoa", "KHOÁ", 31.5, 0x5b3a22); ra("nguon", "NGUỒN", 48.5, 0x2a2c30); ra("ngoai", "HỘP NGOÀI", 79, 0x5d7f9c);
  v.them(bo_("cua"), new THREE.TubeGeometry(vuong([[140.5, 4, 11], [140.5, -7, 11]]), 12, 2.2, 12), chat(0xe5e4de, 0.6)); nhan(day.cua, "CỬA", XD, 24, 6.2, 2.8, 7.6, "#f2c230");
  // Máng răng lược cho dây 12 V: đế bắt hai vít đầu chìm, hai thành xẻ khe cho dây rẽ ra, nắp vẽ trong để thấy dây
  const mang = nhom("trong.mangday"), XM = 11.4, XM1 = XM + 88, ZM = 27.2, NAPMANG = chat(0xe4edf1, 0.2, 0, { transparent: true, opacity: 0.28, depthWrite: false });
  khoi(mang, XM, MY0, 2.2, XM1, MY1, 3.4, TRANG); for (const y of [MY0, MY1 - 1.2]) { khoi(mang, XM, y, 3.4, XM1, y + 1.2, 5, TRANG); khoi(mang, XM, y, 5, xk(-1) - 1.7, y + 1.2, ZM - 1.6, TRANG); for (let i = -1; i < 14; i++) khoi(mang, xk(i) + 1.7, y, 5, Math.min(xk(i) + 4.1, XM1), y + 1.2, ZM - 1.6, TRANG); }
  for (const x of [xk(0) + 2.9, xk(11) + 2.9]) { tru(mang, x, MY0 + RM / 2, 3.4, 3.48, 5.6, KIM); tru(mang, x, MY0 + RM / 2, 3.48, 3.5, 2.4, DEN, 6); }
  { const n = bo(mang, XM, MY0 - 0.5, ZM - 1.6, XM1, MY1 + 0.5, ZM, 0.4, NAPMANG); n.castShadow = false; n.renderOrder = 3; }
  { const g = day.lan = nhom("trong.day.lan"); bo(g, 141.4, 118, 9, 152.6, 138, 17, 0.6, chat(0xdfe8ec, 0.2, 0, { transparent: true, opacity: 0.75 })); CONG.lan = vuong([[147, 137, 13], [147, 145, 13], [163, 145, 13], [163, 171 + D, 13]]); v.them(g, new THREE.TubeGeometry(CONG.lan, 30, 2.8, 12), chat(0x6b7078, 0.6)); }

  // ---- Nắp che của bo: dáng và tem theo ảnh vỏ của hãng, hạ thấp cho vừa hộp, bắt vào bốn lỗ ốc của bo. Cạnh phải hở cho dây ra ----
  const cheBo = nhom("trong.kit");
  { const z = 29.4, m = chat(0x1b1c1e, 0.6), TEM = [12, 13, 98.4, 57], s = new THREE.Shape(), P = (x, y) => [BX + x - W / 2, L / 2 - BY - y];
    [[0, 0], [15, 0], [15, 11.3], [109, 11.3], [109, 0], [122, 0], [122, 88], [108, 88], [108, 71.2], [11, 71.2], [11, 88], [0, 88]].forEach(([x, y], i) => (i ? s.lineTo(...P(x, y)) : s.moveTo(...P(x, y)))); s.closePath();
    tam(cheBo, s, z, z + 1.6, m, 0.5); const B = (x0, y0, z0, x1, y1) => bo(cheBo, BX + x0, BY + y0, z0, BX + x1, BY + y1, z + 0.4, 0.4, m);
    for (const [x0, y0, x1, y1] of [[0.3, 0.3, 14.7, 11.5], [109.3, 0.3, 121.7, 11.5], [0.3, 71, 10.7, 87.7], [108.3, 75.4, 121.7, 87.7]]) B(x0, y0, M + 0.2, x1, y1);
    B(0.3, 9, M + 0.2, 1.7, 79); B(12, 11.5, M + 11, 112, 12.7); B(120, 9, M + 0.2, 121.5, 50);
    for (const [x, y] of [[4.5, 4.5], [117.5, 4.5], [4.5, 83.5], [117.5, 83.5]]) { tru(cheBo, BX + x, BY + y, z + 1.55, z + 1.63, 6, DEN); tru(cheBo, BX + x, BY + y, z + 1.6, z + 1.9, 4.4, KIM); tru(cheBo, BX + x, BY + y, z + 1.9, z + 1.92, 2, DEN, 6); }
    const LUC = "#6fd23c", t = vaiAnh(TEM[2], TEM[3], (c, w, h) => {
      c.fillStyle = "#0c0d0e"; c.fillRect(0, 0, w, h); c.translate(-TEM[0], -TEM[1]); c.lineWidth = 0.3;
      const gach = (mau, ...ps) => { c.strokeStyle = mau; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
      for (let k = 0; k < 6; k++) { const a = 16.3 + k * 15.24, b = 5.08; c.strokeStyle = "#f2f2ee";   // ba cọc NO, COM, NC và hình tiếp điểm
        for (let i = 0; i < 3; i++) { c.strokeRect(a + i * b + 0.15, 14, b - 0.3, 4.6); c.beginPath(); c.arc(a + (i + 0.5) * b, 16.3, 1, 0, 7); c.stroke(); }
        gach(LUC, [a + b * 0.5, 19.2], [a + b * 0.5, 21.6], [a + b * 0.95, 21.6]); gach(LUC, [a + b * 1.5, 19.2], [a + b * 1.5, 20.6], [a + b * 2.2, 22.6]); gach(LUC, [a + b * 2.5, 19.2], [a + b * 2.5, 21.6], [a + b * 2.1, 21.6]);
        c.fillStyle = "#f2f2ee"; chuVua(c, "CH" + (k + 1), a + 7.62, 25.6, 12, 3.4, 500); }
      c.fillStyle = "#fafaf7"; chuVua(c, "ESP32-S3-Relay-6CH", 61, 34, 66, 6.6, 700);
      c.fillStyle = LUC; for (const [x0, x1, y] of [[27, 93, 39.4], [95, 29, 41.2]]) { const d = Math.sign(x1 - x0); c.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), 0.8); c.beginPath(); c.moveTo(x1 + d * 3, y + 0.4); c.lineTo(x1 - d, y - 0.7); c.lineTo(x1 - d, y + 1.5); c.fill(); }
      c.fillStyle = "#fafaf7"; c.beginPath(); c.roundRect(32, 45, 10, 10, 2.6); c.fill(); chuVua(c, "WAVESHARE", 45, 48, 48, 6.4, 800, "left"); chuVua(c, "share awesome hardware", 45, 53.2, 48, 3.3, 500, "left"); c.fillStyle = "#0c0d0e"; chuVua(c, "W", 37, 50.3, 8, 6.4, 800);
      for (const [x0, x1, chu, nut] of [[13, 25, "ANT", ["Y"]], [25.6, 34, "BOOT", ["B"]], [34.6, 42, "RESET", ["R"]], [42.6, 52, "BUZZER", ["♪"]], [52.6, 63.4, "USB", ["C"]], [63.9, 67.1, "RGB", ["✳"]], [67.4, 70.6, "PWR", ["ϟ"]], [70.9, 74.1, "RXD", ["↓"]], [74.4, 77.6, "TXD", ["↑"]], [78.1, 89.4, "DC 7~36V", ["+", "−"]], [90, 109, "RS485", ["A+", "B−", "⏚"]]]) {
        const g = (x0 + x1) / 2, n = nut.length; c.fillStyle = LUC; c.fillRect(x0, 57, x1 - x0, 12); c.fillStyle = "#0c0d0e"; chuVua(c, chu, g, 59.9, x1 - x0 - (x1 - x0 < 4 ? 0.3 : 1.2), 2.7, 700);
        nut.forEach((u, i) => { const x = g + (i - (n - 1) / 2) * 5.1; c.fillStyle = "#0c0d0e"; c.beginPath(); c.arc(x, 65.4, Math.min(1.9, (x1 - x0) / 2 - 0.2), 0, 7); c.fill(); c.fillStyle = LUC; chuVua(c, u, x, 65.5, Math.min(3, x1 - x0 - 0.8), 2.5, 700); }); }
    }, 18), o = v.them(cheBo, new THREE.PlaneGeometry(TEM[2], TEM[3]), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }), V(BX + TEM[0] + TEM[2] / 2, BY + TEM[1] + TEM[3] / 2, z + 1.64)); o.castShadow = false; }

  // ---- Hai nắp ----
  const nap = nhom("trong.vo"), TR = chat(0xefeee8, 0.65);
  { const s = lo(chuNhat(0, 0, W, MY1 + 2.5, 10), XN, YN, 9.4); for (let i = -2; i < 3; i++) for (let j = -1; j < 2; j++) lo(s, BX + 47.3 + i * 2.2, BY + 83.3 + j * 2.2, 0.6); tam(nap, s, H, H + 2.2, TR, 0.6); tam(nap, chuNhat(0, MY1 + 3.1, W, L, 10), H, H + 2.2, TR, 0.6);
    for (const [x, y] of GOC4) { tru(nap, x, y, H + 2.2, H + 2.5, 5, KIM); tru(nap, x, y, H + 2.5, H + 2.52, 2.4, DEN, 6); } }
  gop(goc);
  function dat() { nap.position.z = 150 * st.mo; nap.visible = st.mo < 0.98; cheBo.position.z = 70 * st.bo; cheBo.visible = st.bo < 0.98; canRelay.rotation.x = 0.16 * (1 - st.relay) ; denRelay.emissiveIntensity = 1.4 * st.relay; }
  return { goc, st, dat, V, phan, day, CONG, nap, mang, denLed, de };
}
