// Flughafen-Messwerte (METAR, aviationweather.gov, frei) für die gemessene Nord-Süd-Druckdifferenz.
// Beim Veröffentlichen geholt (kein CORS-Header -> nicht im Browser). Ausgabe: site/gleitschirm/metar.json
const fs = require("fs");
const ZIEL = "site/gleitschirm/metar.json";
const FP = {
  LSZH:"Zürich", LSGG:"Genf", LSZB:"Bern", LSZA:"Lugano", LSGS:"Sion", LSZS:"Samedan", LSGC:"La Chaux-de-Fonds", LSMP:"Payerne", LSZR:"St. Gallen", LSZG:"Grenchen", LSZL:"Locarno",
};
(async () => {
  const r = await fetch("https://aviationweather.gov/api/data/metar?ids=" + Object.keys(FP).join(",") + "&format=json",
    { signal:AbortSignal.timeout(30000), headers:{ "User-Agent":"pipoamchoche.ch Gleitschirm (privat)" } });
  if (!r.ok) throw new Error("METAR " + r.status);
  const d = await r.json();
  const flug = d.map(x => ({ id:x.icaoId, n:FP[x.icaoId] || x.icaoId, lat:x.lat, lon:x.lon, ele:x.elev,
    dir:x.wdir === "VRB" ? null : x.wdir, w:x.wspd != null ? Math.round(x.wspd * 1.852) : null,
    qnh:x.altim, temp:x.temp, dewp:x.dewp, sicht:x.visib, roh:x.rawOb, zeit:x.reportTime }));
  fs.writeFileSync(ZIEL, JSON.stringify({ geholt:new Date().toISOString(), flug }));
})().catch(e => { console.log("METAR nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, '{"flug":[]}'); });
