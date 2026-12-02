// Lawinenbulletin für den Ski-Bereich (Pipo 2026-12-02): SLF (Schweiz) und Lawinenwarndienste der EAWS
// (Vorarlberg, Tirol/Südtirol/Trentino), alle im CAAMLv6-Format, dazu die Umrisse der Mikroregionen (regions.avalanches.org).
// Läuft beim Veröffentlichen alle 15 Minuten (tools/skidaten.sh). Ausgabe: site/ski/lawinen.json (klein, ohne Rohdaten).
const fs = require("fs");
const ZIEL = "site/ski/lawinen.json";
const QUELLEN = [
  { n:"SLF", url:"https://aws.slf.ch/api/bulletin/caaml/de/json", link:"https://www.slf.ch/de/lawinenbulletin-und-schneesituation/" },
  { n:"LWD Vorarlberg", url:"https://static.lawinen-warnung.eu/bulletins/latest/AT-08_de_CAAMLv6.json", link:"https://www.lawinen-warnung.eu/" },
  { n:"Lawinen.report (Tirol, Südtirol, Trentino)", url:"https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json", link:"https://lawinen.report/" },
];
const REGIONEN = ["CH", "LI", "AT-08", "AT-07", "IT-32-BZ"];
const STUFE = { low:1, moderate:2, considerable:3, high:4, very_high:5 };
const PROBLEM = { new_snow:"Neuschnee", wind_slab:"Triebschnee", persistent_weak_layers:"Altschnee", wet_snow:"Nassschnee", gliding_snow:"Gleitschnee", favourable_situation:"Günstige Situation", no_distinct_avalanche_problem:"Kein ausgeprägtes Lawinenproblem", cornices:"Wechten" };
const txt = s => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
const holen = async (url, art = "json") => { const r = await fetch(url, { signal:AbortSignal.timeout(40000), redirect:"follow", headers:{ "User-Agent":"pipoamchoche.ch ski" } }); if (!r.ok) throw new Error(r.status + " " + url); return art === "json" ? r.json() : r.text(); };

/* Polygone verkleinern: 3 Nachkommastellen (~100 m), doppelte Punkte weg, sehr nahe Punkte ausdünnen */
function klein(ring){
  const o = []; let l = null;
  for (const [x, y] of ring){ const p = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000];
    if (l && Math.abs(l[0] - p[0]) + Math.abs(l[1] - p[1]) < 0.0025) continue; o.push(p); l = p; }
  if (o.length && (o[0][0] !== o[o.length - 1][0] || o[0][1] !== o[o.length - 1][1])) o.push(o[0]);
  return o.length >= 4 ? o : null;
}
function geo(g){
  const polys = g.type === "MultiPolygon" ? g.coordinates : g.type === "Polygon" ? [g.coordinates] : [];
  return polys.map(p => p.map(klein).filter(Boolean)).filter(p => p.length);
}

(async () => {
  const out = { zeit:Date.now(), quellen:[], bulletins:[], regionen:{} };
  for (const q of QUELLEN){
    try{
      const j = await holen(q.url);
      const liste = j.bulletins || (Array.isArray(j) ? j : []);
      let n = 0;
      for (const b of liste){
        const dr = (b.dangerRatings || []).map(d => ({ st:STUFE[d.mainValue] || 0, zeit:d.validTimePeriod || "all_day",
          sub:(((d.customData || {}).CH || {}).subdivision) || null, h:d.elevation ? { u:d.elevation.lowerBound || null, o:d.elevation.upperBound || null } : null }));
        const pr = (b.avalancheProblems || []).map(p => ({ typ:p.problemType, n:PROBLEM[p.problemType] || p.problemType, st:STUFE[p.dangerRatingValue] || null,
          zeit:p.validTimePeriod || "all_day", asp:p.aspects || [], u:(p.elevation || {}).lowerBound || null, o:(p.elevation || {}).upperBound || null,
          kern:txt((((p.customData || {}).CH || {}).coreZoneText)), t:txt(p.comment) }));
        const akt = b.avalancheActivity || {}, sn = b.snowpackStructure || {}, tend = Array.isArray(b.tendency) ? b.tendency[0] : b.tendency;
        out.bulletins.push({ q:out.quellen.length, von:(b.validTime || {}).startTime, bis:(b.validTime || {}).endTime, pub:b.publicationTime || null, naechst:b.nextUpdate || null,
          reg:(b.regions || []).map(r => [r.regionID, r.name]), dr, pr,
          titel:txt(akt.highlights), akt:txt(akt.comment), decke:txt(sn.comment), tend:tend ? txt(tend.highlights || tend.comment) : "" });
        n++;
      }
      out.quellen.push({ n:q.n, link:q.link, anzahl:n });
      console.log(q.n + ":", n, "Bulletins");
    }catch(e){ console.log(q.n + " nicht geholt:", e.message); }
  }
  if (!out.bulletins.length){ console.log("kein Bulletin, behalte alte Datei"); process.exit(0); }
  /* Mikroregionen: nur die aktuell gültigen (ohne end_date) */
  for (const r of REGIONEN){
    try{
      const g = await holen(`https://regions.avalanches.org/micro-regions/${r}_micro-regions.geojson.json`);
      for (const f of g.features || []){ const p = f.properties || {}; if (p.end_date) continue; const k = geo(f.geometry || {}); if (k.length) out.regionen[p.id] = k; }
    }catch(e){ console.log("Regionen " + r + " nicht geholt:", e.message); }
  }
  fs.writeFileSync(ZIEL, JSON.stringify(out));
  console.log("lawinen.json", Math.round(fs.statSync(ZIEL).size / 1024), "KB,", Object.keys(out.regionen).length, "Regionen");
})();
