const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");
const base = new URL(process.argv[2]);
const routes = ["", "research/", "publications/", "projects/", "cv/", "news/", "resources/", "contact/"];
const visited = new Set();

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: "light" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().startsWith(base.origin) && response.status() >= 400) errors.push(response.url());
  });
  for (const prefix of ["", "ja/"]) {
    const other = prefix ? "" : "ja/";
    for (const route of routes) {
      const url = new URL(prefix + route, base).href;
      await page.goto(url, { waitUntil: "domcontentloaded" });
      assert.equal(await page.locator("html").getAttribute("lang"), prefix ? "ja" : "en");
      assert.equal(await page.locator("h1").count(), 1);
      for (const lang of ["en", "ja", "x-default"]) {
        const target = await page.locator('link[hreflang="' + lang + '"]').getAttribute("href");
        assert.equal(new URL(target).pathname, base.pathname + (lang === "ja" ? "ja/" : "") + route);
      }
      for (const link of await page
        .locator("a[href],img[src],script[src],link[rel=stylesheet]")
        .evaluateAll((nodes) => nodes.map((n) => n.href || n.src))) {
        if (!link.startsWith(base.origin) || visited.has(link)) continue;
        assert(link.startsWith(base.href), link);
        assert((await page.request.get(link)).ok(), link);
        visited.add(link);
      }
      for (const mode of ["light", "dark"]) {
        if ((await page.locator("html").getAttribute("data-mode")) !== mode) await page.click("#theme");
        assert.equal(await page.locator("html").getAttribute("data-mode"), mode);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url + " " + width);
        if (process.env.CAPTURE && !route)
          await page.screenshot({ path: process.env.CAPTURE + "/" + width + "-" + mode + (prefix ? "-ja" : "") + ".png", fullPage: true });
      }
      assert.equal(await page.isVisible("#toggle"), width < 1151);
      if (width < 1151) await page.click("#toggle");
      assert(await page.isVisible("nav"));
      assert.deepEqual(
        await page.locator("nav a").evaluateAll((nodes) => nodes.map((n) => n.href)),
        routes.map((r) => new URL(prefix + r, base).href)
      );
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.click("nav [aria-current]");
      await page.click('.tools a[lang="' + (prefix ? "en" : "ja") + '"]');
      assert.equal(page.url(), new URL(other + route, base).href);
    }
  }
  assert.deepEqual(errors, []);
  console.log(width, "OK");
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const width of [320, 390, 768, 1440]) await check(browser, width);
    console.log(visited.size, "local URLs checked");
  } finally {
    await browser.close();
  }
})();
