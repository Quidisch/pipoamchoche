// Offene Pisten und Anlagen der Skigebiete im Ski-Bereich (site/ski/skigebiete.js, Feld «wispo»).
// Quelle: Wintersportbericht von Schweiz Tourismus (snow.myswitzerland.com/schneebericht/<gebiet>/),
// die Bergbahnen melden dort über infosnow.ch. Gelesen wird nur die öffentliche Seite pro Gebiet
// (robots.txt erlaubt sie), höchstens einmal pro Stunde und nur tagsüber (6–19 Uhr):
// sonst bleibt die bisher veröffentlichte Fassung (pipoamchoche.ch/ski/pisten.json) stehen.
// Ausgabe: site/ski/pisten.json { zeit, gebiete:{ <id>: { q, akt, an, anT, km, kmT, zu, tal, talT, hsO, hsU, ls, info } } }
const fs = require("fs");
const ZIEL = "site/ski/pisten.json";
const B = "https://snow.myswitzerland.com/schneebericht/";
const ALT = "https://pipoamchoche.ch/ski/pisten.json";
const PAUSE = 55 * 60e3;

const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
const text = h => ent(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ")).replace(/[\s﻿]+/g, " ").trim();
const zahl = s => { const v = parseFloat(s); return isFinite(v) ? v : null; };
const stunde = (ms = Date.now()) => +new Intl.DateTimeFormat("de-CH", { timeZone:"Europe/Zurich", hour:"numeric", hour12:false }).format(new Date(ms));
const tagZH = ms => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Zurich" }).format(new Date(ms));
/* «02.12.2026, 14:39» (Schweizer Zeit) → ms */
function zeitpunkt(d, mo, y, h, mi){
  const utc = Date.UTC(+y, +mo - 1, +d, +h, +mi);
  const off = new Date(utc).toLocaleString("en-US", { timeZone:"Europe/Zurich", timeZoneName:"shortOffset" }).match(/GMT([+-]\d+)/);
  return utc - (off ? +off[1] : 1) * 3600e3;
}

/* Gebiete und ihre Seiten aus skigebiete.js (ES-Modul, darum per Muster gelesen) */
function gebiete(){
  const s = fs.readFileSync("site/ski/skigebiete.js", "utf8"), out = [];
  for (const m of s.matchAll(/\{\s*id:"([a-z0-9]+)"[^}]*?wispo:\[([^\]]*)\]/g))
    out.push([m[1], [...m[2].matchAll(/"([a-z0-9-]+)"/g)].map(x => x[1])]);
  return out;
}

function lesen(h){
  const t = text(h), g = {};
  if (/Station liefert keine aktuellen Daten/.test(t)) g.alt = true;
  let m;
  if ((m = /Aktualisierung: (\d\d)\.(\d\d)\.(\d{4}),? (\d\d):(\d\d)/.exec(t))) g.akt = zeitpunkt(m[1], m[2], m[3], m[4], m[5]);
  if ((m = /Anlagen \(heute offen\/total\) (\d+)\/(\d+)/.exec(t))){ g.an = +m[1]; g.anT = +m[2]; }
  if ((m = /Pisten \(heute offen\/total\) ([\d.]+)\/([\d.]+) km(?: Pistenzustand (.{2,40}?)(?= \d+\/\d+ Talabfahrten| Quelle | Anzahl | Key Value|$))?/.exec(t))){
    g.km = zahl(m[1]); g.kmT = zahl(m[2]);
    if (m[3]) g.zu = (/^(keine Meldung|sehr gut|ab \S+ offen|\S+)/.exec(m[3].trim()) || [])[1];
  }
  if ((m = /Talabfahrten \(heute offen \/ total\) (\d+)\/(\d+)/.exec(t))){ g.tal = +m[1]; g.talT = +m[2]; }
  if ((m = /Schneehöhe Pistengebiet oben (\d+) cm/.exec(t))) g.hsO = +m[1];
  if ((m = /Schneehöhe im Ort auf [\d']+ m ü\. M\. (\d+) cm/.exec(t))) g.hsU = +m[1];
  if ((m = /Letzter Schneefall Pistengebiet (\d\d\.\d\d\.\d{4})/.exec(t))) g.ls = m[1];
  /* Text der Bahnen (Beschreibung + Hinweisbox), ohne Links */
  const teile = [];
  for (const [re, nurBetrieb] of [[/<div class="LeadText--text">([\s\S]*?)<\/div>/, true], [/<div class="InfoBox--content">([\s\S]*?)<\/div>/, false]]){
    const x = re.exec(h);
    /* Beschreibung nur, wenn sie vom Betrieb erzählt (sonst ist es Werbetext) */
    if (x && nurBetrieb && !/Betrieb|geöffnet|öffne|offen|Saisonstart|starte|los!|geschlossen|Wochenend|Dezember|Januar|Februar|März|April/i.test(text(x[1]))) continue;
    if (x) teile.push(text(x[1].replace(/<a [^>]*>[\s\S]*?<\/a>/g, "§")).replace(/[^.!?§]*:\s*§/g, "").replace(/§/g, "").replace(/\s+([.,:])/g, "$1").trim());
  }
  let info = teile.filter(x => x.length > 3 && !/^Tagestip|keine aktuellen Daten/i.test(x)).join(" ").replace(/\s{2,}/g, " ");
  if (info.length > 260) info = info.slice(0, 250).replace(/\s+\S*$/, "") + " …";
  if (info) g.info = info;
  return g;
}

async function seite(slug){
  const r = await fetch(B + slug + "/", { headers:{ "User-Agent":"pipoamchoche.ch (privater Schneebericht, stuendlich)" }, signal:AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(r.status + " " + slug);
  return r.text();
}

(async () => {
  try{
    /* Höchstens einmal pro Stunde und nur tagsüber holen */
    let alt = null;
    try{
      const r = await fetch(ALT + "?t=" + Date.now(), { signal:AbortSignal.timeout(20000) });
      if (r.ok) alt = await r.json();
    }catch(e){ /* nichts veröffentlicht */ }
    const h = stunde(), frisch = alt && alt.zeit && Date.now() - alt.zeit < PAUSE;
    if (alt && alt.gebiete && (frisch || ((h < 6 || h >= 19) && Date.now() - alt.zeit < 14 * 3600e3)) && !process.env.PISTEN_IMMER){
      fs.writeFileSync(ZIEL, JSON.stringify(alt));
      console.log("pisten.json: Stand", Math.round((Date.now() - alt.zeit) / 60e3), "Min. alt, behalten");
      return;
    }
    const out = {};
    let fehler = 0;
    for (const [id, slugs] of gebiete()){
      let best = null;
      for (const s of slugs){
        try{
          const g = lesen(await seite(s));
          g.q = s;
          if (!best || (best.alt && !g.alt) || (!best.akt && g.akt)) best = g;
          if (!g.alt && g.an != null) break;
        }catch(e){ fehler++; console.log("  ", e.message); }
        await new Promise(r => setTimeout(r, 1000));
      }
      /* Nach Betriebsschluss melden manche Bahnen «0 offen»: dann die Zahlen vom Tag behalten */
      const vor = alt && alt.gebiete && alt.gebiete[id];
      if (best && !best.alt && best.an === 0 && best.akt && stunde(best.akt) >= 16 && vor && !vor.alt && vor.an > 0 && vor.akt && tagZH(vor.akt) === tagZH(best.akt))
        Object.assign(best, { an:vor.an, anT:vor.anT, km:vor.km, kmT:vor.kmT, tal:vor.tal, talT:vor.talT, zu:vor.zu, spaet:true });
      if (best) out[id] = best;
    }
    const n = Object.keys(out).length;
    if (n < (process.env.PISTEN_MIN ? +process.env.PISTEN_MIN : 10)) throw new Error("nur " + n + " Gebiete gelesen, " + fehler + " Fehler");
    fs.writeFileSync(ZIEL, JSON.stringify({ zeit:Date.now(), gebiete:out }));
    console.log("pisten.json", n, "Gebiete,", Object.values(out).filter(g => !g.alt && g.an != null).length, "mit aktuellem Bericht,", Math.round(fs.statSync(ZIEL).size / 1024), "KB");
  }catch(e){ console.log("Pistenbericht nicht geholt:", e.message); }
})();
