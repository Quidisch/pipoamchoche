/* Klassenhof Sonnweid: Bilder für den Flughafen (Pipo 19.12.2026).
   Flugzeug, Flughafen in 6 Baustufen, Landschaften, je Land ein traditionelles Haus und eine Sehenswürdigkeit.
   Alles eigene Pixelzeichnungen (Rechtecke), keine Emojis, keine religiösen Bauten oder Symbole.
   window.FlugBild = { flugzeug, flughafen, landschaft, haus, sehens, schiff, flagge, umriss, welt } */
"use strict";
(function(){
  const K = "#2b1d14";
  const R = (g, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const kreis = (g, cx, cy, r, c) => { for (let dy = -r; dy <= r; dy++){ const w = Math.floor(Math.sqrt(r * r - dy * dy + r * .8)); R(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const oval = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++){ const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + .5)) ** 2))); R(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  /* Dach als Dreieck: Spitze oben in der Mitte */
  const dreieck = (g, x, y, w, h, c, rand) => { for (let i = 0; i < h; i++){ const b = Math.max(1, Math.round(w * (i + 1) / h)); R(g, x + (w - b) / 2, y + i, b, 1, c); if (rand){ R(g, x + (w - b) / 2, y + i, 1, 1, rand); R(g, x + (w + b) / 2 - 1, y + i, 1, 1, rand); } } };
  const fenster = (g, x, y, w, h, glas = "#8ac8e8", rahmen = K) => { R(g, x - 1, y - 1, w + 2, h + 2, rahmen); R(g, x, y, w, h, glas); R(g, x, y, Math.max(1, w >> 1), 1, "#d8f0f8"); };
  const tuer = (g, x, y, w, h, f = "#7a4a28") => { R(g, x - 1, y - 1, w + 2, h + 1, K); R(g, x, y, w, h, f); R(g, x + w - 2, y + (h >> 1), 1, 1, "#f0c040"); };
  const wand = (g, x, y, w, h, f, schatten) => { R(g, x - 1, y - 1, w + 2, h + 1, K); R(g, x, y, w, h, f); if (schatten) R(g, x + w - 2, y, 2, h, schatten); };
  const hsh = n => { n = (n * 2654435761) >>> 0; n ^= n >>> 15; return (n % 1000) / 1000; };


  /* ================= kleine Pixelschrift 3×5 (Grossbuchstaben, Ziffern) ================= */
  const SCHRIFT = { A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
    K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
    U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010", Z: "111001010100111", "Ä": "101010101111101", "Ö": "101010101101010", "Ü": "101000101101111",
    "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", ".": "000000000000010", "-": "000000111000000", ":": "000010000010000" };
  function text(g, s, x, y, f){ let cx = x; for (const ch of String(s).toUpperCase()){ const m = SCHRIFT[ch]; if (m) for (let i = 0; i < 15; i++) if (m[i] === "1") R(g, cx + i % 3, y + Math.floor(i / 3), 1, 1, f); cx += 4; } return cx - x; }

  /* ================= Flugzeug (Seitenansicht, Nase rechts), ca. 56×18 ================= */
  function flugzeug(g, x, y, t = 0, klein){
    const s = klein ? .5 : 1, r = (a, b, w, h, c) => R(g, x + a * s, y + b * s, Math.max(1, w * s), Math.max(1, h * s), c);
    r(2, 2, 6, 8, K); r(3, 3, 4, 6, "#d84838"); r(4, 1, 2, 2, K);                      /* Leitwerk */
    r(0, 9, 54, 9, K); r(2, 10, 50, 7, "#f8f8f4"); r(2, 15, 50, 2, "#d8d8dc");          /* Rumpf */
    r(52, 11, 4, 5, K); r(52, 12, 3, 3, "#f8f8f4");                                   /* Nase */
    r(47, 11, 4, 2, "#3a5a8a");                                                       /* Cockpit */
    for (let i = 0; i < 9; i++) r(12 + i * 4, 11, 2, 2, "#5a8ac8");                   /* Fenster */
    r(2, 13, 48, 1, "#d84838");                                                       /* Streifen */
    r(22, 15, 18, 3, K); r(23, 16, 16, 1, "#b8b8c0");                                 /* Flügel */
    r(28, 18, 8, 3, K); r(29, 18, 6, 2, "#9a9aa4");                                   /* Triebwerk */
    r(4, 4, 2, 2, "#f0c040");                                                         /* Sonne am Leitwerk */
    if (!klein && Math.floor(t / 400) % 2) r(1, 9, 1, 1, "#f04030");                  /* Blinklicht */
  }
  /* Flugzeug von oben (für die Weltkarte), 9×9, Nase in Richtung a */
  function flugzeugOben(g, x, y, a){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
    R(g, -4, -1, 9, 2, K); R(g, -3, -1, 7, 1, "#f8f8f4"); R(g, -1, -4, 2, 8, K); R(g, -1, -3, 1, 6, "#f8f8f4"); R(g, -4, -2, 1, 4, K); R(g, 4, -1, 1, 2, "#d84838");
    g.restore();
  }
  function schiff(g, x, y, t = 0, klein){
    const s = klein ? .5 : 1, w = Math.sin(t / 700) * (klein ? 0 : 1), r = (a, b, ww, h, c) => R(g, x + a * s, y + b * s + w, Math.max(1, ww * s), Math.max(1, h * s), c);
    r(0, 14, 60, 8, K); r(2, 15, 56, 6, "#f8f8f4"); r(2, 19, 56, 2, "#d84838"); r(56, 12, 6, 4, K);
    r(14, 4, 34, 10, K); r(15, 5, 32, 9, "#f0ece0"); for (let i = 0; i < 6; i++) r(17 + i * 5, 7, 3, 3, "#5a8ac8");
    r(30, -4, 7, 8, K); r(31, -3, 5, 7, "#d84838"); r(31, -3, 5, 2, "#2b1d14");
    if (!klein && Math.floor(t / 900) % 2){ r(33, -9, 3, 3, "rgba(240,240,240,.7)"); r(35, -13, 4, 3, "rgba(240,240,240,.5)"); }
  }

  /* ================= Flaggen, Umrisse, Weltkarte ================= */
  const cache = {};
  const leinwand = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };
  function flagge(L){
    return cache["f" + L.k] ||= (() => { const f = L.flagge, [c, g] = leinwand(32, 24); for (let i = 0; i < 768; i++) R(g, i % 32, Math.floor(i / 32), 1, 1, f.p[+f.s[i]]); return c; })();
  }
  function bits(u){ const a = []; for (let i = 0; i < u.b.length; i++){ const v = u.b.charCodeAt(i) - 48; for (let k = 5; k >= 0; k--) a.push((v >> k) & 1); } return a; }
  /* Umriss eines Landes, Pixel für Pixel, mit dunklem Rand und Punkt am Zielort */
  function umriss(L, farbe = "#6ab84a", ort = true){
    return cache["u" + L.k + farbe + ort] ||= (() => {
      const u = L.umriss, b = bits(u), [c, g] = leinwand(u.w + 2, u.h + 2), an = (x, y) => x >= 0 && y >= 0 && x < u.w && y < u.h && b[y * u.w + x];
      for (let y = -1; y <= u.h; y++) for (let x = -1; x <= u.w; x++){
        if (an(x, y)) R(g, x + 1, y + 1, 1, 1, (x + y) % 7 === 0 ? "#5aa83e" : farbe);
        else if (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1)) R(g, x + 1, y + 1, 1, 1, K);
      }
      for (let y = 0; y < u.h; y++) for (let x = 0; x < u.w; x++) if (an(x, y) && !an(x, y - 1)) R(g, x + 1, y + 1, 1, 1, "#9ad870");
      if (ort){ const [ox, oy] = u.o; R(g, ox, oy, 3, 3, K); R(g, ox + 1, oy + 1, 1, 1, "#f04030"); }
      return c;
    })();
  }
  /* Weltkarte (160×72) mit Meer, Land und feinem Gitter */
  function welt(W){
    return cache.welt ||= (() => {
      const b = bits(W), [c, g] = leinwand(W.w, W.h);
      R(g, 0, 0, W.w, W.h, "#2e5a9a");
      for (let y = 0; y < W.h; y++) for (let x = 0; x < W.w; x++){ if ((x + y * 3) % 23 === 0) R(g, x, y, 1, 1, "#3a6aaa"); }
      for (let y = 0; y < W.h; y++) for (let x = 0; x < W.w; x++) if (b[y * W.w + x]){
        const la = W.la0 - (y + .5) * (W.la0 - W.la1) / W.h, f = Math.abs(la) > 62 ? "#e8f0f0" : Math.abs(la) < 12 ? "#3f8a34" : "#5aa843";
        R(g, x, y, 1, 1, f); if (!b[(y - 1) * W.w + x]) R(g, x, y, 1, 1, "#8ad070");
      }
      for (let x = 0; x < W.w; x += 20) for (let y = 0; y < W.h; y += 2) R(g, x, y, 1, 1, "rgba(255,255,255,.12)");
      return c;
    })();
  }

  /* ================= Flughafen in 6 Stufen (256×144) ================= */
  function flughafen(g, st, t, leute){
    const W = 256, H = 144;
    /* Himmel und Hügel */
    for (let y = 0; y < 96; y++) R(g, 0, y, W, 1, `rgb(${120 + y * .7 | 0},${180 + y * .5 | 0},${232 + y * .1 | 0})`);
    for (const [cx, cy, s] of [[40, 22, 1], [150, 14, 1.3], [222, 30, .9]]){ const x = (cx + t / 900) % (W + 60) - 30; oval(g, x, cy, 14 * s, 4 * s, "#f8f8f8"); oval(g, x + 8 * s, cy - 3, 9 * s, 4 * s, "#ffffff"); }
    for (let x = 0; x < W; x++){ const h = 82 + Math.sin(x / 23) * 5 + Math.sin(x / 9) * 2; R(g, x, h, 1, 96 - h, "#7ab85a"); }
    R(g, 0, 92, W, 52, "#5aa843"); for (let k = 0; k < 120; k++) R(g, (k * 37) % W, 94 + (k * 23) % 48, 2, 1, k % 3 ? "#4a9a3a" : "#6ab84a");
    if (st < 1){
      for (const [x, y] of [[30, 108], [70, 118], [120, 104], [170, 122], [210, 110], [236, 128], [96, 132], [150, 130]]){ R(g, x + 3, y - 4, 3, 8, "#6a4228"); kreis(g, x + 4, y - 10, 8, "#2e6a2a"); kreis(g, x + 2, y - 12, 5, "#3f8a34"); }
      for (const [x, y] of [[50, 132], [190, 100], [226, 120]]){ R(g, x, y, 10, 6, K); R(g, x + 1, y + 1, 8, 4, "#9a9aa4"); R(g, x + 2, y + 1, 4, 1, "#c8c8d0"); }
    }
    /* Stufe 1: gerodet, Bauzaun, Schild */
    if (st >= 1 && st < 6){ for (let x = 4; x < W - 4; x += 12){ R(g, x, 96, 1, 8, "#c8c8d0"); } R(g, 4, 98, W - 8, 1, "#e85a3a"); R(g, 4, 101, W - 8, 1, "#f8f8f8"); }
    if (st >= 1){ R(g, 8, 104, 2, 14, "#6a4228"); R(g, 2, 98, 30, 10, K); R(g, 3, 99, 28, 8, "#f0e0b0"); R(g, 6, 101, 22, 1, "#5a4232"); R(g, 6, 104, 16, 1, "#5a4232"); }
    /* Stufe 2: Piste */
    if (st >= 2){ R(g, 0, 126, W, 14, "#5a5a64"); R(g, 0, 126, W, 1, "#3a3a44"); R(g, 0, 139, W, 1, "#3a3a44");
      for (let x = (st >= 6 ? -(t / 20) % 20 : 0); x < W; x += 20) R(g, x, 132, 10, 2, "#f8f8f8");
      for (let i = 0; i < 6; i++) R(g, 4 + i * 3, 128, 2, 10, "#f8f8f8");
      for (let x = 0; x < W; x += 16) R(g, x, 125, 2, 1, Math.floor(t / 500 + x / 16) % 3 ? "#f0c040" : "#fff8c0"); }
    /* Stufe 3: Tower */
    if (st >= 3){ const x = 26, y = 120; wand(g, x + 4, y - 52, 8, 52, "#e8e8ec", "#c8c8d0"); R(g, x, y - 66, 16, 14, K); R(g, x + 1, y - 65, 14, 12, "#5a8ac8"); R(g, x + 1, y - 65, 14, 2, "#8ac8f0"); for (let i = 0; i < 4; i++) R(g, x + 2 + i * 4, y - 62, 1, 9, K);
      R(g, x - 1, y - 68, 18, 3, K); R(g, x, y - 67, 16, 1, "#d84838"); R(g, x + 7, y - 76, 2, 8, "#9a9aa4"); if (Math.floor(t / 500) % 2) R(g, x + 7, y - 78, 2, 2, "#f04030");
      const a = t / 600; R(g, x + 8 + Math.round(Math.cos(a) * 6), y - 77, 2, 1, "#f8f8f8"); }
    /* Stufe 4: Terminal */
    if (st >= 4){ const x = 60, y = 120; wand(g, x, y - 26, 110, 26, "#f0ece4", "#d8d0c0"); R(g, x - 3, y - 30, 116, 4, K); R(g, x - 2, y - 29, 114, 2, "#d84838");
      for (let i = 0; i < 12; i++){ R(g, x + 3 + i * 9, y - 22, 7, 14, K); R(g, x + 4 + i * 9, y - 21, 5, 12, "#7ab0e0"); R(g, x + 4 + i * 9, y - 21, 5, 3, "#b8e0f8"); }
      tuer(g, x + 50, y - 10, 10, 10, "#5a8ac8"); R(g, x + 55, y - 10, 1, 10, K);
      R(g, x + 30, y - 40, 50, 9, K); R(g, x + 31, y - 39, 48, 7, "#3e2618");
      const txt = "SONNWEID"; for (let i = 0; i < txt.length; i++) R(g, x + 34 + i * 6, y - 37, 4, 3, "#f0c040");
      R(g, x + 104, y - 44, 1, 18, "#9a9aa4"); for (let i = 0; i < 3; i++) R(g, x + 105, y - 44 + i * 2, 6 - i * 2 + Math.round(Math.sin(t / 200 + i)), 2, i % 2 ? "#f8f8f8" : "#e85a3a"); }
    /* Stufe 5: Hangar und Flugzeug */
    if (st >= 5){ const x = 182, y = 120; R(g, x - 1, y - 30, 70, 30, K); for (let i = 0; i < 30; i++){ const w = Math.round(68 * Math.sqrt(1 - ((29 - i) / 30) ** 2)); R(g, x + 34 - w / 2, y - 30 + i, w, 1, i % 4 ? "#b8b8c0" : "#a0a0a8"); }
      R(g, x + 10, y - 18, 48, 18, "#3a3a44"); flugzeug(g, x + 8, y - 21, t, false); }
    /* Stufe 6: Abflugtafel, Gepäckband, Gäste, startende Flugzeuge */
    if (st >= 6){ const x = 124, y = 120; R(g, x - 26, y - 4, 2, 4, K);
      for (let i = 0; i < 5; i++){ const bx = 64 + ((t / 40 + i * 22) % 100); R(g, bx, y + 1, 6, 4, K); R(g, bx + 1, y + 2, 4, 2, ["#d84838", "#3a84c8", "#f0c040", "#4a9a3a", "#8060a8"][i]); }
      R(g, 60, y + 4, 104, 2, "#3a3a44");
      const p = (t % 24000) / 24000; if (p < .45){ const q = p / .45, fx = -60 + q * 360, fy = 112 - Math.max(0, q - .35) * 160; flugzeug(g, fx, fy, t, false); }
      else if (p > .6 && p < .9){ const q = (p - .6) / .3; flugzeug(g, 260 - q * 340, 20 + q * 10, t, true); }
    }
    for (const l of leute || []) l();
  }

  /* ================= Landschaften ================= */
  /* Bäume */
  function baum(g, art, x, y, t){
    const wind = Math.round(Math.sin(t / 900 + x) * .8);
    if (art === "laub"){ R(g, x - 1, y - 8, 3, 8, "#6a4228"); kreis(g, x + wind, y - 13, 6, "#2e6a2a"); kreis(g, x - 2 + wind, y - 15, 4, "#3f8a34"); R(g, x - 3 + wind, y - 17, 2, 1, "#5aa843"); }
    else if (art === "nadel"){ R(g, x - 1, y - 4, 2, 4, "#5a3a22"); for (let i = 0; i < 4; i++) dreieck(g, x - 5 + i + wind, y - 20 + i * 4, 11 - i * 2 + 2 * i, 7, i % 2 ? "#1e5a2e" : "#2a6a3a"); }
    else if (art === "schneenadel"){ R(g, x - 1, y - 4, 2, 4, "#5a3a22"); for (let i = 0; i < 4; i++){ dreieck(g, x - 5 + i, y - 20 + i * 4, 11, 7, "#2a5a3a"); R(g, x - 3 + i, y - 16 + i * 4, 6 - i, 1, "#f8f8ff"); } }
    else if (art === "palme"){ for (let i = 0; i < 16; i++) R(g, x + Math.round(Math.sin(i / 6) * 2), y - i, 2, 1, i % 3 ? "#8a6a3a" : "#6a4a28");
      const tx = x + 2 + wind, ty = y - 17; for (const [dx, dy] of [[-8, 2], [8, 2], [-6, -2], [6, -2], [0, -4]]){ for (let k = 0; k < 8; k++) R(g, tx + Math.round(dx * k / 8), ty + Math.round(dy * k / 8 + (k * k) / 16), 2, 1, k % 2 ? "#3f8a34" : "#2e6a2a"); } kreis(g, tx, ty + 1, 1, "#6a4a28"); }
    else if (art === "kirsch"){ R(g, x - 1, y - 8, 3, 8, "#4a2a1a"); kreis(g, x + wind, y - 13, 6, "#f0a8c8"); kreis(g, x - 2 + wind, y - 15, 4, "#f8c8dc"); R(g, x + 3, y - 10, 1, 1, "#ffffff"); if (Math.floor(t / 300 + x) % 9 === 0) R(g, x + 6, y - 5 + (t / 100) % 6, 1, 1, "#f8c8dc"); }
    else if (art === "kaktus"){ R(g, x - 2, y - 16, 4, 16, K); R(g, x - 1, y - 15, 2, 15, "#4a9a3a"); R(g, x - 6, y - 10, 4, 2, "#4a9a3a"); R(g, x - 6, y - 13, 2, 3, "#4a9a3a"); R(g, x + 2, y - 8, 4, 2, "#4a9a3a"); R(g, x + 4, y - 12, 2, 4, "#4a9a3a"); }
    else if (art === "akazie"){ R(g, x, y - 12, 2, 12, "#5a3a22"); R(g, x - 4, y - 14, 2, 4, "#5a3a22"); R(g, x + 4, y - 13, 2, 3, "#5a3a22"); oval(g, x + 1 + wind, y - 16, 12, 2, "#5a8a2a"); oval(g, x + 1 + wind, y - 17, 9, 1, "#7aa83a"); }
    else if (art === "olive"){ R(g, x - 1, y - 6, 3, 6, "#7a6a5a"); kreis(g, x + wind, y - 10, 5, "#7a8a5a"); R(g, x - 2, y - 11, 1, 1, "#4a5a3a"); R(g, x + 2, y - 9, 1, 1, "#4a5a3a"); }
    else if (art === "bambus"){ for (const d of [-3, 0, 3]){ for (let i = 0; i < 22; i++) R(g, x + d + (i > 15 ? wind : 0), y - i, 1, 1, i % 5 ? "#6ab84a" : "#3f8a34"); R(g, x + d + 1 + wind, y - 18, 3, 1, "#4a9a3a"); } }
    else if (art === "ahorn"){ R(g, x - 1, y - 8, 3, 8, "#6a4228"); kreis(g, x + wind, y - 13, 6, "#d8582a"); kreis(g, x - 2 + wind, y - 15, 4, "#f08a3a"); }
    else if (art === "busch"){ kreis(g, x, y - 3, 4, "#3f7a2a"); kreis(g, x - 2, y - 4, 2, "#5a9a3a"); }
  }
  /* Landschaften: Himmel, Hintergrund, Boden, Bäume */
  const LAND = {
    huegel: { h: ["#8ac8f0", "#c8e8f8"], hinten: [["huegel", "#7ab85a", 84, 6], ["huegel", "#5aa843", 92, 4]], b: ["#5aa843", "#4a9a3a"], baum: ["laub", "nadel", "laub"] },
    mittelmeer: { h: ["#5aa8e8", "#b8e0f8"], hinten: [["meer", 90], ["huegel", "#c8b878", 92, 3]], b: ["#d8c088", "#c8a868"], baum: ["olive", "olive", "palme"], sonne: 1 },
    alpen: { h: ["#7ab8f0", "#d0ecf8"], hinten: [["berge", "#8a94a8", 40, 1], ["huegel", "#6ab84a", 92, 5]], b: ["#5aa843", "#4a9a3a"], baum: ["nadel", "nadel", "laub"] },
    kueste: { h: ["#6ab0e8", "#c0e4f8"], hinten: [["meer", 88], ["klippe", "#d8c8a0"]], b: ["#d8c088", "#c8a868"], baum: ["palme", "olive"], sonne: 1 },
    insel: { h: ["#4aa0e8", "#b0dcf8"], hinten: [["meer", 86], ["huegel", "#d8c8a0", 92, 3]], b: ["#e8dcc0", "#d8c8a0"], baum: ["olive"], sonne: 1 },
    flach: { h: ["#8ab8e0", "#d0e4f0"], hinten: [["huegel", "#6ab84a", 94, 1], ["kanal"]], b: ["#5aa843", "#6ab84a"], baum: ["laub", "busch"], tulpen: 1 },
    gruen: { h: ["#9ab8d8", "#d8e4ec"], hinten: [["meer", 88], ["huegel", "#4a9a3a", 90, 6]], b: ["#3f9a34", "#4aa83a"], baum: ["busch"], steinmauer: 1 },
    fjord: { h: ["#7ab0e0", "#d0e4f0"], hinten: [["berge", "#5a6a7a", 30, 1], ["meer", 96]], b: ["#4a8a3a", "#3f7a2a"], baum: ["nadel", "nadel"] },
    wald: { h: ["#8ab8e8", "#d0e8f8"], hinten: [["see", 94], ["wald", "#2e5a2e"]], b: ["#4a9a3a", "#3f8a34"], baum: ["nadel", "laub", "nadel"] },
    lava: { h: ["#8aa8c8", "#c8d8e0"], hinten: [["berge", "#4a4a52", 52, 1], ["huegel", "#6a7a5a", 92, 3]], b: ["#5a6a4a", "#4a5a3a"], baum: [], steine: 1 },
    schnee: { h: ["#0e1a3a", "#2a3a6a"], hinten: [["sterne"], ["huegel", "#e8f0f8", 90, 4]], b: ["#f0f4fc", "#dce4f0"], baum: ["schneenadel", "schneenadel"], nacht: 1 },
    stadt: { h: ["#8ab8e0", "#d0e4f0"], hinten: [["fluss", 98], ["daecher"]], b: ["#9a9a94", "#8a8a84"], baum: ["laub"], pflaster: 1 },
    kappadokien: { h: ["#f0a878", "#f8dcb0"], hinten: [["feen"]], b: ["#d8b888", "#c8a878"], baum: [], sonne: 2 },
    wueste: { h: ["#e8c888", "#f8e8c0"], hinten: [["duenen", "#e8c478"]], b: ["#e0b870", "#d0a860"], baum: ["palme", "kaktus"], sonne: 1, nur: ["palme"] },
    kap: { h: ["#5aa8e8", "#b8e0f8"], hinten: [["meer", 96]], b: ["#7a9a4a", "#6a8a3a"], baum: ["busch", "busch"] },
    savanne: { h: ["#f0b860", "#f8e0a0"], hinten: [["huegel", "#c8a860", 94, 2]], b: ["#d8b860", "#c8a850"], baum: ["akazie", "akazie"], sonne: 2 },
    tropen: { h: ["#5ab0e8", "#c0e8f8"], hinten: [["fluss", 100], ["huegel", "#3f8a34", 90, 4]], b: ["#5aa843", "#4a9a3a"], baum: ["palme", "palme", "bambus"] },
    kirsch: { h: ["#8ac0f0", "#e0ecf8"], hinten: [["huegel", "#7ab85a", 94, 3]], b: ["#6ab84a", "#5aa843"], baum: ["kirsch", "kirsch", "nadel"] },
    berge: { h: ["#a8c8e0", "#e0ecf0"], hinten: [["berge", "#6a8a6a", 48, 0], ["huegel", "#5a9a4a", 92, 6]], b: ["#5aa843", "#4a9a3a"], baum: ["nadel", "bambus"] },
    trocken: { h: ["#f0c888", "#f8e8c8"], hinten: [["huegel", "#d8a868", 92, 4]], b: ["#d8a868", "#c89858"], baum: ["akazie", "palme"], sonne: 1 },
    reis: { h: ["#7ac0f0", "#d0ecf8"], hinten: [["huegel", "#3f8a34", 80, 10], ["terrassen"]], b: ["#5aa843", "#4a9a3a"], baum: ["palme", "palme"] },
    atoll: { h: ["#3aa8f0", "#b0e8f8"], hinten: [["meer", 82, "#2ab8c8"]], b: ["#f0e8d0", "#e8dcc0"], baum: ["palme", "palme"], sonne: 1 },
    wuestenstadt: { h: ["#e0c8a0", "#f8ecd8"], hinten: [["skyline"], ["duenen", "#e8c88a"]], b: ["#e8c88a", "#d8b878"], baum: ["palme"], sonne: 1 },
    kalifornien: { h: ["#7ab8f0", "#d8ecf8"], hinten: [["meer", 92], ["huegel", "#8aa85a", 88, 6]], b: ["#7a9a4a", "#6a8a3a"], baum: ["nadel", "palme"] },
    yucatan: { h: ["#4aa8e8", "#b8e4f8"], hinten: [["dschungel"]], b: ["#5a9a3a", "#4a8a2a"], baum: ["palme", "kaktus"] },
    regenwald: { h: ["#6ab0e8", "#c8e8f8"], hinten: [["meer", 96], ["dschungel"]], b: ["#d8c088", "#c8a868"], baum: ["palme", "palme"] },
    anden: { h: ["#5a98e0", "#c0dcf0"], hinten: [["berge", "#5a7a4a", 30, 1], ["huegel", "#6a9a4a", 92, 3]], b: ["#7a9a4a", "#6a8a3a"], baum: ["busch"] },
    outback: { h: ["#5aa8e8", "#c0e4f8"], hinten: [["meer", 98]], b: ["#c8743a", "#b8643a"], baum: ["akazie", "busch"], sonne: 1 }
  };
  function himmel(g, a, b, nacht){
    const c1 = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), c2 = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
    for (let y = 0; y < 100; y += 4){ const k = y / 100; R(g, 0, y, 256, 4, `rgb(${c1.map((v, i) => Math.round(v + (c2[i] - v) * k)).join(",")})`); }
  }
  function hinten(g, h, t){
    const [art, a, b, c] = h;
    if (art === "huegel"){ for (let x = 0; x < 256; x++){ const y = a - c - Math.sin(x / 31 + a) * c - Math.sin(x / 13) * 1.5; R(g, x, y, 1, 110 - y, a > 0 && art ? arguments[1][1] : "#5aa843"); } }
    if (art === "berge"){ const f = a, top = b, schnee = c; for (let x = 0; x < 256; x++){ const p = Math.abs(((x + 40) % 90) - 45) / 45, q = Math.abs(((x + 10) % 64) - 32) / 32, y = Math.round(top + Math.min(p * 50, q * 40 + 12)); R(g, x, y, 1, 100 - y, f); if (schnee && y < top + 12) R(g, x, y, 1, top + 12 - y, "#f8f8fc"); if (x % 3 === 0) R(g, x, y + 14, 1, 1, "rgba(0,0,0,.12)"); } }
    if (art === "meer"){ const y = a, f = b || "#3a7ad0"; R(g, 0, y, 256, 110 - y, f); R(g, 0, y, 256, 1, "#8ac0f0"); for (let k = 0; k < 30; k++) R(g, (k * 41 + t / 60) % 256, y + 3 + (k * 7) % 14, 4, 1, "rgba(255,255,255,.5)"); }
    if (art === "see" || art === "fluss"){ R(g, 0, a, 256, 6, "#4a8ad8"); R(g, 0, a, 256, 1, "#8ac0f0"); for (let k = 0; k < 12; k++) R(g, (k * 37 + t / 80) % 256, a + 2 + k % 3, 3, 1, "#a8d0f8"); }
    if (art === "klippe"){ for (let x = 160; x < 256; x++){ const y = 70 + Math.sin(x / 7) * 3; R(g, x, y, 1, 30, a); R(g, x, y, 1, 3, "#5aa843"); } }
    if (art === "kanal"){ R(g, 0, 100, 256, 5, "#4a7ab8"); R(g, 0, 100, 256, 1, "#8ab8e0"); }
    if (art === "wald"){ for (let x = -4; x < 260; x += 7) baum(g, "nadel", x, 96 + (x % 3), t); }
    if (art === "sterne"){ for (let k = 0; k < 50; k++) R(g, (k * 53) % 256, (k * 29) % 70, 1, 1, k % 4 ? "#c8d0f0" : "#ffffff"); }
    if (art === "daecher"){ for (let i = 0; i < 16; i++){ const x = i * 17 - 4, h = 18 + (i * 7) % 14; R(g, x, 98 - h, 15, h, ["#e8d8b8", "#d8c8a8", "#f0e0c0", "#e0c8a0"][i % 4]); dreieck(g, x - 1, 98 - h - 8, 17, 8, "#c8583a"); if (i % 5 === 2){ R(g, x + 5, 98 - h - 22, 5, 14, "#d8c8a8"); dreieck(g, x + 4, 98 - h - 30, 7, 8, "#3a6a5a"); } for (let k = 0; k < 2; k++) R(g, x + 3 + k * 6, 98 - h + 4, 3, 4, "#5a8ac8"); } }
    if (art === "feen"){ for (const [x, hh] of [[20, 50], [44, 38], [70, 58], [210, 46], [236, 62], [190, 34]]){ for (let i = 0; i < hh; i++){ const w = Math.max(3, Math.round(10 - i / 8)); R(g, x - w / 2, 100 - i, w, 1, i % 7 ? "#e0c098" : "#d0b088"); } kreis(g, x, 100 - hh - 3, 5, "#8a6a4a"); }
      for (const [x, y, f] of [[100, 20, "#d84838"], [150, 34, "#f0c040"], [60, 14, "#3a84c8"], [200, 10, "#4a9a3a"]]){ const yy = y + Math.sin(t / 1500 + x) * 3; kreis(g, x, yy, 7, K); kreis(g, x, yy, 6, f); R(g, x - 6, yy - 1, 13, 1, "rgba(255,255,255,.3)"); R(g, x - 2, yy + 8, 5, 4, "#8a5a32"); R(g, x - 3, yy + 6, 1, 2, K); R(g, x + 3, yy + 6, 1, 2, K); } }
    if (art === "duenen"){ for (let x = 0; x < 256; x++){ const y = 86 + Math.sin(x / 26) * 6 + Math.sin(x / 11) * 2; R(g, x, y, 1, 110 - y, a); R(g, x, y, 1, 1, "#f8e0a0"); } }
    if (art === "skyline"){ for (let i = 0; i < 12; i++){ const x = i * 22, h = 20 + (i * 13) % 28; R(g, x, 92 - h, 12, h, "#b8c0c8"); for (let k = 0; k < h - 4; k += 4) R(g, x + 2, 94 - h + k, 8, 1, "#8ab0d0"); } }
    if (art === "terrassen"){ for (let i = 0; i < 6; i++){ const y = 64 + i * 6; for (let x = 0; x < 256; x++){ const yy = y + Math.round(Math.sin(x / 30 + i) * 3); R(g, x, yy, 1, 2, "#7ac85a"); R(g, x, yy + 2, 1, 1, "#4a8a3a"); if (x % 9 === 0) R(g, x, yy - 1, 1, 1, "#8ad8f0"); } } }
    if (art === "dschungel"){ for (let x = -6; x < 262; x += 9){ const y = 92 + (x * 7) % 5; kreis(g, x, y - 8, 9, x % 2 ? "#2e6a2a" : "#1e5a22"); kreis(g, x + 3, y - 12, 5, "#3f8a34"); } }
  }
  function landschaft(g, art, t){
    const L = LAND[art] || LAND.huegel;
    himmel(g, L.h[0], L.h[1]);
    if (L.sonne){ const sx = 220, sy = 22; kreis(g, sx, sy, 11, L.sonne === 2 ? "#f8a040" : "#f8d040"); kreis(g, sx, sy, 8, L.sonne === 2 ? "#f8c060" : "#fff0a0"); }
    if (L.nacht){ for (let x = 0; x < 256; x++){ const y = 24 + Math.sin(x / 30 + t / 3000) * 8 + Math.sin(x / 11 + t / 1700) * 3; for (let k = 0; k < 14; k++) R(g, x, y + k, 1, 1, k < 4 ? "rgba(120,248,160,.55)" : k < 9 ? "rgba(80,220,140,.35)" : "rgba(80,180,200,.18)"); } }
    for (const h of L.hinten){ if (h[0] === "huegel"){ const [, f, y, c] = h; for (let x = 0; x < 256; x++){ const yy = y - c - Math.sin(x / 31 + y) * c - Math.sin(x / 13) * 1.5; R(g, x, yy, 1, 112 - yy, f); } } else hinten(g, h, t); }
    R(g, 0, 104, 256, 40, L.b[0]); R(g, 0, 104, 256, 1, L.b[1]);
    for (let k = 0; k < 90; k++) R(g, (k * 53) % 256, 106 + (k * 31) % 36, 2, 1, k % 2 ? L.b[1] : "rgba(255,255,255,.18)");
    if (L.pflaster) for (let y = 106; y < 144; y += 4) for (let x = (y % 8) ? 0 : 4; x < 256; x += 8) R(g, x, y, 7, 3, "#a8a8a0");
    if (L.tulpen) for (let k = 0; k < 60; k++) R(g, 8 + (k * 13) % 240, 132 + (k % 3) * 3, 2, 2, ["#e84848", "#f0c040", "#e868a8", "#f08030"][k % 4]);
    if (L.steinmauer) for (let x = 0; x < 256; x += 5) R(g, x, 104, 4, 3, "#a8a8a0");
    if (L.steine) for (const [x, y] of [[90, 112], [140, 128], [30, 130], [210, 116]]){ R(g, x, y, 8, 4, "#3a3a40"); R(g, x + 1, y, 5, 1, "#6a6a70"); }
    return L;
  }
  function baeume(g, art, t, plaetze){ const L = LAND[art] || LAND.huegel; if (!L.baum.length) return; plaetze.forEach(([x, y], i) => baum(g, L.baum[i % L.baum.length], x, y, t)); }

  /* ================= Traditionelle Häuser (x = links, y = Boden, ca. 30×30) ================= */
  const HAUS = {
    fachwerk(g, x, y){ wand(g, x, y - 20, 26, 20, "#f4ecd8"); for (const xx of [0, 8, 17, 25]) R(g, x + xx, y - 20, 1, 20, "#5a3a22"); R(g, x, y - 11, 26, 1, "#5a3a22"); R(g, x + 1, y - 19, 7, 1, "#5a3a22"); for (let i = 0; i < 8; i++) R(g, x + 9 + i, y - 19 + i, 1, 1, "#5a3a22");
      dreieck(g, x - 3, y - 34, 32, 14, "#b8482e", K); R(g, x + 4, y - 25, 4, 3, "#5a3a22"); fenster(g, x + 3, y - 17, 4, 4); fenster(g, x + 19, y - 17, 4, 4); fenster(g, x + 19, y - 8, 4, 4); tuer(g, x + 10, y - 9, 5, 9); R(g, x + 11, y - 30, 4, 3, "#f4ecd8"); },
    provence(g, x, y){ wand(g, x, y - 18, 28, 18, "#e8d4a8", "#d8c090"); for (let i = 0; i < 10; i++) R(g, x + (i * 7) % 26, y - 16 + (i * 5) % 14, 3, 2, "#d0b880"); R(g, x - 2, y - 22, 32, 4, K); R(g, x - 1, y - 21, 30, 2, "#c8683a"); for (let i = 0; i < 15; i++) R(g, x - 1 + i * 2, y - 21, 1, 2, "#a8482a");
      for (const xx of [3, 20]){ fenster(g, x + xx, y - 15, 5, 6, "#3a3a44"); R(g, x + xx - 3, y - 16, 2, 8, "#6a9ab8"); R(g, x + xx + 6, y - 16, 2, 8, "#6a9ab8"); } tuer(g, x + 12, y - 10, 5, 10, "#6a9ab8"); for (let i = 0; i < 6; i++) R(g, x + 2 + i * 4, y - 2, 2, 2, "#9a6ac8"); },
    trullo(g, x, y){ for (const [dx, h] of [[0, 14], [14, 18]]){ wand(g, x + dx, y - 12, 13, 12, "#f4f0e8"); for (let i = 0; i < h; i++){ const w = Math.max(1, Math.round(15 * (1 - i / h))); R(g, x + dx + 6.5 - w / 2, y - 12 - i, w, 1, i % 3 ? "#8a8a84" : "#7a7a74"); } R(g, x + dx + 5, y - 13 - h, 3, 2, "#f4f0e8"); kreis(g, x + dx + 6, y - 16 - h, 1, "#f4f0e8"); }
      tuer(g, x + 18, y - 8, 5, 8, "#3a6a8a"); fenster(g, x + 4, y - 9, 3, 3, "#3a3a44"); },
    tirol(g, x, y){ wand(g, x, y - 12, 28, 12, "#f8f4ec"); wand(g, x, y - 22, 28, 10, "#a8743f"); for (let i = 0; i < 28; i += 3) R(g, x + i, y - 22, 1, 10, "#8a5a32"); R(g, x - 1, y - 14, 30, 2, "#6a4228"); for (let i = 0; i < 7; i++) R(g, x + 2 + i * 4, y - 13, 1, 1, "#e84848");
      dreieck(g, x - 4, y - 32, 36, 10, "#6a4228", K); R(g, x - 4, y - 23, 36, 1, K); fenster(g, x + 4, y - 9, 4, 4); fenster(g, x + 20, y - 9, 4, 4); fenster(g, x + 12, y - 20, 4, 4); tuer(g, x + 12, y - 8, 4, 8); for (let i = 0; i < 4; i++) R(g, x + 3 + i * 6, y - 5, 4, 1, "#e84848"); },
    andalus(g, x, y){ wand(g, x, y - 20, 28, 20, "#fbfbf6", "#e8e8e0"); R(g, x - 1, y - 22, 30, 2, "#c8683a"); fenster(g, x + 4, y - 16, 4, 5, "#2e5a8a"); R(g, x + 3, y - 11, 6, 1, K); for (const xx of [3, 5, 7]) R(g, x + xx, y - 13, 1, 1, "#e84848");
      tuer(g, x + 16, y - 11, 6, 11, "#8a4a28"); R(g, x + 16, y - 13, 6, 2, "#f0c040"); for (let i = 0; i < 4; i++){ R(g, x + 2 + i * 6, y - 3, 4, 3, "#c8683a"); R(g, x + 3 + i * 6, y - 5, 2, 2, "#4a9a3a"); R(g, x + 3 + i * 6, y - 6, 1, 1, "#e84848"); } },
    azulejo(g, x, y){ wand(g, x, y - 26, 24, 26, "#4a7ac8"); for (let yy = 0; yy < 26; yy += 2) for (let xx = (yy % 4) ? 1 : 0; xx < 24; xx += 2) R(g, x + xx, y - 26 + yy, 1, 1, "#e8f0f8"); R(g, x - 2, y - 28, 28, 3, K); R(g, x - 1, y - 27, 26, 1, "#c8683a");
      for (const yy of [-22, -13]) for (const xx of [3, 15]){ fenster(g, x + xx, y + yy, 5, 6, "#3a3a44"); R(g, x + xx - 1, y + yy + 6, 7, 1, K); } tuer(g, x + 9, y - 7, 5, 7, "#2e5a3a"); },
    kykladen(g, x, y){ wand(g, x, y - 16, 20, 16, "#ffffff", "#e8eef4"); wand(g, x + 12, y - 26, 14, 10, "#ffffff", "#e8eef4"); R(g, x - 1, y - 17, 22, 1, "#d8dce4"); R(g, x + 11, y - 27, 16, 1, "#d8dce4");
      tuer(g, x + 4, y - 9, 5, 9, "#2a6ad0"); fenster(g, x + 13, y - 12, 4, 4, "#2a6ad0"); fenster(g, x + 17, y - 23, 4, 4, "#2a6ad0"); R(g, x + 21, y - 30, 1, 4, K); R(g, x + 20, y - 31, 3, 1, "#e84848"); for (let i = 0; i < 4; i++) R(g, x + 1 + i * 3, y - 3, 2, 3, i % 2 ? "#e84898" : "#4a9a3a"); },
    steinkueste(g, x, y){ wand(g, x, y - 20, 26, 20, "#d8c8a8"); for (let yy = 0; yy < 20; yy += 3) for (let xx = (yy % 6) ? 0 : 3; xx < 26; xx += 6) R(g, x + xx, y - 20 + yy, 5, 1, "#c0ae88");
      dreieck(g, x - 3, y - 30, 32, 10, "#d0583a", K); for (let i = 0; i < 4; i++) R(g, x + 1, y - 26 + i * 2, 24, 1, "#b8482a"); fenster(g, x + 3, y - 16, 4, 5, "#3a3a44"); R(g, x + 2, y - 16, 1, 5, "#4a8a5a"); R(g, x + 7, y - 16, 1, 5, "#4a8a5a"); fenster(g, x + 18, y - 16, 4, 5, "#3a3a44"); tuer(g, x + 11, y - 9, 5, 9); },
    gracht(g, x, y){ const F = [["#8a3a2a", "#f4ecd8"], ["#3a3a44", "#f4ecd8"], ["#c8a068", "#f8f4ec"]]; F.forEach(([w, r], i) => { const xx = x + i * 10, h = 30 + (i % 2) * 4; wand(g, xx, y - h, 9, h, w); R(g, xx + 1, y - h - 4, 7, 4, w); R(g, xx + 3, y - h - 7, 3, 3, w); R(g, xx + 2, y - h - 2, 5, 1, r);
      for (let k = 0; k < 3; k++){ fenster(g, xx + 2, y - h + 4 + k * 8, 2, 4, "#8ac8e8"); fenster(g, xx + 5, y - h + 4 + k * 8, 2, 4, "#8ac8e8"); } tuer(g, xx + 3, y - 5, 3, 5, "#2e5a3a"); R(g, xx + 4, y - h - 5, 1, 1, K); }); },
    cottage(g, x, y){ wand(g, x, y - 16, 28, 16, "#f4ecd8"); for (let i = 0; i < 12; i++){ const w = 34 - i * 2; R(g, x + 14 - w / 2, y - 16 - i, w, 1, i % 3 ? "#c8a868" : "#b89858"); } R(g, x - 3, y - 17, 34, 2, "#a88848"); R(g, x + 18, y - 32, 5, 8, "#a8a8a0");
      fenster(g, x + 3, y - 12, 5, 5); R(g, x + 5, y - 12, 1, 5, K); fenster(g, x + 20, y - 12, 5, 5); R(g, x + 22, y - 12, 1, 5, K); tuer(g, x + 12, y - 10, 5, 10, "#2e5a3a"); for (let i = 0; i < 5; i++) R(g, x + 1 + i * 6, y - 3, 4, 3, i % 2 ? "#e868a8" : "#4a9a3a"); },
    irisch(g, x, y){ wand(g, x, y - 14, 30, 14, "#ffffff", "#e8e8e0"); for (let i = 0; i < 10; i++){ const w = 34 - i * 2; R(g, x + 15 - w / 2, y - 14 - i, w, 1, i % 2 ? "#b89858" : "#c8a868"); } R(g, x - 1, y - 24, 4, 10, "#ffffff"); R(g, x + 27, y - 24, 4, 10, "#ffffff");
      tuer(g, x + 12, y - 10, 6, 10, "#d84838"); fenster(g, x + 4, y - 11, 4, 4); fenster(g, x + 22, y - 11, 4, 4); },
    grasdach(g, x, y){ wand(g, x, y - 16, 28, 16, "#8a4a2a"); for (let i = 0; i < 28; i += 3) R(g, x + i, y - 16, 1, 16, "#6a3a22"); dreieck(g, x - 3, y - 26, 34, 10, "#5a3a22", K); for (let i = 0; i < 6; i++){ const w = Math.round(34 * (i + 1) / 10); R(g, x + 14 - w / 2, y - 26 + i, w, 1, i % 2 ? "#4a9a3a" : "#5aa843"); }
      R(g, x - 3, y - 18, 34, 2, "#5aa843"); R(g, x + 5, y - 22, 1, 2, "#f0e040"); R(g, x + 20, y - 21, 1, 1, "#f8f8f8"); fenster(g, x + 4, y - 12, 5, 5, "#f8f4d8"); fenster(g, x + 19, y - 12, 5, 5, "#f8f4d8"); tuer(g, x + 12, y - 10, 5, 10, "#3a5a2a"); },
    falun(g, x, y){ wand(g, x, y - 18, 28, 18, "#a8302a"); for (let i = 0; i < 28; i += 3) R(g, x + i, y - 18, 1, 18, "#8a2420"); R(g, x, y - 18, 1, 18, "#ffffff"); R(g, x + 27, y - 18, 1, 18, "#ffffff"); dreieck(g, x - 3, y - 29, 34, 11, "#3a3a44", K);
      for (const xx of [3, 20]){ fenster(g, x + xx, y - 14, 5, 6); R(g, x + xx - 1, y - 15, 7, 1, "#ffffff"); R(g, x + xx - 1, y - 8, 7, 1, "#ffffff"); R(g, x + xx + 2, y - 14, 1, 6, "#ffffff"); } tuer(g, x + 12, y - 10, 5, 10, "#ffffff"); },
    nyhavn(g, x, y){ const F = ["#f0c040", "#d84838", "#4a8ac8"]; F.forEach((f, i) => { const xx = x + i * 10, h = 28 - (i % 2) * 4; wand(g, xx, y - h, 9, h, f); dreieck(g, xx - 1, y - h - 6, 11, 6, "#b8482e", K); for (let k = 0; k < 3; k++){ fenster(g, xx + 2, y - h + 3 + k * 7, 2, 3, "#f8f8f8"); fenster(g, xx + 5, y - h + 3 + k * 7, 2, 3, "#f8f8f8"); } }); tuer(g, x + 13, y - 5, 3, 5); },
    torf(g, x, y){ for (const [dx, f] of [[0, "#ffffff"], [12, "#e8382a"], [24, "#ffffff"]]){ wand(g, x + dx, y - 14, 10, 14, f); dreieck(g, x + dx - 1, y - 22, 12, 8, "#f8f8f8"); R(g, x + dx + 4, y - 9, 3, 9, K); R(g, x + dx + 4, y - 18, 2, 2, "#3a3a44"); }
      for (let i = 0; i < 5; i++) R(g, x - 2, y - 16 + i * 3, 38, 2, i % 2 ? "#4a7a3a" : "#5a8a4a"); R(g, x - 2, y - 22, 38, 2, "#5aa843"); },
    sauna(g, x, y){ wand(g, x, y - 16, 28, 16, "#a8743f"); for (let i = 0; i < 16; i += 3){ R(g, x, y - 16 + i, 28, 1, "#8a5a32"); R(g, x - 1, y - 16 + i, 2, 2, "#c8955a"); R(g, x + 27, y - 16 + i, 2, 2, "#c8955a"); }
      dreieck(g, x - 3, y - 26, 34, 10, "#3a3a44", K); for (let i = 0; i < 4; i++) R(g, x + 6 - i, y - 25 + i * 2 + 2, 16 + i * 2, 1, "#f8fcff"); R(g, x + 20, y - 32, 4, 8, "#5a5a60"); fenster(g, x + 4, y - 12, 5, 5, "#f8e070"); tuer(g, x + 16, y - 11, 6, 11, "#5a3a22"); },
    barock(g, x, y){ wand(g, x, y - 26, 26, 26, "#f0d890", "#e0c880"); R(g, x + 4, y - 32, 18, 6, "#f0d890"); R(g, x + 9, y - 36, 8, 4, "#f0d890"); R(g, x + 3, y - 33, 20, 1, K); R(g, x + 8, y - 37, 10, 1, K); kreis(g, x + 13, y - 31, 2, "#ffffff");
      for (const yy of [-22, -14]) for (const xx of [3, 11, 19]) fenster(g, x + xx, y + yy, 4, 5); tuer(g, x + 11, y - 7, 4, 7, "#5a3a22"); R(g, x, y - 26, 26, 1, "#ffffff"); },
    paprikahaus(g, x, y){ wand(g, x, y - 14, 28, 14, "#fbf8f0"); for (let i = 0; i < 12; i++){ const w = 34 - i * 2; R(g, x + 14 - w / 2, y - 14 - i, w, 1, i % 3 ? "#c8a868" : "#b89858"); } for (let i = 0; i < 4; i++) R(g, x + 6 + i * 2, y - 10, 1, 1, "#3a6ab8");
      fenster(g, x + 3, y - 10, 4, 4, "#3a6ab8"); tuer(g, x + 12, y - 9, 5, 9, "#3a6ab8"); for (let k = 0; k < 2; k++){ R(g, x + 21 + k * 3, y - 13, 1, 1, K); for (let i = 0; i < 5; i++) R(g, x + 20 + k * 3, y - 12 + i * 2, 3, 2, "#d8282a"); } },
    zakopane(g, x, y){ wand(g, x, y - 14, 26, 14, "#c8955a"); for (let i = 0; i < 14; i += 2) R(g, x, y - 14 + i, 26, 1, "#a8743f"); for (let i = 0; i < 18; i++){ const w = Math.round(32 * (i + 1) / 18); R(g, x + 13 - w / 2, y - 32 + i, w, 1, i % 2 ? "#6a4a2a" : "#7a5a32"); } R(g, x - 3, y - 15, 32, 1, K);
      R(g, x + 12, y - 36, 2, 4, "#7a5a32"); fenster(g, x + 3, y - 11, 4, 5); fenster(g, x + 19, y - 11, 4, 5); tuer(g, x + 11, y - 9, 4, 9, "#5a3a22"); fenster(g, x + 11, y - 24, 4, 4); },
    maltabalkon(g, x, y){ wand(g, x, y - 26, 26, 26, "#e8d098", "#d8c088"); for (let yy = 0; yy < 26; yy += 4) R(g, x, y - 26 + yy, 26, 1, "#d8bc80"); R(g, x + 4, y - 22, 18, 10, K); R(g, x + 5, y - 21, 16, 9, "#2e7a4a"); for (let i = 0; i < 4; i++) R(g, x + 6 + i * 4, y - 20, 2, 6, "#8ac8e8");
      R(g, x + 4, y - 12, 18, 1, K); tuer(g, x + 10, y - 9, 6, 9, "#2e7a4a"); R(g, x - 1, y - 27, 28, 2, "#c8b078"); },
    hoehle(g, x, y){ for (let i = 0; i < 34; i++){ const w = Math.max(4, Math.round(24 - i * .45)); R(g, x + 14 - w / 2, y - i, w, 1, i % 6 ? "#e0c098" : "#d0ae80"); } kreis(g, x + 14, y - 36, 4, "#a8805a"); R(g, x + 9, y - 12, 7, 12, K); R(g, x + 10, y - 11, 5, 11, "#5a3a22"); for (let i = 0; i < 3; i++) R(g, x + 10, y - 11 + i * 4, 5, 1, "#3a2414");
      fenster(g, x + 18, y - 20, 4, 4, "#3a3a44"); fenster(g, x + 7, y - 26, 3, 3, "#3a3a44"); R(g, x + 3, y - 4, 22, 4, "#c8a87a"); },
    nubisch(g, x, y){ wand(g, x, y - 20, 30, 20, "#f0dca8"); R(g, x - 1, y - 21, 32, 2, "#e0c890"); for (let i = 0; i < 10; i++){ const w = Math.round(12 * Math.sqrt(1 - (i / 10) ** 2)); R(g, x + 15 - w, y - 21 - i, w * 2, 1, "#f0dca8"); }
      for (let i = 0; i < 7; i++) R(g, x + 2 + i * 4, y - 18, 2, 2, i % 2 ? "#3a8ad0" : "#e8a030"); for (let i = 0; i < 14; i++) R(g, x + 1 + i * 2, y - 15, 1, 1, "#3a6ab8"); tuer(g, x + 12, y - 11, 6, 11, "#3a8ad0"); R(g, x + 12, y - 13, 6, 2, "#e8a030"); fenster(g, x + 4, y - 11, 4, 4, "#3a3a44"); fenster(g, x + 22, y - 11, 4, 4, "#3a3a44"); },
    riad(g, x, y){ wand(g, x, y - 22, 30, 22, "#d8885a", "#c8784a"); R(g, x - 1, y - 24, 32, 2, "#b86a40"); for (let i = 0; i < 8; i++) R(g, x + i * 4, y - 26, 2, 2, "#d8885a"); R(g, x + 10, y - 16, 10, 16, K);
      for (let i = 0; i < 6; i++){ const w = Math.round(4 * Math.sqrt(1 - (i / 6) ** 2)); R(g, x + 15 - w, y - 16 - i + 0, w * 2, 1, K); } R(g, x + 11, y - 15, 8, 15, "#2e6a5a"); for (let yy = 0; yy < 15; yy += 3) for (let xx = 0; xx < 8; xx += 3) R(g, x + 11 + xx, y - 15 + yy, 1, 1, "#f0c040");
      fenster(g, x + 3, y - 18, 3, 5, "#3a3a44"); fenster(g, x + 24, y - 18, 3, 5, "#3a3a44"); R(g, x + 1, y - 4, 4, 4, "#c8683a"); R(g, x + 2, y - 8, 2, 4, "#4a9a3a"); },
    kaphaus(g, x, y){ wand(g, x, y - 16, 30, 16, "#fbfbf6"); for (let i = 0; i < 8; i++){ const w = 34 - i; R(g, x + 15 - w / 2, y - 16 - i, w, 1, i % 2 ? "#6a5a3a" : "#7a6a48"); } wand(g, x + 10, y - 30, 10, 14, "#fbfbf6");
      for (let i = 0; i < 4; i++){ R(g, x + 9 - i, y - 30 + i * 3, 1, 3, "#fbfbf6"); R(g, x + 20 + i, y - 30 + i * 3, 1, 3, "#fbfbf6"); } kreis(g, x + 15, y - 32, 3, "#fbfbf6"); tuer(g, x + 13, y - 10, 5, 10, "#2e5a3a"); fenster(g, x + 3, y - 12, 4, 6); fenster(g, x + 23, y - 12, 4, 6); fenster(g, x + 13, y - 24, 4, 5); },
    manyatta(g, x, y){ for (let i = 0; i < 14; i++){ const w = Math.round(30 * Math.sqrt(1 - (i / 15) ** 2)); R(g, x + 15 - w / 2, y - 1 - i, w, 1, i % 3 ? "#8a6a48" : "#7a5a3a"); } R(g, x + 12, y - 8, 6, 8, K); R(g, x + 13, y - 7, 4, 7, "#3a2414");
      for (let k = 0; k < 6; k++) R(g, x + 3 + k * 5, y - 12 + (k % 2), 2, 1, "#a8885a"); R(g, x + 31, y - 10, 2, 10, "#6a4228"); R(g, x + 30, y - 9, 6, 2, "#d84838"); },
    rundhuette(g, x, y){ wand(g, x + 3, y - 12, 24, 12, "#c8955a"); for (let i = 0; i < 14; i++){ const w = Math.round(32 * (i + 1) / 14); R(g, x + 15 - w / 2, y - 26 + i, w, 1, i % 2 ? "#d8b060" : "#c8a050"); } R(g, x - 1, y - 13, 32, 1, "#a88040");
      R(g, x + 14, y - 28, 2, 2, "#a88040"); tuer(g, x + 12, y - 9, 6, 9, "#5a3a22"); for (let i = 0; i < 4; i++) R(g, x + 4 + i * 6, y - 4, 3, 1, "#e8a030"); },
    thaihaus(g, x, y){ for (const xx of [2, 12, 24]) R(g, x + xx, y - 10, 2, 10, "#6a4228"); wand(g, x, y - 22, 28, 12, "#a8743f"); for (let i = 0; i < 28; i += 4) R(g, x + i, y - 22, 1, 12, "#8a5a32"); R(g, x - 2, y - 11, 32, 2, "#6a4228");
      for (let i = 0; i < 14; i++){ const w = Math.round(30 * (i + 1) / 14); R(g, x + 14 - w / 2, y - 36 + i, w, 1, i % 2 ? "#b8482e" : "#c8583a"); } R(g, x - 3, y - 23, 3, 2, "#b8482e"); R(g, x + 28, y - 23, 3, 2, "#b8482e"); R(g, x - 4, y - 25, 2, 2, "#f0c040"); R(g, x + 30, y - 25, 2, 2, "#f0c040");
      fenster(g, x + 4, y - 19, 5, 5, "#3a3a44"); tuer(g, x + 18, y - 20, 5, 9, "#5a3a22"); for (let i = 0; i < 4; i++) R(g, x + 16 + i * 3, y - 9 + i * 2, 3, 1, "#6a4228"); },
    minka(g, x, y){ wand(g, x, y - 14, 30, 14, "#e8dcc0"); for (const xx of [0, 10, 20, 29]) R(g, x + xx, y - 14, 1, 14, "#3a2414"); R(g, x, y - 8, 30, 1, "#3a2414"); for (let i = 0; i < 16; i++){ const w = Math.round(36 * (i + 1) / 16); R(g, x + 15 - w / 2, y - 30 + i, w, 1, i % 3 ? "#b8985a" : "#a8884a"); }
      R(g, x + 6, y - 32, 18, 3, "#3a3a3a"); R(g, x + 4, y - 30, 22, 1, "#3a3a3a"); for (let i = 0; i < 3; i++) R(g, x + 2 + i * 10, y - 12, 7, 4, "#f8f4e8"); R(g, x + 11, y - 7, 8, 7, "#5a3a22"); R(g, x + 15, y - 7, 1, 7, K); },
    siheyuan(g, x, y){ wand(g, x, y - 12, 32, 12, "#a8a8a8", "#989898"); R(g, x - 2, y - 15, 36, 3, "#4a4a50"); R(g, x - 3, y - 16, 3, 2, "#4a4a50"); R(g, x + 32, y - 16, 3, 2, "#4a4a50"); for (let i = 0; i < 36; i += 2) R(g, x - 2 + i, y - 14, 1, 2, "#3a3a40");
      wand(g, x + 4, y - 24, 24, 9, "#c8282a"); R(g, x, y - 28, 32, 4, "#3a3a40"); R(g, x - 2, y - 29, 4, 2, "#3a3a40"); R(g, x + 30, y - 29, 4, 2, "#3a3a40"); for (let i = 0; i < 5; i++) fenster(g, x + 6 + i * 5, y - 22, 3, 5, "#f0c040", "#8a1a1a");
      tuer(g, x + 13, y - 10, 6, 10, "#c8282a"); R(g, x + 13, y - 11, 6, 1, "#f0c040"); kreis(g, x + 8, y - 6, 2, "#e84848"); kreis(g, x + 24, y - 6, 2, "#e84848"); },
    haveli(g, x, y){ wand(g, x, y - 30, 28, 30, "#e8b070", "#d8a060"); R(g, x - 1, y - 31, 30, 2, "#d89050"); for (let i = 0; i < 7; i++) R(g, x + i * 4, y - 33, 2, 2, "#e8b070");
      for (const yy of [-26, -16]){ R(g, x + 2, y + yy, 24, 8, K); R(g, x + 3, y + yy + 1, 22, 7, "#8a4a28"); for (let i = 0; i < 5; i++){ R(g, x + 4 + i * 4, y + yy + 2, 3, 5, "#3a6a8a"); R(g, x + 4 + i * 4, y + yy + 2, 3, 1, "#e8b070"); } }
      tuer(g, x + 11, y - 7, 6, 7, "#5a3a22"); R(g, x, y - 8, 28, 1, "#c8283a"); },
    tongkonan(g, x, y){ for (const xx of [3, 13, 23]) R(g, x + xx, y - 10, 2, 10, "#5a3a22"); wand(g, x + 2, y - 20, 26, 10, "#8a2a1a"); for (let i = 0; i < 26; i += 3){ R(g, x + 2 + i, y - 19, 2, 2, "#f0c040"); R(g, x + 3 + i, y - 15, 1, 1, "#f8f8f8"); R(g, x + 2 + i, y - 13, 2, 1, K); }
      for (let i = 0; i < 44; i++){ const u = i / 43 - .5, top = y - 30 - Math.round(u * u * 4 * 9), unten = y - 21 + Math.round(Math.abs(u) * 2); R(g, x - 7 + i, top, 1, unten - top, i % 3 ? "#3a3a30" : "#2a2a22"); R(g, x - 7 + i, top, 1, 1, "#5a5a48"); }
      R(g, x + 12, y - 34, 6, 4, "#8a2a1a"); R(g, x + 13, y - 33, 4, 2, "#f0c040"); },
    roehrenhaus(g, x, y){ const F = ["#f0c040", "#5aa8c8", "#e8806a"]; F.forEach((f, i) => { const xx = x + i * 9, h = 30 + (i % 2) * 6; wand(g, xx, y - h, 8, h, f); for (let k = 0; k < 3; k++){ R(g, xx, y - h + 6 + k * 9, 8, 1, K); R(g, xx + 1, y - h + 7 + k * 9, 6, 1, "#4a9a3a"); fenster(g, xx + 2, y - h + 2 + k * 9, 4, 3, "#3a3a44"); } R(g, xx - 1, y - h - 1, 10, 2, "#c8583a"); }); tuer(g, x + 11, y - 6, 4, 6, "#3a3a44"); },
    inselhaus(g, x, y){ wand(g, x, y - 14, 28, 14, "#f0ece0"); for (let i = 0; i < 9; i++) R(g, x + (i * 7) % 26, y - 12 + (i * 3) % 10, 2, 2, "#e0d8c8"); for (let i = 0; i < 10; i++){ const w = Math.round(34 * (i + 1) / 10); R(g, x + 14 - w / 2, y - 24 + i, w, 1, i % 2 ? "#7a8a4a" : "#8a9a5a"); }
      tuer(g, x + 12, y - 9, 5, 9, "#3aa8c8"); fenster(g, x + 4, y - 10, 4, 4, "#3aa8c8"); fenster(g, x + 21, y - 10, 4, 4, "#3aa8c8"); R(g, x + 1, y - 2, 4, 2, "#e84848"); },
    windturm(g, x, y){ wand(g, x, y - 18, 30, 18, "#e0c898", "#d0b888"); wand(g, x + 18, y - 34, 9, 16, "#e0c898"); for (let i = 0; i < 3; i++){ R(g, x + 19 + i * 3, y - 32, 1, 12, K); } R(g, x + 17, y - 35, 11, 2, "#c8b078"); R(g, x - 1, y - 19, 32, 2, "#c8b078");
      for (let i = 0; i < 6; i++) R(g, x + 2 + i * 3, y - 21, 2, 2, "#e0c898"); tuer(g, x + 6, y - 11, 6, 11, "#6a4228"); for (let yy = 0; yy < 11; yy += 3) R(g, x + 6, y - 11 + yy, 6, 1, "#8a5a32"); fenster(g, x + 20, y - 13, 3, 4, "#3a3a44"); },
    veranda(g, x, y){ wand(g, x, y - 22, 28, 22, "#e8eef4", "#d0dce8"); for (let i = 0; i < 22; i += 3) R(g, x, y - 22 + i, 28, 1, "#c8d4e0"); dreieck(g, x - 3, y - 32, 34, 10, "#5a6a7a", K); R(g, x - 3, y - 11, 34, 2, "#5a6a7a");
      for (const xx of [-2, 9, 19, 29]) R(g, x + xx, y - 9, 1, 9, "#ffffff"); R(g, x - 2, y - 4, 32, 1, "#ffffff"); fenster(g, x + 4, y - 19, 5, 5); fenster(g, x + 19, y - 19, 5, 5); fenster(g, x + 12, y - 29, 4, 3); tuer(g, x + 12, y - 9, 5, 9, "#d84838"); },
    blockhuette(g, x, y){ wand(g, x, y - 16, 28, 16, "#8a5a32"); for (let i = 0; i < 16; i += 3){ R(g, x, y - 16 + i, 28, 2, "#a8743f"); R(g, x - 2, y - 16 + i, 2, 2, "#c8955a"); R(g, x + 28, y - 16 + i, 2, 2, "#c8955a"); } dreieck(g, x - 3, y - 28, 34, 12, "#5a3a22", K);
      R(g, x + 20, y - 32, 5, 10, "#8a8a84"); for (let i = 0; i < 4; i++) R(g, x + 21, y - 30 + i * 2, 3, 1, "#6a6a64"); fenster(g, x + 4, y - 12, 5, 5, "#f8e070"); tuer(g, x + 14, y - 11, 6, 11, "#5a3a22"); R(g, x + 31, y - 6, 4, 6, "#a8743f"); },
    adobe(g, x, y){ wand(g, x, y - 18, 30, 18, "#e8906a", "#d8805a"); R(g, x - 1, y - 19, 32, 2, "#d0704a"); for (const xx of [4, 12, 20]) R(g, x + xx, y - 17, 2, 2, "#6a4228"); R(g, x, y - 18, 30, 1, "#f0c040");
      tuer(g, x + 12, y - 11, 6, 11, "#3a8ac8"); fenster(g, x + 3, y - 12, 4, 5, "#3a3a44"); R(g, x + 2, y - 13, 6, 1, "#3a8ac8"); fenster(g, x + 23, y - 12, 4, 5, "#3a3a44"); R(g, x + 22, y - 13, 6, 1, "#3a8ac8"); for (let i = 0; i < 8; i++) R(g, x + 1 + i * 4, y - 24 + (i % 2), 2, 2, ["#e84848", "#f0c040", "#4a9ad8", "#4a9a3a"][i % 4]); R(g, x, y - 24, 30, 1, K); },
    kolonial(g, x, y){ const F = ["#f0c040", "#5ac8a8", "#e868a8"]; F.forEach((f, i) => { const xx = x + i * 10; wand(g, xx, y - 26, 9, 26, f); R(g, xx - 1, y - 28, 11, 2, "#f8f8f0"); fenster(g, xx + 2, y - 22, 5, 6, "#3a6a8a"); R(g, xx + 1, y - 16, 7, 1, K); tuer(g, xx + 2, y - 10, 5, 10, "#5a3a22"); R(g, xx + 2, y - 12, 5, 2, "#f8f8f0"); }); },
    uros(g, x, y){ R(g, x - 4, y - 3, 38, 3, "#d8c060"); for (let i = 0; i < 38; i += 2) R(g, x - 4 + i, y - 3, 1, 3, "#c8a848"); for (let i = 0; i < 16; i++){ const w = Math.round(26 * Math.min(1, (i + 4) / 10)); R(g, x + 15 - w / 2, y - 3 - 16 + i, w, 1, i % 2 ? "#e0c868" : "#d0b858"); }
      R(g, x + 12, y - 10, 6, 7, "#3a2414"); for (let i = 0; i < 8; i++) R(g, x + 3 + i * 3, y - 16 + (i % 2), 1, 10, "#c8a848"); R(g, x + 30, y - 8, 12, 4, "#e0c868"); R(g, x + 40, y - 12, 3, 4, "#e0c868"); },
    queenslander(g, x, y){ for (const xx of [1, 13, 25]) R(g, x + xx, y - 8, 2, 8, "#8a5a32"); for (let i = 0; i < 28; i += 2) R(g, x + i, y - 8, 1, 8, "#a8743f"); wand(g, x, y - 22, 28, 14, "#fbf8f0"); for (let i = 0; i < 14; i += 2) R(g, x, y - 22 + i, 28, 1, "#e8e4d8");
      R(g, x - 3, y - 26, 34, 4, K); for (let i = 0; i < 34; i += 2) R(g, x - 2 + i, y - 25, 1, 3, i % 4 ? "#c8d0d8" : "#a8b0b8"); dreieck(g, x - 1, y - 33, 30, 7, "#a8b0b8", K); R(g, x - 3, y - 13, 34, 1, "#2e7a4a"); for (let i = 0; i < 17; i++) R(g, x - 2 + i * 2, y - 16, 1, 3, "#ffffff");
      fenster(g, x + 4, y - 20, 4, 4); fenster(g, x + 20, y - 20, 4, 4); tuer(g, x + 12, y - 21, 5, 8, "#2e7a4a"); for (let i = 0; i < 4; i++) R(g, x + 12 + i * 2, y - 8 + i * 2, 3, 1, "#8a5a32"); }
  };
  function haus(g, art, x, y){ (HAUS[art] || HAUS.fachwerk)(g, x, y); }

  /* ================= Sehenswürdigkeiten (cx = Mitte, y = Boden, bis 100 hoch) ================= */
  const SEH = {
    neuschwanstein(g, cx, y){ const x = cx - 40; for (let i = 0; i < 18; i++) R(g, x - 4 + i * 5, y - 6 - Math.round(Math.sin(i / 3) * 3), 6, 8, "#7a8a6a"); wand(g, x + 10, y - 40, 50, 36, "#f4f0e8", "#d8d4cc"); R(g, x + 8, y - 44, 54, 4, K); for (let i = 0; i < 9; i++) R(g, x + 9 + i * 6, y - 46, 3, 2, "#f4f0e8");
      for (const [tx, h, w] of [[2, 64, 10], [62, 56, 9], [30, 80, 12], [48, 48, 8]]){ wand(g, x + tx, y - h, w, h - 4, "#f4f0e8", "#d8d4cc"); dreieck(g, x + tx - 2, y - h - 18, w + 4, 18, "#3a5a8a", K); R(g, x + tx + w / 2 - 1, y - h - 22, 1, 4, K); for (let k = 0; k < 3; k++) fenster(g, x + tx + w / 2 - 1, y - h + 6 + k * 12, 2, 4, "#5a8ac8"); }
      for (let i = 0; i < 6; i++) fenster(g, x + 14 + i * 7, y - 32, 3, 5); for (let i = 0; i < 6; i++) fenster(g, x + 14 + i * 7, y - 20, 3, 5); tuer(g, x + 32, y - 12, 7, 8, "#5a3a22"); },
    eiffel(g, cx, y){ const C = "#8a6a4a", D = "#6a4a32"; for (let i = 0; i < 96; i++){ const q = i / 96, sp = Math.round(32 * Math.pow(1 - q, 2.2)) + 1;
        R(g, cx - sp - 2, y - i, 3, 1, D); R(g, cx + sp, y - i, 3, 1, D); if (i % 4 === 0 && sp > 3) for (let k = -sp; k < sp; k += 3) R(g, cx + k, y - i - ((k + i) % 2), 1, 1, C); }
      R(g, cx - 22, y - 24, 46, 3, K); R(g, cx - 21, y - 23, 44, 1, C); R(g, cx - 12, y - 52, 26, 3, K); R(g, cx - 6, y - 82, 14, 2, K); for (let i = 0; i < 24; i++){ const w = Math.round(14 * Math.sqrt(1 - (i / 26) ** 2)); R(g, cx - w, y - i, 1, 1, "rgba(0,0,0,0)"); }
      for (let i = 0; i < 12; i++){ const w = Math.round(12 * Math.sqrt(1 - (i / 12) ** 2)); R(g, cx - w, y - 12 + i, w * 2 + 1, 1, "rgba(0,0,0,0)"); }
      R(g, cx, y - 104, 1, 8, D); R(g, cx - 1, y - 97, 3, 2, D); },
    kolosseum(G, CX, Y){ const g = SEH._kol ||= leinwand(100, 62)[1], cx = 50, y = 61, x = cx - 48; if (SEH._kolFertig){ G.drawImage(g.canvas, CX - 50, Y - 61); return; } R(g, x, y - 56, 96, 56, K); for (let lv = 0; lv < 4; lv++){ const yy = y - 54 + lv * 13, f = lv === 0 ? "#d8c49a" : "#e0cca4"; R(g, x + 1, yy, lv === 0 && 0 ? 0 : 94, 12, f);
        for (let i = 0; i < (lv === 0 ? 14 : 13); i++){ const ax = x + 4 + i * 7; if (lv === 0 && i > 9) break; R(g, ax, yy + 4, 4, 8, lv === 0 ? "#e8d8b0" : "#5a4a3a"); R(g, ax + 1, yy + 3, 2, 1, "#5a4a3a"); } R(g, x + 1, yy + 11, 94, 1, "#b8a07a"); }
      g.save(); g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 28; i++) R(g, x + 68 + i, y - 57, 1, Math.round(i * 1.1) + (i % 4 === 0 ? 2 : 0), "#000"); g.restore();
      for (let i = 0; i < 28; i++) R(g, x + 68 + i, y - 57 + Math.round(i * 1.1) + (i % 4 === 0 ? 2 : 0), 1, 1, "#b8a07a"); SEH._kolFertig = 1; G.drawImage(g.canvas, CX - 50, Y - 61); },
    riesenrad(g, cx, y, t){ const r = 40, my = y - 50, a0 = t / 6000; R(g, cx - 22, y - 2, 44, 3, K); for (let i = 0; i < 50; i++){ R(g, cx - Math.round(i * .45), y - i, 2, 1, "#5a3a22"); R(g, cx + Math.round(i * .45), y - i, 2, 1, "#5a3a22"); }
      for (let k = 0; k < 360; k += 2){ const a = k * Math.PI / 180; R(g, cx + Math.round(Math.cos(a) * r), my + Math.round(Math.sin(a) * r), 1, 1, "#3a2414"); R(g, cx + Math.round(Math.cos(a) * (r - 3)), my + Math.round(Math.sin(a) * (r - 3)), 1, 1, "#5a3a22"); }
      for (let k = 0; k < 15; k++){ const a = a0 + k * Math.PI * 2 / 15; for (let d = 0; d < r; d += 2) R(g, cx + Math.round(Math.cos(a) * d), my + Math.round(Math.sin(a) * d), 1, 1, "#8a6a4a");
        const wx = cx + Math.round(Math.cos(a) * r), wy = my + Math.round(Math.sin(a) * r); R(g, wx - 4, wy + 1, 9, 6, K); R(g, wx - 3, wy + 2, 7, 4, "#c8282a"); R(g, wx - 2, wy + 3, 5, 2, "#f8e8b0"); }
      kreis(g, cx, my, 3, K); kreis(g, cx, my, 2, "#f0c040"); },
    alhambra(g, cx, y){ const x = cx - 50; for (let i = 0; i < 100; i++) R(g, x + i, y - 34 - Math.round(Math.sin(i / 16) * 3), 1, 34, i % 9 ? "#c8805a" : "#b8704a"); for (let i = 0; i < 25; i++) R(g, x + i * 4, y - 40, 2, 4, "#c8805a");
      for (const [tx, h] of [[8, 58], [44, 66], [80, 54]]){ wand(g, x + tx, y - h, 14, h, "#d08a5a", "#b8784a"); for (let i = 0; i < 4; i++) R(g, x + tx + i * 4, y - h - 4, 2, 4, "#d08a5a"); fenster(g, x + tx + 5, y - h + 8, 4, 6, "#3a2414"); }
      for (let i = 0; i < 6; i++){ const ax = x + 26 + i * 8; R(g, ax, y - 18, 6, 18, "#3a2414"); R(g, ax + 1, y - 20, 4, 2, "#3a2414"); R(g, ax + 2, y - 21, 2, 1, "#3a2414"); }
      for (let i = 0; i < 12; i++) R(g, x + i * 9, y - 2, 6, 2, "#4a9a3a"); for (const tx of [0, 96]){ R(g, x + tx, y - 30, 3, 30, "#2e5a2a"); R(g, x + tx - 1, y - 34, 5, 6, "#2e5a2a"); } },
    belem(g, cx, y){ R(g, cx - 50, y - 6, 100, 8, "#3a7ad0"); wand(g, cx - 26, y - 30, 52, 26, "#ece4d0", "#d8ccb4"); for (let i = 0; i < 10; i++) R(g, cx - 26 + i * 5, y - 34, 3, 4, "#ece4d0"); for (let i = 0; i < 5; i++){ R(g, cx - 22 + i * 10, y - 22, 6, 12, "#5a4a3a"); kreis(g, cx - 19 + i * 10, y - 22, 3, "#5a4a3a"); }
      wand(g, cx - 12, y - 78, 24, 48, "#ece4d0", "#d8ccb4"); for (let i = 0; i < 6; i++) R(g, cx - 12 + i * 4, y - 82, 3, 4, "#ece4d0"); for (const [dx, dy] of [[-15, -82], [12, -82], [-29, -38], [26, -38]]){ R(g, cx + dx, y + dy, 4, 8, "#ece4d0"); dreieck(g, cx + dx - 1, y + dy - 5, 6, 5, "#ece4d0", K); }
      fenster(g, cx - 4, y - 70, 8, 7, "#5a4a3a"); R(g, cx - 6, y - 62, 12, 2, "#c8b898"); fenster(g, cx - 3, y - 54, 6, 8, "#5a4a3a"); fenster(g, cx - 3, y - 42, 6, 8, "#5a4a3a"); R(g, cx - 5, y - 76, 10, 3, "#3a8a3a"); },
    mykonos(g, cx, y, t){ for (const [dx, s] of [[-32, 1], [8, .9], [40, .8]]){ const bx = cx + dx, h = Math.round(40 * s), w = Math.round(18 * s); wand(g, bx - w / 2, y - h, w, h, "#fbfbf6", "#e0e4e8"); for (let i = 0; i < 8; i++){ const ww = Math.round(w * .55 * Math.sqrt(1 - (i / 8) ** 2)); R(g, bx - ww, y - h - i, ww * 2, 1, "#a8743f"); }
      tuer(g, bx - 2, y - 9, 5, 9, "#2a6ad0"); fenster(g, bx - 1, y - h + 10, 3, 3, "#2a6ad0"); const a = t / 900 * (1 + dx / 100), my = y - h - 4;
      for (let k = 0; k < 8; k++){ const aa = a + k * Math.PI / 4; for (let d = 0; d < 22 * s; d++) R(g, bx + Math.round(Math.cos(aa) * d), my + Math.round(Math.sin(aa) * d), 1, 1, "#6a4228"); const ex = bx + Math.round(Math.cos(aa) * 14 * s), ey = my + Math.round(Math.sin(aa) * 14 * s); R(g, ex - 1, ey - 1, 3, 3, "#f4ecd8"); } kreis(g, bx, my, 2, K); } },
    dubrovnik(g, cx, y){ const x = cx - 52; R(g, x, y - 34, 104, 34, K); R(g, x + 1, y - 33, 102, 33, "#d8c8a0"); for (let i = 0; i < 26; i++) R(g, x + 1 + i * 4, y - 37, 2, 4, "#d8c8a0"); for (let yy = 0; yy < 32; yy += 4) for (let xx = (yy % 8) ? 0 : 4; xx < 100; xx += 8) R(g, x + 2 + xx, y - 32 + yy, 6, 1, "#c4b088");
      wand(g, x + 4, y - 60, 22, 26, "#d8c8a0", "#c4b088"); for (let i = 0; i < 6; i++) R(g, x + 4 + i * 4, y - 64, 2, 4, "#d8c8a0"); fenster(g, x + 12, y - 52, 5, 6, "#3a3a44");
      for (let i = 0; i < 9; i++){ const hx = x + 30 + i * 8, hh = 10 + (i % 3) * 4; R(g, hx, y - 34 - hh, 7, hh, "#f0e4c8"); dreieck(g, hx - 1, y - 40 - hh, 9, 6, "#d0583a", K); } wand(g, x + 82, y - 66, 10, 32, "#d8c8a0"); dreieck(g, x + 81, y - 72, 12, 6, "#d0583a", K); R(g, x + 85, y - 60, 4, 4, "#f0e8d8"); R(g, x + 86, y - 59, 2, 1, K); },
    kinderdijk(g, cx, y, t){ R(g, cx - 56, y - 6, 112, 6, "#4a7ab8"); for (const [dx, s] of [[-30, 1], [24, .8]]){ const bx = cx + dx, h = Math.round(54 * s); for (let i = 0; i < h; i++){ const w = Math.round((8 + 8 * (i / h)) * s); R(g, bx - w, y - 6 - h + i, w * 2, 1, i % 5 ? "#5a4a3a" : "#4a3a2a"); }
      dreieck(g, bx - 8 * s, y - 6 - h - 8, 16 * s, 8, "#6a5a4a", K); tuer(g, bx - 2, y - 14, 4, 8, "#2e5a3a"); fenster(g, bx - 1, y - h, 3, 3, "#f8f4e8"); const a = t / 1500 + dx, my = y - 6 - h - 2;
      for (let k = 0; k < 4; k++){ const aa = a + k * Math.PI / 2, ca = Math.cos(aa), sa = Math.sin(aa); for (let d = 2; d < 34 * s; d++){ R(g, bx + Math.round(ca * d), my + Math.round(sa * d), 1, 1, "#3a2414"); if (d > 8) for (let q = 1; q < 6 * s; q++) R(g, bx + Math.round(ca * d - sa * q), my + Math.round(sa * d + ca * q), 1, 1, (d + q) % 3 ? "#f4ecd8" : "#c8b898"); } } kreis(g, bx, my, 2, K); } },
    bigben(g, cx, y){ wand(g, cx - 9, y - 80, 18, 80, "#d8c088", "#c0a870"); for (let i = 0; i < 80; i += 5) R(g, cx - 9, y - 80 + i, 18, 1, "#b8a068"); for (let i = 0; i < 8; i++) fenster(g, cx - 5, y - 74 + i * 9 + 30 > y - 8 ? y - 14 : y - 46 + i * 5, 2, 3, "#5a4a3a");
      R(g, cx - 11, y - 82, 22, 4, K); wand(g, cx - 11, y - 100, 22, 18, "#d8c088"); kreis(g, cx, y - 91, 7, K); kreis(g, cx, y - 91, 6, "#f8f4e0"); R(g, cx, y - 96, 1, 5, K); R(g, cx, y - 91, 4, 1, K); for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6; R(g, cx + Math.round(Math.cos(a) * 5), y - 91 + Math.round(Math.sin(a) * 5), 1, 1, "#8a6a3a"); }
      R(g, cx - 10, y - 104, 20, 4, K); R(g, cx - 9, y - 103, 18, 2, "#3a6a5a"); dreieck(g, cx - 8, y - 124, 16, 20, "#3a5a4a", K); R(g, cx, y - 128, 1, 4, "#f0c040");
      for (let i = 0; i < 3; i++) R(g, cx + 12 + i * 12, y - 34 + (i % 2) * 4, 10, 34 - (i % 2) * 4, "#d0b880"); },
    moher(g, cx, y, t){ R(g, cx - 70, y - 14, 140, 14, "#3a6ab8"); for (let x = cx - 70; x < cx + 70; x++){ const top = y - 60 + Math.round(Math.sin(x / 9) * 3 + ((x - cx + 70) / 140) * 10), bot = y - 6 - Math.round(Math.sin(x / 7) * 4); if (x > cx - 20) { R(g, x, top, 1, bot - top, (x % 4) ? "#5a5248" : "#4a4238"); R(g, x, top, 1, 3, "#4aa83a"); for (let k = top + 8; k < bot; k += 7) R(g, x, k, 1, 1, "#6a6258"); } }
      for (let k = 0; k < 14; k++) R(g, cx - 66 + (k * 23 + t / 50) % 70, y - 8 + (k % 3) * 2, 5, 1, "#e8f0f8"); for (let x = cx - 20; x < cx + 70; x += 4) R(g, x, y - 7, 3, 2, "#f8f8f8"); },
    fjord(g, cx, y, t){ R(g, cx - 70, y - 40, 140, 40, "#2e5a8a"); for (let x = cx - 70; x < cx + 70; x++){ const l = x < cx - 20, h = l ? 90 - Math.abs(x - cx + 50) : 90 - Math.abs(x - cx - 40); if (h <= 0) continue; R(g, x, y - 36 - h * .7, 1, h * .7, l ? "#4a5a4a" : "#3a4a3a"); R(g, x, y - 36 - h * .7, 1, 2, "#f8f8fc"); }
      for (let i = 0; i < 40; i++) R(g, cx + 26 + Math.round(Math.sin(i / 3)), y - 70 + i, 2, 1, "#e8f4fc"); schiff(g, cx - 10 + ((t / 200) % 40), y - 20, t, true); for (let k = 0; k < 16; k++) R(g, cx - 66 + (k * 17) % 130, y - 30 + (k * 7) % 26, 4, 1, "#5a8ac0"); },
    vasa(g, cx, y, t){ const x = cx - 48, w = Math.sin(t / 900); R(g, x - 4, y - 6, 104, 6, "#3a6ab0"); R(g, x, y - 24 + w, 92, 18, K); R(g, x + 2, y - 23 + w, 88, 16, "#6a4228"); for (let i = 0; i < 9; i++) R(g, x + 8 + i * 9, y - 16 + w, 4, 3, "#c8282a"); R(g, x + 2, y - 23 + w, 88, 2, "#f0c040");
      wand(g, x + 72, y - 40 + w, 20, 16, "#6a4228"); R(g, x + 72, y - 40 + w, 20, 2, "#f0c040"); for (let i = 0; i < 3; i++) R(g, x + 75 + i * 6, y - 34 + w, 3, 4, "#f0c040"); R(g, x - 10, y - 22 + w, 12, 2, "#6a4228");
      for (const [mx, h] of [[20, 70], [46, 80], [70, 60]]){ R(g, x + mx, y - 24 - h + w, 2, h, "#3a2414"); for (let k = 0; k < 3; k++){ const sw = 20 - k * 4; R(g, x + mx - sw / 2, y - 24 - h + 8 + k * 18 + w, sw + 2, 14, "#f4ecd8"); R(g, x + mx - sw / 2, y - 24 - h + 8 + k * 18 + w, sw + 2, 1, K); } R(g, x + mx + 2, y - 26 - h + w, 6, 3, "#3a6ad0"); R(g, x + mx + 2, y - 25 - h + w, 6, 1, "#f0c040"); } },
    nyhavnhafen(g, cx, y, t){ R(g, cx - 60, y - 10, 120, 10, "#2e5a8a"); const F = ["#d84838", "#f0c040", "#4a8ac8", "#e88030", "#f4ecd8", "#5aa868", "#d84838", "#f0c040"]; F.forEach((f, i) => { const x = cx - 60 + i * 15, h = 40 + (i % 3) * 6; wand(g, x, y - 10 - h, 14, h, f); dreieck(g, x - 1, y - 18 - h, 16, 8, "#b8482e", K); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fenster(g, x + 2 + c * 4, y - 6 - h + r * 9, 2, 4, "#f8f8f8"); });
      for (const [bx, f] of [[-40, "#2e5a3a"], [10, "#d84838"]]){ const x = cx + bx + Math.sin(t / 800) * 1; R(g, x, y - 6, 30, 5, K); R(g, x + 1, y - 5, 28, 3, f); R(g, x + 14, y - 30, 1, 24, "#5a3a22"); } },
    geysir(g, cx, y, t){ const p = (t % 9000) / 9000, hoch = p < .25 ? Math.sin(p / .25 * Math.PI) * 90 : 0; oval(g, cx, y - 3, 30, 5, "#8ac8d8"); oval(g, cx, y - 3, 22, 3, "#5ab0d0"); oval(g, cx, y - 3, 8, 2, "#2e7ab0");
      if (hoch > 2){ for (let i = 0; i < hoch; i++){ const w = Math.round(4 + i / 10 + Math.sin(i / 3 + t / 100) * 2); R(g, cx - w, y - 4 - i, w * 2, 1, i % 3 ? "#f0f8ff" : "#d8ecf8"); } oval(g, cx, y - hoch, 14, 8, "#f8fcff"); }
      else { for (let k = 0; k < 6; k++){ const yy = (t / 30 + k * 12) % 50; R(g, cx - 10 + k * 4, y - 6 - yy, 3, 3, `rgba(240,248,255,${.6 - yy / 90})`); } }
      for (let k = 0; k < 8; k++) R(g, cx - 38 + k * 10, y - 1, 6, 2, "#c8b890"); },
    nordlicht(g, cx, y, t){ for (let x = cx - 70; x < cx + 70; x++){ const yy = y - 90 + Math.sin(x / 20 + t / 2500) * 10 + Math.sin(x / 7 + t / 1300) * 3; for (let k = 0; k < 30; k++) R(g, x, yy + k, 1, 1, k < 6 ? "rgba(140,255,170,.8)" : k < 16 ? "rgba(90,230,150,.45)" : "rgba(150,120,230,.25)"); }
      for (const [dx, f] of [[-24, 0], [10, 1]]){ const x = cx + dx; R(g, x, y - 12, 16, 8, K); R(g, x + 1, y - 11, 14, 6, "#8a6a4a"); R(g, x + 4, y - 18, 2, 6, "#8a6a4a"); R(g, x + 3, y - 20, 1, 2, "#8a6a4a"); R(g, x + 6, y - 20, 1, 2, "#8a6a4a"); R(g, x + 12, y - 5, 2, 5, K); R(g, x + 2, y - 5, 2, 5, K); }
      R(g, cx + 30, y - 6, 22, 6, "#a8743f"); R(g, cx + 30, y - 4, 22, 1, "#6a4228"); },
    karlsbruecke(g, cx, y, t){ R(g, cx - 64, y - 14, 128, 14, "#3a6ab0"); for (let k = 0; k < 10; k++) R(g, cx - 60 + (k * 31 + t / 70) % 120, y - 8 + k % 3, 4, 1, "#8ac0f0"); const x0 = cx - 50; R(g, x0, y - 32, 100, 8, "#7a6a5a"); R(g, x0, y - 33, 100, 1, K);
      for (let i = 0; i < 5; i++){ const ax = x0 + 4 + i * 20; for (let k = 0; k < 16; k++){ const w = Math.round(8 * Math.sqrt(1 - (k / 16) ** 2)); R(g, ax + 8 - w, y - 24 + k, w * 2, 1, "#3a6ab0"); } R(g, ax + 6, y - 24, 4, 24, "#6a5a4a"); }
      for (let i = 0; i < 6; i++){ R(g, x0 + 8 + i * 17, y - 40, 3, 7, "#3a3a3a"); kreis(g, x0 + 9 + i * 17, y - 42, 2, "#3a3a3a"); }
      for (const tx of [-62, 48]){ wand(g, cx + tx, y - 74, 14, 46, "#6a5a4a", "#5a4a3a"); dreieck(g, cx + tx - 2, y - 92, 18, 18, "#3a3a44", K); R(g, cx + tx + 4, y - 40, 6, 12, "#3a2a1a"); R(g, cx + tx + 4, y - 60, 6, 6, "#f0c040"); } },
    kettenbruecke(g, cx, y, t){ R(g, cx - 66, y - 12, 132, 12, "#4a7ab8"); R(g, cx - 66, y - 26, 132, 5, "#8a8a84"); R(g, cx - 66, y - 26, 132, 1, K);
      for (const tx of [-30, 22]){ wand(g, cx + tx, y - 62, 10, 50, "#d8c8a8", "#c0b090"); R(g, cx + tx - 2, y - 64, 14, 3, "#c0b090"); R(g, cx + tx + 2, y - 50, 6, 26, "#3a6ab0"); kreis(g, cx + tx + 5, y - 50, 3, "#3a6ab0"); }
      for (const [a, b] of [[-66, -25], [-20, 27], [32, 66]]) for (let x = a; x < b; x++){ const u = (x - a) / (b - a), s = Math.round(4 * u * (1 - u) * 30); R(g, cx + x, y - 62 + s, 1, 2, "#3a3a44"); if (x % 4 === 0) R(g, cx + x, y - 60 + s, 1, 34 - s, "#5a5a64"); }
      for (let i = 0; i < 10; i++) R(g, cx - 60 + i * 13, y - 30, 1, 4, "#f0c040"); for (let k = 0; k < 8; k++) R(g, cx - 60 + (k * 29 + t / 70) % 120, y - 6 + k % 3, 4, 1, "#a8d0f8"); },
    tuchhallen(g, cx, y){ const x = cx - 52; wand(g, x, y - 34, 104, 34, "#e8d8b0", "#d0c098"); for (let i = 0; i < 26; i++){ R(g, x + i * 4, y - 40, 3, 6, "#e8d8b0"); kreis(g, x + i * 4 + 1, y - 42, 1, "#e8d8b0"); } R(g, x - 2, y - 36, 108, 2, "#c8583a");
      for (let i = 0; i < 10; i++){ const ax = x + 4 + i * 10; R(g, ax, y - 18, 7, 18, "#5a4a3a"); for (let k = 0; k < 4; k++){ const w = Math.round(3.5 * Math.sqrt(1 - (k / 4) ** 2)); R(g, ax + 3.5 - w, y - 18 - k, w * 2, 1, "#5a4a3a"); } }
      for (let i = 0; i < 8; i++) fenster(g, x + 8 + i * 12, y - 30, 4, 5, "#5a4a3a"); for (const tx of [0, 92]) R(g, x + tx + 4, y - 50, 4, 14, "#e8d8b0"); R(g, x + 40, y - 54, 24, 18, "#3a6a5a"); dreieck(g, x + 40, y - 64, 24, 10, "#3a6a5a", K); },
    grotte(g, cx, y, t){ R(g, cx - 70, y - 30, 140, 30, "#1a8ad0"); for (let x = cx - 70; x < cx + 70; x++){ const h = 90 - Math.abs(x - cx) * .4 + Math.sin(x / 6) * 4; R(g, x, y - 30 - h + 40, 1, h - 10, x % 5 ? "#d8b878" : "#c8a868"); }
      for (let k = 0; k < 26; k++){ const w = Math.round(22 * Math.sqrt(1 - (k / 26) ** 2)); R(g, cx - w, y - 30 - 26 + k + 26, w * 2, 1, "#2ab0f0"); } for (let k = 0; k < 26; k++){ const w = Math.round(22 * Math.sqrt(1 - (k / 26) ** 2)); R(g, cx - w, y - 56 + (26 - k), w * 2, 1, "#2a6ab0"); }
      for (let k = 0; k < 12; k++) R(g, cx - 60 + (k * 23 + t / 60) % 120, y - 20 + (k * 5) % 16, 4, 1, "#8ae0ff");
      const bx = cx - 50 + Math.sin(t / 1500) * 6; R(g, bx, y - 14, 26, 5, K); R(g, bx + 1, y - 13, 24, 3, "#f0c040"); R(g, bx + 1, y - 11, 24, 1, "#3a84c8"); R(g, bx + 22, y - 13, 2, 2, K); R(g, bx + 22, y - 13, 1, 1, "#f8f8f8"); },
    ballone(g, cx, y, t){ const F = [["#d84838", "#f0c040"], ["#3a84c8", "#f8f8f8"], ["#4a9a3a", "#f0c040"], ["#e868a8", "#f8f8f8"], ["#e88030", "#3a5a8a"]];
      F.forEach(([a, b], i) => { const x = cx - 56 + i * 28 + Math.sin(t / 2000 + i) * 4, yy = y - 40 - (i % 3) * 22 - Math.sin(t / 1700 + i * 2) * 5, r = 9 + (i % 2) * 2;
        kreis(g, x, yy, r + 1, K); for (let k = -r; k <= r; k++){ const w = Math.floor(Math.sqrt(r * r - k * k + r * .8)); for (let q = -w; q <= w; q++) R(g, x + q, yy + k, 1, 1, Math.floor((q + 20) / 3) % 2 ? a : b); }
        R(g, x - 4, yy + r, 1, 5, K); R(g, x + 3, yy + r, 1, 5, K); R(g, x - 4, yy + r + 5, 8, 4, "#8a5a32"); R(g, x - 4, yy + r + 5, 8, 1, K); });
      for (const [x, hh] of [[cx - 60, 30], [cx + 44, 40], [cx + 60, 26]]){ for (let i = 0; i < hh; i++){ const w = Math.max(3, Math.round(9 - i / 6)); R(g, x - w / 2, y - i, w, 1, "#e0c098"); } kreis(g, x, y - hh - 2, 4, "#8a6a4a"); } },
    pyramiden(g, cx, y){ for (const [dx, h] of [[-36, 62], [20, 72], [58, 38]]){ for (let i = 0; i < h; i++){ const w = h - i; R(g, cx + dx - w, y - i, w, 1, i % 4 ? "#e0b868" : "#c8a050"); R(g, cx + dx, y - i, w, 1, i % 4 ? "#c89848" : "#b08838"); } if (h > 70) for (let i = 0; i < 8; i++) R(g, cx + dx - 8 + i, y - h + 8 - i, 16 - i * 2, 1, "#f0d8a0"); }
      const sx = cx - 64; R(g, sx, y - 10, 22, 10, "#d8b068"); R(g, sx + 16, y - 18, 8, 10, "#d8b068"); R(g, sx + 15, y - 19, 10, 3, "#c8a050"); R(g, sx + 21, y - 14, 1, 1, K); R(g, sx + 15, y - 16, 2, 6, "#3a6ab0"); R(g, sx + 23, y - 16, 2, 6, "#3a6ab0"); R(g, sx - 2, y - 4, 4, 4, "#d8b068"); },
    markt(g, cx, y){ const x = cx - 56; for (let i = 0; i < 5; i++){ const sx = x + i * 24, f = ["#d84838", "#f0c040", "#3a84c8", "#e88030", "#4a9a3a"][i]; R(g, sx + 1, y - 30, 1, 30, "#6a4228"); R(g, sx + 20, y - 30, 1, 30, "#6a4228"); R(g, sx - 1, y - 34, 24, 6, K); for (let k = 0; k < 22; k++) R(g, sx + k, y - 33, 1, 4, k % 4 < 2 ? f : "#f8f4e8");
        R(g, sx, y - 12, 22, 12, "#8a5a32"); for (let k = 0; k < 4; k++) kreis(g, sx + 3 + k * 5, y - 14, 2, ["#c8282a", "#f0a020", "#e8c040", "#8a4a28"][(k + i) % 4]); if (i === 2) for (let k = 0; k < 4; k++){ R(g, sx + 3 + k * 5, y - 26, 3, 5, "#f0c040"); R(g, sx + 4 + k * 5, y - 28, 1, 2, K); } }
      R(g, x + 110, y - 80, 10, 80, "#c8805a"); for (let i = 0; i < 4; i++) R(g, x + 110 + i * 3, y - 84, 2, 4, "#c8805a"); fenster(g, x + 113, y - 70, 4, 6, "#2e6a5a"); fenster(g, x + 113, y - 50, 4, 6, "#2e6a5a"); },
    tafelberg(g, cx, y){ for (let x = cx - 70; x < cx + 70; x++){ const d = Math.abs(x - cx), top = d < 40 ? y - 80 + Math.round(Math.sin(x / 5) * 1) : y - 80 + (d - 40) * 2.2; R(g, x, top, 1, y - top, x % 6 ? "#7a7a6a" : "#6a6a5a"); for (let k = top + 10; k < y; k += 9) R(g, x, k, 1, 2, "#8a8a7a"); }
      for (let x = cx - 44; x < cx + 44; x++) R(g, x, y - 84 + Math.round(Math.sin(x / 9 + 1) * 2), 1, 4, "#f8f8f8"); for (let x = cx - 70; x < cx + 70; x += 5) R(g, x, y - 8, 4, 8, "#4a7a3a");
      for (let k = 0; k < 6; k++){ const px = cx - 60 + k * 7; R(g, px, y - 7, 4, 6, K); R(g, px + 1, y - 6, 2, 4, "#f8f8f8"); R(g, px + 1, y - 8, 2, 1, "#f0a020"); } },
    safari(g, cx, y, t){ const gx = cx - 30 + Math.sin(t / 3000) * 6; R(g, gx, y - 22, 3, 22, "#c8a050"); R(g, gx + 10, y - 22, 3, 22, "#c8a050"); R(g, gx - 1, y - 30, 16, 10, "#e0b860"); for (let i = 0; i < 24; i++) R(g, gx + 12 + Math.round(i * .3), y - 30 - i, 4, 1, "#e0b860"); R(g, gx + 16, y - 56, 8, 5, "#e0b860"); R(g, gx + 17, y - 58, 1, 2, K); R(g, gx + 20, y - 58, 1, 2, K); R(g, gx + 21, y - 54, 1, 1, K);
      for (const [px, py] of [[2, -28], [8, -26], [13, -40], [14, -32], [5, -24]]) R(g, gx + px, y + py, 3, 2, "#8a5a2a");
      const ex = cx + 22; oval(g, ex, y - 18, 18, 12, "#8a8a8a"); R(g, ex - 14, y - 12, 6, 12, "#7a7a7a"); R(g, ex + 8, y - 12, 6, 12, "#7a7a7a"); oval(g, ex + 18, y - 22, 9, 8, "#8a8a8a"); R(g, ex + 24, y - 20, 4, 16, "#7a7a7a"); oval(g, ex + 12, y - 22, 5, 8, "#9a9a9a"); R(g, ex + 20, y - 25, 1, 1, K); R(g, ex + 26, y - 16, 4, 1, "#f8f8f0");
      baum(g, "akazie", cx + 56, y, t); baum(g, "akazie", cx - 60, y - 4, t); },
    kilimandscharo(g, cx, y){ for (let x = cx - 80; x < cx + 80; x++){ const d = Math.abs(x - cx), top = d < 18 ? y - 90 + Math.round(Math.sin(x / 3)) : y - 90 + (d - 18) * 1.2; R(g, x, top, 1, y - top, "#6a6a62"); if (top < y - 76) R(g, x, top, 1, y - 76 - top + (x % 5), "#f8fcff"); for (let k = top + 14; k < y; k += 11) R(g, x, k, 1, 1, "#7a7a70"); }
      for (let x = cx - 80; x < cx + 80; x++) R(g, x, y - 40 + Math.round(Math.sin(x / 11) * 2), 1, 3, "rgba(255,255,255,.6)"); baum(g, "akazie", cx - 50, y, 0); baum(g, "akazie", cx + 40, y, 0); },
    schwimmmarkt(g, cx, y, t){ R(g, cx - 66, y - 22, 132, 22, "#5a8a6a"); for (let k = 0; k < 12; k++) R(g, cx - 62 + (k * 23 + t / 80) % 124, y - 16 + k % 4 * 3, 4, 1, "#8ab89a");
      for (let i = 0; i < 4; i++){ const bx = cx - 60 + i * 32 + Math.sin(t / 1200 + i) * 3, by = y - 12 - (i % 2) * 6; R(g, bx, by, 28, 5, K); R(g, bx + 1, by + 1, 26, 3, "#8a5a32"); R(g, bx - 3, by - 1, 4, 3, "#8a5a32"); R(g, bx + 27, by - 1, 4, 3, "#8a5a32");
        for (let k = 0; k < 5; k++) kreis(g, bx + 4 + k * 5, by - 1, 2, ["#f0c040", "#e84848", "#4a9a3a", "#e88030", "#e868a8"][(k + i) % 5]); R(g, bx + 12, by - 10, 4, 7, "#3a84c8"); dreieck(g, bx + 8, by - 16, 12, 6, "#e0c070", K); R(g, bx + 13, by - 13, 2, 3, "#f0c098"); }
      for (const [dx, h] of [[-66, 40], [44, 34]]){ for (const px of [4, 18]) R(g, cx + dx + px, y - 22, 2, 8, "#5a3a22"); wand(g, cx + dx, y - 22 - h + 14, 24, h - 14, "#a8743f"); dreieck(g, cx + dx - 3, y - 22 - h, 30, 14, "#c8583a", K); } },
    fuji(g, cx, y){ for (let x = cx - 90; x < cx + 90; x++){ const d = Math.abs(x - cx), top = d < 8 ? y - 92 : y - 92 + Math.pow(d - 8, 1.18) * .95; if (top > y) continue; R(g, x, top, 1, y - top, "#4a5a8a"); if (top < y - 64) R(g, x, top, 1, Math.max(0, y - 64 - top + Math.round(Math.sin(x / 2.3) * 3)), "#f8fcff"); }
      for (let k = 0; k < 8; k++) R(g, cx - 8 + k * 2, y - 92, 1, 1 + (k % 2), "#e0e8f0"); oval(g, cx - 40, y - 54, 22, 3, "rgba(255,255,255,.75)"); oval(g, cx + 46, y - 46, 26, 3, "rgba(255,255,255,.7)"); for (let i = 0; i < 8; i++) baum(g, "kirsch", cx - 80 + i * 22, y + 2, 0); },
    mauer(g, cx, y){ let py = y - 24; for (let x = cx - 80; x < cx + 80; x++){ py = y - 30 - Math.round(Math.sin((x - cx) / 22) * 22 + Math.sin(x / 9) * 3); R(g, x, py, 1, 8, "#a89878"); R(g, x, py + 8, 1, y - py - 8, "#6a8a5a"); if (x % 4 < 2) R(g, x, py - 3, 1, 3, "#a89878"); R(g, x, py + 7, 1, 1, "#7a6a52"); }
      for (const tx of [-56, -2, 52]){ const ty = y - 30 - Math.round(Math.sin(tx / 22) * 22 + Math.sin((cx + tx) / 9) * 3); wand(g, cx + tx - 6, ty - 14, 12, 16, "#b8a888", "#9a8a6a"); for (let i = 0; i < 3; i++) R(g, cx + tx - 6 + i * 5, ty - 17, 3, 3, "#b8a888"); fenster(g, cx + tx - 1, ty - 9, 2, 4, "#3a3a32"); } },
    hawamahal(g, cx, y){ const x = cx - 44; for (let lv = 0; lv < 5; lv++){ const w = 88 - lv * 10, xx = cx - w / 2, yy = y - 18 - lv * 16; wand(g, xx, yy, w, 16, "#e8806a", "#d8705a"); for (let i = 0; i < Math.floor(w / 8); i++){ const bx = xx + 2 + i * 8; R(g, bx, yy + 3, 6, 11, "#d0604a"); R(g, bx + 1, yy + 5, 4, 7, "#5a3a3a"); kreis(g, bx + 3, yy + 2, 3, "#f0a888"); R(g, bx + 1, yy + 12, 4, 1, "#f8f0e0"); } }
      wand(g, x, y - 18, 88, 18, "#e8806a"); tuer(g, cx - 5, y - 12, 10, 12, "#5a3a22"); for (let i = 0; i < 4; i++){ kreis(g, cx - 18 + i * 12, y - 102, 3, "#e8806a"); R(g, cx - 18 + i * 12, y - 107, 1, 3, "#f0c040"); } },
    reisterrassen(g, cx, y){ for (let i = 0; i < 9; i++){ const yy = y - 90 + i * 10; for (let x = cx - 80; x < cx + 80; x++){ const q = yy + Math.round(Math.sin(x / 24 + i * .7) * 4); R(g, x, q, 1, 6, i % 2 ? "#6ac84a" : "#7ad85a"); R(g, x, q + 6, 1, 3, "#5a4a2a"); if ((x + i * 5) % 7 === 0) R(g, x, q + 1, 1, 2, "#a8e8f8"); } }
      baum(g, "palme", cx - 60, y - 70, 0); baum(g, "palme", cx + 56, y - 50, 0); const bx = cx + 10; R(g, bx, y - 32, 1, 8, "#5a3a22"); dreieck(g, bx - 5, y - 38, 11, 5, "#e0c070", K); R(g, bx - 2, y - 32, 5, 6, "#3a84c8"); },
    halong(g, cx, y, t){ R(g, cx - 80, y - 46, 160, 46, "#3a8ab0"); for (const [dx, w, h, f] of [[-60, 18, 70, "#4a6a4a"], [-30, 14, 50, "#3a5a3a"], [10, 22, 80, "#4a6a4a"], [44, 12, 46, "#5a7a5a"], [66, 16, 60, "#3a5a3a"]]){ for (let i = 0; i < h; i++){ const ww = Math.round(w * (1 - Math.pow(i / h, 3) * .8)); R(g, cx + dx - ww / 2, y - 30 - i, ww, 1, f); if (i > h - 6) R(g, cx + dx - ww / 2, y - 30 - i, ww, 1, "#5a9a4a"); } }
      for (let k = 0; k < 16; k++) R(g, cx - 76 + (k * 19 + t / 70) % 150, y - 26 + (k * 7) % 22, 4, 1, "#6ab0d0");
      const sx = cx - 20 + Math.sin(t / 2500) * 10; R(g, sx, y - 14, 30, 6, K); R(g, sx + 1, y - 13, 28, 4, "#8a4a28"); R(g, sx + 14, y - 44, 1, 30, "#3a2414"); for (let k = 0; k < 4; k++) R(g, sx + 5, y - 42 + k * 7, 20, 6, "#c8583a"); },
    bungalows(g, cx, y, t){ R(g, cx - 80, y - 30, 160, 30, "#2ab8c8"); R(g, cx - 80, y - 30, 160, 1, "#8ae8f0"); for (let k = 0; k < 14; k++) R(g, cx - 76 + (k * 29 + t / 60) % 150, y - 24 + (k * 5) % 20, 5, 1, "#a8f0f8"); R(g, cx - 70, y - 20, 140, 2, "#a8743f");
      for (let i = 0; i < 4; i++){ const bx = cx - 66 + i * 34; R(g, bx + 2, y - 24, 2, 14, "#6a4228"); R(g, bx + 20, y - 24, 2, 14, "#6a4228"); wand(g, bx, y - 34, 24, 10, "#c8955a"); for (let k = 0; k < 9; k++){ const w = Math.round(30 * (k + 1) / 9); R(g, bx + 12 - w / 2, y - 43 + k, w, 1, k % 2 ? "#8a7a4a" : "#a8985a"); } fenster(g, bx + 4, y - 31, 6, 4, "#3aa8c8"); R(g, bx + 14, y - 32, 4, 8, "#5a3a22"); } },
    burjkhalifa(g, cx, y){ for (let i = 0; i < 122; i++){ const q = i / 122, w = Math.max(1, Math.round(18 * Math.pow(1 - q, 1.4))); R(g, cx - w, y - i, w * 2, 1, "#b8c8d8"); R(g, cx - w, y - i, 1, 1, "#8aa0b8"); R(g, cx + w - 1, y - i, 1, 1, "#e0e8f0"); if (i % 14 === 0) R(g, cx - w - 1, y - i, w * 2 + 2, 1, "#8aa0b8"); }
      for (let i = 0; i < 50; i += 3) R(g, cx - 2, y - 20 - i, 1, 2, "#e8f4fc"); R(g, cx, y - 132, 1, 10, "#a8b8c8"); for (const [dx, h] of [[-50, 40], [-34, 54], [36, 46], [54, 30]]){ R(g, cx + dx, y - h, 12, h, "#a8b4c0"); for (let k = 0; k < h - 4; k += 4) R(g, cx + dx + 2, y - h + 2 + k, 8, 1, "#d0e4f4"); } },
    goldengate(g, cx, y, t){ R(g, cx - 80, y - 18, 160, 18, "#3a6ab0"); for (let k = 0; k < 10; k++) R(g, cx - 76 + (k * 31 + t / 70) % 150, y - 12 + k % 3 * 3, 4, 1, "#8ac0f0"); R(g, cx - 80, y - 30, 160, 4, "#c8482a"); R(g, cx - 80, y - 30, 160, 1, K);
      for (const tx of [-40, 34]){ R(g, cx + tx, y - 100, 3, 82, "#c8482a"); R(g, cx + tx + 7, y - 100, 3, 82, "#c8482a"); for (const yy of [-98, -80, -60, -42]) R(g, cx + tx, y + yy, 10, 3, "#c8482a"); }
      for (const [a, b] of [[-80, -38], [-36, 36], [38, 80]]) for (let x = a; x < b; x++){ const u = (x - a) / (b - a), s = a < -60 ? Math.round(u * u * 70) : b > 60 ? Math.round((1 - u) * (1 - u) * 70) : Math.round(4 * u * (1 - u) * 66); const yy = a < -60 ? y - 30 - s : b > 60 ? y - 30 - s : y - 98 + s; R(g, cx + x, yy, 1, 1, "#d8583a"); if (x % 3 === 0) R(g, cx + x, yy, 1, y - 30 - yy, "rgba(200,72,42,.6)"); }
      oval(g, cx + 20, y - 70, 30, 4, "rgba(255,255,255,.6)"); },
    niagara(g, cx, y, t){ for (let x = cx - 80; x < cx + 80; x++){ const top = y - 70 + Math.round(Math.sin(x / 15) * 3); R(g, x, top - 20, 1, 20, "#3f8a34"); R(g, x, top - 4, 1, 4, "#4a8ad8"); for (let k = 0; k < 56; k++){ const f = ((k + t / 30 + x * 3) % 9) < 3 ? "#f0f8ff" : ((k + x) % 5) ? "#8ac8f0" : "#5aa8e0"; R(g, x, top + k, 1, 1, f); } }
      for (let x = cx - 80; x < cx + 80; x += 2){ const h = 6 + Math.round(Math.sin(x / 4 + t / 300) * 3); R(g, x, y - 18 - h, 3, h + 4, "rgba(255,255,255,.75)"); } R(g, cx - 80, y - 14, 160, 14, "#3a7ab8");
      const bx = cx - 30 + Math.sin(t / 2000) * 20; R(g, bx, y - 12, 26, 5, K); R(g, bx + 1, y - 11, 24, 3, "#f8f8f8"); R(g, bx + 6, y - 18, 12, 6, "#3a84c8"); for (let k = 0; k < 4; k++) R(g, bx + 7 + k * 3, y - 16, 1, 2, "#e84898"); },
    cenote(g, cx, y, t){ for (let x = cx - 80; x < cx + 80; x++){ const d = Math.abs(x - cx), loch = d < 46; R(g, x, y - 60, 1, 60, x % 7 ? "#b8a880" : "#a89870"); if (loch){ const tief = Math.round(Math.sqrt(46 * 46 - d * d) * .9); R(g, x, y - 52, 1, tief, "#7a6a4a"); R(g, x, y - 52 + tief - 14, 1, 14, (x + Math.floor(t / 300)) % 9 ? "#2ac0d0" : "#8af0f8"); } }
      for (let i = 0; i < 9; i++){ const vx = cx - 40 + i * 10; for (let k = 0; k < 10 + (i * 7) % 16; k++) R(g, vx + Math.round(Math.sin(k / 2 + i)), y - 60 + k, 1, 1, "#3f8a34"); }
      for (let k = 0; k < 6; k++) R(g, cx - 30 + k * 12, y - 52, 3, 40, "rgba(255,248,200,.18)"); for (let x = cx - 80; x < cx + 80; x += 6) baum(g, "busch", x, y - 58, 0); },
    zuckerhut(g, cx, y, t){ R(g, cx - 80, y - 14, 160, 14, "#3a7ad0"); for (const [dx, w, h] of [[30, 26, 84], [-40, 34, 46]]){ for (let i = 0; i < h; i++){ const q = i / h, ww = Math.round(w * Math.sqrt(1 - q * q * .96)); R(g, cx + dx - ww, y - 14 - i, ww * 2, 1, i % 6 ? "#6a7060" : "#5a6050"); if (i < h * .6 && (i + dx) % 4 === 0) R(g, cx + dx - ww, y - 14 - i, 3, 1, "#3f8a34"); } }
      const ax = cx - 40, ay = y - 60, bx = cx + 30, by = y - 98; for (let k = 0; k <= 100; k++){ const u = k / 100; R(g, ax + (bx - ax) * u, ay + (by - ay) * u + Math.round(4 * u * (1 - u) * 8), 1, 1, "#3a3a3a"); }
      const u = (Math.sin(t / 4000) + 1) / 2, kx = ax + (bx - ax) * u, ky = ay + (by - ay) * u + Math.round(4 * u * (1 - u) * 8); R(g, kx - 4, ky + 2, 9, 7, K); R(g, kx - 3, ky + 3, 7, 5, "#f0c040"); R(g, kx - 2, ky + 4, 5, 2, "#8ac8e8"); R(g, kx, ky, 1, 2, K);
      for (let x = cx - 80; x < cx + 80; x += 4) R(g, x, y - 16, 3, 2, "#f0e0b0"); },
    machupicchu(g, cx, y){ for (let x = cx - 80; x < cx + 80; x++){ const d = x - cx - 40, top = Math.abs(d) < 16 ? y - 100 + Math.abs(d) * 1.2 : x < cx + 20 ? y - 50 + Math.sin(x / 9) * 2 : y - 76 + (Math.abs(d) - 16) * 1.6; R(g, x, top, 1, y - top, x % 6 ? "#4a7a3a" : "#3a6a2a"); if (x > cx + 26) R(g, x, top, 1, 2, "#5a9a4a"); }
      for (let i = 0; i < 4; i++) for (let x = cx - 74; x < cx + 16; x++) R(g, x, y - 46 + i * 9, 1, 2, "#8a8a74");
      for (let i = 0; i < 11; i++){ const hx = cx - 72 + i * 8, hy = y - 48 - (i % 3) * 3 + Math.floor(i / 4) * 9; R(g, hx, hy - 7, 7, 7, "#a8a088"); R(g, hx + 1, hy - 6, 5, 5, "#8a8270"); R(g, hx + 2, hy - 4, 3, 4, "#4a4a3a"); dreieck(g, hx, hy - 11, 7, 4, "#a8a088"); }
      for (const [lx, ly] of [[cx - 50, y - 8], [cx + 6, y - 12]]){ R(g, lx, ly - 8, 10, 6, "#f4ecd8"); R(g, lx + 8, ly - 14, 3, 7, "#f4ecd8"); R(g, lx + 8, ly - 16, 1, 2, "#f4ecd8"); R(g, lx + 10, ly - 16, 1, 2, "#f4ecd8"); for (const px of [0, 3, 6, 8]) R(g, lx + px, ly - 2, 1, 3, "#a8a090"); } },
    oper(g, cx, y, t){ R(g, cx - 80, y - 12, 160, 12, "#3a7ad0"); for (let k = 0; k < 10; k++) R(g, cx - 76 + (k * 29 + t / 70) % 150, y - 8 + k % 3 * 2, 4, 1, "#8ac0f0"); R(g, cx - 64, y - 20, 128, 8, "#d8c4a0"); R(g, cx - 64, y - 20, 128, 1, K);
      for (const [dx, h, w, f] of [[-50, 34, 26, "#f4f4ec"], [-30, 46, 30, "#ffffff"], [-6, 56, 32, "#f4f4ec"], [22, 40, 26, "#ffffff"], [40, 30, 22, "#f4f4ec"]]){
        for (let i = 0; i < h; i++){ const q = i / h, x0 = cx + dx + Math.round(q * w * .85), x1 = cx + dx + w; R(g, x0, y - 20 - i, Math.max(1, x1 - x0 - Math.round(q * q * w * .15)), 1, i % 5 ? f : "#e0e0d8"); }
        for (let i = 0; i < h; i += 2) R(g, cx + dx + Math.round(i / h * w * .85), y - 20 - i, 1, 1, "#c8c8c0"); }
      for (let i = 0; i < 10; i++) R(g, cx - 60 + i * 12, y - 18, 6, 4, "#3a3a44"); }
  };
  function sehens(g, art, cx, y, t){ (SEH[art] || SEH.eiffel)(g, cx, y, t || 0); }

  /* ================= Veredelung (Pipo 19.12.: «gib dir bei der Gestaltung massiv mehr Mühe») =================
     Jedes Haus, jede Sehenswürdigkeit und jedes Tier wird zuerst auf eine eigene Leinwand gemalt und dann
     «veredelt»: Licht von links oben, Schatten rechts, Kante oben hell, dunkle Umrisslinie, Schatten am Boden. */
  const hex2 = h => { if (h[0] !== "#") return null; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + .5) / 16));
  function veredeln(c, staerke = 1){
    const g = c.getContext("2d"), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data, a = new Uint8Array(w * h), o = new Uint8ClampedArray(d);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    let x0 = w, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const i = y * w + x, p = i * 4;
      if (a[i]){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y;
        const up = y > 0 && a[i - w], lf = x > 0 && a[i - 1], rt = x < w - 1 && a[i + 1], up2 = y > 1 && a[i - 2 * w];
        let f = 1.07 - .2 * x / w;
        if (!up) f *= 1.24; else if (!up2) f *= 1.08;
        if (!lf) f *= 1.1; if (!rt) f *= .76;
        f = 1 + (f - 1) * staerke;
        o[p] = d[p] * f; o[p + 1] = d[p + 1] * f; o[p + 2] = d[p + 2] * (f > 1 ? f : f * 1.04 + .02);
        o[p + 3] = 255;
      } else {
        /* Umrisslinie: nur wo das Nachbarpixel nicht schon dunkel ist */
        let n = -1; for (const q of [i - 1, i + 1, i - w, i + w]) if (q >= 0 && q < w * h && a[q] && Math.abs(q % w - x) <= 1){ n = q; break; }
        if (n >= 0){ const l = d[n * 4] * .3 + d[n * 4 + 1] * .59 + d[n * 4 + 2] * .11; if (l > 70){ o[p] = 43; o[p + 1] = 29; o[p + 2] = 20; o[p + 3] = 235; } }
      }
    }
    g.putImageData(new ImageData(o, w, h), 0, 0); c.bx = [x0, x1, y1]; return c;
  }
  const bodenSchatten = (g, c, ox, oy) => { if (!c.bx) return; const [x0, x1, y1] = c.bx, bw = x1 - x0, cx = ox + x0 + bw / 2 + 4, cy = oy + y1 + 1; g.save(); g.globalAlpha = .22; oval(g, Math.round(cx), Math.round(cy), Math.round(bw / 2 + 5), 3, "#000000"); g.restore(); };
  const bildCache = new Map();
  function sprite(key, w, h, malen, staerke){ let c = bildCache.get(key); if (!c){ c = leinwand(w, h)[0]; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; malen(g); veredeln(c, staerke); bildCache.set(key, c); if (bildCache.size > 400) bildCache.delete(bildCache.keys().next().value); } return c; }
  function hausFein(g, art, x, y){ const c = sprite("h" + art, 56, 56, q => (HAUS[art] || HAUS.fachwerk)(q, 12, 50)); bodenSchatten(g, c, x - 12, y - 50); g.drawImage(c, x - 12, y - 50); }
  const SEH_BEWEGT = new Set(["riesenrad", "mykonos", "kinderdijk", "geysir", "ballone", "safari", "fjord", "vasa", "nyhavnhafen", "karlsbruecke", "kettenbruecke", "grotte", "moher", "schwimmmarkt", "halong", "bungalows", "goldengate", "niagara", "zuckerhut", "oper", "nordlicht"]);
  function sehensFein(g, art, cx, y, t){
    const bew = SEH_BEWEGT.has(art), k = "s" + art + (bew ? "|" + Math.floor((t || 0) / 120) : "");
    if (bew) for (const key of bildCache.keys()) if (key.startsWith("s" + art + "|") && key !== k){ bildCache.delete(key); break; }
    const c = sprite(k, 184, 150, q => (SEH[art] || SEH.eiffel)(q, 92, 146, t || 0), .8);
    if (art !== "nordlicht") bodenSchatten(g, c, cx - 92, y - 146); g.drawImage(c, cx - 92, y - 146);
  }

  /* ---------- Himmel mit Verlauf (gerastert wie echte Pixelkunst) ---------- */
  function mischen(a, b, k){ return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function himmelFein(g, a, b, h = 106){
    const A = hex2(a), Bc = hex2(b), id = g.createImageData(256, h), d = id.data, N = 9;
    const band = Array.from({ length: N + 1 }, (_, i) => mischen(A, Bc, Math.pow(i / N, 1.25)));
    for (let y = 0; y < h; y++){ const v = y / h * N, lo = Math.floor(v), fr = v - lo;
      for (let x = 0; x < 256; x++){ const c = fr > BAY[y & 3][x & 3] ? band[Math.min(N, lo + 1)] : band[lo], p = (y * 256 + x) * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; } }
    g.putImageData(id, 0, 0);
  }
  function sonneFein(g, x, y, warm){
    for (const [r, al] of [[26, .08], [20, .12], [15, .18]]){ g.save(); g.globalAlpha = al; kreis(g, x, y, r, warm ? "#f8b060" : "#fff4c0"); g.restore(); }
    kreis(g, x, y, 11, warm ? "#f0902a" : "#f8c830"); kreis(g, x - 1, y - 1, 9, warm ? "#f8a840" : "#f8dc50"); kreis(g, x - 2, y - 2, 6, warm ? "#f8c870" : "#fff0a0"); R(g, x - 5, y - 6, 3, 2, "#fffbe0");
  }
  const wolkeC = {};
  function wolke(g, x, y, s, nacht){
    const k = s + (nacht ? "n" : ""), c = wolkeC[k] ||= (() => { const w = Math.round(46 * s), h = Math.round(18 * s), [cc, q] = leinwand(w + 4, h + 4);
      const puffs = [[.25, .62, .26], [.45, .4, .32], [.68, .5, .27], [.85, .7, .18], [.12, .75, .16]];
      for (const [px, py, pr] of puffs) kreis(q, Math.round(px * w) + 2, Math.round(py * h) + 2, Math.round(pr * w * .55), nacht ? "#5a6a90" : "#c8d8ec");
      for (const [px, py, pr] of puffs) kreis(q, Math.round(px * w) + 1, Math.round(py * h), Math.round(pr * w * .5), nacht ? "#7a88b0" : "#f4f8fc");
      for (const [px, py, pr] of puffs.slice(0, 3)) kreis(q, Math.round(px * w) - 1, Math.round(py * h) - 2, Math.round(pr * w * .3), nacht ? "#9aa8c8" : "#ffffff");
      R(q, 2, h + 1, w, 3, "rgba(0,0,0,0)"); return cc; })();
    g.drawImage(c, Math.round(x), Math.round(y));
  }
  function voegel(g, t, n, farbe = "#3a3a44"){
    for (let k = 0; k < n; k++){ const x = ((t / (60 + k * 9)) + k * 70) % 300 - 30, y = 22 + k * 7 + Math.sin(t / 700 + k) * 4, f = Math.floor(t / 180 + k) % 2;
      R(g, x, y, 2, 1, farbe); R(g, x + 3, y, 2, 1, farbe); R(g, x + 2, y + (f ? 0 : 1), 1, 1, farbe); R(g, x - 1, y + (f ? 1 : -1), 1, 1, farbe); R(g, x + 5, y + (f ? 1 : -1), 1, 1, farbe); }
  }
  /* ---------- Boden: gerasterte Textur, Weg, Grasbüschel, Vordergrund ---------- */
  const BODEN_ART = { wueste: "sand", wuestenstadt: "sand", kappadokien: "sand", atoll: "sand", mittelmeer: "sand", kueste: "sand", insel: "sand", regenwald: "sand", schnee: "schnee", stadt: "pflaster", outback: "erde", savanne: "trocken", trocken: "trocken", kap: "gras", lava: "moos" };
  function bodenFein(g, L, art){
    const typ = BODEN_ART[art] || "gras", A = hex2(L.b[0]), Bc = hex2(L.b[1]), id = g.getImageData(0, 104, 256, 40), d = id.data;
    for (let y = 0; y < 40; y++) for (let x = 0; x < 256; x++){ const p = (y * 256 + x) * 4, n = (Math.sin(x * .9 + y * 2.3) + Math.sin(x * .23 - y * .7) * 1.3 + Math.sin((x + y * 3) * .11) * .8) / 3.1;
      const tief = y / 40, c = n * .5 + .5 > BAY[y & 3][x & 3] * .9 + .05 ? A : Bc, f = .9 + tief * .1 - (y > 30 ? (y - 30) * .012 : 0);
      d[p] = c[0] * f; d[p + 1] = c[1] * f; d[p + 2] = c[2] * f; d[p + 3] = 255; }
    g.putImageData(id, 0, 104);
    R(g, 0, 104, 256, 1, "rgba(255,255,255,.25)"); R(g, 0, 105, 256, 1, "rgba(0,0,0,.08)");
    /* Weg vom Flugzeug zum Schild */
    const wegF = typ === "pflaster" ? ["#b8b4a8", "#a09c90"] : typ === "sand" ? ["#f0dcae", "#e0c898"] : typ === "schnee" ? ["#d8e0ec", "#c8d0e0"] : ["#c8a87a", "#b89868"];
    for (let x = 18; x < 236; x++){ const yy = 122 + Math.round(Math.sin(x / 34) * 3 + Math.sin(x / 13) * 1), w = 5 + Math.round(Math.sin(x / 20)); R(g, x, yy, 1, w, wegF[0]); R(g, x, yy + w, 1, 1, wegF[1]); if (x % 7 === 0) R(g, x, yy + 2, 1, 1, wegF[1]); }
    if (typ === "pflaster") for (let y = 108; y < 144; y += 4) for (let x = (y % 8) ? 0 : 4; x < 256; x += 8){ R(g, x, y, 7, 3, "rgba(255,255,255,.14)"); R(g, x, y + 3, 8, 1, "rgba(0,0,0,.12)"); }
    /* Grasbüschel, Steinchen, Blumen */
    for (let k = 0; k < 70; k++){ const x = (k * 97 + 13) % 256, y = 108 + (k * 37) % 34; if (y > 119 && y < 130) continue;
      if (typ === "gras" || typ === "moos"){ const c1 = typ === "moos" ? "#6a7a4a" : "#3f8a34", c2 = typ === "moos" ? "#8a9a6a" : "#6ac84a"; R(g, x, y, 1, 3, c1); R(g, x + 1, y - 1, 1, 4, c2); R(g, x + 2, y + 1, 1, 2, c1); if (k % 9 === 0 && typ === "gras") R(g, x + 1, y - 2, 1, 1, ["#f8f0a0", "#f8b0c8", "#ffffff", "#c8a0f8"][k % 4]); }
      else if (typ === "sand"){ R(g, x, y, 3, 1, "rgba(255,255,255,.35)"); R(g, x + 1, y + 1, 3, 1, "rgba(160,120,60,.25)"); if (k % 11 === 0){ R(g, x, y, 2, 1, "#f8f0e8"); R(g, x, y + 1, 2, 1, "#e0b8a0"); } }
      else if (typ === "schnee"){ if (k % 3 === 0) R(g, x, y, 1, 1, "#ffffff"); R(g, x, y + 1, 3, 1, "rgba(120,140,180,.18)"); }
      else if (typ === "trocken" || typ === "erde"){ R(g, x, y, 1, 2, "#a8883a"); R(g, x + 1, y - 1, 1, 3, "#c8a850"); if (k % 6 === 0){ R(g, x + 4, y + 1, 3, 2, "#8a6a4a"); R(g, x + 4, y + 1, 2, 1, "#b8987a"); } }
      else if (typ === "pflaster" && k % 8 === 0){ R(g, x, y, 2, 1, "#5aa843"); } }
    /* Vordergrund: dunkler Rand mit grossen Halmen */
    g.save(); g.globalAlpha = .18; R(g, 0, 138, 256, 6, "#000"); g.restore();
    if (typ === "gras" || typ === "moos") for (let x = 0; x < 256; x += 3){ const hh = 3 + ((x * 7) % 5); R(g, x, 144 - hh, 1, hh, (x / 3) % 2 ? "#2e6a2a" : "#3f8a34"); }
  }
  /* Landschaft: einmal fest gemalt (zwischengespeichert), dann Bewegtes darüber */
  const landC = {};
  function landschaftFein(g, art, t){
    const L = LAND[art] || LAND.huegel;
    const c = landC[art] ||= (() => { const [cc, q] = leinwand(256, 144);
      himmelFein(q, L.h[0], L.h[1]);
      if (L.sonne) sonneFein(q, 216, 26, L.sonne === 2);
      if (L.nacht) for (let k = 0; k < 70; k++){ const x = (k * 53) % 256, y = (k * 29) % 80; R(q, x, y, 1, 1, k % 5 ? "#c8d0f0" : "#ffffff"); if (k % 13 === 0){ R(q, x - 1, y, 3, 1, "rgba(255,255,255,.5)"); R(q, x, y - 1, 1, 3, "rgba(255,255,255,.5)"); } }
      L.hinten.forEach((h, i) => { if (h[0] === "huegel"){ const [, f, y, cc2] = h, F = hex2(f); for (let x = 0; x < 256; x++){ const yy = Math.round(y - cc2 - Math.sin(x / 31 + y) * cc2 - Math.sin(x / 13) * 1.5); R(q, x, yy, 1, 112 - yy, f); R(q, x, yy, 1, 1, `rgb(${F.map(v => Math.min(255, v * 1.18 + 10)).join(",")})`); if ((x * 13 + y) % 17 === 0) R(q, x, yy + 3, 1, 1, `rgb(${F.map(v => v * .85).join(",")})`); } }
        else hinten(q, h, 0);
        /* Dunst: was weiter hinten liegt, wird heller und blauer */
        if (i < L.hinten.length - 1){ q.save(); q.globalAlpha = .2; R(q, 0, 0, 256, 110, L.h[1]); q.restore(); } });
      bodenFein(q, L, art);
      if (L.tulpen) for (let k = 0; k < 70; k++){ const x = 6 + (k * 13) % 244, y = 131 + (k % 4) * 3; R(q, x, y + 1, 1, 3, "#3f8a34"); R(q, x - 1, y, 3, 2, ["#e84848", "#f0c040", "#e868a8", "#f08030"][k % 4]); R(q, x, y - 1, 1, 1, ["#f88888", "#f8e080", "#f8a8d0", "#f8b070"][k % 4]); }
      if (L.steinmauer) for (let x = 0; x < 256; x += 6){ R(q, x, 103, 5, 4, "#8a8a84"); R(q, x, 103, 5, 1, "#b8b8b0"); R(q, x + 5, 103, 1, 4, "#5a5a54"); }
      if (L.steine) for (const [x, y] of [[90, 112], [150, 134], [30, 134], [214, 114]]){ R(q, x, y, 9, 5, "#2b2b30"); R(q, x + 1, y + 1, 7, 3, "#4a4a52"); R(q, x + 1, y + 1, 4, 1, "#7a7a84"); }
      return cc; })();
    g.drawImage(c, 0, 0);
    /* Bewegtes: Wolken, Vögel, Glitzern auf dem Wasser, Nordlicht */
    if (L.nacht){ for (let x = 0; x < 256; x++){ const y = 20 + Math.sin(x / 30 + t / 3000) * 8 + Math.sin(x / 11 + t / 1700) * 3; for (let k = 0; k < 16; k++) if ((k + x) % 2 === 0 || k < 5) R(g, x, y + k, 1, 1, k < 4 ? "rgba(140,255,180,.6)" : k < 10 ? "rgba(80,220,150,.32)" : "rgba(150,110,230,.2)"); } }
    if (!L.nacht && art !== "kappadokien") for (let k = 0; k < 3; k++){ const s = [1, .7, 1.2][k], x = ((t / (180 + k * 60)) + k * 110) % 330 - 60; wolke(g, x, 8 + k * 13, s); }
    if (!L.nacht) voegel(g, t, art === "atoll" || art === "kueste" || art === "insel" ? 3 : 2, art === "atoll" || art === "kueste" ? "#f8f8f8" : "#3a3a44");
    const wasser = L.hinten.find(h => h[0] === "meer" || h[0] === "see" || h[0] === "fluss");
    if (wasser){ const y0 = wasser[1], hh = wasser[0] === "meer" ? Math.max(4, 104 - y0) : 6; for (let k = 0; k < 26; k++){ const x = (k * 41 + t / (40 + k % 5 * 10)) % 260 - 2, y = y0 + 2 + (k * 7) % Math.max(2, hh - 3), b = Math.floor(t / 300 + k) % 3; if (y > 103) continue; R(g, x, y, 3 + b, 1, "rgba(255,255,255,.55)"); } }
    return L;
  }

  /* ---------- Tiere (Seitenansicht, 2 Bilder zum Laufen) ---------- */
  function vierbeiner(q, f, o){
    const { l = 14, h = 6, bein = 4, hals = 3, kw = 5, kh = 4, fell, bauch, fleck, horn, hoecker, schwanz = fell, geweih, ohr = fell, nase } = o, y0 = 24 - bein, x0 = 4;
    const b1 = f ? 1 : 0;
    /* Beine (hinten dunkler) */
    for (const [lx, hinten] of [[x0 + 1, 1], [x0 + 3, 0], [x0 + l - 4, 1], [x0 + l - 2, 0]]) R(q, lx + (hinten ? b1 : -b1), y0, 2, bein, hinten ? "#00000040" : fell), R(q, lx + (hinten ? b1 : -b1), y0, 2, bein, hinten ? sh(fell, .7) : fell), R(q, lx + (hinten ? b1 : -b1), y0 + bein - 1, 2, 1, "#2b1d14");
    R(q, x0, y0 - h, l, h, fell); R(q, x0 + 1, y0 - h - 1, l - 2, 1, fell); if (bauch) R(q, x0 + 2, y0 - 2, l - 4, 2, bauch);
    if (fleck) for (const [fx, fy] of [[3, 1], [8, 2], [11, 0]]) if (fx < l - 1) R(q, x0 + fx, y0 - h + fy, 3, 2, fleck);
    if (hoecker) for (let i = 0; i < hoecker; i++){ R(q, x0 + 3 + i * 5, y0 - h - 3, 4, 3, fell); R(q, x0 + 4 + i * 5, y0 - h - 4, 2, 1, fell); }
    R(q, x0 - 1, y0 - h + 1, 1, 4, schwanz); R(q, x0 - 2, y0 - h + 4, 1, 2, schwanz);
    const hx = x0 + l - 2, hy = y0 - h - hals; R(q, hx, hy, 3, hals + 2, fell); R(q, hx + 1, hy - kh + 2, kw, kh, fell); R(q, hx + kw, hy - kh + 3 + (kh > 3 ? 1 : 0), 1, 2, nase || sh(fell, .8));
    R(q, hx + kw - 2, hy - kh + 3, 1, 1, "#2b1d14"); R(q, hx + 1, hy - kh + 1, 2, 2, ohr);
    if (horn) { R(q, hx + 2, hy - kh, 1, 2, horn); R(q, hx + 4, hy - kh, 1, 2, horn); }
    if (geweih){ R(q, hx + 2, hy - kh - 4, 1, 5, geweih); R(q, hx, hy - kh - 4, 3, 1, geweih); R(q, hx + 2, hy - kh - 3, 4, 1, geweih); R(q, hx + 5, hy - kh - 5, 1, 2, geweih); R(q, hx - 1, hy - kh - 6, 1, 2, geweih); }
    if (o.maehne) R(q, hx - 1, hy - 2, 1, hals + 2, o.maehne);
    if (o.streifen) for (let i = 0; i < l; i += 2) R(q, x0 + i, y0 - h, 1, h, o.streifen);
  }
  function sh(c, f){ const v = hex2(c); return v ? `rgb(${v.map(x => Math.round(x * f)).join(",")})` : c; }
  const TIER = {
    kuh: (q, f) => vierbeiner(q, f, { fell: "#f8f4ec", fleck: "#2b2420", bauch: "#f0e0d8", horn: "#e8d8b0", nase: "#e8a0a0", l: 15, h: 7 }),
    schaf: (q, f) => { vierbeiner(q, f, { fell: "#f0ece0", l: 12, h: 6, bein: 3, kw: 4, kh: 3, ohr: "#2b2420", nase: "#3a3434" }); R(q, 15, 12, 4, 3, "#3a3434"); },
    ziege: (q, f) => vierbeiner(q, f, { fell: "#c8b090", bauch: "#e8dcc8", horn: "#8a7a5a", l: 12, h: 5 }),
    esel: (q, f) => vierbeiner(q, f, { fell: "#8a8a8a", bauch: "#c8c8c8", l: 13, h: 6, ohr: "#5a5a5a", maehne: "#4a4a4a", nase: "#d8d8d8" }),
    pferd: (q, f) => vierbeiner(q, f, { fell: "#a8743f", l: 15, h: 6, bein: 6, hals: 5, maehne: "#f0e8d0", schwanz: "#f0e8d0", nase: "#6a4228" }),
    kamel: (q, f) => vierbeiner(q, f, { fell: "#d8b070", l: 14, h: 5, bein: 7, hals: 7, kw: 4, kh: 3, hoecker: 1 }),
    elch: (q, f) => vierbeiner(q, f, { fell: "#5a3a22", l: 15, h: 7, bein: 7, hals: 3, kw: 6, kh: 4, geweih: "#e0c890", nase: "#3a2414" }),
    rentier: (q, f) => vierbeiner(q, f, { fell: "#8a6a4a", bauch: "#f0e8d8", l: 13, h: 6, bein: 5, geweih: "#e8dcb8" }),
    reh: (q, f) => vierbeiner(q, f, { fell: "#b8784a", bauch: "#f0d8b8", fleck: "#f0dcc0", l: 12, h: 5, bein: 6 }),
    zebra: (q, f) => vierbeiner(q, f, { fell: "#f8f8f8", streifen: "#2b2420", l: 15, h: 6, bein: 6, hals: 4, maehne: "#2b2420", nase: "#2b2420" }),
    lama: (q, f) => vierbeiner(q, f, { fell: "#f0e4cc", fleck: "#a8743f", l: 11, h: 6, bein: 6, hals: 8, kw: 4, kh: 3, ohr: "#a8743f" }),
    bueffel: (q, f) => vierbeiner(q, f, { fell: "#4a4a50", l: 16, h: 7, bein: 4, hals: 1, kw: 6, kh: 5, horn: "#c8c0a8" }),
    elefant: (q, f) => { const b = f ? 1 : 0; for (const [lx, hi] of [[5, 1], [8, 0], [15, 1], [18, 0]]) R(q, lx + (hi ? b : -b), 17, 3, 7, hi ? "#6a6a70" : "#8a8a90"); R(q, 4, 6, 18, 12, "#8a8a90"); R(q, 5, 5, 16, 1, "#8a8a90"); R(q, 20, 4, 7, 9, "#8a8a90"); R(q, 26, 9, 2, 10, "#8a8a90"); R(q, 25, 18, 2, 2, "#8a8a90"); R(q, 19, 5, 4, 8, "#7a7a80"); R(q, 24, 7, 1, 1, "#2b1d14"); R(q, 25, 11, 3, 1, "#f8f4e8"); R(q, 3, 8, 1, 6, "#6a6a70"); },
    kaenguru: (q, f) => { const s = f ? 2 : 0; R(q, 6, 12 - s, 8, 9, "#b8784a"); R(q, 7, 14 - s, 4, 6, "#e0b890"); R(q, 11, 6 - s, 5, 7, "#b8784a"); R(q, 13, 3 - s, 6, 5, "#b8784a"); R(q, 13, 1 - s, 2, 3, "#a86a3a"); R(q, 17, 5 - s, 1, 1, "#2b1d14"); R(q, 19, 6 - s, 1, 1, "#2b1d14"); R(q, 0, 16 - s, 7, 3, "#a86a3a"); R(q, 0, 19 - s, 3, 2, "#a86a3a"); R(q, 8, 21 - s, 8, 3, "#8a5a32"); R(q, 14, 10 - s, 3, 2, "#a86a3a"); },
    pinguin: (q, f) => { R(q, 10, 8, 8, 14, "#2b2b34"); R(q, 12, 10, 5, 11, "#f8f8f8"); R(q, 11, 4, 6, 6, "#2b2b34"); R(q, 16, 6, 3, 2, "#f0a020"); R(q, 14, 6, 1, 1, "#ffffff"); R(q, 9, 11 + (f ? 1 : 0), 2, 7, "#2b2b34"); R(q, 18, 11 + (f ? 0 : 1), 2, 7, "#2b2b34"); R(q, 11 + (f ? 1 : 0), 22, 3, 2, "#f0a020"); R(q, 15 - (f ? 1 : 0), 22, 3, 2, "#f0a020"); },
    panda: (q, f) => { vierbeiner(q, f, { fell: "#f8f8f4", l: 14, h: 8, bein: 4, hals: 1, kw: 6, kh: 5, ohr: "#2b2420", nase: "#2b2420" }); R(q, 4, 13, 14, 4, "#2b2420"); R(q, 21, 13, 2, 2, "#2b2420"); },
    robbe: (q, f) => { const s = f ? 1 : 0; R(q, 2, 18, 18, 5, "#6a5a4a"); R(q, 14, 12 - s, 6, 8, "#6a5a4a"); R(q, 16, 9 - s, 6, 5, "#6a5a4a"); R(q, 21, 11 - s, 2, 2, "#3a2a1a"); R(q, 19, 10 - s, 1, 1, "#ffffff"); R(q, 0, 21, 4, 2, "#5a4a3a"); R(q, 12, 22, 4, 2, "#5a4a3a"); R(q, 4, 19, 12, 1, "#8a7a6a"); },
    biber: (q, f) => { R(q, 6, 16, 12, 7, "#7a4a28"); R(q, 7, 15, 10, 1, "#8a5a32"); R(q, 16, 14, 6, 6, "#7a4a28"); R(q, 21, 17, 2, 2, "#2b1d14"); R(q, 20, 15, 1, 1, "#2b1d14"); R(q, 21, 19, 2, 2, "#f8f4e8"); R(q, 0, 20 + (f ? 1 : 0), 7, 3, "#4a3a2a"); for (let i = 1; i < 6; i += 2) R(q, i, 21 + (f ? 1 : 0), 1, 1, "#3a2a1a"); R(q, 9, 23, 2, 1, "#4a2a18"); R(q, 14, 23, 2, 1, "#4a2a18"); },
    schildkroete: (q, f) => { const s = f ? 1 : 0; oval(q, 12, 18, 8, 4, "#4a7a3a"); for (const [x, y] of [[8, 17], [12, 16], [16, 17], [10, 19], [14, 19]]) R(q, x, y, 2, 2, "#6a9a4a"); R(q, 20 + s, 18, 4, 3, "#8aa86a"); R(q, 22 + s, 18, 1, 1, "#2b1d14"); R(q, 5 - s, 21, 3, 2, "#8aa86a"); R(q, 16 + s, 21, 3, 2, "#8aa86a"); },
    pfau: (q, f) => { for (let i = 0; i < 9; i++){ const a = Math.PI * (.55 + i * .1); for (let d = 3; d < 12; d++) R(q, 9 + Math.round(Math.cos(a) * d), 18 - Math.round(Math.sin(a) * d * .9), 1, 1, d > 9 ? "#2ab0a0" : d % 3 ? "#3a8a5a" : "#f0c040"); R(q, 9 + Math.round(Math.cos(a) * 11), 18 - Math.round(Math.sin(a) * 10), 1, 1, "#2a4ab8"); }
      R(q, 10, 14, 5, 7, "#2a5ab8"); R(q, 13, 7, 2, 8, "#2a5ab8"); R(q, 13, 5, 3, 3, "#2a5ab8"); R(q, 16, 6, 1, 1, "#e8c870"); R(q, 14, 3, 1, 2, "#2a5ab8"); R(q, 11 + (f ? 1 : 0), 21, 1, 3, "#8a7a6a"); R(q, 13 - (f ? 1 : 0), 21, 1, 3, "#8a7a6a"); },
    papagei: (q, f) => { const s = f ? 1 : 0; R(q, 10, 8 + s, 6, 9, "#e83a2a"); R(q, 13, 4 + s, 5, 5, "#e83a2a"); R(q, 18, 6 + s, 2, 3, "#3a3a3a"); R(q, 15, 5 + s, 2, 2, "#f8f8f8"); R(q, 16, 6 + s, 1, 1, "#2b1d14"); R(q, 9, 10 + s, 4, 6, "#2a6ad0"); R(q, 9, 14 + s, 4, 2, "#f0c040"); R(q, 11, 17 + s, 2, 7, "#e83a2a"); R(q, 10, 22 + s, 1, 2, "#2a6ad0"); },
    affe: (q, f) => { const s = f ? 1 : 0; R(q, 9, 12, 7, 8, "#8a5a32"); R(q, 10, 14, 4, 5, "#c8955a"); R(q, 12, 6, 7, 7, "#8a5a32"); R(q, 14, 8, 5, 4, "#e0b890"); R(q, 15, 9, 1, 1, "#2b1d14"); R(q, 17, 9, 1, 1, "#2b1d14"); R(q, 11, 7, 2, 2, "#c8955a"); R(q, 9, 20, 2, 4 - s, "#8a5a32"); R(q, 14, 20, 2, 3 + s, "#8a5a32"); for (let i = 0; i < 8; i++) R(q, 8 - Math.round(Math.sin(i / 2) * 3), 19 - i, 1, 1, "#8a5a32"); },
    hahn: (q, f) => { R(q, 9, 12, 8, 7, "#f8f0e0"); R(q, 4, 8, 6, 8, "#2a6a3a"); R(q, 5, 6, 3, 4, "#d84838"); R(q, 15, 6, 4, 7, "#f8f0e0"); R(q, 16, 4, 3, 2, "#d84838"); R(q, 19, 8, 2, 1, "#f0a020"); R(q, 17, 7, 1, 1, "#2b1d14"); R(q, 17, 10, 2, 3, "#d84838"); R(q, 11 + (f ? 1 : 0), 19, 1, 5, "#f0a020"); R(q, 14 - (f ? 1 : 0), 19, 1, 5, "#f0a020"); },
    storch: (q, f) => { R(q, 8, 8, 10, 6, "#f8f8f8"); R(q, 8, 12, 8, 2, "#2b2b30"); R(q, 16, 3, 2, 7, "#f8f8f8"); R(q, 16, 1, 3, 3, "#f8f8f8"); R(q, 19, 2, 5, 1, "#e84828"); R(q, 17, 2, 1, 1, "#2b1d14"); R(q, 11 + (f ? 1 : 0), 14, 1, 10, "#e84828"); R(q, 14 - (f ? 1 : 0), 14, 1, 10, "#e84828"); R(q, 5, 9, 3, 3, "#2b2b30"); },
    schwan: (q, f) => { const s = f ? 1 : 0; R(q, 6, 16 + s, 13, 6, "#ffffff"); R(q, 4, 15 + s, 4, 3, "#ffffff"); R(q, 17, 8 + s, 2, 9, "#ffffff"); R(q, 17, 6 + s, 4, 3, "#ffffff"); R(q, 21, 7 + s, 2, 1, "#f0802a"); R(q, 19, 7 + s, 1, 1, "#2b1d14"); R(q, 3, 22, 20, 1, "#4a8ad8"); },
    katze: (q, f) => vierbeiner(q, f, { fell: "#e8a050", streifen: null, fleck: "#c87a30", l: 10, h: 4, bein: 3, hals: 1, kw: 4, kh: 4, ohr: "#c87a30", schwanz: "#e8a050" }),
    leguan: (q, f) => { const s = f ? 1 : 0; R(q, 6, 18, 14, 4, "#5aa84a"); R(q, 19, 16, 5, 4, "#5aa84a"); R(q, 22, 17, 1, 1, "#2b1d14"); for (let i = 0; i < 6; i++) R(q, 8 + i * 2, 17, 1, 1, "#3a7a2a"); R(q, 0, 20, 7, 2, "#4a8a3a"); R(q, 7 + s, 22, 2, 2, "#4a8a3a"); R(q, 16 - s, 22, 2, 2, "#4a8a3a"); R(q, 21, 20, 2, 2, "#e8c040"); },
    moewe: (q, f) => { const s = f ? 2 : 0; R(q, 8, 14, 9, 4, "#ffffff"); R(q, 16, 12, 4, 4, "#ffffff"); R(q, 20, 14, 2, 1, "#f0b020"); R(q, 18, 13, 1, 1, "#2b1d14"); R(q, 5, 15 - s, 5, 2, "#9aa0a8"); R(q, 10, 11 - s, 6, 3, "#9aa0a8"); R(q, 11, 18, 1, 6, "#f0b020"); R(q, 14, 18, 1, 6, "#f0b020"); }
  };
  const LAND_TIERE = { de: ["kuh", "kuh"], fr: ["hahn", "kuh"], it: ["ziege", "katze"], at: ["kuh", "ziege"], es: ["esel", "katze"], pt: ["moewe", "katze"], gr: ["ziege", "katze"], hr: ["esel", "moewe"], nl: ["kuh", "schwan"], gb: ["schaf", "schaf"], ie: ["schaf", "schaf"], no: ["elch", "schaf"], se: ["elch", "reh"], dk: ["schwan", "kuh"], is: ["pferd", "pferd"], fi: ["rentier", "rentier"], cz: ["schwan", "katze"], hu: ["pferd", "kuh"], pl: ["storch", "kuh"], mt: ["katze", "moewe"], tr: ["katze", "ziege"], eg: ["kamel", "kamel"], ma: ["kamel", "esel"], za: ["pinguin", "pinguin"], ke: ["zebra", "zebra"], tz: ["elefant", "zebra"], th: ["elefant", "affe"], jp: ["reh", "reh"], cn: ["panda", "panda"], in: ["pfau", "affe"], id: ["affe", "affe"], vn: ["bueffel", "bueffel"], mv: ["schildkroete", "schildkroete"], ae: ["kamel", "kamel"], us: ["robbe", "robbe"], ca: ["biber", "elch"], mx: ["leguan", "papagei"], br: ["papagei", "affe"], pe: ["lama", "lama"], au: ["kaenguru", "kaenguru"] };
  function tierFein(g, art, x, y, f, links){
    const c = sprite("t" + art + f, 30, 26, q => (TIER[art] || TIER.kuh)(q, f), .9);
    g.save(); if (links){ g.translate(Math.round(x) + 15, 0); g.scale(-1, 1); g.translate(-15, 0); bodenSchatten(g, c, 0, y - 24); g.drawImage(c, 0, Math.round(y) - 24); } else { bodenSchatten(g, c, Math.round(x) - 15, y - 24); g.drawImage(c, Math.round(x) - 15, Math.round(y) - 24); } g.restore();
  }
  /* Tiere laufen langsam hin und her, jedes Land hat seine eigenen */
  function tiereLand(g, k, t, bereich){
    const arten = LAND_TIERE[k] || []; const [xa, xb] = bereich || [70, 150];
    arten.forEach((art, i) => { const fliegt = art === "moewe" || art === "papagei"; const periode = 26000 + i * 7000, p = ((t + i * 9000) % periode) / periode, hin = p < .5, q = hin ? p * 2 : (1 - p) * 2;
      const steht = Math.sin(t / 2300 + i * 3) > .55; const x = xa + (xb - xa) * (q * .9 + i * .05), y = fliegt ? 70 + i * 10 + Math.sin(t / 500 + i) * 4 : 128 + i * 7;
      tierFein(g, art, x, y, steht && !fliegt ? 0 : Math.floor(t / 220 + i) % 2, !hin); });
  }

  /* ---------- Weltkarte mit Licht, Küsten und gerastertem Meer ---------- */
  function weltFein(W){
    return cache.weltFein ||= (() => {
      const b = bits(W), [c, g] = leinwand(W.w, W.h), id = g.createImageData(W.w, W.h), d = id.data, an = (x, y) => x >= 0 && y >= 0 && x < W.w && y < W.h && b[y * W.w + x];
      const meer1 = [26, 66, 128], meer2 = [36, 84, 152], kuest = [70, 130, 196];
      for (let y = 0; y < W.h; y++) for (let x = 0; x < W.w; x++){ const p = (y * W.w + x) * 4, la = W.la0 - (y + .5) * (W.la0 - W.la1) / W.h; let col;
        if (an(x, y)){ const lo = x / W.w * 360 - 180, eis = Math.abs(la) > 64 + Math.sin(x * .7) * 2, trop = Math.abs(la) < 11 + Math.sin(x * .3 + y) * 2;
          /* Wüsten weich ausgedünnt statt Rechtecke: Sahara/Arabien, Australien, Gobi, Kalahari, Südwesten USA */
          const w = Math.max(0, 1 - Math.hypot((la - 23) / 9, (lo - 18) / 38)) + Math.max(0, 1 - Math.hypot((la - 24) / 7, (lo - 47) / 12)) + Math.max(0, 1 - Math.hypot((la + 25) / 8, (lo - 130) / 14)) + Math.max(0, 1 - Math.hypot((la - 43) / 5, (lo - 103) / 14)) * .8 + Math.max(0, 1 - Math.hypot((la + 23) / 5, (lo - 20) / 6)) * .7 + Math.max(0, 1 - Math.hypot((la - 34) / 5, (lo + 112) / 7)) * .6;
          const wueste = w * 1.6 > BAY[y & 3][x & 3] + .3, steppe = !wueste && w * 2.4 > BAY[y & 3][x & 3] + .2, wald = !trop && la > 48 && la < 64;
          col = eis ? [236, 242, 246] : wueste ? [218, 188, 120] : steppe ? [156, 170, 86] : trop ? [44, 120, 50] : wald ? [60, 124, 62] : [92, 164, 70];
          if (!an(x, y - 1) || !an(x - 1, y)) col = col.map(v => Math.min(255, v * 1.22)); else if (!an(x, y + 1) || !an(x + 1, y)) col = col.map(v => v * .72);
          if (!eis && ((x * 7 + y * 13) % 11 === 0)) col = col.map(v => v * .88); }
        else { let nah = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (an(x + dx, y + dy)) nah++;
          col = nah ? kuest : (.5 + Math.sin(x / 9 + y / 5) * .22 + Math.sin(x / 23 - y / 11) * .16) > BAY[y & 3][x & 3] + .12 ? meer2 : meer1; }
        d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; }
      g.putImageData(id, 0, 0);
      return c;
    })();
  }

  /* ================= Flughafen-Karte von oben (Pipo 19.12.: «wie den Hafen auf der Karte, durch das Tor in eine neue Karte») =================
     480×272 Pixel, gleiche Kachelgrösse wie das Dorf (16 px). Baustufen erscheinen auf der Karte. */
  const KW = 480, KH = 272;
  const ZONEN = {   /* wo welche Baustufe steht (für Bauschild und Antippen) */
    1: [36, 16, 440, 150], 2: [40, 22, 432, 36], 3: [314, 60, 34, 100], 4: [124, 64, 186, 92], 5: [356, 92, 100, 72], 6: [124, 160, 186, 30]
  };
  const HOT = { tor: [0, 164, 40, 40], terminal: [124, 92, 186, 64], turm: [314, 60, 34, 100], hangar: [356, 92, 100, 72] };
  function grasKarte(q, w, h, dunkel){
    const id = q.createImageData(w, h), d = id.data, A = dunkel ? [74, 140, 60] : [92, 164, 70], Bc = dunkel ? [64, 126, 52] : [80, 150, 60];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const p = (y * w + x) * 4, n = (Math.sin(x * .31 + y * .17) + Math.sin(x * .07 - y * .23) * 1.4 + Math.sin((x - y) * .9) * .3) / 2.7, c = n * .5 + .5 > BAY[y & 3][x & 3] ? A : Bc;
      d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; }
    q.putImageData(id, 0, 0);
    for (let k = 0; k < 260; k++){ const x = (k * 97 + 31) % w, y = (k * 53 + 7) % h; R(q, x, y, 1, 2, "#3f8a34"); R(q, x + 1, y - 1, 1, 3, "#6ac84a"); if (k % 13 === 0) R(q, x + 2, y - 2, 1, 1, ["#f8f0a0", "#f8b0c8", "#ffffff"][k % 3]); }
  }
  function asphalt(q, x, y, w, h, hell){
    const A = hell ? [150, 150, 156] : [74, 74, 82], Bc = hell ? [138, 138, 146] : [64, 64, 72];
    const id = q.getImageData(x, y, w, h), d = id.data;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const p = (yy * w + xx) * 4, c = ((xx * 7 + yy * 13) % 9 === 0) ? Bc : ((Math.sin((x + xx) * .5) + Math.sin((y + yy) * .7)) * .25 + .5 > BAY[yy & 3][xx & 3] ? A : Bc); d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255; }
    q.putImageData(id, x, y);
  }
  function baumOben(q, x, y, s = 1, art){
    R(q, x - 4 * s + 3, y + 2, 9 * s, 3, "rgba(0,0,0,.18)");
    if (art === "nadel"){ for (let i = 0; i < 4; i++) dreieck(q, x - 5 * s + i, y - 14 * s + i * 3 * s, 10 * s - i * 2 + i * 2, 6 * s, i % 2 ? "#1e5a2e" : "#2a6a3a"); R(q, x - 1, y, 2, 3, "#5a3a22"); return; }
    R(q, x - 1, y - 2, 3, 5, "#6a4228"); kreis(q, x, y - 7 * s, Math.round(7 * s), "#2b5a24"); kreis(q, x - 1, y - 8 * s, Math.round(6 * s), "#3f7a2e"); kreis(q, x - 2, y - 10 * s, Math.round(3 * s), "#5a9a3e"); R(q, x - 3, y - 12 * s, 2, 1, "#7ab85a");
  }
  /* Flugzeug von oben, Nase nach rechts, ca. 34×30 */
  const fzOben = {};
  function flugzeugVonOben(farbe = "#d84838"){
    return fzOben[farbe] ||= (() => { const [c, q] = leinwand(40, 36), M = 18;
      R(q, 4, M - 2, 30, 5, "#e8e8ec"); R(q, 4, M - 2, 30, 1, "#ffffff"); R(q, 34, M - 1, 3, 3, "#e8e8ec"); R(q, 37, M, 1, 1, "#c8c8d0"); R(q, 33, M - 1, 2, 3, "#3a5a8a");
      for (let i = 0; i < 16; i++){ R(q, 16 - Math.round(i * .5), M - 3 - i, 7, 1, "#d8d8de"); R(q, 16 - Math.round(i * .5), M + 3 + i, 7, 1, "#c8c8d0"); }
      R(q, 8, M - 16, 3, 1, farbe); R(q, 8, M + 16, 3, 1, farbe);
      for (const s of [-1, 1]){ R(q, 14 - (s > 0 ? 0 : 0), M + s * 8 + (s > 0 ? 0 : -2), 5, 3, "#9a9aa4"); }
      for (let i = 0; i < 6; i++){ R(q, 3 - Math.round(i * .3), M - 3 - i, 4, 1, "#d8d8de"); R(q, 3 - Math.round(i * .3), M + 3 + i, 4, 1, "#c8c8d0"); }
      R(q, 1, M - 1, 4, 3, farbe); R(q, 6, M, 26, 1, farbe); for (let i = 0; i < 8; i++) R(q, 10 + i * 3, M - 1, 1, 1, "#5a8ac8");
      veredeln(c, .7); return c; })();
  }
  function flugzeugZeichnen(g, x, y, a, hoehe, farbe){
    const c = flugzeugVonOben(farbe), s = 1 + hoehe * .5;
    if (hoehe > 0){ g.save(); g.globalAlpha = .25 * (1 - hoehe * .6); g.translate(Math.round(x + hoehe * 22), Math.round(y + hoehe * 30)); g.rotate(a); g.filter = "brightness(0)"; g.drawImage(c, -20, -18); g.restore(); }
    else { g.save(); g.globalAlpha = .22; g.translate(Math.round(x + 2), Math.round(y + 3)); g.rotate(a); g.filter = "brightness(0)"; g.drawImage(c, -20, -18); g.restore(); }
    g.save(); g.translate(Math.round(x), Math.round(y - hoehe * 4)); g.rotate(a); g.scale(s, s); g.drawImage(c, -20, -18); g.restore();
  }
  function auto(g, x, y, farbe, links){ g.save(); g.translate(Math.round(x), Math.round(y)); if (links) g.scale(-1, 1); R(g, -7, 3, 15, 2, "rgba(0,0,0,.2)"); R(g, -7, -3, 14, 7, K); R(g, -6, -2, 12, 5, farbe); R(g, -3, -2, 5, 5, sh(farbe, 1.25)); R(g, 2, -2, 2, 5, "#8ac8e8"); R(g, -5, -2, 1, 5, "#8ac8e8"); R(g, 6, -2, 1, 1, "#fff8c0"); R(g, 6, 2, 1, 1, "#fff8c0"); g.restore(); }
  function reisender(g, x, y, f, farbe, koffer){ R(g, x - 2, y + 1, 6, 2, "rgba(0,0,0,.2)"); R(g, x - 1, y - 8, 4, 4, "#f0c098"); R(g, x - 1, y - 9, 4, 2, ["#5e3a22", "#2b2420", "#d8a040", "#8a3a1a"][Math.abs(Math.round(x)) % 4]); R(g, x - 2, y - 4, 6, 4, farbe); R(g, x - 1 + (f ? 1 : 0), y, 1, 2, "#34507e"); R(g, x + 2 - (f ? 1 : 0), y, 1, 2, "#34507e"); if (koffer){ R(g, x + 4, y - 3, 4, 5, K); R(g, x + 5, y - 2, 2, 3, koffer); R(g, x + 5, y - 4, 2, 1, K); } }
  /* Feste Teile pro Baustufe einmal malen */
  const karteC = {};
  function karteFest(st){
    return karteC[st] ||= (() => { const [c, q] = leinwand(KW, KH);
      grasKarte(q, KW, KH);
      /* Strasse vom Tor */
      if (st >= 4){ asphalt(q, 0, 172, KW, 22); R(q, 0, 171, KW, 1, "#c8c8c0"); R(q, 0, 194, KW, 1, "#c8c8c0"); for (let x = 4; x < KW; x += 16) R(q, x, 182, 8, 2, "#f8f8f0"); }
      else { for (let x = 0; x < KW; x++){ const y = 178 + Math.round(Math.sin(x / 40) * 2); R(q, x, y, 1, 12, "#c8a87a"); R(q, x, y + 12, 1, 1, "#a8885a"); if (x % 5 === 0) R(q, x, y + 4, 1, 1, "#b8986a"); } }
      /* Wald, solange nicht gerodet */
      if (st < 1){ for (let k = 0; k < 70; k++){ const x = 30 + (k * 67) % 430, y = 30 + (k * 41) % 130; baumOben(q, x, y, .9 + (k % 3) * .15, k % 4 === 0 ? "nadel" : "laub"); }
        for (const [x, y] of [[120, 60], [260, 120], [380, 80], [200, 40]]){ R(q, x, y, 12, 7, K); R(q, x + 1, y + 1, 10, 5, "#8a8a94"); R(q, x + 2, y + 1, 5, 2, "#b8b8c0"); } }
      /* Zaun ums Flugfeld */
      if (st >= 1){ for (let x = 36; x < 476; x += 6){ R(q, x, 14, 1, 4, "#9a9aa4"); R(q, x, 166, 1, 4, "#9a9aa4"); } R(q, 36, 15, 440, 1, "#c8c8d0"); R(q, 36, 167, 440, 1, "#c8c8d0"); for (let y = 14; y < 168; y += 6){ R(q, 36, y, 1, 4, "#9a9aa4"); R(q, 475, y, 1, 4, "#9a9aa4"); } }
      /* Piste */
      if (st >= 2){ asphalt(q, 40, 24, 432, 32); R(q, 40, 25, 432, 1, "#f0f0f0"); R(q, 40, 54, 432, 1, "#f0f0f0"); for (let x = 70; x < 440; x += 22) R(q, x, 39, 12, 2, "#f8f8f8");
        for (let i = 0; i < 7; i++){ R(q, 44, 28 + i * 4, 10, 2, "#f8f8f8"); R(q, 458, 28 + i * 4, 10, 2, "#f8f8f8"); } text(q, "09", 58, 37, "#f8f8f8"); text(q, "27", 446, 37, "#f8f8f8");
        /* Rollwege */
        asphalt(q, 76, 56, 14, 12); asphalt(q, 420, 56, 14, 12); asphalt(q, 76, 62, 358, 12); R(q, 82, 68, 346, 1, "#f0c040"); R(q, 82, 56, 1, 12, "#f0c040"); R(q, 427, 56, 1, 12, "#f0c040"); }
      /* Vorfeld */
      if (st >= 4){ asphalt(q, 110, 74, 214, 20, true); for (const x of [150, 200, 250]){ R(q, x, 74, 1, 20, "#f0c040"); R(q, x - 8, 86, 17, 1, "#f0c040"); } }
      /* Parkplatz, Bushaltestelle */
      if (st >= 4){ asphalt(q, 40, 200, 80, 50, true); for (let x = 44; x < 118; x += 12){ R(q, x, 202, 1, 20, "#f8f8f8"); R(q, x, 226, 1, 20, "#f8f8f8"); } R(q, 40, 223, 80, 1, "#f8f8f8");
        R(q, 130, 196, 26, 12, K); R(q, 131, 197, 24, 4, "#3a84c8"); R(q, 131, 201, 24, 6, "#b8d8f0"); text(q, "BUS", 136, 197, "#f8f8f8"); }
      /* Bäume und Hecken unten */
      for (let k = 0; k < 18; k++){ const x = 10 + k * 27 + (k % 3) * 3, y = 262 - (k % 2) * 4; if (x > 36 && x < 124 && st >= 4) continue; baumOben(q, x, y, 1.05, k % 5 === 2 ? "nadel" : "laub"); }
      for (let x = 160; x < 470; x += 6){ if (st >= 4 && x > 196 && x < 270) continue; R(q, x, 212, 6, 6, "#2e6a2a"); R(q, x + 1, 211, 4, 2, "#4a8a3a"); }
      return c; })();
  }
  /* Gebäude von oben (Dach sichtbar, Front nach Süden) */
  const gebC = {};
  function gebaeudeOben(art){
    return gebC[art] ||= (() => {
      if (art === "terminal"){ const [c, q] = leinwand(196, 76), x = 4, y = 4;
        R(q, x, y, 186, 34, "#c8ccd4"); for (let i = 0; i < 186; i += 12) R(q, x + i, y, 1, 34, "#b8bcc4"); for (const sx of [24, 70, 116, 160]){ R(q, x + sx, y + 8, 18, 10, "#7ab0e0"); R(q, x + sx, y + 8, 18, 2, "#b8e0f8"); R(q, x + sx + 8, y + 8, 1, 10, "#5a8ac8"); }
        R(q, x, y + 34, 186, 3, "#d84838"); R(q, x, y + 37, 186, 26, "#e8ecf0"); for (let i = 0; i < 20; i++){ R(q, x + 3 + i * 9, y + 40, 7, 20, "#5a8ac8"); R(q, x + 3 + i * 9, y + 40, 7, 6, "#9ad0f0"); R(q, x + 4 + i * 9, y + 41, 2, 14, "rgba(255,255,255,.35)"); }
        R(q, x + 80, y + 48, 26, 15, "#3a5a8a"); R(q, x + 92, y + 48, 1, 15, K); R(q, x + 74, y + 46, 38, 2, "#3e2618"); R(q, x + 70, y + 28, 46, 8, "#3e2618"); text(q, "SONNWEID", x + 77, y + 30, "#f0c040");
        veredeln(c, .8); return c; }
      if (art === "turm"){ const [c, q] = leinwand(40, 110), cx = 20;
        R(q, cx - 6, 50, 12, 56, "#e8e8ec"); R(q, cx + 3, 50, 3, 56, "#c8c8d0"); for (let y = 56; y < 104; y += 8) R(q, cx - 4, y, 3, 3, "#5a8ac8");
        R(q, cx - 14, 28, 28, 22, "#3a3a44"); R(q, cx - 13, 30, 26, 16, "#5a8ac8"); R(q, cx - 13, 30, 26, 4, "#9ad0f0"); for (let i = 0; i < 5; i++) R(q, cx - 13 + i * 6, 30, 1, 16, "#2b2b34");
        R(q, cx - 16, 24, 32, 5, "#e8e8ec"); R(q, cx - 16, 26, 32, 2, "#d84838"); R(q, cx - 1, 6, 2, 18, "#9a9aa4"); R(q, cx - 16, 46, 32, 4, "#c8c8d0"); R(q, cx - 8, 104, 16, 4, "#a8a8b0");
        veredeln(c, .8); return c; }
      if (art === "hangar"){ const [c, q] = leinwand(108, 80), x = 4, y = 4;
        for (let i = 0; i < 48; i++){ const f = Math.sin(i / 47 * Math.PI); R(q, x, y + i, 100, 1, `rgb(${Math.round(150 + f * 60)},${Math.round(152 + f * 60)},${Math.round(160 + f * 58)})`); } for (let i = 0; i < 100; i += 10) R(q, x + i, y, 1, 48, "rgba(0,0,0,.12)");
        R(q, x, y + 48, 100, 24, "#a8aab4"); R(q, x + 10, y + 52, 80, 20, "#2b2b34"); for (let i = 0; i < 8; i++) R(q, x + 10 + i * 10, y + 52, 1, 20, "#4a4a54"); R(q, x + 36, y + 40, 28, 6, "#3e2618"); text(q, "HANGAR", x + 39, y + 41, "#f8f8f8");
        veredeln(c, .8); return c; }
      if (art === "feuerwehr"){ const [c, q] = leinwand(56, 40); R(q, 4, 4, 48, 14, "#a83a2a"); R(q, 4, 18, 48, 16, "#e84838"); for (let i = 0; i < 3; i++){ R(q, 8 + i * 15, 21, 12, 13, "#3a3a44"); for (let k = 0; k < 4; k++) R(q, 8 + i * 15, 22 + k * 3, 12, 1, "#5a5a64"); } veredeln(c, .8); return c; }
      if (art === "tank"){ const [c, q] = leinwand(52, 36); for (const x of [12, 36]){ kreis(q, x, 18, 11, "#d8d8dc"); kreis(q, x - 2, 16, 7, "#f0f0f4"); R(q, x - 1, 17, 3, 3, "#9a9aa4"); } veredeln(c, .8); return c; }
      if (art === "bauwagen"){ const [c, q] = leinwand(40, 30); R(q, 4, 6, 28, 16, "#e8a020"); R(q, 4, 6, 28, 3, "#c88010"); R(q, 8, 12, 6, 5, "#8ac8e8"); R(q, 20, 11, 6, 11, "#8a5a20"); R(q, 6, 22, 4, 3, K); R(q, 26, 22, 4, 3, K); veredeln(c, .8); return c; }
      if (art === "bagger"){ const [c, q] = leinwand(40, 30); R(q, 6, 20, 22, 5, K); R(q, 8, 12, 14, 9, "#f0c020"); R(q, 16, 9, 6, 6, "#8ac8e8"); R(q, 22, 8, 10, 2, "#e0a810"); R(q, 30, 8, 2, 10, "#e0a810"); R(q, 28, 18, 6, 4, "#5a5a64"); veredeln(c, .8); return c; }
    })();
  }
  /* Rollweg-Strecke für startende Flugzeuge: [x, y, Winkel, Höhe] je Zeit 0..1 */
  function startPfad(p, gx){
    const P = [[gx, 84, -Math.PI / 2, 0], [gx, 68, -Math.PI / 2, 0], [gx + 10, 68, 0, 0], [427, 68, 0, 0], [427, 40, -Math.PI / 2, 0], [440, 40, Math.PI, 0], [260, 40, Math.PI, 0], [120, 40, Math.PI, .4], [-60, 30, Math.PI, 1]];
    const T = [0, .1, .14, .4, .5, .54, .72, .85, 1];
    let i = 0; while (i < T.length - 2 && p > T[i + 1]) i++; const u = (p - T[i]) / (T[i + 1] - T[i]), a = P[i], b = P[i + 1];
    let da = b[2] - a[2]; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    const uu = i >= 5 ? u * u : u;
    return [a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu, a[2] + da * Math.min(1, u * 3), a[3] + (b[3] - a[3]) * u];
  }
  /* Ganze Karte zeichnen. info: { flaggen: [Leinwände], ich: {x,y,bild}, naechste } */
  function karte(g, st, t, info = {}){
    g.drawImage(karteFest(st), 0, 0);
    const offen = st >= 6;
    /* Pistenlichter */
    if (st >= 2) for (let x = 44; x < 470; x += 16){ const an = offen ? Math.floor(t / 400 + x / 16) % 6 !== 0 : Math.floor(t / 700) % 2; R(g, x, 23, 2, 2, an ? "#f8e070" : "#8a7a40"); R(g, x, 55, 2, 2, an ? "#f8e070" : "#8a7a40"); }
    /* Baustelle Stufe 1 */
    if (st >= 1 && st < 6){ g.drawImage(gebaeudeOben("bauwagen"), 44, 126); g.drawImage(gebaeudeOben("bagger"), 90 + Math.round(Math.sin(t / 1500) * 6), 132); }
    /* Hangar */
    if (st >= 5){ const c = gebaeudeOben("hangar"); bodenSchatten(g, c, 352, 88); g.drawImage(c, 352, 88); const p = flugzeugVonOben("#d84838"); g.save(); g.beginPath(); g.rect(366, 144, 80, 20); g.clip(); g.translate(406, 160); g.rotate(-Math.PI / 2); g.drawImage(p, -20, -18); g.restore();
      g.drawImage(gebaeudeOben("tank"), 404, 194); }
    /* Terminal */
    if (st >= 4){ const c = gebaeudeOben("terminal"); bodenSchatten(g, c, 120, 88); g.drawImage(c, 120, 88); }
    /* Fluggastbrücken, Flugzeuge an den Gates */
    if (offen){ for (const x of [150, 200, 250]){ R(g, x - 3, 78, 6, 16, K); R(g, x - 2, 78, 4, 16, "#c8ccd4"); R(g, x - 2, 78, 4, 1, "#e8ecf0"); }
      g.drawImage(gebaeudeOben("feuerwehr"), 200, 196);
      /* Flaggen der besuchten Länder vor dem Terminal */
      (info.flaggen || []).slice(0, 10).forEach((fl, i) => { const x = 132 + i * 18, y = 166; R(g, x, y - 16, 1, 18, "#9a9aa4"); R(g, x - 1, y + 1, 3, 2, "rgba(0,0,0,.2)"); g.drawImage(fl, x + 1, y - 16 + Math.round(Math.sin(t / 500 + i)), 12, 9); });
      /* Flugzeuge: zwei stehen, eines rollt und startet */
      const zyk = (t % 48000) / 48000, gateRoll = 250;
      const fl = info.flotte && info.flotte.length ? info.flotte : ["#d84838"], fa = i => fl[i % fl.length];
      if (fl.length > 1) flugzeugZeichnen(g, 150, 70, Math.PI / 2, 0, fa(1)); if (fl.length > 2) flugzeugZeichnen(g, 200, 70, Math.PI / 2, 0, fa(2));
      if (zyk < .78){ const [x, y, a, h] = startPfad(zyk / .78, gateRoll); flugzeugZeichnen(g, x, y, a, h, fa(0)); }
      else { const q = (zyk - .78) / .22; flugzeugZeichnen(g, 520 - q * 260, 10 + q * 30, Math.PI, Math.max(0, 1 - q * 1.3), fa(3)); if (q > .8) flugzeugZeichnen(g, gateRoll, 70, Math.PI / 2, 0, fa(0)); }
      /* Reisende mit Koffern zwischen Bus, Parkplatz und Terminal */
      for (let k = 0; k < 7; k++){ const p = ((t / 22000) + k / 7) % 1, x = 60 + p * 150 + (k % 3) * 6, y = k % 2 ? 198 : 166 - (p > .6 ? (p - .6) * 30 : 0); reisender(g, x, y, Math.floor(t / 200 + k) % 2, ["#d84838", "#3a84c8", "#f0c040", "#4a9a3a", "#8060a8", "#e890b0", "#2a8a8a"][k], ["#d84838", "#f0c040", "#3a84c8"][k % 3]); }
      /* Gepäckwagen auf dem Vorfeld */
      const gx = 120 + ((t / 30) % 220); for (let i = 0; i < 3; i++){ R(g, gx - i * 9, 90, 7, 4, K); R(g, gx - i * 9 + 1, 90, 5, 3, ["#d84838", "#3a84c8", "#f0c040"][i]); }
    }
    /* Autos auf der Strasse */
    if (st >= 4) for (let k = 0; k < 4; k++){ const dir = k % 2, x = dir ? KW + 20 - ((t / (40 + k * 7) + k * 120) % (KW + 40)) : ((t / (36 + k * 9) + k * 130) % (KW + 40)) - 20; auto(g, x, dir ? 177 : 188, ["#d84838", "#3a84c8", "#f8f8f8", "#f0c040"][k], dir); }
    if (st >= 4) for (const [x, y, f] of [[48, 212, "#d84838"], [72, 212, "#3a84c8"], [96, 236, "#4a9a3a"], [60, 236, "#f0c040"]]){ g.save(); g.translate(x, y); g.rotate(Math.PI / 2); auto(g, 0, 0, f); g.restore(); }
    /* Turm (steht vor dem Vorfeld) */
    if (st >= 3){ const c = gebaeudeOben("turm"); bodenSchatten(g, c, 310, 52); g.drawImage(c, 310, 52); const a = t / 500; R(g, 330 + Math.round(Math.cos(a) * 6), 58, 3, 1, "#f8f8f8"); R(g, 330 - Math.round(Math.cos(a) * 6), 58, 3, 1, "#c8c8d0"); if (Math.floor(t / 600) % 2) R(g, 329, 57, 2, 2, "#f04030"); }
    /* Windsack */
    if (st >= 2){ R(g, 462, 66, 1, 20, "#9a9aa4"); for (let i = 0; i < 4; i++) R(g, 463, 66 + i * 2, 10 - i * 2 + Math.round(Math.sin(t / 220 + i)), 2, i % 2 ? "#f8f8f8" : "#e85a3a"); }
    /* Tor zum Dorf */
    R(g, 2, 160, 8, 40, K); R(g, 3, 161, 6, 38, "#e8e4dc"); R(g, 2, 158, 10, 4, "#d84838"); R(g, 12, 150, 30, 12, K); R(g, 13, 151, 28, 10, "#5aa843"); text(g, "DORF", 19, 154, "#f8f8f8"); R(g, 14, 162, 1, 8, K);
    /* Bauschild für die nächste Stufe */
    const n = info.naechste; if (n && ZONEN[n]){ const [x, y, w, h] = ZONEN[n], blink = Math.floor(t / 500) % 2;
      for (let i = 0; i < w; i += 6){ R(g, x + i, y, 3, 1, blink ? "#f0c040" : "#f8f8f8"); R(g, x + i, y + h, 3, 1, blink ? "#f0c040" : "#f8f8f8"); } for (let i = 0; i < h; i += 6){ R(g, x, y + i, 1, 3, blink ? "#f0c040" : "#f8f8f8"); R(g, x + w, y + i, 1, 3, blink ? "#f0c040" : "#f8f8f8"); }
      const sx = x + w / 2 - 14, sy = y + h / 2 - 16 + Math.round(Math.sin(t / 300) * 1.5); R(g, sx + 13, sy + 16, 2, 12, "#6a4228"); R(g, sx - 1, sy - 1, 30, 18, K); R(g, sx, sy, 28, 16, "#f0c040"); R(g, sx, sy, 28, 1, "#f8e080"); text(g, "BAU " + n, sx + 3, sy + 2, "#3e2618"); for (let i = 0; i < 6; i++) R(g, sx + 2 + i * 4, sy + 10, 2, 3, i % 2 ? "#3e2618" : "#f0c040"); }
    /* eigene Figur */
    if (info.ich && info.ich.bild){ const { x, y, bild } = info.ich; R(g, Math.round(x) - 5, Math.round(y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(bild, Math.round(x) - 7, Math.round(y) - 17); }
    /* Wolkenschatten ziehen über die Karte */
    g.save(); g.globalAlpha = .08; for (let k = 0; k < 3; k++){ const x = ((t / (90 + k * 30)) + k * 200) % (KW + 160) - 80; oval(g, Math.round(x), 60 + k * 70, 50, 16, "#000"); } g.restore();
  }

  /* ================= Länder von oben (Pipo 19.12.: «die Länder auch von oben gesehen», «dass man dort auch Dinge bauen kann») =================
     480×272 wie die Flughafen-Karte. Boden je Landschaft, Wasser unten (Meer mit Strand oder Fluss), Bauplätze für Häuser,
     Sehenswürdigkeit, Marktstand und Brunnen. Häuser und Sehenswürdigkeiten wie im Dorf: Boden von oben, Gebäude von vorne. */
  const LW = 640;
  const LB = {   /* Boden 1, Boden 2, Baumart, Deko */
    huegel: [[96, 168, 72], [84, 152, 62], "laub", "blumen"], mittelmeer: [[150, 170, 80], [136, 156, 72], "zypresse", "steine"], alpen: [[92, 164, 70], [80, 150, 62], "nadel", "blumen"],
    kueste: [[140, 168, 82], [126, 154, 74], "laub", "steine"], insel: [[196, 184, 130], [182, 170, 118], "oliv", "steine"], flach: [[100, 176, 74], [88, 162, 66], "laub", "tulpen"],
    gruen: [[70, 160, 62], [60, 146, 54], "laub", "mauer"], fjord: [[72, 140, 70], [62, 128, 62], "nadel", "steine"], wald: [[80, 150, 64], [70, 138, 56], "nadel", "pilze"],
    lava: [[100, 112, 98], [86, 96, 86], "", "lava"], schnee: [[236, 240, 246], [218, 226, 238], "schneetanne", "schnee"], stadt: [[96, 164, 72], [84, 150, 64], "laub", "blumen"],
    kappadokien: [[208, 176, 128], [194, 162, 116], "oliv", "kegel"], wueste: [[228, 198, 134], [214, 184, 120], "palme", "duene"], kap: [[150, 164, 90], [136, 150, 82], "laub", "blumen"],
    savanne: [[200, 176, 96], [186, 162, 86], "akazie", "gras"], tropen: [[70, 160, 70], [60, 146, 62], "palme", "blumen"], kirsch: [[100, 170, 80], [88, 156, 70], "kirsch", "steine"],
    berge: [[96, 156, 76], [84, 142, 68], "nadel", "bambus"], trocken: [[200, 168, 104], [186, 154, 94], "palme", "steine"], reis: [[92, 176, 84], [80, 162, 76], "palme", "reis"],
    atoll: [[240, 226, 172], [228, 212, 160], "palme", "muscheln"], wuestenstadt: [[232, 204, 140], [218, 190, 128], "palme", "duene"], kalifornien: [[176, 170, 96], [162, 156, 88], "palme", "steine"],
    yucatan: [[80, 150, 66], [70, 138, 58], "palme", "blumen"], regenwald: [[52, 132, 58], [44, 118, 50], "urwald", "farn"], anden: [[150, 150, 92], [136, 138, 84], "", "steine"],
    outback: [[204, 122, 70], [190, 110, 62], "eukalyptus", "steine"]
  };
  const LK = {   /* Bauplätze: Fusspunkt, Antipp-Fläche */
    haus: [[110, 124], [160, 124], [210, 124], [110, 204], [160, 204]],
    wz: [386, 198], markt: [262, 204], brunnen: [266, 120],
    tun: [[84, 62], [234, 58], [332, 218]], schild: [66, 112], landen: [28, 150]
  };
  const LK_HIT = { wz: [300, 46, 176, 156], markt: [240, 170, 46, 38], brunnen: [248, 86, 38, 38], haus: i => [LK.haus[i][0] - 4, LK.haus[i][1] - 48, 40, 50] };
  const frei = (x, y) => !(x > 0 && x < 64 && y > 20 && y < 210) && !(x > 86 && x < 300 && y > 64 && y < 216) && !(x > 290 && x < 484 && y > 40 && y < 214) && !(x > 52 && x < 100 && y > 80 && y < 130);
  function baumArt(q, art, x, y, s){
    const sch = () => R(q, x - 5, y + 1, 12, 3, "rgba(0,0,0,.18)");
    if (!art) return;
    if (art === "nadel" || art === "zypresse" || art === "schneetanne"){ sch(); R(q, x - 1, y - 2, 2, 4, "#5a3a22"); const w = art === "zypresse" ? 3 : 6;
      for (let i = 0; i < 5; i++){ const b = Math.max(1, Math.round((w - i * (w / 6)) * s)); R(q, x - b, y - 4 - i * 3, b * 2 + 1, 4, i % 2 ? "#1e5a2e" : "#2a6a3a"); if (art === "schneetanne") R(q, x - b, y - 4 - i * 3, b * 2 + 1, 1, "#f4f8fc"); }
      R(q, x, y - 20, 1, 3, art === "schneetanne" ? "#f4f8fc" : "#3a7a46"); return; }
    if (art === "palme"){ sch(); for (let i = 0; i < 14; i++) R(q, x + Math.round(Math.sin(i / 5) * 2), y - i, 2, 1, i % 3 ? "#8a6a3a" : "#6a4a28"); const tx = x + 1, ty = y - 15;
      for (const [dx, dy] of [[-7, 2], [7, 2], [-5, -3], [5, -3], [0, -5]]){ for (let k = 0; k <= 6; k++) R(q, tx + Math.round(dx * k / 6), ty + Math.round(dy * k / 6 + (k * k) / 14), 2, 2, k % 2 ? "#2e8a3a" : "#4aa84a"); } R(q, tx - 1, ty, 3, 2, "#6a4a28"); return; }
    if (art === "akazie"){ sch(); R(q, x, y - 10, 2, 11, "#6a4a28"); R(q, x - 3, y - 12, 2, 4, "#6a4a28"); oval(q, x + 1, y - 14, 10, 3, "#4a7a2e"); oval(q, x, y - 15, 8, 2, "#6a9a3e"); return; }
    if (art === "kaktus"){ R(q, x, y - 10, 3, 11, "#3a8a3a"); R(q, x - 3, y - 7, 2, 4, "#3a8a3a"); R(q, x + 4, y - 8, 2, 5, "#3a8a3a"); return; }
    const kr = { laub: ["#2b5a24", "#3f7a2e", "#5a9a3e"], oliv: ["#5a6a3a", "#7a8a52", "#9aa86a"], kirsch: ["#c86a8a", "#e890b0", "#f8c0d4"], urwald: ["#1e4a1e", "#2e6a2a", "#4a8a3a"], eukalyptus: ["#5a7a5a", "#7a9a72", "#9ab88a"] }[art] || ["#2b5a24", "#3f7a2e", "#5a9a3e"];
    sch(); R(q, x - 1, y - 4, 3, 5, "#6a4228"); const r = Math.round(7 * s); kreis(q, x, y - 9, r, kr[0]); kreis(q, x - 1, y - 10, r - 1, kr[1]); kreis(q, x - 2, y - 12, Math.max(2, r - 4), kr[2]);
  }
  const landBoden = {};
  function landKarteFest(L){
    return landBoden[L.k] ||= (() => { const [c, q] = leinwand(LW, KH), [A, Bc, baumT, deko] = LB[L.land] || LB.huegel, id = q.createImageData(LW, KH), d = id.data;
      /* Wiese genau wie im Dorf (2-Pixel-Raster, grosse Flecken, Büschel), nur in den Farben des Landes */
      const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
      const gruen = A[1] > A[0] + 30 && A[1] > A[2] + 40, PAL = gruen ? ["#4e9a3a", "#5aa843", "#68b84c", "#3f8530"] : [hex(Bc), hex(A.map((v, i) => (v + Bc[i]) / 2)), hex(A), hex(Bc.map(v => v * .84))];
      const BU = gruen ? ["#3f8530", "#78c45a", "#4e9a3a"] : [hex(Bc.map(v => v * .78)), hex(A.map(v => v * 1.12)), hex(Bc.map(v => v * .9))];
      const nz = window.KlassenHof && KlassenHof._innen ? KlassenHof._innen().noise : ((x, y) => (Math.sin(x * 1.7 + y * .9) + Math.sin(x * .6 - y * 1.3)) / 4 + .5);
      let sd = L.k.charCodeAt(0) * 31 + L.k.charCodeAt(1); const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
      for (let y = 0; y < KH; y += 2) for (let x = 0; x < LW; x += 2){ const n = nz(x / 46, y / 46) * .7 + nz(x / 13, y / 13) * .3 + ((x + y) % 4 ? 0 : .03); const c = n > .64 ? PAL[2] : n > .44 ? PAL[1] : n > .3 ? PAL[0] : PAL[3];
        const k = (y * LW + x) * 4, rgb = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
        for (const o of [0, 4, LW * 4, LW * 4 + 4]){ d[k + o] = rgb[0]; d[k + o + 1] = rgb[1]; d[k + o + 2] = rgb[2]; d[k + o + 3] = 255; } }
      q.putImageData(id, 0, 0);
      for (let k = 0; k < LW * KH / 52; k++){ const gx = Math.floor(rn() * LW), gy = Math.floor(rn() * KH); R(q, gx, gy, 1, 2, BU[0]); R(q, gx + 1, gy - 1, 1, 2, BU[1]); R(q, gx + 2, gy, 1, 2, BU[2]); }
      const sand = L.land === "wueste" || L.land === "wuestenstadt" || L.land === "atoll", weg = sand ? "#c8a878" : L.land === "schnee" ? "#c8d4e0" : L.land === "outback" ? "#a85a32" : "#c8a87a", wegD = sand ? "#a88858" : L.land === "schnee" ? "#a8b8c8" : L.land === "outback" ? "#8a4a28" : "#a8885a";
      /* Wasser unten: Meer mit Strand oder Fluss mit Ufer */
      const meer = L.wasser === "Meer";
      for (let x = 0; x < LW; x++){ const w = 228 + Math.round(Math.sin(x / 31) * 4 + Math.sin(x / 11) * 1.5);
        if (meer){ R(q, x, w - 12, 1, 12, x % 3 ? "#e8d8a8" : "#dcc898"); R(q, x, w - 13, 1, 1, "#c8b888"); }
        else { R(q, x, w - 3, 1, 3, "#6a5a3a"); R(q, x, w - 4, 1, 1, "#4a7a3a"); }
        for (let y = w; y < KH; y++){ const tief = (y - w) / (KH - w); R(q, x, y, 1, 1, (tief + ((x * 3 + y * 5) % 7) / 30) > BAY[y & 3][x & 3] * .8 + .25 ? (meer ? "#2e6eb8" : "#3a78b0") : (meer ? "#4a90d0" : "#5a98c8")); }
        R(q, x, w, 1, 1, "#a8d8f8"); }
      if (!meer){ for (let x = 0; x < LW; x += 1) if (x % 9 < 2) R(q, x, 268, 1, 1, "#3a78b0"); }
      /* Landeplatz links: kurze Piste */
      for (let y = 24; y < 206; y++) for (let x = 8; x < 50; x++) R(q, x, y, 1, 1, ((x * 7 + y * 13) % 9 === 0) ? "#5a5a64" : ((x + y) & 3) ? "#686872" : "#62626c");
      R(q, 8, 24, 1, 182, "#e8e8e8"); R(q, 49, 24, 1, 182, "#e8e8e8"); for (let y = 36; y < 196; y += 18) R(q, 28, y, 2, 10, "#f8f8f8"); for (let i = 0; i < 5; i++){ R(q, 12 + i * 7, 28, 4, 6, "#f8f8f8"); R(q, 12 + i * 7, 196, 4, 6, "#f8f8f8"); }
      if (meer){ for (let x = 30; x < 46; x++) R(q, x, 214, 1, 40, x % 4 ? "#a8743f" : "#8a5a32"); R(q, 30, 214, 16, 1, "#c8945f"); }
      /* Wege */
      /* Wege wie im Dorf: 2-Pixel-Raster in drei Tönen, Steinchen, Fahrspuren */
      const WG = sand ? ["#c8a468", "#a8844c", "#b8945a"] : L.land === "schnee" ? ["#e0e8f0", "#b8c4d0", "#ccd6e0"] : L.land === "outback" ? ["#c0703e", "#9a5430", "#ac6036"] : ["#d0a868", "#b48a50", "#c49a5c"];
      const wegR = (x, y, w, h) => { for (let yy = 0; yy < h; yy += 2) for (let xx = 0; xx < w; xx += 2){ const n = nz((x + xx) / 7, (y + yy) / 7); R(q, x + xx, y + yy, 2, 2, n > .66 ? WG[0] : n < .3 ? WG[1] : WG[2]); }
        for (let k = 0; k < w * h / 50; k++) R(q, x + Math.floor(rn() * w), y + Math.floor(rn() * h), 2, 1, rn() < .5 ? wegD : WG[0]);
        for (let k = 0; k < w * h / 300; k++){ const sx = x + Math.floor(rn() * (w - 2)), sy = y + Math.floor(rn() * (h - 2)); R(q, sx, sy, 2, 1, "#9a9aa4"); R(q, sx, sy + 1, 2, 1, "#6a6a74"); }
        if (w > h * 3){ R(q, x, y + 3, w, 1, wegD); R(q, x, y + h - 4, w, 1, wegD); } };
      wegR(50, 142, 300, 12); wegR(96, 154, 8, 60); wegR(276, 130, 10, 12); wegR(250, 154, 10, 34); wegR(56, 112, 10, 30);
      /* Deko */
      for (let k = 0; k < 160; k++){ const x = (k * 97 + 13) % LW, y = 8 + (k * 59) % 200; if (!frei(x, y)) continue;
        if (deko === "blumen" || deko === "tulpen" && k % 3){ if (deko === "tulpen"){ const f = ["#e83a3a", "#f0c040", "#e890b0", "#f8f8f8"][Math.floor(x / 60) % 4]; for (let i = 0; i < 6; i++){ R(q, x + i * 3, y, 1, 3, "#3a7a2e"); R(q, x + i * 3, y - 1, 2, 2, f); } } else { R(q, x, y, 1, 2, "#3f8a34"); R(q, x, y - 1, 2, 1, ["#f8f0a0", "#f8b0c8", "#ffffff", "#b0c0f8"][k % 4]); } }
        else if ((deko === "steine" || deko === "lava") && k % 3 === 0) { R(q, x, y, 6, 4, "#2b2b34"); R(q, x + 1, y, 4, 3, deko === "lava" ? "#4a4a52" : "#9a9aa4"); R(q, x + 1, y, 2, 1, deko === "lava" ? "#6a6a72" : "#c8c8d0"); if (deko === "lava" && k % 9 === 0) R(q, x + 2, y + 1, 2, 1, "#e85a2a"); }
        else if (deko === "gras" || deko === "farn"){ for (let i = -2; i <= 2; i++) R(q, x + i, y - Math.abs(2 - Math.abs(i)) - 1, 1, 3, deko === "farn" ? "#2e7a2e" : "#c8a850"); }
        else if (deko === "duene"){ oval(q, x, y, 12, 3, "#f0d498"); R(q, x - 8, y + 2, 16, 1, "#c8a870"); }
        else if (deko === "schnee"){ oval(q, x, y, 8, 3, "#ffffff"); R(q, x - 5, y + 2, 10, 1, "#c8d4e4"); }
        else if (deko === "muscheln"){ R(q, x, y, 2, 2, "#f8e0d0"); R(q, x, y, 1, 1, "#e8a890"); }
        else if (deko === "reis"){ for (let i = 0; i < 4; i++) R(q, x - 8, y + i * 3, 18, 1, i % 2 ? "#6ac85a" : "#4aa84a"); R(q, x - 9, y - 1, 20, 1, "#8a7a4a"); }
        else if (deko === "pilze"){ R(q, x, y, 1, 2, "#f8f0e0"); R(q, x - 1, y - 1, 3, 1, "#d83a2e"); }
        else if (deko === "mauer"){ for (let i = 0; i < 16; i++) R(q, x + i, y + (i % 2), 1, 2, i % 3 ? "#9a9aa4" : "#7a7a84"); }
        else if (deko === "kegel"){ dreieck(q, x - 6, y - 14, 12, 14, "#e0c090"); R(q, x - 1, y - 6, 2, 3, "#5a3a22"); }
        else if (deko === "bambus"){ for (let i = 0; i < 4; i++) R(q, x + i * 2, y - 12, 1, 12, "#6aa84a"); } }
      /* Bäume: oben und zwischen den Plätzen, nach unten sortiert */
      const bs = []; for (let k = 0; k < 90; k++){ const x = 10 + (k * 131) % 620, y = 18 + (k * 71) % 190; if (frei(x, y) && frei(x + 6, y) && frei(x - 6, y)) bs.push([x, y, .85 + (k % 4) * .1]); }
      const dorfBaum = window.KlassenHof && KlassenHof._innen && KlassenHof._innen().baumBild;
      bs.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => { if (dorfBaum && (baumT === "laub" || baumT === "nadel")) q.drawImage(dorfBaum(baumT === "nadel" || i % 5 === 0 ? "tanne" : "laub", i % 5), x - 12, y - 28); else baumArt(q, baumT, x, y, s); });
      const busch = window.KlassenHof && KlassenHof._innen && KlassenHof._innen().buschBild;
      if (busch && (gruen || L.land === "kap" || L.land === "mittelmeer")) for (let k = 0; k < 26; k++){ const x = 8 + (k * 151) % 460, y = 20 + (k * 89) % 190; if (frei(x, y) && frei(x + 14, y + 10)) q.drawImage(busch(k % 6), x, y); }
      if (L.land === "wueste" || L.land === "kalifornien" || L.land === "yucatan") for (const [x, y] of [[300, 30], [460, 28], [76, 30]]) baumArt(q, "kaktus", x, y, 1);
      return c; })();
  }
  /* Marktstand mit Dach in den Landesfarben, Brunnen */
  function marktstand(g, L, x, y, t){
    const fl = flagge(L), fq = fl.getContext("2d"), f1 = fq.getImageData(4, 4, 1, 1).data, f2 = fq.getImageData(28, 20, 1, 1).data, c1 = `rgb(${f1[0]},${f1[1]},${f1[2]})`, c2 = `rgb(${f2[0]},${f2[1]},${f2[2]})`;
    R(g, x - 16, y - 1, 34, 3, "rgba(0,0,0,.2)"); R(g, x - 15, y - 14, 1, 14, "#6a4228"); R(g, x + 15, y - 14, 1, 14, "#6a4228"); R(g, x - 14, y - 8, 29, 8, "#a8743f"); R(g, x - 14, y - 8, 29, 1, "#c8945f");
    for (let i = 0; i < 6; i++) R(g, x - 12 + i * 5, y - 10, 3, 2, ["#e83a3a", "#f0c040", "#6ac84a", "#f8a040", "#8a5ac8", "#e8e0c8"][(i + L.k.charCodeAt(0)) % 6]);
    for (let i = 0; i < 8; i++) R(g, x - 17 + i * 4, y - 22, 4, 7, i % 2 ? c1 : c2); R(g, x - 17, y - 16, 32, 1, K); for (let i = 0; i < 8; i++) R(g, x - 17 + i * 4, y - 15, 4, 1, i % 2 ? c1 : c2);
  }
  function brunnen(g, x, y, t){ R(g, x - 13, y - 1, 28, 3, "rgba(0,0,0,.2)"); oval(g, x, y - 6, 14, 6, "#8a8a94"); oval(g, x, y - 7, 12, 5, "#b8b8c0"); oval(g, x, y - 7, 10, 4, "#4a90d0"); R(g, x - 1, y - 18, 3, 11, "#a8a8b0");
    for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2 + t / 400, r = (t / 60 + k * 3) % 8; R(g, Math.round(x + Math.cos(a) * r), Math.round(y - 18 + r * r / 8), 1, 1, "#c8e8f8"); } R(g, x - 2, y - 20, 5, 2, "#c8e8f8"); }
  function bauplatz(g, x, y, w, t, gross, ohneSchild){ const h = gross ? 22 : 10; R(g, x, y - h, w, h, "#a8743f"); for (let k = 0; k < w * h / 18; k++) R(g, x + (k * 37) % w, y - h + (k * 23) % h, 1, 1, "#8a5a32");
    for (const [px, py] of [[x, y - h], [x + w - 2, y - h], [x, y - 2], [x + w - 2, y - 2]]) R(g, px, py - 3, 2, 5, "#6a4228"); R(g, x, y - h - 1, w, 1, "#e85a3a");
    if (ohneSchild) return; const bl = Math.floor(t / 600) % 2, sx = x + w / 2 - 9, sy = y - h - 16; R(g, sx + 8, sy + 10, 2, 8, "#6a4228"); R(g, sx - 1, sy - 1, 20, 12, K); R(g, sx, sy, 18, 10, bl ? "#f0c040" : "#f8d860"); text(g, "BAU", sx + 4, sy + 3, "#3e2618"); }
  const vorC = {};
  const vorschau = L => vorC[L.k] ||= (() => { const [c, q] = leinwand(184, 150); himmelFein && R(q, 0, 0, 184, 150, "#a8d8f0"); sehensFein(q, L.wz[1], 92, 146, 0); return c; })();
  /* Ganze Länderkarte. v = Stand des Landes, info = { ich, andere:[{x,y,bild}], tun:{}, tiere } */
  function landKarte(g, L, v, t, info = {}){
    g.drawImage(landKarteFest(L), 0, 0);
    const obj = [];
    /* Flugzeug oder Schiff */
    if (info.mit === "schiff") obj.push({ y: 250, d: () => schiff(g, 14, 238, t, false) });
    else obj.push({ y: 170, d: () => flugzeugZeichnen(g, 28, 150, -Math.PI / 2, 0, info.farbe || "#d84838") });
    /* Fahne und Schild «Zuerst hier» */
    const [fx, fy] = LK.schild; obj.push({ y: fy, d: () => { R(g, fx, fy - 30, 1, 30, "#c8c8d0"); R(g, fx + 1, fy - 31, 18, 14, K); g.drawImage(flagge(L), fx + 2, fy - 30 + Math.round(Math.sin(t / 500)), 16, 12);
      R(g, fx + 8, fy - 14, 34, 16, K); R(g, fx + 9, fy - 13, 32, 14, "#e8d0a0"); R(g, fx + 9, fy - 13, 32, 1, "#f8e8c0"); text(g, "ZUERST", fx + 13, fy - 11, "#5a3a22"); text(g, (v.wer || "-").toUpperCase().slice(0, 7), fx + 12, fy - 5, "#3e2618"); } });
    /* Häuser (bis 5) */
    LK.haus.forEach(([x, y], i) => obj.push({ y, d: () => i < (v.h || 0) ? hausFein(g, L.haus[1], x, y) : i === (v.h || 0) ? bauplatz(g, x, y, 32, t) : (R(g, x + 6, y - 4, 20, 3, "rgba(0,0,0,.08)")) }));
    /* Sehenswürdigkeit */
    obj.push({ y: LK.wz[1], d: () => { if (v.wz) sehensFein(g, L.wz[1], LK.wz[0], LK.wz[1], t); else { bauplatz(g, 316, LK.wz[1], 140, t, true, true); const vor = vorschau(L), sx = LK.wz[0] - 36, sy = LK.wz[1] - 96;
      R(g, sx + 34, sy + 56, 3, 20, "#6a4228"); R(g, sx - 2, sy - 2, 76, 62, K); R(g, sx - 1, sy - 1, 74, 60, "#f0c040"); R(g, sx + 1, sy + 1, 70, 48, "#a8d8f0"); g.drawImage(vor, sx + 6, sy + 1, 60, 48); text(g, "BAUPLATZ", sx + 20, sy + 51, "#3e2618"); } } });
    obj.push({ y: LK.markt[1], d: () => v.markt ? marktstand(g, L, LK.markt[0], LK.markt[1], t) : bauplatz(g, LK.markt[0] - 14, LK.markt[1], 28, t) });
    obj.push({ y: LK.brunnen[1], d: () => v.brunnen ? brunnen(g, LK.brunnen[0], LK.brunnen[1], t) : bauplatz(g, LK.brunnen[0] - 12, LK.brunnen[1], 24, t) });
    /* Tiere des Landes laufen über die Wiese */
    const tl = LAND_TIERE[L.k] || []; tl.slice(0, 3).forEach((art, i) => { const p = ((t / (26000 + i * 7000)) + i * .37) % 2, u = p < 1 ? p : 2 - p, x = 300 - 220 * u + i * 30, y = [40, 84, 74][i] + i * 4;
      obj.push({ y, d: () => tierFein(g, art, x, y, Math.floor(t / 220) % 2, p < 1) }); });
    /* Dinge zum Tun: blinkende Kreise */
    LK.tun.forEach(([x, y], i) => { if ((info.tun || {})[i]) return; const s = 1 + Math.sin(t / 250 + i) * .5;
      obj.push({ y, d: () => { R(g, x - 7, y - 1, 15, 3, "rgba(0,0,0,.2)"); kreis(g, x, y - 8, 7 + Math.round(s), K); kreis(g, x, y - 8, 6 + Math.round(s), "#f0c040"); kreis(g, x, y - 8, 3, "#f8f0c0"); R(g, x - 1, y - 9, 3, 3, "#c88a10"); } }); });
    /* Kinder */
    for (const k of info.andere || []) obj.push({ y: k.y, d: () => { R(g, Math.round(k.x) - 5, Math.round(k.y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(k.bild, Math.round(k.x) - 7, Math.round(k.y) - 17); } });
    if (info.ich && info.ich.bild) obj.push({ y: info.ich.y, d: () => { const { x, y, bild } = info.ich; R(g, Math.round(x) - 5, Math.round(y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(bild, Math.round(x) - 7, Math.round(y) - 17); } });
    obj.sort((a, b) => a.y - b.y).forEach(o => o.d());
    /* Wellen und Glitzern */
    for (let k = 0; k < 14; k++){ const x = (k * 71 + Math.floor(t / 90)) % LW, y = 236 + (k * 13) % 30; if (Math.floor(t / 300 + k) % 3) R(g, x, y, 3, 1, "#c8e8f8"); }
    g.save(); g.globalAlpha = .07; for (let k = 0; k < 3; k++){ const x = ((t / (100 + k * 30)) + k * 200) % (LW + 160) - 80; oval(g, Math.round(x), 50 + k * 70, 50, 16, "#000"); } g.restore();
  }

  window.FlugBild = { landKarte, LW, LK, LK_HIT, flugzeugZeichnen, flugzeugVonOben, karte, KW, KH, ZONEN, HOT, text, R, K, kreis, oval, dreieck, flugzeug, flugzeugOben, schiff, flughafen, landschaft: landschaftFein, baeume, baum, haus: hausFein, sehens: sehensFein, flagge, umriss, welt: weltFein, tiereLand, tierFein, wolke, voegel, sonneFein, himmelFein, veredeln, sprite, bodenSchatten, leinwand, HAUS, SEH, LAND };
})();
