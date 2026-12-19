const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    let page = await b.newPage({ locale: "fr-FR", hasTouch: true }),
      errors = [];
    page.on("pageerror", (e) => {
      errors.push(e);
      console.log(e);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(process.argv[2] || "http://localhost:8111/");
    page.setDefaultTimeout(4000);
    const click = (k) =>
      page
        .locator("[data-k=" + k + "]")
        .first()
        .tap();
    const shot = async (n) => {
      await page.waitForTimeout(170);
      await page.screenshot({ path: "docs/" + n + ".jpg", quality: 92 });
    };
    await page.waitForSelector("#start");
    await page.evaluate(() => document.fonts.ready);
    await shot("home");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("mobile");
    await click("play");
    await page.waitForTimeout(1100);
    await shot("run");
    await page.locator("[data-k=retry]").waitFor();
    await shot("end");
    await click("retry");
    await page.keyboard.press("Space");
    await click("pause");
    await click("settings");
    await click("lang");
    await click("back");
    await click("resume");
    await page.reload();
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    assert((await page.locator("[data-k=ach]").textContent()).includes("50"));
    console.log(errors);
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();
