/* Klassenhof Sonnweid: die kleine Altstadt nördlich vom Dorfkern (Pipo 18.12.2026: «den Anfang in der Mitte, also den Dorfkern,
   und er soll viel schöner gestaltet werden, mit einer kleinen Altstadt»).
   Stadtmauer mit drei Toren und Ecktürmen, altes Schulhaus mit Turm (Pipo: keine christlichen Symbole), Fachwerkhäuser in Zeilen, Pflastergassen, Marktplatz mit Brunnen und Ständen,
   Uhrturm mit echter Uhrzeit, Gärten. Jedes Haus antippen: Name und kurze Geschichte. Dazu ein schönerer Dorfplatz im Kern.
   Eigene Zeichnungen, keine Emojis. Benutzt KlassenHof._innen(). */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const T = 16, X1 = 1, X2 = 19, Y1 = -15, Y2 = -1;   /* Mauer-Rechteck in Kacheln */
  const R = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const h2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const K = "#2b1d14";
  /* Laternen in der Altstadt und am Dorfplatz (Pipo 19.12. «beleuchte die Altstadt»: leuchten nachts, Licht in hof-welt.js) */
  const LATERNEN_ALT = [[6.8, -8], [13.6, -8], [10.6, -11], [10.6, -3], [3, -8], [17.6, -8], [10.6, -14], [5.6, -3], [15.6, -3], [3, -3], [17.6, -3], [5.6, -11], [15.6, -11]];
  const LATERNEN_PLATZ = [[13.2, 12], [18.6, 12], [10.6, 16], [10.6, 8], [20.4, 12]];
  const GASSE = (x, y) => (y === -11 || y === -8 || y === -3) && x >= 2 && x <= 18 || x === 10 && y >= -14 && y <= -2 || (y === -8 && x === 19);
  const PLATZ = (x, y) => x >= 7 && x <= 13 && y >= -10 && y <= -7;
  const GARTEN = (x, y) => y === -2 && x >= 2 && x <= 18 && x !== 10;

  /* Häuser: x = linke Kachel, yb = unterste Kachelreihe, w = Breite in Kacheln, st = Stockwerke, g = Giebel vorne */
  const HAEUSER = [
    { x: 2, yb: -12, w: 5, kirche: 1, n: "Altes Schulhaus", txt: "Das alte Schulhaus ist das älteste Haus der Altstadt. Hier lernten schon die Urgrosseltern lesen und rechnen. Im Turm wohnen zwei Turmfalken." },
    { x: 7, yb: -12, w: 3, st: 2, g: 1, wand: "#f2e6cc", dach: "#9a3a2a", n: "Haus zum Bücherwurm", txt: "Im Haus zum Bücherwurm gibt es eine kleine Bibliothek. Hier liegt auch das alte Dorfbuch mit allen Namen." },
    { x: 11, yb: -12, w: 3, st: 3, wand: "#f4dcb0", dach: "#7a3424", n: "Zunfthaus der Zimmerleute", txt: "Hier trafen sich früher die Zimmerleute. Sie haben das Fachwerk der ganzen Altstadt gebaut." },
    { x: 14, yb: -12, w: 2, st: 3, g: 1, wand: "#e8d8c0", dach: "#8a4a2a", n: "Haus zum Igel", txt: "Das schmalste Haus der Altstadt. Im Garten dahinter wohnt seit Jahren eine Igelfamilie." },
    { x: 16, yb: -12, w: 3, st: 2, wand: "#f8e8a8", dach: "#9a3a2a", n: "Haus zur Sonne", txt: "Die gelbe Wand leuchtet am Morgen, wenn die Sonne über die Mauer scheint." },
    { x: 2, yb: -9, w: 3, st: 2, wand: "#d8e4d0", dach: "#6a4a3a", n: "Apotheke zum Mörser", txt: "Früher mischte man hier Kräuter gegen Husten und Bauchweh. Über der Tür hängt noch der alte Mörser." },
    { x: 5, yb: -9, w: 2, st: 2, g: 1, wand: "#e0d0e0", dach: "#8a3a2e", n: "Haus zum Raben", txt: "Auf dem Dach sitzt oft ein Rabe. Die Leute sagen, er passt auf die Altstadt auf." },
    { x: 14, yb: -9, w: 2, st: 2, g: 1, wand: "#f0e0c8", dach: "#7a3a2a", n: "Schuhmacherei", txt: "Hier werden Schuhe geflickt. Im Fenster stehen kleine Holzschuhe als Zeichen." },
    { x: 16, yb: -9, w: 3, st: 2, wand: "#e4ecf4", dach: "#5e4a3e", n: "Haus zum Goldfisch", txt: "Im Hof steht ein Steintrog mit Goldfischen. Die Kinder dürfen sie füttern." },
    { x: 2, yb: -4, w: 2, st: 3, g: 1, wand: "#f4e4cc", dach: "#8a3a22", n: "Weberhaus", txt: "Unter dem Dach trocknete man früher die Wolle. Darum hat das Haus oben eine grosse Luke." },
    { x: 4, yb: -4, w: 3, st: 2, wand: "#f0d8b8", dach: "#9a4a2a", ofen: 1, n: "Bäckerei Ofenhaus", txt: "Jeden Morgen riecht die ganze Gasse nach frischem Brot. Der Ofen ist über 300 Jahre alt." },
    { x: 7, yb: -4, w: 3, st: 2, g: 1, wand: "#e8e0d0", dach: "#7a3424", n: "Haus zur Linde", txt: "Vor dem Haus wächst die alte Dorflinde. Im Sommer sitzt man in ihrem Schatten." },
    { x: 11, yb: -4, w: 3, st: 3, wand: "#f4e0b0", dach: "#8a2e22", wirt: 1, n: "Gasthaus Zum Goldenen Rad", txt: "Im Gasthaus essen die Reisenden, die mit dem Zug kommen. Das goldene Rad über der Tür dreht sich im Wind." },
    { x: 14, yb: -4, w: 2, st: 2, g: 1, wand: "#dce8d8", dach: "#6a4228", n: "Haus zum Kleeblatt", txt: "Über der Tür ist ein vierblättriges Kleeblatt eingeschnitzt. Es soll Glück bringen." },
    { x: 16, yb: -4, w: 3, st: 2, wand: "#e8d0a8", dach: "#8a4a2a", korn: 1, n: "Kornhaus", txt: "Hier lagerte das Dorf früher sein Korn für den Winter. Oben am Giebel hängt noch der Seilzug." }
  ];
  const TORE = [{ x: 10, y: Y2, n: "Bahnhoftor", txt: "Durch dieses Tor kommen die Gäste vom Bahnhof in die Altstadt." }, { x: 10, y: Y1, n: "Nordtor", txt: "Das Nordtor führt hinaus zu den Wiesen im Norden." },
    { x: X2, y: -8, uhr: 1, n: "Uhrturm", txt: "Der Uhrturm zeigt die echte Uhrzeit. Er steht am Tor zum Bach und zur Brücke." }];

  /* ---------- Bilder ---------- */
  const C = {};
  const bild = (k, w, h, f) => C[k] ||= (() => { const [c, g] = I().leinwand(w, h); f(g, w, h); return c; })();
  const dunkler = (f, k) => { const n = parseInt(f.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = v => Math.max(0, Math.min(255, Math.round(v * (1 - k)))); return `rgb(${m(r)},${m(g)},${m(b)})`; };
  const heller = (f, k) => { const n = parseInt(f.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = v => Math.round(v + (255 - v) * k); return `rgb(${m(r)},${m(g)},${m(b)})`; };

  let FEN = null;   /* beim Zeichnen eines Hauses: Fensterplätze merken (für Licht in der Nacht) */
  function fenster(g, x, y, licht){ if (FEN) FEN.push([x, y]); R(g, x - 1, y - 1, 6, 7, "#5a3a22"); R(g, x, y, 4, 5, licht ? "#f8d878" : "#3e5878"); R(g, x, y, 2, 2, licht ? "#fff4c0" : "#7aa0c8"); R(g, x + 2, y, 1, 5, "#5a3a22"); R(g, x, y + 2, 4, 1, "#5a3a22");
    R(g, x - 1, y + 6, 6, 2, "#6a4228"); R(g, x - 1, y + 5, 2, 1, "#d83a4a"); R(g, x + 2, y + 5, 1, 1, "#f0c040"); R(g, x + 3, y + 5, 2, 1, "#e86a8a"); R(g, x, y + 4, 1, 1, "#4e9a3a"); }
  function dachZiegel(g, x, y, w, h, f){ const d = dunkler(f, .25), l = heller(f, .15);
    for (let r = 0; r < h; r++){ const yy = y + r; R(g, x, yy, w, 1, r % 3 === 2 ? d : f); if (r % 3 === 0) for (let k = (r / 3) % 2 ? 2 : 0; k < w; k += 4) R(g, x + k, yy, 1, 3, d); }
    R(g, x, y, w, 1, l); }
  function hausBild(H){ const W = H.w * T, st = H.st || 2, wh = st * 12 + 2, rh = H.g ? Math.round(W * .55) + 2 : 14, hh = wh + rh + 4;
    return bild("h" + H.x + "," + H.yb, W + 2, hh, g => { FEN = H._fen = [];
      const wand = H.wand, balk = "#5a3a22", top = rh + 2;
      /* Wand mit Fachwerk */
      R(g, 1, top, W, wh, wand); R(g, 1, top, 2, wh, heller(wand, .25)); R(g, W - 1, top, 2, wh, dunkler(wand, .12));
      R(g, 1, top + wh - 3, W, 3, "#8a8a94"); R(g, 1, top + wh - 3, W, 1, "#a8a8b0");   /* Sockel */
      for (let s = 0; s < st; s++){ const sy = top + s * 12; R(g, 1, sy, W, 1, balk); if (s > 0){ R(g, 1, sy + 1, W, 1, dunkler(wand, .2)); }
        for (let k = 0; k <= H.w * 2; k++){ const px = 1 + Math.min(W - 1, k * 8); R(g, px, sy, 1, 12, balk); }
        if (s < st - 1 || st === 1) for (let k = 0; k < H.w * 2; k += 2){ I().linie(g, 1 + k * 8, sy + 11, 1 + k * 8 + 6, sy + 2, balk); } }
      /* Fenster */
      for (let s = 0; s < st; s++){ const sy = top + s * 12 + 3; for (let k = 0; k < H.w * 2; k++){ const fx = 3 + k * 8; if (s === st - 1 && k === H.w - 1 && !H.g) continue; if (s === st - 1 && (k === Math.floor(H.w) )) continue; fenster(g, fx, sy, (H.x * 3 + k + s) % 5 === 0); } }
      /* Erdgeschoss: Tür (Bogen) */
      const tx = Math.floor(W / 2) - 3, ty = top + (st - 1) * 12 + 2; R(g, tx - 1, ty, 9, 12, "#4a3020"); R(g, tx, ty + 1, 7, 11, "#7a4a2a"); R(g, tx + 3, ty + 1, 1, 11, "#5a3a22"); R(g, tx, ty, 7, 1, "#8a8a94"); R(g, tx + 5, ty + 6, 1, 1, "#f0c040"); R(g, tx - 1, top + wh - 1, 9, 1, "#9a9aa4");
      if (H.ofen){ R(g, 2, ty + 2, 8, 6, "#3a2a22"); R(g, 3, ty + 4, 6, 3, "#f08a30"); R(g, 4, ty + 5, 4, 1, "#f8d060"); R(g, tx + 9, ty - 4, 6, 4, K); R(g, tx + 10, ty - 3, 4, 2, "#e0b070"); }
      if (H.wirt){ R(g, W - 6, top + 2, 1, 6, K); R(g, W - 12, top + 2, 7, 1, K); }
      /* Dach */
      if (H.g){ const cx = 1 + W / 2; for (let r = 0; r < rh; r++){ const ww = Math.round((W + 2) * (r + 1) / rh / 2); R(g, cx - ww, top - rh + r, ww, 1, H.dach); R(g, cx, top - rh + r, ww, 1, dunkler(H.dach, .28)); if (r % 3 === 0){ R(g, cx - ww, top - rh + r, ww * 2, 1, dunkler(H.dach, .4)); } }
        /* Fachwerk im Giebel */ const gw = Math.round(W * .32); R(g, cx - gw, top - 9, gw * 2, 9, wand); R(g, cx - gw, top - 9, gw * 2, 1, balk); R(g, cx, top - 9, 1, 9, balk); R(g, cx - gw, top - 9, 1, 9, balk); R(g, cx + gw - 1, top - 9, 1, 9, balk); R(g, cx - 3, top - 7, 2, 3, "#3e5878"); R(g, cx + 2, top - 7, 2, 3, "#3e5878");
        R(g, 0, top - 1, W + 2, 2, dunkler(H.dach, .45)); }
      else { dachZiegel(g, 0, top - rh, W + 2, rh, H.dach); R(g, 0, top - 1, W + 2, 2, dunkler(H.dach, .45));
        /* Gaube */ const gx = Math.round(W * .35); R(g, gx, top - rh + 3, 9, 8, dunkler(H.dach, .1)); R(g, gx + 1, top - rh + 5, 7, 6, wand); R(g, gx + 2, top - rh + 6, 5, 4, "#3e5878"); R(g, gx + 4, top - rh + 6, 1, 4, balk); R(g, gx - 1, top - rh + 2, 11, 2, dunkler(H.dach, .35)); }
      if (H.korn){ R(g, W - 8, 2, 2, 8, K); R(g, W - 12, 2, 6, 1, K); R(g, W - 9, 10, 4, 3, "#c89a50"); }
      /* Kamin */ if (!H.g || H.w > 2){ const kx = W - 9; R(g, kx, 0, 4, 7, "#8a4a3a"); R(g, kx - 1, 0, 6, 1, "#5a2a1a"); }
    }); }
  function kircheBild(){ return bild("kirche", 5 * T + 2, 104, g => {
    const wand = "#f0e8d8", dach = "#6a3a2e", base = 103;
    /* Schiff */ R(g, 26, base - 34, 54, 34, wand); R(g, 26, base - 34, 2, 34, "#ffffff"); R(g, 78, base - 34, 2, 34, "#c8c0b0"); R(g, 26, base - 4, 54, 4, "#9a9aa4");
    for (let k = 0; k < 3; k++){ const fx = 32 + k * 16; R(g, fx, base - 26, 8, 12, "#5a3a22"); R(g, fx + 1, base - 25, 6, 10, "#3e5878"); R(g, fx + 1, base - 25, 2, 3, "#7aa0c8"); R(g, fx + 4, base - 25, 1, 10, "#5a3a22"); R(g, fx + 1, base - 20, 6, 1, "#5a3a22"); R(g, fx, base - 14, 8, 2, "#6a4228"); R(g, fx + 1, base - 15, 2, 1, "#d83a4a"); R(g, fx + 5, base - 15, 2, 1, "#f0c040"); }
    dachZiegel(g, 24, base - 50, 58, 16, dach); R(g, 24, base - 35, 58, 2, dunkler(dach, .4));
    /* Turm */ const tx = 4, tw = 22; R(g, tx, base - 70, tw, 70, "#e8e0d0"); R(g, tx, base - 70, 2, 70, "#ffffff"); R(g, tx + tw - 2, base - 70, 2, 70, "#c0b8a8");
    for (let y = base - 66; y < base - 4; y += 6) for (let x = tx + ((y / 6) % 2 ? 0 : 4); x < tx + tw; x += 8) R(g, x, y, 6, 1, "#d4ccbc");
    I().kreis(g, tx + 11, base - 58, 7, K); I().kreis(g, tx + 11, base - 58, 6, "#f8f4e8");   /* Turmuhr (Zeiger kommen beim Zeichnen) */
    R(g, tx + 7, base - 16, 8, 16, "#4a3020"); R(g, tx + 8, base - 15, 6, 15, "#7a4a2a"); R(g, tx + 7, base - 17, 8, 1, "#8a8a94");
    for (let k = 0; k < 26; k++){ const ww = Math.max(1, Math.round((tw + 2) * (1 - k / 26) / 2)); R(g, tx + tw / 2 - ww, base - 71 - k, ww, 1, "#4a7a6a"); R(g, tx + tw / 2, base - 71 - k, ww, 1, "#2e5a4a"); }
    R(g, tx + 10, base - 103, 1, 7, "#3a3a44"); R(g, tx + 11, base - 102, 6, 3, "#e8c040"); R(g, tx + 6, base - 100, 4, 1, "#3a3a44");   /* Wetterfahne */
  }); }
  function uhr(g, cx, cy, r){ I().kreis(g, cx, cy, r + 1, K); I().kreis(g, cx, cy, r, "#f8f4e8"); const d = window.KlassenHofWelt && KlassenHofWelt.uhr ? { getHours: () => KlassenHofWelt.uhr().h, getMinutes: () => KlassenHofWelt.uhr().m } : new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, m = d.getMinutes() / 60 * Math.PI * 2;
    I().linie(g, cx, cy, cx + Math.round(Math.sin(h) * r * .5), cy - Math.round(Math.cos(h) * r * .5), K); I().linie(g, cx, cy, cx + Math.round(Math.sin(m) * r * .8), cy - Math.round(Math.cos(m) * r * .8), "#8a2a1e"); R(g, cx, cy, 1, 1, "#e8c040"); }

  /* ---------- Boden: Pflaster, Platz, Gärten ---------- */
  function boden(g){
    for (let y = Y1; y <= Y2; y++) for (let x = X1; x <= X2; x++){ const px = x * T, py = y * T;
      if (!GARTEN(x, y)){
        /* Kopfsteinpflaster: versetzte runde Steine mit Fugen */
        R(g, px, py, T, T, "#7a7064");
        for (let r = 0; r < 4; r++) for (let k = -1; k < 4; k++){ const sx = px + k * 4 + (r % 2) * 2, sy = py + r * 4, hv = h2(sx, sy); if (sx + 3 < px || sx >= px + T) continue;
          const f = hv < .25 ? "#b4a894" : hv < .6 ? "#a69a86" : hv < .85 ? "#988c7a" : "#c4b8a2"; R(g, Math.max(px, sx), sy, Math.min(3, px + T - sx), 3, f); R(g, Math.max(px, sx), sy, Math.min(2, px + T - sx), 1, "#d0c4ae"); }
        if (PLATZ(x, y) && ((x + y) % 3 === 0)) for (let k = 0; k < 4; k++) R(g, px + k * 4, py + 7, 3, 1, "#c8bca8");
      } else if (GARTEN(x, y)){
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const n = h2(px + xx, py + yy); R(g, px + xx, py + yy, 2, 2, n > .7 ? "#6ab84a" : n > .3 ? "#58a640" : "#4a9438"); }
        if (x % 3 === 0){ for (let k = 0; k < 3; k++){ R(g, px + 2 + k * 5, py + 4, 3, 8, "#6a4a2a"); R(g, px + 2 + k * 5, py + 4, 3, 1, "#8a6a3a"); R(g, px + 3 + k * 5, py + 5, 1, 2, "#4e9a3a"); R(g, px + 3 + k * 5, py + 9, 1, 2, "#4e9a3a"); } }
        else for (let k = 0; k < 4; k++){ const fx = px + 2 + Math.floor(h2(x, k) * 12), fy = py + 3 + Math.floor(h2(k, x) * 10); R(g, fx, fy + 1, 1, 2, "#3f8530"); R(g, fx - 1, fy, 3, 1, ["#f8f8f8", "#f8d040", "#e890b0", "#c870e8"][k]); }
      } else { R(g, px, py, T, T, "#8a8070"); for (let k = 0; k < 6; k++) R(g, px + Math.floor(h2(x * 3, y + k) * 14), py + Math.floor(h2(y * 5, x + k) * 14), 2, 1, "#7a7062"); }
    }
    /* Rinnstein in der Mitte der Gassen */
    for (let x = 2 * T; x < 19 * T; x += 2){ R(g, x, -8 * T + 8, 1, 1, "#5a5248"); R(g, x, -11 * T + 8, 1, 1, "#5a5248"); R(g, x, -3 * T + 8, 1, 1, "#5a5248"); }
    /* Marktplatz: runde Mitte */
    { const cx = 10 * T + 8, cy = -8 * T - 2; for (let y = -22; y <= 22; y++) for (let x = -40; x <= 40; x++){ const d = (x / 40) ** 2 + (y / 22) ** 2; if (d > 1) continue; if (d > .9) R(g, cx + x, cy + y, 1, 1, "#6a6258"); else if ((Math.floor(Math.atan2(y, x) * 5) + Math.floor(Math.sqrt(d) * 6)) % 2) R(g, cx + x, cy + y, 1, 1, h2(x, y) < .5 ? "#bcb09c" : "#b0a48e"); } }
    /* Dorfkern: schönerer Dorfplatz vor dem Rathaus */
    { const cx = 16 * T, cy = 13 * T + 1; for (let y = -13; y <= 13; y++) for (let x = -34; x <= 34; x++){ const d = (x / 34) ** 2 + (y / 13) ** 2; if (d > .86) continue; const ring = Math.floor(Math.sqrt(d) * 5); R(g, cx + x, cy + y, 1, 1, ((Math.floor((Math.atan2(y * 2.6, x) + 4) * 4) + ring) % 2) ? (h2(x, y) < .5 ? "#cfc3ad" : "#c4b8a2") : "#b8ac96"); }
      for (let k = 0; k < 24; k++){ const a = k / 24 * Math.PI * 2; R(g, cx + Math.cos(a) * 29, cy + Math.sin(a) * 11, 2, 1, "#a8a090"); } }
  }

  /* ---------- Objekte (nach y sortiert gezeichnet) ---------- */
  let tauben = null;
  function objekte(O, g, t){
    const { linie, kreis, oval, baumBild } = I();
    /* Mauer: Nord und Süd als Band mit Zinnen, West und Ost senkrecht */
    const mauerQ = (x0, y0, w, oben) => { R(g, x0, y0 - 8, w, 12, "#8a8494"); R(g, x0, y0 - 8, w, 2, "#b0acb8"); R(g, x0, y0 + 3, w, 1, "#5a5664"); for (let k = 0; k < w; k += 6){ R(g, x0 + k, y0 - 12, 4, 4, "#9a96a4"); R(g, x0 + k, y0 - 12, 4, 1, "#c0bcc8"); }
      for (let yy = y0 - 5; yy < y0 + 3; yy += 4) for (let xx = x0 + ((yy >> 2) % 2) * 3; xx < x0 + w; xx += 6) R(g, xx, yy, 1, 3, "#6a6674"); void oben; };
    for (const [y, tor] of [[Y1, 10], [Y2, 10]]){ O.push({ y: y * T + 12, d: () => { mauerQ(X1 * T, y * T + 8, (tor - X1) * T, y === Y1); mauerQ((tor + 1) * T, y * T + 8, (X2 - tor) * T + T, y === Y1); } }); }
    for (const x of [X1, X2]) for (let y = Y1 + 1; y < Y2; y++){ if (x === X2 && y === -8) continue; O.push({ y: y * T + 15, d: () => { const px = x * T + 3; R(g, px, y * T - 4, 10, T + 4, "#8a8494"); R(g, px, y * T - 4, 10, 2, "#b0acb8"); R(g, px, y * T - 4, 2, T + 4, "#a09cac"); R(g, px + 8, y * T - 4, 2, T + 4, "#6a6674"); if (y % 2) R(g, px + 3, y * T + 4, 4, 1, "#6a6674"); } }); }
    /* Ecktürme */
    for (const [x, y] of [[X1, Y1], [X2, Y1], [X1, Y2], [X2, Y2]]) O.push({ y: y * T + 16, d: () => { const cx = x * T + 8, by = y * T + 14; R(g, cx - 9, by - 30, 18, 30, "#8a8494"); R(g, cx - 9, by - 30, 3, 30, "#b0acb8"); R(g, cx + 6, by - 30, 3, 30, "#6a6674"); R(g, cx - 2, by - 22, 3, 6, "#2a2a32");
      for (let k = 0; k < 12; k++){ const ww = Math.round(11 * (1 - k / 12)); R(g, cx - ww, by - 31 - k, ww, 1, "#9a3a2a"); R(g, cx, by - 31 - k, ww, 1, "#6a2a1e"); } R(g, cx, by - 46, 1, 4, K); const f = Math.floor(t / 300) % 2; R(g, cx + 1, by - 46, 5, 3 - f, "#d8b030"); } });
    /* Tore */
    for (const tor of TORE) O.push({ y: tor.y * T + 16, d: () => { const cx = tor.x * T + 8, by = tor.y * T + 14, w = tor.uhr ? 22 : 26, h = tor.uhr ? 54 : 36;
      R(g, cx - w / 2, by - h, w, h, "#9a94a4"); R(g, cx - w / 2, by - h, 3, h, "#c0bcc8"); R(g, cx + w / 2 - 3, by - h, 3, h, "#6a6674");
      for (let yy = by - h + 4; yy < by - 14; yy += 5) for (let xx = cx - w / 2 + ((yy / 5) % 2 ? 2 : 5); xx < cx + w / 2 - 3; xx += 7) R(g, xx, yy, 5, 1, "#8a8494");
      R(g, cx - 6, by - 14, 12, 14, "#2a2028"); kreis(g, cx, by - 14, 6, "#2a2028"); R(g, cx - 5, by - 13, 1, 13, "#4a3a2a"); R(g, cx + 4, by - 13, 1, 13, "#4a3a2a"); for (let k = 0; k < 5; k++) R(g, cx - 4 + k * 2, by - 16, 1, 2, "#5a4a3a");
      if (tor.uhr){ uhr(g, cx, by - 38, 6); for (let k = 0; k < 16; k++){ const ww = Math.round(13 * (1 - k / 16)); R(g, cx - ww, by - h - 1 - k, ww, 1, "#4a7a6a"); R(g, cx, by - h - 1 - k, ww, 1, "#2e5a4a"); } R(g, cx, by - h - 22, 1, 6, "#e8c040"); }
      else { for (let k = 0; k < w; k += 6){ R(g, cx - w / 2 + k, by - h - 4, 4, 4, "#9a94a4"); R(g, cx - w / 2 + k, by - h - 4, 4, 1, "#c0bcc8"); } R(g, cx - 4, by - h + 5, 8, 7, "#3e6ab0"); R(g, cx - 4, by - h + 5, 8, 1, "#e8c040"); R(g, cx - 4, by - h + 11, 8, 1, "#e8c040"); I().kreis(g, cx, by - h + 8, 2, "#f0c040"); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) R(g, cx + dx, by - h + 8 + dy, 1, 1, "#f0c040");   /* Wappen: Sonne (Sonnweid) */ } } });
    /* Häuser */
    for (const H of HAEUSER){ const px = H.x * T, by = (H.yb + 1) * T;
      if (H.kirche){ const c = kircheBild(); O.push({ y: by - 2, d: () => { g.globalAlpha = .25; oval(g, px + 44, by - 1, 40, 3, "#101010"); g.globalAlpha = 1; g.drawImage(c, px - 1, by - c.height); uhr(g, px + 14, by - c.height + 45, 5); } }); continue; }
      const c = hausBild(H); FEN = null; O.push({ y: by - 2, d: () => { g.globalAlpha = .22; R(g, px + 3, by - 2, H.w * T, 3, "#101010"); g.globalAlpha = 1; g.drawImage(c, px - 1, by - c.height);
        /* Pipo 19.12. «beleuchte die Altstadt»: nachts brennt in vielen Fenstern Licht (alle 20 Minuten etwas anders) */
        const dk = window.KlassenHofWelt && KlassenHofWelt.dunkel ? KlassenHofWelt.dunkel() : 0;
        if (dk > .05 && H._fen){ const slot = Math.floor(Date.now() / 1200000), ox = px - 1, oy = by - c.height;
          H._fen.forEach(([x, y], i) => { if (h2(H.x * 7 + i, H.yb * 13 + slot) > .7) return;
            g.globalAlpha = Math.min(1, dk * 1.6); R(g, ox + x, oy + y, 4, 5, "#f8d878"); R(g, ox + x, oy + y, 2, 2, "#fff4c0"); R(g, ox + x + 2, oy + y, 1, 5, "#5a3a22"); R(g, ox + x, oy + y + 2, 4, 1, "#5a3a22");
            g.globalAlpha = Math.min(.3, dk * .45); R(g, ox + x - 2, oy + y - 2, 8, 9, "#f8d878"); g.globalAlpha = 1; }); }
        if (H.wirt){ const a = t / 700; R(g, px + H.w * T - 15, by - c.height + c.height - (H.st * 12 + 2) + 9, 1, 1, K); const cx = px + H.w * T - 14, cy = by - (H.st * 12) + 14; kreis(g, cx, cy, 4, "#d8b030"); linie(g, cx - Math.round(Math.cos(a) * 3), cy - Math.round(Math.sin(a) * 3), cx + Math.round(Math.cos(a) * 3), cy + Math.round(Math.sin(a) * 3), "#8a6a20"); linie(g, cx - Math.round(Math.sin(a) * 3), cy + Math.round(Math.cos(a) * 3), cx + Math.round(Math.sin(a) * 3), cy - Math.round(Math.cos(a) * 3), "#8a6a20"); }
        if (!H.g || H.w > 2){ const kx = px + H.w * T - 8, ky = by - c.height; for (let k = 0; k < 3; k++){ const p = (t / 1800 + k / 3 + H.x * .13) % 1; g.globalAlpha = .45 * (1 - p); oval(g, kx + p * 6 + Math.sin(t / 600 + k) * 1.5, ky - 2 - p * 14, 1 + p * 3, 1 + p * 2, "#e8e4dc"); } g.globalAlpha = 1; } } }); }
    /* Marktplatz: Brunnen mit Wasser, Stände, Linde, Laternen, Bänke */
    O.push({ y: -8 * T + 6, d: () => { const cx = 10 * T + 8, cy = -8 * T + 2;
      g.globalAlpha = .25; oval(g, cx + 2, cy + 3, 15, 4, "#101010"); g.globalAlpha = 1;
      oval(g, cx, cy, 15, 6, "#7a7484"); oval(g, cx, cy - 2, 14, 5, "#a8a4b0"); oval(g, cx, cy - 2, 11, 3, "#3a84c8"); for (let k = 0; k < 6; k++){ const w = (t / 300 + k) % 6; R(g, cx - 9 + ((k * 5 + Math.floor(t / 250)) % 18), cy - 3 + (k % 2), 2, 1, "#a8dcf8"); void w; }
      R(g, cx - 2, cy - 16, 4, 14, "#9a96a4"); R(g, cx - 2, cy - 16, 1, 14, "#c0bcc8"); oval(g, cx, cy - 16, 5, 2, "#a8a4b0"); R(g, cx - 1, cy - 22, 2, 6, "#b0acb8"); kreis(g, cx, cy - 23, 2, "#e8c040");
      for (let k = 0; k < 8; k++){ const p = ((t / 700 + k / 8) % 1), sx = k % 2 ? 1 : -1; R(g, cx + sx * (2 + p * 8), cy - 16 + p * p * 14 - Math.sin(p * Math.PI) * 4, 1, 2, "#c8ecff"); } } });
    for (const [sx, f1, f2, ware] of [[7.4, "#d83a2e", "#f8f0e0", "#e0a030"], [12.6, "#3e7ab0", "#f8f0e0", "#d83a4a"]]) O.push({ y: -9 * T + 12, d: () => { const x = sx * T, y = -9 * T + 10;
      R(g, x - 10, y - 4, 2, 8, "#5e3a22"); R(g, x + 8, y - 4, 2, 8, "#5e3a22"); R(g, x - 11, y - 7, 22, 4, "#8a5a32"); R(g, x - 10, y - 6, 20, 2, "#a8743f"); for (let k = 0; k < 6; k++){ R(g, x - 9 + k * 3, y - 6, 2, 1, ware); R(g, x - 8 + k * 3, y - 7, 1, 1, ware); }
      for (let k = 0; k < 6; k++) R(g, x - 12 + k * 4, y - 17, 4, 6, k % 2 ? f1 : f2); for (let k = 0; k < 6; k++) R(g, x - 12 + k * 4, y - 11, 4, 2, k % 2 ? f2 : f1); R(g, x - 11, y - 17, 1, 13, "#5e3a22"); R(g, x + 10, y - 17, 1, 13, "#5e3a22"); } });
    O.push({ y: -6 * T + 2, d: () => g.drawImage(baumBild("laub", 2), 8 * T - 6, -7 * T - 12) });
    for (const [lx, ly] of LATERNEN_ALT) O.push({ y: ly * T + 10, d: () => { const x = lx * T, y = ly * T + 8; R(g, x, y - 18, 2, 18, "#2a2a32"); R(g, x - 2, y - 22, 6, 5, "#2a2a32"); R(g, x - 1, y - 21, 4, 3, "#f8e8a0"); R(g, x - 1, y - 23, 4, 1, "#2a2a32"); R(g, x - 2, y, 6, 1, "#2a2a32"); } });
    for (const [bx, by] of [[8.2, -7], [11.6, -7]]) O.push({ y: by * T + 14, d: () => { const x = bx * T, y = by * T + 10; R(g, x, y, 12, 2, "#8a5a32"); R(g, x, y - 4, 12, 2, "#a8743f"); R(g, x + 1, y + 2, 1, 3, "#5e3a22"); R(g, x + 10, y + 2, 1, 3, "#5e3a22"); } });
    /* Gärten: Apfelbäumchen und Gartenzaun */
    for (const x of [4, 13, 17]) O.push({ y: -2 * T + 14, d: () => g.drawImage(baumBild("laub", (x * 3) % 5), x * T - 4, -2 * T - 16) });
    O.push({ y: -2 * T + 15, d: () => { for (let x = 2 * T; x < 19 * T; x += 4){ if (x >= 10 * T && x < 11 * T) continue; R(g, x, -2 * T + 9, 1, 6, "#f0ece0"); } R(g, 2 * T, -2 * T + 11, 17 * T, 1, "#e0dcd0"); } });
    /* Tauben auf dem Platz */
    tauben = tauben || Array.from({ length: 5 }, (_, k) => ({ x: 8 * T + k * 9, y: -9 * T + 4 + (k % 2) * 8, f: 0, fl: 0 }));
    for (const v of tauben){ if (v.fl > 0){ v.fl -= 16; v.y -= .4; v.x += .6; if (v.fl <= 0){ v.x = 8 * T + Math.random() * 5 * T; v.y = -9 * T + Math.random() * 18; } }
      else if (Math.random() < .004) v.fl = 1500; else if (Math.random() < .02) v.x += Math.random() < .5 ? -1 : 1;
      O.push({ y: v.y + 1, d: () => { const p = Math.floor(t / 200 + v.x) % 8 === 0 ? 1 : 0; if (v.fl > 0){ const k = Math.floor(t / 90) % 2; R(g, v.x, v.y, 3, 2, "#8a8a98"); R(g, v.x - 2, v.y - k, 2, 1, "#a8a8b8"); R(g, v.x + 3, v.y - k, 2, 1, "#a8a8b8"); return; }
        R(g, v.x, v.y - 2, 4, 2, "#8a8a98"); R(g, v.x + 3, v.y - 3 + p, 2, 2, "#6a6a7a"); R(g, v.x + 5, v.y - 2 + p, 1, 1, "#e0a040"); R(g, v.x + 1, v.y - 2, 2, 1, "#a8a8b8"); R(g, v.x + 1, v.y, 1, 1, "#e06a6a"); R(g, v.x + 3, v.y, 1, 1, "#e06a6a"); } }); }
    /* Dorfkern: Brunnen, Laternen und Blumen am Dorfplatz vor dem Rathaus */
    O.push({ y: 13 * T + 6, d: () => { const cx = 16 * T, cy = 13 * T + 2; g.globalAlpha = .25; oval(g, cx + 2, cy + 3, 11, 3, "#101010"); g.globalAlpha = 1; oval(g, cx, cy, 11, 4, "#7a7484"); oval(g, cx, cy - 1, 10, 3, "#a8a4b0"); oval(g, cx, cy - 1, 8, 2, "#3a84c8");
      R(g, cx - 1, cy - 11, 3, 10, "#9a96a4"); oval(g, cx, cy - 11, 4, 1, "#b0acb8"); for (let k = 0; k < 6; k++){ const p = ((t / 650 + k / 6) % 1), sx = k % 2 ? 1 : -1; R(g, cx + sx * (1 + p * 6), cy - 11 + p * p * 10 - Math.sin(p * Math.PI) * 3, 1, 2, "#c8ecff"); } } });
    for (const [lx, ly] of LATERNEN_PLATZ) O.push({ y: ly * T + 10, d: () => { const x = lx * T, y = ly * T + 8; R(g, x, y - 18, 2, 18, "#2a2a32"); R(g, x - 2, y - 22, 6, 5, "#2a2a32"); R(g, x - 1, y - 21, 4, 3, "#f8e8a0"); R(g, x - 1, y - 23, 4, 1, "#2a2a32"); } });
    for (const [fx, fy] of [[12.5, 13.6], [19.2, 13.6]]) O.push({ y: fy * T + 6, d: () => { const x = fx * T, y = fy * T; R(g, x, y, 12, 5, "#8a5a32"); R(g, x, y, 12, 1, "#a8743f"); for (let k = 0; k < 5; k++){ R(g, x + 1 + k * 2, y - 2, 2, 2, ["#d83a4a", "#f0c040", "#e86a8a", "#f8f8f8", "#c870e8"][k]); R(g, x + 1 + k * 2, y, 1, 1, "#4e9a3a"); } } });
  }

  /* ---------- Hineingehen (Pipo 18.12.: «beim Dorfplatz kann ich noch nicht in die Häuser hinein») ----------
     Jedes Altstadthaus hat einen eigenen Raum, eine Person und kleine Arbeiten (mit Pause, ohne Warteschlange). */
  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 8, n: 1, cd: 6, ...o });
  const RAUM = {
    "Altes Schulhaus": { raum: "schule", wer: "Lehrer Herr Albrecht", a: [A("Alte Schiefertafel putzen", { taler: 5 }), A("Im alten Lesebuch lesen", { xp: 14, cd: 8 })] },
    "Haus zum Bücherwurm": { raum: "bibliothek", wer: "Bibliothekarin Frau Graf", a: [A("Bücher einräumen", { taler: 6 }), A("Im Dorfbuch blättern", { xp: 14, cd: 8 })] },
    "Zunfthaus der Zimmerleute": { raum: "werkstatt", wer: "Zimmermann Gody", a: [A("Balken zuschneiden", { aus: { bretter: 1 }, cd: 8 }), A("Werkzeug ordnen", { taler: 5 })] },
    "Haus zum Igel": { raum: "wohn", wer: "Grossmutter Elsi", a: [A("Den Igeln Futter bringen", { taler: 4, xp: 10 }), A("Im Garten helfen", { aus: { ruebli: 2 } })] },
    "Haus zur Sonne": { raum: "wohn", wer: "Malerin Sonja", a: [A("Fensterläden streichen", { taler: 6 }), A("Blumen giessen", { aus: { sonnenblume: 1 } })] },
    "Apotheke zum Mörser": { raum: "apotheke", wer: "Apothekerin Frau Kunz", a: [A("Kräuter mörsern", { aus: { kraeuter: 1 }, cd: 8 }), A("Fläschchen beschriften", { taler: 6 })] },
    "Haus zum Raben": { raum: "wohn", wer: "Uhrmacher Emil", a: [A("Dem Raben Körner geben", { taler: 4, xp: 10 }), A("Eine alte Uhr aufziehen", { taler: 6 })] },
    "Schuhmacherei": { raum: "werkstatt", wer: "Schuhmacher Fredi", a: [A("Schuhe flicken", { taler: 7, n: 2, cd: 8 }), A("Schuhbändel einfädeln", { taler: 4 })] },
    "Haus zum Goldfisch": { raum: "wohn", wer: "Fischer-Opa Karl", a: [A("Goldfische füttern", { taler: 4, xp: 10 }), A("Steintrog putzen", { taler: 6 })] },
    "Weberhaus": { raum: "spinnerei", wer: "Weberin Vroni", a: [A("Wolle spinnen", { aus: { wolle: 1 }, cd: 8 }), A("Am Webstuhl helfen", { taler: 7, n: 2, cd: 8 })] },
    "Bäckerei Ofenhaus": { raum: "backstube", wer: "Bäcker Bruno", a: [A("Brot formen", { aus: { brot: 1 }, cd: 10 }), A("Ofen einheizen", { taler: 5 })] },
    "Haus zur Linde": { raum: "wohn", wer: "Familie Lindauer", a: [A("Laub unter der Linde rechen", { taler: 5 }), A("Lindenblüten sammeln", { aus: { kraeuter: 1 } })] },
    "Gasthaus Zum Goldenen Rad": { raum: "gaststube", wer: "Wirtin Margrit", a: [A("Tische decken", { taler: 6 }), A("Den Gästen Suppe bringen", { taler: 9, n: 2, cd: 8 })] },
    "Haus zum Kleeblatt": { raum: "wohn", wer: "Schnitzer Hanspeter", a: [A("Kleeblatt nachschnitzen", { taler: 6 }), A("Holz zum Ofen tragen", { aus: { holz: 2 } })] },
    "Kornhaus": { raum: "lager", wer: "Kornmeister Jakob", a: [A("Kornsäcke stapeln", { aus: { weizen: 2 }, cd: 8 }), A("Am Seilzug ziehen", { taler: 6 })] }
  };
  function reinAlt(H, z){
    const i = HAEUSER.indexOf(H), id = "altstadt" + i;
    const def = { id, name: H.n, macht: H.txt, w: H.w, h: 3 };
    KlassenHofInnen.rein({ id, alt: { def, b: { id, stufe: 1, fertig: true }, z: { ...z, hallo: H.txt } } });
  }

  /* ---------- Antippen ---------- */
  function hausBei(x, y){ return HAEUSER.find(H => x >= H.x && x < H.x + H.w && y <= H.yb && y >= H.yb - (H.kirche ? 5 : 3)); }
  function klick(x, y){
    const { menu, E } = I(), H = hausBei(x, y), tor = TORE.find(o => Math.abs(o.x - x) <= (o.uhr ? 0 : 0) && Math.abs(o.y - y) <= 1 && o.x === x);
    if (H){ const z = window.KlassenHofInnen && RAUM[H.n];
      menu(H.n, `<p>${E(H.txt)}</p><p class="kh-klein">Altstadt Sonnweid</p>`, z ? [{ t: "Hineingehen", sub: `${z.wer} wartet drinnen`, cls: "kh-rein", go: () => reinAlt(H, z) }] : []); return; }
    if (tor){ const d = new Date(); menu(tor.n, `<p>${E(tor.txt)}</p>${tor.uhr ? `<p>Im Dorf ist es jetzt <b>${window.KlassenHofWelt && KlassenHofWelt.uhrText ? KlassenHofWelt.uhrText() : d.getHours() + "." + String(d.getMinutes()).padStart(2, "0") + " Uhr"}</b>. Ein Dorftag dauert eine Stunde.</p>` : ""}`, []); return; }
    if (PLATZ(x, y)) { menu("Marktplatz", `<p>Mitten in der Altstadt plätschert der Brunnen. Am Markttag verkaufen die Bauern hier Gemüse, Käse und Blumen. Die Tauben fliegen auf, wenn jemand rennt.</p>`, []); return; }
    menu("Altstadt Sonnweid", `<p>Hier hat das Dorf vor langer Zeit angefangen. Eine Mauer mit drei Toren schützt die engen Gassen, die Fachwerkhäuser und den Marktplatz.</p><p>Tippe auf ein Haus, dann erfährst du seine Geschichte und kannst hineingehen.</p>`, []);
  }
  const hier = (x, y) => x >= X1 && x <= X2 && y >= Y1 && y <= Y2;

  /* Lichtpunkte für die Nacht: Laternen (gross) und beleuchtete Fenster (klein) */
  function lichter(){
    const out = [], slot = Math.floor(Date.now() / 1200000);
    for (const [lx, ly] of [...LATERNEN_ALT, ...LATERNEN_PLATZ]) out.push([lx * T + 1, ly * T - 12, 38]);
    for (const H of HAEUSER){ if (!H._fen || H.kirche) continue; const c = hausBild(H); FEN = null; const ox = H.x * T - 1, oy = (H.yb + 1) * T - c.height;
      H._fen.forEach(([x, y], i) => { if (h2(H.x * 7 + i, H.yb * 13 + slot) <= .7) out.push([ox + x + 2, oy + y + 2, 11]); }); }
    return out;
  }
  window.KlassenHofAltstadt = { boden, objekte, klick, hier, HAEUSER, lichter };
})();
