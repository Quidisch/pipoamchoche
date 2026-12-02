const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const urls = new Set();
  p.on("request", r => { const u = r.url(); if (/product\/output|textprod|weather-report|generalsituation/.test(u)) urls.add(u); });
  for (const u of ["https://www.meteoschweiz.admin.ch/", "https://www.meteoschweiz.admin.ch/wetter/wetterbericht.html", "https://www.meteoschweiz.admin.ch/wetter/wetter-und-klima-von-a-bis-z/wetterlage.html", "https://www.meteoschweiz.admin.ch/wetter/messwerte/radiosondierungen.html"]){
    try{ await p.goto(u, { waitUntil:"networkidle", timeout:30000 }); await p.waitForTimeout(3000); console.log("PAGE", u, (await p.title())); }catch(e){ console.log("ERR", u, e.message.slice(0, 100)); }
  }
  for (const u of urls) console.log("REQ", u);
  await b.close();
})();
