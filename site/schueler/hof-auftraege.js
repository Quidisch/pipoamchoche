/* Klassenhof Sonnweid: Aufgabenbuch (Pipo 18.12.2026: «fülle den Bauernhof mit mehr Gebäuden und Aufgaben, gehe auch ins Detail»).
   - Geschichten: 12 Dorfleute haben je eine Geschichte mit 3 Kapiteln (zusammen 36 Aufgaben). Kapitel = Ziel + Belohnung.
   - Tagesaufgaben: jeden Tag 3 neue (gleich für alle Geräte am selben Tag), alle 3 geschafft = Bonus.
   - Fortschritt pro Gerät (localStorage KEY.buch), wie die Ersten Schritte. Belohnungen gehen ins gemeinsame Dorf.
   Ziele: tat (eigene Einträge im Dorfbuch zählen), liefer (Waren aus dem Lager abgeben), bau, tiere, rakete, flug, richtig (Aufgaben richtig gelöst).
   Braucht hof.js (KlassenHof._innen). Keine Emojis. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const BKEY = "schueler.hof.vorschau.buch";
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const K = (t, ziel, taler, xp) => ({ t, ziel, taler, xp });
  const GESCHICHTEN = [
    { id: "zopf", wer: "Bäckerin Rosa", titel: "Der Sonntagszopf", lv: 1, text: "Am Sonntag will das ganze Dorf frischen Zopf. Rosa braucht deine Hilfe, vom Korn bis zum Brot.",
      k: [K("Säe dreimal Weizen auf den Feldern.", { tat: "hat Weizen gesät", n: 3 }, 15, 30), K("Bring 6 Mehl für den Teig.", { liefer: { mehl: 6 } }, 25, 40), K("Bring 4 Brote für den Sonntagstisch.", { liefer: { brot: 4 } }, 40, 60)] },
    { id: "huehner", wer: "Bauer Ueli", titel: "Ein Zuhause für die Hühner", lv: 1, text: "Ueli möchte, dass die Hühner ein sicheres Zuhause bekommen und fleissig Eier legen.",
      k: [K("Baue einen Zaun um ein Tiergebäude.", { tat: "Zaun um", n: 1 }, 15, 30), K("Kaufe 2 Tiere für den Hof.", { tat: "Tier gekauft", n: 2 }, 25, 40), K("Bring 6 Eier für den Hofladen.", { liefer: { eier: 6 } }, 35, 50)] },
    { id: "bretter", wer: "Schreiner Max", titel: "Bretter für das ganze Dorf", lv: 2, text: "Überall wird gebaut! Max kommt mit dem Sägen kaum nach.",
      k: [K("Hole dreimal Holz im Wald.", { tat: "Holz geholt", n: 3 }, 15, 30), K("Arbeite zweimal in einer Werkstatt oder einem Haus.", { tat: "gearbeitet:", n: 2 }, 25, 40), K("Bring 10 Bretter für den Dorfplatz.", { liefer: { bretter: 10 } }, 45, 60)] },
    { id: "fischer", wer: "Fischer Walti", titel: "Der grosse Fang", lv: 3, text: "Walti erzählt vom riesigen Hecht im See. Ob du ihn findest?",
      k: [K("Fange 3 Fische am See.", { tat: "gefangen", n: 3 }, 20, 30), K("Bring 5 Fische zum Räuchern.", { liefer: { fisch: 5 } }, 30, 40), K("Fange noch einmal 5 Fische. Vielleicht ist der grosse Hecht dabei!", { tat: "gefangen", n: 5 }, 50, 70)] },
    { id: "schoen", wer: "Gemeindepräsidentin Ruth", titel: "Das schönste Dorf im Tal", lv: 3, text: "Bald kommt die Jury für das schönste Dorf. Ruth will, dass Sonnweid glänzt.",
      k: [K("Stelle 3 Deko-Sachen im Dorf auf.", { tat: "aufgestellt", n: 3 }, 20, 30), K("Putze 2 Gebäude, bis sie glänzen.", { tat: "geputzt", n: 2 }, 25, 40), K("Schlage ein neues Gebäude für die Klasse vor.", { tat: "schlägt vor", n: 1 }, 40, 60)] },
    { id: "lernen", wer: "Lehrerin Frau Sommer", titel: "Kluge Köpfe", lv: 1, text: "Frau Sommer sagt: Wer viel übt, bringt das ganze Dorf weiter.",
      k: [K("Löse 10 Aufgaben richtig.", { richtig: 10 }, 20, 40), K("Löse 25 Aufgaben richtig.", { richtig: 25 }, 35, 60), K("Löse 50 Aufgaben richtig. Dann bist du ein Rechen- und Schreibprofi!", { richtig: 50 }, 60, 100)] },
    { id: "gaeste", wer: "Bahnhofvorstand Erwin", titel: "Gäste aus dem Zug", lv: 4, text: "Immer mehr Gäste kommen mit dem Zug. Erwin braucht Leute, die ihnen helfen.",
      k: [K("Verkaufe einem Gast am Bahnhof etwas.", { tat: "einem Gast", n: 1 }, 20, 30), K("Liefere 2 Bestellungen von der Bestelltafel.", { tat: "Bestellung geliefert", n: 2 }, 30, 40), K("Verkaufe noch 4 Mal etwas an Gäste.", { tat: "einem Gast", n: 4 }, 50, 70)] },
    { id: "honig", wer: "Imker Fritz", titel: "Süsses vom Bienenhaus", lv: 6, text: "Die Bienen summen im ganzen Dorf. Fritz hat eine süsse Idee.",
      k: [K("Baut ein Bienenhaus.", { bau: "bienenhaus" }, 25, 40), K("Bring 5 Honig.", { liefer: { honig: 5 } }, 30, 50), K("Bring 4 Kerzen aus Bienenwachs (Kerzenzieherei).", { liefer: { kerze: 4 } }, 60, 90)] },
    { id: "tiere", wer: "Tierärztin Dr. Zoe", titel: "Glückliche Tiere", lv: 5, text: "Dr. Zoe schaut, dass es allen Tieren im Dorf und im Tierpark gut geht.",
      k: [K("Füttere 3 Tiere mit ihrem Lieblingsfutter.", { tat: "gefüttert", n: 3 }, 20, 30), K("Im Dorf sollen mindestens 8 Tiere leben.", { tiere: 8 }, 35, 50), K("Bring 2 Salben aus der Kräuterapotheke.", { liefer: { salbe: 2 } }, 60, 90)] },
    { id: "winter", wer: "Weberin Elsbeth", titel: "Warm durch den Winter", lv: 13, text: "Der Winter kommt. Elsbeth will, dass niemand im Dorf friert.",
      k: [K("Bring 6 Wolle von den Schafen.", { liefer: { wolle: 6 } }, 25, 40), K("Bring 4 Garn aus der Spinnerei.", { liefer: { garn: 4 } }, 35, 50), K("Bring 2 Kleider aus der Schneiderei.", { liefer: { kleid: 2 } }, 70, 100)] },
    { id: "mond", wer: "Missionsleiterin Frau Orbit", titel: "Mission Mond", lv: 20, text: "Frau Orbit hat einen grossen Plan: Die Klasse fliegt zum Mond!",
      k: [K("Bring 6 Öl aus der Ölmühle.", { liefer: { oel: 6 } }, 30, 50), K("Baut die erste Rakete «Sonnweid 1» im Weltraumbahnhof.", { rakete: 1 }, 50, 80), K("Fliegt zum Mond und sammelt alle 3 Proben.", { flug: "mond" }, 80, 150)] },
    { id: "planeten", wer: "Astronautin Frau Nova", titel: "Bis zum Rand des Sonnensystems", lv: 24, text: "Frau Nova träumt vom ganzen Sonnensystem. Schafft es die Klasse bis zum Neptun?",
      k: [K("Fliegt zum Mars, dem roten Planeten.", { flug: "mars" }, 60, 100), K("Fliegt zum Jupiter, dem grössten Planeten.", { flug: "jupiter" }, 90, 150), K("Fliegt bis zum Neptun, ganz am Rand.", { flug: "neptun" }, 150, 250)] }
  ];
  const TAG = [
    ["Löse 5 Aufgaben richtig", { richtig: 5 }], ["Säe 3 Felder an", { tat: "gesät", n: 3 }], ["Giesse 3 Felder", { tat: "gegossen", n: 3 }], ["Ernte 3 Mal", { tat: "geerntet", n: 3 }],
    ["Hole 2 Mal Holz oder Stein", { tat: "(Holz|Stein) geholt", n: 2 }], ["Bring Sachen zu einer Baustelle", { tat: "Sachen zur", n: 1 }], ["Arbeite 2 Mal in einem Gebäude", { tat: "gearbeitet:", n: 2 }],
    ["Hole Waren in einem Gebäude ab", { tat: "abgeholt", n: 1 }], ["Füttere ein Tier", { tat: "gefüttert", n: 1 }], ["Verkaufe einem Gast etwas", { tat: "einem Gast", n: 1 }],
    ["Liefere eine Bestellung", { tat: "Bestellung geliefert", n: 1 }], ["Putze ein Gebäude", { tat: "geputzt", n: 1 }], ["Stelle eine Deko auf", { tat: "aufgestellt", n: 1 }], ["Fange einen Fisch", { tat: "gefangen", n: 1 }]
  ];
  let B = null;
  const laden = () => { if (B) return B; try{ B = JSON.parse(localStorage.getItem(BKEY) || "null"); }catch(e){} B = B && typeof B === "object" ? B : {}; B.g = B.g || {}; return B; };
  const merken = () => { try{ localStorage.setItem(BKEY, JSON.stringify(B)); }catch(e){} };
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function tagListe(){
    const b = laden(), d = heute();
    if (!b.tag || b.tag.d !== d){ let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const idx = [];
      while (idx.length < 3){ h = (h * 1103515245 + 12345) >>> 0; const i = h % TAG.length; if (!idx.includes(i)) idx.push(i); }
      b.tag = { d, liste: idx, z: {}, ab: {}, r0: richtigJetzt(), bonus: false }; merken(); }
    return b.tag;
  }
  const richtigJetzt = () => { const S = I().S; return ((S.statistik || {})[S.ich] || {}).r || 0; };
  /* Stand eines Ziels: [jetzt, nötig] */
  function stand(ziel, z, r0){
    const S = I().S;
    if (ziel.tat) return [Math.min(ziel.n, z || 0), ziel.n];
    if (ziel.richtig) return [Math.min(ziel.richtig, Math.max(0, richtigJetzt() - (r0 || 0))), ziel.richtig];
    if (ziel.liefer){ const [k, n] = Object.entries(ziel.liefer)[0]; return [Math.min(n, S.lager[k] || 0), n]; }
    if (ziel.bau) return [Object.values(S.bau).some(b => b.id === ziel.bau && b.fertig) ? 1 : 0, 1];
    if (ziel.tiere) return [Math.min(ziel.tiere, (S.tiere || []).length), ziel.tiere];
    if (ziel.rakete) return [Math.min(ziel.rakete, S.rakete || 0), ziel.rakete];
    if (ziel.flug) return [(S.weltall || {})[ziel.flug] ? 1 : 0, 1];
    return [0, 1];
  }
  const fertigGesch = g => { const s = laden().g[g.id] || { k: 0 }; return s.k >= g.k.length; };
  function kapitel(g){ const b = laden(); const s = b.g[g.id] = b.g[g.id] || { k: 0, z: 0, r0: richtigJetzt() }; return s; }
  /* Eigene Taten zählen (aus log() in hof.js) */
  function tat(n, w){
    const S = I().S; if (!S || n !== S.ich) return; const b = laden(); let neu = false;
    for (const g of GESCHICHTEN){ const s = b.g[g.id]; if (!s || s.k >= g.k.length) continue; const zl = g.k[s.k].ziel; if (zl.tat && new RegExp(zl.tat).test(w)){ s.z = (s.z || 0) + 1; neu = true; } }
    const t = tagListe(); for (const i of t.liste){ const zl = TAG[i][1]; if (zl.tat && !t.ab[i] && new RegExp(zl.tat).test(w)){ t.z[i] = (t.z[i] || 0) + 1; neu = true; } }
    if (neu){ merken(); setTimeout(punkt, 50); }
  }
  function lohn(taler, xp, was){ const { S, speichern, oben, levelPruefen, log, hinweis } = I(); S.lager.taler = (S.lager.taler || 0) + taler; S.xp += xp; S.rang[S.ich] = (S.rang[S.ich] || 0) + 3;
    log(S.ich, `hat geschafft: ${was}`); hinweis(`Geschafft! +${taler} Taler und +${xp} Dorfpunkte`, true); levelPruefen(); speichern(); oben(); }
  function abschliessen(g){
    const s = kapitel(g), k = g.k[s.k]; if (!k) return; const [a, n] = stand(k.ziel, s.z, s.r0); if (a < n) return;
    const S = I().S; if (k.ziel.liefer) for (const [w, m] of Object.entries(k.ziel.liefer)) S.lager[w] = Math.max(0, (S.lager[w] || 0) - m);
    s.k++; s.z = 0; s.r0 = richtigJetzt(); merken(); lohn(k.taler, k.xp, `${g.titel} (${s.k}/${g.k.length})`); menu("g");
  }
  function tagAbschliessen(i){
    const t = tagListe(), zl = TAG[i][1], [a, n] = stand(zl, t.z[i], t.r0); if (a < n || t.ab[i]) return;
    t.ab[i] = true; merken(); lohn(15, 25, `Tagesaufgabe «${TAG[i][0]}»`);
    if (!t.bonus && t.liste.every(j => t.ab[j])){ t.bonus = true; merken(); setTimeout(() => lohn(40, 60, "alle 3 Tagesaufgaben"), 400); }
    menu("t");
  }
  const balken = (a, n) => `<span class="kh-abalken"><i style="width:${Math.round(a / n * 100)}%"></i></span><small>${a} / ${n}</small>`;
  let reiter = "g";
  function menu(r){
    if (r) reiter = r; const { S, menu: m, ov, symbolUrl } = I(), b = laden(), l = (window.HofDaten.levelAus ? window.HofDaten.levelAus(S.xp) : 1);
    const lv = I().lv ? I().lv() : l;
    const tabs = `<div class="kh-kats"><button class="${reiter === "g" ? "an" : ""}" data-r="g">Geschichten <small>${GESCHICHTEN.filter(fertigGesch).length}/${GESCHICHTEN.length}</small></button><button class="${reiter === "t" ? "an" : ""}" data-r="t">Tagesaufgaben</button></div>`;
    let html = "";
    if (reiter === "g"){
      html = `<p>Die Leute im Dorf haben Geschichten für dich. Jede hat 3 Kapitel. Dein Fortschritt gilt für dieses Gerät, die Belohnung bekommt das ganze Dorf.</p><div class="kh-gesch">${GESCHICHTEN.map(g => {
        const s = b.g[g.id] || { k: 0, z: 0 }, zu = lv < g.lv, fertig = s.k >= g.k.length, k = g.k[Math.min(s.k, g.k.length - 1)];
        let unten = "";
        if (zu) unten = `<small class="kh-azu">ab Level ${g.lv}</small>`;
        else if (fertig) unten = `<small class="kh-afertig">Ganze Geschichte geschafft</small>`;
        else { const st = kapitel(g), [a, n] = stand(k.ziel, st.z, st.r0), ware = k.ziel.liefer ? Object.keys(k.ziel.liefer)[0] : null;
          unten = `<div class="kh-akap"><b>Kapitel ${s.k + 1}:</b> ${E(k.t)}</div><div class="kh-astand">${ware ? `<img src="${symbolUrl(ware)}" alt="">` : ""}${balken(a, n)}<span class="kh-alohn">+${k.taler} Taler</span>${a >= n ? `<button class="kh-knopf klein" data-g="${g.id}"><b>${k.ziel.liefer ? "Abgeben" : "Abschliessen"}</b></button>` : ""}</div>`; }
        return `<div class="kh-ag${zu ? " zu" : ""}${fertig ? " fertig" : ""}"><div class="kh-akopf"><b>${E(g.titel)}</b><span>${E(g.wer)}</span><i>${[0, 1, 2].map(i => `<em class="${i < s.k ? "an" : ""}"></em>`).join("")}</i></div>${zu ? "" : `<p>${E(g.text)}</p>`}${unten}</div>`; }).join("")}</div>`;
    } else {
      const t = tagListe();
      html = `<p>Jeden Tag gibt es 3 neue Aufgaben. Jede bringt <b>15 Taler</b>, alle 3 zusammen nochmals <b>40 Taler</b>.</p><div class="kh-gesch">${t.liste.map(i => { const [name, zl] = TAG[i], [a, n] = stand(zl, t.z[i], t.r0), ab = t.ab[i];
        return `<div class="kh-ag${ab ? " fertig" : ""}"><div class="kh-akopf"><b>${E(name)}</b></div><div class="kh-astand">${balken(ab ? n : a, n)}${ab ? `<small class="kh-afertig">erledigt</small>` : a >= n ? `<button class="kh-knopf klein" data-t="${i}"><b>Abholen</b></button>` : ""}</div></div>`; }).join("")}</div>${t.bonus ? `<p class="kh-afertig">Alle Tagesaufgaben geschafft! Morgen gibt es neue.</p>` : ""}`;
    }
    m("Aufgabenbuch", tabs + html, [], true);
    const o = ov(); o.querySelectorAll("[data-r]").forEach(x => x.onclick = () => menu(x.dataset.r));
    o.querySelectorAll("[data-g]").forEach(x => x.onclick = () => abschliessen(GESCHICHTEN.find(g => g.id === x.dataset.g)));
    o.querySelectorAll("[data-t]").forEach(x => x.onclick = () => tagAbschliessen(+x.dataset.t));
    punkt();
  }
  /* Punkt am Knopf «Aufgaben», wenn etwas abgeholt werden kann */
  function bereit(){
    const S = I().S; if (!S) return 0; const b = laden(), lv = I().lv ? I().lv() : 1; let n = 0;
    for (const g of GESCHICHTEN){ if (lv < g.lv) continue; const s = b.g[g.id] || { k: 0 }; if (s.k >= g.k.length) continue; const st = kapitel(g), [a, m] = stand(g.k[s.k].ziel, st.z, st.r0); if (a >= m) n++; }
    const t = tagListe(); for (const i of t.liste){ if (t.ab[i]) continue; const [a, m] = stand(TAG[i][1], t.z[i], t.r0); if (a >= m) n++; }
    return n;
  }
  function punkt(){ try{ const o = I().ov(); const p = o && o.querySelector(".kh-punkt"); if (p){ const n = bereit(); p.hidden = !n; p.textContent = n || ""; } }catch(e){} }
  setInterval(() => { if (window.KlassenHof && KlassenHof.offen && KlassenHof.offen()) punkt(); }, 4000);
  function neu(){ B = null; }
  window.KlassenHofAuftrag = { menu, tat, neu, punkt, GESCHICHTEN, TAG, _B: () => laden() };
})();
