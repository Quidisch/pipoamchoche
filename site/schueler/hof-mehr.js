/* Klassenhof Sonnweid: weitere Spielideen (Pipo 17.12.2026: «alle Vorschläge umsetzen»)
   - 17 Dorfbewohner (feste Leute im Dorf, geben Bestellungen auf)
   - Wald und Steinbruch als eigene Szene: Bäume/Felsen antippen + Übung = kleine Menge, mit eigenen Sternen = automatisch viel
   - Sternenladen im Rathaus (Sterne aus Übungsprüfungen und Spielen, sterne.js)
   - Bestelltafel, Wochenziel der Klasse, Dorfmarkt (Taler)
   - Wetter, Zoo-Besucher (Eintritt), Tierbabys, Schatzsuche (Museum)
   Braucht hof.js (window.KlassenHof._innen). Keine Emojis, eigene Pixelbilder. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen(), D = () => window.HofDaten;
  /* Pipo 20.12.: «ich werde aber immer noch als online angezeigt» → Herr Wetter zählt nie in der Online-Zahl und steht nicht in der Online-Liste (Figur bleibt im Dorf) */
  const sichtbarOnline = l => l.ich ? !I().pipoStill(I().S.ich) : l.echt && !I().pipoName(l.n);
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const jetzt = () => Date.now();

  /* ---------- Sterne (gleiche Kasse wie Schach, Rennen, Kartenspiel) ---------- */
  let modP = null;
  const mod = () => modP ||= import("../schach/sterne.js?v=11").catch(() => null);
  const PROBE = "schueler.hof.probeSterne";   /* nur in der Vorschau ohne sterne.js */
  async function guthaben(){ const m = await mod(); if (m) return m.guthaben(); const v = localStorage.getItem(PROBE); return v == null ? 120 : +v; }
  async function ausgeben(n){ const m = await mod(); if (m) return m.ausgeben(n); const g = await guthaben(); if (g < n) return false; localStorage.setItem(PROBE, g - n); return true; }
  function sterneDank(n, was){ const { S, log, speichern, oben } = I(); S.rang[S.ich] = (S.rang[S.ich] || 0) + n; log(S.ich, `hat ${n} Sterne für ${was} eingesetzt`); speichern(); oben(); }

  /* ---------- 17 Dorfbewohner (Pipo 17.12.: «es soll nur 17 Dorfbewohner geben») ---------- */
  const B = (n, beruf, aus, mag, gruss) => ({ n, beruf, aus, mag, gruss });
  const DORF = [
    B("Rosa", "Bäckerin", { h: "#a85a2a", s: "#f0c098", t: "#f8f8f8", p: "#5a4232", hut: 4 }, ["mehl", "eier", "milch", "weizen"], "Riechst du das frische Brot?"),
    B("Hans", "Müller", { h: "#d8d0c0", s: "#f0c098", t: "#e8e0d0", p: "#5a4232", hut: 2, hf: "#5a4232" }, ["weizen", "mais", "holz"], "Meine Mühle dreht sich den ganzen Tag."),
    B("Urs", "Förster", { h: "#5e3a22", s: "#e0a878", t: "#3f6a34", p: "#5a4232", hut: 3 }, ["holz", "stein", "honig"], "Im Wald wachsen die Bäume wieder nach."),
    B("Greta", "Fischerin", { h: "#e0b040", s: "#f4d0b0", t: "#3e5a8a", p: "#3a3a44", hut: 1, hf: "#f0b830" }, ["fisch", "holz", "brot"], "Am See beissen heute die Egli!"),
    B("Vreni", "Postbotin", { h: "#3a2218", s: "#d8a070", t: "#f0b830", p: "#34507e", hut: 2, hf: "#f0b830" }, ["eier", "erdbeere", "brot"], "Ich bringe Briefe ins ganze Dorf."),
    B("Ruedi", "Schmied", { h: "#2a1a12", s: "#c88a5a", t: "#5a5a64", p: "#3a3a44" }, ["stein", "holz", "bretter"], "Ein Hufeisen bringt Glück."),
    B("Heidi", "Gärtnerin", { h: "#c83a2a", s: "#f4d0b0", t: "#4a9a3a", p: "#5a4232", hut: 3 }, ["ruebli", "salat", "sonnenblume", "kraeuter"], "Blumen machen das Dorf schön."),
    B("Mona", "Tierärztin", { h: "#2a1a12", s: "#a86a44", t: "#f8f8f8", p: "#34507e" }, ["ruebli", "salat", "fisch", "weizen"], "Glückliche Tiere sind gesunde Tiere."),
    B("Walter", "Käser", { h: "#f0e0b0", s: "#f0c098", t: "#3e5a8a", p: "#5a4232", hut: 2, hf: "#d83a2e" }, ["milch", "kaese", "holz"], "Guter Käse braucht Zeit."),
    B("Frau Graf", "Gemeindepräsidentin", { h: "#8a8480", s: "#f0c098", t: "#8060a8", p: "#3a3a44" }, ["brot", "kaese", "honig", "bretter"], "Das Rathaus der 5. Klasse ist mein Stolz."),
    B("Toni", "Wirt", { h: "#5e3a22", s: "#e0a878", t: "#d83a2e", p: "#3a3a44" }, ["kartoffel", "milch", "eier", "fisch"], "Heute gibt es Rösti mit Spiegelei."),
    B("Fritz", "Imker", { h: "#a85a2a", s: "#f0c098", t: "#f0b830", p: "#5a4232", hut: 3 }, ["sonnenblume", "honig", "holz"], "Meine Bienen summen fleissig."),
    B("Lea", "Tierpflegerin", { h: "#e0b040", s: "#f4d0b0", t: "#3f8a34", p: "#5a4232", hut: 2, hf: "#3f8a34" }, ["fisch", "ruebli", "salat", "erdbeere"], "Hast du den Schneeleopard schon gesehen?"),
    B("Beat", "Schreiner", { h: "#6a4228", s: "#f0c098", t: "#c8955a", p: "#3a3a44" }, ["holz", "bretter"], "Aus Holz kann man fast alles bauen."),
    B("Frieda", "Händlerin", { h: "#3a2218", s: "#c88a5a", t: "#c83a6a", p: "#34507e", hut: 1, hf: "#c83a6a" }, ["wolle", "kaese", "honig", "tomate"], "Ich bringe eure Waren auf den Markt."),
    B("Trudi", "Grossmutter", { h: "#e8e8e8", s: "#f0c098", t: "#e890b0", p: "#5a4232" }, ["wolle", "erdbeere", "mehl", "eier"], "Ich stricke warme Socken für alle."),
    B("Köbi", "Bauer", { h: "#5e3a22", s: "#e0a878", t: "#3e5a8a", p: "#3e5a8a", hut: 3 }, ["weizen", "ruebli", "kartoffel", "mais"], "Ein Feld giessen und schon wächst es.")
  ];
  /* Pipo 17.12.: «wenn ich alleine online bin, wieso hat es so viele Charaktere?» → nur 3 Dorfbewohner gleichzeitig unterwegs (wechseln alle 10 Min.) */
  function bewohner(){ const r = Math.floor(jetzt() / 600000); return [0, 1, 2].map(k => DORF[(r * 3 + k * 6) % DORF.length]).map(b => ({ ...b, i: DORF.indexOf(b), zopf: 0, aus: b.aus })); }
  function bewohnerMenu(npc){
    const { S, menu } = I(); pflegen();
    const b = S.bestell.find(o => o.wer === npc.i);
    menu(`${npc.n} · ${npc.beruf}`, `<div class="kh-tkopf"><img src="${I().npcUrl(npc.aus)}" alt="" class="kh-npc"><div><p>«${E(npc.gruss)}»</p>${b ? `<p>${E(npc.n)} hat eine Bestellung an der Tafel im Rathaus: ${warenText(b.waren)}.</p>` : `<p class="kh-klein">${E(npc.n)} hat gerade keine Bestellung.</p>`}</div></div>`,
      b ? [lieferKnopf(b, () => bewohnerMenu(npc))] : []);
  }

  /* ---------- Hilfen ---------- */
  const name = k => (D().SACHEN[k] || { name: k }).name;
  const warenText = w => Object.entries(w).map(([k, v]) => `${v} ${name(k)}`).join(", ");
  const warenHtml = w => `<span class="kh-kost">${Object.entries(w).map(([k, v]) => `<span><img src="${I().symbolUrl(k)}" alt="">${v}</span>`).join("")}</span>`;
  const hat = w => Object.entries(w).every(([k, v]) => (I().S.lager[k] || 0) >= v);
  /* Waren, die das Dorf schon machen kann */
  function machbar(){
    const { S, lv } = I(), l = lv(), m = new Set(["holz", "stein"]);
    for (const p of D().PFLANZEN) if (p.lv <= l) m.add(p.id);
    const geb = new Set(Object.values(S.bau).filter(b => b.fertig).map(b => b.id));
    if (geb.has("huehnerhaus")) m.add("eier"); if (geb.has("muehle")) m.add("mehl"); if (geb.has("baeckerei")) m.add("brot"); if (geb.has("kuhstall") || (S.tiere || []).some(t => t.art === "kuh")) m.add("milch");
    if (geb.has("schafstall")) m.add("wolle"); if (geb.has("kaeserei")) m.add("kaese"); if (geb.has("schreinerei")) m.add("bretter"); if (geb.has("bienenhaus")) m.add("honig");
    if (Object.keys(S.fischbuch || {}).length) m.add("fisch");
    return m;
  }
  function pflegen(){
    const { S, lv } = I();
    S.bestell = Array.isArray(S.bestell) ? S.bestell : []; S.funde = S.funde || {}; S.ort = S.ort || {}; S.babyT = S.babyT || {}; S.zooKasse = S.zooKasse || 0;
    /* Bestelltafel füllen: 3 Bestellungen, beim Rathaus-Ausbau mehr */
    const rat = S.bau.rat, plaetze = 3 + Math.floor(((rat && rat.stufe) || 1) / 3), m = machbar(), l = lv();
    S.bestell = S.bestell.filter(o => !o.weg || o.weg > jetzt());
    let n = 0;
    while (S.bestell.length < plaetze && n++ < 20){
      const frei = DORF.map((b, i) => i).filter(i => !S.bestell.some(o => o.wer === i)), i = frei[Math.floor(Math.random() * frei.length)], b = DORF[i];
      const mag = b.mag.filter(k => m.has(k)), pool = mag.length ? mag : ["holz", "weizen"].filter(k => m.has(k));
      const waren = {}; const anz = Math.min(pool.length, 1 + (l >= 4 && Math.random() < .5 ? 1 : 0) + (l >= 10 && Math.random() < .3 ? 1 : 0));
      for (const k of [...pool].sort(() => Math.random() - .5).slice(0, anz)) waren[k] = 2 + Math.floor(Math.random() * (3 + l / 3));
      const wert = Object.values(waren).reduce((a, v) => a + v, 0);
      S.bestell.push({ u: "b" + jetzt().toString(36) + n, wer: i, waren, xp: 6 + wert * 2, taler: 4 + wert * 2 });
    }
    /* Wochenziel */
    const woche = wochenNr();
    if (!S.woche || S.woche.w !== woche){
      const ziele = [["weizen", 60], ["holz", 80], ["eier", 30], ["stein", 60], ["ruebli", 40], ["fisch", 25], ["milch", 30], ["mehl", 20]].filter(([k]) => m.has(k));
      const [k, basis] = ziele[woche % ziele.length], f = 1 + l / 8;
      S.woche = { w: woche, k, n: Math.round(basis * f / 5) * 5, hab: 0, wer: {}, fertig: false };
    }
  }
  const wochenNr = () => Math.floor((jetzt() / 864e5 + 3) / 7);   /* Woche ab Montag */
  function wochenRest(){ const ende = (wochenNr() * 7 - 3 + 4) * 864e5 + 17 * 36e5, d = ende - jetzt(); if (d <= 0) return "Wochenende: nächste Woche gibt es ein neues Ziel"; const t = Math.floor(d / 864e5), h = Math.floor(d % 864e5 / 36e5); return t > 0 ? `noch ${t} Tag${t > 1 ? "e" : ""} und ${h} Std.` : `noch ${h} Std.`; }

  /* ---------- Rathaus ---------- */
  function rathaus(k){
    const { S } = I(); pflegen();
    const zoo = Object.values(S.bau).some(b => b.fertig && D().GEBAEUDE.find(g => g.id === b.id).geh);
    const vorne = [
      { t: "Bestelltafel", sub: `${S.bestell.length} Bestellungen von den Dorfbewohnern`, go: bestelltafel },
      { t: "Wochenziel der Klasse", sub: S.woche.fertig ? "geschafft!" : `${S.woche.hab} von ${S.woche.n} ${name(S.woche.k)}`, go: wochenziel },
      { t: "Sternenladen", sub: "Eigene Sterne für das Dorf einsetzen", go: sternenladen },
      { t: "Dorfmarkt", sub: `${S.lager.taler || 0} Taler: Waren kaufen`, go: markt }
    ];
    if (zoo) vorne.push({ t: "Kasse des Tierparks", sub: `${Math.floor(S.zooKasse)} Taler Eintritt warten`, go: zooKasse });
    vorne.push({ t: "Dorfmuseum", sub: `${Object.keys(S.funde).length} von ${FUNDE.length} Fundstücken`, go: museum });
    return [...vorne, ...k];
  }
  const zurueckRat = () => I().platzMenu(I().PLAETZE.find(p => p.id === "rat"));
  function lieferKnopf(o, danach){
    const { S, arbeit, log, speichern, PLAETZE, T } = I(), b = DORF[o.wer], p = PLAETZE.find(p => p.id === "rat");
    return { t: `Liefern an ${b.n}`, sub: `${warenText(o.waren)} → +${o.taler} Taler`, nein: !hat(o.waren) && I().fehltText(o.waren),
      go: () => arbeit((p.x + 2) * T, (p.y + p.h) * T + 6, () => { for (const [k, v] of Object.entries(o.waren)) S.lager[k] -= v; S.lager.taler = (S.lager.taler || 0) + o.taler; S.xp += o.xp; S.rang[S.ich] = (S.rang[S.ich] || 0) + 3;
        S.bestell = S.bestell.filter(x => x.u !== o.u); log(S.ich, `hat ${b.n} (${b.beruf}) die Bestellung geliefert`); I().hinweis(`${b.n} sagt danke! +${o.taler} Taler für die Dorfkasse.`); setTimeout(() => { pflegen(); speichern(); }, 90000); }, 4, danach) };
  }
  function bestelltafel(){
    const { S, menu, speichern } = I(); pflegen();
    const html = S.bestell.map(o => { const b = DORF[o.wer]; return `<div class="kh-bestell"><img src="${I().npcUrl(b.aus)}" alt="" class="kh-npc"><div><b>${E(b.n)}</b> <small>${E(b.beruf)}</small><div>${warenHtml(o.waren)}</div><small>Lohn: ${o.taler} Taler, ${o.xp} Dorfpunkte</small></div></div>`; }).join("");
    menu("Bestelltafel", `<p>Die Leute aus dem Dorf brauchen Waren. Liefert ihr gemeinsam, bekommt die Dorfkasse Taler. Mit Ausbau des Rathauses hängen mehr Bestellungen.</p><div class="kh-bestells">${html}</div>`,
      [...S.bestell.map(o => lieferKnopf(o, bestelltafel)), { t: "Eine Bestellung tauschen", sub: "Die erste Bestellung geht weg, eine neue kommt", go: () => { S.bestell.shift(); pflegen(); speichern(); bestelltafel(); } }], true);
  }
  function wochenziel(){
    const { S, menu, arbeit, log, speichern, PLAETZE, T, lv } = I(); pflegen();
    const w = S.woche, q = Math.min(100, Math.round(w.hab / w.n * 100)), p = PLAETZE.find(p => p.id === "rat");
    const helfer = Object.entries(w.wer).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<li><b>${E(n)}</b> ${v}</li>`).join("");
    menu("Wochenziel der Klasse", `<p>Diese Woche sammelt die ganze Klasse <b>${w.n} ${name(w.k)}</b> für das Dorffest. ${wochenRest()}.</p>
      <div class="kh-glanz"><span>${w.hab} / ${w.n}</span><span class="kh-bar"><i style="width:${q}%"></i></span><b>${q} %</b></div>
      ${w.fertig ? `<p class="kh-neu">Geschafft! Der goldene Wochenpokal steht im Dorf.</p>` : `<p class="kh-klein">Belohnung: goldener Wochenpokal für das Dorf, 150 Dorfpunkte und für alle Helferinnen und Helfer Baupunkte.</p>`}${helfer ? `<ol class="kh-helfer">${helfer}</ol>` : ""}`,
      w.fertig ? [] : [{ t: `${name(w.k)} bringen`, sub: `1 Aufgabe = bis zu 5 Stück (Lager: ${S.lager[w.k] || 0})`, nein: !(S.lager[w.k] > 0) && "Nichts davon im Lager",
        go: () => arbeit((p.x + 2) * T, (p.y + p.h) * T + 6, () => { const n = Math.min(5, S.lager[w.k], w.n - w.hab); S.lager[w.k] -= n; w.hab += n; w.wer[S.ich] = (w.wer[S.ich] || 0) + n; S.rang[S.ich] = (S.rang[S.ich] || 0) + n; log(S.ich, `hat ${n} ${name(w.k)} fürs Wochenziel gebracht`);
          if (w.hab >= w.n){ w.fertig = true; S.xp += 150; for (const h of Object.keys(w.wer)) S.rang[h] = (S.rang[h] || 0) + 5; aufstellen("wochenpokal"); log("Das Dorf", "hat das Wochenziel geschafft"); I().hinweis("Wochenziel geschafft! Der goldene Wochenpokal steht jetzt im Dorf.", true); }
          speichern(); }, 4, wochenziel) }]);
  }
  /* Deko aufstellen auf einem freien Platz im Dorf */
  function aufstellen(id){
    const { S, wasDa } = I();
    for (let k = 0; k < 200; k++){ const x = 10 + Math.floor(Math.random() * 11), y = 3 + Math.floor(Math.random() * 19), w = wasDa(x, y);
      if (w && w.art === "frei" && !S.deko.some(d => d.x === x && d.y === y)){ S.deko.push({ id, x, y }); I().funken(x * 16 + 8, y * 16, "#f0c040"); return true; } }
    return false;
  }

  /* ---------- Sternenladen (Pipo 17.12.: «ich kann noch nichts mit den Sternen der Übungsprüfungen anstellen») ---------- */
  const LADEN = [
    { id: "duenger", t: "Zauberdünger", n: 5, sub: "Alle Felder sind sofort reif", tun: S => { for (const f of Object.values(S.felder)) if (f.c) f.t0 = 0; } },
    { id: "putz", t: "Putztrupp", n: 15, sub: "Alle Gebäude glänzen wieder (100 %)", tun: S => { for (const b of Object.values(S.bau)) if (b.fertig){ b.glanz = 100; b.t = jetzt(); } } },
    { id: "futter", t: "Futterpaket für den Tierpark", n: 5, sub: "Alle Tiere +30 Glück", tun: S => { const { tierGlueck } = I(); for (const t of S.tiere || []){ t.glueck = Math.min(100, tierGlueck(t) + 30); t.t = jetzt(); } } },
    { id: "lieferung", t: "Lieferung Holz und Stein", n: 5, sub: "+25 Holz, +25 Stein", tun: S => { S.lager.holz = (S.lager.holz || 0) + 25; S.lager.stein = (S.lager.stein || 0) + 25; } },
    /* Pipo 18.12.: «Sterne-Shop beim Bauernhof, um Taler und Ressourcen zu kaufen» */
    ...[["taler1", "Taler für die Dorfkasse", 5, { taler: 30 }], ["taler2", "Grosser Talersack", 15, { taler: 100 }], ["taler3", "Talerkiste", 30, { taler: 220 }],
      ["feld", "Feldkorb", 5, { weizen: 15, ruebli: 10, kartoffel: 10 }], ["hof", "Hofkorb", 15, { eier: 10, milch: 10, wolle: 8, honig: 6 }],
      ["werk", "Werkstattkiste", 15, { bretter: 15, mehl: 10, brot: 6 }], ["gross", "Grosse Lieferung", 30, { holz: 100, stein: 100, bretter: 30 }]]
      .map(([id, t, n, w]) => ({ id, t, n, w, sub: Object.entries(w).map(([k, v]) => `${v} ${k === "taler" ? "Taler" : name(k)}`).join(", "), tun: S => { for (const [k, v] of Object.entries(w)) S.lager[k] = (S.lager[k] || 0) + v; } })),
    /* Pipo 19.12.: Laternen auch im Sternenladen kaufen */
    { id: "laterne1", t: "Strassenlaterne", n: 5, sub: "1 Laterne ins Dekolager", tun: S => { S.dekoLager = S.dekoLager || {}; S.dekoLager.strassenlaterne = (S.dekoLager.strassenlaterne || 0) + 1; } },
    { id: "laterne3", t: "Drei Strassenlaternen", n: 12, sub: "3 Laternen ins Dekolager", tun: S => { S.dekoLager = S.dekoLager || {}; S.dekoLager.strassenlaterne = (S.dekoLager.strassenlaterne || 0) + 3; } },
    { id: "sternbrunnen", t: "Sternenbrunnen", n: 30, sub: "Goldene Deko, nur für Sterne", deko: 1 },
    { id: "goldstatue", t: "Goldener Esel Fridolin", n: 60, sub: "Goldene Deko, nur für Sterne", deko: 1 },
    { id: "sternbogen", t: "Sternenbogen", n: 120, sub: "Goldene Deko, nur für Sterne", deko: 1 }
  ];
  /* Pipo 19.12. «der Sternenladen muss massiv verbessert werden mit den Icons»: eigene Pixelbilder (24×24) für jede Ware, Gruppen, Preis als Abzeichen */
  const ICON = {};
  function ladenIcon(id){
    if (ICON[id]) return ICON[id];
    const { leinwand, kreis, oval, umriss, dekoBild } = I();
    if (/^(sternbrunnen|goldstatue|sternbogen)$/.test(id)) return ICON[id] = dekoBild(id).toDataURL();
    const [c, g] = leinwand(24, 24), R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    const muenze = (x, y, r) => { kreis(g, x, y, r, "#b08a20"); kreis(g, x, y, r - 1, "#f0c040"); R(x - Math.round(r / 2), y - Math.round(r / 2), Math.max(1, Math.round(r / 3)), Math.max(1, Math.round(r / 3)), "#fff4b0"); if (r >= 4){ R(x - 1, y - 2, 3, 1, "#8a6a10"); R(x, y - 1, 1, 3, "#8a6a10"); } };
    const funkel = (x, y) => { R(x, y - 1, 1, 3, "#fff8c0"); R(x - 1, y, 3, 1, "#fff8c0"); };
    const sack = (x, y, w, h, f, d) => { oval(g, x + w / 2, y + h / 2 + 1, w / 2, h / 2, d); oval(g, x + w / 2, y + h / 2, w / 2 - 1, h / 2 - 1, f); R(x + w / 2 - 2, y - 2, 4, 3, f); R(x + w / 2 - 3, y + 1, 6, 1, "#6a4228"); };
    const korb = (y) => { R(3, y, 18, 8, "#a8743f"); R(3, y, 18, 1, "#c8955a"); for (let k = 0; k < 18; k += 3) R(3 + k, y + 1, 1, 7, "#8a5a32"); R(3, y + 4, 18, 1, "#8a5a32"); R(4, y + 8, 16, 1, "#6a4228"); R(6, y - 6, 1, 6, "#8a5a32"); R(17, y - 6, 1, 6, "#8a5a32"); R(6, y - 7, 12, 1, "#8a5a32"); };
    const stamm = (x, y, w) => { R(x, y, w, 4, "#8a5a32"); R(x, y, w, 1, "#b07a44"); oval(g, x + w, y + 2, 2, 2, "#e0c08a"); R(x + w, y + 2, 1, 1, "#a87a4a"); };
    const stein = (x, y, r) => { oval(g, x, y, r + 1, r, "#6e6e78"); oval(g, x - 1, y - 1, r, r - 1, "#a4a4ae"); R(x - 1, y - 2, 2, 1, "#c8c8d0"); };
    const ei = (x, y) => { oval(g, x, y, 2, 3, "#f8f0dc"); R(x - 1, y - 2, 1, 1, "#ffffff"); };
    switch (id){
      case "duenger": sack(4, 7, 16, 15, "#d8c098", "#a88a5a"); R(9, 12, 6, 5, "#4e9a3a"); R(11, 10, 2, 3, "#3f8a34"); R(8, 13, 2, 2, "#7ac84e"); R(14, 12, 2, 2, "#7ac84e"); funkel(3, 4); funkel(20, 6); funkel(19, 18); break;
      case "putz": R(5, 11, 12, 10, "#5a7a9a"); R(6, 12, 10, 8, "#7aa0c8"); R(5, 11, 12, 2, "#a8c8e8"); R(6, 9, 10, 1, "#3a3a44"); R(7, 12, 8, 2, "#c8ecff"); R(14, 2, 2, 12, "#a8743f"); R(12, 13, 6, 3, "#e0b050"); for (let k = 0; k < 6; k++) R(12 + k, 16, 1, 3, "#c8902a"); funkel(3, 5); funkel(20, 4); funkel(20, 20); break;
      case "futter": oval(g, 12, 18, 10, 4, "#6a4228"); oval(g, 12, 17, 9, 3, "#a8743f"); oval(g, 12, 16, 8, 2, "#e8c870"); for (let k = 0; k < 8; k++) R(6 + k * 2, 14 + (k % 2), 1, 1, "#c89a40"); R(13, 7, 3, 8, "#e88a30"); R(14, 7, 1, 8, "#f8a850"); R(12, 4, 2, 3, "#4e9a3a"); R(15, 4, 2, 3, "#3f8a34"); R(6, 10, 4, 3, "#c8955a"); R(7, 9, 2, 1, "#e0b070"); break;
      case "lieferung": stamm(2, 12, 12); stamm(4, 8, 12); stamm(2, 16, 12); stein(18, 18, 3); stein(19, 12, 3); break;
      case "taler1": muenze(12, 12, 9); funkel(3, 4); funkel(21, 19); break;
      case "taler2": sack(3, 6, 16, 16, "#c8a070", "#8a6a3a"); muenze(12, 15, 4); muenze(18, 19, 4); funkel(20, 5); break;
      case "taler3": R(2, 9, 20, 13, "#6a4228"); R(3, 10, 18, 11, "#a8743f"); R(2, 14, 20, 1, "#5a3a22"); R(10, 13, 4, 4, "#f0c040"); R(11, 14, 2, 2, "#8a6a10"); for (const [x, y] of [[5, 7], [9, 5], [13, 6], [17, 7], [7, 8], [15, 8], [11, 7]]) muenze(x, y, 2); R(2, 21, 20, 1, "#3a2414"); funkel(21, 3); break;
      case "feld": korb(14); for (const x of [7, 9, 11]){ R(x, 3, 1, 11, "#c8a040"); R(x - 1, 3, 3, 4, "#e8c860"); } R(13, 6, 3, 8, "#e88a30"); R(14, 4, 1, 2, "#4e9a3a"); oval(g, 18, 12, 2, 2, "#b08850"); R(17, 11, 1, 1, "#d8b070"); break;
      case "hof": korb(14); ei(8, 11); ei(12, 10); ei(10, 12); R(15, 3, 5, 11, "#f8f8f8"); R(16, 2, 3, 1, "#c8c8d0"); R(15, 8, 5, 2, "#5070a4"); R(15, 3, 1, 11, "#ffffff"); break;
      case "werk": for (const [x, y] of [[4, 5], [6, 3], [9, 6]]) { R(x, y, 3, 10, "#c8955a"); R(x, y, 1, 10, "#e0b070"); } R(2, 11, 20, 11, "#8a5a32"); R(3, 12, 18, 9, "#a8743f"); R(3, 16, 18, 1, "#8a5a32"); R(11, 12, 1, 9, "#8a5a32"); oval(g, 17, 9, 4, 3, "#c87a3a"); oval(g, 17, 8, 3, 2, "#e0a050"); R(15, 8, 1, 1, "#f0c070"); R(18, 8, 1, 1, "#f0c070"); break;
      case "gross": R(2, 13, 20, 5, "#8a5a32"); R(2, 13, 20, 1, "#b07a44"); kreis(g, 6, 19, 3, "#3a2a22"); kreis(g, 6, 19, 1, "#a8743f"); kreis(g, 18, 19, 3, "#3a2a22"); kreis(g, 18, 19, 1, "#a8743f"); stamm(3, 9, 8); stamm(4, 5, 7); stein(16, 10, 3); stein(19, 6, 2); R(21, 12, 2, 1, "#6a4228"); break;
      case "laterne1": case "laterne3": { const n = id === "laterne1" ? [12] : [5, 12, 19]; for (const x of n){ R(x - 3, 21, 6, 2, "#2a2a32"); R(x - 1, 8, 2, 14, "#2a2a32"); R(x - 3, 3, 6, 6, "#2a2a32"); R(x - 2, 4, 4, 4, "#fff4b0"); R(x - 2, 2, 4, 1, "#2a2a32"); R(x - 1, 5, 1, 1, "#ffffff"); } break; }
      default: muenze(12, 12, 8);
    }
    return ICON[id] = umriss(c).toDataURL();
  }
  const LADEN_GRUPPEN = [["Hilfe für das Dorf", ["duenger", "putz", "futter", "lieferung"]], ["Taler für die Dorfkasse", ["taler1", "taler2", "taler3"]], ["Waren", ["feld", "hof", "werk", "gross"]], ["Laternen", ["laterne1", "laterne3"]], ["Goldene Deko", ["sternbrunnen", "goldstatue", "sternbogen"]]];
  async function sternenladen(){
    const { menu, S, speichern, oben } = I(); const g = await guthaben();
    const karte = l => `<button class="kh-lkarte${g < l.n ? " zu" : ""}" data-laden="${l.id}" ${g < l.n ? `data-nein="Zu wenig Sterne: ${l.n} nötig, du hast ${g}"` : ""}><span class="kh-lpreis">${l.n} ★</span><span class="kh-licon${l.deko ? " deko" : ""}"><img src="${ladenIcon(l.id)}" alt=""></span><b>${E(l.t)}</b><small>${E(l.sub)}</small></button>`;
    const html = LADEN_GRUPPEN.map(([t, ids]) => { const ls = ids.map(id => LADEN.find(l => l.id === id)).filter(Boolean); return ls.length ? `<div class="kh-lgruppe">${E(t)}</div><div class="kh-laden2">${ls.map(karte).join("")}</div>` : ""; }).join("");
    menu("Sternenladen", `<div class="kh-lkopf"><p>Tausche deine Sterne gegen Hilfe, Taler und Waren für das ganze Dorf.</p><span class="kh-lguthaben">Du hast <b>${g} ★</b></span></div>${html}`, [], true);
    I().ov().querySelectorAll("[data-laden]").forEach(b => b.onclick = async () => { const l = LADEN.find(x => x.id === b.dataset.laden);
      if (!(await ausgeben(l.n))){ I().hinweis("Zu wenig Sterne."); return; }
      if (l.deko) aufstellen(l.id); else l.tun(I().S);
      sterneDank(l.n, l.t); I().hinweis(/^laterne/.test(l.id) ? `${l.t} liegt im Dekolager. Tippe auf eine freie Wiese und wähle «Dorf schmücken».` : `${l.t}: danke für deine Sterne!`, /^laterne/.test(l.id)); speichern(); oben(); sternenladen(); });
  }

  /* ---------- Dorfmarkt: Taler gegen Waren ---------- */
  const MARKT = [["holz", 5, 8], ["stein", 5, 10], ["weizen", 5, 6], ["bretter", 3, 18], ["eier", 3, 9], ["milch", 3, 10], ["mehl", 2, 10], ["fisch", 2, 12]];
  function markt(){
    const { menu, S, speichern, oben, log } = I(), t = S.lager.taler || 0;
    menu("Dorfmarkt", `<p>Händlerin Frieda verkauft Waren für <b>Taler</b>. Taler verdient das Dorf mit Bestellungen und mit dem Eintritt im Tierpark. Die Dorfkasse hat <b>${t} Taler</b>.</p>`,
      MARKT.map(([k, n, p]) => ({ t: `${n} ${name(k)} kaufen`, sub: `${p} Taler`, nein: t < p && "Zu wenig Taler", go: () => { S.lager.taler -= p; S.lager[k] = (S.lager[k] || 0) + n; log(S.ich, `hat auf dem Markt ${n} ${name(k)} gekauft`); speichern(); oben(); markt(); } })), true);
  }
  function zooKasse(){
    const { menu, S, speichern, log } = I(), k = Math.floor(S.zooKasse);
    menu("Kasse des Tierparks", `<p>Je glücklicher eure Tiere sind, desto mehr Besucherinnen und Besucher kommen und zahlen Eintritt. Jetzt kommen <b>${besuchZahl()}</b> Besucher pro Stunde.</p><p>In der Kasse: <b>${k} Taler</b>.</p>`,
      [{ t: "Kasse leeren", sub: `+${k} Taler für die Dorfkasse`, nein: k < 1 && "Noch leer", go: () => { S.lager.taler = (S.lager.taler || 0) + k; S.zooKasse -= k; S.rang[S.ich] = (S.rang[S.ich] || 0) + 1; log(S.ich, `hat ${k} Taler aus der Zoo-Kasse geholt`); speichern(); I().oben(); zooKasse(); } }]);
  }

  /* ---------- Schatzsuche: Fundstücke fürs Dorfmuseum ---------- */
  const FUNDE = [
    { id: "hufeisen", n: "Altes Hufeisen", von: "holz" }, { id: "schnitz", n: "Geschnitzter Vogel", von: "holz" }, { id: "kompass", n: "Alter Kompass", von: "holz" },
    { id: "ammonit", n: "Ammonit (Versteinerung)", von: "stein" }, { id: "kristall", n: "Bergkristall", von: "stein" }, { id: "nugget", n: "Goldklumpen", von: "stein" },
    { id: "flasche", n: "Flaschenpost", von: "fisch" }, { id: "muschel", n: "Teichmuschel", von: "fisch" }, { id: "ring", n: "Verlorener Ring", von: "fisch" },
    { id: "muenze", n: "Römische Münze", von: "feld" }, { id: "scherbe", n: "Alte Tonscherbe", von: "feld" }, { id: "glocke", n: "Kuhglocke", von: "feld" },
    { id: "krone", n: "Kleine Krone", von: "hoehle" }, { id: "karte", n: "Alte Schatzkarte", von: "hoehle" }, { id: "edelstein", n: "Roter Edelstein", von: "hoehle" },
    { id: "sanduhr", n: "Sanduhr", von: "hoehle" }, { id: "horn", n: "Alphorn-Mundstück", von: "hoehle" }, { id: "truhe", n: "Schmuckkästchen", von: "hoehle" }
  ];
  function fundBild(id){
    const [c, g] = I().leinwand(12, 12), R = (x, y, w, h, f) => I().R(g, x, y, w, h, f);
    switch (id){
      case "hufeisen": for (let a = 0; a <= 12; a++){ const w = a / 12 * Math.PI; R(6 - Math.cos(w) * 4, 8 - Math.sin(w) * 5, 2, 2, "#7e7e88"); } break;
      case "schnitz": I().oval(g, 6, 7, 4, 3, "#c8955a"); R(8, 3, 3, 3, "#c8955a"); R(10, 4, 2, 1, "#e0a020"); R(9, 4, 1, 1, "#2a2a2a"); R(2, 6, 2, 2, "#a8743f"); break;
      case "kompass": I().kreis(g, 6, 6, 5, "#c8a050"); I().kreis(g, 6, 6, 4, "#f8f0dc"); R(6, 3, 1, 3, "#d83a2e"); R(6, 6, 1, 3, "#3a3a44"); break;
      case "ammonit": I().kreis(g, 6, 6, 5, "#a89c88"); I().kreis(g, 6, 6, 3, "#c8bca8"); I().kreis(g, 6, 6, 1, "#8a7e6a"); R(6, 1, 1, 3, "#8a7e6a"); break;
      case "kristall": R(5, 1, 2, 10, "#c8e8f8"); R(3, 4, 2, 7, "#a8d0f0"); R(7, 3, 2, 8, "#e8f8ff"); R(5, 1, 1, 10, "#f8ffff"); break;
      case "nugget": I().oval(g, 6, 7, 4, 3, "#f0c040"); R(4, 5, 2, 1, "#f8e080"); R(7, 8, 2, 1, "#c89020"); break;
      case "flasche": R(3, 4, 7, 5, "#7ac0a0"); R(10, 5, 2, 3, "#7ac0a0"); R(4, 5, 5, 3, "#f0e0b0"); R(11, 5, 1, 3, "#8a5a32"); break;
      case "muschel": I().oval(g, 6, 7, 5, 3, "#d8c0a8"); for (let k = 2; k < 11; k += 2) R(k, 5, 1, 4, "#a88a70"); break;
      case "ring": I().kreis(g, 6, 7, 4, "#f0c040"); I().kreis(g, 6, 7, 2, "rgba(0,0,0,0)"); g.clearRect(5, 6, 3, 3); R(5, 1, 3, 3, "#e04a5a"); break;
      case "muenze": I().kreis(g, 6, 6, 5, "#c8a050"); I().kreis(g, 6, 6, 4, "#e0c070"); R(5, 4, 2, 4, "#a88030"); break;
      case "scherbe": R(2, 4, 8, 5, "#c87a4a"); R(3, 3, 5, 1, "#c87a4a"); R(3, 6, 6, 1, "#f0dcaa"); break;
      case "krone": R(2, 5, 8, 5, "#f0c040"); for (const x of [2, 5, 8]) R(x, 2, 2, 3, "#f0c040"); R(5, 6, 2, 2, "#d83a2e"); break;
      case "karte": R(2, 2, 8, 8, "#e8d4a8"); R(3, 4, 3, 1, "#8a5a32"); R(6, 6, 1, 1, "#d83a2e"); R(7, 7, 1, 1, "#d83a2e"); R(6, 7, 1, 1, "#d83a2e"); R(4, 7, 1, 2, "#8a5a32"); break;
      case "edelstein": R(4, 2, 4, 2, "#f05a6a"); R(3, 4, 6, 3, "#d83a4a"); R(4, 7, 4, 2, "#a82a3a"); R(5, 8, 2, 2, "#a82a3a"); R(4, 3, 1, 1, "#ffd0d8"); break;
      case "sanduhr": R(3, 1, 6, 1, "#8a5a32"); R(3, 10, 6, 1, "#8a5a32"); R(4, 2, 4, 3, "#e8f0f8"); R(5, 5, 2, 2, "#e8f0f8"); R(4, 7, 4, 3, "#e8f0f8"); R(5, 3, 2, 2, "#e0c070"); R(4, 8, 4, 2, "#e0c070"); break;
      case "horn": R(2, 6, 7, 2, "#a8743f"); R(8, 4, 3, 6, "#c8955a"); R(1, 6, 2, 1, "#5a3a22"); break;
      case "truhe": R(2, 4, 8, 6, "#8a5a32"); R(2, 4, 8, 2, "#a8743f"); R(5, 6, 2, 2, "#f0c040"); break;
      case "glocke": R(4, 2, 4, 2, "#a8743f"); R(3, 4, 6, 5, "#c8a050"); R(2, 9, 8, 1, "#a88030"); R(5, 10, 2, 1, "#5a4232"); break;
    }
    return I().umriss(c).toDataURL();
  }
  function fund(k){
    const { S, hinweis, log, speichern } = I(); if (!S) return; S.funde = S.funde || {};
    const von = ["holz", "stein", "fisch", "hoehle"].includes(k) ? k : (D().PFLANZEN.some(p => p.id === k) ? "feld" : null); if (!von) return;
    if (k !== "hoehle" && Math.random() > .07) return;
    const moeglich = FUNDE.filter(f => f.von === von && !S.funde[f.id]); if (!moeglich.length) return;
    const f = moeglich[Math.floor(Math.random() * moeglich.length)]; S.funde[f.id] = { wer: S.ich };
    log(S.ich, `hat einen Schatz gefunden: ${f.n}`); hinweis(`Ein Schatz! Du hast «${f.n}» gefunden. Es kommt ins Dorfmuseum im Rathaus.`, true);
    if (FUNDE.every(x => S.funde[x.id])){ S.xp += 300; hinweis("Das Dorfmuseum ist komplett! +300 Dorfpunkte.", true); }
    speichern(); I().oben();
  }
  function museum(){
    const { S, menu } = I();
    menu("Dorfmuseum", `<p>Schätze, die eure Klasse beim Holzhacken, Steineklopfen, Angeln und Ernten gefunden hat. <b>${Object.keys(S.funde).length} von ${FUNDE.length}</b>.</p><div class="kh-fische">${FUNDE.map(f => { const e = S.funde[f.id];
      return `<div class="kh-fb${e ? "" : " nein"}"><img class="kh-fischbild${e ? "" : " schatten"}" src="${fundBild(f.id)}" alt="" style="width:36px"><b>${e ? E(f.n) : "?"}</b><small>${e ? `gefunden von ${E(e.wer)}` : { holz: "im Wald", stein: "im Steinbruch", fisch: "im Wasser", feld: "auf dem Feld" }[f.von]}</small></div>`; }).join("")}</div>`, [], true);
  }

  /* ---------- Wetter ---------- */
  const WETTER = { sonne: "Sonne", wolken: "Wolken", regen: "Regen", sturm: "Gewitter", schnee: "Schnee", nebel: "Nebel" };
  /* Pipo 18.12.: Wetter auf der Karte = echtes Wetter in St. Gallen (hof-glanz.js), sonst wie bisher erfunden */
  function wetterJetzt(){ const slot = Math.floor(jetzt() / 18e5), r = ((slot * 2654435761) >>> 0) % 100, ew = window.KlassenHofGlanz && KlassenHofGlanz.echtWetter(); /* Pipo 18.12.: «es soll auch mal schneien» → im Winter (Nov.–März) schneit es in etwa jeder vierten halben Stunde, auch wenn draussen nur Wolken sind */
    const mo = new Date().getMonth() + 1, winter = mo >= 11 || mo <= 3, s2 = ((slot * 40503 + 977) >>> 0) % 100, schnee = winter && s2 < 25 && (!ew || ["sonne", "wolken", "nebel"].includes(ew));
    return { slot, art: schnee ? "schnee" : ew || (r < 55 ? "sonne" : r < 75 ? "wolken" : r < 93 ? "regen" : "sturm") }; }
  function wetterWirkt(){
    const { S } = I(), w = wetterJetzt(); if (S.wetterSlot === w.slot) return; S.wetterSlot = w.slot;
    if (w.art === "regen"){ for (const f of Object.values(S.felder)) if (f.c){ f.nass = true; f.giess = (f.giess || 0) + 1; } I().log("Das Wetter", "Regen hat alle Felder gegossen"); }
    if (w.art === "sturm"){ const { glanz } = I(); for (const b of Object.values(S.bau)) if (b.fertig){ b.glanz = Math.max(0, glanz(b) - 6); b.t = jetzt(); } I().log("Das Wetter", "Ein Sturm hat das Dorf staubig gemacht"); }
    I().speichern();
  }
  let tropfen = [];

  /* ---------- Zoo-Besucher und Tierbabys ---------- */
  let besucher = [], letzteZoo = 0, letzteBaby = 0, letzteWetter = 0;
  function besuchZahl(){ const { S, tierGlueck } = I(); return (S.tiere || []).filter(t => t.geh !== "weide" && tierGlueck(t) >= 50).length * 3; }
  function zooTakt(dt){
    const { S, T } = I(); if (!(S.land >= 1)) { besucher = []; return; }
    S.zooKasse = Math.min(300, (S.zooKasse || 0) + besuchZahl() * dt / 36e5);
    const soll = Math.min(8, Math.ceil(besuchZahl() / 4));
    while (besucher.length < soll){ const f = ["#d83a2e", "#3e5a8a", "#f0b830", "#4a9a3a", "#8060a8", "#e890b0"][besucher.length % 6]; besucher.push({ x: 23.5 * T, y: 12.8 * T, ziel: null, warte: Math.random() * 3000, f: 0, aus: { h: ["#2a1a12", "#a85a2a", "#e0b040", "#5e3a22"][besucher.length % 4], s: ["#f4d0b0", "#c88a5a", "#f0c098"][besucher.length % 3], t: f, p: "#3a3a44", hut: besucher.length % 3 === 0 ? 2 : 0, hf: f } }); }
    besucher.length = soll;
  }
  function babyTakt(){
    const { S, tierGlueck, hinweis, log, speichern, tiereNeu, gebDef } = I(); if (!S.tiere) return;
    const gruppen = {}; for (const t of S.tiere){ if (t.baby && t.baby > jetzt()) continue; (gruppen[t.geh + "|" + t.art] ||= []).push(t); }
    for (const [key, liste] of Object.entries(gruppen)){
      if (liste.length < 2 || (S.babyT[key] || 0) > jetzt() - 2 * 864e5) continue;
      const mutter = liste.find(t => tierGlueck(t) >= 85); if (!mutter || Math.random() > .25) continue;
      const [geh] = key.split("|"), b = S.bau[geh], typ = geh === "weide" ? "weide" : b && gebDef(b.id).geh, info = D().GEHEGE[typ];
      if (typ !== "weide" && !info) continue;   /* Gehege gibt es nicht mehr (abgerissen/ausgebüxt) */
      const platz = typ === "weide" ? 30 : info.platz + (b.stufe - 1); if (S.tiere.filter(t => t.geh === geh).length >= platz) continue;
      const art = D().TIERARTEN.find(a => a.id === mutter.art);
      S.tiere.push({ u: "j" + jetzt().toString(36), art: mutter.art, geh, name: "", pate: "", glueck: 95, t: jetzt(), baby: jetzt() + 864e5, mutter: mutter.u });
      S.babyT[key] = jetzt(); log("Das Dorf", `${mutter.name || art.name} hat ein Junges bekommen`);
      hinweis(`${mutter.name || art.name} hat ein Junges bekommen!${mutter.pate ? ` ${mutter.pate} darf es taufen.` : " Wer gibt ihm einen Namen?"}`, true, mutter.art);
      speichern(); tiereNeu(); return;
    }
  }

  /* ---------- Takt aus hof.js: Wetter zeichnen, Besucher, Babys ---------- */
  function takt(g, t, dt, cam, vw, vh){
    const { S, T, R, kind } = I(); if (!S) return;
    const jetztT = jetzt();
    if (jetztT - letzteWetter > 5000){ letzteWetter = jetztT; wetterWirkt(); }
    if (jetztT - letzteBaby > 20000){ letzteBaby = jetztT; babyTakt(); }
    if (jetztT - letzteZoo > 1000){ zooTakt(jetztT - (letzteZoo || jetztT)); letzteZoo = jetztT; }
    /* Besucher spazieren im Zoo (Spalte 27 und Weg 12/13) */
    for (const b of besucher){
      if (!b.ziel){ b.warte -= dt; if (b.warte <= 0){ b.ziel = Math.random() < .5 ? [(23.5 + Math.random() * 8) * T, 12.8 * T] : [27.5 * T, (7 + Math.random() * 14) * T]; } }
      else { const dx = b.ziel[0] - b.x, dy = b.ziel[1] - b.y, d = Math.hypot(dx, dy); if (d < 1){ b.ziel = null; b.warte = 1500 + Math.random() * 4000; } else { const s = Math.min(d, .02 * dt); if (Math.abs(dx) > .5){ b.x += Math.sign(dx) * Math.min(Math.abs(dx), s); b.hinten = false; } else { b.y += Math.sign(dy) * Math.min(Math.abs(dy), s); b.hinten = dy < 0; } b.f += dt; } }
      const bild = kind(b.ziel ? I().lauf(b.f) : 0, b.aus, b.hinten && b.ziel);
      R(g, Math.round(b.x - 5), Math.round(b.y), 10, 2, "rgba(0,0,0,.2)"); g.drawImage(bild, Math.round(b.x - 7), Math.round(b.y - 17));
    }
    /* Wetter */
    const w = wetterJetzt().art;
    if (w === "regen" || w === "sturm"){ g.fillStyle = w === "sturm" ? "rgba(30,30,60,.24)" : "rgba(40,50,80,.14)"; g.fillRect(cam.x - 2, cam.y - 2, vw + 4, vh + 4); }
    if (w === "regen" || w === "sturm"){
      const soll = w === "sturm" ? 220 : 140;
      while (tropfen.length < soll) tropfen.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, v: .25 + Math.random() * .15 });
      for (const d of tropfen){ d.y += d.v * dt; d.x += (w === "sturm" ? .18 : .04) * dt; if (d.y > cam.y + vh || d.x > cam.x + vw){ d.y = cam.y - 4; d.x = cam.x + Math.random() * vw - 20; } R(g, Math.round(d.x), Math.round(d.y), 1, 3, "rgba(170,210,248,.75)"); }
      if (w === "sturm") for (let k = 0; k < 6; k++){ const x = cam.x + ((t / 6 + k * 97) % (vw + 40)) - 20, y = cam.y + ((k * 53 + Math.sin(t / 300 + k) * 20) % vh); R(g, Math.round(x), Math.round(y), 2, 1, "#5a8a2a"); }
    } else tropfen = [];
  }
  function kopf(){
    const { S, leute } = I(); if (!S) return ""; pflegen(); verbinden();
    const w = wetterJetzt().art, on = leute().filter(sichtbarOnline).length, q = Math.min(100, Math.round(S.woche.hab / S.woche.n * 100));
    return `<button class="kh-chip" data-mehr="wetter"><i class="kh-wic ${w}"></i>${WETTER[w]}</button><button class="kh-chip" data-mehr="woche">Wochenziel ${S.woche.fertig ? "geschafft" : q + " %"}</button>${window.KlassenHofGlanz ? KlassenHofGlanz.chip() : ""}<button class="kh-chip on" data-mehr="online"><i class="kh-ondot"></i>${on} online</button>`;
  }
  let verbundenMit = null;
  function verbinden(){
    const ov = I().ov(); if (!ov || verbundenMit === ov) return; verbundenMit = ov;
    ov.addEventListener("click", e => { const c = e.target.closest("[data-mehr]"); if (!c) return;
      if (c.dataset.mehr === "woche") wochenziel();
      /* Pipo 18.12.: «wenn ich auf online klicke, will ich sehen, wer online ist» */
      if (c.dataset.mehr === "online"){ const J = I(), alle = J.leute().filter(sichtbarOnline).sort((a, b) => (b.ich ? 1 : 0) - (a.ich ? 1 : 0) || String(a.n).localeCompare(String(b.n), "de")), E = J.E;
        J.menu(`Gerade online: ${alle.length}`, `<p>${alle.length > 1 ? "Diese Kinder sind gerade im Dorf. Tippe auf ein Kind, dann siehst du mehr und kannst winken oder hinlaufen." : "Im Moment bist nur du im Dorf. Sobald andere Kinder spielen, erscheinen sie hier."}</p>`,
          alle.map(l => ({ bild: l.aus ? J.kindUrl(l.aus, l.zopf) : "", t: l.ich ? `${J.nameZeig(l.n)} (du)` : J.nameZeig(l.n), sub: l.ich ? "Das bist du" : "Antippen für mehr", go: () => { if (l.ich) return J.zu(); J.kindMenu(l); } }))); }
      if (c.dataset.mehr === "wetter"){ const w = wetterJetzt().art; I().menu("Wetter", `<p>Jetzt: <b>${WETTER[w]}</b>. Das Wetter wechselt jede halbe Stunde.</p><ul class="kh-liste"><li><b>Regen</b> giesst alle Felder.</li><li><b>Sturm</b> macht die Häuser staubig: dann müsst ihr putzen.</li><li><b>Sonne</b> und <b>Wolken</b>: alles normal.</li></ul>`, []); }
    });
  }

  /* ---------- Wald und Steinbruch als eigene Szene (Pipo 17.12.) ----------
     Antippen + Übung = kleine Menge. Mit eigenen Sternen: automatisch viel. */
  const ORTE = {
    wald: { titel: "Im Wald", ware: "holz", tun: "Holz hacken", stueck: [[30, 52], [70, 40], [112, 56], [150, 38], [190, 54], [226, 42], [52, 92], [96, 100], [140, 88], [184, 98], [222, 90]], pro: 3, wieder: 120000,
      sterne: [{ n: 5, menge: 30, t: "Förster Urs hackt für dich" }, { n: 15, menge: 100, t: "Der ganze Holzfäller-Trupp kommt" }] },
    stein: { titel: "Im Steinbruch", ware: "stein", tun: "Steine klopfen", stueck: [[34, 60], [80, 48], [124, 62], [168, 50], [212, 64], [56, 100], [104, 104], [150, 98], [198, 106]], pro: 3, wieder: 150000,
      sterne: [{ n: 5, menge: 30, t: "Schmied Ruedi klopft für dich" }, { n: 15, menge: 100, t: "Der Steinbruch-Trupp kommt" }] },
    /* Pipo 17.12. «alles umsetzen»: 8 besondere Orte (Bergwerk … Vogelbeobachtung) */
    bergwerk: { titel: "Im Bergwerk", ware: "erz", tun: "Erz abbauen", stueck: [[34, 70], [82, 60], [128, 72], [176, 58], [220, 70], [58, 108], [106, 112], [154, 106], [204, 110]], pro: 2, wieder: 180000, helfer: 5,
      stil: { boden: ["#3a3238", "#2a2228", "#4a4248"], teil: "#c8a878" }, sterne: [{ n: 5, menge: 25, t: "Die Bergleute kommen" }, { n: 15, menge: 80, t: "Der ganze Bergwerk-Trupp" }] },
    bienen: { titel: "Auf der Bienenwiese", ware: "honig", tun: "Honig ernten", stueck: [[40, 66], [90, 58], [140, 68], [190, 60], [64, 104], [116, 108], [168, 102], [216, 106]], pro: 2, wieder: 180000, helfer: 2,
      stil: { boden: ["#5aa843", "#4e9a3a", "#68b84c"], teil: "#f0c030" }, sterne: [{ n: 5, menge: 20, t: "Imker Urs hilft" }, { n: 15, menge: 70, t: "Der Imker-Trupp kommt" }] },
    obst: { titel: "Im Obstgarten", ware: "apfel", tun: "Obst schütteln", stueck: [[36, 60], [86, 52], [136, 62], [186, 54], [230, 64], [60, 100], [112, 104], [164, 98], [214, 104]], pro: 3, wieder: 150000, helfer: 0, hoehe: 30,
      stil: { boden: ["#62b04a", "#56a843", "#78c45a"], teil: "#d83a2e" }, sterne: [{ n: 5, menge: 30, t: "Die Bäckerin hilft beim Pflücken" }, { n: 15, menge: 100, t: "Die ganze Pflück-Gruppe" }] },
    pilze: { titel: "Im Pilzwald", ware: "pilze", tun: "Pilze sammeln", stueck: [[30, 70], [72, 62], [118, 74], [160, 60], [206, 72], [236, 58], [50, 108], [98, 112], [146, 104], [194, 110]], pro: 2, wieder: 160000, helfer: 2,
      stil: { boden: ["#3a6a2a", "#2e5a22", "#4a7a34"], teil: "#e0c8a0" }, sterne: [{ n: 5, menge: 20, t: "Förster Urs sammelt mit" }, { n: 15, menge: 70, t: "Die Pilz-Gruppe kommt" }] },
    schilf: { titel: "Im Schilfried", ware: "schilf", tun: "Schilf schneiden", stueck: [[32, 64], [72, 58], [112, 66], [152, 56], [192, 64], [232, 58], [52, 104], [100, 108], [148, 102], [196, 108]], pro: 3, wieder: 140000, helfer: 6,
      stil: { boden: ["#6a9a5a", "#5a8a4a", "#3f8fd0"], teil: "#c8b070" }, sterne: [{ n: 5, menge: 30, t: "Fischer helfen" }, { n: 15, menge: 100, t: "Der Schilf-Trupp kommt" }] },
    lehm: { titel: "In der Lehmgrube", ware: "lehm", tun: "Lehm stechen", stueck: [[36, 68], [84, 60], [132, 70], [180, 60], [226, 68], [60, 106], [110, 110], [160, 104], [210, 108]], pro: 3, wieder: 150000, helfer: 5,
      stil: { boden: ["#a8704a", "#8a5a3a", "#c88a5a"], teil: "#8a5a3a" }, sterne: [{ n: 5, menge: 30, t: "Schmied Ruedi gräbt mit" }, { n: 15, menge: 100, t: "Der Gruben-Trupp kommt" }] },
    voegel: { titel: "Vogelbeobachtung am See", ware: "federn", tun: "Vögel beobachten", stueck: [[40, 50], [92, 44], [146, 52], [198, 42], [64, 92], [118, 96], [172, 90], [222, 98]], pro: 1, wieder: 200000, helfer: 2,
      stil: { boden: ["#5aa843", "#4e9a3a", "#3f8fd0"], teil: "#f8f8f8" }, sterne: [{ n: 5, menge: 10, t: "Förster Urs zeigt dir Vögel" }, { n: 15, menge: 35, t: "Eine Vogel-Exkursion" }] }
  };
  /* Sammelbücher (wie das Fischbuch) */
  const PILZE = [["steinpilz", "Steinpilz", 1], ["eierschwamm", "Eierschwamm", 1], ["champignon", "Wiesen-Champignon", 1], ["morchel", "Morchel", 2], ["parasol", "Parasol", 2], ["fliegenpilz", "Fliegenpilz (giftig!)", 2], ["trompete", "Totentrompete", 3], ["schopftintling", "Schopftintling", 3], ["birkenpilz", "Birkenpilz", 2], ["trueffel", "Trüffel", 4]];
  const VOEGEL = [["amsel", "Amsel", 1], ["meise", "Kohlmeise", 1], ["spatz", "Haussperling", 1], ["rotkehlchen", "Rotkehlchen", 1], ["buchfink", "Buchfink", 2], ["specht", "Buntspecht", 2], ["eisvogel", "Eisvogel", 3], ["reiher", "Graureiher", 2],
    ["haubentaucher", "Haubentaucher", 3], ["milan", "Rotmilan", 3], ["uhu", "Uhu", 4], ["wiedehopf", "Wiedehopf", 4]];
  const BUCH = { pilze: { liste: PILZE, key: "pilzbuch", titel: "Pilzbuch", farbe: ["#c89a5a", "#f0e0c0"] }, voegel: { liste: VOEGEL, key: "vogelbuch", titel: "Vogelbuch", farbe: ["#5a7ab0", "#e8c060"] } };
  function buchFund(art){ const b = BUCH[art]; if (!b) return; const { S, hinweis, log } = I(); S[b.key] = S[b.key] || {};
    const gew = [0, 8, 4, 2, 1], wett = wetterJetzt().art === "regen" && art === "pilze" ? 2 : 1, pool = b.liste.flatMap(([id, n, sel]) => Array(gew[sel] * (sel > 1 ? wett : 1)).fill([id, n]));
    if (Math.random() > (art === "voegel" ? .8 : .45)) return; const [id, n] = pool[Math.floor(Math.random() * pool.length)];
    if (!S[b.key][id]){ S[b.key][id] = { wer: S.ich }; log(S.ich, `hat für das ${b.titel} entdeckt: ${n}`); hinweis(`Neu im ${b.titel}: ${n}!`, true); S.xp += 15; } else text(128, 30, n, "#f8f0dc"); }
  function buchMenu(art){ const b = BUCH[art], { S, menu } = I(), hab = S[b.key] || {};
    menu(b.titel, `<p><b>${Object.keys(hab).length} von ${b.liste.length}</b> gefunden.${art === "pilze" ? " Nach Regen findet man seltene Pilze öfter." : ""}</p><div class="kh-fische">${b.liste.map(([id, n, sel]) => `<div class="kh-fb${hab[id] ? "" : " zu"}"><b>${hab[id] ? E(n) : "?"}</b><small>${hab[id] ? "entdeckt von " + E(hab[id].wer) : ["", "häufig", "selten", "sehr selten", "ganz selten"][sel]}</small></div>`).join("")}</div>`, [], true); }
  /* Schatzhöhle: einmal pro Woche, Rätsel = 3 Aufgaben in Folge */
  const wocheJetzt = () => Math.floor((jetzt() / 864e5 + 3) / 7);
  function hoehle(){ const { S, menu, arbeit, hinweis } = I(); S.hoehle = S.hoehle || {};
    const offen = S.hoehle.woche !== wocheJetzt(), rest = FUNDE.filter(f => f.von === "hoehle" && !(S.funde || {})[f.id]).length;
    menu("Die Schatzhöhle", `<p>Die Höhle öffnet sich nur <b>einmal pro Woche</b>. Wer das Rätsel löst (3 Aufgaben hintereinander richtig), findet einen Schatz fürs Dorfmuseum.</p><p>${rest} Schätze liegen noch in der Höhle.</p>${offen ? "" : `<p><b>Diese Woche hat ${E(S.hoehle.wer || "jemand")} die Höhle schon geöffnet.</b> Nächste Woche wieder!</p>`}`,
      offen ? [{ t: "Rätsel lösen", sub: "3 Aufgaben in Folge", go: () => arbeit(8 * 16 + 8, 36 * 16 + 12, () => { S.hoehle = { woche: wocheJetzt(), wer: S.ich }; if (rest) fund("hoehle"); else { S.xp += 80; hinweis("Die Höhle ist leer, aber ihr bekommt 80 Dorfpunkte!", true); } }, 10, null, 3) }] : []); }
  /* Zeichnung der Dinge in den neuen Orten */
  function dingZeichnen(g, art, sx, sy, i, ok, w){ const R = (x, y, ww, h, f) => I().R(g, x, y, ww, h, f), ov = (x, y, a, b, f) => I().oval(g, x, y, a, b, f);
    if (art === "bergwerk"){ if (ok){ g.drawImage(I().felsBild(90 + i * 11, 13, 9, "dunkel"), sx - 13 + w, sy - 17, 26, 18); if (O && O.hieb && O.hieb.i === i) risse(g, sx + w, sy, O.hieb.n); for (const [dx, dy] of [[-6, -10], [3, -6], [-1, -13], [6, -11]]) R(sx + dx + w, sy + dy, 2, 2, i % 3 === 0 ? "#8ae0f8" : "#e0a050"); if (i % 3 === 0 && (performance.now() / 300 | 0) % 4 === i % 4) R(sx - 5, sy - 15, 1, 1, "#ffffff"); } else { g.drawImage(I().felsBild(120 + i, 4, 3, "dunkel"), sx - 8, sy - 6, 8, 6); g.drawImage(I().felsBild(140 + i, 3, 2, "erz"), sx + 1, sy - 4, 6, 4); } }
    else if (art === "bienen"){ R(sx - 1, sy - 6, 2, 8, "#6a4228"); if (ok){ for (let r = 0; r < 4; r++) ov(sx + w, sy - 9 - r * 4, 8 - r, 3, r % 2 ? "#e0b030" : "#c89020"); R(sx - 1, sy - 9, 3, 2, "#3a2a1a"); const t = performance.now() / 200; for (let k = 0; k < 3; k++) R(sx + Math.cos(t + k * 2) * 12, sy - 18 + Math.sin(t * 1.3 + k) * 6, 2, 2, "#2a2a2a"); } else ov(sx, sy - 6, 6, 3, "#a87a20"); for (const [dx, f] of [[-10, "#e04a8a"], [10, "#f8d040"], [-6, "#a07ad0"]]) { R(sx + dx, sy - 3, 1, 4, "#3f8a34"); R(sx + dx - 1, sy - 5, 3, 2, f); } }
    else if (art === "obst"){ g.drawImage(I().baumBild(ok ? (i % 2 ? "apfel" : "kirsche") : "laub", 1), sx - 12 + w, sy - 29); if (!ok) for (const [dx] of [[-4], [3]]) R(sx + dx, sy - 1, 2, 2, "#a82a2a"); }
    else if (art === "pilze"){ if (i % 3 === 0) g.drawImage(I().baumBild("laub", 2), sx - 18, sy - 34); if (ok){ const f = ["#a8683a", "#e8b030", "#f4f0e8", "#d83a2e"][i % 4]; for (const [dx, h] of [[-4, 4], [3, 6], [8, 3]]){ R(sx + dx + w, sy - h, 2, h, "#f0e8d8"); ov(sx + dx + 1 + w, sy - h, 4, 2, f); if (f === "#d83a2e") R(sx + dx + w, sy - h - 1, 1, 1, "#fff"); } } else R(sx - 3, sy - 2, 6, 2, "#5a4a32"); }
    else if (art === "schilf"){ if (i < 6) R(sx - 16, sy - 2, 32, 4, "#3f8fd0"); if (ok) for (let k = 0; k < 7; k++){ const h = 14 + (k * 7) % 9, x = sx - 9 + k * 3 + Math.round(Math.sin(performance.now() / 600 + k) * 1); R(x + w, sy - h, 1, h, k % 2 ? "#8a9a4a" : "#6a8a3a"); R(x - 1 + w, sy - h - 3, 3, 4, "#7a5a32"); } else for (let k = 0; k < 6; k++) R(sx - 8 + k * 3, sy - 3, 1, 3, "#8a9a4a"); }
    else if (art === "lehm"){ ov(sx, sy - 2, 13, 5, "#7a4a2a"); if (ok){ ov(sx + w, sy - 6, 10, 6, "#b8784a"); ov(sx - 2 + w, sy - 8, 6, 3, "#d0905a"); R(sx + 6, sy - 16, 1, 12, "#6a4228"); R(sx + 4, sy - 5, 5, 3, "#84848e"); } else ov(sx, sy - 3, 8, 2, "#5a3a22"); }
    else if (art === "voegel"){ g.drawImage(I().baumBild(i % 2 ? "laub" : "tanne", i % 5), sx - 12, sy - 29); if (ok){ const f = ["#2a2a2a", "#3e6ab0", "#c8602a", "#e0c040"][i % 4], hop = (performance.now() / 400 + i) % 6 < 1 ? 1 : 0; R(sx - 3 + w, sy - 22 - hop, 6, 4, f); R(sx + 2 + w, sy - 23 - hop, 3, 3, f); R(sx + 5 + w, sy - 22 - hop, 2, 1, "#e0a020"); R(sx - 5 + w, sy - 21 - hop, 2, 2, f); } } }
  function ortHinten(g, art){ const R = (x, y, w, h, f) => I().R(g, x, y, w, h, f), ov = (x, y, a, b, f) => I().oval(g, x, y, a, b, f);
    if (art === "bergwerk"){ R(0, 0, 256, 34, "#1e181c"); for (let x = 8; x < 256; x += 48){ R(x, 0, 4, 40, "#6a4228"); R(x + 36, 0, 4, 40, "#6a4228"); R(x - 2, 0, 44, 4, "#8a5a32"); R(x + 18, 6, 4, 5, "#f8d860"); } for (let k = -8; k < 260; k += 6) R(k, 124, 3, 2, "#6a4228"); R(0, 122, 256, 1, "#7e7e88"); R(0, 127, 256, 1, "#7e7e88"); }
    else if (art === "bienen"){ R(0, 0, 256, 26, "#8ac8f0"); for (let x = 0; x < 256; x += 30) ov(x + 10, 30, 20, 8, "#4e9a3a"); for (let k = 0; k < 60; k++) R((k * 41) % 256, 40 + (k * 23) % 100, 2, 2, ["#e04a8a", "#f8d040", "#f4f0e8", "#a07ad0"][k % 4]); }
    else if (art === "obst"){ R(0, 0, 256, 24, "#8ac8f0"); for (let x = 0; x < 256; x += 32) ov(x + 12, 28, 22, 8, "#4e9a3a"); R(0, 120, 256, 24, "#5aa843"); R(200, 108, 18, 10, "#a8743f"); R(201, 107, 16, 3, "#d83a2e"); }
    else if (art === "pilze"){ for (let x = -8; x < 270; x += 20) g.drawImage(I().baumBild(x % 40 ? "laub" : "tanne", (x / 20 | 0) % 5), x, -14); R(0, 120, 256, 24, "#3a6a2a"); for (let k = 0; k < 40; k++) R((k * 37) % 256, 50 + (k * 29) % 90, 3, 1, "#8a6a3a"); }
    else if (art === "schilf"){ R(0, 0, 256, 30, "#8ac8f0"); R(0, 30, 256, 46, "#3f8fd0"); for (let k = 0; k < 30; k++) R((k * 53) % 256, 34 + (k * 17) % 40, 6, 1, "#5fb0e8"); R(0, 76, 256, 4, "#7a5a3a"); }
    else if (art === "lehm"){ R(0, 0, 256, 30, "#8ac8f0"); ov(128, 40, 160, 20, "#8a5a3a"); ov(128, 38, 150, 14, "#a8704a"); R(220, 100, 16, 14, "#c8a878"); R(222, 102, 12, 2, "#a88a5a"); }
    else if (art === "voegel"){ R(0, 0, 256, 26, "#8ac8f0"); R(0, 118, 256, 26, "#3f8fd0"); for (let k = 0; k < 20; k++) R((k * 61) % 256, 122 + (k * 13) % 18, 8, 1, "#5fb0e8"); R(8, 96, 26, 20, "#8a5a32"); R(6, 92, 30, 5, "#5e3a22"); R(14, 102, 14, 4, "#2a1a12"); } }
  let O = null;   /* offene Szene */
  function ort(art){
    const { S, zu } = I(); pflegen(); zu();
    const o = ORTE[art]; S.ort[art] = Array.isArray(S.ort[art]) ? S.ort[art] : o.stueck.map(() => 0);
    const box = document.createElement("div"); box.className = "kh-ort";
    box.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-ort="zu">‹ Zurück ins Dorf</button><b>${o.titel}</b>${BUCH[art] ? `<button class="kh-zu" data-buch="1">${BUCH[art].titel}</button>` : ""}<span class="kh-ortlager"></span></div><div class="kh-ortbild"><canvas width="256" height="144"></canvas><div class="kh-orthinweis">Tippe auf ${({ wald: "einen Baum", stein: "einen Felsen", bergwerk: "einen Erzbrocken", bienen: "einen Bienenstock", obst: "einen Apfelbaum", pilze: "einen Pilz", schilf: "ein Schilfbüschel", lehm: "einen Lehmhaufen", voegel: "einen Vogel" })[art] || "ein Feld"}. Für jede gelöste Übung gibt es ${o.pro} ${name(o.ware)}.</div></div>
      <div class="kh-ortsterne">${o.sterne.map((s, i) => `<button class="kh-knopf" data-stern="${i}"><b>${E(s.t)}</b><small>${s.n} ★ = ${s.menge} ${name(o.ware)} automatisch</small></button>`).join("")}<span class="kh-ortguthaben"></span></div>`;
    I().ov().querySelector(".kh-welt").appendChild(box);
    const cv = box.querySelector("canvas"), sicht = cv.getContext("2d"), [buf, g] = I().leinwand(256, 144); sicht.imageSmoothingEnabled = false; g.imageSmoothingEnabled = false;
    /* Pipo 18.12.: «die Animation vom Holzhacken und vom Steinbruch ist nicht gut» → bei der Arbeit nah heranzoomen, Baum zerfällt in Stämme, Fels bricht in Hälften */
    O = { art, o, box, cv, g, buf, sicht, blick: { x: 128, y: 72, z: 1 }, nah: null, stuecke: [], halb: [], ich: { x: 128, y: 130 }, hieb: null, teile: [], texte: [], brocken: [], liegt: null, beben: null, trupp: null, raf: 0 };
    const lagerZeigen = () => { box.querySelector(".kh-ortlager").innerHTML = `<img src="${I().symbolUrl(o.ware)}" alt="">${I().S.lager[o.ware] || 0}`; };
    O.lagerZeigen = lagerZeigen; lagerZeigen();
    guthaben().then(n => { const s = box.querySelector(".kh-ortguthaben"); if (s) s.textContent = `Du hast ${n} ★`; });
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ort === "zu") ortZu();
      if (b.dataset.buch){ ortZu(); buchMenu(art); }
      if (b.dataset.stern != null) truppKaufen(o.sterne[+b.dataset.stern]); });
    cv.addEventListener("pointerup", e => { const r = cv.getBoundingClientRect(), bl = O.blick, hw = 128 / bl.z, hh = 72 / bl.z, x = bl.x - hw + (e.clientX - r.left) / r.width * hw * 2, y = bl.y - hh + (e.clientY - r.top) / r.height * hh * 2; tippen(x, y); });
    const loop = t => { if (!O) return; try { ortZeichnen(t); } catch (e){ console.error(e); } O.raf = requestAnimationFrame(loop); }; O.raf = requestAnimationFrame(loop);
  }
  function ortZu(){ if (!O) return; cancelAnimationFrame(O.raf); O.box.remove(); O = null; I().oben(); }
  const steht = i => (I().S.ort[O.art][i] || 0) <= jetzt();
  function tippen(x, y){
    if (!O || O.hieb || O.trupp) return;
    const i = O.o.stueck.findIndex(([sx, sy]) => Math.abs(x - sx) < 13 && y < sy + 4 && y > sy - (O.o.hoehe || (O.art === "wald" || O.art === "voegel" ? 30 : 18)));
    if (i < 0) return;
    if (!steht(i)){ text(O.o.stueck[i][0], O.o.stueck[i][1] - 20, "wächst nach", "#f8f0dc"); return; }
    I().aufgabe(ok => { if (!ok || !O) return; const [sx, sy] = O.o.stueck[i]; O.ich = { x: sx - 15, y: sy + 2 }; O.hieb = { i, t0: performance.now(), n: 0, bruch: false }; O.nah = { x: sx - 4, y: sy - 12, bis: Infinity }; });
  }
  function text(x, y, txt, f){ O.texte.push({ x, y, txt, f, t: 1300 }); }
  function hiebFertig(i){
    const { S, gib, speichern, oben, levelPruefen } = I(), [sx, sy] = O.o.stueck[i];
    const vorher = S.lager[O.o.ware] || 0; gib(O.o.ware, O.o.pro); const n = (S.lager[O.o.ware] || 0) - vorher;
    S.xp += 4; S.ort[O.art][i] = jetzt() + O.o.wieder; text(sx, sy - 26, "+" + n, "#f0c040");
    if (O.nah) O.nah.bis = performance.now() + 1500;
    if (O.art !== "wald" && WERKZEUG[O.art] !== "pickel") for (let k = 0; k < 14; k++) O.teile.push({ x: sx, y: sy - 8, vx: (Math.random() - .5) * .12, vy: -Math.random() * .12, t: 700, f: O.o.stil ? O.o.stil.teil : "#a4a4ae" });
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("ernte");
    if (BUCH[O.art]) buchFund(O.art);
    levelPruefen(); speichern(); oben(); O.lagerZeigen();
  }
  async function truppKaufen(st){
    if (!O || O.trupp) return;
    if (!(await ausgeben(st.n))){ I().hinweis("Zu wenig Sterne. Sterne gibt es bei den Übungsprüfungen und Karteikarten."); return; }
    const helfer = O.o.helfer != null ? DORF[O.o.helfer] : O.art === "wald" ? DORF[2] : DORF[5];
    O.trupp = { t0: performance.now(), st, helfer, x: -10 };
    sterneDank(st.n, st.t);
    guthaben().then(n => { const s = O && O.box.querySelector(".kh-ortguthaben"); if (s) s.textContent = `Du hast ${n} ★`; });
  }
  /* Arbeit mit Werkzeug: ausholen, zuschlagen, zurück; 3 Schläge, dann fällt der Baum / zerspringt der Fels */
  const WERKZEUG = { wald: "axt", stein: "pickel", bergwerk: "pickel", lehm: "schaufel", schilf: "sichel" }, ZYK = 600, HIEBE = 3;
  const NACH = { axt: 900, pickel: 420 }, dauer = w => ZYK * HIEBE + (NACH[w] || 250);
  const eIn = x => x * x, eAus = x => 1 - (1 - x) * (1 - x);
  function winkel(c){ return c < .45 ? .4 + (-1.9 - .4) * eAus(c / .45) : c < .6 ? -1.9 + 3.15 * eIn((c - .45) / .15) : 1.25 - .85 * ((c - .6) / .4); }
  function werkzeugMalen(g, w, x, y, a){
    g.save(); g.translate(x, y); g.rotate(a); const F = (xx, yy, ww, hh, f) => { g.fillStyle = f; g.fillRect(xx, yy, ww, hh); };
    if (w === "korb"){ g.restore(); F(x - 1, y - 2, 7, 4, "#a8743f"); F(x - 1, y - 3, 7, 1, "#c8955a"); F(x, y - 5, 1, 2, "#6a4228"); F(x + 4, y - 5, 1, 2, "#6a4228"); F(x, y - 6, 5, 1, "#6a4228"); return; }
    F(-1, -13, 2, 14, "#6a4228"); F(-1, -13, 1, 14, "#8a5a32");
    if (w === "axt"){ F(-1, -14, 3, 4, "#62626c"); F(2, -15, 3, 6, "#a4a4ae"); F(4, -15, 1, 6, "#e8e8f0"); }
    else if (w === "pickel"){ F(-6, -15, 12, 2, "#7a7a84"); F(-6, -15, 12, 1, "#a4a4ae"); F(5, -14, 2, 2, "#c8c8d0"); F(-7, -14, 2, 1, "#c8c8d0"); F(-1, -16, 2, 1, "#5a5a64"); }
    else if (w === "schaufel"){ F(-3, -20, 6, 7, "#8a8a94"); F(-3, -20, 6, 1, "#c8c8d0"); F(-2, -21, 4, 1, "#a4a4ae"); }
    else if (w === "sichel"){ F(0, -15, 5, 1, "#c8c8d0"); F(4, -14, 1, 3, "#c8c8d0"); F(3, -11, 1, 1, "#a4a4ae"); }
    g.restore(); }
  function treffer(art, sx, sy, n){
    const w = WERKZEUG[art] || "korb", tp = (x, y, vx, vy, t, f, gr) => O.teile.push({ x, y, vx, vy, t, f, gr });
    O.beben = { bis: performance.now() + 140, s: w === "pickel" ? 1.5 : 1 };
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("klick");
    if (w === "axt"){ for (let k = 0; k < 7; k++) tp(sx - 3, sy - 6, -.02 - Math.random() * .07, -.04 - Math.random() * .08, 650, k % 2 ? "#e8c890" : "#c8955a");
      for (let k = 0; k < 2 + n; k++) tp(sx - 10 + Math.random() * 20, sy - 26 + Math.random() * 8, (Math.random() - .5) * .03, .005, 1400, k % 2 ? "#4e9a3a" : "#3f7a30", .00002); }
    else if (w === "pickel"){ for (let k = 0; k < 6; k++) tp(sx - 9, sy - 8, (Math.random() - .7) * .16, -Math.random() * .14, 260, k % 3 ? "#fff4c0" : "#ffffff");
      for (let k = 0; k < 5; k++) tp(sx - 8, sy - 6, -Math.random() * .08, -.03 - Math.random() * .06, 600, art === "bergwerk" ? "#7a7480" : "#b0b0ba");
      for (let k = 0; k < 4; k++) tp(sx - 6 + Math.random() * 6, sy - 2, (Math.random() - .5) * .03, -Math.random() * .015, 900, "#d8d0c0", .00001); }
    else for (let k = 0; k < 8; k++) tp(sx - 4, sy - 6, (Math.random() - .6) * .1, -.03 - Math.random() * .07, 600, O.o.stil ? O.o.stil.teil : "#a4a4ae");
  }
  function zerspringen(art, sx, sy, i){
    const pal = art === "bergwerk" ? "erz" : "grau";
    for (let k = 0; k < 7; k++){ const w = 3 + (k % 3), h = 2 + (k % 2); O.brocken.push({ b: I().felsBild(300 + i * 17 + k * 7, w, h, pal), x: sx - 8 + (k % 4) * 5, y: sy - 12 + (k / 4 | 0) * 6, vx: (k % 4 - 1.5) * .035 + (Math.random() - .5) * .02, vy: -.06 - Math.random() * .08, r: 0, vr: (Math.random() - .5) * .02, t: 1500, boden: sy + 2 + (k % 3) }); }
    for (let k = 0; k < 14; k++) O.teile.push({ x: sx, y: sy - 8, vx: (Math.random() - .5) * .1, vy: -Math.random() * .05, t: 900, f: k % 2 ? "#d8d0c0" : "#c0b8a8", gr: .00002 });
    O.beben = { bis: performance.now() + 260, s: 2 };
    if (art === "stein"){ const tt = performance.now(), b = I().steinBild(i % 2), [hb, hg] = I().leinwand(28, 20); hg.imageSmoothingEnabled = false; hg.drawImage(b, 0, 0, 28, 20);
      O.halb.push({ b: hb, sx: 0, x: sx, y: sy, dx: -7, t0: tt }, { b: hb, sx: 14, x: sx, y: sy, dx: 7, t0: tt });
      for (let q = 0; q < 3; q++) O.stuecke.push({ art: "stein", b: I().felsBild(900 + i * 7 + q, 4, 3, "grau"), x: sx - 5 + q * 5, y: sy + 1, t0: tt + 350 + q * 80, ziel: [O.ich.x + 2, O.ich.y - 2 - q * 3] }); }
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("fehler");
  }
  /* Risse im Fels (pro Schlag mehr) und Kerbe im Baum */
  const RISSE = [[[0, -17], [-1, -14], [1, -11], [0, -8]], [[0, -8], [-3, -5], [-2, -2]], [[1, -11], [5, -12], [8, -9]], [[-1, -14], [-6, -13], [-9, -10]]];
  function risse(g, sx, sy, n){ g.fillStyle = "#26242a";
    for (let r = 0; r < Math.min(RISSE.length, n + (n > 1 ? 1 : 0)); r++){ const L = RISSE[r]; for (let k = 1; k < L.length; k++){ const [x0, y0] = L[k - 1], [x1, y1] = L[k], st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let q = 0; q <= st; q++) g.fillRect(Math.round(sx + x0 + (x1 - x0) * q / st), Math.round(sy + y0 + (y1 - y0) * q / st), 1, 1); } } }
  function ortZeichnen(t){
    const { g, o, art } = O, R = (x, y, w, h, f) => I().R(g, x, y, w, h, f), dtv = 16;
    const bb = O.beben && t < O.beben.bis ? Math.round(Math.sin(t / 22) * O.beben.s) : 0; g.save(); if (bb) g.translate(bb, Math.abs(bb) > 1 ? 1 : 0);
    const wz = WERKZEUG[art] || "korb", hb = O.hieb, hdt = hb ? t - hb.t0 : 0, hn = hb ? Math.min(HIEBE, Math.floor((hdt - .6 * ZYK) / ZYK) + 1) : 0;
    /* Boden */
    if (o.stil){ const b = o.stil.boden; R(0, 0, 256, 144, b[0]); for (let k = 0; k < 160; k++) R((k * 53) % 256, (k * 97) % 144, 2, 1, k % 2 ? b[1] : b[2]); ortHinten(g, art); }
    else { R(0, 0, 256, 144, art === "wald" ? "#3f7a30" : "#a89c88");
    for (let k = 0; k < 160; k++){ const x = (k * 53) % 256, y = (k * 97) % 144; R(x, y, art === "wald" ? 1 : 2, art === "wald" ? 2 : 1, art === "wald" ? (k % 2 ? "#4e9a3a" : "#2e6a2a") : (k % 2 ? "#8a7e6a" : "#c8bca8")); }
    if (art === "wald"){ for (let x = -8; x < 270; x += 18) g.drawImage(I().baumBild(x % 36 ? "tanne" : "laub", (x / 18 | 0) % 5), x, -12); R(0, 120, 256, 24, "#5a8a3a"); }
    else { R(0, 0, 256, 10, "#6a6a74"); for (let x = -10, k = 0; x < 266; x += 19, k++){ const w = 14 + k % 3 * 2, h = 10 + (k * 5) % 4; g.drawImage(I().felsBild(500 + k * 13, w, h, k % 3 ? "grau" : "dunkel"), x, -4 - (k % 2) * 3, w * 2, h * 2); }
      for (let x = 4, k = 0; x < 256; x += 37, k++) g.drawImage(I().felsBild(700 + k, 6, 4, "grau"), x, 112 + (k % 3) * 4); R(0, 122, 256, 22, "#c8bca8"); } }
    /* Bäume / Felsen, nach y sortiert */
    const liste = o.stueck.map((p, i) => ({ p, i })).sort((a, b) => a.p[1] - b.p[1]);
    for (const { p: [sx, sy], i } of liste){
      const meins = hb && hb.i === i, wackel = meins && O.beben && t < O.beben.bis ? Math.round(Math.sin(t / 18) * 1.5) : 0;
      const ok = steht(i) && !(O.trupp && O.trupp.x > sx) && !(meins && wz === "pickel" && hb.bruch);
      if (o.stil) dingZeichnen(g, art, sx, sy, i, ok, wackel);
      else if (art === "wald"){
        const fall = meins && hdt > ZYK * HIEBE ? Math.min(1, (hdt - ZYK * HIEBE) / NACH.axt) : 0;
        if (ok && fall){ R(sx - 4, sy - 3, 8, 4, "#5e3a22"); R(sx - 3, sy - 4, 6, 1, "#e8c890"); g.save(); g.translate(sx + 1, sy - 3); g.rotate(1.52 * eIn(fall)); g.drawImage(I().baumBild(i % 3 === 0 ? "tanne" : "laub", i % 5), -13, -26); g.restore(); }
        else if (ok){ g.drawImage(I().baumBild(i % 3 === 0 ? "tanne" : "laub", i % 5), sx - 12 + wackel, sy - 29); if (meins && hn > 0){ R(sx - 3 + wackel, sy - 7, 1 + hn, 3, "#3a2414"); R(sx - 3 + wackel, sy - 7, 1 + hn, 1, "#e8c890"); } }
        else { R(sx - 4, sy - 3, 8, 4, "#5e3a22"); R(sx - 3, sy - 4, 6, 1, "#c8955a"); const rest = Math.max(0, (I().S.ort[art][i] - jetzt()) / o.wieder); if (rest < .6){ R(sx, sy - 6 - Math.round((1 - rest) * 6), 1, 3 + Math.round((1 - rest) * 6), "#3f8a34"); R(sx - 1, sy - 6 - Math.round((1 - rest) * 6), 3, 2, "#56a843"); } }
      } else {
        if (ok){ const b = I().steinBild(i % 2); g.drawImage(b, sx - 14 + wackel, sy - 18, 28, 20); if (meins && hn > 0) risse(g, sx + wackel, sy, hn); }
        else { g.drawImage(I().felsBild(40 + i, 4, 3, "grau"), sx - 9, sy - 6, 8, 6); g.drawImage(I().felsBild(60 + i, 3, 2, "dunkel"), sx + 1, sy - 4, 6, 4); g.drawImage(I().felsBild(80 + i, 3, 2, "grau"), sx - 3, sy - 8, 6, 4); }
      }
    }
    /* liegender Baum nach dem Fällen, verblasst */
    if (O.liegt){ const L = O.liegt, d = t - L.t0;
      if (d < 450){ g.save(); g.translate(L.x + 1, L.y - 3 + (d < 120 ? -Math.round(Math.sin(d / 120 * Math.PI) * 2) : 0)); g.rotate(1.52); g.drawImage(L.b, -13, -26); g.restore(); }
      else if (!L.zerlegt){ L.zerlegt = true; for (let q = 0; q < 16; q++) O.teile.push({ x: L.x + 4 + Math.random() * 22, y: L.y - 4 - Math.random() * 6, vx: (Math.random() - .5) * .05, vy: -Math.random() * .06, t: 800, f: q % 2 ? "#4e9a3a" : "#3f7a30", gr: .00003 });
        for (let q = 0; q < 3; q++) O.stuecke.push({ art: "stamm", x: L.x + 6 + q * 8, y: L.y - 1, t0: t + q * 90, ziel: [O.ich.x + 2, O.ich.y - 2 - q * 3] }); O.liegt = null; } }
    /* Stämme / Steine: kurz liegen, dann zum Kind springen (ins Lager) */
    O.stuecke = O.stuecke.filter(st => t - st.t0 < 1500);
    for (const st of O.stuecke){ const d = t - st.t0; if (d < 0) continue; let x = st.x, y = st.y;
      if (d > 700){ const k = Math.min(1, (d - 700) / 500); x = st.x + (st.ziel[0] - st.x) * k; y = st.y + (st.ziel[1] - st.y) * k - Math.sin(k * Math.PI) * 10; }
      else if (d < 160) y -= Math.round(Math.sin(d / 160 * Math.PI) * 3);
      x = Math.round(x); y = Math.round(y); g.globalAlpha = d > 1100 ? Math.max(0, 1 - (d - 1100) / 400) : 1;
      if (st.art === "stamm"){ R(x - 4, y - 3, 9, 4, "#6a4228"); R(x - 4, y - 3, 9, 1, "#8a5a32"); R(x + 4, y - 3, 2, 4, "#e0c08a"); R(x + 5, y - 2, 1, 2, "#c8955a"); R(x - 4, y, 9, 1, "#4a2c18"); }
      else g.drawImage(st.b, x - st.b.width, y - st.b.height * 2, st.b.width * 2, st.b.height * 2);
      g.globalAlpha = 1; }
    /* Fels in zwei Hälften */
    O.halb = O.halb.filter(h => t - h.t0 < 1100);
    for (const h of O.halb){ const d = t - h.t0, k = eAus(Math.min(1, d / 350)); g.globalAlpha = d > 750 ? Math.max(0, 1 - (d - 750) / 350) : 1;
      g.save(); g.translate(Math.round(h.x + h.dx * k), Math.round(h.y + (k > .9 ? 0 : -Math.sin(k * Math.PI) * 3))); g.rotate(h.dx * .02 * k); g.drawImage(h.b, h.sx, 0, 14, 20, h.sx === 0 ? -14 : 0, -18, 14, 20); g.restore(); g.globalAlpha = 1; }
    /* Ich mit Werkzeug */
    const ich = I().leute().find(l => l.ich), aus = ich ? ich.aus : { h: "#5e3a22", s: "#f0c098", t: "#e88a30", p: "#34507e" };
    if (hb){
      const [sx, sy] = o.stueck[hb.i], c = hdt < ZYK * HIEBE ? (hdt % ZYK) / ZYK : 1, k = Math.floor(hdt / ZYK);
      if (k < HIEBE && c >= .6 && hb.n <= k){ hb.n = k + 1; treffer(art, sx, sy, hb.n); }
      if (wz === "pickel" && !hb.bruch && hdt >= ZYK * HIEBE){ hb.bruch = true; zerspringen(art, sx, sy, hb.i); }
      if (wz === "axt" && !hb.fiel && hdt >= ZYK * HIEBE + NACH.axt){ hb.fiel = true; O.beben = { bis: t + 300, s: 2 }; for (let q = 0; q < 18; q++) O.teile.push({ x: sx + 6 + Math.random() * 22, y: sy - 2, vx: (Math.random() - .5) * .06, vy: -Math.random() * .05, t: 900, f: q % 3 ? "#d8c8a0" : "#4e9a3a", gr: .00002 }); O.liegt = { b: I().baumBild(hb.i % 3 === 0 ? "tanne" : "laub", hb.i % 5), x: sx, y: sy, t0: t }; }
      const a = k < HIEBE ? winkel(c) : .4, lehn = k < HIEBE ? (c < .45 ? -1 : c < .7 ? 1 : 0) : 0;
      g.drawImage(I().kind(0, wz === "korb" ? aus : { ...aus, ha: 0 }, false), Math.round(O.ich.x - 7 + lehn), Math.round(O.ich.y - 17 + (k < HIEBE && c >= .55 && c < .75 && wz !== "korb" ? 1 : 0)));
      if (wz === "korb") werkzeugMalen(g, wz, Math.round(O.ich.x + 4), Math.round(O.ich.y - 8 - (c > .45 && c < .7 ? 2 : 0)), 0);
      else if (I().werkzeugArm) I().werkzeugArm(g, wz, O.ich.x + 3 + lehn, O.ich.y - 11 + (k < HIEBE && c >= .55 && c < .75 ? 1 : 0), a, aus); else werkzeugMalen(g, wz, O.ich.x + 4 + lehn, O.ich.y - 9, a);
      if (hdt >= dauer(wz)){ const i = hb.i; O.hieb = null; hiebFertig(i); }
    } else g.drawImage(I().kind(0, aus, false), Math.round(O.ich.x - 7), Math.round(O.ich.y - 17));
    /* Felsbrocken fliegen, prallen auf, bleiben kurz liegen */
    O.brocken = O.brocken.filter(b => (b.t -= dtv) > 0);
    for (const b of O.brocken){ b.x += b.vx * dtv; b.y += b.vy * dtv; b.vy += .0005 * dtv; b.r += b.vr * dtv;
      if (b.y > b.boden){ b.y = b.boden; b.vy *= -.35; b.vx *= .6; b.vr *= .5; if (Math.abs(b.vy) < .01) b.vy = 0; }
      g.save(); g.globalAlpha = Math.min(1, b.t / 400); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(b.r); g.drawImage(b.b, -b.b.width, -b.b.height, b.b.width * 2, b.b.height * 2); g.restore(); }
    /* Trupp (für Sterne) */
    if (O.trupp){ const tr = O.trupp; tr.x += .09 * dtv;
      for (let k = 0; k < 3; k++) g.drawImage(I().kind(Math.floor(t / 160) % 2, k ? { ...tr.helfer.aus, t: ["#d83a2e", "#3e5a8a"][k - 1] } : tr.helfer.aus, false), Math.round(tr.x - k * 18 - 7), 118 - 17 + k * 6);
      if (Math.random() < .5) O.teile.push({ x: tr.x + 6, y: 108, vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, t: 500, f: art === "wald" ? "#c8955a" : "#a4a4ae" });
      if (tr.x > 300){ const { S, speichern, oben, log } = I(); S.lager[o.ware] = (S.lager[o.ware] || 0) + tr.st.menge; S.ort[art] = o.stueck.map(() => 0); log(tr.helfer.n, `hat ${tr.st.menge} ${name(o.ware)} fürs Dorf geholt`); text(128, 60, "+" + tr.st.menge, "#f0c040"); speichern(); oben(); O.lagerZeigen(); O.trupp = null; } }
    /* Teilchen + Texte */
    O.teile = O.teile.filter(p => (p.t -= dtv) > 0); for (const p of O.teile){ p.x += p.vx * dtv; p.y += p.vy * dtv; p.vy += (p.gr != null ? p.gr : .0004) * dtv; R(Math.round(p.x), Math.round(p.y), 2, 2, p.f); }
    O.texte = O.texte.filter(x => (x.t -= dtv) > 0);
    for (const x of O.texte){ if (/^\+\d+$/.test(x.txt)) I().pixText(g, x.txt, Math.round(x.x - 6), Math.round(x.y - (1300 - x.t) / 50), x.f); else { g.font = "8px sans-serif"; g.fillStyle = "#000"; g.fillText(x.txt, x.x - 20 + 1, x.y + 1); g.fillStyle = x.f; g.fillText(x.txt, x.x - 20, x.y); } }
    g.restore();
    /* Nahansicht bei der Arbeit, sanft hinein und wieder hinaus */
    if (O.nah && t > O.nah.bis) O.nah = null;
    const zl = O.nah ? { x: O.nah.x, y: O.nah.y, z: 2.6 } : { x: 128, y: 72, z: 1 }, bl = O.blick, kk = .09;
    bl.z += (zl.z - bl.z) * kk; bl.x += (zl.x - bl.x) * kk; bl.y += (zl.y - bl.y) * kk;
    const hw = 128 / bl.z, hh = 72 / bl.z; bl.x = Math.max(hw, Math.min(256 - hw, bl.x)); bl.y = Math.max(hh, Math.min(144 - hh, bl.y));
    O.sicht.imageSmoothingEnabled = false; O.sicht.drawImage(O.buf, bl.x - hw, bl.y - hh, hw * 2, hh * 2, 0, 0, 256, 144);
  }

  window.KlassenHofMehr = { hoehle, buchMenu, bestelltafel, wochenziel, markt, sternenladen, museum, ORTE_NEU: ["bergwerk", "bienen", "obst", "pilze", "schilf", "lehm", "voegel"], _ausgeben: ausgeben, bewohner, bewohnerMenu, rathaus, ort, takt, kopf, fund, _guthaben: guthaben, _FUNDE: FUNDE, _DORF: DORF, _wetter: wetterJetzt };
})();
