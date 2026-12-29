// Mặt màn hình ở chế độ "Cắm điện": hình MINH HOẠ, firmware chưa viết. Trạng thái lấy theo docs/specs (khuôn mặt, rồi PIN 6 số; bộ trong nhà quyết định mở cửa).
import * as THREE from "three";
const XANH = "#1f7a4d", DO = "#b3261e", NEN = "#101614", CHU = "#f1f4f0", PHU = "#a9b5ad";
const PHIM = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Xoá", "0", "Thoát"];
export function taoMan({ S, manV, V }) {
  const W = 480, H = 720, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d"), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = new THREE.Mesh(new THREE.PlaneGeometry(...S.LCD_VA), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); h.position.copy(V([S.CX, -(S.LCD_TOP + S.LCD_VA_TOP + S.LCD_VA[1] / 2), S.H - S.LCD_GAP + 0.12])); h.visible = false; manV.add(h);
  const st = { trang: "cho", so: 0, luc: 0, tuDong: false }; let khoa = "", nay = "tat";
  const chu = (s, y, co, m = CHU, dam = 500) => { c.fillStyle = m; c.font = `${dam} ${co}px system-ui, sans-serif`; c.textAlign = "center"; c.fillText(s, W / 2, y); };
  const VE = {
    tat() { c.fillStyle = "#0b0d0f"; c.fillRect(0, 0, W, H); },
    trong() { c.fillStyle = "#c9d2d6"; c.fillRect(0, 0, W, H); },
    khoiDong(p) { chu("Đang khởi động", 340, 40, CHU, 600); c.fillStyle = "#2b3530"; c.fillRect(90, 390, 300, 12); c.fillStyle = "#46b37c"; c.fillRect(90, 390, 300 * p / 20, 12); },
    cho(p) {
      chu("Nhìn vào camera", 84, 42, CHU, 650); c.strokeStyle = "#46b37c"; c.lineWidth = 8; c.lineCap = "round";
      for (const [x, y, a, b] of [[70, 140, 1, 1], [410, 140, -1, 1], [70, 560, 1, -1], [410, 560, -1, -1]]) { c.beginPath(); c.moveTo(x + a * 60, y); c.lineTo(x, y); c.lineTo(x, y + b * 60); c.stroke(); }
      c.strokeStyle = PHU; c.lineWidth = 5; c.beginPath(); c.ellipse(W / 2, 320, 88, 116, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(W / 2, 620, 175, Math.PI * 1.22, Math.PI * 1.78); c.stroke();
      c.fillStyle = "#46b37c"; c.fillRect(90, 160 + p * 18, 300, 4); chu("Chạm để nhập PIN", 660, 30, PHU);
    },
    pin(n) {
      chu("Nhập PIN", 84, 42, CHU, 650);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W / 2 + (i - 2.5) * 52, 160, 14, 0, 7); c.lineWidth = 4; c.strokeStyle = PHU; c.fillStyle = "#46b37c"; i < n ? c.fill() : c.stroke(); }
      PHIM.forEach((s, i) => { const x = 24 + (i % 3) * 148, y = 230 + Math.floor(i / 3) * 118; c.fillStyle = "#24302a"; c.beginPath(); c.roundRect(x, y, 136, 106, 12); c.fill(); c.fillStyle = CHU; c.font = `600 ${s.length > 1 ? 32 : 48}px system-ui, sans-serif`; c.fillText(s, x + 68, y + 53 + (s.length > 1 ? 11 : 17)); });
    },
    gui() { chu("Đã gửi yêu cầu", 330, 44, CHU, 650); chu("Chờ bộ trong nhà", 390, 32, PHU); },
    bao() { c.fillStyle = DO; c.fillRect(0, 0, W, H); chu("Báo động", 320, 66, "#fff", 700); chu("Không mở được cửa từ ngoài", 390, 31, "#fff"); },
  };
  const TEN = { tat: "Màn chưa có điện.", trong: "Có điện nhưng chưa có chương trình: không hiện hình, có thể tối hoặc sáng trơn.", khoiDong: "Màn đang khởi động.", cho: "Màn chờ khuôn mặt. Bấm vào màn để nhập PIN.", pin: "Bấm số ngay trên màn. Đủ 6 số thì tự gửi.", gui: "Đã gửi PIN. Bộ trong nhà mới là nơi quyết định mở cửa.", bao: "Có cạy phá nên màn chuyển sang báo động.", yeu: "Điện quá thấp, màn chập chờn." };
  const sang = (trang) => { st.trang = trang; st.luc = 0; if (trang !== "pin") st.tuDong = false; if (trang === "pin") st.so = 0; };
  const them = () => { if (++st.so >= 6) sang("gui"); };
  return { h, chamDuoc: () => nay === "cho" || nay === "pin", thu: () => { sang("pin"); st.tuDong = true; },
    bam(uv) { if (nay === "cho") return sang("pin"); if (nay !== "pin") return; const x = uv.x * W, y = (1 - uv.y) * H, i = Math.floor((x - 24) / 148) + 3 * Math.floor((y - 230) / 118); if (x < 24 || y < 230 || !PHIM[i]) return; if (i === 9) st.so = Math.max(0, st.so - 1); else if (i === 11) sang("cho"); else them(); },
    /** tMan: giây từ lúc màn có 3,3 V, âm là chưa có; yeu: điện hụt; coCT: có chương trình; bao: tamper báo động */
    buoc(dt, { tMan, yeu, coCT, bao }, giam) {
      st.luc += dt; if (tMan < 0) sang("cho");
      if (st.trang === "gui" && st.luc > 3) sang("cho"); if (st.trang === "pin" && st.tuDong && st.luc > 0.35) { st.luc = 0; them(); }
      nay = yeu ? "yeu" : tMan < 0 ? "tat" : !coCT ? "trong" : tMan < 1.4 && !giam ? "khoiDong" : bao ? "bao" : st.trang;
      const p = nay === "khoiDong" ? Math.floor(tMan / 1.4 * 20) : nay === "cho" ? (giam ? 10 : Math.round(10 + 10 * Math.sin(st.luc * 1.6))) : nay === "pin" ? st.so : 0;
      h.material.color.setScalar(yeu && !giam ? 0.45 + 0.2 * Math.sin(st.luc * 7) : 1);
      const k = nay + p; if (k !== khoa) { khoa = k; c.fillStyle = NEN; c.fillRect(0, 0, W, H); VE[yeu ? "trong" : nay](p); t.needsUpdate = true; }
      return TEN[nay];
    } };
}
