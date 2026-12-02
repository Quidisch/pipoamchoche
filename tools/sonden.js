// Gemessene Temps (Radiosonden) für den Gleitschirm-Bereich: Payerne und Nachbarn.
// Quelle: University of Wyoming (weather.uwyo.edu), CSV. Ausgabe: site/gleitschirm/sonden.json
// Schonend: nur einmal pro Stunde neu holen, sonst die veröffentlichte Datei weiterverwenden.
const fs = require("fs");
const ZIEL = "site/gleitschirm/sonden.json";
const STATIONEN = [
  { id:"06610", n:"Payerne" }, { id:"10739", n:"Stuttgart" }, { id:"10868", n:"München" },
];

async function alt(){
  try{ const r = await fetch("https://pipoamchoche.ch/gleitschirm/sonden.json", { signal:AbortSignal.timeout(15000) }); if (r.ok) return await r.json(); }catch(e){}
  return null;
}
function termine(){
  const out = [], t = new Date(); t.setUTCMinutes(0, 0, 0);
  t.setUTCHours(t.getUTCHours() >= 12 ? 12 : 0);
  for (let i = 0; i < 4; i++){ out.push(new Date(t)); t.setUTCHours(t.getUTCHours() - 12); }
  return out;
}
const iso = d => d.toISOString().slice(0, 13).replace("T", " ") + ":00:00";

async function station(s){
  for (const d of termine()){
    const url = `https://weather.uwyo.edu/wsgi/sounding?datetime=${encodeURIComponent(iso(d))}&id=${s.id}&type=TEXT:CSV`;
    try{
      /* Uni Wyoming meldet oft kurz «too busy» (503): bis zu dreimal mit Pause versuchen */
      let r;
      for (let n = 1; n <= 3; n++){
        r = await fetch(url, { signal:AbortSignal.timeout(30000), headers:{ "User-Agent":"pipoamchoche.ch Gleitschirm (privat)" } });
        if (r.status !== 503 && r.status !== 429) break;
        await new Promise(res => setTimeout(res, 4000 * n));
      }
      if (!r.ok){ console.log("Sonde", s.id, iso(d), r.status); if (r.status === 503) break; continue; }
      const txt = await r.text();
      const z = txt.trim().split(/\r?\n/);
      if (z.length < 20 || !/pressure/.test(z[0])){ console.log("Sonde", s.id, iso(d), "leer", z.length); continue; }
      const kopf = z[0].split(",").map(x => x.trim());
      const col = n => kopf.findIndex(k => k.startsWith(n));
      const c = { z:col("geopotential"), T:col("temperature"), Td:col("dew point"), dir:col("wind direction"), w:col("wind speed") };
      const roh = z.slice(1).map(l => l.split(",").map(x => x.trim())).map(f => ({ z:+f[c.z], T:+f[c.T], Td:+f[c.Td], dir:+f[c.dir], w:+f[c.w] * 3.6 }))
        .filter(x => isFinite(x.z) && isFinite(x.T));
      /* auf ca. alle 100 m bis 7000 m verdichten */
      const lv = []; let next = -1;
      for (const x of roh){ if (x.z > 7000) break; if (x.z >= next){ lv.push({ z:Math.round(x.z), T:+x.T.toFixed(1), Td:isFinite(x.Td) ? +x.Td.toFixed(1) : null, dir:isFinite(x.dir) ? x.dir : null, w:isFinite(x.w) ? Math.round(x.w) : null }); next = x.z + 100; } }
      if (lv.length < 10) continue;
      return { ...s, zeit:d.toISOString(), stufen:lv };
    }catch(e){ console.log("Sonde", s.id, iso(d), e.message); }
  }
  return null;
}

(async () => {
  const vorher = await alt();
  const jetzt = new Date();
  if (vorher && vorher.geholt && jetzt - new Date(vorher.geholt) < 55 * 60e3){ fs.writeFileSync(ZIEL, JSON.stringify(vorher)); return; }
  const neu = [];
  for (const s of STATIONEN){
    const r = await station(s);
    neu.push(r || (vorher && (vorher.sonden || []).find(x => x.id === s.id)) || null);
  }
  fs.writeFileSync(ZIEL, JSON.stringify({ geholt:jetzt.toISOString(), sonden:neu.filter(Boolean) }));
})().catch(() => { if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, '{"sonden":[]}'); });
