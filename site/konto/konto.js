/* Konto für die ganze Website: Anmeldung (Firebase Authentication) und Abgleich der Daten
   zwischen Geräten (Firestore). Rezepte und Schulzimmertafel speichern weiterhin alles im
   Browser (localStorage). Dieses Modul legt eine Kopie davon im Konto ab und holt sie auf
   anderen Geräten wieder herunter.

   Ist das Konto ausgeschaltet (konto-config.js: kontoAktiv = false), macht dieses Modul nichts:
   keine Knöpfe, keine Verbindung zu Firebase, kein Eingriff in den Browserspeicher.

   Abgeglichen werden alle Einträge, die mit «tafel.» oder «rezepte.» beginnen, ausser
   gerätebezogenen (siehe NUR_GERAET). Ablage in Firestore: nutzer/{uid}/daten/{schlüssel},
   grosse Einträge werden in Teile zerlegt (schlüssel~1, schlüssel~2 …). */

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const NUR_GERAET = new Set(["tafel.admin", "tafel.state", "tafel.bgimg", "rezepte.timer"]);
export const gehoertInsKonto = k => typeof k === "string" && (k.startsWith("tafel.") || k.startsWith("rezepte.")) && !NUR_GERAET.has(k);

/* Einträge, die beim ersten Anmelden auf einem Gerät zusammengeführt werden (statt ersetzt):
   Listen werden vereinigt, Sammlungen ergänzt. Bei allen anderen gilt der Stand im Konto. */
const ZUSAMMENFUEHREN = new Set(["tafel.boards", "tafel.classes", "tafel.bgup", "tafel.bgfav", "tafel.myColors",
  "tafel.myThemes", "tafel.folderNames", "rezepte.favoriten", "rezepte.einkauf", "rezepte.einkauf.erledigt",
  "rezepte.einkauf.trotzdem", "rezepte.vorrat", "rezepte.mengen"]);

const STAND = "konto.stand";      /* nur auf diesem Gerät: welches Konto, was ist abgeglichen */
const TEIL = 300000;              /* Zeichen pro Firestore-Dokument (Grenze 1 MB) */

/* Originale des Browserspeichers, damit eigene Schreibvorgänge nicht als Änderung zählen */
const LS = (() => { try{ return window.localStorage; }catch(e){ return null; } })();
const rawGet = k => { try{ return LS.getItem(k); }catch(e){ return null; } };
const rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;
const setRaw = (k, v) => { try{ rawSet.call(LS, k, v); return true; }catch(e){ return false; } };
const removeRaw = k => { try{ rawRemove.call(LS, k); }catch(e){} };

function stand(){ try{ const s = JSON.parse(rawGet(STAND)); if (s && typeof s === "object") return Object.assign({ uid:"", t:{}, n:{}, neu:{} }, s); }catch(e){} return { uid:"", t:{}, n:{}, neu:{} }; }
const standSpeichern = s => setRaw(STAND, JSON.stringify(s));

function lokaleSchluessel(){
  const out = [];
  try{ for (let i = 0; i < LS.length; i++){ const k = LS.key(i); if (gehoertInsKonto(k)) out.push(k); } }catch(e){}
  return out;
}

/* ---------- Einstellungen und Firebase ---------- */
let cfgP, fbP;
export function einstellungen(){
  return cfgP ||= import(new URL("konto-config.js", import.meta.url).href + "?t=" + Date.now())
    .catch(() => ({ kontoAktiv:false, firebaseConfig:null }));
}
export async function firebase(){
  const c = await einstellungen();
  if (!c.kontoAktiv || !c.firebaseConfig) return null;
  return fbP ||= (async () => {
    const [appM, A, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")]);
    const app = appM.getApps().length ? appM.getApp() : appM.initializeApp(c.firebaseConfig);
    /* Firebase App Check (gratis, mit reCAPTCHA v3): Nur Anfragen von pipoamchoche.ch kommen durch,
       Skripte und Bots von anderswo werden abgewiesen. Aktiv, sobald in konto-config.js ein Schlüssel steht. */
    if (c.appCheckKey && !window.__appCheck){
      try{ const AC = await import(SDK + "firebase-app-check.js");
        window.__appCheck = AC.initializeAppCheck(app, { provider: new AC.ReCaptchaV3Provider(c.appCheckKey), isTokenAutoRefreshEnabled: true });
      }catch(e){}
    }
    const auth = A.getAuth(app); auth.languageCode = "de";
    return { A, F, auth, db: F.getFirestore(app) };
  })();
}
/* Wartet, bis Firebase weiss, ob jemand angemeldet ist */
export const angemeldet = fb => new Promise(res => { const off = fb.A.onAuthStateChanged(fb.auth, u => { off(); res(u); }); });
const bestaetigt = u => !!(u && u.emailVerified);

/* ---------- Konto lesen und schreiben ---------- */
/* Nach dem Bestätigen der E-Mail steht im gespeicherten Ausweis (Token) noch «nicht bestätigt».
   Firestore lehnt dann ab. Darum den Ausweis in diesem Fall frisch holen. */
async function frischerAusweis(fb, zwingen){
  const u = fb.auth.currentUser; if (!u) return;
  try{
    if (zwingen){ await u.getIdToken(true); return; }
    const r = await fb.A.getIdTokenResult(u);
    if (u.emailVerified && !r.claims.email_verified) await u.getIdToken(true);
  }catch(e){}
}
/* Firestore-Aufruf, bei «kein Zugriff» einmal mit frischem Ausweis wiederholen */
async function mitAusweis(fb, fn){
  await frischerAusweis(fb, false);
  try{ return await fn(); }
  catch(e){ if (e?.code !== "permission-denied") throw e; await frischerAusweis(fb, true); return await fn(); }
}

async function holen(fb, uid){
  const { F, db } = fb;
  const snap = await F.getDocs(F.collection(db, "nutzer", uid, "daten"));
  const docs = {}; snap.forEach(d => { docs[d.id] = d.data(); });
  const out = {};
  for (const [id, d] of Object.entries(docs)){
    if (id.includes("~") || !d || typeof d.k !== "string") continue;
    if (d.weg){ out[d.k] = { weg:true, t:d.t || 0 }; continue; }
    let v = d.v || "", ganz = true;
    for (let i = 1; i < (d.n || 1); i++){ const p = docs[id + "~" + i]; if (!p){ ganz = false; break; } v += p.v || ""; }
    if (ganz) out[d.k] = { v, t:d.t || 0, n:d.n || 1 };
  }
  return out;
}
async function senden(fb, uid, k, v, t, altN){
  const { F, db } = fb, ref = id => F.doc(db, "nutzer", uid, "daten", id);
  const b = F.writeBatch(db);
  let n = 1;
  if (v === null) b.set(ref(k), { k, weg:true, t });
  else {
    n = Math.max(1, Math.ceil(v.length / TEIL));
    b.set(ref(k), { k, v:v.slice(0, TEIL), t, n });
    for (let i = 1; i < n; i++) b.set(ref(k + "~" + i), { k, v:v.slice(i * TEIL, (i + 1) * TEIL), t });
  }
  for (let i = (v === null ? 1 : n); i < (altN || 1); i++) b.delete(ref(k + "~" + i));
  await b.commit();
  return v === null ? 1 : n;
}

/* ---------- Zusammenführen beim ersten Anmelden auf einem Gerät ---------- */
const sammlung = x => x && typeof x === "object" && !Array.isArray(x);
function mischen(k, lokal, konto){
  if (!ZUSAMMENFUEHREN.has(k)) return konto;
  let a, b; try{ a = JSON.parse(lokal); b = JSON.parse(konto); }catch(e){ return konto; }
  if (Array.isArray(a) && Array.isArray(b)){
    const mitId = x => sammlung(x) && x.id != null;
    const out = [...b];
    if (a.every(mitId) && b.every(mitId)) a.forEach(x => { if (!out.some(y => y.id === x.id)) out.push(x); });
    else { const s = new Set(b.map(x => JSON.stringify(x))); a.forEach(x => { if (!s.has(JSON.stringify(x))) out.push(x); }); }
    return JSON.stringify(out);
  }
  if (sammlung(a) && sammlung(b)) return JSON.stringify(Object.assign({}, a, b));
  return konto;
}

/* ---------- Abgleich ---------- */
let fbAktiv = null, uidAktiv = "", timer = 0, laeuft = null;

/* Änderungen im Browserspeicher bemerken (nur echte Änderungen, nicht gleiches nochmals speichern) */
let beobachtet = false;
function beobachten(){
  if (beobachtet || !LS) return; beobachtet = true;
  Storage.prototype.setItem = function(k, v){
    const vorher = this === LS && gehoertInsKonto(k) ? rawGet(k) : undefined;
    rawSet.call(this, k, v);
    if (vorher !== undefined && vorher !== String(v)) geaendert(k);
  };
  Storage.prototype.removeItem = function(k){
    const vorher = this === LS && gehoertInsKonto(k) ? rawGet(k) : null;
    rawRemove.call(this, k);
    if (vorher !== null) geaendert(k);
  };
  addEventListener("pagehide", () => hochladen());
  document.addEventListener("visibilitychange", () => { if (document.hidden) hochladen(); else nachsehen(); });
}
function geaendert(k){
  if (k === "tafel.name") nameInsKonto();
  const s = stand(); s.neu[k] = Math.max(Date.now(), (s.t[k] || 0) + 1); standSpeichern(s);
  clearTimeout(timer); timer = setTimeout(hochladen, 2000);
}

/* Name: im Konto als Anzeigename gespeichert, auf der Tafel unter «tafel.name» */
const nameLokal = () => { try{ return JSON.parse(rawGet("tafel.name")) || ""; }catch(e){ return ""; } };
/* Namen sind eindeutig (gross/klein egal): Firestore-Sammlung «namen», ein Dokument pro vergebenem Namen */
export const nameSchluessel = n => encodeURIComponent(String(n).normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()).slice(0, 200);
const nameRef = (fb, n) => fb.F.doc(fb.db, "namen", nameSchluessel(n));
/* Ist der Name frei (oder schon der eigene)? */
export async function nameFrei(fb, n, uid){
  const d = await fb.F.getDoc(nameRef(fb, n));
  return !d.exists() || (!!uid && d.data()?.uid === uid);
}
/* Name für dieses Konto reservieren. Wirft {code:"konto/name-vergeben"}, wenn ihn schon jemand hat. */
export async function nameReservieren(fb, uid, n){
  if (await nameFrei(fb, n, uid)){
    try{ await fb.F.setDoc(nameRef(fb, n), { uid }); return; }
    catch(e){ if (!(await nameFrei(fb, n, uid).catch(() => false))) throw Object.assign(new Error("vergeben"), { code:"konto/name-vergeben" }); throw e; }
  }
  throw Object.assign(new Error("vergeben"), { code:"konto/name-vergeben" });
}
export async function nameFreigeben(fb, uid, n){
  if (!n) return;
  try{ const d = await fb.F.getDoc(nameRef(fb, n)); if (d.exists() && d.data()?.uid === uid) await fb.F.deleteDoc(nameRef(fb, n)); }catch(e){}
}
/* Neuen Namen setzen: reservieren, alten freigeben, im Konto speichern */
export async function nameAendern(fb, user, n){
  const alt = (user.displayName || "").trim();
  if (n === alt) return;
  if (nameSchluessel(n) !== nameSchluessel(alt)) await nameReservieren(fb, user.uid, n);
  await fb.A.updateProfile(user, { displayName: n });
  if (nameSchluessel(n) !== nameSchluessel(alt)) await nameFreigeben(fb, user.uid, alt);
}
function nameInsKonto(){
  const u = fbAktiv?.auth.currentUser, n = nameLokal().trim().slice(0, 60);
  if (!u || !n || n === (u.displayName || "")) return;
  nameAendern(fbAktiv, u, n).then(() => begruessen(u)).catch(() => {
    /* Name schon vergeben: auf der Tafel wieder den Namen aus dem Konto zeigen */
    const alt = (u.displayName || "").trim();
    if (alt) LS.setItem("tafel.name", JSON.stringify(alt)); else LS.removeItem("tafel.name");
    begruessen(u);
    dispatchEvent(new CustomEvent("konto-name-vergeben", { detail: { name: n } }));
  });
}
function nameAusKonto(user){
  const n = (user.displayName || "").trim();
  if (!n){ nameInsKonto(); return; }
  /* Konten von vor der Namensregel: Namen nachträglich reservieren, wenn er noch frei ist */
  nameFrei(fbAktiv, n, user.uid).then(frei => { if (frei) fbAktiv.F.setDoc(nameRef(fbAktiv, n), { uid:user.uid }).catch(() => {}); }).catch(() => {});
  if (n !== nameLokal()) LS.setItem("tafel.name", JSON.stringify(n));   /* läuft über die Beobachtung, kommt also auch ins Konto */
}
/* Begrüssung mit Namen: Elemente mit data-konto-gruss="En Guete" werden zu «En Guete, Name!» */
function begruessen(user){
  const n = bestaetigt(user) ? (user.displayName || "").trim() : "";
  document.querySelectorAll("[data-konto-gruss]").forEach(el => { const g = el.dataset.kontoGruss; el.textContent = n ? `${g}, ${n}!` : `${g}!`; });
  dispatchEvent(new CustomEvent("konto", { detail: { name: n } }));
}

export async function hochladen(){
  clearTimeout(timer);
  if (!fbAktiv || !uidAktiv) return;
  if (laeuft) { await laeuft; }
  laeuft = (async () => {
    const s = stand(); if (s.uid !== uidAktiv) return;
    for (const [k, t] of Object.entries(s.neu)){
      try{
        const n = await mitAusweis(fbAktiv, () => senden(fbAktiv, uidAktiv, k, rawGet(k), t, s.n[k]));
        const s2 = stand(); s2.t[k] = t; s2.n[k] = n; if (s2.neu[k] === t) delete s2.neu[k]; standSpeichern(s2);
      }catch(e){ clearTimeout(timer); timer = setTimeout(hochladen, 30000); return; }   /* offline oder Fehler: in 30 Sekunden nochmals */
    }
  })();
  try{ await laeuft; } finally { laeuft = null; }
}

/* Holt den Stand aus dem Konto. Rückgabe: true, wenn sich auf diesem Gerät etwas geändert hat. */
export async function abgleichen(fb, user){
  const uid = user.uid;
  const konto = await mitAusweis(fb, () => holen(fb, uid));
  let s = stand(), anders = false;
  const schreiben = (k, v) => { if (rawGet(k) !== v){ setRaw(k, v); anders = true; } };
  const loeschen = k => { if (rawGet(k) !== null){ removeRaw(k); anders = true; } };

  if (s.uid !== uid){
    const fremd = !!s.uid;                       /* vorher war hier ein anderes Konto angemeldet */
    if (fremd) lokaleSchluessel().forEach(loeschen);
    s = { uid, t:{}, n:{}, neu:{} };
    const jetzt = Date.now();
    const alle = new Set([...lokaleSchluessel(), ...Object.keys(konto)]);
    for (const k of alle){
      if (!gehoertInsKonto(k)) continue;
      const r = konto[k], l = rawGet(k);
      if (r) { s.t[k] = r.t; s.n[k] = r.n || 1; }
      if (l === null){ if (r && !r.weg) schreiben(k, r.v); continue; }
      if (!r || r.weg){ s.neu[k] = Math.max(jetzt, (r?.t || 0) + 1); continue; }   /* nur hier: ins Konto übernehmen */
      const m = mischen(k, l, r.v);
      schreiben(k, m);
      if (m !== r.v) s.neu[k] = Math.max(jetzt, r.t + 1);
    }
  } else {
    for (const [k, r] of Object.entries(konto)){
      if (!gehoertInsKonto(k) || r.t <= (s.t[k] || 0)) continue;
      if (s.neu[k] && s.neu[k] > r.t) continue;       /* hier neuer geändert: bleibt und wird hochgeladen */
      delete s.neu[k];
      if (r.weg) loeschen(k); else schreiben(k, r.v);
      s.t[k] = r.t; s.n[k] = r.n || 1;
    }
  }
  /* E-Mail des Kontos merken (nur auf diesem Gerät): sterne.js schenkt dem Konto von Pipo 10'000 Sterne (Pipo 18.12.) */
  if (user.email) s.mail = String(user.email).toLowerCase();
  /* Name des Kontos merken: passwort.js öffnet die Spiele für freigeschaltete Konten wie «Lio47» (Pipo 18.12.) */
  if (user.displayName) s.name = String(user.displayName).normalize("NFC").trim().toLowerCase();
  standSpeichern(s);
  fbAktiv = fb; uidAktiv = uid;
  await hochladen();
  return anders;
}

/* Beim Zurückkommen auf die Seite: Gibt es im Konto Neueres? Dann ruhig darauf hinweisen. */
let zuletzt = Date.now();
async function nachsehen(){
  if (!fbAktiv || !uidAktiv || Date.now() - zuletzt < 30000) return;
  zuletzt = Date.now();
  try{
    const konto = await mitAusweis(fbAktiv, () => holen(fbAktiv, uidAktiv)), s = stand();
    const neuer = Object.entries(konto).some(([k, r]) => gehoertInsKonto(k) && r.t > (s.t[k] || 0) && !(s.neu[k] > r.t));
    if (neuer) hinweis();
  }catch(e){}
}
function hinweis(){
  if (document.getElementById("kontoNeu")) return;
  const d = document.createElement("div");
  d.id = "kontoNeu"; d.setAttribute("role", "status");
  d.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:300000;display:flex;gap:12px;align-items:center;padding:10px 12px 10px 16px;border-radius:999px;background:#24211d;color:#fff;font:500 .9rem/1.3 Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:calc(100vw - 32px)";
  d.innerHTML = '<span>Auf einem anderen Gerät wurde etwas geändert.</span><button type="button" style="border:0;border-radius:999px;padding:7px 14px;background:#2f6b4f;color:#fff;font:inherit;font-weight:600;cursor:pointer">Neu laden</button>';
  d.querySelector("button").onclick = async () => {
    d.remove();
    try{ await abgleichen(fbAktiv, { uid:uidAktiv }); }catch(e){}
    location.reload();
  };
  document.body.append(d);
}

/* Abmelden: zuerst alles hochladen, dann die Daten auf diesem Gerät entfernen (sie bleiben im Konto). */
export async function abmelden(fb){
  await hochladen();
  if (Object.keys(stand().neu).length) throw Object.assign(new Error("offen"), { code:"konto/offen" });
  lokaleSchluessel().forEach(removeRaw); removeRaw(STAND);
  fbAktiv = null; uidAktiv = "";
  await fb.A.signOut(fb.auth);
}
/* Konto löschen: alle Daten im Konto entfernen. Die Daten auf diesem Gerät bleiben. */
export async function kontoDatenLoeschen(fb, uid){
  const { F, db } = fb;
  await nameFreigeben(fb, uid, fb.auth.currentUser?.displayName || "");
  const snap = await F.getDocs(F.collection(db, "nutzer", uid, "daten"));
  let b = F.writeBatch(db), i = 0;
  for (const d of snap.docs){ b.delete(d.ref); if (++i % 400 === 0){ await b.commit(); b = F.writeBatch(db); } }
  await b.commit();
  /* Eigene Kommentare unter den Rezepten ebenfalls löschen */
  for (let runde = 0; runde < 20; runde++){
    const ks = await F.getDocs(F.query(F.collection(db, "kommentare"), F.where("uid", "==", uid), F.limit(300)));
    if (ks.empty) break;
    for (const d of ks.docs) await F.deleteDoc(d.ref);
  }
  await F.deleteDoc(F.doc(db, "kommentarSperre", uid)).catch(() => {});
  removeRaw(STAND); fbAktiv = null; uidAktiv = "";
}

/* ---------- Kopfzeile: «Registrieren» und Anmelde-Symbol ---------- */
function kopfzeile(user){
  const box = document.getElementById("acct"), reg = document.getElementById("acctReg"), ein = document.getElementById("acctIn");
  if (box) box.hidden = false;
  if (!ein) return;
  ein.hidden = false;
  const drin = bestaetigt(user);
  if (reg) reg.hidden = drin;
  ein.classList.toggle("on", drin);
  ein.href = ein.href.replace(/#.*$/, "") + (drin ? "" : "#anmelden");   /* angemeldet: direkt zur Kontoübersicht */
  const t = drin ? "Konto" : "Anmelden";
  ein.setAttribute("aria-label", t); ein.title = drin ? "Konto: " + user.email : t;
  const lbl = ein.querySelector(".lbl"); if (lbl) lbl.textContent = t;
}

/* ---------- Start auf jeder Seite ---------- */
async function start(){
  const c = await einstellungen();
  if (!c.kontoAktiv || !c.firebaseConfig) return;
  if (stand().uid) beobachten();                /* Änderungen schon vor der Anmeldung-Antwort bemerken */
  kopfzeile(null);
  let fb; try{ fb = await firebase(); }catch(e){ return; }
  if (!fb) return;
  const user = await angemeldet(fb);
  kopfzeile(user); begruessen(user);
  if (document.documentElement.dataset.kontoSeite) return;   /* die Kontoseite gleicht selbst ab */
  if (!bestaetigt(user)){
    /* Angemeldet war jemand, ist es aber nicht mehr (z. B. Browser geschlossen ohne «Angemeldet bleiben»):
       Daten auf diesem Gerät entfernen, falls alles im Konto ist. */
    const s = stand();
    if (s.uid && !Object.keys(s.neu).length){
      const da = lokaleSchluessel(); da.forEach(removeRaw); removeRaw(STAND);
      if (da.length) location.reload();
    }
    return;
  }
  beobachten();
  try{
    const anders = await abgleichen(fb, user);
    nameAusKonto(user);
    if (anders){
      const k = "konto.neuGeladen", jetzt = Date.now();
      let vorher = 0; try{ vorher = +sessionStorage.getItem(k) || 0; }catch(e){}
      if (jetzt - vorher > 15000){ try{ sessionStorage.setItem(k, jetzt); }catch(e){} location.reload(); }
    }
  }catch(e){ /* offline: weiter mit dem Stand auf diesem Gerät */ }
}
start();
