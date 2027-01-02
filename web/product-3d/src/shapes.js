// Bộ dựng hình dùng chung. createShapeKit(cha, W, L) vẽ theo toạ độ của một hộp: x sang phải, y từ mép trên xuống, z từ tường ra, gốc giữa hộp.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const kho = new Map();
/** Chất liệu dùng chung theo màu, để gộp lưới được. */
export function chat(color, roughness = 0.6, metalness = 0, them) {
  const k = [color, roughness, metalness, them && JSON.stringify(them)].join();
  if (!kho.has(k)) kho.set(k, new THREE.MeshStandardMaterial({ color, roughness, metalness, ...them }));
  return kho.get(k);
}
export const KIM = chat(0xc9ccd0, 0.32, 0.9), VANG = chat(0xd8b04a, 0.35, 0.85), DEN = chat(0x17181a, 0.5), IC = chat(0x1c1d20, 0.45), TRANG = chat(0xeceae0, 0.6),
  XANHCOC = chat(0x2f9b48, 0.5), THEP = chat(0x8d9297, 0.4, 0.8), DO = chat(0xc22f22, 0.55), NHUADEN = chat(0x232528, 0.55);

export function vaiAnh(w, h, ve, tile = 16) {   // ảnh vẽ bằng canvas, w × h theo mm
  const k = document.createElement("canvas"); k.width = Math.round(w * tile); k.height = Math.round(h * tile);
  const c = k.getContext("2d"); c.scale(tile, tile); ve(c, w, h);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function chuVua(c, chu, x, y, rong, co, dam = 600, can = "center") {   // chữ tự nhỏ lại cho vừa bề rộng
  c.textAlign = can; c.textBaseline = "middle"; do { c.font = `${dam} ${co}px Inter, system-ui, sans-serif`; co *= 0.93; } while (c.measureText(chu).width > rong && co > 0.4); c.fillText(chu, x, y);
}
export const dai = (ps) => new THREE.CatmullRomCurve3(ps, false, "centripetal");
/** Hai sợi xoắn quanh đường giữa c. dau, cuoi: độ lệch của sợi thứ nhất ở hai đầu (sợi kia ngược lại); go: chiều dài phần gỡ xoắn ở hai đầu. Số vòng làm tròn để sợi về đúng chỗ ở cuối. */
export function xoan(c, r, buoc, dau, cuoi, go = [4, 4]) {
  const N = 400, L = c.getLength(), f = c.computeFrenetFrames(N), goc = (v, i) => Math.atan2(v.dot(f.binormals[i]), v.dot(f.normals[i])), mem = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const a0 = goc(dau, 0), vong = L - go[0] - go[1], a1 = goc(cuoi, N), xoay = a1 - a0 + 2 * Math.PI * Math.round(vong / buoc - (a1 - a0) / 2 / Math.PI);
  const huong = (a, i) => f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)), du = (v, a, i) => v.clone().addScaledVector(huong(a, i), -v.length()), d0 = du(dau, a0, 0), d1 = du(cuoi, a1, N);
  return [1, -1].map((dauSo) => Object.assign(new THREE.Curve(), { getPoint: (u, ra = new THREE.Vector3()) => {
    const s = u * L, i = Math.min(N, Math.max(0, Math.round(u * N))), w0 = mem(s / go[0]), w1 = mem((L - s) / go[1]), R = r + (dau.length() - r) * (1 - w0) + (cuoi.length() - r) * (1 - w1);
    return ra.copy(c.getPointAt(u)).addScaledVector(huong(a0 + xoay * Math.min(1, Math.max(0, (s - go[0]) / vong)), i).multiplyScalar(R).addScaledVector(d0, 1 - w0).addScaledVector(d1, 1 - w1), dauSo); } }));
}

export function createShapeKit(cha0, W, L) {
  const V = (x, y, z) => new THREE.Vector3(x - W / 2, L / 2 - y, z - 20);
  const them = (cha, g, m, p) => { const h = new THREE.Mesh(g, m); if (p) h.position.copy(p); h.castShadow = h.receiveShadow = true; cha.add(h); return h; };
  const nhom = (phan, cha = cha0) => { const g = new THREE.Group(); if (phan) g.userData.phan = phan; cha.add(g); return g; };
  const khoi = (cha, x0, y0, z0, x1, y1, z1, m) => them(cha, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const bo = (cha, x0, y0, z0, x1, y1, z1, r, m) => them(cha, new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, r), m, V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const tru = (cha, x, y, z0, z1, d, m, n = 24) => { const h = them(cha, new THREE.CylinderGeometry(d / 2, d / 2, z1 - z0, n), m, V(x, y, (z0 + z1) / 2)); h.rotation.x = Math.PI / 2; return h; };
  function chuNhat(x0, y0, x1, y1, r) {
    const s = new THREE.Shape(), a = x0 - W / 2, b = x1 - W / 2, c = L / 2 - y1, d = L / 2 - y0;
    s.moveTo(a + r, c); s.lineTo(b - r, c); s.absarc(b - r, c + r, r, -Math.PI / 2, 0); s.lineTo(b, d - r); s.absarc(b - r, d - r, r, 0, Math.PI / 2);
    s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI); s.lineTo(a, c + r); s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5); return s;
  }
  const lo = (s, x, y, r) => { const p = new THREE.Path(); p.absarc(x - W / 2, L / 2 - y, r, 0, Math.PI * 2); s.holes.push(p); return s; };
  /** Tấm đùn theo z; vat > 0 thì vát mép trước. */
  const tam = (cha, s, z0, z1, m, vat = 0) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * vat, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: 3, curveSegments: 14 }), h = them(cha, g, m); h.position.z = z0 + vat - 20; return h; };
  const ong = (cha, ps, r, m, n = 90) => them(cha, new THREE.TubeGeometry(ps.isCurve || ps.getPoint ? ps : dai(ps.map((p) => V(...p))), n, r, 10), m);
  /** Mảnh giấy in chữ, tâm (x, y, z), quay mặt ra ngoài. */
  const nhan = (cha, chu, x, y, z, w, h, nen = "#fbfbf6", mau = "#111", xoay = 0) => {
    const t = vaiAnh(w, h, (c) => { c.fillStyle = nen; c.fillRect(0, 0, w, h); c.fillStyle = mau; chuVua(c, chu, w / 2, h * 0.54, w * 0.9, h * 0.72); }, 24);
    const o = them(cha, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }), V(x, y, z)); o.castShadow = false; o.rotation.z = xoay; return o; };

  // ---- Linh kiện hay gặp trên module ----
  /** Bo mạch module có in chữ. chu: [[chữ, x, y, rộng, cỡ, quay dọc]] theo mm trên bo; vit: khoảng cách ốc tới mép, hoặc danh sách [x, y] của từng ốc; net: vẽ thêm vệt đồng cho giống thật. */
  function mach(cha, x0, y0, x1, y1, z, mau, chu = [], vit = 3) {
    const w = x1 - x0, h = y1 - y0; bo(cha, x0, y0, z, x1, y1, z + 1.6, 0.5, chat(mau, 0.55));
    const t = vaiAnh(w, h, (c) => {
      const nen = "#" + new THREE.Color(mau).getHexString(); c.fillStyle = nen; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#ffffff22"; c.lineWidth = 0.35; let s = Math.round(x0 * 31 + y0 * 17) || 7; const nn = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < w * h / 26; i++) { let x = nn() * w, y = nn() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 3; j++) { const d = 2 + nn() * 7, g = Math.floor(nn() * 8) * Math.PI / 4; x += Math.cos(g) * d; y += Math.sin(g) * d; c.lineTo(x, y); } c.stroke(); c.fillStyle = "#ffffff2e"; c.beginPath(); c.arc(x, y, 0.45, 0, 7); c.fill(); }
      for (const [x, y] of Array.isArray(vit) ? vit : vit ? [[vit, vit], [w - vit, vit], [vit, h - vit], [w - vit, h - vit]] : []) { c.fillStyle = "#d8b04a"; c.beginPath(); c.arc(x, y, 2.3, 0, 7); c.fill(); c.fillStyle = "#c4c7cb"; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); c.strokeStyle = "#55595e"; c.lineWidth = 0.4; c.beginPath(); c.moveTo(x - 1, y - 1); c.lineTo(x + 1, y + 1); c.moveTo(x + 1, y - 1); c.lineTo(x - 1, y + 1); c.stroke(); }
      c.fillStyle = "#f4f4ee"; for (const [t, x, y, r, co, doc] of chu) { c.save(); c.translate(x - x0, y - y0); if (doc) c.rotate(-Math.PI / 2); chuVua(c, t, 0, 0, r, co, 600); c.restore(); } }, 18);
    const o = them(cha, new THREE.PlaneGeometry(w - 0.6, h - 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), V((x0 + x1) / 2, (y0 + y1) / 2, z + 1.63)); o.castShadow = false;
  }
  /** Chip: thân đen, chấm chân 1, chân hai bên (doc: chân ở cạnh trái phải) hoặc cả bốn. */
  function ic(cha, x, y, w, h, z, cao, n, chu = "", bon = false, doc = false) {
    bo(cha, x - w / 2, y - h / 2, z + 0.15, x + w / 2, y + h / 2, z + cao, 0.2, IC);
    const hang = (dai, dt) => { const b = dai / (n + 0.4); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = (i - (n - 1) / 2) * b; if (dt) khoi(cha, x + s * (w / 2 + 0.5) - 0.6, y + u - b * 0.22, z, x + s * (w / 2 + 0.5) + 0.6, y + u + b * 0.22, z + 0.35, KIM); else khoi(cha, x + u - b * 0.22, y + s * (h / 2 + 0.5) - 0.6, z, x + u + b * 0.22, y + s * (h / 2 + 0.5) + 0.6, z + 0.35, KIM); } };
    if (n) { if (bon || !doc) hang(w, false); if (bon || doc) hang(h, true); }
    if (chu) { const o = nhan(cha, chu, x, y, z + cao + 0.02, w * 0.92, h * 0.5, "#1c1d20", "#b9bcc0"); o.castShadow = false; }
  }
  /** Cọc vít xanh: n lỗ, bước b, lỗ dây quay về cạnh "huong" (d: dưới, t: trên, r: trái, p: phải). */
  function coc(cha, x0, y0, x1, y1, z, cao, n, huong = "d", m = XANHCOC) {
    bo(cha, x0, y0, z, x1, y1, z + cao, 0.4, m); const ngang = huong === "d" || huong === "t", dl = ngang ? x1 - x0 : y1 - y0, b = dl / n;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) * b, x = ngang ? x0 + u : (x0 + x1) / 2, y = ngang ? (y0 + y1) / 2 : y0 + u, r = Math.min(b * 0.66, 3.2);
      tru(cha, x, y, z + cao - 0.2, z + cao + 0.12, r, KIM); khoi(cha, x - r * 0.42, y - 0.22, z + cao + 0.1, x + r * 0.42, y + 0.22, z + cao + 0.16, DEN);
      const q = Math.min(b * 0.36, 1.5), c = z + cao * 0.36; if (ngang) khoi(cha, x - q, huong === "d" ? y1 - 0.2 : y0 - 0.06, c - q, x + q, huong === "d" ? y1 + 0.06 : y0 + 0.2, c + q, DEN); else khoi(cha, huong === "p" ? x1 - 0.2 : x0 - 0.06, y - q, c - q, huong === "p" ? x1 + 0.06 : x0 + 0.2, y + q, c + q, DEN); }
  }
  /** Hàng chân cắm đực n × hang, tâm (x, y); doc: chạy theo y. */
  function chan(cha, x, y, z, n, hang = 1, doc = false, b = 2.54) {
    const a = n * b / 2, c = hang * b / 2; doc ? khoi(cha, x - c, y - a, z, x + c, y + a, z + 2.5, DEN) : khoi(cha, x - a, y - c, z, x + a, y + c, z + 2.5, DEN);
    for (let i = 0; i < n; i++) for (let j = 0; j < hang; j++) { const u = (i - (n - 1) / 2) * b, v = (j - (hang - 1) / 2) * b, [px, py] = doc ? [x + v, y + u] : [x + u, y + v]; khoi(cha, px - 0.32, py - 0.32, z + 2.5, px + 0.32, py + 0.32, z + 8.5, VANG); }
  }
  const smd = (cha, x, y, z, doc = false, m = chat(0xb59a6a, 0.6), w = 2, h = 1.25) => { const [a, b] = doc ? [h / 2, w / 2] : [w / 2, h / 2]; khoi(cha, x - a, y - b, z, x + a, y + b, z + 0.65, m); for (const s of [-1, 1]) doc ? khoi(cha, x - a - 0.02, y + s * b * 0.82 - 0.2, z, x + a + 0.02, y + s * b * 0.82 + 0.2, z + 0.68, KIM) : khoi(cha, x + s * a * 0.82 - 0.2, y - b - 0.02, z, x + s * a * 0.82 + 0.2, y + b + 0.02, z + 0.68, KIM); };
  const tuHoa = (cha, x, y, z, d, cao) => { tru(cha, x, y, z, z + 1, d + 1.4, DEN); tru(cha, x, y, z + 1, z + cao, d, chat(0xb9bdc3, 0.35, 0.7)); tru(cha, x, y, z + cao, z + cao + 0.03, d * 0.86, chat(0xd9dce0, 0.4, 0.6)); };
  const led = (cha, x, y, z, m) => bo(cha, x - 1, y - 0.6, z, x + 1, y + 0.6, z + 0.9, 0.2, m);
  return { THREE, V, nhom, khoi, bo, tru, chuNhat, lo, tam, ong, nhan, mach, ic, coc, chan, smd, tuHoa, led, them };
}

/** Gộp lưới tĩnh cùng chất liệu trong mỗi phần, để card đồ hoạ vẽ ít lượt. Nhóm có userData.giu (vật chuyển động) giữ nguyên. */
export function gop(goc) {
  goc.updateMatrixWorld(true); const m4 = new THREE.Matrix4(), nhom = new Map();
  (function duyet(o, chu) {
    if (o.userData.giu) return; if (o.userData.phan) chu = o;
    if (o.isMesh && !o.isInstancedMesh) { const k = [chu.id, o.material.uuid, o.castShadow, o.renderOrder, o.userData.day].join(); nhom.has(k) || nhom.set(k, { chu, ds: [] }); nhom.get(k).ds.push(o); }
    for (const c of o.children) duyet(c, chu);
  })(goc, goc);
  for (const { chu, ds } of nhom.values()) {
    if (ds.length < 2) continue; const uv = !!ds[0].material.map;
    const g = mergeGeometries(ds.map((o) => {
      const n = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, h = new THREE.BufferGeometry();
      for (const [k, s] of [["position", 3], ["normal", 3], ...(uv ? [["uv", 2]] : [])]) { const a = n.attributes[k], v = new Float32Array(a.count * s); for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) v[i * s + j] = a.getComponent(i, j); h.setAttribute(k, new THREE.BufferAttribute(v, s)); }
      m4.copy(chu.matrixWorld).invert().multiply(o.matrixWorld); h.applyMatrix4(m4);
      if (m4.determinant() < 0) for (const a of Object.values(h.attributes)) for (let i = 0; i < a.count; i += 3) for (let j = 0; j < a.itemSize; j++) { const x = a.getComponent(i, j); a.setComponent(i, j, a.getComponent(i + 2, j)); a.setComponent(i + 2, j, x); }
      return h;
    }));
    const h = new THREE.Mesh(g, ds[0].material); h.castShadow = ds[0].castShadow; h.receiveShadow = true; h.renderOrder = ds[0].renderOrder; h.userData.day = ds[0].userData.day; for (const o of ds) { o.removeFromParent(); o.geometry.dispose(); } chu.add(h);
  }
}
