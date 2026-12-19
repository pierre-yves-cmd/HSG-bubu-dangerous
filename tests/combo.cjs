const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    let page = await b.newPage({ locale: "fr-FR" });
    await page.addInitScript(() => {
      window.requestAnimationFrame = (f) => (window.loop = f);
    });
    await page.goto("http://localhost:8111/");
    await page.evaluate(async () => {
      await document.fonts.ready;
      loop(0);
      document.querySelector("[data-k=settings]").click();
      loop(0);
    });
    for (const [n, gems] of [
      ["settings", 0],
      ["combo", 6],
      ["moon", 16],
      ["fire", 34],
    ]) {
      if (gems)
        await page.evaluate(async (goal) => {
          if (!window.bot) {
            document.querySelector("[data-k=back]").click();
            document.querySelector("#start").click();
            const { create, step, jump } = await import("./src/game.js");
            let g = create(),
              ms = 0;
            window.bot = (target) => {
              while (!g.dead && g.gems < target && ms < 70000) {
                let o = g.objects.find(
                  (o) => o.center > g.x && !["gem", "ceiling"].includes(o.type),
                );
                if (!g.flight && o.center - g.x < 0.4 * g.speed) {
                  jump(g);
                  document.dispatchEvent(
                    new KeyboardEvent("keydown", {
                      code: "Space",
                      bubbles: true,
                    }),
                  );
                }
                for (let j = 0; j < 6; j++) step(g);
                loop((ms += 50));
              }
              if (g.dead || !document.querySelector("#score"))
                throw Error("collision");
            };
          }
          bot(goal);
        }, gems);
      await page.screenshot({ path: "docs/" + n + ".jpg", quality: 90 });
    }
  } finally {
    await b.close();
  }
})();
