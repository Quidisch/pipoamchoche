/* Klassenhof Sonnweid: Reise-Szenen, sorgfältig gezeichnet (Pipo 18.12.2026: «Gib dir hier überall viel mehr Mühe»).
   Jede Szene hat einen ruhenden Hintergrund (Pixel für Pixel: Himmel mit Verlauf, Berge mit Licht und Schatten,
   Dunst in der Ferne, Wasser mit Spiegelung, Boden mit Struktur) und einen bewegten Vordergrund (Wellen, Wolken, Tiere, Rauch, Lichter).
   Eigene Zeichnungen, keine Emojis. Wird von hof-reisen.js benutzt (window.ReiseBild). */
"use strict";
(function(){
  const W = 256, H = 144;
  const I = () => window.KlassenHof._innen();
  /* ---------- Rauschen und Farben ---------- */
  const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function rn(x, y, s){ const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hsh(xi, yi, s), b = hsh(xi + 1, yi, s), c = hsh(xi, yi + 1, s), d = hsh(xi + 1, yi + 1, s); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
  const fbm = (x, y, s, o = 4) => { let v = 0, a = .5, f = 1, n = 0; for (let k = 0; k < o; k++){ v += rn(x * f, y * f, s + k * 17) * a; n += a; a *= .5; f *= 2.03; } return v / n; };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + .5) / 16));
  const dit = (x, y) => BAYER[y & 3][x & 3];

  /* ---------- Leinwand mit Pixelzugriff ---------- */
  function Bild(){ const [c, g] = I().leinwand(W, H), img = g.createImageData(W, H); return { c, g, img, D: img.data, top: new Int16Array(W).fill(H) }; }
  function setz(B, x, y, col){ if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; B.D[i] = col[0]; B.D[i + 1] = col[1]; B.D[i + 2] = col[2]; B.D[i + 3] = 255; }
  function hol(B, x, y){ x = Math.max(0, Math.min(W - 1, x)); y = Math.max(0, Math.min(H - 1, y)); const i = (y * W + x) * 4; return [B.D[i], B.D[i + 1], B.D[i + 2]]; }
  /* zwei Palettenfarben gerastert mischen: so bleibt es Pixelart */
  const stufe = (pal, v, x, y) => { const q = Math.max(0, Math.min(.9999, v)) * (pal.length - 1), i = Math.floor(q), f = q - i; return pal[Math.min(pal.length - 1, i + (f > dit(x, y) ? 1 : 0))]; };

  function himmel(B, stops){ const S = stops.map(([y, f]) => [y, hex(f)]);
    for (let y = 0; y < H; y++){ let a = S[0], b = S[S.length - 1]; for (let k = 0; k < S.length - 1; k++) if (y >= S[k][0] && y <= S[k + 1][0]){ a = S[k]; b = S[k + 1]; break; }
      const f = b[0] === a[0] ? 0 : Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
      for (let x = 0; x < W; x++) setz(B, x, y, f * 4 % 1 > dit(x, y) ? mix(a[1], b[1], Math.ceil(f * 4) / 4) : mix(a[1], b[1], Math.floor(f * 4) / 4)); } }
  function sonne(B, cx, cy, r, f, glanz){ const F = hex(f), G = hex(glanz || f);
    for (let y = cy - r * 3; y <= cy + r * 3; y++) for (let x = cx - r * 3; x <= cx + r * 3; x++){ const d = Math.hypot(x - cx, y - cy);
      if (d <= r) setz(B, x, y, d > r - 1.5 ? mix(F, [255, 255, 255], .2) : mix(F, [255, 255, 255], .45 * (1 - d / r)));
      else if (d < r * 3 && (1 - (d - r) / (r * 2)) * .55 > dit(x, y) + .25) setz(B, x, y, mix(hol(B, x, y), G, .35)); } }
  function sterne(B, n, s){ for (let k = 0; k < n; k++){ const x = Math.floor(hsh(k, 1, s) * W), y = Math.floor(hsh(k, 2, s) * H * .6), b = hsh(k, 3, s); setz(B, x, y, b > .8 ? [255, 248, 220] : [150, 160, 200]); if (b > .95){ setz(B, x + 1, y, [120, 130, 170]); setz(B, x - 1, y, [120, 130, 170]); } } }
  /* Bergkette: Höhe aus fbm, Licht von links, Schnee oben, Dunst in der Ferne */
  function berge(B, o){
    const pal = o.pal.map(hex), dunst = o.dunst ? hex(o.dunst) : null, dk = o.dk || 0, schnee = o.schnee != null ? o.schnee : -1;
    const hoehe = x => o.basis - o.amp * Math.pow(Math.max(0, Math.min(1, (fbm(x * o.fr + o.s, o.s * .37, o.s, 5) - .28) / .44)), o.spitz || 1.4) * (o.form ? o.form(x) : 1);
    for (let x = 0; x < W; x++){
      const h0 = Math.round(hoehe(x)), dl = hoehe(x - 1), dr = hoehe(x + 1), hang = dl - dr;   /* >0: rechte Seite tiefer, Hang nach rechts → Schatten */
      for (let y = Math.max(0, h0); y < Math.min(H, o.bis || H); y++){
        const tief = (y - (o.basis - o.amp)) / Math.max(8, o.amp) * .7 + (y - h0) / 60, rillen = fbm(x * .07 + y * .05 * Math.sign(hang || 1) + o.s, y * .11, o.s + 3, 4);
        let v = .66 - Math.max(-1, Math.min(1, hang)) * .42 - tief * .3 + (rillen - .5) * .55; if (o.flach) v = .55 + (rillen - .5) * .35 - tief * .2;
        let col = stufe(pal, v, x, y);
        if (schnee >= 0 && y < schnee + (fbm(x * .1, y * .1, o.s + 9, 3) - .5) * 14 && y - h0 < (o.schneeTief || 40)) col = v > .45 ? [244, 248, 252] : [190, 204, 224];
        if (dunst) col = mix(col, dunst, dk);
        setz(B, x, y, col); }
      B.top[x] = h0;
    }
    return hoehe;
  }
  function wasser(B, y0, y1, oben, unten, spiegel = .5, s = 3){ const A = hex(oben), U = hex(unten);
    for (let y = y0; y < y1; y++){ const f = (y - y0) / Math.max(1, y1 - y0);
      for (let x = 0; x < W; x++){ let col = mix(A, U, f); const wob = Math.round((rn(x * .05, y * .6, s) - .5) * 3), sy = y0 - (y - y0) - 1;
        if (spiegel && sy >= 0) col = mix(col, hol(B, x + wob, sy), spiegel * (1 - f));
        const st = rn(x * .08, y * 1.3, s + 1); if (st > .78) col = mix(col, [255, 255, 255], .25); else if (st < .2) col = mix(col, [0, 0, 20], .12);
        setz(B, x, y, col); } } }
  function boden(B, y0, pal, s, hoch = 0){ const P = pal.map(hex);
    for (let x = 0; x < W; x++){ const yy = y0 + Math.round((fbm(x * .03, 0, s, 3) - .5) * hoch); for (let y = Math.max(0, yy); y < H; y++){ const v = fbm(x * .09, y * .18, s, 3) * .8 + .1 + (y - yy < 2 ? .25 : 0) - (y - yy) / 200; setz(B, x, y, stufe(P, v, x, y)); } } }
  function waldrand(B, f, s, dichte = .5){ const F = hex(f), G = mix(F, [0, 0, 0], .25), L = mix(F, [255, 255, 255], .15);
    for (let x = 2; x < W - 2; x += 3) if (hsh(x, 5, s) < dichte){ const by = B.top[x] + 1, hh = 6 + Math.floor(hsh(x, 6, s) * 7); for (let k = 0; k < hh; k++){ const w = Math.floor(k / 2.5); for (let dx = -w; dx <= w; dx++) setz(B, x + dx, by - hh + k, dx < 0 ? L : dx > 0 ? G : F); } setz(B, x, by, [70, 40, 20]); } }
  function streu(B, n, s, y0, y1, farben){ const F = farben.map(hex); for (let k = 0; k < n; k++){ const x = Math.floor(hsh(k, 7, s) * W), y = y0 + Math.floor(hsh(k, 8, s) * (y1 - y0)); setz(B, x, y, F[k % F.length]); } }
  function fertig(B){ B.g.putImageData(B.img, 0, 0); return B; }

  /* ---------- Zeichnen mit Rechtecken auf eine Leinwand ---------- */
  let G = null; const r = (x, y, w, h, f) => { G.fillStyle = f; G.fillRect(Math.round(x), Math.round(y), w, h); };
  const ov = (x, y, a, b, f) => I().oval(G, x, y, a, b, f), kr = (x, y, a, f) => I().kreis(G, x, y, a, f), li = (a, b, c, d, f) => I().linie(G, a, b, c, d, f);
  const schatten = (x, y, w) => { G.save(); G.globalAlpha = .22; ov(x, y, w, 2, "#102010"); G.restore(); };
  function haus(x, y, w, h, o = {}){
    const wand = o.wand || "#f0e4c8", dach = o.dach || "#a83a2e", rh = o.rh || Math.round(w * .55);
    schatten(x + w / 2 + 3, y, w * .6);
    r(x, y - h, w, h, wand); r(x, y - h, 1, h, "#ffffff40"); r(x + w - 1, y - h, 1, h, "#00000030"); r(x, y - 1, w, 1, "#00000030");
    if (o.fach){ const b = "#5e3a22"; r(x, y - h, w, 1, b); r(x, y - Math.round(h / 2), w, 1, b); r(x, y - 1, w, 1, b); for (let k = 0; k <= w; k += 4) r(x + Math.min(k, w - 1), y - h, 1, h, b); for (let k = 0; k + 4 <= w; k += 8) li(x + k, y - 1, x + k + 4, y - Math.round(h / 2), b); }
    const fw = o.fenster === 3 ? 3 : 2; for (let fy = y - h + 3; fy < y - 5; fy += 5) for (let fx = x + 2; fx + fw <= x + w - 2; fx += fw + 3){ r(fx - 1, fy - 1, fw + 2, fw + 2, "#f8f4ec"); r(fx, fy, fw, fw, o.licht ? "#f8d870" : "#3a5070"); r(fx, fy, 1, 1, o.licht ? "#fff8c0" : "#8ab0d8"); if (o.laden) { r(fx - 2, fy - 1, 1, fw + 2, o.laden); r(fx + fw + 1, fy - 1, 1, fw + 2, o.laden); } }
    const tx = x + Math.floor(w / 2) - 1; r(tx - 1, y - 6, 4, 6, "#4a2e1a"); r(tx, y - 5, 2, 5, "#6a4228"); r(tx + 1, y - 3, 1, 1, "#f0c040");
    if (o.flach){ r(x - 1, y - h - 2, w + 2, 2, dach); return; }
    for (let k = 0; k <= rh; k++){ const ww = Math.round((w + 2) * (1 - k / (rh + 1)) / 2), cx = x + w / 2; for (let dx = -ww; dx < ww; dx++){ const lit = dx < 0; G.fillStyle = (k % 3 === 0) ? "#00000028" : "transparent"; r(cx + dx, y - h - k, 1, 1, lit ? dach : shade(dach)); if (k % 3 === 0){ G.fillStyle = "#00000025"; G.fillRect(Math.round(cx + dx), y - h - k, 1, 1); } } }
    r(x - 1, y - h, w + 2, 1, shade(dach, .45));
    if (o.kamin){ const kx = x + Math.round(w * .7); r(kx, y - h - rh + 2, 3, 5, "#8a4a3a"); r(kx - 1, y - h - rh + 1, 5, 1, "#5a2a1a"); if (o.rauch) o.rauch.push([kx + 1, y - h - rh]); }
  }
  function shade(f, k = .3){ const c = hex(f); return css(mix(c, [0, 0, 0], k)); }
  function kirche(x, y, o = {}){ const wand = o.wand || "#f0e8d8", dach = o.dach || "#4a7a5a";
    haus(x, y, 22, 16, { wand, dach: o.schiff || "#8a3a2e", rh: 10 });
    const tx = x + (o.links ? -6 : 24); r(tx, y - 34, 8, 34, wand); r(tx, y - 34, 1, 34, "#ffffff40"); r(tx + 7, y - 34, 1, 34, "#00000030"); r(tx + 2, y - 30, 4, 5, "#3a3a44"); kr(tx + 4, y - 20, 2, "#f0c040"); r(tx + 3, y - 21, 2, 1, "#3a3a44");
    if (o.kuppel){ ov(tx + 4, y - 36, 5, 4, dach); r(tx + 1, y - 36, 6, 2, dach); r(tx + 3, y - 44, 2, 6, dach); r(tx + 3, y - 46, 2, 2, "#f0c040"); }
    else for (let k = 0; k < 14; k++) r(tx + Math.round(k / 3.5), y - 35 - k, 8 - Math.round(k / 1.75), 1, k % 2 ? dach : shade(dach, .15)); }
  function tanne(x, y, s = 1, f = "#2e6a3a"){ const F = hex(f), L = css(mix(F, [255, 255, 255], .18)), D = css(mix(F, [0, 0, 0], .3)); schatten(x + 2, y, 4 * s); r(x, y - 3, 1, 3, "#5e3a22");
    const h = Math.round(16 * s); for (let k = 0; k < h; k++){ const w = Math.round((k % Math.round(5 * s)) * .6 + k / 3); r(x - w, y - 3 - h + k, w, 1, L); r(x, y - 3 - h + k, w + 1, 1, D); } }
  function laubbaum(x, y, s = 1, f = "#4e9a3a"){ schatten(x + 2, y, 6 * s); r(x - 1, y - 8 * s, 3, 8 * s, "#6a4228"); r(x - 1, y - 8 * s, 1, 8 * s, "#8a5a32"); const F = hex(f);
    for (const [dx, dy, rr] of [[-4, -12, 5], [4, -12, 5], [0, -17, 6], [0, -10, 5]]) ov(x + dx * s, y + dy * s, rr * s, (rr - 1) * s, css(mix(F, [0, 0, 0], .2))); for (const [dx, dy, rr] of [[-5, -14, 3], [2, -18, 3]]) ov(x + dx * s, y + dy * s, rr * s, (rr - 1) * s, css(mix(F, [255, 255, 255], .2))); }
  function palme(x, y, s = 1, neig = 3){ schatten(x + 4, y, 6 * s); const h = Math.round(24 * s);
    for (let k = 0; k < h; k++){ const xx = x + Math.round(Math.sin(k / h * 1.4) * neig * s); r(xx, y - k, 3, 1, k % 4 ? "#a8743f" : "#7a5230"); r(xx, y - k, 1, 1, "#c8955a"); }
    const tx = x + Math.round(Math.sin(1.4) * neig * s) + 1, ty = y - h; for (const [dx, dy] of [[-12, 4], [12, 4], [-9, -3], [9, -3], [0, -6], [-14, 9], [14, 9]]){ li(tx, ty, tx + dx * s, ty + dy * s, "#2e7a2a"); li(tx, ty + 1, tx + dx * s, ty + dy * s + 2, "#4e9a3a"); li(tx, ty - 1, tx + dx * s * .6, ty + dy * s * .6 - 1, "#6ab84a"); }
    kr(tx - 1, ty + 2, 2, "#5a3a1e"); kr(tx + 2, ty + 3, 2, "#6a4228"); }
  function fels(x, y, w, h, art, s){ G.drawImage(I().felsBild(s || (x * 7 + y), w, h, art), x, y - h); }
  function wolke(g, x, y, s, f = [248, 248, 252], t = 0){ const sv = G; G = g; const F = css(f), Sch = css(mix(f, [120, 130, 160], .35)), L = "#ffffff";
    for (const [dx, dy, a, b] of [[-10, 2, 8, 3], [8, 2, 9, 3], [0, 0, 11, 4], [-4, -3, 6, 4], [5, -4, 7, 4]]) ov(x + dx * s, y + dy * s + 1, a * s, b * s, Sch);
    for (const [dx, dy, a, b] of [[-10, 1, 8, 3], [8, 1, 9, 3], [0, -1, 11, 4], [-4, -4, 6, 4], [5, -5, 7, 4]]) ov(x + dx * s, y + dy * s, a * s, b * s, F);
    ov(x - 3 * s, y - 6 * s, 4 * s, 2 * s, L); G = sv; void t; }
  function vogel(g, x, y, t, f = "#2a2a32"){ const k = Math.floor(t / 160) % 2, sv = G; G = g; r(x, y, 2, 1, f); r(x - 2, y - k, 2, 1, f); r(x + 2, y - k, 2, 1, f); r(x - 3, y - 1 + k * 2 - k, 1, 1, f); r(x + 4, y - 1 + k * 2 - k, 1, 1, f); G = sv; }
  function fisch(g, x, y, f, dir, s = 1){ const sv = G; G = g; const F = hex(f), D = css(mix(F, [0, 0, 0], .3)), L = css(mix(F, [255, 255, 255], .35));
    ov(x, y, 5 * s, 2 * s, css(F)); r(x - 4 * s, y - 2 * s, 8 * s, 1, L); r(x - 3 * s, y + 2 * s - 1, 6 * s, 1, D); const sx = x - dir * 6 * s; r(sx - (dir > 0 ? 2 : 0), y - 2 * s, 2, 4 * s + 1, D); r(x + dir * 3 * s, y - 1, 1, 1, "#101018"); G = sv; }

  /* ---------- Szenen: hinten(B, rauch) ruhend, vorne(g, t) bewegt ---------- */
  const SZ = {};
  const P = (id, hinten, vorne) => SZ[id] = { hinten, vorne };
  /* gemeinsame Bausteine */
  const meer = (B, y0, oben, unten, s) => wasser(B, y0, H, oben, unten, .55, s);
  function wellenVorne(g, t, y0, f = "#ffffff", n = 26){ const sv = G; G = g; for (let k = 0; k < n; k++){ const y = y0 + 2 + Math.floor(hsh(k, 1, 4) * (H - y0 - 4)), sp = .015 + (y - y0) / 2000, x = ((hsh(k, 2, 4) * W + t * sp) % (W + 16)) - 8, w = 3 + Math.floor((y - y0) / 12); G.globalAlpha = .35 + (y - y0) / 200; r(x, y, w, 1, f); } G.globalAlpha = 1; G = sv; }
  function wolkenVorne(g, t, liste){ for (const [x0, y, s, v] of liste) wolke(g, ((x0 + t * v) % (W + 80)) - 40, y, s); }
  function moewen(g, t, n = 3){ for (let k = 0; k < n; k++){ const x = ((t / (28 + k * 9) + k * 97) % (W + 30)) - 15, y = 22 + k * 11 + Math.sin(t / 400 + k) * 4; vogel(g, x, y, t + k * 80, "#f8f8f8"); } }
  function rauchVorne(g, t, rauch){ const sv = G; G = g; for (const [x, y] of rauch || []) for (let k = 0; k < 4; k++){ const p = ((t / 1400 + k / 4) % 1); G.globalAlpha = .5 * (1 - p); ov(x + p * 8 + Math.sin(t / 500 + k) * 1.5, y - p * 16, 1 + p * 3, 1 + p * 2, "#e8e4dc"); } G.globalAlpha = 1; G = sv; }
  const tal = x => .45 + .55 * Math.abs(Math.sin(x / 60));

  /* Inseln */
  P("moewe", (B, R) => { himmel(B, [[0, "#5aa0e0"], [70, "#b8dcf4"]]); berge(B, { basis: 74, amp: 6, fr: .02, s: 2, pal: ["#7a9ab8", "#9ab8d0"], flach: 1 }); meer(B, 74, "#3e7ac0", "#1e4a88", 2); fertig(B); G = B.g;
      for (let x = 30; x < 236; x++){ const h = Math.max(0, 22 - Math.pow(Math.abs(x - 140) / 104, 2) * 22) + (fbm(x * .05, 0, 5, 3) - .5) * 6; for (let y = 0; y < h; y++) r(x, 102 - y, 1, 1, y < 2 ? "#b89a68" : y > h - 3 ? "#f0dca8" : (hsh(x, y, 1) < .12 ? "#c8a878" : "#e0c890")); }
      r(30, 102, 206, 2, "#f8f8f0"); for (let x = 34; x < 232; x += 3) r(x, 104, 2, 1, "#ffffff80");
      fels(150, 98, 26, 18, "grau", 5); fels(176, 100, 14, 10, "grau", 8); fels(110, 101, 12, 8, "grau", 9); for (const [x, y] of [[156, 82], [166, 84]]){ r(x, y, 3, 2, "#f8f8f8"); r(x + 2, y - 1, 2, 1, "#f0c040"); }
      for (let k = 0; k < 9; k++) r(60 + k * 18, 96 - (k % 3), 1, 3 + k % 2, "#5a8a3a"); },
    (g, t, F) => { wellenVorne(g, t, 76); wolkenVorne(g, t, [[30, 16, 1, .004], [170, 28, 1.3, .003]]); moewen(g, t, 4); const sv = G; G = g;
      const sx = 200 + Math.round(Math.sin(t / 3000) * 6); ov(sx, 108, 8, 3, "#7a7470"); ov(sx - 1, 106, 6, 3, "#9a948c"); ov(sx + 6, 104, 3, 3, "#9a948c"); r(sx + 7, 103, 1, 1, "#101010"); r(sx + 8, 105, 2, 1, "#5a5450"); G = sv; void F; });
  P("palmen", (B, R) => { himmel(B, [[0, "#2a8ae0"], [74, "#a8e0f8"]]); sonne(B, 214, 22, 8, "#fff8d0", "#fff0a0"); meer(B, 74, "#30c0d0", "#1878a8", 3);
      for (let y = 74; y < H; y++) for (let x = 0; x < W; x++) if (fbm(x * .03, y * .08, 7, 3) > .6 && y > 96) setz(B, x, y, mix(hol(B, x, y), [60, 220, 220], .35)); fertig(B); G = B.g;
      for (let x = 28; x < 238; x++){ const h = Math.max(0, 26 - Math.pow(Math.abs(x - 134) / 106, 2) * 26) + (fbm(x * .04, 0, 9, 3) - .5) * 4; for (let y = 0; y < h; y++) r(x, 104 - y, 1, 1, y > h - 3 ? "#fff4d0" : hsh(x, y, 3) < .1 ? "#e8d098" : "#f8e8b8"); }
      r(28, 104, 210, 2, "#ffffff"); palme(96, 98, 1.1, 4); palme(150, 94, 1.3, -3); palme(122, 96, .8, 2); palme(190, 100, .9, 5);
      for (const [x, y] of [[60, 100], [210, 102], [168, 99]]){ r(x, y, 3, 2, "#e86a8a"); r(x + 1, y - 1, 1, 1, "#f8a0b8"); } },
    (g, t) => { wellenVorne(g, t, 76, "#e0ffff"); wolkenVorne(g, t, [[60, 18, .9, .003], [200, 30, .7, .004]]); const sv = G; G = g;
      const kx = 60 + Math.round((t / 50) % 140), kf = Math.floor(t / 200) % 2; r(kx, 100, 4, 2, "#d84a2a"); r(kx - 1, 99 - kf, 1, 2, "#d84a2a"); r(kx + 4, 99 - kf, 1, 2, "#d84a2a"); r(kx + 1, 99, 1, 1, "#101010"); G = sv; moewen(g, t, 2); });
  P("vulkan", (B, R) => { himmel(B, [[0, "#6a7088"], [40, "#b0a090"], [80, "#e8b880"]]); meer(B, 86, "#2e5a88", "#142a50", 4); fertig(B); G = B.g;
      for (let x = 50; x < 250; x++){ const d = Math.abs(x - 150), h = Math.max(0, 62 - d * .62 - (d < 10 ? (10 - d) * .5 : 0)) + (fbm(x * .1, 0, 4, 3) - .5) * 4; for (let y = 0; y < h; y++){ const lit = x < 150; const n = hsh(x, y, 2); r(x, 90 - y, 1, 1, lit ? (n < .2 ? "#5a5258" : "#4a4248") : (n < .2 ? "#3a3238" : "#2e282e")); } }
      for (let k = 0; k < 9; k++){ let x = 146 + (k % 3), y = 32; for (let s = 0; s < 22 + k * 3; s++){ x += Math.round((hsh(k, s, 9) - .5) * 2.2); y += 1; r(x, y, 2, 1, s < 6 ? "#f8d040" : s < 16 ? "#f07020" : "#a83a1e"); } }
      for (let x = 54; x < 246; x++) r(x, 88, 1, 1, "#ffffff30"); fels(70, 104, 14, 9, "dunkel", 3); fels(210, 106, 16, 10, "dunkel", 5); fels(120, 106, 8, 6, "dunkel", 6); },
    (g, t) => { wellenVorne(g, t, 88, "#a8c0e0", 18); const sv = G; G = g;
      for (let k = 0; k < 8; k++){ const p = ((t / 2600 + k / 8) % 1); G.globalAlpha = .75 * (1 - p); ov(150 + Math.sin(k) * 4 + p * 36, 26 - p * 26, 5 + p * 16, 3 + p * 8, p < .2 ? "#8a7a7a" : "#6a6468"); } G.globalAlpha = 1;
      const fl = Math.floor(t / 120) % 3; r(144 - fl, 28, 12 + fl * 2, 4, "#f07020"); r(147, 25 - fl, 6, 4, "#f8d040"); for (let k = 0; k < 5; k++){ const p = ((t / 900 + k / 5) % 1); r(150 + (k - 2) * 6 * p, 26 - Math.sin(p * Math.PI) * 18, 2, 2, "#f8a020"); } G = sv; });
  P("schildkroete", (B, R) => { himmel(B, [[0, "#4a9ae0"], [76, "#c0e4f8"]]); berge(B, { basis: 78, amp: 10, fr: .015, s: 11, pal: ["#6a8a9a", "#8aa8b8"], flach: 1 }); meer(B, 78, "#2a90c0", "#145a90", 5); fertig(B); G = B.g;
      for (let x = 20; x < 244; x++){ const h = Math.max(0, 24 - Math.pow(Math.abs(x - 132) / 112, 2) * 24) + (fbm(x * .05, 0, 12, 3) - .5) * 5; for (let y = 0; y < h; y++) r(x, 106 - y, 1, 1, y > h - 3 ? "#7aa84a" : hsh(x, y, 4) < .15 ? "#b8a070" : "#d0bc88"); }
      for (let k = 0; k < 14; k++){ const x = 30 + k * 15, y = 88 + (k % 3) * 2; r(x, y, 1, 5, "#5a8a3a"); r(x + 1, y + 1, 1, 4, "#7aa84a"); } laubbaum(70, 92, .7, "#5a8a3a"); palme(206, 98, .8, 3); fels(176, 102, 18, 11, "dunkel", 7); },
    (g, t) => { wellenVorne(g, t, 80); moewen(g, t, 2); const sv = G; G = g;
      for (const [x0, y, s, sp] of [[100, 112, 1, 2400], [176, 118, .8, 3000]]){ const x = x0 + Math.round(Math.sin(t / sp) * 8), k = Math.floor(t / 400) % 2; ov(x, y + 1, 11 * s, 3, "#00000030"); ov(x, y - 2, 10 * s, 6 * s, "#5a4a2a"); ov(x, y - 3, 9 * s, 5 * s, "#7a6a3a");
        for (const [dx, dy] of [[-5, -4], [0, -6], [5, -4], [-2, -1], [3, -1]]) { ov(x + dx * s, y + dy * s, 2, 1, "#9a8a52"); } r(x + 9 * s, y - 4 + k, 4, 3, "#8a8a5a"); r(x + 12 * s, y - 4 + k, 1, 1, "#101010"); r(x - 8 * s, y + 1, 3, 2, "#7a7a4a"); r(x + 5 * s, y + 1, 3, 2, "#7a7a4a"); } G = sv; });
  P("eis", (B, R) => { himmel(B, [[0, "#8aa8d0"], [80, "#e0ecf8"]]); berge(B, { basis: 82, amp: 26, fr: .012, s: 14, pal: ["#a8c0d8", "#d8e6f2", "#f4f8fc"], schnee: 0, schneeTief: 6, spitz: 2 }); meer(B, 82, "#2e5a88", "#10284c", 6); fertig(B); G = B.g;
      for (const [x, w, h] of [[50, 34, 44], [180, 52, 58], [236, 22, 24]]) for (let k = 0; k < w; k++){ const hh = Math.round(h * Math.pow(1 - Math.abs(k - w / 2) / (w / 2), .55) + (hsh(k, x, 2) - .5) * 3); for (let y = 0; y < hh; y++) r(x - w / 2 + k, 86 - y, 1, 1, k < w * .45 ? (y > hh - 3 ? "#ffffff" : "#eaf2fa") : (k < w * .55 ? "#c8d8ea" : "#a8bcd4")); r(x - w / 2 + k, 86, 1, 3, "#8ab0d0"); }
      for (let x = 50; x < 230; x++){ const h = Math.max(0, 12 - Math.pow(Math.abs(x - 140) / 90, 2) * 12); for (let y = 0; y < h; y++) r(x, 112 - y, 1, 1, y > h - 2 ? "#ffffff" : "#e0ecf6"); r(x, 112, 1, 2, "#a8c4dc"); } },
    (g, t) => { wellenVorne(g, t, 84, "#c8e0f8", 18); const sv = G; G = g; const bx = 146 + Math.round(Math.sin(t / 3200) * 14), st = Math.floor(t / 300) % 2;
      ov(bx, 108, 11, 2, "#00000025"); ov(bx, 102, 10, 5, "#f4f0e4"); ov(bx - 2, 100, 7, 3, "#ffffff"); ov(bx + 10, 99, 4, 4, "#f4f0e4"); r(bx + 13, 98, 1, 1, "#101010"); r(bx + 14, 100, 1, 1, "#303030"); r(bx + 9, 95, 2, 2, "#f4f0e4"); for (const [dx, o] of [[-7, st], [-3, 1 - st], [3, st], [7, 1 - st]]) r(bx + dx, 105 + o, 2, 3, "#e4e0d4"); G = sv;
      for (let k = 0; k < 14; k++){ const sv2 = G; G = g; r((k * 41 + t / 30) % W, (k * 23 + t / 18) % H, 1, 1, "#ffffff"); G = sv2; } });
  P("leuchtturm", (B, R) => { himmel(B, [[0, "#0e1636"], [60, "#24366a"], [86, "#4a5a8a"]]); sterne(B, 90, 3); meer(B, 86, "#1a2a58", "#0a1430", 7); fertig(B); G = B.g;
      for (let x = 100; x < 250; x++){ const h = Math.max(0, 18 - Math.pow(Math.abs(x - 176) / 76, 2) * 18) + (fbm(x * .07, 0, 15, 3) - .5) * 8; for (let y = 0; y < h; y++) r(x, 104 - y, 1, 1, hsh(x, y, 5) < .2 ? "#3a3a48" : "#2a2a36"); }
      fels(124, 106, 22, 12, "dunkel", 11); fels(212, 108, 18, 10, "dunkel", 13);
      for (let k = 0; k < 56; k++){ const w = Math.round(12 - k * .07); r(170 - w / 2 + 6, 96 - k, w, 1, Math.floor(k / 9) % 2 ? "#c83a2e" : "#f0ece4"); r(170 - w / 2 + 6, 96 - k, 1, 1, "#ffffff60"); }
      r(168, 34, 14, 6, "#2a2a32"); r(170, 35, 10, 4, "#fff4a0"); r(166, 32, 18, 2, "#1a1a22"); r(171, 28, 8, 4, "#2a2a32"); r(174, 26, 2, 2, "#2a2a32"); haus(196, 96, 14, 9, { wand: "#e8e0d0", dach: "#5a5a64", licht: 1 }); },
    (g, t) => { wellenVorne(g, t, 88, "#6a80b8", 22); const sv = G; G = g; const a = t / 1200, cx = 175, cy = 37;
      G.save(); G.globalAlpha = .2; G.fillStyle = "#fff4a0"; G.beginPath(); G.moveTo(cx, cy); G.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 50 - 14); G.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 50 + 14); G.fill(); G.restore();
      if (Math.cos(a) > .9){ G.globalAlpha = .5; kr(cx, cy, 6, "#fff8c0"); G.globalAlpha = 1; } for (let k = 0; k < 4; k++) if (Math.floor(t / 500 + k) % 5 === 0) r((k * 67) % W, (k * 13) % 50, 1, 1, "#ffffff"); G = sv; });

  /* Kantone (vom Luftschiff aus) */
  function dorfKette(R, y, n, x0, dx, opts){ for (let k = 0; k < n; k++){ const w = 10 + (k * 7) % 6, h = 8 + (k * 5) % 6; haus(x0 + k * dx, y + (k % 2) * 3, w, h, { wand: ["#f4ecd8", "#e8d4b0", "#f0e0c8", "#e0c8a8"][k % 4], dach: (opts && opts.dach) || ["#a83a2e", "#8a3a22", "#6a4a3a"][k % 3], kamin: k % 3 === 0, rauch: R, fach: opts && opts.fach && k % 2, laden: opts && opts.laden }); } }
  P("ai", (B, R) => { himmel(B, [[0, "#4a8ad8"], [64, "#c8e4f8"]]);
      berge(B, { basis: 66, amp: 44, fr: .018, s: 21, pal: ["#5a6274", "#7a8294", "#9aa2b2", "#c4cad4"], schnee: 30, dunst: "#b8d0e8", dk: .25, spitz: 1.6, form: x => .5 + .5 * Math.exp(-Math.pow((x - 70) / 40, 2)) });
      berge(B, { basis: 88, amp: 24, fr: .02, s: 23, pal: ["#3e6a3a", "#4e8a42", "#6aa84a"], dunst: "#b8d0e8", dk: .1 }); waldrand(B, "#2e5a2e", 3, .45);
      boden(B, 92, ["#4e8a3a", "#5e9a44", "#72b04e", "#8ac05a"], 24, 10); streu(B, 90, 5, 96, 140, ["#f8f8f0", "#f0d040", "#e86a8a"]); fertig(B); G = B.g;
      r(63, 18, 2, 10, "#d8dce4"); r(61, 20, 6, 1, "#c8ccd4"); r(62, 16, 4, 2, "#e8ecf4");
      for (let k = 0; k < 5; k++){ const x = 30 + k * 40, y = 120 + (k % 2) * 8; haus(x, y, 16, 10, { wand: ["#f4ecd8", "#e8c890", "#d8a068"][k % 3], dach: "#6a4228", fenster: 2, laden: "#3a7a3a", kamin: 1, rauch: R }); for (let s = 0; s < 4; s++) r(x + 2 + s * 4, y - 8, 2, 2, "#e86a8a"); }
      kirche(118, 112, { wand: "#f4ecd8", dach: "#8a4a2a", schiff: "#8a4a2a" }); for (let k = 0; k < 12; k++){ const x = 20 + k * 20; r(x, 134 + (k % 2), 1, 6, "#8a5a32"); r(x, 135, 20, 1, "#a8743f"); } },
    (g, t, F) => { wolkenVorne(g, t, [[40, 26, .9, .004], [180, 14, 1.1, .003]]); rauchVorne(g, t, F.rauch); const sv = G; G = g;
      for (let k = 0; k < 3; k++){ const x = 160 + k * 16 + Math.round(Math.sin(t / 2000 + k) * 3), y = 132 + k % 2; ov(x, y, 5, 3, "#3a2a22"); ov(x - 1, y - 1, 4, 2, "#f8f4ec"); r(x + 4, y - 3, 2, 3, "#3a2a22"); r(x - 2, y + 2, 1, 2, "#3a2a22"); r(x + 2, y + 2, 1, 2, "#3a2a22"); if (Math.floor(t / 600 + k) % 2) r(x + 5, y, 1, 1, "#f0c040"); } G = sv; });
  P("sg", (B, R) => { himmel(B, [[0, "#5a94dc"], [60, "#c8e0f4"]]); berge(B, { basis: 62, amp: 18, fr: .012, s: 31, pal: ["#7a8ca0", "#98a8b8"], dunst: "#c0d4e8", dk: .4 });
      berge(B, { basis: 80, amp: 20, fr: .02, s: 33, pal: ["#4a7a42", "#5e9248", "#78a854"], dunst: "#c0d4e8", dk: .15 }); waldrand(B, "#2e5a2e", 6, .5); boden(B, 86, ["#6a9a4a", "#7aa856", "#8cb862"], 34, 4); fertig(B); G = B.g;
      r(0, 98, W, 46, "#a89880"); for (let y = 98; y < H; y += 3) for (let x = (y % 2) * 2; x < W; x += 5) r(x, y, 3, 2, "#b8a890");
      const kx = 110; r(kx, 66, 44, 38, "#f0e8d8"); r(kx, 66, 1, 38, "#ffffff"); r(kx + 43, 66, 1, 38, "#c8c0b0"); for (let k = 0; k < 6; k++){ r(kx + 4 + k * 7, 76, 3, 8, "#3a4a6a"); r(kx + 4 + k * 7, 76, 3, 1, "#c8c0b0"); r(kx + 4 + k * 7, 90, 3, 6, "#3a4a6a"); }
      for (let k = 0; k < 10; k++){ const w = Math.round(46 * (1 - k / 11)); r(kx + 22 - w / 2, 66 - k, w, 1, k % 2 ? "#a83a2e" : "#8a2a1e"); } ov(kx + 22, 58, 7, 6, "#4a8a6a"); ov(kx + 21, 56, 4, 3, "#6aa888"); r(kx + 21, 48, 2, 6, "#f0c040");
      for (const tx of [kx - 12, kx + 46]){ r(tx, 40, 10, 64, "#f0e8d8"); r(tx, 40, 1, 64, "#ffffff"); r(tx + 9, 40, 1, 64, "#c8c0b0"); r(tx + 3, 50, 4, 6, "#3a3a44"); kr(tx + 5, 64, 3, "#f0c040"); r(tx + 4, 63, 2, 1, "#3a3a44"); ov(tx + 5, 38, 6, 5, "#4a8a6a"); ov(tx + 4, 36, 3, 2, "#6aa888"); r(tx + 4, 28, 2, 8, "#4a8a6a"); r(tx + 4, 26, 2, 2, "#f0c040"); }
      dorfKette(R, 126, 6, 10, 16); dorfKette(R, 134, 5, 176, 16, { dach: "#8a3a22" }); for (let k = 0; k < 6; k++) laubbaum(14 + k * 46, 140, .5, "#4e8a3a"); },
    (g, t, F) => { wolkenVorne(g, t, [[10, 20, 1, .003], [140, 12, .8, .004]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; for (let k = 0; k < 5; k++){ const x = ((t / (40 + k * 9) + k * 60) % W), y = 110 + (k % 3) * 6, f = Math.floor(t / 180 + k) % 2; r(x, y - 5, 2, 3, ["#d83a2e", "#3e6ab0", "#f0c040"][k % 3]); r(x, y - 7, 2, 2, "#f0c098"); r(x, y - 2, 1, 2 + f, "#3a3a44"); r(x + 1, y - 2, 1, 3 - f, "#3a3a44"); } G = sv; });
  P("lu", (B, R) => { himmel(B, [[0, "#4a8ad8"], [56, "#c4e0f6"]]);
      berge(B, { basis: 62, amp: 40, fr: .016, s: 41, pal: ["#5a6474", "#7a8494", "#9aa4b4"], schnee: 30, dunst: "#b8d0e8", dk: .3, form: x => .45 + .55 * Math.exp(-Math.pow((x - 200) / 40, 2)) });
      berge(B, { basis: 72, amp: 16, fr: .02, s: 43, pal: ["#3e6a42", "#4e824a"], dunst: "#b8d0e8", dk: .12 }); waldrand(B, "#2e5a2e", 9, .5);
      wasser(B, 74, 116, "#4a88c8", "#2e64a8", .6, 41); boden(B, 116, ["#7a8a70", "#8a9a7e", "#a0ae90"], 44, 2); fertig(B); G = B.g;
      for (let x = 30; x < 214; x++){ const y = 96 + Math.round(Math.sin((x - 30) / 184 * Math.PI) * -3 + (x > 130 ? (x - 130) * .04 : 0)); r(x, y, 1, 3, "#8a5a32"); r(x, y + 3, 1, 1, "#5a3a22"); r(x, y - 6, 1, 6, x % 6 ? "#c88a4a" : "#6a4228"); r(x, y - 8, 1, 2, "#a83a2e"); if (x % 14 === 0) r(x, y + 3, 2, 10, "#5a3a22"); if (x % 10 === 0) r(x, y - 5, 1, 3, "#e86a8a"); }
      const wx = 110; r(wx, 74, 14, 26, "#a8743f"); r(wx, 74, 1, 26, "#c8955a"); for (let k = 0; k < 4; k++) r(wx + 3 + (k % 2) * 6, 78 + Math.floor(k / 2) * 9, 2, 3, "#3a2a1a"); for (let k = 0; k < 8; k++){ const w = 16 - k * 2; r(wx + 7 - w / 2, 74 - k, w, 1, k % 2 ? "#6a4228" : "#5a3a22"); }
      for (let k = 0; k < 9; k++) haus(4 + k * 28, 136, 16 + (k % 2) * 4, 14 + (k % 3) * 3, { wand: ["#f4ecd8", "#e8c8a0", "#f0dcc0", "#d8b890"][k % 4], dach: k % 2 ? "#6a4a3a" : "#a83a2e", kamin: k % 3 === 0, rauch: R, laden: k % 2 ? "#3a6a3a" : null }); },
    (g, t, F) => { wolkenVorne(g, t, [[60, 24, 1, .004]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; for (let k = 0; k < 18; k++){ const y = 78 + (k * 7) % 36, x = ((k * 53 + t / (60 + k * 4)) % W); G.globalAlpha = .4; r(x, y, 4, 1, "#ffffff"); } G.globalAlpha = 1;
      for (let k = 0; k < 3; k++){ const x = ((t / (70 + k * 15)) + k * 90) % (W + 20) - 10, y = 104 + k * 4; ov(x, y, 4, 2, "#f8f8f8"); r(x + 3, y - 3, 1, 3, "#f8f8f8"); r(x + 3, y - 4, 2, 1, "#f08020"); } G = sv; });
  P("ur", (B, R) => { himmel(B, [[0, "#3e7cd0"], [50, "#bcdcf4"]]);
      berge(B, { basis: 56, amp: 46, fr: .02, s: 51, pal: ["#4a5262", "#646e80", "#8a94a4", "#b0b8c4"], schnee: 26, dunst: "#b0c8e4", dk: .2, spitz: 1.8 });
      berge(B, { basis: 82, amp: 36, fr: .024, s: 53, pal: ["#2e5a32", "#3e7240", "#548a4e"], dunst: "#b0c8e4", dk: .08 }); waldrand(B, "#244a28", 12, .65);
      wasser(B, 84, 98, "#3e7ac0", "#2a5aa0", .5, 51); boden(B, 98, ["#5a8a42", "#6a9a4a", "#80b058"], 54, 4); fertig(B); G = B.g;
      r(118, 112, 22, 6, "#9a9aa4"); r(118, 112, 22, 1, "#c8c8d0"); r(120, 118, 18, 2, "#7a7a84");
      r(126, 96, 4, 16, "#8a8a94"); r(125, 92, 6, 5, "#8a8a94"); kr(128, 89, 3, "#9a9aa4"); r(127, 84, 1, 8, "#5e3a22"); r(124, 98, 2, 6, "#8a8a94"); r(130, 98, 2, 4, "#8a8a94"); r(126, 96, 1, 16, "#b0b0b8");
      r(133, 102, 3, 10, "#8a8a94"); kr(134, 100, 2, "#9a9aa4"); r(132, 104, 1, 3, "#8a8a94");
      dorfKette(R, 132, 4, 20, 22); dorfKette(R, 136, 4, 166, 22, { dach: "#5e3a22" }); for (let k = 0; k < 4; k++) tanne(10 + k * 70, 142, .7); },
    (g, t, F) => { wolkenVorne(g, t, [[20, 18, .8, .003], [130, 28, 1, .002]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; for (let k = 0; k < 2; k++){ const x = 40 + ((t / 4 + k * 200) % 400) / 2; vogel(g, x, 40 + k * 6, t); } G = sv; });
  P("zh", (B, R) => { himmel(B, [[0, "#5a98dc"], [54, "#cce2f6"]]); berge(B, { basis: 56, amp: 14, fr: .012, s: 61, pal: ["#8a98aa", "#a8b4c4", "#d8e0ea"], schnee: 46, dunst: "#c4d8ec", dk: .4 });
      berge(B, { basis: 64, amp: 8, fr: .02, s: 63, pal: ["#5a8a5a", "#6a9a62"], dunst: "#c4d8ec", dk: .2 }); wasser(B, 64, 100, "#4a8ad0", "#2a62a8", .6, 61); boden(B, 100, ["#8a8070", "#9a9080", "#aca290"], 64, 0); fertig(B); G = B.g;
      for (let k = 0; k < 14; k++) haus(-2 + k * 19, 140 - (k % 3) * 3, 16, 14 + (k % 4) * 5, { wand: ["#f0e4cc", "#e0d0b4", "#d4c8bc", "#f8f0e2"][k % 4], dach: k % 3 ? "#8a3a2e" : "#5a5a64", fenster: 2, kamin: k % 4 === 0, rauch: R });
      for (const tx of [96, 112]){ r(tx, 62, 10, 50, "#e8dcc4"); r(tx, 62, 1, 50, "#ffffff"); r(tx + 9, 62, 1, 50, "#b8ac94"); for (let k = 0; k < 3; k++) r(tx + 3, 68 + k * 12, 4, 6, "#3a3a44"); ov(tx + 5, 61, 5, 3, "#4a6a5a"); for (let k = 0; k < 10; k++) r(tx + 5 - Math.max(0, 4 - k / 2.5), 58 - k, Math.max(1, 9 - k * .8), 1, "#4a6a5a"); r(tx + 4, 46, 2, 2, "#f0c040"); }
      for (let x = 0; x < W; x++){ const y = 100 + Math.round(Math.sin(x / 40) * 2); r(x, y, 1, 3, "#c8c0b0"); } },
    (g, t, F) => { wolkenVorne(g, t, [[80, 20, 1, .003]]); rauchVorne(g, t, F.rauch); const sv = G; G = g;
      for (let k = 0; k < 3; k++){ const x = ((t / (20 + k * 12) + k * 110) % (W + 40)) - 20, y = 72 + k * 9; r(x, y, 18, 4, "#f8f8f8"); r(x, y + 3, 18, 1, "#3a5a8a"); r(x + 4, y - 3, 8, 3, "#f0f0f0"); r(x + 5, y - 2, 6, 1, "#3a3a44"); r(x + 1, y - 2, 2, 3, "#d83a2e"); }
      const fx = 200 + ((t / 15) % 200), fy = 30 - ((t / 15) % 200) / 8; r(fx, fy, 10, 2, "#e8e8f0"); r(fx + 3, fy - 2, 4, 2, "#e8e8f0"); r(fx + 4, fy + 2, 4, 1, "#c8c8d0"); r(fx - 1, fy - 3, 2, 4, "#d83a2e"); G = sv; });
  P("be", (B, R) => { himmel(B, [[0, "#4a8ad8"], [56, "#c8e2f6"]]); berge(B, { basis: 58, amp: 30, fr: .014, s: 71, pal: ["#6a7486", "#8a94a6", "#aab4c4"], schnee: 36, dunst: "#c0d4ea", dk: .45, spitz: 1.9 });
      berge(B, { basis: 74, amp: 12, fr: .02, s: 73, pal: ["#4e7a46", "#5e8e50"], dunst: "#c0d4ea", dk: .15 }); boden(B, 76, ["#6a9a4a", "#7aa856", "#8cb862"], 74, 4); fertig(B); G = B.g;
      for (let x = 0; x < W; x++){ const y = 110 + Math.round(Math.sin(x / 34) * 10); for (let k = 0; k < 9; k++) r(x, y + k, 1, 1, k < 1 || k > 7 ? "#5a8a4a" : k % 3 === 1 ? "#5ab8d0" : "#3a98c0"); }
      const bx = 92; r(bx, 70, 74, 30, "#d8c8a0"); r(bx, 70, 1, 30, "#f0e4c0"); r(bx + 73, 70, 1, 30, "#a89870"); for (let k = 0; k < 9; k++){ r(bx + 4 + k * 8, 76, 3, 8, "#3a4a6a"); r(bx + 4 + k * 8, 88, 3, 7, "#3a4a6a"); } r(bx - 2, 66, 78, 4, "#4a7a5a");
      ov(bx + 37, 60, 15, 11, "#4a7a5a"); ov(bx + 33, 56, 7, 5, "#6a9a7a"); r(bx + 36, 46, 3, 4, "#f0c040"); r(bx + 30, 80, 14, 20, "#a89870"); for (let k = 0; k < 4; k++) r(bx + 31 + k * 3, 82, 2, 18, "#c8b890");
      const zx = 40; r(zx, 76, 14, 30, "#e0c890"); r(zx, 76, 1, 30, "#f0dca8"); for (let k = 0; k < 9; k++) r(zx + k * .8, 76 - k, 14 - k * 1.6, 1, k % 2 ? "#5e3a22" : "#4a2e1a"); kr(zx + 7, 86, 4, "#2a2a32"); kr(zx + 7, 86, 3, "#f0c040"); r(zx + 6, 92, 3, 6, "#3a2a1a");
      dorfKette(R, 140, 5, 4, 18, { laden: "#3a6a3a" }); dorfKette(R, 140, 4, 180, 19, { dach: "#8a3a22" }); },
    (g, t, F) => { wolkenVorne(g, t, [[30, 16, 1, .003], [160, 26, .8, .004]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; const bx = 214 + Math.round(Math.sin(t / 2600) * 12), st = Math.floor(t / 350) % 2;
      ov(bx, 128, 8, 2, "#00000030"); ov(bx, 124, 8, 4, "#5a3a22"); ov(bx + 7, 121, 4, 4, "#5a3a22"); r(bx + 5, 117, 2, 2, "#5a3a22"); r(bx + 9, 117, 2, 2, "#5a3a22"); r(bx + 10, 121, 1, 1, "#101010"); r(bx + 11, 123, 1, 1, "#2a1a10"); for (const [dx, o] of [[-6, st], [-2, 1 - st], [3, st], [6, 1 - st]]) r(bx + dx, 126 + o, 2, 3, "#4a2e1a"); G = sv; });
  P("gr", (B, R) => { himmel(B, [[0, "#3a74c8"], [48, "#b8d8f2"]]);
      berge(B, { basis: 56, amp: 48, fr: .022, s: 81, pal: ["#4a4e5e", "#626878", "#848a9a", "#a8aebc"], schnee: 30, dunst: "#b0c8e2", dk: .2, spitz: 1.7 });
      berge(B, { basis: 86, amp: 40, fr: .02, s: 83, pal: ["#24442a", "#30583a", "#3e6e44"], dunst: "#b0c8e2", dk: .05 }); waldrand(B, "#1e3e24", 14, .8); boden(B, 96, ["#4e7a3a", "#5e8a44", "#6e9c4e"], 84, 8); streu(B, 70, 8, 100, 144, ["#e8e0f0", "#a87ae8", "#f0d040"]); fertig(B); G = B.g;
      for (let k = 0; k < 10; k++) tanne(8 + k * 27 + (k % 2) * 6, 112 + (k % 3) * 10, .8 + (k % 3) * .15, "#24502e");
      const hx = 150; haus(hx, 132, 26, 14, { wand: "#f0e8d8", dach: "#6a6a74", rh: 8, laden: "#6a4228" }); for (let k = 0; k < 6; k++) r(hx + 2 + k * 4, 122, 2, 1, "#5a5a64"); r(hx + 3, 128, 20, 1, "#a8a0c0"); for (let k = 0; k < 5; k++){ r(hx + 4 + k * 4, 126, 1, 1, "#6a6a74"); r(hx + 5 + k * 4, 125, 1, 1, "#6a6a74"); }
      fels(40, 136, 14, 8, "grau", 85); fels(220, 140, 12, 7, "grau", 86); },
    (g, t, F) => { wolkenVorne(g, t, [[80, 20, .9, .003]]); const sv = G; G = g; const sx = 200 + Math.round(Math.sin(t / 3000) * 10), sy = 126;
      ov(sx, sy, 7, 4, "#8a6a42"); ov(sx - 1, sy - 1, 5, 2, "#a8845a"); r(sx + 5, sy - 6, 3, 5, "#8a6a42"); r(sx + 6, sy - 7, 2, 1, "#101010"); for (let k = 0; k < 8; k++) r(sx + 4 - Math.round(k / 3), sy - 8 - k, 1, 1, "#5a4a32"); for (let k = 0; k < 8; k++) r(sx + 7 + Math.round(k / 3), sy - 8 - k, 1, 1, "#5a4a32");
      for (const dx of [-5, -2, 2, 5]) r(sx + dx, sy + 3, 1, 4, "#6a4a2a"); const ax = 90 + ((t / 30) % 120), ay = 30 + Math.sin(t / 700) * 6; r(ax, ay, 4, 1, "#3a2a1a"); r(ax - 4, ay - 1, 4, 1, "#3a2a1a"); r(ax + 4, ay - 1, 4, 1, "#3a2a1a"); G = sv; });
  P("ti", (B, R) => { himmel(B, [[0, "#2a84e0"], [60, "#b0dcf8"]]); sonne(B, 222, 18, 7, "#fff8d0", "#fff0b0");
      berge(B, { basis: 70, amp: 34, fr: .018, s: 91, pal: ["#5a6a5a", "#6e8068", "#8a9a7e"], dunst: "#b8d4ea", dk: .3 }); berge(B, { basis: 92, amp: 30, fr: .022, s: 93, pal: ["#4e7a3a", "#5e8e44", "#76a456"], dunst: "#b8d4ea", dk: .08 });
      wasser(B, 116, H, "#3a90d8", "#1e60a8", .45, 91); fertig(B); G = B.g;
      for (let x = 40; x < 224; x++){ const y = 92 - Math.round(Math.sin((x - 40) / 184 * Math.PI) * 18); r(x, y, 1, 4, "#c8b890"); r(x, y, 1, 1, "#e0d0a8"); if (x % 4 === 0) r(x, y - 2, 2, 2, "#c8b890"); }
      for (const [x, y, s] of [[56, 96, 1], [132, 76, 1.2], [210, 92, .9]]){ const w = 22 * s, h = 20 * s; r(x - w / 2, y - h, w, h, "#c8b890"); r(x - w / 2, y - h, 1, h, "#e0d0a8"); r(x + w / 2 - 1, y - h, 1, h, "#a89870"); for (let k = 0; k < w; k += 4) r(x - w / 2 + k, y - h - 3, 3, 3, "#c8b890");
        r(x - 4 * s, y - h - 14 * s, 8 * s, 14 * s, "#b8a880"); r(x - 4 * s, y - h - 14 * s, 1, 14 * s, "#d8c8a0"); for (let k = 0; k < 8 * s; k += 3) r(x - 4 * s + k, y - h - 17 * s, 2, 3, "#b8a880"); r(x - 1, y - h - 8 * s, 2, 4, "#3a2a1a"); r(x - 3, y - 6, 5, 6, "#3a2a1a"); }
      for (let k = 0; k < 8; k++) haus(10 + k * 30, 120, 14, 10, { wand: ["#f0d8b0", "#e8b890", "#f4e4c8", "#e0a878"][k % 4], dach: "#c86a3a", laden: "#4a8a5a" }); palme(24, 140, .7, 3); palme(232, 142, .6, -2); },
    (g, t) => { wellenVorne(g, t, 118, "#e0f4ff", 16); const sv = G; G = g; for (let k = 0; k < 2; k++){ const x = ((t / (50 + k * 20)) + k * 140) % (W + 30) - 15, y = 128 + k * 6; r(x, y, 14, 3, "#f8f8f8"); r(x + 6, y - 6, 1, 6, "#8a5a32"); for (let s = 0; s < 6; s++) r(x + 7, y - 6 + s, Math.max(1, 5 - s), 1, k ? "#d83a2e" : "#f0c040"); } G = sv; });
  P("vs", (B, R) => { himmel(B, [[0, "#2a6ccc"], [40, "#a8ccf0"]]);
      berge(B, { basis: 74, amp: 22, fr: .016, s: 101, pal: ["#6a7484", "#8a94a4", "#aab4c2"], schnee: 54, dunst: "#b8d0ea", dk: .35 });
      const mh = x => { const d = x - 128; return 70 + (d < 0 ? -d * 1.7 : d * 1.15) + (fbm(x * .2, 0, 3, 3) - .5) * 3; };
      for (let x = 70; x < 200; x++){ const top = Math.round(mh(x) - 64); for (let y = Math.max(4, top); y < 84; y++){ const lit = x < 128, n = fbm(x * .25, y * .08, 7, 3); let col = lit ? (n > .55 ? [150, 156, 170] : [126, 132, 146]) : (n > .55 ? [92, 96, 110] : [72, 76, 90]); if (y < top + 26 + (n - .5) * 16) col = lit ? [246, 248, 252] : [188, 200, 222]; setz(B, x, y, col); } }
      berge(B, { basis: 100, amp: 26, fr: .024, s: 103, pal: ["#3a6038", "#4a7444", "#5e8a50"], dunst: "#b8d0ea", dk: .06 }); waldrand(B, "#28482c", 15, .6); boden(B, 104, ["#5a8a40", "#6a9a4a", "#7eac56"], 104, 6); fertig(B); G = B.g;
      for (let x = 0; x < 100; x++){ const y = 98 + Math.round(Math.sin(x / 14) * 2 + x * .06); r(x, y, 1, 7 - Math.floor(x / 25), "#e8f4fc"); r(x, y, 1, 1, "#ffffff"); if (x % 7 === 0) r(x, y + 2, 1, 3, "#a8c8e0"); }
      for (let k = 0; k < 6; k++) haus(140 + k * 19, 136 - (k % 2) * 5, 13, 12, { wand: "#7a4a2a", dach: "#5a5a64", fenster: 2, laden: "#c8a060", kamin: k % 2 === 0, rauch: R }); },
    (g, t, F) => { wolkenVorne(g, t, [[40, 60, .7, .002]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; G.globalAlpha = .6; for (let k = 0; k < 5; k++){ const p = ((t / 3000 + k / 5) % 1); r(120 + p * 60, 10 + k * 2, 8 + p * 10, 1, "#ffffff"); } G.globalAlpha = 1; G = sv; });
  P("ge", (B, R) => { himmel(B, [[0, "#4a8ad8"], [56, "#cce4f6"]]); berge(B, { basis: 58, amp: 16, fr: .014, s: 111, pal: ["#7a88a0", "#9aa6ba", "#dce4ee"], schnee: 46, dunst: "#c4d8ec", dk: .45 });
      wasser(B, 58, 112, "#3e84d0", "#1e5aa8", .55, 111); boden(B, 112, ["#8a8274", "#9a9284", "#aea696"], 112, 0); fertig(B); G = B.g;
      for (let k = 0; k < 12; k++) haus(-4 + k * 23, 142, 20, 18 + (k % 3) * 6, { wand: ["#f8f0e2", "#ece0cc", "#e2d6c4"][k % 3], dach: k % 2 ? "#5a5a64" : "#6a6a7a", rh: 6, fenster: 2, laden: k % 2 ? null : "#5a7a9a" });
      for (let x = 0; x < W; x++) r(x, 112, 1, 2, "#d8d0c0"); r(110, 104, 36, 4, "#d8d0c0"); r(110, 104, 36, 1, "#f0e8d8"); kr(84, 96, 5, "#d83a2e"); r(83, 90, 2, 6, "#e8e8f0"); },
    (g, t) => { wellenVorne(g, t, 60, "#c8e4ff", 30); const sv = G; G = g; const h = 64 + Math.round(Math.sin(t / 260) * 2);
      for (let k = 0; k < h; k++){ const w = k > h - 10 ? 3 : 2, x = 128 - Math.round(k / 22) + Math.round(Math.sin(t / 150 + k / 6) * .6); G.globalAlpha = .85; r(x, 104 - k, w, 1, k > h - 6 ? "#ffffff" : "#d8eefc"); }
      for (let k = 0; k < 16; k++){ const p = ((t / 900 + k / 16) % 1), x = 125 + (k % 2 ? 1 : -1) * p * 14 - p * 4, y = 104 - h + p * p * 60; G.globalAlpha = .6 * (1 - p); r(x, y, 2, 2, "#f0f8ff"); } G.globalAlpha = 1; G = sv; });

  /* Zeiten */
  P("dino", (B, R) => { himmel(B, [[0, "#c86a4a"], [40, "#e8a070"], [84, "#f8d8a0"]]); sonne(B, 58, 30, 9, "#fff0c0", "#f8c880");
      berge(B, { basis: 80, amp: 30, fr: .015, s: 121, pal: ["#7a5a5a", "#8a6a62", "#a07a6a"], dunst: "#f0c098", dk: .35 }); fertig(B); G = B.g;
      for (let x = 150; x < 246; x++){ const d = Math.abs(x - 198), h = Math.max(0, 54 - d * 1.05); for (let y = 0; y < h; y++) r(x, 84 - y, 1, 1, x < 198 ? (hsh(x, y, 1) < .2 ? "#5a4a46" : "#4a3c3a") : "#3a2e2e"); } for (let k = 0; k < 4; k++){ let x = 196 + k, y = 32; for (let s = 0; s < 20; s++){ x += Math.round((hsh(k, s, 2) - .5) * 2); y++; r(x, y, 1, 1, s < 8 ? "#f8a020" : "#c84a1e"); } }
      const B2 = Bild(); G = B2.g; void B2; G = B.g; for (let y = 84; y < H; y++) for (let x = 0; x < W; x++){ const n = fbm(x * .06, y * .12, 122, 3); r(x, y, 1, 1, n > .6 ? "#6a9a3a" : n > .45 ? "#5a8a32" : "#4a7a2a"); }
      for (const [x, s] of [[20, 1], [70, .8], [236, 1.1], [116, .7]]) palme(x, 96, s, 2); for (let k = 0; k < 22; k++){ const x = (k * 37) % W, y = 100 + (k * 13) % 40; li(x, y, x - 3, y - 6, "#3a6a22"); li(x, y, x + 3, y - 6, "#3a6a22"); li(x, y, x, y - 8, "#4a7a2a"); } },
    (g, t) => { const sv = G; G = g; for (let k = 0; k < 6; k++){ const p = ((t / 2400 + k / 6) % 1); G.globalAlpha = .6 * (1 - p); ov(198 + p * 30, 30 - p * 26, 4 + p * 12, 3 + p * 6, "#6a5a5a"); } G.globalAlpha = 1;
      const dx = 128 + Math.round(Math.sin(t / 4000) * 30), dir = Math.cos(t / 4000) > 0 ? 1 : -1, st = Math.floor(t / 280) % 2, by = 118;
      G.save(); if (dir < 0){ G.translate(dx * 2, 0); G.scale(-1, 1); } ov(dx, by + 8, 20, 3, "#00000030");
      for (let k = 0; k < 18; k++) r(dx - 14 - k, by - 6 + k * .35, 4, 4 - k / 6, "#4a7a3a"); ov(dx, by - 6, 16, 9, "#4a7a3a"); ov(dx - 2, by - 9, 12, 5, "#5e9246"); for (let k = 0; k < 6; k++) r(dx - 8 + k * 3, by - 15 + (k % 2), 2, 2, "#3a6a2a");
      r(dx + 10, by - 18, 7, 10, "#4a7a3a"); ov(dx + 18, by - 20, 8, 5, "#4a7a3a"); r(dx + 20, by - 23, 2, 2, "#f0e060"); r(dx + 21, by - 22, 1, 1, "#101010"); r(dx + 16, by - 17, 10, 1, "#2a4a1a"); for (let k = 0; k < 4; k++) r(dx + 17 + k * 2, by - 17, 1, 2, "#f8f8f0");
      r(dx + 12, by - 8, 3, 3, "#3e6a32"); r(dx - 6, by, 5, 10 - st * 2, "#3e6a32"); r(dx + 4, by, 5, 8 + st * 2, "#3e6a32"); r(dx - 7, by + 9 - st * 2, 7, 2, "#2e5a22"); r(dx + 3, by + 9 + st * 0, 7, 2, "#2e5a22"); G.restore();
      for (let k = 0; k < 2; k++){ const x = ((t / (30 + k * 10)) + k * 120) % (W + 40) - 20, y = 24 + k * 10 + Math.sin(t / 500) * 4, f = Math.floor(t / 250) % 2; r(x, y, 6, 2, "#6a4a3a"); r(x - 6, y - 3 * f, 6, 1, "#6a4a3a"); r(x + 6, y - 3 * f, 6, 1, "#6a4a3a"); r(x + 6, y - 1, 3, 1, "#6a4a3a"); } G = sv; });
  P("stein", (B, R) => { himmel(B, [[0, "#6a8aa8"], [70, "#d0dce4"]]); berge(B, { basis: 66, amp: 30, fr: .016, s: 131, pal: ["#7a8494", "#9aa2b2", "#d8e0ea"], schnee: 44, dunst: "#c8d4e0", dk: .35 });
      berge(B, { basis: 80, amp: 14, fr: .02, s: 133, pal: ["#5a6a4a", "#6a7a52"], dunst: "#c8d4e0", dk: .15 }); boden(B, 84, ["#6a7448", "#7a8452", "#8e9862"], 134, 4); fertig(B); G = B.g;
      for (let x = 136; x < 256; x++){ const top = 30 + Math.round(fbm(x * .05, 0, 135, 3) * 22); for (let y = top; y < 124; y++){ const n = fbm(x * .2, y * .1, 136, 3); r(x, y, 1, 1, n > .6 ? "#8a8a94" : n > .4 ? "#74747e" : "#62626c"); } }
      for (let y = 0; y < 30; y++){ const w = Math.round(16 * Math.sqrt(Math.max(0, 1 - Math.pow((30 - y) / 30, 2)))); r(196 - w - 2, 94 + y, w * 2 + 4, 1, "#4a4a54"); r(196 - w, 94 + y, w * 2, 1, y < 8 ? "#2a2430" : "#16121a"); }
      for (const [x, y, f] of [[170, 62, "#a84a2a"], [214, 56, "#8a3a1e"], [186, 74, "#c86a3a"]]){ r(x, y, 7, 3, f); r(x + 6, y - 2, 2, 3, f); r(x - 1, y + 3, 2, 2, f); r(x + 5, y + 3, 2, 2, f); r(x + 1, y - 3, 1, 3, f); r(x + 3, y - 3, 1, 3, f); }
      for (let k = 0; k < 5; k++) tanne(16 + k * 24, 100 + (k % 2) * 4, .7, "#3a5a34"); for (let k = 0; k < 7; k++) r(60 + k * 5, 118, 2, 2, "#d8d0c0"); },
    (g, t) => { const sv = G; G = g; const fx = 100, fy = 122, fl = Math.floor(t / 110) % 3;
      for (const [dx, dy, w] of [[-8, 0, 16], [-6, -2, 12]]) r(fx + dx, fy + dy, w, 2, "#5e3a22"); r(fx - 5 - fl, fy - 8, 10 + fl * 2, 6, "#f07020"); r(fx - 3, fy - 12 + fl, 6, 5, "#f8b030"); r(fx - 1, fy - 14, 2, 4, "#fff0a0");
      for (let k = 0; k < 5; k++){ const p = ((t / 2200 + k / 5) % 1); G.globalAlpha = .5 * (1 - p); ov(fx + Math.sin(t / 600 + k) * 4, fy - 16 - p * 50, 2 + p * 5, 2 + p * 3, "#b0b0b8"); } G.globalAlpha = 1;
      const mx = 72 + Math.round(Math.sin(t / 2000) * 6); r(mx - 3, 112, 6, 8, "#8a6a42"); r(mx - 2, 106, 4, 6, "#e0b088"); r(mx - 3, 104, 6, 3, "#5a3a1e"); r(mx + 3, 112, 1, 8, "#6a4a2a"); r(mx - 2, 120, 2, 4, "#e0b088"); r(mx + 1, 120, 2, 4, "#e0b088"); li(mx + 4, 110, mx + 9, 100, "#a8a8b0"); G = sv; });
  P("pfahl", (B, R) => { himmel(B, [[0, "#6aa0d8"], [60, "#d0e4f2"]]); berge(B, { basis: 62, amp: 22, fr: .015, s: 141, pal: ["#6a8a6a", "#7e9e78"], dunst: "#c8dcee", dk: .35 });
      berge(B, { basis: 74, amp: 12, fr: .02, s: 143, pal: ["#3e6a3a", "#4e7e44"], dunst: "#c8dcee", dk: .12 }); waldrand(B, "#2e5a2e", 16, .7); wasser(B, 78, H, "#4a8ac0", "#265a90", .6, 141); fertig(B); G = B.g;
      for (const [x, s] of [[56, 1], [128, 1.15], [200, .95]]){ const w = Math.round(30 * s), hh = Math.round(16 * s), y0 = 92;
        for (let k = 0; k < 6; k++){ r(x - w / 2 + k * w / 5, y0, 2, 26, "#5e3a22"); r(x - w / 2 + k * w / 5, y0, 1, 26, "#7a5230"); } r(x - w / 2 - 4, y0 - 3, w + 8, 3, "#8a5a32"); r(x - w / 2 - 4, y0 - 3, w + 8, 1, "#a8743f");
        r(x - w / 2, y0 - 3 - hh, w, hh, "#a8743f"); for (let k = 0; k < w; k += 3) r(x - w / 2 + k, y0 - 3 - hh, 1, hh, "#8a5a32"); r(x - 2, y0 - 3 - hh + 6, 5, hh - 6, "#2a1a10");
        for (let k = 0; k < 14 * s; k++){ const ww = Math.round((w + 10) * (1 - k / (14 * s))); r(x - ww / 2, y0 - 3 - hh - k, ww, 1, k % 2 ? "#c8a050" : "#b08a40"); } }
      for (let x = 0; x < W; x++) if (hsh(x, 1, 3) < .3) r(x, 78, 1, 2, "#6a8a4a"); },
    (g, t) => { wellenVorne(g, t, 80, "#d0e8ff", 24); const sv = G; G = g; const bx = 70 + Math.round((t / 60) % 120), y = 124; r(bx, y, 22, 3, "#6a4228"); r(bx + 2, y - 1, 18, 1, "#8a5a32"); r(bx + 9, y - 8, 3, 7, "#e0b088"); r(bx + 9, y - 10, 3, 2, "#5a3a1e"); li(bx + 12, y - 6, bx + 20, y + 4, "#8a5a32");
      for (let k = 0; k < 2; k++){ const x = 30 + k * 160 + Math.sin(t / 900 + k) * 6; r(x, 110, 6, 2, "#f8f8f8"); r(x + 5, 107, 1, 3, "#f8f8f8"); r(x + 5, 106, 2, 1, "#f08020"); } G = sv; });
  P("aegypten", (B, R) => { himmel(B, [[0, "#e0a050"], [40, "#f0c070"], [86, "#f8e4b0"]]); sonne(B, 214, 26, 11, "#fff8e0", "#fff0b0"); fertig(B); G = B.g;
      for (let y = 84; y < H; y++) for (let x = 0; x < W; x++){ const n = fbm(x * .04, y * .1, 151, 3), d = Math.sin(x / 18 + y / 6) * .1; r(x, y, 1, 1, n + d > .62 ? "#f0d498" : n + d > .45 ? "#e4c47e" : "#d4b070"); }
      for (const [x, s] of [[86, 56], [164, 44], [222, 28]]) for (let k = 0; k < s; k++){ for (let dx = -k; dx <= k; dx++) r(x + dx, 86 - s + k, 1, 1, dx < 0 ? (k % 4 === 0 ? "#d8b470" : "#ecd090") : (k % 4 === 0 ? "#b08850" : "#c8a060")); }
      for (let x = 0; x < W; x++){ const y = 128 + Math.round(Math.sin(x / 22) * 2); for (let k = 0; k < 8; k++) r(x, y + k, 1, 1, k === 0 ? "#6a9a3a" : k < 7 ? (k % 3 ? "#3a88c8" : "#5aa8e0") : "#6a9a3a"); }
      palme(24, 128, .8, 3); palme(40, 130, .6, -2); palme(236, 130, .7, 2); for (let k = 0; k < 10; k++){ const x = 60 + k * 18; r(x, 126, 1, 3, "#4a8a2a"); r(x + 1, 125, 1, 4, "#6aa83a"); } },
    (g, t) => { const sv = G; G = g; const kx = (t / 70) % (W + 60) - 30, st = Math.floor(t / 260) % 2;
      ov(kx, 112, 10, 2, "#00000025"); ov(kx, 102, 9, 5, "#c89a58"); ov(kx - 1, 98, 4, 3, "#c89a58"); ov(kx + 3, 97, 3, 3, "#c89a58"); r(kx + 8, 94, 3, 8, "#c89a58"); ov(kx + 11, 93, 4, 2, "#c89a58"); r(kx + 13, 92, 1, 1, "#101010");
      for (const [dx, o] of [[-6, st], [-3, 1 - st], [3, st], [6, 1 - st]]) r(kx + dx, 106 + o, 1, 6, "#a8783e"); r(kx - 2, 94, 4, 4, "#d83a2e"); r(kx - 1, 90, 2, 4, "#f0d0a0");
      for (let k = 0; k < 3; k++){ const x = ((t / 40 + k * 90) % (W + 20)) - 10; G.globalAlpha = .4; r(x, 120 - k * 8, 10, 1, "#f8e8c0"); } G.globalAlpha = 1;
      const bx = 150 + ((t / 50) % 80), y = 132; r(bx, y, 20, 2, "#8a5a32"); r(bx + 2, y - 1, 16, 1, "#a8743f"); r(bx + 9, y - 14, 1, 13, "#6a4228"); for (let k = 0; k < 10; k++) r(bx + 10, y - 13 + k, Math.round(6 - Math.abs(k - 5)), 1, "#f8f0e0"); G = sv; });
  P("roemer", (B, R) => { himmel(B, [[0, "#4a8ad8"], [66, "#cce2f4"]]); berge(B, { basis: 68, amp: 22, fr: .015, s: 161, pal: ["#7a8aa0", "#98a6b8", "#d8e0ea"], schnee: 54, dunst: "#c4d8ec", dk: .4 });
      berge(B, { basis: 80, amp: 12, fr: .02, s: 163, pal: ["#5a8a4a", "#6a9a52"], dunst: "#c4d8ec", dk: .12 }); boden(B, 84, ["#7a9a4a", "#8aaa56", "#9cba62"], 164, 4); fertig(B); G = B.g;
      for (let x = 0; x < W; x++){ const y = 122; r(x, y, 1, 8, "#9a9a92"); if ((x + Math.floor(y / 2)) % 6 === 0) r(x, y, 1, 8, "#82827a"); } r(0, 121, W, 1, "#c8c8c0"); for (let x = 0; x < W; x += 6) r(x, 125, 1, 1, "#82827a");
      const tx = 106; r(tx - 4, 104, 76, 8, "#e8e0d0"); r(tx - 4, 104, 76, 1, "#f8f4ec"); r(tx - 8, 112, 84, 4, "#d8d0c0"); for (let k = 0; k < 7; k++){ r(tx + k * 11, 62, 6, 42, "#f4ece0"); r(tx + k * 11, 62, 1, 42, "#ffffff"); r(tx + k * 11 + 5, 62, 1, 42, "#c8c0b0"); r(tx + k * 11 - 1, 60, 8, 2, "#e0d8c8"); r(tx + k * 11 - 1, 102, 8, 2, "#e0d8c8"); }
      r(tx - 4, 54, 76, 6, "#e8e0d0"); for (let k = 0; k < 16; k++) r(tx - 4 + k * 2.4, 54 - k, 76 - k * 4.8, 1, k % 2 ? "#e0d8c8" : "#d0c8b8");
      for (let k = 0; k < 9; k++){ r(10 + k * 10, 70 + (k % 2) * 4, 4, 34 - (k % 2) * 4, "#c8c0b0"); r(10 + k * 10, 70 + (k % 2) * 4, 1, 34, "#e0d8c8"); } for (let k = 0; k < 4; k++) ov(15 + k * 20, 70, 6, 5, "#00000000"); r(8, 66, 90, 4, "#c8c0b0"); for (let k = 0; k < 4; k++){ r(14 + k * 20, 70, 12, 2, "#c8c0b0"); }
      laubbaum(206, 118, .8, "#3e6a32"); for (let k = 0; k < 4; k++) tanne(220 + k * 10, 116, .6, "#2e5a2e"); },
    (g, t) => { const sv = G; G = g; const wx = (t / 45) % (W + 40) - 20, st = Math.floor(t / 200) % 2;
      r(wx, 112, 4, 7, "#a82a1e"); r(wx - 1, 108, 6, 4, "#c8c0b0"); r(wx, 106, 4, 3, "#e0b088"); r(wx - 1, 104, 6, 2, "#c8a040"); r(wx + 1, 102, 2, 2, "#d83a2e"); r(wx, 119, 1, 3 + st, "#6a4a2a"); r(wx + 3, 119, 1, 4 - st, "#6a4a2a"); r(wx - 3, 108, 2, 8, "#a8743f"); r(wx + 5, 104, 1, 14, "#8a8a94");
      const kx = W - ((t / 60) % (W + 40)) + 20; r(kx, 124, 18, 5, "#8a5a32"); kr(kx + 3, 130, 3, "#5e3a22"); kr(kx + 15, 130, 3, "#5e3a22"); ov(kx - 8, 124, 6, 3, "#c8b090"); r(kx - 12, 119, 3, 5, "#c8b090"); r(kx - 14, 121, 2, 6, "#a89070"); G = sv; });
  P("mittelalter", (B, R) => { himmel(B, [[0, "#4a7cc8"], [64, "#c8dcf0"]]); berge(B, { basis: 64, amp: 26, fr: .016, s: 171, pal: ["#6a7a8a", "#8a98a8", "#d4dce8"], schnee: 44, dunst: "#c0d4ea", dk: .4 });
      berge(B, { basis: 92, amp: 46, fr: .012, s: 173, pal: ["#4a7a3a", "#5a8a44", "#70a050"], dunst: "#c0d4ea", dk: .05, form: x => Math.exp(-Math.pow((x - 140) / 60, 2)) + .2 }); waldrand(B, "#2e5a2e", 17, .35); boden(B, 104, ["#5a8a3a", "#6a9a44", "#7eae52"], 174, 6); fertig(B); G = B.g;
      const bx = 112, by = 56; r(bx, by, 54, 34, "#a0a0aa"); r(bx, by, 1, 34, "#c0c0c8"); for (let y = by + 2; y < by + 34; y += 4) for (let x = bx + (y % 8 === 0 ? 0 : 3); x < bx + 54; x += 6) r(x, y, 5, 1, "#8a8a94");
      for (let k = 0; k < 9; k++) r(bx + k * 6, by - 4, 4, 4, "#a0a0aa"); for (const [tx, h] of [[bx - 8, 46], [bx + 50, 58]]){ r(tx, by + 34 - h, 14, h, "#9898a2"); r(tx, by + 34 - h, 1, h, "#b8b8c0"); r(tx + 13, by + 34 - h, 1, h, "#7a7a84"); for (let k = 0; k < 4; k++) r(tx + k * 4, by + 30 - h, 3, 4, "#9898a2"); r(tx + 5, by + 44 - h, 3, 6, "#2a2a32"); }
      for (let k = 0; k < 10; k++){ const w = 16 - k * 1.6; r(bx + 57 - w / 2 + 7, by + 34 - 58 - 4 - k, w, 1, k % 2 ? "#3e5a8a" : "#2e4a7a"); } r(bx + 20, by + 16, 12, 18, "#3a2a1a"); for (let k = 0; k < 6; k++) r(bx + 20 + k * 2, by + 16, 1, 18, "#5a3a22");
      for (let x = bx - 20; x < bx + 80; x++) r(x, by + 34, 1, 2, "#6a8a4a");
      for (let k = 0; k < 4; k++) haus(16 + k * 22, 134 - (k % 2) * 4, 16, 12, { wand: "#f0e0c0", dach: "#6a4228", fach: 1, kamin: k % 2 === 0, rauch: R }); for (let k = 0; k < 3; k++) haus(192 + k * 22, 136, 16, 12, { wand: "#e8d8b8", dach: "#8a4a2a", fach: 1 }); },
    (g, t, F) => { wolkenVorne(g, t, [[50, 18, .9, .003], [200, 30, .7, .004]]); rauchVorne(g, t, F.rauch); const sv = G; G = g; const f = Math.floor(t / 300) % 3; r(171, -6 + 0, 1, 1, "#000"); r(179, 2, 1, 10, "#5e3a22"); r(180, 2, 10, 6, "#d83a2e"); r(180 + 10, 3 + (f === 1 ? 1 : 0), 2, 4, "#c82a1e"); r(183, 4, 4, 2, "#f8f8f8");
      const rx = (t / 50) % (W + 40) - 20, st = Math.floor(t / 180) % 2; ov(rx, 128, 9, 4, "#f0ece4"); r(rx + 7, 120, 4, 7, "#f0ece4"); r(rx + 9, 119, 3, 3, "#f0ece4"); r(rx + 11, 120, 1, 1, "#101010"); for (const [dx, o] of [[-6, st], [-3, 1 - st], [3, st], [6, 1 - st]]) r(rx + dx, 131 + o, 1, 5, "#d8d4cc");
      r(rx - 2, 117, 5, 8, "#3e6ab0"); r(rx - 1, 113, 3, 4, "#e0b088"); r(rx - 2, 111, 5, 2, "#a8a8b0"); r(rx + 3, 112, 1, 12, "#8a5a32"); r(rx + 4, 112, 3, 2, "#f0c040"); G = sv; });

  /* Unterwasser */
  function unterwasser(B, oben, unten, s, licht = .5){ himmel(B, [[0, oben], [H, unten]]);
    for (let y = 0; y < H * .6; y++) for (let x = 0; x < W; x++){ const c = Math.abs(Math.sin(fbm(x * .04, y * .06, s, 3) * 12)); if (c < .08 * licht * (1 - y / (H * .6)) * 4) setz(B, x, y, mix(hol(B, x, y), [220, 250, 255], .25)); } }
  function grund(B, y0, pal, s, amp = 6){ const P2 = pal.map(hex); for (let x = 0; x < W; x++){ const yy = y0 + Math.round((fbm(x * .03, 0, s, 3) - .5) * amp * 2); for (let y = yy; y < H; y++){ const v = .5 + Math.sin((x + y * 3) / 5) * .12 + (fbm(x * .1, y * .2, s + 1, 3) - .5) * .5 - (y - yy) / 80; setz(B, x, y, stufe(P2, v, x, y)); } B.top[x] = Math.min(B.top[x], yy); } }
  function strahlenVorne(g, t, f = "#e8f8ff"){ g.save(); g.globalAlpha = .07; g.fillStyle = f; for (let k = 0; k < 5; k++){ const x = 20 + k * 52 + Math.sin(t / 3000 + k) * 12; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, 0); g.lineTo(x + 46, H); g.lineTo(x + 18, H); g.fill(); } g.restore(); }
  function blasenVorne(g, t, n = 12){ const sv = G; G = g; for (let k = 0; k < n; k++){ const x = (hsh(k, 1, 9) * W) + Math.sin(t / 500 + k) * 3, y = H - ((t / (14 + k % 5) + k * 37) % (H + 10)); G.globalAlpha = .55; r(x, y, 2, 2, "#e0f4ff"); r(x, y, 1, 1, "#ffffff"); } G.globalAlpha = 1; G = sv; }
  function schwarm(g, t, n, y0, f, sp = 30){ for (let k = 0; k < n; k++){ const dir = k % 3 === 0 ? -1 : 1, x = ((hsh(k, 4, 2) * W + t / (sp + k * 3) * dir) % (W + 30) + W + 30) % (W + 30) - 15; fisch(g, x, y0 + (k * 11) % 40 + Math.sin(t / 600 + k) * 2, Array.isArray(f) ? f[k % f.length] : f, dir, k % 4 === 0 ? 1.3 : .9); } }
  P("bodensee", B => { unterwasser(B, "#5aa0a8", "#14404a", 191, .8); grund(B, 124, ["#3a4a2a", "#5a6a3a", "#7a8448", "#9a9a5a"], 191, 5); fertig(B); G = B.g;
      for (let k = 0; k < 26; k++){ const x = (k * 37) % W, h = 10 + (k * 7) % 22; for (let y = 0; y < h; y++) r(x + Math.round(Math.sin(y / 5 + k) * 1.5), 126 - y, 1, 1, y % 4 ? "#4a7a3a" : "#6a9a4a"); }
      fels(36, 130, 18, 10, "grau", 31); fels(196, 132, 22, 12, "grau", 33); fels(120, 134, 10, 6, "grau", 35); },
    (g, t) => { strahlenVorne(g, t); schwarm(g, t, 5, 40, ["#a8b8a0", "#c8b878", "#90a090"], 36); blasenVorne(g, t, 8);
      const sv = G; G = g; const hx = 60 + ((t / 70) % 160), hy = 96; ov(hx, hy, 12, 3, "#6a7a4a"); r(hx - 10, hy - 1, 22, 1, "#8a9a5a"); r(hx + 10, hy - 1, 3, 1, "#101010"); r(hx - 14, hy - 3, 3, 6, "#5a6a3a"); for (let k = 0; k < 4; k++) r(hx - 6 + k * 4, hy - 3, 1, 1, "#3a4a2a"); G = sv; });
  P("riff", B => { unterwasser(B, "#40c8e8", "#0e5a8a", 201, 1); grund(B, 126, ["#c8b080", "#e0cc98", "#f0e0b0", "#fff0c8"], 201, 4); fertig(B); G = B.g;
      for (const [x, h, f, art] of [[16, 34, "#e86a8a", 0], [44, 22, "#f0a040", 1], [86, 40, "#a87ae8", 0], [174, 30, "#e86a8a", 1], [216, 36, "#f0c040", 0], [240, 20, "#6ad8a0", 1]]){
        const F = hex(f), L = css(mix(F, [255, 255, 255], .3)), D = css(mix(F, [0, 0, 0], .25));
        if (art === 0){ for (let k = 0; k < h; k += 2){ const sw = Math.round(Math.sin(k / 5) * 3); r(x + sw, 128 - k, 3, 2, f); r(x + sw, 128 - k, 1, 2, L); } for (const [bx, by, l] of [[-7, -h / 2, 6], [3, -h * .7, 7], [-5, -h * .85, 4]]){ r(x + bx, 128 + by, l, 2, f); r(x + bx, 128 + by - 3, 2, 3, f); } }
        else { for (let k = 0; k < 7; k++){ ov(x, 126 - k * 2, h / 2 - k * 1.5, 2, k % 2 ? D : f); } for (let k = 0; k < 6; k++) r(x - h / 3 + k * 3, 124 - (k % 2) * 6, 1, 1, L); } }
      fels(120, 132, 16, 8, "sand", 207); for (let k = 0; k < 8; k++) r(130 + k * 12, 136 + (k % 2) * 3, 3, 2, "#f8d8c8"); },
    (g, t) => { strahlenVorne(g, t); const sv = G; G = g; const ax = 140;
      for (let k = 0; k < 11; k++){ const w = Math.sin(t / 340 + k * .6) * 3; li(ax - 9 + k * 2, 128, ax - 9 + k * 2 + w, 110 - (k % 3) * 2, k % 2 ? "#f08ac0" : "#f8a8d0"); r(ax - 10 + k * 2 + w, 108 - (k % 3) * 2, 2, 2, "#ffd0e8"); } ov(ax, 129, 11, 2, "#c84a8a");
      for (let k = 0; k < 2; k++){ const cx = ax - 4 + k * 8 + Math.round(Math.sin(t / 600 + k * 2) * 8), cy = 110 + k * 5; fisch(g, cx, cy, "#f07818", k ? -1 : 1, 1); G = g; r(cx - 1, cy - 2, 1, 5, "#ffffff"); r(cx + 2, cy - 2, 1, 4, "#ffffff"); G = sv; G = g; }
      G = sv; schwarm(g, t, 9, 26, ["#f0d040", "#4a9ad8", "#e84a4a", "#6ad8f0"], 26); blasenVorne(g, t, 10);
      const sx = 40 + ((t / 90) % 180), sy = 60 + Math.sin(t / 1200) * 6; G = g; ov(sx, sy, 9, 5, "#6a8a4a"); ov(sx, sy - 1, 7, 4, "#8aa85a"); for (const [dx, dy] of [[-3, -2], [2, -2], [0, 1]]) ov(sx + dx, sy + dy, 2, 1, "#5a7a3a"); r(sx + 9, sy - 1, 4, 3, "#8a9a6a"); r(sx + 12, sy - 1, 1, 1, "#101010"); r(sx - 4, sy + 4, 4, 2, "#7a9a5a"); r(sx + 3, sy + 4, 4, 2, "#7a9a5a"); G = sv; });
  P("kelp", B => { unterwasser(B, "#3a9a8a", "#0e3a34", 211, .7); grund(B, 128, ["#4a3a2a", "#5a4a32", "#6e5a3a"], 211, 4); fertig(B); G = B.g; fels(30, 134, 18, 10, "dunkel", 211); fels(208, 136, 20, 11, "dunkel", 213); for (let k = 0; k < 7; k++){ kr(50 + k * 28, 134 + (k % 2) * 3, 3, "#3a1a4a"); for (let s = 0; s < 8; s++){ const w = s / 8 * Math.PI * 2; r(50 + k * 28 + Math.cos(w) * 4, 134 + (k % 2) * 3 + Math.sin(w) * 4, 1, 1, "#5a2a6a"); } } },
    (g, t) => { const sv = G; G = g; for (let k = 0; k < 14; k++){ const x = 8 + k * 19 + (k % 2) * 5, top = 8 + (k % 4) * 10, far = k % 3 === 0;
        for (let y = 130; y > top; y -= 2){ const sw = Math.round(Math.sin(t / 1000 + y / 16 + k) * (3 + (130 - y) / 30)); r(x + sw, y, 2, 2, far ? "#4a6a2a" : "#6a8a2a"); if (y % 10 === 0){ r(x + sw + 2, y - 1, 5, 3, far ? "#5a7a32" : "#8aa83a"); r(x + sw + 3, y - 1, 3, 1, "#a8c04a"); } if (y % 22 === 0) kr(x + sw - 1, y, 1, "#c8b040"); } }
      strahlenVorne(g, t, "#e0ffe8"); const ox = 120 + Math.round(Math.sin(t / 2600) * 30), oy = 22 + Math.sin(t / 900) * 2; ov(ox, oy, 11, 3, "#6a4a32"); ov(ox, oy - 1, 9, 2, "#8a6a4a"); kr(ox + 10, oy - 2, 4, "#8a6a4a"); kr(ox + 10, oy - 1, 2, "#c8b090"); r(ox + 11, oy - 3, 1, 1, "#101010"); r(ox - 3, oy - 3, 4, 2, "#c8b090"); r(ox + 2, oy - 4, 3, 2, "#c8b090");
      G = sv; schwarm(g, t, 4, 50, "#d8c860", 40); blasenVorne(g, t, 8); });
  P("tiefsee", B => { himmel(B, [[0, "#0a1e3a"], [H, "#02060e"]]); grund(B, 130, ["#14141c", "#1e1e28", "#2a2a36"], 221, 5); fertig(B); G = B.g; fels(26, 136, 22, 12, "dunkel", 221); fels(196, 136, 26, 14, "dunkel", 223); for (let k = 0; k < 6; k++){ r(90 + k * 6, 132, 2, 8, "#3a3440"); r(90 + k * 6, 130 - (k % 2) * 3, 2, 2, "#c83a5a"); } },
    (g, t) => { const sv = G; G = g; for (let k = 0; k < 40; k++){ const x = hsh(k, 1, 7) * W, y = (hsh(k, 2, 7) * H + t / (80 + k)) % H; G.globalAlpha = .3 + .4 * (Math.floor(t / 400 + k) % 3 === 0); r(x, y, 1, 1, "#9ae8f8"); } G.globalAlpha = 1;
      const ax = 128 + Math.round(Math.sin(t / 3200) * 40), ay = 82 + Math.sin(t / 1100) * 4, dir = Math.cos(t / 3200) > 0 ? 1 : -1; G.save(); if (dir < 0){ G.translate(ax * 2, 0); G.scale(-1, 1); }
      ov(ax, ay, 14, 9, "#1e1e2e"); ov(ax - 2, ay - 2, 10, 5, "#2a2a3e"); r(ax + 5, ay + 2, 10, 3, "#0a0a12"); for (let k = 0; k < 5; k++){ r(ax + 6 + k * 2, ay + 1, 1, 2, "#e8e8f0"); r(ax + 7 + k * 2, ay + 4, 1, 2, "#e8e8f0"); } kr(ax + 6, ay - 3, 2, "#c8d0d8"); r(ax + 6, ay - 3, 1, 1, "#101010"); r(ax - 16, ay - 4, 4, 8, "#1e1e2e");
      li(ax + 2, ay - 9, ax + 8, ay - 18, "#3a3a52"); li(ax + 8, ay - 18, ax + 14, ay - 16, "#3a3a52"); const gl = 3 + (Math.floor(t / 300) % 2); G.globalAlpha = .35; kr(ax + 15, ay - 15, gl + 4, "#80fff0"); G.globalAlpha = 1; kr(ax + 15, ay - 15, gl, "#c8fff8"); G.restore();
      const qx = 60 + Math.sin(t / 1800) * 20, qy = 40 + Math.sin(t / 900) * 6; G.globalAlpha = .7; ov(qx, qy, 6, 4, "#c870e8"); for (let k = 0; k < 5; k++) li(qx - 4 + k * 2, qy + 3, qx - 4 + k * 2 + Math.sin(t / 300 + k) * 2, qy + 12, "#a850d0"); G.globalAlpha = 1; G = sv; });
  P("eismeer", B => { unterwasser(B, "#7ab0d8", "#183c64", 231, .6); for (let x = 0; x < W; x++){ const h = 12 + Math.round(fbm(x * .05, 0, 232, 3) * 10); for (let y = 0; y < h; y++) setz(B, x, y, y > h - 2 ? [170, 200, 225] : y > h - 5 ? [210, 228, 242] : [236, 244, 250]); } for (let x = 56; x < 82; x++) for (let y = 0; y < 26; y++) setz(B, x, y, mix([122, 176, 216], [90, 150, 200], y / 26));
      grund(B, 132, ["#3a4a5a", "#4a5a6a", "#5a6a7a"], 233, 4); fertig(B); G = B.g; fels(40, 138, 16, 8, "grau", 231); fels(200, 138, 20, 10, "grau", 233); },
    (g, t) => { strahlenVorne(g, t, "#f0ffff"); const sv = G; G = g; const nx = ((t / 45) % (W + 80)) - 40, ny = 62 + Math.sin(t / 900) * 3;
      ov(nx, ny, 18, 6, "#7a8494"); ov(nx - 2, ny - 2, 14, 3, "#a0aab8"); for (let k = 0; k < 6; k++) r(nx - 12 + k * 4, ny - 3 + (k % 2), 2, 1, "#5a6474"); for (let k = 0; k < 26; k++) r(nx + 16 + k, ny - 2 - k * .12, 1, 1, k % 3 ? "#f0ece0" : "#d8d4c8"); r(nx + 10, ny - 2, 1, 1, "#101010"); r(nx - 20, ny - 5, 4, 10, "#7a8494"); r(nx - 2, ny + 5, 6, 2, "#6a7484");
      const rx = 186 + Math.round(Math.sin(t / 1800) * 20), ry = 100 + Math.sin(t / 700) * 3; ov(rx, ry, 11, 4, "#5a5a68"); ov(rx - 1, ry - 1, 9, 2, "#7a7a88"); kr(rx + 11, ry - 1, 3, "#6a6a78"); r(rx + 12, ry - 2, 1, 1, "#101010"); r(rx - 13, ry - 2, 3, 5, "#5a5a68");
      for (let k = 0; k < 40; k++){ const x = (hsh(k, 1, 8) * W + t / 25) % W, y = 100 + hsh(k, 2, 8) * 40 + Math.sin(t / 400 + k) * 2; r(x, y, 1, 1, "#f8b0a0"); } G = sv; blasenVorne(g, t, 6); });
  P("wrack", B => { unterwasser(B, "#3a7a9a", "#0a2a3e", 241, .7); grund(B, 126, ["#5a4e3a", "#6e6046", "#827254"], 241, 5); fertig(B); G = B.g;
      G.save(); G.translate(132, 120); G.rotate(-.16); for (let y = -16; y < 6; y++){ const w = 64 - Math.max(0, y + 2) * 1.5; r(-w, y, w * 2, 1, y < -12 ? "#7a5a3a" : y % 3 === 0 ? "#4a3220" : "#5a3e26"); } for (let k = 0; k < 7; k++){ kr(-48 + k * 15, -8, 2, "#2a1a10"); kr(-48 + k * 15, -8, 1, "#101820"); }
      r(-10, -58, 4, 44, "#4a2e1a"); r(-10, -58, 1, 44, "#6a4228"); r(-28, -48, 40, 3, "#4a2e1a"); for (let k = 0; k < 8; k++) li(-26 + k * 5, -45, -26 + k * 5 + 2, -30 + (k % 3) * 4, "#6a5a4a"); r(30, -26, 16, 12, "#5a3e26"); r(32, -24, 4, 4, "#101820"); r(38, -24, 4, 4, "#101820"); G.restore();
      for (let k = 0; k < 14; k++) r(76 + k * 9, 108 + (k % 3) * 2 + Math.round(k * .5), 3, 3, ["#e86a8a", "#f0a040", "#a87ae8", "#6ad8a0"][k % 4]); kr(190, 116, 6, "#a8863a"); kr(189, 115, 4, "#c8a650"); r(188, 108, 4, 3, "#8a6a2a"); r(189, 121, 2, 2, "#6a4a1a"); },
    (g, t) => { strahlenVorne(g, t); schwarm(g, t, 7, 30, ["#a8c0c8", "#c8d8e0", "#90a8b8"], 34); blasenVorne(g, t, 10); const sv = G; G = g;
      const kx = 60 + Math.round(Math.sin(t / 2400) * 10), ky = 132; for (let k = 0; k < 8; k++){ const w = Math.sin(t / 400 + k) * 2; li(kx, ky, kx - 10 + k * 3 + w, ky - 10 - (k % 3) * 2, "#c86a3a"); } ov(kx, ky - 2, 5, 4, "#d87a4a"); r(kx - 2, ky - 4, 1, 1, "#101010"); r(kx + 2, ky - 4, 1, 1, "#101010"); G = sv; });

  /* ---------- Cache und Schnittstelle ---------- */
  const fertigC = {};
  function szene(id){ return fertigC[id] ||= (() => { const s = SZ[id]; if (!s) return null; const B = Bild(), rauch = []; G = B.g; s.hinten(B, rauch); if (!B._fertig) fertig; return { c: B.c, rauch, vorne: s.vorne }; })(); }
  function zeichne(g, id, t){ const s = szene(id); if (!s) return false; g.drawImage(s.c, 0, 0); s.vorne(g, t, s); return true; }
  function bildUrl(id, w = 96, h = 54){ const s = szene(id); if (!s) return ""; const [c, g] = I().leinwand(w, h); g.imageSmoothingEnabled = false; g.drawImage(s.c, 0, 0, w, h); return c.toDataURL(); }

  /* ---------- Reise-Hintergründe (Unterwegs) ---------- */
  const reiseC = {};
  function reiseHinten(art){ return reiseC[art] ||= (() => { const B = Bild();
    if (art === "hafen"){ himmel(B, [[0, "#4a94dc"], [78, "#c4e4f8"]]); berge(B, { basis: 80, amp: 5, fr: .02, s: 301, pal: ["#88a8c4", "#a0bcd4"], flach: 1 }); meer(B, 80, "#3a78c0", "#14407c", 301); }
    else if (art === "luft"){ himmel(B, [[0, "#3a7cd0"], [100, "#c4e0f6"], [H, "#e0f0fa"]]); }
    else if (art === "zeit"){ himmel(B, [[0, "#14082a"], [H, "#2a1450"]]); sterne(B, 120, 5); }
    else { himmel(B, [[0, "#6ab4e0"], [30, "#2e7ab0"], [H, "#0a2a48"]]); }
    fertig(B); return B.c; })(); }
  /* Parallax-Streifen fürs Luftschiff (doppelt breit, wird geschoben) */
  const streifenC = {};
  function streifen(k){ return streifenC[k] ||= (() => { const [c, g] = I().leinwand(W * 2, H), img = g.createImageData(W * 2, H), D = img.data;
    const pal = [["#8a96aa", "#a8b2c4", "#e8eef6"], ["#4a7a4a", "#5a8e52", "#70a45e"], ["#3a6a3a", "#4a7e44", "#5e9450"], ["#2e5a30", "#3a6c3a", "#4e8048"]][k], P2 = pal.map(hex), basis = [70, 96, 118, 140][k], amp = [36, 22, 18, 16][k];
    for (let x = 0; x < W * 2; x++){ const h = Math.round(basis - amp * fbm((x % (W * 2)) * .015 + k * 5, 0, 320 + k, 4)); for (let y = Math.max(0, h); y < H; y++){ const v = .6 - (y - h) / 90 + (fbm(x * .12, y * .1, 330 + k, 3) - .5) * .4, col = (k === 0 && y < h + 8) ? [244, 248, 252] : stufe(P2, v, x, y), i = (y * W * 2 + x) * 4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255; } }
    g.putImageData(img, 0, 0); if (k >= 1) for (let x = 6; x < W * 2; x += 22){ G = g; const y = Math.round(basis - amp * fbm(x * .015 + k * 5, 0, 320 + k, 4)) + 4 + (x % 3); if (k === 3 && x % 44 === 6) haus(x, y + 6, 10, 7, { wand: "#f0e4c8", dach: "#a83a2e" }); else tanne(x, y + 4, .5 + k * .1, ["", "#3a6a3a", "#2e5a30", "#24482a"][k]); }
    return c; })(); }
  function reise(g, art, t, p, z, fahrzeug){
    g.drawImage(reiseHinten(art), 0, 0); const sv = G; G = g;
    if (art === "hafen"){ const ix = 280 - p * 90, is = .3 + p * .7; ov(ix, 80, 26 * is, 5 * is, "#4a8a4a"); ov(ix - 4 * is, 78, 14 * is, 4 * is, "#6aa85a"); for (let k = 0; k < 3; k++) r(ix - 10 * is + k * 8 * is, 74 - 4 * is, 1, 5 * is, "#3a6a3a");
      wellenVorne(g, t * 2.5, 82, "#e0f0ff", 34); wolkenVorne(g, -t * 1.5, [[60, 22, 1, .02], [200, 36, .8, .03]]); G = g; moewen(g, t, 3); G = g; fahrzeug(g, 96 + p * 20, 108, t); for (let k = 0; k < 4; k++){ const q = ((t / 300 + k / 4) % 1); G.globalAlpha = 1 - q; r(80 + p * 20 - q * 20, 108 + (k % 2), 3, 1, "#ffffff"); } G.globalAlpha = 1; }
    else if (art === "luft"){ for (let k = 0; k < 4; k++){ const sp = [.008, .02, .04, .07][k], off = (t * sp) % (W * 2); g.drawImage(streifen(k), -off, 0); g.drawImage(streifen(k), W * 2 - off, 0); if (k === 0) wolkenVorne(g, t, [[0, 30, 1, .012], [140, 50, .8, .016], [260, 20, 1.2, .01]]); }
      G = g; fahrzeug(g, 128, 54, t); wolkenVorne(g, t, [[80, 100, 1.4, .09], [300, 80, 1.1, .08]]); }
    else if (art === "zeit"){ for (let k = 14; k > 0; k--){ const rr = ((k * 13 + t / 5) % 190); G.globalAlpha = .55 + .45 * (rr / 190); kr(128, 72, Math.round(rr), ["#2a1450", "#4a2a80", "#6a3ab0", "#8a5ad0", "#3a1a6a", "#1e0e3a", "#5a3aa0"][k % 7]); } G.globalAlpha = 1;
      for (let k = 0; k < 30; k++){ const w = hsh(k, 1, 4) * Math.PI * 2, d = ((t / 6 + hsh(k, 2, 4) * 160) % 160); r(128 + Math.cos(w) * d, 72 + Math.sin(w) * d * .7, 1 + (d > 100 ? 1 : 0), 1, "#e8d8ff"); }
      fahrzeug(g, 128, 72, t); }
    else { const tief = p; G.globalAlpha = tief * .7; r(0, 0, W, H, "#020a18"); G.globalAlpha = 1; if (p < .25){ const q = 1 - p / .25; r(0, 0, W, Math.round(16 * q), "#9ad4f4"); for (let x = 0; x < W; x += 4) r(x, Math.round(16 * q), 3, 1, "#e0f4ff"); }
      strahlenVorne(g, t); blasenVorne(g, t, 24); for (let k = 0; k < 8; k++){ const x = (k * 37 + t / 6) % W, y = (k * 23 + t / 3) % H; G.globalAlpha = .3; r(x, y, 1, 4, "#ffffff"); } G.globalAlpha = 1; schwarm(g, t, 4, 90, "#7aa0b8", 20); G = g; fahrzeug(g, 128, 60 + Math.sin(t / 500) * 3, t);
      for (let k = 0; k < 6; k++){ const q = ((t / 400 + k / 6) % 1); G.globalAlpha = 1 - q; kr(100 - q * 30, 60 - q * 20 + k, 1 + Math.round(q * 2), "#e0f4ff"); } G.globalAlpha = 1; }
    G = sv; }

  window.ReiseBild = { szene, zeichne, bildUrl, reise, hat: id => !!SZ[id] };
})();
