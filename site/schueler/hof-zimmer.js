/* Klassenhof Sonnweid – Eigenes Zimmer (Pipo 20.12.: «das Spiel attraktiver machen», Idee 4)
   Jedes Kind richtet ein eigenes Zimmer ein (Tapete, Boden, Möbel). Neue Möbel gibt es für richtig gelöste Aufgaben.
   Die anderen können das Zimmer besuchen und einmal ein Herz geben.
   Geteilt im Spielstand S.zimmer[name] = { w: Tapete, b: Boden, m: [[möbel, x, y], …], h: { besucher: 1 } }.
   window.KlassenHofZimmer */
(function(){
  const I = () => window.KlassenHof._innen();
  const T = 16, BW = 10, BH = 7, WAND = 3, MAX = 24, ZOOM = 3;
  const FENSTER = [4, 0, 2, 2];   /* fest: Fenster in der Wandmitte */
  const TAPETEN = [
    { n: "Creme", ab: 0, f: ["#efe2c4", "#e4d4b0"], m: "streifen" }, { n: "Himmelblau", ab: 0, f: ["#b8d4ec", "#a4c4e0"], m: "punkte" },
    { n: "Mint", ab: 5, f: ["#c4e4cc", "#b0d8bc"], m: "streifen" }, { n: "Rosa", ab: 10, f: ["#f0c8d4", "#e4b4c4"], m: "herz" },
    { n: "Holz", ab: 20, f: ["#c8955a", "#b07a44"], m: "bretter" }, { n: "Nachthimmel", ab: 40, f: ["#28305a", "#3a4478"], m: "sterne" },
    { n: "Ziegel", ab: 60, f: ["#b8644a", "#9a4e3a"], m: "ziegel" }, { n: "Gold", ab: 100, f: ["#e8c870", "#d4b050"], m: "rauten" }
  ];
  const BOEDEN = [
    { n: "Holzdielen", ab: 0, f: ["#b07a44", "#9a6838"], m: "dielen" }, { n: "Fliesen", ab: 5, f: ["#e8e4dc", "#c8c0b4"], m: "schach" },
    { n: "Teppichboden", ab: 15, f: ["#5a7ab0", "#5272a6"], m: "uni" }, { n: "Parkett", ab: 30, f: ["#c8955a", "#a8743f"], m: "fisch" },
    { n: "Steinboden", ab: 50, f: ["#9a9aa4", "#84848e"], m: "platten" }, { n: "Wiese", ab: 80, f: ["#6aa84a", "#5a983e"], m: "gras" }
  ];
  /* Möbel: wo (wand/boden), Breite × Höhe in Feldern, ab wie vielen richtigen Aufgaben */
  const MOEBEL = [
    ["bett", "Bett", "boden", 2, 2, 0], ["tisch", "Tisch", "boden", 2, 1, 0], ["stuhl", "Stuhl", "boden", 1, 1, 0], ["teppich", "Teppich", "boden", 2, 2, 0],
    ["pflanze", "Pflanze", "boden", 1, 1, 0], ["stehlampe", "Stehlampe", "boden", 1, 1, 0], ["bild", "Bild", "wand", 1, 1, 0],
    ["sofa", "Sofa", "boden", 2, 1, 5], ["poster", "Poster", "wand", 1, 1, 5], ["teddy", "Teddy", "boden", 1, 1, 8],
    ["regal", "Bücherregal", "boden", 1, 1, 12], ["uhr", "Wanduhr", "wand", 1, 1, 15], ["ball", "Ball", "boden", 1, 1, 15],
    ["kaktus", "Kaktus", "boden", 1, 1, 20], ["wandregal", "Wandregal", "wand", 2, 1, 25], ["sitzsack", "Sitzsack", "boden", 1, 1, 30],
    ["schrank", "Schrank", "boden", 2, 1, 35], ["spielkiste", "Spielkiste", "boden", 1, 1, 40], ["wimpel", "Wimpelkette", "wand", 2, 1, 45],
    ["globus", "Globus", "boden", 1, 1, 50], ["aquarium", "Aquarium", "boden", 2, 1, 60], ["gitarre", "Gitarre", "boden", 1, 1, 70],
    ["staffelei", "Staffelei", "boden", 1, 1, 80], ["klavier", "Klavier", "boden", 2, 1, 90], ["teleskop", "Fernrohr", "boden", 1, 1, 110],
    ["pokal", "Pokal", "boden", 1, 1, 130], ["sternlampe", "Sternenlampe", "wand", 1, 1, 150], ["haengematte", "Hängematte", "boden", 2, 1, 180]
  ].map(([id, n, wo, w, h, ab]) => ({ id, n, wo, w, h, ab }));
  const M = id => MOEBEL.find(m => m.id === id);
  let wahl = null, offen = null;   /* gewähltes Möbel im Bearbeiten-Modus; offenes Zimmer */

  const richtig = n => ((I().S.statistik || {})[n] || {}).r || 0;
  const hatName = () => { const { S } = I(); return S.ich && S.ich !== "Du"; };
  const zimmer = n => { const { S } = I(); return S.zimmer && S.zimmer[n]; };
  const herzen = z => z && z.h ? Object.keys(z.h).length : 0;
  function meins(){ const { S } = I(); S.zimmer = S.zimmer || {}; return S.zimmer[S.ich] ||= { w: 0, b: 0, m: [], h: {} }; }

  /* ---------- Zeichnen ---------- */
  const R = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  function wand(g, t){
    const [a, b] = t.f; R(g, 0, 0, BW * T, WAND * T, a);
    for (let x = 0; x < BW * T; x++) for (let y = 0; y < WAND * T; y++){
      let p = false;
      if (t.m === "streifen") p = x % 8 < 3;
      if (t.m === "punkte") p = x % 8 === 3 && y % 8 === 3;
      if (t.m === "herz") { const u = x % 12, v = y % 12; p = (v === 4 && (u === 3 || u === 5)) || (v === 5 && u >= 3 && u <= 5) || (v === 6 && u === 4); }
      if (t.m === "bretter") p = x % 10 === 0 || (y % 16 === 0 && (x / 10 | 0) % 2 === 0);
      if (t.m === "sterne") p = (((x * 374761393 + y * 668265263) ^ (x * y * 2246822519)) >>> 0) % 97 === 0;
      if (t.m === "ziegel") p = y % 6 === 0 || (x + (y / 6 | 0) % 2 * 6) % 12 === 0;
      if (t.m === "rauten") p = (x + y) % 10 === 0 || (x - y + 100) % 10 === 0;
      if (p) R(g, x, y, 1, 1, t.m === "sterne" ? "#f8f0c0" : b);
    }
    R(g, 0, WAND * T - 3, BW * T, 3, "#6a4228"); R(g, 0, WAND * T - 3, BW * T, 1, "#8a5a32");
  }
  function boden(g, t){
    const [a, b] = t.f, y0 = WAND * T; R(g, 0, y0, BW * T, (BH - WAND) * T, a);
    for (let x = 0; x < BW * T; x++) for (let y = 0; y < (BH - WAND) * T; y++){
      let p = false;
      if (t.m === "dielen") p = y % 8 === 0 || (x + (y / 8 | 0) * 23) % 40 === 0;
      if (t.m === "schach") p = ((x / 8 | 0) + (y / 8 | 0)) % 2 === 0;
      if (t.m === "uni") p = (x * 3 + y * 5) % 17 === 0;
      if (t.m === "fisch") p = ((x / 4 | 0) + (y / 8 | 0)) % 2 === 0 ? x % 4 === 0 : y % 8 === 0;
      if (t.m === "platten") p = y % 12 === 0 || (x + (y / 12 | 0) % 2 * 8) % 16 === 0;
      if (t.m === "gras") p = (x * 7 + y * 3) % 11 === 0;
      if (p) R(g, x, y0 + y, 1, 1, b);
    }
    g.globalAlpha = .18; R(g, 0, y0, BW * T, 4, "#000"); g.globalAlpha = 1;
  }
  function fenster(g, t){
    const [fx, fy, fw, fh] = FENSTER, x = fx * T + 4, y = fy * T + 6, w = fw * T - 8, h = fh * T - 10, nacht = window.KlassenHofWelt && (s => s >= 20 || s < 6.5)(KlassenHofWelt.stunde());
    R(g, x - 2, y - 2, w + 4, h + 4, "#6a4228"); R(g, x, y, w, h, nacht ? "#1a2448" : "#8ac8f0");
    if (nacht){ R(g, x + 5, y + 4, 3, 3, "#f8f0c0"); R(g, x + 16, y + 9, 1, 1, "#f8f0c0"); R(g, x + 9, y + 14, 1, 1, "#f8f0c0"); }
    else { R(g, x + 3, y + 3, 4, 4, "#f8e060"); const k = Math.floor(t / 250) % (w + 12); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); R(g, x + k - 8, y + 9, 8, 3, "#f8f8f8"); R(g, x + k - 6, y + 8, 4, 1, "#f8f8f8"); g.restore(); R(g, x, y + h - 5, w, 5, "#5a9a3e"); }
    R(g, x + w / 2 - 1, y, 2, h, "#6a4228"); R(g, x, y + h / 2 - 1, w, 2, "#6a4228");
    R(g, x - 4, y + h + 2, w + 8, 2, "#8a5a32");
  }
  /* jedes Möbel: x,y = linke obere Ecke seiner Felder (Pixel); auf dem Boden stehen Dinge am unteren Rand */
  function moebel(g, id, x, y, t){
    const d = M(id); if (!d) return; const w = d.w * T, h = d.h * T, u = y + h;   /* u = Fussboden-Linie */
    const S = (dx, dy, ww, hh, f) => R(g, x + dx, y + dy, ww, hh, f), B = (dx, dy, ww, hh, f) => R(g, x + dx, u - dy - hh, ww, hh, f);
    const schatten = (ww, dx = 0) => { g.globalAlpha = .2; R(g, x + dx + 1, u - 2, ww - 2, 2, "#000"); g.globalAlpha = 1; };
    switch (id){
      case "teppich": S(2, 4, w - 4, h - 8, "#b83a3a"); S(4, 6, w - 8, h - 12, "#d8644a"); S(8, 10, w - 16, h - 20, "#f0c050"); for (let k = 2; k < w - 2; k += 3){ S(k, 3, 1, 1, "#f0e0b0"); S(k, h - 4, 1, 1, "#f0e0b0"); } break;
      case "bett": schatten(w); B(1, 0, 2, 22, "#6a4228"); B(w - 3, 0, 2, 14, "#6a4228"); B(1, 3, w - 2, 7, "#8a5a32"); B(3, 9, w - 6, 5, "#f8f4ec"); B(3, 9, 9, 8, "#f8f8f8"); B(4, 10, 7, 6, "#e8e4dc"); B(12, 9, w - 15, 6, "#4a7ad0"); B(12, 14, w - 15, 1, "#6a9ae8"); for (let k = 14; k < w - 4; k += 4) B(k, 11, 2, 2, "#f0c040"); break;
      case "tisch": schatten(w); B(2, 0, 2, 9, "#6a4228"); B(w - 4, 0, 2, 9, "#6a4228"); B(0, 9, w, 3, "#a8743f"); B(0, 11, w, 1, "#c8955a"); B(6, 12, 5, 4, "#f8f8f8"); B(7, 13, 3, 2, "#e04a4a"); B(w - 10, 12, 3, 5, "#3a7ad8"); break;
      case "stuhl": schatten(10, 3); B(3, 0, 1, 7, "#6a4228"); B(11, 0, 1, 7, "#6a4228"); B(3, 6, 9, 2, "#a8743f"); B(10, 8, 2, 9, "#8a5a32"); B(10, 14, 2, 1, "#c8955a"); break;
      case "pflanze": schatten(10, 3); B(4, 0, 8, 6, "#b8644a"); B(4, 5, 8, 1, "#d8845a"); B(7, 6, 2, 4, "#3a7a2a"); B(3, 9, 5, 4, "#4a9a3a"); B(8, 10, 5, 5, "#5aaa48"); B(5, 13, 5, 4, "#4a9a3a"); B(6, 15, 2, 2, "#7ac85a"); break;
      case "stehlampe": schatten(8, 4); B(5, 0, 6, 2, "#5a5a64"); B(7, 2, 2, 16, "#7a7a84"); B(4, 18, 8, 5, "#f0d080"); B(3, 18, 10, 1, "#d8b060"); break;
      case "sofa": schatten(w); B(1, 0, 2, 2, "#4a3020"); B(w - 3, 0, 2, 2, "#4a3020"); B(0, 2, w, 6, "#3a8a7a"); B(0, 8, 4, 4, "#2e7466"); B(w - 4, 8, 4, 4, "#2e7466"); B(3, 8, w - 6, 8, "#4aa08e"); B(4, 9, w / 2 - 5, 3, "#5ab4a0"); B(w / 2 + 1, 9, w / 2 - 5, 3, "#5ab4a0"); break;
      case "teddy": schatten(10, 3); B(4, 0, 8, 8, "#b07a44"); B(6, 2, 4, 4, "#e0b880"); B(5, 8, 6, 6, "#b07a44"); B(4, 13, 2, 2, "#b07a44"); B(10, 13, 2, 2, "#b07a44"); B(7, 10, 1, 1, "#1a1010"); B(9, 10, 1, 1, "#1a1010"); B(8, 9, 1, 1, "#4a2a1a"); B(6, 6, 4, 1, "#e04a5a"); break;
      case "regal": schatten(14, 1); B(1, 0, 14, 28, "#6a4228"); B(2, 1, 12, 26, "#8a5a32"); for (const [k, cs] of [[2, ["#c83a2e", "#3a6ad0", "#f0c040", "#3a9a4a"]], [11, ["#8060a8", "#e88a30", "#2a2a2a"]], [20, ["#3a9a4a", "#f8f4ec", "#c83a2e", "#3a6ad0"]]]){ B(2, k, 12, 1, "#5a3a20"); let xx = 3; for (const c of cs){ const hh = 5 + (xx % 3); B(xx, k + 1, 2, hh, c); xx += 3; } } break;
      case "ball": schatten(8, 4); B(4, 0, 8, 8, "#e04a4a"); B(5, 1, 6, 6, "#f06a5a"); B(4, 3, 8, 2, "#f8f4ec"); B(6, 6, 2, 1, "#ffb0a0"); break;
      case "kaktus": schatten(10, 3); B(4, 0, 8, 5, "#d8845a"); B(7, 5, 3, 12, "#3a8a3a"); B(4, 9, 3, 2, "#3a8a3a"); B(4, 11, 2, 3, "#3a8a3a"); B(10, 11, 3, 2, "#3a8a3a"); B(11, 13, 2, 3, "#3a8a3a"); B(8, 17, 1, 1, "#f07aa0"); break;
      case "sitzsack": schatten(14, 1); B(1, 0, 14, 7, "#e88a30"); B(2, 7, 12, 4, "#e88a30"); B(4, 11, 8, 2, "#e88a30"); B(4, 3, 7, 5, "#f0a850"); break;
      case "schrank": schatten(w); B(1, 0, w - 2, 30, "#6a4228"); B(2, 1, w / 2 - 3, 28, "#a8743f"); B(w / 2 + 1, 1, w / 2 - 3, 28, "#a8743f"); B(w / 2 - 3, 14, 1, 4, "#f0c040"); B(w / 2 + 2, 14, 1, 4, "#f0c040"); B(0, 30, w, 2, "#5a3a20"); break;
      case "spielkiste": schatten(14, 1); B(1, 0, 14, 9, "#3a6ad0"); B(1, 9, 14, 2, "#2a4a9a"); B(3, 3, 10, 1, "#f0c040"); B(3, 11, 3, 4, "#e04a4a"); B(7, 11, 3, 2, "#3a9a4a"); B(10, 11, 3, 5, "#f0c040"); break;
      case "globus": schatten(8, 4); B(4, 0, 8, 2, "#6a4228"); B(7, 2, 2, 3, "#6a4228"); B(3, 5, 10, 10, "#3a7ad8"); B(5, 8, 3, 4, "#4aa84a"); B(9, 7, 3, 2, "#4aa84a"); B(9, 11, 2, 2, "#4aa84a"); B(2, 9, 1, 3, "#c8a040"); B(13, 9, 1, 3, "#c8a040"); break;
      case "aquarium": schatten(w); B(1, 0, w - 2, 8, "#5a3a20"); B(2, 8, w - 4, 14, "#2a2a30"); B(3, 9, w - 6, 12, "#4ab0d8"); B(3, 9, w - 6, 2, "#3a90c0"); B(5, 9, 2, 5, "#3a9a4a"); B(w - 8, 9, 2, 7, "#3a9a4a");
        { const k = Math.floor(t / 120) % (w - 12), q = Math.floor(t / 170) % (w - 12); B(4 + k, 14, 3, 2, "#f08030"); B(4 + k + (k % 2), 14, 1, 1, "#1a1010"); B(w - 8 - q, 17, 3, 2, "#f0d040"); if (Math.floor(t / 400) % 3 === 0) B(10, 18 + Math.floor(t / 130) % 3, 1, 1, "#d8f4ff"); } break;
      case "gitarre": schatten(8, 4); B(4, 0, 8, 7, "#c8853a"); B(5, 7, 6, 4, "#c8853a"); B(7, 3, 2, 2, "#3a2414"); B(7, 11, 2, 12, "#6a4228"); B(6, 22, 4, 2, "#3a2414"); break;
      case "staffelei": schatten(12, 2); B(3, 0, 1, 18, "#8a5a32"); B(12, 0, 1, 18, "#8a5a32"); B(2, 8, 12, 12, "#f8f4ec"); B(3, 9, 10, 10, "#8ac8f0"); B(3, 9, 10, 4, "#9ad0ff"); B(4, 15, 9, 4, "#5aaa48"); B(9, 11, 3, 3, "#f8e060"); B(7, 20, 2, 2, "#8a5a32"); break;
      case "klavier": schatten(w); B(1, 0, 2, 6, "#1a1a1e"); B(w - 3, 0, 2, 6, "#1a1a1e"); B(0, 6, w, 18, "#2a2a30"); B(2, 10, w - 4, 4, "#f8f8f8"); for (let k = 3; k < w - 3; k += 3) B(k, 12, 1, 2, "#1a1a1e"); B(4, 17, w - 8, 5, "#3a3a42"); B(6, 18, 6, 3, "#f8f4ec"); break;
      case "teleskop": schatten(12, 2); B(4, 0, 1, 10, "#5a5a64"); B(11, 0, 1, 10, "#5a5a64"); B(7, 0, 2, 12, "#5a5a64"); B(2, 12, 12, 4, "#c8a040"); B(12, 14, 3, 4, "#a88030"); B(1, 11, 2, 4, "#e8d070"); break;
      case "pokal": schatten(10, 3); B(5, 0, 6, 3, "#8a5a32"); B(7, 3, 2, 3, "#d4a830"); B(4, 6, 8, 7, "#f0c040"); B(5, 7, 2, 5, "#f8e090"); B(2, 9, 2, 3, "#f0c040"); B(12, 9, 2, 3, "#f0c040"); break;
      case "haengematte": B(1, 0, 2, 22, "#6a4228"); B(w - 3, 0, 2, 22, "#6a4228"); for (let k = 3; k < w - 3; k++){ const s = Math.round(Math.sin((k - 3) / (w - 6) * Math.PI) * 6); B(k, 14 - s, 1, 3, k % 4 < 2 ? "#e04a4a" : "#f8f4ec"); } break;
      case "bild": S(2, 4, 12, 10, "#8a5a32"); S(3, 5, 10, 8, "#8ac8f0"); S(3, 10, 10, 3, "#5aaa48"); S(5, 7, 4, 3, "#9a9aa4"); S(6, 6, 2, 1, "#f8f8f8"); break;
      case "poster": S(3, 2, 10, 13, "#f8f4ec"); S(4, 3, 8, 7, "#28305a"); S(6, 5, 4, 3, "#f0c040"); S(5, 11, 6, 1, "#c83a2e"); S(5, 13, 4, 1, "#3a6ad0"); S(7, 2, 2, 1, "#c8c8cc"); break;
      case "uhr": { S(5, 2, 6, 1, "#6a4228"); S(3, 4, 1, 8, "#6a4228"); S(12, 4, 1, 8, "#6a4228"); S(5, 13, 6, 1, "#6a4228"); S(4, 3, 1, 1, "#6a4228"); S(11, 3, 1, 1, "#6a4228"); S(4, 12, 1, 1, "#6a4228"); S(11, 12, 1, 1, "#6a4228");
        S(4, 4, 8, 8, "#f8f4ec"); S(5, 3, 6, 1, "#f8f4ec"); S(5, 12, 6, 1, "#f8f4ec"); S(8, 4, 1, 1, "#2b1d14"); S(8, 11, 1, 1, "#2b1d14"); S(4, 8, 1, 1, "#2b1d14"); S(11, 8, 1, 1, "#2b1d14");
        const st = window.KlassenHofWelt ? KlassenHofWelt.stunde() : 10.2, a1 = (st % 12) / 12 * Math.PI * 2, a2 = (st % 1) * Math.PI * 2;
        for (let r = 0; r <= 2; r++) S(8 + Math.round(Math.sin(a1) * r), 8 - Math.round(Math.cos(a1) * r), 1, 1, "#2b1d14");
        for (let r = 0; r <= 3; r++) S(8 + Math.round(Math.sin(a2) * r), 8 - Math.round(Math.cos(a2) * r), 1, 1, "#c83a2e"); S(8, 8, 1, 1, "#2b1d14"); } break;
      case "wandregal": S(1, 11, w - 2, 2, "#8a5a32"); S(3, 13, 2, 2, "#6a4228"); S(w - 5, 13, 2, 2, "#6a4228"); S(4, 5, 2, 6, "#c83a2e"); S(6, 6, 2, 5, "#3a6ad0"); S(8, 4, 2, 7, "#f0c040"); S(14, 7, 6, 4, "#b8644a"); S(15, 4, 4, 3, "#4a9a3a"); S(w - 9, 6, 5, 5, "#e0b880"); S(w - 8, 7, 3, 3, "#f8f4ec"); break;
      case "wimpel": { const fs = ["#e04a4a", "#f0c040", "#3a9a4a", "#3a6ad0", "#8060a8", "#e88a30"]; for (let k = 0; k < w; k++) S(k, 3 + Math.round(Math.sin(k / w * Math.PI) * 3), 1, 1, "#5a3a20");
        for (let k = 0; k < 6; k++){ const xx = 2 + k * 5, yy = 4 + Math.round(Math.sin(xx / w * Math.PI) * 3); for (let r = 0; r < 4; r++) S(xx + r / 2 | 0, yy + r, 4 - r, 1, fs[k]); } } break;
      case "sternlampe": { const an = Math.floor(t / 600) % 2; S(7, 0, 2, 4, "#5a5a64"); const f = an ? "#f8e060" : "#f0d040"; S(7, 4, 2, 2, f); S(4, 6, 8, 2, f); S(5, 8, 6, 2, f); S(4, 10, 3, 2, f); S(9, 10, 3, 2, f); } break;
    }
  }
  function figuren(g, n, t){
    const { kindUrl, figurVon } = I(); if (!figurVon) return;
    const img = kindBild(n); if (img) g.drawImage(img, 8 * T, BH * T - 22);
    const b = window.KlassenHofBegleit && KlassenHofBegleit.von(n);
    if (b){ const c = I().tierSprite(b.a, Math.floor(t / 400) % 2, true); g.drawImage(c, Math.round(8 * T - c.width - 1), BH * T - 6 - c.height); }
  }
  const bildCache = {};
  function kindBild(n){ const { figurVon, kind } = I(); try { const a = figurVon(n), k = JSON.stringify(a); return bildCache[k] ||= kind(0, a, false); } catch (e){ return null; } }

  function malen(cv, n, t){
    const g = cv.getContext("2d"), z = zimmer(n) || { w: 0, b: 0, m: [] };
    g.imageSmoothingEnabled = false;
    wand(g, TAPETEN[z.w] || TAPETEN[0]); boden(g, BOEDEN[z.b] || BOEDEN[0]); fenster(g, t);
    const liste = (z.m || []).filter(e => M(e[0]));
    /* flach zuerst (Teppich), dann Wand, dann Boden von hinten nach vorne */
    const ord = e => e[0] === "teppich" ? -100 : M(e[0]).wo === "wand" ? -50 + e[2] : e[2] + M(e[0]).h;
    for (const e of [...liste].sort((a, b) => ord(a) - ord(b))) moebel(g, e[0], e[1] * T, e[2] * T, t);
    figuren(g, n, t);
    if (wahl && n === I().S.ich && offen && offen.hover){ const d = M(wahl), [hx, hy] = offen.hover, ok = frei(z, d, hx, hy);
      g.globalAlpha = .35; R(g, hx * T, hy * T, d.w * T, d.h * T, ok ? "#4ac84a" : "#e04a4a"); g.globalAlpha = 1; }
  }

  /* ---------- Platz prüfen ---------- */
  function belegt(z, ohne){
    const s = new Set();
    for (const e of z.m || []){ if (e === ohne) continue; const d = M(e[0]); if (!d || d.id === "teppich") continue; for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) s.add((e[1] + i) + "," + (e[2] + j)); }
    return s;
  }
  function frei(z, d, x, y){
    if (x < 0 || x + d.w > BW) return false;
    if (d.wo === "wand" ? (y < 0 || y + d.h > WAND) : (y < WAND || y + d.h > BH)) return false;
    if (d.wo === "wand" && x < FENSTER[0] + FENSTER[2] && x + d.w > FENSTER[0] && y < FENSTER[1] + FENSTER[3]) return false;
    if (d.id === "teppich") return !(z.m || []).some(e => e[0] === "teppich" && e[1] < x + 2 && e[1] + 2 > x && e[2] < y + 2 && e[2] + 2 > y);
    const s = belegt(z); for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) if (s.has((x + i) + "," + (y + j))) return false;
    /* Figur und Begleittier stehen unten rechts */
    if (d.wo === "boden" && y + d.h > BH - 1 && x < 9 && x + d.w > 7) return false;
    return true;
  }
  function trifft(z, x, y){
    const l = [...(z.m || [])].reverse();
    return l.find(e => { const d = M(e[0]); return d && d.id !== "teppich" && x >= e[1] && x < e[1] + d.w && y >= e[2] && y < e[2] + d.h; }) || l.find(e => e[0] === "teppich" && x >= e[1] && x < e[1] + 2 && y >= e[2] && y < e[2] + 2);
  }

  /* ---------- Fenster ---------- */
  const vorschauCache = {};
  function vorschau(id){
    return vorschauCache[id] ||= (() => { const d = M(id), c = document.createElement("canvas"); c.width = d.w * T; c.height = d.wo === "wand" ? d.h * T : Math.max(d.h * T, 32);
      const g = c.getContext("2d"); moebel(g, id, 0, c.height - d.h * T, 0); return c.toDataURL(); })();
  }
  function farbe(liste, i){ const f = liste[i].f; return `background:linear-gradient(135deg,${f[0]} 50%,${f[1]} 50%)`; }

  function oeffnen(n, bearbeiten){
    const { S, menu, E, nameZeig, ov, hinweis, speichern, log } = I();
    if (!n || n === "Du"){ hinweis("Wähle zuerst deinen Namen, dann bekommst du ein Zimmer."); return; }
    const ich = n === S.ich, z = ich ? meins() : zimmer(n);
    if (!z){ hinweis(`${nameZeig(n)} hat das Zimmer noch nicht eingerichtet.`); return; }
    if (!ich) bearbeiten = false;
    wahl = bearbeiten ? wahl : null;
    const r = richtig(S.ich), hz = herzen(z), schon = z.h && z.h[S.ich];
    const knoepfe = [];
    if (ich && !bearbeiten) knoepfe.push({ t: "Einrichten", sub: "Möbel, Tapete und Boden", cls: "kh-rein", go: () => oeffnen(n, true) });
    if (ich && bearbeiten) knoepfe.push({ t: "Fertig", sub: "Zimmer ansehen", cls: "kh-rein", go: () => { wahl = null; oeffnen(n, false); } });
    if (!ich) knoepfe.push({ t: schon ? "Herz gegeben" : "Herz geben", sub: schon ? "Danke!" : "Das Zimmer gefällt dir", nein: schon && "Du hast schon ein Herz gegeben.", go: () => { z.h = z.h || {}; z.h[S.ich] = 1; log(S.ich, `findet das Zimmer von ${n} schön`); speichern(); oeffnen(n); hinweis(`Du hast ${nameZeig(n)} ein Herz gegeben.`); } });
    knoepfe.push({ t: "Zimmer der anderen", sub: "besuchen und Herzen geben", go: liste });
    let html = `<div class="kh-zim${bearbeiten ? " bearb" : ""}"><canvas width="${BW * T}" height="${BH * T}" aria-label="Zimmer von ${E(nameZeig(n))}"></canvas></div><p class="kh-zherz"><i class="kh-zh"></i> ${hz} ${hz === 1 ? "Herz" : "Herzen"}${ich ? "" : schon ? " · eines von dir" : ""}</p>`;
    if (bearbeiten){
      const frei = MOEBEL.filter(d => r >= d.ab), zu = MOEBEL.find(d => r < d.ab);
      html += `<p class="kh-klein">${wahl ? `Tippe auf einen freien Platz, wo ${E(M(wahl).n)} hin soll.` : "Wähle ein Möbel, dann tippe auf einen freien Platz."} Ein Möbel im Zimmer antippen = wegräumen. (${(z.m || []).length}/${MAX})</p>
        <div class="kh-zmoebel">${MOEBEL.map(d => `<button data-m="${d.id}" class="${wahl === d.id ? "an" : ""}${r < d.ab ? " zu" : ""}" ${r < d.ab ? `data-nein="${E(d.n)}: ab ${d.ab} richtigen Aufgaben (du hast ${r})"` : ""} title="${E(d.n)}"><img src="${vorschau(d.id)}" alt=""><span>${r < d.ab ? d.ab : E(d.n)}</span></button>`).join("")}</div>
        ${zu ? `<p class="kh-klein">Nächstes Möbel: <b>${E(zu.n)}</b> ab ${zu.ab} richtigen Aufgaben. Du hast ${r}.</p>` : ""}
        <div class="kh-ztitel">Tapete</div><div class="kh-zfarben">${TAPETEN.map((x, i) => `<button data-w="${i}" class="${z.w === i ? "an" : ""}${r < x.ab ? " zu" : ""}" style="${farbe(TAPETEN, i)}" ${r < x.ab ? `data-nein="${E(x.n)}: ab ${x.ab} richtigen Aufgaben"` : ""} title="${E(x.n)}"></button>`).join("")}</div>
        <div class="kh-ztitel">Boden</div><div class="kh-zfarben">${BOEDEN.map((x, i) => `<button data-b="${i}" class="${z.b === i ? "an" : ""}${r < x.ab ? " zu" : ""}" style="${farbe(BOEDEN, i)}" ${r < x.ab ? `data-nein="${E(x.n)}: ab ${x.ab} richtigen Aufgaben"` : ""} title="${E(x.n)}"></button>`).join("")}</div>`;
    } else if (ich) html += `<p class="kh-klein">Für richtig gelöste Aufgaben gibt es neue Möbel. Die anderen können dein Zimmer besuchen.</p>`;
    menu(ich ? "Mein Zimmer" : `Zimmer von ${nameZeig(n)}`, html, knoepfe, true);
    const box = ov().querySelector(".kh-menu"), cv = box.querySelector(".kh-zim canvas");
    offen = { n, cv, hover: null };
    const feld = e => { const b = cv.getBoundingClientRect(); return [Math.floor((e.clientX - b.left) / b.width * BW), Math.floor((e.clientY - b.top) / b.height * BH)]; };
    if (bearbeiten){
      box.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { if (b.dataset.nein){ hinweis(b.dataset.nein); return; } wahl = wahl === b.dataset.m ? null : b.dataset.m; oeffnen(n, true); });
      box.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { if (b.dataset.nein){ hinweis(b.dataset.nein); return; } z.w = +b.dataset.w; speichern(); oeffnen(n, true); });
      box.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { if (b.dataset.nein){ hinweis(b.dataset.nein); return; } z.b = +b.dataset.b; speichern(); oeffnen(n, true); });
      cv.onpointermove = e => { if (!wahl) return; const d = M(wahl), [x, y] = feld(e); offen.hover = [Math.min(BW - d.w, Math.max(0, x - (d.w > 1 ? 0 : 0))), d.wo === "wand" ? Math.min(WAND - d.h, y) : Math.max(WAND, Math.min(BH - d.h, y))]; };
      cv.onpointerleave = () => { offen.hover = null; };
      cv.onclick = e => {
        const [x, y] = feld(e);
        /* Pipo 20.12. «ich kann nichts entfernen»: ein Möbel antippen räumt es immer weg, auch wenn gerade ein neues gewählt ist */
        const da = trifft(z, x, y);
        if (da){ z.m = z.m.filter(q => q !== da); speichern(); hinweis(`${M(da[0]).n} weggeräumt.`); oeffnen(n, true); return; }
        if (wahl){ const d = M(wahl), px = Math.min(BW - d.w, x), py = d.wo === "wand" ? Math.min(WAND - d.h, y) : Math.max(WAND, Math.min(BH - d.h, y));
          if ((z.m || []).length >= MAX){ hinweis(`Höchstens ${MAX} Dinge pro Zimmer. Räume zuerst etwas weg.`); return; }
          if (!frei(z, d, px, py)){ hinweis(d.wo === "wand" ? "Das passt hier nicht. Wandsachen gehören an die Wand, nicht aufs Fenster." : "Hier ist kein Platz. Probiere ein anderes Feld."); return; }
          z.m = [...(z.m || []), [d.id, px, py]]; speichern(); oeffnen(n, true); return; }
        hinweis("Wähle unten zuerst ein Möbel. Ein Möbel im Zimmer antippen = wegräumen.");
      };
    }
    const loop = t => { if (!cv.isConnected || !offen || offen.cv !== cv) return; try { malen(cv, n, t); } catch (e){} requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  function liste(){
    const { S, menu, E, nameZeig, kindUrl } = I();
    const alle = Object.entries(S.zimmer || {}).filter(([n, z]) => n !== S.ich && z && (z.m || []).length && !["wetter", "herrwetter"].includes(String(n).toLowerCase().replace(/[^a-zäöü]/g, ""))).sort((a, b) => herzen(b[1]) - herzen(a[1]));
    menu("Zimmer der anderen", alle.length ? `<p>Besuche die Zimmer der anderen und gib ein Herz, wenn es dir gefällt.</p>` : `<p>Noch hat niemand ein Zimmer eingerichtet. Sei die oder der Erste!</p>`,
      [...alle.slice(0, 40).map(([n, z]) => ({ t: nameZeig(n), sub: `${herzen(z)} ${herzen(z) === 1 ? "Herz" : "Herzen"} · ${(z.m || []).length} Möbel`, bild: (() => { try { const c = kindBild(n); return c ? c.toDataURL() : ""; } catch (e){ return ""; } })(), go: () => oeffnen(n) })),
       ...(hatName() ? [{ t: "Mein Zimmer", sub: "einrichten", cls: "kh-rein", go: () => oeffnen(S.ich) }] : [])], true);
  }

  /* Leiste «Meins»: Begleittier und Zimmer */
  function meinsMenu(){
    const { S, menu, hinweis } = I();
    if (!hatName()){ hinweis("Wähle zuerst deinen Namen."); return; }
    const b = window.KlassenHofBegleit && (KlassenHofBegleit.roh(S.ich) || null), z = zimmer(S.ich);
    menu("Meins", `<p>Dein Begleittier und dein eigenes Zimmer. Beides wird mit jeder richtig gelösten Aufgabe schöner.</p>`, [
      { t: b ? `Begleittier ${b.n}` : "Begleittier wählen", sub: b ? (b.aus ? "bleibt gerade zu Hause" : (KlassenHofBegleit.STUFEN[KlassenHofBegleit.stufe(S.ich)] || {}).name) : "Ein Tier läuft mit dir mit, wenn du willst", bild: b ? I().tierUrl(b.a) : "", go: () => KlassenHofBegleit.menu() },
      { t: "Mein Zimmer", sub: z && (z.m || []).length ? `${herzen(z)} ${herzen(z) === 1 ? "Herz" : "Herzen"}` : "Noch leer: einrichten", go: () => oeffnen(S.ich) },
      { t: "Zimmer der anderen", sub: "besuchen und Herzen geben", go: liste }
    ]);
  }

  window.KlassenHofZimmer = { oeffnen, liste, meinsMenu, zimmer, herzen, _malen: malen, MOEBEL };
})();
