/* Hinweis Schwende-Rüte (Pipo 10.12.2026): Pop-up in der Gemeinde-Jagd und in den Übungsprüfungen Appenzellerland,
   in denen die Bezirke vorkommen. Pro Gerät 1×, mindestens 10 s sichtbar (erst dann wegdrückbar), nur bis Fr 11.12.2026 08.00.
   FREI = false → nur mit ?hinweis=test (dann immer, auch wenn schon gesehen). Nach dem 11.12. kann die Datei weg. */
(function(){
  "use strict";
  const FREI = false;
  const BIS = new Date(2026, 11, 11, 8, 0); /* Fr 11.12.2026 08.00 (Gerätezeit) */
  const KEY = "schueler.hinweisSchwendeRuete";
  const SEK = 10;
  const TEST = /(?:^|[?&])hinweis=test(?:&|$)/.test(location.search);
  const gesehen = () => { try{ return localStorage.getItem(KEY) === "1"; }catch(e){ return false; } };
  const merke = () => { try{ localStorage.setItem(KEY, "1"); }catch(e){} };
  const aktiv = () => TEST || (FREI && new Date() < BIS && !gesehen());
  const betrifft = p => !!p && /^pub-nmg-appenzell/.test(String(p.id || "")) && /Schwende|Bezirk/.test(JSON.stringify(p.aufgaben || p.tasks || p));

  const CSS = `
.hw-ov{visibility:visible!important;position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(20,18,16,.62);backdrop-filter:blur(3px);white-space:normal;font-family:Nunito,system-ui,sans-serif}
.hw-k{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fffaf3;color:#221e1b;border-radius:20px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:hw-in .35s ease-out}
.hw-k h2{margin:0 0 10px;font-size:1.35rem;line-height:1.2;display:flex;align-items:center;gap:10px}
.hw-k h2 i{flex:none;width:36px;height:36px;border-radius:50%;background:#c8402e;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:900}
.hw-k p{margin:0 0 10px;font-size:1.05rem;line-height:1.45}
.hw-neu{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:12px 0 14px;font-weight:800;font-size:1.05rem}
.hw-neu span{padding:6px 12px;border-radius:10px;border:2px solid #5b3a7a;color:#5b3a7a;background:#fff}
.hw-neu b{font-size:1.3rem;color:#8a6d55}
.hw-btn{display:block;width:100%;margin-top:6px;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:1.05rem;background:#c8402e;color:#fff;cursor:pointer}
.hw-btn:disabled{background:#d9cfc4;color:#6b6058;cursor:default}
@keyframes hw-in{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.hw-k{animation:none}}`;

  let offen = false;
  function zeige(){
    if (offen || !aktiv()) return false;
    offen = true;
    if (!document.getElementById("hwcss")){ const s = document.createElement("style"); s.id = "hwcss"; s.textContent = CSS; document.head.appendChild(s); }
    const ov = document.createElement("div");
    ov.className = "hw-ov"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "hwT");
    ov.innerHTML = `<div class="hw-k">
      <h2 id="hwT"><i>!</i>Wichtiger Hinweis</h2>
      <p>Beim Erstellen der Spiele und Übungsprüfungen habe ich mich voll auf unser Lehrmittel verlassen.</p>
      <p>Aber: Die beiden Bezirke <b>Schwende</b> und <b>Rüte</b> wurden im Jahr <b>2022</b> zusammengeschlossen. Sie sind jetzt ein Bezirk: <b>Schwende-Rüte</b>. Darum hat Innerrhoden heute nur noch <b>5 Bezirke</b>.</p>
      <div class="hw-neu" aria-hidden="true"><span>Schwende</span><b>+</b><span>Rüte</span><b>=</b><span>Schwende-Rüte</span></div>
      <p>Genaueres erkläre ich euch morgen im Unterricht.</p>
      <button class="hw-btn" type="button" disabled>Bitte lesen … ${SEK}</button></div>`;
    document.body.appendChild(ov);
    const b = ov.querySelector(".hw-btn");
    let rest = SEK;
    const t = setInterval(() => {
      rest--;
      if (rest > 0){ b.textContent = `Bitte lesen … ${rest}`; return; }
      clearInterval(t); b.disabled = false; b.textContent = "Verstanden"; b.focus();
    }, 1000);
    b.addEventListener("click", () => { if (b.disabled) return; merke(); offen = false; ov.remove(); });
    return true;
  }
  /* Solange der Hinweis offen ist, bewirken Tasten (Escape usw.) nichts. Wird vor den Spielen geladen, damit dieser Horcher zuerst drankommt. */
  addEventListener("keydown", e => { if (!offen) return; if (e.key === "Enter" || e.key === " ") return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  window.FusionHinweis = { zeige, betrifft, aktiv };
})();
