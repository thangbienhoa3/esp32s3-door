// Mô phỏng tamper: hai công tắc D2F-01L, mạch chia áp R3/R12/R13 và cách firmware đọc GPIO2.
// Hành trình cần gạt: Omron D2F tr. 4 (FP tối đa 10, OP 6,8, chênh lệch nhấn nhả tối đa 0,5 mm).
// Vị trí hai công tắc, vách bắt và mặt tì lấy từ enclosure/enclosure.py.
import * as THREE from "three";

const FP = 10, OP = 6.8, MD = 0.5, NHAN = 6.3;   // NHAN: độ cao cần gạt khi hộp áp tường, nắp đóng
const VCC = 3.3, CAM = [1.4, 2.0], DOC = 20, LAN = 3;   // đặc tả: đọc mỗi 20 ms, 3 lần giống nhau mới đổi
const omCua = (m) => { const [, a, b] = m.match(/WAF(\d{3})(\d)T/); return a * 10 ** b; };
const so = (x, n = 2) => x.toFixed(n).replace(".", ",");
const ohm = (r) => (r >= 1000 ? `${String(r / 1000).replace(".", ",")} kΩ` : `${r} Ω`);
const KET = [
  ["Bình thường", "Hộp áp sát tường, nắp đóng, cả hai công tắc đang nhấn."],
  ["Hộp bị gỡ khỏi tường", "Công tắc J6 nhả, hoặc dây của nó bị cắt. Kiểu nào cũng báo động."],
  ["Nắp bị mở", "Công tắc J7 nhả, hoặc dây của nó bị cắt. Kiểu nào cũng báo động."],
  ["Mất cả hai công tắc", "Cả hai cùng nhả, hoặc cả hai dây bị cắt. Báo động."],
];

/** Nhãn quấn trên dây: miếng trắng chữ đen, tâm ở (x, y, z) của hộp. */
export function nhanDay(cha, chu, x, y, z) {
  const c = document.createElement("canvas"); c.width = 192; c.height = 88; const n = c.getContext("2d"); n.fillStyle = "#fbfbf6"; n.fillRect(0, 0, 192, 88); n.fillStyle = "#111"; n.font = "700 62px system-ui, sans-serif"; n.textAlign = "center"; n.textBaseline = "middle"; n.fillText(chu, 96, 48);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = new THREE.Mesh(new THREE.BoxGeometry(8, 3.7, 0.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); h.position.set(x, -y, z); cha.add(h); return h;
}

export function taoTamper({ D, S, V, MAT, LX, LY, goc, canh, khoi, tru, chat, nhom, KIM, DEN, giam, $ }) {
  const BO = { moi: { r3: omCua(D.lk.R3.mpn), r6: omCua(D.lk.R12.mpn), r7: omCua(D.lk.R13.mpn), nguong: [0.72, 1.0, 1.4] }, cu: { r3: 1e4, r6: 1e4, r7: 4700, nguong: [0.93, 1.35, 2.4] } };
  const st = { ho: 0, goc: 0, cat6: false, cat7: false, bo: "moi", dien: true, k6: true, k7: true, v: 0, ket: 0, thu: 0, dem: LAN, doc: 0 };

  // ---- Hình ----
  const tuong = new THREE.Group(); tuong.name = "tuong"; canh.add(tuong);
  const mTuong = chat(0xd9d3c6, 0.95); { const h = new THREE.Mesh(new THREE.BoxGeometry(210, 250, 8), mTuong); h.position.set(0, 0, -S.H / 2 - S.PLATE_T - 4); h.receiveShadow = true; tuong.add(h); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(-40, -300, 30); tuong.add(d); }
  const g = nhom("tamper"), ct = nhom("tamper"), mDo = chat(0x1f7a4d, 0.55), mNha = chat(0xc22f22, 0.55), THEP = chat(0x4a525a, 0.5, 0.2);
  function congTac(x, y, z, lat) {   // gốc ở tâm lỗ bắt vít, cần gạt hướng +z
    const c = nhom("", ct); c.position.set(x, -y, z); if (lat) c.rotation.x = Math.PI; else c.rotation.z = -Math.PI / 2;   // J6 úp vào tường, J7 nằm dọc hộp
    khoi(c, -6.4, -2.9, -1.6, 6.4, 2.9, 4.9, chat(0x202327, 0.45)); const nap = khoi(c, -6.45, -2.95, 2.6, 6.45, 2.95, 3.4, mDo);
    for (const s of [-1, 1]) { const l = tru(c, s * 3.25, 0, -3, 3, 2, KIM); l.rotation.x = 0; }
    for (const i of [-1, 0, 1]) khoi(c, i * 5.08 - 0.5, -0.15, -5, i * 5.08 + 0.5, 0.15, -1.6, KIM);
    const nut = khoi(c, 0.6, -0.8, 4.9, 2.2, 0.8, 5.6, chat(0xb8482f, 0.5));
    const can = nhom("", c); can.position.set(-5.4, 0, 5.1); khoi(can, 0, -1.6, -0.15, 10.8, 1.6, 0.15, THEP);
    return { c, dat(h, dong) { can.rotation.y = -Math.asin(Math.min(0.6, (h - 5.1) / 10.8)); nut.position.z = 4.95 + Math.min(0.55, (h - 5.4) * 0.3); nap.material = dong ? mDo : mNha; } };
  }
  const P6 = S.J6_C, P7 = S.J7_C, z6 = S.J6_PAD + NHAN, z7 = S.J7_PAD - NHAN, ho7 = (goc) => (P7[1] + S.SW_TIP - S.WALL) * Math.sin(goc);
  const c6 = congTac(...P6, z6, true), c7 = congTac(...P7, z7, false);

  // Dây từ J6, J7 tới công tắc: giữa dây có một đoạn rời để cho thấy lúc bị cắt
  const cham = new THREE.SphereGeometry(0.85, 12, 8), mCham = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
  function day(jy, x0, qua, chan) {   // qua: các điểm đi qua, chan: chân COM (GND) và chân NO
    const jx = 169 + LX, y = jy + LY, ds = [];
    for (const s of [-1, 1]) {
      const cong = new THREE.CatmullRomCurve3([[jx + 1, y + s, MAT + 7], [jx + 6, y + s, MAT + 13], [x0 + s * 0.8, y + 14, MAT + 9], [x0 + s * 0.8, 96, 12], ...qua.map(([a, b, c]) => [a, b + s * 0.8, c]), chan[s < 0 ? 0 : 1]].map(([a, b, c]) => V([a, -b, c])), false, "centripetal");
      const m = chat(s < 0 ? 0x2a2d31 : 0xe8e4d8, 0.6), ong = (a, b) => { const d = new THREE.Curve(); d.getPoint = (t, o) => cong.getPoint(a + (b - a) * t, o); const h = new THREE.Mesh(new THREE.TubeGeometry(d, 60, 0.62, 10), m); g.add(h); return h; };
      ong(0, 0.5); const giua = ong(0.5, 0.58); ong(0.58, 1);
      ds.push({ cong, giua, hat: Array.from({ length: 7 }, () => { const h = new THREE.Mesh(cham, mCham); g.add(h); return h; }), chieu: s });
    }
    return ds;
  }
  const d6 = day(107.8, 68, S.SIGNAL.J6, [[P6[0] - 5.08, P6[1], z6 + 5], [P6[0], P6[1], z6 + 5]]);
  nhanDay(g, "J6", 70.5, 107.8 + LY + 10, MAT + 13); nhanDay(g, "J7", 71.5, 99 + LY + 8, MAT + 14);
  const d7 = day(99, 71.5, S.SIGNAL.J7, [[P7[0], P7[1] - 5.08, z7 - 5], [P7[0], P7[1], z7 - 5]]);
  for (const n of [g, ct]) n.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  // ---- Tính ----
  const chuyen = [];   // các chuyển động đang chạy: [tên, đích, giây]
  function mach() {
    if (!st.dien) return { v: 0, a6: 0, a7: 0, ho: 0 };   // board mất 3,3 V: không đo được gì
    const b = BO[st.bo], i6 = st.k6 && !st.cat6, i7 = st.k7 && !st.cat7, gd = (i6 ? 1 / b.r6 : 0) + (i7 ? 1 / b.r7 : 0), v = gd ? VCC / (1 + b.r3 * gd) : VCC;
    return { v, a6: i6 ? v / b.r6 * 1e3 : 0, a7: i7 ? v / b.r7 * 1e3 : 0, ho: (VCC - v) / b.r3 * 1e3 };
  }
  const phan = (v) => { const n = BO[st.bo].nguong.findIndex((x) => v < x); return n < 0 ? 3 : n; };
  let pha = 0, song = [], lucSong = 0;
  function buoc(gio, dt) {
    for (const c of [...chuyen]) { const [k, dich, tocDo] = c, d = dich - st[k], b = giam() ? Infinity : tocDo * dt; st[k] = Math.abs(d) <= b ? dich : st[k] + Math.sign(d) * b; if (st[k] === dich) chuyen.splice(chuyen.indexOf(c), 1); }
    const h6 = Math.min(FP, NHAN + st.ho), h7 = Math.min(FP, NHAN + ho7(THREE.MathUtils.degToRad(st.goc)));
    st.k6 = h6 < (st.k6 ? OP + MD : OP); st.k7 = h7 < (st.k7 ? OP + MD : OP);   // nhả muộn hơn nhấn, như công tắc thật
    c6.dat(h6, st.k6); c7.dat(h7, st.k7);
    const m = mach(); st.v = m.v;
    for (st.doc += Math.min(dt, 0.2) * 1000; st.doc >= DOC; st.doc -= DOC) { const p = phan(m.v); if (p === st.thu) st.dem = Math.min(LAN, st.dem + 1); else { st.thu = p; st.dem = 1; } if (st.dem === LAN) st.ket = p; }
    pha += giam() ? 0 : dt;
    for (const [ds, a, cat] of [[d6, m.a6, st.cat6], [d7, m.a7, st.cat7]]) for (const x of ds) {
      x.giua.visible = !cat;
      x.hat.forEach((h, i) => { h.visible = a > 0; let t = (i / 7 + pha * 0.05 * Math.sqrt(a)) % 1; if (x.chieu < 0) t = 1 - t; if (a) x.cong.getPoint(t, h.position); });
    }
    if (gio - lucSong > 33) { lucSong = gio; song.push([gio, m.v]); while (song.length && gio - song[0][0] > 8000) song.shift(); }
    veBang(m, gio);
    return st;
  }

  // ---- Bảng điều khiển ----
  const R = (x, y, ten) => `<rect x="${x - 8}" y="${y}" width="16" height="32" rx="2" class="than"/><text x="${x + 14}" y="${y + 13}">${ten}</text><text x="${x + 14}" y="${y + 28}" class="nho" id="t${ten}"></text>`;
  const nhanh = (x, r, j, id) => `<path class="day" d="M${x} 92V102M${x} 134V146M${x} 172V186M${x - 9} 186H${x + 9}M${x - 5} 190H${x + 5}M${x - 2} 194H${x + 2}"/>${R(x, 102, r)}<path class="chay" id="p${id}" d="M${x} 92V186"/><line class="can" id="s${id}" x1="${x}" y1="172" x2="${x}" y2="146"/><circle cx="${x}" cy="172" r="2.5"/><circle cx="${x}" cy="146" r="2.5"/><text x="${x + 14}" y="157">${j}</text><text x="${x + 14}" y="171" class="nho" id="a${id}"></text>`;
  const html = `<button id="ve">Tất cả các phần</button><h1>Mô phỏng chống cạy</h1>
<div id="ket" role="status"><b></b><span></span></div>
<label class="keo">Kéo hộp khỏi tường <output id="o-ho"></output><input type="range" id="i-ho" min="0" max="25" step="0.1"></label>
<label class="keo">Mở nắp <output id="o-goc"></output><input type="range" id="i-goc" min="0" max="${D.goc_mo}" step="0.1"></label>
<div class="cat"><label><input type="checkbox" id="i-cat6"> Cắt dây J6</label><label><input type="checkbox" id="i-cat7"> Cắt dây J7</label></div>
<div class="nutTM"><button id="chayThu">Chạy thử tự động</button><button id="veDau">Về ban đầu</button></div>
<h2>Điện áp ở chân GPIO2: <span id="vv"></span></h2>
<svg id="thuoc" viewBox="0 0 360 66" role="img" aria-label="Thước điện áp từ 0 đến 3,3 V"><g id="vung"></g><rect id="vCam" y="18" height="20"/><text id="tCam" y="60" text-anchor="middle" class="nho">vùng cấm lúc khởi động</text><path id="kim" d="M0 40l-6 9h12zM-1 14h2v26h-2z"/></svg>
<p id="cb" class="luu" hidden></p>
<svg id="mach" viewBox="0 0 360 200" role="img" aria-label="Sơ đồ mạch tamper: R3 kéo lên 3,3 V, J6 qua R12 và J7 qua R13 xuống GND"><path class="day" d="M50 22V32M50 64V92M50 92H300"/><text x="50" y="16" text-anchor="middle">3,3 V</text>${R(50, 32, "R3")}<path class="chay" id="pT" d="M50 22V92H140"/><path class="chay" id="pB" d="M140 92H230"/>${nhanh(140, "R12", "J6", "6")}${nhanh(230, "R13", "J7", "7")}<circle cx="140" cy="92" r="3"/><circle cx="230" cy="92" r="3"/><rect x="300" y="78" width="54" height="28" rx="3" class="chip"/><text x="327" y="96" text-anchor="middle" class="trang">GPIO2</text><text x="64" y="84" class="nho" id="aT"></text></svg>
<fieldset><legend>Bộ điện trở</legend><label><input type="radio" name="bo" value="moi"> Đang dùng: 560, 300, 200 Ω</label><label><input type="radio" name="bo" value="cu"> Bản cũ: 10, 10, 4,7 kΩ</label></fieldset>
<h2>Điện áp trong 8 giây vừa qua</h2><canvas id="song" height="110" role="img" aria-label="Đồ thị điện áp GPIO2 theo thời gian"></canvas>
<p class="phu">Điện áp tính bằng công thức chia áp với trị số thật trên board, chưa phải số đo. Firmware đọc mỗi 20 ms, thấy 3 lần giống nhau mới đổi trạng thái. Vị trí hai công tắc lấy theo file vỏ hộp.</p>`;
  const X = (v) => 8 + v / VCC * 344, MAUV = ["#2f8f5f", "#e0a12b", "#e07b2b", "#c8402f"];
  let cu = "";
  function veBang(m, gio) {
    if (!$("#thuoc")) return;
    const b = BO[st.bo], bao = st.ket > 0, dat = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
    $("#ket").className = bao ? "bao" : ""; dat("#ket b", KET[st.ket][0]); dat("#ket span", KET[st.ket][1]);
    for (const [k, dv] of [["ho", " mm"], ["goc", "°"]]) { dat("#o-" + k, so(st[k], 1) + dv); if (document.activeElement !== $("#i-" + k) || chuyen.length) $("#i-" + k).value = st[k]; }
    $("#i-cat6").checked = st.cat6; $("#i-cat7").checked = st.cat7; document.querySelector(`[name=bo][value=${st.bo}]`).checked = true;
    dat("#vv", so(m.v) + " V"); $("#kim").setAttribute("transform", `translate(${X(m.v)} 0)`);
    if (cu !== st.bo) { cu = st.bo; const t = [0, ...b.nguong, VCC]; $("#vung").innerHTML = MAUV.map((c, i) => `<rect x="${X(t[i])}" y="18" width="${X(t[i + 1]) - X(t[i])}" height="20" fill="${c}"/>${i ? `<text x="${X(t[i])}" y="11" text-anchor="middle" class="nho">${so(t[i])}</text>` : ""}`).join("");
      $("#vCam").setAttribute("x", X(CAM[0])); $("#vCam").setAttribute("width", X(CAM[1]) - X(CAM[0])); $("#tCam").setAttribute("x", X(1.7)); dat("#tR3", ohm(b.r3)); dat("#tR12", ohm(b.r6)); dat("#tR13", ohm(b.r7)); }
    const cam = m.v > CAM[0] && m.v < CAM[1], yeu = Math.min(...[m.a6, m.a7].filter(Boolean)) < 1, cb = $("#cb"); cb.hidden = !cam && !yeu;
    dat("#cb", cam ? `${so(m.v)} V nằm trong vùng cấm 1,4 đến 2,0 V. Có điện lại đúng lúc này thì ESP32 có thể không khởi động được.` : yeu ? "Dòng qua công tắc dưới 1 mA, thấp hơn mức Omron yêu cầu ở 5 V. Tiếp điểm dễ chập chờn, gây báo động giả." : "");
    dat("#a6", st.cat6 ? "đứt dây" : st.k6 ? `${so(m.a6)} mA` : "nhả"); dat("#a7", st.cat7 ? "đứt dây" : st.k7 ? `${so(m.a7)} mA` : "nhả"); dat("#aT", m.ho > 0.001 ? `${so(m.ho)} mA` : "0 mA");
    for (const [id, a] of [["T", m.ho], ["B", m.a7], ["6", m.a6], ["7", m.a7]]) { const p = $("#p" + id); p.style.opacity = a > 0.001 ? 1 : 0; p.style.strokeWidth = 2 + Math.min(2, Math.sqrt(a)); p.style.strokeDashoffset = -(pha * 16 * Math.sqrt(a)) % 12; }
    for (const [id, k, cat, x] of [["6", st.k6, st.cat6, 140], ["7", st.k7, st.cat7, 230]]) { const s = $("#s" + id); s.setAttribute("x2", k ? x : x - 14); s.setAttribute("y2", k ? 146 : 150); s.style.opacity = cat ? 0.2 : 1; }
    veSong(gio, b);
  }
  function veSong(gio, b) {
    const c = $("#song"), w = c.clientWidth, h = 110, d = Math.min(2, devicePixelRatio); if (c.width !== w * d) { c.width = w * d; c.height = h * d; }
    const k = c.getContext("2d"), y = (v) => h - 6 - v / 3.5 * (h - 12), x = (t) => w - 4 - (gio - t) / 8000 * (w - 40); k.setTransform(d, 0, 0, d, 0, 0); k.clearRect(0, 0, w, h);
    k.fillStyle = "#f7dcd8"; k.fillRect(36, y(CAM[1]), w - 40, y(CAM[0]) - y(CAM[1])); k.font = "12px system-ui"; k.fillStyle = "#46504a"; k.strokeStyle = "#dfe3df"; k.lineWidth = 1;
    for (const v of [0, 1, 2, 3]) { k.beginPath(); k.moveTo(36, y(v)); k.lineTo(w - 4, y(v)); k.stroke(); k.fillText(v + " V", 6, Math.min(h - 2, y(v) + 4)); }
    k.lineWidth = 2.2; k.lineJoin = "round"; k.strokeStyle = "#1f5c3d"; k.beginPath(); song.forEach(([t, v], i) => (i ? k.lineTo(x(t), y(v)) : k.moveTo(x(t), y(v)))); k.stroke();
  }
  // ---- Điều khiển ----
  let hen = [];
  const dung = () => { hen.forEach(clearTimeout); hen = []; };
  const toi = (k, dich) => { const c = chuyen.find((x) => x[0] === k); c && chuyen.splice(chuyen.indexOf(c), 1); chuyen.push([k, dich, k === "ho" ? 22 : 38]); };
  const veDau = () => { dung(); st.cat6 = st.cat7 = false; toi("ho", 0); toi("goc", 0); };
  function chayThu() {
    veDau(); st.bo = "moi"; const o = (s, f) => hen.push(setTimeout(f, s * 1000));
    o(1.2, () => toi("ho", 25)); o(4, () => toi("ho", 0)); o(6.5, () => toi("goc", D.goc_mo)); o(9.5, () => toi("goc", 0)); o(12, () => (st.cat6 = true)); o(14.5, () => (st.cat7 = true)); o(17, veDau);
  }
  const b = $("#bang");
  b.addEventListener("input", (e) => { const k = e.target.id?.match(/^i-(.+)/)?.[1]; if (k === "ho" || k === "goc") { dung(); chuyen.length = 0; st[k] = +e.target.value; } else if (k === "cat6" || k === "cat7") { dung(); st[k] = e.target.checked; } else if (e.target.name === "bo") st.bo = e.target.value; });
  b.addEventListener("click", (e) => { if (e.target.id === "chayThu") chayThu(); if (e.target.id === "veDau") veDau(); });
  const hienHinh = (co, coTuong = co) => { g.visible = co; tuong.visible = coTuong; cu = ""; dung(); chuyen.length = 0; Object.assign(st, { ho: 0, goc: 0, cat6: false, cat7: false, dien: true }); };
  hienHinh(false);
  const yen = (goc, roi) => { c6.dat(roi ? FP : NHAN, !roi); const h = Math.min(FP, NHAN + (roi ? FP : ho7(goc))); c7.dat(h, h < OP + MD); };   // tư thế cần gạt ngoài chế độ mô phỏng
  return { st, g, ct, toi: (k, d) => { dung(); toi(k, d); }, chayThu, dangThu: () => hen.length > 0, dung, KET, yen, tuong, html, buoc, hienHinh, bam: (nap) => { dung(); nap ? toi("goc", st.goc > 1 ? 0 : D.goc_mo) : toi("ho", st.ho > 1 ? 0 : 25); }, tam: { 6: V([P6[0] + 1, -P6[1], 6]), 7: V([P7[0], -P7[1] - 1, z7 + 3]) } };
}
