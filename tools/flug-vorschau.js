// Vorschau-Bilder der Gleitschirm-Karte (läuft nur in GitHub Actions)
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [["pc", { viewport:{ width:1360, height:900 }, deviceScaleFactor:1 }], ["handy", { viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true }]]){
    const c = await b.newContext({ ...opt, locale:"de-CH", timezoneId:"Europe/Zurich" });
    await c.addInitScript(() => localStorage.setItem("flug.ok", "0c3ad4222f9885a3d128085f67b584e09fc1add597af2b54cd1a3e64f36b3d41"));
    const p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", e => console.log(name, "pageerror", e.message));
    await p.goto("http://localhost:8080/gleitschirm/", { waitUntil:"networkidle" });
    await p.waitForTimeout(3000);
    console.log(name, 'start');
    await (await p.$(".karte-box")).screenshot({ path:`vorschau/${name}-karte.png` });
    await p.click('.kknopf [data-kk="voll"]');
    await p.waitForTimeout(800);
    await p.evaluate(() => { const m = document.querySelector("#karte"); });
    await p.mouse.wheel(0, 0);
    await p.screenshot({ path:`vorschau/${name}-karte-vollbild.png` });
    await p.click('.leaflet-control-zoom-in'); await p.waitForTimeout(400);
    await p.click('.leaflet-control-zoom-in'); await p.waitForTimeout(400);
    await p.click('.leaflet-control-zoom-in'); await p.waitForTimeout(2500);
    await p.screenshot({ path:`vorschau/${name}-karte-zoom.png` });
    await p.click('#modi [data-modus="gebiete"]'); await p.waitForTimeout(1500);
    await p.screenshot({ path:`vorschau/${name}-karte-gebiete.png` });
    await p.keyboard.press("Escape");
    await p.click('#reiter [data-tab="temps"]'); await p.waitForTimeout(3000);
    await p.screenshot({ path:`vorschau/${name}-temps.png`, fullPage:true });
    await c.close();
  }
  await b.close();
})();
