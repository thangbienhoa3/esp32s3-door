// Ghép ảnh hai mặt board từ các lớp SVG và file khoan do KiCad xuất, theo màu của ảnh 3D KiCad.
// Chạy: node render_board.cjs <thư mục lớp> <file .drl> <thư mục ra>. Cần playwright-core.
const fs = require("fs"), os = require("os"), path = require("path");
const pw = [process.env.PLAYWRIGHT_CORE, "playwright-core", ...fs.readdirSync(path.join(os.homedir(), ".npm/_npx")).map((d) => path.join(os.homedir(), ".npm/_npx", d, "node_modules/playwright-core"))]
  .filter(Boolean).find((p) => { try { require.resolve(p); return true; } catch { return false; } });
const { chromium } = require(pw), [lop, khoan, ra] = process.argv.slice(2);
const MAU = { FCu: "#C83434", BCu: "#4D7FC4", FMask: "#D864FF", BMask: "#02FFEE", FSilk: "#F2EDA1", BSilk: "#E8B2A7" };
const doc = (t, giu) => fs.readFileSync(path.join(lop, t, "Door_face_terminal.svg"), "utf8")   // lớp thành trắng trên nền đen
  .replace(/#C872AB/g, "none").replace(/#FFFFFF/g, giu === "lo" ? "#FFFFFE" : "#000000").replaceAll(MAU[t], giu === "lo" ? "#000000" : "#FFFFFF");
const lo = []; let cung = {}, d = 0;
for (const l of fs.readFileSync(khoan, "utf8").split("\n")) { let m; if ((m = l.match(/^T(\d+)C([\d.]+)/))) cung[m[1]] = +m[2]; else if ((m = l.match(/^T(\d+)$/))) d = cung[m[1]]; else if ((m = l.match(/^X([\d.-]+)Y([\d.-]+)/))) lo.push([+m[1], -m[2], d]); }
(async () => {
  const br = await chromium.launch(), p = await br.newPage();
  for (const f of ["F", "B"]) {
    const url = await p.evaluate(async ({ s, lo }) => {
      const K = 32, X = 119, Y = 65, W = 60 * K, H = 80 * K;
      const ve = async (svg) => {
        const i = new Image(); i.src = URL.createObjectURL(new Blob([svg.replace(/width="[\d.]+mm" height="[\d.]+mm" viewBox="[^"]+"/, `width="${W}" height="${H}" viewBox="${X} ${Y} 60 80"`)], { type: "image/svg+xml" })); await i.decode();
        const c = new OffscreenCanvas(W, H).getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.drawImage(i, 0, 0); return c.getImageData(0, 0, W, H).data;
      };
      const [cu, mask, silk] = await Promise.all(s.map(ve));
      const c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), o = g.createImageData(W, H);
      const TRONG = [22, 62, 42], DONG = [46, 96, 58], VANG = [214, 178, 44], NEN = [92, 92, 60], TRANG = [245, 245, 240];
      for (let i = 0; i < o.data.length; i += 4) { const a = cu[i] / 255, m = mask[i] / 255, k = silk[i] / 255 * (1 - m);
        for (let j = 0; j < 3; j++) { const phu = TRONG[j] + (DONG[j] - TRONG[j]) * a, ho = NEN[j] + (VANG[j] - NEN[j]) * a, v = phu + (ho - phu) * m; o.data[i + j] = v + (TRANG[j] - v) * k; } o.data[i + 3] = 255; }
      g.putImageData(o, 0, 0);
      const cham = (x, y, d) => { g.beginPath(); g.arc((x - X) * K, (y - Y) * K, d / 2 * K, 0, 7); g.fill(); };
      g.fillStyle = "#101510"; for (const [x, y, d] of lo) if (d < 0.5) cham(x, y, d);
      g.globalCompositeOperation = "destination-out"; for (const [x, y, d] of lo) if (d >= 0.5) cham(x, y, d);
      g.globalCompositeOperation = "destination-in"; g.beginPath(); g.roundRect(0, 0, W, H, K); g.fill();
      return c.toDataURL("image/webp", 0.93);
    }, { s: ["Cu", "Mask", "Silk"].map((x) => doc(f + x)), lo });
    fs.writeFileSync(path.join(ra, `mat${f}.webp`), Buffer.from(url.split(",")[1], "base64"));
  }
  await br.close();
})();
