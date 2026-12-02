// MeteoSchweiz-Textprognose (frei: Allgemeine Lage + Regionalbericht Nord) als einfaches JSON.
// Beim Veröffentlichen geholt. Ausgabe: site/gleitschirm/wetterbericht.json
const fs = require("fs");
const ZIEL = "site/gleitschirm/wetterbericht.json";
const B = "https://www.meteoschweiz.admin.ch/product/output/";
const htmlText = h => h.replace(/<\/(p|div|h\d|li|tr)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&([a-z]+);/g, " ").split(/\n/).map(x => x.trim()).filter(Boolean);
async function text(pfad, ver){
  try{
    const r = await fetch(`${B}${pfad}/version__${ver}/textproduct_de.xhtml`, { signal:AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    return htmlText(await r.text());
  }catch(e){ return null; }
}
(async () => {
  const v = await (await fetch(B + "versions.json", { signal:AbortSignal.timeout(15000) })).json();
  const lage = v["generalsituation/text/de"] && await text("generalsituation/text/de", v["generalsituation/text/de"]);
  const nord = v["weather-report/de/north"] && await text("weather-report/de/north", v["weather-report/de/north"]);
  const ausblick = v["weather-outlook/de/north"] && await text("weather-outlook/de/north", v["weather-outlook/de/north"]);
  fs.writeFileSync(ZIEL, JSON.stringify({ geholt:new Date().toISOString(), lage, nord, ausblick }));
})().catch(e => { console.log("Wetterbericht nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, "{}"); });
