/* Klassenhof Sonnenbühl (Pipo 17.12.2026): gemeinsames Klassen-Bauernhofspiel im Schülerbereich.
   - «Gemeinsam statt gegeneinander»: EIN Hof für die ganze Klasse, alle sehen denselben Spielstand und arbeiten daran.
   - Jede Arbeit (giessen, ernten, Holz hacken, Steine klopfen, bauen, putzen) = eine Lernaufgabe (Mathe oder Deutsch).
   - Sehr viele Levels (60) und sehr viel zum Bauen (30 Gebäude mit je 10 Stufen, 30 Deko-Sachen, 6 Landstücke).
   - Das Dorf verstaubt, wenn niemand hilft (Glanz sinkt mit der Zeit). Rangliste: wer am meisten am Dorf gebaut hat.
   - Pixelart, Figuren und Tiere bewegen sich (Pipo: «nicht Fineliner, sondern Pixelart»).
   ENTWURF: Der Spielstand liegt noch auf dem Gerät (localStorage schueler.hof.vorschau), die anderen Kinder sind gespielt.
   Später: Firestore klassenhof/{Klasse}. Nichts hier ist von einem bestehenden Spiel übernommen: eigene Welt, eigene Figuren.
   window.KlassenHof = { open, close, offen, bild } */
"use strict";
(function(){
  const D = () => window.HofDaten;
  const T = 16, MW = 32, MH = 22, WW = MW * T, WH = MH * T;
  const KEY = "schueler.hof.vorschau";
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ================= Farben ================= */
  const K = "#2b1d14";   /* Umriss */
  const FARBE = {
    rot: ["#8a2a1e", "#b8402e", "#d85a3c"], holz: ["#6a4228", "#8a5a32", "#b07a44"], weiss: ["#b8a888", "#e0d4b8", "#f8f0dc"],
    creme: ["#b8946a", "#e0c08a", "#f4dcaa"], gelb: ["#b88a20", "#e0b030", "#f4d060"], rosa: ["#c07888", "#e8a0b0", "#f8c8d4"],
    lila: ["#5a3a7a", "#8060a8", "#a888cc"], stein: ["#5a5a64", "#7e7e88", "#a4a4ae"], dunkel: ["#3a2a22", "#5a4232", "#7a5a44"],
    braun: ["#3e2618", "#5e3a22", "#80522e"], blau: ["#22345a", "#34507e", "#5070a4"], gruen: ["#24482a", "#386838", "#50884a"],
    grau: ["#44444c", "#62626c", "#84848e"]
  };
  const GRAS = ["#4e9a3a", "#5aa843", "#68b84c", "#3f8530"];

  /* ================= Pixel-Werkzeuge ================= */
  function leinwand(w, h){ const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; }
  const R = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function kreis(g, cx, cy, r, f){ g.fillStyle = f; for (let y = -r; y <= r; y++){ const w = Math.round(Math.sqrt(r * r - y * y + r * .6)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function oval(g, cx, cy, rx, ry, f){ g.fillStyle = f; for (let y = -ry; y <= ry; y++){ const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + .5)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function linie(g, x0, y0, x1, y1, f){ x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = f;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;){ g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy){ e += dy; x0 += sx; } if (e2 <= dx){ e += dx; y0 += sy; } } }
  /* 1 Pixel dunkler Umriss rund um alles Sichtbare (wie bei Pixel-Spielen üblich) */
  function umriss(c){
    const [o, g] = leinwand(c.width + 2, c.height + 2), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    g.fillStyle = K;
    const a = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 40;
    for (let y = -1; y <= c.height; y++) for (let x = -1; x <= c.width; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1);
    g.drawImage(c, 1, 1); return o;
  }
  /* Sprite aus Textzeilen: jedes Zeichen = eine Farbe (Palette p), "." = durchsichtig */
  function spr(zeilen, p, mitUmriss = true, spiegel = false){
    const w = Math.max(...zeilen.map(z => z.length)), [c, g] = leinwand(w, zeilen.length);
    zeilen.forEach((z, y) => [...z].forEach((ch, x) => { if (ch !== "." && p[ch]) R(g, spiegel ? w - 1 - x : x, y, 1, 1, p[ch]); }));
    return mitUmriss ? umriss(c) : c;
  }
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cache = new Map(); const einmal = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

  /* ================= Figuren ================= */
  const KIND = [
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kbk.", ".kkk..kkk."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", "..kppppk..", "..kpkkpk..", "..kbkkbk..", "..kkkkkk.."]
  ];
  const KIND_HINTEN = [
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kbk.", ".kkk..kkk."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", "..kppppk..", "..kpkkpk..", "..kbkkbk..", "..kkkkkk.."]
  ];
  function kind(f, aus, hinten, zopf){
    return einmal(`kind${f}${hinten}${aus.h}${aus.t}${aus.p}${aus.s}${zopf}`, () => {
      const [c, g] = leinwand(12, 15);
      g.drawImage(spr((hinten ? KIND_HINTEN : KIND)[f], { k: K, h: aus.h, s: aus.s, t: aus.t, p: aus.p, b: "#3a2a22" }, false), 1, 0);
      if (zopf){ R(g, 10, 3, 1, 4, K); R(g, 11, 4, 1, 3, K); R(g, 10, 4, 1, 2, aus.h); }
      return c;
    });
  }
  const TIERE = {
    huhn: [[".r.....", ".ww....", "wkwy...", ".wwwww.", ".wwwwww", "..wwww.", "..y.y.."], [".......", ".r.....", ".ww....", "wkwwww.", ".wwwwww", "..wwww.", "...yy.."], { r: "#d83a2e", w: "#f8f4ec", k: K, y: "#f0a820" }],
    kuh: [[".h..h..........", ".wwww..........", "wkwwwbwwwwwbbww", "ppwwwwwwbbwwwww", "ppwwwwwwbbwwwwt", "..wwwwwwwwwwwwt", "..wwbbwwwwwwww.", "..ww.ww...ww.ww", "..dd.dd...dd.dd"],
          [".h..h..........", ".wwww..........", "wkwwwbwwwwwbbww", "ppwwwwwwbbwwwww", "ppwwwwwwbbwwwwt", "..wwwwwwwwwwwww", "..wwbbwwwwwwwwt", "...ww.ww.ww.ww.", "...dd.dd.dd.dd."], { h: "#e8dcc0", w: "#f8f4ec", k: K, b: "#3a2a22", p: "#f0a8a0", d: "#5a4232", t: "#3a2a22" }],
    schaf: [["...wwwwwww..", "..wwwwwwwwww", "ddwwwwwwwwww", "dkdwwwwwwwww", "dddwwwwwwwww", "..wwwwwwwww.", "...d.d..d.d.", "...d.d..d.d."], ["...wwwwwww..", "..wwwwwwwwww", "ddwwwwwwwwww", "dkdwwwwwwwww", "dddwwwwwwwww", "..wwwwwwwww.", "....d.dd.d..", "....d.dd.d.."], { w: "#f4f0e6", d: "#4a3a32", k: "#f4f0e6" }],
    schwein: [["..p.........", ".pppppppppp.", "pkpppppppppp", "nnpppppppppq", "nnppppppppp.", "..pp.pp.pp.p", "..dd.dd.dd.d"], ["..p.........", ".pppppppppp.", "pkpppppppppp", "nnpppppppppq", "nnppppppppp.", "...pp.pppp..", "...dd.dddd.."], { p: "#f4b0a8", n: "#e08880", k: K, q: "#e08880", d: "#c07070" }],
    ente: [["..ww....", "yykw....", "..wwwww.", ".wwwwwww", "..wwwww."], ["..ww....", "yykw....", "..wwwww.", ".wwwwwww", "...wwww."], { w: "#f8f4ec", y: "#f0a820", k: K }],
    katze: [["o...o.....", "oo.oo.....", "ooooo.....", "okook....o", "ooooooooo.", ".oooooooo.", ".o.o..o.o."], ["o...o.....", "oo.oo.....", "ooooo....o", "okook...o.", "ooooooooo.", ".oooooooo.", "..o.oo.o.."], { o: "#e8882e", k: K }]
  };
  const tierBild = (id, f, sp) => einmal(`t${id}${f}${sp}`, () => { const t = TIERE[id]; return spr(t[f], t[2], true, sp); });
  /* ---------- 100 Tiere aus Vorlagen (Pipo 17.12.: Zoo-Richtung) ----------
     Buchstaben: B Körper, L hell, D dunkel/Beine, E Auge, N Nase/Schnabel, H Hörner, T Schwanz, P Muster */
  const VORLAGE = {
    klein: [["..B.B.......", ".BBBBB......", "BEBBBB.....T", "NLBBBBBBBBTT", ".LLBBBBBBBT.", "...BBBBBBBB.", "...LLLLLLLB.", "...B.B..B.B.", "...D.D..D.D."], ["..B.B.......", ".BBBBB......", "BEBBBB......", "NLBBBBBBBBTT", ".LLBBBBBBBTT", "...BBBBBBBB.", "...LLLLLLLB.", "....BB..BB..", "....DD..DD.."]],
    gross: [[".H..H...........", ".BBBB...........", "BEBBB...........", "BBBBBBBBBBBBBBB.", "NLBBBBBBBBBBBBBT", ".LBBBBBBBBBBBBBT", "...BBBBBBBBBBBB.", "...LLLLLLLLLLLB.", "...BB.BB...BB.BB", "...BB.BB...BB.BB", "...DD.DD...DD.DD"], [".H..H...........", ".BBBB...........", "BEBBB...........", "BBBBBBBBBBBBBBB.", "NLBBBBBBBBBBBBBT", ".LBBBBBBBBBBBBB.", "...BBBBBBBBBBBBT", "...LLLLLLLLLLLB.", "....BB.BB.BB.BB.", "....BB.BB.BB.BB.", "....DD.DD.DD.DD."]],
    raubkatze: [["..B.B...........", ".BBBBB..........", "BEBBBB..........", "NLBBBBBBBBBBB...", ".LBBBBBBBBBBBBT.", "..LBBBBBBBBBB.TT", "...LLLLLLLLLB..T", "...B.B....B.B..T", "...D.D....D.D.TT"], ["..B.B...........", ".BBBBB..........", "BEBBBB..........", "NLBBBBBBBBBBB...", ".LBBBBBBBBBBBBT.", "..LBBBBBBBBBB..T", "...LLLLLLLLLB..T", "....BB....BB..TT", "....DD....DD.TT."]],
    baer: [["..B..B........", ".BBBBBB.......", "BBEBBBBBBBBB..", "NLBBBBBBBBBBB.", "LLBBBBBBBBBBBB", ".BBBBBBBBBBBBB", "..LLLLLLLLLLB.", "..BB.BB.BB.BB.", "..DD.DD.DD.DD."], ["..B..B........", ".BBBBBB.......", "BBEBBBBBBBBB..", "NLBBBBBBBBBBB.", "LLBBBBBBBBBBBB", ".BBBBBBBBBBBBB", "..LLLLLLLLLLB.", "...BBBB..BBBB.", "...DDDD..DDDD."]],
    affe: [["..BBBBB..T.", ".BBLLLBB.T.", ".BLELELB..T", ".BLLNLLB..T", "..BLLLB...T", ".BBBBBBB..T", "BBBLLLBBB.T", "B.BLLLB.BT.", "..BBBBB.T..", "..BB.BBT...", ".DD..DD...."], ["..BBBBB.T..", ".BBLLLBBT..", ".BLELELB.T.", ".BLLNLLB..T", "..BLLLB...T", ".BBBBBBB..T", "BBBLLLBBB.T", "B.BLLLB.BT.", "..BBBBB.T..", "..BB.BBT...", ".DD..DD...."]],
    vogel: [["..BB....", ".BEBB...", "NBBBBBB.", "..BBBBBT", "..LLLBBT", "...LLB..", "...D.D.."], ["..BB....", ".BEBB...", "NBBBBBB.", "..BBBBBT", "..LLLBBT", "...LLB..", "....DD.."]],
    stelz: [[".BB.......", "NEB.......", ".BB.......", ".B........", ".B........", ".BB.......", "..BBBBBB..", "..BBBBBBBT", "...LLBBBT.", ".....D....", ".....D....", ".....D....", ".....D....", "....DD...."], [".BB.......", "NEB.......", ".BB.......", ".B........", ".B........", ".BB.......", "..BBBBBB..", "..BBBBBBBT", "...LLBBBT.", ".....D....", ".....DD...", ".....D.D..", ".....D....", "....DD...."]],
    pinguin: [["..BBB..", ".BBEBB.", ".BLLLBN", "BBLLLBB", "BBLLLBB", ".BLLLB.", ".BLLLB.", "..LLL..", ".NN.NN."], ["..BBB..", ".BBEBB.", ".BLLLBN", ".BLLLBB", "BBLLLBB", ".BLLLB.", ".BLLLB.", "..LLL..", "..NNNN."]],
    nager: [[".BB.B....", "BEBBBBB..", "NBBBBBBB.", ".LBBBBBBT", "..LLLLB.T", "..D..D..."], [".BB.B....", "BEBBBBB..", "NBBBBBBBT", ".LBBBBBBT", "..LLLLB..", "...DD...."]],
    reptil: [["..BBB.........", "BEBBBBBBBBB...", "NBBBBBBBBBBBBT", ".LLLLLLLLLLTT.", "..D.D...D.D..."], ["..BBB.........", "BEBBBBBBBBB...", "NBBBBBBBBBBBT.", ".LLLLLLLLLLTTT", "...D.D...D.D.."]],
    schild: [["...PPPP...", "..PBPPBP..", ".PPPPPPPP.", "BEPPPPPPPT", "NB.D...D.."], ["...PPPP...", "..PBPPBP..", ".PPPPPPPP.", "BEPPPPPPP.", "NB..D...D."]],
    fisch: [["..BBB....", ".BBBBB.T.", "BEBBBBBTT", ".LLLLB.T.", "..LL....."], ["..BBB....", ".BBBBBT..", "BEBBBBBTT", ".LLLLBT..", "..LL....."]],
    flosse: [[".......B......", "...BBBBBBB....", ".BBEBBBBBBBB.T", "NBBBBBBBBBBBTT", ".LLLLLLLLLB..T"], [".......B......", "...BBBBBBB....", ".BBEBBBBBBBBT.", "NBBBBBBBBBBBTT", ".LLLLLLLLLB.T."]],
    elefant: [["..BBBB..........", ".BBBBBBBBBBBBB..", "BBEBBBBBBBBBBBB.", "BBBBBBBBBBBBBBBT", "BLBBBBBBBBBBBBBT", "BB.BBBBBBBBBBBB.", "B..BBBBBBBBBBBB.", "B..BBB..BBB.BBB.", "N..BBB..BBB.BBB.", "...DDD..DDD.DDD."], ["..BBBB..........", ".BBBBBBBBBBBBB..", "BBEBBBBBBBBBBBB.", "BBBBBBBBBBBBBBBT", "BLBBBBBBBBBBBBB.", ".B.BBBBBBBBBBBBT", ".B.BBBBBBBBBBBB.", ".B.BBB..BBB.BBB.", ".N.BBB..BBB.BBB.", "...DDD..DDD.DDD."]],
    giraffe: [[".H.H........", ".BBB........", "BEBBB.......", "NBBB........", "..BB........", "..BB........", "..BB........", "..BBB.......", "..BBBBBBBB..", "..BBBBBBBBBT", "..BBBBBBBBB.", "..LLLLLLLLB.", "..B.B...B.B.", "..B.B...B.B.", "..B.B...B.B.", "..D.D...D.D."], [".H.H........", ".BBB........", "BEBBB.......", "NBBB........", "..BB........", "..BB........", "..BB........", "..BBB.......", "..BBBBBBBB..", "..BBBBBBBBB.", "..BBBBBBBBBT", "..LLLLLLLLB.", "...B.B.B.B..", "...B.B.B.B..", "...B.B.B.B..", "...D.D.D.D.."]],
    hals: [[".B.B.....", ".BBB.....", "BEBB.....", "NBBB.....", ".BBB.....", ".BBB.....", ".BBBBBBB.", ".BBBBBBBT", ".BBBBBBB.", ".LLLLLLB.", ".B.B.B.B.", ".D.D.D.D."], [".B.B.....", ".BBB.....", "BEBB.....", "NBBB.....", ".BBB.....", ".BBB.....", ".BBBBBBB.", ".BBBBBBBT", ".BBBBBBB.", ".LLLLLLB.", "..BB.BB..", "..DD.DD.."]],
    schlange: [["..........BB", ".BBB.....BEB", "BBLBB...BBN.", "B...BB.BB...", "TB...BBB....", ".T..........",], ["...........B", "..BBB....BBE", ".BBLBB..BBN.", "BB...BBBB...", "T...........", "............"]]
  };
  function tierArt(id){ return (D().TIERARTEN || []).find(a => a.id === id); }
  function tierSprite(id, f, sp){
    return einmal(`ta${id}${f}${sp}`, () => {
      const a = tierArt(id); if (!a) return tierBild("huhn", f, sp);
      if (!a.f && TIERE[a.v]) return tierBild(a.v, f, sp);
      const v = a.v === "katze" ? "raubkatze" : a.v, rows = (VORLAGE[v] || VORLAGE.klein)[f % 2];
      const c = a.f, w = Math.max(...rows.map(r => r.length)), [cv, gg] = leinwand(w, rows.length);
      rows.forEach((z, y) => [...z].forEach((ch, x) => {
        if (ch === ".") return;
        let col = ch === "E" ? "#1a1010" : ch === "T" ? (c.T === "" ? null : c.T || c.B) : ch === "H" ? (a.h ? c.H || "#e8dcc8" : null) : c[ch] || c.B;
        if (!col) return;
        if ((ch === "B" || (ch === "T" && a.m === "flecken")) && c.P){
          if (a.m === "flecken" && (x * 7 + y * 5) % 6 === 0) col = c.P;
          if (a.m === "streifen" && x % 3 === 1 && y > 1) col = c.P;
        }
        if (ch === "T" && a.m === "ring" && y % 2 === 0) col = c.P || c.D;
        if (ch === "P") col = (x + y) % 3 === 0 ? c.D : c.P || c.B;
        R(gg, sp ? w - 1 - x : x, y, 1, 1, col);
      }));
      if (a.h === 2){ /* Geweih */ const hx = sp ? w - 3 : 1; R(gg, hx, 0, 1, 1, c.H); }
      if (a.h === 3){ /* Mähne */ for (let y = 0; y < 5; y++) R(gg, sp ? w - 6 : 4, y + 1, 2, 1, c.H); }
      return umriss(cv);
    });
  }
  const ESEL = ["..gg.gg...........", "..gg.gg...........", "..ggggg...........", ".gkgggg...........", "lllggggrrr........", "lllgggggggggggg...", "lllggggggggggggg..", "...gggggggggggggt.", "...gggggggggggggg.t", "...gg.gg....gg.gg.", "...gg.gg....gg.gg.", "...dd.dd....dd.dd."];
  const eselBild = () => einmal("esel", () => spr(ESEL, { g: "#9a948e", k: K, l: "#d8d0c4", r: "#d83a2e", t: "#5a4a42", d: "#4a3a32" }));

  /* ================= Pflanzen auf dem Feld ================= */
  function pflanze(g, id, s, x, y, wind){
    const w = wind ? 1 : 0, gr = "#4a9a34", gr2 = "#2e6a24";
    if (s === 0){ R(g, x, y + 1, 1, 1, "#3a2414"); R(g, x + 2, y, 1, 1, "#3a2414"); return; }
    if (s === 1){ R(g, x + 1, y - 1, 1, 2, gr); R(g, x, y - 1, 1, 1, gr); R(g, x + 2 + w, y - 2, 1, 1, gr); return; }
    const reif = s >= 3, hoch = s === 2 ? 4 : 6;
    switch (id){
      case "weizen": case "raps": case "lavendel": {
        const f = id === "weizen" ? ["#d8a020", "#f0c840"] : id === "raps" ? ["#d8c020", "#f8e848"] : ["#7850a8", "#a07ad0"];
        R(g, x + 1, y - hoch + 2, 1, hoch, reif ? "#a88a30" : gr); R(g, x + 3, y - hoch + 3, 1, hoch - 1, reif ? "#a88a30" : gr);
        if (reif){ R(g, x + w, y - hoch - 1, 2, 3, f[0]); R(g, x + w + 1, y - hoch - 1, 1, 2, f[1]); R(g, x + 2 + w, y - hoch, 2, 3, f[0]); R(g, x + 3 + w, y - hoch, 1, 1, f[1]); }
        break; }
      case "mais": case "sonnenblume": case "tomate": {
        R(g, x + 1, y - hoch - 2, 1, hoch + 3, gr); R(g, x + 2, y - 3, 2, 1, gr); R(g, x - 1, y - 4, 2, 1, gr);
        if (reif && id === "mais"){ R(g, x + 2 + w, y - 6, 2, 3, "#f0d040"); R(g, x + 2 + w, y - 6, 1, 1, "#f8e888"); }
        if (reif && id === "sonnenblume"){ R(g, x - 1 + w, y - 11, 5, 4, "#f0b820"); R(g, x + w, y - 10, 3, 2, "#6a3a1a"); }
        if (reif && id === "tomate"){ R(g, x + 2, y - 5, 2, 2, "#d83a2e"); R(g, x - 1, y - 7, 2, 2, "#d83a2e"); R(g, x + 2, y - 5, 1, 1, "#f07060"); }
        break; }
      case "kuerbis": case "melone": case "kohl": case "salat": {
        R(g, x - 1, y - 1, 5, 2, gr2); R(g, x, y - 2, 3, 1, gr);
        if (reif){ const f = { kuerbis: ["#d86a18", "#f08a30"], melone: ["#2e7a2e", "#5aa84a"], kohl: ["#6aa890", "#9ad0b8"], salat: ["#6ab84a", "#a0e070"] }[id];
          R(g, x - 1, y - 3, 5, 4, f[0]); R(g, x, y - 3, 2, 1, f[1]); if (id === "melone") R(g, x + 1, y - 3, 1, 4, "#a8d880"); }
        break; }
      default: { /* ruebli, kartoffel, erdbeere, heidelbeere, kraeuter */
        R(g, x, y - 3, 1, 3, gr); R(g, x + 2, y - 4 - w, 1, 4 + w, gr); R(g, x + 1, y - 2, 1, 2, gr2);
        if (reif){ const f = { ruebli: "#e8802a", kartoffel: "#c8955a", erdbeere: "#e0403a", heidelbeere: "#4050b0", kraeuter: "#2e8a3a" }[id] || "#e0403a";
          if (id === "ruebli"){ R(g, x, y, 3, 2, f); R(g, x + 1, y + 2, 1, 1, f); } else { R(g, x - 1, y - 1, 2, 2, f); R(g, x + 3, y - 2, 2, 2, f); } }
      }
    }
  }
  function feldBild(c, s, nass, unkraut, wind){
    const [cv, g] = leinwand(T, T + 10);
    const o = 10;
    R(g, 0, o, T, T, nass ? "#4a2c1a" : "#7a4e2e");
    for (let r = 0; r < 4; r++){ R(g, 1, o + 2 + r * 4, T - 2, 1, nass ? "#3a2012" : "#62391f"); R(g, 1, o + 3 + r * 4, T - 2, 1, nass ? "#5a3622" : "#8e5e38"); }
    R(g, 0, o, T, 1, "#9a6a40"); R(g, 0, o + T - 1, T, 1, "#4a2c1a");
    if (c) for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) pflanze(g, c, s, 2 + b * 5, o + 4 + a * 7, wind && (a + b) % 2 === 0);
    if (unkraut){ seed = 9; for (let k = 0; k < 5; k++){ const x = 1 + Math.floor(rnd() * 13), y = o + 2 + Math.floor(rnd() * 12); R(g, x, y, 1, 2, "#6a8a2a"); R(g, x + 1, y - 1, 1, 2, "#8aaa3a"); } }
    return cv;
  }

  /* ================= Bäume, Büsche, Steine ================= */
  function baumBild(art, v){
    return einmal(`baum${art}${v}`, () => {
      const [c, g] = leinwand(24, 30);
      if (art === "tanne"){
        R(g, 11, 24, 3, 5, "#5e3a22");
        for (let k = 0; k < 4; k++){ const w = 4 + k * 2.5, y = 2 + k * 5; for (let r = 0; r < 7; r++) R(g, 12 - (w * r / 7), y + r, (w * r / 7) * 2 + 1, 1, r < 2 ? "#4a8a40" : r < 5 ? "#2e6a30" : "#245a28"); }
        R(g, 11, 4, 1, 3, "#6aaa50");
      } else {
        R(g, 10, 20, 4, 9, "#5e3a22"); R(g, 10, 20, 1, 9, "#80522e");
        kreis(g, 12, 12, 10, "#2e6a2a"); kreis(g, 11, 11, 9, "#3f8a34"); kreis(g, 9, 9, 6, "#56a843"); kreis(g, 8, 7, 3, "#78c45a");
        seed = 3 + v; for (let k = 0; k < 6; k++) R(g, 4 + Math.floor(rnd() * 16), 4 + Math.floor(rnd() * 15), 2, 1, "#2e6a2a");
        if (art === "apfel" || art === "kirsche"){ const f = art === "apfel" ? "#d83a2e" : "#a01e40"; for (const [x, y] of [[6, 12], [14, 7], [16, 15], [10, 17], [12, 11]]){ R(g, x, y, 2, 2, f); R(g, x, y, 1, 1, "#f08070"); } }
      }
      return umriss(c);
    });
  }
  const buschBild = v => einmal("busch" + v, () => { const [c, g] = leinwand(16, 12); oval(g, 8, 7, 7, 4, "#2e6a2a"); oval(g, 7, 6, 6, 4, "#3f8a34"); oval(g, 6, 5, 3, 2, "#62b04a"); if (v) { R(g, 4, 6, 1, 1, "#f0e0f0"); R(g, 10, 4, 1, 1, "#f8d860"); } return umriss(c); });
  const steinBild = v => einmal("stein" + v, () => { const [c, g] = leinwand(14, 10); oval(g, 7, 5, 6, 4, "#62626c"); oval(g, 6, 4, 5, 3, "#84848e"); oval(g, 5, 3, 2, 1, "#a8a8b2"); if (v) R(g, 8, 6, 3, 1, "#4a4a54"); return umriss(c); });

  /* ================= Gebäude (aus Bausteinen, je 3 Stufen, verstaubt) ================= */
  function dach(g, x, y, w, h, f, form){
    for (let r = 0; r < h; r++){
      const ein = form === "spitz" ? Math.round((h - r) * w / (2 * h)) - 1 : 0;
      const col = r < 2 ? f[2] : r % 3 === 0 ? f[0] : f[1];
      R(g, x + ein, y + r, w - ein * 2, 1, col);
      if (r % 3 === 1) for (let k = (r % 6 === 1 ? 2 : 5) + ein; k < w - ein; k += 6) R(g, x + k, y + r, 1, 2, f[0]);
    }
    R(g, x - 1, y + h, w + 2, 1, f[0]); R(g, x, y + h + 1, w, 1, "rgba(0,0,0,.35)");
  }
  function wand(g, x, y, w, h, f, art){
    R(g, x, y, w, h, f[1]); R(g, x, y, 1, h, f[2]); R(g, x + w - 1, y, 1, h, f[0]);
    if (art === "holz" || art === "rot" || art === "dunkel") for (let r = 2; r < h; r += 3) R(g, x + 1, y + r, w - 2, 1, f[0]);
    else if (art === "stein") for (let r = 1; r < h; r += 3) for (let k = (r % 6 === 1 ? 1 : 4); k < w - 1; k += 6) R(g, x + k, y + r, 4, 1, f[0]);
    else { R(g, x, y + h - 2, w, 2, f[0]); }
  }
  function fenster(g, x, y, s3){ R(g, x - 1, y - 1, 7, 7, "#4a3020"); R(g, x, y, 5, 5, "#8ac8e8"); R(g, x, y, 2, 2, "#d0f0ff"); R(g, x + 2, y, 1, 5, "#4a3020"); R(g, x, y + 2, 5, 1, "#4a3020"); if (s3) R(g, x - 1, y - 1, 7, 1, "#f0c040"); }
  function blumenkasten(g, x, y){ R(g, x - 1, y, 7, 2, "#8a5a32"); for (let k = 0; k < 3; k++) R(g, x + k * 2, y - 1, 1, 1, ["#e04a3a", "#f8d040", "#e890b0"][k]); }
  function tuer(g, x, y, w, h, gross){
    R(g, x, y, w, h, "#4a2c18"); R(g, x + 1, y + 1, w - 2, h - 1, "#7a4a26");
    if (gross){ linie(g, x + 1, y + 1, x + w - 2, y + h - 1, "#4a2c18"); linie(g, x + w - 2, y + 1, x + 1, y + h - 1, "#4a2c18"); R(g, x + Math.floor(w / 2), y, 1, h, "#4a2c18"); }
    else { R(g, x + w - 3, y + Math.floor(h / 2), 1, 1, "#f0c040"); R(g, x + 1, y + 1, 1, h - 1, "#9a6a3a"); }
  }
  function symbol(g, art, x, y){
    R(g, x, y, 10, 7, "#e8d4a8"); R(g, x, y + 6, 10, 1, "#8a5a32"); R(g, x, y, 10, 1, "#8a5a32");
    if (art === "brot"){ R(g, x + 2, y + 2, 6, 3, "#c8853a"); R(g, x + 3, y + 2, 4, 1, "#e8a858"); }
    if (art === "kaese"){ R(g, x + 2, y + 2, 6, 3, "#f0c840"); R(g, x + 4, y + 3, 1, 1, "#c89820"); }
    if (art === "holz"){ R(g, x + 2, y + 3, 6, 2, "#a8743f"); R(g, x + 2, y + 3, 1, 2, "#e0c08a"); }
    if (art === "krug"){ R(g, x + 3, y + 2, 4, 4, "#f4dcaa"); R(g, x + 7, y + 3, 1, 2, "#f4dcaa"); R(g, x + 3, y + 2, 4, 1, "#fff"); }
  }
  /* Gibt { c: Canvas, ox, oy, rauch: [[x,y]], fluegel:[x,y], rad, wasser, bienen, fahne } – c.height kann über das Grundstück hinausragen */
  function gebaeudeBild(def, stufe, schmutz){
    return einmal(`g${def.id}${stufe}${schmutz}`, () => {
      const a = def.aussehen, W = def.w * T, H = def.h * T, UEB = 14;
      const [c, g] = leinwand(W, H + UEB);
      const info = { rauch: [], ox: 0, oy: -UEB };
      const y0 = UEB, wf = FARBE[a.wand] || FARBE.weiss, df = FARBE[a.dach] || FARBE.braun;
      /* Schatten */
      R(g, 2, y0 + H - 4, W - 2, 4, "rgba(0,0,0,.18)");
      const form = a.form;
      if (form === "gehege"){
        const geh = a.geh, boden = { wald: ["#4a9a3a", "#3f8530"], berg: ["#a8a49c", "#8a867e"], dschungel: ["#2e7a34", "#245a28"], savanne: ["#d8b860", "#c8a048"], polar: ["#e8f0f4", "#c8d8e4"], aquarium: ["#3f8fd0", "#2e6ab0"], terrarium: ["#e0c890", "#c8a870"] }[geh] || ["#5aa843", "#4e9a3a"];
        const glas = geh === "aquarium" || geh === "terrarium";
        if (glas){
          R(g, 1, y0 + 4, W - 2, H - 5, "#4a5a64"); R(g, 3, y0 + 8, W - 6, H - 12, boden[0]);
          for (let k = 0; k < 18; k++){ seed = k + 5; R(g, 3 + rnd() * (W - 8), y0 + H - 8 + rnd() * 3, 2, 2, boden[1]); }
          if (geh === "aquarium"){ for (let k = 6; k < W - 6; k += 9){ R(g, k, y0 + H - 14, 1, 10, "#3f8a34"); R(g, k + 1, y0 + H - 18, 1, 6, "#5ab84a"); } }
          else { R(g, 6, y0 + H - 14, 8, 4, "#8a5a32"); R(g, W - 14, y0 + H - 12, 3, 8, "#4a9a34"); R(g, W - 16, y0 + H - 14, 7, 2, "#5ab84a"); }
          R(g, 3, y0 + 8, 4, 2, "rgba(255,255,255,.5)"); R(g, 0, y0 + 2, W, 3, "#5e6a74"); R(g, 4, y0, W - 8, 2, "#7e8a94");
          info.glas = [4, y0 + 10, W - 8, H - 16];
        } else {
          R(g, 1, y0 + 2, W - 2, H - 3, boden[0]);
          seed = W + H; for (let k = 0; k < W * H / 30; k++) R(g, 2 + rnd() * (W - 5), y0 + 3 + rnd() * (H - 6), 2, 1, boden[1]);
          if (geh === "wald"){ g.drawImage(baumBild("tanne", 1), W - 24, y0 - 12); g.drawImage(baumBild("laub", 2), 0, y0 - 10); R(g, 8, y0 + H - 12, 12, 4, "#8a5a32"); R(g, 8, y0 + H - 12, 2, 4, "#e0c08a"); }
          if (geh === "berg"){ oval(g, W - 14, y0 + 14, 12, 10, "#7e7e88"); oval(g, W - 16, y0 + 11, 9, 7, "#a4a4ae"); oval(g, W - 18, y0 + 7, 5, 3, "#f8f8f8"); oval(g, 10, y0 + 12, 7, 5, "#8a8a94"); oval(g, 9, y0 + 10, 4, 2, "#f8f8f8"); }
          if (geh === "dschungel"){ R(g, W - 14, y0 - 4, 3, 24, "#6a4228"); for (const [dx, dy] of [[-8, -6], [4, -6], [-6, -1], [6, -2]]) oval(g, W - 13 + dx, y0 - 4 + dy + 4, 6, 2, "#3f8a34"); R(g, 6, y0 + 6, 2, 16, "#a8743f"); R(g, 18, y0 + 6, 2, 16, "#a8743f"); R(g, 5, y0 + 6, 16, 2, "#c8955a"); R(g, 5, y0 + 13, 16, 2, "#c8955a"); for (let k = 0; k < 3; k++) linie(g, 24 + k * 6, y0 + 2, 26 + k * 6, y0 + 16, "#4a9a34"); }
          if (geh === "savanne"){ R(g, W - 16, y0 + 4, 2, 14, "#6a4228"); oval(g, W - 15, y0 + 2, 12, 3, "#5a8a34"); oval(g, W - 15, y0 + 1, 9, 2, "#78a848"); oval(g, 14, y0 + H - 12, 10, 4, "#3f8fd0"); oval(g, 13, y0 + H - 13, 6, 2, "#5fb0e8"); }
          if (geh === "polar"){ R(g, 3, y0 + H - 18, W - 6, 14, "#5fa8e0"); R(g, 3, y0 + H - 18, W - 6, 2, "#a8dcf8"); R(g, 8, y0 + H - 14, 12, 4, "#f8f8f8"); R(g, W - 22, y0 + H - 10, 10, 3, "#f8f8f8"); oval(g, W - 12, y0 + 9, 8, 6, "#f8f8f8"); }
          /* Zaun hinten + Seiten */
          const zf = geh === "polar" ? ["#9ab8cc", "#c8dce8"] : geh === "berg" ? ["#7e7e88", "#a4a4ae"] : ["#6a4228", "#b07a44"];
          for (let x = 1; x < W - 1; x += 5) R(g, x, y0, 2, 6, zf[0]); R(g, 0, y0 + 2, W, 2, zf[1]);
          for (let y = y0; y < y0 + H; y += 5){ R(g, 0, y, 2, 4, zf[0]); R(g, W - 2, y, 2, 4, zf[0]); }
          const [vc, vg] = leinwand(W, 10); for (let x = 1; x < W - 1; x += 5) R(vg, x, 2, 2, 7, zf[0]); R(vg, 0, 4, W, 2, zf[1]); R(vg, W / 2 - 4, 2, 8, 7, "rgba(0,0,0,0)");
          vg.clearRect(W / 2 - 5, 0, 10, 10); R(vg, W / 2 - 6, 1, 2, 8, zf[0]); R(vg, W / 2 + 4, 1, 2, 8, zf[0]); R(vg, W / 2 - 6, 0, 12, 2, zf[1]);
          info.vorne = umriss(vc); info.innen = [6, y0 + 10, W - 12, H - 16];
        }
        /* Schild mit Tiersymbol */
        R(g, W - 16, y0 + H - 12, 2, 6, "#6a4228"); R(g, W - 20, y0 + H - 18, 10, 7, "#e0c08a");
      } else if (form === "muehle"){
        const tx = W / 2;
        for (let r = 0; r < H - 6; r++){ const w = 8 + r * .32; R(g, tx - w, y0 + 6 + r, w * 2, 1, r % 4 === 0 ? FARBE.weiss[1] : FARBE.weiss[2]); }
        dach(g, tx - 12, y0 - 2, 24, 10, FARBE[a.dach] || FARBE.braun, "spitz");
        tuer(g, tx - 4, y0 + H - 13, 8, 11); fenster(g, tx - 2, y0 + 18, stufe >= 3); if (stufe >= 2) blumenkasten(g, tx - 2, y0 + 24);
        info.fluegel = [tx, y0 + 8];
      } else if (form === "brunnen"){
        oval(g, W / 2, y0 + H - 10, 12, 7, FARBE.stein[0]); oval(g, W / 2, y0 + H - 11, 11, 6, FARBE.stein[2]); oval(g, W / 2, y0 + H - 11, 8, 4, "#3f8fd0");
        R(g, W / 2 - 9, y0 + 2, 2, H - 14, "#6a4228"); R(g, W / 2 + 7, y0 + 2, 2, H - 14, "#6a4228"); dach(g, W / 2 - 13, y0 - 6, 26, 9, FARBE.rot, "spitz");
        info.wasser = [W / 2, y0 + H - 11];
      } else if (form === "glas"){
        R(g, 1, y0 + 4, W - 2, H - 6, "#5a8a7a"); R(g, 2, y0 + 5, W - 4, H - 8, "#b8ecec");
        for (let k = 2; k < W - 2; k += 6) R(g, k, y0 + 5, 1, H - 8, "#5a8a7a"); R(g, 2, y0 + 12, W - 4, 1, "#5a8a7a");
        for (let k = 4; k < W - 4; k += 4) R(g, k, y0 + H - 7, 2, 3, "#4a9a34");
        R(g, 3, y0 + 6, 3, 2, "#ffffff");
      } else if (form === "silo"){
        R(g, 1, y0 + 4, W - 2, H - 6, FARBE.stein[1]); R(g, 1, y0 + 4, 3, H - 6, FARBE.stein[2]); R(g, W - 4, y0 + 4, 3, H - 6, FARBE.stein[0]);
        for (let r = 10; r < H; r += 8) R(g, 1, y0 + r, W - 2, 1, FARBE.stein[0]);
        oval(g, W / 2 - .5, y0 + 4, W / 2 - 1, 6, FARBE.grau[1]); oval(g, W / 2 - 2, y0 + 2, 3, 2, FARBE.grau[2]);
      } else if (form === "markt"){
        for (let k = 0; k < 3; k++){ const x = 2 + k * 16; R(g, x, y0 + 10, 1, H - 14, "#6a4228"); R(g, x + 13, y0 + 10, 1, H - 14, "#6a4228");
          for (let s = 0; s < 14; s += 2) R(g, x + s, y0 + 6, 2, 6, s % 4 === 0 ? ["#d83a2e", "#3e5a8a", "#e0b030"][k] : "#f8f0dc");
          R(g, x + 1, y0 + H - 12, 13, 6, "#a8743f"); for (let p = 0; p < 4; p++) R(g, x + 2 + p * 3, y0 + H - 14, 2, 2, ["#e88a30", "#d83a2e", "#8ccc5a", "#f0c840"][(p + k) % 4]); }
      } else if (form === "kapelle"){
        wand(g, 3, y0 + 18, W - 6, H - 20, FARBE.weiss, "weiss"); dach(g, 1, y0 + 6, W - 2, 12, FARBE.braun);
        R(g, W / 2 - 4, y0 - 8, 8, 16, FARBE.weiss[1]); dach(g, W / 2 - 6, y0 - 14, 12, 8, FARBE.grau, "spitz"); kreis(g, W / 2, y0 + 1, 2, "#f0c040");
        tuer(g, W / 2 - 4, y0 + H - 13, 8, 11); fenster(g, 6, y0 + 24, stufe >= 3); fenster(g, W - 11, y0 + 24, stufe >= 3);
      } else if (form === "turm" || form === "sternwarte" || form === "burg"){
        if (form === "burg"){
          wand(g, 4, y0 + 18, W - 8, H - 20, FARBE.stein, "stein");
          for (let k = 4; k < W - 6; k += 6) R(g, k, y0 + 14, 4, 4, FARBE.stein[1]);
          for (const tx of [0, W - 14]){ wand(g, tx, y0 + 6, 14, H - 8, FARBE.stein, "stein"); dach(g, tx - 1, y0 - 6, 16, 12, FARBE.blau, "spitz"); fenster(g, tx + 4, y0 + 22, stufe >= 3); }
          R(g, W / 2 - 7, y0 + H - 18, 14, 16, "#3a2a22"); R(g, W / 2 - 6, y0 + H - 17, 12, 15, "#6a4228"); for (let k = 0; k < 12; k += 3) R(g, W / 2 - 6 + k, y0 + H - 17, 1, 15, "#3a2a22");
          info.fahne = [7, y0 - 6];
        } else if (form === "sternwarte"){
          wand(g, 2, y0 + 16, W - 4, H - 18, FARBE.weiss, "weiss"); oval(g, W / 2 - .5, y0 + 14, W / 2 - 2, 12, FARBE.blau[1]); oval(g, W / 2 - 4, y0 + 8, 5, 4, FARBE.blau[2]);
          R(g, W / 2 - 2, y0 + 3, 4, 12, "#22345a"); tuer(g, W / 2 - 4, y0 + H - 13, 8, 11);
        } else {
          wand(g, 4, y0 + 8, W - 8, H - 10, FARBE.stein, "stein"); for (let k = 4; k < W - 6; k += 6) R(g, k, y0 + 4, 4, 4, FARBE.stein[1]);
          fenster(g, W / 2 - 2, y0 + 16, stufe >= 3); fenster(g, W / 2 - 2, y0 + 32, stufe >= 3); tuer(g, W / 2 - 4, y0 + H - 13, 8, 11); info.fahne = [W / 2, y0 + 4];
        }
      } else {
        /* normales Haus: Dach oben, Wand unten */
        const dh = Math.round(H * .55), wy = y0 + dh - 2;
        wand(g, 2, wy, W - 4, H - dh, wf, a.wand);
        dach(g, 0, y0 - 2, W, dh, df);
        const mitte = W / 2;
        if (a.tor) tuer(g, mitte - 8, y0 + H - 15, 16, 13, true); else tuer(g, mitte - 4, y0 + H - 13, 8, 11);
        const fx = [8, W - 13]; if (W >= 48) fx.push(mitte - 18, mitte + 13);
        for (const x of (W >= 48 ? [6, W - 11] : fx)){ fenster(g, x, wy + 4, stufe >= 3); if (stufe >= 2) blumenkasten(g, x, wy + 10); }
        if (a.schild) symbol(g, a.schild, mitte - 5, wy + 1);
        if (a.markise) for (let s = 0; s < 18; s += 2) R(g, mitte - 9 + s, y0 + H - 18, 2, 4, s % 4 === 0 ? "#d83a2e" : "#f8f0dc");
        if (a.kamin){ R(g, W - 12, y0 - 6, 6, 9, "#8a3a2a"); R(g, W - 12, y0 - 6, 6, 2, "#5a2a1e"); info.rauch.push([W - 9, y0 - 8]); }
        if (a.glocke || a.uhr){ R(g, mitte - 4, y0 - 10, 8, 10, wf[2]); dach(g, mitte - 6, y0 - 15, 12, 6, df, "spitz"); kreis(g, mitte, y0 - 4, 2, a.uhr ? "#f8f0dc" : "#f0c040"); if (a.uhr){ R(g, mitte, y0 - 5, 1, 2, K); } }
        if (a.saeulen) for (let k = 6; k < W - 6; k += 10) R(g, k, wy + 2, 3, H - dh - 4, "#f8f0dc");
        if (a.heu){ oval(g, W - 4, y0 + H - 6, 5, 4, "#e0b030"); R(g, W - 7, y0 + H - 7, 6, 1, "#b88a20"); }
        if (a.bienen) info.bienen = [W / 2, y0 + 6];
        if (a.fahne) info.fahne = [W - 6, y0 - 4];
        if (form === "wasserrad") info.rad = [W - 4, y0 + H - 12];
        if (stufe >= 3){ R(g, 1, wy - 1, W - 2, 1, "#f0c040"); if (!info.fahne) info.fahne = [6, y0 - 2]; }
      }
      /* Stufe 4–10: jedes Mal etwas Neues (Pipo: bis Stufe 10) */
      if (stufe >= 4){ for (const x of [0, W - 3]){ R(g, x + 1, y0 + H - 14, 1, 11, "#3a3a44"); R(g, x, y0 + H - 17, 3, 3, "#f8d860"); } }
      if (stufe >= 5) for (let k = 4; k < W - 4; k += 5) R(g, k, y0 + H - 2, 3, 2, "#a4a4ae");
      if (stufe >= 6 && !form){ R(g, 4, y0 + 2, 6, 5, FARBE.weiss[2]); R(g, 5, y0 + 3, 4, 3, "#8ac8e8"); R(g, 3, y0 + 1, 8, 1, df[0]); }
      if (stufe >= 7){ R(g, W - 6, y0 - 12, 1, 8, "#3a3a44"); R(g, W - 9, y0 - 12, 7, 1, "#3a3a44"); R(g, W - 10, y0 - 13, 2, 2, "#f0c040"); }
      if (stufe >= 8) for (let k = 2; k < W - 2; k += 4) R(g, k, y0 - 3, 2, 1, "#f0c040");
      if (stufe >= 9){ R(g, 0, y0 + H - 6, 4, 4, "#e04a3a"); R(g, W - 4, y0 + H - 6, 4, 4, "#a07ad0"); R(g, 1, y0 + H - 5, 2, 2, "#f8d040"); R(g, W - 3, y0 + H - 5, 2, 2, "#f8f8f8"); }
      if (stufe >= 10){ info.gold = 1; R(g, W / 2 - 3, y0 - 14, 6, 4, "#f0c040"); R(g, W / 2 - 3, y0 - 16, 1, 2, "#f0c040"); R(g, W / 2, y0 - 17, 1, 3, "#f0c040"); R(g, W / 2 + 2, y0 - 16, 1, 2, "#f0c040"); }
      if (stufe >= 2 && !["brunnen", "markt", "glas", "silo"].includes(form)){ R(g, 1, y0 + H - 3, 3, 3, "#3f8a34"); R(g, W - 4, y0 + H - 3, 3, 3, "#3f8a34"); R(g, 2, y0 + H - 4, 1, 1, "#e04a3a"); R(g, W - 3, y0 + H - 4, 1, 1, "#f8d040"); }
      /* Staub: grau-braun drüber, Spinnweben, Bretter vor den Fenstern (Pipo: Dorf verwahrlost, wenn niemand investiert) */
      if (schmutz){
        g.globalCompositeOperation = "source-atop"; R(g, 0, 0, W, H + UEB, schmutz === 2 ? "rgba(120,104,84,.55)" : "rgba(130,118,100,.32)"); g.globalCompositeOperation = "source-over";
        seed = def.id.length * 31 + schmutz; for (let k = 0; k < 28 * schmutz; k++){ const x = Math.floor(rnd() * W), y = y0 + Math.floor(rnd() * H); R(g, x, y, 1, 1, rnd() < .5 ? "#8a7a64" : "#c8bca8"); }
        const web = (x, y, sx) => { linie(g, x, y, x + 5 * sx, y, "#e8e4dc"); linie(g, x, y, x, y + 5, "#e8e4dc"); linie(g, x, y, x + 4 * sx, y + 4, "#e8e4dc"); linie(g, x + 2 * sx, y, x, y + 2, "#e8e4dc"); linie(g, x + 4 * sx, y, x, y + 4, "#c8c4bc"); };
        web(3, y0 + Math.round(H * .55), 1); web(W - 4, y0 + Math.round(H * .55), -1);
        if (schmutz === 2){ R(g, 6, y0 + Math.round(H * .55) + 4, 9, 2, "#8a5a32"); R(g, 7, y0 + Math.round(H * .55) + 7, 9, 2, "#7a4a26"); linie(g, W / 2 - 2, y0 + 4, W / 2 + 3, y0 + 10, "#3a2a22"); }
      }
      info.c = umriss(c); info.ox -= 1; info.oy -= 1;
      return info;
    });
  }

  /* ================= Deko ================= */
  function dekoBild(id){
    return einmal("d" + id, () => {
      const [c, g] = leinwand(16, 24), y = 8;
      switch (id){
        case "blumen": R(g, 1, y + 9, 14, 5, "#6a4228"); for (let k = 0; k < 5; k++){ R(g, 2 + k * 3, y + 6, 1, 3, "#3f8a34"); R(g, 1 + k * 3, y + 4, 3, 2, ["#e04a3a", "#f8d040", "#a07ad0", "#e890b0", "#f8f8f8"][k]); } break;
        case "zaun": for (const x of [1, 7, 13]) R(g, x, y + 2, 2, 12, "#a8743f"); R(g, 0, y + 5, 16, 2, "#c8955a"); R(g, 0, y + 10, 16, 2, "#c8955a"); break;
        case "bank": R(g, 1, y + 6, 14, 3, "#a8743f"); R(g, 1, y + 2, 14, 2, "#c8955a"); R(g, 2, y + 9, 2, 5, "#6a4228"); R(g, 12, y + 9, 2, 5, "#6a4228"); break;
        case "laterne": R(g, 7, y - 4, 2, 18, "#3a3a44"); R(g, 5, y - 8, 6, 5, "#f8d860"); R(g, 4, y - 9, 8, 1, "#3a3a44"); R(g, 6, y - 7, 2, 2, "#fff8c0"); R(g, 5, y + 13, 6, 2, "#3a3a44"); break;
        case "heuballen": oval(g, 8, y + 9, 7, 5, "#e0b030"); oval(g, 7, y + 8, 5, 3, "#f0c840"); R(g, 2, y + 9, 12, 1, "#b88a20"); break;
        case "vogelscheuche": R(g, 7, y - 2, 2, 16, "#6a4228"); R(g, 2, y + 2, 12, 2, "#6a4228"); R(g, 4, y + 3, 8, 7, "#3e5a8a"); kreis(g, 8, y - 3, 3, "#e0c08a"); R(g, 4, y - 7, 8, 2, "#8a5a32"); R(g, 6, y - 9, 4, 2, "#8a5a32"); break;
        case "holzstapel": for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++){ kreis(g, 3 + k * 5 + r * 2.5, y + 11 - r * 4, 2, "#a8743f"); R(g, 3 + k * 5 + r * 2.5, y + 11 - r * 4, 1, 1, "#e0c08a"); } break;
        case "busch": return buschBild(1);
        case "apfelbaum": return baumBild("apfel", 1);
        case "kirschbaum": return baumBild("kirsche", 2);
        case "schubkarre": R(g, 1, y + 5, 11, 5, "#d83a2e"); R(g, 2, y + 5, 9, 1, "#f07060"); kreis(g, 10, y + 11, 2, "#3a3a44"); R(g, 11, y + 7, 4, 1, "#6a4228"); R(g, 2, y + 10, 1, 3, "#6a4228"); R(g, 3, y + 3, 3, 2, "#a8743f"); break;
        case "vogelhaus": R(g, 7, y, 2, 14, "#6a4228"); R(g, 4, y - 4, 8, 6, "#c8955a"); R(g, 3, y - 6, 10, 2, "#b8402e"); R(g, 5, y - 7, 6, 1, "#b8402e"); R(g, 7, y - 2, 2, 2, K); break;
        case "pilze": for (const [x, yy] of [[3, 11], [10, 9], [7, 13]]){ R(g, x, yy + y - 4, 2, 3, "#f8f0dc"); R(g, x - 2, yy + y - 6, 6, 2, "#d83a2e"); R(g, x, yy + y - 6, 1, 1, "#fff"); } break;
        case "steinweg": for (const [x, yy] of [[2, 10], [9, 9], [5, 13], [11, 13]]) oval(g, x + 1, yy + y - 2, 2, 1, "#a4a4ae"); break;
        case "kuerbishaufen": for (const [x, yy] of [[4, 12], [11, 12], [8, 8]]){ oval(g, x, yy + y - 2, 3, 2, "#d86a18"); R(g, x - 1, yy + y - 4, 2, 1, "#f08a30"); R(g, x, yy + y - 5, 1, 1, "#3f8a34"); } break;
        case "statue": R(g, 2, y + 8, 12, 6, "#84848e"); R(g, 2, y + 8, 12, 1, "#a4a4ae"); g.drawImage(tierBild("kuh", 0, false), 0, y - 3); g.globalCompositeOperation = "source-atop"; R(g, 0, 0, 16, y + 8, "rgba(170,170,180,.85)"); g.globalCompositeOperation = "source-over"; break;
        case "goldkuh": R(g, 2, y + 8, 12, 6, "#84848e"); g.drawImage(tierBild("kuh", 0, false), 0, y - 3); g.globalCompositeOperation = "source-atop"; R(g, 0, 0, 16, y + 8, "rgba(240,192,64,.85)"); g.globalCompositeOperation = "source-over"; R(g, 4, y, 1, 1, "#fff"); break;
        case "rosenbogen": R(g, 1, y - 4, 2, 18, "#3f8a34"); R(g, 13, y - 4, 2, 18, "#3f8a34"); R(g, 2, y - 6, 12, 2, "#3f8a34"); for (const [x, yy] of [[1, -5], [5, -7], [10, -7], [13, -3], [1, 4], [13, 6]]) R(g, x, y + yy, 2, 2, "#e890b0"); break;
        case "wegweiser": R(g, 7, y - 4, 2, 18, "#6a4228"); R(g, 3, y - 4, 11, 4, "#e0c08a"); R(g, 13, y - 3, 2, 2, "#e0c08a"); R(g, 1, y + 2, 11, 4, "#e0c08a"); R(g, 0, y + 3, 1, 2, "#e0c08a"); break;
        case "schaukel": R(g, 1, y - 6, 2, 20, "#a8743f"); R(g, 13, y - 6, 2, 20, "#a8743f"); R(g, 1, y - 7, 14, 2, "#6a4228"); R(g, 5, y - 5, 1, 12, "#3a2a22"); R(g, 10, y - 5, 1, 12, "#3a2a22"); R(g, 4, y + 7, 8, 2, "#d83a2e"); break;
        case "traktor": R(g, 1, y + 3, 12, 6, "#c8302a"); R(g, 7, y - 3, 6, 7, "#c8302a"); R(g, 8, y - 2, 4, 3, "#8ac8e8"); R(g, 3, y, 2, 4, "#3a3a44"); kreis(g, 10, y + 10, 3, "#2a2a32"); R(g, 10, y + 10, 1, 1, "#f0c040"); kreis(g, 3, y + 11, 2, "#2a2a32"); break;
        case "feuerstelle": for (const [x, yy] of [[2, 12], [6, 14], [10, 14], [13, 12], [8, 10]]) oval(g, x, yy + y - 1, 2, 1, "#84848e"); R(g, 6, y + 6, 4, 5, "#f08a20"); R(g, 7, y + 4, 2, 4, "#f8d040"); break;
        case "zelt": for (let r = 0; r < 12; r++) R(g, 8 - r * .6, y + r, r * 1.2 + 1, 1, r % 4 < 2 ? "#e0b030" : "#d8a020"); R(g, 7, y + 7, 2, 5, "#5a3a22"); break;
        case "pavillon": R(g, 2, y, 2, 14, "#f8f0dc"); R(g, 12, y, 2, 14, "#f8f0dc"); for (let r = 0; r < 7; r++) R(g, 8 - r * 1.2, y - 7 + r, r * 2.4 + 1, 1, r % 2 ? "#b8402e" : "#d85a3c"); R(g, 7, y - 10, 2, 3, "#f0c040"); break;
        case "spielturm": R(g, 2, y - 2, 2, 16, "#a8743f"); R(g, 9, y - 2, 2, 16, "#a8743f"); R(g, 1, y + 4, 11, 2, "#c8955a"); for (let r = 0; r < 6; r++) R(g, 6.5 - r * 1.1, y - 8 + r, r * 2.2 + 1, 1, "#d83a2e"); linie(g, 11, y + 5, 15, y + 13, "#3e5a8a"); linie(g, 11, y + 6, 15, y + 14, "#5070a4"); break;
        case "teich": oval(g, 8, y + 10, 7, 4, "#3f8fd0"); oval(g, 7, y + 9, 4, 2, "#5fb0e8"); R(g, 10, y + 10, 3, 2, "#4a9a34"); R(g, 11, y + 10, 1, 1, "#f8c8d4"); break;
        case "fahne": R(g, 3, y - 10, 2, 24, "#84848e"); for (let r = 0; r < 6; r++) R(g, 5, y - 9 + r, 9 - Math.abs(r - 3) * 2, 1, "#d83a2e"); R(g, 7, y - 7, 1, 3, "#fff"); R(g, 6, y - 6, 3, 1, "#fff"); break;
        case "sonnenuhr": oval(g, 8, y + 10, 6, 3, "#e0d4b8"); R(g, 8, y + 4, 1, 6, "#5a5a64"); linie(g, 8, y + 4, 12, y + 9, "#5a5a64"); break;
        case "springbrunnen": oval(g, 8, y + 11, 7, 3, "#a4a4ae"); oval(g, 8, y + 10, 5, 2, "#3f8fd0"); R(g, 7, y + 2, 2, 8, "#a4a4ae"); R(g, 5, y + 2, 6, 1, "#a4a4ae"); break;
        case "regenbogen": ["#d83a2e", "#f08a30", "#f8d040", "#4a9a34", "#3e5a8a", "#8060a8"].forEach((f, k) => { for (let a = 0; a <= 16; a++){ const w = a / 16 * Math.PI; R(g, 8 - Math.cos(w) * (7 - k * .8), y + 10 - Math.sin(w) * (11 - k), 1, 1, f); } }); break;
      }
      return umriss(c);
    });
  }

  /* ================= Karte ================= */
  /* Plätze: wo die Klasse bauen kann (x, y = oben links, w × h Felder). land = ab welchem Landstück */
  const PLAETZE = [
    { id: "p1", x: 11, y: 4, w: 3, h: 3 }, { id: "p2", x: 15, y: 4, w: 2, h: 3 }, { id: "p3", x: 18, y: 4, w: 2, h: 2 },
    { id: "p4", x: 11, y: 8, w: 3, h: 2 }, { id: "p5", x: 15, y: 8, w: 2, h: 2 }, { id: "p6", x: 18, y: 8, w: 2, h: 2 },
    { id: "p7", x: 11, y: 14, w: 3, h: 3 }, { id: "p8", x: 15, y: 14, w: 3, h: 3 }, { id: "p9", x: 18, y: 14, w: 2, h: 2 },
    { id: "p10", x: 11, y: 18, w: 4, h: 3 }, { id: "p11", x: 16, y: 18, w: 4, h: 3 }, { id: "p0", x: 6, y: 15, w: 2, h: 2 },
    { id: "p12", x: 24, y: 7, w: 3, h: 3, land: 1 }, { id: "p13", x: 28, y: 7, w: 3, h: 3, land: 1 }, { id: "p14", x: 24, y: 14, w: 3, h: 3, land: 1 },
    { id: "p15", x: 28, y: 14, w: 3, h: 3, land: 1 }, { id: "p16", x: 24, y: 18, w: 4, h: 3, land: 1 }, { id: "p17", x: 28, y: 18, w: 3, h: 3, land: 1 }
  ];
  const FELDER = []; for (let y = 5; y <= 9; y += 2) for (let x = 1; x <= 8; x++) FELDER.push({ x, y, ab: y === 5 ? 1 : y === 7 ? 3 : 8 });
  const WALD = (x, y) => (y <= 2 && x <= 19) || (x <= 9 && y === 3 && x % 3 !== 1);
  const STEINBRUCH = (x, y) => x >= 24 && y <= 4;
  const BACH = (x, y) => x === 21 || x === 22;
  const WEG = (x, y) => (y === 12 && !BACH(x, y)) || (x === 10 && y >= 3 && y <= 21) || (y === 12 && BACH(x, y)) || (x === 14 && y >= 4 && y <= 21) || (x === 17 && y >= 4 && y <= 21) || (y === 3 && x >= 10 && x <= 20) || (y === 17 && x >= 10 && x <= 20) || (x === 23 && y === 12);
  const WEIDE = (x, y) => x >= 1 && x <= 8 && y >= 14 && y <= 20;
  const GESPERRT = (x, y, land) => x >= 23 && y >= 6 && land < 1;
  const bodenTyp = (x, y) => BACH(x, y) ? (y === 12 ? "bruecke" : "wasser") : WEG(x, y) ? "weg" : STEINBRUCH(x, y) ? "kies" : "gras";

  function bodenEbene(land){
    const [c, g] = leinwand(WW, WH);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++){
      seed = x * 97 + y * 31 + 7; const px = x * T, py = y * T, typ = bodenTyp(x, y);
      if (typ === "wasser" || typ === "bruecke"){ R(g, px, py, T, T, "#3f8fd0"); }
      else if (typ === "weg"){ R(g, px, py, T, T, "#c49a5c"); for (let k = 0; k < 6; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 2, 1, rnd() < .5 ? "#a8804a" : "#d8b878"); }
      else if (typ === "kies"){ R(g, px, py, T, T, "#a89c88"); for (let k = 0; k < 8; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 1, 1, rnd() < .5 ? "#8a7e6a" : "#c8bca8"); }
      else {
        R(g, px, py, T, T, GRAS[1]);
        for (let k = 0; k < 7; k++){ const gx = px + Math.floor(rnd() * 15), gy = py + Math.floor(rnd() * 14); R(g, gx, gy, 1, 2, rnd() < .5 ? GRAS[3] : GRAS[2]); }
        if (rnd() < .07 && !WEIDE(x, y)){ const f = ["#f8f8f8", "#f8d040", "#e890b0"][Math.floor(rnd() * 3)]; const fx = px + 3 + Math.floor(rnd() * 9), fy = py + 3 + Math.floor(rnd() * 9); R(g, fx, fy, 1, 1, f); R(g, fx + 2, fy + 1, 1, 1, f); }
      }
    }
    /* Wegränder weich */
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (bodenTyp(x, y) === "weg"){
      const px = x * T, py = y * T, gr = (a, b) => a >= 0 && b >= 0 && a < MW && b < MH && bodenTyp(a, b) === "gras";
      if (gr(x, y - 1)) R(g, px, py, T, 1, "#8a6a3a"); if (gr(x, y + 1)) R(g, px, py + T - 1, T, 1, "#e0c08a");
      if (gr(x - 1, y)) R(g, px, py, 1, T, "#8a6a3a"); if (gr(x + 1, y)) R(g, px + T - 1, py, 1, T, "#8a6a3a");
    }
    /* Bachufer */
    for (let y = 0; y < MH; y++){ R(g, 21 * T - 2, y * T, 2, T, "#7a5a3a"); R(g, 23 * T, y * T, 2, T, "#7a5a3a"); R(g, 21 * T - 3, y * T, 1, T, "#3f7a2e"); }
    /* Brücke */
    R(g, 21 * T - 2, 12 * T - 1, 2 * T + 4, T + 2, "#5e3a22"); for (let k = 0; k < 2 * T + 2; k += 3) R(g, 21 * T - 1 + k, 12 * T, 2, T, "#b07a44"); R(g, 21 * T - 2, 12 * T - 1, 2 * T + 4, 2, "#3e2618"); R(g, 21 * T - 2, 13 * T - 1, 2 * T + 4, 2, "#3e2618");
    /* Weide: Zaun */
    const zaun = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x += 4){ R(g, x, y0 - 6, 2, 8, "#6a4228"); R(g, x, y0 - 6, 1, 8, "#a8743f"); } R(g, x0, y0 - 4, x1 - x0 + 2, 2, "#b07a44"); R(g, x0, y0 - 1, x1 - x0 + 2, 1, "#6a4228"); };
    zaun(1 * T, 14 * T, 9 * T - 2, 0); zaun(1 * T, 21 * T, 9 * T - 2, 0);
    for (let y = 14 * T; y <= 21 * T; y += 4){ R(g, 1 * T - 1, y - 6, 2, 6, "#6a4228"); R(g, 9 * T - 2, y - 6, 2, 6, y > 17 * T && y < 19 * T ? "rgba(0,0,0,0)" : "#6a4228"); }
    /* Gesperrtes Land: dunkler, mit Gestrüpp */
    if (land < 1){ g.fillStyle = "rgba(30,40,20,.42)"; g.fillRect(23 * T + 2, 6 * T, 9 * T, 16 * T); }
    return c;
  }

  /* ================= Spielstand (Entwurf: auf dem Gerät; später gemeinsam in Firestore) ================= */
  const KLASSE = [
    { n: "Lia", aus: { h: "#e0b040", s: "#f4c8a0", t: "#d83a2e", p: "#34507e" }, zopf: 1 }, { n: "Noah", aus: { h: "#4a2e1e", s: "#e0a878", t: "#3f8a34", p: "#5a4232" } },
    { n: "Mia", aus: { h: "#2a1a12", s: "#c88a5a", t: "#e890b0", p: "#34507e" }, zopf: 1 }, { n: "Elias", aus: { h: "#a85a2a", s: "#f4c8a0", t: "#3e5a8a", p: "#3a3a44" } },
    { n: "Lena", aus: { h: "#6a4228", s: "#f0c098", t: "#f0b830", p: "#5a4232" }, zopf: 1 }, { n: "Luca", aus: { h: "#2a1a12", s: "#a86a44", t: "#8060a8", p: "#34507e" } },
    { n: "Emma", aus: { h: "#e8c870", s: "#f4d0b0", t: "#50884a", p: "#3a3a44" }, zopf: 1 }
  ];
  const ICH_AUS = { h: "#5e3a22", s: "#f0c098", t: "#e88a30", p: "#34507e" };
  const jetzt = () => Date.now();
  function startStand(){
    const t = jetzt(), m = 60000;
    const felder = {}; FELDER.forEach((f, i) => { if (f.ab > 1) return; const c = ["weizen", "weizen", "ruebli", "weizen", null, "ruebli", null, "weizen"][i % 8]; felder[f.x + "," + f.y] = c ? { c, t0: t - (i * 1.3 % 7) * m, nass: i % 3 === 0 } : { unkraut: i === 6 }; });
    return {
      xp: D().xpFuer(9) + 40, land: 1,
      lager: { holz: 44, stein: 26, weizen: 22, ruebli: 9, eier: 6, mehl: 2, milch: 4, erdbeere: 5, kraeuter: 3, salat: 4 },
      felder,
      bau: {
        p1: { id: "scheune", stufe: 2, fertig: true, glanz: 92, t: t },
        p0: { id: "huehnerhaus", stufe: 1, fertig: true, glanz: 80, t: t },
        p2: { id: "muehle", stufe: 1, fertig: false, beitrag: { holz: 22, stein: 11, weizen: 6 } },
        p3: { id: "baeckerei", stufe: 1, fertig: true, glanz: 22, t: t },
        p12: { id: "berggehege", stufe: 1, fertig: true, glanz: 95, t: t }, p13: { id: "affenwald", stufe: 1, fertig: true, glanz: 90, t: t }, p14: { id: "waldgehege", stufe: 1, fertig: true, glanz: 85, t: t }
      },
      deko: [{ id: "laterne", x: 13, y: 11 }, { id: "laterne", x: 18, y: 11 }, { id: "blumen", x: 11, y: 11 }, { id: "bank", x: 15, y: 11 }, { id: "blumen", x: 16, y: 7 }, { id: "heuballen", x: 3, y: 18 }, { id: "vogelscheuche", x: 9, y: 8 }],
      rang: { Lia: 186, Noah: 142, Mia: 131, Elias: 97, Lena: 88, Luca: 64, Emma: 51, Du: 40 },
      log: [{ n: "Mia", w: "hat 4 Holz zur Windmühle gebracht" }, { n: "Noah", w: "hat 3 Weizen geerntet" }, { n: "Lia", w: "hat die Scheune geputzt" }],
      ich: "Du", fach: "mathe", sterne: 0,
      /* Tiere (Pipo 17.12.: 100 Tiere; Name einmalig (Götti/Gotti), nur Herr Wetter kann ihn ändern). geh = Platz des Geheges oder "weide" */
      tiere: [["kuh", "weide", "Rosa", "Lia"], ["kuh", "weide", "Flecki", "Noah"], ["kuh", "weide"], ["schaf", "weide", "Wolke", "Mia"], ["schaf", "weide"], ["schaf", "weide"],
        ["huhn", "weide", "Gackerli", "Emma"], ["huhn", "weide"], ["huhn", "weide"], ["huhn", "weide"], ["schwein", "weide", "Rüssli", "Luca"], ["ziege", "weide"], ["hase", "weide", "Hoppel", "Lena"],
        ["schneeleopard", "p12", "Nebel", "Lia"], ["steinbock", "p12"], ["murmeltier", "p12", "Pfiff", "Elias"],
        ["katta", "p13", "Kringel", "Mia"], ["katta", "p13"], ["vari", "p13"], ["mausmaki", "p13", "Krümel", "Emma"],
        ["fuchs", "p14", "Feuer", "Noah"], ["reh", "p14"], ["eichhorn", "p14"]].map(([art, geh, name, pate], i) => ({ u: "t" + i, art, geh, name: name || "", pate: pate || "", glueck: 40 + (i * 37) % 60, t }))
    };
  }
  let S = null;
  const laden = () => { try{ const s = JSON.parse(localStorage.getItem(KEY) || "null"); return s && s.lager ? s : startStand(); }catch(e){ return startStand(); } };
  const speichern = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
  const lv = () => D().levelAus(S.xp);
  const gebDef = id => D().GEBAEUDE.find(g => g.id === id);
  const MAXSTUFE = 10;   /* Pipo 17.12.: Gebäude bis Stufe 10 ausbauen */
  const kostenVon = (def, stufe) => { const f = Math.pow(1.6, stufe - 1), o = {}; for (const [k, v] of Object.entries(def.kosten)) o[k] = Math.ceil(v * f); return o; };
  const pflanzeDef = id => D().PFLANZEN.find(p => p.id === id);
  function feldStufe(f){ if (!f || !f.c) return -1; const p = pflanzeDef(f.c), min = p ? p.min : 3; return Math.min(3, Math.floor((jetzt() - f.t0) / (min * 60000)) + (f.giess || 0)); }
  /* Glanz sinkt: 100 → 0 in 4 Tagen ohne Pflege */
  const glanz = b => Math.max(0, Math.round((b.glanz ?? 100) - (jetzt() - (b.t || jetzt())) / (4 * 864000)));
  const dorfGlanz = () => { const g = Object.values(S.bau).filter(b => b.fertig).map(glanz); return g.length ? Math.round(g.reduce((a, b) => a + b, 0) / g.length) : 100; };
  function log(n, w){ S.log.unshift({ n, w }); S.log = S.log.slice(0, 30); }

  /* ================= Figuren auf der Karte ================= */
  let leute = [], tiere = [], teilchen = [], zahlen = [];
  const weg = (x, y) => WEG(x, y) || bodenTyp(x, y) === "bruecke";
  function zufallWeg(){ for (let i = 0; i < 50; i++){ const x = 10 + Math.floor(Math.random() * 11), y = 3 + Math.floor(Math.random() * 19); if (weg(x, y)) return [x * T + 8, y * T + 12]; } return [10 * T + 8, 12 * T + 12]; }
  function neueLeute(){
    leute = KLASSE.map((k, i) => { const [x, y] = zufallWeg(); return { ...k, x, y, ziel: null, warte: Math.random() * 3000, f: 0, hinten: false, arbeit: 0 }; });
    leute.push({ n: S.ich, aus: ICH_AUS, x: 10 * T + 8, y: 12 * T + 12, ziel: null, warte: 1e9, f: 0, ich: true });
    tiere = []; tiereNeu();
    tiere.push({ id: "ente", x: 21.4 * T, y: 7 * T, ziel: null, warte: 0, sp: false, f: 0, wasser: 1, wild: 1 }, { id: "ente", x: 21.6 * T, y: 9 * T, ziel: null, warte: 1000, sp: false, f: 0, wasser: 1, wild: 1 });
    tiere.push({ id: "katze", x: 13 * T, y: 7.2 * T, ziel: null, warte: 6000, sp: false, f: 0, faul: 1, wild: 1 });
  }
  /* Bereich, in dem ein Tier herumläuft: Weide oder Innenraum seines Geheges */
  function bereich(geh){
    if (geh === "weide") return [1.4 * T, 14.8 * T, 6.6 * T, 5.6 * T];
    const p = PLAETZE.find(p => p.id === geh), b = S.bau[geh]; if (!p || !b || !b.fertig) return null;
    const def = gebDef(b.id), info = gebaeudeBild(def, b.stufe, 0), gx = p.x * T + Math.floor((p.w - def.w) * T / 2), gy = p.y * T + (p.h - def.h) * T, r = info.innen || info.glas;
    return r ? [gx + info.ox + 1 + r[0] + 4, gy + info.oy + 1 + r[1] + 6, Math.max(4, r[2] - 8), Math.max(4, r[3] - 8)] : null;
  }
  function tiereNeu(){
    tiere = tiere.filter(a => a.wild);
    for (const t of S.tiere || []){ const r = bereich(t.geh); if (!r) continue; tiere.push({ u: t.u, id: t.art, art: 1, geh: t.geh, x: r[0] + Math.random() * r[2], y: r[1] + Math.random() * r[3], ziel: null, warte: Math.random() * 4000, sp: false, f: 0 }); }
  }
  const tierGlueck = t => Math.max(0, Math.round((t.glueck ?? 60) - (jetzt() - (t.t || jetzt())) / 2592000));
  const schmetterlinge = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * WW, y: 60 + Math.random() * (WH - 80), p: Math.random() * 6, f: ["#f8f8f8", "#f8d040", "#e890b0", "#a8d8f8"][i % 4] }));
  const voegel = Array.from({ length: 3 }, (_, i) => ({ x: -40 - i * 70, y: 40 + i * 22, v: .35 + i * .05 }));
  const wolken = Array.from({ length: 3 }, (_, i) => ({ x: i * 200 - 100, y: 40 + i * 110, r: 40 + i * 8, v: .05 }));

  function bewegen(l, dt, tempo){
    if (!l.ziel){ l.warte -= dt; return false; }
    const [zx, zy] = l.ziel, dx = zx - l.x, dy = zy - l.y, d = Math.hypot(dx, dy);
    if (d < 1){ l.x = zx; l.y = zy; l.ziel = l.pfad && l.pfad.length ? l.pfad.shift() : null; return !l.ziel; }
    /* zuerst waagrecht, dann senkrecht (wie auf Wegen) */
    const s = Math.min(d, tempo * dt);
    if (Math.abs(dx) > .5){ l.x += Math.sign(dx) * Math.min(Math.abs(dx), s); l.sp = dx < 0; l.hinten = false; }
    else { l.y += Math.sign(dy) * Math.min(Math.abs(dy), s); l.hinten = dy < 0; }
    l.f += dt; return false;
  }
  function pfadZu(l, x, y){ l.pfad = [[x, y]]; l.ziel = [x, l.y]; }

  /* andere Kinder arbeiten mit (im Entwurf gespielt) */
  function kiTun(l){
    const r = Math.random();
    if (r < .35){ const f = FELDER.filter(f => S.felder[f.x + "," + f.y]); const z = f[Math.floor(Math.random() * f.length)]; if (z){ pfadZu(l, z.x * T + 8, (z.y) * T + 4); l.arbeit = { art: "feld", k: z.x + "," + z.y }; return; } }
    if (r < .55){ pfadZu(l, (5 + Math.random() * 10) * T, 3.6 * T); l.arbeit = { art: "holz" }; return; }
    if (r < .75 && S.bau.p2 && !S.bau.p2.fertig){ pfadZu(l, 16 * T, 7.6 * T); l.arbeit = { art: "bau", p: "p2" }; return; }
    const [x, y] = zufallWeg(); pfadZu(l, x, y); l.arbeit = 0;
  }
  function kiFertig(l){
    const a = l.arbeit; l.arbeit = 0; if (!a) return;
    if (a.art === "feld"){ const f = S.felder[a.k]; if (f && f.c){ const s = feldStufe(f); if (s >= 3){ const p = pflanzeDef(f.c); S.lager[f.c] = (S.lager[f.c] || 0) + p.ertrag; zahl(l.x, l.y - 18, "+" + p.ertrag, D().SACHEN[f.c].f); log(l.n, `hat ${p.ertrag} ${D().SACHEN[f.c].name} geerntet`); S.felder[a.k] = { c: f.c, t0: jetzt() }; } else { f.giess = (f.giess || 0) + 1; f.nass = true; funken(l.x, l.y - 8, "#8ac8e8"); log(l.n, `hat ${D().SACHEN[f.c].name} gegossen`); } } }
    if (a.art === "holz"){ zahl(l.x, l.y - 18, "+2", "#a8743f"); S.lager.holz = (S.lager.holz || 0) + 2; log(l.n, "hat 2 Holz gehackt"); }
    if (a.art === "bau"){ const b = S.bau[a.p]; if (b && !b.fertig){ const need = kostenVon(gebDef(b.id), b.stufe); const k = Object.keys(need).find(k => (b.beitrag[k] || 0) < need[k]); if (k){ b.beitrag[k] = (b.beitrag[k] || 0) + 1; S.rang[l.n] = (S.rang[l.n] || 0) + 1; funken(l.x, l.y - 10, "#f0c040"); log(l.n, `hat 1 ${D().SACHEN[k].name} zur ${gebDef(b.id).name} gebracht`); } } }
    S.xp += 2; speichern(); oben();
  }

  function funken(x, y, f){ for (let i = 0; i < 10; i++) teilchen.push({ x, y, vx: (Math.random() - .5) * .08, vy: -Math.random() * .1 - .02, t: 700 + Math.random() * 400, f }); }
  function zahl(x, y, txt, f){ zahlen.push({ x, y, txt, f, t: 1400 }); }
  /* Mini-Pixelschrift für Zahlen auf der Karte */
  const ZIFF = { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", "+": "000010111010000" };
  function pixText(g, txt, x, y, f){ let cx = x; for (const ch of txt){ const m = ZIFF[ch]; if (m){ for (let i = 0; i < 15; i++) if (m[i] === "1"){ R(g, cx + (i % 3), y + Math.floor(i / 3), 1, 1, K); } for (let i = 0; i < 15; i++) if (m[i] === "1") R(g, cx + (i % 3) - 1, y + Math.floor(i / 3) - 1, 1, 1, f); } cx += 4; } }

  /* ================= Zeichnen ================= */
  let rand = null;
  /* Wald rund um die Karte, wenn der Bildschirm grösser ist als das Dorf */
  function randBild(vw, vh, ox, oy){
    const [c, gg] = leinwand(vw, vh); c.ox = ox; c.oy = oy; R(gg, 0, 0, vw, vh, "#3f8530");
    for (let y = -2; y < vh / 14 + 2; y++) for (let x = -2; x < vw / 16 + 2; x++){ const px = x * 16 + (y % 2) * 8 + ((ox % 16) + 16) % 16 - 16, py = y * 14 + ((oy % 14) + 14) % 14 - 14; if (px > ox - 12 && px < ox + WW - 8 && py > oy - 20 && py < oy + WH - 6) continue; gg.drawImage(baumBild((x * 7 + y * 3) % 5 === 0 ? "tanne" : "laub", Math.abs(x + y) % 5), px - 4, py - 14); }
    return c;
  }
  let ov, cv, g, boden, Z = 2, cam = { x: 0, y: 0 }, letzt = 0, raf = 0, wahl = null, hover = null;
  function zeichnen(t){
    const dt = Math.min(60, t - (letzt || t)); letzt = t;
    const vw = cv.width, vh = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const ox = Math.round(-cam.x), oy = Math.round(-cam.y);
    if (!rand || rand.width !== vw || rand.height !== vh || rand.ox !== ox || rand.oy !== oy) rand = randBild(vw, vh, ox, oy);
    g.drawImage(rand, 0, 0);
    g.setTransform(1, 0, 0, 1, ox, oy);
    g.drawImage(boden, 0, 0);
    /* Wasser glitzert */
    for (let y = 0; y < MH; y++) for (let x = 21; x <= 22; x++){ if (y === 12) continue; const k = Math.floor(t / 400 + x * 3 + y * 5) % 4; R(g, x * T + 3 + k * 2, y * T + 4 + (k % 2) * 6, 4, 1, "#a8dcf8"); R(g, x * T + 9 - k, y * T + 11, 3, 1, "#5fb0e8"); }
    const objekte = [];
    /* Wald + Steinbruch */
    for (let y = 0; y < 4; y++) for (let x = 0; x < 20; x++) if (WALD(x, y)){ seed = x * 7 + y; objekte.push({ y: y * T + 16, d: () => g.drawImage(baumBild((x + y) % 4 === 0 ? "tanne" : "laub", (x * 3 + y) % 5), x * T - 4 + ((y % 2) * 6), y * T - 14) }); }
    for (let y = 0; y < 5; y++) for (let x = 24; x < 32; x++) if ((x + y * 3) % 3 === 0) objekte.push({ y: y * T + 12, d: () => g.drawImage(steinBild((x + y) % 2), x * T + 1, y * T + 3) });
    /* Rand: Bäume und Büsche (wie ein Rahmen) */
    for (let y = 4; y < MH; y++){ if (y % 2 === 0) objekte.push({ y: y * T + 14, d: () => g.drawImage(buschBild(y % 4 === 0), 0, y * T + 4) }); }
    for (let x = 0; x < MW; x++) if (x % 3 === 0 && !BACH(x, 21)) objekte.push({ y: 22 * T + 8, d: () => g.drawImage(buschBild(x % 2), x * T, 21 * T + 8) });
    if (S.land < 1) objekte.push({ y: 9 * T, d: () => { const sx = 26 * T, sy = 8 * T; R(g, sx + 9, sy + 14, 3, 12, "#5e3a22"); R(g, sx - 1, sy - 1, 23, 16, K); R(g, sx, sy, 21, 14, "#e0c08a"); R(g, sx + 7, sy + 3, 7, 5, "#84848e"); R(g, sx + 8, sy + 1, 5, 3, K); R(g, sx + 9, sy + 2, 3, 2, "#e0c08a"); pixText(g, "5", sx + 16, sy + 4, "#f0c040"); } });
    if (S.land < 1) for (let y = 6; y < MH; y += 2) for (let x = 24; x < MW; x += 3) objekte.push({ y: y * T + 12, d: () => g.drawImage(buschBild(0), x * T + (y % 4) * 2, y * T) });
    /* Felder */
    const wind = Math.floor(t / 700) % 2 === 0;
    for (const f of FELDER){
      const k = f.x + "," + f.y, st = S.felder[k], offen = lv() >= f.ab;
      if (!offen){ objekte.push({ y: f.y * T, d: () => { R(g, f.x * T + 1, f.y * T + 1, T - 2, T - 2, "rgba(60,40,20,.28)"); } }); continue; }
      const s = feldStufe(st), b = feldBild(st && st.c, Math.max(0, s), st && st.nass, st && st.unkraut, wind);
      objekte.push({ y: f.y * T + 2, d: () => { g.drawImage(b, f.x * T, f.y * T - 10); if (s >= 3 && Math.floor(t / 500) % 2) R(g, f.x * T + 7, f.y * T - 12, 2, 2, "#fff8c0"); } });
    }
    /* Gebäude und Baustellen */
    for (const p of PLAETZE){
      if (p.land && S.land < p.land) continue;
      const b = S.bau[p.id], px = p.x * T, py = p.y * T;
      if (!b){ objekte.push({ y: py + 2, d: () => platzLeer(p, t) }); continue; }
      const def = gebDef(b.id), gx = px + Math.floor((p.w - def.w) * T / 2), gy = py + (p.h - def.h) * T;
      if (!b.fertig){ objekte.push({ y: py + p.h * T - 2, d: () => baustelle(p, b, def, gx, gy, t) }); continue; }
      const gl = glanz(b), sm = gl < 30 ? 2 : gl < 60 ? 1 : 0, info = gebaeudeBild(def, b.stufe, sm);
      objekte.push({ y: def.aussehen.form === "gehege" ? gy + 2 : gy + def.h * T - 2, d: () => {
        g.drawImage(info.c, gx + info.ox, gy + info.oy);
        if (info.fluegel) fluegel(gx + info.ox + 1 + info.fluegel[0], gy + info.oy + 1 + info.fluegel[1], sm === 2 ? 0 : t);
        if (info.wasser){ const k = Math.floor(t / 250) % 3; R(g, gx + info.wasser[0] - 4 + k * 3, gy + info.oy + info.wasser[1] - 1, 2, 1, "#a8dcf8"); }
        if (info.fahne) fahne(gx + info.ox + info.fahne[0], gy + info.oy + info.fahne[1], t);
        if (info.bienen) for (let k = 0; k < 3; k++){ const a = t / 400 + k * 2; R(g, gx + info.bienen[0] + Math.cos(a) * 12, gy + info.oy + info.bienen[1] + Math.sin(a * 1.3) * 5, 2, 1, "#f0c040"); }
        if (info.rad) rad(gx + info.rad[0], gy + info.rad[1], t);
        if (info.gold && sm < 2) for (let k = 0; k < 3; k++){ const ph = (t / 900 + k * 2.1) % 3; if (ph < 1){ const sx = gx + ((k * 37 + Math.floor(t / 2700) * 13) % (def.w * T)), sy = gy - 4 + ((k * 23) % (def.h * T)); R(g, sx, sy - 1, 1, 3, "#fff8c0"); R(g, sx - 1, sy, 3, 1, "#fff8c0"); } }
        if (sm === 2) for (let k = 0; k < 2; k++){ const a = t / 160 + k * 3; R(g, gx + def.w * 8 + Math.cos(a) * 9, gy + 6 + Math.sin(a * 1.7) * 5, 1, 1, K); } /* Fliegen */
        if (sm) for (let k = 0; k < 5; k++){ seed = k + 3; R(g, gx + 2 + rnd() * (def.w * T - 4), gy + def.h * T - 2 + rnd() * 3, 2, 2, "#6a8a2a"); } /* Unkraut */
      }, rauch: sm === 2 ? [] : info.rauch.map(r => [gx + info.ox + r[0], gy + info.oy + r[1]]) });
    }
    /* Zaun vorne bei Gehegen (Tiere laufen dahinter) */
    for (const p of PLAETZE){ const b = S.bau[p.id]; if (!b || !b.fertig || (p.land && S.land < p.land)) continue; const def = gebDef(b.id); if (def.aussehen.form !== "gehege") continue; const info = gebaeudeBild(def, b.stufe, 0); if (!info.vorne) continue;
      const gx = p.x * T + Math.floor((p.w - def.w) * T / 2), gy = p.y * T + (p.h - def.h) * T; objekte.push({ y: gy + def.h * T + 1, d: () => g.drawImage(info.vorne, gx, gy + def.h * T - 9) }); }
    /* Deko */
    for (const d of S.deko) objekte.push({ y: d.y * T + 14, d: () => g.drawImage(dekoBild(d.id), d.x * T - 1, d.y * T - 9) });
    /* Tiere */
    for (const a of tiere){
      if (!a.ziel && a.warte <= 0 && !a.faul){
        if (a.wasser) a.ziel = [21 * T + 2 + Math.random() * 22, 4 * T + Math.random() * 12 * T];
        else { const r = a.geh ? bereich(a.geh) : null; if (r) a.ziel = [r[0] + Math.random() * r[2], r[1] + Math.random() * r[3]]; }
        a.warte = 1500 + Math.random() * 4000;
      }
      if (bewegen(a, dt, a.id === "huhn" || (tierArt(a.id) || {}).v === "nager" ? .018 : .01)) a.warte = 1200 + Math.random() * 4000;
      const fr = a.ziel ? Math.floor(a.f / 220) % 2 : (a.id === "huhn" && Math.floor(t / 600 + a.x) % 3 === 0 ? 1 : 0);
      const st = a.art && (S.tiere || []).find(t => t.u === a.u), gl = st ? tierGlueck(st) : 60;
      objekte.push({ y: a.y, d: () => { const b = a.art ? tierSprite(a.id, fr, a.sp) : tierBild(a.id, fr, a.sp);
        if (st && gl >= 80 && Math.floor(t / 900 + a.x) % 5 === 0) herz(a.x, a.y - b.height - 3); if (st && gl < 30 && Math.floor(t / 700 + a.x) % 3 === 0) pixPunkte(a.x - 2, a.y - b.height - 3); g.drawImage(b, Math.round(a.x - b.width / 2), Math.round(a.y - b.height + (a.wasser ? 2 : 0))); if (a.wasser) R(g, a.x - 5, a.y + 1, 10, 1, "#a8dcf8"); if (a.faul && Math.floor(t / 1500) % 2) pixZ(a.x + 6, a.y - 12); } });
    }
    /* Kinder */
    for (const l of leute){
      if (!l.ich && !l.ziel && l.warte <= 0 && !l.tun){ kiTun(l); }
      if (bewegen(l, dt, .028)){ if (l.ich){ if (l.danach){ const f = l.danach; l.danach = null; f(); } } else { l.tun = 1800; } }
      if (l.tun){ l.tun -= dt; if (l.tun <= 0){ l.tun = 0; kiFertig(l); l.warte = 2000 + Math.random() * 6000; } }
      const fr = l.ziel ? Math.floor(l.f / 160) % 2 : 0;
      objekte.push({ y: l.y, d: () => {
        const b = kind(fr, l.aus, l.hinten && l.ziel, l.zopf), bob = l.tun && Math.floor(t / 200) % 2 ? -1 : 0;
        R(g, Math.round(l.x - 5), Math.round(l.y), 10, 2, "rgba(0,0,0,.2)");
        g.drawImage(b, Math.round(l.x - 6), Math.round(l.y - 15 + bob));
        if (l.tun){ R(g, l.x + 5, l.y - 10 + (Math.floor(t / 150) % 2) * 2, 3, 2, "#84848e"); R(g, l.x + 6, l.y - 8, 1, 4, "#6a4228"); }
        if (l.ich){ const k = Math.floor(t / 300) % 2; R(g, l.x - 2, l.y - 22 - k, 5, 2, "#f0c040"); R(g, l.x - 1, l.y - 20 - k, 3, 1, "#f0c040"); R(g, l.x, l.y - 19 - k, 1, 1, "#f0c040"); }
      } });
    }
    objekte.sort((a, b) => a.y - b.y);
    for (const o of objekte){ o.d(); if (o.rauch) for (const r of o.rauch) if (Math.random() < dt / 260) teilchen.push({ x: r[0] + Math.random() * 2, y: r[1], vx: .004 + Math.random() * .006, vy: -.012, t: 1800, f: "rauch" }); }
    /* Teilchen: Rauch, Funken */
    teilchen = teilchen.filter(p => (p.t -= dt) > 0);
    for (const p of teilchen){ p.x += p.vx * dt; p.y += p.vy * dt; if (p.f === "rauch"){ const s = p.t > 1200 ? 2 : p.t > 600 ? 3 : 2; R(g, p.x, p.y, s, s, p.t > 900 ? "#d8d4cc" : "#b8b4ac"); } else { R(g, p.x, p.y, 1, 1, p.f); p.vy += .0002 * dt; } }
    zahlen = zahlen.filter(z => (z.t -= dt) > 0);
    for (const z of zahlen) if (z.f === "herz") herz(z.x, z.y - (1400 - z.t) / 50); else pixText(g, z.txt, Math.round(z.x - 4), Math.round(z.y - (1400 - z.t) / 60), z.f);
    /* Schmetterlinge, Vögel, Wolkenschatten */
    for (const s of schmetterlinge){ s.p += dt / 900; s.x += Math.cos(s.p) * .02 * dt; s.y += Math.sin(s.p * 1.7) * .012 * dt; if (s.x < 0) s.x = WW; if (s.x > WW) s.x = 0; const k = Math.floor(t / 120 + s.p) % 2; R(g, s.x, s.y, 1, 1, K); R(g, s.x - 1 - k, s.y - 1, 1 + k, 2, s.f); R(g, s.x + 1, s.y - 1, 1 + k, 2, s.f); }
    for (const w of wolken){ w.x += w.v * dt; if (w.x - w.r > WW) w.x = -w.r * 2; g.fillStyle = "rgba(20,40,30,.10)"; for (let yy = -w.r * .5; yy <= w.r * .5; yy += 2){ const ww = Math.sqrt(1 - (yy * yy) / (w.r * w.r * .25)) * w.r; g.fillRect(Math.round(w.x - ww), Math.round(w.y + yy), Math.round(ww * 2), 2); } }
    for (const v of voegel){ v.x += v.v * dt * .1; if (v.x > WW + 40) v.x = -60; const k = Math.floor(t / 180 + v.y) % 2; R(g, v.x, v.y, 1, 1, K); R(g, v.x - 2, v.y - k, 2, 1, K); R(g, v.x + 1, v.y - k, 2, 1, K); }
    /* Auswahl */
    if (hover){ g.strokeStyle = "rgba(255,248,192,.9)"; g.lineWidth = 1; g.strokeRect(hover.x * T + .5, hover.y * T + .5, (hover.w || 1) * T - 1, (hover.h || 1) * T - 1); }
    raf = requestAnimationFrame(zeichnen);
  }
  function herz(x, y){ x = Math.round(x); y = Math.round(y); R(g, x - 2, y, 2, 1, "#e04a5a"); R(g, x + 1, y, 2, 1, "#e04a5a"); R(g, x - 2, y + 1, 5, 1, "#e04a5a"); R(g, x - 1, y + 2, 3, 1, "#e04a5a"); R(g, x, y + 3, 1, 1, "#e04a5a"); }
  function pixPunkte(x, y){ for (let k = 0; k < 3; k++) R(g, Math.round(x + k * 2), Math.round(y), 1, 1, "#f8f0dc"); }
  function pixZ(x, y){ R(g, x, y, 3, 1, "#f8f0dc"); R(g, x + 1, y + 1, 1, 1, "#f8f0dc"); R(g, x, y + 2, 3, 1, "#f8f0dc"); }
  function fluegel(cx, cy, t){ const w = t / 900; for (let k = 0; k < 4; k++){ const a = w + k * Math.PI / 2, ex = cx + Math.cos(a) * 15, ey = cy + Math.sin(a) * 15; linie(g, cx, cy, ex, ey, "#5e3a22"); const nx = Math.cos(a + Math.PI / 2) * 3, ny = Math.sin(a + Math.PI / 2) * 3; for (let s = .35; s <= 1; s += .08) R(g, Math.round(cx + Math.cos(a) * 15 * s + nx * .5), Math.round(cy + Math.sin(a) * 15 * s + ny * .5), 2, 2, "#f8f0dc"); } R(g, cx - 1, cy - 1, 3, 3, K); }
  function rad(cx, cy, t){ kreis(g, cx, cy, 7, "#5e3a22"); kreis(g, cx, cy, 5, "#3f8fd0"); const w = t / 700; for (let k = 0; k < 4; k++){ linie(g, cx, cy, cx + Math.cos(w + k * 1.57) * 7, cy + Math.sin(w + k * 1.57) * 7, "#b07a44"); } if (Math.floor(t / 200) % 2) R(g, cx - 2, cy + 7, 4, 1, "#a8dcf8"); }
  function fahne(x, y, t){ R(g, x, y - 12, 1, 13, "#5a5a64"); const k = Math.floor(t / 250) % 2; for (let r = 0; r < 5; r++) R(g, x + 1, y - 12 + r, 6 + (r % 2 === k ? 1 : 0) - Math.abs(r - 2), 1, "#d83a2e"); }
  function platzLeer(p, t){
    const px = p.x * T, py = p.y * T, w = p.w * T, h = p.h * T;
    g.fillStyle = "rgba(120,80,40,.28)"; g.fillRect(px + 2, py + 2, w - 4, h - 4);
    for (let k = 0; k < w - 4; k += 4){ R(g, px + 2 + k, py + 2, 2, 1, "#f8f0dc"); R(g, px + 2 + k, py + h - 3, 2, 1, "#f8f0dc"); }
    for (let k = 0; k < h - 4; k += 4){ R(g, px + 2, py + 2 + k, 1, 2, "#f8f0dc"); R(g, px + w - 3, py + 2 + k, 1, 2, "#f8f0dc"); }
    /* Schild «Bauplatz» mit Hammer */
    const sx = px + w / 2 - 6, sy = py + h / 2 - 8, b = Math.floor(t / 600) % 2;
    R(g, sx + 5, sy + 8, 2, 8, "#6a4228"); R(g, sx - 1, sy - 1, 14, 11, K); R(g, sx, sy, 12, 9, "#e0c08a"); R(g, sx + 3, sy + 2 + b, 6, 2, "#84848e"); R(g, sx + 5, sy + 4 + b, 2, 4, "#8a5a32");
  }
  function baustelle(p, b, def, gx, gy, t){
    const need = kostenVon(def, b.stufe), ges = Object.values(need).reduce((a, v) => a + v, 0), hab = Object.keys(need).reduce((a, k) => a + Math.min(need[k], b.beitrag[k] || 0), 0), q = hab / ges;
    const info = gebaeudeBild(def, b.stufe, 0), hh = info.c.height, sicht = Math.max(4, Math.round(hh * q));
    R(g, gx + 1, gy + def.h * T - 4, def.w * T - 2, 4, "#8a5a32");
    g.save(); g.globalAlpha = .22; g.drawImage(info.c, gx + info.ox, gy + info.oy); g.globalAlpha = 1; g.drawImage(info.c, 0, hh - sicht, info.c.width, sicht, gx + info.ox, gy + info.oy + hh - sicht, info.c.width, sicht); g.restore();
    /* Gerüst */
    const top = gy + info.oy + hh - sicht - 4;
    for (let x = gx; x <= gx + def.w * T; x += 10) R(g, x, top, 1, gy + def.h * T - top, "#a8743f");
    for (let y = top; y < gy + def.h * T; y += 9) R(g, gx, y, def.w * T, 1, "#c8955a");
    /* Kiste und Fortschritt */
    R(g, gx - 6, gy + def.h * T - 8, 8, 7, K); R(g, gx - 5, gy + def.h * T - 7, 6, 5, "#b07a44");
    const bx = gx + 2, by = gy + def.h * T + 2, bw = def.w * T - 4;
    R(g, bx - 1, by - 1, bw + 2, 5, K); R(g, bx, by, bw, 3, "#5a4232"); R(g, bx, by, Math.round(bw * q), 3, "#f0c040"); if (Math.floor(t / 400) % 2) R(g, bx + Math.round(bw * q) - 1, by, 1, 3, "#fff8c0");
  }

  /* ================= Bedienung ================= */
  function tileAus(e){ const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / Z + cam.x, y = (e.clientY - r.top) / Z + cam.y; return [Math.floor(x / T), Math.floor(y / T), x, y]; }
  function wasDa(x, y){
    for (const p of PLAETZE){ if (p.land && S.land < p.land) continue; const b = S.bau[p.id], def = b && gebDef(b.id);
      if (x >= p.x && x < p.x + p.w && y >= p.y - (def ? 1 : 0) && y < p.y + p.h) return { art: "platz", p }; }
    const f = FELDER.find(f => f.x === x && f.y === y); if (f) return { art: "feld", f };
    if (WALD(x, y) || (y <= 4 && x <= 19)) return { art: "wald", x, y };
    if (STEINBRUCH(x, y) || (x >= 24 && y <= 5)) return { art: "stein", x, y };
    if (WEIDE(x, y)) return { art: "weide", x, y };
    if (x >= 23 && y >= 6 && S.land < 1) return { art: "land", x, y };
    if (x >= 10 && x <= 20 && y >= 3 && y <= 21 && !WEG(x, y)) return { art: "frei", x, y };
    return null;
  }
  function hinLaufen(px, py, danach){ const ich = leute.find(l => l.ich); ich.danach = danach; pfadZu(ich, px, py); if (!ich.ziel) danach && danach(); }

  function klickKarte(e){
    const [x, y, wx, wy] = tileAus(e);
    const nah = tiere.filter(a => a.art && Math.abs(a.x - wx) < 8 && wy < a.y + 3 && wy > a.y - 16).sort((a, b) => Math.abs(a.x - wx) - Math.abs(b.x - wx))[0];
    if (nah){ tierMenu(nah.u); return; }
    const w = wasDa(x, y);
    if (!w){ zu(); return; }
    if (w.art === "feld") feldMenu(w.f);
    else if (w.art === "wald") menu("Wald", `<p>Hier gibt es Holz für das ganze Dorf.</p>`, [{ t: "Holz hacken", sub: "1 Aufgabe = 3 Holz", go: () => arbeit(x * T + 8, 4 * T, () => { gib("holz", 3); }) }]);
    else if (w.art === "stein") menu("Steinbruch", `<p>Steine braucht ihr für Mauern, Brunnen und die Burg.</p>`, [{ t: "Steine klopfen", sub: "1 Aufgabe = 3 Steine", go: () => arbeit(26 * T, 5.5 * T, () => { gib("stein", 3); }) }]);
    else if (w.art === "weide") gehegeMenu("weide");
    else if (w.art === "land") menu("Wiese am Bach", `<p>Dieses Land gehört bald dem Dorf: ab <b>Level 5</b> mit 40 Holz und 20 Stein. Dort gibt es drei grosse Bauplätze.</p>`, [{ t: "Land kaufen", sub: "40 Holz, 20 Stein", nein: lv() < 5 ? "Erst ab Level 5" : ((S.lager.holz || 0) < 40 || (S.lager.stein || 0) < 20) && "Zu wenig im Lager", go: () => { S.lager.holz -= 40; S.lager.stein -= 20; S.land = 1; boden = bodenEbene(S.land); rand = null; log(S.ich, "hat die Wiese am Bach gekauft"); speichern(); zu(); oben(); } }]);
    else if (w.art === "platz") platzMenu(w.p);
    else if (w.art === "frei") dekoMenu(x, y);
  }

  function gib(k, n){ S.lager[k] = (S.lager[k] || 0) + n; const ich = leute.find(l => l.ich); zahl(ich.x, ich.y - 18, "+" + n, D().SACHEN[k].f); log(S.ich, `hat ${n} ${D().SACHEN[k].name} geholt`); }
  /* Eine Arbeit = hinlaufen + Aufgabe lösen. Richtig = es passiert, Punkte fürs Dorf. */
  function arbeit(px, py, tun, punkte = 5){
    zu();
    aufgabe(ok => {
      if (!ok) return;
      hinLaufen(px, py, () => { const ich = leute.find(l => l.ich); ich.tun = 900; setTimeout(() => { ich.tun = 0; tun(); S.xp += punkte; funken(ich.x, ich.y - 8, "#f0c040"); levelPruefen(); speichern(); oben(); }, 900); });
    });
  }
  let altLv = 0;
  function levelPruefen(){ const l = lv(); if (altLv && l > altLv) hinweis(`Level ${l}! Das Dorf wächst. Neue Sachen zum Bauen sind frei.`, true); altLv = l; }

  function feldMenu(f){
    const k = f.x + "," + f.y, st = S.felder[k];
    if (lv() < f.ab){ menu("Feld", `<p>Dieses Feld wird ab <b>Level ${f.ab}</b> frei.</p>`, []); return; }
    const px = f.x * T + 8, py = f.y * T + 4;
    if (!st || !st.c){
      if (st && st.unkraut){ menu("Feld voller Unkraut", `<p>Hier wächst nur Unkraut. Jätet es, dann kann man wieder säen.</p>`, [{ t: "Jäten", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { S.felder[k] = {}; log(S.ich, "hat ein Feld gejätet"); }) }]); return; }
      const liste = D().PFLANZEN.map(p => { const zu = lv() < p.lv; return `<button class="kh-saat${zu ? " zu" : ""}" data-saat="${p.id}" ${zu ? "disabled" : ""}><img src="${symbolUrl(p.id)}" alt=""><b>${E(D().SACHEN[p.id].name)}</b><small>${zu ? `ab Level ${p.lv}` : `${p.min * 3} Min, +${p.ertrag}`}</small></button>`; }).join("");
      menu("Was säen wir?", `<div class="kh-saaten">${liste}</div>`, []);
      ov.querySelectorAll("[data-saat]").forEach(b => b.onclick = () => { const c = b.dataset.saat; zu(); hinLaufen(px, py, () => { S.felder[k] = { c, t0: jetzt() }; log(S.ich, `hat ${D().SACHEN[c].name} gesät`); speichern(); }); });
      return;
    }
    const s = feldStufe(st), p = pflanzeDef(st.c), name = D().SACHEN[st.c].name;
    if (s >= 3) menu(name + " sind reif", `<p>Ernte für das ganze Dorf: <b>+${p.ertrag} ${E(name)}</b> ins Lager.</p>`, [{ t: "Ernten", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { gib(st.c, p.ertrag); S.felder[k] = { c: st.c, t0: jetzt() }; }) }]);
    else { const rest = Math.max(1, Math.ceil(((3 - s) * p.min * 60000 - ((jetzt() - st.t0) % (p.min * 60000))) / 60000));
      menu(name + " wachsen", `<p>Noch etwa <b>${rest} Min</b>. Giessen lässt sie sofort ein Stück wachsen.</p><div class="kh-wachs">${[0, 1, 2, 3].map(i => `<i class="${i <= s ? "an" : ""}"></i>`).join("")}</div>`, [{ t: "Giessen", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { st.giess = (st.giess || 0) + 1; st.nass = true; log(S.ich, `hat ${name} gegossen`); }) }]); }
  }

  function bedarfHtml(def, b){
    const need = kostenVon(def, b.stufe);
    return `<div class="kh-bedarf">${Object.entries(need).map(([k, v]) => { const h = Math.min(v, b.beitrag[k] || 0); return `<div class="kh-bz"><img src="${symbolUrl(k)}" alt=""><span>${E(D().SACHEN[k].name)}</span><span class="kh-bar"><i style="width:${Math.round(h / v * 100)}%"></i></span><b>${h}/${v}</b><small>Lager: ${S.lager[k] || 0}</small></div>`; }).join("")}</div>`;
  }
  function platzMenu(p, opt){
    const b = S.bau[p.id], cx = (p.x + p.w / 2) * T, cy = (p.y + p.h) * T + 6;
    if (!b){ bauKatalog(p); return; }
    const def = gebDef(b.id);
    if (b.fertig && def.geh && !opt){ gehegeMenu(p.id); return; }
    if (!b.fertig){
      const need = kostenVon(def, b.stufe), fehlt = Object.keys(need).filter(k => (b.beitrag[k] || 0) < need[k] && (S.lager[k] || 0) > 0);
      menu(`${def.name}${b.stufe > 1 ? ` · Stufe ${b.stufe}` : ""} wird gebaut`, `<p>Alle bringen Sachen aus dem Lager. Wer bringt, bekommt Baupunkte für die Rangliste.</p>${bedarfHtml(def, b)}`,
        [{ t: "Sachen bringen", sub: "1 Aufgabe = bis zu 5 Stück", nein: !fehlt.length && "Im Lager fehlt, was noch gebraucht wird", go: () => arbeit(cx, cy, () => {
          let n = 5; for (const k of Object.keys(need)){ const m = Math.min(n, need[k] - (b.beitrag[k] || 0), S.lager[k] || 0); if (m > 0){ b.beitrag[k] = (b.beitrag[k] || 0) + m; S.lager[k] -= m; n -= m; S.rang[S.ich] = (S.rang[S.ich] || 0) + m; } if (!n) break; }
          log(S.ich, `hat ${5 - n} Sachen zur ${def.name} gebracht`);
          if (Object.keys(need).every(k => (b.beitrag[k] || 0) >= need[k])){ b.fertig = true; b.glanz = 100; b.t = jetzt(); setTimeout(tiereNeu, 50); S.xp += 40 * b.stufe; S.rang[S.ich] += 10; log("Das Dorf", `hat ${def.name} fertig gebaut`); hinweis(`${def.name} ist fertig! Alle, die geholfen haben, bekommen 3 Sterne.`, true); for (let i = 0; i < 4; i++) funken(cx + (Math.random() - .5) * 30, cy - 20, "#f0c040"); }
        }, 6) }]);
      return;
    }
    const gl = glanz(b), naechst = b.stufe < MAXSTUFE ? kostenVon(def, b.stufe + 1) : null;
    const knopf = [];
    if (gl < 100) knopf.push({ t: "Putzen und flicken", sub: "1 Aufgabe = +35 Glanz", go: () => arbeit(cx, cy, () => { b.glanz = Math.min(100, gl + 35); b.t = jetzt(); S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; log(S.ich, `hat ${def.name} geputzt`); }) });
    const rez = { muehle: ["weizen", 3, "mehl", 1], baeckerei: ["mehl", 2, "brot", 1], kaeserei: ["milch", 3, "kaese", 1], schreinerei: ["holz", 3, "bretter", 2], bienenhaus: ["sonnenblume", 1, "honig", 2] }[def.id];
    if (rez) knopf.push({ t: `${D().SACHEN[rez[2]].name} machen`, sub: `${rez[1]} ${D().SACHEN[rez[0]].name} → ${rez[3]} ${D().SACHEN[rez[2]].name}`, nein: gl < 30 ? "Zu staubig: zuerst putzen" : (S.lager[rez[0]] || 0) < rez[1] && `Zu wenig ${D().SACHEN[rez[0]].name}`, go: () => arbeit(cx, cy, () => { S.lager[rez[0]] -= rez[1]; gib(rez[2], rez[3]); }) });
    if (naechst) knopf.push({ t: `Ausbauen auf Stufe ${b.stufe + 1}`, sub: Object.entries(naechst).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", "), nein: lv() < def.lv + b.stufe * 2 && `Erst ab Level ${def.lv + b.stufe * 2}`, go: () => { S.bau[p.id] = { id: def.id, stufe: b.stufe + 1, fertig: false, beitrag: {} }; log(S.ich, `hat den Ausbau von ${def.name} begonnen`); speichern(); zu(); } });
    menu(`${def.name} · Stufe ${b.stufe} von ${MAXSTUFE}`, `<p>${E(def.macht)}.${b.stufe > 1 ? ` Stufe ${b.stufe}: ${b.stufe}× so stark.` : ""}</p><div class="kh-wachs">${Array.from({ length: MAXSTUFE }, (_, i) => `<i class="${i < b.stufe ? "an" : ""}"></i>`).join("")}</div><div class="kh-glanz"><span>Glanz</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b></div>${gl < 60 ? `<p class="kh-warn">${gl < 30 ? "Ganz verstaubt! Es macht nichts mehr, bis jemand putzt." : "Es wird staubig. Wenn niemand hilft, verwahrlost es."}</p>` : ""}`, knopf);
  }
  /* ---------- Tiere: Gehege, Namen, streicheln, füttern ---------- */
  const LEHRER_HASH = "f68d7992d5807b58d635a4376baed4e1c307dd3572b402e93294d68f485693f7";   /* SHA-256 von Herrn Wetters Passwort (Pipo 17.12., gross/klein egal) */
  async function sha(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t).normalize("NFC").trim().toLowerCase())); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  const tierUrl = art => urlCache["ta" + art] ||= tierSprite(art, 0, false).toDataURL();
  function gehegeTyp(geh){ if (geh === "weide") return "weide"; const b = S.bau[geh]; return b ? gebDef(b.id).geh : null; }
  function gehegeMenu(geh){
    const typ = gehegeTyp(geh), info = D().GEHEGE[typ], b = S.bau[geh], liste = (S.tiere || []).filter(t => t.geh === geh);
    const platz = typ === "weide" ? 30 : info.platz + (b ? b.stufe - 1 : 0);
    const k = [{ t: "Neues Tier holen", sub: `${liste.length} von ${platz} Plätzen besetzt`, nein: liste.length >= platz && "Das Gehege ist voll. Ausbauen gibt mehr Platz.", go: () => tierKatalog(geh) }];
    if (typ === "weide") k.push({ t: "Milch, Eier und Wolle holen", sub: "2 Weizen + 1 Aufgabe", nein: (S.lager.weizen || 0) < 2 && "Zu wenig Weizen im Lager", go: () => arbeit(5 * T, 14.6 * T, () => { S.lager.weizen -= 2; gib("milch", 2); gib("eier", 3); gib("wolle", 1); }) });
    if (b) k.push({ t: "Gehege putzen und ausbauen", sub: `Stufe ${b.stufe} von ${MAXSTUFE}, Glanz ${glanz(b)} %`, go: () => platzMenu(PLAETZE.find(p => p.id === geh), 1) });
    menu(info.name, `<p>Tippe auf ein Tier. Wer einem Tier zuerst einen Namen gibt, wird sein <b>Götti oder Gotti</b>.</p><div class="kh-tiere">${liste.map(t => { const gl = tierGlueck(t); return `<button class="kh-tier" data-tier="${t.u}"><img src="${tierUrl(t.art)}" alt=""><b>${E(t.name || "ohne Namen")}</b><small>${E(tierArt(t.art).name)}</small><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span></button>`; }).join("") || "<p>Noch keine Tiere.</p>"}</div>`, k, true);
    ov.querySelectorAll("[data-tier]").forEach(x => x.onclick = () => tierMenu(x.dataset.tier));
  }
  function tierKatalog(geh){
    const typ = gehegeTyp(geh), l = lv();
    const arten = D().TIERARTEN.filter(a => a.geh === typ);
    const kosten = a => ({ [a.futter]: 6, holz: 4 + Math.round(a.lv / 2) });
    menu("Welches Tier holen wir?", `<p>${arten.length} Tiere passen in dieses Gehege. Insgesamt gibt es ${D().TIERARTEN.length} Tiere.</p><div class="kh-gebs">${arten.map(a => { const zu = l < a.lv, ko = kosten(a), ok = Object.entries(ko).every(([k, v]) => (S.lager[k] || 0) >= v);
      return `<button class="kh-geb kh-deko${zu || !ok ? " zu" : ""}" data-art="${a.id}" ${zu || !ok ? "disabled" : ""}><img src="${tierUrl(a.id)}" alt=""><b>${E(a.name)}</b><small>${zu ? `ab Level ${a.lv}` : !ok ? "zu wenig im Lager" : "1 Aufgabe"}</small><span class="kh-kost">${Object.entries(ko).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`; }).join("")}</div>`, [], true);
    ov.querySelectorAll("[data-art]").forEach(x => x.onclick = () => { const a = tierArt(x.dataset.art), ko = kosten(a); const r = bereich(geh) || [0, 0, 0, 0];
      arbeit(r[0] + r[2] / 2, r[1] + r[3], () => { for (const [k, v] of Object.entries(ko)) S.lager[k] -= v; const u = "t" + Date.now().toString(36); S.tiere.push({ u, art: a.id, geh, name: "", pate: "", glueck: 70, t: jetzt() }); S.rang[S.ich] = (S.rang[S.ich] || 0) + 5; log(S.ich, `hat ein neues Tier geholt: ${a.name}`); tiereNeu(); setTimeout(() => tierMenu(u), 400); }, 8); });
  }
  let gestreichelt = {};
  function tierMenu(u){
    const t = (S.tiere || []).find(t => t.u === u); if (!t) return;
    const a = tierArt(t.art), gl = tierGlueck(t), futter = D().SACHEN[a.futter], walker = tiere.find(x => x.u === u);
    const nameHtml = t.name
      ? `<div class="kh-tname"><b>${E(t.name)}</b><span>Götti/Gotti: ${E(t.pate === S.ich ? "du" : t.pate)}</span><button class="kh-link" data-act="umbenennen">Name ändern (Passwort von Herrn Wetter)</button></div>`
      : `<div class="kh-tname neu"><span>Dieses Tier hat noch keinen Namen. Gib ihm einen, dann bist du sein Götti oder Gotti. Das geht nur einmal!</span><div class="kh-nein"><input maxlength="14" placeholder="Name" aria-label="Name des Tiers"><button class="kh-knopf klein" data-act="taufen"><b>Namen geben</b></button></div></div>`;
    menu(a.name, `<div class="kh-tkopf"><img src="${tierUrl(t.art)}" alt=""><div>${nameHtml}<div class="kh-glanz"><span>Glück</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b></div>
      <p class="kh-klein">Lieblingsfutter: <img src="${symbolUrl(a.futter)}" alt="" class="kh-mini"> ${E(futter.name)}.${gl < 30 ? " <b class=\"kh-warn\">Ist traurig und hungrig!</b>" : ""}</p></div></div><div class="kh-umb" hidden></div>`,
      [{ t: "Streicheln", sub: gestreichelt[u] > jetzt() ? "Es hat gerade genug gestreichelt" : "+5 Glück", nein: gestreichelt[u] > jetzt() && "Gleich wieder", go: () => { gestreichelt[u] = jetzt() + 20000; t.glueck = Math.min(100, tierGlueck(t) + 5); t.t = jetzt(); if (walker){ for (let k = 0; k < 6; k++) setTimeout(() => zahlen.push({ x: walker.x - 4 + Math.random() * 8, y: walker.y - 14, txt: "", f: "herz", t: 1400 }), k * 160); walker.ziel = null; walker.warte = 2500; } speichern(); tierMenu(u); } },
       { t: "Füttern", sub: `1 ${futter.name} + 1 Aufgabe = +35 Glück`, nein: (S.lager[a.futter] || 0) < 1 && `Kein ${futter.name} im Lager`, go: () => arbeit(walker ? walker.x : 0, walker ? walker.y + 6 : 0, () => { S.lager[a.futter] -= 1; t.glueck = Math.min(100, tierGlueck(t) + 35); t.t = jetzt(); S.rang[S.ich] = (S.rang[S.ich] || 0) + 1; log(S.ich, `hat ${t.name || a.name} gefüttert`); if (walker) funken(walker.x, walker.y - 10, "#e04a5a"); }, 4) }]);
    const m = ov.querySelector(".kh-menu");
    const taufe = m.querySelector("[data-act=taufen]");
    if (taufe) taufe.onclick = () => { const n = sauber(m.querySelector(".kh-nein input").value); if (!n) return; t.name = n; t.pate = S.ich; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; log(S.ich, `hat ${a.name} «${n}» getauft`); speichern(); tierMenu(u); };
    const umb = m.querySelector("[data-act=umbenennen]");
    if (umb) umb.onclick = () => { const box = m.querySelector(".kh-umb"); box.hidden = false;
      box.innerHTML = `<p>Nur Herr Wetter kann den Namen ändern.</p><div class="kh-nein"><input type="password" placeholder="Passwort" aria-label="Passwort"><input maxlength="14" placeholder="Neuer Name" aria-label="Neuer Name" value="${E(t.name)}"><button class="kh-knopf klein"><b>Ändern</b></button></div><p class="kh-warn" hidden></p>`;
      box.querySelector("button").onclick = async () => { const [pw, nn] = box.querySelectorAll("input"), w = box.querySelector(".kh-warn");
        if (!LEHRER_HASH || (await sha(pw.value)) !== LEHRER_HASH){ w.hidden = false; w.textContent = LEHRER_HASH ? "Falsches Passwort." : "Das Passwort ist im Entwurf noch nicht eingerichtet."; return; }
        const n = sauber(nn.value); if (n){ t.name = n; log("Herr Wetter", `hat ein Tier in «${n}» umbenannt`); speichern(); tierMenu(u); } }; };
  }
  const sauber = n => String(n || "").replace(/[<>"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);

  function bauKatalog(p){
    const l = lv();
    const liste = D().GEBAEUDE.map(d => {
      const passt = d.w <= p.w && d.h <= p.h, zu = l < d.lv, schon = Object.values(S.bau).some(b => b.id === d.id);
      const nicht = zu ? `ab Level ${d.lv}` : !passt ? "Platz zu klein" : schon ? "schon gebaut" : "";
      return `<button class="kh-geb${nicht ? " zu" : ""}" data-geb="${d.id}" ${nicht ? "disabled" : ""}><img src="${gebUrl(d)}" alt=""><b>${E(d.name)}</b><small>${nicht || E(d.macht)}</small>${d.geh ? `<span class="kh-zoo">Zoo</span>` : ""}<span class="kh-kost">${Object.entries(d.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`;
    }).join("");
    menu("Was baut die Klasse hier?", `<p>Bauplatz ${p.w} × ${p.h}. Wenn ihr etwas auswählt, können alle Kinder dafür Sachen bringen.</p><div class="kh-gebs">${liste}</div>`, [], true);
    ov.querySelectorAll("[data-geb]").forEach(b => b.onclick = () => { S.bau[p.id] = { id: b.dataset.geb, stufe: 1, fertig: false, beitrag: {} }; log(S.ich, `hat den Bau von ${gebDef(b.dataset.geb).name} begonnen`); speichern(); zu(); platzMenu(p); });
  }
  function dekoMenu(x, y){
    if (S.deko.some(d => d.x === x && d.y === y)){ menu("Deko", `<p>Hier steht schon etwas.</p>`, [{ t: "Wegräumen", sub: "Sachen kommen nicht zurück", go: () => { S.deko = S.deko.filter(d => !(d.x === x && d.y === y)); speichern(); zu(); } }]); return; }
    const l = lv();
    const liste = D().DEKO.map(d => { const zu = l < d.lv, ok = Object.entries(d.kosten).every(([k, v]) => (S.lager[k] || 0) >= v);
      return `<button class="kh-geb kh-deko${zu || !ok ? " zu" : ""}" data-deko="${d.id}" ${zu || !ok ? "disabled" : ""}><img src="${dekoUrl(d.id)}" alt=""><b>${E(d.name)}</b><small>${zu ? `ab Level ${d.lv}` : !ok ? "zu wenig im Lager" : ""}</small><span class="kh-kost">${Object.entries(d.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`; }).join("");
    menu("Dorf schmücken", `<div class="kh-gebs">${liste}</div>`, [], true);
    ov.querySelectorAll("[data-deko]").forEach(b => b.onclick = () => { const d = D().DEKO.find(d => d.id === b.dataset.deko); for (const [k, v] of Object.entries(d.kosten)) S.lager[k] -= v; S.deko.push({ id: d.id, x, y }); S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; S.xp += 3; log(S.ich, `hat ${d.name} aufgestellt`); speichern(); zu(); oben(); funken(x * T + 8, y * T, "#f0c040"); });
  }

  /* ================= Fenster ================= */
  function menu(titel, html, knoepfe, breit){
    const m = ov.querySelector(".kh-menu");
    m.className = "kh-menu" + (breit ? " breit" : ""); m.hidden = false;
    m.innerHTML = `<div class="kh-mk"><b>${E(titel)}</b><button class="kh-x" data-act="zu" aria-label="Schliessen">×</button></div><div class="kh-mi">${html}</div>${knoepfe.length ? `<div class="kh-mknoepfe">${knoepfe.map((k, i) => `<button class="kh-knopf" data-k="${i}" ${k.nein ? "disabled" : ""}><b>${E(k.t)}</b><small>${E(k.nein || k.sub || "")}</small></button>`).join("")}</div>` : ""}`;
    knoepfe.forEach((k, i) => { const b = m.querySelector(`[data-k="${i}"]`); if (b) b.onclick = k.go; });
  }
  function zu(){ const m = ov && ov.querySelector(".kh-menu"); if (m){ m.hidden = true; m.innerHTML = ""; } }
  function hinweis(t, gross){ const h = document.createElement("div"); h.className = "kh-hinweis" + (gross ? " gross" : ""); h.innerHTML = `<img src="${eselUrl()}" alt=""><span>${E(t)}</span>`; ov.appendChild(h); setTimeout(() => h.remove(), gross ? 4200 : 2600); }

  /* Aufgaben: Mathe (Kopfrechnen, wie die Übungsprüfungen) oder Deutsch (Wörter aus dem Biber-Sprung) */
  function aufgabe(fertig){
    const a = ov.querySelector(".kh-aufgabe"); a.hidden = false;
    if (S.fach === "deutsch" && window.BIBER_WOERTER){
      const st = ["s1", "s2"][Math.floor(Math.random() * 2)], th = Object.keys(window.BIBER_WOERTER[st]), thema = th[Math.floor(Math.random() * th.length)], w = window.BIBER_WOERTER[st][thema], wort = w[Math.floor(Math.random() * w.length)].split("|");
      const opt = thema.split(" oder ");
      a.innerHTML = `<div class="kh-ak"><div class="kh-at">Deutsch · ${E(thema)}</div><div class="kh-wort">${E(wort[0])}<span class="kh-luecke">?</span>${E(wort[2] || "")}</div><div class="kh-wahl">${opt.map(o => `<button data-o="${E(o)}">${E(o)}</button>`).join("")}</div><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
      a.querySelectorAll("[data-o]").forEach(b => b.onclick = () => ende(b.dataset.o === wort[1], wort[0] + wort[1] + (wort[2] || "")));
    } else {
      const k = window.KopfAufgaben ? window.KopfAufgaben.neu("gemischt", 1) : { f: "6 · 7", a: 42 };
      a.innerHTML = `<div class="kh-ak"><div class="kh-at">Mathe · Kopfrechnen</div><div class="kh-wort">${E(k.f)} = <input inputmode="numeric" autocomplete="off" aria-label="Antwort" class="kh-ein"></div><button class="kh-los" data-act="pruefen">Fertig</button><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
      const ein = a.querySelector("input"); setTimeout(() => ein.focus(), 30);
      const go = () => ende(window.KopfAufgaben ? window.KopfAufgaben.richtig(ein.value, k.a) : +ein.value === k.a, `${k.f} = ${k.a}`);
      ein.onkeydown = e => { if (e.key === "Enter") go(); }; a.querySelector("[data-act=pruefen]").onclick = go;
    }
    a.querySelector("[data-act=abbrechen]").onclick = () => { a.hidden = true; fertig(false); };
    function ende(ok, loesung){
      a.innerHTML = `<div class="kh-ak ${ok ? "ok" : "falsch"}"><div class="kh-at">${ok ? "Richtig!" : "Leider falsch"}</div><div class="kh-wort klein">${E(loesung)}</div>${ok ? "" : `<p>Probier es gleich nochmals mit einer neuen Aufgabe.</p>`}<button class="kh-los" data-act="weiter">${ok ? "Los an die Arbeit" : "Neue Aufgabe"}</button></div>`;
      a.querySelector("[data-act=weiter]").onclick = () => { a.hidden = true; if (ok) fertig(true); else aufgabe(fertig); };
    }
  }

  /* Kleine Bilder (Symbole) für Lager, Kosten und Katalog */
  const urlCache = {};
  function symbolUrl(k){
    return urlCache["s" + k] ||= (() => {
      const [c, gg] = leinwand(12, 12), f = (D().SACHEN[k] || {}).f || "#ccc";
      if (k === "holz"){ R(gg, 1, 4, 10, 4, "#8a5a32"); R(gg, 1, 4, 10, 1, "#b07a44"); R(gg, 9, 4, 2, 4, "#e0c08a"); R(gg, 2, 8, 9, 3, "#6a4228"); R(gg, 9, 8, 2, 3, "#e0c08a"); }
      else if (k === "stein"){ oval(gg, 6, 7, 5, 3, "#7e7e88"); oval(gg, 5, 6, 3, 2, "#a4a4ae"); }
      else if (k === "eier"){ oval(gg, 4, 7, 2, 3, "#f8f0dc"); oval(gg, 8, 7, 2, 3, "#e8d8b8"); }
      else if (k === "milch"){ R(gg, 3, 3, 6, 8, "#f8f8f8"); R(gg, 4, 1, 4, 2, "#d8d8d8"); R(gg, 3, 6, 6, 2, "#5070a4"); }
      else if (k === "wolle"){ kreis(gg, 6, 6, 4, "#efe8dc"); linie(gg, 3, 5, 9, 7, "#c8bca8"); }
      else if (k === "honig"){ R(gg, 3, 4, 6, 7, "#f0a820"); R(gg, 3, 2, 6, 2, "#8a5a32"); R(gg, 4, 5, 1, 3, "#f8d060"); }
      else if (k === "mehl"){ R(gg, 3, 3, 6, 8, "#f0ead8"); R(gg, 4, 2, 4, 1, "#c8bca8"); R(gg, 4, 6, 4, 2, "#e0b030"); }
      else if (k === "brot"){ oval(gg, 6, 7, 5, 3, "#c8853a"); R(gg, 3, 6, 6, 1, "#e8a858"); }
      else if (k === "kaese"){ R(gg, 2, 5, 9, 5, "#f8d050"); R(gg, 2, 4, 6, 1, "#f8e080"); R(gg, 5, 7, 1, 1, "#c89820"); }
      else if (k === "bretter"){ R(gg, 1, 3, 10, 2, "#c8955a"); R(gg, 1, 6, 10, 2, "#b07a44"); R(gg, 1, 9, 10, 2, "#c8955a"); }
      else { pflanze(gg, k, 3, 4, 9, false); }
      return umriss(c).toDataURL();
    })();
  }
  function gebUrl(d){ return urlCache["g" + d.id] ||= gebaeudeBild(d, 1, 0).c.toDataURL(); }
  function dekoUrl(id){ return urlCache["d" + id] ||= dekoBild(id).toDataURL(); }
  function eselUrl(){ return urlCache.esel ||= eselBild().toDataURL(); }
  function kindUrl(aus, zopf){ return urlCache["k" + JSON.stringify(aus) + zopf] ||= kind(0, aus, false, zopf).toDataURL(); }

  function oben(){
    if (!ov) return;
    const l = lv(), a = D().xpFuer(l), b = D().xpFuer(l + 1), q = l >= D().LEVEL ? 100 : Math.round((S.xp - a) / (b - a) * 100), gl = dorfGlanz();
    ov.querySelector(".kh-lv").innerHTML = `<span class="kh-lvz">${l}</span><span class="kh-lvt"><b>Dorf-Level ${l}</b><span class="kh-bar"><i style="width:${q}%"></i></span></span>`;
    ov.querySelector(".kh-gl").innerHTML = `<span>Dorfglanz</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b>`;
    const fach = ov.querySelector(".kh-fach"); fach.innerHTML = `<button class="${S.fach !== "deutsch" ? "an" : ""}" data-fach="mathe">Mathe</button><button class="${S.fach === "deutsch" ? "an" : ""}" data-fach="deutsch">Deutsch</button>`;
    const buch = ov.querySelector(".kh-buch"); buch.innerHTML = S.log.slice(0, 4).map(e => `<div><b>${E(e.n)}</b> ${E(e.w)}</div>`).join("");
  }
  function panel(art){
    if (art === "lager"){
      const sachen = Object.keys(D().SACHEN).filter(k => S.lager[k] > 0);
      menu("Lager der Klasse", `<p>Alles, was ihr geerntet und gemacht habt. Es gehört allen.</p><div class="kh-lager">${sachen.map(k => `<div><img src="${symbolUrl(k)}" alt=""><b>${S.lager[k]}</b><span>${E(D().SACHEN[k].name)}</span></div>`).join("") || "<p>Noch leer.</p>"}</div>`, [], true);
    }
    if (art === "rang"){
      const r = Object.entries(S.rang).sort((a, b) => b[1] - a[1]);
      const aus = n => (KLASSE.find(k => k.n === n) || { aus: ICH_AUS }).aus, zopf = n => (KLASSE.find(k => k.n === n) || {}).zopf;
      menu("Baumeister-Rangliste", `<p>Wer am meisten am Dorf gebaut hat: gebrachte Sachen, Deko, Putzen und fertige Gebäude.</p><ol class="kh-rang">${r.map(([n, p], i) => `<li class="${n === S.ich ? "ich" : ""}"><span class="kh-platz p${i + 1}">${i + 1}</span><img src="${kindUrl(aus(n), zopf(n))}" alt=""><b>${E(n === S.ich ? "Du" : n)}</b><span>${p} Baupunkte</span></li>`).join("")}</ol>`, [], true);
    }
    if (art === "bauen"){
      const frei = PLAETZE.filter(p => !(p.land && S.land < p.land) && !S.bau[p.id]).length, l = lv();
      const naechste = D().GEBAEUDE.filter(d => d.lv > l).slice(0, 4).map(d => `<div class="kh-bald"><img src="${gebUrl(d)}" alt=""><b>${E(d.name)}</b><small>Level ${d.lv}</small></div>`).join("");
      menu("Bauen", `<p>Tippe auf einen <b>Bauplatz</b> (Schild mit Hammer), um ein Gebäude zu wählen, oder auf freie Wiese im Dorf für Deko. Freie Bauplätze: <b>${frei}</b>.</p><p><b>${D().GEBAEUDE.length} Gebäude</b> mit je 10 Stufen (davon ${D().GEBAEUDE.filter(g => g.geh).length} Zoo-Gehege für ${D().TIERARTEN.length} Tiere), <b>${D().DEKO.length} Deko-Sachen</b>, ${D().PFLANZEN.length} Pflanzen und ${D().ERWEITERUNG.length} Landstücke bis Level ${D().LEVEL}.</p><div class="kh-titel2">Bald frei</div><div class="kh-balds">${naechste}</div>`, [], true);
    }
  }

  /* ================= Öffnen / Schliessen ================= */
  function groesse(){
    const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight;
    Z = Math.max(2, Math.floor(Math.min(w / WW, h / WH) + .15));
    if (w / Z > WW + 40 && h / Z > WH) Z = Math.max(1, Math.floor(Math.min(w / WW, h / WH)));
    cv.width = Math.ceil(w / Z); cv.height = Math.ceil(h / Z); cv.style.width = cv.width * Z + "px"; cv.style.height = cv.height * Z + "px";
    g.imageSmoothingEnabled = false; if (!cam.gesetzt){ cam.x = 15 * T - cv.width / 2; cam.y = 9 * T - cv.height / 2; cam.gesetzt = 1; } kamera(0, 0);
  }
  function kamera(dx, dy){
    const mx = WW - cv.width, my = WH - cv.height;
    cam.x = mx > 0 ? Math.max(0, Math.min(mx, cam.x + dx)) : mx / 2; cam.y = my > 0 ? Math.max(0, Math.min(my, cam.y + dy)) : my / 2;
  }
  function open(opt = {}){
    if (ov) return;
    S = laden(); altLv = lv();
    ov = document.createElement("div"); ov.className = "kh"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Klassenhof Sonnenbühl");
    ov.innerHTML = `<div class="kh-kopf"><button class="kh-zu" data-act="schliessen">‹ Zurück</button><b class="kh-name">Klassenhof Sonnenbühl</b><div class="kh-lv"></div><div class="kh-gl"></div><div class="kh-fach" role="group" aria-label="Fach"></div></div>
      <div class="kh-welt"><canvas></canvas><div class="kh-buch" aria-live="polite"></div><div class="kh-menu" hidden></div><div class="kh-aufgabe" hidden></div></div>
      <div class="kh-leiste"><button data-p="bauen"><i class="kh-ic ic-bauen"></i>Bauen</button><button data-p="lager"><i class="kh-ic ic-lager"></i>Lager</button><button data-p="rang"><i class="kh-ic ic-rang"></i>Rangliste</button></div>`;
    document.body.appendChild(ov); document.body.classList.add("kh-offen");
    cv = ov.querySelector("canvas"); g = cv.getContext("2d");
    boden = bodenEbene(S.land); neueLeute(); groesse(); oben();
    /* Symbole der Leiste als Pixelbilder */
    ov.querySelector(".ic-bauen").style.backgroundImage = `url(${symbolUrl("bretter")})`; ov.querySelector(".ic-lager").style.backgroundImage = `url(${symbolUrl("weizen")})`; ov.querySelector(".ic-rang").style.backgroundImage = `url(${pokalUrl()})`;
    ov.addEventListener("click", e => {
      const a = e.target.closest("[data-act]"), p = e.target.closest("[data-p]"), f = e.target.closest("[data-fach]");
      if (a && a.dataset.act === "schliessen") close(); else if (a && a.dataset.act === "zu") zu();
      if (p) panel(p.dataset.p);
      if (f){ S.fach = f.dataset.fach; speichern(); oben(); }
    });
    /* Ziehen = Karte verschieben (Handy), Tippen = auswählen */
    let start = null, bewegt = false;
    cv.addEventListener("pointerdown", e => { start = [e.clientX, e.clientY]; bewegt = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => {
      if (start){ const dx = e.clientX - start[0], dy = e.clientY - start[1]; if (bewegt || Math.hypot(dx, dy) > 6){ bewegt = true; kamera(-dx / Z, -dy / Z); start = [e.clientX, e.clientY]; } return; }
      const [x, y] = tileAus(e), w = wasDa(x, y); hover = w ? (w.art === "platz" ? { x: w.p.x, y: w.p.y, w: w.p.w, h: w.p.h } : { x, y }) : null; cv.style.cursor = w ? "pointer" : "default";
    });
    cv.addEventListener("pointerup", e => { if (start && !bewegt) klickKarte(e); start = null; });
    addEventListener("resize", groesse);
    raf = requestAnimationFrame(zeichnen);
    if (!localStorage.getItem(KEY)) setTimeout(() => hinweis("Hoi! Ich bin Esel Fridolin. Das ist euer gemeinsamer Hof: alle aus der Klasse arbeiten hier zusammen.", true), 500);
    speichern();
    opt.vorher && opt.vorher(ov, () => {});
  }
  function pokalUrl(){ return urlCache.pokal ||= (() => { const [c, gg] = leinwand(12, 12); R(gg, 2, 1, 8, 5, "#f0c040"); R(gg, 3, 1, 2, 3, "#f8e080"); R(gg, 0, 2, 2, 3, "#f0c040"); R(gg, 10, 2, 2, 3, "#f0c040"); R(gg, 5, 6, 2, 3, "#d8a020"); R(gg, 3, 9, 6, 2, "#8a5a32"); return umriss(c).toDataURL(); })(); }
  function close(){ if (!ov) return; cancelAnimationFrame(raf); removeEventListener("resize", groesse); ov.remove(); ov = null; document.body.classList.remove("kh-offen"); document.dispatchEvent(new CustomEvent("hof-zu")); }
  function bild(){ return `<img src="${(() => { const [c, gg] = leinwand(64, 48); R(gg, 0, 0, 64, 48, "#5aa843"); const d = gebaeudeBild(D().GEBAEUDE[0], 2, 0); gg.drawImage(d.c, 8, -2); return c.toDataURL(); })()}" alt="" style="width:100%;height:100%;image-rendering:pixelated;object-fit:cover">`; }
  /* Für die Vorschau: Zeit vorspulen (Felder wachsen) */
  window.KlassenHof = { open, close, offen: () => !!ov, bild, _S: () => S, _T: () => tiere, _tier: id => tierSprite(id, 0, false).toDataURL(), _vor: min => { for (const f of Object.values(S.felder)) if (f.t0) f.t0 -= min * 60000; speichern(); } };
})();
