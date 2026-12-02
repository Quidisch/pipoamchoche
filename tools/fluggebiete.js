// Start- und Landeplätze für Gleitschirme in der Schweiz aus OpenStreetMap (Overpass, ODbL).
// Höchstens einmal pro Tag neu geholt, sonst die veröffentlichte Datei weiterverwendet. Ausgabe: site/fliegen/fluggebiete.json
// Startrichtung (Pipo 2026-12-02 «Richtung ist falsch»): 1. OSM-Tag, 2. Name (z. B. «Südost»), 3. Hangrichtung aus dem Gelände
// (Open-Meteo Elevation, Copernicus DEM 90 m): der Start schaut talwärts, passender Wind kommt aus dieser Richtung.
const fs = require("fs");
const ZIEL = "site/fliegen/fluggebiete.json";
const VERSION = 2;
const Q = `[out:json][timeout:90];area["ISO3166-1"="CH"][admin_level=2]->.ch;(nwr["sport"="free_flying"](area.ch);nwr["free_flying:site"](area.ch););out center tags;`;
const ACHT = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
const achtel = g => ACHT[Math.round(((g % 360) + 360) % 360 / 45) % 8];
/* Richtung aus dem Namen: längste Wörter zuerst */
const NAMEN = [["nordost", "NO"], ["nordwest", "NW"], ["südost", "SO"], ["suedost", "SO"], ["südwest", "SW"], ["suedwest", "SW"],
  ["nord", "N"], ["süd", "S"], ["sued", "S"], ["ost", "O"], ["west", "W"], ["north", "N"], ["south", "S"], ["east", "O"]];
function ausName(n){
  const t = String(n || "").toLowerCase();
  for (const [w, r] of NAMEN) if (new RegExp(`(^|[^a-zäöü])${w}([^a-zäöü]|$)`).test(t)) return r;
  const k = String(n || "").match(/(?:^|[\s(\-])(NNO|NNE|ONO|ENE|OSO|ESE|SSO|SSE|SSW|WSW|WNW|NNW|NO|NE|SO|SE|SW|NW|N|S|O|E|W)(?:[\s)\-]|$)/);
  return k ? k[1].replace(/E/g, "O") : null;
}
async function hoehen(pts){
  const out = [];
  for (let i = 0; i < pts.length; i += 100){
    const t = pts.slice(i, i + 100);
    const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${t.map(p => p[0].toFixed(5)).join(",")}&longitude=${t.map(p => p[1].toFixed(5)).join(",")}`, { signal:AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error("Elevation " + r.status);
    out.push(...(await r.json()).elevation);
    if (i + 100 < pts.length) await new Promise(res => setTimeout(res, 11000)); /* Open-Meteo: höchstens ~600 Orte pro Minute */
  }
  return out;
}
async function hangrichtung(starts){
  const D = 180, pts = [];
  for (const o of starts){
    const dLat = D / 111320, dLon = D / (111320 * Math.cos(o.lat * Math.PI / 180));
    pts.push([o.lat + dLat, o.lon], [o.lat - dLat, o.lon], [o.lat, o.lon + dLon], [o.lat, o.lon - dLon]);
  }
  const h = await hoehen(pts);
  starts.forEach((o, k) => {
    const [n, s, e, w] = h.slice(k * 4, k * 4 + 4);
    if ([n, s, e, w].some(v => v == null)) return;
    const dx = (e - w) / (2 * D), dy = (n - s) / (2 * D);          /* Steigung nach Osten / Norden */
    const neig = Math.atan(Math.hypot(dx, dy)) * 180 / Math.PI;
    if (neig < 6) return;                                          /* zu flach: Richtung unsicher */
    const grad = (Math.atan2(-dx, -dy) * 180 / Math.PI + 360) % 360; /* talwärts */
    o.richt = achtel(grad); o.richtQ = "gelaende"; o.richtGrad = Math.round(grad); o.neigung = Math.round(neig);
  });
}
(async () => {
  let alt = null;
  try{
    const r = await fetch("https://pipoamchoche.ch/fliegen/fluggebiete.json", { signal:AbortSignal.timeout(15000) });
    if (r.ok){ alt = await r.json(); if (alt.v === VERSION && alt.gelaende && alt.geholt && Date.now() - new Date(alt.geholt) < 24 * 3600e3 && alt.orte && alt.orte.length){ fs.writeFileSync(ZIEL, JSON.stringify(alt)); return; } }
  }catch(e){}
  let orte;
  try{
    const r = await fetch("https://overpass-api.de/api/interpreter", { method:"POST", body:"data=" + encodeURIComponent(Q),
      headers:{ "Content-Type":"application/x-www-form-urlencoded", "User-Agent":"pipoamchoche.ch Gleitschirm (privat)" }, signal:AbortSignal.timeout(120000) });
    if (!r.ok) throw new Error("Overpass " + r.status);
    const d = await r.json();
    orte = (d.elements || []).map(e => {
      const t = e.tags || {}, lat = e.lat ?? (e.center && e.center.lat), lon = e.lon ?? (e.center && e.center.lon);
      const site = String(t["free_flying:site"] || "").toLowerCase();
      const typ = /takeoff|start/.test(site) ? "start" : /landing/.test(site) ? "landung" : /toplanding/.test(site) ? "landung" : "gebiet";
      return { lat:+(+lat).toFixed(5), lon:+(+lon).toFixed(5), n:(t.name || "").slice(0, 80), typ, ele:t.ele ? Math.round(parseFloat(t.ele)) : null,
        pg:t["free_flying:paragliding"] !== "no", hg:t["free_flying:hanggliding"] === "yes", richt:(t["free_flying:wind_direction"] || t.wind_direction || "").slice(0, 40) };
    }).filter(o => isFinite(o.lat) && isFinite(o.lon));
  }catch(e){
    if (!alt || !alt.orte || !alt.orte.length) throw e;
    console.log("Overpass nicht erreichbar, alte Liste:", e.message);
    orte = alt.orte.map(o => ({ ...o, richt:o.richtQ === "osm" ? o.richt : "", richtQ:undefined, richtGrad:undefined, neigung:undefined }));
  }
  for (const o of orte){
    if (o.richt){ o.richtQ = "osm"; continue; }
    const n = o.typ === "start" ? ausName(o.n) : null;
    if (n){ o.richt = n; o.richtQ = "name"; }
  }
  const ohne = orte.filter(o => o.typ === "start" && !o.richt);
  let gelaende = false;
  try{ await hangrichtung(ohne); gelaende = true; }catch(e){ console.log("Hangrichtung nicht berechnet:", e.message); }
  const st = orte.filter(o => o.typ === "start");
  console.log("Fluggebiete:", orte.length, "Starts:", st.length, "Richtung OSM/Name/Gelände:", ["osm", "name", "gelaende"].map(q => st.filter(o => o.richtQ === q).length).join("/"));
  fs.writeFileSync(ZIEL, JSON.stringify({ v:VERSION, gelaende, geholt:new Date().toISOString(), quelle:"© OpenStreetMap-Mitwirkende (ODbL), Gelände: Copernicus DEM über Open-Meteo", orte }));
})().catch(e => { console.log("Fluggebiete nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, '{"orte":[]}'); });
