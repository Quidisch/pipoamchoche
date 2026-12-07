/* Karteikarten: Daten und Lernmodi (Karten, Lernen, Schreiben, Test, Zuordnen, Hangman).
   Dieselbe Ansicht läuft im Vollbild (Übersicht) und im Fenster auf der Tafel.
   Daten: localStorage «tafel.karten» = [{ id, name, fach, cards:[{ id, f, b, l }] }]
   l = Lernstand der Karte: 0 neu, 1 noch lernen, 2 fast, 3 sicher. Keine Zeitstempel (Pipo). */
"use strict";
window.KartenUeben = (() => {
const KEY = "tafel.karten";
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } } };
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const mix = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Daten ---------- */
const lvl = c => { if (typeof c.l === "number") return c.l; if (c.k === 1) return 3; if (c.k === -1) return 1; return 0; };
const filled = c => String(c.f || "").trim() || String(c.b || "").trim();
/* Veröffentlichte Stapel (karten-oeffentlich.js) kommen als eigene Kopie in die Liste: eigener Lernstand,
   «tafel.kartenPub» = { id: Version } merkt sich, was schon da war. Wer einen gelöscht hat, bekommt ihn nicht wieder
   (ausser bei einer neuen Version: dann werden nur die Karten bestehender Kopien aufgefrischt). */
const PKEY = "tafel.kartenPub";
function pub(list){
  const P = window.KARTEN_OEFFENTLICH; if (!Array.isArray(P) || !P.length) return list;
  const seen = LS.get(PKEY, {}) || {}; let ch = false;
  P.forEach(p => {
    const have = list.find(d => d.id === p.id);
    if (seen[p.id] == null && !have){ const nd = { id: p.id, pub: 1, name: p.name, fach: p.fach, ...(p.stufe ? { stufe: p.stufe } : {}), cards: p.cards.map(c => ({ id: c.id, f: c.f, b: c.b, l: 0 })) };
      /* Vor einen schon vorhandenen späteren Teil derselben Reihe einordnen (Unité 1 vor Unité 2) */
      const at = list.findIndex(d => d.pub && d.fach === p.fach && (d.name + " " + (d.stufe || "")).localeCompare(p.name + " " + (p.stufe || ""), "de", { numeric: true }) > 0);
      if (at < 0) list.push(nd); else list.splice(at, 0, nd); seen[p.id] = p.v; ch = true; }
    else if ((seen[p.id] || 0) < p.v){ if (have){ const old = new Map(have.cards.map(c => [c.id, c]));
        have.cards = p.cards.map(c => ({ id: c.id, f: c.f, b: c.b, l: old.get(c.id)?.f === c.f ? lvl(old.get(c.id)) : 0 })); }
      seen[p.id] = p.v; ch = true; }
    /* Klasse (Stufe) nachtragen, falls die Kopie noch keine hat */
    if (have && p.stufe && have.stufe == null){ have.stufe = p.stufe; ch = true; }
  });
  if (ch){ LS.set(KEY, list); LS.set(PKEY, seen); }
  return list;
}
const D = {
  KEY, uid, mix, esc: E, filled, lvl,
  all(){ const v = LS.get(KEY, []); return pub(Array.isArray(v) ? v.filter(d => d && typeof d === "object" && Array.isArray(d.cards)) : []); },
  save(v){ return LS.set(KEY, v); },
  get(id){ return D.all().find(d => d.id === id); },
  usable(d){ return d ? d.cards.filter(filled) : []; },
  /* Lernstand: Anzahl Karten je Stufe und Prozent (sicher zählt ganz, fast halb) */
  stand(cards){ const n = [0, 0, 0, 0]; cards.forEach(c => n[lvl(c)]++); const t = cards.length;
    return { neu: n[0], lernen: n[1], fast: n[2], sicher: n[3], total: t, pct: t ? Math.round((n[3] + n[2] * .5) / t * 100) : 0 }; },
  mark(deckId, cardId, right){ const a = D.all(), d = a.find(x => x.id === deckId), c = d?.cards.find(x => x.id === cardId); if (!c) return;
    const l = lvl(c); c.l = right ? Math.min(3, Math.max(1, l) + 1) : 1; delete c.k;
    /* w = wie oft zuletzt falsch: schwierige Karten kommen beim Üben früher und öfter (Lernstand, Pipo 1.12.) */
    if (right){ if (c.w) c.w = Math.max(0, c.w - 1); if (!c.w) delete c.w; } else c.w = Math.min(9, (c.w || 0) + 1);
    D.save(a); },
  stufen(){ return [...new Set(D.all().map(d => (d.stufe || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de", { numeric: true })); },
  faecher(){ return [...new Set(D.all().map(d => (d.fach || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de")); }
};
const nK = n => `${n} ${n === 1 ? "Karte" : "Karten"}`;

/* Lernstand als Balken mit vier Farben */
function standBar(st, legend){
  const w = v => st.total ? v / st.total * 100 : 0;
  return `<div class="kst"><div class="kstbar" role="img" aria-label="Lernstand ${st.pct} Prozent">
      <i class="s3" style="width:${w(st.sicher)}%"></i><i class="s2" style="width:${w(st.fast)}%"></i><i class="s1" style="width:${w(st.lernen)}%"></i></div>
    ${legend ? `<div class="kstleg"><span class="s3">${st.sicher} sicher</span><span class="s2">${st.fast} fast</span><span class="s1">${st.lernen} noch lernen</span><span class="s0">${st.neu} neu</span></div>` : ""}</div>`;
}

/* ---------- Antworten prüfen (Gross/klein, Satzzeichen und mehrere erlaubte Antworten egal) ---------- */
/* Gross- und Kleinschreibung zählt (Pipo 1.12.): norm behält sie, lower nur zum Erkennen des Fehlers */
const norm = s => String(s || "").normalize("NFC").replace(/[.,!?;:"'«»„“”‚‘’()\[\]¡¿…–—-]/g, " ").replace(/\s+/g, " ").trim();
const plain = s => norm(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
function lev(a, b){ if (Math.abs(a.length - b.length) > 2) return 9; const p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++){ let q = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++){ const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, q + (a[i - 1] === b[j - 1] ? 0 : 1)); q = t; } }
  return p[b.length]; }
function check(given, answer){
  const g = norm(given); if (!g) return "no";
  /* Hinweise in Klammern wie «(m)» oder «(f pl)» muss man nicht mittippen */
  const raw = [answer, ...String(answer || "").split(/[,/;]| oder | or /)];
  const alts = [...raw, ...raw.map(a => String(a || "").replace(/\([^)]*\)/g, " "))].map(norm).filter(Boolean);
  if (alts.includes(g)) return "yes";
  if (alts.some(a => a.toLowerCase() === g.toLowerCase())) return "case";
  if (alts.some(a => plain(a) === plain(g))) return "near";
  if (alts.some(a => a.length >= 5 && lev(a, g) <= 1)) return "near";
  return "no";
}

/* ---------- Ansicht ---------- */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  x: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'), ok: svg('<path d="M20 6 9 17l-5-5"/>'), back: svg('<path d="m15 18-6-6 6-6"/>'),
  list: svg('<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>'),
  flip: svg('<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>'),
  pen: svg('<path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L4 16v4h4z"/><path d="m15 5 4 4"/>'),
  karten: svg('<rect x="2" y="7" width="15" height="13" rx="2"/><path d="M6 7V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/>'),
  lernen: svg('<path d="M12 3 2 8l10 5 10-5z"/><path d="M6 10.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-5.5"/>'),
  schreiben: svg('<path d="M12 20h9"/><path d="M16.4 3.6a2 2 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  test: svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 10 1.5 1.5L14 8"/><path d="M9 16h6"/>'),
  zuordnen: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14"/><path d="m14.5 11.5 2.5 2.5 2.5-2.5"/>'),
  hangman: svg('<path d="M4 21h9"/><path d="M7 21V3h9v3"/><circle cx="16" cy="9" r="2.5"/><path d="M16 11.5V16"/><path d="m13.5 14 2.5-1.5 2.5 1.5"/><path d="m14 20 2-4 2 4"/>'),
  play: svg('<path d="M7 4v16l13-8z"/>'), again: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>')
};
const MODES = [
  ["karten", "Karten", "Umdrehen und selbst einschätzen"],
  ["lernen", "Lernen", "Auswählen, dann eintippen, bis alles sitzt"],
  ["schreiben", "Schreiben", "Die Antwort eintippen"],
  ["test", "Test", "Gemischte Fragen mit Auswertung"],
  ["zuordnen", "Zuordnen", "Paare so schnell wie möglich finden"],
  ["hangman", "Hangman", "Buchstaben raten, bevor das Bild fertig ist"]
];
/* ---------- Hangman (Pipo 7.12.) ----------
   Geraten wird immer das Wort in der Fremdsprache (Französisch: die französische Seite), das deutsche Wort ist der Tipp.
   Gross/klein zählt nie, Akzente gehören zum Grundbuchstaben (E deckt é è ê ë auf), Klammer-Hinweise wie «(m)» fallen weg,
   bei mehreren Antworten («les maths, les mathématiques») nur die erste. */
/* Das deutsche Wort erscheint erst nach 3 Fehlern (Pipo 7.12.) */
/* Erlaubte Fehler je nach Wort (Pipo 7.12.): halb so viele wie verschiedene Buchstaben, plus 4, mindestens 6, höchstens 10.
   «le salon» (6 Buchstaben) 7 Fehler, «la cuisine» (7) 8, «le rez-de-chaussée» (11) 10. Das Bild hat immer zehn Striche. */
const HM_MAX = 10, HM_MIN = 6, HM_RUNDE = 10, HM_TIPP = 3;
/* Team-Modus (Pipo 7.12.): 2–4 Teams raten abwechselnd. Richtiger Buchstabe = 1 Punkt pro Vorkommen und das Team darf
   weiterraten, falscher Buchstabe = das nächste Team ist dran. Wer das Wort fertig macht, bekommt 3 Punkte dazu. */
const HM_TEAMS = [["Rot", "#d2443a"], ["Blau", "#2f6fd1"], ["Grün", "#2f9e5b"], ["Gelb", "#d99a0b"]], HM_BONUS = 3;
const HM_ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const hmBase = ch => { const c = String(ch).toUpperCase(); if (c === "Œ") return "O"; if (c === "Æ") return "A"; return c.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
const hmIsL = ch => /\p{L}/u.test(ch);
const hmText = t => { const x = String(t || "").replace(/\([^)]*\)/g, " ").split(/[,;/]| oder /)[0].replace(/\s+/g, " ").trim(); return x || String(t || "").trim(); };
/* Das Bild in zehn Strichen, im Fineliner-Stil */
const HM_STR = [
  '<path d="M8 122c14-2 34-3 58-1"/>', '<path d="M30 121c0-36 1-72 1-108"/>', '<path d="M29 14c19-1 38-2 56-1"/><path d="M31 34 50 14"/>',
  '<path d="M84 13v15"/>', '<circle cx="84" cy="38" r="10"/>', '<path d="M84 48c0 11 1 21 0 32"/>',
  '<path d="M84 56 70 71"/>', '<path d="m84 56 14 15"/>', '<path d="M84 80 73 101"/>', '<path d="m84 80 11 21"/>'
];
const hmMax = w => { const n = new Set([...w].filter(hmIsL).map(hmBase)).size; return Math.min(HM_MAX, Math.max(HM_MIN, Math.round(n / 2) + 4)); };
const hmPic = (n, max, st) => { const on = n >= max ? HM_STR.length : Math.round(n / max * HM_STR.length);
  return `<svg class="khmpic${st ? " " + st : ""}" viewBox="0 0 120 130" role="img" aria-label="${n} von ${max} Fehlern">${HM_STR.map((d, i) => `<g class="${i < on ? "on" : "off"}">${d}</g>`).join("")}</svg>`; };
/* Schrift so gross wie möglich, aber nie über die Karte hinaus (Pipo: «Text geht drüber»): verkleinern, bis alles passt */
function fit(root){
  root.querySelectorAll(".kface .ktxt, .kqt").forEach(t => {
    t.style.fontSize = ""; const box = t.closest(".kface");
    let fs = parseFloat(getComputedStyle(t).fontSize) || 16, n = 0;
    const over = () => t.scrollWidth > t.clientWidth + 1 || (box && box.scrollHeight > box.clientHeight + 1);
    while (over() && fs > 12 && n++ < 60){ fs = Math.max(12, fs * .92); t.style.fontSize = fs + "px"; }
  });
}
/* Auch wenn sich die Grösse ändert (Fenster, Drehen des Handys, Fenster auf der Tafel grösser ziehen) */
const fitRO = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => { clearTimeout(e.target._fitT); e.target._fitT = setTimeout(() => fit(e.target), 100); })) : null;
const fitWatch = new WeakSet();
function fitOn(el){ fit(el); if (fitRO && !fitWatch.has(el)){ fitWatch.add(el); fitRO.observe(el); } }
const size = t => { const n = String(t || "").length; return n <= 14 ? "k1" : n <= 40 ? "k2" : n <= 110 ? "k3" : "k4"; };
const face = t => E(t).replace(/\n/g, "<br>") || '<span class="kleer">(leer)</span>';

function newState(deckId){ return { deck: deckId, mode: null, dir: "f", only: "all", mix: "smart", m: null }; }

function render(el, s, ctx = {}){
  ctx.cleanup?.(); ctx.cleanup = null;
  const deck = D.get(s.deck);
  if (!deck){ ctx.onPick ? ctx.onPick() : ctx.onClose?.(); return; }
  const cards = D.usable(deck), byId = Object.fromEntries(cards.map(c => [c.id, c]));
  const Q = c => s.dir === "b" ? c.b : c.f, A = c => s.dir === "b" ? c.f : c.b;
  /* Hangman: bei Französisch immer die französische Seite raten, sonst die Antwortseite */
  const fr = /^fran/i.test(deck.fach || "");
  const hmWord = c => hmText(fr ? c.f : A(c)), hmHint = c => fr ? c.b : Q(c), hmHintLabel = () => fr ? "Auf Deutsch" : "Tipp";
  const hmNew = q => ({ q, i: 0, g: [], err: 0, st: null, ok: 0, no: [], ...(s.hmT ? { pts: Array(s.hmT).fill(0), terr: Array(s.hmT).fill(0), turn: 0, first: 0 } : {}) });
  const save = () => ctx.save?.();
  const redraw = () => render(el, s, ctx);
  const head = mid => `<div class="khead">${s.mode ? `<button class="kicon" data-k="menu" title="Andere Übung" aria-label="Zurück zur Auswahl">${I.back}</button>` : ""}
    <b class="kname">${E(deck.name)}</b><span class="kpos">${mid || ""}</span>
    ${ctx.onPick && !s.mode ? `<button class="kicon" data-k="pick" title="Anderer Stapel" aria-label="Anderer Stapel">${I.list}</button>` : ""}
    ${ctx.onClose ? `<button class="kicon" data-k="close" title="Schliessen (Esc)" aria-label="Schliessen">${I.x}</button>` : ""}</div>`;
  /* Reihenfolge «Nach Lernstand»: zuerst, was oft falsch war und noch nicht sitzt, dann neue, zuletzt sichere Karten */
  const need = c => { const l = lvl(c); return (l === 1 ? 30 : l === 0 ? 20 : l === 2 ? 10 : 0) + (c.w || 0) * 4 + Math.random() * 6; };
  const pool = () => { let p = cards; if (s.only === "open"){ const o = cards.filter(c => lvl(c) < 3); if (o.length) p = o; }
    if (s.mix === "smart") return p.map(c => [c.id, need(c)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    p = p.map(c => c.id); return s.mix ? mix(p.slice()) : p.slice(); };
  /* Nicht gewusst: Die Karte kommt in dieser Runde nach ein paar anderen nochmals (höchstens zweimal) */
  const again = id => { m.rep ||= {}; m.first ||= {}; if ((m.rep[id] || 0) >= 2) return; m.rep[id] = (m.rep[id] || 0) + 1; m.q.splice(Math.min(m.i + 4, m.q.length), 0, id); };
  const answers = id => [...new Set(cards.filter(c => c.id !== id).map(A).filter(a => String(a).trim()))];
  const mcOpts = c => { const others = mix(answers(c.id).filter(a => norm(a) !== norm(A(c)))).slice(0, 3); return mix([A(c), ...others]); };
  let html = "", after = null;
  const m = s.m;

  if (!cards.length){
    html = head() + `<div class="kstart kempty"><p>Dieser Stapel hat noch keine Karten.</p>${ctx.onManage ? `<button class="kbtn" data-k="manage">${I.pen}Stapel bearbeiten</button>` : ""}</div>`;
  } else if (!s.mode){
    const st = D.stand(cards), open = cards.filter(c => lvl(c) < 3).length;
    html = head(nK(cards.length)) + `<div class="kmenu">
      <div class="kstand"><div class="kpct"><b>${st.pct} %</b><span>Lernstand</span></div>${standBar(st, true)}</div>
      <div class="kmodes">${MODES.map(([k, l, t]) => `<button class="kmode${k === "hangman" ? " khmmode" : ""}" data-k="mode" data-v="${k}" ${k === "zuordnen" && cards.length < 2 ? "disabled" : ""}>${I[k]}<b>${l}</b><small>${t}</small></button>`).join("")}</div>
      <div class="kopts">
        <div class="kopt"><span>Frage</span><div class="kseg"><button data-k="dir" data-v="f" aria-pressed="${s.dir !== "b"}">Vorderseite</button><button data-k="dir" data-v="b" aria-pressed="${s.dir === "b"}">Rückseite</button></div></div>
        <div class="kopt"><span>Karten</span><div class="kseg"><button data-k="only" data-v="all" aria-pressed="${s.only !== "open"}">Alle (${cards.length})</button><button data-k="only" data-v="open" aria-pressed="${s.only === "open"}" ${open ? "" : "disabled"}>Noch nicht sicher (${open})</button></div></div>
        <div class="kopt"><span>Reihenfolge</span><div class="kseg"><button data-k="mix" data-v="smart" aria-pressed="${s.mix === "smart"}" title="Schwierige Karten zuerst und öfter">Nach Lernstand</button><button data-k="mix" data-v="1" aria-pressed="${s.mix === true}">Gemischt</button><button data-k="mix" data-v="0" aria-pressed="${!s.mix}">Wie im Stapel</button></div></div>
      </div></div>`;
  } else if (s.mode === "karten"){
    while (m.i < m.q.length && !byId[m.q[m.i]]) m.q.splice(m.i, 1);
    if (m.i >= m.q.length) html = endView(m.ok, m.no.length, m.no.length ? "Nicht gewusste Karten kamen in dieser Runde nochmals. Beim nächsten Üben kommen sie zuerst." : "");
    else { const c = byId[m.q[m.i]];
      html = head(`${m.i + 1} / ${m.q.length}`) + progress(m.i / m.q.length) + `<div class="kstage"><button class="kcard${m.flip ? " flip" : ""}" data-k="flip" aria-label="Karte umdrehen">
        <span class="kin"><span class="kface kfront ${size(Q(c))}"><small>${s.dir === "b" ? "Rückseite" : "Vorderseite"}</small><span class="ktxt">${face(Q(c))}</span></span>
        <span class="kface kback ${size(A(c))}"><small>${s.dir === "b" ? "Vorderseite" : "Rückseite"}</small><span class="ktxt">${face(A(c))}</span></span></span></button></div>
        <div class="kact${m.flip ? " shown" : ""}"><button class="kbtn kturn" data-k="flip">${I.flip}Umdrehen</button>
        <button class="kbtn kno" data-k="no" title="Nicht gewusst (←)">${I.x}Nicht gewusst</button><button class="kbtn kyes" data-k="yes" title="Gewusst (→)">${I.ok}Gewusst</button></div>`; }
  } else if (s.mode === "lernen"){
    m.q = m.q.filter(id => byId[id]);
    if (!m.q.length && !m.fb) html = endView(m.total, 0, "Alle Karten sitzen. Super!");
    else {
      if (!m.cur || !byId[m.cur.id]){ const id = m.q[0], c = byId[id]; const st = m.st[id] || 0;
        const opts = mcOpts(c); m.cur = st === 0 && opts.length >= 2 ? { id, t: "mc", o: opts } : { id, t: "w" }; }
      const c = byId[m.cur.id], done = m.total - m.q.length;
      html = head(`${done} / ${m.total} sicher`) + progress(done / m.total) + question(c, m.cur, m.fb);
      after = () => focusInput();
    }
  } else if (s.mode === "schreiben"){
    while (m.i < m.q.length && !byId[m.q[m.i]]) m.q.splice(m.i, 1);
    if (m.i >= m.q.length) html = endView(m.ok, m.no.length, "");
    else { const c = byId[m.q[m.i]];
      html = head(`${m.i + 1} / ${m.q.length}`) + progress(m.i / m.q.length) + question(c, { id: c.id, t: "w" }, m.fb);
      after = () => focusInput(); }
  } else if (s.mode === "test"){
    if (!m.qs){
      const n = cards.length, max = n;
      html = head("Test") + `<div class="kstart"><div class="kopt"><span>Anzahl Fragen</span><div class="kseg kwrap">${[5, 10, 20, 50].filter(x => x < max).concat([max]).map(x => `<button data-k="tn" data-v="${x}" aria-pressed="${m.n === x}">${x === max ? `Alle (${x})` : x}</button>`).join("")}</div></div>
        <div class="kopt"><span>Fragearten</span><div class="kseg kwrap">${[["mc", "Auswahl"], ["tf", "Richtig/Falsch"], ["w", "Schreiben"]].map(([k, l]) => `<button data-k="tt" data-v="${k}" aria-pressed="${m.types.includes(k)}">${l}</button>`).join("")}</div></div>
        <button class="kgo" data-k="tgo">${I.play}Test starten</button></div>`;
    } else {
      const done = m.done, res = done ? m.qs.filter(q => q.r === "yes" || q.r === "near").length : 0;
      html = head(done ? `${res} / ${m.qs.length} richtig` : `${m.qs.length} Fragen`) + `<div class="ktest">${done ? `<div class="kscore"><b>${Math.round(res / m.qs.length * 100)} %</b><span>${res} von ${m.qs.length} richtig</span></div>` : ""}
        ${m.qs.map((q, i) => { const c = byId[q.id]; if (!c) return ""; const r = done ? (q.r === "yes" || q.r === "near" ? " right" : " wrong") : "";
          let body = "";
          if (q.t === "mc") body = `<div class="kmc">${q.o.map((o, j) => `<button data-k="ta" data-q="${i}" data-v="${j}" aria-pressed="${q.a === j}" ${done ? "disabled" : ""} class="${done && norm(o) === norm(A(c)) ? "isright" : done && q.a === j ? "iswrong" : ""}">${face(o)}</button>`).join("")}</div>`;
          else if (q.t === "tf") body = `<p class="ktfa">${face(q.shown)}</p><div class="kmc ktf"><button data-k="ta" data-q="${i}" data-v="1" aria-pressed="${q.a === 1}" ${done ? "disabled" : ""}>Richtig</button><button data-k="ta" data-q="${i}" data-v="0" aria-pressed="${q.a === 0}" ${done ? "disabled" : ""}>Falsch</button></div>`;
          else body = `<input class="kin2" data-q="${i}" value="${E(q.a || "")}" ${done ? "disabled" : ""} placeholder="Antwort eintippen" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Antwort ${i + 1}">`;
          return `<div class="ktq${r}"><small>${i + 1} · ${q.t === "tf" ? "Stimmt diese Antwort?" : s.dir === "b" ? "Rückseite" : "Vorderseite"}</small><p class="ktqq">${face(Q(c))}</p>${body}
            ${done && q.r !== "yes" ? `<p class="ksol">${q.r === "near" ? "Fast richtig. " : q.r === "case" ? "Achte auf Gross- und Kleinschreibung. " : ""}Richtig: <b>${face(A(c))}</b></p>` : ""}</div>`; }).join("")}
        <div class="kendb">${done ? `<button class="kgo" data-k="tnew">${I.again}Neuer Test</button>` : `<button class="kgo" data-k="tcheck">${I.ok}Auswerten</button>`}</div></div>`;
    }
  } else if (s.mode === "zuordnen"){
    const left = m.tiles.filter((t, i) => !m.gone.includes(i)).length;
    if (!left){ const secs = ((m.t1 - m.t0) / 1000).toFixed(1).replace(".", ",");
      html = head("Geschafft") + `<div class="kstart kend"><div class="kres"><span class="kr kryes"><b>${secs} s</b>Zeit</span><span class="kr krno"><b>${m.err}</b>${m.err === 1 ? "Fehler" : "Fehler"}</span></div>
        <div class="kendb"><button class="kgo" data-k="zagain">${I.again}Nochmals</button><button class="kbtn" data-k="menu">Andere Übung</button></div></div>`; }
    else {
      html = head(`<span class="ktime">0,0 s</span>`) + `<div class="kzgrid n${m.tiles.length}">${m.tiles.map((t, i) => `<button class="kz${m.gone.includes(i) ? " gone" : ""}${m.sel === i ? " sel" : ""}" data-k="zt" data-v="${i}" ${m.gone.includes(i) ? "disabled aria-hidden=\"true\"" : ""}><span class="${size(t.t)}">${face(t.t)}</span></button>`).join("")}</div>`;
      after = () => { const tm = el.querySelector(".ktime"); const tick = () => { if (tm && m.t0) tm.textContent = ((Date.now() - m.t0) / 1000).toFixed(1).replace(".", ",") + " s"; };
        tick(); const iv = setInterval(tick, 100); ctx.cleanup = () => clearInterval(iv); };
    }
  }
  else if (s.mode === "hangman" && m.setup){
    html = head("Hangman") + `<div class="kstart"><div class="kopt"><span>Wer spielt?</span><div class="kseg kwrap">${[[0, "Allein"], [2, "2 Teams"], [3, "3 Teams"], [4, "4 Teams"]].map(([n, l]) => `<button data-k="hteams" data-v="${n}" aria-pressed="${m.n === n}">${l}</button>`).join("")}</div></div>
      ${m.n ? `<div class="khmteams khmprev">${HM_TEAMS.slice(0, m.n).map(([t, col]) => `<span style="--tc:${col}"><i></i>Team ${t}</span>`).join("")}</div>
        <p class="kmini">Die Teams raten abwechselnd. Richtiger Buchstabe: 1 Punkt pro Buchstabe im Wort, und das Team darf nochmals. Falscher Buchstabe: Das Team bekommt einen Strich an seinem eigenen Bild, und das nächste Team ist dran. Ist ein Bild fertig, ist das Team für dieses Wort raus. Wer das Wort fertig macht, bekommt ${HM_BONUS} Punkte dazu.</p>` : ""}
      <button class="kgo" data-k="hgo">${I.play}Los geht's</button></div>`;
  }
  else if (s.mode === "hangman"){
    while (m.i < m.q.length && !byId[m.q[m.i]]) m.q.splice(m.i, 1);
    if (m.i >= m.q.length && m.pts){ const best = Math.max(...m.pts), win = m.pts.map((p, i) => p === best ? i : -1).filter(i => i >= 0);
      html = head("Fertig") + `<div class="kstart kend"><p class="khmsieg">${win.length > 1 ? "Unentschieden!" : `Team ${HM_TEAMS[win[0]][0]} gewinnt!`}</p>
        <div class="khmrang">${m.pts.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).map(([p, i], r) => `<div style="--tc:${HM_TEAMS[i][1]}" class="${p === best ? "top" : ""}"><span>${r + 1}.</span><i></i><b>Team ${HM_TEAMS[i][0]}</b><em>${p} ${p === 1 ? "Punkt" : "Punkte"}</em></div>`).join("")}</div>
        <div class="kendb"><button class="kgo" data-k="restart">${I.again}Neue Wörter</button><button class="kbtn" data-k="menu">Andere Übung</button></div></div>`; }
    else if (m.i >= m.q.length) html = endView(m.ok, m.no.length, m.no.length ? "Die nicht erratenen Wörter kommen beim nächsten Üben zuerst." : "Alle Wörter erraten. Super!");
    else { const c = byId[m.q[m.i]], w = hmWord(c), mx = hmMax(w), done = m.st === "won" || m.st === "lost";
      const words = w.split(" ").map(x => `<span class="khmw">${[...x].map(ch => hmIsL(ch)
        ? `<span class="khml${m.g.includes(hmBase(ch)) ? " got" : done ? " miss" : ""}">${m.g.includes(hmBase(ch)) || done ? E(ch) : ""}</span>`
        : `<span class="khmp">${E(ch)}</span>`).join("")}</span>`).join("");
      html = head(`Wort ${m.i + 1} / ${m.q.length}`) + progress(m.i / m.q.length) + `<div class="khm">
        ${m.pts ? `<div class="khmtk n${m.pts.length}" role="status">${m.pts.map((p, i) => { const te = (m.terr || [])[i] || 0, out = te >= mx, dran = i === m.turn && !done;
            return `<div style="--tc:${HM_TEAMS[i][1]}" class="${dran ? "dran" : ""}${out ? " raus" : ""}">${hmPic(te, mx, out ? "lost" : m.st === "won" && i === m.turn ? "won" : "")}
              <span class="khmtn"><i></i><span class="khmtl">Team </span>${HM_TEAMS[i][0]}<b>${p}</b></span>
              <small>${dran ? "ist dran" : out ? "raus" : done ? "" : `noch ${mx - te}`}</small></div>`; }).join("")}</div>` : ""}
        <div class="khmtop${m.pts ? " khmnopic" : ""}">${m.pts ? "" : hmPic(m.err, mx, m.st)}<div class="khmhint"><small>${E(hmHintLabel())}</small>${m.err >= HM_TIPP || done ? `<b class="${size(hmHint(c))}">${face(hmText(hmHint(c)))}</b>` : `<b class="khmzu">Kommt nach ${HM_TIPP} Fehlern</b>`}
          <span class="khmlives">${done || m.pts ? "" : `Noch <b>${mx - m.err}</b> Fehler erlaubt`}</span></div></div>
        <div class="khmword" aria-label="Gesuchtes Wort">${words}</div>
        ${done ? `<div class="kfb ${m.st === "won" ? "good" : "bad"}"><b>${m.st === "won" ? (m.pts ? `Team ${HM_TEAMS[m.turn][0]} hat das Wort fertig gemacht: +${HM_BONUS} Punkte!` : m.err ? "Erraten!" : "Erraten, ohne Fehler!") : "Leider nicht erraten."}</b>
            ${m.st === "lost" ? `<span>Das Wort: <b>${E(w)}</b></span>` : ""}
            <div class="kendb"><button class="kgo" data-k="hnext" autofocus>Weiter</button></div></div>`
          : `<div class="khmkeys">${HM_ABC.map(L => { const used = m.g.includes(L), hit = used && [...w].some(ch => hmIsL(ch) && hmBase(ch) === L);
              return `<button data-k="hl" data-v="${L}" class="${used ? (hit ? "hit" : "no") : ""}" ${used ? "disabled" : ""} aria-label="${L}">${L}</button>`; }).join("")}</div>
            <p class="kmini khmnote">é, è, ê zählen als E, ç als C. Gross- und Kleinschreibung ist egal.</p>`}
      </div>`; }
  }
  el.innerHTML = html;
  fitOn(el);
  after?.();

  function progress(f){ return `<div class="kprogbar"><i style="width:${Math.round(f * 100)}%"></i></div>`; }
  function endView(ok, no, msg){
    return head("Fertig") + `<div class="kstart kend"><div class="kres"><span class="kr kryes"><b>${ok}</b>${s.mode === "lernen" ? "Karten sicher" : s.mode === "hangman" ? "erraten" : "auf Anhieb gewusst"}</span>${s.mode === "lernen" ? "" : `<span class="kr krno"><b>${no}</b>${s.mode === "hangman" ? "nicht erraten" : "nochmals geübt"}</span>`}</div>
      ${msg ? `<p>${msg}</p>` : ""}${standBar(D.stand(D.usable(D.get(s.deck))), true)}
      <div class="kendb">${no ? `<button class="kgo" data-k="redo">${I.again}${s.mode === "hangman" ? "Diese Wörter nochmals" : "Falsche nochmals"}</button>` : ""}<button class="${no ? "kbtn" : "kgo"}" data-k="restart">${s.mode === "hangman" ? "Neue Wörter" : "Nochmals von vorne"}</button><button class="kbtn" data-k="menu">Andere Übung</button></div></div>`;
  }
  function question(c, cur, fb){
    const qa = `<div class="kq"><small>${s.dir === "b" ? "Rückseite" : "Vorderseite"}</small><div class="kqt ${size(Q(c))}">${face(Q(c))}</div></div>`;
    let body;
    if (cur.t === "mc") body = `<div class="kmc">${cur.o.map((o, j) => { let cl = ""; if (fb){ if (norm(o) === norm(A(c))) cl = "isright"; else if (fb.j === j) cl = "iswrong"; }
        return `<button data-k="mc" data-v="${j}" ${fb ? "disabled" : ""} class="${cl}"><i>${j + 1}</i>${face(o)}</button>`; }).join("")}</div>`;
    else body = `<form class="kwrite" data-k="wform"><input class="kin2" value="${E(fb ? fb.g : "")}" ${fb ? "disabled" : ""} placeholder="Antwort eintippen" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Antwort">
      ${fb ? "" : `<button class="kgo" type="submit">${I.ok}Prüfen</button><button class="kbtn klow" type="button" data-k="dunno">Weiss nicht</button>`}</form>`;
    let fbh = "";
    if (fb){ const good = fb.r === "yes" || fb.r === "near";
      fbh = `<div class="kfb ${good ? "good" : "bad"}"><b>${fb.r === "yes" ? "Richtig!" : fb.r === "near" ? "Fast richtig. Achte auf die Schreibweise." : fb.r === "case" ? "Fast! Achte auf Gross- und Kleinschreibung." : "Noch nicht."}</b>
        ${fb.r !== "yes" ? `<span>Richtig: <b>${face(A(c))}</b></span>` : ""}
        <div class="kendb"><button class="kgo" data-k="next" autofocus>Weiter</button>${!good && cur.t === "w" && fb.g ? `<button class="kbtn klow" data-k="override">Ich hatte recht</button>` : ""}</div></div>`; }
    return `<div class="kqa">${qa}${body}${fbh}</div>`;
  }
  function focusInput(){ const i = el.querySelector(".kwrite .kin2:not([disabled])"); if (i && !ctx.noFocus) i.focus({ preventScroll: true }); else el.querySelector('[data-k="next"]')?.focus({ preventScroll: true }); }

  /* ---------- Aktionen ---------- */
  const answerLearn = (right, cid) => {
    D.mark(s.deck, cid, right);
    if (s.mode === "lernen"){ const st = m.st[cid] || 0; m.q.shift();
      if (right){ m.st[cid] = st + 1; if (m.st[cid] < 2) m.q.splice(Math.min(2, m.q.length), 0, cid); }
      else { m.st[cid] = 0; m.q.splice(Math.min(2, m.q.length), 0, cid); } }
    else { m.seen ||= {}; const firstTry = !m.seen[cid]; m.seen[cid] = 1;
      if (right){ if (firstTry) m.ok++; }
      else { if (!m.no.includes(cid)) m.no.push(cid); again(cid); } }
  };
  el.onsubmit = e => { const f = e.target.closest('[data-k="wform"]'); if (!f) return; e.preventDefault();
    const g = $q(".kin2", f).value; if (!g.trim()) return;
    const id = s.mode === "lernen" ? m.cur.id : m.q[m.i]; const r = check(g, A(byId[id]));
    m.fb = { r, g, id }; answerLearn(r === "yes" || r === "near", id); save(); redraw(); };
  el.oninput = e => { const t = e.target; if (s.mode === "test" && t.dataset.q != null && m.qs){ m.qs[+t.dataset.q].a = t.value; save(); } };
  el.onclick = e => {
    const b = e.target.closest("[data-k]"); if (!b || b.disabled || b.tagName === "FORM") return; const k = b.dataset.k, v = b.dataset.v;
    if (k === "close"){ ctx.onClose?.(); return; }
    if (k === "pick"){ ctx.onPick?.(); return; }
    if (k === "manage"){ ctx.onManage?.(); return; }
    if (k === "menu"){ s.mode = null; s.m = null; }
    else if (k === "dir") s.dir = v;
    else if (k === "only") s.only = v;
    else if (k === "mix") s.mix = v === "smart" ? "smart" : v === "1";
    else if (k === "mode" || k === "restart" || k === "redo" || k === "zagain"){
      const mode = k === "mode" ? v : s.mode, ids = k === "redo" ? (m.no || []).slice() : pool();
      s.mode = mode;
      if (mode === "karten" || mode === "schreiben") s.m = { q: ids, i: 0, flip: false, ok: 0, no: [], fb: null };
      else if (mode === "lernen"){ const st = {}; ids.forEach(id => { st[id] = lvl(byId[id]) >= 2 ? 1 : 0; }); s.m = { q: ids, st, total: ids.length, cur: null, fb: null }; }
      else if (mode === "hangman") s.m = k === "mode" ? { setup: true, n: s.hmT || 0 } : hmNew(k === "redo" ? ids : ids.slice(0, HM_RUNDE));
      else if (mode === "test") s.m = { n: Math.min(20, cards.length), types: ["mc", "tf", "w"], qs: null, done: false };
      else if (mode === "zuordnen"){ const pick = mix(ids.slice()).slice(0, 6), tiles = [];
        pick.forEach(id => { tiles.push({ id, t: Q(byId[id]) }, { id, t: A(byId[id]) }); });
        s.m = { tiles: mix(tiles), gone: [], sel: null, err: 0, t0: Date.now(), t1: 0 }; }
    }
    else if (k === "flip"){ m.flip = !m.flip; save(); el.querySelector(".kcard")?.classList.toggle("flip", m.flip); el.querySelector(".kact")?.classList.toggle("shown", m.flip); return; }
    else if (k === "yes" || k === "no"){
      if (!m.flip){ m.flip = true; save(); el.querySelector(".kcard")?.classList.add("flip"); el.querySelector(".kact")?.classList.add("shown"); return; }
      answerLearn(k === "yes", m.q[m.i]); m.i++; m.flip = false;
    }
    else if (k === "mc"){ const c = byId[m.cur.id], r = norm(m.cur.o[+v]) === norm(A(c)) ? "yes" : "no"; m.fb = { r, j: +v, id: c.id }; answerLearn(r === "yes", c.id); }
    else if (k === "dunno"){ const id = s.mode === "lernen" ? m.cur.id : m.q[m.i]; m.fb = { r: "no", g: "", id }; answerLearn(false, id); }
    else if (k === "override"){ const id = m.fb.id; D.mark(s.deck, id, true);
      if (s.mode === "lernen"){ const at = m.q.indexOf(id); if (at >= 0) m.q.splice(at, 1); m.st[id] = Math.max(1, (m.st[id] || 0) + 1); if (m.st[id] < 2) m.q.splice(Math.min(2, m.q.length), 0, id); }
      else { const at = m.no.lastIndexOf(id); if (at >= 0) m.no.splice(at, 1); m.ok++;
        const later = m.q.indexOf(id, m.i + 1); if (later > m.i){ m.q.splice(later, 1); if (m.rep?.[id]) m.rep[id]--; } }
      m.fb = null; if (s.mode === "lernen") m.cur = null; else m.i++; }
    else if (k === "next"){ m.fb = null; if (s.mode === "lernen") m.cur = null; else m.i++; }
    else if (k === "hteams") m.n = +v;
    else if (k === "hgo"){ s.hmT = m.n; s.m = hmNew(pool().slice(0, HM_RUNDE)); }
    else if (k === "hl"){ if (m.st || m.g.includes(v)) return; const id = m.q[m.i], w = hmWord(byId[id]), ls = [...w].filter(hmIsL).map(hmBase);
      m.g.push(v); const hits = ls.filter(L => L === v).length; if (!hits){ m.err++; if (m.pts) m.terr[m.turn]++; }
      if (m.pts){ if (hits) m.pts[m.turn] += hits; }
      if (ls.every(L => m.g.includes(L))){ m.st = "won"; m.ok++; if (m.pts) m.pts[m.turn] += HM_BONUS; D.mark(s.deck, id, true); }
      else if (m.pts ? m.terr.every(e => e >= hmMax(w)) : m.err >= hmMax(w)){ m.st = "lost"; m.no.push(id); D.mark(s.deck, id, false); }
      /* Falsch: das nächste Team, das noch nicht raus ist (jedes Team hat sein eigenes Bild, Pipo 7.12.) */
      if (m.pts && !hits && !m.st){ const n = m.pts.length; for (let j = 1; j <= n; j++){ const t = (m.turn + j) % n; if (m.terr[t] < hmMax(w)){ m.turn = t; break; } } } }
    else if (k === "hnext"){ m.i++; m.g = []; m.err = 0; m.st = null; if (m.pts){ m.first = (m.first + 1) % m.pts.length; m.turn = m.first; m.terr = m.pts.map(() => 0); } }
    else if (k === "tn") m.n = +v;
    else if (k === "tt"){ m.types = m.types.includes(v) ? m.types.filter(x => x !== v) : m.types.concat(v); if (!m.types.length) m.types = [v]; }
    else if (k === "tgo"){
      const ids = pool().slice(0, m.n);
      m.qs = ids.map(id => { const c = byId[id]; let types = m.types.slice(); const o = mcOpts(c); if (o.length < 2) types = types.filter(t => t === "w").concat(["w"]);
        const t = types[Math.floor(Math.random() * types.length)];
        if (t === "mc") return { id, t, o, a: null };
        if (t === "tf"){ const others = answers(id).filter(a => norm(a) !== norm(A(c))); const truth = !others.length || Math.random() < .5;
          return { id, t, shown: truth ? A(c) : others[Math.floor(Math.random() * others.length)], truth, a: null }; }
        return { id, t: "w", a: "" }; });
      m.done = false; el.scrollTop = 0;
    }
    else if (k === "ta"){ const q = m.qs[+b.dataset.q]; q.a = +v; save(); b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); return; }
    else if (k === "tcheck"){
      el.querySelectorAll(".ktest .kin2").forEach(i => { m.qs[+i.dataset.q].a = i.value; });
      m.qs.forEach(q => { const c = byId[q.id]; if (!c){ q.r = "no"; return; }
        if (q.t === "mc") q.r = q.a != null && norm(q.o[q.a]) === norm(A(c)) ? "yes" : "no";
        else if (q.t === "tf") q.r = q.a != null && (q.a === 1) === q.truth ? "yes" : "no";
        else q.r = check(q.a, A(c));
        D.mark(s.deck, q.id, q.r === "yes" || q.r === "near"); });
      m.done = true; save(); redraw(); el.scrollTo?.({ top: 0, behavior: "smooth" }); el.closest(".kov")?.scrollTo?.({ top: 0 }); return;
    }
    else if (k === "tnew"){ m.qs = null; m.done = false; }
    else if (k === "zt"){ const i = +v, t = m.tiles[i];
      if (m.sel === null || m.sel === i){ m.sel = m.sel === i ? null : i; }
      else { const o = m.tiles[m.sel];
        if (o.id === t.id){ m.gone.push(i, m.sel); m.sel = null; D.mark(s.deck, t.id, true);
          if (m.gone.length >= m.tiles.length) m.t1 = Date.now(); }
        else { m.err++; const a = el.querySelector(`[data-k="zt"][data-v="${m.sel}"]`); m.sel = null; save();
          [a, b].forEach(x => { x?.classList.remove("sel"); x?.classList.add("shake"); }); setTimeout(() => { if (el.isConnected) redraw(); }, 380); return; } }
      save();
      if (m.gone.length < m.tiles.length){ el.querySelectorAll('[data-k="zt"]').forEach(x => { const j = +x.dataset.v; x.classList.toggle("sel", j === m.sel); if (m.gone.includes(j)){ x.classList.add("gone"); x.disabled = true; } }); return; }
    }
    else return;
    save(); redraw();
  };
}
const $q = (sel, r) => r.querySelector(sel);

/* Tasten im Vollbild und im ausgewählten Fenster */
function keys(el, e){
  const t = e.target; const typing = t.closest?.("input,textarea,select");
  const btn = k => el.querySelector(`[data-k="${k}"]:not([disabled])`);
  if (!typing && (e.key === " " || e.key === "Enter")){ const f = btn("next") || btn("hnext") || btn("flip"); if (f){ e.preventDefault(); f.click(); return true; } }
  if (typing && e.key === "Enter" && btn("next")){ e.preventDefault(); btn("next").click(); return true; }
  if (typing) return false;
  if (e.key === "ArrowRight" && btn("yes")){ e.preventDefault(); btn("yes").click(); return true; }
  if (e.key === "ArrowLeft" && btn("no")){ e.preventDefault(); btn("no").click(); return true; }
  /* Hangman: Buchstaben auch mit der Tastatur (é tippt E) */
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && hmIsL(e.key)){ const b = el.querySelector(`[data-k="hl"][data-v="${hmBase(e.key)}"]:not([disabled])`); if (b){ e.preventDefault(); b.click(); return true; } }
  if (/^[1-4]$/.test(e.key)){ const b = el.querySelector(`[data-k="mc"][data-v="${+e.key - 1}"]:not([disabled])`); if (b){ e.preventDefault(); b.click(); return true; } }
  return false;
}
return { D, render, keys, newState, standBar, check, nK, I };
})();
