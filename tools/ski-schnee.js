// Gemessene Schneehöhen der SLF-Stationen (IMIS, öffentlich, measurement-api.slf.ch) für den Ski-Bereich.
// Die Rohdaten (alle Stationen, 24 Std. halbstündlich) sind ~3 MB; hier bleibt pro Station nur das Nötige.
// Ausgabe: site/ski/schnee.json. Läuft beim Veröffentlichen alle 15 Minuten (tools/skidaten.sh).
const fs = require("fs");
const ZIEL = "site/ski/schnee.json";
const B = "https://measurement-api.slf.ch/public/api/imis/";
const holen = async u => { const r = await fetch(u, { signal:AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(r.status + " " + u); return r.json(); };
const r1 = v => v == null || !isFinite(v) ? null : Math.round(v * 10) / 10;
(async () => {
  try{
    const [st, me] = await Promise.all([holen(B + "stations"), holen(B + "measurements")]);
    const nach = {};
    for (const m of me) (nach[m.station_code] ||= []).push(m);
    const out = [];
    for (const s of st){
      const l = (nach[s.code] || []).filter(m => m.measure_date).sort((a, b) => a.measure_date < b.measure_date ? -1 : 1);
      if (!l.length) continue;
      const j = l[l.length - 1], t = Date.parse(j.measure_date);
      if (Date.now() - t > 12 * 3600e3) continue;
      const hs = l.filter(m => m.HS != null && m.HS >= 0);
      const hsJ = hs.length ? hs[hs.length - 1].HS : null;
      /* Veränderung der Schneehöhe in 24 Std. (≈ Neuschnee minus Setzung) */
      const alt = hs.find(m => t - Date.parse(m.measure_date) <= 24.5 * 3600e3);
      const max24 = hs.length ? Math.max(...hs.map(m => m.HS)) : null;
      const wind = l.filter(m => m.VW_30MIN_MEAN != null);
      const w = wind.length ? wind[wind.length - 1] : null;
      out.push({ id:s.code, n:s.label, lat:+s.lat.toFixed(4), lon:+s.lon.toFixed(4), alt:Math.round(s.elevation), kt:s.canton_code, typ:s.type, t,
        hs:r1(hsJ), d24:hsJ != null && alt ? r1(hsJ - alt.HS) : null, max24:r1(max24),
        ta:r1(j.TA_30MIN_MEAN), tss:r1(j.TSS_30MIN_MEAN), rh:r1(j.RH_30MIN_MEAN),
        w:w ? r1(w.VW_30MIN_MEAN * 3.6) : null, g:w && w.VW_30MIN_MAX != null ? r1(w.VW_30MIN_MAX * 3.6) : null, dir:w && w.DW_30MIN_MEAN != null ? Math.round(w.DW_30MIN_MEAN) : null });
    }
    if (!out.length) throw new Error("keine Messwerte");
    fs.writeFileSync(ZIEL, JSON.stringify({ zeit:Date.now(), stationen:out }));
    console.log("schnee.json", out.length, "Stationen,", Math.round(fs.statSync(ZIEL).size / 1024), "KB");
  }catch(e){ console.log("SLF-Stationen nicht geholt:", e.message); }
})();
