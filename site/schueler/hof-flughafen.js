/* Klassenhof Sonnweid: Flughafen (Pipo 19.12.2026).
   «Ganz links aussen wie ein Tor für einen Flughafen. Dort muss man den zuerst aufbauen in mehreren Schritten. Danach kann man in alle Länder fliegen,
    mit einer Flagge auf einem Terminal. Da kann man Dinge tun und auch Häuser bauen, traditionell oder bekannt für diese Länder, auch Sehenswürdigkeiten.
    Da kann man Geld verdienen. Das Land kann man nicht umbenennen, sondern einfach: wer war hier zuerst.»
   «Nur 40» bekannteste Reiseziele ab der Schweiz (hof-flughafen-daten.js), detailgetreu mit Umrissen, keine Politik.
   «Der Flug dauert 10-mal weniger als in echt, man kann ihn mit Aufgaben schneller machen. Auch zurück muss man fliegen. Als Warnhinweis.»
   «Auch mit den Schiffen kann man dorthin, wo die Länder am Meer oder an einem Fluss liegen.» → ab dem Hafen, dauert 3-mal so lang, kostet Proviant statt Taler.
   Tor: Kartenrand links auf dem Weg y = 22 (x = −28). Geteilt: S.flughafen (Baustufe), S.laender[k] = {wer, n, h, hv[], wz, wzv}, S.flug[name] = Reise.
   Braucht hof.js (KlassenHof._innen), hof-flughafen-daten.js, hof-flughafen-bild.js. Keine Emojis, keine religiösen Symbole. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen(), B = () => window.FlugBild, D = () => window.HofLaender;
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const WEGWEISER = [1, 21];   /* Pipo 19.12.: Wegweiser «Flughafen / Hafen» an der Kreuzung beim Dorfkern */
  const W = 256, H = 144, TOR_X = -28, TOR_Y = 22, FLUG_LV = 8, TEMPO = 10, SCHIFF_MAL = 3;
  const RUECKENWIND = .06, MAX_SPAREN = 2 / 3;   /* jede Bordaufgabe spart 6 % der Reise, höchstens zwei Drittel */
  const sachName = k => k === "taler" ? "Taler" : ((window.HofDaten.SACHEN || {})[k] || { name: k }).name;

  /* ---------- Baustufen des Flughafens ---------- */
  const STUFEN = [
    { n: "Bauplatz vorbereiten", t: "Bäume fällen, Steine wegräumen und einen Bauzaun stellen.", kosten: { holz: 40, stein: 20 }, auf: 2 },
    { n: "Piste bauen", t: "Eine lange, gerade Piste aus Stein mit Lichtern am Rand.", kosten: { stein: 120, eisen: 6 }, auf: 3 },
    { n: "Kontrollturm bauen", t: "Vom Turm aus sehen die Fluglotsen alle Flugzeuge.", kosten: { stein: 60, glaswaren: 6, eisen: 10 }, auf: 3 },
    { n: "Terminal bauen", t: "Hier warten die Reisenden und geben ihr Gepäck ab.", kosten: { bretter: 60, glaswaren: 10, ziegel: 30 }, auf: 4 },
    { n: "Hangar und Flugzeug", t: "Die Klasse baut ihr eigenes Flugzeug «Sonnweid».", kosten: { eisen: 30, werkzeug: 8, seil: 6 }, auf: 4 },
    { n: "Abflugtafel und Eröffnung", t: "Gepäckband, Tafel mit allen Ländern und ein grosses Eröffnungsfest.", kosten: { werkzeug: 6, glaswaren: 6, taler: 100 }, auf: 5 }
  ];
  /* Pipo 19.12.: «schnellere Flugzeuge kaufen» → Flotte der Klasse im Hangar */
  const FLIEGER = [
    { id: "sonnweid", n: "Propellerflugzeug «Sonnweid»", tempo: 1, plaetze: 3, farbe: "#d84838" },
    { id: "foehn", n: "Kleiner Jet «Föhn»", tempo: .75, plaetze: 5, farbe: "#3a84c8", kosten: { taler: 400, eisen: 40, glaswaren: 20 }, auf: 5 },
    { id: "saentis", n: "Grosser Jet «Säntis»", tempo: .55, plaetze: 8, farbe: "#4a9a3a", kosten: { taler: 1200, eisen: 90, glaswaren: 40, werkzeug: 20 }, auf: 7 },
    { id: "blitz", n: "Überschalljet «Blitz»", tempo: .35, plaetze: 2, farbe: "#f0a020", kosten: { taler: 3000, eisen: 200, glaswaren: 80, werkzeug: 40 }, auf: 10 }
  ];
  const FZ = id => FLIEGER.find(f => f.id === id) || FLIEGER[0];
  const flotte = () => FLIEGER.filter(f => f.id === "sonnweid" || ((I().S.flughafen || {}).flotte || []).includes(f.id));
  const schnellstes = () => flotte().reduce((a, b) => b.tempo < a.tempo ? b : a);
  /* Pipo 19.12.: «man braucht eine Ausbildung als Pilot, dann kann man andere mitnehmen» */
  const SCHULE = [
    { n: "Theorie", t: "Wetter, Karten und Funk lernen.", auf: 3 },
    { n: "Simulator", t: "Starten und Landen am Bildschirm üben.", auf: 4 },
    { n: "Probeflug", t: "Mit der Fluglehrerin eine Runde fliegen.", auf: 5 }
  ];
  const schein = n => ((I().S.piloten || {})[n] || 0);
  const pilot = n => schein(n) >= SCHULE.length;
  const stufe = () => (I().S.flughafen || {}).stufe || 0;
  /* Pipo 20.12.: «bei Schneefall will ich, dass man eine Aufgabe machen muss, um das Rollfeld von Schnee zu befreien»
     → liegt Schnee (Schneedecke wie im Dorf), ist die Piste zu, bis jemand 1 Aufgabe löst. Geräumt hält 30 Min., danach schneit sie wieder zu. */
  const RAEUM_MS = 30 * 60000;
  const geraeumt = () => I().jetzt() - ((I().S.flughafen || {}).raeum || 0) < RAEUM_MS;
  const schneeLiegt = () => { const GL = window.KlassenHofGlanz; return !!(GL && GL.decke && GL.decke(0) > .3); };
  const pisteZu = () => offen() && schneeLiegt() && !geraeumt();
  function raeumen(fertig){
    I().aufgabe(ok => { if (!ok){ hinweis("Nochmals versuchen! Der Schneepflug wartet."); return; }
      const { S, speichern, oben, log } = I(); (S.flughafen ||= {}).raeum = I().jetzt(); S.xp += 4; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
      log(S.ich, "hat mit dem Schneepflug das Rollfeld geräumt"); hinweis("Das Rollfeld ist frei! Die Flugzeuge können wieder starten.");
      if (F && F.cam){ const z = FD().ZONEN[2]; for (let k = 0; k < 4; k++) funken(z[0] + z[2] * (k + .5) / 4, z[1] + z[3] / 2, "#ffffff"); }
      speichern(); oben(); if (fertig) fertig(); });
  }
  const offen = () => stufe() >= STUFEN.length;
  const laender = () => { const S = I().S; return S.laender ||= {}; };
  const fluege = () => { const S = I().S; return S.flug ||= {}; };
  const meineReise = () => { const { S } = I(); const r = (S.flug || {})[S.ich]; return r && LAND(r.k) ? r : null; };
  const LAND = k => D().laender.find(l => l.k === k);
  /* Pipo 19.12.: «mache auch in diesem Stil einen Hafen unten» → Hafen-Karte hinter dem Hafentor am langen Schiffssteg */
  const HSTUFEN = [
    { n: "Ufer befestigen", t: "Steine wegräumen und eine Kaimauer bauen.", kosten: { stein: 60, holz: 20 }, auf: 2 },
    { n: "Stege bauen", t: "Zwei Holzstege, an denen Schiffe anlegen.", kosten: { bretter: 50, seil: 6 }, auf: 3 },
    { n: "Lagerhaus bauen", t: "Hier lagern Kisten und Fässer für die Reise.", kosten: { bretter: 60, ziegel: 20 }, auf: 3 },
    { n: "Hafenmauer und Leuchtturm", t: "Der Leuchtturm zeigt den Schiffen den Weg.", kosten: { stein: 120, glaswaren: 8 }, auf: 4 },
    { n: "Werft mit Kran", t: "In der Werft baut die Klasse die Fähre «Sonnweid».", kosten: { eisen: 30, werkzeug: 8, seil: 8 }, auf: 4 },
    { n: "Fährbüro und Eröffnung", t: "Fahrkarten, Fahrplan und ein Fest zur Eröffnung.", kosten: { glaswaren: 6, taler: 80 }, auf: 5 }
  ];
  /* Pipo 20.12.: «ich will, dass man auch verschiedene Schiffe kaufen kann» → Schiffe der Klasse in der Werft (S.hafen.schiffe) */
  const SCHIFFE = [
    { id: "sonnweid", n: "Fähre «Sonnweid»", tempo: 1, farbe: "#d83a2e", art: "faehre" },
    { id: "forelle", n: "Motorboot «Forelle»", tempo: .75, farbe: "#3a84c8", lang: 36, kosten: { taler: 300, bretter: 40, eisen: 20 }, auf: 4 },
    { id: "seestern", n: "Schnellfähre «Seestern»", tempo: .55, farbe: "#4a9a3a", lang: 56, kosten: { taler: 900, eisen: 60, glaswaren: 25, werkzeug: 10 }, auf: 6 },
    { id: "albatros", n: "Tragflügelboot «Albatros»", tempo: .4, farbe: "#f0a020", lang: 46, kosten: { taler: 2400, eisen: 150, glaswaren: 60, werkzeug: 30 }, auf: 9 }
  ];
  const SZ = id => SCHIFFE.find(f => f.id === id) || SCHIFFE[0];
  const schiffe = () => SCHIFFE.filter(f => f.id === "sonnweid" || ((I().S.hafen || {}).schiffe || []).includes(f.id));
  const schnellstesSchiff = () => schiffe().reduce((a, b) => b.tempo < a.tempo ? b : a);
  const hstufe = () => (I().S.hafen || {}).stufe || 0;
  const hafenOffen = () => hstufe() >= HSTUFEN.length;
  const hafenDa = () => hafenOffen();   /* Pipo: den Hafen muss die Klasse zuerst selber bauen */

  /* Flugzeit im Spiel (ms), Preis, Lohn */
  const dauer = (L, mit, fz) => Math.round(L.min / TEMPO * 60000 * (mit === "schiff" ? SCHIFF_MAL * (fz ? SZ(fz) : schnellstesSchiff()).tempo : (fz ? FZ(fz) : schnellstes()).tempo));
  const preis = L => Math.round(10 + L.km / 160);
  const proviant = L => 1 + Math.round(L.km / 1500);
  const lohn = L => { const v = laender()[L.k] || {}; return Math.round((6 + L.km / 600) * (1 + .2 * (v.h || 0) + (v.wz ? .5 : 0) + (v.markt ? .3 : 0) + (v.brunnen ? .2 : 0))); };
  const zeitText = ms => { ms = Math.max(0, ms); const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} Std. ${m % 60 ? (m % 60) + " Min." : ""}`.trim() : m + " Min."; };
  const imLand = L => /^[AEIOUÄÖÜ]/.test(L.name) ? "in " : "in ";
  const nachLand = L => ({ USA: "in die USA", Niederlande: "in die Niederlande", Malediven: "auf die Malediven", "Vereinigte Arabische Emirate": "in die Vereinigten Arabischen Emirate", Schweiz: "in die Schweiz", Türkei: "in die Türkei", Tschechien: "nach Tschechien" })[L.name] || "nach " + L.name;
  const inLand = L => ({ USA: "in den USA", Niederlande: "in den Niederlanden", Malediven: "auf den Malediven", "Vereinigte Arabische Emirate": "in den Vereinigten Arabischen Emiraten", Türkei: "in der Türkei" })[L.name] || imLand(L) + L.name;

  /* Mitreisende fliegen im Flugzeug der Pilotin: Zeit und Rückenwind kommen von ihrem Eintrag */
  const traeger = r => { if (r && r.pilot && r.pilot !== I().S.ich){ const q = fluege()[r.pilot]; if (q && q.k === r.k && q.phase === r.phase && q.ab) return q; } return r; };
  /* Zustand einer Reise: gate / hin / da / zurueck / fertig */
  function stand(r){
    if (!r) return null; r = traeger(r); const t = I().jetzt(), lang = r.dauer, spar = Math.min(r.wind || 0, lang * MAX_SPAREN);
    if (r.phase === "hin" || r.phase === "zurueck"){ const rest = r.ab + lang - spar - t; return { phase: r.phase, rest, p: Math.max(0, Math.min(1, 1 - rest / (lang - spar))), fertig: rest <= 0 }; }
    return { phase: r.phase, rest: 0, p: 1, fertig: false };
  }

  /* ---------- Bilder (zwischengespeichert) ---------- */
  const url = {};
  const flaggeUrl = L => url["f" + L.k] ||= (() => { const [c, g] = B().leinwand(32, 24); g.drawImage(B().flagge(L), 0, 0); return c.toDataURL(); })();
  const umrissUrl = L => url["u" + L.k] ||= B().umriss(L).toDataURL();
  const torUrl = () => url.tor ||= (() => { const [c, g] = B().leinwand(48, 60); torMalen(g, 8, 56, offen() ? 6 : 1, 0); return c.toDataURL(); })();

  /* ---------- Tor auf der Karte ---------- */
  function torMalen(g, x, y, st, t){
    /* x = linker Rand, y = Unterkante des Weges. Zwei Türme neben dem Weg, Brücke mit Schild darüber */
    const { R } = B(), K = B().K, fertig = st >= STUFEN.length;
    for (const [ty, h] of [[y - 16, 34], [y + 32, 28]]){ R(g, x - 1, ty - h - 1, 30, h + 1, K); R(g, x, ty - h, 28, h, "#ece8e0"); R(g, x + 24, ty - h, 4, h, "#cfcac0"); R(g, x - 2, ty - h - 5, 32, 5, K); R(g, x - 1, ty - h - 4, 30, 3, "#d84838");
      for (let i = 0; i < 4; i++) R(g, x + 3 + i * 6, ty - h + 5, 4, 6, st >= 4 ? "#7ab0e0" : "#5a5a64"); R(g, x + 3, ty - h + 15, 22, 1, "#cfcac0"); R(g, x + 10, ty - 10, 8, 10, "#3a3a44"); R(g, x + 11, ty - 9, 6, 9, fertig ? "#5a8ac8" : "#4a4a54"); }
    /* grosses Schild */
    R(g, x - 10, y - 82, 50, 16, K); R(g, x - 9, y - 81, 48, 14, fertig ? "#2e6ab8" : "#e0c08a");
    if (fertig){ B().text(g, "FLUGHAFEN", x - 3, y - 79, "#f8f8f8"); R(g, x + 6, y - 72, 16, 1, "#f8f8f8"); R(g, x + 12, y - 74, 3, 5, "#f8f8f8"); R(g, x + 7, y - 73, 1, 2, "#f8f8f8"); }
    else { B().text(g, "BAUSTELLE", x - 3, y - 79, "#6a4228"); for (let i = 0; i < 6; i++) R(g, x - 7 + i * 8, y - 72, 4, 3, i % 2 ? "#f8f8f8" : "#d84838"); }
    R(g, x + 2, y - 66, 2, 8, K); R(g, x + 24, y - 66, 2, 8, K);
    if (fertig && Math.floor(t / 500) % 2){ R(g, x - 10, y - 84, 2, 2, "#f04030"); R(g, x + 38, y - 84, 2, 2, "#f04030"); }
    /* Windsack */
    R(g, x + 34, y - 46, 1, 30, "#9a9aa4"); for (let i = 0; i < 3; i++) R(g, x + 35, y - 46 + i * 2, 8 - i * 2 + Math.round(Math.sin(t / 220 + i)), 2, i % 2 ? "#f8f8f8" : "#e85a3a");
  }
  function zeichnen(objekte, g, t){
    const { T, S } = I(); if (!S) return;
    /* Hafentor am Anfang des langen Schiffsstegs */
    objekte.push({ y: 64 * T + 2, d: () => { const { R, text, K } = B(), x0 = 30 * T - 4, y0 = 64 * T + 2;
      for (const sx of [x0, x0 + 2 * T + 2]){ R(g, sx, y0 - 30, 6, 30, K); R(g, sx + 1, y0 - 29, 4, 29, "#8a5a32"); R(g, sx + 1, y0 - 29, 1, 29, "#b07a44"); }
      R(g, x0 - 4, y0 - 40, 2 * T + 16, 12, K); R(g, x0 - 3, y0 - 39, 2 * T + 14, 10, "#e0c08a"); R(g, x0 - 3, y0 - 39, 2 * T + 14, 1, "#f4dcaa"); text(g, "HAFEN", x0 + 7, y0 - 36, "#5e3a22");
      R(g, x0 + 2 * T + 14, y0 - 52, 1, 12, "#5e3a22"); R(g, x0 + 2 * T + 15, y0 - 52, 7, 4, hafenOffen() ? "#3e6ab0" : "#f0c040"); } });
    /* Pipo 19.12.: «im Dorf noch einen Wegweiser Hafen und Flughafen» */
    if (WEGWEISER) objekte.push({ y: WEGWEISER[1] * T + 14, d: () => { const { R, text, K } = B(), x = WEGWEISER[0] * T + 7, y = WEGWEISER[1] * T + 14;
      R(g, x - 3, y - 1, 9, 2, "rgba(0,0,0,.22)"); R(g, x, y - 40, 3, 40, "#5e3a22"); R(g, x + 1, y - 40, 1, 40, "#8a5a32");
      const pfeil = (yy, txt, links, f) => { const w = txt.length * 4 + 8, x0 = links ? x - w - 2 : x + 5;
        R(g, x0 - 1, yy - 1, w + 2, 10, K); R(g, x0, yy, w, 8, f); R(g, x0, yy, w, 1, "rgba(255,255,255,.35)");
        if (links){ R(g, x0 - 4, yy + 1, 3, 6, K); R(g, x0 - 3, yy + 2, 2, 4, f); } else { R(g, x0 + w + 1, yy + 1, 3, 6, K); R(g, x0 + w, yy + 2, 2, 4, f); }
        text(g, txt, x0 + 4, yy + 2, "#3e2618"); };
      pfeil(y - 38, "FLUGHAFEN", true, "#e0c08a");
      /* Hafen liegt unten rechts (Steg x 30, y 64): Schild mit schrägem Pfeil nach unten rechts */
      { const yy = y - 26, w = 28, x0 = x + 5; R(g, x0 - 1, yy - 1, w + 2, 10, K); R(g, x0, yy, w, 8, "#a8c8e8"); R(g, x0, yy, w, 1, "rgba(255,255,255,.35)"); text(g, "HAFEN", x0 + 4, yy + 2, "#3e2618");
        for (let i = 0; i < 7; i++){ R(g, x0 + w + i - 1, yy + 4 + i, 3, 3, K); R(g, x0 + w + i, yy + 5 + i, 1, 1, "#a8c8e8"); }
        const ax = x0 + w + 7, ay = yy + 12; R(g, ax - 5, ay, 7, 2, K); R(g, ax, ay - 5, 2, 7, K); R(g, ax - 4, ay, 5, 1, "#a8c8e8"); R(g, ax, ay - 4, 1, 5, "#a8c8e8"); } R(g, x - 2, y - 42, 7, 3, K); } }); const st = stufe(), x = TOR_X * T + 12, y = (TOR_Y + 1) * T;
    objekte.push({ y: y, d: () => { torMalen(g, x, y, st, t);
      if (st < STUFEN.length){ const { R } = B(); R(g, x + 30, y - 15, 1, 14, "#c8c8d0"); R(g, x + 30, y - 13, 1, 10, "#e85a3a"); for (let k = 0; k < 3; k++) R(g, x + 31, y - 13 + k * 4, 1, 2, "#f8f8f8"); }
      if (st >= 6){ const p = (t % 30000) / 30000; if (p < .3){ const q = p / .3; B().flugzeug(g, x - 20 + q * 160, y - 100 - q * 80, t, true); } }
    } });
    /* Reisende Kinder sieht man nicht im Dorf: eine kleine Wolke mit Flugzeug über dem Tor */
    const weg = Object.entries(S.flug || {}).filter(([, r]) => r && r.phase !== "fertig").length;
    if (weg) objekte.push({ y: 9999, d: () => { const { R, oval } = B(); oval(g, x + 14, y - 96, 14, 6, "#ffffff"); B().flugzeug(g, x + 3, y - 102, 0, true); B().text(g, String(weg), x + 30, y - 98, "#2b1d14"); } });
  }
  function klick(wx, wy, x, y){
    if (!I().S) return false;
    if (((x === 30 || x === 31) && y >= 62 && y <= 69) || (x >= 30 && (y === 68 || y === 69))){   /* Pipo: auf den Steg tippen = zum Hafen */ hafenOeffnen(); return true; }
    if (WEGWEISER && x === WEGWEISER[0] && (y === WEGWEISER[1] || y === WEGWEISER[1] - 1)){ wegweiser(); return true; }
    if ((x === TOR_X || x === TOR_X + 1) && y >= TOR_Y - 4 && y <= TOR_Y + 2){ oeffnen(); return true; }
    return false;
  }

  /* ---------- Fenster «Flughafen» ---------- */
  let F = null;
  function box(titel, cls, w = W, h = H){
    const b = document.createElement("div"); b.className = "kh-ort kh-flug " + (cls || "");
    b.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-f="zu">‹ Zurück ins Dorf</button><b>${E(titel)}</b><span class="kh-ortlager"></span></div>
      <div class="kh-ortbild"><canvas width="${w}" height="${h}"></canvas><div class="kh-orthinweis" hidden></div></div><div class="kh-ortsterne kh-flugknoepfe"></div>`;
    I().ov().querySelector(".kh-welt").appendChild(b);
    const cv = b.querySelector("canvas"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    return { b, cv, g };
  }
  function schliessen(){ if (!F) return; cancelAnimationFrame(F.raf); F.b.remove(); F = null; document.body.classList.remove("kh-flug-offen"); I().oben(); }
  function starte(art, extra){
    schliessen(); I().zu();
    const titel = art === "hafen" ? "Flughafen Sonnweid" : extra.titel;
    const o = box(titel, art + (extra.voll ? " kh-flugvoll" : ""), extra.w, extra.h); F = { art, ...o, ...extra, t0: performance.now(), teile: [], raf: 0 };
    document.body.classList.add("kh-flug-offen");   /* app.js lädt nicht neu, solange ein Spiel offen ist */
    o.b.addEventListener("click", e => { const k = e.target.closest("button"); if (!k || !F) return; const a = k.dataset.f;
      if (a === "zu") schliessen(); else if (F.knopf && F.knopf[a]) F.knopf[a](k); });
    o.cv.addEventListener("pointerup", e => { if (!F || !F.tippen) return; const rc = o.cv.getBoundingClientRect(); F.tippen((e.clientX - rc.left) / rc.width * o.cv.width, (e.clientY - rc.top) / rc.height * o.cv.height); });
    const loop = t => { if (!F) return; try { F.malen(t); if (!F) return; if (F.cam) F.g.setTransform(1, 0, 0, 1, -Math.round(F.cam.x), -Math.round(F.cam.y)); teilchen(); F.g.setTransform(1, 0, 0, 1, 0, 0); } catch (err){ console.error(err); } if (F) F.raf = requestAnimationFrame(loop); };
    F.raf = requestAnimationFrame(loop);
  }
  const hinweis = txt => { const h = F && F.b.querySelector(".kh-orthinweis"); if (!h) return; h.hidden = !txt; h.textContent = txt || ""; };
  const knoepfe = (html, aktionen) => { if (!F) return; F.b.querySelector(".kh-flugknoepfe").innerHTML = html; F.knopf = aktionen || {}; };
  function teilchen(){ const { R } = B(); F.teile = F.teile.filter(q => (q.t -= 16) > 0); for (const q of F.teile){ q.x += q.vx * 16; q.y += q.vy * 16; R(F.g, q.x, q.y, 2, 2, q.f); } }
  const funken = (x, y, f) => { for (let k = 0; k < 18; k++) F.teile.push({ x, y, vx: (Math.random() - .5) * .12, vy: -Math.random() * .1, t: 700, f: f || "#f0c040" }); };
  const lagerZeigen = () => { const l = F && F.b.querySelector(".kh-ortlager"); if (l) l.innerHTML = `<img src="${I().symbolUrl("taler")}" alt="">${I().S.lager.taler || 0}`; };

  /* Wer das Tor antippt: unterwegs → Reise, sonst Flughafen */
  function oeffnen(){
    const { lv, menu } = I();
    const r = meineReise(); if (r && r.phase !== "fertig") return reiseZeigen();
    if (lv() < FLUG_LV && !stufe()){ menu("Flughafen Sonnweid", `<p>Hinter diesem Tor kann die Klasse einen Flughafen bauen. Das geht ab <b>Dorf-Level ${FLUG_LV}</b>.</p>`, []); return; }
    flughafenZeigen();
  }
  /* Eigene Karte hinter dem Tor, von oben wie das Dorf. Figur läuft dorthin, wo man tippt. */
  /* Pipo 19.12.: «wie das Dorf von oben» → Flughafen-Karte im Dorfstil (hof-flughafen-dorf.js), Bildschirm füllend, Zoom 2, Kamera folgt der Figur */
  const FD = () => window.FlugDorf;
  function karteStarten(art, titel, extra){
    const D = extra.welt || FD(), ich = extra.ich || { x: D.start[0], y: D.start[1], zx: D.start[0] + (D.startDx || 24), zy: D.start[1], ziel: null };
    starte(art, { titel, voll: true, ich, cam: { x: Math.max(0, ich.x - 200), y: Math.max(0, ich.y - 150) }, tippen: (x, y) => F.karteTipp && F.karteTipp(x + F.cam.x, y + F.cam.y), ...extra,
      malen: t => { if (extra.vorher && extra.vorher(t) === false) return;
        const { leute, kind } = I(), cv = F.cv, ob = F.b.querySelector(".kh-ortbild"), Z = 2, w = Math.max(160, Math.ceil(ob.clientWidth / Z)), h = Math.max(120, Math.ceil(ob.clientHeight / Z));
        if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; F.g.imageSmoothingEnabled = false; }
        const dx = ich.zx - ich.x, dy = ich.zy - ich.y, d = Math.hypot(dx, dy), geht = d > 1;
        if (geht){ const v = Math.min(d, 1.1); ich.x += dx / d * v; ich.y += dy / d * v; } else if (ich.ziel){ const z = ich.ziel; ich.ziel = null; z(); if (!F) return; }
        const cam = F.cam, zx = D.KW <= w ? (D.KW - w) / 2 : Math.max(0, Math.min(D.KW - w, ich.x - w / 2)), zy = D.KH <= h ? (D.KH - h) / 2 : Math.max(0, Math.min(D.KH - h, ich.y - h * (extra.welt ? .6 : .9)));
        if (!F.camDa){ F.camDa = 1; cam.x = zx; cam.y = zy; } cam.x += (zx - cam.x) * .08; cam.y += (zy - cam.y) * .08; if (Math.abs(zx - cam.x) < .3) cam.x = zx; if (Math.abs(zy - cam.y) < .3) cam.y = zy;
        const g = F.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#2a4a22"; g.fillRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y));
        const l = leute().find(q => q.ich), mich = l && l.aus ? [{ x: ich.x, y: ich.y, bild: kind(geht ? [2, 1, 3, 1][Math.floor(t / 110) % 4] : 0, l.aus, dy < -.3 && Math.abs(dy) > Math.abs(dx)) }] : [];
        const leuteAlle = [...(extra.leute ? extra.leute(t) : []), ...mich]; let dk;
        if (extra.welt) dk = extra.welt.malen(g, t, leuteAlle);
        else { const flaggen = Object.keys(laender()).filter(k => laender()[k] && laender()[k].wer && LAND(k)).map(k => B().flagge(LAND(k)));
          dk = D.malen(g, stufe(), t, { geraeumt: geraeumt(), flotte: flotte().map(f => f.farbe), flaggen, naechste: STUFEN[stufe()] ? stufe() + 1 : 0, leute: leuteAlle }); }
        if (extra.nachher) extra.nachher(g, t);
        /* Pipo 20.12.: Wetter und Schnee wie im Dorf auch auf Flughafen und Hafen */
        const GL = window.KlassenHofGlanz, dt = Math.min(100, t - (F.tAlt || t)); F.tAlt = t;
        if (GL && GL.decke && (!extra.welt || art === "hafenort")){ GL.decke(dt); GL.wetter(g, t, dt, { x: Math.round(cam.x), y: Math.round(cam.y) }, w, h); }
        if (!extra.welt) D.nacht(g, dk, { x: Math.round(cam.x), y: Math.round(cam.y) }, w, h, t);
        else if (extra.welt.lichter) FD().nacht(g, dk, { x: Math.round(cam.x), y: Math.round(cam.y) }, w, h, t, extra.welt.lichter()); } });
    F.D = D;
  }
  function flughafenZeigen(){
    karteStarten("hafen", "Flughafen Sonnweid", {});
    F.karteTipp = kartenTipp;
    lagerZeigen(); flughafenKnoepfe();
    hinweis(offen() ? "Tippe aufs Terminal und flieg los!" : `Tippe auf das gelbe Schild: Schritt ${stufe() + 1}`);
  }
  const drin = (x, y, [a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h;
  function laufZu(x, y, dann){ if (!F || !F.ich) return; const D = F.D || FD(); F.ich.zx = Math.max(8, Math.min(D.KW - 8, x)); F.ich.zy = Math.max(2 * D.T, Math.min(D.maxY || D.KH - 2 * D.T, y)); F.ich.ziel = dann || null; }
  function kartenTipp(x, y){
    const D = FD(), T = D.T, n = stufe(), nx = STUFEN[n], G = D.G, unten = (D.STRASSE_Y - 1) * T + 10;
    if (drin(x, y, D.HOT.tor)) return laufZu(D.HOT.tor[0] + 2 * T, D.STRASSE_Y * T + 10, schliessen);
    if (nx && drin(x, y, D.ZONEN[n + 1])){ const [a, b, w, h] = D.ZONEN[n + 1]; return laufZu(a + w / 2, Math.min(b + h + 10, unten), () => { hinweis(`${nx.n}: ${nx.t}`); flughafenKnoepfe(); }); }
    if (n >= 4 && drin(x, y, D.HOT.terminal)) return laufZu((G.terminal.x + 7) * T, G.terminal.y * T + 10, () => offen() ? abflugtafel() : hinweis("Das Terminal ist noch nicht fertig."));
    if (n >= 3 && drin(x, y, D.HOT.turm)) return laufZu((G.turm.x + 1) * T, G.turm.y * T + 10, () => hinweis(offen() ? "Tower: Freie Bahn für alle Flüge!" : "Tower: Bald geht es los."));
    if (n >= 5 && drin(x, y, D.HOT.hangar)) return laufZu((G.hangar.x + 3.5) * T, G.hangar.y * T + 10, () => offen() ? hangar() : hinweis("Im Hangar wird das Flugzeug gepflegt."));
    laufZu(x, y);
  }
  function flughafenKnoepfe(){
    const { S, symbolUrl } = I(), n = stufe(), nx = STUFEN[n];
    if (!nx){ const sc = schein(S.ich);
      knoepfe(`<button class="kh-knopf" data-f="tafel"><b>Zur Abflugtafel</b><small>40 Länder</small></button>
        <button class="kh-knopf" data-f="schule"><b>Pilotenschule</b><small>${pilot(S.ich) ? "Du hast den Pilotenschein" : `Schritt ${sc + 1} von ${SCHULE.length}`}</small></button>
        <button class="kh-knopf" data-f="hangar"><b>Flugzeuge</b><small>${flotte().length} von ${FLIEGER.length}</small></button>
        <button class="kh-knopf" data-f="buch"><b>Reisebuch</b><small>wer war wo zuerst</small></button>
        ${pisteZu() ? `<button class="kh-knopf" data-f="raeumen"><b>Rollfeld räumen</b><small>Schnee auf der Piste · 1 Aufgabe</small></button>` : ""}`, { tafel: abflugtafel, buch: reisebuch, schule: pilotenschule, hangar, raeumen: () => raeumen(flughafenKnoepfe) });
      if (pisteZu()) hinweis("Es liegt Schnee auf dem Rollfeld. Räumt die Piste, sonst kann kein Flugzeug starten."); return; }
    const kost = Object.entries(nx.kosten).map(([k, v]) => `<span class="${(S.lager[k] || 0) < v ? "fehlt" : ""}"><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("");
    const fehlt = Object.entries(nx.kosten).find(([k, v]) => (S.lager[k] || 0) < v);
    knoepfe(`<div class="kh-flugstufe"><b>Schritt ${n + 1} von ${STUFEN.length}: ${E(nx.n)}</b><small>${E(nx.t)}</small><span class="kh-kost">${kost}</span></div>
      <button class="kh-knopf" data-f="bauen" ${fehlt ? `data-nein="Zu wenig ${E(sachName(fehlt[0]))}"` : ""}><b>Bauen</b><small>${nx.auf} Aufgaben</small></button>`,
      { bauen: k => { if (k.dataset.nein){ I().hinweis(I().erklaer(k.dataset.nein)); return; } bauen(n); } });
  }
  function bauen(n){
    const nx = STUFEN[n]; let geschafft = 0;
    const weiter = () => I().aufgabe(ok => { if (!F) return; if (!ok){ hinweis("Nochmals versuchen!"); return; } geschafft++;
      if (geschafft < nx.auf){ hinweis(`Gut! Noch ${nx.auf - geschafft} Aufgaben für «${nx.n}».`); return weiter(); }
      const { S, speichern, oben, log } = I(); if (stufe() !== n) return flughafenKnoepfe();
      for (const [k, v] of Object.entries(nx.kosten)) S.lager[k] = Math.max(0, (S.lager[k] || 0) - v);
      S.flughafen = { ...(S.flughafen || {}), stufe: n + 1, [`s${n + 1}`]: S.ich }; S.rang[S.ich] = (S.rang[S.ich] || 0) + 8; S.xp += 40;
      log(S.ich, n + 1 === STUFEN.length ? "hat den Flughafen eröffnet" : `hat am Flughafen gebaut: ${nx.n}`);
      { const z = FD().ZONEN[n + 1]; funken(z[0] + z[2] / 2, z[1] + z[3] / 2); } hinweis(n + 1 === STUFEN.length ? "Der Flughafen ist eröffnet! Jetzt kann die Klasse in 40 Länder fliegen." : `Fertig: ${nx.n}!`);
      url.tor = null; speichern(); oben(); lagerZeigen(); flughafenKnoepfe(); });
    weiter();
  }

  /* ---------- Abflugtafel ---------- */
  const KONT = ["Europa", "Afrika", "Asien", "Amerika", "Ozeanien"];
  let tafelKont = "Europa";
  let tafelSchiff = false;
  function abflugtafel(schiff){
    if (schiff !== undefined) tafelSchiff = !!schiff;
    const { menu, S } = I(), V = laender(), unterwegs = Object.entries(S.flug || {}).filter(([, r]) => r && r.phase !== "fertig" && LAND(r.k));
    const karte = L => { const v = V[L.k];
      return `<button class="kh-flugland" data-land="${L.k}"><img class="fl" src="${flaggeUrl(L)}" alt=""><img class="um" src="${umrissUrl(L)}" alt=""><b>${E(L.name)}</b><small>${E(L.stadt)} · ${zeitText(dauer(L))}</small><i>${v && v.wer ? `Zuerst hier: ${E(v.wer)}` : "Noch niemand war hier"}</i></button>`; };
    const reiter = KONT.map(k => `<button data-kont="${k}" class="${k === tafelKont ? "an" : ""}">${k}</button>`).join("");
    const liste = D().laender.filter(L => (L.kont.startsWith(tafelKont) || (tafelKont === "Europa" && L.kont.includes("Europa"))) && (!tafelSchiff || L.wasser));
    menu(tafelSchiff ? "Fahrplan der Schiffe" : "Abflugtafel", `${unterwegs.length ? `<p class="kh-klein">Gerade unterwegs: ${unterwegs.map(([n, r]) => `${E(I().nameZeig ? I().nameZeig(n) : n)} ${r.phase === "da" ? inLand(LAND(r.k)) : r.phase === "hin" ? nachLand(LAND(r.k)) : r.phase === "gate" ? `am Gate (${nachLand(LAND(r.k))})` : "auf dem Heimweg"}`).join(", ")}</p>` : ""}
      ${gateFluege().map(([n, q]) => `<button class="kh-knopf kh-rein" data-land="${q.k}"><b>Jetzt am Gate: ${nachLand(LAND(q.k))}</b><small>Pilot:in ${nameZ(n)} · noch ${freiePlaetze(n)} Plätze frei</small></button>`).join("")}
      <div class="kh-kats">${reiter}</div><div class="kh-flugtafel">${liste.map(karte).join("")}</div>`, [], true);
    const ov = I().ov();
    ov.querySelectorAll("[data-kont]").forEach(b => b.onclick = () => { tafelKont = b.dataset.kont; abflugtafel(); });
    ov.querySelectorAll("[data-land]").forEach(b => b.onclick = () => bordkarte(LAND(b.dataset.land)));
  }
  /* Bordkarte mit Warnhinweis (Pipo: «als Warnhinweis, dass man länger da ist») */
  function bordkarte(L){
    const { menu, S } = I(), v = laender()[L.k] || {}, d = dauer(L), ds = dauer(L, "schiff"), pr = preis(L), pv = proviant(L), schiffOk = hafenDa() && L.wasser;
    const fluss = L.wasser && L.wasser !== "Meer";
    menu(`${nachLand(L)[0].toUpperCase()}${nachLand(L).slice(1)}`, `<div class="kh-bordkarte"><img class="fl" src="${flaggeUrl(L)}" alt=""><img class="um" src="${umrissUrl(L)}" alt="">
      <div><b>${E(L.name)}</b><small>Ziel: ${E(L.stadt)} · ${L.km.toLocaleString("de-CH")} km · ${E(L.kont)}</small><small>Sprache: ${E(L.sprache)} · Geld: ${E(L.geld)}</small><small>${v.wer ? `Zuerst hier: <b>${E(v.wer)}</b> · ${v.n || 1} Mal besucht` : "Noch niemand aus der Klasse war hier. Wer zuerst kommt, steht für immer auf dem Schild."}</small></div></div>
      <div class="kh-warnung"><b>Achtung, lange Reise!</b> Der Flug dauert mit dem schnellsten Flugzeug <b>${zeitText(d)}</b> hin und <b>${zeitText(d)}</b> zurück. So lange bist du nicht im Dorf.
      Mit Bordaufgaben gibt es Rückenwind, dann geht es schneller. Du darfst das Spiel auch schliessen: das Flugzeug fliegt weiter.</div>`,
      [...gateFluege(L).map(([n, q]) => ({ t: `Mitfliegen bei ${nameZ(n)}`, sub: `${FZ(q.fz).n} · Ticket ${pr} Taler`, nein: (S.lager.taler || 0) < pr ? `Zu wenig Taler: ${pr} nötig` : freiePlaetze(n) < 1 && "Das Flugzeug ist voll", go: () => mitfliegen(L, n) })),
       { t: "Selber fliegen", sub: pilot(S.ich) ? `Ticket ${pr} Taler` : "nur mit Pilotenschein", nein: !pilot(S.ich) ? "Du brauchst zuerst den Pilotenschein (Pilotenschule am Flughafen). Oder flieg bei einer Pilotin mit." : (S.lager.taler || 0) < pr && `Zu wenig Taler: ${pr} nötig`, go: () => flugzeugWahl(L) },
       { t: fluss ? `Mit dem Flussschiff (${L.wasser})` : "Mit dem Schiff", sub: `${zeitText(ds)} · ${pv} Proviant`, nein: !schiffOk ? (L.wasser ? "Dafür braucht ihr den Hafen unten am Schiffssteg" : "Dieses Land liegt nicht am Meer") : (S.lager.proviant || 0) < pv && `Zu wenig Proviant: ${pv} nötig`, go: () => schiffe().length > 1 ? schiffWahl(L) : abreisen(L, "schiff", "sonnweid") },
       { t: "Zurück zur Tafel", go: abflugtafel }]);
  }
  function abreisen(L, mit, fz){
    const { S, speichern, oben, log } = I();
    if (mit === "flug"){ const p = preis(L); if ((S.lager.taler || 0) < p) return; S.lager.taler -= p; }
    else { const p = proviant(L); if ((S.lager.proviant || 0) < p) return; S.lager.proviant -= p; }
    if (mit === "flug"){ fluege()[S.ich] = { k: L.k, mit, fz, phase: "gate", pilot: S.ich, seit: I().jetzt() }; speichern(); oben(); return reiseZeigen(); }
    fluege()[S.ich] = { k: L.k, mit, fz: fz || "sonnweid", phase: "hin", ab: I().jetzt(), dauer: dauer(L, mit, fz || "sonnweid"), wind: 0 };
    log(S.ich, `ist mit ${schiffMit(SZ(fz))} ${nachLand(L)} aufgebrochen`);
    speichern(); oben(); reiseZeigen(true);
  }
  const nameZ = n => E(I().nameZeig ? I().nameZeig(n) : n);
  /* Flüge, die gerade am Gate warten (Pilot:in hat angesagt, noch nicht abgehoben) */
  const gateFluege = L => Object.entries(fluege()).filter(([n, q]) => q && q.phase === "gate" && q.pilot === n && (!L || q.k === L.k) && n !== I().S.ich && LAND(q.k));
  const mitreisende = (p, phase) => Object.entries(fluege()).filter(([n, q]) => q && n !== p && q.pilot === p && (!phase || q.phase === phase)).map(([n]) => n);
  const freiePlaetze = p => { const q = fluege()[p]; return q ? FZ(q.fz).plaetze - 1 - mitreisende(p, "gate").length : 0; };
  function flugzeugWahl(L){
    const { menu } = I();
    menu("Welches Flugzeug?", `<p>Du bist die Pilotin oder der Pilot. Andere aus der Klasse können am Gate einsteigen.</p>`,
      [...flotte().map(f => ({ t: f.n, sub: `${zeitText(dauer(L, "flug", f.id))} · ${f.plaetze} Plätze`, go: () => abreisen(L, "flug", f.id) })), { t: "Zurück", go: () => bordkarte(L) }]);
  }
  const schiffMit = f => { const [art, nm] = f.n.split(" "); return `${/fähre$/i.test(art) ? "der" : "dem"} ${art} ${nm}`; };
  function schiffWahl(L){
    I().menu("Welches Schiff?", `<p>Die Schiffe gehören der ganzen Klasse. Schnellere Schiffe bringen dich früher ans Ziel. Proviant braucht jedes gleich viel.</p>`,
      [...schiffe().map(f => ({ t: f.n, sub: zeitText(dauer(L, "schiff", f.id)), go: () => abreisen(L, "schiff", f.id) })), { t: "Zurück", go: () => bordkarte(L) }]);
  }
  function mitfliegen(L, p){
    const { S, speichern, oben } = I(), q = fluege()[p], pr = preis(L);
    if (!q || q.phase !== "gate" || freiePlaetze(p) < 1 || (S.lager.taler || 0) < pr) return abflugtafel();
    S.lager.taler -= pr; fluege()[S.ich] = { k: L.k, mit: "flug", fz: q.fz, phase: "gate", pilot: p, seit: I().jetzt(), bezahlt: pr };
    speichern(); oben(); reiseZeigen();
  }
  /* Am Gate: Pilot:in wartet auf Mitreisende und hebt ab, Mitreisende warten */
  function gateZeigen(L, r){
    const ich = I().S.ich, p = r.pilot, binPilot = p === ich, D = FD(), T = D.T, gx = (D.G.terminal.x + 7) * T, gy = D.G.terminal.y * T + 12;
    karteStarten("land", `Gate: Flug ${nachLand(L)}`, { ich: { x: gx, y: gy, zx: gx, zy: gy },
      vorher: () => { const q = fluege()[ich]; if (!q){ schliessen(); return false; } if (q.phase !== "gate"){ reiseZeigen(true); return false; } },
      leute: t => [p, ...mitreisende(p, "gate")].filter(n => n !== ich).map((n, i) => ({ x: gx + 14 + i * 12, y: gy + (i % 2) * 4, bild: (I().S.figur || {})[n] ? I().kind(Math.floor(t / 900 + i) % 3 === 0 ? 1 : 0, I().S.figur[n], false) : null })),
      nachher: (g, t) => { const { R, text } = B(), dabei = 1 + mitreisende(p, "gate").length, x = gx - 40, y = gy - 70;
        R(g, x, y, 80, 24, "#1a1a22"); R(g, x + 1, y + 1, 78, 22, "#2b2b34"); text(g, "GATE 1 " + L.stadt.toUpperCase().slice(0, 12), x + 4, y + 4, "#f0c040"); text(g, `AN BORD ${dabei}/${FZ(r.fz).plaetze}`, x + 4, y + 13, Math.floor(t / 600) % 2 ? "#7ad86a" : "#f8f8f8"); } });
    lagerZeigen(); gateKnoepfe(L, r, binPilot);
    hinweis(pisteZu() ? "Auf dem Rollfeld liegt Schnee. Zuerst muss jemand die Piste räumen, dann kann das Flugzeug starten." : binPilot ? "Warte kurz: Andere aus der Klasse können noch einsteigen." : `Du wartest auf ${I().nameZeig ? I().nameZeig(p) : p}. Die Pilotin oder der Pilot startet den Flug.`);
  }
  function gateKnoepfe(L, r, binPilot){
    const leute = mitreisende(I().S.ich, "gate");
    knoepfe(binPilot ? `<span class="kh-ortguthaben">${leute.length ? "Mit dir fliegen: " + leute.map(nameZ).join(", ") : "Noch niemand ist eingestiegen."}</span>
      ${pisteZu() ? `<button class="kh-knopf" data-f="raeumen"><b>Rollfeld räumen</b><small>Schnee auf der Piste · 1 Aufgabe</small></button>` : `<button class="kh-knopf" data-f="los"><b>Abheben</b><small>${zeitText(dauer(L, "flug", r.fz))}</small></button>`}<button class="kh-knopf" data-f="ab"><b>Flug absagen</b><small>Taler zurück</small></button>`
      : `${pisteZu() ? `<button class="kh-knopf" data-f="raeumen"><b>Rollfeld räumen</b><small>Schnee auf der Piste · 1 Aufgabe</small></button>` : ""}<button class="kh-knopf" data-f="ab"><b>Aussteigen</b><small>Taler zurück</small></button>`,
      { los: () => pisteZu() ? gateKnoepfe(L, r, binPilot) : abheben(L, r), raeumen: () => raeumen(() => gateKnoepfe(L, r, binPilot)), ab: () => absagen(L, r, binPilot) });
    if (pisteZu()) hinweis("Auf dem Rollfeld liegt Schnee. Zuerst muss jemand die Piste räumen, dann kann das Flugzeug starten.");
    if (binPilot && F) F.gateTakt = setTimeout(() => F && F.art === "land" && fluege()[I().S.ich] && fluege()[I().S.ich].phase === "gate" && gateKnoepfe(L, r, true), 5000);
  }
  function abheben(L, r){
    const { S, speichern, oben, log } = I(), ab = I().jetzt(), d = dauer(L, "flug", r.fz), leute = mitreisende(S.ich, "gate");
    for (const n of [S.ich, ...leute]) Object.assign(fluege()[n], { phase: "hin", ab, dauer: d, wind: 0 });
    log(S.ich, `fliegt als Pilot:in ${nachLand(L)}${leute.length ? ` mit ${leute.length} Mitreisenden` : ""}`);
    speichern(); oben(); reiseZeigen(true);
  }
  function absagen(L, r, binPilot){
    const { S, speichern, oben } = I(), zurueck = n => { const q = fluege()[n]; delete fluege()[n]; return q; };
    if (binPilot){ for (const n of mitreisende(S.ich, "gate")) zurueck(n); S.lager.taler = (S.lager.taler || 0) + preis(L); }
    else { const q = zurueck(S.ich); S.lager.taler = (S.lager.taler || 0) + ((q && q.bezahlt) || 0); }
    delete fluege()[S.ich]; speichern(); oben(); flughafenZeigen();
  }

  /* ---------- Hafen ---------- */
  function hafenOeffnen(){
    const r = meineReise(); if (r && r.phase !== "fertig") return reiseZeigen();
    if (I().lv() < FLUG_LV && !hstufe()){ I().menu("Hafen Sonnweid", `<p>Hinter diesem Tor kann die Klasse einen Hafen bauen. Das geht ab <b>Dorf-Level ${FLUG_LV}</b>.</p>`, []); return; }   /* Pipo: Hafen auch ab Level 8 */
    const H = FD().HAFEN;
    karteStarten("hafenort", "Hafen Sonnweid", { ich: { x: H.start[0], y: H.start[1], zx: H.start[0] + 24, zy: H.start[1], ziel: null },
      welt: { KW: H.KW, KH: H.KH, T: H.T, start: H.start, maxY: H.KAI * H.T - 6, lichter: H.lichter,
        malen: (g, t, leute) => H.malen(g, hstufe(), t, { leute, schiffe: schiffe().filter(f => f.lang), naechste: HSTUFEN[hstufe()] ? hstufe() + 1 : 0, flaggen: Object.keys(laender()).filter(k => laender()[k] && laender()[k].wer && LAND(k) && LAND(k).wasser).map(k => B().flagge(LAND(k))) }) } });
    F.karteTipp = hafenTipp; lagerZeigen(); hafenKnoepfe();
    hinweis(hafenOffen() ? "Tippe auf das Fährbüro und fahr los!" : `Tippe auf das gelbe Schild: Schritt ${hstufe() + 1}`);
  }
  function hafenTipp(x, y){
    const H = FD().HAFEN, T = H.T, n = hstufe(), nx = HSTUFEN[n], kai = H.KAI * T - 8;
    if (drin(x, y, H.HOT.tor)) return laufZu(T + 8, H.STRASSE_Y * T + 10, schliessen);
    if (nx && drin(x, y, H.ZONEN[n + 1])){ const [a, b, w, h] = H.ZONEN[n + 1]; return laufZu(a + w / 2, Math.min(b + h + 6, kai), () => { hinweis(`${nx.n}: ${nx.t}`); hafenKnoepfe(); }); }
    if (n >= 6 && drin(x, y, H.HOT.buero)) return laufZu(17 * T, 7 * T + 8, () => abflugtafel(true));
    if (n >= 2 && drin(x, y, H.HOT.moewe)) return laufZu(11 * T, kai, () => { if (window.KlassenHofReise){ schliessen(); KlassenHofReise.menu("hafen"); } else hinweis("Das Segelschiff «Möwe» fährt zu fernen Inseln."); });
    if (n >= 3 && drin(x, y, H.HOT.lager)) return laufZu(6 * T, 7 * T + 8, () => hinweis("Im Lagerhaus stehen Kisten mit Proviant für lange Schiffsreisen."));
    if (n >= 5 && drin(x, y, H.HOT.werft)) return laufZu(30 * T, 7 * T + 8, () => hafenOffen() ? werft() : hinweis("In der Werft wird die Fähre «Sonnweid» gebaut. Nach der Eröffnung kann die Klasse hier weitere Schiffe kaufen."));
    if (n >= 4 && drin(x, y, H.HOT.turm)) return laufZu(35 * T, kai, () => hinweis("Der Leuchtturm blinkt jede Nacht für die Schiffe."));
    laufZu(x, y);
  }
  function hafenKnoepfe(){
    const { S, symbolUrl } = I(), n = hstufe(), nx = HSTUFEN[n];
    if (!nx){ knoepfe(`<button class="kh-knopf" data-f="plan"><b>Fahrplan</b><small>Schiffe in die Länder am Meer und am Fluss</small></button>
      <button class="kh-knopf" data-f="werft"><b>Schiffe</b><small>${schiffe().length} von ${SCHIFFE.length}</small></button>
      <button class="kh-knopf" data-f="moewe"><b>Segelschiff «Möwe»</b><small>zu fernen Inseln</small></button>`, { plan: () => abflugtafel(true), werft: () => werft(), moewe: () => { if (window.KlassenHofReise){ schliessen(); KlassenHofReise.menu("hafen"); } } }); return; }
    const kost = Object.entries(nx.kosten).map(([k, v]) => `<span class="${(S.lager[k] || 0) < v ? "fehlt" : ""}"><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("");
    const fehlt = Object.entries(nx.kosten).find(([k, v]) => (S.lager[k] || 0) < v);
    knoepfe(`<div class="kh-flugstufe"><b>Schritt ${n + 1} von ${HSTUFEN.length}: ${E(nx.n)}</b><small>${E(nx.t)}</small><span class="kh-kost">${kost}</span></div>
      <button class="kh-knopf" data-f="bauen" ${fehlt ? `data-nein="Zu wenig ${E(sachName(fehlt[0]))}"` : ""}><b>Bauen</b><small>${nx.auf} Aufgaben</small></button>`,
      { bauen: k => { if (k.dataset.nein){ I().hinweis(I().erklaer(k.dataset.nein)); return; } hafenBauen(n); } });
  }
  function hafenBauen(n){
    const nx = HSTUFEN[n]; let geschafft = 0;
    const weiter = () => I().aufgabe(ok => { if (!F) return; if (!ok){ hinweis("Nochmals versuchen!"); return; } geschafft++;
      if (geschafft < nx.auf){ hinweis(`Gut! Noch ${nx.auf - geschafft} Aufgaben für «${nx.n}».`); return weiter(); }
      const { S, speichern, oben, log } = I(); if (hstufe() !== n) return hafenKnoepfe();
      if (Object.entries(nx.kosten).some(([k, v]) => (S.lager[k] || 0) < v)) return hinweis("Inzwischen fehlt etwas im Lager.");
      for (const [k, v] of Object.entries(nx.kosten)) S.lager[k] = Math.max(0, (S.lager[k] || 0) - v);
      S.hafen = { ...(S.hafen || {}), stufe: n + 1, [`s${n + 1}`]: S.ich }; S.rang[S.ich] = (S.rang[S.ich] || 0) + 8; S.xp += 40;
      log(S.ich, n + 1 === HSTUFEN.length ? "hat den Hafen eröffnet" : `hat am Hafen gebaut: ${nx.n}`);
      const z = FD().HAFEN.ZONEN[n + 1]; funken(z[0] + z[2] / 2, z[1] + z[3] / 2);
      hinweis(n + 1 === HSTUFEN.length ? "Der Hafen ist eröffnet! Jetzt fahren Schiffe in die Länder am Meer und am Fluss." : `Fertig: ${nx.n}!`);
      speichern(); oben(); lagerZeigen(); hafenKnoepfe(); });
    weiter();
  }
  /* Wegweiser im Dorf */
  function wegweiser(){
    I().menu("Wegweiser", `<p>Links geht es zum Flughafen. Unten rechts, am langen Schiffssteg beim Strand, liegt der Hafen.</p>`,
      [{ t: "Zum Flughafen", sub: offen() ? "offen" : `Baustufe ${stufe()} von ${STUFEN.length}`, go: () => { I().zu(); oeffnen(); } },
       { t: "Zum Hafen", sub: hafenOffen() ? "offen" : `Baustufe ${hstufe()} von ${HSTUFEN.length}`, go: () => { I().zu(); hafenOeffnen(); } }]);
  }

  /* ---------- Pilotenschule und Hangar ---------- */
  function pilotenschule(){
    const { menu, S } = I(), n = schein(S.ich);
    if (pilot(S.ich)){ const alle = Object.keys(S.piloten || {}).filter(pilot);
      menu("Pilotenschule", `<p>Du hast den Pilotenschein. Du darfst fliegen und andere mitnehmen.</p><p class="kh-klein">Piloten der Klasse: ${alle.map(nameZ).join(", ")}</p>`, []); return; }
    const sc = SCHULE[n];
    menu("Pilotenschule", `<p>Nur wer den Pilotenschein hat, darf ein Flugzeug fliegen. Mitfliegen geht auch ohne.</p>
      <div class="kh-flugstufe"><b>Schritt ${n + 1} von ${SCHULE.length}: ${sc.n}</b><small>${sc.t}</small></div>`,
      [{ t: `${sc.n} machen`, sub: `${sc.auf} Aufgaben`, go: () => lernen(n) }]);
  }
  function lernen(n){
    const sc = SCHULE[n]; let geschafft = 0;
    const weiter = () => I().aufgabe(ok => { if (!ok){ hinweis("Nochmals versuchen!"); return; } if (++geschafft < sc.auf){ hinweis(`Gut! Noch ${sc.auf - geschafft} Aufgaben.`); return weiter(); }
      const { S, speichern, log } = I(); S.piloten ||= {}; if ((S.piloten[S.ich] || 0) !== n) return pilotenschule();
      S.piloten[S.ich] = n + 1; S.xp += 20;
      if (pilot(S.ich)){ log(S.ich, "hat den Pilotenschein gemacht"); hinweis("Geschafft! Du hast den Pilotenschein."); if (F && F.cam) funken(F.ich.x, F.ich.y - 20); }
      else hinweis(`${sc.n} bestanden!`);
      speichern(); flughafenKnoepfe(); pilotenschule(); });
    weiter();
  }
  function hangar(){
    const { menu, S, symbolUrl } = I(), hat = flotte().map(f => f.id);
    menu("Hangar: Flugzeuge der Klasse", `<p>Schnellere Flugzeuge machen jede Reise kürzer. Sie gehören der ganzen Klasse.</p>`,
      FLIEGER.map(f => { const ok = hat.includes(f.id), fehlt = f.kosten && Object.entries(f.kosten).find(([k, v]) => (S.lager[k] || 0) < v);
        return { t: f.n, sub: ok ? `${f.plaetze} Plätze · ${f.tempo === 1 ? "normal schnell" : `${Math.round((1 - f.tempo) * 100)} % schneller`} · gehört der Klasse` : `${Math.round((1 - f.tempo) * 100)} % schneller · ${Object.entries(f.kosten).map(([k, v]) => `${v} ${sachName(k)}`).join(", ")} · ${f.auf} Aufgaben`,
          nein: ok ? "Dieses Flugzeug hat die Klasse schon" : fehlt && `Zu wenig ${sachName(fehlt[0])}`, go: () => kaufen(f) }; }), true);
  }
  function werft(){
    const { menu, S } = I(), hat = schiffe().map(f => f.id);
    menu("Werft: Schiffe der Klasse", `<p>Schnellere Schiffe machen jede Schiffsreise kürzer. Sie gehören der ganzen Klasse und liegen im Hafen.</p>`,
      SCHIFFE.map(f => { const ok = hat.includes(f.id), fehlt = f.kosten && Object.entries(f.kosten).find(([k, v]) => (S.lager[k] || 0) < v);
        return { t: f.n, sub: ok ? `${f.tempo === 1 ? "normal schnell" : `${Math.round((1 - f.tempo) * 100)} % schneller`} · gehört der Klasse` : `${Math.round((1 - f.tempo) * 100)} % schneller · ${Object.entries(f.kosten).map(([k, v]) => `${v} ${sachName(k)}`).join(", ")} · ${f.auf} Aufgaben`,
          nein: ok ? "Dieses Schiff hat die Klasse schon" : fehlt && `Zu wenig ${sachName(fehlt[0])}`, go: () => kaufen(f, "schiff") }; }), true);
  }
  function kaufen(f, art){
    if (art === "schiff"){ let geschafft = 0;
      const weiter = () => I().aufgabe(ok => { if (!ok){ hinweis("Nochmals versuchen!"); return; } if (++geschafft < f.auf){ hinweis(`Gut! Noch ${f.auf - geschafft} Aufgaben für ${f.n}.`); return weiter(); }
        const { S, speichern, oben, log } = I(), sl = (S.hafen ||= {}).schiffe ||= []; if (sl.includes(f.id)) return werft();
        if (Object.entries(f.kosten).some(([k, v]) => (S.lager[k] || 0) < v)) return hinweis("Es fehlen Waren.");
        for (const [k, v] of Object.entries(f.kosten)) S.lager[k] -= v; sl.push(f.id); S.rang[S.ich] = (S.rang[S.ich] || 0) + 10;
        log(S.ich, `hat für die Klasse gekauft: ${f.n}`); hinweis(`Neu im Hafen: ${f.n}!`); if (F && F.cam) funken(FD().HAFEN.HOT.werft[0] + 56, FD().HAFEN.HOT.werft[1] + 20);
        speichern(); oben(); lagerZeigen(); hafenKnoepfe(); });
      return weiter(); }
    let geschafft = 0;
    const weiter = () => I().aufgabe(ok => { if (!ok){ hinweis("Nochmals versuchen!"); return; } if (++geschafft < f.auf){ hinweis(`Gut! Noch ${f.auf - geschafft} Aufgaben für ${f.n}.`); return weiter(); }
      const { S, speichern, oben, log } = I(), fl = (S.flughafen ||= {}).flotte ||= []; if (fl.includes(f.id)) return hangar();
      if (Object.entries(f.kosten).some(([k, v]) => (S.lager[k] || 0) < v)) return hinweis("Es fehlen Waren.");
      for (const [k, v] of Object.entries(f.kosten)) S.lager[k] -= v; fl.push(f.id); S.rang[S.ich] = (S.rang[S.ich] || 0) + 10;
      log(S.ich, `hat für die Klasse gekauft: ${f.n}`); hinweis(`Neu im Hangar: ${f.n}!`); if (F && F.cam) funken(FD().HOT.hangar[0] + 56, FD().HOT.hangar[1] + 20);
      speichern(); oben(); lagerZeigen(); flughafenKnoepfe(); });
    weiter();
  }

  /* ---------- Unterwegs: Weltkarte mit Route ---------- */
  function reiseZeigen(neu){
    const r = meineReise(); if (!r) return; const L = LAND(r.k), s = stand(r);
    if (s.phase === "hin" && s.fertig){ r.phase = "da"; ankommen(L, r); }
    if (s.phase === "zurueck" && s.fertig){ return heimkommen(L, r); }
    if (r.phase === "da") return landZeigen(L, r);
    if (r.phase === "gate") return gateZeigen(L, r);
    const zu = r.phase === "hin";
    starte("weg", { titel: zu ? `Unterwegs ${nachLand(L)}` : "Auf dem Heimweg", w: B().KW, h: B().KH, malen: t => wegMalen(t, L, r) });
    lagerZeigen(); wegKnoepfe(L, r);
    if (neu) hinweis(r.mit === "schiff" ? "Leinen los! Das Schiff legt ab." : "Start frei! Das Flugzeug hebt ab.");
  }
  function wegKnoepfe(L, r){
    const s = stand(r), q = traeger(r), spar = Math.min(q.wind || 0, q.dauer * MAX_SPAREN), max = spar >= q.dauer * MAX_SPAREN - 1;
    knoepfe(`<span class="kh-ortguthaben">Noch ${zeitText(s.rest)}${spar ? ` · Rückenwind schon −${zeitText(spar)}` : ""}</span>
      <button class="kh-knopf" data-f="wind" ${max ? `data-nein="Mehr Rückenwind geht nicht"` : ""}><b>${r.mit === "schiff" ? "Bordaufgabe: Rückenwind fürs Segel" : "Bordaufgabe: Rückenwind"}</b><small>1 Aufgabe = −${zeitText(q.dauer * RUECKENWIND)}</small></button>`,
      { wind: k => { if (k.dataset.nein){ hinweis("Schneller geht es nicht mehr. Lehn dich zurück und schau aus dem Fenster."); return; }
        I().aufgabe(ok => { if (!F || !ok) return; const q = traeger(r); q.wind = (q.wind || 0) + q.dauer * RUECKENWIND; I().S.xp += 4; I().speichern(); hinweis("Rückenwind! Es geht schneller."); wegKnoepfe(L, r); }); } });
  }
  /* Weltkarte doppelt gross (512×232) auf 480×272, Route als Bogen, Flugzeug von oben */
  function wegMalen(t, L, r){
    const bb = B(), { R, K } = bb, g = F.g, s = stand(r), KW = bb.KW, KH = bb.KH, Wd = D().welt;
    if (s.fertig){ if (r.phase === "hin"){ r.phase = "da"; ankommen(L, r); return landZeigen(L, r); } return heimkommen(L, r); }
    const pk = (la, lo) => [(lo + 180) / 360 * Wd.w * 2, (Wd.la0 - la) / (Wd.la0 - Wd.la1) * Wd.h * 2];
    const A0 = pk(47.46, 8.55), B0 = pk(L.la, L.lo), ox = Math.round(Math.max(KW - Wd.w * 2, Math.min(0, KW / 2 - (A0[0] + B0[0]) / 2))), oy = 24;
    const [ax, ay] = [A0[0] + ox, A0[1] + oy], [bx, by] = [B0[0] + ox, B0[1] + oy];
    R(g, 0, 0, KW, KH, "#1a4280"); g.drawImage(bb.welt(Wd), ox, oy, Wd.w * 2, Wd.h * 2);
    /* Tag/Nacht-Schatten wandert langsam über die Erde */
    g.save(); g.globalAlpha = .18; const nx = ((t / 400) % (KW + 200)) - 100; for (let k = 0; k < 6; k++) R(g, Math.round(nx + k * 8), oy, 8, Wd.h * 2, "#000"); g.restore();
    const hin = r.phase === "hin", [x0, y0, x1, y1] = hin ? [ax, ay, bx, by] : [bx, by, ax, ay];
    const bogen = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * Math.min(48, Math.hypot(x1 - x0, y1 - y0) * .25)];
    for (let k = 0; k <= 120; k++){ const [px, py] = bogen(k / 120); if (k % 3 < 2) R(g, Math.round(px), Math.round(py), 2, 2, k / 120 < s.p ? "#f0c040" : "rgba(255,255,255,.7)"); }
    for (const [px, py, c] of [[ax, ay, "#d83a2e"], [bx, by, "#f0c040"]]){ R(g, px - 3, py - 3, 7, 7, K); R(g, px - 2, py - 2, 5, 5, c); R(g, px - 2, py - 2, 2, 2, "#ffffff"); }
    const fahne = (fl, x, y) => { R(g, x, y - 26, 1, 26, "#e8e8ec"); R(g, x + 1, y - 27, 26, 20, K); g.drawImage(fl, x + 2, y - 26 + Math.round(Math.sin(t / 500 + x)), 24, 18); };
    fahne(bb.flagge(D().schweiz), Math.round(ax), Math.round(ay) - 3); fahne(bb.flagge(L), Math.round(bx), Math.round(by) - 3);
    const [px, py] = bogen(s.p), [qx, qy] = bogen(Math.min(1, s.p + .01)), hoch = Math.sin(s.p * Math.PI);
    if (r.mit === "schiff") bb.schiff(g, px - 15, py - 8, t, true); else bb.flugzeugZeichnen(g, px, py, Math.atan2(qy - py, qx - px), .3 + hoch * .5, FZ(r.fz).farbe);
    /* Kabinenfenster unten rechts */
    const fx = KW - 96, fy = KH - 70; R(g, fx - 3, fy - 3, 90, 64, K); R(g, fx - 2, fy - 2, 88, 62, "#c8ccd4"); R(g, fx, fy, 84, 58, r.mit === "schiff" ? "#a8d8f8" : "#7ab8ec");
    g.save(); g.beginPath(); g.rect(fx, fy, 84, 58); g.clip();
    if (r.mit === "schiff"){ R(g, fx, fy + 34, 84, 24, "#3a7ad0"); for (let k = 0; k < 9; k++) R(g, fx + 84 - ((k * 17 + t / 20) % 90), fy + 38 + (k % 4) * 5, 6, 1, "#a8d0f8"); }
    else { R(g, fx, fy + 44, 84, 14, "#f0f4f8"); for (let k = 0; k < 6; k++){ const wx = fx + 100 - ((k * 31 + t / 25) % 130); bb.oval(g, Math.round(wx), fy + 46 + (k % 3) * 3, 14, 4, "#ffffff"); }
      for (let k = 0; k < 3; k++){ const wx = fx + 110 - ((k * 47 + t / 60) % 140); bb.oval(g, Math.round(wx), fy + 12 + k * 8, 10, 3, "rgba(255,255,255,.85)"); }
      R(g, fx + 30, fy + 26, 54, 6, "#d8d8de"); R(g, fx + 30, fy + 26, 54, 1, "#ffffff"); R(g, fx + 78, fy + 18, 6, 9, FZ(r.fz).farbe); }
    g.restore(); R(g, fx - 2, fy + 28, 2, 4, "#8a8a94");
    /* Kopfzeile wie eine Anzeige in der Kabine */
    R(g, 0, 0, KW, 20, "#1a1a22"); R(g, 0, 20, KW, 1, "#3a3a44");
    bb.text(g, `NOCH ${Math.ceil(s.rest / 60000)} MIN`, 8, 8, "#f0c040"); bb.text(g, hin ? `ZÜRICH - ${L.stadt.toUpperCase()}` : `${L.stadt.toUpperCase()} - ZÜRICH`, 120, 8, "#f8f0dc");
    if (r.mit !== "schiff") bb.text(g, FZ(r.fz).n.replace(/«|»/g, "").toUpperCase().split(" ").slice(-1)[0], KW - 60, 8, "#7ad86a");
    R(g, 8, 15, 100, 2, "#3a3a44"); R(g, 8, 15, Math.round(100 * s.p), 2, "#f0c040");
    const sp = F.b.querySelector(".kh-ortguthaben"), q = traeger(r); if (sp && Math.floor(t / 1000) !== F.sek){ F.sek = Math.floor(t / 1000); const spar = Math.min(q.wind || 0, q.dauer * MAX_SPAREN); sp.textContent = `Noch ${zeitText(s.rest)}${spar ? ` · Rückenwind schon −${zeitText(spar)}` : ""}`; }
    if (t - F.t0 > 4000) hinweis("");
  }
  function ankommen(L, r){
    const { S, speichern, log } = I(), V = laender(), v = V[L.k] ||= { n: 0 };
    if (!v.wer){ v.wer = S.ich; S.xp += 60; log(S.ich, `ist als Erstes aus der Klasse ${inLand(L)} gelandet`); r.erst = 1; }
    else log(S.ich, `ist ${inLand(L)} angekommen`);
    v.n = (v.n || 0) + 1; r.tun = {}; speichern();
  }
  function heimkommen(L, r){
    const { S, speichern, oben, hinweis: dorfHinweis } = I(); delete fluege()[S.ich]; speichern(); oben(); schliessen();
    dorfHinweis(`Willkommen zurück in Sonnweid! Die Reise ${nachLand(L)} ist zu Ende.`, true);
  }

  /* ---------- Im Land ---------- */
  /* Pipo 19.12.: Länder auch von oben, mit Bauplätzen. Die Figur läuft zu dem, was man antippt. */
  const BAU_EXTRA = {
    markt: { n: "Marktstand", t: "Hier verkauft man Sachen aus dem Land.", auf: 3, plus: .3, k: L => ({ bretter: Math.round(30 * (1 + L.km / 10000)), seil: 4, taler: Math.round(40 * (1 + L.km / 10000)) }) },
    brunnen: { n: "Brunnen", t: "Frisches Wasser für alle auf dem Platz.", auf: 3, plus: .2, k: L => ({ stein: Math.round(60 * (1 + L.km / 10000)), eisen: 6 }) }
  };
  const HAEUSER = 5;
  function landZeigen(L, r){
    const bb = B(), [lx, ly] = bb.LK.landen, ich = { x: lx + 26, y: ly + 4, zx: lx + 34, zy: ly + 4, ziel: null };
    karteStarten("land", `${L.name}: ${L.stadt}`, { L, r, ich,
      vorher: () => { const q = fluege()[I().S.ich]; if (!q || q.phase !== "da"){ if (q) reiseZeigen(true); else schliessen(); return false; } },
      leute: t => { const { S, kind } = I(), aus = (I().leute().find(l => l.ich) || {}).aus;
        return Object.entries(S.flug || {}).filter(([n, q]) => q && n !== S.ich && q.k === L.k && q.phase === "da").slice(0, 6).map(([n], i) => ({ x: 74 + i * 14 + Math.round(Math.sin(t / 1500 + i) * 3), y: 166 + (i % 2) * 6, bild: kind(Math.floor(t / 700 + i) % 3 === 0 ? 1 : 0, (S.figur || {})[n] || aus, false) })); },
      welt: { KW: bb.LW, KH: bb.KH, malen: (g, t, leute) => { bb.landKarte(g, L, laender()[L.k] || {}, t, { mit: r.mit, farbe: FZ(r.fz).farbe, tun: r.tun, andere: leute }); return 0; } } });
    F.karteTipp = (x, y) => landTippen(L, r, x, y);
    lagerZeigen(); landKnoepfe(L, r);
    hinweis(r.erst ? `Du bist das erste Kind aus der Klasse ${inLand(L)}! Dein Name steht jetzt auf dem Schild.` : `Willkommen ${inLand(L)}! Tippe auf die gelben Kreise und die Bauplätze.`); r.erst = 0;
  }
  function kosten(L, i){ const f = 1 + i * .5 + L.km / 12000; return { holz: Math.round(30 * f), stein: Math.round(20 * f), bretter: Math.round(12 * f) }; }
  const WZ_KOSTEN = L => { const f = 1 + L.km / 8000; return { stein: Math.round(120 * f), eisen: Math.round(16 * f), glaswaren: Math.round(8 * f), taler: Math.round(150 * f) }; };
  const kostHtml = k => `<span class="kh-kost">${Object.entries(k).map(([a, b]) => `<span class="${(I().S.lager[a] || 0) < b ? "fehlt" : ""}"><img src="${I().symbolUrl(a)}" alt="">${b}</span>`).join("")}</span>`;
  const fehltW = k => { const f = Object.entries(k).find(([a, b]) => (I().S.lager[a] || 0) < b); return f ? `Zu wenig ${sachName(f[0])}` : ""; };
  /* Was man auf einem Bauplatz bauen kann: { n, t, k, auf, schon } */
  function bauInfo(L, was){
    const v = laender()[L.k] || {}, h = v.h || 0;
    if (was === "haus") return { n: L.haus[0], t: `Traditionelles Haus, ${h} von ${HAEUSER} gebaut.`, k: kosten(L, h), auf: 3, schon: h >= HAEUSER && `Hier stehen schon ${HAEUSER} Häuser` };
    if (was === "wz") return { n: L.wz[0], t: v.wz ? `Gebaut von ${v.wzv || "?"}.` : "Die grosse Sehenswürdigkeit des Landes.", k: WZ_KOSTEN(L), auf: 6, schon: v.wz && `Schon gebaut von ${v.wzv || "?"}` };
    const b = BAU_EXTRA[was]; return { n: b.n, t: v[was] ? `Gebaut von ${v[was + "v"] || "?"}.` : b.t, k: b.k(L), auf: b.auf, schon: v[was] && `Schon gebaut von ${v[was + "v"] || "?"}` };
  }
  function landKnoepfe(L, r, wissen, nur){
    const tun = r.tun || {}, karte = wissen != null ? `<div class="kh-wkarte"><b>Wissen</b>${E(L.wissen[wissen])}</div>` : "";
    const offenTun = L.tun.filter((_, i) => !tun[i]), was = nur ? [nur] : [];
    const bauK = w => { const b = bauInfo(L, w), nein = b.schon || fehltW(b.k);
      return `<button class="kh-knopf" data-f="b_${w}" ${nein ? `data-nein="${E(nein)}"` : ""}><b>${E(b.schon ? b.n : b.n + " bauen")}</b><small>${E(b.schon ? b.schon : `${b.auf} Aufgaben`)}</small>${b.schon ? "" : kostHtml(b.k)}</button>`; };
    knoepfe(`${karte}${wissen == null && !nur ? `<span class="kh-ortguthaben kh-tunliste">${offenTun.length ? `Gelbe Kreise: ${offenTun.map(E).join(" · ")}` : "Alles erledigt! Baue etwas oder fliege heim."}</span>` : ""}
      ${was.map(bauK).join("")}${nur ? `<button class="kh-knopf" data-f="weg"><b>Später</b></button>` : `<button class="kh-knopf" data-f="frage" ${tun.frage ? `data-nein="Schon beantwortet"` : ""}><b>Wissensfrage</b><small>+${lohn(L) * 2} Taler</small></button>
      <button class="kh-knopf kh-heim" data-f="heim" ${heimNein(L, r) ? `data-nein="${E(heimNein(L, r))}"` : ""}><b>${r.mit === "schiff" ? "Heimfahren" : "Heimfliegen"}</b><small>${heimNein(L, r) ? "mit deiner Pilotin / deinem Piloten" : zeitText(dauer(L, r.mit, r.fz))}</small></button>`}`, {
      b_haus: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "haus"),
      b_wz: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "wz"),
      b_markt: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "markt"),
      b_brunnen: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "brunnen"),
      weg: () => landKnoepfe(L, r),
      frage: k => k.dataset.nein ? hinweis("Diese Frage hast du schon beantwortet.") : frage(L, r),
      heim: k => k.dataset.nein ? hinweis(k.dataset.nein) : heimreise(L, r)
    });
  }
  function bauLand(L, r, was){
    const b0 = bauInfo(L, was), n = b0.auf, k = b0.k; let ok = 0;
    const weiter = () => I().aufgabe(g => { if (!F) return; if (!g) return hinweis("Nochmals!"); ok++; if (ok < n){ hinweis(`Gut! Noch ${n - ok} Aufgaben.`); return weiter(); }
      const { S, speichern, oben, log } = I(), v = laender()[L.k] ||= { n: 1 }, LK = B().LK;
      if (bauInfo(L, was).schon) return landKnoepfe(L, r);
      if (Object.entries(k).some(([a, b]) => (S.lager[a] || 0) < b)) return hinweis("Inzwischen fehlt etwas im Lager.");
      for (const [a, b] of Object.entries(k)) S.lager[a] -= b;
      if (was === "haus"){ v.h = (v.h || 0) + 1; (v.hv ||= []).push(S.ich); log(S.ich, `hat ${inLand(L)} ein ${L.haus[0]} gebaut`); const [hx, hy] = LK.haus[v.h - 1]; funken(hx + 16, hy - 30); }
      else if (was === "wz"){ v.wz = 1; v.wzv = S.ich; log(S.ich, `hat ${inLand(L)} «${L.wz[0]}» aufgebaut`); funken(LK.wz[0], LK.wz[1] - 90, "#f8f8f8"); }
      else { v[was] = 1; v[was + "v"] = S.ich; log(S.ich, `hat ${inLand(L)} einen ${BAU_EXTRA[was].n} gebaut`); funken(LK[was][0], LK[was][1] - 20); }
      S.rang[S.ich] = (S.rang[S.ich] || 0) + (was === "wz" ? 12 : 4); S.xp += was === "wz" ? 80 : 25;
      hinweis(was === "wz" ? `«${L.wz[0]}» steht! Jetzt verdient man hier noch mehr.` : "Fertig gebaut! Jetzt verdient man hier mehr."); speichern(); oben(); lagerZeigen(); landKnoepfe(L, r); });
    weiter();
  }
  function landTippen(L, r, x, y){
    if (F.warte) return; const bb = B(), LK = bb.LK, H = bb.LK_HIT, v = laender()[L.k] || {}, tun = r.tun ||= {}, ich = F.ich;
    const hin = (zx, zy, dann) => { ich.zx = Math.max(8, Math.min(bb.LW - 8, zx)); ich.zy = Math.max(14, Math.min(222, zy)); ich.ziel = dann || null; };
    const j = LK.tun.findIndex(([px, py], i) => !tun[i] && Math.hypot(px - x, py - 8 - y) < 14);
    if (j >= 0) return hin(LK.tun[j][0] - 12, LK.tun[j][1], () => tunMachen(L, r, j));
    const zeig = was => () => { const b = bauInfo(L, was); hinweis(`${b.n}: ${b.t}`); landKnoepfe(L, r, null, was); };
    for (let i = 0; i < HAEUSER; i++) if (drin(x, y, H.haus(i))){ const [hx, hy] = LK.haus[i]; return hin(hx + 16, hy + 10, i <= (v.h || 0) ? zeig("haus") : () => hinweis("Zuerst das Haus daneben bauen.")); }
    for (const w of ["markt", "brunnen", "wz"]) if (drin(x, y, H[w])) return hin(w === "wz" ? LK.wz[0] - 60 : LK[w][0], (w === "wz" ? LK.wz[1] : LK[w][1]) + 10, zeig(w));
    hin(x, y);
  }
  function tunMachen(L, r, j){
    if (!F || F.warte) return; F.warte = 1; const tun = r.tun ||= {}, [px, py] = B().LK.tun[j];
    I().aufgabe(ok => { if (!F) return; F.warte = 0; if (!ok) return hinweis("Nochmals versuchen!");
      const { S, speichern, oben, log } = I(), l = lohn(L); tun[j] = 1; S.lager.taler = (S.lager.taler || 0) + l; S.xp += 8; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
      funken(px, py - 14); hinweis(`${L.tun[j]}: +${l} Taler`); if (Object.keys(tun).filter(k => k !== "frage").length === 3) log(S.ich, `hat ${inLand(L)} viel erlebt`);
      speichern(); oben(); lagerZeigen(); landKnoepfe(L, r, j); });
  }
  function frage(L, r){
    const [f, opts] = L.frage, ord = opts.map((o, i) => [o, i]).sort((a, b) => ((a[0].length * 7 + L.k.charCodeAt(0)) % 5) - ((b[0].length * 7 + L.k.charCodeAt(0)) % 5));
    knoepfe(`<div class="kh-wkarte gross"><b>Wissensfrage</b>${E(f)}</div>${ord.map(([o, i]) => `<button class="kh-knopf" data-f="a${i}"><b>${E(o)}</b></button>`).join("")}`,
      Object.fromEntries(ord.map(([, i]) => [`a${i}`, () => { const { S, speichern, oben } = I(); (r.tun ||= {}).frage = 1;
        if (i === 0){ S.lager.taler = (S.lager.taler || 0) + lohn(L) * 2; S.xp += 15; hinweis(`Richtig! +${lohn(L) * 2} Taler`); } else hinweis(`Leider falsch. Richtig ist: ${opts[0]}.`);
        speichern(); oben(); lagerZeigen(); landKnoepfe(L, r); }])));
  }
  /* Ohne Pilotenschein fliegt man mit der eigenen Pilotin zurück. Ist sie nicht mehr da, holt die Fluglehrerin einen ab. */
  function heimNein(L, r){
    const ich = I().S.ich; if (r.mit !== "flug" || pilot(ich) || !r.pilot || r.pilot === ich) return "";
    const q = fluege()[r.pilot]; return q && q.k === L.k && q.phase === "da" ? `Du fliegst mit ${I().nameZeig ? I().nameZeig(r.pilot) : r.pilot} zurück, sobald sie oder er heimfliegt.` : "";
  }
  function heimreise(L, r){
    const { S, speichern, log } = I(), leute = r.mit === "flug" ? mitreisende(S.ich, "da").filter(n => fluege()[n].k === L.k) : [];
    r.phase = "zurueck"; r.ab = I().jetzt(); r.wind = 0; r.dauer = dauer(L, r.mit, r.fz); r.pilot = r.mit === "flug" ? S.ich : undefined;
    for (const n of leute) Object.assign(fluege()[n], { phase: "zurueck", ab: r.ab, wind: 0, dauer: r.dauer, pilot: S.ich });
    speichern(); log(S.ich, `${r.mit === "schiff" ? "fährt" : "fliegt"} von ${L.stadt} nach Hause${leute.length ? ` mit ${leute.length} Mitreisenden` : ""}`);
    reiseZeigen(true);
  }


  /* ---------- Reisebuch ---------- */
  function reisebuch(){
    const { menu } = I(), V = laender(), da = D().laender.filter(L => V[L.k] && V[L.k].wer).length;
    menu("Reisebuch der Klasse", `<p>Besucht: <b>${da} von ${D().laender.length}</b> Ländern.</p><div class="kh-wbuch">${D().laender.map(L => { const v = V[L.k];
      return `<div class="kh-wseite${v ? "" : " zu"}"><img src="${flaggeUrl(L)}" alt=""><div><b>${E(L.name)}</b>${v ? `<small>Zuerst hier: ${E(v.wer || "?")} · ${v.n || 1} Mal besucht · ${v.h || 0} Häuser${v.wz ? ` · ${E(L.wz[0])}` : ""}</small><ul>${L.wissen.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<small>Noch nicht besucht.</small>`}</div></div>`; }).join("")}</div>`, [], true);
  }

  /* Beim Öffnen des Spiels: wer unterwegs ist, landet direkt in der Reise */
  function einhaengen(){
    const K = window.KlassenHof; if (!K || !K.open) return setTimeout(einhaengen, 50);
    const alt = K.open; K.open = function(...a){ const x = alt.apply(this, a); setTimeout(() => { try { const r = meineReise(); if (r && r.phase !== "fertig") reiseZeigen(); } catch (e){ console.error(e); } }, 900); return x; };
  }
  einhaengen();

  window.KlassenHofFlughafen = { hafenOeffnen, HSTUFEN, SCHIFFE, werft, pilotenschule, hangar, FLIEGER, zeichnen, klick, oeffnen, STUFEN, abflugtafel, bordkarte: k => bordkarte(LAND(k)), _F: () => F, _land: k => LAND(k), _dauer: dauer, _stand: stand, _reise: reiseZeigen };
})();
