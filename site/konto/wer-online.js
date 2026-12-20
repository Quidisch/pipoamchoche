/* Pipo 20.12.2026: «nur mit admin zeige wo die personen gerade online sind».
   Liste aller Geräte, die sich in den letzten 2,5 Minuten gemeldet haben (site/wo-melden.js, Firestore woDa/),
   nach Ort gruppiert, mit den Namen, die auf dem Gerät eingegeben wurden («wenn kein Name, kein Name»).
   Lesen erlaubt firestore.rules nur dem Admin-Konto (bestätigte E-Mail ph.wetter@…).
   Genutzt im Konto (#online) und im Schülerbereich (Klick auf «online» oben, nur für Herrn Wetter). */
import { firebase, angemeldet, einstellungen } from "./konto.js";

const FENSTER = 150000, NEU = 20000;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const REIHE = ["Klassenhof", "Kopfrechnen", "Schach", "Kartenspiel", "Biber", "Gemeinde", "Alpstein", "Schweiz", "Advent", "Übungsprüfung", "Karteikarten", "Schülerbereich"];
const rang = w => { const i = REIHE.findIndex(r => w.startsWith(r)); return i < 0 ? 99 : i; };

export async function istAdmin(){
  try{
    const fb = await firebase(); if (!fb) return null;
    const u = await angemeldet(fb); const c = await einstellungen();
    return u && u.emailVerified && (c.kommentarAdmins || []).includes(String(u.email || "").toLowerCase()) ? fb : null;
  }catch(e){ return null; }
}

/* Zeichnet die Liste in box und hält sie aktuell. Gibt eine Funktion zum Anhalten zurück. */
export function starten(box){
  let uhr = null, aus = false, fb = null;
  box.classList.add("wo-liste");
  const hinweis = t => box.replaceChildren(el("p", "wo-leer", t));
  hinweis("Einen Moment …");
  async function holen(){
    if (aus || document.hidden) return;
    try{
      fb ||= await istAdmin();
      if (!fb){ hinweis("Das sieht nur der Admin. Melde dich mit deinem Konto an (pipoamchoche.ch/konto)."); return; }
      const { F, db } = fb;
      const q = F.query(F.collection(db, "woDa"), F.where("t", ">", F.Timestamp.fromMillis(Date.now() - FENSTER)), F.limit(100));
      const snap = await F.getDocs(q); if (aus) return;
      zeichnen(snap.docs.map(d => d.data()).filter(d => d && typeof d.w === "string"));
    }catch(e){ hinweis("Konnte nicht laden. Fehlt vielleicht die neue Firestore-Regel (woDa)?"); }
  }
  function zeichnen(alle){
    if (!alle.length){ hinweis("Gerade ist niemand online."); return; }
    const orte = new Map();
    for (const d of alle){ const w = d.w || "Unbekannt"; if (!orte.has(w)) orte.set(w, []); orte.get(w).push(typeof d.n === "string" ? d.n.trim() : ""); }
    const kopf = el("p", "wo-summe", alle.length === 1 ? "1 Gerät ist gerade online" : `${alle.length} Geräte sind gerade online`);
    const liste = el("ul", "wo-orte");
    for (const [w, ns] of [...orte].sort((a, b) => rang(a[0]) - rang(b[0]) || b[1].length - a[1].length || a[0].localeCompare(b[0], "de"))){
      const li = el("li"), h = el("div", "wo-ort");
      h.append(el("b", "", w), el("span", "wo-zahl", String(ns.length)));
      li.append(h);
      const mit = ns.filter(Boolean).sort((a, b) => a.localeCompare(b, "de"));
      if (mit.length){ const n = el("div", "wo-namen"); for (const x of mit) n.append(el("span", "wo-name", x)); li.append(n); }
      liste.append(li);
    }
    box.replaceChildren(kopf, liste);
  }
  const sichtbar = () => { if (!document.hidden) holen(); };
  document.addEventListener("visibilitychange", sichtbar);
  holen(); uhr = setInterval(holen, NEU);
  return () => { aus = true; clearInterval(uhr); document.removeEventListener("visibilitychange", sichtbar); };
}

/* Kleines Stilblatt, damit Konto und Schülerbereich gleich aussehen */
if (!document.getElementById("wo-stil")){
  const s = document.createElement("style"); s.id = "wo-stil";
  s.textContent = `.wo-liste{display:grid;gap:10px}
.wo-summe{margin:0;font-weight:600}
.wo-leer{margin:0;opacity:.75}
.wo-orte{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.wo-orte li{border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px;display:grid;gap:6px}
.wo-ort{display:flex;justify-content:space-between;align-items:center;gap:10px}
.wo-zahl{min-width:1.8em;text-align:center;border-radius:999px;padding:1px 8px;background:#c8402e;color:#fff;font-weight:700;font-size:.9em}
.wo-namen{display:flex;flex-wrap:wrap;gap:6px}
.wo-name{border-radius:999px;padding:2px 10px;background:rgba(127,127,127,.15);font-size:.92em}`;
  document.head.append(s);
}
