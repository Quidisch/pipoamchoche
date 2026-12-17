/* Deck-Helfer (Pipo 17.12.2026): baut aus der eigenen Sammlung ein spielbares Deck mit 60 Karten.
   Wählt zwei Reiche (oder die gewünschten), achtet auf eine gute Kraftkurve, genug Wesen und 24 passende Quellen. */
import { KARTEN, SAMMEL } from "./karten.js";

const GRUND = { G: "vulkan", F: "bergsee", W: "wald", L: "alpweide", S: "moor" };
const REICHE = ["G", "F", "W", "L", "S"];
const KURVE = { 1: 4, 2: 8, 3: 8, 4: 6, 5: 5, 6: 5 }; /* 36 Karten, die keine Quellen sind */
const summe = k => Object.values(k || {}).reduce((a, b) => a + b, 0);
const farben = k => Object.keys(k || {}).filter(f => f !== "N");

/* Wie gut ist eine Karte ungefähr? (nur für die Auswahl, nicht fürs Spiel) */
export function wert(d){
  let w = { g: 1, u: 2, s: 3, m: 4 }[d.sel] || 1;
  w += (d.kw || []).length * 0.6 + (d.text ? 0.6 : 0);
  if (d.typ === "wesen") w += ((d.kraft || 0) + (d.ausdauer || 0) - 2 * summe(d.kosten)) * 0.35;
  return w;
}
const passt = (d, rs) => farben(d.kosten).every(f => rs.includes(f)) && (!d.reich || rs.includes(d.reich));

function auswahl(rs, anzahl){
  const pool = SAMMEL.filter(d => d.typ !== "quelle" && !d.stein && passt(d, rs) && anzahl(d.id) > 0)
    .map(d => ({ d, w: wert(d), n: Math.min(4, anzahl(d.id)) })).sort((a, b) => b.w - a.w);
  const deck = [], stufe = d => Math.min(6, Math.max(1, summe(d.kosten)));
  const frei = Object.assign({}, KURVE);
  const nehmen = (e, max) => { let k = 0; while (e.n > 0 && k < max && deck.length < 36){ deck.push(e.d.id); e.n--; k++; } };
  /* zuerst Wesen (mindestens 16), dann der Rest nach Kurve */
  for (const e of pool.filter(e => e.d.typ === "wesen")){ const s = stufe(e.d); if (frei[s] > 0 && deck.length < 18){ const vor = deck.length; nehmen(e, Math.min(frei[s], 3)); frei[s] -= deck.length - vor; } }
  for (const e of pool){ const s = stufe(e.d); if (frei[s] > 0){ const vor = deck.length; nehmen(e, Math.min(frei[s], 4)); frei[s] -= deck.length - vor; } }
  for (const e of pool) nehmen(e, 4); /* falls eine Stufe leer blieb: mit den besten übrigen auffüllen */
  return { deck, punkte: deck.reduce((s, id) => s + wert(KARTEN[id]), 0) };
}

export function deckVorschlagen(anzahl, wunsch = null){
  const paare = [];
  if (wunsch && wunsch.length) paare.push(wunsch.slice(0, 2));
  else for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) paare.push([REICHE[i], REICHE[j]]);
  let best = null;
  for (const rs of paare){ const a = auswahl(rs, anzahl); if (!best || a.deck.length > best.deck.length || (a.deck.length === best.deck.length && a.punkte > best.punkte)) best = Object.assign(a, { rs }); }
  const { deck, rs } = best;
  /* Quellen: Doppel-Quellen der zwei Reiche (bis 4 je Sorte), Rest Grund-Quellen nach Bedarf */
  const quellen = [];
  for (const d of SAMMEL) if (d.typ === "quelle" && !d.grund && d.kraft_gibt.split("").every(f => rs.includes(f)) && d.kraft_gibt.length > 1)
    for (let i = 0; i < Math.min(4, anzahl(d.id)) && quellen.length < 6; i++) quellen.push(d.id);
  const bedarf = {}; for (const f of rs) bedarf[f] = 1;
  for (const id of deck) for (const [f, n] of Object.entries(KARTEN[id].kosten || {})) if (f !== "N" && bedarf[f] != null) bedarf[f] += n;
  const gesamt = Object.values(bedarf).reduce((a, b) => a + b, 0), rest = 24 - quellen.length;
  let erst = Math.round(rest * bedarf[rs[0]] / gesamt);
  if (rs.length > 1) erst = Math.max(6, Math.min(rest - 6, erst));
  for (let i = 0; i < rest; i++) quellen.push(GRUND[i < erst || rs.length === 1 ? rs[0] : rs[1]]);
  const fehlt = Math.max(0, 36 - deck.length);
  for (let i = 0; i < fehlt; i++) quellen.push(GRUND[rs[i % rs.length]]); /* zu wenige Karten: mit Quellen auf 60 auffüllen */
  return { karten: quellen.concat(deck), reiche: rs, fehlt };
}
