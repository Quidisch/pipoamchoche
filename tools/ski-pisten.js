// Offene Pisten und Anlagen der Schweizer Skigebiete für den Ski-Bereich.
// Quelle: Wintersportbericht von Schweiz Tourismus (snow.myswitzerland.com, Daten der Bergbahnen über infosnow.ch).
// Es wird nur die öffentliche Übersichtsseite gelesen (robots.txt erlaubt sie), höchstens einmal pro Stunde:
// sonst bleibt die bisher veröffentlichte Fassung (pipoamchoche.ch/ski/pisten.json) stehen.
// Ausgabe: site/ski/pisten.json { zeit, gebiete:{ <marker>: { n, ort, km, kmT, zu, an, anT, st } } }
const fs = require("fs");
const ZIEL = "site/ski/pisten.json";
const B = "https://snow.myswitzerland.com/schneebericht/piste/";
const ALT = "https://pipoamchoche.ch/ski/pisten.json";
const PAUSE = 55 * 60e3;

const ent = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
const text = h => ent(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const zahl = s => { const v = parseFloat(s); return isFinite(v) ? v : null; };

async function seite(p){
  const r = await fetch(B + (p > 1 ? "?p=" + p : ""), { headers:{ "User-Agent":"pipoamchoche.ch (privater Schneebericht, stuendlich)" }, signal:AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(r.status + " Seite " + p);
  return r.text();
}

function zeilen(h){
  const out = [];
  const re = /<tr class="FilterGridTable--row" data-related-marker="([^"]+)">([\s\S]*?)<\/tr>/g;
  let m;
  while ((m = re.exec(h))){
    const r = m[2], g = { n:"", ort:"" };
    const t = /FilterGridTable--title"[^>]*>([\s\S]*?)<\/div>/.exec(r); if (t) g.n = text(t[1]);
    const o = /FilterGridTable--info">([\s\S]*?)<\/div>/.exec(r); if (o) g.ort = text(o[1]);
    const facts = [...r.matchAll(/<ul class="QuickFacts--info">([\s\S]*?)<\/ul>/g)].map(x => x[1]);
    for (const f of facts){
      const v = /QuickFacts--value">([\s\S]*?)<\/li>/.exec(f), c = /QuickFacts--content">([\s\S]*?)<\/li>/.exec(f);
      const wert = v ? text(v[1]) : "", inhalt = c ? text(c[1]) : "", st = (/QuickStatus ([a-z-]+)/.exec(f) || [])[1];
      let k;
      if (/^Pisten/.test(inhalt) && (k = /([\d.]+)\s*\/\s*([\d.]+)\s*km/.exec(wert))){
        g.km = zahl(k[1]); g.kmT = zahl(k[2]); g.st = st || null;
        g.zu = inhalt.replace(/^Pisten,?\s*/, "") || null;
      } else if (/Anlagen/.test(inhalt) && (k = /(\d+)\s*\/\s*(\d+)/.exec(wert))){
        g.an = +k[1]; g.anT = +k[2];
      }
    }
    out.push([m[1], g]);
  }
  return out;
}

(async () => {
  try{
    /* Höchstens einmal pro Stunde holen */
    try{
      const r = await fetch(ALT + "?t=" + Date.now(), { signal:AbortSignal.timeout(20000) });
      if (r.ok){
        const a = await r.json();
        if (a && a.zeit && Date.now() - a.zeit < PAUSE && a.gebiete && Object.keys(a.gebiete).length > 20){
          fs.writeFileSync(ZIEL, JSON.stringify(a));
          console.log("pisten.json: Stand", Math.round((Date.now() - a.zeit) / 60e3), "Min. alt, behalten");
          return;
        }
      }
    }catch(e){ /* nichts veröffentlicht: neu holen */ }
    const gebiete = {};
    let gesamt = null;
    for (let p = 1; p <= 12; p++){
      const h = await seite(p);
      const z = zeilen(h);
      if (gesamt == null){ const g = /von (\d+) Wintersport/.exec(h); gesamt = g ? +g[1] : null; }
      if (!z.length) break;
      for (const [k, g] of z) gebiete[k] = g;
      if (gesamt && p * 30 >= gesamt) break;
      await new Promise(r => setTimeout(r, 1500));
    }
    const n = Object.keys(gebiete).length;
    if (n < 20) throw new Error("nur " + n + " Gebiete gelesen");
    fs.writeFileSync(ZIEL, JSON.stringify({ zeit:Date.now(), gebiete }));
    console.log("pisten.json", n, "Gebiete,", Object.values(gebiete).filter(g => g.an != null).length, "mit Bericht,", Math.round(fs.statSync(ZIEL).size / 1024), "KB");
  }catch(e){ console.log("Pistenbericht nicht geholt:", e.message); }
})();
