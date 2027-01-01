// Mặt màn hình: hình MINH HOẠ, firmware chưa viết. Trạng thái theo docs/specs (khuôn mặt, rồi PIN 6 số; bộ trong nhà quyết định mở cửa).
import * as THREE from "three";
const DO = "#b3261e", NEN = "#101614", CHU = "#f1f4f0", PHU = "#a9b5ad", XANH = "#46b37c";
const PHIM = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Xoá", "0", "Thoát"];
export function createScreen({ rong, cao }) {
  const W = 480, H = 720, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d"), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = new THREE.Mesh(new THREE.PlaneGeometry(rong, cao), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); h.userData.man = 1;
  const st = { trang: "cho", so: 0, luc: 0, tuDong: false }; let khoa = "", khiGui = null;
  const chu = (s, y, co, m = CHU, dam = 500) => { c.fillStyle = m; c.font = `${dam} ${co}px Inter, system-ui, sans-serif`; c.textAlign = "center"; c.fillText(s, W / 2, y); };
  const mat = (m, day) => { c.strokeStyle = m; c.lineWidth = day; c.beginPath(); c.ellipse(W / 2, 320, 88, 116, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(W / 2, 620, 175, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); };
  const VE = {
    tat() { c.fillStyle = "#0b0d0f"; c.fillRect(0, 0, W, H); },
    cho(p) {
      chu("Nhìn vào camera", 84, 42, CHU, 650); c.strokeStyle = XANH; c.lineWidth = 8; c.lineCap = "round";
      for (const [x, y, a, b] of [[70, 140, 1, 1], [410, 140, -1, 1], [70, 560, 1, -1], [410, 560, -1, -1]]) { c.beginPath(); c.moveTo(x + a * 60, y); c.lineTo(x, y); c.lineTo(x, y + b * 60); c.stroke(); }
      mat(PHU, 5); c.fillStyle = XANH; c.fillRect(90, 160 + p * 18, 300, 4); chu("Chạm để nhập PIN", 660, 30, PHU);
    },
    nhan() { mat(XANH, 9); chu("Đã nhận ra khuôn mặt", 84, 38, CHU, 650); chu("Nhập PIN để mở cửa", 660, 32, PHU); },
    pin(n) {
      chu("Nhập PIN", 84, 42, CHU, 650);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W / 2 + (i - 2.5) * 52, 160, 14, 0, 7); c.lineWidth = 4; c.strokeStyle = PHU; c.fillStyle = XANH; i < n ? c.fill() : c.stroke(); }
      PHIM.forEach((s, i) => { const x = 24 + (i % 3) * 148, y = 230 + Math.floor(i / 3) * 118; c.fillStyle = "#24302a"; c.beginPath(); c.roundRect(x, y, 136, 106, 12); c.fill(); c.fillStyle = CHU; c.font = `600 ${s.length > 1 ? 32 : 48}px Inter, system-ui, sans-serif`; c.fillText(s, x + 68, y + 53 + (s.length > 1 ? 11 : 17)); });
    },
    gui() { chu("Đã gửi yêu cầu", 330, 44, CHU, 650); chu("Chờ bộ trong nhà", 390, 32, PHU); },
    mo() { c.fillStyle = "#1f7a4d"; c.fillRect(0, 0, W, H); chu("Mời vào", 330, 66, "#fff", 700); chu("Cửa mở trong 3 giây", 400, 32, "#fff"); },
    pinDien() { chu("Đang chạy pin", 330, 46, CHU, 650); chu("Vẫn mở được cửa", 390, 32, PHU); },
    bao() { c.fillStyle = DO; c.fillRect(0, 0, W, H); chu("Báo động", 320, 66, "#fff", 700); chu("Không mở được cửa từ ngoài", 390, 31, "#fff"); },
  };
  const sang = (trang) => { if (st.trang === trang) return; st.trang = trang; st.luc = 0; st.so = 0; };
  const them = () => { if (++st.so >= 6) { sang("gui"); khiGui?.(); } };
  return { h, st, khiGui: (f) => (khiGui = f), dat: (trang, tuDong = false) => { sang(trang); st.tuDong = tuDong; },
    bam(uv) { if (st.trang === "cho" || st.trang === "nhan") return sang("pin"); if (st.trang !== "pin") return; const x = uv.x * W, y = (1 - uv.y) * H, i = Math.floor((x - 24) / 148) + 3 * Math.floor((y - 230) / 118); if (x < 24 || y < 230 || !PHIM[i]) return; st.tuDong = false; if (i === 9) st.so = Math.max(0, st.so - 1); else if (i === 11) sang("cho"); else them(); },
    /** Trả về true khi mặt màn vừa vẽ lại. tuDong: tự gõ PIN cho người xem. */
    buoc(dt, giam) {
      st.luc += dt; if (st.trang === "pin" && st.tuDong && st.so < 6 && st.luc > 0.3) { st.luc = 0; st.so++; }
      const p = st.trang === "cho" ? (giam ? 10 : Math.round(10 + 10 * Math.sin(st.luc * 1.6))) : st.trang === "pin" ? st.so : 0, k = st.trang + p; if (k === khoa) return false;
      khoa = k; c.fillStyle = NEN; c.fillRect(0, 0, W, H); VE[st.trang](p); t.needsUpdate = true; return true;
    } };
}
