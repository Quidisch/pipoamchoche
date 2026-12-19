/* Klassenhof Sonnweid – Dorfhund Bello (Pipo 19.12.: «der Hund soll auch etwas machen»)
   Wohnt bei der Hundehütte (ohne Hütte beim Rathaus), läuft herum, schnüffelt, gräbt, kratzt sich, döst, schläft nachts.
   Antippen (Hund oder Hundehütte): streicheln, Stöckchen werfen, Gassi gehen (folgt dir), suchen lassen (höchstens 3 Funde pro Tag und Gerät).
   Nur auf diesem Gerät (kein geteilter Spielstand). window.KlassenHofHund */
(function(){
  const I = () => window.KlassenHof._innen();
  const NAME = "Bello", KEY = "schueler.hof.hund", FUNDE_TAG = 3;
  const F = { B: "#c8904a", L: "#f0d8a8", D: "#7a4a26", N: "#2a1a12" };
  const FUNDE = ["holz", "stein", "holz", "stein", "weizen", "ruebli", "kartoffel"];
  let h = null, teile = [], spur = [], letzt = 0, flug = null;

  const merk = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e){ return {}; } };
  const merkSetz = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e){} };
  const heute = () => new Date().toDateString();
  const fundeHeute = () => { const m = merk(); return m.tag === heute() ? m.n || 0 : 0; };

  /* Zuhause: vor der (ersten fertigen) Hundehütte, sonst vor dem Rathaus */
  function hutte(){
    const { S, PLAETZE } = I();
    return PLAETZE.find(p => { const b = S.bau[p.id]; return b && b.fertig && b.id === "hundehuette"; }) || null;
  }
  function heim(){
    const { S, PLAETZE, T } = I(), p = hutte() || PLAETZE.find(p => S.bau[p.id] && S.bau[p.id].id === "rathaus");
    if (!p) return null;
    return [Math.round((p.x + p.w / 2) * T) + (hutte() ? 0 : 22), (p.y + p.h) * T + 7];
  }
  function belegt(tx, ty){
    const { S, PLAETZE, bodenTyp } = I();
    if (bodenTyp(tx, ty) === "wasser") return true;
    return PLAETZE.some(p => S.bau[p.id] && tx >= p.x && tx < p.x + p.w && ty >= p.y && ty < p.y + p.h);
  }
  function geheZu(x, y, schnell, dann){
    const { T } = I(), K = window.KlassenHof._weg;
    let w = null; try { w = K ? K(Math.floor(h.x / T), Math.floor((h.y - 4) / T), Math.floor(x / T), Math.floor((y - 4) / T)) : null; } catch (e){ w = null; }
    h.pfad = w && w.length ? [...w.slice(0, -1).map(([tx, ty]) => [tx * T + 8, ty * T + 12]), [x, y]] : [[x, y]];
    h.mod = "laufen"; h.schnell = schnell; h.dann = dann;
  }
  function irgendwo(r){
    const { T } = I(), [hx, hy] = heim();
    for (let i = 0; i < 12; i++){ const tx = Math.floor(hx / T) + Math.floor(Math.random() * (2 * r + 1)) - r, ty = Math.floor(hy / T) + Math.floor(Math.random() * (2 * r + 1)) - r;
      if (!belegt(tx, ty)) return [tx * T + 4 + Math.random() * 8, ty * T + 10 + Math.random() * 4]; }
    return [hx, hy];
  }
  const ich = () => I().leute().find(l => l.ich);
  const nacht = () => { const W = window.KlassenHofWelt; if (!W) return false; const s = W.stunde(); return s >= 20.5 || s < 6; };
  const sag = (art, ms) => { h.sagt = art; h.sagtT = ms || 1400; };
  const herz = () => { for (let k = 0; k < 5; k++) teile.push({ x: h.x + h.dir * 5, y: h.y - 11, vx: (Math.random() - .5) * .03, vy: -.02 - Math.random() * .02, t: 900 + k * 120, art: "herz" }); };
  const erde = () => { for (let k = 0; k < 2; k++) teile.push({ x: h.x + h.dir * 3, y: h.y - 1, vx: -h.dir * (.03 + Math.random() * .04), vy: -.05 - Math.random() * .04, t: 420, art: "erde", gr: .0004 }); };

  function neu(){ const p = heim(); if (!p) return; h = { x: p[0], y: p[1], dir: 1, mod: "ruhe", tz: 2000, pfad: [], wedel: 0, sagt: "", sagtT: 0, schritt: 0, stock: null }; }

  function wahl(){
    if (nacht()){ const [hx, hy] = heim(); if (Math.hypot(h.x - hx, h.y - hy) > 4) geheZu(hx, hy, false, () => { h.mod = "schlafen"; h.tz = 9e9; }); else { h.mod = "schlafen"; h.tz = 9e9; } return; }
    const r = Math.random();
    if (r < .38){ const [x, y] = irgendwo(3); geheZu(x, y, false, () => { h.mod = "schnueffeln"; h.tz = 2200; }); }
    else if (r < .52){ h.mod = "graben"; h.tz = 1800; }
    else if (r < .64){ h.mod = "kratzen"; h.tz = 1500; }
    else if (r < .82){ h.mod = "liegen"; h.tz = 6000 + Math.random() * 5000; }
    else { h.mod = "sitzen"; h.tz = 3000 + Math.random() * 3000; }
  }

  function schritt(dt, schnell){
    const z = h.pfad[0]; if (!z) return true;
    const dx = z[0] - h.x, dy = z[1] - h.y, d = Math.hypot(dx, dy), v = (schnell ? .07 : .028) * dt;
    if (Math.abs(dx) > .5) h.dir = dx > 0 ? 1 : -1;
    if (d <= v){ h.x = z[0]; h.y = z[1]; h.pfad.shift(); } else { h.x += dx / d * v; h.y += dy / d * v; }
    h.schritt += dt; return !h.pfad.length;
  }

  function takt(dt){
    if (!h){ neu(); if (!h) return; }
    const p = heim(); if (!p) { h = null; return; }
    h.wedel = Math.max(0, h.wedel - dt); h.sagtT = Math.max(0, h.sagtT - dt); if (!h.sagtT) h.sagt = "";
    const me = ich();
    /* Gassi: folgt deiner Spur */
    if (h.mod === "folgen"){
      if (Date.now() > h.bis || !me){ h.mod = "ruhe"; h.tz = 800; return; }
      const lz = spur[spur.length - 1]; if (me && (!lz || Math.hypot(me.x - lz[0], me.y - lz[1]) > 6)) spur.push([me.x, me.y]);
      while (spur.length > 1 && Math.hypot(me.x - spur[0][0], me.y - spur[0][1]) < 16 && Math.hypot(h.x - me.x, h.y - me.y) < 18) spur.shift();
      const d = Math.hypot(me.x - h.x, me.y - h.y);
      if (d > 16 && spur.length){ h.pfad = [spur[0]]; if (schritt(dt, d > 40)) spur.shift(); h.lauft = true; } else { h.lauft = false; if (Math.abs(me.x - h.x) > 1) h.dir = me.x > h.x ? 1 : -1; h.wedel = 300; }
      return;
    }
    if (h.mod === "laufen"){ h.lauft = true; if (schritt(dt, h.schnell)){ h.lauft = false; const d = h.dann; h.dann = null; h.mod = "ruhe"; h.tz = 1500 + Math.random() * 2500; if (d) d(); } return; }
    h.lauft = false;
    if (h.mod === "schlafen" && !nacht()){ h.mod = "ruhe"; h.tz = 500; }
    if (h.mod === "graben" && Math.random() < dt / 90) erde();
    if (h.mod === "kratzen" && Math.random() < dt / 300) teile.push({ x: h.x - h.dir * 2, y: h.y - 8, vx: (Math.random() - .5) * .02, vy: -.01, t: 500, art: "fell" });
    /* ein Kind kommt vorbei: Bello freut sich und bellt */
    if (me && !nacht() && h.mod !== "schlafen" && Math.hypot(me.x - h.x, me.y - h.y) < 22 && performance.now() - letzt > 25000){ letzt = performance.now(); h.wedel = 2500; sag("bellen", 900); h.dir = me.x > h.x ? 1 : -1; }
    h.tz -= dt; if (h.tz <= 0){ const d = h.danach; h.danach = null; h.mod = "ruhe"; if (d) d(); else wahl(); }
  }

  /* ---------- Zeichnen (Seitenansicht, Füsse bei x,y) ---------- */
  function malen(g, t){
    const { R, K } = I(), x = Math.round(h.x), y = Math.round(h.y), dir = h.dir;
    const P = (dx, dy, w, hh, f) => R(g, dir > 0 ? x + dx : x - dx - w + 1, y + dy, w, hh, f);
    g.globalAlpha = .22; R(g, x - 6, y, 12, 1, "#000"); g.globalAlpha = 1;
    const m = h.mod, liegt = m === "liegen" || m === "schlafen", sitzt = m === "sitzen" || m === "kratzen" || (m === "folgen" && !h.lauft) || m === "streicheln";
    const wed = h.wedel > 0 || m === "streicheln" ? (Math.floor(t / 90) % 2 ? 1 : -1) : (Math.floor(t / 600) % 3 === 0 ? -1 : 0);
    const bein = h.lauft ? Math.floor(h.schritt / (h.schnell || m === "folgen" ? 70 : 120)) % 2 : 0;
    const kopfTief = m === "schnueffeln" || m === "graben" ? 3 : 0, nick = m === "schnueffeln" ? Math.floor(t / 200) % 2 : 0;
    if (liegt){
      P(-6, -5, 12, 5, K); P(-5, -4, 10, 3, F.B); P(-3, -2, 6, 1, F.L);
      P(2, -8, 6, 6, K); P(3, -7, 4, 4, F.B); P(5, -5, 3, 2, F.L); P(8, -5, 1, 1, F.N); P(2, -8, 2, 3, F.D);
      if (m === "schlafen") P(4, -6, 2, 1, F.N); else P(4, -6, 1, 1, F.N);
      P(-7, -3 + (wed > 0 ? -1 : 0), 2, 1, K); P(-8, -3, 1, 1, F.B); P(3, -1, 4, 1, F.B);
      if (m === "schlafen"){ const k = Math.floor(t / 700) % 3; I().pixText(g, "Z", x + dir * 7 - 1 + k, y - 13 - k * 3, "#f8f4ec"); }
      return;
    }
    if (sitzt){
      P(-5, -7, 9, 7, K); P(-4, -6, 7, 5, F.B); P(1, -6, 2, 4, F.L);
      P(2, -2, 2, 2, F.B); P(-4, -1, 4, 1, F.B);
      const kh = m === "kratzen" ? Math.floor(t / 110) % 2 : 0;
      P(1, -13, 6, 6, K); P(2, -12, 4, 4, F.B); P(4, -10, 3, 2, F.L); P(7, -10, 1, 1, F.N); P(4, -11, 1, 1, F.N); P(1, -13 + kh, 2, 3, F.D);
      if (m === "kratzen") P(-1, -5 - kh, 2, 2, F.B);
      P(-7, -3 + wed, 2, 1, K); P(-7, -2 + wed, 1, 1, F.B);
    } else {
      P(-6, -8, 11, 5, K); P(-5, -7, 9, 3, F.B); P(-3, -4, 5, 1, F.L);
      for (const [lx, ph] of [[-5, 0], [-3, 1], [1, 1], [3, 0]]){ const up = h.lauft && bein === ph ? 1 : 0; P(lx, -3, 2, 3 - up, K); P(lx, -3, 1, 2 - up, F.B); }
      const ky = -12 + kopfTief + nick;
      P(3, ky, 6, 6, K); P(4, ky + 1, 4, 4, F.B); P(6, ky + 3, 3, 2, F.L); P(9, ky + 3, 1, 1, F.N); P(5, ky + 2, 1, 1, F.N); P(3, ky + (h.lauft ? 0 : 1), 2, 3, F.D);
      if (h.stock) P(7, ky + 5, 6, 1, "#8a5a32");
      P(-7, -10 + wed, 1, 3, K); P(-8, -11 + wed, 1, 2, K); P(-7, -9 + wed, 1, 1, F.B);
    }
    if (h.sagt === "bellen"){ const s = Math.floor(t / 120) % 2; P(10, -13 + kopfTief, 1, 1, "#f8f4ec"); P(11 + s, -15 + kopfTief, 1, 1, "#f8f4ec"); P(12, -12 + kopfTief, 1, 1, "#f8f4ec"); P(13 + s, -14 + kopfTief, 1, 2, "#f8f4ec"); }
  }
  function teileMalen(g, dt){
    const { R } = I();
    teile = teile.filter(p => (p.t -= dt) > 0);
    for (const p of teile){ p.x += p.vx * dt; p.y += p.vy * dt; if (p.gr) p.vy += p.gr * dt; g.globalAlpha = Math.min(1, p.t / 300);
      if (p.art === "herz"){ const x = Math.round(p.x), y = Math.round(p.y); R(g, x - 1, y, 1, 1, "#e84a6a"); R(g, x + 1, y, 1, 1, "#e84a6a"); R(g, x - 1, y + 1, 3, 1, "#e84a6a"); R(g, x, y + 2, 1, 1, "#e84a6a"); }
      else R(g, Math.round(p.x), Math.round(p.y), 1, 1, p.art === "erde" ? "#6a4a2a" : "#e8c890"); }
    g.globalAlpha = 1;
  }
  function stockMalen(g){
    const s = flug; if (!s) return; const { R } = I(), k = Math.min(1, s.t / s.dauer), x = s.x0 + (s.x - s.x0) * k, y = s.y0 + (s.y - s.y0) * k - Math.sin(k * Math.PI) * 18;
    const w = k >= 1 || Math.floor(s.t / 80) % 2; R(g, Math.round(x) - (w ? 2 : 0), Math.round(y) - (w ? 0 : 2), w ? 5 : 1, w ? 1 : 5, "#8a5a32");
  }

  function objekte(objekte, g, t, dt){
    try {
      if (window.KlassenHof && KlassenHof._innen && I().S && I().S.bau){
        takt(Math.min(dt, 100));
        if (h){ if (flug){ flug.t += dt; objekte.push({ y: flug.t >= flug.dauer ? flug.y : 9e9, d: () => { try { stockMalen(g); } catch (e){} } }); }
          objekte.push({ y: h.y, d: () => { try { malen(g, t); teileMalen(g, dt); } catch (e){} } }); }
      }
    } catch (e){ h = null; }
  }

  /* ---------- Antippen ---------- */
  function trifft(wx, wy){ return h && Math.abs(wx - h.x) < 9 && wy < h.y + 3 && wy > h.y - 15; }
  function klick(wx, wy){ try { if (!trifft(wx, wy)) return false; menuOffen(); return true; } catch (e){ return false; } }

  function streicheln(){
    const me = ich(); if (!me) return; I().zu();
    const fertig = () => { h.mod = "streicheln"; h.tz = 2200; h.dir = me.x > h.x ? 1 : -1; h.wedel = 2200; herz(); sag("bellen", 700); };
    geheZu(me.x + (me.x > h.x ? -12 : 12), me.y, true, fertig);
  }
  function stoeckchen(){
    const me = ich(); if (!me) return; I().zu();
    const { T } = I(), dir = me.x > h.x ? -1 : 1;
    let z = null; for (let i = 0; i < 10 && !z; i++){ const tx = Math.floor(me.x / T) + dir * (2 + Math.floor(Math.random() * 3)) + Math.floor(Math.random() * 3) - 1, ty = Math.floor((me.y - 4) / T) + Math.floor(Math.random() * 3) - 1; if (!belegt(tx, ty)) z = [tx * T + 8, ty * T + 12]; }
    if (!z) z = [me.x + dir * 24, me.y];
    flug = { x0: me.x, y0: me.y - 10, x: z[0], y: z[1], t: 0, dauer: 450 }; h.wedel = 1200; sag("bellen", 600);
    geheZu(z[0], z[1], true, () => { flug = null; h.stock = true; const m = ich() || me;
      geheZu(m.x + (m.x > h.x ? -11 : 11), m.y, true, () => { h.stock = false; h.mod = "sitzen"; h.tz = 2500; h.wedel = 2500; herz(); I().hinweis(`${NAME} bringt das Stöckchen zurück!`); }); });
  }
  function gassi(){ I().zu(); spur = []; h.mod = "folgen"; h.bis = Date.now() + 180000; h.wedel = 1500; sag("bellen", 800); I().hinweis(`${NAME} kommt 3 Minuten mit dir mit.`); }
  function suchen(){
    I().zu();
    const [x, y] = irgendwo(4); h.wedel = 800;
    geheZu(x, y, false, () => { h.mod = "schnueffeln"; h.tz = 2000; h.danach = () => { h.mod = "graben"; h.tz = 2400; h.danach = () => {
      const { gib, hinweis, speichern, oben, funken } = I(), D = window.HofDaten, n = fundeHeute();
      if (n >= FUNDE_TAG || Math.random() < .3){ hinweis(n >= FUNDE_TAG ? `${NAME} findet heute nichts mehr. Morgen wieder!` : `${NAME} hat einen alten Knochen gefunden.`); h.mod = "liegen"; h.tz = 4000; return; }
      const k = FUNDE[Math.floor(Math.random() * FUNDE.length)], ok = D && D.SACHEN[k] ? k : "holz";
      gib(ok, 1); merkSetz({ tag: heute(), n: n + 1 }); funken(h.x, h.y - 8, "#f0c040"); h.wedel = 2000; sag("bellen", 900);
      hinweis(`${NAME} hat 1 ${D && D.SACHEN[ok] ? D.SACHEN[ok].name : ok} ausgegraben!`); speichern(); oben(); }; }; });
  }
  function knoepfe(){
    if (!h) neu(); if (!h) return [];
    const schlaeft = h.mod === "schlafen", rest = FUNDE_TAG - fundeHeute();
    return [
      { t: "Streicheln", sub: `${NAME} freut sich`, go: streicheln },
      { t: "Stöckchen werfen", sub: `${NAME} holt es zurück`, go: stoeckchen, nein: schlaeft && `${NAME} schläft gerade` },
      { t: "Gassi gehen", sub: "Kommt 3 Minuten mit dir mit", go: gassi, nein: schlaeft && `${NAME} schläft gerade` },
      { t: "Suchen lassen", sub: rest > 0 ? `Heute noch ${rest} Funde` : "Heute nichts mehr", go: suchen, nein: schlaeft ? `${NAME} schläft gerade` : rest <= 0 && "Heute hat er schon alles gefunden. Morgen wieder!" }
    ];
  }
  function text(){
    const m = h && h.mod;
    const was = { schlafen: "schläft tief", liegen: "döst in der Sonne", graben: "buddelt ein Loch", schnueffeln: "schnüffelt herum", kratzen: "kratzt sich am Ohr", folgen: "läuft mit dir mit", sitzen: "sitzt und wartet" }[m] || "ist unterwegs";
    return `<p><b>${NAME}</b> ${was}. ${hutte() ? "Er wohnt in der Hundehütte." : "Baut ihm eine Hundehütte!"}</p>`;
  }
  function menuOffen(){ I().menu(`Dorfhund ${NAME}`, text(), knoepfe()); }

  window.KlassenHofHund = { objekte, klick, knoepfe, text, _h: () => h, _neu: () => { h = null; } };
})();
