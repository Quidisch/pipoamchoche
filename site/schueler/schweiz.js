/* Schweiz-Reise (Pipo 11.12.): NMG-Spiel für die 6. Klasse im Schülerbereich, passend zu den Übungsprüfungen «Die Schweiz Teil 1».
   Murmeltier Muri fliegt im Heissluftballon durch die Schweiz. Das Kind tippt auf der Karte, wohin er fliegen soll.
   - Ballonreise Level 1–4: Kantone, Hauptorte, Hauptort zum Kanton, Grosse Reise (gemischt). Pipo 11.12.: nur Kantone + Hauptorte. Zeit wird knapper, 3 Herzen, Goldstern.
   - Puzzle: die 26 Kantone auf die leere Karte legen (ohne Grenzen).
   - Nummern-Profi: Namen zur Nummer schreiben, gleiche Nummern wie auf den Prüfungsbildern.
   - Entdecken: frei antippen, Name und Nummer erscheinen.
   Karte = schweiz-karte.js (tools/schweiz-karten/spiel.py). Fortschritt pro Gerät (localStorage schueler.schweiz). */
"use strict";
(() => {
const K = window.SCHWEIZ_KARTE; if (!K) return;
const TYPEN = { k: K.kantone, h: K.orte, f: K.fluesse, s: K.seen, b: K.berge };
Object.entries(TYPEN).forEach(([t, l]) => l.forEach(o => { o.t = t; }));
const ALLE_O = Object.values(TYPEN).flat(), BYID = Object.fromEntries(ALLE_O.map(o => [o.id, o]));
const KT = Object.fromEntries(K.kantone.map(k => [k.id, k])), HO = Object.fromEntries(K.orte.map(h => [h.k, h]));
const ART = { k: "Kanton", h: "Hauptort", f: "Fluss", s: "See", b: "Berg" };
const ZUM = { k: "zum Kanton", h: "zum Hauptort", f: "zum Fluss", s: "zum See", b: "zum Berg" };
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const KEY = "schueler.schweiz";
let P = Object.assign({ best: {}, sterne: {}, ton: true }, LS.get(KEY, {}) || {});
const save = () => LS.set(KEY, P);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, ms));
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";
/* Namen vergleichen: gross/klein egal, ä = ae, é = e, Bindestrich/Leerzeichen/Punkt egal */
const norm = t => String(t || "").trim().toLowerCase().normalize("NFD").replace(/([aou])̈/g, "$1e").replace(/[̀-ͯ]/g, "")
  .replace(/^(der|die|das|kanton|see|fluss|berg)\s+/, "").replace(/[\s\-.]/g, "");
const namen = o => [o.n, ...(o.alt || [])];

/* ---------- Spiele ---------- */
const SPIELE = {
  r1: { typ: "flug", name: "Level 1", titel: "Kantone", info: "Fliege mit Muri zu allen 26 Kantonen.", t: ["k"], zeit: 12 },
  r2: { typ: "flug", name: "Level 2", titel: "Hauptorte", info: "26 rote Punkte. Welcher ist der richtige Hauptort?", t: ["h"], zeit: 11 },
  /* Pipo 11.12.: die Kinder müssen nur Kantone und Hauptorte wissen → Flüsse, Seen, Berge raus, dafür «Hauptort zum Kanton» */
  r3: { typ: "flug", name: "Level 3", titel: "Hauptort zum Kanton", info: "Muri nennt einen Kanton. Flieg zu seinem Hauptort!", t: ["h"], zeit: 11, paar: 1 },
  r5: { typ: "flug", name: "Level 4", titel: "Grosse Reise", info: "30 Ziele gemischt: Kantone, Hauptorte und Paare. Immer schneller!", t: ["k", "h"], zeit: 10, anzahl: 30, paar: .4 },
  p1: { typ: "puzzle", name: "Puzzle", titel: "26 Kantone", info: "Ohne Grenzen: Lege jeden Kanton an seinen Platz." },
  nk: { typ: "name", name: "Profi", titel: "Kantone", info: "Schreib den Namen zur Nummer.", t: "k" },
  nh: { typ: "name", name: "Profi", titel: "Hauptorte", info: "Schreib den Namen zur Nummer.", t: "h" }
};
const sterneVon = f => f === 0 ? 3 : f <= 4 ? 2 : 1;

/* ---------- Spielzeiten: wie die Spiele der 5. Klasse (während der Schulzeit gesperrt) ----------
   6.00–8.00, 11.45–13.30 und ab Schulschluss bis Mitternacht (Mo/Fr 15.15, Di/Do 16.00, Mi 12.00, Sa/So ab 7.00).
   Weihnachtsferien (18.12. ab 15.00 bis 2.1.) den ganzen Tag. Ein angefangenes Spiel darf fertig gespielt werden. */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]];
const FENSTER = [[0, 8 * 60], [11 * 60 + 45, 13 * 60 + 30]]; /* Pipo 21.12.: auch über Nacht offen (vorher 6.00–8.00) */
/* Pipo 18.12.: Weihnachtsferien ohne Sperrzeiten ab Fr 18.12. 15.00 (siehe EXTRA) bis und mit 2.1.; ab 3.1. wieder die üblichen Zeiten */
const ferien = d => window.istPipo?.() || (d.getMonth() === 11 && d.getDate() >= 19) || (d.getMonth() === 0 && d.getDate() <= 2);
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
/* Ausnahmen pro Tag: { "JJJJ-M-T": [[vonMin, bisMin]] } */
const EXTRA = {};
/* Pipo 11.12.: ab dem 18. Dezember 2026 ist das Spiel immer offen (keine Schulzeit-Sperre und kein Passwort mehr) */
const IMMER_AB = new Date(2026, 11, 17); /* Pipo 17.12.: schon heute ohne Passwort */
/* Pipo 11.12. 9.28: «bei diesem Spiel keine Zeitbeschränkung» → immer offen (das Passwort bleibt bis zum 18.12.) */
const KEINE_SPERRE = true;
function fenster(d){
  if (KEINE_SPERRE || ferien(d) || d >= IMMER_AB) return [[0, 24 * 60]];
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
/* ---------- Alle Kinder: «Bester von allen» und Durchschnitt pro Spiel ----------
   Firestore schweizRekord/{r1..r5,p1,nk,nh,nf,ns,nb} = { n: Anzahl Spiele, s: Summe, b: Bestwert }, ohne Namen und Zeiten.
   Ballonreise und Profi: Punkte (höher = besser). Puzzle: Sekunden (tiefer = besser). Regeln in firestore.rules (schweizRekord). */
const FS_PROJ = "pipoamchoche", FS_KEY = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
const FS = `https://firestore.googleapis.com/v1/projects/${FS_PROJ}/databases/(default)/documents`;
const ALLE = {};
let alleGeladen = null;
const istPuzzle = id => /^p/.test(id);
function alleLaden(neu){
  if (neu) alleGeladen = null;
  return alleGeladen ||= fetch(`${FS}/schweizRekord?pageSize=20&key=${FS_KEY}`).then(r => r.ok ? r.json() : {}).then(j => {
    (j.documents || []).forEach(d => { const id = d.name.split("/").pop(), f = d.fields || {}, z = k => +(f[k]?.integerValue ?? 0) || 0;
      if (SPIELE[id] && z("n") > 0) ALLE[id] = { n: z("n"), s: z("s"), b: z("b") }; });
    if (ov && !G && !$(".sr-menu").hidden && !$(".sr-ende")) menu();
  }).catch(() => {});
}
function alleMelden(id, wert){
  const max = istPuzzle(id) ? 3600 : 8000; wert = Math.max(istPuzzle(id) ? 5 : 0, Math.min(max, Math.round(wert)));
  const a = ALLE[id] || { n: 0, s: 0, b: wert }; ALLE[id] = { n: a.n + 1, s: a.s + wert, b: istPuzzle(id) ? Math.min(a.b, wert) : Math.max(a.b, wert) };
  fetch(`${FS}:commit?key=${FS_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: { document: `projects/${FS_PROJ}/databases/(default)/documents/schweizRekord/${id}`,
      fieldTransforms: [{ fieldPath: "n", increment: { integerValue: "1" } }, { fieldPath: "s", increment: { integerValue: String(wert) } },
        { fieldPath: "b", [istPuzzle(id) ? "minimum" : "maximum"]: { integerValue: String(wert) } }] } }] }) }).catch(() => {});
}
function alleText(id){
  const a = ALLE[id]; if (!a || !a.n) return "";
  const schnitt = Math.round(a.s / a.n);
  return istPuzzle(id) ? `Beste Zeit von allen: ${zeitText(a.b)} · Durchschnitt: ${zeitText(schnitt)}` : `Bester von allen: ${a.b} · Durchschnitt: ${schnitt} Punkte`;
}
let TEST = false; /* #test-schweiz: Pipo darf immer spielen */
/* Eigenes Passwort (Pipo 11.12.): «Schweiz», gross/klein egal; im Code nur die SHA-256-Prüfsumme */
const PW = {}; /* Pipo 17.12.: gleiches Passwort wie Biber-Sprung (vorher eigenes «Schweiz», key schueler.schweiz.frei) */

/* ---------- Zeichnungen ---------- */
/* Muri, ein Murmeltier im Heissluftballon mit Schweizerkreuz (eigene Zeichnung). Ursprung = Unterkante vom Korb. */
function muriSVG(){
  return `<g class="sr-muri">
  <g class="sr-ballon">
    <path d="M0 -112c-27 0-44 18-44 40 0 19 15 33 30 45h28c15-12 30-26 30-45 0-22-17-40-44-40z" fill="#d8312a" stroke="#8f1d17" stroke-width="2"/>
    <path d="M-14 -27c-9-12-14-27-11-45 3-20 14-36 25-40M14 -27c9-12 14-27 11-45-3-20-14-36-25-40" fill="none" stroke="#b02620" stroke-width="2"/>
    <path d="M-6 -88h12v12h12v12h-12v12h-12v-12h-12v-12h12z" fill="#fff"/>
    <ellipse cx="-22" cy="-88" rx="6" ry="11" fill="#fff" opacity=".25" transform="rotate(25 -22 -88)"/>
    <path d="M-13 -27l-6 13M13 -27l6 13" stroke="#6b4a2e" stroke-width="1.6"/>
  </g>
  <g class="sr-tier">
    <path d="M-12 -30q0-11 12-11t12 11v8h-24z" fill="#a8774a"/>
    <circle cx="-9" cy="-38" r="3.2" fill="#8a5d36"/><circle cx="9" cy="-38" r="3.2" fill="#8a5d36"/>
    <ellipse cx="0" cy="-24" rx="6" ry="4.4" fill="#e8cfa8"/>
    <g class="sr-auge"><circle cx="-4.6" cy="-31" r="1.8" fill="#221e1b"/><circle cx="4.6" cy="-31" r="1.8" fill="#221e1b"/></g>
    <path d="M-1.6 -27.4h3.2l-1.6 1.8z" fill="#3a2a1e"/>
    <path d="M-1.3 -21.6h2.6v3h-2.6z" fill="#fff" stroke="#c9b9a0" stroke-width=".4"/>
    <path class="sr-arm" d="M10 -22q8-4 9-12" stroke="#a8774a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  </g>
  <path d="M-15 -16h30l-3 16h-24z" fill="#b5834e" stroke="#6b4a2e" stroke-width="1.6"/>
  <path d="M-14 -10h28M-13 -5h26M-7 -16v16M0 -16v16M7 -16v16" stroke="#8a5d36" stroke-width="1"/>
  </g>`;
}
const MURI_KLEIN = `<svg viewBox="-48 -116 96 120" aria-hidden="true">${muriSVG()}</svg>`;
const ICON = { ton: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  still: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>',
  zu: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>' };
const STERN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
const HERZ = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21 2.6 11.6A5.6 5.6 0 0 1 12 4a5.6 5.6 0 0 1 9.4 7.6z"/></svg>`;
/* Stempel für den Reisepass (gefundene Ziele) */
const STEMPEL = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M3 3h24v24H3z" fill="#fffdf9" stroke="#d8312a" stroke-width="2" stroke-dasharray="3 2"/><path d="M12.5 8h5v4.5H22v5h-4.5V22h-5v-4.5H8v-5h4.5z" fill="#d8312a"/></svg>`;
const VB = K.vb.join(" ");
const FARBEN = ["#f6e4c8", "#dfeccb", "#e7dcf0", "#fbe0cf", "#d7e9f0"];
const linie = l => l.map(p => p.join(",")).join(" ");
function oSVG(o){
  if (o.t === "k" || o.t === "s") return `<path d="${o.d}"/>`;
  if (o.t === "f") return o.l.map(l => `<polyline points="${linie(l)}"/>`).join("");
  if (o.t === "h") return `<circle cx="${o.lx}" cy="${o.ly}" r="4.2"/>`;
  return `<path d="M${o.lx - 6} ${o.ly + 4}L${o.lx} ${o.ly - 6}L${o.lx + 6} ${o.ly + 4}Z"/>`;
}
const gO = o => `<g class="sr-o ${o.t}" data-id="${o.id}"${o.t === "k" ? ` style="--f:${FARBEN[o.c] || FARBEN[0]}"` : ""}>${oSVG(o)}</g>`;
function bild(){
  return `<span class="sr-mini"><svg viewBox="${VB}" aria-hidden="true">${K.kantone.map(o => `<path d="${o.d}" fill="${FARBEN[o.c]}"/>`).join("")}
    ${K.seen.map(o => `<path d="${o.d}" class="sr-ms"/>`).join("")}<path d="${K.land}" class="sr-ml"/></svg><span class="sr-mmuri">${MURI_KLEIN}</span></span>`;
}

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
let AC = null;
function ton(t0){
  if (!P.ton) return;
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const env = (d, v = .16) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .05); };
  if (t0 === "ok"){ o.type = "triangle"; o.frequency.setValueAtTime(587, t); o.frequency.setValueAtTime(880, t + .09); env(.3); }
  else if (t0 === "flug"){ o.type = "sine"; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(420, t + .35); env(.38, .07); }
  else if (t0 === "falsch"){ o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(120, t + .3); env(.32, .07); }
  else if (t0 === "klick"){ o.type = "square"; o.frequency.setValueAtTime(1200, t); env(.06, .05); }
  else if (t0 === "pfiff"){ o.type = "sine"; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(2600, t + .12); o.frequency.exponentialRampToValueAtTime(1500, t + .3); env(.34, .08); }
  else if (t0 === "stempel"){ o.type = "square"; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(70, t + .1); env(.14, .12); }
  else if (t0 === "gold"){ o.type = "triangle"; [880, 1175, 1397, 1760].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .07)); env(.45); }
  else if (t0 === "sieg"){ o.type = "triangle"; [523, 659, 784, 1047, 1319].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .12)); env(.75); }
}

/* ---------- Overlay ---------- */
let ov = null, G = null, vvH = null;
const $ = s => ov && ov.querySelector(s);
const $$ = s => ov ? [...ov.querySelectorAll(s)] : [];
function open(){
  if (ov) return;
  ov = document.createElement("div"); ov.className = "sr"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Schweiz-Reise");
  ov.innerHTML = `
  <div class="sr-top"><button class="sr-ib" data-menu aria-label="Zur Spielauswahl" hidden>${ICON.menu}</button>
    <div class="sr-hud"></div>
    <button class="sr-ib" data-ton aria-label="Ton an oder aus"></button><button class="sr-ib" data-zu aria-label="Spiel schliessen">${ICON.zu}</button></div>
  <div class="sr-stage">
    <div class="sr-himmel"><i class="sr-wolke w1"></i><i class="sr-wolke w2"></i><i class="sr-wolke w3"></i></div>
    <div class="sr-kartebox"><svg class="sr-map" viewBox="${VB}" role="img" aria-label="Karte der Schweiz"></svg>
      <div class="sr-zoom"><button class="sr-zb" data-zoom="1" aria-label="Karte vergrössern">+</button><button class="sr-zb" data-zoom="-1" aria-label="Karte verkleinern" disabled>−</button></div></div>
    <div class="sr-ablage" hidden></div>
    <div class="sr-fx"></div>
    <div class="sr-msg" aria-live="assertive"></div>
    <div class="sr-menu" hidden></div>
  </div>
  <div class="sr-bar" aria-live="polite"></div>`;
  document.body.append(ov); document.body.classList.add("sr-open");
  ov.addEventListener("click", onClick);
  ov.addEventListener("submit", e => { e.preventDefault(); if (G?.typ === "name") namePruefen(); });
  if (window.visualViewport){ vvH = () => { ov.style.height = visualViewport.height + "px"; ov.style.top = visualViewport.offsetTop + "px"; }; visualViewport.addEventListener("resize", vvH); visualViewport.addEventListener("scroll", vvH); vvH(); }
  setTon(); karte(); menu(); alleLaden(true);
}
function close(){
  if (!ov) return; G = null; stopTimer(); ziehAufraeumen();
  if (vvH){ visualViewport.removeEventListener("resize", vvH); visualViewport.removeEventListener("scroll", vvH); vvH = null; }
  ov.remove(); ov = null; document.body.classList.remove("sr-open");
  document.dispatchEvent(new CustomEvent("schweiz-zu"));
}
function setTon(){ const b = $("[data-ton]"); b.innerHTML = P.ton ? ICON.ton : ICON.still; b.setAttribute("aria-pressed", P.ton); }

/* ---------- Karte ---------- */
function karte(){
  const m = $(".sr-map");
  m.innerHTML = `
    <defs><filter id="srSchatten" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3a2a1a" flood-opacity=".3"/></filter></defs>
    <g class="sr-rand" aria-hidden="true"><path d="${K.land}"/></g>
    <g class="sr-land" filter="url(#srSchatten)">${K.kantone.map(gO).join("")}</g>
    <g class="sr-seed" aria-hidden="true">${K.seenDeko.map(d => `<path d="${d}"/>`).join("")}</g>
    <g class="sr-seen">${K.seen.map(gO).join("")}</g>
    <g class="sr-fl">${K.fluesse.map(gO).join("")}</g>
    <g class="sr-umriss" aria-hidden="true"><path d="${K.land}"/></g>
    <g class="sr-orte">${K.orte.map(gO).join("")}</g>
    <g class="sr-berge">${K.berge.map(gO).join("")}</g>
    <g class="sr-deko" aria-hidden="true"><g transform="translate(36 440)"><path d="M0 -22l7 18-7-5-7 5z" fill="#5b524a"/><text y="14" text-anchor="middle" class="sr-dt">N</text></g></g>
    <g class="sr-nr" aria-hidden="true"></g>
    <g class="sr-ziel" aria-hidden="true"></g>
    <g class="sr-pilot" transform="translate(${HEIM[0]} ${HEIM[1]}) scale(.62)">${muriSVG()}</g>
    <g class="sr-blase" aria-hidden="true" hidden><rect rx="9"/><path class="sr-zipfel"/><text></text></g>`;
  m.addEventListener("click", kartenKlick);
  m.addEventListener("pointerdown", panStart);
  sicht = [...K.vb]; sichtSetzen();
  ballon.x = HEIM[0]; ballon.y = HEIM[1]; ballonStellen();
}
const ortEl = id => $(`.sr-o[data-id="${id}"]`);
function zustand(id, cls, an = true){ ortEl(id)?.classList.toggle(cls, an); }
/* Welche Ebenen sichtbar sind: k (nur Kantone + Wasser), h (Hauptorte), f (Flüsse dick), b (Berge), alle */
function ebenen(z, grenzenlos = false){ const m = $(".sr-map"); m.setAttribute("class", `sr-map zeig-${z}${grenzenlos ? " grenzenlos" : ""}${m.classList.contains("gezoomt") ? " gezoomt" : ""}`); }
function aufdecken(id){ const e = ortEl(id); if (!e) return; e.classList.add("gefunden"); if (BYID[id].t === "k") e.parentNode.append(e); }
let blaseT = 0;
function blase(o, text, art = ""){
  const b = $(".sr-blase"); if (!b) return; clearTimeout(blaseT);
  const t = b.querySelector("text"); t.textContent = text; b.removeAttribute("hidden"); b.setAttribute("class", "sr-blase " + art);
  const w = t.getComputedTextLength ? t.getComputedTextLength() + 22 : text.length * 9 + 22;
  let x = Math.max(K.vb[0] + w / 2 + 4, Math.min(K.vb[0] + K.vb[2] - w / 2 - 4, o.lx)), y = o.ly - 34;
  if (y < K.vb[1] + 20) y = o.ly + 34;
  b.querySelector("rect").setAttribute("x", x - w / 2); b.querySelector("rect").setAttribute("y", y - 14);
  b.querySelector("rect").setAttribute("width", w); b.querySelector("rect").setAttribute("height", 28);
  t.setAttribute("x", x); t.setAttribute("y", y + 5.5);
  const oben = y < o.ly; b.querySelector(".sr-zipfel").setAttribute("d", oben ? `M${o.lx - 6} ${y + 13}L${o.lx} ${o.ly - 7}L${o.lx + 6} ${y + 13}z` : `M${o.lx - 6} ${y - 13}L${o.lx} ${o.ly + 7}L${o.lx + 6} ${y - 13}z`);
  b.style.animation = "none"; b.getBBox(); b.style.animation = "";
  blaseT = setTimeout(() => { if (b.isConnected) b.setAttribute("hidden", ""); }, 1900);
}
/* Nummernschild wie auf dem Prüfungsbild (Nummern-Profi) */
function nummer(o){
  const g = $(".sr-nr"); if (!o){ g.innerHTML = ""; return; }
  const r = Math.max(13, 15 / proPunkt()), f = r / 13; /* auf dem Handy grösser, damit man die Nummer lesen kann */
  const dx = (o.lx > 600 ? -24 : 24) * f, dy = (o.ly < 40 ? 24 : -24) * f, x = o.lx + (o.t === "k" ? 0 : dx), y = o.ly + (o.t === "k" ? 0 : dy);
  g.innerHTML = `${o.t === "k" ? "" : `<line x1="${o.lx}" y1="${o.ly}" x2="${x}" y2="${y}"/>`}<g class="sr-n ${o.t}"><circle cx="${x}" cy="${y}" r="${r.toFixed(1)}"/><text x="${x}" y="${(y + 5 * f).toFixed(1)}" style="font-size:${(13 * f).toFixed(1)}px">${o.nr}</text></g>`;
}

/* ---------- Zoom (Handy): Knöpfe + und −, mit dem Finger verschieben, mit zwei Fingern zoomen ---------- */
let sicht = null, pan = null, panBewegt = 0;
const zeiger = new Map();
function sichtSetzen(){
  const [X, Y, W, H] = K.vb, w = Math.min(W, Math.max(W / 5, sicht[2])), h = w * H / W;
  sicht[2] = w; sicht[3] = h; sicht[0] = Math.max(X, Math.min(X + W - w, sicht[0])); sicht[1] = Math.max(Y, Math.min(Y + H - h, sicht[1]));
  const m = $(".sr-map"); if (!m) return; m.setAttribute("viewBox", sicht.map(v => v.toFixed(1)).join(" "));
  const gross = w < W - 1; m.classList.toggle("gezoomt", gross);
  m.style.setProperty("--z", (W / w).toFixed(2));
  const zb = $$(".sr-zb"); if (zb.length){ zb[0].disabled = w <= W / 5 + 1; zb[1].disabled = !gross; }
}
function zoom(f, cx, cy){
  if (cx === undefined){ cx = sicht[0] + sicht[2] / 2; cy = sicht[1] + sicht[3] / 2; }
  sicht = [cx - (cx - sicht[0]) * f, cy - (cy - sicht[1]) * f, sicht[2] * f, sicht[3] * f]; sichtSetzen(); ton("klick");
}
function svgPunkt(x, y){ return new DOMPoint(x, y).matrixTransform($(".sr-map").getScreenCTM().inverse()); }
function panStart(e){
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  if (zeiger.size === 1){ panBewegt = 0; pan = { x: e.clientX, y: e.clientY, s: [...sicht] }; }
  else if (zeiger.size === 2){ const [a, b] = [...zeiger.values()]; pan = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: [...sicht], m: svgPunkt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }
  if (zeiger.size === 1){ addEventListener("pointermove", panMove, { passive: false }); addEventListener("pointerup", panEnde); addEventListener("pointercancel", panEnde); }
}
function panMove(e){
  if (!zeiger.has(e.pointerId) || !pan) return;
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  const m = $(".sr-map"); if (!m) return;
  if (zeiger.size >= 2 && pan.d){
    const [a, b] = [...zeiger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 10) return;
    const f = pan.d / d;
    sicht = [pan.m.x - (pan.m.x - pan.s[0]) * f, pan.m.y - (pan.m.y - pan.s[1]) * f, pan.s[2] * f, pan.s[3] * f]; sichtSetzen(); panBewegt = 99; e.preventDefault(); return;
  }
  if (zeiger.size !== 1 || pan.d) return;
  const dx = e.clientX - pan.x, dy = e.clientY - pan.y; panBewegt = Math.max(panBewegt, Math.hypot(dx, dy));
  if (sicht[2] >= K.vb[2] - 1 || panBewegt < 6) return;
  const sk = 1 / m.getScreenCTM().a;
  sicht[0] = pan.s[0] - dx * sk; sicht[1] = pan.s[1] - dy * sk; sichtSetzen(); e.preventDefault();
}
function panEnde(e){
  zeiger.delete(e.pointerId);
  if (zeiger.size === 1){ const [p] = [...zeiger.values()]; pan = { x: p[0], y: p[1], s: [...sicht] }; return; }
  if (zeiger.size) return;
  pan = null; removeEventListener("pointermove", panMove); removeEventListener("pointerup", panEnde); removeEventListener("pointercancel", panEnde);
}

/* ---------- Muri fliegt ---------- */
/* Zu Hause unten rechts (dort ist Italien, keine Schweiz), damit der Ballon nichts verdeckt */
const HEIM = [672, 452];
const ballon = { x: HEIM[0], y: HEIM[1], raf: 0, kipp: 0 };
function ballonStellen(){ const g = $(".sr-pilot"); if (g) g.setAttribute("transform", `translate(${ballon.x.toFixed(1)} ${ballon.y.toFixed(1)}) rotate(${ballon.kipp.toFixed(1)}) scale(.62)`); }
let heimT = 0;
function fliege(x, y, dauer = 650, zurueck = true){
  clearTimeout(heimT);
  return new Promise(res => {
    cancelAnimationFrame(ballon.raf);
    const x0 = ballon.x, y0 = ballon.y, g = $(".sr-pilot"); if (!g){ res(); return; }
    const fertig = () => { ballon.kipp = 0; ballonStellen(); res(); if (zurueck && Math.hypot(x - HEIM[0], y - HEIM[1]) > 5) heimT = setTimeout(() => { if (ov) fliege(HEIM[0], HEIM[1], 700, false); }, 800); };
    if (RUHIG){ ballon.x = x; ballon.y = y; fertig(); return; }
    const hoch = Math.min(50, 12 + Math.hypot(x - x0, y - y0) * .12), t0 = performance.now(), dir = Math.sign(x - x0);
    const f = now => {
      if (!ov){ res(); return; }
      const k = Math.min(1, (now - t0) / dauer), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ballon.x = x0 + (x - x0) * e; ballon.y = y0 + (y - y0) * e - Math.sin(Math.PI * k) * hoch; ballon.kipp = dir * 8 * Math.sin(Math.PI * k);
      ballonStellen();
      if (k < 1) ballon.raf = requestAnimationFrame(f); else fertig();
    };
    ballon.raf = requestAnimationFrame(f);
  });
}
const heim = () => fliege(HEIM[0], HEIM[1], 700, false);
function muriMacht(cls, ms = 700){ const g = $(".sr-pilot"); if (!g) return; g.classList.remove(cls); g.getBBox(); g.classList.add(cls); setTimeout(() => g.classList.remove(cls), ms); }

/* ---------- Effekte ---------- */
function svgZuBild(x, y){ const m = $(".sr-map"), p = new DOMPoint(x, y).matrixTransform(m.getScreenCTM()), r = $(".sr-fx").getBoundingClientRect(); return [p.x - r.left, p.y - r.top]; }
function funken(o, n = 12){
  if (RUHIG) return; const [x, y] = svgZuBild(o.lx, o.ly), fx = $(".sr-fx");
  for (let i = 0; i < n; i++){ const d = document.createElement("i"); d.className = "sr-funke f" + (i % 3); const a = Math.PI * 2 * i / n + rnd(-.2, .2), r = rnd(36, 80);
    d.style.left = x + "px"; d.style.top = y + "px"; d.style.setProperty("--x", Math.cos(a) * r + "px"); d.style.setProperty("--y", Math.sin(a) * r - 16 + "px"); d.style.setProperty("--r", rnd(-180, 180) + "deg");
    fx.append(d); setTimeout(() => d.remove(), 950); }
}
function plus(o, t){ const [x, y] = svgZuBild(o.lx, o.ly), d = document.createElement("div"); d.className = "sr-plus"; d.textContent = t; d.style.left = x + "px"; d.style.top = y + "px"; $(".sr-fx").append(d); setTimeout(() => d.remove(), 1100); }
function meldung(t, art = ""){ const m = $(".sr-msg"); m.className = "sr-msg " + art; m.textContent = t; m.style.animation = "none"; m.offsetWidth; m.style.animation = ""; }

/* ---------- Menü ---------- */
function aufraeumen(){
  ALLE_O.forEach(o => ortEl(o.id)?.setAttribute("class", "sr-o " + o.t));
  $(".sr-ziel").innerHTML = ""; nummer(null); $(".sr-blase")?.setAttribute("hidden", ""); $(".sr-msg").textContent = "";
}
function menu(){
  ziehAufraeumen();
  G = null; stopTimer(); aufraeumen();
  ov.classList.remove("spielt", "puzzle");
  $("[data-menu]").hidden = true; $(".sr-hud").innerHTML = `<b class="sr-titel">Schweiz-Reise</b>`;
  $(".sr-ablage").hidden = true; $(".sr-bar").innerHTML = "";
  ebenen("h"); sicht = [...K.vb]; sichtSetzen();
  const z = zeit(), zu = !z.offen && !TEST;
  const karteS = id => { const s = SPIELE[id], st = P.sterne[id] || 0, b = P.best[id];
    return `<button class="sr-wahl ${s.typ}" data-spiel="${id}" ${zu ? "disabled" : ""}><b>${esc(s.name)}: ${esc(s.titel)}</b>${s.info ? `<span>${esc(s.info)}</span>` : ""}
      <span class="sr-st" aria-label="${st} von 3 Sternen">${[1, 2, 3].map(i => `<i class="${i <= st ? "an" : ""}">${STERN}</i>`).join("")}${b ? `<small>${s.typ === "puzzle" ? `Bestzeit ${zeitText(b)}` : `Rekord ${b}`}</small>` : ""}</span>${alleText(id) ? `<span class="sr-alle">${esc(alleText(id))}</span>` : ""}</button>`; };
  const m = $(".sr-menu"); m.hidden = false;
  m.innerHTML = `<div class="sr-mk">
    <div class="sr-mkopf"><span class="sr-mmuri2">${MURI_KLEIN}</span><div><h2>Muris Ballonreise durch die Schweiz</h2><p>Murmeltier Muri will mit dem Heissluftballon die ganze Schweiz sehen. Zeig ihm auf der Karte, wo die Kantone und ihre Hauptorte liegen! Für jedes richtige Ziel gibt es einen Stempel in den Reisepass.</p></div></div>
    ${zu ? `<p class="sr-schlaf">Muri hält gerade Winterschlaf${z.naechst ? `. Wieder wach ab ${esc(z.naechst)} Uhr` : ". Morgen geht es weiter"}.</p>` : ""}
    <h3>Ballonreise</h3><div class="sr-wl sr-wl4">${["r1", "r2", "r3", "r5"].map(karteS).join("")}</div>
    <h3>Puzzle und Nummern-Profi (Namen zur Nummer schreiben, wie in der Prüfung)</h3><div class="sr-wl">${["p1", "nk", "nh"].map(karteS).join("")}</div>
    <button class="sr-wahl sr-ent" data-spiel="ent" ${zu ? "disabled" : ""}><b>Entdecken</b><span>Tippe auf Kantone und Hauptorte und lerne die Namen und Nummern.</span></button>
  </div>`;
  m.scrollTop = 0;
  heim();
}
const zeitText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function onClick(e){
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-zu")){ close(); return; }
  if (b.hasAttribute("data-ton")){ P.ton = !P.ton; save(); setTon(); return; }
  if (b.hasAttribute("data-menu")){ menu(); return; }
  if (b.dataset.spiel){ const z = zeit(); if (!z.offen && !TEST){ menu(); return; }
    const id = b.dataset.spiel; /* Pipo 11.12.: eigenes Passwort «Schweiz», einmal pro Gerät */
    if (window.SpielPasswort?.gesperrt(PW)){ /* Pipo 17.12.: Passwort wieder, auch nach dem 18.12. */ SpielPasswort.fragen(ov, () => ov && starte(id), `<svg viewBox="-75 -124 150 130" aria-hidden="true">${muriSVG()}</svg>`, PW); return; }
    starte(id); return; }
  if (b.hasAttribute("data-nochmal")){ starte(G.id); return; }
  if (b.dataset.teil){ teilWaehlen(b.dataset.teil); return; }
  if (b.dataset.zoom){ zoom(+b.dataset.zoom > 0 ? 1 / 1.7 : 1.7); return; }
}

/* ---------- Spiel starten ---------- */
function starte(id){
  stopTimer(); ziehAufraeumen(); aufraeumen(); $(".sr-menu").hidden = true; $("[data-menu]").hidden = false; ov.classList.add("spielt");
  ov.classList.remove("puzzle"); $(".sr-ablage").hidden = true;
  if (id === "ent"){ G = { id, typ: "ent" }; ebenen("h"); $(".sr-hud").innerHTML = `<b class="sr-titel">Entdecken</b>`;
    $(".sr-bar").innerHTML = `<p class="sr-frage">Tippe etwas auf der Karte an. Muri sagt dir, wie es heisst.</p>`; return; }
  const s = SPIELE[id];
  G = { id, typ: s.typ, s, fehler: 0, pkt: 0, serie: 0, start: Date.now(), fertig: new Set(), falsch: {} };
  if (s.typ === "puzzle"){ puzzleStart(); return; }
  if (s.typ === "flug"){ flugStart(); return; }
  ebenen(s.t === "h" ? "h" : s.t === "b" ? "b" : s.t === "f" ? "f" : "k");
  G.liste = shuffle(TYPEN[s.t].map(o => o.id)); G.n = G.liste.length;
  naechsteNummer();
}
function hud(){
  if (!G) return; const s = G.s, n = G.fertig.size, total = G.n;
  $(".sr-hud").innerHTML = `<span class="sr-fort" aria-label="${n} von ${total}"><i style="width:${(n / total * 100).toFixed(1)}%"></i><b>${n} / ${total}</b></span>
    ${s.typ === "flug" ? `<span class="sr-pass" aria-label="${n} Stempel">${STEMPEL}<b>${n}</b></span><span class="sr-herz" aria-label="${G.leben} Herzen">${[0, 1, 2].map(i => `<i class="${i < G.leben ? "" : "leer"}">${HERZ}</i>`).join("")}</span>` : ""}
    ${s.typ === "puzzle" ? `<span class="sr-pkt sr-uhr">${zeitText(Math.floor((Date.now() - G.start) / 1000))}</span>` : `<span class="sr-pkt">${G.pkt} Punkte</span>`}
    ${G.serie >= 3 ? `<span class="sr-serie">${G.serie}er-Serie!</span>` : ""}`;
}
let timer = 0;
function stopTimer(){ clearInterval(timer); timer = 0; }

/* ---------- Treffer: wie weit ist der Fingertipp vom Ziel weg? ---------- */
const ptsOf = o => o._p ||= o.d.split("M").filter(Boolean).map(r => { const z = r.replace("Z", "").trim().split(/\s+/).map(Number), p = []; for (let i = 0; i + 1 < z.length; i += 2) p.push([z[i], z[i + 1]]); return p; });
function drin(o, x, y){
  return ptsOf(o).some(P => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; });
}
function segAbst(x, y, ax, ay, bx, by){ const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); return Math.hypot(x - ax - t * dx, y - ay - t * dy); }
function abstand(o, x, y){
  if (o.t === "h" || o.t === "b") return Math.max(0, Math.hypot(x - o.lx, y - o.ly) - 5);
  if (o.t === "f"){ let m = Infinity; for (const l of o.l) for (let i = 1; i < l.length; i++) m = Math.min(m, segAbst(x, y, l[i - 1][0], l[i - 1][1], l[i][0], l[i][1])); return m; }
  if (drin(o, x, y)) return 0;
  let m = Infinity; for (const P of ptsOf(o)) for (let i = 0, j = P.length - 1; i < P.length; j = i++) m = Math.min(m, segAbst(x, y, P[j][0], P[j][1], P[i][0], P[i][1]));
  return m;
}
/* Spielraum in Kartenpunkten; beim Zoomen wird er kleiner (der Finger ist dann genauer) */
const TOL = { k: 3, s: 6, f: 8, h: 11, b: 11 }, FINGER = { k: 6, s: 10, f: 14, h: 16, b: 16 }; /* FINGER in Bildschirmpixeln (Handy: Karte klein) */
const proPunkt = () => $(".sr-map")?.getScreenCTM()?.a || 1;
const tol = t => Math.max(TOL[t] / Math.max(1, Math.sqrt(K.vb[2] / sicht[2])), FINGER[t] / proPunkt());
function naechster(typen, x, y){
  let best = null;
  for (const t of typen) for (const o of TYPEN[t]){ const d = abstand(o, x, y); if (d <= tol(t) && (!best || d < best.d)) best = { o, d }; }
  return best;
}

/* ---------- Ballonreise ---------- */
function flugStart(){
  const s = G.s;
  ebenen(s.t.includes("h") ? "h" : "k");
  let l = shuffle(s.t.flatMap(t => TYPEN[t].map(o => o.id)));
  if (s.anzahl){ /* Grosse Reise: aus jeder Art etwas, gemischt */
    const je = Object.fromEntries(s.t.map(t => [t, shuffle(TYPEN[t].map(o => o.id))])); l = [];
    for (let i = 0; l.length < s.anzahl; i++) for (const t of s.t) if (l.length < s.anzahl && je[t][i]) l.push(je[t][i]);
    l = shuffle(l);
  }
  G.liste = l; G.n = l.length; G.paar = new Set(l.filter(id => BYID[id].t === "h" && Math.random() < (s.paar || 0))); G.leben = 3; G.gold = 0; G.goldGehabt = {};
  $(".sr-bar").innerHTML = "";
  hud(); meldung("Ballon startklar? Los geht's!", "gut");
  setTimeout(() => { if (G?.typ === "flug") naechstesZiel(); }, RUHIG ? 300 : 1100);
}
const flugZeit = () => Math.max(G.s.anzahl ? 4 : 4.5, G.s.zeit - G.fertig.size * (G.s.anzahl ? .2 : .25));
function naechstesZiel(){
  stopTimer(); if (!G || G.typ !== "flug") return;
  if (!G.liste.length){ ende(); return; }
  G.ziel = G.liste[0]; G.gesperrt = false; G.t0 = Date.now();
  G.istGold = G.fertig.size >= 3 && !G.goldGehabt[G.ziel] && Math.random() < .14;
  G.dauer = flugZeit() * 1000;
  const o = BYID[G.ziel];
  $(".sr-bar").innerHTML = `<p class="sr-frage sr-ffrage"><span class="sr-ficon${G.istGold ? " gold" : ""}">${G.istGold ? STERN : MURI_KLEIN}</span>
    ${G.istGold ? "<em>Goldstern!</em> Flieg" : "Flieg"} ${G.paar.has(o.id) ? `zum Hauptort vom Kanton <b>${esc(KT[o.k].n)}</b>` : `${ZUM[o.t]} <b>${esc(o.n)}</b>`}</p><span class="sr-zeit"><i></i></span>`;
  const f = $(".sr-frage b"); f.style.animation = "none"; f.offsetWidth; f.style.animation = "";
  ton(G.istGold ? "gold" : "pfiff"); hud();
  const bar = $(".sr-zeit i");
  timer = setInterval(() => { if (!G || G.gesperrt) return; const r = 1 - (Date.now() - G.t0) / G.dauer;
    if (bar){ bar.style.width = Math.max(0, r * 100) + "%"; bar.classList.toggle("knapp", r <= .3); }
    if (r <= 0){ stopTimer(); verfehlt(null, "Zu langsam!"); } }, 80);
}
async function flugTipp(e){
  if (G.gesperrt) return;
  const p = svgPunkt(e.clientX, e.clientY), o = BYID[G.ziel], g = G;
  G.gesperrt = true; stopTimer();
  markiere(p.x, p.y);
  const treffer = naechster([o.t], p.x, p.y), ok = treffer && treffer.o.id === o.id || abstand(o, p.x, p.y) <= tol(o.t) * .6;
  ton("flug"); await fliege(p.x, p.y + 2, 560, false); if (G !== g) return;
  if (ok) angekommen(o);
  else verfehlt(treffer?.o, treffer ? `Das ist ${treffer.o.n}!` : "Daneben!", !treffer && abstand(o, p.x, p.y) < 30);
}
function markiere(x, y){ $(".sr-ziel").innerHTML = `<g class="sr-mark" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="9"/><path d="M-4 0h8M0 -4v8"/></g>`; }
async function angekommen(o){
  const g = G, rest = Math.max(0, 1 - (Date.now() - G.t0) / G.dauer), gold = G.istGold;
  G.serie++; G.fertig.add(o.id); G.liste.shift();
  let p = 10 + Math.round(rest * 10); if (G.serie >= 3) p += 5; if (gold){ p *= 3; G.gold++; if (G.leben < 3) G.leben++; }
  G.pkt += p;
  aufdecken(o.id); zustand(o.id, "rastet"); setTimeout(() => zustand(o.id, "rastet", false), 700);
  ton("ok"); setTimeout(() => ton("stempel"), 200); funken(o, gold ? 20 : 12); plus(o, "+" + p); blase(o, gold ? `Goldstern: ${o.n}!` : G.paar.has(o.id) ? `${o.n}, Hauptort von ${KT[o.k].n}` : `${ART[o.t]} ${o.n}`, "gut");
  muriMacht("winkt", 900); if (G.serie >= 3 && G.serie % 3 === 0) meldung(`${G.serie} Ziele hintereinander!`, "gut");
  if (gold) meldung(G.leben === 3 ? "Goldstern! Dreifache Punkte und ein Herz!" : "Goldstern! Dreifache Punkte!", "gold");
  hud(); const pass = $(".sr-pass"); pass?.classList.remove("hupf"); pass?.getBoundingClientRect(); pass?.classList.add("hupf");
  await wait(RUHIG ? 300 : 850); if (G !== g) return;
  $(".sr-ziel").innerHTML = ""; fliege(HEIM[0], HEIM[1], 700, false);
  naechstesZiel();
}
async function verfehlt(da, text, knapp){
  const g = G, o = BYID[G.ziel]; G.gesperrt = true; stopTimer();
  G.leben--; G.serie = 0; G.fehler++; G.falsch[o.id] = true; if (G.istGold) G.goldGehabt[o.id] = true;
  ton("falsch"); muriMacht("wackelt"); hud();
  $$(".sr-herz i")[G.leben]?.classList.add("bricht");
  if (da) blase(da, text, "falsch");
  meldung(knapp ? "Knapp daneben!" : text === "Zu langsam!" ? text : "Falsches Ziel!", "falsch");
  await wait(da ? 1100 : 500); if (G !== g) return;
  /* Das richtige Ziel blinkt kurz auf, Muri fliegt hin, und es kommt später nochmals */
  zustand(o.id, "tipp"); blase(o, `Hier ist ${o.n}`, "falsch");
  await fliege(o.lx, o.ly + 2, 600, false); if (G !== g) return;
  await wait(RUHIG ? 600 : 1100); if (G !== g) return;
  zustand(o.id, "tipp", false); $(".sr-ziel").innerHTML = "";
  if (G.leben <= 0){ ende(true); return; }
  fliege(HEIM[0], HEIM[1], 600, false);
  G.liste.splice(Math.min(G.liste.length, 4), 0, G.liste.shift());
  naechstesZiel();
}
function kartenKlick(e){
  if (panBewegt > 8 || !G) return; /* verschoben, nicht angetippt */
  if (G.typ === "flug"){ flugTipp(e); return; }
  const p = svgPunkt(e.clientX, e.clientY);
  if (G.typ === "ent"){
    const t = naechster(["h"], p.x, p.y) || naechster(["k"], p.x, p.y);
    if (!t) return; const o = t.o; ton("klick"); zustand(o.id, "gefunden");
    blase(o, o.t === "h" ? `Hauptort ${o.nr}: ${o.n} (${KT[o.k].n})` : `Kanton ${o.nr}: ${o.n}, Hauptort ${HO[o.id].n}`); fliege(o.lx, o.ly + 2, 500); return; }
  if (G.typ === "puzzle"){
    const k = K.kantone.find(o => drin(o, p.x, p.y)); if (!k) return;
    const jetzt = Date.now(), doppelt = letzterTipp.id === k.id && jetzt - letzterTipp.t < 450; letzterTipp = { id: k.id, t: jetzt };
    if (doppelt && G.fertig.has(k.id)){ loesen(k.id); letzterTipp = {}; return; }
    if (G.wahl && !G.fertig.has(k.id)) ablegen(G.wahl, k.id); return; }
}

/* ---------- Nummern-Profi: Namen eintippen ---------- */
function naechsteNummer(){
  if (!G) return;
  if (!G.liste.length){ ende(); return; }
  G.ziel = G.liste[0]; G.versuche = 0; G.gesperrt = false;
  const o = BYID[G.ziel];
  hud(); zustand(o.id, "zeigt"); nummer(o);
  $(".sr-bar").innerHTML = `<form class="sr-nf" autocomplete="off"><label for="srIn">Wie heisst ${o.t === "k" ? "der Kanton" : o.t === "h" ? "der Hauptort" : o.t === "f" ? "der Fluss" : o.t === "s" ? "der See" : "der Berg"} <b class="sr-zahl">${o.nr}</b>?</label>
    <span class="sr-nz"><input id="srIn" class="sr-in" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="30" placeholder="Name"><button class="sr-go" type="submit">Prüfen</button></span></form>`;
  muriMacht("winkt", 900); /* Muri bleibt in seiner Ecke, damit er die Nummer nicht verdeckt */
  setTimeout(() => { const i = $(".sr-in"); if (i && matchMedia("(pointer:fine)").matches) i.focus(); }, 50);
}
async function namePruefen(){
  if (!G || G.gesperrt) return;
  const i = $(".sr-in"), v = i?.value || ""; if (!v.trim()){ i?.focus(); return; }
  const o = BYID[G.ziel], ok = namen(o).some(n => norm(v) === norm(n));
  if (ok){
    G.gesperrt = true; const fehlerfrei = !G.versuche; G.serie = fehlerfrei ? G.serie + 1 : 0;
    let p = fehlerfrei ? 10 : 3; if (G.serie >= 3) p += 5; G.pkt += p;
    G.fertig.add(o.id); G.liste.shift(); zustand(o.id, "zeigt", false); aufdecken(o.id);
    ton("ok"); blase(o, o.n, "gut"); funken(o); plus(o, "+" + p); muriMacht("winkt", 900); hud();
    i.classList.add("gut"); const g = G; await wait(900); if (G === g){ nummer(null); naechsteNummer(); } return;
  }
  G.versuche++; G.fehler++; G.serie = 0; ton("falsch"); muriMacht("wackelt"); hud();
  i.classList.remove("falsch"); i.offsetWidth; i.classList.add("falsch");
  if (G.versuche === 1){ meldung(namen(o).some(n => nahe(norm(v), norm(n))) ? "Fast! Schau genau, wie man es schreibt." : "Nicht ganz. Versuch es nochmals!", "falsch"); i.select(); return; }
  const g = G; G.gesperrt = true; G.falsch[o.id] = true; blase(o, o.n, "falsch"); meldung(`Das ist ${o.n}. Das kommt nochmals.`, "falsch");
  await wait(2200); if (G !== g) return; G.liste.push(G.liste.shift()); zustand(o.id, "zeigt", false); naechsteNummer();
}
function nahe(a, b){ /* höchstens ein Buchstabe anders */
  if (Math.abs(a.length - b.length) > 1) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length] <= 1;
}

/* ---------- Puzzle (Kantone ohne Grenzen) ---------- */
function puzzleStart(){
  ziehAufraeumen();
  ov.classList.add("puzzle"); ebenen("k", true);
  G.teile = shuffle(K.kantone.map(o => o.id)); G.n = G.teile.length;
  K.kantone.forEach(o => zustand(o.id, "leer"));
  $(".sr-bar").innerHTML = `<p class="sr-frage">Zieh einen Kanton auf die Karte oder tippe Teil und Platz an. Falsch gesetzt? Doppelt tippen nimmt ihn wieder heraus.</p>`;
  ablage(); hud();
  timer = setInterval(() => { if (G?.typ === "puzzle" && !G.ende) hud(); }, 1000);
}
function box(o){ if (o.box) return o.box; const xs = ptsOf(o).flat(); const x0 = Math.min(...xs.map(p => p[0])), x1 = Math.max(...xs.map(p => p[0])), y0 = Math.min(...xs.map(p => p[1])), y1 = Math.max(...xs.map(p => p[1])); return (o.box = [x0, y0, x1 - x0, y1 - y0]); }
function teilSVG(o){ const [x0, y0, w, h] = box(o), m = 3; return `<svg viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true">${gO(o)}</svg>`; }
let letzterTipp = {};
function loesen(id){
  if (!G || G.typ !== "puzzle" || !G.fertig.has(id)) return;
  G.fertig.delete(id); const e = ortEl(id); e.classList.remove("gefunden", "rastet"); e.classList.add("leer");
  ton("klick"); meldung(`${BYID[id].n} ist wieder in der Ablage.`); ablage(); hud();
}
function ablage(){
  const a = $(".sr-ablage"); a.hidden = false;
  a.innerHTML = G.teile.filter(id => !G.fertig.has(id)).map(id => { const o = BYID[id];
    return `<button class="sr-teil${G.wahl === id ? " gewaehlt" : ""}" data-teil="${id}" aria-pressed="${G.wahl === id}" aria-label="${esc(o.n)}">${teilSVG(o)}<b>${esc(o.n)}</b></button>`; }).join("");
  a.querySelectorAll(".sr-teil").forEach(b => b.addEventListener("pointerdown", ziehStart));
}
function teilWaehlen(id){
  if (!G || G.typ !== "puzzle" || zieh?.bewegt) return;
  G.wahl = G.wahl === id ? null : id; ton("klick");
  $$(".sr-teil").forEach(b => { const an = b.dataset.teil === G.wahl; b.classList.toggle("gewaehlt", an); b.setAttribute("aria-pressed", an); });
  if (G.wahl) meldung(`Tippe auf der Karte, wo ${BYID[id].n} liegt.`);
}
let zieh = null;
function ziehAufraeumen(){
  $$(".sr-ziehen").forEach(el => el.remove()); $$(".sr-teil.weg").forEach(b => b.classList.remove("weg"));
  if (zieh){ ziehWeg(); zieh = null; }
}
function ziehStart(e){
  if (!G || G.typ !== "puzzle" || e.button > 0) return;
  if (zieh && zieh.pid !== e.pointerId && zieh.bewegt) return;
  ziehAufraeumen();
  const id = e.currentTarget.dataset.teil, o = BYID[id], ctm = $(".sr-map").getScreenCTM(); if (!ctm) return;
  zieh = { id, o, sx: e.clientX, sy: e.clientY, bewegt: false, el: null, ctm, quelle: e.currentTarget, pid: e.pointerId };
  addEventListener("pointermove", ziehMove, { passive: false }); addEventListener("pointerup", ziehEnde); addEventListener("pointercancel", ziehEnde);
}
function ziehMove(e){
  if (!zieh || e.pointerId !== zieh.pid) return;
  const dx = e.clientX - zieh.sx, dy = e.clientY - zieh.sy;
  if (!zieh.bewegt){
    if (Math.hypot(dx, dy) < 8) return;
    const a = $(".sr-ablage"), quer = a.scrollWidth > a.clientWidth + 4, hoch = a.scrollHeight > a.clientHeight + 4;
    if (quer && Math.abs(dx) > Math.abs(dy) * 1.2){ ziehWeg(); return; }
    if (!quer && hoch && Math.abs(dy) > Math.abs(dx) * 1.2 && e.pointerType !== "mouse"){ ziehWeg(); return; }
    zieh.bewegt = true;
    const o = zieh.o, s = zieh.ctm.a, [x0, y0, w, h] = box(o), m = 3;
    const el = document.createElement("div"); el.className = "sr-ziehen";
    el.innerHTML = `<svg viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" width="${(w + 2 * m) * s}" height="${(h + 2 * m) * s}">${gO(o)}</svg>`;
    zieh.ax = (o.lx - x0 + m) * s; zieh.ay = (o.ly - y0 + m) * s;
    ov.append(el); zieh.el = el; zieh.quelle.classList.add("weg"); ton("klick");
  }
  e.preventDefault();
  const auf = matchMedia("(pointer:coarse)").matches ? 46 : 0;
  zieh.el.style.transform = `translate(${e.clientX - zieh.ax}px, ${e.clientY - zieh.ay - auf}px)`;
  zieh.px = e.clientX; zieh.py = e.clientY - auf;
}
function ziehWeg(){ removeEventListener("pointermove", ziehMove); removeEventListener("pointerup", ziehEnde); removeEventListener("pointercancel", ziehEnde); }
function ziehEnde(e){
  if (zieh && e.pointerId !== zieh.pid) return;
  ziehWeg(); const z = zieh; if (!z) return;
  setTimeout(() => { zieh = null; }, 0);
  if (!z.bewegt) return;
  z.el.remove(); z.quelle.classList.remove("weg");
  if (e.type === "pointercancel") return;
  const r = $(".sr-kartebox").getBoundingClientRect();
  if (z.px < r.left || z.px > r.right || z.py < r.top || z.py > r.bottom) return;
  const p = svgPunkt(z.px, z.py), o = z.o, nah = Math.hypot(p.x - o.lx, p.y - o.ly) < 18;
  const unter = K.kantone.find(k => drin(k, p.x, p.y));
  ablegen(z.id, nah ? z.id : unter ? unter.id : null);
}
async function ablegen(id, zielId){
  if (!G || G.typ !== "puzzle") return;
  const o = BYID[id];
  if (zielId === id){
    G.fertig.add(id); G.wahl = null; G.serie++;
    zustand(id, "leer", false); aufdecken(id); zustand(id, "rastet"); setTimeout(() => zustand(id, "rastet", false), 700);
    ton("ok"); funken(o, 10); blase(o, o.n, "gut"); ablage(); hud();
    fliege(o.lx, o.ly + 2, 600).then(() => muriMacht("winkt", 900));
    if (G.fertig.size === G.n){ const g = G; G.ende = true; await wait(900); if (G === g) ende(); }
    return;
  }
  G.fehler++; G.serie = 0; G.falsch[id] = (G.falsch[id] || 0) + 1; ton("falsch"); muriMacht("wackelt");
  meldung(zielId && !G.fertig.has(zielId) ? `Dort liegt nicht ${o.n}.` : `Da passt ${o.n} nicht hin.`, "falsch");
  if (G.falsch[id] >= 2){ zustand(id, "tipp"); setTimeout(() => zustand(id, "tipp", false), 2600); } /* Hilfe nach zwei Fehlern */
  hud();
}

/* ---------- Ende ---------- */
async function ende(verloren){
  stopTimer(); if (!G) return;
  const g = G, id = g.id, puzzle = g.typ === "puzzle", flug = g.typ === "flug";
  const st = verloren ? 0 : flug ? Math.max(1, g.leben) : sterneVon(g.fehler);
  const sek = Math.max(1, Math.round((Date.now() - g.start) / 1000));
  let neu = false;
  if (puzzle){ if (!P.best[id] || sek < P.best[id]){ P.best[id] = sek; neu = true; } }
  else if (!P.best[id] || g.pkt > P.best[id]){ P.best[id] = g.pkt; neu = true; }
  P.sterne[id] = Math.max(P.sterne[id] || 0, st); save();
  if (!puzzle || !verloren) alleMelden(id, puzzle ? sek : g.pkt);
  ton(verloren ? "falsch" : "sieg"); hud(); nummer(null);
  /* Siegesrunde: alle Kantone leuchten von West nach Ost auf */
  if (!RUHIG && !verloren){ [...K.kantone].sort((a, b) => a.lx - b.lx).forEach((o, i) => setTimeout(() => { if (G === g){ zustand(o.id, "welle"); setTimeout(() => G === g && zustand(o.id, "welle", false), 600); } }, i * 50)); }
  await fliege(560, 440, 700, false); if (G !== g) return; muriMacht(verloren ? "wackelt" : "jubelt", 2400);
  $(".sr-bar").innerHTML = "";
  const m = $(".sr-menu"); m.hidden = false;
  m.innerHTML = `<div class="sr-mk sr-ende">
    <div class="sr-gross-st">${[1, 2, 3].map(i => `<i class="${i <= st ? "an" : ""}" style="--d:${i * .25}s">${STERN}</i>`).join("")}</div>
    <h2>${verloren ? "Oh nein, der Ballon muss landen!" : flug ? (st === 3 ? "Reise geschafft, ohne ein Herz zu verlieren!" : "Reise geschafft!") : st === 3 ? "Perfekt! Ohne einen Fehler!" : st === 2 ? "Super gemacht!" : "Geschafft!"}</h2>
    <p class="sr-erg">${puzzle ? `Zeit: <b>${zeitText(sek)}</b> · ${g.fehler === 0 ? "keine Fehler" : g.fehler === 1 ? "1 Fehler" : `${g.fehler} Fehler`}` : flug ? `<b>${g.pkt}</b> Punkte · ${g.fertig.size} von ${g.n} Stempeln${g.gold ? ` · ${g.gold} Goldstern${g.gold > 1 ? "e" : ""}` : ""}` : `<b>${g.pkt}</b> Punkte · ${g.fehler === 0 ? "keine Fehler" : g.fehler === 1 ? "1 Fehler" : `${g.fehler} Fehler`}`}</p>
    ${neu ? `<p class="sr-neu">Neuer Rekord!</p>` : `<p class="sr-alt">${puzzle ? `Deine Bestzeit: ${zeitText(P.best[id])}` : `Dein Rekord: ${P.best[id]} Punkte`}</p>`}
    ${alleText(id) ? `<p class="sr-alle2">${esc(alleText(id))}</p>` : ""}
    ${Object.keys(g.falsch).length ? `<p class="sr-ueben">Übe nochmals: ${Object.keys(g.falsch).map(x => `<b>${esc(BYID[x].n)}</b>`).join(", ")}</p>` : ""}
    <div class="sr-knoepfe"><button class="sr-go" data-nochmal>${verloren ? "Nochmals versuchen" : "Nochmals spielen"}</button><button class="sr-go2" data-menu>Anderes Spiel</button></div>
  </div>`;
}

addEventListener("keydown", e => { if (!ov || e.key !== "Escape" || window.Mitnehmen?.offen()) return; e.preventDefault(); close(); }, true);
const stand = () => { P = Object.assign(P, LS.get(KEY, {}) || {}); return { sterne: Object.keys(SPIELE).reduce((a, id) => a + (P.sterne?.[id] || 0), 0), von: Object.keys(SPIELE).length * 3 }; };
window.SchweizReise = { open, close, offen: () => !!ov, stand, bild, zeit, test: v => { TEST = !!v; } };
})();
