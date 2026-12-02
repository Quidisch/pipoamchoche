/* Private Bereiche (fliegen, ski, biwak) ohne Passwort für angemeldete Personen (Pipo 2.12.):
   Wer mit einem bestätigten Konto der Website angemeldet ist, kommt direkt hinein.
   Alle anderen brauchen weiterhin das Passwort des Bereichs.
   Firebase wird nur geladen, wenn auf diesem Gerät schon einmal jemand angemeldet war
   (Eintrag «konto.stand» von konto.js), damit Gäste nicht warten müssen. */

import { kontoAktiv, firebaseConfig } from "./konto-config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";

function warSchonAngemeldet(){
  try{ const s = JSON.parse(localStorage.getItem("konto.stand")); return !!(s && s.uid); }catch(e){ return false; }
}

async function pruefen(){
  const [appM, A] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js")]);
  const app = appM.getApps().length ? appM.getApp() : appM.initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  await auth.authStateReady();
  const u = auth.currentUser;
  return !!(u && u.emailVerified);
}

/* true = angemeldet mit bestätigter E-Mail-Adresse. Spätestens nach 4 Sekunden false (z. B. offline). */
export async function angemeldetFrei(){
  if (!kontoAktiv || !firebaseConfig || !warSchonAngemeldet()) return false;
  try{
    return await Promise.race([pruefen(), new Promise(r => setTimeout(() => r(false), 4000))]);
  }catch(e){ return false; }
}
