// Bảng "Thử cấp điện": chọn nguồn, cách đấu dây, chỗ chập. Kết quả lấy từ power-model.js; door-scene.js vẽ lên mạch.
import { calculatePower, stageCurrents } from "./power-model.js";
const NGUON = [["5", "5 V một chiều"], ["9", "9 V một chiều"], ["12", "12 V một chiều"], ["12ac", "12 V xoay chiều (AC)"], ["15", "15 V một chiều"], ["19", "19 V một chiều (laptop)"], ["24", "24 V một chiều"]];
const DO = [["J4", "Vào J4, chân 1", "vao"], ["VIN", "Sau U7", "vao"], ["V5", "Sau U5", "v5"], ["KIT", "Chân 5V của kit", "kit"], ["V33", "Sau U3", "v33"]];
export const MAU = { 12: ["#d62f1f", "12 V"], 5: ["#f0a000", "5 V"], 3.3: ["#19b5c9", "3,3 V"] };
const chon = (id, ten, ds, v) => `<label for="${id}">${ten}</label><select id="${id}">${ds.map(([k, t]) => `<option value="${k}"${k === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;
const HTML = `<button id="ve">Hộp ngoài cửa</button><h1>Thử cấp điện</h1>
<div class="thu"><div id="ket" role="status"><b></b><span></span></div>
<div class="nutTM"><button id="d-cam">Cấp điện</button><button id="d-dau">Về ban đầu</button></div>
<div class="chon">${chon("d-v", "Nguồn đưa vào J4", NGUON, "12")}${chon("d-a", "Dòng ghi trên nguồn", [["0.5", "0,5 A"], ["1", "1 A"], ["2", "2 A"], ["3", "3 A"]], "2")}${chon("d-day", "Đấu dây vào J4", [["dung", "Đúng: dương chân 1, âm chân 2"], ["nguoc", "Ngược cực"], ["nham", "Dây dương vào chân 3 (RS-485)"]], "dung")}${chon("d-tai", "Mức tải (giả định)", [["duTinh", "Dự tính: 1,1 A ở 5 V"], ["nang", "Nặng: 2 A ở 5 V"]], "duTinh")}${chon("d-chap", "Giả lập chập với GND", [["", "Không chập"], ["sau", "Chập sau U7"], ["truoc", "Chập trước U7, ở J4"]], "")}</div>
<div class="cat doc"><label><input type="checkbox" id="d-cauChi" checked> Có cầu chì ở đầu nguồn</label><label><input type="checkbox" id="d-usb"> Cắm USB vào kit</label></div></div>
<h2>Điện trên mạch</h2><p class="phu">${["12", "5", "3.3"].map((v) => `<span class="mau" style="background:${MAU[v][0]}"></span>${MAU[v][1]}`).join(" &nbsp; ")}<br>Đường tô đi đúng theo dây đồng trên mạch. Đường càng dày thì dòng càng lớn, đường nhạt là dây mặt dưới. Linh kiện tô cam là đang ngắt để bảo vệ, tô đỏ là có thể hỏng. Hình làm chậm dòng điện lại để dễ theo dõi.</p>
<table><thead><tr><th>Chỗ đo</th><th class="so">Điện áp</th><th class="so">Dòng</th></tr></thead><tbody>${DO.map(([k, t]) => `<tr><td>${t}</td><td class="so" id="d-${k}"></td><td class="so" id="i-${k}"></td></tr>`).join("")}</tbody></table>
<p class="phu">Phía 12 V ít ampe hơn phía 5 V vì U5 đổi điện áp cao lấy dòng lớn. Camera lấy điện từ kit nên nằm trong phần của kit.</p>
<h2>Khi lắp thật</h2><details><summary>Cấp điện lần đầu</summary><ol class="viec"><li>Chưa cắm hai cáp dẹt, màn và camera. Đo J4 chân 1 với chân 2: không được thông mạch.</li><li>Cấp 12 V bằng nguồn chỉnh được, giới hạn khoảng 0,2 A.</li><li>Đo tụ C4: khoảng 5,1 V. Đo tai kim loại của U3 so với GND: khoảng 3,3 V.</li><li>Đo KIT_5V ở J10 chân 2, 4 và J12 chân 1: khoảng 4,5 đến 5 V.</li><li>Ngắt điện. Đo thông mạch hai cáp dẹt: chân 1 với 1, 26 với 26.</li><li>Cắm cáp vào mạch in trước, cấp điện và đo ở đầu phía kit: 5 V chỉ có ở lỗ 2, 4 của P1 và lỗ 1 của P2.</li><li>Ngắt điện rồi mới cắm kit, sau đó tới màn và camera. Mỗi lần gắn thêm đều phải ngắt điện trước.</li></ol></details>
<details><summary>Nạp chương trình qua USB</summary><p>Cấp 12 V trước, rồi mới cắm USB. Cắm USB khi chưa có 12 V thì kit có điện còn màn và RS-485 thì không, dòng có thể chạy ngược qua chân tín hiệu.</p></details>
<p class="phu">Kết quả tính từ sơ đồ mạch và datasheet, chưa phải số đo. Mức tải là giả định.</p>`;
export function createPowerPanel({ $, khi }) {
  const DAU = { cam: false, v: 12, ac: false, a: 2, day: "dung", cauChi: true, usb: false, chap: "", tai: "duTinh" }, st = { ...DAU };
  const am = (i) => `${i.toFixed(2).replace(".", ",")} A`, von = (v) => (v == null ? "không ổn định" : v ? `${v.toFixed(1).replace(".", ",").replace("-", "−")} V` : "0 V");
  function ve() {
    const kq = calculatePower(st), I = kq.ap.V5 === 5.1 ? stageCurrents(st.tai, st.v) : null; khi(kq, I, st); if (!$("#d-cam")) return;
    $("#ket").className = { tat: "tat", tot: "", canh: "canh", hong: "bao" }[kq.muc]; $("#ket b").textContent = kq.ten; $("#ket span").textContent = kq.chu; $("#d-cam").textContent = st.cam ? "Ngắt điện" : "Cấp điện";
    for (const [k, , a] of DO) { $("#d-" + k).textContent = von(kq.ap[k]); $("#i-" + k).textContent = I ? am(I[a]) : kq.ap[k] === null ? "không rõ" : "0 A"; }
  }
  const ghi = () => { for (const [k, v] of [["v", st.v + (st.ac ? "ac" : "")], ["a", st.a], ["day", st.day], ["tai", st.tai], ["chap", st.chap]]) $("#d-" + k).value = v; $("#d-cauChi").checked = st.cauChi; $("#d-usb").checked = st.usb; ve(); };
  $("#bang").addEventListener("change", ({ target: t }) => { const k = t.id?.match(/^d-(v|a|day|cauChi|usb|chap|tai)$/)?.[1]; if (!k) return; if (k === "v") { st.v = parseFloat(t.value); st.ac = t.value.endsWith("ac"); } else st[k] = t.type === "checkbox" ? t.checked : k === "a" ? +t.value : t.value; ve(); });
  $("#bang").addEventListener("click", ({ target: { id } }) => { if (id === "d-cam") { st.cam = !st.cam; ve(); } if (id === "d-dau") { Object.assign(st, DAU); ghi(); } });
  return { html: HTML, mo: (them = {}) => { Object.assign(st, DAU, them); ghi(); } };
}
