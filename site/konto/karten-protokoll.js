/* Pipo 23.12.2026: «mache auch beim Kartenspiel ein Protokoll für mich».
   Zeigt, wer in den letzten sieben Tagen im Kartenspiel «Die Fünf Reiche» was gemacht hat: pro Tag, pro Kind, mit Uhrzeit.
   Geschrieben wird es von site/karten/online.js (protokoll), Firestore kartenProtokoll/. Lesen und löschen erlaubt
   firestore.rules nur dem Admin-Konto. Einträge, die älter als sieben Tage sind, werden beim Öffnen gelöscht. */
import { istAdmin } from "./wer-online.js?v=2";

const TAGE = 7, HOECHSTENS = 500;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const zwei = n => String(n).padStart(2, "0");
const uhr = d => `${d.getHours()}.${zwei(d.getMinutes())}`;
const mitte = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
function tagName(d){
  const vor = Math.round((mitte(new Date()) - mitte(d)) / 86400000);
  return vor === 0 ? "Heute" : vor === 1 ? "Gestern" : d.toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" });
}
/* «2 Partien, 1 gewonnen, 1 verloren, 3 Packungen» */
function kurz(liste){
  const n = k => liste.filter(x => x.k === k).length;
  const fertig = n("sieg") + n("verloren") + n("remis"), partien = Math.max(n("start"), fertig), t = [];
  if (partien) t.push(partien === 1 ? "1 Partie" : partien + " Partien");
  if (n("sieg")) t.push(n("sieg") + " gewonnen");
  if (n("verloren")) t.push(n("verloren") + " verloren");
  if (n("remis")) t.push(n("remis") + " unentschieden");
  if (partien > fertig) t.push(partien - fertig + " nicht beendet");
  if (n("booster")) t.push(n("booster") === 1 ? "1 Packung" : n("booster") + " Packungen");
  if (n("tausch")) t.push(n("tausch") + " getauscht");
  if (n("lektion")) t.push(n("lektion") === 1 ? "1 Lektion" : n("lektion") + " Lektionen");
  return t.join(", ") || "nur geöffnet";
}
function zeichnen(box, eintraege){
  if (!eintraege.length){ box.replaceChildren(el("p", "wo-leer", "In den letzten sieben Tagen hat niemand gespielt.")); return; }
  const tage = new Map();                       /* neueste zuerst */
  for (const x of eintraege){
    const tag = mitte(x.d).getTime(); if (!tage.has(tag)) tage.set(tag, new Map());
    const kinder = tage.get(tag), wer = x.n ? "n:" + x.n.toLowerCase() : "u:" + x.u;
    if (!kinder.has(wer)) kinder.set(wer, []); kinder.get(wer).push(x);
  }
  const teile = [];
  for (const kinder of tage.values()){
    const erste = kinder.values().next().value[0];
    teile.push(el("h3", "kp-tag", tagName(erste.d)));
    for (const liste of kinder.values()){
      const von = uhr(liste[liste.length - 1].d), bis = uhr(liste[0].d);
      const d = el("details", "kp-kind"), s = el("summary"), name = el("b", "", liste[0].n || "Ohne Namen");
      s.append(name, el("span", "kp-zeit", von === bis ? `${von} Uhr` : `${von} bis ${bis} Uhr`), el("span", "kp-kurz", kurz(liste)));
      const ul = el("ul");
      for (const x of liste){ const li = el("li", "kp-" + x.k); li.append(el("span", "kp-uhr", uhr(x.d)), el("span", "", x.w)); ul.append(li); }
      d.append(s, ul); teile.push(d);
    }
  }
  if (eintraege.length >= HOECHSTENS) teile.push(el("p", "wo-leer", `Es werden nur die neuesten ${HOECHSTENS} Einträge gezeigt.`));
  box.replaceChildren(...teile);
}

let laedt = false;
export async function zeigen(box){
  if (laedt) return; laedt = true;
  box.classList.add("wo-liste");
  if (!box.childElementCount) box.replaceChildren(el("p", "wo-leer", "Einen Moment …"));
  try{
    const fb = await istAdmin();
    if (!fb){ box.replaceChildren(el("p", "wo-leer", "Das sieht nur der Admin.")); return; }
    const { F, db } = fb, alle = F.collection(db, "kartenProtokoll"), grenze = F.Timestamp.fromMillis(Date.now() - TAGE * 86400000);
    const s = await F.getDocs(F.query(alle, F.where("t", ">", grenze), F.orderBy("t", "desc"), F.limit(HOECHSTENS)));
    zeichnen(box, s.docs.map(x => x.data()).map(x => ({ u: x.u, n: x.n, k: x.k, w: x.w, d: x.t.toDate() })));
    aufraeumen(fb, alle, grenze).catch(e => console.warn(e));
  }catch(e){
    console.warn(e);
    box.replaceChildren(el("p", "wo-leer", e && e.code === "permission-denied" ? "Es fehlt noch die neue Firestore-Regel (kartenProtokoll)." : "Konnte nicht laden. Prüfe die Verbindung und öffne die Seite nochmals."));
  }finally{ laedt = false; }
}
async function aufraeumen({ F, db }, alle, grenze){
  for (;;){
    const alt = await F.getDocs(F.query(alle, F.where("t", "<=", grenze), F.limit(400)));
    if (alt.empty) return;
    const b = F.writeBatch(db); alt.docs.forEach(x => b.delete(x.ref)); await b.commit();
    if (alt.size < 400) return;
  }
}

if (!document.getElementById("kp-stil")){
  const s = document.createElement("style"); s.id = "kp-stil";
  s.textContent = `.kp-tag{margin:10px 0 0;font-size:1.05rem}
.wo-liste .kp-kind{margin:0;border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:0 12px}
.kp-kind summary{cursor:pointer;padding:10px 0;display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline;list-style:none}
.kp-kind summary::-webkit-details-marker{display:none}
.kp-kind summary b{overflow-wrap:anywhere}
.kp-zeit{margin-left:auto;font-size:.92em;opacity:.75}
.kp-kurz{flex-basis:100%;font-size:.95em}
.kp-kind ul{list-style:none;margin:0;padding:4px 0 12px;display:grid;gap:4px;border-top:1px solid rgba(127,127,127,.2)}
.kp-kind li{display:grid;grid-template-columns:3.4em 1fr;gap:8px;font-size:.95em;overflow-wrap:anywhere}
.kp-uhr{opacity:.7;font-variant-numeric:tabular-nums}
.kp-sieg span:last-child{font-weight:700}`;
  document.head.append(s);
}
