/* Klassenhof Sonnweid: Dorffest-Kalender, Tierpark-Bewertung, Klassen-Zeitung und Abzeichen
   (Pipo 17.12.2026: Ideenliste «alles ausser 7 6 5» → Punkte 1, 2, 3 und 8).
   - Dorffest: jede Woche ein anderes Fest (nach Kalenderwoche, kein Weihnachtsthema). Die Klasse sammelt gemeinsam
     die Waren dafür. Geschafft = Fest mit Wimpeln beim Rathaus, Taler und Dorfpunkte.
   - Tierpark-Bewertung: Gäste geben 1 bis 5 Sterne (Arten, Glück, Sauberkeit, Schmuck) und sagen, was fehlt.
   - Klassen-Zeitung «Sonnweider Bote»: wird aus dem Spielstand geschrieben, mit Rätsel der Woche.
   - Abzeichen: 24 Abzeichen für das ganze Dorf. Braucht hof.js (KlassenHof._innen). */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const D = () => window.HofDaten;
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const name = k => (D().SACHEN[k] || (window.KlassenHofInnen && KlassenHofInnen.NEU[k]) || { name: k }).name;
  const sym = k => I().symbolUrl(k);

  /* ---------- Kalenderwoche ---------- */
  function kw(d = new Date()){ const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const tag = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - tag); const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 100 + Math.ceil(((t - j) / 864e5 + 1) / 7); }
  const wocheNr = w => (Math.floor(w / 100) * 53 + w % 100);

  /* ---------- Dorffest-Kalender ---------- */
  const FESTE = [
    { id: "brot", t: "Brotfest", x: "Das ganze Dorf backt zusammen. Auf dem Platz steht ein langer Tisch mit frischem Brot.", w: { weizen: 40, mehl: 12, brot: 8 }, f: ["#e0a040", "#f8d860", "#c06030"] },
    { id: "blumen", t: "Blumenfest", x: "Alle schmücken ihre Häuser. Die schönste Blumenkiste gewinnt.", w: { sonnenblume: 20, lavendel: 16, holz: 20 }, f: ["#e85a8a", "#f8d040", "#9a6ad8"] },
    { id: "tier", t: "Tierparkfest", x: "Die Tiere bekommen ein Festessen. Die Gäste dürfen beim Füttern zuschauen.", w: { ruebli: 30, salat: 20, kohl: 12 }, f: ["#5aa843", "#f0c030", "#e07a30"] },
    { id: "ernte", t: "Erntefest", x: "Der grosse Erntewagen fährt durchs Dorf. Wer am meisten bringt, darf vorne sitzen.", w: { kartoffel: 30, kuerbis: 10, mais: 20 }, f: ["#d88030", "#f0c030", "#8a5a32"] },
    { id: "musik", t: "Musikfest", x: "Auf der Bühne beim Rathaus spielt die Dorfmusik. Dafür braucht es eine neue Bühne.", w: { bretter: 20, holz: 30, honig: 6 }, f: ["#3f8fd0", "#f8f0e0", "#d83a2e"] },
    { id: "beeren", t: "Beerenfest", x: "Heute gibt es Kuchen und Saft aus Beeren für alle.", w: { erdbeere: 20, heidelbeere: 20, eier: 10 }, f: ["#c83a5a", "#5a4ad0", "#f8d8e0"] },
    { id: "fischer", t: "Fischerfest", x: "Am See wird gegrillt. Die Fischer erzählen, welcher Fisch der grösste war.", w: { fisch: 10, kraeuter: 12, holz: 20 }, f: ["#3f8fd0", "#f8f0e0", "#2e6aa0"] },
    { id: "markt", t: "Wollmarkt", x: "Händler kommen mit dem Zug. Alle zeigen Wolle, Käse und Milch.", w: { wolle: 10, kaese: 6, milch: 12 }, f: ["#f4f0e8", "#c8a878", "#7a5a8a"] },
    { id: "sport", t: "Dorf-Spieltag", x: "Sackhüpfen, Seilziehen und ein Lauf rund ums Dorf. Am Schluss gibt es für alle etwas zu essen.", w: { brot: 6, apfel: 20, stein: 20 }, f: ["#d83a2e", "#f8f0e0", "#3f8fd0"] },
    { id: "lehm", t: "Töpferfest", x: "Alle formen Töpfe aus Lehm. Die schönsten kommen ins Museum.", w: { lehm: 20, holz: 20, schilf: 10 }, f: ["#b8784a", "#f0c030", "#5a8a4a"] },
    { id: "honig", t: "Bienenfest", x: "Der Imker zeigt die Bienenstöcke. Es gibt Honigbrot für alle.", w: { honig: 10, brot: 6, sonnenblume: 12 }, f: ["#f0c030", "#2b1d14", "#f8f0e0"] },
    { id: "berg", t: "Bergwerksfest", x: "Die Bergleute führen durch das Bergwerk. Wer Erz findet, bekommt eine Medaille.", w: { erz: 16, stein: 30, kartoffel: 20 }, f: ["#7e7e88", "#e0a050", "#8ae0f8"] }
  ];
  const LOHN_FEST = { taler: 60, xp: 120 };
  const festVon = w => FESTE[wocheNr(w) % FESTE.length];
  function festStand(){
    const S = I().S, w = kw(), def = festVon(w);
    if (!S.fest || S.fest.w !== w){ const alt = S.fest; S.fest = { w, id: def.id, hab: {}, wer: {}, fertig: false }; if (alt && alt.fertig) S.festeZahl = (S.festeZahl || 0); }
    return { st: S.fest, def };
  }
  const festAnteil = ({ st, def }) => { const g = Object.values(def.w).reduce((a, b) => a + b, 0), h = Object.entries(def.w).reduce((a, [k, v]) => a + Math.min(v, st.hab[k] || 0), 0); return Math.round(h / g * 100); };
  const BEITRAG = 5;
  function festMenu(){
    const { S, menu, arbeit, log, speichern, hinweis, PLAETZE, T, E: e } = I(), fs = festStand(), { st, def } = fs, p = PLAETZE.find(p => p.id === "rat");
    const kommt = [1, 2, 3].map(n => { const d = new Date(Date.now() + n * 7 * 864e5); return { n, f: festVon(kw(d)) }; });
    const zeilen = Object.entries(def.w).map(([k, v]) => { const h = Math.min(v, st.hab[k] || 0); return `<div class="kh-festzeile"><img src="${sym(k)}" alt=""><b>${e(name(k))}</b><span class="kh-festbalken"><i style="width:${Math.round(h / v * 100)}%"></i></span><small>${h} von ${v}</small></div>`; }).join("");
    const wer = Object.entries(st.wer).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, z]) => `${e(n)} (${z})`).join(", ");
    const knoepfe = st.fertig ? [] : Object.entries(def.w).filter(([k, v]) => (st.hab[k] || 0) < v).map(([k, v]) => {
      const n = Math.min(BEITRAG, v - (st.hab[k] || 0));
      return { t: `${n} ${name(k)} bringen`, sub: "1 Aufgabe lösen", nein: (S.lager[k] || 0) < n && KlassenHof._innen().fehltText({ [k]: n }),
        go: () => arbeit((p.x + 2) * T, (p.y + p.h) * T + 6, () => {
          S.lager[k] -= n; st.hab[k] = (st.hab[k] || 0) + n; st.wer[S.ich] = (st.wer[S.ich] || 0) + n; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
          log(S.ich, `hat ${n} ${name(k)} für das ${def.t} gebracht`);
          if (Object.entries(def.w).every(([k2, v2]) => (st.hab[k2] || 0) >= v2)){
            st.fertig = true; S.festeZahl = (S.festeZahl || 0) + 1; S.lager.taler = (S.lager.taler || 0) + LOHN_FEST.taler; S.xp += LOHN_FEST.xp;
            log("Das Dorf", `feiert das ${def.t}`); hinweis(`Das ${def.t} kann beginnen! Beim Rathaus hängen Wimpel. +${LOHN_FEST.taler} Taler für die Dorfkasse.`, true);
          }
          speichern();
        }, 4, festMenu) };
    });
    menu("Dorffest-Kalender", `<div class="kh-fest${st.fertig ? " gefeiert" : ""}"><div class="kh-festkopf"><span class="kh-wimpel">${def.f.map(c => `<i style="background:${c}"></i>`).join("")}${def.f.map(c => `<i style="background:${c}"></i>`).join("")}</span><b>Diese Woche: ${e(def.t)}</b></div>
      <p>${e(def.x)}</p>${st.fertig ? `<p class="kh-gut"><b>Geschafft!</b> Das Dorf feiert. Beim Rathaus hängen Wimpel bis Sonntag.</p>` : `<p>Die ganze Klasse sammelt zusammen. Ist alles da, beginnt das Fest: <b>+${LOHN_FEST.taler} Taler</b> und <b>+${LOHN_FEST.xp} Dorfpunkte</b>.</p>`}
      ${zeilen}${wer ? `<p class="kh-klein">Am meisten gebracht: ${wer}</p>` : ""}</div>
      <h4 class="kh-festh">Die nächsten Feste</h4><div class="kh-festliste">${kommt.map(({ n, f }) => `<div><span class="kh-wimpel klein">${f.f.map(c => `<i style="background:${c}"></i>`).join("")}</span><b>${e(f.t)}</b><small>${n === 1 ? "nächste Woche" : `in ${n} Wochen`}</small></div>`).join("")}</div>
      <p class="kh-klein">Bis jetzt gefeiert: ${S.festeZahl || 0} ${(S.festeZahl || 0) === 1 ? "Fest" : "Feste"}.</p>`, knoepfe.slice(0, 3), true);
  }
  /* Wimpelkette über dem Rathausplatz, solange das Fest läuft */
  function zeichnen(g, t){
    const S = I().S; if (!S.fest || !S.fest.fertig || S.fest.w !== kw()) return;
    const def = FESTE.find(f => f.id === S.fest.id); if (!def) return;
    const p = I().PLAETZE.find(p => p.id === "rat"), T = I().T; if (!p) return;
    const x0 = p.x * T - 10, x1 = (p.x + p.w) * T + 10, y0 = p.y * T - 4;
    g.fillStyle = "#6a4228"; g.fillRect(x0 - 1, y0 - 2, 2, 26); g.fillRect(x1 - 1, y0 - 2, 2, 26);
    const n = Math.round((x1 - x0) / 6);
    for (let i = 0; i <= n; i++){
      const x = x0 + (x1 - x0) * i / n, s = Math.sin(i / n * Math.PI) * 7, y = y0 + s + Math.sin(t / 400 + i) * .6;
      g.fillStyle = "#2b1d14"; g.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (i % 2 === 0 && i < n){ g.fillStyle = def.f[(i / 2) % def.f.length]; const xx = Math.round(x), yy = Math.round(y) + 1; g.fillRect(xx, yy, 4, 2); g.fillRect(xx + 1, yy + 2, 2, 2); g.fillRect(xx + 1, yy + 4, 1, 1); }
    }
  }

  /* ---------- Tierpark-Bewertung ---------- */
  function bewertung(){
    const { S, tierGlueck, glanz } = I();
    const geb = Object.values(S.bau).filter(b => b && b.fertig && (D().GEBAEUDE.find(g => g.id === b.id) || {}).geh);
    const tiere = S.tiere || [];
    const arten = new Set(tiere.map(t => t.art)).size;
    const glueck = tiere.length ? tiere.reduce((a, t) => a + tierGlueck(t), 0) / tiere.length : 0;
    const sauber = geb.length ? geb.reduce((a, b) => a + glanz(b), 0) / geb.length : 0;
    const schmuck = (S.deko || []).length;
    const namen = tiere.filter(t => t.name).length;
    const teile = [
      { k: "arten", t: "Viele Tierarten", w: Math.min(1, arten / 25), tipp: "Holt neue Tierarten in die Gehege. Die Gäste wollen Abwechslung." },
      { k: "glueck", t: "Glückliche Tiere", w: glueck / 100, tipp: "Streichelt und füttert die Tiere. Glückliche Tiere spielen und die Gäste lachen." },
      { k: "sauber", t: "Saubere Gehege", w: sauber / 100, tipp: "Putzt die Gehege. Staubige Häuser gefallen niemandem." },
      { k: "schmuck", t: "Schöner Weg und Schmuck", w: Math.min(1, schmuck / 30), tipp: "Stellt Bänke, Blumen und Laternen auf. Dann bleiben die Gäste länger." },
      { k: "namen", t: "Tiere mit Namen", w: tiere.length ? namen / tiere.length : 0, tipp: "Gebt den Tieren Namen. Die Kinder unter den Gästen fragen immer danach." }
    ];
    const roh = geb.length ? teile.reduce((a, x) => a + x.w, 0) / teile.length : 0;
    const sterne = geb.length ? Math.max(1, Math.round(roh * 10) / 2) : 0;
    return { sterne, teile, arten, tiere: tiere.length, geb: geb.length };
  }
  const sternHtml = n => `<span class="kh-bsterne">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i ? "voll" : n >= i - .5 ? "halb" : ""}"></i>`).join("")}</span>`;
  const STIMMEN = {
    hoch: ["«Der schönste Tierpark weit und breit!»", "«Wir kommen nächste Woche wieder.»", "«So glückliche Tiere habe ich noch nie gesehen.»"],
    mittel: ["«Schön hier, aber es könnte noch mehr Tiere geben.»", "«Die Tiere sind süss. Ein paar Bänke wären gut.»", "«Gefällt mir. Nur etwas staubig.»"],
    tief: ["«Hier ist es noch ziemlich leer.»", "«Die Tiere sehen traurig aus.»", "«Wir fahren lieber wieder mit dem Zug weiter.»"]
  };
  function tierparkMenu(){
    const { menu, E: e } = I(), b = bewertung();
    if (!b.geb){ menu("Tierpark-Bewertung", `<p>Noch gibt es kein Tiergehege. Baut zuerst ein Gehege und einen Zaun. Dann kommen die ersten Gäste und geben Sterne.</p>`, []); return; }
    const art = b.sterne >= 4 ? "hoch" : b.sterne >= 2.5 ? "mittel" : "tief", st = STIMMEN[art], tag = new Date().getDate();
    const schwach = [...b.teile].sort((a, c) => a.w - c.w)[0];
    menu("Tierpark-Bewertung", `<div class="kh-bkopf">${sternHtml(b.sterne)}<b>${String(b.sterne).replace(".", ",")} von 5 Sternen</b></div>
      <p class="kh-klein">${b.tiere} Tiere, ${b.arten} Arten, ${b.geb} Gehege</p>
      <div class="kh-bstimme">${st[tag % 3]}</div>
      ${b.teile.map(x => `<div class="kh-festzeile"><b>${e(x.t)}</b><span class="kh-festbalken"><i style="width:${Math.round(x.w * 100)}%"></i></span><small>${Math.round(x.w * 100)} %</small></div>`).join("")}
      <p><b>Tipp von Fridolin:</b> ${e(schwach.tipp)}</p>`, [], true);
  }

  /* ---------- Klassen-Zeitung «Sonnweider Bote» ---------- */
  function raetsel(w){
    let s = wocheNr(w) * 9301 + 49297; const r = n => { s = (s * 9301 + 49297) % 233280; return Math.floor(s / 233280 * n); };
    const a = 3 + r(7), b = 4 + r(9), c = 2 + r(5);
    const R = [
      () => [`Im Hühnerhaus legen ${a} Hühner jeden Tag ${c} Eier. Wie viele Eier sind es in einer Woche?`, a * c * 7 + " Eier"],
      () => [`Ein Zug bringt ${b * 10} Gäste. ${a * 5} steigen beim Bahnhof aus. Wie viele fahren weiter?`, (b * 10 - a * 5) + " Gäste"],
      () => [`Ein Zaun braucht 10 Holz. Wie viel Holz braucht es für ${a} Zäune und ${c} Bretter zu je 4 Holz?`, (a * 10 + c * 4) + " Holz"],
      () => [`Ein Kuchen kostet ${b} Taler. Lina kauft ${c} Kuchen und zahlt mit 50 Talern. Wie viel bekommt sie zurück?`, (50 - b * c >= 0 ? 50 - b * c : 100 - b * c) + " Taler" + (50 - b * c < 0 ? " (sie zahlt mit 100)" : "")],
      () => [`Im Obstgarten stehen ${a} Reihen mit je ${b} Bäumen. Wie viele Bäume sind es?`, a * b + " Bäume"],
      () => [`Die Schafe geben ${b} Wolle pro Tag. Nach wie vielen Tagen hat das Dorf ${b * a} Wolle?`, a + " Tage"]
    ];
    return R[r(R.length)]();
  }
  function zeitung(){
    const { S, menu, E: e, lv, tierGlueck } = I(), w = kw(), fs = festStand(), b = bewertung();
    const log = S.log || [];
    const gross = log.find(l => /fertig gebaut|gekauft|feiert|Level/.test(l.w)) || log[0];
    const top = Object.entries(S.rang || {}).filter(([n]) => n && n !== "Du").sort((a, c) => c[1] - a[1]).slice(0, 3);
    const neuTier = [...(S.tiere || [])].filter(t => t.name).slice(-1)[0];
    const tierArt = neuTier && (D().TIERARTEN.find(a => a.id === neuTier.art) || {}).name;
    const [frage, antwort] = raetsel(w);
    const bahn = S.bahn || {};
    const kwTxt = w % 100;
    menu("Sonnweider Bote", `<div class="kh-zeitung">
      <div class="kh-zkopf"><b>Sonnweider Bote</b><small>Die Zeitung der Klasse · Woche ${kwTxt} · Dorf-Level ${lv()}</small></div>
      ${S.auftrag && S.auftrag.t ? `<div class="kh-zauftrag"><b>Auftrag von Herrn Wetter:</b> ${e(S.auftrag.t)}</div>` : ""}
      <div class="kh-zspalten">
        <section><h4>Schlagzeile</h4><p class="kh-zgross">${gross ? `${e(gross.n)} ${e(gross.w)}!` : "Ein ruhiger Tag in Sonnweid."}</p>
          <h4>Dorffest</h4><p>Diese Woche ist <b>${e(fs.def.t)}</b>. ${fs.st.fertig ? "Es wird gefeiert!" : `Es fehlt noch etwas: ${festAnteil(fs)} % ist gesammelt.`}</p>
          <h4>Bahnhof</h4><p>${bahn.verdient ? `Die Gäste haben schon ${bahn.verdient} Taler im Dorf gelassen. ${bahn.geholfen || 0} Mal hat die Klasse bei Rechenfragen geholfen.` : "Noch hat kein Gast etwas gekauft. Wer begrüsst die nächsten?"}</p></section>
        <section><h4>Die Fleissigsten</h4>${top.length ? `<ol>${top.map(([n, p]) => `<li><b>${e(n)}</b> ${p} Baupunkte</li>`).join("")}</ol>` : "<p>Noch niemand. Wer fängt an?</p>"}
          <h4>Aus dem Tierpark</h4><p>${b.geb ? `Die Gäste geben ${String(b.sterne).replace(".", ",")} von 5 Sternen.` : "Bald gibt es einen Tierpark."}${neuTier ? ` Neu bei uns: <b>${e(neuTier.name)}</b>${tierArt ? ` (${e(tierArt)})` : ""}, Götti oder Gotti ist ${e(neuTier.pate)}. Glück: ${tierGlueck(neuTier)} %.` : ""}</p>
          <h4>Rätsel der Woche</h4><p>${e(frage)}</p><details class="kh-zloes"><summary>Lösung zeigen</summary><b>${e(antwort)}</b></details></section>
      </div>
      <div class="kh-zfuss">Zuletzt im Dorf: ${log.slice(0, 4).map(l => `${e(l.n)} ${e(l.w)}`).join(" · ") || "noch nichts"}</div></div>`, [], true);
  }

  /* ---------- Abzeichen ---------- */
  const zahl = (S, f) => Object.values(S.bau).filter(b => b && b.fertig && (!f || f(b))).length;
  const logHat = (S, re) => (S.log || []).some(l => re.test(l.w));
  const ABZEICHEN = [
    { id: "erstes", t: "Erster Bau", x: "Ein Gebäude fertig gebaut", s: "bretter", ok: S => zahl(S, b => b.id !== "rathaus" && b.id !== "huehnerhaus") >= 1 },
    { id: "zehn", t: "Kleines Dorf", x: "10 Gebäude fertig", s: "holz", ok: S => zahl(S) >= 10 },
    { id: "dreissig", t: "Grosses Dorf", x: "30 Gebäude fertig", s: "stein", ok: S => zahl(S) >= 30 },
    { id: "stufe5", t: "Baumeister", x: "Ein Gebäude auf Stufe 5", s: "bretter", ok: S => Object.values(S.bau).some(b => b && b.stufe >= 5) },
    { id: "gold", t: "Goldenes Dach", x: "Ein Gebäude auf Stufe 10", s: "erz", ok: S => Object.values(S.bau).some(b => b && b.stufe >= 10) },
    { id: "land1", t: "Neues Land", x: "Das erste Landstück gekauft", s: "kartoffel", ok: S => (S.land || 0) >= 1 },
    { id: "land6", t: "Grossgrundbesitz", x: "6 Landstücke gekauft", s: "mais", ok: S => (S.land || 0) + Object.keys(S.landX || {}).length >= 6 },
    { id: "lv10", t: "Level 10", x: "Das Dorf hat Level 10", s: "sonnenblume", ok: () => I().lv() >= 10 },
    { id: "lv30", t: "Level 30", x: "Das Dorf hat Level 30", s: "kuerbis", ok: () => I().lv() >= 30 },
    { id: "lv60", t: "Level 60", x: "Level 60 erreicht", s: "honig", ok: () => I().lv() >= 60 }, { id: "lv100", t: "Level 100", x: "Level 100 erreicht", s: "honig", ok: () => I().lv() >= 100 }, { id: "lv150", t: "Level 150", x: "Level 150 erreicht", s: "honig", ok: () => I().lv() >= 150 }, { id: "lv200", t: "Level 200", x: "Das höchste Level", s: "honig", ok: () => I().lv() >= 200 },
    { id: "tier1", t: "Erstes Tier", x: "Ein Tier wohnt im Dorf", s: "eier", ok: S => (S.tiere || []).length >= 1 },
    { id: "tier20", t: "Tierfreunde", x: "20 Tiere im Dorf", s: "milch", ok: S => (S.tiere || []).length >= 20 },
    { id: "arten10", t: "Kleiner Zoo", x: "10 verschiedene Tierarten", s: "wolle", ok: S => new Set((S.tiere || []).map(t => t.art)).size >= 10 },
    { id: "taufe", t: "Götti und Gotti", x: "10 Tiere haben einen Namen", s: "federn", ok: S => (S.tiere || []).filter(t => t.name).length >= 10 },
    { id: "zoo4", t: "Beliebter Tierpark", x: "4 Sterne in der Tierpark-Bewertung", s: "apfel", ok: () => bewertung().sterne >= 4 },
    { id: "fest1", t: "Erstes Fest", x: "Ein Dorffest gefeiert", s: "brot", ok: S => (S.festeZahl || 0) >= 1 },
    { id: "fest5", t: "Festdorf", x: "5 Dorffeste gefeiert", s: "erdbeere", ok: S => (S.festeZahl || 0) >= 5 },
    { id: "bestell", t: "Lieferdienst", x: "Eine Bestellung geliefert", s: "weizen", ok: S => logHat(S, /Bestellung geliefert/) },
    { id: "gast10", t: "Gastfreundlich", x: "10 Gästen beim Rechnen geholfen", s: "kraeuter", ok: S => ((S.bahn || {}).geholfen || 0) >= 10 },
    { id: "taler500", t: "Volle Kasse", x: "500 Taler in der Dorfkasse", s: "kaese", ok: S => (S.lager.taler || 0) >= 500 },
    { id: "fisch", t: "Angler", x: "10 Fischarten gefangen", s: "fisch", ok: S => Object.keys(S.fischbuch || {}).length >= 10 },
    { id: "museum", t: "Schatzsucher", x: "5 Fundstücke im Museum", s: "lehm", ok: S => Object.keys(S.funde || {}).length >= 5 },
    { id: "deko20", t: "Schönes Dorf", x: "20 Verzierungen aufgestellt", s: "lavendel", ok: S => (S.deko || []).length >= 20 },
    { id: "sauber", t: "Blitzblank", x: "Alle Gebäude über 80 % Glanz", s: "salat", ok: S => { const g = Object.values(S.bau).filter(b => b && b.fertig); return g.length >= 3 && g.every(b => I().glanz(b) >= 80); } }
  ];
  function abzeichenPruefen(){
    const S = I().S; S.abz = S.abz || {}; const neu = [];
    for (const a of ABZEICHEN) if (!S.abz[a.id]){ let ok = false; try { ok = a.ok(S); } catch (e){} if (ok){ S.abz[a.id] = { von: S.ich }; neu.push(a); } }
    return neu;
  }
  function abzeichenMenu(){
    const { S, menu, E: e } = I(); abzeichenPruefen(); I().speichern();
    const n = ABZEICHEN.filter(a => S.abz[a.id]).length;
    menu("Abzeichen des Dorfes", `<p><b>${n} von ${ABZEICHEN.length}</b> Abzeichen hat die Klasse schon. Abzeichen gehören allen zusammen.</p>
      <div class="kh-abzliste">${ABZEICHEN.map(a => { const h = S.abz[a.id]; return `<div class="kh-abz${h ? " hat" : ""}"><span class="kh-abzrund"><img src="${sym(a.s)}" alt=""></span><b>${e(a.t)}</b><small>${e(a.x)}</small>${h && h.von && h.von !== "Du" ? `<small class="kh-abzvon">als ${e(h.von)} da war</small>` : ""}</div>`; }).join("")}</div>`, [], true);
  }
  /* alle 20 s prüfen, neue Abzeichen melden */
  let uhr = 0;
  function takt(){
    festPruefen();
    const n = Date.now(); if (n - uhr < 20000) return; uhr = n;
    try { const neu = abzeichenPruefen(); if (neu.length){ I().hinweis(`Neues Abzeichen: «${neu[0].t}»! ${neu[0].x}.`, true); I().log("Das Dorf", `hat das Abzeichen «${neu[0].t}» bekommen`); I().speichern(); } } catch (e){}
  }

  /* ---------- Klassenfest mit Feuerwerk und Pokal (Pipo 17.12.: «Klassenfest mit Feuerwerk und Pokal») ---------- */
  const FEST_LV = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
  function pokalBild(gold = true){
    const c = document.createElement("canvas"); c.width = 24; c.height = 28; const g = c.getContext("2d"), R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    const f = gold ? ["#8a5a10", "#e0a020", "#f8d860", "#fff4b0"] : ["#5a5a64", "#a8a8b4", "#d8d8e0", "#ffffff"];
    R(3, 2, 18, 2, "#2b1d14"); R(2, 4, 2, 6, "#2b1d14"); R(20, 4, 2, 6, "#2b1d14"); R(4, 4, 16, 9, f[1]); R(5, 4, 3, 8, f[2]); R(6, 5, 1, 5, f[3]);
    R(4, 13, 16, 1, "#2b1d14"); R(5, 13, 14, 3, f[1]); R(9, 16, 6, 4, f[0]); R(10, 16, 2, 4, f[1]); R(6, 20, 12, 2, f[1]); R(5, 22, 14, 4, "#6a4228"); R(6, 23, 12, 2, "#8a5a32"); R(9, 23, 6, 1, f[2]);
    R(0, 4, 4, 2, f[1]); R(0, 4, 2, 6, f[1]); R(0, 9, 5, 2, f[1]); R(20, 4, 4, 2, f[1]); R(22, 4, 2, 6, f[1]); R(19, 9, 5, 2, f[1]);
    return c.toDataURL();
  }
  let fw = null;
  function feuerwerk(sek = 12){
    const ov = I().ov(), welt = ov && ov.querySelector(".kh-welt"); if (!welt) return;
    if (fw) fw.c.remove();
    const c = document.createElement("canvas"); c.className = "kh-feuerwerk"; welt.appendChild(c);
    const W = c.width = Math.max(160, Math.round(welt.clientWidth / 3)), H = c.height = Math.max(100, Math.round(welt.clientHeight / 3)), g = c.getContext("2d");
    const F = ["#f8d860", "#e85a8a", "#5ab8f0", "#7ad860", "#f08a30", "#c88af0", "#ffffff"];
    const teile = [], raketen = []; let ende = performance.now() + sek * 1000, letzt = performance.now();
    fw = { c };
    const schritt = t => {
      if (!c.isConnected) return; const dt = Math.min(50, t - letzt); letzt = t;
      g.clearRect(0, 0, W, H);
      if (t < ende && Math.random() < dt / 260) raketen.push({ x: W * (.15 + Math.random() * .7), y: H, vy: -(.09 + Math.random() * .05), bis: H * (.15 + Math.random() * .35), f: F[Math.floor(Math.random() * F.length)] });
      for (let i = raketen.length - 1; i >= 0; i--){ const r = raketen[i]; r.y += r.vy * dt; g.fillStyle = "#fff4c0"; g.fillRect(Math.round(r.x), Math.round(r.y), 1, 2);
        if (r.y <= r.bis){ raketen.splice(i, 1); const n = 26 + Math.floor(Math.random() * 14); for (let k = 0; k < n; k++){ const w = k / n * Math.PI * 2, v = .03 + Math.random() * .03; teile.push({ x: r.x, y: r.y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 1400 + Math.random() * 500, f: Math.random() < .2 ? "#ffffff" : r.f }); } if (window.KlassenHofWelt) KlassenHofWelt.ton("pling"); } }
      for (let i = teile.length - 1; i >= 0; i--){ const p = teile[i]; p.t -= dt; if (p.t <= 0){ teile.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .00004 * dt; p.vx *= .995;
        if (p.t > 300 || Math.floor(p.t / 60) % 2){ g.fillStyle = p.f; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); } }
      if (t < ende || teile.length || raketen.length) requestAnimationFrame(schritt); else { c.remove(); if (fw && fw.c === c) fw = null; }
    };
    requestAnimationFrame(schritt);
  }
  function klassenfest(lvl, vonLehrer){
    const { S, menu, E: e, log, speichern, hinweis } = I();
    const top = Object.entries(S.rang || {}).filter(([n]) => n && n !== "Du").sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
    S.pokale = S.pokale || []; S.pokale.push({ lv: lvl, top, d: new Date().toLocaleDateString("de-CH"), u: "k" + Date.now().toString(36) });
    S.lager.taler = (S.lager.taler || 0) + 100;
    log("Das Dorf", vonLehrer ? "feiert ein Klassenfest mit Herrn Wetter" : `feiert das Klassenfest für Level ${lvl}`); speichern();
    feuerwerk(14);
    menu("Klassenfest!", `<div class="kh-kfest"><img src="${pokalBild(lvl >= 30)}" alt="Pokal" class="kh-pokal"><div><b>${vonLehrer ? "Herr Wetter lädt zum Klassenfest ein!" : `Level ${lvl} geschafft!`}</b>
      <p>Die ganze Klasse hat zusammen gearbeitet. Das Dorf feiert mit Feuerwerk, und ein neuer Pokal kommt in den Pokalschrank im Rathaus.</p>
      ${top.length ? `<p>Am meisten mitgeholfen: <b>${top.map(e).join(", ")}</b></p>` : ""}<p class="kh-gut">+100 Taler für die Dorfkasse</p></div></div>`, [{ t: "Nochmals Feuerwerk", sub: "", go: () => feuerwerk(8) }], true);
  }
  let festUhr = 0;
  function festPruefen(){
    const n = Date.now(); if (n - festUhr < 5000) return; festUhr = n;
    const S = I().S; if (!S) return; const l = I().lv();
    if (!S.kfLv){ S.kfLv = FEST_LV.filter(x => x < l); I().speichern(); }   /* schon erreichte Levels nicht nachfeiern */
    const neu = FEST_LV.filter(x => x <= l && !S.kfLv.includes(x));
    if (!neu.length) return;
    const x = Math.max(...neu); S.kfLv.push(...neu); klassenfest(x);
  }
  function pokalschrank(){
    const { S, menu, E: e } = I(), p = S.pokale || [];
    menu("Pokalschrank", p.length ? `<div class="kh-pokale">${p.map(x => `<div class="kh-pk"><img src="${pokalBild(x.lv >= 30)}" alt=""><b>${x.lv ? `Level ${x.lv}` : "Klassenfest"}</b><small>${e(x.d || "")}</small>${x.top && x.top.length ? `<small>${x.top.map(e).join(", ")}</small>` : ""}</div>`).join("")}</div>` : `<p>Noch kein Pokal. Bei Level ${FEST_LV.join(", ")} feiert die Klasse ein Klassenfest mit Feuerwerk und Pokal.</p>`, [], true);
  }

  /* ---------- Knöpfe im Rathaus ---------- */
  function knoepfe(){
    const S = I().S, fs = festStand(), b = bewertung(); S.abz = S.abz || {};
    return [
      { t: "Dorffest-Kalender", sub: fs.st.fertig ? `${fs.def.t}: es wird gefeiert` : `${fs.def.t}: ${festAnteil(fs)} % gesammelt`, go: festMenu },
      { t: "Sonnweider Bote", sub: "Die Zeitung der Klasse lesen", go: zeitung },
      { t: "Tierpark-Bewertung", sub: b.geb ? `${String(b.sterne).replace(".", ",")} von 5 Sternen` : "Noch kein Tierpark", go: tierparkMenu },
      { t: "Abzeichen", sub: `${Object.keys(S.abz).length} von ${ABZEICHEN.length}`, go: abzeichenMenu },
      { t: "Pokalschrank", sub: `${(S.pokale || []).length} Pokale vom Klassenfest`, go: pokalschrank }
    ];
  }

  window.KlassenHofFeste = { klassenfest, feuerwerk, pokalschrank, knoepfe, zeichnen, takt, festMenu, zeitung, tierparkMenu, abzeichenMenu, bewertung, FESTE, ABZEICHEN, _kw: kw, _fest: festStand };
})();
