/* Übungsprüfungen (Pipo 1.12.): eigener Bereich «Prüfungen» in der Klassenzimmer-Übersicht.
   - Prüfungen nach Fächern geordnet, Durchführen im Vollbild (eine Aufgabe pro Seite, «Prüfen», Punkte, Note)
   - Eigene Prüfungen erstellen und bearbeiten (localStorage «tafel.pruefungen», geht mit dem Konto mit)
   - Veröffentlichte Übungsprüfungen (pruefungen-oeffentlich.js) sind für alle frei zugänglich (Passwortsperre auf Wunsch von Pipo entfernt)
   Aufgabentypen: pruefung-aufgaben.js. Läuft nach tafel.js, mobil.js und karteikarten.js. */
"use strict";
(() => {
const PA = window.PruefAufgaben, T = PA.TYPEN, E = PA.E, md = PA.md;
/* Bild zur Aufgabe (Feld bild): Dateiname in /schulzimmer/pruefung-bilder/ (eigene Zeichnungen) */
const bildSrc = b => /^(\/|https?:)/.test(b) ? b : "/schulzimmer/pruefung-bilder/" + b;
const KEY = "tafel.pruefungen", SKEY = "tafel.pruefStand", FKEY = "tafel.pruefFach";
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } } };
const uid = () => Math.random().toString(36).slice(2, 10);
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  x: ic('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'), back: ic('<path d="m15 18-6-6 6-6"/>'), play: ic('<path d="M7 4v16l13-8z"/>'),
  pen: ic('<path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L4 16v4h4z"/><path d="m15 5 4 4"/>'), plus: ic('<path d="M5 12h14"/><path d="M12 5v14"/>'),
  trash: ic('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  up: ic('<path d="m18 15-6-6-6 6"/>'), down: ic('<path d="m6 9 6 6 6-6"/>'), ok: ic('<path d="M20 6 9 17l-5-5"/>'),
  copy: ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  bulb: ic('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'),
  again: ic('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
  upl: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'),
  dl: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
  printer: ic('<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'),
  eye: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')
};
/* Fächer mit eigener Farbe; andere Fächer (frei eingegeben) kommen danach in Grau */
const FAECHER = [["Ferientraining Mathe", "#d9822b"], ["Ferientraining Deutsch", "#c62837"], /* Pipo 18.12.: Textverständnis in Rot */
  ["Mathematik", "#2f6fb0"], ["Deutsch", "#c8452c"], ["Französisch", "#2f7d6d"], ["Englisch", "#7b5ea7"], ["NMG", "#5f8a3a"],
  ["Musik", "#b5527a"], ["Bildnerisches Gestalten", "#c27c1e"], ["Medien und Informatik", "#3d7f95"], ["Sport", "#8a6a3a"]];
const NOF = "Ohne Fach";
const colOf = f => (FAECHER.find(x => x[0] === f) || [0, "#8a7a68"])[1];
const fachOf = p => String(p.fach || "").trim() || NOF;
const fachOrder = f => { const i = FAECHER.findIndex(x => x[0] === f); return i < 0 ? (f === NOF ? 999 : 100) : i; };
const nA = n => `${n} ${n === 1 ? "Aufgabe" : "Aufgaben"}`;
const pts = x => String(x).replace(".", ",");
const note = (p, max) => max ? Math.round((1 + 5 * p / max) * 2) / 2 : 0;

/* ---------- Daten ---------- */
const own = () => { const v = LS.get(KEY, []); return Array.isArray(v) ? v.filter(p => p && Array.isArray(p.tasks)) : []; };
const saveOwn = v => LS.set(KEY, v);
const pubAll = () => (Array.isArray(window.PRUEFUNGEN_OEFFENTLICH) ? window.PRUEFUNGEN_OEFFENTLICH : []).filter(p => p && Array.isArray(p.tasks) && !p.offline);
const pubVisible = () => pubAll();
const all = () => [...own(), ...pubVisible().map(p => ({ ...p, pub: 1 }))];
const get = id => all().find(p => p.id === id);
const usable = p => p.tasks.filter(a => T[a.typ] && !T[a.typ].ok?.(a));
const stand = () => LS.get(SKEY, {}) || {};
function maxOf(p){ return usable(p).reduce((s, a) => { try{ return s + PA.punkte(a, T[a.typ].init(a)); }catch(e){ return s; } }, 0); }

/* =====================================================================
   DURCHFÜHREN (Vollbild)
   ===================================================================== */
let ov = null, P = null, quitArm = false;
/* Browserleiste (theme-color) passend zur Kopfzeile der Übungsprüfung, danach zurück */
let themeOld = null;
const themeOn = () => { const m = document.querySelector('meta[name="theme-color"]'); if (!m) return; if (themeOld == null) themeOld = m.content;
  const dark = document.documentElement.dataset.look === "dark" || (document.documentElement.dataset.look !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); m.content = dark ? "#2b2d30" : "#f6f2ec"; };
const themeOff = () => { const m = document.querySelector('meta[name="theme-color"]'); if (m && themeOld != null) m.content = themeOld; themeOld = null; };
/* Pipo 1.12.: wer eine Übungsprüfung schon abgeschlossen hat, bekommt beim Wiederholen die Aufgaben gemischt
   (Reihenfolge der Aufgaben und der Fragen in Eingabe, Auswahl und Richtig/falsch; Paare, Sortieren usw. mischen sich ohnehin) */
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const shufLines = t => shuf(String(t || "").split(/\r?\n/).filter(x => x.trim())).join("\n");
function mixTask(a){
  if (a.typ === "eingabe") return { ...a, fragen: shufLines(a.fragen) };
  if (a.typ === "richtigfalsch") return { ...a, aussagen: shufLines(a.aussagen) };
  if (a.typ === "rechnen" && !a.fest) return { ...a, liste: shufLines(a.liste) };
  if (a.typ === "auswahl") return { ...a, fragen: shuf(String(a.fragen || "").split(/\n\s*\n/).filter(x => x.trim())).join("\n\n") };
  return a;
}
function start(id, onlyIdx, mixed){
  const p = get(id); if (!p) return;
  if (!onlyIdx && window.FusionHinweis?.betrifft(p)) window.FusionHinweis.zeige(); /* Pipo 10.12.: Hinweis Schwende-Rüte (nur Schülerbereich) */
  let tasks = usable(p).filter((a, i) => !onlyIdx || onlyIdx.includes(i));
  if (!tasks.length) return;
  let idx = tasks.map(a => usable(p).indexOf(a));
  if (mixed){ const o = shuf(tasks.map((a, i) => i)); idx = o.map(i => idx[i]); tasks = o.map(i => mixTask(tasks[i])); }
  /* Pipo 7.12.: in Französisch zählt Gross-/Kleinschreibung nie (alle Eingaben, auch Lücken) */
  if (/^fran/i.test(String(p.fach || "").trim())) tasks = tasks.map(a => Object.assign({}, a, { klein: true }));
  close(true);
  P = { p, id, full: !onlyIdx, idx, tasks, i: 0, st: tasks.map(a => T[a.typ].init(a)), done: [], loes: [], res: [], leer: [], tipp: false, end: false, intro: p.karte === true || p.karte === false };
  ov = document.createElement("div"); ov.className = "pov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", p.name);
  ov.style.setProperty("--fc", colOf(fachOf(p)));
  document.body.append(ov); document.body.classList.add("pov-open"); themeOn();
  ["click", "input", "pointerdown", "pointermove", "pointerup"].forEach(t => ov.addEventListener(t, onEvt));
  draw();
}
function close(quiet){ if (!ov) return; ov.remove(); ov = null; themeOff(); P = null; quitArm = false; document.body.classList.remove("pov-open"); if (!quiet) refresh(); }

function draw(){
  if (!ov) return;
  const keep = ov.querySelector(".pbody")?.scrollTop || 0;
  /* Pipo 7.12.: nie selber nach oben springen. Das schon geladene Bild wiederverwenden, sonst ist es kurz 0 hoch und die Scrollposition geht verloren */
  const oldImg = ov.querySelector(".pbild img");
  const n = P.tasks.length, doneN = P.done.filter(Boolean).length;
  const head = `<header class="phead"><button class="picon" data-p="quit" aria-label="Übungsprüfung beenden" title="Beenden (Esc)">${quitArm ? "<span class=\"pquit\">Wirklich beenden?</span>" : IC.x}</button>
    <div class="pprog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${doneN}"><i style="width:${(P.end ? 1 : doneN / n) * 100}%"></i></div>
    <span class="ppos">${P.end ? "Auswertung" : `${P.i + 1} / ${n}`}</span></header>`;
  if (P.end){ ov.innerHTML = head + endView(); return; }
  if (P.intro){ ov.innerHTML = head + introView(); ov.querySelector('[data-p="introok"]')?.focus(); return; }
  const a = P.tasks[P.i], Ty = T[a.typ], st = P.st[P.i], c = { done: !!P.done[P.i], loes: !!P.loes[P.i] };
  const auftrag = a.auftrag || Ty.auftrag, r = P.res[P.i];
  let fb = "";
  if (c.done){ const full = r.p >= r.max;
    fb = `<div class="pfb ${full ? "pgood" : r.p > 0 ? "phalf" : "pbadf"}" role="status"><b>${full ? "Richtig!" : r.p > 0 ? "Teilweise richtig" : "Leider nicht richtig"}</b><span>${pts(r.p)} von ${pts(r.max)} ${r.max === 1 ? "Punkt" : "Punkten"}</span></div>`; }
  /* Pipo 3.12.: Zurück-Knopf zur vorherigen Aufgabe (bereits geprüfte bleiben geprüft) */
  const backB = P.i > 0 ? `<button class="pxbtn pback" data-p="prev" aria-label="Zurück zur vorherigen Aufgabe" title="Zurück">${IC.back}<span>Zurück</span></button>` : "";
  const acts = backB + (c.done ? `${r.p < r.max ? `<button class="pxbtn" data-p="loes" aria-pressed="${c.loes}">${IC.eye}${c.loes ? "Lösung verbergen" : "Lösung zeigen"}</button>` : ""}<button class="pxbtn pgo" data-p="next">${P.i < n - 1 ? "Weiter" : "Auswertung"}</button>`
    : `<button class="pxbtn pgo" data-p="check">Prüfen</button>`);
  const foot = Ty.foot ? Ty.foot(a, st, c) : "";
  ov.innerHTML = head + `<div class="pbody"><div class="ptask pt-${a.typ}">
      <div class="pauf"><h2>${md(auftrag)}</h2></div>
      ${a.lesetext ? `<div class="plese">${md(a.lesetext)}</div>` : ""}
      ${a.bild ? `<figure class="pbild${P.gross ? " pgross" : ""}"><button type="button" data-p="bild" aria-label="${P.gross ? "Bild verkleinern" : "Bild vergrössern"}"><img src="${E(bildSrc(a.bild))}" alt="${E(a.bildtext || "Bild zur Aufgabe")}"></button><figcaption>Antippen zum Vergrössern</figcaption></figure>` : ""}
      ${a.tipp ? `<button class="ptippb" data-p="tipp" aria-expanded="${P.tipp}">${IC.bulb}Tipp</button>` : ""}
      ${a.tipp && P.tipp ? `<p class="ptipp">${md(a.tipp)}</p>` : ""}
      <div class="pwork">${Ty.view(a, st, c)}</div></div></div>
    <footer class="pfoot${Ty.pad && !c.done ? " ppadf" : ""}">${foot ? `<div class="pfx">${foot}</div>` : ""}${fb}<div class="pacts">${acts}</div></footer>`;
  const ni = ov.querySelector(".pbild img"); if (ni && oldImg && oldImg.complete && oldImg.naturalHeight && oldImg.getAttribute("src") === ni.getAttribute("src")) ni.replaceWith(oldImg);
  const b = ov.querySelector(".pbody"); if (b) b.scrollTop = keep;
}
/* Pipo 4.12.: Fenster vor dem Start, ob die Schulkarte erlaubt ist (Feld karte: true / false) */
const KARTE = { ja: ["Mit Karte", "Du darfst deine Schulkarte und deinen Massstreifen brauchen.", "Leg sie jetzt bereit."],
  nein: ["Ohne Karte", "Bei dieser Übungsprüfung darfst du die Schulkarte nicht brauchen.", "Leg die Karte weg und löse alles aus dem Kopf."] };
const kartenIcon = ja => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14l15-5 18 6 15-5v40l-15 5-18-6-15 5z" fill="#fbe3cf" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M23 9v40M41 15v40" fill="none" stroke="currentColor" stroke-width="3"/>${ja ? "" : `<path d="M6 58L58 6" stroke="#c8452c" stroke-width="6" stroke-linecap="round"/>`}</svg>`;
function introView(){ const ja = P.p.karte === true, k = KARTE[ja ? "ja" : "nein"];
  return `<div class="pbody"><div class="pintro ${ja ? "pkja" : "pknein"}" role="alertdialog" aria-labelledby="pintroT">
    <div class="pkic">${kartenIcon(ja)}</div><h2 id="pintroT">${k[0]}</h2><p><b>${k[1]}</b></p><p>${k[2]}</p>
    <button class="pxbtn pgo" data-p="introok">Verstanden, los geht's</button></div></div>`; }
const kartenTag = p => p.karte === true ? `<span class="pstufe pkarte">Mit Karte</span>` : p.karte === false ? `<span class="pstufe pkarte pohne">Ohne Karte</span>` : "";
function endView(){
  const tot = P.res.reduce((s, r) => s + (r?.p || 0), 0), max = P.res.reduce((s, r) => s + (r?.max || 0), 0), pct = max ? Math.round(tot / max * 100) : 0, nt = note(tot, max);
  const wrong = P.res.map((r, i) => r && r.p < r.max ? P.idx[i] : null).filter(x => x != null);
  return `<div class="pbody"><div class="pend">
    <div class="pring" style="--v:${pct}"><b>${pct} %</b></div>
    <h2>${pct >= 90 ? "Hervorragend!" : pct >= 70 ? "Gut gemacht!" : pct >= 50 ? "Schon recht gut!" : "Weiter üben!"}</h2>
    <p class="pscore"><b>${pts(PA.half(tot))}</b> von ${pts(max)} Punkten${P.full ? ` · Note <b>${pts(nt)}</b>` : ""}</p>
    ${P.full ? lohnHTML(P.lohn) : ""}
    <ol class="plist">${P.tasks.map((a, i) => { const r = P.res[i]; return `<li class="${r.p >= r.max ? "ok" : r.p > 0 ? "half" : "bad"}"><span>${md(a.auftrag || T[a.typ].auftrag)}</span><b>${pts(r.p)} / ${pts(r.max)}</b></li>`; }).join("")}</ol>
    <div class="pendb">${wrong.length ? `<button class="pxbtn pgo" data-p="wrong">${IC.again}Fehler nochmals üben</button>` : ""}<button class="pxbtn${wrong.length ? "" : " pgo"}" data-p="again">${IC.again}Ganze Übungsprüfung nochmals</button><button class="pxbtn" data-p="quitnow">Fertig</button></div>
  </div></div>`;
}
/* Pipo 3.12.: wurde eine Aufgabe leer abgegeben (zu schnell getippt), darf man sie mit «Zurück» nochmals lösen */
const filled = x => x != null && (typeof x === "string" ? x.trim() !== "" : Array.isArray(x) ? x.some(filled) : typeof x === "object" ? Object.values(x).some(filled) : true);
const isEmpty = st => !(filled(st.v) || (Array.isArray(st.at) && st.at.some(i => i >= 0)) || st.line?.length || (st.link && Object.keys(st.link).length) || st.found?.length);
function finishTask(){
  P.leer[P.i] = isEmpty(P.st[P.i]);
  const a = P.tasks[P.i]; P.res[P.i] = PA.score(a, P.st[P.i]); P.done[P.i] = true; draw();
}
/* Sterne für die Läden (Schach, Kartenspiel, Rennen; Zählung in schach/sterne.js).
   Erster Durchgang: das beste Ergebnis gibt Sterne (tafel.pruefStand). Pipo 17.12.: auch beim WIEDERHOLEN gibt es
   jedes Mal Sterne, je besser, desto mehr: ab 50 % 2, ab 70 % 4, ab 90 % 6, 100 % 8 (gleiche Stufen wie beim ersten Mal).
   Gespeichert in tafel.pruefSterne {id: Summe} (geht mit dem Konto mit). Damit niemand eine kurze Prüfung endlos
   durchklickt, zählen pro Prüfung höchstens 3 Wiederholungen am Tag (tafel.pruefSterneTag). Nur veröffentlichte Prüfungen. */
const RKEY = "tafel.pruefSterne", RTKEY = "tafel.pruefSterneTag", PRO_TAG = 3;
const sterneFuer = q => q >= 1 ? 8 : q >= 0.9 ? 6 : q >= 0.7 ? 4 : q >= 0.5 ? 2 : 0;
/* lohn: 2 an der Prüfung = doppelte Sterne (Pipo 18.12., Textverständnis: «länger, aber mehr Sterne»).
   Der Grundbetrag fürs beste Ergebnis kommt aus tafel.pruefStand (schach/sterne.js), der Zuschlag in tafel.pruefSterne. */
const faktor = p => Math.max(1, Math.min(3, Math.round(+p.lohn || 1)));
const extra = (id, n) => { if (n > 0){ const r = LS.get(RKEY, {}) || {}; r[id] = Math.min(100000, (+r[id] || 0) + n); LS.set(RKEY, r); } };
function lohn(id, q, wiederholt){
  const f = faktor(P.p), n = sterneFuer(q) * f;
  if (!P.p.pub || P.p.test) return null;
  if (!wiederholt){ extra(id, n - sterneFuer(q)); return { n, erst: true, f }; }
  const tag = new Date().toISOString().slice(0, 10), t = LS.get(RTKEY, {}) || {}, h = t.tag === tag && t.z && typeof t.z === "object" ? t.z : {};
  if ((+h[id] || 0) >= PRO_TAG) return { n: 0, voll: true }; /* (ein neuer Bestwert zählt trotzdem, siehe toEnd) */
  if (!n) return { n: 0 };
  h[id] = (+h[id] || 0) + 1; LS.set(RTKEY, { tag, z: h });
  extra(id, n);
  return { n, f };
}
const lohnHTML = l => !l ? "" : l.voll && !l.n ? `<p class="plohn aus">Heute hast du diese Übungsprüfung schon 3-mal wiederholt. Morgen gibt es wieder Sterne dafür.</p>`
  : l.n ? `<p class="plohn"><b>+${l.n} ★</b> ${l.erst ? "Sterne für dein Ergebnis" : "Sterne fürs Wiederholen"}${l.f > 1 ? ` (${l.f === 2 ? "doppelte" : "dreifache"} Sterne)` : ""}. Je besser du bist, desto mehr Sterne gibt es.</p>`
  : `<p class="plohn aus">Ab 50 % gibt es Sterne. Versuch es nochmals!</p>`;
function toEnd(){
  P.end = true;
  if (P.full){ const tot = P.res.reduce((s, r) => s + r.p, 0), max = P.res.reduce((s, r) => s + r.max, 0), s = stand(), o = s[P.id] || {}, wiederholt = !!(o.b && o.b[1] > 0), vorher = wiederholt ? sterneFuer(o.b[0] / o.b[1]) : 0;
    o.l = [PA.half(tot), max]; if (!o.b || tot / max > o.b[0] / o.b[1]) o.b = [PA.half(tot), max]; s[P.id] = o; LS.set(SKEY, s); 
    if (P.p.pub && !P.p.test && max) window.PruefSchnitt?.eintragen(P.id, tot / max * 100);
    P.lohn = max ? lohn(P.id, tot / max, wiederholt) : null;
    /* neuer Bestwert gibt zusätzlich die Differenz der Best-Sterne */
    if (P.lohn && wiederholt){ const d = Math.max(0, sterneFuer(o.b[0] / o.b[1]) - vorher), f = faktor(P.p); P.lohn.n += d * f; extra(P.id, d * (f - 1)); } }
  draw(); ov.querySelector(".pbody")?.scrollTo(0, 0);
}
/* Bild-Lupe (Pipo 8.12.: «vergrössern geht nicht» auf dem Handy): Vollbild, Zoomen mit +/−, Doppeltipp, zwei Fingern
   oder Mausrad, Verschieben mit dem Finger. Schliessen mit ✕ oder Zurück-Taste (Escape). */
function zoomBild(img){
  if (!img) return;
  const z = document.createElement("div"); z.className = "pzoom"; z.setAttribute("role", "dialog"); z.setAttribute("aria-label", "Bild vergrössert");
  z.innerHTML = `<div class="pzbar"><button type="button" data-z="minus" aria-label="Verkleinern">−</button><button type="button" data-z="plus" aria-label="Vergrössern">+</button><button type="button" data-z="zu" aria-label="Schliessen">✕</button></div><div class="pzarea"><img alt=""></div><p class="pzhint">Mit zwei Fingern zoomen, mit einem Finger verschieben</p>`;
  const im = z.querySelector("img"), area = z.querySelector(".pzarea");
  im.src = img.currentSrc || img.src; im.alt = img.alt;
  document.body.appendChild(z);
  let s = 1, x = 0, y = 0; const pts = new Map(); let pinch = null, lastTap = 0;
  const fit = () => { const r = area.getBoundingClientRect(); return { w: r.width, h: r.height }; };
  /* Breite statt scale(): so zeichnet auch iOS die SVG-Karte beim Zoomen scharf neu */
  let w0 = 0, h0 = 0;
  const base = () => { const { w, h } = fit(), nw = im.naturalWidth || 4, nh = im.naturalHeight || 3, k = Math.min(w / nw, h / nh); w0 = nw * k; h0 = nh * k; };
  const clamp = () => { const { w, h } = fit(), bw = w0 * s, bh = h0 * s;
    const mx = Math.max(0, (bw - w) / 2), my = Math.max(0, (bh - h) / 2); x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y)); };
  const show = () => { if (!w0) base(); clamp(); im.style.width = w0 * s + "px"; im.style.height = h0 * s + "px"; im.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; };
  const zoomAt = (ns, cx, cy) => { ns = Math.min(6, Math.max(1, ns)); const r = area.getBoundingClientRect();
    const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2); x = px - (px - x) * ns / s; y = py - (py - y) * ns / s; s = ns; show(); };
  const mid = () => { const r = area.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const zu = () => { z.remove(); document.removeEventListener("keydown", key, true); };
  const key = e => { if (e.key === "Escape"){ e.stopPropagation(); e.preventDefault(); zu(); } };
  document.addEventListener("keydown", key, true);
  z.addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (!b) return; const k = b.dataset.z;
    if (k === "zu") zu(); else zoomAt(s * (k === "plus" ? 1.6 : 1 / 1.6), ...mid()); });
  area.addEventListener("wheel", e => { e.preventDefault(); zoomAt(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); }, { passive: false });
  area.addEventListener("pointerdown", e => { area.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s }; }
    else if (pts.size === 1){ const t = Date.now(); if (t - lastTap < 300){ zoomAt(s > 1.5 ? 1 : 2.5, e.clientX, e.clientY); lastTap = 0; } else lastTap = t; } });
  area.addEventListener("pointermove", e => { const o = pts.get(e.pointerId); if (!o) return; const n = { x: e.clientX, y: e.clientY }; pts.set(e.pointerId, n);
    if (pts.size === 2 && pinch){ const [a, b] = [...pts.values()]; zoomAt(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); }
    else if (pts.size === 1){ x += n.x - o.x; y += n.y - o.y; show(); } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  area.addEventListener("pointerup", up); area.addEventListener("pointercancel", up);
  im.addEventListener("load", () => { base(); show(); }); if (im.complete && im.naturalWidth){ base(); show(); }
  window.addEventListener("resize", () => { if (z.isConnected){ base(); show(); } });
  z.querySelector('[data-z="zu"]').focus();
}

function onEvt(e){
  if (!P) return;
  const b = e.type === "click" ? e.target.closest("[data-p]") : null;
  if (b){ const k = b.dataset.p;
    if (k === "quit"){ if (P.end || quitArm || !P.done.some(Boolean)) close(); else { quitArm = true; draw(); setTimeout(() => { if (quitArm){ quitArm = false; draw(); } }, 3000); } return; }
    if (k === "quitnow"){ close(); return; }
    if (k === "introok"){ P.intro = false; draw(); return; }
    if (k === "tipp"){ P.tipp = !P.tipp; draw(); return; }
    if (k === "bild"){ zoomBild(b.querySelector("img")); return; }
    if (k === "check"){ finishTask(); return; }
    if (k === "loes"){ P.loes[P.i] = !P.loes[P.i]; draw(); return; }
    if (k === "prev"){ if (P.i > 0){ P.i--; P.tipp = false; P.gross = false;
      const j = P.i; if (P.done[j] && P.leer[j]){ P.done[j] = false; P.res[j] = undefined; P.loes[j] = false; P.leer[j] = false; P.st[j] = T[P.tasks[j].typ].init(P.tasks[j]); }
      draw(); ov.querySelector(".pbody")?.scrollTo(0, 0); } return; }
    if (k === "next"){ if (P.i < P.tasks.length - 1){ P.i++; P.tipp = false; P.gross = false; draw(); ov.querySelector(".pbody")?.scrollTo(0, 0); } else toEnd(); return; }
    if (k === "again"){ start(P.id, null, true); return; }
    if (k === "wrong"){ const w = P.res.map((r, i) => r.p < r.max ? P.idx[i] : null).filter(x => x != null); start(P.id, w, true); return; }
  }
  if (P.end || P.intro) return;
  const a = P.tasks[P.i], Ty = T[a.typ], c = { done: !!P.done[P.i], loes: !!P.loes[P.i] };
  if (c.done && e.type !== "click") return;
  /* Zeigerereignisse nur für Typen, die Ziehen brauchen (Wortgitter); alle anderen reagieren auf Klicks */
  if (e.type.startsWith("pointer") && !Ty.pointer) return;
  if (!e.type.startsWith("pointer") && Ty.pointer && e.type !== "input") return;
  if (e.type === "pointerdown" && e.target.closest?.("[data-rc]")) e.preventDefault();
  const r = Ty.on?.(e, a, P.st[P.i], c);
  if (r) draw(); /* Pipo 7.12.: kein automatisches Scrollen mehr, die Kinder scrollen selbst */
}
addEventListener("keydown", e => {
  if (!ov || !P) return;
  if (e.key === "Escape"){ e.preventDefault(); ov.querySelector('[data-p="quit"]')?.click(); return; }
  if (P.intro){ if (e.key === "Enter"){ e.preventDefault(); P.intro = false; draw(); } return; }
  if (P.end) return;
  const a = P.tasks[P.i], Ty = T[a.typ], done = !!P.done[P.i];
  if (!done && Ty.key?.(e, a, P.st[P.i], { done })){ e.preventDefault(); e.stopPropagation(); if (Ty.pad) draw(); return; }
  if (e.key === "Enter" && !e.shiftKey){ const go = ov.querySelector(".pacts .pgo"); if (go){ e.preventDefault(); go.click(); } }
  e.stopPropagation();
}, true);

/* =====================================================================
   BEREICH «PRÜFUNGEN» IN DER ÜBERSICHT
   ===================================================================== */
let fachSel = LS.get(FKEY, ""), editId = null, delArm = null, flash = "", openTask = null, druckId = null;
document.addEventListener("pschnitt", () => { if (!P && !editId) refresh(); });
const refresh = () => { if (typeof sec !== "undefined" && sec === "pruefungen" && !$("#home").hidden) renderHome(); };

function render(m){
  if (editId && !own().some(p => p.id === editId)) editId = null;
  if (editId) return renderEdit(m);
  /* Pipo 4.12.: «Teil 1» vor «Teil 2» */
  const teilOf = p => +((/\bTeil\s*(\d+)/i.exec(p.name || "") || [])[1] || 0);
  const list = all(), faecher = [...new Set(list.map(fachOf))].sort((x, y) => fachOrder(x) - fachOrder(y) || x.localeCompare(y, "de"));
  if (fachSel && !faecher.includes(fachSel)) fachSel = "";
  const groups = faecher.filter(f => !fachSel || f === fachSel).map(f => ({ f, ps: list.filter(p => fachOf(p) === f).map((p, i) => [p, i]).sort((a, b) => teilOf(a[0]) - teilOf(b[0]) || starsOf(a[0]) - starsOf(b[0]) || a[1] - b[1]).map(x => x[0]) }));
  m.innerHTML = `<section class="psec">
    <div class="hello"><span class="hi" style="color:var(--peach)">${svg("pruefung")}</span><div style="position:relative;z-index:1;flex:1;min-width:0"><h1>Übungsprüfungen</h1>
      <div class="date">Nach Fächern geordnet${list.length ? ` · ${list.length} ${list.length === 1 ? "Übungsprüfung" : "Übungsprüfungen"}` : ""}</div></div></div>
    <div class="kacts"><button class="kbtn kpri" data-pn>${IC.plus}Neue Übungsprüfung</button><button class="kbtn" data-pup title="Datei mit Übungsprüfungen (.json) hochladen">${IC.upl}Hochladen</button></div>
    ${faecher.length > 1 ? `<div class="kchips" role="group" aria-label="Nach Fach filtern"><button data-pf="" aria-pressed="${!fachSel}">Alle Fächer</button>${faecher.map(f => `<button data-pf="${E(f)}" aria-pressed="${fachSel === f}" style="--fc:${colOf(f)}"><i class="pfdot"></i>${E(f)}</button>`).join("")}</div>` : ""}
    <p class="kmini kfmsg"${flash ? "" : " hidden"}>${E(flash)}</p>
    ${groups.map(g => `<div class="kgroup"><div class="pgh" style="--fc:${colOf(g.f)}"><i class="pfdot"></i><h2>${E(g.f)}</h2></div>
      <div class="klist">${g.ps.map(card).join("")}</div></div>`).join("")}
    ${list.length ? "" : `<div class="kempty2"><p>${"Noch keine Prüfungen. Erstelle eine eigene Prüfung mit Aufgaben für jedes Fach."}</p></div>`}
  </section>`;
  flash = "";
  m.onclick = e => {
    if (e.target.closest("[data-pn]")){ const p = { id: uid(), name: "Neue Übungsprüfung", fach: fachSel && fachSel !== NOF ? fachSel : "", thema: "", tasks: [] }; saveOwn([p, ...own()]); editId = p.id; openTask = null; renderHome(); setTimeout(() => { const n = $(".pename"); n?.focus(); n?.select(); }, 30); return; }
    if (e.target.closest("[data-pup]")){ upload(); return; }
    const fc = e.target.closest("[data-pf]"); if (fc){ fachSel = fc.dataset.pf; LS.set(FKEY, fachSel); renderHome(); return; }
    const cd = e.target.closest(".pcard"); if (!cd) return; const id = cd.dataset.id;
    if (e.target.closest("[data-ps]")){ start(id, null, !!stand()[id]); return; }
    if (e.target.closest("[data-pdr]")){ druckId = druckId === id ? null : id; renderHome(); return; }
    const dr = e.target.closest("[data-pdx]"); if (dr){ const p = get(id); druckId = null; renderHome(); if (p) window.PruefDruck?.drucken(p, usable(p), dr.dataset.pdx === "2"); return; }
    if (e.target.closest("[data-pe]")){ editId = id; openTask = null; renderHome(); m.scrollTo?.({ top: 0 }); return; }
    if (e.target.closest("[data-pc]")){ const p = get(id); if (!p) return; const c = JSON.parse(JSON.stringify(p)); delete c.pub; delete c.fuer; c.id = uid(); c.name = p.name + " (Kopie)";
      saveOwn([c, ...own()]); editId = c.id; openTask = null; renderHome(); m.scrollTo?.({ top: 0 }); return; }
    if (e.target.closest("[data-pd]")){
      if (delArm === id){ saveOwn(own().filter(p => p.id !== id)); const s = stand(); delete s[id]; LS.set(SKEY, s); delArm = null; }
      else { delArm = id; setTimeout(() => { if (delArm === id){ delArm = null; refresh(); } }, 3000); }
      renderHome(); }
  };
}
/* Pipo 1.12.: einfache Übungsprüfungen zuerst (★ vor ★★ vor ★★★), ohne Sterne danach in bisheriger Reihenfolge */
/* sterneVon: 4 = vier Stufen (Pipo 3.12., Dis donc! Unité 2), sonst drei */
const vonOf = p => Math.min(5, Math.max(3, Math.round(+p.sterneVon || 3)));
const starsOf = p => { const n = Math.round(+p.sterne || 0); return n >= 1 && n <= vonOf(p) ? n : 9; };
const rotOf = p => p.fach === "Ferientraining Deutsch" ? ` style="color:${colOf(p.fach)}"` : ""; /* Pipo 18.12.: rot statt gelb */
const lohnTag = p => +p.lohn > 1 ? `<span class="pstufe plohntag" style="background:${colOf(p.fach)};color:#fff">${+p.lohn === 2 ? "Doppelte" : "Dreifache"} Sterne</span>` : "";
const sterneHTML = p => { const v = vonOf(p), n = Math.max(0, Math.min(v, Math.round(+p.sterne || 0))); return n ? `<span class="psterne"${rotOf(p)} role="img" aria-label="Schwierigkeit ${n} von ${v}" title="Schwierigkeit ${n} von ${v}">${"★".repeat(n)}<i>${"★".repeat(v - n)}</i></span>` : ""; };
function card(p){
  const n = usable(p).length, max = maxOf(p), s = stand()[p.id];
  return `<div class="kdeck pcard" data-id="${p.id}" style="--fc:${colOf(fachOf(p))}">
    <button class="kdhead" data-ps ${n ? "" : "disabled"} aria-label="${E(p.name)} starten"><span class="kdt"><b>${E(p.name)}</b>${p.stufe ? `<span class="pstufe">${E(p.stufe)}</span>` : ""}${kartenTag(p)}${lohnTag(p)}${p.test ? `<span class="pstufe ptest" title="Noch nicht im Schülerbereich">Test</span>` : ""}${s ? `<span class="kdpct" title="Bestes Ergebnis">${Math.round(s.b[0] / s.b[1] * 100)} %</span>` : ""}</span>
      ${p.thema ? `<span class="pthema">${E(p.thema)}</span>` : ""}
      ${sterneHTML(p)}
      <small>${nA(n)} · ${pts(max)} Punkte${p.pub ? ` · <span class="kpub">${p.test ? "Noch nicht im Schülerbereich" : "Veröffentlicht"}</span>` : ""}</small>
      ${window.PruefSchnitt?.text(p.id) ? `<small class="pschnitt">${window.PruefSchnitt.text(p.id)}</small>` : ""}
      ${s ? `<small class="pres">Zuletzt ${pts(s.l[0])} von ${pts(s.l[1])} · Bestes ${pts(s.b[0])} von ${pts(s.b[1])}</small>` : ""}</button>
    <div class="krowb"><button class="kbtn kpri" data-ps ${n ? "" : "disabled"}>${IC.play}Starten</button>
      ${p.pub ? `<button class="kbtn" data-pc title="Eine eigene Kopie zum Bearbeiten anlegen">${IC.copy}Kopie</button>` : `<button class="kbtn" data-pe>${IC.pen}Bearbeiten</button>
      <button class="kbtn kdel" data-pd aria-label="Übungsprüfung löschen" title="Löschen">${delArm === p.id ? "Wirklich löschen?" : IC.trash}</button>`}
      ${n && window.PruefDruck ? `<button class="kbtn" data-pdr aria-expanded="${druckId === p.id}" aria-label="Drucken" title="Als Arbeitsblatt drucken">${IC.printer}</button>` : ""}</div>
    ${druckId === p.id ? `<div class="krowb pdrw"><button class="kbtn" data-pdx="1">Arbeitsblatt</button><button class="kbtn" data-pdx="2">Mit Lösungen</button></div>` : ""}</div>`;
}

/* ---------- Hochladen / Herunterladen ---------- */
const fname = n => String(n || "Pruefung").replace(/[\\/:*?"<>|]+/g, "-").trim() || "Pruefung";
function download(p){
  const c = JSON.parse(JSON.stringify(p)); delete c.pub;
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "pruefungen", version: 1, pruefungen: [c] }, null, 1)], { type: "application/json" }));
  a.download = fname(p.name) + ".json"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const str = (v, n) => typeof v === "string" ? v.slice(0, n) : typeof v === "number" || typeof v === "boolean" ? v : undefined;
function cleanTask(a){
  if (!a || !T[a.typ]) return null; const o = { id: uid(), typ: a.typ };
  ["auftrag", "lesetext", "tipp", "punkte", ...T[a.typ].felder.map(f => f.k)].forEach(k => { const v = str(a[k], 20000); if (v !== undefined && v !== "") o[k] = v; });
  return o;
}
function upload(){
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
  i.onchange = async () => { const f = i.files[0]; if (!f) return;
    try{ const j = JSON.parse(await f.text()), list = Array.isArray(j) ? j : j.pruefungen || (j.tasks ? [j] : []);
      const ps = list.map(p => ({ id: uid(), name: String(p.name || "Übungsprüfung").slice(0, 100), fach: String(p.fach || "").slice(0, 40), thema: String(p.thema || "").slice(0, 120), tasks: (p.tasks || []).map(cleanTask).filter(Boolean) })).filter(p => p.tasks.length);
      if (!ps.length) throw 0;
      saveOwn([...ps, ...own()]); flash = ps.length === 1 ? `«${ps[0].name}» hochgeladen.` : `${ps.length} Übungsprüfungen hochgeladen.`;
    }catch(e){ flash = "Diese Datei enthält keine Übungsprüfung."; }
    renderHome(); };
  i.click();
}

/* ---------- Bearbeiten ---------- */
const GRUPPEN = ["Mathematik", "Sprache", "Alle Fächer"];
function renderEdit(m){
  const p = own().find(x => x.id === editId);
  const typeOpts = GRUPPEN.map(g => `<optgroup label="${g}">${Object.entries(T).filter(([, t]) => t.gruppe === g).map(([k, t]) => `<option value="${k}">${E(t.name)}</option>`).join("")}</optgroup>`).join("");
  const faecher = [...new Set([...FAECHER.map(f => f[0]), ...all().map(x => String(x.fach || "").trim()).filter(Boolean)])];
  m.innerHTML = `<section class="psec pedit">
    <button class="kbackl" data-pback>${IC.back}Alle Übungsprüfungen</button>
    <div class="kecard">
      <div class="kemeta"><label class="kelbl">Name der Übungsprüfung<input class="pename" data-pk="name" value="${E(p.name)}" maxlength="100"></label>
        <label class="kelbl">Fach<input data-pk="fach" value="${E(p.fach || "")}" maxlength="40" list="pFaecher" placeholder="z. B. Mathematik"><datalist id="pFaecher">${faecher.map(f => `<option value="${E(f)}">`).join("")}</datalist></label></div>
      <label class="kelbl">Thema (freiwillig)<input data-pk="thema" value="${E(p.thema || "")}" maxlength="120" placeholder="z. B. Division mit zweistelligem Teiler"></label>
      <div class="kehead"><h2>Aufgaben <span class="kcount">${p.tasks.length}</span></h2><span class="kmini">${pts(maxOf(p))} Punkte</span></div>
      <p class="kmini kfmsg"${flash ? "" : " hidden"}>${E(flash)}</p>
      <div class="ptasks">${p.tasks.map((a, i) => taskEditor(a, i, p.tasks.length)).join("")}</div>
      <div class="padd"><select class="hsel" id="pType" aria-label="Aufgabentyp">${typeOpts}</select><button class="kbtn kpri" data-padd>${IC.plus}Aufgabe hinzufügen</button></div>
    </div>
    <div class="kfoot"><button class="kbtn kpri" data-pback>${IC.ok}Fertig</button><button class="kbtn" data-pplay ${usable(p).length ? "" : "disabled"}>${IC.play}Starten</button><button class="kbtn" data-pdl>${IC.dl}Herunterladen</button></div>
  </section>`;
  flash = "";
  const cur = () => { const a = own(); return [a, a.find(x => x.id === editId)]; };
  m.querySelectorAll("textarea").forEach(grow);
  m.oninput = m.onchange = e => {
    const t = e.target, [a, pp] = cur(); if (!pp) return;
    if (t.dataset.pk){ pp[t.dataset.pk] = t.value.trim() || (t.dataset.pk === "name" ? "Ohne Namen" : ""); saveOwn(a); return; }
    const box = t.closest(".pte"); if (!box) return; const task = pp.tasks.find(x => x.id === box.dataset.t); if (!task) return;
    const k = t.dataset.tk; if (!k) return;
    task[k] = t.type === "checkbox" ? t.checked : t.value;
    if (t.tagName === "TEXTAREA") grow(t);
    saveOwn(a);
    const err = T[task.typ].ok?.(task) || ""; const em = box.querySelector(".pterr"); em.textContent = err; em.hidden = !err;
    box.querySelector(".ptsum small").textContent = summary(task);
    const pl = m.querySelector("[data-pplay]"); if (pl) pl.disabled = !usable(pp).length;
  };
  m.onclick = e => {
    const b = e.target.closest("button,summary"); if (!b) return;
    const [a, pp] = cur(); if (!pp) return;
    if ("pback" in b.dataset){ editId = null; renderHome(); m.scrollTo?.({ top: 0 }); return; }
    if ("pplay" in b.dataset){ start(pp.id); return; }
    if ("pdl" in b.dataset){ download(pp); return; }
    if ("padd" in b.dataset){ const typ = $("#pType", m).value, t = { id: uid(), typ };
      T[typ].felder.forEach(f => { if (f.def) t[f.k] = f.def; if (f.t === "select") t[f.k] = f.opts[0][0]; });
      pp.tasks.push(t); saveOwn(a); openTask = t.id; renderHome(); setTimeout(() => m.querySelector(`.pte[data-t="${t.id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 30); return; }
    const box = b.closest(".pte"); if (!box) return; const i = pp.tasks.findIndex(x => x.id === box.dataset.t); if (i < 0) return;
    if (b.tagName === "SUMMARY"){ setTimeout(() => { openTask = box.open ? box.dataset.t : null; }, 0); return; }
    if ("tup" in b.dataset && i > 0){ [pp.tasks[i - 1], pp.tasks[i]] = [pp.tasks[i], pp.tasks[i - 1]]; saveOwn(a); renderHome(); return; }
    if ("tdown" in b.dataset && i < pp.tasks.length - 1){ [pp.tasks[i + 1], pp.tasks[i]] = [pp.tasks[i], pp.tasks[i + 1]]; saveOwn(a); renderHome(); return; }
    if ("tdel" in b.dataset){ if (delArm === box.dataset.t){ pp.tasks.splice(i, 1); saveOwn(a); delArm = null; } else { delArm = box.dataset.t; setTimeout(() => { if (delArm === box.dataset.t){ delArm = null; refresh(); } }, 3000); } renderHome(); return; }
    if ("ttry" in b.dataset){ if (!T[pp.tasks[i].typ].ok?.(pp.tasks[i])) start(pp.id, [usable(pp).indexOf(pp.tasks[i])]); return; }
  };
}
const grow = t => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 420) + "px"; };
function summary(a){ const t = T[a.typ]; return (a.auftrag || t.auftrag) + (t.ok?.(a) ? " · unvollständig" : ""); }
function taskEditor(a, i, n){
  const t = T[a.typ], err = t.ok?.(a) || "";
  const field = f => { const v = a[f.k] ?? "";
    if (f.t === "check") return `<label class="pcheck"><input type="checkbox" data-tk="${f.k}" ${v ? "checked" : ""}> ${E(f.l)}</label>`;
    if (f.t === "select") return `<label class="kelbl">${E(f.l)}<select class="hsel" data-tk="${f.k}">${f.opts.map(([k, l]) => `<option value="${k}" ${v === k ? "selected" : ""}>${E(l)}</option>`).join("")}</select></label>`;
    if (f.t === "area") return `<label class="kelbl">${E(f.l)}<textarea data-tk="${f.k}" rows="4" placeholder="${E(f.ph || "")}" spellcheck="false">${E(v)}</textarea>${f.help ? `<small class="kmini">${E(f.help)}</small>` : ""}</label>`;
    return `<label class="kelbl">${E(f.l)}<input data-tk="${f.k}" value="${E(v)}" ${f.t === "num" ? 'inputmode="decimal"' : ""} placeholder="${E(f.ph || "")}"></label>`; };
  return `<details class="pte" data-t="${a.id}" ${openTask === a.id ? "open" : ""}>
    <summary class="ptsum"><span class="ptn">${i + 1}</span><span class="ptl"><b>${E(t.name)}</b><small>${E(summary(a))}</small></span>${IC.down}</summary>
    <div class="ptbody">
      <div class="ptgrid">${t.felder.map(field).join("")}</div>
      <p class="pterr"${err ? "" : " hidden"}>${E(err)}</p>
      <div class="ptgrid ptmeta"><label class="kelbl">Auftrag<input data-tk="auftrag" value="${E(a.auftrag || "")}" placeholder="${E(t.auftrag)}"></label>
        <label class="kelbl">Punkte<input data-tk="punkte" value="${E(a.punkte ?? "")}" inputmode="decimal" placeholder="automatisch"></label>
        <label class="kelbl ptwide">Tipp (freiwillig)<input data-tk="tipp" value="${E(a.tipp || "")}" placeholder="Hilfe, die man aufdecken kann"></label></div>
      <div class="krowb"><button class="kbtn" data-ttry>${IC.play}Ausprobieren</button><span style="flex:1"></span>
        <button class="kicon" data-tup ${i ? "" : "disabled"} aria-label="Nach oben" title="Nach oben">${IC.up}</button><button class="kicon" data-tdown ${i < n - 1 ? "" : "disabled"} aria-label="Nach unten" title="Nach unten">${IC.down}</button>
        <button class="kbtn kdel" data-tdel aria-label="Aufgabe löschen">${delArm === a.id ? "Wirklich löschen?" : IC.trash}</button></div>
    </div></details>`;
}

window.Pruefungen = { render, start, kartenTag };
/* Eintrag in der Seitenleiste (falls tafel.js aus einem alten Zwischenspeicher ihn nicht kennt) */
{ const hb = document.querySelector('.hnav[data-sec="pruefungen"]'); if (hb && !hb.textContent.trim()) hb.innerHTML = `${svg("pruefung")}Übungsprüfungen`; }
document.querySelector('.hnav[data-sec="pruefungen"]')?.addEventListener("click", () => { if (sec !== "pruefungen") editId = null; }, true);
$("#home")?.addEventListener("click", e => { const hb = e.target.closest('.hnav[data-sec="pruefungen"]'); if (!hb) return;
  setTimeout(() => { const m = $("#hmain"); if (m && !m.querySelector(".psec")){ document.querySelectorAll(".hnav[data-sec]").forEach(b => b.setAttribute("aria-current", b === hb)); render(m); } }, 0); });
/* Auch in der unteren Leiste auf dem Handy */
const mnav = document.querySelector("#home .mnav");
if (mnav && !mnav.querySelector('[data-m="pruefungen"]')){
  const b = document.createElement("button"); b.type = "button"; b.dataset.m = "pruefungen";
  b.innerHTML = `${svg("pruefung")}<span>Übungen</span>`; b.setAttribute("aria-label", "Übungsprüfungen");
  mnav.insertBefore(b, mnav.querySelector('[data-m="karten"]') || mnav.querySelector('[data-m="mehr"]'));
  mnav.classList.add("p6");
}
})();
