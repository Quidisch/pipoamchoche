/* Pipo 18.12.2026: Spielstand mit einem Code auf ein anderes Gerät mitnehmen (alle Spiele im Schülerbereich, auch Schach und Kartenspiel).
   Die Kinder spielen auf dem Schul-iPad und wollen zu Hause weitermachen (oder umgekehrt).
   Ein Code nimmt den Stand aller Spiele mit (Taler, Äste, Sterne, Rekorde, gekaufte Sachen). «Code holen» legt den Stand in Firestore mitnehmen/{CODE} ab
   ({ d: Stand als Text, t: Zeitpunkt }), ohne Namen und ohne Anmeldung. Der Code gilt 30 Tage und kann mehrmals
   eingegeben werden. Beim Eingeben wird zusammengeführt: Es geht nichts verloren, das Gerät behält das Bessere
   (Rekorde, Sterne und Äste: der höhere Wert; gesehene Dinge: beides zusammen). */
(function(){
  "use strict";
  /* Pipo 18.12.: ein Code für ALLE Spiele, auch Schach und Kartenspiel. Gemeinde-Jagd und Alpstein-Blick sind zurzeit
     offline (Pipo 17.12.), kommen aber mit, falls sie wieder online gehen. Passwort-Freischaltungen kommen NICHT mit. */
  const SPIELE = [["schueler.biber", "Biber-Sprung"], ["schueler.rennen", "Kopfrechnen-Rennen"], ["schueler.schweiz", "Schweiz-Reise"],
    ["schueler.gemeinden", "Gemeinde-Jagd"], ["schueler.alpstein", "Alpstein-Blick"], ["tafel.schach.", "Schach"], ["tafel.fr.", "Kartenspiel"],
    /* Pipo 18.12.: Klassenhof. Das Dorf selbst liegt online (für alle gleich), mit kommen nur Name, Figur, Namenswechsel,
       Lernschritte und Ton (schueler.hof.vorschau.* ohne den Dorf-Speicher schueler.hof.vorschau selbst) */
    ["schueler.hof.vorschau.", "Klassenhof"], ["schueler.hof.lern", "Klassenhof"], ["schueler.hof.ton", "Klassenhof"],
    /* Pipo 18.12.: «die Sterne aus den Übungen kommen nicht an». Die ausgegebenen Sterne (tafel.schach.ausgegeben) kamen mit,
       die verdienten aus den Übungsprüfungen aber nicht: darum kommen Ergebnisse und Wiederhol-Sterne jetzt auch mit. */
    ["tafel.pruefStand", "Übungsprüfungen"], ["tafel.pruefSterne", "Übungsprüfungen"], ["tafel.pruefSterneTag", "Übungsprüfungen"],
    /* Pipo 18.12.: ein Knopf auf der Startseite nimmt ALLES mit, auch Karteikarten (Sterne für sichere Karten) und den Adventskalender */
    ["tafel.karten", "Karteikarten"], ["tafel.kartenPub", "Karteikarten"], ["schueler.advent", "Adventskalender"]];
  const NIE = new Set(["tafel.fr.testSterne", "tafel.fr.partien", "tafel.schach.lokal", "tafel.schach.bot"]); /* Teststerne und laufende Partien bleiben auf dem Gerät */
  const schluessel = () => { const a = []; for (const [k] of SPIELE){
    if (k.endsWith(".")){ for (let i = 0; i < localStorage.length; i++){ const x = localStorage.key(i); if (x && x.startsWith(k) && !NIE.has(x)) a.push(x); } }
    else a.push(k); } return a; };
  const spielVon = k => SPIELE.find(([p]) => p.endsWith(".") ? k.startsWith(p) : k === p);
  /* Bestzeiten: hier ist der kleinere Wert besser (Puzzles, Wegweiser, Rennzeiten) */
  const ZEIT = { "schueler.gemeinden": ["p1", "p2", "p3"], "schueler.alpstein": ["w", "p"], "schueler.schweiz": ["p1"], "schueler.rennen": "alle" };
  /* Einstellungen und Auswahl kommen so, wie sie im Code stehen */
  const WIE_IM_CODE = new Set(["an", "tier", "stufe", "ton", "a", "name", "thema", "farbe", "zeit", "botLevel", "deck", "decks", "ladenTab", "start", "tutorial", "tutBel", "lehrer"]);
  /* Listen, bei denen beide Geräte zusammengezählt werden (statt die längere zu nehmen) */
  const VEREINEN = new Set(["codes", "gesehen", "gekauft"]);
  const FS_PROJ = "pipoamchoche", FS_KEY = "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA";
  const DOCS = `projects/${FS_PROJ}/databases/(default)/documents`, FS = `https://firestore.googleapis.com/v1/${DOCS}`;
  const ZEICHEN = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; /* ohne I, L, O, 0, 1: gut abzuschreiben */
  const TEST = /[?&#]mitnehmen-test/.test(location.href); /* nur zum Ausprobieren ohne Internet: Ablage im Gerät */

  /* Manche Werte stehen als blosser Text im Speicher (z. B. Klassenhof-Name): die kommen als { __roh: "…" } in den Code */
  const lies = k => { let v; try{ v = localStorage.getItem(k); }catch(e){ return undefined; } if (v == null) return undefined;
    try{ return JSON.parse(v); }catch(e){ return { __roh: v }; } };
  const schreib = (k, v) => { try{ localStorage.setItem(k, istObj(v) && typeof v.__roh === "string" ? v.__roh : JSON.stringify(v)); }catch(e){} };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const istObj = v => v && typeof v === "object" && !Array.isArray(v);

  /* Zusammenführen, damit nichts verloren geht: Zahlen = grösserer Wert, Objekte = Schlüssel für Schlüssel,
     Listen = die längere (bei VEREINEN beide zusammen), Einstellungen und Texte = Wert aus dem Code */
  const teil = k => k.split(".").pop();
  function mische(hier, code, name){
    if (code === undefined) return hier;
    if (hier === undefined || hier === null) return code;
    if (name && WIE_IM_CODE.has(name)) return code;
    if (istObj(code) && "__roh" in code) return code;
    if (typeof hier === "number" && typeof code === "number") return Math.max(hier, code);
    if (typeof hier === "boolean" && typeof code === "boolean") return hier || code;
    if (Array.isArray(hier) && Array.isArray(code)){
      if (name && VEREINEN.has(name) || !name){ const m = new Map(); [...hier, ...code].forEach(x => m.set(JSON.stringify(x), x)); return [...m.values()]; }
      return code.length >= hier.length ? code : hier;
    }
    if (istObj(hier) && istObj(code)){ const r = { ...hier }; for (const [k, v] of Object.entries(code)) r[k] = mische(hier[k], v, k); return r; }
    return code;
  }
  const anteil = b => Array.isArray(b) && +b[1] > 0 ? +b[0] / +b[1] : -1;
  function mischeSpiel(k, hier, code){
    /* Übungsprüfungen: pro Prüfung das bessere beste Ergebnis behalten */
    if (k === "tafel.pruefStand" && istObj(hier) && istObj(code)){
      const r = { ...hier };
      for (const [id, c] of Object.entries(code)){ const h = hier[id]; if (!istObj(c)) continue;
        r[id] = !istObj(h) ? c : { ...h, b: anteil(c.b) > anteil(h.b) ? c.b : h.b }; }
      return r;
    }
    /* Karteikarten: Stapel nach id zusammen, pro Karte die bessere Stufe (l) */
    if (k === "tafel.karten" && Array.isArray(hier) && Array.isArray(code)){
      const r = hier.map(d => d && typeof d === "object" ? { ...d } : d);
      for (const c of code){ if (!istObj(c) || !Array.isArray(c.cards)) continue;
        const h = r.find(d => istObj(d) && d.id === c.id);
        if (!h){ r.push(c); continue; }
        const lv = x => +x?.l || 0, alt = new Map((h.cards || []).map(x => [x && x.id, x]));
        const karten = (h.cards || []).map(x => { const y = c.cards.find(z => z && x && z.id === x.id); return y && lv(y) > lv(x) ? { ...x, l: y.l } : x; });
        for (const y of c.cards) if (y && !alt.has(y.id)) karten.push(y);
        h.cards = karten; }
      return r;
    }
    /* Adventskalender: wie advent.js mische(), ein Stand wird nur grösser */
    if (k === "schueler.advent" && istObj(code)){
      const a = istObj(hier) ? hier : {}, aa = istObj(a.a) ? a.a : {}, ca = istObj(code.a) ? code.a : {};
      return { o: [...new Set([...(a.o || []), ...(code.o || [])].map(Number).filter(n => n >= 1 && n <= 24))].sort((x, y) => x - y),
        a: Object.fromEntries(Object.keys({ ...aa, ...ca }).filter(d => aa[d] === "ok" || ca[d] === "ok").map(d => [d, "ok"])),
        i: !!(a.i || code.i), k: { ...(a.k || {}), ...(code.k || {}) }, w: a.w === true || code.w === true };
    }
    if (k === "tafel.pruefSterneTag") return istObj(code) && istObj(hier) && hier.tag === code.tag ? mische(hier, code, "") : (istObj(hier) && hier.tag > (code?.tag || "") ? hier : code);
    const r = mische(hier, code, teil(k));
    const z = ZEIT[k] === "alle" ? Object.keys({ ...(hier?.best || {}), ...(code?.best || {}) }) : ZEIT[k] || [];
    for (const id of z){
      const a = +(hier?.best || {})[id] || 0, b = +(code?.best || {})[id] || 0;
      if (a && b) r.best[id] = Math.min(a, b);
    }
    return r;
  }
  const standJetzt = () => { const s = {}; for (const k of schluessel()){ const v = lies(k); if (v !== undefined && v !== null) s[k] = v; } return s; };
  const leer = s => !Object.keys(s).length;
  const neuerCode = () => { const z = crypto.getRandomValues(new Uint32Array(8)); return [...z].map(n => ZEICHEN[n % ZEICHEN.length]).join(""); };
  const schoen = c => c.slice(0, 4) + "-" + c.slice(4);
  const sauber = t => String(t).toUpperCase().replace(/[\s\-–.]/g, "");

  async function ablegen(stand){
    const d = JSON.stringify({ v: 1, s: stand });
    if (d.length > 400000) throw new Error("gross");
    for (let versuch = 0; versuch < 4; versuch++){
      const code = neuerCode();
      if (TEST){ try{ localStorage.setItem("schueler.mitnehmen.test." + code, d); }catch(e){} return code; }
      const r = await fetch(`${FS}:commit?key=${FS_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/mitnehmen/${code}`, fields: { d: { stringValue: d } } },
          currentDocument: { exists: false }, updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }] }] }) });
      if (r.ok) return code;
      if (r.status !== 409 && r.status !== 400) throw new Error("netz");
    }
    throw new Error("netz");
  }
  async function holen(code){
    let d = null;
    if (TEST) d = localStorage.getItem("schueler.mitnehmen.test." + code);
    else {
      const r = await fetch(`${FS}/mitnehmen/${code}?key=${FS_KEY}`);
      if (r.status === 404 || r.status === 403) return null;
      if (!r.ok) throw new Error("netz");
      d = (await r.json()).fields?.d?.stringValue;
    }
    try{ const j = JSON.parse(d); return j && istObj(j.s) ? j.s : null; }catch(e){ return null; }
  }

  /* ---------- Fenster ---------- */
  const IC = {
    geraet: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="9" height="14" rx="2"/><rect x="15" y="7" width="7" height="12" rx="1.5"/><path d="M8 21h8M12 14h3m0 0-2-2m2 2-2 2"/></svg>',
    zu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };
  let el = null, fertig = null, neu = false;
  function oeffnen(nachher){
    if (el) return; fertig = nachher || null; neu = false;
    el = document.createElement("div"); el.className = "mn"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Spielstand mitnehmen");
    document.body.append(el); zeichne();
    el.addEventListener("click", klick); el.addEventListener("submit", eingeben);
    document.addEventListener("keydown", taste, true);
  }
  function schliessen(){
    if (!el) return; el.remove(); el = null; document.removeEventListener("keydown", taste, true);
    const f = fertig; fertig = null; if (f) f(neu);
  }
  const taste = e => { if (e.key === "Escape"){ e.stopPropagation(); schliessen(); } };
  function zeichne(code, fehler){
    const st = standJetzt();
    el.innerHTML = `<div class="mn-blatt">
      <button type="button" class="mn-zu" data-mnzu aria-label="Schliessen">${IC.zu}</button>
      <div class="mn-ic">${IC.geraet}</div>
      <h3>Spielstand mitnehmen</h3>
      <p>Dein Spielstand ist nur auf diesem Gerät gespeichert. Mit einem Code kannst du auf einem anderen Gerät weiterspielen. Der Code nimmt <b>alles</b> auf einmal mit: alle Spiele (Biber-Sprung, Kopfrechnen-Rennen, Schweiz-Reise, Schach, Kartenspiel, Klassenhof), deine Übungsprüfungen, Karteikarten und den Adventskalender, mit allen Sternen, Talern, Karten und gekauften Sachen.</p>
      <div class="mn-teil"><h4>1. Auf diesem Gerät: Code holen</h4>
        ${code ? `<div class="mn-code"><span>Dein Code</span><strong>${esc(schoen(code))}</strong></div>
          <p class="mn-klein">Schreib den Code genau ab. Er gilt 30 Tage. Auf dem anderen Gerät öffnest du den Schülerbereich, tippst oben auf «Spielstand mitnehmen» und gibst ihn unten ein.</p>`
        : leer(st) ? `<p class="mn-klein">Auf diesem Gerät hast du noch nichts gespielt.</p>`
        : `<button type="button" class="mn-b1" data-mnholen>Code holen</button>`}
      </div>
      <div class="mn-teil"><h4>2. Auf dem anderen Gerät: Code eingeben</h4>
        <form class="mn-form" autocomplete="off"><label><span class="mn-vh">Code eingeben</span>
          <input placeholder="Code eingeben" spellcheck="false" autocapitalize="characters" autocorrect="off" maxlength="12"></label><button class="mn-b1">Übernehmen</button></form>
        <p class="mn-fehler" role="alert"${fehler ? "" : " hidden"}>${esc(fehler || "")}</p>
      </div>
      <button type="button" class="mn-b2" data-mnzu>Zurück</button></div>`;
  }
  async function klick(e){
    if (e.target === el || e.target.closest("[data-mnzu]")){ schliessen(); return; }
    const b = e.target.closest("[data-mnholen]"); if (!b) return;
    b.disabled = true; b.textContent = "Einen Moment …";
    try{ const c = await ablegen(standJetzt()); if (el) zeichne(c); }
    catch(x){ if (el){ zeichne(null); const f = el.querySelector(".mn-fehler"); f.textContent = "Das hat nicht geklappt. Ist das Gerät mit dem Internet verbunden? Versuch es nochmals."; f.hidden = false; } }
  }
  async function eingeben(e){
    e.preventDefault();
    const f = e.target, inp = f.querySelector("input"), knopf = f.querySelector("button"), fe = el.querySelector(".mn-fehler");
    const falsch = t => { fe.textContent = t; fe.hidden = false; inp.select(); inp.classList.remove("mn-wackel"); void inp.offsetWidth; inp.classList.add("mn-wackel"); };
    const c = sauber(inp.value);
    if (c.length !== 8 || [...c].some(z => !ZEICHEN.includes(z))){ falsch("Ein Code hat 8 Zeichen, zum Beispiel ABCD-EF23. Schau nochmals genau."); return; }
    knopf.disabled = true;
    let s = null;
    try{ s = await holen(c); }catch(x){ knopf.disabled = false; falsch("Das hat nicht geklappt. Ist das Gerät mit dem Internet verbunden? Versuch es nochmals."); return; }
    knopf.disabled = false;
    if (!s){ falsch("Diesen Code gibt es nicht (oder er ist älter als 30 Tage). Schau nochmals genau, ob du ihn richtig abgeschrieben hast."); return; }
    const namen = new Set();
    for (const [k, v] of Object.entries(s)){ const sp = spielVon(k); if (!sp || NIE.has(k)) continue; schreib(k, mischeSpiel(k, lies(k), v)); namen.add(sp[1]); neu = true; }
    el.innerHTML = `<div class="mn-blatt mn-ok"><div class="mn-ic">${IC.geraet}</div><h3>Geschafft!</h3>
      <p>${namen.size ? `Dein Spielstand von ${[...namen].join(", ").replace(/, ([^,]*)$/, " und $1")} ist jetzt auch auf diesem Gerät.` : "Im Code war noch kein Spielstand."}</p>
      <button type="button" class="mn-b1" data-mnzu>Weiterspielen</button></div>`;
    el.querySelector("[data-mnzu]").focus({ preventScroll: true });
  }
  const knopf = (cls = "") => `<button type="button" class="mn-knopf ${cls}" data-mitnehmen>${IC.geraet}<span>Spielstand mitnehmen</span></button>`;
  /* Pipo 18.12.: Knopf auf der Startseite des Schülerbereichs. Nach dem Übernehmen Seite neu laden, damit alle Spiele,
     Sterne und der Adventskalender den neuen Stand zeigen. */
  const start = () => { const b = document.getElementById("smit"); if (b) b.addEventListener("click", () => oeffnen(ok => { if (ok) location.reload(); })); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.Mitnehmen = { oeffnen, schliessen, knopf, icon: IC.geraet, offen: () => !!el, _mische: mischeSpiel, _sauber: sauber };
})();
