/* Regel-Motor des Kartenspiels «Fünf Reiche» (pipoamchoche.ch/karten/).
   Pipo 17.12.2026: «genau gleiche Regeln» wie im grossen Sammelkartenspiel-Regelwerk, aber eigene Welt und eigene Karten.
   Umgesetzt: Zugablauf mit allen Phasen und Schritten, Priorität und Kette (Stapel), Spontan-Tempo,
   Kraft-Vorrat (leert sich nach jedem Schritt), eine Quelle pro Zug, Einsatzschwäche, Angriff/Blocken
   mit Erstschlag-Schadensschritt, zustandsbasierte Aktionen, ausgelöste und aktivierte Fähigkeiten,
   Ziele (Wirkung entfällt, wenn alle Ziele ungültig sind), Bänne (Auren), Geräte mit Ausrüsten,
   Spielsteine, Handlimit 7, Mulligan (7 ziehen, für jeden Mulligan eine Karte unter das Deck).
   Der Motor ist rein (Zustand = einfaches JSON-Objekt), damit er später auch online laufen kann. */

export const REICHE = { G: "Glut", F: "Flut", W: "Wald", L: "Licht", S: "Schatten" };
export const SCHRITTE = ["enttappen", "versorgung", "ziehen", "haupt1", "kampfbeginn", "angreifer", "blocker",
  "erstschaden", "schaden", "kampfende", "haupt2", "ende", "aufraeumen"];
export const SCHRITT_NAME = { enttappen: "Enttappen", versorgung: "Versorgung", ziehen: "Ziehen", haupt1: "1. Hauptphase",
  kampfbeginn: "Kampfbeginn", angreifer: "Angreifer erklären", blocker: "Blocker erklären", erstschaden: "Erstschlag-Schaden",
  schaden: "Kampfschaden", kampfende: "Kampfende", haupt2: "2. Hauptphase", ende: "Endschritt", aufraeumen: "Aufräumen" };
export const KW_NAME = { fliegen: "Fliegen", netz: "Netz", erstschlag: "Erstschlag", doppelschlag: "Doppelschlag",
  durchbruch: "Durchbruch", waechter: "Wächter", lebensdurst: "Lebensdurst", giftzahn: "Giftzahn", flink: "Flink",
  verteidiger: "Verteidiger", unblockbar: "Unsichtbar", gefesselt: "Gefesselt", unzerstoerbar: "Unzerstörbar", tarnung: "Tarnung", blitzauftritt: "Blitzauftritt" };
export const KW_TEXT = {
  fliegen: "Kann nur von Wesen mit Fliegen oder Netz geblockt werden.",
  netz: "Kann Wesen mit Fliegen blocken.",
  erstschlag: "Teilt Kampfschaden vor Wesen ohne Erstschlag zu.",
  doppelschlag: "Teilt Erstschlag- und normalen Kampfschaden zu.",
  durchbruch: "Überzähliger Kampfschaden geht an den verteidigenden Spieler.",
  waechter: "Wird beim Angreifen nicht getappt.",
  lebensdurst: "Schaden, den dieses Wesen zufügt, gibt dir ebenso viele Lebenspunkte.",
  giftzahn: "Jeder Schaden dieses Wesens an einem Wesen ist tödlich.",
  flink: "Kann sofort angreifen und tappen.",
  verteidiger: "Kann nicht angreifen.",
  unblockbar: "Kann nicht geblockt werden.",
  gefesselt: "Kann weder angreifen noch blocken.",
  unzerstoerbar: "Wird durch Schaden und «zerstören» nicht zerstört.",
  tarnung: "Kann nicht Ziel von Zaubern und Fähigkeiten des Gegners sein.",
  blitzauftritt: "Kann jederzeit gewirkt werden, wenn du Priorität hast."
};
const HANDLIMIT = 7;

let KARTEN = {};
export function kartenSetzen(k){ KARTEN = k; }
export const def = o => KARTEN[o.karte];

/* ---------- Zufall mit Startwert (gleiche Partie auf allen Geräten) ---------- */
function zufall(z){ z.rng = (z.rng + 0x6D2B79F5) | 0; let t = z.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function mischen(z, a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(zufall(z) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }

/* ---------- Spiel erstellen ---------- */
export function neuesSpiel({ decks, namen, seed = Date.now() % 2147483647, start = null }){
  const z = { rng: seed | 0, obj: {}, nr: 0, feld: [], kette: [], spieler: [], zug: 0, aktiv: 0, schritt: "mulligan", prio: null,
    passen: 0, kampf: null, ausl: [], wahl: null, log: [], ende: null, version: 0, wv: 0 };
  decks.forEach((deck, p) => {
    const sp = { name: namen[p], leben: 20, deck: [], hand: [], ablage: [], verbannt: [], vorrat: leerVorrat(), quellen: 0,
      mull: 0, behalten: false, leerGezogen: false, verloren: false };
    z.spieler.push(sp);
    for (const k of deck){ const id = neuesObj(z, k, p, "deck"); sp.deck.push(id); }
    mischen(z, sp.deck);
  });
  z.aktiv = start == null ? (zufall(z) < 0.5 ? 0 : 1) : start;
  z.startSpieler = z.aktiv;
  for (const p of [0, 1]) ziehen(z, p, 7, true);
  log(z, `${z.spieler[z.aktiv].name} beginnt.`);
  z.wahl = { spieler: z.aktiv, art: "mulligan" };
  return z;
}
const leerVorrat = () => ({ G: 0, F: 0, W: 0, L: 0, S: 0, N: 0 });
function neuesObj(z, karte, besitzer, zone){
  const id = "o" + (++z.nr);
  z.obj[id] = { id, karte, besitzer, kontrolle: besitzer, zone, getappt: false, neu: true, schaden: 0, gift: false, marken: 0, an: null, mods: [], stein: false };
  return id;
}
export function log(z, t){ z.log.push(t); if (z.log.length > 200) z.log.shift(); }
const gegner = p => 1 - p;
const name = (z, id) => def(z.obj[id]).name;

/* ---------- Werte eines Objekts (Grundwerte, Marken, Bänne/Geräte, «bis Zugende») ---------- */
export function werte(z, id){
  const o = z.obj[id], d = def(o);
  const w = { kraft: d.kraft || 0, ausdauer: d.ausdauer || 0, kw: new Set(d.kw || []), typ: d.typ };
  w.kraft += o.marken; w.ausdauer += o.marken;
  if (o.zone === "feld"){
    for (const qid of z.feld){
      const q = z.obj[qid], qd = def(q); if (!qd.statisch) continue;
      for (const s of qd.statisch){
        let gilt = false;
        if (s.art === "angelegt") gilt = q.an === id;
        else if (s.art === "herr") gilt = d.typ === "wesen" && q.kontrolle === o.kontrolle && (!s.andere || qid !== id) && (!s.reich || d.reich === s.reich);
        else if (s.art === "gegner") gilt = d.typ === "wesen" && q.kontrolle !== o.kontrolle;
        else if (s.art === "selbst") gilt = qid === id && (!s.wenn || bedingung(z, q, s.wenn));
        if (!gilt) continue;
        w.kraft += s.p || 0; w.ausdauer += s.t || 0;
        for (const k of s.kw || []) w.kw.add(k);
      }
    }
  }
  for (const m of o.mods){ w.kraft += m.p || 0; w.ausdauer += m.t || 0; for (const k of m.kw || []) w.kw.add(k); }
  return w;
}
function bedingung(z, q, wenn){
  if (wenn === "dein_zug") return z.aktiv === q.kontrolle;
  if (wenn === "leben10") return z.spieler[q.kontrolle].leben >= 10;
  if (wenn === "ablage5") return z.spieler[q.kontrolle].ablage.length >= 5;
  return false;
}
export const hat = (z, id, k) => werte(z, id).kw.has(k);
export const istWesen = (z, id) => z.obj[id] && def(z.obj[id]).typ === "wesen";
/* Gefährten (Pipo 18.12.: «Kollegen auf dem Spielfeld, die helfen»): bleiben im Spiel, haben Treuepunkte,
   nutzen einmal pro Zug (nur im eigenen Hauptschritt bei leerer Kette) eine Fähigkeit, die Treue kostet oder bringt.
   Schaden an einem Gefährten nimmt ihm Treue; bei 0 Treue geht er in die Ablage. Wesen können ihn angreifen. */
export const istGefaehrte = (z, id) => z.obj[id] && z.obj[id].zone === "feld" && def(z.obj[id]).typ === "gefaehrte";
export function wertKosten(k){ return Object.values(k || {}).reduce((s, n) => s + n, 0); }

/* ---------- Bewegen zwischen Zonen ---------- */
function ausZone(z, id){
  const o = z.obj[id], sp = z.spieler[o.besitzer];
  for (const a of [sp.deck, sp.hand, sp.ablage, sp.verbannt, z.feld]){ const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); }
}
function bewege(z, id, zone, { oben = true, getappt = false, kontrolle = null } = {}){
  const o = z.obj[id], von = o.zone; ausZone(z, id);
  if (von === "feld"){
    for (const aid of z.feld.slice()) if (z.obj[aid].an === id){
      if (def(z.obj[aid]).typ === "geraet") z.obj[aid].an = null;
    }
    if (z.kampf){ delete z.kampf.angreifer[id]; delete z.kampf.blocker[id]; for (const a of Object.values(z.kampf.angreifer)) a.blocker = a.blocker.filter(b => b !== id); }
  }
  const lki = von === "feld" ? { werte: werte(z, id), kontrolle: o.kontrolle } : null;
  Object.assign(o, { zone, getappt: false, neu: true, schaden: 0, gift: false, marken: 0, mods: [], an: zone === "feld" ? o.an : null });
  if (o.stein && zone !== "feld"){
    if (von === "feld" && zone === "ablage") ereignis(z, { art: "stirbt", id, lki });
    delete z.obj[id]; return lki; }
  const sp = z.spieler[o.besitzer];
  if (zone === "feld"){ o.kontrolle = kontrolle == null ? o.kontrolle : kontrolle; o.getappt = getappt; z.feld.push(id);
    if (def(o).typ === "gefaehrte"){ o.treue = def(o).treue || 0; o.genutzt = 0; } }
  else { o.kontrolle = o.besitzer; o.an = null;
    const a = zone === "hand" ? sp.hand : zone === "ablage" ? sp.ablage : zone === "verbannt" ? sp.verbannt : sp.deck;
    if (zone === "deck" && !oben) a.unshift(id); else a.push(id); }
  if (zone === "feld") ereignis(z, { art: "eintritt", id });
  if (von === "feld" && zone === "ablage" && def(o).typ === "wesen") ereignis(z, { art: "stirbt", id, lki });
  return lki;
}
/* Deck: letzte Stelle = oben */
export function ziehen(z, p, n = 1, still = false){
  const sp = z.spieler[p];
  for (let i = 0; i < n; i++){
    if (!sp.deck.length){ sp.leerGezogen = true; continue; }
    const id = sp.deck[sp.deck.length - 1]; bewege(z, id, "hand");
  }
  if (!still && n > 0) log(z, `${sp.name} zieht ${n === 1 ? "eine Karte" : n + " Karten"}.`);
}

/* ---------- Ereignisse → ausgelöste Fähigkeiten ---------- */
function ereignis(z, e){
  const pruefe = (qid, o, d) => {
    for (const t of d.ausloeser || []){
      let ja = false;
      if (t.wann === "eintritt") ja = e.art === "eintritt" && e.id === qid;
      else if (t.wann === "stirbt") ja = e.art === "stirbt" && e.id === qid;
      else if (t.wann === "angriff") ja = e.art === "angriff" && e.id === qid;
      else if (t.wann === "schaden_spieler") ja = e.art === "kampfschaden_spieler" && e.id === qid;
      else if (t.wann === "versorgung") ja = e.art === "versorgung" && e.spieler === o.kontrolle;
      else if (t.wann === "ende") ja = e.art === "ende" && e.spieler === o.kontrolle;
      else if (t.wann === "eigenes_wesen_kommt") ja = e.art === "eintritt" && e.id !== qid && z.obj[e.id] && z.obj[e.id].kontrolle === o.kontrolle && istWesen(z, e.id);
      else if (t.wann === "eigenes_wesen_stirbt") ja = e.art === "stirbt" && e.id !== qid && e.lki.kontrolle === o.kontrolle;
      else if (t.wann === "zauber") ja = e.art === "zauber" && e.spieler === o.kontrolle && ["spontan", "ritual"].includes(def(z.obj[e.id]).typ);
      else if (t.wann === "gegner_zauber") ja = e.art === "zauber" && e.spieler !== o.kontrolle;
      else if (t.wann === "leben") ja = e.art === "leben" && e.spieler === o.kontrolle;
      if (ja) z.ausl.push({ quelle: qid, karte: o.karte, kontrolle: e.lki && e.id === qid ? e.lki.kontrolle : o.kontrolle, t, bezug: e.id });
    }
  };
  for (const qid of z.feld){ const o = z.obj[qid]; pruefe(qid, o, def(o)); }
  if (e.art === "stirbt"){ const o = z.obj[e.id]; if (o && o.zone === "ablage") pruefe(e.id, o, def(o)); }
}

/* ---------- Ziele ---------- */
/* Arten: wesen, wesen_gegner, wesen_eigen, spieler, beliebig (Wesen oder Spieler), zauber, wesenzauber,
   nichtwesenzauber, bann_geraet, bleibend (alles ausser Quellen), wesen_getappt, wesen_kraft3 (Kraft ≤ 3), ablage_wesen */
export function zielOk(z, art, ziel, wer, quelle){
  if (ziel == null) return false;
  if (typeof ziel === "number"){
    if (!["spieler", "beliebig", "gegner"].includes(art)) return false;
    if (art === "gegner" && ziel === wer) return false;
    return !z.spieler[ziel].verloren;
  }
  const o = z.obj[ziel]; if (!o) return false;
  if (art.endsWith("zauber")){
    const e = z.kette.find(k => k.art === "zauber" && k.id === ziel); if (!e) return false;
    const t = def(o).typ;
    return art === "zauber" || (art === "wesenzauber" ? t === "wesen" : t !== "wesen");
  }
  if (art === "ablage_wesen") return o.zone === "ablage" && o.besitzer === wer && def(o).typ === "wesen";
  if (o.zone !== "feld") return false;
  if (o.kontrolle !== wer && hat(z, ziel, "tarnung")) return false;
  const d = def(o), w = istWesen(z, ziel);
  switch (art){
    case "wesen": return w;
    case "beliebig": return w || d.typ === "gefaehrte";
    case "gefaehrte": return d.typ === "gefaehrte";
    case "gefaehrte_gegner": return d.typ === "gefaehrte" && o.kontrolle !== wer;
    case "wesen_gegner": return w && o.kontrolle !== wer;
    case "wesen_eigen": return w && o.kontrolle === wer;
    case "wesen_anderes": return w && ziel !== quelle;
    case "wesen_getappt": return w && o.getappt;
    case "wesen_angreifend": return w && !!(z.kampf && z.kampf.angreifer[ziel]);
    case "wesen_kraft3": return w && werte(z, ziel).kraft <= 3;
    case "wesen_flieger": return w && hat(z, ziel, "fliegen");
    case "bann_geraet": return d.typ === "bann" || d.typ === "geraet";
    case "bleibend": return d.typ !== "quelle";
    case "quelle": return d.typ === "quelle";
  }
  return false;
}
export function zielOptionen(z, art, wer, quelle){
  const out = [];
  if (["spieler", "beliebig", "gegner"].includes(art)) for (const p of [0, 1]) if (zielOk(z, art, p, wer, quelle)) out.push(p);
  if (art.endsWith("zauber")) { for (const k of z.kette) if (k.art === "zauber" && zielOk(z, art, k.id, wer, quelle)) out.push(k.id); return out; }
  if (art === "ablage_wesen"){ for (const id of z.spieler[wer].ablage) if (zielOk(z, art, id, wer, quelle)) out.push(id); return out; }
  for (const id of z.feld) if (zielOk(z, art, id, wer, quelle)) out.push(id);
  return out;
}
export const zielArten = f => f && f.ziel ? (Array.isArray(f.ziel) ? f.ziel : [f.ziel]) : [];

/* ---------- Kraft (Mana) ---------- */
/* Quellen der Kraft: Vorrat, dann ungetappte Quellen, dann Wesen mit Kraft-Fähigkeit (ohne Einsatzschwäche) */
function kraftQuellen(z, p, ohne = null){
  const out = [];
  for (const id of z.feld){
    const o = z.obj[id], d = def(o);
    if (o.kontrolle !== p || o.getappt || !d.kraft_gibt || id === ohne) continue;
    if (d.typ === "wesen" && einsatzschwach(z, id)) continue;
    out.push({ id, farben: d.kraft_gibt.split(""), wesen: d.typ === "wesen" });
  }
  out.sort((a, b) => (a.wesen - b.wesen) || (a.farben.length - b.farben.length));
  return out;
}
export function bezahlPlan(z, p, kosten, ohne = null){
  if (!kosten) return { tappen: [], vorrat: leerVorrat() };
  const v = Object.assign({}, z.spieler[p].vorrat), nutz = leerVorrat();
  const farbig = [], quellen = kraftQuellen(z, p, ohne);
  for (const f of Object.keys(REICHE)) for (let i = 0; i < (kosten[f] || 0); i++){
    if (v[f] > 0){ v[f]--; nutz[f]++; } else farbig.push(f);
  }
  /* farbige Anforderungen den Quellen zuordnen (Rückverfolgung, wenige Karten) */
  const belegt = new Set();
  const suche = i => {
    if (i === farbig.length) return true;
    for (const q of quellen){ if (belegt.has(q.id) || !q.farben.includes(farbig[i])) continue;
      belegt.add(q.id); if (suche(i + 1)) return true; belegt.delete(q.id); }
    return false;
  };
  if (!suche(0)) return null;
  let rest = kosten.N || 0;
  for (const f of Object.keys(v)) while (rest > 0 && v[f] > 0){ v[f]--; nutz[f]++; rest--; }
  /* farblose Kosten: zuerst Quellen, deren Farben am wenigsten in der Hand gebraucht werden */
  const frei = quellen.filter(q => !belegt.has(q.id));
  for (const q of frei){ if (rest <= 0) break; belegt.add(q.id); rest--; }
  if (rest > 0) return null;
  return { tappen: [...belegt], vorrat: nutz };
}
function bezahle(z, p, plan){
  const sp = z.spieler[p];
  for (const f of Object.keys(plan.vorrat)) sp.vorrat[f] -= plan.vorrat[f];
  for (const id of plan.tappen) z.obj[id].getappt = true;
}
export const kannBezahlen = (z, p, k, ohne) => !!bezahlPlan(z, p, k, ohne);

/* ---------- Was darf ein Spieler gerade tun? ---------- */
export const einsatzschwach = (z, id) => { const o = z.obj[id]; return o.neu && !hat(z, id, "flink"); };
const ritualTempo = (z, p) => z.aktiv === p && (z.schritt === "haupt1" || z.schritt === "haupt2") && z.kette.length === 0;

export function kannSpielen(z, p, id){
  if (z.prio !== p || z.wahl || z.ende) return false;
  const o = z.obj[id]; if (!o || o.zone !== "hand" || o.besitzer !== p) return false;
  const d = def(o);
  if (d.typ === "quelle") return ritualTempo(z, p) && z.spieler[p].quellen < 1;
  const spontan = d.typ === "spontan" || (d.kw || []).includes("blitzauftritt");
  if (!spontan && !ritualTempo(z, p)) return false;
  if (!kannBezahlen(z, p, d.kosten)) return false;
  for (const art of zielArten(d)) if (!zielOptionen(z, art, p, id).length) return false;
  if (d.typ === "bann" && d.anlegen && !zielOptionen(z, d.anlegen, p, id).length) return false;
  return true;
}
export function faehigkeiten(z, p, id){
  const o = z.obj[id]; if (!o || o.zone !== "feld" || o.kontrolle !== p) return [];
  const d = def(o), out = [];
  (d.faehig || []).forEach((f, i) => {
    if (z.prio !== p || z.wahl || z.ende) return;
    if (d.typ === "gefaehrte"){
      if (!ritualTempo(z, p) || o.genutzt === z.zug) return;
      if ((f.treue || 0) < 0 && (o.treue || 0) + f.treue < 0) return;
    }
    if (f.drehen && (o.getappt || (d.typ === "wesen" && einsatzschwach(z, id)))) return;
    if (f.tempo === "ritual" && !ritualTempo(z, p)) return;
    if (f.ausruesten && (!ritualTempo(z, p) || !zielOptionen(z, "wesen_eigen", p, id).filter(x => x !== o.an).length)) return;
    if (!kannBezahlen(z, p, f.kosten, f.drehen ? id : null)) return;
    for (const art of zielArten(f)) if (!zielOptionen(z, art, p, id).length) return;
    out.push(i);
  });
  return out;
}
export function moeglich(z, p){
  if (z.prio !== p || z.wahl || z.ende) return [];
  const out = [];
  for (const id of z.spieler[p].hand) if (kannSpielen(z, p, id)) out.push({ art: "spielen", id });
  for (const id of z.feld) for (const i of faehigkeiten(z, p, id)) out.push({ art: "faehigkeit", id, nr: i });
  return out;
}

/* ---------- Aktionen der Spieler ---------- */
/* a = {art:"passen"} | {art:"spielen", id, ziele:[]} | {art:"faehigkeit", id, nr, ziele:[]} | {art:"wahl", …} */
export function aktion(z, p, a){
  if (z.ende) return "Das Spiel ist vorbei.";
  if (a.art === "aufgeben"){ z.spieler[p].verloren = true; log(z, `${z.spieler[p].name} gibt auf.`); pruefeEnde(z); z.version++; return null; }
  if (z.wahl){
    if (a.art !== "wahl" || z.wahl.spieler !== p) return "Zuerst die offene Entscheidung treffen.";
    const f = wahlTreffen(z, p, a); if (f) return f;
    z.version++; weiter(z); return null;
  }
  if (z.prio !== p) return "Du hast gerade keine Priorität.";
  if (a.art === "passen"){
    z.passen++;
    if (z.passen >= 2){
      z.passen = 0;
      if (z.kette.length){ aufloesen(z); geben(z, z.aktiv); }
      else naechsterSchritt(z);
    } else z.prio = gegner(p);
    z.version++; weiter(z); return null;
  }
  if (a.art === "spielen"){
    if (!kannSpielen(z, p, a.id)) return "Diese Karte kannst du jetzt nicht spielen.";
    const o = z.obj[a.id], d = def(o);
    if (d.typ === "quelle"){
      z.spieler[p].quellen++; bewege(z, a.id, "feld", { kontrolle: p, getappt: !!d.getappt });
      log(z, `${z.spieler[p].name} legt ${d.name}.`);
    } else {
      const ziele = a.ziele || [], arten = zielArten(d).concat(d.typ === "bann" && d.anlegen ? [d.anlegen] : []);
      if (ziele.length !== arten.length || arten.some((art, i) => !zielOk(z, art, ziele[i], p, a.id)) || (new Set(ziele).size !== ziele.length)) return "Ungültige Ziele.";
      bezahle(z, p, bezahlPlan(z, p, d.kosten));
      ausZone(z, a.id); o.zone = "kette";
      z.kette.push({ art: "zauber", id: a.id, kontrolle: p, ziele });
      log(z, `${z.spieler[p].name} wirkt ${d.name}${zieltext(z, ziele)}.`);
      ereignis(z, { art: "zauber", id: a.id, spieler: p });
    }
    z.passen = 0; z.version++; geben(z, p); weiter(z); return null;
  }
  if (a.art === "faehigkeit"){
    if (!faehigkeiten(z, p, a.id).includes(a.nr)) return "Diese Fähigkeit geht jetzt nicht.";
    const o = z.obj[a.id], d = def(o), f = d.faehig[a.nr];
    const ziele = a.ziele || [], arten = f.ausruesten ? ["wesen_eigen"] : zielArten(f);
    if (ziele.length !== arten.length || arten.some((art, i) => !zielOk(z, art, ziele[i], p, a.id))) return "Ungültige Ziele.";
    bezahle(z, p, bezahlPlan(z, p, f.kosten, f.drehen ? a.id : null));
    if (f.drehen) o.getappt = true;
    if (d.typ === "gefaehrte"){ o.treue = (o.treue || 0) + (f.treue || 0); o.genutzt = z.zug; }
    if (f.opfern){ bewege(z, a.id, "ablage"); }
    z.kette.push({ art: "faehigkeit", quelle: a.id, karte: o.karte, kontrolle: p, ziele, f: a.nr });
    log(z, `${z.spieler[p].name} nutzt ${d.name}${zieltext(z, ziele)}.`);
    z.passen = 0; z.version++; geben(z, p); weiter(z); return null;
  }
  return "Unbekannte Aktion.";
}
function zieltext(z, ziele){
  if (!ziele || !ziele.length) return "";
  return " auf " + ziele.map(t => typeof t === "number" ? z.spieler[t].name : name(z, t)).join(" und ");
}

/* ---------- Offene Entscheidungen (Mulligan, Angreifer, Blocker, Abwerfen, Ziele für Auslöser, Opfern) ---------- */
function wahlTreffen(z, p, a){
  const w = z.wahl, sp = z.spieler[p];
  if (w.art === "mulligan"){
    if (a.mulligan && sp.mull < 6){
      sp.mull++; for (const id of sp.hand.slice()) bewege(z, id, "deck"); mischen(z, sp.deck); ziehen(z, p, 7, true);
      log(z, `${sp.name} nimmt einen Mulligan.`); return null;
    }
    if (sp.mull > 0){ z.wahl = { spieler: p, art: "unterlegen", n: sp.mull }; return null; }
    sp.behalten = true; mullWeiter(z, p); return null;
  }
  if (w.art === "unterlegen"){
    const ids = a.ids || [];
    if (ids.length !== w.n || ids.some(id => !sp.hand.includes(id)) || new Set(ids).size !== ids.length) return `Wähle ${w.n} Karte(n).`;
    for (const id of ids) bewege(z, id, "deck", { oben: false });
    log(z, `${sp.name} behält ${sp.hand.length} Karten.`); sp.behalten = true; mullWeiter(z, p); return null;
  }
  if (w.art === "angriff"){
    const ids = a.ids || [], auf = a.auf || {};
    for (const id of ids) if (!kannAngreifen(z, p, id)) return "Dieses Wesen kann nicht angreifen.";
    for (const [an, g] of Object.entries(auf)) if (!ids.includes(an) || !istGefaehrte(z, g) || z.obj[g].kontrolle === p) return "Diesen Gefährten kannst du nicht angreifen.";
    z.wahl = null; z.kampf = { angreifer: {}, blocker: {}, erst: false };
    for (const id of ids){ z.kampf.angreifer[id] = { blocker: [] }; if (auf[id]) z.kampf.angreifer[id].auf = auf[id]; if (!hat(z, id, "waechter")) z.obj[id].getappt = true; }
    if (ids.length){ log(z, `${sp.name} greift an mit ${ids.map(i => name(z, i) + (auf[i] ? " (auf " + name(z, auf[i]) + ")" : "")).join(", ")}.`); for (const id of ids) ereignis(z, { art: "angriff", id }); }
    else z.kampf.keine = true;
    geben(z, z.aktiv); return null;
  }
  if (w.art === "block"){
    const zuord = a.block || {};
    for (const [b, an] of Object.entries(zuord)) if (!kannBlocken(z, p, b, an)) return "Diese Blockierung ist nicht erlaubt.";
    z.wahl = null;
    for (const [b, an] of Object.entries(zuord)){ z.kampf.blocker[b] = an; z.kampf.angreifer[an].blocker.push(b); }
    for (const [an, x] of Object.entries(z.kampf.angreifer)){ x.geblockt = x.blocker.length > 0;
      x.blocker.sort((m, n) => werte(z, m).ausdauer - werte(z, n).ausdauer); }
    const n = Object.keys(zuord).length;
    log(z, n ? `${sp.name} blockt: ${Object.entries(zuord).map(([b, an]) => name(z, b) + " → " + name(z, an)).join(", ")}.` : `${sp.name} blockt nicht.`);
    geben(z, z.aktiv); return null;
  }
  if (w.art === "abwerfen"){
    const ids = a.ids || [];
    if (ids.length !== w.n || ids.some(id => !sp.hand.includes(id)) || new Set(ids).size !== ids.length) return `Wirf ${w.n} Karte(n) ab.`;
    for (const id of ids) bewege(z, id, "ablage");
    log(z, `${sp.name} wirft ${ids.map(i => name(z, i)).join(", ")} ab.`);
    z.wahl = null; if (w.dann === "aufraeumen") aufraeumenFertig(z); return null;
  }
  if (w.art === "opfern"){
    const id = a.id, o = z.obj[id];
    if (!o || o.zone !== "feld" || o.kontrolle !== p || !istWesen(z, id)) return "Wähle eines deiner Wesen.";
    log(z, `${sp.name} opfert ${name(z, id)}.`); bewege(z, id, "ablage"); z.wahl = null; return null;
  }
  if (w.art === "ausloeserziel"){
    const t = w.ausl, arten = zielArten(t.t);
    const ziele = a.ziele || [];
    if (ziele.length !== arten.length || arten.some((art, i) => !zielOk(z, art, ziele[i], p, t.quelle))) return "Ungültiges Ziel.";
    z.wahl = null; z.kette.push({ art: "ausloeser", quelle: t.quelle, karte: t.karte, kontrolle: p, ziele, t: t.t, bezug: t.bezug });
    log(z, `${def({ karte: t.karte }).name}: Fähigkeit${zieltext(z, ziele)}.`);
    return null;
  }
  return "Unbekannte Entscheidung.";
}
function mullWeiter(z, p){
  const q = gegner(p);
  if (!z.spieler[q].behalten){ z.wahl = { spieler: q, art: "mulligan" }; return; }
  z.wahl = null; z.zug = 1; z.schritt = "enttappen"; schrittBeginn(z);
}
export function kannAngreifen(z, p, id){
  const o = z.obj[id]; if (!o || o.zone !== "feld" || o.kontrolle !== p || !istWesen(z, id)) return false;
  return !o.getappt && !einsatzschwach(z, id) && !hat(z, id, "verteidiger") && !hat(z, id, "gefesselt");
}
export function kannBlocken(z, p, b, an){
  const o = z.obj[b]; if (!o || o.zone !== "feld" || o.kontrolle !== p || !istWesen(z, b) || o.getappt || hat(z, b, "gefesselt")) return false;
  if (!z.kampf || !z.kampf.angreifer[an]) return false;
  if (hat(z, an, "fliegen") && !hat(z, b, "fliegen") && !hat(z, b, "netz")) return false;
  if (hat(z, an, "unblockbar")) return false;
  return true;
}

/* ---------- Priorität, Kette, Schritte ---------- */
function geben(z, p){ z.prio = p; }
/* Läuft so lange von selbst, bis jemand etwas entscheiden muss */
export function weiter(z){
  for (let sicher = 0; sicher < 500; sicher++){
    if (z.ende) { z.prio = null; return; }
    if (z.wahl) return;
    zustand(z);
    if (z.ende || z.wahl) continue;
    if (z.ausl.length){ ausloeserAufKette(z); continue; }
    if (z.prio != null) return;
    naechsterSchritt(z);
  }
}
/* Zustandsbasierte Aktionen (in einer Schleife, bis nichts mehr passiert) */
function zustand(z){
  for (let runde = 0; runde < 50; runde++){
    let etwas = false;
    for (const p of [0, 1]){
      const sp = z.spieler[p];
      if (!sp.verloren && (sp.leben <= 0 || sp.leerGezogen)){ sp.verloren = true; etwas = true;
        log(z, sp.leben <= 0 ? `${sp.name} hat keine Lebenspunkte mehr.` : `${sp.name} musste aus einem leeren Deck ziehen.`); }
    }
    if (pruefeEnde(z)) return;
    for (const id of z.feld.slice()){
      const o = z.obj[id]; if (!o) continue; const d = def(o);
      if (d.typ === "wesen"){
        const w = werte(z, id);
        if (w.ausdauer <= 0){ log(z, `${d.name} geht in die Ablage.`); bewege(z, id, "ablage"); etwas = true; continue; }
        if (!w.kw.has("unzerstoerbar") && (o.schaden >= w.ausdauer || (o.gift && o.schaden > 0))){
          log(z, `${d.name} wird zerstört.`); bewege(z, id, "ablage"); etwas = true; continue; }
      }
      if (d.typ === "gefaehrte" && (o.treue || 0) <= 0){ log(z, `${d.name} hat keine Treue mehr und geht in die Ablage.`); bewege(z, id, "ablage"); etwas = true; continue; }
      if (d.typ === "bann" && d.anlegen){
        const ziel = o.an && z.obj[o.an];
        if (!ziel || ziel.zone !== "feld" || !istWesen(z, o.an)){
          bewege(z, id, "ablage"); etwas = true; continue; }
      }
      if (d.typ === "geraet" && o.an){ const t = z.obj[o.an]; if (!t || t.zone !== "feld" || t.kontrolle !== o.kontrolle){ o.an = null; etwas = true; } }
    }
    if (!etwas) return;
  }
}
function pruefeEnde(z){
  const v = z.spieler.map(s => s.verloren);
  if (!v[0] && !v[1]) return false;
  z.ende = v[0] && v[1] ? { sieger: null } : { sieger: v[0] ? 1 : 0 };
  z.prio = null; z.wahl = null;
  log(z, z.ende.sieger == null ? "Unentschieden." : `${z.spieler[z.ende.sieger].name} gewinnt!`);
  return true;
}
/* Ausgelöste Fähigkeiten: zuerst die des aktiven Spielers auf die Kette (APNAP) */
function ausloeserAufKette(z){
  z.ausl.sort((a, b) => (a.kontrolle === z.aktiv ? 0 : 1) - (b.kontrolle === z.aktiv ? 0 : 1));
  while (z.ausl.length){
    const t = z.ausl.shift(), arten = zielArten(t.t);
    if (arten.length){
      const opt = arten.map(art => zielOptionen(z, art, t.kontrolle, t.quelle));
      if (opt.some(o => !o.length)) continue;            /* kein gültiges Ziel: Fähigkeit entfällt */
      if (t.t.auto){ z.kette.push({ art: "ausloeser", quelle: t.quelle, karte: t.karte, kontrolle: t.kontrolle, ziele: opt.map(o => o[0]), t: t.t, bezug: t.bezug }); continue; }
      z.wahl = { spieler: t.kontrolle, art: "ausloeserziel", ausl: t, optionen: opt }; return;
    }
    z.kette.push({ art: "ausloeser", quelle: t.quelle, karte: t.karte, kontrolle: t.kontrolle, ziele: [], t: t.t, bezug: t.bezug });
  }
  if (z.prio == null || z.passen) { z.passen = 0; }
  if (z.prio == null && hatPrioSchritt(z.schritt)) geben(z, z.aktiv);
  else if (z.prio == null) geben(z, z.aktiv);
}
const hatPrioSchritt = s => !["enttappen", "aufraeumen", "mulligan"].includes(s);

function aufloesen(z){
  const e = z.kette.pop(); if (!e) return;
  const kontext = { z, wer: e.kontrolle, ziele: e.ziele, quelle: e.art === "zauber" ? e.id : e.quelle, bezug: e.bezug };
  if (e.art === "zauber"){
    const o = z.obj[e.id], d = def(o);
    const arten = zielArten(d).concat(d.typ === "bann" && d.anlegen ? [d.anlegen] : []);
    if (arten.length && arten.every((art, i) => !zielOk(z, art, e.ziele[i], e.kontrolle, e.id))){
      log(z, `${d.name} hat kein gültiges Ziel mehr und wirkt nicht.`); o.zone = "?"; bewege(z, e.id, "ablage"); return; }
    if (["wesen", "bann", "geraet", "quelle", "gefaehrte"].includes(d.typ)){
      o.zone = "?";
      if (d.typ === "bann" && d.anlegen) o.an = e.ziele[e.ziele.length - 1];
      bewege(z, e.id, "feld", { kontrolle: e.kontrolle });
      log(z, `${d.name} kommt ins Spiel.`);
    } else {
      wirke(kontext, d.wirkung || [], arten);
      o.zone = "?"; bewege(z, e.id, "ablage");
    }
    return;
  }
  const d = KARTEN[e.karte], f = e.art === "faehigkeit" ? d.faehig[e.f] : e.t;
  if (f.ausruesten){ const g = z.obj[e.quelle]; if (g && g.zone === "feld" && zielOk(z, "wesen_eigen", e.ziele[0], e.kontrolle)) { g.an = e.ziele[0]; log(z, `${d.name} wird an ${name(z, e.ziele[0])} angelegt.`); } return; }
  const arten = zielArten(f);
  if (arten.length && arten.every((art, i) => !zielOk(z, art, e.ziele[i], e.kontrolle, e.quelle))){ log(z, `Die Fähigkeit von ${d.name} wirkt nicht (kein Ziel).`); return; }
  wirke(kontext, f.wirkung || [], arten);
}

/* ---------- Wirkungen ---------- */
function wirke(k, liste, arten){
  const { z, wer } = k;
  const zielVon = (n) => { const t = k.ziele[n]; return zielOk(z, arten[n], t, wer, k.quelle) ? t : null; };
  const wen = (x) => {
    if (typeof x === "number") { const t = zielVon(x); return t == null ? [] : [t]; }
    switch (x){
      case "selbst": return z.obj[k.quelle] && z.obj[k.quelle].zone === "feld" ? [k.quelle] : [];
      case "bezug": return z.obj[k.bezug] && z.obj[k.bezug].zone === "feld" ? [k.bezug] : [];
      case "du": return [wer];
      case "gegner": return [gegner(wer)];
      case "alle_spieler": return [0, 1];
      case "alle_wesen": return z.feld.filter(id => istWesen(z, id));
      case "eigene_wesen": return z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle === wer);
      case "andere_eigene": return z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle === wer && id !== k.quelle);
      case "gegner_wesen": return z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle !== wer);
      case "gegner_flieger": return z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle !== wer && hat(z, id, "fliegen"));
      case "angelegt": { const o = z.obj[k.quelle]; return o && o.an && z.obj[o.an] ? [o.an] : []; }
    }
    return [];
  };
  for (const w of liste){
    if (z.ende) return;
    if (w.wenn && !bedingung(z, z.obj[k.quelle] || { kontrolle: wer }, w.wenn)) continue;
    const n = w.n === "wesen_zahl" ? wen("eigene_wesen").length : w.n === "ablage_wesen" ? z.spieler[wer].ablage.filter(i => def(z.obj[i]).typ === "wesen").length : w.n;
    switch (w.op){
      case "schaden": for (const t of wen(w.z)) schaden(z, k.quelle, t, n, false); break;
      case "leben": for (const t of wen(w.z || "du")) lebenAendern(z, t, n); break;
      case "ziehen": for (const t of wen(w.z || "du")) ziehen(z, t, n); break;
      case "zerstoeren": for (const t of wen(w.z)) if (!hat(z, t, "unzerstoerbar")){ log(z, `${name(z, t)} wird zerstört.`); bewege(z, t, "ablage"); } break;
      case "verbannen": for (const t of wen(w.z)){ log(z, `${name(z, t)} wird verbannt.`); bewege(z, t, "verbannt"); } break;
      case "zurueck": for (const t of wen(w.z)){ log(z, `${name(z, t)} geht zurück auf die Hand.`); bewege(z, t, "hand"); } break;
      case "neutralisieren": for (const t of k.ziele){ const i = z.kette.findIndex(e => e.art === "zauber" && e.id === t);
        if (i >= 0){ z.kette.splice(i, 1); log(z, `${name(z, t)} wird neutralisiert.`); z.obj[t].zone = "?"; bewege(z, t, "ablage"); } } break;
      case "staerken": for (const t of wen(w.z)) z.obj[t].mods.push({ p: w.p || 0, t: w.t || 0, kw: w.kw || [] }); break;
      case "marken": for (const t of wen(w.z)) z.obj[t].marken += n; break;
      case "drehen": for (const t of wen(w.z)) z.obj[t].getappt = true; break;
      case "enttappen": for (const t of wen(w.z)) z.obj[t].getappt = false; break;
      case "frieren": for (const t of wen(w.z)){ z.obj[t].getappt = true; z.obj[t].frost = true; } break;
      case "stein": for (let i = 0; i < n; i++){ const id = neuesObj(z, w.karte, wer, "?"); z.obj[id].stein = true; bewege(z, id, "feld", { kontrolle: wer }); } break;
      case "abwerfen": for (const t of wen(w.z || "gegner")){ const h = z.spieler[t].hand;
        for (let i = 0; i < n && h.length; i++){ const id = h[Math.floor(zufall(z) * h.length)]; log(z, `${z.spieler[t].name} wirft ${name(z, id)} ab.`); bewege(z, id, "ablage"); } } break;
      case "muehle": for (const t of wen(w.z || "gegner")){ const d = z.spieler[t].deck; for (let i = 0; i < n && d.length; i++) bewege(z, d[d.length - 1], "ablage"); log(z, `${z.spieler[t].name} legt ${n} Karten vom Deck in die Ablage.`); } break;
      case "ausgraben": for (const t of wen(w.z)){ if (z.obj[t]) bewege(z, t, "hand"); } break;
      case "ausgraben_staerkstes": { const a = z.spieler[wer].ablage.filter(i => def(z.obj[i]).typ === "wesen");
        a.sort((x, y) => wertKosten(def(z.obj[y]).kosten) - wertKosten(def(z.obj[x]).kosten));
        if (a[0]){ log(z, `${name(z, a[0])} kommt aus der Ablage zurück auf die Hand.`); bewege(z, a[0], w.aufsFeld ? "feld" : "hand", { kontrolle: wer }); } break; }
      case "kampf": { const [a, b] = [zielVon(0), zielVon(1)]; if (a == null || b == null) break;
        const ka = werte(z, a).kraft, kb = werte(z, b).kraft; schaden(z, a, b, ka, false); schaden(z, b, a, kb, false);
        log(z, `${name(z, a)} kämpft gegen ${name(z, b)}.`); break; }
      case "quelle_suchen": { const sp = z.spieler[wer];
        const zaehl = {}; for (const id of z.feld) if (z.obj[id].kontrolle === wer && def(z.obj[id]).typ === "quelle") zaehl[def(z.obj[id]).kraft_gibt] = (zaehl[def(z.obj[id]).kraft_gibt] || 0) + 1;
        const q = sp.deck.filter(id => def(z.obj[id]).typ === "quelle" && def(z.obj[id]).grund);
        q.sort((x, y) => (zaehl[def(z.obj[x]).kraft_gibt] || 0) - (zaehl[def(z.obj[y]).kraft_gibt] || 0));
        for (let i = 0; i < (n || 1) && q[i]; i++){ bewege(z, q[i], w.hand ? "hand" : "feld", { getappt: true, kontrolle: wer }); log(z, `${sp.name} holt ${name(z, q[i])} aus dem Deck.`); }
        mischen(z, sp.deck); break; }
      case "opfern_lassen": { const t = gegner(wer); const ws = z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle === t);
        if (ws.length === 1){ log(z, `${z.spieler[t].name} opfert ${name(z, ws[0])}.`); bewege(z, ws[0], "ablage"); }
        else if (ws.length > 1) z.wahl = { spieler: t, art: "opfern" }; break; }
      case "kraft": z.spieler[wer].vorrat[w.farbe] += n; break;
      case "kontrolle": for (const t of wen(w.z)){ z.obj[t].kontrolle = wer; z.obj[t].neu = true; z.obj[t].getappt = false; log(z, `${z.spieler[wer].name} übernimmt ${name(z, t)}.`); } break;
      case "selbst_zurueck": { const o = z.obj[k.quelle]; if (o && o.zone === "ablage"){ log(z, `${def(o).name} kehrt auf die Hand zurück.`); bewege(z, k.quelle, "hand"); } break; }
      case "alle_schaden": for (const t of wen(w.z)) schaden(z, k.quelle, t, n, false); break;
    }
  }
}
function lebenAendern(z, p, n){
  if (!n) return; const sp = z.spieler[p]; sp.leben += n;
  log(z, n > 0 ? `${sp.name} erhält ${n} Lebenspunkte.` : `${sp.name} verliert ${-n} Lebenspunkte.`);
  if (n > 0) ereignis(z, { art: "leben", spieler: p });
}
function schaden(z, quelle, ziel, n, kampf){
  if (n <= 0) return;
  const q = z.obj[quelle], qw = q && q.zone === "feld" ? werte(z, quelle) : (q ? { kw: new Set(def(q).kw || []) } : { kw: new Set() });
  if (typeof ziel === "number"){ z.spieler[ziel].leben -= n; log(z, `${q ? def(q).name : "?"} fügt ${z.spieler[ziel].name} ${n} Schaden zu.`);
    if (kampf) ereignis(z, { art: "kampfschaden_spieler", id: quelle }); }
  else { const o = z.obj[ziel]; if (!o || o.zone !== "feld") return;
    if (def(o).typ === "gefaehrte"){ o.treue = (o.treue || 0) - n; log(z, `${q ? def(q).name : "?"} fügt ${def(o).name} ${n} Schaden zu (Treue ${Math.max(0, o.treue)}).`); }
    else { o.schaden += n; if (qw.kw.has("giftzahn")) o.gift = true;
      if (!kampf) log(z, `${q ? def(q).name : "?"} fügt ${def(o).name} ${n} Schaden zu.`); } }
  if (qw.kw.has("lebensdurst") && q) lebenAendern(z, q.kontrolle, n);
}

/* ---------- Schritte ---------- */
function naechsterSchritt(z){
  for (const sp of z.spieler) sp.vorrat = leerVorrat();       /* Kraft-Vorrat leert sich nach jedem Schritt */
  z.prio = null; z.passen = 0;
  let i = SCHRITTE.indexOf(z.schritt) + 1;
  if (i >= SCHRITTE.length){ neuerZug(z); return; }
  let s = SCHRITTE[i];
  if (z.kampf && z.kampf.keine && ["blocker", "erstschaden", "schaden"].includes(s)) s = "kampfende";
  if (s === "erstschaden" && !(z.kampf && Object.keys(z.kampf.angreifer).concat(Object.keys(z.kampf.blocker)).some(id => hat(z, id, "erstschlag") || hat(z, id, "doppelschlag")))) s = "schaden";
  z.schritt = s; schrittBeginn(z);
}
function neuerZug(z){
  z.aktiv = gegner(z.aktiv); z.zug++; z.schritt = "enttappen"; z.kampf = null;
  for (const sp of z.spieler) sp.quellen = 0;
  schrittBeginn(z);
}
function schrittBeginn(z){
  const a = z.aktiv, sp = z.spieler[a];
  switch (z.schritt){
    case "enttappen":
      log(z, `— Zug ${z.zug}: ${sp.name} —`);
      for (const id of z.feld){ const o = z.obj[id]; if (o.kontrolle === a){ o.neu = false; if (o.frost) o.frost = false; else o.getappt = false; } }
      naechsterSchritt(z); return;
    case "versorgung": ereignis(z, { art: "versorgung", spieler: a }); break;
    case "ziehen": if (!(z.zug === 1)) ziehen(z, a, 1); break;
    case "kampfbeginn": z.kampf = null; break;
    case "angreifer": {
      const koennen = z.feld.filter(id => kannAngreifen(z, a, id));
      if (koennen.length){ z.wahl = { spieler: a, art: "angriff" }; return; }
      z.kampf = { angreifer: {}, blocker: {}, keine: true }; break;
    }
    case "blocker": {
      const v = gegner(a);
      const koennen = z.feld.some(b => Object.keys(z.kampf.angreifer).some(an => kannBlocken(z, v, b, an)));
      if (koennen){ z.wahl = { spieler: v, art: "block" }; return; }
      for (const x of Object.values(z.kampf.angreifer)) x.geblockt = false;
      log(z, `${z.spieler[v].name} kann nicht blocken.`);
      break;
    }
    case "erstschaden": kampfSchaden(z, true); z.kampf.erst = true; break;
    case "schaden": kampfSchaden(z, false); break;
    case "kampfende": break;
    case "ende": ereignis(z, { art: "ende", spieler: a }); break;
    case "aufraeumen": {
      const zuviel = sp.hand.length - HANDLIMIT;
      if (zuviel > 0){ z.wahl = { spieler: a, art: "abwerfen", n: zuviel, dann: "aufraeumen" }; return; }
      aufraeumenFertig(z); return;
    }
  }
  geben(z, a);
}
function aufraeumenFertig(z){
  z.kampf = null;
  for (const id of z.feld){ const o = z.obj[id]; o.schaden = 0; o.gift = false; o.mods = []; }
  if (z.ausl.length){ geben(z, z.aktiv); return; }
  z.prio = null;
}
function kampfSchaden(z, erst){
  const k = z.kampf; if (!k) return;
  const teilt = id => { const w = werte(z, id); const d = w.kw.has("doppelschlag"), e = w.kw.has("erstschlag");
    if (erst) return e || d; if (k.erst) return d || !(e); return true; };
  const zuteilen = [];
  for (const [an, x] of Object.entries(k.angreifer)){
    if (!z.obj[an] || z.obj[an].zone !== "feld" || !teilt(an)) continue;
    const w = werte(z, an); let rest = w.kraft; if (rest <= 0) continue;
    const bl = x.blocker.filter(b => z.obj[b] && z.obj[b].zone === "feld");
    const opfer = x.auf && istGefaehrte(z, x.auf) ? x.auf : gegner(z.aktiv);
    if (x.auf && opfer !== x.auf && !x.geblockt) continue; /* angegriffener Gefährte ist schon weg: kein Schaden */
    if (!x.geblockt){ zuteilen.push([an, opfer, rest]); continue; }
    if (!bl.length){ if (w.kw.has("durchbruch") && !(x.auf && opfer !== x.auf)) zuteilen.push([an, opfer, rest]); continue; }
    for (let i = 0; i < bl.length && rest > 0; i++){
      const b = bl[i], bw = werte(z, b), noetig = w.kw.has("giftzahn") ? Math.min(1, Math.max(0, bw.ausdauer - z.obj[b].schaden)) || 1 : Math.max(1, bw.ausdauer - z.obj[b].schaden);
      const n = (i === bl.length - 1 && !w.kw.has("durchbruch")) ? rest : Math.min(rest, noetig);
      zuteilen.push([an, b, n]); rest -= n;
    }
    if (rest > 0 && !(x.auf && opfer !== x.auf)) zuteilen.push([an, opfer, rest]);
  }
  for (const [b, an] of Object.entries(k.blocker)){
    if (!z.obj[b] || z.obj[b].zone !== "feld" || !teilt(b) || !z.obj[an] || z.obj[an].zone !== "feld") continue;
    const n = werte(z, b).kraft; if (n > 0) zuteilen.push([b, an, n]);
  }
  for (const [q, t, n] of zuteilen) schaden(z, q, t, n, true);
  if (zuteilen.length) log(z, `${erst ? "Erstschlag-Schaden" : "Kampfschaden"} wird verteilt.`);
}

/* ---------- Hilfen für Oberfläche und Bot ---------- */
export function deckOk(deck, karten){
  if (deck.length < 60) return `Ein Deck braucht mindestens 60 Karten (jetzt ${deck.length}).`;
  const n = {}; for (const k of deck) n[k] = (n[k] || 0) + 1;
  for (const [k, c] of Object.entries(n)) if (c > 4 && !(karten[k] && karten[k].grund)) return `Höchstens 4 gleiche Karten (${karten[k] ? karten[k].name : k}).`;
  return null;
}
export const kopie = z => JSON.parse(JSON.stringify(z));
