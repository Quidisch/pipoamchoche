/* Spielpause (Pipo 18.12.2026): «wenn jemand 2h spielt sperre den zugang für 15 min und sage mach eine pause
   du hast schon lange gespielt oder gelernt» – «also nur das einzelne gerät».
   Zählt pro Gerät (localStorage schueler.pause) die Zeit, in der der Schülerbereich sichtbar ist und das Kind etwas
   tippt/klickt (ohne Eingabe 3 Min. = zählt nicht). Nach 2 Stunden: 15 Min. Sperre über allem (alle Spiele, Übungen).
   Wer 15 Min. am Stück weg war, hat schon Pause gemacht: Zähler fängt wieder bei 0 an.
   Gilt in allen Tabs desselben Geräts. Testlink #test-pause zeigt die Sperre 30 Sekunden lang (ohne Zähler zu ändern). */
(function(){
  "use strict";
  const KEY = "schueler.pause";
  const GRENZE = 2 * 60 * 60;        /* Sekunden Spiel-/Lernzeit bis zur Pause */
  const SPERRE = 15 * 60 * 1000;     /* Länge der Pause */
  const LEER = 3 * 60 * 1000;        /* so lange ohne Eingabe zählt nicht mehr */
  const TICK = 10 * 1000;
  const lies = () => { try{ const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return { s: +o.s || 0, t: +o.t || 0, bis: +o.bis || 0 }; }catch(e){ return { s: 0, t: 0, bis: 0 }; } };
  const schreib = o => { try{ localStorage.setItem(KEY, JSON.stringify(o)); }catch(e){} };

  let eingabe = Date.now(), testBis = 0, ov = null, uhr = 0;
  const aktiv = () => { eingabe = Date.now(); };
  ["pointerdown", "keydown", "touchstart", "wheel", "input"].forEach(n => addEventListener(n, aktiv, { capture: true, passive: true }));
  let mz = 0; addEventListener("pointermove", () => { const n = Date.now(); if (n - mz > 5000){ mz = n; eingabe = n; } }, { passive: true });

  const CSS = `
.pz-ov{visibility:visible!important;position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;padding:16px;overflow:auto;background:rgba(20,18,16,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);white-space:normal;font-family:"Atkinson Hyperlegible",Nunito,Arial,sans-serif;animation:pz-ein .3s ease-out;touch-action:none}
.pz-k{width:min(460px,100%);background:#fffdf9;color:#221e1b;border-radius:24px;padding:18px 22px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45);animation:pz-pop .45s cubic-bezier(.3,1.5,.6,1)}
.pz-bild{height:130px;border-radius:16px;overflow:hidden;background:linear-gradient(#cfe9f7,#eaf6fb 72%,#9cc77a 72%);margin-bottom:10px}
.pz-bild svg{display:block;width:100%;height:100%}
.pz-k h2{font-family:"Fraunces",Georgia,serif;font-weight:700;font-size:1.75rem;margin:4px 0 6px}
.pz-k p{margin:0 0 8px;font-size:1.12rem;line-height:1.4;color:#3a332d}
.pz-noch{display:inline-block;margin-top:6px;padding:8px 18px;border-radius:99px;background:#c8452c;color:#fff;font-weight:800;font-size:1.15rem}
.pz-tipp{font-size:.98rem!important;color:#6b625a!important;margin-top:12px!important}
.pz-sand{animation:pz-dreh 6s ease-in-out infinite;transform-origin:150px 66px}
.pz-z{animation:pz-zzz 3s ease-in-out infinite;opacity:0}.pz-z2{animation-delay:1s}.pz-z3{animation-delay:2s}
@keyframes pz-ein{from{opacity:0}}
@keyframes pz-pop{from{opacity:0;transform:scale(.85)}}
@keyframes pz-dreh{0%,80%{transform:rotate(0)}90%,100%{transform:rotate(180deg)}}
@keyframes pz-zzz{0%{opacity:0;transform:translate(0,6px)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}
@media (prefers-reduced-motion:reduce){.pz-ov,.pz-k,.pz-sand,.pz-z{animation:none}.pz-z{opacity:1}}`;
  /* eigene Zeichnung: Sanduhr auf der Wiese, Zzz */
  const BILD = `<svg viewBox="0 0 300 130" aria-hidden="true" fill="none" stroke="#3a2a1e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="252" cy="30" r="15" fill="#f6c94a" stroke="#c98d1d"/>
    <path d="M30 40c6-8 18-8 24 0M44 52c5-6 14-6 19 0" stroke="#fff" stroke-width="5"/>
    <g class="pz-sand"><path d="M126 22h48M126 110h48" stroke-width="5"/>
      <path d="M131 24c0 22 15 30 15 42s-15 20-15 42h38c0-22-15-30-15-42s15-20 15-42z" fill="#fff" fill-opacity=".85"/>
      <path d="M138 34h24c-2 10-8 16-12 22-4-6-10-12-12-22z" fill="#e8b45a" stroke="none"/>
      <path d="M150 70v22M136 106c4-10 24-10 28 0z" stroke="#e8b45a" fill="#e8b45a"/></g>
    <g fill="#c8452c" stroke="none" font-family="Fraunces,Georgia,serif" font-weight="700">
      <text class="pz-z" x="188" y="58" font-size="16">z</text><text class="pz-z pz-z2" x="198" y="46" font-size="20">z</text><text class="pz-z pz-z3" x="210" y="32" font-size="24">Z</text></g>
    <path d="M20 118c4-8 6-8 8 0M60 116c4-8 6-8 8 0M236 118c4-8 6-8 8 0M268 116c4-8 6-8 8 0" stroke="#4d7a32"/></svg>`;

  const rest = bis => { const ms = Math.max(0, bis - Date.now()); const m = Math.ceil(ms / 60000);
    return ms > 60000 ? `Noch ${m} Minuten` : `Noch ${Math.max(1, Math.ceil(ms / 1000))} Sekunden`; };
  function zeige(bis){
    if (!ov){
      if (!document.getElementById("pzcss")){ const s = document.createElement("style"); s.id = "pzcss"; s.textContent = CSS; document.head.appendChild(s); }
      ov = document.createElement("div");
      ov.className = "pz-ov"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "pzT");
      ov.innerHTML = `<div class="pz-k"><div class="pz-bild">${BILD}</div>
        <h2 id="pzT">Mach eine Pause!</h2>
        <p>Du hast schon lange gespielt oder gelernt.</p>
        <p>In 15 Minuten geht es weiter.</p>
        <span class="pz-noch" aria-live="polite"></span>
        <p class="pz-tipp">Trink etwas, schau aus dem Fenster oder beweg dich ein bisschen.</p></div>`;
      ["click", "pointerdown", "touchstart", "wheel", "contextmenu"].forEach(n => ov.addEventListener(n, e => { e.stopPropagation(); if (n !== "touchstart" && n !== "wheel") e.preventDefault(); }, { passive: false }));
      (document.body || document.documentElement).appendChild(ov);
      try{ document.activeElement?.blur?.(); }catch(e){}
    }
    ov.querySelector(".pz-noch").textContent = rest(bis);
    clearInterval(uhr);
    uhr = setInterval(() => { if (Date.now() >= bis){ weg(); pruefe(); } else ov && (ov.querySelector(".pz-noch").textContent = rest(bis)); }, 1000);
  }
  function weg(){ clearInterval(uhr); uhr = 0; if (ov){ ov.remove(); ov = null; } }
  /* Während der Pause keine Tasten für die Spiele */
  addEventListener("keydown", e => { if (ov){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener("keyup", e => { if (ov){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  function pruefe(){
    const jetzt = Date.now();
    if (testBis > jetzt){ zeige(testBis); return; }
    /* Pipo 18.12.: «ich will nie ein timeout bekommen» → Herr Wetter (Konto oder Klassenhof-Name) zählt nicht und wird nie gesperrt (pipo.js) */
    if (window.istPipo?.()){ if (ov) weg(); schreib({ s: 0, t: 0, bis: 0 }); return; }
    const st = lies();
    if (st.bis > jetzt){ zeige(st.bis); return; }
    if (st.bis){ st.bis = 0; st.s = 0; st.t = jetzt; schreib(st); }
    if (ov) weg();
    if (st.t && jetzt - st.t >= SPERRE){ st.s = 0; st.t = 0; }          /* 15 Min. weg = Pause schon gemacht */
    const zaehlt = document.visibilityState === "visible" && jetzt - eingabe < LEER;
    if (!zaehlt){ schreib(st); return; }
    if (st.t && jetzt > st.t) st.s += Math.min(jetzt - st.t, TICK * 2) / 1000;
    st.t = jetzt;
    if (st.s >= GRENZE){ st.s = 0; st.bis = jetzt + SPERRE; schreib(st); zeige(st.bis); return; }
    schreib(st);
  }
  function testlink(){ if (location.hash === "#test-pause"){ testBis = Date.now() + 30 * 1000; pruefe(); } }
  addEventListener("hashchange", testlink);
  addEventListener("storage", e => { if (e.key === KEY) pruefe(); });
  document.addEventListener("visibilitychange", pruefe);
  addEventListener("pageshow", pruefe);
  setInterval(pruefe, TICK);
  const los = () => { testlink(); pruefe(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else los();
  window.SpielPause = { stand: () => lies(), GRENZE };
})();
