/* Schülerbereich (Pipo 1.12.): eine einfache Seite für Schülerinnen und Schüler mit den veröffentlichten
   Übungsprüfungen und Karteikarten. Ohne Anmeldung, ohne Bearbeiten. Der Fortschritt bleibt auf dem Gerät
   (dieselben Speicher wie im Klassenzimmer: tafel.pruefStand, tafel.karten).
   Durchführen und Üben laufen mit denselben Dateien wie im Klassenzimmer (pruefungen.js, karten-ueben.js). */
"use strict";
(() => {
const KU = window.KartenUeben, D = KU.D, E = D.esc;
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  pruef: ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 10 1.5 1.5L14 8"/><path d="M9 16h6"/>'),
  karten: ic('<rect x="2" y="7" width="15" height="13" rx="2"/><path d="M6 7V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M6 12h7"/><path d="M6 15.5h4"/>'),
  play: ic('<path d="M7 4v16l13-8z"/>'),
  spiel: ic('<rect x="2" y="7" width="20" height="12" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="12" r="1"/><circle cx="18" cy="14.5" r="1"/>'),
  star: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>')
};
/* Gleiche Fachfarben wie in den Übungsprüfungen */
const FAECHER = [["Ferientraining Mathe", "#d9822b"], ["Ferientraining Deutsch", "#c62837"], /* Pipo 18.12.: Textverständnis in Rot */
  ["Mathematik", "#2f6fb0"], ["Deutsch", "#c8452c"], ["Französisch", "#2f7d6d"], ["Englisch", "#7b5ea7"], ["NMG", "#5f8a3a"],
  ["Musik", "#b5527a"], ["Bildnerisches Gestalten", "#c27c1e"], ["Medien und Informatik", "#3d7f95"], ["Sport", "#8a6a3a"]];
const NOF = "Weitere";
const fachOf = x => String(x.fach || "").trim() || NOF;
const colOf = f => (FAECHER.find(x => x[0] === f) || [0, "#8a7a68"])[1];
const fachOrder = f => { const i = FAECHER.findIndex(x => x[0] === f); return i < 0 ? (f === NOF ? 999 : 100) : i; };
const byFach = (x, y) => fachOrder(x) - fachOrder(y) || x.localeCompare(y, "de");
const stufeOf = x => String(x.stufe || "").trim();
const nA = n => `${n} ${n === 1 ? "Aufgabe" : "Aufgaben"}`;

/* ---------- Daten: nur Veröffentlichtes ---------- */
const PA = window.PruefAufgaben, T = PA.TYPEN;
/* test: true = Pipo testet zuerst; nur über den direkten Link #test-<id> sichtbar (dann auch in der Liste, zum nochmals Starten) */
const testIds = new Set();
/* #test-<id> zeigt auch alle Stufen einer Reihe: #test-pub-franz-disdonc6-u2 → …-u2-1 bis …-u2-4 */
const inTest = id => [...testIds].some(t => id === t || id.startsWith(t + "-"));
const exams = () => (Array.isArray(window.PRUEFUNGEN_OEFFENTLICH) ? window.PRUEFUNGEN_OEFFENTLICH : [])
  .filter(p => p && Array.isArray(p.tasks) && !p.offline && (!p.test || inTest(p.id)) && p.tasks.some(a => T[a.typ] && !T[a.typ].ok?.(a)));
const decks = () => D.all().filter(d => d.pub && D.usable(d).length);
/* «Neu» = weiter hinten in der veröffentlichten Liste (es gibt bewusst keine Zeitstempel) */
const ageOf = x => { const L = (tab === "karten" ? window.KARTEN_OEFFENTLICH : window.PRUEFUNGEN_OEFFENTLICH) || []; return L.findIndex(y => y.id === x.id); };
/* Pipo 1.12.: einfache zuerst (★ vor ★★ vor ★★★), ohne Sterne danach; sonst die neusten zuerst */
const vonOf = x => Math.min(5, Math.max(3, Math.round(+x.sterneVon || 3))); /* sterneVon: 4 = vier Stufen */
const starsOf = x => { const n = Math.round(+x.sterne || 0); return n >= 1 && n <= vonOf(x) ? n : 9; };
/* Pipo 4.12.: Prüfungen mit «Teil 1/2» im Namen: zuerst alle von Teil 1, dann Teil 2 */
const teilOf = p => +((/\bTeil\s*(\d+)/i.exec(p.name || "") || [])[1] || 0);
const newestFirst = (a, b) => teilOf(a) - teilOf(b) || starsOf(a) - starsOf(b) || ageOf(b) - ageOf(a);
/* Pipo 1.12.: pro Fach nur die 3 neusten zeigen, den Rest aufklappen oder suchen */
const MAX = 3;
const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'");
const hay = x => norm([x.name, x.thema, x.fach, x.stufe].join(" "));
let q = "", open = new Set(), alt = new Set(); /* alt: Fächer mit aufgeklapptem Reiter «Vergangene» */
const pstand = () => LS.get("tafel.pruefStand", {}) || {};

let tab = LS.get("schueler.tab", "pruefungen"), stufe = LS.get("schueler.stufe", "");
let testStart = "";
/* Reiter «Spiele» (Biber-Sprung): vorerst aus (SPIELE_FREI); Pipo wollte das Spiel als Karte unter dem Adventskalender. */
const SPIELE_FREI = false;
/* Pipo 7.12.: Biber-Sprung als Karte unter dem Adventskalender, zur Vorbereitung auf die Rechtschreibprüfung
   am Freitag (Pipo 7.12. 18.20, vorher Donnerstag). Verschwindet am Fr 11.12.2026 um 18.00 Uhr (Pipo 7.12., Uhr des Geräts); mit #test-biber bleibt sie für Pipo sichtbar. */
const BIBER_BIS = new Date(2100, 0, 1); /* Pipo 10.12.: «morgen nicht ausschalten, soll online bleiben» (vorher 11.12.2026 18.00) */
const BIBER_FREI = true; /* Pipo 7.12. 18.17: «Live stellen» → für alle Kinder sichtbar bis BIBER_BIS */
const biberBox = document.getElementById("sbiber");
function renderBiber(){
  const B = window.BiberSprung, da = !!B && ((BIBER_FREI && new Date() < BIBER_BIS) || testIds.has("biber"));
  if (!da){ biberBox.hidden = true; biberBox.innerHTML = ""; if (B?.offen() && !testIds.has("biber")) B.close(); return; }
  if (B.ende) B.ende(null); /* letzter Tag: Spielzeiten nur bis BIBER_BIS */
  const v = B.stand(), z = B.zeit();
  biberBox.hidden = false;
  biberBox.innerHTML = `<button class="s-biberk" data-spiel="biber" aria-label="Biber-Sprung spielen">
    <span class="s-bk-bild" aria-hidden="true">${B.bild()}</span>
    <span class="s-bk-text"><b>Biber-Sprung</b><span>Übe für die Rechtschreibprüfung am Freitag: Hilf dem Biber über drei Bäche!</span>
      <small>${z.offen ? (v.rekord || v.alle ? `${v.sterne ? `Deine Sterne: ${v.sterne} · ` : ""}Dein Rekord: ${v.rekord} · Bester von allen: ${v.alle} Punkte` : "k/ck, tz/z, ie/i, s/ss und doppelte Mitlaute") : `Der Biber schläft gerade${z.naechst ? `, wieder ab ${E(z.naechst)} Uhr` : ""}.`}</small></span>
    <span class="s-bk-go">${z.offen ? "Spielen" : "Anschauen"}</span></button>`;
}
biberBox.addEventListener("click", e => { if (e.target.closest("[data-spiel]")){ back = null; window.BiberSprung.open(); } });
setInterval(() => { if (!document.hidden) renderBiber(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) renderBiber(); });
/* Pipo 8.12.: NMG-Spiel «Gemeinde-Jagd» (Appenzeller Gemeinden, Jagd + Puzzle) als Karte unter dem Biber-Sprung.
   Erst sichtbar, wenn Pipo es freigibt (GEMEINDEN_FREI); bis dahin nur mit #test-gemeinden. */
const GEMEINDEN_FREI = false; /* Pipo 17.12. 14.56: «im Moment offline, nichts löschen» (vorher true seit 8.12.) */ /* Pipo 8.12. 16.23: «live stellen» → für alle Kinder sichtbar */
const gemBox = document.getElementById("sgemeinden");
/* Pipo 18.12.: «auch vergangene Spiele auflisten, aber bei diesen kann man nichts mehr verdienen».
   Ein Spiel, das nicht mehr frei ist (…_FREI = false), steht unten im Reiter «Vergangene Spiele»: spielbar zum Üben,
   aber ohne Sterne und ohne Rangliste (vergangen(true) im Spiel). */
const vergSp = document.getElementById("svergsp"), vergKnopf = document.getElementById("svergknopf"), vergInhalt = document.getElementById("svergbox"), vergListe = document.getElementById("svergliste");
let vergAuf = LS.get("schueler.vergSpieleAuf", false);
const VERG_KLEIN = "Vergangenes Spiel: nur noch zum Üben, hier gibt es keine Sterne mehr.";
function spielPlatz(box, verg){
  if (!box || !vergListe) return;
  if (verg){ if (box.parentNode !== vergListe) vergListe.append(box); }
  else if (box.parentNode === vergListe) spielInhalt.insertBefore(box, vergSp);
}
function renderVergangene(){
  if (!vergSp) return;
  const n = [...vergListe.children].filter(b => !b.hidden).length;
  vergSp.hidden = !n; vergInhalt.hidden = !vergAuf;
  vergKnopf.setAttribute("aria-expanded", vergAuf);
  vergKnopf.querySelector("small").textContent = n;
}
vergKnopf?.addEventListener("click", () => { vergAuf = !vergAuf; LS.set("schueler.vergSpieleAuf", vergAuf); renderVergangene(); });
function renderGemeinden(){
  const J = window.GemeindeJagd, test = testIds.has("gemeinden"), verg = !(GEMEINDEN_FREI || test), da = !!J;
  if (!gemBox) return;
  if (!da){ gemBox.hidden = true; gemBox.innerHTML = ""; return; }
  J.test(test); J.vergangen?.(verg); spielPlatz(gemBox, verg);
  const v = J.stand(), z = J.zeit(), offen = z.offen || test;
  gemBox.hidden = false;
  gemBox.innerHTML = `<button class="s-biberk s-gemk${verg ? " s-vergk" : ""}" data-spiel="gemeinden" aria-label="Gemeinde-Jagd ${verg ? "üben (vergangenes Spiel)" : "spielen"}">
    <span class="s-bk-bild" aria-hidden="true">${J.bild()}</span>
    <span class="s-bk-text"><b>Gemeinde-Jagd</b><span>NMG: Die Geissen sind ausgebüxt! Hilf Bläss, sie in den Appenzeller Gemeinden zu fangen.</span>
      <small>${verg ? VERG_KLEIN : offen ? (v.sterne ? `Deine Sterne: ${v.sterne} von ${v.von}` : "Geissen-Jagd und Puzzle mit allen 20 Gemeinden und 5 Bezirken") : `Bläss schläft gerade${z.naechst ? `, wieder ab ${E(z.naechst)} Uhr` : ""}.`}</small></span>
    <span class="s-bk-go">${!offen ? "Anschauen" : verg ? "Üben" : "Spielen"}</span></button>`;
}
gemBox?.addEventListener("click", e => { if (e.target.closest("[data-spiel]")){ back = null; window.GemeindeJagd.open(); } });
setInterval(() => { if (!document.hidden){ renderGemeinden(); renderSpielKnopf(); } }, 60000);
/* Pipo 10.12.: NMG-Spiel «Alpstein-Blick» (Blick zum Säntis, Steinbock Sepp) als Karte unter der Gemeinde-Jagd.
   Pipo will es zuerst sehen: erst sichtbar mit ALPSTEIN_FREI; bis dahin nur mit #test-alpstein. */
const ALPSTEIN_FREI = false; /* Pipo 17.12. 14.56: «im Moment offline, nichts löschen» (vorher true seit 10.12.) */ /* Pipo 10.12. 9.46: «gut hochladen» → für alle Kinder sichtbar */
const alpBox = document.getElementById("salpstein");
function renderAlpstein(){
  const A = window.AlpsteinBlick, test = testIds.has("alpstein"), verg = !(ALPSTEIN_FREI || test), da = !!A;
  if (!alpBox) return;
  if (!da){ alpBox.hidden = true; alpBox.innerHTML = ""; return; }
  A.test(test); A.vergangen?.(verg); spielPlatz(alpBox, verg);
  const v = A.stand(), z = A.zeit(), offen = z.offen || test;
  alpBox.hidden = false;
  alpBox.innerHTML = `<button class="s-biberk s-alpk${verg ? " s-vergk" : ""}" data-spiel="alpstein" aria-label="Alpstein-Blick ${verg ? "üben (vergangenes Spiel)" : "spielen"}">
    <span class="s-bk-bild" aria-hidden="true">${A.bild()}</span>
    <span class="s-bk-text"><b>Alpstein-Blick</b><span>NMG: Steinbock Sepp zeigt dir den Alpstein. Finde Säntis, Seealpsee und Co. mit dem Fernrohr!</span>
      <small>${verg ? VERG_KLEIN : offen ? (v.sterne ? `Deine Sterne: ${v.sterne} von ${v.von}` : "Fernrohr-Suche, Wegweiser und Nummern-Profi mit allen 14 Orten") : `Sepp schläft gerade${z.naechst ? `, wieder ab ${E(z.naechst)} Uhr` : ""}.`}</small></span>
    <span class="s-bk-go">${!offen ? "Anschauen" : verg ? "Üben" : "Spielen"}</span></button>`;
}
alpBox?.addEventListener("click", e => { if (e.target.closest("[data-spiel]")){ back = null; window.AlpsteinBlick.open(); } });
setInterval(() => { if (!document.hidden) renderAlpstein(); }, 60000);
/* Pipo 17.12.: Mathe-Spiel «Kopfrechnen-Rennen» (Solo gegen Tiere + online gegen die Klasse, Merch und Welten) als Karte
   unter dem Alpstein-Blick. Pipo will es zuerst sehen: erst sichtbar mit RENNEN_FREI; bis dahin nur mit #test-rennen. */
const RENNEN_FREI = true; /* Pipo 17.12. 15.35: «dann live stellen» → für alle Kinder sichtbar */
const rennBox = document.getElementById("srennen");
function renderRennen(){
  const R = window.KopfRennen, da = !!R && !!window.KopfAufgaben && (RENNEN_FREI || testIds.has("rennen"));
  if (!rennBox) return;
  if (!da){ rennBox.hidden = true; rennBox.innerHTML = ""; return; }
  const v = R.stand();
  rennBox.hidden = false;
  rennBox.innerHTML = `<button class="s-biberk s-rennk" data-spiel="rennen" aria-label="Kopfrechnen-Rennen spielen">
    <span class="s-bk-bild" aria-hidden="true">${R.bild()}</span>
    <span class="s-bk-text"><b>Kopfrechnen-Rennen</b><span>Mathe: Rechne schnell im Kopf und fahr den Tieren davon, allein oder online gegen deine Klasse.</span>
      <small>${v.sterne ? `Deine Rennsterne: ${v.sterne} · ` : ""}Taler: ${v.taler}</small></span>
    <span class="s-bk-go">Spielen</span></button>`;
}
function rennenOeffnen(){
  back = null;
  window.KopfRennen.open({ vorher: (o, weiter) => { if (!window.SpielPasswort?.gesperrt()){ weiter(); return; } SpielPasswort.fragen(o, weiter, window.KopfRennen.bild()); } });
}
rennBox?.addEventListener("click", e => { if (e.target.closest("[data-spiel]")) rennenOeffnen(); });
document.addEventListener("rennen-zu", () => { render(); sterneZeigen(); });
/* Pipo 8.12.: Spiele nicht gross oben, sondern hinter einem Knopf «Spiele 5. Klasse» (aufklappbar).
   Bei «Meine Klasse: 6. Klasse» ist der Knopf weg (beide Spiele sind Stoff der 5. Klasse). Offen/zu merkt sich das Gerät. */
const spielBox = document.getElementById("sspiele"), spielKnopf = document.getElementById("sspieleknopf"), spielInhalt = document.getElementById("sspielebox");
let spieleAuf = LS.get("schueler.spieleAuf", false);
function renderSpielKnopf(){
  if (!spielBox) return;
  const jetzt = [biberBox, gemBox, alpBox, rennBox].filter(b => b && !b.hidden && b.parentNode !== vergListe), n = jetzt.length;
  renderVergangene();
  spielBox.hidden = (!n && (!vergSp || vergSp.hidden)) || stufe === "6. Klasse";
  spielInhalt.hidden = !spieleAuf;
  spielKnopf.setAttribute("aria-expanded", spieleAuf);
  spielKnopf.innerHTML = `<span class="s-sk-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg></span><span class="s-sk-text"><b>Spiele 5. Klasse</b><small>${n ? `${n === 1 ? "1 Spiel" : `${n} Spiele`}: ${jetzt.map(x => ({ sbiber: "Biber-Sprung", sgemeinden: "Gemeinde-Jagd", salpstein: "Alpstein-Blick", srennen: "Kopfrechnen-Rennen" })[x.id]).join(", ").replace(/, ([^,]*)$/, " und $1")}` : "Vergangene Spiele zum Üben"}</small></span><span class="s-sk-pfeil" aria-hidden="true"></span>`;
}
spielKnopf?.addEventListener("click", () => { spieleAuf = !spieleAuf; LS.set("schueler.spieleAuf", spieleAuf); renderSpielKnopf(); });
/* Pipo 11.12.: NMG-Spiel «Schweiz-Reise» (Kantone und Hauptorte) für die 6. Klasse, eigener Knopf «Spiele 6. Klasse».
   Pipo will es zuerst testen: erst sichtbar mit SCHWEIZ_FREI; bis dahin nur mit #test-schweiz. */
const SCHWEIZ_FREI = true; /* Pipo 11.12. 9.12: «live stellen» → für alle Kinder sichtbar */
const chBox = document.getElementById("sschweiz");
function renderSchweiz(){
  const S = window.SchweizReise, test = testIds.has("schweiz"), da = !!S && (SCHWEIZ_FREI || test);
  if (!chBox) return;
  if (!da){ chBox.hidden = true; chBox.innerHTML = ""; return; }
  S.test(test);
  const v = S.stand(), z = S.zeit(), offen = z.offen || test;
  chBox.hidden = false;
  chBox.innerHTML = `<button class="s-biberk s-chk" data-spiel="schweiz" aria-label="Schweiz-Reise spielen">
    <span class="s-bk-bild" aria-hidden="true">${S.bild()}</span>
    <span class="s-bk-text"><b>Schweiz-Reise</b><span>NMG: Murmeltier Muri fliegt im Ballon durch die Schweiz. Zeig ihm alle Kantone und Hauptorte!</span>
      <small>${offen ? (v.sterne ? `Deine Sterne: ${v.sterne} von ${v.von}` : "Ballonreise, Kantone-Puzzle und Nummern-Profi wie in der Prüfung") : `Muri hält gerade Winterschlaf${z.naechst ? `, wieder wach ab ${E(z.naechst)} Uhr` : ""}.`}</small></span>
    <span class="s-bk-go">${offen ? "Spielen" : "Anschauen"}</span></button>`;
}
chBox?.addEventListener("click", e => { if (e.target.closest("[data-spiel]")){ back = null; window.SchweizReise.open(); } });
setInterval(() => { if (!document.hidden){ renderSchweiz(); renderSpielKnopf6(); } }, 60000);
const spiel6Box = document.getElementById("sspiele6"), spiel6Knopf = document.getElementById("sspiele6knopf"), spiel6Inhalt = document.getElementById("sspiele6box");
let spiele6Auf = LS.get("schueler.spiele6Auf", false);
function renderSpielKnopf6(){
  if (!spiel6Box) return;
  const n = [chBox].filter(b => b && !b.hidden).length;
  spiel6Box.hidden = !n || stufe === "5. Klasse";
  spiel6Inhalt.hidden = !spiele6Auf;
  spiel6Knopf.setAttribute("aria-expanded", spiele6Auf);
  spiel6Knopf.innerHTML = spielKnopf.innerHTML.replace(/<span class="s-sk-text">[\s\S]*?<\/small><\/span>/, `<span class="s-sk-text"><b>Spiele 6. Klasse</b><small>1 Spiel: Schweiz-Reise</small></span>`);
}
spiel6Knopf?.addEventListener("click", () => { spiele6Auf = !spiele6Auf; LS.set("schueler.spiele6Auf", spiele6Auf); renderSpielKnopf6(); });
/* Pipo 17.12.: Schach für alle Klassen (online gegen andere Kinder, gegen den Bot, zu zweit). Code in ../schach/,
   hier als Fenster über der Seite (kein Link nach draussen). Gleiches Spielpasswort wie Biber-Sprung. */
const schachBox = document.getElementById("sschach");
function renderSchach(){
  if (!schachBox) return;
  return; /* Pipo 17.12.: keine grosse Karte, nur das kleine Icon oben neben «Schülerbereich» */
  schachBox.hidden = false;
  if (schachBox.firstChild) return;
  schachBox.innerHTML = `<button class="s-biberk s-schk" data-spiel="schach" aria-label="Schach spielen">
    <span class="s-bk-bild s-schach-bild" aria-hidden="true"><img src="../schach/figuren/celtic/wN.svg" alt=""><img src="../schach/figuren/celtic/bK.svg" alt=""></span>
    <span class="s-bk-text"><b>Schach</b><span>Spiel online gegen andere Kinder, gegen den Bot in vier Levels oder zu zweit an einem Gerät.</span>
      <small>Mit deinen Sternen aus den Übungen kaufst du neue Figuren und Bretter!</small></span>
    <span class="s-bk-go">Spielen</span></button>`;
}
function schachOeffnen(start){
  back = null;
  import("../schach/schach.js?v=12").then(m => m.oeffnenFenster({ start, vorher: (ov, weiter, abbruch) => {
    const Z = window.SpielPasswort?.ZUSATZ; /* Pipo 17.12.: Schach eigenes Passwort «Zusatz» */
    if (!Z || !SpielPasswort.gesperrt(Z)){ weiter(); return; }
    SpielPasswort.fragen(ov, weiter, `<img src="../schach/figuren/celtic/wN.svg" alt="" style="width:100%;height:100%">`, Z);
    const pw = ov.querySelector(".sp-pw"); pw?.querySelector("[data-sp-zu]")?.addEventListener("click", abbruch);
  } })).catch(e => console.warn(e));
}
schachBox?.addEventListener("click", e => { if (e.target.closest("[data-spiel]")) schachOeffnen(); });
/* Pipo 17.12.: Schach nur als kleines Icon oben neben «Schülerbereich». Pipo 17.12. 18.30: ohne Sternzahl am Icon */
const schachIc = document.getElementById("sschachic");
function sterneZeigen(){ schachIc?.querySelector("i")?.remove(); }
schachIc?.addEventListener("click", () => schachOeffnen());
/* Pipo 17.12.: Kartenspiel «Fünf Reiche» nur im Schülerbereich, Icon neben Schach, Passwort «Zusatz» wie Schach */
function kartenOeffnen(){
  back = null;
  import("../karten/fenster.js?v=29").then(m => m.oeffnenFenster({ vorher: (ov, weiter, abbruch) => {
    const Z = window.SpielPasswort?.ZUSATZ;
    if (!Z || !SpielPasswort.gesperrt(Z)){ weiter(); return; }
    SpielPasswort.fragen(ov, weiter, `<img src="../karten/logo.svg" alt="" style="width:100%;height:100%">`, Z);
    const pw = ov.querySelector(".sp-pw"); pw?.querySelector("[data-sp-zu]")?.addEventListener("click", abbruch);
  } })).catch(e => console.warn(e));
}
document.getElementById("skartenic")?.addEventListener("click", kartenOeffnen);
/* Pipo 18.12.: Klassenhof Sonnweid als Icon neben dem Kartenspiel, gleiches Passwort «Zusatz» wie Schach und Kartenspiel (einmal für alle drei) */
function hofOeffnen(){
  const H = window.KlassenHof; if (!H || H.offen()) return;
  back = null; H.open();
  const Z = window.SpielPasswort?.ZUSATZ, ov = document.querySelector(".kh");
  if (!Z || !SpielPasswort.gesperrt(Z) || !ov) return;
  SpielPasswort.fragen(ov, () => {}, H.bild(), Z);
  ov.querySelector(".sp-pw [data-sp-zu]")?.addEventListener("click", () => H.close());
}
document.getElementById("shofic")?.addEventListener("click", hofOeffnen);
document.addEventListener("karten-zu", sterneZeigen);
document.addEventListener("schach-zu", sterneZeigen);
sterneZeigen();
const spieleDa = () => !!window.BiberSprung && SPIELE_FREI; /* Pipo 7.12.: statt Reiter die Karte unter dem Adventskalender */
const fromHash = () => { const h = location.hash.slice(1); if (h === "karten" || h === "pruefungen" || h === "spiele") tab = h;
  const t = h.match(/^test-([a-z0-9-]+)$/); if (t){ testIds.add(t[1]); if (!["biber", "gemeinden", "alpstein", "schweiz", "rennen", "pause"].includes(t[1])){ tab = "pruefungen"; testStart = t[1]; } } };
fromHash();
const main = document.getElementById("smain");

function render(){
  renderBiber(); renderGemeinden(); renderAlpstein(); renderRennen(); renderSpielKnopf(); renderSchweiz(); renderSpielKnopf6(); renderSchach();
  if (tab === "spiele" && !spieleDa()) tab = "pruefungen";
  if (tab === "spiele"){ renderSpiele(); return; }
  const P = exams(), K = decks();
  const stufen = [...new Set([...P, ...K].map(stufeOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
  if (stufe && !stufen.includes(stufe)) stufe = "";
  const fit = x => !stufe || !stufeOf(x) || stufeOf(x) === stufe;
  const words = norm(q).split(/\s+/).filter(Boolean);
  /* Pipo 3.12.: Prüfungen im Test immer zuoberst, unabhängig von «Meine Klasse» und Suche */
  const tests = tab === "karten" ? [] : P.filter(p => p.test).sort(newestFirst);
  const all = (tab === "karten" ? K : P).filter(x => !x.test && fit(x));
  const list = all.filter(x => words.every(w => hay(x).includes(w))).sort(newestFirst);
  const faecher = [...new Set(list.map(fachOf))].sort(byFach);
  const nP = P.filter(fit).length, nK = K.filter(fit).length;
  main.innerHTML = `
    ${stufen.length ? `<div class="s-klasse" role="group" aria-label="Meine Klasse"><span>Meine Klasse</span>
      <button data-st="" aria-pressed="${!stufe}">Alle</button>${stufen.map(s => `<button data-st="${E(s)}" aria-pressed="${stufe === s}">${E(s)}</button>`).join("")}</div>` : ""}
    ${tabsHTML(nP, nK)}
    <div class="s-such"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="sq" value="${E(q)}" placeholder="${tab === "karten" ? "Stapel suchen, z. B. Unité 2" : "Übungsprüfung suchen, z. B. Division"}" aria-label="Suchen" autocomplete="off" spellcheck="false">
      ${q ? `<button class="s-sx" data-sx aria-label="Suche löschen">×</button>` : ""}</div>
    <p class="s-hint">${tab === "karten" ? "Wähle einen Stapel und übe die Wörter. Je öfter du richtig liegst, desto voller wird der Balken."
      : "Wähle eine Übungsprüfung. Am Schluss siehst du deine Punkte und kannst die Fehler nochmals üben."}</p>
    ${[...new Set(tests.map(fachOf))].sort(byFach).map(f => `<section class="s-fach" style="--fc:${colOf(f)}"><h2><i></i>${E(f)}<small>Test, nur über deinen Testlink sichtbar</small></h2>
      <div class="s-grid">${tests.filter(x => fachOf(x) === f).map(examCard).join("")}</div></section>`).join("")}
    ${faecher.map(f => { const inF = list.filter(x => fachOf(x) === f), past = tab === "karten" ? [] : inF.filter(x => x.vergangen), xs = inF.filter(x => !past.includes(x));
      const auf = words.length || open.has(f), shown = auf ? xs : xs.slice(0, MAX), altAuf = !!words.length && past.length > 0 || alt.has(f);
      /* Pipo 4.12.: unten bei jedem Fach der Reiter «Vergangene» (Feld vergangen: true), aufklappbar, Prüfungen bleiben lösbar */
      const vergangene = tab === "karten" ? "" : `<div class="s-alt"><button class="s-altb" data-alt="${E(f)}" aria-expanded="${altAuf}"><span>Vergangene</span><small>${past.length}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        ${altAuf ? (past.length ? `<div class="s-grid">${past.map(examCard).join("")}</div>` : `<p class="s-altleer">Hier gibt es noch keine vergangenen Übungsprüfungen.</p>`) : ""}</div>`;
      return `<section class="s-fach" style="--fc:${colOf(f)}"><h2><i></i>${E(f)}${xs.length > MAX && !words.length ? `<small>${auf ? `alle ${xs.length}` : `die ersten ${MAX} von ${xs.length}`}</small>` : ""}</h2>
      ${xs.length ? `<div class="s-grid">${shown.map(tab === "karten" ? deckCard : examCard).join("")}</div>` : ""}
      ${xs.length > MAX && !words.length ? `<button class="s-mehr" data-mehr="${E(f)}" aria-expanded="${auf}">${auf ? "Weniger anzeigen" : `Alle ${xs.length} anzeigen`}</button>` : ""}
      ${vergangene}</section>`; }).join("")}
    ${list.length || tests.length ? "" : `<div class="s-leer"><p>${words.length ? `Nichts gefunden für «${E(q)}».` : `${tab === "karten" ? "Hier gibt es noch keine Karteikarten" : "Hier gibt es noch keine Übungsprüfungen"}${stufe ? ` für die ${E(stufe)}` : ""}.`}</p></div>`}`;
}
function tabsHTML(nP, nK){
  const sp = spieleDa();
  return `<div class="s-tabs${sp ? " s-drei" : ""}" role="tablist" aria-label="Was möchtest du üben?">
      <button role="tab" data-tab="pruefungen" aria-selected="${tab === "pruefungen"}">${IC.pruef}<b><span class="s-lang">Übungsprüfungen</span><span class="s-kurz">Übungen</span></b>${nP == null ? "" : `<small>${nP}</small>`}</button>
      <button role="tab" data-tab="karten" aria-selected="${tab === "karten"}">${IC.karten}<b>Karteikarten</b>${nK == null ? "" : `<small>${nK}</small>`}</button>
      ${sp ? `<button role="tab" data-tab="spiele" aria-selected="${tab === "spiele"}">${IC.spiel}<b>Spiele</b></button>` : ""}
    </div>`;
}
/* Reiter «Spiele»: eine grosse Karte pro Spiel */
function renderSpiele(){
  const B = window.BiberSprung, v = B.stand(), z = B.zeit();
  main.innerHTML = `${tabsHTML(null, null)}
    <p class="s-hint">Spiel und übe dabei. Je mehr du richtig schreibst, desto grösser wird dein Biberbau.</p>
    <section class="s-fach" style="--fc:${colOf("Deutsch")}"><h2><i></i>Deutsch</h2>
    <div class="s-grid"><button class="s-card s-spiel" data-spiel="biber" aria-label="Biber-Sprung spielen">
      <span class="s-spielbild">${B.bild()}</span>
      <span class="s-top"><b>Biber-Sprung</b></span>
      <span class="s-thema">Rechtschreiben: Hilf dem Biber über drei Bäche. Stufe 1 bis 3.</span>
      ${z.offen ? "" : `<span class="s-schnitt">Der Biber schläft gerade${z.naechst ? `, wieder ab ${E(z.naechst)} Uhr` : ""}.</span>`}
      <span class="s-foot">${v.rekord ? `<span class="s-best" title="Dein Rekord">${IC.star}${v.rekord} Punkte</span>` : `<span class="s-neu">${v.aeste ? `${v.aeste} Äste` : "Noch nicht gespielt"}</span>`}
        <span class="s-go">${IC.play}${z.offen ? "Spielen" : "Anschauen"}</span></span></button></div></section>`;
}
const rotOf = p => p.fach === "Ferientraining Deutsch" ? ` style="color:${colOf(p.fach)}"` : ""; /* Pipo 18.12.: rot statt gelb */
const sterneHTML = p => { const v = vonOf(p), n = Math.max(0, Math.min(v, Math.round(+p.sterne || 0))); return n ? `<span class="s-sterne"${rotOf(p)} role="img" aria-label="Schwierigkeit ${n} von ${v}" title="Schwierigkeit ${n} von ${v}">${"★".repeat(n)}<i>${"★".repeat(v - n)}</i></span>` : ""; };
function examCard(p){
  const s = pstand()[p.id], best = s && s.b ? Math.round(s.b[0] / s.b[1] * 100) : null;
  const n = p.tasks.filter(a => T[a.typ] && !T[a.typ].ok?.(a)).length;
  return `<button class="s-card" data-ex="${E(p.id)}" aria-label="${E(p.name)} starten">
    <span class="s-top"><b>${E(p.name)}</b></span>
    ${p.thema ? `<span class="s-thema">${E(p.thema)}</span>` : ""}
    ${sterneHTML(p)}
    ${window.PruefSchnitt?.text(p.id) ? `<span class="s-schnitt">${window.PruefSchnitt.text(p.id)}</span>` : ""}
    <span class="s-meta">${nA(n)}${stufeOf(p) ? `<span class="s-stufe">${E(stufeOf(p))}</span>` : ""}${+p.lohn > 1 ? `<span class="s-stufe" style="background:${colOf(p.fach)};color:#fff">${+p.lohn === 2 ? "Doppelte" : "Dreifache"} Sterne</span>` : ""}${p.karte === true ? `<span class="s-stufe s-karte">Mit Karte</span>` : p.karte === false ? `<span class="s-stufe s-karte s-ohne">Ohne Karte</span>` : ""}</span>
    <span class="s-foot">${best != null ? `<span class="s-best" title="Dein bestes Ergebnis">${IC.star}${best} %</span>` : `<span class="s-neu">Noch nicht gemacht</span>`}
      <span class="s-go">${IC.play}${best != null ? "Nochmals" : "Los"}</span></span></button>`;
}
function deckCard(d){
  const cards = D.usable(d), st = D.stand(cards);
  return `<button class="s-card" data-dk="${E(d.id)}" aria-label="${E(d.name)} üben">
    <span class="s-top"><b>${E(d.name)}</b></span>
    <span class="s-meta">${KU.nK(cards.length)}${stufeOf(d) ? `<span class="s-stufe">${E(stufeOf(d))}</span>` : ""}</span>
    ${KU.standBar(st, false)}
    <span class="s-foot"><span class="s-pct">${st.pct ? `${st.pct} % gelernt` : "Noch nicht geübt"}</span>
      <span class="s-go">${IC.play}Üben</span></span></button>`;
}

main.addEventListener("click", e => {
  if (e.target.closest("[data-sx]")){ q = ""; render(); main.querySelector("#sq")?.focus(); return; }
  const ab = e.target.closest("[data-alt]"); if (ab){ const f = ab.dataset.alt; alt.has(f) ? alt.delete(f) : alt.add(f); render(); main.querySelector(`[data-alt="${CSS.escape(f)}"]`)?.focus({ preventScroll: true }); return; }
  const mb = e.target.closest("[data-mehr]"); if (mb){ const f = mb.dataset.mehr; open.has(f) ? open.delete(f) : open.add(f); render(); main.querySelector(`[data-mehr="${CSS.escape(f)}"]`)?.focus({ preventScroll: true }); return; }
  const st = e.target.closest("[data-st]"); if (st){ stufe = st.dataset.st; LS.set("schueler.stufe", stufe); render(); return; }
  const tb = e.target.closest("[data-tab]"); if (tb){ tab = tb.dataset.tab; LS.set("schueler.tab", tab); history.replaceState(history.state, "", "#" + tab); render(); return; }
  const sp = e.target.closest("[data-spiel]"); if (sp){ back = sp; window.BiberSprung.open(); return; }
  const ex = e.target.closest("[data-ex]"); if (ex){ const id = ex.dataset.ex; window.Pruefungen.start(id, null, !!pstand()[id]); return; }
  const dk = e.target.closest("[data-dk]"); if (dk){ openDeck(dk.dataset.dk); return; }
});
/* Suche: bei jeder Eingabe neu zeichnen, Cursor bleibt im Feld */
main.addEventListener("input", e => { if (e.target.id !== "sq") return; q = e.target.value; const pos = e.target.selectionStart; render();
  const i = main.querySelector("#sq"); i.focus(); try{ i.setSelectionRange(pos, pos); }catch(x){} });
/* Pfeiltasten zwischen den beiden Reitern */
main.addEventListener("keydown", e => {
  const tb = e.target.closest("[data-tab]"); if (!tb || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const T = spieleDa() ? ["pruefungen", "karten", "spiele"] : ["pruefungen", "karten"], i = T.indexOf(tab);
  tab = T[(i + (e.key === "ArrowRight" ? 1 : T.length - 1)) % T.length]; LS.set("schueler.tab", tab); history.replaceState(history.state, "", "#" + tab); render();
  main.querySelector(`[data-tab="${tab}"]`)?.focus();
});
addEventListener("hashchange", () => { fromHash(); render(); startTest(); });
/* Direkter Link zu einer Übungsprüfung im Test: gleich öffnen */
function startTest(){ const id = testStart; testStart = "";   if (!id || !exams().some(p => p.id === id)) return;
  window.Pruefungen.start(id, null, !!pstand()[id]); }

/* ---------- Karteikarten üben (Vollbild, wie im Klassenzimmer, aber ohne Bearbeiten) ---------- */
let ov = null, ovS = null, ovCtx = null, back = null;
function openDeck(id){
  closeDeck(true); back = document.activeElement;
  ovS = KU.newState(id);
  ov = document.createElement("div"); ov.className = "kov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Karteikarten üben");
  ov.innerHTML = `<div class="kp kfull"></div>`; document.body.append(ov); document.body.classList.add("kov-open");
  ovCtx = { onClose: () => closeDeck() };
  KU.render(ov.firstChild, ovS, ovCtx);
}
function closeDeck(quiet){ if (!ov) return; ovCtx?.cleanup?.(); ov.remove(); ov = null; ovS = null; ovCtx = null; document.body.classList.remove("kov-open"); if (!quiet){ render(); refocus(); } }
addEventListener("keydown", e => { if (!ov) return; if (e.key === "Escape"){ e.preventDefault(); closeDeck(); return; } KU.keys(ov.firstChild, e); }, true);

/* Nach einer Übungsprüfung die Karten neu zeichnen (bestes Ergebnis) */
document.addEventListener("pschnitt", () => { if (!ov && !document.body.classList.contains("pov-open")) render(); });
let wasOpen = false;
new MutationObserver(() => { const open = document.body.classList.contains("pov-open");
  if (open && !wasOpen) back = document.activeElement;
  if (wasOpen && !open){ render(); refocus(); } wasOpen = open; }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
document.addEventListener("biber-zu", () => { render(); refocus(); });
document.addEventListener("gemeinden-zu", () => render());
document.addEventListener("alpstein-zu", () => render());
document.addEventListener("schweiz-zu", () => render());
document.addEventListener("biber-rekord", () => renderBiber());
function refocus(){ const k = back?.dataset?.ex || back?.dataset?.dk || back?.dataset?.spiel; back = null; if (!k) return;
  main.querySelector(`[data-ex="${CSS.escape(k)}"],[data-dk="${CSS.escape(k)}"],[data-spiel="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); }

/* Pipo 1.12.: aus dem Schülerbereich kommt man nicht zurück auf die übrige Website (ausser über die Adresszeile).
   Die Zurück-Taste des Browsers bleibt hier stehen. */
const lock = () => { if (!history.state?.schueler) history.pushState({ schueler: 1 }, "", location.href); };
lock(); addEventListener("pointerdown", lock, { once: true }); addEventListener("keydown", lock, { once: true });
/* Pipo 2.12.: Die Zurück-Taste (Browser, Handy-Wischgeste) bleibt im Schülerbereich, führt aber innerhalb zurück:
   offenes Türchen -> Kalender -> Übersicht, Karteikarten-Übung -> Auswahl -> Übersicht, Übungsprüfung -> «Wirklich beenden?». */
function zurueck(){
  const q = sel => document.querySelector(sel);
  if (document.querySelector(".sch-ov")){ const pw = q(".sch-ov .sp-pw [data-sp-zu]"); if (pw){ pw.click(); return; } q(".sch-ov [data-ovzu]")?.click(); return; }
  if (window.KopfRennen?.offen()){ window.KopfRennen.zurueck(); return; }
  if (window.BiberSprung?.offen()){ q(".bb [data-zu]")?.click(); return; }
  if (window.AlpsteinBlick?.offen()){ const m = q(".ab [data-menu]"); if (m && !m.hidden) m.click(); else window.AlpsteinBlick.close(); return; }
  if (window.SchweizReise?.offen()){ const m = q(".sr [data-menu]"); if (m && !m.hidden) m.click(); else window.SchweizReise.close(); return; }
  if (window.GemeindeJagd?.offen()){ const m = q(".gj [data-menu]"); if (m && !m.hidden) m.click(); else window.GemeindeJagd.close(); return; }
  const b = q("[data-dzu]") || q("[data-zu]") || (ov && (ov.querySelector('[data-k="menu"]') || ov.querySelector('[data-k="close"]'))) || q('[data-p="quit"]');
  if (b){ b.click(); return; }
  if (ov) closeDeck();
}
addEventListener("popstate", () => {
  /* Ein Testlink im schon offenen Schülerbereich (#test-…) ist auch ein popstate: nicht überschreiben, sondern anzeigen */
  const h = location.hash; if (/^#test-/.test(h)){ fromHash(); history.pushState({ schueler: 1 }, "", h); render(); startTest(); return; }
  history.pushState({ schueler: 1 }, "", "#" + tab); zurueck(); });

window.Schueler = { render };
render(); startTest();
})();
