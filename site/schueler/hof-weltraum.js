/* Klassenhof Sonnweid: Weltraumbahnhof (Pipo 18.12.2026: «du darfst auch moderne Dinge nehmen wie einen Weltraumbahnhof mit allem,
   damit man auf die Planeten des Sonnensystems fliegen kann»).
   - Rakete «Sonnweid» in 4 Stufen bauen (S.rakete), jede Stufe fliegt weiter.
   - Treibstoff kommt aus dem Treibstofflabor (Raps → Ölmühle → Öl → Treibstoff).
   - Ziele: Mond und alle 8 Planeten. Start-Animation (Countdown, Start, Flug), dann eine eigene Szene pro Ziel.
   - Auf jedem Ziel 3 Proben/Messungen (je 1 Aufgabe), jede zeigt eine Wissenskarte. Danach eine Wissensfrage.
   - Weltraumbuch: wer zuerst dort war, wie oft die Klasse dort war, was man weiss. Gespeichert in S.weltall (geteilt).
   Eigene Pixelzeichnungen, keine Emojis. Braucht hof.js (KlassenHof._innen). */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen();
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const W = 256, H = 144;

  /* Ziele: rs = nötige Raketenstufe, ts = Treibstoff, lohn = Taler pro Probe, gas = keine Landung (Messungen aus der Umlaufbahn) */
  const ZIELE = [
    { id: "mond", name: "Mond", rs: 1, ts: 1, lohn: 8, farbe: "#c8c8c0", probe: "Mondgestein",
      wissen: ["Der Mond ist etwa 384'000 km von der Erde entfernt. Mit dem Auto wären das fast 6 Monate ohne Pause.", "Auf dem Mond wiegst du nur etwa einen Sechstel. Darum kann man dort riesige Sprünge machen.", "1969 standen die ersten Menschen auf dem Mond. Ihre Fussspuren sind noch heute dort, weil es keinen Wind gibt."],
      frage: ["Wie lange braucht der Mond für eine Runde um die Erde?", ["etwa 27 Tage", "etwa 1 Tag", "etwa 1 Jahr"]] },
    { id: "mars", name: "Mars", rs: 1, ts: 2, lohn: 12, farbe: "#d8603a", probe: "Marssand",
      wissen: ["Der Mars ist rot, weil sein Staub voller Rost ist.", "Auf dem Mars steht der höchste Vulkan im ganzen Sonnensystem: der Olympus Mons ist etwa 22 km hoch.", "Der Mars hat zwei kleine Monde. Sie heissen Phobos und Deimos."],
      frage: ["Warum ist der Mars rot?", ["Sein Staub ist voller Rost", "Er ist sehr heiss", "Er ist mit roten Pflanzen bedeckt"]] },
    { id: "venus", name: "Venus", rs: 2, ts: 3, lohn: 16, farbe: "#e8b050", probe: "Venusstein",
      wissen: ["Die Venus ist der heisseste Planet: etwa 460 Grad. Dort würde sogar Blei schmelzen.", "Dicke Wolken halten die Wärme fest wie eine Decke. Darum ist sie heisser als der Merkur.", "Die Venus dreht sich andersherum als fast alle Planeten. Dort geht die Sonne im Westen auf."],
      frage: ["Warum ist die Venus so heiss?", ["Dicke Wolken halten die Wärme fest", "Sie ist der Sonne am nächsten", "Sie hat viele Vulkane, die immer brennen"]] },
    { id: "merkur", name: "Merkur", rs: 2, ts: 3, lohn: 18, farbe: "#a8a098", probe: "Merkurgestein",
      wissen: ["Der Merkur ist der Sonne am nächsten und der kleinste Planet.", "Ein Jahr auf dem Merkur dauert nur 88 Tage. So schnell läuft er um die Sonne.", "Am Tag ist es auf dem Merkur glühend heiss, in der Nacht eiskalt, weil er fast keine Luft hat."],
      frage: ["Welcher Planet ist der Sonne am nächsten?", ["Merkur", "Venus", "Mars"]] },
    { id: "jupiter", name: "Jupiter", rs: 3, ts: 4, lohn: 24, farbe: "#d8a878", gas: true, probe: "Wolkenprobe",
      wissen: ["Der Jupiter ist der grösste Planet. Mehr als 1300 Erden hätten in ihm Platz.", "Der grosse rote Fleck ist ein Sturm, der grösser ist als die ganze Erde. Er tobt seit über 300 Jahren.", "Der Jupiter ist ein Gasplanet. Man kann auf ihm nicht landen, darum messen wir aus der Umlaufbahn."],
      frage: ["Welches ist der grösste Planet?", ["Jupiter", "Saturn", "Erde"]] },
    { id: "saturn", name: "Saturn", rs: 3, ts: 5, lohn: 28, farbe: "#e8d08a", gas: true, probe: "Ringeis",
      wissen: ["Die Ringe des Saturns bestehen aus Eis und Gestein, manche Stücke sind so gross wie ein Haus.", "Der Saturn ist so leicht, dass er in einer riesigen Badewanne schwimmen würde.", "Sein grösster Mond heisst Titan. Er hat Seen, aber nicht aus Wasser."],
      frage: ["Woraus bestehen die Ringe des Saturns?", ["Aus Eis und Gestein", "Aus Gold", "Aus Wolken"]] },
    { id: "uranus", name: "Uranus", rs: 4, ts: 6, lohn: 34, farbe: "#8ad8d8", gas: true, probe: "Eiskristalle",
      wissen: ["Der Uranus liegt auf der Seite. Er rollt sozusagen um die Sonne.", "Er ist blaugrün, weil in seiner Luft Methan ist.", "Er war der erste Planet, den man mit einem Fernrohr entdeckt hat, im Jahr 1781."],
      frage: ["Was ist beim Uranus besonders?", ["Er liegt auf der Seite", "Er ist der heisseste Planet", "Er hat keine Monde"]] },
    { id: "neptun", name: "Neptun", rs: 4, ts: 7, lohn: 40, farbe: "#3e6ad8", gas: true, probe: "Sturmmessung",
      wissen: ["Der Neptun ist der Planet, der am weitesten von der Sonne entfernt ist.", "Dort wehen die stärksten Winde im Sonnensystem: über 2000 km pro Stunde.", "Eine Runde um die Sonne dauert beim Neptun etwa 165 Jahre."],
      frage: ["Welcher Planet ist am weitesten von der Sonne entfernt?", ["Neptun", "Uranus", "Jupiter"]] }
  ];
  /* Raketenstufen */
  const STUFEN = [
    { n: "Sonnweid 1", t: "Die erste Rakete: fliegt zum Mond und zum Mars.", kosten: { eisen: 8, bretter: 12, werkzeug: 3 }, auf: 3 },
    { n: "Sonnweid 2", t: "Mit Hitzeschild aus Ziegeln: auch zur heissen Venus und zum Merkur.", kosten: { eisen: 12, ziegel: 12, seil: 4 }, auf: 3 },
    { n: "Sonnweid 3", t: "Grosse Tanks, Glasfenster und Raumanzüge: bis zum Jupiter und Saturn.", kosten: { eisen: 20, glaswaren: 6, seil: 6, kleid: 3 }, auf: 4 },
    { n: "Sonnweid 4", t: "Das Sternenschiff: fliegt bis zum Uranus und zum Neptun.", kosten: { eisen: 30, glaswaren: 10, werkzeug: 10, salbe: 4 }, auf: 5 }
  ];
  const sachName = k => (window.HofDaten.SACHEN[k] || { name: k }).name;
  const welt = () => { const S = I().S; S.weltall = S.weltall || {}; return S.weltall; };

  /* ---------- Rakete zeichnen (Fuss bei x,y; Rumpf 12 breit) ---------- */
  function rakete(g, x, y, st, t, flamme){
    const { R, kreis } = I(), r = (a, b, w, h, f) => R(g, a, b, w, h, f); st = Math.max(1, Math.min(4, st || 1));
    const h = 34 + st * 4, top = y - h;
    if (flamme){ const fl = Math.floor(t / 60) % 3; r(x + 2, y, 8, 6 + fl * 2, "#f0a020"); r(x + 3, y, 6, 10 + fl * 3, "#f8d040"); r(x + 5, y, 2, 14 + fl * 3, "#fff8d0"); }
    if (st >= 3){ for (const bx of [x - 5, x + 13]){ r(bx, y - 18, 4, 16, "#e8e8f0"); r(bx, y - 20, 4, 2, "#d83a2e"); if (flamme) r(bx + 1, y - 2, 2, 5 + Math.floor(t / 70) % 3, "#f8d040"); } }
    r(x, top + 8, 12, h - 8, "#f4f4f8"); r(x, top + 8, 2, h - 8, "#ffffff"); r(x + 10, top + 8, 2, h - 8, "#c8c8d0");
    r(x + 1, top + 5, 10, 3, "#d83a2e"); r(x + 2, top + 3, 8, 2, "#d83a2e"); r(x + 3, top + 1, 6, 2, "#d83a2e"); r(x + 5, top - 1, 2, 2, "#d83a2e");
    kreis(g, x + 6, top + 16, 3, "#3a3a44"); kreis(g, x + 6, top + 16, 2, "#8ac8f0"); r(x + 5, top + 15, 1, 1, "#ffffff");
    r(x, top + 26, 12, 2, st >= 2 ? "#3e5a8a" : "#d83a2e"); if (st >= 4){ r(x, top + 32, 12, 2, "#f0c040"); r(x + 4, top + 36, 4, 4, "#f0c040"); }
    if (st >= 2) r(x, y - 4, 12, 3, "#c85a3a");
    r(x - 4, y - 8, 4, 8, "#d83a2e"); r(x + 12, y - 8, 4, 8, "#d83a2e"); r(x + 3, y, 6, 2, "#3a3a44");
  }

  /* ---------- Rakete bauen ---------- */
  function meinOrt(){ const { S, PLAETZE, T } = I(), p = PLAETZE.find(p => S.bau[p.id] && S.bau[p.id].id === "weltraumbahnhof" && S.bau[p.id].fertig); return p ? [(p.x + 1) * T, (p.y + p.h) * T] : [20 * T, 20 * T]; }
  function raketeMenu(){
    const { S, menu, symbolUrl } = I(), n = S.rakete || 0, nx = STUFEN[n];
    const bild = st => { const [c, g] = I().leinwand(28, 60); rakete(g, 8, 56, st, 0); return c.toDataURL(); };
    const reihe = STUFEN.map((s, i) => `<div class="kh-rstufe${i < n ? " fertig" : i === n ? " jetzt" : ""}"><img src="${bild(i + 1)}" alt=""><b>${E(s.n)}</b><small>${E(s.t)}</small>${i < n ? "<i>gebaut</i>" : `<span class="kh-kost">${Object.entries(s.kosten).map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span>`}</div>`).join("");
    const fehlt = nx ? Object.entries(nx.kosten).filter(([k, v]) => (S.lager[k] || 0) < v).map(([k, v]) => `${v - (S.lager[k] || 0)} ${sachName(k)}`) : [];
    menu("Rakete bauen", `<p>Die Klasse baut die Rakete Stufe für Stufe. Jede Stufe fliegt weiter ins Sonnensystem hinaus.</p><div class="kh-rstufen">${reihe}</div>${nx && fehlt.length ? `<p class="kh-klein">Es fehlen noch: ${E(fehlt.join(", "))}.</p>` : ""}`,
      nx ? [{ t: `${nx.n} bauen`, sub: `${nx.auf} Aufgaben hintereinander`, nein: fehlt.length && `Es fehlen: ${fehlt.join(", ")}`, go: () => {
        const [px, py] = meinOrt();
        I().arbeit(px, py, () => { const S2 = I().S; for (const [k, v] of Object.entries(nx.kosten)) S2.lager[k] = Math.max(0, (S2.lager[k] || 0) - v); S2.rakete = Math.max(S2.rakete || 0, n + 1); S2.rang[S2.ich] = (S2.rang[S2.ich] || 0) + 10; S2.xp += 60;
          I().log(S2.ich, `hat die Rakete ${nx.n} fertig gebaut`); I().hinweis(`Die Rakete ${nx.n} ist fertig! Jetzt kann die Klasse weiter fliegen.`, true); I().speichern(); }, 20, null, nx.auf); } }] : [], true);
  }

  /* ---------- Flugziele ---------- */
  function flugMenu(){
    const { S, menu, symbolUrl } = I(), w = welt(), rs = S.rakete || 0, ts = S.lager.treibstoff || 0;
    const liste = ZIELE.map(z => { const v = w[z.id], zu = rs < z.rs ? `braucht ${STUFEN[z.rs - 1].n}` : ts < z.ts ? `braucht ${z.ts} Treibstoff` : "";
      return `<button class="kh-geb kh-ziel${zu ? " zu" : ""}" data-ziel="${z.id}" ${zu ? "disabled" : ""}><img src="${planetUrl(z.id)}" alt=""><b>${E(z.name)}</b><small>${zu || (v ? `schon ${v.n} Mal besucht` : "noch nie besucht")}</small><span class="kh-kost"><span><img src="${symbolUrl("treibstoff")}" alt="">${z.ts}</span></span></button>`; }).join("");
    menu("Wohin fliegen wir?", `<p>${rs ? `Eure Rakete: <b>${E(STUFEN[rs - 1].n)}</b>.` : "Zuerst muss die Klasse eine Rakete bauen."} Im Lager: <b>${ts} Treibstoff</b> (aus dem Treibstofflabor).</p><div class="kh-gebs">${liste}</div>`,
      rs ? [] : [{ t: "Rakete bauen", sub: "Sonnweid 1", go: raketeMenu }], true);
    I().ov().querySelectorAll("[data-ziel]").forEach(b => b.onclick = () => starten(ZIELE.find(z => z.id === b.dataset.ziel)));
  }
  const urlC = {};
  function planetUrl(id){ return urlC[id] ||= (() => { const [c, g] = I().leinwand(32, 32); planet(g, id, 16, 16, id === "saturn" ? 7 : id === "uranus" ? 9 : 11, 0); return c.toDataURL(); })(); }
  /* Planeten Pixel für Pixel: Kugel mit Licht von links oben, Oberfläche je Planet, Atmosphäre, Ringe */
  const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function rausch(x, y, s){ const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hsh(xi, yi, s), b = hsh(xi + 1, yi, s), c = hsh(xi, yi + 1, s), d = hsh(xi + 1, yi + 1, s); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
  const fbm = (x, y, s) => rausch(x, y, s) * .55 + rausch(x * 2.1, y * 2.1, s + 1) * .3 + rausch(x * 4.3, y * 4.3, s + 2) * .15;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const PF = {
    mond: { f: ["#5e5e5a", "#8a8a84", "#b4b4ac", "#d8d8d0"], kr: 14, s: 3 },
    merkur: { f: ["#5a524c", "#7e766e", "#a49a90", "#c8beb2"], kr: 22, s: 5 },
    mars: { f: ["#7a2e1a", "#a8452a", "#cc643a", "#e08a58"], s: 7, luft: "#f0b088" },
    venus: { f: ["#a8742e", "#d0a050", "#e8c878", "#f8e4b0"], s: 9, luft: "#fff0c0" },
    jupiter: { f: ["#8a5a3a", "#b8805a", "#d8b088", "#f0dcc0", "#fff4e4"], s: 11, luft: "#f8e8d0" },
    saturn: { f: ["#a8884a", "#c8a868", "#e0c888", "#f4e4b8"], s: 13, luft: "#fff4d0" },
    uranus: { f: ["#5aa8b8", "#7ac8d0", "#9ae0e0", "#c0f0f0"], s: 15, luft: "#e0ffff" },
    erde: { f: ["#1e3a8a", "#2e5ab8", "#3e7ad0"], s: 19, luft: "#a8d8ff" },
    neptun: { f: ["#18307a", "#2848b0", "#3e6ad8", "#6a94f0"], s: 17, luft: "#a8c8ff" } };
  const kraterC = {};
  function krater(id){ return kraterC[id] ||= Array.from({ length: PF[id].kr || 0 }, (_, k) => ({ lo: hsh(k, 1, PF[id].s) * Math.PI * 2, la: (hsh(k, 2, PF[id].s) - .5) * 2.6, r: .08 + hsh(k, 3, PF[id].s) ** 2 * .28 })); }
  function oberflaeche(id, lo, la, t){ const P = PF[id], F = P.f.map(hex), sl = Math.sin(la), cl = Math.cos(la), x = Math.cos(lo) * cl, y = Math.sin(lo) * cl;
    const n = fbm(x * 2.2 + sl * 1.3 + 5, y * 2.2 - sl * 1.7 + 5, P.s) * .7 + fbm(y * 3 + 9, sl * 3 + x + 9, P.s + 4) * .3, stufe = (v, L = F) => { const q = Math.max(0, Math.min(.999, v)) * (L.length - 1), i = Math.floor(q); return mix(L[i], L[i + 1], q - i > .5 ? 1 : 0); };
    if (id === "mond" || id === "merkur"){ let v = id === "mond" ? (n < .45 ? .25 : .62) + (n - .5) * .5 : .5 + (n - .5) * .8;
      for (const k of krater(id)){ const d = Math.acos(Math.max(-1, Math.min(1, Math.sin(la) * Math.sin(k.la) + Math.cos(la) * Math.cos(k.la) * Math.cos(lo - k.lo)))) / k.r; if (d < 1) v = d > .75 ? v + .3 : v - .22; else if (d < 1.5 && id === "mond" && k.r > .25) v += .06; }
      return stufe(v); }
    if (id === "mars"){ if (Math.abs(sl) > .88 - n * .06) return hex("#f4f0ec"); let v = (n < .47 ? .3 : n < .53 ? .5 : .72) + (n - .5) * .6 + (fbm(x * 6 + 3, y * 6 + sl * 4, 21) - .5) * .35; if (Math.abs(la + .1) < .05 && lo % (Math.PI * 2) > 1 && lo % (Math.PI * 2) < 2.2) v -= .4; return stufe(v); }
    if (id === "venus"){ const w = fbm(x * 1.5 + sl * 3 + t / 9000, y * 1.5 + sl * 6, P.s); return stufe(.25 + w * .8 + Math.sin(sl * 9 + w * 6) * .12); }
    if (id === "jupiter"){ const tu = fbm(x * 3 + t / 7000, y * 3 + sl * 3, P.s) - .5, b = Math.sin(sl * 15 + tu * 3);
      const fleck = ((lo - t / 5000 - 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI, fd = (fleck / .32) ** 2 + ((sl + .38) / .08) ** 2;
      if (fd < 1) return mix(hex("#a83a22"), hex("#e07050"), fd < .4 ? 1 : 0); if (fd < 1.5) return F[3];
      return stufe(.5 + b * .38 + tu * .3); }
    if (id === "saturn"){ const tu = fbm(x * 2 + t / 9000, y * 2 + sl * 2, P.s) - .5; return stufe(.55 + Math.sin(sl * 11 + tu * 1.5) * .3 + tu * .2); }
    if (id === "erde"){ if (Math.abs(sl) > .9) return hex("#f4f8fc"); const wo = fbm(x * 3 + t / 8000 + 2, y * 3 + sl * 2, 23); if (wo > .62) return hex("#f4f8fc"); if (n > .52) return n > .6 ? hex("#8a7a4a") : hex("#4a9a3a"); return stufe(.3 + n); }
    if (id === "uranus"){ return stufe(.5 + Math.sin(sl * 6) * .12 + (n - .5) * .15 + (sl > .6 ? .2 : 0)); }
    const tu = fbm(x * 2.5 + t / 6000, y * 2.5 + sl * 3, P.s) - .5, fl = ((lo - t / 4000) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    if ((fl / .3) ** 2 + ((sl - .3) / .07) ** 2 < 1) return hex("#0e1e5a");
    if (Math.abs(sl - .45 - tu * .2) < .025 || Math.abs(sl + .2 - tu * .3) < .02) return hex("#e8f0ff");
    return stufe(.5 + Math.sin(sl * 8 + tu * 2) * .25 + tu * .3); }
  const BAYER = [[0, .5], [.75, .25]], LX = -.62, LY = -.5, LZ = .6;
  const bildC = {};
  function planet(g, id, cx, cy, rr, t){
    rr = Math.max(2, Math.round(rr)); cx = Math.round(cx); cy = Math.round(cy);
    if (!PF[id]){ I().kreis(g, cx, cy, rr, "#888"); return; }
    const schl = rr + "|" + Math.floor(t / 150), alt = bildC[id]; if (alt && alt.k === schl){ g.drawImage(alt.c, cx - alt.ex, cy - alt.ey); return; }
    const P = PF[id], ring = id === "saturn" ? { a: 2.25, b: .42, i: 1.28 } : id === "uranus" ? { a: .22, b: 1.9, i: 1.45 } : null;
    const ex = ring ? Math.ceil(rr * Math.max(ring.a, 1)) + 1 : rr + 2, ey = ring ? Math.ceil(rr * Math.max(ring.b, 1)) + 1 : rr + 2;
    const w = ex * 2 + 1, h = ey * 2 + 1, [c, cg] = I().leinwand(w, h), img = cg.createImageData(w, h), D = img.data, rot = Math.floor(t / 150) * 150 / 20000 * (id === "jupiter" || id === "saturn" ? 2.4 : 1);
    const RF = [hex("#8a7450"), hex("#c8b080"), hex("#e8d8a8"), hex("#f8ecc8")], luft = P.luft ? hex(P.luft) : null;
    const set = (i, col, a = 255) => { D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = a; };
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++){
      const dx = (px - ex + .5) / rr, dy = (py - ey + .5) / rr, q = dx * dx + dy * dy, i = (py * w + px) * 4, dith = BAYER[py & 1][px & 1];
      let ringFarbe = null, vorn = false;
      if (ring){ const rd = id === "uranus" ? Math.sqrt((dx / ring.a) ** 2 + (dy / ring.b) ** 2) * ring.b : Math.sqrt((dx / ring.a) ** 2 + (dy / ring.b) ** 2) * ring.a;
        if (rd > ring.i && rd < (id === "uranus" ? 1.62 : 2.2) && !(rd > 1.78 && rd < 1.86)){ const band = id === "uranus" ? 1 : Math.floor((rd - ring.i) / .18) % 4; ringFarbe = id === "uranus" ? hex("#b8e8e8") : RF[[2, 3, 2, 1][band]]; vorn = id === "uranus" ? dx > 0 : dy > 0;
          if (!vorn && q < 1) ringFarbe = null; } }
      if (q < 1){ const nz = Math.sqrt(1 - q), lo = Math.atan2(dx, nz) + rot, la = Math.asin(-dy);
        let col = oberflaeche(id, lo, la, t); const lt = Math.max(0, dx * LX + dy * LY + nz * LZ), stufen = [.16, .38, .62, .84, 1.02], sv = Math.min(4, Math.floor(lt * 4.2 + dith * .9));
        col = col.map(v => v * stufen[sv]);
        if (luft && nz < .32 && lt > .15) col = mix(col, luft, .45 * (1 - nz / .32));
        if (ring && id === "saturn" && Math.abs(dy - .12) < .05 && Math.abs(dx) < .95) col = mix(col, [30, 20, 20], .45);
        set(i, col);
        if (ringFarbe && vorn) set(i, ringFarbe.map(v => v * (dx < -.2 ? .8 : 1)));
      } else if (ringFarbe){ const sch = id === "saturn" && dx > .2 && dx < 1.2 && dy < 0 ? .55 : 1; set(i, ringFarbe.map(v => v * sch)); }
      else if (luft && q < 1.12 && (dx * LX + dy * LY) > -.2) set(i, luft, Math.round(90 * (1.12 - q) / .12));
    }
    cg.putImageData(img, 0, 0); bildC[id] = { k: schl, c, ex, ey }; g.drawImage(c, cx - ex, cy - ey);
  }

  /* ---------- Flug ---------- */
  let F = null;
  const STERNE = Array.from({ length: 70 }, (_, k) => [(k * 97) % W, (k * 61) % H, k % 3]);
  function starten(z){
    const { S, zu, speichern, oben } = I(); if (!z) return; if ((S.lager.treibstoff || 0) < z.ts || (S.rakete || 0) < z.rs) return;
    S.lager.treibstoff -= z.ts; speichern(); oben(); zu();
    const box = document.createElement("div"); box.className = "kh-ort kh-weltall";
    box.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-w="zu">‹ Zurück zur Erde</button><b>Flug zum ${E(z.id === "mond" ? "Mond" : z.name)}</b><span class="kh-ortlager"></span></div>
      <div class="kh-ortbild"><canvas width="${W}" height="${H}"></canvas><div class="kh-orthinweis">3 … 2 … 1 … Start!</div></div><div class="kh-ortsterne kh-wissen"></div>`;
    I().ov().querySelector(".kh-welt").appendChild(box);
    const cv = box.querySelector("canvas"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    F = { z, box, cv, g, t0: performance.now(), phase: "start", proben: [false, false, false], wissen: [], frage: false, raf: 0, teile: [] };
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("bau");
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.w === "zu") ende(); if (b.dataset.w === "frage") frage(); if (b.dataset.a != null) antwort(+b.dataset.a); });
    cv.addEventListener("pointerup", e => { const rc = cv.getBoundingClientRect(); tippen((e.clientX - rc.left) / rc.width * W, (e.clientY - rc.top) / rc.height * H); });
    const loop = t => { if (!F) return; try { zeichnen(t); } catch (e){ console.error(e); } F.raf = requestAnimationFrame(loop); }; F.raf = requestAnimationFrame(loop);
    knoepfe();
  }
  function ende(){ if (!F) return; cancelAnimationFrame(F.raf); F.box.remove(); F = null; I().oben(); }
  const PUNKTE = { mond: [[70, 118], [150, 112], [212, 124]], mars: [[64, 120], [140, 114], [206, 122]], venus: [[70, 120], [140, 116], [210, 124]], merkur: [[66, 120], [146, 112], [210, 122]],
    jupiter: [[120, 70], [170, 100], [56, 40]], saturn: [[110, 74], [200, 90], [50, 36]], uranus: [[124, 66], [150, 104], [60, 40]], neptun: [[120, 72], [160, 98], [50, 40]] };
  const hinweisSetzen = t => { const h = F && F.box.querySelector(".kh-orthinweis"); if (h) h.textContent = t; };
  function knoepfe(){
    if (!F) return; const k = F.box.querySelector(".kh-wissen"), z = F.z;
    const zuletzt = F.wissen[F.wissen.length - 1];
    k.innerHTML = F.wissen.length ? `<div class="kh-wkarte"><b>Wissen ${F.wissen.length} von 3</b>${E(z.wissen[zuletzt])}</div>` + (F.proben.every(Boolean) && !F.frage ? `<button class="kh-knopf" data-w="frage"><b>Wissensfrage</b><small>+${z.lohn * 2} Taler</small></button>` : "")
      : `<span class="kh-ortguthaben">${F.phase === "da" ? `Tippe auf die blinkenden Stellen: ${z.gas ? "Messungen" : "Proben"} nehmen (je 1 Aufgabe).` : "Die Rakete fliegt …"}</span>`;
  }
  function tippen(x, y){
    if (!F || F.phase !== "da" || F.warte) return;
    const pts = PUNKTE[F.z.id];
    const j = pts.findIndex(([px, py], k) => !F.proben[k] && Math.hypot(px - x, py - y) < 16); if (j < 0) return;
    F.warte = true;
    I().aufgabe(ok => { if (!F) return; F.warte = false; if (!ok) return;
      const { S, speichern, oben, log, levelPruefen } = I(), w = welt(), z = F.z; F.proben[j] = true; F.wissen.push(j);
      S.lager.taler = (S.lager.taler || 0) + z.lohn; S.xp += 10 + ZIELE.indexOf(z) * 3; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
      for (let k = 0; k < 16; k++) F.teile.push({ x: pts[j][0], y: pts[j][1], vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, t: 700, f: z.farbe });
      hinweisSetzen(`${z.probe} gesammelt! +${z.lohn} Taler`);
      if (F.proben.every(Boolean)){
        const v = w[z.id] || { n: 0 }; const erst = !v.wer; v.n = (v.n || 0) + 1; if (erst){ v.wer = S.ich; S.xp += 80; } w[z.id] = v;
        log(S.ich, erst ? `ist als Erstes aus der Klasse beim ${z.name} gewesen` : `war mit der Rakete beim ${z.name}`);
        hinweisSetzen(erst ? `Ihr seid die Ersten beim ${z.name}! +80 Dorfpunkte` : `Alle ${z.gas ? "Messungen" : "Proben"} gesammelt!`);
      }
      levelPruefen(); speichern(); oben(); knoepfe(); });
  }
  function frage(){
    if (!F) return; const z = F.z, k = F.box.querySelector(".kh-wissen"), [f, opts] = z.frage;
    const ord = opts.map((o, i) => [o, i]).sort((a, b) => ((a[0].length * 7 + z.id.length) % 5) - ((b[0].length * 7 + z.id.length) % 5));
    k.innerHTML = `<div class="kh-wkarte gross"><b>Wissensfrage</b>${E(f)}</div>${ord.map(([o, i]) => `<button class="kh-knopf" data-a="${i}"><b>${E(o)}</b></button>`).join("")}`;
  }
  function antwort(i){
    if (!F) return; const z = F.z, { S, speichern, oben, log } = I(), w = welt(); F.frage = true;
    if (i === 0){ S.lager.taler = (S.lager.taler || 0) + z.lohn * 2; S.xp += 20; const v = w[z.id] || { n: 0 }; v.kenner = Array.from(new Set([...(v.kenner || []), S.ich])); w[z.id] = v; log(S.ich, `weiss jetzt viel über den ${z.name}`); hinweisSetzen(`Richtig! +${z.lohn * 2} Taler`); }
    else hinweisSetzen(`Leider falsch. Richtig ist: ${z.frage[1][0]}.`);
    speichern(); oben(); knoepfe();
    F.box.querySelector(".kh-wissen").insertAdjacentHTML("beforeend", `<button class="kh-knopf" data-w="zu"><b>Heimfliegen</b><small>zurück ins Dorf</small></button>`);
  }

  /* ---------- Zeichnen ---------- */
  function zeichnen(t){
    const { g, z } = F, { R, kreis, oval } = I(), r = (a, b, w, h, f) => R(g, a, b, w, h, f), dt = t - F.t0;
    const st = I().S.rakete || 1;
    if (F.phase === "start"){
      const steig = Math.max(0, dt - 2200), hoch = Math.min(1, steig / 2600), dunkel = Math.min(1, steig / 2200);
      /* Himmel: blau → schwarz */
      const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
      r(0, 0, W, H, mix([138, 200, 240], [10, 12, 30], dunkel)); if (dunkel > .4) for (const [x, y, s] of STERNE) r(x, (y + steig / 30) % H, 1, 1, s ? "#f8f0dc" : "#f8e070");
      const boden = 120 + hoch * 200; r(0, boden, W, H, "#5aa843"); r(0, boden, W, 2, "#3f8530"); r(100, boden - 4, 56, 6, "#9a9aa4");
      const ry = dt < 2200 ? 116 : 116 - Math.min(80, steig * steig / 60000) + hoch * 0;
      if (dt < 2200){ const n = 3 - Math.floor(dt / 733); hinweisSetzen(n > 0 ? `${n} …` : "Start!"); }
      else hinweisSetzen("Die Rakete steigt in den Himmel!");
      if (dt > 1600) for (let k = 0; k < 3; k++) F.teile.push({ x: 128 + (Math.random() - .5) * 20, y: ry + 6, vx: (Math.random() - .5) * .12, vy: Math.random() * .03, t: 900, f: "#e8e8e8" });
      rakete(g, 122, ry, st, t, dt > 1800);
      if (dt > 5200){ F.phase = "flug"; F.t1 = t; }
    } else if (F.phase === "flug"){
      const p = Math.min(1, (t - F.t1) / 3200);
      r(0, 0, W, H, "#0a0c1e"); for (const [x, y, s] of STERNE) r((x - (t - F.t1) / (s ? 6 : 12) % W + W) % W, y, s ? 2 : 1, 1, s ? "#f8f0dc" : "#9aa0c8");
      planet(g, "erde", 20 - p * 40, 120, 30, t);
      planet(g, z.id, 220 - p * 90, 60, 4 + p * 30, t);
      g.save(); g.translate(90 + p * 20, 80); g.rotate(Math.PI / 2); rakete(g, -6, 20, st, t, true); g.restore();
      hinweisSetzen(`Unterwegs zum ${z.id === "mond" ? "Mond" : z.name} …`);
      if (p >= 1){ F.phase = "da"; hinweisSetzen(z.gas ? `Angekommen in der Umlaufbahn des ${z.name}. Landen geht nicht, er ist aus Gas!` : `Gelandet auf dem ${z.id === "mond" ? "Mond" : z.name}!`); knoepfe(); }
    } else szene(g, z, t);
    F.teile = F.teile.filter(q => (q.t -= 16) > 0); for (const q of F.teile){ q.x += q.vx * 16; q.y += q.vy * 16; r(Math.round(q.x), Math.round(q.y), 2, 2, q.f); }
  }
  function szene(g, z, t){
    const { R, kreis, oval } = I(), r = (a, b, w, h, f) => R(g, a, b, w, h, f), id = z.id, st = I().S.rakete || 1;
    if (!z.gas){
      const himmel = { mond: "#0a0c1e", mars: "#d8a070", venus: "#c8903a", merkur: "#0a0c1e" }[id];
      r(0, 0, W, H, himmel); if (id === "mond" || id === "merkur") for (const [x, y, s] of STERNE) if (y < 90) r(x, y, 1, 1, s ? "#f8f0dc" : "#9aa0c8");
      if (id === "mond"){ planet(g, "erde", 200, 32, 14, t); }
      if (id === "merkur"){ kreis(g, 30, 90, 40, "#f8d040"); kreis(g, 30, 90, 32, "#fff0a0"); }
      if (id === "mars"){ oval(g, 190, 92, 50, 22, "#b85a3a"); oval(g, 190, 76, 14, 6, "#a04a2a"); r(186, 70, 8, 2, "#6a2a1a"); kreis(g, 60, 26, 3, "#a89888"); }
      if (id === "venus"){ for (let k = 0; k < 6; k++){ const yy = 10 + k * 14, dx = Math.sin(t / 2000 + k) * 20; oval(g, 60 + dx + k * 30, yy, 50, 5, "#e8b050"); oval(g, 200 - dx, yy + 6, 40, 4, "#d8a040"); } }
      const bf = { mond: ["#a8a8a0", "#8a8a84", "#c8c8c0"], mars: ["#c8603a", "#a84a2a", "#e0784a"], venus: ["#8a5a2a", "#6a4220", "#a8743a"], merkur: ["#8a847c", "#6a6660", "#a8a098"] }[id];
      r(0, 96, W, H - 96, bf[0]); for (let k = 0; k < 90; k++) r((k * 53) % W, 98 + (k * 31) % 46, 2, 1, k % 2 ? bf[1] : bf[2]);
      for (const [x, y, s] of [[40, 108, 10], [110, 130, 7], [180, 104, 12], [236, 132, 6]]){ oval(g, x, y, s, s / 3, bf[1]); oval(g, x, y - 1, s - 2, s / 3 - 1, bf[2]); }
      const fa = { mond: "mond", mars: "rot", venus: "sand", merkur: "grau" }[id];
      for (const [x, y, w, h] of [[70, 118, 9, 6], [150, 112, 6, 4], [206, 126, 11, 7], [96, 104, 4, 3], [24, 134, 7, 5]]) g.drawImage(I().felsBild(id.length * 97 + x, w, h, fa), x, y - h);
      if (id === "venus" && Math.floor(t / 300) % 2) for (let k = 0; k < 8; k++) r((k * 37 + t / 20) % W, 92 + (k % 3), 3, 1, "#f0c060");
      rakete(g, 20, 112, st, t, false);
      const w = welt()[id]; if (id === "mond" || (w && w.wer)){ r(236, 84, 1, 22, "#c8c8d0"); r(237, 84, 12, 8, "#4a9a3a"); r(237, 88, 12, 4, "#f8f8f8"); kreis(g, 243, 88, 2, "#f0c040"); }
      const ich = I().leute().find(l => l.ich), aus = { ...(ich ? ich.aus : { h: "#5e3a22", s: "#f0c098", t: "#e88a30", p: "#34507e" }), hut: 0 };
      const hx = 44 + Math.round((Math.sin(t / 1500) + 1) * 8), hop = id === "mond" ? Math.round(Math.abs(Math.sin(t / 400)) * 6) : 0;
      g.drawImage(I().kind(Math.floor(t / 250) % 2, aus, false), hx, 102 - hop); kreis(g, hx + 7, 107 - hop, 6, "#e8f4f860"); r(hx + 2, 101 - hop, 10, 1, "#f8f8f8");
    } else {
      r(0, 0, W, H, "#0a0c1e"); for (const [x, y, s] of STERNE) r(x, y, s ? 1 : 1, 1, s ? "#f8f0dc" : "#7a80a8");
      planet(g, id, 150, 90, 70, t);
      if (id === "jupiter"){ kreis(g, 50, 40, 4, "#e8d040"); }
      if (id === "saturn"){ kreis(g, 50, 36, 5, "#d8a050"); }
      if (id === "neptun"){ for (let k = 0; k < 10; k++) r((k * 41 + t / 8) % W, 60 + (k * 17) % 60, 6, 1, "#c8d8f8"); }
      const fy = 30 + Math.round(Math.sin(t / 900) * 3); g.save(); g.translate(30, fy); g.rotate(-.4); rakete(g, -6, 40, st, t, false); g.restore();
    }
    /* Proben / Messstellen */
    PUNKTE[id].forEach(([x, y], k) => { if (F.proben[k]){ r(x - 3, y - 1, 2, 2, "#4ae070"); r(x - 1, y + 1, 2, 2, "#4ae070"); r(x + 1, y - 1, 2, 2, "#4ae070"); r(x + 3, y - 3, 2, 2, "#4ae070"); return; }
      const b = 5 + Math.round((Math.sin(t / 250 + k) + 1) * 2); I().kreis(g, x, y, b + 1, "#f0c040"); I().kreis(g, x, y, b, z.gas ? "#0a0c1e80" : "#00000040"); r(x - 1, y - 1, 3, 3, "#f8f8f8"); });
  }

  /* ---------- Weltraumbuch ---------- */
  function buch(){
    const { S, menu } = I(), w = welt();
    menu("Weltraumbuch der Klasse", `<p>Rakete: <b>${S.rakete ? E(STUFEN[S.rakete - 1].n) : "noch keine"}</b> · Besucht: <b>${ZIELE.filter(z => w[z.id]).length} von ${ZIELE.length}</b></p><div class="kh-wbuch">${ZIELE.map(z => { const v = w[z.id];
      return `<div class="kh-wseite${v ? "" : " zu"}"><img src="${planetUrl(z.id)}" alt=""><div><b>${E(z.name)}</b>${v ? `<small>Zuerst dort: ${E(v.wer || "?")} · ${v.n} Mal besucht${v.kenner ? ` · ${v.kenner.length} wissen viel darüber` : ""}</small><ul>${z.wissen.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<small>Noch nicht besucht. Braucht ${E(STUFEN[z.rs - 1].n)} und ${z.ts} Treibstoff.</small>`}</div></div>`; }).join("")}</div>`, [], true);
  }

  window.KlassenHofAll = { rakete, raketeMenu, flugMenu, buch, ZIELE, STUFEN, planetUrl, _planet: planet, _F: () => F, _starten: id => starten(ZIELE.find(z => z.id === id)) };
})();
