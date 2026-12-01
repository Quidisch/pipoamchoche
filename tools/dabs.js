// DABS (Daily Airspace Bulletin Switzerland, Skyguide) als JSON für den Gleitschirm-Bereich.
// Eingabe: Text aus «pdftotext -layout» für heute und morgen. Ausgabe auf stdout:
// { tage: [ { datum:"2026-12-01", version:"4", gebiete:[ { name, notam, von, bis, unten, oben, lat, lon, km, text, karte } ] } ] }
// Zeiten bleiben in UTC (wie im DABS), die Seite rechnet sie in Schweizer Zeit um.
const fs = require("fs");

const MONATE = { JAN:"01", FEB:"02", MAR:"03", APR:"04", MAY:"05", JUN:"06", JUL:"07", AUG:"08", SEP:"09", OCT:"10", NOV:"11", DEC:"12" };
const koord = (s, gradStellen) => {
  const v = s.slice(0, -1), g = +v.slice(0, gradStellen), m = +v.slice(gradStellen, gradStellen + 2), se = +v.slice(gradStellen + 2, gradStellen + 4);
  const r = g + m / 60 + se / 3600;
  return /[SW]$/.test(s) ? -r : r;
};
const hoehe = s => {
  s = s.trim();
  if (/^GND|^SFC/i.test(s)) return { m:0, txt:"Boden" };
  const fl = s.match(/FL\s*(\d+)/i); if (fl) return { m:Math.round(+fl[1] * 100 * 0.3048), txt:"FL" + fl[1] };
  const m = s.match(/(\d+)\s*m/i); if (m) return { m:+m[1], txt:m[1] + " m" };
  const ft = s.match(/(\d+)\s*ft/i); if (ft) return { m:Math.round(+ft[1] * 0.3048), txt:Math.round(+ft[1] * 0.3048) + " m" };
  return { m:null, txt:s };
};

const ZEILE = /^\s*!?\s*(\S+)\s+((?:\d{4}\s*-\s*\d{4}\s*)+?)\s{2,}(\S.*?)\s{2,}(\S.*?)\s{2,}(\d{6}[NS])\s+(\d{7}[EW])\s+([\d.]+)\s*KM\s*\/\s*[\d.]+\s*NM\s+(.*?)\s*!?\s*$/i;

function lesen(text){
  if (!text || !/DABS/.test(text)) return null;
  const d = text.match(/DABS Date:\s*(\d{4})\s+([A-Z]{3})\s+(\d{1,2})/);
  const ver = text.match(/Version\s+(\d+)/);
  const datum = d ? `${d[1]}-${MONATE[d[2]] || "01"}-${d[3].padStart(2, "0")}` : null;
  const gebiete = [];
  let karte = true, letztes = null, einzug = 0;
  for (const roh of text.split(/\r?\n/)){
    if (/Activities not shown on the DABS Chart/i.test(roh)){ karte = false; letztes = null; continue; }
    if (/Firings \/ AIP-Areas/i.test(roh)){ karte = true; letztes = null; continue; }
    const z = roh.match(ZEILE);
    if (z){
      const zeiten = [...z[2].matchAll(/(\d{4})\s*-\s*(\d{4})/g)].map(m => [m[1], m[2]]);
      letztes = { name:z[1], notam:"", zeiten, unten:hoehe(z[3]), oben:hoehe(z[4]), lat:+koord(z[5], 2).toFixed(4), lon:+koord(z[6], 3).toFixed(4), km:+z[7], text:z[8].trim(), karte };
      einzug = roh.indexOf(z[8].trim().slice(0, 12));
      gebiete.push(letztes);
      continue;
    }
    if (!letztes) continue;
    const t = roh.replace(/!\s*$/, "").trimEnd();
    if (!t.trim()){ continue; }
    const nr = t.match(/^\s*!?\s*([A-Z]\d{4}\/\d{2})\s*(.*)$/);
    if (nr && !letztes.notam){ letztes.notam = nr[1]; if (nr[2].trim() && t.indexOf(nr[2].trim()) >= einzug - 4) letztes.text += " " + nr[2].trim(); continue; }
    if (einzug && t.length > einzug && t.slice(0, einzug - 4).trim() === "") { letztes.text += " " + t.trim(); continue; }
    if (/^\s*(Page \d|Skyguide|KOSIF|Postfach|CH-8602|NOTAM-Nr|AIP-Area|Firing-Nr|UTC|or FL)/.test(t)) letztes = null;
  }
  return { datum, version: ver ? ver[1] : "", gebiete };
}

const tage = process.argv.slice(2).map(f => { try{ return lesen(fs.readFileSync(f, "utf8")); }catch(e){ return null; } }).filter(Boolean);
process.stdout.write(JSON.stringify({ tage }));
