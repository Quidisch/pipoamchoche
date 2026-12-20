/* Klassenhof Sonnweid: Bahnhof mit Gästen (Pipo 18.12.2026: «einen Bahnhof, bei dem die Gäste kommen und im Dorf einkaufen.
   Die geben Dorftaler aus, mit denen man auch Arbeiten bezahlen kann, oder ich kann Touristen bei Matheproblemen helfen und bekomme dafür Taler»).
   - Alle 15 Minuten fährt ein Pendelzug aus dem Wald in den Bahnhof (oben links). Der Fahrplan hängt nur an der Uhrzeit, alle Geräte sehen denselben Zug.
   - Gäste steigen aus, spazieren zu euren Gebäuden und kaufen ein (+Taler für die Dorfkasse).
   - Sprechblase mit Ware = Gast will etwas kaufen. Fragezeichen = Gast hat ein Matheproblem (Textaufgabe) → richtig = Taler.
   - Arbeiten mit Talern bezahlen: Knopf in jeder Aufgabe (hof.js, TALER_ARBEIT).
   Braucht hof.js (KlassenHof._innen). Keine Emojis, eigene Pixelbilder. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen(), D = () => window.HofDaten;
  const BAHN_LV = 4, P = 900000,   /* Pipo 19.12.: «der Zug soll nur alle 15 min kommen» */
    HALT = 92, STATION_X = 16, K = "#2b1d14";
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const wahl = (r, a) => a[Math.floor(r() * a.length)];
  const zwischen = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  /* Was Gäste gerne kaufen und wie viel sie pro Stück zahlen */
  const PREIS = { weizen: 2, ruebli: 2, kartoffel: 2, salat: 2, mais: 2, erdbeere: 3, tomate: 3, sonnenblume: 3, kuerbis: 4, kohl: 3, lavendel: 4, heidelbeere: 4, raps: 3, kraeuter: 4, melone: 5, zwiebel: 2, bohne: 2, erbse: 2, gurke: 2, himbeere: 2, zucchetti: 2, knoblauch: 2, spinat: 2, randen: 2, hafer: 2, paprika: 3, roggen: 3, gerste: 3, lauch: 4, johannisbeere: 4, chili: 4, aubergine: 4, spargel: 4, flachs: 4, reis: 4, baumwolle: 5, hopfen: 5, artischocke: 5, safran: 5, ananas: 6, teestrauch: 6, vanille: 7, kaffee: 7, kakao: 8, drachenfrucht: 9, goldweizen: 9, sonnenstern: 11,
    eier: 4, milch: 4, wolle: 5, honig: 6, mehl: 5, brot: 7, kaese: 8, bretter: 4, fisch: 7, apfel: 3, pilze: 5, butter: 6, saft: 7, most: 7, kuchen: 12, pizza: 14, topf: 9, korb: 9, strauss: 8, glace: 6 };
  const NAMEN = ["Frau Keller", "Herr Brunner", "Frau Huber", "Herr Graf", "Frau Steiner", "Herr Frei", "Frau Moser", "Herr Baumann", "Frau Lüthi", "Herr Zbinden", "Frau Egli", "Herr Wyss", "Familie Kunz", "Frau Bachmann", "Herr Roth", "Frau Gerber"];
  const HER = ["Bern", "Luzern", "Basel", "Chur", "Genf", "Lugano", "Thun", "Schaffhausen", "Winterthur", "Sitten", "Zug", "Aarau", "Freiburg", "Neuenburg", "Glarus", "Solothurn"];
  const FARBEN = ["#d83a2e", "#3e5a8a", "#f0b830", "#4a9a3a", "#8060a8", "#e890b0", "#2a8a8a", "#e07030"];

  /* ---------- Textaufgaben der Gäste (5. Klasse, ganze Zahlen) ---------- */
  const RECHNUNGEN = [
    r => { const n = zwischen(r, 3, 9), p = zwischen(r, 6, 19); return { f: `Wir sind ${n} Personen. Eine Fahrkarte kostet ${p} Franken. Wie viele Franken zahlen wir zusammen?`, a: n * p, e: "Franken" }; },
    r => { const a = zwischen(r, 12, 38), b = zwischen(r, 4, 19); return { f: `Ich kaufe Käse für ${a} Franken und Brot für ${b} Franken. Ich zahle mit einer 100er-Note. Wie viele Franken bekomme ich zurück?`, a: 100 - a - b, e: "Franken" }; },
    r => { const n = zwischen(r, 3, 8), k = zwischen(r, 3, 9); return { f: `Wir haben ${n * k} Äpfel gekauft und sind ${n} Personen. Wie viele Äpfel bekommt jede Person?`, a: k, e: "Äpfel" }; },
    r => { const a = zwischen(r, 14, 32), b = zwischen(r, 3, a - 4); return { f: `Unsere Wanderung ist ${a} km lang. Wir sind schon ${b} km gegangen. Wie viele km fehlen noch?`, a: a - b, e: "km" }; },
    r => { const h = zwischen(r, 1, 3), m = zwischen(r, 1, 11) * 5; return { f: `Die Zugfahrt nach Hause dauert ${h} Stunde${h > 1 ? "n" : ""} und ${m} Minuten. Wie viele Minuten sind das?`, a: h * 60 + m, e: "Minuten" }; },
    r => { const n = zwischen(r, 4, 12), p = zwischen(r, 5, 9) * 10; return { f: `Ich kaufe ${n} Postkarten. Eine kostet ${p} Rappen. Wie viele Rappen kostet das zusammen?`, a: n * p, e: "Rappen" }; },
    r => { const g = zwischen(r, 9, 31), z = g % 4 ? g : g + 1; return { f: `Wir sind ${z} Personen. In ein Zimmer passen 4 Personen. Wie viele Zimmer brauchen wir mindestens?`, a: Math.ceil(z / 4), e: "Zimmer" }; },
    r => { const k = zwischen(r, 2, 5), p = zwischen(r, 3, 6), n = zwischen(r, 3, 7); return { f: `Eine Kugel Glace kostet ${p} Franken. Wir sind ${n} Kinder und jedes nimmt ${k} Kugeln. Wie viele Franken kostet das?`, a: k * p * n, e: "Franken" }; },
    r => { const a = zwischen(r, 120, 480), b = zwischen(r, 60, 240); return { f: `Im Zug sitzen ${a} Leute. In Sonnweid steigen ${b} aus. Wie viele bleiben im Zug?`, a: a - b, e: "Leute" }; },
    r => { const kg = zwischen(r, 2, 6), g = zwischen(r, 1, 9) * 100; return { f: `Mein Rucksack wiegt ${kg} kg und ${g} g. Wie viele Gramm sind das?`, a: kg * 1000 + g, e: "Gramm" }; },
    r => { const s = zwischen(r, 2, 9), w = zwischen(r, 3, 8); return { f: `Ein Souvenir-Glas Honig kostet ${s} Franken. Ich kaufe ${w} Gläser und noch eine Karte für 2 Franken. Wie viele Franken zahle ich?`, a: s * w + 2, e: "Franken" }; },
    r => { const n = zwischen(r, 2, 6) * 6; return { f: `Im Zug gibt es ${n} Sitzplätze pro Wagen. Der Zug hat 2 Wagen. Wie viele Sitzplätze sind es zusammen?`, a: n * 2, e: "Plätze" }; }
  ];
  const rechnung = seed => { const r = rng(seed); return wahl(r, RECHNUNGEN)(r); };

  /* ---------- Fahrplan: nur die Uhrzeit zählt ---------- */
  const X0 = () => (I().XA || 0) * T(), WEIT = () => HALT - X0() + 170;   /* der Zug kommt vom Westrand der Karte */
  function zugX(ph){
    if (ph < 8000){ const e = 1 - ph / 8000; return HALT - WEIT() * e * e; }
    if (ph < 38000) return HALT;
    if (ph < 46000){ const e = (ph - 38000) / 8000; return HALT - WEIT() * e * e; }
    return null;
  }
  const offen = () => { const { lv } = I(); return lv() >= BAHN_LV; };
  /* Pipo 20.12.: «Zuggäste kommen nur, solange jemand online ist» → nur mit Online-Verbindung und mindestens einem Kind im Dorf (Herr Wetter zählt nicht) */
  function jemandDa(){
    const O = window.KlassenHofOnline; if (!O || !O.status || !O.status.an) return false;
    const { S, leute, pipoStill, pipoName } = I();
    if (!pipoStill(S.ich)) return true;
    return leute().some(l => l.echt && !pipoName(l.n));
  }

  /* ---------- Gäste eines Zuges (für alle gleich, Seed = Zug-Nummer) ---------- */
  function gaesteVon(s){
    const r = rng(s * 7919 + 13), { lv } = I(), n = 2 + Math.min(3, Math.floor(lv() / 12)) + (r() < .4 ? 1 : 0), out = [];
    const waren = Object.keys(PREIS).filter(k => D().SACHEN[k]);
    for (let k = 0; k < n; k++){
      const w = r(), f = wahl(r, FARBEN), aus = { h: wahl(r, ["#2a1a12", "#a85a2a", "#e0b040", "#5e3a22", "#d8d8d0", "#8a4a20"]), s: wahl(r, ["#f4d0b0", "#c88a5a", "#f0c098", "#8a5a3a"]), t: f, p: wahl(r, ["#3a3a44", "#5a4232", "#3e5a8a", "#6a6a4a"]), hut: wahl(r, [0, 2, 3, 3, 1]), hf: wahl(r, FARBEN) };
      let wunsch;
      if (w < .42){ const ware = wahl(r, waren), m = zwischen(r, 1, 3); wunsch = { art: "kauf", k: ware, n: m * (PREIS[ware] <= 3 ? 2 : 1), preis: 0 }; wunsch.preis = wunsch.n * PREIS[ware] + zwischen(r, 1, 3); }
      else if (w < .8) wunsch = { art: "mathe", seed: s * 31 + k };
      else wunsch = { art: "schau" };
      out.push({ id: s + "-" + k, s, k, name: wahl(r, NAMEN), her: wahl(r, HER), aus, wunsch, laeden: 1 + Math.floor(r() * 2) });
    }
    return out;
  }

  /* ---------- Gäste bewegen ---------- */
  let gaeste = [], bilder = {}, letzteRechnung = null;
  const T = () => I().T;
  function laeden(){ const { S, PLAETZE, gebDef } = I(); return PLAETZE.filter(p => { const b = S.bau[p.id]; return b && b.fertig && !(p.land && (p.land <= 12 ? S.land < p.land : !(S.landX || {})[p.land])); }).map(p => ({ p, def: gebDef(S.bau[p.id].id) })); }
  function hinZu(g, x, y){ const t = T(), x0 = 10 * t + 8, y0 = 12 * t + 12;
    g.pfad = [[x0, g.y], [x0, y0], [x, y0], [x, y]]; g.ziel = g.pfad.shift(); }
  function zurueck(g){ const t = T(), x0 = 10 * t + 8, y0 = 12 * t + 12, py = 2 * t + 8, ax = (6.5 + g.k * 1.6) * t;
    g.pfad = [[g.x, y0], [x0, y0], [x0, 3 * t + 6], [STATION_X * t + 4, 3 * t + 6], [STATION_X * t + 4, py], [ax, py]]; g.ziel = g.pfad.shift(); g.heim = true; }
  function weiter(g){
    const l = laeden().filter(o => o.def.aussehen.form !== "gehege" || Math.random() < .3);
    if (g.besucht >= g.def.laeden || !l.length){ const t = T(); hinZu(g, (10 + Math.random() * 10) * t, 12 * t + 12); g.bummeln = true; return; }
    const o = l[Math.floor(Math.random() * l.length)], t = T();
    hinZu(g, (o.p.x + o.p.w / 2) * t, (o.p.y + o.p.h) * t + 6); g.laden = o;
  }
  const GAST_MAX_TAG = 30;
  function ankommen(g){
    const { S, zahl, speichern } = I();
    if (g.heim){ g.wartetZug = true; return; }
    if (g.laden){ g.besucht = (g.besucht || 0) + 1;
      /* Gäste kaufen im Laden ein: ein paar Taler für die Dorfkasse */
      /* Pipo 18.12.: «die Besucher dürfen nicht so viel Geld liegen lassen» → nur manchmal 1 Taler, höchstens 30 Taler pro Tag */
      const tag = new Date().toDateString(); if (S.bahn.tag !== tag){ S.bahn.tag = tag; S.bahn.heute = 0; }
      if (Math.random() < .3 && (S.bahn.heute || 0) < GAST_MAX_TAG){ S.lager.taler = (S.lager.taler || 0) + 1; S.bahn.verdient = (S.bahn.verdient || 0) + 1; S.bahn.heute = (S.bahn.heute || 0) + 1;
        zahl(g.x, g.y - 22, "+1", "#f0c040"); speichern(); }
      g.laden = null; g.warte = 2500 + Math.random() * 3000; return; }
    g.warte = 2000 + Math.random() * 4000;
  }
  function takt(dt){
    const { S, jetzt } = I(); if (!S) return;
    S.bahn = S.bahn || { erl: {}, verdient: 0, geholfen: 0, verkauft: 0 }; S.bahn.erl = S.bahn.erl || {};
    if (!offen() || !jemandDa()){ gaeste = []; return; }
    const nun = jetzt(), s = Math.floor(nun / P), ph = nun % P, t = T();
    const soll = [];
    if (ph >= 9000) for (const d of gaesteVon(s)) if (ph >= 9000 + d.k * 1300) soll.push(d);
    if (ph < 34000) for (const d of gaesteVon(s - 1)) soll.push(d);   /* Pipo 18.12.: «wenn der Zug abfährt, buggen alle Passagiere umher»: zwischen 34 und 36 s wurden abgereiste Gäste jedes Bild neu ins Dorf gesetzt */
    const ids = new Set(soll.map(d => d.id));
    gaeste = gaeste.filter(g => ids.has(g.def.id) && !(g.def.s < s && ph >= 34000));
    for (const d of soll) if (!gaeste.some(g => g.def.id === d.id)){
      const neu = d.s === s;   /* Gäste vom letzten Zug (nach dem Neuladen) stehen gleich im Dorf */
      const g = { def: d, k: d.k, x: neu ? (6.8 + d.k * 1.7) * t : (11 + Math.random() * 8) * t, y: neu ? 2 * t + 8 : 12 * t + 12, f: 0, warte: 0, besucht: neu ? 0 : 9 };
      if (neu){ g.pfad = [[STATION_X * t + 4, g.y], [STATION_X * t + 4, 3 * t + 6], [10 * t + 8, 3 * t + 6]]; g.ziel = g.pfad.shift(); }
      gaeste.push(g);
    }
    for (const g of gaeste){
      if (g.def.s < s && ph >= 4000 && !g.heim) zurueck(g);
      if (g.ziel){ const [zx, zy] = g.ziel, dx = zx - g.x, dy = zy - g.y, d = Math.hypot(dx, dy);
        if (d < 1){ g.x = zx; g.y = zy; g.ziel = g.pfad && g.pfad.length ? g.pfad.shift() : null; if (!g.ziel) ankommen(g); }
        else { const st = Math.min(d, .03 * dt); if (Math.abs(dx) > .5){ g.x += Math.sign(dx) * Math.min(Math.abs(dx), st); g.hinten = false; } else { g.y += Math.sign(dy) * Math.min(Math.abs(dy), st); g.hinten = dy < 0; } g.f += dt; } }
      else if (!g.wartetZug && !g.offenMenu){ g.warte -= dt; if (g.warte <= 0) weiter(g); }
    }
  }

  /* ---------- Bilder ---------- */
  function cache(key, w, h, mal){ if (bilder[key]) return bilder[key]; const { leinwand, umriss } = I(), [c, g] = leinwand(w, h); mal(g); return bilder[key] = umriss(c); }
  function wagenBild(lok, spiegel){
    return cache("w" + lok + spiegel, 40, 24, g => { const R = I().R;
      if (lok){
        R(g, 1, 6, 30, 14, "#b83a2e"); R(g, 1, 6, 30, 2, "#d85a48"); R(g, 1, 4, 30, 2, "#5a5a64"); R(g, 3, 3, 26, 1, "#7a7a84");
        R(g, 3, 9, 10, 5, "#f0e0b8"); R(g, 4, 10, 8, 3, "#8ac8e8"); R(g, 5, 10, 2, 1, "#e8f8ff");   /* Führerstand */
        R(g, 15, 9, 14, 3, "#f0e0b8"); R(g, 15, 14, 14, 1, "#8a2a20"); R(g, 30, 10, 3, 6, "#8a2a20"); R(g, 33, 12, 2, 2, "#f8e070");   /* Lampe vorne */
        R(g, 20, 0, 4, 4, "#3a3a44"); R(g, 19, 0, 6, 1, "#5a5a64");   /* Stromabnehmer-Fuss */
        R(g, 1, 17, 30, 2, "#f0e0b8");
      } else {
        R(g, 1, 5, 36, 15, "#2e6a52"); R(g, 1, 5, 36, 2, "#4a8a6a"); R(g, 1, 3, 36, 2, "#5a5a64"); R(g, 3, 2, 32, 1, "#7a7a84");
        for (let x = 4; x < 34; x += 8){ R(g, x, 9, 6, 5, "#f0e0b8"); R(g, x + 1, 10, 4, 3, "#8ac8e8"); R(g, x + 1, 10, 1, 1, "#e8f8ff"); }
        R(g, 1, 16, 36, 2, "#f0e0b8"); R(g, 17, 14, 4, 6, "#1e4a3a");
      }
      R(g, 0, 20, lok ? 34 : 38, 1, "#3a3a44");
      for (const x of lok ? [5, 23] : [5, 27]){ R(g, x, 20, 6, 4, "#2a2a2e"); R(g, x + 2, 21, 2, 2, "#8a8a94"); }
      if (spiegel){ const d = g.getImageData(0, 0, 40, 24), o = g.createImageData(40, 24); for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) for (let k = 0; k < 4; k++) o.data[(y * 40 + x) * 4 + k] = d.data[(y * 40 + (39 - x)) * 4 + k]; g.putImageData(o, 0, 0); }
    });
  }
  function bahnhofBild(){
    return cache("bhf", 64, 54, g => { const { R, pixText } = I(), r = (x, y, w, h, f) => R(g, x, y, w, h, f);
      r(2, 26, 60, 26, "#8a8a94"); r(2, 26, 60, 2, "#a4a4ae"); for (let y = 30; y < 52; y += 5) for (let x = 2 + (y % 2) * 4; x < 62; x += 9) r(x, y, 7, 1, "#74747e");   /* Steinsockel */
      r(4, 16, 56, 30, "#f0e0b8"); r(4, 16, 56, 2, "#fff0d0");   /* Wand */
      for (let k = 0; k < 13; k++) r(2 + k * 5 - Math.min(k, 12 - k) * 0, 6 + Math.abs(6 - k) * 0, 5, 1, "#000"); g.clearRect(0, 0, 64, 16);
      for (let y = 0; y < 12; y++){ const w = 24 + y * 3; r(32 - w / 2 - 2, 4 + y, w + 4, 1, y % 3 === 0 ? "#8a2a20" : "#b83a2e"); }   /* Dach */
      r(28, 0, 8, 6, "#8a5a32"); r(29, 1, 6, 5, "#f8f0dc"); r(31, 2, 1, 2, K); r(32, 3, 2, 1, K);   /* Uhr */
      r(10, 20, 44, 7, "#2e6a52"); pixText(g, "BAHNHOF", 19, 21, "#f8e070");   /* Schild */
      for (const x of [8, 46]){ r(x, 30, 10, 10, "#5e3a22"); r(x + 1, 31, 8, 8, "#8ac8e8"); r(x + 4, 31, 1, 8, "#5e3a22"); r(x + 1, 34, 8, 1, "#5e3a22"); r(x + 2, 32, 1, 1, "#e8f8ff"); }
      r(25, 29, 14, 21, "#5e3a22"); r(26, 30, 12, 20, "#8a5a32"); r(31, 30, 1, 20, "#5e3a22"); r(29, 39, 1, 2, "#f0c040"); r(34, 39, 1, 2, "#f0c040"); r(25, 27, 14, 2, "#b83a2e");   /* Tür */
      r(22, 50, 20, 3, "#a4a4ae");
    });
  }
  function symbolBild(k){ if (bilder["s" + k]) return bilder["s" + k]; const im = new Image(); im.src = I().symbolUrl(k); return bilder["s" + k] = im; }

  /* ---------- Zeichnen (aus hof.js zeichnen) ---------- */
  /* Pipo 18.12.: «der Bahnhof ist ja noch nicht freigeschaltet, darum muss da eine Ruine hin» → bis Level 4 zerfallener Bahnhof, Gleis überwachsen */
  function ruineBild(){
    return cache("ruine", 64, 54, g => { const { R } = I(), r = (x, y, w, h, f) => R(g, x, y, w, h, f), h = (x, y) => { let v = (x * 374761393 + y * 668265263) | 0; v = (v ^ (v >>> 13)) * 1274126177 | 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
      r(2, 34, 60, 18, "#7a7a84"); r(2, 34, 60, 2, "#94949e"); for (let y = 38; y < 52; y += 5) for (let x = 2 + (y % 2) * 4; x < 62; x += 9) r(x, y, 7, 1, "#62626c");   /* alter Sockel */
      /* zerfallene Wand: oben gezackt, Löcher, verblasste Farbe */
      for (let x = 4; x < 60; x++){ const top = 18 + Math.round(Math.abs(Math.sin(x / 5.3)) * 9 + h(x, 1) * 5) + (x > 24 && x < 40 ? 6 : 0); for (let y = top; y < 46; y++) r(x, y, 1, 1, h(x, y) < .12 ? "#b8a888" : y === top ? "#e0d4b4" : "#cfc0a0"); }
      for (const [x, y, w, hh] of [[9, 30, 9, 9], [46, 30, 9, 9]]){ r(x, y, w, hh, "#2a2420"); r(x, y, w, 1, "#5e3a22"); r(x + 4, y + 1, 1, hh - 1, "#4a3020"); }   /* leere Fensterlöcher */
      r(25, 32, 14, 18, "#1e1814"); r(25, 31, 14, 2, "#5e3a22"); r(27, 40, 9, 2, "#4a3020"); r(26, 36, 2, 6, "#6a4a2a");   /* Tür eingestürzt */
      /* morsche Balken vom Dach */ I().linie(g, 6, 22, 22, 10, "#5e3a22"); I().linie(g, 7, 23, 23, 11, "#3e2618"); I().linie(g, 58, 20, 44, 13, "#5e3a22"); r(12, 16, 3, 8, "#4a3020");
      /* Schild hängt schief */ I().linie(g, 14, 25, 30, 28, "#2e4a3e"); I().linie(g, 14, 26, 30, 29, "#3e5a4a"); r(18, 26, 2, 1, "#a89850");
      /* Efeu und Unkraut */ for (let k = 0; k < 40; k++){ const x = 3 + Math.floor(h(k, 7) * 58), y = 20 + Math.floor(h(k, 8) * 30); r(x, y, 2, 2, k % 3 ? "#3e7a32" : "#5a9a3e"); }
      for (let k = 0; k < 14; k++){ const x = 2 + k * 4 + Math.floor(h(k, 3) * 3); r(x, 48, 1, 5, "#4e8a3a"); r(x + 1, 47, 1, 6, "#6aa84a"); }
      /* Schutt */ for (const [x, y, w] of [[20, 49, 6], [38, 50, 5], [52, 48, 7], [2, 50, 5]]){ r(x, y, w, 3, "#8a8a94"); r(x, y, w - 1, 1, "#b0b0b8"); r(x + 1, y - 1, 2, 1, "#a09080"); }
    });
  }
  function zeichnen(objekte, g, t, dt){
    const { R, kind, S, oval } = I(), TT = T(); if (!S) return;
    takt(dt);
    const auf = offen();
    /* Gleis + Perron liegen flach unter allem */
    if (!auf){   /* Ruine: rostiges, überwachsenes Gleis, kaputter Perron */
      objekte.push({ y: -1, d: () => { const x0 = X0(); for (let x = x0; x < STATION_X * TT - 2; x += 4){ if ((x >> 2) % 7 === 3) continue; R(g, x, 22 + ((x >> 3) % 3 === 0 ? 1 : 0), 2, 9, "#5a4a3a"); }
        for (let x = x0; x < STATION_X * TT - 2; x += 12){ const l = (x >> 2) % 5 === 1 ? 4 : 12; R(g, x, 24, l, 1, "#8a5a3a"); R(g, x + 2, 29, l - 2, 1, "#7a4a2e"); }
        for (let x = x0 + 3; x < STATION_X * TT; x += 7){ R(g, x, 23 + (x % 5), 1, 4, "#4e8a3a"); R(g, x + 1, 22 + (x % 4), 1, 5, "#6aa84a"); }
        const px = 6 * TT, pw = (STATION_X - 6) * TT; R(g, px, 33, pw, 14, "#94949e"); R(g, px, 46, pw, 1, "#64646e");
        for (let x = px; x < px + pw; x += 9){ R(g, x + 2, 35 + (x % 7), 5, 1, "#5a5a64"); R(g, x + 4, 36 + (x % 7), 1, 3, "#5a5a64"); R(g, x, 33 + (x % 11), 2, 3, "#4e8a3a"); R(g, x + 6, 40 + (x % 5), 2, 2, "#6aa84a"); } } });
      objekte.push({ y: 3 * TT - 2, d: () => g.drawImage(ruineBild(), STATION_X * TT, -6) });
    } else objekte.push({ y: -1, d: () => {
      const x0 = X0(), lang = STATION_X * TT - 2 - x0;
      for (let x = x0; x < STATION_X * TT - 2; x += 4){ R(g, x, 22, 2, 10, "#6a4228"); R(g, x, 22, 2, 1, "#8a5a32"); }
      R(g, x0, 24, lang, 1, "#8a8a94"); R(g, x0, 25, lang, 1, "#4a4a54"); R(g, x0, 29, lang, 1, "#8a8a94"); R(g, x0, 30, lang, 1, "#4a4a54");
      R(g, STATION_X * TT - 6, 21, 4, 11, "#d83a2e"); R(g, STATION_X * TT - 6, 23, 4, 2, "#f8f8f8");   /* Prellbock */
      const px = 6 * TT, pw = (STATION_X - 6) * TT;
      R(g, px, 33, pw, 14, "#a4a4ae"); R(g, px, 33, pw, 2, "#f0d040"); R(g, px, 46, pw, 1, "#74747e");
      for (let x = px + 6; x < px + pw; x += 12) R(g, x, 37, 1, 9, "#8a8a94");
      for (let x = px + 2; x < px + pw; x += 32){ R(g, x + 6, 41, 12, 2, "#8a5a32"); R(g, x + 7, 43, 1, 2, "#5e3a22"); R(g, x + 16, 43, 1, 2, "#5e3a22"); }   /* Bänke */
    } });
    if (auf) objekte.push({ y: 3 * TT - 2, d: () => g.drawImage(bahnhofBild(), STATION_X * TT, -6) });
    /* Laterne + Uhr auf dem Perron */
    if (auf) objekte.push({ y: 2 * TT + 14, d: () => { const x = 6 * TT + 6; R(g, x, 18, 2, 28, "#3a3a44"); R(g, x - 4, 14, 10, 7, "#3a3a44"); R(g, x - 3, 15, 8, 5, "#f8f0dc"); R(g, x - 1, 16, 1, 3, K); R(g, x, 17, 2, 1, K); } });
    if (!auf) objekte.push({ y: 2 * TT + 15, d: () => { const x = 8 * TT; R(g, x, 34, 2, 12, "#5e3a22"); R(g, x - 8, 30, 18, 8, K); R(g, x - 7, 31, 16, 6, "#e0c08a"); I().pixText(g, "L" + BAHN_LV, x - 2, 32, "#d83a2e"); } });
    /* Zug */
    const ph = I().jetzt() % P, zx = auf ? zugX(ph) : null;
    if (zx != null) objekte.push({ y: 2 * TT, d: () => {
      g.save(); g.beginPath(); g.rect(X0(), -40, 99999, 80); g.clip();
      const x = Math.round(zx), y = 8, faehrt = ph < 8000 || ph >= 38000;
      g.drawImage(wagenBild(1, 1), x - 6, y); g.drawImage(wagenBild(0, 0), x + 35, y); g.drawImage(wagenBild(0, 0), x + 75, y); g.drawImage(wagenBild(1, 0), x + 115, y);
      /* Fahrleitung-Bügel */
      for (const lx of [x + 10, x + 135]){ R(g, lx, y - 6, 1, 6, "#3a3a44"); R(g, lx - 4, y - 7, 9, 1, "#3a3a44"); }
      if (faehrt && Math.floor(t / 120) % 2) for (const wx of [x + 2, x + 128]) R(g, wx, y + 23, 2, 1, "#f8e070");
      g.restore();
    } });
    /* Gäste */
    for (const gst of gaeste){
      const fr = gst.ziel ? Math.floor(gst.f / 160) % 2 : 0, w = gst.def.wunsch, frei = !S.bahn.erl[gst.def.id] && w.art !== "schau" && !gst.heim;
      objekte.push({ y: gst.y, d: () => {
        const b = kind(fr, gst.def.aus, gst.hinten && gst.ziel);
        R(g, Math.round(gst.x - 5), Math.round(gst.y), 10, 2, "rgba(0,0,0,.2)"); g.drawImage(b, Math.round(gst.x - 7), Math.round(gst.y - 17));
        R(g, Math.round(gst.x) + (gst.hinten ? -3 : 4), Math.round(gst.y) - 10, 3, 5, gst.hinten ? "#8a5a32" : "#6a4228");   /* Rucksack */
        if (frei){ const bx = Math.round(gst.x - 7), by = Math.round(gst.y - 34 + (Math.floor(t / 400) % 2));
          R(g, bx - 1, by - 1, 16, 14, K); R(g, bx, by, 14, 12, "#fffaf0"); R(g, bx + 5, by + 12, 4, 2, K); R(g, bx + 6, by + 12, 2, 1, "#fffaf0");
          if (w.art === "kauf"){ const im = symbolBild(w.k); if (im.complete && im.naturalWidth) g.drawImage(im, bx + 1, by, 12, 12); }
          else { const q = [[3, 2, 7, 2], [9, 3, 2, 3], [6, 5, 4, 2], [6, 7, 2, 1], [6, 9, 2, 2]]; for (const [a, c, ww, h] of q) R(g, bx + a, by + c, ww, h, "#3e6ab0"); }
        }
      } });
    }
  }

  /* ---------- Antippen ---------- */
  function klick(wx, wy, x, y){
    const TT = T();
    const gst = gaeste.filter(g => Math.abs(g.x - wx) < 8 && wy < g.y + 3 && wy > g.y - 36).sort((a, b) => Math.abs(a.x - wx) - Math.abs(b.x - wx))[0];
    if (gst){ gastMenu(gst); return true; }
    if ((y >= 1 && y <= 2 && x >= 1 && x < STATION_X) || (x >= STATION_X && x < STATION_X + 4 && y >= 0 && y <= 2)){ bahnhofMenu(); return true; }
    return false;
  }
  function bahnhofMenu(){
    const { menu, S, jetzt } = I();
    if (!offen()){ menu("Bahnhof Sonnweid", `<p>Der Bahnhof ist noch geschlossen. Ab <b>Dorf-Level ${BAHN_LV}</b> kommen die ersten Gäste mit dem Zug.</p><p>Die Gäste kaufen in euren Läden ein und bringen Taler. Manche haben auch ein Matheproblem, bei dem ihr helfen könnt.</p>`, []); return; }
    const ph = jetzt() % P, bis = ph < 8000 ? 0 : P - ph, min = Math.floor(bis / 60000), sek = Math.floor(bis % 60000 / 1000);
    const zug = ph < 8000 ? "fährt gerade ein" : ph < 38000 ? "steht am Perron" : `kommt in ${min ? min + " Min. " : ""}${sek} Sek.`;
    menu("Bahnhof Sonnweid", `<p>Alle 15 Minuten kommt ein Zug mit Gästen. Sie spazieren durchs Dorf und kaufen in euren Läden ein. Das bringt <b>Taler</b> für die Dorfkasse.</p>
      <ul class="kh-liste"><li>Gäste mit einer <b>Ware</b> in der Sprechblase wollen etwas aus eurem Lager kaufen.</li><li>Gäste mit einem <b>Fragezeichen</b> haben ein Matheproblem. Hilf ihnen, dann bezahlen sie dich mit Talern.</li><li>Mit Talern könnt ihr <b>Arbeiten bezahlen</b>: Bei jeder Aufgabe gibt es den Knopf «Mit Talern bezahlen».</li></ul>
      <p>Nächster Zug: <b>${zug}</b>. Jetzt im Dorf: <b>${gaeste.length} Gäste</b>.</p><p class="kh-klein">Bisher verdient: ${S.bahn.verdient || 0} Taler beim Einkaufen, ${S.bahn.verkauft || 0} Mal verkauft, ${S.bahn.geholfen || 0} Mal beim Rechnen geholfen. Dorfkasse: ${S.lager.taler || 0} Taler.</p>`, []);
  }
  function erledigt(gst){ const { S } = I(); S.bahn.erl[gst.def.id] = 1; const alt = Math.floor(I().jetzt() / P) - 3; for (const id of Object.keys(S.bahn.erl)) if (+id.split("-")[0] < alt) delete S.bahn.erl[id]; }
  function gastMenu(gst){
    const { menu, S, speichern, oben, log, zahl, zu, funken, lv } = I(), d = gst.def, w = d.wunsch, titel = `${d.name} aus ${d.her}`;
    if (gst.heim || S.bahn.erl[d.id] || w.art === "schau"){
      const satz = gst.heim ? "Wir müssen zum Zug. Danke für den schönen Tag in Sonnweid!" : S.bahn.erl[d.id] ? "Vielen Dank für deine Hilfe! Euer Dorf gefällt mir sehr." : wahl(rng(d.s + d.k), ["Was für ein schönes Dorf! Ich schaue mich nur ein wenig um.", "Hier riecht es nach frischem Brot. Herrlich!", "Wir machen einen Ausflug. Die Tiere hier sind so herzig.", "Ich komme sicher bald wieder nach Sonnweid."]);
      menu(titel, `<p>«${E(satz)}»</p>`, []); return; }
    gst.offenMenu = true; setTimeout(() => { gst.offenMenu = false; }, 15000);
    if (w.art === "kauf"){
      const s = D().SACHEN[w.k], hat = S.lager[w.k] || 0;
      menu(titel, `<p>«Grüezi! Ich möchte gerne <b>${w.n} ${E(s.name)}</b> kaufen. Ich zahle euch dafür <b>${w.preis} Taler</b>.»</p><p class="kh-klein">Im Lager: ${hat} ${E(s.name)}</p>`,
        [{ t: "Verkaufen", sub: `${w.n} ${s.name} → +${w.preis} Taler`, nein: hat < w.n && I().fehltText({ [w.k]: w.n }), go: () => {
          S.lager[w.k] -= w.n; S.lager.taler = (S.lager.taler || 0) + w.preis; S.bahn.verkauft = (S.bahn.verkauft || 0) + 1; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2; S.xp += 4;
          erledigt(gst); log(S.ich, `hat einem Gast ${w.n} ${s.name} verkauft`); zahl(gst.x, gst.y - 24, "+" + w.preis, "#f0c040"); funken(gst.x, gst.y - 12, "#f0c040");
          speichern(); oben(); menu(titel, `<p>«Merci vielmal! Das nehme ich mit nach ${E(d.her)}.»</p><p><b>+${w.preis} Taler</b> für die Dorfkasse.</p>`, []); } }]);
      return;
    }
    /* Matheproblem: Textaufgabe, Antwort eintippen */
    const versuch = (gst.versuch || 0), a = rechnung(w.seed + versuch * 101), lohn = 8 + Math.floor(lv() / 10) * 2;
    letzteRechnung = a;
    menu(titel, `<p>«Entschuldigung, kannst du mir helfen? Ich komme bei dieser Rechnung nicht draus.»</p><div class="kh-gastfrage">${E(a.f)}</div>
      <div class="kh-nein kh-gastant"><input inputmode="numeric" autocomplete="off" aria-label="Antwort" class="kh-ein"><span>${E(a.e)}</span><button class="kh-knopf klein" data-act="gast"><b>Fertig</b></button></div><p class="kh-klein">Lohn: ${lohn} Taler für die Dorfkasse</p>`, []);
    const m = I().ov().querySelector(".kh-menu"), ein = m.querySelector("input"); setTimeout(() => ein.focus(), 30);
    const go = () => {
      const ok = window.KopfAufgaben ? window.KopfAufgaben.richtig(ein.value, a.a) : +String(ein.value).replace(/['\s]/g, "") === a.a;
      if (ok){ S.lager.taler = (S.lager.taler || 0) + lohn; S.bahn.geholfen = (S.bahn.geholfen || 0) + 1; S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; S.xp += 5;
        erledigt(gst); log(S.ich, "hat einem Gast bei einer Rechnung geholfen"); zahl(gst.x, gst.y - 24, "+" + lohn, "#f0c040"); funken(gst.x, gst.y - 12, "#f0c040"); speichern(); oben();
        menu(titel, `<p>«Genau, ${a.a} ${E(a.e)}! Vielen Dank, jetzt verstehe ich es.»</p><p><b>+${lohn} Taler</b> für die Dorfkasse.</p>`, []); }
      else { gst.versuch = versuch + 1;
        menu(titel, `<p>«Hm, ich glaube, das stimmt nicht ganz.»</p><p class="kh-klein">Richtig wäre: <b>${a.a} ${E(a.e)}</b>.</p>`, [{ t: "Andere Rechnung probieren", sub: "Der Gast hat noch eine Frage", go: () => gastMenu(gst) }]); }
    };
    ein.onkeydown = e => { if (e.key === "Enter") go(); }; m.querySelector("[data-act=gast]").onclick = go;
  }

  window.KlassenHofBahn = { zeichnen, klick, BAHN_LV, _gast: id => gastMenu(gaeste.find(g => g.def.id === id)), _zugX: zugX, _wagen: wagenBild, _gaeste: () => gaeste, _rechnung: rechnung, _gaesteVon: gaesteVon, _RECHNUNGEN: RECHNUNGEN };
})();
