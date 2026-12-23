/* Klassenhof Sonnweid · Tierbilder (Pipo 22.12.2026: «das ist kein Pferd», «schaue alle Tiere nochmals sehr genau an»)
   Jede Tierart hat hier ihr eigenes Pixelbild mit ihren eigenen Merkmalen (Geweih, Höcker, Rüssel, Kiemen …) statt einer gemeinsamen Form.
   Alle Tiere schauen nach links. Koordinaten: y = 0 ist die Bodenzeile, nach oben negativ.
   HofTierbilder.bild(art, f, ph) → Leinwand ohne Umriss (f = 0/1 stehen, ph = 0…3 laufen) oder null. Wird vor hof.js geladen. */
(function(){
  "use strict";
  const BR = 80, HO = 64, X0 = 26, Y0 = 52;
  const misch = (c, z, a) => { const n = parseInt(c.slice(1), 16), m = parseInt(z.slice(1), 16); let o = 0; for (const s of [16, 8, 0]) o |= Math.round((n >> s & 255) * (1 - a) + (m >> s & 255) * a) << s; return "#" + o.toString(16).padStart(6, "0"); };
  const dunkler = (c, a = .28) => misch(c, "#1a1010", a), heller = (c, a = .16) => misch(c, "#ffffff", a);
  const licht = c => { const n = parseInt(c.slice(1), 16); return (n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };

  /* ---------- Zeichenfläche ---------- */
  function flaeche(farben, f, ph){
    const px = new Array(BR * HO).fill(null), C = { ...farben };
    C.T ||= C.B; C.D ||= dunkler(C.B); C.L ||= heller(C.B); C.N ||= C.D; C.P ||= C.D; C.H ||= "#d8c8a8"; C.M ||= C.D; C.F ||= dunkler(C.B); C.G ||= heller(C.B, .13);
    C.E = licht(C.B) < 62 ? "#f0dc90" : "#1a1010"; C.W = "#f8f4ea"; C.K = "#1a1010"; C.R = "#e88a8a"; C.O = "#f0a030"; C.Y = "#f0d040";
    const z = { f, ph, C, geht: ph !== undefined, dy: ph === 1 || ph === 3 ? -1 : 0, ox: 0, oy: 0, schlag: ph === undefined ? f : ph % 2 };
    const fa = c => C[c] || c;
    z.p = (x, y, c) => { x = Math.round(x + z.ox) + X0; y = Math.round(y + z.oy) + Y0; if (x >= 0 && y >= 0 && x < BR && y < HO) px[y * BR + x] = c === null ? null : fa(c); };
    z.g = (x, y) => px[(Math.round(y + z.oy) + Y0) * BR + Math.round(x + z.ox) + X0];
    z.r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.p(x + i, y + j, c); };
    z.e = (cx, cy, rx, ry, c) => { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1) z.p(x, y, c); };
    z.l = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) z.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, 1, c); };
    z.w = (pts, c, w = 1) => { for (let i = 1; i < pts.length; i++) z.l(...pts[i - 1], ...pts[i], c, w); };
    z.s = (rows, x, y) => rows.forEach((q, j) => [...q].forEach((ch, i) => { if (ch !== "." && ch !== " ") z.p(x + i, y + j, ch); }));
    /* Muster nur auf Fellpixel (Farbe B oder G) im Bereich */
    z.muster = (art, x0, y0, x1, y1, c = "P") => { const m = MUSTER[art]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const v = z.g(x, y); if ((v === C.B || v === C.G) && m(x, y - z.dy)) z.p(x, y, c); } };
    z.px = px; return z;
  }
  const mod = (a, b) => ((a % b) + b) % b;
  const MUSTER = {
    punkte: (x, y) => mod(y, 2) === 0 && mod(x + mod(y, 4), 4) === 0,
    rosetten: (x, y) => { const k = mod(y, 6) < 3 ? 0 : 2, a = mod(x + k, 5), b = mod(y, 3); return (b < 2 && a < 3) && !(a === 1 && b === 1) && !(a === 2 && b === 1); },
    streifen: (x, y) => mod(x + (mod(y, 5) === 4 ? 1 : 0), 3) === 0,
    weit: (x, y) => mod(x, 4) === 0,
    flecken: (x, y) => { const a = mod(x, 9), b = mod(y + Math.floor(x / 9) * 3, 7); return a > 1 && a < 6 && b > 0 && b < 5 && !((a === 2 || a === 5) && (b === 1 || b === 4)); },
    wolken: (x, y) => { const a = mod(x + (mod(y, 6) < 3 ? 0 : 2), 5), b = mod(y, 3); return b < 2 && a < 4 && !(b === 1 && (a === 1 || a === 2)); },
    netz: (x, y) => mod(x + mod(y, 4) * 1, 4) !== 0 && mod(y, 4) !== 3
  };

  /* ---------- Vierbeiner ----------
     l Länge, d Dicke, b Beinlänge, w Beinbreite, k Kopf [Vorlage, x, y], n Halsbreite, t Schwanz, m Muster, form Rücken */
  const KOPF = {
    reh: ["B...B..", "BB.BB..", ".BBBB..", ".BEBBB.", "BBBBBB.", "NLLBB.."],
    ziege: ["..BBB..", ".BBBBDD", "BBEBBB.", "BBBBBB.", "NLLBB..", ".L.....", ".L....."],
    gaemse: ["..BBB.B", ".LBBBB.", "LDEDBB.", "LLDDDB.", "NLLBB.."],
    schaf: ["..BBB..", ".BBBBB.", "BBEBBB.", "BBBBBB.", "NLLLB.."],
    rind: ["..BBBB..", ".BBBBBDD", ".BEBBBB.", "BBBBBBB.", "NNBBBB..", "NNLLB..."],
    zottel: ["..BBBBB.", ".GBGBGBB", ".GBGBGB.", "BBBEBBB.", "NNBBBB..", "NNLLB..."],
    schwein: ["....B.B.", "...BBBB.", "..BEBBBB", "NBBBBBBB", "NBBBBBB.", ".LLLB..."],
    eber: [".....D.D.", "....BBBBB", "...BEBBBB", ".BBBBBBBB", "NBBBBBBB.", "NWLLBBB..", ".W......."],
    warze: [".....D.D.", "....MMMBB", "...BEBBBB", ".BDBBDBBB", "NBBBBBBB.", "NHLLBB...", "HH.......", "H........"],
    nashorn: [".......B.B", "H...BBBBB.", "H..BBBBBBB", "HHBBEBBBBB", "HHBBBBBBBB", "BBBBBBBBB.", "LLLLBBB..."],
    hippo: ["......B.B.", "...BBBBBB.", "..BBEBBBBB", "BBBBBBBBBB", "BDBBBBBBBB", "NNNNNBBBB.", ".NNNNNB..."],
    tapir: ["....L.L.", "...BBBB.", "..BEBBBB", ".BBBBBBB", "BBBBBBB.", "B.LBB...", "B......."],
    pferd: ["....B.B..", "....BBB..", "...BBBBM.", "..BEBBBBM", ".BBBBBBBB", "BBBBLBBB.", "NBBB.....", "NN......."],
    kamel: ["....BB", ".BBBBB", "BBEBB.", "NLBBB.", ".LL..."],
    esel: ["...B...B.", "...BL..BL", "...BL..BL", "....B.BB.", "....BBBB.", "...BBBBM.", "..BEBBBBM", ".BBBBBBB.", "LLBBBBB..", "LLL......"],
    lama: [".B.B..", ".BBB..", ".BEBB.", "BBBBB.", "NLBBB."],
    elch: ["...B....", "..BBBBB.", "..BEBBBB", ".BBBBBBB", "BBBBBBB.", "BBBB....", "NNB.....", "...L....", "...L...."],
    wolf: ["....B..B.", "....BB.BB", "....BBBBB", "...BEBBBB", ".BBBBBBBB", "NLLLLBBB.", "..LLLLB.."],
    fuchs: ["...D...D.", "...BB.BB.", "...BBBBB.", "..BEBBBBB", ".BBBBBBBL", "NLLLLBLL.", "...LLLL.."],
    fennek: ["..B....B.", "..BR..BR.", "..BRB.BR.", "..BBBBBB.", "..BEBBBB.", "NLLLBBB..", "..LLLB..."],
    hund: ["....BBBB.", "...BBBBDD", "...EBBBDD", "BBBBBBBDD", "NBLLBBBD.", ".LLLLBB.."],
    hyaene: ["....BB.BB", "....BBBBB", "...BBBBBB", "..DEBBBBB", "DDBBBBBB.", "NDDLBBB.."],
    wildhund: ["...DD.DD.", "...DD.DD.", "...BBBBB.", "..DEBBBB.", "DDDBBBBB.", "NDDLBB..."],
    dachs: ["....W.W.", "..WWWWWB", ".DDDEDDB", "WWWWWWBB", "NLDDDBB."],
    waschbaer: ["...L..L..", "..LBBBBL.", "..WWBWWB.", ".DDEDDDBB", "WWWWBBBB.", "NWWWBB..."],
    rotpanda: ["..W...W..", "..WW.WWB.", "..BWBBWB.", ".WBEBBBWB", "WWWBBBWB.", "NWWWBB..."],
    marder: ["...L.L.", "..BBBBB", ".BEBBBB", "NBBBBBB", ".LLLBB."],
    otter: ["...B.B.", "..BBBBB", ".BEBBBB", "NLBBBBB", "LLLLBB."],
    nasen: [".....B.B", "....BBBB", "...BEBBB", ".BBBBBB.", "NLLLBB.."],
    erdferkel: [".....B.B.", ".....BRBR", ".....BRBR", "....BBBBB", "...BEBBB.", ".BBBBBB..", "NLLBB...."],
    teufel: ["...R.R.", "..BBBBB", ".BEBBBB", "RBBBBBB", "RWWBBB."],
    schnabel: ["...BBBB", "..BEBBB", "DDDBBBB", "DDDDBB."],
    grosskatze: ["..B...B.", "..BBBBBB", ".BBEBBBB", ".LLBBBBB", "NLLLBBB.", ".LLLBB.."],
    baer: ["....B..B.", "...BBBBBB", "..BBBBBBB", ".LLEBBBBB", "NLLLBBBBB", ".LLLBBBB."],
    capy: ["....D.D.", "..BBBBBB", ".BBEBBBB", "BBBBBBBB", "NBBBBBBB", "NBBBBBB."],
    nager: ["...B.B.", "..BBBBB", ".BEBBBB", "NBBBBBB", ".LLLBB."]
  };
  /* Hörner und Geweihe: x, y = Ansatz oben auf dem Kopf */
  const HORN = {
    ziege: (z, x, y) => z.w([[x, y], [x + 1, y - 2], [x + 3, y - 3]], "H"),
    steinbock: (z, x, y) => { z.w([[x, y], [x, y - 3], [x + 2, y - 6], [x + 5, y - 7], [x + 8, y - 5]], "H", 2); for (const [a, b] of [[0, -2], [1, -4], [3, -6], [6, -6]]) z.p(x + a, y + b, "D"); },
    gaemse: (z, x, y) => { z.w([[x, y], [x, y - 4], [x + 1, y - 5], [x + 2, y - 4]], "K"); },
    mufflon: (z, x, y) => { z.w([[x, y], [x + 2, y - 2], [x + 5, y - 1], [x + 6, y + 2], [x + 4, y + 4], [x + 2, y + 3]], "H", 2); z.p(x + 3, y - 2, "D"); z.p(x + 6, y, "D"); z.p(x + 5, y + 4, "D"); },
    rind: (z, x, y) => { z.w([[x, y], [x - 2, y - 1], [x - 2, y - 2]], "H"); z.w([[x + 3, y], [x + 5, y - 1], [x + 5, y - 2]], "H"); },
    lang: (z, x, y) => { z.w([[x, y + 1], [x - 4, y], [x - 5, y - 3]], "H"); z.w([[x + 3, y + 1], [x + 7, y], [x + 8, y - 3]], "H"); },
    bueffel: (z, x, y) => { z.r(x - 1, y, 5, 1, "H"); z.w([[x - 1, y], [x - 3, y + 1], [x - 4, y - 1]], "H"); z.w([[x + 4, y], [x + 6, y + 1], [x + 7, y - 1]], "H"); },
    sichel: (z, x, y) => { z.w([[x + 1, y], [x + 5, y - 1], [x + 8, y - 4], [x + 8, y - 6]], "H", 2); },
    gnu: (z, x, y) => { z.w([[x, y + 1], [x - 2, y], [x - 2, y - 2], [x, y - 3]], "H"); z.w([[x + 3, y + 1], [x + 5, y], [x + 5, y - 2], [x + 4, y - 3]], "H"); },
    moschus: (z, x, y) => { z.w([[x, y], [x + 2, y + 1], [x + 1, y + 4], [x - 1, y + 4]], "H", 2); },
    oryx: (z, x, y) => { z.l(x, y, x + 5, y - 9, "K"); z.l(x + 2, y, x + 7, y - 9, "D"); },
    antilope: (z, x, y) => { z.w([[x - 1, y], [x, y - 3], [x - 1, y - 6]], "H"); z.w([[x + 3, y], [x + 4, y - 3], [x + 3, y - 6]], "H"); },
    schraube: (z, x, y) => { [[1, 0], [2, 1], [3, 2], [3, 3], [2, 4], [2, 5], [3, 6], [4, 7], [5, 8], [5, 9]].forEach(([a, b]) => z.r(x + a, y - b, b > 7 ? 1 : 2, 1, b % 3 === 1 ? "D" : "H")); },
    spiess: (z, x, y) => { z.l(x, y, x + 1, y - 2, "H"); },
    geweih: (z, x, y) => { z.w([[x, y], [x - 1, y - 3], [x, y - 6], [x - 1, y - 8]], "H"); z.w([[x, y - 1], [x - 3, y - 3]], "H"); z.w([[x, y - 5], [x - 3, y - 6]], "H"); z.w([[x + 3, y], [x + 5, y - 3], [x + 5, y - 6], [x + 7, y - 8]], "H"); z.w([[x + 5, y - 3], [x + 7, y - 4]], "H"); z.w([[x + 5, y - 6], [x + 4, y - 8]], "H"); },
    ren: (z, x, y) => { z.w([[x, y], [x + 4, y - 3], [x + 5, y - 7], [x + 2, y - 10], [x - 1, y - 10]], "H"); z.l(x + 4, y - 5, x + 1, y - 6, "H"); z.l(x + 4, y - 9, x + 3, y - 11, "H"); z.w([[x, y], [x - 3, y - 2], [x - 4, y - 1]], "H"); z.p(x - 4, y - 3, "H"); },
    schaufel: (z, x, y) => { z.l(x, y, x + 2, y - 2, "H"); z.r(x + 1, y - 5, 7, 3, "H"); z.r(x + 2, y - 6, 6, 1, "H"); for (const k of [0, 2, 4, 6]) z.p(x + 1 + k, y - 7, "H"); z.p(x, y - 4, "H"); z.p(x - 1, y - 5, "H"); }
  };
  const SCHWANZ = {
    stummel: (z, x, y) => z.r(x, y, 1, 2, "T"),
    wedel: (z, x, y) => { z.r(x, y - 1 - z.schlag, 1, 2, "W"); z.p(x, y + 1, "T"); },
    quaste: (z, x, y, o) => { const h = o.d + o.b - 4, s = z.schlag; z.l(x, y, x + s, y + h - 2, "B"); z.r(x + s, y + h - 2, s ? 1 : 1, 3, "D"); z.p(x + s + 1, y + h - 1, "D"); },
    lang: (z, x, y, o) => { const s = z.schlag; z.w([[x, y + 1], [x + 2, y + 3], [x + 4, y + 3], [x + 6, y + 1 - s], [x + 6, y - 2 - s]], "T"); z.p(x + 6, y - 2 - s, o.spitze || "T"); if (o.spitze){ z.p(x + 6, y - 3 - s, o.spitze); z.p(x + 7, y - 2 - s, o.spitze); } if (o.ring) for (const [a, b] of [[2, 3], [4, 3], [6, 1 - s]]) z.p(x + a, y + b, "P"); },
    dick: (z, x, y, o) => { const s = z.schlag; z.w([[x, y + 1], [x + 2, y + 3], [x + 4, y + 3], [x + 6, y + 1 - s], [x + 6, y - 2 - s]], "T", 2); if (o.ring) for (const [a, b] of [[2, 3], [4, 3], [6, 1 - s], [6, -1 - s]]) z.r(x + a, y + b, 1, 1, "P"); },
    busch: (z, x, y, o) => { const s = z.schlag; z.l(x, y + 1, x + 2, y + 2, "T", 2); z.e(x + 5, y + 3 - s, 3, 1.6, "T"); z.r(x + 7, y + 2 - s, 2, 2, o.spitze || "T"); },
    ringe: (z, x, y) => { const s = z.schlag; for (let k = 0; k < 9; k++) z.r(x + k, y + 2 - s * (k > 4 ? 1 : 0), 1, 3 - (k === 0 || k === 8 ? 1 : 0), k % 3 === 2 ? "D" : "T"); },
    hoch: (z, x, y, o) => { const s = z.schlag; z.w([[x, y], [x + 1, y - 3], [x + 1 + s, y - 6]], "T"); if (o.ring) for (const k of [1, 3, 5]) z.p(x + 1, y - k, "P"); if (o.spitze) z.p(x + 1 + s, y - 6, o.spitze); },
    schweif: (z, x, y, o) => { const h = o.d + o.b - 5, s = z.schlag; z.r(x - 1, y, 2, 2, "M"); z.r(x + 1, y + 1, 2, h - 1, "M"); z.r(x + 1 + s, y + h, 2, 2, "M"); z.p(x + 3, y + 3, "M"); },
    ringel: (z, x, y) => { z.p(x, y + 1, "T"); z.p(x + 1, y, "T"); z.p(x + 1, y - 1 + z.schlag, "T"); },
    haengt: (z, x, y, o) => { z.l(x, y, x + 1 + z.schlag, y + Math.min(6, o.d), "T", 2); },
    keil: (z, x, y, o) => { z.w([[x - 1, y + 2], [x + 3, y + 4], [x + 7, y + o.d + o.b - 2]], "T", 2); },
    breit: (z, x, y) => { z.r(x, y + 1, 7, 3, "D"); z.r(x + 1, y + 4, 5, 1, "D"); },
    keiner: () => {}
  };
  function bein(z, x, oben, w, c, huf, nr, sw, pfote){
    /* nr 0 = Gruppe A (vorne nah, hinten fern), 1 = Gruppe B */
    const ph = z.ph; let dx = 0, heb = 0;
    if (ph === 0) dx = nr ? sw : -sw; else if (ph === 2) dx = nr ? -sw : sw; else if (ph === 1 && nr) heb = 1; else if (ph === 3 && !nr) heb = 1;
    const unten = heb ? -(sw > 1 ? 2 : 1) : 0, n = Math.max(1, unten - oben);
    for (let y = oben; y <= unten; y++){ const t = (y - oben) / n, xo = heb ? (sw > 1 ? -Math.round(Math.sin(t * 3)) : 0) : Math.round(dx * t); z.r(x + xo, y, w, 1, y === unten ? huf : c); if (y === unten && pfote) z.p(x + xo - 1, y, huf); }
  }
  function tier(z, o){
    const { l, d, b } = o, w = o.w || 2, sw = Math.max(1, Math.round(b * .4)); z.takt = 70 + sw * 60; const y = z.dy, oben = -(b + d) + y + 1 - 0, unten = -b + y, huf = o.huf || "D", bc = o.bc || "B", bf = o.bf || (bc === "B" ? "F" : dunkler(z.C[bc] || bc));
    const beine = (nah) => { const h = unten - 1; if (!nah){ const eng = l < 14 || w > 2 ? 0 : 1, wf = Math.min(w, 2); bein(z, w + 1 + eng, h, wf, bf, huf, 1, sw, o.pfote); bein(z, l - w - wf - 1 - eng, h, wf, bf, huf, 0, sw, o.pfote); } else { bein(z, 1, h, w, bc, huf, 0, sw, o.pfote); bein(z, l - w - 1, h, w, bc, huf, 1, sw, o.pfote); } };
    beine(false);
    if (o.t) SCHWANZ[o.t](z, l, oben + 1, o);
    /* Rumpf */
    for (let j = 0; j < d; j++){ const ein = (j === 0 || j === d - 1) ? 1 : 0; z.r(ein, oben + j, l - 2 * ein, 1, j === 0 ? "G" : "B"); }
    const x1 = l - 1;
    if (o.form === "buckel"){ z.e(l * .28, oben + 1, l * .24, 2.4, "B"); z.e(l * .28, oben - 0, l * .2, 1, "G"); }
    if (o.form === "schraeg"){ z.r(1, oben - 1, Math.round(l * .5), 1, "G"); z.r(1, oben, Math.round(l * .7), 1, "B"); z.r(1, oben - 1, 2, 1, "B"); }
    if (o.form === "rund"){ z.r(3, oben - 1, l - 6, 1, "G"); z.r(2, oben, l - 4, 1, "B"); }
    if (o.form === "hinten"){ z.r(Math.round(l * .45), oben - 1, Math.round(l * .45), 1, "G"); }
    if (o.form === "hoecker1") z.e(l * .5, oben - 1, 3.6, 3, "B"), z.e(l * .5, oben - 3, 2, 1, "G");
    if (o.form === "hoecker2"){ for (const q of [.28, .72]){ z.e(l * q, oben - 1, 2, 3, "B"); z.p(Math.round(l * q), oben - 4, "D"); } }
    if (!o.ohneBauch) z.r(2, unten, l - 4, 1, "L");
    if (o.nah) o.nah(z, oben, unten, l);
    if (o.m) z.muster(o.m, o.mx === undefined ? 0 : o.mx, oben - 4, x1, unten);
    beine(true);
    if (o.beinmuster) z.muster(o.beinmuster, 0, unten, x1, -1);
    /* Hals und Kopf */
    const [name, kx, ky] = o.k, K = KOPF[name], hx = kx, hy = ky + y + (z.geht ? 0 : z.f ? (o.nick === 0 ? 0 : 0) : 0);
    const n = o.n || 4, kb = K[0].length;
    if (o.n !== 0){ z.w([[0, oben + 1], [hx + kb - n - 1, hy + K.length - 3]], "B", n); z.l(0, oben + 2, hx + kb - n - 1, hy + K.length - 2, "B", n); }
    if (o.hals) o.hals(z, hx, hy, oben);
    if (o.halsmuster) z.muster(o.halsmuster, hx, hy, 8, oben + 3);
    if (o.maehne) z.w([[hx + kb - 1, hy + 1], [Math.max(3, hx + kb + 1), oben]], "M", o.maehne);
    z.s(K, hx, hy);
    if (o.h) HORN[o.h](z, hx + (o.hx || 3), hy + (o.hy || -1) + 0);
    if (o.kopf) o.kopf(z, hx, hy, oben);
  }
  const Q = o => z => tier(z, o);

  const BILD = {}, setz = o => Object.assign(BILD, o);
  window.HofTierbilder = { BILD, setz, Q, KOPF, HORN, SCHWANZ, MUSTER, bein, tier, dunkler, heller, misch, licht };
  const speicher = new Map();
  const LAGEN = [[0], [1], [0, 0], [0, 1], [0, 2], [0, 3]];
  HofTierbilder.bild = function(a, f, ph){
    const mal = BILD[a.id]; if (!mal) return null;
    let e = speicher.get(a.id);
    if (!e){ /* gemeinsamer Ausschnitt für alle Bilder, damit beim Laufen nichts springt */
      const farben = a.f || HofTierbilder.FARBEN && HofTierbilder.FARBEN[a.id] || { B: "#a08060" };
      let takt = 130; const F = LAGEN.map(([q, p]) => { const z = flaeche(farben, q, p); mal(z); if (z.takt) takt = z.takt; return z.px; });
      let x0 = BR, x1 = 0, y0 = HO, y1 = 0;
      for (const px of F) px.forEach((c, i) => { if (c){ const x = i % BR, y = (i - x) / BR; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
      e = F.map(px => { const c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; const g = c.getContext("2d"); px.forEach((q, i) => { if (q){ g.fillStyle = q; g.fillRect(i % BR - x0, Math.floor(i / BR) - y0, 1, 1); } }); return c; });
      e.takt = takt; speicher.set(a.id, e);
    }
    return e[ph === undefined ? f % 2 : 2 + ph % 4];
  };

  /* Dauer eines Laufbildes in ms: lange Beine machen längere, ruhigere Schritte, damit die Füsse nicht rutschen */
  HofTierbilder.takt = id => (speicher.get(id) || {}).takt || 130;

  /* ================= Huftiere ================= */
  HofTierbilder.FARBEN = { kuh: { B: "#f4f0e8", L: "#e4dccf", D: "#4a3a32", N: "#f0a8a8", P: "#3a2e2a", H: "#e0d0a8" }, schaf: { B: "#f4efe4", L: "#ddd5c6", D: "#3a3234", G: "#ffffff" }, schwein: { B: "#f4a8a0", L: "#f8c0b8", D: "#b86a68", N: "#d87a78" } };
  const euter = (z, o, u, l) => { z.r(l - 7, u + 1, 3, 1, "R"); };
  setz({
    kuh: z => { /* Pipo 23.12. «die Kuh musst du nochmals neu zeichnen»: von Hand gezeichnet – breites rosa Maul, Blesse, Hörner, Ohr, grosse Flecken, Euter, Schwanz mit Quaste */
      const y = z.dy, nick = z.geht ? y : z.f, s = z.geht ? [0, 1, 0, -1][z.ph] : z.f;
      const lauf = (x, k, fern) => { const v = z.geht ? [-2, 0, 2, 0][(z.ph + k) % 4] : 0, hoch = z.geht && (z.ph + k) % 4 === 3 ? 1 : 0, c = fern ? "F" : "B";
        z.r(x, -8 + y, 3, 4 - y, c); z.w([[x, -5], [x + v, -2 - hoch]], c, 3); z.r(x + v, -1 - hoch, 3, 2, "K2"); if (!fern) z.r(x + v + 2, -4 - hoch, 1, 3, "L"); };
      z.C.K2 = "#3a2a24"; z.C.F = "#b8ab9c"; z.C.L = "#d9cfc0"; z.C.P = "#352a28"; z.C.D = "#241c1c"; z.C.N = "#f2a6a4"; z.C.S = "#d07c80";
      lauf(5, 2, 1); lauf(15, 0, 1);
      z.w([[21, -16 + y], [22, -14 + y], [22 + s, -8 + y]], "B"); z.r(21 + s, -8 + y, 3, 3, "P"); z.p(22 + s, -5 + y, "P");
      z.r(12, -6 + y, 6, 3, "N"); z.r(13, -3 + y, 1, 1, "S"); z.r(16, -3 + y, 1, 1, "S"); z.r(12, -4 + y, 6, 1, "S");
      z.s(["..BBBBPPPPPBBBBBPPPP.", "BBBBBPPPPPPPBBBBPPPPP", "BBBBBPPPPPPPBBBBBPPPP", "BBPPBPPPPPPPBBBBBBPPB", "BPPPPBPPPPPBBBBBBBBBB", "BPPPPBBPPPBBBBPPBBBBB", "BBPPBBBBBBBBBPPPPBBBB", "BBBBBBBBBBBBBPPPPBBBB", "LBBBBBBBBBBBBBPPBBBBL", ".LLLLLLLLLLL...LLLLL."], 0, -16 + y);
      lauf(1, 0); lauf(18, 2); z.r(17, -8 + y, 4, 2, "B");
      z.s(["..H...H...", "..HH.HH...", "..PBBBP.PP", ".PPBBKBPPP", ".PPBBKBPP.", "BBBBBPPPP.", "NNNNBBPPP.", "NSNNBBPP..", "NNNNNBB...", ".SSSS....."], -7, -20 + nick);
    },
    ziege: Q({ l: 12, d: 6, b: 5, k: ["ziege", -5, -15], h: "ziege", t: "wedel", n: 3 }),
    esel: Q({ l: 15, d: 7, b: 6, k: ["esel", -7, -20], t: "quaste", n: 4, maehne: 1 }),
    zwergesel: Q({ l: 12, d: 6, b: 4, k: ["esel", -7, -17], t: "quaste", n: 4, maehne: 1, nah: (z, o) => z.r(3, o, 1, 4, "D") }),
    wasserbueffel: Q({ l: 18, d: 8, b: 4, k: ["rind", -6, -13], h: "sichel", hx: 2, hy: 0, t: "quaste", n: 5 }),
    hochlandrind: Q({ l: 17, d: 8, b: 4, k: ["zottel", -6, -14], h: "lang", hx: 2, t: "quaste", n: 5, nah: (z, o, u, l) => { for (let x = 1; x < l - 1; x += 2){ z.r(x, u + 1, 1, 1 + x % 3, "B"); z.r(x + 1, o + 3, 1, 3, "F"); } } }),
    reh: Q({ l: 11, d: 5, b: 6, w: 1, k: ["reh", -5, -16], t: "wedel", n: 3 }),
    hirsch: Q({ l: 14, d: 6, b: 7, k: ["reh", -5, -19], h: "geweih", hx: 2, hy: 1, t: "wedel", n: 4 }),
    rentier: Q({ l: 14, d: 6, b: 6, k: ["reh", -6, -17], h: "ren", hx: 2, hy: 1, t: "wedel", n: 4, hals: (z, x, y, o) => { z.r(0, o + 1, 2, 5, "L"); z.p(-1, o + 1, "L"); z.p(-1, o + 2, "L"); } }),
    sikahirsch: Q({ l: 13, d: 6, b: 6, k: ["reh", -5, -17], h: "geweih", hx: 2, hy: 1, t: "wedel", n: 4, m: "punkte" }),
    sumpfhirsch: Q({ l: 14, d: 6, b: 7, k: ["reh", -5, -19], h: "geweih", hx: 2, hy: 1, t: "wedel", n: 4, bc: "D" }),
    elch: Q({ l: 17, d: 8, b: 8, k: ["elch", -8, -19], h: "schaufel", hx: 4, hy: 1, t: "stummel", n: 5, form: "buckel", bc: "L" }),
    muntjak: Q({ l: 10, d: 5, b: 4, w: 1, k: ["reh", -5, -13], h: "spiess", hx: 3, hy: 1, t: "wedel", n: 3, form: "rund" }),
    kantschil: Q({ l: 9, d: 5, b: 4, w: 1, k: ["reh", -5, -12], t: "wedel", n: 3, form: "hinten", hals: (z, x, y, o) => { z.p(0, o + 2, "L"); z.p(1, o + 3, "L"); } }),
    wildschwein: Q({ l: 15, d: 8, b: 3, k: ["eber", -7, -10], t: "quaste", n: 5, form: "schraeg", nah: (z, o) => { for (let x = 1; x < 11; x += 2) z.p(x, o - 2, "D"); } }),
    warzenschwein: Q({ l: 14, d: 7, b: 4, k: ["warze", -7, -11], t: "hoch", spitze: "D", n: 5, nah: (z, o) => { z.r(2, o - 1, 7, 1, "D"); z.r(3, o - 2, 3, 1, "D"); } }),
    schwein: Q({ l: 14, d: 8, b: 2, k: ["schwein", -5, -10], t: "ringel", n: 5 }),
    minischwein: Q({ l: 10, d: 6, b: 2, k: ["schwein", -5, -8], t: "ringel", n: 4, m: "flecken" }),
    wollschwein: Q({ l: 14, d: 8, b: 3, k: ["schwein", -5, -11], t: "ringel", n: 5, nah: (z, o, u, l) => { for (let y = o; y < u; y++) for (let x = 1 + (y & 1); x < l - 1; x += 3) z.p(x, y, "G"), z.p(x + 1, y, "F"); for (let x = 2; x < l - 2; x += 3) z.p(x, o - 1, "B"); } }),
    steinbock: Q({ l: 13, d: 7, b: 5, k: ["ziege", -5, -15], h: "steinbock", hx: 3, hy: 0, t: "stummel", n: 4 }),
    gaemse: Q({ l: 12, d: 6, b: 6, k: ["gaemse", -5, -15], h: "gaemse", hx: 3, hy: 0, t: "stummel", n: 3, nah: (z, o, u, l) => z.r(2, o, l - 4, 1, "D") }),
    schneeziege: Q({ l: 13, d: 8, b: 4, k: ["ziege", -5, -14], h: "gaemse", hx: 3, hy: 0, t: "stummel", n: 4, form: "buckel", nah: (z, o, u, l) => { for (let x = 1; x < l - 1; x += 2) z.r(x, u + 1, 1, 2, "B"); } }),
    zwergziege: Q({ l: 10, d: 6, b: 3, k: ["ziege", -5, -12], h: "ziege", hx: 3, t: "wedel", n: 3, nah: (z, o, u) => { z.r(4, o, 3, 6, "L"); } }),
    angoraziege: Q({ l: 12, d: 7, b: 3, k: ["ziege", -5, -13], h: "ziege", hx: 3, t: "stummel", n: 4, nah: (z, o, u, l) => { for (let x = 1; x < l - 1; x++) z.r(x, u + 1, 1, 1 + x % 2, x % 2 ? "B" : "D"); for (let y = o + 1; y < u; y++) for (let x = 2 + (y % 2) * 2; x < l - 1; x += 4) z.p(x, y, "D"); } }),
    takin: Q({ l: 16, d: 8, b: 4, k: ["rind", -6, -13], h: "gnu", hx: 2, hy: -1, t: "stummel", n: 5, form: "buckel", bc: "D" }),
    mufflon: Q({ l: 13, d: 6, b: 5, k: ["schaf", -5, -14], h: "mufflon", hx: 2, hy: 0, t: "stummel", n: 4, nah: (z, o) => z.r(5, o + 1, 4, 3, "L") }),
    yak: Q({ l: 17, d: 8, b: 4, k: ["zottel", -6, -12], h: "lang", hx: 2, t: "busch", n: 5, form: "buckel", nah: (z, o, u, l) => { for (let x = 0; x < l; x++) z.r(x, u, 1, 2 + x % 3, x % 3 ? "B" : "L"); } }),
    nashorn: Q({ l: 18, d: 9, b: 4, w: 3, k: ["nashorn", -9, -13], t: "quaste", n: 6, nah: (z, o, u) => { z.l(5, o + 1, 5, u - 1, "F"); z.l(13, o + 1, 13, u - 1, "F"); } }),
    nilpferd: Q({ l: 18, d: 9, b: 2, w: 3, k: ["hippo", -8, -11], t: "stummel", n: 6 }),
    antilope: Q({ l: 12, d: 5, b: 7, w: 1, k: ["reh", -5, -17], h: "antilope", hx: 2, hy: 1, t: "wedel", n: 3, nah: (z, o, u, l) => z.r(1, u - 1, l - 3, 1, "D") }),
    gnu: Q({ l: 15, d: 7, b: 6, k: ["rind", -6, -15], h: "gnu", hx: 2, t: "haengt", n: 4, form: "schraeg", m: "weit", maehne: 2, kopf: (z, x, y) => { z.r(x, y + 3, 4, 3, "D"); z.r(x + 1, y + 6, 1, 2, "D"); z.r(x + 3, y + 6, 1, 3, "D"); } }),
    tapir: Q({ l: 16, d: 8, b: 3, k: ["tapir", -6, -11], t: "stummel", n: 5, form: "rund" }),
    schabrackentapir: Q({ l: 17, d: 8, b: 3, k: ["tapir", -6, -11], t: "stummel", n: 5, form: "rund", nah: (z, o, u, l) => z.r(6, o - 1, l - 8, 9, "L") }),
    dromedar: Q({ l: 16, d: 6, b: 8, k: ["kamel", -7, -20], t: "quaste", n: 3, form: "hoecker1", hals: (z, x, y, o) => { z.w([[1, o + 2], [-2, o + 2], [-3, y + 3]], "B", 3); } }),
    trampeltier: Q({ l: 17, d: 7, b: 7, k: ["kamel", -7, -19], t: "quaste", n: 3, form: "hoecker2", hals: (z, x, y, o) => { z.w([[1, o + 2], [-2, o + 2], [-3, y + 3]], "B", 3); z.l(-2, o + 5, 1, o + 5, "D"); z.p(-3, o + 3, "D"); } }),
    kudu: Q({ l: 14, d: 6, b: 7, k: ["reh", -5, -18], h: "schraube", hx: 1, hy: 1, t: "wedel", n: 4, m: "weit", mx: 4 }),
    sitatunga: Q({ l: 13, d: 6, b: 6, k: ["reh", -5, -16], h: "schraube", hx: 1, hy: 1, t: "wedel", n: 4, m: "weit", mx: 4, form: "hinten" }),
    oryx: Q({ l: 14, d: 6, b: 6, k: ["reh", -5, -16], h: "oryx", hx: 2, hy: 1, t: "quaste", n: 4, bc: "D", kopf: (z, x, y) => { z.r(x + 1, y + 4, 2, 1, "D"); z.p(x + 2, y + 2, "D"); z.p(x + 4, y + 4, "D"); } }),
    addax: Q({ l: 14, d: 6, b: 5, k: ["reh", -5, -15], h: "schraube", hx: 1, hy: 1, t: "quaste", n: 4, kopf: (z, x, y) => { z.r(x + 2, y + 2, 3, 1, "N"); } }),
    gaur: Q({ l: 18, d: 9, b: 4, k: ["rind", -6, -14], h: "rind", hx: 2, t: "quaste", n: 5, form: "buckel", bc: "P" }),
    capybara: Q({ l: 14, d: 8, b: 2, k: ["capy", -6, -12], n: 5, form: "rund" }),
    wisent: Q({ l: 17, d: 8, b: 4, k: ["rind", -6, -12], h: "rind", hx: 3, t: "quaste", n: 6, form: "buckel", nah: (z, o, u) => { z.e(3, o + 3, 4, 5, "D"); z.r(0, u, 4, 3, "D"); }, kopf: (z, x, y) => { z.r(x + 1, y + 6, 2, 2, "D"); } }),
    bueffel: Q({ l: 17, d: 8, b: 4, k: ["rind", -6, -13], h: "bueffel", hx: 2, hy: 0, t: "quaste", n: 5 }),
    moschusochse: Q({ l: 16, d: 9, b: 2, k: ["rind", -6, -11], h: "moschus", hx: 3, hy: 1, n: 6, form: "buckel", nah: (z, o, u, l) => { for (let x = 0; x < l; x++) z.r(x, u - 2, 1, 3 + x % 2, x % 3 ? "B" : "L"); z.r(5, o, 6, 1, "L"); } }),
    alpaka: Q({ l: 11, d: 7, b: 5, k: ["lama", -4, -20], t: "stummel", n: 4, hals: (z, x, y, o) => { z.r(-1, y + 4, 4, 10, "B"); z.r(x + 1, y - 1, 3, 2, "G"); for (let k = 0; k < 6; k++) z.p(k % 2 ? 0 : 2, y + 5 + k, "L"); }, kopf: (z, x, y) => z.r(x + 1, y, 3, 1, "G") }),
    lama: Q({ l: 12, d: 6, b: 6, k: ["lama", -4, -21], t: "wedel", n: 3, hals: (z, x, y, o) => z.r(-1, y + 4, 3, 11, "B"), m: "flecken" }),
    okapi: Q({ l: 13, d: 6, b: 7, k: ["reh", -6, -20], t: "quaste", n: 4, form: "schraeg", bc: "P", nah: (z, o, u, l) => { for (let k = 0; k < 6; k += 2) z.r(l - 5, o + k + 1, 5, 1, "P"); }, kopf: (z, x, y) => { z.r(x + 1, y + 3, 2, 2, "P"); z.p(x + 2, y + 3, "K"); for (let k = -6; k < -1; k += 2){ z.r(1, k, 2, 1, "D"); z.r(10, k, 2, 1, "D"); } } }),
    giraffe: Q({ l: 12, d: 6, b: 8, k: ["reh", -5, -28], t: "quaste", n: 3, form: "schraeg", bc: "L", m: "netz", hals: (z, x, y, o) => { z.w([[1, o + 2], [-1, y + 4]], "B", 3); z.muster("netz", -3, y + 4, 4, o + 2); z.l(4, o, 2, y + 4, "D"); }, kopf: (z, x, y) => { z.r(x + 2, y - 2, 1, 3, "D"); z.r(x + 4, y - 2, 1, 3, "D"); z.p(x, y, null); z.p(x, y + 1, null); z.p(x + 1, y, null); z.p(x + 1, y + 1, "B"); } }),
    schaf: z => { tier(z, { l: 13, d: 7, b: 3, k: ["schaf", -4, -11], n: 0, bc: "D", bf: "D", ohneBauch: 1, nah: (z, o, u, l) => { for (let x = 1; x < l; x += 3){ z.e(x, o, 1.6, 1.2, "G"); z.e(x, u, 1.6, .8, "L"); } z.e(l - 1, o + 3, 1, 2, "B"); z.p(4, o + 3, "L"); z.p(8, o + 2, "L"); z.p(6, o + 5, "L"); z.p(10, o + 4, "L"); }, kopf: (z, x, y) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) if (z.g(x + i, y + j) && KOPF.schaf[j][i] !== ".") z.p(x + i, y + j, "D"); z.p(x + 2, y + 2, "W"); z.e(x + 4, y, 2, 1, "G"); z.p(x + 6, y + 2, "D"); } }); }
  });

  /* ================= Pferde-Verwandte ================= */
  const F_PFERD = o => Q({ l: 15, d: 7, b: 6, k: ["pferd", -6, -18], t: "schweif", n: 5, maehne: 2, ...o });
  setz({
    zebra: z => { z.C.M = "#2a2a2a"; z.C.F = "#d0ccc4"; F_PFERD({ m: "streifen", halsmuster: "streifen", beinmuster: "ringel", t: "quaste" })(z); },
    maultier: z => { z.C.M = z.C.T; F_PFERD({ kopf: (z, x, y) => { z.r(x + 3, y - 2, 1, 3, "B"); z.r(x + 6, y - 2, 1, 3, "B"); z.r(x, y + 5, 2, 1, "N"); } })(z); },
    pony: z => { z.C.M = "#fffaf0"; F_PFERD({ l: 13, b: 4, k: ["pferd", -6, -15], maehne: 3, kopf: (z, x, y) => { z.r(x + 4, y + 1, 1, 2, "M"); } })(z); },
    shetlandpony: z => { z.C.M = "#2a1a12"; F_PFERD({ l: 12, d: 7, b: 3, k: ["pferd", -6, -14], m: "flecken", maehne: 3, kopf: (z, x, y) => { z.r(x + 4, y + 1, 1, 2, "M"); z.p(x + 3, y + 2, "M"); } })(z); }
  });
  MUSTER.ringel = (x, y) => mod(y, 2) === 0;

  /* ================= Katzen ================= */
  const KATZE = o => Q({ l: 16, d: 6, b: 4, k: ["grosskatze", -5, -12], t: "lang", n: 5, pfote: 1, huf: "F", ...o });
  HofTierbilder.FARBEN.katze = { B: "#e88a30", L: "#f8dcb0", D: "#a85a1a", N: "#e88a8a", P: "#b8601e" };
  setz({
    katze: KATZE({ l: 10, d: 4, b: 3, k: ["grosskatze", -5, -10], m: "streifen", mx: 3, t: "hoch", ring: 1, n: 4, kopf: (z, x, y) => { z.p(x + 2, y + 2, "K"); z.p(x + 3, y + 1, "P"); } }),
    loewe: KATZE({ k: ["grosskatze", -6, -13], spitze: "H", hals: (z, x, y) => { z.e(x + 5, y + 3, 5, 5.4, "H"); z.e(x + 6, y + 6, 4, 3.6, "H"); z.e(x + 5, y + 2, 3, 3, "M"); } }),
    tiger: KATZE({ m: "streifen", ring: 1, halsmuster: "streifen", kopf: (z, x, y) => { z.p(x + 4, y + 1, "P"); z.r(x + 6, y + 3, 2, 1, "P"); } }),
    leopard: KATZE({ m: "rosetten", ring: 1 }), jaguar: KATZE({ d: 7, m: "rosetten", ring: 1, k: ["grosskatze", -5, -13], kopf: (z, x, y) => { z.p(x + 5, y + 2, "P"); } }),
    gepard: KATZE({ d: 5, b: 6, w: 1, m: "punkte", ring: 1, k: ["grosskatze", -5, -14], n: 3, kopf: (z, x, y) => { z.l(x + 3, y + 3, x + 2, y + 4, "P"); z.p(x + 6, y + 1, "P"); } }),
    schneeleopard: KATZE({ m: "rosetten", t: "dick", ring: 1 }), nebelparder: KATZE({ m: "wolken", t: "dick", ring: 1, b: 3, k: ["grosskatze", -5, -11] }),
    panther: KATZE({}),
    luchs: KATZE({ l: 13, b: 5, k: ["grosskatze", -5, -13], m: "punkte", t: "stummel", nah: (z, o, u, l) => z.r(l, o + 1, 2, 2, "K"), kopf: (z, x, y) => { z.p(x + 2, y - 1, "K"); z.p(x + 6, y - 1, "K"); z.r(x + 5, y + 5, 2, 2, "L"); } }),
    karakal: KATZE({ l: 13, b: 5, k: ["grosskatze", -5, -13], t: "haengt", kopf: (z, x, y) => { for (const k of [2, 6]){ z.r(x + k, y - 1, 1, 2, "K"); z.p(x + k, y - 2, "K"); } } }),
    serval: KATZE({ l: 12, d: 5, b: 6, w: 1, k: ["grosskatze", -5, -14], m: "punkte", t: "haengt", ring: 1, n: 3, kopf: (z, x, y) => { for (const k of [2, 5]) z.r(x + k, y - 2, 2, 3, "B"), z.p(x + k + 1, y - 1, "P"); } }),
    sandkatze: KATZE({ l: 11, d: 5, b: 2, k: ["grosskatze", -5, -9], m: "weit", mx: 4, ring: 1, kopf: (z, x, y) => { z.r(x + 1, y, 2, 1, "B"); z.r(x + 6, y, 2, 1, "B"); } }),
    fischkatze: KATZE({ l: 13, d: 6, b: 3, k: ["grosskatze", -5, -11], m: "punkte", t: "haengt" }),
    bengalkatze: KATZE({ l: 12, d: 5, b: 3, k: ["grosskatze", -5, -10], m: "rosetten", ring: 1 })
  });

  /* ================= Hunde, Füchse, Marder, Bären ================= */
  setz({
    hund: Q({ l: 12, d: 5, b: 4, k: ["hund", -6, -12], t: "hoch", n: 4, pfote: 1, huf: "L" }),
    wolf: Q({ l: 14, d: 6, b: 5, k: ["wolf", -6, -14], t: "busch", spitze: "D", n: 5, form: "schraeg", nah: (z, o, u, l) => { z.r(2, o - 1, l - 4, 2, "T"); } }),
    dingo: Q({ l: 13, d: 5, b: 5, k: ["wolf", -6, -13], t: "busch", spitze: "L", n: 4, huf: "L" }),
    fuchs: Q({ l: 12, d: 5, b: 4, w: 1, k: ["fuchs", -6, -12], t: "busch", spitze: "W", n: 4 }),
    polarfuchs: z => { z.C.B = "#e6d9ba"; z.C.G = "#f8f1dd"; z.C.F = "#c2b188"; z.C.L = "#d6c79f"; Q({ l: 11, d: 6, b: 3, k: ["fuchs", -6, -11], t: "busch", n: 5, huf: "L", kopf: (z, x, y) => { z.p(x + 3, y, "B"); z.p(x + 7, y, "B"); } })(z); },
    fennek: Q({ l: 9, d: 4, b: 3, w: 1, k: ["fennek", -6, -11], t: "busch", spitze: "D", n: 3 }),
    wildhund: Q({ l: 13, d: 5, b: 6, w: 1, k: ["wildhund", -6, -14], t: "busch", spitze: "W", n: 4, m: "flecken", nah: (z, o) => { z.r(6, o + 1, 2, 2, "O"); z.r(10, o + 2, 2, 1, "W"); } }),
    hyaene: Q({ l: 13, d: 6, b: 5, k: ["hyaene", -6, -14], t: "haengt", n: 5, form: "schraeg", m: "punkte", maehne: 1 }),
    streifenhyaene: Q({ l: 13, d: 6, b: 5, k: ["hyaene", -6, -14], t: "haengt", n: 5, form: "schraeg", m: "weit", maehne: 2, beinmuster: "ringel" }),
    dachs: Q({ l: 13, d: 6, b: 2, k: ["dachs", -6, -7], t: "stummel", n: 4, form: "rund", bc: "D" }),
    waschbaer: Q({ l: 11, d: 6, b: 3, k: ["waschbaer", -6, -10], t: "ringe", n: 4, form: "rund" }),
    rotpanda: Q({ l: 11, d: 5, b: 3, k: ["rotpanda", -6, -11], t: "ringe", n: 4, bc: "D", ohneBauch: 1, nah: (z, o, u, l) => z.r(1, u, l - 2, 1, "D") }),
    marder: Q({ l: 13, d: 4, b: 2, k: ["marder", -5, -8], t: "busch", n: 3, form: "rund", hals: (z, x, y, o) => z.r(-1, o + 2, 2, 3, "L") }),
    hermelin: z => { z.C.F = "#ccd2da"; z.C.L = "#e0e6ee"; z.C.D = "#b0b8c4"; Q({ l: 12, d: 3, b: 2, w: 1, k: ["marder", -5, -9], t: "lang", spitze: "K", n: 3 })(z); },
    nerz: Q({ l: 12, d: 4, b: 2, k: ["marder", -5, -8], t: "busch", n: 3, kopf: (z, x, y) => { z.p(x + 1, y + 4, "W"); z.p(x, y + 3, "K"); } }),
    frettchen: Q({ l: 12, d: 4, b: 2, k: ["marder", -5, -8], t: "busch", spitze: "P", n: 3, bc: "P", kopf: (z, x, y) => { z.r(x + 1, y + 2, 4, 1, "P"); z.p(x + 2, y + 2, "K"); } }),
    otter: Q({ l: 14, d: 4, b: 2, k: ["otter", -5, -8], t: "keil", n: 4, form: "rund", hals: (z, x, y, o) => z.r(-1, o + 2, 2, 2, "L") }),
    nasenbaer: Q({ l: 12, d: 5, b: 3, k: ["nasen", -7, -9], t: "hoch", ring: 1, n: 4, form: "rund" }),
    erdferkel: Q({ l: 14, d: 6, b: 3, k: ["erdferkel", -8, -11], t: "keil", n: 4, form: "rund" }),
    beutelteufel: Q({ l: 11, d: 6, b: 2, k: ["teufel", -5, -9], t: "haengt", n: 5, nah: (z, o) => { z.w([[2, o + 1], [2, o + 4]], "W", 2); z.r(8, o + 1, 2, 1, "W"); } }),
    binturong: Q({ l: 14, d: 6, b: 3, k: ["marder", -5, -11], t: "dick", n: 5, form: "rund", nah: (z, o, u, l) => { for (let x = 1; x < l; x += 3) z.r(x, o + 2 + x % 2, 1, 2, "L"); }, kopf: (z, x, y) => { z.p(x + 3, y - 1, "L"); z.p(x + 5, y - 1, "L"); } }),
    schnabeltier: Q({ l: 13, d: 5, b: 1, w: 2, k: ["schnabel", -6, -5], t: "breit", n: 0, huf: "O", pfote: 1, form: "rund", kopf: (z, x, y) => { z.r(x, y + 2, 3, 2, "#7a7a88"); z.r(x, y + 2, 3, 1, "#9a9aa8"); } }),
    braunbaer: Q({ l: 17, d: 9, b: 3, w: 3, k: ["baer", -6, -13], t: "stummel", n: 6, form: "buckel", pfote: 1 }),
    eisbaer: z => { z.C.B = "#f0e4c0"; z.C.G = "#faf2da"; z.C.F = "#d4c294"; z.C.L = "#e2d3a8"; z.C.D = "#b09a6c"; Q({ l: 18, d: 9, b: 4, w: 3, k: ["baer", -8, -14], t: "stummel", n: 5, form: "hinten", pfote: 1 })(z); },
    kragenbaer: Q({ l: 15, d: 8, b: 3, w: 3, k: ["baer", -6, -12], t: "stummel", n: 6, pfote: 1, kopf: (z, x, y) => { z.w([[x + 4, y + 7], [x + 6, y + 9], [x + 9, y + 6]], "W"); } }),
    sonnenbaer: Q({ l: 13, d: 7, b: 3, w: 3, k: ["baer", -6, -11], t: "stummel", n: 6, pfote: 1, kopf: (z, x, y) => { z.e(x + 6, y + 7, 2, 1.4, "L"); z.r(x + 1, y + 3, 2, 3, "N"); z.p(x, y + 4, "K"); } }),
    lippenbaer: Q({ l: 15, d: 8, b: 3, w: 3, k: ["baer", -6, -12], t: "stummel", n: 6, pfote: 1, nah: (z, o, u, l) => { for (let x = 1; x < l - 1; x += 2) z.r(x, u + 1, 1, 1, "B"); for (let x = 2; x < 8; x++) z.p(x, o - 1 - x % 2, "B"); }, kopf: (z, x, y) => { z.w([[x + 4, y + 7], [x + 6, y + 8], [x + 8, y + 7]], "W"); z.p(x, y + 4, "K"); } }),
    wombat: Q({ l: 13, d: 8, b: 2, w: 3, k: ["baer", -5, -11], n: 6, form: "rund", kopf: (z, x, y) => z.r(x, y + 4, 2, 2, "D") })
  });

  /* Koala sitzt, von vorne, mit grossen Plüschohren */
  const vorne = (z, o) => { /* sitzendes Tier von vorne: Körper, Arme, Kopf */
    const y = z.dy, s = z.geht ? (z.ph === 0 ? 1 : z.ph === 2 ? -1 : 0) : 0;
    if (o.schwanz) o.schwanz(z, y);
    z.r(o.fx || 2, -1 + Math.min(0, s), 3, 2, "D"); z.r(12 - (o.fx || 2) - 3, -1 - Math.max(0, s), 3, 2, "D");
    z.e(5.5, -5 + y, o.kw || 4, o.kh || 4, "B"); z.e(5.5, -4 + y, (o.kw || 4) - 2, (o.kh || 4) - 1.4, o.bauch || "L");
    if (o.arme !== 0){ const al = o.arme || 5; z.l(1, -8 + y, 0 - (o.breit || 0), -8 + al + y + s, "B", 2); z.l(9, -8 + y, 10 + (o.breit || 0), -8 + al + y - s, "B", 2); z.p(0 - (o.breit || 0), -8 + al + y + s, "D"); z.p(11 + (o.breit || 0), -8 + al + y - s, "D"); }
    o.kopf(z, o.ky === undefined ? -13 + y : o.ky + y);
  };
  const V = o => z => vorne(z, o);
  const AFFENKOPF = (o = {}) => (z, y) => { /* runder Kopf mit Gesichtsfeld */
    const g = o.gesicht || "L", rx = o.rx || 4;
    if (o.ohr !== 0){ z.e(5.5 - rx - 1, y, 1.2, 1.2, o.ohr || "L"); z.e(5.5 + rx + 1, y, 1.2, 1.2, o.ohr || "L"); }
    z.e(5.5, y - .5, rx, o.ry || 3.6, "B"); if (o.vor) o.vor(z, y);
    z.e(3.8, y - .5, 1.5, 1.5, g); z.e(7.2, y - .5, 1.5, 1.5, g); z.e(5.5, y + 1.5, o.mx || 2.2, 1.4, o.maul || g);
    const au = o.auge || (licht(z.C[g] || g) < 70 ? "#f0c060" : "K");
    if (o.gross){ for (const x of [2, 7]){ z.r(x, y - 2, 3, 3, au); z.p(x + 1, y - 1, "K"); } } else { z.r(4, y - 1, 1, 1, au); z.r(7, y - 1, 1, 1, au); }
    z.r(5, y + 1, 2, 1, "N"); if (o.nach) o.nach(z, y);
  };
  const rauf = (c, ring) => (z, y) => { const s = z.schlag; const w = [[9, -3 + y], [13, -3 + y], [15, -6 + y], [15 - s, -12 + y], [13 - s, -15 + y]]; z.w(w, c || "T", 2); if (ring) for (let k = 0; k < 7; k++) z.r(k < 6 ? 15 - (k > 3 ? s : 0) : 13 - s, -4 - k * 2 + y, 2, 1, "P"); };
  const affe = (kopf, o = {}) => V({ kopf: AFFENKOPF(kopf), ...o });
  setz({
    koala: V({ arme: 4, kopf: (z, y) => { for (const x of [0, 11]){ z.e(x, y - 2, 2.4, 2.4, "B"); z.e(x, y - 2, 1.2, 1.2, "L"); } z.e(5.5, y, 4.4, 3.8, "B"); z.r(3, y - 1, 1, 1, "K"); z.r(8, y - 1, 1, 1, "K"); z.r(5, y - 1, 2, 3, "N"); z.r(4, y + 3, 4, 1, "L"); } }),
    katta: affe({ ohr: "L", nach: (z, y) => { for (const x of [3, 7]){ z.r(x, y - 2, 2, 2, "P"); z.p(x + (x === 3 ? 1 : 0), y - 1, "#f0a030"); } z.r(5, y + 1, 2, 2, "K"); } }, { schwanz: rauf("L", 1) }),
    vari: affe({ ohr: "B", nach: (z, y) => { z.p(0, y, "W"); z.r(5, y + 2, 2, 1, "K"); } }, { schwanz: rauf("T"), bauch: "L" }),
    rotvari: affe({ ohr: "B" }, { schwanz: rauf("T"), bauch: "L" }),
    kronensifaka: affe({ ohr: 0, vor: (z, y) => z.r(3, y - 4, 6, 2, "D") }, { schwanz: rauf("T"), bauch: "B", arme: 6 }),
    schimpanse: affe({ ohr: "L", rx: 4 }, { breit: 1, arme: 7, bauch: "B" }),
    bonobo: affe({ ohr: "L", rx: 3.6, vor: (z, y) => { z.r(1, y - 3, 2, 2, "B"); z.r(9, y - 3, 2, 2, "B"); z.p(5, y - 4, "L"); }, nach: (z, y) => z.r(4, y + 2, 4, 1, "#d88a80") }, { arme: 7, bauch: "B", kw: 3.4 }),
    gorilla: V({ kw: 6, kh: 5, breit: 3, arme: 8, fx: 1, bauch: "L", ky: -14, kopf: (z, y) => { z.e(5.5, y - 3, 3, 2, "B"); AFFENKOPF({ gesicht: "L", ohr: 0, rx: 4.2, auge: "#f0c060", mx: 2.8 })(z, y); z.r(3, y - 2, 6, 1, "D"); } }),
    orang: affe({ ohr: 0, rx: 4.6, vor: (z, y) => { z.e(1, y + .5, 1.6, 2.4, "D"); z.e(10, y + .5, 1.6, 2.4, "D"); z.r(4, y - 5, 4, 1, "B"); }, nach: (z, y) => z.r(4, y + 3, 4, 2, "#e8883a") }, { kw: 5, breit: 2, arme: 8, bauch: "B" }),
    kapuziner: affe({ ohr: 0, vor: (z, y) => { z.e(5.5, y, 4, 3, "L"); z.r(3, y - 4, 6, 2, "D"); z.r(5, y - 2, 2, 1, "D"); } }, { schwanz: rauf("T") }),
    totenkopfaeffchen: affe({ ohr: "L", rx: 3.6, vor: (z, y) => z.r(3, y - 4, 6, 1, "#3a3a34"), nach: (z, y) => { z.r(4, y + 1, 4, 2, "N"); } }, { schwanz: rauf("T"), kw: 3.2 }),
    mandrill: affe({ ohr: 0, rx: 4.4, gesicht: "#6a5a3a", vor: (z, y) => { z.r(3, y + 3, 6, 2, "O"); }, nach: (z, y) => { z.r(5, y - 1, 2, 3, "L"); z.r(3, y, 2, 3, "#4a8ad8"); z.r(7, y, 2, 3, "#4a8ad8"); z.r(5, y + 2, 2, 1, "L"); } }, { kw: 5, breit: 1, arme: 6, bauch: "F" }),
    japanmakak: affe({ ohr: 0, rx: 4.8, ry: 4.2 }, { kw: 4.6, bauch: "G" }),
    stumpfnasenaffe: affe({ ohr: 0, rx: 4.6, maul: "W", nach: (z, y) => { z.r(5, y + 1, 2, 1, "N"); } }, { schwanz: rauf("T"), bauch: "G" }),
    gibbon: V({ kw: 3, kh: 3.6, arme: 0, ky: -12, kopf: (z, y) => { const s = z.schlag; z.w([[1, y + 4], [-3, y - 1], [-2 - s, y - 9]], "B", 2); z.w([[9, y + 4], [13, y - 1], [12 + s, y - 9]], "B", 2); z.r(-2 - s, y - 10, 2, 1, "D"); z.r(12 + s, y - 10, 2, 1, "D"); AFFENKOPF({ ohr: 0, rx: 3.6 })(z, y); } }),
    koboldmaki: V({ kw: 3, kh: 3, arme: 4, ky: -9, schwanz: (z, y) => z.w([[8, -2], [12, -2], [14, -7 - z.schlag], [14, -12 - z.schlag]], "T"), kopf: (z, y) => { z.e(-.5, y - 3, 1.6, 2, "L"); z.e(11.5, y - 3, 1.6, 2, "L"); AFFENKOPF({ ohr: 0, rx: 4.8, gross: 1, auge: "#f0b030" })(z, y); } }),
    plumplori: V({ kw: 3.6, kh: 3.4, arme: 4, ky: -10, kopf: (z, y) => { AFFENKOPF({ ohr: "B", rx: 4.4, gross: 1, auge: "#8a4a1a", vor: (z, y) => { z.r(1, y - 3, 4, 5, "D"); z.r(7, y - 3, 4, 5, "D"); z.r(5, y - 4, 2, 4, "L"); } })(z, y); } }),
    faultier: z => { /* hängt am Ast, am Boden kriecht es */ if (z.geht){ tier(z, { l: 13, d: 6, b: 2, k: ["baer", -6, -8], n: 5, form: "rund", pfote: 1, kopf: (z, x, y) => { z.r(x + 1, y + 2, 5, 4, "L"); z.r(x + 2, y + 3, 3, 1, "D"); z.p(x + 3, y + 3, "K"); z.p(x + 1, y + 4, "K"); z.p(x + 4, y, "B"); } }); return; } const s = z.schlag, y = z.dy; z.r(-5, -16, 26, 2, "#7a4a2a"); z.r(-5, -16, 26, 1, "#9a6a3a"); z.e(20, -18, 2, 1, "#5aa83a"); for (const x of [1, 12]) z.l(x + 1, -8, x - s, -14, "B", 2), z.r(x - s, -17, 1, 4, "D"), z.r(x - s + 2, -17, 1, 3, "D"); z.e(8, -7 + s, 7.5, 3.4, "B"); z.e(8, -9 + s, 5, 1, "G"); z.e(8, -4 + s, 5, .8, "F"); z.e(-1, -8 + s, 3.6, 3.4, "B"); z.e(-1.5, -7.5 + s, 2.6, 2.2, "L"); z.r(-4, -8 + s, 2, 1, "D"); z.r(0, -8 + s, 2, 1, "D"); z.p(-3, -8 + s, "K"); z.p(0, -8 + s, "K"); z.r(-2, -7 + s, 2, 1, "N"); z.r(-3, -5 + s, 3, 1, "D"); }
  });

  /* ================= Nager, Hasen, Igel ================= */
  const N = o => z => {
    const huepf = o.sprung && z.geht ? [0, -.6, -1, -.4][z.ph] * o.sprung : 0; if (o.sprung){ z.oy = Math.round(huepf); z.takt = 110; } const rx = o.rx || 5, ry = o.ry || 3.4, y = o.sprung ? 0 : z.dy, bx = 6, by = -ry - (o.hoch || 0) + y, k = o.k || 2.4, hx = bx - rx - (o.vor === undefined ? .6 : o.vor), hy = by - (o.kh === undefined ? 1 : o.kh), s = z.schlag, end = Math.round(bx + rx);
    const t = o.t, ty = Math.round(by);
    if (t === "duenn") z.w([[end, -1 + y], [end + 3, -1 + y], [end + 6, -2 - s + y]], "T");
    if (t === "quaste"){ z.w([[end, -2 + y], [end + 3, -1 + y], [end + 6, -5 - s + y]], "B"); z.r(end + 6, -8 - s + y, 1, 3, "T"); z.p(end + 7, -7 - s + y, "W"); }
    if (t === "puschel") z.e(end + .5, ty, 1.2, 1.2, o.tc || "W");
    if (t === "busch"){ z.w([[end - 1, -1 + y], [end + 2, -3 + y], [end + 3, -7 + y]], "T", 3); z.e(end + 3 - s, -9 + y, 2.6, 2.4, "T"); z.w([[end + 2, -2 + y], [end + 4, -4 + y], [end + 4, -8 + y]], o.tc || "G"); }
    if (t === "lang"){ z.w([[end - 1, -2 + y], [end + 4, -2 + y], [end + 7, -4 - s + y]], "T", 2); }
    if (t === "platt"){ z.r(end, -2, 6, 2, "D"); z.r(end + 1, -3, 5, 1, "D"); z.p(end + 2, -2, "T"); z.p(end + 4, -2, "T"); }
    if (t === "kurz") z.r(end, -2 + y, 1, 2, "T");
    if (o.stacheln === "lang") for (let i = 0; i < 9; i++){ const a = -2.3 + i * .32, lx = Math.cos(a + .5) * 9, ly = Math.sin(a + .5) * 8; z.l(bx + 1, by, bx + 1 + lx, by + Math.min(ly, 2), i % 2 ? "D" : "P"); z.p(bx + 1 + lx, by + Math.min(ly, 2), "W"); }
    z.e(bx, by, rx, ry, "B"); if (ry > 2.5) z.e(bx, by - ry + 1, rx - 2, .8, "G");
    if (!o.stacheln) z.e(bx - .5, by + ry - .7, rx - 1.6, .7, "L");
    if (o.stacheln === "kurz") for (let q = -Math.ceil(ry) - 1; q <= 1; q++) for (let x = -Math.ceil(rx) + 1; x <= rx + 1; x++) if ((x / (rx + 1)) ** 2 + (q / (ry + 1.2)) ** 2 <= 1) z.p(bx + x, by + q, mod(x + q * 2, 4) === 0 ? "W" : mod(x + q, 2) ? "P" : "D");
    if (o.keule) z.e(bx + rx - 2.5, by + ry - 2, 2.2, 2, "F"), z.e(bx + rx - 2.8, by + ry - 2.2, 1.8, 1.6, "B");
    if (o.m) z.muster(o.m, 0, -20, 20, -2);
    if (o.mal) o.mal(z, bx, by, hx, hy, rx, ry);
    /* Füsse */
    const v = !z.geht ? [0, 0] : o.sprung ? [[0, 0], [-1, 2], [-2, 2], [-1, 0]][z.ph] : [[-1, 1], [0, 0], [1, -1], [0, 0]][z.ph], fc = o.fc || "D", h1 = z.ph === 1 && !o.sprung ? -1 : 0, h3 = z.ph === 3 && !o.sprung ? -1 : 0;
    if (z.geht && !o.sprung){ z.r(Math.round(bx - rx * .5) + 2 - v[0], h1, 2, 1, "F"); z.r(Math.round(bx + rx * .4) - 2 - v[1], h3, 2, 1, "F"); }
    if (o.hoch) { z.l(bx + 2, by + ry - 1, bx + 3, -1, "B", 2); z.l(bx - 2, by + ry - 1, bx, -1, "F"); }
    z.r(Math.round(bx - rx * .5) + v[0], h3, 2, 1, fc); z.r(Math.round(bx + rx * .4) + v[1], h1, o.fuss || 2, 1, fc); if (o.sprung && huepf < -1) z.r(Math.round(bx + rx * .4) + v[1] - 1, -1, 2, 1, "B");
    /* Kopf */
    const H = Math.round(hx), J = Math.round(hy);
    if (o.ohr === "lang"){ z.r(H, J - 7, 2, 6, "F"); z.r(H + 2, J - 7 + s, 2, 6, "B"); z.r(H + 2, J - 6 + s, 1, 4, "R"); if (o.spitze){ z.r(H, J - 7, 2, 1, "K"); z.r(H + 2, J - 7 + s, 2, 1, "K"); } }
    z.e(hx, hy, k, k - .3, "B"); z.e(hx - 1, hy + k - 1, k - 1, .8, "L");
    if (o.schnauze){ for (let i = 0; i < o.schnauze; i++) z.r(H - Math.floor(k) - i, J + (i > 1 ? 1 : 0), 1, i > o.schnauze - 2 ? 1 : 2, o.sc || "L"); z.p(H - Math.floor(k) - o.schnauze, J + 1, "N"); } else z.p(H - Math.floor(k), J, "N");
    if (o.zahn) z.r(H - 1, J + Math.floor(k) , 1, 2, o.zahn);
    if (o.auge === 2){ z.r(H - 1, J - 1, 2, 2, "K"); z.p(H - 1, J - 1, "W"); } else z.p(H - 1 + (o.ax || 0), J - 1, "E");
    if (o.ohr === "rund"){ z.e(H + 1.5, J - k, 1, 1, "B"); z.p(H + 1, J - Math.round(k), o.oc || "R"); }
    if (o.ohr === "gross"){ z.e(H + 2, J - k - .5, 1.8, 1.8, "B"); z.e(H + 2, J - k - .5, .9, .9, "R"); z.r(H - 2, J - Math.round(k) - 1, 1, 2, "F"); }
    if (o.ohr === "klein") z.r(H + 1, J - Math.round(k), 2, 1, "D");
    if (o.ohr === "pinsel"){ z.r(H + 1, J - Math.round(k) - 2, 1, 3, "B"); z.p(H + 1, J - Math.round(k) - 3, "D"); z.p(H - 1, J - Math.round(k) - 1, "F"); }
    if (o.kopf) o.kopf(z, H, J, k); z.oy = 0;
  };
  const kaltschatten = z => { z.C.F = "#ccd2da"; z.C.L = "#e0e6ee"; z.C.D = "#aab2be"; };
  const HASE = o => N({ rx: 5, ry: 3.6, k: 2.5, kh: 2.4, vor: 0, ohr: "lang", t: "puschel", keule: 1, fuss: 3, sprung: 4, ...o });
  setz({
    hase: HASE({ rx: 5.5, spitze: 1 }), schneehase: z => { kaltschatten(z); HASE({ rx: 5.5, spitze: 1 })(z); },
    kaninchen: z => { HASE({ rx: 4.6, k: 2.6 })(z); }, zwergkaninchen: HASE({ rx: 4, ry: 3, m: "flecken", kopf: (z, x, y) => { z.r(x + 2, y - 7 + z.schlag, 2, 6, "P"); z.r(x + 2, y - 5 + z.schlag, 1, 3, "R"); } }),
    pika: N({ rx: 4.6, ry: 3.2, k: 2.4, ohr: "rund" }), meerschwein: N({ rx: 6, ry: 3.2, k: 2.6, vor: -1, kh: .4, ohr: "klein", mal: (z, bx, by) => { z.r(bx - 2, by - 3, 4, 7, "P"); z.r(bx + 4, by - 2, 3, 3, "D"); } }),
    hamster: N({ rx: 4.4, ry: 3.4, k: 2.8, kh: .6, vor: 0, ohr: "rund", t: "kurz", kopf: (z, x, y) => { z.e(x, y + 1.4, 1.8, 1, "L"); z.p(x - 3, y, "N"); } }),
    rennmaus: N({ rx: 4.4, ry: 2.8, k: 2.2, ohr: "rund", t: "quaste", auge: 2 }), farbmaus: N({ rx: 4, ry: 2.6, k: 2, ohr: "gross", t: "duenn", m: "flecken" }),
    chinchilla: N({ rx: 5, ry: 4, k: 2.8, ohr: "gross", t: "busch", auge: 2 }), degu: N({ rx: 5, ry: 3.2, k: 2.4, ohr: "rund", t: "quaste" }),
    siebenschlaefer: N({ rx: 4.6, ry: 3, k: 2.3, ohr: "rund", t: "lang", auge: 2 }), mausmaki: N({ rx: 4, ry: 3, k: 2.6, ohr: "gross", t: "lang", auge: 2, kopf: (z, x, y) => { z.r(x - 1, y - 2, 3, 3, "O"); z.r(x - 1, y - 1, 2, 2, "K"); z.p(x - 1, y - 1, "W"); } }),
    springmaus: N({ rx: 3.6, ry: 2.8, hoch: 4, k: 2.2, kh: 2, vor: -.6, ohr: "gross", t: "quaste", auge: 2, fuss: 3, sprung: 6 }),
    eichhorn: N({ rx: 3.8, ry: 3.4, k: 2.3, kh: 3, vor: -1, ohr: "pinsel", t: "busch", keule: 1, sprung: 3, mal: (z, bx, by) => { z.l(bx - 3, by, bx - 5, by + 1, "F"); z.e(bx - 6, by + 1, 1, 1, "#8a5a2a"); } }),
    borstenhoernchen: N({ rx: 4.6, ry: 3, k: 2.3, kh: 1.6, ohr: "klein", t: "busch", tc: "W", mal: (z, bx, by) => z.r(bx - 4, by - 1, 8, 1, "P") }),
    gleitbeutler: N({ rx: 5, ry: 2.4, hoch: 3, k: 2.3, ohr: "rund", t: "lang", auge: 2, mal: (z, bx, by) => { const h = z.schlag; z.r(bx - 5, by + 1, 11, 2, "L"); z.w([[bx - 5, by + 2], [bx - 7, by + 4 - h]], "B", 2); z.w([[bx + 4, by + 2], [bx + 6, by + 4 - h]], "B", 2); z.r(bx - 4, by - 2, 9, 1, "P"); }, kopf: (z, x, y) => z.r(x, y - 2, 1, 2, "P") }),
    biber: N({ rx: 6.4, ry: 4.4, k: 3, kh: .6, vor: -.6, ohr: "rund", oc: "D", t: "platt", zahn: "#f0a040", fc: "D" }),
    nutria: N({ rx: 6, ry: 3.8, k: 2.8, kh: .4, ohr: "klein", t: "duenn", zahn: "#f08020", kopf: (z, x, y) => z.r(x - 3, y + 1, 2, 1, "W") }),
    bisamratte: N({ rx: 5, ry: 3.4, k: 2.4, kh: .2, ohr: "klein", t: "duenn" }), wasserspitzmaus: N({ rx: 4.4, ry: 2.4, k: 1.9, kh: .2, t: "duenn", schnauze: 3, sc: "B" }),
    murmeltier: N({ rx: 5.6, ry: 4, k: 2.7, kh: 3, vor: -1.2, ohr: "klein", t: "lang", keule: 1, zahn: "W" }),
    igel: N({ rx: 5.6, ry: 3.8, k: 2, kh: -1.6, vor: -.2, stacheln: "kurz", schnauze: 2, ohr: "klein" }), wuestenigel: N({ rx: 4.8, ry: 3.2, k: 2, kh: -.8, vor: 0, stacheln: "kurz", schnauze: 2, ohr: "gross" }),
    ameisenigel: N({ rx: 6, ry: 3.8, k: 1.6, kh: -1.6, vor: -.6, stacheln: "kurz", schnauze: 6, sc: "#a88a6a" }),
    stachelschwein: N({ rx: 5.6, ry: 3.8, k: 2.6, kh: .2, stacheln: "lang", ohr: "klein" }),
    quokka: z => { z.C.L = "#e0cdb0"; N({ rx: 4, ry: 4.4, k: 2.7, kh: 5, vor: -2, ohr: "rund", t: "duenn", keule: 1, fuss: 4, sprung: 4, mal: (z, bx, by) => { z.l(bx - 3, by - 1, bx - 5, by + 1, "D"); }, kopf: (z, x, y) => { z.r(x - 2, y + 1, 2, 1, "K"); } })(z); },
    erdmann: z => { /* steht aufrecht Wache */ const y = z.dy, s = z.schlag; z.w([[5, -2], [9, -1], [11, -2]], "T"); z.p(11, -2, "K"); z.r(1, -10 + y, 5, 10 - y, "B"); z.r(1, -9 + y, 2, 7, "L"); const g = z.geht ? [1, 0, -1, 0][z.ph] : 0; z.r(0 - g, z.ph === 3 ? -1 : 0, 3, 1, "D"); z.r(3 + g, z.ph === 1 ? -1 : 0, 3, 1, "D"); z.l(1, -8 + y, -1, -5 + y, "D"); z.e(3, -13 + y, 2.6, 2.4, "B"); z.r(-1 - s, -13 + y, 2, 2, "L"); z.p(-2 - s, -13 + y, "K"); z.r(1, -14 + y, 2, 2, "K"); z.p(1, -14 + y, "W"); z.p(5, -13 + y, "K"); z.r(4, -8 + y, 2, 1, "D"); z.r(4, -6 + y, 2, 1, "D"); }
  });

  /* ================= Vögel ================= */
  const F = o => z => {
    const b = o.b || 2; z.takt = b > 4 ? 160 : 110; const rx = o.rx || 4.4, ry = o.ry || 3, y = z.dy, s = z.schlag, bx = 6, by = -b - ry + y, k = o.k || 2, hx = bx - rx + (o.hx === undefined ? 0 : o.hx), hy = by - (o.hy === undefined ? 3 : o.hy), bc = o.beinfarbe || "N", ex = Math.round(bx + rx), ey = Math.round(by), T = o.tc || "T";
    /* Schwanz */
    const t = o.t || "kurz";
    if (t === "kurz") z.w([[ex - 1, ey - 1], [ex + 2, ey - 1 - s]], T, 1), z.w([[ex - 1, ey], [ex + 2, ey - s]], T, 1);
    if (t === "keil") z.w([[ex - 2, ey], [ex + 4, ey + 2]], T, 2), z.w([[ex - 2, ey + 1], [ex + 4, ey + 3]], T, 1);
    if (t === "lang") z.w([[ex - 2, ey], [ex + 2, ey + 3], [ex + 6 + s, ey + 8]], T, 2), o.t2 && z.w([[ex - 1, ey + 1], [ex + 4 + s, ey + 8]], o.t2, 1);
    if (t === "gerade") z.r(ex - 2, ey - 1, 8, 2, T), z.r(ex + 5, ey - 2 - s, 2, 2, T);
    if (t === "fasan") z.w([[ex - 2, ey], [ex + 5, ey - 1], [ex + 12, ey + 1 - s]], T, 2), [2, 5, 8].forEach(q => z.p(ex + q, ey - (q > 2 ? 1 : 0), "D"));
    if (t === "hahn") for (const [a, c] of [[0, T], [1, o.t2 || T], [2, T]]) z.w([[ex - 2, ey], [ex + a, ey - 5 + a], [ex + 3 + a, ey - 5 + a * 2 - s], [ex + 4 + a, ey - 1 + a]], c, 1);
    if (t === "faecher"){ for (let i = 0; i < 9; i++){ const a = -2.5 + i * .28; z.l(ex - 2, ey, ex - 2 + Math.cos(a) * 8, ey + Math.sin(a) * 8, i % 2 ? T : "F", 2); z.p(ex - 2 + Math.cos(a) * 8, ey + Math.sin(a) * 8, o.t2 || "L"); } }
    if (t === "pfau"){ for (let i = 0; i < 13; i++){ const a = -3.05 + i * .24; const x = 7 + Math.cos(a) * 14, q = by + Math.sin(a) * 14; z.l(7, by, x, q, i % 2 ? "#2e8a5a" : "#3aa86a", 3); } for (let i = 0; i < 13; i++) for (const rr of [13, 8.5]){ const a = -3.05 + i * .24 + (rr < 10 ? .12 : 0); if (i === 12 && rr < 10) continue; const x = 7 + Math.cos(a) * rr, q = by + Math.sin(a) * rr; z.r(x, q, 2, 2, "#e0c040"); z.p(x + 1, q, "#2e5ab0"); } }
    /* Beine */
    const v = z.geht ? [[-1, 1], [0, 9], [1, -1], [9, 0]][z.ph] : [0, 0], w = o.bw || 1; if (!o.schwimmt || z.geht) [[bx - 1, v[0]], [bx + 2, v[1]]].forEach(([x, d]) => { x = Math.round(x); if (d === 9){ z.l(x, -b - 1, x, -b + 1, bc, w); z.p(x + w, -b + 1, bc); return; } z.l(x, -b - 1, x + d, 0, bc, w); z.r(x + d - 1 - (o.fuss || 0), 0, 2 + (o.fuss || 0), 1, bc); });
    /* Körper */
    z.e(bx, by, rx, ry, "B"); if (o.brust) z.e(bx - rx * .45, by + ry * .35, rx * .6, ry * .7, o.brust);
    /* Hals */
    if (o.hals) z.w([[bx - rx + 1, by - 1], ...o.hals.map(([a, c]) => [bx - rx + a, by + c]), [hx, hy]], o.halsfarbe || "B", o.hw || 2); else z.w([[bx - rx + 1, by - 1], [hx - .5, hy]], o.halsfarbe || "B", o.hw || 3);
    if (o.m) z.muster(o.m, 0, -40, 20, -1);
    /* Flügel */
    const fl = o.fl || "F"; if (o.fl !== 0){ z.e(bx + 1.2, by - .2, rx * .66, ry * .55, fl); z.w([[bx + 1, by + 1], [bx + rx, by + 1]], o.fl2 || fl); if (o.fl2) z.r(bx, by, 3, 1, o.fl2); }
    if (o.mal) o.mal(z, bx, by, hx, hy, ex, ey);
    /* Kopf */
    const H = Math.round(hx), J = Math.round(hy); if (o.haube) o.haube(z, H, J, k);
    z.e(hx, hy, k, k, o.kc || "B"); if (o.backe) z.e(hx - .4, hy + .5, k - 1, k - 1, o.backe);
    const sx = H - Math.floor(k) - 1, q = o.s || "spitz", N = o.sc || "N";
    if (q === "spitz") z.p(sx, J, N), z.p(sx - (o.sl || 0), J, N), o.sl > 1 && z.r(sx - o.sl, J, o.sl, 1, N);
    if (q === "huhn") z.r(sx - 1, J, 2, 1, N), z.p(sx, J + 1, N);
    if (q === "haken") z.r(sx - 1, J, 2, 1, N), z.r(sx - 1, J + 1, 1, 1, "K"), z.p(sx, J - 1, N);
    if (q === "papagei") z.r(sx - 1, J - 1, 2, 2, N), z.r(sx - 1, J + 1, 1, 1, N), z.p(sx, J + 1, "K");
    if (q === "ente") z.r(sx - 2, J + 1, 3, 1, N), z.r(sx - 1, J, 2, 1, N);
    if (q === "lang") z.r(sx - (o.sl || 5) + 1, J, o.sl || 5, 1, N), z.p(sx, J + 1, N);
    if (q === "gebogen") z.w([[sx, J], [sx - 3, J + 1], [sx - 5, J + 3]], N);
    if (q === "loeffel") z.r(sx - 5, J, 6, 1, N), z.r(sx - 7, J - 1, 3, 3, N), z.p(sx - 6, J, "#6a6a6a");
    if (q === "pelikan") z.r(sx - 7, J, 8, 1, N), z.r(sx - 6, J + 1, 7, 1, "#f0c060"), z.r(sx - 5, J + 2, 6, 2, "#e8a848"), z.p(sx - 7, J + 1, "#d86030");
    if (q === "schuh") z.r(sx - 4, J - 1, 5, 4, N), z.r(sx - 5, J, 1, 4, N), z.r(sx - 4, J + 1, 5, 1, "D");
    if (q === "tukan") z.r(sx - 5, J - 1, 6, 3, N), z.r(sx - 6, J, 1, 3, "K"), z.r(sx - 4, J - 2, 4, 1, "Y"), z.r(sx - 3, J + 1, 3, 1, "#e05a20");
    if (q === "horn") z.r(sx - 4, J, 5, 2, N), z.r(sx - 5, J + 1, 1, 2, N), z.r(sx - 4, J - 3, 5, 2, "#f0a020"), z.p(sx - 5, J - 3, "#f0a020"), z.r(sx - 3, J + 1, 4, 1, "#d08020");
    if (q === "flamingo") z.r(sx - 1, J, 2, 2, "W"), z.r(sx - 2, J + 1, 2, 2, "K");
    const ax = H - (o.ax === undefined ? 1 : o.ax); if (o.eule){ z.e(H - 1.5, J, 1.4, 1.6, o.eule); z.e(H + 1.8, J, 1.4, 1.6, o.eule); z.r(H - 2, J, 1, 1, "K"); z.r(H + 2, J, 1, 1, "K"); z.p(H, J + 1, "N"); z.p(H, J + 2, "N"); } else z.p(ax, J - (o.ay === undefined ? 1 : o.ay), o.auge || (licht(z.C[o.backe || o.kc || "B"] || o.backe || o.kc) < 62 ? "#f0dc90" : "K"));
    if (o.kopf) o.kopf(z, H, J, k, sx);
  };
  const kamm = c => (z, x, y, k) => { const t = Math.round(y - k); z.r(x - 1, t - 1, 4, 1, c); z.p(x - 1, t - 2, c); z.p(x + 1, t - 2, c); };
  const HUHN = o => F({ rx: 5, ry: 3.4, b: 2, k: 1.9, hx: -.4, hy: 5, hw: 3, s: "huhn", ...o });
  const lappen = c => (z, x, y, k, sx) => { z.r(sx + 1, y + 2, 1, 2, c); };
  const PAPAGEI = o => F({ rx: 3.8, ry: 3, b: 2, k: 2.4, hx: .3, hy: 4.4, s: "papagei", beinfarbe: "#6a6a72", t: "lang", ...o });
  const GREIF = o => F({ rx: 4.8, ry: 3.4, b: 2, k: 2.1, hx: -.2, hy: 4.4, s: "haken", beinfarbe: "#e0b040", t: "keil", bw: 1, fuss: 1, ...o });
  const SINGER = o => F({ rx: 3.8, ry: 2.8, b: 2, k: 2, hx: .2, hy: 2.8, beinfarbe: "#7a5a4a", ...o });
  const ENTE = o => F({ rx: 5.4, ry: 2.8, b: 1, k: 1.9, hx: 0, hy: 4.4, s: "ente", t: "kurz", fuss: 1, ...o });
  const EULE = o => F({ rx: 3.8, ry: 4.2, b: 1, k: 3.2, hx: 2.6, hy: 5.6, hw: 5, s: "keiner", t: "keil", fuss: 1, ...o });
  setz({
    huhn: z => { Object.assign(z.C, { B: "#f8f4ea", F: "#dcd4c4", L: "#ffffff", N: "#f0a030", T: "#e8e0d0" }); HUHN({ t: "hahn", haube: kamm("#d83a2e"), kopf: lappen("#d83a2e") })(z); },
    hahn: HUHN({ b: 3, hy: 6, t: "hahn", t2: "#3a7a5a", haube: (z, x, y, k) => { kamm("#d83a2e")(z, x, y, k); z.r(x - 1, Math.round(y - k) - 2, 4, 1, "#d83a2e"); }, kopf: lappen("#d83a2e"), halsfarbe: "#f0a040", kc: "#e8883a", fl: "#8a2a1e", beinfarbe: "#e0b040" }),
    zwerghuhn: HUHN({ rx: 3.8, ry: 2.8, hy: 4.4, t: "hahn", haube: kamm("#d83a2e"), kopf: lappen("#d83a2e"), halsfarbe: "L", kc: "L", beinfarbe: "#c8a060" }),
    seidenhuhn: z => { kaltschatten(z); HUHN({ rx: 4.8, ry: 3.8, t: "kurz", fl: "L", haube: (z, x, y) => { z.e(x + 1, y - 2, 2.8, 2.2, "B"); }, kopf: (z, x, y) => { z.p(x - 1, y, "K"); z.r(x - 1, y + 1, 1, 1, "#5a8ab0"); }, ay: 0, beinfarbe: "#5a4a5a", mal: (z, bx, by) => { for (const [a, b] of [[-3, 3], [0, 4], [3, 3], [5, 1], [4, -3]]) z.e(bx + a, by + b, 1.2, .8, "B"); } })(z); },
    truthahn: F({ rx: 5.4, ry: 4, b: 2, k: 1.7, hx: -1, hy: 6, hw: 2, t: "faecher", t2: "#e8d0a0", s: "huhn", sc: "#e0b040", halsfarbe: "#c8402e", kc: "#7aa0c8", beinfarbe: "#c88a6a", kopf: (z, x, y, k, sx) => z.r(sx, y + 1, 1, 4, "#d83a2e") }),
    perlhuhn: F({ rx: 5.4, ry: 4, b: 2, k: 1.5, hx: 0, hy: 5.4, hw: 2, s: "huhn", kc: "#e8e8f0", halsfarbe: "#5a7ab0", m: "punkte", fl: 0, beinfarbe: "#6a5a4a", haube: (z, x, y) => z.r(x, y - 3, 2, 2, "#a8743f"), t: "kurz" }),
    wachtel: F({ rx: 4.6, ry: 3.4, b: 1, k: 1.7, hx: .4, hy: 3.4, m: "streifen", fl: 0, brust: "L", kopf: (z, x, y) => z.r(x - 1, y - 2, 3, 1, "D") }),
    auerhahn: F({ rx: 5.4, ry: 3.8, b: 2, k: 1.9, hx: -.6, hy: 6, t: "faecher", t2: "#e8e8e0", s: "haken", halsfarbe: "#2e4a5a", fl: "#6a4a32", beinfarbe: "#8a8a80", kopf: (z, x, y) => { z.r(x - 1, y - 2, 2, 1, "#e03a2e"); z.r(x - 1, y + 2, 1, 2, "B"); }, ay: 0 }),
    schneehuhn: z => { kaltschatten(z); F({ rx: 4.8, ry: 3.4, b: 1, k: 1.8, hx: .2, hy: 3.8, tc: "#2a2a2a", fl: "L", beinfarbe: "W", fuss: 1, s: "spitz", kopf: (z, x, y) => { z.r(x - 1, y - 2, 2, 1, "#d83a2e"); z.p(x - 2, y - 1, "K"); } })(z); },
    fasan: HUHN({ rx: 5, ry: 3, hy: 5, t: "fasan", tc: "#a87a4a", kc: "#2e5a4a", halsfarbe: "#2e5a4a", m: "punkte", fl: "#8a4a22", kopf: (z, x, y) => { z.r(x - 1, y - 1, 2, 2, "#d83a2e"); z.p(x - 1, y - 1, "K"); z.r(x - 1, y + 2, 4, 1, "W"); }, beinfarbe: "#8a7a6a" }),
    goldfasan: HUHN({ rx: 5, ry: 3, hy: 5, t: "fasan", tc: "#c8903a", kc: "#f8d040", halsfarbe: "#f0902a", fl: "#2e5aa8", haube: (z, x, y) => z.w([[x, y - 2], [x + 3, y - 1], [x + 4, y + 2]], "#f8d040", 2), brust: "#e83a2a", mal: (z, bx, by) => z.r(bx - 2, by - 3, 4, 2, "#3a8a4a"), beinfarbe: "#c8a040" }),
    pfau: F({ rx: 4.4, ry: 3.4, b: 3, k: 1.7, hx: -.4, hy: 7, hw: 2, t: "pfau", fl: "#8a7a5a", s: "spitz", sc: "#a8a8a8", beinfarbe: "#8a7a6a", haube: (z, x, y) => { for (const k of [-1, 1, 3]){ z.l(x, y - 1, x + k, y - 4, "B"); z.p(x + k, y - 5, "#6ac8e8"); } }, kopf: (z, x, y) => { z.p(x - 1, y, "W"); z.p(x, y - 1, "W"); } }),
    gans: z => { z.C.F = "#d4d0c8"; F({ rx: 6, ry: 3.6, b: 2, k: 1.8, hx: -.6, hy: 8, hals: [[-.5, -3]], hw: 2, s: "ente", t: "kurz", fuss: 1 })(z); },
    ente: z => { Object.assign(z.C, { B: "#fbf6e8", F: "#ddd6c4", N: "#f0a020", T: "#e8e0d0" }); ENTE({})(z); },
    laufente: F({ rx: 3.2, ry: 5, b: 2, k: 1.8, hx: .4, hy: 8.4, hals: [[1, -4]], hw: 2, s: "ente", t: "kurz", fuss: 1 }),
    mandarinente: ENTE({ kc: "#e8803a", fl: "#e8903a", haube: (z, x, y) => z.w([[x, y - 2], [x + 4, y + 1]], "#3a8a5a", 2), brust: "#6a3a8a", mal: (z, bx, by, hx, hy, ex) => { z.r(bx + 2, by - 5, 3, 3, "#f0a040"); z.p(bx + 4, by - 6, "#f0a040"); z.r(bx - 2, by + 1, 6, 2, "#e8d8b0"); z.r(bx - 3, by - 2, 1, 4, "W"); }, kopf: (z, x, y) => { z.r(x, y - 1, 3, 1, "W"); z.r(x - 1, y - 2, 3, 1, "#c8402e"); } }),
    hoeckerschwan: z => { z.C.F = "#ccd4de"; F({ rx: 7, ry: 3.6, b: 1, k: 1.8, hx: -1, hy: 10, hals: [[-2, -2], [0, -5], [0, -8]], hw: 2, s: "ente", t: "kurz", schwimmt: 1, fl: "#e2e8ee", mal: (z, bx, by) => { z.e(bx + 2, by - 2, 4, 2, "B"); }, kopf: (z, x, y, k, sx) => { z.p(sx, y - 1, "K"); z.p(sx, y, "K"); } })(z); },
    haubentaucher: F({ rx: 6, ry: 2.6, b: 1, k: 1.7, hx: -.6, hy: 7.6, hals: [[-1, -2]], hw: 2, halsfarbe: "W", kc: "W", s: "lang", sl: 3, t: "kurz", schwimmt: 1, haube: (z, x, y) => { z.r(x - 1, y - 2, 4, 1, "D"); z.r(x + 1, y - 4, 1, 2, "D"); z.r(x + 3, y - 3, 1, 2, "D"); z.r(x + 1, y + 1, 3, 3, "#c86a3a"); } }),
    adler: GREIF({ rx: 5, ry: 3.8, hy: 5, kc: "L", halsfarbe: "L", bw: 2 }), lannerfalke: GREIF({ rx: 4, brust: "L", m: "punkte", kopf: (z, x, y) => { z.r(x - 1, y + 1, 1, 2, "D"); z.r(x - 1, y - 2, 3, 1, "#c8804a"); } }),
    fischadler: GREIF({ brust: "W", kc: "W", halsfarbe: "W", fl: "B", kopf: (z, x, y) => { z.r(x - 1, y - 1, 4, 1, "D"); z.p(x - 1, y - 1, "Y"); } }),
    bartgeier: GREIF({ rx: 5.4, ry: 4, hy: 5.6, brust: "L", halsfarbe: "L", kc: "W", kopf: (z, x, y, k, sx) => { z.r(x - 1, y - 1, 2, 1, "K"); z.p(x - 1, y - 1, "#e03a2e"); z.r(sx, y + 2, 1, 2, "K"); }, beinfarbe: "#c8a080", bw: 2 }),
    uhu: EULE({ m: "punkte", eule: "O", haube: (z, x, y) => { z.w([[x - 3, y - 2], [x - 4, y - 5]], "D", 2); z.w([[x + 2, y - 2], [x + 3, y - 5]], "D", 2); }, brust: "L", fl: "D" }),
    schneeeule: z => { kaltschatten(z); z.C.B = "#e8e0cc"; z.C.G = "#faf5e8"; z.C.L = "#d0c6ac"; z.C.F = "#c0b494"; EULE({ m: "punkte", eule: "Y", fl: "L", beinfarbe: "W" })(z); },
    specht: z => { if (z.geht){ SINGER({ kc: "K", fl: "K", backe: 0, sl: 2, sc: "#9a9aa2", brust: "W", t: "keil", tc: "K", mal: (z, bx, by) => { z.r(bx + 1, by, 1, 1, "W"); z.r(bx + 3, by, 1, 1, "W"); z.r(bx - 1, by + 2, 3, 1, "#d83a2e"); }, kopf: (z, x, y) => { z.r(x - 1, y - 2, 3, 1, "#d83a2e"); z.r(x - 1, y + 1, 2, 1, "W"); } })(z); return; } const s = z.schlag; z.r(-3, -20, 4, 21, "#7a4a2a"); z.r(-3, -20, 1, 21, "#9a6a3a"); z.p(-1, -15, "#5a3218"); z.p(-1, -5, "#5a3218"); z.w([[6, -4], [3, 0]], "K", 2); z.w([[5, -12], [6, -5]], "K", 4); z.w([[4, -11], [5, -5]], "W", 2); z.r(5, -5, 3, 2, "#d83a2e"); z.r(8, -10, 1, 1, "W"); z.r(7, -8, 2, 1, "W"); z.r(1, -7, 2, 1, "D"); z.r(1, -10, 2, 1, "D"); const h = 5 - (s ? 1 : 0); z.e(h, -14, 2.2, 2.2, "K"); z.r(h - 2, -14, 3, 2, "W"); z.p(h - 1, -14, "K"); z.r(h, -17, 3, 1, "#d83a2e"); z.r(h + 1, -16, 2, 1, "#d83a2e"); z.r(h - 4, -14, 2, 1, "#9a9aa2"); },
    alpendohle: SINGER({ rx: 4.4, sl: 1, sc: "Y", beinfarbe: "#e0402e", t: "keil" }), rabe: F({ rx: 5.4, ry: 3.4, b: 2, k: 2.4, hx: -.2, hy: 4, s: "lang", sl: 3, sc: "#5a5a66", t: "keil", beinfarbe: "#4a4a54", fl: "L" }),
    papagei: PAPAGEI({ fl: "Y", fl2: "#2e5ab0", t2: "#2e8a4a", backe: "W" }), ara: z => { z.C.T = "#2e6ac8"; z.C.B = "#2e7ad0"; PAPAGEI({ fl: "#1e58a8", fl2: "#1a4a8a", t2: "#f0c030", brust: "#f0c030", backe: "W", sc: "K" })(z); },
    kakadu: z => { z.C.F = "#d8dce4"; PAPAGEI({ t: "keil", sc: "#5a5a5a", haube: (z, x, y) => { for (const [a, b] of [[0, -5], [2, -6], [4, -5]]) z.l(x, y - 2, x + a, y + b, "#f0d040", 1); } })(z); },
    rosakakadu: PAPAGEI({ t: "keil", tc: "#a8a8b4", fl: "#b0b0bc", haube: (z, x, y) => { z.r(x - 1, y - 4, 4, 2, "#f8d0dc"); } }),
    wellensittich: PAPAGEI({ rx: 3, ry: 2.8, k: 2, hy: 3.8, kc: "Y", fl: "#a8c850", m: 0, t2: 0, mal: (z, bx, by) => { for (const q of [-1, 1]) z.r(bx + 1, by + q, 3, 1, "K"); }, kopf: (z, x, y) => { z.p(x, y + 1, "#3a5ad0"); z.p(x + 2, y - 1, "K"); } }),
    tukan: F({ rx: 4.6, ry: 3.4, b: 2, k: 2.2, hx: .2, hy: 4.4, s: "tukan", backe: "W", t: "keil", beinfarbe: "#5a8ac8", brust: "W", fl: "B" }),
    nashornvogel: F({ rx: 5, ry: 3.6, b: 2, k: 2.2, hx: 0, hy: 4.8, s: "horn", halsfarbe: "W", backe: "K", t: "gerade", tc: "W", fl2: "Y", mal: (z, bx, by, a, b, ex, ey) => z.r(ex + 1, ey - 1, 2, 2, "K"), beinfarbe: "#8a8a80" }),
    kolibri: z => { /* schwirrt in der Luft vor einer Blüte */ const s = z.schlag; if (!z.geht){ z.l(-9, -9, -9, 0, "#4a9a34"); z.e(-9, -11, 1.8, 1.6, "#e85a8a"); z.p(-9, -11, "Y"); } z.w([[3, -8], [7, -4]], "T", 2); z.e(2, -9, 2.6, 2.2, "B"); z.e(1, -8, 1.4, 1.2, "L"); z.e(-.5, -12, 1.8, 1.6, "B"); z.r(-1, -11, 2, 1, "#e0407a"); z.p(-1, -13, "K"); z.r(-7, -12, 5, 1, "K"); if (s) z.w([[3, -10], [6, -15], [9, -17]], "#a8e0d0", 2); else z.w([[3, -9], [8, -9], [11, -7]], "#a8e0d0", 2); },
    eisvogel: SINGER({ s: "lang", sl: 5, sc: "#3a3a3a", brust: "L", fl: "#1e6ab8", b: 1, k: 2.4, kopf: (z, x, y) => { z.r(x, y, 2, 1, "L"); z.r(x + 1, y + 1, 2, 1, "W"); }, beinfarbe: "#d8502a", mal: (z, bx, by) => z.r(bx, by - 2, 4, 1, "#7ad0f0") }),
    kanarienvogel: SINGER({ fl: "#e0b828", t: "keil" }), zebrafink: SINGER({ rx: 3.4, ry: 2.6, sc: "#e8402a", backe: "#e88a3a", brust: "L", t: "keil", tc: "K", mal: (z, bx, by, hx, hy) => { for (const k of [0, 2]) z.r(hx - 1, hy + 2 + k, 3, 1, "K"); }, beinfarbe: "#e8702a" }),
    wasseramsel: SINGER({ rx: 4.2, ry: 3.2, brust: "W", t: "kurz", mal: (z, bx, by, hx, hy) => z.r(hx - 1, hy + 1, 3, 3, "W") }),
    kookaburra: F({ rx: 4.4, ry: 3.4, b: 1, k: 2.8, hx: .2, hy: 4.4, s: "lang", sl: 4, sc: "#4a4040", kc: "L", halsfarbe: "L", brust: "L", fl2: "#6ab0e0", t: "keil", kopf: (z, x, y) => { z.r(x - 1, y, 5, 1, "D"); z.r(x - 1, y - 3, 3, 1, "B"); z.p(x - 1, y - 1, "K"); }, beinfarbe: "#7a6a5a" }),
    rennkuckuck: F({ rx: 5, ry: 2.4, b: 5, k: 1.8, hx: -.8, hy: 4, s: "lang", sl: 3, sc: "#6a6a6a", t: "gerade", brust: "L", m: "punkte", haube: (z, x, y) => z.w([[x, y - 2], [x + 3, y - 4]], "D", 2), kopf: (z, x, y) => z.r(x, y - 1, 2, 1, "#e8703a"), beinfarbe: "#8a8a9a", fuss: 1 }),
    kiwi: F({ rx: 5.4, ry: 4.4, b: 2, k: 2, hx: -.6, hy: 3, s: "lang", sl: 7, t: "keiner", fl: 0, bw: 2, fuss: 1, beinfarbe: "#8a7a5a", mal: (z, bx, by) => { for (let i = 0; i < 9; i++) z.r(bx - 4 + (i * 5) % 9, by - 3 + (i * 3) % 7, 1, 2, "F"); } }),
    fledermaus: z => { /* ausgebreitete Flughäute */ const s = z.schlag * 3; for (const q of [-1, 1]){ for (let i = 0; i < 9; i++){ const h = Math.round(5 - i * .35 - (i % 3 === 0 && i ? 2 : 0)); z.r(q < 0 ? 3 - i : 7 + i, -11 - Math.round(i * (s ? -.35 : .35)), 1, Math.max(2, h), i % 3 === 0 ? "B" : "#7a5a56"); } } z.e(5, -8, 2, 3.2, "B"); z.e(5, -7, 1, 2, "L"); z.e(5, -12, 2.2, 2, "B"); z.r(3, -16, 1, 3, "B"); z.r(7, -16, 1, 3, "B"); z.p(4, -12, "Y"); z.p(6, -12, "Y"); z.p(5, -11, "N"); z.p(4, -4, "D"); z.p(6, -4, "D"); }
  });

  /* ================= Stelzvögel und Laufvögel ================= */
  const STELZ = o => F({ rx: 5, ry: 3, b: 7, k: 1.6, hx: -.6, hy: 8, hals: [[-1, -2], [1, -5]], hw: 2, s: "lang", sl: 5, t: "kurz", beinfarbe: "D", ...o });
  setz({
    strauss: F({ rx: 6, ry: 4, b: 8, k: 1.7, hx: -1, hy: 12, hals: [[-.6, -5]], hw: 2, halsfarbe: "D", kc: "D", s: "huhn", bw: 2, fuss: 1, t: "kurz", tc: "W", beinfarbe: "D", fl: "#3e3e3e", mal: (z, bx, by, a, b, ex, ey) => { z.e(ex, ey - 1, 2, 2, "W"); z.r(bx - 1, by + 2, 5, 1, "W"); } }),
    emu: z => { z.C.D = "#5a4e44"; F({ rx: 6.4, ry: 4.4, b: 6, k: 1.8, hx: -1, hy: 10, hals: [[-.6, -4]], hw: 2, halsfarbe: "#5a8ab0", kc: "D", s: "huhn", sc: "#3a3a3a", bw: 2, fuss: 1, fl: 0, beinfarbe: "D", mal: (z, bx, by) => { for (let i = 0; i < 12; i++) z.r(bx - 5 + (i * 5) % 11, by - 3 + (i * 3) % 7, 1, 2, i % 2 ? "F" : "G"); } })(z); },
    kasuar: F({ rx: 6, ry: 4.4, b: 6, k: 1.8, hx: -1, hy: 9, hals: [[-.6, -3]], hw: 2, halsfarbe: "#2a6ad8", kc: "#3a8ae0", s: "huhn", sc: "#4a4a4a", bw: 2, fuss: 1, fl: "L", beinfarbe: "#8a8a70", kopf: (z, x, y) => { z.r(x, y - 5, 2, 4, "#a88a5a"); z.p(x + 2, y - 3, "#a88a5a"); z.r(x + 1, y + 4, 1, 3, "#d83a2e"); } }),
    flamingo: STELZ({ b: 8, ry: 2.8, hy: 9, hals: [[-2.4, -1], [-1.6, -4], [1, -6]], s: "flamingo", fl: "#e8708e", tc: "#e8708e" }),
    storch: STELZ({ fl: "W", fl2: "K", mal: (z, bx, by) => z.r(bx + 1, by + 1, 5, 2, "K"), tc: "K" }), kranich: STELZ({ halsfarbe: "#3a3a44", kc: "#3a3a44", sl: 3, t: "keil", tc: "#4a4a54", kopf: (z, x, y) => { z.r(x - 1, y - 2, 2, 1, "#e03a2e"); z.r(x + 1, y - 1, 1, 2, "W"); } }),
    graureiher: STELZ({ halsfarbe: "W", kc: "W", kopf: (z, x, y) => z.w([[x - 1, y - 2], [x + 2, y - 1], [x + 4, y + 1]], "K"), fl: "#6a7a8a", ay: 0, mal: (z, bx, by) => z.r(bx + 2, by + 2, 4, 1, "K") }),
    purpurreiher: STELZ({ halsfarbe: "#c8704a", kc: "#c8704a", hals: [[-2.6, -2], [-.4, -5]], fl: "#6a6a7a", kopf: (z, x, y) => { z.w([[x - 1, y - 2], [x + 2, y - 1], [x + 4, y + 1]], "K"); z.r(x + 1, y + 2, 1, 4, "K"); }, ay: 0, beinfarbe: "#a87a3a" }),
    loeffler: z => { z.C.F = "#d8d8d0"; STELZ({ s: "loeffel", b: 6, haube: (z, x, y) => z.w([[x, y - 1], [x + 4, y + 1]], "#f0e0a0", 2) })(z); },
    schuhschnabel: F({ rx: 5, ry: 3.6, b: 6, k: 2.8, hx: -.4, hy: 7.6, hals: [[0, -3]], hw: 3, s: "schuh", t: "kurz", beinfarbe: "D", haube: (z, x, y) => z.r(x + 2, y - 3, 2, 2, "D"), auge: "#f0e080" }),
    rohrdommel: STELZ({ b: 4, hy: 9, hals: [[.4, -5]], hw: 3, m: "streifen", beinfarbe: "#8a9a4a", s: "keiner", kopf: (z, x, y) => { z.w([[x - 1, y - 1], [x - 4, y - 5]], "Y"); z.r(x - 1, y + 2, 1, 6, "L"); }, ay: 0 }),
    pelikan: z => { z.C.F = "#d4d0c8"; F({ rx: 6.6, ry: 4, b: 2, k: 2, hx: -.8, hy: 8.4, hals: [[-1.4, -2], [.4, -5]], hw: 2, s: "pelikan", t: "kurz", fuss: 1, beinfarbe: "#e8a040", fl2: "#5a5a5a" })(z); },
    papageitaucher: F({ rx: 3.8, ry: 4.4, b: 1, k: 2.6, hx: 2, hy: 6, hw: 4, s: "keiner", backe: "W", brust: "W", fl: "B", t: "kurz", fuss: 1, beinfarbe: "#f07a20", kopf: (z, x, y) => { z.e(x - .4, y + .4, 2, 1.8, "W"); z.r(x - 5, y - 1, 3, 4, "#e85a20"); z.r(x - 3, y - 1, 1, 4, "#4a5a78"); z.r(x - 4, y - 1, 1, 4, "Y"); z.p(x - 1, y, "K"); z.p(x - 1, y - 1, "#e85a20"); } })
  });
  const PINGUIN = o => z => { const y = z.dy, s = z.geht ? (z.ph === 0 ? 1 : z.ph === 2 ? -1 : 0) : 0, h = o.h || 9; z.r(2, 0 - (s > 0 ? 1 : 0), 3, 1, o.fuss || "N"); z.r(6, 0 - (s < 0 ? 1 : 0), 3, 1, o.fuss || "N"); z.e(5, -h / 2 + y, o.w || 4, h / 2, "B"); z.e(4, -h / 2 + 1 + y, (o.w || 4) - 1.4, h / 2 - 1, "L"); z.w([[9, -h + 2 + y], [10 + z.schlag, -3 + y]], "F", 2); z.w([[0, -h + 3 + y], [-1 - z.schlag, -4 + y]], "B", 1); z.e(4.5, -h - 1 + y, 2.6, 2.4, "B"); o.kopf(z, -h - 1 + y); };
  setz({
    pinguin: PINGUIN({ kopf: (z, y) => { z.e(3, y + .5, 1.2, 1.4, "W"); z.p(3, y, "K"); z.r(-1, y + 1, 3, 1, "N"); z.p(1, y, "N"); } }),
    kaiserpinguin: PINGUIN({ h: 12, w: 4.6, fuss: "#3a3a44", kopf: (z, y) => { z.r(5, y, 2, 3, "#f8c030"); z.r(3, y + 3, 4, 2, "#f8d870"); z.p(3, y - 1, "W"); z.r(-1, y, 3, 1, "#3a3a44"); z.r(0, y + 1, 2, 1, "#e87a50"); } })
  });

  /* ================= Reptilien und Amphibien ================= */
  const krabbel = (z, xs, c, lang = 2, y = -2) => xs.forEach((x, i) => { const v = z.geht ? [1, 0, -1, 0][(z.ph + i * 2) % 4] : 0; z.l(x, y, x - 1 + v, 0, c); z.p(x - 2 + v, 0, c); if (lang > 2) z.p(x - 3 + v, 0, c); });
  /* flacher Echsenkörper: l Länge, d Dicke, s Schwanzlänge */
  const E = o => z => {
    const l = o.l || 9, d = o.d || 3, sl = o.sl || 8, s = z.schlag, b = o.b || 1, y0 = -b - d + 1;
    z.w([[l - 1, -b - 1], [l + sl * .5, -b], [l + sl, -b - 1 - s * 2]], "T", 1); z.w([[l - 1, -b - 2 > y0 ? -b - 2 : y0], [l + sl * .5, -b - 1], [l + sl - 2, -b - 1 - s]], "T", 1); if (d > 3) z.w([[l - 1, y0 + 1], [l + sl * .4, -b - 2]], "T", 1);
    krabbel(z, [3, l], "F", 2, -b); z.r(1, y0, l - 2, 1, "G"); z.r(0, y0 + 1, l, d - 1, "B"); z.r(1, -b, l - 2, 1, "L"); krabbel(z, [1, l - 2], o.bein || "D", 3, -b);
    if (o.m) z.muster(o.m, 0, -20, l + sl, -b - 1); if (o.mal) o.mal(z, l, y0, sl);
    const h = o.kl || 4, ky = o.ky === undefined ? y0 - 1 : o.ky; z.r(-h + 1, ky, h, 1, "G"); z.r(-h, ky + 1, h + 1, 2, "B"); z.r(-h, ky + 2, h, 1, "L"); z.p(-h + 2, ky + (o.ay || 0), "E"); if (o.kopf) o.kopf(z, -h, ky, l, y0);
  };
  const KROKO = o => E({ l: 13, d: 4, sl: 12, b: 1, kl: 5, bein: "F", mal: (z, l, y0, sl) => { for (let x = 1; x < l + sl - 3; x += 2) z.p(x, x < l ? y0 - 1 : y0 + 1 + Math.floor((x - l) / 4), "D"); }, kopf: (z, x, y) => { const n = o.n || 6, h = o.duenn ? 1 : 2; z.r(x - n, y + 1, n, h, "B"); z.r(x - n, y + 1 + h, n + 5, 1, "L"); for (let i = 0; i < n; i += 2) z.p(x - n + i, y + 1 + h, "W"); z.r(x - n, y + (o.duenn ? 0 : 1), 1, 1, "D"); z.r(x + 1, y - 1, 2, 1, "B"); z.p(x + 1, y, "Y"); z.p(x + 2, y, "K"); }, ...o });
  const AXOLOTL = E({ l: 9, d: 3, sl: 7, kl: 5, mal: (z, l, y0, sl) => { z.r(l - 4, y0 - 1, sl + 1, 1, "D"); z.r(l + 1, y0, sl - 2, 2, "T"); z.r(l + 2, y0 - 1, sl - 4, 1, "D"); }, kopf: (z, x, y) => { z.r(x, y, 5, 3, "B"); z.r(x + 1, y - 1, 3, 1, "B"); z.p(x + 1, y + 1, "K"); z.r(x, y + 2, 3, 1, "D"); const q = z.schlag; for (const [a, b, c, d] of [[3, -1, 2 + q, -4], [4, -1, 6 + q, -4], [5, 1, 9, -2 + q]]) z.l(x + a, y + b, x + c, y + d, "P"); } });
  const FROSCH = o => z => { const y = z.dy * 2, m = z.dy < 0; z.e(5, -3 + y, 4.6, 2.6, "B"); z.r(3, -5 + y, 5, 1, "G"); if (o.m) z.muster(o.m, 0, -9, 10, -2); z.r(1, -1 + y, 6, 1, "L"); if (m){ z.w([[8, -3 + y], [11, -1], [13, 0]], "B", 2); z.l(2, -2 + y, 1, 0, "D"); } else { z.e(8, -2, 2.2, 1.8, "F"); z.e(8, -2.4, 1.6, 1.2, "B"); z.r(6, 0, 5, 1, "D"); z.r(2, -2, 1, 2, "D"); z.r(0, 0, 3, 1, "D"); } z.e(1, -5 + y, 2.6, 2, "B"); z.r(-2, -4 + y, 4, 1, o.maul || "L"); z.r(0, -8 + y, 2, 2, "B"); z.r(0, -7 + y, 1, 1, "K"); z.p(1, -7 + y, o.iris || "Y"); if (o.blase && z.schlag) z.e(-1, -2 + y, 2, 1.6, "L"); if (o.mal) o.mal(z, y); };
  setz({
    krokodil: KROKO({}), alligator: KROKO({ n: 5, d: 5 }), kaiman: KROKO({ l: 11, sl: 9, n: 4 }), gavial: KROKO({ n: 10, duenn: 1, d: 3 }),
    leguan: E({ l: 10, d: 4, b: 2, sl: 13, m: "weit", mal: (z, l, y0) => { for (let x = 0; x < l + 4; x++) z.p(x, y0 - 1 + (x >= l ? 2 : 0), x % 2 ? "D" : "P"); for (let x = 1; x < l; x += 2) z.p(x, y0 - 2, "D"); }, ky: -8, kopf: (z, x, y) => { z.r(x + 1, y + 3, 3, 3, "L"); z.p(x + 2, y + 5, "D"); z.r(x + 3, y + 2, 1, 1, "O"); } }),
    gecko: E({ l: 8, d: 3, sl: 7, kl: 5, m: "punkte", bein: "B", mal: z => z.muster("punkte", 8, -6, 16, 0), kopf: (z, x, y) => { z.r(x, y, 5, 3, "B"); z.r(x + 1, y - 1, 3, 1, "B"); z.r(x + 1, y, 2, 2, "K"); z.p(x + 1, y, "W"); z.r(x, y + 2, 4, 1, "L"); } }),
    waran: E({ l: 12, d: 4, b: 2, sl: 13, kl: 6, m: "punkte", kopf: (z, x, y) => { if (z.schlag){ z.r(x - 3, y + 2, 3, 1, "#d85a7a"); z.p(x - 4, y + 1, "#d85a7a"); z.p(x - 4, y + 3, "#d85a7a"); } } }),
    bartagame: E({ l: 9, d: 3, sl: 9, m: "weit", mal: (z, l, y0) => { for (let x = 0; x < l; x += 2){ z.p(x, y0 - 1, "P"); z.p(x, -1, "P"); } }, kopf: (z, x, y) => { z.r(x + 1, y + 3, 4, 2, "#4a3a2a"); for (const k of [0, 2, 4]) z.p(x + k, y + 5, "#4a3a2a"); z.p(x + 4, y - 1, "P"); } }),
    dornschwanzagame: E({ l: 9, d: 4, sl: 8, m: "punkte", mal: (z, l, y0, sl) => { for (let x = 0; x < sl; x += 2){ z.r(l + x, -4, 1, 1, "D"); z.r(l + x, -3, 1, 2, "D"); } } }),
    krustenechse: E({ l: 11, d: 4, sl: 6, kl: 5, m: "flecken", mal: (z, l, y0, sl) => { for (let x = 0; x < l + sl; x++) for (let y = y0; y < 0; y++) if (z.g(x, y) === z.C.B && mod(x + Math.floor(x / 5), 5) < 2 && mod(x * 3 + y, 4)) z.p(x, y, "P"); } }),
    dornteufel: E({ l: 8, d: 4, sl: 6, kl: 3, m: "flecken", mal: (z, l, y0, sl) => { for (let x = 0; x < l + 1; x += 2){ z.r(x, y0 - 2, 1, 2, "L"); } for (let x = 1; x < sl; x += 2) z.p(l + x, -4, "L"); }, kopf: (z, x, y) => { z.r(x + 1, y - 2, 1, 2, "L"); z.r(x + 3, y - 2, 1, 2, "L"); } }),
    kragenechse: E({ l: 9, d: 3, sl: 11, b: 2, m: "punkte", ky: -7, mal: z => { z.e(1, -6, 3.2, 6, "N"); z.e(1, -6, 2.2, 4.8, "O"); for (const y of [-11, -9, -7, -5, -3, -1]) z.p(3, y, "N"); }, kopf: (z, x, y) => { z.r(x, y + 2, 3, 1, "#f0a0a0"); } }),
    blauzungenskink: E({ l: 13, d: 4, sl: 6, kl: 4, m: "streifen", kopf: (z, x, y) => { z.r(x - 2, y + 2, 3, 1, "#3a6ae0"); z.p(x - 2 - z.schlag, y + 3, "#3a6ae0"); } }),
    axolotl: AXOLOTL, axolotl_gold: AXOLOTL, axolotl_wild: AXOLOTL, axolotl_weiss: AXOLOTL,
    feuersalamander: E({ l: 9, d: 3, sl: 7, kl: 4, mal: (z, l, y0) => { z.r(1, y0, 3, 2, "P"); z.r(6, y0, 2, 1, "P"); z.r(5, y0 + 2, 2, 1, "P"); z.r(l + 1, -2, 2, 1, "P"); z.r(l + 4, -2, 1, 1, "P"); }, kopf: (z, x, y) => { z.r(x + 1, y, 3, 1, "P"); z.p(x + 1, y + 1, "K"); z.r(x, y + 2, 3, 1, "B"); } }),
    kammmolch: E({ l: 9, d: 3, sl: 9, kl: 4, mal: (z, l, y0, sl) => { for (let x = 0; x < l; x++) z.r(x, y0 - (x % 2 ? 3 : 2), 1, x % 2 ? 3 : 2, "#4a4a42"); z.r(l + 1, -5, sl - 3, 2, "#4a4a42"); z.r(l + 1, -3, sl - 2, 1, "#a8c8d8"); z.r(1, -1, l - 2, 1, "L"); z.r(2, -2, 1, 1, "L"); z.r(6, -2, 1, 1, "L"); } }),
    schuppentier: z => { const y = z.dy, s = z.schlag; z.w([[9, -4], [14, -2], [19, -1 - s]], "B", 3); krabbel(z, [2, 8], "D", 3, -2); z.e(6, -5 + y, 6.4, 4, "B"); for (let q = -9; q <= -1; q++) for (let x = 0; x < 20; x++) if (z.g(x, q) === z.C.B){ if (mod(x + (mod(q, 4) < 2 ? 0 : 2), 4) === 0 || (mod(q, 2) === 0 && mod(x + (mod(q, 4) < 2 ? 0 : 2), 4) === 1)) z.p(x, q, "D"); } z.e(-1, -4 + y, 2.4, 1.8, "L"); z.r(-5, -3 + y, 4, 1, "L"); z.p(-5, -3 + y, "K"); z.p(-2, -4 + y, "K"); },
    chamaeleon: z => { const y = 0, s = z.geht ? 0 : z.f, g = z.geht ? [1, 0, -1, 0][z.ph] : s; if (z.geht) z.oy = 2; else { z.r(-7, -2, 24, 2, "#7a4a2a"); z.r(-7, -2, 24, 1, "#9a6a3a"); } z.takt = 200; z.w([[10, -5], [13, -5], [15, -7], [14, -10], [11, -10], [11, -8], [13, -8]], "T"); z.w([[9, -6], [13, -6]], "T"); z.e(5, -7, 5.4, 3.4, "B"); for (let x = 1; x < 10; x += 2) z.p(x, -11, "D"); z.muster("weit", 1, -10, 11, -5); for (const x of [2, 8]) z.w([[x, -5], [x - 1 + g, -3], [x + (x > 4 ? g : -g), -2]], "D", 1), z.r(x - 1 + (x > 4 ? g : -g), -2, 2, 1, "D"), z.geht && z.w([[x + 2, -5], [x + 2 - (x > 4 ? g : -g), -2]], "D"); z.e(-2, -8, 2.8, 2.2, "B"); z.w([[0, -10], [2, -12]], "B", 2); z.r(-5, -7, 4, 1, "L"); z.e(-2, -9, 1.4, 1.4, "Y"); z.p(-2 - s, -9, "K"); if (s) z.r(-9, -7, 4, 1, "#e06a8a"); z.oy = 0; },
    laubfrosch: FROSCH({ blase: 1, mal: (z, y) => z.r(3, -2 + y, 4, 1, "D") }), ochsenfrosch: FROSCH({ m: "punkte", blase: 1, mal: (z, y) => { z.e(3, -5 + y, .9, .9, "#8a6a3a"); } }), pfeilgiftfrosch: FROSCH({ m: "punkte", maul: "B", iris: "K" }),
    rotbauchunke: FROSCH({ m: "punkte", iris: "O", mal: (z, y) => { z.r(1, -2 + y, 5, 2, "L"); z.p(2, -2 + y, "K"); z.p(4, -1 + y, "K"); z.r(-1, -3 + y, 2, 1, "L"); } })
  });
  /* Schildkröten und Gürteltier */
  const PANZER = o => z => { z.takt = 220; const rx = o.rx || 6, ry = o.ry || 5, h = o.h === undefined ? 1 : o.h, y = z.dy, s = z.schlag, bb = o.bb || 2; const v = z.geht ? [-1, 0, 1, 0][z.ph] : 0; for (const [x, q] of [[2, v], [4, -v], [9, -v], [11, v]]) z.r(x + q, -h - 1, bb, h + 2, x === 4 || x === 9 ? "F" : "B"), z.r(x + q, 0, bb, 1, "D"); z.p(7 + rx, -h - 1 + y, "B"); z.p(8 + rx, -h, "B");
    const kx = 1 - rx + 5, ky = -h - 2 + (o.hals ? -o.hals : 0) + y; if (o.hals) z.w([[2, -h - 2 + y], [-1, ky + 1]], "B", 2); z.e(-1 + (kx - 0) * 0 - (s && !z.geht ? 1 : 0), ky, 2, 1.7, "B"); const X = -1 - (s && !z.geht ? 1 : 0); z.p(X - 1, ky - 1, "E"); z.r(X - 2, ky + 1, 3, 1, "L"); if (o.kopf) o.kopf(z, X, ky);
    for (let q = 0; q <= ry; q++){ const w = Math.round(rx * Math.sqrt(1 - (q / (ry + .6)) ** 2)); for (let x = -w; x <= w; x++) z.p(7 + x, -h - 1 - q + y, q === 0 ? (o.rand || "L") : (o.platten || ((x, q) => (mod(x + (q > 2 ? 2 : 0), 4) === 0 || q === 3) ? "D" : "P"))(x, q)); } if (o.mal) o.mal(z, -h - 1 + y); };
  setz({
    schildkroete: PANZER({}), landschildkroete: PANZER({ ry: 6, hals: 1 }), riesenschildkroete: PANZER({ rx: 8, ry: 7, h: 3, bb: 3, hals: 5 }), wuestenschildkroete: PANZER({ ry: 5, hals: 1, rand: "D" }),
    sumpfschildkroete: PANZER({ ry: 4, platten: (x, q) => mod(x * 3 + q * 5, 7) < 2 ? "P" : "D", kopf: (z, x, y) => { z.p(x, y, "Y"); z.p(x + 1, y + 1, "Y"); } }),
    schnappschildkroete: PANZER({ rx: 7, ry: 4, platten: (x, q) => q === 4 || mod(x, 4) === 0 ? "D" : "P", mal: (z, y) => { for (const x of [3, 7, 11]) z.p(x, y - 5, "D"); z.w([[13, y], [18, y + 1]], "B", 1); z.p(15, y - 1, "D"); z.p(17, y, "D"); }, kopf: (z, x, y) => { z.e(x - 1, y, 2.6, 2, "B"); z.p(x - 4, y + 1, "D"); z.p(x - 3, y, "L"); z.p(x - 2, y - 1, "Y"); } }),
    meeresschildkroete: z => { const s = z.schlag; z.w([[3, -5], [0, -2], [-1 + s * 2, 1 - s]], "B", 3); z.p(-1 + s * 2, 1 - s, "D"); z.w([[12, -4], [15, -2 - s]], "B", 2); PANZER({ rx: 6, ry: 4, h: 2, bb: 0, kopf: (z, x, y) => { z.e(x - 1, y, 2.2, 1.9, "B"); z.p(x - 1, y, "D"); z.p(x - 2, y - 1, "K"); } })(z); z.w([[3, -4], [2, -1], [0 + s * 2, 1 - s]], "F", 2); },
    guerteltier: PANZER({ rx: 7, ry: 5, h: 1, platten: (x, q) => x > -4 && x < 4 ? (mod(x, 2) ? "P" : "D") : mod(x + q, 3) === 0 ? "D" : "P", mal: (z, y) => z.w([[13, y], [18, y + 1]], "P", 1), kopf: (z, x, y) => { z.w([[x - 1, y], [x - 4, y + 2]], "B", 1); z.p(x - 5, y + 2, "D"); z.r(x + 1, y - 3, 1, 2, "D"); z.r(x - 1, y - 3, 1, 2, "B"); } })
  });
  /* Schlangen: aufgerollt, Kopf erhoben */
  const S = o => z => { const s = z.schlag; const k = (z.geht ? [0, 1, 0, -1][z.ph] : 0);
    const bahn = []; for (let i = 0; i <= 60; i++){ const t = i / 60; bahn.push([22 * t - 1, -2 + Math.sin(t * 9.4 + (z.geht ? z.ph * 1.57 : 0)) * 1.8 * (1 - t * .3)]); }
    if (z.geht || o.lang) bahn.forEach(([x, y], i) => { const n = Math.round(x); z.r(n, Math.round(y) - 1, 1, i > 50 ? 1 : 2 + (o.w || 0), "B"); z.p(n, Math.round(y) + (i > 50 ? -1 : (o.w || 0)), "L"); });
    else { z.e(8, -1, 8, 1.6, "B"); z.r(1, 0, 14, 1, "L"); z.e(8, -4, 6, 1.6, "B"); z.r(4, -3, 9, 1, "D"); z.e(9, -7, 3.6, 1.4, "B"); z.r(6, -6, 7, 1, "D"); z.w([[14, -1], [18, -1], [20, -3 - s]], "T", 1); z.w([[6, -7], [3, -9], [2, -11]], "B", 2); }
    if (o.m !== 0) z.muster(o.m || "sattel", 0, -13, 24, 0);
    const kx = z.geht || o.lang ? -3 : 0, ky = z.geht || o.lang ? -4 + k : -13; z.e(kx, ky + 1, 2.6, 1.6, "B"); z.r(kx - 3, ky + 2, 4, 1, "L"); z.p(kx - 1, ky, "E"); if (s) z.r(kx - 5, ky + 1, 2, 1, "#e03a4a"), z.p(kx - 6, ky, "#e03a4a"), z.p(kx - 6, ky + 2, "#e03a4a"); if (o.kopf) o.kopf(z, kx, ky, s); };
  MUSTER.sattel = (x, y) => mod(x, 5) < 2;
  const AAL = o => z => { const s = z.schlag; for (let i = 0; i < 22; i++){ const y = Math.round(-4 + Math.sin(i / 3.2 + s * 1.6 + (z.ph || 0)) * 1.6), h = i > 18 ? 1 : i > 13 ? 2 : 3; z.r(i, y, 1, h, "B"); z.p(i, y - 1, "F"); z.p(i, y + h, "L"); } if (o.m) z.muster(o.m, 0, -9, 22, 0); const y = Math.round(-4 + Math.sin(s * 1.6 + (z.ph || 0)) * 1.6); z.e(-1, y + 1, 2.6, 2, "B"); z.p(-2, y, "E"); if (o.kopf) o.kopf(z, y); };
  setz({
    python: S({ m: "flecken" }), kornnatter: S({}), wuerfelnatter: S({ m: "punkte" }), anakonda: S({ w: 1, m: "rosetten" }),
    ringelnatter: S({ m: 0, kopf: (z, x, y) => { z.r(x + 1, y + 1, 2, 2, "P"); z.r(x + 3, y + 1, 1, 2, "K"); } }),
    klapperschlange: S({ m: "sattel", kopf: (z, x, y, s) => { const g = z.geht, X = g ? 21 : 19, Y = g ? -3 : -7 - s; if (!g) z.w([[18, -1], [19, -4 - s]], "B"); for (let k = 0; k < 4; k++) z.r(X + (s && k % 2 ? 1 : 0), Y + k, 2, 1, k % 2 ? "T" : "#c8a860"); } }),
    hornviper: S({ m: "flecken", kopf: (z, x, y) => { z.r(x - 1, y - 2, 1, 2, "D"); z.r(x + 1, y - 2, 1, 2, "D"); } }),
    aal: AAL({}), muraene: AAL({ m: "flecken", kopf: (z, y) => { z.r(-4, y + 1, 3, 1, "K"); z.p(-4, y + 1, "W"); z.p(-2, y + 1, "W"); z.r(-4, y + 2, 3, 1, "B"); z.r(1, y - 2, 8, 1, "P"); } }),
    stabschrecke: z => { const v = z.geht ? z.ph % 2 : 0, w = z.schlag; z.w([[-2, -9], [8, -7], [19, -5]], "B"); z.w([[2, -8], [8, -6]], "B"); z.p(5, -9, "D"); z.p(11, -7, "D"); z.p(15, -6, "D"); for (const [a, b, c] of [[1, -4, 1], [6, 4, 0], [9, 12, 1]]) z.w([[a, -8], [b, -5], [b - 1 + (v ? c : 0), 0]], "D"); z.r(-4, -10, 3, 2, "B"); z.p(-3, -10, "K"); z.w([[-4, -11], [-9, -14 + w]], "D"); z.w([[-4, -10], [-10, -11 + w]], "D"); }
  });

  /* ================= Fische (schwimmen: Schwanz und Flossen schlagen) ================= */
  const W = o => z => { /* Körper als Spindel: l halbe Länge, h halbe Höhe */
    const l = o.l || 6, h = o.h || 3, cx = 6, cy = -(o.y || h + 1), s = z.schlag, e = cx + l, t = o.t || "gabel", T = o.tc || "T", hh = o.th || 3;
    if (t === "gabel") for (let i = 0; i <= hh; i++){ z.r(e - 1 + i, cy - i - (s ? 0 : 0), s ? 1 : 2, 1, T); z.r(e - 1 + i, cy + i, s ? 1 : 2, 1, T); if (i < 2) z.r(e - 1, cy - i, 2, 1, T); }
    if (t === "rund") z.e(e + 1 - s * .5, cy, 2 - s * .5, hh - .5, T);
    if (t === "schleier") z.w([[e - 1, cy], [e + 3, cy - 3 + s], [e + 6, cy - 2 + s]], T, 2), z.w([[e - 1, cy], [e + 3, cy + 2 - s], [e + 6, cy + 4 - s]], T, 2), z.r(e, cy - 1, 4, 3, T);
    const fc = o.fc || "T"; if (o.ruecken !== 0){ const [a, b, q] = o.ruecken || [-2, 3, 2]; for (let i = 0; i <= b - a; i++) z.r(cx + a + i, cy - h - Math.max(1, Math.round(q * (1 - i / (b - a + 2)))) + 1, 1, q, o.stachlig && i % 2 ? "W" : fc); }
    if (o.after !== 0) z.r(cx + 1, cy + h - 1, 2, 2 + (o.after || 0), fc);
    for (let x = -l; x <= l; x++){ const u = (x + l) / (2 * l), k = o.lang ? Math.min(1, u * 5, (1 - u) * 3 + .25) : Math.sqrt(Math.max(0, 1 - (x / (l + .4)) ** 2)), v = Math.max(0, Math.round(h * k - (x > l - 2 ? 1 : 0))); z.r(cx + x, cy - v, 1, 2 * v + 1, "B"); if (v > 1){ z.r(cx + x, cy + v, 1, 1, "L"); if (v > 2) z.r(cx + x, cy + v - 1, 1, 1, "L"); if (!o.matt) z.p(cx + x, cy - v, "G"); } }
    if (o.m) z.muster(o.m, 0, cy - h, cx + l - 1, cy + h - 1); if (o.mal) o.mal(z, cx, cy, l, h, s);
    z.w([[cx - 1, cy + 1], [cx + 1, cy + 1 + s]], o.brust || "F", 1); if (o.auge !== 0){ const ax = cx - l + (o.ax || 2); z.p(ax, cy - 1, "K"); if (o.gr) z.r(ax - 1, cy - 2, 2, 2, "W"), z.p(ax - 1, cy - 1, "K"); } if (o.maul !== 0) z.p(cx - l, cy + 1, "D"); if (o.kopf) o.kopf(z, cx - l, cy, s); };
  const band = (xs, c, w = 1) => (z, cx, cy, l, h) => { for (const x of xs) for (let y = cy - h; y <= cy + h; y++) for (let i = 0; i < w; i++) if (z.g(cx + x + i, y)) z.p(cx + x + i, y, c); };
  const barten = (z, x, y, s) => { z.l(x, y + 2, x - 3, y + 3 + s, "D"); z.l(x, y - 1, x - 4, y - 3 + s, "D"); z.p(x + 1, y + 3, "D"); };
  setz({
    clownfisch: W({ l: 6, h: 4, t: "rund", mal: (z, a, b, l, h) => { band([-3, 1, 5], "W", 2)(z, a, b, l, h); band([-4, -1, 3], "K")(z, a, b, l, h); } }),
    goldfisch: W({ l: 5, h: 4, t: "schleier", gr: 1, ruecken: [-2, 3, 3] }), koi: W({ l: 8, h: 3, t: "gabel", m: "flecken", kopf: (z, x, y) => { z.p(x - 1, y + 2, "D"); z.r(x + 2, y - 2, 3, 1, "P"); } }),
    kugelfisch: z => { const s = z.schlag; W({ l: 5, h: 5, y: 7, t: "rund", th: 2, m: "punkte", ruecken: [2, 3, 1], after: 0, gr: 1, mal: (z, cx, cy) => { for (let i = 0; i < 12; i++){ const a = i / 12 * 6.28 + .2; if (Math.abs(a - 6.2) < .5 || Math.abs(a) < .3) continue; z.p(cx + Math.cos(a) * 6.6, cy + Math.sin(a) * 6.6, "D"); z.p(cx + Math.cos(a) * 5.8, cy + Math.sin(a) * 5.8, "D"); } } })(z); },
    seepferd: z => { const s = z.schlag; z.w([[5, -5], [6, -2], [4, 0], [2, -1], [3, -2]], "B", 2); z.e(4, -9, 2.8, 4, "B"); z.r(2, -11, 2, 6, "L"); for (const y of [-11, -9, -7]) z.r(3, y, 4, 1, "D"); z.w([[4, -13], [4, -16]], "B", 3); z.e(3, -17, 2.4, 2, "B"); z.r(-3, -17, 4, 1, "B"); z.r(-4, -17, 1, 2, "D"); z.p(2, -18, "K"); z.p(3, -20, "D"); z.p(5, -20, "D"); z.p(4, -19, "D"); z.p(7, -15, "D"); z.p(7, -13, "D"); z.r(7, -10 + s, 2, 3, "L"); z.p(8, -9, "T"); },
    doktorfisch: W({ l: 7, h: 4, t: "gabel", ruecken: [-4, 4, 2], fc: "D", mal: (z, cx, cy) => { z.w([[cx - 3, cy - 2], [cx + 1, cy - 3], [cx + 5, cy - 1], [cx + 3, cy + 1], [cx, cy]], "K"); z.r(cx + 5, cy, 2, 1, "T"); } }),
    kofferfisch: z => { const s = z.schlag; z.e(14 - s * .5, -5, 1.6, 2, "T"); z.r(10, -5, 3, 2, "B"); z.r(1, -9, 10, 9, "B"); z.r(1, -9, 10, 1, "G"); z.r(2, -1, 8, 1, "L"); z.r(0, -7, 1, 5, "B"); for (const [x, y] of [[4, -7], [8, -7], [6, -5], [9, -4], [4, -3], [7, -2]]) z.p(x, y, "K"); z.r(1, -7, 2, 2, "W"); z.p(1, -6, "K"); z.r(-1, -4, 1, 2, "#e88a6a"); z.r(8, -10, 2, 1, "L"); z.w([[5, -4], [7, -4 + s]], "L"); },
    tintenfisch: z => { const s = z.schlag, y = -6; z.w([[4, y - 3], [12, y - 5 + s], [16, y]], "P", 1); z.w([[4, y + 4], [12, y + 6 - s], [16, y + 1]], "P", 1); z.e(10, y, 6.5, 3.6, "B"); z.e(10, y - 2, 4, .8, "G"); z.muster("punkte", 5, y - 3, 16, y + 3); z.e(2.4, y, 2.6, 2.8, "B"); z.r(1, y - 1, 2, 2, "W"); z.r(1, y, 2, 1, "K"); for (let k = 0; k < 5; k++) z.w([[0, y - 1 + k * .8], [-4, y - 2 + k * 1.3], [-7 + (k % 2), y - 3 + k * 1.8 + (s && k % 2 ? 1 : 0)]], k % 2 ? "D" : "B"); },
    anglerfisch: W({ l: 6, h: 5, t: "rund", th: 3, ruecken: [1, 4, 2], ax: 3, maul: 0, kopf: (z, x, y, s) => { z.w([[x + 4, y - 5], [x + 2, y - 8], [x - 2, y - 8], [x - 3, y - 6 + s]], "T"); z.r(x - 4, y - 5 + s, 2, 2, "#f8f0a0"); z.r(x, y + 1, 5, 2, "K"); for (const k of [0, 2, 4]) z.p(x + k, y + 1, "W"), z.p(x + k + 1, y + 2, "W"); z.p(x + 3, y - 1, "W"); z.p(x, y, "B"); z.r(x - 1, y + 3, 5, 1, "B"); } }),
    barrakuda: W({ l: 11, h: 2, lang: 1, t: "gabel", ruecken: [4, 6, 2], m: "weit", mal: (z, cx, cy) => {}, kopf: (z, x, y) => { z.r(x - 3, y, 4, 1, "B"); z.r(x - 4, y + 1, 5, 1, "L"); z.p(x - 2, y + 1, "W"); z.p(x - 1, y, "D"); z.p(x + 1, y + 1, "K"); } }),
    feuerfisch: z => { const s = z.schlag; for (let k = 0; k < 7; k++) z.l(3 + k * 1.4, -8, 3 + k * 2.2, -14 + Math.abs(k - 2) * .7 + (s && k % 2 ? 1 : 0), k % 2 ? "W" : "P"); for (let k = 0; k < 5; k++) z.l(4 + k, -4, 1 + k * 3, 0 - (s && k % 2 ? 1 : 0), k % 2 ? "W" : "P"); W({ l: 6, h: 3, y: 6, t: "rund", tc: "P", m: "streifen", ruecken: 0, after: 0, kopf: (z, x, y) => { z.p(x, y - 3, "P"); z.p(x - 1, y + 2, "P"); } })(z); },
    papageifisch: W({ l: 7, h: 4, t: "gabel", tc: "P", ruecken: [-4, 4, 1], fc: "P", m: "netz", mal: (z, cx, cy, l, h) => { for (let y = cy - h; y < cy + h; y++) for (let x = cx - l; x < cx + l; x++) if (z.g(x, y) === z.C.P) z.p(x, y, mod(x + y, 3) ? "B" : "D"); }, kopf: (z, x, y) => { z.r(x - 1, y, 2, 2, "W"); z.r(x + 1, y, 2, 1, "P"); } }),
    kaiserfisch: W({ l: 6, h: 5, t: "rund", ruecken: [-1, 5, 2], after: 1, mal: (z, cx, cy, l, h) => { for (let y = cy - h; y <= cy + h; y++) for (let x = cx - 2; x < cx + l; x++) if (z.g(x, y) && mod(y - Math.floor(x / 4), 2) === 0) z.p(x, y, "Y"); band([-4], "K", 2)(z, cx, cy, l, h); band([-2], "W")(z, cx, cy, l, h); } }),
    forelle: W({ l: 9, h: 3, lang: 1, t: "gabel", th: 2, mal: (z, cx, cy) => { for (let x = -5; x < 8; x += 3){ z.p(cx + x, cy, "P"); z.p(cx + x + 1, cy - 2, "D"); } }, brust: "O" }),
    lachs: W({ l: 10, h: 3, lang: 1, t: "gabel", mal: (z, cx, cy) => { for (let x = -5; x < 6; x += 3) z.p(cx + x, cy - 2, "K"); z.r(cx - 5, cy, 13, 1, "#e8a0a0"); }, kopf: (z, x, y) => { z.p(x - 1, y + 1, "B"); z.p(x - 1, y, "B"); } }),
    hecht: W({ l: 11, h: 2, lang: 1, t: "gabel", ruecken: [5, 8, 3], after: 1, m: "punkte", kopf: (z, x, y) => { z.r(x - 4, y, 5, 1, "B"); z.r(x - 4, y + 1, 6, 1, "L"); z.p(x - 4, y, "G"); } }),
    flussbarsch: W({ l: 7, h: 4, t: "gabel", th: 2, ruecken: [-3, 3, 3], stachlig: 1, fc: "D", mal: (z, a, b, l, h) => { for (const x of [-3, 0, 3]) for (let y = b - h; y < b + 2; y++) if (z.g(a + x, y)) z.p(a + x, y, "D"); z.r(a, b + h, 3, 2, "T"); }, brust: "T" })
  });

  /* ================= Wale, Haie, Robben ================= */
  const wal = o => z => { /* wie Fisch, aber Schwanzfluke quer: schlägt auf und ab */ W({ y: 6, h: 3, l: 9, ruecken: 0, after: 0, maul: 0, t: "keine", ...o, mal: (z, cx, cy, l, h, s) => { const e = cx + l; z.w([[e - 1, cy], [e + 2, cy - 1 - s]], "B", 2); z.w([[e + 2, cy - 1 - s], [e + 5, cy - 3 - s]], "B", 2); z.w([[e + 2, cy - 1 - s], [e + 5, cy + 1 - s]], "F", 2); if (o.mal) o.mal(z, cx, cy, l, h, s); } })(z); };
  const finne = (x, h = 3) => (z, cx, cy, l, H) => { for (let i = 0; i < h; i++) z.r(cx + x + i, cy - H - i, h - i + 1, 1, "B"); };
  const kiemen = (z, x, y) => { for (const k of [0, 2]) z.r(x + k, y - 1, 1, 2, "D"); };
  const hai = o => W({ l: 10, h: 3, lang: 1, y: 6, t: "keine", ruecken: 0, after: 0, maul: 0, ax: 3, ...o, mal: (z, cx, cy, l, h, s) => { const e = cx + l; z.w([[e - 1, cy], [e + 2 - s, cy - 3], [e + 4 - s, cy - 5]], "B", 2); z.w([[e, cy], [e + 2 - s, cy + 2]], "B", 2); finne(-1, 4)(z, cx, cy, l, h); z.w([[cx - 2, cy + 2], [cx + 1, cy + 5]], "F", 2); kiemen(z, cx - 5, cy); if (o.mal) o.mal(z, cx, cy, l, h, s); } });
  const ROBBE = o => z => { const y = z.dy, s = z.schlag; z.w([[13, -2], [16, -1], [18, -3 - s]], "F", 2); z.w([[14, -2], [18, -1]], "B", 2); for (let x = 0; x < 15; x++){ const h = Math.round((o.h || 5) * Math.sqrt(1 - ((x - 5) / 10.5) ** 2)); z.r(x, -h, 1, h, "B"); z.r(x, -1, 1, 1, "L"); z.p(x, -h, "G"); } z.w([[2, -4], [-1, -8 + y]], "B", 4); if (o.m) z.muster(o.m, 0, -9, 15, -2); z.e(0, -9 + y, 2.8, 2.4, "B"); z.r(-4, -9 + y, 3, 2, "L"); z.p(-4, -9 + y, "K"); z.r(-1, -10 + y, 1, 1, "K"); const v = z.geht ? [-2, 0, 1, 0][z.ph] : 0; z.w([[3, -2], [2 + v, 0]], "F", 3); if (o.kopf) o.kopf(z, y); };
  setz({
    robbe: ROBBE({ m: "punkte", kopf: (z, y) => { z.r(-1, -10 + y, 2, 2, "K"); z.p(-1, -10 + y, "W"); } }), seeloewe: ROBBE({ h: 6, kopf: (z, y) => { z.r(2, -10 + y, 1, 2, "D"); z.w([[4, -3], [3, 0]], "D", 3); } }),
    walross: ROBBE({ h: 8, kopf: (z, y) => { z.e(-3, -7 + y, 2.4, 1.8, "L"); z.p(-5, -8 + y, "K"); z.r(-4, -6 + y, 1, 5, "W"); z.r(-2, -6 + y, 1, 5, "W"); z.p(-4, -7 + y, "D"); z.p(-2, -7 + y, "D"); } }),
    delfin: wal({ ax: 4, mal: (z, cx, cy, l, h) => { finne(-1, 3)(z, cx, cy, l, h); z.w([[cx - 3, cy + 2], [cx - 1, cy + 5]], "F", 2); }, kopf: (z, x, y) => { z.r(x - 3, y, 4, 1, "B"); z.r(x - 3, y + 1, 4, 1, "L"); z.p(x + 3, y + 1, "D"); } }),
    narwal: wal({ h: 3, m: "punkte", ax: 3, mal: (z, cx, cy) => z.w([[cx - 3, cy + 2], [cx - 1, cy + 4]], "F", 2), kopf: (z, x, y) => { for (let i = 0; i < 9; i++) z.p(x - 1 - i, y - 1 - Math.floor(i / 3), i % 3 ? "W" : "#d8c8a0"); } }),
    beluga: z => { /* weisser Wal: runde Stirn (Melone), kurze Schnauze mit Lächeln, dicker Rumpf, aufgebogener Schwanz mit breiter Fluke */
      z.C.B = "#eef4fa"; z.C.G = "#ffffff"; z.C.L = "#c6d6e6"; z.C.F = "#a9bfd4"; z.C.D = "#6f8aa6"; const s = z.schlag, y0 = -7;
      const oben = [3, 5, 6, 6, 6, 5, 4, 5, 5, 5, 5, 5, 5, 5, 4, 4, 3, 3, 2, 2, 1], unten = [2, 3, 3, 4, 4, 5, 6, 6, 6, 6, 6, 6, 5, 5, 4, 3, 3, 2, 2, 1, 1];
      const heb = x => x > 11 ? Math.round(((x - 11) / 9) ** 2 * (s ? 6 : 4)) : 0;
      let ob = 0;
      for (let x = 0; x < 21; x++){ const m = y0 - heb(x), dick = x > 3 && x < 14, u = m + unten[x]; ob = x > 12 ? Math.min(ob, m - oben[x]) : m - oben[x]; z.r(x, ob, 1, u - ob + 1, "B"); z.r(x, u - (dick ? 1 : 0), 1, dick ? 2 : 1, "L"); z.p(x, ob, "G"); }
      const fy = y0 - heb(20) - 1; /* Fluke: zwei breite Lappen */
      z.w([[20, fy], [21, fy - 2]], "B", 2); z.w([[20, fy - 2], [17, fy - 4], [16, fy - 4]], "B", 2); z.r(17, fy - 3, 4, 1, "L"); z.w([[21, fy - 2], [24, fy - 4], [25, fy - 4]], "B", 2); z.r(22, fy - 2, 3, 1, "L"); z.r(21, fy - 2, 1, 1, "L");
      z.r(-3, y0, 4, 3, "B"); z.r(-2, y0 + 3, 3, 1, "L"); z.r(-2, y0 + 1, 4, 1, "D"); z.p(2, y0, "D"); /* Schnauze + Lächeln */
      z.r(4, y0 - 2, 1, 2, "K"); z.p(5, y0 + 1, "#f2c4c4");
      z.w([[8, y0 + 3], [9, y0 + 5], [10 + s * 2, y0 + 7]], "F", 3); z.w([[7, y0 + 3], [8, y0 + 5]], "D"); },
    hai: hai({ kopf: (z, x, y) => { z.p(x - 1, y - 1, "B"); z.r(x + 1, y + 2, 4, 1, "K"); z.p(x + 2, y + 2, "W"); z.p(x + 4, y + 2, "W"); } }),
    hammerhai: hai({ auge: 0, kopf: (z, x, y) => { z.r(x - 2, y - 4, 3, 9, "B"); z.r(x - 2, y - 4, 1, 9, "G"); z.p(x - 1, y - 4, "K"); z.p(x - 1, y + 4, "K"); z.r(x + 1, y - 1, 2, 3, "B"); } }),
    walhai: hai({ l: 13, h: 4, y: 7, mal: (z) => z.muster("punkte", -8, -13, 22, -4), kopf: (z, x, y) => { z.r(x - 1, y - 1, 2, 4, "B"); z.r(x - 1, y + 1, 4, 1, "K"); } }),
    schwertfisch: W({ l: 9, h: 3, lang: 1, y: 6, t: "gabel", th: 4, ruecken: [-4, -1, 5], after: 1, maul: 0, kopf: (z, x, y) => { z.r(x - 9, y, 10, 1, "#8a9ab0"); z.r(x - 9, y, 10, 1, "G"); } }),
    thunfisch: W({ l: 9, h: 4, y: 6, t: "gabel", th: 4, tc: "D", ruecken: [-1, 1, 3], mal: (z, cx, cy) => { for (let x = 3; x < 9; x += 2){ z.p(cx + x, cy - 4 + Math.floor(x / 3), "Y"); z.p(cx + x, cy + 4 - Math.floor(x / 3), "Y"); } } }),
    mondfisch: z => { const s = z.schlag; z.w([[9 + s, -17], [8, -12]], "B", 3); z.w([[9 + s, 0], [8, -5]], "B", 3); z.e(5, -8.5, 6, 5.4, "B"); z.r(10, -12, 2, 8, "D"); for (const y of [-11, -8, -5]) z.p(12, y, "D"); z.e(4, -6, 3.6, 2, "L"); z.r(0, -10, 2, 2, "W"); z.p(0, -9, "K"); z.p(-1, -8, "D"); z.w([[5, -8], [7, -9 + s]], "F", 2); },
    rochen: z => { /* von oben: Raute mit langem Schwanz */ const s = z.schlag; for (let y = -7; y <= 7; y++){ const w = 7 - Math.abs(y); const q = s && Math.abs(y) > 4 ? 1 : 0; z.r(5 - w + q, -7 + y, w * 2 + 1, 1, Math.abs(y) > 5 ? "F" : "B"); } z.muster("punkte", -2, -13, 12, -1); z.w([[12, -7], [17, -7], [22, -8 + s * 2]], "F"); z.r(15, -8, 1, 3, "D"); z.p(1, -9, "K"); z.p(1, -5, "K"); z.r(4, -7, 6, 1, "D"); },
    mantarochen: z => { const s = z.schlag; for (let y = -9; y <= 9; y++){ const a = Math.abs(y), v = a / 9, x0 = 1 + v * v * 6 + (s && a > 5 ? 1 : 0), x1 = 9 + v * 2 - (a < 3 ? 0 : 0); z.r(x0, -9 + y, Math.max(1, x1 - x0), 1, "B"); } z.r(3, -11, 2, 1, "W"); z.r(3, -7, 2, 1, "W"); z.r(5, -12, 1, 2, "W"); z.r(5, -7, 1, 2, "W"); z.w([[9, -9], [18, -9 + s]], "B"); z.r(-2, -12, 3, 1, "B"); z.r(-2, -6, 3, 1, "B"); z.p(1, -12, "Y"); z.p(1, -6, "Y"); },
    seekuh: z => { const s = z.schlag; z.e(16, -4 - s, 3, 2.4, "F"); z.e(7, -5, 8, 4, "B"); z.e(7, -8, 5, .8, "G"); z.e(7, -1.6, 5, .7, "L"); z.e(-1, -5, 3, 2.8, "B"); z.r(-4, -5, 2, 3, "L"); z.p(-4, -5, "D"); z.p(-1, -6, "K"); z.w([[3, -3], [2, 0 - s]], "F", 3); z.r(3, -5, 1, 3, "D"); },
    wels: W({ l: 11, h: 3, lang: 1, t: "rund", th: 2, ruecken: [-3, -2, 2], m: "flecken", kopf: (z, x, y, s) => { z.e(x + 1, y + 1, 2.4, 2, "B"); z.r(x - 1, y + 2, 4, 1, "L"); z.p(x + 1, y - 1, "Y"); barten(z, x, y, s); } }),
    stoer: W({ l: 11, h: 2, lang: 1, t: "gabel", ruecken: [6, 8, 2], mal: (z, cx, cy) => { for (let x = -7; x < 8; x += 2){ z.p(cx + x, cy - 2, "P"); z.p(cx + x + 1, cy, "P"); } }, kopf: (z, x, y) => { z.r(x - 4, y, 5, 1, "B"); z.p(x - 5, y, "G"); z.r(x - 2, y + 1, 1, 2, "D"); z.r(x, y + 1, 1, 2, "D"); } })
  });

  /* ================= Quallen, Krake, Krebse, Spinnen ================= */
  const QUALLE = z => { const s = z.schlag, y = -s; z.e(6, -10 + y, 6 - s, 4, "B"); z.r(-1, -9 + y, 15, 3, null); z.r(1, -9 + y, 11 - 0, 2, "B"); z.e(6, -11 + y, 3.4, 1.6, "L"); z.r(0 + s, -8 + y, 13 - 2 * s, 1, "D"); z.p(4, -10 + y, "K"); z.p(8, -10 + y, "K"); [1, 3, 5, 7, 9, 11].forEach((x, i) => z.w([[x, -7 + y], [x + (i % 2 ? 1 : -1), -4 + y], [x + (s ? 1 : 0), i % 2 ? 0 : -2]], i % 2 ? "T" : "N")); };
  const SCHERE = (z, x, y, r, c, m = 1) => { z.e(x, y, 2, 2, c); z.p(x - 2 * m * r, y, null); z.p(x - 1 * r, y - 2, null); z.p(x, y - 2, null); z.p(x, y - 1, "D"); };
  const lauf6 = (z, l, r, y0, c) => { for (let i = 0; i < l.length; i++){ const v = z.geht ? ((z.ph + i) % 2 ? 1 : 0) : 0; z.w([l[i][0], l[i][1], [l[i][2][0], l[i][2][1] - v]], c); if (r) z.w([r[i][0], r[i][1], [r[i][2][0], r[i][2][1] - (1 - v) * (z.geht ? 1 : 0)]], c); } };
  const HUMMER = o => z => { const s = z.schlag; for (let i = 0; i < 4; i++){ const v = z.geht && (z.ph + i) % 2 ? 1 : 0; z.w([[4 + i * 2, -3], [3 + i * 2 - v, 0]], "D"); } z.e(6, -4, 4, 2, "B"); z.r(3, -6, 6, 1, "G"); for (let k = 0; k < 4; k++){ z.r(10 + k * 2, -5 + Math.floor(k / 2), 2, 3, "B"); z.r(11 + k * 2, -5 + Math.floor(k / 2), 1, 3, "D"); } z.w([[18, -3], [20, -5]], "B", 2); z.w([[18, -3], [20, -1]], "B", 2); z.r(18, -3, 3, 1, "L"); z.w([[3, -4], [0, -5], [-2, -7]], "B"); z.w([[3, -3], [-1, -3]], "B"); const q = o.gr || 2; z.e(-4, -8 - s, q + .6, q, "B"); z.p(-4 - q, -8 - s, null); z.r(-4 - q, -8 - s, 2, 1, "D"); z.e(-4, -3, q, q - .6, "F"); z.r(-4 - q, -3, 2, 1, "D"); z.w([[3, -6], [-1, -11], [-6, -13 + s]], "L"); z.w([[4, -6], [2, -11], [-1, -14 + s]], "L"); z.p(2, -6, "K"); z.p(3, -7, "K"); };
  setz({
    ohrenqualle: QUALLE, feuerqualle: QUALLE,
    krake: z => { const s = z.schlag; const y = z.dy; for (let i = 0; i < 6; i++){ const x = 1 + i * 2, a = (i - 2.5) * 2.2, v = (s && i % 2) || (z.geht && (z.ph + i) % 2) ? 1 : 0; z.w([[x, -5], [x + a * .6, -1], [x + a + (i < 3 ? -1 : 1), -v]], i % 2 ? "F" : "B", 2); } z.e(6, -11 + y, 5, 5, "B"); z.e(6, -6, 4.4, 2, "B"); z.e(5, -14 + y, 2.4, 1, "G"); z.r(3, -8 + y, 2, 2, "W"); z.r(7, -8 + y, 2, 2, "W"); z.p(3, -7 + y, "K"); z.p(7, -7 + y, "K"); z.r(5, -5, 2, 1, "D"); for (const x of [1, 4, 8, 11]) z.p(x, -3, "L"); },
    taschenkrebs: z => { const s = z.schlag; lauf6(z, [[[1, -4], [-3, -4], [-4, 0]], [[2, -3], [-1, -2], [-2, 0]], [[3, -3], [1, -1], [1, 0]]], [[[12, -4], [16, -4], [17, 0]], [[11, -3], [14, -2], [15, 0]], [[10, -3], [12, -1], [12, 0]]], 0, "D"); z.e(6.5, -5, 6.4, 3, "B"); z.e(6.5, -7, 4, .8, "G"); z.r(3, -3, 8, 1, "L"); for (const [x, y] of [[3, -5], [9, -6], [7, -4]]) z.p(x, y, "D"); z.r(4, -9, 1, 2, "B"); z.r(8, -9, 1, 2, "B"); z.p(4, -10, "K"); z.p(8, -10, "K"); z.w([[1, -6], [-2, -8]], "B", 2); z.w([[12, -6], [14, -8]], "B", 2); SCHERE(z, -3, -11 - s, -1, "B"); SCHERE(z, 16, -10 - s, 1, "B"); },
    einsiedlerkrebs: z => { const s = z.schlag, y = z.dy; lauf6(z, [[[3, -3], [0, -3], [-1, 0]], [[4, -2], [2, -2], [2, 0]], [[6, -2], [5, -1], [5, 0]]], null, 0, "B"); z.e(10, -6 + y, 6, 5, "P"); z.w([[14, -9 + y], [16, -12 + y], [17, -14 + y]], "P", 3); z.w([[7, -3 + y], [6, -7 + y], [9, -10 + y], [13, -8 + y], [12, -4 + y], [9, -5 + y]], "#a88050"); z.l(14, -11 + y, 17, -10 + y, "#a88050"); z.e(4, -4, 3, 2, "B"); z.r(1, -7, 1, 2, "B"); z.r(3, -8, 1, 3, "B"); z.p(1, -8, "K"); z.p(3, -9, "K"); z.e(-1, -4 - s, 2.4, 2, "B"); z.r(-3, -4 - s, 2, 1, "D"); },
    hummer: HUMMER({ gr: 3 }), flusskrebs: HUMMER({ gr: 2 }),
    skorpion: z => { const s = z.schlag; for (let i = 0; i < 4; i++){ const v = z.geht && (z.ph + i) % 2 ? 1 : 0; z.w([[3 + i * 2, -3], [1 + i * 3, -3], [1 + i * 3 - v, 0]], "L"); } z.e(6, -4, 5, 1.8, "B"); for (const x of [4, 6, 8, 10]) z.r(x, -5, 1, 3, "L"); z.w([[10, -4], [14, -6], [15, -10], [13, -14 + s], [9, -14 + s]], "B", 2); for (const [x, y] of [[13, -6], [15, -9], [14, -12]]) z.r(x, y, 2, 1, "L"); z.w([[9, -14 + s], [7, -12 + s]], "#c88a3a"); z.w([[2, -4], [-1, -6], [-3, -5]], "B"); z.e(-5, -6, 2.4, 1.8, "B"); z.r(-8, -6, 3, 1, null); z.w([[2, -3], [-1, -2], [-3, -2]], "L"); z.e(-5, -2, 2, 1.2, "L"); z.p(2, -5, "Y"); },
    vogelspinne: z => { /* von oben, Kopf links */ const b = [[-6, -5, -9], [-1, -7, -11], [5, -7, -11], [11, -5, -9]]; b.forEach(([dx, k, e], i) => { for (const q of [-1, 1]){ const v = z.geht ? ((z.ph + i + (q > 0 ? 1 : 0)) % 2 ? 1 : -1) : 0, x = 3 + i, y = -11; z.w([[x, y], [x + (dx - 2) * .5, y + q * -k * .9], [2 + dx + v, y + q * -e]], "B"); z.p(x + (dx - 2) * .5, y + q * -k * .9, "O"); z.p(x + (dx - 2) * .5 + 1, y + q * -k * .9, "B"); } }); z.w([[1, -12], [-3, -14 + z.schlag]], "P"); z.w([[1, -10], [-3, -8 - z.schlag]], "P"); z.e(11, -11, 4, 3.4, "B"); for (const [a, c] of [[9, -13], [12, -13], [10, -10], [13, -11], [11, -9]]) z.p(a, c, "L"); z.e(4, -11, 3, 2.4, "P"); z.p(1, -12, "K"); z.p(1, -10, "K"); }
  });

  /* ================= Insekten und Schmetterlinge ================= */
  const sechs = (z, xs, c, h = 3) => xs.forEach((x, i) => { const v = z.geht && (z.ph + i) % 2 ? 1 : 0; z.w([[x, -h], [x - 1, -1], [x - 2 + v, 0]], c); });
  const FALTER = o => z => { /* von oben, Flügel schlagen */ const e = z.geht ? [0, 3, 5, 3][z.ph] : z.f ? 2 : 0, cx = 9; z.takt = 90; z.oy = z.geht ? [-3, -4, -5, -4][z.ph] : 0; for (let y = 0; y < o.oben.length; y++) [...o.oben[y]].forEach((ch, i) => { if (ch === ".") return; const n = o.oben[y].length, d = n - i, dd = Math.max(1, Math.round(d * (1 - e / 9))); for (const q of [-1, 1]) z.p(cx + q * dd, -o.oben.length + y, ch); }); z.r(cx, -o.oben.length + 2, 1, o.oben.length - 5, "B"); z.p(cx, -o.oben.length + 1, "K"); z.w([[cx - 1, -o.oben.length], [cx - 3, -o.oben.length - 3]], "K"); z.w([[cx + 1, -o.oben.length], [cx + 3, -o.oben.length - 3]], "K"); z.oy = 0; };
  const BIENE = o => z => { const s = z.schlag; z.w([[6, -9], [s ? 9 : 5, -13]], "#d8ecf8", 3); z.e(s ? 10 : 6, -12, 2.6, 2.2, "#e8f4fc"); z.e(s ? 13 : 9.6, s ? -10 : -12, 2, 1.8, "#c8e0f0"); sechs(z, [5, 9, 13], "K", 3); z.e(9, -6, o.rx, o.ry, "P"); for (let x = Math.round(9 - o.rx) + 3; x < 9 + o.rx; x += 3) for (let y = -12; y < 0; y++) if (z.g(x, y) === z.C.P) z.p(x, y, "K"), z.g(x + 1, y) === z.C.P && o.dick && z.p(x + 1, y, "K"); if (o.po) z.e(9 + o.rx - 1, -6, 1.2, 2, "W"); else z.p(9 + o.rx + 1, -6, "K"); z.e(4, -7, 2.4, 2.4, o.pelz); z.e(1, -6, 1.8, 1.8, "K"); z.p(0, -7, "W"); z.w([[0, -8], [-2, -10]], "K"); };
  const KAEFER = o => z => { sechs(z, [4, 8, 12], "K", 3); z.e(9, -4, 6, 3.4, "P"); z.e(9, -6, 4, .8, heller(z.C.P, .3)); z.w([[4, -3], [14, -4]], "D"); z.e(2, -4, 2.4, 2.4, "B"); z.e(-1, -3, 1.6, 1.4, "B"); z.p(-1, -4, "W"); o.horn(z); };
  setz({
    marienkaefer: z => { sechs(z, [4, 7, 10], "K", 2); z.e(7, -4, 5.4, 4, "P"); z.r(2, -1, 11, 1, "D"); z.e(6, -7, 2, .7, "#f08070"); for (const [x, y] of [[5, -5], [8, -7], [9, -3], [11, -5]]) z.r(x, y, 2, 2, "K"); z.e(1, -3, 2, 2.2, "K"); z.p(0, -4, "W"); z.p(2, -5, "W"); z.w([[0, -5], [-2, -7 + z.schlag]], "K"); },
    hirschkaefer: KAEFER({ horn: z => { const s = z.schlag; z.w([[-2, -4], [-5, -8], [-9, -8 + s]], "#a84a2a", 1); z.p(-6, -7, "#a84a2a"); z.w([[-2, -3], [-6, -3], [-9, -5 - s]], "#a84a2a", 1); } }),
    nashornkaefer: KAEFER({ horn: z => { z.w([[-1, -5], [-3, -8], [-1, -11]], "D", 2); z.w([[2, -7], [3, -8]], "D"); } }),
    ameise: z => { const s = z.schlag; sechs(z, [3, 7, 11], "D", 4); z.e(13.5, -6, 3.4, 2.8, "B"); z.r(12, -8, 3, 1, "L"); z.r(9, -5, 2, 1, "D"); z.e(6.5, -5, 2, 1.2, "B"); z.e(2, -5, 2.4, 2.2, "B"); z.p(1, -6, "K"); z.w([[1, -7], [-1, -9], [-3, -8]], "D"); z.p(-1, -4, "D"); z.p(-1, -3, "D"); z.e(-1, -12 + s, 4, 2.4, "#5aa83a"); z.w([[-4, -11 + s], [3, -13 + s]], "#8ad060"); z.l(0, -10, 0, -7, "D"); },
    honigbiene: BIENE({ rx: 4.4, ry: 2.6, pelz: "#a87830" }), hummel: BIENE({ rx: 5, ry: 3.8, pelz: "#f0c030", po: 1, dick: 1 }),
    heuschrecke: z => { const v = z.geht && z.dy < 0; z.oy = v ? -2 : 0; z.w([[2, -5], [14, -6]], "B", 3); z.w([[4, -6], [16, -7]], "P", 2); z.r(3, -4, 9, 1, "L"); z.w([[4, -3], [3, 0]], "D"); z.w([[6, -3], [6, 0]], "D"); if (v) z.w([[9, -4], [14, -3], [18, 1]], "D", 2); else { z.w([[9, -4], [13, -10], [15, -10]], "B", 2); z.w([[14, -9], [15, 0]], "D"); z.p(16, 0, "D"); } z.e(0, -6, 2.2, 2.6, "B"); z.p(-1, -7, "K"); z.w([[-1, -9], [2, -13], [8, -14 + z.schlag]], "D"); z.oy = 0; },
    gottesanbeterin: z => { const s = z.schlag; for (const [i, x] of [[0, 7], [1, 10]]) { const v = z.geht && (z.ph + i) % 2 ? 1 : 0; z.w([[x, -5], [x - 2, -3], [x - 2 - v, 0]], "D"); z.w([[x + 1, -5], [x + 3, -3], [x + 3 + v, 0]], "D"); } z.w([[5, -6], [16, -3]], "P", 3); z.w([[6, -7], [15, -4]], "L"); z.w([[5, -6], [2, -13]], "B", 2); z.r(-1, -16, 5, 2, "B"); z.r(0, -14, 3, 1, "B"); z.p(1, -13, "B"); z.r(-1, -16, 1, 1, "Y"); z.r(3, -16, 1, 1, "Y"); z.w([[0, -17], [-2, -20]], "D"); z.w([[2, -17], [4, -20]], "D"); z.w([[2, -11], [-3, -9 + s], [-2, -14 + s], [-4, -15 + s]], "D"); z.w([[3, -10], [-1, -7 + s], [-5, -11 + s]], "B"); },
    wandelndesblatt: z => { sechs(z, [3, 7, 11], "D", 3); z.r(1, -2, 2, 2, "P"); z.r(5, -2, 2, 1, "P"); z.r(9, -2, 2, 2, "P"); z.e(9, -5, 6.4, 3.2, "B"); z.w([[3, -5], [16, -5]], "D"); for (const x of [6, 9, 12]) z.w([[x, -5], [x + 2, -7]], "D"), z.w([[x, -5], [x + 2, -3]], "D"); z.p(15, -4, "#b8a050"); z.p(10, -8, null); z.p(4, -3, "#b8a050"); z.e(1, -5, 1.8, 1.4, "B"); z.p(0, -6, "K"); z.w([[0, -6], [-3, -8 + z.schlag]], "D"); },
    tagpfauenauge: FALTER({ oben: ["KPPPPP..", "KPYYKPP.", "PPY#PPPP".replace("#", "K"), ".PPPKPPP", "..KPPPPP", ".KKPPPP.", "KBBKPPP.", "KBYKPP..", ".KKPP..."] }),
    zitronenfalter: FALTER({ oben: ["PP......", "PPPPP...", ".PPPPPP.", ".PPPOPPP", "..PPPPPP", "..LLPPPP", ".LLOLPP.", "..LLLP..", "...LL..."] }),
    schwalbenschwanz: FALTER({ oben: ["PPP.....", "PKPPPP..", ".PPKPKPP", ".PPPPKPP", "..PPPPPP", ".PPPPKPP", ".PSSPPP.", ".KOKPP..", ".K......", ".K......"].map(q => q.replace(/S/g, "K")) }),
    monarchfalter: FALTER({ oben: ["KKKK....", "KWKPKK..", "KKPPKPK.", ".KKPPKPP", "..KKPPKP", ".KPPKPPP", "KWPPKPP.", ".KKPPK..", "..KKK..."] }),
    morphofalter: FALTER({ oben: ["KKKK....", "KKPPPP..", "KPPLPPP.", "KPPLLPPP", ".KPPPPPP", ".KPLPPPP", ".KPPLPP.", ".KKPPP..", "..KKK..."] })
  });

  /* ================= Kängurus und Elefant ================= */
  const KAENG = o => z => { /* hüpft: am Boden, abspringen, in der Luft, landen */
    const hoch = z.geht ? [0, -3, -5, -2][z.ph] : 0, s = z.f; z.takt = 150; z.oy = hoch; const luft = hoch < -1;
    z.w(luft ? [[8, -5], [13, -5], [17, -7]] : [[8, -4], [12, -1], [17, 0]], "T", 2); z.w([[8, -5], [11, -3]], "T", 3);
    z.e(6, -6, 4, 3.6, "B"); z.w([[5, -8], [2, -12]], "B", 4); z.e(3, -7, 1.8, 3, "L");
    if (luft){ z.w([[8, -4], [10, -1], [13, 1]], "D", 2); z.w([[7, -4], [9, -1]], "B", 3); } else { z.e(7.5, -4, 2.8, 2.6, "F"); z.e(7.5, -4.4, 2.2, 2, "B"); z.r(2, -1, 7, 2, "D"); z.r(1, 0, 3, 1, "D"); }
    z.w([[3, -10], [0, -9], [-1, -7 + s]], "D"); z.e(1, -15, 2.4, 1.9, "B"); z.r(-3, -15, 3, 2, "B"); z.r(-3, -13, 4, 1, "L"); z.p(-4, -15, "N"); z.p(-3, -15, "N"); z.p(0, -16, "K");
    if (o.ohr === 0){ z.r(2, -18, 2, 2, "B"); z.r(0, -18, 1, 1, "D"); } else { z.r(1, -20, 1, 4, "D"); z.r(3, -20, 2, 4, "B"); z.r(3, -19, 1, 2, "R"); } if (o.mal) o.mal(z); z.oy = 0; };
  setz({
    kaenguru: KAENG({ mal: z => { z.e(3, -7, 1.8, 1.4, "D"); z.e(3, -9, 1.4, 1.2, "B"); z.p(2, -9, "K"); z.r(3, -11, 1, 2, "B"); } }), wallaby: KAENG({ mal: z => { z.r(-2, -14, 3, 1, "L"); z.r(3, -11, 2, 1, "#a86a4a"); z.r(4, -10, 2, 1, "#a86a4a"); } }), baumkaenguru: KAENG({ ohr: 0, mal: z => { z.r(-3, -15, 2, 1, "L"); z.r(3, -8, 1, 3, "Y"); } }),
    elefant: z => { const y = z.dy, s = z.schlag; tier(z, { l: 19, d: 11, b: 6, w: 3, k: ["nager", 0, -16], n: 0, t: "quaste", form: "rund", huf: "L" }); z.e(-1, -14 + y, 4.4, 4.6, "B"); z.e(-1, -18 + y, 2.6, .8, "G"); z.w([[-5, -13 + y], [-6, -7 + y], [-7 - s, -3 + y], [-9 - s, -2 + y]], "B", 3); for (const q of [-11, -9, -7, -5]) z.r(-5 - (q > -8 ? 1 : 0), q + y, 2, 1, "D"); z.w([[-2, -10 + y], [-5, -8 + y], [-8, -9 + y]], "W", 1); z.w([[-2, -9 + y], [-5, -7 + y]], "W", 1); z.p(-3, -15 + y, "K"); z.e(4, -13 + y, 3.4 - s * .5, 4.4, "D"); z.e(4, -13 + y, 2.6 - s * .5, 3.6, "L"); }
  });

  /* ---------- Grösse im Dorf (Pipo 22.12. «mache die Tiere grösser und kleiner») ----------
     Faktor zur gezeichneten Grösse, dem echten Grössenunterschied nachempfunden: Elefant gross, Maus klein. Nicht genannt = 1. */
  const GROESSE = {};
  for (const id of "nilpferd mantarochen mondfisch".split(" ")) GROESSE[id] = 1.25;
  for (const id of "elefant nashorn walross seekuh moschusochse".split(" ")) GROESSE[id] = 1.2;
  for (const id of "giraffe eisbaer pferd gaur wisent elch trampeltier dromedar walhai hai hammerhai krokodil thunfisch bueffel".split(" ")) GROESSE[id] = 1.15;
  for (const id of "takin braunbaer gorilla okapi zebra schabrackentapir tapir wasserbueffel hochlandrind schwertfisch beluga strauss".split(" ")) GROESSE[id] = 1.1;
  for (const id of "wolf leopard jaguar panther gepard schneeleopard hyaene streifenhyaene wildschwein wollschwein luchs reh gaemse ziege angoraziege schneeziege muntjak hund schimpanse orang bonobo mandrill seeloewe robbe emu kasuar kaiserpinguin kragenbaer sonnenbaer lippenbaer wels stoer riesenschildkroete antilope wallaby schwein kaenguru alpaka".split(" ")) GROESSE[id] = .9;
  for (const id of "nebelparder dingo wildhund karakal serval warzenschwein pony zwergesel capybara gibbon baumkaenguru wombat storch kranich graureiher purpurreiher loeffler schuhschnabel pelikan flamingo hoeckerschwan pfau waran shetlandpony stachelschwein erdferkel dachs biber kaiman barrakuda faultier otter panda".split(" ")) GROESSE[id] = .8;
  for (const id of "zwergziege minischwein truthahn gans fuchs polarfuchs waschbaer rotpanda nasenbaer binturong fischkatze japanmakak stumpfnasenaffe katta vari rotvari kronensifaka kapuziner koala adler bartgeier fischadler beutelteufel pinguin hecht lachs meeresschildkroete schuppentier leguan muraene krake quokka guerteltier rochen".split(" ")) GROESSE[id] = .75;
  for (const id of "katze bengalkatze sandkatze fennek hase schneehase huhn hahn ente laufente auerhahn fasan goldfasan uhu schneeeule murmeltier marder nerz nutria totenkopfaeffchen kantschil kaninchen gleitbeutler rohrdommel haubentaucher perlhuhn seidenhuhn zwerghuhn mandarinente schnabeltier ameisenigel kiwi rennkuckuck ara kakadu nashornvogel kookaburra landschildkroete sumpfschildkroete schnappschildkroete wuestenschildkroete schildkroete aal python anakonda koi forelle papageitaucher rabe lannerfalke tukan rosakakadu papagei borstenhoernchen hummer anglerfisch feuerqualle".split(" ")) GROESSE[id] = .7;
  for (const id of "hermelin frettchen eichhorn siebenschlaefer zwergkaninchen chinchilla degu schneehuhn erdmann plumplori koboldmaki mausmaki bisamratte alpendohle specht fledermaus ringelnatter kornnatter wuerfelnatter klapperschlange hornviper bartagame kragenechse blauzungenskink chamaeleon dornteufel dornschwanzagame krustenechse ochsenfrosch flussbarsch goldfisch clownfisch doktorfisch kofferfisch kugelfisch kaiserfisch papageifisch feuerfisch seepferd tintenfisch axolotl axolotl_gold axolotl_wild axolotl_weiss taschenkrebs flusskrebs einsiedlerkrebs ohrenqualle vogelspinne skorpion".split(" ")) GROESSE[id] = .6;
  for (const id of "marienkaefer hirschkaefer nashornkaefer ameise honigbiene hummel gottesanbeterin stabschrecke wandelndesblatt heuschrecke tagpfauenauge zitronenfalter schwalbenschwanz monarchfalter morphofalter".split(" ")) GROESSE[id] = .65;
  for (const id of "rennmaus farbmaus springmaus wasserspitzmaus wellensittich kolibri eisvogel wasseramsel kanarienvogel zebrafink gecko feuersalamander kammmolch laubfrosch pfeilgiftfrosch rotbauchunke".split(" ")) GROESSE[id] = .55;
  for (const id of "igel wuestenigel hamster meerschwein pika wachtel".split(" ")) GROESSE[id] = .8; /* schon klein gezeichnet, sonst fehlt das Gesicht */
  HofTierbilder.groesse = id => GROESSE[id] || 1;
})();
