/* Online-Partien von «Fünf Reiche» (Pipo 17.12.2026: «ich möchte auch noch einen online modus»).
   Gleiche Firebase-Verbindung wie das Schach (anonyme App «schach», ../schach/netz.js).
   Firestore kartenspiel/{Code}: a/b = uid der Spieler, an/bn = Spitznamen, da/db = Decks (Karten-ids),
   s = "wartet" | "laeuft", sd = Startwert des Zufalls, z = Liste der Aktionen (JSON-Text {i, p, a}),
   t/lt = Serverzeiten, lw = «wartet in der Liste» (nur offene Partien), o = "k" (Kinder) | "a" (alle).
   Beide Geräte rechnen mit demselben Regelmotor und denselben Aktionen in derselben Reihenfolge,
   darum sehen beide immer dieselbe Partie. Regeln: firestore.rules (match /kartenspiel/{code}). */

import { verbinden, jetzt } from "../schach/netz.js?v=3";

const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const neuerCode = () => { const z = new Uint32Array(6); crypto.getRandomValues(z); return [...z].map(x => ZEICHEN[x % ZEICHEN.length]).join(""); };
export const codeOk = c => typeof c === "string" && /^[A-HJ-NP-Z2-9]{6}$/.test(c);
export { jetzt };

function lesen(snap){
  if (!snap.exists()) return null;
  const d = snap.data({ serverTimestamps: "estimate" });
  const ms = t => t && t.toMillis ? t.toMillis() : (typeof t === "number" ? t : jetzt());
  const z = (Array.isArray(d.z) ? d.z : []).map(x => { try{ return JSON.parse(x); }catch(e){ return null; } });
  return Object.assign({}, d, { code: snap.id, t: ms(d.t), lt: ms(d.lt), lw: d.lw ? ms(d.lw) : 0, z });
}

export async function meineUid(){ return (await verbinden()).uid; }

export async function erstellen({ name, deck, offen, ort }){
  const { F, db, uid } = await verbinden();
  for (let i = 0; i < 6; i++){
    const code = neuerCode();
    const d = { a: uid, b: "", an: name, bn: "", da: deck, db: [], s: "wartet", sd: 1 + Math.floor(Math.random() * 2147483000),
      z: [], t: F.serverTimestamp(), lt: F.serverTimestamp(), o: ort };
    if (offen) d.lw = F.serverTimestamp();
    try{ await F.setDoc(F.doc(db, "kartenspiel", code), d); return code; }
    catch(e){ if (e.code !== "permission-denied" || i === 5) throw e; }
  }
}

export async function holen(code){
  const { F, db } = await verbinden();
  return lesen(await F.getDoc(F.doc(db, "kartenspiel", code)));
}

export async function beitreten(code, name, deck){
  const { F, db, uid } = await verbinden();
  const d = await holen(code);
  if (!d) throw new Error("fehlt");
  if (d.a === uid || d.b === uid) return d;
  if (d.s !== "wartet") throw new Error("besetzt");
  const p = { b: uid, bn: name, db: deck, s: "laeuft", lt: F.serverTimestamp() };
  if (d.lw) p.lw = F.deleteField();
  await F.updateDoc(F.doc(db, "kartenspiel", code), p);
  return d;
}

/* Offene Partie in der Liste halten (alle 60 s) */
export async function halten(code){
  const { F, db } = await verbinden();
  await F.updateDoc(F.doc(db, "kartenspiel", code), { lw: F.serverTimestamp() });
}

export async function loeschen(code){
  const { F, db } = await verbinden();
  await F.deleteDoc(F.doc(db, "kartenspiel", code));
}

/* Eine Aktion anhängen. i = Nummer, die sie haben soll (Länge der Liste vorher). */
export async function senden(code, i, p, a){
  const { F, db } = await verbinden();
  await F.updateDoc(F.doc(db, "kartenspiel", code), { z: F.arrayUnion(JSON.stringify({ i, p, a })), lt: F.serverTimestamp() });
}

export function beobachten(code, cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    aus = F.onSnapshot(F.doc(db, "kartenspiel", code), snap => cb(lesen(snap)), e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}

export function offenePartien(cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    const q = F.query(F.collection(db, "kartenspiel"), F.where("lw", ">", F.Timestamp.fromMillis(jetzt() - 3 * 60000)), F.orderBy("lw", "desc"), F.limit(20));
    aus = F.onSnapshot(q, s => cb(s.docs.map(lesen).filter(Boolean)), e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}

/* Wer ist gerade im Kartenspiel? (Pipo 17.12.: «zeige im Spiel an, wie viele online sind»)
   kartenOnline/{uid} = { t: Serverzeit, o: Ort }. Jede Minute neu gemeldet; gezählt wird, wer in den letzten 2½ Minuten da war. */
export async function dabei(ort){
  const { F, db, uid } = await verbinden();
  await F.setDoc(F.doc(db, "kartenOnline", uid), { t: F.serverTimestamp(), o: ort });
}
export async function weg(){
  try{ const { F, db, uid } = await verbinden(); await F.deleteDoc(F.doc(db, "kartenOnline", uid)); }catch(e){}
}
export function anwesende(ort, cb){
  let aus = null, ende = false, uhr = 0;
  const neu = () => verbinden().then(({ F, db }) => {
    if (ende) return;
    aus && aus();
    const q = F.query(F.collection(db, "kartenOnline"), F.where("t", ">", F.Timestamp.fromMillis(jetzt() - 150000)), F.limit(100));
    aus = F.onSnapshot(q, s => cb(s.docs.filter(d => d.get("o") === ort).length), e => console.warn(e));
  }, e => console.warn(e));
  neu(); uhr = setInterval(neu, 60000);   /* Zeitfenster nachführen */
  return () => { ende = true; clearInterval(uhr); aus && aus(); };
}

/* ---------- Ergebnis und Rangliste (Pipo 17.12.: «Rangliste und Wertung online») ----------
   Nur wer verloren hat, trägt das Ende ein (g = uid des Siegers): sich selbst zum Verlierer zu machen, bringt nichts.
   Danach zählt jeder die Partie in seiner Wertung kartenRang/{uid}: Sieg +10, Niederlage −6 (nie unter 100), Start 100. */
export async function endeMelden(code, sieger){
  const { F, db } = await verbinden();
  await F.updateDoc(F.doc(db, "kartenspiel", code), { s: "ende", g: sieger, lt: F.serverTimestamp() });
}
export async function rangHolen(uidX){
  const { F, db, uid } = await verbinden();
  const s = await F.getDoc(F.doc(db, "kartenRang", uidX || uid));
  return s.exists() ? Object.assign({ uid: uidX || uid }, s.data()) : null;
}
export async function rangListe(){
  const { F, db } = await verbinden();
  const q = F.query(F.collection(db, "kartenRang"), F.orderBy("p", "desc"), F.limit(50));
  return (await F.getDocs(q)).docs.map(d => Object.assign({ uid: d.id }, d.data()));
}
export async function rangZaehlen(code, name){
  const { F, db, uid } = await verbinden();
  const sp = await holen(code);
  if (!sp || sp.s !== "ende" || !sp.g) return null;
  const ref = F.doc(db, "kartenRang", uid);
  const s = await F.getDoc(ref), o = s.exists() ? s.data() : { p: 100, s: 0, v: 0, cl: [] };
  if ((o.cl || []).includes(code)) return o;
  const n = { n: name, p: o.p, s: o.s, v: o.v, c: code, cl: [...(o.cl || []), code] };
  if (sp.g === uid){ n.p += 10; n.s++; } else { n.p = Math.max(100, n.p - 6); n.v++; }
  await F.setDoc(ref, n);
  return n;
}

/* ---------- Bot-Rangliste (Pipo 19.12.2026: «Rangliste bei Karten auch für Bot-Spiele») ----------
   kartenBotRang/{uid} {n, p, s, t}: jeder Sieg gegen den Bot gibt Punkte je Stufe (wie die Sterne).
   Ein einziges Schreiben pro Sieg, ohne vorheriges Lesen (increment); die Regeln erlauben höchstens 1 Sieg pro Minute. */
export async function botRangZaehlen(name, punkte){
  const { F, db, uid } = await verbinden();
  await F.setDoc(F.doc(db, "kartenBotRang", uid), { n: name, p: F.increment(punkte), s: F.increment(1), t: F.serverTimestamp() }, { merge: true });
}
export async function botRangListe(){
  const { F, db } = await verbinden();
  const q = F.query(F.collection(db, "kartenBotRang"), F.orderBy("p", "desc"), F.limit(50));
  return (await F.getDocs(q)).docs.map(d => Object.assign({ uid: d.id }, d.data()));
}

/* ---------- Protokoll für Herrn Wetter (Pipo 23.12.2026: «mache auch beim Kartenspiel ein Protokoll für mich») ----------
   kartenProtokoll/{Zufalls-id} {u: uid, n: Spitzname oder "", k: Art, w: Text, t: Serverzeit}. Lesen und löschen darf nur
   der Admin (firestore.rules), angezeigt in site/konto/karten-protokoll.js. Herr Wetter selbst wird nicht aufgeschrieben.
   k: da | start | sieg | verloren | remis | booster | tausch | lektion. Fehler (kein Netz, Regel fehlt) stören das Spiel nie. */
export async function protokoll(name, k, w){
  try{
    if (window.istPipo && window.istPipo()) return;
    const { F, db, uid } = await verbinden();
    await F.addDoc(F.collection(db, "kartenProtokoll"), { u: uid, n: String(name || "").slice(0, 20), k, w: String(w).slice(0, 120), t: F.serverTimestamp() });
  }catch(e){ console.warn(e); }
}
