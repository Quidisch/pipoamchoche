/* Pipo 18.12.2026: «oben neben den Sternen wie viele das online sind anzeigen».
   Zeigt neben der Sterne-Anzeige, wie viele Geräte gerade im Schülerbereich sind (sich selbst mitgezählt).
   - Jedes offene Fenster meldet sich jede Minute: Firestore schuelerDa/{uid} { t: Serverzeit } (anonyme App «schach» aus ../schach/netz.js).
   - Gezählt wird mit einer Zähl-Abfrage (kostet nur 1 Lesevorgang): alle mit t in den letzten 2,5 Minuten.
   - Fenster im Hintergrund melden sich nicht; beim Schliessen wird der Eintrag gelöscht.
   - Ohne Netz oder ohne Regel bleibt die Anzeige einfach unsichtbar. Regeln: firestore.rules (match /schuelerDa). */
(function(){
  "use strict";
  const pille = document.getElementById("sonline");
  if (!pille) return;
  const zahl = pille.querySelector("b");
  const TAKT = 60000, FENSTER = 150000;
  let netz = null, uhr = null, laeuft = false;

  async function takt(){
    if (laeuft || document.hidden) return;
    laeuft = true;
    try{
      netz ||= await import("../schach/netz.js?v=3");
      const { F, db, uid } = await netz.verbinden();
      const pipo = window.istPipo && istPipo();   /* Pipo 20.12.: Herr Wetter wird nie als online gezählt */
      if (!pipo) await F.setDoc(F.doc(db, "schuelerDa", uid), { t: F.serverTimestamp() });
      const q = F.query(F.collection(db, "schuelerDa"), F.where("t", ">", F.Timestamp.fromMillis(netz.jetzt() - FENSTER)));
      const n = Math.max(pipo ? 0 : 1, (await F.getCountFromServer(q)).data().count);
      zahl.textContent = n;
      const text = n === 0 ? "Gerade ist kein Kind online" : n === 1 && !pipo ? "Nur du bist gerade online" : `${n} Kinder sind gerade online`;
      pille.title = text; pille.setAttribute("aria-label", text);
      pille.hidden = false;
    }catch(e){ /* kein Netz oder Regel fehlt: nichts anzeigen */ }
    laeuft = false;
  }
  function weg(){
    if (!netz) return;
    netz.verbinden().then(({ F, db, uid }) => F.deleteDoc(F.doc(db, "schuelerDa", uid))).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) takt(); });
  window.addEventListener("pagehide", weg);
  setTimeout(takt, 1500);
  uhr = setInterval(takt, TAKT);
})();
