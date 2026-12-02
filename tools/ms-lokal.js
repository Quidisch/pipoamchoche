/* Lokalprognose Wind von MeteoSchweiz (Open Data, data.geo.admin.ch, ogd-local-forecasting) für Landeplätze ohne Windmessung.
   Pipo 2026-12-02: Ilanz hat keine Windmessung im Tal; die MeteoSchweiz-Prognose für die Station Ilanz (698 m, beim Landeplatz)
   bestimmt dort die Volte. Schreibt site/fliegen/ms-lokal.json. Die CSV-Dateien sind gross (ca. 30 MB je Grösse):
   darum nur neu holen, wenn die veröffentlichte Fassung älter als 3 Stunden ist. Fehler stoppen das Veröffentlichen nie. */
require("dns").setDefaultResultOrder("ipv4first");
const fs = require("fs"), readline = require("readline"), { Readable } = require("stream");
const ZIEL = "site/fliegen/ms-lokal.json";
const STAC = "https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-local-forecasting/items?limit=100";
const BASIS = "https://data.geo.admin.ch/ch.meteoschweiz.ogd-local-forecasting/";
const PUNKTE = { 630: { name:"Ilanz", lat:46.775039, lon:9.215353, alt:698 } };
const GROESSEN = { dir:"dkl010h0", w:"fu3010h0", g:"fu3010h1" };

const iso = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T${s.slice(8, 10)}:${s.slice(10, 12)}:00Z`;

async function zeilen(url, fn){
  const r = await fetch(url, { headers:{ "User-Agent":"Mozilla/5.0" } });
  if (!r.ok) throw new Error(url + " " + r.status);
  const rl = readline.createInterface({ input:Readable.fromWeb(r.body), crlfDelay:Infinity });
  for await (const z of rl) fn(z);
}

(async () => {
  let alt = null;
  try{ const r = await fetch("https://pipoamchoche.ch/fliegen/ms-lokal.json", { headers:{ "User-Agent":"Mozilla/5.0" } }); if (r.ok) alt = await r.json(); }catch(e){}
  const liste = await (await fetch(STAC, { headers:{ "User-Agent":"Mozilla/5.0" } })).json();
  const laeufe = [];
  for (const f of liste.features || []) for (const [k, a] of Object.entries(f.assets || {})){
    const m = k.match(/\.(\d{12})\.dkl010h0\.csv$/); if (m) laeufe.push({ lauf:m[1], basis:a.href.replace(/[^/]+$/, "") });
  }
  if (!laeufe.length) throw new Error("kein Lauf gefunden");
  const neu = laeufe.sort((a, b) => a.lauf < b.lauf ? 1 : -1)[0];
  if (alt && alt.lauf && Date.parse(iso(neu.lauf)) - Date.parse(alt.lauf) < 3 * 3600e3){
    fs.writeFileSync(ZIEL, JSON.stringify(alt)); console.log("ms-lokal: veröffentlichte Fassung behalten", alt.lauf); return;
  }
  const werte = {};   // id -> zeit -> {dir,w,g}
  const von = Date.now() - 2 * 3600e3, bis = Date.now() + 50 * 3600e3;
  for (const [k, g] of Object.entries(GROESSEN)){
    await zeilen(`${neu.basis}vnut12.lssw.${neu.lauf}.${g}.csv`, z => {
      const [id, , d, v] = z.split(";");
      if (!PUNKTE[id] || !/^\d{12}$/.test(d)) return;
      const t = Date.parse(iso(d)); if (t < von || t > bis) return;
      const x = +v; if (v === "" || isNaN(x)) return;
      ((werte[id] ||= {})[d] ||= {})[k] = x;
    });
  }
  const punkte = {};
  for (const [id, p] of Object.entries(PUNKTE)){
    const h = Object.entries(werte[id] || {}).sort(([a], [b]) => a < b ? -1 : 1).map(([d, x]) => [iso(d), x.dir ?? null, x.w ?? null, x.g ?? null]);
    if (h.length) punkte[id] = { ...p, h };
  }
  if (!Object.keys(punkte).length) throw new Error("keine Werte");
  fs.writeFileSync(ZIEL, JSON.stringify({ lauf:iso(neu.lauf), punkte }));
  console.log("ms-lokal", neu.lauf, Object.values(punkte).map(p => `${p.name} ${p.h.length} h`).join(", "));
})().catch(async e => {
  console.log("ms-lokal Fehler:", e.message);
  try{ const r = await fetch("https://pipoamchoche.ch/fliegen/ms-lokal.json"); if (r.ok) fs.writeFileSync(ZIEL, await r.text()); }catch(e2){}
});
