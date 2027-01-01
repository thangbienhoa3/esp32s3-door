// Board thật: mô hình KiCad xuất ra, hai mặt ghép từ các lớp in, đường đồng để tô sáng và cho dòng điện chạy.
// Toạ độ trong nhóm: x, −y theo KiCad; z = 0 là mặt dưới, 1,6 là mặt trên.
import * as THREE from "three";
import { chat, gop, KIM, IC } from "./shapes.js";

export const DAY = 1.6;
const MAU = { 12: "#d62f1f", 5: "#f0a000", 3.3: "#19b5c9", th: "#8fd14f" };
const phang = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false });
const NOI = new THREE.MeshStandardMaterial({ color: 0xf08c3a, roughness: 0.5, emissive: 0x8a3a00, emissiveIntensity: 0.5 }), HONG = new THREE.MeshStandardMaterial({ color: 0xd42a1c, roughness: 0.5, emissive: 0x9a1208, emissiveIntensity: 0.7 });

export function createBoard({ D, matF, matB, aniso, veLai }) {
  const g = new THREE.Group(); g.userData.phan = "ngoai.mach"; g.userData.giu = true;
  for (const [anh, z, side] of [[matF, DAY + 0.02, THREE.FrontSide], [matB, -0.02, THREE.BackSide]]) {
    const t = new THREE.TextureLoader().load(anh, veLai); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const h = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshStandardMaterial({ map: t, side, roughness: 0.42, alphaTest: 0.5 })); h.position.set(149, -105, z); h.receiveShadow = true; g.add(h);
  }
  // U5, R22, C23 không có mô hình trong thư viện nên vẽ bù theo kích thước vỏ
  function bu(ref, ds) { const n = new THREE.Group(); n.name = ref; for (const [x0, y0, z0, x1, y1, z1, m] of ds) { const h = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); h.position.set((x0 + x1) / 2, -(y0 + y1) / 2, DAY + (z0 + z1) / 2); h.castShadow = true; n.add(h); } g.add(n); }
  bu("U5", [[123.15, 130.65, 0.1, 128.05, 134.55, 1.55, IC], ...[0, 1, 2, 3].flatMap((i) => [-1, 1].map((s) => [123.695 + i * 1.27 - 0.2, 132.6 + s * 2.6 - 0.65, 0.02, 123.695 + i * 1.27 + 0.2, 132.6 + s * 2.6 + 0.65, 0.3, KIM])), [123.5, 133.6, 1.55, 124.1, 134.2, 1.57, KIM]]);
  for (const [ref, y, m] of [["R22", 124.5, chat(0x26282b, 0.5)], ["C23", 127.6, chat(0xb98a4a, 0.6)]]) bu(ref, [[121, y - 0.5, 0, 121.8, y + 0.5, 0.45, m], [120.98, y - 0.8, 0, 121.82, y - 0.5, 0.47, KIM], [120.98, y + 0.5, 0, 121.82, y + 0.8, 0.47, KIM]]);

  function nap(scene) {
    scene.scale.multiplyScalar(1000); scene.rotation.x = Math.PI / 2;
    scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (!ten(o)) o.material = chat(0x2b3a28, 0.7); else if (o.material.color.g > 0.45 && o.material.color.r < 0.3) o.material.color.set(0x2f9b48); });   // thân board
    g.add(scene); g.updateMatrixWorld(true); const roi = []; scene.traverse((o) => { if (D.lk[o.name]) roi.push(o); }); roi.forEach(gop);
  }
  const ten = (o) => { for (; o && o !== g; o = o.parent) if (D.lk[o.name]) return o.name; return null; };
  let doi = [];
  function to(refs = [], hong = false, them = []) {   // them: tô cam cùng lúc với refs tô đỏ
    doi.forEach(([o, m]) => (o.material = m)); doi = [];
    for (const [cac, m] of [[refs, hong ? HONG : NOI], [them, NOI]]) for (const r of cac) g.getObjectByName(r)?.traverse((o) => { if (o.isMesh) { doi.push([o, o.material]); o.material = m; } });
    veLai();
  }
  /** ds: [lớp, x1, y1, x2, y2, rộng] */
  function veDay(cha, ds, m, thu = 0) {
    const h = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, ds.length), o = new THREE.Object3D();
    ds.forEach(([l, x1, y1, x2, y2, w], i) => { o.position.set((x1 + x2) / 2, -(y1 + y2) / 2, l ? -0.06 : DAY + 0.06); o.rotation.z = Math.atan2(y1 - y2, x2 - x1); w = Math.max(w, thu); o.scale.set(Math.hypot(x2 - x1, y2 - y1) + w * 0.9, w, 0.07); o.updateMatrix(); h.setMatrixAt(i, o.matrix); });
    h.raycast = () => {}; h.frustumCulled = false; cha.add(h); return h;
  }
  const xoa = (n) => { n?.traverse((o) => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); n?.removeFromParent(); };
  const MT = [phang(0xff7a2a), phang(0x4d9bff)]; let netVe = null;
  /** Tô cả đường nối của các net; trả về các chân linh kiện nằm trên đường. */
  function net(nets) {
    xoa(netVe); netVe = null; veLai(); if (!nets) return [];
    netVe = new THREE.Group(); g.add(netVe); const lay = (k) => nets.flatMap((n) => D.dong[n]?.[k] ?? []);
    for (const l of [1, 0]) {
      const ds = [...lay("day").filter((x) => x[0] === l), ...(l ? [] : [...lay("via").map(([x, y]) => [0, x - 0.2, y, x + 0.2, y, 0.9]), ...lay("pad").filter((p) => !p[2]).map(([, , , x, y]) => [0, x - 0.35, y, x + 0.35, y, 1.3])])];
      if (ds.length) veDay(netVe, ds, MT[l], 0.5).renderOrder = 10 - l;
    }
    const da = new Set(); return lay("pad").filter(([r, , l]) => !l && !da.has(r) && da.add(r)).map(([ref, so, , x, y]) => ({ ref, so, p: new THREE.Vector3(x, -y, DAY + 2) }));
  }
  // ---- Dòng chạy trên đồng thật: D.duong[tên] = [[x, y, lớp, điện áp], ...] ----
  const gd = new THREE.Group(); g.add(gd); const hat = new THREE.SphereGeometry(0.42, 10, 8), mTrang = phang("#ffffff"), mMat = phang("#1d2420"), mt = new THREE.Matrix4(), DTM = Object.fromEntries(Object.entries(MAU).map(([k, m]) => [k, [phang(m, 0.95), phang(m, 0.5)]]));
  let chay = [], khoa = "", pha = 0;
  /** ds: {tên đường: ampe}; tín hiệu dùng số nhỏ. ti: tỉ lệ ampe phía 12 V so với phía 5 V. */
  function dong(ds, ti = 0.47) {
    const k = JSON.stringify([ds, ti]); if (k === khoa) return; khoa = k; for (const o of [...gd.children]) { if (o.geometry !== hat) o.geometry.dispose(); o.dispose?.(); o.removeFromParent(); } chay = []; veLai();
    const doan = new Map();
    for (const t in ds) { const p = D.duong[t]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = a[2] && b[2] ? 1 : 0, kk = [a, b].map((q) => q.slice(0, 2).join()).sort().join() + l; if (a[0] === b[0] && a[1] === b[1]) continue; const d = doan.get(kk) ?? { l, a, b, v: b[3], i: 0 }; d.i += ds[t] * (b[3] === "12" ? ti : 1); doan.set(kk, d); } }
    for (const v in MAU) for (const l of [1, 0]) { const x = [...doan.values()].filter((d) => d.v === v && d.l === l).map(({ a, b, i }) => [l, a[0], a[1], b[0], b[1], v === "th" ? 0.55 : 0.6 + 1.3 * i]); if (x.length) veDay(gd, x, DTM[v][l]).renderOrder = 20 - l; }
    for (const t in ds) { const p = D.duong[t]; let d = 0; const s = p.map((q, i) => (d += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)), n = Math.max(3, Math.round((p[0][3] === "th" ? 0.12 : ds[t] * 0.32) * d));
      const [h2, h] = [mMat, mTrang].map((m, i) => { const h = new THREE.InstancedMesh(hat, m, n); h.renderOrder = 22 + i; h.frustumCulled = false; h.raycast = () => {}; gd.add(h); return h; }); chay.push({ p, s, d, n, h, h2 }); }
  }
  function buoc(dt) {
    if (!chay.length) return false; pha += dt;
    for (const { p, s, d, n, h, h2 } of chay) for (let i = 0, k = 1; i < n; i++) {
      const x = ((i / n + pha * 26 / d) % 1) * d; if (x < s[k - 1]) k = 1; while (k < s.length - 1 && s[k] < x) k++;
      const [a, b] = [p[k - 1], p[k]], u = s[k] > s[k - 1] ? (x - s[k - 1]) / (s[k] - s[k - 1]) : 0;
      for (const [o, r] of [[h2, 1.35], [h, 0.95]]) { mt.makeScale(r, r, r).setPosition(a[0] + (b[0] - a[0]) * u, -(a[1] + (b[1] - a[1]) * u), a[2] && b[2] ? -0.3 : DAY + 0.3); o.setMatrixAt(i, mt); o.instanceMatrix.needsUpdate = true; }
    }
    return true;
  }
  const tam = (ref) => { const o = g.getObjectByName(ref); return o ? g.worldToLocal(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())) : new THREE.Vector3(149, -105, DAY); };
  return { g, nap, ten, to, net, dong, buoc, tam, MAU };
}
