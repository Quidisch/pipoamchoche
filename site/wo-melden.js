/* Pipo 20.12.2026: «nur mit admin zeige wo die personen gerade online sind» und
   «wenn irgendwo ein Name eingegeben ist, diesen als Namen angeben».
   Jedes offene Fenster im Schülerbereich, im Schach und im Kartenspiel meldet sich jede Minute
   (und kurz nach jedem Wechsel des Spiels): Firestore woDa/{uid} { w: wo, n: eingegebene Namen, t: Serverzeit }.
   Lesen darf das NUR der Admin (firestore.rules, match /woDa), angezeigt in site/konto/wer-online.js.
   Fenster im Hintergrund melden sich nicht; beim Schliessen wird der Eintrag gelöscht.
   Herr Wetter (Pipo) meldet sich nie (wie bei «online» im Schülerbereich, PR #542). */
const TAKT = 60000, MIN_ABSTAND = 8000;
const MAIL = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
const lies = k => { try{ const v = localStorage.getItem(k); if (v == null) return null; try{ return JSON.parse(v); }catch(e){ return v; } }catch(e){ return null; } };
const sauber = t => typeof t === "string" ? t.replace(/[<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 20) : "";
const hofName = () => sauber(lies("schueler.hof.vorschau.name") || (lies("schueler.hof.vorschau") || {}).ich || "");

function istPipo(){
  if (window.istPipo) try{ return !!window.istPipo(); }catch(e){}
  const k = lies("konto.stand"); if (k && k.uid && MAIL.includes(String(k.mail || "").toLowerCase())) return true;
  return hofName().normalize("NFC") === "Herr Wetter";
}

/* Wo ist das Fenster gerade? Erkannt an den offenen Spiel-Fenstern */
export function wo(){
  const b = document.body.classList, q = s => document.querySelector(s);
  const pfad = location.pathname;
  if (q(".fr-fenster") || /\/karten\//.test(pfad)) return "Kartenspiel «Die Fünf Reiche»";
  if (q(".sch-ov") || /\/schach\//.test(pfad)) return "Schach";
  if (b.contains("kh-offen")) return b.contains("kh-flug-offen") ? "Klassenhof Sonnweid, Flughafen" : "Klassenhof Sonnweid";
  if (b.contains("kr-offen")) return "Kopfrechnen-Rennen";
  if (b.contains("bb-open")) return "Biber-Sprung";
  if (b.contains("gj-open")) return "Gemeinde-Jagd";
  if (b.contains("ab-open")) return "Alpstein-Blick";
  if (b.contains("sr-open")) return "Schweiz-Reise";
  if (b.contains("a-open")) return "Adventskalender";
  const p = q(".pov"); if (p) return ("Übungsprüfung: " + (p.getAttribute("aria-label") || "")).slice(0, 60);
  if (q(".kov")) return "Karteikarten";
  return "Schülerbereich, Übersicht";
}
/* Alle Namen, die auf diesem Gerät eingegeben wurden (zum Ort passender zuerst), ohne doppelte */
export function namen(ort){
  const hof = hofName(), fr = sauber(lies("tafel.fr.name")), sch = sauber(lies("tafel.schach.name")),
        ren = sauber((lies("schueler.rennen") || {}).name), konto = sauber(lies("tafel.name"));
  const erst = /Kartenspiel/.test(ort) ? fr : /Schach/.test(ort) ? sch : /Rennen/.test(ort) ? ren : hof;
  const alle = [];
  for (const n of [erst, hof, fr, sch, ren, konto]) if (n && n !== "Du" && !alle.some(a => a.toLowerCase() === n.toLowerCase())) alle.push(n);
  let s = ""; for (const n of alle){ const t = s ? s + " / " + n : n; if (t.length > 60) break; s = t; }
  return s;
}

let netz = null, laeuft = false, zuletzt = 0, gemeldet = false, letzterOrt = "", warte = null;
/* Herr Wetter: eigene Kennung merken, damit die Admin-Ansicht dieses Gerät auch in den älteren
   Online-Listen (Klassenhof, Kartenspiel, Schülerbereich) weglässt */
let ichGemerkt = false;
async function pipoMerken(){
  if (ichGemerkt) return; ichGemerkt = true;
  try{
    netz ||= await import("./schach/netz.js?v=3");
    const { uid } = await netz.verbinden();
    let a = []; try{ a = JSON.parse(localStorage.getItem("wo.ich") || "[]") || []; }catch(e){}
    if (!a.includes(uid)) localStorage.setItem("wo.ich", JSON.stringify([uid, ...a].slice(0, 6)));
  }catch(e){ ichGemerkt = false; }
}
async function melden(){
  if (laeuft || document.hidden) return;
  if (istPipo()){ pipoMerken(); return; }
  laeuft = true; zuletzt = Date.now();
  try{
    netz ||= await import("./schach/netz.js?v=3");
    const { F, db, uid } = await netz.verbinden();
    const w = wo(); letzterOrt = w;
    await F.setDoc(F.doc(db, "woDa", uid), { w, n: namen(w), t: F.serverTimestamp() });
    gemeldet = true;
  }catch(e){ /* kein Netz oder Regel fehlt: still */ }
  laeuft = false;
}
/* Ortswechsel bald melden, aber höchstens alle 8 Sekunden */
function vielleicht(){
  if (warte || document.hidden || wo() === letzterOrt) return;
  warte = setTimeout(() => { warte = null; melden(); }, Math.max(1500, MIN_ABSTAND - (Date.now() - zuletzt)));
}
function weg(){
  if (!netz || !gemeldet) return;
  gemeldet = false;
  netz.verbinden().then(({ F, db, uid }) => F.deleteDoc(F.doc(db, "woDa", uid))).catch(() => {});
}
new MutationObserver(vielleicht).observe(document.body, { attributes: true, attributeFilter: ["class"], childList: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - zuletzt > 20000) melden(); });
window.addEventListener("pagehide", weg);
setTimeout(melden, 2000);
setInterval(melden, TAKT);
