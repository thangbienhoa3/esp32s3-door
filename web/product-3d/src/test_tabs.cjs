const assert = require("node:assert/strict");
const { chromium } = require(process.argv[2] || process.env.HOME + "/IoT/tools/kit-console/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=metal"] });
  try {
    await Promise.all([375, 1024, 1440].map(async (width) => {
      const p = await browser.newPage({ viewport: { width, height: 810 } });
      const errors = []; p.setDefaultTimeout(8000);
      p.on("pageerror", e => errors.push(e.message));
      await p.goto(process.argv[3] || "file://" + __dirname + "/../index.html");
      await p.waitForSelector("html[data-xong]", { timeout: 30000 });
      await p.click('.k-mo a[href="#k-lap"]');
      await p.waitForSelector("#k-lap h2:focus");
      const gap = await p.evaluate(() => document.querySelector("#k-lap h2").getBoundingClientRect().top - document.querySelector("#gioi-thieu").getBoundingClientRect().top);
      assert(Math.abs(gap - 28) < 1);
      await p.evaluate(() => document.querySelector("#gioi-thieu").scrollTop = 0);
      await p.click('.k-mo a[href="#mo-hinh"]');
      await p.waitForSelector("#c:focus");
      await p.waitForFunction(() => !document.querySelector(".roi"));
      assert.equal(await p.locator("#mo-hinh").evaluate(el => getComputedStyle(el).transform), "none");
      await p.click('#tab a[href="#gioi-thieu"]');
      await p.waitForFunction(() => !document.querySelector(".roi"));
      for (const id of ["mo-hinh", "so-do", "mach-in", "gioi-thieu"]) {
        await p.click(`#tab a[href="#${id}"]`);
        await p.waitForFunction(() => !document.querySelector(".roi"));
        assert.equal(await p.locator("body>main:visible,body>.xem:visible").getAttribute("id"), id);
        assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
        if (id === "mo-hinh") {
          const nut = (key) => p.click(`#nut [data-t="${key}"]`), dang = (hang, key) => p.getAttribute(`#nut-${hang} [aria-pressed=true]`, "data-t").then((k) => assert.equal(k, key));
          for (const key of ["sau", "xuyen", "truoc"]) { await nut(key); await dang("c", key); }
          await p.click('#bang [data-p="ngoai"]');
          for (const key of ["n-tach", "n-mach", "n-tamper", "n-dien", "n-mo", "n-dong"]) { await nut(key); await dang("n", key); }
          await p.click('#bang [data-p="ngoai.kit"]'); await p.click('#bang [data-kit="0"]');
          assert.equal(await p.locator('#bang [data-kit][aria-current=true]').count(), 1);
          await p.click("#ve"); await p.click('#bang [data-p="ngoai.mach"]'); await p.click('#bang [data-lk="U5"]'); assert.match(await p.textContent("#bang h1"), /^U5/); await p.locator("#bang tr[data-i]").first().click();
          assert.equal(await p.locator('#bang tr[aria-selected=true]').count(), 1);
          await nut("n-dien"); await p.click("#d-cam"); assert.equal(await p.textContent("#d-V5"), "5,1 V");
          await nut("sau"); await p.click('#bang [data-p="trong"]'); await p.click('#bang [data-p="trong.relay"]'); await dang("t", "t-bo");
          await p.click("#ve"); await p.click('#bang [data-p="trong.day.mang"]'); assert.equal(await p.locator('#bang [data-p="trong.day.mang"][aria-current=true]').count(), 1); await p.click('#bang [data-p="trong.day.gio"]'); await p.waitForTimeout(250); assert.equal(await p.locator('#bang [data-p="trong.day.mang"]').evaluate((o) => getComputedStyle(o).backgroundColor), "rgb(236, 236, 236)"); await p.click("#ve"); await dang("t", "t-bo");
          // Nút "Tên dây": hiện ở chỗ có dây, bấm nhãn thì mở đúng dây, đổi góc nhìn vẫn giữ
          await p.click("#ten-day");
          for (const [key, n] of [["t-mo", 11], ["t-bo", 11]]) { await nut(key); assert.equal(await p.locator("#chu .day").count(), n); }
          await p.locator('#chu [data-k="trong.day.cua"]').evaluate((o) => o.click()); assert.equal(await p.textContent("#bang h1"), "Cáp CỬA");
          await nut("t-dong"); assert(await p.locator("#ten-day").isHidden());
          await nut("sau"); assert.equal(await p.locator("#chu .day").count(), 5); await p.click("#ten-day"); assert.equal(await p.locator("#chu .day").count(), 0);
          await nut("truoc");
          for (const [k, n] of [["day", 7], ["mo", 8], ["matDien", 5], ["cay", 5], ["cat", 4]]) {
            await p.click(`#bang [data-th="${k}"]`); assert.equal(await p.locator("#bang [data-b]").count(), n);
            for (let i = 0; i < n; i++) { await p.click(`#bang [data-b="${i}"]`); assert.equal(await p.getAttribute("#bang [aria-current=step]", "data-b"), String(i)); }
            await p.click("#ve"); assert.equal(await p.locator("#bang [data-b]").count(), 0);
          }
        }
        if (id === "so-do") await p.click('[data-trang="1"]');
        if (id === "mach-in") {
          await p.click('[data-ba="3"]'); await p.waitForSelector("#mach-in canvas");
          await p.click('#tab a[href="#mo-hinh"]'); await p.waitForSelector("#khung canvas"); await p.click('#tab a[href="#mach-in"]'); await p.waitForSelector("#mach-in canvas");
          await p.click('[data-ba="2"]'); await p.click('[data-bo="duoi"]');
        }
        if (id === "gioi-thieu") await p.click('[data-loi="nguoc"]');
        const group = { "mo-hinh": "#nut-c", "mach-in": "#phan-lop .boNut", "gioi-thieu": "#k-loi" }[id];
        if (group) {
          assert.equal(await p.locator(group + " .nen-truot").count(), 1);
          await p.waitForFunction(selector => {
            const row = document.querySelector(selector);
            const b = row.querySelector('[aria-pressed=true]').getBoundingClientRect();
            const n = row.querySelector(".nen-truot").getBoundingClientRect();
            return n.width > 0 && ["x", "y", "width", "height"].every(k => Math.abs(b[k] - n[k]) < 1);
          }, group, { timeout: 4000 });
        }
      }
      await p.evaluate(() => document.querySelectorAll("#tab a").forEach((a, i) => setTimeout(() => a.click(), i * 60)));
      await p.waitForFunction(() => location.hash === "#mach-in" && !document.querySelector(".roi"));
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.click('#tab a[href="#gioi-thieu"]');
      assert.equal(await p.locator(".roi").count(), 0);
      assert.deepEqual(errors, []);
      await p.close();
      console.log(width, "đạt");
    }));
  } finally { await browser.close(); }
})();
