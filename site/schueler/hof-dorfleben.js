/* Klassenhof Sonnweid: Dorfleben (Pipo 18.12.2026: «Welche Bauten könntest du mir sonst noch vorschlagen?» → «alles», dazu «mache bis Level 200»).
   1 Wassermühle: Rad dreht schneller, je mehr Korn die Klasse heute liefert
   2 Sternwarte: echte Sternbilder kennenlernen (Bild + Frage)
   3 Wetterstation: echtes Wetter in St. Gallen (Open-Meteo, gratis), einmal am Tag nutzen
   4 Dorfpost: Briefe aus Satzbausteinen (kein freier Text), Briefträger läuft durchs Dorf
   5 Seilbahn: Fahrt zur Alp mit Käserei und Aussicht
   6 Markttag am Samstag: doppelte Preise
   7 Werkstätten zum Zuschauen: Töpferei, Glasbläserei, Uhrmacher (neu)
   8 Museum: Vitrinen mit allen Funden von Reisen und Weltall
   9 Baumschule (neu): jedes Kind pflanzt einen eigenen Baum, der über Wochen wächst
   10 Tierarzt: traurige Tiere pflegen mit Sachfragen
   11 Weiher (neu): mit Kescher und Becherlupe forschen
   12 Klassenzimmer (neu): Wochenaufgabe von Herrn Wetter
   13 Bühne (neu): die Figuren tanzen, wenn die Klasse ein neues Level erreicht
   Dazu 28 neue Bauten für Level 65 bis 200. Gespeichert in S.dorf (geteilt). Eigene Zeichnungen, keine Emojis. */
"use strict";
(function(){
  const H = window.HofDaten; if (!H) return;
  const I = () => window.KlassenHof._innen();
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const K = "#2b1d14", T = 16;
  const heute = () => new Date().toISOString().slice(0, 10);
  const kw = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + "-" + (1 + Math.round(((d - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7)); };
  const D = () => { const S = I().S; S.dorf = S.dorf || {}; return S.dorf; };
  const lager = () => I().S.lager;
  const name = k => (H.SACHEN[k] || { name: k }).name;
  const R = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function geben(teile, txt){ const { S, speichern, oben, hinweis, log } = I(); for (const [k, v] of Object.entries(teile)){ if (k === "xp") S.xp += v; else S.lager[k] = (S.lager[k] || 0) + v; } speichern(); oben(); if (txt){ hinweis(txt); log(S.ich, "hat " + txt.replace(/^(Die|Den|Das|Der|Ein|Eine|Einen)\b/, c => c.toLowerCase())); } }
  const lohnText = o => Object.entries(o).map(([k, v]) => k === "xp" ? `${v} Dorfpunkte` : `${v} ${k === "taler" ? "Taler" : name(k)}`).join(", ");
  function knopf(t, sub, go, nein){ return { t, sub, go, nein }; }
  /* kleines bewegtes Bild in einem Menü */
  let anim = 0;
  function leinwandIn(sel, w, h, zeichne){ cancelAnimationFrame(anim); const ov = I().ov(), box = ov && ov.querySelector(sel); if (!box) return; const [c, g] = I().leinwand(w, h); c.className = "kh-dlbild"; box.appendChild(c); g.imageSmoothingEnabled = false;
    const t0 = performance.now(), lauf = t => { if (!c.isConnected) return; try { zeichne(g, t - t0); } catch (e){ console.error(e); } anim = requestAnimationFrame(lauf); }; anim = requestAnimationFrame(lauf); return c; }

  /* ================= neue Gebäude ================= */
  const G0 = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht });
  const NEU = [
    G0("klassenzimmer", "Klassenzimmer", 6, 2, 2, { holz: 24, stein: 12 }, { wand: "creme", dach: "rot", uhr: 1, schild: "buch" }, "Wochenaufgabe von Herrn Wetter"),
    G0("baumschule", "Baumschule", 8, 3, 2, { holz: 30, weizen: 10 }, { wand: "holz", dach: "gruen", schild: "korn" }, "Jedes Kind pflanzt einen eigenen Baum"),
    G0("buehne", "Dorfbühne", 9, 3, 2, { holz: 40, bretter: 10 }, { wand: "rot", dach: "dunkel", fahne: 1, schild: "note" }, "Hier tanzt das Dorf bei jedem neuen Level"),
    G0("weiher", "Weiher", 10, 2, 2, { stein: 20, holz: 10 }, { form: "brunnen" }, "Forschen mit Kescher und Becherlupe"),
    G0("uhrmacher", "Uhrmacherei", 19, 2, 2, { stein: 40, bretter: 20, eisen: 4 }, { wand: "weiss", dach: "blau", uhr: 1, schild: "werkzeug" }, "Zeigt, wie eine Uhr entsteht")
  ];
  /* Pipo 18.12.: «mache bis Level 200» → ab Level 65 alle 5 Level ein neuer grosser Bau */
  const GROSS = [["aussichtsturm", "Aussichtsturm", { form: "turm" }], ["riesenrad", "Riesenrad", { wand: "weiss", dach: "rot", fahne: 1 }], ["tropenhaus", "Tropenhaus", { form: "glas" }], ["konzerthalle", "Konzerthalle", { wand: "weiss", dach: "grau", saeulen: 1 }],
    ["sternenturm", "Sternenturm", { form: "sternwarte" }], ["universitaet", "Dorf-Universität", { wand: "creme", dach: "blau", saeulen: 1, uhr: 1 }], ["dorfstadion", "Stadion", { wand: "weiss", dach: "gruen", fahne: 1 }], ["botanik", "Botanischer Garten", { form: "glas" }],
    ["leuchtturm2", "Leuchtturm am See", { form: "turm" }], ["maerchenschloss", "Schloss Sonnweid", { form: "burg" }], ["freizeitpark", "Freizeitpark", { wand: "gelb", dach: "rot", fahne: 1 }], ["wolkenbahn", "Wolkenbahn", { wand: "weiss", dach: "blau", seil: 1 }],
    ["erfinderhaus", "Haus der Erfinder", { wand: "lila", dach: "dunkel", kamin: 1 }], ["kristallhalle", "Kristallhalle", { form: "glas" }], ["drachenturm", "Drachenturm", { form: "turm" }], ["polarstation", "Polarstation", { wand: "weiss", dach: "blau" }],
    ["vulkanlabor", "Vulkanlabor", { wand: "stein", dach: "rot", kamin: 1 }], ["regenbogenbruecke", "Regenbogenhaus", { wand: "rosa", dach: "gelb", fahne: 1 }], ["meeresmuseum", "Meeresmuseum", { wand: "blau", dach: "weiss", saeulen: 1 }], ["zauberwald", "Zauberwald-Haus", { wand: "holz", dach: "gruen" }],
    ["himmelsgarten", "Himmelsgarten", { form: "glas" }], ["sonnenuhrturm", "Grosse Sonnenuhr", { form: "brunnen" }], ["bibliothekturm", "Bücherturm", { form: "turm" }], ["mondhaus", "Mondhaus", { form: "sternwarte" }],
    ["goldenes_tor", "Goldenes Tor", { form: "burg" }], ["weltkugel", "Weltkugel-Haus", { form: "sternwarte" }], ["klassenpalast", "Klassenpalast", { form: "rathaus" }], ["sonnweid_turm", "Turm der Klasse", { form: "turm" }]];
  GROSS.forEach(([id, n, a], i) => { const lv = 65 + i * 5, f = 1 + i * .35; NEU.push(G0(id, n, lv, 3, 3, { stein: Math.round(160 * f), bretter: Math.round(90 * f), eisen: Math.round(10 * f) }, { ...a, schild: a.schild || "stern" }, `Ein grosser Bau ab Level ${lv}`)); });
  for (const g of NEU) if (!H.GEBAEUDE.some(x => x.id === g.id)) H.GEBAEUDE.push(g);
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);

  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 6, n: 1, cd: 0, ...o });
  const ZWECK_NEU = {
    klassenzimmer: { raum: "schule", wer: "Herr Wetter", hallo: "Jede Woche gibt es eine Wochenaufgabe. Wer sie schafft, bekommt Material für das Dorf.", a: [A("Wochenaufgabe", { fx: "dl:woche", was: "Die Aufgabe dieser Woche lösen" })] },
    baumschule: { raum: "imkerei", wer: "Försterin Frau Ahorn", hallo: "Hier wachsen die jungen Bäume. Pflanz deinen eigenen und schau, wie er wächst!", a: [A("Eigenen Baum pflanzen", { fx: "dl:baum", was: "Ein Baum mit deinem Namen" }), A("Setzlinge giessen", { n: 1, xp: 10, taler: 4, cd: 5 })] },
    buehne: { raum: "theater", wer: "Musikant Herr Fidel", hallo: "Bei jedem neuen Level tanzt das ganze Dorf auf der Bühne!", a: [A("Tanzen", { fx: "dl:tanzen", was: "Musik und Tanz" }), A("Konzert geben", { n: 2, taler: 18, xp: 10 })] },
    weiher: { raum: "fischer", wer: "Forscherin Frau Libelle", hallo: "Im Weiher leben Frösche, Molche und Libellen. Nimm Kescher und Becherlupe!", a: [A("Mit dem Kescher forschen", { fx: "dl:kescher", was: "20 Sekunden fangen und forschen" }), A("Forscherbuch", { fx: "dl:weiherbuch", was: "Was die Klasse gefunden hat" })] },
    uhrmacher: { raum: "werkstatt", wer: "Uhrmacher Herr Zahnrad", hallo: "Eine Uhr hat über hundert kleine Teile. Schau mir zu!", a: [A("Zuschauen", { fx: "dl:zuschauen:uhrmacher", was: "Schritt für Schritt" }), A("Uhr reparieren", { n: 2, taler: 22, xp: 10 })] }
  };
  GROSS.forEach(([id, n], i) => { const f = 1 + i * .2; ZWECK_NEU[id] = { raum: ["saal", "halle", "museum", "turm", "stern", "bibliothek", "labor"][i % 7], wer: "Hauswartin Frau Sonnweid", hallo: `Willkommen im ${n}! Hier kommen viele Gäste vorbei.`, a: [A("Gäste führen", { n: 2 + (i % 3), taler: Math.round(30 * f), xp: Math.round(20 * f) }), A("Fest im Haus", { n: 4, xp: Math.round(60 * f), taler: Math.round(20 * f), cd: 30 })] }; });
  /* Stationen in bestehenden Gebäuden */
  const DAZU = {
    wassermuehle: [A("Korn ans Mühlrad liefern", { fx: "dl:muehle", was: "Das Rad dreht schneller" })],
    muehle: [A("Mühlrad ansehen", { fx: "dl:muehle", was: "Wie schnell dreht die Wassermühle?" })],
    sternwarte: [A("Sternbilder kennenlernen", { fx: "dl:sterne", was: "Echte Sternbilder am Himmel" })],
    planetarium: [A("Sternbilder kennenlernen", { fx: "dl:sterne", was: "Echte Sternbilder am Himmel" })],
    wetterstation: [A("Echtes Wetter ablesen", { fx: "dl:wetter", was: "Wetter in St. Gallen, jetzt" })],
    post: [A("Brief schreiben", { fx: "dl:brief", was: "An ein anderes Kind" }), A("Briefkasten", { fx: "dl:kasten", was: "Briefe für dich" })],
    seilbahn: [A("Zur Alp fahren", { fx: "dl:alp", was: "Käserei und Aussicht" })],
    bergbahn: [A("Zur Alp fahren", { fx: "dl:alp", was: "Käserei und Aussicht" })],
    marktplatz: [A("Markttag", { fx: "dl:markt", was: "Samstags doppelte Preise" })],
    toepferei: [A("Zuschauen", { fx: "dl:zuschauen:toepferei", was: "Schritt für Schritt" })],
    glaserei: [A("Zuschauen", { fx: "dl:zuschauen:glaserei", was: "Schritt für Schritt" })],
    museum: [A("Vitrinen der Klasse", { fx: "dl:vitrinen", was: "Funde von Reisen und Weltall" })],
    tierarzt: [A("Traurige Tiere pflegen", { fx: "dl:pflegen", was: "Mit Sachfragen helfen" })]
  };
  function einbauen(){
    const J = window.KlassenHofInnen; if (!J || !J._ZWECK) return setTimeout(einbauen, 50);
    for (const [k, v] of Object.entries(ZWECK_NEU)) if (!J._ZWECK[k]) J._ZWECK[k] = v;
    for (const [k, liste] of Object.entries(DAZU)){ const z = J._ZWECK[k]; if (z && !z.a.some(a => a.fx === liste[0].fx)) z.a.push(...liste); }
  }
  einbauen();

  /* ================= 1 Wassermühle ================= */
  function muehleHeute(){ const d = D(); if (!d.muehle || d.muehle.tag !== heute()) d.muehle = { tag: heute(), n: 0 }; return d.muehle; }
  const faktor = () => 1 + Math.min(4, (muehleHeute().n || 0) / 3);
  let radT = 0, radL = 0;
  function radZeit(t){ const dt = radL ? Math.min(100, t - radL) : 0; radL = t; radT += dt * faktor(); return radT; }
  function muehle(){ const m = muehleHeute(), { menu, aufgabe } = I(), hat = (lager().weizen || 0) >= 3;
    menu("Mühlrad", `<p>Heute hat die Klasse <b>${m.n}-mal</b> Korn geliefert. Das Wasserrad dreht <b>${faktor().toFixed(1).replace(".0", "")}-mal</b> so schnell wie am Morgen.</p><p>Je mehr Korn kommt, desto schneller dreht es, bis zu 5-mal. Morgen fängt es wieder langsam an.</p>`,
      [knopf("Korn liefern", "3 Weizen → 2 Mehl, 1 Aufgabe", () => aufgabe(ok => { if (!ok) return; const L = lager(); if ((L.weizen || 0) < 3) return; L.weizen -= 3; muehleHeute().n++; geben({ mehl: 2, xp: 8 }, "Korn ans Mühlrad geliefert"); muehle(); }), !hat && "Zu wenig Weizen")]); }

  /* ================= 2 Sternwarte ================= */
  const STERNBILD = [
    { id: "wagen", n: "Grosser Wagen", s: [[.12, .3], [.27, .28], [.4, .36], [.52, .42], [.56, .64], [.78, .66], [.8, .44]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], f: "Er gehört zum Grossen Bären. Verlängert man die hintere Kante fünfmal, findet man den Polarstern." },
    { id: "kassiopeia", n: "Kassiopeia", s: [[.1, .4], [.3, .66], [.5, .44], [.7, .7], [.9, .36]], l: [[0, 1], [1, 2], [2, 3], [3, 4]], f: "Sie sieht aus wie ein grosses W. Man sieht sie das ganze Jahr." },
    { id: "orion", n: "Orion", s: [[.3, .14], [.7, .2], [.44, .5], [.5, .52], [.56, .54], [.32, .86], [.72, .84]], l: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], f: "Der Himmelsjäger ist im Winter am Abend gut zu sehen. Die drei Sterne in der Mitte heissen Gürtel." },
    { id: "schwan", n: "Schwan", s: [[.5, .1], [.5, .35], [.5, .6], [.5, .9], [.2, .4], [.8, .34]], l: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]], f: "Der Schwan fliegt im Sommer hoch über uns durch die Milchstrasse." },
    { id: "loewe", n: "Löwe", s: [[.2, .6], [.25, .4], [.35, .26], [.48, .3], [.5, .5], [.82, .48], [.78, .7]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 0], [4, 5], [5, 6], [6, 0]], f: "Der Kopf des Löwen sieht aus wie ein rückwärts geschriebenes Fragezeichen." },
    { id: "skorpion", n: "Skorpion", s: [[.15, .2], [.25, .3], [.35, .42], [.45, .55], [.5, .72], [.62, .82], [.76, .78], [.82, .64]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]], f: "Sein hellster Stern heisst Antares und leuchtet rot. Man sieht ihn im Sommer tief im Süden." },
    { id: "kleinwagen", n: "Kleiner Wagen", s: [[.15, .25], [.3, .3], [.42, .36], [.55, .44], [.6, .66], [.82, .68], [.8, .48]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], f: "Der vorderste Stern der Deichsel ist der Polarstern. Er zeigt fast genau nach Norden." },
    { id: "zwillinge", n: "Zwillinge", s: [[.3, .12], [.32, .4], [.34, .7], [.62, .16], [.64, .44], [.66, .74]], l: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3]], f: "Die beiden hellsten Sterne heissen Kastor und Pollux, wie zwei Brüder." },
    { id: "leier", n: "Leier", s: [[.5, .12], [.42, .42], [.6, .44], [.38, .78], [.58, .8]], l: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]], f: "Ihr hellster Stern Wega gehört zu den hellsten Sternen am Sommerhimmel." },
    { id: "pegasus", n: "Pegasus", s: [[.25, .3], [.7, .28], [.72, .72], [.27, .74], [.1, .55], [.88, .9]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [2, 5]], f: "Vier Sterne bilden ein grosses Quadrat. Es heisst Herbstviereck." }
  ];
  function sternBild(sb, mitLinien){ const [c, g] = I().leinwand(200, 120); for (let y = 0; y < 120; y++){ R(g, 0, y, 200, 1, `rgb(${10 + y / 8 | 0},${16 + y / 6 | 0},${42 + y / 3 | 0})`); }
    for (let k = 0; k < 70; k++) R(g, (k * 97) % 200, (k * 53) % 120, 1, 1, k % 5 ? "#6a74a0" : "#c8d0f0");
    const P = sb.s.map(([x, y]) => [20 + x * 160, 8 + y * 104]);
    if (mitLinien) for (const [a, b] of sb.l) I().linie(g, Math.round(P[a][0]), Math.round(P[a][1]), Math.round(P[b][0]), Math.round(P[b][1]), "#5a6aa8");
    for (const [x, y] of P){ R(g, x - 1, y, 3, 1, "#fff8d8"); R(g, x, y - 1, 1, 3, "#fff8d8"); R(g, x, y, 1, 1, "#ffffff"); }
    return c.toDataURL(); }
  function sterne(){ const d = D(); d.sterne = d.sterne || {}; const { menu, S } = I(), sb = STERNBILD[Math.floor(Math.random() * STERNBILD.length)], wahl = [sb, ...STERNBILD.filter(x => x !== sb).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
    const gelernt = Object.keys(d.sterne).length;
    menu("Sternbilder", `<p>Welches Sternbild ist das?</p><img class="kh-dlbild" src="${sternBild(sb, true)}" alt="Sternbild"><p class="kh-klein">Die Klasse kennt schon ${gelernt} von ${STERNBILD.length} Sternbildern.</p>`,
      wahl.map(w => knopf(w.n, "", () => { if (w === sb){ const neu = !d.sterne[sb.id]; d.sterne[sb.id] = d.sterne[sb.id] || S.ich; geben(neu ? { taler: 10, xp: 25 } : { xp: 8 }, `Sternbild ${sb.n} erkannt`);
        menu(sb.n, `<img class="kh-dlbild" src="${sternBild(sb, true)}" alt=""><p>${E(sb.f)}</p>${neu ? `<p><b>Neu für die Klasse!</b> +10 Taler</p>` : ""}`, [knopf("Noch ein Sternbild", "", sterne)]); }
        else menu("Nicht ganz", `<p>Das war der <b>${E(sb.n)}</b>.</p><img class="kh-dlbild" src="${sternBild(sb, true)}" alt=""><p>${E(sb.f)}</p>`, [knopf("Noch einmal", "", sterne)]); }))); }

  /* ================= 3 Wetterstation ================= */
  let wetterC = null;
  async function wetterHolen(){ if (wetterC && Date.now() - wetterC.t < 600000) return wetterC;
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=47.42&longitude=9.37&current=temperature_2m,precipitation,weather_code,wind_speed_10m&timezone=Europe%2FZurich"); const j = await r.json(); wetterC = { ...j.current, t: Date.now() }; return wetterC; }
  const wetterArt = c => c >= 71 && c <= 77 || c === 85 || c === 86 ? "schnee" : c >= 51 && c <= 67 || c >= 80 && c <= 82 || c >= 95 ? "regen" : c <= 1 ? "sonne" : c === 45 || c === 48 ? "nebel" : "wolken";
  const WETTER = { sonne: ["Sonnig", "Die Bienen fliegen fleissig: +4 Honig.", { honig: 4 }], regen: ["Regen", "Der Regen giesst die Felder: Alles wächst 30 Minuten schneller.", {}], schnee: ["Schnee", "Die Kinder räumen Schnee: +8 Taler.", { taler: 8 }], nebel: ["Nebel", "Im Nebel ist es still im Wald: +5 Holz.", { holz: 5 }], wolken: ["Bewölkt", "Der Wind trocknet das Heu: +5 Weizen.", { weizen: 5 }] };
  async function wetter(){ const { menu } = I(); menu("Wetterstation", `<p>Ich frage das Wetter in St. Gallen ab …</p>`, []);
    let w; try{ w = await wetterHolen(); }catch(e){ menu("Wetterstation", `<p>Die Wetterdaten sind gerade nicht erreichbar. Versuche es später noch einmal.</p>`, []); return; }
    const art = wetterArt(w.weather_code), [titel, txt, lohn] = WETTER[art], d = D(), schon = d.wetterTag === heute();
    menu("Wetterstation", `<div class="kh-dlwetter"><b>${titel}</b><span>${Math.round(w.temperature_2m)} °C</span><span>Wind ${Math.round(w.wind_speed_10m)} km/h</span><span>Niederschlag ${w.precipitation} mm</span></div><p>So ist das Wetter jetzt in St. Gallen. ${E(txt)}</p><p class="kh-klein">Daten: Open-Meteo</p>`,
      [knopf("Wetter nutzen", "Einmal am Tag für das ganze Dorf", () => { const d2 = D(); if (d2.wetterTag === heute()) return; d2.wetterTag = heute(); if (art === "regen" && KlassenHof._vor) KlassenHof._vor(30); geben({ ...lohn, xp: 10 }, `Wetter genutzt: ${titel}`); wetter(); }, schon && "Heute schon genutzt")]); }

  /* ================= 4 Dorfpost ================= */
  const BRIEF = { a: ["Hallo", "Hoi", "Liebe Grüsse", "Guten Tag"], b: ["Danke für deine Hilfe im Dorf!", "Hast du schon meinen Baum gesehen?", "Wollen wir zusammen Felder ernten?", "Dein Tier sieht sehr glücklich aus.", "Ich habe eine neue Reise gemacht.", "Komm doch auf den Marktplatz!", "Wir brauchen noch Holz für den nächsten Bau.", "Gut gemacht beim letzten Level!", "Ich habe ein neues Sternbild gelernt.", "Im Weiher habe ich einen Molch gefunden.", "Schöne Ferien!", "Bis bald im Dorf!"], c: ["Bis bald!", "Tschüss!", "Dein Dorfkind", "Viele Grüsse"] };
  function brief(){ const { menu, S } = I(), wer = Object.keys(S.rang || {}).filter(n => n && n !== S.ich).sort();
    if (!wer.length){ menu("Brief schreiben", `<p>Noch hat kein anderes Kind im Dorf gespielt. Sobald andere mitspielen, kannst du ihnen schreiben.</p>`, []); return; }
    const sel = (id, l) => `<select class="kh-dlsel" data-dl="${id}">${l.map((x, i) => `<option value="${i}">${E(x)}</option>`).join("")}</select>`;
    menu("Brief schreiben", `<p>An: ${sel("an", wer)}</p><p>${sel("a", BRIEF.a)}</p><p>${sel("b", BRIEF.b)}</p><p>${sel("c", BRIEF.c)}</p><p class="kh-klein">Briefe bestehen aus fertigen Sätzen.</p>`,
      [knopf("Abschicken", "Der Briefträger bringt ihn", () => { const ov = I().ov(), v = k => +ov.querySelector(`[data-dl="${k}"]`).value, d = D(); d.post = (d.post || []).concat({ von: S.ich, an: wer[v("an")], a: v("a"), b: v("b"), c: v("c"), t: Date.now() }).slice(-60); geben({ xp: 4 }, `Brief an ${wer[v("an")]} geschickt`); I().zu(); })]); }
  function kasten(){ const { menu, S } = I(), l = (D().post || []).filter(p => p.an === S.ich).slice(-10).reverse();
    menu("Briefkasten", l.length ? l.map(p => `<div class="kh-dlbrief"><b>Von ${E(p.von)}</b><p>${E(BRIEF.a[p.a] || "")}, ${E(S.ich)}!<br>${E(BRIEF.b[p.b] || "")}<br>${E(BRIEF.c[p.c] || "")}</p></div>`).join("") : `<p>Dein Briefkasten ist leer.</p>`, []); }

  /* ================= 5 Seilbahn zur Alp ================= */
  function alp(){ const { menu, aufgabe } = I(), hat = (lager().milch || 0) >= 3;
    menu("Fahrt zur Alp", `<div class="kh-dlbox"></div><p>Oben auf der Alp steht die Käserei. Von hier sieht man das ganze Dorf im Tal.</p>`,
      [knopf("Alpkäse machen", "3 Milch → 3 Käse, 1 Aufgabe", () => aufgabe(ok => { if (!ok) return; const L = lager(); if ((L.milch || 0) < 3) return; L.milch -= 3; geben({ kaese: 3, xp: 10 }, "Alpkäse gemacht"); alp(); }), !hat && "Zu wenig Milch"),
       knopf("Aussicht geniessen", "Einmal am Tag", () => { const d = D(); if (d.alpTag === heute()) return; d.alpTag = heute(); geben({ xp: 15, taler: 5 }, "Die Aussicht von der Alp genossen"); alp(); }, D().alpTag === heute() && "Heute schon")]);
    leinwandIn(".kh-dlbox", 240, 120, (g, t) => { const r = (x, y, w, h, f) => R(g, x, y, w, h, f);
      for (let y = 0; y < 120; y++) r(0, y, 240, 1, `rgb(${110 + y / 2 | 0},${170 + y / 4 | 0},${230 - y / 6 | 0})`);
      for (let x = 0; x < 240; x++){ const h = 30 + Math.abs(Math.sin(x / 31)) * 26 + Math.sin(x / 9) * 3; r(x, h, 1, 120, x % 2 ? "#8a94a6" : "#7a8496"); if (h < 44) r(x, h, 1, 6, "#f4f8fc"); }
      for (let x = 0; x < 240; x++){ const h = 62 + x * .18 + Math.sin(x / 17) * 4; r(x, h, 1, 120, "#5e9a46"); r(x, h, 1, 2, "#7ab858"); }
      /* Dorf im Tal */ for (let k = 0; k < 9; k++){ const x = 150 + k * 9, y = 104 + (k % 2) * 3; r(x, y, 6, 4, "#f0e4c8"); r(x - 1, y - 3, 8, 3, "#a83a2e"); }
      /* Seil und Kabine */ I().linie(g, 10, 32, 230, 96, "#3a3a44"); const p = (Math.sin(t / 2400) + 1) / 2, cx = 10 + p * 220, cy = 32 + p * 64; r(cx, cy, 1, 6, "#3a3a44"); r(cx - 6, cy + 6, 13, 9, "#d83a2e"); r(cx - 5, cy + 8, 4, 3, "#a8d8f8"); r(cx + 1, cy + 8, 4, 3, "#a8d8f8");
      /* Alphütte mit Käserei */ r(16, 40, 30, 16, "#8a5a32"); for (let k = 0; k < 10; k++) r(14 + k * 1.6, 40 - k, 34 - k * 3.2, 1, "#5a5a64"); r(28, 46, 6, 10, "#4a2e1a"); r(19, 44, 5, 4, "#a8d8f8"); r(38, 44, 5, 4, "#a8d8f8");
      for (let k = 0; k < 3; k++){ const q = ((t / 1500 + k / 3) % 1); g.globalAlpha = .5 * (1 - q); r(41 + q * 4, 30 - q * 14, 2 + q * 3, 2, "#e8e4dc"); } g.globalAlpha = 1;
      for (const [x, y] of [[62, 64], [78, 70]]){ r(x, y, 9, 5, "#3a2a22"); r(x + 1, y + 1, 4, 2, "#f8f4ec"); r(x + 8, y - 2, 3, 3, "#3a2a22"); r(x + 1, y + 5, 1, 3, "#3a2a22"); r(x + 7, y + 5, 1, 3, "#3a2a22"); } }); }

  /* ================= 6 Markttag ================= */
  const MARKT = { eier: 3, milch: 3, kaese: 8, brot: 6, honig: 6, mehl: 4, wolle: 5, kuerbis: 4, erdbeere: 3, weizen: 1 };
  function markt(){ const { menu } = I(), sa = new Date().getDay() === 6, L = lager(), d = D(); if (!d.markt || d.markt.tag !== heute()) d.markt = { tag: heute(), n: {} }; const meine = d.markt.n[I().S.ich] || 0;
    if (!sa){ menu("Markttag", `<p>Der grosse Markttag ist jeden <b>Samstag</b>. Dann zahlen die Händler doppelt so viel, und in der Altstadt stehen mehr Stände.</p><p>Bis Samstag kannst du Waren sammeln.</p>`, []); return; }
    const liste = Object.entries(MARKT).filter(([k]) => (L[k] || 0) > 0);
    menu("Markttag", `<p>Heute ist Markttag! Jede Ware bringt <b>doppelt so viel</b> wie sonst. Du kannst heute noch ${Math.max(0, 12 - meine)}-mal verkaufen.</p>`,
      liste.length ? liste.map(([k, p]) => knopf(`${name(k)} verkaufen`, `1 Stück → ${p * 2} Taler (im Lager: ${L[k]})`, () => { const d2 = D(); if ((d2.markt.n[I().S.ich] || 0) >= 12 || (L[k] || 0) < 1) return; L[k]--; d2.markt.n[I().S.ich] = (d2.markt.n[I().S.ich] || 0) + 1; geben({ taler: p * 2, xp: 2 }); markt(); }, meine >= 12 && "Für heute genug verkauft")) : [knopf("Nichts zu verkaufen", "", () => I().zu(), "Lager leer")]); }
  const markttag = () => new Date().getDay() === 6;

  /* ================= 7 Werkstätten zum Zuschauen ================= */
  const WERK = {
    toepferei: { n: "Töpferei", schritte: ["Den Lehm kneten, bis keine Luftblasen mehr drin sind.", "Den Klumpen auf die Drehscheibe werfen und mit nassen Händen formen.", "Den Topf eine Woche trocknen lassen.", "Im Ofen bei 1000 Grad brennen. Jetzt ist er hart wie Stein."], z: "topf" },
    glaserei: { n: "Glasbläserei", schritte: ["Sand, Soda und Kalk im Ofen schmelzen.", "Mit dem langen Rohr einen glühenden Tropfen aufnehmen.", "Hineinblasen: Eine Blase entsteht, wie bei einem Kaugummi.", "Langsam abkühlen lassen, sonst springt das Glas."], z: "glas" },
    uhrmacher: { n: "Uhrmacherei", schritte: ["Die winzigen Zahnräder mit der Pinzette einsetzen.", "Die Feder aufziehen. Sie gibt der Uhr die Kraft.", "Die Unruh einsetzen: Sie schwingt hin und her und macht das Tick-Tack.", "Zifferblatt und Zeiger aufsetzen. Die Uhr läuft!"], z: "uhr" }
  };
  function zuschauen(id, k = 0){ const w = WERK[id]; if (!w) return; const { menu, S } = I(), letzter = k >= w.schritte.length - 1;
    menu(`${w.n}: Schritt ${k + 1} von ${w.schritte.length}`, `<div class="kh-dlbox"></div><p>${E(w.schritte[k])}</p>`,
      [letzter ? knopf("Fertig zugeschaut", "Einmal am Tag eine Belohnung", () => { const d = D(); d.werk = d.werk || {}; const key = id + ":" + heute() + ":" + S.ich; if (!d.werk[key]){ d.werk = Object.fromEntries(Object.entries(d.werk).filter(([x]) => x.includes(heute()))); d.werk[key] = 1; geben({ taler: 6, xp: 12 }, `In der ${w.n} zugeschaut`); } I().zu(); }) : knopf("Weiter", "", () => zuschauen(id, k + 1))]);
    leinwandIn(".kh-dlbox", 200, 100, (g, t) => werkBild(g, w.z, k, t)); }
  function werkBild(g, z, k, t){ const r = (x, y, w, h, f) => R(g, x, y, w, h, f), { kreis, oval, linie } = I();
    r(0, 0, 200, 100, "#e8d8b8"); r(0, 70, 200, 30, "#a8743f"); r(0, 70, 200, 2, "#c8955a");
    if (z === "topf"){ if (k === 0){ const s = Math.sin(t / 200) * 3; oval(g, 100, 60 + s, 22 - s, 12 + s, "#b8784a"); oval(g, 96, 56 + s, 8, 4, "#d0905a"); r(70, 40 + s, 10, 14, "#f0c098"); r(120, 40 - s, 10, 14, "#f0c098"); }
      else if (k === 1){ oval(g, 100, 72, 34, 6, "#5a5a64"); const a = t / 80; for (let i = 0; i < 6; i++){ const x = 100 + Math.cos(a + i) * 28; r(x, 72, 2, 1, "#8a8a94"); } r(84, 44, 32, 26, "#b8784a"); r(80, 40, 40, 6, "#c88a5a"); r(84, 44, 4, 26, "#d0905a"); r(66, 40, 10, 12, "#f0c098"); r(124, 40, 10, 12, "#f0c098"); }
      else if (k === 2){ for (let i = 0; i < 3; i++){ r(40 + i * 50, 46, 24, 24, "#c8a080"); r(36 + i * 50, 42, 32, 5, "#d0b090"); } kreis(g, 170, 20, 10, "#f8d860"); }
      else { r(60, 20, 80, 50, "#6a4a3a"); r(70, 30, 60, 34, "#2a1a12"); const f = Math.floor(t / 120) % 3; r(76, 50 - f, 48, 14 + f, "#f07020"); r(84, 46, 32, 10, "#f8b030"); r(92, 40, 16, 22, "#a8583a"); } }
    else if (z === "glas"){ if (k === 0){ r(60, 20, 80, 50, "#6a6a74"); r(76, 32, 48, 30, "#2a1a12"); const f = Math.floor(t / 100) % 3; r(80, 46 - f, 40, 16 + f, "#f07020"); r(88, 42, 24, 12, "#f8d040"); }
      else { const lx = k === 1 ? 50 : 40; linie(g, lx, 50, lx + 70, 50, "#3a3a44"); linie(g, lx, 51, lx + 70, 51, "#5a5a64"); const s = k === 1 ? 6 : k === 2 ? 10 + Math.sin(t / 300) * 4 : 14; kreis(g, lx + 70 + s, 50, s, k === 3 ? "#a8d8f8" : "#f8a040"); kreis(g, lx + 70 + s - 2, 48, Math.max(1, s / 3), k === 3 ? "#e8f8ff" : "#fff0a0"); if (k === 3) r(150, 30, 1, 40, "#ffffff80"); } }
    else { kreis(g, 100, 46, 30, "#c8a040"); kreis(g, 100, 46, 27, k === 3 ? "#f8f4e8" : "#2a2a32");
      if (k < 3) for (const [x, y, rr, sp] of [[88, 40, 9, 1], [110, 50, 7, -1.3], [100, 30, 5, 2]]){ const a = t / 400 * sp; kreis(g, x, y, rr, "#d8b048"); for (let i = 0; i < 8; i++) r(x + Math.cos(a + i * .785) * rr, y + Math.sin(a + i * .785) * rr, 2, 2, "#a88030"); kreis(g, x, y, 2, "#5a4a20"); }
      if (k === 1) for (let i = 0; i < 14; i++){ const a = i / 2 + t / 600; r(100 + Math.cos(a) * (2 + i), 46 + Math.sin(a) * (2 + i), 1, 1, "#e8e8f0"); }
      if (k === 2){ const a = Math.sin(t / 200) * .8; linie(g, 112, 36, 112 + Math.round(Math.sin(a) * 10), 36 + Math.round(Math.cos(a) * 10), "#e8e8f0"); }
      if (k === 3){ const d = window.KlassenHofWelt && KlassenHofWelt.uhr ? { getHours: () => KlassenHofWelt.uhr().h, getMinutes: () => KlassenHofWelt.uhr().m } : new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 6.283, m = d.getMinutes() / 60 * 6.283; linie(g, 100, 46, 100 + Math.round(Math.sin(h) * 14), 46 - Math.round(Math.cos(h) * 14), K); linie(g, 100, 46, 100 + Math.round(Math.sin(m) * 22), 46 - Math.round(Math.cos(m) * 22), "#8a2a1e"); for (let i = 0; i < 12; i++) r(100 + Math.sin(i * .5236) * 23, 46 - Math.cos(i * .5236) * 23, 2, 2, K); }
      r(64, 72, 24, 6, "#5a5a64"); r(72, 64, 3, 8, "#9a9aa4"); } }

  /* ================= 8 Museum: Vitrinen ================= */
  function vitrinen(){ const { menu, S } = I(), liste = [];
    const RS = window.KlassenHofReise && KlassenHofReise.REISEN;
    if (RS) for (const [art, rr] of Object.entries(RS)) for (const z of rr.ziele){ const e = ((S.reisen || {})[art] || {})[z.id]; if (e) liste.push({ was: z.probe, wo: z.name, wer: e.wer }); }
    for (const [id, e] of Object.entries(S.weltall || {})) if (e && e.wer) liste.push({ was: "Gesteinsprobe", wo: id[0].toUpperCase() + id.slice(1), wer: e.wer });
    for (const [art, wer] of Object.entries(D().weiher || {})) liste.push({ was: (TIERE.find(x => x.id === art) || {}).n || art, wo: "Weiher", wer });
    menu("Vitrinen der Klasse", liste.length ? `<p>${liste.length} Funde liegen in den Vitrinen.</p><div class="kh-dlvitr">${liste.map(v => `<div><b>${E(v.was)}</b><span>${E(v.wo)}</span><small>gefunden von ${E(v.wer)}</small></div>`).join("")}</div>` : `<p>Die Vitrinen sind noch leer. Geht auf Reisen, fliegt ins Weltall oder forscht im Weiher!</p>`, [], true); }

  /* ================= 9 Baumschule ================= */
  const BAUM = [["apfel", "Apfelbaum", "laub"], ["linde", "Linde", "laub"], ["ahorn", "Ahorn", "laub"], ["tanne", "Tanne", "tanne"], ["kirsche", "Kirschbaum", "laub"], ["eiche", "Eiche", "laub"]];
  const stufeBaum = b => { const tg = (Date.now() - b.t) / 864e5; return tg < 2 ? 0 : tg < 7 ? 1 : tg < 21 ? 2 : 3; };
  const STUFEN = ["Setzling", "kleiner Baum", "junger Baum", "grosser Baum"];
  function baum(){ const { menu, aufgabe, S } = I(), d = D(); d.baeume = d.baeume || []; const mein = d.baeume.find(b => b.n === S.ich);
    const liste = d.baeume.slice().sort((a, b) => a.t - b.t).map(b => `<li><b>${E(b.n)}</b>: ${E((BAUM.find(x => x[0] === b.art) || [0, b.art])[1])}, ${STUFEN[stufeBaum(b)]}, ${Math.floor((Date.now() - b.t) / 864e5)} Tage alt</li>`).join("");
    if (mein){ menu("Baumschule", `<p>Dein ${E((BAUM.find(x => x[0] === mein.art) || [0, ""])[1])} ist ein <b>${STUFEN[stufeBaum(mein)]}</b>. Nach 2, 7 und 21 Tagen wird er grösser.</p><ul class="kh-dlliste">${liste}</ul>`, []); return; }
    menu("Eigenen Baum pflanzen", `<p>Welchen Baum möchtest du pflanzen? Er bekommt deinen Namen und wächst über Wochen.</p>${liste ? `<ul class="kh-dlliste">${liste}</ul>` : ""}`,
      BAUM.map(([id, n]) => knopf(n, "1 Aufgabe", () => aufgabe(ok => { if (!ok) return; const d2 = D(); d2.baeume = d2.baeume || []; if (d2.baeume.some(b => b.n === S.ich)) return; d2.baeume.push({ n: S.ich, art: id, t: Date.now() }); geben({ xp: 20 }, `Einen ${n} gepflanzt`); baum(); })))); }

  /* ================= 10 Tierarzt ================= */
  const FRAGEN = [["Wie viele Beine hat eine Spinne?", ["8", "6", "10"]], ["Was frisst eine Kuh?", ["Gras", "Fleisch", "Fisch"]], ["Wie heisst ein junges Pferd?", ["Fohlen", "Kalb", "Ferkel"]], ["Womit atmet ein Fisch?", ["mit Kiemen", "mit der Lunge", "mit der Haut"]],
    ["Wie heisst ein junges Schaf?", ["Lamm", "Zicklein", "Welpe"]], ["Welches Tier hält Winterschlaf?", ["Igel", "Huhn", "Kuh"]], ["Wie viele Mägen hat eine Kuh?", ["4", "1", "2"]], ["Was gibt eine Biene?", ["Honig", "Milch", "Wolle"]],
    ["Welches Tier ist ein Säugetier?", ["Fledermaus", "Frosch", "Forelle"]], ["Wie heisst das Junge der Ziege?", ["Zicklein", "Fohlen", "Küken"]], ["Was hilft einem müden Tier?", ["Ruhe und Wasser", "laute Musik", "Süssigkeiten"]], ["Warum haben Kaninchen lange Zähne?", ["sie wachsen immer nach", "zum Kämpfen", "zum Graben"]],
    ["Welches Tier legt Eier?", ["Huhn", "Pferd", "Schaf"]], ["Was frisst ein Igel gern?", ["Käfer und Würmer", "Gras", "Brot"]], ["Wie heisst ein junges Schwein?", ["Ferkel", "Kitz", "Lamm"]], ["Wo lebt ein Frosch im Frühling?", ["im Weiher", "im Wald auf Bäumen", "in der Wüste"]]];
  function pflegen(){ const { menu, S, tierGlueck, tierArt, jetzt } = I(), l = (S.tiere || []).slice().sort((a, b) => tierGlueck(a) - tierGlueck(b)), t = l[0];
    if (!t){ menu("Tierarztpraxis", `<p>Im Dorf wohnen noch keine Tiere.</p>`, []); return; }
    const art = (tierArt(t.art) || {}).name || t.art, [f, ant] = FRAGEN[Math.floor(Math.random() * FRAGEN.length)], wahl = ant.map((a, i) => [a, i]).sort(() => Math.random() - .5);
    menu("Tierarztpraxis", `<p><b>${E(t.name || art)}</b> (${E(art)}) ist nur zu ${tierGlueck(t)} % glücklich. Beantworte die Frage, dann pflegt Dr. Zoe das Tier.</p><p><b>${E(f)}</b></p>`,
      wahl.map(([a, i]) => knopf(a, "", () => { if (i === 0){ t.glueck = Math.min(100, tierGlueck(t) + 40); t.t = jetzt(); geben({ xp: 12 }, `${t.name || art} beim Tierarzt gepflegt`); menu("Gut gemacht!", `<p>${E(t.name || art)} ist jetzt zu ${tierGlueck(t)} % glücklich.</p>`, [knopf("Noch ein Tier pflegen", "", pflegen)]); }
        else menu("Nicht ganz", `<p>Richtig wäre: <b>${E(ant[0])}</b>.</p>`, [knopf("Noch einmal", "", pflegen)]); }))); }

  /* ================= 11 Weiher ================= */
  const TIERE = [{ id: "frosch", n: "Grasfrosch", f: "Grasfrösche legen im Frühling hunderte Eier in Klumpen, den Laich.", c: "#5a8a3a" }, { id: "kaulquappe", n: "Kaulquappe", f: "Aus Kaulquappen werden Frösche. Zuerst wachsen die Hinterbeine.", c: "#3a3a2a" },
    { id: "molch", n: "Bergmolch", f: "Der Bergmolch hat einen orangen Bauch. Er kann verlorene Beine nachwachsen lassen.", c: "#e07a30" }, { id: "libelle", n: "Libelle", f: "Libellen sind schnelle Flieger. Als Larve lebten sie bis zu drei Jahre im Wasser.", c: "#3ab0e0" },
    { id: "laeufer", n: "Wasserläufer", f: "Der Wasserläufer ist so leicht, dass er auf dem Wasser laufen kann.", c: "#6a5a4a" }, { id: "kaefer", n: "Gelbrandkäfer", f: "Der Gelbrandkäfer nimmt unter den Flügeln eine Luftblase mit, wenn er taucht.", c: "#3a4a2a" },
    { id: "schnecke", n: "Schlammschnecke", f: "Schlammschnecken kommen zum Atmen an die Wasseroberfläche.", c: "#8a6a4a" }];
  function kescher(){ const { menu, S } = I(); let gefangen = [], ende = 0;
    menu("Weiher: Kescher", `<div class="kh-dlbox kh-dltipp"></div><p>Tippe auf die Tiere, um sie mit dem Kescher zu fangen. Du hast 20 Sekunden.</p>`, []);
    const wesen = Array.from({ length: 7 }, (_, i) => ({ a: TIERE[i % TIERE.length], x: 20 + Math.random() * 200, y: 30 + Math.random() * 70, vx: (Math.random() - .5) * .04, vy: (Math.random() - .5) * .02, weg: false }));
    let tt = 0; const c = leinwandIn(".kh-dlbox", 240, 120, (g, t) => { tt = t; const r = (x, y, w, h, f) => R(g, x, y, w, h, f), { oval } = I(); if (!ende) ende = t + 20000;
      r(0, 0, 240, 120, "#5e9a46"); oval(g, 120, 64, 112, 52, "#3a6a8a"); oval(g, 120, 62, 104, 46, "#4a8ab0"); for (let k = 0; k < 20; k++){ r(10 + k * 11, 14 + (k % 3) * 2, 1, 10, "#4e8a3a"); r(12 + k * 11, 100 + (k % 2) * 4, 1, 12, "#6aa84a"); }
      for (let k = 0; k < 5; k++){ const x = (k * 53 + t / 40) % 240; g.globalAlpha = .4; r(x, 50 + k * 8, 6, 1, "#c8ecff"); g.globalAlpha = 1; }
      for (const w of wesen){ if (w.weg) continue; w.x += w.vx * 16; w.y += w.vy * 16; if (w.x < 20 || w.x > 220) w.vx *= -1; if (w.y < 24 || w.y > 104) w.vy *= -1;
        const id = w.a.id, f = w.a.c, x = Math.round(w.x), y = Math.round(w.y);
        if (id === "libelle"){ const k = Math.floor(t / 60) % 2; r(x - 4, y, 9, 1, f); r(x - 2, y - 2 - k, 2, 2, "#e8f8ff"); r(x + 1, y - 2 - k, 2, 2, "#e8f8ff"); r(x + 4, y, 2, 1, "#1a3a5a"); }
        else if (id === "frosch"){ oval(g, x, y, 5, 3, f); r(x - 3, y - 3, 2, 2, f); r(x + 2, y - 3, 2, 2, f); r(x - 3, y - 3, 1, 1, K); r(x + 3, y - 3, 1, 1, K); r(x - 6, y + 2, 3, 1, f); r(x + 4, y + 2, 3, 1, f); }
        else if (id === "laeufer"){ r(x - 2, y, 5, 1, f); r(x - 5, y - 1, 3, 1, f); r(x + 3, y - 1, 3, 1, f); r(x - 4, y + 1, 2, 1, f); r(x + 3, y + 1, 2, 1, f); }
        else { oval(g, x, y, id === "kaulquappe" ? 2 : 4, 2, f); r(x - (id === "kaulquappe" ? 5 : 6), y + Math.round(Math.sin(t / 120 + x)), 3, 1, f); if (id === "molch") r(x - 3, y + 1, 6, 1, "#f0a040"); if (id === "kaefer") r(x - 4, y - 2, 8, 1, "#e0c040"); } }
      const rest = Math.max(0, Math.ceil((ende - t) / 1000)); r(4, 4, 30, 9, "#00000060"); I().pixText(g, String(rest), 8, 6, "#fff8c0");
      if (t > ende) fertig(); });
    if (c) c.onclick = e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 240, y = (e.clientY - b.top) / b.height * 120; const w = wesen.find(w => !w.weg && Math.hypot(w.x - x, w.y - y) < 10); if (w){ w.weg = true; gefangen.push(w.a); if (wesen.every(w => w.weg)) ende = tt; } };
    function fertig(){ cancelAnimationFrame(anim); const d = D(); d.weiher = d.weiher || {}; const neu = []; for (const a of gefangen) if (!d.weiher[a.id]){ d.weiher[a.id] = S.ich; neu.push(a); }
      const arten = [...new Set(gefangen)]; if (arten.length) geben({ xp: 6 + arten.length * 4, taler: neu.length * 5 }, `Im Weiher ${gefangen.length} Tiere beobachtet`);
      menu("Becherlupe", arten.length ? arten.map(a => `<div class="kh-dlbrief"><b>${E(a.n)}${neu.includes(a) ? " (neu für die Klasse)" : ""}</b><p>${E(a.f)}</p></div>`).join("") + `<p class="kh-klein">Alle Tiere wurden wieder freigelassen.</p>` : `<p>Diesmal ist dir nichts ins Netz gegangen. Versuch es noch einmal!</p>`, [knopf("Noch einmal", "", kescher)]); } }
  function weiherbuch(){ const { menu } = I(), d = D().weiher || {}; menu("Forscherbuch Weiher", `<p>Die Klasse hat ${Object.keys(d).length} von ${TIERE.length} Weihertieren gefunden.</p>${TIERE.map(a => `<div class="kh-dlbrief"><b>${d[a.id] ? E(a.n) : "???"}</b><p>${d[a.id] ? `${E(a.f)} <small>Zuerst gefunden von ${E(d[a.id])}</small>` : "Noch nicht gefunden."}</p></div>`).join("")}`, [], true); }

  /* ================= 12 Klassenzimmer: Wochenaufgabe ================= */
  const LOHN = [["Holz", { holz: 30 }], ["Steine", { stein: 30 }], ["Taler", { taler: 40 }], ["Bretter", { bretter: 15 }], ["Weizen", { weizen: 30 }]];
  function woche(){ const { menu, S } = I(), d = D(); if (!d.woche || d.woche.kw !== kw()) d.woche = { kw: kw(), n: (d.woche && d.woche.n) || 5, lohn: (d.woche && d.woche.lohn) || { holz: 30 }, fertig: {} };
    const w = d.woche, ich = !!w.fertig[S.ich];
    menu("Wochenaufgabe", `<p>Diese Woche: <b>${w.n} Aufgaben hintereinander richtig</b> lösen.</p><p>Belohnung für das Dorf: <b>${lohnText(w.lohn)}</b>. Jedes Kind kann sie einmal pro Woche holen.</p><p class="kh-klein">Geschafft haben es schon: ${Object.keys(w.fertig).length ? Object.keys(w.fertig).map(E).join(", ") : "noch niemand"}.</p>`,
      [knopf("Wochenaufgabe lösen", `${w.n} Aufgaben`, () => lauf(1), ich && "Diese Woche geschafft"), knopf("Für Herrn Wetter", "Wochenaufgabe einstellen", lehrer)]);
    function lauf(k){ I().aufgabe(ok => { if (!ok) return woche(); if (k < w.n) return lauf(k + 1); const w2 = D().woche; if (w2.fertig[S.ich]) return; w2.fertig[S.ich] = 1; geben({ ...w2.lohn, xp: 30 }, "Die Wochenaufgabe geschafft"); woche(); }, { i: k, n: w.n, neu: () => lauf(1) }); } }
  function lehrer(){ const { menu, lehrerOk } = I();
    menu("Für Herrn Wetter", `<div class="kh-nein"><input type="password" class="kh-dlpw" placeholder="Passwort" aria-label="Passwort von Herrn Wetter" autocomplete="off"></div><p class="kh-warn" hidden></p>`,
      [knopf("Öffnen", "", async () => { const ov = I().ov(); if (!(await lehrerOk(ov.querySelector(".kh-dlpw").value))){ const w = ov.querySelector(".kh-warn"); w.hidden = false; w.textContent = "Falsches Passwort."; return; } einstellen(); })]); }
  function einstellen(){ const { menu } = I(), sel = (id, l) => `<select class="kh-dlsel" data-dl="${id}">${l.map(([t], i) => `<option value="${i}">${E(t)}</option>`).join("")}</select>`, ANZ = [[5], [10], [15], [20], [30]];
    menu("Wochenaufgabe einstellen", `<p>Anzahl Aufgaben: ${sel("n", ANZ.map(([n]) => [n + " Aufgaben"]))}</p><p>Belohnung: ${sel("l", LOHN)}</p>`,
      [knopf("Speichern", "Gilt ab sofort für diese Woche", () => { const ov = I().ov(), n = ANZ[+ov.querySelector('[data-dl="n"]').value][0], l = LOHN[+ov.querySelector('[data-dl="l"]').value][1], d = D(); d.woche = { kw: kw(), n, lohn: { ...l, ...(n >= 15 ? Object.fromEntries(Object.entries(l).map(([k, v]) => [k, Math.round(v * n / 10)])) : {}) }, fertig: (d.woche && d.woche.kw === kw() && d.woche.fertig) || {} }; I().speichern(); I().hinweis("Wochenaufgabe gespeichert"); woche(); })]); }

  /* ================= 13 Bühne ================= */
  function feierPruefen(){ const d = D(), l = I().lv(); if (!d.lvBuehne){ d.lvBuehne = l; return; } if (l > d.lvBuehne){ d.lvBuehne = l; d.feier = Date.now(); } }
  const feiertGerade = () => Date.now() - (D().feier || 0) < 864e5 || markttag();
  function tanzen(){ const { menu } = I(); menu("Dorfbühne", `<div class="kh-dlbox"></div><p>${feiertGerade() ? "Das Dorf feiert! Alle tanzen auf der Bühne." : "Bei jedem neuen Level tanzt das ganze Dorf hier einen Tag lang."}</p>`, [knopf("Mittanzen", "Einmal am Tag", () => { const d = D(), k = "tanz:" + I().S.ich; d.tanz = d.tanz || {}; if (d.tanz[k] === heute()) return; d.tanz = { [k]: heute(), ...Object.fromEntries(Object.entries(d.tanz).filter(([, v]) => v === heute())) }; geben({ xp: 10, taler: 3 }, "Auf der Dorfbühne getanzt"); tanzen(); }, (D().tanz || {})["tanz:" + I().S.ich] === heute() && "Heute schon getanzt")]);
    leinwandIn(".kh-dlbox", 220, 110, (g, t) => { const r = (x, y, w, h, f) => R(g, x, y, w, h, f); r(0, 0, 220, 110, "#2a1a2a"); for (let k = 0; k < 6; k++){ g.globalAlpha = .15; g.fillStyle = ["#f8d860", "#e86a8a", "#8ac8f8"][k % 3]; g.beginPath(); g.moveTo(30 + k * 32, 0); g.lineTo(20 + k * 32 + Math.sin(t / 600 + k) * 20, 90); g.lineTo(44 + k * 32 + Math.sin(t / 600 + k) * 20, 90); g.fill(); } g.globalAlpha = 1;
      r(0, 80, 220, 30, "#8a5a32"); r(0, 80, 220, 2, "#c8955a"); r(0, 0, 18, 110, "#8a1e2a"); r(202, 0, 18, 110, "#8a1e2a");
      const L = I().leute().slice(0, 6); for (let k = 0; k < 5; k++){ const aus = (L[k] && L[k].aus) || { h: "#5e3a22", s: "#f0c098", t: ["#d83a2e", "#3e6ab0", "#f0c040", "#4a9a3a", "#c870e8"][k], p: "#34507e" }, h = Math.abs(Math.sin(t / 220 + k)) * 6; g.drawImage(I().kind(Math.floor(t / 200 + k) % 2, aus, false), 36 + k * 32, 54 - h); }
      for (let k = 0; k < 4; k++){ const p = ((t / 1600 + k / 4) % 1), x = 40 + k * 44 + Math.sin(t / 400 + k) * 6, y = 50 - p * 46; g.globalAlpha = 1 - p; r(x, y, 2, 5, "#f8e070"); r(x + 2, y, 3, 1, "#f8e070"); r(x - 2, y + 4, 3, 2, "#f8e070"); } g.globalAlpha = 1; }); }

  /* ================= Karte: Bewegung bei den Gebäuden ================= */
  function plaetzeVon(id){ const { S, PLAETZE } = I(); return PLAETZE.filter(p => { const b = S.bau[p.id]; return b && b.id === id && b.fertig; }); }
  let briefX = 0;
  function objekte(O, g, t){ const { S, oval, kreis, baumBild } = I(); if (!S) return; feierPruefen();
    /* Weiher: Wasser über dem Bauplatz, Seerosen, Frösche, Libellen */
    for (const p of plaetzeVon("weiher")){ const x0 = p.x * T, y0 = p.y * T, w = p.w * T, h = p.h * T, cx = x0 + w / 2, cy = y0 + h / 2 + 2;
      O.push({ y: y0 + h - 1, d: () => { R(g, x0, y0 - 14, w, h + 14, "#5aa843"); oval(g, cx, cy, w / 2 - 1, h / 2 - 3, "#3a6a8a"); oval(g, cx, cy - 1, w / 2 - 3, h / 2 - 5, "#4a8ab0"); oval(g, cx - 6, cy - 4, 6, 2, "#6aa8d0");
        for (const [dx, dy] of [[-8, 4], [7, -3], [2, 6]]){ oval(g, cx + dx, cy + dy, 3, 2, "#3f8a34"); R(g, cx + dx, cy + dy - 1, 1, 1, "#f8c8d4"); }
        for (let k = 0; k < 6; k++){ const sx = x0 + 2 + k * (w - 4) / 5; R(g, sx, y0 + h - 10 - (k % 2) * 3, 1, 8, "#4e8a3a"); R(g, sx, y0 + h - 12 - (k % 2) * 3, 1, 3, "#6a4228"); }
        const hp = Math.max(0, Math.sin(t / 700)) * 5, fx = cx + 10 + Math.round(Math.cos(t / 2100) * 6); oval(g, fx, cy + 6 - hp, 3, 2, "#5a8a3a"); R(g, fx - 2, cy + 4 - hp, 1, 1, K); R(g, fx + 1, cy + 4 - hp, 1, 1, K);
        const lx = cx + Math.sin(t / 900) * 14, ly = y0 + 4 + Math.cos(t / 600) * 4, k = Math.floor(t / 70) % 2; R(g, lx - 3, ly, 7, 1, "#3ab0e0"); R(g, lx - 1, ly - 2 - k, 2, 2, "#e8f8ff"); R(g, lx + 1, ly - 2 - k, 2, 2, "#e8f8ff"); } }); }
    /* Baumschule: die Bäume der Kinder rund um den Platz */
    const B = D().baeume || [];
    for (const p of plaetzeVon("baumschule")) B.slice(0, 16).forEach((b, i) => { const st = stufeBaum(b), rand = [[0, 1], [1, 0], [0, -1], [-1, 0]][i % 4], s = Math.floor(i / 4), x = rand[0] ? (rand[0] > 0 ? (p.x + p.w) * T + 2 : p.x * T - 10) : p.x * T + 6 + s * (p.w * T - 12) / 3, y = rand[1] ? (rand[1] > 0 ? (p.y + p.h) * T + 12 : p.y * T - 2) : p.y * T + 10 + s * (p.h * T) / 3;
      O.push({ y: y + 1, d: () => { if (st === 3){ g.drawImage(baumBild((BAUM.find(z => z[0] === b.art) || [0, 0, "laub"])[2], i % 5), x - 12, y - 28); return; } const sc = [.3, .5, .75][st], f = b.art === "tanne" ? "#2e6a3a" : b.art === "kirsche" ? "#e8a0b8" : "#4e9a3a"; R(g, x, y - 6 * sc - 2, 1, 6 * sc + 2, "#6a4228"); oval(g, x, y - 8 * sc - 3, 6 * sc + 1, 5 * sc + 1, f); R(g, x - 2, y, 5, 1, "#3e2618"); } }); });
    /* Bühne: tanzende Figuren bei einem Fest */
    if (feiertGerade()) for (const p of plaetzeVon("buehne")){ const x0 = p.x * T + 6, y0 = (p.y + p.h) * T + 2; for (let k = 0; k < 3; k++) O.push({ y: y0 + 2, d: () => { const h = Math.abs(Math.sin(t / 220 + k)) * 4; g.drawImage(I().kind(Math.floor(t / 200 + k) % 2, { h: "#5e3a22", s: "#f0c098", t: ["#d83a2e", "#3e6ab0", "#f0c040"][k], p: "#34507e" }, false), x0 + k * 12, y0 - 18 - h); const q = ((t / 1500 + k / 3) % 1); g.globalAlpha = 1 - q; R(g, x0 + k * 12 + 6, y0 - 24 - q * 16, 2, 4, "#f8e070"); g.globalAlpha = 1; } }); }
    /* Briefträger: läuft auf der Hauptstrasse hin und her, wenn es eine Post gibt */
    if (plaetzeVon("post").length){ briefX = (t / 40) % 1200; const x = briefX < 600 ? briefX : 1200 - briefX, links = briefX >= 600, by = 12 * T + 12; O.push({ y: by, d: () => { g.save(); if (links){ g.translate((x + 8) * 2, 0); g.scale(-1, 1); } g.drawImage(I().kind(Math.floor(t / 160) % 2, { h: "#3a2a22", s: "#f0c098", t: "#f0c040", p: "#2a4a8a", hut: 2, hf: "#2a4a8a" }, false), x, by - 16); R(g, x + 9, by - 9, 5, 5, "#8a5a32"); R(g, x + 10, by - 8, 3, 1, "#f8f4ec"); g.restore(); } }); }
  }

  function tun(fx){ const [k, a] = fx.split(":"); ({ muehle, sterne, wetter, brief, kasten, alp, markt, vitrinen, baum, pflegen, kescher, weiherbuch, woche, tanzen, zuschauen: () => zuschauen(a) })[k]?.(); }
  window.KlassenHofDorf = { tun, objekte, radZeit, markttag, STERNBILD, TIERE, _wetterArt: wetterArt, _wetterHolen: wetterHolen };
})();
