// Phần thử chống cạy: mạch chia áp R3/R12/R13, cách firmware đọc GPIO20 và bảng điều khiển. Hình hai công tắc nằm ở outdoor-box.js.
export const VCC = 3.3, DOC = 20, LAN = 3, NGUONG = [0.72, 1.0, 1.4];   // đặc tả: đọc mỗi 20 ms, 3 lần giống nhau mới đổi
const omCua = (m) => { const [, a, b] = m.match(/WAF(\d{3})(\d)T/); return a * 10 ** b; };
const so = (x, n = 2) => x.toFixed(n).replace(".", ",");
export const KET = [
  ["Bình thường", "Hộp áp sát tường, nắp đóng, cả hai công tắc đang nhấn."],
  ["Hộp bị gỡ khỏi tường", "Công tắc J6 nhả, hoặc dây của nó bị cắt. Kiểu nào cũng báo động."],
  ["Nắp bị mở", "Công tắc J7 nhả, hoặc dây của nó bị cắt. Kiểu nào cũng báo động."],
  ["Mất cả hai công tắc", "Cả hai cùng nhả, hoặc cả hai dây bị cắt. Báo động."],
];
/** i6, i7: công tắc đang nối mạch. Trả về vôn ở GPIO20 và mA từng nhánh. */
export function mach({ r3, r6, r7 }, i6, i7) { const gd = (i6 ? 1 / r6 : 0) + (i7 ? 1 / r7 : 0), v = gd ? VCC / (1 + r3 * gd) : VCC; return { v, a6: i6 ? v / r6 * 1e3 : 0, a7: i7 ? v / r7 * 1e3 : 0, ho: (VCC - v) / r3 * 1e3 }; }
export const classifyVoltage = (v) => { const n = NGUONG.findIndex((x) => v < x); return n < 0 ? 3 : n; };

/** st: trạng thái cơ của hộp (outdoor-box.js): ho mm, k6, k7, cat6, cat7. GOC: góc nắp lớn nhất, độ. */
export function createTamperPanel({ D, st, GOC, giam, $, doi }) {
  const R0 = { r3: omCua(D.lk.R3.mpn), r6: omCua(D.lk.R12.mpn), r7: omCua(D.lk.R13.mpn) }, tt = { goc: 0, ket: 0, thu: 0, dem: LAN, doc: 0, v: 0 }, chuyen = [];
  let pha = 0, song = [], lucSong = 0, hen = [];
  function buoc(gio, dt) {
    for (const c of [...chuyen]) { const [k, dich, toc] = c, o = k === "ho" ? st : tt, d = dich - o[k], b = giam() ? Infinity : toc * dt; o[k] = Math.abs(d) <= b ? dich : o[k] + Math.sign(d) * b; if (o[k] === dich) chuyen.splice(chuyen.indexOf(c), 1); doi(); }
    const m = mach(R0, st.k6 && !st.cat6, st.k7 && !st.cat7); tt.v = m.v;
    for (tt.doc += Math.min(dt, 0.2) * 1000; tt.doc >= DOC; tt.doc -= DOC) { const p = classifyVoltage(m.v); if (p === tt.thu) tt.dem = Math.min(LAN, tt.dem + 1); else { tt.thu = p; tt.dem = 1; } if (tt.dem === LAN) tt.ket = p; }
    pha += giam() ? 0 : dt; if (gio - lucSong > 33) { lucSong = gio; song.push([gio, m.v]); while (song.length && gio - song[0][0] > 8000) song.shift(); }
    veBang(m, gio); return tt;
  }
  const R = (x, y, ten, tri) => `<rect x="${x - 8}" y="${y}" width="16" height="32" rx="2" class="than"/><text x="${x + 14}" y="${y + 13}">${ten}</text><text x="${x + 14}" y="${y + 28}" class="nho">${tri} Ω</text>`;
  const nhanh = (x, r, tri, j, id) => `<path class="day" d="M${x} 92V102M${x} 134V146M${x} 172V186M${x - 9} 186H${x + 9}M${x - 5} 190H${x + 5}M${x - 2} 194H${x + 2}"/>${R(x, 102, r, tri)}<path class="chay" id="p${id}" d="M${x} 92V186"/><line class="can" id="s${id}" x1="${x}" y1="172" x2="${x}" y2="146"/><circle cx="${x}" cy="172" r="2.5"/><circle cx="${x}" cy="146" r="2.5"/><text x="${x + 14}" y="157">${j}</text><text x="${x + 14}" y="171" class="nho" id="a${id}"></text>`;
  const X = (v) => 8 + v / VCC * 344, MAUV = ["#2f8f5f", "#e0a12b", "#e07b2b", "#c8402f"], T = [0, ...NGUONG, VCC];
  const html = `<button id="ve">Hộp ngoài cửa</button><h1>Thử chống cạy</h1>
<div id="ket" role="status"><b></b><span></span></div>
<label class="keo">Kéo hộp khỏi tường <output id="o-ho"></output><input type="range" id="i-ho" min="0" max="25" step="0.1"></label>
<label class="keo">Mở nắp <output id="o-goc"></output><input type="range" id="i-goc" min="0" max="${GOC}" step="0.1"></label>
<div class="cat"><label><input type="checkbox" id="i-cat6"> Cắt dây J6</label><label><input type="checkbox" id="i-cat7"> Cắt dây J7</label></div>
<div class="nutTM"><button id="chayThu">Chạy thử tự động</button><button id="veDau">Về ban đầu</button></div>
<h2>Điện áp ở chân GPIO20: <span id="vv"></span></h2>
<svg id="thuoc" viewBox="0 0 360 52" role="img" aria-label="Thước điện áp từ 0 đến 3,3 V, có ba ngưỡng 0,72, 1,00 và 1,40 V">${MAUV.map((c, i) => `<rect x="${X(T[i])}" y="18" width="${X(T[i + 1]) - X(T[i])}" height="20" fill="${c}"/>${i ? `<text x="${X(T[i])}" y="11" text-anchor="middle" class="nho">${so(T[i])}</text>` : ""}`).join("")}<path id="kim" d="M0 40l-6 9h12zM-1 14h2v26h-2z"/></svg>
<svg id="mach" viewBox="0 0 360 200" role="img" aria-label="Sơ đồ mạch chống cạy: R3 kéo lên 3,3 V, J6 qua R12 và J7 qua R13 xuống GND"><path class="day" d="M50 22V32M50 64V92M50 92H300"/><text x="50" y="16" text-anchor="middle">3,3 V</text>${R(50, 32, "R3", R0.r3)}<path class="chay" id="pT" d="M50 22V92H140"/><path class="chay" id="pB" d="M140 92H230"/>${nhanh(140, "R12", R0.r6, "J6", "6")}${nhanh(230, "R13", R0.r7, "J7", "7")}<circle cx="140" cy="92" r="3"/><circle cx="230" cy="92" r="3"/><rect x="296" y="78" width="60" height="28" rx="3" class="chip"/><text x="326" y="96" text-anchor="middle" class="trang">GPIO20</text><text x="64" y="84" class="nho" id="aT"></text></svg>
<h2>Điện áp trong 8 giây vừa qua</h2><canvas id="song" height="110" role="img" aria-label="Đồ thị điện áp GPIO20 theo thời gian"></canvas>
<p class="phu">Điện áp tính từ trị số điện trở trên mạch, chưa phải số đo. Kit đọc mỗi 20 ms, thấy 3 lần giống nhau mới đổi trạng thái. Vị trí hai công tắc theo bản vẽ vỏ hộp.</p>`;
  function veBang(m, gio) {
    if (!$("#thuoc")) return; const dat = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
    $("#ket").className = tt.ket ? "bao" : ""; dat("#ket b", KET[tt.ket][0]); dat("#ket span", KET[tt.ket][1]);
    for (const [k, v, dv] of [["ho", st.ho, " mm"], ["goc", tt.goc, "°"]]) { dat("#o-" + k, so(v, 1) + dv); if (document.activeElement !== $("#i-" + k) || chuyen.length) $("#i-" + k).value = v; }
    $("#i-cat6").checked = st.cat6; $("#i-cat7").checked = st.cat7; dat("#vv", so(m.v) + " V"); $("#kim").setAttribute("transform", `translate(${X(m.v)} 0)`);
    dat("#a6", st.cat6 ? "đứt dây" : st.k6 ? `${so(m.a6)} mA` : "nhả"); dat("#a7", st.cat7 ? "đứt dây" : st.k7 ? `${so(m.a7)} mA` : "nhả"); dat("#aT", `${so(m.ho)} mA`);
    for (const [id, a] of [["T", m.ho], ["B", m.a7], ["6", m.a6], ["7", m.a7]]) { const p = $("#p" + id); p.style.opacity = a > 0.001 ? 1 : 0; p.style.strokeWidth = 2 + Math.min(2, Math.sqrt(a)); p.style.strokeDashoffset = -(pha * 16 * Math.sqrt(a)) % 12; }
    for (const [id, k, cat, x] of [["6", st.k6, st.cat6, 140], ["7", st.k7, st.cat7, 230]]) { const s = $("#s" + id); s.setAttribute("x2", k ? x : x - 14); s.setAttribute("y2", k ? 146 : 150); s.style.opacity = cat ? 0.2 : 1; }
    const c = $("#song"), w = c.clientWidth, h = 110, d = Math.min(2, devicePixelRatio); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = h * d; }
    const k = c.getContext("2d"), y = (v) => h - 6 - v / 3.5 * (h - 12), x = (t) => w - 4 - (gio - t) / 8000 * (w - 40); k.setTransform(d, 0, 0, d, 0, 0); k.clearRect(0, 0, w, h); k.font = "12px Inter, system-ui"; k.fillStyle = "#46504a"; k.strokeStyle = "#dfe3df"; k.lineWidth = 1;
    for (const v of [0, 1, 2, 3]) { k.beginPath(); k.moveTo(36, y(v)); k.lineTo(w - 4, y(v)); k.stroke(); k.fillText(v + " V", 6, Math.min(h - 2, y(v) + 4)); }
    k.lineWidth = 2.2; k.lineJoin = "round"; k.strokeStyle = "#1f5c3d"; k.beginPath(); song.forEach(([t, v], i) => (i ? k.lineTo(x(t), y(v)) : k.moveTo(x(t), y(v)))); k.stroke();
  }
  const dung = () => { hen.forEach(clearTimeout); hen = []; };
  const toi = (k, dich) => { const c = chuyen.find((x) => x[0] === k); c && chuyen.splice(chuyen.indexOf(c), 1); chuyen.push([k, dich, k === "ho" ? 22 : GOC / 1.3]); };
  const veDau = () => { dung(); st.cat6 = st.cat7 = false; toi("ho", 0); toi("goc", 0); doi(); };
  function chayThu() { veDau(); const o = (s, f) => hen.push(setTimeout(() => { f(); doi(); }, s * 1000)); o(1.2, () => toi("ho", 25)); o(4, () => toi("ho", 0)); o(6.5, () => toi("goc", GOC)); o(9.5, () => toi("goc", 0)); o(12, () => (st.cat6 = true)); o(14.5, () => (st.cat7 = true)); o(17, veDau); }
  $("#bang").addEventListener("input", ({ target: t }) => { const k = t.id?.match(/^i-(.+)/)?.[1]; if (!k) return; dung(); if (k === "ho" || k === "goc") { chuyen.length = 0; (k === "ho" ? st : tt)[k] = +t.value; } else st[k] = t.checked; doi(); });
  $("#bang").addEventListener("click", ({ target: t }) => { if (t.id === "chayThu") chayThu(); if (t.id === "veDau") veDau(); });
  return { tt, html, buoc, bam: (nap) => { dung(); nap ? toi("goc", tt.goc > 1 ? 0 : GOC) : toi("ho", st.ho > 1 ? 0 : 25); }, tat: () => { dung(); chuyen.length = 0; song = []; Object.assign(tt, { goc: 0, ket: 0, thu: 0, dem: LAN }); Object.assign(st, { ho: 0, cat6: false, cat7: false }); } };
}
