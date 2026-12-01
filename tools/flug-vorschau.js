// Vorschau-Bilder der Gleitschirm-Seite (läuft in GitHub Actions, dort ist Internet frei)
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [["pc", { viewport:{ width:1360, height:900 }, deviceScaleFactor:1 }], ["handy", { viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }]]){
    const c = await b.newContext({ ...opt, locale:"de-CH", timezoneId:"Europe/Zurich" });
    await c.addInitScript(() => localStorage.setItem("flug.ok", "0c3ad4222f9885a3d128085f67b584e09fc1add597af2b54cd1a3e64f36b3d41"));
    const p = await c.newPage();
    p.on("console", m => console.log(name, "console", m.type(), m.text()));
    p.on("pageerror", e => console.log(name, "pageerror", e.message));
    p.on("requestfailed", r => console.log(name, "failed", r.url().slice(0, 120), r.failure() && r.failure().errorText));
    await p.goto("http://localhost:8080/gleitschirm/", { waitUntil:"networkidle" });
    await p.waitForTimeout(2500);
    console.log(name, "stand:", await p.textContent("#stand"));
    await p.screenshot({ path:`vorschau/${name}.png`, fullPage:true });
    if (name === "pc"){
      await p.click(".region summary");
      await p.waitForTimeout(300);
      await (await p.$("#regionen")).screenshot({ path:"vorschau/pc-region-offen.png" });
    }
    await c.close();
  }
  const c = await b.newContext({ viewport:{ width:1360, height:500 } });
  const p = await c.newPage();
  await p.goto("http://localhost:8080/gleitschirm/");
  await p.waitForTimeout(800);
  await p.screenshot({ path:"vorschau/passwort.png" });
  await p.goto("http://localhost:8080/");
  await p.waitForTimeout(1500);
  await p.screenshot({ path:"vorschau/rezepte-kopf.png", clip:{ x:0, y:0, width:1360, height:120 } });
  await b.close();
})();
