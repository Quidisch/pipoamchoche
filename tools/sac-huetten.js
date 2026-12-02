/* Bewartungskalender aller SAC-Hütten aus dem SAC-Tourenportal (sac-cas.ch, robots.txt erlaubt es)
   → site/biwak/sac-huetten.json. Je Hütte 12 Monate «Hütte bewartet» und «Schutzraum offen»
   (o = offen, t = teilweise, z = geschlossen). Dient zum Gegenprüfen des Reservationssystems und von OpenStreetMap
   (Pipo 2026-12-02: «immer gegenchecken»). Höchstens wöchentlich (tools/huetten.sh), langsam, Fehler stoppen nichts. */
const fs = require("fs");
const ZIEL = "site/biwak/sac-huetten.json";
const pause = ms => new Promise(r => setTimeout(r, ms));
const alt = tage => { try{ return Date.now() - Date.parse(JSON.parse(fs.readFileSync(ZIEL)).stand) > tage * 864e5; }catch(e){ return true; } };
const ent = s => s.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16)));
function kalender(html, label){
  const i = html.indexOf(`>${label}</dt>`); if (i < 0) return null;
  const teil = html.slice(i, html.indexOf("</dl>", i));
  const k = [...teil.matchAll(/m-info-table-calendar__item--(open|partially|closed)/g)].map(m => ({ open:"o", partially:"t", closed:"z" })[m[1]]);
  return k.length === 12 ? k.join("") : null;
}
(async () => {
  if (!alt(7) && !process.argv.includes("--alles")){ console.log("SAC-Hütten noch frisch"); return; }
  const aus = []; let leer = 0;
  for (let n = 1; n < 1000 && leer < 40; n++){
    const id = 2147000000 + n;
    let html = null;
    try{ const r = await fetch(`https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/${id}/`, { headers:{ "user-agent":"pipoamchoche.ch Biwak-Seite (statisch, wöchentlich)" } }); if (r.ok) html = await r.text(); }catch(e){}
    await pause(200);
    if (!html){ if (n > 250) leer++; continue; } leer = 0;
    const bew = kalender(html, "Hütte bewartet"); if (!bew) continue;
    /* Name aus «Zusatzinformationen <Name>» (Titel und h1 der Seite sind allgemein) */
    const t = ent((html.match(/Zusatzinformationen\s+([^<]+)<\/h3>/) || [])[1] || "").replace(/\s+/g, " ").trim();
    if (!t) continue;
    aus.push({ id, n:t, bew, schutz:kalender(html, "Schutzraum offen") });
  }
  if (aus.length > 100){ fs.mkdirSync("site/biwak", { recursive:true }); fs.writeFileSync(ZIEL, JSON.stringify({ stand:new Date().toISOString(), quelle:"SAC-Tourenportal", huetten:aus })); }
  console.log("SAC-Hütten:", aus.length, aus.slice(0, 5).map(x => `${x.n} ${x.e} ${x.bew}/${x.schutz}`).join(" · "));
})();
