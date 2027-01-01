// Chụp lại ảnh tĩnh của tab "Giới thiệu" từ chính mô hình 3D của trang. Chạy sau build.sh:
//   node capture_images.cjs <thư mục ra> [đường dẫn playwright-core]
// Xem ảnh trong <thư mục ra> rồi mới chép vào images/, sau đó chạy lại build.sh.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const [RA, PW = path.join(process.env.HOME, "IoT/tools/kit-console/node_modules/playwright-core")] = process.argv.slice(2);
if (!RA) { console.error("Cần: node capture_images.cjs <thư mục ra>"); process.exit(2); }
const { chromium } = require(path.resolve(PW)), O = path.resolve(RA); fs.mkdirSync(path.join(O, "png"), { recursive: true });
const CSS = "#khung{position:fixed!important;inset:0!important;margin:0!important;border-radius:0!important}#khung::after{display:none!important}body *{visibility:hidden!important}#c{visibility:visible!important}#nut{display:none!important}html,body,#mo-hinh,#khung{background:transparent!important}";
// Hiện đúng các phần đã lắp; tường và cửa ẩn hết
const BUOC = [["ngoai.vo"], ["ngoai.mach"], ["ngoai.day"], ["ngoai.tamper"], ["ngoai.kit", "ngoai.cap"], ["ngoai.man"], ["ngoai.cam"], []];
(async () => {
  const br = await chromium.launch({ args: ["--use-angle=metal", "--ignore-gpu-blocklist"] }), loi = [];
  const mo = async (w, h) => { const p = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: "reduce" })).newPage(); p.on("pageerror", (e) => loi.push(e.message)); await p.addInitScript(() => { window.THU = 1; });
    await p.goto("file://" + path.join(__dirname, "../index.html") + "#mo-hinh"); await p.waitForSelector("html[data-xong]", { state: "attached", timeout: 60000 }); await p.addStyleTag({ content: CSS }); await p.waitForTimeout(700); return p; };
  /** kieu: cách xem; nhin: chỗ đặt máy; phan: danh sách phần được hiện, null là giữ nguyên. */
  const chup = async (p, ten, { kieu, s = {}, nhin, phan = null, nap = true, man = "cho", truoc, tuong = false }) => {
    await p.evaluate(({ kieu, man }) => { X.di(kieu); X.hinh().HN.MH.dat(man); }, { kieu, man }); if (truoc) await p.evaluate(truoc); await p.waitForTimeout(250);
    await p.evaluate(({ kieu, s, nhin, phan, nap, tuong }) => {
      const { HN, N } = X.hinh(); Object.assign(X.s, s); if (nhin) X.bay(nhin, 0); HN.MH.buoc(0.1, true); X.veNgay();
      if (!tuong) for (const c of N.goc.children) c.visible = c === HN.goc; if (kieu !== "n-dien") HN.kit.visible = HN.pcb.visible = true;
      if (phan) { HN.goc.traverse((o) => { if (o.userData.phan) o.visible = o.userData.phan === "ngoai" || phan.includes(o.userData.phan); }); HN.nap.visible = nap; if (phan.includes("ngoai.day")) HN.pcb.visible = true; }
      if (tuong) X.canh.traverse((o) => { if (o.isInstancedMesh) o.visible = false; });
      X.gl.shadowMap.needsUpdate = true; X.gl.render(X.canh, X.may);
    }, { kieu, s, nhin, phan, nap, tuong });
    const url = await p.evaluate(() => { X.gl.render(X.canh, X.may); return document.querySelector("#c").toDataURL("image/png"); }); fs.writeFileSync(path.join(O, "png", ten + ".png"), Buffer.from(url.split(",")[1], "base64"));
  };
  const YC = 1486, lap = async () => { const p = await mo(540, 810), nhin = { goc: [-0.34, 0.12], tam: [28, YC + 20, 96], rong: 92, cao: 138 };
    for (let i = 0; i < 8; i++) await chup(p, "l-" + i, { kieu: i < 7 ? "n-mo" : "n-dong", s: { mo: i < 7 ? 1 : 0, tach: 0 }, nhin, phan: BUOC.slice(0, i + 1).flat(), nap: i > 4, man: i < 7 ? "tat" : "cho" }); await p.context().close(); };
  const lon = async () => { const p = await mo(1000, 800);
    await chup(p, "v-hero", { kieu: "n-dong", nhin: { goc: [0.5, 0.12], tam: [0, YC, 80], rong: 60, cao: 104 } });
    await chup(p, "v-tach", { kieu: "n-tach", s: { tach: 1 }, nhin: { goc: [-0.7, 0.2], tam: [0, YC, 205], rong: 205, cao: 130 } });
    await chup(p, "v-tamper", { kieu: "n-tamper", nhin: { goc: [-0.95, 0.06], tam: [0, YC, 80], rong: 70, cao: 104 } }); await p.context().close(); };
  const tuong = async () => { const p = await mo(1152, 620); await chup(p, "v-tuong", { kieu: "xuyen", s: { xuyen: 0 }, tuong: true, nhin: { goc: [-1.3, 0.1], tam: [14, YC - 8, 0], rong: 150, cao: 100 } }); await p.context().close(); };
  const dien = async () => { const p = await mo(900, 1000);
    for (const [ten, v] of Object.entries({ "v-gan": {}, "s-dung": {}, "s-nguoc": { day: "nguoc" }, "s-nham": { day: "nham", v: "19" }, "s-chapsau": { chap: "sau" }, "s-v19": { v: "19" }, "s-ac": { v: "12ac" } }))
      await chup(p, ten, { kieu: "n-dien", truoc: `(() => { for (const [k, x] of Object.entries(${JSON.stringify(v)})) { const e = document.getElementById("d-" + k); e.value = x; if (e.value !== x) throw new Error("Không có lựa chọn " + x); e.dispatchEvent(new Event("change", { bubbles: true })); } document.querySelector("#d-cam").click(); })()` }); await p.context().close(); };
  try { await Promise.all([lap(), lon(), tuong(), dien()]); } finally { await br.close(); }
  if (loi.length) throw new Error("Trang báo lỗi: " + loi.join("; "));
  execFileSync("uv", ["run", "--no-project", "--with", "pillow", "python", "-c", `
import glob, os
from PIL import Image
for p in sorted(glob.glob("png/*.png")):
    n = os.path.basename(p)[:-4]; im = Image.open(p).convert("RGBA")
    if n[0] != "l":
        b = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox(); im = im.crop((max(0, b[0] - 12), max(0, b[1] - 12), min(im.width, b[2] + 12), min(im.height, b[3] + 12)))
    else: im = im.resize((810, 1215)).crop((0, 0, 810, 1214)); b = Image.new("RGBA", im.size, (233, 235, 232, 255)); b.alpha_composite(im); im = b.convert("RGB")
    im.save(n + ".webp", quality=86, method=6)
print(len(glob.glob("*.webp")), "ảnh")`], { cwd: O, stdio: "inherit" });
})().catch((e) => { console.error(e); process.exit(1); });
