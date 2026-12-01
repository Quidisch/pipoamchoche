// Start- und Landeplätze für Gleitschirme in der Schweiz aus OpenStreetMap (Overpass, ODbL).
// Höchstens einmal pro Tag neu geholt, sonst die veröffentlichte Datei weiterverwendet. Ausgabe: site/gleitschirm/fluggebiete.json
const fs = require("fs");
const ZIEL = "site/gleitschirm/fluggebiete.json";
const Q = `[out:json][timeout:90];area["ISO3166-1"="CH"][admin_level=2]->.ch;(nwr["sport"="free_flying"](area.ch);nwr["free_flying:site"](area.ch););out center tags;`;
(async () => {
  try{
    const r = await fetch("https://pipoamchoche.ch/gleitschirm/fluggebiete.json", { signal:AbortSignal.timeout(15000) });
    if (r.ok){ const alt = await r.json(); if (alt.geholt && Date.now() - new Date(alt.geholt) < 24 * 3600e3 && alt.orte && alt.orte.length){ fs.writeFileSync(ZIEL, JSON.stringify(alt)); return; } }
  }catch(e){}
  const r = await fetch("https://overpass-api.de/api/interpreter", { method:"POST", body:"data=" + encodeURIComponent(Q),
    headers:{ "Content-Type":"application/x-www-form-urlencoded", "User-Agent":"pipoamchoche.ch Gleitschirm (privat)" }, signal:AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error("Overpass " + r.status);
  const d = await r.json();
  const orte = (d.elements || []).map(e => {
    const t = e.tags || {}, lat = e.lat ?? (e.center && e.center.lat), lon = e.lon ?? (e.center && e.center.lon);
    const site = String(t["free_flying:site"] || "").toLowerCase();
    const typ = /takeoff|start/.test(site) ? "start" : /landing/.test(site) ? "landung" : /toplanding/.test(site) ? "landung" : "gebiet";
    return { lat:+(+lat).toFixed(5), lon:+(+lon).toFixed(5), n:(t.name || "").slice(0, 80), typ, ele:t.ele ? Math.round(parseFloat(t.ele)) : null,
      pg:t["free_flying:paragliding"] !== "no", hg:t["free_flying:hanggliding"] === "yes", richt:(t["free_flying:wind_direction"] || t.wind_direction || "").slice(0, 40) };
  }).filter(o => isFinite(o.lat) && isFinite(o.lon));
  console.log("Fluggebiete:", orte.length);
  fs.writeFileSync(ZIEL, JSON.stringify({ geholt:new Date().toISOString(), quelle:"© OpenStreetMap-Mitwirkende (ODbL)", orte }));
})().catch(e => { console.log("Fluggebiete nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, '{"orte":[]}'); });
