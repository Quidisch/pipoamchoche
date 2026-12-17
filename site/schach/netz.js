/* Verbindung des Online-Schachs zu Firebase (gleiches Projekt wie das Konto der Website).
   Eigene Firebase-App «schach» mit anonymer Anmeldung: Jedes Gerät bekommt eine zufällige Kennung,
   damit nur die beiden Spieler einer Partie ziehen dürfen. Kein Konto, keine E-Mail, nur ein Spitzname.
   Partien liegen in Firestore unter schach/{Code}. Regeln: firestore.rules (match /schach/{code}). */

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
/* Nur für Tests auf dem eigenen Rechner: …/schach/?emu=1 spricht mit dem Firebase-Emulator */
const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu=1\b/.test(location.search);
const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let verbindung = null;
let versatz = 0;          /* Serverzeit − Gerätezeit in ms (aus eigenen Schreibvorgängen geschätzt) */
let gesendet = 0;         /* Zeitpunkt des letzten eigenen Schreibvorgangs mit Serverzeit */

export const jetzt = () => Date.now() + versatz;

/* mitKonto: auf /schach/ gilt ein angemeldetes Website-Konto (bestätigte E-Mail) als Spieler,
   dann sind Wertung und Rangliste auf allen Geräten gleich. Sonst anonym (pro Gerät). */
let mitKonto = false;
export const kontoErlauben = an => { mitKonto = !!an; };
async function konto(){
  if (!mitKonto || EMU) return null;
  try{
    const K = await import("../konto/konto.js");
    const fb = await K.firebase(); if (!fb) return null;
    const u = await K.angemeldet(fb);
    return u && u.emailVerified ? { A: fb.A, F: fb.F, auth: fb.auth, db: fb.db, uid: u.uid, konto: true, name: u.displayName || "" } : null;
  }catch(e){ return null; }
}
export function verbinden(){
  return verbindung ||= (async () => {
    const k = await konto(); if (k) return k;
    const [appM, A, F, cfg] = await Promise.all([
      import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js"),
      import("../schulzimmer/anmeldung-config.js")]);
    const app = appM.getApps().find(a => a.name === "schach") || appM.initializeApp(cfg.firebaseConfig, "schach");
    const auth = A.getAuth(app), db = F.getFirestore(app);
    if (EMU && !window.__schachEmu){
      window.__schachEmu = 1;
      A.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      F.connectFirestoreEmulator(db, "127.0.0.1", 8080);
    }
    await (auth.authStateReady ? auth.authStateReady() : Promise.resolve());
    if (!auth.currentUser) await A.signInAnonymously(auth);
    return { A, F, auth, db, uid: auth.currentUser.uid };
  })().catch(e => { verbindung = null; throw e; });
}

const neuerCode = () => { const z = new Uint32Array(6); crypto.getRandomValues(z); return [...z].map(x => ZEICHEN[x % ZEICHEN.length]).join(""); };
export const codeOk = c => typeof c === "string" && /^[A-HJ-NP-Z2-9]{6}$/.test(c);

/* Firestore-Daten → einfaches Objekt (Zeiten in ms) */
function lesen(snap){
  if (!snap.exists()) return null;
  const d = snap.data({ serverTimestamps: "estimate" });
  const ms = t => t && t.toMillis ? t.toMillis() : (typeof t === "number" ? t : jetzt());
  return Object.assign({}, d, { code: snap.id, lt: ms(d.lt), t: ms(d.t), lw: d.lw ? ms(d.lw) : 0, z: Array.isArray(d.z) ? d.z : [] });
}

/* «SERVER» = Serverzeit, «WEG» = Feld löschen */
function vorbereiten(F, patch){
  const out = {};
  for (const [k, v] of Object.entries(patch)) out[k] = v === "SERVER" ? F.serverTimestamp() : v === "WEG" ? F.deleteField() : v;
  return out;
}

export async function erstellen({ name, farbe, zt, zi, offen, ort, nur = "" }){
  const { F, db, uid } = await verbinden();
  for (let i = 0; i < 6; i++){
    const code = neuerCode();
    const d = { w: farbe === "w" ? uid : "", b: farbe === "b" ? uid : "", wn: farbe === "w" ? name : "", bn: farbe === "b" ? name : "",
      z: [], s: "wartet", e: "", g: "", zt, zi, tw: zt, tb: zt, lt: F.serverTimestamp(), t: F.serverTimestamp(),
      ra: "", rv: "", nur, o: ort };
    if (offen && !nur) d.lw = F.serverTimestamp();
    try{ gesendet = Date.now(); await F.setDoc(F.doc(db, "schach", code), d); return code; }
    catch(e){ if (e.code !== "permission-denied" || i === 5) throw e; } /* Code schon vergeben: neuer Versuch */
  }
}

export async function holen(code){
  const { F, db } = await verbinden();
  return lesen(await F.getDoc(F.doc(db, "schach", code)));
}

/* Freien Platz einer wartenden Partie nehmen */
export async function beitreten(code, name){
  const { F, db, uid } = await verbinden();
  const d = await holen(code);
  if (!d) throw new Error("fehlt");
  if (d.s !== "wartet") throw new Error("besetzt");
  if (d.w === uid || d.b === uid) return d;
  const p = d.w === "" ? { w: uid, wn: name } : { b: uid, bn: name };
  Object.assign(p, { s: "laeuft", lt: "SERVER" });
  if (d.lw) p.lw = "WEG";
  await schreiben(code, p);
  return d;
}

export async function schreiben(code, patch){
  const { F, db } = await verbinden();
  if (patch.lt === "SERVER") gesendet = Date.now();
  await F.updateDoc(F.doc(db, "schach", code), vorbereiten(F, patch));
}

export async function loeschen(code){
  const { F, db } = await verbinden();
  await F.deleteDoc(F.doc(db, "schach", code));
}

/* Eine Partie live verfolgen. cb(daten | null). Gibt eine Funktion zum Beenden zurück. */
export function beobachten(code, cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    aus = F.onSnapshot(F.doc(db, "schach", code), { includeMetadataChanges: false }, snap => {
      const d = lesen(snap);
      /* Serverzeit schätzen: Antwort auf den eigenen Zug, Mitte zwischen Senden und Empfangen */
      if (d && gesendet && !snap.metadata.hasPendingWrites && !snap.metadata.fromCache){
        const mitte = (gesendet + Date.now()) / 2;
        if (Math.abs(d.lt - mitte) < 15000 && Date.now() - gesendet < 15000) versatz = d.lt - mitte;
        gesendet = 0;
      }
      cb(d, snap.metadata.hasPendingWrites);
    }, e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}

/* Offene Partien (in den letzten 6 Minuten bestätigt) live verfolgen */
export function offenePartien(cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    const q = F.query(F.collection(db, "schach"), F.where("lw", ">", F.Timestamp.fromMillis(jetzt() - 6 * 60000)), F.orderBy("lw", "desc"), F.limit(20));
    aus = F.onSnapshot(q, s => cb(s.docs.map(lesen).filter(Boolean)), e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}

export async function meineUid(){ return (await verbinden()).uid; }

/* ---------- Rangliste (schachRang = Seite /schach/, schachRangK = Schülerbereich) ---------- */
const rangSammlung = ort => ort === "k" ? "schachRangK" : "schachRang";
export async function rangHolen(uidX, ort){
  const { F, db } = await verbinden();
  const s = await F.getDoc(F.doc(db, rangSammlung(ort), uidX));
  return s.exists() ? Object.assign({ uid: uidX }, s.data()) : null;
}
export async function rangListe(ort){
  const { F, db } = await verbinden();
  const q = F.query(F.collection(db, rangSammlung(ort)), F.orderBy("p", "desc"), F.limit(50));
  return (await F.getDocs(q)).docs.map(d => Object.assign({ uid: d.id }, d.data()));
}
/* Eine beendete Partie in der eigenen Wertung zählen (die Regeln prüfen Ergebnis und Punkte) */
export async function rangZaehlen(sp, name){
  const { F, db, uid } = await verbinden();
  const ref = F.doc(db, rangSammlung(sp.o), uid);
  const s = await F.getDoc(ref), o = s.exists() ? s.data() : { p: 100, s: 0, r: 0, v: 0, cl: [] };
  if ((o.cl || []).includes(sp.code)) return o;
  const f = sp.w === uid ? "w" : "b";
  const n = { n: name, p: o.p, s: o.s, r: o.r, v: o.v, c: sp.code, cl: [...(o.cl || []), sp.code] };
  if (sp.g === f){ n.p += 10; n.s++; } else if (sp.g === "="){ n.p += 2; n.r++; } else { n.p = Math.max(100, n.p - 6); n.v++; }
  await F.setDoc(ref, n);
  return n;
}

/* ---------- Chat der beiden Spieler (schach/{code}/chat) ---------- */
export const KINDER_SAETZE = ["Hallo! 👋", "Viel Glück! 🍀", "Guter Zug! 👍", "Oh nein! 😅", "Hmm … 🤔", "Wow! 😮", "Gut gespielt! 🏆", "Danke fürs Spiel! 🙂", "Noch eine Partie? ♟️"];
export function chatBeobachten(code, cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    const q = F.query(F.collection(db, "schach", code, "chat"), F.orderBy("zt"), F.limit(100));
    aus = F.onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, f: d.data().f, x: d.data().x }))), e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}
export async function chatSenden(code, f, x){
  const { F, db } = await verbinden();
  await F.addDoc(F.collection(db, "schach", code, "chat"), { f, x, zt: F.serverTimestamp() });
}

/* Direktverbindung (WebRTC): Verbindungsdaten unter schach/{Code}/rtc/{w|b}, nur die beiden Spieler */
export async function rtcSchreiben(code, farbe, daten){
  const { F, db } = await verbinden();
  await F.setDoc(F.doc(db, "schach", code, "rtc", farbe), daten);
}
export function rtcBeobachten(code, farbe, cb, fehler){
  let aus = null, weg = false;
  verbinden().then(({ F, db }) => {
    if (weg) return;
    aus = F.onSnapshot(F.doc(db, "schach", code, "rtc", farbe), s => cb(s.exists() ? s.data() : null), e => fehler && fehler(e));
  }, e => fehler && fehler(e));
  return () => { weg = true; aus && aus(); };
}
