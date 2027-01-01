// Khung trang: bốn tab, chuyển cảnh, nút chọn. Phần 3D ở door-scene.js, bản vẽ ở drawings.js, trang giới thiệu ở intro.js.
import { gsap } from "gsap";
import { createDoorScene } from "./door-scene.js";
import { createDrawings } from "./drawings.js";
import { createIntro } from "./intro.js";
import D from "board-data";
import B from "drawings";
import GLB from "board";
import KIT from "kit";
import matF from "./matF.webp";
import matB from "./matB.webp";

const im = matchMedia("(prefers-reduced-motion: reduce)"), $ = (q) => document.querySelector(q);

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
    const nen = themNen("nen-truot"), de = hang.closest("#nut") ? [] : ds.map(() => themNen("nen-xam"));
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
  if (k === "mo-hinh") cua.tra(); else if (k === "mach-in") banVe.vao();
  for (const t of TAB) {
    $("#" + t).hidden = t !== k;
    const a = $(`#tab a[href="#${t}"]`);
    t === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  }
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
function theoDiaChi() { if (location.hash === "#cam-dien") { sang("mo-hinh"); cua.xong.then(() => cua.di("n-dien")); } else if (location.hash === "#noi-day") { sang("mo-hinh"); cua.xong.then(() => cua.batDau("day")); } else moTab(TAB.find((t) => "#" + t === location.hash) ?? TAB[0]); }
let banVe;
const cua = createDoorScene({ D, GLB, KIT, matF, matB, $, im, chonNut, sangMach: (r) => { sang("mach-in"); banVe.denLk(r); } });
banVe = createDrawings({ D, B, $, sang, chonNut, cua });
addEventListener("hashchange", theoDiaChi); theoDiaChi(); createIntro({ $, chonNut });
if (window.THU) window.X = cua;   // cho capture_images.cjs

