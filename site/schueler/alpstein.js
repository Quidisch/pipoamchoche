/* Alpstein-Blick (Pipo 10.12.): interaktives NMG-Spiel zum Blatt «Blick zum Säntis» / «Blick in den Alpstein».
   Bild = gleiche Ansicht wie die Übungsprüfungen (pruefung-bilder/alpstein.svg, Blickwinkel wie AB 1.11), hier ohne Nummern
   (alpstein-blick.svg). Steinbock Sepp hüpft zu den Orten. Keine Höhen (Pipo: keine Höhen auswendig).
   - Entdecken: Nummern antippen, Name und Art erscheinen.
   - Fernrohr-Suche Level 1–3: Ein Name erscheint, das Kind zeigt den Ort im Bild. Gedrückt halten = Fernrohr (Lupe),
     Loslassen = Antwort. Level 1 mit Punkten, Level 2 ohne Punkte, Level 3 im Nebel (nur das Fernrohr sieht klar).
     3 Herzen, Zeit wird knapper, goldenes Edelweiss (doppelte Punkte + Herz).
   - Wegweiser: Die Namensschilder an den richtigen Ort stecken (ziehen oder antippen + Ort antippen).
   - Nummern-Profi: Namen zur Nummer schreiben, wie in der Prüfung.
   Alles bleibt auf dem Gerät (localStorage schueler.alpstein). */
"use strict";
(() => {
const BILD = "alpstein-blick.svg";
/* x/y = Punkt im Bild, c = Nummernkreis oben, l = Anfang der Linie (wie in der Prüfung), s = Schild-Versatz */
const ORTE = [
  { n: 1, name: "Zwinglipass", a: "der", art: "Pass", x: 77, y: 146, c: [29.6, 3.9], l: [30, 20], s: [10, 30], info: "Ein Pass ist ein Übergang zwischen zwei Bergen. Über den Zwinglipass wandert man ins Toggenburg." },
  { n: 2, name: "Marwees", a: "die", art: "Bergkette", x: 166, y: 177, c: [104.2, 1.2], l: [104, 17], s: [0, 30], info: "Eine lange, schmale Bergkette mitten im Alpstein." },
  { n: 3, name: "Altmann", a: "der", art: "Berg", x: 192, y: 71, c: [159.9, -0.6], l: [160, 15], s: [0, -24], info: "Ein spitzer Felsgipfel. Nach dem Säntis der zweithöchste Berg im Alpstein." },
  { n: 4, name: "Meglisalp", a: "die", art: "Alp", x: 288, y: 270, c: [236.8, -3.3], l: [237, 13], s: [0, 30], info: "Eine Alp mit einem kleinen Bergdorf und einer Kapelle, oberhalb vom Seealpsee." },
  { n: 5, name: "Rotsteinpass", a: "der", art: "Pass", x: 300, y: 124, c: [296.1, -6], l: [296, 10], s: [0, 30], info: "Ein Pass mit einem Berggasthaus. Von hier führt der Weg über den Lisengrat zum Säntis." },
  { n: 6, name: "Seealpsee", a: "der", art: "See", x: 353, y: 424, c: [352.9, -7.8], l: [353, 8], s: [0, 32], info: "Ein Bergsee unten im Tal, zwischen Wasserauen und der Meglisalp." },
  { n: 7, name: "Wasserauen", a: "", art: "Bahnstation", x: 376, y: 767, c: [400.3, -9.6], l: [400, 6], s: [70, -14], info: "Hier endet die Appenzeller Bahn. Von Wasserauen fährt die Seilbahn auf die Ebenalp." },
  { n: 8, name: "Lisengrat", a: "der", art: "Grat", x: 431, y: 86, c: [473.7, -15], l: [474, 1], s: [-20, -24], info: "Ein schmaler Felsgrat. Der Weg verbindet den Rotsteinpass mit dem Säntis." },
  { n: 9, name: "Säntis", a: "der", art: "Berg", x: 565, y: 59, c: [553, -19.5], l: [553, -4], s: [-34, -22], info: "Der höchste Berg im Alpstein. Oben steht eine hohe Antenne. Von der Schwägalp fährt eine Schwebebahn hinauf." },
  { n: 10, name: "Ebenalp", a: "die", art: "Berg", x: 586, y: 354, c: [606.3, -21.3], l: [606, -5], s: [0, 32], info: "Ein Berg mit Seilbahn von Wasserauen. Unterhalb liegen das Wildkirchli und das Gasthaus Aescher." },
  { n: 11, name: "Girenspitz", a: "der", art: "Gipfel", x: 619, y: 69, c: [663.2, -23.1], l: [663, -7], s: [56, -16], info: "Ein Felsgipfel ganz nahe beim Säntis." },
  { n: 12, name: "Öhrli", a: "das", art: "Gipfel", x: 647, y: 117, c: [724.7, -24], l: [725, -8], s: [44, 4], alt: ["oehrli"], info: "Ein kleiner, spitzer Felsgipfel zwischen Säntis und Ebenalp." },
  { n: 13, name: "Schäfler", a: "der", art: "Berg", x: 653, y: 216, c: [789.9, -24], l: [790, -8], s: [52, 6], alt: ["schaefler"], info: "Ein Berg mit einem Berggasthaus. Von der Ebenalp führt ein Wanderweg hinauf." },
  { n: 14, name: "Stockberg", a: "der", art: "Berg", x: 825, y: 128, c: [852.6, -22.2], l: [853, -6], s: [0, 30], info: "Ein Berg am Rand vom Bild, ganz rechts." }
];
const BYN = Object.fromEntries(ORTE.map(o => [o.n, o]));
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const KEY = "schueler.alpstein";
let P = Object.assign({ best: {}, sterne: {}, ton: true, gesehen: [] }, LS.get(KEY, {}) || {});
const save = () => LS.set(KEY, P);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const norm = t => String(t || "").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[\s\-.]/g, "");
const mit = o => (o.a ? o.a + " " : "") + o.name;
const richtigName = (o, t) => [o.name, ...(o.alt || [])].some(n => norm(n) === norm(t));

const SPIELE = {
  f1: { typ: "such", name: "Level 1", titel: "Fernrohr", info: "Finde die Orte. Die Punkte helfen dir.", hilfe: true, zeit: 15 },
  f2: { typ: "such", name: "Level 2", titel: "Ohne Punkte", info: "Jetzt ohne Punkte. Zeig genau, wo der Ort ist.", zeit: 12, gold: true },
  f3: { typ: "such", name: "Level 3", titel: "Nebel im Alpstein", info: "Dichter Nebel! Nur durchs Fernrohr siehst du klar.", zeit: 11, gold: true, nebel: true },
  /* Pipo 10.12.: eine Stufe schwieriger: Nebel + Sturm (Fernrohr wackelt), 8 s, nur 2 Herzen */
  f4: { typ: "such", name: "Level 4", titel: "Sturm auf dem Säntis", info: "Nebel und Sturm! Das Fernrohr wackelt im Wind, und du hast nur 2 Herzen.", zeit: 8, gold: true, nebel: true, sturm: true, herzen: 2, maxH: 2 },
  /* Pipo 11.12.: «extrem schweres Level» – Nacht + Gewitter: fast dunkel (nur Blitze und Fernrohr), doppelt starker Sturm, 6 s, genauer zeigen, nur 1 Herz */
  f5: { typ: "such", name: "Level 5", titel: "Gewitter in der Nacht", info: "Stockdunkel, Blitze und ein heftiger Sturm! Zeig ganz genau, du hast nur 1 Herz.", zeit: 6, gold: true, nebel: true, sturm: true, nacht: true, sturmK: 1.8, minZ: 4, radius: 55, herzen: 1, maxH: 1 },
  w: { typ: "schild", name: "Wegweiser", titel: "Schilder stecken", info: "Stecke alle 14 Schilder an den richtigen Ort." },
  p: { typ: "name", name: "Profi", titel: "Nummern-Profi", info: "Sepp zeigt eine Nummer. Schreib den Namen, wie in der Prüfung." }
};
const sterneVon = f => f === 0 ? 3 : f <= 3 ? 2 : 1;

/* ---------- Spielzeiten: wie Biber-Sprung und Gemeinde-Jagd (während der Schulzeit gesperrt) ---------- */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]];
const FENSTER = [[0, 8 * 60], [11 * 60 + 45, 13 * 60 + 30]]; /* Pipo 21.12.: auch über Nacht offen (vorher 6.00–8.00) */
/* Pipo 18.12.: Weihnachtsferien ohne Sperrzeiten ab Fr 18.12. 15.00 (siehe EXTRA) bis und mit 2.1.; ab 3.1. wieder die üblichen Zeiten */
const ferien = d => window.istPipo?.() || (d.getMonth() === 11 && d.getDate() >= 19) || (d.getMonth() === 0 && d.getDate() <= 2);
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
/* Ausnahmen pro Tag (Jahr-Monat-Tag, Minuten): Pipo 10.12.2026 alle Spiele 10.10–11.40 offen */
const EXTRA = { "2026-12-18": [[15 * 60, 24 * 60]], /* Pipo 18.12.: Ferien ab 15.00 */ "2026-12-14": [[0, 24 * 60]], /* Pipo 14.12. 10.37: nur NMG-Spiele 5. Klasse heute den ganzen Tag offen */ "2026-12-11": [[11 * 60 + 45, 15 * 60 + 15]], /* Pipo 11.12. 13.51: alle Spiele bis 15.15 */ "2026-12-10": [[10 * 60 + 10, 11 * 60 + 40]] };
const FREI_TAGE = ["2026-12-14"]; /* Pipo 14.12.: nur die NMG-Spiele 5. Klasse heute offen, ohne Passwort */
const heuteFrei = (d = new Date()) => FREI_TAGE.includes(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
function fenster(d){
  if (ferien(d)) return [[0, 24 * 60]];
  const ab = AB[d.getDay()], k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  return [...FENSTER, ...(EXTRA[k] || []), [ab[0] * 60 + ab[1], 24 * 60]].sort((a, b) => a[0] - b[0]).reduce((l, f) => {
    const z = l[l.length - 1]; if (z && f[0] <= z[1]) z[1] = Math.max(z[1], f[1]); else l.push([...f]); return l; }, []);
}
function zeit(d = new Date()){
  const min = d.getHours() * 60 + d.getMinutes(), l = fenster(d);
  const jetzt = l.find(f => min >= f[0] && min < f[1]), n = l.find(f => f[0] > min);
  /* Pipo 21.12.: über Nacht offen → abends läuft das Fenster bis zum Morgen weiter */
  const lm = jetzt && jetzt[1] >= 24 * 60 ? fenster(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) : [], w = lm[0] && lm[0][0] === 0 && lm[0][1] < 24 * 60 ? lm[0][1] : 0;
  return { offen: !!jetzt, bis: jetzt ? (jetzt[1] >= 24 * 60 ? (w ? "morgen " + hm(w) + " Uhr" : "Mitternacht") : hm(jetzt[1]) + " Uhr") : "", naechst: n ? hm(n[0]) : "" };
}
let TEST = false;
/* Pipo 18.12.: vergangene Spiele bleiben spielbar, aber man kann nichts mehr verdienen (keine Sterne, keine Rangliste) */
let VERG = false;
const VERG_TEXT = "Vergangenes Spiel: Du kannst weiter üben, aber hier gibt es keine Sterne mehr zu verdienen.";
/* ---------- Alle Kinder (Pipo 10.12. «mit Highscore»): «Bester von allen» und Durchschnitt pro Spiel ----------
   Firestore alpsteinRekord/{f1,f2,f3,w,p} = { n: Anzahl Spiele, s: Summe, b: Bestwert }, ohne Namen und Zeiten.
   Fernrohr: Punkte (höher = besser, zählt auch verloren). Wegweiser + Profi: Sekunden (tiefer = besser, nur fertig). Regeln: firestore.rules (alpsteinRekord). */
const FS_PROJ = "pipoamchoche", FS_KEY = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
const FS = `https://firestore.googleapis.com/v1/projects/${FS_PROJ}/databases/(default)/documents`;
const ALLE = {};
let alleGeladen = null;
const istZeit = id => id === "w" || id === "p";
function alleLaden(neu){
  if (neu) alleGeladen = null;
  return alleGeladen ||= fetch(`${FS}/alpsteinRekord?pageSize=10&key=${FS_KEY}`).then(r => r.ok ? r.json() : {}).then(j => {
    (j.documents || []).forEach(d => { const id = d.name.split("/").pop(), f = d.fields || {}, z = k => +(f[k]?.integerValue ?? 0) || 0;
      if (SPIELE[id] && z("n") > 0) ALLE[id] = { n: z("n"), s: z("s"), b: z("b") }; });
    if (ov && !G && !$(".ab-menu").hidden) menu();
  }).catch(() => {});
}
function alleMelden(id, wert){
  const z = istZeit(id), max = z ? 3600 : 8000; wert = Math.max(z ? 5 : 0, Math.min(max, Math.round(wert)));
  const a = ALLE[id] || { n: 0, s: 0, b: wert }; ALLE[id] = { n: a.n + 1, s: a.s + wert, b: z ? Math.min(a.b, wert) : Math.max(a.b, wert) };
  fetch(`${FS}:commit?key=${FS_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: { document: `projects/${FS_PROJ}/databases/(default)/documents/alpsteinRekord/${id}`,
      fieldTransforms: [{ fieldPath: "n", increment: { integerValue: "1" } }, { fieldPath: "s", increment: { integerValue: String(wert) } },
        { fieldPath: "b", [z ? "minimum" : "maximum"]: { integerValue: String(wert) } }] } }] }) }).catch(() => {});
}
function alleText(id){
  if (VERG) return ""; /* Pipo 20.12.: bei vergangenen Spielen keine Highscores mehr */
  const a = ALLE[id]; if (!a || !a.n) return "";
  const schnitt = Math.round(a.s / a.n);
  return istZeit(id) ? `Beste Zeit von allen: ${zeitText(a.b)} · Durchschnitt: ${zeitText(schnitt)}` : `Bester von allen: ${a.b} · Durchschnitt: ${schnitt} Punkte`;
}

/* ---------- Zeichnungen ---------- */
/* Steinbock Sepp (eigene Zeichnung), Fussmitte im Ursprung, schaut nach rechts */
function seppSVG(){
  return `<g class="ab-sepp">
  <g class="ab-sbeine"><path d="M-11 -9v13M-5 -9v13M7 -9v13M12 -9v13" stroke="#4e3d2f" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M-11 3v1.5M-5 3v1.5M7 3v1.5M12 3v1.5" stroke="#211a14" stroke-width="3.8" stroke-linecap="round"/></g>
  <path d="M-17 -19q-4-1-5 3" stroke="#4e3d2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-17" rx="17.5" ry="10" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.4"/>
  <path d="M-12 -10q12 5 24 0" stroke="#d9c6ad" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g class="ab-skopf">
    <path d="M14 -44q-12-6-20 4q4-9 12-8q6 1 10 8z" fill="#7a6650" stroke="#4e3d2f" stroke-width="1.2"/>
    <path d="M17 -27q-9-21 -25-16" stroke="#6e5c48" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M17 -27q-9-21 -25-16" stroke="#cbb89c" stroke-width="5" fill="none" stroke-dasharray="1.3 3.2"/>
    <path d="M10 -21l6-9q5-3 9 1l4 9q0 4-5 4h-7z" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.3"/>
    <path d="M12 -26l-7 2 6 3z" fill="#9a7b5c" stroke="#4e3d2f" stroke-width="1.1"/>
    <circle class="ab-sauge" cx="20" cy="-24" r="1.7" fill="#211a14"/>
    <path d="M23 -12q-1 7-5 8q0-6 1-8z" fill="#4e3d2f"/>
    <circle cx="27.5" cy="-15.5" r="1.1" fill="#211a14"/></g>
  </g>`;
}
const SEPP_KLEIN = `<svg viewBox="-26 -50 60 58" aria-hidden="true">${seppSVG()}</svg>`;
const EDELWEISS = `<g class="ab-edel"><g fill="#fffdf2" stroke="#b9a55a" stroke-width="1">${[0, 60, 120, 180, 240, 300].map(w => `<ellipse rx="4.2" ry="10" cy="-9" transform="rotate(${w})"/>`).join("")}</g><circle r="5" fill="#f2c94c" stroke="#a8740a"/></g>`;
const ICON = { ton: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  still: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>',
  zu: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>' };
const STERN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
const HERZ = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21 2.6 11.6A5.6 5.6 0 0 1 12 4a5.6 5.6 0 0 1 9.4 7.6z"/></svg>`;
function bild(){
  return `<span class="ab-mini"><svg viewBox="330 -10 470 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${BILD}" x="0" y="20" width="900" height="760" preserveAspectRatio="none"/>
    <g transform="translate(565 62) scale(2)">${seppSVG()}</g></svg></span>`;
}

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
let AC = null;
function ton(t0){
  if (!P.ton) return;
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const env = (d, v = .16) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .05); };
  if (t0 === "ok"){ o.type = "triangle"; o.frequency.setValueAtTime(587, t); o.frequency.setValueAtTime(880, t + .09); env(.3); }
  else if (t0 === "hop"){ o.type = "sine"; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(820, t + .22); env(.26, .1); }
  else if (t0 === "falsch"){ o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(120, t + .3); env(.32, .07); }
  else if (t0 === "klick"){ o.type = "square"; o.frequency.setValueAtTime(1200, t); env(.05, .04); }
  else if (t0 === "meck"){ o.type = "sawtooth"; o.frequency.setValueAtTime(430, t); const lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = 26; lg.gain.value = 50; lf.connect(lg); lg.connect(o.frequency); lf.start(t); lf.stop(t + .5); o.frequency.linearRampToValueAtTime(360, t + .45); env(.45, .06); }
  else if (t0 === "gold"){ o.type = "triangle"; [880, 1175, 1397, 1760].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .07)); env(.45); }
  else if (t0 === "sieg"){ o.type = "triangle"; [523, 659, 784, 1047, 1319].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .12)); env(.75); }
}

/* ---------- Overlay ---------- */
let ov = null, G = null, vvH = null;
const $ = s => ov && ov.querySelector(s);
const $$ = s => ov ? [...ov.querySelectorAll(s)] : [];
const NS = "http://www.w3.org/2000/svg";
function open(){
  if (ov) return;
  ov = document.createElement("div"); ov.className = "ab"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Alpstein-Blick");
  ov.innerHTML = `
  <div class="ab-top"><button class="ab-ib" data-menu aria-label="Zur Spielauswahl" hidden>${ICON.menu}</button>
    <div class="ab-hud"></div>
    <button class="ab-ib" data-ton aria-label="Ton an oder aus"></button><button class="ab-ib" data-zu aria-label="Spiel schliessen">${ICON.zu}</button></div>
  <div class="ab-stage">
    <svg class="ab-map" viewBox="0 20 900 760" role="img" aria-label="Blick in den Alpstein mit dem Säntis"></svg>
    <div class="ab-msg" aria-live="assertive"></div>
    <div class="ab-menu" hidden></div>
  </div>
  <div class="ab-bar" aria-live="polite"></div>`;
  document.body.append(ov); document.body.classList.add("ab-open");
  ov.addEventListener("click", onClick);
  ov.addEventListener("submit", e => { e.preventDefault(); if (G?.typ === "name") namePruefen(); });
  if (window.visualViewport){ vvH = () => { ov.style.height = visualViewport.height + "px"; ov.style.top = visualViewport.offsetTop + "px"; }; visualViewport.addEventListener("resize", vvH); visualViewport.addEventListener("scroll", vvH); vvH(); }
  setTon(); szene(); menu(); alleLaden(true);
}
function close(){
  if (!ov) return; G = null; stopTimer();
  if (vvH){ visualViewport.removeEventListener("resize", vvH); visualViewport.removeEventListener("scroll", vvH); vvH = null; }
  ov.remove(); ov = null; document.body.classList.remove("ab-open");
  document.dispatchEvent(new CustomEvent("alpstein-zu"));
}
function setTon(){ const b = $("[data-ton]"); b.innerHTML = P.ton ? ICON.ton : ICON.still; b.setAttribute("aria-pressed", P.ton); }

/* ---------- Bild ---------- */
function szene(){
  const m = $(".ab-map");
  m.innerHTML = `
    <defs>
      <clipPath id="abRahmen"><rect x="0" y="20" width="900" height="760"/></clipPath>
      <clipPath id="abLinse"><circle class="ab-lclip" r="110"/></clipPath>
      <filter id="abWeich" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
      <filter id="abSchatten" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/></filter>
    </defs>
    <rect class="ab-band" x="0" y="-48" width="900" height="68"/>
    <image href="${BILD}" x="0" y="20" width="900" height="760" preserveAspectRatio="none"/>
    <g clip-path="url(#abRahmen)" aria-hidden="true">
      <circle cx="565" cy="35" r="2.6" fill="#e2412b" class="ab-antenne"/>
      <g class="ab-wolken"><g class="ab-w1"><ellipse cx="0" cy="0" rx="70" ry="16"/><ellipse cx="22" cy="-10" rx="34" ry="16"/></g>
        <g class="ab-w2"><ellipse cx="0" cy="0" rx="52" ry="12"/><ellipse cx="-14" cy="-8" rx="24" ry="12"/></g></g>
      <g class="ab-gleiter"><g class="ab-gl">
        <path d="M-26 -20q26-14 52 0l-4 5q-22-10-44 0z" fill="#e2694a" stroke="#8a3a24" stroke-width="1"/>
        <path d="M-22 -15 0 6M22 -15 0 6M-8 -18 0 6M8 -18 0 6" stroke="#5a5550" stroke-width=".7"/>
        <circle cx="0" cy="6" r="2.6" fill="#2f2a24"/><path d="M0 8v7" stroke="#2f2a24" stroke-width="2.4" stroke-linecap="round"/></g></g>
    </g>
    <g class="ab-nebel" clip-path="url(#abRahmen)" aria-hidden="true">
      <rect x="0" y="20" width="900" height="760"/>
      <g filter="url(#abWeich)"><ellipse class="ab-n1" cx="200" cy="300" rx="260" ry="120"/><ellipse class="ab-n2" cx="650" cy="520" rx="300" ry="140"/><ellipse class="ab-n3" cx="450" cy="120" rx="280" ry="90"/></g>
    </g>
    <g class="ab-linien" aria-hidden="true">${ORTE.map(o => `<g class="ab-li" data-n="${o.n}"><path d="M${o.l[0]} ${o.l[1]}L${o.x} ${o.y}"/><circle cx="${o.x}" cy="${o.y}" r="3.6"/></g>`).join("")}</g>
    <g class="ab-nummern">${ORTE.map(o => `<g class="ab-nr" data-n="${o.n}"><circle cx="${o.c[0]}" cy="${o.c[1]}" r="16"/><text x="${o.c[0]}" y="${o.c[1] + 5.4}">${o.n}</text></g>`).join("")}</g>
    <g class="ab-punkte">${ORTE.map(o => `<g class="ab-pt" data-n="${o.n}" transform="translate(${o.x} ${o.y})"><circle class="ab-ring" r="14"/><circle class="ab-kern" r="6.5"/></g>`).join("")}</g>
    <g class="ab-schilder" aria-hidden="true"></g>
    <g class="ab-fxg" aria-hidden="true"></g>
    <g class="ab-sepphalter" transform="translate(520 760)"><g class="ab-seppdreh">${seppSVG()}</g></g>
    <g class="ab-lupe" aria-hidden="true">
      <g clip-path="url(#abLinse)"><rect class="ab-lgrund" x="-2000" y="-2000" width="4000" height="4000" fill="#dfe9ef"/>
        <image class="ab-limg" href="${BILD}" x="0" y="20" width="900" height="760" preserveAspectRatio="none"/></g>
      <circle class="ab-lrand" r="110"/><path class="ab-lkreuz"/></g>`;
  m.addEventListener("pointerdown", zeigerStart);
  m.addEventListener("pointermove", zeigerBewegt);
  m.addEventListener("pointerup", zeigerEnde);
  m.addEventListener("pointercancel", () => { zg = null; lupe(null); });
  m.addEventListener("pointerleave", e => { if (e.pointerType === "mouse"){ zg = null; lupe(null); } });
  m.addEventListener("click", e => { if (G && (G.typ === "such" || G.typ === "schild")) return; const nr = e.target.closest("[data-n]"); if (nr) entdecke(+nr.dataset.n); });
  sepp.x = 520; sepp.y = 760; seppStellen();
}
function modus(cls){ const m = $(".ab-map"); m.setAttribute("class", "ab-map " + cls); m.setAttribute("viewBox", /nummern/.test(cls) ? "0 -48 900 828" : "0 20 900 760"); }
const ptEl = n => $(`.ab-pt[data-n="${n}"]`);

/* Steinbock Sepp: hüpft im Bogen von Ort zu Ort */
const sepp = { x: 520, y: 760, dir: 1, lauf: 0 };
function seppStellen(){ const h = $(".ab-sepphalter"); if (!h) return; h.setAttribute("transform", `translate(${sepp.x.toFixed(1)} ${sepp.y.toFixed(1)})`); $(".ab-seppdreh").setAttribute("transform", `scale(${sepp.dir * 1.5} 1.5)`); }
function seppHuepf(x, y){
  const id = ++sepp.lauf, x0 = sepp.x, y0 = sepp.y, d = Math.hypot(x - x0, y - y0);
  if (d < 2) return Promise.resolve();
  sepp.dir = x >= x0 ? 1 : -1; ton("hop");
  if (RUHIG){ sepp.x = x; sepp.y = y; seppStellen(); return Promise.resolve(); }
  const dauer = Math.min(900, 380 + d * .7), hoch = Math.min(180, 60 + d * .25), t0 = performance.now();
  $(".ab-sepphalter")?.classList.add("springt");
  return new Promise(res => { const f = now => {
    if (id !== sepp.lauf || !ov){ res(); return; }
    const k = Math.min(1, (now - t0) / dauer), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    sepp.x = x0 + (x - x0) * e; sepp.y = y0 + (y - y0) * e - Math.sin(k * Math.PI) * hoch; seppStellen();
    if (k < 1) requestAnimationFrame(f); else { $(".ab-sepphalter")?.classList.remove("springt"); res(); } };
    requestAnimationFrame(f); });
}

/* Namensschild an einem Ort (gefunden / gesteckt) */
function schild(o, cls = ""){
  const g = $(".ab-schilder"); if (!g || g.querySelector(`[data-s="${o.n}"]`)) return;
  const sx = o.x + o.s[0], sy = o.y + o.s[1], w = o.name.length * 8.6 + 18;
  const e = document.createElementNS(NS, "g"); e.setAttribute("class", "ab-sch " + cls); e.dataset.s = o.n;
  e.innerHTML = `<path d="M${o.x} ${o.y}L${sx} ${sy}"/><rect x="${sx - w / 2}" y="${sy - 12}" width="${w}" height="24" rx="5"/><text x="${sx}" y="${sy + 5}">${esc(o.name)}</text>`;
  g.append(e);
}
function funken(x, y, gold){
  const g = $(".ab-fxg"); if (!g || RUHIG) return;
  const e = document.createElementNS(NS, "g"); e.setAttribute("class", "ab-funken" + (gold ? " gold" : "")); e.setAttribute("transform", `translate(${x} ${y})`);
  e.innerHTML = Array.from({ length: 10 }, (_, i) => `<circle r="4" style="--w:${i * 36}deg"/>`).join("") + `<circle class="ab-welle" r="10"/>`;
  g.append(e); setTimeout(() => e.remove(), 900);
}
function zeigeOrt(n, ms = 1600){ const e = ptEl(n); if (!e) return; e.classList.add("zeigt"); setTimeout(() => e?.classList.remove("zeigt"), ms); }

/* ---------- Zeigen mit Fernrohr: Maus = Lupe folgt, Klick = Antwort. Finger = gedrückt halten zeigt die Lupe über dem Finger, Loslassen = Antwort. ---------- */
let zg = null;
/* Sturm (Level 4): das Fernrohr wackelt im Wind. Gezeigt wird, was im Fadenkreuz ist (Punkt + Wind). */
let wind = { x: 0, y: 0 }, letzt = null, sturmT = 0;
function sturmLos(){
  cancelAnimationFrame(sturmT); wind = { x: 0, y: 0 };
  if (!G || !G.sturm) return;
  const t0 = performance.now(), f = now => {
    if (!G || !G.sturm) { wind = { x: 0, y: 0 }; return; }
    const t = (now - t0) / 1000, k = (RUHIG ? .4 : 1) * (G.sturmK || 1);
    wind = { x: k * (16 * Math.sin(t * 2.3) + 9 * Math.sin(t * 5.1 + 1)), y: k * (10 * Math.sin(t * 1.7 + 2) + 6 * Math.sin(t * 4.3)) };
    if (letzt) lupe(letzt.p, letzt.finger, true);
    sturmT = requestAnimationFrame(f);
  };
  sturmT = requestAnimationFrame(f);
}
const imWind = p => G && G.sturm ? new DOMPoint(p.x + wind.x, p.y + wind.y) : p;
function svgPunkt(e){ return new DOMPoint(e.clientX, e.clientY).matrixTransform($(".ab-map").getScreenCTM().inverse()); }
function lupe(p0, finger, vomWind){
  const l = $(".ab-lupe"); if (!l) return;
  if (!vomWind) letzt = p0 ? { p: p0, finger } : null;
  if (!p0 || !G || (G.typ !== "such" && G.typ !== "schild") || G.pause){ l.classList.remove("an"); return; }
  const p = imWind(p0);
  const z = 1.8, r = 110;
  let lx = p.x, ly = p.y;
  if (finger){ ly = p.y - 160; if (ly < 20 + r * .5) ly = p.y + 160; }
  l.classList.add("an");
  $(".ab-lclip").setAttribute("cx", lx); $(".ab-lclip").setAttribute("cy", ly);
  l.querySelector(".ab-lrand").setAttribute("cx", lx); l.querySelector(".ab-lrand").setAttribute("cy", ly);
  l.querySelector(".ab-limg").setAttribute("transform", `translate(${lx} ${ly}) scale(${z}) translate(${-p.x} ${-p.y})`);
  l.querySelector(".ab-lkreuz").setAttribute("d", `M${lx - 18} ${ly}h12M${lx + 6} ${ly}h12M${lx} ${ly - 18}v12M${lx} ${ly + 6}v12`);
}
function zeigerStart(e){
  if (!G || G.pause || (G.typ !== "such" && G.typ !== "schild")) return;
  const p = svgPunkt(e); zg = { id: e.pointerId, finger: e.pointerType !== "mouse", p };
  if (zg.finger){ try{ $(".ab-map").setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); }
  lupe(p, zg.finger);
}
function zeigerBewegt(e){ /* Maus ohne Klick: Lupe folgt */
  if (!G || (G.typ !== "such" && G.typ !== "schild")) return;
  const p = svgPunkt(e);
  if (zg && zg.id === e.pointerId){ zg.p = p; lupe(p, zg.finger); }
  else if (e.pointerType === "mouse") lupe(p, false);
}
function zeigerEnde(e){
  if (!zg || zg.id !== e.pointerId) return;
  const p = svgPunkt(e), finger = zg.finger; zg = null;
  if (finger) lupe(null);
  if (!G || G.pause) return;
  if (p.y < 20 || p.y > 780 || p.x < 0 || p.x > 900) return;
  if (G.typ === "such") suchAntwort(imWind(p)); else if (G.typ === "schild") schildOrt(p);
}
function naechster(p, nur){
  let best = null, bd = 1e9;
  ORTE.forEach(o => { if (nur && !nur(o)) return; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd){ bd = d; best = o; } });
  return { o: best, d: bd };
}

/* ---------- Menü ---------- */
function sterneHtml(n, cls = "ab-st"){ return `<span class="${cls}">${[1, 2, 3].map(i => `<i class="${i <= n ? "an" : ""}">${STERN}</i>`).join("")}</span>`; }
function menu(){
  G = null; stopTimer(); lupe(null);
  modus("nummern entdecken"); $$(".ab-schilder > *").forEach(e => e.remove());
  ov.classList.remove("spielt"); $("[data-menu]").hidden = true;
  $(".ab-hud").innerHTML = `<span class="ab-titel">Alpstein-Blick</span>`;
  $(".ab-bar").innerHTML = "";
  const z = zeit(), offen = z.offen || TEST;
  const k = (id, s) => `<button class="ab-wahl" data-start="${id}" ${offen ? "" : "disabled"}><b>${s.name}</b><strong>${s.titel}</strong><span>${s.info}</span>
    ${sterneHtml(P.sterne[id] || 0)}${!VERG && P.best[id] ? `<small>${istZeit(id) ? `Deine Bestzeit: ${zeitText(P.best[id])}` : `Dein Rekord: ${P.best[id]} Punkte`}</small>` : ""}${alleText(id) ? `<small class="ab-alle">${esc(alleText(id))}</small>` : ""}</button>`;
  const m = $(".ab-menu"); m.hidden = false;
  m.innerHTML = `<div class="ab-karte">
    <div class="ab-kopf"><span class="ab-ksepp">${SEPP_KLEIN}</span><div><h2>Alpstein-Blick</h2>
      <p>Steinbock Sepp kennt jeden Gipfel im Alpstein. Kennst du sie auch? Zeig ihm die Orte vom Blatt «Blick zum Säntis».</p></div></div>
    ${VERG ? `<p class="ab-verg">${VERG_TEXT}</p>` : ""}
    ${offen ? "" : `<p class="ab-schlaf">Sepp schläft gerade${z.naechst ? `, wieder wach ab ${esc(z.naechst)} Uhr` : ""}. Du kannst das Bild trotzdem entdecken.</p>`}
    <button class="ab-wahl ab-entdecken" data-start="e"><b>Zum Anfangen</b><strong>Entdecken</strong><span>Tippe auf die Nummern und lerne die 14 Orte kennen.</span>
      <small>${P.gesehen.length ? `${Math.min(14, P.gesehen.length)} von 14 entdeckt` : ""}</small></button>
    <h3>Fernrohr-Suche</h3>
    <div class="ab-reihe">${["f1", "f2", "f3", "f4", "f5"].map(id => k(id, SPIELE[id])).join("")}</div>
    <h3>Ohne Fernrohr</h3>
    <div class="ab-reihe">${["w", "p"].map(id => k(id, SPIELE[id])).join("")}</div>
    <p class="ab-quer">Tipp: Dreh das Handy quer, dann ist das Bild grösser.</p>
    <p class="ab-tipp">${matchMedia("(hover:hover)").matches ? "Tipp: Mit der Maus über das Bild fahren, dann siehst du alles gross im Fernrohr." : "Tipp: Finger aufs Bild drücken und halten, dann siehst du alles gross im Fernrohr. Loslassen = deine Antwort."}</p>
  </div>`;
}
const zeitText = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function onClick(e){
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-zu")){ close(); return; }
  if (b.hasAttribute("data-menu")){ menu(); return; }
  if (b.hasAttribute("data-ton")){ P.ton = !P.ton; save(); setTon(); return; }
  if (b.dataset.start){ ton("klick"); const id = b.dataset.start;
    /* Pipo 10.12.: gleiches Passwort wie Biber-Sprung, einmal pro Gerät */
    if (!heuteFrei() && window.SpielPasswort?.gesperrt()){ SpielPasswort.fragen(ov, () => ov && start(id), SEPP_KLEIN); return; }
    start(id); return; }
  if (b.dataset.nochmal){ start(b.dataset.nochmal); return; }
  if (b.dataset.sch){ schildWahl(+b.dataset.sch); return; }
  if (b.hasAttribute("data-weiter") && G?.typ === "entdecken"){ const n = (G.n % 14) + 1; entdecke(n); return; }
}

/* ---------- Spiel starten ---------- */
function start(id){
  stopTimer(); $(".ab-menu").hidden = true; $("[data-menu]").hidden = false; ov.classList.add("spielt");
  $$(".ab-schilder > *").forEach(e => e.remove()); $$(".ab-pt").forEach(e => e.setAttribute("class", "ab-pt"));
  $$(".ab-li, .ab-nr").forEach(e => e.classList.remove("jetzt", "ok"));
  if (id === "e"){ G = { typ: "entdecken", id, n: 0 }; modus("nummern entdecken"); $(".ab-hud").innerHTML = `<span class="ab-titel">Entdecken</span><span class="ab-pkt"><b class="ab-gz">${Math.min(14, P.gesehen.length)}</b> / 14</span>`;
    $(".ab-bar").innerHTML = `<p class="ab-hinweis">Tippe auf eine Nummer oder einen Punkt im Bild.</p>`; return; }
  const S = SPIELE[id];
  G = Object.assign({ id, liste: shuffle(ORTE.map(o => o.n)), i: 0, fehler: 0, punkte: 0, herzen: 3, maxH: 3, serie: 0, zeitNow: S.zeit || 0, nochmal: [], ok: 0, start: performance.now() }, S);
  if (S.typ === "such"){
    modus("such" + (S.hilfe ? " mitpunkten" : "") + (S.nebel ? " nebelig" : "") + (S.sturm ? " stuermisch" : "") + (S.nacht ? " nacht" : "")); sturmLos();
    if (S.gold) G.gold = G.liste[2 + Math.floor(Math.random() * 9)];
    hud(); naechsteSuche();
  } else if (S.typ === "schild"){
    modus("schild mitpunkten"); G.offen = shuffle(ORTE.map(o => o.n)); G.wahl = 0; hud(); schildLeiste(); startUhr();
  } else {
    modus("nummern profi"); hud(); naechsteNummer(); startUhr();
  }
}
function hud(){
  if (!G) return;
  const fertig = G.typ === "schild" ? 14 - G.offen.length : G.ok, prozent = Math.round(fertig / 14 * 100);
  $(".ab-hud").innerHTML = `<span class="ab-titel">${esc(G.titel)}</span>
    <span class="ab-fort" aria-label="${fertig} von 14"><i style="width:${prozent}%"></i><b>${fertig} / 14</b></span>
    ${G.typ === "such" ? `<span class="ab-herzen">${[1, 2, 3].slice(0, G.maxH).map(i => `<i class="${i <= G.herzen ? "an" : ""}">${HERZ}</i>`).join("")}</span><span class="ab-pkt">${G.punkte}</span>${G.serie >= 3 ? `<span class="ab-serie">${G.serie}er-Serie</span>` : ""}` : ""}
    ${G.typ !== "such" ? `<span class="ab-pkt ab-uhr">${zeitText((performance.now() - G.start) / 1000)}</span>` : ""}
    ${G.typ !== "such" && G.fehler ? `<span class="ab-pkt">Fehler: ${G.fehler}</span>` : ""}`;
}
function meldung(text, art = ""){
  const m = $(".ab-msg"); if (!m) return; m.className = "ab-msg " + art; m.textContent = text;
  m.style.animation = "none"; m.offsetWidth; m.style.animation = "";
}

/* ---------- Entdecken ---------- */
function entdecke(n){
  if (!G || G.typ !== "entdecken") return;
  const o = BYN[n]; if (!o) return; G.n = n;
  $$(".ab-nr, .ab-li").forEach(e => e.classList.toggle("jetzt", +e.dataset.n === n));
  if (!P.gesehen.includes(n)){ P.gesehen.push(n); save(); }
  P.gesehen.forEach(k => $$(`.ab-nr[data-n="${k}"]`).forEach(e => e.classList.add("ok")));
  const gz = $(".ab-gz"); if (gz) gz.textContent = Math.min(14, P.gesehen.length);
  seppHuepf(o.x, o.y); ton("klick");
  $(".ab-bar").innerHTML = `<div class="ab-info"><span class="ab-inr">${o.n}</span><div><b>${esc(o.name)}</b> <span class="ab-art">${esc(o.art)}</span><p>${esc(o.info)}</p></div>
    <button class="ab-knopf" data-weiter>Weiter</button></div>`;
  if (P.gesehen.length === 14 && !P.sterne.e && !VERG){ P.sterne.e = 1; save(); setTimeout(() => meldung("Du hast alle 14 Orte entdeckt!", "gut"), 400); ton("sieg"); }
}

/* ---------- Fernrohr-Suche ---------- */
let timer = 0, uhr = 0;
function stopTimer(){ cancelAnimationFrame(timer); timer = 0; clearInterval(uhr); uhr = 0; }
function naechsteSuche(){
  if (!G) return;
  if (G.i >= G.liste.length){ if (G.nochmal.length){ G.liste.push(...G.nochmal); G.nochmal = []; } else { ende(true); return; } }
  const o = BYN[G.liste[G.i]], gold = G.gold === o.n;
  G.ziel = o.n; G.pause = false;
  $(".ab-bar").innerHTML = `<div class="ab-frage ${gold ? "gold" : ""}"><span class="ab-fsepp">${SEPP_KLEIN}</span>
    <div class="ab-ftext"><span>${gold ? "Goldenes Edelweiss! " : ""}Wo ist ${o.a}</span><b>${esc(o.name)}</b><small>${esc(o.art)}</small></div>
    ${gold ? `<svg class="ab-fedel" viewBox="-16 -16 32 32" aria-hidden="true">${EDELWEISS}</svg>` : ""}</div>
    <div class="ab-zeit"><i></i></div>`;
  hud();
  const dauer = G.zeitNow * 1000, t0 = performance.now(), bar = $(".ab-zeit i");
  stopTimer();
  const f = now => { if (!G || G.pause) return; const rest = Math.max(0, 1 - (now - t0) / dauer); G.rest = rest;
    bar.style.width = (rest * 100) + "%"; bar.classList.toggle("knapp", rest < .3);
    if (rest <= 0){ verpasst(null); return; } timer = requestAnimationFrame(f); };
  timer = requestAnimationFrame(f);
}
async function suchAntwort(p){
  if (!G || G.pause) return;
  const ziel = BYN[G.ziel], { o, d } = naechster(p);
  if (G.hilfe && d > 48){ meldung("Tippe auf einen Punkt.", ""); return; }
  if (o.n === ziel.n && d <= (G.radius || 75)){
    G.pause = true; stopTimer();
    const gold = G.gold === o.n, plus = Math.round((100 + (G.rest || 0) * 100 + (G.serie >= 2 ? 50 : 0)) * (gold ? 2 : 1));
    G.punkte += plus; G.serie++; G.i++; G.ok++; G.zeitNow = Math.max(G.minZ || (G.sturm ? 5 : 6), G.zeitNow - .35);
    if (gold && G.herzen < G.maxH) G.herzen++;
    ptEl(o.n)?.classList.add("gefunden"); schild(o, gold ? "gold" : "");
    ton(gold ? "gold" : "ok"); funken(o.x, o.y, gold);
    meldung(`${gold ? "Gold! " : ""}+${plus}`, "gut"); hud();
    await seppHuepf(o.x, o.y); if (gold) ton("meck");
    await wait(350); naechsteSuche();
  } else verpasst(p);
}
async function verpasst(p){
  if (!G || G.pause) return;
  G.pause = true; stopTimer();
  const ziel = BYN[G.ziel];
  G.herzen--; G.fehler++; G.serie = 0;
  if (!G.nochmal.includes(ziel.n)) G.nochmal.push(ziel.n);
  G.i++; ton("falsch"); hud();
  if (p){ const k = naechster(p).o; meldung(k && Math.hypot(k.x - p.x, k.y - p.y) < 75 ? `Das ist ${mit(k)}.` : "Daneben!", "schlecht"); }
  else meldung("Die Zeit ist um!", "schlecht");
  ptEl(ziel.n)?.classList.add("zeigt");
  $(".ab-ftext span") && ($(".ab-ftext span").textContent = "Hier ist");
  await seppHuepf(ziel.x, ziel.y); await wait(1300);
  ptEl(ziel.n)?.classList.remove("zeigt");
  if (!G) return;
  if (G.herzen <= 0){ ende(false); return; }
  naechsteSuche();
}

/* ---------- Wegweiser (Schilder stecken) ---------- */
function startUhr(){ clearInterval(uhr); uhr = setInterval(() => { const u = $(".ab-uhr"); if (u && G) u.textContent = zeitText((performance.now() - G.start) / 1000); }, 500); }
function schildLeiste(){
  $(".ab-bar").innerHTML = `<p class="ab-hinweis">${G.wahl ? `Wo steht <b>${esc(BYN[G.wahl].name)}</b>? Tippe auf den Punkt im Bild.` : "Wähle ein Schild und tippe dann auf den richtigen Punkt. Du kannst es auch hinziehen."}</p>
    <div class="ab-tafeln">${G.offen.map(n => `<button class="ab-tafel ${G.wahl === n ? "an" : ""}" data-sch="${n}">${esc(BYN[n].name)}</button>`).join("")}</div>`;
  $$(".ab-tafel").forEach(b => b.addEventListener("pointerdown", ziehStart));
}
function schildWahl(n){ if (zieh?.bewegt) return; G.wahl = G.wahl === n ? 0 : n; ton("klick"); schildLeiste(); }
function schildOrt(p, n = G.wahl){
  if (!G || !n){ meldung("Wähle zuerst ein Schild.", ""); return; }
  const { o, d } = naechster(p, k => G.offen.includes(k.n) || k.n === n);
  if (!o || d > 60){ meldung("Tippe auf einen Punkt.", ""); return; }
  if (o.n === n){
    G.offen = G.offen.filter(k => k !== n); G.wahl = 0; ptEl(n)?.classList.add("gefunden"); schild(o, "neu");
    ton("ok"); funken(o.x, o.y); seppHuepf(o.x, o.y); hud(); schildLeiste();
    if (!G.offen.length){ stopTimer(); setTimeout(() => ende(true), 900); }
  } else {
    G.fehler++; ton("falsch"); meldung(`Dort ist nicht ${BYN[n].name}.`, "schlecht"); hud();
    const e = ptEl(o.n); e?.classList.add("wackelt"); setTimeout(() => e?.classList.remove("wackelt"), 500);
  }
}
let zieh = null;
function ziehStart(e){
  const b = e.currentTarget, n = +b.dataset.sch; if (!G || G.typ !== "schild") return;
  zieh = { n, x0: e.clientX, y0: e.clientY, bewegt: false, b, geist: null, id: e.pointerId };
  const mv = ev => { if (!zieh || ev.pointerId !== zieh.id) return;
    if (!zieh.bewegt && Math.hypot(ev.clientX - zieh.x0, ev.clientY - zieh.y0) > 8){ zieh.bewegt = true;
      zieh.geist = document.createElement("div"); zieh.geist.className = "ab-tafel ab-geist"; zieh.geist.textContent = BYN[n].name; ov.append(zieh.geist); b.classList.add("weg"); }
    if (zieh.bewegt){ ev.preventDefault(); zieh.geist.style.left = ev.clientX + "px"; zieh.geist.style.top = ev.clientY + "px";
      const m = $(".ab-map").getBoundingClientRect(); lupe(ev.clientY < m.bottom && ev.clientY > m.top ? svgPunkt({ clientX: ev.clientX, clientY: ev.clientY - 34 }) : null, false); } };
  const up = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    const z = zieh; if (!z) return; z.geist?.remove(); z.b.classList.remove("weg"); lupe(null);
    if (z.bewegt){ const m = $(".ab-map").getBoundingClientRect();
      if (ev.type === "pointerup" && ev.clientY < m.bottom && ev.clientY > m.top) schildOrt(svgPunkt({ clientX: ev.clientX, clientY: ev.clientY - 34 }), z.n);
      setTimeout(() => { zieh = null; }, 0); } else zieh = null; };
  addEventListener("pointermove", mv, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
}

/* ---------- Nummern-Profi ---------- */
function naechsteNummer(){
  if (!G) return;
  if (G.i >= G.liste.length){ if (G.nochmal.length){ G.liste.push(...G.nochmal); G.nochmal = []; } else { ende(true); return; } }
  const n = G.liste[G.i]; G.ziel = n;
  $$(".ab-nr, .ab-li").forEach(e => e.classList.toggle("jetzt", +e.dataset.n === n));
  $(".ab-bar").innerHTML = `<form class="ab-form"><label for="abName">Wie heisst Nummer <b>${n}</b>?</label>
    <div class="ab-zeile"><input id="abName" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button class="ab-knopf">Prüfen</button></div></form>`;
  hud(); const o = BYN[n]; seppHuepf(o.x + 26, o.y + 6);
  setTimeout(() => $("#abName")?.focus({ preventScroll: true }), 60);
}
async function namePruefen(){
  const inp = $("#abName"); if (!inp || !G || G.pause) return;
  const t = inp.value.trim(); if (!t) return;
  const o = BYN[G.ziel];
  G.pause = true;
  if (richtigName(o, t)){
    G.ok++; ton("ok"); funken(o.x, o.y); schild(o, "neu"); $(`.ab-nr[data-n="${o.n}"]`)?.classList.add("ok"); meldung("Richtig!", "gut");
  } else {
    G.fehler++; if (!G.nochmal.includes(o.n)) G.nochmal.push(o.n); ton("falsch");
    meldung(`Nummer ${o.n} heisst ${o.name}.`, "schlecht");
    $(".ab-bar").insertAdjacentHTML("beforeend", `<p class="ab-loesung">Richtig ist: <b>${esc(o.name)}</b></p>`);
    await wait(1400);
  }
  await wait(600); G.pause = false; G.i++; naechsteNummer();
}

/* ---------- Ende ---------- */
function ende(geschafft){
  stopTimer(); if (!G) return; const g = G; g.pause = true; lupe(null);
  const sek = (performance.now() - g.start) / 1000; hud();
  const st = geschafft ? sterneVon(g.fehler) : 0;
  let rekord = false;
  if (!VERG && st > (P.sterne[g.id] || 0)) P.sterne[g.id] = st;
  if (!VERG && geschafft && g.typ === "such" && g.punkte > (P.best[g.id] || 0)){ P.best[g.id] = g.punkte; rekord = true; }
  if (!VERG && geschafft && istZeit(g.id) && (!P.best[g.id] || sek < P.best[g.id])){ P.best[g.id] = Math.round(sek); rekord = true; }
  if (VERG); else if (g.typ === "such") alleMelden(g.id, g.punkte); else if (geschafft) alleMelden(g.id, sek);
  save();
  ton(geschafft ? "sieg" : "falsch"); if (geschafft) setTimeout(() => ton("meck"), 900);
  if (geschafft) seppHuepf(565, 59);
  const ids = Object.keys(SPIELE), nachste = ids[ids.indexOf(g.id) + 1];
  const m = $(".ab-menu"); m.hidden = false;
  m.innerHTML = `<div class="ab-karte ab-ende">
    <span class="ab-ksepp gross">${SEPP_KLEIN}</span>
    <h2>${geschafft ? (st === 3 ? "Perfekt! Du kennst den Alpstein!" : "Geschafft!") : "Keine Herzen mehr"}</h2>
    ${geschafft ? sterneHtml(st, "ab-st gross") : `<p>Sepp wartet auf dich. Schau zuerst noch einmal bei «Entdecken».</p>`}
    <p class="ab-erg">${g.typ === "such" ? `${g.punkte} Punkte` : `Zeit: ${zeitText(sek)}`}${g.fehler ? ` · ${g.fehler} Fehler` : g.typ === "name" ? " · Keine Fehler!" : ""}${rekord ? ` <span class="ab-rekord">Neuer Rekord!</span>` : ""}</p>
    <div class="ab-knoepfe"><button class="ab-knopf" data-nochmal="${g.id}">Nochmals</button>
      ${geschafft && nachste ? `<button class="ab-knopf gelb" data-start="${nachste}">Weiter: ${esc(SPIELE[nachste].name)}</button>` : ""}
      <button class="ab-knopf hell" data-menu>Andere Spiele</button></div>
    ${alleText(g.id) ? `<p class="ab-alle2">${esc(alleText(g.id))}</p>` : ""}
    ${VERG ? `<p class="ab-verg">${VERG_TEXT}</p>` : ""}</div>`;
  $(".ab-bar").innerHTML = "";
  G = Object.assign(g, { fertig: true });
}

/* ---------- Für den Schülerbereich ---------- */
function stand(){ const ids = Object.keys(SPIELE); return { sterne: ids.reduce((s, k) => s + (P.sterne[k] || 0), 0), von: ids.length * 3 }; }
document.addEventListener("keydown", e => { if (ov && e.key === "Escape" && !window.Mitnehmen?.offen()){ if (G) menu(); else close(); } });
window.AlpsteinBlick = { open, close, offen: () => !!ov, stand, bild, zeit, test(t){ TEST = !!t; }, vergangen(v){ VERG = !!v; } };
})();
