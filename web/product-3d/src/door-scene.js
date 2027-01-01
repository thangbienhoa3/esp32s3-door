// Tab "Cửa 3D": máy quay, cách xem, bấm chọn, tình huống. Hình dựng ở house.js, outdoor-box.js, indoor-box.js, board.js.
import { gsap } from "gsap";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBoard } from "./board.js";
import { createOutdoorBox } from "./outdoor-box.js";
import { createIndoorBox } from "./indoor-box.js";
import { createHouse, YC } from "./house.js";
import { createTamperPanel, KET } from "./tamper.js";
import { createPowerPanel } from "./power-panel.js";
import { NET_MEANINGS, PART_NOTES, PART_TYPES, SECTIONS, KIT_SPOTS } from "./labels.js";
import { wireNote } from "./wires.js";

const GOC = 100, V3 = (a) => new THREE.Vector3(...a), e = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const partName = (r) => PART_NOTES[r] ?? PART_TYPES[r.match(/^[A-Z]+/)[0]] ?? "Linh kiện";
const RE = matchMedia("(hover:hover)").matches;   // máy có chuột
const PI = Math.PI, DIEN12 = 0xd62f1f, TINH = 0x1c6dd0;
// goc: [góc ngang, góc cao]; tam: điểm nhìn; rong, cao: nửa khung cần thấy, mm; s: trạng thái cảnh
const KIN = { mo: 0, tach: 0, ho: 0, moT: 0, moB: 0, xuyen: 1, luon: 1 };   // xuyen: 1 tường nguyên, 0 cắt dọc tường
const XEM = {
  truoc: { goc: [-0.36, 0.07], tam: [470, 1080, 0], rong: 700, cao: 1190, s: KIN }, sau: { goc: [PI + 0.34, 0.07], tam: [430, 1080, 0], rong: 760, cao: 1190, s: KIN },
  xuyen: { goc: [-1.3, 0.1], tam: [14, YC - 12, 0], rong: 150, cao: 118, s: { ...KIN, xuyen: 0 } },
  "n-dong": { goc: [-0.42, 0.12], tam: [0, YC, 80], rong: 62, cao: 112, s: KIN }, "n-mo": { goc: [-0.3, 0.1], tam: [0, YC + 16, 100], rong: 76, cao: 122, s: { ...KIN, mo: 1 } },
  "n-tach": { goc: [-0.8, 0.2], tam: [0, YC, 205], rong: 195, cao: 135, s: { ...KIN, tach: 1 } }, "n-mach": { goc: [-0.2, 0.34], tam: [0, 0, 0], rong: 42, cao: 47, s: KIN, mach: 1 },
  "n-tamper": { goc: [-1.02, 0.02], tam: [0, YC, 85], rong: 95, cao: 112, s: KIN }, "n-dien": { goc: [-0.12, 0.3], tam: [0, 0, 0], rong: 44, cao: 54, s: KIN, mach: 1 },
  "t-dong": { goc: [PI + 0.36, 0.12], tam: [0, YC + 4, -80], rong: 100, cao: 104, s: KIN }, "t-mo": { goc: [PI + 0.16, 0.12], tam: [0, YC + 4, -76], rong: 92, cao: 102, s: { ...KIN, moT: 1 } },
  "t-bo": { goc: [PI + 0.16, 0.12], tam: [0, YC + 4, -76], rong: 92, cao: 102, s: { ...KIN, moT: 1, moB: 1 } },   // như t-mo, bỏ thêm nắp che của bo
};
const O = (k) => (k.startsWith("n-") ? "ngoai" : k.startsWith("t-") ? "trong" : "cua");

export function createDoorScene({ D, GLB, KIT, matF, matB, $, im, chonNut, sangMach }) {
  const khung = $("#khung"), cv = $("#c"), tangChu = $("#chu"), bang = $("#bang"); let gl;
  try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch { khung.innerHTML = '<p style="padding:24px">Trình duyệt này không bật được WebGL nên không hiện được mô hình 3D. Hãy thử Chrome hoặc Safari bản mới.</p>'; throw new Error("WebGL"); }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.localClippingEnabled = true; gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const canh = new THREE.Scene(), may = new THREE.PerspectiveCamera(28, 1, 10, 9000); canh.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; canh.environmentIntensity = 0.62;
  const den = new THREE.DirectionalLight(0xffffff, 1.75); den.castShadow = true; den.shadow.mapSize.set(2048, 2048); den.shadow.radius = 4; canh.add(den, den.target);
  const xoay = new OrbitControls(may, cv); xoay.enableDamping = true; xoay.minDistance = 40; xoay.maxDistance = 9000;
  let canVe = true, canBong = true; const veLai = () => { canVe = canBong = true; };
  const board = createBoard({ D, matF, matB, aniso: gl.capabilities.getMaxAnisotropy(), veLai });

  // ---- Trạng thái ----
  let HN, HT, N, TM, TD, xem = "truoc", chon = null, lk = null, dongChon = -1, th = null, muon = null, daKeo = false, nhan = [], doi = true, luc = { dt: 0 };
  const s = { ...KIN, chot: 0, relay: 0, cua: 0, gat: 0 }, cam = { a: 0, b: 0, r: 4000, x: 0, y: 0, z: 0 }; let dich = null;
  const datMay = () => { may.position.setFromSphericalCoords(cam.r, PI / 2 - cam.b, cam.a).add(xoay.target.set(cam.x, cam.y, cam.z)); may.lookAt(xoay.target); may.near = Math.max(2, cam.r * 0.02); may.far = cam.r + 6000; may.updateProjectionMatrix(); canVe = true; };
  function datDen(d) { const r = Math.max(60, Math.min(1700, d.r * 0.42)), a = d.a - 0.5; den.target.position.set(d.x, d.y, d.z); den.position.set(Math.sin(a) * r * 1.5, r * 1.5, Math.cos(a) * r * 1.5).add(den.target.position); den.shadow.normalBias = r * 0.0016; Object.assign(den.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: r * 0.1, far: r * 6 }); den.shadow.camera.updateProjectionMatrix(); den.target.updateMatrixWorld(); veLai(); }
  /** Bay tới một chỗ nhìn: { goc, tam, rong, cao }. */
  function bay(v, giay = 1.1) {
    dich = v; daKeo = false; gocMay(); const t = Math.tan(may.fov * PI / 360), phan = 1 - che() / (cao() || 1), r = Math.max(v.cao / (t * phan), v.rong / (t * may.aspect)) * 1.08, tam = v.mach ? tamMach() : v.tam;
    { const p = may.position.clone().sub(xoay.target), q = new THREE.Spherical().setFromVector3(p); Object.assign(cam, { a: cam.a + Math.atan2(Math.sin(q.theta - cam.a), Math.cos(q.theta - cam.a)), b: PI / 2 - q.phi, r: q.radius, x: xoay.target.x, y: xoay.target.y, z: xoay.target.z }); }
    const a = cam.a + Math.atan2(Math.sin(v.goc[0] - cam.a), Math.cos(v.goc[0] - cam.a)), d = { a, b: v.goc[1], r, x: tam[0], y: tam[1], z: tam[2] };
    gsap.killTweensOf(cam); datDen(d); if (im.matches || !giay) { Object.assign(cam, d); return datMay(); }
    gsap.to(cam, { ...d, duration: giay, ease: "power2.inOut", onUpdate: datMay, onComplete: datMay });
  }
  const tamMach = () => [0, YC - (xem === "n-dien" ? 8 : 3), 67];   // tâm mạch khi hộp đóng kín
  const chuyenS = (o, giay = 1) => im.matches || !giay ? (gsap.killTweensOf(s, Object.keys(o).join()), Object.assign(s, o), (doi = true)) : gsap.to(s, { ...o, duration: giay, ease: "power2.inOut", overwrite: "auto", onUpdate: () => (doi = true), onComplete: () => (doi = true) });
  function dat() {   // đưa trạng thái vào hình
    HN.st.mo = xem === "n-tamper" ? TM.tt.goc * PI / 180 : s.mo * GOC * PI / 180; HN.st.tach = s.tach; if (xem !== "n-tamper") HN.st.ho = s.ho; HN.dat();
    HT.st.mo = s.moT; HT.st.bo = s.moB; HT.st.relay = s.relay; HT.dat(); N.st.cua = s.cua; N.st.chot = Math.max(s.chot, s.gat); N.dat(); hienThi(); N.xuyen(s.xuyen); N.luon(s.luon); veLai();
  }
  let tenDay = false;   // nút "Tên dây": nhãn dây thay nhãn linh kiện
  let dangLap = "";   // đang lắp dây: "hop" là chưa treo hộp nào, "nap" là hộp ngoài chưa có kit và nắp
  let cheKit = null;   // nắp và các sợi cáp nằm trước mặt kit, ẩn đi khi chọn kit
  function hienThi() {
    const m = muon || XEM[xem].mach, trongHop = m || s.mo > 0 || s.tach > 0 || ["n-dong", "n-tamper"].includes(xem); for (const c of N.goc.children) c.visible = !m || c === HN.goc;
    HN.goc.visible = HT.goc.visible = N.capT.visible = dangLap !== "hop"; if (m) for (const c of N.goc.children) c.visible = c === HN.goc; N.capLap.visible = dangLap === "hop"; if (dangLap === "hop") for (const c of N.goc.children) if (c !== N.capLap && c.userData.phan.startsWith("day.")) c.visible = false; for (const c of HN.may.children) c.visible = !m || c === HN.pcb || xem === "n-dien" && !muon && c.userData.phan === "ngoai.day"; HN.ga.visible = !m; HN.kit.visible = !m && trongHop && !dangLap; HN.pcb.visible = trongHop;
    if (!cheKit) { cheKit = [HN.nap]; HN.may.traverse((o) => ["ngoai.cap", "ngoai.man", "ngoai.cam"].includes(o.userData.phan) && cheKit.push(o)); }
    for (const o of cheKit) o.visible = !m && !dangLap && chon !== "ngoai.kit";
    for (const c of HN.pcb.children) if (!cheKit.includes(c)) c.visible = !m || c === board.g || xem === "n-dien" && !muon && c.userData.phan === "ngoai.day";
    HT.mang.visible = !tenDay && !dangChay.length && !chon?.startsWith("trong.day."); if (dangChay.length || tenDay && xem === "sau") N.nep.visible = false;   // mở nẹp để thấy điện chạy trong dây
  }
  // Vỏ mờ đi để thấy công tắc ở chế độ chống cạy
  let mo2 = []; function lamMo(bat) { mo2.forEach(([o, m]) => (o.material = m)); mo2 = []; if (bat) for (const [g, a] of [[HN.de, 0.22], [HN.nap, 0.24], [HN.man, 0.2], [HN.ga, 0.55]]) g.traverse((o) => { if (o.isMesh) { mo2.push([o, o.material]); o.material = Object.assign(o.material.clone(), { transparent: true, opacity: a, depthWrite: false }); } }); }

  // ---- Điện và tín hiệu chạy theo dây ----
  const HATG = new THREE.SphereGeometry(1, 10, 8), nhomHat = new THREE.Group(), kHat = new Map(); canh.add(nhomHat);
  const LUONG = {   // tên: [màu, bán kính dây, [đường, khung toạ độ, 1 xuôi | -1 ngược], ...]
    luoi: () => [DIEN12, 2.6, [N.CONG.adapter, N.goc, -1]], ups: () => [DIEN12, 2.7, [N.CONG.nguon, N.goc, -1], [HT.CONG.nguon, HT.goc, -1]], v12: () => [DIEN12, 1.1, [HT.CONG["12v"], HT.goc, 1]],
    ra12: () => [DIEN12, 2.7, [HT.CONG.ngoai, HT.goc, 1], [N.CONG.tuong, N.goc, -1]], vao12: () => [DIEN12, 0.8, [HN.LOI[0].cong, HN.may, -1]],
    gui: () => [TINH, 2.7, [N.CONG.tuong, N.goc, 1], [HT.CONG.ngoai, HT.goc, -1]], guiNgoai: () => [TINH, 0.8, [HN.LOI[2].cong, HN.may, 1], [HN.LOI[3].cong, HN.may, 1]], rs: () => [TINH, 0.9, [HT.CONG.rs485, HT.goc, -1]],
    tai: () => [DIEN12, 1.1, [HT.CONG["relay-tai"], HT.goc, 1]], khoa: () => [DIEN12, 2.7, [HT.CONG.khoa, HT.goc, 1], [N.CONG.khoa, N.goc, 1]], lan: () => [TINH, 2.8, [HT.CONG.lan, HT.goc, 1], [N.CONG.lan, N.goc, 1]],
  };
  let dangChay = [], pha = 0; const m4 = new THREE.Matrix4(), p3 = new THREE.Vector3();
  function chay(ds = []) { dangChay = ds; for (const [k, h] of kHat) h.visible = ds.includes(k); if (N) dat(); canVe = true; }
  function buocLuong(dt) {
    const xa = may.position.distanceTo(xoay.target); pha += im.matches ? 0 : dt;
    for (const k of dangChay) {
      const [mau, day, ...ds] = LUONG[k](); let h = kHat.get(k); if (!h) { h = new THREE.InstancedMesh(HATG, new THREE.MeshBasicMaterial({ color: mau, toneMapped: false }), 240); h.frustumCulled = false; h.raycast = () => {}; kHat.set(k, h); nhomHat.add(h); }
      const r = Math.max(day * 1.3, Math.min(9, xa * 0.0026)), buoc = Math.max(day * 7, xa * 0.022); let i = 0;
      for (const [cong, cha, chieu] of ds) { cong.dai ??= cong.getLength(); const n = Math.min(60, Math.max(2, Math.round(cong.dai / buoc))); for (let j = 0; j < n && i < 240; j++) { const u = (j / n + pha * xa * 0.13 / cong.dai) % 1; cong.getPoint(chieu > 0 ? u : 1 - u, p3); cha.localToWorld(p3); h.setMatrixAt(i++, m4.makeScale(r, r, r).setPosition(p3)); } }
      h.count = i; h.visible = true; h.instanceMatrix.needsUpdate = true;
    }
    return dangChay.length > 0;
  }

  // ---- Khung cam quanh phần đang chọn ----
  const vien = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xe8590c, depthTest: false, transparent: true })); vien.renderOrder = 40; vien.visible = false; vien.raycast = () => {}; canh.add(vien);
  const phanCua = (o) => { for (; o; o = o.parent) if (o.userData.phan) return o.userData.phan; return null; };
  function hopCua(k) { const h = new THREE.Box3(), t = new THREE.Box3(); canh.updateMatrixWorld(true); N.goc.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && phanCua(o) === k) h.union(t.setFromObject(o, true)); }); return h; }
  function khoanh(k) { vien.visible = false; if (!k || k === "ngoai.vo" || k === "trong.vo" || k === "ngoai.mach") return null; const h = k instanceof THREE.Box3 ? k : hopCua(k); if (h.isEmpty()) return null; h.getCenter(vien.position); h.getSize(vien.scale).addScalar(2); vien.visible = !muon; return h; }

  // ---- Nhãn trên hình, bấm được ----
  const tai = (g, ...p) => () => g.localToWorld(V3(p)), hn = (k, x, y, z) => () => HN[k].localToWorld(k === "man" || k === "cam" || k === "nap" ? HN.V(x, y, z).sub(HN.khop.position) : HN.V(x, y, z)), ht = (x, y, z) => () => HT.goc.localToWorld(HT.V(x, y, z));
  const NHAN_T = () => [["Đồng hồ", "trong.dongho", ht(144, 12, 14)], ["PCB chuyển đổi", "trong.pcb", ht(106, 68, 20)], ["Mạng", "trong.mang", ht(147, 104, 21)], ["Máng răng lược", "trong.mangday", ht(90, 115, 28)], ["Cút nối, cầu chì", "trong.bo", ht(40, 148, 22)]];
  const NHAN = {
    truoc: () => [["Hộp ngoài cửa", "ngoai", hn("may", 78, 90, 40)], ["Ổ chìa", "chia", tai(N.chia, 800, 1060, 60)]],
    sau: () => [["Hộp trong nhà", "trong", ht(200, 60, 40)], ["Khoá điện", "khoa", tai(N.khoa, 716, 1120, -36)], ["Bộ lưu điện", "ups", tai(N.goc, -45, 690, -99)], ["Adapter", "adapter", tai(N.goc, 14, 420, -100)], ["Máy tính", "laptop", tai(N.goc, -560, 900, -110)], ["Cảm biến cửa", "cambien", tai(N.goc, 1100, 2075, -72)]],
    xuyen: () => [["Hộp ngoài cửa", "ngoai", hn("may", 70, 34, 44)], ["Hộp trong nhà", "trong", ht(150, 20, 38)], ["Cáp 4 lõi · 1 m", "day.tuong", tai(N.goc, 14, YC - 62, 0)]],
    "n-dong": () => [["Camera", "ngoai.cam", hn("may", 48, 30, 44)], ["Màn hình", "ngoai.man", hn("may", 64, 128, 44)]],
    "n-mo": () => [["Kit ESP32-P4", "ngoai.kit", hn("kit", 70, 16, 12)], ["Hai cáp dẹt", "ngoai.cap", hn("kit", 54, 46, 26)], ["Mạch in", "ngoai.mach", hn("pcb", 12, 110, 9)], ["Chống cạy", "ngoai.tamper", hn("de", 34, 176, 18)], ["J4, vào nhà", "ngoai.day", hn("pcb", 62, 146, 16)]],
    "n-tach": () => [["Tấm gá, đế", "ngoai.vo", hn("de", 4, 20, 42)], ["Kit ESP32-P4", "ngoai.kit", hn("kit", 20, 4, 12)], ["Mạch in", "ngoai.mach", hn("pcb", 12, 136, 9)], ["Màn hình", "ngoai.man", hn("man", 14, 176, 40)], ["Camera", "ngoai.cam", hn("cam", 28, 20, 40)], ["Nắp", "ngoai.vo", hn("nap", 6, 10, 43)]],
    "n-mach": () => [], "n-tamper": () => [["J6, công tắc sau", "ngoai.tamper", hn("ct", 46, 174, 4)], ["J7, công tắc trước", "ngoai.tamper", hn("ct", 28, 172, 22)]],
    "n-dien": () => (dienI ? [["Kit", "kit"], ["Màn", "man"], ["RS-485", "rs"]].map(([t, k]) => { const p = D.duong[k].at(-1); return [`${t} ${dienI[k].toFixed(1).replace(".", ",")} A`, null, tai(board.g, p[0], -p[1], 3)]; }).concat([[`J4 ${dienI.vao.toFixed(2).replace(".", ",")} A`, null, tai(board.g, 157, -141, 10)]]) : [["J4", "ngoai.day", tai(board.g, 157, -141, 10)]]),
    "t-dong": () => [["Nút xác nhận có đèn báo", "trong.nut", ht(185, 50, 41)]],
    "t-mo": () => [["Bo ESP32-S3", "trong.kit", ht(12, 12, 32)], ...NHAN_T()], "t-bo": () => [["Relay khoá", "trong.relay", ht(30, 31, 23)], ["Bo ESP32-S3", "trong.kit", ht(100, 30, 23)], ...NHAN_T()],
  };
  // Nhãn dây: [chữ, phần, chỗ trên dây, màu dây]. Chỗ lấy từ chính đường cong của dây nên sửa dây thì nhãn đi theo
  const tren = (g, c, t) => () => g().localToWorld(c().getPoint(t)), dt = (id, t) => tren(() => HT.goc, () => HT.CONG[id], t), dn = (id, t) => tren(() => N.goc, () => N.CONG[id], t), dh = (o, t) => tren(() => HN.may, () => o().cong, t);
  const DAY_T = () => [["Cảm biến cửa", "trong.day.cua", ht(150, 5.3, 5), "#f4f3ee"], ["Đèn nút", "trong.day.den", ht(171, 54.8, 22), "#93d998"], ["Nút", "trong.day.nut", ht(171, 62.6, 22), "#2b9a44"], ["Qua relay", "trong.day.relay-tai", ht(14, 4.4, 6), "#8f1d1d"],
    ["12 V vào bo", "trong.day.12v", dt("12v", 0.5), "#c6281e"], ["RS-485 A, B", "trong.day.rs485", dt("rs485", 0.3), "#1f5fc4"], ["Báo mất điện", "trong.day.bao", ht(172.4, 100, 5), "#e0c020"],
    ["Nguồn 12 V vào", "trong.day.nguon", dt("nguon", 0.6), "#2a2c30"], ["Ra khoá", "trong.day.khoa", dt("khoa", 0.6), "#5b3a22"], ["Ra hộp ngoài", "trong.day.ngoai", dt("ngoai", 0.1), "#5d7f9c"], ["Ra mạng", "trong.day.lan", dt("lan", 0.8), "#6b7078"]];
  const DAY = {
    sau: () => [["Cảm biến cửa", "day.cambien", dn("cambien", 0.6), "#e5e4de"], ["12 V ra khoá", "day.khoa", dn("khoa", 0.35), "#5b3a22"], ["Dây mạng", "day.lan", dn("lan", 0.45), "#6b7078"], ["12 V vào hộp", "day.nguon", dn("nguon", 0.45), "#2a2c30"], ["12 V từ adapter", "day.adapter", dn("adapter", 0.5), "#17181a"]],
    "n-mo": () => [["Cáp camera", "ngoai.cam", () => HN.CAP.cam(0.15), "#e9ebe6"], ["Cáp dẹt J10, J12", "ngoai.cap", () => HN.CAP.kit(0.5), "#9da1a6"], ["Cáp màn, J3", "ngoai.man", () => HN.CAP.man(0.3), "#eef0ec"], ["Dây J7, nắp", "ngoai.tamper", dh(() => HN.DAYTM.J7[1], 0.4), "#e8e4d8"], ["Dây J6, lưng hộp", "ngoai.tamper", dh(() => HN.DAYTM.J6[1], 0.4), "#e0b83a"], ["12 V và RS-485, J4", "ngoai.day", dh(() => HN.LOI[1], 0.2), "#e8760c"]],
    "t-mo": DAY_T, "t-bo": DAY_T,
  };
  let dienI = null;
  function ghiNhan(ds) { tangChu.textContent = ""; nhan = ds.map(([t, k, p, mau]) => { const o = document.createElement(k ? "button" : "span"); o.textContent = t; o.tabIndex = -1; if (k) o.dataset.k = k; if (mau) { o.style.setProperty("--day", mau); o.className = "day"; o.append(document.createElement("i")); } tangChu.append(o); return { o, p, vach: o.querySelector("i") }; }); canVe = true; }
  function nhanThuong() { if (muon) return; if (chon || lk || th) ghiNhan([]); else ghiNhan((tenDay && DAY[xem] || NHAN[xem])?.() ?? []); }
  /** Nhãn dây xếp hai cột hai bên hình, vạch nối vào đúng chỗ trên dây. */
  function datNhanDay() {
    const w = rong(), h = cao(), bay = gsap.isTweening(cam), ds = [];
    for (const { o: el, p, vach } of nhan) { const q = p().project(may), x = (q.x + 1) / 2 * w, y = (1 - q.y) / 2 * h, on = !bay && q.z < 1 && x > 0 && x < w && y > che() - 10 && y < h; el.style.visibility = on ? "" : "hidden"; if (on) ds.push({ el, vach, x, y, ew: el.offsetWidth }); }
    const xs = ds.map((d) => d.x), x0 = Math.min(...xs), x1 = Math.max(...xs), ho = Math.min(100, w * 0.1), buoc = 31, day = h - 90;
    for (const trai of [true, false]) {
      const cot = ds.filter((d) => d.x < (x0 + x1) / 2 === trai).sort((a, b) => a.y - b.y); let y = che() - 10;
      for (const d of cot) { d.ny = Math.max(y, d.y - 14); y = d.ny + buoc; } y = day; for (const d of cot.toReversed()) { d.ny = Math.min(d.ny, y); y = d.ny - buoc; }
      for (const d of cot) { const nx = Math.max(4, Math.min(w - d.ew - 4, trai ? x0 - ho - d.ew : x1 + ho)), bx = trai ? d.ew : 0, dx = d.x - nx - bx, dy = d.y - d.ny - 14; d.el.style.transform = `translate(${Math.round(nx)}px,${Math.round(d.ny)}px)`; d.vach.style.width = `${Math.hypot(dx, dy)}px`; d.vach.style.transform = `translate(${bx}px,14px) rotate(${Math.atan2(dy, dx)}rad)`; }
    }
  }
  function datNhan() {
    if (nhan[0]?.vach) return datNhanDay();
    const w = rong(), h = cao(), o = [];
    for (const { o: el, p } of nhan) {
      const q = p().project(may), ew = el.offsetWidth; let x = (q.x + 1) / 2 * w + 10, y = (1 - q.y) / 2 * h - 14; if (x + ew > w - 6) x -= ew + 20; x = Math.max(4, Math.min(w - ew - 4, x));
      for (let i = 0; i < o.length; i++) for (const [a, b, c] of o) if (Math.abs(b - y) < 30 && x < a + c && a < x + ew) y = b + 31;
      o.push([x, y, ew]); el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; el.style.visibility = q.z < 1 && y > che() - 10 && y < h - 20 && !gsap.isTweening(cam) ? "" : "hidden";
    }
  }

  // ---- Bảng chữ ----
  const nutVe = (t) => `<button id="ve">${t}</button>`, noiO = () => O(xem) === "ngoai" ? "Hộp ngoài cửa" : O(xem) === "trong" ? "Hộp trong nhà" : "Cánh cửa";
  const bangChu = ({ dau, ds }) => `<table><thead><tr>${dau.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${ds.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const ds = (cac) => `<ul class="ds">${cac.map(([k, t, n]) => `<li><button data-p="${k}"><b>${t}</b><span>${n}</span></button></li>`).join("")}</ul>`;
  const dsPhan = (o) => ds(Object.entries(SECTIONS).filter(([, p]) => p.o === o && p.ngan).map(([k, p]) => [k, p.ten, p.ngan]));
  function dongDay() {   // các dòng của bảng dây, mỗi dòng một net trên mạch KiCad
    if (lk) { const m = new Map(); for (const [so, net] of Object.entries(D.lk[lk].chan)) if (net) m.has(net) ? m.get(net).chan.push(so) : m.set(net, { net, nets: [net], dau: lk, chan: [so], kit: D.kit[net] }); return [...m.values()]; }
    const p = SECTIONS[chon]; if (p?.capKit) return Object.entries(D.kit).map(([net, k]) => ({ net, nets: [net], dau: k.dau, chan: [k.chan], kit: k }));
    return p?.dau ? [p.dau].flat().flatMap((d) => { const m = new Map(); for (const x of D.noi[d]) m.has(x.net) ? m.get(x.net).chan.push(x.chan) : m.set(x.net, { ...x, dau: d, chan: [x.chan] }); return [...m.values()]; }) : [];
  }
  const bangDay = (cac) => cac.length ? `<p class="phu">Bấm một dòng để thấy đường dây thật trên mạch. <span class="mau" style="background:#ff7a2a"></span>mặt trên <span class="mau" style="background:#4d9bff;margin-left:8px"></span>mặt dưới</p><table><thead><tr><th>Dây</th><th>Chân cắm</th><th>Chân kit</th></tr></thead><tbody>${cac.map((x, i) => `<tr data-i="${i}" aria-selected="${i === dongChon}"><td><button>${e(x.net)}</button>${NET_MEANINGS[x.net] ? `<small>${NET_MEANINGS[x.net]}</small>` : ""}</td><td>${x.dau}.${x.chan.join(", ")}</td><td>${x.kit ? x.kit.ten : "Không qua"}${x.qua ? `<small>qua ${x.qua}</small>` : ""}</td></tr>`).join("")}</tbody></table>` : "";
  const nutTH = () => `<ul class="ds">${Object.entries(TH).map(([k, t]) => `<li><button data-th="${k}"><b>${t.ten}</b><span>${t.ngan}</span></button></li>`).join("")}<li><button data-th="dien"><b>Cắm sai điện</b><span>Chọn nguồn và lỗi đấu dây, xem mạch chịu ra sao</span></button></li></ul>`;
  const MAU_DAY = [["mang", "#6fc795", "Mạng"], ["gio", "#6fc795", "Đồng hồ"], ["nut", "#2b9a44", "Nút"], ["den", "#93d998", "Đèn"], ["cua", "#c9c6b8", "Cửa"], ["bao", "#f2c230", "Báo mất điện"], ["12v", "#c6281e", "12 V vào bo"], ["relay-tai", "#8f1d1d", "Khoá"], ["ngoai", "#1f5fc4", "Hộp ngoài"]];
  const chonMau = () => `<p class="phu">Bấm một dây để chỉ dây đó sáng lên. Mạng và đồng hồ là đường đồng trên PCB. Sợi <span class="mau" style="background:#50555c"></span>trong cáp là GND.</p><div class="nutTM chonDay">${MAU_DAY.map(([k, m, t]) => `<button data-p="trong.day.${k}" aria-current="${chon === "trong.day." + k}"><span class="mau" style="background:${m}"></span>${t}</button>`).join("")}</div>`;
  function hien() {
    let h; const p = SECTIONS[chon];
    if (muon) return; if (xem === "n-tamper") h = TM.html; else if (xem === "n-dien") h = TD.html;
    else if (th) h = `${nutVe("Thoát tình huống")}<h1>${TH[th.k].ten}</h1><p>${TH[th.k].ngan}.</p><ol class="buoc">${TH[th.k].buoc.map((b, i) => `<li><button data-b="${i}">${b.chu}</button></li>`).join("")}</ol><div class="nutTM"><button id="th-dung">Tạm dừng</button><button id="th-lai">Xem lại</button></div><p class="phu"><span class="mau" style="background:#d62f1f"></span>điện 12 V <span class="mau" style="background:#1c6dd0;margin-left:8px"></span>tín hiệu. Hình minh hoạ theo thiết kế, chương trình chưa viết xong.</p>`;
    else if (lk) h = `${nutVe(noiO())}<h1>${lk}: ${e(partName(lk))}</h1><p>Mã linh kiện <b>${e(D.lk[lk].mpn)}</b>.</p>${bangDay(dongDay())}<p><button class="nutVien" data-lk2d="${lk}">Xem trong bản vẽ mạch in</button></p>`;
    else if (p) h = `${nutVe(noiO())}<h1>${p.ten}</h1><p>${p.chu}</p>${chon.startsWith("trong.day.") ? chonMau() : ""}${p.kit ? `<ul class="ds">${KIT_SPOTS.map(([t, , , , c], i) => `<li><button data-kit="${i}"><b>${t}</b><span>${c}</span></button></li>`).join("")}</ul>` : ""}${chon === "ngoai.tamper" ? '<div class="nutTM"><button data-t="n-tamper">Thử chống cạy</button></div>' : ""}${p.lkDs ? ds([]).replace("</ul>", p.lkDs.map((r) => `<li><button data-lk="${r}"><b>${r}</b><span>${partName(r)}</span></button></li>`).join("") + "</ul>") : ""}${p.bang ? bangChu(p.bang) : ""}${chon === "day.tuong" ? '<div class="nutTM"><button data-th="day">Xem cách nối từng bước</button></div>' : ""}${bangDay(dongDay())}`;
    else if (O(xem) === "ngoai") h = `${nutVe("Cánh cửa")}<h1>Hộp ngoài cửa</h1><p>Nhận mặt, nhận PIN rồi gửi yêu cầu. Hộp này không có relay và không chạm tới dây khoá.</p>${dsPhan("ngoai")}<p class="phu ghi">Kit và mạch in là mô hình thật của hãng và KiCad. Màn, camera, công tắc vẽ theo kích thước của hãng. Vỏ hộp lấy từ bản vẽ để in 3D, chưa in thử. Khi mở nắp hoặc tách lớp, cáp được vẽ dài hơn thật; cáp màn thật dài 80 mm.</p>`;
    else if (O(xem) === "trong") h = `${nutVe("Cánh cửa")}<h1>Hộp trong nhà</h1><p>Nơi quyết định mở cửa. Dùng một bo làm sẵn có ESP32-S3 và relay, thêm hai module và một PCB chuyển đổi. Dây siết vào cọc vít hoặc cắm đầu JST; chỉ nút, trở của đèn và hai trở chia áp phải hàn.</p>${xem !== "t-dong" ? chonMau() : ""}${dsPhan("trong")}<p class="phu ghi">Bo relay vẽ theo ảnh và kích thước của hãng, hai module theo cỡ thường gặp, PCB chuyển đổi là bản phác. Chưa mua nên chưa đo thật. Vỏ hộp là bản phác 01/01/2027.</p>`;
    else h = `<h1>Cửa hoạt động thế nào</h1><p>Hai hộp nối nhau bằng một sợi cáp xuyên tường. Bấm vào hộp để mở ra xem, hoặc chọn một tình huống.</p>${nutTH()}<h2>Xem gần</h2>${ds([["ngoai", "Hộp ngoài cửa", "Camera, màn hình, kit ESP32-P4 và mạch in"], ["trong", "Hộp trong nhà", "Bo ESP32-S3 có relay, mạng, đồng hồ"], ["khoa", "Khoá điện", "Ba chốt, gạt tay từ bên trong"], ["ups", "Bộ lưu điện", "Nuôi cả hai hộp khi mất điện"], ["day.tuong", "Cáp xuyên tường", "Bốn lõi: 12 V, GND, RS-485"]])}<p class="phu ghi">Tường, cửa và đồ đạc chỉ để minh hoạ. Hai hộp vẽ đúng tỉ lệ; hộp trong nhà còn là bản phác.</p>`;
    bang.innerHTML = h; bang.scrollTop = 0; bang.classList.toggle("co-buoc", !!th);
    if (xem === "n-dien") TD.mo();
  }

  // ---- Chuyển cách xem ----
  // Chọn một dây trong hộp trong nhà thì các dây khác mờ đi
  const CUNG = { ngoai: ["rs485"], "relay-tai": ["khoa"], "12v": ["nguon"] }; let moDay = [];
  function soiDay(k) { moDay.forEach(([o, m, b]) => { o.material = m; o.castShadow = b; }); moDay = []; if (!k?.startsWith("trong.day.")) return; k = k.slice(10);
    for (const [id, g] of Object.entries(HT.day)) if (id !== k && !CUNG[k]?.includes(id)) g.traverse((o) => { if (o.isMesh) { moDay.push([o, o.material, o.castShadow]); o.castShadow = false; o.material = Object.assign(o.material.clone(), { transparent: true, opacity: 0.1, depthWrite: false }); } }); }
  function boChon() { soiDay(); chon = lk = null; dongChon = -1; board.net(null); board.to([]); vien.visible = false; }
  function di(k, { nhin, giu, giay } = {}) {
    const cu = xem; xem = k; if (!giu) { boChon(); if (th) ketThuc(); } if (cu === "n-tamper" && k !== cu) { TM.tat(); lamMo(false); khung.classList.remove("bao"); } if (cu === "n-dien" && k !== cu) { board.dong({}); dienI = null; khung.classList.remove("bao"); }
    if (k === "n-tamper" && cu !== k) lamMo(true); document.body.classList.toggle("tm", k === "n-tamper");
    const o = O(k); $("#nut-n").hidden = o !== "ngoai"; $("#nut-t").hidden = o !== "trong"; chonNut("#nut-c button", "t", o === "ngoai" ? "truoc" : o === "trong" ? "sau" : k); if (o === "ngoai") chonNut("#nut-n button", "t", k); if (o === "trong") chonNut("#nut-t button", "t", k);
    $("#ten-day").hidden = !!th || !DAY[k]; chuyenS(XEM[k].s); bay(nhin ?? (tenDay && DAY[k] && rong() < 600 ? { ...XEM[k], rong: XEM[k].rong * (O(k) === "trong" ? 1.75 : 1.35) } : XEM[k]), giay);   // màn hẹp: lùi ra, chừa chỗ cho hai cột nhãn
    if (!th) chay(k === "xuyen" ? ["ra12", "gui"] : []); doi = true;
    if (!giu) { MAN("cho"); hien(); nhanThuong(); }
    $("#goi").textContent = th ? "" : { truoc: "Bấm vào hộp để tới gần. Kéo để xoay.", sau: RE ? "Rê chuột lên dây để xem nó nối từ đâu tới đâu." : "Bấm vào một món để xem. Kéo để xoay.", "n-dong": "Bấm màn hình để nhập PIN, bấm vỏ hộp để mở nắp.", "n-tamper": "Bấm nắp để mở, bấm chỗ khác để gỡ hộp khỏi tường.", "t-dong": "Bấm vào hộp để mở nắp.", "t-mo": RE ? "Bấm bo để bỏ nắp che, rê chuột lên dây để đọc." : "Bấm vào bo để bỏ nắp che.", ...(RE && { "t-bo": "Rê chuột lên dây để xem nó nối từ đâu tới đâu.", "n-mo": "Rê chuột lên dây để xem nó nối từ đâu tới đâu." }), "n-dien": "Kéo để xoay mạch." }[k] ?? "Bấm vào một phần để xem chú thích.";
  }
  const MAN = (t, tu) => { HN.MH.dat(t, tu); canVe = true; };
  function nhinHop(h, goc, le = 1.5) { const c = h.getCenter(new THREE.Vector3()), r = h.getSize(new THREE.Vector3()).length() / 2 * le; return { goc, tam: c.toArray(), rong: Math.max(26, r), cao: Math.max(26, r) }; }
  /** Chọn một phần: đổi cách xem nếu cần, khoanh lại và quay tới gần. */
  function chonPhan(k) {
    if (k === "ngoai") return di("n-dong"); if (k === "trong") return di("t-dong"); const p = SECTIONS[k]; if (!p) return; if (th) ketThuc();
    const xemMoi = p.o === "ngoai" ? (xem === "n-tach" && k !== "ngoai.mach" && k !== "ngoai.tamper" ? xem : p.xem) : p.o === "trong" ? (k === "trong.nut" && xem === "t-dong" ? xem : xem === "t-bo" || ["trong.relay", "trong.kit", "trong.pcb"].includes(k) || k.startsWith("trong.day.") ? "t-bo" : "t-mo") : p.o, x = XEM[xemMoi];
    if (xemMoi === "n-tamper") return di(xemMoi); boChon(); di(xemMoi, { giu: 1 }); chon = k; soiDay(k); doi = true; hien(); nhanThuong(); if (k === "ngoai.kit") nhanKit();
    if (x.mach || k.endsWith(".vo") || k === "cua") return; Object.assign(s, x.s); gsap.killTweensOf(s); dat(); const h = khoanh(k); if (h) bay(nhinHop(h, k === "ngoai.kit" ? [-0.22, 0.2] : x.goc, k === "day.tuong" ? 1.8 : k === "ngoai.kit" ? 1.1 : 1.35));
  }
  function nhanKit() { ghiNhan(KIT_SPOTS.slice(0, 7).map(([t, x, y]) => [t, "ngoai.kit", hn("kit", x, y, 12)])); }
  function chonKit(i) { const [t, x, y, r, c] = KIT_SPOTS[i], a = hn("kit", x - r, y - r, 7)(), b = hn("kit", x + r, y + r, 17)(); khoanh(new THREE.Box3().setFromPoints([a, b])); ghiNhan([[t, "ngoai.kit", hn("kit", x, y, 14)]]); bang.querySelectorAll("[data-kit]").forEach((o) => o.setAttribute("aria-current", +o.dataset.kit === i)); canVe = true; return c; }
  function chonLk(r) { if (muon) return; if (!XEM[xem].mach) di("n-mach", { giu: 1 }); boChon(); lk = r; board.to([r]); hien(); ghiNhan([[r, null, () => board.g.localToWorld(board.tam(r))]]); }
  function chonDong(i) {
    const x = dongDay()[i], cu = bang.scrollTop; dongChon = i === dongChon ? -1 : i; if (dongChon < 0) { board.net(null); board.to(lk ? [lk] : []); nhanThuong(); if (lk) ghiNhan([[lk, null, () => board.g.localToWorld(board.tam(lk))]]); }
    else { if (!XEM[xem].mach) { di("n-mach", { giu: 1 }); vien.visible = false; } const cac = board.net(x.nets); board.to([x.dau]); ghiNhan(x.net === "GND" ? [] : cac.filter((c) => !/^[CRF]/.test(c.ref) || cac.length < 5).map((c) => { const k = D.kit[x.net]?.dau === c.ref ? `${D.kit[x.net].ten} (${c.ref}.${c.so})` : `${c.ref}.${c.so}`; return [k, null, () => board.g.localToWorld(c.p.clone())]; })); }
    bang.querySelectorAll("tr[data-i]").forEach((r) => r.setAttribute("aria-selected", +r.dataset.i === dongChon)); bang.scrollTop = cu;
  }

  // ---- Tình huống ----
  const NUOI = ["ups", "v12", "ra12"], gan = (k, goc, le) => () => { canh.updateMatrixWorld(true); return nhinHop(hopCua(k), goc, le); }, SAUG = PI + 0.34;
  const TH = {
    day: { ten: "Nối dây xuyên tường", ngan: "Khoan lỗ, luồn cáp, nối hai đầu", buoc: [
      { chu: "Rút adapter và tắt bộ lưu điện. Khoan một lỗ xuyên tường, ở chỗ hai hộp sẽ che kín.", xem: "xuyen", giay: 4.5, an: "hop", s: { luon: 0 }, den: "tat" },
      { chu: "Luồn cáp bốn lõi từ trong nhà ra. Đầu phía ngoài để trần, chưa gắn phích.", xem: "xuyen", giay: 4.5, an: "hop", s: { luon: 0 }, den: "tat", lam: () => hen(0.9, () => chuyenS({ luon: 1 }, 2)) },
      { chu: "Bắt hộp ngoài lên tường, kéo cáp qua vòng cao su ở lưng hộp. Lỗ này 9,5 mm, nhỏ hơn phích, nên phải luồn dây trước.", xem: "n-mo", nhin: () => ({ goc: [-0.5, 0.16], tam: [6, YC - 30, 70], rong: 58, cao: 74 }), giay: 5.5, an: "nap", den: "tat" },
      { chu: "Siết vào phích, từ trái sang: cam, trắng cam, xanh dương, trắng xanh dương. Cột cáp vào trụ giữ rồi cắm phích vào J4.", xem: "n-mo", nhin: () => ({ goc: [-0.12, 0.2], tam: [14, YC - 52, 74], rong: 30, cao: 25 }), giay: 6, an: "nap", den: "tat" },
      { chu: "Trong nhà, nối đầu còn lại: cam vào cầu chì 1 A, trắng cam vào cút GND, xanh dương vào A+, trắng xanh dương vào B−.", xem: "t-mo", nhin: gan("trong.day.ngoai", [PI + 0.12, 0.3], 1.5), giay: 5.5, den: "tat" },
      { chu: "Chưa cấp điện vội. Đo thông mạch từng cặp chân, kiểm tra 12 V không chập GND và không ngược cực.", xem: "xuyen", giay: 5, den: "tat", lam: () => MAN("tat") },
      { chu: "Cấp điện. 12 V đi ra hộp ngoài, tín hiệu RS-485 đi hai chiều trên cùng sợi cáp.", xem: "xuyen", giay: 5, luong: ["ra12", "gui"], lam: () => MAN("cho") }] },
    mo: { ten: "Mở cửa", ngan: "Từ lúc nhìn camera tới lúc chốt thụt vào", buoc: [
      { chu: "Khách nhìn vào camera. Kit ngoài cửa so khuôn mặt với mặt đã đăng ký.", xem: "n-dong", giay: 4, lam: () => { MAN("cho"); hen(2, () => MAN("nhan")); } },
      { chu: "Đúng mặt thì nhập PIN 6 số. Sai 5 lần liền thì khoá nhập 5 phút.", xem: "n-dong", giay: 4, lam: () => { MAN("pin", true); hen(3, () => MAN("gui")); } },
      { chu: "Kit gửi yêu cầu qua chip RS-485 U6 rồi ra phích J4.", xem: "n-mach", giay: 5, lam: () => { MAN("gui"); board.dong({ gui: 0.05 }); board.to(["U6", "J4"]); } },
      { chu: "Yêu cầu đi theo cáp xuyên tường vào trong nhà.", xem: "xuyen", giay: 4.5, luong: ["gui"] },
      { chu: "Bo trong nhà kiểm tra yêu cầu rồi mới đóng relay. Lá thép bị hút xuống, tiếp điểm chạm nhau.", xem: "t-bo", nhin: gan("trong.relay", [PI + 0.5, 0.3], 1.5), giay: 5, luong: ["rs"], lam: () => hen(1.6, () => { chuyenS({ relay: 1 }, 0.12); chay(["rs", "tai", "khoa"]); }) },
      { chu: "Điện 12 V tới khoá, ba chốt thụt vào.", xem: "sau", nhin: gan("khoa", [PI + 0.25, 0.12], 1.7), giay: 3.5, luong: ["khoa"], s: { relay: 1 }, lam: () => { MAN("mo"); hen(1, () => chuyenS({ chot: 1 }, 0.25)); } },
      { chu: "Cửa mở vào trong.", xem: "sau", giay: 4, luong: ["khoa"], s: { relay: 1, chot: 1 }, lam: () => chuyenS({ cua: 1 }, 1.6) },
      { chu: "Relay chỉ đóng 3 giây rồi nhả. Cửa khép lại, chốt bật ra, hộp trong nhà ghi nhật ký.", xem: "sau", giay: 5, luong: ["lan"], s: { chot: 1, cua: 1 }, lam: () => { MAN("cho"); chuyenS({ cua: 0 }, 1.4); hen(1.5, () => chuyenS({ chot: 0, relay: 0 }, 0.2)); } }] },
    matDien: { ten: "Mất điện", ngan: "Bộ lưu điện nuôi tiếp, hết pin thì cửa vẫn khoá", buoc: [
      { chu: "Bình thường, adapter vừa nuôi hệ thống vừa sạc bộ lưu điện.", xem: "sau", nhin: () => ({ goc: [SAUG, 0.05], tam: [20, 930, -70], rong: 330, cao: 640 }), giay: 4, luong: ["luoi", ...NUOI] },
      { chu: "Mất điện lưới. Bộ lưu điện nuôi tiếp, không phải khởi động lại. Bo trong nhà biết nhờ dây báo ở GPIO9.", xem: "sau", nhin: () => ({ goc: [SAUG, 0.05], tam: [20, 930, -70], rong: 330, cao: 640 }), giay: 5, luong: NUOI, den: "pin" },
      { chu: "Hộp ngoài vẫn sáng và vẫn mở được cửa.", xem: "n-dong", giay: 4, luong: NUOI, den: "pin", lam: () => MAN("pinDien") },
      { chu: "Hết pin thì cả hai hộp tắt. Khoá cần điện mới mở, nên cửa vẫn khoá.", xem: "sau", nhin: gan("khoa", [PI + 0.25, 0.12], 2.6), giay: 4.5, den: "tat", lam: () => MAN("tat") },
      { chu: "Người trong nhà gạt tay là chốt thụt vào, ra ngoài bình thường. Người bên ngoài mở bằng chìa.", xem: "sau", giay: 5, den: "tat", lam: () => { MAN("tat"); hen(0.8, () => chuyenS({ gat: 1 }, 0.5)); hen(1.6, () => chuyenS({ cua: 1 }, 1.6)); } }] },
    cay: { ten: "Cạy hộp", ngan: "Gỡ hộp ngoài khỏi tường", buoc: [
      { chu: "Hộp áp sát tường nên công tắc sau lưng J6 đang bị nhấn.", xem: "n-dong", nhin: () => ({ goc: [-1.15, 0.05], tam: [0, YC - 20, 75], rong: 90, cao: 120 }), giay: 3.5 },
      { chu: "Hộp bị kéo khỏi tường, công tắc nhả ra. Màn chuyển đỏ và không nhận mở cửa nữa.", xem: "n-dong", nhin: () => ({ goc: [-1.15, 0.05], tam: [0, YC - 20, 85], rong: 90, cao: 120 }), giay: 4.5, lam: () => { chuyenS({ ho: 25 }, 1.2); hen(0.8, () => { MAN("bao"); khung.classList.add("bao"); }); } },
      { chu: "Trên mạch, điện áp ở GPIO20 nhảy từ 0,58 lên 0,87 V. Kit biết đúng công tắc sau vừa nhả.", xem: "n-mach", giay: 5, den: "bao", lam: () => { MAN("bao"); board.dong({ tamper: 0.05, gui: 0.05 }); board.to(["J6", "R12"]); } },
      { chu: "Trong nửa giây, hộp trong nhà nhận tin, hú còi và ghi nhật ký. Relay không đóng.", xem: "t-dong", giay: 4.5, s: { ho: 25 }, den: "bao", luong: ["gui", "lan"], lam: () => MAN("bao") },
      { chu: "Phía sau hộp chỉ có cáp nguồn và RS-485. Dây khoá nằm trong nhà, nên cạy được hộp cũng không mở được cửa.", xem: "sau", nhin: gan("day.khoa", [SAUG, 0.05], 1.05), giay: 5, s: { ho: 25 }, den: "bao", lam: () => { MAN("bao"); khoanh("khoa"); } }] },
    cat: { ten: "Cắt cáp", ngan: "Cắt sợi cáp giữa hai hộp", buoc: [
      { chu: "Hai hộp hỏi thăm nhau liên tục qua cáp RS-485.", xem: "xuyen", giay: 3.5, luong: ["ra12", "gui"] },
      { chu: "Cáp bị cắt: hộp ngoài mất cả điện lẫn tín hiệu, màn tắt.", xem: "xuyen", giay: 4, cat: 1, lam: () => MAN("tat") },
      { chu: "Quá 2,5 giây không có trả lời, hộp trong nhà báo động.", xem: "t-dong", giay: 4.5, cat: 1, den: "bao", luong: ["lan"], lam: () => MAN("tat") },
      { chu: "Relay vẫn nhả, chốt vẫn cắm. Cửa vẫn khoá.", xem: "sau", nhin: gan("khoa", [PI + 0.25, 0.12], 2.2), giay: 4, cat: 1, den: "bao", lam: () => MAN("tat") }] },
  };
  // Cáp bị cắt: chỉ còn nửa sợi phía hộp ngoài
  const catCap = (cat) => N.capT.traverse((o) => { if (o.isMesh) { const g = o.geometry; g.setDrawRange(0, cat ? Math.round((g.index ?? g.attributes.position).count * 0.45 / 3) * 3 : Infinity); } });
  let cho = []; const hen = (g, f) => cho.push(gsap.delayedCall(im.matches ? 0 : g, f));
  let kDen = ""; function datDenBao(k = "") { kDen = k; const m = { tat: 0x222422, bao: 0xe0261a }[k] ?? 0x39b54a, on = k !== "tat"; HT.denLed.color.set(m); HT.denLed.emissive.set(on ? m : 0); N.denAd.emissive.set(k === "pin" || k === "tat" ? 0 : 0x39b54a); N.denUps.emissive.set(on ? (k === "pin" ? 0xe08a1a : 0x39b54a) : 0); canVe = true; }
  function vaoBuoc(i) {
    cho.forEach((c) => c.kill()); cho = []; const t = TH[th.k], b = t.buoc[i]; th.i = i; dangLap = b.an ?? ""; boChon(); ghiNhan([]); board.dong({}); khung.classList.toggle("bao", b.den === "bao");
    gsap.killTweensOf(s); const nen = { chot: 0, relay: 0, cua: 0, gat: 0, ho: 0, ...b.s }, x = XEM[b.xem]; catCap(b.cat);
    di(b.xem, { giu: 1, nhin: b.nhin?.() ?? undefined, giay: 1.2 }); chuyenS({ ...x.s, ...nen }, 0.7); chay(b.luong ?? []); datDenBao(b.den); b.lam?.();
    bang.querySelectorAll("[data-b]").forEach((o) => { o.setAttribute("aria-current", +o.dataset.b === i ? "step" : "false"); if (+o.dataset.b === i) { const r = o.getBoundingClientRect(), q = bang.getBoundingClientRect(); if (r.bottom > q.bottom || r.top < q.top) bang.scrollBy({ top: r.top - q.top - 60, behavior: im.matches ? "auto" : "smooth" }); } });
    if (!th.dung && i + 1 < t.buoc.length) cho.push(gsap.delayedCall(b.giay + 1, () => vaoBuoc(i + 1))); if (i + 1 === t.buoc.length) { th.dung = true; ghiDung(); }
  }
  function ghiDung() { const o = $("#th-dung"); if (o) { o.textContent = th.dung ? "Chạy tiếp" : "Tạm dừng"; o.disabled = th.i + 1 === TH[th.k].buoc.length; } }
  function batDau(k) { if (k === "dien") return di("n-dien"); if (th) ketThuc(); boChon(); th = { k, i: 0, dung: im.matches }; hien(); nhanThuong(); vaoBuoc(0); ghiDung(); }
  function ketThuc() { cho.forEach((c) => c.kill()); cho = []; th = null; dangLap = ""; catCap(false); datDenBao(); board.dong({}); board.to([]); chay(); khung.classList.remove("bao"); vien.visible = false; gsap.killTweensOf(s); chuyenS({ chot: 0, relay: 0, cua: 0, gat: 0, luon: 1 }, 0.5); }

  // ---- Bấm ----
  bang.addEventListener("click", ({ target: t }) => {
    const d = (k) => t.closest(`[data-${k}]`)?.dataset[k]; let k;
    if (t.id === "ve") { if (th || O(xem) !== "cua" && !chon && !lk && !["n-tamper", "n-dien"].includes(xem)) { const o = th ? "truoc" : O(xem) === "trong" ? "sau" : "truoc"; di(o); } else if (O(xem) === "ngoai") di(xem === "n-tach" ? xem : "n-mo"); else di(xem === "t-dong" ? "t-mo" : xem); }
    else if (t.id === "th-dung") { th.dung = !th.dung; ghiDung(); if (th.dung) { cho.forEach((c) => c.kill()); cho = []; } else vaoBuoc(th.i + 1); } else if (t.id === "th-lai") batDau(th.k);
    else if ((k = d("b"))) { th.dung = true; vaoBuoc(+k); ghiDung(); } else if ((k = d("th"))) batDau(k); else if ((k = d("p"))) chonPhan(k); else if ((k = d("lk2d"))) sangMach(k); else if ((k = d("lk"))) chonLk(k); else if ((k = d("kit"))) chonKit(+k); else if ((k = d("i"))) chonDong(+k); else if (t.dataset.t) di(t.dataset.t);
  });
  $("#ten-day").addEventListener("click", ({ currentTarget: t }) => { t.setAttribute("aria-pressed", tenDay = !tenDay); doi = true; if (chon || lk || rong() < 600) di(xem); else nhanThuong(); });
  $("#nut").addEventListener("click", ({ target: t }) => t.dataset.t && di(t.dataset.t)); tangChu.addEventListener("click", ({ target: t }) => t.dataset.k && chonPhan(t.dataset.k));
  const tia = new THREE.Raycaster(); let an = null; cv.addEventListener("pointerdown", (v) => (an = [v.clientX, v.clientY]));
  function trung(v, ds = [N.goc]) { const r = cv.getBoundingClientRect(); tia.setFromCamera(new THREE.Vector2((v.clientX - r.left) / r.width * 2 - 1, 1 - (v.clientY - r.top) / r.height * 2), may); return tia.intersectObjects(ds, true).filter(({ object: o }) => { for (; o; o = o.parent) if (!o.visible) return false; return true; }).filter((t) => !t.object.material.clippingPlanes || N.dao.distanceToPoint(t.point) > 0); }
  cv.addEventListener("pointerup", (v) => {
    if (!an || Math.hypot(v.clientX - an[0], v.clientY - an[1]) > 6) return; const cac = trung(v);
    if (muon) { const r = cac.map((t) => board.ten(t.object)).find(Boolean) ?? null; return muon.bam(r); }
    if (xem === "n-tamper") { const t = cac[0]; if (t) { let o = t.object; for (; o && o !== HN.nap && o !== HN.man; o = o.parent); TM.bam(!!o); } return; }
    const t = cac.find((x) => (x.object.material.opacity ?? 1) > 0.3); if (!t) return; const p = phanCua(t.object), ref = board.ten(t.object);
    if (xem === "n-dong" && t.object.userData.man) { if (th) { ketThuc(); hien(); } HN.MH.bam(t.uv); canVe = true; return; }
    if (O(xem) === "cua") { if (p?.startsWith("ngoai")) chonPhan("ngoai"); else if (p?.startsWith("trong")) chonPhan("trong"); else if (SECTIONS[p]) chonPhan(p); return; }
    if (xem === "n-dong") return p?.startsWith("ngoai") ? di("n-mo") : di("truoc"); if (xem === "t-dong") return p === "trong.nut" ? chonPhan(p) : p?.startsWith("trong") ? di("t-mo") : di("sau");
    if (ref && (XEM[xem].mach || p === "ngoai.mach")) return xem === "n-dien" ? undefined : chonLk(ref);
    if (p === "ngoai.kit" && chon === p) { const q = HN.kit.worldToLocal(t.point.clone()), x = q.x + 39.2, y = 94.1 - q.y, i = KIT_SPOTS.map(([, a, b, r], i) => [Math.hypot(a - x, b - y) / r, i]).sort((a, b) => a[0] - b[0])[0]; if (i[0] < 1.6) return void chonKit(i[1]); }
    if (SECTIONS[p]) chonPhan(p);
  });
  // ---- Rê chuột lên dây: dây gì, nối từ đâu tới đâu ----
  const theDay = $("#the-day"), anThe = () => (theDay.hidden = true); let reToi = null;
  const ghiCua = (t) => { for (let o = t.object; o; o = o.parent) { const g = wireNote(D, o.userData.day, t.uv?.x) ?? (o.userData.day ? null : wireNote(D, o.userData.phan)); if (g) return g; if (o.userData.phan) return null; } return null; };
  const thayDuoc = ({ object: o }) => { if ((o.material.opacity ?? 1) <= 0.3) return false; for (; o; o = o.parent) if (o === N.nep) return false; return true; };   // nhìn xuyên nẹp và nắp máng
  function dayDuoi(v) {
    const t = trung(v).find(thayDuoc), g = t && ghiCua(t); if (g) return [g, t];
    const ds = []; N.goc.traverseVisible((o) => o.isMesh && !o.isInstancedMesh && ghiCua({ object: o }) && ds.push(o));   // dây mảnh: dò thêm quanh con trỏ 5 px, bỏ dây bị vật khác che
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = trung({ clientX: v.clientX + 5 * Math.cos(a), clientY: v.clientY + 5 * Math.sin(a) }, ds).find(thayDuoc); if (q && q.distance < (t?.distance ?? Infinity) + 1) return [ghiCua(q), q]; }
    return null;
  }
  function reDay(v) {
    const c = !muon && !v.buttons && !gsap.isTweening(cam) && dayDuoi(v); if (!c) return anThe();
    const [[ten, tu, den, chu], { object: o }] = c, r = khung.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top;
    theDay.innerHTML = `<b>${o.material.map ? "" : `<span class="mau" style="background:#${o.material.color.getHexString()}"></span>`}${e(ten)}</b><dl><dt>Từ</dt><dd>${e(tu)}</dd><dt>Đến</dt><dd>${e(den)}</dd></dl><p>${e(chu)}</p>`; theDay.hidden = false;
    const w = theDay.offsetWidth, h = theDay.offsetHeight; theDay.style.transform = `translate(${Math.round(x + 18 + w > r.width - 8 ? Math.max(8, x - w - 18) : x + 18)}px,${Math.round(Math.max(8, Math.min(r.height - h - 8, y + 14)))}px)`;
  }
  cv.addEventListener("pointermove", (v) => { if (v.pointerType === "touch" || !N) return; if (!reToi) requestAnimationFrame(() => { const t = reToi; reToi = null; if (t) reDay(t); }); reToi = v; });
  for (const k of ["pointerleave", "pointerdown"]) cv.addEventListener(k, () => { reToi = null; anThe(); }); xoay.addEventListener("change", anThe);
  cv.addEventListener("keydown", (v) => { const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[v.key]; if (!k) return; v.preventDefault(); gsap.killTweensOf(cam); const q = new THREE.Spherical().setFromVector3(may.position.clone().sub(xoay.target)); q.theta += k[0]; q.phi = Math.max(0.1, Math.min(3, q.phi + k[1])); may.position.setFromSpherical(q).add(xoay.target); canVe = true; });
  xoay.addEventListener("start", () => { gsap.killTweensOf(cam); daKeo = true; }); xoay.addEventListener("change", () => (canVe = true));

  // ---- Khung vẽ ----
  const cha = () => cv.parentElement, rong = () => cha().clientWidth, cao = () => cha().clientHeight, che = () => (muon ? 0 : $("#nut").offsetHeight + 20);
  function co() { const w = rong(), h = cao(); if (!w || !h) return; gl.setSize(w, h, false); may.aspect = w / h; gocMay(); canVe = true; if (HN && dich && !daKeo) { const v = dich; bay(v, 0); } }
  const gocMay = () => { const w = rong(), h = cao(); if (w && h) may.setViewOffset(w, h, 0, -che() / 2, w, h); };   // chừa chỗ cho hàng nút phía trên
  const coLai = new ResizeObserver(co); coLai.observe(khung);
  let gioCu = 0; function vong(gio) {
    requestAnimationFrame(vong); const dt = Math.min(0.1, (gio - gioCu) / 1000); gioCu = gio; if (!cha().offsetParent && !cha().clientWidth) return;
    if (xem === "n-tamper" && !muon) { const k = TM.buoc(gio, dt).ket; khung.classList.toggle("bao", k > 0); HN.MH.dat(k ? "bao" : "cho"); }
    if (doi) { doi = false; dat(); if (chon && vien.visible) khoanh(chon); }
    if (!muon && HN.MH.buoc(dt, im.matches)) canVe = true; if (board.buoc(im.matches ? 0 : dt)) canVe = true; if (!muon && buocLuong(dt)) canVe = true;
    if ((kDen === "pin" || kDen === "bao") && !im.matches) { const on = kDen === "pin" ? gio % 2000 < 1000 : gio % 500 < 250; if (HT.denLed.userData.on !== on) { HT.denLed.userData.on = on; HT.denLed.emissiveIntensity = on ? 1 : 0.05; canVe = true; } } else if (HT.denLed.userData.on === false) { HT.denLed.userData.on = true; HT.denLed.emissiveIntensity = 0.9; }
    nhomHat.visible = !muon && !XEM[xem].mach; xoay.update(); if (canVe) { canVe = false; if (canBong) { gl.shadowMap.needsUpdate = true; canBong = false; } gl.render(canh, may); datNhan(); }
  }

  const doc = (g) => new Promise((o, l) => new GLTFLoader().parse(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength), "", o, l));
  const xong = Promise.all([doc(GLB), doc(KIT)]).then(([a, b]) => {
    board.nap(a.scene); HN = createOutdoorBox({ board, kitGlb: b.scene }); HT = createIndoorBox(); N = createHouse({ HN, HT }); canh.add(N.goc);
    TM = createTamperPanel({ D, st: HN.st, GOC: 25, giam: () => im.matches, $, doi: () => (doi = true) }); TD = createPowerPanel({ $, khi: (kq, I) => { if (xem !== "n-dien") return; dienI = I; board.dong(I ? { kit: I.kit, man: I.man, rs: I.rs } : {}, I ? I.vao / I.v5 : 0); board.to(kq.hong, true, kq.tac); khung.classList.toggle("bao", kq.muc === "hong"); ghiNhan(NHAN["n-dien"]()); } });
    HN.MH.khiGui(() => { if (!th && xem === "n-dong") { th = { k: "mo", i: 2, dung: false }; hien(); nhanThuong(); hen(0.9, () => vaoBuoc(2)); ghiDung(); } });
    co(); Object.assign(cam, { a: -0.36, b: 0.07 }); di("truoc", { giay: 0 }); dat(); requestAnimationFrame(vong); document.documentElement.dataset.xong = "1";
  }).catch((l) => { bang.innerHTML = "<h1>Không đọc được mô hình 3D</h1><p>Tải lại trang để thử lần nữa.</p>"; console.error(l); });

  let nho = null;
  return { xong, board, di, chonPhan, batDau, KET,
    /** Cho tab Mạch in mượn canvas: chỉ hiện mạch, bấm linh kiện thì gọi bam(ref). */
    muon(el, bam) { if (muon) return; if (th) ketThuc(); nho = xem; boChon(); coLai.disconnect(); muon = { bam }; el.prepend(cv, tangChu); coLai.observe(el); chay([]); board.dong({}); chuyenS(KIN, 0); ghiNhan([]); doi = true; co(); bay({ ...XEM["n-mach"], goc: [-0.24, 0.42] }, 0); },
    tra() { if (!muon) return; muon = null; coLai.disconnect(); khung.prepend(cv, tangChu); coLai.observe(khung); co(); di(nho === "n-dien" || nho === "n-tamper" ? "n-mo" : nho, { giay: 0 }); },
    nhanBoard: (ds) => ghiNhan(ds.map(([t, r]) => [t, null, () => board.g.localToWorld(typeof r === "string" ? board.tam(r) : r.clone())])),
    /** Cho capture_images.cjs. */
    may, canh, gl, s, cam, hinh: () => ({ HN, HT, N, TM }), veNgay: () => { gsap.killTweensOf([s, cam]); datMay(); dat(); board.buoc(0); datNhan(); gl.shadowMap.needsUpdate = true; gl.render(canh, may); }, bay, XEM };
}
