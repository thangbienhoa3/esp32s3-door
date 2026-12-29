import { gsap } from "gsap";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { taoTamper } from "./tamper.js";
import { taoDien } from "./dien.js";
import { taoMan } from "./manhinh.js";
import { taoBanVe } from "./banve.js";
import { taoKe } from "./ke.js";
import D from "du-lieu";
import B from "ban-ve";
import GLB from "board";
import matF from "./matF.webp";
import matB from "./matB.webp";

const im = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (q) => document.querySelector(q), S = D.so, MAT = S.PCB_Z + S.PCB_T;   // MAT: mặt trên board
const CAM_TREN = 0xe8590c, CAM_DUOI = 0x1c6dd0;

// ---- Nội dung ----
const NGHIA = {
  CAM_XCLK: "ESP32 cấp xung nhịp cho camera", CAM_PCLK: "Nhịp báo có 1 byte ảnh mới", CAM_HREF: "Đang truyền một dòng ảnh", CAM_VSYNC: "Bắt đầu một khung ảnh",
  CAM_SIOD: "Dữ liệu cài đặt camera", CAM_SIOC: "Xung nhịp cài đặt camera", CAM_RESET: "Kéo lên 2,8 V qua R8, camera luôn chạy", CAM_PWDN: "Kéo xuống GND qua R9, camera luôn bật",
  CAM_AVDD: "Nguồn 2,8 V phần cảm biến", CAM_DOVDD: "Nguồn 2,8 V phần tín hiệu", CAM_AFVDD: "Nguồn 2,8 V mô tơ lấy nét", CAM_DVDD: "Nguồn lõi, camera tự tạo; board chỉ gắn tụ C15",
  LCD_VCC: "Nguồn 3,3 V qua FB2", LCD_CS: "Chọn màn hình", LCD_RES: "Khởi động lại màn và cảm ứng", LCD_DC: "Phân biệt lệnh và hình ảnh", LCD_SDA: "Dữ liệu hình ảnh", LCD_SCL: "Xung nhịp hình ảnh",
  LCD_BL: "Bật tắt, chỉnh sáng đèn nền", I2C_SCL: "Xung nhịp cảm ứng", I2C_SDA: "Dữ liệu cảm ứng", TOUCH_INT: "Báo có ngón tay chạm",
  "12V_IN": "Nguồn 12 V vào", RS485_A: "Dây A tới bộ relay trong nhà", RS485_B: "Dây B tới bộ relay trong nhà",
  RS485_RX: "ESP32 nhận từ RS-485", RS485_TX: "ESP32 gửi ra RS-485", RS485_DE: "Chọn gửi hay nhận",
  TSW1: "Công tắc sau: hộp bị gỡ khỏi tường", TSW2: "Công tắc trước: nắp bị mở", GND: "Mát chung",
};
for (let i = 2; i < 10; i++) NGHIA["CAM_Y" + i] = `Dữ liệu ảnh, bit D${i - 2}`;
const noi = (ref) => gop(D.noi[ref].map((x) => ({ ...x, dau: ref })));
function gop(ds) {   // các chân cùng net của một đầu nối nằm chung một dòng
  const m = new Map();
  for (const x of ds) { const k = x.dau + x.net; m.has(k) ? m.get(k).chan.push(x.chan) : m.set(k, { ...x, chan: [x.chan] }); }
  return [...m.values()].sort((a, b) => (a.net === "GND") - (b.net === "GND") || !a.kit - !b.kit || a.chan[0] - b.chan[0]);
}
const buoc = (...ds) => ds.map(([net, chu]) => ({ net, nets: [net], chu }));
const PHAN = {
  cam: { ten: "Camera OV5640", ngan: "Cáp dẹt 24 sợi, cắm vào J2", refs: ["J2"], khoi: "cam", dong: () => noi("J2"),
    chu: "Camera nằm trên nắp, cáp dẹt cắm vào đầu J2 của board. Board dẫn tiếp từng dây sang kit ESP32. Tám dây CAM_Y2 đến CAM_Y9 chở hình ảnh." },
  man: { ten: "Màn hình cảm ứng 3.5 inch", ngan: "Cáp dẹt 14 sợi, cắm vào J3", refs: ["J3"], khoi: "man", dong: () => noi("J3"),
    chu: "Màn MSP3526 bắt vào mặt trong của nắp. Cáp dẹt đi từ mép trên màn, vòng qua trước kit ESP32 rồi cắm vào J3. Hình ảnh đi bằng SPI, cảm ứng đi bằng I2C." },
  kit: { ten: "Kit ESP32-S3", ngan: "Cắm vào hai hàng chân J10, J12", refs: ["J10", "J12"], khoi: "kit", dong: () => Object.entries(D.kit).filter(([n]) => n !== "KIT_5V").map(([net, k]) => ({ net, kit: k, dau: k.dau, chan: [k.chan], nets: [net] })),
    chu: "Bộ não của thiết bị. Bo ESP32-S3-CAM 40 chân không hàn chết mà cắm vào hai hàng chân cái, tháo ra được. Cắm vào lỗ 2 đến 21, để trống lỗ 1 và 22, anten quay về phía lỗ 1. Cắm lệch một lỗ thì 5 V chạm GND." },
  nguon: { ten: "Nguồn 12 V xuống 5 V", ngan: "U5 và cuộn L1", refs: ["U7", "R24", "C26", "U5", "L1", "D4", "FB1", "C1", "C2", "C3", "C4", "C5", "C6", "D3"],
    dong: () => buoc(["12V_IN", "Từ cầu đấu J4. D4 chặn xung điện áp"], ["12V_P", "Sau U7, chống cắm ngược cực và quá dòng"], ["VIN", "Sau FB1 lọc nhiễu, vào U5"], ["SW", "U5 đóng cắt, đi vào cuộn L1"], ["+5V", "Điện 5 V, nuôi U3"], ["KIT_5V", "Qua D3 tới chân 5V của kit"]),
    chu: "Điện 12 V vào ở J4, đi lần lượt qua các chặng dưới đây. D3 chỉ cho dòng đi về phía kit, nên cắm USB vào kit không đẩy ngược lên 5 V. U7 tự ngắt khi dòng vượt khoảng 1 A. Chỗ chập nằm trước U7 thì U7 không đỡ được, nên vẫn gắn cầu chì 1 A trên dây dương.",
    luu: `<div class="nutTM"><button data-sim="dien">Thử cắm điện</button></div>` },
  nguon3: { ten: "Nguồn 3,3 V và 2,8 V", ngan: "U3 cho màn, RS-485; U4 cho camera", refs: ["U3", "C7", "C25", "U4", "C11", "C12", "FB2", "FB3", "FB4", "FB5"],
    dong: () => buoc(["+3V3", "U3 hạ từ 5 V, nuôi RS-485, tamper và U4"], ["LCD_VCC", "3,3 V qua FB2, nuôi màn"], ["+2V8", "U4 hạ từ 3,3 V, riêng cho camera"], ["CAM_AVDD", "2,8 V qua FB3"], ["CAM_DOVDD", "2,8 V qua FB4"], ["CAM_AFVDD", "2,8 V qua FB5"]),
    chu: "Kit ESP32 có mạch 3,3 V riêng, nên hai mạch này chỉ nuôi các phần còn lại." },
  rs: { ten: "Dây ra bộ relay trong nhà", ngan: "J4 và chip RS-485 U6", refs: ["J4", "U6", "D5", "R10", "R11", "R23", "C17"], dong: () => [...noi("U6").filter((x) => /RX|TX|DE/.test(x.net)), ...noi("J4")],
    chu: "Relay mở khoá nằm trong nhà, không nằm trong hộp này. ESP32 gửi lệnh qua chip U6 rồi ra hai dây RS-485 ở cầu đấu J4. J4 cũng là nơi nhận nguồn 12 V. Cáp đi âm trong tường, vào thẳng lưng hộp qua lỗ có gioăng, rồi siết vào cột giữ để kéo dây không làm tuột J4." },
  tamper: { ten: "Chống cạy (tamper)", ngan: "Hai công tắc cắm vào J6, J7", refs: ["J6", "J7", "R3", "R12", "R13", "C21"], dong: () => [...noi("J6"), ...noi("J7")],
    chu: "Hai công tắc dùng chung một chân GPIO2. Mỗi công tắc đi qua một điện trở khác nhau, nên ESP32 biết cái nào đang nhả.",
    luu: `<div class="nutTM"><button data-sim="tamper">Mở mô phỏng</button></div>` },
  vo: { ten: "Vỏ hộp", ngan: "Tấm gá tường, đế và nắp trước", refs: [], khoi: "vo", dong: () => [],
    chu: "Tấm gá bắt vào tường trước. Hộp móc lên hai móc ở mép trên, ngả vào, rồi khoá bằng hai vít ở cạnh dưới. Nắp mang theo màn và camera. Kích thước ngoài 78 × 140 × 49 mm. Cạnh dưới có jack tròn ở góc trái để cắm adapter khi demo và khe hút gió, cạnh trên có khe thoát gió.",
    luu: `<table><thead><tr><th>Chỗ bắt vít</th><th>Vít</th><th>Số lỗ</th></tr></thead><tbody>${[["Tấm gá vào tường", "M4", 4], ["Miếng rời của J6 vào tường", "M4", 1], ["Tấm gá vào đế âm", "M4", 2], ["Hộp vào tấm gá, cạnh dưới", "M3", 2], ["Nắp vào đế, cạnh dưới", "M3", 2], ["Board vào đế", "M3", 3], ["Jack nguồn, cạnh dưới", "Đai ốc M8", 1], ["Màn vào nắp", "M3", 4], ["Hai công tắc tamper", "M2", 4]].map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="phu">Mô hình chỉ có chỗ bắt, không vẽ vít. Lỗ công tắc là rãnh dài 3 mm để chỉnh độ nhấn.</p>` },
};
const CHU_LK = { U3: "Hạ 5 V xuống 3,3 V", U4: "Hạ 3,3 V xuống 2,8 V cho camera", U5: "Hạ 12 V xuống 5 V", U6: "Chuyển tín hiệu ESP32 sang RS-485", L1: "Cuộn cảm của mạch 5 V", U7: "Chống ngược cực và quá dòng 12 V", J5: "Đầu cắm chừa cho cảm biến I2C", D3: "Chặn điện từ USB của kit chạy ngược", D4: "Chặn xung điện áp trên dây 12 V", D5: "Chặn xung điện áp trên dây RS-485",
  J2: "Đầu cắm cáp camera", J3: "Đầu cắm cáp màn hình", J4: "Cầu đấu nguồn 12 V và RS-485", J6: "Đầu cắm công tắc tamper sau", J7: "Đầu cắm công tắc tamper trước", J10: "Hàng chân trái của kit ESP32", J12: "Hàng chân phải của kit ESP32", J11: "Hàng chân dự phòng, không lắp" };
const LOAI = { R: "Điện trở", C: "Tụ điện", FB: "Cuộn chặn nhiễu hoặc trở 0 Ω" };

// ---- Cảnh ----
let gl;
try { gl = new THREE.WebGLRenderer({ canvas: $("#c"), antialias: true, alpha: true }); }
catch { $("#khung").innerHTML = '<p style="padding:24px">Trình duyệt này không bật được WebGL nên không hiện được mô hình 3D. Hãy thử Chrome hoặc Safari bản mới.</p>'; throw new Error("WebGL"); }
gl.setPixelRatio(Math.min(devicePixelRatio, 2));
gl.toneMapping = THREE.NeutralToneMapping;
const canh = new THREE.Scene(), may = new THREE.PerspectiveCamera(28, 1, 10, 3000), goc = new THREE.Group();
canh.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
canh.environmentIntensity = 0.55;
const den = new THREE.DirectionalLight(0xffffff, 1.7); den.position.set(-120, 200, 300); canh.add(den, goc);
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; den.castShadow = true; den.shadow.mapSize.set(2048, 2048); den.shadow.radius = 4; den.shadow.normalBias = 0.4;
Object.assign(den.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 50, far: 800 });
const den4 = new THREE.DirectionalLight(0xffffff, 1.3); den4.position.set(60, 60, -300); canh.add(den4);
const den2 = new THREE.DirectionalLight(0xffffff, 0.7); den2.position.set(260, 40, 60); const den3 = den2.clone(); den3.position.x = -260; canh.add(den2, den3);
goc.position.set(-S.W / 2, S.L / 2, -S.H / 2);
const xoay = new OrbitControls(may, $("#c")); xoay.enableDamping = true; xoay.minDistance = 60; xoay.maxDistance = 1500;

const chat = (color, roughness = 0.6, metalness = 0, them = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...them });
const NHUA = chat(0x3a3d42, 0.75), DEN = chat(0x17181a, 0.5), KIM = chat(0xc9ccd0, 0.35, 0.85), VANG = chat(0xd8b04a, 0.35, 0.8), TRANG = chat(0xe9e6da, 0.7);
const nhom = (ten, cha = goc) => { const g = new THREE.Group(); g.name = ten; cha.add(g); return g; };
// hộp theo toạ độ của vỏ: x phải, y từ mép trên xuống, z từ tường ra
function khoi(cha, x0, y0, z0, x1, y1, z1, m) { const h = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); h.position.set((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2); cha.add(h); return h; }
function tru(cha, x, y, z0, z1, d, m) { const h = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, z1 - z0, 40), m); h.rotation.x = Math.PI / 2; h.position.set(x, -y, (z0 + z1) / 2); cha.add(h); return h; }
function luoi(cha, d, m) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(d.v, 3)); g.setIndex(d.i); const h = new THREE.Mesh(toCreasedNormals(g, 0.5), m); cha.add(h); return h; }

const de = nhom("vo"); luoi(de, D.de, NHUA);
{ const [x, z] = S.JACK, y = (y0, y1, d, m, n = 32) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, y1 - y0, n), m); h.position.set(x, -(y0 + y1) / 2, z); de.add(h); };   // jack DC-022B-2.0
  y(S.L - 8.1, S.L, 8, DEN); y(S.L - S.WALL - 2, S.L - S.WALL, 11.1, KIM, 6); for (const k of [-2.7, 2.7]) khoi(de, x + k - 0.3, S.L - 14.1, z - 1.1, x + k + 0.3, S.L - 8, z + 1.1, KIM);
  const v = new THREE.Mesh(new THREE.LatheGeometry([[2.9, 0], [5, 0], [5, 3.7], [4.6, 4.1], [2.9, 4.1], [2.9, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 40), chat(0x17181a, 0.5, 0, { side: THREE.DoubleSide })); v.rotation.x = Math.PI; v.position.set(x, -S.L, z); de.add(v); y(S.L, S.L + 3.4, 2, KIM); }
const ga = nhom("vo"); luoi(ga, D.ga, chat(0xaab0b7, 0.75));   // tấm gá đứng yên trên tường
const board = nhom("board");
const kit = nhom("kit");
// Nắp quay quanh mép trên, nên có một khớp ở đó
const khop = nhom("khop"); khop.position.set(0, -S.WALL, S.H);
const trongKhop = (ten) => { const g = nhom(ten, khop), h = nhom("", g); h.position.set(0, S.WALL, -S.H); return [g, h]; };
const [nap, napV] = trongKhop("vo"), [man, manV] = trongKhop("man"), [cam, camV] = trongKhop("cam");
luoi(napV, D.nap, NHUA);

// Màn
{ const g = S.H - S.LCD_GAP, x = S.LCD_X0, y = S.LCD_TOP;
  khoi(manV, x, y, g - S.LCD_BACK, x + S.LCD_W, y + S.LCD_L, g - S.LCD_FACE, chat(0x15407a, 0.6));
  khoi(manV, x, y + S.LCD_GLASS[0], g - S.LCD_FACE, x + S.LCD_W, y + S.LCD_GLASS[0] + S.LCD_GLASS[1], g, chat(0x0c0d0f, 0.15));
  const vy = y + S.LCD_VA_TOP; khoi(manV, S.CX - S.LCD_VA[0] / 2, vy, g, S.CX + S.LCD_VA[0] / 2, vy + S.LCD_VA[1], g + 0.05, chat(0x101316, 0.2));
  khoi(manV, S.CX - 6, y + S.P2_MOUTH, g - S.LCD_BACK - 2.2, S.CX + 6, y + S.P2_MOUTH + 6, g - S.LCD_BACK, TRANG);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) tru(manV, S.CX + sx * S.LCD_HOLE[0] / 2, y + S.LCD_L / 2 + sy * S.LCD_HOLE[1] / 2, g - S.LCD_BACK - 1.6, g - S.LCD_BACK, 5.5, KIM); }
S.RA_X = S.W + 2;   // chế độ Cắm điện: màn tháo khỏi nắp, đặt bên phải hộp
const MH = taoMan({ S, manV, V: (a) => new THREE.Vector3(...a) });
// Camera
{ const [x, y] = S.CAM_C, a = S.CAM_BODY / 2, [hx, hy, hz] = S.HEATSINK, z = S.H - S.CAM_DEEP;
  khoi(camV, x - a, y - a, z, x + a, y + a, S.H - 0.6, DEN);
  tru(camV, x, y, S.H - 0.6, S.H + 1.2, 6, chat(0x222428, 0.3)); tru(camV, x, y, S.H + 1.2, S.H + 1.26, 3, chat(0x33406e, 0.08, 0.3));
  for (let i = 0; i < 4; i++) khoi(camV, x - hx / 2 + i * 1.9, y - hy / 2, z - hz, x - hx / 2 + i * 1.9 + 1.1, y + hy / 2, z - 1, KIM);
  khoi(camV, x - hx / 2, y - hy / 2, z - 1, x + hx / 2, y + hy / 2, z, KIM); }

// Kit ESP32-S3-CAM 40 chân, cắm lỗ 2-21 của J10 và J12; phần chìa ra đo trên ảnh, sai khoảng 1 mm
const [LX, LY] = D.lech, XJ = { J10: 133.6 + LX, J12: 159 + LX }, chanY = (so) => 66.5 + LY + (so - 1) * 2.54, KZ = S.KIT_Z.map((z) => z + MAT);
{ const x = (XJ.J10 + XJ.J12) / 2, y0 = chanY(2) - 1.27, y1 = chanY(21) + 1.27;
  khoi(kit, x - 14, y0, KZ[0], x + 14, y1, KZ[1], chat(0x1b1d20, 0.55));
  for (const hx of Object.values(XJ)) { khoi(kit, hx - 1.25, chanY(2) - 1.27, KZ[0] - 2.5, hx + 1.25, chanY(21) + 1.27, KZ[0], DEN);
    for (let i = 2; i < 22; i++) { khoi(kit, hx - 0.32, chanY(i) - 0.32, KZ[0] - 8, hx + 0.32, chanY(i) + 0.32, KZ[0] - 2.5, VANG); tru(kit, hx, chanY(i), KZ[1], KZ[1] + 0.5, 1.5, VANG); } }
  const my = y0 - 6; khoi(kit, x - 9, my, KZ[1], x + 9, my + 25.5, KZ[1] + 0.8, chat(0x101214, 0.6)); khoi(kit, x - 8.2, my + 6.6, KZ[1] + 0.8, x + 8.2, my + 24.6, KZ[1] + 3.1, KIM);
  for (let i = 0; i < 6; i++) khoi(kit, x - 7 + i * 2.5, my + 1.2, KZ[1] + 0.8, x - 6.4 + i * 2.5, my + 5.4, KZ[1] + 0.86, VANG);   // anten
  khoi(kit, x - 7, my + 1.2, KZ[1] + 0.8, x + 6.1, my + 1.7, KZ[1] + 0.86, VANG);
  for (const s of [-1, 1]) { khoi(kit, x + s * 6.5 - 3.9, y1 - 4.6, KZ[1], x + s * 6.5 + 3.9, y1 + 2, KZ[1] + 2.8, KIM); khoi(kit, x + s * 6.8 - 1.9, y1 - 14, KZ[1], x + s * 6.8 + 1.9, y1 - 10.4, KZ[1] + 1.6, KIM); }
  khoi(kit, x - 2.5, y0 + 33, KZ[1], x + 2.5, y0 + 38, KZ[1] + 0.9, DEN); }

// Đường đồng của net được chọn, vẽ nổi trên mặt board
const zLop = (l) => (l ? S.PCB_Z - 0.03 : MAT + 0.03);
function veDay(cha, ds, m, nho = 0, thu = 0) {   // ds: [lớp, x1, y1, x2, y2, rộng]
  const h = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, ds.length), o = new THREE.Object3D();
  ds.forEach(([l, x1, y1, x2, y2, w], i) => { o.position.set((x1 + x2) / 2, -(y1 + y2) / 2, zLop(l) + (l ? -1 : 1) * nho / 2); o.rotation.z = Math.atan2(y1 - y2, x2 - x1); w = Math.max(w, thu); o.scale.set(Math.hypot(x2 - x1, y2 - y1) + w * 0.9, w, 0.04 + nho); o.updateMatrix(); h.setMatrixAt(i, o.matrix); });
  h.raycast = () => {}; cha.add(h); return h;
}
// Hai mặt board: ảnh ghép từ các lớp KiCad (đồng, lớp phủ, chữ in)
for (const [anh, z, side] of [[matF, MAT + 0.02, THREE.FrontSide], [matB, S.PCB_Z - 0.02, THREE.BackSide]]) {
  const v = new THREE.TextureLoader().load(anh, () => (canVe = true)); v.colorSpace = THREE.SRGBColorSpace; v.anisotropy = gl.capabilities.getMaxAnisotropy();
  const h = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshStandardMaterial({ map: v, side, roughness: 0.5, alphaTest: 0.5 }));
  h.position.set(119 + LX + 30, -(65 + LY + 40), z); h.receiveShadow = true; board.add(h);
}

// Cáp: dải mỏng dựng lại mỗi khi nắp di chuyển
function cap(rong, mau) {
  const N = 60, g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  for (let i = 0; i < N - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  g.setIndex(idx);
  const h = new THREE.Mesh(g, chat(mau, 0.55, 0, { side: THREE.DoubleSide })); h.frustumCulled = false; goc.add(h);
  return { h, N, rong };
}
const capCam = cap(S.CAM_NECK, 0xc47a1e), capMan = cap(S.FFC_W, 0xf0efe8);
capCam.h.name = "cam"; capMan.h.name = "man";
const V = (a) => new THREE.Vector3(...a), GOCMO = THREE.MathUtils.degToRad(D.goc_mo);
const HINHCAP = [
  { c: capCam, d: D.cap.cam, g: cam, ngang: V([0, 1, 0]), ngangDau: () => V([0, 1, 0]).applyAxisAngle(V([1, 0, 0]), khop.rotation.x), ra: V([1, 0, 0]), vao: V([1, 0, 0]) },
  { c: capMan, d: D.cap.man, g: man, ngang: V([1, 0, 0]), ngangDau: () => V([1, 0, 0]), ra: V([0, 1, 0]), vao: V([0, 1, 0]) },
];
function veCap(mo, tach) {
  for (const { c, d, g, ngang, ngangDau, ra, vao } of HINHCAP) {
    const P0 = V(d.dong[0]), P1 = V(d.dong[59]);
    // điểm gắn trên nắp, sau khi nắp quay và tách ra
    const dau = P0.clone().sub(khop.position).add(g.position).applyAxisAngle(V([1, 0, 0]), khop.rotation.x).add(khop.position);
    const v = 0.45 * P0.distanceTo(dau) + 12, b = new THREE.CubicBezierCurve3(dau, dau.clone().addScaledVector(ra, v * 0.7), P1.clone().addScaledVector(vao, v), P1);
    const q = d.dong.map((p, i) => V(p).multiplyScalar(1 - mo - tach).addScaledVector(V(d.mo[i]), mo).addScaledVector(b.getPoint(i / 59), tach));
    const sai = dau.clone().sub(q[0]), w0 = ngangDau(), pos = c.h.geometry.attributes.position;
    q.forEach((p, i) => { const t = i / 59; p.addScaledVector(sai, (1 - t) ** 2); const w = w0.clone().lerp(ngang, t).normalize().multiplyScalar(c.rong / 2); pos.setXYZ(2 * i, p.x + w.x, p.y + w.y, p.z + w.z); pos.setXYZ(2 * i + 1, p.x - w.x, p.y - w.y, p.z - w.z); });
    pos.needsUpdate = true; c.h.geometry.computeVertexNormals(); c.h.geometry.computeBoundingSphere();
  }
}

// Cáp CAT5e từ trong tường vào lưng hộp, đứng dọc cột giữ, tách bốn lõi lên J4
const day4 = nhom("rs"), VO = chat(0x5d7f9c, 0.6), LOI = [0xe07b2b, 0xf3e3d2, 0x2f6fc0, 0xdbe6f3].map((c) => chat(c, 0.55));
{ const x = S.CABLE[0], y = 89.2, m = chat(0x3f9a5a, 0.55); khoi(day4, x - 7.8, y, MAT + 1.2, x + 7.8, y + 11, MAT + 10, m); for (let i = 0; i < 4; i++) tru(day4, x + (i - 1.5) * 3.81, y + 6, MAT + 9.6, MAT + 10.1, 2.8, KIM); }
let ongDay = [];
function veDay4(zDe, zGa) {   // zDe, zGa: đế và tấm gá đang lùi về sau bao nhiêu
  ongDay.forEach((o) => { o.geometry.dispose(); o.removeFromParent(); }); const [x, y] = S.CABLE, dinh = 15 + zDe;
  const ong = (ps, r, m) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(([a, b, c]) => V([a, -b, c])), false, "centripetal"), 40, r, 14), m); o.castShadow = true; day4.add(o); return o; };
  ongDay = [tru(day4, x, y, zGa - S.PLATE_T - 32.1, zGa - S.PLATE_T - 32, 5.5, VO), ong([[x, y, dinh], [x, y, zGa - S.PLATE_T - 32]], 2.75, VO), ...LOI.map((m, i) => { const d = (i - 1.5) * 3.81; return ong([[x + d * 0.25, y, dinh - 1], [x + d * 0.3, y, dinh + 3], [x + d * 0.8, y - 3.5, (dinh + 4 + MAT + 5) / 2 + 1], [x + d, 99.5, MAT + 5]], 0.55, m); })];
}

const TM = taoTamper({ D, S, V, MAT, LX, LY, goc, canh, khoi, tru, chat, nhom, KIM, DEN, $, giam: () => im.matches });

const TD = taoDien({ luoi, TM, D, veDay, S, V, MAT, KZ, khoi, chat, nhom, KIM, DEN, $, giam: () => im.matches, to: (r, hong) => to(r, hong ? HONG : NOI),
  tamLk: (r) => { const o = board.getObjectByName(r); return o ? goc.worldToLocal(new THREE.Box3().setFromObject(o).getCenter(V([0, 0, 0]))).toArray() : [30, -60, MAT]; } });
let daKeo = false; xoay.addEventListener("start", () => (daKeo = true));
TD.khiToi(() => { if (!daKeo && kieuNhin === "dien" && TD.co()) nhinDien("gan"); nhanDien(); }, () => { if (!daKeo && kieuNhin === "gan") nhinDien("dien"); nhanDien(); });   // người dùng đã tự xoay thì để yên

// ---- Trạng thái ----
const TACH = { ga: -85, lung: -48, de: -45, kit: 34, man: 78, cam: 100, nap: 128 };
const NHIN = { dong: [0.5, 0.16, 1.24], mo: [-0.95, 0.2, 1.22], tach: [-0.92, 0.3, 1.38], lung: [2.55, 0.2, 1.3], day: [-0.42, 0.34, 1.45], mach: [-0.22, 0.3, 1.08], tamper: [-1.02, 0.16, 1.5], dien: [-0.16, -0.24, 1.5], gan: [-0.1, 0.16, 1.1], ct: [-0.2, 0.3, 0.95] };   // góc ngang, góc cao, độ xa
let kieuNhin = "dong", tt = "dong", mo = 0, tach = 0, lung = 0, ra = 0, chon = null, dongChon = -1, lkChon = null, lucCuoi = 0, dang = null, canVe = true;
// Khi xem đường dây: ẩn nắp, cho kit và màn mờ đi để thấy board
let mo2 = [];
function xemDay(dau) {
  mo2.forEach(([o, m]) => { o.material = m; o.castShadow = true; }); mo2 = [];
  const m = tt === "mach" || tt === "dien"; de.visible = !m || tt === "dien"; ga.visible = day4.visible = !m; TM.ct.visible = !m || tt === "dien"; kit.visible = tt !== "mach"; nap.visible = !m && !dau;
  cam.visible = capCam.h.visible = !m && (!dau || dau === "J2"); MH.h.visible = tt === "dien"; man.visible = capMan.h.visible = tt === "dien" || !m && (!dau || dau === "J3");
  for (const [g, a] of tt === "dien" ? [[kit, 0.4], [de, 0.3]] : m ? [] : tt === "tamper" ? [[de, 0.2], [ga, 0.5], [nap, 0.3], [man, 0.16], [kit, 0.35]] : dau ? [[kit, 0.3], [man, 0.12]] : []) g.traverse((o) => { if (o.isMesh) { o.castShadow = false; mo2.push([o, o.material]); o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: a, depthWrite: false }); } });
  canVe = true;
}
function dat() {
  goc.position.z = -S.H / 2 + TM.st.ho;
  khop.rotation.x = -GOCMO * mo;
  ga.position.z = TACH.ga * tach + TACH.lung * lung - TM.st.ho; TM.ct.position.z = TACH.de * tach; if (tt !== "tamper" && tt !== "dien") TM.yen(GOCMO * mo, tach + lung > 0.02);
  de.position.z = TACH.de * tach; kit.position.z = TACH.kit * tach; man.position.set(S.RA_X * ra, 0, TACH.man * tach - 22 * ra); cam.position.z = TACH.cam * tach; nap.position.z = TACH.nap * tach;
  veDay4(TACH.de * tach, tach + lung ? ga.position.z : 0); veCap(mo, Math.max(tach, ra)); canVe = true;
}
function dich(kieu) {   // chỗ đặt máy nhìn cho một cách xem
  const [ng, cao, xa] = NHIN[kieu], tam = V({ dong: [0, 0, 0], mo: [0, -4, 24], tach: [0, 0, 26], lung: [0, 0, -24], day: [4, 24, 18], mach: [0, 26, -10], tamper: [0, -34, 14], dien: [30, -46, 0], gan: [0, 24, -10], ct: [-2, -50, -8] }[kieu]);
  const rong = may.aspect, hep = innerWidth <= 820, r = (1 + (hep ? { tamper: 330, dien: 230 }[kieu] ?? 170 : kieu === "dien" ? 200 : 90) / $("#khung").clientHeight) * (kieu === "day" || kieu === "mach" || kieu === "gan" || kieu === "ct" ? 175 : 330) * xa * Math.max(1, (kieu === "tach" ? 1.25 : kieu === "mo" ? 1.05 : 0.8) / rong);
  tam.y += hep ? r * 0.25 * ({ tamper: -20, ct: -20 }[kieu] ?? 80) / $("#khung").clientHeight : (kieu === "dien" ? 6000 : 2200) / $("#khung").clientHeight;   // chừa chỗ cho hàng nút phía trên
  return [tam.clone().add(V([Math.sin(ng) * Math.cos(cao), Math.sin(cao), Math.cos(ng) * Math.cos(cao)]).multiplyScalar(r)), tam];
}
function di(moi, kieu = moi) {
  const truoc = may.position.clone(); xoay.enableDamping = false; xoay.update(); xoay.enableDamping = true; may.position.copy(truoc);   // bỏ đà xoay còn dư
  tt = moi; kieuNhin = kieu; xemDay(kieu === "day" ? "board" : null); const [p, t] = dich(kieu), dichMo = moi === "mo" ? 1 : moi === "tamper" ? TM.st.goc / D.goc_mo : 0, dichTach = +(moi === "tach"), dichLung = +(moi === "lung"), dichRa = +(moi === "dien");
  const tu = { mo, tach, lung, ra, p: may.position.clone(), t: xoay.target.clone(), luc: performance.now() };
  dang = (gio) => {
    const u = im.matches ? 1 : Math.min(1, (gio - tu.luc) / 900), k = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
    mo = tu.mo + (dichMo - tu.mo) * k; tach = tu.tach + (dichTach - tu.tach) * k; lung = tu.lung + (dichLung - tu.lung) * k; ra = tu.ra + (dichRa - tu.ra) * k;
    const a = tu.p.clone().sub(tu.t), b = p.clone().sub(t), sa = new THREE.Spherical().setFromVector3(a), sb = new THREE.Spherical().setFromVector3(b);
    let dt = sb.theta - sa.theta; dt -= Math.round(dt / (2 * Math.PI)) * 2 * Math.PI;
    xoay.target.lerpVectors(tu.t, t, k);
    may.position.setFromSpherical(new THREE.Spherical(sa.radius + (sb.radius - sa.radius) * k, sa.phi + (sb.phi - sa.phi) * k, sa.theta + dt * k)).add(xoay.target);
    dat(); if (u === 1) dang = null;
  };
  if (moi !== "dien" || !TD.g.visible) TM.hienHinh(moi === "tamper" || moi === "dien", moi === "tamper"); TD.hienHinh(moi === "dien"); document.body.classList.toggle("tm", moi === "tamper"); document.body.classList.toggle("ct", kieu === "ct"); if (moi !== "tamper") $("#khung").classList.remove("bao");
  chonNut("#nut button", "t", moi);
  $("#goi").textContent = moi === "tamper" ? "Bấm nắp để mở, bấm tường để gỡ hộp." : kieu === "gan" || kieu === "ct" ? "" : moi === "dien" ? "Đã bỏ nắp để thấy bên trong. Bấm adapter để cắm hoặc rút, bấm màn để thử." : moi === "dong" ? "Bấm vào thiết bị để mở nắp. Kéo để xoay." : "Bấm vào một phần để xem nó nối đi đâu. Kéo để xoay.";
}

// ---- Tô sáng ----
const NOI = chat(0xf08c3a, 0.5, 0, { emissive: 0x8a3a00, emissiveIntensity: 0.5 });
const HONG = chat(0xd42a1c, 0.5, 0, { emissive: 0x9a1208, emissiveIntensity: 0.7 });
let daDoi = [], netVe = null, nhan = [];
const tenCua = (o) => { for (; o; o = o.parent) { if (/^(J|U|R|C|L|D|FB)\d+$/.test(o.name) && D.lk[o.name]) return ["lk", o.name]; if (["cam", "man", "kit", "vo", "rs", "tamper"].includes(o.name)) return ["phan", o.name]; } return ["phan", null]; };
function to(refs, m = NOI) {
  daDoi.forEach(([o, m]) => (o.material = m)); daDoi = [];
  for (const r of refs) board.getObjectByName(r)?.traverse((o) => { if (o.isMesh) { daDoi.push([o, o.material]); o.material = m; } });
  canVe = true;
}
const MT = { 0: new THREE.MeshBasicMaterial({ color: CAM_TREN, depthTest: false, transparent: true }), 1: new THREE.MeshBasicMaterial({ color: CAM_DUOI, depthTest: false, transparent: true }) };
function veNet(nets) {
  netVe?.removeFromParent(); netVe = null; nhan = []; $("#chu").textContent = ""; canVe = true;
  if (!nets) return;
  netVe = nhom("", board);
  const day = nets.flatMap((n) => D.dong[n]?.day ?? []), pad = nets.flatMap((n) => D.dong[n]?.pad ?? []), via = nets.flatMap((n) => D.dong[n]?.via ?? []);
  for (const l of [1, 0]) {
    const ds = day.filter((x) => x[0] === l); if (ds.length) veDay(netVe, ds, MT[l], 0.05, 0.55).renderOrder = 10 - l;
    const cs = l ? [] : [...via.map(([x, y]) => [0, x - 0.2, y, x + 0.2, y, 0.9]), ...pad.filter((p) => !p[2]).map(([, , , x, y]) => [0, x - 0.35, y, x + 0.35, y, 1.3])];
    if (cs.length) veDay(netVe, cs, MT[l], 0.05).renderOrder = 12;
  }
  const da = new Set();
  for (const [ref, so, l, x, y] of pad) {
    if (l || ref === "J11" || nets.includes("GND")) continue;
    const laKit = ref === "J10" || ref === "J12", k = laKit && Object.values(D.kit).find((q) => q.dau === ref && q.chan === +so);
    if (k && tt !== "mach" && tt !== "tamper") { const h = khoi(netVe, x - 0.35, y - 0.35, MAT, x + 0.35, y + 0.35, KZ[1] + TACH.kit, MT[0]); h.renderOrder = 11; }   // đường gióng từ lỗ cắm lên chân kit
    if (/^[RCDFL]/.test(ref) && nets.length < 2 || da.has(ref)) continue;
    da.add(ref); const s = document.createElement("span"); s.className = "chan"; s.textContent = k ? `${k.ten} (${ref} chân ${so})` : /^[JU]/.test(ref) ? `${ref} chân ${so}` : ref; $("#chu").append(s);
    nhan.push({ s, p: V([x, -y, k && tt !== "mach" ? KZ[1] + TACH.kit : MAT]) });
  }
}
// tên các khối khi tách rời
const zGa = () => TACH.lung - S.PLATE_T;
const TENLUNG = [["Móc treo hộp", () => [S.HOOK_X[1], -4, zGa() + 6]], ["Lỗ vít tường", () => [S.WALL_HOLES[1][0], -S.WALL_HOLES[1][1], zGa()]], ["Lỗ bắt đế âm", () => [S.CX, -(S.BOX_C - S.BOX_PITCH / 2), zGa()]], ["Cáp âm tường", () => [S.CABLE[0] + 9, -S.CABLE[1], zGa()]], ["Miếng tì công tắc J6", () => [S.TAB_HOLE[0], -S.TAB_HOLE[1], zGa()]]];
const TENKHOI = [["Tấm gá", () => [2, 4 - S.L, TACH.ga]], ["Đế", () => [2, -128, S.H / 2 + TACH.de]], ["Jack cắm điện", () => [S.JACK[0] - 4, -S.L + 10, S.JACK[1] + TACH.de]], ["Board", () => [S.OFF_X, -86, MAT]], ["Kit ESP32-S3", () => [22, -66, KZ[1] + TACH.kit]], ["Màn hình", () => [S.LCD_X0, -132, S.H + TACH.man]], ["Camera", () => [S.CAM_C[0] - 4, -S.CAM_C[1], S.H + TACH.cam - 8]], ["Nắp", () => [4, 8 - S.L, S.H + TACH.nap]]];
function veTen() {
  if (netVe) return; $("#chu").textContent = ""; nhan = [];
  if (tt === "lung" || tt === "tach" && nap.visible) for (const [t, p] of tt === "lung" ? TENLUNG : TENKHOI) { const s = document.createElement("span"); s.textContent = t; $("#chu").append(s); nhan.push({ s, p: V(p()) }); }
  canVe = true;
}
function datNhan() {
  const { clientWidth: w, clientHeight: h } = $("#khung"), o = [];
  for (const { s, p, phai } of nhan) {
    const q = p.clone().add(goc.position).project(may); let x = (q.x + 1) / 2 * w - s.offsetWidth - 10, y = (1 - q.y) / 2 * h - 12;
    if (s.className || phai) x += s.offsetWidth + 22;
    x = Math.max(4, Math.min(w - s.offsetWidth - 4, x));
    for (let lan = 0; lan < o.length; lan++) for (const [a, b, c] of o) if (Math.abs(b - y) < 25 && x < a + c && a < x + s.offsetWidth) y = b + 26;
    o.push([x, y, s.offsetWidth]); s.style.transform = `translate(${x}px,${y}px)`; s.style.visibility = q.z < 1 && !dang ? "" : "hidden";
  }
}

// ---- Bảng bên phải ----
const e = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const chuGiai = () => `<p class="phu"><span class="mau" style="background:#e8590c"></span>dây mặt trên <span class="mau" style="background:#1c6dd0;margin-left:10px"></span>dây mặt dưới</p>`;
function hien() {
  const b = $("#bang"); let h;
  if (tt === "tamper") { b.innerHTML = TM.html; b.scrollTop = 0; return; }
  if (tt === "dien") { b.innerHTML = TD.html; b.scrollTop = 0; TD.ve(); return; }
  if (lkChon) {
    const k = D.lk[lkChon], loai = lkChon.match(/^[A-Z]+/)[0], nhomLk = Object.entries(PHAN).find(([, p]) => p.refs.includes(lkChon));
    h = `<button id="ve">Tất cả các phần</button><h1>${lkChon}: ${CHU_LK[lkChon] ?? LOAI[loai] ?? "Linh kiện"}</h1><p>Mã linh kiện <b>${e(k.mpn)}</b>.${nhomLk ? ` Thuộc phần ${nhomLk[1].ten.replace(/^(?!OV|ESP|RS)./, (c) => c.toLowerCase())}.` : ""}</p>${chuGiai()}${bangDay(dongHien())}`;
  } else if (chon) {
    const p = PHAN[chon], ds = dongHien();
    h = `<button id="ve">Tất cả các phần</button><h1>${p.ten}</h1><p>${p.chu}</p>${p.luu ?? ""}${ds.length ? `<p class="phu">Bấm một dòng để thấy đường dây thật trên board.</p>${chuGiai()}${bangDay(ds)}` : ""}`;
  } else h = `<h1>Các phần của thiết bị</h1><p>Camera và màn hình nằm trên nắp. Cả hai cắm cáp dẹt vào board, board dẫn tiếp sang kit ESP32-S3 cắm ở giữa.</p><ul class="ds">${Object.entries(PHAN).map(([k, p]) => `<li><button data-p="${k}"><b>${p.ten}</b><span>${p.ngan}</span></button></li>`).join("")}</ul><p class="phu" style="margin-top:16px">Vỏ hộp, cáp và board dựng theo file thiết kế. Kit, màn và camera vẽ đơn giản theo kích thước của hãng. Khi tách rời, cáp được vẽ dài hơn thật.</p>`;
  b.innerHTML = h; b.scrollTop = 0;
}
function dongHien() {
  if (lkChon) { const m = new Map(); for (const [so, net] of Object.entries(D.lk[lkChon].chan)) if (net) m.has(net) ? m.get(net).chan.push(so) : m.set(net, { net, nets: [net], dau: lkChon, chan: [so], kit: D.kit[net] }); return [...m.values()]; }
  return chon ? PHAN[chon].dong() : [];
}
function bangDay(ds) {
  const buocDay = ds[0]?.chu;
  return `<table><thead><tr>${buocDay ? "<th>Đường điện</th><th>Đi đâu</th>" : "<th>Dây</th><th>Chân cắm</th><th>Chân ESP32</th>"}</tr></thead><tbody>${ds.map((x, i) => `<tr data-i="${i}" aria-selected="${i === dongChon}"><td><button>${e(x.net)}</button>${!buocDay && NGHIA[x.net.replace(/_R$/, "")] ? `<small>${NGHIA[x.net.replace(/_R$/, "")]}</small>` : ""}</td>${buocDay ? `<td>${x.chu}</td>` : `<td>${x.dau}.${x.chan.join(", ")}</td><td>${x.kit ? x.kit.ten : "Không qua"}${x.qua ? `<small>qua ${x.qua}</small>` : ""}</td>`}</tr>`).join("")}</tbody></table>${ds.some((x) => x.net === "GND") ? '<p class="phu">GND là mặt đồng phủ gần kín cả hai lớp, nên chỉ hiện phần dây riêng.</p>' : ""}`;
}
function chonPhan(k) { chon = k; lkChon = null; dongChon = -1; veNet(null); to(k ? PHAN[k].refs : []); const p = PHAN[k];
  if (!k) { if (kieuNhin === "day") di("tach"); } else if (!p.khoi) { if (tt !== "mach") di("tach", "day"); } else if (tt === "dong" || tt === "mach" || kieuNhin === "day") di("tach");
  veTen(); hien(); }
function batTamper() { chon = lkChon = null; dongChon = -1; veNet(null); to([]); di("tamper"); veNet(["TSW1", "TSW2", "TAMPER"]); nhan = []; $("#chu").textContent = ""; hien(); }
function batDien() { chon = lkChon = null; dongChon = -1; veNet(null); to([]); di("dien"); hien(); nhanDien(); }
function nhanDien() { $("#chu").textContent = ""; nhan = TD.nhan(kieuNhin).map(([t, p, phai]) => { const s = document.createElement("span"); s.textContent = t; $("#chu").append(s); return { s, p: V(p), phai }; }); canVe = true; }
function nhinDien(kieu) { if (kieu !== kieuNhin) di("dien", kieu); $("#d-gan").textContent = kieu === "gan" ? "Nhìn cả adapter" : "Nhìn gần board"; $("#d-ct").textContent = kieu === "ct" ? "Nhìn cả adapter" : "Nhìn gần công tắc"; }
for (const k of ["change", "click"]) $("#bang").addEventListener(k, ({ type, target: { id } }) => {   // có điện thì tự lại gần board để thấy dòng chạy
  if (tt !== "dien" || !$("#d-gan")) return;
  if (type === "change" && id.startsWith("t-") || type === "click" && (id === "d-ct" || id === "d-thu")) nhinDien(id === "d-ct" && kieuNhin === "ct" ? "dien" : "ct");
  else if (type === "click" && id === "m-thu") { MH.thu(); nhinDien("dien"); }
  else if (type === "click" && id === "d-cam") daKeo = false, nhinDien("dien");   // xem cảnh cắm trước, điện tới J4 mới lại gần (TD.khiToi)
  else if (type === "click" && id === "d-gan") nhinDien(kieuNhin === "gan" ? "dien" : "gan");
  else if (id === "d-dau" || type === "change" && !TD.co() && kieuNhin !== "dien") nhinDien("dien");
  nhanDien();
});
function chonLk(r) { lkChon = r; dongChon = -1; veNet(null); to([r]); veTen(); hien(); }
function chonDong(i) {
  const cu = $("#bang").scrollTop, ds = dongHien(); dongChon = i === dongChon ? -1 : i;
  if (dongChon < 0) { veNet(null); if (tt !== "mach") xemDay("board"); to(lkChon ? [lkChon] : PHAN[chon].refs); veTen(); }
  else { const x = ds[i]; if (tt !== "mach") { di("tach", "day"); xemDay(x.dau ?? "board"); } veNet(x.nets); to([...new Set([...(x.dau ? [x.dau] : []), ...(x.qua ? [x.qua] : [])])]); }
  document.querySelectorAll("tr[data-i]").forEach((r) => r.setAttribute("aria-selected", +r.dataset.i === dongChon)); $("#bang").scrollTop = cu;
}
$("#bang").addEventListener("click", (v) => { if (v.target.dataset.sim) return v.target.dataset.sim === "dien" ? batDien() : batTamper(); if (tt === "tamper" || tt === "dien") { if (v.target.id === "ve") { di("tach"); chonPhan(null); } return; }
  const p = v.target.closest("[data-p]"), d = v.target.closest("tr[data-i]"); if (p) chonPhan(p.dataset.p); else if (d) chonDong(+d.dataset.i); else if (v.target.id === "ve") chonPhan(null); });
$("#nut").addEventListener("click", (v) => { const t = v.target.dataset.t; if (!t) return; if (t === "tamper") return batTamper(); if (t === "dien") return batDien(); const tuTM = tt === "tamper" || tt === "dien"; if (tuTM) { di(t); chonPhan(null); return; } if (netVe) { dongChon = -1; veNet(null); hien(); } di(t); veTen(); });

// ---- Bấm và phím ----
const tia = new THREE.Raycaster(); let an = null;
$("#c").addEventListener("pointerdown", (v) => (an = [v.clientX, v.clientY]));
$("#c").addEventListener("pointerup", (v) => {
  if (!an || Math.hypot(v.clientX - an[0], v.clientY - an[1]) > 6) return;
  const r = $("#c").getBoundingClientRect(); tia.setFromCamera(new THREE.Vector2((v.clientX - r.left) / r.width * 2 - 1, 1 - (v.clientY - r.top) / r.height * 2), may);
  if (tt === "dien") { const m = tia.intersectObject(MH.h)[0]; if (m) MH.bam(m.uv); else if (tia.intersectObjects([TD.bam[0], TD.bam[1]()], true)[0]) $("#d-cam").click(); return; }
  if (tt === "tamper") { const t = tia.intersectObjects([nap, man, de, ga, TM.tuong], true)[0]; if (t) { let o = t.object; for (; o && o !== nap && o !== man; o = o.parent); TM.bam(!!o); } return; }
  const t = tia.intersectObjects(goc.children, true).find(({ object: o }) => { if (o.parent === netVe || o.material.opacity < 1) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; }); if (!t) return;
  if (tt === "dong") { di("mo"); veTen(); return; }
  const [loai, ten] = tenCua(t.object); if (loai === "lk") chonLk(ten); else if (ten) chonPhan(ten);
});
$("#c").addEventListener("keydown", (v) => {
  const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[v.key];
  if (v.key === "Enter" && tt === "dong") { di("mo"); veTen(); }
  if (!k) return; v.preventDefault();
  const s = new THREE.Spherical().setFromVector3(may.position.clone().sub(xoay.target)); s.theta += k[0]; s.phi = Math.max(0.1, Math.min(3, s.phi + k[1])); may.position.setFromSpherical(s).add(xoay.target); canVe = true;
});
xoay.addEventListener("change", () => (canVe = true)); xoay.addEventListener("start", () => (dang && ((mo = +(tt === "mo")), (tach = +(tt === "tach")), (lung = +(tt === "lung")), (ra = +(tt === "dien")), dat(), (dang = null))));

function co() { const { clientWidth: w, clientHeight: h } = $("#khung"); gl.setSize(w, h, false); may.aspect = w / h; may.updateProjectionMatrix(); canVe = true; }
new ResizeObserver(() => { if (!$("#khung").clientWidth) return; co(); if (!dang) { const [p, t] = dich(kieuNhin); may.position.copy(p); xoay.target.copy(t); } }).observe($("#khung"));
// Hai ô phóng to công tắc, vẽ chồng lên góc dưới khung 3D
const kinh = new THREE.PerspectiveCamera(26, 1, 52, 72);
function veKinh() {
  const d = tt === "dien", cu = [nap.visible, man.visible, ga.visible, capMan.h.visible, khop.rotation.x, ga.position.z];
  if (d) { nap.visible = ga.visible = true; man.visible = capMan.h.visible = false; khop.rotation.x = -THREE.MathUtils.degToRad(TM.st.goc); ga.position.z = -TM.st.ho; TD.g.visible = false; }
  const f = $("#khung").getBoundingClientRect(); gl.setScissorTest(true);
  for (const so of [6, 7]) {
    const r = $("#kinh" + so).getBoundingClientRect(), [x, y, w, h] = [r.left - f.left, f.bottom - r.bottom, r.width, r.height], t = TM.tam[so].clone().add(goc.position);
    kinh.aspect = w / h; kinh.updateProjectionMatrix(); kinh.up.set(...(so === 6 ? [1, 0, 0] : [0, 1, 0])); kinh.position.copy(t).add(V(so === 6 ? [6, 60, 5] : [-60, 6, -5])); kinh.lookAt(t);   // nhìn vào phía không có vách, near cắt bỏ phần che phía trước
    gl.setViewport(x, y, w, h); gl.setScissor(x, y, w, h); gl.render(canh, kinh);
  }
  if (d) { [nap.visible, man.visible, ga.visible, capMan.h.visible, khop.rotation.x, ga.position.z] = cu; TD.g.visible = true; }
  gl.setScissorTest(false); gl.setViewport(0, 0, f.width, f.height);
}
function veO(s) {
    for (const [k, nhan] of [[6, s.k6], [7, s.k7]]) { const e = $("#kinh" + k), d = !nhan || s["cat" + k]; e.classList.toggle("nha", d); e.lastElementChild.textContent = s["cat" + k] ? "đứt dây" : nhan ? "đang nhấn" : "đã nhả"; }
}
let gioCu = 0;
function vong(gio) {
  requestAnimationFrame(vong); if ($("#mo-hinh").hidden) { gioCu = gio; return; } const dt = Math.min(0.1, (gio - gioCu) / 1000); gioCu = gio; dang?.(gio);
  if (tt === "tamper") {
    const s = TM.buoc(gio, dt); if (!dang) mo = s.goc / D.goc_mo; dat(); $("#khung").classList.toggle("bao", s.ket > 0);
    veO(s);
  }
  if (tt === "dien") { TD.buoc(dt); TM.st.dien = TD.coV33(); const s = TM.buoc(gio, dt); TD.veTamper(s); veO(s);
    const m = MH.buoc(dt, { ...TD.man(), bao: s.dien && s.ket > 0 }, im.matches), o = $("#m-ket"); if (o && o.textContent !== m) o.textContent = m; $("#khung").classList.toggle("bao", TD.hong() || s.dien && s.ket > 0); canVe = true; }
  xoay.update(); if (canVe) { canVe = false; gl.render(canh, may); if (tt === "tamper" || kieuNhin === "ct") veKinh(); datNhan(); }
}

// ---- Bốn tab, nhớ trên địa chỉ trang ----
const TAB = ["gioi-thieu", "mo-hinh", "so-do", "mach-in"];
const nav = $("#tab"), vach = document.createElement("span");
nav.append(vach);
let dangXem, chuyen;
function ven(el, xuoi, duration) {
  return gsap.fromTo(el, {
    clipPath: xuoi ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", scale: 1.045
  }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration, ease: "power2.inOut", overwrite: true, clearProps: "clipPath,transform" });
}
const nhomNut = new Map();
function chonNut(selector, key, value) {
  if (!nhomNut.has(selector)) {
    const ds = [...document.querySelectorAll(selector)], hang = ds[0].parentElement;
    function themNen(ten) {
      const nen = document.createElement("span");
      nen.className = ten;
      nen.setAttribute("aria-hidden", "true");
      hang.append(nen);
      return nen;
    }
    const nen = themNen("nen-truot"), de = hang.id === "nut" ? [] : ds.map(() => themNen("nen-xam"));
    const viTri = b => ({ x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight });
    let chon;
    function datNen(duration = 0) {
      nen.hidden = !chon;
      if (chon) gsap.to(nen, { ...viTri(chon), duration, ease: "power2.inOut", overwrite: true });
    }
    const coLai = new ResizeObserver(() => {
      de.forEach((el, i) => gsap.set(el, viTri(ds[i])));
      datNen();
    });
    for (const el of [hang, ...ds]) coLai.observe(el);
    im.addEventListener("change", () => datNen());
    nhomNut.set(selector, v => {
      const cu = chon;
      chon = ds.find(b => b.dataset[key] === v);
      for (const b of ds) b.setAttribute("aria-pressed", b === chon);
      if (chon !== cu) datNen(!im.matches && cu && chon && cu.offsetTop === chon.offsetTop ? .26 : 0);
    });
  }
  nhomNut.get(selector)(value);
}
function datVach(duration = 0) {
  const a = nav.querySelector("[aria-current]");
  gsap.to(vach, { x: a.offsetLeft, width: a.offsetWidth, duration, ease: "power3.out", overwrite: true });
}
new ResizeObserver(() => datVach()).observe(nav);
function moTab(k, truot = false) {
  dungCuon();
  if (k === dangXem) return;
  chuyen?.progress(1);
  const cu = dangXem, moi = $("#" + k);
  dangXem = k;
  for (const t of TAB) {
    $("#" + t).hidden = t !== k;
    const a = $(`#tab a[href="#${t}"]`);
    t === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  }
  canVe = true;
  datVach(cu && !im.matches ? .48 : 0);
  if (!cu || im.matches) return;
  const truoc = $("#" + cu);
  truoc.inert = true;
  truoc.classList.add("roi");
  moi.style.zIndex = 1;
  chuyen = truot
    ? gsap.fromTo(moi, { opacity: 0, y: 64 }, { opacity: 1, y: 0, duration: .62, ease: "power2.inOut", clearProps: "transform,opacity" })
    : ven(moi, TAB.indexOf(k) > TAB.indexOf(cu), .48);
  chuyen.eventCallback("onComplete", () => {
    truoc.classList.remove("roi");
    truoc.inert = false;
    moi.style.zIndex = "";
    chuyen = null;
  });
}
const gioiThieu = $("#gioi-thieu"), lap = $("#k-lap h2");
let cuon;
function dungCuon() { cuon?.kill(); cuon = null; }
for (const loai of ["wheel", "touchstart", "pointerdown", "keydown"]) {
  document.addEventListener(loai, dungCuon, { passive: true, capture: true });
}
im.addEventListener("change", () => { cuon?.progress(1); chuyen?.progress(1); datVach(); });
function sang(k, truot = false) { history.replaceState(null, "", "#" + k); moTab(k, truot); }
$(".k-mo .k-nut").addEventListener("click", v => {
  const a = v.target.closest("a");
  if (!a || v.metaKey || v.ctrlKey || v.shiftKey || v.altKey) return;
  if (a.hash === "#mo-hinh") {
    v.preventDefault();
    sang("mo-hinh", true);
    $("#c").focus({ preventScroll: true });
  } else if (a.hash === "#k-lap") {
    v.preventDefault();
    const dich = gioiThieu.scrollTop + lap.getBoundingClientRect().top - gioiThieu.getBoundingClientRect().top - 28;
    cuon = gsap.to(gioiThieu, { scrollTop: dich, duration: im.matches ? 0 : 1.1, ease: "power2.inOut", overwrite: true,
      onComplete() { cuon = null; lap.focus({ preventScroll: true }); } });
  }
});
$("#tab").addEventListener("click", (v) => { const a = v.target.closest("a"); if (a) { v.preventDefault(); sang(a.hash.slice(1)); } });
function camDien() { document.documentElement.dataset.xong ? batDien() : setTimeout(camDien, 100); }   // chờ mô hình đọc xong
function theoDiaChi() { if (location.hash === "#cam-dien") { sang("mo-hinh"); requestAnimationFrame(() => requestAnimationFrame(camDien)); } else moTab(TAB.find((t) => "#" + t === location.hash) ?? TAB[0]); }
addEventListener("hashchange", theoDiaChi); theoDiaChi(); taoKe({ $, chonNut });
taoBanVe({ D, B, NGHIA, CHU_LK, LOAI, $, sang, chonNut });

new GLTFLoader().parse(GLB.buffer.slice(GLB.byteOffset, GLB.byteOffset + GLB.byteLength), "", ({ scene }) => {
  // KiCad xuất mét, trục y là chiều cao; đổi về mm theo toạ độ của vỏ
  scene.scale.setScalar(1000); scene.rotation.x = Math.PI / 2; scene.position.set(LX, -LY, S.PCB_Z);
  scene.traverse((o) => { if (o.isMesh && tenCua(o)[0] !== "lk") o.material = chat(0x2b3a28, 0.7); });   // thân board
  scene.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); for (const x of [de, ga, nap, man, cam, kit]) x.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); capCam.h.castShadow = capMan.h.castShadow = true;
  board.add(scene); TD.datChan(Object.fromEntries(D.dong["12V_IN"].pad.concat(D.dong.GND.pad, D.dong.RS485_A.pad, D.dong.RS485_B.pad).filter((p) => p[0] === "J4").map((p) => [p[1], p[3]]))); co(); const [p, t] = dich("dong"); may.position.copy(p); xoay.target.copy(t); dat(); di("dong"); dang = null; hien(); veTen(); requestAnimationFrame(vong); document.documentElement.dataset.xong = "1";
}, (l) => { $("#bang").innerHTML = "<h1>Không đọc được mô hình board</h1>"; console.error(l); });
