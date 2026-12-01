// Vorschau-Bilder der Gleitschirm-Seite (läuft in GitHub Actions, dort ist Internet frei)
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [["pc", { viewport:{ width:1360, height:900 }, deviceScaleFactor:1 }], ["handy", { viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }]]){
    const c = await b.newContext({ ...opt, locale:"de-CH", timezoneId:"Europe/Zurich" });
    await c.addInitScript(() => localStorage.setItem("flug.ok", "0c3ad4222f9885a3d128085f67b584e09fc1add597af2b54cd1a3e64f36b3d41"));
    const p = await c.newPage();
    p.on("console", m => { if (m.type() !== "log") console.log(name, "console", m.type(), m.text()); });
    p.on("pageerror", e => console.log(name, "pageerror", e.message));
    await p.goto("http://localhost:8080/gleitschirm/", { waitUntil:"networkidle" });
    await p.waitForTimeout(2500);
    console.log(name, "stand:", await p.textContent("#stand"));
    await p.screenshot({ path:`vorschau/${name}-1-uebersicht.png`, fullPage:true });
    await p.click("#kartenSchalter summary");
    await p.check('#kartenSchalter [data-k="wrz"]');
    await p.waitForTimeout(2500);
    await (await p.$(".karte-box")).screenshot({ path:`vorschau/${name}-1b-karte-ebenen.png` });
    await p.uncheck('#kartenSchalter [data-k="wrz"]');
    await p.click("#kartenSchalter summary");
    await p.click('#orte [data-ort="0"]');
    await p.waitForTimeout(2500);
    await (await p.$("#ortBox")).screenshot({ path:`vorschau/${name}-2-ort-temp.png` });
    for (const t of ["prognose", "temps", "luftraum", "stationen"]){
      await p.click(`#reiter [data-tab="${t}"]`);
      await p.waitForTimeout(800);
      await p.screenshot({ path:`vorschau/${name}-3-${t}.png`, fullPage:t !== "stationen" });
    }
    await p.click('#reiter [data-tab="lage"]');
    await p.waitForTimeout(500);
    const k = await p.$("#karte"); const bb = await k.boundingBox();
    await p.mouse.click(bb.x + bb.width * 0.55, bb.y + bb.height * 0.45);
    await p.waitForTimeout(400);
    await p.evaluate(() => window.scrollTo(0, 0));
    await c.close();
  }
  const c = await b.newContext({ viewport:{ width:1360, height:500 } });
  const p = await c.newPage();
  await p.goto("http://localhost:8080/");
  await p.waitForTimeout(1500);
  await p.screenshot({ path:"vorschau/rezepte-kopf.png", clip:{ x:860, y:10, width:400, height:60 } });
  await b.close();
})();
