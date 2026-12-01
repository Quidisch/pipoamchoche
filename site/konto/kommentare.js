/* Kommentare unter jedem Rezept.
   Lesen dürfen alle. Schreiben dürfen nur angemeldete Personen mit bestätigter E-Mail-Adresse.
   Angezeigt wird der Name aus dem Konto. Eigene Kommentare kann man löschen.

   Ablage in Firestore: kommentare/{id} = { rezept, uid, name, text, t }.
   Der Text wird nur als reiner Text gespeichert und angezeigt (nie als HTML).
   Pro Konto höchstens ein Kommentar alle 20 Sekunden (kommentarSperre/{uid}, siehe firestore.rules).
   Ist das Konto ausgeschaltet (konto-config.js), bleibt der Bereich unsichtbar. */

import { einstellungen, firebase } from "./konto.js";

export const MAX_TEXT = 1000;
const MAX_LISTE = 300;

const box = document.getElementById("kommentare");
let fb = null, user = null, admins = [], rezept = "", liste = [], laedt = 0, fehler = "";

const rezeptAusHash = () => { const m = location.hash.match(/^#rezept\/(.+)$/); return m ? decodeURIComponent(m[1]) : ""; };
const kannSchreiben = () => !!(user && user.emailVerified);
const name = () => (user?.displayName || "").trim();
const istAdmin = () => !!(user && user.emailVerified && admins.includes((user.email || "").toLowerCase()));

function el(tag, attrs = {}, ...kinder){
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)){
    if (v == null || v === false) continue;
    if (k === "text") e.textContent = v; else e.setAttribute(k, v === true ? "" : v);
  }
  kinder.flat().forEach(k => k != null && e.append(k));
  return e;
}

/* ---------- Laden ---------- */
async function laden(id){
  const nr = ++laedt;
  fehler = ""; liste = null; zeichnen();
  try{
    const { F, db } = fb;
    const snap = await F.getDocs(F.query(F.collection(db, "kommentare"), F.where("rezept", "==", id), F.limit(MAX_LISTE)));
    if (nr !== laedt) return;
    liste = snap.docs.map(d => { const x = d.data(); return { id:d.id, uid:String(x.uid || ""), name:String(x.name || ""), text:String(x.text || ""), t:x.t?.toMillis?.() || 0 }; })
      .sort((a, b) => a.t - b.t);
  }catch(e){
    if (nr !== laedt) return;
    liste = []; fehler = "";   /* bei einem Ladefehler ruhig «Noch keine Kommentare.» zeigen (Pipo) */
  }
  zeichnen();
}

/* ---------- Anzeigen ---------- */
function zeichnen(){
  if (!rezept){ box.hidden = true; return; }
  box.hidden = false;
  const kopf = el("div", { class:"k-kopf" },
    el("h2", { id:"k-titel", text:"Kommentare" }),
    liste && liste.length ? el("span", { class:"k-zahl", text:String(liste.length) }) : null);

  const inhalt = [];
  if (liste === null) inhalt.push(el("p", { class:"k-leer", text:"Kommentare werden geladen …" }));
  else if (fehler) inhalt.push(el("p", { class:"k-leer", text:fehler }));
  else if (!liste.length) inhalt.push(el("p", { class:"k-leer", text:"Noch keine Kommentare." }));
  else inhalt.push(el("ol", { class:"k-liste" }, liste.map(eintrag)));

  box.replaceChildren(kopf, ...inhalt, formular());
}

/* Grobes, gerundetes Alter statt Datum (Pipo): «heute», «gestern», «vor 3 Tagen», «vor 3 Monaten», «vor einem Jahr». */
export function alter(ms, jetzt = Date.now()){
  const tag = 864e5, h = new Date(jetzt), heute = new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime();
  if (ms >= heute) return "heute";
  const tage = Math.max(1, Math.round((heute - ms) / tag + 0.5) );
  if (tage === 1) return "gestern";
  if (tage < 30) return `vor ${tage} Tagen`;
  const monate = Math.round(tage / 30.44);
  if (monate < 12) return monate === 1 ? "vor einem Monat" : `vor ${monate} Monaten`;
  const jahre = Math.round(tage / 365.25);
  return jahre === 1 ? "vor einem Jahr" : `vor ${jahre} Jahren`;
}

function eintrag(k){
  const eigen = user && k.uid === user.uid, darf = eigen || istAdmin();
  return el("li", { class:"k-eintrag" + (eigen ? " eigen" : "") },
    el("div", { class:"k-meta" },
      el("span", { class:"k-av", "aria-hidden":"true", text:(k.name.trim()[0] || "?").toUpperCase() }),
      el("b", { text:k.name || "Unbekannt" }),
      k.t ? el("span", { class:"k-alter", text:alter(k.t) }) : null,
      darf ? el("button", { type:"button", class:"k-weg", "data-weg":k.id, text:"Löschen" }) : null),
    el("p", { class:"k-text", text:k.text }));
}

function formular(){
  if (!user) return el("p", { class:"k-hinweis" }, "Zum Kommentieren ",
    el("a", { href:"konto/#anmelden" , text:"melde dich an" }), " oder ",
    el("a", { href:"konto/#registrieren", text:"registriere dich" }), ".");
  if (!user.emailVerified) return el("p", { class:"k-hinweis" }, "Bestätige zuerst deine E-Mail-Adresse, dann kannst du kommentieren. ",
    el("a", { href:"konto/", text:"Zum Konto" }));
  if (!name()) return el("p", { class:"k-hinweis" }, "Zum Kommentieren braucht dein Konto einen Namen. ",
    el("a", { href:"konto/", text:"Namen eintragen" }));

  const ta = el("textarea", { id:"k-feld", name:"text", rows:"3", maxlength:String(MAX_TEXT), required:true, "aria-label":"Dein Kommentar" });
  const zahl = el("span", { class:"k-rest", "aria-live":"polite" });
  const btn = el("button", { type:"submit", class:"btn on", text:"Kommentieren" });
  const meldung = el("p", { class:"k-meldung", role:"status" });
  const zaehlen = () => { const n = ta.value.length; zahl.textContent = n > MAX_TEXT - 150 ? `${MAX_TEXT - n} Zeichen übrig` : ""; };
  ta.addEventListener("input", zaehlen);
  const f = el("form", { class:"k-form", novalidate:true },
    el("div", { class:"k-als" }, el("span", { class:"k-av", "aria-hidden":"true", text:name()[0].toUpperCase() }), el("span", {}, "Als ", el("b", { text:name() }))),
    ta, el("div", { class:"k-fuss" }, meldung, zahl, btn));
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const text = bereinigen(ta.value);
    if (!text){ meldung.textContent = "Schreib zuerst etwas."; ta.focus(); return; }
    btn.disabled = true; ta.disabled = true; meldung.textContent = "";
    try{
      await senden(text);
      ta.value = ""; await laden(rezept);
      document.getElementById("k-feld")?.focus({ preventScroll:true });
    }catch(err){
      meldung.textContent = err?.code === "permission-denied"
        ? "Bitte warte einen Moment, bevor du nochmals kommentierst."
        : "Das hat nicht geklappt. Bitte versuch es nochmals.";
      btn.disabled = false; ta.disabled = false;
    }
  });
  return f;
}

/* Nur reiner Text: Steuerzeichen weg, höchstens zwei Leerzeilen hintereinander, Länge begrenzt. */
export function bereinigen(s){
  return String(s || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_TEXT);
}

/* ---------- Schreiben und Löschen ---------- */
async function senden(text){
  const { F, A, db, auth } = fb, u = auth.currentUser;
  /* Der Name im Kommentar muss zum Namen im Anmeldezeichen passen (siehe firestore.rules).
     Wurde der Name eben geändert, zuerst ein frisches Anmeldezeichen holen. */
  const tok = await u.getIdTokenResult();
  if ((tok.claims.name || "") !== name() || !tok.claims.email_verified) await u.getIdToken(true);
  const b = F.writeBatch(db);
  b.set(F.doc(db, "kommentarSperre", u.uid), { t:F.serverTimestamp() });
  b.set(F.doc(F.collection(db, "kommentare")), { rezept, uid:u.uid, name:name(), text, t:F.serverTimestamp() });
  await b.commit();
}

box?.addEventListener("click", async e => {
  const b = e.target.closest("[data-weg]"); if (!b || !fb) return;
  if (!b.dataset.sicher){
    b.dataset.sicher = "1"; b.textContent = "Wirklich löschen?";
    setTimeout(() => { if (b.isConnected){ delete b.dataset.sicher; b.textContent = "Löschen"; } }, 4000);
    return;
  }
  b.disabled = true;
  try{ await fb.F.deleteDoc(fb.F.doc(fb.db, "kommentare", b.dataset.weg)); await laden(rezept); }
  catch(err){ b.disabled = false; b.textContent = "Nicht gelöscht"; }
});

/* ---------- Start ---------- */
function wechsel(){
  const id = rezeptAusHash();
  if (id === rezept) return;
  rezept = id;
  if (!id){ box.hidden = true; laedt++; return; }
  laden(id);
}

async function start(){
  if (!box) return;
  const c = await einstellungen();
  if (!c.kontoAktiv || !c.firebaseConfig) return;
  admins = Array.isArray(c.kommentarAdmins) ? c.kommentarAdmins : [];
  try{ fb = await firebase(); }catch(e){ return; }
  if (!fb) return;
  fb.A.onAuthStateChanged(fb.auth, u => { user = u; if (rezept) zeichnen(); });
  addEventListener("hashchange", wechsel);
  wechsel();
}
start();
