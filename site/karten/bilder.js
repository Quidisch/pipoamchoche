/* Eigene Fineliner-Zeichnungen für jede Karte von «Fünf Reiche» (schwarze Linien, sanfte Farbe, leicht zittrig).
   bild(id) gibt ein SVG (200×140) zurück. Hintergrund nach Reich, dazu das Motiv der Karte. */

const L = 'stroke="#1d1a17" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const P = (d, f = "none", w) => `<path d="${d}" fill="${f}" ${w ? L.replace("2.2", w) : L}/>`;
const E = (x, y, rx, ry, f = "none", w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${w ? L.replace("2.2", w) : L}/>`;
const C = (x, y, r, f = "none", w) => E(x, y, r, r, f, w);
const auge = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1a17"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
const g = (inhalt, x = 0, y = 0, s = 1, spiegel = false) => `<g transform="translate(${x} ${y}) scale(${spiegel ? -s : s} ${s})">${inhalt}</g>`;

/* ---------- Hintergründe der fünf Reiche ---------- */
const HG = {
  G: () => `<rect width="200" height="140" fill="#f6c9a0"/><rect width="200" height="70" fill="#f3a978" opacity=".55"/>
    ${P("M0 104 L46 60 L62 70 L78 48 L92 44 L104 52 L126 78 L200 96 V140 H0Z", "#c98863", "1.6")}
    ${P("M84 46 q4 -14 -2 -24 M94 44 q6 -12 2 -26", "none", "1.4")}${P("M0 118 Q60 108 200 120 V140 H0Z", "#9c5b43", "1.6")}`,
  F: () => `<rect width="200" height="140" fill="#cfe3ee"/>${P("M0 78 L40 50 L64 64 L96 36 L132 62 L160 48 L200 72 V90 H0Z", "#a7c3d4", "1.6")}
    ${P("M118 46 l10 8 M96 36 l-6 10 l8 -2", "none", "1.4")}${P("M0 88 H200 V140 H0Z", "#7fb0cc", "1.6")}
    ${P("M12 104 q8 -5 16 0 t16 0 M120 118 q8 -5 16 0 t16 0 M60 128 q8 -5 16 0", "none", "1.4")}`,
  W: () => `<rect width="200" height="140" fill="#dcebc7"/>${P("M0 100 Q50 84 100 96 T200 92 V140 H0Z", "#9fc27e", "1.6")}
    ${[14, 40, 168, 190].map((x, i) => P(`M${x} ${100 - i % 2 * 4} V${72 - i % 2 * 6} M${x - 12} ${86 - i % 2 * 4} L${x} ${56 - i % 2 * 8} L${x + 12} ${86 - i % 2 * 4}Z`, "#6d9a5a", "1.5")).join("")}
    ${P("M0 120 Q80 112 200 122 V140 H0Z", "#7aa15e", "1.6")}`,
  L: () => `<rect width="200" height="140" fill="#fbf0c8"/>${C(160, 30, 15, "#f7d562", "1.6")}
    ${P("M160 8 v-6 M182 30 h6 M176 14 l5 -5 M144 14 l-5 -5", "none", "1.4")}
    ${P("M0 96 L34 66 L52 76 L80 50 L108 76 L134 62 L200 98 V140 H0Z", "#e6e2d6", "1.6")}${P("M80 50 L72 62 L82 60 L88 64 Z", "#fff", "1.2")}
    ${P("M0 104 Q100 92 200 106 V140 H0Z", "#b9d68a", "1.6")}`,
  S: () => `<rect width="200" height="140" fill="#cfc5d6"/>${C(40, 30, 12, "#f2ecd8", "1.6")}${C(46, 26, 10, "#cfc5d6", "0")}
    ${P("M0 96 Q40 88 70 96 T140 92 T200 96 V140 H0Z", "#7f7290", "1.6")}
    ${P("M150 96 V60 M150 70 l-10 -8 M150 76 l12 -10 M24 96 v-18 M20 82 l4 -6 l4 6", "none", "1.6")}
    ${P("M10 118 q10 -4 20 0 M120 124 q10 -4 20 0 M160 112 q8 -3 16 0", "none", "1.3")}`,
  N: () => `<rect width="200" height="140" fill="#e9e3da"/>${P("M0 100 H200 V140 H0Z", "#c9bfb1", "1.6")}${P("M20 110 h30 M120 122 h44", "none", "1.3")}`
};

/* ---------- Bausteine für Tiere ---------- */
function vierbeiner(o){
  const f = o.farbe || "#b07a52", s = o.s || 1, lang = o.beine === "lang" ? 1.6 : o.beine === "kurz" ? 0.6 : 1;
  const bw = o.breit || 34, bh = o.hoch || 18, by = 0, kx = bw - 4, ky = -bh * 0.9;
  let t = "";
  if (o.schwanz === "buschig") t += P(`M${-bw + 4} ${by - 4} q-22 -6 -26 -26 q16 2 22 18`, o.schwanzFarbe || f);
  else if (o.schwanz === "duenn") t += P(`M${-bw + 3} ${by - 4} q-14 -4 -16 -18`);
  else if (o.schwanz === "flamme") t += P(`M${-bw + 4} ${by - 4} q-14 -4 -14 -18 q6 6 8 0 q4 8 10 4`, "#f39a4a");
  else if (o.schwanz === "kurz") t += P(`M${-bw + 3} ${by - 6} l-7 -4`);
  const bein = (x) => P(`M${x} ${by + bh * 0.6} v${14 * lang}`, "none", "3.2");
  t += bein(-bw * 0.6) + bein(-bw * 0.3) + bein(bw * 0.35) + bein(bw * 0.62);
  t += E(0, by, bw, bh, f);
  if (o.muster === "streifen") t += P(`M-10 ${by - bh + 3} v10 M0 ${by - bh} v12 M10 ${by - bh + 3} v10`, "none", "1.6");
  if (o.muster === "punkte") t += [[-12, -4], [4, -8], [14, 2], [-2, 6]].map(([x, y]) => C(x, y, 2.4, "#1d1a17", "0")).join("");
  if (o.muster === "glut") t += P(`M-14 ${by - 2} l6 -6 l4 6 l6 -8 M4 ${by + 6} l6 -5 l5 5`, "none", "1.6");
  if (o.ruecken) t += o.ruecken;
  /* Kopf */
  const kopfR = o.kopfR || 13;
  if (o.ohren === "spitz") t += P(`M${kx - 6} ${ky - kopfR + 4} l-2 -12 l9 7 M${kx + 6} ${ky - kopfR + 3} l4 -12 l4 11`, f);
  if (o.ohren === "rund") t += C(kx - 8, ky - kopfR + 2, 5, f) + C(kx + 8, ky - kopfR + 2, 5, f);
  if (o.ohren === "lang") t += E(kx - 5, ky - kopfR - 8, 4, 10, f) + E(kx + 6, ky - kopfR - 7, 4, 10, f);
  if (o.hoerner === "bock") t += P(`M${kx - 3} ${ky - kopfR + 2} q-14 -16 -24 -4 M${kx + 4} ${ky - kopfR + 2} q-6 -20 -18 -14`, "none", "3");
  if (o.hoerner === "hirsch") t += P(`M${kx - 4} ${ky - kopfR + 2} l-6 -18 M${kx - 7} ${ky - kopfR - 8} l-8 -4 M${kx - 9} ${ky - kopfR - 14} l4 -8 M${kx + 5} ${ky - kopfR + 2} l6 -18 M${kx + 8} ${ky - kopfR - 8} l8 -4 M${kx + 10} ${ky - kopfR - 14} l-3 -8`, "none", "2.6");
  if (o.hoerner === "elch") t += P(`M${kx - 4} ${ky - kopfR + 2} q-16 -4 -20 -18 q4 6 10 2 q-2 6 6 4 M${kx + 5} ${ky - kopfR + 2} q16 -4 20 -18 q-4 6 -10 2 q2 6 -6 4`, "#e8dcc3");
  if (o.hoerner === "kuh") t += P(`M${kx - 8} ${ky - kopfR + 4} q-8 -2 -8 -10 M${kx + 8} ${ky - kopfR + 4} q8 -2 8 -10`, "none", "2.6");
  t += C(kx, ky, kopfR, f);
  if (o.schnauze !== false) t += o.schnauze === "lang" ? P(`M${kx + kopfR - 4} ${ky - 2} q14 2 14 8 q-8 4 -16 2`, f) : E(kx + kopfR * 0.55, ky + kopfR * 0.35, kopfR * 0.5, kopfR * 0.36, o.schnauzeFarbe || "#efe2cf");
  t += `<circle cx="${kx + kopfR * (o.schnauze === "lang" ? 1.25 : 0.9)}" cy="${ky + kopfR * 0.18}" r="2" fill="#1d1a17"/>`;
  t += auge(kx + 2, ky - 3, 2.6);
  if (o.extra) t += o.extra;
  return g(t, o.x, o.y, s, o.spiegel);
}
function vogel(o){
  const f = o.farbe || "#8aa5b8", s = o.s || 1;
  let t = "";
  if (o.fluegel === "offen") t += P("M-6 -6 Q-40 -40 -58 -18 Q-36 -16 -24 4 Z", o.fluegelFarbe || f) + P("M6 -6 Q34 -44 56 -24 Q34 -18 22 4Z", o.fluegelFarbe || f)
    + P("M-44 -24 l8 8 M-34 -30 l6 10 M40 -30 l-6 10 M30 -34 l-4 12", "none", "1.4");
  if (o.schwanz !== false) t += P("M-14 10 l-18 10 l4 -8 l-8 2 l14 -10", f);
  t += E(0, 0, 18, 15, f);
  if (o.brust) t += E(4, 4, 10, 9, o.brust, "1.4");
  if (o.fluegel !== "offen") t += P("M-12 -4 q8 14 22 8", "none", "1.8");
  t += C(10, -16, 11, f);
  if (o.ohrbueschel) t += P("M2 -24 l-4 -10 l8 6 M16 -26 l4 -10 l2 10", f);
  t += o.schnabel === "haken" ? P("M19 -18 q8 0 8 6 q-4 -2 -8 0Z", "#f2c14e") : o.schnabel === "lang" ? P("M20 -17 l26 4 l-26 2Z", "#f2c14e") : P("M20 -18 l9 3 l-9 3Z", "#f2c14e");
  t += auge(o.eule ? 6 : 13, -18, 2.6) + (o.eule ? auge(15, -18, 2.6) : "");
  if (o.beine !== false) t += P("M-4 14 v10 l-4 3 M-4 24 l3 3 M6 14 v10 l-4 3 M6 24 l3 3", "none", "1.8");
  if (o.extra) t += o.extra;
  return g(t, o.x, o.y, s, o.spiegel);
}
function figur(o){
  const f = o.farbe || "#7d6aa0", s = o.s || 1, haut = "#f1d3b6";
  let t = "";
  if (o.umhang) t += P("M-20 -26 Q-34 20 -28 40 H28 Q34 20 20 -26Z", o.umhang);
  t += P("M-16 -24 Q-24 16 -22 40 H22 Q24 16 16 -24 Q0 -32 -16 -24Z", f);
  if (o.guertel) t += P("M-19 6 Q0 12 19 6", "none", "2.6");
  t += C(0, -36, 11, haut);
  if (o.haar) t += P("M-11 -38 Q-12 -52 0 -50 Q12 -52 11 -38 Q4 -44 -11 -38Z", o.haar);
  if (o.hut === "spitz") t += P("M-16 -42 H16 L2 -74 Q-2 -60 -16 -42Z", o.hutFarbe || f);
  if (o.hut === "kapuze") t += P("M-14 -30 Q-18 -54 0 -54 Q18 -54 14 -30 Q12 -48 0 -48 Q-12 -48 -14 -30Z", o.hutFarbe || f);
  if (o.hut === "krone") t += P("M-10 -46 l-2 -10 l6 5 l6 -8 l6 8 l6 -5 l-2 10Z", "#f2c14e");
  if (o.hut === "helm") t += P("M-12 -38 Q-12 -52 0 -52 Q12 -52 12 -38 Z", "#c9c4bb") + P("M0 -52 v-8", "none", "2.6");
  if (o.hut === "zipfel") t += P("M-12 -40 Q0 -58 18 -50 Q8 -48 12 -40Z", o.hutFarbe || "#c94a3a");
  t += auge(-4, -36, 1.8) + auge(5, -36, 1.8) + P("M-3 -29 q3 2 6 0", "none", "1.6");
  if (o.bart) t += P("M-8 -30 Q0 -14 8 -30", o.bart);
  t += P("M-16 -14 q-12 10 -10 22 M16 -14 q12 8 12 20", "none", "3");
  if (o.stab) t += P("M30 -40 V40", "none", "3") + (o.stabKopf || C(30, -44, 6, "#f2c14e"));
  if (o.schild) t += P("M-36 -6 Q-36 16 -24 24 Q-12 16 -12 -6 Q-24 -10 -36 -6Z", o.schild);
  if (o.glocke) t += P("M24 6 q0 -12 8 -12 q8 0 8 12 l3 4 h-22z", "#f2c14e") + C(32, 12, 2, "#1d1a17", "0");
  if (o.hammer) t += P("M30 -20 V30", "none", "3") + P("M22 -30 h16 v12 h-16z", "#8f8a84");
  if (o.extra) t += o.extra;
  return g(t, o.x, o.y, s, o.spiegel);
}
const flamme = (x, y, s = 1, f = "#f39a4a") => g(P("M0 0 Q-14 -10 -8 -26 Q-4 -18 0 -20 Q-2 -34 8 -42 Q8 -28 14 -24 Q20 -14 12 0 Z", f) + P("M2 -2 Q-4 -10 0 -18 Q4 -12 7 -10 Q10 -4 6 -2Z", "#f7d562", "1.4"), x, y, s);
const funken = (x, y) => P(`M${x} ${y} l4 -6 M${x + 12} ${y - 10} l2 -7 M${x - 10} ${y - 8} l-3 -6 M${x + 22} ${y} l6 -3`, "none", "1.6");
const welle = (x, y, b = 60) => P(`M${x} ${y} q${b / 6} -8 ${b / 3} 0 t${b / 3} 0 t${b / 3} 0`, "none", "2");
const strahlen = (x, y, r1, r2, n = 10) => P(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `M${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)} L${(x + Math.cos(a) * r2).toFixed(1)} ${(y + Math.sin(a) * r2).toFixed(1)}`; }).join(" "), "none", "2");
const spirale = (x, y, r, f = "none") => P(`M${x} ${y} m-${r} 0 a${r} ${r} 0 1 1 ${r * 2} 0 a${r * .75} ${r * .75} 0 1 1 -${r * 1.5} 0 a${r * .5} ${r * .5} 0 1 1 ${r} 0 a${r * .25} ${r * .25} 0 1 1 -${r * .5} 0`, f);
const baum = (x, y, s = 1, f = "#6d9a5a") => g(P("M-4 0 V-30 H4 V0Z", "#8d6748") + P("M-24 -26 Q-30 -50 -10 -54 Q-6 -72 12 -64 Q30 -62 26 -42 Q34 -24 14 -22 Q0 -16 -24 -26Z", f), x, y, s);
const pilz = (x, y, s = 1, f = "#d4553f") => g(P("M-6 0 Q-8 -14 -5 -20 H5 Q8 -14 6 0Z", "#f3ead8") + P("M-18 -18 Q-16 -36 0 -36 Q16 -36 18 -18Z", f) + C(-7, -27, 2.4, "#fff", "1") + C(6, -24, 2, "#fff", "1"), x, y, s);
const stein = (x, y, rx, ry, f = "#a59d92") => E(x, y, rx, ry, f);

/* ---------- Motive ---------- */
const M = {
  /* Quellen */
  vulkan: () => P("M40 112 L86 40 H114 L160 112Z", "#a8634a") + P("M86 40 q14 10 28 0", "#f39a4a") + P("M96 38 q-10 -18 4 -28 q-2 12 10 8 q-4 -14 8 -20", "none", "1.8") + P("M100 44 l-6 24 l8 12 l-4 20", "none", "2") + flamme(100, 44, 0.5),
  bergsee: () => P("M30 92 L76 34 L100 54 L126 28 L176 92Z", "#bcd3df") + P("M76 34 L66 50 L80 46 Z M126 28 L116 46 L130 42Z", "#fff", "1.4") + E(100, 106, 70, 14, "#6fa7c7") + welle(60, 104, 40) + welle(110, 110, 30),
  wald: () => baum(64, 112, 1.2) + baum(108, 116, 1.4, "#5f8b4c") + baum(150, 112, 1.1, "#7aa35f") + pilz(88, 118, 0.6),
  alpweide: () => P("M20 108 Q100 70 180 108", "#b9d68a") + P("M56 92 h40 v-16 h-40z", "#c9a57a") + P("M50 78 L76 60 L102 78Z", "#9c5b43") + P("M70 92 v-10 h10 v10", "#6b4a35") + strahlen(150, 40, 16, 26, 12) + C(150, 40, 12, "#f7d562"),
  moor: () => E(100, 108, 76, 14, "#5e536d") + P("M50 104 V64 M44 72 l6 -8 l6 8 M140 104 V56 M134 66 l6 -10 l6 10 M150 104 q-4 -20 6 -28", "none", "2.2") + C(100, 64, 5, "#d9f0a8", "1.4") + C(120, 80, 3.5, "#d9f0a8", "1.2") + C(76, 86, 3, "#d9f0a8", "1.2"),
  heissequelle: () => E(100, 104, 60, 16, "#89c0d6") + stein(52, 104, 14, 9) + stein(150, 102, 16, 10) + P("M84 92 q-8 -14 2 -26 q8 -10 0 -22 M104 90 q-8 -16 4 -28 q8 -10 2 -24 M122 92 q-6 -12 2 -20", "none", "2") + flamme(150, 92, 0.5),
  brandrodung: () => baum(70, 112, 1.2) + P("M110 112 V80 M104 88 l6 -8 l6 8", "none", "2.6") + flamme(124, 112, 0.9) + flamme(146, 112, 0.6) + funken(128, 60),
  gletschersee: () => P("M20 86 L60 40 L86 60 L120 26 L180 86Z", "#e8f3f8") + P("M120 26 L104 52 L122 44 L134 56Z", "#bfe0ee", "1.4") + E(100, 104, 72, 14, "#7fb6d2") + strahlen(40, 30, 10, 16, 8) + C(40, 30, 8, "#f7d562"),
  nebelwald: () => baum(70, 112, 1.2, "#5d7a58") + baum(130, 112, 1.3, "#53704f") + P("M20 90 q30 -10 60 0 t60 0 t60 0 M10 74 q30 -10 60 0 t60 0", "none", "2") + C(100, 56, 4, "#d9f0a8", "1.4"),
  daemmerweide: () => P("M0 100 Q100 70 200 100 V140 H0Z", "#b9b289") + C(64, 44, 14, "#f7d562") + P("M110 30 a14 14 0 1 0 12 22 a10 10 0 1 1 -12 -22", "#f2ecd8") + P("M40 110 v-10 M44 108 v-8 M150 112 v-10", "none", "1.6"),

  /* Spielsteine */
  t_pilzling: () => pilz(100, 114, 2) + auge(94, 100, 2.4) + auge(106, 100, 2.4),
  t_wolf: () => vierbeiner({ x: 96, y: 92, s: 1.2, farbe: "#9a9893", ohren: "spitz", schwanz: "buschig", schnauze: "lang" }),
  t_lichtfunke: () => strahlen(100, 66, 18, 34, 12) + C(100, 66, 14, "#f7d562") + auge(96, 64, 2) + auge(106, 64, 2) + P("M84 64 q-20 -16 -30 0 q14 2 30 6 M116 64 q20 -16 30 0 q-14 2 -30 6", "#fff"),
  t_irrlicht: () => P("M100 40 q20 20 10 44 q-10 16 -20 0 q-10 -24 10 -44Z", "#d9f0a8") + auge(96, 70, 2) + auge(106, 70, 2) + P("M90 90 q-8 10 -18 8", "none", "1.6"),
  t_steinbock: () => vierbeiner({ x: 96, y: 92, s: 1.1, farbe: "#a99883", ohren: "spitz", hoerner: "bock", schwanz: "kurz" }),

  /* Glut */
  funkenmaus: () => vierbeiner({ x: 92, y: 98, s: 1.1, farbe: "#c97b4e", breit: 26, hoch: 14, kopfR: 11, ohren: "rund", schwanz: "duenn", beine: "kurz", extra: funken(36, -30) }) + funken(60, 70),
  glutmarder: () => vierbeiner({ x: 100, y: 92, s: 1.1, farbe: "#b65e36", breit: 40, hoch: 12, kopfR: 11, ohren: "rund", schwanz: "flamme", beine: "kurz", muster: "glut" }),
  rauchfuchs: () => P("M40 70 q-10 -14 6 -22 q-2 -14 14 -12 M30 90 q-14 -8 -4 -22", "none", "1.8") + vierbeiner({ x: 104, y: 96, s: 1.1, farbe: "#d96b3a", ohren: "spitz", schwanz: "buschig", schwanzFarbe: "#8a8580", schnauze: "lang" }),
  feuersalamander: () => g(P("M-60 0 q20 -14 40 -6 q30 12 50 -4 q14 -8 26 -2 q8 6 0 12 q-14 6 -26 2 q-20 14 -50 6 q-24 -4 -40 -8Z", "#2b2724") +
    [[-40, -4], [-14, 2], [8, -4], [30, -6]].map(([x, y]) => E(x, y, 6, 4, "#f2b632", "1.2")).join("") + P("M-30 4 l-6 12 M-10 8 l-2 12 M14 6 l4 12 M34 4 l6 10", "none", "2.6") + auge(48, -6, 2.4), 100, 96, 1.1) + flamme(152, 112, 0.5),
  schlackenmauer: () => [[40, 108, 22, 12], [84, 110, 24, 12], [130, 108, 26, 13], [62, 88, 22, 11], [108, 86, 24, 12], [86, 66, 22, 11]].map(([x, y, a, b], i) => stein(x, y, a, b, i % 2 ? "#5c524b" : "#6f625a")).join("") + P("M70 104 l8 -4 M120 84 l6 4 M88 62 l6 4", "#f39a4a", "1.6") + auge(80, 64, 2) + auge(94, 64, 2),
  schmiedegeselle: () => figur({ x: 86, y: 84, s: 1, farbe: "#8a5a3e", haar: "#3a2b20", hammer: true, guertel: true, extra: P("M-22 -20 h44 v20 q-22 6 -44 0z", "#c9a57a") }) + P("M130 112 h40 l-6 -14 h-28z", "#5c524b") + funken(150, 92),
  esseneule: () => vogel({ x: 100, y: 76, s: 1.3, farbe: "#c46a3c", fluegel: "offen", fluegelFarbe: "#e08a48", ohrbueschel: true, eule: true, schnabel: "haken", brust: "#f2c58a" }),
  lavakroete: () => g(E(0, 0, 40, 24, "#8a4a32") + P("M-30 14 q-10 10 -16 6 M30 14 q10 10 16 6", "none", "3") + C(-16, -22, 9, "#8a4a32") + C(16, -22, 9, "#8a4a32") + auge(-16, -23, 3) + auge(16, -23, 3) +
    P("M-20 -4 q20 12 40 0", "none", "2") + [[-24, 6], [-6, 12], [14, 8], [28, 0]].map(([x, y]) => C(x, y, 3, "#f39a4a", "1.2")).join(""), 100, 98, 1.1),
  vulkanbock: () => vierbeiner({ x: 98, y: 92, s: 1.15, farbe: "#7a4a36", ohren: "spitz", hoerner: "bock", schwanz: "kurz", muster: "glut" }) + flamme(140, 54, 0.5),
  funkenschmied: () => figur({ x: 92, y: 86, s: 1, farbe: "#6d4a3a", haar: "#d2d0cb", bart: "#d2d0cb", hammer: true, guertel: true }) + P("M128 112 h44 l-6 -14 h-32z", "#5c524b") + flamme(150, 98, 0.45) + funken(138, 76) + funken(160, 70),
  kraterdrache: () => g(P("M-10 -10 Q-56 -54 -82 -24 Q-50 -26 -36 0Z", "#d07a46") + P("M10 -12 Q44 -62 80 -40 Q50 -30 34 -2Z", "#d07a46") + P("M-40 8 q-30 4 -40 -14 q12 6 20 0", "#a84a32") +
    E(0, 4, 36, 18, "#a84a32") + P("M24 -6 Q40 -24 52 -24 Q66 -22 66 -12 Q60 -4 46 -6 Q34 -2 30 4Z", "#a84a32") + P("M52 -24 l-4 -10 l8 6 M60 -22 l4 -10 l2 10", "#f2c14e") + auge(54, -16, 2.4) +
    P("M-14 20 v10 M14 20 v10", "none", "3.4") + P("M-24 -6 l4 -8 l4 6 l4 -8 l4 6 l4 -8 l4 6", "none", "1.6"), 96, 84, 1.05) + flamme(178, 74, 0.5),
  ascheriese: () => g(P("M-30 40 L-34 -10 Q-34 -40 0 -44 Q34 -40 34 -10 L30 40Z", "#5c524b") + C(0, -56, 18, "#6f625a") + auge(-6, -58, 3) + auge(8, -58, 3) + P("M-8 -46 q8 4 16 0", "none", "2") +
    P("M-34 -20 q-20 20 -16 40 M34 -20 q22 16 20 38", "none", "6") + P("M-20 -20 l10 14 l10 -10 l8 14 M-10 10 l8 10 l10 -8", "#f39a4a", "1.8"), 100, 98, 0.95) + funken(40, 60) + funken(150, 50),
  essenphoenix: () => vogel({ x: 100, y: 74, s: 1.4, farbe: "#e0703c", fluegel: "offen", fluegelFarbe: "#f39a4a", schnabel: "haken", brust: "#f7d562", beine: false,
    extra: P("M-14 10 q-10 20 -2 34 q4 -10 8 -6 q2 -12 8 -8 q4 -10 -2 -18", "#f7d562") + P("M8 -26 q4 -12 -2 -18 q8 4 8 14", "#f39a4a") }),
  funkenschlag: () => P("M110 18 L84 70 H104 L78 124 L132 56 H110 L130 18Z", "#f7d562") + funken(60, 60) + funken(140, 100) + strahlen(80, 120, 6, 16, 8),
  glutfaust: () => g(P("M-24 30 V-6 Q-24 -24 -10 -24 H18 Q30 -24 30 -10 V10 Q30 30 10 30Z", "#d9a07a") + P("M-24 -6 H30 M-10 -24 V-6 M4 -24 V-6 M18 -24 V-6 M-24 10 q-10 -6 -6 -18", "none", "2") +
    flamme(-20, -26, 0.5) + flamme(2, -28, 0.6) + flamme(24, -26, 0.5), 100, 80, 1.2) + P("M100 116 v20", "none", "8"),
  kampfrausch: () => figur({ x: 100, y: 88, s: 1, farbe: "#b0402f", haar: "#3a2b20", schild: "#c9a57a", extra: P("M18 -16 L44 -44", "none", "4") + P("M40 -48 l10 -2 l-2 10", "none", "3") }) + flamme(40, 116, 0.6) + flamme(160, 116, 0.6) + strahlen(100, 50, 50, 62, 14),
  aschenregen: () => P("M30 30 q20 -20 40 0 q20 -20 40 0 q20 -20 40 0 q14 4 10 14 H30 Q18 40 30 30Z", "#7a706a") + [40, 64, 88, 112, 136, 160].map((x, i) => P(`M${x} ${56 + i % 2 * 6} l-6 14 M${x + 8} ${80 + i % 3 * 6} l-6 14`, "none", "2")).join("") + funken(70, 108) + funken(130, 112),
  lavastrom: () => P("M0 70 Q40 60 70 76 T140 80 T200 70 V104 Q160 112 120 100 T40 108 T0 100Z", "#f39a4a") + P("M20 84 q20 -4 30 4 M90 92 q14 -6 26 2 M150 86 q14 -4 26 4", "#f7d562", "1.6") + stein(60, 64, 10, 6, "#5c524b") + stein(150, 108, 12, 6, "#5c524b"),
  feuersturm: () => spirale(100, 70, 46) + flamme(64, 116, 0.7) + flamme(100, 120, 0.9) + flamme(136, 116, 0.7) + funken(40, 50) + funken(150, 40),

  /* Flut */
  sturmfalke: () => vogel({ x: 100, y: 72, s: 1.3, farbe: "#7b8fa4", fluegel: "offen", fluegelFarbe: "#9db3c6", schnabel: "haken", brust: "#e6e2d6", beine: false }) + P("M30 40 q20 -6 30 4 M150 110 q14 -8 26 0", "none", "1.8"),
  bachotter: () => vierbeiner({ x: 100, y: 98, s: 1.1, farbe: "#7a5a42", breit: 36, hoch: 13, kopfR: 12, ohren: "rund", schwanz: "duenn", beine: "kurz", schnauzeFarbe: "#d9c5a8", extra: P("M48 -14 l8 -2 M48 -10 l8 2", "none", "1.4") }) + welle(30, 120, 50) + welle(120, 124, 50),
  nebelgeist: () => P("M70 120 Q60 60 100 40 Q140 60 130 120 q-10 -10 -15 0 q-5 -10 -15 0 q-5 -10 -15 0 q-5 -10 -15 0Z", "#e6eef3") + C(88, 70, 6, "#1d1a17", "0") + C(112, 70, 6, "#1d1a17", "0") + E(100, 90, 6, 8, "#1d1a17", "0") + P("M30 90 q20 -8 30 0 M140 60 q20 -8 30 0 M20 60 q14 -6 24 0", "none", "1.6"),
  nebelreiher: () => g(E(0, 0, 22, 12, "#e6eef3") + P("M14 -6 Q30 -30 22 -48 Q20 -54 28 -56", "none", "6") + P("M14 -6 Q30 -30 22 -48 Q20 -54 28 -56", "none", "3.6").replace('#1d1a17', '#e6eef3') + C(30, -56, 7, "#e6eef3") + P("M36 -58 l26 4 l-26 3Z", "#f2c14e") + auge(31, -58, 2) +
    P("M-20 4 l-14 8 M-4 12 V48 M6 12 V48 M-4 48 l-6 4 M6 48 l6 4", "none", "2") + P("M-16 -6 q10 12 30 4", "none", "1.8"), 96, 70, 1.1) + welle(40, 124, 50) + welle(120, 120, 40),
  eiskrabbe: () => g(E(0, 0, 32, 18, "#9fd0e6") + P("M-30 8 l-16 10 M-26 14 l-12 14 M30 8 l16 10 M26 14 l12 14 M-22 -10 q-16 -20 -30 -10 q6 4 10 0 q4 8 -4 12 M22 -10 q16 -20 30 -10 q-6 4 -10 0 q-4 8 4 12", "none", "2.4") +
    P("M-8 -16 v-8 M8 -16 v-8", "none", "2") + auge(-8, -26, 2.6) + auge(8, -26, 2.6) + P("M-16 -4 l6 -6 l6 6 l6 -6 l6 6 l6 -6", "none", "1.4"), 100, 98, 1.15) + P("M30 60 l6 6 m0 -6 l-6 6 M160 50 l6 6 m0 -6 l-6 6", "none", "1.6"),
  gezeitenschueler: () => figur({ x: 96, y: 88, s: 1, farbe: "#4f7c9a", hut: "kapuze", hutFarbe: "#3e6782", stab: true, stabKopf: spirale(30, -48, 7, "#9fd0e6") }) + welle(30, 124, 50) + welle(130, 120, 40),
  seeschlange: () => P("M20 100 Q40 50 70 80 Q90 104 110 76 Q130 44 150 60", "none", "16") + P("M20 100 Q40 50 70 80 Q90 104 110 76 Q130 44 150 60", "none", "11").replace("#1d1a17", "#4f8a8a") +
    C(156, 56, 13, "#4f8a8a") + auge(160, 52, 2.6) + P("M166 60 q6 4 2 8", "none", "1.6") + P("M146 44 l4 -10 l4 8 l4 -8 l2 10", "#9fd0e6") + welle(0, 108, 60) + welle(90, 112, 60),
  seherin: () => figur({ x: 100, y: 88, s: 1, farbe: "#5e7fa6", haar: "#c9a57a", umhang: "#3e6782", extra: C(0, -2, 10, "#cfe9f5") + P("M-6 -4 q6 -6 12 0", "none", "1.4") }) + strahlen(100, 86, 16, 22, 10) + welle(30, 126, 40) + welle(140, 126, 40),
  wolkenwal: () => P("M20 40 q10 -14 26 -8 q10 -12 24 -2 M140 30 q10 -12 24 -6 q10 -8 20 2", "none", "1.6") + g(P("M-60 0 Q-56 -30 -10 -30 Q40 -30 56 -6 Q66 6 50 14 Q10 30 -40 18 Q-60 12 -60 0Z", "#8fb3cc") +
    P("M-60 0 q-16 -10 -24 -2 q8 2 8 8 q-8 2 -8 8 q10 4 22 -6", "#8fb3cc") + P("M-30 12 Q10 24 50 10", "#e6eef3", "1.6") + auge(34, -8, 2.6) + P("M44 4 q-8 4 -16 2", "none", "1.6") + P("M-4 -30 q0 -14 -8 -20 M2 -30 q2 -12 10 -16", "none", "1.6"), 104, 82, 1.15),
  tiefenwaechter: () => g(E(0, -10, 34, 36, "#3e6782") + auge(-12, -16, 4) + auge(12, -16, 4) + P("M-10 4 q10 6 20 0", "none", "2") +
    [-30, -18, -6, 6, 18, 30].map((x, i) => P(`M${x} 20 q${i % 2 ? 10 : -10} 20 ${i % 2 ? -4 : 4} 34 q${i % 2 ? 8 : -8} 4 ${i % 2 ? 10 : -10} -4`, "none", "4")).join("") + P("M-20 -40 l-6 -12 l10 6 M20 -40 l6 -12 l-10 6", "#9fd0e6"), 100, 66, 0.95) + welle(10, 122, 60) + welle(130, 122, 60),
  gegenstroemung: () => spirale(70, 70, 28, "#9fd0e6") + spirale(132, 70, 28, "#9fd0e6") + P("M30 116 q20 -10 40 0 t40 0 t40 0 t40 0", "none", "2.4") + P("M100 30 v80", "none", "2"),
  ablenkung: () => P("M40 100 Q40 40 100 40 Q160 40 160 100", "none", "3") + P("M150 92 l10 10 l10 -12", "none", "3") + P("M60 70 l14 -6 M60 80 l18 -2 M64 90 l16 2", "none", "1.8") + C(100, 104, 10, "#9fd0e6") + funken(90, 50),
  strudel: () => spirale(100, 76, 44, "#9fd0e6") + spirale(100, 76, 30) + P("M20 120 q20 -10 40 0 M140 120 q20 -10 40 0", "none", "2"),
  raureif: () => [[60, 60], [140, 54], [100, 96], [52, 110], [150, 108]].map(([x, y], i) => g(P("M0 -20 V20 M-17 -10 L17 10 M-17 10 L17 -10 M-5 -15 l5 5 l5 -5 M-5 15 l5 -5 l5 5", "none", "2.2"), x, y, i % 2 ? 0.8 : 1.2)).join(""),
  gedankenquelle: () => E(100, 106, 50, 12, "#7fb0cc") + P("M76 104 Q70 70 100 56 Q130 70 124 104", "none", "2") + P("M70 60 h24 v-22 h-24z M106 54 h24 v-22 h-24z", "#f7f2e4") + P("M74 46 h16 M74 52 h12 M110 40 h16 M110 46 h12", "none", "1.4") + strahlen(100, 40, 40, 48, 12),
  nebelschleier: () => figur({ x: 100, y: 90, s: 1, farbe: "#4f7c9a", haar: "#3a2b20" }) + P("M40 60 q30 -10 60 0 t60 0 M30 86 q34 -10 70 0 t70 0 M44 110 q30 -10 60 0 t60 0", "none", "3").replace("#1d1a17", "#cfe0ea") + P("M40 60 q30 -10 60 0 t60 0 M30 86 q34 -10 70 0 t70 0", "none", "1.4"),
  wissensdurst: () => g(P("M-50 10 L0 0 L50 10 V40 L0 30 L-50 40Z", "#f7f2e4") + P("M0 0 V30", "none", "2") + P("M-40 14 l30 -6 M-40 22 l30 -6 M10 8 l30 6 M10 16 l30 6", "none", "1.4"), 100, 70, 1.3) + P("M100 60 q-10 -20 0 -40 q10 20 0 40", "#9fd0e6") + funken(60, 40) + funken(140, 36),
  flutwelle: () => P("M0 120 Q20 40 90 30 Q150 26 170 60 Q150 50 130 60 Q160 70 150 90 Q120 70 100 96 Q60 120 0 120Z", "#6fa7c7") + P("M170 60 q10 -10 24 -4 q-8 4 -6 10 M150 90 q8 -6 18 0", "none", "2") + P("M20 110 q30 -40 70 -60 M40 116 q30 -30 60 -40", "#fff", "1.6"),

  /* Wald */
  moosling: () => g(E(0, 0, 28, 22, "#86a85c") + P("M-24 -8 q6 -10 10 -2 q4 -10 10 -2 q4 -10 10 -2 q4 -10 10 -2 q4 -8 8 2", "none", "1.8") + auge(-8, -2, 3) + auge(10, -2, 3) + P("M-4 8 q4 4 8 0", "none", "1.6") +
    P("M-14 20 v8 M14 20 v8", "none", "3") + pilz(20, -18, 0.4, "#c9a57a"), 100, 92, 1.2) + C(150, 60, 6, "#d9f0a8", "1.4"),
  wildschwein: () => vierbeiner({ x: 98, y: 94, s: 1.15, farbe: "#6b4a35", breit: 36, hoch: 20, kopfR: 14, ohren: "spitz", schwanz: "kurz", beine: "kurz", schnauzeFarbe: "#c99a7a",
    ruecken: P("M-30 -16 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4", "none", "1.6"), extra: P("M40 -12 q6 -6 4 -12 M46 -10 q6 -4 6 -10", "#f3ead8", "1.6") }),
  netzspinne: () => P("M100 10 V60 M40 20 L100 60 L160 20 M20 70 H180 M40 120 L100 60 L160 120 M100 60 V130", "none", "1") + P("M70 40 Q100 30 130 40 Q140 60 130 80 Q100 90 70 80 Q60 60 70 40Z", "none", "1") +
    g(E(0, 0, 14, 12, "#3a3530") + C(0, -16, 8, "#3a3530") + P("M-10 -4 q-16 -10 -24 4 M-10 2 q-18 0 -22 14 M10 -4 q16 -10 24 4 M10 2 q18 0 22 14 M-8 8 q-10 10 -12 22 M8 8 q10 10 12 22", "none", "2.2") + auge(-3, -17, 2) + auge(4, -17, 2), 100, 72, 1.1),
  rindenhirsch: () => vierbeiner({ x: 96, y: 88, s: 1.1, farbe: "#8d6748", ohren: "spitz", hoerner: "hirsch", schwanz: "kurz", beine: "lang", muster: "punkte", extra: P("M-20 -16 q6 -4 12 0 M8 -14 q6 -4 12 0", "none", "1.4") + C(-6, -64, 3, "#86a85c", "1.2") }),
  borkenkaefer: () => g(E(0, 0, 26, 32, "#5a3b28") + P("M0 -30 V30", "none", "2") + C(0, -38, 12, "#3a2b20") + P("M-8 -48 q-8 -12 -16 -10 M8 -48 q8 -12 16 -10", "none", "2") +
    P("M-24 -10 l-16 -6 M-26 6 l-18 2 M-22 20 l-14 12 M24 -10 l16 -6 M26 6 l18 2 M22 20 l14 12", "none", "2.6") + auge(-5, -40, 2) + auge(5, -40, 2) + P("M-14 -12 q6 4 0 10 M12 0 q-6 4 0 10", "none", "1.4"), 100, 80, 1.1) + P("M20 120 h50 M140 116 h40", "none", "2"),
  waldbaer: () => vierbeiner({ x: 98, y: 92, s: 1.25, farbe: "#7a5235", breit: 36, hoch: 22, kopfR: 15, ohren: "rund", schwanz: "kurz", beine: "kurz", schnauzeFarbe: "#c99a7a" }),
  wolfsmutter: () => vierbeiner({ x: 80, y: 92, s: 1.15, farbe: "#8f8a84", ohren: "spitz", schwanz: "buschig", schnauze: "lang" }) + vierbeiner({ x: 150, y: 108, s: 0.55, farbe: "#b2ada6", ohren: "spitz", schwanz: "buschig", schnauze: "lang" }),
  grosserelch: () => vierbeiner({ x: 92, y: 86, s: 1.2, farbe: "#6b4a35", breit: 38, hoch: 20, kopfR: 14, ohren: "spitz", hoerner: "elch", schwanz: "kurz", beine: "lang", schnauze: "lang" }),
  waldhueterin: () => figur({ x: 96, y: 88, s: 1, farbe: "#5f8b4c", haar: "#8d6748", umhang: "#7aa35f", stab: true, stabKopf: P("M30 -40 q-12 -10 -6 -22 q8 4 6 22 q12 -10 8 -22 q-8 4 -8 22", "#86a85c") }) + pilz(150, 120, 0.6) + pilz(40, 122, 0.5, "#c9a57a"),
  uralterahorn: () => g(P("M-12 40 Q-10 0 -14 -20 H14 Q10 0 12 40Z", "#8d6748") + P("M-12 40 q-14 0 -22 6 M12 40 q14 0 22 6", "none", "2.4") + P("M-50 -30 Q-60 -70 -20 -76 Q0 -96 24 -80 Q60 -76 54 -40 Q60 -12 20 -14 Q0 -8 -20 -14 Q-50 -10 -50 -30Z", "#c96a3a") +
    auge(-6, 0, 3) + auge(8, 0, 3) + P("M-6 14 q6 4 12 0 M-4 -10 l-4 6 M6 -10 l4 6", "none", "1.8"), 100, 96, 0.95),
  alpenkoloss: () => g(P("M-46 40 L-40 -20 Q-30 -54 0 -56 Q30 -54 40 -20 L46 40Z", "#8f9a86") + P("M-46 -6 q-16 20 -12 46 M46 -6 q16 20 12 46", "none", "8") + C(0, -60, 16, "#a59d92") + auge(-6, -62, 3) + auge(7, -62, 3) +
    P("M-30 -30 q10 4 14 -6 M10 -40 q8 8 20 2 M-20 0 h18 M6 10 h20", "none", "1.6") + baum(-22, -50, 0.35) + baum(20, -52, 0.3, "#5f8b4c") + P("M-18 -46 L0 -76 L18 -46", "#e8f3f8", "1.4"), 100, 96, 0.9),
  riesenwuchs: () => vierbeiner({ x: 60, y: 112, s: 0.4, farbe: "#8d6748", ohren: "rund", schwanz: "kurz" }) + P("M84 104 l20 -10 M84 94 l14 -16", "none", "2") + vierbeiner({ x: 130, y: 88, s: 1.1, farbe: "#8d6748", ohren: "rund", schwanz: "kurz" }) + strahlen(140, 66, 46, 54, 12),
  wurzelwuchs: () => P("M100 20 V70", "none", "3") + P("M100 40 q-20 -6 -26 -20 q18 0 26 14 M100 30 q18 -8 22 -22 q-16 4 -22 16", "#86a85c") + P("M0 70 H200", "none", "2") +
    P("M100 70 q-10 20 -40 30 q-20 6 -30 20 M100 70 q10 24 40 30 q20 4 30 20 M100 70 q-2 24 6 50 M80 90 q-14 4 -18 14 M124 94 q14 0 18 12", "none", "2.4"),
  kraeftemessen: () => vierbeiner({ x: 64, y: 96, s: 0.95, farbe: "#7a5235", ohren: "rund", schwanz: "kurz", beine: "kurz" }) + vierbeiner({ x: 140, y: 96, s: 0.95, farbe: "#8f8a84", ohren: "spitz", schwanz: "buschig", schnauze: "lang", spiegel: true }) + P("M100 40 l-6 14 l10 -2 l-6 14", "#f7d562"),
  pilzkreis: () => [[50, 116], [80, 102], [120, 102], [150, 116], [100, 124]].map(([x, y], i) => pilz(x, y, i === 4 ? 1.1 : 0.85, i % 2 ? "#c9a57a" : "#d4553f")).join("") + C(100, 60, 4, "#d9f0a8", "1.3") + C(70, 50, 3, "#d9f0a8", "1.2") + C(134, 46, 3, "#d9f0a8", "1.2"),
  dornenhaut: () => g(C(0, 0, 36, "#8d6748") + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return P(`M${(Math.cos(a) * 34).toFixed(1)} ${(Math.sin(a) * 34).toFixed(1)} L${(Math.cos(a + 0.12) * 50).toFixed(1)} ${(Math.sin(a + 0.12) * 50).toFixed(1)} L${(Math.cos(a + 0.26) * 34).toFixed(1)} ${(Math.sin(a + 0.26) * 34).toFixed(1)}`, "#86a85c", "1.8"); }).join("") + auge(-10, -4, 3.4) + auge(10, -4, 3.4) + P("M-8 12 q8 6 16 0", "none", "2"), 100, 72, 1),
  wachsenderanke: () => P("M40 130 Q30 90 60 70 Q90 50 80 30 Q74 14 90 10", "none", "3.4") + P("M60 120 Q70 80 110 76 Q150 72 150 40", "none", "3") + [[50, 92], [80, 54], [100, 78], [140, 60], [150, 36], [86, 20]].map(([x, y], i) => P(`M${x} ${y} q${i % 2 ? 14 : -14} -4 ${i % 2 ? 16 : -16} -16 q${i % 2 ? -12 : 12} 2 ${i % 2 ? -16 : 16} 16`, "#86a85c", "1.6")).join(""),

  /* Licht */
  bergziege: () => vierbeiner({ x: 98, y: 88, s: 1.05, farbe: "#f3ead8", ohren: "spitz", hoerner: "kuh", schwanz: "kurz", beine: "lang", extra: P("M36 0 q2 10 -4 14", "#f3ead8", "1.8") }) + stein(140, 120, 30, 10),
  murmeltier: () => g(E(0, 0, 18, 26, "#b08a5e") + E(0, 6, 10, 16, "#e3c79e", "1.4") + C(0, -30, 14, "#b08a5e") + C(-10, -40, 4, "#b08a5e") + C(10, -40, 4, "#b08a5e") + auge(-5, -32, 2.4) + auge(6, -32, 2.4) +
    E(0, -24, 6, 4, "#e3c79e", "1.4") + P("M-2 -22 h4 v4 h-4z", "#fff", "1") + P("M-10 -6 q-6 6 -2 10 M10 -6 q6 6 2 10", "none", "2.4") + P("M-10 24 h8 M2 24 h8", "none", "3"), 100, 90, 1.15) + stein(100, 118, 34, 8),
  alpwaechter: () => figur({ x: 96, y: 88, s: 1, farbe: "#c94a3a", haar: "#3a2b20", hut: "helm", schild: "#f3ead8", stab: true, stabKopf: P("M30 -40 l-5 -12 h10z", "#c9c4bb") }) + P("M-30 -6 v24 M-42 6 h24".replace(/M-30 -6/, "M66 82").replace(/M-42 6/, "M54 94"), "none", "0"),
  glockentraeger: () => figur({ x: 92, y: 88, s: 1, farbe: "#f3ead8", haar: "#3a2b20", hut: "zipfel", glocke: true, guertel: true, extra: P("M-16 -20 h32 v6 h-32z", "#c94a3a") }) + P("M140 60 q8 -6 14 0 M146 52 q8 -6 14 0", "none", "1.6"),
  schildtraegerin: () => figur({ x: 104, y: 88, s: 1, farbe: "#8f8a84", haar: "#c9a57a", hut: "helm", extra: P("M-40 -24 Q-40 14 -16 30 Q8 14 8 -24 Q-16 -32 -40 -24Z", "#f3ead8") + C(-16, 0, 8, "#f7d562", "1.6") + strahlen(-16, 0, 10, 15, 8) }),
  sennenhund: () => vierbeiner({ x: 98, y: 92, s: 1.15, farbe: "#2b2724", ohren: "rund", schwanz: "buschig", schwanzFarbe: "#2b2724", schnauzeFarbe: "#f3ead8",
    extra: P("M6 -14 q12 6 20 -2", "#f3ead8", "1.6") + P("M18 -2 q-6 8 0 14 M26 -2 q6 8 0 14", "#c97b4e", "1.4") + C(30, 6, 4, "#f2c14e", "1.4") }),
  sonnenadler: () => strahlen(100, 66, 50, 60, 16) + vogel({ x: 100, y: 72, s: 1.3, farbe: "#c99a4a", fluegel: "offen", fluegelFarbe: "#e8c06a", schnabel: "haken", brust: "#f3ead8", beine: false }),
  alpkoenigin: () => figur({ x: 100, y: 88, s: 1, farbe: "#f3ead8", haar: "#c9a57a", hut: "krone", umhang: "#c94a3a", stab: true, stabKopf: strahlen(30, -46, 4, 9, 8) + C(30, -46, 4, "#f2c14e") }) + P("M50 120 v-10 M54 118 v-8 M148 120 v-10", "none", "1.6"),
  himmelslaeuferin: () => P("M60 60 Q20 30 10 60 Q30 60 50 76Z M140 60 Q180 30 190 60 Q170 60 150 76Z", "#fff") + figur({ x: 100, y: 88, s: 1, farbe: "#f3ead8", haar: "#f2c14e", stab: true, stabKopf: strahlen(30, -46, 4, 9, 8) }) + P("M70 128 q30 -8 60 0", "none", "1.6"),
  saentiswaechterin: () => P("M0 110 L50 60 L70 70 L100 34 L130 70 L150 60 L200 110Z", "#e6e2d6", "1.6") + P("M100 34 l0 -10 M96 26 h8", "none", "1.6") +
    P("M70 64 Q24 26 6 52 Q30 54 54 74Z M130 64 Q176 26 194 52 Q170 54 146 74Z", "#fff") + figur({ x: 100, y: 92, s: 0.95, farbe: "#f3ead8", haar: "#c9a57a", hut: "krone", stab: true, stabKopf: strahlen(30, -46, 4, 10, 8) + C(30, -46, 4, "#f2c14e") }),
  hellersegen: () => strahlen(100, 40, 14, 30, 14) + C(100, 40, 12, "#f7d562") + P("M60 130 Q70 90 100 80 Q130 90 140 130", "#f3ead8") + P("M80 96 l-14 -30 M120 96 l14 -30", "none", "2") + P("M100 56 V78", "none", "1.6"),
  bannstrahl: () => P("M90 0 L110 0 L120 140 L80 140Z", "#fbf0c8", "1.6") + strahlen(100, 110, 20, 34, 10) + vierbeiner({ x: 100, y: 110, s: 0.5, farbe: "#c9c4bb", ohren: "spitz", schwanz: "kurz" }),
  heilkraeuter: () => g(P("M-30 30 Q-34 0 -10 -10 M0 30 Q2 -10 20 -24 M20 30 Q30 4 44 0", "none", "2.4") + [[-20, -2], [-8, -12], [10, -16], [24, -24], [36, -4], [-28, 14], [16, 6]].map(([x, y], i) => E(x, y, 8, 4, "#86a85c", "1.4")).join("") + C(-6, -16, 4, "#f3ead8", "1.4") + C(30, -10, 4, "#c9a2d8", "1.4"), 96, 90, 1.3) + P("M60 124 h80 l-8 -14 h-64z", "#c9a57a"),
  lichtgarde: () => [[70, 60], [130, 56], [100, 90]].map(([x, y], i) => strahlen(x, y, 10, 18, 10) + C(x, y, 8, "#f7d562") + auge(x - 3, y - 1, 1.6) + auge(x + 3, y - 1, 1.6) + P(`M${x - 10} ${y} q-12 -10 -18 0 q8 2 18 4 M${x + 10} ${y} q12 -10 18 0 q-8 2 -18 4`, "#fff", "1.6")).join(""),
  sonnenwende: () => C(100, 70, 40, "#f7d562") + P("M100 30 a40 40 0 0 1 0 80 a24 40 0 0 0 0 -80", "#5e536d") + strahlen(100, 70, 46, 62, 16),
  sonnenbann: () => vierbeiner({ x: 100, y: 96, s: 0.9, farbe: "#7a706a", ohren: "spitz", schwanz: "kurz" }) + C(100, 80, 54, "none", "2") + C(100, 80, 46, "none", "1.2") + [0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180; return C(100 + Math.cos(r) * 50, 80 + Math.sin(r) * 50, 4, "#f7d562", "1.4"); }).join(""),
  lebensband: () => P("M40 70 Q70 30 100 70 Q130 110 160 70 Q130 30 100 70 Q70 110 40 70Z", "#f2c14e") + P("M100 52 q-10 -12 -18 -4 q-6 8 18 24 q24 -16 18 -24 q-8 -8 -18 4Z", "#d4553f"),

  /* Schatten */
  moorratte: () => vierbeiner({ x: 100, y: 100, s: 1, farbe: "#6b6170", breit: 28, hoch: 14, kopfR: 11, ohren: "rund", schwanz: "duenn", beine: "kurz", schnauze: "lang" }) + C(60, 120, 3, "#d9f0a8", "1.2"),
  nachtkauz: () => C(150, 34, 14, "#f2ecd8") + vogel({ x: 96, y: 74, s: 1.3, farbe: "#6b5a4a", fluegel: "zu", ohrbueschel: false, eule: true, schnabel: "haken", brust: "#a59580" }) + P("M60 108 H140", "none", "3") + P("M76 104 v8 M116 104 v8", "none", "0"),
  sumpfnatter: () => P("M30 110 Q50 80 80 100 Q110 120 130 90 Q146 66 132 56", "none", "13") + P("M30 110 Q50 80 80 100 Q110 120 130 90 Q146 66 132 56", "none", "8").replace("#1d1a17", "#5e7a5a") +
    C(130, 52, 10, "#5e7a5a") + auge(134, 49, 2.4) + P("M139 56 l10 2 l4 -4 M149 58 l4 4", "#d4553f", "1.4") + P("M44 96 l6 -2 M70 96 l6 2 M100 108 l6 -2", "none", "1.6"),
  grabschleicher: () => figur({ x: 100, y: 90, s: 1, farbe: "#4a4252", hut: "kapuze", hutFarbe: "#3a3340", umhang: "#3a3340" }) + P("M40 120 h20 v-30 q-10 -10 -20 0z M150 120 h20 v-24 q-10 -8 -20 0z", "#a59d92"),
  blutfledermaus: () => g(P("M0 -4 Q-30 -30 -64 -14 Q-56 -4 -48 0 Q-40 -6 -32 4 Q-24 -2 -16 8Z M0 -4 Q30 -30 64 -14 Q56 -4 48 0 Q40 -6 32 4 Q24 -2 16 8Z", "#5a2b3a") + E(0, 4, 12, 16, "#5a2b3a") + P("M-8 -10 l-4 -10 l8 6 M8 -10 l4 -10 l-8 6", "#5a2b3a") +
    auge(-4, -2, 2.2) + auge(5, -2, 2.2) + P("M-3 8 l2 4 l2 -4", "#fff", "1.2"), 100, 66, 1.4) + C(160, 30, 10, "#f2ecd8"),
  moorhexe: () => figur({ x: 96, y: 88, s: 1, farbe: "#4a4252", haar: "#8f8a84", hut: "spitz", hutFarbe: "#3a3340", stab: true, stabKopf: C(30, -46, 6, "#d9f0a8") }) + P("M136 120 q0 -24 20 -24 q20 0 20 24z", "#3a3530") + P("M146 92 q-4 -10 4 -16 M160 92 q4 -10 -2 -18", "none", "1.6"),
  nachtmahr: () => vierbeiner({ x: 100, y: 88, s: 1.15, farbe: "#2b2724", breit: 36, hoch: 18, kopfR: 12, ohren: "spitz", schwanz: "buschig", schwanzFarbe: "#5e536d", beine: "lang", schnauze: "lang",
    ruecken: P("M20 -14 q-4 -14 6 -20 q0 8 8 8 q-2 -10 8 -12", "#5e536d", "1.6") }) + P("M40 70 q14 -6 20 4 M150 110 q10 -6 18 2", "none", "1.6"),
  moorhirt: () => figur({ x: 96, y: 88, s: 1, farbe: "#4a4252", hut: "kapuze", hutFarbe: "#5e536d", stab: true, stabKopf: P("M30 -40 q0 -14 -12 -14", "none", "3") + C(18, -50, 5, "#d9f0a8", "1.4") }) + C(150, 70, 6, "#d9f0a8", "1.4") + C(164, 92, 5, "#d9f0a8", "1.3") + C(44, 80, 5, "#d9f0a8", "1.3"),
  moorkoenig: () => g(P("M-10 -10 Q-56 -54 -86 -28 Q-60 -26 -44 0 Q-30 -12 -20 4Z M10 -10 Q56 -54 86 -28 Q60 -26 44 0 Q30 -12 20 4Z", "#3a3340") + E(0, 8, 22, 28, "#4a4252") + C(0, -26, 14, "#4a4252") +
    P("M-10 -38 l-2 -10 l6 5 l6 -8 l6 8 l6 -5 l-2 10Z", "#a59d92") + C(-5, -26, 2.6, "#d9f0a8", "1") + C(6, -26, 2.6, "#d9f0a8", "1"), 100, 76, 1.15) + C(40, 30, 10, "#f2ecd8"),
  schattenbiss: () => P("M40 40 Q100 10 160 40 L150 56 L140 44 L130 60 L120 46 L110 62 L100 48 L90 62 L80 46 L70 60 L60 44 L50 56Z", "#4a4252") + P("M40 110 Q100 140 160 110 L150 94 L140 106 L130 90 L120 104 L110 88 L100 102 L90 88 L80 104 L70 90 L60 106 L50 94Z", "#4a4252"),
  schwarzerdolch: () => g(P("M0 -56 L8 -10 H-8Z", "#c9c4bb") + P("M0 -54 V-14", "none", "1.2") + P("M-20 -10 H20 V-4 H-20Z", "#3a3340") + P("M-4 -4 V22 H4 V-4", "#5a2b3a") + C(0, 26, 5, "#d9f0a8"), 100, 76, 1.4) + strahlen(100, 40, 40, 50, 10),
  albtraum: () => P("M60 110 Q40 60 80 40 Q120 20 140 60 Q160 100 120 110Z", "#5e536d") + auge(90, 66, 4) + auge(118, 62, 4) + P("M86 88 q14 10 30 -2", "none", "2") + P("M30 50 l6 6 m-6 0 l6 -6 M160 40 l6 6 m-6 0 l6 -6", "none", "1.6") + P("M40 120 q20 -10 40 0 M120 124 q20 -10 40 0", "none", "1.6"),
  grabraub: () => P("M60 120 V70 Q60 50 80 50 Q100 50 100 70 V120Z", "#a59d92") + P("M72 74 h16 M80 66 v18", "none", "2") + P("M110 120 l40 -50", "none", "3") + P("M146 66 l14 -14 l8 8 l-14 14z", "#8f8a84") + P("M20 120 h160", "none", "2") + C(130, 110, 4, "#d9f0a8", "1.2"),
  tribut: () => figur({ x: 70, y: 88, s: 0.9, farbe: "#4a4252", hut: "krone", hutFarbe: "#3a3340" }) + P("M110 110 h60 l-6 -20 h-48z", "#a59d92") + C(140, 80, 8, "#d9f0a8") + strahlen(140, 80, 10, 16, 8),
  lebensraub: () => P("M50 70 q-14 -18 -26 -6 q-8 10 26 34 q34 -24 26 -34 q-12 -12 -26 6Z", "#d4553f") + P("M150 70 q-14 -18 -26 -6 q-8 10 26 34 q34 -24 26 -34 q-12 -12 -26 6Z", "#5e536d") + P("M80 80 Q100 60 120 80", "none", "2.4") + P("M114 72 l6 8 l-10 2", "none", "2.4"),
  seuchenwind: () => P("M10 60 q30 -20 60 0 t60 0 t60 0 M20 90 q30 -20 60 0 t60 0 t60 0", "none", "3").replace("#1d1a17", "#9bb07a") + P("M10 60 q30 -20 60 0 t60 0 t60 0 M20 90 q30 -20 60 0 t60 0 t60 0", "none", "1.4") + [[40, 40], [90, 110], [150, 46], [170, 116]].map(([x, y]) => C(x, y, 4, "#d9f0a8", "1.2")).join(""),

  /* Farblos */
  steinmaennli: () => stein(100, 116, 30, 10) + stein(100, 98, 24, 9, "#b6ada2") + stein(100, 82, 18, 8) + stein(100, 68, 12, 7, "#b6ada2") + auge(95, 82, 2) + auge(106, 82, 2) + P("M60 120 h-30 M140 120 h30", "none", "1.6"),
  wanderstab: () => P("M70 130 L130 20", "none", "5").replace("#1d1a17", "#8d6748") + P("M70 130 L130 20", "none", "1.2") + P("M120 40 q10 -4 14 4 q-6 8 -14 4z", "#c94a3a") + P("M118 46 l-8 6", "none", "1.6") + P("M30 124 q30 -10 60 0", "none", "1.6"),
  kampfhorn: () => P("M50 90 Q60 50 110 44 Q150 40 160 20 L170 30 Q160 60 120 70 Q80 76 66 100Z", "#e8dcc3") + P("M60 84 q20 -10 40 -14 M70 96 q-10 4 -20 -6", "none", "1.6") + P("M30 60 q10 -10 20 0 M24 40 q14 -10 24 4", "none", "1.8"),
  kristallprisma: () => P("M100 20 L140 70 L100 120 L60 70Z", "#e6eef3") + P("M100 20 V120 M60 70 H140", "none", "1.4") + P("M140 70 l40 -14 M140 70 l42 0 M140 70 l40 14", "none", "2").replace("#1d1a17", "#f39a4a") + P("M20 70 h40", "none", "2.4"),
  heiltrank: () => P("M90 30 h20 v20 Q140 60 140 90 Q140 124 100 124 Q60 124 60 90 Q60 60 90 50Z", "#f3ead8") + P("M64 90 Q100 80 136 90 Q136 120 100 120 Q64 120 64 90Z", "#d4553f", "1.4") + P("M86 24 h28 v8 h-28z", "#8d6748") + C(90, 100, 4, "#fff", "1.2") + C(110, 108, 3, "#fff", "1"),
  /* ---------- Zweite Welle ---------- */
  feuerdachs: () => vierbeiner({ x: 98, y: 98, s: 1.1, farbe: "#6b5a4a", breit: 34, hoch: 15, kopfR: 12, ohren: "rund", schwanz: "kurz", beine: "kurz", schnauze: "lang", ruecken: P("M-26 -12 q26 -12 52 0", "#f3ead8", "1.6") }) + flamme(40, 116, 0.5) + flamme(156, 116, 0.5) + funken(90, 50),
  glutwurm: () => P("M30 110 q20 -30 40 0 t40 0 t40 0", "none", "14") + P("M30 110 q20 -30 40 0 t40 0 t40 0", "none", "9").replace("#1d1a17", "#e0703c") + C(152, 106, 10, "#e0703c") + auge(155, 102, 2.4) + funken(60, 80) + funken(120, 84),
  kohlenkaefer: () => g(E(0, 0, 24, 18, "#3a3530") + P("M0 -18 V18", "none", "1.6") + C(0, -22, 9, "#2b2724") + P("M-6 -30 q-6 -10 -12 -8 M6 -30 q6 -10 12 -8", "none", "2") + P("M-22 -4 l-14 -6 M-24 6 l-14 4 M22 -4 l14 -6 M24 6 l14 4", "none", "2.4") + [[-10, -6], [10, 4], [-8, 8]].map(([x, y]) => C(x, y, 3, "#f39a4a", "1.2")).join("") + auge(-3, -23, 1.8) + auge(4, -23, 1.8), 100, 92, 1.3) + stein(150, 118, 20, 7, "#5c524b"),
  funkenbote: () => figur({ x: 100, y: 90, s: 0.9, farbe: "#c94a3a", hut: "zipfel", hutFarbe: "#f39a4a", extra: P("M18 -14 l18 -18", "none", "3") + flamme(38, -32, 0.35) }) + funken(50, 60) + funken(150, 70),
  glutwolf: () => vierbeiner({ x: 98, y: 92, s: 1.15, farbe: "#b65e36", ohren: "spitz", schwanz: "flamme", schnauze: "lang", beine: "lang", muster: "glut" }),
  steinbrecher: () => figur({ x: 92, y: 88, s: 1, farbe: "#7a5235", haar: "#3a2b20", bart: "#3a2b20", hut: "helm", extra: P("M18 -10 L40 -40", "none", "3.4") + P("M32 -46 q10 -6 16 4 l-6 2z", "#8f8a84") }) + stein(150, 112, 18, 10) + P("M140 100 l6 6 l-4 6 M156 104 l-4 8", "none", "1.6") + funken(150, 86),
  magmariese: () => g(P("M-30 40 L-34 -10 Q-34 -40 0 -44 Q34 -40 34 -10 L30 40Z", "#a84a32") + C(0, -56, 18, "#c96a3a") + auge(-6, -58, 3) + auge(8, -58, 3) + P("M-34 -20 q-20 20 -16 40 M34 -20 q22 16 20 38", "none", "6") + P("M-20 -30 q10 20 0 40 M12 -36 q-8 24 6 50", "#f7d562", "1.6"), 100, 98, 0.95) + flamme(40, 116, 0.5),
  brandpfeil: () => P("M30 110 L150 40", "none", "3.4") + P("M150 40 l-16 2 l8 10z", "#c9c4bb") + P("M36 106 l-10 -6 m10 6 l-4 10", "none", "2") + flamme(150, 44, 0.6) + vogel({ x: 168, y: 26, s: 0.5, farbe: "#7b8fa4", fluegel: "offen", beine: false }),
  wutschrei: () => figur({ x: 100, y: 90, s: 1, farbe: "#b0402f", haar: "#3a2b20", extra: P("M-4 -30 q4 6 8 0 q-4 -2 -8 0z", "#1d1a17") + P("M-30 -40 q-10 -10 -20 -6 M30 -40 q10 -10 20 -6 M-34 -30 h-14 M34 -30 h14", "none", "2") }) + flamme(46, 116, 0.6) + flamme(154, 116, 0.6),
  glutsturm: () => spirale(100, 64, 40, "#f7c08a") + [36, 70, 104, 138, 168].map((x, i) => flamme(x, 118 - i % 2 * 6, 0.55)).join("") + funken(40, 40),
  schmelzofen: () => P("M60 120 V60 Q60 40 100 40 Q140 40 140 60 V120Z", "#8f8a84") + P("M80 120 V84 Q80 70 100 70 Q120 70 120 84 V120Z", "#2b2724") + flamme(100, 118, 0.7) + P("M90 40 V20 h20 V40", "#6f625a") + P("M96 16 q-6 -10 4 -14 M106 16 q6 -10 -2 -16", "none", "1.6"),
  glutkern: () => C(100, 70, 30, "#f39a4a") + C(100, 70, 18, "#f7d562", "1.6") + strahlen(100, 70, 36, 50, 12) + P("M70 50 l10 6 M130 90 l-10 -6 M80 96 l8 -6", "none", "1.6"),
  bachforelle: () => g(P("M-40 0 Q-10 -24 30 -6 L46 -18 L42 0 L46 18 L30 6 Q-10 24 -40 0Z", "#9fb88a") + [[-20, -4], [-6, 4], [8, -6], [16, 6]].map(([x, y]) => C(x, y, 2.4, "#d4553f", "1")).join("") + auge(-28, -3, 2.4) + P("M-14 -14 q8 -8 16 0", "none", "1.6"), 100, 84, 1.3).replace(/translate\(100 84\) scale\(1.3 1.3\)/, "translate(100 84) scale(-1.3 1.3)") + welle(30, 112, 50) + welle(120, 118, 50),
  eisvogel: () => vogel({ x: 100, y: 74, s: 1.25, farbe: "#2f8bb5", fluegel: "offen", fluegelFarbe: "#4fb0d6", schnabel: "lang", brust: "#e0703c", beine: false }) + welle(40, 120, 50) + welle(120, 124, 40),
  libelle: () => g(P("M-4 -30 V40", "none", "4") + P("M-4 -30 V40", "none", "2").replace("#1d1a17", "#3f86b3") + E(-24, -10, 22, 7, "#e6eef3") + E(16, -10, 22, 7, "#e6eef3") + E(-22, 4, 18, 6, "#e6eef3") + E(14, 4, 18, 6, "#e6eef3") + C(-4, -36, 7, "#3f86b3") + auge(-7, -38, 2) + auge(0, -38, 2), 100, 66, 1.1) + welle(30, 120, 50),
  nebelfrosch: () => g(E(0, 0, 30, 20, "#86b8a0") + C(-14, -18, 9, "#86b8a0") + C(14, -18, 9, "#86b8a0") + auge(-14, -19, 3) + auge(14, -19, 3) + P("M-14 0 q14 10 28 0", "none", "2") + P("M-28 14 q-14 6 -18 -4 M28 14 q14 6 18 -4", "none", "3"), 100, 100, 1.1) + P("M20 70 q30 -10 60 0 t60 0 t60 0", "none", "2").replace("#1d1a17", "#e6eef3") + P("M20 70 q30 -10 60 0 t60 0 t60 0", "none", "1"),
  gletschergeist: () => P("M60 120 Q50 50 100 30 Q150 50 140 120 q-10 -12 -20 0 q-10 -12 -20 0 q-10 -12 -20 0 q-10 -12 -20 0Z", "#cfe9f5") + auge(88, 66, 4) + auge(112, 66, 4) + P("M92 84 q8 4 16 0", "none", "1.8") + P("M70 50 l-10 -14 M130 50 l10 -14 M100 30 v-14", "none", "1.8") + P("M20 40 l6 6 m0 -6 l-6 6 M170 90 l6 6 m0 -6 l-6 6", "none", "1.4"),
  eisriese: () => g(P("M-40 40 L-38 -14 Q-30 -46 0 -48 Q30 -46 38 -14 L40 40Z", "#9fd0e6") + C(0, -58, 16, "#cfe9f5") + auge(-6, -60, 3) + auge(7, -60, 3) + P("M-40 -10 q-18 20 -14 48 M40 -10 q18 20 14 48", "none", "7") + P("M-12 -74 l4 -10 l4 10 l4 -12 l4 12", "#e8f3f8") + P("M-20 0 l10 -8 l10 8 l10 -8 l10 8", "none", "1.6"), 100, 98, 0.92),
  gezeitenhueterin: () => P("M40 70 Q10 40 4 60 Q24 62 40 80Z M160 70 Q190 40 196 60 Q176 62 160 80Z", "#9fd0e6") + figur({ x: 100, y: 88, s: 1, farbe: "#3e6782", haar: "#cfe9f5", hut: "krone", stab: true, stabKopf: spirale(30, -48, 7, "#9fd0e6") }) + welle(20, 126, 60) + welle(120, 126, 60),
  vorahnung: () => C(100, 66, 30, "#e6eef3") + auge(100, 66, 9) + P("M70 66 Q100 36 130 66 Q100 96 70 66Z", "none", "2") + strahlen(100, 66, 36, 46, 12),
  tiefensog: () => spirale(100, 70, 50, "#3e6782") + spirale(100, 70, 34, "#6fa7c7") + P("M30 30 h20 v14 h-20z M150 30 h20 v14 h-20z M40 110 h20 v14 h-20z", "#f7f2e4", "1.6"),
  wasserwand: () => P("M30 120 V50 Q30 30 50 40 Q70 20 90 40 Q110 20 130 40 Q150 20 170 40 V120Z", "#7fb6d2") + P("M40 70 q20 -8 40 0 t40 0 t40 0 M40 96 q20 -8 40 0 t40 0 t40 0", "none", "1.8") + figur({ x: 100, y: 118, s: 0.5, farbe: "#c94a3a", haar: "#3a2b20" }),
  spiegelsee: () => E(100, 96, 70, 20, "#9fd0e6") + P("M40 60 L70 30 L90 46 L110 26 L160 60Z", "#e8f3f8") + P("M40 92 L70 116 L90 104 L110 120 L160 92", "none", "1.4") + strahlen(100, 96, 24, 30, 8),
  schneesturm: () => P("M10 40 q30 -10 60 0 t60 0 t60 0 M0 70 q30 -10 60 0 t60 0 t60 0 M10 100 q30 -10 60 0 t60 0 t60 0", "none", "2.2") + [[30, 54], [80, 84], [140, 50], [170, 90], [60, 120], [120, 116]].map(([x, y]) => g(P("M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4", "none", "1.8"), x, y, 1)).join(""),
  eichhoernchen: () => g(P("M-14 10 Q-44 0 -36 -30 Q-28 -50 -12 -36 Q-24 -20 -10 -6", "#c96a3a") + E(0, 4, 14, 18, "#c96a3a") + C(8, -18, 11, "#c96a3a") + P("M2 -28 l-2 -10 l7 6 M12 -28 l4 -10 l2 10", "#c96a3a") + auge(12, -20, 2.4) + E(4, 10, 8, 10, "#f3ead8", "1.2") + E(20, 2, 6, 5, "#8d6748"), 100, 92, 1.3),
  dachs: () => vierbeiner({ x: 98, y: 100, s: 1.15, farbe: "#8f8a84", breit: 36, hoch: 16, kopfR: 12, ohren: "rund", schwanz: "kurz", beine: "kurz", schnauze: "lang", extra: P("M20 -36 q8 6 12 16 M30 -38 q6 8 8 16", "#f3ead8", "1.6") }),
  pilzsammler: () => figur({ x: 92, y: 88, s: 1, farbe: "#5f8b4c", haar: "#c96a3a", hut: "zipfel", hutFarbe: "#d4553f", extra: P("M14 4 h28 l-4 20 h-20z", "#c9a57a") + pilz(28, 2, 0.4) }) + pilz(150, 120, 0.7) + pilz(40, 122, 0.5, "#c9a57a"),
  hornkaefer: () => g(E(0, 0, 30, 24, "#4f6a3a") + P("M0 -22 V24", "none", "1.6") + C(0, -28, 12, "#3a4f2a") + P("M0 -40 q-4 -20 -16 -24 q14 0 20 18", "#3a4f2a") + P("M-28 -6 l-18 -6 M-30 8 l-18 4 M-24 20 l-14 12 M28 -6 l18 -6 M30 8 l18 4 M24 20 l14 12", "none", "2.6") + auge(-5, -30, 2) + auge(5, -30, 2), 100, 84, 1.05),
  baumhirte: () => g(P("M-20 40 Q-24 0 -16 -30 H16 Q24 0 20 40Z", "#8d6748") + P("M-46 -36 Q-50 -76 -10 -80 Q20 -96 40 -70 Q60 -50 40 -30 Q10 -20 -20 -26 Q-46 -20 -46 -36Z", "#6d9a5a") + auge(-6, -8, 3) + auge(8, -8, 3) + P("M-4 6 q6 4 12 0", "none", "1.8") + P("M-16 -10 q-26 0 -34 20 M16 -10 q26 0 34 20", "none", "4"), 100, 96, 0.92),
  moosriese: () => g(P("M-44 40 L-40 -20 Q-30 -54 0 -56 Q30 -54 40 -20 L44 40Z", "#6d9a5a") + C(0, -60, 16, "#86a85c") + auge(-6, -62, 3) + auge(7, -62, 3) + P("M-44 -6 q-16 20 -12 46 M44 -6 q16 20 12 46", "none", "8") + pilz(-20, -20, 0.4) + pilz(24, 6, 0.35, "#c9a57a") + P("M-30 10 q10 -6 20 0 M4 -30 q10 -6 20 0", "none", "1.6"), 100, 96, 0.9),
  keilerkoenig: () => vierbeiner({ x: 98, y: 92, s: 1.25, farbe: "#5a3b28", breit: 36, hoch: 20, kopfR: 14, ohren: "spitz", schwanz: "kurz", beine: "kurz", schnauzeFarbe: "#c99a7a",
    ruecken: P("M-30 -16 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4", "none", "1.6"), extra: P("M40 -12 q6 -6 4 -12 M46 -10 q6 -4 6 -10", "#f3ead8", "1.6") + P("M24 -26 l-2 -10 l6 5 l6 -8 l6 8 l6 -5 l-2 10Z", "#f2c14e") }),
  weltenbaum: () => g(P("M-14 40 Q-12 0 -16 -20 H16 Q12 0 14 40Z", "#8d6748") + P("M-14 40 q-20 0 -30 8 M14 40 q20 0 30 8 M0 40 v10", "none", "2.6") + P("M-60 -30 Q-70 -80 -20 -86 Q0 -104 30 -88 Q72 -80 62 -36 Q70 -10 24 -14 Q0 -6 -24 -14 Q-62 -8 -60 -30Z", "#5f8b4c") +
    [[-30, -50, "G"], [0, -70, "F"], [30, -50, "L"], [-14, -30, "S"], [20, -28, "W"]].map(([x, y, f]) => C(x, y, 5, { G: "#f08a52", F: "#6fb0d6", W: "#7fb066", L: "#f4d06a", S: "#9c8ab8" }[f], "1.4")).join(""), 100, 100, 0.92),
  wildwuchs: () => P("M0 90 H200", "none", "2") + [50, 100, 150].map(x => P(`M${x} 90 V40`, "none", "3") + P(`M${x} 60 q-18 -6 -22 -20 q16 0 22 14 M${x} 50 q16 -8 20 -22 q-14 4 -20 16`, "#86a85c") + P(`M${x} 90 q-10 14 -24 20 M${x} 90 q10 14 24 20`, "none", "2")).join(""),
  wurfnetz: () => P("M40 20 L160 20 L170 100 L30 100Z", "none", "1.4") + P("M70 20 L60 100 M100 20 V100 M130 20 L140 100 M36 46 H164 M33 72 H167", "none", "1.4") + vogel({ x: 100, y: 64, s: 0.8, farbe: "#7b8fa4", fluegel: "offen" }),
  waldlauf: () => vierbeiner({ x: 60, y: 100, s: 0.7, farbe: "#8d6748", ohren: "spitz", hoerner: "hirsch", beine: "lang" }) + vierbeiner({ x: 140, y: 108, s: 0.65, farbe: "#6b4a35", ohren: "spitz", schwanz: "kurz", beine: "kurz" }) + P("M10 80 h20 M14 92 h24 M90 96 h16", "none", "1.8"),
  urkraft: () => strahlen(100, 70, 30, 54, 16) + C(100, 70, 24, "#86a85c") + P("M100 56 v28 M86 70 h28", "none", "4").replace("#1d1a17", "#f3ead8") + P("M100 56 v28 M86 70 h28", "none", "1.2"),
  schneehase: () => g(E(0, 6, 22, 16, "#fbf8f2") + C(18, -10, 11, "#fbf8f2") + E(12, -32, 4, 14, "#fbf8f2") + E(22, -30, 4, 13, "#fbf8f2") + auge(22, -12, 2.4) + C(-22, 2, 6, "#fbf8f2") + P("M-8 20 v6 M10 20 v6", "none", "3"), 100, 96, 1.3) + P("M20 120 q40 -10 80 0 t80 0", "none", "1.6"),
  gaemse: () => vierbeiner({ x: 98, y: 86, s: 1.05, farbe: "#8a6a4a", ohren: "spitz", hoerner: "bock", schwanz: "kurz", beine: "lang", extra: P("M30 -12 q4 4 10 2", "none", "1.6") }) + stein(130, 120, 40, 10),
  alphornblaeser: () => figur({ x: 60, y: 86, s: 0.9, farbe: "#f3ead8", haar: "#3a2b20", hut: "zipfel", hutFarbe: "#c94a3a" }) + P("M70 64 Q120 70 160 110 L176 104 Q180 120 168 124 Q150 122 156 110", "#c9a57a") + P("M100 72 l2 6 M130 86 l3 5", "none", "1.6") + P("M150 50 q8 -6 14 0 M156 40 q8 -6 14 0", "none", "1.6"),
  alphirtin: () => figur({ x: 80, y: 88, s: 1, farbe: "#c94a3a", haar: "#c9a57a", hut: "zipfel", hutFarbe: "#3a2b20", stab: true, stabKopf: P("M30 -40 q0 -12 -10 -10", "none", "3") }) + vierbeiner({ x: 150, y: 112, s: 0.55, farbe: "#f3ead8", ohren: "spitz", hoerner: "kuh", schwanz: "kurz", muster: "punkte" }),
  bergretterin: () => figur({ x: 96, y: 88, s: 1, farbe: "#c94a3a", haar: "#3a2b20", hut: "helm", extra: P("M-20 -8 q20 10 40 0", "none", "2.4").replace("#1d1a17", "#f2c14e") + P("M24 -10 q14 10 10 30 q-8 10 -14 0", "none", "2") }) + P("M140 40 l8 14 h-16z", "#c94a3a") + P("M148 54 v40", "none", "2"),
  sonnenritter: () => figur({ x: 100, y: 88, s: 1, farbe: "#c9c4bb", hut: "helm", schild: "#f7d562", extra: P("M18 -16 L44 -50", "none", "4") + C(-24, 6, 5, "#f2c14e", "1.4") }) + strahlen(100, 50, 50, 60, 14),
  morgensterngreif: () => g(P("M-6 -6 Q-50 -50 -80 -24 Q-50 -22 -36 4Z M6 -6 Q50 -54 80 -30 Q54 -22 36 4Z", "#f3ead8") + E(0, 6, 32, 18, "#c99a4a") + C(32, -12, 12, "#f3ead8") + P("M42 -14 q8 0 8 6 q-4 -2 -8 0Z", "#f2c14e") + auge(34, -14, 2.4) + P("M-20 22 v12 M20 22 v12", "none", "3.4") + P("M-32 6 q-20 0 -26 14", "none", "2.4"), 100, 80, 1.1) + strahlen(160, 26, 8, 14, 8) + C(160, 26, 6, "#f7d562"),
  sonnenschild: () => P("M60 30 Q60 90 100 120 Q140 90 140 30 Q100 18 60 30Z", "#f7d562") + strahlen(100, 66, 14, 26, 10) + C(100, 66, 10, "#fff", "1.6"),
  laeuterung: () => P("M100 10 L120 60 L100 130 L80 60Z", "#fbf0c8", "1.6") + P("M60 100 l20 -10 M140 100 l-20 -10", "none", "2") + g(P("M-10 -10 h20 v20 h-20z", "#8f8a84") + P("M-14 -14 l28 28 M14 -14 l-28 28", "none", "2"), 100, 104, 1),
  blendung: () => strahlen(100, 50, 20, 60, 18) + C(100, 50, 16, "#f7d562") + vierbeiner({ x: 100, y: 112, s: 0.55, farbe: "#7a706a", ohren: "spitz", schwanz: "kurz", extra: P("M14 -26 l10 -6 M14 -20 l12 0", "none", "1.6") }),
  morgenrot: () => P("M0 110 Q100 60 200 110 V140 H0Z", "#f3c08a") + C(100, 100, 30, "#f7d562") + strahlen(100, 100, 36, 50, 12) + P("M0 110 H200", "none", "2"),
  adlerhorst: () => P("M40 120 L70 70 L100 90 L140 60 L170 120Z", "#c9c4bb") + E(110, 70, 26, 8, "#8d6748") + [[90, 40], [120, 30], [148, 48]].map(([x, y]) => strahlen(x, y, 6, 11, 8) + C(x, y, 5, "#f7d562")).join(""),
  fledermaus: () => g(P("M0 -4 Q-24 -24 -50 -12 Q-44 -4 -36 0 Q-30 -6 -24 4 Q-16 -2 -10 6Z M0 -4 Q24 -24 50 -12 Q44 -4 36 0 Q30 -6 24 4 Q16 -2 10 6Z", "#4a4252") + E(0, 4, 10, 12, "#4a4252") + P("M-6 -6 l-3 -8 l6 4 M6 -6 l3 -8 l-6 4", "#4a4252") + auge(-3, 0, 1.8) + auge(4, 0, 1.8), 100, 70, 1.3) + C(150, 30, 10, "#f2ecd8"),
  sumpfkroete: () => g(E(0, 0, 32, 20, "#6b7a4a") + C(-14, -16, 8, "#6b7a4a") + C(14, -16, 8, "#6b7a4a") + auge(-14, -17, 2.6) + auge(14, -17, 2.6) + P("M-16 2 q16 8 32 0", "none", "2") + [[-20, 8], [4, 12], [20, 4]].map(([x, y]) => C(x, y, 2.6, "#4a5232", "1")).join("") + P("M-26 14 q-12 6 -16 -2 M26 14 q12 6 16 -2", "none", "3"), 100, 104, 1.1) + E(100, 122, 60, 6, "#5e536d"),
  schattenkatze: () => vierbeiner({ x: 98, y: 96, s: 1, farbe: "#3a3340", breit: 30, hoch: 14, kopfR: 12, ohren: "spitz", schwanz: "duenn", beine: "lang", schnauze: false, extra: C(10, -20, 2.4, "#d9f0a8", "0") }) + P("M30 70 q20 -6 30 4 M140 60 q20 -6 30 4", "none", "1.4"),
  knochenwolf: () => vierbeiner({ x: 98, y: 92, s: 1.1, farbe: "#d6cfc4", ohren: "spitz", schwanz: "duenn", schnauze: "lang", beine: "lang", ruecken: P("M-20 -12 v10 M-10 -14 v12 M0 -14 v12 M10 -13 v11", "none", "1.6") }),
  nebelkraehe: () => vogel({ x: 100, y: 72, s: 1.25, farbe: "#2b2724", fluegel: "offen", fluegelFarbe: "#3a3340", schnabel: "spitz", beine: false }) + P("M20 100 q30 -8 60 0 t60 0 t60 0", "none", "2").replace("#1d1a17", "#e6eef3") + P("M20 100 q30 -8 60 0 t60 0 t60 0", "none", "1"),
  irrlichtmutter: () => P("M100 30 q24 22 12 50 q-12 18 -24 0 q-12 -28 12 -50Z", "#d9f0a8") + auge(95, 62, 2.2) + auge(106, 62, 2.2) + [[60, 90], [140, 86]].map(([x, y]) => P(`M${x} ${y - 20} q12 10 6 24 q-6 8 -12 0 q-6 -14 6 -24Z`, "#d9f0a8") + auge(x - 2, y - 2, 1.5) + auge(x + 3, y - 2, 1.5)).join(""),
  gruftwaechter: () => P("M50 120 V50 Q50 26 100 26 Q150 26 150 50 V120Z", "#7a706a") + P("M76 120 V70 Q76 56 100 56 Q124 56 124 70 V120Z", "#2b2724") + C(92, 84, 3, "#d9f0a8", "1") + C(108, 84, 3, "#d9f0a8", "1") + P("M66 44 h68", "none", "1.6"),
  schattenfuerstin: () => P("M60 60 Q20 30 6 56 Q30 58 50 76Z M140 60 Q180 30 194 56 Q170 58 150 76Z", "#3a3340") + figur({ x: 100, y: 90, s: 1, farbe: "#3a3340", haar: "#1d1a17", hut: "krone", umhang: "#5a2b3a" }) + C(40, 26, 9, "#f2ecd8"),
  nachtstich: () => g(P("M0 -50 L6 -10 H-6Z", "#c9c4bb") + P("M-14 -10 H14 V-5 H-14Z", "#3a3340") + P("M-3 -5 V16 H3 V-5", "#5a2b3a"), 100, 76, 1.2) + P("M40 110 q60 -30 120 0", "none", "1.6") + C(150, 34, 10, "#f2ecd8"),
  moorfluch: () => E(100, 110, 70, 14, "#5e536d") + P("M60 108 q10 -40 40 -50 q30 10 40 50", "none", "2.2") + P("M80 70 q-10 -20 6 -34 M120 70 q10 -20 -6 -34", "none", "1.8") + C(100, 50, 6, "#d9f0a8", "1.4"),
  dunklerhandel: () => g(P("M-50 10 L0 0 L50 10 V40 L0 30 L-50 40Z", "#5e536d") + P("M0 0 V30", "none", "2") + P("M-40 14 l30 -6 M-40 22 l30 -6 M10 8 l30 6 M10 16 l30 6", "none", "1.4").replace("#1d1a17", "#d9f0a8"), 100, 70, 1.3) + C(100, 44, 5, "#d9f0a8", "1.4"),
  grabesruf: () => P("M70 120 V70 Q70 50 100 50 Q130 50 130 70 V120Z", "#a59d92") + P("M100 50 V20", "none", "2") + P("M90 30 q10 -16 20 0", "none", "2") + strahlen(100, 30, 8, 16, 8) + P("M30 120 h140", "none", "2") + P("M90 120 q0 -20 10 -30 q10 10 10 30", "#d9f0a8", "1.4"),
  holzbaer: () => vierbeiner({ x: 98, y: 92, s: 1.2, farbe: "#c9a57a", breit: 34, hoch: 22, kopfR: 15, ohren: "rund", schwanz: "kurz", beine: "kurz", schnauzeFarbe: "#e8dcc3", ruecken: P("M-26 -10 q10 4 20 0 M0 -16 q10 4 20 0 M-16 6 q10 4 20 0", "none", "1.4") }),
  gleitschirm: () => P("M30 50 Q100 0 170 50 L160 58 Q100 18 40 58Z", "#e2694a") + P("M60 40 L60 56 M100 26 V44 M140 40 V56", "none", "1.4") + P("M40 58 L96 110 M160 58 L104 110 M70 46 L98 110 M130 46 L102 110", "none", "1.2") + figur({ x: 100, y: 124, s: 0.35, farbe: "#3f86b3", hut: "helm" }),
  taschenmesser: () => P("M40 90 h100 q12 0 12 12 q0 12 -12 12 h-100 q-12 0 -12 -12 q0 -12 12 -12z", "#c94a3a") + P("M60 90 L120 40 L132 48 L80 90", "#e6e2d6") + P("M140 90 L170 70 L174 76 L150 92", "#e6e2d6") + C(64, 102, 5, "#e6e2d6", "1.4"),
  kuhglocke: () => P("M70 40 h60 l10 70 q-40 14 -80 0z", "#d4a83a") + P("M80 40 q20 -24 40 0", "none", "4") + C(100, 118, 6, "#8f8a84") + P("M70 60 h60", "none", "1.6") + P("M50 50 l-12 -6 M150 50 l12 -6 M44 70 h-14 M156 70 h14", "none", "1.8"),
  wegweiser: () => P("M100 30 V130", "none", "4").replace("#1d1a17", "#8d6748") + P("M100 30 V130", "none", "1.2") + P("M100 40 h60 l12 10 l-12 10 h-60z", "#f2c14e") + P("M100 70 h-60 l-12 10 l12 10 h60z", "#f2c14e") + P("M112 50 h40 M48 80 h40", "none", "1.6") + P("M60 130 h80", "none", "2")

};

export const BAU = { P, C, E, g, auge, vierbeiner, vogel, figur, flamme, funken, welle, strahlen, spirale, baum, pilz, stein };
const cache = {};
export function bild(id, reich, zeichne){
  if (cache[id]) return cache[id];
  const hg = (HG[reich] || HG.N)();
  const motiv = M[id] ? M[id]() : zeichne ? zeichne() : "";
  return cache[id] = `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="fr-zitter"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs><g filter="url(#fr-zitter)">${hg}${motiv}</g></svg>`;
}
export const hatBild = id => !!M[id];
