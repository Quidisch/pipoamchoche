/* Klassenhof Sonnweid: Strand, Meer, Steg für die Schiffe und Strandgebäude.
   Pipo 18.12.2026: «Ich will noch mehr Gebäude und wo ist der Strand und Steg für die Schiffe».
   Karte in hof.js: Strand y 60–63, Meer ab y 64, Schiffssteg x 30–31, Fischersteg x −11.
   Eigene Pixelzeichnungen, keine Emojis, keine religiösen Symbole. */
(function(){
  "use strict";
  const T = 16, MEER_Y = 64, K = "#2b1d14";
  const I = () => window.KlassenHof._innen();
  const H = window.HofDaten;

  /* ---------- Strandgebäude ---------- */
  const G0 = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht, strand: 1 });
  H.GEBAEUDE.push(
    G0("strandkiosk", "Strandkiosk", 6, 3, 2, { holz: 20, bretter: 6 }, { wand: "gelb", dach: "rot", schild: "krug" }, "Glace und Saft für die Badegäste"),
    G0("bootshaus", "Bootshaus", 10, 3, 2, { holz: 40, bretter: 16 }, { wand: "holz", dach: "braun", tor: 1, schild: "werkzeug" }, "Boote bauen und flicken"),
    G0("raeucherei", "Fischräucherei", 14, 2, 2, { stein: 30, holz: 20 }, { wand: "stein", dach: "dunkel", kamin: 1, schild: "fisch" }, "Aus Fisch werden feine Räucherfische"),
    G0("strandbad", "Strandbad", 16, 3, 2, { bretter: 30, stein: 20 }, { wand: "blau", dach: "weiss", schild: "herz" }, "Baden, Liegestühle und Sonnenschirme"),
    G0("segelschule", "Segelschule", 20, 3, 2, { bretter: 40, holz: 30, wolle: 10 }, { wand: "weiss", dach: "blau", schild: "stern" }, "Hier lernen die Kinder segeln"),
    G0("rettungsstation", "Rettungsstation", 24, 2, 2, { stein: 40, bretter: 20 }, { wand: "rot", dach: "weiss", schild: "herz" }, "Passt auf alle am Wasser auf"),
    G0("muschelladen", "Muschelladen", 28, 2, 2, { holz: 30, bretter: 20, stein: 10 }, { wand: "rosa", dach: "weiss", schild: "herz" }, "Ketten und Bilder aus Muscheln"),
    G0("leuchtturm", "Leuchtturm", 32, 2, 2, { stein: 80, bretter: 20 }, { form: "turm", wand: "weiss", dach: "rot" }, "Zeigt den Schiffen nachts den Weg")
  );
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);
  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 6, n: 1, cd: 0, ...o });
  const ZWECK = {
    strandkiosk: { raum: "laden", wer: "Kioskfrau Lina", hallo: "Bei Sonne wollen alle eine Glace. Was verkaufen wir heute?", a: [A("Glace verkaufen", { ein: { glace: 2 }, taler: 18 }), A("Saft verkaufen", { ein: { saft: 2 }, taler: 16 }), A("Erdbeeren im Becher verkaufen", { ein: { erdbeere: 4 }, taler: 14 }), A("Den Kiosk aufräumen", { xp: 10, cd: 6 })] },
    bootshaus: { raum: "werkstatt", wer: "Bootsbauer Aldo", hallo: "Hier riecht es nach Holz und Teer. Jedes Boot braucht viele Bretter.", a: [A("Ruderboot flicken", { ein: { bretter: 3 }, taler: 12, xp: 14, n: 2 }), A("Fischernetz knüpfen", { ein: { wolle: 2 }, aus: { fisch: 3 }, cd: 6 }), A("Ruder schnitzen", { ein: { holz: 4 }, taler: 10 })] },
    raeucherei: { raum: "gaststube", wer: "Räuchermeister Fredi", hallo: "Langsam über Buchenholz geräuchert: so schmeckt Fisch am besten.", a: [A("Fisch räuchern", { ein: { fisch: 3, holz: 2 }, taler: 26 }), A("Fischbrötli machen", { ein: { fisch: 1, brot: 1 }, taler: 15 }), A("Holz für den Ofen spalten", { ein: { holz: 3 }, xp: 12 })] },
    strandbad: { raum: "bad", wer: "Bademeisterin Ursi", hallo: "Zuerst duschen, dann ab ins Wasser! Und Sonnencreme nicht vergessen.", a: [A("Liegestühle aufstellen", { xp: 12, cd: 8 }), A("Eintritt verkaufen", { taler: 12, cd: 6 }), A("Schwimmkurs geben", { taler: 24, xp: 16, n: 2, cd: 10 })] },
    segelschule: { raum: "schule", wer: "Segellehrer Nils", hallo: "Achtung, der Baum schwenkt! Wer segeln will, muss zuerst Knoten können.", a: [A("Knoten üben", { xp: 20, n: 2 }), A("Segelkurs geben", { taler: 30, n: 3, cd: 10 }), A("Segel nähen", { ein: { wolle: 3 }, taler: 18 })] },
    rettungsstation: { raum: "praxis", wer: "Rettungsschwimmer Beni", hallo: "Wir schauen, dass am Strand und im Wasser allen nichts passiert.", a: [A("Strand absuchen", { aus: { holz: 2, stein: 1 }, cd: 8, fund: 1 }), A("Rettung üben", { xp: 18, n: 2 }), A("Erste Hilfe zeigen", { taler: 14, cd: 6 })] },
    muschelladen: { raum: "laden", wer: "Sammlerin Frau Perle", hallo: "Jede Muschel ist anders. Schau dir diese hier an: sie glänzt wie Perlmutt!", a: [A("Muscheln am Strand sammeln", { taler: 10, cd: 5 }), A("Muschelkette basteln", { ein: { wolle: 1 }, taler: 20 }), A("Muschelbild legen", { xp: 16, n: 2 })] },
    leuchtturm: { raum: "turm", wer: "Leuchtturmwärter Hannes", hallo: "Von hier oben sehe ich jedes Schiff. Nachts leuchtet meine Lampe weit über das Meer.", a: [A("Die grosse Lampe putzen", { xp: 15, cd: 6 }), A("Schiffe zählen", { taler: 12, cd: 5 }), A("Wetter beobachten", { xp: 12, n: 2 })] },
  };
  function einbauen(){
    const J = window.KlassenHofInnen; if (!J || !J._ZWECK) return setTimeout(einbauen, 50);
    Object.assign(J._ZWECK, ZWECK);
  }
  einbauen();

  /* ---------- Zeichnen ---------- */
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const hafenDa = () => { const S = I().S; return Object.values(S.bau || {}).some(b => b.id === "hafen" && b.fertig); };
  /* Schiff am Schiffssteg: Felder x 32–35, y 65–67 */
  const schiffHier = (x, y) => x >= 32 && x <= 35 && y >= 65 && y <= 67;
  function segelschiff(g, x, y, t){
    const w = Math.sin(t / 700) * 1.2;
    y += w;
    /* Rumpf */
    R(g, x - 2, y + 22, 64, 3, "rgba(20,60,110,.35)");
    R(g, x, y + 12, 60, 10, K); R(g, x + 2, y + 13, 56, 8, "#8a5a32"); R(g, x + 2, y + 13, 56, 2, "#a8743f"); R(g, x + 4, y + 17, 52, 1, "#f8f0e0");
    R(g, x + 56, y + 9, 8, 4, K); R(g, x + 57, y + 10, 6, 2, "#8a5a32"); R(g, x - 3, y + 10, 6, 4, K);
    for (let k = 0; k < 5; k++) R(g, x + 10 + k * 9, y + 15, 3, 2, "#3e2618");
    /* Masten und Segel */
    R(g, x + 20, y - 28, 2, 40, "#5e3a22"); R(g, x + 40, y - 22, 2, 34, "#5e3a22");
    const bl = Math.sin(t / 900) * 1.5;
    R(g, x + 9, y - 24, 24 + bl, 18, K); R(g, x + 10, y - 23, 22 + bl, 16, "#f8f4e8"); R(g, x + 10, y - 16, 22 + bl, 2, "#d84838");
    R(g, x + 31, y - 18, 20 + bl, 16, K); R(g, x + 32, y - 17, 18 + bl, 14, "#f8f4e8"); R(g, x + 32, y - 11, 18 + bl, 2, "#d84838");
    R(g, x + 21, y - 33, 8, 5, "#3a84c8"); R(g, x + 21, y - 31, 8, 1, "#f8f8f0");
    /* Name */
    R(g, x + 44, y + 13, 10, 3, "#f8f0e0");
  }
  function ruderboot(g, x, y, t){
    const w = Math.sin(t / 650) * 1;
    R(g, x - 1, y + 9 + w, 28, 2, "rgba(20,60,110,.35)");
    R(g, x, y + w, 26, 8, K); R(g, x + 1, y + 1 + w, 24, 5, "#b07a44"); R(g, x + 1, y + 1 + w, 24, 1, "#d09a5a"); R(g, x + 8, y + 2 + w, 2, 4, "#7a4a28"); R(g, x + 16, y + 2 + w, 2, 4, "#7a4a28");
    R(g, x + 4, y - 3 + w, 1, 6, "#5e3a22"); R(g, x + 21, y - 3 + w, 1, 6, "#5e3a22");
  }
  /* Sonnenschirm einmal pro Farbe malen, dann nur noch als Bild (schneller) */
  const schirmCache = new Map();
  function schirm(g, x, y, f){
    let c = schirmCache.get(f);
    if (!c){ c = document.createElement("canvas"); c.width = 20; c.height = 28; schirmMalen(c.getContext("2d"), 9, 21, f); schirmCache.set(f, c); }
    g.drawImage(c, Math.round(x) - 9, Math.round(y) - 21);
  }
  function schirmMalen(g, x, y, f){
    R(g, x, y - 14, 1, 16, "#8a8a94");
    R(g, x - 8, y - 14, 17, 1, K);
    for (let i = 0; i < 6; i++){ const b = 4 + i * 3; for (let k = 0; k < b; k++) R(g, x - Math.floor(b / 2) + k, y - 20 + i, 1, 1, Math.floor((k - b / 2 + 20) / 3) % 2 ? f : "#f8f4e8"); }
    R(g, x - 1, y - 21, 3, 1, K);
    R(g, x - 8, y + 2, 16, 4, K); R(g, x - 7, y + 3, 14, 2, f);
  }
  function strandkorb(g, x, y){ R(g, x, y - 12, 14, 14, K); R(g, x + 1, y - 11, 12, 12, "#e0c08a"); R(g, x + 1, y - 11, 12, 3, "#3a84c8"); R(g, x + 3, y - 7, 8, 6, "#c8a468"); for (let k = 0; k < 4; k++) R(g, x + 2 + k * 3, y - 8, 1, 8, "#b8985a"); }
  function sandburg(g, x, y){ R(g, x, y - 6, 14, 7, "#c8a468"); R(g, x + 1, y - 5, 12, 5, "#e8cc90"); R(g, x + 2, y - 10, 4, 5, "#d8b878"); R(g, x + 8, y - 10, 4, 5, "#d8b878"); R(g, x + 2, y - 11, 1, 1, "#d8b878"); R(g, x + 4, y - 11, 1, 1, "#d8b878"); R(g, x + 9, y - 11, 1, 1, "#d8b878"); R(g, x + 11, y - 11, 1, 1, "#d8b878"); R(g, x + 6, y - 3, 2, 3, "#8a6a3a"); R(g, x + 12, y - 16, 1, 6, "#5e3a22"); R(g, x + 13, y - 16, 4, 3, "#d84838"); }
  function rettungsturm(g, x, y){ R(g, x + 1, y - 18, 2, 20, "#f8f4e8"); R(g, x + 11, y - 18, 2, 20, "#f8f4e8"); R(g, x + 2, y - 8, 10, 1, "#f8f4e8"); R(g, x - 1, y - 26, 16, 9, K); R(g, x, y - 25, 14, 7, "#d84838"); R(g, x + 3, y - 23, 8, 3, "#f8f4e8"); R(g, x - 2, y - 28, 18, 3, "#f8f4e8"); }
  function boje(g, x, y, t){ const w = Math.sin(t / 500 + x) * 1; R(g, x, y + w, 5, 5, K); R(g, x + 1, y + 1 + w, 3, 3, "#d84838"); R(g, x + 1, y + 2 + w, 3, 1, "#f8f4e8"); }
  const DEKO = [["schirm", -24, 63, "#d84838"], ["korb", -17, 63], ["schirm", -10, 63, "#3a84c8"], ["burg", -2, 63], ["schirm", 4, 63, "#f8c040"], ["korb", 13, 63], ["schirm", 18, 63, "#e890b0"], ["turm", 26, 63], ["schirm", 36, 63, "#48a868"], ["burg", 41, 63], ["schirm", 45, 63, "#d84838"]];
  let segler = -200, moewen = [0, 1, 2].map(i => ({ x: Math.random() * 1200 - 400, y: (MEER_Y + 1 + i * 2) * T, v: .02 + i * .006, p: i * 2 }));
  function objekte(o, g, t, dt){
    for (const d of DEKO){ const [art, tx, ty, f] = d, x = tx * T + 8, y = ty * T + 10;
      o.push({ y, d: () => art === "schirm" ? schirm(g, x, y, f) : art === "korb" ? strandkorb(g, x - 7, y) : art === "burg" ? sandburg(g, x - 7, y) : rettungsturm(g, x - 7, y) }); }
    /* Schiff am langen Steg */
    o.push({ y: 68 * T, d: () => hafenDa() ? segelschiff(g, 32 * T + 2, 65 * T + 2, t) : ruderboot(g, 32 * T + 6, 66 * T + 2, t) });
    /* Fischerboot am kleinen Steg */
    o.push({ y: 66 * T, d: () => ruderboot(g, -10 * T + 2, 65 * T + 4, t + 900) });
    for (const [bx, by] of [[-20, 67], [8, 68], [40, 66], [16, 70]]) o.push({ y: by * T, d: () => boje(g, bx * T + 5, by * T + 5, t) });
    /* Segelboot draussen auf dem Meer */
    segler += dt * .012; if (segler > 50 * T + 100) segler = -28 * T - 200;
    o.push({ y: 71 * T, d: () => { const x = segler, y = 70 * T + Math.sin(t / 800) * 1; R(g, x, y + 8, 22, 4, K); R(g, x + 1, y + 9, 20, 2, "#f8f4e8"); R(g, x + 10, y - 12, 1, 20, "#5e3a22"); R(g, x + 11, y - 11, 9, 18, "#f8f4e8"); R(g, x + 11, y - 4, 9, 2, "#3a84c8"); R(g, x + 1, y - 6, 8, 12, "#f0e8d8"); } });
    /* Möwen */
    for (const m of moewen){ m.x += m.v * dt; m.p += dt / 260; if (m.x > 50 * T + 60) m.x = -28 * T - 60;
      o.push({ y: 99 * T, d: () => { const f = Math.floor(m.p) % 2, y = m.y + Math.sin(m.p / 3) * 6; R(g, m.x, y, 3, 1, "#f8f8f8"); R(g, m.x + 4, y, 3, 1, "#f8f8f8"); R(g, m.x + 3, y + (f ? -1 : 1), 1, 1, "#f8f8f8"); R(g, m.x - 1, y + (f ? 1 : -1), 1, 1, "#d8d8d8"); R(g, m.x + 7, y + (f ? 1 : -1), 1, 1, "#d8d8d8"); } }); }
  }
  /* Wellen an der Küste, die hin- und herlaufen */
  function boden(g, t){
    const yb = MEER_Y * T, s = Math.sin(t / 1100) * 2.5;
    const m = g.getTransform(), xa = -m.e - 16, xb = -m.e + g.canvas.width + 16;   /* nur sichtbare Wellen */
    for (let x = -28 * T; x < 50 * T; x += 8){ if (x < xa || x > xb) continue; const off = Math.sin(t / 900 + x / 37) * 1.5 + s; R(g, x, yb + 3 + off, 5, 1, "rgba(248,248,240,.75)"); if ((x / 8) % 3 === 0) R(g, x + 2, yb + 9 + off * .6, 4, 1, "rgba(248,248,240,.45)"); }
    R(g, -28 * T, yb - 1 + Math.max(0, s), 78 * T, 1, "rgba(200,170,110,.5)");
  }
  window.KlassenHofStrand = { objekte, boden, schiffHier, ZWECK };
})();
