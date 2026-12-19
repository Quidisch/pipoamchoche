/* Klassenhof Sonnweid: mehr Details und Dinge zum Entdecken in allen Innenräumen
   (Pipo 19.12.2026: «Gestalte alle Innenräume detailgetreuer und mit mehr zum Entdecken»).
   - Jeder Raum bekommt passende Kleinigkeiten: Deckenbalken, Kräuter und Laternen an der Decke, Bilder, Hakenleisten,
     Pinnwände, Tellerborde, Besen, Eimer, Körbe, Spuren am Boden … (eigene Pixelzeichnungen, je nach Raum und Gebäude anders,
     mit höherer Stufe kommen mehr dazu).
   - Lebendig: schlafende Katze, Maus im Mauseloch, Spatz am Fenster, Spinne im Netz, Fliegen, Fische im Aquarium, flackernde Lampen.
   - Zum Entdecken: in jedem Raum 4 Geheimnisse (Tiere und kleine Fundsachen, die ab und zu glitzern). Gefunden = Dorfpunkte,
     Anzeige «Entdeckt 2/4» oben. Alles andere kann man antippen: die Figur geht hin und sagt etwas dazu.
   Braucht hof-innen.js (KlassenHofInnen._det). Statisches wird einmal auf eine eigene Leinwand gemalt. Keine Emojis. */
"use strict";
(function(){
  const W = 256, H = 160, BY = 56, WU = 52, K = "#2b1d14", KEY = "schueler.hof.entdeckt";
  const I = () => window.KlassenHof._innen(), IN = () => window.KlassenHofInnen;
  let g = null;
  const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const kr = (x, y, rr, f) => I().kreis(g, x, y, rr, f), ov = (x, y, a, b, f) => I().oval(g, x, y, a, b, f), li = (a, b, c, d, f) => I().linie(g, a, b, c, d, f);
  /* weicher Lichtschein (Verlauf statt harter Scheibe) */
  function schein(x, y, rr, a, f = "255,240,180"){ const v = g.createRadialGradient(x, y, 0, x, y, rr); v.addColorStop(0, `rgba(${f},${a})`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const strHash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const wahl = (liste, s) => liste[Math.floor(hsh(s, liste.length) * liste.length) % liste.length];

  /* ---------- Kleine Dinge, die an Haken hängen ---------- */
  const HAKEN = {
    schuerze: (x, y) => { r(x - 3, y, 7, 2, "#f8f0e0"); r(x - 4, y + 2, 9, 10, "#f8f0e0"); r(x - 4, y + 5, 9, 1, "#d8c8b0"); r(x - 2, y + 7, 5, 3, "#e8dcc8"); },
    pfanne: (x, y) => { r(x, y, 1, 6, "#3a3a44"); kr(x, y + 10, 4, "#3a3a44"); kr(x, y + 10, 3, "#5a5a64"); r(x - 1, y + 8, 2, 1, "#7a7a84"); },
    kelle: (x, y) => { r(x, y, 1, 10, "#a4a4ae"); ov(x, y + 12, 3, 2, "#a4a4ae"); r(x - 1, y + 11, 2, 1, "#d8d8e0"); },
    sieb: (x, y) => { r(x, y, 1, 4, "#a4a4ae"); kr(x, y + 8, 4, "#a4a4ae"); for (let k = -2; k <= 2; k += 2) r(x + k, y + 7, 1, 3, "#6a6a74"); },
    seil: (x, y) => { for (let k = 0; k < 4; k++) ov(x, y + 4 + k * 2, 4 - (k % 2), 2, k % 2 ? "#c8a060" : "#a8803a"); },
    tasche: (x, y) => { li(x - 3, y + 4, x, y, "#6a4228"); li(x + 3, y + 4, x, y, "#6a4228"); r(x - 4, y + 4, 9, 8, "#8a5a32"); r(x - 4, y + 4, 9, 2, "#a8743f"); r(x, y + 7, 1, 2, "#f0c040"); },
    jacke: (x, y) => { r(x - 2, y, 5, 2, "#3e6ab0"); r(x - 5, y + 2, 11, 11, "#3e6ab0"); r(x - 6, y + 3, 2, 8, "#2e5a98"); r(x + 5, y + 3, 2, 8, "#2e5a98"); r(x, y + 2, 1, 11, "#2a4a80"); r(x - 1, y + 5, 1, 1, "#f0c040"); r(x - 1, y + 8, 1, 1, "#f0c040"); },
    mistgabel: (x, y) => { r(x, y - 2, 1, 20, "#8a5a32"); r(x - 3, y + 18, 7, 1, "#7a7a84"); for (const d of [-3, 0, 3]) r(x + d, y + 18, 1, 5, "#7a7a84"); },
    rechen: (x, y) => { r(x, y - 2, 1, 18, "#a8743f"); r(x - 4, y + 16, 9, 2, "#7a7a84"); for (let d = -4; d <= 4; d += 2) r(x + d, y + 18, 1, 2, "#7a7a84"); },
    zange: (x, y) => { li(x - 1, y, x - 2, y + 9, "#5a5a64"); li(x + 1, y, x + 2, y + 9, "#5a5a64"); r(x - 1, y + 9, 3, 3, "#3a3a44"); },
    hammer: (x, y) => { r(x, y, 1, 10, "#a8743f"); r(x - 3, y + 10, 7, 3, "#7a7a84"); r(x - 3, y + 10, 7, 1, "#a4a4ae"); },
    saege: (x, y) => { r(x - 1, y, 3, 4, "#a8743f"); r(x - 3, y + 4, 7, 12, "#b8b8c8"); for (let k = 0; k < 6; k++) r(x + 4, y + 5 + k * 2, 1, 1, "#7a7a84"); },
    halfter: (x, y) => { ov(x, y + 6, 4, 6, "#8a3a2a"); ov(x, y + 6, 2, 4, "#c8955a"); r(x - 1, y + 11, 2, 2, "#c8c8d0"); },
    eimer: (x, y) => { li(x - 3, y + 4, x, y, "#5a5a64"); li(x + 3, y + 4, x, y, "#5a5a64"); r(x - 4, y + 4, 9, 7, "#a4a4ae"); r(x - 4, y + 4, 9, 1, "#d8d8e0"); r(x - 4, y + 8, 9, 1, "#7a7a84"); },
    netz: (x, y) => { for (let k = 0; k < 4; k++){ r(x - 5 + k * 3, y + 1, 1, 12, "#c8b890"); r(x - 5, y + 2 + k * 3, 10, 1, "#c8b890"); } },
    helm: (x, y) => { ov(x, y + 6, 5, 4, "#d83a2e"); r(x - 6, y + 9, 13, 2, "#a82a20"); r(x - 1, y + 3, 2, 2, "#f0c040"); },
    schal: (x, y) => { r(x - 1, y, 3, 14, "#d83a2e"); for (let k = 0; k < 14; k += 3) r(x - 1, y + k, 3, 1, "#f8f0e0"); r(x - 2, y + 13, 1, 3, "#d83a2e"); r(x + 2, y + 13, 1, 3, "#d83a2e"); },
    schluessel: (x, y) => { kr(x, y + 3, 2, "#f0c040"); r(x, y + 5, 1, 6, "#f0c040"); r(x + 1, y + 9, 2, 1, "#f0c040"); r(x + 1, y + 7, 1, 1, "#f0c040"); },
    lappen: (x, y) => { r(x - 4, y + 1, 9, 9, "#e8e0c8"); r(x - 4, y + 4, 9, 1, "#d83a2e"); r(x - 3, y + 10, 2, 1, "#e8e0c8"); r(x + 2, y + 10, 2, 1, "#e8e0c8"); },
    mantel: (x, y) => { r(x - 2, y, 5, 2, "#f8f8f8"); r(x - 5, y + 2, 11, 14, "#f8f8f8"); r(x, y + 2, 1, 14, "#d8d8e0"); r(x - 4, y + 9, 3, 2, "#d8d8e0"); r(x - 6, y + 3, 2, 9, "#e8e8f0"); r(x + 5, y + 3, 2, 9, "#e8e8f0"); },
    stethoskop: (x, y) => { li(x - 3, y, x - 3, y + 7, "#3a3a44"); li(x + 3, y, x + 3, y + 7, "#3a3a44"); li(x - 3, y + 7, x, y + 10, "#3a3a44"); li(x + 3, y + 7, x, y + 10, "#3a3a44"); kr(x, y + 12, 2, "#a4a4ae"); },
    kopfhoerer: (x, y) => { li(x - 4, y + 5, x, y + 1, "#3a3a44"); li(x + 4, y + 5, x, y + 1, "#3a3a44"); r(x - 5, y + 5, 3, 5, "#3a3a44"); r(x + 3, y + 5, 3, 5, "#3a3a44"); },
    korb: (x, y) => { li(x - 3, y + 4, x, y, "#a8803a"); li(x + 3, y + 4, x, y, "#a8803a"); r(x - 4, y + 4, 9, 6, "#c8a060"); for (let k = -3; k <= 3; k += 2) r(x + k, y + 4, 1, 6, "#a8803a"); },
    geige: (x, y) => { r(x, y, 1, 4, "#3e2618"); ov(x, y + 7, 3, 3, "#a8501a"); ov(x, y + 12, 4, 4, "#a8501a"); r(x, y + 5, 1, 10, "#2a1a12"); },
    kostuem: (x, y) => { r(x - 2, y, 5, 2, "#8060a8"); r(x - 6, y + 2, 13, 14, "#8060a8"); for (let k = 0; k < 4; k++) r(x - 4 + k * 3, y + 4 + (k % 2) * 4, 1, 1, "#f0c040"); },
    badetuch: (x, y) => { r(x - 4, y, 9, 14, "#4ab0e0"); for (let k = 2; k < 14; k += 4) r(x - 4, y + k, 9, 1, "#f8f8f8"); },
    rucksack: (x, y) => { r(x - 4, y + 2, 9, 11, "#4a8a3a"); r(x - 4, y + 2, 9, 2, "#5aaa4a"); r(x - 2, y + 7, 5, 4, "#3e7a30"); r(x, y, 1, 2, "#3a3a44"); }
  };
  /* ---------- Bilder an der Wand (eigene kleine Pixelbilder) ---------- */
  const BILD = {
    berg: (x, y) => { r(x, y, 16, 12, "#9ad4f0"); for (let k = 0; k < 8; k++) r(x + 8 - k, y + 3 + k, k * 2 + 1, 1, "#8a8a94"); r(x + 7, y + 3, 3, 2, "#f8f8f8"); r(x + 6, y + 5, 5, 1, "#f8f8f8"); r(x, y + 10, 16, 2, "#5aa040"); r(x + 1, y + 1, 3, 1, "#ffffff"); },
    steinbock: (x, y) => { r(x, y, 16, 12, "#e8d8b0"); r(x, y + 9, 16, 3, "#a49c8c"); r(x + 5, y + 5, 6, 3, "#8a5a32"); r(x + 10, y + 3, 2, 3, "#8a5a32"); li(x + 10, y + 3, x + 7, y + 1, "#5e3a22"); for (const d of [5, 7, 9, 10]) r(x + d, y + 8, 1, 2, "#5e3a22"); },
    kuh: (x, y) => { r(x, y, 16, 12, "#9ad4f0"); r(x, y + 7, 16, 5, "#6ab04a"); r(x + 4, y + 4, 8, 4, "#f8f8f0"); r(x + 5, y + 4, 2, 2, K); r(x + 9, y + 6, 2, 1, K); r(x + 11, y + 3, 3, 3, "#f8f8f0"); for (const d of [4, 6, 9, 11]) r(x + d, y + 8, 1, 2, "#d8d8d0"); },
    sonne: (x, y) => { r(x, y, 16, 12, "#8ac8f0"); kr(x + 8, y + 6, 3, "#f8d040"); for (const [a, b] of [[8, 0], [8, 11], [1, 6], [14, 6], [3, 2], [13, 2], [3, 10], [13, 10]]) r(x + a, y + b, 1, 1, "#f8d040"); },
    karte: (x, y) => { r(x, y, 16, 12, "#f0e0b0"); ov(x + 5, y + 5, 4, 3, "#8ac060"); ov(x + 11, y + 8, 3, 2, "#8ac060"); li(x + 1, y + 2, x + 14, y + 10, "#3e8ad0"); r(x + 9, y + 4, 2, 2, "#d83a2e"); },
    blume: (x, y) => { r(x, y, 16, 12, "#f8f0dc"); r(x + 6, y + 8, 4, 4, "#3e6ab0"); r(x + 7, y + 4, 1, 4, "#4a9a3a"); r(x + 9, y + 3, 1, 5, "#4a9a3a"); r(x + 6, y + 2, 3, 3, "#e86aa0"); r(x + 9, y + 1, 3, 3, "#f0c040"); },
    fisch: (x, y) => { r(x, y, 16, 12, "#3e8ad0"); ov(x + 7, y + 6, 4, 2, "#f08a30"); r(x + 11, y + 4, 2, 5, "#f08a30"); r(x + 5, y + 5, 1, 1, K); r(x + 2, y + 2, 1, 1, "#b8e4f8"); r(x + 3, y + 1, 1, 1, "#b8e4f8"); },
    brot: (x, y) => { r(x, y, 16, 12, "#f0d8a8"); ov(x + 8, y + 7, 6, 3, "#c8853a"); for (const d of [5, 8, 11]) r(x + d, y + 6, 1, 2, "#e8a858"); },
    noten: (x, y) => { r(x, y, 16, 12, "#f8f8f0"); for (let k = 0; k < 4; k++) r(x + 1, y + 3 + k * 2, 14, 1, "#a4a4ae"); r(x + 4, y + 6, 2, 2, K); r(x + 5, y + 2, 1, 5, K); r(x + 10, y + 8, 2, 2, K); r(x + 11, y + 4, 1, 5, K); },
    rakete: (x, y) => { r(x, y, 16, 12, "#1e2c54"); r(x + 7, y + 3, 3, 6, "#e8e8f0"); r(x + 8, y + 2, 1, 1, "#d83a2e"); r(x + 6, y + 8, 1, 2, "#d83a2e"); r(x + 10, y + 8, 1, 2, "#d83a2e"); r(x + 8, y + 10, 1, 1, "#f8a020"); r(x + 2, y + 2, 1, 1, "#f8f0dc"); r(x + 13, y + 6, 1, 1, "#f8f0dc"); },
    apfel: (x, y) => { r(x, y, 16, 12, "#f8f0dc"); kr(x + 8, y + 7, 3, "#d83a2e"); r(x + 8, y + 2, 1, 2, "#6a4228"); r(x + 9, y + 2, 2, 1, "#4a9a3a"); r(x + 6, y + 5, 1, 1, "#f8a0a0"); },
    segel: (x, y) => { r(x, y, 16, 8, "#9ad4f0"); r(x, y + 8, 16, 4, "#3e8ad0"); r(x + 4, y + 7, 8, 2, "#8a5a32"); for (let k = 0; k < 5; k++) r(x + 8, y + 2 + k, k + 1, 1, "#f8f8f8"); r(x + 7, y + 1, 1, 6, "#5e3a22"); },
    biene: (x, y) => { r(x, y, 16, 12, "#f8e8a0"); ov(x + 8, y + 7, 3, 2, "#f0b830"); r(x + 7, y + 6, 1, 3, K); r(x + 9, y + 6, 1, 3, K); r(x + 6, y + 3, 2, 2, "#e8f4f8"); r(x + 9, y + 3, 2, 2, "#e8f4f8"); },
    pferd: (x, y) => { r(x, y, 16, 12, "#9ad4f0"); r(x, y + 9, 16, 3, "#6ab04a"); r(x + 4, y + 5, 7, 3, "#8a5a32"); r(x + 10, y + 3, 2, 4, "#8a5a32"); r(x + 11, y + 2, 3, 2, "#8a5a32"); for (const d of [4, 6, 9, 10]) r(x + d, y + 8, 1, 2, "#6a4228"); },
    mond: (x, y) => { r(x, y, 16, 12, "#141c3a"); kr(x + 8, y + 6, 3, "#f8f0c0"); r(x + 9, y + 4, 1, 1, "#d8d0a0"); for (const [a, b] of [[2, 2], [13, 3], [3, 9], [12, 10]]) r(x + a, y + b, 1, 1, "#f8f0dc"); },
    kind: (x, y) => { r(x, y, 16, 12, "#ffffff"); r(x + 2, y + 6, 6, 5, "#d83a2e"); for (let k = 0; k < 4; k++) r(x + 1 + k, y + 6 - k, 8 - k * 2, 1, "#3e6ab0"); r(x + 4, y + 8, 2, 3, "#f0c040"); kr(x + 13, y + 3, 2, "#f8d040"); r(x + 11, y + 7, 1, 4, K); r(x + 10, y + 8, 3, 1, K); r(x + 11, y + 6, 1, 1, K); r(x, y + 11, 16, 1, "#5aa040"); }
  };
  const BILDTEXT = { berg: "Ein Bild vom Säntis.", steinbock: "Ein Steinbock auf dem Felsen.", kuh: "Eine Kuh auf der Weide.", sonne: "Ein fröhliches Sonnenbild.", karte: "Eine alte Karte vom Tal.", blume: "Blumen in einer blauen Vase.",
    fisch: "Ein Fisch, so gross wie ein Arm!", brot: "Ein Bild von einem frischen Brot.", noten: "Die Noten von einem Lied.", rakete: "Eine Rakete auf dem Weg zum Mond.", apfel: "Ein roter Apfel.", segel: "Ein Segelschiff auf dem Meer.",
    biene: "Eine fleissige Biene.", pferd: "Ein Pferd auf der Wiese.", mond: "Der Mond in der Nacht.", kind: "Das hat ein Kind gemalt. Schön!" };

  /* ---------- Bausteine: wand (oben an der Wand), decke (hängt von oben), fuss (steht an der Wand), boden, flach (liegt am Boden) ----------
     d(x, y, v) zeichnet; x,y = links oben (wand/decke) oder links am Fuss (fuss/boden/flach). v = Variante (0–1) */
  const B = {
    bild: { z: "wand", w: 20, h: 16, d: (x, y, v, th) => { const a = wahl(th.bilder, v * 97); r(x, y, 20, 16, K); r(x + 1, y + 1, 18, 14, v < .5 ? "#c8955a" : "#d8b040"); r(x + 1, y + 1, 18, 1, "#ffffff40"); BILD[a](x + 2, y + 2); r(x + 9, y - 3, 2, 3, "#5a5a64"); return a; }, sag: a => BILDTEXT[a] || "Ein schönes Bild." },
    zeichnung: { z: "wand", w: 18, h: 14, d: (x, y, v) => { r(x + 1, y + 1, 16, 12, "#00000020"); BILD.kind(x, y); r(x + 6, y - 1, 5, 2, "#f8f0a0aa"); return "kind"; }, sag: () => "Das hat ein Kind gemalt. Schön!" },
    haken: { z: "wand", w: 36, h: 26, d: (x, y, v, th) => { r(x, y, 36, 4, "#8a5a32"); r(x, y, 36, 1, "#a8743f"); r(x, y + 3, 36, 1, "#5e3a22"); const it = th.haken;
      for (let k = 0; k < 3; k++){ const hx = x + 6 + k * 12, art = it[Math.floor(hsh(k, v * 1000) * it.length) % it.length]; r(hx, y + 4, 1, 2, "#3a3a44"); if (HAKEN[art]) HAKEN[art](hx, y + 6); } }, sag: () => "Hier hängt alles am richtigen Platz." },
    wandlampe: { z: "wand", w: 10, h: 14, d: (x, y) => { r(x + 4, y + 8, 2, 6, "#5a5a64"); r(x + 2, y + 13, 6, 1, "#3a3a44"); r(x + 1, y, 8, 2, "#3a3a44"); r(x + 2, y + 2, 6, 6, "#f8e070"); r(x + 3, y + 3, 2, 3, "#fff8c0"); r(x + 1, y + 8, 8, 1, "#3a3a44"); },
      a: (x, y, t, s) => { if (s.aus) { r(x + 2, y + 2, 6, 6, "#a8a070"); return; } schein(x + 5, y + 5, 18, .22 + Math.sin(t / 230 + x) * .03 + (Math.sin(t / 61 + x) > .97 ? -.08 : 0)); },
      tip: s => { s.aus = !s.aus; return s.aus ? "Licht aus." : "Licht an!"; } },
    pinnwand: { z: "wand", w: 28, h: 18, d: (x, y, v) => { r(x, y, 28, 18, "#6a4228"); r(x + 1, y + 1, 26, 16, "#c8955a"); for (let k = 0; k < 30; k++) r(x + 2 + Math.floor(hsh(k, x) * 24), y + 2 + Math.floor(hsh(x, k) * 14), 1, 1, "#a8743f");
      const f = ["#f8f0a0", "#f8f8f8", "#a8e0f0", "#f8c0d0", "#c0f0b0"]; for (let k = 0; k < 4; k++){ const nx = x + 2 + k * 6 + Math.floor(hsh(k, v * 99) * 2), ny = y + 2 + (k % 2) * 6; r(nx, ny, 6, 7, f[(k + Math.floor(v * 5)) % 5]); r(nx + 1, ny + 2, 4, 1, "#00000030"); r(nx + 1, ny + 4, 3, 1, "#00000030"); r(nx + 2, ny, 1, 1, "#d83a2e"); } }, sag: () => "Viele Zettel mit wichtigen Notizen." },
    tellerbord: { z: "wand", w: 34, h: 16, d: (x, y, v) => { for (let k = 0; k < 3; k++){ kr(x + 6 + k * 11, y + 5, 5, "#f8f8f0"); kr(x + 6 + k * 11, y + 5, 3, v < .5 ? "#3e6ab0" : "#d83a2e"); kr(x + 6 + k * 11, y + 5, 2, "#f8f8f0"); }
      r(x, y + 10, 34, 3, "#8a5a32"); r(x, y + 10, 34, 1, "#c8955a"); for (let k = 0; k < 3; k++){ r(x + 4 + k * 12, y + 13, 1, 1, "#3a3a44"); r(x + 2 + k * 12, y + 14, 5, 3, "#f8f0e0"); r(x + 7 + k * 12, y + 15, 1, 1, "#f8f0e0"); } }, sag: () => "Schöne Teller, schön aufgereiht." },
    riss: { z: "wand", w: 16, h: 14, d: (x, y, v, th, s) => { const f = "#00000028"; if (s.muster !== "stein" && v < .5){ r(x + 2, y + 3, 12, 8, "#a8643a"); for (let k = 0; k < 2; k++) r(x + 2, y + 6 + k * 3, 12, 1, "#d8c8a8"); r(x + 7, y + 3, 1, 3, "#d8c8a8"); r(x + 2, y + 3, 12, 1, "#00000030"); }
      else { li(x + 2, y, x + 6, y + 5, f); li(x + 6, y + 5, x + 5, y + 9, f); li(x + 6, y + 5, x + 12, y + 8, f); li(x + 5, y + 9, x + 8, y + 13, f); } }, sag: () => "Hier bröckelt die Wand ein bisschen." },
    wandteppich: { z: "wand", w: 20, h: 32, d: (x, y, v) => { r(x - 1, y, 22, 2, "#6a4228"); const f = v < .5 ? "#3e6ab0" : "#4a8a3a"; r(x + 1, y + 2, 18, 26, f); r(x + 2, y + 3, 16, 24, "#00000020"); r(x + 3, y + 4, 14, 22, f);
      kr(x + 10, y + 13, 4, "#f0c040"); for (const [a, b] of [[10, 6], [10, 20], [3, 13], [17, 13]]) r(x + a, y + b, 1, 2, "#f0c040"); for (let k = 0; k < 18; k += 2) r(x + 1 + k, y + 28, 1, 3, "#f0c040"); }, sag: () => "Ein alter Wandteppich mit einer Sonne." },
    regalchen: { z: "wand", w: 20, h: 12, d: (x, y, v, th) => { r(x, y + 9, 20, 2, "#8a5a32"); r(x, y + 9, 20, 1, "#c8955a"); r(x + 2, y + 11, 1, 2, "#5e3a22"); r(x + 17, y + 11, 1, 2, "#5e3a22");
      const art = th.reg; for (let k = 0; k < 3; k++){ const ix = x + 2 + k * 6;
        if (art === "buch") for (let j = 0; j < 2; j++) r(ix + j * 2, y + 2 + j, 2, 7 - j, ["#d83a2e", "#3e6ab0", "#4a9a3a", "#f0c040"][(k + j) % 4]);
        else if (art === "pflanze"){ r(ix, y + 6, 4, 3, "#c8703a"); r(ix - 1, y + 2, 3, 4, "#4a9a3a"); r(ix + 2, y + 1, 3, 5, "#5aaa4a"); }
        else if (art === "flasche"){ r(ix + 1, y + 1, 3, 8, ["#4a9a6a", "#8a3a5a", "#3e6ab0"][k]); r(ix + 2, y, 1, 1, "#8a5a32"); r(ix + 1, y + 3, 1, 3, "#ffffff50"); }
        else { r(ix, y + 3, 5, 6, "#e8f4f8"); r(ix + 1, y + 5, 3, 3, ["#f0a820", "#c83a5a", "#8a5ac8"][k]); r(ix, y + 2, 5, 1, "#8a5a32"); } } }, sag: () => "Ein kleines Regal, voll mit Sachen." },
    spiegel: { z: "wand", w: 12, h: 16, d: (x, y) => { ov(x + 6, y + 8, 6, 8, "#c89020"); ov(x + 6, y + 8, 5, 7, "#b8d8e8"); r(x + 3, y + 4, 1, 5, "#ffffff"); r(x + 4, y + 3, 1, 2, "#ffffff"); },
      a: (x, y, t) => { if (Math.floor(t / 2600) % 3 === 0){ const k = Math.floor(t / 120) % 12; r(x + 2 + Math.min(k, 8), y + 4 + Math.min(k, 8), 1, 1, "#ffffff"); } }, sag: () => "Hallo, ich sehe mich im Spiegel!" },
    urkunde: { z: "wand", w: 16, h: 13, d: (x, y) => { r(x, y, 16, 13, K); r(x + 1, y + 1, 14, 11, "#f8f0dc"); r(x + 3, y + 3, 10, 1, "#a4a4ae"); r(x + 3, y + 5, 8, 1, "#a4a4ae"); r(x + 3, y + 7, 9, 1, "#a4a4ae"); kr(x + 12, y + 9, 2, "#d83a2e"); r(x + 11, y + 11, 1, 2, "#d83a2e"); r(x + 13, y + 11, 1, 2, "#d83a2e"); }, sag: () => "Eine Urkunde: Erster Preis!" },
    menutafel: { z: "wand", w: 16, h: 20, d: (x, y) => { r(x, y, 16, 20, "#6a4228"); r(x + 1, y + 1, 14, 18, "#2e3a32"); for (let k = 0; k < 5; k++){ r(x + 3, y + 4 + k * 3, 6 + Math.floor(hsh(k, x) * 4), 1, "#e8f0e8"); r(x + 12, y + 4 + k * 3, 1, 1, "#f0c040"); } }, sag: () => "Heute gibt es Suppe und Kuchen." },
    schluesselbrett: { z: "wand", w: 20, h: 14, d: (x, y) => { r(x, y, 20, 5, "#8a5a32"); r(x, y, 20, 1, "#c8955a"); for (let k = 0; k < 4; k++){ r(x + 3 + k * 5, y + 4, 1, 2, "#3a3a44"); HAKEN.schluessel(x + 3 + k * 5, y + 5); } }, sag: () => "Zu jedem Zimmer ein Schlüssel." },
    wanduhr2: { z: "wand", w: 12, h: 26, d: (x, y) => { r(x, y, 12, 26, "#6a4228"); r(x + 1, y + 1, 10, 24, "#8a5a32"); kr(x + 6, y + 6, 4, "#f8f0dc"); r(x + 6, y + 3, 1, 3, K); r(x + 6, y + 6, 3, 1, K); r(x + 3, y + 12, 6, 12, "#3e2618"); },
      a: (x, y, t) => { const s = Math.round(Math.sin(t / 500) * 2); li(x + 6, y + 12, x + 6 + s, y + 19, "#c89020"); kr(x + 6 + s, y + 20, 1, "#f0c040"); }, sag: () => "Tick, tack, das Pendel schwingt." },
    wimpel: { z: "wand", w: 24, h: 10, d: (x, y, v) => { r(x, y, 1, 10, "#8a5a32"); for (let k = 0; k < 8; k++) r(x + 1, y + 1 + k, 22 - k * 2.5 | 0, 1, v < .5 ? "#d83a2e" : "#3e6ab0"); r(x + 4, y + 3, 6, 1, "#f8f8f8"); }, sag: () => "Der Wimpel vom Turnfest." },
    aquarium: { z: "boden", w: 28, h: 22, d: (x, y) => { r(x + 2, y - 8, 24, 8, "#6a4228"); r(x + 4, y - 6, 3, 6, "#5e3a22"); r(x + 21, y - 6, 3, 6, "#5e3a22"); r(x, y - 22, 28, 14, "#3a3a44"); r(x + 1, y - 21, 26, 12, "#4ab0e0"); r(x + 1, y - 21, 26, 2, "#a8e4f8");
      r(x + 1, y - 11, 26, 2, "#e0c890"); r(x + 4, y - 15, 1, 4, "#4a9a3a"); r(x + 5, y - 17, 1, 6, "#5aaa4a"); r(x + 22, y - 14, 1, 3, "#4a9a3a"); r(x + 15, y - 12, 3, 1, "#8a8a94"); },
      a: (x, y, t, s) => { for (let k = 0; k < 3; k++){ const p = (t / (1800 + k * 500) + k * .37) % 2, dx = p < 1 ? p : 2 - p, fx = x + 3 + Math.round(dx * 20), fy = y - 18 + k * 2 + Math.round(Math.sin(t / 700 + k) * 1); r(fx, fy, 3, 2, ["#f08a30", "#f0c040", "#e04a4a"][k]); r(p < 1 ? fx - 1 : fx + 3, fy, 1, 2, ["#d0701a", "#d0a020", "#b83030"][k]); }
        if (Math.floor(t / 400) % 5 === 0) r(x + 8, y - 19 - Math.floor(t / 80) % 3, 1, 1, "#e8f8ff"); if (s.futter && t < s.futter) for (let k = 0; k < 4; k++) r(x + 8 + k * 3, y - 20 + Math.floor((s.futter - t) / 300 + k) % 6, 1, 1, "#c8853a"); },
      tip: (s, t) => { s.futter = t + 3000; return "Die Fische schnappen nach Futter."; } },
    /* hängt von der Decke */
    kraeuter: { z: "decke", w: 8, h: 18, d: (x, y, v) => { r(x + 3, y, 1, 6, "#8a5a32"); r(x + 2, y + 6, 3, 2, "#c8a060"); const f = v < .33 ? ["#4a9a3a", "#5aaa4a"] : v < .66 ? ["#8a6ac8", "#6a9a4a"] : ["#c8a040", "#8a9a3a"]; for (let k = 0; k < 6; k++) r(x + Math.floor(hsh(k, x) * 6), y + 8 + k * 1.5 | 0, 2, 3, f[k % 2]); }, sag: () => "Getrocknete Kräuter. Die riechen fein!" },
    zwiebeln: { z: "decke", w: 8, h: 20, d: (x, y) => { r(x + 3, y, 1, 20, "#c8a060"); for (let k = 0; k < 4; k++){ ov(x + 3 + (k % 2 ? 1 : -1), y + 6 + k * 4, 2, 2, k % 2 ? "#c8853a" : "#f0e8d8"); } }, sag: () => "Ein Zopf aus Zwiebeln und Knoblauch." },
    laterne: { z: "decke", w: 9, h: 18, d: (x, y) => { r(x + 4, y, 1, 7, "#3a3a44"); r(x + 1, y + 7, 7, 2, "#3a3a44"); r(x + 2, y + 9, 5, 6, "#f8e070"); r(x + 1, y + 9, 1, 6, "#3a3a44"); r(x + 7, y + 9, 1, 6, "#3a3a44"); r(x + 1, y + 15, 7, 2, "#3a3a44"); },
      a: (x, y, t) => { schein(x + 4, y + 12, 20, .22 + Math.sin(t / 180 + x) * .04); r(x + 3, y + 11 - (Math.floor(t / 150) % 2), 2, 2, "#fff8d0"); }, sag: () => "Eine alte Laterne. Sie flackert." },
    girlande: { z: "decke", w: 90, h: 10, d: (x, y, v) => { const f = ["#d83a2e", "#f0c040", "#3e6ab0", "#4a9a3a", "#e86aa0"]; for (let k = 0; k < 90; k++) r(x + k, y + 2 + Math.round(Math.sin(k / 90 * Math.PI) * 4), 1, 1, "#8a5a32");
      for (let k = 0; k < 9; k++){ const fx = x + 3 + k * 10, fy = y + 3 + Math.round(Math.sin((k * 10 + 5) / 90 * Math.PI) * 4); for (let j = 0; j < 5; j++) r(fx + j * .5 | 0, fy + j, 6 - j, 1, f[(k + Math.floor(v * 5)) % 5]); } }, sag: () => "Bunte Fähnchen, wie bei einem Fest." },
    mobile: { z: "decke", w: 22, h: 22, d: (x, y) => { r(x + 11, y, 1, 6, "#8a5a32"); r(x + 1, y + 6, 21, 1, "#8a5a32"); },
      a: (x, y, t) => { for (let k = 0; k < 3; k++){ const sx = x + 2 + k * 9, sw = Math.round(Math.sin(t / 700 + k * 2) * 2), len = 6 + k * 3; li(sx, y + 7, sx + sw, y + 7 + len, "#c8c8c0"); const cx = sx + sw, cy = y + 8 + len;
        if (k === 0){ r(cx - 1, cy - 2, 3, 5, "#f0c040"); r(cx - 2, cy - 1, 5, 3, "#f0c040"); } else if (k === 1){ kr(cx, cy + 1, 2, "#f8f0c0"); } else { ov(cx, cy + 1, 3, 2, "#f8f8f8"); } } }, sag: () => "Das Mobile dreht sich ganz sanft." },
    balkenlampe: { z: "decke", w: 12, h: 22, d: (x, y) => { r(x + 5, y, 2, 14, "#3a3a44"); ov(x + 6, y + 16, 6, 3, "#3e6a52"); r(x, y + 16, 13, 2, "#3e6a52"); r(x + 3, y + 18, 7, 2, "#f8e070"); }, a: (x, y, t) => { g.save(); g.globalAlpha = .08; g.fillStyle = "#fff4c0"; g.beginPath(); g.moveTo(x + 2, y + 19); g.lineTo(x + 10, y + 19); g.lineTo(x + 20, y + 52); g.lineTo(x - 8, y + 52); g.fill(); g.restore(); }, sag: () => "Die Lampe macht schönes Licht." },
    /* steht an der Wand */
    besen: { z: "fuss", w: 10, h: 36, d: (x, y) => { li(x + 7, y - 36, x + 4, y - 9, "#a8743f"); li(x + 8, y - 36, x + 5, y - 9, "#8a5a32"); r(x + 1, y - 9, 8, 2, "#8a3a2a"); for (let k = 0; k < 8; k++) r(x + k + (k % 2), y - 7, 1, 7, k % 2 ? "#c8a048" : "#d8b860"); }, sag: () => "Ein Besen. Wer wischt heute?" },
    leiter: { z: "fuss", w: 16, h: 42, d: (x, y) => { li(x + 1, y, x + 5, y - 42, "#8a5a32"); li(x + 12, y, x + 15, y - 42, "#8a5a32"); for (let k = 1; k < 7; k++){ const yy = y - k * 6; r(x + 1 + k * .6 | 0, yy, 12, 1, "#a8743f"); } }, sag: () => "Eine Leiter. Lieber nicht hochklettern." },
    schirm: { z: "fuss", w: 9, h: 22, d: (x, y) => { r(x, y - 10, 9, 10, "#3e6a52"); r(x, y - 10, 9, 1, "#5a8a6a"); li(x + 3, y - 10, x + 2, y - 20, "#3e2618"); r(x + 1, y - 22, 2, 2, "#3e2618"); li(x + 6, y - 10, x + 7, y - 18, "#d83a2e"); r(x + 6, y - 20, 3, 2, "#d83a2e"); }, sag: () => "Zwei Schirme, falls es regnet." },
    kistenstapel: { z: "fuss", w: 18, h: 18, d: (x, y) => { for (const [a, b, w] of [[0, 0, 18], [3, -9, 12]]){ r(x + a, y + b - 9, w, 9, "#a8743f"); r(x + a, y + b - 9, w, 1, "#c8955a"); r(x + a, y + b - 1, w, 1, "#6a4228"); li(x + a, y + b - 9, x + a + w - 1, y + b - 1, "#8a5a32"); } }, sag: () => "Kisten, schön gestapelt." },
    mauseloch: { z: "fuss", w: 8, h: 7, maus: 1, d: (x, y) => { r(x + 1, y - 6, 6, 6, "#1a120c"); r(x + 2, y - 7, 4, 1, "#1a120c"); r(x, y - 1, 8, 1, "#00000040"); }, sag: () => "Ein kleines Loch in der Wand. Wer wohnt da?" },
    /* steht im Raum */
    eimer: { z: "boden", w: 10, h: 11, d: (x, y) => { li(x + 1, y - 9, x + 5, y - 12, "#5a5a64"); li(x + 9, y - 9, x + 5, y - 12, "#5a5a64"); r(x + 1, y - 9, 8, 9, "#a4a4ae"); r(x + 1, y - 9, 8, 1, "#d8d8e0"); r(x + 1, y - 5, 8, 1, "#7a7a84"); r(x + 2, y - 8, 6, 1, "#4ab0e0"); }, sag: () => "Ein Eimer mit frischem Wasser." },
    milchkanne: { z: "boden", w: 9, h: 14, d: (x, y) => { r(x + 1, y - 10, 7, 10, "#c8c8d0"); r(x + 2, y - 13, 5, 3, "#c8c8d0"); r(x + 1, y - 14, 7, 1, "#a4a4ae"); r(x + 2, y - 9, 1, 8, "#f0f0f8"); r(x, y - 7, 1, 3, "#a4a4ae"); r(x + 8, y - 7, 1, 3, "#a4a4ae"); }, sag: () => "Eine Milchkanne. Sie ist schwer!" },
    giesskanne: { z: "boden", w: 14, h: 10, d: (x, y) => { r(x + 2, y - 8, 8, 8, "#4a9a3a"); r(x + 2, y - 8, 8, 1, "#6aba5a"); li(x + 10, y - 4, x + 13, y - 9, "#4a9a3a"); r(x + 12, y - 10, 2, 2, "#3e8a30"); li(x + 3, y - 8, x + 6, y - 11, "#3e8a30"); li(x + 9, y - 8, x + 6, y - 11, "#3e8a30"); }, sag: () => "Mit der Giesskanne werden alle Pflanzen froh." },
    schemel: { z: "boden", w: 12, h: 9, d: (x, y, v) => { r(x, y - 9, 12, 3, v < .5 ? "#a8743f" : "#c8703a"); r(x, y - 9, 12, 1, "#e0b078"); r(x + 1, y - 6, 2, 6, "#6a4228"); r(x + 9, y - 6, 2, 6, "#6a4228"); r(x + 1, y - 3, 10, 1, "#6a4228"); }, sag: () => "Ein kleiner Hocker zum Ausruhen." },
    apfelkorb: { z: "boden", w: 14, h: 10, d: (x, y) => { for (let k = 0; k < 4; k++) kr(x + 3 + k * 3, y - 7 - (k % 2), 2, k === 2 ? "#f0c040" : "#d83a2e"); r(x, y - 6, 14, 6, "#c8a060"); for (let k = 1; k < 14; k += 2) r(x + k, y - 6, 1, 6, "#a8803a"); r(x, y - 4, 14, 1, "#a8803a"); }, sag: () => "Ein Korb voller Äpfel." },
    kistchen: { z: "boden", w: 12, h: 9, d: (x, y) => { r(x, y - 9, 12, 9, "#a8743f"); r(x, y - 9, 12, 1, "#c8955a"); r(x, y - 5, 12, 1, "#8a5a32"); r(x + 5, y - 9, 2, 9, "#8a5a32"); }, sag: () => "Eine Kiste. Was ist da wohl drin?" },
    stiefel: { z: "boden", w: 12, h: 8, d: (x, y) => { for (const d of [0, 6]){ r(x + d, y - 8, 4, 6, "#3e6a3a"); r(x + d, y - 3, 6, 3, "#3e6a3a"); r(x + d, y - 8, 4, 1, "#5a8a5a"); r(x + d, y - 1, 6, 1, "#2a4a28"); } }, sag: () => "Gummistiefel. Die sind voll Dreck!" },
    wollkorb: { z: "boden", w: 14, h: 10, d: (x, y) => { kr(x + 4, y - 7, 3, "#e86aa0"); kr(x + 9, y - 8, 3, "#4a9ad8"); r(x + 9, y - 11, 1, 3, "#c8c8c0"); r(x, y - 6, 14, 6, "#c8a060"); for (let k = 1; k < 14; k += 3) r(x + k, y - 6, 1, 6, "#a8803a"); }, sag: () => "Wollknäuel in allen Farben." },
    buchstapel: { z: "boden", w: 12, h: 10, d: (x, y) => { const f = ["#3e6ab0", "#d83a2e", "#4a9a3a", "#f0c040"]; for (let k = 0; k < 4; k++){ const o = (k % 2) * 2; r(x + o, y - 3 - k * 2.5 | 0, 10, 2, f[k]); r(x + o + 9, y - 3 - k * 2.5 | 0, 1, 2, "#f8f0dc"); } }, sag: () => "Ein Stapel Bücher zum Lesen." },
    ball: { z: "boden", w: 7, h: 7, d: (x, y) => { kr(x + 3, y - 3, 3, "#d83a2e"); r(x + 1, y - 4, 5, 1, "#f8f8f8"); r(x + 2, y - 6, 1, 1, "#f8a0a0"); }, sag: () => "Hopp, der Ball rollt!" },
    holzscheite: { z: "boden", w: 16, h: 7, d: (x, y) => { for (let k = 0; k < 3; k++){ r(x + k * 2, y - 2 - k * 2, 12, 2, "#8a5a32"); r(x + k * 2 + 11, y - 2 - k * 2, 2, 2, "#e0c08a"); } }, sag: () => "Holz für den Ofen." },
    flaschen: { z: "boden", w: 12, h: 12, d: (x, y) => { for (let k = 0; k < 3; k++){ const f = ["#4a9a6a", "#8a3a5a", "#3e6ab0"][k]; r(x + k * 4, y - 9, 3, 9, f); r(x + k * 4 + 1, y - 12, 1, 3, f); r(x + k * 4, y - 7, 1, 3, "#ffffff40"); } }, sag: () => "Leere Flaschen fürs Recycling." },
    steine: { z: "boden", w: 12, h: 5, d: (x, y) => { ov(x + 3, y - 2, 3, 2, "#8a8a94"); ov(x + 8, y - 2, 3, 2, "#a4a4ae"); ov(x + 6, y - 4, 2, 1, "#74747e"); }, sag: () => "Ein paar Steine. Einer glänzt ein wenig." },
    topf: { z: "boden", w: 12, h: 10, d: (x, y) => { r(x + 1, y - 7, 10, 7, "#5a5a64"); r(x, y - 8, 12, 2, "#7a7a84"); r(x - 1, y - 6, 2, 1, "#3a3a44"); r(x + 11, y - 6, 2, 1, "#3a3a44"); li(x + 7, y - 7, x + 11, y - 12, "#a8743f"); }, sag: () => "Ein Suppentopf mit Kelle." },
    holzpferd: { z: "boden", w: 16, h: 13, d: (x, y) => { ov(x + 8, y - 1, 8, 2, "#8a5a32"); r(x + 3, y - 9, 9, 4, "#d83a2e"); r(x + 11, y - 13, 4, 6, "#d83a2e"); r(x + 13, y - 12, 1, 1, K); r(x + 10, y - 13, 2, 4, "#f0c040"); r(x + 4, y - 5, 2, 4, "#a83a2e"); r(x + 10, y - 5, 2, 4, "#a83a2e"); r(x + 2, y - 9, 2, 3, "#f0c040"); }, sag: () => "Ein Schaukelpferd! Hü-hott!" },
    schubkarre: { z: "boden", w: 24, h: 12, d: (x, y) => { r(x + 4, y - 11, 14, 6, "#4a8a3a"); r(x + 4, y - 11, 14, 1, "#6aba5a"); li(x + 18, y - 8, x + 23, y - 5, "#8a5a32"); r(x + 6, y - 5, 2, 5, "#6a4228"); kr(x + 4, y - 3, 3, "#3a3a44"); kr(x + 4, y - 3, 1, "#a4a4ae"); r(x + 5, y - 13, 6, 2, "#c8a048"); }, sag: () => "Mit der Schubkarre geht alles schneller." },
    heuballen: { z: "boden", w: 18, h: 11, d: (x, y) => { r(x, y - 11, 18, 11, "#d8b850"); r(x, y - 11, 18, 2, "#e8c860"); r(x + 5, y - 11, 1, 11, "#a8803a"); r(x + 12, y - 11, 1, 11, "#a8803a"); for (let k = 0; k < 8; k++) r(x + Math.floor(hsh(k, x) * 16), y - 9 + Math.floor(hsh(x, k) * 8), 2, 1, "#f0d890"); }, sag: () => "Ein Heuballen. Es kitzelt in der Nase." },
    mehlsack: { z: "boden", w: 12, h: 13, d: (x, y) => { ov(x + 6, y - 5, 6, 5, "#e8e0c8"); r(x + 3, y - 12, 6, 4, "#e8e0c8"); r(x + 3, y - 9, 6, 1, "#a8803a"); r(x + 4, y - 6, 4, 2, "#c8b890"); }, sag: () => "Ein Sack Mehl. Hatschi!" },
    kerzenstummel: { z: "boden", w: 6, h: 8, d: (x, y) => { r(x, y - 1, 6, 1, "#a4a4ae"); r(x + 1, y - 6, 4, 5, "#f8f0dc"); r(x + 2, y - 7, 1, 1, K); }, a: (x, y, t) => { schein(x + 2, y - 8, 9, .25); r(x + 2, y - 9 - (Math.floor(t / 140) % 2), 1, 2, "#f8a020"); r(x + 2, y - 8, 1, 1, "#fff0a0"); }, sag: () => "Eine kleine Kerze brennt." },
    pinsel: { z: "boden", w: 10, h: 10, d: (x, y) => { r(x + 1, y - 6, 8, 6, "#e8f4f8"); r(x + 1, y - 6, 8, 1, "#ffffff"); r(x + 2, y - 4, 6, 3, "#3e6ab0"); r(x + 3, y - 10, 1, 5, "#a8743f"); r(x + 6, y - 9, 1, 4, "#c8703a"); }, sag: () => "Pinsel in einem Wasserglas." },
    kissen: { z: "boden", w: 14, h: 6, d: (x, y, v) => { const f = v < .5 ? "#e86aa0" : "#4a9ad8"; ov(x + 7, y - 3, 7, 3, f); r(x + 3, y - 4, 8, 1, "#ffffff40"); }, sag: () => "Ein weiches Kissen." },
    reifen: { z: "boden", w: 12, h: 12, d: (x, y) => { kr(x + 6, y - 6, 5, "#3a3a44"); kr(x + 6, y - 6, 3, "#5a5a64"); kr(x + 6, y - 6, 1, "#a4a4ae"); }, sag: () => "Ein Ersatzreifen." },
    /* liegt flach am Boden */
    mehlfleck: { z: "flach", w: 20, h: 8, d: (x, y) => { for (let k = 0; k < 40; k++) r(x + Math.floor(hsh(k, x) * 20), y - 8 + Math.floor(hsh(x, k + 3) * 8), 1, 1, "#ffffffaa"); ov(x + 8, y - 4, 5, 2, "#ffffff80"); r(x + 12, y - 3, 2, 1, "#c8b890"); }, sag: () => "Hier ist Mehl verschüttet. Und eine Fussspur!" },
    pfuetze: { z: "flach", w: 18, h: 6, d: (x, y) => { ov(x + 9, y - 3, 8, 2, "#6ac8f0a0"); r(x + 5, y - 4, 4, 1, "#e8f8ffb0"); }, a: (x, y, t) => { if (Math.floor(t / 1800) % 3 === 0){ const k = (t % 1800) / 300; I().oval(g, x + 9, y - 3, Math.round(k), Math.max(1, Math.round(k / 3)), "#b8e8f860"); } }, sag: () => "Vorsicht, nass! Rutschgefahr." },
    stroh: { z: "flach", w: 22, h: 8, d: (x, y) => { for (let k = 0; k < 26; k++) r(x + Math.floor(hsh(k, x) * 20), y - 8 + Math.floor(hsh(x, k) * 8), 2 + Math.floor(hsh(k, 7) * 3), 1, hsh(k, 9) < .5 ? "#e8c860" : "#c8a048"); }, sag: () => "Überall liegt Stroh." },
    spaene: { z: "flach", w: 22, h: 8, d: (x, y) => { for (let k = 0; k < 22; k++){ const sx = x + Math.floor(hsh(k, x) * 20), sy = y - 8 + Math.floor(hsh(x, k) * 8); r(sx, sy, 2, 1, "#e8c890"); r(sx + 1, sy + 1, 1, 1, "#c8955a"); } }, sag: () => "Holzspäne. Hier wird fleissig gearbeitet." },
    blaetter: { z: "flach", w: 20, h: 8, d: (x, y) => { for (let k = 0; k < 9; k++) r(x + Math.floor(hsh(k, x) * 18), y - 8 + Math.floor(hsh(x, k) * 7), 2, 2, ["#4a9a3a", "#8ac040", "#c8a040"][k % 3]); }, sag: () => "Ein paar Blätter sind heruntergefallen." },
    laeufer: { z: "flach", w: 40, h: 12, d: (x, y, v, th, s) => { const f = s.teppich || (v < .5 ? "#8a3a2a" : "#3e6a52"); r(x, y - 12, 40, 12, f); r(x + 2, y - 10, 36, 8, "#f0d8a0"); r(x + 3, y - 9, 34, 6, f); for (let k = 6; k < 34; k += 6) r(x + k, y - 7, 2, 2, "#f0d8a0"); for (let k = 0; k < 12; k += 2){ r(x - 2, y - 12 + k, 2, 1, "#f0d8a0"); r(x + 40, y - 12 + k, 2, 1, "#f0d8a0"); } }, sag: () => "Ein gemütlicher Teppich." },
    spuren: { z: "flach", w: 34, h: 8, d: (x, y) => { for (let k = 0; k < 5; k++){ const fx = x + k * 7, fy = y - 3 - (k % 2) * 4; r(fx, fy, 2, 3, "#00000030"); r(fx + 2, fy - 1, 1, 1, "#00000030"); } }, sag: () => "Kleine Fussspuren. Wer war das?" },
    konfetti: { z: "flach", w: 26, h: 10, d: (x, y) => { const f = ["#d83a2e", "#f0c040", "#3e6ab0", "#4a9a3a", "#e86aa0"]; for (let k = 0; k < 24; k++) r(x + Math.floor(hsh(k, x) * 26), y - 10 + Math.floor(hsh(x, k) * 10), 1, 1, f[k % 5]); }, sag: () => "Konfetti vom letzten Fest!" },
    kreide: { z: "flach", w: 16, h: 6, d: (x, y) => { r(x, y - 3, 4, 1, "#f8f8f8"); r(x + 6, y - 5, 3, 1, "#f0c040"); r(x + 11, y - 2, 4, 1, "#e86aa0"); for (let k = 0; k < 6; k++) r(x + Math.floor(hsh(k, x) * 15), y - 6 + Math.floor(hsh(x, k) * 6), 1, 1, "#ffffff60"); }, sag: () => "Kreidestücke, vom Pult gefallen." }
  };

  /* ---------- Geheimnisse ---------- */
  const FUND = {
    murmel: ["eine Murmel", (x, y) => { kr(x, y - 2, 2, "#3e8ad0"); r(x - 1, y - 3, 1, 1, "#e8f8ff"); r(x + 1, y - 1, 1, 1, "#f0c040"); }],
    knopf: ["einen Knopf", (x, y) => { kr(x, y - 2, 2, "#d83a2e"); r(x - 1, y - 2, 1, 1, K); r(x + 1, y - 2, 1, 1, K); }],
    feder: ["eine Feder", (x, y) => { li(x - 3, y, x + 3, y - 3, "#f8f8f8"); r(x - 1, y - 2, 3, 1, "#d8d8e0"); r(x + 2, y - 3, 1, 1, "#a4a4ae"); }],
    kiesel: ["einen Kiesel mit Loch", (x, y) => { ov(x, y - 2, 3, 2, "#a4a4ae"); r(x, y - 2, 1, 1, "#5a5a64"); r(x - 2, y - 3, 1, 1, "#d8d8e0"); }],
    schluessel: ["einen alten Schlüssel", (x, y) => { kr(x - 2, y - 2, 1, "#c89020"); r(x - 1, y - 2, 5, 1, "#c89020"); r(x + 2, y - 1, 1, 1, "#c89020"); r(x + 4, y - 1, 1, 1, "#c89020"); }],
    muschel: ["eine Muschel", (x, y) => { ov(x, y - 2, 3, 2, "#f8d0c0"); for (const d of [-2, 0, 2]) r(x + d, y - 3, 1, 2, "#e0a090"); }],
    hufeisen: ["ein Hufeisen", (x, y) => { r(x - 3, y - 4, 1, 4, "#7a7a84"); r(x + 3, y - 4, 1, 4, "#7a7a84"); r(x - 2, y - 5, 5, 1, "#7a7a84"); r(x - 2, y - 5, 2, 1, "#a4a4ae"); }],
    radiergummi: ["einen Radiergummi", (x, y) => { r(x - 2, y - 3, 5, 3, "#f8a0b0"); r(x + 1, y - 3, 2, 3, "#3e6ab0"); }],
    kastanie: ["eine Kastanie", (x, y) => { kr(x, y - 2, 2, "#8a4a2a"); r(x - 1, y - 3, 2, 1, "#c87a4a"); r(x - 1, y - 1, 3, 1, "#e0c890"); }],
    schneckenhaus: ["ein Schneckenhaus", (x, y) => { kr(x, y - 2, 2, "#e0b070"); r(x, y - 2, 1, 1, "#8a5a32"); r(x - 1, y - 3, 1, 1, "#8a5a32"); }],
    glasperle: ["eine Glasperle", (x, y) => { kr(x, y - 2, 1, "#4ae0c0"); r(x - 1, y - 3, 1, 1, "#ffffff"); }],
    zahnrad: ["ein kleines Zahnrad", (x, y) => { kr(x, y - 2, 2, "#a4a4ae"); r(x, y - 2, 1, 1, "#3a3a44"); for (const [a, b] of [[0, -3], [0, 3], [-3, 0], [3, 0]]) r(x + a, y - 2 + b, 1, 1, "#a4a4ae"); }],
    stern: ["einen Glitzerstern", (x, y) => { r(x, y - 4, 1, 5, "#f0c040"); r(x - 2, y - 2, 5, 1, "#f0c040"); r(x - 1, y - 3, 3, 3, "#f8e070"); }],
    stein: ["einen Kristall", (x, y) => { r(x - 1, y - 4, 3, 4, "#a8d8f0"); r(x, y - 5, 1, 1, "#e8f8ff"); r(x - 1, y - 4, 1, 2, "#ffffff"); }]
  };
  const TIERTEXT = { katze: ["Katze", "Miau! Die Katze ist aufgewacht."], maus: ["Maus", "Huch, eine kleine Maus!"], vogel: ["Spatz", "Ein Spatz sitzt am Fenster."], spinne: ["Spinne", "Eine kleine Spinne im Netz."], fliege: ["Fliege", "Bsss, eine Fliege!"] };

  /* ---------- Raum-Themen ---------- */
  const T0 = { bilder: ["berg", "steinbock", "kuh", "sonne", "karte", "blume"], haken: ["jacke", "tasche", "schal", "rucksack"], reg: "glas", decke: [], wand: ["bild", "wandlampe", "riss", "regalchen"], fuss: ["besen", "kistenstapel"], boden: ["eimer", "schemel", "kistchen"], flach: ["spuren"], fund: ["murmel", "knopf", "feder", "kiesel"], tiere: ["katze", "maus", "spinne"], balken: 0 };
  const T = (o) => ({ ...T0, ...o });
  const RUST = { balken: 1, wand: ["haken", "bild", "riss", "regalchen"], decke: ["laterne", "kraeuter"], fuss: ["besen", "mauseloch", "kistenstapel"], tiere: ["katze", "maus", "spinne"] };
  const SAUBER = { wand: ["pinnwand", "urkunde", "regalchen", "wandlampe"], fuss: ["schirm", "mauseloch"], boden: ["kistchen", "flaschen"], flach: [], tiere: ["maus", "vogel", "spinne"] };
  const THEMA = {
    stall: T({ ...RUST, haken: ["mistgabel", "rechen", "halfter", "eimer", "seil"], bilder: ["kuh", "pferd", "berg"], decke: ["laterne"], wand: ["haken", "haken", "riss"], fuss: ["besen", "mauseloch", "leiter"], boden: ["eimer", "milchkanne", "schubkarre", "heuballen"], flach: ["stroh", "pfuetze"], fund: ["hufeisen", "feder", "kastanie"], tiere: ["katze", "maus", "spinne", "fliege"] }),
    futter: T({ ...RUST, haken: ["mistgabel", "rechen", "eimer"], wand: ["haken", "bild", "riss"], boden: ["eimer", "heuballen", "schubkarre", "mehlsack"], flach: ["stroh"], fund: ["hufeisen", "kastanie"], tiere: ["katze", "maus", "fliege"] }),
    lager: T({ ...RUST, haken: ["seil", "rechen", "korb", "lappen"], wand: ["haken", "riss", "bild"], boden: ["heuballen", "kistchen", "apfelkorb", "schubkarre"], flach: ["stroh", "spuren"], fund: ["kastanie", "hufeisen", "schluessel"], tiere: ["katze", "maus", "spinne"] }),
    backstube: T({ ...RUST, balken: 0, haken: ["schuerze", "kelle", "sieb", "pfanne"], bilder: ["brot", "apfel", "blume"], decke: ["kraeuter", "zwiebeln"], wand: ["haken", "bild", "tellerbord"], fuss: ["besen", "mauseloch"], boden: ["mehlsack", "holzscheite", "schemel"], flach: ["mehlfleck"], fund: ["knopf", "murmel"], tiere: ["katze", "maus", "fliege"] }),
    muehle: T({ ...RUST, haken: ["seil", "sieb", "korb", "lappen"], bilder: ["berg", "karte"], wand: ["haken", "riss", "bild"], boden: ["mehlsack", "kistchen", "eimer"], flach: ["mehlfleck", "spuren"], fund: ["zahnrad", "kastanie"], tiere: ["katze", "maus", "spinne"] }),
    werkstatt: T({ ...RUST, haken: ["hammer", "saege", "zange", "schuerze"], reg: "flasche", decke: ["laterne"], wand: ["haken", "haken", "pinnwand", "riss"], fuss: ["besen", "leiter", "mauseloch"], boden: ["holzscheite", "kistchen", "eimer"], flach: ["spaene"], fund: ["zahnrad", "schluessel", "knopf"], tiere: ["katze", "maus", "spinne"] }),
    schnitzerei: T({ ...RUST, haken: ["hammer", "saege", "schuerze"], wand: ["haken", "bild", "regalchen"], boden: ["holzscheite", "kistchen", "schemel"], flach: ["spaene"], fund: ["zahnrad", "kastanie"] }),
    seilerei: T({ ...RUST, haken: ["seil", "seil", "korb", "netz"], wand: ["haken", "haken", "riss"], boden: ["kistchen", "wollkorb", "schemel"], flach: ["spaene"], fund: ["knopf", "kiesel"] }),
    spinnerei: T({ ...RUST, haken: ["schal", "korb", "seil", "schuerze"], reg: "glas", wand: ["haken", "bild", "regalchen"], decke: ["kraeuter"], boden: ["wollkorb", "schemel", "kissen"], flach: ["laeufer"], fund: ["knopf", "glasperle"] }),
    schneiderei: T({ haken: ["schal", "jacke", "kostuem", "mantel"], wand: ["haken", "spiegel", "bild", "regalchen"], fuss: ["schirm", "mauseloch"], boden: ["wollkorb", "kissen", "schemel"], flach: ["laeufer"], fund: ["knopf", "glasperle", "radiergummi"], tiere: ["katze", "maus", "spinne"] }),
    oelmuehle: T({ ...RUST, haken: ["seil", "lappen", "sieb"], boden: ["mehlsack", "flaschen", "kistchen"], flach: ["pfuetze", "spuren"], fund: ["kastanie", "kiesel"] }),
    presse: T({ ...RUST, haken: ["korb", "lappen", "sieb", "schuerze"], bilder: ["apfel", "blume", "berg"], boden: ["apfelkorb", "flaschen", "eimer"], flach: ["blaetter", "pfuetze"], fund: ["kastanie", "kiesel"] }),
    imkerei: T({ ...RUST, haken: ["schuerze", "korb", "lappen"], bilder: ["biene", "blume", "sonne"], decke: ["kraeuter"], boden: ["eimer", "kistchen", "schemel"], flach: ["blaetter"], fund: ["feder", "schneckenhaus"], tiere: ["katze", "maus", "spinne"] }),
    ziegelei: T({ ...RUST, haken: ["schuerze", "kelle", "eimer"], decke: ["laterne"], boden: ["steine", "eimer", "schubkarre"], flach: ["spuren", "pfuetze"], fund: ["kiesel", "stein"] }),
    kerzen: T({ ...RUST, haken: ["schuerze", "kelle", "korb"], bilder: ["mond", "biene", "blume"], decke: ["laterne", "kraeuter"], boden: ["kerzenstummel", "kistchen", "schemel"], flach: ["laeufer"], fund: ["glasperle", "knopf"] }),
    schmiede: T({ ...RUST, haken: ["zange", "hammer", "schuerze"], wand: ["haken", "haken", "riss"], decke: ["laterne"], boden: ["eimer", "holzscheite", "steine"], flach: ["spuren"], fund: ["hufeisen", "zahnrad", "schluessel"], tiere: ["katze", "maus", "spinne"] }),
    glaserei: T({ ...RUST, haken: ["zange", "schuerze", "lappen"], reg: "flasche", wand: ["haken", "regalchen", "riss"], boden: ["flaschen", "kistchen", "eimer"], flach: ["spuren"], fund: ["glasperle", "stein"] }),
    fischer: T({ ...RUST, haken: ["netz", "seil", "eimer", "rucksack"], bilder: ["fisch", "segel", "berg"], decke: ["laterne"], wand: ["haken", "bild", "regalchen"], boden: ["eimer", "stiefel", "kistchen"], flach: ["pfuetze"], fund: ["muschel", "kiesel", "schneckenhaus"], tiere: ["katze", "maus", "vogel"] }),
    gaststube: T({ ...RUST, haken: ["jacke", "schal", "rucksack"], bilder: ["berg", "steinbock", "kuh"], decke: ["laterne", "zwiebeln"], wand: ["tellerbord", "menutafel", "bild", "wanduhr2"], fuss: ["schirm", "mauseloch"], boden: ["holzscheite", "apfelkorb", "schemel"], flach: ["laeufer"], fund: ["knopf", "murmel", "schluessel"], tiere: ["katze", "maus", "vogel"] }),
    cafe: T({ bilder: ["apfel", "blume", "brot"], wand: ["menutafel", "tellerbord", "bild", "spiegel"], decke: ["girlande"], fuss: ["schirm", "mauseloch"], boden: ["apfelkorb", "kistchen", "schemel"], flach: [], fund: ["knopf", "murmel"], tiere: ["katze", "vogel", "maus"] }),
    einmach: T({ ...SAUBER, bilder: ["apfel", "blume"], wand: ["tellerbord", "regalchen", "bild"], decke: ["kraeuter", "zwiebeln"], boden: ["apfelkorb", "kistchen", "eimer"], fund: ["knopf", "kastanie"], tiere: ["katze", "maus", "fliege"] }),
    kaeserei: T({ ...SAUBER, haken: ["schuerze", "kelle", "sieb", "lappen"], bilder: ["kuh", "berg"], wand: ["haken", "bild", "urkunde"], boden: ["milchkanne", "eimer", "kistchen"], flach: ["pfuetze"], fund: ["knopf", "kiesel"], tiere: ["katze", "maus", "spinne"] }),
    laden: T({ bilder: ["kuh", "apfel", "berg"], wand: ["menutafel", "bild", "regalchen", "wandlampe"], reg: "glas", fuss: ["schirm", "kistenstapel", "mauseloch"], boden: ["apfelkorb", "kistchen", "milchkanne"], flach: ["spuren"], fund: ["knopf", "murmel", "schluessel"], tiere: ["katze", "maus", "vogel"] }),
    glas: T({ bilder: [], wand: [], decke: [], haken: ["rechen"], fuss: ["leiter"], boden: ["giesskanne", "eimer", "schubkarre", "steine"], flach: ["blaetter", "pfuetze"], fund: ["schneckenhaus", "kastanie", "feder"], tiere: ["vogel", "fliege", "spinne"] }),
    schule: T({ ...SAUBER, bilder: ["kind", "karte", "sonne"], reg: "buch", wand: ["zeichnung", "zeichnung", "pinnwand", "regalchen"], fuss: ["schirm", "mauseloch"], boden: ["buchstapel", "ball", "kistchen"], flach: ["kreide", "spuren"], fund: ["radiergummi", "murmel", "knopf"], tiere: ["maus", "spinne", "vogel"] }),
    bibliothek: T({ reg: "buch", bilder: ["karte", "berg", "mond"], wand: ["bild", "wandlampe", "wanduhr2", "spiegel"], decke: [], fuss: ["leiter", "mauseloch"], boden: ["buchstapel", "buchstapel", "schemel"], flach: [], fund: ["feder", "schluessel", "glasperle"], tiere: ["katze", "maus", "spinne"] }),
    post: T({ ...SAUBER, haken: ["tasche", "jacke", "rucksack"], bilder: ["karte", "segel", "berg"], wand: ["pinnwand", "haken", "bild", "schluesselbrett"], boden: ["kistchen", "buchstapel"], flach: ["spuren"], fund: ["knopf", "schluessel", "stern"], tiere: ["katze", "maus", "vogel"] }),
    museum: T({ bilder: ["steinbock", "karte", "berg", "mond"], wand: ["wandteppich", "bild", "urkunde", "wandlampe"], fuss: ["mauseloch"], boden: ["steine"], flach: ["laeufer"], fund: ["muschel", "stein", "schluessel"], tiere: ["maus", "spinne", "vogel"] }),
    turm: T({ ...RUST, haken: ["seil", "rucksack", "schal"], bilder: ["berg", "karte", "mond"], decke: ["laterne"], wand: ["bild", "riss", "haken"], boden: ["kistchen", "eimer"], flach: ["spuren"], fund: ["feder", "kiesel", "zahnrad"], tiere: ["spinne", "vogel", "maus"] }),
    stern: T({ bilder: ["mond", "rakete"], wand: ["bild", "urkunde", "wandlampe"], fuss: ["mauseloch"], boden: ["buchstapel", "kissen"], flach: [], fund: ["stern", "stein", "glasperle"], tiere: ["katze", "maus", "spinne"] }),
    praxis: T({ ...SAUBER, haken: ["mantel", "stethoskop", "tasche"], bilder: ["kuh", "pferd", "sonne"], wand: ["haken", "urkunde", "pinnwand", "bild"], boden: ["kistchen", "eimer"], fund: ["knopf", "feder"], tiere: ["maus", "spinne", "vogel"] }),
    apotheke: T({ ...SAUBER, reg: "flasche", wand: ["regalchen", "urkunde", "bild"], decke: ["kraeuter", "kraeuter"], bilder: ["blume", "biene"], boden: ["kistchen", "flaschen"], fund: ["glasperle", "knopf"], tiere: ["katze", "maus", "spinne"] }),
    labor: T({ ...SAUBER, haken: ["mantel", "schuerze"], reg: "flasche", wand: ["haken", "pinnwand", "urkunde", "regalchen"], bilder: ["rakete", "mond"], boden: ["kistchen", "flaschen"], flach: [], fund: ["zahnrad", "glasperle", "stein"], tiere: ["maus", "spinne", "fliege"] }),
    kontrolle: T({ ...SAUBER, haken: ["kopfhoerer", "jacke"], bilder: ["rakete", "mond"], wand: ["bild", "pinnwand", "urkunde"], boden: ["kistchen"], flach: [], fund: ["zahnrad", "stern", "stein"], tiere: ["maus", "spinne"] }),
    musik: T({ haken: ["geige", "geige", "schal"], bilder: ["noten", "noten", "mond"], wand: ["haken", "bild", "urkunde", "wandlampe"], fuss: ["mauseloch", "schirm"], boden: ["schemel", "buchstapel", "kissen"], flach: ["laeufer"], fund: ["knopf", "glasperle"], tiere: ["katze", "maus", "vogel"] }),
    halle: T({ ...RUST, balken: 0, haken: ["helm", "helm", "jacke", "seil"], wand: ["haken", "haken", "pinnwand", "urkunde"], decke: [], fuss: ["leiter", "mauseloch"], boden: ["eimer", "stiefel", "schubkarre"], flach: ["pfuetze"], fund: ["schluessel", "zahnrad"], tiere: ["katze", "maus", "spinne"] }),
    turnhalle: T({ haken: ["rucksack", "schal", "jacke"], wand: ["wimpel", "wimpel", "urkunde"], fuss: ["mauseloch"], boden: ["ball", "ball", "kistchen"], flach: [], fund: ["knopf", "murmel"], tiere: ["maus", "vogel", "spinne"] }),
    bad: T({ haken: ["badetuch", "badetuch", "schal"], wand: ["haken", "urkunde", "spiegel"], fuss: ["mauseloch"], boden: ["ball", "eimer"], flach: ["pfuetze", "pfuetze"], fund: ["muschel", "glasperle"], tiere: ["vogel", "spinne", "maus"] }),
    kinder: T({ bilder: ["kind", "sonne", "kuh"], reg: "pflanze", wand: ["zeichnung", "zeichnung", "zeichnung", "regalchen"], decke: ["mobile", "girlande"], fuss: ["mauseloch"], boden: ["holzpferd", "ball", "kissen", "buchstapel"], flach: ["konfetti", "kreide"], fund: ["murmel", "stern", "kastanie"], tiere: ["katze", "maus", "vogel"] }),
    theater: T({ wand: ["urkunde", "wandlampe"], decke: [], fuss: ["mauseloch"], boden: ["kistchen"], flach: ["konfetti"], fund: ["knopf", "stern", "glasperle"], tiere: ["maus", "spinne"] }),
    kino: T({ wand: ["wandlampe"], decke: [], fuss: ["mauseloch"], boden: [], flach: ["spuren"], fund: ["knopf", "glasperle"], tiere: ["maus", "spinne"] }),
    zirkus: T({ wand: [], decke: ["girlande", "girlande"], fuss: [], boden: ["ball", "kistchen", "eimer"], flach: ["konfetti", "spuren"], fund: ["stern", "knopf", "feder"], tiere: ["katze", "vogel", "maus"] }),
    hotel: T({ haken: ["jacke", "mantel", "schal"], bilder: ["berg", "segel", "blume"], wand: ["schluesselbrett", "bild", "spiegel", "wandlampe"], fuss: ["schirm", "mauseloch"], boden: ["kissen", "kistchen"], flach: ["laeufer"], fund: ["schluessel", "knopf", "glasperle"], tiere: ["katze", "maus", "vogel"] }),
    burg: T({ ...RUST, balken: 1, bilder: ["steinbock", "berg", "karte"], wand: ["wandteppich", "wandteppich", "bild", "riss"], decke: ["laterne"], fuss: ["mauseloch"], boden: ["holzscheite", "kistchen", "steine"], flach: ["laeufer", "spuren"], fund: ["schluessel", "stein", "stern"], tiere: ["katze", "maus", "spinne"] }),
    saal: T({ bilder: ["berg", "steinbock", "karte", "sonne"], wand: ["bild", "urkunde", "wandlampe", "pinnwand"], fuss: ["schirm", "mauseloch"], boden: ["kistchen", "buchstapel"], flach: ["laeufer"], fund: ["schluessel", "knopf", "murmel"], tiere: ["katze", "maus", "vogel"] }),
    wohn: T({ ...RUST, haken: ["jacke", "schal", "tasche", "rucksack"], bilder: ["berg", "kuh", "blume", "kind"], wand: ["tellerbord", "bild", "haken", "spiegel"], decke: ["kraeuter", "zwiebeln"], fuss: ["schirm", "besen", "mauseloch"], boden: ["apfelkorb", "wollkorb", "schemel", "kissen"], flach: ["laeufer"], fund: ["knopf", "murmel", "kastanie"], tiere: ["katze", "maus", "vogel"] }),
    atelier: T({ bilder: ["blume", "berg", "sonne", "kind"], wand: ["zeichnung", "bild", "pinnwand"], fuss: ["leiter", "mauseloch"], boden: ["pinsel", "pinsel", "kistchen", "schemel"], flach: ["konfetti"], fund: ["knopf", "glasperle", "radiergummi"], tiere: ["katze", "maus", "vogel"] })
  };
  const thema = raum => THEMA[raum] || THEMA.saal;

  /* ---------- Speicher: was dieses Gerät schon entdeckt hat ---------- */
  let gefunden = null;
  const laden = () => { if (gefunden) return gefunden; try { gefunden = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { gefunden = {}; } return gefunden; };
  const merken = k => { laden()[k] = 1; try { localStorage.setItem(KEY, JSON.stringify(gefunden)); } catch {} };

  /* ---------- Plan: wo was hinkommt (einmal pro Raumbesuch, sobald die Möbel stehen) ---------- */
  function planen(O){
    const raum = O.z.raum, th = thema(raum), s = (IN()._det.STIL[raum] || IN()._det.STIL.saal), seed = strHash(O.p.id + "|" + O.def.id + "|" + raum), stufe = O.b.stufe || 1;
    const besetzt = [], P = { teile: [], tiere: [], geheim: [], seed };
    const frei = (x, y, w, h) => x >= 6 && x + w <= W - 6 && y >= 0 && y + h <= H - 6 && !besetzt.some(b => x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]);
    const nimm = (x, y, w, h, pad = 2) => besetzt.push([x - pad, y - pad, w + pad * 2, h + pad * 2]);
    for (const bx of [...O.boxen, ...O.dinge]) if (bx && bx.r) nimm(...bx.r, 3);
    for (const [f, wx, wy, ww] of O.auf.wand){ const rr = f === "fenster" ? [wx - 7, wy - 4, 38, 28] : f === "regal" ? [wx, wy - 12, ww, 20] : f === "bild" ? [wx - 1, wy - 1, 18, 14] : f === "uhr" ? [wx - 7, wy - 7, 14, 14] : f === "lampe" ? [wx - 6, 0, 13, wy + 8] : null; if (rr) nimm(...rr, 2); }
    nimm(O.wer.x - 9, O.wer.y - 22, 18, 26, 0); nimm(100, H - 30, 56, 30, 0); nimm(96, 0, 64, 9, 0);
    const fenster = O.auf.wand.filter(w => w[0] === "fenster");
    const setze = (name, v) => { const k = B[name]; if (!k) return false; const n = P.teile.length;
      const kand = [];
      if (k.z === "wand") for (let x = 8; x <= W - 8 - k.w; x += 3) for (const y of [6, 10, 14, 18, 22]) if (y + k.h <= WU - 1) kand.push([x, y]);
      if (k.z === "decke") for (let x = 8; x <= W - 8 - k.w; x += 3) kand.push([x, th.balken ? 4 : 0]);
      if (k.z === "fuss") for (let x = 8; x <= W - 8 - k.w; x += 3) kand.push([x, k.maus ? BY + 1 : BY + 5]);
      if (k.z === "boden" || k.z === "flach") for (let x = 10; x <= W - 10 - k.w; x += 4) for (let y = BY + 14 + k.h; y <= H - 9; y += 4) kand.push([x, y]);
      const ord = kand.map((c, i) => [hsh(seed + n * 31, i), c]).sort((a, b) => a[0] - b[0]);
      for (const [, [x, y]] of ord){ const top = k.z === "wand" || k.z === "decke" ? y : y - k.h; if (k.z === "flach" ? !frei(x, top, k.w, k.h) : !frei(x, top, k.w, k.h)) continue;
        if (k.z !== "flach") nimm(x, top, k.w, k.h, k.z === "boden" ? 4 : 2); else nimm(x, top, k.w, k.h, 0);
        P.teile.push({ name, x, y, v, r: [x, top, k.w, k.h], s: {} }); return true; }
      return false; };
    /* Mehr Kleinigkeiten mit höherer Stufe */
    const mehr = Math.min(3, Math.floor((stufe - 1) / 3));
    th.decke.forEach((n, i) => setze(n, hsh(seed, 50 + i)));
    const viele = (l, n) => l.length ? Array.from({ length: n }, (_, i) => l[i % l.length]) : [];
    viele(th.wand, Math.min(th.wand.length + 1, 3 + mehr)).forEach((n, i) => setze(n, hsh(seed, 60 + i)));
    th.fuss.forEach((n, i) => setze(n, hsh(seed, 70 + i)));
    th.flach.forEach((n, i) => setze(n, hsh(seed, 80 + i)));
    viele(th.boden, Math.min(th.boden.length + 2, 3 + mehr)).forEach((n, i) => setze(n, hsh(seed, 90 + i)));
    /* Tiere und Geheimnisse: 4 pro Raum */
    const loch = P.teile.find(t => B[t.name].maus);
    for (const art of th.tiere){
      if (P.geheim.length >= 3) break;
      if (art === "katze") setzeTier("katze", 22, 10);
      else if (art === "maus" && loch){ P.tiere.push({ art: "maus", x: loch.x + 4, y: loch.y, s: { lauf: 0 } }); P.geheim.push({ id: "maus", art: "maus" }); }
      else if (art === "vogel" && fenster.length && O.z.raum !== "stern" && O.z.raum !== "kino"){ const f = fenster[Math.floor(hsh(seed, 7) * fenster.length)]; P.tiere.push({ art: "vogel", x: f[1] + 4 + Math.floor(hsh(seed, 8) * 14), y: f[2] + 20, s: {} }); P.geheim.push({ id: "vogel", art: "vogel" }); }
      else if (art === "spinne"){ const rechts = hsh(seed, 9) < .5 && !besetzt.some(b => b[0] + b[2] > W - 30 && b[1] < 20), x = rechts ? W - 7 : 6; P.tiere.push({ art: "spinne", x, y: 0, rechts, s: { tief: 12 } }); P.geheim.push({ id: "spinne", art: "spinne" }); }
      else if (art === "fliege"){ P.tiere.push({ art: "fliege", x: 40 + Math.floor(hsh(seed, 11) * 170), y: BY + 20 + Math.floor(hsh(seed, 12) * 40), s: {} }); P.geheim.push({ id: "fliege", art: "fliege" }); }
    }
    function setzeTier(art, w, h){ for (let k = 0; k < 400; k++){ const x = 12 + Math.floor(hsh(seed + 5, k) * (W - 24 - w)), y = BY + 22 + Math.floor(hsh(k, seed + 5) * (H - 12 - BY - 22)); if (frei(x, y - h, w, h)){ nimm(x, y - h, w, h, 3); P.tiere.push({ art, x, y, s: { farbe: Math.floor(hsh(seed, 13) * 3) } }); P.geheim.push({ id: art, art }); return true; } } return false; }
    /* Fundsachen: versteckt neben Möbeln, glitzern ab und zu */
    const moebel = [...O.dinge, ...O.boxen].filter(Boolean);
    let fi = 0;
    while (P.geheim.length < 4 && fi < 6){
      const art = th.fund[(Math.floor(hsh(seed, 20 + fi) * th.fund.length) + fi) % th.fund.length]; fi++;
      if (P.geheim.some(gh => gh.art === art)) continue;
      let ok = false;
      for (let k = 0; k < 60 && !ok; k++){ const m = moebel[Math.floor(hsh(seed + fi, k) * moebel.length)]; if (!m) break; const [mx, my, mw, mh] = m.r, x = Math.round(hsh(k, seed) < .5 ? mx - 3 : mx + mw + 3), y = Math.round(my + mh - 1);
        if (y < BY + 8 || y > H - 8 || x < 10 || x > W - 10) continue; if (!frei(x - 3, y - 5, 7, 6)) continue; nimm(x - 3, y - 5, 7, 6, 1); P.geheim.push({ id: "fund-" + art, art, fund: 1, x, y }); ok = true; }
      if (!ok){ for (let k = 0; k < 200 && !ok; k++){ const x = 14 + Math.floor(hsh(seed + 9, k) * (W - 28)), y = BY + 14 + Math.floor(hsh(k, seed + 9) * (H - BY - 24)); if (frei(x - 3, y - 5, 7, 6)){ nimm(x - 3, y - 5, 7, 6, 1); P.geheim.push({ id: "fund-" + art, art, fund: 1, x, y }); ok = true; } } }
    }
    /* statische Ebene */
    const [c, gg] = I().leinwand(W, H); gg.imageSmoothingEnabled = false; const alt = g; g = gg;
    if (th.balken){ r(0, 0, W, 4, "#5e3a22"); r(0, 0, W, 1, "#8a5a32"); r(0, 4, W, 1, "#00000040"); for (let x = 30; x < W; x += 64){ r(x, 4, 3, 4, "#5e3a22"); r(x - 2, 4, 7, 1, "#4a2e1a"); } }
    for (const t of P.teile.filter(t => B[t.name].z === "flach")) t.a = B[t.name].d(t.x, t.y, t.v, th, s);
    for (const t of P.teile.filter(t => B[t.name].z !== "flach")) t.a = B[t.name].d(t.x, t.y, t.v, th, s);
    for (const tt of P.tiere) if (tt.art === "spinne"){ const x = tt.x, rr = tt.rechts ? -1 : 1; for (let k = 0; k < 4; k++){ li(x, k * 4, x + rr * (14 - k * 3), 0, "#ffffff60"); } li(x, 0, x + rr * 12, 12, "#ffffff70"); li(x, 0, x + rr * 6, 16, "#ffffff70"); for (let k = 1; k < 4; k++){ li(x + rr * k * 3, k * 3, x + rr * k * 4, 0, "#ffffff50"); li(x, k * 4, x + rr * k * 3, k * 3, "#ffffff50"); } }
    g = alt; P.bild = c; return P;
  }

  /* ---------- Tiere zeichnen ---------- */
  const KATZE = [["#e8903a", "#c8702a", "#f8f0e0"], ["#8a8a94", "#6a6a74", "#e8e8f0"], ["#3a3a44", "#2a2a32", "#f8f8f8"]];
  function tierZeichnen(tt, t){
    const s = tt.s;
    if (tt.art === "katze"){ const [f, f2, bauch] = KATZE[s.farbe || 0], x = tt.x, y = tt.y, wach = s.wach && t < s.wach;
      r(x + 2, y - 1, 18, 2, "rgba(0,0,0,.2)");
      if (!wach){ const atm = Math.floor(t / 900) % 2; ov(x + 10, y - 4 - atm * .5, 8, 4, f); ov(x + 9, y - 3, 5, 2, bauch); r(x + 3, y - 9, 6, 5, f); r(x + 3, y - 11, 2, 2, f); r(x + 7, y - 11, 2, 2, f); r(x + 4, y - 7, 1, 1, K); r(x + 7, y - 7, 1, 1, K);
        const sw = Math.floor(t / 1500) % 4 === 0 ? 1 : 0; r(x + 17, y - 3 - sw, 4, 2, f2); r(x + 19, y - 5 - sw, 2, 2, f2); r(x + 4, y - 4, 2, 1, f2);
        if (Math.floor(t / 1200) % 3 === 0){ const zz = (t % 1200) / 1200; g.font = "bold 6px sans-serif"; g.fillStyle = "#f8f0dc"; g.fillText("z", x + 2 - zz * 2, y - 13 - zz * 6); } }
      else { const sw = Math.round(Math.sin(t / 160) * 2); r(x + 6, y - 8, 8, 8, f); ov(x + 10, y - 2, 5, 2, f); r(x + 8, y - 6, 4, 5, bauch); r(x + 6, y - 15, 8, 7, f); r(x + 6, y - 17, 2, 2, f); r(x + 12, y - 17, 2, 2, f); r(x + 7, y - 16, 1, 1, "#f0a0a0"); r(x + 12, y - 16, 1, 1, "#f0a0a0");
        const blink = Math.floor(t / 1700) % 6 === 0; r(x + 8, y - 12, 1, blink ? 1 : 2, "#4a9a3a"); r(x + 11, y - 12, 1, blink ? 1 : 2, "#4a9a3a"); r(x + 9, y - 10, 2, 1, "#f0a0a0"); r(x + 14, y - 4, 3, 2, f2); r(x + 16, y - 8 + sw, 2, 5, f2); } }
    else if (tt.art === "maus"){ const x = tt.x, y = tt.y, z = (t / 1000 + (tt.x % 7)) % 9;
      if (s.weg && t < s.weg){ const p = 1 - (s.weg - t) / 1400; if (p < 1){ const mx = x - p * (x - 4); r(mx, y - 3, 5, 3, "#8a8a94"); r(mx - 1, y - 3, 2, 2, "#a4a4ae"); r(mx - 1, y - 4, 1, 1, "#f0a0a0"); r(mx + 5, y - 2, 3, 1, "#f0a0a0"); } return; }
      if (z > 6.5){ const raus = z < 7.3 ? (z - 6.5) / .8 : z > 8.4 ? (9 - z) / .6 : 1, dx = Math.round(raus * 4); r(x - dx, y - 3, 4, 3, "#8a8a94"); r(x - dx - 1, y - 4, 2, 1, "#f0a0a0"); r(x - dx, y - 2, 1, 1, K); r(x - dx - 1, y - 1, 1, 1, "#f0a0a0"); } }
    else if (tt.art === "vogel"){ if (s.weg && t < s.weg + 9000){ const p = (t - s.weg) / 1600; if (p < 1){ const bx = tt.x + p * 50, by = tt.y - p * 40 + Math.sin(p * 20) * 2, fl = Math.floor(t / 80) % 2; r(bx, by, 4, 3, "#8a5a32"); r(bx - 2, by - fl * 2, 3, 1, "#a8743f"); r(bx + 3, by - fl * 2, 3, 1, "#a8743f"); } return; }
      const x = tt.x, y = tt.y, pick = Math.floor(t / 700) % 5 === 0, hop = Math.floor(t / 2300) % 4 === 0 ? -1 : 0; r(x, y - 4 + hop, 5, 4, "#8a5a32"); r(x + 1, y - 3 + hop, 3, 2, "#c8a878"); r(x + 4, y - (pick ? 3 : 6) + hop, 3, 3, "#6a4228"); r(x + 5, y - (pick ? 2 : 5) + hop, 1, 1, K); r(x + 7, y - (pick ? 2 : 5) + hop, 1, 1, "#f0b030"); r(x - 2, y - 3 + hop, 2, 1, "#5e3a22"); r(x + 1, y + hop, 1, 1, "#f0b030"); r(x + 3, y + hop, 1, 1, "#f0b030"); }
    else if (tt.art === "spinne"){ const hoch = s.hoch && t < s.hoch, tief = hoch ? 3 : 10 + Math.round((Math.sin(t / 2200) + 1) * 8), x = tt.x + (tt.rechts ? -5 : 5), y = tief; s.tief = tief;
      r(x, 0, 1, y, "#ffffff70"); r(x - 1, y, 3, 3, "#2a2a32"); for (const d of [-1, 1]) { r(x + d * 2, y, 1, 1, "#2a2a32"); r(x + d * 3, y + 1, 1, 1, "#2a2a32"); r(x + d * 2, y + 2, 1, 1, "#2a2a32"); r(x + d * 3, y + 3, 1, 1, "#2a2a32"); } }
    else if (tt.art === "fliege"){ for (let k = 0; k < 2; k++){ const a = t / (420 + k * 130) + k * 2, fx = tt.x + Math.round(Math.sin(a) * 16 + Math.sin(a * 2.7) * 6), fy = tt.y + Math.round(Math.cos(a * 1.3) * 8); r(fx, fy, 1, 1, K); if (Math.floor(t / 50) % 2) r(fx - 1, fy - 1, 3, 1, "#ffffff80"); } }
  }
  const tierBox = (tt, t) => tt.art === "katze" ? [tt.x, tt.y - 17, 22, 18] : tt.art === "maus" ? [tt.x - 8, tt.y - 8, 14, 9] : tt.art === "vogel" ? [tt.x - 4, tt.y - 9, 14, 11] : tt.art === "spinne" ? [tt.x + (tt.rechts ? -12 : -2), 0, 14, (tt.s.tief || 12) + 6] : [tt.x - 24, tt.y - 12, 48, 24];

  /* ---------- Hooks für hof-innen.js ---------- */
  function unten(O, gg, t){
    /* Fehler hier dürfen den Raum nie anhalten: dann einfach ohne Details */
    if (O.det == null && O.boxen.length + O.dinge.filter(Boolean).length > 0){ try { O.det = planen(O); zaehler(O); } catch (e){ console.error(e); O.det = false; } }
    const P = O.det; if (!P) return; g = gg; gg.drawImage(P.bild, 0, 0);
    const th = thema(O.z.raum);
    for (const tp of P.teile){ const k = B[tp.name]; if (k.a) k.a(tp.x, tp.y, t, tp.s); }
    for (const gh of P.geheim) if (gh.fund && !laden()[schl(O, gh)]){ FUND[gh.art][1](gh.x, gh.y); const z = (t / 1000 + gh.x * .13) % 5; if (z < .6){ const a = Math.floor(z * 10) % 3; r(gh.x, gh.y - 5 - a, 1, 1 + a * 2, "#ffffff"); r(gh.x - 1 - a, gh.y - 4, 3 + a * 2, 1, "#ffffff"); } }
    void th;
  }
  function liste(O, L, t){
    const P = O.det; if (!P) return;
    try {
    for (const tt of P.tiere){ const y = tt.art === "spinne" || tt.art === "vogel" || tt.art === "maus" ? -1 : tt.y; L.push({ y, d: () => { g = O.g; try { tierZeichnen(tt, t); } catch (e){ console.error(e); } } }); }
    } catch (e){ console.error(e); }
  }
  const schl = (O, gh) => O.p.id + "|" + gh.id;
  function zaehler(O){
    const P = O.det, kopf = O.box.querySelector(".kh-ortkopf"); if (!P || !kopf || !P.geheim.length) return;
    let el = kopf.querySelector(".kh-entdeckt"); if (!el){ el = document.createElement("span"); el.className = "kh-entdeckt"; el.title = "Geheimnisse in diesem Raum"; kopf.querySelector("b")?.after(el); }
    const n = P.geheim.filter(gh => laden()[schl(O, gh)]).length; el.innerHTML = `<i>Entdeckt </i>${n}/${P.geheim.length}`; el.classList.toggle("alle", n === P.geheim.length);
  }
  function entdeckt(O, gh, satz){
    const P = O.det, k = schl(O, gh), neu = !laden()[k], t = performance.now();
    O.sprech = { txt: satz, bis: t + 3200 };
    if (!neu) return;
    merken(k); const { S, speichern, oben } = I(); S.xp = (S.xp || 0) + 3;
    const n = P.geheim.filter(x => laden()[schl(O, x)]).length;
    O.texte.push({ x: O.ich.x, y: O.ich.y - 28, txt: n === P.geheim.length ? "Alles entdeckt! +3 Punkte" : `Entdeckt ${n}/${P.geheim.length}  +3 Punkte`, f: "#a8f0a0", t: 1600 });
    for (let j = 0; j < 10; j++) O.funken.push({ x: O.ich.x, y: O.ich.y - 12, vx: (Math.random() - .5) * .12, vy: -Math.random() * .12, t: 700 });
    zaehler(O); speichern(); oben();
  }
  const imR = (x, y, rr, pad = 2) => x >= rr[0] - pad && x < rr[0] + rr[2] + pad && y >= rr[1] - pad && y < rr[1] + rr[3] + pad;
  function hin(O, x, y, danach){ O.ich.ziel = [Math.max(10, Math.min(W - 10, x)), Math.max(BY + 14, Math.min(H - 8, y))]; O.ich.danach = danach; }
  /* phase 0: vor allem anderen (Tiere, Fundsachen), phase 1: nach den Möbeln (Kleinigkeiten) */
  function tippen(O, x, y, phase){
    const P = O.det; if (!P) return false; const t = performance.now();
    if (phase === 0){
      for (const tt of P.tiere){ const box = tierBox(tt, t); if (!imR(x, y, box, 3)) continue; const gh = P.geheim.find(q => q.art === tt.art);
        if (tt.art === "katze"){ hin(O, tt.x + (O.ich.x < tt.x ? -8 : 30), tt.y + 4, () => { tt.s.wach = performance.now() + 5000; entdeckt(O, gh, wahl(["Miau! Die Katze ist aufgewacht.", "Schnurr, schnurr. Sie mag dich!", "Die Katze streckt sich."], performance.now() | 0)); }); }
        else if (tt.art === "maus"){ tt.s.weg = t + 1400; entdeckt(O, gh, "Huch, eine kleine Maus! Weg ist sie."); }
        else if (tt.art === "vogel"){ if (tt.s.weg && t < tt.s.weg + 9000) continue; tt.s.weg = t; entdeckt(O, gh, "Ein Spatz! Schwupp, weggeflogen."); }
        else if (tt.art === "spinne"){ tt.s.hoch = t + 4000; entdeckt(O, gh, "Eine kleine Spinne. Sie klettert schnell hoch."); }
        else if (tt.art === "fliege"){ entdeckt(O, gh, "Bsss! Eine Fliege, die nie stillhält."); }
        return true; }
      for (const gh of P.geheim) if (gh.fund && !laden()[schl(O, gh)] && imR(x, y, [gh.x - 3, gh.y - 5, 7, 6], 4)){
        hin(O, gh.x + (O.ich.x < gh.x ? -6 : 6), gh.y + 3, () => entdeckt(O, gh, `Du findest ${FUND[gh.art][0]}!`)); return true; }
      return false;
    }
    const th = thema(O.z.raum);
    for (const tp of [...P.teile].reverse()){ const k = B[tp.name]; if (!imR(x, y, tp.r, 2)) continue;
      const [tx, ty, tw, th2] = tp.r, unten = k.z === "wand" || k.z === "decke" ? BY + 16 : ty + th2 + 4;
      hin(O, tx + tw / 2 + (k.z === "boden" ? (O.ich.x < tx + tw / 2 ? -tw / 2 - 5 : tw / 2 + 5) : 0), unten, () => {
        const jetzt = performance.now(); let satz = k.tip ? k.tip(tp.s, jetzt) : k.sag ? k.sag(tp.a) : "Interessant!";
        if (tp.name === "mauseloch"){ const m = P.tiere.find(q => q.art === "maus"); if (m && !laden()[schl(O, { id: "maus" })]) satz = "Da drin raschelt etwas ..."; }
        if (O.ich) O.ich.tut = { bis: jetzt + 1200, fx: "glanz", r: tp.r, t0: jetzt };
        O.sprech = { txt: satz, bis: jetzt + 3000 }; void th; });
      return true; }
    return false;
  }

  window.KlassenHofDetails = { unten, liste, tippen, _plan: O => O.det, _B: B, _THEMA: THEMA };
})();
