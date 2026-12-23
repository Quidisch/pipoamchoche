/* Klassenhof Sonnweid – mehr Leben, schönere Optik und neue Spielmechanik (Pipo 18.12.: «alles ausser 8»)
   1 Wetter auf der Karte (echtes Wetter St. Gallen: Regen, Schnee, Nebel, Gewitter, Pfützen, Schnee auf Dächern)
   2 lebendigeres Dorf (Katzen auf Dächern, Wäscheleinen)   3 Bau-Animation (Kran, Arbeiter, Fertig-Staubwolke)
   4 Wasser (Wellen, springende Fische, Entenküken)          6 Klassen-Auftrag mit Ziel und Frist
   7 Rollen für Kinder (mehr Ertrag in der eigenen Rolle)    9 kleine Überraschungen (Händlerin, Sturmäste, entlaufenes Tier)
   10 Sammelbuch
   window.KlassenHofGlanz */
(function(){
  const I = () => window.KlassenHof._innen(), D = () => window.HofDaten;
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h32 = n => { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
  const sid = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
  const knopf = (t, sub, go, nein) => ({ t, sub, go, nein });
  let teile = [];
  const teil = (x, y, vx, vy, t, f, gr = .0002, s = 1) => teile.push({ x, y, vx, vy, t, t0: t, f, gr, s });

  /* ================= 1 Wetter ================= */
  let echt = null, holtGerade = false;
  async function wetterHolen(){
    if (holtGerade || (echt && Date.now() - echt.t < 600000)) return; holtGerade = true;
    try { const W = window.KlassenHofDorf; if (W && W._wetterHolen){ const c = await W._wetterHolen(); const code = c.weather_code;
      const art = code >= 95 || c.wind_speed_10m >= 45 ? "sturm" : W._wetterArt(code); echt = { art, t: Date.now(), temp: c.temperature_2m }; } }
    catch (e){ echt = { art: null, t: Date.now() }; }
    holtGerade = false;
  }
  const echtWetter = () => { wetterHolen(); return echt && echt.art; };
  const wetterNun = () => window.KlassenHofMehr && KlassenHofMehr._wetter ? KlassenHofMehr._wetter().art : "sonne";

  /* Schnee auf Dächern: oberste Pixel jeder Spalte des Gebäudebilds */
  const dachCache = new Map();
  function dach(info, key){
    if (dachCache.has(key)) return dachCache.get(key);
    const c = info.c, w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data, top = [];
    for (let x = 0; x < w; x++){ let y = 0; while (y < h && d[(y * w + x) * 4 + 3] < 30) y++; top.push(y < h ? y : -1); }
    const r = { top }; dachCache.set(key, r); return r;
  }
  function gebaeudeListe(){
    const { S, PLAETZE, T, gebDef, gebaeudeBild, gebX, gebY } = I(), out = [];
    for (const p of PLAETZE){ const b = S.bau[p.id]; if (!b || !b.fertig) continue; const def = gebDef(b.id); if (!def || def.aussehen.form === "gehege") continue;
      const info = gebaeudeBild(def, b.stufe, 0, b.aus), gx = gebX ? gebX(p, def) : p.x * T + Math.floor((p.w - def.w) * T / 2), gy = gebY ? gebY(p, def) : p.y * T + (p.h - def.h) * T;
      out.push({ p, b, def, info, gx, gy, key: b.id + ":" + b.stufe + ":" + (b.aus || "") }); }
    return out;
  }

  let tropfenBoden = [], blitz = null, nebelT = 0, flocken = [];
  function wetterVorne(g, t, dt, cam, vw, vh){
    const w = wetterNun(), { R } = I();
    /* Schnee */
    if (w === "schnee"){
      while (flocken.length < 140) flocken.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, v: .012 + Math.random() * .02, p: Math.random() * 6, s: Math.random() < .3 ? 2 : 1 });
      g.fillStyle = "rgba(245,248,255,.14)"; g.fillRect(cam.x, cam.y, vw, vh);
      for (const f of flocken){ f.p += dt / 700; f.y += f.v * dt; f.x += Math.sin(f.p) * .012 * dt; if (f.y > cam.y + vh + 2){ f.y = cam.y - 3; f.x = cam.x + Math.random() * vw; } R(g, Math.round(f.x), Math.round(f.y), f.s, f.s, "#ffffff"); }
    } else flocken = [];
    /* Nebel: Schwaden ziehen langsam */
    if (w === "nebel"){ nebelT += dt; g.fillStyle = "rgba(225,230,236,.22)"; g.fillRect(cam.x, cam.y, vw, vh);
      for (let k = 0; k < 6; k++){ const y = cam.y + ((k * 61) % vh), x = cam.x - 120 + ((nebelT / (40 + k * 9) + k * 150) % (vw + 240)); g.fillStyle = "rgba(240,243,247,.18)"; g.fillRect(Math.round(x), Math.round(y), 140 + k * 20, 14 + (k % 3) * 6); g.fillRect(Math.round(x) + 20, Math.round(y) - 5, 90, 5); } }
    /* Regen: Spritzer am Boden */
    if (w === "regen" || w === "sturm"){
      for (let k = 0; k < (w === "sturm" ? 6 : 3); k++) tropfenBoden.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, t: 0 });
      tropfenBoden = tropfenBoden.filter(s => (s.t += dt) < 220);
      for (const s of tropfenBoden){ const k = s.t < 110 ? 1 : 2; R(g, Math.round(s.x - k), Math.round(s.y), 1, 1, "rgba(200,225,250,.8)"); R(g, Math.round(s.x + k), Math.round(s.y), 1, 1, "rgba(200,225,250,.8)"); if (k === 1) R(g, Math.round(s.x), Math.round(s.y - 1), 1, 1, "rgba(220,235,255,.9)"); }
    } else tropfenBoden = [];
    /* Gewitter: Blitz alle paar Sekunden */
    if (w === "sturm"){
      if (!blitz && Math.random() < dt / 7000){ const x = cam.x + 40 + Math.random() * (vw - 80), pts = [[x, cam.y]]; let px = x, py = cam.y; while (py < cam.y + vh * .55){ px += (Math.random() - .5) * 16; py += 6 + Math.random() * 8; pts.push([px, py]); } blitz = { t: 0, pts };
        if (window.KlassenHofWelt && KlassenHofWelt.ton) setTimeout(() => KlassenHofWelt.ton("fehler"), 400); }
      if (blitz){ blitz.t += dt; const a = Math.max(0, 1 - blitz.t / 260);
        g.fillStyle = `rgba(255,255,255,${a * .35})`; g.fillRect(cam.x, cam.y, vw, vh);
        if (blitz.t < 160){ g.strokeStyle = "#fffbe0"; g.lineWidth = 2; g.beginPath(); blitz.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.stroke(); }
        if (blitz.t > 300) blitz = null; }
    } else blitz = null;
  }
  /* Pfützen auf den Wegen (bei Regen, Gewitter und kurz danach) */
  let regenZuletzt = 0;
  function pfuetzen(g, t, cam, vw, vh){
    const w = wetterNun(); if (w === "regen" || w === "sturm") regenZuletzt = Date.now();
    if (Date.now() - regenZuletzt > 20 * 60000 && w !== "schnee") return;
    const { WEG, T, R, oval } = I(), x0 = Math.floor(cam.x / T) - 1, y0 = Math.floor(cam.y / T) - 1, nass = w === "regen" || w === "sturm";
    for (let y = y0; y < y0 + vh / T + 2; y++) for (let x = x0; x < x0 + vw / T + 2; x++){
      if (!WEG(x, y)) continue; const hh = h32(x * 977 + y * 131); if (hh > .16) continue;
      const px = x * T + 3 + Math.floor(hh * 50) % 8, py = y * T + 5 + Math.floor(hh * 90) % 7, rw = 3 + Math.floor(hh * 40) % 3;
      if (w === "schnee"){ oval(g, px, py, rw + 1, 2, "rgba(255,255,255,.85)"); continue; }
      oval(g, px, py, rw, 2, "rgba(110,140,180,.55)"); R(g, px - rw + 1, py - 1, 2, 1, "rgba(220,235,255,.7)");
      if (nass){ const ph = ((t / 700) + hh * 10) % 1; const rr = Math.round(1 + ph * (rw - 1)); g.globalAlpha = 1 - ph; R(g, px - rr, py, 1, 1, "#d8ecff"); R(g, px + rr, py, 1, 1, "#d8ecff"); g.globalAlpha = 1; }
    }
  }
  /* Pipo 18.12.: «wenn es schneit, auf der ganzen Map Schnee» → Schneedecke wächst beim Schneien (ca. 4 Min.) und schmilzt danach langsam (ca. 30 Min.) */
  let decke = -1, deckeBild = null;
  function deckeStand(dt){
    const schneit = wetterNun() === "schnee";
    if (decke < 0) decke = schneit ? .85 : 0;
    decke = Math.max(0, Math.min(1, decke + (schneit ? dt / 240000 : -dt / 1800000)));
    return decke;
  }
  function deckeMalen(){
    const { bodenTyp, T } = I(), XA = -28, YA = -37, MW = 50, MH = 72, W = (MW - XA) * T, H = (MH - YA) * T, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"), id = g.createImageData(W, H), px = id.data, F = [[223, 232, 244], [242, 246, 251], [251, 253, 255]];
    for (let y = YA; y < MH; y++) for (let x = XA; x < MW; x++){
      const typ = bodenTyp(x, y); if (typ === "wasser") continue;
      const dicht = typ === "weg" ? .5 : typ === "steg" || typ === "bruecke" ? .7 : typ === "alt" ? .75 : .95;
      for (let yy = 0; yy < T; yy += 2) for (let xx = 0; xx < T; xx += 2){ const wx = (x - XA) * T + xx, wy = (y - YA) * T + yy, n = h32(wx * 7919 + wy * 104729);
        if (n > dicht) continue; const f = F[n < .12 ? 0 : n < .5 ? 1 : 2];
        for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const i = ((wy + b) * W + wx + a) * 4; px[i] = f[0]; px[i + 1] = f[1]; px[i + 2] = f[2]; px[i + 3] = 255; } }
    }
    g.putImageData(id, 0, 0);
    return { c, ox: XA * T, oy: YA * T };
  }
  function schneeDecke(g, dt){
    const d = deckeStand(dt); if (d <= 0.01) return;
    if (!deckeBild) deckeBild = deckeMalen();
    g.save(); g.globalAlpha = Math.min(.92, d); g.drawImage(deckeBild.c, deckeBild.ox, deckeBild.oy); g.restore();
  }
  function dachSchnee(g){
    if (decke < .3 && wetterNun() !== "schnee") return; const { R } = I();
    for (const o of gebaeudeListe()){ const d = dach(o.info, o.key), ox = o.gx + o.info.ox, oy = o.gy + o.info.oy;
      for (let x = 0; x < d.top.length; x++){ const y = d.top[x]; if (y < 0) continue; R(g, ox + x, oy + y - 1, 1, 2 + ((x * 7) % 3 === 0 ? 1 : 0), "#ffffff"); } }
  }

  /* ================= 2 Lebendiges Dorf ================= */
  function katze(g, x, y, t, seed){
    const { R, K } = I(), f = ["#e08a30", "#5a5a62", "#2a2a2e", "#f0f0ea"][seed % 4], blink = Math.floor(t / 3000 + seed) % 7 === 0 && (t % 3000) < 160, sw = Math.sin(t / 380 + seed) > 0 ? 1 : 0;
    R(g, x - 3, y - 4, 6, 4, K); R(g, x - 2, y - 4, 4, 3, f); R(g, x - 3, y - 7, 4, 4, K); R(g, x - 2, y - 6, 3, 3, f); R(g, x - 3, y - 8, 1, 1, K); R(g, x, y - 8, 1, 1, K);
    if (!blink){ R(g, x - 2, y - 5, 1, 1, "#6ac040"); R(g, x, y - 5, 1, 1, "#6ac040"); }
    R(g, x + 3, y - 3 - sw, 1, 2, K); R(g, x + 4, y - 5 - sw, 1, 3, f === K ? "#3a3a3e" : f);
  }
  function lebenObjekte(objekte, g, t){
    const { R, K, linie } = I(), liste = gebaeudeListe();
    let katzen = 0, leinen = 0;
    for (const o of liste){ const hid = sid(o.p.id), d = dach(o.info, o.key);
      /* Katze auf dem Dach (höchstens 4) */
      if (katzen < 4 && hid % 5 === 1){ katzen++; const cx = Math.floor(d.top.length * (.3 + (hid % 4) * .12)), cy = d.top[cx]; if (cy >= 0){ const x = o.gx + o.info.ox + cx, y = o.gy + o.info.oy + cy; objekte.push({ y: o.gy + o.def.h * 16 + 1, d: () => katze(g, x, y + 1, t, hid & 7) }); } }
      /* Wäscheleine neben Wohnhäusern, wenn Platz ist */
      const frei = o.p.w * 16 - o.def.w * 16;
      if (leinen < 6 && frei >= 14 && hid % 3 === 0){ leinen++; const x0 = o.p.x * 16 + o.p.w * 16 - 13, y0 = o.p.y * 16 + o.p.h * 16 - 3;
        objekte.push({ y: y0, d: () => { R(g, x0, y0 - 11, 1, 11, "#6a4228"); R(g, x0 + 11, y0 - 11, 1, 11, "#6a4228"); linie(g, x0, y0 - 10, x0 + 11, y0 - 10, "#d8d0c0");
          ["#d83a2e", "#f8f4ec", "#3e6ab0"].forEach((f, k) => { const sw = Math.round(Math.sin(t / 420 + k * 1.7 + hid) * 1); R(g, x0 + 2 + k * 3 + sw, y0 - 10, 2, 4 + (k % 2), f); R(g, x0 + 2 + k * 3, y0 - 10, 2, 1, K); }); } }); }
    }
  }

  /* ================= 3 Bau-Animation ================= */
  function bau(g, p, b, def, gx, gy, t, q, top){
    const { R, K, kind, werkzeugArm, wzWinkel, T } = I(), bw = def.w * T, boden = gy + def.h * T, hid = sid(p.id);
    if (q >= 1) return;
    /* Kran bei grossen Bauten */
    if (def.w >= 3){ const mx = gx + bw + 3, mh = boden - top + 20, my = boden - mh, arm = bw + 10;
      for (let y = my; y < boden; y += 4){ R(g, mx, y, 3, 1, "#f0b820"); R(g, mx, y, 1, 4, "#d89a10"); R(g, mx + 2, y, 1, 4, "#d89a10"); }
      R(g, mx - arm, my - 2, arm + 8, 2, "#f0b820"); R(g, mx - arm, my, arm + 8, 1, "#b07a10"); R(g, mx + 4, my - 4, 4, 4, "#5a5a64"); R(g, mx + 1, my - 6, 2, 4, "#f0b820");
      const hx = mx - arm * (.35 + .25 * Math.sin(t / 2400 + hid)), seil = 10 + Math.round(6 + Math.sin(t / 1800) * 5), sw = Math.round(Math.sin(t / 600) * 1);
      R(g, Math.round(hx), my + 1, 1, seil, "#2a2a2e"); R(g, Math.round(hx) - 6 + sw, my + 1 + seil, 13, 3, "#a8743f"); R(g, Math.round(hx) - 6 + sw, my + 1 + seil, 13, 1, "#c8955a"); }
    /* Zwei Arbeiter mit Hammer auf dem Gerüst */
    for (let k = 0; k < 2; k++){ const c = ((t + k * 300 + hid) % 700) / 700, x = gx + 6 + k * Math.max(10, bw - 16), y = Math.min(boden, Math.max(top + 14, boden - 2 - Math.round((boden - top) * .45)) + k * 3);
      const aus = { h: ["#5e3a22", "#2a1a12"][k], s: "#f0c098", t: ["#e86a20", "#3e6a9a"][k], p: "#4a4a52", hut: 1, hf: "#f0c040" };
      g.drawImage(kind(0, { ...aus, ha: 0 }, false), Math.round(x - 7), Math.round(y - 17)); werkzeugArm(g, "hammer", x + 3, y - 11, wzWinkel("hammer", c), aus);
      if (c > .6 && c < .64 && Math.random() < .7) for (let q2 = 0; q2 < 3; q2++) teil(x + 12, y - 9, (Math.random() - .3) * .06, -Math.random() * .06, 300, q2 % 2 ? "#fff4c0" : "#f0c040"); }
    /* Staub vom Bauen */
    if (Math.random() < .04) teil(gx + Math.random() * bw, boden - 2, (Math.random() - .5) * .01, -.01, 900, "#c8bca8", -.000004, 2);
  }
  let fertigGesehen = null;
  function bauFertigPruefen(){
    const { S } = I(), jetztFertig = new Set(Object.entries(S.bau).filter(([, b]) => b && b.fertig).map(([id, b]) => id + ":" + b.stufe));
    if (!fertigGesehen){ fertigGesehen = jetztFertig; return; }
    for (const k of jetztFertig) if (!fertigGesehen.has(k)){ const pid = k.split(":")[0], p = I().PLAETZE.find(p => p.id === pid); if (p) staubwolke(p); }
    fertigGesehen = jetztFertig;
  }
  function staubwolke(p){
    const { T } = I(), cx = (p.x + p.w / 2) * T, cy = (p.y + p.h) * T - 4;
    for (let k = 0; k < 40; k++){ const a = Math.random() * Math.PI * 2, v = .02 + Math.random() * .05; teil(cx + Math.cos(a) * 6, cy, Math.cos(a) * v, Math.sin(a) * v * .4 - .01, 900 + Math.random() * 500, k % 3 ? "#d8d0c0" : "#b8b0a0", -.000005, 3); }
    for (let k = 0; k < 24; k++) teil(cx + (Math.random() - .5) * p.w * T, cy - p.h * T * .7, (Math.random() - .5) * .08, -Math.random() * .1, 900, k % 2 ? "#f0c040" : "#fff8c0", .00015, 1);
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("ernte");
  }

  /* ================= 4 Wasser ================= */
  let sprung = null;
  function wasserBoden(g, t, cam, vw, vh){
    const { R, T } = I(), W = I().WASSER || [];
    for (const [x, y] of W){ const px = x * T, py = y * T; if (px < cam.x - T || px > cam.x + vw || py < cam.y - T || py > cam.y + vh) continue;
      const ph = (t / 900 + x * .37 + y * .61) % 2, k = Math.floor(ph * 4);
      if (k < 3){ R(g, px + 2 + k, py + 7 - (k === 1 ? 1 : 0), 3, 1, "rgba(220,240,255,.55)"); R(g, px + 5 + k, py + 6 + (k === 1 ? 1 : 0), 2, 1, "rgba(220,240,255,.4)"); }
      if (h32(x * 31 + y * 7 + Math.floor(t / 1600)) < .06){ R(g, px + 8, py + 3, 1, 1, "#ffffff"); R(g, px + 7, py + 4, 3, 1, "rgba(255,255,255,.6)"); } }
    /* springender Fisch */
    if (!sprung && W.length && Math.random() < 1 / 260){ const sicht = W.filter(([x, y]) => x * T > cam.x + 8 && x * T < cam.x + vw - 16 && y * T > cam.y + 8 && y * T < cam.y + vh - 16); if (sicht.length){ const [x, y] = sicht[Math.floor(Math.random() * sicht.length)]; sprung = { x: x * T + 4, y: y * T + 10, t: 0, f: Math.random() < .5 ? ["#c8ccd8", "#e8ecf4"] : ["#e88a30", "#f8c070"] }; } }
    if (sprung){ const s = sprung; s.t += 16; const k = s.t / 700;
      const ring = (rx, ry, rr, a) => { g.globalAlpha = a; R(g, rx - rr, ry, 1, 1, "#e8f4ff"); R(g, rx + rr, ry, 1, 1, "#e8f4ff"); R(g, rx, ry - 1, 1, 1, "#e8f4ff"); R(g, rx - rr + 1, ry - 1, rr * 2 - 1, 1, "rgba(232,244,255,.6)"); g.globalAlpha = 1; };
      if (k < 1){ const fx = Math.round(s.x + k * 10), fy = Math.round(s.y - Math.sin(k * Math.PI) * 10); R(g, fx - 2, fy - 1, 5, 2, s.f[0]); R(g, fx - 1, fy - 1, 3, 1, s.f[1]); R(g, fx - 3 + (k > .5 ? 7 : 0), fy - 1, 1, 2, s.f[0]); if (k < .25) ring(Math.round(s.x), Math.round(s.y), Math.round(1 + k * 12), 1 - k * 3); }
      else if (k < 1.8){ const q = k - 1; ring(Math.round(s.x + 10), Math.round(s.y), Math.round(1 + q * 6), 1 - q / .8); if (q < .1) for (let i = 0; i < 4; i++) teil(s.x + 10, s.y - 1, (Math.random() - .5) * .05, -.04 - Math.random() * .03, 300, "#d8ecff"); }
      else sprung = null; }
  }
  /* Entenküken folgen der Mutter */
  function kueken(objekte, g, t){
    const { R } = I(); let n = 0;
    for (const a of I().tiere()){ if (a.id !== "ente" || !a.wild) continue; if (n++ % 2) continue;
      a._spur = a._spur || []; const l = a._spur[a._spur.length - 1]; if (!l || Math.hypot(l[0] - a.x, l[1] - a.y) > 1.2) a._spur.push([a.x, a.y]); if (a._spur.length > 40) a._spur.shift();
      for (let k = 0; k < 3; k++){ const p = a._spur[Math.max(0, a._spur.length - 1 - (k + 1) * 9)] || [a.x - 6 * (k + 1) * (a.sp ? 1 : -1), a.y], v = a._spur[Math.max(0, a._spur.length - 6 - (k + 1) * 9)] || p, re = Math.abs(p[0] - v[0]) > .5 ? p[0] > v[0] : a.sp; const x = Math.round(p[0]) - 1, Q = (dx, dy, w, h, f) => R(g, re ? x - dx - w + 1 : x + dx, y + dy, w, h, f), y = Math.round(p[1]) + (k % 2), wob = Math.floor(t / 300 + k) % 2;
        objekte.push({ y: y + 1, d: () => { Q(0, -3 + wob, 3, 2, "#f0d040"); Q(-1, -4 + wob, 2, 2, "#f8e060"); Q(-2, -3 + wob, 1, 1, "#e88a30"); Q(-1, -4 + wob, 1, 1, "#2a2a2e"); Q(-1, -1, 4, 1, "rgba(220,240,255,.5)"); } }); } }
  }

  /* ================= 6 Klassen-Auftrag ================= */
  const AUF_WAREN = [["weizen", 1, 1], ["holz", 1, 1], ["stein", 1, 1], ["ruebli", 1, 1], ["eier", 1, .6], ["mehl", 2, .6], ["kartoffel", 2, 1], ["milch", 3, .6], ["brot", 4, .4], ["wolle", 5, .5], ["bretter", 6, .5], ["honig", 7, .4], ["kaese", 8, .3], ["fisch", 4, .5], ["apfel", 9, .6], ["mais", 4, 1], ["erdbeere", 6, .8], ["tomate", 8, .8]];
  const ANLASS = ["für das Dorffest", "für die Gäste aus dem Nachbardorf", "für den Wintervorrat", "für den Markt in der Stadt", "für das grosse Klassenpicknick", "für die neue Dorfküche", "für die Reise der Musikgesellschaft", "für das Sommerlager"];
  const AUF_DAUER = 3 * 864e5;
  function auftrag(){
    const { S, jetzt, lv } = I(), slot = Math.floor(jetzt() / AUF_DAUER);
    if (!S.klassenAuftrag || S.klassenAuftrag.slot !== slot){
      const l = lv(), moeglich = AUF_WAREN.filter(([k, ab]) => ab <= l && D().SACHEN[k]), r = h32(slot * 7919 + 13), [ware, , f] = moeglich[Math.floor(r * moeglich.length)] || ["weizen", 1, 1];
      const n = Math.max(20, Math.round((40 + l * 6) * f / 10) * 10);
      if (S.klassenAuftrag && !S.klassenAuftrag.fertig){ const s = summe(S.klassenAuftrag); if (s) I().log("Das Dorf", `hat den Auftrag mit ${s} von ${S.klassenAuftrag.n} ${D().SACHEN[S.klassenAuftrag.ware].name} beendet`); }
      S.klassenAuftrag = { slot, ware, n, anlass: ANLASS[Math.floor(h32(slot * 31 + 5) * ANLASS.length)], beitrag: {}, fertig: false, bis: (slot + 1) * AUF_DAUER };
    }
    return S.klassenAuftrag;
  }
  const summe = a => Object.values(a.beitrag || {}).reduce((x, y) => x + (+y || 0), 0);
  const lohn = a => ({ taler: a.n * 2, xp: a.n * 3 });
  function auftragMenu(){
    const { S, menu, symbolUrl, jetzt } = I(), a = auftrag(), s = Math.min(a.n, summe(a)), q = Math.round(s / a.n * 100), name = D().SACHEN[a.ware].name, hab = S.lager[a.ware] || 0;
    const rest = Math.max(0, a.bis - jetzt()), tage = Math.floor(rest / 864e5), std = Math.floor(rest % 864e5 / 36e5);
    const top = Object.entries(a.beitrag).filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]).slice(0, 5);
    const lo = lohn(a), html = `<div class="kh-ka"><img src="${symbolUrl(a.ware)}" alt=""><div><b>${a.n} ${E(name)} ${E(a.anlass)}</b><span class="kh-bar${a.fertig ? " gold" : ""}"><i style="width:${q}%"></i></span><small>${s} von ${a.n} geliefert · ${a.fertig ? "geschafft!" : `noch ${tage ? tage + " Tage " : ""}${std} Std.`}</small></div></div>
      <p>Die ganze Klasse liefert zusammen. Wenn ihr es rechtzeitig schafft, bekommt das Dorf <b>${lo.taler} Taler</b> und <b>${lo.xp} Dorfpunkte</b>.</p>
      ${top.length ? `<p><b>Am meisten geliefert:</b> ${top.map(([n, v]) => `${E(n)} (${v})`).join(", ")}</p>` : ""}<p class="kh-klein">Im Lager: ${hab} ${E(name)}</p>`;
    const liefern = m => { const x = Math.min(m, S.lager[a.ware] || 0, a.n - summe(a)); if (x <= 0){ I().hinweis(`Im Lager sind keine ${name}.`); return; }
      S.lager[a.ware] -= x; a.beitrag[S.ich] = (a.beitrag[S.ich] || 0) + x; S.rang[S.ich] = (S.rang[S.ich] || 0) + Math.ceil(x / 2); I().log(S.ich, `hat ${x} ${name} für den Klassenauftrag geliefert`);
      if (!a.fertig && summe(a) >= a.n){ a.fertig = true; S.lager.taler = (S.lager.taler || 0) + lo.taler; S.xp += lo.xp; I().log("Das Dorf", `hat den Klassenauftrag geschafft: ${a.n} ${name}!`); I().levelPruefen();
        const p = I().PLAETZE[0]; if (p) staubwolke(p); I().hinweis(`Geschafft! Die Klasse hat ${a.n} ${name} geliefert. +${lo.taler} Taler`, true); }
      I().speichern(); I().oben(); auftragMenu(); };
    menu("Klassenauftrag", html, a.fertig ? [knopf("Super gemacht!", "Der nächste Auftrag kommt bald", () => I().zu())] :
      [knopf("1 liefern", `aus dem Lager (${hab})`, () => liefern(1), hab < 1 && "Lager leer"), knopf("10 liefern", "", () => liefern(10), hab < 1 && "Lager leer"), knopf("Alles liefern", "was im Lager ist", () => liefern(9999), hab < 1 && "Lager leer")], true);
  }

  /* ================= 7 Rollen ================= */
  const ROLLEN = [
    { id: "bauer", n: "Bauer / Bäuerin", t: "Mehr Ernte von den Feldern", ist: k => D().PFLANZEN.some(p => p.id === k) },
    { id: "foerster", n: "Förster / Försterin", t: "Mehr Holz im Wald", ist: k => k === "holz" || k === "bretter" },
    { id: "steinmetz", n: "Steinmetz / Steinmetzin", t: "Mehr Steine aus dem Steinbruch", ist: k => k === "stein" },
    { id: "tier", n: "Tierpfleger / Tierpflegerin", t: "Mehr Eier, Milch, Wolle und Honig", ist: k => ["eier", "milch", "wolle", "honig"].includes(k) },
    { id: "baecker", n: "Bäcker / Bäckerin", t: "Mehr Mehl, Brot, Käse und Kuchen", ist: k => ["mehl", "brot", "kaese", "kuchen", "butter"].includes(k) },
    { id: "fischer", n: "Fischer / Fischerin", t: "Mehr Fische beim Angeln", ist: k => k === "fisch" },
    { id: "sammler", n: "Sammler / Sammlerin", t: "Mehr Äpfel, Pilze und Funde in der Natur", ist: k => ["apfel", "pilze", "lehm", "schilf"].includes(k) }];
  const tag = () => Math.floor((I().jetzt() + 36e5) / 864e5);
  const rolleVon = n => { const r = (I().S.rollen || {})[n]; return r && ROLLEN.find(x => x.id === r.r); };
  function bonus(k, n){ const r = rolleVon(I().S.ich); return r && r.ist(k) ? Math.max(1, Math.round(n * .5)) : 0; }
  function rolleMenu(){
    const { S, menu } = I(), r = rolleVon(S.ich), heute = (S.rollen || {})[S.ich], gewechselt = heute && heute.t === tag();
    const zahl = id => Object.values(S.rollen || {}).filter(x => x.r === id).length;
    menu("Deine Rolle im Dorf", `<p>Jedes Kind kann eine Rolle wählen. In deiner Rolle bekommst du <b>50 % mehr</b>. So verteilt sich die Arbeit im Dorf. Du kannst die Rolle einmal am Tag wechseln.</p>${r ? `<p>Deine Rolle: <b>${E(r.n)}</b></p>` : ""}`,
      ROLLEN.map(x => knopf(x.n + (r && r.id === x.id ? " (du)" : ""), `${x.t} · ${zahl(x.id)} ${zahl(x.id) === 1 ? "Kind" : "Kinder"}`, () => { S.rollen = S.rollen || {}; S.rollen[S.ich] = { r: x.id, t: tag() }; I().log(S.ich, `ist jetzt ${x.n.split(" / ")[0]}`); I().speichern(); I().oben(); I().hinweis(`Du bist jetzt ${x.n}. Dort bekommst du mehr.`); rolleMenu(); }, (r && r.id === x.id) ? "deine Rolle" : (gewechselt ? "erst morgen wieder" : ""))), true);
  }

  /* ================= 9 Überraschungen ================= */
  const EV_DAUER = 2 * 36e5;
  function ereignis(){
    const { S, jetzt } = I(), slot = Math.floor(jetzt() / EV_DAUER), r = h32(slot * 4231 + 77);
    const art = r < .34 ? "haendler" : r < .6 ? "aeste" : r < .86 ? "tier" : "";
    if (!S.ereignis || S.ereignis.slot !== slot) S.ereignis = { slot, art, weg: {} };
    return S.ereignis;
  }
  const AST_ORT = [];
  function orte(art, slot){
    const { WEG, wasDa, T } = I(), out = [];
    for (let k = 0; k < 400 && out.length < (art === "aeste" ? 8 : 1); k++){ const x = Math.floor(h32(slot * 97 + k * 13) * 26) - 4, y = Math.floor(h32(slot * 53 + k * 29) * 20) + 1;
      const ok = art === "aeste" ? WEG(x, y) : (() => { const w = wasDa(x, y); return w && w.art === "frei"; })();
      if (ok && !out.some(o => Math.abs(o[0] - x) + Math.abs(o[1] - y) < 3)) out.push([x * T + 8, y * T + 10]); }
    return out;
  }
  let evCache = null, evGemeldet = null;
  function evDinge(){
    const e = ereignis(); if (!e.art) return null;
    if (!evCache || evCache.slot !== e.slot){
      const { S } = I(), tiere = (S.tiere || []).filter(t => t.name);
      evCache = { slot: e.slot, art: e.art, orte: e.art === "haendler" ? [[13 * 16 + 8, 12 * 16 + 14]] : orte(e.art, e.slot), tier: tiere.length ? tiere[Math.floor(h32(e.slot * 11) * tiere.length)] : null };
      if (e.art === "tier" && !evCache.tier) evCache.art = "";
    }
    if (evGemeldet !== e.slot && evCache.art){ evGemeldet = e.slot; const txt = { haendler: "Die Händlerin Selma ist im Dorf! Sie steht beim Dorfplatz.", aeste: "Der Wind hat Äste auf die Wege geweht. Hilf beim Aufräumen!", tier: `${evCache.tier ? evCache.tier.name : "Ein Tier"} ist ausgebüxt! Findest du es im Dorf?` }[evCache.art];
      if (!(e.art === "tier" ? e.weg.tier : e.art === "aeste" ? Object.keys(e.weg).length >= evCache.orte.length : false)) setTimeout(() => I().hinweis(txt, true, evCache.art === "tier" && evCache.tier ? evCache.tier.art : ""), 2500); }
    return evCache.art ? evCache : null;
  }
  const SELMA = { h: "#3a2a22", s: "#e8b890", t: "#7a3a8a", p: "#3a2a4a", hut: 2, hf: "#c83a5a" };
  function evObjekte(objekte, g, t){
    const ev = evDinge(); if (!ev) return; const e = I().S.ereignis, { R, K, kind } = I();
    if (ev.art === "haendler"){ const [x, y] = ev.orte[0];
      objekte.push({ y, d: () => { R(g, x + 6, y - 14, 18, 14, "#8a5a32"); R(g, x + 6, y - 14, 18, 2, "#d83a2e"); for (let k = 0; k < 6; k++) R(g, x + 6 + k * 3, y - 16, 3, 2, k % 2 ? "#f8f4ec" : "#d83a2e");
        R(g, x + 8, y - 10, 4, 3, "#f0c040"); R(g, x + 14, y - 10, 3, 3, "#6ac040"); R(g, x + 19, y - 10, 3, 3, "#4a7ad8"); R(g, x + 7, y - 1, 2, 3, "#5a3a22"); R(g, x + 21, y - 1, 2, 3, "#5a3a22");
        g.drawImage(kind(Math.floor(t / 900) % 2 && 0, SELMA, false), x - 7, y - 17);
        const k = Math.floor(t / 300) % 2; R(g, x - 1, y - 24 - k, 3, 3, "#f0c040"); R(g, x, y - 25 - k, 1, 1, "#fff8c0"); } }); }
    if (ev.art === "aeste") ev.orte.forEach(([x, y], i) => { if (e.weg[i]) return; objekte.push({ y: y + 1, d: () => {
      R(g, x - 9, y, 18, 2, "rgba(0,0,0,.2)"); R(g, x - 9, y - 3, 18, 3, K); R(g, x - 8, y - 2, 16, 2, "#7a4a2a"); R(g, x - 8, y - 2, 16, 1, "#a8743f");
      R(g, x - 4, y - 8, 2, 6, K); R(g, x - 3, y - 7, 1, 5, "#7a4a2a"); R(g, x + 3, y - 7, 2, 5, K); R(g, x + 4, y - 6, 1, 4, "#7a4a2a");
      for (const [lx, ly, f] of [[-7, -6, "#4e9a3a"], [-5, -10, "#3f7a30"], [-2, -9, "#56a843"], [2, -9, "#4e9a3a"], [5, -8, "#3f7a30"], [7, -4, "#56a843"], [-9, -3, "#3f7a30"]]){ R(g, x + lx - 1, y + ly - 1, 4, 3, K); R(g, x + lx, y + ly, 3, 2, f); }
      const k = Math.floor(t / 300 + i) % 2; R(g, x - 2, y - 20 - k, 4, 6, K); R(g, x - 1, y - 19 - k, 2, 4, "#f0c040"); R(g, x - 2, y - 13 - k, 4, 3, K); R(g, x - 1, y - 12 - k, 2, 1, "#f0c040"); } }); });
    if (ev.art === "tier" && !e.weg.tier && ev.tier){ const [x, y] = ev.orte[0] || [0, 0], id = ev.tier.art;
      /* schaut immer in die Richtung, in die es läuft */
      const im = I().inGroesse(I().tierSprite(id, 0, Math.cos(t / 1700) > 0), id), hop = Math.abs(Math.sin(t / 260)) * 2, dx = Math.round(Math.sin(t / 1700) * 8);
      objekte.push({ y, d: () => { R(g, x + dx - 5, y, 10, 2, "rgba(0,0,0,.2)"); g.drawImage(im, Math.round(x + dx - im.width / 2), Math.round(y - im.height - hop)); const k = Math.floor(t / 400) % 2; R(g, x + dx - 1, y - im.height - 8 - k, 2, 4, "#f0c040"); R(g, x + dx - 1, y - im.height - 3 - k, 2, 1, "#f0c040"); } }); }
  }
  function evKlick(wx, wy){
    const ev = evDinge(); if (!ev) return false; const { S, menu, hinweis, log, speichern, oben, gib } = I(), e = S.ereignis;
    const nah = ([x, y], r = 9) => Math.abs(wx - x) < r && wy < y + 4 && wy > y - 20;
    if (ev.art === "haendler" && nah(ev.orte[0], 16)){ haendler(); return true; }
    if (ev.art === "aeste"){ const i = ev.orte.findIndex((o, i) => !e.weg[i] && nah(o)); if (i >= 0){ e.weg[i] = S.ich; gib("holz", 2); S.rang[S.ich] = (S.rang[S.ich] || 0) + 1;
      for (let k = 0; k < 10; k++) teil(ev.orte[i][0], ev.orte[i][1] - 3, (Math.random() - .5) * .08, -Math.random() * .08, 600, k % 2 ? "#4e9a3a" : "#8a5a32");
      if (Object.keys(e.weg).length >= ev.orte.length){ S.lager.taler = (S.lager.taler || 0) + 20; log("Das Dorf", "hat alle Sturmäste weggeräumt"); hinweis("Alle Äste sind weg! Das Dorf bekommt 20 Taler.", true);
        for (const b of Object.values(S.bau)) if (b && b.fertig){ b.glanz = 100; b.t = I().jetzt(); } } else hinweis(`Ast weggeräumt: +2 Holz. Noch ${ev.orte.length - Object.keys(e.weg).length}.`);
      speichern(); oben(); return true; } }
    if (ev.art === "tier" && !e.weg.tier && ev.tier && nah(ev.orte[0], 12)){ e.weg.tier = S.ich; const st = (S.tiere || []).find(t => t.u === ev.tier.u); if (st){ st.glueck = 100; st.t = I().jetzt(); }
      S.lager.taler = (S.lager.taler || 0) + 15; S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; log(S.ich, `hat ${ev.tier.name} gefunden und zurückgebracht`); speichern(); oben();
      menu("Gefunden!", `<p class="kh-gefunden"><img src="${window.KlassenHof._tier(ev.tier.art)}" alt=""></p><p>Du hast <b>${E(ev.tier.name)}</b> gefunden! Es ist zurück im Gehege und ganz glücklich. Das Dorf bekommt 15 Taler.</p>`, [knopf("Super", "", () => I().zu())]); return true; }
    return false;
  }
  const ANGEBOT = [
    { id: "duenger", n: "Goldener Dünger", t: "Alle Felder wachsen sofort 1 Stunde weiter", p: 30, tun: () => window.KlassenHof._vor(60) },
    { id: "glanz", n: "Glanzpulver", t: "Alle Gebäude glänzen wieder wie neu", p: 40, tun: () => { for (const b of Object.values(I().S.bau)) if (b && b.fertig){ b.glanz = 100; b.t = I().jetzt(); } } },
    { id: "futter", n: "Wunderfutter", t: "Alle Tiere sind ganz glücklich", p: 30, tun: () => { for (const st of I().S.tiere || []){ st.glueck = 100; st.t = I().jetzt(); } } },
    { id: "kiste", n: "Überraschungskiste", t: "Zufällige Waren für das Lager", p: 25, tun: () => { const S = I().S, w = ["holz", "stein", "bretter", "mehl", "honig", "wolle", "kaese"].filter(k => D().SACHEN[k]); for (let k = 0; k < 3; k++){ const x = w[Math.floor(Math.random() * w.length)]; S.lager[x] = (S.lager[x] || 0) + 5; } } }];
  function haendler(){
    const { S, menu } = I(), e = S.ereignis;
    menu("Händlerin Selma", `<p>«Grüezi! Ich reise von Dorf zu Dorf. Heute habe ich besondere Sachen dabei. Jede gibt es nur einmal.»</p><p class="kh-klein">Dorfkasse: ${S.lager.taler || 0} Taler</p>`,
      ANGEBOT.map(a => knopf(`${a.n} für ${a.p} Taler`, a.t, () => { if ((S.lager.taler || 0) < a.p){ I().hinweis("Zu wenig Taler in der Dorfkasse."); return; } S.lager.taler -= a.p; e.weg[a.id] = S.ich; a.tun(); I().log(S.ich, `hat bei Selma ${a.n} gekauft`); I().speichern(); I().oben(); I().hinweis(`${a.n} gekauft!`); haendler(); }, e.weg[a.id] ? `schon gekauft von ${e.weg[a.id]}` : "")), true);
  }

  /* ================= 10 Sammelbuch ================= */
  function merken(k){ const S = I().S; S.buch = S.buch || {}; if (!S.buch[k]){ S.buch[k] = S.ich; const n = Object.keys(S.buch).length; if (n % 10 === 0){ S.lager.taler = (S.lager.taler || 0) + 25; I().hinweis(`Sammelbuch: ${n} Einträge! Das Dorf bekommt 25 Taler.`, true); } } }
  function buchMenu(teil = "pflanzen"){
    const { S, menu, symbolUrl } = I(); S.buch = S.buch || {};
    const H = D(), seiten = {
      pflanzen: { n: "Pflanzen", l: H.PFLANZEN.map(p => ({ id: p.id, n: H.SACHEN[p.id].name, img: symbolUrl(p.id), hat: S.buch[p.id], wo: `ab Level ${p.lv}` })) },
      waren: { n: "Waren", l: Object.keys(H.SACHEN).filter(k => !H.PFLANZEN.some(p => p.id === k) && k !== "taler").map(k => ({ id: k, n: H.SACHEN[k].name, img: symbolUrl(k), hat: S.buch[k] || ((S.lager[k] || 0) > 0 ? "das Dorf" : ""), wo: "herstellen oder finden" })) },
      tiere: { n: "Tiere", l: (H.TIERARTEN || []).map(a => { const t = (S.tiere || []).find(t => t.art === a.id); return { id: a.id, n: a.name, img: window.KlassenHof._tier(a.id), hat: t ? (t.pate || "das Dorf") : "", wo: `ab Level ${a.lv}` }; }) },
      fische: { n: "Fische", l: (H.FISCHE || []).map(f => ({ id: f.id, n: f.n || f.name, img: I().fischImg ? null : null, html: I().fischImg ? I().fischImg(f.id, !!(S.fischbuch || {})[f.id]) : "", hat: (S.fischbuch || {})[f.id] ? (S.fischbuch[f.id].wer || "das Dorf") : "", wo: "beim Angeln" })) },
      funde: { n: "Funde", l: ((window.KlassenHofMehr && KlassenHofMehr._FUNDE) || []).map(f => ({ id: f.id, n: f.n, hat: (S.funde || {})[f.id] ? (S.funde[f.id].wer || "das Dorf") : "", wo: "beim Arbeiten" })) } };
    const s = seiten[teil] || seiten.pflanzen, alle = Object.values(seiten).reduce((a, x) => a + x.l.length, 0), hab = Object.values(seiten).reduce((a, x) => a + x.l.filter(e => e.hat).length, 0);
    const html = `<p>Die Klasse hat <b>${hab} von ${alle}</b> Dingen entdeckt. Alle 10 neuen Einträge gibt es 25 Taler.</p>
      <div class="kh-buchreiter">${Object.entries(seiten).map(([k, x]) => `<button type="button" data-buch="${k}"${k === teil ? ' class="an"' : ""}>${x.n} ${x.l.filter(e => e.hat).length}/${x.l.length}</button>`).join("")}</div>
      <div class="kh-buchgitter">${s.l.map(e => `<div class="${e.hat ? "" : "nein"}">${e.html ? e.html : e.img ? `<img src="${e.img}" alt="">` : `<span class="kh-buchfrage">?</span>`}<b>${e.hat ? E(e.n) : "???"}</b><small>${e.hat ? "entdeckt von " + E(e.hat) : E(e.wo)}</small></div>`).join("")}</div>`;
    menu("Sammelbuch", html, [], true);
    const m = I().ov().querySelector(".kh-menu"); m.querySelectorAll("[data-buch]").forEach(b => b.onclick = () => buchMenu(b.dataset.buch));
  }

  /* ================= Noch mehr Optik (Pipo 18.12.: «optisch noch mehr») ================= */
  let gluehen = [], libellen = [], spurT = 0;
  function stimmung(g, t, dt, cam, vw, vh){
    const { R } = I(), W = window.KlassenHofWelt, dk = W ? W.dunkel() : 0, w = wetterNun(), h = W && W.stunde ? W.stunde() : new Date().getHours() + new Date().getMinutes() / 60;
    /* Licht je nach Tageszeit: Morgen golden, Abend orange */
    const farbe = h >= 6 && h < 9 ? [255, 210, 140, .10 * (1 - Math.abs(h - 7.5) / 1.5)] : h >= 16 && h < 19.5 ? [255, 150, 80, .14 * (1 - Math.abs(h - 18) / 2)] : null;
    if (farbe && farbe[3] > 0){ g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(${farbe[0]},${farbe[1]},${farbe[2]},${Math.min(.5, farbe[3] * 4)})`; g.fillRect(cam.x, cam.y, vw, vh); g.restore(); }
    /* Sonnenstrahlen bei Sonne am Tag */
    if (w === "sonne" && dk < .1){ g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 4; k++){ const x = cam.x + ((k * 230 + t / 90) % (vw + 300)) - 150, a = .035 + .02 * Math.sin(t / 1800 + k);
      g.fillStyle = `rgba(255,240,190,${a})`; g.beginPath(); g.moveTo(x, cam.y); g.lineTo(x + 40, cam.y); g.lineTo(x + 40 - vh * .5, cam.y + vh); g.lineTo(x - vh * .5, cam.y + vh); g.closePath(); g.fill(); } g.restore(); }
    /* Glühwürmchen in der Nacht */
    if (dk > .3 && w !== "regen" && w !== "sturm" && w !== "schnee"){
      while (gluehen.length < 26) gluehen.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, p: Math.random() * 9, v: Math.random() * 6 });
      g.save(); g.globalCompositeOperation = "lighter";
      for (const f of gluehen){ f.p += dt / 900; f.x += Math.cos(f.p + f.v) * .012 * dt; f.y += Math.sin(f.p * 1.3) * .008 * dt; const a = Math.max(0, Math.sin(f.p * 2 + f.v)) * .9;
        if (f.x < cam.x - 10 || f.x > cam.x + vw + 10 || f.y < cam.y - 10 || f.y > cam.y + vh + 10){ f.x = cam.x + Math.random() * vw; f.y = cam.y + Math.random() * vh; }
        if (a > .05){ g.fillStyle = `rgba(200,255,120,${a * .3})`; g.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 1, 3, 3); R(g, Math.round(f.x), Math.round(f.y), 1, 1, `rgba(240,255,170,${a})`); } }
      g.restore();
    } else gluehen = [];
    /* Libellen über dem Wasser am Tag */
    const Wa = I().WASSER || [];
    if (dk < .3 && w !== "regen" && w !== "sturm" && w !== "schnee" && Wa.length){
      while (libellen.length < 5){ const [x, y] = Wa[Math.floor(Math.random() * Wa.length)]; libellen.push({ x: x * 16 + 8, y: y * 16 + 4, hx: x * 16 + 8, hy: y * 16 + 4, p: Math.random() * 9, f: ["#3a8ad8", "#d83a5a", "#3ab890"][libellen.length % 3] }); }
      for (const l of libellen){ l.p += dt / 500; const ruck = Math.floor(l.p) % 4 === 0; if (ruck){ l.x += Math.cos(l.p * 3) * .08 * dt; l.y += Math.sin(l.p * 2) * .05 * dt; } l.x += (l.hx - l.x) * .002 * dt; l.y += (l.hy - l.y) * .002 * dt;
        if (l.x < cam.x - 20 || l.x > cam.x + vw + 20 || l.y < cam.y - 20 || l.y > cam.y + vh + 20) continue; const fl = Math.floor(t / 40) % 2;
        R(g, Math.round(l.x) - 3, Math.round(l.y), 6, 1, l.f); R(g, Math.round(l.x) - 1, Math.round(l.y) - 1 - fl, 1, 1, "rgba(230,245,255,.8)"); R(g, Math.round(l.x) + 1, Math.round(l.y) - 1 - fl, 1, 1, "rgba(230,245,255,.8)"); R(g, Math.round(l.x) - 1, Math.round(l.y) + 1 + fl, 1, 1, "rgba(230,245,255,.6)"); R(g, Math.round(l.x) + 1, Math.round(l.y) + 1 + fl, 1, 1, "rgba(230,245,255,.6)"); }
    } else libellen = [];
    /* Staubwölkchen unter laufenden Figuren */
    spurT += dt; if (spurT > 140){ spurT = 0; for (const l of I().leute()) if (l.ziel && !(w === "regen" || w === "schnee")) teil(l.x - 2 + Math.random() * 4, l.y, (Math.random() - .5) * .01, -.006, 420, w === "nebel" ? "#c8c8c8" : "#d8c8a0", 0, 1); }
    /* Weicher dunkler Rand (Vignette) */
    if (!vign || vign.w !== vw || vign.h !== vh){ const [c, gg] = I().leinwand(vw, vh), gr = gg.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * .45, vw / 2, vh / 2, Math.max(vw, vh) * .75); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(20,14,8,.22)"); gg.fillStyle = gr; gg.fillRect(0, 0, vw, vh); vign = { c, w: vw, h: vh }; }
    g.drawImage(vign.c, cam.x, cam.y);
  }
  let vign = null;
  /* Schildkröte sonnt sich auf einem Stamm im Weiher (wenn gebaut) */
  function weiherSchildkroete(objekte, g, t){
    const { S, PLAETZE, T, R } = I(), p = PLAETZE.find(p => S.bau[p.id] && S.bau[p.id].id === "weiher" && S.bau[p.id].fertig); if (!p) return;
    const x = p.x * T + p.w * T / 2 + 6, y = p.y * T + p.h * T - 10, kopf = Math.sin(t / 2200) > .3 ? 1 : 0;
    objekte.push({ y: y + 1, d: () => { R(g, x - 9, y - 1, 16, 3, "#6a4228"); R(g, x - 9, y - 1, 16, 1, "#8a5a32"); R(g, x + 6, y - 1, 2, 3, "#c8955a");
      R(g, x - 5, y - 5, 8, 4, "#3a4a2a"); R(g, x - 4, y - 6, 6, 1, "#4a6a3a"); R(g, x - 3, y - 4, 2, 1, "#6a8a4a"); R(g, x + 1, y - 4, 1, 1, "#6a8a4a"); R(g, x + 3, y - 4 - kopf, 3, 2, "#5a7a3a"); R(g, x + 5, y - 4 - kopf, 1, 1, "#1a1a1a"); R(g, x - 4, y - 1, 2, 1, "#5a7a3a"); R(g, x + 1, y - 1, 2, 1, "#5a7a3a"); } });
  }
  function buchIcon(){ if (buchIcon.u) return buchIcon.u; const [c, g] = I().leinwand(12, 12), { R } = I(); R(g, 1, 2, 10, 9, "#2b1d14"); R(g, 2, 3, 4, 7, "#c83a2e"); R(g, 6, 3, 4, 7, "#d84a3a"); R(g, 6, 3, 1, 7, "#8a1e1a"); R(g, 3, 5, 2, 1, "#f0c040"); R(g, 7, 5, 2, 1, "#f0c040"); R(g, 3, 7, 2, 1, "#f8e0b0"); R(g, 7, 7, 2, 1, "#f8e0b0"); return (buchIcon.u = c.toDataURL()); }

  /* ================= Einbindung ================= */
  function chip(){
    const { S } = I(); if (!S) return ""; const a = auftrag(), q = Math.min(100, Math.round(summe(a) / a.n * 100)), r = rolleVon(S.ich);
    return `<button class="kh-chip" data-glanz="auftrag">Klassenauftrag ${a.fertig ? "geschafft" : q + " %"}</button><button class="kh-chip" data-glanz="rolle">${r ? E(r.n.split(" / ")[0]) : "Rolle wählen"}</button>`;
  }
  let verbunden = null;
  function verbinden(){ const ov = I().ov(); if (!ov || verbunden === ov) return; verbunden = ov; fertigGesehen = null; evGemeldet = null;
    ov.addEventListener("click", e => { const c = e.target.closest("[data-glanz]"); if (!c) return; if (c.dataset.glanz === "auftrag") auftragMenu(); if (c.dataset.glanz === "rolle") rolleMenu(); }); }
  function boden(g, t, dt){ const c = window.KlassenHof._cam(), cv = I().ov() && I().ov().querySelector(".kh-welt canvas"); if (!cv) return; verbinden(); wasserBoden(g, t, c, cv.width, cv.height); pfuetzen(g, t, c, cv.width, cv.height); schneeDecke(g, dt || 16); if (decke < .5) grasWind(g, t, c, cv.width, cv.height); }
  /* Pipo 18.12. «1»: Grasbüschel wiegen sich im Wind (nur auf freier Wiese, Liste alle 5 s neu) */
  let gras = null, grasT = 0;
  function grasWind(g, t, cam, vw, vh){
    const J = I(); if (!J.bodenTyp || !J.wasDa) return;
    if (!gras || t - grasT > 5000){ grasT = t; gras = [];
      for (let y = -37; y < 60; y++) for (let x = -28; x < 50; x++){ const r = h32(x * 7919 + y * 104729); if (r > .16) continue;
        if (J.bodenTyp(x, y) !== "gras") continue; if (window.KlassenHofAltstadt && KlassenHofAltstadt.hier(x, y)) continue; const w = J.wasDa(x, y); if (w && w.art !== "frei") continue;
        gras.push([x * 16 + 2 + Math.floor(r * 70) % 11, y * 16 + 6 + Math.floor(r * 300) % 9, r]); } }
    const { R } = J, sturm = wetterNun() === "sturm", amp = sturm ? 2.2 : 1.2, sp = sturm ? 420 : 900;
    for (const [px, py, r] of gras){ if (px < cam.x - 8 || px > cam.x + vw + 8 || py < cam.y - 8 || py > cam.y + vh + 8) continue;
      const s = Math.round(Math.sin(t / sp + px * .07 + py * .05) * amp), f1 = "#2f6e28", f2 = r < .08 ? "#8ad860" : "#6fbe4a";
      R(g, px, py - 2, 1, 3, f1); R(g, px + 2, py - 3, 1, 4, f1); R(g, px + 4, py - 2, 1, 3, f1);
      R(g, px + Math.round(s / 2), py - 4, 1, 2, f2); R(g, px + 2 + s, py - 6, 1, 3, f2); R(g, px + 4 + Math.round(s / 2), py - 4, 1, 2, f2);
      if (r < .03) R(g, px + 2 + s, py - 7, 1, 1, "#f8e070"); }
  }
  /* ================= Häuser mit Leben (Pipo 18.12. «5»): Licht geht am Abend an und aus, Türen gehen auf ================= */
  function hausLeben(objekte, g, t){
    const { R, leute } = I(), dk = window.KlassenHofWelt && KlassenHofWelt.dunkel ? KlassenHofWelt.dunkel() : 0, alle = leute ? leute() : [];
    const slot = Math.floor(Date.now() / 1200000);   /* alle 20 Minuten ändern einige Fenster */
    for (const o of gebaeudeListe()){
      const { info, gx, gy, def, key } = o; if (!info.fenster || (!info.fenster.length && !info.tueren.length)) continue;
      const ox = gx + info.ox + 1, oy = gy + info.oy + 1, k0 = sid(key + o.p.id);
      objekte.push({ y: gy + def.h * 16 - 1.9, d: () => {
        if (dk > .05) info.fenster.forEach(([x, y], i) => { if (h32(k0 + i * 977 + slot * 31) > .68) return;
          g.globalAlpha = Math.min(1, dk * 1.6); R(g, ox + x, oy + y, 5, 5, "#f8d878"); R(g, ox + x, oy + y, 2, 2, "#fff4c0"); R(g, ox + x + 2, oy + y, 1, 5, "#6a4020"); R(g, ox + x, oy + y + 2, 5, 1, "#6a4020");
          g.globalAlpha = Math.min(.35, dk * .5); R(g, ox + x - 2, oy + y - 2, 9, 9, "#f8d878"); g.globalAlpha = 1; });
        info.tueren.forEach(([x, y, w, h], i) => {
          const tx = ox + x + w / 2, ty = oy + y + h;
          const nah = alle.some(l => Math.abs(l.x - tx) < 10 && Math.abs(l.y - ty) < 9);
          const z = 41000 + (k0 % 9) * 3000, jemand = h32(k0 + i + Math.floor(t / z) * 13) < .35 && (t % z) < 2600;
          if (!nah && !jemand) return;
          R(g, ox + x + 1, oy + y + 1, w - 2, h - 1, dk > .05 ? "#f0c060" : "#1e1410");
          if (dk > .05){ R(g, ox + x + 1, oy + y + 1, w - 2, 1, "#f8e8a0"); g.globalAlpha = .3; R(g, ox + x - 1, oy + y + h, w + 2, 3, "#f8d878"); g.globalAlpha = 1; }
          R(g, ox + x + 1, oy + y + 1, Math.max(1, Math.floor((w - 2) / 3)), h - 1, "#7a4a26"); R(g, ox + x + 1, oy + y + 1, 1, h - 1, "#4a2c18");
          if (jemand && !nah && h >= 9){ const px = ox + x + Math.floor(w / 2), py = oy + y + h; R(g, px - 1, py - 8, 3, 3, "#f0c8a0"); R(g, px - 2, py - 5, 5, 4, ["#4a7ac8", "#c84a4a", "#4a9a5a"][k0 & 1 ? 0 : (k0 >>> 3) % 3]); R(g, px - 1, py - 9, 3, 1, "#5a3a22"); }
        });
      } });
    }
  }
  function objekte(o, g, t, dt){ hausLeben(o, g, t); lebenObjekte(o, g, t); kueken(o, g, t); weiherSchildkroete(o, g, t); evObjekte(o, g, t); }
  function vorne(g, t, dt, cam, vw, vh){
    dachSchnee(g); wetterVorne(g, t, dt, cam, vw, vh); stimmung(g, t, dt, cam, vw, vh); bauFertigPruefen();
    const { R } = I(); teile = teile.filter(p => (p.t -= dt) > 0);
    for (const p of teile){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; g.globalAlpha = Math.min(1, p.t / 300); R(g, Math.round(p.x), Math.round(p.y), p.s, p.s, p.f); } g.globalAlpha = 1;
  }
  function rolleText(n){ const r = rolleVon(n); return r ? r.n : ""; }

  /* Pipo 18.12.: «wenn ein Tier ausbüxt, muss es nicht mehr im Gehege sein» → Nummer des ausgebüxten Tiers (oder null) */
  function ausgebuext(){ try { const e = ereignis(), ev = evDinge(); return ev && ev.art === "tier" && ev.tier && !(e.weg && e.weg.tier) ? ev.tier.u : null; } catch (x){ return null; } }
  window.KlassenHofGlanz = { decke: dt => deckeStand(dt || 0), wetter: wetterVorne, ausgebuext, boden, objekte, vorne, bau, klick: evKlick, bonus, merken, buchMenu, chip, echtWetter, rolleText, auftragMenu, rolleMenu, _auftrag: auftrag, _ereignis: ereignis, _staub: staubwolke, buchIcon, _evNeu: () => { evCache = null; return evDinge(); } };
})();
