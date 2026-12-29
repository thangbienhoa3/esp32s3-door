// Trang giới thiệu: cuộn tới bước nào thì hộp lắp tới bước đó; chọn một lỗi thì xem kết quả tính từ dien_tinh.js.
import { tinh } from "./dien_tinh.js";
const LOI = { v19: { v: 19 }, nguoc: { day: "nguoc" }, nham: { day: "nham" }, chapsau: { chap: "sau" }, ac: { ac: true }, dung: {} };
const MUC = { tot: "Chạy tốt", canh: "Không chạy, không hỏng", hong: "Có linh kiện hỏng" };
export function taoKe({ $, chonNut }) {
  const o = $("#gioi-thieu"), cot = $("#k-chuong"), chuong = [...cot.children], lop = [...o.querySelectorAll("[data-buoc]")], nap = [...o.querySelectorAll("[data-nap]")];
  let cho = 0, cu = "";
  function doc() {
    cho = 0; if (o.hidden) return;
    const r = cot.getBoundingClientRect(), v = (o.getBoundingClientRect().top + o.clientHeight * (o.clientWidth > 760 ? 0.62 : 0.86) - r.top) / (r.height / chuong.length);
    const c = Math.max(0, Math.min(7, Math.floor(v))), n = c === 7 ? 10 : c === 6 ? Math.max(0, Math.min(10, Math.round((v - 6) / 0.7 * 10))) : 0;
    if (cu === c + "," + n) return; cu = c + "," + n;
    chuong.forEach((e, i) => e.classList.toggle("dang", i === c));
    for (const e of lop) e.classList.toggle("co", c >= +e.dataset.buoc);
    for (const e of nap) e.classList.toggle("co", n === +e.dataset.nap);
    $("#k-hop").setAttribute("aria-label", "Hộp ở bước: " + chuong[c].firstElementChild.textContent);
  }
  const hen = () => (cho ||= requestAnimationFrame(doc));
  o.addEventListener("scroll", hen, { passive: true }); new ResizeObserver(hen).observe(o);
  function chon(k) {
    const r = tinh({ cam: true, v: 12, ac: false, a: 2, day: "dung", cauChi: true, usb: false, chap: "", ...LOI[k] });
    chonNut("[data-loi]", "loi", k);
    for (const e of o.querySelectorAll("[data-anh]")) e.hidden = e.dataset.anh !== k;
    const m = $("#k-muc"); m.textContent = MUC[r.muc]; m.className = r.muc; $("#k-ten").textContent = r.ten; $("#k-kq").textContent = r.chu;
  }
  $("#k-loi").addEventListener("click", (v) => { if (v.target.dataset.loi) chon(v.target.dataset.loi); });
  chon("v19"); doc();
}
