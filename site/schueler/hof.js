/* Klassenhof Sonnweid (Pipo 17.12.2026): gemeinsames Klassen-Bauernhofspiel im Schülerbereich.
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
  /* Pipo 18.12.: «den Anfang in der Mitte, also den Dorfkern» → die Karte wächst nach Westen (x < 0) und Norden (y < 0), der Dorfkern bleibt bei x 0–48, y 0–60 und liegt so in der Mitte */
  const T = 16, XA = -28, YA = -37, MW = 50, MH = 72, WW = (MW - XA) * T, WH = (MH - YA) * T, X0 = XA * T, Y0 = YA * T;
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
  const cache = new Map(); const einmal = (k, f) => { if (!cache.has(k)){ const v = f(); if (v && v.getContext && /^(baum|busch)/.test(k)) v._wind = k[1] === "a" ? 1 : .6; cache.set(k, v); } return cache.get(k); };   /* _wind: Bäume und Büsche wiegen sich (Pipo 18.12.) */

  /* ================= Figuren ================= */
  const KIND = [
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kbk.", ".kkk..kkk."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", "..kppppk..", "..kpkkpk..", "..kbkkbk..", "..kkkkkk.."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", "ksttttttk.", ".kttttttsk", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kkk.", ".kkk......"],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khsssshk.", ".kskssksk.", ".kssssssk.", "..kttttk..", ".kttttttk.", ".kttttttsk", "ksttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kkk..kbk.", "......kkk."]
  ];
  const KIND_HINTEN = [
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kbk.", ".kkk..kkk."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", "ksttttttsk", ".kttttttk.", ".kppppppk.", "..kppppk..", "..kpkkpk..", "..kbkkbk..", "..kkkkkk.."],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", "ksttttttk.", ".kttttttsk", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kbk..kkk.", ".kkk......"],
    ["...kkkk...", "..khhhhk..", ".khhhhhhk.", ".khhhhhhk.", ".khhhhhhk.", ".kkhhhhkk.", "..kttttk..", ".kttttttk.", ".kttttttsk", "ksttttttk.", ".kppppppk.", ".kppkkppk.", ".kpk..kpk.", ".kkk..kbk.", "......kkk."]
  ];
  /* Pipo 18.12.: «beim Avatar noch mehr Dinge, die man auswählen kann» → Frisur, Gesicht, Muster, Umhang/Rucksack, Ding in der Hand, Schuhe, mehr Hüte */
  const HUETE = ["ohne", "Mütze", "Kappe", "Strohhut", "Kochmütze", "Zylinder", "Krone", "Bauhelm", "Stirnband", "Cowboyhut", "Blumenkranz", "Kopfhörer", "Hasenohren", "Piratentuch"];
  const FRISUREN = ["kurz", "Stacheln", "lang", "Locken", "Dutt"];   /* Pipo 18.12.: «Seitenscheitel kann raus» */
  const GESICHTER = ["normal", "Brille", "Sonnenbrille", "Sommersprossen", "rote Backen", "Pflaster"];
  const MUSTER = ["uni", "Streifen", "Stern", "Latzhose", "Herz", "Knöpfe"];
  const RUECKEN = ["nichts", "Schal", "Rucksack", "Umhang", "Halstuch", "Flügel"];
  const HAND = ["nichts", "Giesskanne", "Schaufel", "Blume", "Korb", "Buch", "Angel", "Ball"];
  /* Pipo 18.12.: schönere Laufbewegung mit 4 Bildern (Schritt links, Mitte, Schritt rechts, Mitte) */
  const lauf = f => [2, 1, 3, 1][Math.floor(f / 110) % 4];
  function kind(f, aus, hinten, zopf){
    zopf = zopf || aus.zopf; const hut = aus.hut || 0, hf = aus.hf || "#d83a2e";
    return einmal(`kind${f}${hinten}${zopf}${JSON.stringify(aus)}`, () => {
      const [c, g] = leinwand(14, 17), fr = aus.fr >= 5 ? 0 : aus.fr || 0, ge = aus.ge || 0, mu = aus.mu || 0, ru = aus.ru || 0, ha = aus.ha || 0, zf = aus.zf || "#f0c040";
      /* hinter dem Körper: Umhang, Flügel, Rucksack (von hinten sichtbar) */
      if (ru === 3){ R(g, 2, 8, 8, 1, zf); R(g, 1, 9, 10, 6, zf); R(g, 1, 14, 10, 1, K); }
      if (ru === 5){ R(g, 0, 8, 2, 4, "#f8f8f8"); R(g, 10, 8, 2, 4, "#f8f8f8"); R(g, 0, 12, 1, 1, "#d8e0e8"); R(g, 11, 12, 1, 1, "#d8e0e8"); }
      if (fr === 2){ R(g, 2, 4, 1, 6, aus.h); R(g, 9, 4, 1, 6, aus.h); R(g, 1, 4, 1, 6, K); R(g, 10, 4, 1, 6, K); }
      g.drawImage(spr((hinten ? KIND_HINTEN : KIND)[f], { k: K, h: aus.h, s: aus.s, t: aus.t, p: aus.p, b: aus.b || "#3a2a22" }, false), 1, 2);
      /* Frisur */
      if (fr === 1){ for (const x of [3, 5, 7]) { R(g, x, 1, 1, 1, K); R(g, x + 1, 1, 1, 1, aus.h); } R(g, 4, 0, 1, 1, K); R(g, 6, 0, 1, 1, K); }
      if (fr === 3){ for (const x of [2, 4, 6, 8]) R(g, x, 2, 2, 2, aus.h); R(g, 2, 4, 1, 2, aus.h); R(g, 9, 4, 1, 2, aus.h); }
      if (fr === 4){ R(g, 5, 0, 3, 2, aus.h); R(g, 5, 0, 3, 1, K); }
      if (fr === 5 && !hinten){ R(g, 3, 4, 4, 1, aus.h); }
      if (zopf){ R(g, 10, 5, 1, 4, K); R(g, 11, 6, 1, 3, K); R(g, 10, 6, 1, 2, aus.h); }
      /* Gesicht (nur von vorne) */
      if (!hinten){
        if (ge === 1){ R(g, 3, 5, 2, 1, K); R(g, 7, 5, 2, 1, K); R(g, 5, 6, 2, 1, K); R(g, 3, 6, 1, 1, "#9ad0f0"); R(g, 8, 6, 1, 1, "#9ad0f0"); }
        if (ge === 2){ R(g, 3, 5, 6, 1, K); R(g, 3, 6, 2, 1, "#1a1a2a"); R(g, 7, 6, 2, 1, "#1a1a2a"); }
        if (ge === 3){ for (const x of [3, 4, 7, 8]) R(g, x, 7, 1, 1, x % 2 ? "#b07050" : "#c89070"); }
        if (ge === 4){ R(g, 3, 7, 1, 1, "#f08a8a"); R(g, 8, 7, 1, 1, "#f08a8a"); }
        if (ge === 5){ R(g, 6, 7, 2, 1, "#f0d8b0"); }
      }
      /* Muster auf dem Pulli (Zeilen 8–11) */
      const hell = "#f8f8f8";
      if (mu === 1){ R(g, 3, 9, 6, 1, hell); R(g, 3, 11, 6, 1, hell); }
      if (mu === 2 && !hinten){ R(g, 5, 9, 2, 2, "#f0c040"); R(g, 4, 10, 4, 1, "#f0c040"); }
      if (mu === 3){ R(g, 3, 8, 1, 4, aus.p); R(g, 8, 8, 1, 4, aus.p); R(g, 3, 10, 6, 2, aus.p); }
      if (mu === 4 && !hinten){ R(g, 4, 9, 1, 1, "#e0405a"); R(g, 6, 9, 1, 1, "#e0405a"); R(g, 4, 10, 3, 1, "#e0405a"); R(g, 5, 11, 1, 1, "#e0405a"); }
      if (mu === 5 && !hinten){ for (const y of [9, 10, 11]) R(g, 5, y, 1, 1, K); }
      /* vorne: Schal, Halstuch, Rucksackträger */
      if (ru === 1){ R(g, 3, 8, 6, 1, zf); R(g, 7, 9, 1, 3, zf); }
      if (ru === 4 && !hinten){ R(g, 4, 8, 4, 1, zf); R(g, 5, 9, 2, 1, zf); }
      if (ru === 2){ if (hinten){ R(g, 3, 8, 6, 5, zf); R(g, 3, 8, 6, 1, K); R(g, 4, 10, 4, 1, K); } else { R(g, 3, 8, 1, 4, zf); R(g, 8, 8, 1, 4, zf); } }
      /* Ding in der Hand (rechts) */
      if (ha === 1){ R(g, 10, 10, 3, 3, "#5aa0d8"); R(g, 13, 10, 1, 1, "#5aa0d8"); R(g, 11, 9, 1, 1, K); }
      if (ha === 2){ R(g, 11, 6, 1, 6, "#8a5a32"); R(g, 10, 12, 3, 2, "#a8a8b0"); }
      if (ha === 3){ R(g, 11, 8, 1, 4, "#3f8a34"); R(g, 10, 6, 3, 2, "#e0405a"); R(g, 11, 6, 1, 1, "#f0c040"); }
      if (ha === 4){ R(g, 10, 11, 4, 3, "#c08a4a"); R(g, 10, 10, 1, 1, "#8a5a32"); R(g, 13, 10, 1, 1, "#8a5a32"); R(g, 11, 10, 2, 1, "#d83a2e"); }
      if (ha === 5){ R(g, 10, 9, 3, 4, "#3e5a8a"); R(g, 11, 10, 1, 2, hell); }
      if (ha === 6){ R(g, 11, 0, 1, 12, "#8a5a32"); R(g, 12, 0, 1, 1, "#8a5a32"); R(g, 13, 1, 1, 5, "#c8c8c8"); }
      if (ha === 7){ R(g, 10, 10, 3, 3, "#e0405a"); R(g, 11, 10, 1, 3, hell); }
      /* Hüte */
      if (hut === 1){ R(g, 3, 1, 6, 1, K); R(g, 2, 2, 8, 2, hf); R(g, 3, 1, 6, 1, hf); R(g, 5, 0, 2, 1, "#f8f8f8"); }   /* Mütze */
      if (hut === 2){ R(g, 3, 1, 6, 2, hf); R(g, 1, 3, 5, 1, hf); R(g, 3, 0, 6, 1, K); }   /* Kappe */
      if (hut === 3){ R(g, 0, 3, 12, 1, "#e0c070"); R(g, 3, 1, 6, 2, "#e0c070"); R(g, 3, 2, 6, 1, hf); }   /* Strohhut */
      if (hut === 4){ R(g, 3, -0, 6, 3, "#f8f8f8"); R(g, 2, 3, 8, 1, "#e8e8e8"); }   /* Kochmütze */
      if (hut === 5){ R(g, 4, 0, 4, 3, "#2a2a2a"); R(g, 4, 2, 4, 1, hf); R(g, 2, 3, 8, 1, "#2a2a2a"); }   /* Zylinder */
      if (hut === 6){ R(g, 3, 1, 6, 2, "#f0c040"); R(g, 3, 0, 1, 1, "#f0c040"); R(g, 5, 0, 2, 1, "#f0c040"); R(g, 8, 0, 1, 1, "#f0c040"); R(g, 5, 2, 2, 1, hf); }   /* Krone */
      if (hut === 7){ R(g, 3, 1, 6, 2, "#f0c040"); R(g, 2, 3, 8, 1, "#e0a020"); R(g, 5, 0, 2, 1, "#f0c040"); }   /* Bauhelm */
      if (hut === 8){ R(g, 2, 4, 8, 1, hf); }   /* Stirnband */
      if (hut === 9){ R(g, 0, 3, 12, 1, "#8a5a32"); R(g, 3, 1, 6, 2, "#8a5a32"); R(g, 3, 2, 6, 1, hf); R(g, 0, 2, 1, 1, "#8a5a32"); R(g, 11, 2, 1, 1, "#8a5a32"); }   /* Cowboyhut */
      if (hut === 10){ for (const [x, fa] of [[2, "#e0405a"], [4, "#f0c040"], [6, hf], [8, "#f8f8f8"]]) R(g, x, 2, 2, 1, fa); R(g, 3, 2, 1, 1, "#3f8a34"); R(g, 7, 2, 1, 1, "#3f8a34"); }   /* Blumenkranz */
      if (hut === 11){ R(g, 3, 1, 6, 1, "#2a2a2a"); R(g, 1, 4, 2, 3, hf); R(g, 9, 4, 2, 3, hf); }   /* Kopfhörer */
      if (hut === 12){ R(g, 3, -1, 2, 4, "#f8f8f8"); R(g, 7, -1, 2, 4, "#f8f8f8"); R(g, 4, 0, 1, 2, "#f0a8b8"); R(g, 7, 0, 1, 2, "#f0a8b8"); }   /* Hasenohren */
      if (hut === 13){ R(g, 2, 2, 8, 2, hf); R(g, 10, 3, 2, 1, hf); R(g, 11, 4, 1, 2, hf); R(g, 4, 2, 1, 1, "#f8f8f8"); R(g, 7, 3, 1, 1, "#f8f8f8"); }   /* Piratentuch */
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
  const neuBild = (a, f, sp, ph) => { const neu = window.HofTierbilder && HofTierbilder.bild(a, f, ph); if (!neu) return null; const u = umriss(neu); if (!sp) return u; const [c2, g2] = leinwand(u.width, u.height); g2.translate(u.width, 0); g2.scale(-1, 1); g2.drawImage(u, 0, 0); return c2; };
  const tierBild = (id, f, sp, ph) => einmal(`t${id}${f}${sp}${ph === undefined ? "" : "g" + ph}`, () => { const neu = neuBild({ id }, f, sp, ph); if (neu) return neu; const t = TIERE[id]; return spr(ph === undefined ? t[f] : gangZeilen(t[0], ph), t[2], true, sp); });
  /* ---------- 100 Tiere aus Vorlagen (Pipo 17.12.: Zoo-Richtung) ----------
     Buchstaben: B Körper, L hell, D dunkel/Beine, E Auge, N Nase/Schnabel, H Hörner, T Schwanz, P Muster */
  const VORLAGE = {
    /* Pipo 20.12. «den Panda musst du viel besser designen»: eigenes Bild (P schwarz, B weiss, W Lichtpunkt im Auge) */
    panda: [[
      ".PP......PP.........",
      "PPPP....PPPP........",
      "PPBBBBBBBBPP........",
      ".BBBBBBBBBB.........",
      "BBPPBBBBPPBBBBBBBB..",
      "BPPWBBBBWPPBBBBBBBB.",
      "BPPBBBBBBPPPPPBBBBBB",
      "BBBBBNNBBBPPPPBBBBBT",
      ".BBBBBBBBPPPPPBBBBB.",
      "..PPPPPPPPPPBBBBPPP.",
      "..PPPPPPPP...PPPPPP.",
      "..PPP.PPP....PPP.PPP",
      "..DDD.DDD....DDD.DDD"
    ], [
      ".PP......PP.........",
      "PPPP....PPPP........",
      "PPBBBBBBBBPP........",
      ".BBBBBBBBBB.........",
      "BBPPBBBBPPBBBBBBBB..",
      "BPPWBBBBWPPBBBBBBBB.",
      "BPPBBBBBBPPPPPBBBBBB",
      "BBBBBNNBBBPPPPBBBBBT",
      ".BBBBBBBBPPPPPBBBBB.",
      "..PPPPPPPPPPBBBBPPP.",
      "..PPPPPPPP...PPPPPP.",
      "...PPPPP......PPPPP.",
      "...DDDDD......DDDDD."
    ]],
    /* Pipo 22.12. «das ist kein Pferd»: eigenes Bild (M Mähne, T Schweif, S Blesse, F hintere Beine); Bild 1–2 stehen, 3–6 laufen */
    pferd: [[
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBB.TT",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB.TT",
      ".......BBFF....FFBBB.TT",
      ".......BB.F....F..BB.T.",
      ".......BB.F....F..BB...",
      ".......B..F....F...B...",
      ".......B..F....F...B...",
      "......DD.DD...DD..DD..."
    ], [
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBBTT.",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB..T",
      ".......BBFF....FFBBB..T",
      ".......BB.F....F..BB...",
      ".......BB.F....F..BB...",
      ".......B..F....F...B...",
      ".......B..F....F...B...",
      "......DD.DD...DD..DD..."
    ], [
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBB.TT",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB.TT",
      "......BBBFF....FFBBB.TT",
      "......BB..FF..FF..BB.T.",
      ".....BB....F..F...BB...",
      ".....B.....F..F....BB..",
      "....BB....F....F....B..",
      "....DD....D....DD...DD."
    ], [
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBBTT.",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB..T",
      ".......BBFF....FFBBB.TT",
      ".......BB.FF...FF.BB.T.",
      ".......BB..F....F.BB...",
      ".......B..FF...FF..B...",
      ".......B..D....D...B...",
      "......DD..........DD..."
    ], [
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBB.TT",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB.TT",
      ".......FBBF....BBBFF.TT",
      "......FF.BB...BB..FF.T.",
      ".....FF...B...B....F...",
      ".....F....B...B....FF..",
      "....FF...B.....B....F..",
      "....DD...D.....DD...DD."
    ], [
      "....B.B................",
      "....BBBM...............",
      "...BBBBMM..............",
      "..BBEBBBMM.............",
      ".BSBBBBBBMM............",
      "BSBBBLBBBBMM...........",
      "NBBB..BBBBBMBBBBBBB....",
      "NN....LBBBBBBBBBBBBTT..",
      "......LBBBBBBBBBBBBBTT.",
      "......LBBBBBBBBBBBBBTT.",
      ".......BBBBBBBBBBBBB.TT",
      ".......BLLLLLLLLBBBB..T",
      ".......BBBF....BBBFF.TT",
      "......BB..F...BB..F..T.",
      "......B...F...BB..F....",
      "......BB..F...BB...F...",
      ".......D..F....D...F...",
      ".........DD.......DD..."
    ]],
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
    /* Pipo 18.12. «300 Tiere»: Insekten, Falter, Krebse/Spinnen, Quallen/Kraken, Kängurus */
    insekt: [["N..PPPP..", ".BBPPPPPP", "BEBPPPPPP", ".D.D.D.D."], ["N..PPPP..", ".BBPPPPPP", "BEBPPPPPP", "D.D.D.D.."]],
    falter: [["P......P", "PP.N..PP", "PPLBBLPP", "PPLBBLPP", ".PLBBLP.", "..PBBP..", "...BB..."], ["........", "...N....", "..PBBP..", ".PPBBPP.", ".PLBBLP.", "..PBBP..", "...BB..."]],
    krebs: [[".L.....L.", "LL.....LL", ".BB.E.BB.", "..PPPPP..", ".PPPPPPP.", "D.D.D.D.D"], ["L.......L", ".LL...LL.", "..BEB.B..", "..PPPPP..", ".PPPPPPP.", ".D.D.D.D."]],
    qualle: [[".BBBBB.", "BLLLLLB", "BBEBEBB", ".T.T.T.", ".T.T.T.", "T.T.T.."], [".BBBBB.", "BLLLLLB", "BBEBEBB", ".T.T.T.", "T.T.T.T", ".T.T.T."]],
    kaenguru: [[".B.......", ".BB......", "BEBB.....", "NBBB.....", "..BBB....", "..BLBB...", "..BLBBB..", "..BBBBBT.", "..BB..TT.", ".DDD...TT"], [".B.......", ".BB......", "BEBB.....", "NBBB.....", "..BBB....", "..BLBB...", "..BLBBB..", "..BBBBBBT", "...BB..TT", "..DD....."]],
    schlange: [["..........BB", ".BBB.....BEB", "BBLBB...BBN.", "B...BB.BB...", "TB...BBB....", ".T..........",], ["...........B", "..BBB....BBE", ".BBLBB..BBN.", "BB...BBBB...", "T...........", "............"]]
  };
  /* Pipo 20.12.: «die Laufanimation der Tiere viel verbessern» → 4 Laufbilder aus der Vorlage (Bild 1):
     Beine im Kreuzgang: beim Auftreten steht ein Beinpaar vorne, eines hinten; beim Durchschwingen hebt ein Fuss ab
     und der Körper ist 1 Pixel höher (Beine 1 Zeile länger). Die Körperzeilen behalten ihre Nummer (Muster bleiben richtig).
     Tierbilder schauen nach links (Kopf bei kleinem x). Schwimmer, Schlangen, Falter behalten ihre 2 Bilder. */
  const OHNE_BEINE = new Set(["fisch", "flosse", "qualle", "schlange", "falter"]);
  const gangCache = new Map();
  function gangZeilen(rows, ph){
    const key = rows.join("|") + ph; if (gangCache.has(key)) return gangCache.get(key);
    const w = Math.max(...rows.map(r => r.length)), Z = rows.map(r => r.padEnd(w, ".").split(""));
    const voll = r => r.filter(c => c !== ".").length, maxV = Math.max(...Z.map(voll));
    const laeufe = r => r.join("").split(/\.+/).filter(Boolean).length;   /* Beinzeile: Lücken zwischen den Beinen (Kuh, Bär: 2 Pixel breite Beine) */
    let start = Z.length; while (start > 1 && Z.length - start < 3 && voll(Z[start - 1]) <= maxV * .7 && laeufe(Z[start - 1]) >= 2) start--;
    if (start >= Z.length){ gangCache.set(key, rows); return rows; }   /* keine Beine gefunden */
    const unten = Z.length - 1, fuss = [];
    for (let x = 0; x < w; x++) if (Z[unten][x] !== "."){ const l = fuss[fuss.length - 1]; if (l && l[1] === x - 1) l[1] = x; else fuss.push([x, x]); }
    const gr = i => fuss.length === 4 ? (i === 0 || i === 3 ? 0 : 1) : i % 2;   /* vorne-aussen + hinten-innen gehen zusammen */
    const vor = ph === 0 ? 0 : ph === 2 ? 1 : -1, hebt = ph === 1 ? 0 : ph === 3 ? 1 : -1;
    const neu = Z.map(r => r.slice());
    fuss.forEach(([x0, x1], i) => {
      const g = gr(i);
      if (g === hebt){ for (let x = x0; x <= x1; x++) neu[unten][x] = "."; return; }   /* Fuss in der Luft */
      if (vor < 0) return;
      const dx = g === vor ? -1 : 1, z = neu[unten];
      const nx0 = x0 + dx, nx1 = x1 + dx; if (nx0 < 0 || nx1 >= w) return;
      if ((dx < 0 ? z[nx0] : z[nx1]) !== ".") return;
      const ch = Z[unten].slice(x0, x1 + 1); for (let x = x0; x <= x1; x++) z[x] = "."; ch.forEach((c, k) => z[nx0 + k] = c);
    });
    let out = neu.map(r => r.join(""));
    if (ph % 2 === 1) out = [...out.slice(0, start), Z[start].join(""), ...out.slice(start)];   /* Durchschwingen: Körper höher */
    gangCache.set(key, out); return out;
  }
  /* Laufbild für ein Tier: ph = 0..3 aus der Laufzeit */
  function laufBild(id, ph, sp, art){
    const v = art ? ((tierArt(id) || {}).v || "") : id;
    if (art && window.HofTierbilder && HofTierbilder.BILD[id]) return tierSprite(id, 0, sp, ph % 4);
    if (OHNE_BEINE.has(v)) return art ? tierSprite(id, ph % 2 ? 1 : 0, sp) : tierBild(id, ph % 2 ? 1 : 0, sp);
    return art ? tierSprite(id, 0, sp, ph % 4) : (TIERE[id] ? tierBild(id, 0, sp, ph % 4) : tierBild(id, ph % 2, sp));
  }
  function tierArt(id){ return (D().TIERARTEN || []).find(a => a.id === id); }
  function tierSprite(id, f, sp, ph){
    return einmal(`ta${id}${f}${sp}${ph === undefined ? "" : "g" + ph}`, () => {
      const a = tierArt(id); if (!a) return tierBild("huhn", f, sp, ph);
      /* Pipo 22.12. «schaue alle Tiere nochmals sehr genau an»: eigene Bilder in hof-tierbilder.js */
      const neu = neuBild(a, f, sp, ph); if (neu) return neu;
      if (!a.f && TIERE[a.v]) return tierBild(a.v, f, sp, ph);
      const eigen = a.m === "panda" && VORLAGE.panda, v = eigen ? "panda" : a.v === "katze" ? "raubkatze" : a.v, rows = ph === undefined ? (VORLAGE[v] || VORLAGE.klein)[f % 2] : VORLAGE[v] && VORLAGE[v].length === 6 ? VORLAGE[v][2 + ph % 4] : gangZeilen((VORLAGE[v] || VORLAGE.klein)[0], ph);
      const c = a.f, w = Math.max(...rows.map(r => r.length)), [cv, gg] = leinwand(w, rows.length);
      rows.forEach((z, y) => [...z].forEach((ch, x) => {
        if (ch === ".") return;
        let col = ch === "E" ? "#1a1010" : ch === "T" ? (c.T === "" ? null : c.T || c.B) : ch === "H" ? (a.h ? c.H || "#e8dcc8" : null) : c[ch] || c.B;
        if (!col) return;
        if ((ch === "B" || (ch === "T" && a.m === "flecken")) && c.P){
          if (a.m === "flecken" && (x * 7 + y * 5) % 6 === 0) col = c.P;
          if (a.m === "streifen" && x % 3 === 1 && y > 1) col = c.P;
          /* Nebelparder: grosse Wolkenflecken mit dunklem Rand */
          if (a.m === "wolken" && y > 1 && ((x / 3 | 0) + (y / 2 | 0)) % 2 === 0) col = (x % 3 === 0 || y % 2 === 0) ? c.P : c.M || c.P;
        }
        if (ch === "T" && a.m === "wolken" && x % 2 === 0) col = c.P;
        /* Grosser Panda: schwarze Ohren, Augenflecken (Auge hell), Schulterband */
        if (a.m === "panda" && !eigen){
          if (ch === "B" && y === 0) col = c.P;
          if (ch === "B" && y === 2 && x <= 3) col = c.P;
          if (ch === "E") col = "#f8f8f8";
          if (ch === "B" && y >= 3 && y <= 5 && (x === 5 || x === 6)) col = c.P;
          if (ch === "B" && y >= 7) col = c.P;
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
      default: {
        const bild = (pflanzeDef(id) || {}).bild;
        if (bild){ pflanzeArt(g, bild, x, y, w, reif, hoch, gr, gr2); break; }
        /* ruebli, kartoffel, erdbeere, heidelbeere, kraeuter */
        R(g, x, y - 3, 1, 3, gr); R(g, x + 2, y - 4 - w, 1, 4 + w, gr); R(g, x + 1, y - 2, 1, 2, gr2);
        if (reif){ const f = { ruebli: "#e8802a", kartoffel: "#c8955a", erdbeere: "#e0403a", heidelbeere: "#4050b0", kraeuter: "#2e8a3a" }[id] || "#e0403a";
          if (id === "ruebli"){ R(g, x, y, 3, 2, f); R(g, x + 1, y + 2, 1, 1, f); } else { R(g, x - 1, y - 1, 2, 2, f); R(g, x + 3, y - 2, 2, 2, f); } }
      }
    }
  }
  /* neue Sorten (Pipo 18.12.): Wuchsform + zwei Farben aus PFLANZEN[].bild */
  function pflanzeArt(g, [typ, f1, f2], x, y, w, reif, hoch, gr, gr2){
    switch (typ){
      case "aehre": R(g, x + 1, y - hoch + 2, 1, hoch, reif ? "#a88a30" : gr); R(g, x + 3, y - hoch + 3, 1, hoch - 1, reif ? "#a88a30" : gr); R(g, x + 2, y - hoch + 4, 1, hoch - 2, reif ? "#b89a40" : gr2);
        if (reif){ for (const [dx, dy] of [[0, -1], [2, 0], [1, -2]]){ R(g, x + dx + w, y - hoch + dy, 1, 3, f1); R(g, x + dx + w + 1, y - hoch + dy + 1, 1, 2, f2); } } break;
      case "ranke": R(g, x + 2, y - hoch - 3, 1, hoch + 4, "#8a6a3a"); R(g, x + 1, y - hoch + 1, 1, hoch, gr); R(g, x + 3, y - hoch, 1, hoch - 1, gr); R(g, x, y - 3, 2, 1, gr2); R(g, x + 3, y - 5, 2, 1, gr2);
        if (reif){ R(g, x + w, y - 4, 1, 3, f1); R(g, x + 3 + w, y - 6, 1, 3, f1); R(g, x + 1, y - hoch, 1, 2, f2); } break;
      case "liegend": R(g, x - 1, y - 1, 6, 1, gr2); R(g, x, y - 2, 2, 1, gr); R(g, x + 3, y - 3, 2, 2, gr);
        if (reif){ R(g, x - 1, y - 1, 4, 2, f1); R(g, x, y - 1, 2, 1, f2); R(g, x + 3, y, 3, 1, f1); } break;
      case "busch": R(g, x, y - 4, 4, 4, gr2); R(g, x + 1, y - 5, 2, 1, gr); R(g, x - 1, y - 3, 1, 2, gr); R(g, x + 4, y - 3, 1, 2, gr);
        if (reif){ R(g, x, y - 3, 1, 1, f1); R(g, x + 3, y - 4, 1, 1, f1); R(g, x + 2, y - 2, 1, 1, f1); R(g, x - 1, y - 2, 1, 1, f2); R(g, x + 4, y - 2, 1, 1, f1); } break;
      case "knolle": R(g, x + 1, y - 4 - w, 1, 4 + w, gr); R(g, x + 2, y - 3, 1, 3, gr2); R(g, x, y - 3, 1, 2, gr);
        if (reif){ R(g, x, y - 1, 3, 2, f1); R(g, x + 1, y - 1, 1, 1, f2); } break;
      case "blatt": R(g, x - 1, y - 2, 2, 2, f1); R(g, x + 2, y - 3, 2, 3, f2); R(g, x + 1, y - 1, 2, 1, gr2); if (reif){ R(g, x - 1, y - 4, 2, 2, f2); R(g, x + 3, y - 4, 2, 1, f1); } break;
      case "stange": R(g, x + 1, y - hoch, 1, hoch, f1); R(g, x + 3, y - hoch + 1, 1, hoch - 1, f1); R(g, x + 1, y - 2, 1, 2, f2); R(g, x + 3, y - 2, 1, 2, f2);
        if (reif){ R(g, x, y - hoch - 1, 2, 2, f1); R(g, x + 3 + w, y - hoch, 2, 1, f1); } break;
      case "blume": R(g, x + 1, y - hoch, 1, hoch, gr); R(g, x + 3, y - hoch + 2, 1, hoch - 2, gr); R(g, x, y - 2, 1, 1, gr2); R(g, x + 4, y - 3, 1, 1, gr2);
        if (reif){ R(g, x + w, y - hoch - 2, 3, 2, f1); R(g, x + 1 + w, y - hoch - 2, 1, 1, f2); R(g, x + 2 + w, y - hoch, 3, 2, f1); R(g, x + 3 + w, y - hoch, 1, 1, f2); } break;
      case "krone": R(g, x + 1, y - 2, 3, 2, reif ? f1 : gr2); if (reif) R(g, x + 2, y - 2, 1, 1, f2);
        R(g, x + 1, y - 4, 1, 2, gr); R(g, x + 3, y - 4, 1, 2, gr); R(g, x + 2, y - 5 - w, 1, 3, gr); break;
      default: R(g, x + 1, y - 3, 1, 3, gr); if (reif) R(g, x, y - 4, 3, 2, f1);
    }
  }
  /* Pipo 18.12. «es lägt extrem»: Feldbilder nur einmal malen, nicht in jedem Bild neu */
  function feldBild(c, s, nass, unkraut, wind){ return einmal(`feld|${c || ""}|${s}|${nass ? 1 : 0}|${unkraut ? 1 : 0}|${wind ? 1 : 0}`, () => feldMalen(c, s, nass, unkraut, wind)); }
  function feldMalen(c, s, nass, unkraut, wind){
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
      /* Pipo 17.12.: «verschiedene Baum- und Buschmodelle, es sieht nach Monokultur aus» */
      if (art === "tanne" && v === 1){   /* Föhre: hoher roter Stamm, flache Krone */
        R(g, 11, 12, 2, 17, "#8a4a2a"); R(g, 11, 12, 1, 17, "#a86a3a"); linie(g, 12, 16, 7, 12, "#6a3a22"); linie(g, 12, 14, 17, 10, "#6a3a22");
        oval(g, 7, 9, 6, 4, "#2e5a2a"); oval(g, 16, 8, 6, 4, "#2e5a2a"); oval(g, 12, 6, 7, 4, "#3a6a30"); oval(g, 10, 5, 4, 2, "#4e8a40"); oval(g, 16, 7, 3, 2, "#4e8a40");
      } else if (art === "tanne" && v === 3){   /* Lärche: schlank, hellgrün */
        R(g, 11, 23, 2, 6, "#6a4228");
        for (let r = 0; r < 23; r++){ const w = 1 + r * .28; R(g, 12 - w, 1 + r, w * 2, 1, r % 4 === 0 ? "#a8d070" : r % 4 === 2 ? "#6aa848" : "#88c05a"); }
      } else if (art === "laub" && v === 1){   /* Eiche: breite, dunkle Krone */
        R(g, 9, 19, 6, 10, "#5e3a22"); R(g, 9, 19, 2, 10, "#80522e"); linie(g, 12, 20, 6, 15, "#5e3a22"); linie(g, 12, 20, 18, 14, "#5e3a22");
        oval(g, 12, 12, 11, 8, "#2a5a26"); oval(g, 6, 10, 5, 5, "#3a7a2e"); oval(g, 17, 10, 5, 5, "#3a7a2e"); oval(g, 12, 7, 6, 5, "#3a7a2e"); oval(g, 9, 6, 3, 2, "#5a9a40"); oval(g, 16, 8, 2, 2, "#5a9a40");
        seed = 41; for (let k = 0; k < 5; k++) R(g, 3 + Math.floor(rnd() * 18), 6 + Math.floor(rnd() * 11), 1, 1, "#a8b850");
      } else if (art === "laub" && v === 2){   /* Birke: weisser Stamm mit schwarzen Strichen, lichte Krone */
        R(g, 11, 10, 3, 19, "#f0ece4"); for (const y of [13, 17, 21, 25]) R(g, 11 + (y % 2), y, 2, 1, "#2a2a2a"); R(g, 13, 10, 1, 19, "#c8c4bc");
        for (const [x, y, r] of [[8, 9, 4], [15, 7, 4], [12, 4, 4], [16, 13, 3], [7, 14, 3]]){ oval(g, x, y, r, r - 1, "#5aa843"); oval(g, x - 1, y - 1, r - 2, r - 2, "#8ccc5a"); }
      } else if (art === "laub" && v === 3){   /* Buche: hohe ovale Krone */
        R(g, 10, 21, 4, 8, "#7a7068"); R(g, 10, 21, 1, 8, "#9a9088");
        oval(g, 12, 11, 9, 11, "#2e6a2a"); oval(g, 11, 10, 7, 9, "#3f8a34"); oval(g, 9, 7, 4, 5, "#56a843"); R(g, 7, 5, 2, 2, "#78c45a");
      } else if (art === "laub" && v === 4){   /* Blütenbaum: Kirschblüten */
        R(g, 10, 20, 4, 9, "#6a4228"); linie(g, 12, 20, 7, 14, "#6a4228"); linie(g, 12, 19, 17, 13, "#6a4228");
        kreis(g, 12, 12, 10, "#3f8a34"); kreis(g, 11, 11, 8, "#56a843"); seed = 77; for (let k = 0; k < 26; k++){ const x = 4 + Math.floor(rnd() * 16), y = 4 + Math.floor(rnd() * 15); R(g, x, y, 2, 2, k % 3 ? "#f8c8d8" : "#f8f0f4"); }
      } else if (art === "tanne"){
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
  const buschBild = v => einmal("busch" + (+v), () => { v = +v % 6; const [c, g] = leinwand(16, 12);
    if (v === 3){ /* Farn */ for (const [dx, h] of [[-5, 6], [-2, 9], [1, 10], [4, 8], [6, 5]]){ linie(g, 8, 11, 8 + dx, 11 - h, "#3f8a34"); for (let k = 2; k < h; k += 2){ R(g, 8 + Math.round(dx * k / h) - 1, 11 - k, 1, 1, "#62b04a"); R(g, 8 + Math.round(dx * k / h) + 1, 11 - k, 1, 1, "#56a843"); } } return umriss(c); }
    if (v === 4){ /* Hecke, hoch und dunkel */ R(g, 2, 3, 12, 8, "#2a5a26"); oval(g, 8, 4, 6, 3, "#3a7a2e"); R(g, 3, 4, 3, 2, "#4e8a40"); R(g, 9, 6, 2, 1, "#4e8a40"); return umriss(c); }
    oval(g, 8, 7, 7, 4, v === 5 ? "#3a7a2e" : "#2e6a2a"); oval(g, 7, 6, 6, 4, v === 2 ? "#4a8a3a" : "#3f8a34"); oval(g, 6, 5, 3, 2, "#62b04a");
    if (v === 1){ R(g, 4, 6, 1, 1, "#f0e0f0"); R(g, 10, 4, 1, 1, "#f8d860"); R(g, 7, 8, 1, 1, "#f0e0f0"); }
    if (v === 2) for (const [x, y] of [[4, 6], [7, 8], [10, 5], [11, 8], [5, 4]]) R(g, x, y, 2, 2, x % 2 ? "#3a4ab0" : "#d83a3a");   /* Beeren */
    if (v === 5) for (const [x, y] of [[3, 6], [6, 3], [9, 4], [12, 6], [8, 8], [5, 8]]){ R(g, x, y, 2, 2, "#f8a8c8"); R(g, x, y, 1, 1, "#f8e8f0"); }   /* Blütenstrauch */
    return umriss(c); });
  /* Pipo 18.12.: «Steine sind nie kreisrund» → Felsen als unregelmässige Vielecke mit Kanten, Flächen im Licht, Rissen und Moos.
     felsBild(seed, w, h, art): art "grau" | "dunkel" | "sand" | "erz" | "mond" | "rot" | "schnee"; mit Umriss. */
  const FELSFARBEN = { grau: ["#4a4a54", "#6a6a74", "#8a8a94", "#b0b0ba", "#d0d0d8"], dunkel: ["#2e2a30", "#46404a", "#5e5862", "#7a7480", "#9a94a0"], sand: ["#8a7a5a", "#a8946c", "#c4ae84", "#dcc8a0", "#efe0bc"],
    erz: ["#3a3238", "#544a52", "#6e646c", "#8a8088", "#a8a0a8"], mond: ["#6a6a66", "#8a8a84", "#a8a8a0", "#c4c4bc", "#e0e0d8"], rot: ["#6a2a1a", "#8a3a24", "#a84a2e", "#c8603a", "#e0805a"], schnee: ["#6a6a74", "#8a8a94", "#b0b0ba", "#e8eef4", "#ffffff"] };
  function felsBild(seed, w, h, art = "grau", moos = false){
    return einmal(`fels${seed}|${w}|${h}|${art}|${moos}`, () => {
      const [c, g] = leinwand(w, h), F = FELSFARBEN[art] || FELSFARBEN.grau; let z = (seed * 2654435761 + 1013904223) >>> 0; const rnd = () => ((z = (z * 1664525 + 1013904223) >>> 0) / 4294967296);
      const n = 7 + Math.floor(rnd() * 3), cx = w / 2 + (rnd() - .5) * 2, cy = h / 2 + 1, pts = [];
      for (let k = 0; k < n; k++){ const a = (k + (rnd() - .5) * .6) / n * Math.PI * 2 - Math.PI / 2, rr = .72 + rnd() * .28; let x = cx + Math.cos(a) * (w / 2 - 1) * rr, y = cy + Math.sin(a) * (h / 2 - 1) * rr; if (Math.sin(a) > .35) y = Math.min(h - 1, Math.max(y, h - 1.5 - rnd() * 1.5)); pts.push([x, y]); }
      const innen = (x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
      const gipfel = [cx - w * (.08 + rnd() * .12), cy - h * (.18 + rnd() * .12)], fl = Array.from({ length: n }, () => (rnd() - .5) * .9), sek = (x, y) => { const a = Math.atan2(y - gipfel[1], x - gipfel[0]); return ((Math.floor(((a + Math.PI) / (Math.PI * 2)) * n) % n) + n) % n; };
      const voll = []; for (let y = 0; y < h; y++){ voll[y] = []; for (let x = 0; x < w; x++) voll[y][x] = innen(x + .5, y + .5); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (!voll[y][x]) continue;
        const s = sek(x + .5, y + .5), am = ((s + .5) / n) * Math.PI * 2 - Math.PI, licht = Math.cos(am - (-Math.PI * .75));   /* Licht von oben links */
        let i = Math.round(2.2 + licht * 1.25 + fl[s] - (y / h) * 1.1); if (s !== sek(x + 1.5, y + .5) || s !== sek(x + .5, y + 1.5)) i -= 1;
        if (y === 0 || !voll[y - 1][x] || x === 0 || !voll[y][x - 1]) i += licht > -.2 ? 2 : 1; i = Math.max(0, Math.min(4, i)); R(g, x, y, 1, 1, F[i]); }
      /* Riss */
      if (w > 9){ let x = Math.floor(cx + (rnd() - .5) * w * .4), y = Math.floor(h * .35); for (let k = 0; k < h * .45; k++){ if (voll[y] && voll[y][x]) R(g, x, y, 1, 1, F[0]); y++; x += rnd() < .4 ? (rnd() < .5 ? -1 : 1) : 0; } }
      if (art === "erz") for (let k = 0; k < Math.max(3, w * h / 40); k++){ const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); if (voll[y][x]) R(g, x, y, 1, 1, k % 3 ? "#e0a050" : "#8ae0f8"); }
      if (art === "mond") for (let k = 0; k < 2; k++){ const x = Math.floor(cx + (rnd() - .5) * w * .5), y = Math.floor(cy + (rnd() - .3) * h * .4); if (voll[y] && voll[y][x]){ R(g, x, y, 2, 1, F[0]); R(g, x, y - 1, 2, 1, F[3]); } }
      if (moos) for (let x = 0; x < w; x++) for (let y = 0; y < h; y++){ if (voll[y][x] && (y === 0 || !voll[y - 1][x]) && rnd() < .45){ R(g, x, y, 1, 1, "#5a9a3a"); if (rnd() < .4 && y + 1 < h && voll[y + 1][x]) R(g, x, y + 1, 1, 1, "#4a8a34"); } }
      return umriss(c);
    });
  }
  const steinBild = v => felsBild(17 + v * 31, 14, 10, "grau", v === 1);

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
  let sammeln = null;   /* merkt sich Fenster und Türen jedes Gebäudebilds (für Licht und offene Türen, hof-glanz.js) */
  function fenster(g, x, y, s3){ if (sammeln && sammeln.g === g) sammeln.f.push([x, y]); R(g, x - 1, y - 1, 7, 7, "#4a3020"); R(g, x, y, 5, 5, "#8ac8e8"); R(g, x, y, 2, 2, "#d0f0ff"); R(g, x + 2, y, 1, 5, "#4a3020"); R(g, x, y + 2, 5, 1, "#4a3020"); if (s3) R(g, x - 1, y - 1, 7, 1, "#f0c040"); }
  function blumenkasten(g, x, y){ R(g, x - 1, y, 7, 2, "#8a5a32"); for (let k = 0; k < 3; k++) R(g, x + k * 2, y - 1, 1, 1, ["#e04a3a", "#f8d040", "#e890b0"][k]); }
  function tuer(g, x, y, w, h, gross){
    if (sammeln && sammeln.g === g) sammeln.t.push([x, y, w, h, !!gross]);
    R(g, x, y, w, h, "#4a2c18"); R(g, x + 1, y + 1, w - 2, h - 1, "#7a4a26");
    if (gross){ linie(g, x + 1, y + 1, x + w - 2, y + h - 1, "#4a2c18"); linie(g, x + w - 2, y + 1, x + 1, y + h - 1, "#4a2c18"); R(g, x + Math.floor(w / 2), y, 1, h, "#4a2c18"); }
    else { R(g, x + w - 3, y + Math.floor(h / 2), 1, 1, "#f0c040"); R(g, x + 1, y + 1, 1, h - 1, "#9a6a3a"); }
  }
  function symbol(g, art, x, y){
    /* Pipo 18.12.: «einige Gebäude sehen genau gleich aus» → mehr eigene Schilder */
    if (art === "ei"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); oval(g, x + 5, y + 5, 2, 3, "#f8f8f0"); R(g, x + 4, y + 3, 1, 1, "#ffffff"); return; }
    if (art === "milch"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); R(g, x + 3, y + 2, 4, 6, "#ffffff"); R(g, x + 4, y + 1, 2, 1, "#c8c8d0"); R(g, x + 3, y + 5, 4, 1, "#5070a4"); return; }
    if (art === "wolle"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); kreis(g, x + 5, y + 4, 3, "#e8e0d0"); R(g, x + 3, y + 3, 4, 1, "#c8bca8"); return; }
    if (art === "honig"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); R(g, x + 3, y + 3, 4, 5, "#f0a820"); R(g, x + 3, y + 2, 4, 1, "#8a5a32"); return; }
    if (art === "hufeisen"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); R(g, x + 2, y + 2, 2, 5, "#7a7a84"); R(g, x + 6, y + 2, 2, 5, "#7a7a84"); R(g, x + 2, y + 6, 6, 1, "#7a7a84"); return; }
    if (art === "glocke"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); R(g, x + 3, y + 2, 4, 4, "#f0c040"); R(g, x + 2, y + 6, 6, 1, "#d8a020"); R(g, x + 4, y + 7, 2, 1, "#d8a020"); return; }
    if (art === "korn"){ R(g, x, y, 10, 9, K); R(g, x + 1, y + 1, 8, 7, "#f8f0dc"); R(g, x + 5, y + 2, 1, 6, "#a8803a"); for (let k = 0; k < 3; k++){ R(g, x + 3, y + 2 + k * 2, 2, 1, "#e8b830"); R(g, x + 6, y + 2 + k * 2, 2, 1, "#e8b830"); } return; }
    R(g, x, y, 10, 7, "#e8d4a8"); R(g, x, y + 6, 10, 1, "#8a5a32"); R(g, x, y, 10, 1, "#8a5a32");
    if (art === "brot"){ R(g, x + 2, y + 2, 6, 3, "#c8853a"); R(g, x + 3, y + 2, 4, 1, "#e8a858"); }
    if (art === "kaese"){ R(g, x + 2, y + 2, 6, 3, "#f0c840"); R(g, x + 4, y + 3, 1, 1, "#c89820"); }
    if (art === "holz"){ R(g, x + 2, y + 3, 6, 2, "#a8743f"); R(g, x + 2, y + 3, 1, 2, "#e0c08a"); }
    if (art === "werkzeug"){ R(g, x + 2, y + 2, 1, 4, "#6a4228"); R(g, x + 1, y + 1, 3, 2, "#84848e"); R(g, x + 6, y + 2, 1, 4, "#6a4228"); R(g, x + 5, y + 1, 3, 1, "#84848e"); }
    if (art === "pfote"){ R(g, x + 3, y + 3, 4, 3, "#5a3a22"); for (const dx of [2, 4, 6]) R(g, x + dx, y + 1, 1, 1, "#5a3a22"); }
    if (art === "apfel"){ R(g, x + 3, y + 2, 4, 4, "#d83a2e"); R(g, x + 4, y + 1, 1, 1, "#3f8a34"); R(g, x + 3, y + 2, 1, 1, "#f08070"); }
    if (art === "blume"){ R(g, x + 4, y + 1, 2, 2, "#e04a8a"); R(g, x + 3, y + 2, 4, 1, "#e04a8a"); R(g, x + 4, y + 2, 2, 1, "#f8d040"); R(g, x + 4, y + 4, 1, 2, "#3f8a34"); }
    if (art === "fisch"){ R(g, x + 2, y + 3, 5, 2, "#3f8fd0"); R(g, x + 7, y + 2, 1, 4, "#3f8fd0"); R(g, x + 3, y + 3, 1, 1, "#fff"); }
    if (art === "herz"){ R(g, x + 2, y + 2, 2, 2, "#d83a2e"); R(g, x + 6, y + 2, 2, 2, "#d83a2e"); R(g, x + 3, y + 3, 4, 2, "#d83a2e"); R(g, x + 4, y + 5, 2, 1, "#d83a2e"); }
    if (art === "note"){ R(g, x + 3, y + 4, 2, 2, "#2a2a2a"); R(g, x + 4, y + 1, 1, 4, "#2a2a2a"); R(g, x + 5, y + 1, 2, 1, "#2a2a2a"); }
    if (art === "buch"){ R(g, x + 2, y + 2, 6, 4, "#3e5a8a"); R(g, x + 5, y + 2, 1, 4, "#f8f0dc"); }
    if (art === "glace"){ R(g, x + 3, y + 1, 4, 2, "#f8a8c8"); R(g, x + 4, y + 3, 2, 3, "#c8955a"); }
    if (art === "brief"){ R(g, x + 2, y + 2, 6, 4, "#f8f0dc"); R(g, x + 3, y + 3, 1, 1, "#8a5a32"); R(g, x + 6, y + 3, 1, 1, "#8a5a32"); R(g, x + 4, y + 4, 2, 1, "#8a5a32"); }
    if (art === "stern"){ R(g, x + 4, y + 1, 2, 5, "#e0a820"); R(g, x + 2, y + 3, 6, 1, "#e0a820"); R(g, x + 3, y + 2, 4, 3, "#f0c040"); }
    if (art === "krug"){ R(g, x + 3, y + 2, 4, 4, "#f4dcaa"); R(g, x + 7, y + 3, 1, 2, "#f4dcaa"); R(g, x + 3, y + 2, 4, 1, "#fff"); }
  }
  /* Gibt { c: Canvas, ox, oy, rauch: [[x,y]], fluegel:[x,y], rad, wasser, bienen, fahne } – c.height kann über das Grundstück hinausragen */
  function gebaeudeBild(def, stufe, schmutz, aus){
    return einmal(`g${def.id}${stufe}${schmutz}${(aus || []).join(",")}${def.aussehen && def.aussehen.form === "raumhafen" ? "r" + ((S && S.rakete) || 1) : ""}`, () => {
      const a = def.aussehen, W = def.w * T, H = def.h * T, UEB = a.form === "rathaus" ? 30 : 14 + (stufe >= 4 ? 6 : 0) + (stufe >= 7 ? 6 : 0);
      const [c, g] = leinwand(W, H + UEB);
      const info = { rauch: [], ox: 0, oy: -UEB, fenster: [], tueren: [] }; sammeln = { g, f: info.fenster, t: info.tueren };
      /* Pipo 17.12.: «beim Ausbauen soll es einen signifikanten Unterschied geben» → 4 Bau-Zeitalter:
         1–3 Holz, 4–6 Stein (Sockel, Ziegeldach, Türmchen), 7–9 Fachwerk + Schieferdach + Banner, 10 Golddach */
      const zeit = stufe >= 10 ? 3 : stufe >= 7 ? 2 : stufe >= 4 ? 1 : 0;
      /* Pipo 18.12.: Gebäude sollen verschieden aussehen → jedes behält seine eigene Dachfarbe, nur Stufe 10 wird golden */
      const y0 = UEB, wf = FARBE[a.wand] || FARBE.weiss, df = zeit === 3 ? ["#a87a10", "#e0a820", "#f8d860"] : (FARBE[a.dach] || FARBE.braun);
      let hid = 0; for (const ch of def.id) hid = (hid * 31 + ch.charCodeAt(0)) >>> 0;
      /* Schatten */
      R(g, 2, y0 + H - 4, W - 2, 4, "rgba(0,0,0,.18)");
      const form = a.form;
      if (form === "gehege"){
        const geh = a.geh, boden = { streichel: ["#7ac04a", "#d8b860"], insekten: ["#5aa843", "#8ad060"], wueste: ["#e8c878", "#d0a858"], meer: ["#2a5aa0", "#1e4080"], outback: ["#c8703a", "#a85a2e"], sumpf: ["#4a7a3a", "#3a6a5a"], bambus: ["#4e9a3a", "#3f8530"], fluss: ["#5aa843", "#4e9a3a"], voliere: ["#5aa843", "#4e9a3a"], nachthaus: ["#2a3a5a", "#1e2a44"], wald: ["#4a9a3a", "#3f8530"], berg: ["#a8a49c", "#8a867e"], dschungel: ["#2e7a34", "#245a28"], savanne: ["#d8b860", "#c8a048"], polar: ["#e8f0f4", "#c8d8e4"], aquarium: ["#3f8fd0", "#2e6ab0"], terrarium: ["#e0c890", "#c8a870"] }[geh] || ["#5aa843", "#4e9a3a"];
        const glas = geh === "aquarium" || geh === "terrarium" || geh === "nachthaus" || geh === "insekten" || geh === "meer";
        if (glas){
          R(g, 1, y0 + 4, W - 2, H - 5, "#4a5a64"); R(g, 3, y0 + 8, W - 6, H - 12, boden[0]);
          for (let k = 0; k < 18; k++){ seed = k + 5; R(g, 3 + rnd() * (W - 8), y0 + H - 8 + rnd() * 3, 2, 2, boden[1]); }
          if (geh === "nachthaus"){ kreis(g, W - 12, y0 + 14, 4, "#f8f0c0"); kreis(g, W - 10, y0 + 13, 3, "#2a3a5a"); for (const [sx, sy] of [[10, 12], [22, 16], [34, 11], [16, 20]]) R(g, sx, y0 + sy, 1, 1, "#f8f0c0"); R(g, 6, y0 + H - 12, 14, 3, "#3a2a22"); }
          else if (geh === "meer"){ for (let k = 5; k < W - 6; k += 7){ R(g, k, y0 + H - 12, 3, 6, ["#e86a6a", "#f0a040", "#c870d8"][k % 3]); R(g, k + 1, y0 + H - 15, 1, 3, "#e86a6a"); } for (let k = 0; k < 5; k++) R(g, 8 + k * 7, y0 + 12 + (k % 3) * 4, 1, 1, "#a8dcf8"); }
          else if (geh === "insekten"){ for (let k = 4; k < W - 4; k += 6){ R(g, k, y0 + H - 14, 1, 10, "#3f8a34"); R(g, k - 1, y0 + H - 16, 3, 3, ["#f0c040", "#e86aa0", "#f8f8f8"][k % 3]); } R(g, 6, y0 + 12, W - 14, 2, "#8a5a32"); }
          else if (geh === "aquarium"){ for (let k = 6; k < W - 6; k += 9){ R(g, k, y0 + H - 14, 1, 10, "#3f8a34"); R(g, k + 1, y0 + H - 18, 1, 6, "#5ab84a"); } }
          else { R(g, 6, y0 + H - 14, 8, 4, "#8a5a32"); R(g, W - 14, y0 + H - 12, 3, 8, "#4a9a34"); R(g, W - 16, y0 + H - 14, 7, 2, "#5ab84a"); }
          R(g, 3, y0 + 8, 4, 2, "rgba(255,255,255,.5)"); R(g, 0, y0 + 2, W, 3, "#5e6a74"); R(g, 4, y0, W - 8, 2, "#7e8a94");
          info.glas = [4, y0 + 10, W - 8, H - 16];
        } else {
          R(g, 1, y0 + 2, W - 2, H - 3, boden[0]);
          seed = W + H; for (let k = 0; k < W * H / 30; k++) R(g, 2 + rnd() * (W - 5), y0 + 3 + rnd() * (H - 6), 2, 1, boden[1]);
          if (geh === "wald"){ g.drawImage(baumBild("tanne", 1), W - 24, y0 - 12); g.drawImage(baumBild("laub", 2), 0, y0 - 10); R(g, 8, y0 + H - 12, 12, 4, "#8a5a32"); R(g, 8, y0 + H - 12, 2, 4, "#e0c08a"); }
          if (geh === "berg"){ g.drawImage(felsBild(91, 26, 20, "schnee"), W - 28, y0 + 4); g.drawImage(felsBild(37, 16, 11, "grau", true), 2, y0 + 7); }
          if (geh === "dschungel"){ R(g, W - 14, y0 - 4, 3, 24, "#6a4228"); for (const [dx, dy] of [[-8, -6], [4, -6], [-6, -1], [6, -2]]) oval(g, W - 13 + dx, y0 - 4 + dy + 4, 6, 2, "#3f8a34"); R(g, 6, y0 + 6, 2, 16, "#a8743f"); R(g, 18, y0 + 6, 2, 16, "#a8743f"); R(g, 5, y0 + 6, 16, 2, "#c8955a"); R(g, 5, y0 + 13, 16, 2, "#c8955a"); for (let k = 0; k < 3; k++) linie(g, 24 + k * 6, y0 + 2, 26 + k * 6, y0 + 16, "#4a9a34"); }
          if (geh === "savanne"){ R(g, W - 16, y0 + 4, 2, 14, "#6a4228"); oval(g, W - 15, y0 + 2, 12, 3, "#5a8a34"); oval(g, W - 15, y0 + 1, 9, 2, "#78a848"); oval(g, 14, y0 + H - 12, 10, 4, "#3f8fd0"); oval(g, 13, y0 + H - 13, 6, 2, "#5fb0e8"); }
          if (geh === "voliere"){ R(g, W / 2 - 1, y0 - 10, 2, H, "#6a4228"); oval(g, W / 2, y0 - 10, 12, 5, "#3f8a34"); oval(g, W / 2 - 2, y0 - 11, 7, 3, "#5ab84a"); oval(g, 12, y0 + H - 12, 7, 3, "#5fb0e8"); }
          if (geh === "streichel"){ R(g, 6, y0 + 6, 14, 10, "#c8955a"); R(g, 5, y0 + 4, 16, 3, "#a83a2a"); R(g, 11, y0 + 11, 4, 5, "#5a3a22"); oval(g, W - 12, y0 + H - 10, 7, 3, "#e8d070"); }
          if (geh === "wueste"){ for (const [kx, ky] of [[8, 10], [W - 12, 6]]){ R(g, kx, y0 + ky, 3, 12, "#4a9a3a"); R(g, kx - 3, y0 + ky + 4, 3, 2, "#4a9a3a"); R(g, kx - 3, y0 + ky + 1, 2, 4, "#4a9a3a"); R(g, kx + 3, y0 + ky + 6, 3, 2, "#4a9a3a"); R(g, kx + 4, y0 + ky + 3, 2, 4, "#4a9a3a"); } oval(g, W / 2, y0 + H - 8, 10, 3, "#f0d898"); }
          if (geh === "outback"){ R(g, W - 14, y0 - 6, 2, 22, "#d8d0c0"); oval(g, W - 13, y0 - 6, 9, 4, "#7a9a6a"); oval(g, W - 16, y0 - 2, 6, 3, "#8aaa7a"); g.drawImage(felsBild(53, 14, 9, "rot"), 4, y0 + 6); }
          if (geh === "sumpf"){ oval(g, 14, y0 + H - 12, 11, 5, "#3a6a6a"); oval(g, 13, y0 + H - 13, 7, 2, "#5a9a8a"); for (let k = 0; k < 7; k++){ R(g, W - 20 + k * 3, y0 + 4 + (k % 2) * 2, 1, 12, "#8a9a4a"); R(g, W - 20 + k * 3, y0 + 3 + (k % 2) * 2, 1, 3, "#6a4a2a"); } }
          if (geh === "bambus"){ for (let k = 0; k < 5; k++){ const bx = W - 22 + k * 4; R(g, bx, y0 - 12 + (k % 2) * 3, 2, 30, "#7ab84a"); for (let y = 0; y < 30; y += 6) R(g, bx, y0 - 12 + (k % 2) * 3 + y, 2, 1, "#4a8a2a"); oval(g, bx + 3, y0 - 10 + (k % 2) * 3, 3, 1, "#5aa83a"); } R(g, 6, y0 + 8, 10, 6, "#6a4228"); R(g, 5, y0 + 6, 12, 2, "#a83a2a"); }
          if (geh === "fluss"){ R(g, 2, y0 + H / 2, W - 4, 7, "#3f8fd0"); R(g, 2, y0 + H / 2, W - 4, 1, "#a8dcf8"); for (let k = 0; k < 4; k++) R(g, 6 + k * 10, y0 + H / 2 + 3, 3, 1, "#c8ecff"); oval(g, W - 10, y0 + 8, 5, 3, "#8a8a94"); oval(g, 8, y0 + H - 6, 4, 2, "#a8a8b0"); }
          if (geh === "polar"){ R(g, 3, y0 + H - 32, W - 6, 28, "#5fa8e0"); R(g, 3, y0 + H - 32, W - 6, 2, "#a8dcf8"); R(g, 3, y0 + H - 12, W - 6, 8, "#4f98d4"); R(g, 7, y0 + H - 27, 12, 4, "#f8f8f8"); R(g, 7, y0 + H - 23, 12, 1, "#a8c8dc"); R(g, W - 20, y0 + H - 11, 10, 3, "#f8f8f8"); R(g, W - 20, y0 + H - 8, 10, 1, "#a8c8dc"); oval(g, W - 12, y0 + 9, 8, 6, "#f8f8f8"); }
          /* Zaun hinten + Seiten */
          const zf = geh === "polar" ? ["#9ab8cc", "#c8dce8"] : geh === "berg" ? ["#7e7e88", "#a4a4ae"] : ["#6a4228", "#b07a44"];
          for (let x = 1; x < W - 1; x += 5) R(g, x, y0, 2, 6, zf[0]); R(g, 0, y0 + 2, W, 2, zf[1]);
          for (let y = y0; y < y0 + H; y += 5){ R(g, 0, y, 2, 4, zf[0]); R(g, W - 2, y, 2, 4, zf[0]); }
          const [vc, vg] = leinwand(W, 10); for (let x = 1; x < W - 1; x += 5) R(vg, x, 2, 2, 7, zf[0]); R(vg, 0, 4, W, 2, zf[1]); R(vg, W / 2 - 4, 2, 8, 7, "rgba(0,0,0,0)");
          vg.clearRect(W / 2 - 5, 0, 10, 10); R(vg, W / 2 - 6, 1, 2, 8, zf[0]); R(vg, W / 2 + 4, 1, 2, 8, zf[0]); R(vg, W / 2 - 6, 0, 12, 2, zf[1]);
          info.vorne = umriss(vc); info.innen = [6, y0 + 10, W - 12, H - 16];
        }
        /* Einrichtung (gekauft) */
        const r = info.innen || info.glas, slots = [[.02, .04], [.62, .0], [.34, .36], [.0, .62], [.66, .58], [.36, .78]];
        (aus || []).map((id, i) => ({ id, s: slots[i % 6] })).sort((a, b) => a.s[1] - b.s[1]).forEach(({ id, s: [fx, fy] }) => { const b = ausBild(id), x = Math.round(r[0] + fx * (r[2] - 20) + 6), y = Math.round(r[1] + fy * (r[3] - 14));
          if (!glas){ g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(x + 10, y + 15, 8, 2, 0, 0, 7); g.fill(); } g.drawImage(b, x, y); });
        if (geh === "voliere"){ g.fillStyle = "rgba(240,240,230,.10)"; for (let x = 2; x < W - 2; x += 6) g.fillRect(x, y0 - 14, 1, H + 12); for (let y = y0 - 14; y < y0 + H - 2; y += 6) g.fillRect(2, y, W - 4, 1); for (let x = 0; x < W; x += 8) R(g, x, y0 - 14, 1, 1, "#8a6a3a"); R(g, 0, y0 - 16, W, 2, "#6a4228"); R(g, 0, y0 - 16, 2, H + 16, "#6a4228"); R(g, W - 2, y0 - 16, 2, H + 16, "#6a4228"); }
        /* Schild mit Tiersymbol */
        R(g, W - 9, y0 - 4, 2, 7, "#6a4228"); R(g, W - 13, y0 - 9, 10, 6, K); R(g, W - 12, y0 - 8, 8, 4, "#e0c08a");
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
        if (def.id === "gaertnerei") for (let k = 4; k < W - 4; k += 5){ R(g, k, y0 + H - 12, 3, 3, ["#e86aa0", "#9a6ac8", "#f0c040"][(k / 5 | 0) % 3]); R(g, k + 1, y0 + H - 9, 1, 3, "#4a9a34"); }
        if (def.id === "glaspalast"){ oval(g, W / 2, y0 + 4, W / 4, 8, "#5a8a7a"); oval(g, W / 2, y0 + 4, W / 4 - 1, 7, "#d0f4f4"); R(g, W / 2 - 1, y0 - 6, 2, 4, "#f0c040"); for (let k = 6; k < W - 6; k += 9){ R(g, k, y0 + H - 16, 2, 10, "#4a9a34"); oval(g, k + 1, y0 + H - 17, 4, 3, "#5ab84a"); } }
      } else if (form === "silo"){
        R(g, 1, y0 + 4, W - 2, H - 6, FARBE.stein[1]); R(g, 1, y0 + 4, 3, H - 6, FARBE.stein[2]); R(g, W - 4, y0 + 4, 3, H - 6, FARBE.stein[0]);
        for (let r = 10; r < H; r += 8) R(g, 1, y0 + r, W - 2, 1, FARBE.stein[0]);
        oval(g, W / 2 - .5, y0 + 4, W / 2 - 1, 6, FARBE.grau[1]); oval(g, W / 2 - 2, y0 + 2, 3, 2, FARBE.grau[2]);
      } else if (form === "markt"){
        for (let k = 0; k < 3; k++){ const x = 2 + k * 16; R(g, x, y0 + 10, 1, H - 14, "#6a4228"); R(g, x + 13, y0 + 10, 1, H - 14, "#6a4228");
          for (let s = 0; s < 14; s += 2) R(g, x + s, y0 + 6, 2, 6, s % 4 === 0 ? ["#d83a2e", "#3e5a8a", "#e0b030"][k] : "#f8f0dc");
          R(g, x + 1, y0 + H - 12, 13, 6, "#a8743f"); for (let p = 0; p < 4; p++) R(g, x + 2 + p * 3, y0 + H - 14, 2, 2, ["#e88a30", "#d83a2e", "#8ccc5a", "#f0c840"][(p + k) % 4]); }
      } else if (form === "rathaus"){
        /* Rathaus der 5. Klasse: Steinsockel, helles Obergeschoss, Uhrturm, Schild */
        wand(g, 2, y0 + 34, W - 4, H - 36, FARBE.stein, "stein");
        wand(g, 3, y0 + 14, W - 6, 22, FARBE.creme, "creme");
        dach(g, 0, y0 - 2, W, 18, FARBE.rot);
        R(g, W / 2 - 8, y0 - 14, 16, 30, FARBE.weiss[1]); R(g, W / 2 - 8, y0 - 14, 2, 30, FARBE.weiss[2]); dach(g, W / 2 - 10, y0 - 26, 20, 13, FARBE.blau, "spitz");
        kreis(g, W / 2, y0 - 5, 4, "#f8f0dc"); R(g, W / 2, y0 - 8, 1, 3, K); R(g, W / 2, y0 - 5, 3, 1, K);
        for (const x of [7, 17, W - 22, W - 12]){ fenster(g, x, y0 + 20, stufe >= 3); if (stufe >= 2) blumenkasten(g, x, y0 + 26); }
        tuer(g, W / 2 - 7, y0 + H - 17, 14, 15, true); R(g, W / 2 - 10, y0 + H - 3, 20, 3, FARBE.stein[2]); R(g, W / 2 - 9, y0 + H - 2, 18, 1, FARBE.stein[0]);
        for (const x of [6, W - 9]) R(g, x, y0 + 36, 3, H - 38, "#f8f0dc");
        R(g, W / 2 - 20, y0 + 35, 40, 10, "#3e2618"); R(g, W / 2 - 19, y0 + 36, 38, 8, "#fff4d8"); pixFlach(g, "RATHAUS", W / 2 - 14, y0 + 37, "#7a1410");   /* Pipo 18.12.: «Rathaus statt 5. Klasse, es spielen auch Kinder aus der 6. Klasse», gut lesbar: dunkle Schrift, heller Grund */
        info.fahne = [W / 2, y0 - 25];
      } else if (form === "kapelle"){
        wand(g, 3, y0 + 18, W - 6, H - 20, FARBE.weiss, "weiss"); dach(g, 1, y0 + 6, W - 2, 12, FARBE.braun);
        R(g, W / 2 - 4, y0 - 8, 8, 16, FARBE.weiss[1]); dach(g, W / 2 - 6, y0 - 14, 12, 8, FARBE.grau, "spitz"); kreis(g, W / 2, y0 + 1, 2, "#f0c040");
        tuer(g, W / 2 - 4, y0 + H - 13, 8, 11); fenster(g, 6, y0 + 24, stufe >= 3); fenster(g, W - 11, y0 + 24, stufe >= 3);
      } else if (form === "raumhafen"){
        /* Pipo 18.12.: «Weltraumbahnhof, damit man auf die Planeten des Sonnensystems fliegen kann» */
        R(g, 2, y0 + H - 14, W - 4, 12, "#9a9aa4"); R(g, 2, y0 + H - 14, W - 4, 1, "#c8c8d0"); for (let k = 6; k < W - 6; k += 10) R(g, k, y0 + H - 8, 6, 1, "#f0c040");
        R(g, 6, y0 + H - 20, 4, 18, "#d83a2e"); for (let yy = y0 + 2; yy < y0 + H - 14; yy += 6){ R(g, 6, yy, 14, 1, "#84848e"); linie(g, 6, yy, 20, yy + 6, "#84848e"); } R(g, 6, y0, 1, H - 14, "#84848e"); R(g, 19, y0, 1, H - 14, "#84848e"); R(g, 19, y0 + 14, 8, 2, "#84848e");
        const rs = Math.max(1, Math.min(4, (S && S.rakete) || 1)), rx = 30, rh = 34 + rs * 4, ry = y0 + H - 14 - rh;
        if (rs >= 3){ R(g, rx - 5, ry + rh - 18, 4, 16, "#e8e8f0"); R(g, rx + 13, ry + rh - 18, 4, 16, "#e8e8f0"); R(g, rx - 5, ry + rh - 20, 4, 2, "#d83a2e"); R(g, rx + 13, ry + rh - 20, 4, 2, "#d83a2e"); }
        R(g, rx, ry + 8, 12, rh - 8, "#f4f4f8"); R(g, rx, ry + 8, 2, rh - 8, "#ffffff"); R(g, rx + 10, ry + 8, 2, rh - 8, "#c8c8d0");
        for (let k = 0; k < 6; k++) R(g, rx + 2 + k, ry + 7 - Math.round(k * 1.1), 8 - k * 2 > 0 ? Math.max(1, 8 - k * 2) : 1, 1, "#d83a2e"); R(g, rx + 2, ry + 4, 8, 4, "#d83a2e"); R(g, rx + 4, ry, 4, 4, "#d83a2e"); R(g, rx + 5, ry - 2, 2, 2, "#d83a2e");
        kreis(g, rx + 6, ry + 16, 3, "#3a3a44"); kreis(g, rx + 6, ry + 16, 2, "#8ac8f0"); R(g, rx + 5, ry + 15, 1, 1, "#ffffff");
        R(g, rx, ry + 26, 12, 2, rs >= 2 ? "#3e5a8a" : "#d83a2e"); if (rs >= 4) R(g, rx, ry + 32, 12, 2, "#f0c040");
        R(g, rx - 4, ry + rh - 8, 4, 8, "#d83a2e"); R(g, rx + 12, ry + rh - 8, 4, 8, "#d83a2e"); R(g, rx + 3, ry + rh, 6, 2, "#3a3a44");
        pixText(g, "SONNWEID " + rs, 4, y0 + H - 12, "#2a2a32");
        wand(g, W - 26, y0 + H - 34, 22, 20, FARBE.weiss, "weiss"); dach(g, W - 28, y0 + H - 40, 26, 7, FARBE.grau); fenster(g, W - 22, y0 + H - 28, stufe >= 3); tuer(g, W - 12, y0 + H - 26, 6, 10);
        R(g, W - 14, y0 + H - 52, 1, 12, "#84848e"); oval(g, W - 14, y0 + H - 54, 6, 3, "#e8e8f0"); oval(g, W - 14, y0 + H - 55, 4, 1, "#c8c8d0"); R(g, W - 14, y0 + H - 58, 1, 3, "#d83a2e");
        info.rauch = []; info.fahne = [W - 6, y0 + H - 40];
      } else if (form === "turm" || form === "sternwarte" || form === "burg"){
        if (form === "burg"){
          wand(g, 4, y0 + 18, W - 8, H - 20, FARBE.stein, "stein");
          for (let k = 4; k < W - 6; k += 6) R(g, k, y0 + 14, 4, 4, FARBE.stein[1]);
          for (const tx of [0, W - 14]){ wand(g, tx, y0 + 6, 14, H - 8, FARBE.stein, "stein"); dach(g, tx - 1, y0 - 6, 16, 12, FARBE.blau, "spitz"); fenster(g, tx + 4, y0 + 22, stufe >= 3); }
          R(g, W / 2 - 7, y0 + H - 18, 14, 16, "#3a2a22"); R(g, W / 2 - 6, y0 + H - 17, 12, 15, "#6a4228"); for (let k = 0; k < 12; k += 3) R(g, W / 2 - 6 + k, y0 + H - 17, 1, 15, "#3a2a22");
          info.fahne = [7, y0 - 6];
          if (def.id === "sonnenpalast"){ for (const tx of [0, W - 14]) dach(g, tx - 1, y0 - 6, 16, 12, ["#a87a10", "#e0a820", "#f8d860"], "spitz"); dach(g, W / 2 - 12, y0 + 2, 24, 14, ["#a87a10", "#e0a820", "#f8d860"], "spitz"); kreis(g, W / 2, y0 + 22, 4, "#f8d860"); for (let k = 0; k < 8; k++){ const a2 = k / 8 * 6.28; R(g, W / 2 + Math.round(Math.cos(a2) * 7), y0 + 22 + Math.round(Math.sin(a2) * 7), 1, 1, "#f0c040"); } }
        } else if (form === "sternwarte"){
          wand(g, 2, y0 + 16, W - 4, H - 18, FARBE.weiss, "weiss"); oval(g, W / 2 - .5, y0 + 14, W / 2 - 2, 12, FARBE.blau[1]); oval(g, W / 2 - 4, y0 + 8, 5, 4, FARBE.blau[2]);
          R(g, W / 2 - 2, y0 + 3, 4, 12, "#22345a"); tuer(g, W / 2 - 4, y0 + H - 13, 8, 11);
          if (def.id === "planetarium"){ oval(g, W / 2 - .5, y0 + 14, W / 2 - 2, 12, "#1e2c54"); for (let k = 0; k < 10; k++) R(g, 6 + ((k * 13) % (W - 12)), y0 + 6 + ((k * 7) % 12), 1, 1, k % 3 ? "#f8f0dc" : "#f8e070"); R(g, 4, y0 + 24, W - 8, 2, "#f0c040"); }
        } else {
          wand(g, 4, y0 + 8, W - 8, H - 10, FARBE.stein, "stein"); for (let k = 4; k < W - 6; k += 6) R(g, k, y0 + 4, 4, 4, FARBE.stein[1]);
          fenster(g, W / 2 - 2, y0 + 16, stufe >= 3); fenster(g, W / 2 - 2, y0 + 32, stufe >= 3); tuer(g, W / 2 - 4, y0 + H - 13, 8, 11); info.fahne = [W / 2, y0 + 4];
          /* jeder Turm anders (Pipo 18.12.) */
          if (def.id === "leuchtturm"){ for (let yy = y0 + 10; yy < y0 + H - 14; yy += 10) R(g, 4, yy, W - 8, 5, "#d83a2e"); R(g, W / 2 - 6, y0 - 6, 12, 10, "#3a3a44"); R(g, W / 2 - 4, y0 - 4, 8, 6, "#f8e070"); R(g, W / 2 - 7, y0 - 9, 14, 3, "#d83a2e"); info.fahne = null; }
          else if (def.id === "wetterstation"){ R(g, W / 2, y0 - 12, 1, 14, "#3a3a44"); R(g, W / 2 - 6, y0 - 12, 13, 1, "#3a3a44"); for (const dx of [-6, 6]) kreis(g, W / 2 + dx, y0 - 12, 2, "#e8e8f0"); R(g, W - 10, y0 + 14, 6, 8, "#f8f8f8"); R(g, W - 9, y0 + 16, 4, 1, "#3e6ab0"); info.fahne = null; }
          else if (def.id === "rathausturm"){ kreis(g, W / 2, y0 + 12, 6, K); kreis(g, W / 2, y0 + 12, 5, "#f8f0dc"); R(g, W / 2, y0 + 8, 1, 4, K); R(g, W / 2, y0 + 12, 3, 1, K); dach(g, 2, y0 - 8, W - 4, 12, FARBE.blau, "spitz"); info.fahne = null; }
          else if (def.id === "vogelwarte"){ wand(g, 4, y0 + 8, W - 8, H - 10, FARBE.holz || FARBE.braun, "holz"); fenster(g, W / 2 - 2, y0 + 16, stufe >= 3); tuer(g, W / 2 - 4, y0 + H - 13, 8, 11); dach(g, 0, y0 - 2, W, 8, FARBE.gruen || FARBE.braun, "spitz"); R(g, W / 2 + 4, y0 - 6, 4, 3, "#3e6ab0"); R(g, W / 2 + 8, y0 - 5, 1, 1, "#f0a020"); info.fahne = null; }
        }
      } else {
        /* normales Haus: Dach oben, Wand unten */
        const dh = Math.round(H * .55), wy = y0 + dh - 2, dform = hid % 4, mitte = W / 2;
        wand(g, 2, wy, W - 4, H - dh, wf, a.wand);
        /* Dachform je Gebäude: 0 Satteldach, 1 Quergiebel, 2 spitzes Dach, 3 Gauben */
        if (dform === 2) dach(g, 0, y0 - 8, W, dh + 6, df, "spitz"); else dach(g, 0, y0 - 2, W, dh, df);
        if (dform === 1){ const gw = Math.min(W - 8, 22); dach(g, mitte - gw / 2, y0 - 10, gw, dh + 2, df, "spitz"); R(g, mitte - 3, y0 + dh - 12, 6, 6, wf[1]); R(g, mitte - 2, y0 + dh - 11, 4, 4, "#8ac8e8"); R(g, mitte - 2, y0 + dh - 11, 2, 2, "#d0f0ff"); }
        if (dform === 3) for (const gx2 of (W >= 40 ? [8, W - 16] : [mitte - 4])){ R(g, gx2, y0 + 3, 8, 7, wf[1]); R(g, gx2 + 2, y0 + 5, 4, 4, "#8ac8e8"); R(g, gx2 + 2, y0 + 5, 2, 1, "#d0f0ff"); dach(g, gx2 - 1, y0 - 1, 10, 4, df, "spitz"); }
        const tf = ["#6a4228", "#3e6a8a", "#a83a2e", "#4a7a3a", "#5a3a6a"][hid % 5];
        if (a.tor) tuer(g, mitte - 8, y0 + H - 15, 16, 13, true); else { tuer(g, mitte - 4, y0 + H - 13, 8, 11); R(g, mitte - 3, y0 + H - 12, 6, 4, tf); R(g, mitte + 2, y0 + H - 7, 1, 1, "#f0c040"); }
        const fx = [8, W - 13]; if (W >= 48) fx.push(mitte - 18, mitte + 13);
        const laden = ["#3e6a8a", "#a83a2e", "#4a7a3a", "#d8a020"][(hid >> 3) % 4], mitLaden = (hid >> 5) % 3 === 0;
        for (const x of (W >= 48 ? [6, W - 11] : fx)){ fenster(g, x, wy + 4, stufe >= 3); if (mitLaden){ R(g, x - 3, wy + 3, 2, 7, laden); R(g, x + 6, wy + 3, 2, 7, laden); } if (stufe >= 2) blumenkasten(g, x, wy + 10); }
        const SCHILD = { scheune: "korn", huehnerhaus: "ei", kuhstall: "milch", schafstall: "wolle", bienenhaus: "honig", pferdestall: "hufeisen", schmiede: "hufeisen", schule: "buch", kapelle: "glocke", bibliothek: "buch", eierhof: "ei", kaninchenstall: "pfote", silo: "korn", museum: "stern", hotel: "stern", dorfhaus: "herz", turnhalle: "stern", schwimmbad: "fisch", feuerwehr: "glocke", theater: "note", bahnhof: "brief", seilbahn: "stern", bergbahn: "stern", alphuette: "kaese", gasthaus: "krug", sennerei: "kaese", erzschmelze: "werkzeug" };
        const sch = a.schild || SCHILD[def.id]; if (sch) symbol(g, sch, mitte - 5, wy + 1);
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
      /* Bau-Zeitalter, gut sichtbar */
      if (!form){ const dh = Math.round(H * .55), wy = y0 + dh - 2;
        if (zeit >= 1){ R(g, 2, y0 + H - 7, W - 4, 5, "#7e7e88"); for (let x = 2; x < W - 2; x += 6) R(g, x, y0 + H - 7, 1, 5, "#5a5a64"); R(g, 2, y0 + H - 5, W - 4, 1, "#5a5a64"); R(g, 2, y0 + H - 7, W - 4, 1, "#a4a4ae");
          /* Türmchen auf dem Dach */ const tx = W - 14; R(g, tx, y0 - 10, 8, 12, wf[1]); R(g, tx, y0 - 10, 1, 12, wf[0]); R(g, tx + 2, y0 - 7, 4, 4, "#8ac8e8"); dach(g, tx - 2, y0 - 17, 12, 8, df, "spitz"); }
        if (zeit >= 2){ for (let x = 6; x < W - 6; x += 8) R(g, x, wy + 1, 1, H - dh - 8, "#3a2a1e"); R(g, 2, wy + Math.round((H - dh) / 2) - 2, W - 4, 1, "#3a2a1e"); R(g, 2, wy, W - 4, 1, "#3a2a1e");
          /* Banner links und rechts */ for (const [x, f] of [[3, "#d83a2e"], [W - 7, "#3e6ab0"]]){ R(g, x + 1, y0 - 6, 1, 10, "#3a3a44"); R(g, x + 2, y0 - 6, 3, 6, f); R(g, x + 2, y0, 1, 1, f); R(g, x + 4, y0, 1, 1, f); } }
        if (zeit >= 3){ for (let x = 4; x < W - 4; x += 7) R(g, x, y0 + 2, 1, 1, "#fff8c0"); R(g, 0, y0 + Math.round(H * .55) - 3, W, 1, "#f8d860"); } }
      /* Stufen-Schild neben der Tür */
      if (stufe >= 2 && form !== "gehege"){ const z = String(stufe), sw = z.length * 4 + 3, sx = 2, sy = y0 + H - 15; R(g, sx - 1, sy - 1, sw + 2, 9, K); R(g, sx, sy, sw, 7, zeit === 3 ? "#f0c040" : zeit === 2 ? "#c8d0e0" : zeit === 1 ? "#d8d8e0" : "#e0c08a"); pixText(g, z, sx + 3, sy + 2, "#fff"); }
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

  /* Einrichtung für Gehege: kleine Pixelbilder 16 × 12 */
  /* Einrichtung der Gehege, 20 × 16 mit Licht und Schatten (Pipo 17.12.: «die Verzierungen sehen sehr schlecht aus» → neu gezeichnet) */
  function ausBild(id){
    return einmal("aus2" + id, () => {
      const [c, g] = leinwand(20, 16), r = (x, y, w, h, f) => R(g, x, y, w, h, f), o = (x, y, a, b, f) => oval(g, x, y, a, b, f);
      const holz = ["#4a2e1a", "#6a4228", "#8a5a32", "#b07a44"], stein = ["#4a4a54", "#6a6a74", "#8a8a94", "#b0b0ba"], wasser = ["#2e6ab0", "#3f8fd0", "#6ab8f0", "#c8ecff"], eis = ["#9ab8cc", "#c8dce8", "#e8f2f8", "#ffffff"];
      const fels = (x, y, a, b, p) => { o(x, y + 1, a, b, p[0]); o(x, y, a, b, p[1]); o(x - a * .25, y - b * .3, a * .65, b * .55, p[2]); o(x - a * .4, y - b * .5, a * .25, b * .2, p[3]); };
      const pfosten = (x, y, h) => { r(x, y, 2, h, holz[1]); r(x, y, 1, h, holz[3]); };
      const wasserFl = (x, y, a, b, rand) => { o(x, y, a + 1, b + 1, rand); o(x, y, a, b, wasser[1]); o(x - 1, y - 1, a * .6, b * .5, wasser[2]); r(x - a * .4, y - 1, 3, 1, wasser[3]); };
      switch (id){
        case "sitzstange": pfosten(2, 3, 12); pfosten(16, 3, 12); r(2, 5, 16, 2, holz[2]); r(2, 5, 16, 1, holz[3]); r(4, 10, 14, 2, holz[2]); r(4, 10, 14, 1, holz[3]); r(8, 3, 3, 2, "#3e6ab0"); r(10, 2, 2, 2, "#3e6ab0"); r(12, 3, 1, 1, "#e0a020"); break;
        case "nistkasten": pfosten(9, 8, 8); r(4, 2, 12, 8, holz[3]); r(4, 2, 1, 8, holz[2]); r(15, 2, 1, 8, holz[1]); r(3, 0, 14, 3, "#a8402e"); r(3, 0, 14, 1, "#d06040"); o(10, 5, 2, 2, "#2a1a12"); r(9, 8, 3, 1, holz[1]); break;
        case "vogelbad": r(9, 7, 3, 8, stein[2]); r(9, 7, 1, 8, stein[3]); r(6, 14, 9, 2, stein[1]); o(10, 6, 8, 3, stein[1]); o(10, 5, 7, 2, wasser[1]); r(6, 5, 3, 1, wasser[3]); r(14, 2, 3, 3, "#c8602a"); r(16, 3, 2, 1, "#e0a020"); break;
        case "futterhaus": pfosten(9, 8, 8); r(4, 4, 12, 5, holz[3]); r(5, 6, 10, 2, "#e0b030"); r(6, 6, 2, 1, "#f8d860"); r(2, 1, 16, 3, "#3f7a2e"); r(2, 1, 16, 1, "#5a9a40"); r(4, 4, 1, 4, holz[1]); r(15, 4, 1, 4, holz[1]); break;
        case "schaukel": pfosten(3, 0, 16); pfosten(15, 0, 16); r(3, 0, 14, 2, holz[1]); r(6, 2, 1, 9, "#4a3a2a"); r(13, 2, 1, 9, "#4a3a2a"); r(5, 11, 10, 2, "#d83a2e"); r(5, 11, 10, 1, "#f07060"); break;
        case "mondlampe": r(9, 6, 2, 10, "#3a3a44"); r(6, 14, 8, 2, "#3a3a44"); o(10, 4, 5, 4, "#f8f0c0"); o(9, 3, 3, 2, "#ffffff"); o(12, 3, 3, 3, "#d8d0a0"); r(4, 0, 1, 1, "#f8f0c0"); r(16, 2, 1, 1, "#f8f0c0"); break;
        case "traenke": case "schale": r(2, 8, 16, 6, stein[1]); r(2, 8, 16, 1, stein[3]); r(3, 9, 14, 3, wasser[1]); r(4, 9, 5, 1, wasser[3]); r(2, 13, 16, 2, stein[0]); if (id === "traenke"){ pfosten(15, 1, 8); r(13, 1, 5, 2, stein[2]); r(15, 3, 1, 5, wasser[2]); } break;
        case "unterstand": pfosten(2, 5, 11); pfosten(16, 5, 11); r(0, 2, 20, 4, holz[3]); r(0, 2, 20, 1, "#d0985a"); for (let k = 0; k < 20; k += 4) r(k, 3, 1, 3, holz[1]); r(4, 12, 12, 3, "#e0b030"); r(5, 11, 4, 1, "#f8d860"); break;
        case "buerste": pfosten(9, 2, 14); r(4, 5, 12, 4, holz[3]); r(4, 5, 12, 1, "#d0985a"); for (let k = 4; k < 16; k += 2) r(k, 9, 1, 3, "#3a2a22"); r(6, 14, 8, 2, holz[0]); break;
        case "heuraufe": case "futterkrippe": case "futterkorb": if (id === "futterkorb"){ pfosten(9, 0, 6); } r(2, 6, 16, 8, holz[2]); r(2, 6, 16, 1, holz[3]); o(10, 6, 7, 3, "#e0b030"); for (let k = 0; k < 8; k++) r(4 + k * 2, 3 + (k % 3), 1, 3, "#f8d860"); for (let k = 3; k < 18; k += 3) r(k, 7, 1, 7, holz[1]); r(2, 13, 16, 2, holz[0]); break;
        case "strohbett": o(10, 11, 9, 4, "#c89020"); o(10, 10, 8, 3, "#e0b030"); for (let k = 0; k < 9; k++) r(3 + k * 2, 8 + (k % 3), 2, 1, "#f8d860"); r(5, 12, 2, 1, "#a87018"); r(13, 12, 2, 1, "#a87018"); break;
        case "sandbad": case "duene": o(10, 11, 9, 4, "#c8a860"); o(10, 10, 8, 3, "#e8d090"); o(8, 9, 4, 1, "#f8e8b0"); for (const [x, y] of [[5, 11], [13, 10], [10, 12]]) r(x, y, 1, 1, "#a88a50"); if (id === "duene"){ r(15, 6, 1, 4, "#4a9a3a"); r(14, 7, 3, 1, "#4a9a3a"); } break;
        case "baumhoehle": o(10, 10, 9, 5, holz[1]); r(1, 6, 18, 8, holz[2]); o(1, 10, 2, 4, "#c8955a"); o(1, 10, 1, 3, holz[3]); r(1, 6, 18, 1, holz[3]); o(15, 10, 3, 3, "#1e140c"); r(5, 8, 6, 1, holz[1]); r(3, 5, 3, 2, "#4e8a3a"); r(12, 5, 4, 1, "#4e8a3a"); break;
        case "teich": case "becken": case "tauchbecken": case "wasserloch": wasserFl(10, 9, 9, 5, id === "wasserloch" ? "#8a6a3a" : id === "teich" ? "#4e8a3a" : stein[2]); if (id === "teich"){ o(15, 8, 2, 1, "#3f8a34"); r(15, 7, 1, 1, "#f8c8d4"); r(2, 3, 1, 5, "#5a8a3a"); r(1, 2, 2, 2, "#7a5a32"); } if (id === "tauchbecken") r(2, 4, 6, 2, eis[3]); break;
        case "laubhaufen": o(10, 11, 9, 4, "#a84a1a"); o(10, 10, 8, 4, "#c86a2a"); for (const [x, y, f] of [[4, 8, "#e0a030"], [8, 7, "#a84a2a"], [12, 9, "#e0c040"], [6, 11, "#d87a30"], [15, 8, "#f0c040"], [10, 6, "#e08a30"]]) r(x, y, 3, 2, f); break;
        case "kletterbaum": case "ast": r(9, 3, 3, 13, holz[1]); r(9, 3, 1, 13, holz[3]); linie(g, 10, 6, 2, 3, holz[2]); linie(g, 10, 7, 2, 4, holz[1]); linie(g, 11, 9, 18, 6, holz[2]); linie(g, 11, 10, 18, 7, holz[1]); if (id === "kletterbaum"){ o(3, 2, 3, 2, "#3f8a34"); o(18, 5, 3, 2, "#3f8a34"); r(6, 13, 8, 3, "#5a3a22"); } break;
        case "salzstein": r(7, 10, 6, 6, holz[1]); r(5, 4, 10, 7, "#e8e4dc"); r(5, 4, 10, 1, "#ffffff"); r(14, 5, 1, 6, "#c8c4bc"); r(6, 6, 2, 2, "#f8f8f8"); break;
        case "kletterfels": fels(10, 10, 9, 5, stein); r(6, 6, 1, 1, "#e04a3a"); r(11, 4, 1, 1, "#3e6ab0"); r(14, 8, 1, 1, "#f0c030"); r(4, 4, 5, 1, "#4e8a3a"); break;
        case "aussicht": fels(10, 11, 9, 4, stein); r(6, 2, 8, 6, stein[2]); r(6, 2, 8, 1, stein[3]); r(13, 3, 1, 5, stein[0]); r(6, 1, 8, 1, "#4e8a3a"); break;
        case "felsen": fels(8, 10, 7, 4, ["#8a6a42", "#b08a5a", "#c8a878", "#e8d0a8"]); fels(15, 12, 4, 3, ["#8a6a42", "#b08a5a", "#c8a878", "#e8d0a8"]); break;
        case "riff": fels(10, 10, 9, 5, ["#2a3a5a", "#4a5a7a", "#6a7a9a", "#8a9aba"]); o(9, 11, 3, 2, "#101828"); r(4, 4, 2, 4, "#e8706a"); r(15, 5, 2, 3, "#f0a040"); break;
        case "hoehle": case "versteck": fels(10, 9, 9, 6, id === "versteck" ? ["#6a4a2a", "#8a6a42", "#a8885a", "#c8a878"] : stein); o(10, 12, 4, 3, "#1e140c"); r(6, 14, 8, 2, "#1e140c"); r(3, 3, 4, 1, "#4e8a3a"); break;
        case "schneehoehle": fels(10, 9, 9, 6, eis); o(10, 12, 4, 3, "#4a6a8a"); r(6, 14, 8, 2, "#4a6a8a"); r(9, 11, 2, 1, "#2a3a5a"); break;
        case "wasserfall": fels(4, 8, 4, 7, stein); fels(16, 8, 4, 7, stein); r(7, 0, 6, 12, wasser[1]); for (let k = 0; k < 4; k++) r(8 + k, (k * 3) % 8, 1, 4, wasser[3]); o(10, 13, 8, 3, wasser[2]); r(4, 13, 2, 1, "#ffffff"); r(14, 12, 2, 1, "#ffffff"); break;
        case "schneehuegel": o(10, 11, 9, 5, eis[1]); o(9, 10, 8, 4, eis[2]); o(7, 8, 4, 2, eis[3]); r(14, 6, 1, 4, "#5a4a3a"); r(13, 6, 3, 1, "#3f6a34"); r(13, 4, 3, 2, "#3f6a34"); break;
        case "eisberg": o(10, 13, 9, 3, wasser[1]); r(3, 4, 7, 9, eis[2]); r(8, 1, 6, 12, eis[2]); r(12, 6, 5, 7, eis[1]); r(3, 4, 2, 9, eis[3]); r(8, 1, 2, 12, eis[3]); r(1, 12, 18, 2, wasser[2]); break;
        case "rutsche": fels(5, 8, 5, 7, eis); for (let k = 0; k < 12; k++){ r(7 + k, 3 + k * .9, 2, 2, wasser[3]); r(7 + k, 5 + k * .9, 2, 1, wasser[2]); } o(17, 14, 3, 2, wasser[1]); break;
        case "schollen": r(0, 6, 20, 10, wasser[1]); for (const [x, y, w] of [[1, 7, 6], [9, 10, 7], [13, 5, 6], [3, 12, 5]]){ r(x, y, w, 3, eis[2]); r(x, y, w, 1, eis[3]); r(x, y + 3, w, 1, eis[0]); } break;
        case "fischkiste": r(2, 6, 16, 8, holz[2]); r(2, 6, 16, 1, holz[3]); r(2, 10, 16, 1, holz[1]); for (const [x, y, f] of [[3, 4, "#9ab8d0"], [8, 3, "#c8a868"], [13, 4, "#9ab8d0"]]){ r(x, y, 5, 3, f); r(x + 5, y + 1, 1, 1, f); r(x + 1, y + 1, 1, 1, "#2a2a2a"); } break;
        case "lianen": r(0, 0, 20, 2, "#3f7a2e"); for (const x of [3, 9, 15]){ for (let y = 1; y < 15; y++) r(x + Math.round(Math.sin(y / 3 + x) * 1), y, 1, 1, "#3f8a34"); r(x - 1, 5, 3, 2, "#62b04a"); r(x, 10, 3, 2, "#62b04a"); } r(9, 12, 2, 2, "#e04a8a"); break;
        case "baumhaus": r(9, 8, 3, 8, holz[1]); r(9, 8, 1, 8, holz[3]); r(2, 3, 16, 6, holz[3]); r(2, 3, 16, 1, "#d0985a"); r(1, 0, 18, 4, "#8a3a2a"); r(1, 0, 18, 1, "#b05a40"); r(6, 5, 3, 3, "#3a2a22"); r(12, 5, 3, 3, "#8ac8e8"); for (let y = 9; y < 16; y += 2) r(13, y, 4, 1, holz[2]); break;
        case "haengebruecke": pfosten(0, 2, 12); pfosten(18, 2, 12); for (let k = 2; k < 18; k += 2){ const y = 8 + Math.round(Math.sin((k - 2) / 16 * Math.PI) * 3); r(k, y, 2, 2, holz[3]); r(k, y + 2, 2, 1, holz[1]); } linie(g, 1, 3, 18, 3, "#8a6a3a"); linie(g, 1, 4, 9, 9, "#8a6a3a"); linie(g, 18, 4, 10, 9, "#8a6a3a"); break;
        case "bananen": r(9, 5, 3, 11, "#8a7a3a"); r(9, 5, 1, 11, "#a89a4a"); o(4, 4, 5, 2, "#3f8a34"); o(16, 4, 5, 2, "#3f8a34"); o(10, 2, 3, 3, "#4a9a3a"); o(5, 3, 3, 1, "#62b04a"); for (let k = 0; k < 3; k++) r(11 + k, 6 + k, 2, 3, "#f0d040"); r(11, 6, 1, 1, "#f8e880"); break;
        case "haengematte": pfosten(0, 1, 15); pfosten(18, 1, 15); for (let k = 2; k < 18; k++){ const y = 5 + Math.round(Math.sin((k - 2) / 16 * Math.PI) * 5); r(k, y, 1, 3, k % 3 === 0 ? "#f0c040" : k % 3 === 1 ? "#d83a2e" : "#3e6ab0"); } break;
        case "akazie": r(9, 6, 2, 10, holz[1]); linie(g, 10, 7, 5, 4, holz[1]); linie(g, 10, 7, 15, 4, holz[1]); o(10, 3, 10, 3, "#4a7a2a"); o(10, 2, 8, 2, "#6a9a3a"); o(7, 1, 3, 1, "#8ab858"); break;
        case "termiten": o(10, 14, 7, 2, "#8a5a32"); r(5, 4, 10, 11, "#b07a44"); r(7, 0, 5, 5, "#b07a44"); r(5, 4, 2, 11, "#c8955a"); r(13, 6, 2, 9, "#8a5a32"); for (const [x, y] of [[8, 7], [11, 10], [9, 3]]) r(x, y, 1, 1, "#4a2e1a"); break;
        case "korallen": for (const [x, f, h] of [[3, "#e8706a", 10], [9, "#f0a040", 13], [15, "#c870c8", 9]]){ r(x, 16 - h, 2, h, f); r(x - 2, 16 - h + 3, 2, 1, f); r(x - 2, 16 - h + 1, 1, 2, f); r(x + 2, 16 - h + 5, 2, 1, f); r(x + 3, 16 - h + 3, 1, 2, f); r(x, 16 - h, 1, 2, "#fff0e0"); } break;
        case "wrack": r(1, 8, 18, 6, holz[1]); r(1, 8, 18, 1, holz[3]); for (let k = 3; k < 19; k += 4) r(k, 9, 1, 5, holz[0]); r(6, 1, 2, 8, holz[0]); r(8, 2, 6, 4, "#d8d0c0"); r(8, 2, 6, 1, "#ffffff"); o(14, 11, 2, 2, "#1e2a44"); r(2, 14, 4, 2, "#3f8a34"); break;
        case "truhe": r(3, 6, 14, 9, holz[2]); r(3, 4, 14, 4, holz[3]); r(3, 4, 14, 1, "#d0985a"); r(3, 8, 14, 1, holz[0]); r(9, 8, 2, 3, "#f0c040"); r(4, 2, 3, 2, "#f0c040"); r(12, 1, 2, 3, "#e0e8f0"); r(4, 2, 1, 1, "#fff8c0"); break;
        case "seegras": for (const [x, f] of [[2, "#3f8a34"], [6, "#4e9a3a"], [10, "#3f8a34"], [14, "#5ab84a"], [17, "#3f8a34"]]) for (let y = 2 + (x % 4); y < 16; y++) r(x + Math.round(Math.sin(y / 2 + x) * 1), y, 2, 1, f); break;
        case "blasen": for (const [x, y, rr] of [[5, 11, 3], [11, 6, 4], [15, 12, 2], [7, 3, 2], [16, 3, 1]]){ kreis(g, x, y, rr, "#a8dcf8"); kreis(g, x, y, rr - 1, "rgba(0,0,0,0)"); R(g, x - rr + 1, y - rr + 1, 1, 1, "#ffffff"); } break;
        case "lampe": r(9, 0, 2, 3, "#3a3a44"); r(5, 3, 10, 3, stein[1]); r(5, 3, 10, 1, stein[3]); r(6, 6, 8, 1, "#f8d860"); r(4, 7, 12, 2, "rgba(248,216,96,.45)"); r(3, 9, 14, 3, "rgba(248,216,96,.25)"); break;
        case "kaktus": o(10, 15, 6, 1, "#c8a860"); r(8, 2, 4, 13, "#3f8a34"); r(8, 2, 1, 13, "#62b04a"); r(3, 6, 3, 5, "#3f8a34"); r(3, 10, 5, 2, "#3f8a34"); r(14, 4, 3, 5, "#3f8a34"); r(12, 8, 5, 2, "#3f8a34"); r(9, 1, 2, 2, "#e890b0"); for (const [x, y] of [[11, 5], [11, 9], [4, 7], [15, 6]]) r(x, y, 1, 1, "#d8f0c0"); break;
        default: fels(10, 10, 8, 5, holz);
      }
      return umriss(c);
    });
  }
  function einrichten(geh){
    const typ = gehegeTyp(geh), liste = (D().EINRICHTUNG || {})[typ] || [], hat = (geh === "weide" ? (S.weideAus ||= []) : (S.bau[geh].aus ||= []));
    menu("Gehege einrichten", `<p>Mit diesen Sachen fühlen sich die Tiere wohl: jede Sache gibt <b>+3 Glück</b>, und das Glück sinkt langsamer. Kaufen kostet Waren aus dem Lager und eine Aufgabe.</p><div class="kh-gebs">${liste.map(e => { const schon = hat.includes(e.id), ok = Object.entries(e.kosten).every(([k, v]) => (S.lager[k] || 0) >= v);
      return `<button class="kh-geb kh-deko${schon || !ok ? " zu" : ""}" data-ein="${e.id}" ${schon ? `data-nein="Diese Sache hat das Gehege schon."` : !ok ? `data-nein="${E(fehltText(e.kosten))}"` : ""}><img src="${ausUrl(e.id)}" alt=""><b>${E(e.name)}</b><small>${schon ? "schon da" : !ok ? "zu wenig im Lager" : "1 Aufgabe"}</small>${schon ? "" : `<span class="kh-kost">${Object.entries(e.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span>`}</button>`; }).join("")}</div><p class="kh-klein">${hat.length} von ${liste.length} Sachen eingerichtet.</p>`, [], true);
    ov.querySelectorAll("[data-ein]").forEach(x => x.onclick = () => { const e = liste.find(e => e.id === x.dataset.ein), r = bereich(geh) || [5 * T, 16 * T, 0, 0];
      arbeit(r[0] + r[2] / 2, r[1] + r[3], () => { for (const [k, v] of Object.entries(e.kosten)) S.lager[k] -= v; const jetztHat = geh === "weide" ? (S.weideAus ||= []) : (S.bau[geh].aus ||= []); if (!jetztHat.includes(e.id)) jetztHat.push(e.id); S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; log(S.ich, `hat ${e.name} ins Gehege gestellt`); setTimeout(tiereNeu, 30); }, 5, () => einrichten(geh)); });
  }
  const ausUrl = id => urlCache["au" + id] ||= ausBild(id).toDataURL();
  function stern(g, x, y, f){ R(g, x, y - 2, 1, 5, f); R(g, x - 2, y, 5, 1, f); R(g, x - 1, y - 1, 3, 3, f); }
  /* ================= Deko ================= */
  const BUNT = ["#d83a2e", "#f0c030", "#3e6ab0", "#8060a8", "#f4f0e8", "#3f8a34"];
  function dekoFamilie(id, g, y){
    const [f, a, b] = id.split("_"), i = +a;
    if (f === "st" || f === "gs"){ R(g, 2, y + 9, 12, 5, "#84848e"); R(g, 2, y + 9, 12, 1, "#a4a4ae"); const t = tierSprite(a, 0, false), sc = Math.min(1, 14 / t.width, 16 / t.height);
      g.drawImage(t, Math.round(8 - t.width * sc / 2), Math.round(y + 9 - t.height * sc), Math.round(t.width * sc), Math.round(t.height * sc)); g.globalCompositeOperation = "source-atop"; R(g, 0, 0, 16, y + 9, f === "gs" ? "rgba(240,192,64,.85)" : "rgba(170,170,180,.85)"); g.globalCompositeOperation = "source-over"; return true; }
    if (f === "bl"){ R(g, 1, y + 9, 14, 5, "#6a4228"); for (let k = 0; k < 5; k++){ R(g, 2 + k * 3, y + 6, 1, 3, "#3f8a34"); R(g, 1 + k * 3, y + 4, 3, 2, i === 5 ? BUNT[k] : BUNT[i]); R(g, 2 + k * 3, y + 4, 1, 1, "#f8e080"); } return true; }
    if (f === "fa"){ R(g, 3, y - 10, 2, 24, "#84848e"); for (let r = 0; r < 6; r++) for (let x = 0; x < 9 - Math.abs(r - 3) * 2; x++) R(g, 5 + x, y - 9 + r, 1, 1, i === 5 ? ((x + r) % 2 ? "#2a2a2a" : "#f8f8f8") : ["#d83a2e", "#3e6ab0", "#3f8a34", "#f0c030", "#8060a8"][i]); return true; }
    if (f === "la"){ const c = ["#f8d860", "#f08070", "#8ac8f0", "#8ae070", "#e0e0e8"][i]; R(g, 7, y - 4, 2, 18, "#3a3a44"); R(g, 5, y - 8, 6, 5, c); R(g, 4, y - 9, 8, 1, "#3a3a44"); R(g, 6, y - 7, 2, 2, "#fff8e0"); R(g, 5, y + 13, 6, 2, "#3a3a44"); return true; }
    if (f === "to"){ R(g, 4, y + 8, 8, 6, "#b8603a"); R(g, 3, y + 7, 10, 2, "#c8704a"); if (i === 5) for (let k = 0; k < 4; k++) R(g, 4 + k * 2, y + 2 + (k % 2) * 2, 1, 5, "#4a9a34"); else { oval(g, 8, y + 5, 4, 3, "#3f8a34"); for (const [x, yy] of [[5, 3], [9, 2], [11, 5], [7, 6]]) R(g, x, y + yy, 2, 2, BUNT[i]); } return true; }
    if (f === "he"){ R(g, 7, y + 10, 2, 4, "#6a4228");
      if (i === 0){ kreis(g, 8, y + 4, 6, "#2e6a2a"); kreis(g, 7, y + 3, 4, "#3f8a34"); }
      else if (i === 1) for (let r = 0; r < 14; r++) R(g, 8 - r * .45, y - 4 + r, r * .9 + 1, 1, r % 3 ? "#3f8a34" : "#2e6a2a");
      else if (i === 2){ R(g, 2, y - 2, 12, 12, "#2e6a2a"); R(g, 3, y - 1, 9, 9, "#3f8a34"); }
      else for (let k = 0; k < 4; k++){ oval(g, 8, y + 8 - k * 4, 6 - k, 2, k % 2 ? "#3f8a34" : "#2e6a2a"); } return true; }
    return false;
  }
  function dekoBild(id){
    if (/^ba_/.test(id)){ const [, a, v] = id.split("_"); return baumBild(a, +v); }
    if (/^bu_/.test(id)) return buschBild(+id.slice(3));
    return einmal("d" + id, () => {
      const [c, g] = leinwand(16, 24), y = 8;
      if (dekoFamilie(id, g, y)) return umriss(c);
      switch (id){
        case "briefkasten": R(g, 7, y + 4, 2, 10, "#6a4228"); R(g, 3, y - 2, 10, 7, "#f0c030"); R(g, 3, y - 2, 10, 1, "#f8e080"); R(g, 5, y, 6, 1, "#2a2a2a"); break;
        case "velo": kreis(g, 4, y + 10, 3, "#2a2a32"); kreis(g, 12, y + 10, 3, "#2a2a32"); kreis(g, 4, y + 10, 2, "rgba(0,0,0,0)"); linie(g, 4, y + 10, 8, y + 6, "#d83a2e"); linie(g, 8, y + 6, 12, y + 10, "#d83a2e"); linie(g, 8, y + 6, 11, y + 5, "#d83a2e"); R(g, 6, y + 4, 3, 1, "#2a2a2a"); break;
        case "vogeltraenke": R(g, 7, y + 5, 2, 9, "#a4a4ae"); oval(g, 8, y + 4, 6, 2, "#a4a4ae"); oval(g, 8, y + 3, 4, 1, "#5fb0e8"); R(g, 11, y + 1, 2, 2, "#8a5a32"); break;
        case "picknick": R(g, 1, y + 5, 14, 2, "#c8955a"); R(g, 0, y + 9, 16, 2, "#a8743f"); for (const x of [2, 12]) R(g, x, y + 7, 2, 7, "#6a4228"); R(g, 4, y + 3, 3, 2, "#d83a2e"); R(g, 9, y + 3, 2, 2, "#f8f0dc"); break;
        case "sandkasten": R(g, 1, y + 7, 14, 7, "#a8743f"); R(g, 2, y + 8, 12, 5, "#f0d890"); R(g, 4, y + 9, 3, 2, "#e04a3a"); R(g, 10, y + 10, 2, 2, "#3e6ab0"); break;
        case "rutsche": R(g, 2, y - 4, 2, 18, "#a8743f"); R(g, 5, y - 4, 2, 18, "#a8743f"); for (let k = 0; k < 4; k++) R(g, 2, y - 2 + k * 4, 5, 1, "#6a4228"); for (let k = 0; k < 10; k++) R(g, 6 + k * .9, y - 4 + k * 1.7, 2, 2, "#e04a3a"); break;
        case "wippe": R(g, 6, y + 9, 4, 5, "#6a4228"); linie(g, 0, y + 6, 15, y + 11, "#e04a3a"); R(g, 1, y + 4, 2, 2, "#3a3a44"); R(g, 13, y + 9, 2, 2, "#3a3a44"); break;
        case "gartenzwerg": for (let r = 0; r < 6; r++) R(g, 8 - r * .7, y - 2 + r, r * 1.4 + 1, 1, "#d83a2e"); kreis(g, 8, y + 5, 2, "#f0c8a0"); R(g, 6, y + 6, 4, 3, "#f8f8f8"); R(g, 5, y + 8, 6, 4, "#3e6ab0"); R(g, 5, y + 12, 2, 2, "#5a3a22"); R(g, 9, y + 12, 2, 2, "#5a3a22"); break;
        case "windrad": R(g, 7, y - 2, 2, 16, "#e0e0e8"); for (const [dx, dy] of [[0, -6], [5, 3], [-5, 3]]) linie(g, 8, y - 2, 8 + dx, y - 2 + dy, "#f8f8f8"); R(g, 7, y - 3, 2, 2, "#d83a2e"); break;
        case "insektenhotel": R(g, 7, y + 8, 2, 6, "#6a4228"); R(g, 2, y - 2, 12, 10, "#8a5a32"); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) R(g, 3 + k * 3, y - 1 + j * 3, 2, 2, (k + j) % 2 ? "#3a2a1a" : "#e0c08a"); R(g, 1, y - 4, 14, 2, "#b8402e"); break;
        case "hochbeet": R(g, 1, y + 6, 14, 8, "#a8743f"); R(g, 1, y + 6, 14, 1, "#c8955a"); R(g, 2, y + 5, 12, 2, "#5a3a22"); for (const x of [3, 7, 11]){ R(g, x, y + 1, 2, 4, "#4a9a34"); R(g, x - 1, y + 2, 1, 2, "#62b04a"); } break;
        case "milchkanne": for (const x of [3, 10]){ R(g, x - 2, y + 4, 5, 10, "#b8c0c8"); R(g, x - 1, y + 2, 3, 2, "#b8c0c8"); R(g, x - 2, y + 4, 1, 10, "#e0e8f0"); } break;
        case "fass": oval(g, 8, y + 6, 6, 2, "#8a5a32"); R(g, 2, y + 6, 12, 8, "#a8743f"); R(g, 2, y + 8, 12, 1, "#5a5a64"); R(g, 2, y + 12, 12, 1, "#5a5a64"); oval(g, 8, y + 6, 5, 1, "#c8955a"); break;
        case "bienenstock": R(g, 7, y + 10, 2, 4, "#6a4228"); for (let r = 0; r < 4; r++) oval(g, 8, y + 8 - r * 3, 6 - r, 2, r % 2 ? "#e0b030" : "#c89020"); R(g, 7, y + 7, 2, 2, "#3a2a1a"); R(g, 12, y + 1, 1, 1, "#2a2a2a"); R(g, 3, y + 3, 1, 1, "#2a2a2a"); break;
        case "blumen": R(g, 1, y + 9, 14, 5, "#6a4228"); for (let k = 0; k < 5; k++){ R(g, 2 + k * 3, y + 6, 1, 3, "#3f8a34"); R(g, 1 + k * 3, y + 4, 3, 2, ["#e04a3a", "#f8d040", "#a07ad0", "#e890b0", "#f8f8f8"][k]); } break;
        case "zaun": for (const x of [1, 7, 13]) R(g, x, y + 2, 2, 12, "#a8743f"); R(g, 0, y + 5, 16, 2, "#c8955a"); R(g, 0, y + 10, 16, 2, "#c8955a"); break;
        case "bank": R(g, 1, y + 6, 14, 3, "#a8743f"); R(g, 1, y + 2, 14, 2, "#c8955a"); R(g, 2, y + 9, 2, 5, "#6a4228"); R(g, 12, y + 9, 2, 5, "#6a4228"); break;
        case "strassenlaterne": R(g, 5, y + 13, 6, 2, "#2a2a32"); R(g, 7, y - 6, 2, 20, "#2a2a32"); R(g, 5, y - 11, 6, 6, "#2a2a32"); R(g, 6, y - 10, 4, 4, "#fff4b0"); R(g, 6, y - 12, 4, 1, "#2a2a32"); break;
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
        case "steinweg": for (const [x, yy, k] of [[1, 9, 1], [8, 8, 2], [4, 12, 3], [10, 12, 4]]) g.drawImage(felsBild(60 + k, 5, 3, "grau"), x, yy + y - 3); break;
        case "kuerbishaufen": for (const [x, yy] of [[4, 12], [11, 12], [8, 8]]){ oval(g, x, yy + y - 2, 3, 2, "#d86a18"); R(g, x - 1, yy + y - 4, 2, 1, "#f08a30"); R(g, x, yy + y - 5, 1, 1, "#3f8a34"); } break;
        case "statue": R(g, 2, y + 8, 12, 6, "#84848e"); R(g, 2, y + 8, 12, 1, "#a4a4ae"); g.drawImage(tierBild("kuh", 0, false), 0, y - 3); g.globalCompositeOperation = "source-atop"; R(g, 0, 0, 16, y + 8, "rgba(170,170,180,.85)"); g.globalCompositeOperation = "source-over"; break;
        case "goldkuh": R(g, 2, y + 8, 12, 6, "#84848e"); g.drawImage(tierBild("kuh", 0, false), 0, y - 3); g.globalCompositeOperation = "source-atop"; R(g, 0, 0, 16, y + 8, "rgba(240,192,64,.85)"); g.globalCompositeOperation = "source-over"; R(g, 4, y, 1, 1, "#fff"); break;
        case "rosenbogen": R(g, 1, y - 4, 2, 18, "#3f8a34"); R(g, 13, y - 4, 2, 18, "#3f8a34"); R(g, 2, y - 6, 12, 2, "#3f8a34"); for (const [x, yy] of [[1, -5], [5, -7], [10, -7], [13, -3], [1, 4], [13, 6]]) R(g, x, y + yy, 2, 2, "#e890b0"); break;
        case "wegweiser": R(g, 7, y - 4, 2, 18, "#6a4228"); R(g, 3, y - 4, 11, 4, "#e0c08a"); R(g, 13, y - 3, 2, 2, "#e0c08a"); R(g, 1, y + 2, 11, 4, "#e0c08a"); R(g, 0, y + 3, 1, 2, "#e0c08a"); break;
        case "schaukel": R(g, 1, y - 6, 2, 20, "#a8743f"); R(g, 13, y - 6, 2, 20, "#a8743f"); R(g, 1, y - 7, 14, 2, "#6a4228"); R(g, 5, y - 5, 1, 12, "#3a2a22"); R(g, 10, y - 5, 1, 12, "#3a2a22"); R(g, 4, y + 7, 8, 2, "#d83a2e"); break;
        case "traktor": R(g, 1, y + 3, 12, 6, "#c8302a"); R(g, 7, y - 3, 6, 7, "#c8302a"); R(g, 8, y - 2, 4, 3, "#8ac8e8"); R(g, 3, y, 2, 4, "#3a3a44"); kreis(g, 10, y + 10, 3, "#2a2a32"); R(g, 10, y + 10, 1, 1, "#f0c040"); kreis(g, 3, y + 11, 2, "#2a2a32"); break;
        case "feuerstelle": for (const [x, yy, k] of [[0, 11, 1], [4, 13, 2], [8, 13, 3], [11, 11, 4], [6, 9, 5]]) g.drawImage(felsBild(70 + k, 5, 4, "grau"), x, yy + y - 2); R(g, 6, y + 6, 4, 5, "#f08a20"); R(g, 7, y + 4, 2, 4, "#f8d040"); break;
        case "zelt": for (let r = 0; r < 12; r++) R(g, 8 - r * .6, y + r, r * 1.2 + 1, 1, r % 4 < 2 ? "#e0b030" : "#d8a020"); R(g, 7, y + 7, 2, 5, "#5a3a22"); break;
        case "pavillon": R(g, 2, y, 2, 14, "#f8f0dc"); R(g, 12, y, 2, 14, "#f8f0dc"); for (let r = 0; r < 7; r++) R(g, 8 - r * 1.2, y - 7 + r, r * 2.4 + 1, 1, r % 2 ? "#b8402e" : "#d85a3c"); R(g, 7, y - 10, 2, 3, "#f0c040"); break;
        case "spielturm": R(g, 2, y - 2, 2, 16, "#a8743f"); R(g, 9, y - 2, 2, 16, "#a8743f"); R(g, 1, y + 4, 11, 2, "#c8955a"); for (let r = 0; r < 6; r++) R(g, 6.5 - r * 1.1, y - 8 + r, r * 2.2 + 1, 1, "#d83a2e"); linie(g, 11, y + 5, 15, y + 13, "#3e5a8a"); linie(g, 11, y + 6, 15, y + 14, "#5070a4"); break;
        case "teich": oval(g, 8, y + 10, 7, 4, "#3f8fd0"); oval(g, 7, y + 9, 4, 2, "#5fb0e8"); R(g, 10, y + 10, 3, 2, "#4a9a34"); R(g, 11, y + 10, 1, 1, "#f8c8d4"); break;
        case "fahne": R(g, 3, y - 10, 2, 24, "#84848e"); for (let r = 0; r < 6; r++) R(g, 5, y - 9 + r, 9 - Math.abs(r - 3) * 2, 1, "#d83a2e"); R(g, 7, y - 7, 1, 3, "#fff"); R(g, 6, y - 6, 3, 1, "#fff"); break;
        case "sonnenuhr": oval(g, 8, y + 10, 6, 3, "#e0d4b8"); R(g, 8, y + 4, 1, 6, "#5a5a64"); linie(g, 8, y + 4, 12, y + 9, "#5a5a64"); break;
        case "springbrunnen": oval(g, 8, y + 11, 7, 3, "#a4a4ae"); oval(g, 8, y + 10, 5, 2, "#3f8fd0"); R(g, 7, y + 2, 2, 8, "#a4a4ae"); R(g, 5, y + 2, 6, 1, "#a4a4ae"); break;
        case "sternbrunnen": oval(g, 8, y + 11, 7, 3, "#d8a020"); oval(g, 8, y + 10, 5, 2, "#5fb0e8"); R(g, 7, y + 1, 2, 9, "#f0c040"); stern(g, 8, y - 2, "#f8e060"); break;
        case "goldstatue": R(g, 3, y + 10, 10, 4, "#a4a4ae"); R(g, 3, y + 10, 10, 1, "#c8c8d0"); R(g, 5, y + 4, 6, 6, "#f0c040"); R(g, 4, y + 1, 4, 4, "#f0c040"); R(g, 4, y - 1, 1, 2, "#f0c040"); R(g, 7, y - 1, 1, 2, "#f0c040"); R(g, 5, y + 2, 1, 1, K); R(g, 6, y + 5, 2, 3, "#f8e080"); break;
        case "sternbogen": for (let a = 0; a <= 16; a++){ const w = a / 16 * Math.PI; R(g, 8 - Math.cos(w) * 7, y + 12 - Math.sin(w) * 11, 2, 2, "#f0c040"); } stern(g, 8, y - 1, "#fff8c0"); stern(g, 2, y + 4, "#f8e060"); stern(g, 14, y + 4, "#f8e060"); break;
        case "wochenpokal": R(g, 4, y + 11, 8, 3, "#5e3a22"); R(g, 6, y + 8, 4, 3, "#d8a020"); R(g, 4, y + 1, 8, 7, "#f0c040"); R(g, 5, y + 2, 2, 4, "#f8e080"); R(g, 2, y + 2, 2, 3, "#f0c040"); R(g, 12, y + 2, 2, 3, "#f0c040"); pixText(g, "5", 7, y + 3, "#d83a2e"); break;
        case "regenbogen": ["#d83a2e", "#f08a30", "#f8d040", "#4a9a34", "#3e5a8a", "#8060a8"].forEach((f, k) => { for (let a = 0; a <= 16; a++){ const w = a / 16 * Math.PI; R(g, 8 - Math.cos(w) * (7 - k * .8), y + 10 - Math.sin(w) * (11 - k), 1, 1, f); } }); break;
      }
      return umriss(c);
    });
  }

  /* ================= Karte ================= */
  /* Plätze: wo die Klasse bauen kann (x, y = oben links, w × h Felder). land = ab welchem Landstück */
  const PLAETZE = [
    { id: "p1", x: 11, y: 4, w: 3, h: 3 }, { id: "p2", x: 15, y: 4, w: 2, h: 3 }, { id: "p3", x: 18, y: 4, w: 2, h: 2 },
    { id: "p4", x: 11, y: 8, w: 3, h: 2 }, { id: "rat", x: 14, y: 8, w: 4, h: 4 }, { id: "p6", x: 18, y: 8, w: 2, h: 2 },
    { id: "p7", x: 11, y: 14, w: 3, h: 3 }, { id: "p8", x: 15, y: 14, w: 3, h: 3 }, { id: "p9", x: 18, y: 14, w: 2, h: 2 },
    { id: "p10", x: 11, y: 18, w: 4, h: 4 }, { id: "p11", x: 16, y: 18, w: 4, h: 4 }, { id: "p0", x: 1, y: 14, w: 3, h: 3 }, { id: "w1", x: 5, y: 14, w: 4, h: 3 }, { id: "w2", x: 1, y: 18, w: 4, h: 3 }, { id: "w3", x: 5, y: 18, w: 4, h: 3 },   /* Pipo 18.12.: Weide weg, dort ist jetzt Bauland */
    /* Tierpark-Wiese: grosse Plätze 4 × 4 für die Gehege (Pipo 17.12.: «die Gehege sollen grösser werden») */
    { id: "p12", x: 23, y: 7, w: 4, h: 4, land: 1 }, { id: "p13", x: 28, y: 7, w: 4, h: 4, land: 1 }, { id: "p14", x: 23, y: 13, w: 4, h: 4, land: 1 },
    { id: "p15", x: 28, y: 13, w: 4, h: 4, land: 1 }, { id: "p16", x: 23, y: 17, w: 4, h: 4, land: 1 }, { id: "p17", x: 28, y: 17, w: 4, h: 4, land: 1 },
    /* Pipo 17.12.: «viel mehr Bauplätze» → 5 neue Landstücke im Süden */
    ...[[1, 24, 3, 3], [5, 24, 3, 3], [1, 28, 3, 3], [5, 28, 3, 3]].map(a => [2, ...a]),
    ...[[11, 23, 3, 3], [15, 23, 2, 2], [18, 23, 2, 2], [11, 27, 3, 3], [15, 26, 2, 2], [18, 26, 2, 2], [15, 29, 2, 2], [18, 29, 2, 2]].map(a => [3, ...a]),
    ...[[24, 23, 3, 3], [28, 23, 3, 3]].map(a => [4, ...a]),
    ...[[1, 33, 3, 3], [5, 33, 3, 3], [1, 38, 3, 3], [5, 38, 4, 3]].map(a => [5, ...a]),
    ...[[11, 33, 4, 4], [16, 33, 4, 4], [11, 38, 4, 4], [16, 38, 4, 4], [23, 33, 4, 4], [28, 33, 4, 4], [23, 38, 4, 4], [28, 38, 4, 4]].map(a => [6, ...a]),
    /* Pipo 17.12.: «gegen rechts und unten mehr Land» → 6 weitere Landstücke im Osten und Süden */
    ...[[34, 13, 4, 4], [39, 13, 4, 4], [44, 13, 4, 4], [34, 18, 4, 4], [39, 18, 4, 4], [44, 18, 4, 4]].map(a => [8, ...a]),
    ...[[34, 23, 4, 4], [39, 23, 4, 4], [44, 23, 4, 4], [34, 28, 4, 4], [39, 28, 4, 4], [44, 28, 4, 4]].map(a => [9, ...a]),
    ...[[34, 33, 4, 4], [39, 33, 4, 4], [44, 33, 4, 4], [34, 38, 4, 4], [39, 38, 4, 4], [44, 38, 4, 4]].map(a => [10, ...a]),
    ...[[1, 45, 4, 4], [5, 45, 4, 4], [11, 45, 4, 4], [16, 45, 4, 4], [1, 50, 4, 4], [5, 50, 4, 4], [11, 50, 4, 4], [16, 50, 4, 4], [1, 55, 4, 4], [5, 55, 4, 4], [11, 55, 4, 4], [16, 55, 4, 4]].map(a => [11, ...a]),
    ...[[23, 45, 4, 4], [28, 45, 4, 4], [34, 45, 4, 4], [39, 45, 4, 4], [44, 45, 4, 4], [23, 50, 4, 4], [28, 50, 4, 4], [34, 50, 4, 4], [39, 50, 4, 4], [44, 50, 4, 4], [23, 55, 4, 4], [28, 55, 4, 4], [34, 55, 4, 4], [39, 55, 4, 4], [44, 55, 4, 4]].map(a => [12, ...a])
  ].map((p, i) => Array.isArray(p) ? { id: "q" + i, land: p[0], x: p[1], y: p[2], w: p[3], h: p[4] } : p);
  /* Landstücke: Rechteck + Schild (Nummer = Reihenfolge, Daten in HofDaten.ERWEITERUNG) */
  const LAND = [null, { x: 23, y: 6, w: 9, h: 16, s: [26, 8] }, { x: 1, y: 23, w: 9, h: 9, s: [4, 26] }, { x: 11, y: 23, w: 10, h: 9, s: [14, 26] },
    { x: 23, y: 23, w: 9, h: 9, s: [24, 24] }, { x: 1, y: 33, w: 9, h: 10, s: [4, 36] }, { x: 11, y: 33, w: 21, h: 10, s: [16, 36] },
    { x: 33, y: 3, w: 15, h: 9, s: [38, 7] }, { x: 33, y: 13, w: 15, h: 9, s: [38, 17] }, { x: 33, y: 23, w: 15, h: 9, s: [38, 27] },
    { x: 33, y: 33, w: 15, h: 10, s: [38, 37] }, { x: 1, y: 44, w: 20, h: 15, s: [8, 49] }, { x: 23, y: 44, w: 25, h: 15, s: [32, 49] },
    /* Pipo 18.12.: «mehr Bauland, es spielen etwa 25 Kinder» → 11 weitere Landstücke, frei wählbar; seit dem Dorfkern in der Mitte im Westen und Norden */
    { x: 23, y: -15, w: 25, h: 15, s: [34, -11] }, { x: -27, y: 4, w: 27, h: 8, s: [-14, 7] }, { x: -27, y: 13, w: 27, h: 9, s: [-14, 16] }, { x: -27, y: -15, w: 27, h: 15, s: [-14, -9] },
    { x: -27, y: 23, w: 27, h: 9, s: [-14, 26] }, { x: 1, y: -36, w: 20, h: 20, s: [10, -27] }, { x: -27, y: 33, w: 27, h: 10, s: [-14, 37] }, { x: 23, y: -36, w: 9, h: 20, s: [26, -27] },
    { x: 33, y: -36, w: 15, h: 20, s: [40, -27] }, { x: -27, y: 44, w: 27, h: 15, s: [-14, 50] }, { x: -27, y: -36, w: 27, h: 20, s: [-14, -27] }];
  const LAND_REIHE = 12;   /* Landstücke 1–12 der Reihe nach (S.land), ab 13 frei (S.landX) */
  const hat = n => !n || (n <= LAND_REIHE ? (S.land || 0) >= n : !!(S.landX || {})[n]);
  /* Besondere Orte (Pipo 17.12. «alles umsetzen»): antippen → eigene Szene (hof-mehr.js) */
  const SPEZIAL = [{ art: "obst", x: 8, y: 27, land: 2, n: "Obstgarten" }, { art: "lehm", x: 12, y: 31, land: 3, n: "Lehmgrube" }, { art: "voegel", x: 31, y: 26, land: 4, n: "Vogelbeobachtung" },
    { art: "hoehle", x: 8, y: 36, land: 5, n: "Schatzhöhle" }, { art: "bienen", x: 38, y: 17, land: 8, n: "Bienenwiese" }, { art: "pilze", x: 38, y: 27, land: 9, n: "Pilzwald" },
    { art: "schilf", x: 38, y: 37, land: 10, n: "Schilfried" }, { art: "bergwerk", x: 3, y: 44, land: 11, n: "Bergwerk" }];
  function spezialBild(art){ return einmal("sp" + art, () => { const [c, g] = leinwand(24, 24);
    if (art === "obst"){ R(g, 2, 14, 12, 8, "#a8743f"); R(g, 2, 14, 12, 2, "#c8955a"); for (const [x, y, f] of [[4, 11, "#d83a2e"], [8, 10, "#e0c040"], [11, 12, "#d83a2e"], [6, 13, "#a01e40"]]) { R(g, x, y, 3, 3, f); R(g, x, y, 1, 1, "#f8c0b0"); } R(g, 16, 2, 2, 20, "#a8743f"); R(g, 21, 2, 2, 20, "#a8743f"); for (let y = 4; y < 22; y += 4) R(g, 16, y, 7, 1, "#6a4228"); }
    else if (art === "lehm"){ oval(g, 12, 16, 11, 6, "#7a4a2a"); oval(g, 12, 15, 9, 4, "#b8784a"); oval(g, 10, 14, 4, 2, "#d0905a"); R(g, 17, 4, 2, 12, "#6a4228"); R(g, 15, 14, 6, 3, "#84848e"); R(g, 2, 18, 6, 4, "#c87a4a"); R(g, 3, 17, 4, 1, "#e09a6a"); }
    else if (art === "voegel"){ R(g, 3, 8, 18, 14, "#8a5a32"); R(g, 3, 8, 18, 2, "#a8743f"); R(g, 1, 5, 22, 4, "#5e3a22"); R(g, 7, 13, 10, 3, "#2a1a12"); R(g, 9, 13, 2, 2, "#e8f0f8"); R(g, 4, 2, 4, 3, "#3e6ab0"); R(g, 7, 2, 2, 2, "#3e6ab0"); R(g, 8, 3, 2, 1, "#e0a020"); }
    else if (art === "hoehle"){ oval(g, 12, 13, 12, 10, "#6a6a74"); oval(g, 11, 11, 9, 7, "#8a8a94"); oval(g, 12, 17, 6, 6, "#1e181c"); R(g, 6, 22, 12, 2, "#1e181c"); R(g, 11, 16, 3, 2, "#f0c040"); R(g, 10, 15, 1, 1, "#fff8c0"); R(g, 2, 6, 3, 2, "#4e8a3a"); R(g, 17, 4, 4, 2, "#4e8a3a"); }
    else if (art === "bienen"){ for (const [x, s] of [[5, 1], [12, 0], [19, 1]]){ R(g, x - 1, 17, 2, 6, "#6a4228"); for (let r = 0; r < 4; r++) oval(g, x, 15 - r * 3 - s * 2, 5 - r, 2, r % 2 ? "#e0b030" : "#c89020"); R(g, x - 1, 14 - s * 2, 2, 2, "#3a2a1a"); } R(g, 8, 4, 2, 2, "#2a2a2a"); R(g, 15, 6, 2, 2, "#2a2a2a"); }
    else if (art === "pilze"){ for (const [x, h, f] of [[4, 6, "#d83a2e"], [10, 9, "#a8683a"], [16, 5, "#e8b030"], [20, 7, "#d83a2e"]]){ R(g, x, 22 - h, 2, h, "#f0e8d8"); oval(g, x + 1, 22 - h, 4, 2, f); if (f === "#d83a2e") R(g, x, 21 - h, 1, 1, "#fff"); } R(g, 2, 2, 2, 10, "#6a4228"); R(g, 0, 2, 9, 5, "#e0c08a"); }
    else if (art === "schilf"){ oval(g, 12, 18, 11, 5, "#3f8fd0"); for (let k = 0; k < 8; k++){ const h = 12 + (k * 5) % 7, x = 3 + k * 2.5; R(g, x, 20 - h, 1, h, k % 2 ? "#8a9a4a" : "#6a8a3a"); R(g, x - 1, 18 - h, 3, 4, "#7a5a32"); } }
    else if (art === "bergwerk"){ oval(g, 12, 14, 12, 10, "#5a5260"); R(g, 5, 8, 14, 16, "#1e181c"); R(g, 4, 6, 3, 18, "#6a4228"); R(g, 17, 6, 3, 18, "#6a4228"); R(g, 3, 5, 18, 3, "#8a5a32"); R(g, 11, 9, 2, 3, "#f8d860"); for (let k = 2; k < 22; k += 4) R(g, k, 22, 2, 2, "#6a4228"); R(g, 7, 17, 10, 5, "#8a5a32"); R(g, 8, 15, 8, 2, "#e0a050"); }
    return umriss(c); }); }
  const LANDDEKO = [[2, "obst", 9, 25], [2, "obst", 9, 29], [2, "obst", 4, 31], [2, "obst", 4, 27], [3, "busch", 14, 31], [3, "busch", 20, 25], [5, "tanne", 9, 35], [5, "tanne", 9, 40], [5, "tanne", 4, 42], [5, "stein", 4, 37], [6, "stein", 15, 37], [6, "stein", 23, 37], [6, "tanne", 31, 42], [6, "tanne", 20, 42],
    [8, "busch", 38, 17], [8, "busch", 43, 21], [9, "tanne", 38, 27], [9, "tanne", 43, 31], [10, "stein", 38, 42], [10, "tanne", 43, 42],
    [11, "tanne", 9, 49], [11, "stein", 15, 54], [11, "tanne", 9, 58], [12, "tanne", 27, 54], [12, "stein", 38, 49], [12, "tanne", 43, 58]];
  const FELDER = []; for (let y = 5; y <= 11; y += 2) for (let x = 1; x <= 8; x++) FELDER.push({ x, y, ab: y === 5 ? 1 : y === 7 ? 3 : y === 9 ? 8 : 12 });
  /* Pipo 17.12.: «sind das nicht zu wenig Felder für Level 60?» → Sonnenhang (Landstück 7) wird ein grosses Ackerland mit 52 Feldern */
  for (let y = 4; y <= 10; y += 2) for (let x = 34; x <= 46; x++) FELDER.push({ x, y, ab: [30, 33, 37, 42][(y - 4) / 2], land: 7 });
  const WALD = (x, y) => (x < 0 && x > XA && (y === 0 || y === 3) && x % 4 !== 2) || (y === 0 && x >= 1 && x <= 19 && (x < 9 || x > 11)) || (y === 2 && x <= 4) || (x <= 9 && y === 3 && x % 3 !== 1 && (x < 5 || x > 8));   /* Pipo 18.12.: Platz für Gleis und Bahnhof (hof-bahn.js) */
  const STEINBRUCH = (x, y) => x >= 27 && x <= 31 && y >= 0 && y <= 3 && !(x === 27 && y === 3);   /* Pipo 17.12.: kleiner und schöner */
  const BACH = (x, y) => (x === 21 || x === 22) && y < MEER_Y;
  /* Pipo 18.12.: «wo ist der Strand und Steg für die Schiffe» → Strand y 60–63, Meer ab y 64, langer Schiffssteg und kleiner Fischersteg */
  const STRAND_Y = 60, MEER_Y = 64;
  const STEG = (x, y) => ((x === 30 || x === 31) && y >= MEER_Y && y <= 69) || (x >= 30 && x < MW && (y === 68 || y === 69)) ||   /* Pipo 19.12.: Steg geht nach rechts zum Hafen */
    ((x === -11) && y >= MEER_Y && y <= 66);
  const SAND = (x, y) => y >= STRAND_Y && y < MEER_Y;
  /* Pipo 18.12.: «den Übergang von Fluss und Meer viel besser machen» → der Bach wird zur Mündung breiter */
  const MUND = (x, y) => y > STRAND_Y && y < MEER_Y && x >= 21 - (y - STRAND_Y - 1) && x <= 22 + (y - STRAND_Y - 1);
  /* Flussmündung pixelgenau: Trichter weitet sich weich ins Meer (Pipo 18.12. «Fluss und Meer Übergang viel besser») */
  const mundPx = (wx, wy, g) => {
    const t = (wy + 1 - (STRAND_Y + 1) * T) / (3 * T); if (t < 0 || t > 1) return false;
    const hw = T * (1 + 3.4 * t ** 1.8) + Math.sin(wy / 5) * 1.2, dx = Math.abs(wx + 1 - 22 * T), d = hw - dx;
    if (d < -5) { if (MUND(Math.floor(wx / T), Math.floor(wy / T))){ const n = noise(wx / 11, wy / 11); R(g, wx, wy, 2, 2, n > .6 ? "#e8cc90" : "#f0d8a0"); return true; } return false; }
    if (d < -1){ R(g, wx, wy, 2, 2, "#d4b880"); return true; }        /* nasser Sand */
    if (d < 2){ R(g, wx, wy, 2, 2, (wy >> 1) % 3 ? "#eaf4f8" : "#cfe6f2"); return true; }   /* Schaumsaum */
    const mitte = Math.max(0, 1 - dx / hw), tief = mitte * (1 - .275 * t);
    const n = tief + (noise(wx / 9, wy / 9) - .5) * .3; R(g, wx, wy, 2, 2, n > .62 ? "#2f6eb0" : n > .32 ? "#3a84c8" : n > .12 ? "#4796d8" : "#5fb0e8"); return true;
  };
  const BRUECKEN = [12, 22, 32, 43, -16, -8, 60], BRUECKE = y => BRUECKEN.includes(y);
  /* See am Seeufer (Landstück 4): der Bach fliesst hinein */
  const SEE = (x, y) => ((x - 27) * (x - 27)) / 18.5 + ((y - 29) * (y - 29)) / 6.8 <= 1;
  const ALT = (x, y) => x >= 1 && x <= 19 && y >= -15 && y <= -1;   /* Altstadt (hof-altstadt.js) */
  const WEG = (x, y) => (y === 12 && x > XA) || ((y === 22 || y === 32 || y === 43 || y === -16) && x > XA && x < MW - 1) || (x === 0 && y > YA && y <= STRAND_Y) || (x === 20 && y >= -16 && y <= 2) || (y === -8 && x >= 20 && x <= 22) || (x === 10 && y === 0) || (x === 48 && y > YA && y <= STRAND_Y) || (x === 10 && y >= 3 && y <= STRAND_Y) || (x === 32 && y > YA && y <= STRAND_Y && (y < 0 || y >= 4)) || (y === STRAND_Y && x > XA && x < MW - 1) || ((x === 30 || x === 31) && y > STRAND_Y && y < MEER_Y) || (((x === 14 && y <= 17) || (x === 17 && y <= 12)) && y >= 4 && (y < 8 || y > 11)) || (y === 3 && x >= 10 && x <= 20) || (y === 17 && x >= 10 && x <= 20) || (x === 23 && y === 12);
  const landVon = (x, y) => { if (BACH(x, y) || WEG(x, y)) return 0; for (let n = 1; n < LAND.length; n++){ const l = LAND[n]; if (x >= l.x && x < l.x + l.w && y >= l.y && y < l.y + l.h) return n; } return 0; };
  /* Pipo 18.12.: «in der Nacht mehr Laternen, die leuchten» → Strassenlaternen an den Hauptwegen (oberer Wegrand, auf Wiese, nicht auf Bauplätzen) */
  let LAMPEN = null;
  const lampenAlle = () => LAMPEN ||= (() => { const out = [];
    const frei = (x, y) => bodenTyp(x, y) === "gras" && !PLAETZE.some(p => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) && !ALT(x, y);
    for (const wy of [12, 22, 32, 43]) for (let x = XA + 3; x < MW - 2; x += 6) if (WEG(x, wy) && frei(x, wy - 1)) out.push({ x, y: wy - 1 });
    for (const wx of [0, 48]) for (let y = YA + 4; y < STRAND_Y; y += 6) if (WEG(wx, y) && frei(wx + 1, y)) out.push({ x: wx + 1, y, seite: 1 });
    for (let x = XA + 4; x < MW - 2; x += 7) if (frei(x, STRAND_Y - 1)) out.push({ x, y: STRAND_Y - 1 });
    return out; })();
  /* Pipo 19.12. «Laternen kann man auch versetzen, wegmachen (ins Lager) oder im Sternenladen kaufen»: weggeräumte Strassenlaternen stehen in S.lampenWeg */
  const lampen = () => lampenAlle().filter(l => hat(landVon(l.x, l.y)) && !(S.lampenWeg || {})[l.x + "," + l.y]);
  const WEIDE = () => false;
  const bodenTyp = (x, y) => y >= MEER_Y ? (STEG(x, y) ? "steg" : "wasser") : BACH(x, y) ? (BRUECKE(y) ? "bruecke" : "wasser") : SEE(x, y) ? "wasser" : WEG(x, y) ? "weg" : ALT(x, y) ? "alt" : MUND(x, y) ? "wasser" : SAND(x, y) ? "sand" : "gras";
  /* Bauplätze in den neuen Landstücken 13–23: 4 × 4 im Raster, nicht auf Wegen oder Bach */
  for (let n = LAND_REIHE + 1; n < LAND.length; n++){ const l = LAND[n]; let k = 0;
    for (let y = l.y; y + 4 <= l.y + l.h; y += 5) for (let x = l.x; x + 4 <= l.x + l.w; x += 5){ let frei = true; for (let yy = y; yy < y + 4; yy++) for (let xx = x; xx < x + 4; xx++) if (WEG(xx, yy) || (xx === 23 && yy === -8) || BACH(xx, yy) || (xx === l.s[0] + 1 && Math.abs(yy - l.s[1]) < 2)) frei = false;
      if (!frei){ x -= 4; continue; } PLAETZE.push({ id: "n" + n + "_" + k++, x, y, w: 4, h: 4, land: n }); } }
  /* Pipo 20.12.: «hier sollen sechs Bauplätze sein, der Weg stört» → kein Wegstück mehr rechts der Brücke (y −8), Landstück 13 links vom Weg hat 2 × 3 Plätze.
     Das alte Wegstück zählt oben beim Verteilen noch mit, damit die Platz-Ids (und was darauf gebaut ist) gleich bleiben. */
  { const p = PLAETZE.find(q => q.land === 13 && q.x === 24 && q.y === -10); if (p) p.x = 23; PLAETZE.push({ id: "n13_mitte", x: 28, y: -10, w: 4, h: 4, land: 13 }); }
  /* Pipo 23.12.: «auch hier Bauland» → zweite Reihe auf der Wiese links der Felder (Landstück 14), ohne Hindernisse; y 11 bleibt frei für die Laternen */
  for (const [i, x, w] of [[0, -27, 4], [1, -22, 4], [2, -17, 4], [3, -12, 4], [4, -7, 4], [5, -2, 2]]) PLAETZE.push({ id: "n14_wiese" + i, x, y: 8, w, h: 3, land: 14, frei: 1 });
  /* Bauplätze am Strand (3 × 2): für Strandgebäude (hof-strand.js) */
  [-26, -22, -18, -14, -8, -4, 2, 6, 12, 16, 24, 35, 39, 43].forEach((x, i) => PLAETZE.push({ id: "s" + i, x, y: STRAND_Y + 1, w: 3, h: 2, strand: 1 }));
  const WASSER = []; for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++) if (bodenTyp(x, y) === "wasser") WASSER.push([x, y]);

  /* Wert-Rauschen für weiche Flecken im Boden */
  const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  function noise(x, y){ const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash2(x0, y0), b = hash2(x0 + 1, y0), c = hash2(x0, y0 + 1), d = hash2(x0 + 1, y0 + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }
  function bodenEbene(land){
    const [c, g] = leinwand(WW, WH); g.translate(-X0, -Y0);
    for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++){
      seed = x * 97 + y * 31 + 7; const px = x * T, py = y * T, typ = bodenTyp(x, y);
      if (typ === "steg"){
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const n = noise((px + xx) / 9, (py + yy) / 9); R(g, px + xx, py + yy, 2, 2, n > .5 ? "#3a84c8" : "#4796d8"); }
        if (x >= 30 && y >= 68){ const ob = !STEG(x, y - 1), un = !STEG(x, y + 1), h = T - (ob ? 2 : 0) - (un ? 2 : 0); R(g, px, py + (ob ? 1 : 0), T, T - (ob ? 1 : 0) - (un ? 1 : 0), "#3e2618");
          for (let k = 0; k < T; k += 4){ R(g, px + k, py + (ob ? 2 : 0), 3, h, (k / 4 + y) % 2 ? "#b07a44" : "#c08a50"); R(g, px + k + 3, py + (ob ? 2 : 0), 1, h, "#7a4a28"); }
          if (x % 2 === 0){ if (ob) R(g, px + 6, py + 1, 4, 2, "#5e3a22"); if (un) R(g, px + 6, py + T - 3, 4, 2, "#5e3a22"); }
        } else {
        const li = !STEG(x - 1, y), re = !STEG(x + 1, y); R(g, px + (li ? 1 : 0), py, T - (li ? 1 : 0) - (re ? 1 : 0), T, "#3e2618");
        for (let k = 0; k < T; k += 4){ R(g, px + (li ? 2 : 0), py + k, T - (li ? 2 : 0) - (re ? 2 : 0), 3, (k / 4 + x) % 2 ? "#b07a44" : "#c08a50"); R(g, px + (li ? 2 : 0), py + k + 3, T - (li ? 2 : 0) - (re ? 2 : 0), 1, "#7a4a28"); }
        if (li) R(g, px + 1, py + 6, 2, 4, "#5e3a22"); if (re) R(g, px + T - 3, py + 6, 2, 4, "#5e3a22");
      }
      }
      else if (typ === "sand"){
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = px + xx, wy = py + yy; if (mundPx(wx, wy, g)) continue; const n = noise(wx / 11, wy / 11) + (y === MEER_Y - 1 ? (yy / T) * .35 : 0); R(g, wx, wy, 2, 2, n > .78 ? "#d8b878" : n > .5 ? "#e8cc90" : n > .28 ? "#f0d8a0" : "#f6e2b0"); }
        for (let k = 0; k < 4; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 1, 1, rnd() < .5 ? "#c8a468" : "#fff0c8");
        if (rnd() < .08){ const mx = px + 3 + Math.floor(rnd() * 9), my = py + 4 + Math.floor(rnd() * 8); R(g, mx, my, 3, 2, rnd() < .5 ? "#f8d8e0" : "#f8f0e8"); R(g, mx + 1, my, 1, 2, "#d8a8b0"); }
        if (y === STRAND_Y && rnd() < .5){ const gx = px + Math.floor(rnd() * 13); R(g, gx, py - 1, 1, 3, "#5a9a3a"); R(g, gx + 2, py, 1, 2, "#78b45a"); }
      }
      else if (typ === "wasser" || typ === "bruecke"){
        /* Wasser: tiefer in der Mitte (Pipo 17.12.: «vom Hintergrund mehr Mühe») */
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = px + xx, wy = py + yy;
          if (MUND(x, y) && mundPx(wx, wy, g)) continue;
          const fl = (b) => Math.max(0, 1 - Math.abs(wx + 1 - 22 * T) / (T * b)), mz = wy / T;
          const tief = mz >= STRAND_Y && Math.abs(wx / T - 22) < 9 ? (() => { const a = Math.max(0, Math.min(1, (mz - STRAND_Y) / 8)), breit = 1 + Math.max(0, mz - STRAND_Y - .5) * .9, meer = Math.max(.12, Math.min(1, (mz - MEER_Y) / 6.5)); return Math.max(meer * a, fl(breit) * (1 - a * .55)); })()
            : y >= MEER_Y ? Math.min(1, (wy / T - MEER_Y) / 6.5) : SEE(x, y) && !BACH(x, y) ? 1 - Math.min(1, (((wx / T - 27.5) ** 2) / 18.5 + ((wy / T - 29.5) ** 2) / 6.8)) : 1 - Math.abs(wx - 22 * T) / T;
          const n = tief + (noise(wx / 9, wy / 9) - .5) * .35; R(g, wx, wy, 2, 2, n > .62 ? "#2f6eb0" : n > .32 ? "#3a84c8" : n > .12 ? "#4796d8" : "#5fb0e8"); }
      }
      else if (typ === "weg"){
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const n = noise((px + xx) / 7, (py + yy) / 7); R(g, px + xx, py + yy, 2, 2, n > .66 ? "#d0a868" : n < .3 ? "#b48a50" : "#c49a5c"); }
        for (let k = 0; k < 5; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 2, 1, rnd() < .5 ? "#a8804a" : "#e0c088");
        if (rnd() < .35){ const sx = px + 2 + Math.floor(rnd() * 11), sy = py + 2 + Math.floor(rnd() * 11); R(g, sx, sy, 2, 1, "#9a9aa4"); R(g, sx, sy + 1, 2, 1, "#6a6a74"); }
        if (y === 12 || y === 22 || y === 32){ R(g, px, py + 5, T, 1, "#a8804a"); R(g, px, py + 11, T, 1, "#a8804a"); }
      }
      else if (typ === "alt"){ R(g, px, py, T, T, "#a89c88"); }
      else if (typ === "kies"){ R(g, px, py, T, T, "#a89c88"); for (let k = 0; k < 10; k++) R(g, px + Math.floor(rnd() * 15), py + Math.floor(rnd() * 15), 1 + Math.floor(rnd() * 2), 1, rnd() < .5 ? "#8a7e6a" : "#c8bca8"); }
      else {
        /* Wiese: grosse helle und dunkle Flecken, Büschel, Klee, Blumen, Kiesel */
        for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = px + xx, wy = py + yy, n = noise(wx / 46, wy / 46) * .7 + noise(wx / 13, wy / 13) * .3 + ((xx + yy) % 4 ? 0 : .03);
          R(g, wx, wy, 2, 2, n > .64 ? GRAS[2] : n > .44 ? GRAS[1] : n > .3 ? GRAS[0] : GRAS[3]); }
        for (let k = 0; k < 5; k++){ const gx = px + Math.floor(rnd() * 14), gy = py + 2 + Math.floor(rnd() * 12); R(g, gx, gy, 1, 2, "#3f8530"); R(g, gx + 1, gy - 1, 1, 2, "#78c45a"); R(g, gx + 2, gy, 1, 2, "#4e9a3a"); }
        if (rnd() < .12){ const kx = px + 3 + Math.floor(rnd() * 9), ky = py + 3 + Math.floor(rnd() * 9); R(g, kx, ky, 2, 2, "#4a9a3a"); R(g, kx + 2, ky + 1, 2, 2, "#4a9a3a"); R(g, kx + 1, ky + 2, 2, 2, "#56a843"); }
        if (rnd() < .1 && !WEIDE(x, y)){ const f = ["#f8f8f8", "#f8d040", "#e890b0", "#a8c8f8", "#f8a040"][Math.floor(rnd() * 5)]; for (let k = 0; k < 3; k++){ const fx = px + 2 + Math.floor(rnd() * 11), fy = py + 3 + Math.floor(rnd() * 10); R(g, fx, fy + 1, 1, 2, "#3f8530"); R(g, fx - 1, fy, 3, 1, f); R(g, fx, fy - 1, 1, 3, f); R(g, fx, fy, 1, 1, "#f8e060"); } }
        if (rnd() < .06){ const sx = px + 3 + Math.floor(rnd() * 9), sy = py + 4 + Math.floor(rnd() * 9); R(g, sx, sy, 3, 2, "#9a9aa4"); R(g, sx, sy, 2, 1, "#c8c8d0"); R(g, sx, sy + 2, 3, 1, "#3f8530"); }
      }
    }
    /* Wegränder weich */
    for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++) if (bodenTyp(x, y) === "weg"){
      const px = x * T, py = y * T, gr = (a, b) => a >= XA && b >= YA && a < MW && b < MH && bodenTyp(a, b) === "gras";
      if (gr(x, y - 1)) R(g, px, py, T, 1, "#8a6a3a"); if (gr(x, y + 1)) R(g, px, py + T - 1, T, 1, "#e0c08a");
      if (gr(x - 1, y)) R(g, px, py, 1, T, "#8a6a3a"); if (gr(x + 1, y)) R(g, px + T - 1, py, 1, T, "#8a6a3a");
    }
    /* Runde Ecken (Pipo 17.12.: «es muss nicht alles so eckig sein, es darf auch runde Wege geben») */
    const rr = 6, weg2 = (a, b) => a >= XA && b >= YA && a < MW && b < MH && bodenTyp(a, b) === "weg";
    for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++){
      const gr = (a, b) => a >= XA && b >= YA && a < MW && b < MH && bodenTyp(a, b) === "gras";
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
        const cx = x * T + (dx < 0 ? 0 : T), cy = y * T + (dy < 0 ? 0 : T);
        if (weg2(x, y) && gr(x + dx, y) && gr(x, y + dy)){   /* Aussenecke: Gras rundet die Ecke */
          for (let j = 0; j < rr; j++) for (let i = 0; i < rr; i++){ const ex = rr - i - .5, ey = rr - j - .5, d = Math.hypot(ex, ey); const qx = dx < 0 ? cx + i : cx - 1 - i, qy = dy < 0 ? cy + j : cy - 1 - j;
            if (d > rr + .3) R(g, qx, qy, 1, 1, GRAS[1]); else if (d > rr - .7) R(g, qx, qy, 1, 1, "#8a6a3a"); }
        }
        if (gr(x, y) && weg2(x - dx, y) && weg2(x, y - dy)){   /* Innenecke: Weg rundet in die Wiese */
          const ix = x * T + (dx > 0 ? 0 : T), iy = y * T + (dy > 0 ? 0 : T);
          for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++){ const d = Math.hypot(i + .5, j + .5); const qx = dx > 0 ? ix + i : ix - 1 - i, qy = dy > 0 ? iy + j : iy - 1 - j;
            if (d < 4.2) R(g, qx, qy, 1, 1, "#c49a5c"); else if (d < 5.2 && (i === 0 || j === 0 || d > 4.6)) R(g, qx, qy, 1, 1, "#8a6a3a"); }
        }
      }
    }
    /* Runder Dorfplatz vor dem Rathaus */
    { const cx = 16 * T, cy = 13 * T + 1, rx = 34, ry = 13;
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++){ const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d > 1) continue;
        R(g, x, y, 1, 1, d > .86 ? "#8a8a94" : ((Math.floor(x / 4) + Math.floor(y / 3)) % 2 ? "#c8bca8" : "#b8ac98")); } }
    /* Geschwungener Spazierweg durch den Zoo */
    if (false) for (let y = 6 * T; y < 22 * T; y++){ const x = 27.5 * T + Math.sin(y / 22) * 5; R(g, Math.round(x - 4), y, 8, 1, (y >> 2) % 3 ? "#c49a5c" : "#b48a50"); R(g, Math.round(x - 5), y, 1, 1, "#8a6a3a"); R(g, Math.round(x + 4), y, 1, 1, "#8a6a3a"); }
    /* Bachufer */
    for (let y = YA; y <= STRAND_Y; y++){ R(g, 21 * T - 2, y * T, 2, T, "#7a5a3a"); if (!SEE(23, y)) R(g, 23 * T, y * T, 2, T, "#7a5a3a"); R(g, 21 * T - 3, y * T, 1, T, "#3f7a2e"); }
    /* Seeufer */
    for (const [x, y] of WASSER){ if (BACH(x, y)) continue; if (y >= MEER_Y){ if (y === MEER_Y && !MUND(x, y - 1)) for (let k = 0; k < T; k += 2) R(g, x * T + k, y * T + ((k + x * 3) % 6 < 3 ? 0 : 1), 2, 1, "#f8f8f0"); continue; }
      if (MUND(x, y) || (BACH(x, y) && y > STRAND_Y)){ const sand = (a, b) => bodenTyp(a, b) === "sand" || bodenTyp(a, b) === "weg";
        continue; }
      const nw = (a, b) => bodenTyp(a, b) !== "wasser";
      if (nw(x, y - 1)) R(g, x * T, y * T, T, 2, "#7a5a3a"); if (nw(x, y + 1)) R(g, x * T, y * T + T - 2, T, 2, "#7a5a3a");
      if (nw(x - 1, y) && !BACH(x - 1, y)) R(g, x * T, y * T, 2, T, "#7a5a3a"); if (nw(x + 1, y)) R(g, x * T + T - 2, y * T, 2, T, "#7a5a3a");
      if ((x + y) % 4 === 0) { R(g, x * T + 5, y * T + 6, 4, 3, "#3f8a34"); R(g, x * T + 6, y * T + 6, 1, 1, "#f8c8d4"); } }
    /* Schilf an den Ufern, Seerosen im See */
    for (const [x, y] of WASSER){ seed = x * 11 + y * 17; if (BRUECKE(y) && BACH(x, y)) continue;
      if (y >= STRAND_Y) continue;
      const ufer = [[x - 1, y], [x + 1, y]].find(([a, b]) => bodenTyp(a, b) === "gras");
      if (ufer && rnd() < .45){ const bx = ufer[0] < x ? x * T + 2 : x * T + T - 5; for (let k = 0; k < 3; k++){ const h = 6 + Math.floor(rnd() * 5), sx = bx + k; R(g, sx, y * T + 9 - h + (k % 2) * 3, 1, h, k % 2 ? "#4e9a3a" : "#3f8530"); if (k === 1) R(g, sx, y * T + 7 - h, 1, 3, "#6a4228"); } }
      if (SEE(x, y) && !BACH(x, y) && rnd() < .3){ const lx = x * T + 3 + Math.floor(rnd() * 8), ly = y * T + 4 + Math.floor(rnd() * 8); oval(g, lx, ly, 3, 2, "#3f8a34"); R(g, lx, ly - 1, 2, 2, "#2f6eb0"); if (rnd() < .4){ R(g, lx - 1, ly - 1, 2, 2, "#f8c8d4"); R(g, lx, ly - 1, 1, 1, "#f8f0f4"); } }
    }
    /* Schatten am Waldrand */
    for (let x = XA; x < MW; x++){ g.fillStyle = "rgba(20,40,10,.18)"; g.fillRect(x * T, Y0, T, 6); }
    for (let y = YA; y < MH; y++){ g.fillStyle = "rgba(20,40,10,.14)"; g.fillRect(X0, y * T, 5, T); g.fillRect(MW * T - 5, y * T, 5, T); }
    if (window.KlassenHofAltstadt) KlassenHofAltstadt.boden(g);
    /* Angelstege (Pipo 17.12.: «ich will auch angeln können») */
    const steg = (x, y, w, h) => { R(g, x - 1, y - 1, w + 2, h + 2, "#3e2618"); for (let k = 0; k < (w > h ? w : h); k += 3) w > h ? R(g, x + k, y, 2, h, "#b07a44") : R(g, x, y + k, w, 2, "#b07a44"); R(g, x, y + h, 2, 3, "#5e3a22"); R(g, x + w - 2, y + h, 2, 3, "#5e3a22"); };
    steg(20 * T + 6, 18 * T + 5, 22, 7); if (land >= 4) steg(27 * T + 3, 26 * T + 8, 10, 30);
    /* Brücke */
    for (const by of BRUECKEN){ R(g, 21 * T - 2, by * T - 1, 2 * T + 4, T + 2, "#5e3a22"); for (let k = 0; k < 2 * T + 2; k += 3) R(g, 21 * T - 1 + k, by * T, 2, T, "#b07a44"); R(g, 21 * T - 2, by * T - 1, 2 * T + 4, 2, "#3e2618"); R(g, 21 * T - 2, (by + 1) * T - 1, 2 * T + 4, 2, "#3e2618"); }
    /* Weide: Zaun */
    const zaun = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x += 4){ R(g, x, y0 - 6, 2, 8, "#6a4228"); R(g, x, y0 - 6, 1, 8, "#a8743f"); } R(g, x0, y0 - 4, x1 - x0 + 2, 2, "#b07a44"); R(g, x0, y0 - 1, x1 - x0 + 2, 1, "#6a4228"); };
    /* Pipo 18.12.: «das Gehege links macht nicht viel Sinn» → keine feste Weide mehr, Zäune baut man bei den Tiergebäuden */
    /* Gesperrtes Land: dunkler, mit Gestrüpp */
    g.fillStyle = "rgba(30,40,20,.42)";
    for (let n = 1; n < LAND.length; n++){ if (hat(n)) continue; const l = LAND[n]; for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) if (!BACH(x, y) && !WEG(x, y)) g.fillRect(x * T + (x === 23 ? 2 : 0), y * T, T - (x === 23 ? 2 : 0), T); }
    return c;
  }

  /* ================= Spielstand (Entwurf: auf dem Gerät; später gemeinsam in Firestore) ================= */
  const KLASSE = [
    { n: "Lia", aus: { h: "#e0b040", s: "#f4c8a0", t: "#d83a2e", p: "#34507e" }, zopf: 1 }, { n: "Noah", aus: { h: "#4a2e1e", s: "#e0a878", t: "#3f8a34", p: "#5a4232" } },
    { n: "Mia", aus: { h: "#2a1a12", s: "#c88a5a", t: "#e890b0", p: "#34507e" }, zopf: 1 }, { n: "Elias", aus: { h: "#a85a2a", s: "#f4c8a0", t: "#3e5a8a", p: "#3a3a44" } },
    { n: "Lena", aus: { h: "#6a4228", s: "#f0c098", t: "#f0b830", p: "#5a4232" }, zopf: 1 }, { n: "Luca", aus: { h: "#2a1a12", s: "#a86a44", t: "#8060a8", p: "#34507e" } },
    { n: "Emma", aus: { h: "#e8c870", s: "#f4d0b0", t: "#50884a", p: "#3a3a44" }, zopf: 1 },
    { n: "Ben", aus: { h: "#c89a50", s: "#f0c098", t: "#2a6ab0", p: "#3a3a44", hut: 2, hf: "#3e5a8a" } }, { n: "Sofia", aus: { h: "#3a2218", s: "#d8a070", t: "#c83a6a", p: "#34507e" }, zopf: 1 },
    { n: "Leon", aus: { h: "#2a1a12", s: "#f4c8a0", t: "#e0b030", p: "#5a4232" } }, { n: "Lina", aus: { h: "#b0602a", s: "#f4d0b0", t: "#7ab8d8", p: "#3a3a44", hut: 1, hf: "#d83a2e" }, zopf: 1 },
    { n: "Nico", aus: { h: "#5e3a22", s: "#c88a5a", t: "#d83a2e", p: "#34507e" } }, { n: "Anna", aus: { h: "#f0d890", s: "#f4d0b0", t: "#9a6ac8", p: "#5a4232" }, zopf: 1 },
    { n: "Jonas", aus: { h: "#6a4228", s: "#e0a878", t: "#4a9a3a", p: "#3a3a44" } }, { n: "Elin", aus: { h: "#2a1a12", s: "#a86a44", t: "#f08a30", p: "#34507e" }, zopf: 1 },
    { n: "Tim", aus: { h: "#a85a2a", s: "#f0c098", t: "#5a5a64", p: "#5a4232", hut: 2, hf: "#3f8a34" } }
  ];
  const ONLINE = 0;   /* Pipo 17.12.: nur wer wirklich online ist, läuft herum (später aus Firestore) */
  const meinAus = () => { try{ const a = JSON.parse(localStorage.getItem(KEY + ".aus") || "null"); if (a && a.h) return a; }catch(e){} return ICH_AUS; };
  const ICH_AUS = { h: "#5e3a22", s: "#f0c098", t: "#e88a30", p: "#34507e" };
  const jetzt = () => Date.now();
  function startStand(){
    /* Pipo 17.12.: «es soll noch nicht alles freigeschaltet sein» → das Dorf beginnt klein bei Level 1 */
    const t = jetzt(), m = 60000;
    const felder = {}; FELDER.forEach((f, i) => { if (f.ab > 1) return; const c = ["weizen", null, "ruebli", "weizen", null, null, "weizen", null][i % 8]; if (c) felder[f.x + "," + f.y] = { c, t0: t - (i * 1.3 % 5) * m, nass: i % 3 === 0 }; else if (i === 5) felder[f.x + "," + f.y] = { unkraut: true }; });
    return {
      xp: 40, land: 0, lvFrei: 1, lvSterne: 0, lvGeber: {},
      lager: { holz: 12, stein: 6, weizen: 8, ruebli: 3, eier: 2 },
      felder,
      bau: {
        rat: { id: "rathaus", stufe: 1, fertig: true, glanz: 100, t: t },
        p0: { id: "huehnerhaus", stufe: 1, fertig: true, glanz: 70, t: t },
        p1: { id: "scheune", stufe: 1, fertig: false, beitrag: { holz: 8, stein: 2 } }
      },
      deko: [{ id: "laterne", x: 13, y: 11 }, { id: "blumen", x: 11, y: 11 }, { id: "bank", x: 15, y: 13 }],
      rang: {},   /* online: nur echte Kinder der Klasse */
      log: [{ n: "Das Dorf", w: "wurde gegründet" }],
      ich: "Du", sterne: 0, fischbuch: {},
      tiere: [].map(([art, geh, name, pate], i) => ({ u: "t" + i, art, geh, name: name || "", pate: pate || "", glueck: 60 + (i * 17) % 30, t }))
    };
  }
  let S = null;
  const laden = () => { let s; try{ s = JSON.parse(localStorage.getItem(KEY) || "null"); }catch(e){} if (!s || !s.lager) s = startStand();
    if (!s.bau.rat) s.bau.rat = { id: "rathaus", stufe: 1, fertig: true, glanz: 100, t: jetzt() }; s.fischbuch = s.fischbuch || {};
    s.tiere = (s.tiere || []).filter(t => t.geh !== "weide"); s.weideAus = [];   /* alte Weide-Tiere */
    if (!s.lvFrei) s.lvFrei = D().levelAus(s.xp || 0); s.lvSterne = s.lvSterne || 0; s.lvGeber = s.lvGeber || {};
    try{ const n = localStorage.getItem(KEY + ".name"); if (n && n !== s.ich){ s.rang[n] = (s.rang[n] || 0) + (s.rang[s.ich] || 0); delete s.rang[s.ich]; s.ich = n; } }catch(e){}
    return s; };
  const speichern = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} if (window.KlassenHofOnline) KlassenHofOnline.geaendert(); };
  /* Pipo 17.12.: «ein Level kann man nur weiter kommen, wenn man Sterne einsetzt» → Dorfpunkte voll + Sterne der Klasse */
  /* Pipo 19.12. «Dorf-Level-Aufstieg ohne Sterne zu bezahlen»: Level kommt nur noch aus den Dorfpunkten, das Sterne-Tor ist aus */
  const lv = () => D().levelAus(S.xp);
  const sterneFuer = n => Math.round(3 + (n - 2) * 1.5);   /* Level 2: 3, Level 3: 5, Level 10: 15 … */
  const wartetAufSterne = () => false;
  const gebDef = id => D().GEBAEUDE.find(g => g.id === id);
  const MAXSTUFE = 10;   /* Pipo 17.12.: Gebäude bis Stufe 10 ausbauen */
  const kostenVon = (def, stufe) => { const f = Math.pow(1.6, stufe - 1), o = {}; for (const [k, v] of Object.entries(def.kosten)) o[k] = Math.ceil(v * f); return o; };
  const pflanzeDef = id => D().PFLANZEN.find(p => p.id === id);
  function feldStufe(f){ if (!f || !f.c) return -1; const p = pflanzeDef(f.c), min = p ? p.min : 3; return Math.min(3, Math.floor((jetzt() - f.t0) / (min * 60000)) + (f.giess || 0)); }
  /* Glanz sinkt: 100 → 0 in 4 Tagen ohne Pflege */
  const glanz = b => Math.max(0, Math.round((b.glanz ?? 100) - (jetzt() - (b.t || jetzt())) / (4 * 864000)));
  const dorfGlanz = () => { const g = Object.values(S.bau).filter(b => b.fertig).map(glanz); return g.length ? Math.round(g.reduce((a, b) => a + b, 0) / g.length) : 100; };
  let lagerVorher = null;
  /* Pipo 18.12.: «Spieler ohne Namen nicht «Du» nennen, sondern «Kein Name»» */
  const nameZeig = n => !n || n === "Du" ? "Kein Name" : n;
  /* Pipo 18.12.: «zeige unten, wann etwas passiert ist» (Ausnahme zur Regel «keine Zeitangaben») */
  function wannText(t){
    const d = new Date(t), h = new Date(), uhr = `${d.getHours()}.${String(d.getMinutes()).padStart(2, "0")}`, tagNr = x => Math.floor((x.getTime() - x.getTimezoneOffset() * 6e4) / 864e5), diff = tagNr(h) - tagNr(d), min = Math.round((h - d) / 6e4);
    if (min < 1) return "gerade eben"; if (min < 60) return `vor ${min} Min.`;
    if (diff === 0) return `heute ${uhr}`; if (diff === 1) return `gestern ${uhr}`;
    if (diff < 7) return `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()]} ${uhr}`;
    return `${d.getDate()}.${d.getMonth() + 1}. ${uhr}`;
  }
  /* Pipo 18.12.: «meine Mutationen will ich nicht im Chat»: was Pipo (angemeldetes Konto oder Herr Wetter mit Passwort) ändert, kommt nicht in die Meldungen */
  const PIPO_MAIL = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
  function pipoStill(n){ if (n === "Herr Wetter" || pipoName(n)) return true; try{ const k = JSON.parse(localStorage.getItem("konto.stand")); return !!(k && k.uid && PIPO_MAIL.includes(k.mail)); }catch(e){ return false; } }
  /* Pipo 19.12.: «lösche Wetter und Herr Wetter aus dem Scoreboard» → Pipos Namen erscheinen nie in der Rangliste */
  const pipoName = n => ["wetter", "herrwetter"].includes(String(n || "").toLowerCase().replace(/[^a-zäöü]/g, ""));
  /* Pipo 19.12.: «hier werden die Skins nicht richtig angezeigt» → jede Figur liegt im gemeinsamen Stand (S.figur[name]) */
  function figurTeilen(){
    const n = S.ich; if (!n || n === "Du" || pipoName(n)) return;
    const a = meinAus(); S.figur = S.figur || {};
    if (JSON.stringify(S.figur[n]) !== JSON.stringify(a)){ S.figur[n] = a; speichern(); }
  }
  const figurVon = n => n === S.ich ? meinAus() : (S.figur && S.figur[n] && S.figur[n].h ? S.figur[n] : ((leute.find(l => l.n === n && !l.ich && l.aus && l.aus.h) || {}).aus || (KLASSE.find(k => k.n === n) || { aus: ICH_AUS }).aus));
  const rangListe = () => Object.entries(S.rang || {}).filter(([n]) => !pipoName(n)).sort((a, b) => b[1] - a[1]);
  // Dorfbuch: alles 2 Tage aufbewahren (Pipo 19.12.), dann löschen; Notgrenze wegen Dokumentgrösse
  const LOG_TAGE = 2 * 864e5, LOG_MAX = 1500;
  function logKuerzen(l){ const jetzt = Date.now(); return (l || []).filter(e => e && (!e.t || jetzt - e.t < LOG_TAGE)).slice(0, LOG_MAX); }
  function log(n, w){ if (window.KlassenHofLern) KlassenHofLern.tat(n, w); if (window.KlassenHofAuftrag) KlassenHofAuftrag.tat(n, w); if (window.KlassenHofWelt) KlassenHofWelt.tat(n, w); if (!pipoStill(n)){ S.log.unshift({ n, w, t: Date.now() }); S.log = logKuerzen(S.log); }
    const d = {}; if (lagerVorher) for (const k of new Set([...Object.keys(S.lager), ...Object.keys(lagerVorher)])){ const v = (S.lager[k] || 0) - (lagerVorher[k] || 0); if (v) d[k] = v; }
    if (Object.keys(d).length && !pipoStill(n)){ S.lagerBuch = [{ n, w, d }, ...(S.lagerBuch || []).filter(e => !pipoName(e.n))].slice(0, 60); }
    lagerVorher = { ...S.lager }; }
  /* Pipo 22.12.: «der Eintrag von Intisar macht keinen Sinn». Was über den gemeinsamen Stand dazukommt, haben andere gebracht:
     Vergleichswert mitschieben, damit es nicht beim nächsten eigenen Eintrag im Lagerbuch steht. Beim ersten Laden gilt der Stand der Klasse. */
  function lagerAbgleich(alt, erstes){
    if (erstes || !lagerVorher){ lagerVorher = { ...S.lager }; return; }
    for (const k of new Set([...Object.keys(alt), ...Object.keys(S.lager)])) lagerVorher[k] = (lagerVorher[k] || 0) + (S.lager[k] || 0) - (alt[k] || 0);
  }
  /* Alte falsche Einträge (fast das ganze Lager auf einmal): täglicher Besuch zeigt die echte Gabe, andere fallen weg */
  const BUCH_FALSCH_AB = 12;
  function lagerBuchZeigen(){
    return (S.lagerBuch || []).filter(e => !pipoName(e.n)).map(e => {
      if (Object.keys(e.d).length < BUCH_FALSCH_AB) return e;
      const m = /täglichen Besuch .*\(Tag (\d+)\)/.exec(e.w), gaben = window.KlassenHofBesuch && KlassenHofBesuch._GABEN;
      return m && gaben ? { ...e, d: gaben[(m[1] - 1) % gaben.length] } : null;
    }).filter(Boolean).slice(0, 25);
  }

  /* ================= Figuren auf der Karte ================= */
  let leute = [], tiere = [], teilchen = [], zahlen = [];
  const weg = (x, y) => WEG(x, y) || bodenTyp(x, y) === "bruecke";
  function zufallWeg(){ for (let i = 0; i < 50; i++){ const x = 10 + Math.floor(Math.random() * 11), y = 3 + Math.floor(Math.random() * 19); if (weg(x, y)) return [x * T + 8, y * T + 12]; } return [10 * T + 8, 12 * T + 12]; }
  function neueLeute(){
    /* Pipo 17.12.: «für jedes Gerät, das online ist, ein selbst designter Charakter» (Entwurf: 6 Kinder gespielt online) */
    leute = KLASSE.slice(0, ONLINE).map((k, i) => { const [x, y] = zufallWeg(); return { ...k, x, y, ziel: null, warte: Math.random() * 3000, f: 0, hinten: false, arbeit: 0 }; });
    leute.push({ n: S.ich, aus: meinAus(), x: 10 * T + 8, y: 12 * T + 12, ziel: null, warte: 1e9, f: 0, ich: true }); figurTeilen();
    if (window.KlassenHofMehr) for (const b of KlassenHofMehr.bewohner()){ const [x, y] = zufallWeg(); leute.push({ ...b, x, y, ziel: null, warte: Math.random() * 5000, f: 0, npc: true }); }
    gaertnerDa(); anglerDa(); helferDa(); tiere = []; tiereNeu();
    tiere.push({ id: "ente", x: 21.4 * T, y: 7 * T, ziel: null, warte: 0, sp: false, f: 0, wasser: [21.1, 4.4, 1.5, 7], wild: 1 }, { id: "ente", x: 21.6 * T, y: 16 * T, ziel: null, warte: 1000, sp: false, f: 0, wasser: [21.1, 13.8, 1.5, 7.6], wild: 1 });
    if (S.land >= 4) tiere.push({ id: "ente", x: 26 * T, y: 29 * T, ziel: null, warte: 0, sp: false, f: 0, wasser: [25, 28.4, 5, 2.2], wild: 1 }, { id: "ente", x: 28 * T, y: 30 * T, ziel: null, warte: 2000, sp: false, f: 0, wasser: [25, 28.4, 5, 2.2], wild: 1 });
    tiere.push({ id: "katze", x: 13 * T, y: 7.2 * T, ziel: null, warte: 6000, sp: false, f: 0, faul: 1, wild: 1 });
  }
  /* Bereich, in dem ein Tier herumläuft: Weide oder Innenraum seines Geheges.
     Pipo 20.12. «die Tiere dürfen den Zaun nicht berühren»: mit Tierart (art) gibt der Bereich nur Fusspunkte zurück,
     bei denen das ganze Tierbild innerhalb des Zauns bleibt (halbe Bildbreite links/rechts, Bildhöhe oben) */
  /* Pipo 22.12.: die neuen Tierbilder sind grösser → in vollen Gehegen etwas kleiner zeichnen und Plätze mit viel Abstand wählen */
  const dichte = new Map(), massTab = geh => { const n = dichte.get(geh) || 0; return n <= 2 ? 1 : n <= 4 ? .85 : .7; };
  /* Grösse eines Tiers im Dorf: Tierart × Platz im Gehege. Kleine Tiere schrumpfen im vollen Gehege kaum, sonst erkennt man sie nicht mehr; grosse nur wenig, damit sie gross wirken */
  const artGross = id => window.HofTierbilder && HofTierbilder.groesse ? HofTierbilder.groesse(id) : 1;
  const tierMass = (geh, id) => { const a = artGross(id), m = geh ? massTab(geh) : 1; return a * (a <= .7 ? Math.max(m, .95) : a < 1 ? Math.max(m, .8) : a > 1 ? Math.max(m, .85) : m); };
  const inGroesse = (b, id) => { const m = artGross(id); return m === 1 ? b : kleiner(b, m); };
  /* verkleinertes (oder vergrössertes) Tier: Umriss weg, verkleinern, Umriss neu (sonst reisst die Linie auf) */
  const kleinCache = new WeakMap();
  function kleiner(b, m){
    let k = kleinCache.get(b); if (!k) kleinCache.set(b, k = new Map()); if (k.has(m)) return k.get(m);
    const w = b.width, h = b.height, [c, g2] = leinwand(w, h), d = b.getContext("2d").getImageData(0, 0, w, h), a = d.data, leer = (x, y) => x < 0 || y < 0 || x >= w || y >= h || a[(y * w + x) * 4 + 3] < 40, weg = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = (y * w + x) * 4; if (!leer(x, y) && a[i] === 0x2b && a[i + 1] === 0x1d && a[i + 2] === 0x14 && (leer(x - 1, y) || leer(x + 1, y) || leer(x, y - 1) || leer(x, y + 1))) weg.push(i + 3); }
    for (const i of weg) a[i] = 0; g2.putImageData(d, 0, 0);
    /* jeder neue Punkt schaut seine ganze Quellfläche an, damit dünne Beine, Hälse und Schnäbel nicht verschwinden */
    const kw = Math.max(3, Math.round((w - 2) * m)), kh = Math.max(3, Math.round((h - 2) * m)), fx = (w - 2) / kw, fy = (h - 2) / kh, [k2, g3] = leinwand(kw, kh);
    for (let y = 0; y < kh; y++) for (let x = 0; x < kw; x++){ const xa = 1 + x * fx, ya = 1 + y * fy, xb = xa + fx, yb = ya + fy, anteil = {}; let voll = 0;
      for (let j = Math.floor(ya); j < yb; j++) for (let i = Math.floor(xa); i < xb; i++){ const q = (j * w + i) * 4, f = (Math.min(xb, i + 1) - Math.max(xa, i)) * (Math.min(yb, j + 1) - Math.max(ya, j)); if (i >= w || j >= h || f <= .001 || a[q + 3] < 40) continue; voll += f; const c3 = `rgb(${a[q]},${a[q + 1]},${a[q + 2]})`; anteil[c3] = (anteil[c3] || 0) + f * (a[q] + a[q + 1] + a[q + 2] < 90 ? 1.5 : 1); }
      if (voll / (fx * fy) < .34) continue; g3.fillStyle = Object.keys(anteil).sort((p, q) => anteil[q] - anteil[p])[0]; g3.fillRect(x, y, 1, 1); }
    const o = umriss(k2); k.set(m, o); return o;
  }
  function freierPlatz(r, a){
    const andere = tiere.filter(b => b !== a && b.geh === a.geh).map(b => b.ziel || [b.x, b.y]); let best = null, wert = -1;
    for (let i = 0; i < 7; i++){ const x = r[0] + Math.random() * r[2], y = r[1] + Math.random() * r[3], w = andere.length ? Math.min(...andere.map(q => Math.hypot(q[0] - x, (q[1] - y) * 1.6))) : 1; if (w > wert){ wert = w; best = [x, y]; } }
    return best;
  }
  const NUR_WASSER = new Set(["beluga", "narwal"]), NUR_LAND = new Set(["polarfuchs", "schneeeule", "rentier", "moschusochse"]);
  function bereich(geh, art){
    let r;
    if (geh === "weide") r = [1.4 * T, 14.8 * T, 6.6 * T, 5.6 * T];
    else {
      const p = PLAETZE.find(p => p.id === geh), b = S.bau[geh]; if (!p || !b || !b.fertig) return null;
      const def = gebDef(b.id); if (!def) return null;
      if (b.zaun && !def.geh){ const frei = p.h - def.h;
        /* Zaun: Pfosten bei p.x·T+1 … (p.x+p.w)·T−1, oben bis p.y·T+3; Tiere stehen zwischen Zaun oben und Gebäude */
        if (!art) return frei >= 1 ? [p.x * T + 4, p.y * T + 6, p.w * T - 8, frei * T - 6] : [p.x * T + 4, (p.y + p.h) * T - 8, p.w * T - 8, 4];
        r = frei >= 1 ? [p.x * T + 4, p.y * T + 5, p.w * T - 8, gebY(p, def) - p.y * T - 5] : [p.x * T + 4, (p.y + p.h) * T - 12, p.w * T - 8, 3];
      } else {
        const info = gebaeudeBild(def, b.stufe, 0, b.aus), gx = gebX(p, def), gy = gebY(p, def), q = info.innen || info.glas; if (!q) return null;
        if (!art) return [gx + info.ox + 1 + q[0] + 4, gy + info.oy + 1 + q[1] + 6, Math.max(4, q[2] - 8), Math.max(4, q[3] - 8)];
        r = [gx + info.ox + 1 + q[0] + 2, gy + info.oy + 1 + q[1] + 2, Math.max(4, q[2] - 4), Math.max(4, q[3] - 4)];
      }
    }
    if (!art) return r;
    const bild = tierSprite(art, 0, false), m = tierMass(geh, art), hw = Math.ceil(bild.width * m / 2), h = Math.ceil(bild.height * m);
    let x0 = r[0] + hw, x1 = r[0] + r[2] - hw, y0 = r[1] + h, y1 = r[1] + r[3];
    if (NUR_WASSER.has(art)) y0 = Math.max(y0, y1 - Math.max(2, 26 - h)); /* Wale bleiben im Becken der Polarwelt */
    if (NUR_LAND.has(art)) y1 = Math.max(y0, y1 - 25); /* … diese hier auf dem Schnee */
    if (x1 < x0) x0 = x1 = r[0] + r[2] / 2; if (y1 < y0) y0 = y1;
    return [x0, y0, x1 - x0, y1 - y0];
  }
  /* Tier in seinen Bereich zurückholen (z. B. nach einem Update, wenn es noch am Zaun steht) */
  function imBereich(a, r){ a.x = Math.max(r[0], Math.min(r[0] + r[2], a.x)); a.y = Math.max(r[1], Math.min(r[1] + r[3], a.y)); }
  function tiereNeu(){
    /* Pipo 18.12. «es hängt immer wieder»: beim Abgleich (alle 10 s) Tiere nicht neu verteilen, wer schon da ist, bleibt stehen */
    const alt = new Map(tiere.filter(a => a.art && a.u !== undefined).map(a => [a.u, a]));
    tiere = tiere.filter(a => a.wild); dichte.clear(); for (const t of S.tiere || []) dichte.set(t.geh, (dichte.get(t.geh) || 0) + 1);
    for (const t of S.tiere || []){ const r = bereich(t.geh, t.art); if (!r) continue; const a = alt.get(t.u); if (a && a.geh === t.geh && a.id === t.art){ if (!a.ziel) imBereich(a, r); tiere.push(a); continue; } const [nx, ny] = freierPlatz(r, t); tiere.push({ u: t.u, id: t.art, art: 1, geh: t.geh, x: nx, y: ny, ziel: null, warte: Math.random() * 4000, sp: false, f: 0 }); }
  }
  const einAnzahl = geh => ((geh === "weide" ? S.weideAus : S.bau[geh] && S.bau[geh].aus) || []).length;
  const tierGlueck = t => { const n = einAnzahl(t.geh); return Math.max(0, Math.min(100, Math.round((t.glueck ?? 60) + n * 3 - (jetzt() - (t.t || jetzt())) / (2592000 * (1 + .15 * n))))); };
  const schmetterlinge = Array.from({ length: 6 }, (_, i) => ({ x: X0 + Math.random() * WW, y: Y0 + 60 + Math.random() * (WH - 80), p: Math.random() * 6, f: ["#f8f8f8", "#f8d040", "#e890b0", "#a8d8f8"][i % 4] }));
  const voegel = Array.from({ length: 3 }, (_, i) => ({ x: -40 - i * 70, y: Y0 + 300 + i * 260, v: .35 + i * .05 }));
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
  /* Pipo 23.12. «Tiere können nicht rückwärts gehen»: Tierbilder schauen nach links, also spiegeln, wenn es nach rechts geht (bei den Figuren ist es umgekehrt).
     Tiere gehen geradewegs zum Ziel, nicht zuerst waagrecht und dann senkrecht: so rutschen sie nicht seitlich nach oben oder unten */
  function tierGehen(a, dt, tempo){
    if (!a.ziel){ a.warte -= dt; return false; }
    const [zx, zy] = a.ziel, dx = zx - a.x, dy = zy - a.y, d = Math.hypot(dx, dy), s = Math.min(d, tempo * dt);
    if (d < 1){ a.x = zx; a.y = zy; a.ziel = null; return true; }
    if (Math.abs(dx) > .5) a.sp = dx > 0;
    a.x += dx / d * s; a.y += dy / d * s; a.f += dt; return false;
  }
  /* Pipo 18.12.: «durch Gebäude hindurch können keine Avatare gehen» → Weg suchen (A*) um Häuser, Gehege und Wasser herum, Wege sind bevorzugt */
  let sperre = null, sperreT = 0;
  /* Pipo 19.12. «die Häuser sollen sich nicht berühren»: stossen zwei Bauplätze direkt aneinander und stehen auf beiden Gebäude,
     rückt jedes Gebäude ein paar Pixel von der Nachbarin weg (das Rathaus bleibt stehen, die Nachbarn rücken dafür weiter) */
  let nachbarn = null;
  function versatz(p){
    if (!nachbarn){ nachbarn = new Map(); for (const a of PLAETZE){ const n = { l: [], r: [], o: [], u: [] };
      for (const c of PLAETZE){ if (a === c) continue; const yo = a.y < c.y + c.h && c.y < a.y + a.h, xo = a.x < c.x + c.w && c.x < a.x + a.w;
        if (yo && c.x + c.w === a.x) n.l.push(c); if (yo && a.x + a.w === c.x) n.r.push(c); if (xo && c.y + c.h === a.y) n.o.push(c); if (xo && a.y + a.h === c.y) n.u.push(c); }
      nachbarn.set(a.id, n); } }
    const n = nachbarn.get(p.id), b = S.bau[p.id]; if (!n || !b) return [0, 0];
    const def = gebDef(b.id); if (!def || def.fest) return [0, 0];
    const key = p.id + "|" + Math.floor(performance.now() / 700), alt = versatzCache.get(p.id); if (alt && alt.k === key) return alt.v;
    const v = versatzRechnen(p, n); versatzCache.set(p.id, { k: key, v }); return v;
  }
  const versatzCache = new Map();
  function versatzRechnen(p, n){
    const bild = c => { const x = S.bau[c.id]; if (!x || !hat(c.land)) return null; const d = gebDef(x.id); if (!d || d.aussehen.form === "gehege") return null; const i = gebaeudeBild(d, x.stufe, 0, x.aus), gx = c.x * T + Math.floor((c.w - d.w) * T / 2); return { d, l: gx + (i.ox || 0), r: gx + (i.ox || 0) + i.c.width }; };
    const ich = bild(p); if (!ich) return [0, 0];
    let dx = 0, dy = 0;
    const schieben = (links, rechts, ichLinks) => { const gap = rechts.l - links.r, fehlt = 5 - gap; if (fehlt <= 0) return 0;
      const an = ichLinks ? rechts : links, voll = an.d.fest; return Math.min(12, voll ? fehlt : Math.ceil(fehlt / 2)); };
    for (const c of n.l){ const o = bild(c); if (o) dx += schieben(o, ich, false); }
    for (const c of n.r){ const o = bild(c); if (o) dx -= schieben(ich, o, true); }
    for (const c of n.o) if (bild(c)) dy += 2;
    return [Math.max(-12, Math.min(12, dx)), dy];
  }
  const gebX = (p, def) => p.x * T + Math.floor((p.w - def.w) * T / 2) + versatz(p)[0], gebY = (p, def) => p.y * T + (p.h - def.h) * T + versatz(p)[1];
  function sperreBauen(){
    const W0 = MW - XA, H0 = MH - YA, g0 = new Uint8Array(W0 * H0), setz = (x, y, v) => { if (x >= XA && y >= YA && x < MW && y < MH) g0[(y - YA) * W0 + (x - XA)] = v; };
    for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++){ const t = bodenTyp(x, y); setz(x, y, t === "wasser" ? 2 : t === "weg" || t === "bruecke" || t === "steg" ? 0 : 1); }
    for (const p of PLAETZE){ const b = S.bau[p.id]; if (!b || !hat(p.land)) continue; for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) setz(x, y, 2); }
    const A = window.KlassenHofAltstadt; if (A && A.HAEUSER) for (const h of A.HAEUSER) for (let y = h.yb - (h.kirche ? 5 : 3); y <= h.yb; y++) for (let x = h.x; x < h.x + h.w; x++) setz(x, y, 2);
    return { g0, W0, H0 };
  }
  function wegSuchen(sx, sy, zx, zy){
    if (!sperre || jetzt() - sperreT > 2000){ sperre = sperreBauen(); sperreT = jetzt(); }
    const { g0, W0, H0 } = sperre, id = (x, y) => (y - YA) * W0 + (x - XA), ok = (x, y) => x >= XA && y >= YA && x < MW && y < MH;
    if (!ok(sx, sy) || !ok(zx, zy)) return null; if (sx === zx && sy === zy) return [];
    const N = W0 * H0, kost = new Float32Array(N).fill(1e9), von = new Int32Array(N).fill(-1), zu = new Uint8Array(N), heap = [];
    const push = (n, f) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0){ const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length){ heap[0] = last; let i = 0; for (;;){ const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const s0 = id(sx, sy), z0 = id(zx, zy); kost[s0] = 0; push(s0, 0); let n = 0;
    while (heap.length && n++ < 9000){ const [, c] = pop(); if (c === z0) break; if (zu[c]) continue; zu[c] = 1; const cx = c % W0 + XA, cy = Math.floor(c / W0) + YA;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = cx + dx, y = cy + dy; if (!ok(x, y)) continue; const k = id(x, y), v = g0[k];
        if (v === 2 && k !== z0) continue; const neu = kost[c] + (v === 0 ? 1 : 2.2); if (neu < kost[k]){ kost[k] = neu; von[k] = c; push(k, neu + (Math.abs(zx - x) + Math.abs(zy - y))); } } }
    if (von[z0] < 0) return null;
    const liste = []; for (let k = z0; k !== s0; k = von[k]) liste.push([k % W0 + XA, Math.floor(k / W0) + YA]); liste.reverse();
    /* nur die Ecken behalten */
    const ecken = []; for (let i = 0; i < liste.length; i++){ const a = liste[i - 1] || [sx, sy], b = liste[i + 1]; if (!b || (a[0] - liste[i][0]) * (b[1] - liste[i][1]) - (a[1] - liste[i][1]) * (b[0] - liste[i][0]) !== 0) ecken.push(liste[i]); }
    return ecken;
  }
  /* Pipo 20.12. «die Menschen können nicht über den Zaun gehen»: liegt das Ziel in einem Zaun, Haus oder im Wasser,
     läuft die Figur zum nächsten freien Feld davor (zuerst unten beim Tor) und nie mehr quer durch */
  function gesperrt(tx, ty){
    if (!sperre || jetzt() - sperreT > 2000){ sperre = sperreBauen(); sperreT = jetzt(); }
    const { g0, W0, H0 } = sperre, x = tx - XA, y = ty - YA; return x < 0 || y < 0 || x >= W0 || y >= H0 || g0[y * W0 + x] === 2;
  }
  function freiNahe(tx, ty){
    if (!gesperrt(tx, ty)) return [tx, ty];
    for (let d = 1; d < 12; d++){ let best = null, bk = 1e9;
      for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
        const x = tx + dx, y = ty + dy; if (gesperrt(x, y)) continue; const k = Math.abs(dx) + Math.abs(dy) - (dy > 0 ? .5 : 0); if (k < bk){ bk = k; best = [x, y]; } }
      if (best) return best; }
    return null;
  }
  const freiPx = (x, y) => !gesperrt(Math.floor(x / T), Math.floor((y - 4) / T));
  function pfadZu(l, x, y){
    let sx = Math.floor(l.x / T), sy = Math.floor((l.y - 4) / T), zx = Math.floor(x / T), zy = Math.floor((y - 4) / T);
    const vorne = [];
    /* steht die Figur schon in einem gesperrten Feld (z. B. nach dem Laden), zuerst auf kürzestem Weg hinaus */
    if (gesperrt(sx, sy)){ const f = freiNahe(sx, sy); if (f){ vorne.push([f[0] * T + 8, f[1] * T + 12]); [sx, sy] = f; } }
    if (gesperrt(zx, zy)){ const f = freiNahe(zx, zy); if (!f){ l.pfad = vorne; l.ziel = l.pfad.shift() || null; if (!l.ziel && !l.ich) l.warte = 1500; return; }
      [zx, zy] = f; x = zx * T + 8; y = zy * T + 12; }
    const w = wegSuchen(sx, sy, zx, zy);
    if (!w){ l.pfad = vorne; l.ziel = l.pfad.shift() || null; if (!l.ziel && !l.ich) l.warte = 1500; return; }
    l.pfad = [...vorne, ...w.slice(0, -1).map(([tx, ty]) => [tx * T + 8, ty * T + 12]), [x, y]];
    /* erster Schritt: zuerst auf die Mitte des eigenen Feldes, damit «waagrecht, dann senkrecht» nicht durch eine Ecke schneidet */
    if (!vorne.length && w.length && (Math.abs(l.x - (sx * T + 8)) > 1 || Math.abs(l.y - (sy * T + 12)) > 1)) l.pfad.unshift([sx * T + 8, sy * T + 12]);
    l.ziel = l.pfad.shift();
  }

  /* andere Kinder arbeiten mit (im Entwurf gespielt) */
  function kiTun(l){
    if (l.echt){ if (l.dort){ pfadZu(l, l.dort[0], l.dort[1]); l.dort = null; } else l.warte = 1500; return; }   /* echte Kinder: laufen dorthin, wo sie auf ihrem Gerät sind */
    const vs = PLAETZE.find(p => vorschlagOffen(S.bau[p.id]) && S.bau[p.id].vorschlag.von !== l.n && jetzt() - S.bau[p.id].vorschlag.t > 45000);
    if (vs && !l.npc && Math.random() < .3) stimmen(vs, l.n, true);
    if (l.helfer){ if (!helferAktiv(l.helfer)){ leute.splice(leute.indexOf(l), 1); log(l.n, "hat Feierabend"); speichern(); return; } HELFER[l.helfer].tun(l); return; }
    if (l.angler){ if (!anglerAktiv()){ leute.splice(leute.indexOf(l), 1); log("Fischer Ruedi", "hat Feierabend"); speichern(); return; }
      const y = 4 + Math.floor(Math.random() * 7) * 2 + (Math.random() < .5 ? 0 : 1), yy = y === 12 ? 13 : y; pfadZu(l, 20 * T + 10, yy * T + 12); l.arbeit = { art: "angeln", bx: 21.6 * T, by: yy * T + 9, profi: 1 }; return; }
    if (l.gaertner){ if (!gaertnerAktiv()){ leute.splice(leute.indexOf(l), 1); log("Gärtnerin Lotti", "hat Feierabend"); speichern(); return; }
      const f = gaertnerFeld(); if (f){ pfadZu(l, f.x * T + 8, f.y * T + 4); l.arbeit = { art: "gfeld", k: f.x + "," + f.y }; } else { const [x, y] = zufallWeg(); pfadZu(l, x, y); l.arbeit = 0; } return; }
    if (l.npc){ const [x, y] = zufallWeg(); pfadZu(l, x, y); l.arbeit = 0; return; }
    if (wartetAufSterne() && Math.random() < .12){ S.lvSterne = (S.lvSterne || 0) + 1; S.lvGeber[l.n] = (S.lvGeber[l.n] || 0) + 1; log(l.n, "hat 1 Stern für das nächste Level eingezahlt"); sternTorPruefen(); speichern(); oben(); }
    const r = Math.random();
    if (r < .35){ const f = FELDER.filter(f => S.felder[f.x + "," + f.y]); const z = f[Math.floor(Math.random() * f.length)]; if (z){ pfadZu(l, z.x * T + 8, (z.y) * T + 4); l.arbeit = { art: "feld", k: z.x + "," + z.y }; return; } }
    if (r < .55){ pfadZu(l, (5 + Math.random() * 10) * T, 3.6 * T); l.arbeit = { art: "holz" }; return; }
    if (r < .64){ const y = 4 + Math.floor(Math.random() * 7) * 2 + (Math.random() < .5 ? 0 : 1), yy = y === 12 ? 13 : y; pfadZu(l, 20 * T + 10, yy * T + 12); l.arbeit = { art: "angeln", bx: 21.6 * T, by: yy * T + 9 }; return; }
    const offen = PLAETZE.filter(p => S.bau[p.id] && !S.bau[p.id].fertig && !vorschlagOffen(S.bau[p.id]));
    if (r < .78 && offen.length){ const p = offen[Math.floor(Math.random() * offen.length)]; pfadZu(l, (p.x + p.w / 2) * T, (p.y + p.h) * T + 6); l.arbeit = { art: "bau", p: p.id }; return; }
    const [x, y] = zufallWeg(); pfadZu(l, x, y); l.arbeit = 0;
  }
  function kiFertig(l){
    const a = l.arbeit; l.arbeit = 0; if (!a) return;
    if (a.art === "gfeld"){ const f = S.felder[a.k];
      if (f && f.c && feldStufe(f) >= 3){ const p = pflanzeDef(f.c); S.lager[f.c] = (S.lager[f.c] || 0) + p.ertrag; zahl(l.x, l.y - 18, "+" + p.ertrag, D().SACHEN[f.c].f); S.felder[a.k] = { c: f.c, t0: jetzt(), nass: true }; }
      else if (!f || !f.c){ const ps = D().PFLANZEN.filter(p => lv() >= p.lv), c = ps[Math.floor(Math.random() * ps.length)].id; S.felder[a.k] = { c, t0: jetzt(), nass: true }; }
      else { f.giess = (f.giess || 0) + 1; f.nass = true; funken(l.x, l.y - 8, "#8ac8e8"); }
      speichern(); return; }
    if (a.art === "feld"){ const f = S.felder[a.k]; if (f && f.c){ const s = feldStufe(f); if (s >= 3){ const p = pflanzeDef(f.c); S.lager[f.c] = (S.lager[f.c] || 0) + p.ertrag; zahl(l.x, l.y - 18, "+" + p.ertrag, D().SACHEN[f.c].f); log(l.n, `hat ${p.ertrag} ${D().SACHEN[f.c].name} geerntet`); S.felder[a.k] = { c: f.c, t0: jetzt() }; } else { f.giess = (f.giess || 0) + 1; f.nass = true; funken(l.x, l.y - 8, "#8ac8e8"); log(l.n, `hat ${D().SACHEN[f.c].name} gegossen`); } } }
    if (a.art === "angeln" && a.profi){ const f = fischWuerfeln(Math.random() < .5 ? "bach" : "see", 4); if (f && f.form !== "stiefel"){ const r = fangBuchen(f, fischCm(f), l.n); zahl(l.x, l.y - 18, "+" + r.menge, "#6a9ac0"); if (r.neu) hinweis(`Fischer Ruedi hat einen neuen Fisch gefangen: ${f.name}!`); } }
    if (a.art === "angeln" && !a.profi && Math.random() < .6){ const f = fischWuerfeln("bach", 2); if (f && f.form !== "stiefel"){ fangBuchen(f, fischCm(f), l.n); zahl(l.x, l.y - 18, "+1", "#6a9ac0"); } }
    if (a.art === "holz" && !a.profi){ zahl(l.x, l.y - 18, "+2", "#a8743f"); S.lager.holz = (S.lager.holz || 0) + 2; log(l.n, "hat 2 Holz gehackt"); }
    if ((a.art === "holz" || a.art === "stein") && a.profi){ zahl(l.x, l.y - 18, "+2", a.art === "holz" ? "#a8743f" : "#9a9aa4"); S.lager[a.art] = (S.lager[a.art] || 0) + 2; }
    if (a.art === "tierpflege"){ const t0 = (S.tiere || []).find(t => t.u === a.u); if (t0){ t0.glueck = Math.min(100, tierGlueck(t0) + 25); t0.t = jetzt(); zahl(l.x, l.y - 18, "+25 Glück", "#e86a8a"); } }
    if (a.art === "putz"){ const b = S.bau[a.p]; if (b && b.fertig){ b.glanz = Math.min(100, glanz(b) + 20); b.t = jetzt(); zahl(l.x, l.y - 18, "+20 Glanz", "#f0e070"); funken(l.x, l.y - 10, "#fff8c0"); } }
    if (a.art === "bau"){ const b = S.bau[a.p]; if (b && !b.fertig){ const need = kostenVon(gebDef(b.id), b.stufe); const k = Object.keys(need).find(k => (b.beitrag[k] || 0) < need[k]); if (k){ b.beitrag[k] = (b.beitrag[k] || 0) + 1; S.rang[l.n] = (S.rang[l.n] || 0) + 1; funken(l.x, l.y - 10, "#f0c040"); if (!a.profi) log(l.n, `hat 1 ${D().SACHEN[k].name} zur ${gebDef(b.id).name} gebracht`); } } }
    S.xp += 2; speichern(); oben();
  }

  /* Werkzeug mit Arm schwingen (Pipo 18.12.: «Holzhacken noch überhaupt nicht natürlich animiert mit Werkzeug»):
     Drehpunkt an der Schulter, Arm + Hand + Stiel + Kopf drehen gemeinsam: ausholen, zuschlagen, zurück. */
  const WZ_ZYK = 600, WZ_HIEBE = 3;
  const eA = x => 1 - (1 - x) * (1 - x), eI = x => x * x;
  function wzWinkel(w, c){
    if (w === "kanne") return .9 + Math.sin(c * Math.PI * 2) * .12;
    if (w === "buerste") return .5 + Math.sin(c * Math.PI * 2) * .55;
    if (w === "sichel") return c < .4 ? .9 - 1.3 * eA(c / .4) : c < .55 ? -.4 + 2.1 * eI((c - .4) / .15) : 1.7 - 1.3 * ((c - .55) / .45) * .9;
    return c < .45 ? .4 + (-1.9 - .4) * eA(c / .45) : c < .6 ? -1.9 + 3.15 * eI((c - .45) / .15) : 1.25 - .85 * ((c - .6) / .4);
  }
  function werkzeugArm(g, w, x, y, a, aus){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); const F = (xx, yy, ww, hh, f) => { g.fillStyle = f; g.fillRect(xx, yy, ww, hh); };
    F(-1, -5, 3, 6, (aus && aus.t) || "#e88a30"); F(-1, -5, 1, 6, "#00000030"); F(-1, -8, 3, 3, (aus && aus.s) || "#f0c098");
    if (w === "kanne"){ F(-4, -12, 9, 7, "#5a8ac0"); F(-4, -12, 9, 2, "#8ab4e8"); F(5, -11, 5, 2, "#5a8ac0"); F(9, -12, 2, 2, "#8ab4e8"); F(-2, -15, 5, 3, "#3e6aa0"); g.restore(); return; }
    F(-1, -16, 2, 9, "#6a4228"); F(-1, -16, 1, 9, "#8a5a32");
    if (w === "axt"){ F(-1, -18, 3, 4, "#5a5a64"); F(2, -19, 3, 7, "#a4a4ae"); F(4, -19, 1, 7, "#e8e8f0"); }
    else if (w === "pickel"){ F(-7, -18, 14, 2, "#7a7a84"); F(-7, -18, 14, 1, "#a4a4ae"); F(6, -17, 2, 2, "#c8c8d0"); F(-8, -17, 2, 1, "#c8c8d0"); }
    else if (w === "hacke"){ F(-1, -17, 7, 2, "#7a7a84"); F(4, -17, 2, 5, "#a4a4ae"); }
    else if (w === "sichel"){ F(0, -17, 6, 1, "#d8d8e0"); F(5, -16, 1, 4, "#d8d8e0"); F(4, -13, 1, 1, "#a4a4ae"); F(0, -16, 5, 1, "#a4a4ae"); }
    else if (w === "schaufel"){ F(-3, -23, 6, 7, "#8a8a94"); F(-3, -23, 6, 1, "#c8c8d0"); }
    else if (w === "buerste"){ F(-3, -19, 7, 3, "#c8955a"); F(-3, -16, 7, 2, "#e8d8a0"); }
    else { F(-3, -19, 7, 4, "#6a6a74"); F(-3, -19, 7, 1, "#a4a4ae"); F(4, -18, 1, 2, "#a4a4ae"); }
    g.restore(); }
  function wzVonText(t){ t = String(t || "");
    return /Holz|Baum|fällen|Bäume/i.test(t) ? "axt" : /Stein|Fels|Erz/i.test(t) ? "pickel" : /Jäten|Unkraut|Busch|ausgraben/i.test(t) ? "hacke" : /Ernte|ernten/i.test(t) ? "sichel" : /Giess/i.test(t) ? "kanne" : /Putz/i.test(t) ? "buerste" : /Füttern|Futter|holen|streicheln/i.test(t) ? "" : "hammer"; }
  const WZ_TEIL = { axt: ["#e8c890", "#c8955a"], pickel: ["#fff4c0", "#b0b0ba"], hacke: ["#7a5a32", "#5aa040"], sichel: ["#5aa040", "#e0c040"], kanne: ["#6ac8f0", "#b8e8f8"], buerste: ["#f8f8f0", "#d8d0c0"], hammer: ["#fff4c0", "#c8955a"] };
  let letzteArbeit = "";
  function funken(x, y, f){ for (let i = 0; i < 10; i++) teilchen.push({ x, y, vx: (Math.random() - .5) * .08, vy: -Math.random() * .1 - .02, t: 700 + Math.random() * 400, f }); }
  function zahl(x, y, txt, f){ zahlen.push({ x, y, txt, f, t: 1400 }); }
  /* Mini-Pixelschrift für Zahlen auf der Karte */
  const ZIFF = { "Z": "111001010100111", "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", "+": "000010111010000", ".": "000000000000010", K: "101110100110101", L: "100100100100111", A: "010101111101101", S: "011100010001110", E: "111100110100111", B: "110101110101110", H: "101101111101101", N: "111101101101101", O: "111101101101111", F: "111100110100100", "?": "111001011000010" };
  Object.assign(ZIFF, { R: "110101110101101", T: "111010010010010", U: "101101101101111" });
  function pixFlach(g, txt, x, y, f){ let cx = x; for (const ch of txt){ const m = ZIFF[ch]; if (m) for (let i = 0; i < 15; i++) if (m[i] === "1") R(g, cx + (i % 3), y + Math.floor(i / 3), 1, 1, f); cx += 4; } }
  /* Pixelschrift als fertiges Bildchen zwischenspeichern (vorher bis 30 Rechtecke pro Buchstabe in jedem Bild) */
  const pixCache = new Map();
  function pixText(g, txt, x, y, f){ txt = String(txt); const key = txt + "|" + f; let b = pixCache.get(key);
    if (!b){ if (pixCache.size > 400) pixCache.clear(); const [c, cg] = leinwand(txt.length * 4 + 2, 7); pixTextMalen(cg, txt, 1, 1, f); b = c; pixCache.set(key, b); }
    g.drawImage(b, Math.round(x) - 1, Math.round(y) - 1); }
  function pixTextMalen(g, txt, x, y, f){ let cx = x; for (const ch of txt){ const m = ZIFF[ch]; if (m){ for (let i = 0; i < 15; i++) if (m[i] === "1"){ R(g, cx + (i % 3), y + Math.floor(i / 3), 1, 1, K); } for (let i = 0; i < 15; i++) if (m[i] === "1") R(g, cx + (i % 3) - 1, y + Math.floor(i / 3) - 1, 1, 1, f); } cx += 4; } }

  /* ================= Zeichnen ================= */
  let rand = null;
  /* Wald rund um die Karte, wenn der Bildschirm grösser ist als das Dorf */
  function randBild(vw, vh, ox, oy){
    const [c, gg] = leinwand(vw, vh); c.ox = ox; c.oy = oy; R(gg, 0, 0, vw, vh, "#3f8530");
    for (let y = -2; y < vh / 14 + 2; y++) for (let x = -2; x < vw / 16 + 2; x++){ const px = x * 16 + (y % 2) * 8 + ((ox % 16) + 16) % 16 - 16, py = y * 14 + ((oy % 14) + 14) % 14 - 14; if (px > ox + X0 - 12 && px < ox + X0 + WW - 8 && py > oy + Y0 - 20 && py < oy + Y0 + WH - 6) continue; gg.drawImage(baumBild((x * 7 + y * 3) % 5 === 0 ? "tanne" : "laub", Math.abs(x + y) % 5), px - 4, py - 14); }
    return c;
  }
  let zoomPlus = 0, ov, cv, g, boden, Z = 2, cam = { x: 0, y: 0 }, letzt = 0, raf = 0, wahl = null, hover = null;
  /* Pipo 18.12. «es friert alles ein»: ein Fehler in einem Zusatzteil darf das Spiel nie anhalten → nächstes Bild immer zuerst bestellen */
  let malFehler = 0;
  function zeichnen(t){ if (!ov) return; raf = requestAnimationFrame(zeichnen); try { zeichnenBild(t); } catch (e){ if (malFehler++ < 3) console.error(e); } }
  function zeichnenBild(t){
    const dt = Math.min(60, t - (letzt || t)); letzt = t;
    gleiten(dt);
    const vw = cv.width, vh = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const ox = Math.round(-cam.x), oy = Math.round(-cam.y);
    if (!rand || rand.width !== vw || rand.height !== vh || rand.ox !== ox || rand.oy !== oy) rand = randBild(vw, vh, ox, oy);
    g.drawImage(rand, 0, 0);
    g.setTransform(1, 0, 0, 1, ox, oy);
    g.drawImage(boden, X0, Y0);
    /* Wasser glitzert */
    const sx0 = -ox / T - 1, sx1 = (vw - ox) / T + 1, sy0 = -oy / T - 1, sy1 = (vh - oy) / T + 1;   /* nur sichtbares Wasser */
    const sicht = (px, py) => px > -ox - 48 && px < vw - ox + 48 && py > -oy - 48 && py < vh - oy + 48;   /* Bäume/Büsche ausserhalb des Bildes nicht zeichnen */
    for (const [x, y] of WASSER){ if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue; const k = Math.floor(t / 400 + x * 3 + y * 5) % 4; R(g, x * T + 3 + k * 2, y * T + 4 + (k % 2) * 6, 4, 1, "#a8dcf8"); R(g, x * T + 9 - k, y * T + 11, 3, 1, "#5fb0e8"); }
    if (window.KlassenHofGlanz) KlassenHofGlanz.boden(g, t, dt);
    if (window.KlassenHofStrand) KlassenHofStrand.boden(g, t);
    const objekte = [];
    /* Wald + Steinbruch */
    for (let y = 0; y < 4; y++) for (let x = XA; x < 20; x++) if (WALD(x, y) && sicht(x * T, y * T)){ seed = x * 7 + y; objekte.push({ y: y * T + 16, d: () => g.drawImage(baumBild(hash2(x, y) < .3 ? "tanne" : "laub", Math.floor(hash2(y, x + 9) * 5)), x * T - 4 + ((y % 2) * 6), y * T - 14) }); }
    /* Pipo 18.12.: «beim Steinbruch und bei anderen Dingen, die man nicht kennt, so eine Sprechblase» → schwebende Blase mit Bild, was man dort tun kann */
    const tunBlase = (qx, qy, icon) => { qy += Math.round(Math.sin(performance.now() / 350 + qx) * 2);
      kreis(g, qx, qy, 9, K); kreis(g, qx, qy, 8, "#fff8e8"); R(g, qx - 2, qy + 8, 4, 3, "#fff8e8"); R(g, qx - 1, qy + 10, 2, 2, K);
      const L = (a, b, c, d, f) => linie(g, qx + a, qy + b, qx + c, qy + d, f), Q = (a, b, w, h, f) => R(g, qx + a, qy + b, w, h, f);
      if (icon === "pickel"){ L(-4, 5, 3, -2, "#6a4228"); L(-3, 5, 4, -2, "#8a5a32"); L(-1, -5, 6, 1, "#84848e"); L(-1, -4, 6, 2, "#5a5a64"); Q(1, -4, 2, 2, "#d0d0d8"); }
      else if (icon === "apfel"){ kreis(g, qx, qy + 1, 4, "#d83a2e"); Q(-2, -1, 2, 2, "#f8a090"); Q(0, -5, 1, 3, "#6a4228"); Q(1, -5, 3, 2, "#4e9a3a"); }
      else if (icon === "schaufel"){ L(0, -6, 0, 2, "#8a5a32"); Q(-2, -7, 5, 1, "#6a4228"); Q(-3, 2, 7, 4, "#84848e"); Q(-2, 6, 5, 1, "#84848e"); Q(-3, 2, 7, 1, "#d0d0d8"); }
      else if (icon === "fernglas"){ for (const dx of [-4, 1]){ Q(dx, -3, 4, 6, "#3a3a44"); Q(dx, 3, 4, 2, "#5a8ac8"); Q(dx + 1, -3, 1, 6, "#6a6a74"); } Q(-1, -1, 3, 2, "#3a3a44"); }
      else if (icon === "schatz"){ Q(-5, -1, 10, 6, "#8a5a32"); Q(-5, -3, 10, 2, "#a8743f"); Q(-5, 0, 10, 1, "#e0b040"); Q(-1, 0, 2, 3, "#f0d060"); Q(-3, -5, 2, 2, "#f0d060"); Q(2, -6, 1, 1, "#fff0a0"); }
      else if (icon === "honig"){ Q(-3, -2, 6, 7, "#e0a020"); Q(-3, -4, 6, 2, "#c8c0b0"); Q(-2, -1, 2, 3, "#f8d870"); Q(-4, -5, 8, 1, "#a89c88"); }
      else if (icon === "pilz"){ oval(g, qx, qy - 1, 5, 3, "#d83a2e"); Q(-1, 1, 3, 4, "#f0e8d8"); Q(-3, -2, 1, 1, "#fff8f0"); Q(1, -3, 1, 1, "#fff8f0"); Q(3, -1, 1, 1, "#fff8f0"); }
      else if (icon === "schilf"){ for (const [dx, h] of [[-3, 9], [0, 11], [3, 8]]){ Q(dx, 5 - h, 1, h, "#5a9a3a"); Q(dx, 4 - h, 1, 3, "#8a5a32"); } }
      else if (icon === "angel"){ L(-5, 6, 4, -5, "#8a5a32"); L(4, -5, 4, 3, "#e8e8f0"); Q(3, 3, 2, 2, "#d83a2e"); Q(-5, 4, 2, 2, "#3a3a44"); }
    };
    /* Holzplatz (Pipo 18.12.: «den Wald deutlicher, dass man sieht, dass man dort Holz hacken kann»): Lichtung mit Hackklotz, Axt, Holzstapel, Strünken und Schild */
    objekte.push({ y: 3 * T + 15, d: () => { const x0 = 5 * T, y0 = 3 * T;
      g.globalAlpha = .25; oval(g, x0 + 32, y0 + 13, 30, 4, "#101010"); g.globalAlpha = 1;
      /* Holzstapel */ for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 4 - r2; k++){ const lx = x0 + 3 + k * 7 + r2 * 3.5, ly = y0 + 10 - r2 * 6; kreis(g, lx, ly, 3, "#6a4228"); kreis(g, lx, ly, 2, "#d8a868"); R(g, lx, ly, 1, 1, "#a8743f"); }
      /* Strünke */ for (const [sx, sy] of [[x0 + 50, y0 + 12], [x0 + 60, y0 + 6]]){ R(g, sx - 3, sy - 3, 7, 4, "#7a4a2a"); oval(g, sx, sy - 3, 3, 1, "#d8a868"); R(g, sx, sy - 3, 1, 1, "#a8743f"); }
      /* Hackklotz mit Axt */ const hx = x0 + 38, hy = y0 + 12; R(g, hx - 5, hy - 6, 11, 7, "#7a4a2a"); R(g, hx - 5, hy - 6, 2, 7, "#9a6a3a"); oval(g, hx, hy - 6, 5, 2, "#d8a868"); oval(g, hx, hy - 6, 2, 1, "#a8743f");
      linie(g, hx + 1, hy - 7, hx + 7, hy - 17, "#8a5a32"); linie(g, hx + 2, hy - 7, hx + 8, hy - 17, "#a8743f"); R(g, hx - 2, hy - 9, 5, 4, "#9a9aa4"); R(g, hx - 2, hy - 9, 5, 1, "#d0d0d8");
      for (const [sx, sy] of [[hx - 10, hy], [hx + 8, hy - 1], [hx - 7, hy + 2]]) R(g, sx, sy, 3, 1, "#d8a868");
      /* Schild «HOLZ» mit Axt */ const bx = x0 + 14, by = y0 - 4; R(g, bx + 11, by + 10, 2, 10, "#5e3a22"); R(g, bx - 1, by - 1, 26, 12, K); R(g, bx, by, 24, 10, "#e0c08a"); pixText(g, "HOLZ", bx + 2, by + 3, "#6a2a1a");
      linie(g, bx + 18, by + 8, bx + 22, by + 2, "#6a4228"); R(g, bx + 20, by + 1, 3, 3, "#84848e");
      /* schwebende Blase mit Axt: hier kann man Holz hacken */ const qx = x0 + 44, qy = y0 - 22 + Math.round(Math.sin(performance.now() / 350) * 2);
      kreis(g, qx, qy, 9, K); kreis(g, qx, qy, 8, "#fff8e8"); R(g, qx - 2, qy + 8, 4, 3, "#fff8e8"); R(g, qx - 1, qy + 10, 2, 2, K);
      linie(g, qx - 4, qy + 5, qx + 3, qy - 3, "#6a4228"); linie(g, qx - 3, qy + 5, qx + 4, qy - 3, "#8a5a32"); R(g, qx + 1, qy - 6, 5, 5, "#84848e"); R(g, qx + 1, qy - 6, 5, 1, "#d0d0d8"); R(g, qx + 5, qy - 5, 1, 4, "#e8e8f0");
    } });
    /* Steinbruch (Pipo 17.12.: «optisch immer noch sehr hässlich») → natürlicher Felshügel mit Moos, Geröllfeld, Holzkran und Lore */
    objekte.push({ y: 0.5 * T, d: () => { const x0 = 27 * T - 6, w = 5 * T + 10;
      /* Felsbrocken, hinten gross, vorne kleiner, je drei Töne + Moos */
      const fels = (cx, cy, rx, ry, k) => { oval(g, cx, cy + 2, rx, ry, "#4a4a54"); oval(g, cx, cy, rx, ry, "#7a7884"); oval(g, cx - rx * .25, cy - ry * .3, rx * .7, ry * .6, "#9a98a4"); oval(g, cx - rx * .4, cy - ry * .5, rx * .3, ry * .25, "#bcbac4");
        seed = k * 7 + 3; for (let m = 0; m < 3; m++) R(g, cx - rx * .6 + rnd() * rx * 1.2, cy - ry + 1 + rnd() * 2, 3 + rnd() * 4, 2, rnd() < .5 ? "#4e8a3a" : "#6aa84a");
        R(g, cx + rx * .2, cy - ry * .1, 1, ry * .8, "#5a5864"); R(g, cx + rx * .2, cy + ry * .5, rx * .3, 1, "#5a5864"); };
      [[x0 + 14, 10, 16, 12], [x0 + 40, 7, 20, 13], [x0 + 68, 11, 17, 12], [x0 + 26, 22, 14, 9], [x0 + 56, 24, 15, 9], [x0 + 80, 26, 9, 7]].forEach(([cx, cy, rx, ry], k) => fels(cx, cy, rx, ry, k));
      /* kleine Tanne und Grasbüschel auf dem Felsen */ g.drawImage(baumBild("tanne", 3), x0 + 60, -14);
      for (const [gx, gy] of [[x0 + 30, 4], [x0 + 50, 1], [x0 + 74, 6]]){ R(g, gx, gy, 1, 3, "#3f8a34"); R(g, gx + 2, gy - 1, 1, 4, "#4e9a3a"); R(g, gx + 4, gy + 1, 1, 2, "#3f8a34"); }
      tunBlase(x0 + 40, -16, "pickel"); } });
    /* Geröllfeld mit weichem Rand */
    objekte.push({ y: 2 * T, d: () => { const cx = 29.5 * T, cy = 3.2 * T, rx = 44, ry = 13;
      /* einmal malen, dann nur noch als Bild (vorher über 1000 Pixel pro Bild) */
      const bild = einmal("geroell", () => { const [c, cg] = leinwand(rx * 2 + 1, ry * 2 + 1), oy = Math.round(cy) - ry;
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++){ const d = (x / rx) ** 2 + (y / ry) ** 2 + (hash2(x + 99, y + 7) - .5) * .35; if (d > 1 || cy + y < 2.4 * T) continue; const h = hash2(x, y); R(cg, x + rx, Math.round(cy + y) - oy, 1, 1, d > .8 ? (h < .5 ? "#8a9a5a" : "#a89c88") : h < .15 ? "#8a7e6a" : h < .3 ? "#c8bca8" : "#b0a490"); }
        return c; });
      g.drawImage(bild, Math.round(cx) - rx, Math.round(cy) - ry); } });
    for (const [sx, sy, v] of [[28, 2.9, 0], [30.6, 2.7, 1], [29.6, 3.4, 0], [31.1, 3.3, 1]]) objekte.push({ y: sy * T + 10, d: () => g.drawImage(steinBild(v), Math.round(sx * T), Math.round(sy * T)) });
    /* Holzkran mit hängendem Steinblock */
    objekte.push({ y: 3.4 * T, d: () => { const kx = 27.3 * T, ky = 3.4 * T; R(g, kx, ky - 34, 3, 36, "#6a4228"); R(g, kx + 1, ky - 34, 1, 36, "#a8743f"); R(g, kx - 2, ky - 34, 26, 3, "#6a4228"); R(g, kx - 2, ky - 34, 26, 1, "#a8743f"); linie(g, kx + 2, ky - 22, kx + 14, ky - 33, "#6a4228");
      const sw = Math.round(Math.sin(performance.now() / 900) * 1.5); R(g, kx + 21 + sw, ky - 31, 1, 14, "#3a2a22"); R(g, kx + 17 + sw, ky - 17, 9, 6, "#9a98a4"); R(g, kx + 17 + sw, ky - 17, 9, 1, "#bcbac4"); R(g, kx + 17 + sw, ky - 12, 9, 1, "#5a5864"); R(g, kx - 3, ky + 1, 9, 2, "#5e3a22"); } });
    /* Lore auf Schienen */
    objekte.push({ y: 3.9 * T, d: () => { const lx = 29.9 * T, ly = 3.4 * T; for (let k = -10; k < 30; k += 4) R(g, lx + k, ly + 10, 2, 2, "#6a4228"); R(g, lx - 12, ly + 9, 42, 1, "#5a5a64"); R(g, lx - 12, ly + 11, 42, 1, "#5a5a64");
      R(g, lx, ly, 14, 7, K); R(g, lx + 1, ly + 1, 12, 5, "#8a5a32"); R(g, lx + 1, ly + 1, 12, 1, "#a8743f"); oval(g, lx + 7, ly, 5, 2, "#9a98a4"); oval(g, lx + 5, ly - 1, 2, 1, "#bcbac4"); R(g, lx + 2, ly + 7, 3, 3, K); R(g, lx + 9, ly + 7, 3, 3, K); } });
    for (let y = 0; y < 5; y++) for (let x = 23; x < MW; x++) if ((x < 27 || (x > 32 && x !== 48 && y < 3)) && (x + y) % 2 === 0 && !(y === 4 && x === 23) && sicht(x * T, y * T)) objekte.push({ y: y * T + 16, d: () => g.drawImage(baumBild((x + y) % 3 === 0 ? "tanne" : "laub", (x * 3 + y) % 5), x * T - 4 + (y % 2) * 6, y * T - 14) });
    /* Rand: Bäume und Büsche (wie ein Rahmen) */
    for (let y = YA + 1; y < STRAND_Y; y++){ if (y % 2 === 0 && sicht(X0, y * T)) objekte.push({ y: y * T + 14, d: () => g.drawImage(buschBild((y * 5) % 6), X0, y * T + 4) }); }
    if (window.KlassenHofAltstadt) KlassenHofAltstadt.objekte(objekte, g, t);
    if (window.KlassenHofDorf) KlassenHofDorf.objekte(objekte, g, t);
    if (MH <= STRAND_Y) for (let x = XA; x < MW; x++) if (x % 3 === 0 && !BACH(x, MH - 1)) objekte.push({ y: MH * T + 8, d: () => g.drawImage(buschBild((x * 7) % 6), x * T, (MH - 1) * T + 8) });
    for (let n = 1; n < LAND.length; n++){ if (hat(n)) continue; const l = LAND[n], e = D().ERWEITERUNG[n - 1], z = String(e.lv);
      objekte.push({ y: (l.s[1] + 1) * T, d: () => { const sx = l.s[0] * T, sy = l.s[1] * T; R(g, sx + 9, sy + 14, 3, 12, "#5e3a22"); R(g, sx - 1, sy - 1, 23 + (z.length - 1) * 4, 16, K); R(g, sx, sy, 21 + (z.length - 1) * 4, 14, "#e0c08a"); R(g, sx + 4, sy + 5, 7, 5, "#84848e"); R(g, sx + 5, sy + 3, 5, 3, K); R(g, sx + 6, sy + 4, 3, 2, "#e0c08a"); pixText(g, z, sx + 14, sy + 4, "#f0c040"); } });
      for (let y = l.y; y < l.y + l.h; y += 2) for (let x = l.x + 1; x < l.x + l.w; x += 3) if (!BACH(x, y) && !WEG(x, y) && !SEE(x, y) && !(x === l.s[0] + 1 && Math.abs(y - l.s[1]) < 2) && sicht(x * T, y * T)) objekte.push({ y: y * T + 12, d: () => g.drawImage(buschBild((x * 3 + y) % 6), x * T + (y % 4) * 2, y * T) }); }
    for (const l of lampen()) objekte.push({ y: l.y * T + 15, d: () => { const x = l.x * T + (l.seite ? 3 : 8), y = l.y * T + 15, an = window.KlassenHofWelt && KlassenHofWelt.dunkel() > .1;
      R(g, x - 2, y - 1, 6, 2, "#2a2a32"); R(g, x, y - 20, 2, 20, "#2a2a32"); R(g, x - 2, y - 25, 6, 6, "#2a2a32"); R(g, x - 1, y - 24, 4, 4, an ? "#fff4b0" : "#c8c0a0"); R(g, x - 1, y - 26, 4, 1, "#2a2a32"); } });
    for (const sp of SPEZIAL) if (hat(sp.land)) objekte.push({ y: sp.y * T + 15, d: () => { const b = spezialBild(sp.art); g.drawImage(b, sp.x * T - 4, sp.y * T - 8); if (Math.floor(t / 600) % 4 === 0) R(g, sp.x * T + 6, sp.y * T - 12, 2, 2, "#fff8c0");
      tunBlase(sp.x * T + 8, sp.y * T - 20, { obst: "apfel", lehm: "schaufel", voegel: "fernglas", hoehle: "schatz", bienen: "honig", pilze: "pilz", schilf: "schilf", bergwerk: "pickel" }[sp.art]); } });
    /* Angelplatz am See */
    if (hat(4)) objekte.push({ y: 26 * T, d: () => tunBlase(25 * T, 25 * T + 8, "angel") });
    for (const [n, art, x, y] of LANDDEKO) if (hat(n)) objekte.push({ y: y * T + 14, d: () => {
      if (art === "obst") g.drawImage(baumBild((x + y) % 2 ? "apfel" : "kirsche", 1), x * T - 4, y * T - 14);
      else if (art === "tanne") g.drawImage(baumBild("tanne", (x + y) % 5), x * T - 4, y * T - 14);
      else if (art === "stein") g.drawImage(steinBild((x + y) % 2), x * T + 1, y * T + 3);
      else g.drawImage(buschBild((x + y) % 6), x * T, y * T + 2); } });
    /* Felder */
    const wind = Math.floor(t / 700) % 2 === 0;
    for (const f of FELDER){
      if (!hat(f.land)) continue;
      const k = f.x + "," + f.y, st = S.felder[k], offen = lv() >= f.ab;
      if (!offen){ objekte.push({ y: f.y * T, d: () => { R(g, f.x * T + 1, f.y * T + 1, T - 2, T - 2, "rgba(60,40,20,.28)"); } }); continue; }
      const s = feldStufe(st), b = feldBild(st && st.c, Math.max(0, s), st && st.nass, st && st.unkraut, wind);
      objekte.push({ y: f.y * T + 2, d: () => { g.drawImage(b, f.x * T, f.y * T - 10); if (s >= 3 && Math.floor(t / 500) % 2) R(g, f.x * T + 7, f.y * T - 12, 2, 2, "#fff8c0"); } });
    }
    /* Gebäude und Baustellen */
    for (const p of PLAETZE){
      if (!hat(p.land)) continue;
      const b = S.bau[p.id], px = p.x * T, py = p.y * T;
      if (!b && hindernis(p) > 0){ const n = hindernis(p);
        objekte.push({ y: py + 2, d: () => { g.fillStyle = "rgba(120,80,40,.16)"; g.fillRect(px + 2, py + 2, p.w * T - 4, p.h * T - 4); } });
        for (let k = 0; k < n; k++){ const a = hindArt(p, k), hx = px + ((k * 5 + 1) % (p.w * 2)) * 8 + 4, hy = py + (Math.floor(k * 2 / p.w) % (p.h * 2)) * 8 + 10;
          objekte.push({ y: hy + 4, d: () => a === 0 ? g.drawImage(baumBild(k % 2 ? "tanne" : "laub", k % 5), hx - 12, hy - 26) : a === 1 ? g.drawImage(steinBild(k % 2), hx - 7, hy - 6) : g.drawImage(buschBild((k * 5 + 2) % 6), hx - 8, hy - 8) }); }
        continue; }
      if (!b){ objekte.push({ y: py + 2, d: () => platzLeer(p, t) }); continue; }
      const def = gebDef(b.id), gx = gebX(p, def), gy = gebY(p, def);
      if (vorschlagOffen(b)){ objekte.push({ y: py + 2, d: () => { platzLeer(p, t); const k = Math.floor(t / 500) % 2; if (k){ g.save(); g.globalAlpha = .3; g.drawImage(gebaeudeBild(def, 1, 0).c, gx, gy - 14); g.restore(); }
        /* Pipo 18.12.: «das Fragezeichen bei den Anfragen für den Bau grösser» → grosses Schild mit Fragezeichen, wippt leicht */
        const sx = Math.round(px + p.w * T / 2 - 9), sy = Math.round(py - 6 + Math.sin(t / 300) * 1.5);
        R(g, sx - 1, sy - 1, 20, 22, K); R(g, sx, sy, 18, 20, "#f0c040"); R(g, sx, sy, 18, 2, "#f8e070"); R(g, sx, sy + 18, 18, 2, "#c89a20"); R(g, sx + 8, sy + 21, 2, 4, K);
        [".###.", "#...#", "....#", "..##.", "..#..", ".....", "..#.."].forEach((z, r) => [...z].forEach((c, q) => { if (c === "#") R(g, sx + 4 + q * 2, sy + 3 + r * 2, 2, 2, K); }));
      } }); continue; }
      if (!b.fertig){ objekte.push({ y: py + p.h * T - 2, d: () => baustelle(p, b, def, gx, gy, t) }); continue; }
      const gl = glanz(b), sm = gl < 30 ? 2 : gl < 60 ? 1 : 0, info = gebaeudeBild(def, b.stufe, sm, b.aus);
      objekte.push({ y: def.aussehen.form === "gehege" ? gy + 2 : gy + def.h * T - 2, d: () => {
        g.drawImage(info.c, gx + info.ox, gy + info.oy);
        if (info.fluegel) fluegel(gx + info.ox + 1 + info.fluegel[0], gy + info.oy + 1 + info.fluegel[1], sm === 2 ? 0 : t);
        if (info.wasser){ const k = Math.floor(t / 250) % 3; R(g, gx + info.wasser[0] - 4 + k * 3, gy + info.oy + info.wasser[1] - 1, 2, 1, "#a8dcf8"); }
        if (info.fahne) fahne(gx + info.ox + info.fahne[0], gy + info.oy + info.fahne[1], t);
        if (info.bienen) for (let k = 0; k < 3; k++){ const a = t / 400 + k * 2; R(g, gx + info.bienen[0] + Math.cos(a) * 12, gy + info.oy + info.bienen[1] + Math.sin(a * 1.3) * 5, 2, 1, "#f0c040"); }
        if (info.rad) rad(gx + info.rad[0], gy + info.rad[1], b.id === "wassermuehle" && window.KlassenHofDorf ? KlassenHofDorf.radZeit(t) : t);
        if (info.gold && sm < 2) for (let k = 0; k < 3; k++){ const ph = (t / 900 + k * 2.1) % 3; if (ph < 1){ const sx = gx + ((k * 37 + Math.floor(t / 2700) * 13) % (def.w * T)), sy = gy - 4 + ((k * 23) % (def.h * T)); R(g, sx, sy - 1, 1, 3, "#fff8c0"); R(g, sx - 1, sy, 3, 1, "#fff8c0"); } }
        if (sm === 2) for (let k = 0; k < 2; k++){ const a = t / 160 + k * 3; R(g, gx + def.w * 8 + Math.cos(a) * 9, gy + 6 + Math.sin(a * 1.7) * 5, 1, 1, K); } /* Fliegen */
        if (sm) for (let k = 0; k < 5; k++){ seed = k + 3; R(g, gx + 2 + rnd() * (def.w * T - 4), gy + def.h * T - 2 + rnd() * 3, 2, 2, "#6a8a2a"); } /* Unkraut */
        if (window.KlassenHofInnen) KlassenHofInnen.blase(g, p, b, gx + def.w * T / 2, gy + info.oy, t);   /* fertige Waren zum Abholen */
      }, rauch: sm === 2 ? [] : info.rauch.map(r => [gx + info.ox + r[0], gy + info.oy + r[1]]) });
    }
    /* Pipo 18.12.: Zaun um Tiergebäude (gebaut mit «Zaun bauen») */
    for (const p of PLAETZE){ const b = S.bau[p.id]; if (!b || !b.fertig || !b.zaun || !hat(p.land)) continue;
      const x0 = p.x * T + 1, y0 = p.y * T + 2, x1 = (p.x + p.w) * T - 2, y1 = (p.y + p.h) * T - 1, pf = (x, y) => { R(g, x, y - 7, 2, 8, "#6a4228"); R(g, x, y - 7, 1, 8, "#a8743f"); R(g, x, y - 8, 2, 1, "#c8955a"); };
      objekte.push({ y: y0, d: () => { for (let x = x0; x <= x1; x += 5) pf(x, y0); R(g, x0, y0 - 5, x1 - x0 + 2, 2, "#b07a44"); R(g, x0, y0 - 2, x1 - x0 + 2, 1, "#8a5a32"); for (let y = y0; y < y1; y += 5){ pf(x0, y); pf(x1, y); } } });
      const tor = (p.x + p.w / 2) * T; objekte.push({ y: y1 + 1, d: () => { for (let x = x0; x <= x1; x += 5) if (Math.abs(x - tor) > 7) pf(x, y1); R(g, x0, y1 - 5, tor - 8 - x0, 2, "#b07a44"); R(g, tor + 8, y1 - 5, x1 - tor - 6, 2, "#b07a44"); R(g, x0, y1 - 2, tor - 8 - x0, 1, "#8a5a32"); R(g, tor + 8, y1 - 2, x1 - tor - 6, 1, "#8a5a32"); R(g, tor - 7, y1 - 6, 14, 1, "#e0c08a"); R(g, tor - 7, y1 - 3, 14, 1, "#e0c08a"); R(g, tor - 1, y1 - 6, 2, 4, "#c8955a"); } }); }
    /* Zaun vorne bei Gehegen (Tiere laufen dahinter) */
    for (const p of PLAETZE){ const b = S.bau[p.id]; if (!b || !b.fertig || !hat(p.land)) continue; const def = gebDef(b.id); if (def.aussehen.form !== "gehege") continue; const info = gebaeudeBild(def, b.stufe, 0); if (!info.vorne) continue;
      const gx = gebX(p, def), gy = gebY(p, def); objekte.push({ y: gy + def.h * T + 1, d: () => g.drawImage(info.vorne, gx, gy + def.h * T - 9) }); }
    /* Weide-Einrichtung */
    (S.weideAus || []).forEach((id, i) => { const [x, y] = [[1.3, 15], [6.6, 15], [1.3, 18.8], [6.6, 18.8], [4, 15], [4, 19]][i % 6]; objekte.push({ y: y * T + 10, d: () => g.drawImage(ausBild(id), x * T, y * T) }); });
    /* Deko */
    for (const d of S.deko) objekte.push({ y: d.y * T + 14, d: () => g.drawImage(dekoBild(d.id), d.x * T - 1, d.y * T - 9) });
    /* Tiere */
    const weg = window.KlassenHofGlanz && KlassenHofGlanz.ausgebuext ? KlassenHofGlanz.ausgebuext() : null;
    for (const a of tiere){
      if (weg && a.u === weg) continue;
      if (!a.ziel && a.warte <= 0 && !a.faul){
        if (a.wasser){ const [wx, wy, ww, wh] = a.wasser; a.ziel = [(wx + Math.random() * ww) * T, (wy + Math.random() * wh) * T]; }
        else { const r = a.geh ? bereich(a.geh, a.id) : null; if (r){ imBereich(a, r); a.ziel = freierPlatz(r, a); } }
        a.warte = 1500 + Math.random() * 4000;
      }
      if (tierGehen(a, dt, a.id === "huhn" || (tierArt(a.id) || {}).v === "nager" ? .018 : .01)) a.warte = 1200 + Math.random() * 4000;
      const fr = a.ziel ? Math.floor(a.f / 220) % 2 : (a.id === "huhn" && Math.floor(t / 600 + a.x) % 3 === 0 ? 1 : 0);
      const lph = a.ziel && !a.wasser ? Math.floor(a.f / (window.HofTierbilder ? HofTierbilder.takt(a.id) : 130)) % 4 : -1;
      const st = a.art && (S.tiere || []).find(t => t.u === a.u), gl = st ? tierGlueck(st) : 60;
      objekte.push({ y: a.y, d: () => { const b = lph >= 0 ? laufBild(a.id, lph, a.sp, a.art) : a.art ? tierSprite(a.id, fr, a.sp) : tierBild(a.id, fr, a.sp);
        const ms = tierMass(a.art ? a.geh : null, a.id) * (st && st.baby && st.baby > jetzt() ? .6 : 1), bk = ms !== 1 ? kleiner(b, ms) : b, bw = bk.width, bh = bk.height;
        if (st && gl >= 80 && Math.floor(t / 900 + a.x) % 5 === 0) herz(a.x, a.y - bh - 3); if (st && gl < 30 && Math.floor(t / 700 + a.x) % 3 === 0) pixPunkte(a.x - 2, a.y - bh - 3); g.drawImage(bk, Math.round(a.x - bw / 2), Math.round(a.y - bh + (a.wasser ? 2 : 0))); if (a.wasser) R(g, a.x - 5, a.y + 1, 10, 1, "#a8dcf8"); if (a.faul && Math.floor(t / 1500) % 2) pixZ(a.x + 6, a.y - 12); } });
    }
    /* Kinder */
    for (const l of leute){
      if (!l.ich && !l.ziel && l.warte <= 0 && !l.tun){ kiTun(l); }
      /* Pipo 18.12.: «zwei dürfen nie aufeinander stehen» und «nicht so schnell umhergehen, damit die Kinder sie antippen können» */
      if (!l.ich && !l.ziel && !l.tun){ const m = leute.find(m => m !== l && Math.abs(m.x - l.x) < 9 && Math.abs(m.y - l.y) < 6); if (m){ const nx = l.x + (l.x > m.x || (l.x === m.x && leute.indexOf(l) > leute.indexOf(m)) ? 12 : -12); if (freiPx(nx, l.y)) l.ziel = [nx, l.y]; else if (freiPx(2 * l.x - nx, l.y)) l.ziel = [2 * l.x - nx, l.y]; } }
      const nah = l.ziel && !l.ich && leute.find(m => m !== l && (Math.abs(m.x - l.x) < 6 && Math.abs(m.y - l.y) < 4 ? leute.indexOf(m) < leute.indexOf(l) && m.ziel : true) && Math.abs(m.x - l.x) < 11 && Math.abs(m.y - l.y) < 7 && (l.ziel[0] - l.x) * (m.x - l.x) + (l.ziel[1] - l.y) * (m.y - l.y) > 0);
      if (nah){ l.stau = (l.stau || 0) + dt; if (l.stau > 2200){ l.stau = 0; const quer = Math.abs(l.ziel[0] - l.x) > Math.abs(l.ziel[1] - l.y), sg = (leute.indexOf(l) % 2 ? 1 : -1); const z1 = quer ? [l.x, l.y + sg * 10] : [l.x + sg * 12, l.y], z2 = quer ? [l.x, l.y - sg * 10] : [l.x - sg * 12, l.y], z = freiPx(z1[0], z1[1]) ? z1 : freiPx(z2[0], z2[1]) ? z2 : null; if (z){ (l.pfad ||= []).unshift(l.ziel); l.ziel = z; } } }
      else { l.stau = 0; }
      if (!nah && bewegen(l, dt, l.ich ? .055 : .016) && !(() => { const m = leute.find(m => m !== l && Math.abs(m.x - l.x) < 9 && Math.abs(m.y - l.y) < 6); if (!m || (l.ausw || 0) >= 3) { l.ausw = 0; return false; } l.ausw = (l.ausw || 0) + 1; const nx = l.x + (l.x >= m.x ? 11 : -11); if (!freiPx(nx, l.y)){ l.ausw = 0; return false; } l.ziel = [nx, l.y]; return true; })()){ if (l.ich){ if (l.danach){ const f = l.danach; l.danach = null; f(); } } else { l.tun = l.arbeit && l.arbeit.art === "angeln" ? (l.arbeit.profi ? 25000 : 6000) : l.arbeit && l.arbeit.profi ? 9000 : 1800; } }
      if (l.tun){ l.tun -= dt; if (l.tun <= 0){ l.tun = 0; kiFertig(l); l.warte = 2000 + Math.random() * 6000; } }
      const fr = l.ziel ? lauf(l.f) : 0;
      objekte.push({ y: l.y, d: () => {
        const npcWz = !l.ich && l.tun && l.arbeit ? ({ holz: "axt", stein: "pickel", feld: "hacke", gfeld: "hacke", bau: "hammer", putz: "buerste", tierpflege: "buerste" })[l.arbeit.art] : "", wz = l.tun ? (l.wz || npcWz) : "";
        if (l.tun && !l.tunT0){ l.tunT0 = t; l.hn = 0; } if (!l.tun) l.tunT0 = 0;
        const wdt = wz ? t - l.tunT0 : 0, wc = (wdt % WZ_ZYK) / WZ_ZYK, wk = Math.floor(wdt / WZ_ZYK), schw = wz && wz !== "kanne" && wz !== "buerste";
        const lehn = schw ? (wc < .45 ? -1 : wc < .7 ? 1 : 0) : 0, duck = schw && wc >= .55 && wc < .75 ? 1 : 0;
        const b = kind(fr, wz ? { ...l.aus, ha: 0 } : l.aus, l.hinten && l.ziel, l.zopf), bob = !wz && l.tun && Math.floor(t / 200) % 2 ? -1 : 0;
        R(g, Math.round(l.x - 5), Math.round(l.y), 10, 2, "rgba(0,0,0,.2)");
        const schritt = l.ziel ? [0, -1, 0, -1][Math.floor(l.f / 110) % 4] : 0;   /* Pipo 18.12.: weichere Bewegungen */
        g.drawImage(b, Math.round(l.x - 7 + lehn), Math.round(l.y - 17 + bob + duck + schritt));
        if (wz){ werkzeugArm(g, wz, l.x + 3 + lehn, l.y - 11 + duck, wzWinkel(wz, wc), l.aus);
          if (wc >= .6 && (l.hn || 0) <= wk && (schw || wz === "buerste")){ l.hn = wk + 1; const tf = WZ_TEIL[wz] || WZ_TEIL.hammer; for (let q = 0; q < 6; q++) teilchen.push({ x: l.x + 14, y: l.y - 4, vx: (Math.random() - .3) * .1, vy: -Math.random() * .09 - .02, t: 500 + Math.random() * 300, f: tf[q % 2] }); if (l.ich && window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("klick"); }
          if (wz === "kanne" && Math.random() < .5) teilchen.push({ x: l.x + 14, y: l.y - 8, vx: .01, vy: .02, t: 400, f: "#6ac8f0" }); }
        const angel = l.angel || (l.tun && l.arbeit && l.arbeit.art === "angeln" ? { bx: l.arbeit.bx, by: l.arbeit.by, phase: "warten" } : null);
        if (angel) angelZeichnen(l, angel, t);
        else if (l.tun && !wz){ R(g, l.x + 5, l.y - 10 + (Math.floor(t / 150) % 2) * 2, 3, 2, "#84848e"); R(g, l.x + 6, l.y - 8, 1, 4, "#6a4228"); }
        if (l.ich){ const k = Math.floor(t / 300) % 2; R(g, l.x - 2, l.y - 22 - k, 5, 2, "#f0c040"); R(g, l.x - 1, l.y - 20 - k, 3, 1, "#f0c040"); R(g, l.x, l.y - 19 - k, 1, 1, "#f0c040"); }
      } });
    }
    if (window.KlassenHofBahn) KlassenHofBahn.zeichnen(objekte, g, t, dt);
    if (window.KlassenHofGlanz) KlassenHofGlanz.objekte(objekte, g, t, dt);
    if (window.KlassenHofStrand) KlassenHofStrand.objekte(objekte, g, t, dt);
    if (window.KlassenHofFlughafen) KlassenHofFlughafen.zeichnen(objekte, g, t, dt);
    if (window.KlassenHofHund) KlassenHofHund.objekte(objekte, g, t, dt);
    if (window.KlassenHofBegleit) KlassenHofBegleit.objekte(objekte, g, t, dt);   /* Pipo 20.12.: Begleittier jedes Kindes */
    objekte.sort((a, b) => a.y - b.y);
    for (const o of objekte){ o.d(); if (o.rauch) for (const r of o.rauch) if (Math.random() < dt / 260) teilchen.push({ x: r[0] + Math.random() * 2, y: r[1], vx: .004 + Math.random() * .006, vy: -.012, t: 1800, f: "rauch" }); }
    if (angelSpiel) angelTakt();
    if (window.KlassenHofMehr) KlassenHofMehr.takt(g, t, dt, cam, cv.width, cv.height);
    if (window.KlassenHofGlanz) KlassenHofGlanz.vorne(g, t, dt, cam, cv.width, cv.height);
    if (window.KlassenHofWelt) KlassenHofWelt.zeichnen(g, t, dt, cam, cv.width, cv.height);
    if (window.KlassenHofFeste){ KlassenHofFeste.takt(); KlassenHofFeste.zeichnen(g, t); }
    if (window.KlassenHofLern) KlassenHofLern.zeichnen(g, t);
    /* Teilchen: Rauch, Funken */
    teilchen = teilchen.filter(p => (p.t -= dt) > 0);
    for (const p of teilchen){ p.x += p.vx * dt; p.y += p.vy * dt; if (p.f === "rauch"){ const s = p.t > 1200 ? 2 : p.t > 600 ? 3 : 2; R(g, p.x, p.y, s, s, p.t > 900 ? "#d8d4cc" : "#b8b4ac"); } else { R(g, p.x, p.y, 1, 1, p.f); p.vy += .0002 * dt; } }
    /* Sprechblasen (Chat) */
    { const jetztP = performance.now(); g.save(); g.font = "bold 7px sans-serif"; g.textBaseline = "middle";
      for (const l of leute) if (l.sagt && l.sagtBis > jetztP){ const tw = Math.ceil(g.measureText(l.sagt).width) + 6, bx = Math.round(l.x - tw / 2), by = Math.round(l.y - 34);
        R(g, bx - 1, by - 1, tw + 2, 12, K); R(g, bx, by, tw, 10, "#fffaf0"); R(g, Math.round(l.x) - 1, by + 11, 3, 2, K); R(g, Math.round(l.x), by + 10, 1, 2, "#fffaf0");
        g.fillStyle = "#2a2a32"; g.fillText(l.sagt, bx + 3, by + 5.5); }
      g.restore(); }
    zahlen = zahlen.filter(z => (z.t -= dt) > 0);
    for (const z of zahlen) if (z.f === "herz") herz(z.x, z.y - (1400 - z.t) / 50); else pixText(g, z.txt, Math.round(z.x - 4), Math.round(z.y - (1400 - z.t) / 60), z.f);
    /* Schmetterlinge, Vögel, Wolkenschatten */
    for (const s of schmetterlinge){ s.p += dt / 900; s.x += Math.cos(s.p) * .02 * dt; s.y += Math.sin(s.p * 1.7) * .012 * dt; if (s.x < X0) s.x = X0 + WW; if (s.x > X0 + WW) s.x = X0; const k = Math.floor(t / 120 + s.p) % 2; R(g, s.x, s.y, 1, 1, K); R(g, s.x - 1 - k, s.y - 1, 1 + k, 2, s.f); R(g, s.x + 1, s.y - 1, 1 + k, 2, s.f); }
    /* Pipo 17.12.: keine Wolkenschatten mehr, die über das Dorf ziehen */
    for (const v of voegel){ v.x += v.v * dt * .1; if (v.x > X0 + WW + 40) v.x = X0 - 60; const k = Math.floor(t / 180 + v.y) % 2; R(g, v.x, v.y, 1, 1, K); R(g, v.x - 2, v.y - k, 2, 1, K); R(g, v.x + 1, v.y - k, 2, 1, K); }
    /* Auswahl */
    if (umzug){ const a = .5 + Math.sin(t / 200) * .2; g.fillStyle = `rgba(110,240,80,${a})`; g.strokeStyle = "#e8ffd8"; g.lineWidth = 1;
      for (const q of umzug.ziele){ g.fillRect(q.x * T, q.y * T, q.w * T, q.h * T); g.strokeRect(q.x * T + .5, q.y * T + .5, q.w * T - 1, q.h * T - 1); }
      const p = umzug.p; g.strokeStyle = "#f0a030"; g.lineWidth = 2; g.strokeRect(p.x * T + 1, p.y * T + 1, p.w * T - 2, p.h * T - 2); g.lineWidth = 1; }
    if (hover){ g.strokeStyle = "rgba(255,248,192,.9)"; g.lineWidth = 1; g.strokeRect(hover.x * T + .5, hover.y * T + .5, (hover.w || 1) * T - 1, (hover.h || 1) * T - 1); }
    if (t - wannZ > 30000){ wannZ = t; ov && ov.querySelectorAll(".kh-buch .kh-wann").forEach(w => w.textContent = wannText(+w.dataset.t)); }   /* «vor 3 Min.» bleibt aktuell */
    /* nächstes Bild wird in zeichnen() bestellt */
  }
  function herz(x, y){ x = Math.round(x); y = Math.round(y); R(g, x - 2, y, 2, 1, "#e04a5a"); R(g, x + 1, y, 2, 1, "#e04a5a"); R(g, x - 2, y + 1, 5, 1, "#e04a5a"); R(g, x - 1, y + 2, 3, 1, "#e04a5a"); R(g, x, y + 3, 1, 1, "#e04a5a"); }
  function pixPunkte(x, y){ for (let k = 0; k < 3; k++) R(g, Math.round(x + k * 2), Math.round(y), 1, 1, "#f8f0dc"); }
  function pixZ(x, y){ R(g, x, y, 3, 1, "#f8f0dc"); R(g, x + 1, y + 1, 1, 1, "#f8f0dc"); R(g, x, y + 2, 3, 1, "#f8f0dc"); }
  function fluegel(cx, cy, t){ const w = t / 900; for (let k = 0; k < 4; k++){ const a = w + k * Math.PI / 2, ex = cx + Math.cos(a) * 15, ey = cy + Math.sin(a) * 15; linie(g, cx, cy, ex, ey, "#5e3a22"); const nx = Math.cos(a + Math.PI / 2) * 3, ny = Math.sin(a + Math.PI / 2) * 3; for (let s = .35; s <= 1; s += .08) R(g, Math.round(cx + Math.cos(a) * 15 * s + nx * .5), Math.round(cy + Math.sin(a) * 15 * s + ny * .5), 2, 2, "#f8f0dc"); } R(g, cx - 1, cy - 1, 3, 3, K); }
  function rad(cx, cy, t){ kreis(g, cx, cy, 7, "#5e3a22"); kreis(g, cx, cy, 5, "#3f8fd0"); const w = t / 700; for (let k = 0; k < 4; k++){ linie(g, cx, cy, cx + Math.cos(w + k * 1.57) * 7, cy + Math.sin(w + k * 1.57) * 7, "#b07a44"); } if (Math.floor(t / 200) % 2) R(g, cx - 2, cy + 7, 4, 1, "#a8dcf8"); }
  function fahne(x, y, t){ R(g, x, y - 12, 1, 13, "#5a5a64"); const k = Math.floor(t / 250) % 2; for (let r = 0; r < 5; r++) R(g, x + 1, y - 12 + r, 6 + (r % 2 === k ? 1 : 0) - Math.abs(r - 2), 1, "#d83a2e"); }
  function platzLeer(p, t){
    const px = p.x * T, py = p.y * T, w = p.w * T, h = p.h * T;
    /* Rahmen einmal malen und als Bild wiederverwenden (schneller) */
    g.drawImage(einmal(`leer|${w}|${h}`, () => { const [c, cg] = leinwand(w, h);
      cg.fillStyle = "rgba(120,80,40,.28)"; cg.fillRect(2, 2, w - 4, h - 4);
      for (let k = 0; k < w - 4; k += 4){ R(cg, 2 + k, 2, 2, 1, "#f8f0dc"); R(cg, 2 + k, h - 3, 2, 1, "#f8f0dc"); }
      for (let k = 0; k < h - 4; k += 4){ R(cg, 2, 2 + k, 1, 2, "#f8f0dc"); R(cg, w - 3, 2 + k, 1, 2, "#f8f0dc"); }
      return c; }), Math.round(px), Math.round(py));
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
    if (window.KlassenHofGlanz) KlassenHofGlanz.bau(g, p, b, def, gx, gy, t, q, top);
    R(g, bx - 1, by - 1, bw + 2, 5, K); R(g, bx, by, bw, 3, "#5a4232"); R(g, bx, by, Math.round(bw * q), 3, "#f0c040"); if (Math.floor(t / 400) % 2) R(g, bx + Math.round(bw * q) - 1, by, 1, 3, "#fff8c0");
  }

  /* ================= Bedienung ================= */
  function tileAus(e){ const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / Z + cam.x, y = (e.clientY - r.top) / Z + cam.y; return [Math.floor(x / T), Math.floor(y / T), x, y]; }
  function wasDa(x, y){
    for (const p of PLAETZE){ if (!hat(p.land)) continue; const b = S.bau[p.id], def = b && gebDef(b.id);
      if (x >= p.x && x < p.x + p.w && y >= p.y - (def ? 1 : 0) && y < p.y + p.h) return { art: "platz", p }; }
    const sp = SPEZIAL.find(o => hat(o.land) && (x === o.x || x === o.x + 1) && (y === o.y || y === o.y - 1)); if (sp) return { art: "ort", sp };
    const f = FELDER.find(f => f.x === x && f.y === y && !!hat(f.land)); if (f) return { art: "feld", f };
    if (x < XA || y < YA || x >= MW || y >= MH) return null;
    if (ALT(x, y) || (window.KlassenHofAltstadt && KlassenHofAltstadt.hier(x, y))) return { art: "altstadt", x, y };
    if (STEG(x, y) || (window.KlassenHofStrand && KlassenHofStrand.schiffHier(x, y))) return { art: "steg", x, y };
    if (y >= MEER_Y) return { art: "wasser", x, y, see: true, meer: true };
    const ln = landVon(x, y);
    if (bodenTyp(x, y) === "wasser" && (!SEE(x, y) || S.land >= 4)) return { art: "wasser", x, y, see: SEE(x, y) };
    if (WALD(x, y) || (y >= 0 && y <= 4 && x >= 1 && x <= 19 && !WEG(x, y))) return { art: "wald", x, y };
    if (STEINBRUCH(x, y) || (x >= 27 && x <= 31 && y >= 0 && y <= 4)) return { art: "stein", x, y };
    if (((x >= 23 && x <= 26 && y >= 0 && y <= 4) || (x >= 33 && y >= 0 && y <= 2)) && !WEG(x, y)) return { art: "wald", x, y };
    if (WEIDE(x, y)) return { art: "weide", x, y };
    if (ln && !hat(ln)) return { art: "land", n: ln, x, y };
    if ((x >= 10 && x <= 20 && y >= 3 && y <= 21 && !WEG(x, y)) || (ln && bodenTyp(x, y) === "gras" && !LANDDEKO.some(d => d[2] === x && d[3] === y))) return { art: "frei", x, y };
    return null;
  }
  function hinLaufen(px, py, danach){ const ich = leute.find(l => l.ich); ich.danach = danach; pfadZu(ich, px, py); if (!ich.ziel) danach && danach(); }

  let wieseZuletzt = null;
  function klickKarte(e){
    const [x, y, wx, wy] = tileAus(e);
    if (umzug){ umzugKlick(x, y); return; }
    if (dekoUmzug){ dekoUmzugKlick(x, y); return; }
    { const la = lampen().find(l => { const lx = l.x * T + (l.seite ? 3 : 8) + 1, ly = l.y * T + 15; return Math.abs(wx - lx) < 4 && wy <= ly + 1 && wy >= ly - 22 && Math.floor(wx / T) === l.x; }); if (la){ lampeMenu(la); return; } }
    if (window.KlassenHofBahn && KlassenHofBahn.klick(wx, wy, x, y)) return;
    if (window.KlassenHofFlughafen && KlassenHofFlughafen.klick(wx, wy, x, y)) return;
    if (window.KlassenHofGlanz && KlassenHofGlanz.klick(wx, wy)) return;
    if (window.KlassenHofHund && KlassenHofHund.klick(wx, wy)) return;
    if (window.KlassenHofBegleit && KlassenHofBegleit.klick(wx, wy)) return;
    const nah = tiere.filter(a => { if (!a.art || Math.abs(a.x - wx) > 24 || wy > a.y + 3) return false; const b = tierSprite(a.id, 0, a.sp), m = tierMass(a.geh, a.id); return Math.abs(a.x - wx) < Math.max(8, b.width * m / 2) && wy > a.y - Math.max(16, b.height * m); }).sort((a, b) => Math.abs(a.x - wx) - Math.abs(b.x - wx))[0];
    if (nah){ tierMenu(nah.u); return; }
    const echt = leute.find(l => l.echt && Math.abs(l.x - wx) < 6 && wy < l.y + 2 && wy > l.y - 17);
    if (echt){ kindMenu(echt); return; }
    const npc = leute.find(l => l.npc && Math.abs(l.x - wx) < 6 && wy < l.y + 2 && wy > l.y - 17);
    if (npc && window.KlassenHofMehr){ KlassenHofMehr.bewohnerMenu(npc); return; }
    const w = wasDa(x, y);
    /* Pipo 18.12.: «mit dem Klicken bewegt sich die Spielfigur nicht» → Tippen auf Weg oder Wiese = hinlaufen */
    if (!w){ zu(); hinLaufen(wx, wy, null); return; }
    if (w.art === "feld") feldMenu(w.f);
    else if ((w.art === "wald" || w.art === "stein") && window.KlassenHofMehr) KlassenHofMehr.ort(w.art);
    else if (w.art === "altstadt"){ if (window.KlassenHofAltstadt) KlassenHofAltstadt.klick(x, y, wx, wy); }
    else if (w.art === "ort" && window.KlassenHofMehr){ if (w.sp.art === "hoehle") KlassenHofMehr.hoehle(); else KlassenHofMehr.ort(w.sp.art); }
    else if (w.art === "wald") menu("Wald", `<p>Hier gibt es Holz für das ganze Dorf.</p>`, [{ t: "Holz hacken", sub: "1 Aufgabe = 3 Holz", go: () => arbeit(x * T + 8, 4 * T, () => { gib("holz", 3); }) }]);
    else if (w.art === "stein") menu("Steinbruch", `<p>Steine braucht ihr für Mauern, Brunnen und die Burg.</p>`, [{ t: "Steine klopfen", sub: "1 Aufgabe = 3 Steine", go: () => arbeit(26 * T, 5.5 * T, () => { gib("stein", 3); }) }]);
    else if (w.art === "weide") gehegeMenu("weide");
    else if (w.art === "land") landMenu(w.n);
    else if (w.art === "wasser") wasserMenu(w);
    else if (w.art === "steg") stegMenu(w);
    else if (w.art === "platz") platzMenu(w.p);
    else if (w.art === "frei"){
      /* Leere Wiese: zuerst hinlaufen; wer schon dort steht, bekommt «Dorf schmücken» */
      /* Pipo 19.12. «ich kann keine Deko setzen»: auch wenn die Figur noch unterwegs zu genau dieser Wiese ist, geht das Fenster beim zweiten Tippen auf */
      const ich = leute.find(l => l.ich), nah = (px, py) => Math.abs(px - (x * T + 8)) < 12 && Math.abs(py - (y * T + 10)) < 12;
      const ziel = ich && ((ich.pfad && ich.pfad.length && ich.pfad[ich.pfad.length - 1]) || ich.ziel), dort = ich && (nah(ich.x, ich.y) && !ich.ziel || (ziel && nah(ziel[0], ziel[1])));
      /* Pipo 21.12. «ich kann keine Deko platzieren»: wer dieselbe Wiese ein zweites Mal antippt, bekommt das Fenster immer, egal wo die Figur gerade ist */
      const nochmal = wieseZuletzt && wieseZuletzt[0] === x && wieseZuletzt[1] === y && performance.now() - wieseZuletzt[2] < 60000;
      if (S.deko.some(d => d.x === x && d.y === y) || dort || nochmal){ wieseZuletzt = null; dekoMenu(x, y); } else { wieseZuletzt = [x, y, performance.now()]; zu(); hinLaufen(wx, wy, null); }
    }
  }

  let serie = 0;
  function gib(k, n){ if (serie >= 3) n *= 2; if (window.KlassenHofGlanz){ n += KlassenHofGlanz.bonus(k, n); KlassenHofGlanz.merken(k); } S.lager[k] = (S.lager[k] || 0) + n; if (window.KlassenHofMehr) setTimeout(() => KlassenHofMehr.fund(k), 700); const ich = leute.find(l => l.ich); zahl(ich.x, ich.y - 18, "+" + n, D().SACHEN[k].f); log(S.ich, `hat ${n} ${D().SACHEN[k].name} geholt`); }
  /* Eine Arbeit = hinlaufen + Aufgabe lösen. Richtig = es passiert, Punkte fürs Dorf. */
  function arbeit(px, py, tun, punkte = 5, danach, anzahl = 1){
    zu();
    reihe(anzahl, ok => {
      if (!ok) return;
      const wz = wzVonText(letzteArbeit), dauer = wz ? WZ_ZYK * WZ_HIEBE : 900;
      hinLaufen(px, py, () => { const ich = leute.find(l => l.ich); ich.tun = dauer; ich.wz = wz; ich.tunT0 = performance.now(); ich.hn = 0; ich.zielX = px; setTimeout(() => { ich.tun = 0; ich.wz = ""; tun(); S.xp += punkte; funken(ich.x, ich.y - 8, "#f0c040"); levelPruefen(); speichern(); oben(); if (danach) danach(); }, dauer); });
    });
  }
  let altLv = 0;
  let altWarte = null;
  function levelPruefen(){ const l = lv(), w = wartetAufSterne(); if (altLv && l > altLv) hinweis(`Level ${l}! Das Dorf wächst. Neue Sachen zum Bauen sind frei.`, true);
    else if (altWarte === false && w) hinweis(`Die Dorfpunkte sind voll! Jetzt braucht das Dorf ${sterneFuer(l + 1)} Sterne für Level ${l + 1}. Tippe oben auf das Dorf-Level.`, true);
    altLv = l; altWarte = w; }

  /* Pipo 17.12.: «bei den Feldern kann man einen Gärtner für Sterne anstellen» → giesst, erntet und sät von selbst */
  const GAERTNER = { n: "Gärtnerin Lotti", aus: { h: "#a85a2a", s: "#f0c098", t: "#3f8a34", p: "#5a4232", hut: 3, hf: "#f0b830", zopf: 1 }, gaertner: true, npc: true };
  const gaertnerAktiv = () => S.gaertner && S.gaertner.bis > jetzt();
  function gaertnerDa(){ if (!gaertnerAktiv() || leute.some(l => l.gaertner)) return; leute.push({ ...GAERTNER, x: 9 * T, y: 12 * T + 8, ziel: null, warte: 500, f: 0 }); }
  function gk(){ const M = window.KlassenHofMehr;
    if (gaertnerAktiv()) return [{ t: "Gärtnerin arbeitet", sub: `noch ${Math.ceil((S.gaertner.bis - jetzt()) / 60000)} Min (angestellt von ${S.gaertner.von})`, nein: "", go: () => {} }];
    return [{ t: "Gärtnerin anstellen", sub: "für Sterne: sie giesst, erntet und sät", go: () => menu("Gärtnerin Lotti anstellen", `<p>Lotti kümmert sich um alle Felder: Sie giesst, erntet und sät neu. Die Ernte kommt ins Lager des Dorfes.</p>`,
      [[5, 30, "30 Minuten"], [15, 120, "2 Stunden"], [30, 480, "8 Stunden"]].map(([st, min, txt]) => ({ t: `${txt} für ${st} ★`, sub: "aus deinen Sternen", go: async () => { if (!M || !(await M._ausgeben(st))){ hinweis("Du hast zu wenig Sterne."); return; }
        S.gaertner = { bis: Math.max(jetzt(), (S.gaertner && S.gaertner.bis) || 0) + min * 60000, von: S.ich }; S.rang[S.ich] = (S.rang[S.ich] || 0) + st; log(S.ich, `hat die Gärtnerin für ${txt} angestellt`); gaertnerDa(); speichern(); zu(); hinweis(`Gärtnerin Lotti arbeitet jetzt ${txt} für das Dorf.`, true); } }))) }]; }
  /* Pipo 18.12.: «mache einen Angler, den man auch für Sterne anstellen kann» → Fischer Ruedi angelt am Bach und am See für das ganze Dorf */
  const ANGLER = { n: "Fischer Ruedi", aus: { h: "#6a6a6a", s: "#e8b890", t: "#3a6ab0", p: "#4a4a3a", hut: 3, hf: "#3a5a2a", ha: 6 }, angler: true, npc: true };
  const anglerAktiv = () => S.angler && S.angler.bis > jetzt();
  function anglerDa(){ if (!anglerAktiv() || leute.some(l => l.angler)) return; leute.push({ ...ANGLER, x: 19 * T, y: 10 * T + 8, ziel: null, warte: 500, f: 0 }); }
  function ak(){ const M = window.KlassenHofMehr;
    if (anglerAktiv()) return [{ t: "Fischer Ruedi angelt", sub: `noch ${Math.ceil((S.angler.bis - jetzt()) / 60000)} Min (angestellt von ${S.angler.von})`, nein: "", go: () => {} }];
    return [{ t: "Angler anstellen", sub: "für Sterne: Fischer Ruedi angelt für das Dorf", go: () => menu("Fischer Ruedi anstellen", `<p>Ruedi angelt am Bach und am See. Er fängt auch seltene Fische, die kommen ins Fischbuch. Die Fische kommen ins Lager des Dorfes.</p>`,
      [[5, 30, "30 Minuten"], [15, 120, "2 Stunden"], [30, 480, "8 Stunden"]].map(([st, min, txt]) => ({ t: `${txt} für ${st} ★`, sub: "aus deinen Sternen", go: async () => { if (!M || !(await M._ausgeben(st))){ hinweis("Du hast zu wenig Sterne."); return; }
        S.angler = { bis: Math.max(jetzt(), (S.angler && S.angler.bis) || 0) + min * 60000, von: S.ich }; S.rang[S.ich] = (S.rang[S.ich] || 0) + st; log(S.ich, `hat Fischer Ruedi für ${txt} angestellt`); anglerDa(); speichern(); zu(); hinweis(`Fischer Ruedi angelt jetzt ${txt} für das Dorf.`, true); } }))) }]; }
  /* Pipo 18.12.: «mache noch mehr solche Charaktere» → weitere Helfer, die man für Sterne anstellt (S.helfer {id: {bis, von}}) */
  const HELFER = {
    holz: { n: "Holzfäller Sepp", aus: { h: "#5a3a22", s: "#e8b890", t: "#c83a2a", p: "#3a3a44", hut: 2, hf: "#8a5a32", mu: 1 }, txt: "hackt im Wald Holz für das Dorf",
      tun: l => { pfadZu(l, (5 + Math.random() * 10) * T, 3.6 * T); l.arbeit = { art: "holz", profi: 1 }; } },
    stein: { n: "Steinmetz Toni", aus: { h: "#2a2a2a", s: "#d8a070", t: "#8a8a94", p: "#4a3a2a", hut: 1, hf: "#e0c040" }, txt: "klopft im Steinbruch Steine",
      tun: l => { pfadZu(l, (24.5 + Math.random() * 4) * T, 5.6 * T); l.arbeit = { art: "stein", profi: 1 }; } },
    tiere: { n: "Tierpflegerin Mia", aus: { h: "#e0b050", s: "#f4d0b0", t: "#4a9a3a", p: "#3a5a8a", zopf: 1 }, zopf: 1, txt: "füttert und streichelt die Tiere, die am traurigsten sind",
      tun: l => { const t0 = (S.tiere || []).slice().sort((a, b) => tierGlueck(a) - tierGlueck(b))[0], w = t0 && tiere.find(a => a.u === t0.u);
        if (!w || tierGlueck(t0) >= 95) return helferBummeln(l); pfadZu(l, w.x, w.y + 6); l.arbeit = { art: "tierpflege", u: t0.u, profi: 1 }; } },
    putz: { n: "Hauswart Ernst", aus: { h: "#8a8a8a", s: "#f0c098", t: "#3a5a8a", p: "#3a3a44", hut: 2, hf: "#3a5a8a" }, txt: "putzt und flickt die staubigsten Gebäude",
      tun: l => { const p = PLAETZE.filter(p => S.bau[p.id] && S.bau[p.id].fertig && hat(p.land)).sort((a, b) => glanz(S.bau[a.id]) - glanz(S.bau[b.id]))[0];
        if (!p || glanz(S.bau[p.id]) >= 98) return helferBummeln(l); pfadZu(l, (p.x + p.w / 2) * T, (p.y + p.h) * T + 6); l.arbeit = { art: "putz", p: p.id, profi: 1 }; } },
    bau: { n: "Baumeister Kurt", aus: { h: "#a85a2a", s: "#f0c098", t: "#e88a2a", p: "#3a3a44", hut: 1, hf: "#f0d040" }, txt: "hilft auf allen Baustellen mit",
      tun: l => { const offen = PLAETZE.filter(p => S.bau[p.id] && !S.bau[p.id].fertig && !vorschlagOffen(S.bau[p.id]));
        if (!offen.length) return helferBummeln(l); const p = offen[Math.floor(Math.random() * offen.length)]; pfadZu(l, (p.x + p.w / 2) * T, (p.y + p.h) * T + 6); l.arbeit = { art: "bau", p: p.id, profi: 1 }; } }
  };
  function helferBummeln(l){ const [x, y] = zufallWeg(); pfadZu(l, x, y); l.arbeit = 0; }
  const helferAktiv = id => S.helfer && S.helfer[id] && S.helfer[id].bis > jetzt();
  function helferDa(){ for (const id of Object.keys(HELFER)) if (helferAktiv(id) && !leute.some(l => l.helfer === id)) leute.push({ n: HELFER[id].n, aus: HELFER[id].aus, zopf: HELFER[id].zopf, helfer: id, npc: true, x: (12 + 2 * Object.keys(HELFER).indexOf(id)) * T, y: 12 * T + 8, ziel: null, warte: 500 + 1500 * Object.keys(HELFER).indexOf(id), f: 0 }); }
  function helferKnopf(id){ const H0 = HELFER[id], M = window.KlassenHofMehr;
    if (helferAktiv(id)) return { t: `${H0.n} arbeitet`, sub: `noch ${Math.ceil((S.helfer[id].bis - jetzt()) / 60000)} Min (angestellt von ${S.helfer[id].von})`, nein: "", go: () => {} };
    return { t: `${H0.n} anstellen`, sub: `für Sterne: ${H0.txt}`, go: () => menu(`${H0.n} anstellen`, `<p>${E(H0.n)} ${E(H0.txt)}. Alles, was dabei herauskommt, gehört dem ganzen Dorf.</p>`,
      [[5, 30, "30 Minuten"], [15, 120, "2 Stunden"], [30, 480, "8 Stunden"]].map(([st, min, txt]) => ({ t: `${txt} für ${st} ★`, sub: "aus deinen Sternen", go: async () => { if (!M || !(await M._ausgeben(st))){ hinweis("Du hast zu wenig Sterne."); return; }
        S.helfer = S.helfer || {}; S.helfer[id] = { bis: Math.max(jetzt(), (S.helfer[id] && S.helfer[id].bis) || 0) + min * 60000, von: S.ich }; S.rang[S.ich] = (S.rang[S.ich] || 0) + st;
        log(S.ich, `hat ${H0.n} für ${txt} angestellt`); helferDa(); speichern(); zu(); hinweis(`${H0.n} arbeitet jetzt ${txt} für das Dorf.`, true); } }))) }; }
  function helferMenu(){
    menu("Helfer im Dorf", `<p>Diese Leute arbeiten für das ganze Dorf, wenn jemand sie mit Sternen anstellt. Wer jemanden anstellt, bekommt die Sterne als Baupunkte.</p>`,
      [...gk(), ...ak(), ...Object.keys(HELFER).map(helferKnopf)]);
  }
  function gaertnerFeld(){
    const frei = FELDER.filter(f => lv() >= f.ab && !!hat(f.land)), k = f => f.x + "," + f.y;
    return frei.find(f => { const st = S.felder[k(f)]; return st && st.c && feldStufe(st) >= 3; }) || frei.find(f => { const st = S.felder[k(f)]; return !st || !st.c; }) || frei.find(f => { const st = S.felder[k(f)]; return st && st.c && !st.nass; });
  }
  function feldMenu(f){
    const k = f.x + "," + f.y, st = S.felder[k];
    if (lv() < f.ab){ menu("Feld", `<p>Dieses Feld wird ab <b>Level ${f.ab}</b> frei.</p>`, []); return; }
    const px = f.x * T + 8, py = f.y * T + 4;
    if (!st || !st.c){
      if (st && st.unkraut){ menu("Feld voller Unkraut", `<p>Hier wächst nur Unkraut. Jätet es, dann kann man wieder säen.</p>`, [{ t: "Jäten", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { S.felder[k] = {}; log(S.ich, "hat ein Feld gejätet"); }) }, ...gk()]); return; }
      const liste = D().PFLANZEN.map(p => { const zu = lv() < p.lv; return `<button class="kh-saat${zu ? " zu" : ""}" data-saat="${p.id}" ${zu ? `data-nein="Erst ab Level ${p.lv}"` : ""}><img src="${symbolUrl(p.id)}" alt=""><b>${E(D().SACHEN[p.id].name)}</b><small>${zu ? `ab Level ${p.lv}` : `${p.min * 3} Min, +${p.ertrag}`}</small></button>`; }).join("");
      menu("Was säen wir?", `<div class="kh-saaten">${liste}</div>`, gk());
      ov.querySelectorAll("[data-saat]").forEach(b => b.onclick = () => { const c = b.dataset.saat; zu(); hinLaufen(px, py, () => { S.felder[k] = { c, t0: jetzt() }; log(S.ich, `hat ${D().SACHEN[c].name} gesät`); speichern(); }); });
      return;
    }
    const s = feldStufe(st), p = pflanzeDef(st.c), name = D().SACHEN[st.c].name;
    if (s >= 3) menu(name + " sind reif", `<p>Ernte für das ganze Dorf: <b>+${p.ertrag} ${E(name)}</b> ins Lager.</p>`, [{ t: "Ernten", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { gib(st.c, p.ertrag); S.felder[k] = { c: st.c, t0: jetzt() }; }) }, ...gk()]);
    else { const rest = Math.max(1, Math.ceil(((3 - s) * p.min * 60000 - ((jetzt() - st.t0) % (p.min * 60000))) / 60000));
      menu(name + " wachsen", `<p>Noch etwa <b>${rest} Min</b>. Giessen lässt sie sofort ein Stück wachsen.</p><div class="kh-wachs">${[0, 1, 2, 3].map(i => `<i class="${i <= s ? "an" : ""}"></i>`).join("")}</div>`, [{ t: "Giessen", sub: "1 Aufgabe", go: () => arbeit(px, py, () => { st.giess = (st.giess || 0) + 1; st.nass = true; log(S.ich, `hat ${name} gegossen`); }) }, ...gk()]); }
  }

  function bedarfHtml(def, b){
    const need = kostenVon(def, b.stufe);
    return `<div class="kh-bedarf">${Object.entries(need).map(([k, v]) => { const h = Math.min(v, b.beitrag[k] || 0); return `<div class="kh-bz"><img src="${symbolUrl(k)}" alt=""><span>${E(D().SACHEN[k].name)}</span><span class="kh-bar"><i style="width:${Math.round(h / v * 100)}%"></i></span><b>${h}/${v}</b><small>Lager: ${S.lager[k] || 0}</small></div>`; }).join("")}</div>`;
  }
  /* Testmodus (nur in Pipos Testdatei, window.KH_TEST): sofort bauen, kein Bauland freimachen, keine Abstimmung */
  const TEST = () => !!window.KH_TEST;
  const sofort = (pid, id, stufe, aus) => { S.bau[pid] = { id, stufe, fertig: true, glanz: 100, t: jetzt(), aus: aus || [] }; log(S.ich, `hat ${gebDef(id).name} gebaut (Test)`); speichern(); setTimeout(tiereNeu, 30); zu(); oben(); };
  /* Pipo 23.12. «Herr Wetter kann direkt bauen ohne Aufgaben»: kein Abstimmen, keine Aufgaben, kein Material; Level und Platzgrösse gelten weiter.
     Gilt für Pipos Konto oder für den Namen Herr Wetter nach dem Passwort (einmal pro Gerät), denn den Namen «HerrWetter» könnte auch ein Kind wählen. */
  const CHEF_KEY = KEY + ".chef";
  const chef = () => { try { return pipoKonto() || (pipoName(S.ich) && localStorage.getItem(CHEF_KEY) === LEHRER_HASH); } catch (e){ return false; } };
  const chefKnopf = p => chef() || !pipoName(S.ich) ? [] : [{ t: "Direkt bauen", sub: "Einmal das Passwort von Herrn Wetter eingeben", go: () => chefMenu(p) }];
  function chefMenu(p){
    menu("Direkt bauen", `<p>Danach baust du auf diesem Gerät ohne Aufgaben.</p><div class="kh-nein"><input type="password" placeholder="Passwort von Herrn Wetter" aria-label="Passwort von Herrn Wetter"><button class="kh-knopf klein" data-act="chef"><b>Weiter</b></button></div><p class="kh-warn" hidden></p>`, []);
    const m = ov.querySelector(".kh-menu"), ein = m.querySelector("input"), w = m.querySelector(".kh-warn");
    const los = async () => { if ((await sha(ein.value.trim())) !== LEHRER_HASH){ w.hidden = false; w.textContent = "Falsches Passwort."; return; } try { localStorage.setItem(CHEF_KEY, LEHRER_HASH); } catch (e){} platzMenu(p); };
    m.querySelector("[data-act=chef]").onclick = los; ein.onkeydown = e => { if (e.key === "Enter") los(); }; ein.focus();
  }
  function direktBauen(p, id, stufe){
    const { beitrag, vorschlag, ...alt } = S.bau[p.id] || {}, def = gebDef(id); if (vorschlag) alt.von = vorschlag.von;
    S.bau[p.id] = { ...alt, id, stufe, fertig: true, glanz: 100, t: jetzt() }; S.hind = S.hind || {}; S.hind[p.id] = 0; S.xp += 40 * stufe;
    levelPruefen(); speichern(); setTimeout(tiereNeu, 50); zu(); oben(); hinweis(stufe > 1 ? `${def.name} ist jetzt auf Stufe ${stufe}.` : `${def.name} steht!`, true);
    for (let i = 0; i < 6; i++) funken((p.x + Math.random() * p.w) * T, (p.y + Math.random() * p.h) * T, "#f0c040");
  }
  const hindernis = p => { if (TEST()) return 0; S.hind = S.hind || {}; if (S.hind[p.id] == null) S.hind[p.id] = p.strand || p.frei || p.id === "rat" || ["p0", "w1", "p1", "p2", "p3", "p4", "p6", "n13_mitte"].includes(p.id) ? 0 : Math.max(2, Math.round(p.w * p.h / 2.5)); return S.hind[p.id]; };
  const hindArt = (p, k) => { let h = 0; for (const c of p.id) h = h * 31 + c.charCodeAt(0); return (h + k * 7) % 3; };   /* 0 Baum, 1 Stein, 2 Busch */
  function hindernisMenu(p){
    const n = hindernis(p), art = hindArt(p, n - 1), was = ["einen Baum fällen", "einen Felsen wegräumen", "einen Busch ausgraben"][art], ware = art === 1 ? "stein" : "holz";
    menu("Bauland freimachen", `<p>Noch <b>${n}</b> ${n === 1 ? "Hindernis" : "Hindernisse"}. Räumt sie weg, dann könnt ihr bauen.</p>`,
      [{ t: was[0].toUpperCase() + was.slice(1), sub: `1 Aufgabe = +${art === 2 ? 1 : 2} ${art === 1 ? "Stein" : "Holz"}`, go: () => arbeit((p.x + p.w / 2) * T, (p.y + p.h) * T + 4, () => { S.hind[p.id] = Math.max(0, hindernis(p) - 1); gib(ware, art === 2 ? 1 : 2); S.rang[S.ich] = (S.rang[S.ich] || 0) + 1; if (!S.hind[p.id]){ log(S.ich, "hat einen Bauplatz freigemacht"); hinweis("Der Bauplatz ist frei! Jetzt kann die Klasse hier etwas bauen.", true); } }, 4, () => S.hind[p.id] ? hindernisMenu(p) : bauKatalog(p)) },
       { t: "Mit Sternen freimachen", sub: "5 ★: Der Bautrupp räumt alles weg", go: async () => { const M = window.KlassenHofMehr; if (!M || !(await M._ausgeben(5))){ hinweis("Zu wenig Sterne."); return; } const k = hindernis(p); S.hind[p.id] = 0; S.lager.holz = (S.lager.holz || 0) + k; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; log(S.ich, "hat mit Sternen einen Bauplatz freigemacht"); for (let i = 0; i < 4; i++) funken((p.x + Math.random() * p.w) * T, (p.y + Math.random() * p.h) * T, "#c8955a"); speichern(); oben(); bauKatalog(p); } }, ...chefKnopf(p)]);
  }
  function versetzen(p){
    const b = S.bau[p.id], def = gebDef(b.id);
    const ziele = PLAETZE.filter(q => q.id !== p.id && !!hat(q.land) && !S.bau[q.id] && !hindernis(q) && q.w >= def.w && q.h >= def.h && !q.strand === !def.strand);
    if (!ziele.length){ menu(`${def.name} versetzen`, `<p>Es gibt keinen freien Bauplatz, der gross genug ist (${def.w} × ${def.h}). Macht zuerst Bauland frei oder kauft neues Land.</p>`, []); return; }
    /* Pipo 17.12.: «beim Versetzen ist nicht klar, wohin es kommt» → direkt auf der Karte wählen, freie Plätze leuchten */
    zu(); umzug = { p, b, def, ziele };
    const bx = document.createElement("div"); bx.className = "kh-umzug";
    bx.innerHTML = `<span>Wohin soll <b>${E(def.name)}</b>? Tippe auf einen <b>grün leuchtenden</b> Platz (${ziele.length} frei). Die Karte kannst du verschieben.</span><button class="kh-knopf klein" data-umzug="nein"><b>Abbrechen</b></button>`;
    bx.querySelector("button").onclick = umzugEnde; ov.appendChild(bx);
  }
  let umzug = null;
  function umzugEnde(){ umzug = null; const x = ov && ov.querySelector(".kh-umzug"); if (x) x.remove(); }
  function umzugKlick(x, y){
    const q = umzug.ziele.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (!q){ hinweis("Dort geht es nicht. Wähle einen grün leuchtenden Platz."); return; }
    const { p, b, def } = umzug; S.bau[q.id] = b; delete S.bau[p.id]; for (const t of S.tiere || []) if (t.geh === p.id) t.geh = q.id;
    log(S.ich, `hat ${def.name} versetzt`); speichern(); setTimeout(tiereNeu, 30); umzugEnde(); hinweis(`${def.name} steht jetzt am neuen Ort.`);
    for (let i = 0; i < 6; i++) funken((q.x + Math.random() * q.w) * T, (q.y + Math.random() * q.h) * T, "#f0c040"); }
  /* Pipo 18.12.: «nicht nur ich, auch die Kinder sollen abreissen können, aber kein Griefing» → jedes Kind nur sein eigenes Gebäude (b.von = wer es vorgeschlagen hat),
     die Hälfte der Sachen kommt zurück. Fremde Gebäude nur Herr Wetter mit Passwort. */
  function abreissen(p){
    const b = S.bau[p.id], def = gebDef(b.id), tiereDa = (S.tiere || []).filter(t => t.geh === p.id).length, mein = b.von === S.ich && b.fertig;
    const zurueck = {}; for (let st = 1; st <= (b.stufe || 1); st++) for (const [k, v] of Object.entries(kostenVon(def, st))) zurueck[k] = (zurueck[k] || 0) + v;
    for (const k of Object.keys(zurueck)) zurueck[k] = Math.floor(zurueck[k] / 2);
    const warnTier = tiereDa ? `<p class="kh-warn">${tiereDa} Tiere wohnen hier. Zuerst versetzen.</p>` : "";
    if (mein){
      menu(`${def.name} abreissen`, `<p>Du hast es vorgeschlagen. Die Hälfte kommt ins Lager zurück:</p><div class="kh-kost gross">${Object.entries(zurueck).filter(([, v]) => v).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</div>${warnTier}`,
        [{ t: "Ja, abreissen", sub: "Das geht nicht rückgängig", nein: tiereDa ? "Hier wohnen noch Tiere. Zuerst versetzen." : "", go: () => {
          if (S.bau[p.id] !== b) { zu(); return; }
          for (const [k, v] of Object.entries(zurueck)) S.lager[k] = (S.lager[k] || 0) + v;
          delete S.bau[p.id]; log(S.ich, `hat ${def.name} abgerissen`); speichern(); oben(); zu();
          for (let i = 0; i < 6; i++) funken((p.x + Math.random() * p.w) * T, (p.y + Math.random() * p.h) * T, "#c8955a"); } }]);
      return; }
    menu(`${def.name} abreissen`, `<p>${b.von ? `Nur ${E(nameZeig(b.von))} (hat es vorgeschlagen) oder Herr Wetter.` : "Nur Herr Wetter."} Die Sachen kommen nicht zurück.</p>${warnTier}<div class="kh-nein"><input type="password" placeholder="Passwort von Herrn Wetter" aria-label="Passwort"><button class="kh-knopf klein" data-act="abriss"><b>Abreissen</b></button></div><p class="kh-warn" hidden></p>`, []);
    const m = ov.querySelector(".kh-menu");
    m.querySelector("[data-act=abriss]").onclick = async () => { const w = m.querySelector(".kh-warn[hidden]") || m.querySelector(".kh-warn");
      if (tiereDa){ w.hidden = false; w.textContent = "Hier wohnen noch Tiere. Zuerst versetzen."; return; }
      if ((await sha(m.querySelector("input").value)) !== LEHRER_HASH){ w.hidden = false; w.textContent = "Falsches Passwort."; return; }
      delete S.bau[p.id]; log("Herr Wetter", `hat ${def.name} abgerissen`); speichern(); zu(); };
  }
  /* Pipo 18.12.: «ein Kind will 4 Hühnerställe bauen, dann ist der Bauplatz weg» → die Klasse stimmt ab: 1 Ja von einem anderen Kind = bauen (Pipo 20.12., vorher 2),
     2 Nein = Platz wieder frei; nach 24 Std. entscheidet die Mehrheit (ohne Ja wird nicht gebaut). Jedes Kind hat höchstens 1 offenen Vorschlag. */
  const JA_NOETIG = 1, NEIN_NOETIG = 2;   /* Pipo 20.12.: «nur 1 Kind muss zum Bau Ja sagen» */
  const zahl0 = o => Object.keys(o || {}).length;
  function vorschlagOffen(b){
    if (!b || !b.vorschlag) return false;
    if (zahl0(b.vorschlag.ja) >= JA_NOETIG){ b.von = b.vorschlag.von; const n = gebDef(b.id).name; delete b.vorschlag; log("Die Klasse", `hat Ja gesagt: ${n} wird gebaut`); return false; }   /* alte Vorschläge, die schon genug Ja haben */
    if (jetzt() - b.vorschlag.t >= 864e5){ const v = b.vorschlag, ja = zahl0(v.ja), nein = zahl0(v.nein), p = PLAETZE.find(q => S.bau[q.id] === b);
      if (ja > 0 && ja > nein){ b.von = v.von; delete b.vorschlag; log("Die Klasse", `hat entschieden: ${gebDef(b.id).name} wird gebaut`); }
      else if (p){ delete S.bau[p.id]; log("Die Klasse", `hat entschieden: ${gebDef(b.id).name} wird nicht gebaut`); }
      return false; }
    return true;
  }
  const meinVorschlag = () => PLAETZE.find(q => vorschlagOffen(S.bau[q.id]) && S.bau[q.id].vorschlag.von === S.ich);
  function stimmen(p, wer, ja){
    const b = S.bau[p.id]; if (!vorschlagOffen(b)) return; const v = b.vorschlag, def = gebDef(b.id);
    v.ja ||= {}; v.nein ||= {}; delete v.ja[wer]; delete v.nein[wer]; (ja ? v.ja : v.nein)[wer] = 1;
    log(wer, ja ? `stimmt für: ${def.name}` : `stimmt gegen: ${def.name}`);
    if (zahl0(v.ja) >= JA_NOETIG){ b.von = v.von; delete b.vorschlag; log("Die Klasse", `hat Ja gesagt: ${def.name} wird gebaut`); }
    else if (zahl0(v.nein) >= NEIN_NOETIG){ delete S.bau[p.id]; log("Die Klasse", `hat Nein gesagt: ${def.name} wird nicht gebaut, der Platz ist wieder frei`); }
    speichern();
  }
  function platzMenu(p, opt){
    const b = S.bau[p.id], cx = (p.x + p.w / 2) * T, cy = (p.y + p.h) * T + 6;
    if (!b && hindernis(p) > 0 && !chef()){ hindernisMenu(p); return; }
    if (!b){ bauKatalog(p); return; }
    const def = gebDef(b.id), direkt = chef() ? [{ t: "Direkt fertig bauen", sub: "Ohne Aufgaben und ohne Material", go: () => direktBauen(p, b.id, b.stufe) }] : chefKnopf(p);
    /* Pipo 17.12.: «um etwas Neues zu bauen, muss ein anderes Kind Ja sagen, oder wenn niemand 24 h Ja sagt, wird es auch gebaut» */
    if (vorschlagOffen(b)){
      const v = b.vorschlag, rest = Math.max(1, Math.ceil((v.t + 864e5 - jetzt()) / 36e5)), mein = v.von === S.ich;
      const ja = zahl0(v.ja), nein = zahl0(v.nein), gleich = Object.values(S.bau).filter(x => x.id === b.id && x !== b).length, ichJa = !!(v.ja || {})[S.ich], ichNein = !!(v.nein || {})[S.ich];
      menu(`Abstimmung: ${def.name}`, `<div class="kh-tkopf"><img src="${gebUrl(def)}" alt=""><div><p>Vorschlag von <b>${E(v.von === S.ich ? "dir" : nameZeig(v.von))}</b>.${gleich ? ` Schon ${gleich} im Dorf.` : ""}</p><p><b>${ja} Ja</b> · <b>${nein} Nein</b> · noch ${rest} Std.</p><p class="kh-klein">${JA_NOETIG} Ja = bauen, ${NEIN_NOETIG} Nein = Platz frei.</p></div></div>`,
        mein ? [...direkt, { t: "Vorschlag zurückziehen", sub: "Der Bauplatz wird wieder frei", go: () => { delete S.bau[p.id]; log(S.ich, `hat den Vorschlag ${def.name} zurückgezogen`); speichern(); zu(); } }]
          : [...direkt, { t: ichJa ? "Du hast Ja gesagt" : "Ja, bauen wir!", sub: `${ja} von ${JA_NOETIG} Ja`, nein: ichJa ? "Du hast schon Ja gesagt" : "", go: () => { stimmen(p, S.ich, true); S.rang[S.ich] = (S.rang[S.ich] || 0) + 1; speichern(); platzMenu(p); } },
             { t: ichNein ? "Du hast Nein gesagt" : "Nein, lieber nicht", sub: `${nein} von ${NEIN_NOETIG} Nein`, nein: ichNein ? "Du hast schon Nein gesagt" : "", go: () => { stimmen(p, S.ich, false); if (S.bau[p.id]) platzMenu(p); else zu(); } }]);
      return;
    }
    if (b.fertig && def.geh && !opt){ gehegeMenu(p.id); return; }
    if (!b.fertig){
      const need = kostenVon(def, b.stufe), fehlt = Object.keys(need).filter(k => (b.beitrag[k] || 0) < need[k] && (S.lager[k] || 0) > 0);
      menu(`${def.name}${b.stufe > 1 ? ` · Stufe ${b.stufe}` : ""} wird gebaut`, `<p>Bring Sachen, dafür gibt es Baupunkte.</p>${bedarfHtml(def, b)}`,
        [...direkt, { t: "Sachen bringen", sub: "1 Aufgabe = bis zu 5 Stück", nein: !fehlt.length && "Im Lager fehlt, was noch gebraucht wird", go: () => arbeit(cx, cy, () => {
          let n = 5; for (const k of Object.keys(need)){ const m = Math.min(n, need[k] - (b.beitrag[k] || 0), S.lager[k] || 0); if (m > 0){ b.beitrag[k] = (b.beitrag[k] || 0) + m; S.lager[k] -= m; n -= m; S.rang[S.ich] = (S.rang[S.ich] || 0) + m; } if (!n) break; }
          /* Pipo 19.12. «wie kann man 0 Sachen bringen»: während der Aufgabe hat jemand anders schon alles gebracht oder das Lager geleert → keine 0-Meldung */
          if (n === 5){ hinweis(b.fertig || Object.keys(need).every(k => (b.beitrag[k] || 0) >= need[k]) ? "Schon alles da: jemand war schneller." : "Im Lager fehlt jetzt, was noch gebraucht wird."); return; }
          log(S.ich, `hat ${5 - n} ${5 - n === 1 ? "Sache" : "Sachen"} zur Baustelle ${def.name} gebracht`);
          if (Object.keys(need).every(k => (b.beitrag[k] || 0) >= need[k])){ b.fertig = true; b.glanz = 100; b.t = jetzt(); setTimeout(tiereNeu, 50); S.xp += 40 * b.stufe; S.rang[S.ich] += 10; log("Das Dorf", `hat ${def.name} fertig gebaut`); hinweis(`${def.name} ist fertig! Alle, die geholfen haben, bekommen 3 Sterne.`, true); for (let i = 0; i < 4; i++) funken(cx + (Math.random() - .5) * 30, cy - 20, "#f0c040"); }
        }, 6, () => platzMenu(p)) }]);
      return;
    }
    const gl = glanz(b), naechst = b.stufe < MAXSTUFE ? kostenVon(def, b.stufe + 1) : null;
    const knopf = [];
    /* Pipo 18.12.: «ich will in die Häuser reingehen können» (hof-innen.js) */
    const ZW = window.KlassenHofInnen && KlassenHofInnen.zweck(def);
    /* Pipo 18.12.: «Hineingehen soll immer zuoberst stehen und in einer anderen Farbe sein» → wird unten als erster Knopf eingesetzt */
    const REIN = ZW && ZW.raum ? { t: "Hineingehen", sub: KlassenHofInnen.kurz(def.id), cls: "kh-rein", go: () => KlassenHofInnen.rein(p) } : null;
    const AB = window.KlassenHofInnen && KlassenHofInnen.abholKnopf(p, () => platzMenu(p, 1)); if (AB) knopf.unshift(AB);
    const ZK = window.KlassenHofInnen && KlassenHofInnen.zaunKnopf(p, b, def, cx, cy, () => platzMenu(p, 1)); if (ZK) knopf.unshift(ZK); const KK = window.KlassenHofInnen && KlassenHofInnen.kaufKnopf && KlassenHofInnen.kaufKnopf(p, b, def, cx, cy, () => platzMenu(p, 1)); if (KK) knopf.unshift(KK);
    if (gl < 100) knopf.push({ t: "Putzen und flicken", sub: "1 Aufgabe = +35 Glanz", go: () => arbeit(cx, cy, () => { b.glanz = Math.min(100, gl + 35); b.t = jetzt(); S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; log(S.ich, `hat ${def.name} geputzt`); }, 5, () => platzMenu(p, 1)) });
    const rez = { muehle: ["weizen", 3, "mehl", 1], baeckerei: ["mehl", 2, "brot", 1], kaeserei: ["milch", 3, "kaese", 1], schreinerei: ["holz", 3, "bretter", 2], bienenhaus: ["sonnenblume", 1, "honig", 2] }[def.id];
    if (rez) knopf.push({ t: `${D().SACHEN[rez[2]].name} machen`, sub: `${rez[1]} ${D().SACHEN[rez[0]].name} → ${rez[3]} ${D().SACHEN[rez[2]].name}`, nein: gl < 30 ? "Zu staubig: zuerst putzen" : (S.lager[rez[0]] || 0) < rez[1] && `Zu wenig ${D().SACHEN[rez[0]].name}`, go: () => arbeit(cx, cy, () => { S.lager[rez[0]] -= rez[1]; gib(rez[2], rez[3]); }, 5, () => platzMenu(p, 1)) });
    if (def.id === "rathaus") knopf.unshift(...rathausKnoepfe());
    /* Pipo 19.12. «der Hund soll auch etwas machen»: Dorfhund Bello (hof-hund.js) */
    if (def.id === "hundehuette" && window.KlassenHofHund) knopf.unshift(...KlassenHofHund.knoepfe());
    if (REIN) knopf.unshift(REIN);
    /* Pipo 17.12.: Versetzen dürfen alle, Abreissen nur Herr Wetter (Passwort) */
    if (!def.fest){ knopf.push({ t: "Versetzen", sub: "Auf einen anderen freien Bauplatz", go: () => versetzen(p) }); knopf.push({ t: "Abreissen", sub: b.von === S.ich ? "Dein Vorschlag: die Hälfte kommt zurück" : "Nur wer es vorgeschlagen hat", go: () => abreissen(p) }); }
    if (naechst) knopf.push({ t: `Ausbauen auf Stufe ${b.stufe + 1}`, sub: chef() ? "Ohne Aufgaben und ohne Material" : Object.entries(naechst).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", "), nein: lv() < def.lv + b.stufe * 2 && `Erst ab Level ${def.lv + b.stufe * 2}`, go: () => { if (TEST()) return sofort(p.id, def.id, b.stufe + 1, b.aus); if (chef()) return direktBauen(p, def.id, b.stufe + 1); S.bau[p.id] = { id: def.id, stufe: b.stufe + 1, fertig: false, beitrag: {}, aus: b.aus, ...(b.zaun ? { zaun: true } : {}), ...(b.von ? { von: b.von } : {}) }; log(S.ich, `hat den Ausbau von ${def.name} begonnen`); speichern(); zu(); } });
    if (def.id === "rathaus"){
      const GR = [["Aufgaben", /Bestelltafel|Wochenziel|Dorfmarkt|Sternenladen|Helfer|Bestellung/], ["Dorfleben", /Dorffest|Bote|Tierpark|Museum|Fischbuch|Fest/i], ["Erfolge", /Abzeichen|Pokal|Rangliste/], ["Gebäude", /Ausbauen|Putzen|Versetzen|Abreissen|Herrn Wetter/]];
      for (const k of knopf) if (k !== REIN){ const g = GR.find(([, re]) => re.test(k.t)); k.gruppe = g ? g[0] : "Weiteres"; }
      const ord = g => { const n = GR.findIndex(x => x[0] === g); return n < 0 ? 9 : n; }; knopf.sort((a, b) => (a.gruppe ? ord(a.gruppe) : -1) - (b.gruppe ? ord(b.gruppe) : -1));
    }
    menu(`${def.name} · Stufe ${b.stufe} von ${MAXSTUFE}`, `<p>${E(def.macht)}.${b.stufe > 1 ? ` Stufe ${b.stufe}: ${b.stufe}× so stark.` : ""}</p><div class="kh-wachs">${Array.from({ length: MAXSTUFE }, (_, i) => `<i class="${i < b.stufe ? "an" : ""}"></i>`).join("")}</div><div class="kh-glanz"><span>Glanz</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b></div>${gl < 60 ? `<p class="kh-warn">${gl < 30 ? "Ganz verstaubt! Es macht nichts mehr, bis jemand putzt." : "Es wird staubig. Wenn niemand hilft, verwahrlost es."}</p>` : ""}`, knopf);
  }
  /* Rathaus: hier hängt alles, was die ganze Klasse betrifft (weitere Knöpfe kommen aus hof-mehr) */
  function rathausKnoepfe(){
    const k = [{ t: "Helfer im Dorf", sub: "Leute für Sterne anstellen", go: helferMenu }, { t: "Fischbuch", sub: `${Object.keys(S.fischbuch || {}).length} von ${D().FISCHE.filter(f => f.form !== "stiefel").length} Fischen gefangen`, go: fischbuch }];
    const alle = (window.KlassenHofMehr && window.KlassenHofMehr.rathaus) ? window.KlassenHofMehr.rathaus(k) : k;
    const mit = window.KlassenHofFeste ? [...KlassenHofFeste.knoepfe(), ...alle] : alle;
    return window.KlassenHofLehrer ? [...mit, KlassenHofLehrer.knopf()] : mit;
  }

  /* ---------- Land kaufen (der Reihe nach) ---------- */
  function landMenu(n){
    const e = D().ERWEITERUNG[n - 1], plaetze = PLAETZE.filter(p => p.land === n).length, vorher = n > 1 ? D().ERWEITERUNG[n - 2] : null;
    const ok = Object.entries(e.kosten).every(([k, v]) => (S.lager[k] || 0) >= v), kost = Object.entries(e.kosten).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", ");
    menu(e.name, `<p>Dieses Land kann das Dorf kaufen: ab <b>Level ${e.lv}</b>. Dort gibt es <b>${plaetze ? plaetze + " neue Bauplätze" : FELDER.filter(f => f.land === n).length + " neue Felder"}</b>${n === 4 ? " und einen See zum Angeln" : ""}.</p><div class="kh-kost gross">${Object.entries(e.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</div>`,
      [{ t: "Land kaufen", sub: kost, nein: hat(n) ? "Gehört schon dem Dorf" : n <= LAND_REIHE && S.land < n - 1 ? `Zuerst «${vorher.name}» kaufen` : lv() < e.lv ? `Erst ab Level ${e.lv}` : !ok && fehltText(e.kosten),
        go: () => { for (const [k, v] of Object.entries(e.kosten)) S.lager[k] -= v; if (n <= LAND_REIHE) S.land = n; else { S.landX = S.landX || {}; S.landX[n] = true; } boden = bodenEbene(S.land); rand = null; S.xp += 30; log(S.ich, `hat ${e.name} für das Dorf gekauft`); hinweis(`${e.name} gehört jetzt dem Dorf! ${plaetze ? plaetze + " neue Bauplätze" : FELDER.filter(f => f.land === n).length + " neue Felder"}.`, true); speichern(); zu(); oben(); } }]);
  }

  /* ---------- Angeln (Pipo 17.12.: «ich will auch angeln können») ---------- */
  const fischDef = id => D().FISCHE.find(f => f.id === id);
  const GEWICHT = [0, 50, 26, 12, 4];
  function fischWuerfeln(ort, maxSelten = 4){
    const l = lv(), pool = D().FISCHE.filter(f => (f.ort === ort || f.ort === "beide") && f.lv <= l && f.selten <= maxSelten);
    let sum = pool.reduce((a, f) => a + (f.form === "stiefel" ? 6 : GEWICHT[f.selten]), 0), r = Math.random() * sum;
    for (const f of pool){ r -= f.form === "stiefel" ? 6 : GEWICHT[f.selten]; if (r <= 0) return f; } return pool[0];
  }
  const fischCm = f => Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * Math.pow(Math.random(), 1.6));
  function fangBuchen(f, cm, wer){
    S.fischbuch = S.fischbuch || {}; const e = S.fischbuch[f.id] || { n: 0, cm: 0, wer: "" }, neu = !e.n, rekord = cm > e.cm;
    e.n++; if (rekord){ e.cm = cm; e.wer = wer; } S.fischbuch[f.id] = e;
    const menge = 1 + (cm > (f.cm[0] + f.cm[1]) / 2 ? 1 : 0) + (f.selten >= 3 ? 1 : 0);
    S.lager.fisch = (S.lager.fisch || 0) + menge; S.xp += [0, 3, 5, 9, 20][f.selten];
    log(wer, `hat gefangen: ${f.name} (${cm} cm)`);
    return { neu, rekord: rekord && !neu, menge };
  }
  function fischBild(id){
    return einmal("fi" + id, () => {
      const d = fischDef(id);
      if (d.form === "stiefel"){ const [c, gg] = leinwand(14, 14); R(gg, 3, 1, 6, 9, "#6a4a2a"); R(gg, 3, 8, 10, 4, "#6a4a2a"); R(gg, 3, 11, 10, 1, "#3a2a1a"); R(gg, 4, 2, 1, 6, "#8a6a3a"); R(gg, 3, 1, 6, 1, "#4a3220"); R(gg, 10, 9, 2, 1, "#8a6a3a"); R(gg, 12, 6, 1, 1, "#3f8fd0"); return umriss(c); }
      const [L, H] = { klein: [9, 4], dick: [11, 6], lang: [17, 5], hoch: [12, 8], aal: [21, 3], wels: [20, 6], segel: [13, 5] }[d.form] || [13, 5];
      const aal = d.form === "aal", W = L + (aal ? 3 : 6), Hc = H + 6, cy = Math.floor(Hc / 2), f = d.f;
      const [c, gg] = leinwand(W, Hc);
      for (let x = 0; x < L; x++){
        const sn = Math.sin(Math.PI * (x + .5) / L), hh = Math.max(1, Math.round(H / 2 * (aal ? 1 : Math.pow(sn, .55))));
        for (let y = cy - hh; y < cy + hh; y++){
          let col = y >= cy + hh * .3 ? f.L : y < cy - hh * .45 ? f.D : f.B;
          if (f.P && d.muster === "streifen" && x % 3 === 1 && x > L * .25 && x < L * .85 && y < cy + 1) col = f.P;
          if (f.P && d.muster === "punkte" && (x * 5 + y * 3) % 7 === 0 && y < cy + 1 && x > 1) col = f.P;
          if (f.P && d.muster === "flecken" && ((x >> 1) * 3 + (y >> 1) * 5) % 4 === 0 && x > 1 && y < cy + hh * .3) col = f.P;
          if (f.P && d.muster === "band" && y === cy) col = f.P;
          if (f.P && d.muster === "schuppen" && (x + y) % 3 === 0 && y < cy + hh * .3) col = f.P;
          R(gg, 1 + x, y, 1, 1, col);
        }
      }
      if (!aal) for (let k = 0; k < 4; k++) R(gg, L + k, cy - 1 - k, 1, 2 + k * 2, f.D); else R(gg, L, cy - 1, 2, 2, f.D);
      const fl = d.form === "segel" ? 3 : 1; for (let k = 0; k < fl; k++) R(gg, 1 + Math.floor(L * .35) - k, cy - Math.round(H / 2) - 1 - k, Math.floor(L * .3) + k * 2, 1, f.D);
      R(gg, 1 + Math.floor(L * .45), cy + Math.round(H / 2), 2, 1, f.D);
      R(gg, 3, cy - 1, 1, 1, K); R(gg, 2, cy - 1, 1, 1, "#f8f8f8");
      if (d.form === "wels"){ R(gg, 0, cy, 1, 3, f.D); R(gg, 1, cy + 1, 1, 3, f.D); }
      return umriss(c);
    });
  }
  const fischUrl = id => urlCache["fi" + id] ||= fischBild(id).toDataURL();
  const fischImg = (id, gross) => { const b = fischBild(id); return `<img class="kh-fischbild" src="${fischUrl(id)}" alt="" style="width:${b.width * (gross ? 6 : 3)}px">`; };

  function stegMenu(w){
    const lang = w.x >= 0, hafen = Object.values(S.bau).some(b => b.id === "hafen" && b.fertig), def = gebDef("hafen") || { lv: 12, name: "Hafen" };
    menu(lang ? "Schiffssteg" : "Fischersteg", lang ? `<p>Am langen Steg legt das Segelschiff «Möwe» an. ${hafen ? "Der Hafen ist gebaut: von hier segelt ihr zu fernen Inseln." : "Noch liegt hier nur ein kleines Ruderboot. Wenn ihr den Hafen baut, kommt das grosse Segelschiff."}</p>` : `<p>Am kleinen Fischersteg sitzen die Fischer gern. Im Meer schwimmen die grossen Fische.</p>`,
      [lang && { t: "Mit dem Segelschiff losfahren", sub: "Zu fernen Inseln", nein: hafen ? "" : `Zuerst den ${def.name} bauen (ab Level ${def.lv})`, go: () => { zu(); window.KlassenHofReise && KlassenHofReise.menu("hafen"); } },
       { t: "Vom Steg aus angeln", sub: "1 Aufgabe = 1 Wurf", go: () => angelnStart(true, { ...w, see: true, meer: true }) }, { t: "Fischbuch", go: fischbuch }, ...ak()].filter(Boolean));
  }
  function wasserMenu(w){
    const see = w.see, wo = see ? "See" : "Bach", n = Object.keys(S.fischbuch || {}).length, alle = D().FISCHE.filter(f => f.form !== "stiefel").length;
    menu(w.meer ? "Am Meer" : see ? "Am See" : "Am Bach", `<p>${w.meer ? "Im Meer vor dem Strand schwimmen grosse Fische." : see ? "Im See schwimmen grosse Fische: Egli, Felchen, Hecht und sogar der Wels." : "Im Bach gibt es Forellen, Äschen und Elritzen."} Löse eine Aufgabe, dann wirfst du die Angel aus. Wenn der Zapfen untertaucht: schnell <b>Ziehen</b>!</p><p class="kh-klein">Fischbuch der Klasse: <b>${n} von ${alle}</b> Fischen gefangen. Fische fressen Eisbär, Pinguin, Robbe und Otter am liebsten.</p>`,
      [{ t: "Angeln", sub: "1 Aufgabe = 1 Wurf", go: () => angelnStart(see, w) }, { t: "Fischbuch", sub: `${n} von ${alle}`, go: fischbuch }, ...ak()]);
  }
  let angelSpiel = null;
  function angelnStart(see, w){
    zu();
    aufgabe(ok => {
      if (!ok) return;
      const steh = see ? [27.6 * T, 28 * T + 4] : [20 * T + 10, (w.y === 12 || w.y === 22 || w.y === 32 ? w.y + 1 : w.y) * T + 12];
      const boje = see ? [27.6 * T, 30 * T + 6] : [21.7 * T, steh[1] - 3];
      hinLaufen(steh[0], steh[1], () => {
        const ich = leute.find(l => l.ich); ich.sp = false;
        angelSpiel = { see, phase: "warten", biss: jetzt() + 1600 + Math.random() * 3200, chance: 2, fisch: fischWuerfeln(see ? "see" : "bach") };
        ich.angel = { bx: boje[0], by: boje[1], phase: "warten" };
        const a = ov.querySelector(".kh-angeln"); a.hidden = false;
        a.innerHTML = `<span class="kh-at">Warte, bis der Zapfen untertaucht …</span><button class="kh-ziehen" data-act="ziehen">Ziehen!</button><button class="kh-link" data-act="aufhoeren">Aufhören</button>`;
      });
    });
  }
  function angelText(t, biss){ const a = ov.querySelector(".kh-angeln"); a.querySelector(".kh-at").textContent = t; a.classList.toggle("biss", !!biss); }
  function angelEnde(){ const ich = leute.find(l => l.ich); if (ich) ich.angel = null; angelSpiel = null; const a = ov && ov.querySelector(".kh-angeln"); if (a){ a.hidden = true; a.classList.remove("biss"); } }
  function angelTakt(){
    const A = angelSpiel, ich = leute.find(l => l.ich), now = jetzt(); if (!ich || !ich.angel) return;
    if (A.phase === "warten" && now >= A.biss){ A.phase = "biss"; A.bis = now + [0, 1500, 1250, 1000, 820][A.fisch.selten]; ich.angel.phase = "biss"; angelText("Jetzt! Zieh!", true); }
    else if (A.phase === "biss" && now > A.bis){
      A.chance--; ich.angel.phase = "warten";
      if (A.chance > 0){ A.phase = "warten"; A.biss = now + 1800 + Math.random() * 2600; angelText("Entwischt! Er beisst gleich nochmals …"); }
      else { angelEnde(); hinweis("Der Fisch ist weg. Versuch es nochmals!"); }
    }
  }
  function ziehen(){
    const A = angelSpiel; if (!A) return;
    if (A.phase === "warten"){ A.biss = jetzt() + 1500 + Math.random() * 2000; angelText("Zu früh! Der Fisch ist erschrocken. Warte …"); return; }
    const f = A.fisch, ich = leute.find(l => l.ich), see = A.see; angelEnde();
    if (f.form === "stiefel"){ log(S.ich, "hat einen alten Stiefel aus dem Wasser gezogen"); S.xp += 1; speichern(); oben();
      menu("Oh nein!", `<div class="kh-fang">${fischImg(f.id, true)}<b>Ein alter Stiefel!</b><p>Wenigstens ist das Wasser jetzt sauberer.</p></div>`, [{ t: "Nochmals angeln", sub: "1 Aufgabe", go: () => angelnStart(see, { y: Math.floor((ich.y - 12) / T), see }) }]); return; }
    const cm = fischCm(f), r = fangBuchen(f, cm, S.ich); funken(ich.angel ? ich.angel.bx : ich.x + 12, ich.y - 6, "#a8dcf8"); zahl(ich.x, ich.y - 18, "+" + r.menge, "#6a9ac0");
    levelPruefen(); speichern(); oben();
    const sel = ["", "häufig", "nicht so häufig", "selten", "ganz selten"][f.selten];
    menu("Gefangen!", `<div class="kh-fang">${fischImg(f.id, true)}<b>${E(f.name)}</b><span>${cm} cm · ${sel}</span>${r.neu ? `<p class="kh-neu">Neu im Fischbuch der Klasse!</p>` : r.rekord ? `<p class="kh-neu">Neuer Rekord!</p>` : ""}<p>+${r.menge} Fisch${r.menge > 1 ? "e" : ""} ins Lager.</p></div>`,
      [{ t: "Nochmals angeln", sub: "1 Aufgabe", go: () => angelnStart(see, { y: Math.floor((ich.y - 12) / T), see }) }, { t: "Fischbuch", sub: "", go: fischbuch }]);
  }
  function angelZeichnen(l, a, t){
    const sx = l.x + 3, sy = l.y - 7, ex = l.x + 10, ey = l.y - 19;
    linie(g, Math.round(sx), Math.round(sy), Math.round(ex), Math.round(ey), "#6a4228");
    const biss = a.phase === "biss", bob = biss ? 2 : (Math.floor(t / 450) % 2), bx = Math.round(a.bx), by = Math.round(a.by + bob);
    g.strokeStyle = "rgba(248,248,240,.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(ex + .5, ey + .5); g.quadraticCurveTo((ex + bx) / 2, Math.max(ey, by) + 2, bx + .5, by - 1); g.stroke();
    if (!biss){ R(g, bx - 1, by - 3, 3, 2, "#d83a2e"); R(g, bx - 1, by - 1, 3, 1, "#f8f8f8"); }
    const k = Math.floor(t / 200) % 3; R(g, bx - 3 - k, by + 1, 7 + k * 2, 1, "#a8dcf8");
    if (biss){ R(g, bx - 5 - k, by + 3, 11 + k * 2, 1, "#d0f0ff"); R(g, l.x + 1, l.y - 30, 2, 5, "#f0c040"); R(g, l.x + 1, l.y - 24, 2, 2, "#f0c040"); }
  }
  function fischbuch(){
    const fb = S.fischbuch || {}, liste = D().FISCHE.filter(f => f.form !== "stiefel");
    menu("Fischbuch der Klasse", `<p>Alle Fische, die eure Klasse schon gefangen hat. <b>${Object.keys(fb).length} von ${liste.length}</b>.</p><div class="kh-fische">${liste.map(f => { const e = fb[f.id];
      return e ? `<div class="kh-fb">${fischImg(f.id)}<b>${E(f.name)}</b><small>${e.n}× · Rekord ${e.cm} cm (${E(e.wer)})</small></div>` : `<div class="kh-fb nein">${fischImg(f.id).replace('class="kh-fischbild"', 'class="kh-fischbild schatten"')}<b>?</b><small>${f.ort === "see" ? "im See" : f.ort === "bach" ? "im Bach" : "Bach und See"}${f.lv > lv() ? `, ab Level ${f.lv}` : ""}</small></div>`; }).join("")}</div>`, [], true);
  }

  /* Pipo 17.12.: «auf das Dorflevel drücken und schauen, was es bis zum nächsten Level braucht» */
  function levelMenu(){
    const l = lv(), a = D().xpFuer(l), b = D().xpFuer(l + 1), fehlt = Math.max(0, b - S.xp), q = l >= D().LEVEL ? 100 : Math.round((S.xp - a) / (b - a) * 100), n = l + 1;
    const neu = [...D().GEBAEUDE.filter(d => d.lv === n && !d.fest).map(d => d.name), ...(D().TIERARTEN || []).filter(t => t.lv === n).map(t => t.name), ...D().PFLANZEN.filter(p => p.lv === n).map(p => D().SACHEN[p.id].name), ...D().FISCHE.filter(f => f.lv === n && f.form !== "stiefel").map(f => f.name), ...D().ERWEITERUNG.filter(e => e.lv === n).map(e => "Land: " + e.name), ...D().DEKO.filter(d => d.lv === n).map(d => d.name)];
    const warte = wartetAufSterne(), brauch = sterneFuer(n), drin = S.lvSterne || 0, rest = Math.max(0, brauch - drin);
    const geber = Object.entries(S.lvGeber || {}).sort((x, y) => y[1] - x[1]);
    const sternTeil = warte ? `<div class="kh-sterntor"><p><b>Die Dorfpunkte sind voll!</b> Damit das Dorf auf Level ${n} steigt, zahlt die Klasse zusammen <b>${brauch} Sterne</b> ein.</p>
      <div class="kh-glanz"><span>${drin} / ${brauch} Sterne</span><span class="kh-bar gold"><i style="width:${Math.round(drin / brauch * 100)}%"></i></span><b>${rest} fehlen</b></div>
      ${geber.length ? `<p class="kh-klein">Schon eingezahlt: ${geber.map(([w, z]) => `${E(w)} ${z}`).join(", ")}</p>` : ""}<p class="kh-klein">Du hast <b class="kh-meine">…</b> Sterne aus den Übungsprüfungen.</p></div>`
      : `<p>Bis Level ${n} braucht die Klasse noch <b>${fehlt} Dorfpunkte</b>.</p>`;
    const knoepfe = warte ? [1, 3].filter((z, i) => i === 0 || rest >= z).map(z => ({ t: z === 1 ? "1 Stern einzahlen" : `${z} Sterne einzahlen`, sub: "aus deinen Sternen", go: () => sterneEinzahlen(Math.min(z, rest)) })) : [];
    menu(`Dorf-Level ${l}`, l >= D().LEVEL ? `<p>Das Dorf hat das höchste Level erreicht!</p>` : `<div class="kh-glanz"><span>${Math.min(S.xp, b) - a} / ${b - a}</span><span class="kh-bar"><i style="width:${Math.min(100, q)}%"></i></span><b>${Math.min(100, q)} %</b></div>
      ${sternTeil}
      <div class="kh-titel2">So gibt es Dorfpunkte</div><ul class="kh-liste"><li>Ernten, Holz hacken, Steine klopfen, Angeln: 3 bis 5 pro Aufgabe</li><li>Bestellungen liefern: 10 bis 40</li><li>Gebäude fertig bauen: 40 pro Stufe</li><li>Wochenziel schaffen: 150</li><li>Seltene Fische fangen: bis 20</li></ul>
      <div class="kh-titel2">Neu ab Level ${n}</div>${neu.length ? `<ul class="kh-liste">${neu.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<p class="kh-klein">Auf Level ${n} wird nichts Neues frei, aber das nächste Level kommt bestimmt.</p>`}`, knoepfe);
    if (warte && window.KlassenHofMehr) window.KlassenHofMehr._guthaben().then(g => { const x = ov && ov.querySelector(".kh-meine"); if (x) x.textContent = g;
      ov.querySelectorAll(".kh-mknoepfe .kh-knopf").forEach((k, i) => { const z = Math.min([1, 3][i], rest); if (g < z){ k.dataset.nein = "Du hast zu wenig Sterne"; k.querySelector("small").textContent = "Du hast zu wenig Sterne"; } }); });
  }
  async function sterneEinzahlen(z){
    if (!wartetAufSterne() || z <= 0) return;
    const ok = await window.KlassenHofMehr._ausgeben(z); if (!ok){ hinweis("Du hast zu wenig Sterne."); return; }
    S.lvSterne = (S.lvSterne || 0) + z; S.lvGeber[S.ich] = (S.lvGeber[S.ich] || 0) + z; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2 * z;
    log(S.ich, `hat ${z === 1 ? "1 Stern" : z + " Sterne"} für das nächste Level eingezahlt`);
    sternTorPruefen(); speichern(); oben(); levelMenu();
  }
  function sternTorPruefen(){
    const n = lv() + 1; if (!wartetAufSterne() || (S.lvSterne || 0) < sterneFuer(n)) return;
    S.lvSterne -= sterneFuer(n); S.lvFrei = n; S.lvGeber = {}; log("Das Dorf", `ist dank der Sterne der Klasse auf Level ${n} gestiegen`); levelPruefen();
  }

  /* ---------- Spielername (Pipo 17.12.: «oben will ich, dass man einen Spielernamen eingeben kann») ---------- */
  const WECHSEL_KEY = KEY + ".namewechsel";   /* Pipo 17.12.: Name nur zweimal ändern (pro Gerät), danach nur mit Passwort von Herrn Wetter */
  const wechsel = () => { try{ return +localStorage.getItem(WECHSEL_KEY) || 0; }catch(e){ return 0; } };
  /* Pipo 19.12.: «ich will, dass man einen Namen wählen muss, um zu spielen» → ohne Namen geht nur das Namensfenster (und Spiel verlassen) */
  let pflicht = false;
  function pflichtName(){ if (!ov || S.ich !== "Du") return; if (window.KlassenHofInnen && KlassenHofInnen.offen && KlassenHofInnen.offen() && KlassenHofInnen.raus) try { KlassenHofInnen.raus(); } catch (e){} pflicht = true; ov.classList.add("kh-pflicht"); const ak = ov.querySelector(".kh-aufgabe"); if (ak) ak.hidden = true; nameMenu(); }
  function nameMenu(){
    const aus = { ...meinAus() }, rest = Math.max(0, 2 - wechsel());
    const FARBEN = { h: ["#2a1a12", "#5e3a22", "#a85a2a", "#e0b040", "#f0e0b0", "#c83a2a", "#3a5aa8", "#8a4ab0"], s: ["#f4d0b0", "#f0c098", "#e0a878", "#c88a5a", "#a86a44", "#6a4228"], t: ["#e88a30", "#d83a2e", "#3e5a8a", "#3f8a34", "#e890b0", "#8060a8", "#f0b830", "#f8f8f8", "#2a2a2a"], p: ["#34507e", "#5a4232", "#3a3a44", "#4a7a3a", "#a83a3a", "#c8c0b0"], hf: ["#d83a2e", "#3e5a8a", "#3f8a34", "#f0b830", "#2a2a2a", "#f8f8f8", "#e890b0", "#8060a8"], b: ["#3a2a22", "#2a2a2a", "#d83a2e", "#3e5a8a", "#f8f8f8", "#3f8a34", "#f0b830"], zf: ["#f0c040", "#d83a2e", "#3e5a8a", "#3f8a34", "#8060a8", "#e890b0", "#2a2a2a"] };
    FARBEN.h.push("#e890b0", "#4a9a5a", "#a8a8a8"); FARBEN.t.push("#40b0b0", "#a86a3a", "#c8e070"); FARBEN.p.push("#2a2a2a", "#e890b0", "#8060a8");
    const wahl = (k, titel, namen) => `<div class="kh-farb"><span>${titel}</span>${namen.map((n, i) => `<button data-w="${k}" data-i="${i}" class="txt">${n}</button>`).join("")}</div>`;
    const reihe = (k, titel) => `<div class="kh-farb"><span>${titel}</span>${FARBEN[k].map(f => `<button data-f="${k}" data-v="${f}" style="background:${f}" class="${aus[k] === f ? "an" : ""}" aria-label="${titel}"></button>`).join("")}</div>`;
    menu(pflicht ? "Wie heisst du?" : "Deine Figur", `${pflicht ? `<p class="kh-pflichttext"><b>Wähle zuerst deinen Namen.</b> Dann kannst du spielen.</p>` : ""}<p>So sehen dich die anderen im Dorf, im Dorfbuch und in der Rangliste. Wenn du online bist, läuft deine Figur auf dem Hof.</p>
      <div class="kh-figur"><img class="kh-vorschau" alt=""><div>${reihe("h", "Haare")}${reihe("s", "Haut")}${reihe("t", "Pulli")}${reihe("p", "Hose")}
      <div class="kh-farb"><span>Zopf</span><button data-z="0" class="txt">ohne</button><button data-z="1" class="txt">mit</button></div>
      ${wahl("fr", "Frisur", FRISUREN)}${wahl("ge", "Gesicht", GESICHTER)}${wahl("mu", "Muster", MUSTER)}${reihe("b", "Schuhe")}
      <div class="kh-farb"><span>Hut</span>${HUETE.map((n, i) => `<button data-hut="${i}" class="txt">${n}</button>`).join("")}</div>${reihe("hf", "Hutfarbe")}
      ${wahl("ru", "Dazu", RUECKEN)}${reihe("zf", "Farbe dazu")}${wahl("ha", "In der Hand", HAND)}</div></div>
      <div class="kh-nein"><input maxlength="14" placeholder="Dein Name" aria-label="Spielername" value="${E(S.ich === "Du" ? "" : S.ich)}"><button class="kh-knopf klein" data-act="name"><b>Speichern</b></button></div>
      ${S.ich === "Du" ? "<p>Den Namen kannst du danach nur noch zweimal ändern.</p>" : rest > 0 ? `<p>Du kannst deinen Namen noch ${rest === 1 ? "einmal" : "zweimal"} ändern. Die Figur kannst du immer ändern.</p>` : `<p>Deinen Namen kannst du nicht mehr ändern. Herr Wetter kann ihn mit seinem Passwort ändern.</p><div class="kh-nein"><input type="password" class="kh-pw" placeholder="Passwort von Herrn Wetter" aria-label="Passwort von Herrn Wetter"></div>`}<p class="kh-warn" hidden></p>`, [], true);
    const m = ov.querySelector(".kh-menu"), ein = m.querySelector("input");
    if (pflicht){ const pt = m.querySelector(".kh-pflichttext"), nf = ein.closest(".kh-nein"), wn = m.querySelector(".kh-warn"); if (pt && nf){ pt.after(nf); if (wn) nf.after(wn); } }
    const zeig = () => { m.querySelector(".kh-vorschau").src = kind(0, aus, false).toDataURL(); m.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("an", aus[b.dataset.f] === b.dataset.v)); m.querySelectorAll("[data-z]").forEach(b => b.classList.toggle("an", +b.dataset.z === (aus.zopf ? 1 : 0))); m.querySelectorAll("[data-hut]").forEach(b => b.classList.toggle("an", +b.dataset.hut === (aus.hut || 0))); m.querySelectorAll("[data-w]").forEach(b => b.classList.toggle("an", +b.dataset.i === (aus[b.dataset.w] || 0))); };
    m.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { aus[b.dataset.w] = +b.dataset.i; zeig(); });
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { aus[b.dataset.f] = b.dataset.v; zeig(); });
    m.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { aus.zopf = +b.dataset.z; zeig(); });
    m.querySelectorAll("[data-hut]").forEach(b => b.onclick = () => { aus.hut = +b.dataset.hut; zeig(); }); zeig();
    const go = () => { const n = sauber(ein.value), w = m.querySelector(".kh-warn");
      if (!n || n.toLowerCase() === "du" || n.toLowerCase() === "kein name"){ w.hidden = false; w.textContent = "Bitte einen Namen eingeben."; ein.focus(); return; }
      if (unanstaendig(n)){ w.hidden = false; w.textContent = "Dieser Name ist nicht erlaubt. Bitte einen freundlichen Namen wählen."; return; }
      if (n !== S.ich && (KLASSE.some(k => k.n.toLowerCase() === n.toLowerCase()) || n.toLowerCase() === "herr wetter")){ w.hidden = false; w.textContent = "Diesen Namen gibt es in der Klasse schon."; return; }
      try{ localStorage.setItem(KEY + ".aus", JSON.stringify(aus)); }catch(e){} const ichL = leute.find(l => l.ich); if (ichL) ichL.aus = aus;
      const alt = S.ich; if (n === alt){ figurTeilen(); speichern(); oben(); zu(); return; }
      if (alt !== "Du" && rest <= 0){ const pw = m.querySelector(".kh-pw");
        if (!pw || !pw.value){ w.hidden = false; w.textContent = "Bitte das Passwort von Herrn Wetter eingeben."; return; }
        sha(pw.value).then(h => { if (h !== LEHRER_HASH){ w.hidden = false; w.textContent = "Das Passwort stimmt nicht."; return; } umtaufen(alt, n); }); return; }
      if (alt !== "Du") try{ localStorage.setItem(WECHSEL_KEY, String(wechsel() + 1)); }catch(e){}
      umtaufen(alt, n); };
    const umtaufen = (alt, n) => {
      S.rang[n] = (S.rang[n] || 0) + (S.rang[alt] || 0); delete S.rang[alt];
      if (S.figur && S.figur[alt]) delete S.figur[alt];
      for (const t of S.tiere || []) if (t.pate === alt) t.pate = n;
      for (const e of S.log) if (e.n === alt) e.n = n; for (const b of Object.values(S.bau)) if (b.von === alt) b.von = n;
      for (const e of Object.values(S.fischbuch || {})) if (e.wer === alt) e.wer = n;
      S.ich = n; const ich = leute.find(l => l.ich); if (ich) ich.n = n; pflicht = false; ov.classList.remove("kh-pflicht");
      try{ localStorage.setItem(KEY + ".name", n); }catch(e){}
      figurTeilen();
      speichern(); oben(); zu(); hinweis(`Hoi ${n}!`); };
    m.querySelector("[data-act=name]").onclick = go; ein.onkeydown = e => { if (e.key === "Enter") go(); };
    if (pflicht) setTimeout(() => { try { ein.focus({ preventScroll: true }); } catch (e){} }, 60);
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
    k.push({ t: "Gehege einrichten", sub: `${einAnzahl(geh)} von 6 Sachen: Kletterfelsen, Höhle und mehr`, go: () => einrichten(geh) });
    if (b) k.push({ t: "Gehege putzen und ausbauen", sub: `Stufe ${b.stufe} von ${MAXSTUFE}, Glanz ${glanz(b)} %`, go: () => platzMenu(PLAETZE.find(p => p.id === geh), 1) });
    menu(info.name, `<p>Tippe auf ein Tier. Wer einem Tier zuerst einen Namen gibt, wird sein <b>Götti oder Gotti</b>.</p><div class="kh-tiere">${liste.map(t => { const gl = tierGlueck(t); return `<button class="kh-tier" data-tier="${t.u}"><img src="${tierUrl(t.art)}" alt=""><b>${E(t.name || "ohne Namen")}</b><small>${E(tierArt(t.art).name)}</small><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span></button>`; }).join("") || "<p>Noch keine Tiere.</p>"}</div>`, k, true);
    ov.querySelectorAll("[data-tier]").forEach(x => x.onclick = () => tierMenu(x.dataset.tier));
  }
  function tierKatalog(geh){
    const typ = gehegeTyp(geh), l = lv();
    const arten = D().TIERARTEN.filter(a => a.geh === typ);
    const kosten = a => ({ [a.futter]: 6, holz: 4 + Math.round(a.lv / 2) });
    menu("Welches Tier holen wir?", `<p>${arten.length} Tiere passen in dieses Gehege. Insgesamt gibt es ${D().TIERARTEN.length} Tiere.</p><div class="kh-gebs">${arten.map(a => { const zu = l < a.lv, ko = kosten(a), ok = Object.entries(ko).every(([k, v]) => (S.lager[k] || 0) >= v);
      return `<button class="kh-geb kh-deko${zu || !ok ? " zu" : ""}" data-art="${a.id}" ${zu ? `data-nein="Erst ab Level ${a.lv}"` : !ok ? `data-nein="${E(fehltText(ko))}"` : ""}><img src="${tierUrl(a.id)}" alt=""><b>${E(a.name)}</b><small>${zu ? `ab Level ${a.lv}` : !ok ? "zu wenig im Lager" : "5 Aufgaben in Folge"}</small><span class="kh-kost">${Object.entries(ko).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`; }).join("")}</div>`, [], true);
    ov.querySelectorAll("[data-art]").forEach(x => x.onclick = () => { const a = tierArt(x.dataset.art), ko = kosten(a); const r = bereich(geh) || [0, 0, 0, 0];
      arbeit(r[0] + r[2] / 2, r[1] + r[3], () => { for (const [k, v] of Object.entries(ko)) S.lager[k] -= v; const u = "t" + Date.now().toString(36); S.tiere.push({ u, art: a.id, geh, name: "", pate: "", glueck: 70, t: jetzt() }); S.rang[S.ich] = (S.rang[S.ich] || 0) + 5; log(S.ich, `hat ein neues Tier geholt: ${a.name}`); tiereNeu(); setTimeout(() => tierMenu(u), 400); }, 8, null, 5); });
  }
  let gestreichelt = {};
  function tierMenu(u){
    const t = (S.tiere || []).find(t => t.u === u); if (!t) return;
    const a = tierArt(t.art), gl = tierGlueck(t), futter = D().SACHEN[a.futter], walker = tiere.find(x => x.u === u);
    const mutter = t.mutter && (S.tiere || []).find(x => x.u === t.mutter), darf = !mutter || !mutter.pate || mutter.pate === S.ich;
    const nameHtml = !t.name && !darf ? `<div class="kh-tname neu"><span>Dieses Junge von ${E(mutter.name || "seiner Mutter")} darf nur ${E(mutter.pate)} taufen, das Götti oder Gotti der Mutter.</span></div>` : t.name
      ? `<div class="kh-tname"><b>${E(t.name)}</b><span>Götti/Gotti: ${E(t.pate === S.ich ? "du" : t.pate)}</span><button class="kh-link" data-act="umbenennen">Name ändern (Passwort von Herrn Wetter)</button></div>`
      : `<div class="kh-tname neu"><span>Dieses Tier hat noch keinen Namen. Gib ihm einen, dann bist du sein Götti oder Gotti. Das geht nur einmal!</span><div class="kh-nein"><input maxlength="14" placeholder="Name" aria-label="Name des Tiers"><button class="kh-knopf klein" data-act="taufen"><b>Namen geben</b></button></div></div>`;
    menu(a.name + (t.baby && t.baby > jetzt() ? " (Junges)" : ""), `<div class="kh-tkopf"><img src="${tierUrl(t.art)}" alt=""><div>${nameHtml}<div class="kh-glanz"><span>Glück</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b></div>
      <p class="kh-klein">Lieblingsfutter: <img src="${symbolUrl(a.futter)}" alt="" class="kh-mini"> ${E(futter.name)}.${gl < 30 ? " <b class=\"kh-warn\">Ist traurig und hungrig!</b>" : ""}</p></div></div>${(window.HofSteckbrief && HofSteckbrief[t.art]) ? (sb => `<details class="kh-steck"><summary>Steckbrief: ${E(a.name)}</summary><dl><dt>Lebt</dt><dd>${E(sb.wo)}</dd><dt>Frisst</dt><dd>${E(sb.isst)}</dd><dt>Grösse</dt><dd>${E(sb.gross)}</dd><dt>Alter</dt><dd>${E(sb.alt)}</dd></dl><p><b>Wusstest du?</b> ${E(sb.extra)}</p></details>`)(HofSteckbrief[t.art]) : ""}<div class="kh-umb" hidden></div>`,
      [{ t: "Streicheln", sub: gestreichelt[u] > jetzt() ? "Es hat gerade genug gestreichelt" : "+5 Glück", nein: gestreichelt[u] > jetzt() && "Gleich wieder", go: () => { gestreichelt[u] = jetzt() + 20000; t.glueck = Math.min(100, tierGlueck(t) + 5); t.t = jetzt(); if (walker){ for (let k = 0; k < 6; k++) setTimeout(() => zahlen.push({ x: walker.x - 4 + Math.random() * 8, y: walker.y - 14, txt: "", f: "herz", t: 1400 }), k * 160); walker.ziel = null; walker.warte = 2500; } speichern(); tierMenu(u); } },
       { t: "Füttern", sub: `1 ${futter.name} + 1 Aufgabe = +35 Glück`, nein: (S.lager[a.futter] || 0) < 1 && `Kein ${futter.name} im Lager`, go: () => arbeit(walker ? walker.x : 0, walker ? walker.y + 6 : 0, () => { S.lager[a.futter] -= 1; t.glueck = Math.min(100, tierGlueck(t) + 35); t.t = jetzt(); S.rang[S.ich] = (S.rang[S.ich] || 0) + 1; log(S.ich, `hat ${t.name || a.name} gefüttert`); if (walker) funken(walker.x, walker.y - 10, "#e04a5a"); }, 4, () => tierMenu(u)) }]);
    const m = ov.querySelector(".kh-menu");
    const taufe = m.querySelector("[data-act=taufen]");
    if (taufe) taufe.onclick = () => { const n = sauber(m.querySelector(".kh-nein input").value); if (!n) return; if (unanstaendig(n)){ hinweis("Dieser Name ist nicht erlaubt. Bitte einen freundlichen Namen wählen."); return; } t.name = n; t.pate = S.ich; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; log(S.ich, `hat ${a.name} «${n}» getauft`); speichern(); tierMenu(u); };
    const umb = m.querySelector("[data-act=umbenennen]");
    if (umb) umb.onclick = () => { const box = m.querySelector(".kh-umb"); box.hidden = false;
      box.innerHTML = `<p>Nur Herr Wetter kann den Namen ändern.</p><div class="kh-nein"><input type="password" placeholder="Passwort" aria-label="Passwort"><input maxlength="14" placeholder="Neuer Name" aria-label="Neuer Name" value="${E(t.name)}"><button class="kh-knopf klein"><b>Ändern</b></button></div><p class="kh-warn" hidden></p>`;
      box.querySelector("button").onclick = async () => { const [pw, nn] = box.querySelectorAll("input"), w = box.querySelector(".kh-warn");
        if (!LEHRER_HASH || (await sha(pw.value)) !== LEHRER_HASH){ w.hidden = false; w.textContent = LEHRER_HASH ? "Falsches Passwort." : "Das Passwort ist im Entwurf noch nicht eingerichtet."; return; }
        const n = sauber(nn.value); if (n && unanstaendig(n)){ w.hidden = false; w.textContent = "Dieser Name ist nicht erlaubt."; return; } if (n){ t.name = n; log("Herr Wetter", `hat ein Tier in «${n}» umbenannt`); speichern(); tierMenu(u); } }; };
  }
  /* Pipo 17.12.: «vulgäre Wörter sind nicht erlaubt für Namen» (auch mit Zahlen statt Buchstaben) */
  const VERBOTEN = ["arsch", "scheis", "schais", "schiss", "fick", "fuck", "fuk", "shit", "bitch", "hure", "huere", "nutte", "wichs", "fotze", "penis", "pimmel", "titte", "porno", "sex", "nazi", "hitler", "idiot", "depp", "trottel", "spast", "behindert", "schwul", "schlampe", "kacke", "kack", "pisse", "piss", "bastard", "missgeburt", "dumm", "bloed", "blod", "tubel", "fudi", "fudli", "seckel", "sekel", "kotz", "hoden", "vagina", "opfer", "loser", "noob", "dick", "cock", "pussy", "slut", "wixx", "wix", "affenarsch", "drecks", "mistkerl", "vollpfosten", "lauch"];
  const unanstaendig = n => { const z = String(n || "").toLowerCase().replace(/ö/g, "oe").replace(/ä/g, "ae").replace(/ü/g, "u").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/0/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/[4@]/g, "a").replace(/[5$]/g, "s").replace(/7/g, "t").replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1");
    return VERBOTEN.some(w => z.includes(w.replace(/(.)\1+/g, "$1"))); };
  const sauber = n => String(n || "").replace(/[<>"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);

  /* Pipo 17.12.: «beim Bauen mache Kategorien» */
  const KATEGORIEN = [["hof", "Bauernhof", ["scheune", "huehnerhaus", "kuhstall", "schafstall", "pferdestall", "bienenhaus", "silo", "gewaechshaus", "alphuette"]],
    ["werk", "Werkstätten", ["muehle", "wassermuehle", "baeckerei", "schreinerei", "kaeserei", "schmiede", "molkerei", "sennerei", "obstpresse", "apfelpresse", "toepferei", "korbflechterei", "erzschmelze",
      "oelmuehle", "spinnerei", "schneiderei", "ziegelei", "kerzenzieherei", "einmachkueche", "seilerei", "schnitzerei", "apotheke", "futterkueche", "malatelier", "glaserei"]],
    ["reisen", "Reisen", ["hafen", "luftschiffhalle", "zeitlabor", "forschungsstation"]],
    ["weltall", "Weltall", ["sternwarte", "planetarium", "raumfahrtschule", "treibstofflabor", "weltraumbahnhof"]],
    ["park", "Tierpark", null], ["dorf", "Dorf", null]];
  const katVon = d => d.geh ? "park" : (KATEGORIEN.find(k => k[2] && k[2].includes(d.id)) || ["dorf"])[0];
  let katWahl = "hof";
  const MAX_GLEICH = 4;
  function bauKatalog(p, kat){
    const l = lv(); if (kat) katWahl = kat;
    /* Pipo 18.12.: «beim Strand darf man nur Gebäude bauen, die dort hinpassen, also keine Stallungen» → Strandplätze nur Strandgebäude, Strandgebäude nur am Strand */
    const hier = d => !d.fest && !p.strand === !d.strand;
    const tabs = p.strand ? `<p class="kh-klein">Am Strand passen nur Strandgebäude.</p>` : `<div class="kh-kats">${KATEGORIEN.map(([id, n]) => `<button class="${id === katWahl ? "an" : ""}" data-kat="${id}">${n} <small>${D().GEBAEUDE.filter(d => hier(d) && katVon(d) === id).length}</small></button>`).join("")}</div>`;
    const liste = D().GEBAEUDE.filter(d => hier(d) && (p.strand || katVon(d) === katWahl)).map(d => {
      const passt = d.w <= p.w && d.h <= p.h, zu = l < d.lv, anz = Object.values(S.bau).filter(b => b.id === d.id).length, schon = anz >= MAX_GLEICH;   /* Pipo 17.12.: «jedes Gebäude min. 4 Mal bauen können» */
      const nicht = zu ? `ab Level ${d.lv}` : !passt ? "Platz zu klein" : schon ? `schon ${MAX_GLEICH} Mal gebaut` : "";
      return `<button class="kh-geb${nicht ? " zu" : ""}" data-geb="${d.id}" ${nicht ? `data-nein="${E(nicht)}"` : ""}><img src="${gebUrl(d)}" alt=""><b>${E(d.name)}</b><small>${nicht || (anz ? `${anz} von ${MAX_GLEICH} gebaut` : E(d.macht))}</small>${d.geh ? `<span class="kh-zoo">Tierpark</span>` : ""}<span class="kh-kost">${Object.entries(d.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`;
    }).join("");
    menu("Was baut die Klasse hier?", `<p>Platz ${p.w} × ${p.h}. ${chef() ? "Wähle ein Gebäude, es steht sofort." : "Wähle ein Gebäude, die Klasse stimmt ab."}</p>${tabs}<div class="kh-gebs">${liste}</div>`, chefKnopf(p), true);
    ov.querySelectorAll("[data-kat]").forEach(b => b.onclick = () => bauKatalog(p, b.dataset.kat));
    ov.querySelectorAll("[data-geb]").forEach(b => b.onclick = () => { if (TEST()) return sofort(p.id, b.dataset.geb, 1); if (Object.values(S.bau).filter(x => x.id === b.dataset.geb).length >= MAX_GLEICH){ hinweis(`${gebDef(b.dataset.geb).name} gibt es schon ${MAX_GLEICH} Mal (mit Vorschlägen).`, true); return; } if (chef()) return direktBauen(p, b.dataset.geb, 1); const mv = meinVorschlag(); if (mv){ hinweis(`Du hast schon einen Vorschlag offen: ${gebDef(S.bau[mv.id].id).name}.`, true); return; } S.bau[p.id] = { id: b.dataset.geb, stufe: 1, fertig: false, beitrag: {}, vorschlag: { von: S.ich, t: jetzt() } }; log(S.ich, `schlägt vor: ${gebDef(b.dataset.geb).name} bauen`); speichern(); zu(); platzMenu(p); });
  }
  /* Deko und Strassenlaternen versetzen: aufheben, dann auf eine freie Wiese tippen (sonst kommt es ins Dekolager, es geht nichts verloren) */
  let dekoUmzug = null;
  const DEKO_NAME = { sternbrunnen: "Sternenbrunnen", goldstatue: "Goldener Esel", sternbogen: "Sternenbogen", wochenpokal: "Wochenpokal", strassenlaterne: "Strassenlaterne" };
  const dekoName = id => (D().DEKO.find(d => d.id === id) || { name: DEKO_NAME[id] || "Deko" }).name;
  function dekoAufheben(id){ dekoUmzug = { id }; zu(); hinweis(`Tippe auf eine freie Wiese: Dort kommt ${dekoName(id) === "Strassenlaterne" ? "die Laterne" : dekoName(id)} hin.`, true); }
  function dekoUmzugKlick(x, y){
    const id = dekoUmzug.id; dekoUmzug = null; const w = wasDa(x, y);
    if (w && w.art === "frei" && !S.deko.some(d => d.x === x && d.y === y)){ S.deko.push({ id, x, y }); log(S.ich, `hat ${dekoName(id)} versetzt`); speichern(); funken(x * T + 8, y * T, "#f0c040"); return; }
    S.dekoLager = S.dekoLager || {}; S.dekoLager[id] = (S.dekoLager[id] || 0) + 1; speichern(); hinweis(`Dort geht es nicht. ${dekoName(id)} liegt jetzt im Dekolager: auf eine freie Wiese tippen und «Dorf schmücken» wählen.`, true);
  }
  function lampeMenu(l){
    const weg = () => { S.lampenWeg = S.lampenWeg || {}; S.lampenWeg[l.x + "," + l.y] = 1; };
    menu("Strassenlaterne", `<div class="kh-tkopf"><img src="${dekoUrl("strassenlaterne")}" alt=""><p>Die Laterne leuchtet nachts. Ihr könnt sie versetzen oder ins Dekolager legen.</p></div>`,
      [{ t: "Versetzen", sub: "Danach auf eine freie Wiese tippen", go: () => { weg(); dekoAufheben("strassenlaterne"); } },
       { t: "Ins Dekolager legen", sub: "Später wieder aufstellen", go: () => { weg(); S.dekoLager = S.dekoLager || {}; S.dekoLager.strassenlaterne = (S.dekoLager.strassenlaterne || 0) + 1; log(S.ich, "hat eine Strassenlaterne eingelagert"); speichern(); zu(); } }]);
  }
  function dekoMenu(x, y){
    /* Pipo 17.12.: «Deko soll man auch einlagern können» → Dekolager S.dekoLager {id: Anzahl} */
    S.dekoLager = S.dekoLager || {};
    const da = S.deko.find(d => d.x === x && d.y === y);
    if (da){ const nm = dekoName(da.id);
      menu(nm, `<div class="kh-tkopf"><img src="${dekoUrl(da.id)}" alt=""><p>Du kannst es versetzen oder ins Dekolager legen. Es geht nichts verloren.</p></div>`,
        [{ t: "Versetzen", sub: "Danach auf eine freie Wiese tippen", go: () => { S.deko = S.deko.filter(d => d !== da); dekoAufheben(da.id); } }, { t: "Einlagern", sub: "Kommt ins Dekolager", go: () => { S.deko = S.deko.filter(d => d !== da); S.dekoLager[da.id] = (S.dekoLager[da.id] || 0) + 1; log(S.ich, `hat ${nm} eingelagert`); speichern(); zu(); } }]); return; }
    const l = lv();
    const gelagert = Object.entries(S.dekoLager).filter(([, n]) => n > 0);
    const lagerHtml = gelagert.length ? `<div class="kh-titel2">Aus dem Dekolager (gratis)</div><div class="kh-gebs">${gelagert.map(([id, n]) => `<button class="kh-geb kh-deko" data-ausl="${id}"><img src="${dekoUrl(id)}" alt=""><b>${E(dekoName(id))}</b><small>${n}× im Lager</small></button>`).join("")}</div><div class="kh-titel2">Neu machen</div>` : "";
    const liste = D().DEKO.filter(d => !d.stern).map(d => { const zu = l < d.lv, ok = Object.entries(d.kosten).every(([k, v]) => (S.lager[k] || 0) >= v);
      return `<button class="kh-geb kh-deko${zu || !ok ? " zu" : ""}" data-deko="${d.id}" ${zu ? `data-nein="Erst ab Level ${d.lv}"` : !ok ? `data-nein="${E(fehltText(d.kosten))}"` : ""}><img src="${dekoUrl(d.id)}" alt=""><b>${E(d.name)}</b><small>${zu ? `ab Level ${d.lv}` : !ok ? "zu wenig im Lager" : ""}</small><span class="kh-kost">${Object.entries(d.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`; }).join("");
    menu("Dorf schmücken", `${lagerHtml}<div class="kh-gebs">${liste}</div>`, [], true);
    ov.querySelectorAll("[data-ausl]").forEach(b => b.onclick = () => { const id = b.dataset.ausl; S.dekoLager[id]--; S.deko.push({ id, x, y }); log(S.ich, "hat Deko aus dem Lager aufgestellt"); speichern(); zu(); funken(x * T + 8, y * T, "#f0c040"); });
    ov.querySelectorAll("[data-deko]").forEach(b => b.onclick = () => { const d = D().DEKO.find(d => d.id === b.dataset.deko); for (const [k, v] of Object.entries(d.kosten)) S.lager[k] -= v; S.deko.push({ id: d.id, x, y }); S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; S.xp += 3; log(S.ich, `hat ${d.name} aufgestellt`); speichern(); zu(); oben(); funken(x * T + 8, y * T, "#f0c040"); });
  }

  /* ================= Fenster ================= */
  /* Pipo 18.12.: «beim Rathaus mehr Ordnung ins Menü» → Knöpfe mit gruppe erscheinen unter Reitern, Knöpfe ohne gruppe stehen immer oben */
  const menuReiter = {};
  function menu(titel, html, knoepfe, breit){
    const m = ov.querySelector(".kh-menu");
    m.className = "kh-menu" + (breit ? " breit" : ""); m.hidden = false;
    const gr = [...new Set(knoepfe.filter(k => k.gruppe).map(k => k.gruppe))], wahl = gr.includes(menuReiter[titel]) ? menuReiter[titel] : gr[0];
    const kn = (k, i) => `<button class="kh-knopf${k.cls ? " " + k.cls : ""}${k.bild ? " kh-mitbild" : ""}" data-k="${i}" ${k.gruppe ? `data-gr="${E(k.gruppe)}"` : ""} ${k.gruppe && k.gruppe !== wahl ? "hidden" : ""} ${k.nein ? `data-nein="${E(k.nein)}"` : ""}>${k.bild ? `<img class="kh-kbild" src="${k.bild}" alt="">` : ""}<b>${E(k.t)}</b><small>${E(k.nein || k.sub || "")}</small></button>`;
    const reiter = gr.length > 1 ? `<div class="kh-buchreiter kh-mreiter">${gr.map(g => `<button data-reiter="${E(g)}" class="${g === wahl ? "an" : ""}">${E(g)}</button>`).join("")}</div>` : "";
    const oben = knoepfe.map((k, i) => k.gruppe ? "" : kn(k, i)).join(""), unten = knoepfe.map((k, i) => k.gruppe ? kn(k, i) : "").join("");
    m.innerHTML = `<div class="kh-mk"><b>${E(titel)}</b><button class="kh-x" data-act="zu" aria-label="Schliessen">×</button></div><div class="kh-mi">${html}</div>${knoepfe.length ? `<div class="kh-mknoepfe">${oben}${reiter}${unten}</div>` : ""}`;
    knoepfe.forEach((k, i) => { const b = m.querySelector(`[data-k="${i}"]`); if (b) b.onclick = e => { letzteArbeit = k.t || ""; return k.go(e); }; });
    m.querySelectorAll("[data-reiter]").forEach(b => b.onclick = () => { const g = b.dataset.reiter; menuReiter[titel] = g;
      m.querySelectorAll("[data-reiter]").forEach(x => x.classList.toggle("an", x === b)); m.querySelectorAll("[data-gr]").forEach(x => x.hidden = x.dataset.gr !== g); });
  }
  function zu(){ const m = ov && ov.querySelector(".kh-menu"); if (pflicht && S.ich === "Du"){ if (!m || !m.querySelector("[data-act=name]")) nameMenu(); return; } if (m){ m.hidden = true; m.innerHTML = ""; } }
  /* Pipo 18.12.: «wenn etwas nicht geht, gib dem Spieler einen Hinweis» → gesperrte Knöpfe lassen sich antippen und sagen, was fehlt und wo man es bekommt */
  function fehltText(kosten){
    /* Pipo 19.12. «anzeigen was fehlt»: alles aufzählen, was fehlt */
    const f = Object.entries(kosten || {}).filter(([k, v]) => (S.lager[k] || 0) < v);
    if (!f.length) return "Zu wenig im Lager";
    const nm = k => (D().SACHEN[k] || { name: k === "taler" ? "Taler" : k }).name;
    return `Es ${f.length === 1 && f[0][1] - (S.lager[f[0][0]] || 0) === 1 ? "fehlt" : "fehlen"}: ${f.map(([k, v]) => `${v - (S.lager[k] || 0)} ${nm(k)}`).join(", ")}`;
  }
  function woHer(k){
    const SA = D().SACHEN, n = (SA[k] || { name: k }).name;
    if (pflanzeDef(k)) return `${n} wächst auf den Feldern: säen, giessen und ernten.`;
    if (k === "holz") return "Holz gibt es im Wald: Bäume fällen. Holzfäller Sepp hilft auch.";
    if (k === "stein") return "Stein gibt es im Steinbruch. Steinmetz Toni hilft auch.";
    if (k === "taler") return "Taler verdient ihr mit dem Zug am Bahnhof, auf dem Dorfmarkt und mit Bestellungen.";
    if (fischDef(k)) return `${n} fängt man beim Angeln am Bach oder am See.`;
    const Z = (window.KlassenHofInnen || {})._ZWECK || {}, ort = Object.keys(Z).filter(id => (Z[id].a || []).some(a => a.aus && a.aus[k]) && gebDef(id)).map(gebDef).sort((a, b) => a.lv - b.lv)[0];
    if (!ort) return "";
    const st = (Z[ort.id].a || []).find(a => a.aus && a.aus[k]), aus = st && st.ein ? ` (aus ${Object.entries(st.ein).map(([w, v]) => `${v} ${(SA[w] || { name: w }).name}`).join(" und ")})` : "";
    const da = Object.values(S.bau).some(b => b.id === ort.id && b.fertig);
    return da ? `${n} macht man in: ${ort.name}${aus}. Geh hinein und stelle es dort her.` : `${n} macht man in: ${ort.name}${aus}. Das habt ihr noch nicht: baut das Gebäude zuerst${lv() < ort.lv ? ` (ab Level ${ort.lv})` : ""}.`;
  }
  function erklaer(t){
    t = String(t || ""); const SA = D().SACHEN;
    if (/staubig/i.test(t)) return t + ". Tippe draussen auf das Gebäude und wähle «Putzen und flicken».";
    if (/Sterne/.test(t)) return t + ". Sterne verdient ihr mit den Übungen und Spielen im Schülerbereich.";
    const geb = /bauen|baut/.test(t) && D().GEBAEUDE.filter(g => t.includes(g.name)).sort((a, b) => b.name.length - a.name.length)[0];
    if (geb) return `Dafür braucht ihr: ${geb.name}. Tippe auf einen freien Bauplatz und wähle es im Baumenü${lv() < geb.lv ? ` (ab Level ${geb.lv}, jetzt Level ${lv()})` : ""}.`;
    const lvM = t.match(/level (\d+)/i);
    if (lvM) return `Das geht erst ab Level ${lvM[1]} (jetzt Level ${lv()}). Das Dorf steigt auf, wenn ihr arbeitet, baut und die Klasse Sterne sammelt.`;
    if (/Platz zu klein/.test(t)) return "Dieses Gebäude ist zu gross für diesen Bauplatz. Wähle einen grösseren Bauplatz.";
    if (/schon \d+ Mal/.test(t)) return t + ". Mehr davon geht nicht: baut lieber etwas anderes.";
    if (/Zaun/.test(t)) return t + ". Tippe draussen auf das Gehege und wähle «Zaun bauen».";
    if (/Tiere kaufen/.test(t)) return t + ". Tippe draussen auf das Gebäude und wähle «Tier kaufen».";
    if (/Plätze belegt/.test(t)) return t + ". Wenn etwas fertig ist, tippe auf «Abholen».";
    const ids = Object.keys(SA).filter(k => SA[k] && SA[k].name && t.includes(SA[k].name)).sort((a, b) => SA[b].name.length - SA[a].name.length);
    if (ids.length){ const w = woHer(ids[0]); if (w) return `${t}. ${w}`; }
    if (/im Lager/.test(t)) return t + ". Schau unten im Lager, was fehlt.";
    return t;
  }
  /* Pipo 19.12.: «wenn ein Tier ausgebüxt ist, dieses Tier anzeigen und nicht immer einen Esel» → bild = Tierart-id (sonst Esel Fridolin) */
  function hinweis(t, gross, bild){ const h = document.createElement("div"); h.className = "kh-hinweis" + (gross ? " gross" : ""); let src = eselUrl(), tier = false; if (bild && tierArt(bild)) try { src = tierSprite(bild, 0, false).toDataURL(); tier = true; } catch (x){} h.innerHTML = `<img src="${src}" alt=""${tier ? ' class="kh-htier"' : ""}><span>${E(t)}</span>`; ov.appendChild(h); setTimeout(() => h.remove(), gross ? 4200 : 2600); }

  /* Aufgaben: Mathe (Kopfrechnen, wie die Übungsprüfungen) oder Deutsch (Wörter aus dem Biber-Sprung) */
  /* Pipo 17.12.: «für neue Tiere muss man 5 Aufgaben richtig hintereinander lösen» → reihe(5, …). Falsch = von vorne. */
  function reihe(n, fertig, i = 1){ if (n <= 1) return aufgabe(fertig); aufgabe(ok => { if (!ok) return fertig(false); if (i >= n) fertig(true); else reihe(n, fertig, i + 1); }, { i, n, neu: () => reihe(n, fertig, 1) }); }
  /* Pipo 19.12. «Holzschild an Seilen»: Stempel aufs Schild, bei richtig fliegen Münzen zum Lager / zur Dorfkasse oben */
  function schildEnde(karte, ok, wort){
    if (!karte) return; const st = document.createElement("div"); st.className = "kh-stempel" + (ok === false ? " rot" : ""); st.textContent = wort; karte.appendChild(st);
    if (ok === false || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r0 = karte.getBoundingClientRect(), ziel = [...document.querySelectorAll(".kh-ortlager .kh-taler, .kh-lv, .kh-kopf")].find(e => e.offsetParent && e.getBoundingClientRect().width), rz = ziel ? ziel.getBoundingClientRect() : { left: innerWidth - 60, top: 20, width: 0, height: 0 };
    const x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2, x1 = rz.left + rz.width / 2, y1 = rz.top + rz.height / 2;
    for (let k = 0; k < 7; k++){ const m = document.createElement("i"); m.className = "kh-flugmuenze"; m.style.left = x0 + "px"; m.style.top = y0 + "px";
      m.style.setProperty("--sx", String(Math.round((k - 3) * 18))); m.style.setProperty("--dx", String(Math.round(x1 - x0))); m.style.setProperty("--dy", String(Math.round(y1 - y0))); m.style.animationDelay = (120 + k * 70) + "ms";
      document.body.appendChild(m); setTimeout(() => m.remove(), 1500 + k * 70); }
  }
  const TALER_ARBEIT = 20;   /* Pipo 19.12.: «Alle Aufgaben will ich mit 20 Talern bezahlen können» */
  function aufgabe(fertig, rh){
    if (window.KH_AUTO) return setTimeout(() => fertig(true), 10);   /* nur für automatische Tests */
    const a = ov.querySelector(".kh-aufgabe"); a.hidden = false;
    const deutsch = S.lehrerFach === "mathe" ? false : S.lehrerFach === "deutsch" ? true : Math.random() < .5;   /* Pipo 17.12.: Mathe und Deutsch gemischt; Herr Wetter kann ein Fach für alle wählen */
    let info = { fach: "Mathe", thema: "Kopfrechnen" };
    const U = window.HofUebungen, wurf = Math.random();
    if (U && (deutsch ? wurf < .45 : wurf < .7)){   /* Pipo 18.12.: «tausende verschiedene Mathe- und Deutsch-Übungen im Hintergrund» (hof-uebungen.js) */
      const u = deutsch ? U.deutsch() : U.mathe(); info = { fach: deutsch ? "Deutsch" : "Mathe", thema: u.thema };
      const kopf = `<div class="kh-at">${rh ? `Aufgabe ${rh.i} von ${rh.n} · ` : ""}${info.fach} · ${E(u.thema)}</div>`;
      if (u.opts){
        a.innerHTML = `<div class="kh-ak">${kopf}<div class="kh-wort kh-satz">${E(u.frage)}</div><div class="kh-wahl">${u.opts.map((o, i) => `<button data-i="${i}">${E(o)}</button>`).join("")}</div><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
        a.querySelectorAll("[data-i]").forEach(b => b.onclick = () => ende(u.opts[+b.dataset.i] === u.richtig, u.loesung));
      } else {
        a.innerHTML = `<div class="kh-ak">${kopf}<div class="kh-wort kh-satz">${E(u.frage)}</div><div class="kh-wort"><input inputmode="${/^[\d.]+$/.test(u.richtig) ? "decimal" : "text"}" autocomplete="off" aria-label="Antwort" class="kh-ein"></div><button class="kh-los" data-act="pruefen">Fertig</button><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
        const ein = a.querySelector("input"); setTimeout(() => ein.focus(), 30);
        const go = () => ende(U.pruefen(ein.value, u.richtig), u.loesung);
        ein.onkeydown = e => { if (e.key === "Enter") go(); }; a.querySelector("[data-act=pruefen]").onclick = go;
      }
    } else if (deutsch && window.HofDeutsch && (!window.BIBER_WOERTER || Math.random() < .64)){   /* Grammatik + Gross/Klein (hof-deutsch.js) */
      const d = window.HofDeutsch.neu(); info = { fach: "Deutsch", thema: d.thema };
      a.innerHTML = `<div class="kh-ak"><div class="kh-at">${rh ? `Aufgabe ${rh.i} von ${rh.n} · ` : ""}Deutsch · ${E(d.thema)}</div><div class="kh-wort kh-satz">${E(d.vor)}${d.wort === "?" ? `<span class="kh-luecke">?</span>` : `<b>${E(d.wort)}</b>`}${E(d.nach)}</div><div class="kh-wahl">${d.opts.map((o, i) => `<button data-i="${i}">${E(o)}</button>`).join("")}</div><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
      a.querySelectorAll("[data-i]").forEach(b => b.onclick = () => ende(d.opts[+b.dataset.i] === d.richtig, d.loesung));
    } else if (deutsch && window.BIBER_WOERTER){
      const st = ["s1", "s2"][Math.floor(Math.random() * 2)], th = Object.keys(window.BIBER_WOERTER[st]), thema = th[Math.floor(Math.random() * th.length)], w = window.BIBER_WOERTER[st][thema], wort = w[Math.floor(Math.random() * w.length)].split("|");
      const opt = thema.split(" oder "); info = { fach: "Deutsch", thema };
      a.innerHTML = `<div class="kh-ak"><div class="kh-at">${rh ? `Aufgabe ${rh.i} von ${rh.n} · ` : ""}Deutsch · ${E(thema)}</div><div class="kh-wort">${E(wort[0])}<span class="kh-luecke">?</span>${E(wort[2] || "")}</div><div class="kh-wahl">${opt.map(o => `<button data-o="${E(o)}">${E(o)}</button>`).join("")}</div><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
      a.querySelectorAll("[data-o]").forEach(b => b.onclick = () => ende(b.dataset.o === wort[1], wort[0] + wort[1] + (wort[2] || "")));
    } else {
      const k = window.KopfAufgaben ? window.KopfAufgaben.neu("gemischt", 1) : { f: "6 · 7", a: 42 };
      a.innerHTML = `<div class="kh-ak"><div class="kh-at">${rh ? `Aufgabe ${rh.i} von ${rh.n} · ` : ""}Mathe · Kopfrechnen</div><div class="kh-wort">${E(k.f)} = <input inputmode="numeric" autocomplete="off" aria-label="Antwort" class="kh-ein"></div><button class="kh-los" data-act="pruefen">Fertig</button><button class="kh-link" data-act="abbrechen">Abbrechen</button></div>`;
      const ein = a.querySelector("input"); setTimeout(() => ein.focus(), 30);
      const go = () => ende(window.KopfAufgaben ? window.KopfAufgaben.richtig(ein.value, k.a) : +ein.value === k.a, `${k.f} = ${k.a}`);
      ein.onkeydown = e => { if (e.key === "Enter") go(); }; a.querySelector("[data-act=pruefen]").onclick = go;
    }
    a.querySelector("[data-act=abbrechen]").onclick = () => { a.hidden = true; fertig(false); };
    /* Pipo 18.12.: Taler (von Gästen, Bestellungen, Tierpark) bezahlen auch Arbeiten */
    const tl = S.lager.taler || 0, ak = a.querySelector(".kh-ak");
    if (ak){ const tb = document.createElement("button"), zuWenig = tl < TALER_ARBEIT; tb.className = "kh-talerknopf" + (zuWenig ? " zu" : "");
      tb.innerHTML = `<i class="kh-muenze" aria-hidden="true"></i><b>Mit ${TALER_ARBEIT} Talern bezahlen</b><small>${zuWenig ? `Zu wenig Taler: Dorfkasse ${tl}` : `Dorfkasse: ${tl} Taler`}</small>`;
      if (zuWenig) tb.dataset.nein = `Zu wenig Taler: ${TALER_ARBEIT} nötig, in der Dorfkasse sind ${tl}`; ak.appendChild(tb);
      tb.onclick = () => { if ((S.lager.taler || 0) < TALER_ARBEIT){ tb.querySelector("small").textContent = `Noch ${TALER_ARBEIT - (S.lager.taler || 0)} Taler fehlen`; return; } S.lager.taler -= TALER_ARBEIT; log(S.ich, `hat eine Arbeit mit ${TALER_ARBEIT} Talern bezahlt`); speichern(); oben(); tb.disabled = true; schildEnde(ak, null, "Bezahlt!"); setTimeout(() => { a.hidden = true; fertig(true); }, 650); }; }
    function ende(ok, loesung){
      serie = ok ? serie + 1 : 0;
      /* für die Lehrer-Ansicht: richtig/falsch pro Kind und die letzten Fehler */
      const st = ((S.statistik ||= {})[S.ich] ||= { r: 0, f: 0, m: [0, 0], d: [0, 0] }), fi = info.fach === "Mathe" ? "m" : "d";
      if (ok){ st.r++; st[fi][0]++; } else { st.f++; st[fi][1]++; S.fehler = [{ n: S.ich, fach: info.fach, thema: info.thema, l: String(loesung).slice(0, 80), t: Date.now() }, ...(S.fehler || [])].slice(0, 60); }
      const sTxt = ok && serie >= 3 ? `<p class="kh-serie">Serie: ${serie} richtig in Folge! Doppelte Ernte.</p>` : ok && serie === 2 ? `<p class="kh-serie klein">Noch eine richtig, dann gibt es doppelt!</p>` : "";
      a.innerHTML = `<div class="kh-ak ${ok ? "ok" : "falsch"}"><div class="kh-at">${ok ? "Richtig!" : "Leider falsch"}</div>${sTxt}<div class="kh-wort klein">${E(loesung)}</div>${ok ? "" : rh ? `<p>Schade! Du musst ${rh.n} Aufgaben hintereinander richtig lösen. Du beginnst wieder bei Aufgabe 1.</p>` : `<p>Probier es gleich nochmals mit einer neuen Aufgabe.</p>`}<button class="kh-los" data-act="weiter">${ok ? (rh && rh.i < rh.n ? "Nächste Aufgabe" : "Los an die Arbeit") : rh ? "Von vorne beginnen" : "Neue Aufgabe"}</button></div>`;
      a.querySelector("[data-act=weiter]").onclick = () => { a.hidden = true; if (ok) fertig(true); else if (rh) rh.neu(); else aufgabe(fertig); };
      schildEnde(a.querySelector(".kh-ak"), ok, ok ? "Richtig!" : "Nochmals!");
    }
  }

  /* Kleine Bilder (Symbole) für Lager, Kosten und Katalog */
  const urlCache = {};
  const urlZuWare = new Map();   /* Pipo 18.12.: Symbol antippen/darüberfahren = woher kommt die Ware */
  function symbolUrl(k){
    if (urlCache["s" + k]) return urlCache["s" + k];
    const u = symbolUrlNeu(k); urlZuWare.set(u, k); return u;
  }
  function symbolUrlNeu(k){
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
      else if (window.KlassenHofInnen && KlassenHofInnen.symbol(gg, k)) {}
      else { pflanze(gg, k, 3, 4, 9, false); }
      return umriss(c).toDataURL();
    })();
  }
  function gebUrl(d){ return urlCache["g" + d.id] ||= gebaeudeBild(d, 1, 0).c.toDataURL(); }
  function dekoUrl(id){ return urlCache["d" + id] ||= dekoBild(id).toDataURL(); }
  function eselUrl(){ return urlCache.esel ||= eselBild().toDataURL(); }
  function kindUrl(aus, zopf){ return urlCache["k" + JSON.stringify(aus) + zopf] ||= kind(0, aus, false, zopf).toDataURL(); }
  const npcUrl = aus => urlCache["n" + JSON.stringify(aus)] ||= kind(0, aus, false).toDataURL();

  let wannZ = 0;
  /* Pipo 18.12.: «die Meldungen buggen immer wieder rein» → nur neu zeichnen, wenn sich etwas geändert hat; nur eine wirklich neue Meldung gleitet herein */
  let buchAlt = "", buchErste = "";
  function buchZeigen(){ const buch = ov && ov.querySelector(".kh-buch"); if (!buch) return; const L = S.log.filter(e => !pipoName(e.n)).slice(0, 4), key = JSON.stringify(L.map(e => [e.n, e.w, e.t]));
    if (key === buchAlt && buch.childElementCount) return; buchAlt = key; const erste = L[0] ? JSON.stringify([L[0].n, L[0].w, L[0].t]) : "", neu = buchErste && erste !== buchErste; buchErste = erste;
    buch.innerHTML = L.map((e, i) => `<div${i === 0 && neu ? ' class="neu"' : ""}>${e.t ? `<small class="kh-wann" data-t="${+e.t}">${E(wannText(e.t))}</small>` : ""}<b>${E(nameZeig(e.n))}</b> ${E(e.w)}</div>`).join(""); }
  function oben(){
    if (!ov) return;
    const l = lv(), a = D().xpFuer(l), b = D().xpFuer(l + 1), q = l >= D().LEVEL ? 100 : Math.round((S.xp - a) / (b - a) * 100), gl = dorfGlanz();
    const warte = wartetAufSterne();
    ov.querySelector(".kh-lv").innerHTML = `<span class="kh-lvz">${l}</span><span class="kh-lvt"><b>Dorf-Level ${l}${warte ? ` <span class="kh-lvst">★ ${S.lvSterne || 0}/${sterneFuer(l + 1)}</span>` : ""}</b><span class="kh-bar${warte ? " gold" : ""}"><i style="width:${Math.min(100, q)}%"></i></span></span>`;
    ov.querySelector(".kh-gl").innerHTML = `<span>Dorfglanz</span><span class="kh-bar ${gl < 30 ? "rot" : gl < 60 ? "gelb" : ""}"><i style="width:${gl}%"></i></span><b>${gl} %</b>`;
    const fach = ov.querySelector(".kh-fach"); fach.innerHTML = window.KlassenHofMehr ? KlassenHofMehr.kopf() : "";
    ov.querySelector(".kh-spieler").innerHTML = `<img src="${kind(0, meinAus(), false).toDataURL()}" alt=""><span>${E(S.ich === "Du" ? "Name eingeben" : S.ich)}</span>`;
    buchZeigen();
  }
  function panel(art){
    if (art === "sterne"){ if (window.KlassenHofMehr) KlassenHofMehr.sternenladen(); return; }   /* Pipo 18.12.: Sterne-Shop in der Leiste */
    if (art === "auftraege"){ if (window.KlassenHofAuftrag) KlassenHofAuftrag.menu(); return; }
    if (art === "buch"){ if (window.KlassenHofGlanz) KlassenHofGlanz.buchMenu(); return; }
    if (art === "meins"){ if (window.KlassenHofZimmer) KlassenHofZimmer.meinsMenu(); return; }   /* Pipo 20.12.: Begleittier + eigenes Zimmer */
    if (art === "lager"){
      const sachen = Object.keys(D().SACHEN).filter(k => S.lager[k] > 0);
      menu("Lager der Klasse", `<p>Alles, was ihr geerntet und gemacht habt. Es gehört allen.</p><div class="kh-lager">${sachen.map(k => `<div><img src="${symbolUrl(k)}" alt=""><b>${S.lager[k]}</b><span>${E(D().SACHEN[k].name)}</span></div>`).join("") || "<p>Noch leer.</p>"}</div>${lagerBuchZeigen().length ? `<div class="kh-titel2">Lagerbuch: wer was gebracht und gebraucht hat</div><div class="kh-lagerbuch">${lagerBuchZeigen().map(e => `<div><b>${E(e.n)}</b> <span>${E(e.w)}</span><span class="kh-lbd">${Object.entries(e.d).map(([k, v]) => `<i class="${v > 0 ? "plus" : "minus"}">${k === "taler" ? `<span class="kh-btaler" role="img" aria-label="Taler">T</span>` : `<img src="${symbolUrl(k)}" alt="${E((D().SACHEN[k] || { name: k }).name)}">`}${v > 0 ? "+" : "−"}${Math.abs(v)}</i>`).join("")}</span></div>`).join("")}</div>` : ""}${Object.values(S.dekoLager || {}).some(n => n > 0) ? `<div class="kh-titel2">Dekolager</div><div class="kh-lager">${Object.entries(S.dekoLager).filter(([, n]) => n > 0).map(([id, n]) => `<div><img src="${dekoUrl(id)}" alt=""><b>${n}</b><span>${E((D().DEKO.find(d => d.id === id) || { name: "Gold-Deko" }).name)}</span></div>`).join("")}</div><p class="kh-klein">Tippe auf freie Wiese, um eingelagerte Deko wieder aufzustellen.</p>` : ""}`, [], true);
    }
    if (art === "rang"){
      const r = rangListe();
      const aus = figurVon, zopf = n => (KLASSE.find(k => k.n === n) || {}).zopf;
      menu("Baumeister-Rangliste", `<p>Wer am meisten am Dorf gebaut hat: gebrachte Sachen, Deko, Putzen und fertige Gebäude.</p><ol class="kh-rang">${r.map(([n, p], i) => `<li class="${n === S.ich ? "ich" : ""}"><span class="kh-platz p${i + 1}">${i + 1}</span><img src="${kindUrl(aus(n), zopf(n))}" alt=""><b>${E(nameZeig(n))}${n === S.ich ? " (du)" : ""}</b><span>${p} Baupunkte</span></li>`).join("")}</ol>`, [], true);
    }
    if (art === "bauen"){
      const frei = PLAETZE.filter(p => !!hat(p.land) && !S.bau[p.id] && !hindernis(p)).length, l = lv();
      /* Pipo 18.12.: «zeige alle Gebäude, die man bauen kann, auch wenn das Level noch nicht reicht» */
      const alle = D().GEBAEUDE.filter(d => !d.fest).slice().sort((x, y) => x.lv - y.lv || x.name.localeCompare(y.name));
      const naechste = KATEGORIEN.map(([id, n]) => { const li = alle.filter(d => katVon(d) === id); return li.length ? `<div class="kh-titel2">${n} <small>${li.filter(d => d.lv <= l).length} von ${li.length} frei</small></div><div class="kh-balds">${li.map(d => `<div class="kh-bald${d.lv > l ? "" : " frei"}"><img src="${gebUrl(d)}" alt=""><b>${E(d.name)}</b><small>${d.lv > l ? `ab Level ${d.lv}` : "jetzt baubar"}</small><i>${E(d.macht || "")}</i></div>`).join("")}</div>` : ""; }).join("");
      menu("Bauen", `<p>Tippe im Dorf auf ein Schild mit Hammer. Frei: <b>${frei}</b> Plätze.</p>${naechste}`, [], true);
    }
  }

  /* ================= Öffnen / Schliessen ================= */
  function groesse(){
    const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight;
    /* Pipo 18.12.: «man muss evtl. zoomen, damit man spielen kann» → zoomPlus (Knöpfe, Ctrl+Mausrad, zwei Finger) */
    const mx = cam.gesetzt ? cam.x + cv.width / 2 : 0, my = cam.gesetzt ? cam.y + cv.height / 2 : 0;
    let basis = Math.max(2, Math.floor(Math.min(w / WW, h / WH) + .15));
    if (w / basis > WW + 40 && h / basis > WH) basis = Math.max(1, Math.floor(Math.min(w / WW, h / WH)));
    Z = Math.max(1, Math.min(7, basis + zoomPlus)); zoomPlus = Z - basis;
    cv.width = Math.ceil(w / Z); cv.height = Math.ceil(h / Z); cv.style.width = cv.width * Z + "px"; cv.style.height = cv.height * Z + "px";
    g.imageSmoothingEnabled = false; if (!cam.gesetzt){ cam.x = 15 * T - cv.width / 2; cam.y = 9 * T - cv.height / 2; cam.gesetzt = 1; } else { cam.x = mx - cv.width / 2; cam.y = my - cv.height / 2; } kamera(0, 0);
  }
  let zoomZeit = 0;
  function zoomen(d){ const n = performance.now(); if (n - zoomZeit < 180) return; zoomZeit = n; const alt = Z; zoomPlus += d; groesse(); if (Z === alt) zoomPlus -= d; }
  let schwung = null;   /* Pipo 18.12.: Kamera gleitet nach dem Ziehen sanft aus */
  function gleiten(dt){ if (!schwung || !schwung.los) return; const f = Math.pow(.9, dt / 16); schwung.x *= f; schwung.y *= f; kamera(schwung.x * dt / 16, schwung.y * dt / 16); if (Math.abs(schwung.x) + Math.abs(schwung.y) < .05) schwung = null; }
  function kamera(dx, dy){
    const mx = WW - cv.width, my = WH - cv.height;
    cam.x = mx > 0 ? Math.max(X0, Math.min(X0 + mx, cam.x + dx)) : X0 + mx / 2; cam.y = my > 0 ? Math.max(Y0, Math.min(Y0 + my, cam.y + dy)) : Y0 + my / 2;
  }
  function open(opt = {}){
    if (ov) return;
    S = laden(); altLv = lv(); lagerVorher = { ...S.lager };
    ov = document.createElement("div"); ov.className = "kh"; ov.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-nein]"); if (!b) return; e.stopPropagation(); e.preventDefault(); hinweis(erklaer(b.dataset.nein), true); }, true); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Klassenhof Sonnweid");
    /* ohne Namen: jeder Klick ausserhalb des Namensfensters zeigt wieder das Namensfenster (nur «Spiel verlassen» geht) */
    ov.addEventListener("click", e => { if (!pflicht || S.ich !== "Du") return; const t = e.target;
      if (t.closest && (t.closest(".kh-menu") || t.closest("[data-act=schliessen]"))) return;
      e.stopPropagation(); e.preventDefault(); const m = ov.querySelector(".kh-menu"); if (!m || m.hidden || !m.querySelector("[data-act=name]")) nameMenu();
      const w = m && m.querySelector(".kh-warn"); if (w){ w.hidden = false; w.textContent = "Zuerst deinen Namen eingeben und speichern."; } }, true);
    ["pointerdown", "touchstart", "wheel"].forEach(ev => ov.addEventListener(ev, e => { if (pflicht && S.ich === "Du" && e.target.tagName === "CANVAS"){ e.stopPropagation(); if (ev === "wheel") e.preventDefault(); } }, { capture: true, passive: false }));
    ov.innerHTML = `<div class="kh-kopf"><button class="kh-zu kh-verlassen" data-act="schliessen" title="Klassenhof schliessen, zurück zum Schülerbereich">Spiel verlassen</button><b class="kh-name">Klassenhof Sonnweid</b><button class="kh-spieler" data-act="spieler"></button><div class="kh-lv" data-act="level" role="button" tabindex="0" title="Was braucht es bis zum nächsten Level?"></div><div class="kh-gl"></div><button class="kh-kopfmehr" data-act="kopfmehr" aria-expanded="false" aria-label="Mehr anzeigen: Wetter, Wochenziel, Klassenauftrag, Rolle, online">Mehr</button><div class="kh-fach"></div></div>
      <div class="kh-welt"><canvas></canvas><div class="kh-zoom"><button data-act="zoomrein" aria-label="Näher">+</button><button data-act="zoomraus" aria-label="Weiter weg">−</button><button data-act="chat" class="kh-chatknopf" aria-label="Chat">Chat</button></div><div class="kh-buch" aria-live="polite"></div><div class="kh-menu" hidden></div><div class="kh-angeln" hidden></div><div class="kh-aufgabe" hidden></div></div>
      <div class="kh-leiste"><button class="kh-leisteauf" data-act="leiste" aria-expanded="false"><i class="kh-strich"></i>Menü</button><button data-p="bauen" data-k="Bauen"><i class="kh-ic ic-bauen"></i>Bauen</button><button data-p="lager" data-k="Lager"><i class="kh-ic ic-lager"></i>Lager</button><button data-p="rang" data-k="Rang"><i class="kh-ic ic-rang"></i>Rangliste</button><button data-p="sterne" data-k="Laden"><i class="kh-ic ic-stern">★</i>Sternenladen</button><button data-p="auftraege" data-k="Aufgaben"><i class="kh-ic ic-auftrag"></i>Aufgaben<span class="kh-punkt" hidden></span></button><button data-p="buch" data-k="Buch"><i class="kh-ic ic-buch"></i>Sammelbuch</button><button data-p="meins" data-k="Meins"><i class="kh-ic ic-meins"></i>Meins</button></div>`;
    document.body.appendChild(ov); document.body.classList.add("kh-offen");
    cv = ov.querySelector("canvas"); g = cv.getContext("2d");
    /* Pipo 18.12. «1»: Bäume und Büsche wiegen sich im Wind. Oben stärker als unten, bei Sturm mehr. */
    { const di = g.drawImage.bind(g); g.drawImage = (img, x, y, ...r) => {
      if (r.length || !img || !img._wind) return di(img, x, y, ...r);
      const sturm = window.KlassenHofMehr && KlassenHofMehr._wetter && KlassenHofMehr._wetter().art === "sturm", amp = (sturm ? 2.4 : 1.25) * img._wind;
      const s0 = Math.round(Math.sin(performance.now() / (sturm ? 650 : 1300) + x * .05 + y * .03) * amp); if (!s0) return di(img, x, y);
      const w = img.width, h = img.height, h1 = Math.round(h * .3), h2 = Math.round(h * .3), h3 = h - h1 - h2;
      di(img, 0, 0, w, h1, x + s0, y, w, h1); di(img, 0, h1, w, h2, x + Math.round(s0 / 2), y + h1, w, h2); di(img, 0, h1 + h2, w, h3, x, y + h1 + h2, w, h3); }; }
    boden = bodenEbene(S.land); neueLeute(); groesse(); oben();
    if (S.ich === "Du") pflichtName();
    /* Pipo 19.12. «auch jene, die immer noch keinen Namen haben, direkt auffordern»: alle 4 s nachschauen (z. B. nach neuer Namensrunde) */
    const namenWache = setInterval(() => { if (!ov){ clearInterval(namenWache); return; } if (S.ich === "Du" && !pflicht) pflichtName(); }, 4000);
    /* Symbole der Leiste als Pixelbilder */
    ov.querySelector(".ic-bauen").style.backgroundImage = `url(${symbolUrl("bretter")})`; ov.querySelector(".ic-lager").style.backgroundImage = `url(${symbolUrl("weizen")})`; ov.querySelector(".ic-rang").style.backgroundImage = `url(${pokalUrl()})`; ov.querySelector(".ic-auftrag").style.backgroundImage = `url(${symbolUrl("pakete")})`; if (window.KlassenHofGlanz) ov.querySelector(".ic-buch").style.backgroundImage = `url(${KlassenHofGlanz.buchIcon()})`; { const im = ov.querySelector(".ic-meins"); if (im) im.style.backgroundImage = `url(${tierUrl("katze")})`; }
    /* Waren-Symbol: Maus darüber = kurzer Satz, woher die Ware kommt; Antippen (ausserhalb von Knöpfen) = gleicher Satz */
    const tipp = document.createElement("div"); tipp.className = "kh-tipp"; tipp.hidden = true; ov.appendChild(tipp);
    const wareVon = el => el && el.tagName === "IMG" && urlZuWare.get(el.getAttribute("src"));
    const tippZeig = (el, k) => { const n = (D().SACHEN[k] || { name: k === "taler" ? "Taler" : k }).name, w = woHer(k);
      tipp.innerHTML = `<b>${E(n)}</b>${w ? `<span>${E(w)}</span>` : ""}`; tipp.hidden = false;
      const r = el.getBoundingClientRect(), o = ov.getBoundingClientRect(), tw = Math.min(280, o.width - 16);
      tipp.style.width = tw + "px"; tipp.style.left = Math.max(8, Math.min(o.width - tw - 8, r.left - o.left + r.width / 2 - tw / 2)) + "px";
      const unten = r.bottom - o.top + 8, h = tipp.offsetHeight; tipp.style.top = (unten + h > o.height - 8 ? r.top - o.top - h - 8 : unten) + "px"; };
    let tippBis = 0;
    ov.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const k = wareVon(e.target); if (k) tippZeig(e.target, k); });
    ov.addEventListener("pointerout", e => { if (e.pointerType === "mouse" && wareVon(e.target) && performance.now() > tippBis) tipp.hidden = true; });
    ov.addEventListener("click", e => { const k = wareVon(e.target);
      if (k && !e.target.closest("button, [data-act], [data-p], [data-geb], [data-laden], a")){ tippZeig(e.target, k); tippBis = performance.now() + 3500; clearTimeout(tipp._z); tipp._z = setTimeout(() => tipp.hidden = true, 3500); return; }
      if (!tipp.hidden && performance.now() > tippBis) tipp.hidden = true; }, true);
    ov.addEventListener("click", e => {
      const a = e.target.closest("[data-act]"), p = e.target.closest("[data-p]"), f = e.target.closest("[data-fach]");
      /* Pipo 18.12. «unten ein aufklappbares Menü, nur beim Handy»: Leiste auf/zu, nach einer Wahl wieder zu */
      { const l = ov.querySelector(".kh-leiste"), auf = a && a.dataset.act === "leiste" ? !l.classList.contains("auf") : false;
        if (auf || l.classList.contains("auf")){ l.classList.toggle("auf", auf); l.querySelector(".kh-leisteauf").setAttribute("aria-expanded", auf); } }
      /* Pipo 18.12. «die Handy-Version ist nicht angenehm»: auf dem Handy stehen Wetter, Wochenziel usw. hinter «Mehr» */
      { const k = ov.querySelector(".kh-kopf"), auf = a && a.dataset.act === "kopfmehr" ? !k.classList.contains("mehr-auf") : false;
        if (auf || k.classList.contains("mehr-auf")){ k.classList.toggle("mehr-auf", auf); const mb = k.querySelector(".kh-kopfmehr"); mb.setAttribute("aria-expanded", auf); mb.textContent = auf ? "Weniger" : "Mehr"; } }
      if (a && a.dataset.act === "schliessen") close(); else if (a && a.dataset.act === "zu") zu();
      else if (a && a.dataset.act === "chat") chatMenu(""); else if (a && a.dataset.act === "spieler") nameMenu(); else if (a && a.dataset.act === "level") levelMenu(); else if (a && a.dataset.act === "ziehen") ziehen(); else if (a && a.dataset.act === "aufhoeren") angelEnde(); else if (a && a.dataset.act === "zoomrein") zoomen(1); else if (a && a.dataset.act === "zoomraus") zoomen(-1);
      if (p) panel(p.dataset.p);
      if (f){ S.fach = f.dataset.fach; speichern(); oben(); }
    });
    /* Ziehen = Karte verschieben (Handy), Tippen = auswählen */
    let start = null, bewegt = false; const finger = new Map(); let pinch = null;
    cv.addEventListener("pointerdown", e => { schwung = null; finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size === 2){ const [a, b] = [...finger.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); bewegt = true; } start = [e.clientX, e.clientY]; if (finger.size === 1) bewegt = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointercancel", e => { finger.delete(e.pointerId); if (finger.size < 2) pinch = null; });
    cv.addEventListener("pointermove", e => {
      if (finger.has(e.pointerId)) finger.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && finger.size === 2){ const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > pinch * 1.35){ zoomen(1); pinch = d; } else if (d < pinch / 1.35){ zoomen(-1); pinch = d; } return; }
      if (start){ const dx = e.clientX - start[0], dy = e.clientY - start[1]; if (bewegt || Math.hypot(dx, dy) > 6){ bewegt = true; kamera(-dx / Z, -dy / Z); schwung = { x: -dx / Z * .5 + (schwung && !schwung.los ? schwung.x * .5 : 0), y: -dy / Z * .5 + (schwung && !schwung.los ? schwung.y * .5 : 0), t: performance.now() }; start = [e.clientX, e.clientY]; } return; }
      const [x, y] = tileAus(e), w = wasDa(x, y); hover = w ? (w.art === "platz" ? { x: w.p.x, y: w.p.y, w: w.p.w, h: w.p.h } : { x, y }) : null; cv.style.cursor = w ? "pointer" : "default";
    });
    cv.addEventListener("pointerup", e => { if (schwung) { if (bewegt && performance.now() - schwung.t < 90 && finger.size <= 1) schwung.los = true; else schwung = null; } finger.delete(e.pointerId); if (finger.size < 2) pinch = null; if (start && !bewegt){ if (angelSpiel) ziehen(); else klickKarte(e); } start = null; });
    /* Pipo 17.12.: «ich will scrollen können» → Mausrad/Trackpad (Shift = seitwärts) und Pfeiltasten */
    cv.addEventListener("wheel", e => { e.preventDefault(); if (e.ctrlKey || e.metaKey){ zoomen(e.deltaY < 0 ? 1 : -1); return; } const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cv.height : 1; let dx = e.deltaX * k, dy = e.deltaY * k; if (e.shiftKey && !dx){ dx = dy; dy = 0; } kamera(dx / Z, dy / Z); }, { passive: false });
    addEventListener("keydown", tasten);
    addEventListener("resize", groesse);
    if (window.KlassenHofOnline) KlassenHofOnline.start();
    if (window.KlassenHofWelt) KlassenHofWelt.knopf(ov);
    if (window.KlassenHofLehrer) setTimeout(() => ov && KlassenHofLehrer.auftragZeigen(), 4000);
    if (window.KlassenHofBesuch) setTimeout(() => ov && KlassenHofBesuch.anbieten(), 6000);   /* Pipo 18.12.: täglicher Besuch */
    raf = requestAnimationFrame(zeichnen);
    if (!localStorage.getItem(KEY)) setTimeout(() => hinweis("Hoi! Ich bin Esel Fridolin. Das ist euer gemeinsamer Hof: alle aus der Klasse arbeiten hier zusammen.", true), 500);
    namenPruefen();
    if (S.ich === "Du") setTimeout(() => { if (ov && S.ich === "Du") nameMenu(); }, 900);
    speichern();
    opt.vorher && opt.vorher(ov, () => {});
  }
  function pokalUrl(){ return urlCache.pokal ||= (() => { const [c, gg] = leinwand(12, 12); R(gg, 2, 1, 8, 5, "#f0c040"); R(gg, 3, 1, 2, 3, "#f8e080"); R(gg, 0, 2, 2, 3, "#f0c040"); R(gg, 10, 2, 2, 3, "#f0c040"); R(gg, 5, 6, 2, 3, "#d8a020"); R(gg, 3, 9, 6, 2, "#8a5a32"); return umriss(c).toDataURL(); })(); }
  function tasten(e){ if (!ov || /INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); kamera(d[0] * 3 * T, d[1] * 3 * T); }
  function close(){ if (!ov) return; pflicht = false; if (window.KlassenHofMusik) KlassenHofMusik.stopp(); if (window.KlassenHofOnline) KlassenHofOnline.stop(); angelSpiel = null; umzug = null; if (window.KlassenHofLern) KlassenHofLern.neu(); if (window.KlassenHofInnen) KlassenHofInnen.raus(); cancelAnimationFrame(raf); removeEventListener("resize", groesse); removeEventListener("keydown", tasten); ov.remove(); ov = null; document.body.classList.remove("kh-offen"); document.dispatchEvent(new CustomEvent("hof-zu")); }
  function bild(){ return `<img src="${(() => { const [c, gg] = leinwand(64, 48); R(gg, 0, 0, 64, 48, "#5aa843"); const d = gebaeudeBild(D().GEBAEUDE[0], 2, 0); gg.drawImage(d.c, 8, -2); return c.toDataURL(); })()}" alt="" style="width:100%;height:100%;image-rendering:pixelated;object-fit:cover">`; }
  /* Für die Vorschau: Zeit vorspulen (Felder wachsen) */
  /* Online-Spielstand (hof-online.js): neuer Stand vom Server, echte Kinder */
  /* Pipo 18.12.: «lösche alle Namen nochmals» → Herr Wetter erhöht S.namenRunde, dann wählt jedes Gerät seinen Namen neu */
  function namenPruefen(){
    const r = S.namenRunde || 0; let meine = 0; try { meine = +localStorage.getItem(KEY + ".runde") || 0; } catch (e){}
    if (r === meine) return;
    try { localStorage.setItem(KEY + ".runde", String(r)); localStorage.removeItem(KEY + ".name"); localStorage.removeItem(WECHSEL_KEY); } catch (e){}
    S.ich = "Du"; const ich = leute.find(l => l.ich); if (ich) ich.n = "Du"; oben();
    if (ov) setTimeout(() => { if (ov && S.ich === "Du") pflichtName(); }, 600);
  }
  function neuGeladen(landNeu){ if (!ov) return; figurTeilen(); namenPruefen(); chatPruefen(); if (landNeu){ boden = bodenEbene(S.land); rand = null; } tiereNeu(); oben(); }
  /* Pipo 18.12.: «ich kann andere Online-Spieler nicht anklicken» */
  const gewinkt = {};
  function kindMenu(l){
    const pkt = (S.rang && S.rang[l.n]) || 0, platz = rangListe().findIndex(e => e[0] === l.n) + 1;
    const tiere = (S.tiere || []).filter(t => t.pate === l.n).length;
    menu(E(nameZeig(l.n)), `<p>${E(!l.n || l.n === "Du" ? "Dieses Kind (noch ohne Namen)" : l.n)} ist gerade online im Dorf.</p><p>${window.KlassenHofGlanz && KlassenHofGlanz.rolleText(l.n) ? `Rolle: <b>${E(KlassenHofGlanz.rolleText(l.n))}</b><br>` : ""}Baupunkte: <b>${pkt}</b>${platz ? ` (Platz ${platz} der Rangliste)` : ""}${tiere ? `<br>Götti oder Gotti von ${tiere} ${tiere === 1 ? "Tier" : "Tieren"}` : ""}</p>`,
      [{ t: "Winken", sub: "deine Figur winkt", go: () => { zu(); const ich = leute.find(x => x.ich); if (ich){ ich.tun = 1200; ich.wz = ""; ich.tunT0 = performance.now(); setTimeout(() => { ich.tun = 0; }, 1200); funken(l.x, l.y - 20, "#f0c040"); }
          if (!gewinkt[l.id] || Date.now() - gewinkt[l.id] > 60000){ gewinkt[l.id] = Date.now(); log(S.ich, `hat ${l.n} zugewinkt`); speichern(); } hinweis(`Du winkst ${l.n} zu.`); } },
       { t: "Nachricht schicken", sub: "mit fertigen Sätzen", go: () => chatMenu(l.n) },
       ...(l.n && l.n !== "Du" && window.KlassenHofZimmer && KlassenHofZimmer.zimmer(l.n) ? [{ t: "Zimmer besuchen", sub: "und ein Herz geben", go: () => KlassenHofZimmer.oeffnen(l.n) }] : []),
       ...(l.n && window.KlassenHofBegleit && KlassenHofBegleit.von(l.n) ? [{ t: "Begleittier ansehen", sub: KlassenHofBegleit.von(l.n).n, go: () => KlassenHofBegleit.fremd(l.n) }] : []),
       { t: "Hinlaufen", sub: "zu " + E(!l.n || l.n === "Du" ? "diesem Kind" : l.n), go: () => { zu(); hinLaufen(l.x + 10, l.y, null); } }]);
  }
  /* Pipo 18.12.: «Chatfunktion … nur mit vorgefertigten Chats möglich» → nur feste Sätze, kein freier Text */
  const CHAT = ["Hallo!", "Tschüss!", "Danke!", "Super gemacht!", "Wollen wir zusammen arbeiten?", "Hilfst du mir?", "Ja, gerne!", "Nein, danke.", "Komm zu mir!", "Ich komme!",
    "Ich giesse die Felder.", "Ich ernte die Felder.", "Ich hacke Holz.", "Ich hole Steine.", "Ich füttere die Tiere.", "Wir brauchen Holz.", "Wir brauchen Steine.", "Wir brauchen Taler.",
    "Was sollen wir bauen?", "Lass uns das Rathaus ausbauen!", "Schau dir mein Tier an!", "Das Dorf sieht toll aus!", "Bis morgen!", "Gute Idee!",
    /* Pipo 18.12.: «Was sollen wir bauen» muss eine Antwort haben → Antworten (neue Sätze immer HINTEN anhängen, der Chat speichert die Nummer) */
    "Einen Stall für Tiere!", "Ein Gehege für den Tierpark!", "Ein neues Haus!", "Eine Werkstatt!", "Mehr Felder!", "Etwas am Strand!", "Deko für das Dorf!", "Ich weiss es noch nicht.",
    "Was machst du gerade?", "Wo bist du?", "Ich bin im Dorf.", "Ich bin in einem Haus.", "Ich bin am Strand.", "Was brauchen wir?", "Wie geht es dir?", "Mir geht es gut!",
    "Ich muss jetzt gehen.", "Später vielleicht.", "Ich helfe dir!",
    /* Pipo 18.12.: «noch viel mehr Chat-Nachrichten, aber schlau ordnen» (ab Nummer 43) */
    "Guten Morgen!", "Guten Abend!", "Willkommen im Dorf!", "Schön, dass du da bist!", "Bis später!", "Gute Nacht!", "Hast du Zeit?", "Wer hilft mir?", "Was ist dein Lieblingstier?", "Wie heisst dein Tier?", "Wo finde ich Holz?", "Wo finde ich Steine?", "Wer giesst die Felder?", "Kommst du mit zum See?", "Wollen wir angeln gehen?", "Wollen wir zum Bahnhof gehen?", "Welches Level haben wir?", "Was machen wir zuerst?", "Ja, klar!", "Nein, leider nicht.", "Vielleicht.", "Ich habe gerade keine Zeit.", "Ich komme gleich.", "Einen Moment, bitte.", "Das weiss ich nicht.", "Ich mache das!", "Gute Frage!", "Der Schneeleopard!", "Die Lemuren!", "Der Panda!", "Die Kühe!", "Die Hühner!", "Die Pferde!", "Schau im Gehege nach!", "Im Wald.", "Im Steinbruch.", "Ich bin am See.", "Ich bin beim Bahnhof.", "Ich bin in der Altstadt.", "Ich bin im Rathaus.", "Ich säe Weizen.", "Ich angle.", "Ich putze die Häuser.", "Ich backe Brot.", "Ich mache Mehl.", "Ich stimme beim Bauen ab.", "Ich verkaufe Waren.", "Wir brauchen Weizen.", "Wir brauchen Mehl.", "Wir brauchen Bretter.", "Ich bringe Holz ins Lager.", "Zuerst die Felder!", "Zuerst bauen wir!", "Stimmst du mit Ja?", "Ich stimme mit Ja!", "Ich stimme mit Nein.", "Eine Windmühle!", "Eine Bäckerei!", "Lass uns ein Haus ausbauen!", "Toll!", "Wow, ist das schön!", "Das hast du gut gemacht!", "Danke für deine Hilfe!", "Gern geschehen!", "Das macht Spass!", "Wir sind ein gutes Team!", "Entschuldigung!", "Kein Problem!", "Mir ist langweilig.", "Ich bin müde.", "Mir geht es nicht so gut.", "Warte auf mich!", "Folge mir!", "Treffen wir uns beim Rathaus?", "Treffen wir uns beim Brunnen?", "Schau oben nach!",
    /* Pipo 18.12.: «ich will auch immer Antworten auf die Sätze» → Antwort-Sätze (ab Nummer 119) */
    "Okay!", "Wie schön!", "Das freut mich!", "Oh, schade!", "Gute Besserung!", "Viel Spass!", "Ich warte auf dich.", "Ich komme mit!", "Ich auch!", "Danke, du auch!", "Danke, das ist lieb!", "Ich helfe mit!", "Ich hole Holz!", "Ich verdiene Taler.", "Gute Arbeit!", "Das Tier mag ich auch!", "Komm doch mit!", "Ich schaue es mir an!"];
  /* Zu jeder Frage passende Antworten; sie stehen im Chat zuoberst, wenn jemand die Frage gestellt hat */
  /* Zu JEDEM Satz passende Antworten (Pipo 18.12.); sie stehen im Chat zuoberst, wenn jemand etwas zu dir oder allen gesagt hat */
  const CHAT_ANTWORT = { 0: [0, 43, 45, 46], 1: [1, 22, 47, 48], 2: [106, 110, 119], 3: [129, 2, 121], 4: [6, 61, 7, 41, 64], 5: [42, 61, 65, 7, 64], 6: [3, 121, 119], 7: [110, 122, 119], 8: [9, 65, 66, 64], 9: [125, 119, 102], 10: [130, 133, 104], 11: [130, 133, 104], 12: [130, 133, 104], 13: [130, 133, 104], 14: [130, 120, 104], 15: [131, 12, 93, 31], 16: [13, 130, 31], 17: [89, 132, 130], 18: [24, 25, 26, 27, 28, 29, 30, 99, 100, 19, 101, 31], 19: [23, 97, 63], 20: [136, 120, 103], 21: [121, 127, 108], 22: [22, 1, 128], 23: [2, 121, 119], 24: [23, 97, 63], 25: [23, 97, 63], 26: [23, 97, 63], 27: [23, 97, 63], 28: [23, 130, 83], 29: [23, 97, 63], 30: [23, 130, 103], 31: [119, 23, 67], 32: [10, 11, 12, 13, 14, 83, 84, 85, 86, 87, 89], 33: [34, 35, 36, 77, 78, 79, 80, 81, 82], 34: [9, 125, 119], 35: [9, 125, 119], 36: [9, 124, 126], 37: [15, 16, 17, 90, 91, 92, 28, 31], 38: [39, 113, 112, 111], 39: [121, 127, 120], 40: [1, 22, 47, 48], 41: [119, 125, 122], 42: [105, 2, 108], 43: [43, 0, 46], 44: [44, 0, 46], 45: [2, 129, 121], 46: [129, 127, 121], 47: [47, 1, 22], 48: [48, 128, 1], 49: [61, 65, 66, 64, 41], 50: [42, 68, 65], 51: [70, 71, 72, 73, 74, 75, 76], 52: [76, 67], 53: [77, 67], 54: [78, 67], 55: [68, 10, 64], 56: [61, 65, 62, 41], 57: [61, 6, 62, 41], 58: [61, 6, 62, 41], 59: [118, 67], 60: [94, 95, 15, 16, 67], 61: [3, 121, 119], 62: [122, 110, 119], 63: [119, 41, 23], 64: [122, 110, 41], 65: [125, 119, 102], 66: [125, 119, 110], 67: [110, 119, 67], 68: [105, 2, 104], 69: [2, 67, 119], 70: [134, 120, 127], 71: [134, 120, 127], 72: [134, 120, 127], 73: [134, 120, 127], 74: [134, 120, 127], 75: [134, 120, 127], 76: [136, 119, 2], 77: [2, 126, 119], 78: [2, 126, 119], 79: [126, 9, 124], 80: [126, 9, 119], 81: [126, 9, 120], 82: [9, 126, 119], 83: [130, 133, 104], 84: [124, 126, 120], 85: [133, 104, 2], 86: [120, 133, 105], 87: [133, 104, 130], 88: [97, 119, 133], 89: [133, 132, 104], 90: [83, 130, 31], 91: [87, 130, 31], 92: [130, 119, 31], 93: [105, 2, 133], 94: [119, 23, 130], 95: [119, 23, 130], 96: [97, 98, 63], 97: [2, 3, 119], 98: [122, 119, 63], 99: [23, 97, 63], 100: [23, 97, 63], 101: [23, 97, 63], 102: [2, 121, 127], 103: [2, 121, 127], 104: [2, 129, 121], 105: [106, 110, 119], 106: [119, 121, 108], 107: [127, 121, 108], 108: [127, 121, 3], 109: [110, 119, 122], 110: [2, 119, 121], 111: [135, 8, 126], 112: [48, 1, 47], 113: [123, 42, 122], 114: [125, 119, 65], 115: [9, 126, 119], 116: [61, 65, 62, 9], 117: [61, 65, 62, 9], 118: [2, 119, 67], 119: [2, 119, 121], 120: [2, 121, 127], 121: [127, 2, 119], 122: [110, 119, 41], 123: [2, 129, 119], 124: [2, 128, 119], 125: [65, 9, 2], 126: [3, 6, 121], 127: [121, 108, 119], 128: [119, 121, 1], 129: [106, 110, 121], 130: [105, 2, 108], 131: [105, 2, 133], 132: [3, 133, 104], 133: [2, 129, 121], 134: [127, 121, 119], 135: [126, 9, 62], 136: [119, 2, 120] };
  const CHAT_GRUPPEN = [["Grüssen", [0, 43, 44, 45, 46, 1, 22, 47, 48, 40]],
    ["Fragen", [4, 5, 49, 50, 18, 60, 32, 33, 37, 38, 51, 52, 53, 54, 55, 56, 57, 58, 59, 96, 116, 117]],
    ["Antworten", [6, 61, 119, 7, 62, 63, 41, 65, 66, 125, 64, 2, 128, 129, 106, 110, 67, 31, 68, 42, 130, 126, 135, 127, 23, 69, 118, 136]],
    ["Arbeiten", [10, 11, 12, 13, 14, 83, 84, 85, 86, 87, 88, 89, 132, 131, 93, 15, 16, 17, 90, 91, 92, 94]],
    ["Bauen", [24, 25, 26, 27, 28, 29, 30, 99, 100, 19, 101, 95, 97, 98]],
    ["Tiere", [20, 70, 71, 72, 73, 74, 75, 76]],
    ["Treffen", [8, 9, 114, 115, 116, 117, 34, 35, 36, 77, 78, 79, 80, 81, 82]],
    ["Gefühle", [3, 102, 103, 120, 121, 104, 133, 105, 21, 107, 108, 134, 124, 39, 113, 112, 111, 122, 123, 109]]];
  let chatReiter = "Fragen";
  let chatGesehen = 0;
  /* Pipo 18.12.: «eine Chatfunktion nur für mich» → Herr Wetter (Pipos Konto oder Lehrer-Passwort) darf eigenen Text schreiben, Kinder nur feste Sätze */
  const chatText = c => c.x || CHAT[c.s] || "";
  let lehrerChat = false;
  const pipoKonto = () => { try { const k = JSON.parse(localStorage.getItem("konto.stand")); return !!(k && k.uid && PIPO_MAIL.includes(k.mail)); } catch (e){ return false; } };
  function chatSenden(an, i, x){
    const e = { n: S.ich, an: an || "", s: x ? -1 : i, z: jetzt() }; if (x) e.x = x;
    S.chat = (S.chat || []).concat([e]).slice(-30); const txt = chatText(e);
    log(S.ich, an ? `schreibt ${an}: «${txt}»` : `sagt allen: «${txt}»`);
    const ich = leute.find(x => x.ich); if (ich){ ich.sagt = txt; ich.sagtBis = performance.now() + 6000; }
    speichern(); zu(); hinweis(an ? `Nachricht an ${an} geschickt.` : "Nachricht an alle geschickt.");
  }
  function chatAuswahl(an){
    const knopf = i => `<button type="button" data-chat="${i}">${E(CHAT[i])}</button>`;
    const antw = c => CHAT_ANTWORT[c.s] || (c.x ? [119, 61, 2, 23, 62] : null);   /* eigener Text von Herrn Wetter: allgemeine Antworten */
    const frage = (S.chat || []).filter(c => c.n !== S.ich && (!c.an || c.an === S.ich) && (!an || c.n === an) && antw(c) && c.z > jetzt() - 600000).pop();
    const oben = frage ? `<p class="kh-chatgr frage">Antwort an ${E(nameZeig(frage.n))} auf «${E(chatText(frage))}»</p><div class="kh-chat">${antw(frage).map(knopf).join("")}</div>` : "";
    /* Reiter: nur eine Gruppe auf einmal, damit die vielen Sätze übersichtlich bleiben */
    const gr = CHAT_GRUPPEN.find(([n]) => n === chatReiter) || CHAT_GRUPPEN[0];
    return oben + `<div class="kh-kats kh-chatreiter">${CHAT_GRUPPEN.map(([n]) => `<button type="button" class="${n === gr[0] ? "an" : ""}" data-chatreiter="${n}">${n}</button>`).join("")}</div><div class="kh-chat">${gr[1].map(knopf).join("")}</div>`;
  }
  function chatMenu(an){
    const alt = (S.chat || []).filter(c => !an || c.an === an || c.n === an || !c.an).slice(-8).reverse()
      .map(c => `<li><b>${E(c.n)}</b>${c.an ? " an " + E(c.an === S.ich ? "dich" : c.an) : ""}: ${E(chatText(c))}</li>`).join("");
    const frei = pipoKonto() || lehrerChat;
    const eigen = frei ? `<p class="kh-chatgr frage">Eigener Text (nur Herr Wetter)</p><div class="kh-nein kh-chatfrei"><input maxlength="140" placeholder="Nachricht schreiben" aria-label="Eigene Nachricht"><button type="button" class="kh-knopf klein" data-chatfrei="1"><b>Senden</b></button></div>`
      : `<details class="kh-chatlehrer"><summary>Herr Wetter: eigenen Text schreiben</summary><div class="kh-nein"><input type="password" placeholder="Passwort" aria-label="Passwort"><button type="button" class="kh-knopf klein" data-chatpw="1"><b>Freischalten</b></button></div></details>`;
    const m = menu(an ? "Nachricht an " + E(an) : "Chat mit allen", `${frei ? "" : "<p>Wähle einen Satz.</p>"}${eigen}
      ${chatAuswahl(an)}${alt ? `<p><b>Zuletzt</b></p><ul class="kh-chatliste">${alt}</ul>` : ""}`, [], true);
    const box = m || ov;
    box.querySelectorAll("[data-chat]").forEach(b => b.onclick = () => chatSenden(an, +b.dataset.chat));
    box.querySelectorAll("[data-chatreiter]").forEach(b => b.onclick = () => { chatReiter = b.dataset.chatreiter; chatMenu(an); });
    const fb = box.querySelector("[data-chatfrei]"); if (fb){ const inp = fb.parentNode.querySelector("input"); const los = () => { const t = String(inp.value).replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 140); if (t) chatSenden(an, -1, t); };
      fb.onclick = los; inp.onkeydown = e => { if (e.key === "Enter") los(); }; }
    const pb = box.querySelector("[data-chatpw]"); if (pb) pb.onclick = async () => { const ok = (await sha(String(pb.parentNode.querySelector("input").value).trim())) === LEHRER_HASH; if (ok){ lehrerChat = true; chatMenu(an); } else hinweis("Das Passwort stimmt nicht."); };
  }
  function chatPruefen(){
    if (!chatGesehen) chatGesehen = jetzt() - 60000;   /* beim Öffnen nur Nachrichten der letzten Minute */
    const neu = (S.chat || []).filter(c => c.z > chatGesehen && c.n !== S.ich);
    for (const c of neu){
      const l = leute.find(x => x.echt && x.n === c.n); if (l){ l.sagt = chatText(c); l.sagtBis = performance.now() + 7000; }
      if (!c.an || c.an === S.ich) hinweis(`${c.n}${c.an ? " an dich" : ""}: «${chatText(c)}»`, true);
    }
    if (neu.length) chatGesehen = Math.max(...neu.map(c => c.z));
  }
  function echte(liste){
    if (!ov) return; const ids = new Set(liste.map(k => k.id));
    leute = leute.filter(l => !l.echt || ids.has(l.id));
    for (const k of liste){
      let l = leute.find(x => x.echt && x.id === k.id);
      if (!l){ l = { id: k.id, n: k.n, aus: k.aus || ICH_AUS, x: k.x || 10 * T + 8, y: k.y || 12 * T + 12, ziel: null, warte: 0, f: 0, hinten: false, arbeit: 0, echt: true }; leute.push(l); }
      l.n = k.n; if (k.aus && k.aus.h) l.aus = k.aus; if (k.x && k.y && Math.hypot(k.x - l.x, k.y - l.y) > 4) l.dort = [k.x, k.y];
    }
    oben();
  }
  window.KlassenHof = { open, close, offen: () => !!ov, bild, _namenPruefen: () => ov && namenPruefen(), _neuGeladen: neuGeladen, _lagerAbgleich: lagerAbgleich, _echte: echte, _S: () => S, _cam: () => ({ x: cam.x, y: cam.y, Z }), _schau: (x, y) => { cam.x = x; cam.y = y; kamera(0, 0); },
    _cam: () => ({ ...cam, Z }),
    _weg: (a, b, c, d) => wegSuchen(a, b, c, d),
    _innen: () => ({ chef, pipoStill, pipoName, laufBild, inGroesse, figurVon, dekoName, gebX, gebY, lampen, tierMenu, nameZeig, kindMenu, erklaer, fehltText, tierSprite, bodenTyp, wasDa, felsBild, lehrerOk: async pw => (await sha(pw)) === LEHRER_HASH, S, gebaeudeBild, versetzen, einrichten, lv, menu, zu, aufgabe, arbeit, gib, log, speichern, oben, hinweis, funken, zahl, symbolUrl, dekoUrl, tierUrl, kindUrl, E, sauber, gebDef, glanz, tierGlueck, feldStufe, pflanzeDef, tierArt, jetzt, levelPruefen, leute: () => leute, tiere: () => tiere, PLAETZE, FELDER, T, KLASSE, ICH_AUS, fischWuerfeln, fischCm, fangBuchen, fischImg, unanstaendig, ov: () => ov, R, rnd: () => Math.random(),
      XA, YA, ALT, WEG, BACH, hash2, noise, K, WASSER, lauf,
      baumBild, steinBild, buschBild, werkzeugArm, wzWinkel, kind, npcUrl, leinwand, umriss, kreis, oval, linie, pixText, wasDa, dekoBild, gehegeTyp, bereich, tiereNeu, tierMenu, platzMenu, serie: () => serie, LAND, WW, WH, MAXSTUFE }), _T: () => tiere, _tier: id => tierSprite(id, 0, false).toDataURL(), _vor: min => { for (const f of Object.values(S.felder)) if (f.t0) f.t0 -= min * 60000; speichern(); } };
})();
