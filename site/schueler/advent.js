/* Wissens-Knobel-Kalender (Adventskalender) im Schülerbereich, 5. Klasse (Pipo 2.12.).
   - 24 Türchen, jeden Tag im Dezember geht eines auf (Datum des Geräts). Frühere Tage bleiben offen, spätere sind gesperrt.
   - Sichtbar vom 1. Dezember bis zum 6. Januar (danach verschwindet die Karte bis zum nächsten Dezember).
   - Inhalte stehen in advent-inhalt.js (window.ADVENT_INHALT).
   - Was geöffnet und welche Quizantwort gewählt wurde, bleibt auf dem Gerät: localStorage schueler.advent = {o:[Tage], a:{Tag:Index}}. */
"use strict";
(() => {
const INHALT = window.ADVENT_INHALT || [];
const box = document.getElementById("sadvent");
if (!box || INHALT.length < 24) return;
const KEY = "schueler.advent";
const load = () => { try{ const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" ? { o: Array.isArray(v.o) ? v.o : [], a: v.a && typeof v.a === "object" ? v.a : {} } : { o: [], a: {} }; }catch(e){ return { o: [], a: {} }; } };
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} };
let st = load();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Welcher Tag ist offen? 0 = noch keiner (vor Dezember), 1–24 = bis und mit diesem Türchen, 25 = alle (nach Weihnachten). */
function heute(){
  const d = window.ADVENT_DATUM ? new Date(window.ADVENT_DATUM) : new Date(), m = d.getMonth(), t = d.getDate();
  if (m === 11) return { sichtbar: true, offen: Math.min(t, 25), heute: t <= 24 ? t : 0 };
  if (m === 0 && t <= 6) return { sichtbar: true, offen: 25, heute: 0 };
  return { sichtbar: false, offen: 0, heute: 0 };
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
  raetsel: ["Rätsel",  "#7b5ea7", ic('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>')]
};
const thema = x => THEMEN[x.thema] || THEMEN.logik;
const IC = {
  stern: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  schloss: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  zu: ic('<path d="M18 6 6 18M6 6l12 12"/>'),
  ok: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  falsch: ic('<path d="M17 7 7 17M7 7l10 10"/>')
};
/* Feste, gemischte Reihenfolge wie bei einem echten Adventskalender */
const ORDNUNG = [7, 15, 2, 20, 11, 5, 18, 1, 23, 9, 13, 4, 22, 16, 10, 24, 3, 12, 19, 6, 14, 21, 8, 17];
const FARBEN = ["#c8452c", "#2f6d5a", "#c9a24a", "#3d5a95", "#9b3f5f", "#5f8a3a"];

/* Antwort-Stand pro Tag: Zahl = gewählte Antwort (Antippen), "ok" = richtig eingetippt, "los" = Lösung angeschaut */
const offen = n => st.o.includes(n);
const geloest = d => st.a[d] != null;
const richtig = d => { const x = INHALT[d - 1], a = st.a[d]; return a === "ok" || (x.antworten && a !== "los" && a != null && +a === x.richtig); };
const norm = t => String(t || "").toLowerCase().replace(/[’'\s]/g, "").replace(/,/g, ".").replace(/uhr$/, "").replace(/\.$/, "");
const pruefe = (x, t) => (x.loesung || []).some(l => norm(l) === norm(t));
const versuche = {}; /* falsche Versuche nur für diesen Besuch */

/* ---------- Karte im Schülerbereich ---------- */
function karte(){
  const h = heute();
  box.hidden = !h.sichtbar;
  if (!h.sichtbar){ box.innerHTML = ""; return; }
  const n = Math.min(h.offen, 24);
  const txt = h.heute ? (offen(h.heute) ? `Türchen ${h.heute} hast du schon geöffnet. Morgen wartet das nächste!` : `Türchen ${h.heute} wartet auf dich!`)
    : "Alle 24 Türchen sind offen. Schau dir an, was du verpasst hast!";
  const neu = h.heute && !offen(h.heute);
  box.innerHTML = `<button class="a-karte" data-advent aria-label="Wissens-Knobel-Kalender öffnen">
    <span class="a-k-tuer" aria-hidden="true"><b>${h.heute || 24}</b>${neu ? "<i></i>" : ""}</span>
    <span class="a-k-text"><b>Wissens-Knobel-Kalender</b><span>${txt}</span>
      <small>${st.o.filter(d => d <= n).length} von 24 Türchen entdeckt</small></span>
    <span class="a-k-go">${neu ? "Öffnen" : "Ansehen"}</span></button>`;
}
box.addEventListener("click", e => { if (e.target.closest("[data-advent]")) oeffneKalender(); });

/* ---------- Kalender (Vollbild) ---------- */
let ov = null, dlg = null;
function oeffneKalender(){
  if (ov) return;
  ov = document.createElement("div");
  ov.className = "a-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Wissens-Knobel-Kalender");
  document.body.append(ov); document.body.classList.add("a-open");
  zeichne();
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
  const n = Math.min(heute().offen, 24), tage = Array.from({ length: n }, (_, i) => i + 1);
  const gel = tage.filter(geloest), rich = gel.filter(richtig);
  return `${st.o.filter(d => d <= n).length} von 24 Türchen entdeckt${gel.length ? ` · ${rich.length} von ${gel.length} richtig gelöst` : ""}`;
}
function zeichne(){
  const h = heute();
  ov.innerHTML = `<div class="a-kopf"><div><h2>Wissens-Knobel-Kalender</h2><p class="a-stand">${stand()}</p></div>
      <button class="a-zu" data-zu aria-label="Schliessen">${IC.zu}</button></div>
    <div class="a-gitter">${ORDNUNG.map((d, i) => tuer(d, i, h)).join("")}</div>
    <p class="a-fuss">Jeden Tag im Dezember geht ein neues Türchen auf. Abwechselnd wartet eine Wissensfrage oder eine Knobelaufgabe auf dich.</p>
    <div class="a-meldung" role="status" aria-live="polite"></div>`;
}
function tuer(d, i, h){
  const x = INHALT[d - 1], t = thema(x), frei = d <= h.offen, auf = frei && offen(d), heu = d === h.heute;
  const gel = geloest(d), ok = gel && richtig(d);
  const lab = frei ? `Türchen ${d}${auf ? `, offen: ${x.titel}` : heu ? ", heute" : ""}` : `Türchen ${d}, noch gesperrt`;
  return `<button class="a-tuer${frei ? "" : " gesperrt"}${auf ? " auf" : ""}${heu ? " heute" : ""}" data-tag="${d}" style="--fa:${FARBEN[i % FARBEN.length]};--th:${t[1]}" aria-label="${esc(lab)}">
    <span class="a-innen">${t[2]}<small>${esc(x.titel)}</small>${gel ? `<em class="${ok ? "ok" : "nein"}">${ok ? IC.ok : IC.falsch}</em>` : ""}</span>
    <span class="a-blatt"><b>${d}</b>${frei ? "" : IC.schloss}${heu && !auf ? `<i>Heute!</i>` : ""}</span></button>`;
}
function meldung(t){
  const m = ov?.querySelector(".a-meldung"); if (!m) return;
  m.textContent = t; m.classList.add("an"); clearTimeout(meldung.z); meldung.z = setTimeout(() => m.classList.remove("an"), 2400);
}
function klick(e){
  if (e.target.closest("[data-zu]")){ schliesse(); return; }
  if (dlg){
    if (e.target.closest("[data-dzu]") || e.target === dlg){ schliesseInhalt(); return; }
    const d = +dlg.dataset.tag;
    if (e.target.closest("[data-tipp]")){ dlg.querySelector(".a-tipp").hidden = false; e.target.closest("[data-tipp]").remove(); return; }
    if (e.target.closest("[data-los]")){ st.a[d] = "los"; save(); zeigeInhalt(d, true); return; }
    const a = e.target.closest("[data-antw]");
    if (a && !geloest(d)){ st.a[d] = +a.dataset.antw; save(); zeigeInhalt(d, true); }
    return;
  }
  const b = e.target.closest(".a-tuer"); if (!b) return;
  const d = +b.dataset.tag, h = heute();
  if (d > h.offen){
    const n = d - Math.max(h.heute, 0);
    b.classList.remove("wackel"); void b.offsetWidth; b.classList.add("wackel");
    meldung(h.offen === 0 ? "Der Kalender startet am 1. Dezember." : n === 1 ? "Dieses Türchen geht morgen auf!" : `Noch ${n} Tage Geduld!`);
    return;
  }
  if (offen(d)){ zeigeInhalt(d); return; }
  st.o.push(d); save();
  b.classList.add("auf"); b.setAttribute("aria-label", `Türchen ${d}, offen: ${INHALT[d - 1].titel}`);
  b.querySelector(".a-blatt i")?.remove();
  ov.querySelector(".a-stand").textContent = stand();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => ov && zeigeInhalt(d), still ? 0 : 650);
}
function senden(e){
  e.preventDefault(); if (!dlg) return;
  const d = +dlg.dataset.tag, x = INHALT[d - 1], inp = dlg.querySelector(".a-eingabe input"), t = inp.value.trim();
  if (!t){ inp.focus(); return; }
  if (pruefe(x, t)){ st.a[d] = "ok"; save(); zeigeInhalt(d, true); return; }
  versuche[d] = (versuche[d] || 0) + 1;
  const f = dlg.querySelector(".a-fehler");
  f.textContent = versuche[d] === 1 ? "Leider nicht. Versuch es nochmals!" : "Noch nicht richtig. Hol dir einen Tipp oder schau dir die Lösung an.";
  f.hidden = false; inp.select();
  if (versuche[d] >= 2) dlg.querySelector("[data-los]")?.removeAttribute("hidden");
  inp.classList.remove("wackel"); void inp.offsetWidth; inp.classList.add("wackel");
}
function zeigeInhalt(d, nachAntwort){
  const x = INHALT[d - 1], t = thema(x), gel = geloest(d), ok = richtig(d), a = st.a[d];
  if (!dlg){ dlg = document.createElement("div"); dlg.className = "a-dlg"; ov.append(dlg); }
  dlg.dataset.tag = d;
  let teil = "";
  if (x.antworten){
    teil = `<div class="a-antw">${x.antworten.map((s, i) => {
      const k = !gel ? "" : i === x.richtig ? "richtig" : i === +a ? "falsch" : "aus";
      return `<button type="button" data-antw="${i}" class="${k}"${gel ? ` aria-disabled="true"` : ""}><span>${"ABCD"[i]}</span>${esc(s)}${k === "richtig" ? IC.ok : k === "falsch" ? IC.falsch : ""}</button>`; }).join("")}</div>`;
  } else if (!gel){
    teil = `<form class="a-eingabe" autocomplete="off"><label><span class="a-vh">Deine Antwort</span>
        <input inputmode="${/^\d/.test(x.loesung[0]) ? "decimal" : "text"}" placeholder="Deine Antwort" spellcheck="false" autocapitalize="off"></label>
        ${x.einheit ? `<span class="a-einheit">${esc(x.einheit)}</span>` : ""}<button class="a-pruef">Prüfen</button></form>
      <p class="a-fehler" role="alert" hidden></p>`;
  } else {
    teil = `<p class="a-loes">Lösung: <b>${esc(x.loesung[0])}${x.einheit ? (x.einheit[0] === "." ? "" : " ") + esc(x.einheit) : ""}</b></p>`;
  }
  const knopf = !gel ? `${x.tipp ? `<button type="button" class="a-klein" data-tipp>Tipp anzeigen</button>` : ""}${x.loesung ? `<button type="button" class="a-klein" data-los hidden>Lösung anzeigen</button>` : ""}` : "";
  dlg.innerHTML = `<div class="a-blatt-gross" style="--th:${t[1]}" role="document">
    <button class="a-dzu" data-dzu aria-label="Zurück zum Kalender">${IC.zu}</button>
    <div class="a-tag"><span class="a-nr">${d}</span><span class="a-thema">${t[2]}${t[0]}</span><span class="a-art">${x.art === "knobel" ? "Knobelaufgabe" : "Wissensfrage"}</span></div>
    <h3>${esc(x.titel)}</h3><p class="a-frage">${esc(x.frage)}</p>${teil}
    ${x.tipp && !gel ? `<p class="a-tipp" hidden><b>Tipp:</b> ${esc(x.tipp)}</p>` : ""}
    ${knopf ? `<div class="a-knoepfe">${knopf}</div>` : ""}
    ${gel ? `<div class="a-erkl ${ok ? "ok" : "nein"}"><b>${ok ? "Richtig, super!" : a === "los" ? "So geht's:" : "Knapp daneben!"}</b><p>${esc(x.text)}</p></div>` : ""}
    <button type="button" class="a-weiter" data-dzu>Zurück zum Kalender</button></div>`;
  if (nachAntwort){
    const g = ov.querySelector(`.a-tuer[data-tag="${d}"]`); if (g){ const i = [...ov.querySelectorAll(".a-tuer")].indexOf(g); g.outerHTML = tuer(d, i, heute()); }
    ov.querySelector(".a-stand").textContent = stand();
    dlg.querySelector(".a-erkl")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  (gel ? dlg.querySelector(".a-weiter") : dlg.querySelector(".a-eingabe input, [data-antw]"))?.focus({ preventScroll: true });
}
function schliesseInhalt(){
  if (!dlg) return;
  const d = dlg.dataset.tag; dlg.remove(); dlg = null;
  ov?.querySelector(`.a-tuer[data-tag="${d}"]`)?.focus({ preventScroll: true });
}
addEventListener("keydown", e => {
  if (!ov || e.key !== "Escape") return;
  e.preventDefault(); e.stopPropagation(); dlg ? schliesseInhalt() : schliesse();
}, true);
/* Zurück-Taste (Handy) schliesst zuerst das Blatt, dann den Kalender */
addEventListener("popstate", () => { if (!ov) return; dlg ? schliesseInhalt() : schliesse(); });
/* Um Mitternacht oder wenn die Seite wieder sichtbar wird: neues Türchen? */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible"){ karte(); if (ov && !dlg) zeichne(); } });

karte();
window.Advent = { karte, neu: () => { schliesse(); karte(); } };
})();
