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
function zurueck(){
  let z = "/"; try{ z = sessionStorage.getItem(HERKUNFT) || "/"; sessionStorage.removeItem(HERKUNFT); }catch(e){}
  if (!z.startsWith("/") || z.startsWith("//")) z = "/";
  location.replace(z);
}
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
    $("#dMail").textContent = user.email;
    $("#fName").name.value = user.displayName || "";
    if (abgeglichen === user.uid) return;
    $("#dStand").textContent = "Deine Daten werden abgeglichen …";
    try{
      await abgleichen(fb, user); abgeglichen = user.uid;
      if (frischAngemeldet){ frischAngemeldet = false; zurueck(); return; }
      $("#dStand").textContent = "Tafeln, Klassenlisten, Favoriten und Einkaufsliste sind im Konto gespeichert.";
    }catch(e){ $("#dStand").textContent = ""; meldung(fehler(e)); }
  }

  A.onAuthStateChanged(auth, user => {
    if (!user){ abgeglichen = ""; start(); return; }
    if (!user.emailVerified){ $("#bMail").textContent = user.email; ansicht("bestaetigen"); return; }
    meldung(); drin(user);
  });
}
main();
