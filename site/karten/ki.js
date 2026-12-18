/* Bot für «Fünf Reiche»: einfache, aber vernünftige Regeln (keine Vorausberechnung).
   botZug(z, p) gibt die nächste Aktion für Spieler p zurück (oder null, wenn er nichts tun muss). */
import { def, werte, hat, moeglich, kannAngreifen, kannBlocken, zielArten, zielOptionen, wertKosten, istWesen, bezahlPlan } from "./regeln.js";

const gegner = p => 1 - p;
const wesenVon = (z, p) => z.feld.filter(id => istWesen(z, id) && z.obj[id].kontrolle === p);
/* Wert eines Wesens auf dem Feld (grob) */
export function wesenWert(z, id){
  const w = werte(z, id); let v = w.kraft * 1.5 + w.ausdauer;
  for (const k of ["fliegen", "erstschlag", "doppelschlag", "giftzahn", "lebensdurst", "durchbruch", "unblockbar", "tarnung"]) if (w.kw.has(k)) v += 1.5;
  if (w.kw.has("verteidiger") || w.kw.has("gefesselt")) v -= w.kraft;
  return v + (def(z.obj[id]).ausloeser ? 1 : 0) + (def(z.obj[id]).statisch ? 2 : 0);
}
const schaedlich = new Set(["schaden", "zerstoeren", "zurueck", "verbannen", "frieren", "drehen", "neutralisieren"]);
function istSchaedlich(f, i = 0){
  const ws = (f.wirkung || []).filter(w => w.z === i || (i === 0 && w.op === "neutralisieren"));
  if (f.ziel === "wesen_gegner" || f.anlegen === "wesen_gegner") return true;
  if (f.ziel === "wesen_eigen" || f.anlegen === "wesen_eigen") return false;
  if (Array.isArray(f.ziel)) return f.ziel[i] !== "wesen_eigen";
  return ws.some(w => schaedlich.has(w.op) || (w.op === "staerken" && (w.t || 0) < 0));
}
/* Bestes Ziel für eine Fähigkeit/einen Zauber */
function zielWaehlen(z, p, f, i, quelle){
  const art = zielArten(f)[i] ?? f.anlegen;
  const opt = zielOptionen(z, art, p, quelle);
  if (!opt.length) return null;
  const boese = istSchaedlich(f, i);
  if (art.endsWith("zauber")) return opt.find(t => z.kette.some(k => k.id === t && k.kontrolle !== p)) ?? null;
  const n = ((f.wirkung || []).find(w => w.op === "schaden" && w.z === i) || {}).n;
  let best = null, bw = -1e9;
  for (const t of opt){
    let s;
    if (typeof t === "number"){
      if (!boese) s = t === p ? 1 : -99;
      else s = t === p ? -99 : (n && z.spieler[t].leben <= n ? 999 : 2);
    } else {
      const o = z.obj[t], eigen = o.kontrolle === p, wert = istWesen(z, t) ? wesenWert(z, t) : 4;
      if (boese){
        if (eigen) s = -50;
        else { s = wert; if (n){ const w = werte(z, t); if (w.ausdauer - o.schaden > n && !w.kw.has("giftzahn")) s = -5; } }
      } else s = eigen ? wert + (z.kampf && z.kampf.angreifer[t] ? 5 : 0) : -50;
    }
    if (s > bw){ bw = s; best = t; }
  }
  return bw <= -5 && boese ? null : best;
}
function zieleFuer(z, p, d, quelle){
  const arten = zielArten(d).concat(d.typ === "bann" && d.anlegen ? [d.anlegen] : []);
  const out = [];
  for (let i = 0; i < arten.length; i++){
    const f = i < zielArten(d).length ? d : { ziel: d.anlegen, anlegen: d.anlegen, wirkung: [] };
    const t = zielWaehlen(z, p, f, i, quelle);
    if (t == null || out.includes(t)) return null;
    out.push(t);
  }
  return out;
}

export function botZug(z, p){
  if (z.ende) return null;
  if (z.wahl && z.wahl.spieler === p) return wahl(z, p);
  if (z.prio !== p || z.wahl) return null;
  const opts = moeglich(z, p);
  const meinZug = z.aktiv === p, haupt = (z.schritt === "haupt1" || z.schritt === "haupt2") && !z.kette.length && meinZug;
  /* 1) Auf gegnerische Zauber reagieren */
  if (z.kette.length && z.kette[z.kette.length - 1].kontrolle !== p){
    const top = z.kette[z.kette.length - 1];
    const wert = top.art === "zauber" ? wertKosten(def(z.obj[top.id]).kosten) : 0;
    for (const o of opts){ if (o.art !== "spielen") continue; const d = def(z.obj[o.id]);
      if ((d.wirkung || []).some(w => w.op === "neutralisieren") && wert >= 3 && top.art === "zauber"){
        const ziele = zieleFuer(z, p, d, o.id); if (ziele) return { art: "spielen", id: o.id, ziele }; } }
  }
  /* 2) Tödlicher Schaden ins Gesicht */
  for (const o of opts){ if (o.art !== "spielen") continue; const d = def(z.obj[o.id]);
    const s = (d.wirkung || []).find(w => w.op === "schaden" && w.z === 0);
    if (s && ["beliebig", "spieler"].includes(d.ziel) && z.spieler[gegner(p)].leben <= s.n) return { art: "spielen", id: o.id, ziele: [gegner(p)] }; }
  /* 3) Hauptphase: Quelle, dann Zauber nach Wert */
  if (haupt){
    const quelle = opts.find(o => o.art === "spielen" && def(z.obj[o.id]).typ === "quelle");
    if (quelle){
      const qs = opts.filter(o => o.art === "spielen" && def(z.obj[o.id]).typ === "quelle");
      const braucht = farbBedarf(z, p);
      qs.sort((a, b) => passt(def(z.obj[b.id]), braucht) - passt(def(z.obj[a.id]), braucht));
      return { art: "spielen", id: qs[0].id };
    }
    const kandidaten = [];
    for (const o of opts){
      if (o.art === "spielen"){
        const d = def(z.obj[o.id]); if (d.typ === "quelle") continue;
        if (d.typ === "spontan" && !lohntSpontanJetzt(z, p, d)) continue;
        if (z.schritt === "haupt1" && d.typ === "wesen" && !hatEile(d) && false) continue;
        const ziele = zieleFuer(z, p, d, o.id); if (ziele === null) continue;
        if (!sinnvoll(z, p, d, ziele)) continue;
        kandidaten.push({ a: { art: "spielen", id: o.id, ziele }, s: wertKosten(d.kosten) * 10 + (d.typ === "wesen" ? 5 : 0) + zauberBonus(z, p, d, ziele) });
      } else {
        const d = def(z.obj[o.id]), f = d.faehig[o.nr];
        if (d.typ === "gefaehrte"){ const k = gefaehrteWahl(z, p, o, d, f); if (k) kandidaten.push(k); continue; }
        if (f.ausruesten){ const ws = wesenVon(z, p).filter(id => id !== z.obj[o.id].an && !hat(z, id, "verteidiger"));
          ws.sort((a, b) => wesenWert(z, b) - wesenWert(z, a)); if (ws[0] && !z.obj[o.id].an) kandidaten.push({ a: { art: "faehigkeit", id: o.id, nr: o.nr, ziele: [ws[0]] }, s: 15 }); continue; }
        if (f.opfern && z.spieler[p].leben > 8) continue;
        if ((f.wirkung || []).some(w => w.op === "staerken")) continue;   /* Pumpen nur im Kampf */
        const ziele = zieleFuer(z, p, f, o.id); if (ziele === null) continue;
        kandidaten.push({ a: { art: "faehigkeit", id: o.id, nr: o.nr, ziele }, s: 3 });
      }
    }
    kandidaten.sort((a, b) => b.s - a.s);
    if (kandidaten.length) return kandidaten[0].a;
    return { art: "passen" };
  }
  /* 4) Kampftricks: eigenes Wesen retten oder gegnerisches töten */
  if (z.kampf && z.schritt === "blocker" && !z.kette.length){
    for (const o of opts){
      if (o.art !== "spielen") continue; const d = def(z.obj[o.id]);
      const st = (d.wirkung || []).find(w => w.op === "staerken" && (w.t || 0) > 0);
      if (st && d.ziel === "wesen"){
        for (const [an, x] of Object.entries(z.kampf.angreifer)){
          const meins = z.obj[an].kontrolle === p ? an : null;
          const paare = meins ? x.blocker.map(b => [an, b]) : x.blocker.filter(b => z.obj[b].kontrolle === p).map(b => [b, an]);
          for (const [m, g] of paare){
            const mw = werte(z, m), gw = werte(z, g);
            if (gw.kraft >= mw.ausdauer - z.obj[m].schaden && gw.kraft < mw.ausdauer + (st.t || 0) && !gw.kw.has("giftzahn")) return { art: "spielen", id: o.id, ziele: [m] };
          }
        }
      }
      if ((d.wirkung || []).some(w => ["zerstoeren", "verbannen"].includes(w.op) || (w.op === "schaden" && w.n >= 3))){
        const ziele = zieleFuer(z, p, d, o.id);
        if (ziele && typeof ziele[0] === "string" && z.kampf.angreifer[ziele[0]] && z.obj[ziele[0]].kontrolle !== p) return { art: "spielen", id: o.id, ziele };
      }
    }
  }
  /* 5) Spontanzauber am Ende des gegnerischen Zuges */
  if (!meinZug && z.schritt === "ende" && !z.kette.length){
    for (const o of opts){ if (o.art !== "spielen") continue; const d = def(z.obj[o.id]);
      if (d.typ !== "spontan" && !(d.kw || []).includes("blitzauftritt")) continue;
      if ((d.wirkung || []).some(w => w.op === "neutralisieren" || w.op === "staerken")) continue;
      const ziele = zieleFuer(z, p, d, o.id); if (ziele && sinnvoll(z, p, d, ziele)) return { art: "spielen", id: o.id, ziele }; }
  }
  return { art: "passen" };
}
const hatEile = d => (d.kw || []).includes("flink");
/* Gefährten: Ultimative Fähigkeit, sobald sie geht; Minus-Fähigkeit, wenn sie sich lohnt und der Gefährte überlebt; sonst Plus */
function gefaehrteWahl(z, p, o, d, f){
  const treue = z.obj[o.id].treue || 0, kost = f.treue || 0, minKost = Math.min(...d.faehig.map(x => x.treue || 0));
  const ziele = zieleFuer(z, p, f, o.id); if (ziele === null) return null;
  const gw = wesenVon(z, gegner(p)), mw = wesenVon(z, p);
  const wirk = f.wirkung || [];
  let s = 20;
  if (kost === minKost && kost < 0) s = treue + kost >= 0 ? 60 : -1;           /* ultimativ */
  else if (kost < 0){
    if (treue + kost < 1) return null;
    const gut = wirk.some(w => ["zerstoeren", "verbannen", "zurueck", "frieren"].includes(w.op)) ? (typeof ziele[0] === "string" && z.obj[ziele[0]].kontrolle !== p && wesenWert(z, ziele[0]) >= 4) || (!f.ziel && gw.length >= 2)
      : wirk.some(w => w.op === "schaden") ? (typeof ziele[0] === "string" ? z.obj[ziele[0]].kontrolle !== p : z.spieler[gegner(p)].leben <= 6)
      : wirk.some(w => w.op === "stein") ? mw.length < gw.length || treue >= 4
      : wirk.some(w => w.op === "marken") ? mw.length > 0 : wirk.some(w => w.op === "ausgraben_staerkstes") ? z.spieler[p].ablage.some(id => def(z.obj[id]).typ === "wesen") : true;
    s = gut ? 40 : -1;
  } else {
    if (wirk.some(w => w.op === "staerken") && (!mw.length || z.schritt !== "haupt1")) s = 5;
  }
  if (s < 0) return null;
  return { a: { art: "faehigkeit", id: o.id, nr: o.nr, ziele }, s };
}
function lohntSpontanJetzt(z, p, d){
  if ((d.wirkung || []).some(w => w.op === "neutralisieren" || w.op === "staerken" || w.op === "frieren")) return false;
  if ((d.wirkung || []).some(w => w.op === "verbannen")) return false;
  return true;
}
function sinnvoll(z, p, d, ziele){
  const ws = d.wirkung || [];
  if (ws.some(w => w.op === "zerstoeren" && w.z === "alle_wesen")){
    const m = wesenVon(z, p).reduce((s, id) => s + wesenWert(z, id), 0), g = wesenVon(z, gegner(p)).reduce((s, id) => s + wesenWert(z, id), 0);
    return g > m + 6;
  }
  if (ws.some(w => w.op === "zurueck" && w.z === "alle_wesen")) return wesenVon(z, gegner(p)).length >= wesenVon(z, p).length + 2;
  if (ws.some(w => (w.op === "schaden" || w.op === "staerken") && w.z === "alle_wesen")){
    const n = (ws.find(w => w.z === "alle_wesen").n) || -(ws.find(w => w.z === "alle_wesen").t);
    const tot = q => wesenVon(z, q).filter(id => werte(z, id).ausdauer - z.obj[id].schaden <= n).length;
    return tot(gegner(p)) >= tot(p) + 1;
  }
  if (ws.some(w => w.op === "opfern_lassen") && !wesenVon(z, gegner(p)).length) return false;
  if (ws.some(w => w.op === "ausgraben_staerkstes") && !z.spieler[p].ablage.some(id => def(z.obj[id]).typ === "wesen")) return false;
  if (ws.some(w => w.op === "kampf")){ const [a, b] = ziele; return werte(z, a).kraft >= werte(z, b).ausdauer && (werte(z, b).kraft < werte(z, a).ausdauer || wesenWert(z, b) > wesenWert(z, a)); }
  if (ws.some(w => w.op === "staerken" && (w.t || 0) > 0) && d.typ !== "bann") return false;
  if (ws.some(w => w.op === "abwerfen") && !z.spieler[gegner(p)].hand.length) return false;
  if (ws.some(w => w.op === "leben" && w.n > 0) && ws.length === 1 && z.spieler[p].leben > 14) return false;
  return true;
}
function zauberBonus(z, p, d, ziele){
  if (ziele && ziele.length && typeof ziele[0] === "string" && z.obj[ziele[0]].kontrolle !== p && istWesen(z, ziele[0])) return wesenWert(z, ziele[0]) * 2;
  return 0;
}
function farbBedarf(z, p){
  const b = {}; for (const id of z.spieler[p].hand){ const k = def(z.obj[id]).kosten || {}; for (const f of Object.keys(k)) if (f !== "N") b[f] = (b[f] || 0) + k[f]; }
  for (const id of z.feld){ const o = z.obj[id]; if (o.kontrolle === p && def(o).kraft_gibt) for (const f of def(o).kraft_gibt) b[f] = (b[f] || 0) - 1.5; }
  return b;
}
const passt = (d, b) => Math.max(...d.kraft_gibt.split("").map(f => b[f] || 0)) - (d.getappt ? 0.5 : 0);

function wahl(z, p){
  const w = z.wahl, sp = z.spieler[p];
  if (w.art === "mulligan"){
    const q = sp.hand.filter(id => def(z.obj[id]).typ === "quelle").length;
    return { art: "wahl", mulligan: sp.mull < 2 && (q < 2 || q > 5) };
  }
  if (w.art === "unterlegen" || w.art === "abwerfen"){
    const h = sp.hand.slice(), q = h.filter(id => def(z.obj[id]).typ === "quelle").length;
    const feldQ = z.feld.filter(id => z.obj[id].kontrolle === p && def(z.obj[id]).typ === "quelle").length;
    h.sort((a, b) => schlecht(b) - schlecht(a));
    function schlecht(id){ const d = def(z.obj[id]); if (d.typ === "quelle") return (q + feldQ > 5 ? 50 : -50); return wertKosten(d.kosten) - feldQ; }
    return { art: "wahl", ids: h.slice(0, w.n) };
  }
  if (w.art === "opfern"){ const ws = wesenVon(z, p); ws.sort((a, b) => wesenWert(z, a) - wesenWert(z, b)); return { art: "wahl", id: ws[0] }; }
  if (w.art === "ausloeserziel"){
    const t = w.ausl, ziele = [];
    for (let i = 0; i < w.optionen.length; i++){ const g = zielWaehlen(z, p, t.t, i, t.quelle); ziele.push(g != null ? g : w.optionen[i][0]); }
    return { art: "wahl", ziele };
  }
  if (w.art === "angriff"){
    const ids = angreifer(z, p), auf = {};
    /* Gefährten des Gegners angreifen, wenn der Gegner nicht fast besiegt ist */
    const gef = z.feld.filter(id => z.obj[id].zone === "feld" && def(z.obj[id]).typ === "gefaehrte" && z.obj[id].kontrolle !== p).sort((a, b) => (z.obj[a].treue || 0) - (z.obj[b].treue || 0));
    const summe = ids.reduce((s, id) => s + werte(z, id).kraft, 0);
    if (gef.length && summe < z.spieler[gegner(p)].leben){
      let rest = z.obj[gef[0]].treue || 0;
      for (const id of ids.slice().sort((a, b) => werte(z, b).kraft - werte(z, a).kraft)){ if (rest <= 0) break; auf[id] = gef[0]; rest -= werte(z, id).kraft; }
    }
    return Object.keys(auf).length ? { art: "wahl", ids, auf } : { art: "wahl", ids };
  }
  if (w.art === "block") return { art: "wahl", block: blocken(z, p) };
  return null;
}
function angreifer(z, p){
  const g = gegner(p), mein = wesenVon(z, p).filter(id => kannAngreifen(z, p, id));
  const blocker = wesenVon(z, g).filter(id => !z.obj[id].getappt && !hat(z, id, "gefesselt"));
  const leben = z.spieler[g].leben;
  const summe = mein.reduce((s, id) => s + Math.max(0, werte(z, id).kraft), 0);
  if (summe >= leben + blocker.reduce((s, id) => s + 0, 0) && blocker.length === 0) return mein;
  const out = [];
  for (const id of mein){
    const w = werte(z, id); if (w.kraft <= 0) continue;
    const koennen = blocker.filter(b => !(w.kw.has("fliegen") && !hat(z, b, "fliegen") && !hat(z, b, "netz")) && !w.kw.has("unblockbar"));
    const toetet = koennen.filter(b => { const bw = werte(z, b); return bw.kraft >= w.ausdauer || bw.kw.has("giftzahn"); });
    const stirbtSelbst = koennen.filter(b => w.kraft >= werte(z, b).ausdauer || w.kw.has("giftzahn"));
    const gefahrlos = toetet.filter(b => !stirbtSelbst.includes(b));
    if (!koennen.length || !toetet.length) out.push(id);
    else if (!gefahrlos.length && w.kw.has("waechter")) out.push(id);
    else if (!gefahrlos.length && wesenWert(z, id) <= Math.min(...toetet.map(b => wesenWert(z, b)))) out.push(id);
  }
  /* Wenn der Gegner schwach ist: alle rein */
  if (leben <= summe - blocker.length * 2 && mein.length > blocker.length) return mein.filter(id => werte(z, id).kraft > 0);
  return out;
}
function blocken(z, p){
  const k = z.kampf, an = Object.keys(k.angreifer), ich = wesenVon(z, p).filter(id => !z.obj[id].getappt);
  an.sort((a, b) => werte(z, b).kraft - werte(z, a).kraft);
  const frei = new Set(ich), zuord = {};
  let eingehend = an.reduce((s, a) => s + Math.max(0, werte(z, a).kraft), 0);
  for (const a of an){
    const aw = werte(z, a);
    const moegl = [...frei].filter(b => kannBlocken(z, p, b, a));
    if (!moegl.length) continue;
    const toetet = b => { const bw = werte(z, b); return bw.kraft >= aw.ausdauer - z.obj[a].schaden || bw.kw.has("giftzahn"); };
    const ueberlebt = b => { const bw = werte(z, b); return aw.kraft < bw.ausdauer - z.obj[b].schaden && !aw.kw.has("giftzahn") && !(aw.kw.has("erstschlag") && false); };
    let wahl = moegl.find(b => toetet(b) && ueberlebt(b))
      || moegl.find(b => ueberlebt(b))
      || moegl.find(b => toetet(b) && wesenWert(z, b) <= wesenWert(z, a));
    if (!wahl && eingehend >= z.spieler[p].leben){ moegl.sort((x, y) => wesenWert(z, x) - wesenWert(z, y)); wahl = moegl[0]; }
    if (wahl){ zuord[wahl] = a; frei.delete(wahl); if (!aw.kw.has("durchbruch")) eingehend -= aw.kraft; }
  }
  return zuord;
}

/* ---------- Schwierigkeitsstufen (Pipo 18.12.: «beim Bot verschiedene Schwierigkeitsstufen») ----------
   leicht: macht oft Fehler (lässt Karten auf der Hand, greift zaghaft an, blockt selten)
   mittel: macht ab und zu Fehler
   schwer: spielt so gut, wie er kann
   profi: spielt so gut, wie er kann, und bekommt ein besonders starkes Deck (siehe spiel.js) */
export const BOT_STUFEN = [
  ["leicht", "Leicht", "Für den Anfang: Der Bot macht viele Fehler."],
  ["mittel", "Mittel", "Der Bot macht ab und zu einen Fehler."],
  ["schwer", "Schwer", "Der Bot spielt so gut, wie er kann."],
  ["profi", "Profi", "Bester Bot mit einem besonders starken Deck."]
];
export function botZugStufe(z, p, stufe = "schwer", zufall = Math.random){
  const a = botZug(z, p);
  if (!a || stufe === "schwer" || stufe === "profi") return a;
  const fehler = stufe === "leicht" ? 0.5 : 0.18;
  if (a.art === "wahl" && z.wahl){
    if (z.wahl.art === "angriff" && a.ids){ const ids = a.ids.filter(() => zufall() > fehler * 0.8), b = { art: "wahl", ids };
      if (a.auf){ const auf = {}; for (const id of ids) if (a.auf[id]) auf[id] = a.auf[id]; if (Object.keys(auf).length) b.auf = auf; }
      return b; }
    if (z.wahl.art === "block" && a.block && zufall() < fehler) return Object.assign({}, a, { block: {} });
    return a;
  }
  if (a.art === "spielen"){
    const d = def(z.obj[a.id]);
    if (d.typ === "quelle") return a; /* Quellen legt er immer */
    if (zufall() < fehler) return { art: "passen" };
    return a;
  }
  if (a.art !== "passen" && zufall() < fehler) return { art: "passen" };
  return a;
}
