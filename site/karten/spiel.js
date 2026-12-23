/* Oberfläche von «Fünf Reiche»: Menü, Spielfeld gegen den Bot (mit Übemodus/Lehrer), Laden, Sammlung, Deckbau, Regeln.
   starten(el, { kinder }) baut alles in el auf. */
import * as R from "./regeln.js";
import { KARTEN, SAMMEL, STARTDECKS, SETS } from "./karten.js";
import { botZug, botZugStufe, BOT_STUFEN } from "./ki.js";
import { bild } from "./bilder.js";
import { tipp, tippEinfach, botErklaert } from "./lehrer.js";
import { STUFEN, LEKTIONEN } from "./tutorial.js";
import * as FX from "./effekte.js";
import { deckVorschlagen } from "./deckhelfer.js";
import * as S from "./sammlung.js?v=7";
import * as O from "./online.js?v=3";
import { TIERBILD } from "../schach/tierbilder.js";

R.kartenSetzen(KARTEN);
let ICH = 0, BOT = 1;   /* online ist man vielleicht Spieler 1 */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const h = (tag, attr = {}, ...kinder) => { const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)){ if (k === "on") for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === "html") e.innerHTML = v; else if (v != null && v !== false) e.setAttribute(k, v === true ? "" : v); }
  for (const k of kinder.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k)); return e; };
const REICH_FARBE = { G: "glut", F: "flut", W: "wald", L: "licht", S: "schatten" };

/* ---------- Kartensymbole ---------- */
const sym = f => /^\d+$/.test(f) ? `<i class="fr-s fr-s-n">${f}</i>` : f === "T" ? `<i class="fr-s fr-s-t" title="tappen">↷</i>` : `<i class="fr-s fr-s-${f}" title="${R.REICHE[f] || ""}"></i>`;
export function kostenHTML(k){
  if (!k) return "";
  let t = k.N ? sym(String(k.N)) : "";
  for (const f of Object.keys(R.REICHE)) for (let i = 0; i < (k[f] || 0); i++) t += sym(f);
  return t;
}
const textHTML = t => esc(t).replace(/\{(\w)\}/g, (_, f) => sym(f));
function typZeile(d){
  const t = { wesen: "Wesen", quelle: d.grund ? "Grund-Quelle" : "Quelle", spontan: "Spontanzauber", ritual: "Ritual", bann: "Bann", geraet: "Gerät", gefaehrte: "Gefährte" }[d.typ];
  return t + (d.reich ? " · " + R.REICHE[d.reich] : "") + (d.stein ? " · Spielstein" : "");
}
/* Auf kleinen Karten nur der erste Satz der Geschichte, auf der grossen die ganze (Pipo 17.12.: «nicht der ganze Text auf der Karte») */
const kurzGs = g => { const m = g.match(/^.*?[.!?»](?=\s|$)/); return m ? m[0] : g; };
/* Schrift so weit verkleinern, bis der ganze Text in das Textfeld passt */
function textEinpassen(el){
  const t = el.querySelector(".fr-text"); if (!t || !t.clientHeight) return;
  let f = 1; t.style.fontSize = "";
  while (t.scrollHeight > t.clientHeight + 1 && f > 0.5){ f -= 0.05; t.style.fontSize = (0.66 * f).toFixed(3) + "em"; }
}
const einpassBeob = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting){ textEinpassen(e.target); einpassBeob.unobserve(e.target); } }) : null;
function regelText(d, gross = false){
  const kw = (d.kw || []).filter(k => R.KW_NAME[k]).map(k => R.KW_NAME[k]);
  let t = kw.length ? `<p class="fr-kw">${kw.join(", ")}</p>` : "";
  if (d.kraft_gibt && (d.typ === "quelle" || (d.typ === "geraet" && !d.text))) t += `<p>{T}: Erzeuge ${d.kraft_gibt.split("").map(f => "{" + f + "}").join(" oder ")}.</p>`.replace(/\{(\w)\}/g, (_, f) => sym(f));
  if (d.typ === "gefaehrte") t += (d.faehig || []).map(f => `<p class="fr-tr"><b>${esc(f.name)}</b> ${textHTML(f.text)}</p>`).join("");
  else if (d.text) t += `<p>${textHTML(d.text)}</p>`;
  if (d.gs) t += `<p class="fr-gs">${esc(gross ? d.gs : kurzGs(d.gs))}</p>`;
  return t;
}
/* Karte als Element. opt: { o (Objekt auf dem Feld), z, gross, alpha, klein } */
export function karte(d, opt = {}){
  const el = h("div", { class: `fr-karte fr-${d.reich ? REICH_FARBE[d.reich] : (d.kraft_gibt && d.kraft_gibt.length > 1 ? "mehr" : "farblos")} fr-sel-${d.sel || "g"}${opt.gross ? " fr-gross" : ""}${opt.alpha ? " fr-alpha" : ""}${d.typ === "gefaehrte" ? " fr-gefkarte" : ""}`, "data-karte": d.id });
  el.innerHTML = `<div class="fr-rahmen"><div class="fr-kopf"><b>${esc(d.name)}</b><span class="fr-kosten">${kostenHTML(d.kosten)}</span></div>
    <div class="fr-bild">${bild(d.id, d.reich || (d.kraft_gibt && d.kraft_gibt[0]) || "N", d.zeichne)}</div>
    <div class="fr-typ"><span>${typZeile(d)}</span>${d.stein ? "" : `<i class="fr-selmark" title="${d.grund ? "Grund-Quelle" : S.SEL_NAME[d.sel] || ""}">${d.grund ? "" : ({ g: "G", u: "U", s: "S", m: "M" }[d.sel] || "")}</i>`}</div>
    <div class="fr-text">${regelText(d, !!opt.gross)}</div>
    ${d.typ === "wesen" ? `<div class="fr-pt">${d.kraft}/${d.ausdauer}</div>` : ""}
    ${d.typ === "gefaehrte" ? `<div class="fr-pt fr-treue" title="Treue">${opt.o ? Math.max(0, opt.o.treue || 0) : d.treue}</div>` : ""}
    ${opt.alpha ? '<div class="fr-alphamark">α</div>' : ""}</div>`;
  if (opt.o && opt.z){
    const w = R.werte(opt.z, opt.o.id), pt = el.querySelector(".fr-pt:not(.fr-treue)");
    if (pt){ pt.textContent = `${w.kraft}/${w.ausdauer - opt.o.schaden}`;
      if (w.kraft > d.kraft || w.ausdauer > d.ausdauer) pt.classList.add("hoch");
      if (w.kraft < d.kraft || w.ausdauer - opt.o.schaden < d.ausdauer) pt.classList.add("tief"); }
    const extra = [...w.kw].filter(k => !(d.kw || []).includes(k) && R.KW_NAME[k]);
    if (extra.length) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-plus" }, extra.map(k => R.KW_NAME[k]).join(", ")));
    if (opt.o.marken) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-marken" }, (opt.o.marken > 0 ? "+" : "") + opt.o.marken));
    if (opt.o.schaden) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-schaden" }, "−" + opt.o.schaden));
  }
  if (einpassBeob) einpassBeob.observe(el);
  return el;
}

/* ---------- Grundgerüst ---------- */
let wurzel, ansicht, kinderModus = false, zurueckZiel = null;
/* Für das Fenster im Schülerbereich: true = innerhalb des Spiels einen Schritt zurück, false = schliessen */
export function appZurueck(){
  const zm = wurzel && wurzel.querySelector(".fr-zoom.an"); if (zm){ zm.classList.remove("an"); return true; }
  const fr = wurzel && wurzel.querySelector(".fr-frage"); if (fr){ fr.querySelector(".fr-knopf.haupt").click(); return true; }
  const ov = wurzel && wurzel.querySelector(".fr-overlay"); if (ov && ov.querySelector(".fr-dialogkopf")){ ov.remove(); return true; }
  if (!zurueckZiel) return false;
  zurueckZiel(); return true;
}
export function starten(el, opt = {}){
  wurzel = el; kinderModus = !!opt.kinder;
  wurzel.classList.add("fr");
  wurzel.classList.toggle("fr-randlos", randlos());
  wurzel.innerHTML = "";
  ansicht = h("div", { class: "fr-ansicht" });
  wurzel.append(ansicht);
  zoomEinrichten();
  anwesendStart();
  notiere("da", "Kartenspiel geöffnet");
  if (!S.hatStart()) startdeckWahl(); else menue();
}
/* Anzahl Spieler, die gerade im Kartenspiel sind */
let anwesend = 0, anwesendAus = null, meldeUhr = 0;
function anwesendStart(){
  anwesendStop();
  const melde = () => O.dabei(ORT()).catch(e => console.warn(e));
  melde(); meldeUhr = setInterval(melde, 60000);
  anwesendAus = O.anwesende(ORT(), n => { anwesend = n; document.querySelectorAll(".fr-anwesend b").forEach(b => b.textContent = String(n)); document.querySelectorAll(".fr-anwesend").forEach(e => e.hidden = !n); });
}
function anwesendStop(){ clearInterval(meldeUhr); anwesendAus && anwesendAus(); anwesendAus = null; }
export function beenden(){ anwesendStop(); onlineAus(); O.weg(); }
const anwesendEl = () => h("span", { class: "fr-anwesend", hidden: !anwesend, title: "So viele spielen gerade das Kartenspiel" }, h("i"), h("b", {}, String(anwesend)), " online");
function leiste(titel, zurueck){
  zurueckZiel = zurueck || null;
  return h("div", { class: "fr-leiste" },
    zurueck ? h("button", { class: "fr-knopf fr-zurueck", on: { click: zurueck } }, "‹ Zurück") : null,
    h("h2", {}, titel),
    h("span", { class: "fr-sterne", title: "Deine Sterne aus den Übungen" }, "★ " + S.guthaben()));
}

function startdeckWahl(){
  zurueckZiel = null;
  ansicht.innerHTML = "";
  ansicht.append(h("div", { class: "fr-seite" },
    h("div", { class: "fr-held" }, h("h1", {}, "Fünf Reiche"), h("p", {}, "Willkommen! Such dir ein Startdeck aus. Es gehört dir, und damit kannst du sofort spielen. Weitere Karten kaufst du im Laden mit deinen Sternen aus den Übungen.")),
    h("div", { class: "fr-startdecks" }, Object.entries(STARTDECKS).map(([k, d]) => {
      const zeig = d.karten.filter(id => !KARTEN[id].grund).map(id => KARTEN[id]).sort((a, b) => (b.sel === "s") - (a.sel === "s") || R.wertKosten(b.kosten) - R.wertKosten(a.kosten))[0];
      return h("button", { class: "fr-startdeck", on: { click: () => frage("Startdeck wählen", `«${d.name}» als Startdeck nehmen? Du kannst nur eines gratis wählen.`, "Nehmen", "Abbrechen").then(ok => { if (ok){ S.startWaehlen(k); menue(); } }) } },
        h("div", { class: "fr-sd-farben" }, ...d.farben.split("").map(f => h("i", { class: "fr-s fr-s-" + f }))),
        h("b", {}, d.name), karte(zeig));
    }))));
}
/* Pipo 19.12.2026: «löse das Herausgehen anders»: kein Browser-Fenster mehr, sondern ein eigenes Fenster im Spiel. */
function frage(titel, text, ja = "Ja", nein = "Abbrechen", gefahr = false){
  return new Promise(fertig => {
    if (!wurzel){ fertig(window.confirm(text)); return; }
    const zu = ok => { ov.remove(); document.removeEventListener("keydown", taste, true); fertig(ok); };
    const taste = e => { if (e.key === "Escape"){ e.preventDefault(); zu(false); } };
    const neinK = h("button", { class: "fr-knopf haupt", on: { click: () => zu(false) } }, nein);
    const ov = h("div", { class: "fr-overlay fr-frage", on: { click: e => { if (e.target === ov) zu(false); } } },
      h("div", { class: "fr-dialog", role: "alertdialog", "aria-modal": "true" }, h("h2", {}, titel), h("p", {}, text),
        h("div", { class: "fr-knoepfe" }, neinK, h("button", { class: "fr-knopf" + (gefahr ? " gefahr" : ""), on: { click: () => zu(true) } }, ja))));
    wurzel.append(ov); document.addEventListener("keydown", taste, true); setTimeout(() => neinK.focus(), 30);
  });
}

const IC = {
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/> <path d="M7 3v18"/> <path d="M3 7.5h4"/> <path d="M3 12h18"/> <path d="M3 16.5h4"/> <path d="M17 3v18"/> <path d="M17 7.5h4"/> <path d="M17 16.5h4"/>',
  medaille: '<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/> <path d="M11 12 5.12 2.2"/> <path d="m13 12 5.88-9.8"/> <path d="M8 7h8"/> <circle cx="12" cy="17" r="5"/> <path d="M12 18v-2h-.5"/>',
  lupe: '<circle cx="11" cy="11" r="8"/> <path d="m21 21-4.3-4.3"/>',
  geschenk: '<path d="M12 7v14"/> <path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/> <path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/> <rect x="3" y="7" width="18" height="4" rx="1"/>',
  flamme: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
  herz: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  ton: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/> <path d="M16 9a5 5 0 0 1 0 6"/> <path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  stumm: '<path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"/> <path d="m16.5 14.5 5-5"/> <path d="m16.5 9.5 5 5"/>',
  tipp: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/> <path d="M9 18h6"/> <path d="M10 22h4"/>',
  spross: '<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/> <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/> <path d="M5 21h14"/>',
  schwerter: '<path d="m13 19 6-6"/> <path d="M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5"/> <path d="m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586"/> <path d="m16 16 4 4"/> <path d="m19 21 2-2"/> <path d="m5 14 4 4"/> <path d="m5 21-2-2"/> <path d="M7.5 16.5 4 20"/>',
  funkeln: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/> <path d="M20 2v4"/> <path d="M22 4h-4"/> <circle cx="4" cy="20" r="2"/>',
  pokal: '<path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/>',
  blitz: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  freunde: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  ueben: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  laden: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  decks: '<rect x="3" y="5" width="11" height="15" rx="2" transform="rotate(-10 8 12)"/><rect x="10" y="4" width="11" height="15" rx="2"/>',
  sammlung: '<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>',
  regeln: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  tauschen: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  stern: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="none"/>'
};
const ic = n => h("span", { class: "fr-ic", html: `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>` });
/* Spitzname wie beim Schach (Pipo 17.12.: «einen frei wählbaren Namen wie bei Schach») */
const sauber = t => String(t || "").replace(/[<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
export function spitzname(){
  try{ const n = JSON.parse(localStorage.getItem("tafel.fr.name") || "null"); if (n) return n;
    const s = JSON.parse(localStorage.getItem("tafel.schach.name") || "null"); return s ? sauber(s) : ""; }catch(e){ return ""; }
}
/* Protokoll für Herrn Wetter (online.js protokoll). Ohne Kartenspiel-Name gilt der Name aus dem Klassenhof. */
function notiere(k, w){
  let n = spitzname();
  if (!n) try{ n = sauber(localStorage.getItem("schueler.hof.vorschau.name") || (JSON.parse(localStorage.getItem("schueler.hof.vorschau") || "null") || {}).ich); if (n === "Du") n = ""; }catch(e){}
  O.protokoll(n, k, w);
}
const gegen = () => online ? "online gegen " + gegnerName() : (ueben ? "Übungspartie gegen " : "gegen ") + gegnerName();
function endeNotieren(){
  if (!z || !z.ende || z.notiert) return; z.notiert = true;
  const letzte = rec && rec.a.filter(x => x[0] === ICH).pop(), auf = !!letzte && letzte[1].art === "aufgeben";
  const [k, t] = z.ende.sieger == null ? ["remis", "Unentschieden"] : z.ende.sieger === ICH ? ["sieg", "Gewonnen"] : ["verloren", auf ? "Aufgegeben" : "Verloren"];
  notiere(k, `${t}, ${gegen()} (Zug ${z.zug})`);
}
const nameSetzen = n => { try{ localStorage.setItem("tafel.fr.name", JSON.stringify(sauber(n))); }catch(e){} };
const gegnerName = () => z && z.spieler[BOT] ? z.spieler[BOT].name : "Bot";
function nameFeld(){
  return h("label", { class: "fr-namefeld" }, h("span", {}, "Dein Spitzname"),
    h("input", { class: "fr-eingabe", maxlength: 20, autocomplete: "nickname", spellcheck: "false", placeholder: kinderModus ? "z. B. Drachenreiter" : "z. B. Pipo", value: spitzname(), on: { input: e => nameSetzen(e.target.value) } }));
}
function statHolen(){ try{ return JSON.parse(localStorage.getItem("tafel.fr.stat") || "null") || { s: 0, n: 0, u: 0, o: 0 }; }catch(e){ return { s: 0, n: 0, u: 0, o: 0 }; } }
function statZaehlen(){
  if (!z || !z.ende || z.gezaehlt) return; z.gezaehlt = true;
  const st = statHolen(); if (z.ende.sieger == null) st.u++; else if (z.ende.sieger === ICH) st.s++; else st.n++;
  if (online) st.o++;
  try{ localStorage.setItem("tafel.fr.stat", JSON.stringify(st)); }catch(e){}
}

/* Spieler-Box unten links im Menü (Pipo 17.12.: «Namen usw. direkt unten links eingeben oder ändern») */
function spielerBox(){
  const meine = S.decks(), st = statHolen();
  const bild = h("span", { class: "fr-sb-bild" }, (spitzname() || "?").charAt(0).toUpperCase());
  const ein = h("input", { class: "fr-eingabe fr-sb-name", maxlength: 20, autocomplete: "nickname", spellcheck: "false", "aria-label": "Dein Spitzname",
    placeholder: kinderModus ? "Dein Spitzname, z. B. Drachenreiter" : "Dein Spitzname", value: spitzname(),
    on: { input: e => { nameSetzen(e.target.value); bild.textContent = (sauber(e.target.value) || "?").charAt(0).toUpperCase(); } } });
  const deckSel = h("select", { class: "fr-select fr-sb-deck", "aria-label": "Dein Deck", on: { change: e => { S.aktivSetzen(+e.target.value); menue(); } } },
    ...meine.map((d, i) => h("option", { value: i, selected: i === S.aktivesDeck() }, d.name + (R.deckOk(d.karten, KARTEN) || S.fehlend(d.karten).length ? " (nicht fertig)" : ""))));
  const zahl = h("span", {}, "…"), wertung = h("span", { class: "fr-sb-wert", title: "Deine Online-Wertung" }, ic("pokal"), zahl);
  O.rangHolen().then(r => { zahl.textContent = r ? r.p : 100; wertung.title = r ? `Online: ${r.s} Siege, ${r.v} Niederlagen` : "Noch keine Online-Partie"; }, () => { wertung.remove(); });
  return h("div", { class: "fr-spielerbox" },
    h("div", { class: "fr-sb-zeile" }, bild, ein, wertung),
    h("div", { class: "fr-sb-zeile" }, h("span", { class: "fr-sb-label" }, "Deck"), meine.length ? deckSel : h("span", {}, "Noch kein Deck")),
    h("div", { class: "fr-sb-zeile fr-sb-stat" }, h("span", {}, `${st.s} Siege`), h("span", {}, `${st.n} Niederlagen`),
      h("button", { class: "fr-sb-link", on: { click: () => rangliste() } }, "Rangliste ›")));
}
const vitrine = () => { try{ const v = JSON.parse(localStorage.getItem("tafel.fr.vitrine") || "[]"); return Array.isArray(v) ? v : []; }catch(e){ return []; } };
function vitrineWaehlen(platzNr){
  const s = S.sammlung(), a = S.alpha();
  const meine = SAMMEL.filter(k => !k.grund && ((s[k.id] || 0) + (a[k.id] || 0)) > 0)
    .sort((x, y) => ("msug".indexOf(x.sel) - "msug".indexOf(y.sel)) || x.name.localeCompare(y.name));
  const r = h("div", { class: "fr-raster fr-vitrine-raster" });
  let such = "", grenze = 60;
  const zeig = () => { r.innerHTML = "";
    const l = meine.filter(k => !such || k.name.toLowerCase().includes(such));
    if (!l.length) r.append(h("p", {}, meine.length ? "Keine Karte gefunden." : "Du hast noch keine Karten. Öffne zuerst einen Booster."));
    for (const k of l.slice(0, grenze)){ const el = karte(k, { alpha: !!a[k.id] });
      el.addEventListener("click", () => { const v = vitrine(); v[platzNr] = k.id; try{ localStorage.setItem("tafel.fr.vitrine", JSON.stringify(v.slice(0, 3))); }catch(e){} ov.remove(); menue(); });
      r.append(el); }
    if (l.length > grenze) r.append(h("button", { class: "fr-knopf", on: { click: () => { grenze += 60; zeig(); } } }, `Mehr anzeigen (${l.length - grenze} weitere)`));
  };
  const feld = h("input", { class: "fr-eingabe", type: "search", placeholder: "Karte suchen", "aria-label": "Karte suchen", on: { input: e => { such = e.target.value.trim().toLowerCase(); grenze = 60; zeig(); } } });
  const platzKnoepfe = h("div", { class: "fr-chips" }, ["Links", "Mitte", "Rechts"].map((t, i) => h("button", { class: "fr-chip" + (i === platzNr ? " an" : ""),
    on: { click: e => { platzNr = i; platzKnoepfe.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.currentTarget)); } } }, t)),
    h("button", { class: "fr-chip", on: { click: () => { try{ localStorage.removeItem("tafel.fr.vitrine"); }catch(e){} ov.remove(); menue(); } } }, "Wie vorher (aus dem Deck)"));
  const ov = dialog("Deine Vitrine", h("div", {}, h("p", { class: "fr-hinweis" }, "Wähle, wo die Karte hinkommt. Tippe dann auf eine Karte aus deiner Sammlung."), platzKnoepfe, feld, r));
  zeig();
}
function menue(){
  onlineAus(); replayAus();
  zurueckZiel = null;
  ansicht.innerHTML = "";
  const deck = S.decks()[S.aktivesDeck()] || S.decks()[0];
  const auto = deck ? [...new Set(deck.karten)].map(id => KARTEN[id]).filter(k => k && !k.grund && k.typ !== "quelle")
    .sort((a, b) => ("msug".indexOf(a.sel) - "msug".indexOf(b.sel)) || R.wertKosten(b.kosten) - R.wertKosten(a.kosten)).slice(0, 3) : [];
  /* Pipo 18.12.2026: «hier will ich, dass man eigene Karten von seiner Sammlung einfügen kann»: eigene Vitrine (tafel.fr.vitrine) */
  const vit = vitrine(), zeig = [0, 1, 2].map(i => vit[i] && KARTEN[vit[i]] && S.anzahl(vit[i]) > 0 ? KARTEN[vit[i]] : auto[i]).filter(Boolean);
  const eintrag = (icon, t, s, f, kl = "") => h("button", { class: "fr-menue " + kl, on: { click: f } }, ic(icon), h("span", {}, h("b", {}, t), h("small", {}, s)));
  const fuss = (icon, t, f) => h("button", { on: { click: f } }, ic(icon), t);
  ansicht.append(h("div", { class: "fr-start" },
    h("div", { class: "fr-buehne" },
      h("div", { class: "fr-faecher" }, zeig.map((k, i) => { const el = karte(k, { alpha: !!S.alpha()[k.id] }); el.classList.add("fr-vitrinekarte"); el.title = "Antippen: eine Karte aus deiner Sammlung hierhin legen";
        el.addEventListener("click", () => vitrineWaehlen(i)); return el; })),
      h("button", { class: "fr-sb-link fr-vitrine-link", on: { click: () => vitrineWaehlen(1) } }, "Eigene Karten zeigen: tippe auf eine Karte"),
      spielerBox()),
    h("div", { class: "fr-panel" },
      h("div", { class: "fr-pkopf" }, h("img", { src: new URL("logo.svg", import.meta.url).href, alt: "" }), h("h2", {}, "Spiel Fünf Reiche"),
        h("span", { class: "fr-sterne", title: "Deine Sterne aus den Übungen" }, ic("stern"), h("b", {}, String(S.guthaben())))),
      h("div", { class: "fr-menues" },
        h("div", { class: "fr-anwesend-zeile" }, anwesendEl()),
        eintrag("blitz", "Online spielen", kinderModus ? "Spiel gegen ein anderes Kind, das gerade wartet" : "Spiel gegen jemanden, der gerade eine Partie sucht", () => onlineAnsicht(false), "fr-k-online"),
        eintrag("freunde", "Gegen Freunde", "Partie erstellen und den Code weitersagen", () => onlineAnsicht(true), "fr-k-freunde"),
        eintrag("bot", "Gegen den Bot", "Eine richtige Partie, ohne Hilfe", () => spielWahl(false), "fr-k-bot"),
        eintrag("ueben", "Übemodus und Tutorials", "Lerne das Spiel Schritt für Schritt: für Anfänger, Fortgeschrittene und Profis", uebenStart, "fr-k-ueben")),
      h("div", { class: "fr-fuss" },
        h("button", { class: S.geschenkFrei() ? "fr-hat-punkt" : "", title: S.geschenkFrei() ? "Dein Tagesgeschenk wartet!" : "", on: { click: laden } }, ic("laden"), "Laden"), fuss("decks", "Decks", deckListe), fuss("sammlung", "Sammlung", sammlungAnsicht),
        fuss("tauschen", "Tauschen", tauschen), fuss("regeln", "Regeln", regeln), fuss("profil", "Profil", profil)),
      h("p", { class: "fr-menue-text" }, "Ruf Wesen, wirke Zauber und bring die Lebenspunkte deines Gegners von 20 auf 0."))));
}


/* Randlose Karten an/aus (Pipo 18.12.) */
const randlos = () => { try{ return localStorage.getItem("tafel.fr.randlos") === "1"; }catch(e){ return false; } };
function randlosSchalter(nachher){
  const cb = h("input", { type: "checkbox", checked: randlos(), on: { change: e => { try{ localStorage.setItem("tafel.fr.randlos", e.target.checked ? "1" : "0"); }catch(x){}
    wurzel.classList.toggle("fr-randlos", e.target.checked); if (nachher) nachher(); } } });
  return h("label", { class: "fr-randlos-schalter" }, cb, h("span", {}, "Randlose Karten", h("small", {}, "Das Bild füllt die ganze Karte.")));
}
/* Pipo 19.12.: «Alle Schritte» nicht mehr am Tisch, sondern als Einstellung im Profil */
const alleSchritte = () => { try{ return localStorage.getItem("tafel.fr.alleSchritte") === "1"; }catch(e){ return false; } };
function schritteSchalter(){
  const cb = h("input", { type: "checkbox", checked: alleSchritte(), on: { change: e => { try{ localStorage.setItem("tafel.fr.alleSchritte", e.target.checked ? "1" : "0"); }catch(x){} } } });
  return h("label", { class: "fr-randlos-schalter" }, cb, h("span", {}, "In jedem Schritt anhalten", h("small", {}, "Sonst geht das Spiel weiter, wenn du nichts tun kannst.")));
}
function profil(){
  ansicht.innerHTML = "";
  const st = statHolen(), besitz = SAMMEL.filter(k => !k.grund && S.anzahl(k.id) > 0).length;
  ansicht.append(h("div", { class: "fr-seite fr-schmal" }, leiste("Profil", menue), nameFeld(),
    h("p", { class: "fr-hinweis" }, "Diesen Namen sehen die anderen, wenn du online spielst."),
    randlosSchalter(), schritteSchalter(),
    h("h3", {}, "Dein Bild am Spieltisch"), bildWahl(),
    h("div", { class: "fr-statistik" },
      h("div", {}, h("b", {}, String(st.s)), h("small", {}, "Siege")), h("div", {}, h("b", {}, String(st.n)), h("small", {}, "Niederlagen")),
      h("div", {}, h("b", {}, String(st.o)), h("small", {}, "Online-Partien")), h("div", {}, h("b", {}, String(besitz)), h("small", {}, "Karten gesammelt"))),
    abzeichenTeil(), partienTeil()));
}

/* ---------- Deck wählen (für Bot und online) ---------- */
function deckAuswahl(){
  const meine = S.decks();
  let wahl = Math.min(S.aktivesDeck(), Math.max(0, meine.length - 1));
  const liste = h("div", { class: "fr-deckwahl" });
  const fehlerVon = d => { const f = S.fehlend(d.karten); return R.deckOk(d.karten, KARTEN) || (f.length ? `Dir fehlen noch ${f.reduce((s, x) => s + x.fehlt, 0)} Karten.` : null); };
  const zeichnen = () => { liste.innerHTML = ""; meine.forEach((d, i) => {
    const fehler = fehlerVon(d);
    liste.append(h("button", { class: "fr-deckknopf" + (i === wahl ? " an" : ""), disabled: !!fehler, on: { click: () => { wahl = i; zeichnen(); } } },
      h("b", {}, d.name), h("small", {}, fehler || `${d.karten.length} Karten`))); }); };
  zeichnen();
  return { el: liste, deck: () => { const d = meine[wahl]; if (!d || fehlerVon(d)) return null; S.aktivSetzen(wahl); return d.karten.slice(); } };
}

/* ---------- Online ---------- */
let online = null;            /* { code, ich, a (angewendete Aktionen), warte, aus, d, still } */
let lobbyAus = [];
function onlineAus(){
  lobbyAus.forEach(f => { try{ f(); }catch(e){} }); lobbyAus = [];
  if (online){ online.aus && online.aus(); clearInterval(online.uhr); online = null; }
}
const ORT = () => kinderModus ? "k" : "a";
function fehlerText(e){
  const m = String(e && (e.code || e.message) || "");
  if (/permission|denied/.test(m)) return "Das ging nicht (keine Berechtigung). Vielleicht ist die Partie schon voll.";
  if (/fehlt/.test(m)) return "Diese Partie gibt es nicht (mehr). Prüf den Code.";
  if (/besetzt/.test(m)) return "Diese Partie hat schon zwei Spieler.";
  return "Keine Verbindung. Bist du im Internet?";
}
function onlineAnsicht(freunde){
  onlineAus();
  ansicht.innerHTML = "";
  const dw = deckAuswahl(), hinweis = h("p", { class: "fr-hinweis fr-onl-hinweis" });
  const brauch = () => {
    const n = spitzname(); if (!n){ hinweis.textContent = "Schreib zuerst deinen Spitznamen."; ansicht.querySelector(".fr-namefeld input")?.focus(); return null; }
    const d = dw.deck(); if (!d){ hinweis.textContent = "Wähle ein fertiges Deck (60 Karten, die du besitzt)."; return null; }
    return { n, d };
  };
  const anbieten = async knopf => {
    const b = brauch(); if (!b) return;
    knopf.disabled = true; knopf.textContent = "Einen Moment …";
    try{ const code = await O.erstellen({ name: b.n, deck: b.d, offen: !freunde, ort: ORT() }); warten(code, freunde); }
    catch(e){ console.warn(e); hinweis.textContent = fehlerText(e); knopf.disabled = false; knopf.textContent = freunde ? "Partie erstellen" : "Partie anbieten"; }
  };
  const mitspielen = async code => {
    const b = brauch(); if (!b) return;
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!O.codeOk(code)){ hinweis.textContent = "Der Code hat 6 Zeichen, zum Beispiel K7QM2P."; return; }
    hinweis.textContent = "Einen Moment …";
    try{ const d = await O.holen(code); if (!d || d.o !== ORT()) throw new Error("fehlt");
      await O.beitreten(code, b.n, b.d); partieOeffnen(code); }
    catch(e){ console.warn(e); hinweis.textContent = fehlerText(e); }
  };
  const teile = [leiste(freunde ? "Gegen Freunde" : "Online spielen", menue), nameFeld(), h("h3", {}, "Dein Deck"), dw.el];
  if (freunde){
    const eing = h("input", { class: "fr-eingabe fr-code", maxlength: 6, placeholder: "CODE", autocapitalize: "characters", spellcheck: "false" });
    const kn = h("button", { class: "fr-knopf haupt", on: { click: () => anbieten(kn) } }, "Partie erstellen");
    teile.push(h("h3", {}, "Neue Partie"), h("p", { class: "fr-hinweis" }, "Du bekommst einen Code. Sag ihn deinem Freund oder deiner Freundin."), kn,
      h("h3", {}, "Mit einem Code mitspielen"), h("div", { class: "fr-codezeile" }, eing, h("button", { class: "fr-knopf haupt", on: { click: () => mitspielen(eing.value) } }, "Mitspielen")), hinweis);
  } else {
    const liste = h("ul", { class: "fr-liste" }, h("li", { class: "fr-leer" }, "Wird geladen …"));
    const kn = h("button", { class: "fr-knopf haupt", on: { click: () => anbieten(kn) } }, "Partie anbieten");
    teile.push(h("h3", {}, kinderModus ? "Diese Kinder warten gerade" : "Diese Spieler warten gerade"), liste, hinweis,
      h("h3", {}, "Selbst eine Partie anbieten"), kn, h("p", { class: "fr-hinweis" }, "Deine Partie steht dann in der Liste, bis jemand mitspielt."));
    O.meineUid().then(uid => {
      lobbyAus.push(O.offenePartien(arr => {
        const da = arr.filter(d => d.s === "wartet" && d.o === ORT() && d.a !== uid && d.lw > O.jetzt() - 3 * 60000);
        liste.innerHTML = "";
        if (!da.length) liste.append(h("li", { class: "fr-leer" }, "Gerade wartet niemand. Biete selbst eine Partie an!"));
        for (const d of da) liste.append(h("li", {}, ic("profil"), h("span", { class: "fr-li-t" }, h("b", {}, d.an), h("small", {}, "wartet auf einen Gegner")),
          h("button", { class: "fr-knopf haupt klein", on: { click: () => mitspielen(d.code) } }, "Mitspielen")));
      }, e => { console.warn(e); liste.innerHTML = ""; liste.append(h("li", { class: "fr-leer" }, fehlerText(e))); }));
    }, e => { liste.innerHTML = ""; liste.append(h("li", { class: "fr-leer" }, fehlerText(e))); });
  }
  teile.push(h("h3", {}, "Rangliste"), h("p", { class: "fr-hinweis" }, "Jede Online-Partie zählt: Sieg +10, Niederlage −6. Alle starten mit 100."),
    h("button", { class: "fr-knopf", on: { click: () => rangliste(() => onlineAnsicht(freunde)) } }, ic("pokal"), " Rangliste ansehen"));
  ansicht.append(h("div", { class: "fr-seite fr-schmal" }, teile));
}
/* Rangliste der Online-Partien (Pipo 17.12.) */
async function rangliste(zurueck, art){
  ansicht.innerHTML = "";
  art = art === "bot" ? "bot" : "online";
  const liste = h("ol", { class: "fr-rang" }, h("li", { class: "fr-leer" }, "Wird geladen …"));
  const mein = h("p", { class: "fr-rang-mein" });
  const reiter = h("div", { class: "fr-rang-reiter" }, [["online", "Online"], ["bot", "Gegen den Bot"]].map(([k, t]) =>
    h("button", { class: "fr-knopf klein" + (k === art ? " an" : ""), on: { click: () => { if (k !== art) rangliste(zurueck, k); } } }, t)));
  ansicht.append(h("div", { class: "fr-seite fr-schmal" }, leiste("Rangliste", zurueck || menue), reiter, mein, liste));
  try{
    if (art === "bot"){
      /* nur geladen, wenn man den Reiter öffnet: 1 Abfrage, höchstens 50 Einträge */
      const [uid, alle] = await Promise.all([O.meineUid(), O.botRangListe()]);
      liste.innerHTML = "";
      if (!alle.length) liste.append(h("li", { class: "fr-leer" }, "Noch niemand hier. Gewinne gegen den Bot!"));
      alle.forEach((r, i) => liste.append(h("li", { class: r.uid === uid ? "ich" : "" },
        h("span", { class: "fr-rang-nr" + (i < 3 ? " fr-medaille fr-m" + (i + 1) : "") }, String(i + 1)), h("b", {}, r.n), h("small", {}, `${r.s} Siege`), h("span", { class: "fr-rang-p" }, String(r.p)))));
      const ich = alle.find(r => r.uid === uid);
      mein.textContent = ich ? `Deine Punkte: ${ich.p} (${ich.s} Siege)` : "Jeder Sieg gibt Punkte: " + BOT_STUFEN.map(x => x[1] + " " + BOT_PUNKTE[x[0]]).join(", ") + ".";
      return;
    }
    const [uid, alle] = await Promise.all([O.meineUid(), O.rangListe()]);
    liste.innerHTML = "";
    if (!alle.length) liste.append(h("li", { class: "fr-leer" }, "Noch niemand in der Rangliste. Spiel eine Online-Partie!"));
    alle.forEach((r, i) => liste.append(h("li", { class: r.uid === uid ? "ich" : "" },
      h("span", { class: "fr-rang-nr" + (i < 3 ? " fr-medaille fr-m" + (i + 1) : "") }, String(i + 1)), h("b", {}, r.n), h("small", {}, `${r.s} Siege · ${r.v} Niederlagen`), h("span", { class: "fr-rang-p" }, String(r.p)))));
    const ich = await O.rangHolen();
    mein.textContent = ich ? `Deine Wertung: ${ich.p} (${ich.s} Siege, ${ich.v} Niederlagen)` : "Du hast noch keine Wertung. Spiel eine Online-Partie, dann bist du dabei!";
  }catch(e){ console.warn(e); liste.innerHTML = ""; liste.append(h("li", { class: "fr-leer" }, fehlerText(e))); }
}
/* Bot-Rangliste: Punkte je Stufe (Übungspartien zählen nicht) */
const BOT_PUNKTE = { leicht: 1, mittel: 2, schwer: 3, profi: 5 };
function botRangZaehlen(box){
  const punkte = BOT_PUNKTE[botStufe], name = spitzname();
  if (!punkte || ueben || online) return;
  const zeile = h("p", { class: "fr-klein" }); if (box) box.append(zeile);
  if (!name){ zeile.textContent = "Wähle im Profil einen Spitznamen, dann zählt dein Sieg in der Bot-Rangliste."; return; }
  zeile.textContent = `+${punkte} Punkt${punkte > 1 ? "e" : ""} in der Bot-Rangliste`;
  O.botRangZaehlen(name, punkte).catch(e => { console.warn(e); zeile.textContent = ""; });
}
/* Am Ende einer Online-Partie: wer verloren hat, trägt das Ergebnis ein; dann zählt jeder seine Wertung */
function onlineErgebnis(box){
  const o = online; if (!o || !o.d || z.ende.sieger == null) return;
  const zeile = h("p", { class: "fr-rang-mein fr-rang-ende" }, o.rangText || "Wertung wird gezählt …"); if (box) box.append(zeile);
  if (o.gemeldet) return;
  o.gemeldet = true;
  const gegner = ICH === 0 ? o.d.b : o.d.a, sieg = z.ende.sieger === ICH, name = spitzname() || "Spieler";
  const setzen = t => { o.rangText = t; document.querySelectorAll(".fr-rang-ende").forEach(e => e.textContent = t); };
  (async () => {
    try{
      if (!sieg) await O.endeMelden(o.code, gegner).catch(() => {});
      for (let i = 0; i < 8; i++){
        const r = await O.rangZaehlen(o.code, name).catch(() => null);
        if (r){ setzen(`Deine Wertung: ${r.p} (${sieg ? "+10" : r.p === 100 ? "nie unter 100" : "−6"})`); return; }
        await new Promise(res => setTimeout(res, 2000));
      }
      setzen("");
    }catch(e){ console.warn(e); setzen(""); }
  })();
}
function warten(code, freunde){
  onlineAus();
  ansicht.innerHTML = "";
  const abbrechen = () => { onlineAus(); O.loeschen(code).catch(() => {}); menue(); };
  ansicht.append(h("div", { class: "fr-seite fr-schmal" }, leiste("Warten auf Gegner", abbrechen),
    freunde ? h("div", { class: "fr-codegross" }, h("small", {}, "Euer Code"), h("b", {}, code)) : null,
    h("p", { class: "fr-hinweis" }, freunde ? "Dein Freund oder deine Freundin tippt bei «Gegen Freunde» diesen Code ein." : "Deine Partie steht in der Liste. Sobald jemand mitspielt, geht es los."),
    h("div", { class: "fr-warten" }, h("i"), h("i"), h("i")),
    h("button", { class: "fr-knopf", on: { click: abbrechen } }, "Abbrechen")));
  zurueckZiel = abbrechen;
  const halte = freunde ? 0 : setInterval(() => O.halten(code).catch(() => {}), 60000);
  const aus = O.beobachten(code, d => {
    if (!d){ clearInterval(halte); return; }
    if (d.s === "laeuft"){ clearInterval(halte); aus(); lobbyAus = []; partieOeffnen(code); }
  }, e => console.warn(e));
  lobbyAus.push(aus, () => clearInterval(halte));
}
async function partieOeffnen(code){
  onlineAus();
  const uid = await O.meineUid();
  online = { code, ich: 0, a: 0, warte: false, aus: null, d: null, still: false, uhr: 0 };
  const o = online;
  o.aus = O.beobachten(code, d => {
    if (online !== o) return;
    if (!d){ meldung("Die Partie gibt es nicht mehr."); menue(); return; }
    o.d = d;
    if (!z || z.code !== code){
      if (d.s !== "laeuft") return;
      o.ich = d.a === uid ? 0 : d.b === uid ? 1 : -1;
      if (o.ich < 0){ meldung("Du spielst in dieser Partie nicht mit."); menue(); return; }
      if (R.deckOk(d.da, KARTEN) || R.deckOk(d.db, KARTEN)){ meldung("Ein Deck dieser Partie ist ungültig."); menue(); return; }
      ICH = o.ich; BOT = 1 - o.ich; ueben = false; verlauf = []; ratText = ""; warnung = null; auswahl = []; blockWahl = null; zielModus = null; letzterLog = 0; sprechblase = ""; fxStand = null; platz = {};
      replayAus();
      z = R.neuesSpiel({ decks: [d.da, d.db], namen: [d.an, d.bn], seed: d.sd, start: d.sd % 2 });
      z.code = code; R.weiter(z); o.a = 0;
      rec = { d: [d.da.slice(), d.db.slice()], n: [d.an, d.bn], sd: d.sd, st: d.sd % 2, ich: ICH, art: "online", a: [] };
      zurueckZiel = () => { if (z.ende){ menue(); return; } frage("Partie verlassen?", "Wenn du jetzt gehst, gibst du auf. Die Partie zählt dann als verloren.", "Aufgeben und gehen", "Weiterspielen", true).then(ok => { if (!ok) return; const gegner = ICH === 0 ? d.b : d.a, name = spitzname() || "Spieler";
        z.notiert = true; notiere("verloren", `Aufgegeben, ${gegen()} (Zug ${z.zug})`);
        O.senden(code, o.a, ICH, { art: "aufgeben" }).then(() => O.endeMelden(code, gegner)).then(() => O.rangZaehlen(code, name)).catch(() => {}); menue(); }); };
      if (!d.z.length) notiere("start", "Partie begonnen, " + gegen());   /* nicht beim Wiederverbinden */
      tischAufbauen();
      o.uhr = setInterval(() => { const still = !z.ende && (z.wahl ? z.wahl.spieler : z.prio) === BOT && O.jetzt() - o.d.lt > 120000; if (still !== o.still){ o.still = still; zeichneTisch(); } }, 10000);
    }
    let neu = false;
    for (const r of d.z.slice(o.zaehler || 0)){
      o.zaehler = (o.zaehler || 0) + 1;
      if (!r || r.i !== o.a || (r.p !== 0 && r.p !== 1)) continue;   /* doppelt gesendet oder kaputt: von beiden Geräten gleich übersprungen */
      o.a++; neu = true;
      merk(r.p, r.a);
      const f = R.aktion(z, r.p, r.a);
      if (f && r.p === ICH) meldung(f);
    }
    o.warte = false;
    if (neu) letzteAktion = Date.now();
    takt();
  }, e => { console.warn(e); meldung(fehlerText(e)); });
}
let letzteAktion = 0;

/* ---------- Spiel starten ---------- */
/* ---------- Übemodus: Tutorials + Übungspartie (Pipo 17.12.) ---------- */
const STUFE_LEHRER = { anf: "einfach", fort: "normal", profi: "profi" };
function uebenStart(){
  ansicht.innerHTML = "";
  const stand = S.tutorialStand();
  const lehrerSel = h("select", { class: "fr-select", on: { change: e => S.lehrerStufeSetzen(e.target.value) } },
    ...[["einfach", "Ganz einfach (kurze Sätze)"], ["normal", "Normal (mit Erklärungen)"], ["profi", "Profi (Tipp nur auf Knopfdruck)"]].map(([v, t]) => h("option", { value: v, selected: S.lehrerStufe() === v }, t)));
  ansicht.append(h("div", { class: "fr-seite fr-tut" }, leiste("Übemodus", menue),
    h("h3", {}, "Tutorials"),
    h("div", { class: "fr-tut-stufen" }, STUFEN.map(st => {
      const ls = LEKTIONEN[st.id], fertig = ls.filter(l => stand[l.id]).length;
      return h("button", { class: "fr-tut-stufe" + (fertig === ls.length ? " fertig" : ""), on: { click: () => stufeSeite(st.id) } },
        h("span", { class: "fr-tut-emoji" }, ic(st.icon)), h("b", {}, st.name), h("small", {}, st.text),
        h("span", { class: "fr-tut-balken" }, h("i", { style: `width:${Math.round(100 * fertig / ls.length)}%` })),
        h("small", { class: "fr-tut-stand" }, `${fertig} von ${ls.length} Lektionen` + (S.belohnungGeholt(st.id) ? " · Booster geholt ✓" : " · Belohnung: 1 Booster")));
    })),
    h("h3", {}, "Übungspartie mit dem Lehrer"),
    h("p", {}, "Der Lehrer hilft dir in einer echten Partie. Du darfst Züge zurücknehmen."),
    h("label", { class: "fr-tut-lehrer" }, "So erklärt der Lehrer: ", lehrerSel),
    h("p", {}, h("button", { class: "fr-knopf fr-gross", on: { click: () => spielWahl(true) } }, "Übungspartie starten"))));
}
function stufeSeite(sid){
  ansicht.innerHTML = "";
  const st = STUFEN.find(x => x.id === sid), stand = S.tutorialStand(), ls = LEKTIONEN[sid];
  ansicht.append(h("div", { class: "fr-seite fr-tut" }, leiste(st.name, uebenStart),
    h("p", {}, st.text),
    h("div", { class: "fr-tut-liste" }, ls.map((l, i) => h("button", { class: "fr-tut-lektion" + (stand[l.id] ? " fertig" : ""), on: { click: () => lektion(sid, i) } },
      h("span", { class: "fr-tut-nr" }, stand[l.id] ? "✓" : String(i + 1)), h("b", {}, l.titel), h("small", {}, `${l.schritte.length} Schritte`))))));
}
function szeneEl(sz){
  const reihe = (wer, ids, leben) => h("div", { class: "fr-sz-reihe" }, h("span", { class: "fr-sz-wer" }, wer, leben != null ? h("b", {}, " ", ic("herz"), ` ${leben}`) : null),
    h("div", { class: "fr-sz-karten" }, (ids || []).map(id => karte(KARTEN[id]))));
  const l = sz.leben || [];
  return h("div", { class: "fr-szene" }, reihe("Gegner", sz.gegner, l[1]), sz.pfeil ? h("div", { class: "fr-sz-pfeil" }, (sz.du && sz.du.length && !(sz.gegner || []).length ? "↑ " : "↕ ") + sz.pfeil) : null, reihe("Du", sz.du, l[0]));
}
function lektion(sid, nr){
  const l = LEKTIONEN[sid][nr]; let i = 0, geloest = false;
  const zeig = () => {
    ansicht.innerHTML = "";
    const st = l.schritte[i], frage = !!st.frage;
    geloest = !frage;
    const punkte = h("div", { class: "fr-tut-punkte" }, l.schritte.map((_, j) => h("i", { class: j < i ? "war" : j === i ? "jetzt" : "" })));
    const rueck = h("p", { class: "fr-tut-rueck" });
    const weiter = h("button", { class: "fr-knopf haupt fr-gross", disabled: frage, on: { click: () => { if (!geloest) return; if (i < l.schritte.length - 1){ i++; zeig(); } else geschafft(); } } }, i < l.schritte.length - 1 ? "Weiter ›" : "Fertig ✓");
    const antwort = (ok, el) => {
      if (geloest) return;
      el.classList.add(ok ? "richtig" : "falsch");
      rueck.className = "fr-tut-rueck " + (ok ? "richtig" : "falsch");
      rueck.textContent = (ok ? "Richtig! " : "Nicht ganz. Versuch es nochmals. ") + (ok ? st.warum || "" : "");
      if (ok){ geloest = true; weiter.disabled = false; }
    };
    let inhalt = [];
    if (frage){
      inhalt.push(h("p", { class: "fr-tut-text" }, st.frage));
      if (st.karten) inhalt.push(h("div", { class: "fr-tut-karten wahl" }, st.karten.map(x => { const el = h("button", { class: "fr-tut-kwahl" }, karte(KARTEN[x.id])); el.addEventListener("click", () => antwort(!!x.ok, el)); return el; })));
      else inhalt.push(h("div", { class: "fr-tut-antworten" }, st.antworten.map(a => { const el = h("button", { class: "fr-knopf fr-tut-antwort" }, a.t); el.addEventListener("click", () => antwort(!!a.ok, el)); return el; })));
    } else {
      inhalt.push(h("div", { class: "fr-tut-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }), h("p", { class: "fr-tut-text" }, st.t)));
      if (st.karten) inhalt.push(h("div", { class: "fr-tut-karten" }, st.karten.map(id => { const el = karte(KARTEN[id]); el.addEventListener("click", () => zoomDef(KARTEN[id])); return el; })));
      if (st.szene) inhalt.push(szeneEl(st.szene));
      if (st.partie) inhalt.push(h("p", {}, h("button", { class: "fr-knopf", on: { click: () => { S.lektionFertig(l.id); S.lehrerStufeSetzen(STUFE_LEHRER[sid]); spielWahl(true); } } }, "▶ Übungspartie starten")));
    }
    ansicht.append(h("div", { class: "fr-seite fr-tut fr-tut-lek" }, leiste(l.titel, () => stufeSeite(sid)), punkte, ...inhalt, rueck,
      h("div", { class: "fr-tut-nav" }, i > 0 ? h("button", { class: "fr-knopf", on: { click: () => { i--; zeig(); } } }, "‹ Zurück") : h("span"), weiter)));
  };
  const geschafft = () => {
    S.lektionFertig(l.id);
    notiere("lektion", `Lektion geschafft: ${l.titel} (${STUFEN.find(x => x.id === sid).name})`);
    const ls = LEKTIONEN[sid], alle = ls.every(x => S.tutorialStand()[x.id]);
    const ids = alle ? S.belohnungHolen(sid) : null;
    ansicht.innerHTML = "";
    const naechste = nr < ls.length - 1 ? h("button", { class: "fr-knopf haupt fr-gross", on: { click: () => lektion(sid, nr + 1) } }, "Nächste Lektion ›") : null;
    ansicht.append(h("div", { class: "fr-seite fr-tut fr-tut-lek" }, leiste(l.titel, () => stufeSeite(sid)),
      h("div", { class: "fr-tut-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }), h("p", { class: "fr-tut-text" }, alle ? `Super! Du hast alle Lektionen für ${STUFEN.find(x => x.id === sid).name} geschafft!` : "Lektion geschafft!")),
      ids ? h("p", {}, h("button", { class: "fr-knopf haupt fr-gross", on: { click: () => oeffnen(ids, false, "Dein Tutorial-Booster", "normal") } }, ic("geschenk"), " Deinen Gratis-Booster öffnen")) : null,
      h("div", { class: "fr-tut-nav" }, h("button", { class: "fr-knopf", on: { click: () => stufeSeite(sid) } }, "Zur Übersicht"), naechste || h("button", { class: "fr-knopf haupt", on: { click: () => { S.lehrerStufeSetzen(STUFE_LEHRER[sid]); spielWahl(true); } } }, "▶ Übungspartie"))));
  };
  zeig();
}

function spielWahl(ueben){
  ansicht.innerHTML = "";
  const meine = S.decks();
  let wahl = Math.min(S.aktivesDeck(), Math.max(0, meine.length - 1));
  let gegner = "zufall";
  const liste = h("div", { class: "fr-deckwahl" });
  const zeichnen = () => { liste.innerHTML = ""; meine.forEach((d, i) => {
    const f = S.fehlend(d.karten), fehler = R.deckOk(d.karten, KARTEN) || (f.length ? `Dir fehlen noch ${f.reduce((s, x) => s + x.fehlt, 0)} Karten.` : null);
    liste.append(h("button", { class: "fr-deckknopf" + (i === wahl ? " an" : ""), disabled: !!fehler, on: { click: () => { wahl = i; zeichnen(); } } },
      h("b", {}, d.name), h("small", {}, fehler || `${d.karten.length} Karten`))); }); };
  zeichnen();
  const gsel = h("select", { class: "fr-select", on: { change: e => gegner = e.target.value } },
    h("option", { value: "zufall" }, "Zufälliges Deck"), ...Object.entries(STARTDECKS).map(([k, d]) => h("option", { value: k }, d.name)));
  /* Schwierigkeit des Bots */
  const stufeListe = h("div", { class: "fr-deckwahl fr-botstufen" });
  const stufenZeichnen = () => { stufeListe.innerHTML = ""; for (const [k, n, t] of BOT_STUFEN)
    stufeListe.append(h("button", { class: "fr-deckknopf" + (k === botStufeHolen() ? " an" : ""), on: { click: () => { botStufeSetzen(k); stufenZeichnen(); } } }, h("b", {}, n), h("small", {}, t))); };
  stufenZeichnen();
  ansicht.append(h("div", { class: "fr-seite" }, leiste(ueben ? "Übungspartie" : "Gegen den Bot", ueben ? uebenStart : menue),
    h("h3", {}, "Wie stark ist der Bot?"), stufeListe,
    h("h3", {}, "Dein Deck"), liste, h("h3", {}, "Deck des Bots"), gsel,
    h("p", { class: "fr-startknoepfe" }, h("button", { class: "fr-knopf fr-gross", on: { click: () => {
      if (!bereit()) return;
      if (!S.botPartieZahlen()){ meldung(`Eine Partie kostet ${S.BOT_PREIS} Sterne. Du hast zu wenig. Löse 3 Aufgaben, dann ist sie gratis.`); return; }
      los();
    } } }, "Spielen für ", ic("stern"), String(S.BOT_PREIS)),
    h("button", { class: "fr-knopf fr-gross zweit", on: { click: () => { if (bereit()) aufgabenDialog(S.GRATIS_AUFGABEN, los); } } }, `Gratis: ${S.GRATIS_AUFGABEN} Aufgaben lösen`)),
    h("p", { class: "fr-klein" }, `Eine Partie kostet ${S.BOT_PREIS} Sterne. Oder du löst ${S.GRATIS_AUFGABEN} Aufgaben (Mathe und Deutsch), dann ist sie gratis. Wenn du gewinnst, bekommst du Sterne: ${ueben ? S.SIEG_STERNE.ueben : BOT_STUFEN.map(x => x[1] + " " + S.SIEG_STERNE[x[0]]).join(", ")}.`)));
  function bereit(){ const d = meine[wahl]; return !!d && !R.deckOk(d.karten, KARTEN) && !S.fehlend(d.karten).length; }
  function los(){
      const d = meine[wahl];
      S.aktivSetzen(wahl);
      const gk = gegner === "zufall" ? Object.keys(STARTDECKS)[Math.floor(Math.random() * 5)] : gegner;
      /* Profi-Bot: starkes Deck aus allen Karten in den Reichen des gewählten Decks */
      const botDeck = botStufeHolen() === "profi" ? deckVorschlagen(() => 4, [...new Set(STARTDECKS[gk].karten.map(id => KARTEN[id].kraft_gibt || KARTEN[id].reich).join("").replace(/[^GFWLS]/g, ""))].slice(0, 2)).karten : STARTDECKS[gk].karten;
      neuesSpiel(d.karten, botDeck, ueben);
  }
}

/* Pipo 18.12.2026: Bot-Partie gratis, wenn man vorher 3 Aufgaben richtig löst.
   «nimm die gleichen Aufgaben wie beim Bauernhof»: gleiche Mischung wie im Klassenhof (hof.js aufgabe()):
   Mathe und Deutsch je zur Hälfte, aus HofUebungen, HofDeutsch, Biber-Wörtern und KopfAufgaben.
   Falsche Antwort: Lösung zeigen, neue Aufgabe, der Zähler bleibt. */
function aufgabeNeu(){
  const W = typeof window !== "undefined" ? window : {}, deutsch = Math.random() < .5, U = W.HofUebungen, wurf = Math.random();
  if (U && (deutsch ? wurf < .45 : wurf < .7)){
    const u = deutsch ? U.deutsch() : U.mathe();
    return { fach: deutsch ? "Deutsch" : "Mathe", thema: u.thema, frage: u.frage, opts: u.opts, loesung: u.loesung,
      ok: x => u.opts ? x === u.richtig : U.pruefen(x, u.richtig), zahl: !u.opts && /^[\d.]+$/.test(u.richtig) };
  }
  if (deutsch && W.HofDeutsch && (!W.BIBER_WOERTER || Math.random() < .64)){
    const d = W.HofDeutsch.neu();
    return { fach: "Deutsch", thema: d.thema, frage: d.vor + (d.wort === "?" ? "___" : d.wort) + d.nach, opts: d.opts, loesung: d.loesung, ok: x => x === d.richtig };
  }
  if (deutsch && W.BIBER_WOERTER){
    const st = ["s1", "s2"][Math.floor(Math.random() * 2)], th = Object.keys(W.BIBER_WOERTER[st]), thema = th[Math.floor(Math.random() * th.length)];
    const w = W.BIBER_WOERTER[st][thema], wort = w[Math.floor(Math.random() * w.length)].split("|");
    return { fach: "Deutsch", thema, frage: wort[0] + "___" + (wort[2] || ""), opts: thema.split(" oder "), loesung: wort[0] + wort[1] + (wort[2] || ""), ok: x => x === wort[1] };
  }
  const KA = W.KopfAufgaben;
  if (KA) try{ const k = KA.neu("gemischt", 1); return { fach: "Mathe", thema: "Kopfrechnen", frage: k.f.includes("?") ? k.f : `${k.f} = ?`, loesung: k.f.includes("?") ? k.f.replace("?", k.a) : `${k.f} = ${k.a}`, ok: x => KA.richtig(x, k.a), zahl: true }; }catch(e){}
  const x = 2 + Math.floor(Math.random() * 8), y = 2 + Math.floor(Math.random() * 8);
  return { fach: "Mathe", thema: "Kopfrechnen", frage: `${x} · ${y} = ?`, loesung: `${x} · ${y} = ${x * y}`, ok: v => +String(v).trim() === x * y, zahl: true };
}
function aufgabenDialog(anzahl, fertig){
  let geloest = 0;
  const stand = h("p", { class: "fr-aufg-stand" }), frage = h("div", { class: "fr-aufg-frage" }), antwort = h("div", { class: "fr-aufg-zeile" }), rueck = h("p", { class: "fr-aufg-rueck" });
  const pruefen = (a, wert) => {
    if (!String(wert).trim()) return;
    if (a.ok(wert)){
      geloest++; rueck.textContent = "Richtig!"; rueck.className = "fr-aufg-rueck gut";
      if (geloest >= anzahl){ ov.remove(); fertig(); return; }
    } else { rueck.textContent = `Leider falsch. Richtig war: ${a.loesung}. Hier kommt eine neue Aufgabe.`; rueck.className = "fr-aufg-rueck schlecht"; }
    zeigen();
  };
  const zeigen = () => {
    const a = aufgabeNeu();
    stand.textContent = `Aufgabe ${geloest + 1} von ${anzahl} · ${a.fach} · ${a.thema}`; frage.textContent = a.frage; antwort.innerHTML = "";
    if (a.opts) antwort.append(...a.opts.map(o => h("button", { class: "fr-knopf", on: { click: () => pruefen(a, o) } }, o)));
    else {
      const ein = h("input", { class: "fr-eingabe fr-aufg-ein", type: "text", inputmode: a.zahl ? "decimal" : "text", autocomplete: "off", spellcheck: "false", "aria-label": "Deine Antwort" });
      ein.addEventListener("keydown", e => { if (e.key === "Enter") pruefen(a, ein.value); });
      antwort.append(ein, h("button", { class: "fr-knopf", on: { click: () => pruefen(a, ein.value) } }, "Prüfen"));
      setTimeout(() => ein.focus(), 30);
    }
  };
  const ov = dialog("Gratis spielen", h("div", { class: "fr-aufgaben" },
    h("p", {}, `Löse ${anzahl} Aufgaben richtig. Dann ist die Partie gratis.`), rueck, stand, frage, antwort));
  ov.querySelector(".fr-dialog").classList.remove("breit");
  zeigen();
}

/* ---------- Partie nochmals ansehen (Pipo 18.12.2026: Idee 6) ----------
   Jede Partie wird als Startwerte (Decks, Seed) + Liste aller Aktionen gespeichert (tafel.fr.partien, die letzten 5).
   Weil der Regelmotor gleich rechnet, entsteht beim Ansehen genau dieselbe Partie. Bleibt auf dem Gerät. */
let rec = null, replay = null;
const merk = (p, a) => { if (rec && !replay) rec.a.push([p, JSON.parse(JSON.stringify(a))]); };
const partien = () => { try{ const l = JSON.parse(localStorage.getItem("tafel.fr.partien") || "[]"); return Array.isArray(l) ? l : []; }catch(e){ return []; } };
function partieSpeichern(sieg){
  if (!rec || rec.gespeichert || !z) return; rec.gespeichert = true;
  const ich = rec.ich, eintrag = { ...rec, g: z.spieler[1 - ich].name, e: z.ende.sieger == null ? 0 : sieg ? 1 : -1, zug: z.zug, l: [z.spieler[ich].leben, z.spieler[1 - ich].leben] };
  delete eintrag.gespeichert;
  const l = [eintrag, ...partien()].slice(0, 5);
  for (let n = l.length; n > 0; n--){ try{ localStorage.setItem("tafel.fr.partien", JSON.stringify(l.slice(0, n))); break; }catch(e){} }
}
function replayAus(){ if (replay){ clearInterval(replay.uhr); replay = null; } }
function ansehen(p, zurueckNach){
  onlineAus(); replayAus(); clearTimeout(botTimer);
  const start = () => { const q = R.neuesSpiel({ decks: p.d, namen: p.n, seed: p.sd, start: p.st }); R.weiter(q); return q; };
  /* Haltepunkte: nur Aktionen, nach denen etwas im Verlauf steht (reines Weitergeben wird übersprungen) */
  const q = start(), marken = [{ i: 0, log: q.log.length, zug: q.zug }];
  p.a.forEach(([w, a], i) => { const vor = q.log.length; R.aktion(q, w, a); if (q.log.length > vor) marken.push({ i: i + 1, log: q.log.length, zug: q.zug }); });
  if (marken[marken.length - 1].i !== p.a.length) marken.push({ i: p.a.length, log: q.log.length, zug: q.zug });
  ICH = p.ich; BOT = 1 - p.ich; ueben = false; verlauf = []; ratText = ""; warnung = null; auswahl = []; blockWahl = null; zielModus = null; sprechblase = ""; fxStand = null; platz = {};
  replay = { p, marken, m: 0, start, stand: null, standI: 0, uhr: 0 };
  zurueckZiel = () => { replayAus(); (zurueckNach || menue)(); };
  replayGehe(0, true);
  tischAufbauen();
}
function replayGehe(m, still){
  const r = replay; if (!r) return;
  m = Math.max(0, Math.min(r.marken.length - 1, m));
  const ziel = r.marken[m].i;
  if (!r.stand || ziel < r.standI){ r.stand = r.start(); r.standI = 0; }
  for (let i = r.standI; i < ziel; i++) R.aktion(r.stand, r.p.a[i][0], r.p.a[i][1]);
  r.standI = ziel; r.m = m;
  if (still) fxStand = null;
  z = r.stand; zielModus = null; auswahl = [];
  if (!still) zeichneTisch();
}
function replaySteuer(){
  const r = replay, mk = r.marken, m = r.m, vor = m > 0 ? mk[m - 1].log : 0;
  const neu = z.log.slice(vor, mk[m].log).filter(t => !t.startsWith("—")).slice(-3);
  const zugSprung = richtung => { const jetzt = mk[m].zug; let k = m;
    if (richtung > 0){ while (k < mk.length - 1 && mk[k].zug === jetzt) k++; }
    else { while (k > 0 && mk[k - 1].zug === jetzt) k--; if (k === m && k > 0){ const v = mk[k - 1].zug; while (k > 0 && mk[k - 1].zug === v) k--; } }
    stop(); replayGehe(k); };
  const stop = () => { clearInterval(r.uhr); r.uhr = 0; };
  const abspielen = () => { if (r.uhr){ stop(); zeichneTisch(); return; } r.uhr = setInterval(() => { if (!replay || replay.m >= mk.length - 1){ stop(); zeichneTisch(); return; } replayGehe(replay.m + 1); }, 1100); zeichneTisch(); };
  const ende = m >= mk.length - 1, e = r.p.e;
  const text = m === 0 ? "So hat die Partie begonnen. Drück «Weiter», um Schritt für Schritt zu sehen, was passiert ist."
    : ende ? (e === 1 ? "Ende: Du hast gewonnen!" : e === -1 ? "Ende: Du hast verloren." : "Ende: Unentschieden.") : "";
  const knopf = (t, f, an, kl = "") => h("button", { class: "fr-knopf " + kl, disabled: !an, on: { click: f } }, t);
  return h("div", { class: "fr-steuer fr-replay" },
    h("div", { class: "fr-steuertext" }, h("b", {}, `Partie ansehen · Zug ${Math.max(1, mk[m].zug)} · Schritt ${m} von ${mk.length - 1}`)),
    text ? h("div", { class: "fr-steuertext" }, text) : null,
    neu.length && m > 0 ? h("div", { class: "fr-replay-log" }, neu.map(t => h("p", {}, t))) : null,
    h("div", { class: "fr-knoepfe" },
      knopf("|‹", () => { stop(); replayGehe(0); }, m > 0, "klein"),
      knopf("‹ Zug", () => zugSprung(-1), m > 0, "klein"),
      knopf("‹ Zurück", () => { stop(); replayGehe(m - 1); }, m > 0),
      knopf("Weiter ›", () => { stop(); replayGehe(m + 1); }, !ende, "haupt"),
      knopf("Zug ›", () => zugSprung(1), !ende, "klein"),
      knopf("›|", () => { stop(); replayGehe(mk.length - 1); }, !ende, "klein"),
      knopf(r.uhr ? "Pause" : "Abspielen", abspielen, !ende || r.uhr, "klein"),
      knopf("Fertig", () => zurueckZiel && zurueckZiel(), true, "klein")));
}
function partienTeil(){
  const l = partien();
  return h("div", { class: "fr-partien" }, h("h3", {}, "Letzte Partien"),
    l.length ? l.map(p => h("div", { class: "fr-partie" },
      h("span", { class: "fr-partie-e " + (p.e === 1 ? "gut" : p.e === -1 ? "schlecht" : "") }, p.e === 1 ? "Sieg" : p.e === -1 ? "Niederlage" : "Unentschieden"),
      h("span", { class: "fr-partie-t" }, h("b", {}, "gegen " + (p.g || "?")), h("small", {}, `${p.zug} Züge · Leben ${p.l ? p.l.join(" : ") : ""}`)),
      h("button", { class: "fr-knopf klein", on: { click: () => ansehen(p, profil) } }, ic("film"), " Ansehen")))
      : h("p", { class: "fr-hinweis" }, "Noch keine Partie. Nach jeder Partie kannst du sie hier nochmals ansehen."));
}

/* ---------- Abzeichen (Pipo 18.12.2026: Idee 4) ---------- */
const erfolge = () => { try{ return JSON.parse(localStorage.getItem("tafel.fr.erfolge") || "{}") || {}; }catch(e){ return {}; } };
function erfolgZaehlen(sieg){
  if (!z || z.erfolgGezaehlt || !sieg) return; z.erfolgGezaehlt = true;
  const e = erfolge(), plus = k => { e[k] = (e[k] || 0) + 1; };
  if (online) plus("online"); else if (!ueben) plus(botStufe);
  const l = z.spieler[ICH].leben; if (l >= 20) plus("makellos"); if (l <= 3) plus("knapp");
  if (z.zug <= 14) plus("schnell");
  try{ localStorage.setItem("tafel.fr.erfolge", JSON.stringify(e)); }catch(x){}
}
function abzeichenListe(){
  const st = statHolen(), e = erfolge(), al = S.alpha(), alpha = Object.values(al).reduce((a, b) => a + (b > 0 ? 1 : 0), 0);
  const besitz = SAMMEL.filter(k => !k.grund && S.anzahl(k.id) > 0).length;
  const sets = {}; for (const k of SAMMEL) if (!k.grund){ const n = String(k.set || 1); (sets[n] ||= [0, 0])[1]++; if (S.anzahl(k.id) > 0) sets[n][0]++; }
  const setFertig = Object.values(sets).some(([a, b]) => b && a === b);
  const tut = Object.keys(S.tutorialStand()).length, tutAlle = Object.values(LEKTIONEN).reduce((a, l) => a + l.length, 0);
  return [
    ["pokal", "Erster Sieg", "Gewinne deine erste Partie.", st.s >= 1],
    ["pokal", "10 Siege", "Gewinne 10 Partien.", st.s >= 10],
    ["pokal", "50 Siege", "Gewinne 50 Partien.", st.s >= 50],
    ["bot", "Bot Leicht besiegt", "Gewinne gegen den Bot Leicht.", e.leicht > 0],
    ["bot", "Bot Mittel besiegt", "Gewinne gegen den Bot Mittel.", e.mittel > 0],
    ["bot", "Bot Schwer besiegt", "Gewinne gegen den Bot Schwer.", e.schwer > 0],
    ["bot", "Bot Profi besiegt", "Gewinne gegen den Bot Profi.", e.profi > 0],
    ["blitz", "Online-Sieger", "Gewinne eine Partie online.", e.online > 0],
    ["herz", "Ohne Kratzer", "Gewinne mit allen 20 Lebenspunkten.", e.makellos > 0],
    ["flamme", "Ganz knapp", "Gewinne mit 3 oder weniger Lebenspunkten.", e.knapp > 0],
    ["schwerter", "Blitzsieg", "Gewinne in höchstens 14 Zügen.", e.schnell > 0],
    ["sammlung", "Sammler", "Sammle 100 verschiedene Karten.", besitz >= 100],
    ["sammlung", "Grosser Sammler", "Sammle 500 verschiedene Karten.", besitz >= 500],
    ["stern", "Ein ganzes Set", "Sammle alle Karten aus einem Set.", setFertig],
    ["funkeln", "Erste Alpha-Karte", "Ziehe eine Alpha-Karte aus einem Booster.", alpha >= 1],
    ["funkeln", "10 Alpha-Karten", "Sammle 10 verschiedene Alpha-Karten.", alpha >= 10],
    ["decks", "Deckbauer", "Baue 3 eigene Decks.", S.decks().length >= 3],
    ["ueben", "Alle Tutorials", "Schaffe alle Lektionen im Übemodus.", tutAlle > 0 && tut >= tutAlle]
  ];
}
function abzeichenTeil(){
  const l = abzeichenListe(), n = l.filter(x => x[3]).length;
  return h("div", { class: "fr-abzeichen" }, h("h3", {}, `Abzeichen (${n} von ${l.length})`),
    h("div", { class: "fr-abz-raster" }, l.map(([icon, t, s, ok]) => h("div", { class: "fr-abz" + (ok ? " ok" : ""), title: s },
      h("span", { class: "fr-abz-bild" }, ic(icon)), h("b", {}, t), h("small", {}, ok ? "Geschafft!" : s)))));
}

/* ---------- Die Partie ---------- */
if (typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__fr = { get z(){ return z; }, get ich(){ return ICH; }, get warte(){ return online ? online.warte : false; }, tun: a => tun(a), botZug };
let tippOffen = false, fxStand = null, platz = {}, angriffAuf = null, botStufe = "mittel";
const botStufeHolen = () => { try{ const v = localStorage.getItem("tafel.fr.botstufe"); return BOT_STUFEN.some(x => x[0] === v) ? v : "mittel"; }catch(e){ return "mittel"; } };
const botStufeSetzen = v => { try{ localStorage.setItem("tafel.fr.botstufe", v); }catch(e){} };
const teil = (el, k) => { el.dataset.teil = k; return el; };
if (typeof addEventListener !== "undefined") addEventListener("resize", () => { platz = {}; });
let z = null, ueben = false, verlauf = [], modus = null, auswahl = [], blockWahl = null, zielModus = null, botTimer = 0, letzterLog = 0, sprechblase = "";
function neuesSpiel(meinDeck, botDeck, mitLehrer){
  ueben = mitLehrer; sprechStand = null; sprechBis = 0; verlauf = []; ratText = ""; warnung = null; auswahl = []; blockWahl = null; zielModus = null; letzterLog = 0; sprechblase = ""; fxStand = null; platz = {};
  onlineAus(); replayAus(); ICH = 0; BOT = 1;
  botStufe = botStufeHolen();
  const namen = [spitzname() || "Du", "Bot " + BOT_STUFEN.find(x => x[0] === botStufe)[1]], sd = 1 + Math.floor(Math.random() * 2147483000);
  z = R.neuesSpiel({ decks: [meinDeck, botDeck], namen, seed: sd });
  rec = { d: [meinDeck.slice(), botDeck.slice()], n: namen, sd, st: null, ich: 0, art: ueben ? "ueben" : "bot", stufe: botStufe, a: [] };
  R.weiter(z);
  zurueckZiel = () => { if (z.ende){ menue(); return; } if (wurzel && wurzel.querySelector(".fr-frage")) return;
    frage("Partie verlassen?", "Wenn du jetzt gehst, zählt die Partie als verloren.", "Verlassen", "Weiterspielen", true).then(ok => { if (ok){ if (!z.ende) tun({ art: "aufgeben" }, true); menue(); } }); };
  notiere("start", "Partie begonnen, " + gegen());
  tischAufbauen();
}
function tischAufbauen(){
  ansicht.innerHTML = "";
  ansicht.append(h("div", { class: "fr-tisch", id: "frTisch" }));
  takt();
}
function takt(){
  clearTimeout(botTimer);
  zeichneTisch();
  if (replay) return;
  if (z.ende){ ende(); return; }
  const wer = z.wahl ? z.wahl.spieler : z.prio;
  if (online){ if (wer === ICH && !z.wahl && !online.warte && autoPassen()) botTimer = setTimeout(() => tun({ art: "passen" }, true), 220); return; }
  if (wer === BOT){ botTimer = setTimeout(botSchritt, z.kette.length ? 700 : 450); return; }
  if (wer === ICH && !z.wahl && autoPassen()) botTimer = setTimeout(() => tun({ art: "passen" }, true), 220);
}
function botSchritt(){
  if (!z || z.ende) return;
  const wer = z.wahl ? z.wahl.spieler : z.prio; if (wer !== BOT) return takt();
  const vor = z.log.length;
  const a = botZugStufe(z, BOT, botStufe) || { art: "passen" };
  merk(BOT, a);
  const f = R.aktion(z, BOT, a);
  if (f){ merk(BOT, { art: "passen" }); R.aktion(z, BOT, { art: "passen" }); }
  if (ueben){ const t = botErklaert(z, z.log.slice(vor), S.lehrerStufe() === "einfach"); if (t) sprechblase = t; }
  takt();
}
/* Priorität automatisch weitergeben, wenn man nichts Sinnvolles tun kann (oder an ruhigen Stellen) */
function autoPassen(){
  if (zielModus) return false;
  const m = R.moeglich(z, ICH);
  if (!m.length) return true;
  if (alleSchritte()) return false;
  const mein = z.aktiv === ICH, s = z.schritt;
  if (z.kette.length) return z.kette[z.kette.length - 1].kontrolle === ICH;   /* eigener Zauber: Gegner darf antworten */
  if (mein && (s === "haupt1" || s === "haupt2")) return false;
  const nurSpontan = m.every(x => x.art === "faehigkeit" || R.def(z.obj[x.id]).typ === "spontan" || (R.def(z.obj[x.id]).kw || []).includes("blitzauftritt"));
  if (!nurSpontan) return false;
  if (s === "blocker" && z.kampf && Object.keys(z.kampf.angreifer).length) return false;
  if (!mein && (s === "ende" || (s === "angreifer" && z.kampf && Object.keys(z.kampf.angreifer).length))) return false;
  return true;
}
let warnung = null, ratText = "";
function tun(a, auto = false){
  if (!z || replay) return;
  /* Trainer: vor dem Weitergehen warnen, wenn man etwas Wichtiges vergisst (zweiter Klick geht trotzdem weiter) */
  if (!auto && ueben && a.art === "passen" && !z.kette.length && z.aktiv === ICH && /^haupt/.test(z.schritt)){
    const w = vergessen();
    if (w && warnung !== w){ warnung = w; sprechblase = ""; ratText = w + " Drück nochmals «" + weiterText() + "», wenn du trotzdem weiter willst."; zeichneTisch(); return; }
  }
  warnung = null;
  if (online){
    if (online.warte) return;
    const f = R.aktion(R.kopie(z), ICH, a);           /* zuerst prüfen, dann senden; angewendet wird, was zurückkommt */
    if (f){ meldung(f); return; }
    online.warte = true;
    zielModus = null; auswahl = []; blockWahl = null;
    O.senden(online.code, online.a, ICH, a).catch(e => { console.warn(e); online.warte = false; meldung("Keine Verbindung. Versuch es nochmals."); zeichneTisch(); });
    zeichneTisch(); return;
  }
  const rat = !auto && ueben ? trainerRat(a) : "";
  if (!auto && ueben){ const k = R.kopie(z); k._rn = rec ? rec.a.length : 0; verlauf.push(k); }
  if (verlauf.length > 40) verlauf.shift();
  merk(ICH, a);
  const f = R.aktion(z, ICH, a);
  if (f){ if (!auto && ueben) verlauf.pop(); meldung(f); }
  zielModus = null; auswahl = []; blockWahl = null; sprechblase = ""; ratText = f ? "" : rat; tippOffen = false;
  takt();
}
/* Was hat man vergessen, bevor man die Hauptphase verlässt? */
function vergessen(){
  const m = R.moeglich(z, ICH);
  if (m.some(x => x.art === "spielen" && R.def(z.obj[x.id]).typ === "quelle")) return "Halt! Du hast in diesem Zug noch keine Quelle gelegt. Quellen geben dir mehr Kraft für spätere Züge.";
  const v = botZug(z, ICH);
  if (v && v.art === "spielen" && R.def(z.obj[v.id]).typ === "wesen" && z.schritt === "haupt2") return `Du könntest noch ${R.def(z.obj[v.id]).name} spielen. Unbenutzte Kraft verfällt am Ende des Zuges.`;
  return null;
}
/* Rückmeldung zum eigenen Zug: Vergleich mit dem, was der Trainer gemacht hätte */
function trainerRat(a){
  const v = botZug(z, ICH); if (!v) return "";
  const nm = id => R.def(z.obj[id]).name;
  const w = z.wahl;
  if (w && w.art === "angriff"){
    const ich = new Set(a.ids || []), er = new Set(v.ids || []);
    const zuviel = [...ich].filter(id => !er.has(id)), zuwenig = [...er].filter(id => !ich.has(id));
    if (!zuviel.length && !zuwenig.length) return ich.size ? "Gut angegriffen!" : "";
    let t = "";
    for (const id of zuviel){
      const w2 = R.werte(z, id);
      const killer = z.feld.find(b => z.obj[b].kontrolle === BOT && R.istWesen(z, b) && !z.obj[b].getappt && (R.werte(z, b).kraft >= w2.ausdauer || R.hat(z, b, "giftzahn")) && !(w2.kw.has("fliegen") && !R.hat(z, b, "fliegen") && !R.hat(z, b, "netz")));
      t += killer ? `Vorsicht: ${nm(id)} kann von ${nm(killer)} geblockt und zerstört werden. ` : `${nm(id)} anzugreifen ist riskant. `;
    }
    if (zuwenig.length) t += `${zuwenig.map(nm).join(", ")} hätte${zuwenig.length > 1 ? "n" : ""} gefahrlos angreifen können. `;
    return "Trainer: " + t;
  }
  if (w && w.art === "block"){
    const ich = a.block || {}, er = v.block || {};
    const ein = Object.keys(z.kampf.angreifer).reduce((s, id) => s + Math.max(0, R.werte(z, id).kraft), 0);
    if (!Object.keys(ich).length && ein >= z.spieler[ICH].leben) return "Achtung! Ohne Blocken verlierst du alle Lebenspunkte.";
    for (const [b, an] of Object.entries(ich)){
      const bw = R.werte(z, b), aw = R.werte(z, an);
      if (aw.kraft >= bw.ausdauer && bw.kraft < aw.ausdauer && !bw.kw.has("giftzahn")) return `Trainer: ${nm(b)} stirbt beim Blocken, ohne ${nm(an)} zu zerstören. Das lohnt sich nur, wenn du sonst zu viel Schaden bekommst.`;
    }
    const gut = Object.entries(er).filter(([b, an]) => ich[b] !== an && R.werte(z, b).kraft >= R.werte(z, an).ausdauer && R.werte(z, an).kraft < R.werte(z, b).ausdauer);
    if (gut.length) return `Trainer: ${nm(gut[0][0])} hätte ${nm(gut[0][1])} blocken und zerstören können, ohne selbst zu sterben.`;
    return Object.keys(ich).length ? "Gut geblockt!" : "";
  }
  if (a.art === "spielen" && v.art === "spielen" && a.id !== v.id && R.def(z.obj[a.id]).typ !== "quelle"){
    const d = R.def(z.obj[a.id]);
    if (d.typ === "wesen" && R.def(z.obj[v.id]).typ === "quelle") return "Tipp: Lege zuerst deine Quelle, dann hast du mehr Kraft.";
  }
  if (a.art === "spielen" && a.ziele && a.ziele.length){
    const t = a.ziele[0];
    const d = R.def(z.obj[a.id]);
    const schlecht = (d.wirkung || []).some(x => ["schaden", "zerstoeren", "zurueck", "verbannen"].includes(x.op)) && typeof t === "string" && z.obj[t].kontrolle === ICH;
    if (schlecht) return `Huch, du triffst dein eigenes Wesen (${nm(t)})! Mit «Zug zurück» kannst du das rückgängig machen.`;
    const s = (d.wirkung || []).find(x => x.op === "schaden");
    if (s && typeof t === "string" && R.werte(z, t).ausdauer - z.obj[t].schaden > s.n) return `Trainer: ${nm(t)} hält ${R.werte(z, t).ausdauer - z.obj[t].schaden} Schaden aus, ${d.name} macht nur ${s.n}. Es überlebt.`;
  }
  return "";
}
function zurueck(){
  if (!verlauf.length) return;
  z = verlauf.pop(); if (rec && z._rn != null) rec.a.length = z._rn; fxStand = null; zielModus = null; auswahl = []; blockWahl = null; sprechblase = "Zug zurückgenommen."; takt();
}
let meldTimer = 0;
function meldung(t){
  let m = wurzel.querySelector(".fr-meldung"); if (!m){ m = h("div", { class: "fr-meldung" }); wurzel.append(m); }
  m.textContent = t; m.classList.add("an"); clearTimeout(meldTimer); meldTimer = setTimeout(() => m.classList.remove("an"), Math.max(2600, t.length * 55));
}

/* Klick auf eine Karte (Hand oder Feld) */
function klick(id){
  if (!z || z.ende || replay) return;
  const o = z.obj[id]; if (!o) return;
  const w = z.wahl;
  if (zielModus){ zielGewaehlt(id); return; }
  if (w && w.spieler === ICH){
    if (w.art === "angriff"){ if (R.istGefaehrte(z, id) && o.kontrolle !== ICH){ angriffAuf = angriffAuf === id ? null : id; zeichneTisch(); return; }
      if (R.kannAngreifen(z, ICH, id)){ auswahl = auswahl.includes(id) ? auswahl.filter(x => x !== id) : auswahl.concat(id); zeichneTisch(); } return; }
    if (w.art === "block"){
      if (o.kontrolle === ICH && R.istWesen(z, id) && !o.getappt){ blockWahl = blockWahl === id ? null : id; modus = modus || {}; zeichneTisch(); return; }
      if (z.kampf && z.kampf.angreifer[id] && blockWahl){
        modus = modus || {}; modus.block = modus.block || {};
        if (modus.block[blockWahl] === id) delete modus.block[blockWahl];
        else if (R.kannBlocken(z, ICH, blockWahl, id)) modus.block[blockWahl] = id; else meldung("Dieses Wesen kann den Angreifer nicht blocken (Fliegen?).");
        blockWahl = null; zeichneTisch(); }
      return; }
    if (w.art === "unterlegen" || w.art === "abwerfen"){ if (z.spieler[ICH].hand.includes(id)){ auswahl = auswahl.includes(id) ? auswahl.filter(x => x !== id) : auswahl.length < w.n ? auswahl.concat(id) : auswahl; zeichneTisch(); } return; }
    if (w.art === "opfern"){ if (o.kontrolle === ICH && R.istWesen(z, id)) tun({ art: "wahl", id }); return; }
    return;
  }
  if (z.prio !== ICH) { zoom(id); return; }
  if (o.zone === "hand" && o.besitzer === ICH){
    if (!R.kannSpielen(z, ICH, id)){ zoom(id); meldung(warumNicht(id)); return; }
    const d = R.def(o), arten = R.zielArten(d).concat(d.typ === "bann" && d.anlegen ? [d.anlegen] : []);
    if (!arten.length) return tun({ art: "spielen", id });
    zielModus = { art: "spielen", id, arten, ziele: [] }; zeichneTisch(); return;
  }
  if (o.zone === "feld" && o.kontrolle === ICH){
    const f = R.faehigkeiten(z, ICH, id);
    if (!f.length){ zoom(id); return; }
    const d = R.def(o);
    const waehle = nr => { const fa = d.faehig[nr], arten = fa.ausruesten ? ["wesen_eigen"] : R.zielArten(fa);
      if (!arten.length) return tun({ art: "faehigkeit", id, nr });
      zielModus = { art: "faehigkeit", id, nr, arten, ziele: [] }; zeichneTisch(); };
    if (f.length === 1) return waehle(f[0]);
    /* mehrere Fähigkeiten (z. B. ein Gefährte): auswählen lassen */
    const ov = dialog(d.name, h("div", { class: "fr-faehigwahl" }, f.map(nr => { const fa = d.faehig[nr];
      return h("button", { class: "fr-knopf fr-faehigknopf", on: { click: () => { ov.remove(); waehle(nr); } } },
        h("b", {}, fa.name || "Fähigkeit"), h("span", { html: textHTML(fa.text || "") })); })));
    return;
  }
  zoom(id);
}
function warumNicht(id){
  const d = R.def(z.obj[id]);
  if (d.typ === "quelle") return z.spieler[ICH].quellen ? "Du hast in diesem Zug schon eine Quelle gelegt." : "Quellen nur in deiner Hauptphase, wenn die Kette leer ist.";
  const spontan = d.typ === "spontan" || (d.kw || []).includes("blitzauftritt");
  if (!spontan && !(z.aktiv === ICH && /^haupt/.test(z.schritt) && !z.kette.length)) return "Diese Karte geht nur in deiner Hauptphase, wenn die Kette leer ist.";
  if (!R.kannBezahlen(z, ICH, d.kosten)) return "Du hast nicht genug Kraft (ungetappte Quellen) dafür.";
  return "Es gibt kein gültiges Ziel.";
}
function zielGewaehlt(t){
  const m = zielModus, art = m.arten[m.ziele.length];
  if (!R.zielOk(z, art, t, ICH, m.id) || m.ziele.includes(t)){ meldung("Das ist kein gültiges Ziel."); return; }
  m.ziele.push(t);
  if (m.ziele.length < m.arten.length){ zeichneTisch(); return; }
  if (m.art === "ausloeser") return tun({ art: "wahl", ziele: m.ziele });
  tun(m.art === "spielen" ? { art: "spielen", id: m.id, ziele: m.ziele } : { art: "faehigkeit", id: m.id, nr: m.nr, ziele: m.ziele });
}
const ZIEL_NAME = { wesen: "ein Wesen", wesen_gegner: "ein Wesen des Gegners", wesen_eigen: "eines deiner Wesen", spieler: "einen Spieler", beliebig: "ein Wesen oder einen Spieler",
  zauber: "einen Zauber auf der Kette", nichtwesenzauber: "einen Zauber (kein Wesen) auf der Kette", wesenzauber: "einen Wesenzauber", bann_geraet: "einen Bann oder ein Gerät", wesen_angreifend: "ein angreifendes Wesen" };

/* ---------- Tisch zeichnen ---------- */
/* Spieltisch «Arena» (Pipo 19.12.2026: «so ähnlich wie du kannst»): eigene Porträts, eigene Sprüche des Gegners, Deck-Stapel */
const BOT_TIER = { leicht: "hund", mittel: "fuchs", schwer: "baer", profi: "drache" };
/* Pipo 19.12.: «dieses Logo will ich irgendwo selbst wählen» → eigenes Bild im Profil oder am Tisch antippen (tafel.fr.bild) */
const eigenesBild = () => { try{ const v = localStorage.getItem("tafel.fr.bild"); return TIERBILD[v] ? v : "eule"; }catch(e){ return "eule"; } };
const portraitBild = p => TIERBILD[p === ICH ? eigenesBild() : online ? "katze" : (BOT_TIER[botStufe] || "fuchs")] || "";
function bildWahl(nachher){
  const el = h("div", { class: "fr-bildwahl" });
  const malen = () => { el.innerHTML = ""; const jetzt = eigenesBild();
    for (const k of Object.keys(TIERBILD)) el.append(h("button", { class: "fr-portrait" + (k === jetzt ? " an" : ""), type: "button", title: "Dieses Bild nehmen", html: TIERBILD[k],
      on: { click: () => { try{ localStorage.setItem("tafel.fr.bild", k); }catch(e){} malen(); if (nachher) nachher(); } } })); };
  malen(); return el;
}
function bildDialog(){ const ov = dialog("Dein Bild", bildWahl(() => { ov.remove(); zeichneTisch(); })); }
const SPRUCH = {
  dran: ["Jetzt bin ich dran!", "Pass gut auf!", "Mal sehen, was ich ziehe.", "Ich habe einen Plan.", "Hmm, was mache ich jetzt?"],
  treffer: ["Das hat gesessen!", "Hihi, erwischt!", "Ein Punkt für mich!", "Das war mein Lieblingszug."],
  autsch: ["Autsch!", "Gut gemacht, das tat weh.", "Na warte!", "Nicht schlecht!"],
  sieg: ["Gutes Spiel!", "Danke fürs Spielen!"]
};
let sprechStand = null, sprechText = "", sprechNr = 0, sprechBis = 0;
function sprueche(){
  if (online || replay || !z) return "";
  const jetzt = { zug: z.zug, aktiv: z.aktiv, ich: z.spieler[ICH].leben, bot: z.spieler[BOT].leben, ende: !!z.ende };
  const a = sprechStand; sprechStand = jetzt;
  let art = null;
  if (a){
    if (jetzt.ende && !a.ende) art = "sieg";
    else if (jetzt.ich < a.ich) art = "treffer";
    else if (jetzt.bot < a.bot) art = "autsch";
    else if (jetzt.aktiv === BOT && (a.aktiv !== BOT || a.zug !== jetzt.zug)) art = "dran";
  }
  if (art){ const l = SPRUCH[art]; sprechText = l[(z.zug + z.log.length) % l.length]; sprechNr++; sprechBis = Date.now() + 3800; }
  return Date.now() < sprechBis ? sprechText : "";
}
function deckZeigen(){
  /* Die eigene Deckliste (alle eigenen Karten der Partie), nach Name geordnet: verrät nicht die Reihenfolge */
  const ids = Object.keys(z.obj).filter(id => z.obj[id].besitzer === ICH && !R.def(z.obj[id]).token)
    .sort((x, y) => R.def(z.obj[x]).name.localeCompare(R.def(z.obj[y]).name, "de"));
  const ov = dialog("Dein Deck · " + ids.length + " Karten", h("div", { class: "fr-deckfaecher" }, ids.map((id, i) => {
    const d = R.def(z.obj[id]), el = karte(d); el.style.setProperty("--i", i); el.addEventListener("click", () => zoomDef(d)); return el; })));
  ov.querySelector(".fr-dialog").append(h("div", { class: "fr-deckfertig" }, h("button", { class: "fr-knopf haupt", on: { click: () => ov.remove() } }, "Fertig")));
}

function zeichneTisch(){
  const t = document.getElementById("frTisch"); if (!t || !z) return;
  if (z.wahl && z.wahl.spieler === ICH && z.wahl.art === "ausloeserziel" && !zielModus)
    zielModus = { art: "ausloeser", id: z.wahl.ausl.quelle, arten: R.zielArten(z.wahl.ausl.t), ziele: [] };
  const ziele = zielModus ? new Set(R.zielOptionen(z, zielModus.arten[zielModus.ziele.length], ICH, zielModus.id).filter(x => typeof x === "string")) : null;
  const spielerZiel = zielModus ? R.zielOptionen(z, zielModus.arten[zielModus.ziele.length], ICH, zielModus.id).filter(x => typeof x === "number") : [];
  const stufe = S.lehrerStufe();
  const lt = !ueben ? null : stufe === "einfach" ? tippEinfach(z) : stufe === "profi" && !tippOffen ? null : tipp(z);
  const tippIds = new Set(lt && lt.ids || []);
  const spielbar = new Set(R.moeglich(z, ICH).map(x => x.id));
  const w = z.wahl && z.wahl.spieler === ICH ? z.wahl : null;
  const angriffMoeglich = w && w.art === "angriff" ? new Set(z.feld.filter(id => R.kannAngreifen(z, ICH, id))) : null;
  const block = (modus && modus.block) || {};

  const feldKarte = (id) => {
    const o = z.obj[id], d = R.def(o);
    const el = karte(d, { o, z });
    el.classList.add("fr-feldkarte"); el.dataset.oid = id;
    if (o.getappt) el.classList.add("getappt");
    if (o.neu && d.typ === "wesen" && R.einsatzschwach(z, id) && o.kontrolle === z.aktiv) el.classList.add("neu");
    if (z.kampf && z.kampf.angreifer[id]) el.classList.add("greift");
    if (z.kampf && z.kampf.blocker[id]) el.classList.add("blockt");
    if (ziele && ziele.has(id)) el.classList.add("ziel");
    if (zielModus && zielModus.ziele.includes(id)) el.classList.add("gewaehlt");
    if (angriffMoeglich && angriffMoeglich.has(id)) el.classList.add("waehlbar");
    if (w && w.art === "angriff" && auswahl.includes(id)) el.classList.add("gewaehlt", "greift");
    if (w && w.art === "angriff" && angriffAuf === id) el.classList.add("ziel");
    if (o.genutzt === z.zug && R.istGefaehrte(z, id)) el.classList.add("fr-gef-genutzt");
    if (w && w.art === "block"){
      if (blockWahl === id) el.classList.add("gewaehlt");
      if (block[id]) el.classList.add("blockt");
      if (o.kontrolle === ICH && R.istWesen(z, id) && !o.getappt) el.classList.add("waehlbar");
      if (blockWahl && z.kampf.angreifer[id] && R.kannBlocken(z, ICH, blockWahl, id)) el.classList.add("ziel");
    }
    if (!w && !zielModus && o.kontrolle === ICH && spielbar.has(id)) el.classList.add("spielbar");
    if (tippIds.has(id)) el.classList.add("tipp");
    const paarNr = paarNummer(id, block); if (paarNr) el.append(h("span", { class: "fr-paar" }, paarNr));
    if (o.an && z.obj[o.an]) el.append(h("span", { class: "fr-an" }, "an " + R.def(z.obj[o.an]).name));
    el.addEventListener("click", () => klick(id));
    return h("div", { class: "fr-slot" + (o.getappt ? " getappt" : "") + (R.def(o).typ === "quelle" ? " q" : "") }, el);
  };
  const seite = p => {
    const quellen = z.feld.filter(id => z.obj[id].kontrolle === p && R.def(z.obj[id]).typ === "quelle");
    const rest = z.feld.filter(id => z.obj[id].kontrolle === p && R.def(z.obj[id]).typ !== "quelle");
    const wesen = rest.filter(id => R.istWesen(z, id) || R.istGefaehrte(z, id)), andere = rest.filter(id => !R.istWesen(z, id) && !R.istGefaehrte(z, id));
    const reihe = (ids, kl) => h("div", { class: "fr-reihe " + kl }, ids.map(feldKarte));
    return h("div", { class: "fr-seite-feld fr-p" + p }, p === BOT ? [reihe(quellen.concat(andere), "fr-r-quellen"), reihe(wesen, "fr-r-wesen")] : [reihe(wesen, "fr-r-wesen"), reihe(quellen.concat(andere), "fr-r-quellen")]);
  };
  const info = p => {
    const sp = z.spieler[p];
    const el = h("div", { class: "fr-info fr-p" + p + (z.aktiv === p ? " aktiv" : "") + (spielerZiel.includes(p) ? " ziel" : "") + (zielModus && zielModus.ziele.includes(p) ? " gewaehlt" : "") },
      h("i", { class: "fr-portrait" + (p === ICH && !replay ? " waehlbar" : ""), title: p === ICH ? "Bild wählen" : "", html: portraitBild(p), on: p === ICH && !replay ? { click: e => { e.stopPropagation(); bildDialog(); } } : {} }),
      h("b", { class: "fr-name" }, p === ICH ? "Du" : gegnerName()),
      h("span", { class: "fr-leben", title: "Lebenspunkte" }, ic("herz"), " " + sp.leben),
      h("button", { class: "fr-stapel", type: "button", title: "Karten im Deck", on: { click: e => { e.stopPropagation(); if (p === ICH) deckZeigen(); } } },
        h("span", { class: "fr-rueckseite" }), h("span", { class: "fr-rueckseite" }), h("b", {}, String(sp.deck.length))),
      h("button", { class: "fr-ablageknopf", title: "Ablage ansehen", on: { click: e => { e.stopPropagation(); stapelZeigen(sp.ablage, p === ICH ? "Deine Ablage" : "Ablage von " + gegnerName()); } } }, "Ablage " + sp.ablage.length),
      p === BOT ? h("span", { title: "Karten auf der Hand" }, "Hand " + sp.hand.length) : null,
      vorratText(sp.vorrat));
    if (spielerZiel.includes(p)) el.addEventListener("click", () => zielGewaehlt(p));
    if (p === BOT){ const sp2 = sprueche(); if (sp2) el.append(h("span", { class: "fr-sprech", style: `animation-delay:-${3800 - (sprechBis - Date.now())}ms` }, sp2)); }
    return el;
  };
  const botHand = h("div", { class: "fr-bothand" }, z.spieler[BOT].hand.map(() => h("div", { class: "fr-rueckseite" })));
  const kette = h("div", { class: "fr-kette" }, z.kette.map((k, i) => {
    const d = k.art === "zauber" ? R.def(z.obj[k.id]) : KARTEN[k.karte];
    const el = karte(d); el.classList.add("fr-kettenkarte", "fr-p" + k.kontrolle); if (k.art === "zauber") el.dataset.oid = k.id;
    if (k.art !== "zauber") el.append(h("span", { class: "fr-fae" }, "Fähigkeit"));
    if (ziele && k.art === "zauber" && ziele.has(k.id)) { el.classList.add("ziel"); el.addEventListener("click", () => zielGewaehlt(k.id)); }
    else el.addEventListener("click", () => zoomDef(d));
    return el;
  }));
  const sListe = R.SCHRITTE.filter(s => s !== "enttappen" && s !== "aufraeumen"), sJetzt = sListe.indexOf(z.schritt);
  const schritte = h("div", { class: "fr-schritte", "data-name": "Phase: " + (R.SCHRITT_NAME[z.schritt] || "") }, sListe.map((s, i) =>
    h("span", { class: (z.schritt === s ? "an " : i < sJetzt ? "vorbei " : "") + (s === "erstschaden" ? "fr-klein" : ""), title: R.SCHRITT_NAME[s] }, KURZ[s])));
  const hand = h("div", { class: "fr-hand", style: `--n:${z.spieler[ICH].hand.length}` }, z.spieler[ICH].hand.map(id => {
    const o = z.obj[id], el = karte(R.def(o));
    el.classList.add("fr-handkarte"); el.dataset.oid = id;
    if (spielbar.has(id) && !w && !zielModus) el.classList.add("spielbar");
    if (auswahl.includes(id)) el.classList.add("gewaehlt");
    if (tippIds.has(id)) el.classList.add("tipp");
    el.addEventListener("click", () => klick(id));
    /* Pipo 18.12.2026: «hier will ich die Karte vor dem Weglegen noch ansehen können»: Lupe auf jeder Handkarte = gross ansehen */
    el.append(h("button", { class: "fr-lupe", type: "button", title: "Karte gross ansehen", "aria-label": "Karte gross ansehen",
      on: { click: e => { e.stopPropagation(); e.preventDefault(); zoom(id); }, pointerdown: e => e.stopPropagation() } }, ic("lupe")));
    return el;
  }));
  /* Animationen: alten Stand (mit Positionen der alten Karten) merken */
  const altFx = fxStand;
  if (altFx){ const r = FX.merken(z, t); altFx.rects = r.rects; altFx.knoten = r.knoten; }
  t.innerHTML = "";
  t.classList.add("arena");
  t.append(
    h("div", { class: "fr-oben" }, info(BOT), botHand, h("div", { class: "fr-werkzeug" },
      h("button", { class: "fr-knopf klein", title: "Ton an oder aus", on: { click: () => { FX.tonSetzen(!FX.tonAn()); zeichneTisch(); } } }, ic(FX.tonAn() ? "ton" : "stumm")),
      ueben ? h("button", { class: "fr-knopf klein", disabled: !verlauf.length, on: { click: zurueck } }, "↶ Zug zurück") : null,
      /* Pipo 19.12.: Verlauf «erst am Schluss nach dem Match» */
      z.ende || replay ? h("button", { class: "fr-knopf klein", on: { click: logZeigen } }, "Verlauf") : null,
      replay ? null : h("button", { class: "fr-knopf klein", on: { click: () => frage("Aufgeben?", "Willst du diese Partie wirklich aufgeben?", "Aufgeben", "Weiterspielen", true).then(ok => { if (ok) tun({ art: "aufgeben" }, true); }) } }, "Aufgeben"))),
    teil(seite(BOT), "bot"),
    h("div", { class: "fr-mitte", "data-teil": "mitte" }, kette, (() => { const st = steuerung(lt); st.prepend(schritte); return st; })()),
    teil(seite(ICH), "ich"),
    h("div", { class: "fr-unten" }, info(ICH)),
    teil(hand, "hand"));
  /* Handy: Phasenleiste ist eine Zeile zum Wischen, die aktuelle Phase steht in der Mitte (nur die Leiste scrollt, nie die Seite) */
  { const sa = schritte.querySelector(".an"); if (sa && schritte.scrollWidth > schritte.clientWidth) schritte.scrollLeft = sa.offsetLeft - (schritte.clientWidth - sa.offsetWidth) / 2; }
  /* Platz halten: kein Bereich wird während der Partie wieder kleiner, damit darunter nichts hoch- und runterspringt */
  for (const el of t.children){
    const k = el.dataset.teil; if (!k) continue;
    if (platz[k]) el.style.minHeight = platz[k] + "px";
    platz[k] = Math.max(platz[k] || 0, el.offsetHeight);
  }
  try{ FX.abspielen(altFx, z, t, { ich: ICH, karteEl: d => karte(d, { gross: true }), def: R.def, ebene: wurzel }); }catch(e){ console.warn(e); }
  fxStand = FX.merken(z, t);
}
const KURZ = { versorgung: "Versorgung", ziehen: "Ziehen", haupt1: "Haupt 1", kampfbeginn: "Kampf", angreifer: "Angriff", blocker: "Blocken", erstschaden: "Erstschlag", schaden: "Schaden", kampfende: "Kampfende", haupt2: "Haupt 2", ende: "Ende" };
function vorratText(v){ const t = Object.entries(v).filter(([, n]) => n > 0); return t.length ? h("span", { class: "fr-vorrat", html: t.map(([f, n]) => sym(f).repeat(n)).join("") }) : null; }
function paarNummer(id, block){
  if (!z.kampf) return null;
  const an = Object.keys(z.kampf.angreifer);
  const zuord = Object.assign({}, z.kampf.blocker, block);
  if (z.kampf.angreifer[id]){ const i = an.indexOf(id); return Object.values(zuord).includes(id) ? String(i + 1) : null; }
  if (zuord[id]) return String(an.indexOf(zuord[id]) + 1);
  return null;
}
function steuerung(lt){
  if (replay) return replaySteuer();
  const box = h("div", { class: "fr-steuer" });
  const w = z.wahl && z.wahl.spieler === ICH ? z.wahl : null;
  let text = "", knoepfe = [], zielChips = null;
  if (zielModus){
    const art = zielModus.arten[zielModus.ziele.length];
    text = `Wähle ${ZIEL_NAME[art] || "ein Ziel"}.`;
    if (zielModus.art !== "ausloeser") knoepfe.push(h("button", { class: "fr-knopf", on: { click: () => { zielModus = null; zeichneTisch(); } } }, "Abbrechen"));
  } else if (w){
    if (w.art === "mulligan"){ text = `Deine Starthand (${z.spieler[ICH].hand.length} Karten). Behalten oder Mulligan (neu ziehen, dafür später eine Karte weniger)?`;
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => tun({ art: "wahl", mulligan: false }) } }, "Behalten"),
        h("button", { class: "fr-knopf", on: { click: () => tun({ art: "wahl", mulligan: true }) } }, "Mulligan")); }
    else if (w.art === "unterlegen" || w.art === "abwerfen"){ text = w.art === "unterlegen" ? `Wähle ${w.n} Karte(n) aus deiner Hand, die unter dein Deck kommen. Mit der Lupe siehst du eine Karte gross.` : `Zu viele Karten auf der Hand: wirf ${w.n} ab. Mit der Lupe siehst du eine Karte gross.`;
      knoepfe.push(h("button", { class: "fr-knopf haupt", disabled: auswahl.length !== w.n, on: { click: () => tun({ art: "wahl", ids: auswahl }) } }, `Bestätigen (${auswahl.length}/${w.n})`)); }
    else if (w.art === "angriff"){
      const gef = z.feld.filter(id => R.istGefaehrte(z, id) && z.obj[id].kontrolle !== ICH);
      if (angriffAuf && !gef.includes(angriffAuf)) angriffAuf = null;
      text = gef.length ? "Wähle deine Angreifer (antippen). Wen greifst du an?" : "Wähle deine Angreifer (antippen).";
      if (gef.length) zielChips = (h("div", { class: "fr-chips fr-angriffziel" },
        h("button", { class: "fr-chip" + (!angriffAuf ? " an" : ""), on: { click: () => { angriffAuf = null; zeichneTisch(); } } }, gegnerName()),
        ...gef.map(id => h("button", { class: "fr-chip" + (angriffAuf === id ? " an" : ""), on: { click: () => { angriffAuf = id; zeichneTisch(); } } }, `${R.def(z.obj[id]).name} (Treue ${z.obj[id].treue})`))));
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => { const auf = angriffAuf ? Object.fromEntries(auswahl.map(id => [id, angriffAuf])) : undefined; angriffAuf = null; tun({ art: "wahl", ids: auswahl, auf }); } } },
        auswahl.length ? `Angreifen (${auswahl.length})` : "Nicht angreifen"),
        h("button", { class: "fr-knopf", on: { click: () => { auswahl = z.feld.filter(id => R.kannAngreifen(z, ICH, id)); zeichneTisch(); } } }, "Alle")); }
    else if (w.art === "block"){ const b = (modus && modus.block) || {};
      text = blockWahl ? "Jetzt den Angreifer antippen, den es blocken soll." : "Tippe eines deiner Wesen und dann einen Angreifer, um zu blocken.";
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => { const block = Object.assign({}, b); modus = null; tun({ art: "wahl", block }); } } }, Object.keys(b).length ? `Blocken (${Object.keys(b).length})` : "Nicht blocken")); }
    else if (w.art === "opfern") text = "Wähle eines deiner Wesen zum Opfern.";
  } else if (z.prio === ICH){
    text = z.kette.length ? "Etwas liegt auf der Kette. Antworten oder auflösen lassen?" : `${z.aktiv === ICH ? "Dein Zug" : "Zug von " + gegnerName()}: ${R.SCHRITT_NAME[z.schritt]}`;
    knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => tun({ art: "passen" }) } }, z.kette.length ? "Auflösen" : weiterText()));
  } else text = online ? (online.still ? `${gegnerName()} antwortet seit über 2 Minuten nicht. Du kannst warten oder die Partie verlassen.` : `${gegnerName()} ist dran …`) : "Der Bot ist dran …";
  box.append(h("div", { class: "fr-steuertext" }, text), zielChips || "", h("div", { class: "fr-knoepfe" }, knoepfe));
  if (lt || sprechblase) box.append(h("div", { class: "fr-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }),
    h("div", {}, ratText ? h("p", { class: "fr-rat" }, ratText) : null, sprechblase ? h("p", { class: "fr-bot" }, sprechblase) : null, lt ? h("p", { class: S.lehrerStufe() === "einfach" ? "fr-einfach" : "" }, lt.text) : null)));
  else if (ueben && S.lehrerStufe() === "profi" && !tippOffen) box.append(h("div", { class: "fr-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }),
    h("div", {}, ratText ? h("p", { class: "fr-rat" }, ratText) : null, h("button", { class: "fr-knopf klein", on: { click: () => { tippOffen = true; zeichneTisch(); } } }, ic("tipp"), " Tipp zeigen"))));
  return box;
}
function weiterText(){
  const s = z.schritt, mein = z.aktiv === ICH;
  if (mein && s === "haupt1") return "Weiter zum Kampf";
  if (mein && s === "haupt2") return "Zug beenden";
  return "Weiter";
}
const LEHRER_SVG = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#f3ead8" stroke="#1d1a17" stroke-width="2"/><circle cx="30" cy="26" r="11" fill="#f1d3b6" stroke="#1d1a17" stroke-width="2"/><path d="M16 52 q14 -16 28 0" fill="#5e7fa6" stroke="#1d1a17" stroke-width="2"/><circle cx="26" cy="25" r="3" fill="none" stroke="#1d1a17" stroke-width="1.6"/><circle cx="34" cy="25" r="3" fill="none" stroke="#1d1a17" stroke-width="1.6"/><path d="M29 25h2M26 31q4 3 8 0" stroke="#1d1a17" stroke-width="1.6" fill="none"/><path d="M19 22q2-10 11-10q10 0 11 10q-6-4-11-4q-5 0-11 4z" fill="#8d6748" stroke="#1d1a17" stroke-width="1.6"/></svg>`;

function ende(){
  const t = document.getElementById("frTisch"); if (!t || t.querySelector(".fr-ende")) return;
  statZaehlen(); endeNotieren();
  const sieg = z.ende.sieger === ICH;
  if (sieg) FX.sterne(wurzel || document.body);
  /* Sieg gegen den Bot: ein paar Sterne (Pipo 18.12.) */
  const plus = sieg && !online ? S.siegSterne(ueben ? "ueben" : botStufe) : 0;
  partieSpeichern(sieg); erfolgZaehlen(sieg);
  t.append(h("div", { class: "fr-overlay fr-ende" }, h("div", { class: "fr-dialog" },
    h("h2", {}, z.ende.sieger == null ? "Unentschieden" : sieg ? "Gewonnen!" : "Verloren"),
    h("p", {}, sieg ? "Stark gespielt!" : "Beim nächsten Mal klappt es bestimmt."),
    plus ? h("p", { class: "fr-sieg-sterne" }, ic("stern"), ` +${plus} Stern${plus > 1 ? "e" : ""} für dich!`) : sieg && !online ? h("p", { class: "fr-klein" }, "Heute gibt es keine Sterne mehr für Bot-Partien. Morgen wieder!") : null,
    h("div", { class: "fr-knoepfe" },
      online ? null : h("button", { class: "fr-knopf haupt", on: { click: () => spielWahl(ueben) } }, "Nochmals"),
      online || !ueben ? h("button", { class: "fr-knopf", on: { click: () => rangliste(menue, online ? "online" : "bot") } }, ic("pokal"), " Rangliste") : null,
      rec ? h("button", { class: "fr-knopf", on: { click: () => { const p = partien()[0]; if (p) ansehen(p, menue); } } }, ic("film"), " Nochmals ansehen") : null,
      h("button", { class: "fr-knopf", on: { click: logZeigen } }, "Verlauf"),
      h("button", { class: "fr-knopf", on: { click: menue } }, "Menü")))));
  if (online) onlineErgebnis(t.querySelector(".fr-ende .fr-dialog"));
  else if (sieg && !replay) botRangZaehlen(t.querySelector(".fr-ende .fr-dialog"));
}
function logZeigen(){
  dialog("Verlauf", h("div", { class: "fr-log" }, z.log.slice().reverse().map(l => h("p", { class: l.startsWith("—") ? "fr-logzug" : "" }, l))));
}
function stapelZeigen(ids, titel){
  dialog(titel, ids.length ? h("div", { class: "fr-raster" }, ids.slice().reverse().map(id => { const el = karte(R.def(z.obj[id])); el.addEventListener("click", () => zoomDef(R.def(z.obj[id]))); return el; })) : h("p", {}, "Noch leer."));
}
function dialog(titel, inhalt){
  const ov = h("div", { class: "fr-overlay", on: { click: e => { if (e.target === ov) ov.remove(); } } },
    h("div", { class: "fr-dialog breit" }, h("div", { class: "fr-dialogkopf" }, h("h2", {}, titel), h("button", { class: "fr-knopf klein", on: { click: () => ov.remove() } }, "Schliessen")), inhalt));
  wurzel.append(ov); return ov;
}

/* ---------- Grosse Ansicht einer Karte ---------- */
let zoomEl;
function zoomEinrichten(){
  zoomEl = h("div", { class: "fr-zoom", on: { click: () => zoomEl.classList.remove("an") } }); wurzel.append(zoomEl);
  /* Lange drücken oder rechte Maustaste: Karte gross anzeigen */
  let timer = 0;
  wurzel.addEventListener("contextmenu", e => { const k = e.target.closest(".fr-karte"); if (k){ e.preventDefault(); zoomDef(KARTEN[k.dataset.karte]); } });
  wurzel.addEventListener("pointerdown", e => { const k = e.target.closest(".fr-karte"); if (!k) return; timer = setTimeout(() => { zoomDef(KARTEN[k.dataset.karte]); k.dataset.lang = "1"; }, 480); });
  wurzel.addEventListener("pointerup", () => clearTimeout(timer)); wurzel.addEventListener("pointercancel", () => clearTimeout(timer));
  wurzel.addEventListener("click", e => { const k = e.target.closest(".fr-karte"); if (k && k.dataset.lang){ delete k.dataset.lang; e.stopPropagation(); e.preventDefault(); } }, true);
}
function zoom(id){ const o = z.obj[id]; zoomDef(R.def(o), o); }
/* ---------- Tauschbörse ---------- */
function verschenkenFragen(d){
  const n = S.sammlung()[d.id] || 0, na = S.alpha()[d.id] || 0;
  zoomEl.classList.remove("an");
  const los = async (alpha, knopf) => {
    knopf.disabled = true; knopf.textContent = "Einen Moment …";
    const r = await S.verschenken(d.id, alpha);
    ov.remove();
    if (r.fehler){ meldung(r.fehler); return; }
    notiere("tausch", `Karte verschenkt: ${d.name}${alpha ? " (Alpha)" : ""}`);
    codeZeigen(d, alpha, r.code);
  };
  const knoepfe = [];
  if (n){ const k = h("button", { class: "fr-knopf haupt", on: { click: () => los(false, k) } }, na ? "Normale Karte verschenken" : "Ja, Code erstellen"); knoepfe.push(k); }
  if (na){ const k = h("button", { class: "fr-knopf haupt", on: { click: () => los(true, k) } }, "Alpha-Karte verschenken"); knoepfe.push(k); }
  knoepfe.push(h("button", { class: "fr-knopf", on: { click: () => ov.remove() } }, "Abbrechen"));
  const ov = dialog("Karte verschenken", h("div", { class: "fr-schenkfrage" }, karte(d, { alpha: !n && na }),
    h("div", {}, h("p", {}, `Du bekommst einen Code für «${d.name}». Die Karte verlässt deine Sammlung. Wer den Code eingibt, bekommt sie.`),
      h("p", { class: "fr-hinweis" }, "Jeder Code gilt nur einmal. Solange ihn niemand eingelöst hat, kannst du ihn unter «Tauschen» zurücknehmen."),
      h("div", { class: "fr-knoepfe" }, knoepfe))));
}
function codeZeigen(d, alpha, code){
  const ov = dialog("Dein Karten-Code", h("div", { class: "fr-schenkfrage" }, karte(d, { alpha }),
    h("div", {}, h("p", {}, `Gib diesen Code deinem Tauschpartner. Er tippt ihn unter «Tauschen» ein und bekommt «${d.name}».`),
      h("div", { class: "fr-codegross" }, h("small", {}, "Karten-Code"), h("b", {}, S.codeZeigen(code))),
      h("p", { class: "fr-hinweis" }, "Du findest den Code auch später unter «Tauschen»."))));
}
async function tauschen(){
  ansicht.innerHTML = "";
  const eing = h("input", { class: "fr-eingabe fr-code", maxlength: 9, placeholder: "XXXX-XXXX", autocapitalize: "characters", spellcheck: "false", autocomplete: "off" });
  const hinweis = h("p", { class: "fr-hinweis fr-onl-hinweis" });
  const kn = h("button", { class: "fr-knopf haupt", on: { click: async () => {
    kn.disabled = true; hinweis.textContent = "Einen Moment …";
    const r = await S.geschenkEinloesen(eing.value); kn.disabled = false;
    if (r.fehler){ hinweis.textContent = r.fehler; return; }
    hinweis.textContent = ""; eing.value = "";
    const d = KARTEN[r.id];
    notiere("tausch", `Geschenkte Karte eingelöst: ${d.name}${r.alpha ? " (Alpha)" : ""}`);
    dialog("Geschenk erhalten!", h("div", { class: "fr-schenkfrage" }, karte(d, { alpha: r.alpha }), h("div", {}, h("p", {}, `«${d.name}» ist jetzt in deiner Sammlung.`))));
  } } }, "Einlösen");
  const liste = h("ul", { class: "fr-liste" });
  const zeichne = () => {
    liste.innerHTML = "";
    const l = S.meineGeschenke();
    if (!l.length) liste.append(h("li", { class: "fr-leer" }, "Du hast noch keine Karte verschenkt. Tippe in der Sammlung auf eine Karte und dann auf «Verschenken»."));
    for (const g of l){
      const d = KARTEN[g.k]; if (!d) continue;
      const st = h("small", {}, "Status wird geladen …"), knopf = h("span");
      liste.append(h("li", {}, h("span", { class: "fr-li-t" }, h("b", {}, d.name + (g.a ? " (Alpha)" : "")), h("small", { class: "fr-code" }, S.codeZeigen(g.c)), st), knopf));
      S.geschenkStatus(g.c).then(x => {
        if (x === "offen"){ st.textContent = "Noch nicht eingelöst"; knopf.append(h("button", { class: "fr-knopf klein", on: { click: async () => { const r = await S.zuruecknehmen(g.c); if (r.fehler) meldung(r.fehler); else { meldung(`${d.name} ist zurück in deiner Sammlung.`); zeichne(); } } } }, "Zurücknehmen")); }
        else { st.textContent = x === "eingeloest" ? "✓ Eingelöst" : "Nicht mehr gültig"; knopf.append(h("button", { class: "fr-knopf klein", on: { click: () => { S.geschenkVergessen(g.c); zeichne(); } } }, "Entfernen")); }
      }, () => { st.textContent = "Keine Verbindung"; });
    }
  };
  zeichne();
  ansicht.append(h("div", { class: "fr-seite fr-schmal" }, leiste("Tauschen", menue),
    h("p", { class: "fr-hinweis" }, "Hier tauscht ihr Karten ohne Sterne: Wer eine Karte verschenkt, bekommt einen Code. Wer den Code eintippt, bekommt die Karte. Jeder Code geht nur einmal."),
    h("h3", {}, "Karten-Code einlösen"), h("div", { class: "fr-codezeile" }, eing, kn), hinweis,
    h("h3", {}, "Karte verschenken"), h("p", { class: "fr-hinweis" }, "Öffne die Sammlung, tippe auf eine Karte, die du hast, und dann auf «Verschenken»."),
    h("button", { class: "fr-knopf", on: { click: sammlungAnsicht } }, "Zur Sammlung"),
    h("h3", {}, "Deine Karten-Codes"), liste));
}

const SEL_GROSS = { g: "Gewöhnlich", u: "Ungewöhnlich", s: "Selten", m: "Mythisch" };
/* Steckbrief + Geschichte (Pipo 17.12.: «zu jeder Karte eine Geschichte, sie sehen noch so leer aus») */
function steckbrief(d){
  if (!d.gs) return null;
  const z = (k, v) => v ? h("p", {}, h("b", {}, k + ": "), v) : null, st = d.steck || {};
  return h("div", { class: "fr-steck" }, h("h4", {}, d.typ === "wesen" ? "Steckbrief" : "Geschichte"),
    d.typ === "wesen" ? h("div", { class: "fr-steck-tab" }, z("Herkunft", d.hk), z("Charakter", st.charakter), z("Lieblingsessen", st.essen), z("Grösse", st.groesse)) : null,
    h("p", { class: "fr-steck-gs" }, d.gs));
}
function zoomDef(d, o){
  zoomEl.innerHTML = "";
  const kw = [...(o && z ? R.werte(z, o.id).kw : new Set(d.kw || []))].filter(k => R.KW_TEXT[k]);
  const wert = d.stein ? null : h("div", { class: "fr-wertbox fr-sel-" + (d.sel || "g") },
    h("span", {}, h("i", { class: "fr-selmark" }, d.grund ? "" : ({ g: "G", u: "U", s: "S", m: "M" }[d.sel] || "")), " ", h("b", {}, d.grund ? "Grund-Quelle" : SEL_GROSS[d.sel] || "")),
    h("span", {}, "Wert: ", h("b", {}, d.grund ? "gratis" : `★ ${S.einzelPreis(d.id, false)}`), d.grund ? null : h("small", {}, ` · Alpha ★ ${S.einzelPreis(d.id, true)}`)),
    !d.grund && S.alpha()[d.id] ? h("span", { class: "fr-wert-alpha" }, `Du hast ${S.alpha()[d.id]} als Alpha-Karte. ${S.ALPHA_ERKLAERUNG}`) : null,
    h("span", {}, "Du hast: ", h("b", {}, d.grund ? "∞" : String(S.anzahl(d.id)))),
    !d.grund && S.anzahl(d.id) > 0 && !o ? h("button", { class: "fr-knopf klein fr-schenk", on: { click: e => { e.stopPropagation(); verschenkenFragen(d); } } }, ic("geschenk"), " Verschenken") : null);
  zoomEl.append(h("div", { class: "fr-zoominhalt" }, karte(d, { gross: true, o: o && o.zone === "feld" ? o : null, z }), h("div", { class: "fr-zoomseite" }, wert,
    kw.length ? h("div", { class: "fr-kwliste" }, kw.map(k => h("p", {}, h("b", {}, R.KW_NAME[k] + ": "), R.KW_TEXT[k]))) : null,
    steckbrief(d))));
  zoomEl.classList.add("an");
}

/* ---------- Booster-Packungen (Pipo 17.12.: «optisch schöner, Animation mit Aufreissen») ---------- */
const PACK_FARBE = { normal: "rot", gross: "rot", G: "G", F: "F", W: "W", L: "L", S: "S", alpha: "alpha", verdienst: "gold", gold: "gold", tag: "tag" };
function zickzack(y1, y2, n){ const p = []; for (let i = 0; i <= n; i++) p.push(`${(i * 100 / n).toFixed(2)}% ${(i % 2 ? y2 : y1)}%`); return p; }
const RAND_O = zickzack(0, 2.2, 24), RAND_U = zickzack(100, 97.8, 24), RISS = zickzack(16, 19.5, 18);
const CLIP_OBEN = `polygon(${RAND_O.join(",")},${RISS.slice().reverse().join(",")})`;
const CLIP_UNTEN = `polygon(${RISS.join(",")},${RAND_U.slice().reverse().join(",")})`;
function packungInhalt(art){
  const b = S.BOOSTER[art], f = PACK_FARBE[art] || "rot";
  const emblem = art === "alpha" || art === "gold" ? `<span class="fr-pk-zeichen">α</span>`
    : art === "verdienst" ? `<span class="fr-pk-zeichen">★</span>`
    : art === "tag" ? `<span class="fr-pk-zeichen fr-pk-svg"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.geschenk}</svg></span>`
    : b.reich ? `<span class="fr-pk-reich">${sym(b.reich)}</span>`
    : `<span class="fr-pk-ring">${["G", "F", "W", "L", "S"].map(x => sym(x)).join("")}</span>`;
  const n = art === "gross" ? 15 : art === "tag" ? 3 : 8;
  return `<div class="fr-pk-folie fr-pk-${f}"><span class="fr-pk-marke">Fünf Reiche</span>${emblem}<b class="fr-pk-name">${art === "tag" ? "Geschenk" : art === "gold" ? "Gold" : b.name.replace("-Booster", "")}</b><small class="fr-pk-n">${n} Karten</small><i class="fr-pk-glanz"></i></div>`;
}
function packung(art, gross = false){
  const inh = packungInhalt(art);
  return h("div", { class: "fr-pack" + (gross ? " gross" : ""), "data-art": art },
    h("div", { class: "fr-pack-teil fr-pack-oben", style: `clip-path:${CLIP_OBEN}`, html: inh }),
    h("div", { class: "fr-pack-teil fr-pack-unten", style: `clip-path:${CLIP_UNTEN}`, html: inh }));
}
/* Aufreissen: Packung antippen → Lasche reisst ab → Karten kommen heraus und drehen sich um */
function geschenkBox(){
  const frei = S.geschenkFrei(), serie = S.geschenkSerie();
  return h("div", { class: "fr-geschenk" + (frei ? " frei" : "") }, packung("tag"),
    h("div", {}, h("h3", {}, frei ? "Dein Tagesgeschenk wartet!" : "Tagesgeschenk abgeholt"),
      h("p", { class: "fr-hinweis" }, frei ? "Jeden Tag gibt es 3 Karten gratis. Holst du es jeden Tag ab, bekommst du am 7. Tag eine ungewöhnliche Karte dazu."
        : "Morgen gibt es wieder ein neues. Komm jeden Tag vorbei, dann wächst deine Serie!"),
      serie ? h("p", { class: "fr-serie" }, ic("flamme"), ` Serie: ${serie} ${serie === 1 ? "Tag" : "Tage"}` + (frei ? "" : ` · noch ${(7 - serie % 7) % 7 || 7} bis zur Bonus-Karte`)) : null,
      frei ? h("button", { class: "fr-knopf haupt", on: { click: () => { const r = S.geschenkHolen(); if (r) oeffnen(r.ids, false, `Tagesgeschenk${r.serie > 1 ? " · Tag " + r.serie : ""}`, "tag"); } } }, "Gratis abholen") : null));
}
function oeffnen(ids, istAlpha, titel, art = "normal"){
  notiere("booster", "Packung geöffnet: " + (titel || "Booster"));
  const vorher = {}; for (const id of ids) vorher[id] = (vorher[id] || 0) + 1;
  const neu = id => S.anzahl(id) <= vorher[id];
  const af = Array.isArray(ids.alpha) ? ids.alpha : null;
  const reihenfolge = ids.map((id, i) => ({ id, i, al: af ? af[i] : istAlpha, r: "gusm".indexOf(KARTEN[id].sel) })).sort((a, b) => a.r - b.r || a.i - b.i);
  const pack = packung(art, true);
  const hinweis = h("p", { class: "fr-auf-hinweis" }, "Tippe auf die Packung, um sie aufzureissen!");
  const buehne = h("div", { class: "fr-auf-buehne" }, pack);
  const raster = h("div", { class: "fr-auf-karten" });
  const fertig = h("button", { class: "fr-knopf haupt fr-auf-weiter", hidden: true, on: { click: () => { ov.remove(); laden(); } } }, "Super, weiter!");
  const ov = h("div", { class: "fr-auf" }, h("h2", {}, titel || "Booster"), buehne, hinweis, raster, fertig);
  wurzel.append(ov);
  let offen = false;
  const aufreissen = () => {
    if (offen) return; offen = true;
    hinweis.textContent = "";
    pack.classList.add("reisst");
    buehne.append(h("div", { class: "fr-funken" }, [...Array(14)].map((_, k) => h("i", { style: `--w:${k * 360 / 14}deg;--d:${40 + (k % 3) * 25}px` }))));
    setTimeout(() => {
      pack.classList.add("leer");
      reihenfolge.forEach(({ id, al }, k) => {
        const d = KARTEN[id], sel = d.sel;
        const el = h("div", { class: "fr-dreh fr-auf-karte sel-" + sel, style: `--v:${k * 0.12}s;--f:${0.5 + reihenfolge.length * 0.12 + k * 0.22}s` },
          h("div", { class: "fr-rueckseite gross" }), karte(d, { alpha: al }),
          al && af ? h("span", { class: "fr-alpha-glueck" }, "Alpha!") : null,
          neu(id) ? h("span", { class: "fr-neu" }, "Neu!") : null,
          sel === "m" || sel === "s" ? h("span", { class: "fr-schein" }) : null);
        raster.append(el);
      });
      setTimeout(() => { fertig.hidden = false; buehne.classList.add("weg"); }, (0.9 + reihenfolge.length * 0.34) * 1000);
    }, 650);
  };
  pack.addEventListener("click", aufreissen);
  ov.addEventListener("click", e => { if (offen && e.target === ov && !fertig.hidden){ ov.remove(); laden(); } });
}

/* ---------- Laden ---------- */
function laden(){
  ansicht.innerHTML = "";
  const g = S.guthaben();
  const booster = (art) => { const b = S.BOOSTER[art];
    return h("div", { class: "fr-booster fr-b-" + art },
      packung(art),
      h("p", {}, b.text),
      h("button", { class: "fr-knopf haupt", disabled: g < b.preis, on: { click: () => { const ids = S.boosterKaufen(art); if (ids) oeffnen(ids, S.alphaBooster(art), b.name, art); else meldung("Nicht genug Sterne."); } } }, `★ ${b.preis} kaufen`)); };
  const codeFeld = h("input", { class: "fr-eingabe", placeholder: "VD-ABCD-EFGH", maxlength: 16, autocomplete: "off", spellcheck: "false" });
  const codeKnopf = h("button", { class: "fr-knopf haupt", on: { click: async () => {
    codeKnopf.disabled = true; const r = await S.codeEinloesen(codeFeld.value); codeKnopf.disabled = false;
    if (r.fehler) meldung(r.fehler); else oeffnen(r.ids, S.alphaBooster(r.art), S.BOOSTER[r.art].name, r.art); } } }, "Einlösen");
  const codeBox = h("div", { class: "fr-codebox" }, packung("verdienst"),
    h("div", {}, h("h3", {}, "Gutscheincode einlösen"), h("p", { class: "fr-hinweis" }, "Für besondere Verdienste im Klassenzimmer bekommst du von deiner Lehrperson einen Code. Damit öffnest du einen Verdienst-Booster (mit «GV» sogar einen goldenen). Jeder Code geht nur einmal."),
      h("div", { class: "fr-knoepfe" }, codeFeld, codeKnopf)));
  let filter = "alle", istAlpha = false;
  const einzel = h("div", { class: "fr-raster" });
  const zeigen = () => {
    einzel.innerHTML = "";
    const liste = SAMMEL.filter(k => !k.grund && (filter === "alle" || k.reich === filter || (filter === "N" && !k.reich)));
    for (const k of liste.slice(0, grenze)){
      const preis = S.einzelPreis(k.id, istAlpha), hat = S.anzahl(k.id);
      einzel.append(h("div", { class: "fr-ladenkarte" }, karte(k, { alpha: istAlpha }),
        h("small", { class: "fr-sel-" + k.sel }, h("i", { class: "fr-selpunkt" }), `${SEL_GROSS[k.sel]} · du hast ${hat}`),
        h("button", { class: "fr-knopf klein", disabled: S.guthaben() < preis, on: { click: () => { if (S.einzelKaufen(k.id, istAlpha)){ meldung(`${k.name} gekauft!`); laden(); } } } }, `★ ${preis}`)));
    }
    if (liste.length > grenze) einzel.append(h("button", { class: "fr-knopf", on: { click: () => { grenze += 60; zeigen(); } } }, `Mehr anzeigen (${liste.length - grenze} weitere)`));
  };
  let grenze = 60;
  const chips = h("div", { class: "fr-chips" }, [["alle", "Alle"], ["G", "Glut"], ["F", "Flut"], ["W", "Wald"], ["L", "Licht"], ["S", "Schatten"], ["N", "Farblos"]].map(([k, t]) =>
    h("button", { class: "fr-chip" + (k === filter ? " an" : ""), on: { click: e => { filter = k; grenze = 60; chips.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.target)); zeigen(); } } }, t)),
    null);
  zeigen();
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Laden", menue),
    h("p", { class: "fr-hinweis" }, "Sterne bekommst du in den Übungsprüfungen und Spielen im Schülerbereich. Es sind die gleichen Sterne wie im Schach."),
    geschenkBox(),
    codeBox,
    h("h3", {}, "Booster"),
    h("div", { class: "fr-boosterreihe" }, ["normal", "gross", "G", "F", "W", "L", "S"].map(booster)),
    alphaHinweis(),
    h("h3", {}, "Einzelkarten"), h("p", { class: "fr-hinweis" }, `Preise: gewöhnlich ★${S.PREIS.g}, ungewöhnlich ★${S.PREIS.u}, selten ★${S.PREIS.s}, mythisch ★${S.PREIS.m}. Grund-Quellen sind gratis.`),
    chips, einzel));
}

/* Was sind Alpha-Karten? (Pipo 18.12.: «erkläre irgendwo auch noch, was Alpha-Karten sind») */
function alphaHinweis(){
  return h("div", { class: "fr-alphahinweis" }, h("span", { class: "fr-alphamark fr-alphamark-gross" }, "α"), h("p", {}, S.ALPHA_ERKLAERUNG));
}
/* ---------- Sammlung ---------- */
function sammlungAnsicht(){
  ansicht.innerHTML = "";
  const s = S.sammlung(), a = S.alpha();
  const r = h("div", { class: "fr-raster" });
  let filter = "alle", grenze = 60, selFilter = "alle";
  const zeig = () => { r.innerHTML = "";
  const liste = SAMMEL.filter(k => (filter === "alle" || (filter === "meine" ? S.anzahl(k.id) > 0 : String(k.set || 1) === filter)) && (selFilter === "alle" || (!k.grund && k.sel === selFilter)));
  for (const k of liste.slice(0, grenze)){
    const n = k.grund ? "∞" : (s[k.id] || 0) + (a[k.id] || 0);
    const el = h("div", { class: "fr-ladenkarte" + (n === 0 ? " fehlt" : "") }, karte(k, { alpha: !!a[k.id] }), h("small", { class: "fr-sel-" + (k.grund ? "g" : k.sel) }, k.grund ? null : h("i", { class: "fr-selpunkt" }), n === "∞" ? "Grund-Quelle · gratis" : `${SEL_GROSS[k.sel]} · ★ ${S.einzelPreis(k.id, false)} · × ${n}${a[k.id] ? ` (${a[k.id]} Alpha)` : ""}`));
    el.querySelector(".fr-karte").addEventListener("click", () => zoomDef(k));
    r.append(el);
  }
  if (liste.length > grenze) r.append(h("button", { class: "fr-knopf", on: { click: () => { grenze += 60; zeig(); } } }, `Mehr anzeigen (${liste.length - grenze} weitere)`)); };
  zeig();
  const selChips = h("div", { class: "fr-chips" }, [["alle", "Jede Seltenheit"], ["g", "Gewöhnlich"], ["u", "Ungewöhnlich"], ["s", "Selten"], ["m", "Mythisch"]].map(([k, t]) =>
    h("button", { class: "fr-chip fr-sel-" + k + (k === selFilter ? " an" : ""), on: { click: e => { selFilter = k; grenze = 60; selChips.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.currentTarget)); zeig(); } } }, k === "alle" ? null : h("i", { class: "fr-selpunkt" }), t)));
  /* Sets als Auswahlliste, damit auch 30 Sets Platz haben */
  const SETNAMEN = [["alle", "Alle Sets"], ["meine", "Nur meine Karten"], ["1", "Grundset"], ["2", "Zweite Welle"], ...SETS.map(x => [String(x.nr), x.name])];
  const chips = h("div", { class: "fr-chips" }, h("select", { class: "fr-select fr-setwahl", "aria-label": "Set wählen", on: { change: e => { filter = e.target.value; grenze = 60; zeig(); } } },
    ...SETNAMEN.map(([k, t]) => h("option", { value: k, selected: k === filter }, t))));
  const besitz = SAMMEL.filter(k => !k.grund && ((s[k.id] || 0) + (a[k.id] || 0) > 0)).length, alle = SAMMEL.filter(k => !k.grund).length;
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Sammlung", menue), h("p", { class: "fr-hinweis" }, `Du besitzt ${besitz} von ${alle} verschiedenen Karten. Davon ${Object.values(a).filter(x => x > 0).length} als Alpha-Karte.`), alphaHinweis(), randlosSchalter(() => document.querySelectorAll(".fr-karte").forEach(textEinpassen)), chips, selChips, r));
}

/* ---------- Deckbau ---------- */
function deckListe(){
  ansicht.innerHTML = "";
  const meine = S.decks();
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Decks", menue),
    h("div", { class: "fr-deckwahl" }, meine.map((d, i) => h("button", { class: "fr-deckknopf", on: { click: () => deckbau(i) } }, h("b", {}, d.name), h("small", {}, R.deckOk(d.karten, KARTEN) || `${d.karten.length} Karten`))),
      h("button", { class: "fr-deckknopf neu", on: { click: () => deckbau(null) } }, h("b", {}, "+ Neues Deck"), h("small", {}, "aus deiner Sammlung")),
      h("button", { class: "fr-deckknopf neu fr-helfer", on: { click: deckHelfer } }, h("b", {}, ic("funkeln"), " Deck-Helfer"), h("small", {}, "baut dir ein gutes Deck aus deiner Sammlung")))));
}
/* Deck-Helfer (Pipo 17.12.): Reiche wählen oder automatisch, dann fertiges Deck zum Anpassen */
function deckHelfer(){
  let wahl = [];
  const chips = h("div", { class: "fr-chips" });
  const zeichne = () => { chips.innerHTML = ""; for (const f of ["G", "F", "W", "L", "S"]) chips.append(h("button", { class: "fr-chip" + (wahl.includes(f) ? " an" : ""), on: { click: () => {
    wahl = wahl.includes(f) ? wahl.filter(x => x !== f) : wahl.concat(f).slice(-2); zeichne(); } } }, h("span", { html: sym(f) }), " " + R.REICHE[f])); };
  zeichne();
  const los = () => {
    const v = deckVorschlagen(id => S.anzahl(id), wahl.length ? wahl : null);
    const name = "Helfer-Deck " + v.reiche.map(f => R.REICHE[f]).join("/");
    deckbau(null, { name, karten: v.karten });
    if (v.fehlt) meldung(`Für diese Reiche hast du noch nicht genug Karten. Ich habe ${v.fehlt} zusätzliche Quellen eingefüllt. Mit mehr Karten wird das Deck stärker.`);
    else meldung("Dein Deck ist fertig! Schau es dir an, ändere es, wenn du willst, und drück auf «Speichern».");
  };
  ansicht.innerHTML = "";
  ansicht.append(h("div", { class: "fr-seite fr-tut" }, leiste("Deck-Helfer", deckListe),
    h("div", { class: "fr-tut-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }), h("p", { class: "fr-tut-text" }, "Ich baue dir ein Deck aus deinen Karten. Wähle bis zu 2 Reiche, oder lass mich die besten aussuchen.")),
    chips,
    h("p", { class: "fr-hinweis" }, "Ich nehme 24 Quellen, viele günstige Karten und genug Wesen, damit du gut angreifen und blocken kannst."),
    h("div", { class: "fr-tut-nav" }, h("button", { class: "fr-knopf", on: { click: () => { wahl = []; los(); } } }, "Beste Reiche für mich"),
      h("button", { class: "fr-knopf haupt fr-gross", on: { click: los } }, ic("funkeln"), " Deck bauen"))));
}
function deckbau(i, vorlage = null){
  const alt = vorlage || (i == null ? { name: "Mein Deck", karten: [] } : S.decks()[i]);
  let deck = alt.karten.slice(), name = alt.name, filter = "alle";
  ansicht.innerHTML = "";
  const links = h("div", { class: "fr-raster fr-deckpool" }), rechts = h("div", { class: "fr-deckliste" });
  const zaehl = () => { const n = {}; for (const id of deck) n[id] = (n[id] || 0) + 1; return n; };
  const zeichne = () => {
    const n = zaehl();
    links.innerHTML = "";
    for (const k of SAMMEL){
      if (filter !== "alle" && !(k.reich === filter || (filter === "N" && !k.reich) || (filter === "Q" && k.typ === "quelle"))) continue;
      const hat = S.anzahl(k.id); if (!hat) continue;
      const frei = Math.min(hat, k.grund ? 99 : 4) - (n[k.id] || 0);
      const el = h("div", { class: "fr-ladenkarte" + (frei <= 0 ? " fehlt" : "") }, karte(k), h("small", {}, k.grund ? `${n[k.id] || 0} im Deck` : `${n[k.id] || 0} / ${Math.min(hat, 4)}`));
      el.querySelector(".fr-karte").addEventListener("click", () => { if (frei > 0){ deck.push(k.id); zeichne(); } else meldung(k.grund ? "" : "Höchstens 4 gleiche Karten (und nur so viele, wie du besitzt)."); });
      links.append(el);
    }
    rechts.innerHTML = "";
    const fehler = R.deckOk(deck, KARTEN);
    rechts.append(h("input", { class: "fr-eingabe", value: name, maxlength: 30, on: { input: e => name = e.target.value } }),
      h("p", { class: fehler ? "fr-warn" : "fr-ok" }, fehler || `${deck.length} Karten, bereit zum Spielen.`),
      kurve(deck));
    const typen = [["wesen", "Wesen"], ["spontan", "Spontanzauber"], ["ritual", "Rituale"], ["bann", "Bänne"], ["geraet", "Geräte"], ["quelle", "Quellen"]];
    for (const [t, tn] of typen){
      const ids = Object.keys(n).filter(id => KARTEN[id].typ === t).sort((a, b) => R.wertKosten(KARTEN[a].kosten) - R.wertKosten(KARTEN[b].kosten));
      if (!ids.length) continue;
      rechts.append(h("h4", {}, `${tn} (${ids.reduce((s, id) => s + n[id], 0)})`));
      for (const id of ids) rechts.append(h("div", { class: "fr-zeile" },
        h("button", { class: "fr-mini", on: { click: () => { deck.splice(deck.indexOf(id), 1); zeichne(); } } }, "−"),
        h("span", { class: "fr-zn" }, n[id] + "×"), h("span", { class: "fr-zname", on: { click: () => zoomDef(KARTEN[id]) } }, KARTEN[id].name),
        h("span", { class: "fr-zk", html: kostenHTML(KARTEN[id].kosten) }),
        h("button", { class: "fr-mini", on: { click: () => { const hat = S.anzahl(id); if ((n[id] || 0) < Math.min(hat, KARTEN[id].grund ? 99 : 4)){ deck.push(id); zeichne(); } } } }, "+")));
    }
    rechts.append(h("div", { class: "fr-knoepfe" },
      h("button", { class: "fr-knopf haupt", on: { click: () => { i = S.deckSpeichern(i, { name: name.trim() || "Mein Deck", karten: deck }); meldung("Deck gespeichert."); } } }, "Speichern"),
      i != null ? h("button", { class: "fr-knopf", on: { click: () => frage("Deck löschen?", "Das Deck wird gelöscht. Deine Karten behältst du.", "Löschen", "Abbrechen", true).then(ok => { if (ok){ S.deckLoeschen(i); deckListe(); } }) } }, "Löschen") : null));
  };
  const chips = h("div", { class: "fr-chips" }, [["alle", "Alle"], ["G", "Glut"], ["F", "Flut"], ["W", "Wald"], ["L", "Licht"], ["S", "Schatten"], ["N", "Farblos"], ["Q", "Quellen"]].map(([k, t]) =>
    h("button", { class: "fr-chip" + (k === filter ? " an" : ""), on: { click: e => { filter = k; chips.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.target)); zeichne(); } } }, t)));
  zeichne();
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Deck bauen", deckListe), h("p", { class: "fr-hinweis" }, "Tippe Karten links an, um sie ins Deck zu legen. Mindestens 60 Karten, höchstens 4 gleiche (Grund-Quellen beliebig viele). Faustregel: etwa 24 Quellen."),
    chips, h("div", { class: "fr-deckbau" }, links, rechts)));
}
function kurve(deck){
  const k = [0, 0, 0, 0, 0, 0, 0];
  for (const id of deck){ const d = KARTEN[id]; if (d.typ === "quelle") continue; k[Math.min(6, R.wertKosten(d.kosten))]++; }
  const max = Math.max(1, ...k);
  return h("div", { class: "fr-kurve", title: "Kraftkurve: wie viele Karten welche Kosten haben" }, k.map((n, i) => h("div", {}, h("i", { style: `height:${n / max * 100}%` }), h("span", {}, i === 6 ? "6+" : i))));
}

/* ---------- Regeln ---------- */
function regeln(){
  ansicht.innerHTML = "";
  const abschnitt = (t, ...p) => h("section", { class: "fr-regel" }, h("h3", {}, t), ...p.map(x => typeof x === "string" ? h("p", { html: x }) : x));
  ansicht.append(h("div", { class: "fr-seite fr-regelseite" }, leiste("Regeln", menue),
    abschnitt("Ziel", "Beide Spieler beginnen mit <b>20 Lebenspunkten</b>. Wer zuerst auf 0 fällt, verliert. Verloren hat auch, wer eine Karte ziehen müsste, aber kein Deck mehr hat."),
    abschnitt("Die fünf Reiche und die Kraft", `Es gibt fünf Reiche: ${Object.keys(R.REICHE).map(f => sym(f) + " " + R.REICHE[f]).join(", ")}. Jede Karte kostet Kraft. ${sym("2")} heisst: 2 Kraft beliebiger Art.`,
      "Kraft kommt von <b>Quellen</b>. Pro Zug darfst du in deiner Hauptphase <b>eine Quelle</b> legen. Wenn du eine Quelle tappst (drehst), gibt sie eine Kraft. Beim Bezahlen tappt das Spiel die passenden Quellen für dich. Nicht genutzte Kraft verschwindet am Ende jedes Schritts."),
    abschnitt("Kartenarten", "<b>Wesen</b> bleiben im Spiel und können angreifen und blocken. Zahlen wie 3/2 heissen Kraft 3 (so viel Schaden macht es) und Ausdauer 2 (so viel Schaden hält es aus).",
      "<b>Spontanzauber</b> darfst du immer wirken, wenn du Priorität hast, auch im Zug des Gegners. <b>Rituale</b> nur in deiner Hauptphase, wenn die Kette leer ist.",
      "<b>Bänne</b> bleiben im Spiel und wirken dauerhaft (manche hängen an einem Wesen). <b>Geräte</b> sind farblos; mit «Ausrüsten» legst du sie an eines deiner Wesen."),
    abschnitt("Ablauf eines Zuges", "1. <b>Anfang</b>: Enttappen (alle deine Karten drehen zurück), Versorgung, Ziehen (wer beginnt, zieht im ersten Zug nicht).",
      "2. <b>1. Hauptphase</b>: Quelle legen, Wesen, Rituale, Bänne und Geräte wirken.",
      "3. <b>Kampf</b>: Kampfbeginn, Angreifer erklären, Blocker erklären, Kampfschaden, Kampfende.",
      "4. <b>2. Hauptphase</b>: wie die erste.", "5. <b>Ende</b>: Endschritt, dann Aufräumen: Wer mehr als 7 Karten hat, wirft ab. Schaden an Wesen und «bis zum Ende des Zuges» hören auf."),
    abschnitt("Priorität und Kette", "Wenn jemand einen Zauber wirkt oder eine Fähigkeit nutzt, kommt sie auf die <b>Kette</b>. Danach darf der andere antworten, zum Beispiel mit einem Spontanzauber. Erst wenn beide nacheinander <b>Weiter</b> drücken, wirkt das oberste Teil der Kette. Darum wirkt das Zuletzt-Gespielte zuerst.",
      "Ein Schritt ist erst vorbei, wenn die Kette leer ist und beide nacheinander Weiter gedrückt haben. Wer am Zug ist, bekommt in jedem Schritt zuerst die Priorität.",
      "Hat ein Zauber ein Ziel, das beim Auflösen nicht mehr gültig ist, wirkt er nicht."),
    abschnitt("Kampf", "Nur Wesen, die seit Beginn deines Zuges bei dir im Spiel sind, dürfen angreifen (<b>Einsatzschwäche</b>). Angreifer werden getappt. Der Gegner kann mit ungetappten Wesen blocken; ein Angreifer kann von mehreren Wesen geblockt werden.",
      "Ungeblockte Angreifer machen dem Gegner Schaden. Geblockte Wesen und ihre Blocker machen einander gleichzeitig Schaden. Ein Wesen mit Schaden in Höhe seiner Ausdauer wird zerstört."),
    abschnitt("Gefährten", "Ein <b>Gefährte</b> hilft dir. Er bleibt im Spiel und hat <b>Treue</b> (die gelbe Zahl unten rechts). Einmal pro Zug darfst du in deiner Hauptphase eine seiner Fähigkeiten nutzen. «+1» gibt ihm Treue dazu, «−2» kostet ihn Treue. Die stärkste Fähigkeit kostet viel Treue: Du musst also ein paar Züge sparen. Der Gegner kann deinen Gefährten mit Wesen angreifen. Jeder Schaden nimmt ihm Treue weg. Bei 0 Treue geht er in die Ablage. Du kannst ihn mit deinen Wesen schützen, indem du blockst."),
    abschnitt("Mulligan", "Gefällt dir deine Starthand nicht, mischst du sie zurück und ziehst 7 neue. Für jeden Mulligan legst du danach eine Karte unter dein Deck."),
    abschnitt("Alpha-Karten", S.ALPHA_ERKLAERUNG),
    abschnitt("Deckbau", "Ein Deck hat mindestens 60 Karten, höchstens 4 gleiche (ausser Grund-Quellen). Etwa 24 Quellen sind gut."),
    abschnitt("Schlüsselwörter", h("dl", {}, Object.entries(R.KW_TEXT).map(([k, t]) => [h("dt", {}, R.KW_NAME[k]), h("dd", {}, t)]).flat())),
    abschnitt("Bedienung", "Karte antippen = spielen oder Fähigkeit nutzen. Lange drücken (oder Rechtsklick) = Karte gross anzeigen. Das Spiel gibt die Priorität automatisch weiter, wenn du nichts tun kannst; mit «Alle Schritte» hält es überall an.")));
}
