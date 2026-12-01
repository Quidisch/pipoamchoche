// Lufträume der Schweiz vom SHV (map.shv-fsvl.ch, offene GeoJSON-Schnittstelle V2) für den Gleitschirm-Bereich.
// Verkleinert (Koordinaten gerundet, nur nötige Angaben) nach site/gleitschirm/shv-luftraum.json.
const fs = require("fs");
const ZIEL = "site/gleitschirm/shv-luftraum.json";
const hoehe = h => { const a = h && h.Metric && h.Metric.Alt; if (!a) return ""; return a.Altitude === 0 && /AGL|GND/.test(a.Type) ? "Boden" : `${a.Altitude} ${a.Type}`; };
const rund = c => Array.isArray(c[0]) ? c.map(rund) : [+c[0].toFixed(4), +c[1].toFixed(4)];
(async () => {
  const r = await fetch("https://airspace.shv-fsvl.ch/api/v2/geojson/airspaces", { signal:AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  const features = (d.features || []).map(f => ({ type:"Feature",
    properties:{ Name:f.properties.Name, ASType:f.properties.ASType, Frequency:f.properties.Frequency || "", DABS:!!f.properties.DABS, HX:!!f.properties.HX,
      unten:hoehe(f.properties.Lower), oben:hoehe(f.properties.Upper), info:(f.properties.AdditionalInfos || "").slice(0, 300) },
    geometry:{ type:f.geometry.type, coordinates:rund(f.geometry.coordinates) } }));
  if (features.length < 50) throw new Error("zu wenige");
  fs.writeFileSync(ZIEL, JSON.stringify({ type:"FeatureCollection", features }));
})().catch(e => { console.log("SHV-Lufträume nicht geholt:", e.message); if (!fs.existsSync(ZIEL)) fs.writeFileSync(ZIEL, '{"type":"FeatureCollection","features":[]}'); });
