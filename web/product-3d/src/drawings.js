// Hai tab "Sơ đồ nguyên lý" và "Mạch in": nét vẽ và màu lấy từ file SVG do KiCad xuất (build_drawings.py).
import { NET_MEANINGS } from "./labels.js";
import { partName } from "./door-scene.js";

const LOP = {   // tên, màu như KiCad, độ đục, bật sẵn
  FCu: ["F.Cu", "#C83434", 1, 1, "Đồng mặt trên"], BCu: ["B.Cu", "#4D7FC4", 1, 1, "Đồng mặt dưới"],
  FSilk: ["F.Silkscreen", "#F2EDA1", 1, 1, "Chữ in mặt trên"], BSilk: ["B.Silkscreen", "#E8B2A7", 1, 1, "Chữ in mặt dưới"],
  FMask: ["F.Mask", "#D864FF", 0.4, 0, "Chỗ hở lớp phủ, mặt trên"], BMask: ["B.Mask", "#02FFEE", 0.4, 0, "Chỗ hở lớp phủ, mặt dưới"],
  FPaste: ["F.Paste", "#B4A09A", 0.8, 0, "Kem hàn mặt trên"], Edge: ["Edge.Cuts", "#D0D2CD", 1, 1, "Viền mạch"],
  FCrtYd: ["F.Courtyard", "#FF26E2", 1, 0, "Vùng chiếm chỗ của linh kiện"], FFab: ["F.Fab", "#AFAFAF", 1, 0, "Hình thân linh kiện"],
};
const TREN = ["khung", "BSilk", "BMask", "BCu", "FCu", "FPaste", "FMask", "chan", "via", "lo", "FFab", "FCrtYd", "FSilk", "Edge"];
const DUOI = ["khung", "FFab", "FCrtYd", "FSilk", "FMask", "FPaste", "FCu", "BCu", "BMask", "chan", "via", "lo", "BSilk", "Edge"];
const BO = { hai: [["FCu", "BCu", "FSilk", "BSilk", "Edge"], 0], tren: [["FCu", "FSilk", "Edge"], 0], duoi: [["BCu", "BSilk", "Edge"], 1], dong: [["FCu", "BCu", "Edge"], 0] };
const TA = ["Năm khối của mạch. Bấm vào một khối để mở trang của nó.", "Từ 12 V hạ xuống 5,1 V rồi 3,3 V, có bảo vệ ngược cực và quá dòng", "Hai đầu cáp dẹt sang kit ESP32-P4-NANO, đầu I2C để trống", "Đầu cáp màn 4.0 inch, đèn nền và cảm ứng", "Đường truyền sang hộp trong nhà", "Hai công tắc chống cạy, đọc chung một chân"];
const O_KHOI = [[25.4, 38.1, 1], [203.2, 38.1, 2], [25.4, 68.58, 4], [114.3, 68.58, 3], [203.2, 68.58, 5]];   // vị trí năm khối trên trang gốc của KiCad
const NS = "http://www.w3.org/2000/svg", e = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Kéo để dời, lăn hoặc chụm để phóng, bấm thì gọi bam(x, y) theo mm của bản vẽ. */
function xem(svg, bam, doi = () => {}) {
  let v = [0, 0, 1, 1], vua = [0, 0, 1, 1], an = new Map(), dau = null, keo = false;
  const ti = () => Math.min(svg.clientWidth / v[2], svg.clientHeight / v[3]) || 1;   // px trên mm
  const dat = () => { svg.setAttribute("viewBox", v.join(" ")); doi(ti()); };
  const mm = (cx, cy) => { const r = svg.getBoundingClientRect(), k = ti(); return [v[0] + v[2] / 2 + (cx - r.left - r.width / 2) / k, v[1] + v[3] / 2 + (cy - r.top - r.height / 2) / k]; };
  const phong = (k, x = v[0] + v[2] / 2, y = v[1] + v[3] / 2) => { const w = Math.max(vua[2] / 60, Math.min(vua[2] * 2, v[2] * k)); k = w / v[2]; v = [x - (x - v[0]) * k, y - (y - v[1]) * k, w, v[3] * k]; dat(); };
  const doc = (x, y, w, h) => { v = [x, y, w, h]; dat(); };
  svg.addEventListener("wheel", (ev) => { ev.preventDefault(); phong(Math.exp(Math.max(-60, Math.min(60, ev.deltaY)) * (ev.ctrlKey ? 0.012 : 0.004)), ...mm(ev.clientX, ev.clientY)); }, { passive: false });
  svg.addEventListener("pointerdown", (ev) => { svg.setPointerCapture(ev.pointerId); an.set(ev.pointerId, [ev.clientX, ev.clientY]); if (an.size === 1) { dau = [ev.clientX, ev.clientY]; keo = false; } else keo = true; });
  svg.addEventListener("pointermove", (ev) => {
    const c = an.get(ev.pointerId); if (!c) return; const moi = [ev.clientX, ev.clientY];
    if (an.size === 2) { const kia = [...an].find(([i]) => i !== ev.pointerId)[1], d = (a) => Math.hypot(a[0] - kia[0], a[1] - kia[1]); phong(d(c) / Math.max(1, d(moi)), ...mm((moi[0] + kia[0]) / 2, (moi[1] + kia[1]) / 2)); }
    else if (keo || Math.hypot(moi[0] - dau[0], moi[1] - dau[1]) > 5) { keo = true; const k = ti(); v[0] -= (moi[0] - c[0]) / k; v[1] -= (moi[1] - c[1]) / k; dat(); }
    an.set(ev.pointerId, moi);
  });
  svg.addEventListener("pointerup", (ev) => { if (an.delete(ev.pointerId) && !keo && !an.size) bam(...mm(ev.clientX, ev.clientY)); });
  svg.addEventListener("pointercancel", (ev) => an.delete(ev.pointerId));
  svg.addEventListener("keydown", (ev) => {
    const b = v[2] * 0.08, k = { ArrowLeft: [-b, 0], ArrowRight: [b, 0], ArrowUp: [0, -b], ArrowDown: [0, b] }[ev.key];
    if (k) { v[0] += k[0]; v[1] += k[1]; dat(); } else if (ev.key === "+" || ev.key === "=") phong(0.8); else if (ev.key === "-") phong(1.25); else if (ev.key === "0") doc(...vua); else return;
    ev.preventDefault();
  });
  new ResizeObserver(() => svg.clientWidth && dat()).observe(svg);
  return { phong, doc, mm, vua: (...o) => { vua = o; doc(...o); }, ve0: () => doc(...vua) };
}

export function createDrawings({ D, B, $, sang, chonNut, cua }) {
  const [LX, LY] = D.lech, refs = Object.keys(D.lk).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const cho = Object.fromEntries(refs.map((r) => [r, []])), pads = [], days = [], vias = [];
  for (const [net, d] of Object.entries(D.dong)) {   // đưa về toạ độ KiCad
    for (const [ref, so, lop, x, y, [w, h]] of d.pad) { const p = { net, ref, so, lop, x: x - LX, y: y - LY, w, h }; pads.push(p); cho[ref]?.push(p); }
    for (const [lop, x1, y1, x2, y2, w] of d.day) days.push({ net, lop, x1: x1 - LX, y1: y1 - LY, x2: x2 - LX, y2: y2 - LY, w });
    for (const [x, y] of d.via) vias.push({ net, x: x - LX, y: y - LY });
  }
  $("#ds-lk").innerHTML = refs.map((r) => `<option value="${r}">${e(partName(r))}, ${e(D.lk[r].mpn)}</option>`).join("");
  const bangLk = (r, nut) => `<h2>${r}: ${e(partName(r))}</h2><p>Mã linh kiện <b>${e(D.lk[r].mpn)}</b></p><p><button class="nutVien" data-qua="${r}">${nut}</button></p>
    <table><thead><tr><th>Chân</th><th>Nối với</th></tr></thead><tbody>${Object.entries(D.lk[r].chan).sort((a, b) => a[0] - b[0]).map(([so, n]) => `<tr><td>${so}</td><td>${n ? `<button data-net="${e(n)}">${e(n)}</button>${NET_MEANINGS[n] ? `<small>${NET_MEANINGS[n]}</small>` : ""}` : "Để trống"}</td></tr>`).join("")}</tbody></table>`;

  // ---- Sơ đồ nguyên lý ----
  const s1 = $("#ve-so-do"); let trang = -1;
  const x1 = xem(s1, (x, y) => { const o = trang === 0 && O_KHOI.find(([a, b]) => x > a && x < a + 63.5 && y > b && y < b + 12.7); if (o) moTrang(o[2]); });
  s1.addEventListener("pointermove", (ev) => { const [x, y] = x1.mm(ev.clientX, ev.clientY); s1.style.cursor = trang === 0 && O_KHOI.some(([a, b]) => x > a && x < a + 63.5 && y > b && y < b + 12.7) ? "pointer" : ""; });
  $("#trang").innerHTML = B.trang.map((t, i) => `<li><button data-trang="${i}"><b>${t.ten}</b><span>${TA[i]}</span></button></li>`).join("");
  function moTrang(i, ref) {
    if (i !== trang) { trang = i; s1.innerHTML = `<g stroke-linecap="round" stroke-linejoin="round">${B.trang[i].svg}</g>`; s1.setAttribute("aria-label", `Sơ đồ nguyên lý, trang ${B.trang[i].ten}`); }
    s1.querySelector("#dau")?.remove(); x1.vua(-3, -3, B.trang[i].kho[0] + 6, B.trang[i].kho[1] + 6); if (!i) x1.doc(8, 2, 284, 118);
    document.querySelectorAll("[data-trang]").forEach((b) => b.setAttribute("aria-current", +b.dataset.trang === i));
    $("#lk-so-do").innerHTML = ref ? bangLk(ref, "Xem trên mạch in") : ""; $("#tim-so-do").value = ref ?? "";
    if (ref) { const [, x, y] = B.cho[ref]; s1.insertAdjacentHTML("beforeend", `<circle id="dau" cx="${x + 2}" cy="${y - 0.8}" r="7" fill="#ffb8001f" stroke="#e07a00" stroke-width=".7"/>`); x1.doc(x - 48, y - 34, 96, 68); $("#lk-so-do").scrollIntoView({ block: "nearest" }); }
  }

  // ---- Mạch in ----
  const s2 = $("#ve-mach"), g = document.createElementNS(NS, "g"), nhom = {}; s2.append(g); g.setAttribute("stroke-linecap", "round"); g.setAttribute("stroke-linejoin", "round");
  for (const k of TREN) { const n = nhom[k] = document.createElementNS(NS, "g"); n.innerHTML = B.lop[k]; n.dataset.lop = k; if (LOP[k]) n.style.opacity = LOP[k][2]; g.append(n); }
  const sang2 = document.createElementNS(NS, "g"), chu = document.createElementNS(NS, "g"); g.append(sang2, chu); chu.id = "chu-pad";
  chu.innerHTML = pads.filter((p, i) => pads.findIndex((q) => q.ref === p.ref && q.so === p.so && q.x === p.x && q.y === p.y) === i).map((p) => {   // số chân và tên net trên pad, như KiCad
    const dung = p.h > p.w * 1.3, dai = dung ? p.h : p.w, hep = dung ? p.w : p.h, ten = p.net.startsWith("unconnected") ? "" : p.net, co = Math.min(hep * 0.36, dai / Math.max(3, ten.length * 0.7));
    return `<g transform="translate(${p.x.toFixed(3)} ${p.y.toFixed(3)})${dung ? " rotate(-90)" : ""}"><g class="xoay"><text font-size="${(co * 1.1).toFixed(3)}" y="${(-co * 0.2).toFixed(3)}">${e(p.so)}</text><text font-size="${co.toFixed(3)}" y="${(co * 0.95).toFixed(3)}">${e(ten)}</text></g></g>`; }).join("");
  let lat = false, bat = new Set(BO.hai[0]), tren = null, net = null, lk = null;
  const x2 = xem(s2, bam, (k) => { chu.style.display = k > 14 ? "" : "none"; $("#toa-do").dataset.k = k.toFixed(1); });
  const that = (x) => (lat ? 298 - x : x);   // lật quanh tâm board, x = 149
  s2.addEventListener("pointermove", (ev) => { const [x, y] = x2.mm(ev.clientX, ev.clientY); $("#toa-do").textContent = `X ${that(x).toFixed(2)}  Y ${y.toFixed(2)} mm`; });
  $("#lop").innerHTML = Object.entries(LOP).map(([k, [t, m, , , y]]) => `<li><label><input type="checkbox" id="lop-${k}" data-lop="${k}"><i style="background:${m}"></i><span><b>${t}</b> ${y}</span></label><button data-tren="${k}" aria-label="Đưa ${t} lên trên cùng">Lên trên</button></li>`).join("");
  function hien() {
    for (const k of (lat ? DUOI : TREN)) g.insertBefore(nhom[k], sang2);
    if (tren && bat.has(tren)) g.insertBefore(nhom[tren], tren.endsWith("Cu") ? nhom.chan : sang2);
    for (const k in LOP) { nhom[k].style.display = bat.has(k) ? "" : "none"; $("#lop-" + k).checked = bat.has(k); nhom[k].style.opacity = net ? LOP[k][2] * (k === "Edge" ? 1 : 0.4) : LOP[k][2]; }
    nhom.chan.style.opacity = nhom.via.style.opacity = nhom.lo.style.opacity = net ? 0.35 : 1;
    document.querySelectorAll("[data-tren]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tren === tren));
    g.setAttribute("transform", lat ? "translate(298 0) scale(-1 1)" : ""); g.classList.toggle("lat", lat);
    const kieu = Object.keys(BO).find((k) => !!BO[k][1] === lat && BO[k][0].length === bat.size && BO[k][0].every((l) => bat.has(l)));
    chonNut("[data-bo]", "bo", kieu); $("#lat").setAttribute("aria-pressed", lat);
  }
  function toNet() {
    const M = ["#FF7B6B", "#8CC0FF"], o = [];
    if (net) {
      g.querySelectorAll(".mang path").forEach((p) => p.dataset.net === net && o.push(`<path d="${p.getAttribute("d")}" fill="${M[+(p.closest("[data-lop]").dataset.lop === "BCu")]}" fill-opacity=".55" fill-rule="evenodd"/>`));
      for (const l of lat ? [0, 1] : [1, 0]) { for (const d of days) if (d.net === net && d.lop === l) o.push(`<path d="M${d.x1} ${d.y1}L${d.x2} ${d.y2}" stroke="${M[l]}" stroke-width="${d.w}"/>`); for (const p of pads) if (p.net === net && p.lop === l) o.push(`<rect x="${p.x - p.w / 2}" y="${p.y - p.h / 2}" width="${p.w}" height="${p.h}" rx="${Math.min(p.w, p.h) * 0.2}" fill="${M[l]}"/>`); }
      for (const v of vias) if (v.net === net) o.push(`<circle cx="${v.x}" cy="${v.y}" r=".3" fill="#fff"/>`);
    }
    if (lk && cho[lk].length) { const [a, b, c, d] = hopLk(lk); o.push(`<rect x="${a - 0.6}" y="${b - 0.6}" width="${c - a + 1.2}" height="${d - b + 1.2}" fill="none" stroke="#fff" stroke-width=".25"/>`); }
    sang2.innerHTML = o.join("");
  }
  const hopLk = (r) => cho[r].reduce(([a, b, c, d], p) => [Math.min(a, p.x - p.w / 2), Math.min(b, p.y - p.h / 2), Math.max(c, p.x + p.w / 2), Math.max(d, p.y + p.h / 2)], [1e9, 1e9, -1e9, -1e9]);
  function chon(n, r) {
    net = n; lk = r; hien(); toNet(); const b = $("#lk-mach"); $("#tim-mach").value = r ?? "";
    if (r) b.innerHTML = bangLk(r, "Xem trên sơ đồ");
    else if (n) { const m = new Map(); for (const p of pads) if (p.net === n) m.set(p.ref, new Set([...(m.get(p.ref) ?? []), p.so])); const dai = days.filter((d) => d.net === n).reduce((s, d) => s + Math.hypot(d.x2 - d.x1, d.y2 - d.y1), 0);
      b.innerHTML = `<h2>Đường ${e(n)}</h2>${NET_MEANINGS[n] ? `<p>${NET_MEANINGS[n]}</p>` : ""}<p>Dây dài tổng cộng ${dai.toFixed(1).replace(".", ",")} mm, ${vias.filter((v) => v.net === n).length} via.</p><p><button class="nutVien" data-bo-chon>Bỏ chọn</button></p><table><thead><tr><th>Linh kiện</th><th>Chân</th></tr></thead><tbody>${[...m].map(([ref, so]) => `<tr><td><button data-lk="${ref}">${ref}</button><small>${e(partName(ref))}</small></td><td>${[...so].sort((a, b) => a - b).join(", ")}</td></tr>`).join("")}</tbody></table>`; }
    else b.innerHTML = "";
    if (r || n) b.scrollIntoView({ block: "nearest" });
    if (ba) to3d();
  }
  // ---- Mạch thật trong 3D: mượn canvas của tab Cửa 3D ----
  let ba = false; const khung = s2.parentElement;
  function to3d() {
    const cac = cua.board.net(net ? [net] : null); cua.board.to(lk ? [lk] : []);
    cua.nhanBoard(lk ? [[`${lk}: ${partName(lk)}`, lk]] : net && net !== "GND" ? cac.filter((c) => !/^[CRF]/.test(c.ref) || cac.length < 5).map((c) => [`${c.ref}.${c.so}`, c.p]) : []);
  }
  function kieu3d(co) {
    ba = co; chonNut("[data-ba]", "ba", co ? "3" : "2"); khung.classList.toggle("ba", co); $("#phan-lop").hidden = $("#ds-lop").hidden = $("#ghi-2d").hidden = co; $("#ghi-3d").hidden = !co;
    if (co) cua.xong.then(() => { if (!ba || $("#mach-in").hidden) return; cua.muon(khung, (r) => chon(null, r)); to3d(); }); else cua.tra();
  }
  function bam(x, y) {
    x = that(x); const co = (l) => bat.has(l ? "BCu" : "FCu"), thu = lat ? [1, 0] : [0, 1];
    for (const l of thu) if (co(l)) { const p = pads.find((p) => p.lop === l && Math.abs(x - p.x) <= p.w / 2 && Math.abs(y - p.y) <= p.h / 2); if (p) return chon(p.net); }
    const v = vias.find((v) => Math.hypot(v.x - x, v.y - y) < 0.35); if (v) return chon(v.net);
    for (const l of thu) if (co(l)) {
      const d = days.find((d) => { if (d.lop !== l) return false; const dx = d.x2 - d.x1, dy = d.y2 - d.y1, t = Math.max(0, Math.min(1, ((x - d.x1) * dx + (y - d.y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - d.x1 - t * dx, y - d.y1 - t * dy) < d.w / 2 + 0.12; });
      if (d) return chon(d.net);
      const q = s2.createSVGPoint(); q.x = x; q.y = y; const m = [...nhom[l ? "BCu" : "FCu"].querySelectorAll(".mang path")].find((p) => p.isPointInFill(q)); if (m) return chon(m.dataset.net);
    }
    chon(null);
  }
  const denLk = (r) => { chon(null, r); const [a, b, c, d] = hopLk(r), w = Math.max(24, (c - a) * 1.7), h = Math.max(24, (d - b) * 1.7), x = (a + c) / 2; x2.doc((lat ? 298 - x : x) - w / 2, (b + d) / 2 - h / 2, w, h); };

  // ---- Điều khiển ----
  const tim = (o, lam) => $(o).addEventListener("input", (ev) => { const r = ev.target.value.trim().toUpperCase(); if (D.lk[r]) lam(r); });
  tim("#tim-so-do", (r) => moTrang(B.cho[r][0], r)); tim("#tim-mach", denLk);
  $("#so-do").addEventListener("click", ({ target: t }) => { const b = t.closest("[data-trang]"), z = t.dataset.z; if (b) moTrang(+b.dataset.trang); else if (z) z === "0" ? x1.ve0() : x1.phong(+z); else if (t.dataset.qua) { sang("mach-in"); denLk(t.dataset.qua); } else if (t.dataset.net) { sang("mach-in"); x2.ve0(); chon(t.dataset.net); } });
  $("#mach-in").addEventListener("click", ({ target: t }) => { const d = t.dataset;
    if (d.ba) kieu3d(d.ba === "3"); else if (d.z) d.z === "0" ? x2.ve0() : x2.phong(+d.z); else if (d.bo) { bat = new Set(BO[d.bo][0]); lat = !!BO[d.bo][1]; tren = null; hien(); toNet(); } else if (t.id === "lat") { lat = !lat; hien(); toNet(); }
    else if (d.tren) { tren = tren === d.tren ? null : d.tren; if (tren) bat.add(tren); hien(); } else if (d.net) chon(d.net); else if (d.lk) denLk(d.lk); else if ("boChon" in d) chon(null); else if (d.qua) { sang("so-do"); moTrang(B.cho[d.qua][0], d.qua); } });
  $("#lop").addEventListener("change", ({ target: t }) => { t.checked ? bat.add(t.dataset.lop) : bat.delete(t.dataset.lop); hien(); });
  const k = D.kiem; $("#kiem").innerHTML = `<tr><td>Kích thước</td><td>60 × 80 mm, 2 lớp đồng</td></tr><tr><td>Lỗ khoan</td><td>${k.lo}</td></tr><tr><td>ERC, kiểm sơ đồ</td><td>${k.erc} vi phạm</td></tr><tr><td>DRC, kiểm mạch in</td><td>${k.loi} lỗi, ${k.ho} dây hở, ${k.canh} cảnh báo (${k.chu} về chữ in)</td></tr>`;
  moTrang(0); x2.vua(114, 60, 70, 90); hien(); kieu3d(false);
  return { denLk: (r) => denLk(r), vao: () => ba && kieu3d(true) };
}
