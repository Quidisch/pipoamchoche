import { einstellungen, firebase, angemeldet, abgleichen, abmelden, kontoDatenLoeschen, nameFrei, nameReservieren, nameAendern } from "./konto.js";

const $ = s => document.querySelector(s);
const zeigen = (el, an) => { el.hidden = !an; };
const ZURUECK = location.origin + location.pathname;
/* Nach dem Anmelden zurück zur Seite, von der man kam (nur eigene Seiten, nie die Kontoseite selbst) */
const HERKUNFT = "konto.herkunft";
try{
  const r = document.referrer ? new URL(document.referrer) : null;
  if (r && r.origin === location.origin && !r.pathname.startsWith("/konto/")) sessionStorage.setItem(HERKUNFT, r.pathname + r.search + r.hash);
}catch(e){}
function herkunft(){
  let z = "/"; try{ z = sessionStorage.getItem(HERKUNFT) || "/"; }catch(e){}
  return (!z.startsWith("/") || z.startsWith("//")) ? "/" : z;
}
function zurueck(){ location.replace(herkunft()); }
/* «Zurück» oben führt dorthin, woher man kam (Klassenzimmer bleibt Klassenzimmer) */
{ const a = document.getElementById("zurueckLink"), z = herkunft();
  if (a){ a.href = z; a.textContent = z.startsWith("/schulzimmer") ? "← Zurück zum Klassenzimmer" : "← Zurück zu den Rezepten"; } }
let frischAngemeldet = false;

function meldung(text, art = "err"){ const m = $("#meldung"); m.textContent = text || ""; m.className = "meldung " + art; zeigen(m, !!text); }

const FEHLER = {
  "konto/name-vergeben": "Dieser Name ist schon vergeben. Bitte wähle einen anderen.",
  "auth/invalid-email": "Diese E-Mail-Adresse ist ungültig.",
  "auth/missing-email": "Bitte gib deine E-Mail-Adresse ein.",
  "auth/missing-password": "Bitte gib dein Passwort ein.",
  "auth/invalid-credential": "E-Mail-Adresse oder Passwort stimmt nicht.",
  "auth/wrong-password": "E-Mail-Adresse oder Passwort stimmt nicht.",
  "auth/user-not-found": "E-Mail-Adresse oder Passwort stimmt nicht.",
  "auth/user-disabled": "Dieses Konto ist gesperrt.",
  "auth/email-already-in-use": "Mit dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich an oder setze das Passwort zurück.",
  "auth/weak-password": "Das Passwort ist zu schwach.",
  "auth/password-does-not-meet-requirements": "Das Passwort erfüllt die Regeln nicht.",
  "auth/too-many-requests": "Zu viele Versuche. Bitte warte ein paar Minuten.",
  "auth/network-request-failed": "Keine Verbindung. Prüfe das Internet und versuche es nochmals.",
  "auth/operation-not-allowed": "Die Anmeldung mit E-Mail ist noch nicht eingeschaltet.",
  "auth/unauthorized-continue-uri": "Diese Adresse ist in Firebase noch nicht freigegeben.",
  "auth/unauthorized-domain": "Diese Adresse ist in Firebase noch nicht freigegeben.",
  "auth/requires-recent-login": "Bitte melde dich nochmals an und versuche es dann erneut.",
  "permission-denied": "Das Konto hat keinen Zugriff auf die Daten. Bitte versuche es später nochmals.",
  "unavailable": "Keine Verbindung. Prüfe das Internet und versuche es nochmals.",
  "konto/offen": "Noch nicht alles ist im Konto gespeichert. Prüfe die Verbindung und versuche es nochmals."
};
const fehler = e => FEHLER[e?.code] || "Das hat nicht geklappt. Bitte versuche es nochmals.";

const REGELN = {
  /* Pipo: mindestens 6 Zeichen und ein Grossbuchstabe genügen */
  len: p => p.length >= 6, up: p => /\p{Lu}/u.test(p)
};
const pwOk = p => Object.values(REGELN).every(r => r(p));

function ansicht(name){
  if (name !== "drin"){ onlineTeil(false); for (const id of ["dOnlineLink", "dKartenLink"]){ const l = document.getElementById(id); if (l) l.hidden = true; } }
  zeigen($("#laden"), false);
  for (const id of ["aus", "formulare", "bestaetigen", "drin"]) zeigen($("#" + id), false);
  const formular = ["an", "reg", "reset"].includes(name);
  zeigen($("#formulare"), formular);
  zeigen($("#fAn"), name === "an"); zeigen($("#fReg"), name === "reg"); zeigen($("#fReset"), name === "reset");
  $("#tabAn").setAttribute("aria-selected", name === "an" || name === "reset");
  $("#tabReg").setAttribute("aria-selected", name === "reg");
  if (name === "aus") zeigen($("#aus"), true);
  if (name === "bestaetigen") zeigen($("#bestaetigen"), true);
  if (name === "drin") zeigen($("#drin"), true);
  document.querySelector("main").classList.toggle("breit", name === "drin");
  document.querySelector(".karte").classList.toggle("offen", name === "drin");
  $("#titel").textContent = { an:"Anmelden", reg:"Registrieren", reset:"Passwort zurücksetzen", bestaetigen:"Konto", drin:"Dein Konto", aus:"Konto" }[name];
}

const beschaeftigt = async (form, fn) => {
  const b = form.querySelector("[type=submit]"); b.disabled = true;
  try{ await fn(); }catch(e){ meldung(fehler(e)); }finally{ b.disabled = false; }
};

async function main(){
  const c = await einstellungen();
  if (!c.kontoAktiv || !c.firebaseConfig){ ansicht("aus"); return; }
  let fb;
  try{ fb = await firebase(); }catch(e){ zeigen($("#laden"), false); meldung("Die Anmeldung kann gerade nicht geladen werden. Bitte lade die Seite später neu."); return; }
  const { A, auth } = fb;

  const start = () => ansicht(location.hash === "#registrieren" ? "reg" : "an");
  $("#tabAn").onclick = () => { meldung(); history.replaceState(null, "", "#anmelden"); ansicht("an"); };
  $("#tabReg").onclick = () => { meldung(); history.replaceState(null, "", "#registrieren"); ansicht("reg"); };
  $("#zuReset").onclick = () => { meldung(); $("#fReset").email.value = $("#fAn").email.value; ansicht("reset"); };
  $("#zuAn").onclick = () => { meldung(); ansicht("an"); };

  $("#fAn").onsubmit = e => { e.preventDefault(); const f = e.target; meldung();
    beschaeftigt(f, async () => {
      await A.setPersistence(auth, f.bleiben.checked ? A.browserLocalPersistence : A.browserSessionPersistence);
      frischAngemeldet = true;
      try{ await A.signInWithEmailAndPassword(auth, f.email.value.trim(), f.pw.value); }catch(e){ frischAngemeldet = false; throw e; }
      f.pw.value = "";
    }); };

  const reg = $("#fReg");
  reg.pw.addEventListener("input", () => { for (const li of $("#regeln").children) li.classList.toggle("ok", REGELN[li.dataset.r](reg.pw.value)); });
  reg.onsubmit = e => { e.preventDefault(); meldung();
    const email = reg.email.value.trim(), pw = reg.pw.value, name = reg.name.value.trim();
    if (!name) return meldung("Bitte gib deinen Namen ein.");
    if (!pwOk(pw)) return meldung("Das Passwort erfüllt noch nicht alle Regeln.");
    if (pw !== reg.pw2.value) return meldung("Die beiden Passwörter sind nicht gleich.");
    if (!reg.agb.checked) return meldung("Bitte akzeptiere die AGB und die Datenschutzerklärung.");
    beschaeftigt(reg, async () => {
      if (!(await nameFrei(fb, name))) throw { code:"konto/name-vergeben" };
      const cred = await A.createUserWithEmailAndPassword(auth, email, pw);
      try{ await nameReservieren(fb, cred.user.uid, name); }
      catch(e){ await A.deleteUser(cred.user).catch(() => {}); throw e; }   /* in der Zwischenzeit vergeben: Konto wieder entfernen */
      await A.updateProfile(cred.user, { displayName: name }).catch(() => {});
      await A.sendEmailVerification(cred.user, { url: ZURUECK });
      reg.reset(); for (const li of $("#regeln").children) li.classList.remove("ok");
    }); };

  $("#fReset").onsubmit = e => { e.preventDefault(); const f = e.target; meldung();
    beschaeftigt(f, async () => {
      await A.sendPasswordResetEmail(auth, f.email.value.trim(), { url: ZURUECK });
      meldung("Falls es ein Konto mit dieser Adresse gibt, ist jetzt eine E-Mail unterwegs.", "ok");
    }); };

  $("#bFertig").onclick = async () => { meldung();
    try{ await auth.currentUser?.reload(); }catch(e){ return meldung(fehler(e)); }
    if (auth.currentUser?.emailVerified){ await auth.currentUser.getIdToken(true).catch(() => {}); frischAngemeldet = true; drin(auth.currentUser); }
    else meldung("Die Adresse ist noch nicht bestätigt. Klicke zuerst auf den Link in der E-Mail.");
  };
  $("#bNochmals").onclick = async () => { meldung();
    try{ await A.sendEmailVerification(auth.currentUser, { url: ZURUECK }); meldung("Die E-Mail ist nochmals unterwegs.", "ok"); }
    catch(e){ meldung(fehler(e)); } };
  $("#bAnders").onclick = () => A.signOut(auth);

  $("#fName").onsubmit = e => { e.preventDefault(); const f = e.target; meldung();
    const name = f.name.value.trim(); if (!name) return meldung("Bitte gib deinen Namen ein.");
    beschaeftigt(f, async () => {
      await nameAendern(fb, auth.currentUser, name);
      try{ localStorage.setItem("tafel.name", JSON.stringify(name)); }catch(e){}
      meldung("Gespeichert.", "ok");
    }); };

  /* Hell/Dunkel der Rezeptseiten: nur hier wählbar, Standard hell (Pipo 2026-12-01) */
  const lookZeigen = () => { let v = "light"; try{ v = localStorage.getItem("rezepte.look") === "dark" ? "dark" : "light"; }catch(e){}
    document.querySelectorAll("[data-look]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.look === v))); };
  document.querySelectorAll("[data-look]").forEach(b => b.onclick = () => {
    try{ localStorage.setItem("rezepte.look", b.dataset.look); }catch(e){}
    document.documentElement.dataset.theme = b.dataset.look;
    lookZeigen(); meldung(b.dataset.look === "dark" ? "Die Rezepte werden jetzt dunkel dargestellt." : "Die Rezepte werden jetzt hell dargestellt.", "ok"); });
  lookZeigen();

  $("#dAb").onclick = async () => { meldung(); const b = $("#dAb"); b.disabled = true;
    try{ await abmelden(fb); abgeglichen = ""; ansicht("an"); meldung("Du bist abgemeldet.", "ok"); }catch(e){ meldung(fehler(e)); }finally{ b.disabled = false; } };

  $("#fLoeschen").onsubmit = e => { e.preventDefault(); const f = e.target; meldung();
    beschaeftigt(f, async () => {
      const u = auth.currentUser;
      await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, f.pw.value));
      await kontoDatenLoeschen(fb, u.uid);
      await A.deleteUser(u);
      f.reset(); abgeglichen = ""; ansicht("an"); meldung("Dein Konto ist gelöscht.", "ok");
    }); };

  let abgeglichen = "";
  async function drin(user){
    ansicht("drin");
    $("#dMail").textContent = user.email; $("#dMail2").textContent = user.email;
    $("#dName").textContent = user.displayName || "Dein Konto";
    $("#dOnlineLink").hidden = $("#dKartenLink").hidden = !(user.emailVerified && ADMIN.includes(String(user.email || "").toLowerCase()));
    teilZeigen(); inhalte();
    $("#fName").name.value = user.displayName || "";
    lookZeigen();
    if (abgeglichen === user.uid) return;
    $("#dStand").textContent = "Deine Daten werden abgeglichen …";
    try{
      await abgleichen(fb, user); abgeglichen = user.uid;
      if (frischAngemeldet){ frischAngemeldet = false; zurueck(); return; }
      lookZeigen();
      $("#dStand").textContent = "Tafeln, Klassenlisten, Favoriten und Einkaufsliste sind im Konto gespeichert.";
      inhalte();
    }catch(e){ $("#dStand").textContent = ""; meldung(fehler(e)); }
  }

  A.onAuthStateChanged(auth, user => {
    if (!user){ abgeglichen = ""; start(); return; }
    if (!user.emailVerified){ $("#bMail").textContent = user.email; ansicht("bestaetigen"); return; }
    meldung(); drin(user);
  });
}
main();

/* ---------- Kontoübersicht: eigene Inhalte aus dem Browserspeicher (mit dem Konto abgeglichen) ---------- */
const TEILE = ["uebersicht", "favoriten", "einkaufsliste", "tafeln", "klassenlisten", "einstellungen", "online", "karten"];
/* Pipo 20.12.2026: nur der Admin sieht «Wer ist online» (site/konto/wer-online.js, Lesen nur per firestore.rules admin()) */
const ADMIN = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
let onlineStopp = null;
function onlineTeil(an){
  if (!an){ if (onlineStopp){ onlineStopp(); onlineStopp = null; } return; }
  if (onlineStopp) return;
  onlineStopp = () => {};
  import("./wer-online.js?v=2").then(m => { if (onlineStopp) onlineStopp = m.starten(document.getElementById("lOnline")); }).catch(() => { onlineStopp = null; });
}
/* Pipo 23.12.2026: Protokoll des Kartenspiels, ebenfalls nur für den Admin; bei jedem Öffnen neu geladen */
function kartenTeil(){
  import("./karten-protokoll.js?v=1").then(m => m.zeigen(document.getElementById("lKarten"))).catch(e => console.warn(e));
}
function teilZeigen(){
  let t = location.hash.slice(1); if (!TEILE.includes(t)) t = "uebersicht";
  document.querySelectorAll("[data-bereich]").forEach(s => { s.hidden = s.dataset.bereich !== t; });
  document.querySelectorAll(".kmenu [data-teil]").forEach(a => { if (a.dataset.teil === t) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  onlineTeil(t === "online" && !$("#dOnlineLink").hidden);
  if (t === "karten" && !$("#dKartenLink").hidden) kartenTeil();
}
addEventListener("hashchange", () => { if (!$("#drin").hidden) teilZeigen(); });

const lies = (k, d) => { try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function zeile(href, titel, rechts){
  const li = el("li"), a = el("a"); a.href = href;
  a.append(el("b", "", titel)); if (rechts) a.append(el("small", "", rechts));
  li.append(a); return li;
}
function fuellen(ul, zeilen, leer){
  ul.replaceChildren(...(zeilen.length ? zeilen : [Object.assign(el("li"), { }).appendChild(el("span", "leer", leer)).parentNode]));
}
/* Rezeptnamen aus der Rezeptsammlung lesen (nur id und name) */
let rezeptNamen = null;
async function namen(){
  if (rezeptNamen) return rezeptNamen;
  rezeptNamen = {};
  try{
    const t = await (await fetch("../rezepte.js", { cache:"no-cache" })).text();
    for (const m of t.matchAll(/\{\s*id:"([^"]+)"[^\n]*?\bname:"([^"]+)"/g)) rezeptNamen[m[1]] = m[2];
  }catch(e){}
  return rezeptNamen;
}
const anzahl = (n, eins, viele) => n + " " + (n === 1 ? eins : viele);

async function inhalte(){
  const favs = lies("rezepte.favoriten", []) || [], shop = lies("rezepte.einkauf", []) || [];
  const boards = (lies("tafel.boards", []) || []).filter(b => b && b.id);
  const klassen = lies("tafel.classes", {}) || {};
  const kl = Object.keys(klassen);
  const N = await namen();
  const rn = id => N[id] || id;

  const zahlen = { favoriten: favs.length, einkaufsliste: shop.length, tafeln: boards.length, klassenlisten: kl.length };
  document.querySelectorAll("[data-zahl]").forEach(s => { s.textContent = zahlen[s.dataset.zahl] || ""; });

  const K = [["favoriten", favs.length, "Favorit", "Favoriten"], ["einkaufsliste", shop.length, "Rezept auf der Einkaufsliste", "Rezepte auf der Einkaufsliste"],
             ["tafeln", boards.length, "Tafel", "Tafeln"], ["klassenlisten", kl.length, "Klassenliste", "Klassenlisten"]];
  $("#kacheln").replaceChildren(...K.map(([t, n, eins, viele]) => {
    const a = el("a", "kachel"); a.href = "#" + t; a.append(el("b", "", String(n)), el("span", "", n === 1 ? eins : viele)); return a; }));

  fuellen($("#lFavoriten"), favs.map(id => zeile("../#rezept/" + encodeURIComponent(id), rn(id))), "Noch keine Favoriten.");
  fuellen($("#lEinkauf"), shop.filter(x => x && x.id).map(x => zeile("../#rezept/" + encodeURIComponent(x.id), rn(x.id), x.n ? "für " + x.n : "")), "Die Einkaufsliste ist leer.");
  const sortiert = boards.slice().sort((a, b) => (b.used || 0) - (a.used || 0));
  fuellen($("#lTafeln"), sortiert.map(b => zeile("../schulzimmer/#tafel-" + encodeURIComponent(b.id), b.name || "Ohne Titel",
    Array.isArray(b.pages) && b.pages.length > 1 ? anzahl(b.pages.length, "Seite", "Seiten") : "")), "Noch keine Tafel gespeichert.");
  fuellen($("#lKlassen"), kl.sort((a, b) => a.localeCompare(b, "de")).map(n => zeile("../schulzimmer/#klassenlisten", n,
    Array.isArray(klassen[n]) ? anzahl(klassen[n].length, "Name", "Namen") : "")), "Noch keine Klassenliste.");
}
