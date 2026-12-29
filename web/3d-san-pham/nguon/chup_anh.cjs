// Chụp lại ảnh tĩnh của tab "Giới thiệu" vào anh/. Chạy sau dung.sh, khi vỏ hộp hoặc linh kiện đổi hình:
//   node chup_anh.cjs <thư mục tạm của dung.sh> <thư mục ra> [đường dẫn playwright-core]
// Xem ảnh trong <thư mục ra>/anh rồi mới chép vào anh/, sau đó chạy lại dung.sh.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const [T, RA, PW = path.join(process.env.HOME, "IoT/tools/kit-console/node_modules/playwright-core")] = process.argv.slice(2);
if (!T || !RA) { console.error("Cần: node chup_anh.cjs <thư mục tạm> <thư mục ra>"); process.exit(2); }
const { chromium } = require(path.resolve(PW)), N = __dirname, C = path.resolve(RA), O = path.join(C, "png");
for (const d of [O, path.join(C, "anh")]) fs.mkdirSync(d, { recursive: true });

// ---- Bản dựng riêng để chụp: thêm chỗ bám vào cảnh, trả máy nhìn về đúng khung của bộ ảnh ----
const doi = (s, a, b) => { if (s.split(a).length !== 2) throw new Error("Nguồn đã đổi, không thấy đúng một lần: " + a); return s.replace(a, () => b); };
for (const f of ["tamper.js", "manhinh.js", "dien_tinh.js", "banve.js", "ke.js"]) fs.copyFileSync(path.join(N, f), path.join(C, f));
for (const f of ["du-lieu.json", "ban-ve.json", "board.glb", "matB.webp", "matF.webp"]) fs.copyFileSync(path.join(T, f), path.join(C, f));
fs.rmSync(path.join(C, "node_modules"), { force: true }); fs.symlinkSync(path.resolve(T, "node_modules"), path.join(C, "node_modules"));
let s = fs.readFileSync(path.join(N, "trang.js"), "utf8");
for (const [a, b] of [
  ["alpha: true }", "alpha: true, preserveDrawingBuffer: true }"], ["Math.min(devicePixelRatio, 2)", "devicePixelRatio"],
  ['cam.visible = capCam.h.visible = !m &&', 'cam.visible = capCam.h.visible = tt === "dien" || !m &&'],
  ["TACH.man * tach - 22 * ra)", "TACH.man * tach - 22 * ra + (window.NH || 0))"],
  ["cam.position.z = TACH.cam * tach;", "cam.position.set(56 * ra, 16 * ra, TACH.cam * tach - 14 * ra + (window.NH || 0));"],
  ['kieu === "dien" ? 200 : 90', "90"], ['(kieu === "dien" ? 6000 : 2200)', "2200"],
  ["requestAnimationFrame(vong); if (", "requestAnimationFrame(vong); if (window.DUNG) return; if ("]]) s = doi(s, a, b);
s += `\nwindow.X = { gl, canh, may, goc, de, board, kit, nap, man, cam, capCam, capMan, TM, TD, ra: (v) => { ra = v; dat(); }, moKit: (o) => { mo2.forEach(([a, m]) => { if (o.includes(a)) a.material = m; }); } };\n`;
fs.writeFileSync(path.join(C, "trang.js"), s);
fs.writeFileSync(path.join(C, "dien.js"), doi(fs.readFileSync(path.join(N, "dien.js"), "utf8"), "  return { g, bam:", "  return { ad, ngoai: () => ngoaiHinh, usb, OX, g, bam:"));
execFileSync("npx", ["esbuild", "trang.js", "--bundle", "--format=iife", "--charset=utf8", "--loader:.glb=binary", "--loader:.webp=dataurl", "--alias:du-lieu=./du-lieu.json", "--alias:ban-ve=./ban-ve.json", "--alias:board=./board.glb", "--outfile=ma.js", "--log-level=warning"], { cwd: C, stdio: "inherit" });
fs.writeFileSync(path.join(C, "index.html"), fs.readFileSync(path.join(N, "trang.html"), "utf8").replace("/*MA*/", () => fs.readFileSync(path.join(C, "ma.js"), "utf8").replaceAll("</script", "<\\/script")));

// ---- Chụp ----
const KHUNG = "#khung{position:fixed!important;left:0;top:56px;width:1040px;height:844px;margin:0!important;border-radius:0!important;border:0!important}#khung::after{display:none!important}body *{visibility:hidden!important}#c{visibility:visible!important}";
const TRONG = "html,body,#mo-hinh,#khung,#c{background:transparent!important}", DUC = "html,body,#mo-hinh,#khung,#c{background:#e9ebe8!important}";
const NHO = { x: 276.25, y: 82.5, width: 506.25, height: 759.375 }, TO = { x: 0, y: 56, width: 1040, height: 844 };
(async () => {
  const br = await chromium.launch({ args: ["--use-angle=metal", "--ignore-gpu-blocklist"] }), loi = [];
  const mo = async (tile, che, nen = TRONG) => {
    const p = await (await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: tile })).newPage(); p.on("pageerror", (e) => loi.push(e.message));
    await p.goto("file://" + path.join(C, "index.html") + "#mo-hinh"); await p.waitForSelector("html[data-xong]", { state: "attached", timeout: 60000 });
    await p.addStyleTag({ content: KHUNG + nen }); await p.waitForTimeout(1000); await p.evaluate((t) => document.querySelector(`#nut [data-t="${t}"]`).click(), che); await p.waitForTimeout(3000); return p;
  };
  const luu = (p, ten, clip) => p.screenshot({ path: path.join(O, ten + ".png"), clip, omitBackground: true });
  const camDien = (p) => p.evaluate(() => document.querySelector("#d-cam").click());
  const nhinCa = async (p) => { await p.evaluate(() => { const b = document.querySelector("#d-gan"); if (b.textContent.includes("Nhìn cả")) b.click(); }); await p.waitForTimeout(2500); };
  const duc = (p) => p.evaluate(() => { const X = window.X, a = []; window.DUNG = 1; for (const g of [X.de, X.kit]) g.traverse((o) => o.isMesh && a.push(o)); X.moKit(a); X.TD.usb.visible = false; });
  const dongNap = (p) => p.evaluate(() => { const X = window.X; X.goc.traverse((o) => { if (o.material && o.material.depthTest === false || o.isInstancedMesh) o.visible = false; }); X.ra(0); X.nap.visible = true; X.nap.position.set(0, 0, 0); X.TM.ct.visible = X.TM.g.visible = false; X.gl.render(X.canh, X.may); });
  const TH = { dung: {}, nguoc: { "d-day": "nguoc" }, nham: { "d-day": "nham" }, chapsau: { "d-chap": "sau" }, v19: { "d-v": "19" }, ac: { "d-v": "12ac" } };
  const tinhHuong = async ([k, v]) => {
    const p = await mo(1.6, "dien", DUC);
    await p.evaluate((v) => { for (const [i, x] of Object.entries(v)) { const e = document.getElementById(i); e.value = x; if (e.value !== x) throw new Error("Không có lựa chọn " + x); e.dispatchEvent(new Event("change", { bubbles: true })); } }, v);
    await camDien(p); await p.waitForTimeout(9000); await nhinCa(p); await luu(p, "s-" + k, NHO); await p.context().close();
  };
  const bat = async () => { const p = await mo(1.6, "dien"); await camDien(p); await p.waitForTimeout(9000); await nhinCa(p); await duc(p); await dongNap(p); await luu(p, "d-bat", NHO); await p.context().close(); };
  const lapRap = async () => {
    const p = await mo(1.6, "dien"); await duc(p);
    await p.evaluate(() => {
      const X = window.X, nen = [X.TD.ad, X.TD.ngoai()], day = [];
      for (const c of X.TD.g.children) { if (nen.includes(c) || c === X.TD.usb || c.isSprite || !c.visible) continue; (c.isMesh && c.position.x >= X.TD.OX - 1 ? nen : day).push(c); }
      const P = { nen: [X.de, X.board, ...nen], day, tamper: [X.TM.ct, X.TM.g], kit: [X.kit], man: [X.man, X.capMan.h], cam: [X.cam, X.capCam.h] }, all = Object.values(P).flat();
      X.ve = (k) => {   // các món khác vẫn che khuất nhau nhờ vẽ board và đế vào bộ đệm sâu mà không ra màu
        for (const o of all) o.visible = P[k].includes(o); const m = [];
        if (k !== "nen") for (const q of [X.board, X.de]) { q.visible = true; q.traverse((o) => { if (o.isMesh) { m.push([o, o.material]); o.material = Object.assign(o.material.clone(), { colorWrite: false, transparent: false }); } }); }
        X.gl.render(X.canh, X.may); m.forEach(([o, a]) => { o.material = a; });
      };
      X.day = () => { for (const o of all) o.visible = true; };
    });
    for (const k of ["nen", "day", "tamper", "kit", "man", "cam"]) { await p.evaluate((k) => window.X.ve(k), k); await luu(p, "l-" + k, NHO); }
    await p.evaluate(() => window.X.day());
    for (let i = 1; i <= 10; i++) {
      await p.evaluate((u) => {
        const X = window.X, a = Math.min(1, u / 0.6), b = Math.max(0, (u - 0.6) / 0.4), e = (x) => x * x * (3 - 2 * x);
        window.NH = a >= 1 ? 0 : 34 * Math.sin(Math.PI * Math.min(1, a * 1.02)) ** 0.7 || 0;
        X.ra(1 - e(a)); X.nap.position.set(0, 0, 30 * (1 - e(b))); X.nap.visible = u > 0.6; if (u >= 1) X.TM.ct.visible = X.TM.g.visible = false; X.gl.render(X.canh, X.may);
      }, i / 10);
      await luu(p, "d-" + i, NHO);
    }
    await p.context().close();
  };
  const anhLon = async () => {
    for (const t of ["tach", "tamper"]) { const p = await mo(2, t); await luu(p, "v-" + t, TO); await p.context().close(); }
    const p = await mo(2, "dien"); await camDien(p); await p.waitForTimeout(11000); await luu(p, "v-gan", TO);
    await duc(p); await dongNap(p);
    await p.evaluate(() => { const X = window.X; X.TD.g.visible = false; X.may.fov = 20; X.may.position.set(260, 60, 420); X.may.up.set(0, 1, 0); X.may.lookAt(0, 0, 0); X.may.updateProjectionMatrix(); X.gl.render(X.canh, X.may); });
    await luu(p, "v-hero", TO); await p.context().close();
  };
  const th = Object.entries(TH), dayS = async (ds) => { for (const x of ds) await tinhHuong(x); };
  try { await Promise.all([dayS(th.slice(0, 3)), dayS(th.slice(3)), bat().then(lapRap), anhLon()]); } finally { await br.close(); }
  if (loi.length) throw new Error("Trang báo lỗi: " + loi.join("; "));
  execFileSync("uv", ["run", "--no-project", "--with", "pillow", "python", "-c", `
import glob, os
from PIL import Image
NEN = (233, 235, 232, 255); V = {"hero": ((590, 90, 1510, 1660), 90), "tach": ((217, 270, 1980, 1665), 88), "gan": ((590, 70, 1540, 1040), 88), "tamper": ((344, 20, 1230, 1270), 88)}
for p in glob.glob("png/*.png"):
    n = os.path.basename(p)[:-4]; im = Image.open(p).convert("RGBA")
    if n[0] == "v": khung, q = V[n[2:]]; im = im.crop(khung)
    elif n[0] == "l": q = 88
    else:
        q = 86 if n[0] == "s" else 84; b = Image.new("RGBA", im.size, NEN); b.alpha_composite(im); im = b.convert("RGB")
    im.save(f"anh/{n}.webp", quality=q, method=6)
print(len(glob.glob("anh/*.webp")), "ảnh")`], { cwd: C, stdio: "inherit" });
})().catch((e) => { console.error(e); process.exit(1); });
