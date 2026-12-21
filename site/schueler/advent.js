/* Wissens-Knobel-Kalender (Adventskalender) im Schülerbereich, 5. Klasse (Pipo 2.12.).
   - 24 Türchen, jeden Tag im Dezember geht eines auf (Datum des Geräts). Frühere Tage bleiben offen, spätere sind gesperrt.
   - Sichtbar vom 1. Dezember bis und mit 5. Januar (Pipo 2.12.) (danach verschwindet die Karte bis zum nächsten Dezember).
   - Inhalte stehen in advent-inhalt.js (window.ADVENT_INHALT).
   - Jedes gelöste Türchen gibt einen Buchstaben des Lösungsworts (Pipo: wer es nach den Weihnachtsferien bringt, bekommt eine Überraschung).
   - Was geöffnet und gelöst wurde, bleibt auf dem Gerät: localStorage schueler.advent = {o:[Tage], a:{Tag:"ok"}}. */
"use strict";
(() => {
const INHALT = window.ADVENT_INHALT || [];
const box = document.getElementById("sadvent");
if (!box || INHALT.length < 24) return;
const KEY = "schueler.advent";
const load = () => { try{ const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" ? { o: Array.isArray(v.o) ? v.o : [], a: v.a && typeof v.a === "object" ? v.a : {}, i: !!v.i, k: v.k && typeof v.k === "object" ? v.k : {}, w: v.w === true } : { o: [], a: {} }; }catch(e){ return { o: [], a: {} }; } };
/* Pipo 4.12.: Ein Kind hat den Stand von drei Tagen verloren. Ursache: Die Seite war noch in einem alten Tab
   (oder im Hintergrund) offen und hatte den alten, leeren Stand im Kopf. Beim nächsten Speichern hat dieser alte
   Stand den neuen im Speicher überschrieben. Darum jetzt: vor dem Speichern und beim Zurückkommen immer zuerst den
   gespeicherten Stand lesen und zusammenführen. Ein Stand wird nur grösser, nie kleiner. */
const mische = (a, b) => ({
  o: [...new Set([...(a.o || []), ...(b.o || [])].map(Number).filter(n => n >= 1 && n <= 24))].sort((x, y) => x - y),
  a: Object.fromEntries(Object.entries({ ...(a.a || {}), ...(b.a || {}) }).filter(([d]) => (a.a || {})[d] === "ok" || (b.a || {})[d] === "ok").map(([d]) => [d, "ok"])),
  i: !!(a.i || b.i),
  k: { ...(a.k || {}), ...(b.k || {}) },
  w: a.w === true || b.w === true /* Pipo 17.12.: Lösungswort richtig eingegeben (250 Sterne, sterne.js) */
});
const SICHER = KEY + ".sicher"; /* zweite Kopie, falls der Hauptschlüssel einmal kaputt oder leer ist */
const lies = () => { let s2 = { o: [], a: {} }; try{ const v = JSON.parse(localStorage.getItem(SICHER)); if (v && typeof v === "object") s2 = v; }catch(e){} return mische(load(), s2); };
const save = () => { st = mische(lies(), st); const j = JSON.stringify(st); try{ localStorage.setItem(KEY, j); }catch(e){} try{ localStorage.setItem(SICHER, j); }catch(e){} };
let st = lies();
/* Pipo 17.12.: Mitnehm-Code. Die Kinder lösen auf dem Schul-iPad, das sie nicht nach Hause nehmen dürfen.
   Der Code enthält nur, welche Türchen gelöst sind (24 Bits) und ob die Geheimzahl von Türchen 8 schon eingegeben
   wurde (1 Bit), dazu eine Prüfsumme (15 Bits), damit man sich nicht einfach einen Code ausdenken kann.
   40 Bits = 8 Zeichen aus 32 gut lesbaren Zeichen (ohne I, L, O, 1). Nichts wird gesendet, keine Namen. */
const ZEICHEN32 = "ABCDEFGHJKMNPQRSTUVWXYZ023456789";
const pruefsumme = (maske, k) => { let h = 2166136261; for (const c of `pipo-advent-2026|${maske}|${k}`){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h ^ (h >>> 15)) & 0x7fff; };
function mitnehmCode(){
  let maske = 0; for (let d = 1; d <= 24; d++) if (st.a[d] === "ok") maske += 2 ** (d - 1);
  const k = st.k && st.k[8] ? 1 : 0, wert = (maske * 2 + k) * 32768 + pruefsumme(maske, k);
  let t = ""; for (let i = 0, w = wert; i < 8; i++){ t = ZEICHEN32[w % 32] + t; w = Math.floor(w / 32); }
  return t.slice(0, 4) + "-" + t.slice(4);
}
function leseCode(text){
  const t = String(text).toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL1]/g, "");
  if (t.length !== 8 || [...t].some(c => !ZEICHEN32.includes(c))) return null;
  let wert = 0; for (const c of t) wert = wert * 32 + ZEICHEN32.indexOf(c);
  const pr = wert % 32768, rest = Math.floor(wert / 32768), k = rest % 2, maske = Math.floor(rest / 2);
  if (maske >= 2 ** 24 || pr !== pruefsumme(maske, k)) return null;
  const tage = []; for (let d = 1; d <= 24; d++) if (Math.floor(maske / 2 ** (d - 1)) % 2) tage.push(d);
  return { tage, k: !!k };
}
/* Neu einlesen (anderer Tab, Seite aus dem Hintergrund zurück) und anzeigen, ohne etwas zu verlieren */
const auffrischen = () => { const vorher = JSON.stringify(st); st = mische(lies(), st); return JSON.stringify(st) !== vorher; };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Welcher Tag ist offen? 0 = noch keiner (vor Dezember), 1–24 = bis und mit diesem Türchen, 25 = alle (nach Weihnachten). */
/* Pipo 2.12.: Das Türchen des Tages geht erst zu einer bestimmten Uhrzeit auf (Zeit des Geräts):
   Samstag/Sonntag 7.00, Montag/Freitag 15.15, Dienstag/Donnerstag 16.00, Mittwoch 12.00 Uhr. Vorher ist es noch zu. */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]]; /* Index = getDay(), 0 = Sonntag */
const uhr = ([h, mi]) => `${h}.${String(mi).padStart(2, "0")}`;
/* Pipo 2.12.: Türchen öffnen und Antworten eintippen geht nur in den Zeitfenstern: morgens 6.00 bis 8.00 Uhr und
   ab der Öffnungszeit des Tages bis Mitternacht. In einem Zeitfenster kann man auch verpasste Türchen der Vortage
   öffnen. Schon geöffnete Türchen kann man jederzeit anschauen. In der Vorschau (window.ADVENT_ALLE) gilt das nicht. */
/* Feste Zeitfenster: morgens 6.00–8.00 und über Mittag 11.45–13.30 Uhr (Pipo 2.12.), dazu ab Öffnungszeit bis Mitternacht. */
const FENSTER = [[0, 8 * 60], [11 * 60 + 45, 13 * 60 + 30]]; /* Pipo 21.12.: auch über Nacht offen (vorher 6.00–8.00) */
/* Tages-Ausnahmen {"JJJJ-M-T": [[vonMin, bisMin]]}: zusätzliche Zeitfenster. Pipo 11.12.2026 14.44: «heute jetzt schon öffnen». */
const EXTRA = { "2026-12-18": [[15 * 60, 24 * 60]], /* Pipo 18.12.: Ferien ab 15.00 */ "2026-12-11": [[14 * 60, 24 * 60]], "2026-12-17": [[11 * 60 + 15, 11 * 60 + 45]] }; /* Pipo 17.12.: heute schon ab 11.15 (zum Testen) */
const extraHeute = d => EXTRA[`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`] || [];
/* Pipo 2.12.: Ab dem 20. Dezember (Ferien) gibt es keine Zeitsperren mehr: Türchen gehen um Mitternacht auf, bedienen jederzeit. */
/* Pipo 18.12.: Ferien schon ab Fr 18.12. 15.00 (siehe EXTRA) bis und mit 2.1. */
const ferien = d => window.istPipo?.() || (d.getMonth() === 11 && d.getDate() >= 19) || (d.getMonth() === 0 && d.getDate() <= 2);
const hm = m => uhr([Math.floor(m / 60), m % 60]);
function zeitfenster(d){
  if (ferien(d)) return { fenster: true, naechst: "", zeiten: "den ganzen Tag" };
  const min = d.getHours() * 60 + d.getMinutes(), ab = AB[d.getDay()], abm = ab[0] * 60 + ab[1];
  /* Fenster des Tages sortieren und überlappende zusammenlegen */
  const liste = [...FENSTER, ...extraHeute(d), [abm, 24 * 60]].sort((a, b) => a[0] - b[0]).reduce((l, f) => {
    const z = l[l.length - 1]; if (z && f[0] <= z[1]) z[1] = Math.max(z[1], f[1]); else l.push([...f]); return l; }, []);
  const fenster = !!window.ADVENT_ALLE || liste.some(f => min >= f[0] && min < f[1]);
  const n = liste.find(f => f[0] > min);
  const teile = liste.map(f => f[0] === 0 && f[1] < 24 * 60 ? `bis ${hm(f[1])} Uhr` : f[1] >= 24 * 60 ? `von ${hm(f[0])} Uhr bis Mitternacht` : `von ${hm(f[0])} bis ${hm(f[1])} Uhr`);
  return { fenster, naechst: n ? hm(n[0]) : "", zeiten: teile.length > 1 ? `${teile.slice(0, -1).join(", ")} und ${teile[teile.length - 1]}` : teile[0] };
}
/* Pipo 2.12.: Der Reihe nach. Ein Türchen geht erst auf, wenn das vorherige gelöst ist (auch wenn sein Tag schon da ist).
   Schon geöffnete Türchen bleiben offen. In der Vorschau «alle Türchen offen» (window.ADVENT_FREI) gilt das nicht. */
const vorherLoesen = d => !window.ADVENT_FREI && d > 1 && !geloest(d - 1) && !offen(d);
/* Pipo 3.12.: An Schultagen geht das Türchen des Tages schon am Morgen (6.00 Uhr) auf und ist in allen Zeitfenstern offen; Sa/So ab 7.00 Uhr. */
const tuerAb = d => { const a = AB[d.getDay()], m = 6 * 60; return a[0] * 60 + a[1] <= m ? a : (d.getDay() % 6 === 0 ? a : [Math.floor(m / 60), m % 60]); };
function heute(){
  const d = window.ADVENT_DATUM ? new Date(window.ADVENT_DATUM) : new Date(), m = d.getMonth(), t = d.getDate(), z = zeitfenster(d);
  if (m === 11 && t <= 24){
        const ab = tuerAb(d), vorher = !window.ADVENT_ALLE && !ferien(d) && d.getHours() * 60 + d.getMinutes() < ab[0] * 60 + ab[1];
    return { sichtbar: true, offen: vorher ? t - 1 : t, heute: t, ab: vorher ? uhr(ab) : "", ...z };
  }
  if (m === 11) return { sichtbar: true, offen: 25, heute: 0, ...z };
  if (m === 0 && t <= 5) return { sichtbar: true, offen: 25, heute: 0, ...z };
  return { sichtbar: false, offen: 0, heute: 0, fenster: false };
}

const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const THEMEN = {
  tiere:   ["Tiere",   "#5f8a3a", ic('<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>')],
  weltall: ["Weltall", "#3d5a95", ic('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M17 5h4"/>')],
  koerper: ["Körper",  "#c8452c", ic('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>')],
  natur:   ["Natur",   "#3d7f95", ic('<path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17"/><path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2"/>')],
  brauch:  ["Bräuche", "#b5527a", ic('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>')],
  schweiz: ["Schweiz", "#8a6a3a", ic('<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>')],
  zahlen:  ["Rechnen", "#2f6fb0", ic('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>')],
  logik:   ["Logik",   "#c27c1e", ic('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>')],
  appenzell: ["Appenzellerland", "#2f7d6d", ic('<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>')],
  raetsel: ["Rätsel",  "#7b5ea7", ic('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>')]
};
const thema = x => THEMEN[x.thema] || THEMEN.logik;
const IC = {
  pfeil: ic('<rect x="2" y="4" width="9" height="14" rx="2"/><rect x="15" y="7" width="7" height="12" rx="1.5"/><path d="M8 21h8M12 14h3m0 0-2-2m2 2-2 2"/>'),
  uhr: ic('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  stern: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  schloss: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  zu: ic('<path d="M18 6 6 18M6 6l12 12"/>'),
  ok: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  falsch: ic('<path d="M17 7 7 17M7 7l10 10"/>')
};
/* Feste, gemischte Reihenfolge wie bei einem echten Adventskalender */
const ORDNUNG = [7, 15, 2, 20, 11, 5, 18, 1, 23, 9, 13, 4, 22, 16, 10, 24, 3, 12, 19, 6, 14, 21, 8, 17];
const FARBEN = ["#c8452c", "#2f6d5a", "#c9a24a", "#3d5a95", "#9b3f5f", "#5f8a3a"];

/* Lösungswort (Pipo 2.12.): jedes gelöste Türchen gibt einen Buchstaben. Das Wort steht leicht verschlüsselt in
   advent-inhalt.js (window.ADVENT_WORT, Base64), damit man es nicht einfach im Quelltext liest.
   Hat es weniger als 24 Buchstaben, verteilen sich die Buchstaben gleichmässig auf die Türchen. */
const WORT = (() => { try{ return decodeURIComponent(escape(atob(window.ADVENT_WORT || ""))).toUpperCase(); }catch(e){ return ""; } })();
const ZEICHEN = [...WORT].filter(c => c.trim()).slice(0, 24);
const L = ZEICHEN.length;
/* Buchstabe i gehört zu Türchen TUER_VON[i] */
/* Pipo 2.12.: gemischt, damit man das Wort nicht schon nach den ersten Tagen von vorne lesen kann */
const MISCHUNG = [9, 17, 3, 22, 12, 6, 19, 1, 14, 24, 7, 11, 20, 4, 16, 2, 23, 10, 13, 5, 21, 8, 18, 15];
const TUER_VON = ZEICHEN.map((_, i) => MISCHUNG[i]);
const buchstabe = d => { const i = TUER_VON.indexOf(d); return i < 0 ? "" : ZEICHEN[i]; };

/* Stand pro Tag: st.a[Tag] = "ok", sobald das Türchen richtig gelöst ist (beliebig viele Versuche) */
const offen = n => st.o.includes(n);
const geloest = d => st.a[d] === "ok";
/* Vergleich: Gross/Klein, Leerzeichen, Apostrophe, Komma/Punkt und ein Punkt am Ende egal; ä/ae usw. gleich;
   die Einheit (z. B. «kg», «Tage», «Uhr») darf man mittippen. */
const norm = t => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
  .replace(/[’'\s-]/g, "").replace(/,/g, ".").replace(/\.$/, "");
const ohneEinheit = (x, t) => { let n = norm(t); for (const u of [x.einheit, "uhr", "fr", "franken", "rp", "rappen", "tagen", "tage", "tag", "jahren", "jahre", "kilogramm", "kilo", "kg", "cm"]){ const e = norm(u); if (e && n.length > e.length && n.endsWith(e)) n = n.slice(0, -e.length).replace(/\.$/, ""); } return n; };
const pruefe = (x, t) => {
  if (x.bereich){ const z = parseFloat(ohneEinheit(x, t).replace(/^(etwa|ungefaehr|ca\.?)/, "")); return z >= x.bereich[0] && z <= x.bereich[1]; }
  return (x.loesung || []).some(l => { const a = norm(l), b = norm(t), c = ohneEinheit(x, t); return a === b || a === c || ohneEinheit(x, l) === c; });
};
const falsch = {}; /* falsch angetippte Antworten, nur für diesen Besuch */

/* Zähler für die Tafel (Pipo 2.12.): pro Türchen +1 «geöffnet» (o) und +1 «gelöst» (g), höchstens einmal pro Gerät,
   weil st.o und st.a das schon festhalten. Keine Namen, keine Zeiten. Firestore adventZahl/t{Tag}, REST ohne Bibliothek.
   In der Vorschau (window.ADVENT_DATUM gesetzt) wird nichts gezählt. */
function zaehle(d, feld){
  if (window.ADVENT_DATUM || !(d >= 1 && d <= 24)) return;
  const PROJ = "pipoamchoche", KEYAPI = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
  const name = `projects/${PROJ}/databases/(default)/documents/adventZahl/t${d}`;
  try{ fetch(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents:commit?key=${KEYAPI}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
    body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms: [{ fieldPath: feld, increment: { integerValue: "1" } }] } }] }) }).catch(() => {}); }catch(e){}
}

/* ---------- Karte im Schülerbereich ---------- */
function karte(){
  const h = heute();
  box.hidden = !h.sichtbar;
  if (!h.sichtbar){ box.innerHTML = ""; return; }
  const erst = h.heute && h.heute <= 24 && !h.ab && !offen(h.heute) && vorherLoesen(h.heute)
    ? Array.from({ length: h.heute - 1 }, (_, i) => i + 1).find(d => !geloest(d)) : 0;
  const txt = !h.fenster ? `Der Adventskalender ist gerade zu. Er geht heute um ${h.naechst} Uhr wieder auf.` : h.ab ? `Türchen ${h.heute} geht heute um ${h.ab} Uhr auf.` : erst ? `Löse zuerst Türchen ${erst}, dann geht es weiter!` : h.heute ? (offen(h.heute) ? `Türchen ${h.heute} hast du schon geöffnet. Morgen wartet das nächste!` : `Türchen ${h.heute} wartet auf dich!`)
    : "Alle 24 Türchen sind offen. Hast du das Lösungswort?";
  const neu = h.heute && !h.ab && !offen(h.heute), n = gefunden();
  box.innerHTML = `<button class="a-karte" data-advent aria-label="Adventskalender öffnen">
    <span class="a-k-tuer" aria-hidden="true"><b>${h.heute || 24}</b>${neu ? "<i></i>" : ""}</span>
    <span class="a-k-text"><b>Adventskalender</b><span>${txt}</span>
      <small>${L ? `${n} von ${L} Buchstaben für das Lösungswort gefunden` : `${st.o.length} von 24 Türchen entdeckt`}</small></span>
    <span class="a-k-go">${neu ? "Öffnen" : "Ansehen"}</span></button>`;
}
const gefunden = () => TUER_VON.filter(geloest).length;
box.addEventListener("click", e => { if (e.target.closest("[data-advent]")) oeffneKalender(); });

/* ---------- Kalender (Vollbild) ---------- */
let ov = null, dlg = null;
function oeffneKalender(){
  if (ov) return;
  ov = document.createElement("div");
  ov.className = "a-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Adventskalender");
  document.body.append(ov); document.body.classList.add("a-open");
  zeichne();
  if (!st.i && L) zeigeIntro();
  ov.addEventListener("click", klick);
  ov.addEventListener("submit", senden);
  (ov.querySelector(".a-tuer.heute") || ov.querySelector(".a-zu"))?.focus({ preventScroll: true });
}
function schliesse(){
  if (!ov) return;
  ov.remove(); ov = null; dlg = null; document.body.classList.remove("a-open");
  karte(); box.querySelector("[data-advent]")?.focus({ preventScroll: true });
}
function stand(){
  const n = Math.min(heute().offen, 24);
  return `${st.o.filter(d => d <= n).length} von 24 Türchen entdeckt · ${Array.from({ length: n }, (_, i) => i + 1).filter(geloest).length} gelöst`;
}
/* Lösungswort-Leiste: Kästchen in Wortreihenfolge, darunter die Nummer des Türchens */
/* Pipo 2.12.: Buchstabensalat. Die Buchstaben stehen in der Reihenfolge der Türchen (1 bis 24), nicht in der
   Reihenfolge des Worts. So kann man das Lösungswort nicht schon nach wenigen Tagen lesen: Erst wenn alle Buchstaben
   da sind, setzt man sie zum Wort zusammen. Als Hilfe steht dann, wie viele Wörter mit wie vielen Buchstaben es sind. */
let tippOffen = false;
function wortHTML(){
  if (!L) return "";
  const tueren = [...TUER_VON].sort((a, b) => a - b);
  const kaesten = tueren.map(d => { const da = geloest(d), c = buchstabe(d);
    return `<span class="a-wort-k${da ? " da" : ""}"><b>${da ? esc(c) : ""}</b><small>${d}</small></span>`; }).join("");
  const fertig = gefunden() === L;
  const tipp = (() => { try{ return decodeURIComponent(escape(atob(window.ADVENT_WORT_TIPP || ""))); }catch(e){ return ""; } })();
  const tippDa = tipp && heute().offen >= 24;
  const laengen = WORT.trim().split(/\s+/).map(w => [...w].length);
  const muster = laengen.length > 1 ? `${laengen.length} Wörtern mit ${laengen.slice(0, -1).join(", ")} und ${laengen[laengen.length - 1]} Buchstaben` : `einem Wort mit ${laengen[0]} Buchstaben`;
  return `<div class="a-wort${fertig ? " fertig" : ""}"><p class="a-wort-titel">${fertig ? "Alle Buchstaben gefunden!" : "Buchstabensalat"}</p>
    <div class="a-wort-reihe a-salat" aria-label="${gefunden()} von ${L} Buchstaben gefunden">${kaesten}</div>
    ${fertig && st.w ? `<div class="a-wortok"><strong>${IC.stern}Richtig! Das Lösungswort heisst «${esc(WORT)}».</strong><span>Du hast <b>250 Sterne</b> bekommen. Schreib das Wort auf und bring es Herrn Wetter nach den Weihnachtsferien mit. Dafür gibt es eine Belohnung!</span></div>`
      : fertig ? `<p class="a-wort-info">Jetzt musst du die Buchstaben noch in die richtige Reihenfolge bringen. Das Lösungswort besteht aus ${muster}. Wenn du es richtig eingibst, bekommst du <b>250 Sterne</b>. Schreib es auf und bring es Herrn Wetter nach den Weihnachtsferien mit. Dafür gibt es eine Belohnung!</p>
      <form class="a-eingabe a-wortform" autocomplete="off"><label><span class="a-vh">Lösungswort</span>
        <input placeholder="Lösungswort eingeben" spellcheck="false" autocapitalize="characters"></label><button class="a-pruef">Prüfen</button></form>
      <p class="a-fehler a-wortfehler" role="alert" hidden>Noch nicht ganz. Schau dir die Buchstaben nochmals genau an!</p>`
      : `<details class="a-wort-mehr"><summary>So funktioniert’s</summary><p class="a-wort-info">Für jedes gelöste Türchen bekommst du einen Buchstaben. Die Buchstaben sind gemischt. Wenn du alle hast, setzt du sie zum Lösungswort zusammen und bringst es Herrn Wetter nach den Weihnachtsferien mit!</p></details>`}
    ${tippDa && !st.w ? `<button type="button" class="a-wtipp" data-wtipp${tippOffen ? " hidden" : ""}>Tipp zum Lösungswort</button><p class="a-wtipp-text"${tippOffen ? "" : " hidden"}><b>Tipp:</b> ${esc(tipp)}</p>` : ""}</div>`;
}
function zeichne(){
  const h = heute();
  ov.innerHTML = `<div class="a-kopf"><div><h2>Adventskalender</h2><p class="a-stand">${stand()}</p></div>
      <button class="a-zu" data-zu aria-label="Schliessen">${IC.zu}</button></div>
    ${wortHTML()}
    <div class="a-mit"><button type="button" class="a-klein" data-mit>${IC.pfeil}Auf anderes Gerät mitnehmen</button></div>
    <div class="a-gitter">${ORDNUNG.map((d, i) => tuer(d, i, h)).join("")}</div>
    <p class="a-fuss">Jeden Tag im Dezember geht ein neues Türchen auf. Dahinter wartet ein Wissenstext mit einer kniffligen Frage oder eine Knobelaufgabe. Löse sie der Reihe nach: Erst wenn ein Türchen gelöst ist, geht das nächste auf.${window.ADVENT_ALLE || !h.naechst ? "" : `<br>Heute offen ${h.zeiten}.`}</p>
    <div class="a-meldung" role="status" aria-live="polite"></div>`;
}
function tuer(d, i, h){
  const x = INHALT[d - 1], t = thema(x), frei = d <= h.offen, auf = frei && offen(d), heu = d === h.heute;
  const gel = geloest(d), bu = gel ? buchstabe(d) : "";
  const lab = frei ? `Türchen ${d}${auf ? `, offen: ${x.titel}${gel ? ", gelöst" : ", noch nicht gelöst"}` : heu ? ", heute" : ""}` : `Türchen ${d}, noch gesperrt`;
  return `<button class="a-tuer${frei ? "" : " gesperrt"}${auf ? " auf" : ""}${heu ? " heute" : ""}" data-tag="${d}" style="--fa:${FARBEN[i % FARBEN.length]};--th:${t[1]}" aria-label="${esc(lab)}">
    <span class="a-innen"><i class="a-nrk">${d}</i>${bu ? `<strong class="a-bu">${esc(bu)}</strong>` : t[2]}<small>${esc(x.titel)}</small>${gel ? `<em class="ok">${IC.ok}</em>` : auf ? `<em class="offen">?</em>` : ""}</span>
    <span class="a-blatt"><b>${d}</b>${frei && (h.fenster || auf) && !vorherLoesen(d) && !(gesperrtMitCode(d) && !auf) ? "" : IC.schloss}${heu && !auf ? `<i>${h.ab ? `ab ${h.ab} Uhr` : h.fenster ? "Heute!" : `ab ${h.naechst} Uhr`}</i>` : ""}</span></button>`;
}
function meldung(t){
  const m = ov?.querySelector(".a-meldung"); if (!m) return;
  m.textContent = t; m.classList.add("an"); clearTimeout(meldung.z); meldung.z = setTimeout(() => m.classList.remove("an"), 2400);
}
function klick(e){
  if (e.target.closest("[data-zu]")){ schliesse(); return; }
  if (e.target.closest("[data-mit]")){ zeigeMitnehmen(); return; }
  if (e.target.closest("[data-wtipp]")){ tippOffen = true; e.target.closest("[data-wtipp]").hidden = true; ov.querySelector(".a-wtipp-text").hidden = false; return; }
  if (dlg){
    if (e.target.closest("[data-intro]") || (dlg.dataset.tag === "0" && e.target === dlg)){ st.i = true; save(); dlg.remove(); dlg = null; ov.querySelector(".a-tuer.heute, .a-zu")?.focus({ preventScroll: true }); return; }
    if (e.target.closest("[data-dzu]") || e.target === dlg){ schliesseInhalt(); return; }
    if (e.target.closest("[data-pop]")){ dlg.querySelector(".a-pop")?.remove(); dlg.querySelector(".a-weiter")?.focus({ preventScroll: true }); return; }
    const d = +dlg.dataset.tag, x = INHALT[d - 1];
    if (e.target.closest("[data-tipp]")){ dlg.querySelector(".a-tipp").hidden = false; e.target.closest("[data-tipp]").remove(); return; }
    const a = e.target.closest("[data-antw]");
    if (a && !geloest(d)){
      const i = +a.dataset.antw;
      if (i === x.richtig){ st.a[d] = "ok"; save(); zaehle(d, "g"); zeigeInhalt(d, true); }
      else { (falsch[d] = falsch[d] || new Set()).add(i); zeigeInhalt(d); dlg.querySelector(".a-fehler").hidden = false; }
    }
    return;
  }
  const geh = e.target.closest("[data-geh]");
  if (geh){ const n = geh.dataset.geh; ov.querySelector(".a-pop")?.remove(); ov.querySelector(`.a-tuer[data-tag="${n}"]`)?.click(); return; }
  if (e.target.closest("[data-pop]") || e.target.classList.contains("a-pop")){ ov.querySelector(".a-pop")?.remove(); ov.querySelector(".a-tuer.heute, .a-zu")?.focus({ preventScroll: true }); return; }
  const b = e.target.closest(".a-tuer"); if (!b) return;
  auffrischen(); /* vor dem Öffnen den neusten Stand lesen (falls in einem anderen Tab gelöst) */
  const d = +b.dataset.tag, h = heute();
  if (d > h.offen){
    const n = d - Math.max(h.heute, 0);
    b.classList.remove("wackel"); void b.offsetWidth; b.classList.add("wackel");
    meldung(d === h.heute && h.ab ? `Dieses Türchen geht heute um ${h.ab} Uhr auf!` : h.offen === 0 && !h.heute ? "Der Kalender startet am 1. Dezember." : n === 1 ? "Dieses Türchen geht morgen auf!" : `Noch ${n} Tage Geduld!`);
    return;
  }
  if (offen(d)){ zeigeInhalt(d); return; }
  if (vorherLoesen(d)){
    const n = Array.from({ length: d - 1 }, (_, i) => i + 1).find(k => !geloest(k));
    b.classList.remove("wackel"); void b.offsetWidth; b.classList.add("wackel");
    zeigeReihe(n); return;
  }
  if (!h.fenster){ zeigeZu(h); return; }
  if (gesperrtMitCode(d)){ zeigeCode(d); return; }
  st.o.push(d); save(); zaehle(d, "o");
  b.classList.add("auf"); b.setAttribute("aria-label", `Türchen ${d}, offen: ${INHALT[d - 1].titel}`);
  b.querySelector(".a-blatt i")?.remove();
  ov.querySelector(".a-stand").textContent = stand();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => ov && zeigeInhalt(d), still ? 0 : 650);
}
/* Popup, wenn der Kalender gerade zu ist: wann man ihn bedienen kann */
function zeigeZu(h){
  ov.querySelector(".a-pop")?.remove();
  const pop = document.createElement("div"); pop.className = "a-pop"; pop.setAttribute("role", "alertdialog"); pop.setAttribute("aria-label", "Kalender ist zu");
  pop.innerHTML = `<div class="a-pop-k a-pop-zeit"><div class="a-pop-ic" aria-hidden="true">${IC.uhr}</div><h3>Der Kalender schläft gerade</h3>
    <p>Türchen öffnen und Antworten eintippen kannst du heute ${h.zeiten}.</p>
    <p class="a-pop-naechst">Nächstes Mal: heute um <b>${h.naechst} Uhr</b></p>
    <p class="a-pop-klein">Verpasste Türchen kannst du in dieser Zeit auch nachholen.</p>
    <button type="button" class="a-weiter" data-pop>Okay</button></div>`;
  ov.append(pop); pop.querySelector("[data-pop]").focus({ preventScroll: true });
}
/* Pipo 2.12.: Popup, wenn ein früheres Türchen noch nicht gelöst ist */
function zeigeReihe(n){
  ov.querySelector(".a-pop")?.remove();
  const pop = document.createElement("div"); pop.className = "a-pop"; pop.setAttribute("role", "alertdialog"); pop.setAttribute("aria-label", "Der Reihe nach");
  pop.innerHTML = `<div class="a-pop-k"><div class="a-pop-ic" aria-hidden="true">${IC.schloss}</div><h3>Schön der Reihe nach!</h3>
    <p>Löse zuerst Türchen <b>${n}</b>. Erst wenn alle Türchen davor gelöst sind, geht das nächste auf.</p>
    <button type="button" class="a-weiter" data-geh="${n}">Zu Türchen ${n}</button>
    <button type="button" class="a-klein a-pop-ok" data-pop>Okay</button></div>`;
  ov.append(pop); pop.querySelector("[data-geh]").focus({ preventScroll: true });
}
/* Mitnehm-Code anzeigen und eingeben (geht jederzeit, auch ausserhalb der Zeitfenster) */
function zeigeMitnehmen(fehler){
  dlg = document.createElement("div"); dlg.className = "a-dlg"; dlg.dataset.tag = "m"; ov.append(dlg);
  const n = Object.keys(st.a).filter(d => st.a[d] === "ok").length;
  dlg.innerHTML = `<div class="a-blatt-gross a-intro a-mitblatt" style="--th:#3d5a95" role="document">
    <button class="a-dzu" data-dzu aria-label="Zurück zum Kalender">${IC.zu}</button>
    <h3>Auf anderes Gerät mitnehmen</h3>
    <p>Dein Stand ist nur auf diesem Gerät gespeichert. Mit diesem Code kannst du zu Hause weitermachen.</p>
    ${n ? `<div class="a-mitcode"><span>Dein Code (${n} Türchen gelöst)</span><strong>${mitnehmCode()}</strong></div>
    <p class="a-pop-klein">Schreib den Code genau ab. Zu Hause öffnest du den Adventskalender, tippst auf «Auf anderes Gerät mitnehmen» und gibst ihn unten ein.</p>`
      : `<p class="a-pop-klein">Auf diesem Gerät ist noch kein Türchen gelöst. Hast du schon auf einem anderen Gerät gelöst? Dann gib den Code von dort hier ein.</p>`}
    <form class="a-eingabe a-mitform" autocomplete="off"><label><span class="a-vh">Code eingeben</span>
      <input placeholder="Code eingeben" spellcheck="false" autocapitalize="characters" maxlength="12"></label><button class="a-pruef">Übernehmen</button></form>
    <p class="a-fehler" role="alert"${fehler ? "" : " hidden"}>Dieser Code stimmt nicht. Schau nochmals genau, ob du ihn richtig abgeschrieben hast.</p>
    <button type="button" class="a-weiter" data-dzu>Zurück zum Kalender</button></div>`;
}
/* Pipo 17.12.: Wer alle Türchen gelöst hat und das Lösungswort richtig eingibt, bekommt einmalig 250 Sterne */
const wortNorm = t => norm(t).replace(/[^a-z0-9]/g, "");
function wortSenden(f){
  const inp = f.querySelector("input");
  if (!inp.value.trim()){ inp.focus(); return; }
  if (gefunden() === L && wortNorm(inp.value) === wortNorm(WORT)){
    st.w = true; save();
    const w = ov.querySelector(".a-wort"); if (w) w.outerHTML = wortHTML();
    meldung("Super! Du bekommst 250 Sterne!"); return;
  }
  const fe = ov.querySelector(".a-wortfehler"); if (fe) fe.hidden = false;
  inp.select(); inp.classList.remove("wackel"); void inp.offsetWidth; inp.classList.add("wackel");
}
function senden(e){
  e.preventDefault();
  if (e.target.closest(".a-wortform")){ wortSenden(e.target.closest(".a-wortform")); return; }
  if (!dlg) return;
  if (dlg.dataset.tag === "m"){
    const inp = dlg.querySelector("input"), c = leseCode(inp.value);
    if (!c){ const f = dlg.querySelector(".a-fehler"); f.hidden = false; inp.select(); inp.classList.remove("wackel"); void inp.offsetWidth; inp.classList.add("wackel"); return; }
    const neu = c.tage.filter(d => !geloest(d)).length;
    const a = {}; c.tage.forEach(d => { a[d] = "ok"; });
    st = mische(st, { o: c.tage, a, i: true, k: c.k ? { 8: true } : {} }); save();
    dlg.remove(); dlg = null; zeichne();
    meldung(neu ? `Geschafft! ${neu} ${neu === 1 ? "Türchen" : "Türchen"} übernommen.` : "Alles schon da. Du kannst weitermachen!");
    return;
  }
  if (!heute().fenster){ const d = +dlg.dataset.tag.replace("c", ""); if (dlg.dataset.tag.startsWith("c")){ dlg.remove(); dlg = null; zeigeZu(heute()); } else zeigeInhalt(d); return; }
  if (dlg.dataset.tag.startsWith("c")){
    const d = +dlg.dataset.tag.slice(1), inp = dlg.querySelector("input");
    if (inp.value.replace(/[\s'’.]/g, "") === codeVon(INHALT[d - 1])){
      st.k = st.k || {}; st.k[d] = true; save(); dlg.remove(); dlg = null;
      const b = ov.querySelector(`.a-tuer[data-tag="${d}"]`); if (b) b.click(); return;
    }
    dlg.querySelector(".a-fehler").hidden = false; inp.select(); inp.classList.remove("wackel"); void inp.offsetWidth; inp.classList.add("wackel"); return;
  }
  const d = +dlg.dataset.tag, x = INHALT[d - 1], inp = dlg.querySelector(".a-eingabe input"), t = inp.value.trim();
  if (!t){ inp.focus(); return; }
  if (pruefe(x, t)){ st.a[d] = "ok"; save(); zaehle(d, "g"); zeigeInhalt(d, true); return; }
  const f = dlg.querySelector(".a-fehler");
  f.textContent = x.tipp && dlg.querySelector("[data-tipp]") ? "Leider nicht. Versuch es nochmals oder hol dir einen Tipp!" : "Leider nicht. Versuch es nochmals!";
  f.hidden = false; inp.select();
  inp.classList.remove("wackel"); void inp.offsetWidth; inp.classList.add("wackel");
}
function zeigeInhalt(d, nachAntwort){
  const x = INHALT[d - 1], t = thema(x), gel = geloest(d), fx = falsch[d] || new Set(), bu = buchstabe(d);
  const tippOffen = dlg && +dlg.dataset.tag === d && dlg.querySelector(".a-tipp") && !dlg.querySelector(".a-tipp").hidden;
  if (!dlg){ dlg = document.createElement("div"); dlg.className = "a-dlg"; ov.append(dlg); }
  dlg.dataset.tag = d;
  let teil = "";
  if (x.antworten){
    teil = `<div class="a-antw">${x.antworten.map((s, i) => {
      const k = gel ? (i === x.richtig ? "richtig" : "aus") : fx.has(i) ? "falsch" : "";
      const zu = gel || fx.has(i);
      return `<button type="button" data-antw="${i}" class="${k}"${zu ? ` aria-disabled="true"` : ""}><span>${"ABCD"[i]}</span>${esc(s)}${k === "richtig" ? IC.ok : k === "falsch" ? IC.falsch : ""}</button>`; }).join("")}</div>
      ${gel ? "" : `<p class="a-fehler" role="alert" hidden>Leider nicht. Versuch es nochmals!</p>`}`;
  } else if (!gel && !heute().fenster){
    const h = heute();
    teil = `<p class="a-zuinfo">${IC.uhr}<span>Antworten eintippen kannst du heute ${h.zeiten}. Nächstes Mal: heute um <b>${h.naechst} Uhr</b>.</span></p>`;
  } else if (!gel){
    teil = `<form class="a-eingabe" autocomplete="off"><label><span class="a-vh">Deine Antwort</span>
        <input inputmode="${x.bereich || /^\d+$/.test(x.loesung[0]) ? "decimal" : "text"}" placeholder="Deine Antwort" spellcheck="false" autocapitalize="off"></label>
        ${x.einheit ? `<span class="a-einheit">${esc(x.einheit)}</span>` : ""}<button class="a-pruef">Prüfen</button></form>
      <p class="a-fehler" role="alert" hidden></p>`;
  } else {
    teil = `<p class="a-loes">Lösung: <b>${esc(x.loesung ? x.loesung[0] : (x.loesungText || ""))}${x.loesung && x.einheit ? (x.einheit[0] === "." ? "" : " ") + esc(x.einheit) : ""}</b></p>`;
  }
  dlg.innerHTML = `<div class="a-blatt-gross" style="--th:${t[1]}" role="document">
    <button class="a-dzu" data-dzu aria-label="Zurück zum Kalender">${IC.zu}</button>
    <div class="a-tag"><span class="a-nr">${d}</span><span class="a-thema">${t[2]}${t[0]}</span><span class="a-art">${x.art === "knobel" ? "Knobelaufgabe" : "Lesen und knobeln"}</span></div>
    <h3>${esc(x.titel)}</h3>
    ${x.lesen ? `<div class="a-lesen"><span>Lies zuerst den Text genau:</span>${x.lesen.split(/\n\n+/).map(t => `<p>${esc(t)}</p>`).join("")}</div>` : ""}
    <p class="a-frage">${x.lesen ? "<b>Frage:</b> " : ""}${esc(x.frage)}</p>${teil}
    ${x.tipp && !gel && heute().fenster ? `<p class="a-tipp"${tippOffen ? "" : " hidden"}><b>Tipp:</b> ${esc(x.tipp)}</p>${tippOffen ? "" : `<div class="a-knoepfe"><button type="button" class="a-klein" data-tipp>Tipp anzeigen</button></div>`}` : ""}
    ${gel ? `<div class="a-erkl ok">${bu ? `<div class="a-bu-gross"><span>Dein Buchstabe</span><strong>${esc(bu)}</strong></div>` : ""}<b>Richtig, super!</b><p>${esc(x.text)}</p></div>` : ""}
    <button type="button" class="a-weiter" data-dzu>Zurück zum Kalender</button></div>`;
  if (nachAntwort){
    [d, d + 1].forEach(k => { const g = ov.querySelector(`.a-tuer[data-tag="${k}"]`); if (g){ const i = [...ov.querySelectorAll(".a-tuer")].indexOf(g); g.outerHTML = tuer(k, i, heute()); } });
    ov.querySelector(".a-stand").textContent = stand();
    const w = ov.querySelector(".a-wort"); if (w) w.outerHTML = wortHTML();
    dlg.querySelector(".a-erkl")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    /* Pipo 2.12.: Hinweis (z. B. Geheimzahl für Türchen 8) als Pop-up gleich nach dem Lösen */
    if (x.hinweis){
      const pop = document.createElement("div"); pop.className = "a-pop"; pop.setAttribute("role", "alertdialog"); pop.setAttribute("aria-label", "Achtung");
      pop.innerHTML = `<div class="a-pop-k"><div class="a-pop-ic" aria-hidden="true">${IC.schloss}</div><h3>Achtung!</h3><p>${esc(x.hinweis)}</p>
        <button type="button" class="a-weiter" data-pop>Verstanden</button></div>`;
      dlg.append(pop); pop.querySelector("[data-pop]").focus({ preventScroll: true });
      return;
    }
  }
  (gel ? dlg.querySelector(".a-weiter") : dlg.querySelector(".a-eingabe input, [data-antw]:not([aria-disabled])"))?.focus({ preventScroll: true });
}
/* Beim ersten Öffnen (Pipo 2.12.): Erklärung mit dem Auftrag, das Lösungswort Herrn Wetter zu bringen */
function zeigeIntro(){
  dlg = document.createElement("div"); dlg.className = "a-dlg"; dlg.dataset.tag = "0"; ov.append(dlg);
  dlg.innerHTML = `<div class="a-blatt-gross a-intro" style="--th:#c8452c" role="document">
    <button class="a-dzu" data-intro aria-label="Los geht's">${IC.zu}</button>
    <h3>Willkommen beim Adventskalender!</h3>
    <p>Jeden Tag im Dezember geht ein neues Türchen auf. Dahinter findest du spannende Aufgaben zum Tüfteln und Knobeln. Lies genau, denk gut nach und tippe deine Antwort selber ein.</p>
    <p>Wichtig: Löse die Türchen der Reihe nach. Erst wenn ein Türchen gelöst ist, geht das nächste auf.</p>
    <p>Für jedes Türchen, das du richtig löst, bekommst du einen <b>Buchstaben</b>. Die Buchstaben sind gemischt. Wenn du alle hast, setzt du sie zum <b>Lösungswort</b> zusammen.</p>
    <div class="a-auftrag"><b>Dein Auftrag:</b> Schreib das Lösungswort auf und bring es <b>Herrn Wetter nach den Weihnachtsferien</b> mit. Dafür bekommst du eine Belohnung!</div>
    <button type="button" class="a-weiter" data-intro>Los geht's!</button></div>`;
  dlg.querySelector(".a-weiter").focus({ preventScroll: true });
}
/* Geheimzahl (Pipo 2.12.): Türchen mit «code» gehen erst auf, wenn man die Zahl von Herrn Wetter eintippt.
   Einmal richtig eingegeben, bleibt es auf diesem Gerät offen (st.k). */
const codeVon = x => { try{ return x.code ? atob(x.code) : ""; }catch(e){ return ""; } };
const gesperrtMitCode = d => !!codeVon(INHALT[d - 1]) && !st.k?.[d];
function zeigeCode(d){
  dlg = document.createElement("div"); dlg.className = "a-dlg"; dlg.dataset.tag = "c" + d; ov.append(dlg);
  dlg.innerHTML = `<div class="a-blatt-gross a-intro" style="--th:#c8452c" role="document">
    <button class="a-dzu" data-dzu aria-label="Zurück zum Kalender">${IC.zu}</button>
    <h3>Türchen ${d} ist verschlossen</h3>
    <p>Dieses Türchen hat ein Zahlenschloss. Die Geheimzahl bekommst du von <b>Herrn Wetter</b>.</p>
    <form class="a-eingabe a-codeform" autocomplete="off"><label><span class="a-vh">Geheimzahl</span>
      <input inputmode="numeric" placeholder="Geheimzahl" spellcheck="false"></label><button class="a-pruef">Öffnen</button></form>
    <p class="a-fehler" role="alert" hidden>Das ist nicht die richtige Zahl. Frag Herrn Wetter!</p>
    <button type="button" class="a-weiter" data-dzu>Zurück zum Kalender</button></div>`;
  dlg.querySelector("input").focus({ preventScroll: true });
}
function schliesseInhalt(){
  if (!dlg) return;
  const d = dlg.dataset.tag; dlg.remove(); dlg = null;
  if (d === "0"){ st.i = true; save(); }
  ov?.querySelector(`.a-tuer[data-tag="${d}"]`)?.focus({ preventScroll: true });
}
addEventListener("keydown", e => {
  if (!ov || e.key !== "Escape") return;
  e.preventDefault(); e.stopPropagation();
  const pop = (dlg || ov).querySelector(".a-pop"); if (pop){ pop.querySelector("[data-pop]")?.click(); return; }
  dlg ? schliesseInhalt() : schliesse();
}, true);
/* Zurück-Taste (Handy) schliesst zuerst das Blatt, dann den Kalender */
addEventListener("popstate", () => { if (!ov) return; dlg ? schliesseInhalt() : schliesse(); });
/* Um Mitternacht oder wenn die Seite wieder sichtbar wird: neues Türchen? */
/* Jede Minute prüfen, ob ein Türchen aufgegangen ist */
let zuletzt = JSON.stringify(heute());
setInterval(() => { const j = JSON.stringify(heute()); if (j !== zuletzt){ zuletzt = j; karte(); if (ov && !dlg) zeichne(); } }, 3e4);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible"){ auffrischen(); karte(); if (ov && !dlg) zeichne(); } });
/* Stand geändert in einem anderen Tab, oder Seite aus dem Zwischenspeicher des Browsers zurückgeholt */
addEventListener("storage", e => { if ((e.key === KEY || e.key === SICHER || e.key === null) && auffrischen()){ karte(); if (ov && !dlg) zeichne(); } });
addEventListener("pageshow", e => { if (e.persisted){ auffrischen(); karte(); if (ov && !dlg) zeichne(); } });
addEventListener("focus", () => { if (auffrischen()){ karte(); if (ov && !dlg) zeichne(); } });

karte();
window.Advent = { karte, neu: () => { schliesse(); karte(); } };
})();
