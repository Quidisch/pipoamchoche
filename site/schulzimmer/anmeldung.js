/* Anmeldung zur Schulzimmer-Tafel mit Firebase Authentication.
   Ablauf: Registrieren (E-Mail + sicheres Passwort) → Bestätigungs-E-Mail → Anmelden → Tafel.
   Hinweis: Die Website ist statisch. Die Anmeldung verdeckt die Tafel, der Programmcode selbst
   ist aber weiterhin öffentlich abrufbar. Es gibt auf dem Server keine geheimen Daten. */
/* Die Einstellungen werden bei jedem Aufruf frisch geladen (nicht aus dem Browser-Zwischenspeicher),
   damit das Ein- und Ausschalten der Anmeldung sofort wirkt. */
let firebaseConfig = null, adminHash = "", anmeldungAktiv = false;

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const $ = s => document.querySelector(s);
const show = (el, on) => { el.hidden = !on; };
const BOARD_URL = location.origin + location.pathname;

function msg(text, kind = "err"){
  const m = $("#gMsg");
  m.textContent = text || ""; m.className = "gmsg " + kind; show(m, !!text);
}

const FEHLER = {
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
  "auth/unauthorized-domain": "Diese Adresse ist in Firebase noch nicht freigegeben."
};
const fehler = e => FEHLER[e?.code] || "Das hat nicht geklappt. Bitte versuche es nochmals.";

/* Regeln für ein sicheres Passwort (gleich wie in Firebase eingestellt). */
const RULES = {
  len: p => p.length >= 6,
  up:  p => /\p{Lu}/u.test(p)
};
const pwOk = p => Object.values(RULES).every(r => r(p));

/* ---------- Admin-Zugang: Schlüssel im Link (#admin=...) merkt sich das Gerät ---------- */
const ADMIN_KEY = "tafel.admin";
async function sha256(t){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function adminOk(){
  if (!adminHash) return false;
  const m = location.hash.match(/^#admin=(.+)$/);
  if (m){
    history.replaceState(null, "", location.pathname + location.search);
    try{ if (await sha256(decodeURIComponent(m[1])) === adminHash) localStorage.setItem(ADMIN_KEY, adminHash); }catch(e){}
  }
  try{ return localStorage.getItem(ADMIN_KEY) === adminHash; }catch(e){ return false; }
}

/* Ladebild sanft ausblenden statt hart entfernen */
const gateWeg = () => { const g = $("#gate"); if (!g) return; g.classList.add("out"); setTimeout(() => g.remove(), 260); };
async function main(){
  try{
    /* Ohne Zeitstempel: die Datei darf aus dem Zwischenspeicher kommen, das spart beim Öffnen eine Wartezeit */
    ({ firebaseConfig, adminHash, anmeldungAktiv } = await import("./anmeldung-config.js?v=2"));
  }catch(e){ firebaseConfig = null; }
  if (!firebaseConfig || !anmeldungAktiv){ window.startBoard(); gateWeg(); return; }
  if (await adminOk()){
    gateWeg();
    const lo = $("#logout"); lo.textContent = "Admin abmelden"; lo.hidden = false;
    lo.onclick = () => { try{ localStorage.removeItem(ADMIN_KEY); }catch(e){} location.reload(); };
    window.startBoard();
    return;
  }

  let app, auth, A;
  try{
    const { initializeApp } = await import(SDK + "firebase-app.js");
    A = await import(SDK + "firebase-auth.js");
    app = initializeApp(firebaseConfig);
    auth = A.getAuth(app);
    auth.languageCode = "de";
  }catch(e){
    show($("#gLoading"), false);
    msg("Die Anmeldung kann gerade nicht geladen werden. Bitte lade die Seite später neu.");
    return;
  }
  const verifyLink = { url: BOARD_URL };

  /* ---------- Ansicht wechseln ---------- */
  function view(name){
    show($("#gLoading"), false);
    show($("#gForms"), name !== "verify");
    show($("#gVerify"), name === "verify");
    show($("#fLogin"), name === "login");
    show($("#fSignup"), name === "signup");
    show($("#fReset"), name === "reset");
    $("#tabLogin").setAttribute("aria-selected", name === "login" || name === "reset");
    $("#tabSignup").setAttribute("aria-selected", name === "signup");
  }
  $("#tabLogin").onclick = () => { msg(); view("login"); };
  $("#tabSignup").onclick = () => { msg(); view("signup"); };
  $("#toReset").onclick = () => { msg(); $("#fReset").email.value = $("#fLogin").email.value; view("reset"); };
  $("#backLogin").onclick = () => { msg(); view("login"); };

  const busy = async (form, fn) => {
    const b = form.querySelector("[type=submit]"); b.disabled = true;
    try{ await fn(); } catch(e){ msg(fehler(e)); } finally { b.disabled = false; }
  };

  /* ---------- Anmelden ---------- */
  $("#fLogin").onsubmit = e => { e.preventDefault(); const f = e.target; msg();
    busy(f, async () => {
      /* Angemeldet bleiben: Anmeldung bleibt in diesem Browser gespeichert, bis man abmeldet.
         Sonst endet sie, wenn der Browser geschlossen wird. */
      await A.setPersistence(auth, f.stay.checked ? A.browserLocalPersistence : A.browserSessionPersistence);
      await A.signInWithEmailAndPassword(auth, f.email.value.trim(), f.pw.value);
    }); };

  /* ---------- Registrieren ---------- */
  const su = $("#fSignup");
  su.pw.addEventListener("input", () => {
    for (const li of $("#rules").children) li.classList.toggle("ok", RULES[li.dataset.r](su.pw.value));
  });
  su.onsubmit = e => { e.preventDefault(); msg();
    const email = su.email.value.trim(), pw = su.pw.value;
    if (!pwOk(pw)) return msg("Das Passwort erfüllt noch nicht alle Regeln.");
    if (pw !== su.pw2.value) return msg("Die beiden Passwörter sind nicht gleich.");
    busy(su, async () => {
      const cred = await A.createUserWithEmailAndPassword(auth, email, pw);
      await A.sendEmailVerification(cred.user, verifyLink);
      su.reset(); for (const li of $("#rules").children) li.classList.remove("ok");
    });
  };

  /* ---------- Passwort vergessen ---------- */
  $("#fReset").onsubmit = e => { e.preventDefault(); const f = e.target; msg();
    busy(f, async () => {
      await A.sendPasswordResetEmail(auth, f.email.value.trim(), verifyLink);
      msg("Falls es ein Konto mit dieser Adresse gibt, ist jetzt eine E-Mail unterwegs.", "ok");
    }); };

  /* ---------- E-Mail bestätigen ---------- */
  $("#vDone").onclick = async () => { msg();
    try{ await auth.currentUser?.reload(); } catch(e){ return msg(fehler(e)); }
    if (auth.currentUser?.emailVerified){ await auth.currentUser.getIdToken(true).catch(() => {}); enter(); }
    else msg("Die Adresse ist noch nicht bestätigt. Klicke zuerst auf den Link in der E-Mail.");
  };
  $("#vResend").onclick = async () => { msg();
    try{ await A.sendEmailVerification(auth.currentUser, verifyLink); msg("Die E-Mail ist nochmals unterwegs.", "ok"); }
    catch(e){ msg(fehler(e)); } };
  $("#vOut").onclick = () => A.signOut(auth);

  /* ---------- Abmelden ---------- */
  $("#logout").onclick = async () => { await A.signOut(auth); location.reload(); };

  function enter(){
    msg(); show($("#logout"), true);
    $("#gate").hidden = true;
    window.startBoard();
  }

  A.onAuthStateChanged(auth, user => {
    if (!user){ view("login"); return; }
    if (!user.emailVerified){ $("#vMail").textContent = user.email; view("verify"); return; }
    enter();
  });
}
main();
