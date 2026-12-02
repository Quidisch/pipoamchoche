// MeteoSchweiz-Textprognose (frei: Allgemeine Lage + Regionalbericht Nord) als einfaches JSON.
// Beim Veröffentlichen geholt. Ausgabe: site/gleitschirm/wetterbericht.json
const fs = require("fs");
const ZIEL = "site/gleitschirm/wetterbericht.json";
const B = "https://www.meteoschweiz.admin.ch/product/output/";
/* HTML-Zeichen wie &uuml; &ouml; &szlig; &#252; richtig in Buchstaben umwandeln (vorher wurden sie zu Leerzeichen) */
const ENT = { nbsp:" ", amp:"&", lt:"<", gt:">", quot:'"', apos:"'", auml:"ä", ouml:"ö", uuml:"ü", Auml:"Ä", Ouml:"Ö", Uuml:"Ü", szlig:"ß",
  eacute:"é", egrave:"è", ecirc:"ê", agrave:"à", aacute:"á", acirc:"â", ccedil:"ç", icirc:"î", ocirc:"ô", ucirc:"û", euml:"ë", iuml:"ï",
  Eacute:"É", Egrave:"È", Agrave:"À", deg:"°", ndash:"–", mdash:"—", hellip:"…", laquo:"«", raquo:"»", lsquo:"‘", rsquo:"’", ldquo:"“", rdquo:"”", bdquo:"„", shy:"", middot:"·", minus:"−" };
const entities = t => t.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-zA-Z]+);/g, (m, n) => n in ENT ? ENT[n] : m);
const htmlText = h => entities(h.replace(/<\/(p|div|h\d|li|tr)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
  .replace(/\u00a0/g, " ").split(/\n/).map(x => x.replace(/[ \t]+/g, " ").trim()).filter(Boolean);
async function text(pfad, ver){
  try{
    const r = await fetch(`${B}${pfad}/version__${ver}/textproduct_de.xhtml`, { signal:AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    return htmlText(new TextDecoder("utf-8").decode(await r.arrayBuffer()));
  }catch(e){ return null; }
}
(async () => {
  const v = await (await fetch(B + "versions.json", { signal:AbortSignal.timeout(15000) })).json();
  const lage = v["generalsituation/text/de"] && await text("generalsituation/text/de", v["generalsituation/text/de"]);
  const nord = v["weather-report/de/north"] && await text("weather-report/de/north", v["weather-report/de/north"]);
  const ausblick = v["weather-outlook/de/north"] && await text("weather-outlook/de/north", v["weather-outlook/de/north"]);
  fs.writeFileSync(ZIEL, JSON.stringify({ geholt:new Date().toISOString(), lage, nord, ausblick }));
})().catch(e => { console.log("Wetterbericht nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, "{}"); });
