/* Klassenhof Sonnweid: gemeinsamer Online-Spielstand (Pipo 17.12.2026: «Spielstand bei allen immer gleich, alle arbeiten daran»;
   Pipo 18.12.: «Erst online-Spielstand bauen»).
   - Ein Dorf für die ganze Klasse: Firestore klassenhof/sonnweid { s: Spielstand als JSON-Text, v: Version, t: Serverzeit, n: Name }.
   - Pipo 18.12. abends: Tageslimit der Gratis-Datenbank erreicht («Quota exceeded»). Darum seit dann sparsam:
     kein Dauer-Zuhören mehr (jede Änderung eines Kindes kostete bei jedem anderen Kind einen Lesevorgang),
     sondern Abholen alle ABHOLEN ms; eigene Änderungen gesammelt spätestens nach SAMMELN ms geschrieben;
     «Wer ist online» alle DA_TAKT ms. Bei «Quota exceeded» ruht die Verbindung PAUSE ms, das Spiel läuft auf dem Gerät weiter.
   - (früher: jede Änderung nach 1,5 s geschrieben.) Ändern zwei Kinder gleichzeitig, werden die Änderungen zusammengeführt
     (3-Wege-Zusammenführung: Lager, Baupunkte und Beiträge werden addiert, sonst gilt die neuere eigene Änderung).
   - Wer online ist: klassenhofDa/{uid} { n, a (Figur), x, y, t }. Andere Kinder laufen als Figuren auf dem Hof.
   - Sicherung: einmal pro Tag klassenhofSicher/sonnweid-JJJJMMTT (nur anlegen, nie überschreiben).
   - Ohne Netz (oder als Vorschau-Datei) bleibt alles wie bisher auf dem Gerät.
   Netz über ../schach/netz.js (anonyme Firebase-App «schach»). Regeln: firestore.rules (match /klassenhof…). */
"use strict";
(function(){
  const DORF = "sonnweid";
  const LOKAL = ["ich", "fach", "sterne", "lern"];          /* bleibt auf dem Gerät */
  const ADDIEREN = new Set(["lager", "rang", "beitrag", "hab", "wer", "lvGeber", "bahn"]);   /* Zähler: Unterschiede addieren */
  const ADD_FELD = new Set(["xp", "zooKasse", "lvSterne", "festeZahl"]);
  const I = () => window.KlassenHof._innen();
  const klon = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const istObj = o => o && typeof o === "object" && !Array.isArray(o);

  /* ---------- 3-Wege-Zusammenführung: b = gemeinsamer Stand, l = meiner, r = der vom Server ---------- */
  function merge(b, l, r, key, eltern){
    if (gleich(l, b)) return klon(r);
    if (gleich(r, b)) return klon(l);
    if (typeof l === "number" && typeof r === "number" && (ADD_FELD.has(key) || ADDIEREN.has(eltern))){
      const v = r + (l - (typeof b === "number" ? b : 0)); return eltern === "lager" ? Math.max(0, v) : v;
    }
    if (istObj(l) && istObj(r)){
      const bb = istObj(b) ? b : {}, o = {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r), ...Object.keys(bb)])){
        const v = merge(bb[k], l[k], r[k], k, key); if (v !== undefined) o[k] = v;
      }
      return o;
    }
    if (Array.isArray(l) && Array.isArray(r)){
      const bb = Array.isArray(b) ? b : [];
      const mitId = [...l, ...r].every(x => istObj(x) && x.u !== undefined);
      if (mitId){   /* Tiere, Bestellungen: nach Kennung u zusammenführen */
        const B = new Map(bb.filter(istObj).map(x => [x.u, x])), L = new Map(l.map(x => [x.u, x])), out = [];
        for (const x of r){ const v = merge(B.get(x.u), L.has(x.u) ? L.get(x.u) : (B.has(x.u) ? undefined : x), x, "", key); if (v !== undefined) out.push(v); }
        for (const x of l) if (!r.some(y => y.u === x.u) && !B.has(x.u)) out.push(klon(x));
        return out;
      }
      /* Liste ohne Kennung (Dorfbuch, Verzierungen): eigene neue Einträge dazu, eigene gelöschte weg */
      const S = x => JSON.stringify(x), bs = new Set(bb.map(S)), ls = new Set(l.map(S));
      const neu = l.filter(x => !bs.has(S(x))), weg = new Set(bb.filter(x => !ls.has(S(x))).map(S));
      const out = [...neu, ...r.filter(x => !weg.has(S(x)))], seen = new Set();
      const u = out.filter(x => { const k = S(x); if (seen.has(k) && (key === "log" || key === "lagerBuch")) return false; seen.add(k); return true; });
      return key === "log" ? u.sort((x, y) => (y.t || 0) - (x.t || 0)).filter(x => !x.t || Date.now() - x.t < 1728e5).slice(0, 1500) : key === "lagerBuch" ? u.slice(0, 60) : klon(u);
    }
    return klon(l);
  }
  /* Pipo 19.12.: «lösche Wetter und Herr Wetter aus dem Scoreboard» → Pipos eigene Namen nie in der geteilten Rangliste */
  const pipoName = n => ["wetter", "herrwetter"].includes(String(n || "").toLowerCase().replace(/[^a-zäöü]/g, ""));
  const ohnePipo = o => { if (istObj(o) && istObj(o.rang)) for (const k of Object.keys(o.rang)) if (pipoName(k)) delete o.rang[k]; return o; };
  const geteilt = S => { const o = klon(S); for (const k of LOKAL) delete o[k]; return ohnePipo(o); };

  /* Neuen Stand in das bestehende Objekt einspielen, damit offene Menüs ihre Objekte behalten */
  function einspielen(ziel, q){
    for (const k of Object.keys(ziel)) if (!(k in q) && !LOKAL.includes(k)) delete ziel[k];
    for (const [k, v] of Object.entries(q)){
      if (LOKAL.includes(k)) continue;
      const z = ziel[k];
      if (istObj(z) && istObj(v)) einspielenObj(z, v);
      else if (Array.isArray(z) && Array.isArray(v) && v.every(x => istObj(x) && x.u !== undefined)){
        const M = new Map(z.filter(x => istObj(x)).map(x => [x.u, x]));
        ziel[k] = v.map(x => { const alt = M.get(x.u); if (alt){ einspielenObj(alt, x); return alt; } return x; });
      } else ziel[k] = v;
    }
  }
  function einspielenObj(z, v){
    for (const k of Object.keys(z)) if (!(k in v)) delete z[k];
    for (const [k, x] of Object.entries(v)){ if (istObj(z[k]) && istObj(x)) einspielenObj(z[k], x); else z[k] = x; }
  }

  /* ---------- Verbindung ---------- */
  const ABHOLEN = 10000, SAMMELN = 10000, DA_TAKT = 30000, DA_FENSTER = 75000, PAUSE = 5 * 60000;   /* Pipo 18.12. 20.13: Spielstand alle 10 s (Blaze-Tarif), Online-Liste alle 30 s («gut mach das») */
  let ruhtBis = 0, abholUhr = 0, daLaeuft = false;
  const ruht = () => Date.now() < ruhtBis;
  const fehlerPruefen = e => { if (e && (e.code === "resource-exhausted" || /quota/i.test(e.message || ""))) ruhtBis = Date.now() + PAUSE; };
  let warte = 1500, N = null, F = null, db = null, uid = "", ref = null, unsub = null, base = null, v = 0, timer = 0, schreibt = false, nochmal = false, daUhr = 0, aktiv = false, gesichert = "";
  const status = { an: false, fehler: "" };
  const tag = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`; };

  function uebernehmen(m, erstes = false){
    const { S } = I(), altLand = S.land + JSON.stringify(S.landX || {});
    const lagerAlt = { ...S.lager }, abgleich = () => { if (window.KlassenHof._lagerAbgleich) KlassenHof._lagerAbgleich(lagerAlt, erstes); };
    if (gleich(geteilt(S), m)){ abgleich(); return; }
    einspielen(S, klon(m)); abgleich();   /* Kopie: der Server-Stand (base) darf nie mit S geteilt werden */
    try { localStorage.setItem("schueler.hof.vorschau", JSON.stringify(S)); } catch (e){}
    if (window.KlassenHof._neuGeladen) KlassenHof._neuGeladen(altLand !== S.land + JSON.stringify(S.landX || {}));
  }

  async function start(){
    if (aktiv || location.protocol === "file:") return; aktiv = true;
    try {
      N = await import("../schach/netz.js");
      const c = await N.verbinden(); F = c.F; db = c.db; uid = c.uid;
      if (!aktiv) return;
      ref = F.doc(db, "klassenhof", DORF);
      await abholen();
      abholUhr = setInterval(abholen, ABHOLEN);
      daTakt(); daUhr = setInterval(daTakt, DA_TAKT);
    } catch (e){ status.an = false; status.fehler = "offline"; aktiv = false; }
  }
  /* Spielstand der Klasse holen (1 Lesevorgang) */
  function empfang(snap){
    status.an = true; status.fehler = "";
    if (!snap.exists()){ if (base === null){ base = {}; v = 0; planen(0); } return; }
    const d = snap.data(); if (base !== null && d.v <= v) return;
    let r; try { r = ohnePipo(JSON.parse(d.s)); } catch (e){ return; }
    const { S } = I(); if (!S) return;
    if (base === null){ base = r; v = d.v; uebernehmen(r, true); return; }   /* erstes Laden: der Stand der Klasse gilt */
    const m = merge(base, geteilt(S), r); base = r; v = d.v; uebernehmen(m);
    if (!gleich(m, r)) planen();
  }
  async function abholen(){
    if (!ref || document.hidden || ruht() || schreibt) return;
    try { empfang(await F.getDoc(ref)); }
    catch (e){ status.an = false; status.fehler = e.code || "fehler"; fehlerPruefen(e); }
  }
  function sichtbar(){ if (!aktiv || !ref) return; if (document.hidden){ if (timer) { clearTimeout(timer); timer = 0; schreiben(); } } else abholen(); }
  document.addEventListener("visibilitychange", sichtbar);
  function stop(){
    aktiv = false; if (unsub) unsub(); unsub = null; clearInterval(daUhr); clearInterval(abholUhr); clearTimeout(timer); timer = 0;
    if (ref && base !== null) schreiben();
    if (F && db && uid) F.deleteDoc(F.doc(db, "klassenhofDa", uid)).catch(() => {});
    base = null; v = 0; ref = null;
  }
  /* Änderungen sammeln: geschrieben wird spätestens SAMMELN ms nach der ersten Änderung (nicht bei jeder Änderung neu warten) */
  function planen(ms = SAMMELN){ if (!ref || base === null) return; if (timer && ms >= SAMMELN) return; clearTimeout(timer); timer = setTimeout(() => { timer = 0; schreiben(); }, Math.max(ms, ruht() ? ruhtBis - Date.now() : 0)); }
  const geaendert = () => planen();

  async function schreiben(){
    if (!ref || base === null) return;
    if (ruht()){ planen(ruhtBis - Date.now()); return; }
    if (schreibt){ nochmal = true; return; }
    schreibt = true;
    try {
      const { S } = I(); const lokal = geteilt(S), ich = String(S.ich || "").slice(0, 20);
      const erg = await F.runTransaction(db, async tx => {
        const sn = await tx.get(ref);
        const rv = sn.exists() ? sn.data().v : 0;
        let r = null; if (sn.exists()) try { r = ohnePipo(JSON.parse(sn.data().s)); } catch (e){}
        const m = r ? merge(base, lokal, r) : lokal;
        if (r && gleich(m, r)) return { m, nv: rv, gleich: true };
        const s = JSON.stringify(m); if (s.length > 900000) throw new Error("zu gross");
        tx.set(ref, { s, v: rv + 1, t: F.serverTimestamp(), n: ich });
        return { m, nv: rv + 1, s };
      });
      base = erg.m; v = erg.nv; uebernehmen(erg.m);
      if (erg.s && gesichert !== tag()){ gesichert = tag(); const sd = F.doc(db, "klassenhofSicher", `${DORF}-${tag()}`); F.getDoc(sd).then(x => x.exists() ? null : F.setDoc(sd, { s: erg.s, t: F.serverTimestamp() })).catch(() => {}); }
      status.an = true;
      warte = 1500;
    } catch (e){ status.fehler = e.code || e.message || "fehler"; fehlerPruefen(e); warte = Math.min(60000, warte * 2); nochmal = true; }   /* gleichzeitig geschrieben: später nochmals */
    finally { schreibt = false; if (nochmal){ nochmal = false; planen(status.fehler ? Math.max(warte, SAMMELN) : SAMMELN); } }
  }

  /* ---------- Wer ist online ---------- */
  async function daTakt(){
    if (!F || !db || document.hidden || ruht() || daLaeuft) return;
    const { S, leute } = I(); if (!S) return;
    daLaeuft = true;
    const ich = leute().find(l => l.ich); let aus = "";
    try { aus = localStorage.getItem("schueler.hof.vorschau.aus") || ""; } catch (e){}
    try {
      /* Pipo 20.12.: «online sehen sie nur meine Figur» → Herr Wetters Figur bleibt sichtbar, seine Taten nicht */
      await F.setDoc(F.doc(db, "klassenhofDa", uid), { n: String(S.ich || "Du").slice(0, 20), a: aus.slice(0, 200), x: Math.round(ich ? ich.x : 0), y: Math.round(ich ? ich.y : 0), t: F.serverTimestamp() });
      const q = F.query(F.collection(db, "klassenhofDa"), F.where("t", ">", F.Timestamp.fromMillis(Date.now() - DA_FENSTER)), F.limit(40));
      const sn = await F.getDocs(q), andere = [];
      sn.forEach(d => { if (d.id === uid) return; const x = d.data(); let a = null; try { a = x.a ? JSON.parse(x.a) : null; } catch (e){} andere.push({ id: d.id, n: x.n || "Kind", aus: a, x: x.x, y: x.y }); });
      if (window.KlassenHof._echte) KlassenHof._echte(andere);
    } catch (e){ fehlerPruefen(e); }
    daLaeuft = false;
  }

  window.KlassenHofOnline = { start, stop, geaendert, status, _merge: merge, _einspielen: einspielen, DORF };
})();
