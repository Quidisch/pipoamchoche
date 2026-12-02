// Messwerte der Talstationen im Alpstein (Wasserauen, Jakobsbad, Brülisau, Schwägalp, dazu Ebenalp, Kronberg, Hoher Kasten)
// aus der öffentlichen Datei der Flugschule Alpstein (Pipo 2026-12-02: «es hat doch Windstationen in den Talstationen»).
// Die Datei hat keine CORS-Freigabe, darum holt sie der Deploy alle 15 Minuten. Ausgabe: site/fliegen/alpstein.json
const fs = require("fs");
const ZIEL = "site/fliegen/alpstein.json";
const QUELLE = "https://www.flugschule-alpstein.ch/wp-content/uploads/weather-data/weather-stations.json";
/* Standorte der Messstationen (Talstationen nach swisstopo, Gipfel ungefähr) */
const ORT = {
  "Wasserauen":[47.28665, 9.42862], "Jakobsbad":[47.31992, 9.32834], "Brülisau":[47.29650, 9.45678], "Schwägalp":[47.25650, 9.31900],
  "Ebenalp":[47.28460, 9.40940], "Kronberg":[47.29120, 9.32600], "Hoher Kasten":[47.28370, 9.48510]
};
/* «14:20 Uhr, 02.12.2026» ist Schweizer Ortszeit */
function zeit(s){
  const m = String(s || "").match(/(\d{1,2}):(\d{2}).*?(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (!m) return null;
  const utc = Date.UTC(+m[5], +m[4] - 1, +m[3], +m[1], +m[2]);
  const off = new Intl.DateTimeFormat("en", { timeZone:"Europe/Zurich", timeZoneName:"shortOffset" }).formatToParts(new Date(utc)).find(p => p.type === "timeZoneName").value;
  const h = +(off.match(/[+-]\d+/) || [1])[0];
  return utc - h * 3600e3;
}
(async () => {
  try{
    const r = await fetch(QUELLE, { signal:AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json(), neu = {};
    for (const ws of j["weather-stations"] || []){
      const o = ORT[ws.name]; if (!o || !ws.wind) continue;
      const t = zeit(ws.timestamp), w = parseFloat(ws.wind.middle), g = parseFloat(ws.wind.max), dir = +ws.wind["direction-degree"];
      if (t == null || !isFinite(w)) continue;
      if (neu[ws.name] && neu[ws.name].t >= t) continue;
      neu[ws.name] = { id:"alpstein-" + ws.name, name:ws.name, alt:parseInt(ws.height, 10), lat:o[0], lon:o[1], w, g:isFinite(g) ? g : null, dir:isFinite(dir) ? dir : null, t, quelle:"Flugschule Alpstein" };
    }
    const st = Object.values(neu);
    if (!st.length) throw new Error("keine Stationen");
    fs.writeFileSync(ZIEL, JSON.stringify({ stationen:st }));
    console.log("Alpstein:", st.map(s => `${s.name} ${s.w}/${s.g} ${s.dir}°`).join(", "));
  }catch(e){ console.log("Alpstein nicht geholt:", e.message); }
})();
