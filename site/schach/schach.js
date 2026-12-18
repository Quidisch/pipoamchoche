/* Schach von pipoamchoche.ch (Pipo 17.12.2026: «ein Schach, wo man online gegeneinander spielen kann»).
   Läuft als eigene Seite /schach/ und im Schülerbereich (als Fenster über der Seite, ohne Links nach draussen).
   Aufbau wie gewünscht: Brett links (oben Gegner, unten du), rechts das Menü bzw. die Zugliste.
   - Online spielen (offene Partien), gegen Freunde (Code/Link), gegen den Bot (4 Levels, bot.js), zu zweit an einem Gerät
   - Rangliste mit Wertungszahl (Firestore schachRang / schachRangK), Profil mit Spielverlauf
   - Laden: Bretter und Figuren kaufen mit Sternen (sterne.js, skins.js)
   Regeln prüft chess.js (vendor/), die Online-Partie liegt in Firestore (netz.js).

   starten(root, { kinder }) baut alles in root auf. */

import { Chess } from "./vendor/chess.js";
import { figur, NAME, BUCHSTABE } from "./figuren.js";
import * as netz from "./netz.js?v=3";
import * as skins from "./skins.js?v=2";
import * as sterne from "./sterne.js?v=11";
import { LEVEL } from "./bot.js?v=2";
import { engineZug, vorladen, neuePartie as engineNeu } from "./engine.js?v=1";
import { direkt } from "./rtc.js?v=1";

/* Gespeichert wird unter «tafel.schach.…»: So nimmt das Website-Konto Profil, Sterne und Skins auf alle Geräte mit. */
const K = k => k.startsWith("schach.") ? "tafel." + k : k;
const LS = {
  get(k, d){ try{ const v = localStorage.getItem(K(k)); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(K(k), JSON.stringify(v)); }catch(e){} },
  weg(k){ try{ localStorage.removeItem(K(k)); }catch(e){} }
};
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sauber = n => String(n || "").replace(/[<>"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);

const ZEITEN = [
  { id: "3", zt: 3, zi: 2, text: "3 + 2", lang: "3 Minuten + 2 Sekunden pro Zug" },
  { id: "5", zt: 5, zi: 0, text: "5 Min", lang: "5 Minuten" },
  { id: "10", zt: 10, zi: 0, text: "10 Min", lang: "10 Minuten" },
  { id: "15", zt: 15, zi: 10, text: "15 + 10", lang: "15 Minuten + 10 Sekunden pro Zug" },
  { id: "0", zt: 0, zi: 0, text: "Ohne Uhr", lang: "ohne Uhr" }
];
const zeitText = (zt, zi) => { const z = ZEITEN.find(x => x.zt * 60000 === zt && x.zi * 1000 === zi); return z ? z.text : (zt ? `${Math.round(zt / 60000)} Min` : "Ohne Uhr"); };
const ENDE = {
  matt: "Schachmatt", patt: "Patt", stellung: "Dreimal die gleiche Stellung", "50": "50 Züge ohne Schlagen und ohne Bauernzug",
  material: "Zu wenig Figuren für ein Matt", remis: "Remis vereinbart", aufgabe: "Aufgegeben", zeit: "Zeit abgelaufen", abbruch: "Partie abgebrochen"
};
const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const BOT_STERNE = [1, 2, 4, 10];
/* Pipo 18.12.2026: «spielen gegen den Bot soll immer 1 Stern kosten» (jede neue Partie, auch «Nochmals»; «Weiter» nicht) */
const BOT_PREIS = 1;
const BOT_FIG = ["p", "n", "r", "q"];
const BOT_TEXT = ["Zieht oft einfach irgendwas. Perfekt zum Anfangen.", "Schlägt gerne Figuren, übersieht aber manches.", "Spielt mit der Schach-Engine Stockfish, macht aber absichtlich Fehler.", "Stockfish mit voller Kraft. Stärker als jeder Grossmeister!"];
const P = (d, s = "") => `<svg viewBox="0 0 24 24" ${s}>${d}</svg>`;
const ICON = {
  blitz: P('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  bot: P('<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4"/><circle cx="9" cy="13" r="1.4"/><circle cx="15" cy="13" r="1.4"/><path d="M2 12v3M22 12v3"/>'),
  freunde: P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 3-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c3 0 5.5 2 5.5 5"/>'),
  geraet: P('<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M10 18h4"/>'),
  verlauf: P('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>'),
  rang: P('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'),
  laden: P('<path d="M3 9h18l-1.5 11a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>'),
  profil: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),
  stern: P('<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>', 'class="voll"'),
  drehen: P('<path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12A9 9 0 0 1 18.5 5.8"/><path d="M19 2v4h-4"/><path d="M5 22v-4h4"/>'),
  fahne: P('<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>'),
  remis: P('<path d="M4 20 20 4"/><text x="3" y="11" font-size="9" stroke="none" fill="currentColor" font-weight="700">1</text><text x="14" y="21" font-size="9" stroke="none" fill="currentColor" font-weight="700">2</text>'),
  zurueck: P('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
  ton: P('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'),
  still: P('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>'),
  kopie: P('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
  teilen: P('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>'),
  links: P('<path d="m15 18-6-6 6-6"/>'),
  anfang: P('<path d="M6 5v14"/><path d="m18 18-6-6 6-6"/>'),
  vor: P('<path d="m9 18 6-6-6-6"/>'),
  ende: P('<path d="M18 5v14"/><path d="m6 18 6-6-6-6"/>'),
  play: P('<path d="M7 4v16l13-8z"/>', 'class="voll"'),
  pause: P('<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>', 'class="voll"'),
  neu: P('<path d="M12 5v14M5 12h14"/>'),
  chat: P('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>')
};
const ic = n => `<span class="sch-ic" aria-hidden="true">${ICON[n]}</span>`;

/* ---------- kleines Geräusch beim Ziehen (ohne Dateien) ---------- */
let audio = null;
function klick(schlag){
  if (!LS.get("schach.ton", true)) return;
  try{
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(schlag ? 300 : 520, t); o.frequency.exponentialRampToValueAtTime(schlag ? 120 : 260, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(schlag ? 0.35 : 0.22, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.14);
  }catch(e){}
}

/* ---------- Bot im Hintergrund ---------- */
let worker = null, workerKaputt = false;
async function botRechnen(fen, level){
  const L = LEVEL[level - 1];
  if (L && L.sf){ const t0 = Date.now(); const z = await engineZug(fen, L.sf); if (z){ const rest = 500 - (Date.now() - t0); if (rest > 0) await new Promise(r => setTimeout(r, rest)); return z; } }
  return eigenerBot(fen, level);
}
function eigenerBot(fen, level){
  return new Promise(res => {
    const ohneWorker = () => import("./bot.js?v=2").then(m => setTimeout(() => res(m.besterZug(fen, level)), 30)).catch(() => res(null));
    if (workerKaputt || typeof Worker === "undefined") return ohneWorker();
    try{
      worker ||= new Worker(new URL("./bot-worker.js?v=2", import.meta.url), { type: "module" });
      const id = Math.random();
      const fertig = e => { if (e.data && e.data.id === id){ aufraeumen(); res(e.data.zug); } };
      const fehler = () => { aufraeumen(); workerKaputt = true; worker = null; ohneWorker(); };
      const aufraeumen = () => { worker && worker.removeEventListener("message", fertig); worker && worker.removeEventListener("error", fehler); };
      worker.addEventListener("message", fertig); worker.addEventListener("error", fehler);
      worker.postMessage({ id, fen, level });
    }catch(e){ workerKaputt = true; ohneWorker(); }
  });
}

const uhrText = ms => {
  if (ms == null) return "";
  if (ms <= 0) return "0:00";
  const s = ms / 1000;
  if (s < 20) return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}.${Math.floor((ms % 1000) / 100)}`;
  const g = Math.ceil(s);
  return `${Math.floor(g / 60)}:${String(g % 60).padStart(2, "0")}`;
};
const deutsch = san => san.replace(/[KQRBN]/g, c => BUCHSTABE[c]);
const uciZug = m => m.from + m.to + (m.promotion || "");
const ausZuegen = z => { const c = new Chess(); for (const u of z){ try{ c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); }catch(e){ break; } } return c; };

export function starten(root, opt = {}){
  const kinder = !!opt.kinder;
  const ORT = kinder ? "k" : "a";
  const PARTIEN = kinder ? "schach.kinder.partien" : "schach.partien";
  const VERLAUF = kinder ? "schach.kinder.verlauf" : "schach.verlauf";
  let uid = "";
  let ansicht = "";
  let aus = [];
  let tick = 0;
  let sp = null;

  root.classList.add("sch");
  if (kinder) root.classList.add("sch-kinder");
  root.innerHTML = `<div class="sch-app">
      <section class="sch-brettseite" aria-label="Schachbrett">
        <div class="sch-spieler" data-pos="oben"></div>
        <div class="sch-brett-rahmen"><div class="sch-brett" role="grid" aria-label="Schachbrett"></div><div class="sch-brett-info" hidden></div></div>
        <div class="sch-spieler" data-pos="unten"></div>
      </section>
      <aside class="sch-panel"></aside>
    </div>`;
  const brett = root.querySelector(".sch-brett"), panel = root.querySelector(".sch-panel"), info = root.querySelector(".sch-brett-info");
  brett.innerHTML = Array.from({ length: 64 }, () => `<div class="sch-f" role="gridcell"></div>`).join("");
  const $ = s => root.querySelector(s);
  info.addEventListener("click", e => knopf(e));

  const name = () => LS.get("schach.name", "");
  const meine = () => LS.get(PARTIEN, []).filter(netz.codeOk);
  const merken = code => LS.set(PARTIEN, [code, ...meine().filter(c => c !== code)].slice(0, 12));
  const vergessen = code => LS.set(PARTIEN, meine().filter(c => c !== code));
  const verlauf = () => (LS.get(VERLAUF, []) || []).filter(v => v && Array.isArray(v.z));
  const setzeHash = code => { if (!kinder){ const h = code ? "#" + code : ""; if (location.hash !== h) history.replaceState(null, "", location.pathname + location.search + h); } };
  const hinweis = (text, art = "") => {
    let h = root.querySelector(".sch-toast"); if (!h){ h = document.createElement("div"); h.className = "sch-toast"; h.setAttribute("role", "status"); root.appendChild(h); }
    h.textContent = text; h.dataset.art = art; h.classList.add("an"); clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove("an"), 3400);
  };
  const fehlerText = e => {
    const c = String(e && (e.code || e.message) || "");
    if (/besetzt/.test(c)) return "Diese Partie hat schon zwei Spieler.";
    if (/fehlt/.test(c)) return "Diese Partie gibt es nicht. Stimmt der Code?";
    if (/admin-restricted|operation-not-allowed|configuration-not-found/.test(c)) return "Online-Schach ist noch nicht eingeschaltet.";
    if (/network|unavailable|failed to fetch|offline/i.test(c)) return "Keine Verbindung zum Internet.";
    return "Das ging nicht. Versuch es nochmals.";
  };
  const aufraeumen = () => { aus.forEach(f => { try{ f(); }catch(e){} }); aus = []; clearInterval(tick); tick = 0; };
  if (!kinder) netz.kontoErlauben(true);
  netz.verbinden().then(v => { uid = v.uid; if (v.name && !name()) LS.set("schach.name", sauber(v.name)); if (sp) malen(); }).catch(() => {});

  /* Skin auf das Brett anwenden */
  function skinAnwenden(){
    const b = skins.brett();
    root.style.setProperty("--sch-hell", b.hell); root.style.setProperty("--sch-dunkel", b.dunkel);
    root.style.setProperty("--sch-brett", b.brett || "none");
    root.style.setProperty("--sch-ko-h", (b.ko || [])[0] || b.dunkel); root.style.setProperty("--sch-ko-d", (b.ko || [])[1] || b.hell);
    root.style.setProperty("--sch-mark", skins.farbe().farbe);
    root.dataset.figuren = skins.figuren().id;
  }
  const meinBild = f => { const b = skins.bild(); return b.svg ? `<span class="sch-tierbild">${b.svg}</span>` : fig(f, "p"); };
  skinAnwenden();
  const fig = (f, a) => figur(f, a, skins.figuren().id);

  /* ======================= Panel-Menü ======================= */
  const sternPill = () => `<span class="sch-sterne" title="Deine Sterne">${ic("stern")}<b>${sterne.guthaben()}</b></span>`;
  const kopf = (titel, zurueck = true) => `<div class="sch-pkopf">${zurueck ? `<button type="button" class="sch-zur" data-nav="menu" aria-label="Zurück">${ic("links")}</button>` : ""}<h2>${titel}</h2>${sternPill()}</div>`;
  const zeitWahl = () => { const z = LS.get("schach.zeit", "10"); return `<div class="sch-wahl" role="radiogroup" aria-label="Bedenkzeit" data-wahl="schach.zeit">${ZEITEN.map(x => `<button type="button" role="radio" aria-checked="${x.id === z}" data-v="${x.id}" title="${x.lang}">${x.text}</button>`).join("")}</div>`; };
  const farbWahl = () => { const f = LS.get("schach.farbe", "z"); return `<div class="sch-wahl sch-farben" role="radiogroup" aria-label="Deine Farbe" data-wahl="schach.farbe">
      <button type="button" role="radio" aria-checked="${f === "w"}" data-v="w">${fig("w", "k")}Weiss</button>
      <button type="button" role="radio" aria-checked="${f === "z"}" data-v="z"><span class="sch-zufall">${fig("w", "k")}${fig("b", "k")}</span>Zufall</button>
      <button type="button" role="radio" aria-checked="${f === "b"}" data-v="b">${fig("b", "k")}Schwarz</button></div>`; };
  const nameFeld = () => `<label class="sch-name"><span>Dein Spitzname</span><input data-name maxlength="20" autocomplete="nickname" spellcheck="false" placeholder="${kinder ? "z. B. Schachfuchs" : "z. B. Pipo"}" value="${E(name())}"></label>`;
  panel.addEventListener("click", e => {
    const w = e.target.closest("[data-wahl] button[data-v]");
    if (w){ const g = w.closest("[data-wahl]"); g.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === w)); LS.set(g.dataset.wahl, w.dataset.v); return; }
    const n = e.target.closest("[data-nav]"); if (n){ zeige(n.dataset.nav); return; }
  });
  panel.addEventListener("input", e => { if (e.target.matches("[data-name]")) LS.set("schach.name", sauber(e.target.value)); });
  const brauchtName = () => {
    const i = panel.querySelector("[data-name]"); const n = sauber(i ? i.value : name());
    if (!n){ hinweis("Schreib zuerst deinen Spitznamen.", "f"); i && i.focus(); return ""; }
    LS.set("schach.name", n); return n;
  };

  function leeresBrett(){
    info.hidden = true;
    const c = new Chess();
    brettMalen({ chess: c, unten: "w" });
    $('.sch-spieler[data-pos="oben"]').innerHTML = `<span class="sch-avatar leer">${ic("profil")}</span><span class="sch-sp-name"><b>Gegner</b></span>`;
    $('.sch-spieler[data-pos="unten"]').innerHTML = `<span class="sch-avatar">${meinBild("w")}</span><span class="sch-sp-name"><b>${E(name() || "Du")}</b></span>`;
    $('.sch-spieler[data-pos="oben"]').className = $('.sch-spieler[data-pos="unten"]').className = "sch-spieler";
  }

  function zeige(was, arg){
    if (was === "menu" && sp && sp.online && sp.d && sp.d.s === "wartet" && (sp.d.w === uid || sp.d.b === uid)){ /* wartende Partie bleibt bestehen */ }
    aufraeumen(); ansicht = was; setzeHash(""); sp = null;
    leeresBrett();
    ({ menu: zeigeMenu, online: zeigeOnline, freunde: zeigeFreunde, bot: zeigeBot, verlauf: zeigeVerlauf, rang: zeigeRang, laden: zeigeLaden, profil: zeigeProfil }[was] || zeigeMenu)(arg);
    panel.scrollTop = 0;
  }

  function zeigeMenu(){
    const eintrag = (nav, icon, t, s) => `<button type="button" class="sch-menue" data-nav="${nav}"><span class="sch-menue-ic">${ic(icon)}</span><span><b>${t}</b><small>${s}</small></span></button>`;
    panel.innerHTML = `<div class="sch-pkopf sch-pkopf-gross"><span class="sch-logo">${fig("w", "n")}</span><h2>Spiele Schach</h2>${sternPill()}</div>
      <div class="sch-menues">
        ${eintrag("online", "blitz", "Online spielen", kinder ? "Spiel gegen ein anderes Kind, das gerade wartet" : "Spiel gegen jemanden, der gerade eine Partie sucht")}
        ${eintrag("bot", "bot", "Gegen den Bot", "Vier Levels: vom Anfänger bis zum Meister")}
        ${eintrag("freunde", "freunde", "Gegen Freunde", kinder ? "Partie erstellen und den Code weitersagen" : "Lade jemanden mit Link oder Code ein")}
        <button type="button" class="sch-menue" data-lokal><span class="sch-menue-ic">${ic("geraet")}</span><span><b>Zu zweit an einem Gerät</b><small>Ohne Internet, ihr zieht abwechselnd</small></span></button>
      </div>
      <div class="sch-laufend" hidden></div>
      <div class="sch-fuss">
        <button type="button" data-nav="verlauf">${ic("verlauf")}Spielverlauf</button>
        <button type="button" data-nav="rang">${ic("rang")}Rangliste</button>
        <button type="button" data-nav="laden">${ic("laden")}Laden</button>
        <button type="button" data-nav="profil">${ic("profil")}Profil</button>
        ${window.Mitnehmen ? `<button type="button" data-mitnehmen>${Mitnehmen.icon}Mitnehmen</button>` : ""}
      </div>
      <details class="sch-regeln"><summary>Wie ziehen die Figuren?</summary>
        <ul>${[["k", "zieht ein Feld in jede Richtung. Er darf nie im Schach stehen."], ["q", "zieht beliebig weit gerade und schräg."], ["r", "zieht beliebig weit gerade."], ["b", "zieht beliebig weit schräg."], ["n", "springt in L-Form (2 Felder gerade, 1 zur Seite) und darf über Figuren springen."], ["p", "zieht ein Feld vorwärts (vom Start aus auch zwei) und schlägt schräg vorwärts. Am anderen Ende wird er zu einer neuen Figur."]]
          .map(([a, t]) => `<li>${fig("w", a)}<span><b>${NAME[a]}</b> ${t}</span></li>`).join("")}</ul>
        <p>Schachmatt: Der König steht im Schach und kann nicht mehr entkommen. Wer das schafft, gewinnt. Patt (nicht im Schach, aber kein Zug möglich) ist unentschieden.</p>
      </details>`;
    panel.querySelector("[data-lokal]").addEventListener("click", () => lokalePartie("lokal"));
    /* Pipo 18.12.: Spielstand mit Code auf ein anderes Gerät mitnehmen (../schueler/mitnehmen.js, nur im Schülerbereich) */
    panel.querySelector("[data-mitnehmen]")?.addEventListener("click", () => Mitnehmen.oeffnen(() => { if (ansicht === "menu") zeigeMenu(); }));
    /* laufende Partien: online (gespeichert), gegen den Bot, zu zweit */
    const box = panel.querySelector(".sch-laufend"), zeilen = [];
    const bot = LS.get("schach.bot", null), lok = LS.get("schach.lokal", null);
    if (bot && bot.s === "laeuft" && bot.z?.length) zeilen.push(`<li>${fig(bot.ich, "k")}<span class="sch-li-t"><b>Gegen den Bot</b><small>Level ${bot.lvl} · ${bot.z.length} Züge</small></span><button type="button" data-weiter="bot">Weiter</button></li>`);
    if (lok && lok.s === "laeuft" && lok.z?.length) zeilen.push(`<li>${fig("w", "k")}<span class="sch-li-t"><b>Zu zweit</b><small>${lok.z.length} Züge</small></span><button type="button" data-weiter="lokal">Weiter</button></li>`);
    const zeichne = online => {
      const alle = [...online, ...zeilen]; if (!alle.length || ansicht !== "menu") return;
      box.hidden = false; box.innerHTML = `<h3>Laufende Partien</h3><ul class="sch-liste">${alle.join("")}</ul>`;
    };
    zeichne([]);
    box.addEventListener("click", e => {
      const w = e.target.closest("[data-weiter]"); if (w){ lokalePartie(w.dataset.weiter, true); return; }
      const a = e.target.closest("[data-auf]"); if (a) oeffnePartie(a.dataset.auf);
    });
    const codes = meine().slice(0, 8);
    if (codes.length) Promise.all(codes.map(c => netz.holen(c).catch(() => undefined))).then(arr => {
      if (ansicht !== "menu") return;
      const online = arr.map((d, i) => { if (d === null) vergessen(codes[i]); return d; }).filter(d => d && d.s !== "ende").map(d => {
        const ich = d.w === uid ? "w" : "b", geg = ich === "w" ? d.bn : d.wn;
        return `<li>${fig(ich, "k")}<span class="sch-li-t"><b>${d.s === "wartet" ? "Wartet auf Gegner" : "gegen " + E(geg)}</b><small>${zeitText(d.zt, d.zi)} · Code ${d.code}</small></span><button type="button" data-auf="${d.code}">${d.s === "wartet" ? "Öffnen" : "Weiter"}</button></li>`;
      });
      zeichne(online);
    });
  }

  async function erstelle(offen, knopf){
    const n = brauchtName(); if (!n) return;
    const alt = knopf.innerHTML; knopf.disabled = true; knopf.textContent = "Einen Moment …";
    const zw = ZEITEN.find(x => x.id === LS.get("schach.zeit", "10")) || ZEITEN[2];
    let farbe = LS.get("schach.farbe", "z"); if (farbe === "z" || offen) farbe = Math.random() < 0.5 ? "w" : "b";
    try{
      const code = await netz.erstellen({ name: n, farbe, zt: zw.zt * 60000, zi: zw.zi * 1000, offen, ort: ORT });
      merken(code); oeffnePartie(code);
    }catch(x){ console.warn(x); hinweis(fehlerText(x), "f"); knopf.disabled = false; knopf.innerHTML = alt; }
  }
  async function mitspielen(code){
    const n = brauchtName(); if (!n) return;
    try{ const d = await netz.holen(code); if (!d || (kinder && d.o !== ORT)) throw new Error("fehlt");
      if (d.s === "wartet" && d.w !== uid && d.b !== uid) await netz.beitreten(code, n);
      merken(code); oeffnePartie(code);
    }catch(x){ console.warn(x); hinweis(fehlerText(x), "f"); }
  }

  function zeigeOnline(){
    panel.innerHTML = `${kopf("Online spielen")}
      ${nameFeld()}
      <h3>Diese Spieler warten gerade</h3>
      <ul class="sch-liste" id="schOffene"><li class="sch-leer">Wird geladen …</li></ul>
      <h3>Selbst eine Partie anbieten</h3>
      ${zeitWahl()}
      <button type="button" class="sch-gross" id="schAnbieten">${ic("blitz")}Partie anbieten</button>
      <p class="sch-klein">Deine Partie steht dann in der Liste, bis jemand mitspielt. Die Farbe wird ausgelost.</p>`;
    const liste = panel.querySelector("#schOffene");
    aus.push(netz.offenePartien(arr => {
      const da = arr.filter(d => d.s === "wartet" && d.o === ORT && d.lw > netz.jetzt() - 6 * 60000);
      liste.innerHTML = da.length ? da.map(d => {
        const meins = d.w === uid || d.b === uid, farbe = d.w ? "b" : "w";
        return `<li>${fig(farbe, "k")}<span class="sch-li-t"><b>${E(d.wn || d.bn)}</b><small>${zeitText(d.zt, d.zi)} · du spielst ${farbe === "w" ? "Weiss" : "Schwarz"}</small></span>
          ${meins ? `<button type="button" data-auf="${d.code}" class="sch-b2">Deine</button>` : `<button type="button" data-mit="${d.code}">Mitspielen</button>`}</li>`;
      }).join("") : `<li class="sch-leer">Gerade wartet niemand. Biete selbst eine Partie an!</li>`;
    }, e => { console.warn(e); liste.innerHTML = `<li class="sch-leer">${E(fehlerText(e))}</li>`; }));
    liste.addEventListener("click", e => {
      const m = e.target.closest("[data-mit]"); if (m){ mitspielen(m.dataset.mit); return; }
      const a = e.target.closest("[data-auf]"); if (a) oeffnePartie(a.dataset.auf);
    });
    panel.querySelector("#schAnbieten").addEventListener("click", e => erstelle(true, e.currentTarget));
  }

  function zeigeFreunde(){
    panel.innerHTML = `${kopf("Gegen Freunde")}
      ${nameFeld()}
      <h3>Neue Partie</h3>
      ${zeitWahl()}
      ${farbWahl()}
      <button type="button" class="sch-gross" id="schEinladen">${ic("freunde")}Partie erstellen</button>
      <p class="sch-klein">${kinder ? "Du bekommst einen Code. Sag ihn deinem Gegner." : "Du bekommst einen Link und einen Code zum Weitergeben."}</p>
      <h3>Mit Code mitspielen</h3>
      <form class="sch-code" id="schCodeForm" autocomplete="off">
        <input id="schCode" maxlength="6" autocapitalize="characters" spellcheck="false" placeholder="z. B. K7M2QX" aria-label="Code der Partie">
        <button type="submit">Los</button></form>`;
    panel.querySelector("#schEinladen").addEventListener("click", e => erstelle(false, e.currentTarget));
    panel.querySelector("#schCodeForm").addEventListener("submit", e => {
      e.preventDefault();
      const c = panel.querySelector("#schCode").value.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/I/g, "1");
      if (!netz.codeOk(c)){ hinweis("Der Code hat 6 Zeichen, zum Beispiel K7M2QX.", "f"); return; }
      mitspielen(c);
    });
  }

  function zeigeBot(){
    const gewaehlt = LS.get("schach.botLevel", 1);
    panel.innerHTML = `${kopf("Gegen den Bot")}
      <div class="sch-bots" role="radiogroup" aria-label="Level">${LEVEL.map((L, i) => `<button type="button" role="radio" aria-checked="${L.n === gewaehlt}" data-lvl="${L.n}">
        <span class="sch-bot-fig">${fig("b", BOT_FIG[i])}</span><span class="sch-bot-t"><b>Level ${L.n}: ${L.name} <em class="sch-elo">ca. ${L.elo}</em></b><small>${BOT_TEXT[i]}</small></span>
        <span class="sch-bot-st">${ic("stern")}${BOT_STERNE[i]}</span></button>`).join("")}</div>
      ${farbWahl()}
      <button type="button" class="sch-gross" id="schBotLos">${ic("bot")}Spielen <span class="sch-preis">kostet ${ic("stern")}${BOT_PREIS}</span></button>
      <p class="sch-klein">Eine Partie gegen den Bot kostet ${BOT_PREIS} Stern. Wenn du den Bot besiegst, bekommst du Sterne für den Laden. Mit «Zug zurück» gibt es keine Sterne.</p>`;
    panel.querySelector(".sch-bots").addEventListener("click", e => {
      const b = e.target.closest("[data-lvl]"); if (!b) return;
      panel.querySelectorAll("[data-lvl]").forEach(x => x.setAttribute("aria-checked", x === b)); LS.set("schach.botLevel", +b.dataset.lvl);
    });
    panel.querySelector("#schBotLos").addEventListener("click", () => lokalePartie("bot"));
  }

  function zeigeVerlauf(){
    const v = verlauf();
    const erg = x => x.g === "=" ? ["½–½", "remis"] : x.g === x.ich ? ["Sieg", "sieg"] : ["Niederlage", "nieder"];
    panel.innerHTML = `${kopf("Spielverlauf")}
      ${v.length ? `<ul class="sch-liste sch-verlauf">${v.map((x, i) => {
        const [t, k] = x.art === "lokal" ? [x.g === "=" ? "½–½" : (x.g === "w" ? "1–0" : "0–1"), "remis"] : erg(x);
        const geg = x.art === "bot" ? `Bot Level ${x.lvl}` : x.art === "lokal" ? "Zu zweit" : (x.ich === "w" ? x.bn : x.wn);
        return `<li><span class="sch-mini-brett">${miniBrett(x.z, x.ich === "b" ? "b" : "w")}</span><span class="sch-li-t"><b>${E(geg)}</b><small><i class="sch-erg ${k}">${t}</i> · ${ENDE[x.e] || ""} · ${Math.ceil(x.z.length / 2)} Züge</small></span><button type="button" data-ans="${i}">Ansehen</button></li>`;
      }).join("")}</ul>` : `<p class="sch-leer">Noch keine Partien. Fertige Partien erscheinen hier.</p>`}`;
    panel.querySelector(".sch-verlauf")?.addEventListener("click", e => { const b = e.target.closest("[data-ans]"); if (b) nachspielenAnsicht(verlauf()[+b.dataset.ans]); });
  }

  function miniBrett(z, unten){
    const c = ausZuegen(z), files = "abcdefgh"; let h = "";
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++){
      const q = unten === "w" ? files[f] + (8 - r) : files[7 - f] + (r + 1), p = c.get(q);
      h += `<i class="${(r + f) % 2 ? "d" : "h"}">${p ? fig(p.color, p.type) : ""}</i>`;
    }
    return h;
  }

  async function zeigeRang(){
    panel.innerHTML = `${kopf("Rangliste")}
      <p class="sch-klein">${kinder ? "Alle Kinder, die online gespielt haben." : "Alle, die online gespielt haben."} Sieg +10, Remis +2, Niederlage −6. Alle starten bei 100.</p>
      <ol class="sch-rang"><li class="sch-leer">Wird geladen …</li></ol>`;
    const ol = panel.querySelector(".sch-rang");
    try{
      const [liste, ich] = await Promise.all([netz.rangListe(ORT), netz.rangHolen(await netz.meineUid(), ORT)]);
      if (ansicht !== "rang") return;
      const zeile = (x, platz) => `<li class="${x.uid === uid ? "ich" : ""}"><span class="sch-platz">${platz <= 3 ? `<i class="m${platz}">${platz}</i>` : platz}</span><span class="sch-li-t"><b>${E(x.n)}${x.uid === uid ? " <small>(du)</small>" : ""}</b><small>${x.s} ${x.s === 1 ? "Sieg" : "Siege"} · ${x.r} Remis · ${x.v} Niederlagen</small></span><span class="sch-wert">${x.p}</span></li>`;
      ol.innerHTML = liste.length ? liste.map((x, i) => zeile(x, i + 1)).join("") : `<li class="sch-leer">Noch niemand. Spiel online und sei die erste Person in der Liste!</li>`;
      if (ich && !liste.some(x => x.uid === uid)) ol.insertAdjacentHTML("beforeend", `<li class="sch-rang-luecke">…</li>${zeile(ich, "50+")}`);
    }catch(e){ console.warn(e); ol.innerHTML = `<li class="sch-leer">${E(fehlerText(e))}</li>`; }
  }

  function zeigeLaden(tab){
    tab = tab || LS.get("schach.ladenTab", "figuren");
    if (!skins.liste(tab).length) tab = "figuren";
    const a = sterne.aufstellung(), st = skins.stand();
    const mini = (h, d, extra = "") => `<span class="sch-vor-brett" style="--h:${h};--d:${d};--b:none">${extra}<i></i><i></i><i></i><i></i>${fig("w", "n").replace('class="sch-fig"', 'class="sch-fig v1"')}${fig("b", "q").replace('class="sch-fig"', 'class="sch-fig v2"')}</span>`;
    const vorschau = (art, x) => {
      if (art === "brett") return `<span class="sch-vor-brett" style="--h:${x.hell};--d:${x.dunkel};--b:${x.brett || "none"}"><i></i><i></i><i></i><i></i>${figur("w", "n", skins.figuren().id).replace('class="sch-fig"', 'class="sch-fig v1"')}${figur("b", "q", skins.figuren().id).replace('class="sch-fig"', 'class="sch-fig v2"')}</span>`;
      if (art === "farbe"){ const b = skins.brett(); return `<span class="sch-vor-brett sch-vor-farbe" style="--h:${b.hell};--d:${b.dunkel};--b:${b.brett || "none"};--m:${x.farbe}"><i></i><i></i><i></i><i></i>${fig("w", "n").replace('class="sch-fig"', 'class="sch-fig v1"')}${fig("b", "q").replace('class="sch-fig"', 'class="sch-fig v2"')}</span>`; }
      if (art === "bild") return `<span class="sch-vor-bild">${x.svg ? `<span class="sch-tierbild">${x.svg}</span>` : fig("w", "p")}</span>`;
      return `<span class="sch-vor-fig">${["k", "q", "n"].map(t => figur("w", t, x.id)).join("")}${["k", "q", "n"].map(t => figur("b", t, x.id)).join("")}</span>`;
    };
    const karte = (art, x) => {
      const hat = skins.hat(art, x.id), aktiv = st[art] === x.id || (!st[art] && x.preis === 0 && x === skins.liste(art)[0]);
      const knopf = aktiv ? `<span class="sch-gewaehlt">Gewählt</span>` : hat ? `<button type="button" data-wahl-skin="${art}:${x.id}">Wählen</button>`
        : `<button type="button" data-kauf="${art}:${x.id}" ${a.guthaben < x.preis ? "disabled" : ""}>${ic("stern")}${x.preis}</button>`;
      return `<li class="${aktiv ? "aktiv" : ""}">${vorschau(art, x)}<b>${x.name}</b>${knopf}</li>`;
    };
    const TABS = [["figuren", "Figuren"], ["brett", "Bretter"], ["farbe", "Farben"], ["bild", "Bilder"]];
    const hinweisTab = { farbe: "Die Farbe zeigt den letzten Zug und das Feld, das du gewählt hast.", bild: "Dein Profilbild steht neben deinem Namen beim Spielen und im Profil." }[tab] || "";
    panel.innerHTML = `${kopf("Laden")}
      <div class="sch-guthaben">${ic("stern")}<div><b>${a.guthaben} Sterne</b><small>Aufgaben ${a.aufgaben} · Spiele ${a.spiele} · Schach ${a.schach}${a.geschenk ? ` · Geschenk ${a.geschenk}` : ""}${a.ausgegeben ? ` · ausgegeben ${a.ausgegeben}` : ""}</small></div></div>
      <div class="sch-tabs sch-tabs4" role="tablist">${TABS.map(([id, t]) => `<button type="button" role="tab" aria-selected="${tab === id}" data-tab="${id}">${t}</button>`).join("")}</div>
      ${hinweisTab ? `<p class="sch-klein sch-tabhinweis">${hinweisTab}</p>` : ""}
      <ul class="sch-skins">${skins.liste(tab).map(x => karte(tab, x)).join("")}</ul>
      <div class="sch-klein sch-woher"><b>So bekommst du Sterne</b><ul>
        <li>Übungsprüfung: ab 50 % 2, ab 70 % 4, ab 90 % 6, alles richtig 8 Sterne (dein bestes Ergebnis zählt)</li>
        <li>Karteikarten: 1 Stern für jede Karte, die sicher sitzt</li>
        <li>Adventskalender: 3 Sterne für jedes gelöste Türchen</li>
        <li>Spiele im Schülerbereich: ihre Sterne, Biber-Sprung 1 Stern für 40 Äste</li>
        <li>Schach: Sieg online 3, Remis 1, Bot besiegt 1, 2, 4 oder 10 (eine Partie gegen den Bot kostet 1 Stern)</li></ul></div>
      <p class="sch-klein sch-lizenz">Figuren: freie Figurensätze von Maurizio Monge (MIT), Colin M.L. Burnett und Armando Hernandez Marroquin (GPL), Alexis Luengas (Apache), Nikolay Anzarov und Kosal Sen (CC BY 4.0), RhosGFX (CC0). Bot Level 3 und 4: Stockfish (GPLv3).</p>`;
    panel.querySelector(".sch-tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b){ LS.set("schach.ladenTab", b.dataset.tab); zeigeLaden(b.dataset.tab); } });
    panel.querySelector(".sch-skins").addEventListener("click", e => {
      const k = e.target.closest("[data-kauf]"), w = e.target.closest("[data-wahl-skin]");
      if (k){ const [art, id] = k.dataset.kauf.split(":"); const x = skins.liste(art).find(i => i.id === id);
        if (!x || !sterne.ausgeben(x.preis)){ hinweis("Dafür hast du noch zu wenig Sterne.", "f"); return; }
        skins.kaufen(art, id); hinweis(`«${x.name}» gehört jetzt dir!`); skinAnwenden(); leeresBrett(); zeigeLaden(tab); }
      if (w){ const [art, id] = w.dataset.wahlSkin.split(":"); skins.waehlen(art, id); skinAnwenden(); leeresBrett(); zeigeLaden(tab); }
    });
  }

  async function zeigeProfil(){
    const v = verlauf(), s = v.filter(x => x.art !== "lokal" && x.g === x.ich).length, r = v.filter(x => x.art !== "lokal" && x.g === "=").length, n = v.filter(x => x.art !== "lokal" && x.g !== "=" && x.g !== x.ich).length;
    const b = skins.brett(), f = skins.figuren();
    panel.innerHTML = `${kopf("Profil")}
      <div class="sch-profil">
        <span class="sch-avatar gross">${meinBild("w")}</span>
        <div><b class="sch-pname">${E(name() || "Noch ohne Namen")}</b><span class="sch-pwert">Wertung <b id="schPW">100</b> · Platz <b id="schPP">–</b></span></div>
      </div>
      ${nameFeld()}
      <div class="sch-zahlen"><div><b>${s}</b><small>Siege</small></div><div><b>${r}</b><small>Remis</small></div><div><b>${n}</b><small>Niederlagen</small></div><div><b>${sterne.guthaben()}</b><small>Sterne</small></div></div>
      <button type="button" class="sch-skinzeile" data-nav="laden"><span class="sch-vor-brett" style="--h:${b.hell};--d:${b.dunkel};--b:${b.brett || "none"}"><i></i><i></i><i></i><i></i>${fig("w", "k").replace('class="sch-fig"', 'class="sch-fig v1"')}${fig("b", "n").replace('class="sch-fig"', 'class="sch-fig v2"')}</span><span class="sch-li-t"><b>Dein Skin</b><small>Brett «${b.name}» · Figuren «${f.name}»</small></span>${ic("vor")}</button>
      <h3>Letzte Partien</h3>
      ${v.length ? `<ul class="sch-liste sch-verlauf">${v.slice(0, 5).map((x, i) => {
        const geg = x.art === "bot" ? `Bot Level ${x.lvl}` : x.art === "lokal" ? "Zu zweit" : (x.ich === "w" ? x.bn : x.wn);
        const t = x.art === "lokal" ? (x.g === "=" ? "½–½" : x.g === "w" ? "1–0" : "0–1") : x.g === "=" ? "½–½" : x.g === x.ich ? "Sieg" : "Niederlage";
        return `<li><span class="sch-mini-brett">${miniBrett(x.z, x.ich === "b" ? "b" : "w")}</span><span class="sch-li-t"><b>${E(geg)}</b><small>${t} · ${Math.ceil(x.z.length / 2)} Züge</small></span><button type="button" data-ans="${i}">Partie nochmals ansehen</button></li>`;
      }).join("")}</ul><button type="button" class="sch-link-k" data-nav="verlauf">Ganzer Spielverlauf</button>` : `<p class="sch-leer">Noch keine Partien.</p>`}`;
    panel.querySelector(".sch-verlauf")?.addEventListener("click", e => { const b = e.target.closest("[data-ans]"); if (b) nachspielenAnsicht(verlauf()[+b.dataset.ans]); });
    panel.querySelector("[data-name]").addEventListener("input", e => { panel.querySelector(".sch-pname").textContent = sauber(e.target.value) || "Noch ohne Namen"; });
    try{
      const u = await netz.meineUid(), [ich, liste] = await Promise.all([netz.rangHolen(u, ORT), netz.rangListe(ORT)]);
      if (ansicht !== "profil") return;
      if (ich){ panel.querySelector("#schPW").textContent = ich.p; const i = liste.findIndex(x => x.uid === u); panel.querySelector("#schPP").textContent = i >= 0 ? "#" + (i + 1) : "50+"; }
    }catch(e){}
  }

  /* ======================= Online-Partie ======================= */
  function oeffnePartie(code){
    aufraeumen(); ansicht = "laden"; setzeHash(code);
    panel.innerHTML = `${kopf("Partie")}<p class="sch-leer">Partie wird geladen …</p>`;
    sp = neuePartie("online"); sp.code = code;
    let erstes = true;
    aus.push(netz.beobachten(code, d => {
      if (!d){ if (erstes){ vergessen(code); hinweis("Diese Partie gibt es nicht mehr.", "f"); zeige("menu"); } return; }
      erstes = false;
      /* Ein Zug kam schon über die Direktverbindung: eine ältere Firestore-Stellung nicht zurückspielen */
      const alt = sp.d;
      if (alt && alt.code === d.code && d.z.length < alt.z.length && d.z.every((m, i) => m === alt.z[i]))
        d = Object.assign({}, d, { z: alt.z, lt: alt.lt, tw: alt.tw, tb: alt.tb, ra: alt.ra });
      sp.d = d;
      if (d.s === "wartet" && (d.w === uid || d.b === uid)) zeigeWarten();
      else if (d.s === "wartet" && !kinder) zeigeBeitreten();
      else if (d.s === "wartet"){ hinweis("Diese Partie wartet noch auf den Start."); zeige("menu"); }
      else zeigeSpiel();
    }, e => { console.warn(e); hinweis(fehlerText(e), "f"); }));
    netz.meineUid().then(u => { uid = u; }).catch(e => hinweis(fehlerText(e), "f"));
  }

  function zeigeWarten(){
    const d = sp.d;
    if (ansicht === "warten") return;
    ansicht = "warten";
    const link = `${location.origin}/schach/#${d.code}`, farbe = d.w === uid ? "w" : "b";
    leeresBrett();
    $('.sch-spieler[data-pos="unten"]').innerHTML = `<span class="sch-avatar">${meinBild(farbe)}</span><span class="sch-sp-name"><b>${E(farbe === "w" ? d.wn : d.bn)} <small>(du)</small></b></span>`;
    brettMalen({ chess: new Chess(), unten: farbe });
    panel.innerHTML = `${kopf("Warte auf Gegner", false)}
      <div class="sch-warten">
        <div class="sch-punkte" aria-hidden="true"><i></i><i></i><i></i></div>
        <p>${d.lw ? "Deine Partie steht in der Liste. Sobald jemand mitspielt, geht es los." : kinder ? "Sag deinem Gegner diesen Code. Er tippt ihn bei «Gegen Freunde» ein." : "Schick deinem Gegner den Link oder den Code."}</p>
        <div class="sch-bigcode" aria-label="Code">${d.code.split("").map(c => `<span>${c}</span>`).join("")}</div>
        ${kinder ? "" : `<div class="sch-link"><input readonly value="${E(link)}" aria-label="Link zur Partie"><button type="button" id="schKopie">${ic("kopie")}Kopieren</button>${navigator.share ? `<button type="button" id="schTeilen">${ic("teilen")}Teilen</button>` : ""}</div>`}
        <p class="sch-klein">Du spielst ${farbe === "w" ? "Weiss" : "Schwarz"} · ${zeitText(d.zt, d.zi)}</p>
        <button type="button" class="sch-zweit" id="schAbbrechen">Abbrechen</button>
      </div>`;
    panel.querySelector("#schKopie")?.addEventListener("click", async () => {
      try{ await navigator.clipboard.writeText(link); hinweis("Link kopiert."); }catch(e){ panel.querySelector(".sch-link input").select(); }
    });
    panel.querySelector("#schTeilen")?.addEventListener("click", () => navigator.share({ title: "Schach", text: "Spiel mit mir Schach:", url: link }).catch(() => {}));
    panel.querySelector("#schAbbrechen").addEventListener("click", async () => {
      const c = d.code; vergessen(c); aufraeumen(); sp = null;
      try{ await netz.loeschen(c); }catch(e){}
      zeige("menu");
    });
    if (d.lw){
      const lebe = setInterval(() => { if (sp?.d?.s === "wartet") netz.schreiben(d.code, { lw: "SERVER" }).catch(() => {}); }, 120000);
      aus.push(() => clearInterval(lebe));
    }
  }

  function zeigeBeitreten(){
    const d = sp.d; if (ansicht === "beitreten") return; ansicht = "beitreten";
    const farbe = d.w ? "b" : "w";
    panel.innerHTML = `${kopf("Einladung")}
      <div class="sch-warten">
        <p><b>${E(d.wn || d.bn)}</b> möchte mit dir Schach spielen.</p>
        <p class="sch-klein">Du spielst ${farbe === "w" ? "Weiss" : "Schwarz"} · ${zeitText(d.zt, d.zi)}</p>
        ${nameFeld()}
        <button type="button" class="sch-gross" id="schBei">Mitspielen</button>
      </div>`;
    panel.querySelector("#schBei").addEventListener("click", async () => {
      const n = brauchtName(); if (!n) return;
      try{ await netz.beitreten(d.code, n); merken(d.code); }catch(x){ console.warn(x); hinweis(fehlerText(x), "f"); }
    });
  }

  /* ======================= Bot und zu zweit an einem Gerät ======================= */
  function lokalePartie(art, weiter){
    const key = art === "bot" ? "schach.bot" : "schach.lokal";
    const alt = LS.get(key, null);
    if (art === "bot" && !(weiter && alt && Array.isArray(alt.z) && alt.s === "laeuft") && !sterne.ausgeben(BOT_PREIS)){
      hinweis(`Eine Partie gegen den Bot kostet ${BOT_PREIS} Stern. Sammle zuerst Sterne mit den Übungen.`, "f"); return;
    }
    aufraeumen(); setzeHash("");
    sp = neuePartie(art);
    if (weiter && alt && Array.isArray(alt.z) && alt.s === "laeuft") sp.d = alt;
    else if (art === "bot"){
      const lvl = LS.get("schach.botLevel", 1); let ich = LS.get("schach.farbe", "z"); if (ich === "z") ich = Math.random() < 0.5 ? "w" : "b";
      const botName = `Bot ${LEVEL[lvl - 1].name}`, du = name() || "Du";
      sp.d = { code: "", art, lvl, ich, w: ich === "w" ? "ich" : "bot", b: ich === "b" ? "ich" : "bot", wn: ich === "w" ? du : botName, bn: ich === "b" ? du : botName,
        z: [], s: "laeuft", e: "", g: "", zt: 0, zi: 0, tw: 0, tb: 0, lt: Date.now(), ra: "", rv: "", hilfe: false, id: "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
    } else sp.d = { code: "", art, w: "lokal", b: "lokal", wn: "Weiss", bn: "Schwarz", z: [], s: "laeuft", e: "", g: "", zt: 0, zi: 0, tw: 0, tb: 0, lt: Date.now(), ra: "", rv: "", id: "l" + Date.now().toString(36) };
    if (art === "bot" && LEVEL[(sp.d.lvl || 1) - 1]?.sf){ vorladen(); engineNeu(); }
    LS.set(key, sp.d);
    zeigeSpiel();
  }

  function nachspielenAnsicht(x){
    if (!x) return;
    aufraeumen(); setzeHash("");
    sp = neuePartie("replay");
    sp.d = Object.assign({ code: "", s: "ende", zt: 0, zi: 0, tw: 0, tb: 0, lt: 0, ra: "", rv: "" }, x);
    sp.blick = 0; sp.infoZu = true;
    zeigeSpiel();
  }

  /* ======================= Spielansicht ======================= */
  function neuePartie(art){
    return { art, online: art === "online", code: "", d: null, chess: new Chess(), ungueltig: false, sel: null, drag: null,
      gedreht: false, anspruch: 0, rvGesehen: "", rvVonMir: false, promo: null, bestaetige: "", blick: null, infoZu: false,
      fertig: false, botDenkt: false, wertung: {}, wertungFuer: "" , belohnung: null };
  }
  const ichFarbe = () => {
    if (!sp || !sp.d) return "";
    if (sp.art === "online") return sp.d.w === uid ? "w" : sp.d.b === uid ? "b" : "";
    if (sp.art === "lokal") return sp.chess.turn();
    return sp.d.ich || "w";
  };
  const unten = () => { const f = sp.art === "lokal" ? "w" : (ichFarbe() || "w"); return sp.gedreht ? (f === "w" ? "b" : "w") : f; };

  function nachspielen(){
    const z = sp.d.z;
    const v = sp.chess.history({ verbose: true }).map(uciZug);
    const gleich = v.length <= z.length && v.every((m, i) => m === z[i]);
    if (!gleich){ sp.chess = new Chess(); sp.ungueltig = false; }
    let neu = 0;
    for (let i = gleich ? v.length : 0; i < z.length; i++){
      const u = z[i];
      try{ sp.chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); neu++; }
      catch(e){ sp.ungueltig = true; break; }
    }
    return neu;
  }

  function rest(farbe){
    const d = sp.d; if (!d.zt) return null;
    const t = d["t" + farbe];
    if (d.s !== "laeuft" || d.z.length < 2 || sp.chess.turn() !== farbe) return t;
    return t - Math.max(0, (sp.online ? netz.jetzt() : Date.now()) - d.lt);
  }

  async function schreiben(patch){
    if (!sp.online){
      for (const [k, v] of Object.entries(patch)) sp.d[k] = v === "SERVER" ? Date.now() : v;
      if (sp.art === "bot" || sp.art === "lokal") LS.set(sp.art === "bot" ? "schach.bot" : "schach.lokal", sp.d);
      zeigeSpiel(); return;
    }
    try{ await netz.schreiben(sp.d.code, patch); }
    catch(e){ console.warn(e); hinweis(fehlerText(e), "f"); }
  }

  /* Direktverbindung: Züge kommen ohne Umweg über den Server beim Gegner an */
  function direktStarten(){
    const mein = sp, code = sp.d.code;
    const r = direkt(code, ichFarbe(), m => {
      if (sp !== mein || !m || m.code !== sp.d.code || !Array.isArray(m.z)) return;
      const d = sp.d;
      if (d.s !== "laeuft" || m.z.length !== d.z.length + 1 || !d.z.every((x, i) => x === m.z[i])) return;
      const u = String(m.z[m.z.length - 1] || ""), probe = new Chess(sp.chess.fen());
      try{ if (!probe.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined })) return; }catch(e){ return; }
      const neu = { z: m.z, lt: netz.jetzt() };
      for (const k of ["tw", "tb", "ra"]) if (k in m) neu[k] = m[k];
      sp.d = Object.assign({}, d, neu);
      zeigeSpiel();
    }, offen => { if (sp === mein){ sp.direkt = offen; malen(); } });
    sp.rtc = r; aus.push(() => r.zu());
  }

  function zeigeSpiel(){
    const d = sp.d;
    const vorher = sp.chess.history().length;
    const neu = nachspielen();
    if (ansicht !== "spiel"){
      ansicht = "spiel"; aufbauPanel();
      clearInterval(tick); tick = setInterval(uhren, 100);
    } else if (neu > 0 && vorher > 0 && sp.blick == null){
      const m = sp.chess.history({ verbose: true }).slice(-1)[0];
      if (m && !sp.eigenerKlick) klick(!!m.captured);
    }
    sp.eigenerKlick = false;
    if (d.s !== "laeuft" || sp.chess.turn() !== ichFarbe()) sp.sel = null;
    if (sp.online && d.w && d.b && sp.wertungFuer !== d.code){ sp.wertungFuer = d.code; ladeWertung(); }
    if (sp.online && d.s === "laeuft" && d.w && d.b && ichFarbe() && !sp.rtc) direktStarten();
    if (d.s === "ende" && !sp.fertig) partieFertig();
    malen();
    if (sp.art === "bot" && d.s === "laeuft" && sp.chess.turn() !== d.ich && !sp.botDenkt && !sp.ungueltig) botZieht();
  }

  async function ladeWertung(){
    const d = sp.d, mein = sp;
    try{ const [w, b] = await Promise.all([netz.rangHolen(d.w, d.o), netz.rangHolen(d.b, d.o)]); if (sp !== mein) return; sp.wertung = { w: w ? w.p : 100, b: b ? b.p : 100 }; malen(); }catch(e){}
  }

  /* Ende einer Partie: Spielverlauf, Sterne, Rangliste (jede Partie nur einmal) */
  function partieFertig(){
    const d = sp.d; sp.fertig = true;
    if (sp.art === "replay") return;
    const ich = sp.art === "lokal" ? "w" : ichFarbe();
    if (!ich) return;
    const id = d.code || d.id;
    if (sp.art === "bot") LS.weg("schach.bot");
    if (sp.art === "lokal") LS.weg("schach.lokal");
    if (d.e === "abbruch" || d.z.length < 2) return;
    const v = verlauf();
    if (!v.some(x => x.id === id)){
      v.unshift({ id, art: sp.art, ich, wn: d.wn, bn: d.bn, g: d.g, e: d.e, z: d.z, lvl: d.lvl || 0 });
      LS.set(VERLAUF, v.slice(0, 40));
    }
    let n = 0;
    if (sp.art === "bot" && d.g === ich && !d.hilfe) n = sterne.gutschreiben(id, BOT_STERNE[(d.lvl || 1) - 1], false);
    if (sp.art === "online" && d.z.length >= 4) n = sterne.gutschreiben(id, d.g === ich ? 3 : d.g === "=" ? 1 : 0, true);
    if (n > 0){ sp.belohnung = n; setTimeout(() => hinweis(`+${n} ${n === 1 ? "Stern" : "Sterne"} für den Laden!`), 600); }
    if (sp.art === "online" && d.z.length >= 4){
      const mein = sp;
      netz.rangZaehlen(d, sauber(ich === "w" ? d.wn : d.bn) || "Spieler").then(r => { if (sp === mein && r){ sp.neueWertung = r.p; malen(); } }).catch(e => console.warn(e));
    }
  }

  function aufbauPanel(){
    panel.innerHTML = `<div class="sch-spielpanel">
        <div class="sch-pkopf"><button type="button" class="sch-zur" data-k="menu" aria-label="Zum Menü">${ic("links")}</button><h2 class="sch-titel"></h2>${sternPill()}</div>
        <div class="sch-status" aria-live="polite"></div>
        <div class="sch-angebot" hidden></div>
        <ol class="sch-zuege" aria-label="Züge"></ol>
        <div class="sch-nav" role="group" aria-label="Züge ansehen">
          <button type="button" data-k="n-anfang" aria-label="Zum Anfang">${ic("anfang")}</button>
          <button type="button" data-k="n-zurueck" aria-label="Einen Zug zurück">${ic("links")}</button>
          <button type="button" data-k="n-play" aria-label="Abspielen">${ic("play")}</button>
          <button type="button" data-k="n-vor" aria-label="Einen Zug vor">${ic("vor")}</button>
          <button type="button" data-k="n-ende" aria-label="Zum letzten Zug">${ic("ende")}</button>
        </div>
        <div class="sch-knoepfe"></div>
        <section class="sch-chat" hidden>
          <button type="button" class="sch-chat-kopf" data-k="chat" aria-expanded="true">${ic("chat")}<b>Chat</b><i class="sch-neu" hidden></i>${ic("vor")}</button>
          <div class="sch-chat-in">
            <ol class="sch-chat-l" aria-live="polite"></ol>
            ${kinder ? `<div class="sch-saetze">${netz.KINDER_SAETZE.map(x => `<button type="button" data-satz="${E(x)}">${E(x)}</button>`).join("")}</div>`
              : `<form class="sch-chat-f" autocomplete="off"><input maxlength="200" placeholder="Nachricht …" aria-label="Nachricht"><button type="submit">Senden</button></form>
                 <div class="sch-saetze">${netz.KINDER_SAETZE.slice(1, 7).map(x => `<button type="button" data-satz="${E(x)}">${E(x)}</button>`).join("")}</div>`}
          </div>
        </section>
      </div>`;
    panel.querySelector(".sch-spielpanel").addEventListener("click", knopf);
    chatStarten();
  }

  /* ---------- Chat (nur online, nur die beiden Spieler) ---------- */
  function chatStarten(){
    const box = panel.querySelector(".sch-chat");
    if (!sp || !sp.online || !box) return;
    const code = sp.d.code, mein = sp;
    const zeigen = () => { const ich = ichFarbe(); box.hidden = !ich; return ich; };
    if (!zeigen()) return;
    const ol = box.querySelector(".sch-chat-l"), neu = box.querySelector(".sch-neu");
    let gesehen = -1, versuche = 0;
    const hoeren = () => aus.push(netz.chatBeobachten(code, arr => {
      if (sp !== mein) return;
      const ich = ichFarbe();
      ol.innerHTML = arr.length ? arr.map(m => `<li class="${m.f === ich ? "ich" : ""}"><b>${E(m.f === "w" ? sp.d.wn : sp.d.bn)}</b><span>${E(m.x)}</span></li>`).join("") : `<li class="sch-leer">Noch keine Nachrichten.</li>`;
      ol.scrollTop = ol.scrollHeight;
      const fremd = arr.filter(m => m.f !== ich).length;
      if (gesehen >= 0 && fremd > gesehen){ klick(false); if (box.classList.contains("zu")) neu.hidden = false; }
      gesehen = fremd;
    }, e => { /* direkt nach dem Beitreten kennt der Server den Platz manchmal noch nicht: kurz warten */
      if (++versuche <= 4 && sp === mein) setTimeout(() => { if (sp === mein && ansicht === "spiel") hoeren(); }, 1500 * versuche); else console.warn(e); }));
    hoeren();
    const senden = async x => {
      x = String(x || "").replace(/\s+/g, " ").trim().slice(0, 200); if (!x) return;
      try{ await netz.chatSenden(code, ichFarbe(), x); }catch(e){ console.warn(e); hinweis(fehlerText(e), "f"); }
    };
    box.querySelector(".sch-chat-f")?.addEventListener("submit", e => { e.preventDefault(); const i = e.target.querySelector("input"); senden(i.value); i.value = ""; });
    box.addEventListener("click", e => { const b = e.target.closest("[data-satz]"); if (b) senden(b.dataset.satz); });
  }

  function feldListe(u){
    const files = "abcdefgh", out = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) out.push(u === "w" ? files[c] + (8 - r) : files[7 - c] + (r + 1));
    return out;
  }

  /* Brett zeichnen: chess (Stellung), unten (Farbe unten), letzte, sel, ziele */
  function brettMalen({ chess: ch, unten: u, letzte = null, sel = null, ziele = [], drag = null }){
    const felder = feldListe(u), zielSet = new Map(ziele.map(m => [m.to, m]));
    const schachK = ch.inCheck() ? felder.find(q => { const p = ch.get(q); return p && p.type === "k" && p.color === ch.turn(); }) : null;
    const satz = skins.figuren().id;
    [...brett.children].forEach((el, i) => {
      const q = felder[i], p = ch.get(q), fi = "abcdefgh".indexOf(q[0]), ra = +q[1];
      el.dataset.q = q;
      el.className = "sch-f " + ((fi + ra) % 2 ? "hell" : "dunkel")
        + (letzte && (letzte.from === q || letzte.to === q) ? " zuletzt" : "")
        + (sel === q ? " gewaehlt" : "")
        + (zielSet.has(q) ? (p || zielSet.get(q).flags.includes("e") ? " ziel-schlag" : " ziel") : "")
        + (schachK === q ? " imschach" : "")
        + (drag && drag.bewegt && drag.von === q ? " gezogen" : "");
      const key = p ? satz + p.color + p.type : "";
      if (el.dataset.p !== key){ el.innerHTML = p ? figur(p.color, p.type, satz) : ""; el.dataset.p = key; el.dataset.u = ""; }
      const koKey = u + (i % 8 === 0 ? "r" : "") + (i >= 56 ? "c" : "");
      if (el.dataset.u !== koKey){
        el.querySelector(".sch-ko")?.remove();
        if (i % 8 === 0 || i >= 56) el.insertAdjacentHTML("beforeend", `<span class="sch-ko">${i % 8 === 0 ? `<i class="r">${q[1]}</i>` : ""}${i >= 56 ? `<i class="c">${q[0]}</i>` : ""}</span>`);
        el.dataset.u = koKey;
      }
      el.setAttribute("aria-label", q + (p ? " " + (p.color === "w" ? "weiss " : "schwarz ") + NAME[p.type] : ""));
    });
  }

  function ansichtsStellung(){
    if (sp.blick == null) return sp.chess;
    return ausZuegen(sp.d.z.slice(0, sp.blick));
  }

  function malen(){
    if (!sp || !sp.d || ansicht !== "spiel") return;
    const d = sp.d, live = sp.blick == null;
    const ch = ansichtsStellung(), u = unten();
    const hist = ch.history({ verbose: true }), letzte = hist.slice(-1)[0];
    const ziele = live && sp.sel ? sp.chess.moves({ square: sp.sel, verbose: true }) : [];
    brettMalen({ chess: ch, unten: u, letzte, sel: live ? sp.sel : null, ziele, drag: sp.drag });
    brett.classList.toggle("blick", !live);
    /* Spieler, Uhren, geschlagene Figuren */
    const geschlagen = { w: [], b: [] };
    for (const m of hist) if (m.captured) geschlagen[m.color].push(m.captured);
    const punkte = f => geschlagen[f].reduce((s, t) => s + WERT[t], 0);
    const ordnung = "qrbnp", ich = ichFarbe();
    ["oben", "unten"].forEach(pos => {
      const f = pos === "unten" ? u : (u === "w" ? "b" : "w"), el = $(`.sch-spieler[data-pos="${pos}"]`);
      const nm = f === "w" ? d.wn : d.bn, diff = punkte(f) - punkte(f === "w" ? "b" : "w");
      const istIch = sp.art !== "lokal" && sp.art !== "replay" && ich === f && (nm || "") !== "Du";
      const istBot = sp.art === "bot" && d.ich !== f;
      const amZug = d.s === "laeuft" && sp.chess.turn() === f;
      const wert = sp.online && sp.wertung[f] ? ` <span class="sch-wz">(${sp.wertung[f]})</span>` : istBot ? ` <span class="sch-wz">(${LEVEL[(d.lvl || 1) - 1].elo})</span>` : "";
      el.className = "sch-spieler" + (amZug ? " amzug" : "");
      const meins = sp.art !== "lokal" && sp.art !== "replay" && ich === f;
      el.innerHTML = `<span class="sch-avatar ${istBot ? "bot" : ""}">${istBot ? fig(f, BOT_FIG[(d.lvl || 1) - 1]) : meins ? meinBild(f) : fig(f, "p")}</span>
        <span class="sch-sp-name"><b>${E(nm || "…")}${istIch ? ` <small>(du)</small>` : ""}${wert}${istBot && sp.botDenkt ? ` <small class="sch-denkt">denkt …</small>` : ""}</b>
        <span class="sch-geschl">${geschlagen[f].sort((a, b) => ordnung.indexOf(a) - ordnung.indexOf(b)).map(t => `<i>${fig(f === "w" ? "b" : "w", t)}</i>`).join("")}${diff > 0 ? `<em>+${diff}</em>` : ""}</span></span>
        ${d.zt ? `<span class="sch-uhr ${amZug ? "laeuft" : ""}" data-f="${f}">${uhrText(rest(f))}</span>` : ""}`;
    });
    /* Titel und Zugliste */
    const titel = sp.art === "bot" ? `Bot Level ${d.lvl}` : sp.art === "lokal" ? "Zu zweit" : sp.art === "replay" ? "Partie ansehen" : `${zeitText(d.zt, d.zi)} · Code ${d.code}${sp.direkt ? " · direkt" : ""}`;
    panel.querySelector(".sch-titel").textContent = titel;
    const zl = panel.querySelector(".sch-zuege"), sans = sp.chess.history(), akt = live ? sans.length - 1 : sp.blick - 1;
    let zh = "";
    for (let i = 0; i < sans.length; i += 2) zh += `<li><span class="n">${i / 2 + 1}.</span><button type="button" data-zug="${i + 1}" class="${i === akt ? "akt" : ""}">${E(deutsch(sans[i]))}</button>${sans[i + 1] ? `<button type="button" data-zug="${i + 2}" class="${i + 1 === akt ? "akt" : ""}">${E(deutsch(sans[i + 1]))}</button>` : "<span></span>"}</li>`;
    zl.innerHTML = zh || `<li class="sch-leer">Weiss beginnt.</li>`;
    const a = zl.querySelector(".akt"); if (a) a.scrollIntoView({ block: "nearest", inline: "nearest" }); else zl.scrollTop = zl.scrollHeight;
    panel.querySelectorAll(".sch-nav [data-k]").forEach(b => { b.disabled = !sans.length; });
    panel.querySelector('[data-k="n-play"]').innerHTML = ic(sp.abspielen ? "pause" : "play");
    const sp2 = panel.querySelector(".sch-sterne b"); if (sp2) sp2.textContent = sterne.guthaben();
    malenStatus(); malenKnoepfe();
  }

  const nameVon = f => f === "w" ? sp.d.wn : sp.d.bn;
  function malenStatus(){
    const d = sp.d, ch = sp.chess, st = panel.querySelector(".sch-status"), ich = ichFarbe();
    const spieler = sp.art === "online" || sp.art === "bot";
    let t = "", big = "";
    if (sp.ungueltig) t = "In dieser Partie steht ein ungültiger Zug. Sie kann nicht weitergespielt werden.";
    else if (d.s === "ende"){
      const grund = ENDE[d.e] || "Partie beendet";
      const kurz = d.g === "=" ? "Unentschieden" : spieler && ich ? (d.g === ich ? "Gewonnen!" : "Verloren") : `${E(nameVon(d.g))} gewinnt`;
      t = `${grund}. ${d.g === "=" ? "Unentschieden." : spieler && ich ? (d.g === ich ? "Du hast gewonnen!" : `${E(nameVon(d.g))} hat gewonnen.`) : `${E(nameVon(d.g))} gewinnt.`}`;
      const plus = sp.belohnung ? `<span class="sch-plus">${ic("stern")}+${sp.belohnung}</span>` : "";
      const wz = sp.neueWertung ? `<span class="sch-klein">Deine Wertung: ${sp.neueWertung}</span>` : "";
      big = `<div class="sch-ende-k ${spieler && ich && d.g === ich ? "sieg" : ""}"><b>${kurz}</b><span>${grund}</span>${plus}${wz}
        <div class="sch-ende-b">${sp.online && ich ? (d.rv ? `<button type="button" data-k="revanche-an">${sp.rvVonMir ? "Zur Revanche" : "Revanche annehmen"}</button>` : `<button type="button" data-k="revanche">Revanche</button>`) : ""}
        ${sp.art === "bot" ? `<button type="button" data-k="bot-neu">Nochmals</button>` : ""}${sp.art === "lokal" ? `<button type="button" data-k="lokal-neu">Nochmals</button>` : ""}
        <button type="button" class="sch-b2" data-k="ansehen">Brett ansehen</button><button type="button" class="sch-b2" data-k="menu">Menü</button></div></div>`;
    } else {
      const f = ch.turn();
      if (sp.art === "lokal") t = `${f === "w" ? "Weiss" : "Schwarz"} ist am Zug${ch.inCheck() ? " und steht im Schach!" : "."}`;
      else if (!ich) t = `Du schaust zu. ${E(nameVon(f))} ist am Zug.`;
      else if (f === ich) t = ch.inCheck() ? "Schach! Du bist am Zug." : "Du bist am Zug.";
      else t = sp.art === "bot" ? "Der Bot denkt nach …" : `${E(nameVon(f))} denkt nach …`;
      if (sp.blick != null) t += " <small>(Du schaust einen früheren Zug an.)</small>";
    }
    st.innerHTML = t; st.classList.toggle("ende", d.s === "ende");
    if (big && !sp.infoZu){ info.innerHTML = big; info.hidden = false; } else info.hidden = true;
    const an = panel.querySelector(".sch-angebot"), x = ich === "w" ? "b" : "w";
    if (sp.online && ich && d.s === "laeuft" && d.ra === x){
      an.hidden = false; an.innerHTML = `<span>${E(nameVon(x))} bietet Remis an.</span><button type="button" data-k="remis-ja">Annehmen</button><button type="button" class="sch-b2" data-k="remis-nein">Ablehnen</button>`;
    } else if (sp.online && ich && d.s === "laeuft" && d.ra === ich){
      an.hidden = false; an.innerHTML = `<span>Du hast Remis angeboten.</span>`;
    } else if (sp.online && ich && d.s === "ende" && d.rv && !sp.rvVonMir){
      an.hidden = false; an.innerHTML = `<span>${E(nameVon(x))} möchte eine Revanche!</span><button type="button" data-k="revanche-an">Annehmen</button>`;
      if (d.rv !== sp.rvGesehen){ sp.rvGesehen = d.rv; hinweis(`${nameVon(x)} möchte eine Revanche!`); }
    } else an.hidden = true;
  }

  function malenKnoepfe(){
    const d = sp.d, ich = ichFarbe(), k = panel.querySelector(".sch-knoepfe"), ton = LS.get("schach.ton", true);
    let h = "";
    if (sp.online && ich && d.s === "laeuft"){
      if (d.z.length >= 2) h += `<button type="button" data-k="remis" ${d.ra ? "disabled" : ""}>${ic("remis")}Remis</button>`;
      h += d.z.length < 2
        ? `<button type="button" data-k="abbruch" class="${sp.bestaetige === "abbruch" ? "warn" : ""}">${ic("zurueck")}${sp.bestaetige === "abbruch" ? "Wirklich abbrechen?" : "Abbrechen"}</button>`
        : `<button type="button" data-k="aufgeben" class="${sp.bestaetige === "aufgeben" ? "warn" : ""}">${ic("fahne")}${sp.bestaetige === "aufgeben" ? "Wirklich aufgeben?" : "Aufgeben"}</button>`;
    }
    if ((sp.art === "bot" || sp.art === "lokal") && d.s === "laeuft"){
      h += `<button type="button" data-k="lokal-zurueck" ${d.z.length && !sp.botDenkt ? "" : "disabled"}>${ic("zurueck")}Zug zurück</button>`;
      if (sp.art === "bot") h += `<button type="button" data-k="aufgeben" class="${sp.bestaetige === "aufgeben" ? "warn" : ""}">${ic("fahne")}${sp.bestaetige === "aufgeben" ? "Wirklich aufgeben?" : "Aufgeben"}</button>`;
      else h += `<button type="button" data-k="lokal-neu">${ic("neu")}Neu</button>`;
    }
    h += `<span class="sch-knopf-r"><button type="button" data-k="drehen" title="Brett drehen" aria-label="Brett drehen">${ic("drehen")}</button>`;
    h += `<button type="button" data-k="ton" title="Ton ein/aus" aria-label="Ton" aria-pressed="${ton}">${ic(ton ? "ton" : "still")}</button></span>`;
    k.innerHTML = h;
  }

  function uhren(){
    if (!sp || ansicht !== "spiel") return;
    const d = sp.d; if (!d.zt) return;
    root.querySelectorAll(".sch-uhr").forEach(el => { const r = rest(el.dataset.f); el.textContent = uhrText(r); el.classList.toggle("knapp", r != null && r < 20000); });
    if (d.s === "laeuft" && d.z.length >= 2){
      const f = sp.chess.turn(), r = rest(f);
      if (r != null && r < -700 && Date.now() - sp.anspruch > 2500 && ichFarbe()){
        sp.anspruch = Date.now();
        const sieger = f === "w" ? "b" : "w";
        schreiben({ s: "ende", e: "zeit", g: genugMaterial(sieger) ? sieger : "=", ra: "" });
      }
    }
  }
  function genugMaterial(f){
    const fg = sp.chess.board().flat().filter(p => p && p.color === f && p.type !== "k").map(p => p.type);
    return !(fg.length === 0 || (fg.length === 1 && (fg[0] === "n" || fg[0] === "b")));
  }

  /* ---------- Bot ---------- */
  async function botZieht(){
    const mein = sp; sp.botDenkt = true; malen();
    const start = Date.now();
    const zug = await botRechnen(sp.chess.fen(), sp.d.lvl || 1);
    await new Promise(r => setTimeout(r, Math.max(0, 450 - (Date.now() - start))));
    if (sp !== mein || ansicht !== "spiel" || sp.d.s !== "laeuft"){ if (sp === mein) sp.botDenkt = false; return; }
    sp.botDenkt = false;
    if (!zug){ malen(); return; }
    ziehen(zug.slice(0, 2), zug.slice(2, 4), zug[4], true);
  }

  /* ---------- Knöpfe ---------- */
  let abspielTimer = 0;
  function blickSetzen(n){
    const max = sp.d.z.length;
    if (n == null || n >= max){ sp.blick = null; } else sp.blick = Math.max(0, n);
    sp.sel = null; malen();
  }
  function knopf(e){
    const z = e.target.closest("[data-zug]"); if (z){ stopAbspielen(); blickSetzen(+z.dataset.zug); return; }
    const b = e.target.closest("[data-k]"); if (!b || !sp) return;
    const k = b.dataset.k, d = sp.d, ich = ichFarbe(), x = ich === "w" ? "b" : "w";
    const jetzt = sp.blick == null ? d.z.length : sp.blick;
    if (k === "n-anfang"){ stopAbspielen(); blickSetzen(0); return; }
    if (k === "n-zurueck"){ stopAbspielen(); blickSetzen(jetzt - 1); return; }
    if (k === "n-vor"){ stopAbspielen(); blickSetzen(jetzt + 1); return; }
    if (k === "n-ende"){ stopAbspielen(); blickSetzen(null); return; }
    if (k === "n-play"){
      if (sp.abspielen){ stopAbspielen(); malen(); return; }
      sp.abspielen = true; if (sp.blick == null) sp.blick = 0; malen();
      abspielTimer = setInterval(() => { if (!sp || sp.blick == null){ stopAbspielen(); if (sp) malen(); return; } const m = sp.d.z.length; blickSetzen(sp.blick + 1); if (sp.blick == null || sp.blick >= m) stopAbspielen(); }, 900);
      return;
    }
    if (k === "chat"){ const box = panel.querySelector(".sch-chat"); const zu = box.classList.toggle("zu"); b.setAttribute("aria-expanded", !zu); if (!zu) box.querySelector(".sch-neu").hidden = true; return; }
    if (k === "drehen"){ sp.gedreht = !sp.gedreht; sp.sel = null; malen(); return; }
    if (k === "ton"){ LS.set("schach.ton", !LS.get("schach.ton", true)); malenKnoepfe(); return; }
    if (k === "menu"){ stopAbspielen(); zeige("menu"); return; }
    if (k === "ansehen"){ sp.infoZu = true; malenStatus(); return; }
    if (k === "aufgeben" || k === "abbruch"){
      if (sp.bestaetige !== k){ sp.bestaetige = k; malenKnoepfe(); setTimeout(() => { if (sp && sp.bestaetige === k){ sp.bestaetige = ""; malenKnoepfe(); } }, 3500); return; }
      sp.bestaetige = "";
      schreiben(k === "aufgeben" ? { s: "ende", e: "aufgabe", g: x, ra: "" } : { s: "ende", e: "abbruch", g: "=", ra: "" });
      return;
    }
    if (k === "remis"){ schreiben({ ra: ich }); hinweis("Remis angeboten."); return; }
    if (k === "remis-ja"){ schreiben({ s: "ende", e: "remis", g: "=", ra: "" }); return; }
    if (k === "remis-nein"){ schreiben({ ra: "" }); return; }
    if (k === "lokal-zurueck"){
      if (sp.botDenkt) return;
      const weg = sp.art === "bot" ? (sp.chess.turn() === d.ich ? 2 : 1) : 1;
      d.z = d.z.slice(0, Math.max(0, d.z.length - weg)); if (sp.art === "bot") d.hilfe = true;
      sp.chess = new Chess(); sp.sel = null; sp.blick = null; LS.set(sp.art === "bot" ? "schach.bot" : "schach.lokal", d); zeigeSpiel(); return;
    }
    if (k === "lokal-neu"){ LS.weg("schach.lokal"); lokalePartie("lokal"); return; }
    if (k === "bot-neu"){ lokalePartie("bot"); return; }
    if (k === "revanche"){ revanche(); return; }
    if (k === "revanche-an"){ revancheAnnehmen(); return; }
  }
  function stopAbspielen(){ clearInterval(abspielTimer); abspielTimer = 0; if (sp) sp.abspielen = false; }

  async function revanche(){
    const d = sp.d, ich = ichFarbe(); if (!ich || d.rv) return;
    const neu = ich === "w" ? "b" : "w", gegner = ich === "w" ? d.b : d.w;
    try{
      sp.rvVonMir = true;
      const code = await netz.erstellen({ name: nameVon(ich), farbe: neu, zt: d.zt, zi: d.zi, offen: false, ort: ORT, nur: gegner });
      await netz.schreiben(d.code, { rv: code });
      merken(code); oeffnePartie(code);
    }catch(e){ sp.rvVonMir = false; console.warn(e); hinweis(fehlerText(e), "f"); }
  }
  async function revancheAnnehmen(){
    const d = sp.d, ich = ichFarbe(); if (!d.rv) return;
    try{
      const r = await netz.holen(d.rv);
      if (r && r.s === "wartet" && r.w !== uid && r.b !== uid) await netz.beitreten(d.rv, nameVon(ich));
      merken(d.rv); oeffnePartie(d.rv);
    }catch(e){ console.warn(e); hinweis(fehlerText(e), "f"); }
  }

  /* ---------- Ziehen mit Maus, Finger und Antippen ---------- */
  const darfZiehen = () => {
    const d = sp?.d; if (!d || ansicht !== "spiel" || sp.blick != null) return false;
    if (sp.art === "replay" || d.s !== "laeuft" || sp.ungueltig || sp.promo || sp.botDenkt) return false;
    return sp.chess.turn() === ichFarbe();
  };
  const feldBei = (x, y) => { const el = document.elementFromPoint(x, y)?.closest?.(".sch-f"); return el && brett.contains(el) ? el.dataset.q : null; };

  brett.addEventListener("contextmenu", e => e.preventDefault());
  brett.addEventListener("pointerdown", e => {
    if (e.button > 0 || !sp || ansicht !== "spiel") return;
    const q = e.target.closest(".sch-f")?.dataset.q; if (!q) return;
    if (sp.blick != null){ blickSetzen(null); return; }
    e.preventDefault();
    audio && audio.state === "suspended" && audio.resume();
    const ch = sp.chess;
    if (sp.sel && sp.sel !== q && darfZiehen() && ch.moves({ square: sp.sel, verbose: true }).some(m => m.to === q)){ versuche(sp.sel, q); return; }
    const p = ch.get(q);
    if (p && darfZiehen() && p.color === ch.turn()){
      const war = sp.sel === q; sp.sel = q;
      sp.drag = { von: q, war, x0: e.clientX, y0: e.clientY, bewegt: false, id: e.pointerId, geist: null };
      malen();
      addEventListener("pointermove", bewegen, { passive: false });
      addEventListener("pointerup", loslassen);
      addEventListener("pointercancel", abbrechen);
    } else { sp.sel = null; malen(); }
  });
  function bewegen(e){
    const g = sp?.drag; if (!g || e.pointerId !== g.id) return;
    e.preventDefault();
    if (!g.bewegt && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 5) return;
    if (!g.bewegt){
      g.bewegt = true;
      const quelle = brett.querySelector(`.sch-f[data-q="${g.von}"]`), r = quelle.getBoundingClientRect();
      g.geist = document.createElement("div"); g.geist.className = "sch-geist"; g.geist.style.width = g.geist.style.height = r.width + "px";
      g.geist.innerHTML = quelle.querySelector(".sch-fig")?.outerHTML || ""; document.body.appendChild(g.geist); g.gr = r.width;
      malen();
    }
    g.geist.style.transform = `translate(${e.clientX - g.gr / 2}px, ${e.clientY - g.gr / 2}px) scale(1.1)`;
    const q = feldBei(e.clientX, e.clientY);
    brett.querySelectorAll(".sch-f.ueber").forEach(x => x.classList.remove("ueber"));
    if (q) brett.querySelector(`.sch-f[data-q="${q}"]`)?.classList.add("ueber");
  }
  function dragEnde(){
    removeEventListener("pointermove", bewegen); removeEventListener("pointerup", loslassen); removeEventListener("pointercancel", abbrechen);
    if (sp?.drag?.geist) sp.drag.geist.remove();
    brett.querySelectorAll(".sch-f.ueber").forEach(x => x.classList.remove("ueber"));
  }
  function loslassen(e){
    const g = sp?.drag; if (!g || e.pointerId !== g.id) return;
    dragEnde(); sp.drag = null;
    if (g.bewegt){
      const q = feldBei(e.clientX, e.clientY);
      if (q && q !== g.von && sp.chess.moves({ square: g.von, verbose: true }).some(m => m.to === q)){ versuche(g.von, q); return; }
      if (q !== g.von) sp.sel = null;
    } else if (g.war) sp.sel = null;
    malen();
  }
  function abbrechen(){ dragEnde(); if (sp){ sp.drag = null; malen(); } }

  function versuche(von, nach){
    const moves = sp.chess.moves({ square: von, verbose: true }).filter(m => m.to === nach);
    if (!moves.length) return;
    if (moves.some(m => m.promotion)){ waehleFigur(von, nach); return; }
    ziehen(von, nach);
  }
  function waehleFigur(von, nach){
    const f = sp.chess.turn(), rahmen = $(".sch-brett-rahmen");
    sp.promo = { von, nach };
    const box = document.createElement("div"); box.className = "sch-promo"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Bauer umwandeln");
    box.innerHTML = `<div class="sch-promo-k"><b>Dein Bauer wird zu …</b><div>${["q", "r", "b", "n"].map(t => `<button type="button" data-t="${t}" aria-label="${NAME[t]}">${fig(f, t)}<span>${NAME[t]}</span></button>`).join("")}</div><button type="button" class="sch-b2" data-t="">Doch nicht</button></div>`;
    rahmen.appendChild(box);
    box.addEventListener("click", e => {
      const b = e.target.closest("button[data-t]"); if (!b) return;
      box.remove(); sp.promo = null;
      if (b.dataset.t) ziehen(von, nach, b.dataset.t); else { sp.sel = null; malen(); }
    });
    box.querySelector("button").focus();
  }

  function ziehen(von, nach, promo, vomBot){
    const d = sp.d, wer = sp.chess.turn();
    const voll = new Chess(); for (const m of sp.chess.history({ verbose: true })) voll.move(m.san);
    let m;
    try{ m = voll.move({ from: von, to: nach, promotion: promo }); }catch(e){ return; }
    const patch = { z: [...d.z, uciZug(m)], lt: "SERVER" };
    if (d.ra && d.ra !== wer) patch.ra = "";
    if (d.zt && d.z.length >= 2){
      const r = d["t" + wer] - Math.max(0, (sp.online ? netz.jetzt() : Date.now()) - d.lt);
      patch["t" + wer] = Math.max(0, Math.round(r)) + d.zi;
    }
    if (voll.isCheckmate()) Object.assign(patch, { s: "ende", e: "matt", g: wer });
    else if (voll.isStalemate()) Object.assign(patch, { s: "ende", e: "patt", g: "=" });
    else if (voll.isInsufficientMaterial()) Object.assign(patch, { s: "ende", e: "material", g: "=" });
    else if (voll.isThreefoldRepetition()) Object.assign(patch, { s: "ende", e: "stellung", g: "=" });
    else if (voll.isDrawByFiftyMoves()) Object.assign(patch, { s: "ende", e: "50", g: "=" });
    if (patch.s === "ende") patch.ra = "";
    sp.sel = null; sp.eigenerKlick = true;
    klick(!!m.captured);
    if (!sp.online){ schreiben(patch); return; }
    sp.d = Object.assign({}, d, patch, { lt: netz.jetzt() });
    if (sp.rtc){ const p = { code: d.code, z: patch.z }; for (const k of ["tw", "tb", "ra"]) if (k in patch) p[k] = patch[k]; sp.rtc.senden(p); }
    zeigeSpiel();
    schreiben(patch);
    void vomBot;
  }

  /* Tastatur: Pfeile blättern durch die Züge, Escape hebt die Auswahl auf */
  const tasten = e => {
    if (!sp || ansicht !== "spiel" || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) return;
    if (!root.isConnected) return;
    const jetzt = sp.blick == null ? sp.d.z.length : sp.blick;
    if (e.key === "ArrowLeft"){ e.preventDefault(); blickSetzen(jetzt - 1); }
    else if (e.key === "ArrowRight"){ e.preventDefault(); blickSetzen(jetzt + 1); }
    else if (e.key === "Escape" && sp.sel){ sp.sel = null; malen(); }
  };
  addEventListener("keydown", tasten);

  const weg = () => { if (sp?.online && sp.d?.s === "wartet" && (sp.d.w === uid || sp.d.b === uid) && sp.d.lw) netz.schreiben(sp.d.code, { lw: "WEG" }).catch(() => {}); };
  addEventListener("pagehide", weg);

  /* Einstieg: /schach/#CODE öffnet die Partie */
  const h = kinder ? "" : location.hash.slice(1).toUpperCase();
  if (netz.codeOk(h)) oeffnePartie(h); else zeige(opt.start === "laden" ? "laden" : "menu");
  const hashWechsel = () => { const c = location.hash.slice(1).toUpperCase(); if (netz.codeOk(c) && c !== sp?.code) oeffnePartie(c); };
  if (!kinder) addEventListener("hashchange", hashWechsel);

  return {
    schliessen(){ aufraeumen(); stopAbspielen(); dragEnde(); weg(); removeEventListener("pagehide", weg); removeEventListener("keydown", tasten); removeEventListener("hashchange", hashWechsel); root.innerHTML = ""; },
    zurueck(){ if (ansicht === "menu") return false; const z = panel.querySelector(".sch-zur, #schAbbrechen"); if (z){ z.click(); return true; } zeige("menu"); return true; }
  };
}

/* Im Schülerbereich: als Fenster über der Seite öffnen (ohne Links nach draussen) */
let fenster = null;
export function oeffnenFenster(opt = {}){
  if (fenster) return;
  const ov = document.createElement("div");
  ov.className = "sch-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Schach");
  ov.innerHTML = `<div class="sch-ov-kopf"><button type="button" class="sch-ov-zu" data-ovzu><span class="sch-ic" aria-hidden="true">${ICON.links}</span>Zurück</button><b>Schach</b></div><div class="sch-ov-inhalt"></div>`;
  document.body.appendChild(ov); document.body.classList.add("sch-ov-offen");
  fenster = { ov, app: null };
  ov.querySelector("[data-ovzu]").addEventListener("click", zurueckFenster);
  const los = () => { if (fenster && fenster.ov === ov && !fenster.app) fenster.app = starten(ov.querySelector(".sch-ov-inhalt"), { kinder: true, start: opt.start }); };
  /* vorher(ov, weiter, abbruch): z. B. Passwort im Schülerbereich */
  if (opt.vorher) opt.vorher(ov, los, () => setTimeout(schliessenFenster, 0)); else los();
}
export function zurueckFenster(){ if (!fenster) return; if (!fenster.app || !fenster.app.zurueck()) schliessenFenster(); }
export function schliessenFenster(){
  if (!fenster) return;
  fenster.app && fenster.app.schliessen(); fenster.ov.remove(); fenster = null;
  document.body.classList.remove("sch-ov-offen");
  document.dispatchEvent(new CustomEvent("schach-zu"));
}
export const fensterOffen = () => !!fenster;
