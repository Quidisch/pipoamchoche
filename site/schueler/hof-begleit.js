/* Klassenhof Sonnweid – Begleittier (Pipo 20.12.: «das Spiel attraktiver machen», Idee 1)
   Jedes Kind wählt einmal ein kleines Tier, das hinter seiner Figur herläuft. Mit jeder richtig gelösten Aufgabe
   wird die Freundschaft grösser: neue Stufe = neuer Trick und etwas Schmuck (Schleife, Glitzer, Krone).
   Geteilt im Spielstand S.begleit[name] = { a: Tierart, n: Name, r0: richtige Aufgaben beim Wählen },
   so sehen alle Kinder die Begleittiere der anderen. window.KlassenHofBegleit */
(function(){
  const I = () => window.KlassenHof._innen();
  const ARTEN = ["katze", "hund", "kaninchen", "hamster", "fuchs", "igel", "eichhorn", "rotpanda", "katta", "fennek", "pinguin", "otter", "schneeleopard", "nebelparder", "koala", "panda", "axolotl", "papagei", "quokka"];
  const STUFEN = [
    { ab: 0, name: "Neuer Freund", trick: "Hüpfen" },
    { ab: 10, name: "Guter Freund", trick: "Drehen" },
    { ab: 30, name: "Bester Freund", trick: "Männchen machen" },
    { ab: 60, name: "Profi", trick: "Salto" },
    { ab: 100, name: "Meister", trick: "Tanzen" }
  ];
  const TRICK = ["huepfen", "drehen", "maennchen", "salto", "tanzen"];
  const MERK = "schueler.hof.begleit";   /* nur: welche Stufe schon gefeiert wurde, ob der Hinweis schon kam */
  const P = {};                          /* laufende Tiere, nach Kindername */
  let teile = [];

  const merk = () => { try { return JSON.parse(localStorage.getItem(MERK) || "{}"); } catch (e){ return {}; } };
  const merkSetz = o => { try { localStorage.setItem(MERK, JSON.stringify({ ...merk(), ...o })); } catch (e){} };
  const hatName = () => { const { S } = I(); return S.ich && S.ich !== "Du"; };
  const roh = n => { const { S } = I(); return S.begleit && S.begleit[n] && ARTEN.includes(S.begleit[n].a) ? S.begleit[n] : null; };
  /* Pipo 20.12.: «Option haben, ob man ein Tier haben will oder nicht» → aus: 1 = Tier bleibt zu Hause (Name und Freundschaft bleiben) */
  const von = n => { const b = roh(n); return b && !b.aus ? b : null; };
  const richtig = n => { const { S } = I(); return ((S.statistik || {})[n] || {}).r || 0; };
  const punkte = n => { const b = von(n); return b ? Math.max(0, richtig(n) - (b.r0 || 0)) : 0; };
  const stufe = n => { const p = punkte(n); let s = 0; STUFEN.forEach((x, i) => { if (p >= x.ab) s = i; }); return s; };
  const artName = a => { const t = I().tierArt(a); return t ? t.name : a; };

  /* ---------- Laufen: folgt der Spur des Kindes ---------- */
  function takt(dt){
    const { leute } = I(), da = new Set();
    for (const l of leute()){
      if (!(l.ich || l.echt)) continue;
      const n = l.ich ? I().S.ich : l.n; if (!n || n === "Du") continue;
      const b = von(n); if (!b) continue; da.add(n);
      let p = P[n];
      if (!p || p.a !== b.a || Math.hypot(p.x - l.x, p.y - l.y) > 90){ p = P[n] = { a: b.a, x: l.x - 12, y: l.y, dir: 1, spur: [], lauft: false, schritt: 0, trick: null, tt: 0, wart: 0 }; }
      const lz = p.spur[p.spur.length - 1]; if (!lz || Math.hypot(l.x - lz[0], l.y - lz[1]) > 5) p.spur.push([l.x, l.y]);
      if (p.spur.length > 40) p.spur.splice(0, p.spur.length - 40);
      if (p.trick){ p.tt += dt; if (p.tt > 1600){ p.trick = null; p.tt = 0; } p.lauft = false; continue; }
      const d = Math.hypot(l.x - p.x, l.y - p.y);
      while (p.spur.length > 1 && Math.hypot(l.x - p.spur[0][0], l.y - p.spur[0][1]) < 14) p.spur.shift();
      if (d > 15 && p.spur.length){
        const z = p.spur[0], dx = z[0] - p.x, dy = z[1] - p.y, dd = Math.hypot(dx, dy), v = (d > 40 ? .09 : .06) * dt;
        if (Math.abs(dx) > .5) p.dir = dx > 0 ? 1 : -1;
        if (dd <= v){ p.x = z[0]; p.y = z[1]; p.spur.shift(); } else { p.x += dx / dd * v; p.y += dy / dd * v; }
        p.lauft = true; p.schritt += dt;
      } else {
        p.lauft = false; if (Math.abs(l.x - p.x) > 2) p.dir = l.x > p.x ? 1 : -1;
        /* steht das Kind still, macht das Tier ab und zu von selbst einen Trick */
        p.wart += dt; if (p.wart > 9000 + Math.random() * 6000){ p.wart = 0; if (Math.random() < .5) trick(n, Math.floor(Math.random() * (stufe(n) + 1))); }
      }
    }
    for (const n of Object.keys(P)) if (!da.has(n)) delete P[n];
    if (hatName()) aufstieg();
  }

  /* neue Stufe erreicht: einmal feiern */
  function aufstieg(){
    const { S } = I(), b = von(S.ich); if (!b) return;
    const s = stufe(S.ich), m = merk(), k = S.ich + ":" + b.a;
    if ((m.stufe || {})[k] === undefined){ merkSetz({ stufe: { ...(m.stufe || {}), [k]: s } }); return; }
    if (s > m.stufe[k]){
      merkSetz({ stufe: { ...m.stufe, [k]: s } });
      I().hinweis(`${b.n} ist jetzt dein ${STUFEN[s].name}! Neuer Trick: ${STUFEN[s].trick}.`, true, b.a);
      trick(S.ich, s); const p = P[S.ich]; if (p) glitzer(p.x, p.y - 8, 14, "#f0c040");
    }
  }

  function trick(n, i){ const p = P[n]; if (!p) return; p.trick = TRICK[Math.max(0, Math.min(4, i))]; p.tt = 0; p.wart = 0;
    if (p.trick === "tanzen") for (let k = 0; k < 4; k++) setTimeout(() => teile.push({ x: p.x + (Math.random() - .5) * 10, y: p.y - 14, vx: (Math.random() - .5) * .02, vy: -.025, t: 1000, art: "note" }), k * 300); }
  function herz(p){ for (let k = 0; k < 5; k++) teile.push({ x: p.x + (Math.random() - .5) * 6, y: p.y - 12, vx: (Math.random() - .5) * .03, vy: -.02 - Math.random() * .02, t: 900 + k * 120, art: "herz" }); }
  function glitzer(x, y, n, f){ for (let k = 0; k < n; k++) teile.push({ x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * .03, vy: -.015 - Math.random() * .02, t: 600 + Math.random() * 500, art: "funke", f }); }

  /* ---------- Zeichnen ---------- */
  const kopfCache = {};
  /* oberster Pixel der Figur = Kopf/Ohren: dort sitzen Schleife und Krone */
  function kopf(c){
    const key = c.width + "x" + c.height + (c._k || (c._k = Math.random()));
    if (kopfCache[key]) return kopfCache[key];
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return kopfCache[key] = [x, y];
    return kopfCache[key] = [c.width >> 1, 0];
  }
  function malen(g, t, n, p){
    const { tierSprite, R } = I(), s = stufe(n);
    const f = p.lauft ? Math.floor(p.schritt / 140) % 2 : 0;
    let sp = p.dir > 0, dy = 0, rot = 0;   /* Tierbilder schauen nach links: gespiegelt = nach rechts (Pipo: «das Tier soll mich immer anschauen») */
    const k = p.tt / 1600;
    if (p.trick === "huepfen") dy = -Math.abs(Math.sin(k * Math.PI * 3)) * 6;
    if (p.trick === "drehen") sp = Math.floor(p.tt / 140) % 2 ? !sp : sp;
    if (p.trick === "maennchen") dy = -2 - (Math.floor(p.tt / 250) % 2);
    if (p.trick === "salto"){ dy = -Math.sin(Math.min(1, k * 1.4) * Math.PI) * 12; rot = Math.min(1, k * 1.4) * Math.PI * 2 * (p.dir < 0 ? -1 : 1); }
    if (p.trick === "tanzen"){ sp = Math.floor(p.tt / 200) % 2 ? !sp : sp; dy = -Math.abs(Math.sin(k * Math.PI * 4)) * 3; }
    const c = I().inGroesse(p.lauft && !p.trick && I().laufBild ? I().laufBild(p.a, Math.floor(p.schritt / 110) % 4, sp, true) : tierSprite(p.a, f, sp), p.a), w = c.width, h = c.height, x0 = Math.round(p.x - w / 2), y0 = Math.round(p.y - h + dy);
    g.globalAlpha = .22; R(g, Math.round(p.x - w / 2) + 1, Math.round(p.y), w - 2, 1, "#000"); g.globalAlpha = 1;
    if (rot){ g.save(); g.translate(x0 + w / 2, y0 + h / 2); g.rotate(rot); g.drawImage(c, -w / 2, -h / 2); g.restore(); }
    else {
      if (p.trick === "maennchen"){ g.save(); g.translate(x0 + w / 2, y0 + h); g.rotate((p.dir < 0 ? 1 : -1) * .35); g.drawImage(c, -w / 2, -h); g.restore(); }
      else g.drawImage(c, x0, y0);
      /* Schmuck je Stufe: Schleife (ab Guter Freund), Krone (Meister) */
      const [kx, ky] = kopf(c), hx = x0 + kx, hy = y0 + ky;
      if (s >= 1 && s < 4){ const fs = s >= 3 ? "#3a7ad8" : "#e0405a"; R(g, hx - 2, hy - 2, 2, 2, fs); R(g, hx + 1, hy - 2, 2, 2, fs); R(g, hx, hy - 1, 1, 1, "#7a1a2a"); }
      if (s >= 4){ R(g, hx - 2, hy - 3, 5, 2, "#f0c040"); R(g, hx - 2, hy - 4, 1, 1, "#f0c040"); R(g, hx, hy - 4, 1, 1, "#f0c040"); R(g, hx + 2, hy - 4, 1, 1, "#f0c040"); R(g, hx, hy - 3, 1, 1, "#e0405a"); }
    }
    /* Glitzer ab Profi, Herzchen bei Bester Freund */
    if (s >= 3 && Math.random() < .012) glitzer(p.x, p.y - h / 2, 1, s >= 4 ? "#f0c040" : "#9ad0ff");
    else if (s === 2 && !p.lauft && Math.random() < .004) teile.push({ x: p.x, y: p.y - h, vx: 0, vy: -.02, t: 900, art: "herz" });
  }
  function teileMalen(g, dt){
    const { R } = I();
    teile = teile.filter(q => (q.t -= dt) > 0);
    for (const q of teile){ q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.min(1, q.t / 300); const x = Math.round(q.x), y = Math.round(q.y);
      if (q.art === "herz"){ R(g, x - 1, y, 1, 1, "#e84a6a"); R(g, x + 1, y, 1, 1, "#e84a6a"); R(g, x - 1, y + 1, 3, 1, "#e84a6a"); R(g, x, y + 2, 1, 1, "#e84a6a"); }
      else if (q.art === "note"){ R(g, x, y, 1, 3, "#2b1d14"); R(g, x - 1, y + 2, 2, 2, "#2b1d14"); R(g, x + 1, y, 1, 1, "#2b1d14"); }
      else { R(g, x, y, 1, 1, q.f); if (q.t > 400){ R(g, x - 1, y, 1, 1, q.f); R(g, x + 1, y, 1, 1, q.f); R(g, x, y - 1, 1, 1, q.f); R(g, x, y + 1, 1, 1, q.f); } } }
    g.globalAlpha = 1;
  }

  function objekte(liste, g, t, dt){
    try {
      if (!(window.KlassenHof && KlassenHof._innen && I().S && I().S.bau)) return;
      takt(Math.min(dt, 100));
      for (const [n, p] of Object.entries(P)) liste.push({ y: p.y - .5, d: () => { try { malen(g, t, n, p); } catch (e){} } });
      if (teile.length) liste.push({ y: 9e9, d: () => { try { teileMalen(g, dt); } catch (e){} } });
    } catch (e){}
  }

  /* ---------- Antippen ---------- */
  function klick(wx, wy){
    try {
      const { tierSprite } = I();
      for (const [n, p] of Object.entries(P)){ const c = I().inGroesse(tierSprite(p.a, 0, false), p.a);
        if (Math.abs(wx - p.x) < Math.max(8, c.width / 2 + 2) && wy < p.y + 3 && wy > p.y - Math.max(16, c.height + 3)){ if (n === I().S.ich) menu(); else fremd(n); return true; } }
    } catch (e){}
    return false;
  }

  function balken(n){
    const s = stufe(n), p = punkte(n), nx = STUFEN[s + 1];
    if (!nx) return `<p class="kh-klein"><b>Höchste Stufe erreicht!</b> ${p} richtige Aufgaben zusammen.</p>`;
    const a = STUFEN[s].ab, q = Math.round((p - a) / (nx.ab - a) * 100);
    return `<div class="kh-glanz"><span>Freundschaft</span><span class="kh-bar"><i style="width:${q}%"></i></span><b>${p}/${nx.ab}</b></div><p class="kh-klein">Noch ${nx.ab - p} richtige Aufgaben bis «${nx.name}».</p>`;
  }

  function menu(){
    const { S, menu: m, hinweis, zu } = I();
    if (!hatName()){ hinweis("Wähle zuerst deinen Namen, dann bekommst du ein Begleittier."); return; }
    const b0 = roh(S.ich); if (!b0) return waehlen();
    if (b0.aus) return m(`Begleittier ${b0.n}`, `<div class="kh-tkopf"><img src="${I().tierUrl(b0.a)}" alt=""><div><div class="kh-tname"><b>${I().E(b0.n)}</b><span>bleibt gerade zu Hause</span></div></div></div>`,
      [{ t: "Wieder mitnehmen", sub: `${b0.n} läuft wieder mit dir`, cls: "kh-rein", go: () => { delete b0.aus; I().speichern(); zu(); hinweis(`${b0.n} läuft wieder mit dir mit!`, false, b0.a); } }]);
    const b = b0, s = stufe(S.ich), p = P[S.ich];
    const knoepfe = [{ t: "Streicheln", sub: `${b.n} freut sich`, go: () => { zu(); if (P[S.ich]){ herz(P[S.ich]); P[S.ich].wart = 0; } } }];
    STUFEN.forEach((x, i) => knoepfe.push({ t: x.trick, sub: i <= s ? "Trick vorführen" : `Ab «${x.name}»`, nein: i > s && `Diesen Trick lernt ${b.n} ab «${x.name}» (${x.ab} richtige Aufgaben).`, go: () => { zu(); trick(S.ich, i); }, gruppe: "Tricks" }));
    knoepfe.push({ t: "Anderes Tier wählen", sub: "Die Freundschaft bleibt", go: () => waehlen(true), gruppe: "Weiteres" });
    knoepfe.push({ t: "Ohne Begleittier spielen", sub: `${b.n} bleibt zu Hause`, go: () => { b.aus = 1; I().speichern(); zu(); delete P[S.ich]; hinweis(`${b.n} bleibt zu Hause. Unter «Meins» kannst du es wieder mitnehmen.`); }, gruppe: "Weiteres" });
    knoepfe.push({ t: "Umbenennen", sub: "Nur mit Passwort von Herrn Wetter", go: umbenennen, gruppe: "Weiteres" });
    m(`Dein Begleittier ${b.n}`, `<div class="kh-tkopf"><img src="${I().tierUrl(b.a)}" alt=""><div><div class="kh-tname"><b>${I().E(b.n)}</b><span>${I().E(artName(b.a))} · ${STUFEN[s].name}</span></div>${balken(S.ich)}</div></div><p class="kh-klein">Jede richtig gelöste Aufgabe macht euch zu besseren Freunden. Neue Stufe = neuer Trick.</p>`, knoepfe);
    if (!p) hinweis(`${b.n} läuft hinter dir her, sobald du im Dorf bist.`);
  }

  function fremd(n){
    const { menu: m, E, zu, nameZeig } = I(), b = von(n); if (!b) return;
    m(b.n, `<div class="kh-tkopf"><img src="${I().tierUrl(b.a)}" alt=""><div><div class="kh-tname"><b>${E(b.n)}</b><span>${E(artName(b.a))} von ${E(nameZeig(n))}</span></div><p class="kh-klein">Stufe: <b>${STUFEN[stufe(n)].name}</b></p></div></div>`,
      [{ t: "Streicheln", sub: `${b.n} freut sich`, go: () => { zu(); if (P[n]) herz(P[n]); } }]);
  }

  function waehlen(wechsel){
    const { S, menu: m, tierUrl, E } = I(), alt = von(S.ich);
    m(wechsel ? "Anderes Tier wählen" : "Wähle dein Begleittier", `<p>${wechsel ? `${E(alt.n)} behält den Namen und die Freundschaft.` : "Dieses Tier läuft immer hinter dir her. Alle im Dorf sehen es."}</p>`,
      [...ARTEN.filter(a => I().tierArt(a)).map(a => ({ t: artName(a), bild: tierUrl(a), cls: alt && alt.a === a ? "an" : "", go: () => wechsel ? fertig(a, alt.n) : taufen(a) })),
       ...(wechsel ? [] : [{ t: "Kein Begleittier", sub: "Ich spiele ohne Tier", go: () => { merkSetz({ gezeigt: 1 }); I().zu(); } }])], true);
  }
  function taufen(a){
    const { menu: m, ov, tierUrl, E, sauber, unanstaendig, hinweis } = I();
    m("Wie soll es heissen?", `<div class="kh-tkopf"><img src="${tierUrl(a)}" alt=""><div class="kh-tname neu"><span>Gib deinem ${E(artName(a))} einen Namen. Das geht nur einmal!</span><div class="kh-nein"><input maxlength="14" placeholder="Name" aria-label="Name des Begleittiers"><button class="kh-knopf klein" data-act="btaufen"><b>Fertig</b></button></div></div></div>`, [{ t: "Zurück", sub: "anderes Tier", go: () => waehlen() }]);
    const box = ov().querySelector(".kh-menu"), ein = box.querySelector("input"), go = () => {
      const n = sauber(ein.value); if (!n) return; if (unanstaendig(n)){ hinweis("Dieser Name ist nicht erlaubt. Bitte einen freundlichen Namen wählen."); return; } fertig(a, n); };
    setTimeout(() => ein.focus(), 30); ein.onkeydown = e => { if (e.key === "Enter") go(); }; box.querySelector("[data-act=btaufen]").onclick = go;
  }
  function fertig(a, n){
    const { S, speichern, log, zu, hinweis } = I(), alt = von(S.ich);
    S.begleit = S.begleit || {};
    S.begleit[S.ich] = { a, n, r0: alt ? alt.r0 : richtig(S.ich) };
    if (!alt) log(S.ich, `hat ein Begleittier: ${artName(a)} «${n}»`);
    speichern(); zu(); merkSetz({ gezeigt: 1 });
    delete P[S.ich];
    hinweis(`${n} läuft jetzt mit dir mit! Löse Aufgaben, dann lernt ${n} Tricks.`, true, a);
  }
  function umbenennen(){
    const { S, menu: m, ov, sauber, unanstaendig, lehrerOk, speichern, E } = I(), b = von(S.ich);
    m("Umbenennen", `<p>Nur Herr Wetter kann den Namen ändern.</p><div class="kh-nein"><input type="password" placeholder="Passwort" aria-label="Passwort"><input maxlength="14" placeholder="Neuer Name" aria-label="Neuer Name" value="${E(b.n)}"><button class="kh-knopf klein"><b>Ändern</b></button></div><p class="kh-warn" hidden></p>`, [{ t: "Zurück", sub: "", go: menu }]);
    const box = ov().querySelector(".kh-menu");
    box.querySelector(".kh-nein button").onclick = async () => { const [pw, nn] = box.querySelectorAll(".kh-nein input"), w = box.querySelector(".kh-warn");
      if (!(await lehrerOk(pw.value))){ w.hidden = false; w.textContent = "Falsches Passwort."; return; }
      const n = sauber(nn.value); if (!n || unanstaendig(n)){ w.hidden = false; w.textContent = "Dieser Name ist nicht erlaubt."; return; }
      b.n = n; speichern(); menu(); };
  }

  /* einmaliger Hinweis für Kinder ohne Begleittier */
  setInterval(() => { try { if (!window.KlassenHof || !KlassenHof._innen || !document.body.classList.contains("kh-offen")) return; const { S, hinweis } = I();
    if (hatName() && !roh(S.ich) && !merk().gezeigt && !document.querySelector(".kh-menu:not([hidden]), .kh-aufgabe:not([hidden])")){ merkSetz({ gezeigt: 1 }); hinweis("Neu: Hol dir ein Begleittier! Tippe unten auf «Meins».", true); } } catch (e){} }, 15000);

  window.KlassenHofBegleit = { objekte, klick, menu, fremd, von, roh, stufe, STUFEN, _P: P };
})();
