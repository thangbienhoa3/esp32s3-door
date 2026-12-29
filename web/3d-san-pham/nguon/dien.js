// Chế độ "Cắm điện": hộp mở nắp, adapter cắm vào jack ở cạnh dưới. Kết quả lấy từ dien_tinh.js.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { nhanDay } from "./tamper.js";
import { tinh, dongChang } from "./dien_tinh.js";

const LOAI = [["5", "5 V một chiều"], ["9", "9 V một chiều"], ["12", "12 V một chiều"], ["12ac", "12 V xoay chiều (AC)"], ["15", "15 V một chiều"], ["19", "19 V một chiều (laptop)"], ["24", "24 V một chiều"]];
const DO = [["J4", "Vào J4, chân 1"], ["VIN", "Sau U7"], ["V5", "Nguồn 5 V"], ["KIT", "Chân 5V của kit"], ["V33", "Nguồn 3,3 V"], ["V28", "Nguồn 2,8 V camera"]];
const AMPE = { J4: "vao", VIN: "vao", V5: "v5", KIT: "kit", V33: "v33", V28: "cam" };
// Màu theo điện áp, dùng chung cho đường trên board và chú giải
const MAU = { 12: ["#d62f1f", "12 V"], 5: ["#f0a000", "5 V"], 3.3: ["#19b5c9", "3,3 V"], 2.8: ["#2f6fe0", "2,8 V"] };
const chon = (id, ten, ds, v) => `<label for="${id}">${ten}</label><select id="${id}">${ds.map(([k, t]) => `<option value="${k}"${k === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;
const cho = (ref, chu = "Chỉ chỗ đo") => `<button data-ref="${ref}">${chu}</button>`;
// Phần tra cứu khi lắp thật khá dài nên gập từng mục; ghi chú cuối luôn hiện
const gap = (h) => { const i = h.indexOf("<h2>Adapter nên dùng"), j = h.lastIndexOf('<p class="phu">'); return h.slice(0, i) + "<h2>Khi lắp thật</h2>" + h.slice(i, j).split("<h2>").slice(1).map((m) => "<details><summary>" + m.replace("</h2>", "</summary>") + "</details>").join("") + h.slice(j); };
const HTML = gap(`<button id="ve">Tất cả các phần</button><h1>Thử cắm điện</h1>
<div class="thu"><div id="ket" role="status"><b></b><span></span></div>
<div class="chon">${chon("d-v", "Adapter", LOAI, "12")}${chon("d-a", "Dòng ghi trên adapter", [["0.5", "0,5 A"], ["1", "1 A"], ["2", "2 A"], ["3", "3 A"]], "2")}${chon("d-day", "Đấu dây vào J4", [["dung", "Đúng: dương chân 1, âm chân 2"], ["nguoc", "Ngược cực, hoặc adapter âm ở giữa"], ["nham", "Dây dương vào chân 3"]], "dung")}${chon("d-tai", "Mức tải (giả định)", [["duTinh", "Dự tính: 1,1 A ở 5 V"], ["nang", "Nặng: 2 A ở 5 V"]], "duTinh")}${chon("d-chap", "Giả lập chập với GND", [["", "Không chập"], ["sau", "Chập sau U7"], ["truoc", "Chập trước U7, ở J4"]], "")}</div>
<div class="cat doc"><label><input type="checkbox" id="d-cauChi" checked> Có cầu chì 1 A trên dây dương</label><label><input type="checkbox" id="d-usb"> Cắm USB vào kit</label></div>
<div class="nutTM"><button id="d-cam">Cắm điện</button><button id="d-gan">Nhìn gần board</button><button id="d-dau">Về ban đầu</button></div></div>
<h2>Màn hình</h2><p id="m-ket" role="status"></p>
<div class="cat doc"><label><input type="checkbox" id="m-ct" checked> Đã nạp chương trình (minh hoạ)</label></div>
<div class="nutTM"><button id="m-thu">Thử nhập PIN</button></div>
<h2>Chống cạy (tamper)</h2>
<div id="t-ket" class="tat" role="status"><b></b><span></span></div>
<div class="cat doc"><label><input type="checkbox" id="t-ho"> Gỡ hộp khỏi tường (J6 nhả)</label><label><input type="checkbox" id="t-goc"> Mở nắp (J7 nhả)</label><label><input type="checkbox" id="t-cat6"> Cắt dây J6</label><label><input type="checkbox" id="t-cat7"> Cắt dây J7</label></div>
<div class="nutTM"><button id="d-thu">Xem công tắc đóng mở</button><button id="d-ct">Nhìn gần công tắc</button><button data-sim="tamper">Mô phỏng đầy đủ</button></div>
<h2>Điện trên board</h2><p class="phu">${["12", "5", "3.3", "2.8"].map((v) => MAU[v]).map(([m, t]) => `<span class="mau" style="background:${m}"></span>${t}`).join(" &nbsp; ")}<br>Hình làm chậm dòng điện lại để dễ theo dõi, thật ra điện tới board gần như tức thì. Đường càng dày, chấm càng dày đặc thì dòng càng lớn. Đường nhạt là dây mặt dưới.</p><table><thead><tr><th>Chỗ đo</th><th class="so">Điện áp</th><th class="so">Dòng</th></tr></thead><tbody>${DO.map(([k, t]) => `<tr><td>${t}</td><td class="so" id="d-${k}"></td><td class="so" id="i-${k}"></td></tr>`).join("")}</tbody></table><p class="phu">Dòng quay về adapter qua mặt đồng GND phủ hai lớp, không vẽ ở đây. Phía 12 V ít ampe hơn phía 5 V vì U5 đổi điện áp cao lấy dòng lớn.</p>
<h2>Adapter nên dùng</h2><table><tbody>
<tr><td>Loại</td><td>12 V một chiều (DC), ổn áp</td></tr><tr><td>Dòng</td><td>2 A, tối thiểu 1 A, khi chỉ demo hộp ngoài</td></tr>
<tr><td>Đầu cắm</td><td>5,5 × 2,1 mm, dương ở giữa. Cắm vào jack tròn ở cạnh dưới hộp</td></tr><tr><td>Cầu chì</td><td>1 A, nối trên dây dương từ jack tới J4, nằm dọc bên trái trong hộp</td></tr>
<tr><td>Không dùng</td><td>Adapter AC, 15 V trở lên, hoặc sạc laptop</td></tr></tbody></table>
<p class="phu">Jack chỉ để demo. Khi lắp lên tường, điện đi theo cáp trong tường vào lưng hộp: tháo hai dây jack khỏi J4 rồi mới nối cáp tường, không cấp hai nguồn cùng lúc.</p>
<p class="phu">Demo cả bộ trong nhà và khoá thì cần 12 V, 3 A. Adapter khi đó cắm vào bộ trong nhà, không cắm vào hộp này.</p>
<h2>Đồ cần mua, không phải hàn</h2><table><tbody><tr><td>Jack DC</td><td>5,5 × 2,1 mm, bắt vỏ hộp, ren M8, có sẵn hai dây</td></tr><tr><td>Vỏ cầu chì</td><td>Loại 5 × 20 mm, có sẵn dây hai đầu, kèm cầu chì 1 A</td></tr><tr><td>Cút nối dây</td><td>Loại cần gạt, 2 lỗ (kiểu WAGO 221), 1 cái</td></tr><tr><td>Dây rút nhựa</td><td>2,5 × 100 mm, 5 cái: hai cái ở cầu chì, một ở cút nối, hai ở hai trụ trước J4. Siết vừa tay, cắt sát đuôi</td></tr><tr><td>Đầu cos pin rỗng</td><td>Đúng cỡ dây, 0,5 mm² thì dùng loại 0,5. Bọc hai đầu dây vặn vào J4 để không tưa sợi đồng</td></tr><tr><td>Ống co nhiệt</td><td>Loại 3 mm bọc hai chân jack, loại 5 mm gom dây đỏ và đen thành bó</td></tr><tr><td>Nhãn dây</td><td>12V+, GND, J6, J7, để không cắm nhầm khi bảo trì</td></tr><tr><td>Dụng cụ</td><td>Kìm tuốt dây, kìm bấm cos, tua vít, đồng hồ đo</td></tr></tbody></table>
<h2>Nối màn hình</h2><ol class="viec"><li>Rút điện. Dùng cáp dẹt 14 sợi, bước 0,5 mm, dài 80 mm, tiếp điểm cùng một mặt ở hai đầu.</li>
<li>Một đầu cắm vào cổng P2 ở mép trên màn, đầu kia vào J3 trên board. ${cho("J3", "Chỉ J3")}</li><li>Mở lẫy của đầu cắm, đưa cáp vào hết và thẳng, rồi đóng lẫy. Cáp lệch thì tháo ra cắm lại.</li>
<li>Trước khi cắm màn, đo chân 1 của J3 so với GND: phải khoảng 3,3 V, không phải 5 V. Đo xong lại rút điện.</li></ol>
<p class="phu">Trong hình, màn được tháo khỏi nắp và đặt bên cạnh cho dễ nhìn, nên cáp vẽ dài hơn thật. Nội dung trên màn là minh hoạ, phần mềm chưa viết.</p>
<h2>Đi dây tránh công tắc tamper</h2><ul class="viec"><li>Dây 12 V đi hết ở nửa trái hộp. Buộc cầu chì và cút nối vào gối bằng dây rút.</li><li>Luồn ống co nhiệt qua dây đỏ và đen trước, rồi mới bấm cos. Đặt hai dây vào rãnh của hai trụ trước J4, siết dây rút, kéo ống co vào giữa hai trụ rồi hơ nóng.</li><li>Chừa dây dư 2 đến 3 cm gần J4 để còn rút được phích.</li><li>Dây tamper đi từ bên phải, luồn dưới cút nối rồi mới tới J7, không tì lên J6.</li><li>Vách nhỏ cạnh cút nối chặn dây 12 V chùng sang công tắc J7. Theo bản vẽ, chỗ gần nhất còn cách khoảng 5 mm.</li></ul>
<h2>Nối hai công tắc tamper</h2><table><thead><tr><th>Đầu cắm</th><th>Công tắc</th><th>Hai dây</th></tr></thead><tbody>
<tr><td>J6</td><td>Công tắc sau, tì vào tấm gá tường</td><td>Chân 1 vào COM, chân 2 vào NO</td></tr><tr><td>J7</td><td>Công tắc trước, bị chốt trên nắp đè</td><td>Chân 1 vào COM, chân 2 vào NO</td></tr></tbody></table>
<ol class="viec"><li>Mua hai dây cắm sẵn đầu PH 2,0 mm, loại 2 chân. Đầu này cắm vừa J6 và J7. ${cho("J6", "Chỉ J6")} ${cho("J7", "Chỉ J7")}</li>
<li>Công tắc D2F-01L chỉ có chân để hàn. Không muốn hàn thì nhờ tiệm hàn sẵn dây vào chân COM và NO. Chân NC bỏ trống.</li>
<li>Đo thông mạch ở đầu PH: nhấn cần gạt thì đồng hồ kêu, thả ra thì im. Ngược lại là đang nối nhầm chân NC. Hai dây của mỗi công tắc đổi chỗ cho nhau được.</li>
<li>Rút điện, rồi cắm công tắc sau vào J6, công tắc trước vào J7. Cắm lẫn thì báo sai chỗ bị cạy.</li></ol>
<p class="phu">Demo khi chưa có công tắc: nối hai đầu dây PH với nhau bằng cút nối, board sẽ hiểu là đang nhấn. Tách ra là báo động. Để trống cả J6 và J7 thì luôn báo động.</p>
<h2>Cắm điện thật lần đầu</h2><ol class="viec">
<li>Rút kit, màn và camera ra khỏi board. Chưa cắm adapter vào ổ điện.</li>
<li>Đo thông mạch giữa chân 1 và chân 2 của J4. Đồng hồ kêu liên tục là chập, dừng lại. ${cho("J4")}</li>
<li>Cắm riêng adapter vào ổ điện, đo đầu ra: phải từ 11,4 đến 12,6 V và không có dấu trừ. Rút adapter ra.</li>
<li>Bắt jack vào cạnh dưới hộp. Nối dây đỏ của jack với một đầu vỏ cầu chì bằng cút nối, bấm cos vào đầu kia rồi vặn vào chân 1 của phích J4. Dây đen cũng bấm cos, vặn vào chân 2.</li>
<li>Để phích J4 còn rời khỏi board, cắm adapter rồi đo: que đỏ chân 1, que đen chân 2 phải ra khoảng +12 V, không có dấu trừ. Đừng chỉ tin màu dây. Rút adapter ra. Giật nhẹ từng dây để chắc là không tuột. ${cho("J4", "Chỉ J4")}</li>
<li>Cắm phích J4 vào board, cắm adapter vào jack ở cạnh dưới hộp, sau cùng mới cắm vào ổ điện. Chờ 10 giây, không có mùi khét hay chỗ nóng.</li>
<li>Đo tai kim loại của U3 so với GND: 3,2 đến 3,4 V. ${cho("U3")}</li>
<li>Đo tụ C4: 4,9 đến 5,1 V. Đo tụ C12: 2,7 đến 2,9 V. ${cho("C4", "Chỉ C4")} ${cho("C12", "Chỉ C12")}</li>
<li>Rút adapter, chờ 10 giây. Cắm kit đúng chiều rồi cấp điện lại, sau đó tới màn, cuối cùng là camera. Mỗi lần gắn thêm đều phải rút điện trước.</li>
<li>Cần nạp chương trình: cấp 12 V trước, rồi cắm USB vào cổng ghi UART hoặc COM. Hộp không có lỗ USB nên phải mở nắp. Lúc cất thì rút USB trước.</li></ol>
<p class="luu"><b>Rút điện ngay</b> khi có khói, mùi khét, linh kiện nóng không chạm được, hoặc số đo lệch khỏi khoảng trên.</p>
<h2>Phía điện 220 V</h2><ul class="viec"><li>Dùng adapter có nhãn hãng và ký hiệu cách điện kép (hai ô vuông lồng nhau). Không mở vỏ adapter.</li><li>Phần 220 V nằm hẳn ngoài hộp. Trong hộp chỉ có 12 V.</li><li>Rút khỏi ổ điện trước khi vặn dây hay đụng vào board. Tay và mặt bàn phải khô, không có vụn kim loại.</li></ul>
<p class="phu">Kết quả tính từ sơ đồ mạch và datasheet, chưa phải số đo. Các khoảng đo rộng hơn sai số datasheet một chút để trừ sai số đồng hồ.</p>`);

export function taoDien({ TM, D, veDay, S, V, MAT, KZ, khoi, chat, nhom, KIM, DEN, giam, to, tamLk, $, luoi }) {
  const g = nhom("dien"), st = { cam: false, v: 12, ac: false, a: 2, day: "dung", cauChi: true, usb: false, chap: "", tai: "duTinh" }, x4 = S.CABLE[0], yP = 89.2;
  // t: giây kể từ lúc bấm Cắm điện. Phích vào jack, adapter vào ổ điện, điện tới J4, điện khắp board. Rút thì chạy ngược từ T_O.
  const T_JACK = 0.9, T_O = 1.7, T_TOI = 3.4, T_HET = 5, T_MAN = 4.2, T_XONG = 6.4, em = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }; let t = 0, buocCu = -1, nhip = 0, khiToi = null, khiXong = null, coCT = true, tMan = -1, thuCu = false;
  // ---- Hình: phích J4, cầu chì, phích adapter cắm vào jack ở đáy hộp, adapter ----
  const TRANGCOS = chat(0xf4f4f0, 0.45), NHUA = chat(0x24272b, 0.6), DO_ = chat(0xc22f22, 0.55), DEN_ = chat(0x15171a, 0.6), cham = new THREE.SphereGeometry(1.8, 14, 10);
  khoi(g, x4 - 7.8, yP, MAT + 1.2, x4 + 7.8, yP + 11, MAT + 10, chat(0x3f9a5a, 0.55));
  const [JX, JZ] = S.JACK, AX = 62, AY = 212, FX = S.FUSE_X, FZ = S.FUSE_Z, [F0, F1] = [S.FUSE_Y[0] + 5, S.FUSE_Y[1] - 5];
  const bo = (cha, x0, y0, z0, x1, y1, z1, rr, m) => { const h = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 4, rr), m); h.position.set((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2); cha.add(h); return h; };
  // Ổ điện đứng yên, adapter (ad) trượt vào; mặt ổ điện nằm ở x = AX + 24
  const SU = chat(0xf1f2ee, 0.45), ad = nhom("", g), OX = AX + 24;
  bo(g, OX, AY - 38, -10, OX + 20, AY + 18, 26, 4, SU); for (const y of [AY - 5, AY + 5]) khoi(g, OX - 0.15, y - 3, 3.5, OX + 0.5, y + 3, 9, DEN);
  bo(ad, AX - 24, AY - 16, -6, AX + 24, AY + 16, 20, 4, NHUA); for (const y of [AY - 5, AY + 5]) khoi(ad, OX, y - 2.2, 5.2, OX + 14, y + 2.2, 7.2, KIM);
  const DENAD = chat(0x33403a, 0.4), cv = document.createElement("canvas"); cv.width = 512; cv.height = 320; const nhanAd = new THREE.CanvasTexture(cv); nhanAd.colorSpace = THREE.SRGBColorSpace; nhanAd.anisotropy = 8;
  { const h = new THREE.Mesh(new THREE.PlaneGeometry(35, 21.9), new THREE.MeshStandardMaterial({ map: nhanAd, roughness: 0.8 })); h.position.set(AX + 2, -AY, 20.1); ad.add(h); const d = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10), DENAD); d.position.set(AX - 19.5, 10 - AY, 20); ad.add(d); }
  function veNhanAd() {   // nhãn adapter đổi theo ô chọn
    const c = cv.getContext("2d"), f = (co, dam, chu, y) => { c.font = `${dam} ${co}px system-ui, sans-serif`; c.fillText(chu, 28, y); };
    c.fillStyle = "#e4e6e0"; c.fillRect(0, 0, 512, 320); c.fillStyle = "#1d2420"; f(34, 400, "Vào 100-240 V ~ 50/60 Hz", 58); f(34, 400, "Ra", 118);
    f(100, 700, `${st.v} V ${String(st.a).replace(".", ",")} A`, 216); f(38, 600, st.ac ? "Xoay chiều (AC)" : "Một chiều (DC)", 282);
    c.strokeStyle = "#1d2420"; c.lineWidth = 5; c.strokeRect(424, 246, 48, 48); c.strokeRect(436, 258, 24, 24); nhanAd.needsUpdate = true;
  }
  const HOP = chat(0xe8730c, 0.5), cong = (ps) => new THREE.CatmullRomCurve3(ps.map(([a, b, z]) => V([a, -b, z])), false, "centripetal");
  const ong = (c, r, m, cha = g) => { const h = new THREE.Mesh(new THREE.TubeGeometry(c, 90, r, 12), m); cha.add(h); return h; };
  const truY = (cha, y0, y1, d, m, x = JX, z = JZ) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, y1 - y0, 32), m); h.position.set(x, -(y0 + y1) / 2, z); cha.add(h); };
  // Vỏ cầu chì trong, thấy ống thuỷ tinh và sợi chì bên trong; đứt thì sợi hở giữa và ống ám đen
  const cau = nhom("", g), FM = (F0 + F1) / 2, trong = (m, o) => Object.assign(chat(m, 0.15), { transparent: true, opacity: o, depthWrite: false }), KINHC = trong(0xdfeef2, 0.35);
  truY(cau, F0, F1, 12.6, trong(0xe3c66a, 0.28), FX, FZ); for (const [y0, y1] of [[F0, F0 + 8], [F1 - 8, F1]]) truY(cau, y0, y1, 13, DEN, FX, FZ);
  truY(cau, FM - 10, FM + 10, 5, KINHC, FX, FZ); for (const k of [-1, 1]) truY(cau, FM + k * 7.5 - 2.5, FM + k * 7.5 + 2.5, 5.4, KIM, FX, FZ);
  const soiLanh = nhom("", cau), soiDut = nhom("", cau), SOI = chat(0x8a4b12, 0.4); truY(soiLanh, FM - 5, FM + 5, 0.9, SOI, FX, FZ); truY(soiDut, FM - 5, FM - 2.6, 0.9, SOI, FX, FZ); truY(soiDut, FM + 2.6, FM + 5, 0.9, SOI, FX, FZ);
  // chan: số chân J4 -> x, lấy từ pad thật trên board
  // Đồ cố định dây: dây rút, ống co nhiệt gom bó, nhãn. Đầu cos vẽ theo chân đang vặn, trong day()
  for (const m of D.buoc) luoi(g, m, chat(0xf2f2ec, 0.5)); luoi(g, D.co, chat(0x101113, 0.7));
  nhanDay(g, "12V+", 23.4, 86, 22.6); nhanDay(g, "GND", 21.2, 123.6, 21.2);
  let dayHinh = null, ngoaiHinh = null, luongTrong = [], luongNgoai = [], luongVe = [], tDay = -1;
  // Vệt sáng chạy dọc dây: ống bọc ngoài dây, hoạ tiết trôi theo chiều dòng điện
  const vet = document.createElement("canvas"); vet.width = 64; vet.height = 1; { const c = vet.getContext("2d"), m = c.createLinearGradient(0, 0, 64, 0); m.addColorStop(0, "#fff0"); m.addColorStop(0.25, "#fff0"); m.addColorStop(0.9, "#fff"); m.addColorStop(1, "#fff0"); c.fillStyle = m; c.fillRect(0, 0, 64, 1); }
  function luong(c, rr, cha, ve = false) {
    const dai = c.getLength(), t = new THREE.CanvasTexture(vet); t.wrapS = THREE.RepeatWrapping; t.repeat.x = (ve ? -1 : 1) * Math.max(1, dai / 16);
    const h = ong(c, rr * 1.18, new THREE.MeshBasicMaterial({ map: t, color: ve ? 0xe6ecee : 0xffd23f, transparent: true, depthWrite: false }), cha); h.raycast = () => {}; h.renderOrder = 5; h.userData.vet = 1; return { h, t, dai };
  }
  const bong = (n) => n.traverse((o) => { if (o.isMesh && !o.userData.vet) o.castShadow = o.receiveShadow = true; }), bo2 = (n) => { n?.traverse((o) => { o.geometry?.dispose(); if (o.userData.vet) { o.material.map.dispose(); o.material.dispose(); } }); n?.removeFromParent(); };
  function dayNgoai() {   // phích, dây adapter: dựng lại mỗi khi phích hoặc adapter di chuyển
    if (tDay === (tDay = Math.min(t, T_O))) return; bo2(ngoaiHinh); ngoaiHinh = nhom("", g);
    const y = S.L + 4.1 + 16 * (1 - em(t / T_JACK)), dx = -20 * (1 - em((t - T_JACK) / (T_O - T_JACK))); ad.position.x = dx;
    truY(ngoaiHinh, y - 9.5, y, 5.5, KIM); truY(ngoaiHinh, y, y + 22, 10, NHUA); truY(ngoaiHinh, y + 22, y + 29, 6, NHUA);
    const c = cong([[AX - 23 + dx, AY, 7], [AX - 36 + dx, AY + 1, 8], [JX + 1, AY - 5, 14], [JX, y + 38, JZ], [JX, y + 26, JZ]]);
    ong(c, 1.8, NHUA, ngoaiHinh); luongNgoai = [luong(c, 1.8, ngoaiHinh)]; bong(ngoaiHinh);
  }
  function day(chan) {
    bo2(dayHinh);
    dayHinh = nhom("", g);
    const [a, b] = { dung: [1, 2], nguoc: [2, 1], nham: [3, 2] }[st.day].map((so) => chan[so]), JT = S.L - 13;
    // Đường dây lấy từ enclosure.py, nơi đã kiểm khoảng cách tới công tắc tamper
    const [vao, giua, ra, ve] = Object.values(S.POWER), toiChan = (ps, x) => cong(ps.map((p, i) => (i < ps.length - 2 ? p : [x, p[1], p[2]])));
    const dD = cong(vao), dC = cong(giua), dT = toiChan(ra, a), am1 = toiChan(ve, b), noi = new THREE.LineCurve3(V([FX, -F1, FZ]), V([FX, -F0, FZ]));
    ong(dD, 0.9, DO_, dayHinh); ong(dC, 0.9, DO_, dayHinh);
    truY(dayHinh, S.L - 15, S.L - 8.2, 3, DO_, JX - 2.7); truY(dayHinh, S.L - 15, S.L - 8.2, 3, DEN_, JX + 2.7);   // jack mua loại có sẵn dây, chân đã bọc
    { const [x, y, z] = S.SPLICE, [dx, dy, dz] = S.SPLICE_BOX; khoi(dayHinh, x, y - dy / 2, z - dz / 2, x + dx, y + dy / 2, z + dz / 2 - 1.6, chat(0xd5d9da, 0.3)); for (const k of [-3.2, 3.2]) khoi(dayHinh, x + 5, y + k - 2.7, z + dz / 2 - 1.6, x + dx - 0.5, y + k + 2.7, z + dz / 2, HOP); }
    for (const x of [a, b]) truY(dayHinh, S.COS[0], S.COS[1], S.COS[2], TRANGCOS, x, S.POWER["âm tới J4"].at(-1)[2]);
    ong(dT, 0.9, DO_, dayHinh); if (!st.cauChi) ong(noi, 0.9, DO_, dayHinh); ong(am1, 0.9, DEN_, dayHinh);
    luongTrong = [dD, dC, ...(st.cauChi ? [] : [noi]), dT].map((c) => luong(c, 0.9, dayHinh)); luongVe = [luong(am1, 0.9, dayHinh, true)]; bong(dayHinh);
  }
  // Nạp chương trình: hộp không có lỗ USB nên cáp đi ra phía trước, chỉ cắm được khi mở nắp
  const usb = nhom("", g); { const x = 36.5; khoi(usb, x - 5, 65.5, KZ[1] - 1.5, x + 5, 83.5, KZ[1] + 5, NHUA); ong(cong([[x, 82.5, KZ[1] + 1.8], [x - 1, 94, KZ[1] + 6], [x - 6, 112, 50], [x - 20, 158, 62], [x - 48, 172, 20], [x - 84, 176, 6]]), 1.8, NHUA, usb); }
  // Khói ở linh kiện hỏng, chớp khi cầu chì đứt
  const mo = document.createElement("canvas"); mo.width = mo.height = 64; { const c = mo.getContext("2d"), m = c.createRadialGradient(32, 32, 0, 32, 32, 32); m.addColorStop(0, "#fff"); m.addColorStop(0.45, "#fffb"); m.addColorStop(1, "#fff0"); c.fillStyle = m; c.fillRect(0, 0, 64, 64); }
  const moT = new THREE.CanvasTexture(mo), hinhMo = (color) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: moT, color, transparent: true, depthTest: false })); h.renderOrder = 30; h.visible = false; g.add(h); return h; };
  const khoi2 = Array.from({ length: 14 }, () => hinhMo(0xe4e7e6)), chop = hinhMo(0xffe08a); chop.position.set(FX, -FM, FZ + 6);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  // ---- Dòng điện chạy trên đường đồng thật: D.duong[tải] = [[x, y, lớp, điện áp], ...] từ J4 tới tải ----
  const gd = nhom("", g), CHAM = 1.1, phang = (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false });
  const mau = Object.fromEntries(Object.entries(MAU).map(([v, [m]]) => [v, [phang(m, 0.95), phang(m, 0.5)]])), mCham = phang("#ffffff", 1), mVien = phang("#1d2420", 1);
  const tuyen = Object.entries(D.duong).map(([tai, p]) => { let s = 0; return { tai, p, s: p.map((q, i) => (s += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)) }; });
  let chay = [], khoa = "";
  function veDong() {
    const co = kq.ap.V5 === 5, moi = co ? st.tai + st.v : ""; if (moi === khoa) return; khoa = moi;
    for (const o of [...gd.children]) { if (o.geometry !== cham) o.geometry.dispose(); o.dispose?.(); o.removeFromParent(); } chay = []; if (!co) return;
    const I = dongChang(st.tai, st.v), ti = I.vao / I.v5, doan = new Map();
    for (const { tai, p } of tuyen) for (let i = 1; i < p.length; i++) {   // cộng dòng các tải đi chung một đoạn
      const [a, b] = [p[i - 1], p[i]], l = a[2] && b[2] ? 1 : 0, k = [a, b].map((q) => q.slice(0, 2).join()).sort().join() + l + b[3];
      if (a[0] === b[0] && a[1] === b[1]) continue; const d = doan.get(k) ?? { l, a, b, v: b[3], i: 0 }; d.i += I[tai] * (b[3] === "12" ? ti : 1); doan.set(k, d);
    }
    for (const v in mau) for (const l of [1, 0]) { const ds = [...doan.values()].filter((d) => d.v === v && d.l === l).map(({ a, b, i }) => [0, a[0], a[1], b[0], b[1], 0.6 + 1.7 * i]); if (ds.length) { const h = veDay(gd, ds, mau[v][l], 0.05); h.renderOrder = 20 - l; h.userData.v = v; } }
    for (const t of tuyen) { const dai = t.s[t.s.length - 1], n = Math.max(2, Math.round(I[t.tai] * dai * 0.4)), [vien, h] = [mVien, mCham].map((m) => new THREE.InstancedMesh(cham, m, n));
      vien.renderOrder = 22; h.renderOrder = 23; vien.frustumCulled = h.frustumCulled = false; vien.raycast = h.raycast = () => {}; gd.add(vien, h); chay.push({ ...t, dai, n, ti, vien, h }); }
  }
  const mt = new THREE.Matrix4();
  function chayDong() {
    const tien = giam() ? 1 : (t - T_TOI) / (T_HET - T_TOI); for (const h of gd.children) if (h.userData.v) h.visible = tien > { 12: 0, 5: 0.25, 3.3: 0.5, 2.8: 0.75 }[h.userData.v];
    for (const { p, s, dai, n, ti, vien, h } of chay) for (let i = 0, k = 1; i < n; i++) {
      const x = ((i / n + pha * 40 / dai) % 1) * dai; if (x < s[k - 1]) k = 1; while (k < s.length - 1 && s[k] < x) k++;
      const [a, b] = [p[k - 1], p[k]], u = s[k] > s[k - 1] ? (x - s[k - 1]) / (s[k] - s[k - 1]) : 0, hien = x <= tien * dai && (b[3] !== "12" || (i * 0.618034) % 1 < ti);   // phía 12 V bớt chấm theo đúng tỉ lệ ampe
      for (const [o, r] of [[vien, CHAM * 0.36], [h, CHAM * 0.26]]) { mt.makeScale(hien ? r : 0, hien ? r : 0, hien ? r : 0).setPosition(a[0] + (b[0] - a[0]) * u, -(a[1] + (b[1] - a[1]) * u), MAT + 0.3); o.setMatrixAt(i, mt); o.instanceMatrix.needsUpdate = true; }
    }
  }
  // ---- Tamper: TM tính theo mạch chia áp, chỉ chạy khi có 3,3 V. Firmware đọc và báo động chưa viết. ----
  function veTamper(s) {
    const thu = TM.dangThu(), dongBo = thu || thuCu; thuCu = thu;   // thêm một lần sau khi chạy xong để bỏ tích
    if (dongBo) for (const [k, v] of [["ho", s.ho > 1], ["goc", s.goc > 1], ["cat6", s.cat6], ["cat7", s.cat7]]) $("#t-" + k).checked = v;
    const v = kq.ap.V33, [muc, ten, chu] = v === null ? ["canh", "Nguồn 3,3 V không ổn định", "Số đọc tamper không tin được."] : !v ? ["tat", "Chưa có điện, tamper không hoạt động", "Mất điện thì hộp này không tự báo động được. Bộ trong nhà phải báo khi mất liên lạc."]
      : [s.ket ? "bao" : "", ...TM.KET[s.ket]], so2 = `GPIO2: ${s.v.toFixed(2).replace(".", ",")} V. `, khoa = muc + ten + (v ? so2 : ""), o = $("#t-ket");
    if (!o || o.dataset.k === khoa) return; o.dataset.k = khoa; o.className = muc; o.firstChild.textContent = ten; o.lastChild.textContent = (v ? so2 : "") + chu;
  }
  const am2 = (i) => `${i.toFixed(2).replace(".", ",")} A`;
  const so = (v) => (v == null ? "không ổn định" : v ? `${v.toFixed(1).replace(".", ",").replace("-", "−")} V` : "0 V");
  let kq = tinh(st), pha = 0, chan = null, dangChi = null;
  const daToi = () => st.cam && t >= T_TOI, dut = () => daToi() && st.cauChi && st.day !== "nham" && (st.chap === "truoc" || kq.hong.includes("D4"));   // cầu chì đứt
  function ve() {
    kq = tinh({ ...st, cam: daToi() }); day(chan); dayNgoai(); veNhanAd(); cau.visible = st.cauChi; soiDut.visible = dut(); soiLanh.visible = !dut(); KINHC.color.set(dut() ? 0x1b1410 : 0xdfeef2); KINHC.opacity = dut() ? 0.6 : 0.35; buocCu = -1; usb.visible = st.usb;
    veDong(); chayDong();
    if (!$("#d-cam")) return;
    $("#ket").className = { tat: "tat", tot: "", canh: "canh", hong: "bao" }[kq.muc]; $("#ket b").textContent = kq.ten; $("#ket span").textContent = kq.chu;
    ghiBuoc(); $("#d-cam").textContent = st.cam ? "Rút điện" : "Cắm điện"; $("#khung").classList.toggle("bao", kq.muc === "hong");
    const I = kq.ap.V5 === 5 ? dongChang(st.tai, st.v) : null;
    for (const [k] of DO) { $("#d-" + k).textContent = so(kq.ap[k]); $("#i-" + k).textContent = I ? am2(I[AMPE[k]]) : kq.ap[k] === null ? "không rõ" : "0 A"; }
    if (!dangChi) to(kq.hong, true);
  }
  const BUOC = [[0, "Cắm đầu tròn của adapter vào jack ở cạnh dưới hộp."], [T_JACK, "Cắm adapter vào ổ điện."], [T_O, "Điện qua jack, cút nối và cầu chì, rồi tới J4."]];
  function ghiBuoc() {
    const i = st.cam && !daToi() ? BUOC.findLastIndex(([k]) => t >= k) : -1; if (i < 0 || i === buocCu || !$("#d-cam")) return; buocCu = i;
    $("#ket").className = "tat"; $("#ket b").textContent = `Đang cắm điện, bước ${i + 1}/3`; $("#ket span").textContent = BUOC[i][1];
  }
  function buoc(dt) {
    const truoc = daToi(), cu = t; pha += giam() ? 0 : dt * 0.35;
    t = giam() ? (st.cam ? T_XONG : 0) : st.cam ? Math.min(T_XONG, t + dt) : Math.max(0, Math.min(t, T_O) - dt * 1.3); dayNgoai(); ghiBuoc();
    if (!truoc && daToi()) { ve(); khiToi?.(); }
    if (cu < T_XONG && t >= T_XONG) khiXong?.();
    tMan = kq.ap.V33 === 3.3 && t >= T_MAN ? Math.max(0, tMan) + dt : -1;
    // Vệt sáng: trước khi tới J4 thì dài dần, sau đó chạy theo số ampe
    const I = kq.chay ? (kq.dong || 0.5) / 0.5 : !daToi() ? 1 : !st.cauChi && kq.hong.some((k) => k === "D4" || k === "J4") ? 3 : 0, thuLai = daToi() && kq.ap.J4 > 0 && kq.ap.V5 === 0;   // U7 ngắt rồi thử lại mỗi 540 ms
    const co = st.cam && t >= T_O && (I > 0 || thuLai), ds = [...luongNgoai, ...luongTrong], tong = ds.reduce((a, x) => a + x.dai, 0); let con = daToi() ? Infinity : (t - T_O) / (T_TOI - T_O) * tong; nhip = (nhip + dt) % 0.54;
    for (const { h, t: hoa, dai } of [...ds, ...luongVe]) {
      const ve2 = luongVe[0].h === h, k = Math.max(0, Math.min(1, con / dai)); h.visible = co && k > 0 && (!ve2 || daToi()); if (!ve2) con -= dai;
      h.geometry.setDrawRange(0, Math.round(90 * k) * 72); h.material.opacity = thuLai && !giam() ? Math.max(0, 1 - nhip / 0.3) : 1; if (!giam()) hoa.offset.x = (hoa.offset.x - dt * 2.6 * Math.max(I, thuLai)) % 1;
    }
    const sang = st.cam && t >= T_O; DENAD.color.set(sang ? 0x35d07a : 0x33403a); DENAD.emissive.set(sang ? 0x18a050 : 0);
    const noDau = t - T_TOI; chop.visible = dut() && !giam() && noDau < 0.35; if (chop.visible) { chop.scale.setScalar(14 + noDau * 70); chop.material.opacity = 1 - noDau / 0.35; }
    const hong = daToi() ? kq.hong.map(tamLk) : [];
    khoi2.forEach((h, i) => { h.visible = hong.length > 0; if (!h.visible) return; const u = (i / khoi2.length + pha * 0.9) % 1, [x, y, z] = hong[i % hong.length]; h.position.set(x + Math.sin(i * 2.4 + u * 4) * 5 * u, y + u * 34, z + 2 + u * 16); h.scale.setScalar(8 + u * 18); h.material.opacity = 0.95 * Math.min(1, u * 6) * (1 - u); });
    if (chay.length && !giam()) chayDong();
  }
  $("#bang").addEventListener("change", (e) => {
    const t = e.target.id?.match(/^t-(ho|goc|cat6|cat7)$/)?.[1], co = e.target.checked;
    if (t) { thuCu = false; t === "ho" ? TM.toi("ho", co ? 25 : 0) : t === "goc" ? TM.toi("goc", co ? D.goc_mo : 0) : (TM.dung(), (TM.st[t] = co)); return; }
    if (e.target.id === "m-ct") { coCT = e.target.checked; return; }
    const k = e.target.id?.match(/^d-(v|a|day|cauChi|usb|chap|tai)$/)?.[1]; if (!k) return; dangChi = null;
    if (k === "v") { st.v = parseFloat(e.target.value); st.ac = e.target.value.endsWith("ac"); } else st[k] = e.target.type === "checkbox" ? e.target.checked : k === "a" ? +e.target.value : e.target.value;
    ve();
  });
  function veDau() { Object.assign(st, { cam: false, v: 12, ac: false, a: 2, day: "dung", cauChi: true, usb: false, chap: "", tai: "duTinh" }); dangChi = null; t = 0; tMan = -1; coCT = true; }
  $("#bang").addEventListener("click", (e) => {
    if (e.target.id === "d-thu") TM.chayThu();
    if (e.target.id === "d-cam") { st.cam = !st.cam; dangChi = null; ve(); }
    if (e.target.id === "d-dau") { veDau(); TM.hienHinh(true, false); $("#bang").innerHTML = HTML; ve(); }
    if (e.target.dataset.ref) { dangChi = e.target.dataset.ref; to([dangChi]); $("#khung").scrollIntoView({ block: "nearest" }); }
  });
  g.visible = false;
  return { g, bam: [ad, () => ngoaiHinh], khiToi: (f, x) => { khiToi = f; khiXong = x; },
    man: () => ({ tMan, yeu: kq.ap.V33 === null && kq.ap.J4 > 0, coCT }), html: HTML, ve, buoc, co: () => kq.ap.V5 === 5, coV33: () => kq.ap.V33 === 3.3, hong: () => kq.muc === "hong", veTamper, datChan: (c) => { chan = c; ve(); }, hienHinh: (co) => { g.visible = co; if (!co) veDau(); },
    nhan: (kieu) => { const gan = kieu === "gan", hep = innerWidth <= 820;
    if (kieu === "ct") return [["Công tắc sau (J6)", [S.J6_C[0] + 7, -S.J6_C[1], S.J6_PAD + 10], 1], ["Công tắc trước (J7)", [S.J7_C[0] - 3, -S.J7_C[1], S.J7_PAD - 4]]];   // nhìn gần thì ghi tải trên board, nhìn cả bộ thì ghi đường điện vào
    const I = kq.ap.V5 === 5 ? dongChang(st.tai, st.v) : null, cuoi = (t) => { const p = D.duong[t]; return p[p.length - 1]; }, o = (t) => [cuoi(t)[0], -cuoi(t)[1], MAT];
    return [...(I && gan ? [[`Kit ${am2(I.kit)}`, o("kit")], [`Màn ${am2(I.man)}`, [o("man")[0], -92, MAT]], [`Camera ${am2(I.cam)}`, o("cam")], [`RS-485 ${am2(I.rs)}`, o("rs")]] : []), ...(gan && !I ? [["J6, công tắc sau", [54, -52, MAT + 6]], ["J7, công tắc trước", [54, -43, MAT + 6]]] : []), ...(gan ? [] : [["Jack DC, cạnh dưới hộp", [JX - 5, -(S.L + 2), JZ]]]), ...(gan ? [["J4", [x4 - 8, -(yP + 5), MAT + 10]]] : [...(hep ? [] : [["J4", [x4 + 8, -(yP + 5), MAT + 10], 1]]), ["Màn hình (minh hoạ)", [S.LCD_X0 + S.RA_X + 4, -(S.LCD_TOP + S.LCD_L + 6), 20], 1]]), ...(gan || hep ? [] : [["Cút nối dây", [S.SPLICE[0] + S.SPLICE_BOX[0], -S.SPLICE[1], S.SPLICE[2] + 4], 1]]), ...(st.cauChi && !gan ? [[dut() ? "Cầu chì đã đứt" : "Cầu chì 1 A", [FX - 4, -(F0 + 2), FZ + 5]]] : []), ...(st.usb ? [["USB", [30, -76, KZ[1] + 5]]] : [])].map(([t, p, phai]) => [t === "J4" && I ? `J4 ${am2(I.vao)}` : t, p, phai]); } };
}
