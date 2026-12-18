/* Klassenhof Sonnweid: Lernanfang Schritt für Schritt (Pipo 18.12.2026: Idee aus einer Anfänger-Anleitung, «mach es nach meinen Vorstellungen»).
   Esel Fridolin erklärt die ersten Schritte. Jeder Schritt zeigt mit einem Pfeil auf der Karte, wohin man tippen muss.
   Fortschritt in S.lern {n, start}. Belohnung pro Schritt: Dorfpunkte + Taler. Braucht hof.js (KlassenHof._innen). */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const feldOffen = () => Object.values(I().S.felder || {}).filter(Boolean);
  /* Pipo 18.12.: «erste Schritte geht nicht weiter» → Ziel ist immer ein passendes Feld (leer zum Säen, gesät zum Giessen, reif zum Ernten) */
  const feld = pruef => { const { S, FELDER, lv, feldStufe } = I(); const f = FELDER.find(f => lv() >= f.ab && pruef(S.felder[f.x + "," + f.y], feldStufe)); return f ? [f.x, f.y] : [1, 5]; };
  const leer = () => feld(f => !f || (!f.c && !f.unkraut));
  const gesaet = () => feld((f, st) => f && f.c && st(f) < 3);
  const reif = () => feld((f, st) => f && f.c && st(f) >= 3);
  /* Pipo 18.12.: «jedes neue Gerät bekommt eine Einweisung, auch wenn jemand das schon gemacht hat»
     → jeder Schritt zählt nur, wenn das Kind auf diesem Gerät ihn selbst macht (eigener Eintrag im Dorfbuch).
     Was die Klasse schon gebaut hat (Zaun), schaut man sich an: Hühnerhaus antippen genügt. */
  const zaunDa = () => !!(I().S.bau.p0 && I().S.bau.p0.zaun);
  const stallVoll = () => (I().S.tiere || []).filter(t => t.geh === "p0").length >= 3 + ((I().S.bau.p0 || {}).stufe || 1) - 1;
  const menuOffen = titel => { const m = I().ov() && I().ov().querySelector(".kh-menu"); return !!(m && !m.hidden && m.querySelector(".kh-mk b") && m.querySelector(".kh-mk b").textContent.includes(titel)); };
  const drinnen = () => !!(window.KlassenHofInnen && KlassenHofInnen.offen() && KlassenHofInnen._O() && KlassenHofInnen._O().p.id === "p0");
  const SCHRITTE = [
    { t: "Säe Weizen", x: "Tippe auf ein leeres braunes Feld (der gelbe Pfeil zeigt eins) und säe Weizen. Für jede Arbeit löst du eine kleine Aufgabe.", ziel: leer, wort: /gesät/ },
    { t: "Giess das Feld", x: "Pflanzen wachsen schneller mit Wasser. Tippe nochmals auf dein Feld und giess es.", ziel: gesaet, wort: /gegossen/ },
    { t: "Hol Holz im Wald", x: "Oben im Wald gibt es Holz. Tippe auf einen Baum. Holz brauchst du für Zäune und Häuser.", ziel: [6, 3], wort: /Holz geholt/ },
    { t: "Bau einen Zaun", x: () => zaunDa() ? "Beim Hühnerhaus hat die Klasse schon einen Zaun gebaut. Tippe auf das Hühnerhaus und schau ihn dir an." : "Beim Hühnerhaus fehlt noch ein Zaun. Tippe auf das Hühnerhaus und wähle «Zuerst einen Zaun bauen». Danach kannst du Hühner kaufen.", ziel: [2, 15], wort: /Zaun um/, auch: () => zaunDa() && menuOffen("Hühnerhaus") },
    { t: "Kauf ein Huhn", x: () => stallVoll() ? "Das Hühnerhaus ist schon voll. Tippe darauf und schau, wie viele Hühner dort wohnen." : "Tippe auf das Hühnerhaus und wähle «Huhn kaufen». Dafür braucht es 4 Weizen und 4 Holz. Fehlt etwas, hol es zuerst.", ziel: [2, 15], wort: /Tier gekauft: Huhn/, auch: () => stallVoll() && menuOffen("Hühnerhaus") },
    { t: "Geh ins Hühnerhaus", x: "Tippe auf das Hühnerhaus und wähle «Hineingehen». Drinnen siehst du die Hühner und sammelst Eier.", ziel: [2, 15], wort: /^$/, auch: drinnen },
    { t: "Ernte den Weizen", x: "Ist dein Weizen gelb und reif? Dann tippe darauf und ernte ihn. Reife Felder funkeln.", ziel: reif, wort: /geerntet/ },
    { t: "Liefere eine Bestellung", x: "Im Rathaus hängt die Bestelltafel. Die Leute aus dem Dorf brauchen Waren. Liefere eine Bestellung und verdiene Taler.", ziel: [15, 10], wort: /Bestellung geliefert/ },
    { t: "Schlag ein Gebäude vor", x: "Tippe auf einen leeren Bauplatz mit Schild und schlag ein Gebäude vor. Zwei andere Kinder müssen Ja sagen, dann baut die Klasse es gemeinsam.", ziel: [12, 5], wort: /schlägt vor|hat Ja gesagt/ }
  ];

  let zCache = null, zT = 0;
  const zielVon = s => { if (typeof s.ziel !== "function") return s.ziel; const n = performance.now(); if (!zCache || zCache.s !== s || n - zT > 1000){ zCache = { s, z: s.ziel() }; zT = n; } return zCache.z; };
  const LOHN = { xp: 25, taler: 10 };
  let karte = null, zuletzt = 0, klein = false, blink = 0;

  /* Fortschritt pro Kind (Gerät), nicht im gemeinsamen Dorf */
  const LKEY = "schueler.hof.lern"; let LS = null;
  const merken = () => { try{ localStorage.setItem(LKEY, JSON.stringify(LS)); }catch(e){} };
  function stand(){ const S = I().S; if (!LS){ try{ LS = JSON.parse(localStorage.getItem(LKEY) || "null"); }catch(e){} LS = LS || { n: 0 }; } S.lern = LS; if (S.lern.n < SCHRITTE.length && S.lern.merk == null){ const s = SCHRITTE[S.lern.n]; S.lern.merk = s.merk ? (S.lager[s.merk] || 0) : 0; } return S.lern; }
  function zeigen(){
    const ov = I().ov(); if (!ov) return; const welt = ov.querySelector(".kh-welt"); if (!welt) return;
    const L = stand();
    if (!karte || !welt.contains(karte)){ karte = document.createElement("div"); karte.className = "kh-lern"; welt.appendChild(karte);
      karte.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.lern === "zeig"){ const s = SCHRITTE[stand().n]; if (s){ const { T } = I(), cv = ov.querySelector("canvas"), z = zielVon(s); KlassenHof._schau(z[0] * T - cv.width / 2, z[1] * T - cv.height / 2); blink = performance.now() + 4000; seite(); } }
        if (b.dataset.lern === "klein"){ klein = !klein; zeigen(); }
        /* Pipo 18.12.: «ich will das Tutorial auch einfach weiter skippen» → Schritt überspringen (ohne Belohnung) oder ganz beenden */
        if (b.dataset.lern === "weiter"){ const L = stand(); if (L.n < SCHRITTE.length){ L.n++; L.merk = null; L.tat = false; stand(); merken(); zeigen(); seite(); } }
        if (b.dataset.lern === "alle"){ const L = stand(); L.n = SCHRITTE.length; L.tat = false; merken(); zeigen(); }
        if (b.dataset.lern === "fertig"){ const S = I().S; S.lern.n = SCHRITTE.length + 1; merken(); karte.remove(); karte = null; } }); }
    if (L.n > SCHRITTE.length){ karte.remove(); karte = null; return; }
    if (L.n === SCHRITTE.length){ karte.className = "kh-lern fertig"; karte.innerHTML = `<b>Super, du kennst jetzt die wichtigsten Sachen!</b><p>Baue mit der Klasse das Dorf aus, geh in die Häuser und hilf den Gästen am Bahnhof.</p><button class="kh-knopf klein" data-lern="fertig"><b>Los gehts</b></button>`; return; }
    const s = SCHRITTE[L.n];
    karte.className = "kh-lern" + (klein ? " klein" : "");
    karte.innerHTML = klein ? `<button class="kh-lernkopf" data-lern="klein">Erste Schritte ${L.n + 1}/${SCHRITTE.length}: <b>${E(s.t)}</b></button>`
      : `<button class="kh-lernkopf" data-lern="klein">Erste Schritte · ${L.n + 1} von ${SCHRITTE.length}<span>kleiner</span></button><div class="kh-lernbalken"><i style="width:${Math.round(L.n / SCHRITTE.length * 100)}%"></i></div><b>${E(s.t)}</b><p>${E(typeof s.x === "function" ? s.x() : s.x)}</p><div class="kh-lernfuss"><button class="kh-knopf klein" data-lern="zeig"><b>Zeig mir wo</b></button><button class="kh-knopf klein hell" data-lern="weiter"><b>Überspringen</b></button><button class="kh-lernalle" data-lern="alle">Alle überspringen</button><small>Belohnung: ${LOHN.xp} Dorfpunkte und ${LOHN.taler} Taler</small></div>`;
  }
  function pruefen(){
    const S = I().S; if (!S) return; const L = stand(); if (L.n >= SCHRITTE.length) return;
    const s = SCHRITTE[L.n];
    if (L.tat || (s.auch && s.auch())){ L.tat = false; S.xp += LOHN.xp; S.lager.taler = (S.lager.taler || 0) + LOHN.taler; I().log(S.ich, `hat den Schritt «${s.t}» geschafft`);
      I().hinweis(`Geschafft: ${s.t}! +${LOHN.xp} Dorfpunkte und +${LOHN.taler} Taler.`, true);
      L.n++; L.merk = null; stand(); merken(); I().speichern(); I().oben(); I().levelPruefen(); zeigen(); }
  }
  /* Aus hof.js zeichnen: Pfeil auf das Ziel + jede Sekunde prüfen */
  /* Pipo 18.12.: «es wird verdeckt» → die Karte geht auf die Seite, wo das Ziel nicht ist */
  function seite(){
    const L = stand(), s = SCHRITTE[L.n], ov = I().ov(); if (!karte || !s || !ov) return;
    const cv = ov.querySelector("canvas"), c = KlassenHof._cam(), { T } = I();
    const z = zielVon(s), sx = (z[0] * T + 8 - c.x) / cv.width, sy = (z[1] * T - c.y) / cv.height;
    karte.classList.toggle("rechts", sx < .5); karte.classList.toggle("unten", sy < .45 && sx >= .5);
  }
  function zeichnen(g, t){
    const S = I().S; if (!S) return; const L = stand();
    if (t - zuletzt > 1000){ zuletzt = t; pruefen(); if (!karte && L.n <= SCHRITTE.length) zeigen(); seite(); }
    if (L.n >= SCHRITTE.length) return;
    const s = SCHRITTE[L.n], { R, T } = I(), z = zielVon(s), x = z[0] * T + 8, y = z[1] * T - 14 - Math.round(Math.abs(Math.sin(t / 250)) * 6), K = "#2b1d14";
    R(g, x - 5, y - 9, 10, 7, K); R(g, x - 4, y - 8, 8, 5, "#f0c040"); R(g, x - 7, y - 3, 14, 2, K); R(g, x - 5, y - 1, 10, 2, K); R(g, x - 3, y + 1, 6, 2, K); R(g, x - 1, y + 3, 2, 2, K);
    R(g, x - 6, y - 3, 12, 1, "#f0c040"); R(g, x - 4, y - 1, 8, 1, "#f0c040"); R(g, x - 2, y + 1, 4, 1, "#f0c040");
    g.save(); g.globalAlpha = .35 + Math.sin(t / 200) * .15; g.strokeStyle = "#f8e070"; g.lineWidth = 2; g.strokeRect(z[0] * T + 1, z[1] * T + 1, T - 2, T - 2); g.restore();
    if (performance.now() < blink){ const k = (performance.now() % 800) / 800, r = 6 + k * 22; g.save(); g.globalAlpha = 1 - k; g.strokeStyle = "#fff4a0"; g.lineWidth = 2; g.strokeRect(z[0] * T + 8 - r, z[1] * T + 8 - r, r * 2, r * 2); g.restore(); }
  }
  function neu(){ karte = null; LS = null; }
  function tat(n, w){ const S = I().S; if (!S || n !== S.ich) return; const L = stand(), st = SCHRITTE[L.n]; if (st && st.wort && st.wort.test(w)){ L.tat = true; merken(); } }
  window.KlassenHofLern = { zeichnen, neu, tat, SCHRITTE, _pruefen: pruefen };
})();
