/* Kopfrechnen-Rennen im Schülerbereich (Pipo 17.12.2026: «Kopfrechnen-Rennen, online gegen die Klasse, Rangliste, Sterne»;
   «mit Biber-Sprung-Vibes, aber etwas Neues, mit so abartig viel Merch und Welten», kein Weihnachtsthema).
   - Solo: 3 Etappen gegen 3 Tiere, jede richtige Antwort fährt ein Stück weiter. Schnell = Turbo, 5 richtig in Folge = Super-Turbo.
   - Online: bis 8 Kinder im gleichen Rennen (Code), alle bekommen dieselben Aufgaben (gleicher Seed). Rangliste kopfRang.
   - Taler verdienen und im Laden Fahrzeuge, Hüte, Brillen, Kleider, Spuren, Welten und Tiere kaufen (rennen-merch.js).
   - Sterne aus Übungen (sterne.js, wie im Schach) lassen sich gegen Taler tauschen; das Rennen gibt selbst Sterne pro Thema/Stufe.
   Aufgaben: kopfrechnen-aufgaben.js (gemeinsam mit den Übungsprüfungen «Kopfrechnen»).
   Speicher pro Gerät: localStorage schueler.rennen. Firestore: kopfrennen/{Code}, kopfRang/{uid} (Regeln in firestore.rules).
   window.KopfRennen = { open, close, offen, bild } */
"use strict";
(function(){
  const M = () => window.RennMerch, A = () => window.KopfAufgaben;
  const KEY = "schueler.rennen";
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sauber = n => String(n || "").replace(/[<>"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
  const laden = () => { try{ return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; }catch(e){ return {}; } };
  let P = laden();
  const speichern = () => { try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} };
  function pruefen(){
    P.taler = Math.max(0, Math.round(+P.taler || 0));
    P.hab = P.hab && typeof P.hab === "object" ? P.hab : {};
    P.a = Object.assign({}, M().START, P.a || {});
    for (const k of Object.keys(M().START)) if (P.a[k] && !hat(k, P.a[k])) P.a[k] = M().START[k];
    P.sterne = P.sterne && typeof P.sterne === "object" ? P.sterne : {};
    P.best = P.best && typeof P.best === "object" ? P.best : {};
    P.thema = P.thema || "einmaleins"; P.stufe = [1, 2, 3].includes(P.stufe) ? P.stufe : 1;
  }
  const hat = (slot, id) => { const x = M().sache(slot, id); return !!x && (x.ab === 0 || !!P.hab[slot + ":" + id]); };

  /* ---------- Einstellungen ---------- */
  const N_SOLO = 10, ETAPPEN = 3, N_ONLINE = 12, MAX_ONLINE = 8, LIMIT_ONLINE = 4 * 60000;
  const TURBO_MS = 5000;                        /* schneller als 5 s = Turbo */
  const STUFE = [null,
    { name: "Leicht", bot: [9.5, 8, 6.8] },      /* Sekunden pro Aufgabe der drei Gegner */
    { name: "Mittel", bot: [7.2, 6, 5] },
    { name: "Schwer", bot: [5.6, 4.6, 3.8] }];
  const ETAPPE_TALER = [12, 8, 5, 3];
  /* Pipo 18.12.2026: Online-Modus für den Moment ausgeschaltet, weil er zu viele Daten braucht (Firestore-Tageslimit).
     Wieder einschalten: ONLINE_AUS = false. Solo, Laden und Tauschen laufen ohne Datenbank. */
  const ONLINE_AUS = true, AUS_TEXT = "Online-Rennen und Rangliste sind im Moment pausiert, weil sie zu viele Daten brauchen.";
  const ONLINE_TALER = [20, 14, 10, 7, 5, 4, 3, 2];
  const TAUSCH = 25;                            /* 1 Stern = 25 Taler */
  const KAUF = 100;                             /* Pipo 17.12.: 100 Taler = 1 Stern (teurer als umgekehrt, sonst könnte man hin und her tauschen) */
  const ETAPPE_NAME = ["Start", "Mitte", "Finale"];

  let ov = null, inhalt = null, G = null, ansicht = "menu", netzMod = null, sterneMod = null;
  const sterneM = () => sterneMod ||= import("../schach/sterne.js?v=11");
  const $ = s => ov && ov.querySelector(s);
  const themen = () => (A() ? A().THEMEN : []).filter(t => !t.komma || true);
  const themaName = id => id === "gemischt" ? "Gemischt" : ((A()?.THEMEN || []).find(t => t.id === id) || {}).name || id;
  const taler = n => `<span class="kr-taler"><i aria-hidden="true"></i>${n}</span>`;
  const sternKey = (th, st) => th + "-" + st;

  /* ---------- Overlay ---------- */
  function open(opt = {}){
    if (ov) return;
    P = laden(); pruefen();
    ov = document.createElement("div");
    ov.className = "kr"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Kopfrechnen-Rennen");
    ov.innerHTML = `<div class="kr-kopf"><button type="button" class="kr-zu" data-act="zurueck" aria-label="Zurück">‹ Zurück</button><b>Kopfrechnen-Rennen</b><span class="kr-kasse" data-kasse></span></div><div class="kr-inhalt"></div>`;
    document.body.appendChild(ov); document.body.classList.add("kr-offen");
    inhalt = ov.querySelector(".kr-inhalt");
    ov.addEventListener("click", klick);
    ov.addEventListener("input", e => { if (e.target.matches("[data-name]")){ P.name = sauber(e.target.value); speichern(); } });
    addEventListener("keydown", taste, true);
    const los = () => zeige(opt.start || "menu");
    if (opt.vorher) opt.vorher(ov, los, () => setTimeout(close, 0)); else los();
  }
  function close(){
    if (!ov) return;
    aufraeumen(); removeEventListener("keydown", taste, true);
    ov.remove(); ov = null; inhalt = null; document.body.classList.remove("kr-offen");
    document.dispatchEvent(new CustomEvent("rennen-zu"));
  }
  function zurueck(){
    if (!ov) return;
    const pw = ov.querySelector(".sp-pw [data-sp-zu]"); if (pw){ pw.click(); return; }
    if (ansicht === "menu"){ close(); return; }
    if (ansicht === "rennen" || ansicht === "warten"){ if (!$(".kr-frage-ab")) frageAbbrechen(); return; }
    zeige(ansicht === "thema" && G && G.online ? "online" : "menu");
  }
  function aufraeumen(){
    if (G){ G.aus = true; cancelAnimationFrame(G.raf); clearInterval(G.uhr); clearTimeout(G.sendT); G.beob && G.beob(); G.halten && clearInterval(G.halten); }
    if (listeAus){ listeAus(); listeAus = null; }
  }
  function kasse(){ const k = $("[data-kasse]"); if (k) k.innerHTML = taler(P.taler); }

  /* ---------- Ansichten ---------- */
  function zeige(a, x){
    if (!ov) return;
    if (a !== "rennen" && a !== "warten" && a !== "etappe"){ if (G){ aufraeumen(); G = null; } }
    if (a !== "online" && listeAus){ listeAus(); listeAus = null; }
    if (ONLINE_AUS && (a === "online" || a === "rang" || (a === "thema" && x === "online"))) a = "menu";
    ansicht = a; ov.dataset.ansicht = a;
    ov.style.setProperty("--welt", M().weltBild(P.a.welt));
    ({ menu, thema, laden: ladenZeigen, online, rang, ziel, tausch }[a] || menu)(x);
    kasse(); inhalt.scrollTop = 0;
  }

  function menu(){
    const best = Object.entries(P.sterne).filter(([k]) => !k.startsWith("o:")).reduce((s, [, n]) => s + n, 0), von = themen().length * 3 * 3;
    inhalt.innerHTML = `<div class="kr-menu">
      <div class="kr-buehne"><div class="kr-buehne-fig">${M().figur(P.a)}</div><div class="kr-spur-vorschau">${M().spurTeile(P.a.spur, 7)}</div></div>
      <div class="kr-titel"><h2>Kopfrechnen-Rennen</h2><p>Rechne schnell und richtig, dann fährst du allen davon!</p></div>
      <div class="kr-knoepfe">
        <button class="kr-gross kr-solo" data-act="solo"><span class="kr-gi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/></svg></span><b>Solo-Rennen</b><small>3 Etappen gegen die Tiere</small></button>
        <button class="kr-gross kr-online${ONLINE_AUS ? " kr-aus" : ""}" data-act="online"${ONLINE_AUS ? " disabled" : ""}><span class="kr-gi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/> <path d="M2 12h20"/></svg></span><b>Online-Rennen</b><small>${ONLINE_AUS ? "im Moment pausiert" : "gegen deine Klasse"}</small></button>
        <button class="kr-gross kr-laden" data-act="laden"><span class="kr-gi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 10a4 4 0 0 1-8 0"/> <path d="M3.103 6.034h17.794"/> <path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/></svg></span><b>Laden</b><small>${M().SACHEN.filter(x => x.ab > 0 && x.slot !== "welt").length} Sachen und ${M().WELTEN.length} Welten</small></button>
        <button class="kr-gross kr-rang${ONLINE_AUS ? " kr-aus" : ""}" data-act="rang"${ONLINE_AUS ? " disabled" : ""}><span class="kr-gi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/> <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/> <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/> <path d="M4 22h16"/> <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/> <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/></svg></span><b>Rangliste</b><small>${ONLINE_AUS ? "im Moment pausiert" : "die schnellsten Rechner"}</small></button>
      </div>
      ${ONLINE_AUS ? `<p class="kr-pause">${AUS_TEXT}</p>` : ""}
      <p class="kr-klein">Deine Rennsterne: ★ ${best} von ${von} · <button class="kr-link" data-act="tausch">Sterne und Taler tauschen</button></p>
      ${window.Mitnehmen ? `<div class="kr-mit">${Mitnehmen.knopf()}</div>` : ""}
    </div>`;
  }

  function thema(modus){
    const T = themen();
    if (!G || G.modusWahl !== modus) G = { modusWahl: modus, online: modus === "online" };
    const st = P.stufe, th = P.thema;
    const sterne = id => { const n = P.sterne[sternKey(id, st)] || 0; return `<span class="kr-st">${"★".repeat(n)}${"☆".repeat(3 - n)}</span>`; };
    inhalt.innerHTML = `<div class="kr-thema">
      <h2>${modus === "online" ? "Neues Online-Rennen" : "Solo-Rennen"}</h2>
      <p class="kr-klein">Was willst du rechnen?</p>
      <div class="kr-stufen" role="radiogroup" aria-label="Stufe">${[1, 2, 3].map(s => `<button role="radio" aria-checked="${s === st}" data-stufe="${s}">${"★".repeat(s)} ${STUFE[s].name}</button>`).join("")}</div>
      <div class="kr-themen">${T.map(t => `<button class="kr-th${t.id === th ? " an" : ""}" data-th="${t.id}"><b>${E(t.kurz)}</b><span>${E(t.name)}</span>${modus === "solo" ? sterne(t.id) : ""}</button>`).join("")}
        <button class="kr-th${th === "gemischt" ? " an" : ""}" data-th="gemischt"><b>?!</b><span>Gemischt</span>${modus === "solo" ? sterne("gemischt") : ""}</button></div>
      ${modus === "solo" && P.best[sternKey(th, st)] ? `<p class="kr-klein">Dein Rekord: ${zeitText(P.best[sternKey(th, st)])}</p>` : ""}
      <button class="kr-los" data-act="${modus === "online" ? "erstellen" : "start"}">${modus === "online" ? "Rennen erstellen" : "Los geht's!"}</button>
    </div>`;
  }
  const zeitText = ms => { const s = Math.round(ms / 100) / 10; return s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")} Min.` : `${s.toFixed(1).replace(".", ",")} s`; };

  /* ---------- Laden ---------- */
  let ladenSlot = "fz";
  function ladenZeigen(slot){
    if (slot) ladenSlot = slot;
    const S = M().SACHEN.filter(x => x.slot === ladenSlot);
    const optional = ["kopf", "augen", "hals", "shirt", "hand"].includes(ladenSlot);
    inhalt.innerHTML = `<div class="kr-laden">
      <div class="kr-laden-kopf"><div class="kr-laden-fig" style="background-image:${M().weltBild(P.a.welt)}">${M().figur(P.a)}</div>
        <p>Du hast ${taler(P.taler)}<br><small>Taler gibt es für jede richtige Antwort.</small></p></div>
      <div class="kr-tabs" role="tablist">${M().SLOTS.map(s => `<button role="tab" aria-selected="${s.id === ladenSlot}" data-slot="${s.id}">${E(s.name)}</button>`).join("")}</div>
      <ul class="kr-sachen">${optional ? `<li class="${!P.a[ladenSlot] ? "an" : ""}"><span class="kr-sv-leer">–</span><b>Ohne</b>${!P.a[ladenSlot] ? `<span class="kr-an">an</span>` : `<button data-anziehen="">Ausziehen</button>`}</li>` : ""}
        ${S.map(x => { const h = hat(x.slot, x.id), an = P.a[x.slot] === x.id, kann = P.taler >= x.ab;
          return `<li class="${an ? "an" : ""}${h ? "" : " zu"}"><span class="kr-v">${M().vorschau(x)}</span><b>${E(x.name)}</b>
            ${an ? `<span class="kr-an">an</span>` : h ? `<button data-anziehen="${x.id}">${x.slot === "welt" ? "Hinfahren" : x.slot === "tier" ? "Wählen" : "Anziehen"}</button>`
              : `<button data-kaufen="${x.id}" ${kann ? "" : "disabled"}>${taler(x.ab)}</button>`}</li>`; }).join("")}</ul>
    </div>`;
  }
  function kaufen(id){
    const x = M().sache(ladenSlot, id); if (!x || hat(ladenSlot, id) || P.taler < x.ab) return;
    P.taler -= x.ab; P.hab[ladenSlot + ":" + id] = 1; P.a[ladenSlot] = id; speichern();
    hinweis(`«${x.name}» gehört jetzt dir!`); ladenZeigen();
  }

  /* ---------- Sterne tauschen (Sterne aus Übungsprüfungen und Spielen, gleiche Kasse wie im Schach) ---------- */
  function tausch(){
    inhalt.innerHTML = `<div class="kr-tausch"><h2>Sterne und Taler tauschen</h2>
      <p>Sterne sammelst du bei den Übungsprüfungen, in den Spielen und im Schach. Mit Sternen kaufst du im Schach Bretter und Figuren.</p>
      <h3>Taler → Sterne</h3><p class="kr-gross-zahl">${taler(KAUF)} = 1 ★</p>
      <div class="kr-tausch-k">${[1, 5, 10].map(n => `<button data-kauf="${n}" ${P.taler < n * KAUF ? "disabled" : ""}>${n} ★ für ${n * KAUF} Taler</button>`).join("")}</div>
      <h3>Sterne → Taler</h3><p class="kr-gross-zahl">1 ★ = ${taler(TAUSCH)}</p>
      <div class="kr-tausch-k"><button data-tausch="1">1 ★ tauschen</button><button data-tausch="5">5 ★ tauschen</button><button data-tausch="10">10 ★ tauschen</button></div>
      <p data-guthaben class="kr-klein">…</p></div>`;
    sterneM().then(m => { const g = $("[data-guthaben]"); if (g) g.textContent = `Du hast ★ ${m.guthaben()} Sterne und ${P.taler} Taler.`;
      ov.querySelectorAll("[data-tausch]").forEach(b => { b.disabled = m.guthaben() < +b.dataset.tausch; }); }).catch(() => {});
  }
  async function tauschen(n){
    try{ const m = await sterneM(); if (!m.ausgeben(n)) return; P.taler += n * TAUSCH; speichern(); hinweis(`+${n * TAUSCH} Taler!`); tausch(); kasse(); }catch(e){}
  }
  /* Gekaufte Sterne zählen in sterne.js (schueler.rennen.kauf) und damit auch im Schach */
  function sterneKaufen(n){
    if (P.taler < n * KAUF) return;
    P.taler -= n * KAUF; P.kauf = Math.max(0, Math.round(+P.kauf || 0)) + n; speichern();
    hinweis(`+${n} ★! Die Sterne kannst du auch im Schach ausgeben.`); tausch(); kasse();
  }

  /* ---------- Rennen (Solo und Online) ---------- */
  function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function soloStart(){
    const geg = M().GEGNER.slice().sort(() => Math.random() - .5).slice(0, 3);
    G = { online: false, thema: P.thema, stufe: P.stufe, etappe: 0, n: N_SOLO, geg, taler: 0, gesamt: 0, plaetze: [], zeit: 0, richtig: 0, falsch: 0, wieder: [] };
    etappeStart();
  }
  function etappeStart(){
    const st = STUFE[G.stufe];
    G.racer = G.geg.map((g, i) => ({ id: "b" + i, name: g.name, a: g.a, p: 0,
      tempo: st.bot[i] * 1000 * (1 - .07 * G.etappe), next: 0 })).concat([{ id: "ich", name: P.name || "Du", a: P.a, p: 0, ich: true }]);
    G.fertig = []; G.streak = 0; G.zaehler = 0;
    rennenZeigen();
    countdown(() => { const t = performance.now(); G.t0 = t; G.racer.forEach(r => { if (r.tempo) r.next = t + botZeit(r); }); G.raf = requestAnimationFrame(tick); neueAufgabe(); });
  }
  const botZeit = r => r.tempo * (.7 + Math.random() * .6) + (Math.random() < .12 ? 1800 : 0);   /* manchmal überlegt ein Tier länger */
  function tick(t){
    if (!G || G.aus) return;
    if (!G.online){
      for (const r of G.racer){
        if (!r.tempo || r.p >= G.n || t < r.next) continue;
        r.p++; r.next = t + botZeit(r); spurStoss(r);
        if (r.p >= G.n) G.fertig.push(r.id);
      }
    }
    zeit(t); malen();
    G.raf = requestAnimationFrame(tick);
  }
  function zeit(t){ const z = $("[data-zeit]"); if (z && G.t0 && !G.ichFertig && !(G.d && G.d.z1)) z.textContent = zeitText((t || performance.now()) - G.t0); }

  function rennenZeigen(){
    ansicht = "rennen"; ov.dataset.ansicht = "rennen";
    G.komma = !!(A()?.THEMEN.find(t => t.id === G.thema) || {}).komma;
    const titel = G.online ? `Online · ${E(themaName(G.thema))}` : `Etappe ${G.etappe + 1} von ${ETAPPEN} · ${ETAPPE_NAME[G.etappe]}`;
    inhalt.innerHTML = `<div class="kr-rennen">
      <div class="kr-leiste"><span>${titel}</span><span data-zeit>0,0 s</span><span data-spieltaler>${taler(G.taler)}</span></div>
      <div class="kr-bahn" style="--n:${G.racer.length};--boden:${M().welt(P.a.welt).boden}">
        <div class="kr-strasse"><div class="kr-ziel" aria-hidden="true"></div>
        ${G.racer.map((r, i) => `<div class="kr-spurbahn${r.ich ? " ich" : ""}" style="--i:${i}"><div class="kr-fahrer" data-r="${E(r.id)}" style="--p:0">
          <div class="kr-trail"></div>${M().figur(r.ich ? P.a : r.a)}<span class="kr-name">${E(r.name)}</span><span class="kr-platz" hidden></span></div></div>`).join("")}
      </div></div>
      <div class="kr-aufgabe" aria-live="polite"><div class="kr-frage" data-frage>Gleich geht's los …</div>
        <div class="kr-eingabe"><span data-ein></span><button class="kr-ok" data-act="ok" aria-label="Prüfen">✓</button></div>
        <div class="kr-meldung" data-meldung></div></div>
      <div class="kr-pad">${["7", "8", "9", "4", "5", "6", "1", "2", "3", G.komma ? "," : "", "0", "⌫"].map(k => k ? `<button data-k="${k}">${k}</button>` : `<span></span>`).join("")}</div>
    </div>`;
    malen();
  }
  function countdown(los){
    const b = $(".kr-bahn"); if (!b) return;
    b.insertAdjacentHTML("beforeend", `<div class="kr-count" aria-live="assertive"></div>`);
    const c = b.querySelector(".kr-count"); let n = 3;
    const schritt = () => { if (!G || G.aus) return; if (n === 0){ c.textContent = "Los!"; c.classList.add("los"); setTimeout(() => c.remove(), 700); los(); return; }
      c.textContent = n; c.classList.remove("puls"); void c.offsetWidth; c.classList.add("puls"); n--; setTimeout(schritt, 800); };
    schritt();
  }
  function malen(){
    if (!G || !G.racer) return;
    for (const r of G.racer){
      const el = ov.querySelector(`.kr-fahrer[data-r="${CSS.escape(r.id)}"]`); if (!el) continue;
      el.style.setProperty("--p", Math.min(1, r.p / G.n));
      const pl = G.fertig.indexOf(r.id), b = el.querySelector(".kr-platz");
      if (pl >= 0){ b.hidden = false; b.textContent = pl + 1 + "."; }
    }
  }
  function spurStoss(r){
    const el = ov && ov.querySelector(`.kr-fahrer[data-r="${CSS.escape(r.id)}"] .kr-trail`); if (!el) return;
    const spur = r.ich ? P.a.spur : (r.a && r.a.spur) || "staub";
    el.innerHTML = M().spurTeile(spur, 6); el.classList.remove("an"); void el.offsetWidth; el.classList.add("an");
  }

  function neueAufgabe(){
    if (!G || G.ichFertig) return;
    let auf;
    if (G.online){ auf = G.liste[G.idx++] || A().neu(G.thema, G.stufe, G.rng); }
    else if (G.wieder.length && G.wieder[0].ab <= G.zaehler){ auf = G.wieder.shift().auf; auf.nochmal = 1; }
    else auf = A().neu(G.thema, G.stufe);
    G.zaehler++;
    G.auf = Object.assign({}, auf, { gold: !G.online && !auf.nochmal && Math.random() < .12 });
    G.ein = ""; G.seit = performance.now();
    const f = $("[data-frage]");
    f.innerHTML = `${G.auf.gold ? `<span class="kr-gold">Goldaufgabe +5</span>` : ""}${G.auf.nochmal ? `<span class="kr-nochmal">Nochmal</span>` : ""}${E(G.auf.f)}${/\?/.test(G.auf.f) ? "" : " ="}`;
    f.classList.remove("neu"); void f.offsetWidth; f.classList.add("neu");
    eingabeMalen();
  }
  function eingabeMalen(){ const e = $("[data-ein]"); if (e) e.textContent = G.ein || "\u00a0"; }
  function tippen(k){
    if (!G || !G.auf || G.ichFertig || performance.now() < (G.sperre || 0)) return;
    if (k === "⌫") G.ein = G.ein.slice(0, -1);
    else if (k === ","){ if (G.komma && !G.ein.includes(",")) G.ein += G.ein ? "," : "0,"; }
    else if (G.ein.length < 9) G.ein = (G.ein === "0" ? "" : G.ein) + k;
    eingabeMalen();
  }
  function pruefenAntwort(){
    if (!G || !G.auf || G.ichFertig || !G.ein || performance.now() < (G.sperre || 0)) return;
    const ich = G.racer.find(r => r.ich), dauer = performance.now() - G.seit, m = $("[data-meldung]");
    const ok = A().richtig(G.ein.replace(",", "."), G.auf.a);
    const fahrer = ov.querySelector('.kr-fahrer[data-r="ich"]');
    if (ok){
      ich.p++; G.richtig++; G.streak++;
      let t = dauer < TURBO_MS ? 2 : 1, text = dauer < TURBO_MS ? "Turbo! +2" : "Richtig! +1";
      if (G.auf.gold){ t += 5; text = `Gold! +${t}`; }
      if (G.streak > 0 && G.streak % 5 === 0){ t += 5; text = `Super-Turbo! +${t}`; fahrer?.classList.add("superturbo"); setTimeout(() => fahrer?.classList.remove("superturbo"), 1400); }
      G.taler += t; spurStoss(ich);
      m.textContent = text; m.className = "kr-meldung gut";
      fahrer?.classList.remove("turbo"); void fahrer?.offsetWidth; if (dauer < TURBO_MS) fahrer?.classList.add("turbo");
      $("[data-spieltaler]").innerHTML = taler(G.taler);
      if (G.online) senden();
      if (ich.p >= G.n){ ichImZiel(); return; }
      neueAufgabe();
    } else {
      G.falsch++; G.streak = 0;
      m.innerHTML = `Oh! ${E(G.auf.f.replace("?", "<b>" + A().zahl(G.auf.a) + "</b>")).replace(/&lt;(\/?)b&gt;/g, "<$1b>")}${/\?/.test(G.auf.f) ? "" : ` = <b>${E(A().zahl(G.auf.a))}</b>`}`;
      m.className = "kr-meldung falsch";
      fahrer?.classList.remove("schleudern"); void fahrer?.offsetWidth; fahrer?.classList.add("schleudern");
      if (!G.online) G.wieder.push({ auf: G.auf, ab: G.zaehler + 3 });
      if (G.online) senden();
      G.sperre = performance.now() + 1600;
      $(".kr-aufgabe").classList.add("gesperrt");
      setTimeout(() => { if (!G || G.aus) return; $(".kr-aufgabe")?.classList.remove("gesperrt"); neueAufgabe(); }, 1600);
    }
  }

  function ichImZiel(){
    G.ichFertig = true;
    const dauer = performance.now() - G.t0;
    if (G.online){ onlineZiel(dauer); return; }
    cancelAnimationFrame(G.raf);
    G.fertig.push("ich");
    const platz = G.fertig.indexOf("ich") + 1;
    G.plaetze.push(platz); G.zeit += dauer;
    const bonus = ETAPPE_TALER[platz - 1] || 0; G.taler += bonus;
    malen();
    setTimeout(() => etappeEnde(platz, bonus, dauer), 900);
  }
  function etappeEnde(platz, bonus, dauer){
    if (!G || G.aus) return;
    const letzte = G.etappe === ETAPPEN - 1;
    const b = $(".kr-bahn");
    b.insertAdjacentHTML("beforeend", `<div class="kr-etappe">
      <div class="kr-pokal p${platz}">${platz}.</div>
      <h3>${platz === 1 ? "Gewonnen!" : platz === 2 ? "Super, Zweite/r!" : platz === 3 ? "Dritter Platz!" : "Im Ziel!"}</h3>
      <p>Zeit: ${zeitText(dauer)} · Platzbonus ${taler(bonus)}</p>
      <button class="kr-los" data-act="${letzte ? "solo-ende" : "weiter"}">${letzte ? "Zur Siegerehrung" : `Weiter zur Etappe ${G.etappe + 2}`}</button></div>`);
    b.querySelector(".kr-etappe button").focus({ preventScroll: true });
  }
  function soloEnde(){
    const summe = G.plaetze.reduce((s, n) => s + n, 0);
    const sterne = summe <= 3 ? 3 : summe <= 6 ? 2 : 1;
    const k = sternKey(G.thema, G.stufe), vorher = P.sterne[k] || 0, neu = Math.max(0, sterne - vorher);
    P.sterne[k] = Math.max(vorher, sterne);
    const rekord = !P.best[k] || G.zeit < P.best[k]; if (rekord) P.best[k] = Math.round(G.zeit);
    P.taler += G.taler; speichern();
    zeige("ziel", { solo: true, sterne, neu, rekord, plaetze: G.plaetze.slice(), zeit: G.zeit, taler: G.taler, richtig: G.richtig, falsch: G.falsch });
  }
  function ziel(r){
    const fig = M().figur(P.a);
    if (r.solo){
      inhalt.innerHTML = `<div class="kr-zielseite">
        <div class="kr-podest"><div class="kr-podest-fig">${fig}</div></div>
        <h2>${r.sterne === 3 ? "Grandios! Dreimal Erste/r!" : r.sterne === 2 ? "Starkes Rennen!" : "Geschafft!"}</h2>
        <p class="kr-sterne-gross">${"★".repeat(r.sterne)}${"☆".repeat(3 - r.sterne)}</p>
        ${r.neu ? `<p class="kr-neu">+${r.neu} neue${r.neu > 1 ? "" : "r"} Stern${r.neu > 1 ? "e" : ""}! Sie zählen auch im Schach.</p>` : ""}
        <ul class="kr-bilanz"><li>Plätze: ${r.plaetze.map(p => p + ".").join(" · ")}</li><li>Gesamtzeit: ${zeitText(r.zeit)}${r.rekord ? " <b>Neuer Rekord!</b>" : ""}</li>
          <li>${r.richtig} richtig, ${r.falsch} falsch</li><li>Verdient: ${taler(r.taler)}</li></ul>
        <div class="kr-zk"><button class="kr-los" data-act="solo">Nochmal</button><button class="kr-zweit" data-act="laden">Zum Laden</button><button class="kr-zweit" data-act="menu">Menü</button></div></div>`;
      return;
    }
    /* Online */
    inhalt.innerHTML = `<div class="kr-zielseite"><h2>${r.platz === 1 ? "Du hast gewonnen!" : r.platz ? `Du bist ${r.platz}. geworden!` : "Rennen vorbei"}</h2>
      <ol class="kr-ergebnis">${r.liste.map(x => `<li class="${x.ich ? "ich" : ""}"><span class="kr-ef">${M().figur(M().lang(x.a))}</span><b>${E(x.n)}</b><span>${x.pl ? x.pl + ". Platz" : `${x.r} von ${r.n}`}</span></li>`).join("")}</ol>
      <ul class="kr-bilanz"><li>Verdient: ${taler(r.taler)}</li>${r.sterne ? `<li>+${r.sterne} ★ (zählen auch im Schach)</li>` : ""}${r.punkte ? `<li>Rangliste: +${r.punkte} Punkte</li>` : ""}</ul>
      <div class="kr-zk"><button class="kr-los" data-act="online">Neues Online-Rennen</button><button class="kr-zweit" data-act="rang">Rangliste</button><button class="kr-zweit" data-act="menu">Menü</button></div></div>`;
  }

  function frageAbbrechen(){
    const b = $(".kr-bahn") || inhalt;
    b.insertAdjacentHTML("beforeend", `<div class="kr-frage-ab"><p>Rennen wirklich verlassen?</p><div><button class="kr-zweit" data-act="bleiben">Weiterfahren</button><button class="kr-los" data-act="verlassen">Verlassen</button></div></div>`);
  }
  async function verlassen(){
    if (G && G.online && G.code && G.d && G.d.s === "wartet"){
      try{ const n = await netz(); if (G.d.h === G.uid) await n.F.deleteDoc(G.ref); else await n.F.updateDoc(G.ref, { ["sp." + G.uid]: n.F.deleteField() }); }catch(e){}
    }
    if (G && !G.online && G.taler){ P.taler += G.taler; speichern(); }   /* verdiente Taler bleiben */
    zeige(G && G.online ? "online" : "menu");
  }

  /* ---------- Online ---------- */
  async function netz(){
    if (netzMod) return netzMod;
    const m = await import("../schach/netz.js?v=3");
    const v = await m.verbinden();
    return netzMod = { F: v.F, db: v.db, uid: v.uid };
  }
  let listeAus = null;
  function online(){
    G = null;
    inhalt.innerHTML = `<div class="kr-onl">
      <h2>Online-Rennen</h2>
      <label class="kr-namefeld"><span>Dein Spitzname</span><input data-name maxlength="20" spellcheck="false" autocomplete="off" placeholder="z. B. Rechenrakete" value="${E(P.name || "")}"></label>
      <div class="kr-onl-k"><button class="kr-los" data-act="neu-online">Neues Rennen erstellen</button>
        <form class="kr-code" data-codeform><input data-code maxlength="6" placeholder="CODE" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code"><button class="kr-zweit">Mitfahren</button></form></div>
      <h3>Offene Rennen</h3><ul class="kr-offen" data-offen><li class="kr-klein">Suche Rennen …</li></ul>
      <p class="kr-klein">Wer ein Rennen erstellt, startet es, sobald alle da sind. Höchstens ${MAX_ONLINE} Kinder pro Rennen.</p></div>`;
    netz().then(({ F, db }) => {
      if (ansicht !== "online") return;
      const q = F.query(F.collection(db, "kopfrennen"), F.where("lw", ">", F.Timestamp.fromMillis(Date.now() - 3 * 60000)), F.orderBy("lw", "desc"), F.limit(20));
      listeAus = F.onSnapshot(q, s => {
        const ul = $("[data-offen]"); if (!ul) return;
        const L = s.docs.map(d => Object.assign({ code: d.id }, d.data())).filter(d => d.s === "wartet" && Object.keys(d.sp || {}).length < MAX_ONLINE);
        ul.innerHTML = L.length ? L.map(d => { const sp = Object.values(d.sp || {}), h = (d.sp || {})[d.h];
          return `<li><span class="kr-of">${M().figur(M().lang(h && h.a))}</span><span><b>${E(h ? h.n : "?")}</b><small>${E(themaName(d.th))} · ${"★".repeat(d.st || 1)} · ${sp.length} von ${MAX_ONLINE}</small></span><button class="kr-zweit" data-mit="${E(d.code)}">Mitfahren</button></li>`; }).join("")
          : `<li class="kr-klein">Gerade kein offenes Rennen. Erstelle doch eins!</li>`;
      }, () => { const ul = $("[data-offen]"); if (ul) ul.innerHTML = `<li class="kr-klein">Keine Verbindung. Bist du online?</li>`; });
    }).catch(() => { const ul = $("[data-offen]"); if (ul) ul.innerHTML = `<li class="kr-klein">Keine Verbindung. Bist du online?</li>`; });
  }
  const nameOk = () => { const n = sauber(P.name); if (!n){ const i = $("[data-name]"); i?.focus(); hinweis("Schreib zuerst deinen Spitznamen."); return ""; } return n; };
  const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const neuerCode = () => { const z = new Uint32Array(6); crypto.getRandomValues(z); return [...z].map(x => ZEICHEN[x % ZEICHEN.length]).join(""); };
  const spielerNeu = (F, n) => ({ n, a: M().kurz(P.a), r: 0, x: 0, pl: 0, zt: F.serverTimestamp() });
  async function erstellen(){
    const n = sauber(P.name); if (!n){ zeige("online"); return; }
    const b = $('[data-act="erstellen"]'); if (b){ b.disabled = true; b.textContent = "Verbinde …"; }
    try{
      const { F, db, uid } = await netz();
      for (let i = 0; i < 5; i++){
        const code = neuerCode(), sd = (crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000) + 1;
        try{
          await F.setDoc(F.doc(db, "kopfrennen", code), { h: uid, s: "wartet", th: P.thema, st: P.stufe, n: N_ONLINE, sd, fz: 0,
            lw: F.serverTimestamp(), t: F.serverTimestamp(), sp: { [uid]: spielerNeu(F, n) } });
          warten(code); return;
        }catch(e){ if (e.code !== "permission-denied" || i === 4) throw e; }
      }
    }catch(e){ console.warn(e); hinweis("Das hat nicht geklappt. Bist du online?"); if (b){ b.disabled = false; b.textContent = "Rennen erstellen"; } }
  }
  async function mitfahren(code){
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){ hinweis("Der Code hat 6 Zeichen."); return; }
    const n = nameOk(); if (!n) return;
    try{
      const { F, db, uid } = await netz(); const ref = F.doc(db, "kopfrennen", code);
      const s = await F.getDoc(ref); if (!s.exists()){ hinweis("Dieses Rennen gibt es nicht."); return; }
      const d = s.data();
      if (!(d.sp || {})[uid]){
        if (d.s !== "wartet"){ hinweis("Dieses Rennen hat schon begonnen."); return; }
        if (Object.keys(d.sp || {}).length >= MAX_ONLINE){ hinweis("Dieses Rennen ist schon voll."); return; }
        await F.updateDoc(ref, { ["sp." + uid]: spielerNeu(F, n) });
      }
      warten(code);
    }catch(e){ console.warn(e); hinweis("Mitfahren hat nicht geklappt."); }
  }
  async function warten(code){
    const { F, db, uid } = await netz();
    if (listeAus){ listeAus(); listeAus = null; }
    G = { online: true, code, uid, ref: F.doc(db, "kopfrennen", code), d: null, taler: 0, richtig: 0, falsch: 0, gesendet: { r: 0, x: 0 }, sendBereit: 0 };
    ansicht = "warten"; ov.dataset.ansicht = "warten";
    inhalt.innerHTML = `<div class="kr-warten"><h2>Warteraum</h2><p>Sag den anderen diesen Code:</p><p class="kr-bigcode">${E(code)}</p>
      <p data-wthema class="kr-klein"></p><ul class="kr-wliste" data-wliste></ul><div data-wknopf></div>
      <button class="kr-zweit" data-act="verlassen">Verlassen</button></div>`;
    G.beob = F.onSnapshot(G.ref, s => {
      if (!G || G.aus || G.code !== code) return;
      if (!s.exists()){ if (!G.racer){ hinweis("Das Rennen wurde abgesagt."); zeige("online"); } return; }
      const d = s.data({ serverTimestamps: "estimate" }); G.d = d;
      if (!d.sp[uid]){ hinweis("Du bist nicht mehr in diesem Rennen."); zeige("online"); return; }
      if (d.s === "wartet") wartenMalen(d);
      else if (!G.racer) onlineLos(d);
      else onlineUpdate(d);
    }, e => { console.warn(e); hinweis("Verbindung verloren."); });
    G.halten = setInterval(() => { if (G && G.d && G.d.s === "wartet" && G.d.h === uid) F.updateDoc(G.ref, { lw: F.serverTimestamp() }).catch(() => {}); }, 45000);
  }
  function wartenMalen(d){
    const sp = Object.entries(d.sp || {}), host = d.h === G.uid;
    $("[data-wthema]").textContent = `${themaName(d.th)} · ${"★".repeat(d.st)} ${STUFE[d.st].name} · ${d.n} Aufgaben`;
    $("[data-wliste]").innerHTML = sp.map(([u, x]) => `<li><span class="kr-of">${M().figur(M().lang(x.a))}</span><b>${E(x.n)}${u === G.uid ? " (du)" : ""}${u === d.h ? " · Gastgeber" : ""}</b></li>`).join("");
    $("[data-wknopf]").innerHTML = host ? `<button class="kr-los" data-act="online-start" ${sp.length < 2 ? "disabled" : ""}>${sp.length < 2 ? "Warte auf andere …" : `Start mit ${sp.length} Kindern!`}</button>`
      : `<p class="kr-wartet">Warte, bis ${E((d.sp[d.h] || {}).n || "der Start")} startet …</p>`;
  }
  async function onlineStart(){
    const { F } = await netz();
    try{ await F.updateDoc(G.ref, { s: "laeuft", t: F.serverTimestamp(), lw: F.deleteField() }); }catch(e){ console.warn(e); hinweis("Start hat nicht geklappt."); }
  }
  function onlineLos(d){
    G.thema = d.th; G.stufe = d.st; G.n = d.n; G.start = Date.now();
    G.rng = mulberry(d.sd); G.liste = []; for (let i = 0; i < 80; i++) G.liste.push(A().neu(d.th, d.st, G.rng)); G.idx = 0;
    G.racer = Object.entries(d.sp).map(([u, x]) => ({ id: u, name: x.n, a: M().lang(x.a), p: x.r || 0, ich: u === G.uid })).sort((a, b) => (a.ich - b.ich));
    G.fertig = []; G.streak = 0; G.zaehler = 0;
    rennenZeigen(); onlineUpdate(d);
    /* 3 Sekunden Countdown (die Regeln lassen erst 3 s nach dem Start zählen) */
    setTimeout(() => countdown(() => { G.t0 = performance.now(); G.raf = requestAnimationFrame(tick); neueAufgabe(); }), 600);
    G.uhr = setInterval(onlineUhr, 1000);
  }
  function onlineUpdate(d){
    if (!G.racer) return;
    for (const r of G.racer){ const x = d.sp[r.id]; if (!x){ continue; } if (!r.ich){ if (x.r > r.p) spurStoss(r); r.p = x.r; } r.pl = x.pl; }
    G.fertig = G.racer.filter(r => r.pl).sort((a, b) => a.pl - b.pl).map(r => r.id);
    if (d.s === "ende") onlineEnde(d);
  }
  function onlineUhr(){
    if (!G || !G.d || G.d.s !== "laeuft") return;
    const z1 = G.d.z1 && G.d.z1.toMillis ? G.d.z1.toMillis() : 0;
    if (z1 && !G.ichFertig){ const rest = Math.max(0, Math.ceil((z1 + 60000 - Date.now()) / 1000)), z = $("[data-zeit]"); if (z) z.textContent = `Noch ${rest} s!`; }
    const alle = Object.values(G.d.sp).every(x => x.pl > 0), zuLang = Date.now() - G.start > LIMIT_ONLINE + 5000 || (z1 && Date.now() > z1 + 61500);
    if (alle || zuLang) netz().then(({ F }) => F.updateDoc(G.ref, { s: "ende" })).catch(() => {});
  }
  /* Fortschritt senden: höchstens einmal pro 1,1 s (die Regeln erlauben bis 3 Schritte pro Schreiben) */
  function senden(){
    if (!G || G.ichFertig) return;
    const warte = Math.max(0, G.sendBereit - Date.now());
    clearTimeout(G.sendT);
    G.sendT = setTimeout(async () => {
      if (!G || G.aus || G.ichFertig) return;
      const ich = G.racer.find(r => r.ich);
      const r = Math.min(ich.p, G.gesendet.r + 3, G.n - 1), x = Math.min(G.falsch, G.gesendet.x + 5);
      if (r === G.gesendet.r && x === G.gesendet.x) return;
      G.sendBereit = Date.now() + 1100;
      try{ const { F } = await netz(); await F.updateDoc(G.ref, { ["sp." + G.uid + ".r"]: r, ["sp." + G.uid + ".x"]: x, ["sp." + G.uid + ".zt"]: F.serverTimestamp() }); G.gesendet = { r, x }; }
      catch(e){ console.warn(e); }
      if (ich.p > G.gesendet.r && ich.p < G.n || G.falsch > G.gesendet.x) senden();
    }, warte);
  }
  async function onlineZiel(dauer){
    clearTimeout(G.sendT);
    const m = $("[data-meldung]"); if (m){ m.textContent = "Im Ziel! Warte auf die anderen …"; m.className = "kr-meldung gut"; }
    $("[data-frage]").textContent = "Ziel!";
    const { F, db } = await netz();
    /* Ziel: Platz = Anzahl schon fertiger + 1 (Transaktion, damit zwei gleichzeitig nicht den gleichen Platz bekommen) */
    /* zuerst fehlende Schritte nachschicken (die Regeln erlauben höchstens 3 pro Schreiben) */
    for (let v = 0; v < 12 && G.gesendet.r < G.n - 3; v++){
      await new Promise(r => setTimeout(r, Math.max(0, G.sendBereit - Date.now())));
      const r = Math.min(G.gesendet.r + 3, G.n - 1), x = Math.min(G.falsch, G.gesendet.x + 5);
      G.sendBereit = Date.now() + 1100;
      try{ await F.updateDoc(G.ref, { ["sp." + G.uid + ".r"]: r, ["sp." + G.uid + ".x"]: x, ["sp." + G.uid + ".zt"]: F.serverTimestamp() }); G.gesendet = { r, x }; }catch(e){ console.warn(e); }
    }
    for (let v = 0; v < 6; v++){
      try{
        await new Promise(r => setTimeout(r, Math.max(0, G.sendBereit - Date.now())));
        await F.runTransaction(db, async tx => {
          const s = await tx.get(G.ref), d = s.data(), fz = (d.fz || 0) + 1;
          tx.update(G.ref, { fz, ...(fz === 1 ? { z1: F.serverTimestamp() } : {}), ["sp." + G.uid + ".r"]: d.n, ["sp." + G.uid + ".x"]: Math.min(G.falsch, (d.sp[G.uid].x || 0) + 5), ["sp." + G.uid + ".pl"]: fz, ["sp." + G.uid + ".zt"]: F.serverTimestamp() });
        });
        G.sendBereit = Date.now() + 1100;
        return;
      }catch(e){ console.warn(e); G.sendBereit = Date.now() + 1200; }
    }
    hinweis("Das Ziel konnte nicht gespeichert werden.");
  }
  async function onlineEnde(d){
    if (G.endeGezeigt) return; G.endeGezeigt = true;
    cancelAnimationFrame(G.raf); clearInterval(G.uhr);
    const ich = d.sp[G.uid] || {}, platz = ich.pl || 0;
    const bonus = platz ? (ONLINE_TALER[platz - 1] || 2) : 0;
    G.taler += bonus;
    /* Sterne (zählen auch im Schach, Pipo 17.12.): Sieg 3, Zweite/r 2, Dritte/r 1, höchstens 15 pro Tag */
    let sterne = 0;
    if (platz && platz <= 3 && Object.keys(d.sp).length >= 2 && P.sterne["o:" + G.code] == null){
      const tag = new Date().toISOString().slice(0, 10), heute = P.sterneTag && P.sterneTag.tag === tag ? P.sterneTag.n : 0;
      sterne = Math.max(0, Math.min(4 - platz, 15 - heute));
      P.sterneTag = { tag, n: heute + sterne }; P.sterne["o:" + G.code] = sterne;
    }
    P.taler += G.taler; speichern();
    const liste = Object.entries(d.sp).map(([u, x]) => Object.assign({ ich: u === G.uid }, x))
      .sort((a, b) => (a.pl || 99) - (b.pl || 99) || b.r - a.r);
    let punkte = 0;
    if (platz && Object.keys(d.sp).length >= 2) punkte = await rangZaehlen(G.code, platz).catch(e => { console.warn(e); return 0; });
    const r = { platz, liste, n: d.n, taler: G.taler, punkte, sterne };
    setTimeout(() => { if (ov && G && !G.aus) zeige("ziel", r); }, 1200);
  }
  const RANG_PUNKTE = [10, 6, 4];
  async function rangZaehlen(code, platz){
    const { F, db, uid } = await netz();
    const ref = F.doc(db, "kopfRang", uid), s = await F.getDoc(ref);
    const o = s.exists() ? s.data() : { p: 0, s: 0, r: 0, cl: [] };
    if ((o.cl || []).includes(code)) return 0;
    const pk = RANG_PUNKTE[platz - 1] || 2;
    const cl = (o.cl || []).concat([code]);
    await F.setDoc(ref, { n: sauber(P.name) || "Kind", p: o.p + pk, s: o.s + (platz === 1 ? 1 : 0), r: o.r + 1, c: code, cl });
    return pk;
  }
  async function rang(){
    inhalt.innerHTML = `<div class="kr-rangseite"><h2>Rangliste</h2><p class="kr-klein">Punkte aus Online-Rennen: Sieg 10, Zweite/r 6, Dritte/r 4, im Ziel 2.</p><ol class="kr-rangliste" data-rl><li class="kr-klein">Lade …</li></ol></div>`;
    try{
      const { F, db, uid } = await netz();
      const q = F.query(F.collection(db, "kopfRang"), F.orderBy("p", "desc"), F.limit(50));
      const L = (await F.getDocs(q)).docs.map(d => Object.assign({ uid: d.id }, d.data()));
      const ol = $("[data-rl]"); if (!ol) return;
      ol.innerHTML = L.length ? L.map((x, i) => `<li class="${x.uid === uid ? "ich" : ""}"><span class="kr-rp">${i + 1}.</span><b>${E(x.n)}</b><span>${x.s} Siege · ${x.r} Rennen</span><span class="kr-rpunkte">${x.p}</span></li>`).join("")
        : `<li class="kr-klein">Noch niemand. Fahr das erste Online-Rennen!</li>`;
    }catch(e){ const ol = $("[data-rl]"); if (ol) ol.innerHTML = `<li class="kr-klein">Keine Verbindung.</li>`; }
  }

  /* ---------- Bedienung ---------- */
  function hinweis(t){
    if (!ov) return; const h = document.createElement("div"); h.className = "kr-hinweis"; h.textContent = t; ov.appendChild(h); setTimeout(() => h.remove(), 2400);
  }
  function klick(e){
    const b = e.target.closest("button, [data-codeform]"); if (!b || b.disabled) return;
    if (b.dataset.k){ tippen(b.dataset.k); return; }
    /* Pipo 18.12.: Spielstand mit Code mitnehmen (mitnehmen.js) */
    if (b.hasAttribute("data-mitnehmen")){ Mitnehmen.oeffnen(() => { P = laden(); pruefen(); if (ov && ansicht === "menu") zeige("menu"); }); return; }
    if (b.dataset.stufe){ P.stufe = +b.dataset.stufe; speichern(); thema(G ? G.modusWahl : "solo"); return; }
    if (b.dataset.th){ P.thema = b.dataset.th; speichern(); thema(G ? G.modusWahl : "solo"); return; }
    if (b.dataset.slot){ ladenZeigen(b.dataset.slot); return; }
    if (b.dataset.kaufen != null){ kaufen(b.dataset.kaufen); kasse(); return; }
    if (b.dataset.anziehen != null){ P.a[ladenSlot] = b.dataset.anziehen; speichern(); ov.style.setProperty("--welt", M().weltBild(P.a.welt)); ladenZeigen(); return; }
    if (b.dataset.tausch){ tauschen(+b.dataset.tausch); return; }
    if (b.dataset.kauf){ sterneKaufen(+b.dataset.kauf); return; }
    if (b.dataset.mit){ if (!ONLINE_AUS) mitfahren(b.dataset.mit); return; }
    switch (b.dataset.act){
      case "zurueck": zurueck(); break;
      case "menu": zeige("menu"); break;
      case "solo": G = null; zeige("thema", "solo"); break;
      case "start": soloStart(); break;
      case "weiter": G.etappe++; G.ichFertig = false; etappeStart(); break;
      case "solo-ende": soloEnde(); break;
      case "online": zeige("online"); break;
      case "neu-online": if (nameOk()){ G = null; zeige("thema", "online"); } break;
      case "erstellen": erstellen(); break;
      case "online-start": b.disabled = true; onlineStart(); break;
      case "laden": zeige("laden"); break;
      case "rang": zeige("rang"); break;
      case "tausch": zeige("tausch"); break;
      case "ok": pruefenAntwort(); break;
      case "bleiben": $(".kr-frage-ab")?.remove(); break;
      case "verlassen": verlassen(); break;
    }
  }
  document.addEventListener("submit", e => { if (ov && e.target.matches("[data-codeform]")){ e.preventDefault(); mitfahren(ov.querySelector("[data-code]").value); } });
  function taste(e){
    if (!ov || e.metaKey || e.ctrlKey || e.altKey || window.Mitnehmen?.offen()) return;
    if (ov.querySelector(".sp-pw")) return;   /* Passwortfenster tippt selbst */
    if (ansicht === "rennen" && G && G.auf && !e.target.matches("input")){
      if (/^[0-9]$/.test(e.key)){ tippen(e.key); e.preventDefault(); }
      else if (e.key === "," || e.key === "."){ tippen(","); e.preventDefault(); }
      else if (e.key === "Backspace"){ tippen("⌫"); e.preventDefault(); }
      else if (e.key === "Enter"){ pruefenAntwort(); e.preventDefault(); }
      return;
    }
    if (e.key === "Enter" && ansicht === "rennen"){ const w = ov.querySelector(".kr-etappe button"); if (w){ w.click(); e.preventDefault(); } }
  }

  /* Bild für die Karte im Schülerbereich */
  const bild = () => { P = laden(); pruefen(); return `<span class="kr-karte-bild" style="background-image:${M().weltBild(P.a.welt)}">${M().figur(P.a)}</span>`; };
  const stand = () => { P = laden(); pruefen(); return { sterne: Object.values(P.sterne).reduce((s, n) => s + n, 0), taler: P.taler }; };
  window.KopfRennen = { open, close, offen: () => !!ov, zurueck, bild, stand };
})();
