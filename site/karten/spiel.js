/* Oberfläche von «Fünf Reiche»: Menü, Spielfeld gegen den Bot (mit Übemodus/Lehrer), Laden, Sammlung, Deckbau, Regeln.
   starten(el, { kinder }) baut alles in el auf. */
import * as R from "./regeln.js";
import { KARTEN, SAMMEL, STARTDECKS, SETS } from "./karten.js";
import { botZug } from "./ki.js";
import { bild } from "./bilder.js";
import { tipp, botErklaert } from "./lehrer.js";
import * as S from "./sammlung.js";

R.kartenSetzen(KARTEN);
const ICH = 0, BOT = 1;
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
  const t = { wesen: "Wesen", quelle: d.grund ? "Grund-Quelle" : "Quelle", spontan: "Spontanzauber", ritual: "Ritual", bann: "Bann", geraet: "Gerät" }[d.typ];
  return t + (d.reich ? " · " + R.REICHE[d.reich] : "") + (d.stein ? " · Spielstein" : "");
}
function regelText(d){
  const kw = (d.kw || []).filter(k => R.KW_NAME[k]).map(k => R.KW_NAME[k]);
  let t = kw.length ? `<p class="fr-kw">${kw.join(", ")}</p>` : "";
  if (d.kraft_gibt && (d.typ === "quelle" || (d.typ === "geraet" && !d.text))) t += `<p>{T}: Erzeuge ${d.kraft_gibt.split("").map(f => "{" + f + "}").join(" oder ")}.</p>`.replace(/\{(\w)\}/g, (_, f) => sym(f));
  if (d.text) t += `<p>${textHTML(d.text)}</p>`;
  return t;
}
/* Karte als Element. opt: { o (Objekt auf dem Feld), z, gross, alpha, klein } */
export function karte(d, opt = {}){
  const el = h("div", { class: `fr-karte fr-${d.reich ? REICH_FARBE[d.reich] : (d.kraft_gibt && d.kraft_gibt.length > 1 ? "mehr" : "farblos")} fr-sel-${d.sel || "g"}${opt.gross ? " fr-gross" : ""}${opt.alpha ? " fr-alpha" : ""}`, "data-karte": d.id });
  el.innerHTML = `<div class="fr-rahmen"><div class="fr-kopf"><b>${esc(d.name)}</b><span class="fr-kosten">${kostenHTML(d.kosten)}</span></div>
    <div class="fr-bild">${bild(d.id, d.reich || (d.kraft_gibt && d.kraft_gibt[0]) || "N", d.zeichne)}</div>
    <div class="fr-typ"><span>${typZeile(d)}</span><i class="fr-selmark" title="${S.SEL_NAME[d.sel] || ""}"></i></div>
    <div class="fr-text">${regelText(d)}</div>
    ${d.typ === "wesen" ? `<div class="fr-pt">${d.kraft}/${d.ausdauer}</div>` : ""}
    ${opt.alpha ? '<div class="fr-alphamark">α</div>' : ""}</div>`;
  if (opt.o && opt.z){
    const w = R.werte(opt.z, opt.o.id), pt = el.querySelector(".fr-pt");
    if (pt){ pt.textContent = `${w.kraft}/${w.ausdauer - opt.o.schaden}`;
      if (w.kraft > d.kraft || w.ausdauer > d.ausdauer) pt.classList.add("hoch");
      if (w.kraft < d.kraft || w.ausdauer - opt.o.schaden < d.ausdauer) pt.classList.add("tief"); }
    const extra = [...w.kw].filter(k => !(d.kw || []).includes(k) && R.KW_NAME[k]);
    if (extra.length) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-plus" }, extra.map(k => R.KW_NAME[k]).join(", ")));
    if (opt.o.marken) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-marken" }, (opt.o.marken > 0 ? "+" : "") + opt.o.marken));
    if (opt.o.schaden) el.querySelector(".fr-rahmen").append(h("div", { class: "fr-schaden" }, "−" + opt.o.schaden));
  }
  return el;
}

/* ---------- Grundgerüst ---------- */
let wurzel, ansicht, kinderModus = false, zurueckZiel = null;
/* Für das Fenster im Schülerbereich: true = innerhalb des Spiels einen Schritt zurück, false = schliessen */
export function appZurueck(){
  const zm = wurzel && wurzel.querySelector(".fr-zoom.an"); if (zm){ zm.classList.remove("an"); return true; }
  const ov = wurzel && wurzel.querySelector(".fr-overlay"); if (ov && ov.querySelector(".fr-dialogkopf")){ ov.remove(); return true; }
  if (!zurueckZiel) return false;
  zurueckZiel(); return true;
}
export function starten(el, opt = {}){
  wurzel = el; kinderModus = !!opt.kinder;
  wurzel.classList.add("fr");
  wurzel.innerHTML = "";
  ansicht = h("div", { class: "fr-ansicht" });
  wurzel.append(ansicht);
  zoomEinrichten();
  if (!S.hatStart()) startdeckWahl(); else menue();
}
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
      return h("button", { class: "fr-startdeck", on: { click: () => { if (confirmBox(`«${d.name}» als Startdeck nehmen? Du kannst nur eines gratis wählen.`)) { S.startWaehlen(k); menue(); } } } },
        h("div", { class: "fr-sd-farben" }, ...d.farben.split("").map(f => h("i", { class: "fr-s fr-s-" + f }))),
        h("b", {}, d.name), karte(zeig));
    }))));
}
function confirmBox(t){ return window.confirm(t); }

function menue(){
  zurueckZiel = null;
  ansicht.innerHTML = "";
  const kachel = (titel, text, f, kl = "") => h("button", { class: "fr-kachel " + kl, on: { click: f } }, h("b", {}, titel), h("span", {}, text));
  ansicht.append(h("div", { class: "fr-seite" },
    h("div", { class: "fr-held" }, h("h1", {}, "Fünf Reiche"), h("p", {}, "Das Sammelkartenspiel von Pipo am choche. Ruf Wesen, wirke Zauber und bring die Lebenspunkte deines Gegners von 20 auf 0.")),
    h("div", { class: "fr-kacheln" },
      kachel("Übemodus", "Spiel gegen den Lehrer-Bot. Er erklärt dir jeden Schritt und du kannst Züge zurücknehmen.", () => spielWahl(true), "fr-k-ueben"),
      kachel("Gegen den Bot", "Eine richtige Partie, ohne Hilfe.", () => spielWahl(false), "fr-k-bot"),
      kachel("Laden", "Booster und einzelne Karten mit deinen Sternen kaufen.", laden, "fr-k-laden"),
      kachel("Decks", "Baue eigene Decks aus deiner Sammlung (mindestens 60 Karten).", deckListe, "fr-k-decks"),
      kachel("Sammlung", "Alle Karten ansehen, die es gibt.", sammlungAnsicht, "fr-k-sammlung"),
      kachel("Regeln", "So funktioniert das Spiel.", regeln, "fr-k-regeln")),
    S.TEST ? h("p", { class: "fr-hinweis" }, "Testlink: Du spielst mit 2000 Test-Sternen, deine echten Sterne bleiben unberührt.") : null));
}

/* ---------- Spiel starten ---------- */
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
  ansicht.append(h("div", { class: "fr-seite" }, leiste(ueben ? "Übemodus" : "Gegen den Bot", menue),
    h("h3", {}, "Dein Deck"), liste, h("h3", {}, "Deck des Bots"), gsel,
    h("p", {}, h("button", { class: "fr-knopf fr-gross", on: { click: () => {
      const d = meine[wahl]; if (!d || R.deckOk(d.karten, KARTEN) || S.fehlend(d.karten).length) return;
      S.aktivSetzen(wahl);
      const gk = gegner === "zufall" ? Object.keys(STARTDECKS)[Math.floor(Math.random() * 5)] : gegner;
      neuesSpiel(d.karten, STARTDECKS[gk].karten, ueben);
    } } }, "Partie starten"))));
}

/* ---------- Die Partie ---------- */
if (typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__fr = { get z(){ return z; }, tun: a => tun(a), botZug };
let z = null, ueben = false, verlauf = [], modus = null, auswahl = [], blockWahl = null, zielModus = null, botTimer = 0, letzterLog = 0, sprechblase = "", alleSchritte = false;
function neuesSpiel(meinDeck, botDeck, mitLehrer){
  ueben = mitLehrer; verlauf = []; ratText = ""; warnung = null; auswahl = []; blockWahl = null; zielModus = null; letzterLog = 0; sprechblase = "";
  z = R.neuesSpiel({ decks: [meinDeck, botDeck], namen: ["Du", "Bot"] });
  R.weiter(z);
  zurueckZiel = () => { if (z.ende || confirmBox("Partie verlassen? Sie zählt dann als verloren.")) menue(); };
  ansicht.innerHTML = "";
  ansicht.append(h("div", { class: "fr-tisch", id: "frTisch" }));
  takt();
}
function takt(){
  clearTimeout(botTimer);
  zeichneTisch();
  if (z.ende){ ende(); return; }
  const wer = z.wahl ? z.wahl.spieler : z.prio;
  if (wer === BOT){ botTimer = setTimeout(botSchritt, z.kette.length ? 700 : 450); return; }
  if (wer === ICH && !z.wahl && autoPassen()) botTimer = setTimeout(() => tun({ art: "passen" }, true), 220);
}
function botSchritt(){
  if (!z || z.ende) return;
  const wer = z.wahl ? z.wahl.spieler : z.prio; if (wer !== BOT) return takt();
  const vor = z.log.length;
  const a = botZug(z, BOT) || { art: "passen" };
  const f = R.aktion(z, BOT, a);
  if (f) R.aktion(z, BOT, { art: "passen" });
  if (ueben){ const t = botErklaert(z, z.log.slice(vor)); if (t) sprechblase = t; }
  takt();
}
/* Priorität automatisch weitergeben, wenn man nichts Sinnvolles tun kann (oder an ruhigen Stellen) */
function autoPassen(){
  if (zielModus) return false;
  const m = R.moeglich(z, ICH);
  if (!m.length) return true;
  if (alleSchritte) return false;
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
  if (!z) return;
  /* Trainer: vor dem Weitergehen warnen, wenn man etwas Wichtiges vergisst (zweiter Klick geht trotzdem weiter) */
  if (!auto && ueben && a.art === "passen" && !z.kette.length && z.aktiv === ICH && /^haupt/.test(z.schritt)){
    const w = vergessen();
    if (w && warnung !== w){ warnung = w; sprechblase = ""; ratText = w + " Drück nochmals «" + weiterText() + "», wenn du trotzdem weiter willst."; zeichneTisch(); return; }
  }
  warnung = null;
  const rat = !auto && ueben ? trainerRat(a) : "";
  if (!auto && ueben) verlauf.push(R.kopie(z));
  if (verlauf.length > 40) verlauf.shift();
  const f = R.aktion(z, ICH, a);
  if (f){ if (!auto) verlauf.pop(); meldung(f); }
  zielModus = null; auswahl = []; blockWahl = null; sprechblase = ""; ratText = f ? "" : rat;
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
    if (!zuviel.length && !zuwenig.length) return ich.size ? "Gut angegriffen! 👍" : "";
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
    return Object.keys(ich).length ? "Gut geblockt! 👍" : "";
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
  z = verlauf.pop(); zielModus = null; auswahl = []; blockWahl = null; sprechblase = "Zug zurückgenommen."; takt();
}
let meldTimer = 0;
function meldung(t){
  let m = wurzel.querySelector(".fr-meldung"); if (!m){ m = h("div", { class: "fr-meldung" }); wurzel.append(m); }
  m.textContent = t; m.classList.add("an"); clearTimeout(meldTimer); meldTimer = setTimeout(() => m.classList.remove("an"), 2600);
}

/* Klick auf eine Karte (Hand oder Feld) */
function klick(id){
  if (!z || z.ende) return;
  const o = z.obj[id]; if (!o) return;
  const w = z.wahl;
  if (zielModus){ zielGewaehlt(id); return; }
  if (w && w.spieler === ICH){
    if (w.art === "angriff"){ if (R.kannAngreifen(z, ICH, id)){ auswahl = auswahl.includes(id) ? auswahl.filter(x => x !== id) : auswahl.concat(id); zeichneTisch(); } return; }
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
function zeichneTisch(){
  const t = document.getElementById("frTisch"); if (!t || !z) return;
  if (z.wahl && z.wahl.spieler === ICH && z.wahl.art === "ausloeserziel" && !zielModus)
    zielModus = { art: "ausloeser", id: z.wahl.ausl.quelle, arten: R.zielArten(z.wahl.ausl.t), ziele: [] };
  const ziele = zielModus ? new Set(R.zielOptionen(z, zielModus.arten[zielModus.ziele.length], ICH, zielModus.id).filter(x => typeof x === "string")) : null;
  const spielerZiel = zielModus ? R.zielOptionen(z, zielModus.arten[zielModus.ziele.length], ICH, zielModus.id).filter(x => typeof x === "number") : [];
  const lt = ueben ? tipp(z) : null;
  const tippIds = new Set(lt && lt.ids || []);
  const spielbar = new Set(R.moeglich(z, ICH).map(x => x.id));
  const w = z.wahl && z.wahl.spieler === ICH ? z.wahl : null;
  const angriffMoeglich = w && w.art === "angriff" ? new Set(z.feld.filter(id => R.kannAngreifen(z, ICH, id))) : null;
  const block = (modus && modus.block) || {};

  const feldKarte = (id) => {
    const o = z.obj[id], d = R.def(o);
    const el = karte(d, { o, z });
    el.classList.add("fr-feldkarte");
    if (o.getappt) el.classList.add("getappt");
    if (o.neu && d.typ === "wesen" && R.einsatzschwach(z, id) && o.kontrolle === z.aktiv) el.classList.add("neu");
    if (z.kampf && z.kampf.angreifer[id]) el.classList.add("greift");
    if (z.kampf && z.kampf.blocker[id]) el.classList.add("blockt");
    if (ziele && ziele.has(id)) el.classList.add("ziel");
    if (zielModus && zielModus.ziele.includes(id)) el.classList.add("gewaehlt");
    if (angriffMoeglich && angriffMoeglich.has(id)) el.classList.add("waehlbar");
    if (w && w.art === "angriff" && auswahl.includes(id)) el.classList.add("gewaehlt", "greift");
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
    const wesen = rest.filter(id => R.istWesen(z, id)), andere = rest.filter(id => !R.istWesen(z, id));
    const reihe = (ids, kl) => h("div", { class: "fr-reihe " + kl }, ids.map(feldKarte));
    return h("div", { class: "fr-seite-feld fr-p" + p }, p === BOT ? [reihe(quellen.concat(andere), "fr-r-quellen"), reihe(wesen, "fr-r-wesen")] : [reihe(wesen, "fr-r-wesen"), reihe(quellen.concat(andere), "fr-r-quellen")]);
  };
  const info = p => {
    const sp = z.spieler[p];
    const el = h("div", { class: "fr-info fr-p" + p + (z.aktiv === p ? " aktiv" : "") + (spielerZiel.includes(p) ? " ziel" : "") + (zielModus && zielModus.ziele.includes(p) ? " gewaehlt" : "") },
      h("b", { class: "fr-name" }, p === ICH ? "Du" : "Bot"),
      h("span", { class: "fr-leben", title: "Lebenspunkte" }, "♥ " + sp.leben),
      h("span", { title: "Karten im Deck" }, "Deck " + sp.deck.length),
      h("button", { class: "fr-ablageknopf", title: "Ablage ansehen", on: { click: e => { e.stopPropagation(); stapelZeigen(sp.ablage, p === ICH ? "Deine Ablage" : "Ablage des Bots"); } } }, "Ablage " + sp.ablage.length),
      p === BOT ? h("span", { title: "Karten auf der Hand" }, "Hand " + sp.hand.length) : null,
      vorratText(sp.vorrat));
    if (spielerZiel.includes(p)) el.addEventListener("click", () => zielGewaehlt(p));
    return el;
  };
  const botHand = h("div", { class: "fr-bothand" }, z.spieler[BOT].hand.map(() => h("div", { class: "fr-rueckseite" })));
  const kette = h("div", { class: "fr-kette" }, z.kette.map((k, i) => {
    const d = k.art === "zauber" ? R.def(z.obj[k.id]) : KARTEN[k.karte];
    const el = karte(d); el.classList.add("fr-kettenkarte", "fr-p" + k.kontrolle);
    if (k.art !== "zauber") el.append(h("span", { class: "fr-fae" }, "Fähigkeit"));
    if (ziele && k.art === "zauber" && ziele.has(k.id)) { el.classList.add("ziel"); el.addEventListener("click", () => zielGewaehlt(k.id)); }
    else el.addEventListener("click", () => zoomDef(d));
    return el;
  }));
  const schritte = h("div", { class: "fr-schritte" }, R.SCHRITTE.filter(s => s !== "enttappen" && s !== "aufraeumen").map(s =>
    h("span", { class: (z.schritt === s ? "an " : "") + (s === "erstschaden" ? "fr-klein" : ""), title: R.SCHRITT_NAME[s] }, KURZ[s])));
  const hand = h("div", { class: "fr-hand" }, z.spieler[ICH].hand.map(id => {
    const o = z.obj[id], el = karte(R.def(o));
    el.classList.add("fr-handkarte");
    if (spielbar.has(id) && !w && !zielModus) el.classList.add("spielbar");
    if (auswahl.includes(id)) el.classList.add("gewaehlt");
    if (tippIds.has(id)) el.classList.add("tipp");
    el.addEventListener("click", () => klick(id));
    return el;
  }));
  t.innerHTML = "";
  t.append(
    h("div", { class: "fr-oben" }, info(BOT), botHand, h("div", { class: "fr-werkzeug" },
      ueben ? h("button", { class: "fr-knopf klein", disabled: !verlauf.length, on: { click: zurueck } }, "↶ Zug zurück") : null,
      h("button", { class: "fr-knopf klein", on: { click: logZeigen } }, "Verlauf"),
      h("button", { class: "fr-knopf klein" + (alleSchritte ? " an" : ""), title: "In jedem Schritt anhalten (sonst gibt das Spiel die Priorität automatisch weiter, wenn du nichts Sinnvolles tun kannst)", on: { click: () => { alleSchritte = !alleSchritte; takt(); } } }, "Alle Schritte"),
      h("button", { class: "fr-knopf klein", on: { click: () => { if (confirmBox("Partie aufgeben?")) { R.aktion(z, ICH, { art: "aufgeben" }); takt(); } } } }, "Aufgeben"))),
    seite(BOT),
    h("div", { class: "fr-mitte" }, schritte, kette, steuerung(lt)),
    seite(ICH),
    h("div", { class: "fr-unten" }, info(ICH)),
    hand);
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
  const box = h("div", { class: "fr-steuer" });
  const w = z.wahl && z.wahl.spieler === ICH ? z.wahl : null;
  let text = "", knoepfe = [];
  if (zielModus){
    const art = zielModus.arten[zielModus.ziele.length];
    text = `Wähle ${ZIEL_NAME[art] || "ein Ziel"}.`;
    if (zielModus.art !== "ausloeser") knoepfe.push(h("button", { class: "fr-knopf", on: { click: () => { zielModus = null; zeichneTisch(); } } }, "Abbrechen"));
  } else if (w){
    if (w.art === "mulligan"){ text = `Deine Starthand (${z.spieler[ICH].hand.length} Karten). Behalten oder Mulligan (neu ziehen, dafür später eine Karte weniger)?`;
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => tun({ art: "wahl", mulligan: false }) } }, "Behalten"),
        h("button", { class: "fr-knopf", on: { click: () => tun({ art: "wahl", mulligan: true }) } }, "Mulligan")); }
    else if (w.art === "unterlegen" || w.art === "abwerfen"){ text = w.art === "unterlegen" ? `Wähle ${w.n} Karte(n) aus deiner Hand, die unter dein Deck kommen.` : `Zu viele Karten auf der Hand: wirf ${w.n} ab.`;
      knoepfe.push(h("button", { class: "fr-knopf haupt", disabled: auswahl.length !== w.n, on: { click: () => tun({ art: "wahl", ids: auswahl }) } }, `Bestätigen (${auswahl.length}/${w.n})`)); }
    else if (w.art === "angriff"){ text = "Wähle deine Angreifer (antippen).";
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => tun({ art: "wahl", ids: auswahl }) } }, auswahl.length ? `Angreifen (${auswahl.length})` : "Nicht angreifen"),
        h("button", { class: "fr-knopf", on: { click: () => { auswahl = z.feld.filter(id => R.kannAngreifen(z, ICH, id)); zeichneTisch(); } } }, "Alle")); }
    else if (w.art === "block"){ const b = (modus && modus.block) || {};
      text = blockWahl ? "Jetzt den Angreifer antippen, den es blocken soll." : "Tippe eines deiner Wesen und dann einen Angreifer, um zu blocken.";
      knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => { const block = Object.assign({}, b); modus = null; tun({ art: "wahl", block }); } } }, Object.keys(b).length ? `Blocken (${Object.keys(b).length})` : "Nicht blocken")); }
    else if (w.art === "opfern") text = "Wähle eines deiner Wesen zum Opfern.";
  } else if (z.prio === ICH){
    text = z.kette.length ? "Etwas liegt auf der Kette. Antworten oder auflösen lassen?" : `${z.aktiv === ICH ? "Dein Zug" : "Zug des Bots"}: ${R.SCHRITT_NAME[z.schritt]}`;
    knoepfe.push(h("button", { class: "fr-knopf haupt", on: { click: () => tun({ art: "passen" }) } }, z.kette.length ? "Auflösen" : weiterText()));
  } else text = "Der Bot ist dran …";
  box.append(h("div", { class: "fr-steuertext" }, text), h("div", { class: "fr-knoepfe" }, knoepfe));
  if (lt || sprechblase) box.append(h("div", { class: "fr-lehrer" }, h("i", { class: "fr-lehrer-bild", html: LEHRER_SVG }),
    h("div", {}, ratText ? h("p", { class: "fr-rat" }, ratText) : null, sprechblase ? h("p", { class: "fr-bot" }, sprechblase) : null, lt ? h("p", {}, lt.text) : null)));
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
  const t = document.getElementById("frTisch"); if (!t) return;
  const sieg = z.ende.sieger === ICH;
  t.append(h("div", { class: "fr-overlay" }, h("div", { class: "fr-dialog" },
    h("h2", {}, z.ende.sieger == null ? "Unentschieden" : sieg ? "Gewonnen!" : "Verloren"),
    h("p", {}, sieg ? "Stark gespielt!" : "Beim nächsten Mal klappt es bestimmt."),
    h("div", { class: "fr-knoepfe" },
      h("button", { class: "fr-knopf haupt", on: { click: () => spielWahl(ueben) } }, "Nochmals"),
      h("button", { class: "fr-knopf", on: { click: menue } }, "Menü")))));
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
function zoomDef(d, o){
  zoomEl.innerHTML = "";
  const kw = [...(o && z ? R.werte(z, o.id).kw : new Set(d.kw || []))].filter(k => R.KW_TEXT[k]);
  zoomEl.append(h("div", { class: "fr-zoominhalt" }, karte(d, { gross: true, o: o && o.zone === "feld" ? o : null, z }),
    kw.length ? h("div", { class: "fr-kwliste" }, kw.map(k => h("p", {}, h("b", {}, R.KW_NAME[k] + ": "), R.KW_TEXT[k]))) : null));
  zoomEl.classList.add("an");
}

/* ---------- Laden ---------- */
function laden(){
  ansicht.innerHTML = "";
  const g = S.guthaben();
  const booster = (art) => { const b = S.BOOSTER[art];
    return h("div", { class: "fr-booster fr-b-" + art },
      h("div", { class: "fr-packung" + (b.reich ? " fr-p-" + b.reich : ""), html: `<b>${b.name}</b><span>Fünf Reiche</span>${art === "alpha" ? "<i>α</i>" : b.reich ? `<i class="fr-s fr-s-${b.reich}"></i>` : ""}` }),
      h("p", {}, b.text),
      h("button", { class: "fr-knopf haupt", disabled: g < b.preis, on: { click: () => { const ids = S.boosterKaufen(art); if (ids) oeffnen(ids, S.alphaBooster(art), b.name); else meldung("Nicht genug Sterne."); } } }, `★ ${b.preis} kaufen`)); };
  const codeFeld = h("input", { class: "fr-eingabe", placeholder: "VD-ABCD-EFGH", maxlength: 16, autocomplete: "off", spellcheck: "false" });
  const codeKnopf = h("button", { class: "fr-knopf haupt", on: { click: async () => {
    codeKnopf.disabled = true; const r = await S.codeEinloesen(codeFeld.value); codeKnopf.disabled = false;
    if (r.fehler) meldung(r.fehler); else oeffnen(r.ids, S.alphaBooster(r.art), S.BOOSTER[r.art].name); } } }, "Einlösen");
  const codeBox = h("div", { class: "fr-codebox" }, h("div", { class: "fr-packung fr-p-verdienst", html: "<b>Verdienst</b><span>Fünf Reiche</span><i>★</i>" }),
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
        h("small", {}, `${S.SEL_NAME[k.sel]} · du hast ${hat}`),
        h("button", { class: "fr-knopf klein", disabled: S.guthaben() < preis, on: { click: () => { if (S.einzelKaufen(k.id, istAlpha)){ meldung(`${k.name} gekauft!`); laden(); } } } }, `★ ${preis}`)));
    }
    if (liste.length > grenze) einzel.append(h("button", { class: "fr-knopf", on: { click: () => { grenze += 60; zeigen(); } } }, `Mehr anzeigen (${liste.length - grenze} weitere)`));
  };
  let grenze = 60;
  const chips = h("div", { class: "fr-chips" }, [["alle", "Alle"], ["G", "Glut"], ["F", "Flut"], ["W", "Wald"], ["L", "Licht"], ["S", "Schatten"], ["N", "Farblos"]].map(([k, t]) =>
    h("button", { class: "fr-chip" + (k === filter ? " an" : ""), on: { click: e => { filter = k; grenze = 60; chips.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.target)); zeigen(); } } }, t)),
    h("label", { class: "fr-chip" }, h("input", { type: "checkbox", on: { change: e => { istAlpha = e.target.checked; zeigen(); } } }), " Alpha-Set (×" + S.ALPHA_FAKTOR + ")"));
  zeigen();
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Laden", menue),
    h("p", { class: "fr-hinweis" }, "Sterne bekommst du in den Übungsprüfungen und Spielen im Schülerbereich. Es sind die gleichen Sterne wie im Schach."),
    codeBox,
    h("h3", {}, "Booster"),
    h("div", { class: "fr-boosterreihe" }, ["normal", "gross", "G", "F", "W", "L", "S", "alpha"].map(booster)),
    h("h3", {}, "Einzelkarten"), h("p", { class: "fr-hinweis" }, `Preise: gewöhnlich ★${S.PREIS.g}, ungewöhnlich ★${S.PREIS.u}, selten ★${S.PREIS.s}, mythisch ★${S.PREIS.m}. Grund-Quellen sind gratis.`),
    chips, einzel));
}
function oeffnen(ids, istAlpha, titel){
  const ov = dialog(titel || "Booster", h("div", { class: "fr-raster fr-oeffnen" }, ids.map((id, i) => {
    const el = h("div", { class: "fr-dreh", style: `animation-delay:${i * 0.18}s` }, h("div", { class: "fr-rueckseite gross" }), karte(KARTEN[id], { alpha: istAlpha }));
    return el;
  })));
  ov.querySelector(".fr-dialogkopf button").addEventListener("click", laden);
  ov.addEventListener("click", e => { if (e.target === ov) laden(); });
}

/* ---------- Sammlung ---------- */
function sammlungAnsicht(){
  ansicht.innerHTML = "";
  const s = S.sammlung(), a = S.alpha();
  const r = h("div", { class: "fr-raster" });
  let filter = "alle", grenze = 60;
  const zeig = () => { r.innerHTML = "";
  const liste = SAMMEL.filter(k => filter === "alle" || (filter === "meine" ? S.anzahl(k.id) > 0 : String(k.set || 1) === filter));
  for (const k of liste.slice(0, grenze)){
    const n = k.grund ? "∞" : (s[k.id] || 0) + (a[k.id] || 0);
    const el = h("div", { class: "fr-ladenkarte" + (n === 0 ? " fehlt" : "") }, karte(k, { alpha: !!a[k.id] }), h("small", {}, n === "∞" ? "gratis" : `× ${n}${a[k.id] ? ` (davon ${a[k.id]} Alpha)` : ""}`));
    el.querySelector(".fr-karte").addEventListener("click", () => zoomDef(k));
    r.append(el);
  }
  if (liste.length > grenze) r.append(h("button", { class: "fr-knopf", on: { click: () => { grenze += 60; zeig(); } } }, `Mehr anzeigen (${liste.length - grenze} weitere)`)); };
  zeig();
  const SETNAMEN = [["alle", "Alle"], ["meine", "Meine"], ["1", "Grundset"], ["2", "Zweite Welle"], ...SETS.map(x => [String(x.nr), x.name])];
  const chips = h("div", { class: "fr-chips" }, SETNAMEN.map(([k, t]) => h("button", { class: "fr-chip" + (k === filter ? " an" : ""), on: { click: e => { filter = k; grenze = 60; chips.querySelectorAll(".fr-chip").forEach(c => c.classList.toggle("an", c === e.target)); zeig(); } } }, t)));
  const besitz = SAMMEL.filter(k => !k.grund && ((s[k.id] || 0) + (a[k.id] || 0) > 0)).length, alle = SAMMEL.filter(k => !k.grund).length;
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Sammlung", menue), h("p", { class: "fr-hinweis" }, `Du besitzt ${besitz} von ${alle} verschiedenen Karten.`), chips, r));
}

/* ---------- Deckbau ---------- */
function deckListe(){
  ansicht.innerHTML = "";
  const meine = S.decks();
  ansicht.append(h("div", { class: "fr-seite" }, leiste("Decks", menue),
    h("div", { class: "fr-deckwahl" }, meine.map((d, i) => h("button", { class: "fr-deckknopf", on: { click: () => deckbau(i) } }, h("b", {}, d.name), h("small", {}, R.deckOk(d.karten, KARTEN) || `${d.karten.length} Karten`))),
      h("button", { class: "fr-deckknopf neu", on: { click: () => deckbau(null) } }, h("b", {}, "+ Neues Deck"), h("small", {}, "aus deiner Sammlung")))));
}
function deckbau(i){
  const alt = i == null ? { name: "Mein Deck", karten: [] } : S.decks()[i];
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
      i != null ? h("button", { class: "fr-knopf", on: { click: () => { if (confirmBox("Deck löschen?")){ S.deckLoeschen(i); deckListe(); } } } }, "Löschen") : null));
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
    abschnitt("Mulligan", "Gefällt dir deine Starthand nicht, mischst du sie zurück und ziehst 7 neue. Für jeden Mulligan legst du danach eine Karte unter dein Deck."),
    abschnitt("Deckbau", "Ein Deck hat mindestens 60 Karten, höchstens 4 gleiche (ausser Grund-Quellen). Etwa 24 Quellen sind gut."),
    abschnitt("Schlüsselwörter", h("dl", {}, Object.entries(R.KW_TEXT).map(([k, t]) => [h("dt", {}, R.KW_NAME[k]), h("dd", {}, t)]).flat())),
    abschnitt("Bedienung", "Karte antippen = spielen oder Fähigkeit nutzen. Lange drücken (oder Rechtsklick) = Karte gross anzeigen. Das Spiel gibt die Priorität automatisch weiter, wenn du nichts tun kannst; mit «Alle Schritte» hält es überall an.")));
}
