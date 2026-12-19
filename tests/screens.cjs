const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await b.newPage({ locale: "fr-FR" }),
      errors = [];
    page.on("pageerror", (e) => errors.push(e));
    await page.goto("http://localhost:8111/");
    await page.evaluate(() => (localStorage.luma1 = "{"));
    await page.reload();
    await page.waitForSelector("#start");
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [1920, 1080],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [820, 1180],
      [430, 932],
      [390, 844],
      [375, 667],
      [360, 800],
      [844, 390],
      [700, 700],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      for (const k of [
        "home",
        "settings",
        "lang",
        "back",
        "play",
        "pause",
        "menu",
      ]) {
        if (k !== "home")
          await page
            .locator("[data-k=" + (k === "menu" ? "home" : k) + "]")
            .first()
            .click();
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r())),
            ),
        );
        if (["home", "lang", "play"].includes(k))
          await page.screenshot({ path: "/tmp/luma" + k + width + ".jpg" });
        if (
          !(await page.evaluate(() =>
            [...document.querySelectorAll("button,article,#hint")].every(
              (e) => {
                let r = e.getBoundingClientRect();
                return (
                  r.top >= 0 &&
                  r.left >= 0 &&
                  r.right <= innerWidth + 1 &&
                  r.bottom <= innerHeight + 1
                );
              },
            ),
          ))
        )
          errors.push([width, k]);
      }
    }
    await page.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw Error("disabled");
        },
      }),
    );
    await page.reload();
    await page.click("#start");
    console.log(
      "RAF",
      await page.evaluate(
        () =>
          new Promise((r) => {
            let a = [];
            function f(t) {
              a.push(t);
              if (a.length === 61) r(60000 / (t - a[0]));
              else requestAnimationFrame(f);
            }
            requestAnimationFrame(f);
          }),
      ),
    );
    await page.waitForSelector("[data-k=retry]");
    console.log(errors);
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();
