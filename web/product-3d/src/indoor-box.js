// Hộp trong nhà theo bản phác docs/specs/2026-12-30-ghep-noi-hop-trong-nha.html: module rời, dây vặn cọc, không có PCB riêng.
import * as THREE from "three";
import { createShapeKit, chat, gop, KIM, VANG, DEN, IC, TRANG, NHUADEN, XANHCOC, DO } from "./shapes.js";

const W = 156, L = 164, H = 36, Z = 5, M = Z + 1.6;
export function createIndoorBox() {
  const goc = new THREE.Group(); goc.userData.phan = "trong"; const v = createShapeKit(goc, W, L), { V, nhom, khoi, bo, tru, chuNhat, lo, tam, nhan, mach, ic, coc, chan, smd, tuHoa, led } = v;
  const VO = chat(0xdcdad3, 0.7), IN = chat(0xcfcdc6, 0.75), st = { mo: 0, relay: 0 }, CONG = {}, phan = {};
  // ---- Vỏ ----
  const de = nhom("trong.vo");
  { tam(de, lo(chuNhat(0, 0, W, L, 10), 62, 147, 6), 0, 2.2, VO, 0.5); const t = chuNhat(0, 0, W, L, 10); t.holes.push(chuNhat(2.2, 2.2, W - 2.2, L - 2.2, 8)); tam(de, t, 2.2, H, VO);
    khoi(de, 47.6, 11, 2.2, 49.2, 38, 24, IN); khoi(de, 47.6, 45, 2.2, 49.2, 100, 24, IN); khoi(de, 2.2, 110, 14, 117, 111.6, H - 3, IN); khoi(de, 117, 110, 24, W - 2.2, 111.6, H - 3, IN);
    for (let i = 0; i < 24; i++) khoi(de, 6 + i * 6.1, 151, 2.2, 9 + i * 6.1, 155, 9, IN);   // thanh lược kẹp dây
    for (let i = 0; i < 9; i++) for (const s of [0, 1]) khoi(de, s ? W - 0.25 : -0.05, 20 + i * 8, 12, s ? W + 0.05 : 0.25, 23 + i * 8, 26, DEN);
    khoi(de, 75, -0.06, 13, 91, 0.3, 22, DEN); for (const [x, y] of [[8, 104], [W - 8, 104], [8, L - 8], [W - 8, L - 8]]) { tru(de, x, y, 2.2, H - 0.4, 6, IN); tru(de, x, y, H - 0.5, H - 0.3, 3.6, VANG); } }
  const tru4 = (x0, y0, x1, y1) => { for (const x of [x0 + 3, x1 - 3]) for (const y of [y0 + 3, y1 - 3]) tru(de, x, y, 2.2, Z, 5, IN); };
  const module = (id, x0, y0, x1, y1, mau, chu, vit) => { const g = phan[id] = nhom("trong." + id); tru4(x0, y0, x1, y1); mach(g, x0, y0, x1, y1, Z, mau, chu, vit); return g; };
  // Chân của từng đầu cắm: CHAN[module][tên chân] = [x, y]. Dây bên dưới lấy toạ độ từ đây nên luôn trúng chân.
  const CHAN = {}, dau = (id, x, y, ten, b = 2.54, doc = false) => { CHAN[id] = {}; ten.forEach((t, i) => { const u = (i - (ten.length - 1) / 2) * b; CHAN[id][t] = doc ? [x, y + u] : [x + u, y]; }); }, chuChan = (id, dx, dy, co = 0.95) => Object.entries(CHAN[id]).map(([t, [x, y]]) => [t, x + dx, y + dy, 9, co]);
  dau("relay", 23, 49, ["IN", "GND", "VCC"]); dau("dongho", 135, 45, ["GND", "SCL", "SDA", "VCC"]); dau("mang", 136, 69.8, ["3V3", "RST", "CS", "MOSI", "SCK", "MISO", "INT", "GND"], 2.2); dau("rs", 105, 93.5, ["GND", "VCC", "DI", "RO", "DE", "RE"], 2.2, true);
  // Kit ESP32-S3-DevKitC-1 đặt cổng USB lên trên: hàng J3 bên trái, J1 bên phải, đọc từ trên xuống
  const KIT = [["GND", "GND", "19", "20", "21", "47", "48", "45", "0", "35", "36", "37", "38", "39", "40", "41", "42", "2", "1", "RX", "TX", "GND"], ["GND", "5V", "14", "13", "12", "11", "10", "9", "46", "3", "8", "18", "17", "16", "15", "7", "6", "5", "4", "RST", "3V3", "3V3"]], yk = (i) => 15 + (i + 0.5) * 59.5 / 22;

  // ---- Mạch hạ áp ----
  { const g = module("haap", 5, 10, 45, 31, 0x1d4f91, [["IN+", 8, 25.4, 5, 1.7], ["IN−", 8, 15.7, 5, 1.7], ["OUT+", 41.8, 25.5, 6, 1.7], ["OUT−", 41.8, 15.6, 6, 1.7], ["LM2596", 28, 29.7, 10, 1.6]], [[10, 2.6], [32.6, 18.4]]);
    tuHoa(g, 13.5, 20.5, M, 8, 11); tuHoa(g, 38, 20.5, M, 7, 10); ic(g, 21.8, 15.5, 7, 7, M, 4.4, 5, "LM2596S"); khoi(g, 18.4, 11, M, 25.2, 12.4, M + 1.2, KIM);
    bo(g, 23.4, 20, M, 32.4, 28.6, M + 7, 1, chat(0x33363b, 0.6)); tru(g, 27.9, 24.3, M + 7, M + 7.02, 5.6, chat(0xb87333, 0.4, 0.6)); bo(g, 28, 11.6, M, 35, 15.8, M + 9, 0.3, chat(0x2b6cc4, 0.5)); tru(g, 29.6, 13.7, M + 9, M + 9.6, 2.2, VANG, 12); khoi(g, 17, 22, M, 21, 26.5, M + 2.2, IC); led(g, 34.5, 27.8, M, chat(0xe23b2e, 0.4, 0, { emissive: 0xa01208 })); }
  // ---- Relay: vỏ trong để thấy tiếp điểm ----
  let canRelay; const denRelay = new THREE.MeshStandardMaterial({ color: 0x4a1512, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 0 });
  { const g = module("relay", 10, 46, 36, 96, 0x1d4f91, [["RELAY 5 V", 23, 56, 14, 2.6], ...chuChan("relay", 0, 2.8, 1.1)]);
    chan(g, 23, 49, M, 3); ic(g, 15, 57.5, 3, 1.6, M, 1.1, 2); led(g, 31.5, 57.5, M, denRelay); smd(g, 19.5, 57.5, M); smd(g, 27, 57.5, M, false, IC); coc(g, 15.6, 86, 30.4, 95.4, M, 10, 3); for (const [c, x] of [["NO", 18.07], ["COM", 23], ["NC", 27.93]]) nhan(g, c, x, 94.2, M + 10.04, 4, 1.7, "#2f9b48", "#fff");
    const vo = new THREE.MeshStandardMaterial({ color: 0x2b6cc4, roughness: 0.15, transparent: true, opacity: 0.36, depthWrite: false }); const h = bo(g, 14, 60.5, M, 32, 80, M + 15.5, 0.8, vo); h.castShadow = false; h.renderOrder = 3; khoi(g, 14.2, 60.7, M, 31.8, 79.8, M + 1.2, NHUADEN);
    for (let i = 0; i < 9; i++) tru(g, 23, 74, M + 1.6 + i * 0.95, M + 2.45 + i * 0.95, 9, chat(0xb8692e, 0.35, 0.7)); tru(g, 23, 74, M + 1.4, M + 10.8, 4, KIM);
    canRelay = nhom(null, g); canRelay.userData.giu = true; canRelay.position.copy(V(23, 79, M + 12.4)); v.them(canRelay, new THREE.BoxGeometry(9, 14, 0.8), KIM, new THREE.Vector3(0, 6.6, 0)); v.them(canRelay, new THREE.BoxGeometry(2.4, 6, 0.4), chat(0xc98642, 0.3, 0.8), new THREE.Vector3(0, 15, -0.2)); tru(g, 23, 62.6, M + 1.2, M + 10.2, 1.8, VANG); }
  // ---- Kit ESP32-S3 trên đế cọc vít ----
  { const g = module("kit", 52, 8, 115, 80, 0x26272b, KIT.flatMap((c, p) => c.map((s, k) => [s, p ? 105.9 : 61.1, yk(k), 3.4, 1.5]))); const x0 = [52.5, 108];
    for (const [i, x] of x0.entries()) { coc(g, x, 15, x + 6.5, 74.5, M, 9, 22, i ? "p" : "r"); }
    for (const x of [70.8, 93.6]) khoi(g, x, 11, M, x + 2.6, 72.5, M + 8.5, DEN);
    const b = M + 10.6; bo(g, 70.2, 9, b - 1.6, 96.8, 74, b, 0.6, chat(0x101113, 0.5)); for (const x of [71.6, 95.4]) for (let i = 0; i < 22; i++) tru(g, x, 13 + i * 2.7, b, b + 0.6, 1.2, VANG, 8);
    bo(g, 74.6, 53, b, 92.4, 71.2, b + 3.1, 0.4, KIM); khoi(g, 74.6, 71.2, b, 92.4, 77, b + 0.8, DEN); for (let i = 0; i < 6; i++) khoi(g, 76.4 + i * 2.6, 72, b + 0.8, 77 + i * 2.6, 76.2, b + 0.86, VANG); khoi(g, 76.4, 72, b + 0.8, 90, 72.5, b + 0.86, VANG); nhan(g, "ESP32-S3-WROOM-1", 83.5, 60, b + 3.13, 15, 2.6, "#c9ccd0", "#333");
    for (const x of [74.6, 85.4]) { bo(g, x, 7.8, b, x + 8, 15, b + 3.2, 0.9, KIM); khoi(g, x + 1, 7.7, b + 0.9, x + 7, 7.85, b + 2.3, DEN); } for (const x of [76, 88]) { bo(g, x, 44, b, x + 3.6, 47.6, b + 1.6, 0.3, KIM); tru(g, x + 1.8, 45.8, b + 1.6, b + 2.2, 1.8, DEN, 12); }
    ic(g, 83.5, 33, 5, 5, b, 0.9, 6, "CP2102", true); ic(g, 78, 24, 3.4, 3, b, 1.3, 2); bo(g, 87, 22.5, b, 89, 24.5, b + 1, 0.2, TRANG); for (let i = 0; i < 10; i++) smd(g, 76 + (i % 5) * 3.6, 38.5 + Math.floor(i / 5) * 2.4, b, true); }
  // ---- Đồng hồ DS3231 ----
  { const g = module("dongho", 124, 8, 146, 46, 0x1d4f91, [["DS3231", 139.4, 38.4, 9, 1.8], ...chuChan("dongho", 0, -2.5)]); tru(g, 135, 24, M, M + 1.6, 22, KIM, 36); tru(g, 135, 24, M + 1.6, M + 4.6, 20, chat(0xd4d7da, 0.25, 0.9), 40); nhan(g, "CR2032", 135, 22, M + 4.65, 11, 3, "#d4d7da", "#666"); nhan(g, "+", 135, 27.5, M + 4.65, 4, 4, "#d4d7da", "#666"); khoi(g, 133, 11.6, M + 4.4, 137, 16, M + 5.2, KIM); ic(g, 130.4, 38.6, 5, 3, M, 1.6, 4); chan(g, 135, 45, M, 4); }
  // ---- Mạng W5500 ----
  { const g = module("mang", 122, 66, 150, 121, 0x9c2b2b, [["W5500", 127.2, 79.4, 7, 1.8], ...chuChan("mang", 0, 2.5, 0.82)]); chan(g, 136, 69.8, M, 8, 1, false, 2.2); ic(g, 136, 84, 7, 7, M, 1.4, 8, "W5500", true); bo(g, 143, 79, M, 147, 82, M + 1.4, 0.5, KIM); for (let i = 0; i < 6; i++) smd(g, 127.5 + i * 3.4, 92.5, M, true);
    bo(g, 128, 99, M, 144, 121.4, M + 13.4, 0.4, KIM); khoi(g, 130, 121.3, M + 2, 142, 121.6, M + 10.6, DEN); for (const [x, m] of [[129.6, 0x39b54a], [141, 0xe0a020]]) khoi(g, x, 121.35, M + 11, x + 1.6, 121.65, M + 12.4, chat(m, 0.4)); }
  // ---- RS-485 ----
  { const g = module("rs", 62, 86, 107, 101, 0x1d4f91, [...chuChan("rs", -3, 0), ["SP3485", 83, 98.6, 8, 1.8], ["A", 70.6, 91, 2, 1.8], ["B", 70.6, 96, 2, 1.8]], [[11.8, 2.8], [28, 12.6]]); coc(g, 62.6, 88.4, 69, 98.6, M, 8.4, 2, "r"); ic(g, 83, 92.6, 5, 4, M, 1.6, 4, "3485"); for (let i = 0; i < 4; i++) smd(g, 91 + (i % 2) * 3.4, 90 + Math.floor(i / 2) * 5, M, true); smd(g, 75.5, 92, M, true); chan(g, 105, 93.5, M, 6, 1, true, 2.2); led(g, 97.5, 97.6, M, chat(0xe23b2e, 0.4, 0, { emissive: 0xa01208 })); }
  // ---- Bo đấu dây hàn trên bo đục lỗ ----
  { const g = module("bo", 5, 103, 112, 126, 0x1f6b47, [["NGUỒN", 14.5, 112.6, 12, 2.4], ["KHOÁ", 31.5, 112.6, 11, 2.4], ["HỘP NGOÀI", 62, 112.8, 15, 2.2], ["CỬA", 86, 112.6, 8, 2.4], ["F1  3 A", 46.2, 105.4, 8, 1.6]]);
    khoi(g, 42.6, 107, M, 49.8, 124.6, M + 1.4, NHUADEN); for (const y of [108.6, 122.6]) khoi(g, 44, y - 1.6, M + 1.4, 48.4, y + 1.6, M + 6.4, KIM); { const o = tru(g, 46.2, 115.6, M + 1, M + 11, 5, chat(0xe6f1f4, 0.1, 0, { transparent: true, opacity: 0.4 })); o.rotation.x = 0; o.position.copy(V(46.2, 115.6, M + 4.6)); o.scale.y = 1.3; const s = tru(g, 0, 0, 0, 12, 0.5, chat(0x8a4b12, 0.4)); s.rotation.x = 0; s.position.copy(V(46.2, 115.6, M + 4.6)); }
    bo(g, 74, 105.4, M, 79.6, 107, M + 7, 0.5, chat(0xe0a020, 0.5)); for (const [x, m] of [[93, 0x17181a], [99, 0x17181a]]) { const o = tru(g, x, 109, 0, 6.4, 3.4, chat(m, 0.5)); o.rotation.x = 0; o.position.copy(V(x, 109, M + 2)); const k = tru(g, x, 109, 0, 1, 3.5, TRANG); k.rotation.x = 0; k.position.copy(V(x, 107, M + 2)); }
    for (let i = 0; i < 6; i++) { const o = tru(g, 0, 0, 0, 5, 1.8, chat(0x6fa8c8, 0.5)); o.rotation.set(0, 0, Math.PI / 2); o.position.copy(V(100, 114 + i * 1.95, M + 1)); }
    for (const [a, b, n, h] of [[8, 21, 3, 11], [25, 38, 2, 11], [54, 70, 4, 9], [82, 90, 2, 9]]) coc(g, a, 115, b, 125.8, M, h, n); }
  // ---- Bo nút, đèn, còi: đứng cao sát nắp ----
  const denLed = new THREE.MeshStandardMaterial({ color: 0x39b54a, roughness: 0.3, emissive: 0x39b54a, emissiveIntensity: 0.9 });
  { const g = phan.nut = nhom("trong.nut"); mach(g, 64, 87, 106, 100, 23.4, 0x1f6b47, [["NÚT", 85, 98.6, 6, 1.6], ["CÒI", 91.4, 98.6, 4, 1.6]], 0); for (const x of [66, 104]) tru(de, x, 103, 2.2, 23.4, 4, IN); tru(g, 72, 93.5, 25, H + 1.4, 3.4, denLed); const c = v.them(g, new THREE.SphereGeometry(1.7, 16, 10), denLed, V(72, 93.5, H + 1.4)); c.castShadow = false; bo(g, 82, 90.5, 25, 88, 96.5, 28.4, 0.4, DEN); tru(g, 85, 93.5, 28.4, H + 3, 8, TRANG); tru(g, 99, 93.5, 25, 33, 11, NHUADEN, 32); tru(g, 99, 93.5, 33, 33.05, 2.4, KIM); }

  // ---- Dây trong hộp: bó sợi màu, đi vuông góc như dây thật được nắn ----
  function vuong(ps, r = 4) { const c = new THREE.CurvePath(), q = ps.map((p) => V(...p)); let a = q[0]; for (let i = 1; i < q.length; i++) { if (i === q.length - 1) { c.add(new THREE.LineCurve3(a, q[i])); break; } const t = q[i].clone().sub(a).normalize(), n = q[i + 1].clone().sub(q[i]), k = Math.min(r, q[i].distanceTo(a) * 0.49, n.length() * 0.49); n.normalize(); const x = q[i].clone().addScaledVector(t, -k), y = q[i].clone().addScaledVector(n, k); c.add(new THREE.LineCurve3(a, x)); c.add(new THREE.QuadraticBezierCurve3(x, q[i].clone(), y)); a = y; } return c; }
  const DO12 = 0xc6281e, DEND = 0x1b1c1f, M4 = [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec];
  const day = {}, bo_ = (id) => (day[id] ??= nhom("trong.day." + id));
  /** Một sợi dây. chinh: đường này cũng là đường cho hạt điện chạy. */
  function soi(id, mau, r, ps, chinh = false) { const c = vuong(ps, 2.2); if (chinh) CONG[id] = c; v.them(bo_(id), new THREE.TubeGeometry(c, Math.ceil(c.getLength() / 0.9), r, 8), chat(mau, 0.55)); }
  const han = (id, x, y) => tru(bo_(id), x, y, M, M + 0.8, 2.2, KIM, 14), ZC = M + 9 * 0.36;   // mối hàn; độ cao lỗ dây của cọc vít trên kit
  /** Đầu dây cắm vào chân đực: vỏ nhựa đen rồi sợi vòng lên; (dx, dy) là phía dây đi tới. */
  function cam(id, m, ten, dx, dy) { const [x, y] = CHAN[m][ten]; bo(bo_(id), x - 1, y - 1, M + 2.6, x + 1, y + 1, M + 11, 0.2, DEN); return [[x + dx, y + dy, M + 13], [x, y, M + 13], [x, y, M + 10.8]]; }
  /** Lỗ cọc vít của kit: p 0 trái, 1 phải; i thứ tự từ trên; lech khi hai sợi chung một cọc. */
  const kit = (p, i, z = ZC, lech = 0) => [[p ? 113.6 : 53.4, yk(i) + lech, ZC], [p ? 115 : 52, yk(i) + lech, ZC], [p ? 116 : 51.4, yk(i) + lech, z]], TRAI = 0, PHAI = 1, dao = (a) => a.slice().reverse();
  const X5 = 0xe0561e, X3 = 0xe8862a;
  // 12 V từ bo đấu dây lên mạch hạ áp, và qua tiếp điểm relay tới khoá
  han("12v", 17, 108.6); han("12v", 14, 108.6);
  soi("12v", DO12, 0.8, [[17, 108.6, M], [17, 108.6, 9], [17, 102, 9], [17, 98.2, 4.4], [8, 98.2, 4.4], [8, 33.4, 4.4], [8, 31.8, 9.4], [8, 28, 9.4], [8, 28, M]], true);
  soi("12v", DEND, 0.8, [[14, 108.6, M], [14, 108.6, 9], [14, 102, 9], [14, 100.2, 4.4], [3.7, 100.2, 4.4], [3.7, 33.4, 4.4], [3.7, 31.8, 9.4], [3.7, 13, 9.4], [8, 13, 9.4], [8, 13, M]]);
  han("relay-tai", 23, 108.6); han("relay-tai", 28.2, 108.6);
  soi("relay-tai", 0x8f1d1d, 0.8, [[18.07, 94.6, 10.2], [18.07, 97, 10.2], [18.07, 99.4, 14], [28.2, 99.4, 14], [28.2, 108.6, 14], [28.2, 108.6, M]], true);
  soi("relay-tai", DO12, 0.8, [[23, 94.6, 10.2], [23, 108.6, 10.2], [23, 108.6, M]]);
  for (const [x, y] of [[8, 28], [8, 13], [42, 28], [42, 13]]) han("5v", x, y);
  // 5 V từ mạch hạ áp sang kit và relay
  soi("5v", X5, 0.65, [[42.4, 27.6, M], [42.4, 27.6, 11.4], [46, 27.6, 11.4], [46, 5.8, 9], [104, 5.8, 9], [116.4, 5.8, 16.5], [116.4, yk(1), 16.5], [115.6, yk(1), ZC], [113.6, yk(1), ZC]], true);
  soi("5v", DEND, 0.65, [[42.4, 12.6, M], [42.4, 12.6, 12.5], [44.4, 12.6, 12.5], [44.4, 4, 12.5], [50.8, 4, 12.5], [50.8, yk(0), 12.5], [51.4, yk(0), ZC], [53.4, yk(0), ZC]]);
  soi("relay", 0xc2378f, 0.6, [...kit(TRAI, 4), [50.8, yk(4), 12], [50.8, 39.6, 12], [CHAN.relay.IN[0], 39.6, 12], ...cam("relay", "relay", "IN", 0, -4)], true);
  soi("relay", X5, 0.6, [[41.6, 28.4, M], [41.6, 28.4, 10.1], [41.6, 42.4, 10.1], [CHAN.relay.VCC[0], 42.4, 10.1], ...cam("relay", "relay", "VCC", 0, -4)]);
  soi("relay", DEND, 0.6, [[41.6, 13.4, M], [41.6, 13.4, 13], [44.6, 13.4, 13], [44.6, 24, 8.2], [44.6, 41, 8.2], [CHAN.relay.GND[0], 41, 8.2], ...cam("relay", "relay", "GND", 0, -4)]);
  // Mạng: năm sợi SPI và GND từ trên xuống, 3V3 và RST từ dưới lên, để không sợi nào bắt chéo cùng độ cao
  [["CS", 6, 0x0f9a9a], ["MOSI", 5, 0x57b8b8], ["SCK", 4, 0x2f6fd0], ["MISO", 3, 0x7fa9e6], ["INT", 2, 0x8a63c9], ["GND", 0, DEND]].forEach(([t, i, m], k) => { const x = 116.4 + k * 1.12, y = 64.6 - k * 1.12;
    soi("mang", m, 0.48, [...kit(PHAI, i, ZC, i ? 0 : 0.5), [x, yk(i) + (i ? 0 : 0.5), ZC], [x, y, ZC], [CHAN.mang[t][0], y, ZC], ...cam("mang", "mang", t, 0, -2.6)], t === "CS"); });
  soi("mang", X3, 0.48, [...kit(PHAI, 20, ZC, 0.5), [117.4, yk(20) + 0.5, ZC], [117.4, 66.9, ZC], [CHAN.mang["3V3"][0], 66.9, ZC], ...cam("mang", "mang", "3V3", 0, -2.6)]);
  soi("mang", 0xd9d4c4, 0.48, [...kit(TRAI, 17, 11.5), [49.95, yk(17), 11.5], [49.95, 83.6, 11.5], [56, 83.6, 8.2], [118.8, 83.6, 8.2], [118.8, 65.75, 8.2], [CHAN.mang.RST[0], 65.75, 8.2], ...cam("mang", "mang", "RST", 0, -2.6)]);
  // Đồng hồ: đi lớp trên bó mạng, cắm từ dưới lên
  [["GND", 0, DEND, -0.5], ["SCL", 7, 0xe0b83a, 0], ["SDA", 10, 0x3a9a3f, 0]].forEach(([t, i, m, l], k) => { const x = 123.2 - k * 1.1, y = 48.4 + k * 1.1; soi("gio", m, 0.48, [...kit(PHAI, i, 13.2, l), [x, yk(i) + l, 13.2], [x, y, 13.2], [CHAN.dongho[t][0], y, 13.2], ...cam("gio", "dongho", t, 0, 2.6)], t === "SDA"); });
  soi("gio", X3, 0.48, [...kit(PHAI, 20, 15.2, -0.5), [120, yk(20) - 0.5, 15.2], [120, 51.7, 15.2], [CHAN.dongho.VCC[0], 51.7, 14.4], ...cam("gio", "dongho", "VCC", 0, 2.6)]);
  // RS-485: đi lớp dưới cùng
  [["VCC", 21, X3], ["DI", 18, 0x2f6fd0], ["RO", 17, 0x7fa9e6], ["DE", 16, 0x3a9a3f]].forEach(([t, i, m], k) => { const x = 116.4 + k * 1.15, y = CHAN.rs[t][1]; soi("rs485", m, 0.48, [...kit(PHAI, i, 5.6), [x, yk(i), 5.6], [x, y, 5.6], [109, y, 5.6], ...cam("rs485", "rs", t, 2.6, 0)], t === "DI"); });
  soi("rs485", 0x3a9a3f, 0.48, [...dao(cam("rs485", "rs", "RE", 2.6, 0)), [107.6, CHAN.rs.DE[1] + 0.3, M + 13], [105.3, CHAN.rs.DE[1] + 0.3, M + 12.4]]);   // DE và RE nối chung
  soi("rs485", DEND, 0.48, [...kit(TRAI, 21, 8), [51.3, yk(21), 8], [51.3, 81.9, 8], [110, 81.9, 8], [110, CHAN.rs.GND[1], 8], ...cam("rs485", "rs", "GND", 2.6, 0)]);
  han("rs485", 64, 109); han("rs485", 68, 109);
  soi("rs485", 0x1f5fc4, 0.65, [[63.6, 90.95, 9.6], [59.2, 90.95, 10.8], [59.2, 107.6, 10.8], [64, 107.6, 10.8], [64, 109, 10], [64, 109, M]]); soi("rs485", 0xb9cdec, 0.65, [[63.6, 96.05, 9.6], [60.8, 96.05, 10.8], [60.8, 106, 10.8], [68, 106, 10.8], [68, 109, 10], [68, 109, M]]);
  // Nút, còi, đèn: lên bo sát nắp
  const nutHan = (y) => tru(phan.nut, 105, y, 25, 25.6, 1.5, KIM, 12);
  [["7", 15, 0x77902a, 88.4], ["15", 14, 0xb4c95e, 90.1], ["16", 13, 0xd9b400, 91.8]].forEach(([, i, m, y], k) => { const x = 116.2 + k * 1.15; nutHan(y); soi("nut", m, 0.48, [...kit(PHAI, i, 17.6), [x, yk(i), 17.6], [x, 80, 17.6], [x, y, 27.4], [105, y, 27.4], [105, y, 25.2]], !k); });
  nutHan(98.6); soi("nut", DEND, 0.48, [...kit(TRAI, 21, 9.6, 0.5), [51.3, yk(21) + 0.5, 9.6], [51.3, 81.9, 9.6], [111.4, 81.9, 9.6], [111.4, 98.6, 9.6], [111.4, 98.6, 27.4], [105, 98.6, 27.4], [105, 98.6, 25.2]]);
  // Báo mất điện (GPIO17) và cảm biến cửa (GPIO1)
  han("bao", 108.8, 108.4); han("bao", 84, 110.4);
  soi("bao", 0x9aa4e0, 0.48, [[108.8, 108.4, M], [108.8, 108.4, 11.5], [120.9, 108.4, 11.5], [120.9, yk(12), 11.5], ...dao(kit(PHAI, 12, 11.5))], true);
  soi("bao", 0x4d5bb0, 0.48, [[84, 110.4, M], [84, 110.4, 8.4], [50.85, 110.4, 8.4], [50.85, 100, ZC], [50.85, yk(18), ZC], [53.4, yk(18), ZC]]);
  // Phích ra ngoài: lõi màu rồi vỏ cáp qua thanh lược; "HỘP NGOÀI" chui qua lỗ lưng
  function ra(id, ten, x0, x1, loi, b, vo) { const g = day[id] = nhom("trong.day." + id), x = (x0 + x1) / 2, n = loi.length; coc(g, x0, 126, x1, 137, 7, 9, n, "d", XANHCOC); nhan(g, ten, x, 131.5, 16.2, Math.max(12, x1 - x0), 4, "#f2c230");
    loi.forEach((c, i) => { const d = i - (n - 1) / 2; v.them(g, new THREE.TubeGeometry(vuong([[x + d * b, 137, 10.4], [x + d * b, 141, 10.8], [x + d * 1.6, 146.5, 11]]), 40, 0.85, 8), chat(c, 0.55)); });
    CONG[id] = vuong(id === "ngoai" ? [[x, 137, 11], [x, 147, 9], [x, 147, -20]] : [[x, 137, 11], [x, 171, 11]]); v.them(g, new THREE.TubeGeometry(vuong(id === "ngoai" ? [[x, 145, 11], [x, 147.4, 8], [x, 147, -20]] : [[x, 145, 11], [x, 171, 11]]), 60, id === "cua" ? 2 : 2.7, 12), chat(vo, 0.6)); }
  ra("nguon", "NGUỒN", 8, 21, [DO12, DEND, 0xe0c020], 4, 0x2a2c30); ra("khoa", "KHOÁ", 25, 38, [DO12, DEND], 5, 0x8c2620); ra("ngoai", "HỘP NGOÀI", 54, 70, M4, 3.8, 0x5d7f9c); ra("cua", "CỬA", 82, 90, [0xf2f2ee, 0x7a7d82], 3.8, 0xe5e4de);
  { const g = day.lan = nhom("trong.day.lan"); bo(g, 130.4, 118, 9, 141.6, 138, 17, 0.6, chat(0xdfe8ec, 0.2, 0, { transparent: true, opacity: 0.75 })); CONG.lan = vuong([[136, 137, 13], [136, 171, 13]]); v.them(g, new THREE.TubeGeometry(CONG.lan, 30, 2.8, 12), chat(0x6b7078, 0.6)); }

  // ---- Hai nắp ----
  const nap = nhom("trong.vo"), TR = chat(0xefeee8, 0.65);
  { const s = lo(lo(chuNhat(0, 0, W, 110, 10), 72, 93.5, 2.2), 85, 93.5, 4.8); for (let i = -2; i < 3; i++) for (let j = -1; j < 2; j++) lo(s, 99 + i * 2.2, 93.5 + j * 2.2, 0.6); tam(nap, s, H, H + 2.2, TR, 0.6); tam(nap, chuNhat(0, 110.6, W, L, 10), H, H + 2.2, TR, 0.6);
    for (const [x, y] of [[8, 104], [W - 8, 104], [8, L - 8], [W - 8, L - 8]]) { tru(nap, x, y, H + 2.2, H + 2.5, 5, KIM); tru(nap, x, y, H + 2.5, H + 2.52, 2.4, DEN, 6); } }
  gop(goc);
  function dat() { nap.position.z = 150 * st.mo; nap.visible = st.mo < 0.98; canRelay.rotation.x = 0.16 * (1 - st.relay) ; denRelay.emissiveIntensity = 1.4 * st.relay; }
  return { goc, st, dat, V, phan, day, CONG, nap, denLed, de };
}
