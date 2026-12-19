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
  const W = 256, H = 144, TOR_X = -28, TOR_Y = 22, FLUG_LV = 8, TEMPO = 10, SCHIFF_MAL = 3;
  const RUECKENWIND = .06, MAX_SPAREN = 2 / 3;   /* jede Bordaufgabe spart 6 % der Reise, höchstens zwei Drittel */
  const sachName = k => ((window.HofDaten.SACHEN || {})[k] || { name: k }).name;

  /* ---------- Baustufen des Flughafens ---------- */
  const STUFEN = [
    { n: "Bauplatz vorbereiten", t: "Bäume fällen, Steine wegräumen und einen Bauzaun stellen.", kosten: { holz: 40, stein: 20 }, auf: 2 },
    { n: "Piste bauen", t: "Eine lange, gerade Piste aus Stein mit Lichtern am Rand.", kosten: { stein: 120, eisen: 6 }, auf: 3 },
    { n: "Kontrollturm bauen", t: "Vom Turm aus sehen die Fluglotsen alle Flugzeuge.", kosten: { stein: 60, glaswaren: 6, eisen: 10 }, auf: 3 },
    { n: "Terminal bauen", t: "Hier warten die Reisenden und geben ihr Gepäck ab.", kosten: { bretter: 60, glaswaren: 10, ziegel: 30 }, auf: 4 },
    { n: "Hangar und Flugzeug", t: "Die Klasse baut ihr eigenes Flugzeug «Sonnweid».", kosten: { eisen: 30, werkzeug: 8, seil: 6 }, auf: 4 },
    { n: "Abflugtafel und Eröffnung", t: "Gepäckband, Tafel mit allen Ländern und ein grosses Eröffnungsfest.", kosten: { werkzeug: 6, glaswaren: 6, taler: 100 }, auf: 5 }
  ];
  const stufe = () => (I().S.flughafen || {}).stufe || 0;
  const offen = () => stufe() >= STUFEN.length;
  const laender = () => { const S = I().S; return S.laender ||= {}; };
  const fluege = () => { const S = I().S; return S.flug ||= {}; };
  const meineReise = () => { const { S } = I(); const r = (S.flug || {})[S.ich]; return r && LAND(r.k) ? r : null; };
  const LAND = k => D().laender.find(l => l.k === k);
  const hafenDa = () => Object.values(I().S.bau || {}).some(b => b.id === "hafen" && b.fertig);

  /* Flugzeit im Spiel (ms), Preis, Lohn */
  const dauer = (L, mit) => Math.round(L.min / TEMPO * 60000 * (mit === "schiff" ? SCHIFF_MAL : 1));
  const preis = L => Math.round(10 + L.km / 160);
  const proviant = L => 1 + Math.round(L.km / 1500);
  const lohn = L => { const v = laender()[L.k] || {}; return Math.round((6 + L.km / 600) * (1 + .25 * (v.h || 0) + (v.wz ? .5 : 0))); };
  const zeitText = ms => { ms = Math.max(0, ms); const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} Std. ${m % 60 ? (m % 60) + " Min." : ""}`.trim() : m + " Min."; };
  const imLand = L => /^[AEIOUÄÖÜ]/.test(L.name) ? "in " : "in ";
  const nachLand = L => ({ USA: "in die USA", Niederlande: "in die Niederlande", Malediven: "auf die Malediven", "Vereinigte Arabische Emirate": "in die Vereinigten Arabischen Emirate", Schweiz: "in die Schweiz", Türkei: "in die Türkei", Tschechien: "nach Tschechien" })[L.name] || "nach " + L.name;
  const inLand = L => ({ USA: "in den USA", Niederlande: "in den Niederlanden", Malediven: "auf den Malediven", "Vereinigte Arabische Emirate": "in den Vereinigten Arabischen Emiraten", Türkei: "in der Türkei" })[L.name] || imLand(L) + L.name;

  /* Zustand einer Reise: hin / da / zurueck / fertig */
  function stand(r){
    if (!r) return null; const t = I().jetzt(), lang = r.dauer, spar = Math.min(r.wind || 0, lang * MAX_SPAREN);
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
    const { T, S } = I(); if (!S) return; const st = stufe(), x = TOR_X * T + 12, y = (TOR_Y + 1) * T;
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
    if ((x === TOR_X || x === TOR_X + 1) && y >= TOR_Y - 4 && y <= TOR_Y + 2){ oeffnen(); return true; }
    return false;
  }

  /* ---------- Fenster «Flughafen» ---------- */
  let F = null;
  function box(titel, cls){
    const b = document.createElement("div"); b.className = "kh-ort kh-flug " + (cls || "");
    b.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-f="zu">‹ Zurück ins Dorf</button><b>${E(titel)}</b><span class="kh-ortlager"></span></div>
      <div class="kh-ortbild"><canvas width="${W}" height="${H}"></canvas><div class="kh-orthinweis" hidden></div></div><div class="kh-ortsterne kh-flugknoepfe"></div>`;
    I().ov().querySelector(".kh-welt").appendChild(b);
    const cv = b.querySelector("canvas"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    return { b, cv, g };
  }
  function schliessen(){ if (!F) return; cancelAnimationFrame(F.raf); F.b.remove(); F = null; document.body.classList.remove("kh-flug-offen"); I().oben(); }
  function starte(art, extra){
    schliessen(); I().zu();
    const titel = art === "hafen" ? "Flughafen Sonnweid" : extra.titel;
    const o = box(titel, art); F = { art, ...o, ...extra, t0: performance.now(), teile: [], raf: 0 };
    document.body.classList.add("kh-flug-offen");   /* app.js lädt nicht neu, solange ein Spiel offen ist */
    o.b.addEventListener("click", e => { const k = e.target.closest("button"); if (!k || !F) return; const a = k.dataset.f;
      if (a === "zu") schliessen(); else if (F.knopf && F.knopf[a]) F.knopf[a](k); });
    o.cv.addEventListener("pointerup", e => { if (!F || !F.tippen) return; const rc = o.cv.getBoundingClientRect(); F.tippen((e.clientX - rc.left) / rc.width * W, (e.clientY - rc.top) / rc.height * H); });
    const loop = t => { if (!F) return; try { F.malen(t); teilchen(); } catch (err){ console.error(err); } F.raf = requestAnimationFrame(loop); };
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
  function flughafenZeigen(){
    starte("hafen", { malen: t => { B().flughafen(F.g, stufe(), t, []); } });
    lagerZeigen(); flughafenKnoepfe();
    hinweis(offen() ? "Der Flughafen ist offen! Wohin fliegst du?" : `Baustufe ${stufe()} von ${STUFEN.length}`);
  }
  function flughafenKnoepfe(){
    const { S, symbolUrl } = I(), n = stufe(), nx = STUFEN[n];
    if (!nx){ knoepfe(`<button class="kh-knopf" data-f="tafel"><b>Zur Abflugtafel</b><small>40 Länder</small></button><button class="kh-knopf" data-f="buch"><b>Reisebuch</b><small>wer war wo zuerst</small></button>`, { tafel: abflugtafel, buch: reisebuch }); return; }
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
      funken(128, 90); hinweis(n + 1 === STUFEN.length ? "Der Flughafen ist eröffnet! Jetzt kann die Klasse in 40 Länder fliegen." : `Fertig: ${nx.n}!`);
      url.tor = null; speichern(); oben(); lagerZeigen(); flughafenKnoepfe(); });
    weiter();
  }

  /* ---------- Abflugtafel ---------- */
  const KONT = ["Europa", "Afrika", "Asien", "Amerika", "Ozeanien"];
  let tafelKont = "Europa";
  function abflugtafel(){
    const { menu, S } = I(), V = laender(), unterwegs = Object.entries(S.flug || {}).filter(([, r]) => r && r.phase !== "fertig" && LAND(r.k));
    const karte = L => { const v = V[L.k];
      return `<button class="kh-flugland" data-land="${L.k}"><img class="fl" src="${flaggeUrl(L)}" alt=""><img class="um" src="${umrissUrl(L)}" alt=""><b>${E(L.name)}</b><small>${E(L.stadt)} · ${zeitText(dauer(L))}</small><i>${v && v.wer ? `Zuerst hier: ${E(v.wer)}` : "Noch niemand war hier"}</i></button>`; };
    const reiter = KONT.map(k => `<button data-kont="${k}" class="${k === tafelKont ? "an" : ""}">${k}</button>`).join("");
    const liste = D().laender.filter(L => L.kont.startsWith(tafelKont) || (tafelKont === "Europa" && L.kont.includes("Europa")));
    menu("Abflugtafel", `${unterwegs.length ? `<p class="kh-klein">Gerade unterwegs: ${unterwegs.map(([n, r]) => `${E(I().nameZeig ? I().nameZeig(n) : n)} ${r.phase === "da" ? inLand(LAND(r.k)) : r.phase === "hin" ? nachLand(LAND(r.k)) : "auf dem Heimweg"}`).join(", ")}</p>` : ""}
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
      <div class="kh-warnung"><b>Achtung, lange Reise!</b> Der Flug dauert <b>${zeitText(d)}</b> hin und <b>${zeitText(d)}</b> zurück. So lange bist du nicht im Dorf.
      Mit Bordaufgaben gibt es Rückenwind, dann geht es schneller. Du darfst das Spiel auch schliessen: das Flugzeug fliegt weiter.</div>`,
      [{ t: "Fliegen", sub: `Ticket ${pr} Taler`, nein: (S.lager.taler || 0) < pr && `Zu wenig Taler: ${pr} nötig`, go: () => abreisen(L, "flug") },
       { t: fluss ? `Mit dem Flussschiff (${L.wasser})` : "Mit dem Schiff", sub: `${zeitText(ds)} · ${pv} Proviant`, nein: !schiffOk ? "Dafür braucht ihr den Hafen" : (S.lager.proviant || 0) < pv && `Zu wenig Proviant: ${pv} nötig`, go: () => abreisen(L, "schiff") },
       { t: "Zurück zur Tafel", go: abflugtafel }]);
  }
  function abreisen(L, mit){
    const { S, speichern, oben, log } = I();
    if (mit === "flug"){ const p = preis(L); if ((S.lager.taler || 0) < p) return; S.lager.taler -= p; }
    else { const p = proviant(L); if ((S.lager.proviant || 0) < p) return; S.lager.proviant -= p; }
    fluege()[S.ich] = { k: L.k, mit, phase: "hin", ab: I().jetzt(), dauer: dauer(L, mit), wind: 0 };
    log(S.ich, `ist ${mit === "schiff" ? "mit dem Schiff" : "mit dem Flugzeug"} ${nachLand(L)} aufgebrochen`);
    speichern(); oben(); reiseZeigen(true);
  }

  /* ---------- Unterwegs: Weltkarte mit Route ---------- */
  function punkt(la, lo){ const Wd = D().welt; return [(lo + 180) / 360 * W, (Wd.la0 - la) / (Wd.la0 - Wd.la1) * 116 + 14]; }
  function reiseZeigen(neu){
    const r = meineReise(); if (!r) return; const L = LAND(r.k), s = stand(r);
    if (s.phase === "hin" && s.fertig){ r.phase = "da"; ankommen(L, r); }
    if (s.phase === "zurueck" && s.fertig){ return heimkommen(L, r); }
    if (r.phase === "da") return landZeigen(L, r);
    const zu = r.phase === "hin";
    starte("weg", { titel: zu ? `Unterwegs ${nachLand(L)}` : "Auf dem Heimweg", malen: t => wegMalen(t, L, r) });
    lagerZeigen(); wegKnoepfe(L, r);
    if (neu) hinweis(r.mit === "schiff" ? "Leinen los! Das Schiff legt ab." : "Start frei! Das Flugzeug hebt ab.");
  }
  function wegKnoepfe(L, r){
    const s = stand(r), spar = Math.min(r.wind || 0, r.dauer * MAX_SPAREN), max = spar >= r.dauer * MAX_SPAREN - 1;
    knoepfe(`<span class="kh-ortguthaben">Noch ${zeitText(s.rest)}${spar ? ` · Rückenwind schon −${zeitText(spar)}` : ""}</span>
      <button class="kh-knopf" data-f="wind" ${max ? `data-nein="Mehr Rückenwind geht nicht"` : ""}><b>${r.mit === "schiff" ? "Bordaufgabe: Rückenwind fürs Segel" : "Bordaufgabe: Rückenwind"}</b><small>1 Aufgabe = −${zeitText(r.dauer * RUECKENWIND)}</small></button>`,
      { wind: k => { if (k.dataset.nein){ hinweis("Schneller geht es nicht mehr. Lehn dich zurück und schau aus dem Fenster."); return; }
        I().aufgabe(ok => { if (!F || !ok) return; r.wind = (r.wind || 0) + r.dauer * RUECKENWIND; I().S.xp += 4; I().speichern(); hinweis("Rückenwind! Es geht schneller."); wegKnoepfe(L, r); }); } });
  }
  function wegMalen(t, L, r){
    const { R } = B(), g = F.g, s = stand(r);
    if (s.fertig){ if (r.phase === "hin"){ r.phase = "da"; ankommen(L, r); return landZeigen(L, r); } return heimkommen(L, r); }
    R(g, 0, 0, W, H, "#1e3a6a"); g.drawImage(B().welt(D().welt), 0, 14, W, 116);
    const [ax, ay] = punkt(47.46, 8.55), [bx, by] = punkt(L.la, L.lo), hin = r.phase === "hin", [x0, y0, x1, y1] = hin ? [ax, ay, bx, by] : [bx, by, ax, ay];
    const bogen = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * Math.min(24, Math.hypot(x1 - x0, y1 - y0) * .25)];
    for (let k = 0; k <= 60; k++){ const [px, py] = bogen(k / 60); if (k % 2) R(g, px, py, 1, 1, k / 60 < s.p ? "#f0c040" : "#f8f8f8"); }
    for (const [px, py, c] of [[ax, ay, "#d83a2e"], [bx, by, "#f0c040"]]){ R(g, px - 2, py - 2, 5, 5, B().K); R(g, px - 1, py - 1, 3, 3, c); }
    g.drawImage(B().flagge(D().schweiz), Math.round(ax) - 8, Math.round(ay) - 16, 16, 12); g.drawImage(B().flagge(L), Math.round(bx) - 8, Math.round(by) - 16, 16, 12);
    const [px, py] = bogen(s.p), [qx, qy] = bogen(Math.min(1, s.p + .01));
    if (r.mit === "schiff"){ B().schiff(g, px - 15, py - 8, t, true); } else B().flugzeugOben(g, px, py, Math.atan2(qy - py, qx - px));
    /* Kabinenfenster unten rechts */
    R(g, 196, 104, 56, 36, B().K); R(g, 198, 106, 52, 32, r.mit === "schiff" ? "#a8d8f8" : "#8ac8f0"); g.save(); g.beginPath(); g.rect(198, 106, 52, 32); g.clip(); for (let k = 0; k < 4; k++){ const wx = 250 - ((k * 23 + t / 30) % 80); B().oval(g, wx, 114 + k * 4, 8, 2, "#ffffff"); } if (r.mit === "schiff"){ R(g, 198, 124, 52, 14, "#3a7ad0"); for (let k = 0; k < 5; k++) R(g, 250 - ((k * 13 + t / 20) % 56), 127 + (k % 3) * 3, 4, 1, "#a8d0f8"); } g.restore();
    R(g, 196, 104, 56, 2, "#3a3a44");
    R(g, 0, 0, W, 13, "rgba(43,29,20,.85)"); B().text(g, `NOCH ${Math.ceil(s.rest / 60000)} MIN`, 6, 4, "#f0c040"); B().text(g, r.phase === "hin" ? `ZÜRICH - ${L.stadt}` : `${L.stadt} - ZÜRICH`, 90, 4, "#f8f0dc");
    const sp = F.b.querySelector(".kh-ortguthaben"); if (sp && Math.floor(t / 1000) !== F.sek){ F.sek = Math.floor(t / 1000); const spar = Math.min(r.wind || 0, r.dauer * MAX_SPAREN); sp.textContent = `Noch ${zeitText(s.rest)}${spar ? ` · Rückenwind schon −${zeitText(spar)}` : ""}`; }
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
  const PUNKTE = [[96, 130], [140, 136], [36, 136]];   /* 3 Dinge zum Tun */
  const HAUS_X = [64, 96, 122];
  function landZeigen(L, r){
    starte("land", { titel: `${L.name}: ${L.stadt}`, L, r, malen: t => landMalen(t, L, r), tippen: (x, y) => landTippen(L, r, x, y) });
    lagerZeigen(); landKnoepfe(L, r);
    hinweis(r.erst ? `Du bist das erste Kind aus der Klasse ${inLand(L)}! Dein Name steht jetzt auf dem Schild.` : `Willkommen ${inLand(L)}! Tippe auf die blinkenden Stellen.`); r.erst = 0;
  }
  function kosten(L, i){ const f = 1 + i * .6 + L.km / 12000; return { holz: Math.round(30 * f), stein: Math.round(20 * f), bretter: Math.round(12 * f) }; }
  const WZ_KOSTEN = L => { const f = 1 + L.km / 8000; return { stein: Math.round(120 * f), eisen: Math.round(16 * f), glaswaren: Math.round(8 * f), taler: Math.round(150 * f) }; };
  function landKnoepfe(L, r, wissen){
    const { S, symbolUrl } = I(), v = laender()[L.k] || {}, h = v.h || 0, tun = r.tun || {};
    const kostHtml = k => `<span class="kh-kost">${Object.entries(k).map(([a, b]) => `<span class="${(S.lager[a] || 0) < b ? "fehlt" : ""}"><img src="${symbolUrl(a)}" alt="">${b}</span>`).join("")}</span>`;
    const fehlt = k => { const f = Object.entries(k).find(([a, b]) => (S.lager[a] || 0) < b); return f ? `Zu wenig ${sachName(f[0])}` : ""; };
    const kh = kosten(L, h), kw = WZ_KOSTEN(L);
    const karte = wissen != null ? `<div class="kh-wkarte"><b>Wissen</b>${E(L.wissen[wissen])}</div>` : "";
    const offenTun = L.tun.filter((_, i) => !tun[i]);
    knoepfe(`${karte}${wissen == null ? `<span class="kh-ortguthaben kh-tunliste">${offenTun.length ? `Tippe auf die Kreise: ${offenTun.map(E).join(" · ")}` : "Alles erledigt! Baue etwas oder fliege heim."}</span>` : ""}
      <button class="kh-knopf" data-f="haus" ${h >= 3 ? `data-nein="Hier stehen schon 3 Häuser"` : fehlt(kh) ? `data-nein="${E(fehlt(kh))}"` : ""}><b>${E(L.haus[0])} bauen</b><small>${h}/3 gebaut · 3 Aufgaben</small>${h < 3 ? kostHtml(kh) : ""}</button>
      <button class="kh-knopf" data-f="wz" ${v.wz ? `data-nein="Schon gebaut von ${E(v.wzv || "?")}"` : fehlt(kw) ? `data-nein="${E(fehlt(kw))}"` : ""}><b>${E(L.wz[0])}</b><small>${v.wz ? `gebaut von ${E(v.wzv || "?")}` : "aufbauen · 6 Aufgaben"}</small>${v.wz ? "" : kostHtml(kw)}</button>
      <button class="kh-knopf" data-f="frage" ${tun.frage ? `data-nein="Schon beantwortet"` : ""}><b>Wissensfrage</b><small>+${lohn(L) * 2} Taler</small></button>
      <button class="kh-knopf kh-heim" data-f="heim"><b>${r.mit === "schiff" ? "Heimfahren" : "Heimfliegen"}</b><small>${zeitText(dauer(L, r.mit))}</small></button>`, {
      haus: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "haus"),
      wz: k => k.dataset.nein ? hinweis(I().erklaer(k.dataset.nein)) : bauLand(L, r, "wz"),
      frage: k => k.dataset.nein ? hinweis("Diese Frage hast du schon beantwortet.") : frage(L, r),
      heim: () => heimreise(L, r)
    });
  }
  function bauLand(L, r, was){
    const n = was === "haus" ? 3 : 6, v0 = laender()[L.k] || {}, k = was === "haus" ? kosten(L, v0.h || 0) : WZ_KOSTEN(L); let ok = 0;
    const weiter = () => I().aufgabe(g => { if (!F) return; if (!g) return hinweis("Nochmals!"); ok++; if (ok < n){ hinweis(`Gut! Noch ${n - ok} Aufgaben.`); return weiter(); }
      const { S, speichern, oben, log } = I(), v = laender()[L.k] ||= { n: 1 };
      if (Object.entries(k).some(([a, b]) => (S.lager[a] || 0) < b)) return hinweis("Inzwischen fehlt etwas im Lager.");
      for (const [a, b] of Object.entries(k)) S.lager[a] -= b;
      if (was === "haus"){ if ((v.h || 0) >= 3) return; v.h = (v.h || 0) + 1; (v.hv ||= []).push(S.ich); log(S.ich, `hat ${inLand(L)} ein ${L.haus[0]} gebaut`); funken(HAUS_X[v.h - 1] + 14, 104); }
      else { if (v.wz) return; v.wz = 1; v.wzv = S.ich; log(S.ich, `hat ${inLand(L)} «${L.wz[0]}» aufgebaut`); funken(190, 60, "#f8f8f8"); }
      S.rang[S.ich] = (S.rang[S.ich] || 0) + (was === "haus" ? 4 : 12); S.xp += was === "haus" ? 25 : 80;
      hinweis(was === "haus" ? "Fertig gebaut! Jetzt verdient man hier mehr." : `«${L.wz[0]}» steht! Jetzt verdient man hier noch mehr.`); speichern(); oben(); lagerZeigen(); landKnoepfe(L, r); });
    weiter();
  }
  function landTippen(L, r, x, y){
    const tun = r.tun ||= {}, j = PUNKTE.findIndex(([px, py], i) => !tun[i] && Math.hypot(px - x, py - y) < 14); if (j < 0 || F.warte) return;
    F.warte = 1;
    I().aufgabe(ok => { if (!F) return; F.warte = 0; if (!ok) return hinweis("Nochmals versuchen!");
      const { S, speichern, oben, log } = I(), l = lohn(L); tun[j] = 1; S.lager.taler = (S.lager.taler || 0) + l; S.xp += 8; S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
      funken(PUNKTE[j][0], PUNKTE[j][1] - 8); hinweis(`${L.tun[j]}: +${l} Taler`); if (Object.keys(tun).filter(k => k !== "frage").length === 3) log(S.ich, `hat ${inLand(L)} viel erlebt`);
      speichern(); oben(); lagerZeigen(); landKnoepfe(L, r, j); });
  }
  function frage(L, r){
    const [f, opts] = L.frage, ord = opts.map((o, i) => [o, i]).sort((a, b) => ((a[0].length * 7 + L.k.charCodeAt(0)) % 5) - ((b[0].length * 7 + L.k.charCodeAt(0)) % 5));
    knoepfe(`<div class="kh-wkarte gross"><b>Wissensfrage</b>${E(f)}</div>${ord.map(([o, i]) => `<button class="kh-knopf" data-f="a${i}"><b>${E(o)}</b></button>`).join("")}`,
      Object.fromEntries(ord.map(([, i]) => [`a${i}`, () => { const { S, speichern, oben } = I(); (r.tun ||= {}).frage = 1;
        if (i === 0){ S.lager.taler = (S.lager.taler || 0) + lohn(L) * 2; S.xp += 15; hinweis(`Richtig! +${lohn(L) * 2} Taler`); } else hinweis(`Leider falsch. Richtig ist: ${opts[0]}.`);
        speichern(); oben(); lagerZeigen(); landKnoepfe(L, r); }])));
  }
  function heimreise(L, r){
    const { S, speichern, log } = I(); r.phase = "zurueck"; r.ab = I().jetzt(); r.wind = 0; r.dauer = dauer(L, r.mit); speichern(); log(S.ich, `fliegt von ${L.stadt} nach Hause`);
    reiseZeigen(true);
  }
  function landMalen(t, L, r){
    const g = F.g, bb = B(), v = laender()[L.k] || {}, { R } = bb, y0 = 118;
    bb.landschaft(g, L.land, t);
    bb.baeume(g, L.land, t, [[8, 108], [248, 110], [226, 106]]);
    /* Sehenswürdigkeit: gebaut oder als Bauplatz mit Umriss */
    if (v.wz) bb.sehens(g, L.wz[1], 190, y0 - 2, t);
    else { g.save(); g.globalAlpha = .28; bb.sehens(g, L.wz[1], 190, y0 - 2, 0); g.restore(); for (let x = 140; x < 244; x += 8) R(g, x, y0 - 8, 1, 8, "#c8c8d0"); R(g, 140, y0 - 6, 104, 1, "#e85a3a"); }
    /* Häuser */
    for (let i = 0; i < 3; i++){ if (i < (v.h || 0)) bb.haus(g, L.haus[1], HAUS_X[i], y0 - (i % 2) * 2); else if (i === (v.h || 0)){ R(g, HAUS_X[i] + 2, y0 - 2, 24, 2, "#a8743f"); R(g, HAUS_X[i] + 4, y0 - 4, 2, 2, "#8a5a32"); R(g, HAUS_X[i] + 20, y0 - 4, 2, 2, "#8a5a32"); } }
    /* Flugzeug oder Schiff, Fahne mit «Zuerst hier» */
    if (r.mit === "schiff") bb.schiff(g, -6, y0 - 4, t); else bb.flugzeug(g, -4, y0 - 16, t);
    R(g, 48, y0 - 40, 1, 40, "#8a8a94"); g.drawImage(bb.flagge(L), 49, y0 - 40 + Math.round(Math.sin(t / 600)), 16, 12);
    /* Figuren: ich, und andere Kinder aus der Klasse, die gerade auch hier sind */
    const { S, leute, kind } = I(), ich = leute().find(l => l.ich), aus = ich ? ich.aus : null;
    const hier = Object.entries(S.flug || {}).filter(([n, q]) => q && q.k === L.k && q.phase === "da").map(([n]) => n);
    hier.slice(0, 4).forEach((n, i) => { const a = n === S.ich ? aus : (S.figur || {})[n] || aus; if (!a) return; const x = 70 + i * 22 + Math.round(Math.sin(t / 1300 + i) * 4); g.drawImage(kind(Math.floor(t / 260 + i) % 2, a, false), x, y0 + 6); });
    /* blinkende Stellen */
    const tun = r.tun || {};
    PUNKTE.forEach(([x, y], k) => { if (tun[k]){ R(g, x - 3, y - 1, 2, 2, "#4ae070"); R(g, x - 1, y + 1, 2, 2, "#4ae070"); R(g, x + 1, y - 1, 2, 2, "#4ae070"); R(g, x + 3, y - 3, 2, 2, "#4ae070"); return; }
      const b = 5 + Math.round((Math.sin(t / 250 + k) + 1) * 2); bb.kreis(g, x, y, b + 1, "#f0c040"); bb.kreis(g, x, y, b, "rgba(0,0,0,.25)"); R(g, x - 1, y - 1, 3, 3, "#f8f8f8"); });
    /* Schild-Texte */
    { const n = v.wer ? String(v.wer).toUpperCase().slice(0, 12) : "NOCH NIEMAND", w = Math.max(44, n.length * 4) + 6, sx = 204 - w / 2, sy = 122;
      R(g, 203, sy + 16, 2, 6, "#6a4228"); R(g, sx - 1, sy - 1, w + 2, 18, bb.K); R(g, sx, sy, w, 16, "#e0c08a"); R(g, sx, sy, w, 1, "#f0d8a8"); bb.text(g, "ZUERST HIER", sx + (w - 43) / 2, sy + 2, "#6a4228"); bb.text(g, n, sx + (w - n.length * 4 + 1) / 2, sy + 9, "#2b1d14"); }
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

  window.KlassenHofFlughafen = { zeichnen, klick, oeffnen, STUFEN, abflugtafel, bordkarte: k => bordkarte(LAND(k)), _F: () => F, _land: k => LAND(k), _dauer: dauer, _stand: stand, _reise: reiseZeigen };
})();
