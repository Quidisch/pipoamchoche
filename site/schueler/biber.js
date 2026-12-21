/* Biber-Sprung (Pipo 7.12.): Rechtschreibspiel im Schülerbereich.
   Der Biber springt über Baumstämme zu seinem Bau. Auf jedem Stamm steht ein Lückenwort; die Kinder tippen die Lücke.
   Spannung: Stämme treiben ab (Zeit), Hecht ab Bach 2, Goldstamm (Leben/Bonus), Turbo ab 3 richtigen in Folge.
   Drei Bäche pro Spiel (Morgen, Abend, Nacht). Mit den Ästen (= richtige Wörter) wächst der Biberbau,
   und es gibt Kleider für den Biber. Alles bleibt auf dem Gerät (localStorage schueler.biber).
   Wörter: biber-woerter.js. Keine sichtbaren Lösungen: das richtige Wort erscheint erst nach einem Fehler, dann kommt ein neues. */
"use strict";
(() => {
const WL = window.BIBER_WOERTER || {};
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const KEY = "schueler.biber";
const save = () => LS.set(KEY, P);
let P = Object.assign({ best: {}, aeste: 0, stufe: 3, ton: true, an: {}, sterne: {} }, LS.get(KEY, {}) || {});
/* Pipo 18.12.: Sterne verdienen (Währung für die Läden, gezählt in ../schach/sterne.js):
   1 Stern für je 40 Äste (ASTSTERN) und pro Stufe einmal bis 3 Sterne (P.sterne {stufe: 0–3}):
   Bach 2 erreicht = 1, alle drei Bäche geschafft = 2, ohne ein Leben zu verlieren = 3. */
const ASTSTERN = 40;
const STERN = `<svg class="bb-sternic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
const stufenSterne = () => Object.values(P.sterne && typeof P.sterne === "object" ? P.sterne : {}).reduce((a, n) => a + Math.max(0, Math.min(3, Math.round(+n) || 0)), 0);
const meineSterne = () => Math.floor(Math.max(0, +P.aeste || 0) / ASTSTERN) + stufenSterne();
const sterneReihe = n => `<span class="bb-streihe" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(i => `<i class="${i <= n ? "an" : ""}">${STERN}</i>`).join("")}</span>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Stufen ---------- */
const STUFEN = { /* Pipo 7.12.: nur Themen aus dem Heft (Rechtschreiben Repetition 1-3). Pipo 11.12.: Gross/Klein (s4) in allen Stufen */
  1: { name: "Stufe 1", info: "k/ck, z/tz und Gross/Klein", zeit: 24, mix: [["s1", .8], ["s4", .2]] },
  2: { name: "Stufe 2", info: "dazu i/ie und s/ss", zeit: 17, mix: [["s2", .5], ["s1", .3], ["s4", .2]] },
  3: { name: "Stufe 3", info: "dazu doppelte Mitlaute (ff, tt, ll, nn, pp, mm)", zeit: 13, mix: [["s3", .4], ["s2", .25], ["s1", .15], ["s4", .2]] },
  /* Pipo 10.12.: zwei Stufen mehr – gleiche Heft-Themen, aber schneller und mit mehr Hechten */
  4: { name: "Stufe 4", info: "schneller, Hecht schon im 1. Bach, Gross/Klein, doppelte Äste", zeit: 10, hecht: 1, mal: 2, max: 100, schnell: .3, mix: [["s3", .35], ["s2", .25], ["s1", .2], ["s4", .2]] },
  5: { name: "Stufe 5", info: "Profi: sehr schnell, viele Hechte, Gross/Klein, dreifache Äste", zeit: 8, hecht: 2, mal: 3, max: 150, schnell: .3, fw: .25, mix: [["s3", .35], ["s2", .25], ["s1", .15], ["s4", .25]] },
  6: { name: "Stufe 6", info: "Meister: extrem schnell, nur 2 Leben, überall Hechte, Gross/Klein, vierfache Äste", zeit: 6, hecht: 3, mal: 4, max: 200, schnell: .25, fw: .35, leben: 2, mix: [["s3", .35], ["s2", .25], ["s1", .1], ["s4", .3]] } /* Pipo 10.12.: «Level 6 aber sehr schwer» */
};
const BAECHE = 3, STAEMME = 6;
const MOODS = [{ k: "morgen", t: "Morgen am Bach" }, { k: "abend", t: "Abendrot" }, { k: "nacht", t: "Nacht am Bach" }];
const ZULETZT = "schueler.biber.zuletzt";
const FALSCH = "schueler.biber.falsch"; /* Pipo 11.12.: { "Vorne|Lücke|Hinten": Anzahl } – falsch +1, richtig −1 */
const merkeFalsch = (x, d) => { if (!x) return; const f = LS.get(FALSCH, {}) || {}; const v = Math.max(0, Math.min(5, (f[x] || 0) + d)); if (v) f[x] = v; else delete f[x]; LS.set(FALSCH, f); };
function pool(stufe){
  const out = [], zuletzt = LS.get(ZULETZT, []) || [], falsch = LS.get(FALSCH, {}) || {};
  for (const [s, w] of STUFEN[stufe].mix){
    const all = Object.entries(WL[s] || {}).flatMap(([kat, xs]) => xs.map(x => ({ x, kat }))); shuffle(all);
    all.sort((a, b) => zuletzt.includes(a.x) - zuletzt.includes(b.x)); /* Pipo 10.12.: nicht immer die gleichen Wörter, zuerst die noch nicht gespielten */
    /* Pipo 11.12.: «häufig falsche öfter» – bis ein Drittel der Plätze für Wörter, die dieses Kind falsch geschrieben hat (mehr Fehler = eher) */
    const n = Math.round(w * 40), oft = all.filter(o => falsch[o.x] > 0).sort((a, b) => falsch[b.x] - falsch[a.x] || Math.random() - .5).slice(0, Math.ceil(n / 3));
    out.push(...oft, ...all.filter(o => !oft.includes(o)).slice(0, n - oft.length));
  }
  LS.set(ZULETZT, zuletzt.filter(x => !out.some(o => o.x === x)).concat(out.map(o => o.x)).slice(-200));
  return shuffle(out);
}
const parse = (x, kat) => { const [a = "", b = "", c = ""] = x.split("|"); return { pre: a, gap: b, suf: c, wort: a + b + c, kat, x }; };
/* Pipo 7.12.: oben immer ein Tipp zur Regel (nie die Lösung). Beispiele bewusst mit Wörtern, die nicht im Spiel vorkommen. */
const DOPPEL = "Klatsche die Silben: Hörst du nach einem kurzen Selbstlaut den Laut zweimal (Wel\u2011le), schreibst du ihn doppelt.";
const TIPPS = {
  "k oder ck": ["k oder ck?", "ck nur nach einem kurzen Selbstlaut. Nach l, n, r und nach einem langen Laut: k."],
  "z oder tz": ["z oder tz?", "tz nur nach einem kurzen Selbstlaut. Nach l, n, r, nach einem langen Laut und nach ei, au, eu: z."],
  "i oder ie": ["i oder ie?", "Langes i: meistens ie. Kurzes i: nur i."],
  "s oder ss": ["s oder ss?", "Nach einem kurzen Selbstlaut: ss (Klas\u2011se). Nach einem langen Laut: s (Ro\u2011se)."],
  "f oder ff": ["f oder ff?", DOPPEL], "t oder tt": ["t oder tt?", DOPPEL], "l oder ll": ["l oder ll?", DOPPEL],
  "n oder nn": ["n oder nn?", DOPPEL], "p oder pp": ["p oder pp?", DOPPEL], "m oder mm": ["m oder mm?", DOPPEL],
  "gross oder klein": ["Gross oder klein?", "Nomen schreibt man gross (der, die, das passt davor). Auch ein Verb mit das oder beim davor wird gross, und jeder Satz beginnt gross. Verben und Adjektive sonst klein. Achte auf die Umschalttaste!"]
};
const norm = t => String(t || "").trim().toLowerCase().replace(/\s+/g, "");

/* ---------- Spielzeiten (Pipo 7.12.: während der Schulzeit gesperrt, gleiche Zeitfenster wie der Adventskalender) ----------
   Spielen geht morgens 6.00–8.00, über Mittag 11.45–13.30 und ab Schulschluss bis Mitternacht
   (Mo/Fr ab 15.15, Di/Do ab 16.00, Mi ab 12.00, Sa/So ab 7.00). In den Weihnachtsferien (18.12. ab 15.00 bis 2.1.) den ganzen Tag.
   Ein angefangenes Spiel darf zu Ende gespielt werden; geprüft wird beim Öffnen und bei «Los». Zeit = Uhr des Geräts. */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]]; /* Index = getDay(), 0 = Sonntag */
const FENSTER = [[0, 8 * 60], [11 * 60 + 45, 13 * 60 + 30]]; /* Pipo 21.12.: auch über Nacht offen (vorher 6.00–8.00) */
/* Ausnahmen pro Tag (Jahr-Monat-Tag, Minuten). Pipo 10.12.2026: alle Spiele heute 10.10–11.40 offen, Biber dann auch ohne Passwort */
const EXTRA = { "2026-12-18": [[15 * 60, 24 * 60]], /* Pipo 18.12.: Ferien ab 15.00 */ "2026-12-11": [[11 * 60 + 45, 15 * 60 + 15]], /* Pipo 11.12. 13.51: alle Spiele bis 15.15 */ "2026-12-10": [[10 * 60 + 10, 11 * 60 + 40], [11 * 60 + 45, 14 * 60 + 50]] }; /* + Pipo 10.12. 13.48: bis 14.50 offen, ohne Passwort */
const tagKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const inExtra = (d = new Date()) => { const m = d.getHours() * 60 + d.getMinutes(); return (EXTRA[tagKey(d)] || []).some(f => m >= f[0] && m < f[1]); };
/* Pipo 18.12.: Weihnachtsferien ohne Sperrzeiten ab Fr 18.12. 15.00 (siehe EXTRA) bis und mit 2.1.; ab 3.1. wieder die üblichen Zeiten */
const ferien = d => window.istPipo?.() || (d.getMonth() === 11 && d.getDate() >= 19) || (d.getMonth() === 0 && d.getDate() <= 2);
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
/* Pipo 7.12.: Beim Öffnen steht, wie lange es noch offen ist und wann man morgen spielen kann.
   ENDE (von schueler.js, BIBER_BIS): danach gibt es das Spiel nicht mehr, also auch keine Zeiten mehr. */
let ENDE = null;
const tag0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
function fenster(d){ /* Zeitfenster eines Tages in Minuten: [[von, bis], …] */
  let l;
  if (ferien(d)) l = [[0, 24 * 60]];
  else { const ab = AB[d.getDay()];
    l = [...FENSTER, ...(EXTRA[tagKey(d)] || []), [ab[0] * 60 + ab[1], 24 * 60]].sort((a, b) => a[0] - b[0]).reduce((l, f) => {
      const z = l[l.length - 1]; if (z && f[0] <= z[1]) z[1] = Math.max(z[1], f[1]); else l.push([...f]); return l; }, []); }
  if (ENDE){ const e = Math.round((ENDE - tag0(d)) / 60000); l = l.filter(f => f[0] < e).map(f => [f[0], Math.min(f[1], e)]); }
  return l;
}
const bisText = m => m >= 24 * 60 ? "Mitternacht" : hm(m) + " Uhr";
function zeitenText(l){
  const t = l.map(f => f[0] === 0 && f[1] >= 24 * 60 ? "den ganzen Tag" : f[0] === 0 ? `bis ${hm(f[1])} Uhr` : f[1] >= 24 * 60 ? `von ${hm(f[0])} Uhr bis Mitternacht` : `von ${hm(f[0])} bis ${hm(f[1])} Uhr`);
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} und ${t[t.length - 1]}` : (t[0] || "");
}
const dauer = m => { const h = Math.floor(m / 60), r = m % 60;
  return [h ? `${h} ${h === 1 ? "Stunde" : "Stunden"}` : "", r ? `${r} ${r === 1 ? "Minute" : "Minuten"}` : ""].filter(Boolean).join(" und ") || "1 Minute"; };
function zeit(d = new Date()){
  const min = d.getHours() * 60 + d.getMinutes(), l = fenster(d);
  const jetzt = l.find(f => min >= f[0] && min < f[1]), n = l.find(f => f[0] > min);
  const lm = fenster(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
  /* Pipo 21.12.: über Nacht offen → abends läuft das Fenster bis zum Morgen weiter */
  const w = jetzt && jetzt[1] >= 24 * 60 && lm[0] && lm[0][0] === 0 && lm[0][1] < 24 * 60 ? lm[0][1] : 0;
  return { offen: !!jetzt, bis: jetzt ? (w ? "morgen " + hm(w) + " Uhr" : bisText(jetzt[1])) : "", rest: jetzt ? jetzt[1] - min + w : 0, naechst: n ? hm(n[0]) : "",
    zeiten: zeitenText(l), morgen: zeitenText(lm), letzter: !!ENDE && !lm.length, vorbei: !l.length || !!(ENDE && d >= ENDE) };
}
/* Zeile auf der Startseite: noch wie lange offen + morgen */
function uhrHTML(z){
  const morgen = z.morgen ? `<span>Morgen: ${esc(z.morgen)}</span>` : z.letzter ? `<span>Heute ist der letzte Tag. Danach ist das Spiel vorbei.</span>` : "";
  return `<b>Noch ${esc(dauer(z.rest))} offen</b><span>${/^morgen/.test(z.bis) ? "Bis" : "Heute bis"} ${esc(z.bis)}</span>${morgen}`;
}

/* ---------- Highscore (Pipo 7.12.): «Dein Rekord» (auf dem Gerät) und «Bester von allen» (Firestore) ----------
   Firestore-Sammlung biberRekord/{s1…s5} = { p: höchste Punktzahl }, ohne Namen, ohne Zeiten, ohne Anmeldung.
   Geschrieben wird mit «maximum», die Regeln (firestore.rules) erlauben nur höhere Punkte bis 1000. */
const FS_PROJ = "pipoamchoche", FS_KEY = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
const FS = `https://firestore.googleapis.com/v1/projects/${FS_PROJ}/databases/(default)/documents`;
const MAXP = 1000;
const ALLE = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
let alleGeladen = null;
function alleLaden(){
  /* Stufe 6 einzeln holen (Liste bleibt bei 5, sonst bräuchte es neue Regeln für alle Stufen) */
  return alleGeladen ||= Promise.all([fetch(`${FS}/biberRekord?pageSize=5&key=${FS_KEY}`).then(r => r.ok ? r.json() : {}), fetch(`${FS}/biberRekord/s6?key=${FS_KEY}`).then(r => r.ok ? r.json() : null).catch(() => null)]).then(([j, d6]) => {
    (j.documents || []).concat(d6 && d6.name ? [d6] : []).forEach(d => { const m = /\/s([1-6])$/.exec(d.name), f = d.fields?.p; if (m && f) ALLE[m[1]] = Math.min(MAXP, +(f.integerValue ?? 0) || 0); });
    if (ov && !G) start(); document.dispatchEvent(new Event("biber-rekord"));
  }).catch(() => {});
}
function alleMelden(stufe, pkt){
  pkt = Math.max(0, Math.min(MAXP, Math.round(pkt))); if (pkt <= ALLE[stufe]) return;
  ALLE[stufe] = pkt;
  fetch(`${FS}:commit?key=${FS_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: { document: `projects/${FS_PROJ}/databases/(default)/documents/biberRekord/s${stufe}`,
      fieldTransforms: [{ fieldPath: "p", maximum: { integerValue: String(pkt) } }] } }] }) }).catch(() => {});
}
const rekordText = s => `Dein Rekord: <b>${P.best[s] || 0}</b> · Bester von allen: <b>${Math.max(ALLE[s], P.best[s] || 0)}</b>`;

/* ---------- Belohnungen (Äste gesamt) ---------- */
/* Pipo 10.12.: dazu Skibrille, Skihelm, Ski, Skistöcke und Pfeife (Appenzeller «Lindauerli»). Nach «ab» sortiert lassen (naechstes). */
const KLEIDER = [
  { id: "muetze", n: "Zipfelmütze", ab: 20, slot: "kopf" },
  { id: "brille", n: "Sonnenbrille", ab: 50, slot: "auge" },
  { id: "skibrille", n: "Skibrille", ab: 70, slot: "auge" },
  { id: "tuch", n: "Halstuch", ab: 100, slot: "hals" },
  { id: "skihelm", n: "Skihelm", ab: 130, slot: "kopf" },
  { id: "ski", n: "Ski", ab: 150, slot: "fuss" },
  { id: "krone", n: "Krone", ab: 180, slot: "kopf" },
  { id: "stock", n: "Skistöcke", ab: 210, slot: "hand" },
  { id: "pfeife", n: "Pfeife", ab: 250, slot: "mund" },
  { id: "pulli", n: "Pullover", ab: 320, slot: "koerper" }, /* Pipo 10.12. */
  { id: "schwert", n: "Leuchtschwert", ab: 500, slot: "hand" }, /* Pipo 10.12.: Laserschwert ab 500 Ästen (eigene Zeichnung) */
  { id: "skiwelt", n: "Skiwelt", ab: 750, slot: "welt" }, /* Pipo 10.12.: ganze Welt im Winter mit Pisten und Skilift */
  { id: "board", n: "Snowboard", ab: 1000, slot: "fuss" }, /* Pipo 10.12. */
  { id: "schoggi", n: "Heisse Schoggi Melange", ab: 1100, slot: "hand" }, /* Pipo 10.12.: heisse Schokolade (Tasse mit Rahm) in der Hand */
  { id: "socke", n: "Socke am Schwanz", ab: 1200, slot: "schwanz" }, /* Pipo 10.12.: Socke über dem Schwanz */
  { id: "rundbrille", n: "Runde Brille", ab: 1200, slot: "auge" }, /* Pipo 10.12. */
  /* Pipo 11.12.: «Hallenbad mit Merch bei 1250» */
  { id: "hallenbad", n: "Hallenbad", ab: 1250, slot: "welt" },
  { id: "badekappe", n: "Badekappe", ab: 1260, slot: "kopf" },
  { id: "schwimmbrille", n: "Schwimmbrille", ab: 1280, slot: "auge" },
  { id: "fluegeli", n: "Schwimmflügeli", ab: 1300, slot: "arm" },
  { id: "badehose", n: "Badehose", ab: 1320, slot: "hose" },
  { id: "schwimmring", n: "Schwimmring", ab: 1350, slot: "ring" },
  { id: "badetuch", n: "Badetuch", ab: 1400, slot: "hals" },
  { id: "affe", n: "Lemur", ab: 1300, slot: "schulter" }, /* Pipo 10.12.: zuerst «kleiner Affe» 2000, dann «Lemur bei 1300» (id bleibt affe) */
  { id: "fancap", n: "FCSG-Fancap", ab: 1300, slot: "kopf" }, /* Pipo 10.12.: grün-weiss, ohne Vereinswappen */
  { id: "trikot", n: "FCSG-Trikot", ab: 1500, slot: "koerper" }, /* Pipo 10.12.: grün-weiss, ohne Vereinswappen */
  { id: "spange", n: "Zahnspange", ab: 1600, slot: "zaehne" }, /* Pipo 10.12. */
  { id: "tablet", n: "Tablet", ab: 1800, slot: "hand" }, /* Pipo 10.12.: eigene Zeichnung, ohne Marke */
  { id: "affe2", n: "Kleiner Affe", ab: 2000, slot: "schulter" }, /* Pipo 10.12.: Affe zusätzlich wieder bei 2000 */
  { id: "duo", n: "Lemur und Affe", ab: 2000, slot: "schulter" }, /* Pipo 10.12.: «bei 2000 zusätzlich Lemur und Affe» */
  { id: "fahne", n: "FCSG-Fahne", ab: 1800, slot: "hand" }, /* Pipo 10.12.: grün-weiss, ohne Vereinswappen */
  { id: "weltraum", n: "Weltraumwelt", ab: 2050, slot: "welt" }, /* Pipo 10.12.: Welt im Weltall mit Planeten, Sternen und Rakete */
  { id: "ufo", n: "UFO", ab: 2100, slot: "fuss" }, /* Pipo 10.12.: der Biber sitzt im UFO */
  { id: "floete", n: "Querflöte", ab: 2300, slot: "mund" }, /* Pipo 11.12. */
  { id: "auto", n: "Sportwagen", ab: 2500, slot: "fuss" } /* Pipo 10.12.: «Auto Lamborghini» – eigene Zeichnung, ohne Marke/Logo */,
  /* Pipo 10.12.: «ab 3000 Merch für F1, Formel-1-Hintergrund und 5 verschiedene Autos» – eigene Zeichnungen, keine Teams/Logos */
  { id: "nuss", n: "Haselnuss", ab: 2550, slot: "hand" }, /* Pipo 10.12.: «Haselnuss wie in Ice Age» (Pipo schrieb 25050 → 2550 angenommen), eigene Zeichnung */
  { id: "stadion", n: "FCSG-Stadion", ab: 3000, slot: "welt" }, /* Pipo 10.12.: Stadionwelt grün-weiss, eigene Zeichnung ohne Wappen */
  /* Pipo 11.12.: «Fussball-Merch bei der Fussballwelt» (Stadion 3000), eigene Zeichnungen ohne Wappen */
  { id: "fussball", n: "Fussball", ab: 3050, slot: "ball" },
  { id: "fussballschuhe", n: "Fussballschuhe", ab: 3100, slot: "schuhe" },
  { id: "fanschal", n: "Fan-Schal", ab: 3150, slot: "hals" },
  { id: "torwart", n: "Torwarthandschuhe", ab: 3250, slot: "arm" },
  { id: "binde", n: "Captain-Binde", ab: 3350, slot: "binde" },
  { id: "f1cap", n: "Rennkappe", ab: 3000, slot: "kopf" },
  { id: "f1welt", n: "Rennstrecke", ab: 3200, slot: "welt" },
  { id: "rennbrille", n: "Rennbrille", ab: 3300, slot: "auge" }, /* Pipo 10.12. */
  { id: "f1rot", n: "Rennwagen Rot", ab: 3400, slot: "fuss" },
  { id: "f1jacke", n: "Teamjacke", ab: 3600, slot: "koerper" },
  { id: "f1silber", n: "Rennwagen Silber", ab: 3900, slot: "fuss" },
  { id: "flagge", n: "Zielflagge", ab: 4200, slot: "hand" },
  { id: "f1orange", n: "Rennwagen Orange", ab: 4500, slot: "fuss" },
  /* Pipo 10.12.: «Surfstrand bei 4200 mit Equipment bis 4800» */
  { id: "surfwelt", n: "Surfstrand", ab: 4200, slot: "welt" },
  { id: "hawaii", n: "Hawaiihemd", ab: 4300, slot: "koerper" },
  { id: "kette", n: "Blumenkette", ab: 4400, slot: "hals" },
  { id: "strohhut", n: "Strohhut", ab: 4500, slot: "kopf" },
  { id: "kokos", n: "Kokosnuss-Drink", ab: 4600, slot: "hand" },
  { id: "surfbrett", n: "Surfbrett", ab: 4800, slot: "fuss" },
  { id: "f1helm", n: "Rennhelm", ab: 4800, slot: "kopf" },
  { id: "f1blau", n: "Rennwagen Blau", ab: 5200, slot: "fuss" },
  /* Pipo 10.12.: «bei 5000 Alpstein-Hintergrund mit Sepp als neues Tier und Wandergegenstände» */
  { id: "alpwelt", n: "Alpstein", ab: 5000, slot: "welt" },
  { id: "wanderhut", n: "Wanderhut", ab: 5100, slot: "kopf" },
  { id: "rucksack", n: "Rucksack", ab: 5200, slot: "ruecken" },
  { id: "wanderstock", n: "Wanderstock", ab: 5300, slot: "hand" },
  { id: "wanderschuhe", n: "Wanderschuhe", ab: 5400, slot: "schuhe" },
  { id: "feldstecher", n: "Feldstecher", ab: 5500, slot: "hals" },
  { id: "karohemd", n: "Karohemd", ab: 5600, slot: "koerper" },
  { id: "pokal", n: "Siegerpokal", ab: 5600, slot: "hand" },
  { id: "tennis", n: "Tennis Sandplatz", ab: 6500, slot: "welt" },
  { id: "tennishart", n: "Tennis Hartplatz", ab: 7300, slot: "welt" }, /* Pipo 11.12.: «Hartplatz und Rasenplatz bei Tennis» */
  { id: "tennisrasen", n: "Tennis Rasenplatz", ab: 7600, slot: "welt" }, /* Pipo 11.12.: «noch eine Tenniswelt» */
  /* Pipo 11.12.: Tennissachen zur Tenniswelt */
  { id: "schlaeger", n: "Tennisschläger", ab: 6600, slot: "hand" },
  { id: "tball", n: "Tennisball", ab: 6700, slot: "ball" },
  { id: "stirnband", n: "Stirnband", ab: 6800, slot: "stirn" },
  { id: "schweissband", n: "Schweissband", ab: 6900, slot: "arm" },
  { id: "turnschuhe", n: "Turnschuhe", ab: 7000, slot: "schuhe" },
  { id: "tennisbrille", n: "Tennisbrille", ab: 7100, slot: "auge" }, /* Pipo 11.12. */
  { id: "tennisshirt", n: "Tennisshirt", ab: 7200, slot: "koerper" },
  { id: "tschale", n: "Siegerschale", ab: 7500, slot: "hand" },
  { id: "f1gruen", n: "Rennwagen Grün", ab: 5700, slot: "fuss" }, /* Pipo 11.12. */
  { id: "tjacke", n: "Tennis-Teamjacke", ab: 7900, slot: "koerper" },
  /* Pipo 11.12.: Unterwasser-Welt ab 8000 mit Tauchsachen */
  { id: "meer", n: "Unterwasser", ab: 8000, slot: "welt" },
  { id: "taucherbrille", n: "Taucherbrille", ab: 8100, slot: "auge" },
  { id: "schnorchel", n: "Schnorchel", ab: 8200, slot: "mund" },
  { id: "flossen", n: "Flossen", ab: 8400, slot: "schuhe" },
  { id: "tauchflasche", n: "Tauchflasche", ab: 8600, slot: "ruecken" },
  { id: "uboot", n: "U-Boot", ab: 9000, slot: "fuss" }, /* Pipo 11.12.: «wertvolle rote und grüne Tennis-Teamjacke erst bei 7900» */
  { id: "f1gold", n: "Goldener Rennwagen", ab: 6000, slot: "fuss" }
];
const BAU = [0, 20, 60, 120, 200]; /* Stufe des Biberbaus */
const bauStufe = n => BAU.filter(b => n >= b).length - 1;
const KATEGORIEN = [["Kopf", ["kopf"]], ["Brillen", ["auge"]], ["Kleider", ["koerper", "hals", "schwanz", "zaehne"]], ["Wandern & Sport", ["ruecken", "schuhe", "stirn", "arm", "ball", "binde"]], ["Baden", ["hose", "ring"]], ["In der Hand", ["hand", "mund"]], ["Tiere", ["schulter"]], ["Fahrzeuge & Bretter", ["fuss"]]];
KLEIDER.sort((a, b) => a.ab - b.ab); /* naechstes() braucht die Reihenfolge */
const naechstes = n => { const k = KLEIDER.find(k => n < k.ab), b = BAU.find(b => n < b);
  const z = Math.min(k ? k.ab : Infinity, b ?? Infinity); if (!isFinite(z)) return null;
  return { ab: z, was: k && k.ab === z ? k.n : "grösserer Biberbau" }; };
const traegt = () => KLEIDER.filter(k => P.aeste >= k.ab && P.an[k.id]);

/* ---------- Zeichnungen ---------- */
/* Pipo 10.12.: UFO, der Biber sitzt klein unter der Glaskuppel */
const UFO = `<g class="bb-ufo"><path d="M14 56q0-54 36-54q36 0 36 54z" fill="#bfe8ff" opacity=".3" stroke="#e6f7ff" stroke-width="1.4"/><path d="M24 30q6-16 22-19" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>
  <ellipse cx="50" cy="61" rx="49" ry="12" fill="#9aa6b2" stroke="#56616c" stroke-width="1.2"/><ellipse cx="50" cy="56.5" rx="38" ry="5.5" fill="#c9d3dc"/><path d="M5 63q45 12 90 0" stroke="#6b7782" stroke-width="1.2" fill="none"/>
  ${[12, 28, 50, 72, 88].map((x, i) => `<circle class="bb-ufolicht" cx="${x}" cy="${i % 4 ? 66 : 64}" r="2.6" fill="${["#ff5a5a", "#ffd34d", "#6dff9a", "#5ac8ff", "#ff8af0"][i]}" style="animation-delay:${i * .18}s"/>`).join("")}
  <path d="M38 72l-6 7M62 72l6 7" stroke="#56616c" stroke-width="2" stroke-linecap="round"/><path d="M40 73h20l8 7H32z" fill="#fff59c" opacity=".3"/></g>`;
/* Pipo 11.12.: U-Boot, der Biber sitzt klein in der Glaskuppel */
const UBOOT = `<g class="bb-uboot"><circle cx="52" cy="36" r="19" fill="#bfe8ff" opacity=".28" stroke="#e6f7ff" stroke-width="1.4"/><path d="M40 24q5-8 14-9" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>
  <path d="M74 40V24h6" stroke="#5c6370" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="78" y="21.6" width="6" height="4.4" rx="1" fill="#5c6370"/>
  <path d="M8 60q0-14 22-14h46q22 0 22 14t-22 14H30Q8 74 8 60z" fill="#f2c200" stroke="#9a7a00" stroke-width="1.2"/><path d="M14 56q16-6 72-4" stroke="#fff3b0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
  ${[42, 58, 74].map(x => `<circle cx="${x}" cy="62" r="4.2" fill="#3fc1d9" stroke="#5c6370" stroke-width="1.6"/><path d="M${x - 2} 60.4q1.4-1.6 3.4-1" stroke="#fff" stroke-width=".8" fill="none"/>`).join("")}
  <path d="M8 60l-5-6v12z" fill="#e2412b" stroke="#7a2a1a" stroke-width=".8"/><g class="bb-propeller"><ellipse cx="2" cy="60" rx="1.6" ry="6" fill="#9aa1ab"/></g>
  ${[0, 1, 2].map(i => `<circle class="bb-ublase" style="animation-delay:${i * .6}s" cx="0" cy="58" r="${1.6 + i * .5}" fill="none" stroke="#e6f7ff" stroke-width=".8"/>`).join("")}</g>`;
/* Pipo 10.12.: 5 verschiedene Rennwagen (eigene Zeichnung, keine echten Teams) – Biber sitzt im offenen Cockpit */
const rennwagen = (c1, c2, c3, nr, extra = "") => {
  const rad = x => `<circle cx="${x}" cy="69" r="9.6" fill="#18181d"/><circle cx="${x}" cy="69" r="7.4" fill="none" stroke="${c3}" stroke-width="1.1"/><circle cx="${x}" cy="69" r="5.6" fill="#2d2d35"/><circle cx="${x}" cy="69" r="2.2" fill="#9aa1ab"/>`;
  return `<g class="bb-f1auto"><path d="M1 43h13v5H1z" fill="${c2}" stroke="#1d1d24" stroke-width=".8"/><path d="M1.6 41v17" stroke="#1d1d24" stroke-width="2.2"/><path d="M9 48l4 11" stroke="#1d1d24" stroke-width="2"/>
  <path d="M4 69L6 61Q8 57 15 57L30 57Q34 51 41 51L41 60L62 60Q67 58 75 59L95 63.4Q99 64.6 98 67.6L96 70H4z" fill="${c1}" stroke="#1d1d24" stroke-width=".9" stroke-linejoin="round"/>
  <path d="M22 63Q24 59.4 32 59.4L64 61.6L62 66.6H22z" fill="#000" opacity=".22"/><path d="M8 64.4L96 66.6" stroke="${c2}" stroke-width="2.2"/><path d="M34 54.4L41 52.6" stroke="${c2}" stroke-width="1.6"/>
  <path d="M41 55Q51 45 62 58" stroke="#26262c" stroke-width="2" fill="none"/>
  <circle cx="25" cy="60.6" r="3.9" fill="#fff" stroke="#1d1d24" stroke-width=".6"/><text x="25" y="62.5" font-family="Arial,sans-serif" font-weight="900" font-size="5.2" fill="#1d1d24" text-anchor="middle">${nr}</text>
  <path d="M90 68.6L100 67.4V72.6H90z" fill="${c2}" stroke="#1d1d24" stroke-width=".8"/>${extra}${rad(17)}${rad(84)}</g>`;
};
const F1AUTO = {
  f1rot: rennwagen("#d71f26", "#f5f5f5", "#f2c200", 1),
  f1silber: rennwagen("#c3c9d1", "#13b5a6", "#e2412b", 2, `<path d="M44 63L80 64.6" stroke="#2b2f36" stroke-width="1.4"/>`),
  f1orange: rennwagen("#ff8a00", "#1f6fd1", "#fff", 3),
  f1blau: rennwagen("#1b2a66", "#e2412b", "#f2c200", 4, `<path d="M46 62.4L86 64.4" stroke="#f2c200" stroke-width="1.2"/>`),
  f1gruen: rennwagen("#0f7a3a", "#f2c200", "#fff", 6, `<path d="M46 62.4L86 64.4" stroke="#fff" stroke-width="1.2"/>`),
  f1gold: rennwagen("#e1b12c", "#1d1d24", "#fff3b0", 5, `<path d="M50 61.6l1.4 2 1.4-2-1.4-1.6zM70 62.4l1 1.4 1-1.4-1-1.2z" fill="#fff"/><path d="M12 59q20-2 26-4" stroke="#fff3b0" stroke-width="1.2" fill="none" stroke-linecap="round"/>`)
};
/* Pipo 10.12.: ab 4000 Ästen kann man zwischen Biber und Otter wählen (P.tier) */
const OTTER_AB = 4000;
const LEMUR = `<g class="bb-affe"><path d="M40 34q-17 3-17-11q0-9 8-11" stroke="#8e8e94" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M40 34q-17 3-17-11q0-9 8-11" stroke="#26262b" stroke-width="3.4" fill="none" stroke-dasharray="2.6 2.6"/><ellipse cx="46" cy="28" rx="7" ry="8" fill="#8e8e94"/><ellipse cx="47" cy="30" rx="4" ry="5" fill="#ecebe6"/><path d="M41 33q-2 5 2 6M51 33q3 4 6 2" stroke="#7a7a82" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M40.5 14l-2.4-6.4 6 3.4zM52.5 14l2.4-6.4-6 3.4z" fill="#6f6f76"/><circle cx="46.5" cy="17" r="7" fill="#8e8e94"/><path d="M40.6 15q5.9-3.4 11.8 0q0 7-5.9 9.4q-5.9-2.4-5.9-9.4z" fill="#f2f0ea"/><ellipse cx="44.3" cy="16.4" rx="2.2" ry="2" fill="#26262b"/><ellipse cx="48.7" cy="16.4" rx="2.2" ry="2" fill="#26262b"/><circle cx="44.3" cy="16.4" r="1.3" fill="#f2a516"/><circle cx="48.7" cy="16.4" r="1.3" fill="#f2a516"/><circle cx="44.3" cy="16.4" r=".55" fill="#111"/><circle cx="48.7" cy="16.4" r=".55" fill="#111"/><path d="M45.6 21.4h1.8l-.9 1.3z" fill="#1d1d1d"/></g>`;
const AFFE = `<g class="bb-affe"><path d="M38 34q-12 2-12-8q0-6 5-6" stroke="#6b4423" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="28" rx="7" ry="8" fill="#7a4a24"/><ellipse cx="47" cy="30" rx="4" ry="5" fill="#c9965e"/><path d="M41 33q-2 5 2 6M51 33q3 4 6 2" stroke="#7a4a24" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="15" r="3" fill="#7a4a24"/><circle cx="40" cy="15" r="1.6" fill="#e0b080"/><circle cx="53" cy="15" r="3" fill="#7a4a24"/><circle cx="53" cy="15" r="1.6" fill="#e0b080"/><circle cx="46.5" cy="17" r="7" fill="#7a4a24"/><ellipse cx="47" cy="19" rx="5" ry="4.4" fill="#e0b080"/><circle cx="45" cy="17.2" r="1.1" fill="#1d120b"/><circle cx="49" cy="17.2" r="1.1" fill="#1d120b"/><path d="M45 21q2 1.5 4 0" stroke="#5a3218" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
const istOtter = () => P.tier === "otter" && P.aeste >= OTTER_AB;
const SEPP_AB = 5000;
const istSepp = () => P.tier === "sepp" && P.aeste >= SEPP_AB;
const seppSVG = s => s /* Pipo 10.12.: Steinbock Sepp aus dem Alpstein-Spiel als Tier */
  .replace(/<g class="bb-tail">.*?<\/g>(?=\s*<g class="bb-body">)/s, '<g class="bb-tail"></g>')
  .replace('<ellipse cx="46" cy="52" rx="24" ry="19" fill="#8b5a2b"/><ellipse cx="52" cy="57" rx="14" ry="11" fill="#b07a45"/>', '<g transform="translate(39 66.5) scale(1.66)"><g class="ab-sbeine"><path d="M-11 -9v13M-5 -9v13M7 -9v13M12 -9v13" stroke="#4e3d2f" stroke-width="3.6" stroke-linecap="round"/><path d="M-11 3v1.5M-5 3v1.5M7 3v1.5M12 3v1.5" stroke="#211a14" stroke-width="3.8" stroke-linecap="round"/></g><path d="M-17 -19q-4-1-5 3" stroke="#4e3d2f" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-17" rx="17.5" ry="10" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.4"/><path d="M-12 -10q12 5 24 0" stroke="#d9c6ad" stroke-width="3" fill="none" stroke-linecap="round"/></g>')
  .replace('<ellipse cx="40" cy="70" rx="9" ry="4" fill="#5d3a1f"/><ellipse cx="60" cy="70" rx="8" ry="4" fill="#5d3a1f"/>', "")
  .replace('<circle cx="70" cy="30" r="15" fill="#8b5a2b"/><circle cx="62" cy="17" r="4.5" fill="#6b4423"/><circle cx="62" cy="17" r="2" fill="#4a2f1a"/>', '<g transform="translate(39 66.5) scale(1.66)"><path d="M14 -44q-12-6-20 4q4-9 12-8q6 1 10 8z" fill="#7a6650" stroke="#4e3d2f" stroke-width="1.2"/><path d="M17 -27q-9-21 -25-16" stroke="#6e5c48" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M17 -27q-9-21 -25-16" stroke="#cbb89c" stroke-width="5" fill="none" stroke-dasharray="1.3 3.2"/><path d="M10 -21l6-9q5-3 9 1l4 9q0 4-5 4h-7z" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.3"/><path d="M12 -26l-7 2 6 3z" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.1"/><circle cx="20" cy="-24" r="1.7" fill="#211a14"/><path d="M23 -12q-1 7-5 8q0-6 1-8z" fill="#4e3d2f"/><circle cx="27.5" cy="-15.5" r="1.1" fill="#211a14"/></g>')
  .replace('<ellipse cx="82" cy="34" rx="7" ry="6" fill="#b07a45"/><ellipse cx="87" cy="30" rx="3" ry="2.4" fill="#2b1a10"/>', "")
  .replace('<rect x="80" y="38" width="6" height="7" rx="1" fill="#fffaf0" stroke="#2b1a10" stroke-width="1"/><path d="M83 38v7" stroke="#2b1a10" stroke-width=".8"/>', "")
  .replace(/<g class="bb-eye">.*?<\/g>/, "").replace('<path d="M86 35l9-2M86 37l9 2" stroke="#2b1a10" stroke-width=".7"/>', "")
  .replace(/<ellipse cx="66" cy="56" rx="5" ry="3.4" fill="#6b4423"\/>/, "");
/* Pipo 11.12.: Schneeleopard ab 3000 Ästen als Tier */
const LEO_AB = 3000;
const istLeo = () => P.tier === "leo" && P.aeste >= LEO_AB;
const rosette = (x, y, r = 2.2) => `<g transform="translate(${x} ${y})"><path d="M${-r} 0a${r} ${r} 0 1 1 ${r} ${r}" stroke="#4a4a50" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle r="${r * .35}" fill="#4a4a50" opacity=".8"/></g>`;
const leoSVG = s => s
  .replace(/<g class="bb-tail">.*?<\/g>(?=\s*<g class="bb-body">)/s, '<g class="bb-tail"><path d="M30 58q-24 6-26-12q-1-12 10-13" stroke="#d6d1c4" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M30 58q-24 6-26-12q-1-12 10-13" stroke="#4a4a50" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-dasharray="2.4 6"/></g>')
  .replace('<ellipse cx="52" cy="57" rx="14" ry="11" fill="#b07a45"/>', `<ellipse cx="52" cy="57" rx="14" ry="11" fill="#b07a45"/>${[[30, 44], [38, 38], [47, 36], [34, 53], [26, 56], [42, 46], [58, 40], [64, 47]].map(([x, y]) => rosette(x, y)).join("")}`)
  .replace('<circle cx="70" cy="30" r="15" fill="#8b5a2b"/>', `<circle cx="70" cy="30" r="15" fill="#8b5a2b"/>${[[63, 24, 1.4], [66, 18.6, 1.2], [60, 31, 1.5], [70, 16.4, 1]].map(([x, y, r]) => rosette(x, y, r)).join("")}`)
  .replace('<circle cx="62" cy="17" r="4.5" fill="#6b4423"/><circle cx="62" cy="17" r="2" fill="#4a2f1a"/>', '<circle cx="61" cy="18" r="4.4" fill="#d6d1c4" stroke="#4a4a50" stroke-width=".9"/><circle cx="61" cy="18" r="2.2" fill="#e8c8c0"/>')
  .replace(/<rect x="80" y="38" width="6" height="7" rx="1" fill="#fffaf0" stroke="#2b1a10" stroke-width="1"\/><path d="M83 38v7" stroke="#2b1a10" stroke-width=".8"\/>/, '<path d="M83.6 34.4v3M80 39q1.8 1.8 3.6-1.6q1.8 3.4 3.6 1.6" stroke="#4a4a50" stroke-width="1" fill="none" stroke-linecap="round"/>')
  .replace('<ellipse cx="87" cy="30" rx="3" ry="2.4" fill="#2b1a10"/>', '<path d="M84.4 30.4h4.6l-2.3 3z" fill="#c98a8a" stroke="#4a4a50" stroke-width=".6"/>')
  .replace('<circle cx="74" cy="25" r="3.2" fill="#1d120b"/>', '<circle cx="74" cy="25" r="3.2" fill="#9fc7b0"/><ellipse cx="74" cy="25" rx="1.1" ry="2.6" fill="#1d120b"/>')
  .replace(/#8b5a2b/g, "#d6d1c4").replace(/#b07a45/g, "#f4f1ea").replace(/#5d3a1f/g, "#b9b2a4").replace(/#6b4423/g, "#8a857a")
  .replace('<path d="M86 35l9-2M86 37l9 2"', '<path d="M86 34l10-3M86 36l11 0M86 38l10 3"');
const biberSVG = kl => { const s = tierSVG(kl); return istLeo() ? leoSVG(s) : istSepp() ? seppSVG(s) : istOtter() ? s
  .replace(/<ellipse cx="17" cy="60" rx="17" ry="7" fill="#4a2f1a"\/><path d="M5 57l22 6M8 63l20-7M12 55l8 11M20 54l3 12" stroke="#6b4423" stroke-width="1.2"\/>/, '<path d="M32 54q-14-1-30 11q-2 2 1 2q16-2 31-6z" fill="#5a3d28"/><path d="M28 56q-10 1-20 7" stroke="#7a5638" stroke-width="1.2" fill="none" stroke-linecap="round"/>')
  .replace(/<rect x="80" y="38" width="6" height="7" rx="1" fill="#fffaf0" stroke="#2b1a10" stroke-width="1"\/><path d="M83 38v7" stroke="#2b1a10" stroke-width=".8"\/>/, '<path d="M80.4 39.4q2.6 2.4 5.2 0" stroke="#2b1a10" stroke-width="1.1" fill="none" stroke-linecap="round"/>')
  .replace('<circle cx="62" cy="17" r="4.5" fill="#6b4423"/><circle cx="62" cy="17" r="2" fill="#4a2f1a"/>', '<circle cx="61" cy="19" r="3.2" fill="#5a3d28"/><circle cx="61" cy="19" r="1.4" fill="#3a2618"/>')
  .replace(/#8b5a2b/g, "#6e4b33").replace(/#b07a45/g, "#e6d3b0").replace(/#5d3a1f/g, "#4a3222")
  .replace('<path d="M86 35l9-2M86 37l9 2"', '<path d="M86 34l10-4M86 36l10 0M86 38l9 3"') : s; };
function tierSVG(kl){
  const has = id => kl.some(k => k.id === id);
  return `<svg viewBox="0 0 100 80" class="bb-bsvg" aria-hidden="true">${has("ufo") ? `<g transform="translate(23 6) scale(.56)">` : has("uboot") ? `<g transform="translate(29 18) scale(.44)">` : ""}
  <g class="bb-tail"><ellipse cx="17" cy="60" rx="17" ry="7" fill="#4a2f1a"/><path d="M5 57l22 6M8 63l20-7M12 55l8 11M20 54l3 12" stroke="#6b4423" stroke-width="1.2"/>${has("socke") ? `<g><path d="M33 55q-14-3-26-1q-8 2-7 7q1 5 9 5q12 1 24-2z" fill="#f2f2f2" stroke="#9a9a9a" stroke-width="1"/><path d="M28 54.5v12M22 54v12.5M16 54v12.5" stroke="#c8452c" stroke-width="2.4"/><path d="M5 55q-5 4 0 10" fill="none" stroke="#9a9a9a" stroke-width="1"/><ellipse cx="4.5" cy="60" rx="3.6" ry="5" fill="#c8452c" opacity=".85"/></g>` : ""}</g>
  <g class="bb-body"><ellipse cx="46" cy="52" rx="24" ry="19" fill="#8b5a2b"/><ellipse cx="52" cy="57" rx="14" ry="11" fill="#b07a45"/>
  <ellipse cx="40" cy="70" rx="9" ry="4" fill="#5d3a1f"/><ellipse cx="60" cy="70" rx="8" ry="4" fill="#5d3a1f"/>
  ${has("tjacke") ? `<g><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#fbf6ea" stroke="#c9b98f" stroke-width=".8"/><path d="M27 44q21-9 44-2" stroke="#0f7a3a" stroke-width="2.6" fill="none"/><path d="M27 47.4q21-9 44-2" stroke="#c8252c" stroke-width="2.6" fill="none"/><path d="M27 50.8q21-9 44-2" stroke="#0f7a3a" stroke-width="2.6" fill="none"/><path d="M40 33q8 4 16 0" stroke="#0f7a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 35v34" stroke="#d4a017" stroke-width="1.3"/><circle cx="48" cy="40" r="1.4" fill="#d4a017"/><g transform="translate(33 58)"><circle r="3.8" fill="#d4a017"/><circle r="2.6" fill="none" stroke="#fff6c8" stroke-width=".8"/><path d="M-1.4 -.6l1.4-1.8 1.4 1.8-1.4 1.8z" fill="#fff6c8"/></g><path d="M26 62q20 6 42 0" stroke="#c8252c" stroke-width="2" fill="none"/><ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#fbf6ea" stroke="#c9b98f" stroke-width=".8"/><path d="M61 59q5 2 10-1" stroke="#0f7a3a" stroke-width="1.6" fill="none"/></g>` : ""}
  ${has("tennisshirt") ? `<g><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#fbfbf8" stroke="#d8d4cc" stroke-width=".8"/><path d="M40 33l8 6 8-6" stroke="#2f7a3d" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="M48 39v8" stroke="#2f7a3d" stroke-width="1"/><circle cx="48" cy="43" r=".9" fill="#2f7a3d"/><path d="M26 62q20 6 42 0" stroke="#2f7a3d" stroke-width="1.6" fill="none"/><path d="M30 48q4-2 7 0" stroke="#7a3d9a" stroke-width="2" fill="none"/><ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#fbfbf8" stroke="#d8d4cc" stroke-width=".8"/></g>` : ""}
  ${has("karohemd") ? `<g><defs><clipPath id="bbKaro"><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z"/></clipPath></defs><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#fff"/><g clip-path="url(#bbKaro)" opacity=".85">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${22 + i * 7} 28v46" stroke="#c8452c" stroke-width="3.4"/><path d="M20 ${30 + i * 6}h56" stroke="#c8452c" stroke-width="3.4" opacity=".7"/>`).join("")}</g><path d="M41 33l7 5 7-5" stroke="#7a2a1a" stroke-width="1.8" fill="none"/>${[44, 52, 60].map(y => `<circle cx="48" cy="${y}" r="1" fill="#fff" stroke="#7a2a1a" stroke-width=".5"/>`).join("")}<ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#c8452c"/></g>` : ""}
  ${has("hawaii") ? `<g><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#1fb5c9"/>${[[32, 42, "#ff6fa8"], [44, 52, "#ffd23f"], [56, 44, "#ff6fa8"], [36, 60, "#ffd23f"], [52, 63, "#ff6fa8"], [62, 54, "#fff"], [28, 52, "#fff"]].map(([x, y, f]) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-2" r="1.7" fill="${f}"/><circle cx="2" cy="0" r="1.7" fill="${f}"/><circle cx="0" cy="2" r="1.7" fill="${f}"/><circle cx="-2" cy="0" r="1.7" fill="${f}"/><circle r="1" fill="#f28c38"/></g>`).join("")}<path d="M40 33l8 6 8-6" stroke="#0f8fa8" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M48 39v30" stroke="#0f8fa8" stroke-width="1"/><ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#1fb5c9"/><path d="M61 59q5 2 10-1" stroke="#0f8fa8" stroke-width="1.6" fill="none"/></g>` : ""}
  ${has("f1jacke") ? `<g><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#1d2a4f"/><path d="M26 46q22-10 45-2" stroke="#e2412b" stroke-width="3.2" fill="none"/><path d="M26 50q22-9 45-2" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M40 33q8 4 16 0" stroke="#e2412b" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 35v34" stroke="#c9ced6" stroke-width="1.2" stroke-dasharray="1.4 1"/><g transform="translate(30 54)"><rect width="9" height="6" fill="#fff"/><path d="M0 0h3v3H0zM6 0h3v3H6zM3 3h3v3H3z" fill="#111"/></g><path d="M54 56h9" stroke="#f2c200" stroke-width="2.2"/><ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#1d2a4f"/><path d="M61 59q5 2 10-1" stroke="#e2412b" stroke-width="1.8" fill="none"/></g>` : ""}
  ${has("pulli") ? `<g><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#c8452c"/><path d="M26 47q22-9 45-3" stroke="#fff" stroke-width="3.2" fill="none" stroke-dasharray="3 3"/><path d="M25 54q23-6 45 0" stroke="#7a2a1a" stroke-width="1.4" fill="none"/>${[32, 40, 48, 56, 64].map(x => `<path d="M${x} 50l2.5 3 2.5-3" stroke="#fff" stroke-width="1.3" fill="none"/>`).join("")}<path d="M26 62q20 6 42 0" stroke="#fff" stroke-width="2.4" fill="none"/><ellipse cx="66" cy="56" rx="6.5" ry="5" fill="#c8452c"/><path d="M61 59q5 2 10-1" stroke="#fff" stroke-width="1.6" fill="none"/></g>` : ""}
  ${has("trikot") ? `<g><defs><clipPath id="bbTrk"><path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z"/></clipPath></defs>
    <path d="M24 50q2-18 24-19q18 0 24 10l-3 20q-6 9-23 9q-17 0-22-9z" fill="#0d8a3a"/>
    <g clip-path="url(#bbTrk)"><path d="M30 30v42M38 30v42M46 30v42M54 30v42M62 30v42" stroke="#0a7331" stroke-width="3"/><path d="M20 63q26 8 54 0v12h-54z" fill="#fff"/><path d="M20 61q26 8 54 0" stroke="#0a5e29" stroke-width="1" fill="none"/></g>
    <path d="M47 31q8-1 13 3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <text x="44" y="55" font-family="Arial,sans-serif" font-weight="900" font-size="8" fill="#fff" text-anchor="middle" stroke="#0a5e29" stroke-width=".5">FCSG</text>
    <path d="M58 47q8-3 14 4l-3 8q-6 1-10-3z" fill="#0d8a3a" stroke="#0a5e29" stroke-width=".8"/><path d="M60 56q5 2 9 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("badetuch") ? `<g><path d="M50 34q8 4 16 2l-4 30q-6 2-11-1z" fill="#1f6fd1"/><path d="M52.4 40q6 2 12 .6M52 47q6 2 11.6.4M51.6 54q6 2 11 .4M51.4 61q5 2 10.6.4" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M51 65l-.6 3M54 65.6l-.2 3M57 65.8v3M60 65.4l.4 3" stroke="#1f6fd1" stroke-width=".9"/></g>` : has("fanschal") ? `<g><path d="M56 38q12 6 22-2l2 6q-10 9-24 3z" fill="#0d8a3a"/><path d="M60 40.4l2 5M66 41.6l1 5M72 40.6l1 5" stroke="#fff" stroke-width="2.4"/><path d="M64 44l-3 16 6 0 2-15z" fill="#0d8a3a"/><path d="M62.6 49h5M62 54h5" stroke="#fff" stroke-width="2.4"/><path d="M61.4 60v3M63.4 60v3M65.4 60v3" stroke="#fff" stroke-width=".9"/></g>` : has("feldstecher") ? `<g><path d="M58 38q6 14 16 0" stroke="#2b2724" stroke-width="1.2" fill="none"/><rect x="60.6" y="46" width="5.4" height="9" rx="1.6" fill="#2b2f36"/><rect x="67" y="46" width="5.4" height="9" rx="1.6" fill="#2b2f36"/><path d="M66 49h1" stroke="#55595f" stroke-width="2"/><ellipse cx="63.3" cy="55" rx="2.4" ry="1.2" fill="#8fb4cc"/><ellipse cx="69.7" cy="55" rx="2.4" ry="1.2" fill="#8fb4cc"/></g>` : has("kette") ? `<g>${[[56, 39], [59, 42.4], [63, 44.4], [67.4, 45], [71.6, 44.2], [75.4, 42], [78.4, 39]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${["#ff6fa8", "#ffd23f", "#fff", "#c06bff"][i % 4]}"/><circle cx="${x}" cy="${y}" r=".9" fill="#f28c38"/>`).join("")}</g>` : has("tuch") ? `<path d="M56 38q12 6 22-2l2 6q-10 9-24 3z" fill="#c8452c"/><path d="M66 44l-4 12 7-3 3 8 2-15z" fill="#c8452c"/><circle cx="62" cy="42" r="1.2" fill="#fff"/><circle cx="70" cy="43" r="1.2" fill="#fff"/><circle cx="76" cy="40" r="1.2" fill="#fff"/>` : ""}
  ${has("flagge") ? `<g class="bb-fahne"><path d="M66 60L58 2" stroke="#6b6f78" stroke-width="2" stroke-linecap="round"/><circle cx="57.9" cy="1.6" r="1.8" fill="#f2b632"/><g transform="skewY(-6) translate(0 5)"><rect x="34" y="4" width="24" height="16" fill="#fff" stroke="#444" stroke-width=".6"/><rect x="34" y="4" width="4" height="4" fill="#151515"/><rect x="42" y="4" width="4" height="4" fill="#151515"/><rect x="50" y="4" width="4" height="4" fill="#151515"/><rect x="38" y="8" width="4" height="4" fill="#151515"/><rect x="46" y="8" width="4" height="4" fill="#151515"/><rect x="54" y="8" width="4" height="4" fill="#151515"/><rect x="34" y="12" width="4" height="4" fill="#151515"/><rect x="42" y="12" width="4" height="4" fill="#151515"/><rect x="50" y="12" width="4" height="4" fill="#151515"/><rect x="38" y="16" width="4" height="4" fill="#151515"/><rect x="46" y="16" width="4" height="4" fill="#151515"/><rect x="54" y="16" width="4" height="4" fill="#151515"/></g></g>` : ""}
  ${has("fahne") ? `<g class="bb-fahne"><path d="M66 60L58 2" stroke="#6b6f78" stroke-width="2" stroke-linecap="round"/><circle cx="57.9" cy="1.6" r="1.8" fill="#f2b632"/><path d="M58.4 4q-12-4-22 1q-6 3-12 1l1 19q6 2 12-1q10-5 21.6-1z" fill="#0d8a3a"/><path d="M56.5 6.5q-11-3.4-20 .8q-5.4 2.6-10.2 1.2l.8 14.4q5 1 10-1.4q9.4-4.6 19.6-1.2z" fill="none" stroke="#fff" stroke-width=".9"/><text x="41.5" y="13.4" font-family="Arial,sans-serif" font-weight="900" font-size="6" fill="#fff" text-anchor="middle" transform="rotate(-6 41.5 12)">FCSG</text><text x="41.8" y="19.4" font-family="Arial,sans-serif" font-weight="800" font-size="4" fill="#fff" text-anchor="middle" transform="rotate(-6 41.8 18)">1879</text></g>` : ""}
  ${has("badehose") ? `<g><path d="M25 60q21 6 44 0l-1 6q-6 8-21 8q-15 0-21-8z" fill="#d71f26"/><path d="M26 61.6q21 6 42 0" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M46 63l-1.6 4M48 63l1.6 4" stroke="#fff" stroke-width="1" stroke-linecap="round"/></g>` : ""}
  ${has("schwimmring") ? `<g><ellipse cx="46" cy="60" rx="27" ry="7.4" fill="none" stroke="#d71f26" stroke-width="6.4"/><ellipse cx="46" cy="60" rx="27" ry="7.4" fill="none" stroke="#fff" stroke-width="6.4" stroke-dasharray="10 12"/><path d="M24 57q20-5 44 0" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></g>` : ""}
  ${has("binde") ? `<g><path d="M57 47.6l9-1.6 1 4.4-9 1.6z" fill="#f2c200" stroke="#a8740a" stroke-width=".6"/><text x="62.2" y="50.6" font-family="Arial,sans-serif" font-weight="900" font-size="3.6" fill="#1d1d24" text-anchor="middle" transform="rotate(-10 62.2 49.4)">C</text></g>` : ""}
  ${has("tauchflasche") ? `<g><rect x="22" y="30" width="15" height="32" rx="7" fill="#f2c200" stroke="#9a7a00" stroke-width="1.2"/><path d="M25 36v20" stroke="#fff3b0" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="26.6" y="25" width="6" height="6" rx="1" fill="#5c6370"/><path d="M33 27q16-6 30 4q6 4 20 6" stroke="#2b2724" stroke-width="1.8" fill="none"/><path d="M36 38q10 4 14 12" stroke="#2b2724" stroke-width="2" fill="none"/></g>` : ""}
  ${has("rucksack") ? `<g><path d="M24 32h14q3 0 3 3v24q0 3-3 3H24q-3 0-3-3V35q0-3 3-3z" fill="#c8452c" stroke="#7a2a1a" stroke-width="1.2"/><path d="M22 40h18" stroke="#7a2a1a" stroke-width="1"/><rect x="24" y="44" width="14" height="10" rx="2" fill="#a83a24" stroke="#7a2a1a" stroke-width=".8"/><path d="M31 32q0-5 5-5" stroke="#4a2f1a" stroke-width="1.6" fill="none"/><path d="M38 36q10 4 14 12" stroke="#2b2724" stroke-width="2" fill="none"/><path d="M27 38h8" stroke="#fff" stroke-width="1.2"/></g>` : ""}
  ${has("affe") ? LEMUR : has("affe2") ? AFFE : has("duo") ? `<g transform="translate(-14 3)">${LEMUR}</g>${AFFE}` : ""}
  <g class="bb-head"><circle cx="70" cy="30" r="15" fill="#8b5a2b"/><circle cx="62" cy="17" r="4.5" fill="#6b4423"/><circle cx="62" cy="17" r="2" fill="#4a2f1a"/>
  <ellipse cx="82" cy="34" rx="7" ry="6" fill="#b07a45"/><ellipse cx="87" cy="30" rx="3" ry="2.4" fill="#2b1a10"/>
  <rect x="80" y="38" width="6" height="7" rx="1" fill="#fffaf0" stroke="#2b1a10" stroke-width="1"/><path d="M83 38v7" stroke="#2b1a10" stroke-width=".8"/>${has("spange") ? `<g><path d="M79.5 41.6h7" stroke="#b8c2cc" stroke-width="1.3"/><rect x="80.6" y="40.4" width="1.8" height="2.4" rx=".4" fill="#e6ecf2" stroke="#8a96a3" stroke-width=".4"/><rect x="83.6" y="40.4" width="1.8" height="2.4" rx=".4" fill="#e6ecf2" stroke="#8a96a3" stroke-width=".4"/><circle cx="82.9" cy="41.6" r=".5" fill="#4fa3e0"/></g>` : ""}
  <g class="bb-eye"><circle cx="74" cy="25" r="3.2" fill="#1d120b"/><circle cx="75.2" cy="23.8" r="1.1" fill="#fff"/></g>
  <path d="M86 35l9-2M86 37l9 2" stroke="#2b1a10" stroke-width=".7"/>
  ${has("tennisbrille") ? `<g><path d="M60 22l6-1.6" stroke="#fbfbf8" stroke-width="2" stroke-linecap="round"/><path d="M65 20.4q10-3.6 22-.6l-.6 3.4q-3 4.6-8.6 3.6q-3.4-.6-5-2.8q-2 3.4-5.6 2.6q-2.6-.8-2.2-6.2z" fill="#1f6fd1" stroke="#fbfbf8" stroke-width="1.2" stroke-linejoin="round"/><path d="M67.6 22.2q3-1.4 6-1.2M78.4 21.6q3-.6 5.4.2" stroke="#9fd2ff" stroke-width=".9" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("rennbrille") ? `<g><path d="M56 25q14-7 32-5" stroke="#3a2a1e" stroke-width="3.6" fill="none"/><path d="M56 25q14-7 32-5" stroke="#d71f26" stroke-width="1" fill="none"/><circle cx="72.5" cy="23" r="5.6" fill="#f2a516" fill-opacity=".75" stroke="#c9ced6" stroke-width="1.8"/><circle cx="83.6" cy="23.6" r="4.4" fill="#f2a516" fill-opacity=".75" stroke="#c9ced6" stroke-width="1.8"/><path d="M78 23q.8-1.2 1.4 0" stroke="#c9ced6" stroke-width="1.6" fill="none"/><path d="M69.6 21q1.4-2 3.6-2.2M81.4 21.4q1-1.4 2.6-1.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("rundbrille") ? `<g><circle cx="72" cy="23.6" r="5" fill="#cfe8ff" fill-opacity=".3" stroke="#2b1a10" stroke-width="1.4"/><circle cx="82.6" cy="24.2" r="3.8" fill="#cfe8ff" fill-opacity=".3" stroke="#2b1a10" stroke-width="1.4"/><path d="M77 23.4q1-1 1.8 0M67 23l-7-2" stroke="#2b1a10" stroke-width="1.3" fill="none"/><path d="M69.4 21.4q1.4-1.4 3.2-1.4" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("brille") ? `<g><rect x="67" y="20" width="10" height="7" rx="3" fill="#1d1d24"/><rect x="78.5" y="21" width="7" height="6" rx="2.5" fill="#1d1d24"/><path d="M77 23h2M67 23l-7-2" stroke="#1d1d24" stroke-width="1.4"/><path d="M69 22l3-1" stroke="#7fa8d8" stroke-width="1"/></g>` : ""}
  ${has("skibrille") ? `<g><path d="M56 24q14-6 31-5" stroke="#2b2b33" stroke-width="3.4" fill="none"/><rect x="67" y="18" width="19" height="10" rx="4.5" fill="#f28c38" stroke="#fff" stroke-width="1.6"/><path d="M70 21q4-2 8-1" stroke="#ffe2a8" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("schnorchel") ? `<g><path d="M86 38.6q4 1 4-3V28q0-14-8-20" stroke="#ff8a00" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M82 8q-1-3 1-5" stroke="#1d1d24" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M84 36.6h5" stroke="#1d1d24" stroke-width="3" stroke-linecap="round"/><path d="M89 24h2M88.6 17h2" stroke="#fff" stroke-width="1" opacity=".8"/></g>` : ""}
  ${has("floete") ? `<g transform="rotate(-8 80 41)"><rect x="58" y="39" width="42" height="3.6" rx="1.6" fill="#d9dee5" stroke="#7d8892" stroke-width=".8"/><path d="M60 39.8h38" stroke="#fff" stroke-width=".8" opacity=".8"/>${[66, 70, 74, 88, 92, 96].map(x => `<circle cx="${x}" cy="40.8" r="1" fill="#9aa3ad" stroke="#5c6370" stroke-width=".4"/>`).join("")}<ellipse cx="81.6" cy="40.4" rx="1.4" ry=".9" fill="#3a3f48"/><circle cx="63" cy="42.6" r="2.4" fill="#6b4423"/></g>` : ""}
  ${has("pfeife") ? `<g><path d="M84 42q3 9-3 14" stroke="#4a2f1a" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="75" y="53" width="8" height="10" rx="2.5" fill="#6b4423" stroke="#3a2412" stroke-width="1"/><path d="M74.5 53.5h9" stroke="#b9b9b9" stroke-width="2.2" stroke-linecap="round"/></g>` : ""}
  ${has("skihelm") ? `<g><path d="M55 25q0-21 17-21q16 0 17 18q-8-4-18-4q-9 0-16 7z" fill="#2f6fb0" stroke="#1d4a7a" stroke-width="1.2"/><path d="M62 9q10-5 20 1" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="58" cy="25" r="2.2" fill="#1d4a7a"/></g>` : ""}
  ${has("fancap") ? `<g><path d="M55 21q0-18 16-18q15 0 17 15q-9-3-18-2q-9 1-15 5z" fill="#0f8a3c" stroke="#0a5e29" stroke-width="1.2"/><path d="M86 16q9-1 12 4q-6 1-13 1z" fill="#0a5e29"/><path d="M60 9q6-4 13-4" stroke="#fff" stroke-width="1.4" fill="none"/><circle cx="71" cy="3.5" r="1.8" fill="#fff"/><text x="71" y="15" font-family="Arial,sans-serif" font-weight="900" font-size="6.2" fill="#fff" text-anchor="middle">FCSG</text></g>` : ""}
  ${has("badekappe") ? `<g><path d="M54.6 26A15.8 15.8 0 0 1 85.6 22q-8-3.6-16-2.6q-8 1-15 6.6z" fill="#ffd23f" stroke="#c9a000" stroke-width="1"/><circle cx="62.6" cy="21" r="1.4" fill="#ff6fa8"/><circle cx="69" cy="17.6" r="1.4" fill="#1f6fd1"/><circle cx="76" cy="17.4" r="1.4" fill="#ff6fa8"/><circle cx="82" cy="19.6" r="1.2" fill="#1f6fd1"/><path d="M59 21q4-4 9-5.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/></g>` : ""}
  ${has("taucherbrille") ? `<g><path d="M57 23q8-7 13-5M89 22q3 1 4 3" stroke="#2b2724" stroke-width="2.2" fill="none"/><path d="M71 18.6h18q3 0 3 3v6q0 3-3 3.6l-5 .8q-2-3-4-3t-4 3l-5-.8q-3-.6-3-3.6v-6q0-3 3-3z" fill="#7fd6ea" fill-opacity=".55" stroke="#1d1d24" stroke-width="1.8" stroke-linejoin="round"/><path d="M73 21.6q2-1.4 5-1.2" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("schwimmbrille") ? `<g><path d="M56 24q10-6 18-4M81 22.4q4 .4 7 2" stroke="#1f6fd1" stroke-width="1.8" fill="none"/><ellipse cx="74" cy="24.6" rx="4.6" ry="3.6" fill="#3fc1d9" fill-opacity=".75" stroke="#1f6fd1" stroke-width="1.4"/><ellipse cx="84.4" cy="25" rx="3.4" ry="3" fill="#3fc1d9" fill-opacity=".75" stroke="#1f6fd1" stroke-width="1.4"/><path d="M78.6 24.6h2.4" stroke="#1f6fd1" stroke-width="1.4"/><path d="M71.6 23.4q1.4-1.4 3.4-1.2" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("stirnband") ? `<g><path d="M56 25.4Q70 13 84 21.4" stroke="#fbfbf8" stroke-width="5.4" fill="none"/><path d="M56 25.4Q70 13 84 21.4" stroke="#2f6fb0" stroke-width="1.4" fill="none"/><path d="M55.6 25.4q-4 2-5.6 6.6M56.2 26.6q-2 3-1.6 7" stroke="#fbfbf8" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("wanderhut") ? `<g><ellipse cx="72" cy="14.6" rx="16" ry="3.6" fill="#3f6b35" stroke="#2a4a23" stroke-width="1"/><path d="M62 14.6q0-11 10-11q10 0 10 11z" fill="#4f7f41" stroke="#2a4a23" stroke-width="1"/><path d="M62.4 12q9.6 2.6 19.2 0" stroke="#c8452c" stroke-width="2" fill="none"/><path d="M80 11q6-12 2-16q-4 8-3 16z" fill="#f2f2f2" stroke="#9a9a9a" stroke-width=".6"/><g transform="translate(67 10)"><circle r="1.2" fill="#f2c200"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse rx="1.1" ry="2.4" cy="-2.6" fill="#fff" transform="rotate(${a})"/>`).join("")}<circle r="1.1" fill="#f2c200"/></g></g>` : ""}
  ${has("strohhut") ? `<g><ellipse cx="72" cy="15" rx="20" ry="4.4" fill="#e9c46a" stroke="#b58a2c" stroke-width="1"/><path d="M61 15q0-12 11-12q11 0 11 12z" fill="#f0d07a" stroke="#b58a2c" stroke-width="1"/><path d="M61.4 12.4q10.6 3 21.2 0" stroke="#d71f26" stroke-width="2.6" fill="none"/><path d="M64 8l2 4M70 5l1 4M77 7l-1 4" stroke="#c9a24a" stroke-width=".7"/></g>` : ""}
  ${has("f1cap") ? `<g><path d="M55 21q0-18 16-18q15 0 17 15q-9-3-18-2q-9 1-15 5z" fill="#d71f26" stroke="#8e1217" stroke-width="1.2"/><path d="M86 16q9-1 12 4q-6 1-13 1z" fill="#1d1d24"/><path d="M57 15q13-6 30-1" stroke="#151515" stroke-width="3" fill="none"/><path d="M57 15q13-6 30-1" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="2.4 2.4"/><circle cx="71" cy="3.5" r="1.8" fill="#1d1d24"/></g>` : ""}
  ${has("f1helm") ? `<g><path d="M55 29q-2-26 17-26q17 0 18 17l-3 2q-9-4-19-3q-8 1-13 10z" fill="#f7f7f7" stroke="#9aa1ab" stroke-width="1.1"/><path d="M58 13q14-10 31 4" stroke="#d71f26" stroke-width="3.6" fill="none"/><path d="M57 22q2-6 6-8" stroke="#1d2a4f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M64 17.6q12-3 25 2" stroke="#26323d" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M68 16.4q6-1 11-.2" stroke="#8fb4cc" stroke-width="1" fill="none" stroke-linecap="round"/></g>` : ""}
  ${has("fancap") || has("f1cap") || has("f1helm") || has("strohhut") || has("wanderhut") || has("badekappe") ? "" : has("krone") ? `<path d="M60 14l2-12 6 7 4-9 4 9 6-7 1 12z" fill="#f2b632" stroke="#a8740a" stroke-width="1"/><circle cx="71" cy="10" r="1.8" fill="#c8452c"/>`
    : has("muetze") ? `<path d="M57 19q10-14 26-2-6-14-22-10-8 4-4 12z" fill="#c8452c"/><path d="M57 19q12-6 26-2" stroke="#fff" stroke-width="3" fill="none"/><circle cx="60" cy="5" r="4" fill="#fff"/>` : ""}
  </g>${has("stock") ? `<g><path d="M60 38l14 39" stroke="#6b6f78" stroke-width="2" stroke-linecap="round"/><path d="M58 33l3 7" stroke="#c8452c" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="73" cy="74" rx="4.5" ry="1.6" fill="none" stroke="#2b2b33" stroke-width="1.3"/></g>` : ""}${has("schwert") ? `<g class="bb-schwert"><path d="M68 54L112 30" stroke="#4fc3ff" stroke-width="7" stroke-linecap="round" opacity=".35"/><path d="M68 54L112 30" stroke="#7fd8ff" stroke-width="4" stroke-linecap="round"/><path d="M68 54L112 30" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M61 67l7-13" stroke="#9aa0a8" stroke-width="4.4" stroke-linecap="round"/><path d="M62 65l1.6-3M64.4 60.6l1.6-3" stroke="#2b2b33" stroke-width="4.6"/><path d="M66.5 52.5l4 2.2" stroke="#2b2b33" stroke-width="2.4" stroke-linecap="round"/></g>` : ""}${has("schoggi") ? `<g><path d="M64 41q-1-4 2-6q3-3 0-7M71 41q-1-4 2-6q3-3 0-7" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85" class="bb-dampf"/>
    <path d="M60 46h17l-2 17q-6 3-13 0z" fill="#c8452c" stroke="#7a2a1a" stroke-width="1"/><path d="M77 49q6 1 5 6t-6 5" stroke="#7a2a1a" stroke-width="2" fill="none"/>
    <path d="M60.5 46q8 2 16 0" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M72.5 52.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#fff"/><ellipse cx="68.5" cy="46" rx="8.5" ry="2.2" fill="#6b3a1c"/>
    <path d="M61 45q1-5 4-4q1-4 4-3q3-2 4 2q4-1 4 4q-8 2-16 1z" fill="#fffaf0" stroke="#e8ddc8" stroke-width=".6"/><circle cx="69" cy="39.6" r="1.4" fill="#c8452c"/></g>` : ""}${has("nuss") ? `<g class="bb-nuss"><path d="M68 35q10 1 10 11q0 9-10 10q-10-1-10-10q0-10 10-11z" fill="#9a5b24" stroke="#5e3612" stroke-width="1"/><path d="M68 35l-1-3.4 2.4 1z" fill="#5e3612"/><path d="M63 40q-2 6 0 11M72.6 39q2.4 6 .4 12" stroke="#7a4518" stroke-width=".8" fill="none"/><path d="M61.6 51q6.4 6 12.8 0q-2 5-6.4 5t-6.4-5z" fill="#e0c08e"/><path d="M62.6 40q1.6-3 4.4-3.6" stroke="#d9a066" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M79 35l1.4-3M81 39h3M57 36l-1.6-2.6" stroke="#ffe680" stroke-width="1.2" stroke-linecap="round"/></g>` : ""}${has("schlaeger") ? `<g><path d="M65 58l-9-22" stroke="#2b2724" stroke-width="3" stroke-linecap="round"/><path d="M64.4 56l-3-7" stroke="#fff" stroke-width="1" stroke-dasharray="1.2 1"/><g transform="rotate(-24 50 24)"><ellipse cx="50" cy="24" rx="7.4" ry="10" fill="#fff" fill-opacity=".35" stroke="#d71f26" stroke-width="2.2"/>${[-4.5, -1.5, 1.5, 4.5].map(d => `<path d="M${50 + d} 15v18" stroke="#fff" stroke-width=".6"/>`).join("")}${[-6, -3, 0, 3, 6].map(d => `<path d="M43.4 ${24 + d}h13.2" stroke="#fff" stroke-width=".6"/>`).join("")}</g></g>` : ""}${has("tschale") ? `<g><ellipse cx="68" cy="51" rx="9" ry="9" fill="#e9edf2" stroke="#8a929c" stroke-width="1.2"/><ellipse cx="68" cy="51" rx="6.4" ry="6.4" fill="none" stroke="#c9ced6" stroke-width="1.2"/><circle cx="68" cy="51" r="3" fill="#f2c200"/><path d="M62.6 46.4q2.4-2.4 5.4-2.8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>` : ""}${has("wanderstock") ? `<g><path d="M62 30l10 46" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M61.4 27.4l1 4" stroke="#5a3a1a" stroke-width="4" stroke-linecap="round"/><path d="M63 36l1.4 6M65 44l1 4" stroke="#c9965e" stroke-width=".8"/><circle cx="72.2" cy="76.4" r="1.2" fill="#6b6f78"/></g>` : ""}${has("kokos") ? `<g><path d="M75 30l-6 16" stroke="#ff6fa8" stroke-width="1.6" stroke-linecap="round"/><path d="M71 31q6-6 12 0z" fill="#ffd23f"/><path d="M77 28v3" stroke="#8a5a2b" stroke-width=".8"/><path d="M58 44h20q0 12-10 13q-10-1-10-13z" fill="#6b4423" stroke="#3a2412" stroke-width="1"/><ellipse cx="68" cy="44" rx="10" ry="2.4" fill="#fffaf0"/><path d="M61 48q2 4 5 5M64 47l1 2M73 49l-1 2" stroke="#4a2f1a" stroke-width=".8" fill="none"/><path d="M58.6 44.6l-1.6-3 3 1.6z" fill="#5fbf6a"/></g>` : ""}${has("tablet") ? `<g transform="rotate(-8 67 46)"><rect x="56" y="32" width="22" height="28" rx="3" fill="#2b2f36" stroke="#14161a" stroke-width="1"/><rect x="58" y="34.4" width="18" height="22.4" rx="1.2" fill="#8fd3ff"/><path d="M58 50q5-5 9-1q4-4 9 0v5.6H58z" fill="#5fbf6a"/><circle cx="72" cy="38.6" r="2.2" fill="#ffd23f"/><path d="M60.6 44.6h7M60.6 46.8h4.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="67" cy="58.3" r=".8" fill="#55595f"/><path d="M59.6 36q3-1.2 5.6-1.2" stroke="#fff" stroke-width=".9" opacity=".7" stroke-linecap="round"/></g>` : ""}${has("pokal") ? `<g><path d="M60 36q-6 0-5 5.4t7 3.6M76 36q6 0 5 5.4t-7 3.6" stroke="#d9a400" stroke-width="1.8" fill="none"/><path d="M59 33h18q0 13-9 15.4q-9-2.4-9-15.4z" fill="#f2c200" stroke="#a8740a" stroke-width="1"/><path d="M62 35q0 7 3 10" stroke="#fff3b0" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M68 37l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff"/><path d="M66.6 48.4h2.8v4.6h-2.8z" fill="#d9a400"/><path d="M62 53h12v5H62z" fill="#5a3a1a"/><path d="M64.5 54.6h7" stroke="#f2c200" stroke-width="1.4"/></g>` : ""}<ellipse cx="66" cy="56" rx="5" ry="3.4" fill="#6b4423"/>${has("fluegeli") ? `<g><rect x="56.6" y="50.6" width="9" height="9" rx="3.6" fill="#ff8a00" stroke="#c96a00" stroke-width=".8"/><path d="M57 55h8.4" stroke="#fff" stroke-width="1.6"/><circle cx="59" cy="52.6" r=".8" fill="#fff"/></g>` : ""}${has("torwart") ? `<g><path d="M60 51q0-4 5-4h4q5 0 6 4l1 7q0 4-5 4h-7q-4 0-4-4z" fill="#fbfbf8" stroke="#0d8a3a" stroke-width="1.2"/><path d="M66 47v4M69 47v4M72 47.6v4" stroke="#0d8a3a" stroke-width="1"/><path d="M60.4 58h14" stroke="#0d8a3a" stroke-width="2.4"/></g>` : ""}${has("schweissband") ? `<g><rect x="59.6" y="52.6" width="4.4" height="7" rx="1.4" fill="#fff" stroke="#c8c2b8" stroke-width=".6"/><path d="M59.8 55h4M59.8 57.2h4" stroke="#2f6fb0" stroke-width="1"/></g>` : ""}
  ${has("turnschuhe") ? `<g>${[38, 58].map(x => `<path d="M${x - 8} 74q0-7 6-7h5q3 0 4 3q6 1 7 4v1H${x - 8}z" fill="#fbfbf8" stroke="#8a929c" stroke-width="1"/><path d="M${x - 8} 74.8h22" stroke="#2f6fb0" stroke-width="2.4"/><path d="M${x - 4} 71q5-2 10 0" stroke="#d71f26" stroke-width="1.4" fill="none"/><path d="M${x - 1} 68l2.4 1M${x} 70l2.4 1" stroke="#8a929c" stroke-width=".8"/>`).join("")}</g>` : ""}
  ${has("fussball") ? `<g class="bb-hopp"><circle cx="92" cy="71" r="6.4" fill="#fbfbf8" stroke="#1d1d24" stroke-width="1"/><path d="M92 68.4l2.4 1.8-.9 2.8h-3l-.9-2.8z" fill="#1d1d24"/><path d="M92 68.4v-3M94.4 70.2l2.8-1M93.5 73l1.8 2.4M90.5 73l-1.8 2.4M89.6 70.2l-2.8-1" stroke="#1d1d24" stroke-width=".8"/></g>` : ""}
  ${has("fussballschuhe") ? `<g>${[38, 58].map(x => `<path d="M${x - 8} 74q0-7 6-7h5q3 0 4 3q6 1 7 4v1H${x - 8}z" fill="#1d1d24" stroke="#000" stroke-width="1"/><path d="M${x - 3} 69.6l4 2.6M${x} 68.6l4 2.6" stroke="#0d8a3a" stroke-width="1.4"/><path d="M${x - 6} 75.6v1.6M${x - 1} 75.6v1.6M${x + 4} 75.6v1.6M${x + 9} 75.6v1.6" stroke="#9aa1ab" stroke-width="1.6"/>`).join("")}</g>` : ""}
  ${has("tball") ? `<g class="bb-hopp"><circle cx="92" cy="72" r="5" fill="#d8f03a" stroke="#9ab220" stroke-width="1"/><path d="M88 69q4 3 0 7M96 69q-4 3 0 7" stroke="#fff" stroke-width="1" fill="none"/></g>` : ""}
  ${has("flossen") ? `<g>${[38, 58].map(x => `<path d="M${x - 7} 72q0-6 7-6h3q3 0 4 3l14 1q4 1 3 5l-1 2H${x - 7}z" fill="#1f6fd1" stroke="#0f3f80" stroke-width="1" stroke-linejoin="round"/><path d="M${x + 7} 70.6l13 1.4M${x + 7} 74h14" stroke="#5aa8ff" stroke-width="1" opacity=".8"/>`).join("")}</g>` : ""}
  ${has("wanderschuhe") ? `<g>${[38, 58].map(x => `<path d="M${x - 8} 74q0-8 6-8h6q3 0 3 4q6 1 7 4v2H${x - 8}z" fill="#6b4423" stroke="#3a2412" stroke-width="1"/><path d="M${x - 8} 74.6h22" stroke="#2b2724" stroke-width="2.4"/><path d="M${x - 1} 67.6l3 1M${x - 1} 69.8l3 1" stroke="#c8452c" stroke-width="1"/>`).join("")}</g>` : ""}
  ${has("surfbrett") ? `<g><path d="M8 74q4-5 20-5h60q12 0 12 5t-12 5H28q-16 0-20-5z" fill="#ffd23f" stroke="#b58a2c" stroke-width="1.2"/><path d="M14 74h80" stroke="#ff6fa8" stroke-width="2.4"/><path d="M14 72.6h80" stroke="#1fb5c9" stroke-width="1.2"/><path d="M22 79l4 4h5l-2-4z" fill="#1f6fd1"/></g>` : ""}
  ${has("board") ? `<g><path d="M22 72q-6 0-6 3t6 4h62q8 0 8-4t-8-3z" fill="#2f6fb0" stroke="#1d4a7a" stroke-width="1.2"/><path d="M30 75.5h46" stroke="#f2b632" stroke-width="2.4"/><path d="M36 73.5l6 4M64 73.5l6 4" stroke="#fff" stroke-width="1.4"/></g>` : ""}
  ${has("auto") ? `<g class="bb-auto" transform="translate(0 13) scale(.86)"><path d="M2 57l14-3v4l-12 2z" fill="#1d1d24"/><path d="M8 58v4" stroke="#1d1d24" stroke-width="2"/><path d="M4 66L8 58L40 53L62 44Q70 41 80 42L100 50L113 55Q117 57 116 61L115 68H4Z" fill="#f5c400" stroke="#7a5e00" stroke-width="1.1" stroke-linejoin="round"/><path d="M10 61L104 54" stroke="#c99f00" stroke-width="1.3"/><path d="M22 57L58 51" stroke="#fff6c8" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M45 52L63 45Q70 42.4 79 43.4L91 48.6Q68 52.4 45 52z" fill="#26323d"/><path d="M66 46l8-1.6" stroke="#8fb4cc" stroke-width="1.2" stroke-linecap="round"/><path d="M56 59L73 56.6L71 62.6L58 63z" fill="#1d1d24"/><path d="M59 60.4l11-1.6M59 62l10-1.2" stroke="#55555f" stroke-width=".6"/><path d="M104 52.6L114 56L113.4 58.2L103 55.4z" fill="#fffbe0" stroke="#7a5e00" stroke-width=".5"/><path d="M4 59.6L10 58.6V62L4.4 63z" fill="#e2412b"/><path d="M12 66H108L106 70.6H14z" fill="#222228"/><circle cx="26" cy="68" r="9.2" fill="#1d1d24"/><circle cx="26" cy="68" r="7.4" fill="#2b2b33"/><circle cx="26" cy="68" r="4.6" fill="#c9d1d9"/><path d="M26 68l0 -4.4" stroke="#7d8892" stroke-width="1.2"/><path d="M26 68l4.2 -1.4" stroke="#7d8892" stroke-width="1.2"/><path d="M26 68l2.6 3.6" stroke="#7d8892" stroke-width="1.2"/><path d="M26 68l-2.6 3.6" stroke="#7d8892" stroke-width="1.2"/><path d="M26 68l-4.2 -1.4" stroke="#7d8892" stroke-width="1.2"/><circle cx="26" cy="68" r="1.3" fill="#f2c200"/><circle cx="94" cy="68" r="9.2" fill="#1d1d24"/><circle cx="94" cy="68" r="7.4" fill="#2b2b33"/><circle cx="94" cy="68" r="4.6" fill="#c9d1d9"/><path d="M94 68l0 -4.4" stroke="#7d8892" stroke-width="1.2"/><path d="M94 68l4.2 -1.4" stroke="#7d8892" stroke-width="1.2"/><path d="M94 68l2.6 3.6" stroke="#7d8892" stroke-width="1.2"/><path d="M94 68l-2.6 3.6" stroke="#7d8892" stroke-width="1.2"/><path d="M94 68l-4.2 -1.4" stroke="#7d8892" stroke-width="1.2"/><circle cx="94" cy="68" r="1.3" fill="#f2c200"/></g>` : ""}
  ${F1AUTO[["f1rot", "f1silber", "f1orange", "f1blau", "f1gruen", "f1gold"].find(has)] || ""}
  ${has("ski") ? `<g><path d="M18 72h66q8 0 11-7l2 1q-2 10-13 10h-66q-2-2 0-4z" fill="#c8452c" stroke="#7a2a1a" stroke-width="1"/><path d="M26 74h50" stroke="#fff" stroke-width="1.2" stroke-dasharray="6 4"/></g>` : ""}</g>${has("ufo") ? `</g>${UFO}` : has("uboot") ? `</g>${UBOOT}` : ""}</svg>`;
}
function bauSVG(st){
  const sticks = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (i + .5) / n, x = cx - Math.cos(a) * r, y = cy - Math.sin(a) * r * .8;
    return `<path d="M${(x - 10).toFixed(1)} ${(y + 3).toFixed(1)}l20 -6" stroke="#4a2f1a" stroke-width="2.4" stroke-linecap="round"/>`; }).join("");
  const dome = (cx, r, h) => `<path d="M${cx - r} 100q${r} -${h * 2} ${r * 2} 0z" fill="#6b4423"/>${sticks(cx, 100, r * .85, Math.round(r / 4))}`;
  let g = "";
  if (st === 0) g = `<path d="M30 100l40-14M36 98l34-20M46 100l30-8M40 92l36 2" stroke="#6b4423" stroke-width="4" stroke-linecap="round"/>`;
  if (st >= 1) g = dome(60, 34 + st * 4, 30 + st * 6);
  if (st >= 2) g += `<path d="M52 100q8-22 16 0z" fill="#2b1a10"/>`;
  if (st >= 4) g = dome(28, 24, 24) + g + dome(96, 24, 26);
  if (st >= 3) g += `<path d="M60 ${54 - st * 6}v-26" stroke="#2b1a10" stroke-width="2"/><path class="bb-flag" d="M60 ${28 - st * 6}h18l-5 5 5 5h-18z" fill="#c8452c"/>`;
  return `<svg viewBox="0 0 130 104" class="bb-bausvg" aria-hidden="true"><ellipse cx="62" cy="100" rx="62" ry="5" fill="rgba(0,0,0,.18)"/>${g}</svg>`;
}
const LOG = `<svg viewBox="0 0 130 40" class="bb-logsvg" aria-hidden="true"><rect x="6" y="6" width="118" height="28" rx="14" fill="#8a5a34"/><path d="M14 13h60M30 20h80M20 27h56" stroke="#6b4423" stroke-width="2" stroke-linecap="round"/><ellipse cx="117" cy="20" rx="9" ry="14" fill="#c49a6c"/><ellipse cx="117" cy="20" rx="5" ry="8" fill="none" stroke="#8a5a34" stroke-width="1.5"/><path d="M60 6l4-5 3 5" fill="#5f8a3a"/></svg>`;
const HECHT = `<i class="bb-flosse"></i><svg viewBox="0 0 150 50" aria-hidden="true" style="transform:scaleX(-1)"><path d="M8 25q30-20 80-14l40 6q12 2 18 8-6 6-18 8l-40 6q-50 6-80-14z" fill="#4c6650"/><path d="M8 25l-8-12v24z" fill="#3c5240"/><path d="M60 10l10-8 6 10M58 40l10 8 6-10" fill="#3c5240"/><circle cx="122" cy="21" r="3" fill="#f2e6a0"/><circle cx="122.6" cy="21" r="1.4" fill="#111"/><path d="M128 29l18-4M130 31l14 1" stroke="#fff" stroke-width="1.4"/><path d="M40 18q10 7 0 14M56 16q10 9 0 18M74 15q10 10 0 20" stroke="#6d8a6f" stroke-width="2" fill="none"/></svg>`;
const HERZ = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21 2.6 11.6A5.6 5.6 0 0 1 12 4a5.6 5.6 0 0 1 9.4 7.6z"/></svg>`;
const ICON = { ton: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  still: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>',
  zu: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>' };

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
let AC = null;
function ton(art){
  if (!P.ton) return;
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const env = (d, v = .18) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .05); };
  if (art === "ok"){ o.type = "triangle"; o.frequency.setValueAtTime(520, t); o.frequency.setValueAtTime(780, t + .09); env(.28); }
  else if (art === "hop"){ o.type = "sine"; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(700, t + .18); env(.22, .12); }
  else if (art === "gold"){ o.type = "triangle"; [660, 880, 1100, 1320].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .07)); env(.45); }
  else if (art === "falsch"){ o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(110, t + .3); env(.35, .08); }
  else if (art === "platsch"){ o.type = "sine"; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(80, t + .25); env(.3, .2); }
  else if (art === "sieg"){ o.type = "triangle"; [523, 659, 784, 1047].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .12)); env(.6); }
}

/* ---------- Passwortsperre (Pipo 7.12.) ----------
   Einmal pro Gerät: Die Eltern haben das Passwort per Klapp bekommen. Im Code steht nur die SHA-256-Prüfsumme
   des Passworts (gross/klein egal, Leerzeichen am Rand egal). Richtig eingegeben bleibt das Spiel auf diesem Gerät offen.
   Ändert Pipo das Passwort, muss man es überall neu eingeben (gespeichert wird die Prüfsumme). */
const PW_HASH = "303183b7184214314bef74a53082f39692250b710a9c08822f62212432c1850f";
const PW_KEY = "schueler.biber.frei";
/* Pipo 10.12.: im Extra-Fenster (EXTRA) ohne Passwort; danach wieder mit Passwort, ausser das Gerät hat es schon einmal eingegeben */
const gesperrt = () => !inExtra() && !window.SpielPasswort?.ohne?.() && !window.SpielPasswort?.kontoFrei?.() && LS.get(PW_KEY, "") !== PW_HASH; /* OHNE-Tage aus passwort.js gelten auch hier */
async function pwHash(t){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t.normalize("NFC").trim().toLowerCase()));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const SCHLOSS = `<svg viewBox="0 0 48 56"><path class="bb-bugel" d="M14 27V17a10 10 0 0 1 20 0v10" fill="none" stroke="#8d8781" stroke-width="6" stroke-linecap="round"/>
  <rect x="5" y="25" width="38" height="28" rx="7" fill="#f2b632" stroke="#6b4423" stroke-width="3"/><circle cx="24" cy="36" r="4.5" fill="#6b4423"/><path d="M24 38v7" stroke="#6b4423" stroke-width="4.5" stroke-linecap="round"/></svg>`;
function sperre(){
  const st = $(".bb-stage"); if (!st || st.querySelector(".bb-pw")) return;
  st.insertAdjacentHTML("beforeend", `<div class="bb-pw" role="dialog" aria-modal="true" aria-labelledby="bbpwT"><form class="bb-pwk" autocomplete="off">
    <div class="bb-pwbild"><div class="bb-pwbiber">${biberSVG(traegt())}</div><span class="bb-schloss" aria-hidden="true">${SCHLOSS}</span></div>
    <h2 id="bbpwT">Passwort, bitte!</h2>
    <p class="bb-pwtext">Frag deine Eltern nach dem Passwort. Sie haben es per <b>Klapp</b> bekommen. Auch während der Festtage dürfen sich deine Eltern jederzeit bei Herrn Wetter melden.</p>
    <input class="bb-pwin" aria-label="Passwort" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" placeholder="Passwort">
    <p class="bb-pwf" aria-live="polite"></p>
    <div class="bb-btns"><button class="bb-b2" type="button" data-ende>Zurück</button><button class="bb-b1" type="submit">Öffnen</button></div>
    <p class="bb-klein">Du musst es nur einmal eingeben.</p></form></div>`);
  const pw = st.querySelector(".bb-pw"), f = pw.querySelector(".bb-pwk"), i = f.querySelector(".bb-pwin"), m = f.querySelector(".bb-pwf");
  i.addEventListener("input", () => { m.textContent = ""; });
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.classList.contains("bb-auf")) return;
    if (!i.value.trim()){ m.textContent = "Tippe zuerst das Passwort ein."; i.focus({ preventScroll: true }); return; }
    let h = ""; try{ h = await pwHash(i.value); }catch(err){}
    if (!ov || !pw.isConnected) return;
    if (h && h === PW_HASH){
      LS.set(PW_KEY, h); ton("sieg"); i.blur();
      f.classList.add("bb-auf"); m.textContent = "Richtig! Viel Spass!";
      await wait(RUHIG ? 300 : 1300); if (!ov) return;
      pw.classList.add("bb-pwweg"); await wait(RUHIG ? 0 : 250);
      pw.remove(); $(".bb-los")?.focus({ preventScroll: true });
    } else {
      ton("platsch"); m.textContent = "Das stimmt leider nicht. Frag deine Eltern.";
      if (!RUHIG) f.animate([{ transform: "translateX(0)" }, { transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(0)" }], { duration: 350 });
      i.select();
    }
  });
  i.focus({ preventScroll: true });
}

/* ---------- Overlay ---------- */
let ov = null, G = null, raf = 0, vvH = null;
const $ = s => ov && ov.querySelector(s);
function open(){
  if (ov) return;
  ov = document.createElement("div"); ov.className = "bb"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Biber-Sprung");
  ov.innerHTML = `
  <div class="bb-top"><div class="bb-hud"><span class="bb-herz" aria-label="Leben"></span><span class="bb-bach"></span><span class="bb-pkt"></span><span class="bb-hs"></span><span class="bb-turbo" hidden>Turbo ×2</span></div>
    <button class="bb-ib" data-ton aria-label="Ton an oder aus"></button><button class="bb-ib" data-zu aria-label="Spiel schliessen">${ICON.zu}</button></div>
  <div class="bb-stage m-morgen">
    <div class="bb-sky"><i class="bb-sun"></i><i class="bb-cloud c1"></i><i class="bb-cloud c2"></i><i class="bb-cloud c3"></i><div class="bb-stars"></div></div>
    <div class="bb-far"></div><div class="bb-near"></div>
    <div class="bb-water"><i class="bb-wv w1"></i><i class="bb-wv w2"></i><i class="bb-wv w3"></i></div>
    <div class="bb-world"></div>
    <div class="bb-fx"></div>
    <div class="bb-tipp" aria-live="polite" hidden></div>
    <div class="bb-msg" aria-live="assertive"></div>
    <div class="bb-card" hidden></div>
  </div>
  <form class="bb-bar" autocomplete="off"><div class="bb-word"><span class="bb-pre"></span><input class="bb-in" aria-label="Fehlende Buchstaben" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="6"><span class="bb-suf"></span></div>
    <button class="bb-go" type="submit">Springen!</button></form>`;
  document.body.append(ov); document.body.classList.add("bb-open"); alleGeladen = null; alleLaden();
  hills(); stars(); setTon();
  ov.addEventListener("click", onClick);
  ov.querySelector(".bb-bar").addEventListener("submit", e => { e.preventDefault(); pruefe(); });
  ov.querySelector(".bb-in").addEventListener("input", e => { const p = G?.ziel?.el.querySelector(".bb-gap"); if (p) p.textContent = e.target.value; auto(e.target.value); });
  if (window.visualViewport){ vvH = () => { ov.style.height = visualViewport.height + "px"; ov.style.top = visualViewport.offsetTop + "px"; layout(); }; visualViewport.addEventListener("resize", vvH); visualViewport.addEventListener("scroll", vvH); vvH(); }
  addEventListener("resize", layout);
  start();
  if (gesperrt()) sperre();
}
function close(){
  if (!ov) return; cancelAnimationFrame(raf); G = null;
  if (vvH){ visualViewport.removeEventListener("resize", vvH); visualViewport.removeEventListener("scroll", vvH); vvH = null; }
  removeEventListener("resize", layout);
  ov.remove(); ov = null; document.body.classList.remove("bb-open");
  document.dispatchEvent(new CustomEvent("biber-zu"));
}
function setTon(){ const b = $("[data-ton]"); b.innerHTML = P.ton ? ICON.ton : ICON.still; b.setAttribute("aria-pressed", P.ton); }
function onClick(e){
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-zu")){ if (G && G.lauf && G.leben > 0 && !G.zuFrage){ frageZu(); return; } close(); return; }
  if (b.hasAttribute("data-ton")){ P.ton = !P.ton; save(); setTon(); return; }
  if (b.dataset.stufe){ P.stufe = +b.dataset.stufe; save(); start(); return; }
  if (b.dataset.tier !== undefined){ P.tier = b.dataset.tier; save(); start(); return; }
  if (b.dataset.welt !== undefined){ KLEIDER.filter(k => k.slot === "welt").forEach(k => P.an[k.id] = k.id === b.dataset.welt); save(); start(); return; }
  if (b.dataset.kleid){ const k = KLEIDER.find(k => k.id === b.dataset.kleid); P.an[k.id] = !P.an[k.id];
    if (P.an[k.id]) KLEIDER.filter(x => x.slot === k.slot && x.id !== k.id).forEach(x => P.an[x.id] = false); save(); start(); return; }
  if (b.hasAttribute("data-los")){ if (gesperrt()){ sperre(); return; } if (!zeit().offen){ start(); return; } spiel(); return; }
  if (b.hasAttribute("data-menu")){ start(); return; }
  if (b.hasAttribute("data-weiter")){ G.zuFrage = false; karte(""); G.pause = false; G.t0 += performance.now() - G.pauseAb; fokus(); return; }
  if (b.hasAttribute("data-ende")){ close(); return; }
}
function frageZu(){ G.zuFrage = true; G.pause = true; G.pauseAb = performance.now();
  karte(`<div class="bb-ende"><h2>Spiel beenden?</h2><p class="bb-klein">Die Äste aus diesem Spiel gehen verloren.</p><div class="bb-btns"><button class="bb-b2" data-ende>Beenden</button><button class="bb-b1" data-weiter>Weiterspielen</button></div></div>`); }
function karte(html){ const c = $(".bb-card"); c.hidden = !html; c.innerHTML = html; ov.classList.toggle("bb-karte", !!html); }
const fokus = () => { const i = $(".bb-in"); if (i && !G?.sperre) i.focus({ preventScroll: true }); };

/* ---------- Hintergrund ---------- */
/* Pipo 10.12.: «Skiwelt» – gleiches Spiel, aber Winter mit Pisten, Skilift und Skifahrern im Hintergrund */
const skiwelt = () => traegt().some(k => k.id === "skiwelt");
const SKI_DEKO = o => { /* ein Abschnitt von 400 Einheiten (so breit ist der sichtbare Teil), o = Versatz */
  const lift = `M${o + 210} 172L${o + 390} 30`, stuetzen = [260, 320, 380].map(x => { const y = 172 - (x - 210) * 142 / 180; return `<path d="M${o + x} ${y}v${180 - y}" stroke="#55606e" stroke-width="4"/><path d="M${o + x - 7} ${y}h14" stroke="#55606e" stroke-width="3"/>`; }).join("");
  const sessel = d => `<g><path d="M0 0v12" stroke="#3a3f48" stroke-width="1.6"/><path d="M-6 12h12v5h-12z" fill="#c8452c"/><animateMotion dur="14s" begin="${d}s" repeatCount="indefinite" path="${lift}"/></g>`;
  const fahrer = (pfad, farbe, dur, d) => `<g><path d="M-8 3l16-1" stroke="#2b2b33" stroke-width="2"/><path d="M-2 2l-2-8 4-8 4 8z" fill="${farbe}"/><circle cx="0" cy="-16" r="3.4" fill="${farbe}"/><animateMotion dur="${dur}s" begin="${d}s" repeatCount="indefinite" rotate="auto" path="${pfad}"/></g>`;
  const fahne = (x, y, f) => `<path d="M${o + x} ${y}v-14" stroke="#55606e" stroke-width="1.6"/><path d="M${o + x} ${y - 14}h8l-3 3.5 3 3.5h-8z" fill="${f}"/>`;
  const piste = `M${o + 20} 112Q${o + 100} 116 ${o + 190} 160`;
  return `<g class="bb-ski" aria-hidden="true"><path d="${piste}" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".9"/>${fahne(70, 122, "#c8452c")}${fahne(125, 134, "#2f6fb0")}${fahne(165, 152, "#c8452c")}
    <path d="${lift}" stroke="#3a3f48" stroke-width="1.8" fill="none"/>${stuetzen}${[0, 3.5, 7, 10.5].map(d => sessel(-d)).join("")}
    ${fahrer(piste, "#f2b632", 6, -(o % 7))}${fahrer(piste, "#2f6fb0", 8, -((o / 100) % 8) - 3)}</g>`;
};
function hills(){
  /* Alpstein-Silhouette weit hinten, Hügel davor; beide breit, damit sie mitwandern können */
  const far = "M0 160 L60 130 90 140 140 90 160 100 190 60 210 70 230 40 250 66 280 58 310 90 360 80 420 120 470 100 540 130 600 110 680 140 760 120 840 150 900 130 980 150 1060 120 1140 140 1200 130 1200 200 0 200z";
  $(".bb-far").innerHTML = `<svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="${far}"/><path d="${far}" transform="translate(1200 0)"/></svg>`;
  const near = "M0 170 Q100 120 200 150 T400 140 T600 155 T800 135 T1000 150 T1200 145 V200 H0z";
  $(".bb-near").innerHTML = `<svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="${near}"/><g class="bb-trees">${Array.from({ length: 14 }, (_, i) => { const x = 40 + i * 85 + (i % 3) * 12, y = 150 - (i % 2) * 8;
    return `<path d="M${x} ${y}l14-44 14 44z"/><rect x="${x + 12}" y="${y}" width="4" height="8"/>${`<path class="bb-schneehut" d="M${x + 6} ${y - 26}l8-18 8 18q-8-4-16 0zM${x + 3} ${y - 10}q11-6 22 0" />`}`; }).join("")}</g></svg>`;
  welt();
}
const weltArt = () => (traegt().find(k => k.slot === "welt") || {}).id || "";
function welt(){ /* Skiwelt / Weltraumwelt an/aus (Kleiderknopf) */
  const art = weltArt(); ov.dataset.welt = art;
  ov.classList.toggle("bb-winter", art === "skiwelt"); ov.classList.toggle("bb-weltraum", art === "weltraum"); ov.classList.toggle("bb-f1", art === "f1welt"); ov.classList.toggle("bb-surf", art === "surfwelt"); ov.classList.toggle("bb-stadion", art === "stadion"); ov.classList.toggle("bb-alp", art === "alpwelt"); ov.classList.toggle("bb-tennis", art.startsWith("tennis")); ov.classList.toggle("bb-bad", art === "hallenbad"); ov.classList.toggle("bb-meer", art === "meer"); ov.classList.toggle("bb-thart", art === "tennishart"); ov.classList.toggle("bb-trasen", art === "tennisrasen");
  ov.querySelectorAll(".bb-skiwelt, .bb-schnee, .bb-all, .bb-f1deko, .bb-wdeko").forEach(e => e.remove());
  if (art === "weltraum"){ /* Pipo 10.12.: Planeten, Mond, Rakete, Sternschnuppen */
    $(".bb-sky").insertAdjacentHTML("beforeend", `<div class="bb-all" aria-hidden="true">${Array.from({ length: 70 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 70).toFixed(1)}%;--g:${rnd(1.5, 3.5).toFixed(1)}px;animation-delay:${rnd(0, 3).toFixed(1)}s"></i>`).join("")}
      <svg class="bb-planeten" viewBox="0 0 800 300" preserveAspectRatio="xMidYMin slice">
        <g transform="translate(640 70)"><circle r="34" fill="#e8a65a"/><path d="M-34 -4q34 8 68 0M-32 10q32 8 64 0M-30 -16q30 6 60 0" stroke="#c97b3a" stroke-width="4" fill="none" opacity=".6"/><ellipse rx="62" ry="12" fill="none" stroke="#f3d29a" stroke-width="5" transform="rotate(-14)"/></g>
        <g transform="translate(150 60)"><circle r="22" fill="#e9e6f2"/><circle cx="-7" cy="-5" r="5" fill="#c9c4da"/><circle cx="8" cy="6" r="4" fill="#c9c4da"/><circle cx="5" cy="-10" r="2.6" fill="#c9c4da"/></g>
        <g transform="translate(420 40)"><circle r="12" fill="#3f8fd6"/><path d="M-8 -4q4-6 10-2t6 6q-4 4-8 0t-8-4z" fill="#5fbf6a"/></g>
        <g transform="translate(300 120)"><circle r="7" fill="#d9534f"/></g>
        <g class="bb-rakete"><path d="M0 0q14-6 30 0q-16 6-30 0z" fill="#f2f2f5"/><path d="M30 0l8 0-8-3z" fill="#e2412b"/><circle cx="18" cy="0" r="2.6" fill="#5ac8ff"/><path d="M4 -2l-6-5v5zM4 2l-6 5v-5z" fill="#e2412b"/><path d="M-1 0q-12-3-18 0q6 3 18 0z" fill="#ffb347"/></g>
        <path class="bb-schnuppe" d="M0 0l60 18" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      </svg></div>`);
    return;
  }
  const deko = svg => $(".bb-near").insertAdjacentHTML("beforebegin", `<div class="bb-wdeko"><svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice">${svg}</svg></div>`);
  if (art === "meer"){ /* Pipo 11.12.: Unterwasser – Lichtstrahlen, Korallen, Seetang, Fische, Schatzkiste, Blasen */
    const fisch = (c, s2) => `<path d="M0 0q12-9 24 0q-12 9-24 0z" fill="${c}"/><path d="M0 0l-8-6v12z" fill="${s2}"/><circle cx="17" cy="-1.6" r="1.6" fill="#1d1d24"/><path d="M8 -5q3 5 0 10" stroke="${s2}" stroke-width="1.4" fill="none"/>`;
    deko(`${[80, 260, 470, 640].map((x, i) => `<path class="bb-strahl" style="animation-delay:${i * .9}s" d="M${x} 0h40l${60 + i * 10} 200h-70z" fill="#e6fbff" opacity=".12"/>`).join("")}
      <path d="M0 178q100-12 200 0t200 0t200 0t200 0v22H0z" fill="#e8d39a"/>
      ${[[40, "#ff6f61"], [210, "#ff9ec7"], [520, "#ff8a3d"], [700, "#c86fd9"]].map(([x, f]) => `<g transform="translate(${x} 180)"><path d="M0 0v-30M0 -14l-12-12M0 -20l10-14M-12 -26v-10M10 -34l6-6M0 -30l-4-10" stroke="${f}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`).join("")}
      ${[[120, 0], [150, .4], [380, .8], [600, .2], [760, .6]].map(([x, d]) => `<path class="bb-tang" style="animation-delay:${d}s;transform-origin:${x}px 190px" d="M${x} 190q-10-20 0-40t0-40" stroke="#2f8a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}
      <g transform="translate(300 168)"><path d="M0 0h40v18H0z" fill="#8b5a2b" stroke="#4a2f1a" stroke-width="2"/><path d="M-2 0q22-18 44 0z" fill="#a0692f" stroke="#4a2f1a" stroke-width="2"/><path d="M0 4h40" stroke="#f2b632" stroke-width="3"/><rect x="17" y="2" width="6" height="7" fill="#f2b632"/><circle cx="8" cy="-4" r="3" fill="#f2d14a"/><circle cx="30" cy="-3" r="2.6" fill="#f2d14a"/></g>
      <g transform="translate(440 186)"><path d="M0 0l4-9 4 9 9 1-7 6 3 9-9-5-8 5 3-9-7-6z" fill="#ff8a3d" stroke="#c8452c" stroke-width="1"/></g>
      ${[["#ffd23f", "#ff8a00", 40, 0], ["#5ac8ff", "#1f6fd1", 80, 3], ["#ff6fa8", "#c83a7a", 120, 6], ["#6dff9a", "#2f8a4a", 60, 9]].map(([c, s2, y, d]) => `<g class="bb-ufisch" style="animation-delay:-${d}s"><g transform="translate(0 ${y})">${fisch(c, s2)}</g></g>`).join("")}
      ${Array.from({ length: 12 }, (_, i) => `<circle class="bb-blase" style="animation-delay:${(i * .7).toFixed(1)}s;--x:${(i * 67 + 20) % 800}px" cx="0" cy="0" r="${2 + i % 3}" fill="none" stroke="#e6fbff" stroke-width="1.2"/>`).join("")}`);
    return;
  }
  if (art === "hallenbad"){ /* Pipo 11.12.: Hallenbad – geflieste Wände, Fenster, Sprungturm, Rutschbahn, Schwimmnudeln */
    deko(`<path d="M0 0h800v200H0z" fill="#dff1f7"/>${Array.from({ length: 41 }, (_, i) => `<path d="M${i * 20} 0v200" stroke="#bfe0ea" stroke-width="1.2"/>`).join("")}${Array.from({ length: 11 }, (_, i) => `<path d="M0 ${i * 20}h800" stroke="#bfe0ea" stroke-width="1.2"/>`).join("")}
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${150 + i * 90}" y="18" width="70" height="56" rx="4" fill="#bfe6ff" stroke="#fff" stroke-width="5"/><path d="M${185 + i * 90} 18v56" stroke="#fff" stroke-width="3"/>`).join("")}
      <path d="M0 150h800v50H0z" fill="#3fc1d9"/><path d="M0 150h800" stroke="#fff" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path class="bb-welle" style="animation-delay:${(i % 3) * .4}s" d="M${i * 100 + 10} 172q15-8 30 0t30 0" stroke="#e0fbff" stroke-width="3" fill="none"/>`).join("")}
      <g><path d="M60 150V60M100 150V60" stroke="#c9ced6" stroke-width="6"/><path d="M52 60h56v8H52zM52 100h56v8H52z" fill="#e2412b"/><path d="M104 64h50v5h-50z" fill="#1f6fd1"/><path d="M80 60V40" stroke="#c9ced6" stroke-width="4"/></g>
      <g><path d="M720 150V50" stroke="#c9ced6" stroke-width="6"/><path d="M700 50h40v6h-40z" fill="#c9ced6"/><path d="M712 56q-60 10-40 40q20 20-20 30q-30 8-40 24" stroke="#ffd23f" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M712 56q-60 10-40 40q20 20-20 30q-30 8-40 24" stroke="#ff8a00" stroke-width="3" fill="none" stroke-dasharray="8 10"/></g>
      ${[[300, "#ff6fa8"], [460, "#5fbf6a"], [560, "#ffd23f"]].map(([x, f]) => `<path d="M${x} 160q30-6 60 0" stroke="${f}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}`);
    return;
  }
  if (art.startsWith("tennis")){ const platz = { tennis: "#c8643c", tennishart: "#2f6fb0", tennisrasen: "#4f9a3c" }[art], rand = { tennis: "#c8643c", tennishart: "#3f8a4a", tennisrasen: "#3f8a2c" }[art]; /* Pipo 11.12.: Tenniswelt – Sandplatz, Netz, Schiedsrichterstuhl, Tribüne, fliegende Bälle */
    let fans = ""; for (let y = 34; y <= 92; y += 10) for (let x = 6; x <= 794; x += 9) fans += `<circle cx="${x + rnd(-1.5, 1.5)}" cy="${y}" r="3.3" fill="${["#f2c200", "#fff", "#1f6fd1", "#d71f26", "#5fbf6a", "#ff8a00"][Math.floor(rnd(0, 6))]}"/>`;
    deko(`<path d="M0 24h800v80H0z" fill="#2f5a45"/>${fans}<path d="M0 100h800v8H0z" fill="#1d3a2c"/>
      <path d="M0 108h800v92H0z" fill="${rand}"/><path d="M60 196L140 112H660L740 196z" fill="${platz}"/>${art === "tennisrasen" ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${140 + i * 65} 112h33l${8 + i * 2} 84h-33z" fill="#fff" opacity=".07"/>`).join("") : ""}<path d="M60 196L140 112H660L740 196" stroke="#fff" stroke-width="3" fill="none"/><path d="M110 150H690M400 112V196" stroke="#fff" stroke-width="2.4"/>
      <g><path d="M90 150V118M710 150V118" stroke="#3a3f48" stroke-width="5"/><path d="M90 120H710V150H90z" fill="#fff" fill-opacity=".25"/>${Array.from({ length: 62 }, (_, i) => `<path d="M${100 + i * 10} 120v30" stroke="#2b2724" stroke-width=".8" opacity=".6"/>`).join("")}${[124, 131, 138, 145].map(y => `<path d="M90 ${y}H710" stroke="#2b2724" stroke-width=".8" opacity=".6"/>`).join("")}<path d="M90 120H710" stroke="#fff" stroke-width="4"/></g>
      <g><path d="M752 196V122M776 196V122M752 140h24M752 164h24" stroke="#5c6370" stroke-width="4"/><path d="M744 112h40v12h-40z" fill="#2f5a45"/><circle cx="764" cy="100" r="7" fill="#6b4423"/><path d="M758 108h12v6h-12z" fill="#1f6fd1"/></g>
      <g><rect x="20" y="4" width="120" height="28" rx="4" fill="#1d1d24"/><text x="80" y="24" font-family="Arial,sans-serif" font-weight="900" font-size="15" fill="#f2c200" text-anchor="middle">15 : 40</text></g>
      ${[0, 1, 2].map(i => `<circle class="bb-tball" style="animation-delay:${i * 1.3}s" cx="0" cy="0" r="5" fill="#d8f03a" stroke="#9ab220" stroke-width="1"/>`).join("")}`);
    return;
  }
  if (art === "alpwelt"){ /* Pipo 10.12.: Alpstein – Säntis mit Antenne, Altmann, Alpwiese, Hütte, Kühe, Wanderweg-Schild */
    const kuh = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="16" ry="9" fill="#fff" stroke="#3a2a1e" stroke-width="1.4"/><path d="M-6 -6q4 5 0 10M6 -4q-3 4 2 8" stroke="#6b4423" stroke-width="5" fill="none"/><path d="M-10 8v8M-4 8v8M6 8v8M12 8v8" stroke="#3a2a1e" stroke-width="2.4"/><ellipse cx="19" cy="-4" rx="6" ry="5" fill="#fff" stroke="#3a2a1e" stroke-width="1.4"/><path d="M15 -9l-2-3M23 -9l2-3" stroke="#3a2a1e" stroke-width="1.4"/><circle cx="13" cy="4" r="2.4" fill="#f2c200" stroke="#a8740a"/></g>`;
    deko(`<path d="M0 120L60 70L110 92L170 30L205 64L250 40L300 80L360 34L372 20L378 34L420 60L480 44L540 86L600 50L660 90L720 60L800 96V200H0z" fill="#9aa7b8"/><path d="M160 40l10-10 12 14M352 42l8-8 10 12 8-4M590 58l10-8 10 10" stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M372 20V2M368 8h8M369 13h6" stroke="#e9edf2" stroke-width="2.4"/><circle cx="372" cy="1" r="2" fill="#e2412b"/>
      <path d="M0 150q120-40 260-14t280-6q140-26 260 10V200H0z" fill="#6fa64a"/><path d="M0 172q200-30 400-6t400 0V200H0z" fill="#5c9440"/>
      <g><path d="M560 148h44v26h-44z" fill="#b07a45" stroke="#5a3a1a" stroke-width="2"/><path d="M552 150l30-22 30 22z" fill="#6b4423"/><rect x="574" y="158" width="10" height="16" fill="#5a3a1a"/><rect x="590" y="154" width="8" height="7" fill="#ffe08a"/><path d="M598 132v-8" stroke="#5a3a1a" stroke-width="4"/></g>
      ${kuh(150, 170, 1)}${kuh(470, 176, .9)}${kuh(700, 166, .8)}
      <g><path d="M300 200v-34" stroke="#8a5a2b" stroke-width="4"/><path d="M286 162h36l6 6-6 6h-36z" fill="#f2c200" stroke="#a8740a" stroke-width="1.4"/><path d="M290 168h26" stroke="#2b2724" stroke-width="2"/></g>`);
    return;
  }
  if (art === "surfwelt"){ /* Pipo 10.12.: Surfstrand – Meer mit Wellen, Palmen, Sonnenschirm, Rettungsturm, Surfbretter im Sand */
    const palme = (x, h, k) => `<g><path d="M${x} 200q${k} ${-h / 2} ${k * 2} ${-h}" stroke="#8a5a2b" stroke-width="9" fill="none" stroke-linecap="round"/>${[-150, -110, -60, -20, 25].map(w => `<path d="M${x + k * 2} ${200 - h}q${Math.cos(w * Math.PI / 180) * 30} ${Math.sin(w * Math.PI / 180) * 30 - 10} ${Math.cos(w * Math.PI / 180) * 55} ${Math.sin(w * Math.PI / 180) * 55 + 18}" stroke="#2f9a4a" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}<circle cx="${x + k * 2 - 4}" cy="${206 - h}" r="5" fill="#6b4423"/><circle cx="${x + k * 2 + 5}" cy="${207 - h}" r="5" fill="#6b4423"/></g>`;
    deko(`<path d="M0 70h800v130H0z" fill="#3cc6d8"/><path d="M0 70h800v10H0z" fill="#8fe3ee"/>${Array.from({ length: 9 }, (_, i) => `<path class="bb-welle" style="animation-delay:${(i % 3) * .5}s" d="M${i * 95 - 20} ${100 + (i % 3) * 22}q20-14 40 0t40 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")}
      <g class="bb-surfer"><path d="M520 118q30-6 60 0q-30 6-60 0z" fill="#ff6fa8"/><circle cx="550" cy="96" r="6" fill="#6b4423"/><path d="M550 102v10M543 108l14-4M546 116l4-6 4 6" stroke="#6b4423" stroke-width="4" stroke-linecap="round" fill="none"/></g>
      ${palme(40, 115, 10)}${palme(330, 95, -8)}${palme(740, 120, -12)}
      <g><path d="M180 200V110" stroke="#fff" stroke-width="4"/><path d="M130 116q50-40 100 0z" fill="#ff6fa8"/><path d="M147 104q33-22 66 0" stroke="#fff" stroke-width="6" fill="none" stroke-dasharray="14 14"/></g>
      <g><path d="M600 200l10-60M660 200l-10-60" stroke="#c98d4a" stroke-width="6"/><path d="M596 140h68v-26h-68z" fill="#e2412b"/><path d="M596 114l34-14 34 14z" fill="#fff"/><path d="M606 126h48" stroke="#fff" stroke-width="5"/></g>
      ${[[420, "#ffd23f"], [452, "#1f6fd1"], [484, "#ff8a00"]].map(([x, f]) => `<g transform="rotate(-6 ${x} 200)"><path d="M${x - 9} 200q0-60 9-80q9 20 9 80z" fill="${f}" stroke="#2b2724" stroke-width="1.6"/><path d="M${x} 124v76" stroke="#fff" stroke-width="2"/></g>`).join("")}`);
    return;
  }
  if (art === "stadion"){ /* Pipo 10.12.: FCSG-Stadionwelt – grün-weisse Tribünen, Fans, Flutlicht, Fahnen (eigene Zeichnung, kein Wappen) */
    let fans = ""; for (let y = 82; y <= 176; y += 10) for (let x = 6; x <= 794; x += 9) fans += `<circle cx="${x + rnd(-1.5, 1.5)}" cy="${y}" r="3.3" fill="${rnd(0, 1) < .55 ? "#0d8a3a" : "#fff"}"/>`;
    deko(`<path d="M0 66h800v134H0z" fill="#d9dde3"/><path d="M0 58h800v10H0z" fill="#0d8a3a"/>${fans}
      <g class="bb-schal"><path d="M120 120h160v18H120z" fill="#0d8a3a"/><path d="M120 120h20v18h-20zM160 120h20v18h-20zM200 120h20v18h-20zM240 120h20v18h-20z" fill="#fff"/></g>
      <g><path d="M330 84h140v34H330z" fill="#0d8a3a" stroke="#fff" stroke-width="3"/><text x="400" y="110" font-family="Arial,sans-serif" font-weight="900" font-size="24" fill="#fff" text-anchor="middle">FCSG</text></g>
      <g class="bb-schal" style="animation-delay:.6s"><path d="M520 130h160v18H520z" fill="#fff"/><path d="M520 130h20v18h-20zM560 130h20v18h-20zM600 130h20v18h-20zM640 130h20v18h-20z" fill="#0d8a3a"/></g>
      ${[60, 740].map(x => `<g><path d="M${x} 200V10" stroke="#8a929c" stroke-width="6"/><path d="M${x - 26} 0h52v26h-52z" fill="#3a3f48"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<circle class="bb-flut" cx="${x - 19 + c * 12.6}" cy="${5 + r * 8}" r="3.4" fill="#fffbe0"/>`).join("")).join("")}</g>`).join("")}
      ${[200, 300, 500, 600].map((x, i) => `<g class="bb-f1fahne" style="animation-delay:${i * .25}s"><path d="M${x} 82V40" stroke="#5c6370" stroke-width="3"/><path d="M${x} 42h30v20h-30z" fill="${i % 2 ? "#fff" : "#0d8a3a"}" stroke="#0d8a3a" stroke-width="2"/></g>`).join("")}`);
    return;
  }
  if (art === "f1welt"){ /* Pipo 10.12.: Formel-1-Hintergrund – Tribüne mit Publikum, Startampel, Boxengebäude, Fahnen */
    const farben = ["#d71f26", "#f2c200", "#1f6fd1", "#ff8a00", "#13b5a6", "#fff", "#7c4dcc"];
    const leute = (x0, x1, y0, y1) => { let o = ""; for (let y = y0; y <= y1; y += 11) for (let x = x0; x <= x1; x += 9) o += `<circle cx="${x + rnd(-1.5, 1.5)}" cy="${y}" r="3.4" fill="${farben[Math.floor(rnd(0, farben.length))]}"/>`; return o; };
    $(".bb-near").insertAdjacentHTML("beforebegin", `<div class="bb-f1deko"><svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice">
      <path d="M30 60h340l-14-16H44z" fill="#d71f26"/><path d="M40 60v130M200 60v130M360 60v130" stroke="#5c6370" stroke-width="5"/>
      <path d="M40 64h320v136H40z" fill="#8d94a1"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<path d="M40 ${72 + i * 11}h320" stroke="#7b8290" stroke-width="2"/>`).join("")}${leute(46, 354, 70, 180)}
      <g><path d="M470 200V30M650 200V30" stroke="#3a3f48" stroke-width="7"/><rect x="462" y="26" width="196" height="30" rx="5" fill="#22262d"/>${[0, 1, 2, 3, 4].map(i => `<circle class="bb-ampel" style="animation-delay:${i * .4}s" cx="${500 + i * 30}" cy="41" r="9" fill="#e2412b"/>`).join("")}</g>
      <rect x="680" y="96" width="110" height="104" fill="#e9edf2"/><rect x="680" y="88" width="110" height="10" fill="#1f6fd1"/>${[0, 1, 2].map(i => `<rect x="${690 + i * 34}" y="112" width="24" height="16" rx="2" fill="#8fb4cc"/>`).join("")}<path d="M690 150h90" stroke="#c3c9d1" stroke-width="18"/>
      ${[410, 440, 700, 760].map((x, i) => `<g class="bb-f1fahne" style="animation-delay:${i * .3}s"><path d="M${x} 200V120" stroke="#5c6370" stroke-width="3"/><path d="M${x} 122h22v14h-22z" fill="${i % 2 ? "#f2c200" : "#151515"}"/><path d="M${x} 122h6v7h-6zM${x + 12} 122h6v7h-6zM${x + 6} 129h6v7h-6zM${x + 18} 129h4v7h-4z" fill="${i % 2 ? "#1f6fd1" : "#fff"}"/></g>`).join("")}
      ${Array.from({ length: 40 }, (_, i) => `<rect x="${i * 20}" y="186" width="10" height="7" fill="#151515"/><rect x="${i * 20 + 10}" y="186" width="10" height="7" fill="#fff"/><rect x="${i * 20 + 10}" y="193" width="10" height="7" fill="#151515"/><rect x="${i * 20}" y="193" width="10" height="7" fill="#fff"/>`).join("")}
    </svg></div>`);
    return;
  }
  if (art !== "skiwelt") return;
  $(".bb-near").insertAdjacentHTML("beforebegin", `<div class="bb-skiwelt"><svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice">${[0, 400].map(SKI_DEKO).join("")}</svg></div>`);
  $(".bb-sky").insertAdjacentHTML("beforeend", `<div class="bb-schnee" aria-hidden="true">${Array.from({ length: 60 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;animation-duration:${rnd(6, 14).toFixed(1)}s;animation-delay:-${rnd(0, 14).toFixed(1)}s;--g:${rnd(2, 6).toFixed(1)}px"></i>`).join("")}</div>`);
}

function stars(){ $(".bb-stars").innerHTML = Array.from({ length: 40 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 45).toFixed(1)}%;animation-delay:${rnd(0, 3).toFixed(1)}s"></i>`).join(""); }

/* ---------- Startseite ---------- */
function start(){
  cancelAnimationFrame(raf); G = null; ov.classList.remove("bb-spielt"); tipp(""); if ((ov.dataset.welt || "") !== weltArt()) welt();
  $(".bb-stage").className = "bb-stage m-morgen";
  const n = P.aeste, nx = naechstes(n), bs = bauStufe(n), z = zeit();
  $(".bb-world").innerHTML = ""; $(".bb-fx").innerHTML = ""; $(".bb-msg").textContent = "";
  hud();
  karte(`<div class="bb-start">
    <div class="bb-held${z.offen ? "" : " bb-nachts"}"><div class="bb-bau0">${bauSVG(bs)}</div><div class="bb-biber0 ${z.offen ? "bb-tanz" : "bb-schlaf"}">${biberSVG(traegt())}${z.offen ? "" : `<i class="bb-zzz" aria-hidden="true">Z<b>z</b><b>z</b></i>`}</div></div>
    <h2>Biber-Sprung</h2>
    <p class="bb-regel">Hilf dem Biber über drei Bäche zu seinem Bau. Tippe die fehlenden Buchstaben, dann springt er von selbst. Aber Achtung: Die Stämme treiben ab, und ab dem zweiten Bach lauert der Hecht!</p>
    <div class="bb-stufen" role="group" aria-label="Stufe">${[1, 2, 3, 4, 5, 6].map(s => `<button data-stufe="${s}" aria-pressed="${P.stufe === s}"${s === 6 ? ' class="bb-meister"' : ""}><b>${s === 6 ? '<svg class="bb-flamme" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/></svg>★★★★★' : "★".repeat(s)}<i>${"★".repeat(Math.max(0, 5 - s))}</i></b><span>${STUFEN[s].name}</span><small>${STUFEN[s].info}</small></button>`).join("")}</div>
    <p class="bb-rekord">${rekordText(P.stufe)}<span class="bb-stst">Sterne auf ${STUFEN[P.stufe].name}: ${sterneReihe(+P.sterne?.[P.stufe] || 0)}</span></p>
    <div class="bb-schatz bb-sternschatz"><span class="bb-stern">${STERN}${meineSterne()}</span><span>Sterne verdient · noch ${ASTSTERN - P.aeste % ASTSTERN} Äste bis zum nächsten Stern</span></div>
    <p class="bb-klein">Für je ${ASTSTERN} Äste gibt es 1 Stern. Dazu pro Stufe bis 3 Sterne: Bach 2 erreicht, alle Bäche geschafft, ohne ein Leben zu verlieren. Mit Sternen kaufst du in den Läden ein, zum Beispiel im Schach.</p>
    <div class="bb-schatz"><span class="bb-ast">${n}</span><span>Äste gesammelt${nx ? ` · noch ${nx.ab - n} bis: <b>${esc(nx.was)}</b>` : " · alles freigespielt!"}</span></div>
    <p class="bb-klein">Je schneller du tippst, desto mehr Äste: bis ${aesteMax(P.stufe)} pro Spiel.${STUFEN[P.stufe].mal ? ` Auf ${STUFEN[P.stufe].name} gibt es ${STUFEN[P.stufe].mal}-mal so viele Äste!` : ""}</p>
    ${(() => { /* Pipo 10.12.: die Kinder wählen die Welt selbst (Bach, Skiwelt, Weltraum); gesperrte zeigen, ab wie vielen Ästen */
      const wl = KLEIDER.filter(k => k.slot === "welt"); if (!wl.length) return "";
      const jetzt = weltArt();
      return `<p class="bb-wtitel">Tier wählen</p><div class="bb-welten" role="group" aria-label="Tier wählen"><button data-tier="" aria-pressed="${!istOtter() && !istSepp() && !istLeo()}">Biber</button>${n >= LEO_AB ? `<button data-tier="leo" aria-pressed="${istLeo()}">Schneeleopard</button>` : `<button disabled><svg class="bb-zuic" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Schneeleopard <small>ab ${LEO_AB} Ästen</small></button>`}${n >= OTTER_AB ? `<button data-tier="otter" aria-pressed="${istOtter()}">Otter</button>` : `<button disabled><svg class="bb-zuic" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Otter <small>ab ${OTTER_AB} Ästen</small></button>`}${n >= SEPP_AB ? `<button data-tier="sepp" aria-pressed="${istSepp()}">Sepp</button>` : `<button disabled><svg class="bb-zuic" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Sepp <small>ab ${SEPP_AB} Ästen</small></button>`}</div><p class="bb-wtitel">Welt wählen</p><div class="bb-welten" role="group" aria-label="Welt wählen"><button data-welt="" aria-pressed="${!jetzt}">Biberbach</button>${wl.map(k => n >= k.ab
        ? `<button data-welt="${k.id}" aria-pressed="${jetzt === k.id}">${esc(k.n)}</button>`
        : `<button disabled><svg class="bb-zuic" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> ${esc(k.n)} <small>ab ${k.ab} Ästen</small></button>`).join("")}</div>`; })()}
    ${(() => { /* Pipo 10.12.: Kleider in Kategorien */
      const da = KLEIDER.filter(k => n >= k.ab && k.slot !== "welt"); if (!da.length) return "";
      return `<div class="bb-kats">${KATEGORIEN.map(([name, slots]) => { const ks = da.filter(k => slots.includes(k.slot)); return ks.length ? `<div class="bb-kat"><p>${name}</p><div class="bb-kleider" role="group" aria-label="${esc(name)}">${ks.map(k => `<button data-kleid="${k.id}" aria-pressed="${!!P.an[k.id]}">${esc(k.n)}</button>`).join("")}</div></div>` : ""; }).join("")}</div>`; })()}
    ${z.offen ? `<div class="bb-uhr" aria-live="polite">${uhrHTML(z)}</div><button class="bb-b1 bb-los" data-los>Los geht's!</button>`
      : z.vorbei ? `<div class="bb-zu"><b>Das Spiel ist vorbei.</b><span>Viel Glück bei der Prüfung!</span></div>`
      : `<div class="bb-zu"><b>Der Biber schläft gerade.</b>${z.naechst ? `<span>Nächstes Mal: heute um <b>${esc(z.naechst)} Uhr</b></span>` : ""}<span>Heute: ${esc(z.zeiten)}</span>${z.morgen ? `<span>Morgen: ${esc(z.morgen)}</span>` : ""}</div>`}</div>`);
  setTimeout(() => { if (ov && !$(".bb-pw")) $(".bb-los")?.focus({ preventScroll: true }); }, 50);
  /* Die Uhr läuft mit, solange die Startseite offen ist; geht das Fenster zu oder auf, wird die Startseite neu gezeichnet */
  clearInterval(uhrT); uhrT = setInterval(() => {
    if (!ov || G || !$(".bb-start")){ clearInterval(uhrT); return; }
    const y = zeit(); if (y.offen !== z.offen){ start(); return; }
    const u = $(".bb-uhr"); if (u) u.innerHTML = uhrHTML(y);
  }, 15000);
}
let uhrT = 0;

/* ---------- Spiel ---------- */
function spiel(){
  karte(""); ov.classList.add("bb-spielt");
  G = { stufe: P.stufe, pool: pool(P.stufe), bach: 0, leben: STUFEN[P.stufe].leben || 3, pkt: 0, serie: 0, aeste: 0, richtig: 0, total: 0, fehler: [], lauf: true, sperre: false, pause: false, wieder: [] };
  bach(0);
  raf = requestAnimationFrame(tick);
}
function naechstesWort(){
  /* Falsch geschriebene Wörter kommen später nochmals (nicht direkt danach) */
  const w = G.wieder.find(w => w.ab <= G.total); if (w){ G.wieder.splice(G.wieder.indexOf(w), 1); return { ...w.w }; }
  if (!G.pool.length) G.pool = pool(G.stufe);
  const n = G.pool.pop(), u = parse(n.x, n.kat);
  /* Pipo 11.12.: Fehlerwörter – das Wort steht falsch geschrieben da (andere Füllung derselben Regel), das Kind tippt es richtig. Mehr Zeit dafür. */
  const fw = STUFEN[G.stufe].fw, paar = u.kat.split(" oder ");
  if (fw && u.kat !== "gross oder klein" && paar.length === 2 && paar.includes(u.gap) && Math.random() < fw) return { ...u, fw: true, falsch: u.pre + paar.find(o => o !== u.gap) + u.suf };
  return u;
}
function bach(b){
  G.bach = b; G.pos = -1; G.sperre = false; G.aesteStart = G.aeste;
  const st = $(".bb-stage"); st.className = "bb-stage m-" + MOODS[b].k;
  const world = $(".bb-world"); world.innerHTML = "";
  /* Ufer, Bau, Seerosen, Schilf */
  world.insertAdjacentHTML("beforeend", `<div class="bb-ufer u0"></div><div class="bb-ufer u1"></div><div class="bb-bau">${bauSVG(bauStufe(P.aeste + G.aeste))}</div>`
    + Array.from({ length: 10 }, (_, i) => `<i class="bb-deko ${i % 3 ? "bb-rose" : "bb-schilf"}" data-i="${i}"></i>`).join(""));
  const hecht = shuffle([1, 2, 3, 4, 5]).slice(0, Math.min(5, b + (STUFEN[G.stufe].hecht || 0)));
  const gold = 1 + Math.floor(Math.random() * 5);
  G.logs = Array.from({ length: STAEMME }, (_, i) => mkLog(i, hecht.includes(i), i === gold && !hecht.includes(i)));
  G.biber = document.createElement("div"); G.biber.className = "bb-biber"; G.biber.innerHTML = biberSVG(traegt()); world.append(G.biber);
  G.hecht = document.createElement("div"); G.hecht.className = "bb-hecht"; G.hecht.innerHTML = HECHT; G.hecht.hidden = true; world.append(G.hecht);
  hud(); layout(true);
  banner(`Bach ${b + 1} von ${BAECHE}`, MOODS[b].t);
  setTimeout(() => G && naechsterStamm(), 1300);
}
function mkLog(i, hecht, gold){
  const w = naechstesWort();
  const el = document.createElement("div"); el.className = "bb-log" + (gold ? " gold" : "") + (hecht ? " hecht" : "");
  el.innerHTML = `<div class="bb-bob" style="animation-delay:${(-i * .37).toFixed(2)}s">${LOG}<div class="bb-plq">${w.fw ? `<s class="bb-fw">${esc(w.falsch)}</s><i class="bb-gap" hidden></i>` : `${esc(w.pre)}<i class="bb-gap"></i>${esc(w.suf)}`}</div><div class="bb-tm"><i></i></div></div>`;
  $(".bb-world").append(el);
  return { i, el, w, hecht, gold, yf: i % 2 ? .74 : .64, done: false };
}
/* Geometrie aus der aktuellen Bühnengrösse */
function geo(){ const s = $(".bb-stage"), W = s.clientWidth, H = s.clientHeight;
  const sc = Math.max(1, Math.min(1.7, H / 430)), gap = Math.max(130 * sc + 16, Math.min(270, W * .34)); return { W, H, sc, gap, x0: 60, lx: i => 60 + gap * (i + 1), bank: 60 + gap * (STAEMME + .75) }; }
function bPos(){ const g = geo(); if (G.pos < 0) return [g.x0, g.H * .5]; if (G.pos >= STAEMME) return [g.bank + 40, g.H * .5]; const l = G.logs[G.pos]; return [g.lx(l.i) + (l.dx || 0), g.H * l.yf - 12 * g.sc + (l.drift || 0)]; }
const logT = (l, g) => `translate(${g.lx(l.i) - 60 + (l.dx || 0)}px,${g.H * l.yf - 20 + (l.drift || 0)}px) scale(${g.sc})`;
function cam(x){ const g = geo(); return Math.max(0, Math.min(x - g.W * .3, g.bank + 260 - g.W)); }
function setCam(x, sofort){
  const c = cam(x), w = $(".bb-world"), f = $(".bb-far svg"), n = $(".bb-near svg");
  [w, f, n].forEach(e => e && (e.style.transition = sofort || RUHIG ? "none" : ""));
  w.style.transform = `translateX(${-c}px)`; if (f) f.style.transform = `translateX(${-c * .12}px)`; if (n) n.style.transform = `translateX(${-c * .35}px)`;
}
function layout(sofort){
  if (!ov || !G || !G.logs) return;
  const g = geo(), bw = Math.min(150, Math.max(84, Math.min(g.W * .22, g.H * .27)));
  ov.style.setProperty("--bw", bw + "px");
  $(".bb-ufer.u0").style.cssText = `left:-400px;width:${g.x0 + 440}px`;
  $(".bb-ufer.u1").style.cssText = `left:${g.bank}px;width:900px`;
  $(".bb-bau").style.cssText = `left:${g.bank + 90}px`;
  ov.querySelectorAll(".bb-deko").forEach(d => { const i = +d.dataset.i; d.style.left = (g.x0 + 40 + i * g.gap * .7) + "px"; d.style.top = (g.H * (i % 2 ? .86 : .58)) + "px"; });
  for (const l of G.logs) if (!l.weg) l.el.style.transform = logT(l, g);
  const [x, y] = bPos(); if (!G.hopping){ G.biber.style.transform = `translate(${x - bw / 2}px,${y - bw * .7}px)`; }
  setCam(x, sofort === true);
}
function naechsterStamm(){
  if (!G || !G.lauf) return;
  const l = G.logs[G.pos + 1];
  if (!l){ ufer(); return; }
  G.ziel = l; l.el.classList.add("ziel"); G.sperre = false;
  const s = STUFEN[G.stufe];
  G.dauer = s.zeit * 1000 * Math.pow(.88, G.bach) * (l.hecht ? .75 : 1) * (l.w.fw ? 2.6 : 1); /* Fehlerwort: ganzes Wort tippen, darum mehr Zeit (Pipo 11.12.) */
  G.t0 = performance.now();
  $(".bb-pre").textContent = l.w.fw ? "" : l.w.pre; $(".bb-suf").textContent = l.w.fw ? "" : l.w.suf;
  const inp = $(".bb-in"); inp.value = ""; inp.maxLength = l.w.fw ? 30 : 6; inp.placeholder = l.w.fw ? "Wort richtig schreiben" : ""; $(".bb-bar").classList.toggle("bb-fwbar", !!l.w.fw); fokus();
  if (l.w.fw && !l.hecht) meldung("Fehlerwort! Schreib es richtig.", "warn");
  tipp(l.w.kat);
  if (l.hecht){ G.hecht.hidden = false; G.hecht.classList.remove("spring", "beiss"); meldung("Achtung, der Hecht kommt!", "warn"); ton("falsch"); }
}
function tick(now){
  raf = requestAnimationFrame(tick);
  if (!G || !G.ziel || G.sperre || G.pause) return;
  const p = Math.min(1, (now - G.t0) / G.dauer), l = G.ziel, g = geo();
  const bar = l.el.querySelector(".bb-tm i"); bar.style.transform = `scaleX(${1 - p})`; l.el.classList.toggle("knapp", p > .7);
  l.drift = p * g.H * .07; l.dx = p * 10; l.el.style.transform = logT(l, g);
  if (l.hecht){ const hx = g.lx(l.i) - 20 + (1 - p) * g.W * .75, hy = g.H * l.yf + 22 * g.sc; G.hecht.style.transform = `translate(${hx}px,${hy}px) scale(${g.sc})`; }
  if (p >= 1) fehler(true);
}
/* Pipo 7.12.: Die Kinder spielen am iPad, darum ohne Enter: Kurz nach dem letzten Tippen springt der Biber von selbst.
   Bewusst mit kurzer Pause statt sofort beim richtigen Wort, sonst verrät das Warten, dass noch ein Buchstabe fehlt (s/ss). */
const AUTO_MS = 1100;
let autoT = 0;
function auto(v){
  clearTimeout(autoT); const go = $(".bb-go"); go.classList.remove("auto");
  if (!String(v).trim() || !G || !G.ziel || G.sperre) return;
  const ms = G.ziel.w.fw ? 2600 : AUTO_MS; /* Fehlerwort: längere Pause, weil das ganze Wort getippt wird */
  void go.offsetWidth; go.style.setProperty("--auto", ms + "ms"); go.classList.add("auto");
  autoT = setTimeout(() => { go.classList.remove("auto"); pruefe(); }, ms);
}
function pruefe(){
  clearTimeout(autoT); $(".bb-go")?.classList.remove("auto");
  if (!G || !G.ziel || G.sperre || G.pause) return;
  const inp = $(".bb-in"), v = norm(inp.value); if (!v) return;
  const w = G.ziel.w, ok = w.fw ? v === norm(w.wort) : w.kat === "gross oder klein" /* Pipo 11.12.: hier zählt Gross/Klein */
    ? inp.value.trim() === w.gap || inp.value.trim().replace(/\s+/g, "") === w.wort.replace(/\s+/g, "")
    : norm(w.pre + v + w.suf) === norm(w.wort) || v === norm(w.wort);
  G.total++;
  ok ? richtig() : fehler(false);
}
const AESTE_MAX = 48;
/* Pipo 10.12.: Stufe 4 und 5 schwieriger, dafür mehr Äste (mal) und höhere Grenze (max) */
const aesteMax = st => STUFEN[st].max || AESTE_MAX;
const ast = n => { G.aeste = Math.min(aesteMax(G.stufe), G.aeste + n * (STUFEN[G.stufe].mal || 1)); };
async function richtig(){
  const l = G.ziel, g = geo(); G.sperre = true; G.ziel = null; G.richtig++; merkeFalsch(l.w.x, -1);
  l.el.classList.remove("ziel", "knapp"); l.el.classList.add("ok");
  l.el.querySelector(".bb-gap").textContent = l.w.gap; const fwEl = l.el.querySelector(".bb-fw"); if (fwEl){ fwEl.outerHTML = `<b class="bb-fwok">${esc(l.w.wort)}</b>`; }
  G.serie++; const turbo = G.serie >= 3, zeit = Math.max(0, 1 - (performance.now() - G.t0) / G.dauer);
  let plus = (10 + Math.round(zeit * 10)) * (turbo ? 2 : 1);
  /* Pipo 10.12.: je schneller, desto mehr Äste (schnell = mehr als die halbe Zeit übrig), pro Spiel höchstens AESTE_MAX */
  const schnell = zeit >= (STUFEN[G.stufe].schnell || .5); ast(schnell ? 2 : 1); /* Pipo 10.12.: Stufe 4/5 hatten im 3. Bach (kurze Zeit) fast keine Äste mehr → dort reicht ein Drittel der Zeit, und das Maximum ist höher */
  ton("ok");
  if (l.gold){ ton("gold"); ast(2); if (G.leben < (STUFEN[G.stufe].leben || 3)){ G.leben++; meldung("Goldstamm! Ein Leben dazu", "gold"); } else { plus += 30; meldung("Goldstamm! +30 Bonus", "gold"); } funken(l.el, 16, "gold"); }
  else if (turbo && G.serie === 3) meldung("Turbo-Biber! Punkte ×2", "turbo");
  else if (l.hecht) meldung("Knapp entwischt!", "ok");
  G.pkt += plus; plusText(l.el, "+" + plus);
  if (schnell && G.aeste < aesteMax(G.stufe)) setTimeout(() => G && plusText(l.el, `Schnell! +${2 * (STUFEN[G.stufe].mal || 1)} Äste`), 350);
  const inp = $(".bb-in"); inp.value = "";
  await wait(250);
  await hop(G.pos + 1);
  if (l.hecht && G){ G.hecht.classList.add("spring"); platsch(g.lx(l.i) + 40, g.H * .8); setTimeout(() => G && (G.hecht.hidden = true), 900); }
  hud();
  if (G) naechsterStamm();
}
function hop(to){
  return new Promise(res => {
    const [x0, y0] = bPos(); G.pos = to; const [x1, y1] = bPos(); const bw = parseFloat(getComputedStyle(ov).getPropertyValue("--bw")) || 96;
    const a = `translate(${x0 - bw / 2}px,${y0 - bw * .7}px)`, b = `translate(${x1 - bw / 2}px,${y1 - bw * .7}px)`, m = `translate(${(x0 + x1) / 2 - bw / 2}px,${Math.min(y0, y1) - bw * .7 - bw * .9}px)`;
    G.hopping = true; ton("hop"); setCam(x1);
    const an = G.biber.animate(RUHIG ? [{ transform: b }] : [{ transform: a + " scale(1.1,.85)" }, { transform: m + " rotate(-12deg) scale(.95,1.08)", offset: .5 }, { transform: b + " scale(1.15,.82)", offset: .85 }, { transform: b }],
      { duration: RUHIG ? 1 : 650, easing: "ease-in-out" });
    an.onfinish = () => { if (!G) return res(); G.hopping = false; G.biber.style.transform = b; const l = G.logs[to];
      if (l){ l.el.querySelector(".bb-bob").animate([{ transform: "translateY(0)" }, { transform: "translateY(7px)" }, { transform: "translateY(0)" }], { duration: 400 }); spritzer(x1, y1 + 20, 6); }
      res(); };
  });
}
async function fehler(zeit){
  const l = G.ziel, g = geo(); G.sperre = true; G.ziel = null; G.serie = 0; G.leben--;
  merkeFalsch(l.w.x, 1); G.fehler.push(l.w.wort); G.wieder.push({ w: l.w, ab: G.total + 3 }); /* mit Thema, damit der Tipp auch beim zweiten Mal erscheint (Pipo 7.12.) */
  const inp = $(".bb-in"); $(".bb-bar").classList.add("no"); setTimeout(() => $(".bb-bar")?.classList.remove("no"), 450);
  ton("falsch"); hud(true);
  if (l.hecht){ G.hecht.classList.add("beiss"); await wait(350); }
  /* Stamm kippt und treibt weg */
  l.weg = true; l.el.classList.remove("ziel", "knapp"); l.el.classList.add("weg");
  { const T = logT(l, g); l.el.animate(RUHIG ? [{ opacity: 0 }] : [{ transform: T }, { transform: T + " rotate(-25deg)", offset: .2 }, { transform: T + " translate(70px,130px) rotate(25deg)", opacity: 0 }], { duration: 1500, easing: "ease-in", fill: "forwards" }); }
  ton("platsch"); platsch(g.lx(l.i), g.H * l.yf + 10);
  G.biber.classList.add("nass"); setTimeout(() => G && G.biber.classList.remove("nass"), 900);
  meldung(`${zeit ? (l.hecht ? "Der Hecht war schneller!" : "Der Stamm ist weggetrieben!") : "Platsch!"} So schreibt man es: <b>${esc(l.w.pre)}<u>${esc(l.w.gap)}</u>${esc(l.w.suf)}</b>`, "falsch", 2600);
  if (l.hecht) setTimeout(() => G && (G.hecht.hidden = true), 700);
  await wait(1900);
  if (!G) return;
  l.el.remove();
  if (G.leben <= 0){ ende(false); return; }
  /* Neuer Stamm schwimmt herbei */
  const n = mkLog(l.i, false, false); G.logs[l.i] = n; layout();
  n.el.animate([{ opacity: 0, marginLeft: "280px" }, { opacity: 1, marginLeft: "0" }], { duration: 800, easing: "ease-out" });
  await wait(700);
  if (G) naechsterStamm();
}
async function ufer(){
  G.sperre = true; ast(3);
  $(".bb-pre").textContent = ""; $(".bb-suf").textContent = ""; $(".bb-in").value = ""; tipp("");
  await hop(STAEMME); if (!G) return;
  ton("sieg"); G.biber.classList.add("bb-tanz");
  const bau = $(".bb-bau"); bau.innerHTML = bauSVG(bauStufe(P.aeste + G.aeste)); bau.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 500 });
  funken(bau, 12, "ast");
  banner(`Bach ${G.bach + 1} geschafft!`, `+${G.aeste - G.aesteStart} Äste für den Bau`);
  await wait(2100); if (!G) return;
  G.biber.classList.remove("bb-tanz");
  if (G.bach + 1 >= BAECHE){ ende(true); return; }
  const st = $(".bb-stage"); st.classList.add("bb-iris"); await wait(650); if (!G) return;
  bach(G.bach + 1); st.classList.remove("bb-iris"); st.classList.add("bb-iris-auf"); setTimeout(() => st.classList.remove("bb-iris-auf"), 700);
}
function ende(sieg){
  G.lauf = false; cancelAnimationFrame(raf); const s = G.stufe, alt = P.best[s] || 0, rekord = G.pkt > alt;
  const altAlle = Math.max(ALLE[s], alt), rekordAlle = G.pkt > altAlle && G.pkt > 0;
  const sternVorher = meineSterne(), stAlt = +P.sterne?.[s] || 0;
  const stNeu = sieg ? (G.leben >= (STUFEN[s].leben || 3) ? 3 : 2) : G.bach >= 1 ? 1 : 0;
  if (!P.sterne || typeof P.sterne !== "object") P.sterne = {};
  if (stNeu > stAlt) P.sterne[s] = stNeu;
  const vorher = P.aeste; P.aeste += G.aeste; if (rekord) P.best[s] = G.pkt; save(); alleMelden(s, G.pkt);
  const sternPlus = meineSterne() - sternVorher;
  const neu = KLEIDER.filter(k => vorher < k.ab && P.aeste >= k.ab), bauNeu = bauStufe(P.aeste) > bauStufe(vorher);
  if (sieg) ton("sieg");
  const zu = !zeit().offen;
  const fehlerListe = [...new Set(G.fehler)];
  const w = G.fehler.length ? fehlerListe.map(x => { const t = Object.values(WL).flatMap(o => Object.values(o).flat()).find(y => y.replace(/\|/g, "") === x) || x; const [a, b, c] = t.split("|");
    return `<li>${esc(a)}<u>${esc(b || "")}</u>${esc(c || "")}</li>`; }).join("") : "";
  const nx = naechstes(P.aeste);
  karte(`<div class="bb-ende">
    <div class="bb-held"><div class="bb-bau0">${bauSVG(bauStufe(P.aeste))}</div><div class="bb-biber0 ${sieg ? "bb-tanz" : "bb-traurig"}">${biberSVG(traegt())}</div></div>
    <h2>${sieg ? "Geschafft! Der Biber ist zu Hause." : "Platsch! Keine Leben mehr."}</h2>
    <div class="bb-zahlen"><span><b>${G.pkt}</b>Punkte${rekordAlle ? `<em>Bester von allen!</em>` : rekord ? `<em>Neuer Rekord!</em>` : ""}</span><span><b>${G.richtig}</b>richtig</span><span><b>+${G.aeste}</b>Äste</span></div>
    <div class="bb-sternplus${sternPlus ? "" : " leer"}"><span class="bb-stern">${STERN}+${sternPlus}</span><span>${sternPlus ? `${sternPlus === 1 ? "Stern" : "Sterne"} verdient! Du hast jetzt ${meineSterne()} Sterne.` : `Noch ${ASTSTERN - P.aeste % ASTSTERN} Äste bis zum nächsten Stern.`}</span></div>
    <p class="bb-rekord">${STUFEN[s].name}: ${rekordText(s)}<span class="bb-stst">Sterne auf ${STUFEN[s].name}: ${sterneReihe(+P.sterne[s] || 0)}${stNeu > stAlt ? " <em>neu!</em>" : ""}</span></p>
    ${neu.length ? `<p class="bb-neu">Neu für deinen Biber: <b>${neu.map(k => esc(k.n)).join(", ")}</b>. Zieh es auf der Startseite an!</p>` : ""}
    ${bauNeu ? `<p class="bb-neu">Dein Biberbau ist grösser geworden!</p>` : ""}
    ${nx ? `<p class="bb-klein">Noch ${nx.ab - P.aeste} Äste bis: ${esc(nx.was)}</p>` : ""}
    ${w ? `<div class="bb-fehler"><p>Diese Wörter schreibt man so:</p><ul>${w}</ul></div>` : ""}
    ${zu ? `<p class="bb-neu">Jetzt schläft der Biber. Später kannst du wieder spielen.</p>` : ""}
    <div class="bb-btns"><button class="bb-b2" data-menu>Zur Auswahl</button>${zu ? "" : `<button class="bb-b1" data-los>Nochmals spielen</button>`}</div></div>`);
  setTimeout(() => $(".bb-ende [data-los], .bb-ende [data-menu]")?.focus({ preventScroll: true }), 50);
}

/* ---------- Anzeige und Effekte ---------- */
function hud(schaden){
  const h = $(".bb-herz"); if (!h) return;
  const L = G ? G.leben : 3;
  h.innerHTML = Array.from({ length: G ? STUFEN[G.stufe].leben || 3 : 3 }, (_, i) => i).map(i => `<i class="${i < L ? "voll" : "leer"}${schaden && i === L ? " bricht" : ""}">${HERZ}</i>`).join("");
  $(".bb-bach").textContent = G ? `Bach ${G.bach + 1}/${BAECHE}` : "";
  $(".bb-pkt").textContent = G ? `${G.pkt} Punkte` : "";
  const r = $(".bb-hs"); if (r) r.innerHTML = G ? `Rekord ${P.best[G.stufe] || 0} · Alle ${Math.max(ALLE[G.stufe], P.best[G.stufe] || 0)}` : "";
  $(".bb-turbo").hidden = !(G && G.serie >= 3);
}
function tipp(kat){ const t = $(".bb-tipp"); if (!t) return; const x = TIPPS[kat]; t.hidden = !x; const st = $(".bb-stage");
  if (!x){ st.style.setProperty("--tiph", "0px"); return; }
  t.innerHTML = `<b>Tipp: ${esc(x[0])}</b><span>${esc(x[1])}</span>`; st.style.setProperty("--tiph", t.offsetHeight + 10 + "px"); t.animate([{ opacity: 0, transform: "translate(-50%,-8px)" }, { opacity: 1, transform: "translate(-50%,0)" }], { duration: 300 }); }
function meldung(html, art, ms = 1600){
  const m = $(".bb-msg"); if (!m) return; m.className = "bb-msg zeigt " + (art || ""); m.innerHTML = html;
  clearTimeout(meldung.t); meldung.t = setTimeout(() => m && (m.className = "bb-msg"), ms);
}
function banner(a, b){ const fx = $(".bb-fx"); const d = document.createElement("div"); d.className = "bb-banner"; d.innerHTML = `<b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ""}`; fx.append(d); setTimeout(() => d.remove(), 2000); }
function rel(el){ const r = el.getBoundingClientRect(), s = $(".bb-fx").getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 3]; }
function plusText(el, t){ const [x, y] = rel(el), d = document.createElement("div"); d.className = "bb-plus"; d.textContent = t; d.style.left = x + "px"; d.style.top = y + "px"; $(".bb-fx").append(d); setTimeout(() => d.remove(), 1100); }
function funken(el, n, art){ if (RUHIG) return; const [x, y] = rel(el), fx = $(".bb-fx");
  for (let i = 0; i < n; i++){ const d = document.createElement("i"); d.className = "bb-funke " + art; const a = Math.PI * 2 * i / n + rnd(-.2, .2), r = rnd(40, 90);
    d.style.left = x + "px"; d.style.top = y + "px"; d.style.setProperty("--x", Math.cos(a) * r + "px"); d.style.setProperty("--y", Math.sin(a) * r - 20 + "px"); d.style.setProperty("--r", rnd(-180, 180) + "deg"); fx.append(d); setTimeout(() => d.remove(), 1000); } }
function spritzer(wx, wy, n){ if (RUHIG) return; const w = $(".bb-world");
  for (let i = 0; i < n; i++){ const d = document.createElement("i"); d.className = "bb-tropfen"; d.style.left = wx + rnd(-20, 20) + "px"; d.style.top = wy + "px";
    d.style.setProperty("--x", rnd(-40, 40) + "px"); d.style.setProperty("--y", rnd(-60, -20) + "px"); w.append(d); setTimeout(() => d.remove(), 800); } }
function platsch(wx, wy){ spritzer(wx, wy, 14); const w = $(".bb-world"), r = document.createElement("i"); r.className = "bb-ring"; r.style.left = wx + "px"; r.style.top = wy + "px"; w.append(r); setTimeout(() => r.remove(), 1000); }
/* Ab und zu springt ein Fischlein (nur Dekoration) */
setInterval(() => { if (!ov || !G || RUHIG || document.hidden) return; const w = $(".bb-world"), g = geo(), c = cam(bPos()[0]);
  const d = document.createElement("i"); d.className = "bb-fisch"; d.style.left = c + rnd(.15, .9) * g.W + "px"; d.style.top = g.H * rnd(.7, .9) + "px"; w.append(d); setTimeout(() => d.remove(), 1300); }, 4200);

/* Escape: Spiel beenden-Frage oder schliessen */
addEventListener("keydown", e => { if (!ov || e.key !== "Escape" || window.Mitnehmen?.offen()) return; e.preventDefault(); $("[data-zu]").click(); }, true);
/* Pipo 10.12.: iPad mit angeschlossener Tastatur – Safari gibt die Tasten nicht immer an das Feld weiter
   (Fokus ohne Antippen). Darum nimmt das Spiel Buchstaben, Löschen und Enter immer selber an (auch wenn das Feld keinen Fokus hat). */
addEventListener("keydown", e => {
  if (!ov || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  const pw = $(".bb-pwin"), i = pw || (G && G.lauf && !G.pause ? $(".bb-in") : null);
  if (!i || e.isComposing || (!pw && G.sperre)) return;
  const k = e.key;
  if (k === "Backspace"){ i.value = i.value.slice(0, -1); }
  else if (k === "Enter"){ e.preventDefault(); i.form?.requestSubmit ? i.form.requestSubmit() : i.form?.dispatchEvent(new Event("submit", { cancelable: true })); return; }
  else if (k.length === 1 && /[\p{L}\s]/u.test(k)){ if (i.maxLength > 0 && i.value.length >= i.maxLength) { e.preventDefault(); return; } i.value += k; }
  else return;
  e.preventDefault(); i.dispatchEvent(new Event("input", { bubbles: true }));
  try{ i.focus({ preventScroll: true }); }catch(x){}
});

const stand = () => { P = Object.assign(P, LS.get(KEY, {}) || {}); alleLaden(); return { rekord: Math.max(0, ...Object.values(P.best || {})), alle: Math.max(0, ...Object.values(ALLE), ...Object.values(P.best || {})), aeste: P.aeste, sterne: meineSterne() }; };
const bild = () => `<span class="bb-mini"><span class="bb-mbau">${bauSVG(bauStufe(P.aeste))}</span><span class="bb-mbiber">${biberSVG(traegt())}</span></span>`;
window.BiberSprung = { open, close, offen: () => !!ov, stand, bild, zeit, ende: d => { ENDE = d || null; } };
})();
