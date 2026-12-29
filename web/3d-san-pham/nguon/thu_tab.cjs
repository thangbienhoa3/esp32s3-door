const assert = require("node:assert/strict");
const { chromium } = require(process.argv[2] || process.env.HOME + "/IoT/tools/kit-console/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    for (const width of [390, 1024, 1280]) {
      const p = await browser.newPage({ viewport: { width, height: 810 } });
      const errors = [];
      p.on("pageerror", e => errors.push(e.message));
      await p.goto(process.argv[3] || "file://" + __dirname + "/../index.html");
      await p.waitForSelector("html[data-xong]");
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
          for (const key of ["tach", "lung", "mach", "tamper", "dien", "mo", "dong"]) {
            await p.click(`[data-t="${key}"]`);
            assert.equal(await p.getAttribute("#nut [aria-pressed=true]", "data-t"), key);
          }
          await p.click('[data-t="mach"]');
        }
        if (id === "so-do") await p.click('[data-trang="1"]');
        if (id === "mach-in") await p.click('[data-bo="duoi"]');
        if (id === "gioi-thieu") await p.click('[data-loi="nguoc"]');
        const group = { "mo-hinh": "#nut", "mach-in": ".boNut", "gioi-thieu": "#k-loi" }[id];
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
    }
  } finally { await browser.close(); }
})();
