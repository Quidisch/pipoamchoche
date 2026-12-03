/* Adventskalender-Zähler auf der Tafel (Pipo 2.12.): zeigt, wie viele Kinder das heutige Türchen im
   Schülerbereich schon geöffnet und gelöst haben, dazu eine kleine Übersicht über alle Tage.
   Daten: Firestore adventZahl/{Tag} = { o: geöffnet, g: gelöst }, ohne Namen und ohne Zeiten.
   Jedes Gerät zählt pro Türchen höchstens einmal (Schülerbereich, advent.js). Gelesen wird über die REST-Schnittstelle.
   Läuft nach tafel.js und klassenwerkzeuge.js und hängt sich in W, ICON, DOCK und die Ordner ein. */
"use strict";
(() => {
const PROJ = "pipoamchoche", KEYAPI = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
const URL_ZAHL = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/adventZahl?pageSize=30&key=${KEYAPI}`;
const zahl = f => f ? +(f.integerValue ?? f.doubleValue ?? 0) : 0;
/* Gleiche Öffnungszeiten wie im Schülerbereich (Pipo 2.12.): Sa/So 7.00, Mo/Fr 15.15, Di/Do 16.00, Mi 12.00 Uhr.
   Pipo 3.12.: Türchen geht spätestens um 11.45 Uhr auf. Vor der Öffnungszeit zeigt die Tafel noch das Türchen vom Vortag. */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]];
const heute = () => { const d = new Date(), m = d.getMonth(), t = d.getDate();
  if (m === 11 && t >= 20 && t <= 24) return t; /* ab 20.12. (Ferien) keine Zeitsperren mehr */
  if (m === 11 && t <= 24){ const a = AB[d.getDay()], ab = a[0] * 60 + a[1] <= 705 ? a : [11, 45]; return d.getHours() * 60 + d.getMinutes() < ab[0] * 60 + ab[1] ? t - 1 : t; }
  return m === 11 || (m === 0 && t <= 5) ? 24 : 0; };

ICON.advent = '<rect x="3" y="4" width="18" height="17" rx="2" /> <path d="M3 9h18" /> <path d="M8 2v4" /> <path d="M16 2v4" /> <path d="M12 12v6" /> <path d="m9.5 14.5 2.5-2.5 2.5 2.5" />';

let cache = null, zeit = 0;
function laden(){
  if (cache && Date.now() - zeit < 6e4) return Promise.resolve(cache);
  return fetch(URL_ZAHL).then(r => r.ok ? r.json() : {}).then(j => {
    const o = {};
    (j.documents || []).forEach(doc => { const t = +doc.name.split("/").pop().replace(/\D/g, ""); if (t >= 1 && t <= 24) o[t] = { o: zahl(doc.fields?.o), g: zahl(doc.fields?.g) }; });
    cache = o; zeit = Date.now(); return o;
  }).catch(() => cache || {});
}
const kinder = n => n === 1 ? "1 Kind" : `${n} Kinder`;

W.advent = { title:"Adventskalender", w:460, h:400, init:{},
  render(el){
    el.innerHTML = `<div class="adv-t"><div class="adv-heute"></div><div class="adv-tage" aria-label="Geöffnet pro Tag"></div>
      <div class="mini adv-hint">Zählt die Kinder im Schülerbereich. Jedes Gerät zählt pro Türchen einmal.</div></div>`;
    const draw = () => laden().then(z => {
      if (!el.isConnected) return;
      const t = heute(), a = z[t] || { o: 0, g: 0 };
      el.querySelector(".adv-heute").innerHTML = t ? `<div class="adv-nr" aria-hidden="true">${t}</div>
        <div><div class="adv-titel">Türchen ${t}${new Date().getMonth() === 11 && new Date().getDate() === t ? " · heute" : ""}</div>
          <div class="adv-zahl"><b>${a.o}</b> ${a.o === 1 ? "Kind hat" : "Kinder haben"} es geöffnet</div>
          <div class="adv-zahl2"><b>${a.g}</b> davon gelöst</div></div>`
        : `<div class="adv-titel">Der Adventskalender startet am 1. Dezember.</div>`;
      const max = Math.max(1, ...Array.from({ length: 24 }, (_, i) => (z[i + 1] || {}).o || 0));
      el.querySelector(".adv-tage").innerHTML = Array.from({ length: 24 }, (_, i) => { const d = i + 1, x = z[d] || { o: 0, g: 0 }, zu = d > t;
        return `<div class="adv-tag${zu ? " zu" : ""}${d === t ? " jetzt" : ""}" title="Türchen ${d}: ${zu ? "noch zu" : `${kinder(x.o)} geöffnet, ${x.g} gelöst`}">
          <span class="adv-saeule"><i style="height:${zu ? 0 : Math.round(x.o / max * 100)}%"></i><i class="g" style="height:${zu ? 0 : Math.round(x.g / max * 100)}%"></i></span><small>${d}</small></div>`; }).join("");
    });
    draw(); const iv = setInterval(() => { zeit = 0; draw(); }, 6e4);
    return () => clearInterval(iv);
  }};

if (!DOCK.some(x => x[0] === "advent")) DOCK.push(["advent", "Adventskalender"]);
TOOL_NAMES0.advent = "Adventskalender"; TOOL_NAMES.advent = "Adventskalender";
const kl = FOLDERS.find(f => f.id === "klasse"); if (kl && !kl.tools.includes("advent")) kl.tools.push("advent");
MAIN = store.get("tafel.dockTools", MAIN0).filter(k => TOOL_NAMES0[k]);
renderDock();
})();
