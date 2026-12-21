/* Klassenhof Sonnweid: Flughafen-Karte im gleichen Stil wie das Dorf.
   Pipo 19.12.: «das ist überhaupt nicht wie das Dorf von oben» → gleiche Kacheln (16 px), gleiche Wiese, gleiche Wege,
   gleiche Bäume, Büsche und Laternen wie in hof.js, Gebäude klein wie im Dorf, Bildschirm füllend mit Kamera (Zoom 2).
 
   window.FlugDorf = { welt, malen, KW, KH, ZONEN, HOT, start, tor } */
(() => {
  const I = () => KlassenHof._innen();
  const T = 16, TW = 46, TH = 25, KW = TW * T, KH = TH * T;
  const GRAS = ["#4e9a3a", "#5aa843", "#68b84c", "#3f8530"], K = "#2b1d14";
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const R = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const leinwand = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };

  /* ---------- Plan in Kacheln ---------- */
  const PISTE = [3, 3, 40, 3];          /* x, y, w, h */
  const ROLL = [6, 7, 34, 1];
  const VORFELD = [10, 8, 20, 4];
  const STRASSE_Y = 17;
  const PARK = [3, 19, 8, 4];
  const G = {   /* Gebäude: Fusspunkt (Kachel unter der Vorderwand), Breite in Kacheln */
    terminal: { x: 11, y: 15, w: 14 }, turm: { x: 27, y: 15, w: 2 }, hangar: { x: 31, y: 15, w: 7 }, feuerwehr: { x: 39, y: 15, w: 4 }, bauwagen: { x: 4, y: 15, w: 3 }
  };
  /* Baustufen: Rechteck in Pixeln für Bauschild und Antippen */
  const ZONEN = { 1: [2 * T, 2 * T, 42 * T, 12 * T], 2: [PISTE[0] * T, PISTE[1] * T, PISTE[2] * T, PISTE[3] * T], 3: [27 * T, 10 * T, 2 * T, 5 * T], 4: [11 * T, 12 * T, 14 * T, 3 * T], 5: [31 * T, 12 * T, 7 * T, 3 * T], 6: [11 * T, 8 * T, 20 * T, 4 * T] };
  const HOT = { tor: [(TW - 3) * T, (STRASSE_Y - 2) * T, 3 * T, 4 * T], terminal: [11 * T, 12 * T, 14 * T, 3 * T + 8], turm: [27 * T - 4, 9 * T, 2 * T + 8, 6 * T + 4], hangar: [31 * T, 12 * T, 7 * T, 3 * T + 8] };
  const start = [(TW - 3) * T + 8, STRASSE_Y * T + 12];   /* Pipo: vom Dorf kommt man von rechts */
  const LAMPEN = [5, 9, 13, 17, 21, 25, 29, 33, 37].map(x => [x, STRASSE_Y - 1]);
  const drin = (x, y, [a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h;
  const inR = (x, y, [a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h;

  /* ---------- Boden, genau wie die Wiese und die Wege im Dorf ---------- */
  function wiese(g, px, py, h){ const { noise } = I();
    for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = px + xx, wy = py + yy, n = noise(wx / 46, wy / 46) * .7 + noise(wx / 13, wy / 13) * .3 + ((xx + yy) % 4 ? 0 : .03);
      R(g, wx, wy, 2, 2, n > .64 ? GRAS[2] : n > .44 ? GRAS[1] : n > .3 ? GRAS[0] : GRAS[3]); }
    for (let k = 0; k < 5; k++){ const gx = px + Math.floor(rnd() * 14), gy = py + 2 + Math.floor(rnd() * 12); R(g, gx, gy, 1, 2, "#3f8530"); R(g, gx + 1, gy - 1, 1, 2, "#78c45a"); R(g, gx + 2, gy, 1, 2, "#4e9a3a"); }
    if (rnd() < .12){ const kx = px + 3 + Math.floor(rnd() * 9), ky = py + 3 + Math.floor(rnd() * 9); R(g, kx, ky, 2, 2, "#4a9a3a"); R(g, kx + 2, ky + 1, 2, 2, "#4a9a3a"); R(g, kx + 1, ky + 2, 2, 2, "#56a843"); }
    if (rnd() < .1){ const f = ["#f8f8f8", "#f8d040", "#e890b0", "#a8c8f8", "#f8a040"][Math.floor(rnd() * 5)]; for (let k = 0; k < 3; k++){ const fx = px + 2 + Math.floor(rnd() * 11), fy = py + 3 + Math.floor(rnd() * 10); R(g, fx, fy + 1, 1, 2, "#3f8530"); R(g, fx, fy, 2, 1, f); } }
    if (rnd() < .06){ const sx = px + 3 + Math.floor(rnd() * 9), sy = py + 4 + Math.floor(rnd() * 9); R(g, sx, sy, 3, 2, "#9a9aa4"); R(g, sx, sy, 2, 1, "#c8c8d0"); R(g, sx, sy + 2, 3, 1, "#3f8530"); }
  }
  function weg(g, px, py, rand){ const { noise } = I();
    for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const n = noise((px + xx) / 7, (py + yy) / 7); R(g, px + xx, py + yy, 2, 2, n > .66 ? "#d0a868" : n < .3 ? "#b48a50" : "#c49a5c"); }
    for (let k = 0; k < 5; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 2, 1, rnd() < .5 ? "#a8804a" : "#e0c088");
    if (rnd() < .35){ const sx = px + 2 + Math.floor(rnd() * 11), sy = py + 2 + Math.floor(rnd() * 11); R(g, sx, sy, 2, 1, "#9a9aa4"); R(g, sx, sy + 1, 2, 1, "#6a6a74"); }
    if (rand){ R(g, px, py + 5, T, 1, "#a8804a"); R(g, px, py + 11, T, 1, "#a8804a"); }
  }
  /* Asphalt und Beton im gleichen 2-Pixel-Raster */
  function belag(g, px, py, f){ const { noise } = I();
    for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const n = noise((px + xx) / 9, (py + yy) / 9) + (rnd() - .5) * .25; R(g, px + xx, py + yy, 2, 2, n > .62 ? f[2] : n < .35 ? f[0] : f[1]); }
    for (let k = 0; k < 3; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 1, 1, f[3]);
  }
  const ASPHALT = ["#4e4e58", "#5a5a64", "#64646e", "#44444c"], BETON = ["#9a968c", "#a8a49a", "#b4b0a6", "#8a867c"], ERDE = ["#8a5a32", "#a8743f", "#b8844a", "#6a4228"];

  /* Ganzer Boden pro Baustufe einmal */
  const bodenC = {};
  function boden(st){
    return bodenC[st] ||= (() => { const [c, g] = leinwand(KW, KH);
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++){ seed = x * 97 + y * 31 + 7; const px = x * T, py = y * T;
        const piste = st >= 2 && inR(x, y, PISTE), roll = st >= 2 && (inR(x, y, ROLL) || ((x === 6 || x === 39) && y === 6)), vor = st >= 4 && inR(x, y, VORFELD), park = st >= 4 && inR(x, y, PARK);
        const strasse = y === STRASSE_Y, erde = st >= 1 && st < 2 && inR(x, y, PISTE);
        if (piste || roll) belag(g, px, py, ASPHALT); else if (vor || park) belag(g, px, py, BETON); else if (erde) belag(g, px, py, ERDE);
        else if (strasse) weg(g, px, py, true); else if ((y === STRASSE_Y + 1 && (x === 12 || x === 13)) || (x === 17 && y > 15 && y < STRASSE_Y)) weg(g, px, py, false);
        else wiese(g, px, py); }
      if (st >= 2){ const [x0, y0, w, h] = PISTE.map(v => v * T);
        R(g, x0, y0 + 1, w, 1, "#e8e8e0"); R(g, x0, y0 + h - 2, w, 1, "#e8e8e0");
        for (let x = x0 + 40; x < x0 + w - 40; x += 24) R(g, x, y0 + h / 2 - 1, 12, 2, "#f0f0e8");
        for (const xe of [x0 + 4, x0 + w - 18]) for (let i = 0; i < 6; i++) R(g, xe, y0 + 6 + i * 6, 14, 3, "#f0f0e8");
        FlugBild.text(g, "09", x0 + 22, y0 + h / 2 - 2, "#f0f0e8"); FlugBild.text(g, "27", x0 + w - 30, y0 + h / 2 - 2, "#f0f0e8");
        /* gelbe Rollweg-Linie */
        R(g, ROLL[0] * T + 8, ROLL[1] * T + 7, ROLL[2] * T - 16, 1, "#e8c040"); R(g, 6 * T + 7, 6 * T, 1, T + 8, "#e8c040"); R(g, 39 * T + 7, 6 * T, 1, T + 8, "#e8c040");
        /* Rasenkante */ R(g, x0 - 1, y0 - 1, w + 2, 1, "#3f8530"); R(g, x0 - 1, y0 + h, w + 2, 1, "#3f8530"); }
      if (st >= 4){ const [vx, vy, vw, vh] = VORFELD.map(v => v * T);
        for (let x = vx; x < vx + vw; x += T) R(g, x, vy, 1, vh, "#8a867c"); for (let y = vy; y < vy + vh; y += T) R(g, vx, y, vw, 1, "#8a867c");
        for (const gx of [14, 19, 24]){ R(g, gx * T + 7, vy, 2, vh - 6, "#e8c040"); R(g, gx * T - 2, vy + vh - 14, 20, 2, "#e8c040"); FlugBild.text(g, String((gx - 9) / 5), gx * T + 4, vy + vh - 10, "#e8c040"); }
        const [px0, py0, pw, ph] = PARK.map(v => v * T); for (let x = px0 + 4; x < px0 + pw; x += 14){ R(g, x, py0 + 3, 1, 22, "#e8e8e0"); R(g, x, py0 + ph - 25, 1, 22, "#e8e8e0"); } R(g, px0, py0 + ph / 2, pw, 1, "#e8e8e0"); }
      /* Zaun ums Flugfeld (Holzpfosten wie im Dorf, Draht dazwischen) */
      if (st >= 1){ const fy0 = 2 * T, fy1 = 14 * T - 2;
        for (let x = 2 * T; x < 44 * T; x += 8){ R(g, x, fy0 - 6, 2, 7, "#6a4228"); R(g, x, fy0 - 6, 2, 1, "#8a5a32"); if (x < 26 * T || x > 38 * T) { R(g, x, fy1 - 6, 2, 7, "#6a4228"); R(g, x, fy1 - 6, 2, 1, "#8a5a32"); } }
        R(g, 2 * T, fy0 - 4, 42 * T, 1, "#a8a8b0"); R(g, 2 * T, fy0 - 2, 42 * T, 1, "#8a8a94");
        for (let y = fy0; y < fy1; y += 8){ R(g, 2 * T, y - 6, 2, 7, "#6a4228"); R(g, 44 * T - 2, y - 6, 2, 7, "#6a4228"); } R(g, 2 * T, fy0, 1, fy1 - fy0, "#a8a8b0"); R(g, 44 * T - 1, fy0, 1, fy1 - fy0, "#a8a8b0"); }
      return c; })();
  }

  /* ---------- Gebäude im Dorfstil: vorne Wand (1–2 Kacheln hoch), oben Dach, dunkler Rand, Schatten ---------- */
  const gebC = {};
  function geb(art){
    return gebC[art] ||= (() => {
      if (art === "terminal"){ const w = 14 * T, [c, g] = leinwand(w, 64), y0 = 18;
        R(g, 2, 60, w - 2, 4, "rgba(0,0,0,.18)");
        /* Flachdach mit Oberlichtern und Lüftung */
        R(g, 0, y0, w, 20, K); R(g, 1, y0 + 1, w - 2, 18, "#84848e"); R(g, 1, y0 + 1, w - 2, 2, "#a4a4ae"); for (let x = 8; x < w - 8; x += 22){ R(g, x, y0 + 6, 14, 8, "#22345a"); R(g, x + 1, y0 + 7, 12, 3, "#5070a4"); R(g, x + 1, y0 + 7, 3, 1, "#a8c8f8"); }
        R(g, w - 28, y0 + 4, 10, 6, "#62626c"); R(g, w - 27, y0 + 4, 8, 1, "#a4a4ae");
        /* rote Leiste und Glasfront */
        R(g, 0, y0 + 19, w, 3, "#b8402e"); R(g, 0, y0 + 22, w, 20, K); R(g, 1, y0 + 22, w - 2, 19, "#e0d4b8");
        for (let x = 4; x < w - 6; x += 9){ R(g, x, y0 + 24, 7, 13, "#34507e"); R(g, x, y0 + 24, 7, 4, "#5070a4"); R(g, x + 1, y0 + 25, 1, 9, "#a8c8f8"); }
        const tx = w / 2 - 12; R(g, tx, y0 + 26, 24, 15, K); R(g, tx + 1, y0 + 27, 22, 14, "#5070a4"); R(g, tx + 11, y0 + 27, 1, 14, K); R(g, tx + 2, y0 + 28, 3, 10, "#a8c8f8");
        R(g, tx - 4, y0 + 24, 32, 2, "#5e3a22");
        /* Schild auf dem Dach */ R(g, w / 2 - 30, 2, 60, 14, K); R(g, w / 2 - 29, 3, 58, 12, "#e0c08a"); R(g, w / 2 - 29, 3, 58, 1, "#f4dcaa"); FlugBild.text(g, "SONNWEID", w / 2 - 26, 6, "#5e3a22"); R(g, w / 2 - 20, 16, 2, 3, K); R(g, w / 2 + 18, 16, 2, 3, K);
        /* Laternen und Blumenkästen wie im Dorf */ for (const x of [2, w - 6]){ R(g, x, y0 + 30, 4, 6, K); R(g, x + 1, y0 + 31, 2, 4, "#f0c040"); }
        for (let x = 6; x < w - 10; x += 36){ R(g, x, y0 + 40, 10, 3, "#6a4228"); R(g, x + 1, y0 + 38, 2, 2, "#d83a2e"); R(g, x + 5, y0 + 38, 2, 2, "#f0c040"); R(g, x + 3, y0 + 39, 2, 1, "#4e9a3a"); }
        return c; }
      if (art === "turm"){ const w = 2 * T, [c, g] = leinwand(w + 8, 96), cx = (w + 8) / 2;
        R(g, 4, 92, w, 4, "rgba(0,0,0,.18)");
        R(g, cx - 8, 40, 16, 54, K); R(g, cx - 7, 40, 14, 53, "#e0d4b8"); R(g, cx + 3, 40, 4, 53, "#b8a888"); for (let y = 48; y < 86; y += 10) R(g, cx - 3, y, 4, 4, "#34507e"); R(g, cx - 3, 84, 6, 9, "#5e3a22");
        R(g, cx - 16, 20, 32, 20, K); R(g, cx - 15, 21, 30, 15, "#5070a4"); R(g, cx - 15, 21, 30, 4, "#a8c8f8"); for (let i = 0; i < 5; i++) R(g, cx - 15 + i * 7, 21, 1, 15, K);
        R(g, cx - 18, 36, 36, 4, "#84848e"); R(g, cx - 18, 16, 36, 5, K); R(g, cx - 17, 16, 34, 3, "#b8402e"); R(g, cx - 1, 2, 2, 14, "#62626c");
        return c; }
      if (art === "hangar"){ const w = 7 * T, [c, g] = leinwand(w, 64);
        R(g, 2, 60, w - 2, 4, "rgba(0,0,0,.18)");
        for (let i = 0; i < 28; i++){ const f = Math.sin(i / 27 * Math.PI); R(g, 0, 6 + i, w, 1, i === 0 ? K : `rgb(${Math.round(100 + f * 60)},${Math.round(100 + f * 60)},${Math.round(110 + f * 58)})`); } for (let x = 0; x < w; x += 8) R(g, x, 6, 1, 28, "rgba(0,0,0,.15)");
        R(g, 0, 34, w, 26, K); R(g, 1, 34, w - 2, 25, "#a4a4ae"); R(g, 8, 38, w - 16, 22, "#3a3a44"); for (let x = 8; x < w - 8; x += 12) R(g, x, 38, 1, 22, "#5a5a64");
        R(g, w / 2 - 22, 28, 44, 10, K); R(g, w / 2 - 21, 29, 42, 8, "#e0c08a"); FlugBild.text(g, "HANGAR", w / 2 - 18, 31, "#5e3a22");
        return c; }
      if (art === "feuerwehr"){ const w = 4 * T, [c, g] = leinwand(w, 48);
        R(g, 2, 44, w - 2, 4, "rgba(0,0,0,.18)"); R(g, 0, 8, w, 16, K); R(g, 1, 9, w - 2, 14, "#8a2a1e"); R(g, 1, 9, w - 2, 3, "#b8402e");
        R(g, 0, 24, w, 20, K); R(g, 1, 24, w - 2, 19, "#e0d4b8"); for (let i = 0; i < 3; i++){ R(g, 4 + i * 20, 27, 16, 16, "#d85a3c"); for (let k = 0; k < 4; k++) R(g, 4 + i * 20, 29 + k * 4, 16, 1, "#8a2a1e"); }
        return c; }
      if (art === "bauwagen"){ const w = 3 * T, [c, g] = leinwand(w, 32);
        R(g, 2, 28, w - 4, 4, "rgba(0,0,0,.18)"); R(g, 2, 6, w - 4, 4, K); R(g, 3, 7, w - 6, 3, "#62626c"); R(g, 2, 10, w - 4, 16, K); R(g, 3, 10, w - 6, 15, "#e0b030"); R(g, 6, 13, 8, 6, "#5070a4"); R(g, 30, 13, 8, 12, "#8a5a32");
        R(g, 6, 25, 6, 5, K); R(g, w - 14, 25, 6, 5, K); return c; }
    })();
  }
  /* Flugzeug von oben, im Dorfmassstab (ca. 3 Kacheln) */
  const fzC = {};
  function flieger(f){
    return fzC[f] ||= (() => { const [c, g] = leinwand(48, 44), M = 22;
      R(g, 4, M - 3, 38, 7, K); R(g, 5, M - 2, 36, 5, "#e8e8ec"); R(g, 5, M - 2, 36, 1, "#ffffff"); R(g, 41, M - 1, 3, 3, "#e8e8ec"); R(g, 39, M - 1, 2, 3, "#34507e");
      for (let i = 0; i < 18; i++){ R(g, 20 - Math.round(i * .55), M - 3 - i, 9, 1, i === 17 ? K : "#d0d0d8"); R(g, 20 - Math.round(i * .55), M + 3 + i, 9, 1, i === 17 ? K : "#b8b8c0"); }
      R(g, 10, M - 20, 4, 2, f); R(g, 10, M + 19, 4, 2, f); R(g, 18, M - 10, 6, 4, "#84848e"); R(g, 18, M + 7, 6, 4, "#84848e");
      for (let i = 0; i < 7; i++){ R(g, 5 - Math.round(i * .4), M - 3 - i, 5, 1, "#d0d0d8"); R(g, 5 - Math.round(i * .4), M + 3 + i, 5, 1, "#b8b8c0"); }
      R(g, 2, M - 1, 5, 3, f); R(g, 8, M, 30, 1, f); for (let i = 0; i < 9; i++) R(g, 12 + i * 3, M - 1, 1, 1, "#5070a4");
      return c; })();
  }
  function fliegerMalen(g, x, y, a, h, f){ const c = flieger(f), s = 1 + h * .4;
    g.save(); g.globalAlpha = .22; g.translate(Math.round(x + h * 26), Math.round(y + h * 34)); g.rotate(a); g.filter = "brightness(0)"; g.drawImage(c, -24, -22); g.restore();
    g.save(); g.translate(Math.round(x), Math.round(y - h * 6)); g.rotate(a); g.scale(s, s); g.drawImage(c, -24, -22); g.restore(); }
  function auto(g, x, y, f, links){ g.save(); g.translate(Math.round(x), Math.round(y)); if (links) g.scale(-1, 1); R(g, -7, 3, 15, 2, "rgba(0,0,0,.2)"); R(g, -7, -3, 14, 7, K); R(g, -6, -2, 12, 5, f); R(g, -3, -2, 5, 5, "rgba(255,255,255,.25)"); R(g, 2, -2, 2, 5, "#a8c8f8"); R(g, 6, -2, 1, 1, "#fff4b0"); R(g, 6, 2, 1, 1, "#fff4b0"); g.restore(); }
  function lampe(g, x, y, an){ R(g, x - 2, y - 1, 6, 2, "#2a2a32"); R(g, x, y - 20, 2, 20, "#2a2a32"); R(g, x - 2, y - 25, 6, 6, "#2a2a32"); R(g, x - 1, y - 24, 4, 4, an ? "#fff4b0" : "#c8c0a0"); R(g, x - 1, y - 26, 4, 1, "#2a2a32"); }
  function bauschild(g, x, y, n, t){ const sy = y + Math.round(Math.sin(t / 300) * 1.5); R(g, x + 10, sy + 10, 2, 12, "#5e3a22"); R(g, x - 1, sy - 1, 24, 12, K); R(g, x, sy, 22, 10, "#f0c040"); FlugBild.text(g, String(n), x + 9, sy + 3, "#5e3a22");
    const qx = x + 11, qy = sy - 14; I().kreis(g, qx, qy, 8, K); I().kreis(g, qx, qy, 7, "#fff8e8"); R(g, qx - 2, qy + 7, 4, 3, "#fff8e8"); R(g, qx - 5, qy, 10, 3, "#a8743f"); R(g, qx - 1, qy - 5, 2, 8, "#8a5a32"); R(g, qx - 4, qy - 5, 8, 2, "#84848e"); }

  /* Start und Landung: [x, y, Winkel, Höhe] je Zeit 0..1 */
  function startPfad(p, gx){
    const PY = (PISTE[1] + 1.5) * T, RY = ROLL[1] * T + 8, P = [[gx, VORFELD[1] * T + 30, -Math.PI / 2, 0], [gx, RY, -Math.PI / 2, 0], [gx + 12, RY, 0, 0], [39 * T + 8, RY, 0, 0], [39 * T + 8, PY, -Math.PI / 2, 0], [40 * T, PY, Math.PI, 0], [24 * T, PY, Math.PI, 0], [10 * T, PY - 10, Math.PI, .4], [-80, PY - 60, Math.PI, 1]];
    const Tt = [0, .1, .14, .4, .5, .54, .72, .85, 1]; let i = 0; while (i < Tt.length - 2 && p > Tt[i + 1]) i++;
    const u = (p - Tt[i]) / (Tt[i + 1] - Tt[i]), a = P[i], b = P[i + 1]; let da = b[2] - a[2]; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; const uu = i >= 5 ? u * u : u;
    return [a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu, a[2] + da * Math.min(1, u * 3), a[3] + (b[3] - a[3]) * u];
  }

  /* Bäume und Büsche: wie am Dorfrand */
  const pflanzen = st => { const L = []; seed = 77;
    for (let x = 0; x < TW; x++){ L.push(["baum", x * T - 4 + (x % 2) * 6, -14 + (x % 3) * 3, x]); L.push(["baum", x * T - 2, (TH - 2) * T + (x % 2) * 6, x + 50]); }
    for (let y = 1; y < TH - 2; y++){ if (y === STRASSE_Y || y === STRASSE_Y - 1 || y === STRASSE_Y + 1) continue; L.push(["baum", -6, y * T - 10, y + 9]); L.push(["baum", (TW - 1) * T - 2, y * T - 10, y + 19]); }
    if (st < 1) for (let k = 0; k < 90; k++){ const x = 3 * T + rnd() * 40 * T, y = 3 * T + rnd() * 10 * T; L.push([rnd() < .5 ? "baum" : "busch", x, y, k]); }
    for (let k = 0; k < 28; k++){ const x = 1 * T + rnd() * 43 * T, y = (STRASSE_Y + 2) * T + rnd() * 6 * T; if (st >= 4 && x < 12 * T && y < 23 * T) continue; L.push([rnd() < .4 ? "baum" : "busch", x, y, k + 200]); }
    for (let x = 12 * T; x < 44 * T; x += 18) if (st >= 1 && (x < 26 * T || x > 38 * T)) L.push(["hecke", x, 14 * T + 4, x]);
    return L; };
  const pflC = {};

  /* ---------- Malen: g ist schon um die Kamera verschoben ---------- */
  /* Pipo 20.12.: «wenn im Dorf Schnee liegt, ist es auch hier voll Schnee» → gleiche Schneedecke wie im Dorf (KlassenHofGlanz.decke),
     auf Wiese dicht, auf Wegen, Pisten und Plätzen etwas lockerer, Wasser bleibt frei; Dächer bekommen eine weisse Kante. */
  const deckeNun = () => window.KlassenHofGlanz && KlassenHofGlanz.decke ? KlassenHofGlanz.decke(0) : 0;
  const h32 = n => { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
  const schneeC = {};
  function schneeBild(key, w, h, dichte){
    return schneeC[key] ||= (() => { const TWn = w / T, THn = h / T, [c, g] = leinwand(w, h), id = g.createImageData(w, h), px = id.data, F = [[223, 232, 244], [242, 246, 251], [251, 253, 255]];
      for (let y = 0; y < THn; y++) for (let x = 0; x < TWn; x++){ const dd = dichte(x, y); if (!dd) continue;
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = x * T + xx, wy = y * T + yy, n = h32(wx * 7919 + wy * 104729); if (n > dd) continue; const f = F[n < .12 ? 0 : n < .5 ? 1 : 2];
          for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const i = ((wy + b) * w + wx + a) * 4; px[i] = f[0]; px[i + 1] = f[1]; px[i + 2] = f[2]; px[i + 3] = 255; } } }
      g.putImageData(id, 0, 0); return c; })();
  }
  function schneeBoden(g, key, w, h, dichte){ const d = deckeNun(); if (d <= .01) return d; g.save(); g.globalAlpha = Math.min(.92, d); g.drawImage(schneeBild(key, w, h, dichte), 0, 0); g.restore(); return d; }
  /* Schnee auf dem Dach: oberste deckende Pixel jeder Spalte des Gebäudebilds weiss */
  const dachC = new WeakMap();
  function dachSchnee(c){ let s = dachC.get(c); if (s) return s;
    const [k, g] = leinwand(c.width, c.height), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 200){ R(g, x, Math.max(0, y - 1), 1, 2 + ((x * 7) % 3 === 0 ? 1 : 0), "#ffffff"); break; }
    dachC.set(c, k); return k; }
  const mitSchnee = (g, c, x, y, d) => { g.drawImage(c, x, y); if (d > .3) g.drawImage(dachSchnee(c), x, y); };

  function malen(g, st, t, info = {}){
    const { baumBild, buschBild } = I(), objekte = [], offen = st >= 6;
    g.drawImage(boden(st), 0, 0);
    const fr = st >= 6 && info.geraeumt;   /* Pipo 20.12.: geräumte Piste und Rollweg ohne Schnee, Schneewall am Rand */
    const sd = schneeBoden(g, "flug" + st + (fr ? "r" : ""), KW, KH, (x, y) => st >= 2 && (inR(x, y, PISTE) || inR(x, y, ROLL) || ((x === 6 || x === 39) && y === 6)) ? (fr ? 0 : .6) : (st >= 4 && (inR(x, y, VORFELD) || inR(x, y, PARK))) ? .6 : y === STRASSE_Y ? .5 : .95);
    if (fr && sd > .3){ const [x0, y0, w, h] = PISTE.map(v => v * T); g.save(); g.globalAlpha = Math.min(.92, sd); for (let x = x0; x < x0 + w; x += 2){ const a = 1 + ((x * 7) % 3), b = 1 + ((x * 5) % 3); R(g, x, y0 - a, 2, a, "#f2f6fb"); R(g, x, y0 + h, 2, b, "#f2f6fb"); } g.restore(); }
    /* Pistenlichter */
    if (st >= 2) for (let x = PISTE[0] * T + 4; x < (PISTE[0] + PISTE[2]) * T; x += 16){ const an = offen ? Math.floor(t / 400 + x / 16) % 6 !== 0 : Math.floor(t / 700) % 2; for (const y of [PISTE[1] * T - 2, (PISTE[1] + PISTE[3]) * T]) { R(g, x, y, 3, 3, K); R(g, x + 1, y + 1, 1, 1, an ? "#fff4b0" : "#8a7a40"); } }
    /* Pflanzen */
    for (const [a, x, y, v] of (pflC[st] ||= pflanzen(st))){ if (a === "baum") objekte.push({ y: y + 28, d: () => g.drawImage(baumBild(v % 4 === 0 ? "tanne" : "laub", v % 5), Math.round(x), Math.round(y)) });
      else if (a === "busch") objekte.push({ y: y + 12, d: () => g.drawImage(buschBild(v % 6), Math.round(x), Math.round(y)) });
      else objekte.push({ y: y + 10, d: () => g.drawImage(buschBild(1), Math.round(x), Math.round(y)) }); }
    if (st < 1) for (const [x, y, k] of [[8, 6, 1], [20, 9, 2], [33, 5, 3], [15, 11, 4]]) objekte.push({ y: y * T + 12, d: () => g.drawImage(I().felsBild(k, 26, 18), x * T, y * T - 6) });
    /* Gebäude */
    const gb = (art, sichtbar) => { if (!sichtbar) return; const p = G[art], c = geb(art), x = p.x * T - (art === "turm" ? 4 : 0), y = p.y * T - c.height; objekte.push({ y: p.y * T, d: () => mitSchnee(g, c, x, y, sd) }); };
    gb("bauwagen", st >= 1 && st < 6); gb("turm", st >= 3); gb("terminal", st >= 4); gb("hangar", st >= 5); gb("feuerwehr", offen);
    if (st >= 3) objekte.push({ y: G.turm.y * T + 1, d: () => { const cx = G.turm.x * T + 16, a = t / 500; R(g, cx + Math.round(Math.cos(a) * 7) - 1, G.turm.y * T - 94, 3, 1, "#e8e8e8"); if (Math.floor(t / 600) % 2) R(g, cx - 1, G.turm.y * T - 96, 2, 2, "#e83a2a"); } });
    /* Fluggastbrücken und Flugzeuge */
    const fl = info.flotte && info.flotte.length ? info.flotte : ["#d83a2e"], fa = i => fl[i % fl.length], vy = VORFELD[1] * T;
    if (st >= 5) objekte.push({ y: 14 * T + 10, d: () => { g.save(); g.beginPath(); g.rect(G.hangar.x * T + 8, 12 * T + 6, 7 * T - 16, 2 * T); g.clip(); fliegerMalen(g, G.hangar.x * T + 56, 13 * T + 22, -Math.PI / 2, 0, fa(0)); g.restore(); } });
    if (offen){
      for (const gx of [14, 19, 24]) objekte.push({ y: vy + 4 * T - 2, d: () => { R(g, gx * T + 4, vy + 3 * T - 6, 8, 3 * T - 26, K); R(g, gx * T + 5, vy + 3 * T - 6, 6, 3 * T - 26, "#b4b0a6"); R(g, gx * T + 5, vy + 3 * T - 6, 6, 1, "#e0d4b8"); } });
      if (fl.length > 1) objekte.push({ y: vy + 30, d: () => fliegerMalen(g, 14 * T + 8, vy + 24, Math.PI / 2, 0, fa(1)) });
      if (fl.length > 2) objekte.push({ y: vy + 30, d: () => fliegerMalen(g, 19 * T + 8, vy + 24, Math.PI / 2, 0, fa(2)) });
      const zyk = (t % 52000) / 52000, gx = 24 * T + 8;
      if (zyk < .78){ const [x, y, a, h] = startPfad(zyk / .78, gx); objekte.push({ y: h > 0 ? 9999 : y + 8, d: () => fliegerMalen(g, x, y, a, h, fa(0)) }); }
      else { const q = (zyk - .78) / .22; objekte.push({ y: 9999, d: () => fliegerMalen(g, KW + 60 - q * (KW / 2 + 60), (PISTE[1] + 1.5) * T - 60 + q * 60, Math.PI, Math.max(0, 1 - q * 1.3), fa(3)) }); if (q > .8) objekte.push({ y: vy + 30, d: () => fliegerMalen(g, gx, vy + 24, Math.PI / 2, 0, fa(0)) }); }
      /* Gepäckwagen */ const bx = VORFELD[0] * T + ((t / 30) % (VORFELD[2] * T)); objekte.push({ y: vy + 3 * T, d: () => { for (let i = 0; i < 3; i++){ R(g, bx - i * 10, vy + 2 * T + 4, 8, 5, K); R(g, bx - i * 10 + 1, vy + 2 * T + 4, 6, 3, ["#d83a2e", "#34507e", "#e0b030"][i]); } } });
      /* Reisende mit Koffern zwischen Bushaltestelle und Terminal */
      for (let k = 0; k < 6; k++){ const p = ((t / 24000) + k / 6) % 1, x = 13 * T + p * 5 * T + (k % 3) * 8, y = (STRASSE_Y + 1) * T - p * 2 * T + 4;
        objekte.push({ y, d: () => { const fr = Math.floor(t / 200 + k) % 2; R(g, x - 3, y, 7, 2, "rgba(0,0,0,.2)"); R(g, x - 2, y - 11, 5, 5, "#f0c098"); R(g, x - 2, y - 12, 5, 2, ["#5e3a22", "#2a1a12", "#e0b040", "#a85a2a"][k % 4]); R(g, x - 3, y - 6, 7, 5, ["#d83a2e", "#34507e", "#e0b030", "#3f8a34", "#8060a8", "#e890b0"][k]); R(g, x - 2 + fr, y - 1, 2, 2, "#34507e"); R(g, x + 1 - fr, y - 1, 2, 2, "#34507e"); R(g, x + 5, y - 5, 5, 6, K); R(g, x + 6, y - 4, 3, 4, ["#d83a2e", "#e0b030", "#5070a4"][k % 3]); } }); }
    }
    /* Strasse: Autos, Bushaltestelle, Parkplatz */
    if (st >= 4){ for (let k = 0; k < 3; k++){ const dir = k % 2, x = dir ? KW + 20 - ((t / (45 + k * 8) + k * 160) % (KW + 40)) : ((t / (40 + k * 9) + k * 170) % (KW + 40)) - 20; objekte.push({ y: STRASSE_Y * T + 12, d: () => auto(g, x, STRASSE_Y * T + (dir ? 5 : 11), ["#d83a2e", "#34507e", "#f8f0dc"][k], dir) }); }
      for (const [x, y, f] of [[4.5, 20, "#d83a2e"], [6.3, 20, "#34507e"], [8.1, 21.6, "#3f8a34"], [5.4, 21.6, "#e0b030"]]) objekte.push({ y: y * T + 8, d: () => { g.save(); g.translate(Math.round(x * T), Math.round(y * T)); g.rotate(Math.PI / 2); auto(g, 0, 0, f); g.restore(); } });
      objekte.push({ y: (STRASSE_Y + 1) * T + 14, d: () => { const x = 12 * T, y = (STRASSE_Y + 1) * T; R(g, x, y - 2, 26, 3, "rgba(0,0,0,.18)"); R(g, x + 1, y - 18, 2, 18, K); R(g, x + 23, y - 18, 2, 18, K); R(g, x - 1, y - 22, 28, 5, K); R(g, x, y - 21, 26, 3, "#34507e"); R(g, x + 4, y - 9, 18, 3, "#8a5a32"); FlugBild.text(g, "BUS", x + 7, y - 21, "#f8f0dc"); } }); }
    /* Windsack */ if (st >= 2) objekte.push({ y: 7 * T, d: () => { const x = 42 * T, y = 7 * T; R(g, x, y - 22, 2, 22, "#62626c"); for (let i = 0; i < 4; i++) R(g, x + 2, y - 22 + i * 2, 10 - i * 2 + Math.round(Math.sin(t / 220 + i)), 2, i % 2 ? "#f8f8f8" : "#e85a3a"); } });
    /* Laternen an der Strasse */ const dk = window.KlassenHofWelt ? KlassenHofWelt.dunkel() : 0;
    for (const [lx, ly] of LAMPEN) objekte.push({ y: ly * T + 15, d: () => lampe(g, lx * T + 8, ly * T + 15, dk > .1) });
    /* Flaggen besuchter Länder vor dem Terminal */
    (info.flaggen || []).slice(0, 12).forEach((f, i) => { const x = G.terminal.x * T + 6 + i * 18, y = G.terminal.y * T + 12; objekte.push({ y, d: () => { R(g, x - 1, y, 4, 2, "rgba(0,0,0,.2)"); R(g, x, y - 22, 1, 22, "#a4a4ae"); g.drawImage(f, x + 1, y - 22 + Math.round(Math.sin(t / 500 + i)), 12, 9); } }); });
    /* Tor zum Dorf: zwei Steintürme wie die Stadttore der Altstadt, dazwischen läuft die Strasse, Wegweiser «DORF» */
    const turmTor = (cx, by, vorne) => { const w = 22, h = 34, { kreis } = I();
      R(g, cx - w / 2 + 2, by - 1, w, 3, "rgba(0,0,0,.2)");
      R(g, cx - w / 2, by - h, w, h, "#9a94a4"); R(g, cx - w / 2, by - h, 3, h, "#c0bcc8"); R(g, cx + w / 2 - 3, by - h, 3, h, "#6a6674");
      for (let yy = by - h + 4; yy < by - 2; yy += 5) for (let xx = cx - w / 2 + ((yy / 5) % 2 ? 2 : 5); xx < cx + w / 2 - 3; xx += 7) R(g, xx, yy, 5, 1, "#8a8494");
      for (let k = 0; k < w; k += 6){ R(g, cx - w / 2 + k, by - h - 4, 4, 4, "#9a94a4"); R(g, cx - w / 2 + k, by - h - 4, 4, 1, "#c0bcc8"); }
      R(g, cx - 2, by - h + 8, 4, 7, "#2a2028"); kreis(g, cx, by - h + 8, 2, "#2a2028");
      if (vorne){ R(g, cx - 4, by - 16, 8, 7, "#3e6ab0"); R(g, cx - 4, by - 16, 8, 1, "#e8c040"); R(g, cx - 4, by - 10, 8, 1, "#e8c040"); kreis(g, cx, by - 13, 2, "#f0c040"); }
      R(g, cx - 1, by - h - 14, 1, 10, "#5e3a22"); R(g, cx, by - h - 14, 8, 5, "#d83a2e"); R(g, cx, by - h - 12, 8, 1, "#f8f0dc"); };
    const tx = (TW - 1) * T - 6, ry = STRASSE_Y * T;
    objekte.push({ y: ry - 1, d: () => turmTor(tx, ry - 1, false) });
    objekte.push({ y: ry + T + 38, d: () => turmTor(tx, ry + T + 38, true) });
    /* Mauerstücke zum Waldrand */
    objekte.push({ y: ry - 2, d: () => { for (const [y0, y1] of [[ry - 56, ry - 34], [ry + T + 40, ry + T + 64]]){ R(g, tx - 6, y0, 12, y1 - y0, "#8a8494"); R(g, tx - 6, y0, 2, y1 - y0, "#b0acb8"); R(g, tx + 4, y0, 2, y1 - y0, "#5a5664"); } } });
    /* Wegweiser */
    objekte.push({ y: ry - 2, d: () => { const x = (TW - 5) * T - 2, y = ry - 2; R(g, x, y - 22, 2, 22, "#5e3a22"); R(g, x + 2, y - 22, 1, 22, "#8a5a32");
      R(g, x, y - 22, 28, 10, K); R(g, x + 1, y - 21, 26, 8, "#e0c08a"); R(g, x + 1, y - 21, 26, 1, "#f4dcaa"); R(g, x + 28, y - 19, 4, 4, K); R(g, x + 28, y - 18, 2, 2, "#e0c08a"); FlugBild.text(g, "DORF", x + 6, y - 19, "#5e3a22"); } });
    /* Bauschild für den nächsten Schritt */
    const n = info.naechste; if (n && ZONEN[n]){ const [x, y, w, h] = ZONEN[n], bl = Math.floor(t / 500) % 2 ? "#f0c040" : "#f8f8f8";
      for (let i = 0; i < w; i += 6){ R(g, x + i, y, 3, 1, bl); R(g, x + i, y + h - 1, 3, 1, bl); } for (let i = 0; i < h; i += 6){ R(g, x, y + i, 1, 3, bl); R(g, x + w - 1, y + i, 1, 3, bl); }
      objekte.push({ y: y + h, d: () => bauschild(g, x + w / 2 - 11, y + h / 2 - 6, n, t) }); }
    /* Figuren */
    for (const k of info.leute || []) if (k.bild) objekte.push({ y: k.y, d: () => { R(g, Math.round(k.x) - 5, Math.round(k.y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(k.bild, Math.round(k.x) - 7, Math.round(k.y) - 17); } });
    objekte.sort((a, b) => a.y - b.y).forEach(o => o.d());
    return dk;
  }
  /* Nacht wie im Dorf: dunkle Ebene, Laternen schneiden Licht hinein */
  let nachtC, maskeC;
  function nacht(g, dk, cam, vw, vh, t, eigene){
    if (dk <= 0) return; const W = Math.ceil(vw), H = Math.ceil(vh);
    nachtC ||= document.createElement("canvas"); maskeC ||= document.createElement("canvas");
    for (const c of [nachtC, maskeC]) if (c.width !== W || c.height !== H){ c.width = W; c.height = H; }
    const n = nachtC.getContext("2d"), mk = maskeC.getContext("2d"); n.globalCompositeOperation = "source-over"; n.clearRect(0, 0, W, H); n.fillStyle = `rgba(14,18,52,${dk})`; n.fillRect(0, 0, W, H);
    mk.globalCompositeOperation = "source-over"; mk.clearRect(0, 0, W, H); mk.globalCompositeOperation = "lighten";
    const lichter = eigene || LAMPEN.map(([x, y]) => [x * T + 9, y * T - 7, 36]).concat([[G.terminal.x * T + 7 * T, G.terminal.y * T - 10, 60], [G.turm.x * T + 16, G.turm.y * T - 70, 30]]);
    for (const [x, y, r] of lichter){ const lx = x - cam.x, ly = y - cam.y; if (lx < -r || ly < -r || lx > W + r || ly > H + r) continue; const gr = mk.createRadialGradient(lx, ly, 0, lx, ly, r), f = .9 + Math.sin(t / 180 + x) * .05;
      gr.addColorStop(0, `rgba(0,0,0,${.75 * f})`); gr.addColorStop(.35, `rgba(0,0,0,${.45 * f})`); gr.addColorStop(1, "rgba(0,0,0,0)"); mk.fillStyle = gr; mk.fillRect(lx - r, ly - r, r * 2, r * 2); }
    n.globalCompositeOperation = "destination-out"; n.drawImage(maskeC, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(nachtC, 0, 0); g.restore();
  }
  /* ================= Hafen (Pipo 19.12.: «mache auch in diesem Stil einen Hafen unten») =================
     Eigene Karte hinter dem Hafentor am langen Schiffssteg. Oben Wiese und Strasse wie im Dorf, dann Promenade mit Gebäuden,
     Kaimauer, Hafenbecken mit Stegen, Mole mit Leuchtturm. 6 Baustufen, danach fahren Schiffe in die Länder am Meer und am Fluss. */
  const HW = 40, HH = 22, HKW = HW * T, HKH = HH * T, KAI = 8, HSTR = 3;
  const HG = { lager: { x: 3, y: 7, w: 6 }, buero: { x: 13, y: 7, w: 8 }, werft: { x: 27, y: 7, w: 7 } };
  const HZONEN = { 1: [1 * T, 6 * T, 38 * T, 3 * T], 2: [9 * T, 8 * T, 18 * T, 8 * T], 3: [3 * T, 4 * T, 6 * T, 3 * T], 4: [35 * T, 8 * T, 4 * T, 11 * T], 5: [27 * T, 4 * T, 7 * T, 3 * T], 6: [13 * T, 4 * T, 8 * T, 3 * T] };
  const HHOT = { tor: [0, (HSTR - 2) * T, 3 * T, 4 * T], buero: [13 * T, 4 * T, 8 * T, 3 * T + 8], lager: [3 * T, 4 * T, 6 * T, 3 * T + 8], werft: [27 * T, 4 * T, 7 * T, 3 * T + 8], turm: [35 * T, 8 * T, 4 * T, 11 * T], moewe: [9 * T, 9 * T, 4 * T, 6 * T] };
  const HSTART = [2 * T + 8, HSTR * T + 12];
  const HLAMPEN = [4, 10, 16, 22, 28, 34].map(x => [x, KAI - 2]);
  function wasser(g, px, py, tief){ const { noise } = I();
    for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = px + xx, wy = py + yy, n = tief + (noise(wx / 9, wy / 9) - .5) * .35; R(g, wx, wy, 2, 2, n > .62 ? "#2f6eb0" : n > .32 ? "#3a84c8" : n > .12 ? "#4796d8" : "#5fb0e8"); } }
  function steg(g, px, py, li, re){ R(g, px + (li ? 1 : 0), py, T - (li ? 1 : 0) - (re ? 1 : 0), T, "#3e2618");
    for (let k = 0; k < T; k += 4){ R(g, px + (li ? 2 : 0), py + k, T - (li ? 2 : 0) - (re ? 2 : 0), 3, (k / 4 + px / T) % 2 ? "#b07a44" : "#c08a50"); R(g, px + (li ? 2 : 0), py + k + 3, T - (li ? 2 : 0) - (re ? 2 : 0), 1, "#7a4a28"); }
    if (li) R(g, px + 1, py + 6, 2, 4, "#5e3a22"); if (re) R(g, px + T - 3, py + 6, 2, 4, "#5e3a22"); }
  const STEGE = [[10, 11, 9, 15], [23, 24, 9, 17]];   /* x0, x1, y0, y1 */
  const istSteg = (x, y, st) => st >= 2 && STEGE.some(([a, b, y0, y1]) => x >= a && x <= b && y >= y0 && y <= y1);
  const istMole = (x, y, st) => st >= 4 && x >= 36 && x <= 38 && y >= KAI && y <= 18;
  const hBodenC = {};
  function hafenBoden(st){
    return hBodenC[st] ||= (() => { const [c, g] = leinwand(HKW, HKH);
      for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++){ seed = x * 89 + y * 37 + 11; const px = x * T, py = y * T;
        if (y < KAI - 2){ if (y === HSTR) weg(g, px, py, true); else if (st >= 6 && x === 17 && y > HSTR && y < KAI - 2) weg(g, px, py, false); else wiese(g, px, py); continue; }
        if (y < KAI){ if (st >= 1){ belag(g, px, py, BETON); if ((x + y) % 2 === 0) R(g, px, py, T, 1, "#8a867c"); } else { for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2) R(g, px + xx, py + yy, 2, 2, I().noise((px + xx) / 11, (py + yy) / 11) > .6 ? "#f0dca0" : "#e0c888"); } continue; }
        const tief = Math.min(1, (y - KAI) / 9) * .9 + .05;
        if (istMole(x, y, st)) belag(g, px, py, ["#7e7e88", "#8a8a94", "#9a9aa4", "#5a5a64"]);
        else { wasser(g, px, py, tief); if (istSteg(x, y, st)){ const s2 = STEGE.find(([a, b, y0, y1]) => x >= a && x <= b && y >= y0 && y <= y1); steg(g, px, py, x === s2[0], x === s2[1]); } } }
      /* Kaimauer oder Naturufer */
      if (st >= 1){ R(g, 0, KAI * T - 2, HKW, 6, "#62626c"); R(g, 0, KAI * T - 2, HKW, 2, "#a4a4ae"); for (let x = 0; x < HKW; x += 12) R(g, x, KAI * T, 1, 4, "#44444c"); R(g, 0, KAI * T + 4, HKW, 1, "#2f6eb0");
        for (let x = 8; x < HKW; x += 48){ R(g, x, KAI * T - 6, 4, 4, "#2b2b34"); R(g, x + 1, KAI * T - 6, 2, 1, "#84848e"); } }
      else for (let x = 0; x < HKW; x += 2){ const w = Math.round(Math.sin(x / 17) * 2); R(g, x, KAI * T - 1 + w, 2, 2, "#c8e8f8"); }
      if (st >= 4){ const mx = 36 * T, my = KAI * T; R(g, mx - 1, my, 1, 11 * T, "#44444c"); R(g, mx + 3 * T, my, 1, 11 * T, "#44444c"); R(g, mx, 19 * T - 1, 3 * T, 2, "#44444c"); for (let y = my + 8; y < 19 * T; y += 14) R(g, mx + 2, y, 4, 3, "#5a5a64"); }
      return c; })();
  }
  const hGebC = {};
  function hafenGeb(art){
    return hGebC[art] ||= (() => {
      if (art === "lager"){ const w = 6 * T, [c, g] = leinwand(w, 56); R(g, 2, 52, w - 2, 4, "rgba(0,0,0,.18)");
        for (let i = 0; i < 18; i++) R(g, 0, 8 + i, w, 1, i === 0 ? K : i % 3 ? "#8a2a1e" : "#b8402e");
        R(g, 0, 26, w, 26, K); R(g, 1, 26, w - 2, 25, "#b07a44"); for (let x = 1; x < w; x += 4) R(g, x, 26, 1, 25, "#8a5a32");
        R(g, w / 2 - 14, 32, 28, 20, "#3e2618"); R(g, w / 2 - 13, 33, 26, 19, "#6a4228"); R(g, w / 2, 33, 1, 19, "#3e2618"); for (const x of [6, w - 16]){ R(g, x, 32, 10, 8, K); R(g, x + 1, 33, 8, 6, "#5070a4"); }
        R(g, w / 2 - 22, 18, 44, 9, K); R(g, w / 2 - 21, 19, 42, 7, "#e0c08a"); FlugBild.text(g, "LAGERHAUS", w / 2 - 18, 20, "#5e3a22"); return c; }
      if (art === "buero"){ const w = 8 * T, [c, g] = leinwand(w, 60), y0 = 14; R(g, 2, 56, w - 2, 4, "rgba(0,0,0,.18)");
        R(g, 0, y0, w, 16, K); R(g, 1, y0 + 1, w - 2, 14, "#34507e"); R(g, 1, y0 + 1, w - 2, 3, "#5070a4"); for (let x = 6; x < w - 6; x += 10) R(g, x, y0 + 5, 6, 1, "#22345a");
        R(g, 0, y0 + 15, w, 3, "#f8f0dc"); R(g, 0, y0 + 18, w, 24, K); R(g, 1, y0 + 18, w - 2, 23, "#f8f0dc"); for (let x = 5; x < w - 6; x += 10){ R(g, x, y0 + 21, 7, 11, "#34507e"); R(g, x, y0 + 21, 7, 3, "#5070a4"); R(g, x + 1, y0 + 22, 1, 8, "#a8c8f8"); }
        R(g, w / 2 - 8, y0 + 26, 16, 16, K); R(g, w / 2 - 7, y0 + 27, 14, 15, "#5070a4"); R(g, w / 2, y0 + 27, 1, 15, K);
        R(g, w / 2 - 30, 0, 60, 13, K); R(g, w / 2 - 29, 1, 58, 11, "#e0c08a"); FlugBild.text(g, "FAEHRE", w / 2 - 12, 4, "#5e3a22");
        for (let i = 0; i < 6; i++) R(g, 4 + i * 4, y0 - 3, 3, 3, i % 2 ? "#d83a2e" : "#f8f8f8"); return c; }
      if (art === "werft"){ const w = 7 * T, [c, g] = leinwand(w, 70); R(g, 2, 66, w - 2, 4, "rgba(0,0,0,.18)");
        R(g, 0, 30, w - 30, 8, K); R(g, 1, 31, w - 32, 6, "#62626c"); R(g, 0, 38, w - 30, 28, K); R(g, 1, 38, w - 32, 27, "#84848e"); R(g, 6, 42, w - 44, 23, "#3a3a44"); for (let x = 6; x < w - 38; x += 8) R(g, x, 42, 1, 23, "#5a5a64");
        R(g, 6, 22, 40, 9, K); R(g, 7, 23, 38, 7, "#e0c08a"); FlugBild.text(g, "WERFT", 15, 24, "#5e3a22");
        /* Kran */ const kx = w - 16; R(g, kx, 8, 4, 58, "#e0b030"); for (let y = 10; y < 64; y += 6){ R(g, kx, y, 4, 1, "#b88a20"); } R(g, kx - 40, 6, 52, 4, "#e0b030"); R(g, kx - 40, 7, 52, 1, "#b88a20"); R(g, kx + 4, 10, 8, 6, "#62626c"); R(g, kx - 30, 10, 1, 22, "#2b2b34"); R(g, kx - 33, 32, 7, 5, "#d83a2e"); return c; }
      if (art === "turm"){ const [c, g] = leinwand(24, 84), cx = 12; R(g, 4, 80, 18, 4, "rgba(0,0,0,.2)");
        for (let y = 24; y < 80; y++){ const ww = 5 + Math.round((y - 24) / 14); R(g, cx - ww, y, ww * 2, 1, Math.floor((y - 24) / 9) % 2 ? "#d83a2e" : "#f8f8f8"); R(g, cx - ww, y, 1, 1, K); R(g, cx + ww - 1, y, 1, 1, K); }
        R(g, cx - 7, 14, 14, 10, K); R(g, cx - 6, 15, 12, 8, "#f8f0a0"); R(g, cx - 8, 22, 16, 3, "#2b2b34"); R(g, cx - 6, 8, 12, 6, "#2b2b34"); R(g, cx - 1, 4, 2, 4, "#2b2b34"); R(g, cx - 2, 62, 4, 8, "#5e3a22"); return c; }
    })();
  }
  /* Schiffe von oben: Segelschiff «Möwe» und Fähre */
  const schC = {};
  function schiffOben(art){
    return schC[art] ||= (() => { if (art.startsWith("kauf|")){ const [, f, l] = art.split("|"), w = +l, [c, g] = leinwand(w + 6, 18);
        /* gekauftes Motorschiff von oben: Rumpf mit Bugspitze, farbiger Streifen, Kabine mit Fenstern */
        R(g, 1, 3, w - 6, 12, K); R(g, w - 6, 5, 5, 8, K); R(g, w - 1, 7, 3, 4, K); R(g, 2, 4, w - 8, 10, "#f8f8f4"); R(g, w - 7, 6, 5, 6, "#f8f8f4"); R(g, 2, 4, w - 8, 2, f); R(g, 2, 12, w - 8, 2, f);
        const kw = Math.round(w * .45); R(g, 6, 6, kw, 6, "#d8d4c8"); for (let x = 8; x < 6 + kw - 2; x += 4) R(g, x, 8, 2, 2, "#34507e"); R(g, 6 + kw - 6, 5, 5, 8, f);
        if (w < 40){ R(g, 2, 7, 3, 4, "#5a5a64"); } else { R(g, 2, 6, 3, 6, "#5a5a64"); R(g, w - 12, 8, 4, 2, f); } return c; }
      if (art === "boot"){ const [c, g] = leinwand(20, 10); R(g, 2, 2, 15, 6, K); R(g, 3, 3, 13, 4, "#b07a44"); R(g, 16, 4, 2, 2, K); R(g, 6, 4, 6, 2, "#8a5a32"); return c; }
      const fae = art === "faehre", w = fae ? 72 : 56, [c, g] = leinwand(w + 4, 24);
      R(g, 2, 5, w - 8, 14, K); R(g, w - 6, 8, 6, 8, K); R(g, w - 1, 10, 3, 4, K); R(g, 3, 6, w - 10, 12, fae ? "#f8f8f4" : "#8a5a32"); R(g, w - 7, 9, 6, 6, fae ? "#f8f8f4" : "#8a5a32"); R(g, 3, 6, w - 10, 2, fae ? "#ffffff" : "#b07a44");
      if (fae){ R(g, 10, 8, 36, 8, "#d8d4c8"); for (let i = 0; i < 8; i++) R(g, 12 + i * 4, 9, 2, 2, "#34507e"); R(g, 30, 4, 7, 16, K); R(g, 31, 5, 5, 14, "#d83a2e"); R(g, 31, 5, 5, 3, "#2b1d14"); R(g, 3, 16, w - 10, 2, "#d83a2e"); }
      else { R(g, 3, 11, w - 10, 1, "#5e3a22"); for (let x = 6; x < w - 10; x += 4) R(g, x, 7, 1, 10, "#7a4a28");
        /* Segel von oben: gewölbt, vom Wind zur Seite gedrückt, mit Schatten */
        for (const mx of [18, 34]){ R(g, mx, 1, 2, 22, "#3e2618"); for (let i = 0; i < 18; i++){ const b2 = Math.round(Math.sin(i / 17 * Math.PI) * 5); R(g, mx + 2, 3 + i, b2 + 1, 1, i % 4 ? "#f8f0dc" : "#e0d4b8"); R(g, mx + 2 + b2, 3 + i, 1, 1, "#b8a888"); } R(g, mx + 2, 2, 1, 20, "#ffffff"); }
        R(g, 44, 9, 8, 6, "#6a4228"); R(g, 45, 10, 6, 2, "#8a5a32"); R(g, 50, 11, 6, 1, "#3e2618"); R(g, 2, 9, 3, 2, "#d83a2e"); }
      return c; })();
  }
  function hafenMalen(g, st, t, info = {}){
    const { baumBild, buschBild } = I(), objekte = [], offen = st >= 6, KY = KAI * T;
    g.drawImage(hafenBoden(st), 0, 0);
    const sd = schneeBoden(g, "hafen" + st, HKW, HKH, (x, y) => y < KAI - 2 ? (y === HSTR ? .5 : .95) : y < KAI ? .75 : istSteg(x, y, st) || istMole(x, y, st) ? .7 : 0);
    /* Wasser glitzert */
    for (let k = 0; k < 40; k++){ const x = (k * 97 + Math.floor(t / 400) * 3) % HKW, y = KY + 10 + (k * 53) % (HKH - KY - 12); if (Math.floor(t / 400 + k) % 4 === 0 && !istSteg(Math.floor(x / T), Math.floor(y / T), st) && !istMole(Math.floor(x / T), Math.floor(y / T), st)) R(g, x, y, 4, 1, "#a8dcf8"); }
    /* Bäume und Büsche oben wie am Dorfrand */
    for (let x = 0; x < HW; x++) objekte.push({ y: 14 + (x % 3) * 3, d: () => g.drawImage(baumBild(x % 4 === 0 ? "tanne" : "laub", x % 5), x * T - 4 + (x % 2) * 6, -14 + (x % 3) * 3) });
    seed = 41; for (let k = 0; k < 14; k++){ const x = rnd() * HKW, y = 1.2 * T + rnd() * 1.4 * T; if (Math.abs(x - 2 * T) < 40) continue; const v = k; objekte.push({ y: y + 12, d: () => g.drawImage(buschBild(v % 6), Math.round(x), Math.round(y)) }); }
    if (st < 1) for (const [x, k] of [[6, 1], [17, 2], [30, 3]]) objekte.push({ y: (KAI - 1) * T + 10, d: () => g.drawImage(I().felsBild(k + 10, 24, 14), x * T, (KAI - 1) * T - 4) });
    /* Gebäude an der Promenade */
    const gb = (art, ok) => { if (!ok) return; const p = HG[art], c = hafenGeb(art); objekte.push({ y: p.y * T - 2, d: () => mitSchnee(g, c, p.x * T, p.y * T - c.height - 2, sd) }); };
    gb("lager", st >= 3); gb("werft", st >= 5); gb("buero", st >= 6);
    if (st >= 4) objekte.push({ y: 13 * T, d: () => { const c = hafenGeb("turm"); mitSchnee(g, c, 37 * T - 4, 13 * T - c.height, sd); if (offen || Math.floor(t / 1200) % 2){ const a = t / 900; g.save(); g.globalAlpha = .25; g.fillStyle = "#fff4b0"; g.beginPath(); g.moveTo(37 * T + 8, 13 * T - 66); g.lineTo(37 * T + 8 + Math.cos(a) * 80, 13 * T - 66 + Math.sin(a) * 20 - 6); g.lineTo(37 * T + 8 + Math.cos(a) * 80, 13 * T - 66 + Math.sin(a) * 20 + 6); g.fill(); g.restore(); } } });
    /* Kisten, Fässer, Poller an der Promenade */
    if (st >= 3) for (const [x, y, a] of [[10, 6.6, 0], [10.7, 6.8, 1], [25, 6.6, 1], [21.5, 6.7, 0], [22.2, 6.6, 0]]) objekte.push({ y: y * T + 10, d: () => { const px = x * T, py = y * T; if (a){ R(g, px, py, 10, 9, K); R(g, px + 1, py + 1, 8, 7, "#b07a44"); R(g, px + 1, py + 4, 8, 1, "#6a4228"); } else { R(g, px, py, 8, 10, K); R(g, px + 1, py + 1, 6, 8, "#8a5a32"); R(g, px + 1, py + 3, 6, 1, "#5a5a64"); R(g, px + 1, py + 7, 6, 1, "#5a5a64"); } } });
    /* Schiffe */
    const schwank = k => Math.round(Math.sin(t / 700 + k) * 1);
    if (st >= 2){ objekte.push({ y: 12 * T, d: () => g.drawImage(schiffOben("segel"), 12 * T + 2, 11 * T + schwank(1)) }); }
    /* Pipo 20.12.: gekaufte Schiffe liegen im Hafen (links vom ersten Steg und rechts unten am zweiten) */
    (info.schiffe || []).slice(0, 3).forEach((f, i) => { const [x, y] = [[1.5 * T, 9.6 * T], [1.5 * T, 12.6 * T], [26 * T, 16.4 * T]][i]; objekte.push({ y: y + 18, d: () => { const b = schiffOben(`kauf|${f.farbe}|${f.lang}`); g.drawImage(b, Math.round(x), Math.round(y + schwank(5 + i))); } }); });
    if (offen){ const zyk = (t % 60000) / 60000;
      if (zyk < .6) objekte.push({ y: 14 * T, d: () => g.drawImage(schiffOben("faehre"), 25 * T + 2, 12 * T + schwank(2)) });
      else { const q = (zyk - .6) / .4, x = 25 * T + 2 + q * q * 16 * T, y = 12 * T + q * 8 * T; objekte.push({ y: y + 20, d: () => { g.drawImage(schiffOben("faehre"), Math.round(x), Math.round(y)); for (let i = 0; i < 6; i++) R(g, Math.round(x - 4 - i * 6), Math.round(y + 10 + (i % 2) * 4 - i * q * 2), 4, 1, "#e8f4fc"); } }); } }
    if (st >= 1) for (let k = 0; k < 2; k++){ const p = ((t / (40000 + k * 15000)) + k * .5) % 1, x = -20 + p * (HKW + 40), y = (17 + k * 2.5) * T; objekte.push({ y, d: () => { g.drawImage(schiffOben("boot"), Math.round(x), Math.round(y + schwank(k + 3))); R(g, Math.round(x) - 6, Math.round(y) + 5, 4, 1, "#e8f4fc"); } }); }
    /* Bojen, Ruderboote am Steg, Fischstand */
    if (st >= 2) for (const [bx, by, k] of [[18, 16, 0], [30, 15, 1], [33, 19, 2], [6, 18, 3]]) objekte.push({ y: by * T + 6, d: () => { const yy = by * T + Math.round(Math.sin(t / 600 + k) * 1.5); R(g, bx * T + 2, yy + 6, 7, 2, "rgba(0,0,0,.15)"); R(g, bx * T, yy - 4, 7, 9, K); R(g, bx * T + 1, yy - 3, 5, 3, "#d83a2e"); R(g, bx * T + 1, yy, 5, 2, "#f8f8f8"); R(g, bx * T + 1, yy + 2, 5, 2, "#d83a2e"); if (Math.floor(t / 900 + k) % 2) R(g, bx * T + 3, yy - 6, 1, 2, "#fff4b0"); } });
    if (st >= 2) for (const [bx, by] of [[8.6, 10.2], [8.6, 12.4], [24.2, 15]]) objekte.push({ y: by * T + 10, d: () => { g.drawImage(schiffOben("boot"), Math.round(bx * T), Math.round(by * T + Math.sin(t / 700 + bx) * 1)); R(g, Math.round(bx * T) + 18, Math.round(by * T) + 4, 4, 1, "#c8a878"); } });
    if (st >= 3) objekte.push({ y: 7 * T + 12, d: () => { const x = 23 * T, y = 7 * T + 12; R(g, x, y - 2, 28, 3, "rgba(0,0,0,.18)"); R(g, x, y - 16, 1, 16, "#5e3a22"); R(g, x + 26, y - 16, 1, 16, "#5e3a22"); for (let i = 0; i < 7; i++) R(g, x - 1 + i * 4, y - 20, 4, 5, i % 2 ? "#3e6ab0" : "#f8f8f8");
      R(g, x + 1, y - 9, 25, 6, "#b07a44"); for (let i = 0; i < 5; i++){ R(g, x + 3 + i * 5, y - 9, 4, 2, "#a8c8e8"); R(g, x + 4 + i * 5, y - 9, 2, 1, "#5070a4"); } } });
    /* Möwen */
    for (let k = 0; k < 4; k++){ const a = t / (2600 + k * 500) + k * 2, x = (10 + k * 8) * T + Math.cos(a) * 40, y = (11 + (k % 2) * 3) * T + Math.sin(a * 1.3) * 18, f = Math.floor(t / 180 + k) % 2;
      objekte.push({ y: 9000, d: () => { R(g, Math.round(x) - 3, Math.round(y) + (f ? 0 : 1), 3, 1, "#f8f8f8"); R(g, Math.round(x) + 1, Math.round(y) + (f ? 0 : 1), 3, 1, "#f8f8f8"); R(g, Math.round(x), Math.round(y) + 1, 1, 1, "#84848e"); } }); }
    /* Laternen */ const dk = window.KlassenHofWelt ? KlassenHofWelt.dunkel() : 0;
    if (st >= 1) for (const [lx, ly] of HLAMPEN) objekte.push({ y: ly * T + 15, d: () => lampe(g, lx * T + 8, ly * T + 15, dk > .1) });
    /* Fahnen besuchter Länder am Büro */ if (offen) (info.flaggen || []).slice(0, 8).forEach((f, i) => { const x = 13 * T + 4 + i * 16, y = 7 * T + 12; objekte.push({ y, d: () => { R(g, x, y - 22, 1, 22, "#a4a4ae"); g.drawImage(f, x + 1, y - 22 + Math.round(Math.sin(t / 500 + i)), 12, 9); } }); });
    /* Tor zum Dorf: zwei Steintürme */
    const turm = (cx, by, vorne) => { const w = 22, h = 34, { kreis } = I(); R(g, cx - w / 2 + 2, by - 1, w, 3, "rgba(0,0,0,.2)"); R(g, cx - w / 2, by - h, w, h, "#9a94a4"); R(g, cx - w / 2, by - h, 3, h, "#c0bcc8"); R(g, cx + w / 2 - 3, by - h, 3, h, "#6a6674");
      for (let yy = by - h + 4; yy < by - 2; yy += 5) for (let xx = cx - w / 2 + ((yy / 5) % 2 ? 2 : 5); xx < cx + w / 2 - 3; xx += 7) R(g, xx, yy, 5, 1, "#8a8494"); for (let k = 0; k < w; k += 6){ R(g, cx - w / 2 + k, by - h - 4, 4, 4, "#9a94a4"); R(g, cx - w / 2 + k, by - h - 4, 4, 1, "#c0bcc8"); }
      R(g, cx - 2, by - h + 8, 4, 7, "#2a2028"); kreis(g, cx, by - h + 8, 2, "#2a2028"); if (vorne){ R(g, cx - 4, by - 16, 8, 7, "#3e6ab0"); kreis(g, cx, by - 13, 2, "#f0c040"); } };
    const tx = T + 6, ry = HSTR * T; objekte.push({ y: ry - 1, d: () => turm(tx, ry - 1, false) }); objekte.push({ y: ry + T + 38, d: () => turm(tx, ry + T + 38, true) });
    objekte.push({ y: ry - 2, d: () => { const x = 5 * T + 2, y = ry - 2; R(g, x, y - 22, 2, 22, "#5e3a22"); R(g, x - 26, y - 22, 28, 10, K); R(g, x - 25, y - 21, 26, 8, "#e0c08a"); R(g, x - 29, y - 19, 4, 4, K); FlugBild.text(g, "DORF", x - 20, y - 19, "#5e3a22"); } });
    /* Bauschild */
    const n = info.naechste; if (n && HZONEN[n]){ const [x, y, w, h] = HZONEN[n], bl = Math.floor(t / 500) % 2 ? "#f0c040" : "#f8f8f8";
      for (let i = 0; i < w; i += 6){ R(g, x + i, y, 3, 1, bl); R(g, x + i, y + h - 1, 3, 1, bl); } for (let i = 0; i < h; i += 6){ R(g, x, y + i, 1, 3, bl); R(g, x + w - 1, y + i, 1, 3, bl); }
      objekte.push({ y: y + h, d: () => bauschild(g, x + w / 2 - 11, y + h / 2 - 6, n, t) }); }
    for (const k of info.leute || []) if (k.bild) objekte.push({ y: k.y, d: () => { R(g, Math.round(k.x) - 5, Math.round(k.y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(k.bild, Math.round(k.x) - 7, Math.round(k.y) - 17); } });
    objekte.sort((a, b) => a.y - b.y).forEach(o => o.d());
    return dk;
  }
  const HAFEN = { KW: HKW, KH: HKH, T, ZONEN: HZONEN, HOT: HHOT, start: HSTART, STRASSE_Y: HSTR, KAI, malen: hafenMalen, lichter: () => HLAMPEN.map(([x, y]) => [x * T + 9, y * T - 7, 36]).concat([[37 * T + 8, 13 * T - 66, 40]]) };


  window.FlugDorf = { startDx: -24, HAFEN, malen, nacht, fliegerMalen, KW, KH, T, ZONEN, HOT, G, start, STRASSE_Y, VORFELD };
})();
