// Hộp trong nhà: bo Waveshare ESP32-S3-Relay-1CH đặt nằm nghiêng; hạ áp, cút nối và cầu chì bắt riêng; mạng dùng Wi-Fi của bo. Bo vẽ theo ảnh của hãng (relay-board.js), các module là phác, chưa đo hàng thật.
import * as THREE from "three";
import { createRelayCase, createRelayCore } from "./relay-board.js";
import { createShapeKit, chat, vaiAnh, dai, gop, xoan, KIM, VANG, DEN, IC, TRANG, NHUADEN, XANHCOC } from "./shapes.js";

// RM: bề rộng máng răng lược mua về. Ngăn đấu dây và chiều cao hộp tự giãn theo; MY0, MY1: mép trên, dưới của máng; D: ngăn đấu dây lùi xuống
const RM = 25, D = RM - 7, MY0 = 102.5, MY1 = MY0 + RM;
export const INDOOR_L = 164 + D, INDOOR_W = 128;
const W = INDOOR_W, L = INDOOR_L, H = 36, Z = 5, M = Z + 1.6;   // M: mặt trên của module bắt sát đáy
export function createIndoorBox() {
  const goc = new THREE.Group(); goc.userData.phan = "trong"; const v = createShapeKit(goc, W, L), { V, nhom, khoi, bo, tru, chuNhat, lo, tam, nhan, mach, ic, coc, chan, smd, tuHoa, led } = v;
  const VO = chat(0xdcdad3, 0.7), IN = chat(0xcfcdc6, 0.75), st = { mo: 0, relay: 0, trong: false }, CONG = {}, phan = {}, GOC4 = [[8, 104], [W - 8, 104], [8, L - 8], [W - 8, L - 8]];
  // ---- Vỏ ----
  const de = nhom("trong.vo");
  { tam(de, lo(chuNhat(0, 0, W, L, 10), 79, 147 + D, 6), 0, 2.2, VO, 0.5); const t = chuNhat(0, 0, W, L, 10); t.holes.push(chuNhat(2.2, 2.2, W - 2.2, L - 2.2, 8)); tam(de, t, 2.2, H, VO);
    khoi(de, 2.2, MY1 + 2, 24, W - 2.2, MY1 + 3.6, H - 3, IN);   // nằm dưới máng để bật được nắp máng
    for (let i = 0; i < 17; i++) khoi(de, 14 + i * 6.1, 152 + D, 2.2, 17 + i * 6.1, 156 + D, 9, IN);   // thanh lược kẹp dây
    for (let i = 0; i < 9; i++) for (const s of [0, 1]) khoi(de, s ? W - 0.25 : -0.05, 20 + i * 8, 12, s ? W + 0.05 : 0.25, 23 + i * 8, 26, DEN);
    for (const [x, y] of GOC4) { tru(de, x, y, 2.2, H - 0.4, 6, IN); tru(de, x, y, H - 0.5, H - 0.3, 3.6, VANG); } }
  const tru4 = (x0, y0, x1, y1) => { for (const x of [x0 + 3, x1 - 3]) for (const y of [y0 + 3, y1 - 3]) tru(de, x, y, 2.2, Z, 5, IN); };

  // ---- Bo ESP32-S3-Relay-1CH, vỏ 87,3 × 58,7 × 23,3 mm (đã tháo ngàm ray). Nằm nghiêng: lưng quay trái, mặt trước quay phải, đầu nguồn ở trên ----
  // Trong bo vẽ theo hướng nhìn mặt trước (B): x ngang 23,3, y dọc 87,3, z từ lưng ra mặt trước. Đổi sang toạ độ hộp: (BX + z, BY + y, BZ − x)
  const BX = 39.7, BY = 10, BW = 23.3, BL = 87.3, BZ = Z + BW, XCOC = BX + 38.2, cocZ = (i) => BZ - 4.03 - i * 5.08;   // cocZ: cọc thứ i tính từ trái mặt trước
  let canRelay, denRelay; const MA = chat(0xf4f3ef, 0.55).clone();   // má vỏ quay ra ngoài, làm trong khi cần thấy relay
  { const g = phan.relay = nhom("trong.relay");
    for (const y0 of [13, 90]) khoi(de, BX + 2, y0, 2.2, BX + 44, y0 + 4, Z, IN); khoi(de, BX - 1.7, 74, 2.2, BX - 0.1, 84, 13, IN); khoi(de, BX + 58.9, 60, 2.2, BX + 60.6, 74, 13, IN);   // khay in liền đáy giữ bo
    const b = new THREE.Group(); b.rotation.y = Math.PI / 2; b.position.set(BX - W / 2 + 20, L / 2 - BY - BL / 2, Z + BW / 2 - 20); g.add(b);
    ({ canRelay, denRelay } = createRelayCore(b)); createRelayCase(b, b, MA); }
  // ---- Hạ áp 12 V sang 5 V đúc kín, WG-12S0503: thân 41 × 27 × 14, tai 63 mm, lỗ cách 53 mm (datasheet). Bốn dây 20 AWG ra sẵn ở cạnh phải ----
  const XHA = 32, YHA = { vp: 67, vn: 60.5, rn: 45.7, rp: 39.6 }, ZHA = 12;   // vị trí bốn dây ước theo ảnh của hãng
  { const g = phan.haap = nhom("trong.haap"); bo(g, 5, 33, 2.2, XHA, 74, 16.2, 0.8, NHUADEN); nhan(g, "DC-DC 12 V / 5 V 3 A", 17, 53.5, 16.25, 36, 19, "#f4f4f0", "#17181a", Math.PI / 2);
    for (const [y, a, b] of [[27, 22.4, 33.4], [80, 73.6, 84.6]]) { bo(g, 12.5, a, 2.2, 24.5, b, 5.8, 0.8, NHUADEN); tru(g, 18.5, y, 5.8, 7.6, 6, KIM); tru(g, 18.5, y, 7.6, 7.62, 3, DEN, 6); }
    for (const y of Object.values(YHA)) tru(g, XHA - 1.2, y, ZHA + 1, 16.24, 2.6, DEN, 14); }

  // ---- Cút nối và cầu chì ----
  const YC5 = 116 + D, xcut = (x0, i) => x0 + 2.9 + i * 5.8, C12 = 21.95, CGND = 51.8, XCHI = 89.5, XCHI3 = 10;   // lỗ cút, bước 5,8; hai cầu chì. Mép trái chừa 4 mm cho dây relay. Cút +12 V quay miệng lên máng, cút GND quay miệng xuống phía cáp
  { const g = phan.bo = nhom("trong.bo");
    for (const [x0, t, y] of [[C12, "+12 V", (a) => YC5 + a], [CGND, "GND", (a) => YC5 + 18.5 - a]]) { for (const x of [x0 + 4, x0 + 25]) khoi(de, x - 1.5, Math.min(y(18.5), y(21)), 2.2, x + 1.5, Math.max(y(18.5), y(21)), 14, IN); bo(g, x0, YC5, 11, x0 + 29, YC5 + 18.5, 19.3, 1, chat(0xd5d8da, 0.3, 0, { transparent: true, opacity: 0.82 }));
      for (let i = 0; i < 5; i++) { bo(g, xcut(x0, i) - 2.3, Math.min(y(5.6), y(17.6)), 18.9, xcut(x0, i) + 2.3, Math.max(y(5.6), y(17.6)), 21.1, 0.6, chat(0xe8760c, 0.5)); const o = tru(g, 0, 0, 0, 2.2, 2.4, DEN, 12); o.rotation.x = 0; o.position.copy(V(xcut(x0, i), y(0.9), 14)); } nhan(g, t, x0 + 14.5, y(3), 19.35, 16, 4); }
    for (const [x, t] of [[XCHI3, "3 A"], [XCHI, "1 A"]]) { const doc = (y0, y1, d, m) => { const o = tru(g, 0, 0, 0, y1 - y0, d, m, 20); o.rotation.x = 0; o.position.copy(V(x, (y0 + y1) / 2 + D, 6.6)); }; doc(118, 140, 6.4, chat(0xdfe8ec, 0.15, 0, { transparent: true, opacity: 0.35, depthWrite: false })); doc(120, 138, 0.5, chat(0x8a4b12, 0.4)); doc(117, 122, 6.6, NHUADEN); doc(136, 141, 6.6, NHUADEN); nhan(g, t, x, 129 + D, 10, 6, 3.6); } }
  // ---- Nút 16 mm có đèn bên trong, bắt trên giá in liền đáy và ló qua lỗ nắp, nên mở nắp không kéo theo dây. Cỡ theo Adafruit 1440: dài 29,4, thân ren 15, mặt 18 mm; vị trí bốn chân là minh hoạ ----
  const denLed = new THREE.MeshStandardMaterial({ color: 0x39b54a, roughness: 0.3, emissive: 0x39b54a, emissiveIntensity: 0.9 }), XN = 113, YN = 62, YCHAN = 63, CHAN_NUT = { den: [XN - 4.5, XN - 2], nut: [XN + 2, XN + 4.5] };
  { const g = phan.nut = nhom("trong.nut"); tam(de, lo(chuNhat(XN - 11, YN - 12.2, XN + 11, YN + 12.2, 2), XN, YN, 7.8), 33, 35, IN); for (const x of [XN - 8.8, XN + 8.8]) for (const y of [YN - 10, YN + 10]) tru(de, x, y, 2.2, 33, 4, IN);
    tru(g, XN, YN, 16.3, 35, 15, NHUADEN, 40); tru(g, XN, YN, 30, 33, 19, DEN, 6); tru(g, XN, YN, 35, 39.4, 18, DEN, 48); tru(g, XN, YN, 39.4, 41, 13, denLed, 48);
    for (const x of Object.values(CHAN_NUT).flat()) khoi(g, x - 0.9, YCHAN - 0.25, 11.6, x + 0.9, YCHAN + 0.25, 16.3, KIM); }

  // ---- Dây trong hộp: đi vuông góc như dây thật được nắn ----
  function vuong(ps, r = 4) { const c = new THREE.CurvePath(), q = ps.map((p) => V(...p)); let a = q[0]; for (let i = 1; i < q.length; i++) { if (i === q.length - 1) { c.add(new THREE.LineCurve3(a, q[i])); break; } const t = q[i].clone().sub(a).normalize(), n = q[i + 1].clone().sub(q[i]), k = Math.min(r, q[i].distanceTo(a) * 0.49, n.length() * 0.49); n.normalize(); const x = q[i].clone().addScaledVector(t, -k), y = q[i].clone().addScaledVector(n, k); c.add(new THREE.LineCurve3(a, x)); c.add(new THREE.QuadraticBezierCurve3(x, q[i].clone(), y)); a = y; } return c; }
  const DO12 = 0xc6281e, DEND = 0x1b1c1f, M4 = [0xe8760c, 0xf3d3b4, 0x1f5fc4, 0xb9cdec], AM = 0x50555c;   // AM: dây GND tín hiệu, xám đậm để còn thấy trên bo đen
  const V5 = 0xe3ae12, day = {}, bo_ = (id) => (day[id] ??= nhom("trong.day." + id)), ghi = (id, luoi) => { luoi.userData.day = "trong.day." + id; return luoi; };
  /** Một sợi dây. id: "bó/sợi", chú thích ở wires.js. chinh: đường này cũng là đường cho hạt điện chạy. */
  function soi(id, mau, r, ps, chinh = false) { const c = vuong(ps, 2.2), b = id.split("/")[0]; if (chinh) CONG[b] = c; ghi(id, v.them(bo_(b), new THREE.TubeGeometry(c, Math.ceil(c.getLength() / 0.9), r, 8), chat(mau, 0.55))); return c; }
  /** Đầu cos pin rỗng ở cọc vít của bo, màu cổ theo cỡ dây: trắng 0,5 và xám 0,75 mm². */
  const cos = (id, x, y, z, huong, mau) => ghi(id, v.them(bo_(id.split("/")[0]), new THREE.TubeGeometry(new THREE.LineCurve3(V(x, y, z), V(x, y + 4.2 * huong, z)), 1, 1.25, 12), chat(mau, 0.5)));
  /** Sợi mềm: uốn cong qua các điểm, không nắn vuông. */
  function mem(id, mau, ps, r = 0.42) { const c = dai(ps.map((q) => V(...q))); ghi(id, v.them(bo_(id.split("/")[0]), new THREE.TubeGeometry(c, Math.ceil(c.getLength() / 0.7), r, 8), chat(mau, 0.55))); return c; }
  // Ống lưới cho cáp nút và 5 V. Sợi tín hiệu theo màu nhóm, GND xám đậm
  const LUOI = vaiAnh(4, 4, (c) => { c.fillStyle = "#26282b"; c.fillRect(0, 0, 4, 4); c.strokeStyle = "#62676d"; c.lineWidth = 0.45; for (const d of [-4, 0, 4]) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 4, 4); c.moveTo(d + 4, 0); c.lineTo(d, 4); c.stroke(); } }, 16);
  const ZJ = M + 3;
  /** Ống lưới bọc bó dây bán kính r, hai đầu có ống co nhiệt. */
  function boc(g, ps, r = 1.2) { const c = vuong(ps, 3), t = LUOI.clone(), d = c.getLength(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(d / 2.4, 3); t.needsUpdate = true;
    v.them(g, new THREE.TubeGeometry(c, Math.ceil(d / 0.9), r, 12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); for (const [a, b] of [[0, 2.4 / d], [1 - 2.4 / d, 1]]) v.them(g, new THREE.TubeGeometry(new THREE.LineCurve3(c.getPointAt(a), c.getPointAt(b)), 1, r + 0.2, 12), DEN); }
  /** Kẹp giữ dây bắt vào đáy hộp. ngang: dây chạy theo x. */
  function kep(id, x, y, ngang = false, mot = 0) {   // mot: chỉ bắt vít một phía, +1 hoặc −1
    const g = bo_(id), b = (a, c, z0, z1, m) => (ngang ? bo(g, x - c, y - a, z0, x + c, y + a, z1, 0.4, m) : bo(g, x - a, y - c, z0, x + a, y + c, z1, 0.4, m)); if (mot) { const [a, c] = mot > 0 ? [-1.9, 4.6] : [-4.6, 1.9]; ngang ? bo(g, x - 2, y + a, 2.2, x + 2, y + c, 3.3, 0.4, NHUADEN) : bo(g, x + a, y - 2, 2.2, x + c, y + 2, 3.3, 0.4, NHUADEN); } else b(4.6, 2, 2.2, 3.3, NHUADEN); b(1.9, 2, 2.2, 6, NHUADEN); for (const d of mot ? [3.3 * mot] : [-3.3, 3.3]) tru(g, ngang ? x : x + d, ngang ? y + d : y, 3.3, 3.8, 1.9, KIM, 14); }
  const ZD = 4, XS = BX + 31.2, XJ = BX + 36.1, ZS = BZ - 6.6;   // ZD: cáp nằm sát đáy; XS: chỗ tách sợi; XJ, ZS: đầu SH1.0, dưới Type-C
  // Cáp tín hiệu: cáp SH1.0 bốn sợi kèm theo bo, tới mối nối XM0 rồi ra nút. Sợi 3V3 không dùng. Màu theo nhãn trên mặt bo
  const XM0 = 97;
  [["gpio1", 0xefd02c], ["gpio2", 0xe8902a], ["3v3", 0xc6281e], ["gnd", DEND]].forEach(([id, mau], k) => { const o = 1.5 - k, zp = ZS + o; mem("sh1/" + id, mau, [[XJ, 6, zp], [XJ + 0.6, 4.6, zp - 0.5], [XJ + 5, 4.5, 17.6 + o], [87, 5, 13 + o], [93.6, 6.4, 8.6 + o * 0.8], [XM0 + o * 0.6, 9.4, 6.6], [XM0 + o * 0.6, 12, 6.4]], 0.5); });
  bo(bo_("sh1"), XJ - 1.7, 5.6, ZS - 2.8, XJ + 1.7, 10.2, ZS + 2.8, 0.3, TRANG);
  ghi("sh1/noi", v.them(bo_("sh1"), new THREE.TubeGeometry(new THREE.LineCurve3(V(XM0, 11, 6.4), V(XM0, 25, 6.4)), 1, 2.3, 16), DEN));
  // Nút và đèn: ba sợi, đi sát đáy xuống dưới nút. Một GND dùng chung, nối cầu ở chân nút
  { const Y = 33, XB = 111, [d0, d1] = CHAN_NUT.den, [n0, n1] = CHAN_NUT.nut, di = [["nut", 0x2b9a44, n0, 0.8], ["den", 0x93d998, d0, -0.8], ["gnd", AM, d1, 0]];
    for (const [t, m, x, d] of di) { mem("nut/" + t, m, [[XM0 + d * 0.8, 24, 5.8], [XM0 + 0.3 + d * 0.8, 27.6, 5.2], [XM0 + 2.4 + d * 0.5, 31.4 + d * 0.5, 4.5], [101.6, Y + d * 0.7, ZD], [103.4, Y + d * 0.6, ZD]]); soi("nut/" + t, m, 0.5, [[XB + d, 52.4, ZD], [XB + d, 56, ZD], [x, 56, ZD], [x, YCHAN, ZD], [x, YCHAN, 10.4]]); }
    soi("nut/gnd", AM, 0.5, [[d1, YCHAN, 10.4], [d1, YCHAN, 8.8], [d1, YCHAN + 2.2, 8.8], [n1, YCHAN + 2.2, 8.8], [n1, YCHAN, 8.8], [n1, YCHAN, 10.4]]); boc(bo_("nut"), [[103, Y, ZD], [XB, Y, ZD], [XB, 53.4, ZD]], 1.3);
    ghi("nut/tro", v.them(bo_("nut"), new THREE.TubeGeometry(new THREE.LineCurve3(V(d0, 57.4, ZD), V(d0, 60.8, ZD)), 1, 1.1, 12), DEN)); }   // trở 220 Ω của đèn trong ống co nhiệt
  for (const x of Object.values(CHAN_NUT).flat()) bo(bo_("nut"), x - 1.1, YCHAN - 1.3, 10, x + 1.1, YCHAN + 1.3, 15.8, 0.3, DEN);   // đầu cos ghim 2,8 mm bọc nhựa, cắm vào chân nút
  // 12 V: nguồn, cầu chì 3 A, cút +12 V; từ cút ra bo, relay và cầu chì 1 A
  // Trong máng: dây vào ra qua khe có tâm ở xk(i), rộng 3,4, z từ 5 trở lên. C12 đặt sao cho lỗ cút lệch khe 0,85: cặp dây hạ áp vừa một khe, lên thẳng
  const YG = YC5 + 17.5, xk = (i) => 19.9 + i * 5.8, hc = (i, y) => [[xcut(C12, i), YC5 + 1, 14], [xcut(C12, i), y, 14]];
  const LAN = [108.5, 112, 115.5, 119];   // làn trong máng, từ trên xuống: ra khoá, tới relay, tới cầu chì 1 A, GND hạ áp và 12 V vào
  soi("nguon/12v", DO12, 0.8, [[46.2, 151 + D, 8], [46.2, 145 + D, 7], [46.2, 145 + D, 4], [XCHI3, 145 + D, 4], [XCHI3, 142.5 + D, 6.6], [XCHI3, 140.5 + D, 6.6]]);
  // Cút +12 V, từ trái: cầu chì 3 A, lỗ trống, hạ áp, relay, cầu chì 1 A. Dây rẽ phải lồng nhau. Chỗ phải cắt: GND hạ áp luồn dưới hai dây, dây ra khoá vượt trên cặp hạ áp
  soi("12v/chi", DO12, 0.8, [[XCHI3, 117.5 + D, 6.6], [XCHI3, LAN[3], 6.6], [XCHI3, LAN[3], 14], [xcut(C12, 0), LAN[3], 14], [xcut(C12, 0), YC5 + 1, 14]]);
  // Dây đỏ, đen của module hạ áp vào thẳng cút, không cần nối thêm
  const DAI_HA = [soi("12v/bo", DO12, 0.85, [[xcut(C12, 2), YC5 + 1, 14], [xcut(C12, 2), YHA.vp, 14], [XHA - 1, YHA.vp, ZHA]], true).getLength()];
  // GND của module hạ áp: sát bên phải dây đỏ, xuống qua khe giữa hai cút rồi vòng vào lỗ đầu của cút GND. z 14 để qua trên gờ khay bo relay (cao 13)
  DAI_HA.push(soi("12v/gnd", DEND, 0.85, [[xcut(CGND, 0), YG, 14], [xcut(CGND, 0), 155.5, 14], [xcut(CGND, 0), 155.5, 6], [49.7, 155.5, 6], [49.7, LAN[3], 6], [49.7, LAN[3], 11], [xcut(C12, 2) + 1.7, LAN[3], 11], [xcut(C12, 2) + 1.7, MY0, 14], [xcut(C12, 2) + 1.7, YHA.vn, 14], [XHA - 1, YHA.vn, ZHA]]).getLength());
  // 5 V: dây vàng, đen của module hạ áp đi trong ống lưới tới hai cọc 5 V của bo
  const ZVCC = cocZ(3), ZGND = cocZ(2);
  { const XL = 35, Y = 32, z = 4.4;
    const o5 = soi("5v/5v", V5, 0.85, [[XHA - 1, YHA.rp, ZHA], [XL - 0.9, YHA.rp, ZHA], [XL - 0.9, Y, z], [XL - 0.9, Y - 3, z]]), ogn = soi("5v/gnd", DEND, 0.85, [[XHA - 1, YHA.rn, ZHA], [XL + 0.9, YHA.rn, ZHA], [XL + 0.9, Y, z], [XL + 0.9, Y - 3, z]]);
    boc(bo_("5v"), [[XL, Y - 1, z], [XL, 6.4, z], [XS - 2, 6.4, z]], 2); kep("5v", 52, 6.4, true, 1);
    const c5 = soi("5v/5v", V5, 0.85, [[XS - 3, 5.5, z], [XCOC, 5.5, z], [XCOC, 5.5, ZVCC], [XCOC, 10.6, ZVCC]]), cgn = soi("5v/gnd", DEND, 0.85, [[XS - 3, 7.3, z], [XCOC - 3.4, 7.3, z], [XCOC - 3.4, 7.3, ZGND], [XCOC, 7.3, ZGND], [XCOC, 10.6, ZGND]]);
    cos("5v/5v", XCOC, 10.4, ZVCC, -1, 0xf2f2ee); cos("5v/gnd", XCOC, 10.4, ZGND, -1, 0xf2f2ee); const giua = Y - 3 - 6.4 + XS - 3 - XL; DAI_HA.push(...[[o5, c5], [ogn, cgn]].map(([a, b]) => a.getLength() + giua + b.getLength())); }
  soi("nguon/gnd", DEND, 0.8, [[50.5, 151 + D, 8], [50.5, 159.5, 8], [xcut(CGND, 1), 159.5, 8], [xcut(CGND, 1), 156, 14], [xcut(CGND, 1), YG, 14]]);
  // Relay: COM và NO ở đầu dưới của bo, ra vào máng cùng một khe. Dây NO ra đầu trái của máng rồi xuống cáp KHOÁ
  soi("relay-tai/com", DO12, 0.7, [...hc(3, LAN[1]), [XCOC, LAN[1], 14], [XCOC, 96.8, cocZ(1)]]);
  soi("relay-tai/no", 0x8f1d1d, 0.7, [[XCOC, 96.8, cocZ(0)], [XCOC, LAN[0], 19.5], [3.7, LAN[0], 19.5], [3.7, LAN[0], 4.2], [3.7, 148 + D, 4.2], [29.5, 148 + D, 4.2], [29.5, 151 + D, 8]], true);
  for (const y of [127, 162]) { bo(bo_("relay-tai"), 2.3, y - 2, 2.2, 8, y + 2, 3.2, 0.3, NHUADEN); bo(bo_("relay-tai"), 2.3, y - 2, 2.2, 5.1, y + 2, 7.4, 0.4, NHUADEN); tru(bo_("relay-tai"), 6.6, y, 3.2, 3.7, 1.9, KIM, 14); }
  // GND của khoá luồn sát đáy, dưới ba lõi của cáp NGUỒN: chỗ duy nhất hai cáp phải cắt nhau
  soi("khoa/gnd", DEND, 0.7, [[33.5, 151 + D, 8], [33.5, 147.5 + D, 3.6], [xcut(CGND, 2), 147.5 + D, 3.6], [xcut(CGND, 2), 157, 3.6], [xcut(CGND, 2), 157, 14], [xcut(CGND, 2), YG, 14]]);
  // Bốn lõi ra hộp ngoài: 12 V qua cầu chì 1 A, GND, rồi A và B vào cọc của bo
  soi("ngoai/chi", DO12, 0.7, [...hc(4, LAN[2]), [XCHI, LAN[2], 14], [XCHI, LAN[2], 6.6], [XCHI, 117.5 + D, 6.6]]);
  soi("ngoai/12v", M4[0], 0.7, [[XCHI, 140.5 + D, 6.6], [XCHI, 142.8 + D, 6.6], [78.7, 142.8 + D, 6.6], [78.7, 148 + D, 6.6]]);
  soi("ngoai/gnd", M4[1], 0.7, [[77.1, 148 + D, 6.6], [77.1, 159, 6.6], [xcut(CGND, 4), 156, 14], [xcut(CGND, 4), YG, 14]]);
  // A, B xoắn đôi suốt đoạn trong hộp, chỉ tách ra ở cọc và ở miệng cáp
  { const x = XCOC, y = 145.9 + D, zt = (cocZ(2) + cocZ(3)) / 2, giua = vuong([[x, 96.8, zt], [x, 100.1, zt], [103, 100.1, zt], [103, 112, zt], [103, 116, 4.2], [103, y, 4.2], [81, y, 4.2], [81, 148.4 + D, 6.6]], 3);
    xoan(giua, 0.68, 8, new THREE.Vector3(0, 0, -2.54), new THREE.Vector3(-0.8, 0, 0), [7, 4]).forEach((c, i) => { if (!i) CONG.rs485 = c; ghi("rs485/" + "ab"[i], v.them(bo_("rs485"), new THREE.TubeGeometry(c, 260, 0.65, 8), chat(M4[2 + i], 0.55))); }); }
  cos("relay-tai/com", XCOC, 97.2, cocZ(1), 1, 0x8d9298); cos("relay-tai/no", XCOC, 97.2, cocZ(0), 1, 0x8d9298);
  kep("nguon", 20, 146.5 + D, true); kep("rs485", 94, 145.9 + D, true);
  // Cáp ra ngoài: vỏ cáp qua thanh lược, nhãn kẹp trên cáp; "HỘP NGOÀI" chui qua lỗ lưng
  function ra(id, ten, x, vo) { const g = bo_(id), ngoai = id === "ngoai"; CONG[id] = vuong(ngoai ? [[x, 145 + D, 7], [x, 147 + D, 6], [x, 147 + D, -20]] : [[x, 149 + D, 9], [x, 171 + D, 11]]); v.them(g, new THREE.TubeGeometry(vuong(ngoai ? [[x, 147 + D, 7.5], [x, 147 + D, -20]] : [[x, 150 + D, 9], [x, 156 + D, 11], [x, 171 + D, 11]]), 60, 2.9, 12), chat(vo, 0.6)); nhan(g, ten, x, (ngoai ? 154 : 158.4) + D, 14.4, ngoai ? 17 : 13, 3.6, "#f2c230"); }
  ra("khoa", "KHOÁ", 31.5, 0x5b3a22); ra("nguon", "NGUỒN", 48.5, 0x2a2c30); ra("ngoai", "HỘP NGOÀI", 79, 0x5d7f9c);
  // Máng răng lược cho dây 12 V: đế bắt hai vít đầu chìm, hai thành xẻ khe cho dây rẽ ra, nắp vẽ trong để thấy dây
  const mang = nhom("trong.mangday"), XM = 11.4, XM1 = XM + 88, ZM = 27.2, NAPMANG = chat(0xe4edf1, 0.2, 0, { transparent: true, opacity: 0.28, depthWrite: false });
  khoi(mang, XM, MY0, 2.2, XM1, MY1, 3.4, TRANG); for (const y of [MY0, MY1 - 1.2]) { khoi(mang, XM, y, 3.4, XM1, y + 1.2, 5, TRANG); khoi(mang, XM, y, 5, xk(-1) - 1.7, y + 1.2, ZM - 1.6, TRANG); for (let i = -1; i < 14; i++) khoi(mang, xk(i) + 1.7, y, 5, Math.min(xk(i) + 4.1, XM1), y + 1.2, ZM - 1.6, TRANG); }
  for (const x of [xk(0) + 2.9, xk(11) + 2.9]) { tru(mang, x, MY0 + RM / 2, 3.4, 3.48, 5.6, KIM); tru(mang, x, MY0 + RM / 2, 3.48, 3.5, 2.4, DEN, 6); }
  { const n = bo(mang, XM, MY0 - 0.5, ZM - 1.6, XM1, MY1 + 0.5, ZM, 0.4, NAPMANG); n.castShadow = false; n.renderOrder = 3; }

  // ---- Hai nắp ----
  const nap = nhom("trong.vo"), TR = chat(0xefeee8, 0.65);
  { const s = lo(chuNhat(0, 0, W, MY1 + 2.5, 10), XN, YN, 9.4); tam(nap, s, H, H + 2.2, TR, 0.6); tam(nap, chuNhat(0, MY1 + 3.1, W, L, 10), H, H + 2.2, TR, 0.6);
    for (const [x, y] of GOC4) { tru(nap, x, y, H + 2.2, H + 2.5, 5, KIM); tru(nap, x, y, H + 2.5, H + 2.52, 2.4, DEN, 6); } }
  gop(goc);
  function dat() { nap.position.z = 150 * st.mo; nap.visible = st.mo < 0.98; canRelay.rotation.x = 0.16 * (1 - st.relay); if (MA.transparent !== st.trong) { Object.assign(MA, { transparent: st.trong, opacity: st.trong ? 0.16 : 1, depthWrite: !st.trong, needsUpdate: true }); } denRelay.emissiveIntensity = 1.4 * st.relay; }
  return { goc, st, dat, V, phan, day, CONG, nap, mang, denLed, de, DAI_HA };
}
