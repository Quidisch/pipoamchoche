/* Übungsprüfungen: Aufgabentypen (Pipo 1.12.). Jeder Typ weiss selbst, wie er aussieht, wie man ihn bedient,
   wie er geprüft wird und welche Felder der Editor braucht. Neue Typen einfach unten in TYPEN ergänzen.
   Schnittstelle eines Typs:
     name, gruppe, auftrag (Standard-Auftrag), felder (Editor), aus(text-Felder) -> Aufgabe ergänzen
     init(a) -> Zustand st (Zufall nur hier, damit die Ansicht beim Neuzeichnen gleich bleibt)
     n(a, st) -> Anzahl Teile, view(a, st, c) -> HTML, foot(a, st, c) -> HTML unten (Tastatur, Bausteine)
     on(e, a, st, c) -> true = neu zeichnen, key(e, a, st, c) -> true = Taste verarbeitet
     check(a, st) -> Anzahl richtige Teile (st.r merkt sich pro Teil richtig/falsch)
   c = { done: schon geprüft, loes: Lösung zeigen } */
"use strict";
window.PruefAufgaben = (() => {
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
/* *kursiv* und **fett** in Texten */
const md = s => E(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>").replace(/\n/g, "<br>");
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lines = t => String(t || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
const num = v => { const n = Number(String(v ?? "").replace(/['’\s]/g, "").replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
const fmt = n => String(Math.round(n * 1e6) / 1e6).replace(".", ",");
const PLACES = ["E", "Z", "H", "T", "ZT", "HT", "M"];
/* Antwort vergleichen: Apostroph-Formen (’ ') gleich, Leerzeichen und Satzzeichen am Ende egal, Gross/klein zählt (wie bei den Karteikarten) */
const clean = s => String(s ?? "").normalize("NFC").replace(/[’‘´`]/g, "'").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").trim();
const alts = a => String(a ?? "").split("|").map(clean).filter(Boolean);
const same = (g, a, gross = true) => { const x = clean(g); if (!x) return false; return alts(a).some(y => gross ? y === x : y.toLowerCase() === x.toLowerCase()); };
const caseOnly = (g, a) => !same(g, a) && same(g, a, false);

/* ---------- Zahlenfelder mit eigener Tastatur (Rechnen, schriftliche Verfahren, Zahlenstrahl) ---------- */
const len1 = (st, id) => (st.len[id] || 1) === 1;
const KF = {
  init(fields){ const st = { v: {}, ans: {}, len: {}, order: [] };
    fields.forEach(f => { st.ans[f.id] = f.a; st.len[f.id] = f.len || 1; if (f.a != null || f.free) st.order.push(f.id); });
    st.cur = st.order.find(id => st.ans[id] != null) || st.order[0]; return st; },
  /* Pipo 17.12. (Kopfrechnen): 6,30 = 6,3 zählt als richtig (gleicher Zahlenwert) */
  ok: (st, id) => { const v = String(st.v[id] ?? "").replace(",", "."), w = String(st.ans[id]).replace(",", ".");
    return v === w || (len1(st, id) ? false : v !== "" && /^-?\d*\.?\d+$/.test(v) && /^-?\d*\.?\d+$/.test(w) && Number(v) === Number(w)); },
  cell(st, id, c, cls = ""){
    const graded = st.ans[id] != null, v = st.v[id] ?? "";
    let k = "pf " + cls, show = v;
    if (c.done && graded){ const ok = KF.ok(st, id); k += ok ? " ok" : c.loes ? " pfix" : " bad"; if (!ok && c.loes) show = st.ans[id]; }
    else if (st.cur === id) k += " cur";
    return `<button type="button" class="${k}" data-f="${id}" aria-label="Eingabefeld"${c.done ? " disabled" : ""}>${E(show)}</button>`;
  },
  type(st, ch){
    const id = st.cur; if (!id) return;
    const len = st.len[id], v = String(st.v[id] ?? ""), i = st.order.indexOf(id);
    if (ch === "del"){
      if (v) st.v[id] = len === 1 ? "" : v.slice(0, -1);
      else if (len === 1 && i > 0){ st.cur = st.order[i - 1]; st.v[st.cur] = ""; }
      return;
    }
    if (ch === "next"){ if (i < st.order.length - 1) st.cur = st.order[i + 1]; return; }
    if (ch === "prev"){ if (i > 0) st.cur = st.order[i - 1]; return; }
    if (len === 1){ st.v[id] = ch; if (i < st.order.length - 1) st.cur = st.order[i + 1]; }
    else if (v.length < len) st.v[id] = (ch === "-" && v) ? v : v + ch;
  },
  pad(extra = []){
    const k = ["1","2","3","4","5","6","7","8","9","0", ...extra];
    return `<div class="ppad" style="--k:${Math.ceil((k.length + 1) / 2)}">${k.map(x => `<button type="button" data-kp="${x}">${x}</button>`).join("")}<button type="button" class="pdel" data-kp="del" aria-label="Löschen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m16 9-5 6"/><path d="m11 9 5 6"/></svg></button></div>`;
  },
  on(e, st){ const f = e.target.closest("[data-f]"); if (f){ st.cur = f.dataset.f; return true; }
    const k = e.target.closest("[data-kp]"); if (k){ KF.type(st, k.dataset.kp); return true; } return false; },
  key(e, st, extra = ""){
    if (/^[0-9]$/.test(e.key) || (extra.includes(e.key))){ KF.type(st, e.key === "." ? "," : e.key); return true; }
    if (e.key === "Backspace"){ KF.type(st, "del"); return true; }
    if (e.key === "ArrowRight" || e.key === "Tab" && !e.shiftKey){ KF.type(st, "next"); return true; }
    if (e.key === "ArrowLeft" || e.key === "Tab" && e.shiftKey){ KF.type(st, "prev"); return true; }
    return false;
  },
  check(st){ let ok = 0; st.r = {}; st.order.forEach(id => { if (st.ans[id] == null) return; st.r[id] = KF.ok(st, id); if (st.r[id]) ok++; }); return ok; },
  n: st => st.order.filter(id => st.ans[id] != null).length
};
const kfType = (o) => Object.assign({ pad: true, n: (a, st) => KF.n(st), on: (e, a, st) => KF.on(e, st), key: (e, a, st) => KF.key(e, st, o.keys || ""),
  foot: (a, st, c) => c.done ? "" : KF.pad(o.padExtra || []), check: (a, st) => KF.check(st) }, o);

/* Raster für schriftliche Verfahren: rows = [{ cells: {spalte: {g|f|t}}, line: [spalten], small }] */
function gridHTML(m, st, c){
  const head = m.head ? `<div class="pgr phd">${Array.from({ length: m.cols }, (_, i) => `<span>${m.head[i] || ""}</span>`).join("")}</div>` : "";
  return `<div class="pgwrap"><div class="pgrid" style="--cols:${m.cols}">${head}${m.rows.map(r => `<div class="pgr${r.small ? " psm" : ""}">${Array.from({ length: m.cols }, (_, i) => {
    const x = r.cells[i], ln = r.line?.includes(i) ? " pln" : "", top = r.top?.includes(i) ? " ptop" : "";
    if (!x) return `<span class="pgc${ln}${top}"></span>`;
    if (x.f) return `<span class="pgc${ln}${top}">${KF.cell(st, x.f, c, r.small ? "pfs" : "")}</span>`;
    return `<span class="pgc${ln}${top}${x.op ? " pgop" : ""}">${E(x.g ?? x.t)}</span>`; }).join("")}</div>`).join("")}</div></div>`;
}
const digits = n => String(n).split("");
/* Schriftliche Division wie Pipos Vorlage (1.12.): Kopfzeile «a : b = Quotient» mit Strich darunter,
   dann der erste Teil-Dividend, «− Produkt», Strich, Differenz mit heruntergeholter Ziffer, … bis 0.
   Alles unter dem Strich schreibt das Kind selbst. Übungsprüfungen gehen immer ohne Rest auf. */
function divModel(a, b){
  const ds = digits(a).map(Number), n = ds.length, fields = [], rows = [], order = [];
  let start = 0, cur = ds[0]; while (cur < b && start < n - 1){ start++; cur = cur * 10 + ds[start]; }
  const C = i => i + 1; let fid = 0; const F = (ans) => { const id = "f" + (fid++); fields.push({ id, a: String(ans) }); order.push(id); return id; };
  const qIds = [], quot = [];
  /* erster Teil-Dividend (z. B. 117) */
  const first = { cells: {} }; for (let i = 0; i <= start; i++) first.cells[C(i)] = { f: F(ds[i]) };
  rows.push(first);
  let last = first;
  for (let pos = start; pos < n; pos++){
    const q = Math.floor(cur / b); quot.push(q); qIds.push(F(q));
    if (q > 0 || pos === start){
      const ps = digits(q * b), pr = { cells: {}, line: [] };
      pr.cells[C(pos - ps.length)] = { t: "−", op: 1 };
      ps.forEach((d, k) => { const col = C(pos - ps.length + 1 + k); pr.cells[col] = { f: F(d) }; pr.line.push(col); });
      pr.line.push(C(pos - ps.length));
      rows.push(pr);
      const r = cur - q * b, dr = { cells: {} };
      if (pos < n - 1){ const rs = r > 0 ? digits(r) : []; rs.forEach((x, k) => dr.cells[C(pos - rs.length + 1 + k)] = { f: F(x) });
        const d = ds[pos + 1]; dr.cells[C(pos + 1)] = { f: F(d) }; cur = r * 10 + d; }
      else digits(r).forEach((x, k, arr) => dr.cells[C(pos - arr.length + 1 + k)] = { f: F(x) });
      rows.push(dr); last = dr;
    } else if (pos < n - 1){ const d = ds[pos + 1]; last.cells[C(pos + 1)] = { f: F(d) }; cur = cur * 10 + d; }
  }
  /* Kopfzeile: a : b = Quotient (R Rest, nur bei eigenen Prüfungen mit Rest) */
  const bs = digits(b), rest = a % b;
  let col = 1 + n; const top = { cells: {}, line: [] };
  ds.forEach((d, i) => top.cells[C(i)] = { g: d });
  top.cells[col++] = { t: ":", op: 1 }; bs.forEach(d => top.cells[col++] = { g: d }); top.cells[col++] = { t: "=", op: 1 };
  qIds.forEach(id => { top.cells[col++] = { f: id }; });
  if (rest){ top.cells[col++] = { t: "R", op: 1 }; digits(rest).forEach(d => { top.cells[col++] = { f: F(d) }; }); }
  for (let i = 0; i < col; i++) top.line.push(i);
  /* Ausfüllen in Schreib-Reihenfolge: Teil-Dividend, Quotientenziffer, Produkt, Differenz … */
  return { cols: col, head: null, rows: [top, ...rows], fields, order };
}
/* Schriftliche Addition / Subtraktion (untereinander) mit Übertrag-Zeile (wird nicht bewertet) */
function addModel(nums, op){
  const res = op === "+" ? nums.reduce((s, x) => s + x, 0) : nums.slice(1).reduce((s, x) => s - x, nums[0]);
  const w = Math.max(...nums.map(x => digits(x).length), digits(Math.abs(res)).length) + 1;
  const rows = [], fields = []; let fid = 0;
  const head = Array.from({ length: w }, (_, i) => PLACES[w - 1 - i] || ""); head[0] = "";
  nums.forEach((x, k) => { const r = { cells: {} }; const ds = digits(x); ds.forEach((d, i) => r.cells[w - ds.length + i] = { g: d }); if (k > 0) r.cells[0] = { t: op === "+" ? "+" : "−", op: 1 }; rows.push(r); });
  const carry = { cells: {}, small: 1 }; for (let i = 1; i < w - 1; i++){ const id = "u" + i; fields.push({ id, a: null, free: true }); carry.cells[i] = { f: id }; }
  rows.push(carry);
  const rr = { cells: {}, top: Array.from({ length: w }, (_, i) => i) }; const rs = digits(res);
  const resIds = rs.map((d, i) => { const id = "f" + (fid++); fields.push({ id, a: d }); rr.cells[w - rs.length + i] = { f: id }; return id; });
  rows.push(rr);
  return { cols: w, head, rows, fields, order: resIds.slice().reverse(), carryIds: fields.filter(f => f.a == null).map(f => f.id) };
}
/* Schriftliche Multiplikation: a · b, Teilprodukte je Ziffer von b, dann die Summe */
function mulModel(a, b){
  const as = digits(a), bs = digits(b), m = bs.length, res = a * b, rs = digits(res);
  const right = Math.max(as.length + 1 + m, rs.length + 1) - 1, w = right + 1;
  const rows = [], fields = []; let fid = 0; const order = [];
  const top = { cells: {}, line: [] }; const all = [...as, "·", ...bs];
  all.forEach((d, i) => { const col = w - all.length + i; top.cells[col] = d === "·" ? { t: "·", op: 1 } : { g: d }; });
  for (let i = 0; i < w; i++) top.line.push(i);
  rows.push(top);
  if (m > 1){
    bs.forEach((d, k) => { const p = digits(a * Number(d)), end = right - (m - 1 - k), r = { cells: {} }; const ids = [];
      p.forEach((x, i) => { const id = "f" + (fid++); fields.push({ id, a: x }); ids.push(id); r.cells[end - p.length + 1 + i] = { f: id }; });
      if (k === m - 1){ r.line = []; for (let i = 0; i < w; i++) r.line.push(i); r.cells[0] = r.cells[0] || { t: "+", op: 1 }; }
      order.push(...ids.reverse()); rows.push(r); });
  }
  const rr = { cells: {} }; const ids = rs.map((x, i) => { const id = "f" + (fid++); fields.push({ id, a: x }); rr.cells[w - rs.length + i] = { f: id }; return id; });
  order.push(...ids.reverse()); rows.push(rr);
  return { cols: w, head: null, rows, fields, order };
}
const modelInit = (mdl) => { const st = KF.init(mdl.fields); st.order = mdl.order.concat(mdl.carryIds || []); st.cur = mdl.order[0]; st.m = mdl; return st; };

/* ---------- Kleiner Rechner für «Rechnen» (nur Zahlen, + − · : und Klammern) ---------- */
function calc(expr){
  const s = String(expr).replace(/[×x⋅·*]/g, "*").replace(/[:÷/]/g, "/").replace(/[−–]/g, "-").replace(/(\d)'(\d)/g, "$1$2").replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
  if (!/^[\d.+\-*/()]+$/.test(s)) return NaN;
  let i = 0;
  const peek = () => s[i], take = () => s[i++];
  const atom = () => { if (peek() === "("){ take(); const v = sum(); take(); return v; } if (peek() === "-"){ take(); return -atom(); }
    let t = ""; while (/[\d.]/.test(peek() || "")) t += take(); return t ? Number(t) : NaN; };
  const prod = () => { let v = atom(); while (peek() === "*" || peek() === "/"){ const o = take(), r = atom(); v = o === "*" ? v * r : v / r; } return v; };
  const sum = () => { let v = prod(); while (peek() === "+" || peek() === "-"){ const o = take(), r = prod(); v = o === "+" ? v + r : v - r; } return v; };
  const v = sum(); return i === s.length && Number.isFinite(v) ? v : NaN;
}
/* «3 · __ = 21» ohne Lösung: passende ganze Zahl suchen */
function solveGap(t){
  const [l, r] = t.split("="); if (r == null) return NaN;
  for (let x = 0; x <= 100000; x++){ const L = calc(l.replace("__", "(" + x + ")")), R = calc(r.replace("__", "(" + x + ")")); if (Math.abs(L - R) < 1e-9) return x; }
  return NaN;
}
const rid = (i, k) => k ? "r" + i + "_" + k : "r" + i;
/* Zufallszahlen für «Rechnen» (Pipo 17.12., Rechentraining): Feld zufall: "plus" | "minus" | "mal" | "geteilt" | "luecke",
   stufe: 1–3, anzahl. Bei jedem Start neue Zahlen. Divisionen ohne Rest, Ergebnisse nie negativ. Fällt sonst auf liste zurück. */
const ZUFALL = (() => {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const z = n => { const s = String(n); return n >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, "'") : s; };
  const plusAB = s => pick(s === 1 ? [() => [r(12, 89), r(11, 89)], () => [r(101, 899), r(1, 9) * 10], () => [r(101, 699), r(1, 3) * 100]]
    : s === 2 ? [() => [r(11, 89) * 10, r(11, 89) * 10], () => [r(101, 899), r(11, 99)], () => [r(11, 89) * 100, r(11, 89) * 100]]
    : [() => [r(101, 899), r(101, 899)], () => [r(101, 899) * 1000, r(11, 99) * 1000], () => [r(1001, 8999), r(11, 99) * 10]])();
  const malAB = s => { const [x, y] = pick(s === 1 ? [() => [r(2, 9), r(2, 10)], () => [r(2, 5), r(11, 25)], () => [r(2, 9), r(2, 9) * 10]]
    : s === 2 ? [() => [r(3, 9), r(13, 99)], () => [r(2, 9) * 10, r(2, 9) * 10], () => [r(2, 9), r(11, 50) * 10]]
    : [() => [r(3, 9), r(101, 499)], () => [pick([11, 12, 15, 25]), r(11, 19)], () => [r(11, 30), r(2, 9) * 10], () => [pick([25, 50]), r(4, 40) * 2]])();
    return Math.random() < .5 ? [x, y] : [y, x]; };
  const divDQ = s => pick(s === 1 ? [() => [r(2, 9), r(2, 10)], () => [r(2, 5), r(11, 25)], () => [r(2, 9), r(2, 9) * 10]]
    : s === 2 ? [() => [r(3, 9), r(12, 49)], () => [r(2, 9) * 10, r(2, 9) * 10], () => [r(3, 9), r(2, 9) * 100]]
    : [() => [r(4, 9), r(51, 150)], () => [pick([12, 15, 25, 50]), r(4, 40)], () => [r(11, 19), r(2, 9) * 10]])();
  const ART = {
    plus: s => { const [x, y] = plusAB(s); return `${z(x)} + ${z(y)} = __ | ${x + y}`; },
    minus: s => { if (s >= 2 && Math.random() < .25){ const g = s === 3 ? pick([1000, 10000]) : 1000, n = r(1, g / 10 - 1) * (s === 2 ? 10 : pick([1, 10])); return `${z(g)} − ${z(n)} = __ | ${g - n}`; }
      let x, y; do { [x, y] = plusAB(s); } while (x === y); return `${z(x + y)} − ${z(y)} = __ | ${x}`; },
    mal: s => { const [x, y] = malAB(s); return `${z(x)} · ${z(y)} = __ | ${x * y}`; },
    geteilt: s => { const [d, q] = divDQ(s); return `${z(d * q)} : ${z(d)} = __ | ${q}`; },
    luecke: s => { const k = r(0, 3);
      if (k === 0){ const [x, y] = plusAB(s); return `${z(x)} + __ = ${z(x + y)} | ${y}`; }
      if (k === 1){ let x, y; do { [x, y] = plusAB(s); } while (x === y); return `${z(x + y)} − __ = ${z(x)} | ${y}`; }
      if (k === 2){ const [x, y] = malAB(s); return `__ · ${z(y)} = ${z(x * y)} | ${x}`; }
      const [d, q] = divDQ(s); return `${z(d * q)} : __ = ${z(q)} | ${d}`; } };
  /* zufall: "kopf:<thema>" = Aufgaben aus ../schueler/kopfrechnen-aufgaben.js (KopfAufgaben, gleiche Themen wie das Kopfrechnen-Spiel) */
  const KOPF = (id, s) => { const q = window.KopfAufgaben.neu(id, s), f = q.f.replace(/\?/g, "__");
    return (f.includes("__") ? f : f + " = __") + " | " + String(q.a).replace(".", ","); };
  /* zufall: "kopf6:<thema>" = 6. Klasse aus ../schueler/kopfrechnen-aufgaben-6.js (KopfAufgaben6, Pipo 18.12.) */
  const KOPF6 = (id, s) => { const q = window.KopfAufgaben6.neu(id, s), f = q.f.replace(/\?/g, "__");
    return (f.includes("__") ? f : f + " = __") + " | " + String(q.a).replace(".", ","); };
  return a => { const kid = /^kopf:/.test(a.zufall || "") && window.KopfAufgaben ? a.zufall.slice(5) : null,
      k6 = /^kopf6:/.test(a.zufall || "") && window.KopfAufgaben6 ? a.zufall.slice(6) : null;
    const f = kid ? (s => KOPF(kid, s)) : k6 ? (s => KOPF6(k6, s)) : ART[a.zufall]; if (!f) return null; const s = Math.min(3, Math.max(1, Math.round(+a.stufe || 1))), n = Math.min(20, Math.max(1, Math.round(+a.anzahl || 8)));
    const seen = new Set(); for (let t = 0; seen.size < n && t < 500; t++) seen.add(f(s)); return [...seen].join("\n"); };
})();
function rechnenItems(a){
  const zl = a.zufall ? ZUFALL(a) : null;
  return lines(zl || a.liste).map(line => {
    let [t, ans] = line.split("|").map(x => x.trim());
    if (!t.includes("__")){ if (!t.includes("=")) t = t + " = __"; else if (/=\s*$/.test(t)) t = t + " __"; else t = t + " __"; }
    /* mehrere Lücken in einer Zeile (z. B. Zahlenfolge «2, 4, 6, __, __ | 8; 10»): Lösungen mit ; trennen */
    const n = t.split("__").length - 1;
    if (n > 1){ const as = String(ans ?? "").split(";").map(x => x.trim().replace(".", ",")).filter(Boolean); return as.length === n ? { t, a: as[0], as } : { t, a: "" }; }
    if (ans == null || ans === ""){ const l = t.split("=")[0]; ans = !l.includes("__") ? calc(l) : solveGap(t); ans = Number.isFinite(ans) ? fmt(ans) : ""; }
    return { t, a: String(ans).replace(".", ",") };
  }).filter(x => x.a !== "");
}

/* ---------- Wortgitter ---------- */
const FILL = "AAAAABBCCDDDEEEEEEEFFGGHHHIIIIJKKLLLMMNNNNNOOPQRRRRSSSSSTTTTUUUVWWXYZÄÖÜ";
function makeGrid(words, size, dirs){
  const W = words.map(w => w.toLocaleUpperCase("de-CH").replace(/\s+/g, ""));
  const D = dirs === "schwer" ? [[0,1],[1,0],[1,1],[-1,1]] : [[0,1],[1,0]];
  let n = Math.max(size || 10, ...W.map(w => w.length));
  for (let tries = 0; tries < 30; tries++, tries % 6 === 0 && n++){
    const g = Array.from({ length: n }, () => Array(n).fill("")), pos = [];
    let ok = true;
    for (const [oi, w] of W.map((w, i) => [i, w]).sort((x, y) => y[1].length - x[1].length)){
      let placed = false;
      for (let k = 0; k < 400 && !placed; k++){
        const [dr, dc] = D[Math.floor(Math.random() * D.length)], r0 = Math.floor(Math.random() * n), c0 = Math.floor(Math.random() * n);
        const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
        if (r1 < 0 || r1 >= n || c1 >= n) continue;
        let fit = true; for (let i = 0; i < w.length; i++){ const x = g[r0 + dr * i][c0 + dc * i]; if (x && x !== w[i]){ fit = false; break; } }
        if (!fit) continue;
        for (let i = 0; i < w.length; i++) g[r0 + dr * i][c0 + dc * i] = w[i];
        pos.push({ w, i: oi, r0, c0, r1, c1 }); placed = true;
      }
      if (!placed){ ok = false; break; }
    }
    if (!ok) continue;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) g[r][c] = FILL[Math.floor(Math.random() * FILL.length)];
    return { g, n, pos };
  }
  return null;
}
const cellsOf = (r0, c0, r1, c1) => { const dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0), len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
  if (r0 !== r1 && c0 !== c1 && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) return null;
  return Array.from({ length: len }, (_, i) => (r0 + dr * i) + "," + (c0 + dc * i)); };

/* ---------- Bausteine (Lückentext, Reihenfolge, Sortieren) ---------- */
const chip = (t, attr, cls = "") => `<button type="button" class="pchip ${cls}" ${attr}>${md(t)}</button>`;

/* Lückentext: ein Wort mit Lücke darin (z. B. «A[ff]en») bricht nie mitten im Wort um */
function nowrapGaps(pieces){
  const out = []; let grp = "", hasGap = false;
  const flush = () => { if (grp) out.push(hasGap ? `<span class="plw">${grp}</span>` : grp); grp = ""; hasGap = false; };
  pieces.forEach((h, k) => { if (k % 2){ grp += h; hasGap = true; return; }
    h.split(/( +|<br>)/).forEach(t => { if (!t) return; if (/^( +|<br>)$/.test(t)){ flush(); out.push(t); } else grp += t; }); });
  flush(); return out.join("");
}
/* =====================================================================
   DIE AUFGABENTYPEN
   ===================================================================== */
const TYPEN = {
/* ---------- Mathematik ---------- */
division: kfType({ name: "Schriftlich dividieren", gruppe: "Mathematik", auftrag: "Dividiere schriftlich.", punkte: 3,
  felder: [{ k: "a", l: "Dividend (Zahl, die geteilt wird)", t: "num" }, { k: "b", l: "Divisor (geteilt durch)", t: "num" }],
  ok: a => !(num(a.a) > 0 && num(a.b) > 0 && Number.isInteger(num(a.a)) && Number.isInteger(num(a.b)) && num(a.a) < 1e9 && num(a.b) < 1e5) ? "Dividend und Divisor müssen ganze Zahlen grösser als 0 sein."
    : num(a.a) % num(a.b) ? "Die Division muss ohne Rest aufgehen (Pipos Regel). Wähle eine andere Zahl." : "",
  init: a => modelInit(divModel(num(a.a), num(a.b))),
  view: (a, st, c) => gridHTML(st.m, st, c) }),
addition: kfType({ name: "Schriftlich addieren", gruppe: "Mathematik", auftrag: "Addiere schriftlich.", punkte: 2,
  felder: [{ k: "zahlen", l: "Zahlen (eine pro Zeile)", t: "area", ph: "345\n278" }],
  ok: a => lines(a.zahlen).filter(x => Number.isInteger(num(x)) && num(x) >= 0).length >= 2 ? "" : "Mindestens zwei ganze Zahlen eingeben.",
  init: a => modelInit(addModel(lines(a.zahlen).map(num).filter(Number.isInteger), "+")),
  view: (a, st, c) => gridHTML(st.m, st, c) + `<p class="phint">Die kleinen Felder sind für den Übertrag.</p>` }),
subtraktion: kfType({ name: "Schriftlich subtrahieren", gruppe: "Mathematik", auftrag: "Subtrahiere schriftlich.", punkte: 2,
  felder: [{ k: "zahlen", l: "Zahlen (eine pro Zeile, die grösste zuerst)", t: "area", ph: "802\n367" }],
  ok: a => { const z = lines(a.zahlen).map(num); return z.length >= 2 && z.every(x => Number.isInteger(x) && x >= 0) && z.slice(1).reduce((s, x) => s - x, z[0]) >= 0 ? "" : "Mindestens zwei ganze Zahlen, das Ergebnis darf nicht negativ sein."; },
  init: a => modelInit(addModel(lines(a.zahlen).map(num), "-")),
  view: (a, st, c) => gridHTML(st.m, st, c) + `<p class="phint">Die kleinen Felder sind für den Übertrag.</p>` }),
multiplikation: kfType({ name: "Schriftlich multiplizieren", gruppe: "Mathematik", auftrag: "Multipliziere schriftlich.", punkte: 3,
  felder: [{ k: "a", l: "Erste Zahl", t: "num" }, { k: "b", l: "Zweite Zahl", t: "num" }],
  ok: a => Number.isInteger(num(a.a)) && Number.isInteger(num(a.b)) && num(a.a) > 0 && num(a.b) > 0 && num(a.b) < 1e4 ? "" : "Zwei ganze Zahlen grösser als 0 eingeben.",
  init: a => modelInit(mulModel(num(a.a), num(a.b))),
  view: (a, st, c) => gridHTML(st.m, st, c) }),
rechnen: kfType({ name: "Rechnungen", gruppe: "Mathematik", auftrag: "Rechne.", padExtra: [",", "-"], keys: ",.-",
  felder: [{ k: "liste", l: "Rechnungen (eine pro Zeile)", t: "area", ph: "34 + 5\n7 · 8\n3 · __ = 21\n1,5 + 2,25",
    help: "Die Lösung rechne ich selbst aus. «__» markiert die Lücke. Eigene Lösung mit | angeben, z. B. «Hälfte von 18 = __ | 9»." }],
  ok: a => rechnenItems(a).length ? "" : "Mindestens eine Rechnung eingeben.",
  init: a => { const it = rechnenItems(a); const st = KF.init(it.flatMap((x, i) => (x.as || [x.a]).map((v, k) => ({ id: rid(i, k), a: v, len: 9 })))); st.it = it; return st; },
  view: (a, st, c) => `<div class="prech">${st.it.map((x, i) => { const seg = x.t.split("__");
    return `<div class="pxrow">${seg.map((s, k) => `<span>${E(s)}</span>${k < seg.length - 1 ? KF.cell(st, rid(i, k), c, "pfw") : ""}`).join("")}</div>`; }).join("")}</div>` }),
zahlenstrahl: kfType({ name: "Zahlenstrahl", gruppe: "Mathematik", auftrag: "Welche Zahlen zeigen die Pfeile?", padExtra: [","], keys: ",.",
  felder: [{ k: "von", l: "Anfang", t: "num", ph: "0" }, { k: "bis", l: "Ende", t: "num", ph: "100" }, { k: "schritt", l: "Grosse Striche alle", t: "num", ph: "10" },
    { k: "fein", l: "Kleine Striche alle (leer = keine)", t: "num", ph: "1" }, { k: "marken", l: "Gesuchte Zahlen (mit Komma getrennt)", t: "text", ph: "30, 47, 85" },
    { k: "alle", l: "Alle grossen Striche beschriften", t: "check" }],
  ok: a => { const v = num(a.von), b = num(a.bis), s = num(a.schritt), m = String(a.marken || "").split(/[;\s]+|,\s+/).map(num).filter(Number.isFinite);
    return Number.isFinite(v) && b > v && s > 0 && (b - v) / s <= 40 && m.length && m.every(x => x >= v && x <= b) ? "" : "Anfang, Ende, Abstand der Striche und Zahlen zwischen Anfang und Ende eingeben."; },
  init: a => { const m = String(a.marken || "").split(/[;\s]+|,\s+/).map(num).filter(Number.isFinite);
    const st = KF.init(m.map((x, i) => ({ id: "z" + i, a: fmt(x), len: 9 }))); st.mk = m; return st; },
  view: (a, st, c) => {
    const v = num(a.von), b = num(a.bis), s = num(a.schritt), f = num(a.fein), W = 640, L = 24, R = W - 24, X = x => L + (x - v) / (b - v) * (R - L);
    let t = ""; const N = Math.round((b - v) / s);
    if (f > 0 && (b - v) / f <= 400) for (let x = v; x <= b + 1e-9; x += f) t += `<line x1="${X(x)}" x2="${X(x)}" y1="62" y2="78"/>`;
    for (let k = 0; k <= N; k++){ const x = v + k * s; t += `<line class="pmaj" x1="${X(x)}" x2="${X(x)}" y1="54" y2="86"/>`;
      if (a.alle || k === 0 || k === N) t += `<text x="${X(x)}" y="108">${E(fmt(x))}</text>`; }
    const L2 = "ABCDEFGHIJ"; const mk = st.mk.map((x, i) => `<g class="parr"><path d="M${X(x)} 50 l-7 -12 h14z"/><text x="${X(x)}" y="28">${L2[i]}</text></g>`).join("");
    return `<div class="pzs"><svg viewBox="0 0 ${W} 118" role="img" aria-label="Zahlenstrahl von ${fmt(v)} bis ${fmt(b)}"><line class="pax" x1="${L - 10}" x2="${R + 14}" y1="70" y2="70"/>${t}${mk}</svg></div>
      <div class="prech">${st.mk.map((x, i) => `<div class="pxrow"><b>${L2[i]}</b><span>=</span>${KF.cell(st, "z" + i, c, "pfw")}</div>`).join("")}</div>`; } }),

/* ---------- Sprache ---------- */
lueckentext: { name: "Lückentext", gruppe: "Sprache", auftrag: "Fülle die Lücken.",
  felder: [{ k: "text", l: "Text mit Lücken in [eckigen Klammern]", t: "area", ph: "Vor ein Nomen kann man einen [Artikel] schreiben.",
      help: "Mehrere richtige Antworten mit | trennen: [Artikel|Begleiter]. *kursiv* und **fett** gehen auch." },
    { k: "bausteine", l: "Wortbausteine zum Antippen zeigen", t: "check", def: true }, { k: "extra", l: "Zusätzliche falsche Bausteine (mit Komma getrennt)", t: "text", ph: "Punkt, Pronomen" },
    { k: "klein", l: "Gross- und Kleinschreibung nicht bewerten", t: "check" }],
  ok: a => /\[[^\]]+\]/.test(a.text || "") ? "" : "Mindestens eine Lücke in [eckigen Klammern] eingeben.",
  /* «[~Null] oder [~Fünf]»: Lücken mit ~ direkt nacheinander dürfen in beliebiger Reihenfolge stehen (Pipo 17.12.) */
  parts: a => String(a.text || "").split(/(\[[^\]]+\])/).map(p => /^\[.+\]$/.test(p) ? { gap: p.slice(1, -1).replace(/^~/, ""), tausch: p[1] === "~" } : { t: p }),
  oks(a, st){ const tg = this.parts(a).filter(p => p.gap).map(p => p.tausch), res = st.gaps.map((g, i) => same(st.v[i], g, !a.klein));
    for (let i = 0; i < st.gaps.length;){ if (!tg[i]){ i++; continue; } let j = i; while (j < st.gaps.length && tg[j]) j++;
      const used = []; for (let k = i; k < j; k++){ const m = st.gaps.slice(i, j).findIndex((g, n) => !used[n] && same(st.v[k], g, !a.klein)); res[k] = m >= 0; if (m >= 0) used[m] = true; }
      i = j; }
    return res; },
  init(a){ const gaps = this.parts(a).filter(p => p.gap).map(p => p.gap);
    const bank = a.bausteine ? mix([...gaps.map(g => alts(g)[0]), ...String(a.extra || "").split(",").map(x => x.trim()).filter(Boolean)]).map((t, i) => ({ t, i })) : [];
    return { v: gaps.map(() => ""), use: gaps.map(() => -1), bank, cur: 0, gaps }; },
  n: (a, st) => st.gaps.length,
  view(a, st, c){ let gi = 0; const okl = c.done ? this.oks(a, st) : [];
    return `<div class="pltext">${nowrapGaps(this.parts(a).map(p => { if (!p.gap) return md(p.t); const i = gi++, v = st.v[i];
      const ok = c.done ? okl[i] : null, show = c.done && !ok && c.loes ? alts(p.gap)[0] : v;
      const cls = `pgap${c.done ? (ok ? " ok" : c.loes ? " pfix" : " bad") : ""}${!c.done && st.cur === i && a.bausteine ? " cur" : ""}`;
      const w = Math.max(4, ...alts(p.gap).map(x => x.length)) * .62 + 1.6;
      if (a.bausteine || c.done) return `<button type="button" class="${cls}" data-gap="${i}" style="min-width:${w}em"${c.done ? " disabled" : ""}>${E(show)}</button>`;
      return `<input class="${cls}" data-gin="${i}" value="${E(v)}" style="width:${w}em" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Lücke ${i + 1}">`; }))}</div>
      ${c.done && st.gaps.some((g, i) => caseOnly(st.v[i], g)) && !a.klein ? `<p class="phint">Achte auf die Gross- und Kleinschreibung.</p>` : ""}`; },
  foot(a, st, c){ if (!a.bausteine || c.done) return ""; return `<div class="pbank">${st.bank.map(b => st.use.includes(b.i) ? `<span class="pchip pused">${md(b.t)}</span>` : chip(b.t, `data-bank="${b.i}"`)).join("")}</div>`; },
  on(e, a, st){
    const g = e.target.closest("[data-gap]"); if (g){ const i = +g.dataset.gap; if (st.v[i]){ st.v[i] = ""; st.use[i] = -1; } st.cur = i; return true; }
    const b = e.target.closest("[data-bank]"); if (b){ const bi = +b.dataset.bank, it = st.bank.find(x => x.i === bi);
      let i = st.cur; if (st.v[i]) i = st.v.findIndex(x => !x); if (i < 0) return false;
      st.v[i] = it.t; st.use[i] = bi; const nx = st.v.findIndex((x, k) => !x && k > i); st.cur = nx >= 0 ? nx : Math.max(0, st.v.findIndex(x => !x)); return true; }
    if (e.type === "input"){ const x = e.target.closest("[data-gin]"); if (x) st.v[+x.dataset.gin] = x.value; }
    return false; },
  key(e, a, st){ if (e.key === "Enter" && e.target.matches?.("[data-gin]")){ const nx = e.target.parentElement.querySelector(`[data-gin="${+e.target.dataset.gin + 1}"]`); if (nx){ nx.focus(); return true; } } return false; },
  check(a, st){ st.r = this.oks(a, st); return st.r.filter(Boolean).length; } },

wortgitter: { pointer: true, name: "Wortgitter", gruppe: "Sprache", auftrag: "Im Wortgitter sind Wörter versteckt. Finde sie.",
  felder: [{ k: "woerter", l: "Versteckte Wörter (eines pro Zeile)", t: "area", ph: "König\nAuto\nMonster" },
    { k: "groesse", l: "Grösse (Buchstaben pro Zeile)", t: "num", ph: "10" },
    { k: "richtung", l: "Richtungen", t: "select", opts: [["einfach", "Nur → und ↓"], ["schwer", "Auch schräg"]] },
    { k: "liste", l: "Gesuchte Wörter anzeigen", t: "check" }],
  ok: a => { const w = lines(a.woerter); return w.length && w.every(x => x.replace(/\s/g, "").length >= 2 && x.length <= 16) ? "" : "Mindestens ein Wort (2 bis 16 Buchstaben) eingeben."; },
  init(a){ const words = lines(a.woerter), gr = makeGrid(words, Math.min(16, Math.max(6, num(a.groesse) || 10)), a.richtung);
    return { words, gr, found: [], sel: null, hover: null }; },
  n: (a, st) => st.words.length,
  view(a, st, c){
    const { g, n, pos } = st.gr; const hit = new Map();
    const show = c.done && c.loes ? pos.map((p, i) => i) : st.found;
    show.forEach(i => { const p = pos[i]; cellsOf(p.r0, p.c0, p.r1, p.c1).forEach(k => hit.set(k, (hit.get(k) || []).concat(i))); });
    const selC = st.sel && st.hover ? (cellsOf(st.sel[0], st.sel[1], st.hover[0], st.hover[1]) || []) : st.sel ? [st.sel.join(",")] : [];
    const total = st.words.length, nf = st.found.length;
    return `<p class="pxcount">${nf} von ${total} gefunden</p>
      <div class="pwg" style="--n:${n}" data-wg>${g.map((row, r) => row.map((ch, cc) => { const k = r + "," + cc, h = hit.get(k);
        return `<span class="pwc${h ? ` pw${h[h.length - 1] % 6}` + (c.done && c.loes && !st.found.includes(h[h.length - 1]) ? " pwmiss" : "") : ""}${selC.includes(k) ? " psel" : ""}" data-rc="${k}">${E(ch)}</span>`; }).join("")).join("")}</div>
      ${a.liste || c.done ? `<div class="pwlist">${pos.map((p, i) => `<span class="${st.found.includes(i) ? "pfound" : c.done ? "pmiss" : ""}">${E(st.words[p.i])}</span>`).join("")}</div>` : ""}`; },
  /* Wörter: Anfangs- und Endbuchstaben antippen oder darüber ziehen */
  pick(a, st, k){ const [r, c] = k.split(",").map(Number);
    if (!st.sel){ st.sel = [r, c]; st.hover = null; return; }
    const cells = cellsOf(st.sel[0], st.sel[1], r, c); st.sel = null; st.hover = null; if (!cells || cells.length < 2) return;
    const word = cells.map(x => { const [rr, cc] = x.split(",").map(Number); return st.gr.g[rr][cc]; }).join("");
    st.gr.pos.forEach((p, i) => { if (st.found.includes(i)) return; if (p.w === word || [...p.w].reverse().join("") === word){ const pc = cellsOf(p.r0, p.c0, p.r1, p.c1).join("|");
      if (pc === cells.join("|") || pc === cells.slice().reverse().join("|")) st.found.push(i); } }); },
  on(e, a, st, c){ if (c.done) return false; const t = e.target.closest?.("[data-rc]");
    if (e.type === "pointerdown" && t){ st.drag = t.dataset.rc; if (!st.sel){ this.pick(a, st, t.dataset.rc); st.fresh = true; } else st.fresh = false; return true; }
    if (e.type === "pointermove" && st.drag && st.sel){ const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-rc]"); if (el){ const [r, cc] = el.dataset.rc.split(",").map(Number); if (!st.hover || st.hover[0] !== r || st.hover[1] !== cc){ st.hover = [r, cc]; return "light"; } } return false; }
    if (e.type === "pointerup" && st.drag){ const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-rc]"), k = el?.dataset.rc; const from = st.drag; st.drag = null;
      if (k && k !== from){ this.pick(a, st, k); return true; }
      if (k && k === from && !st.fresh){ this.pick(a, st, k); return true; } return true; }
    return false; },
  check(a, st){ st.r = st.gr.pos.map((p, i) => st.found.includes(i)); return st.found.length; } },

sortieren: { name: "Sortieren (z. B. Wortarten)", gruppe: "Sprache", auftrag: "Ordne die Wörter richtig zu.",
  felder: [{ k: "gruppen", l: "Gruppen (mit Komma getrennt)", t: "text", ph: "Nomen, Verb, Adjektiv" },
    { k: "woerter", l: "Wörter: «Wort = Gruppe», eines pro Zeile", t: "area", ph: "Haus = Nomen\nlaufen = Verb\nschön = Adjektiv" }],
  G: a => String(a.gruppen || "").split(",").map(x => x.trim()).filter(Boolean),
  W: a => lines(a.woerter).map(l => { const i = l.lastIndexOf("="); return i < 0 ? null : { w: l.slice(0, i).trim(), g: l.slice(i + 1).trim() }; }).filter(x => x && x.w),
  ok(a){ const g = this.G(a), w = this.W(a); return g.length >= 2 && w.length && w.every(x => g.includes(x.g)) ? "" : "Mindestens zwei Gruppen und Wörter mit «Wort = Gruppe» eingeben (Gruppe genau wie oben geschrieben)."; },
  init(a){ const w = this.W(a); return { it: mix(w.map((x, i) => i)), w, at: w.map(() => -1), sel: null }; },
  n: (a, st) => st.w.length,
  view(a, st, c){ const G = this.G(a);
    return `<div class="psort" style="--g:${G.length}">${G.map((g, gi) => `<div class="pbin${st.sel != null && !c.done ? " ptarget" : ""}" data-bin="${gi}"><b>${E(g)}</b><div class="pbinw">${st.it.filter(i => st.at[i] === gi).map(i => {
      const ok = c.done ? st.w[i].g === g : null; return chip(st.w[i].w + (c.done && !ok && c.loes ? " → " + st.w[i].g : ""), `data-it="${i}"${c.done ? " disabled" : ""}`, (c.done ? (ok ? "ok" : "bad") : "") + (!c.done && st.sel === i ? " psel" : "")); }).join("")}</div></div>`).join("")}</div>
      ${c.done && st.at.some(x => x < 0) ? `<p class="phint">Nicht zugeordnet: ${st.it.filter(i => st.at[i] < 0).map(i => E(st.w[i].w) + (c.loes ? " → " + E(st.w[i].g) : "")).join(", ")}</p>` : ""}`; },
  foot(a, st, c){ if (c.done) return ""; const rest = st.it.filter(i => st.at[i] < 0);
    return rest.length ? `<div class="pbank">${rest.map(i => chip(st.w[i].w, `data-it="${i}"`, st.sel === i ? "psel" : "")).join("")}</div><p class="phint pbh">Wort antippen, dann die Gruppe${a.bild ? " (unter dem Bild, nach unten scrollen)" : ""}.</p>` : ""; },
  /* Wort antippen, dann Gruppe; ist ein Wort gewählt, zählt ein Tipp irgendwo in eine Gruppe als Ziel */
  on(e, a, st){ const it = e.target.closest("[data-it]"), b = e.target.closest("[data-bin]");
    if (b && st.sel != null && (!it || +it.dataset.it !== st.sel)){ st.at[st.sel] = +b.dataset.bin; st.sel = null; return true; }
    if (it){ const i = +it.dataset.it; st.sel = st.sel === i ? null : i; return true; }
    return false; },
  check(a, st){ const G = this.G(a); st.r = st.w.map((x, i) => st.at[i] >= 0 && G[st.at[i]] === x.g); return st.r.filter(Boolean).length; } },

reihenfolge: { name: "Reihenfolge (z. B. Satz bauen)", gruppe: "Sprache", auftrag: "Bring die Teile in die richtige Reihenfolge.",
  felder: [{ k: "teile", l: "Teile in der richtigen Reihenfolge (einer pro Zeile)", t: "area", ph: "Je\nm'appelle\nLéa." },
    { k: "nebeneinander", l: "Nebeneinander als Satz zeigen", t: "check", def: true }],
  ok: a => lines(a.teile).length >= 2 ? "" : "Mindestens zwei Teile eingeben.",
  init: a => { const t = lines(a.teile); let o = mix(t.map((x, i) => i)); if (o.every((x, i) => x === i) && t.length > 1) o = o.reverse(); return { t, pool: o, line: [] }; },
  n: (a, st) => st.t.length,
  view(a, st, c){ return `<div class="pline${a.nebeneinander ? "" : " pcol"}">${st.line.length ? st.line.map((i, k) => chip(st.t[i], `data-ln="${k}"${c.done ? " disabled" : ""}`, c.done ? (st.t[i] === st.t[k] ? "ok" : "bad") : "")).join("") : `<span class="pph">Tippe die Teile unten der Reihe nach an.</span>`}</div>
    ${c.done && c.loes && !this.check(a, st, true) ? `<div class="psol"><small>Lösung</small><div class="pline${a.nebeneinander ? "" : " pcol"}">${st.t.map(t => `<span class="pchip ok">${md(t)}</span>`).join("")}</div></div>` : ""}`; },
  foot(a, st, c){ if (c.done) return ""; const rest = st.pool.filter(i => !st.line.includes(i)); return rest.length ? `<div class="pbank">${rest.map(i => chip(st.t[i], `data-pl="${i}"`)).join("")}</div>` : ""; },
  on(e, a, st){ const p = e.target.closest("[data-pl]"); if (p){ st.line.push(+p.dataset.pl); return true; }
    const l = e.target.closest("[data-ln]"); if (l){ st.line.splice(+l.dataset.ln, 1); return true; } return false; },
  check(a, st, all){ const r = st.t.map((t, k) => st.line[k] != null && st.t[st.line[k]] === t); if (all) return r.every(Boolean); st.r = r; return r.filter(Boolean).length; } },

eingabe: { name: "Fragen mit Antwort (z. B. Wörtli)", gruppe: "Sprache", auftrag: "Schreibe die Antworten.",
  felder: [{ k: "fragen", l: "«Frage = Antwort», eine pro Zeile", t: "area", ph: "la maison = das Haus\nder Hund = le chien | un chien",
      help: "Mehrere richtige Antworten mit | trennen." }, { k: "klein", l: "Gross- und Kleinschreibung nicht bewerten", t: "check" }],
  Q: a => lines(a.fragen).map(l => { const i = l.indexOf("="); return i < 0 ? null : { f: l.slice(0, i).trim(), a: l.slice(i + 1).trim() }; }).filter(x => x && x.a),
  ok(a){ return this.Q(a).length ? "" : "Mindestens eine Zeile «Frage = Antwort» eingeben."; },
  init(a){ const q = this.Q(a); return { q, v: q.map(() => "") }; },
  n: (a, st) => st.q.length,
  view(a, st, c){ return `<div class="pqa">${st.q.map((x, i) => { const ok = c.done ? same(st.v[i], x.a, !a.klein) : null;
    return `<label class="pqrow"><span>${md(x.f)}</span><span class="pqin"><input data-qi="${i}" value="${E(st.v[i])}" class="${c.done ? (ok ? "ok" : "bad") : ""}" ${c.done ? "disabled" : ""} autocapitalize="off" autocomplete="off" spellcheck="false">
      ${c.done && !ok ? `<small>${caseOnly(st.v[i], x.a) && !a.klein ? "Gross/klein beachten. " : ""}${c.loes ? "Richtig: <b>" + E(alts(x.a).join(" / ")) + "</b>" : ""}</small>` : ""}</span></label>`; }).join("")}</div>`; },
  on(e, a, st){ if (e.type === "input"){ const x = e.target.closest("[data-qi]"); if (x) st.v[+x.dataset.qi] = x.value; } return false; },
  key(e){ if (e.key === "Enter" && e.target.matches?.("[data-qi]")){ const nx = e.target.closest(".pqa").querySelector(`[data-qi="${+e.target.dataset.qi + 1}"]`); if (nx){ nx.focus(); return true; } } return false; },
  check(a, st){ st.r = st.q.map((x, i) => same(st.v[i], x.a, !a.klein)); return st.r.filter(Boolean).length; } },

/* ---------- Für alle Fächer ---------- */
auswahl: { name: "Auswahl (Multiple Choice)", gruppe: "Alle Fächer", auftrag: "Wähle die richtige Antwort.",
  felder: [{ k: "fragen", l: "Fragen und Antworten", t: "area", ph: "Wie viele Beine hat eine Spinne?\n* 8\n- 6\n- 4\n\nWelche Tiere sind Säugetiere?\n* Wal\n* Fledermaus\n- Hai",
    help: "Zuerst die Frage, darunter die Antworten: * richtig, - falsch. Leerzeile vor der nächsten Frage. Mehrere * = mehrere richtig." }],
  Q: a => String(a.fragen || "").split(/\n\s*\n/).map(b => { const L = lines(b); if (!L.length) return null; const q = { f: "", o: [] };
    L.forEach(l => { if (/^[*+]\s*/.test(l)) q.o.push({ t: l.replace(/^[*+]\s*/, ""), r: true }); else if (/^-\s*/.test(l)) q.o.push({ t: l.replace(/^-\s*/, ""), r: false }); else q.f += (q.f ? " " : "") + l; });
    return q.o.length >= 2 && q.o.some(o => o.r) ? q : null; }).filter(Boolean),
  ok(a){ return this.Q(a).length ? "" : "Mindestens eine Frage mit zwei Antworten (* richtig, - falsch) eingeben."; },
  init(a){ const q = this.Q(a); return { q, ord: q.map(x => a.fest ? x.o.map((o, i) => i) : mix(x.o.map((o, i) => i))), v: q.map(() => []) }; },
  n: (a, st) => st.q.length,
  view(a, st, c){ return st.q.map((q, qi) => { const multi = q.o.filter(o => o.r).length > 1;
    return `<div class="pmc">${q.f ? `<p class="pmq">${md(q.f)}</p>` : ""}${multi ? `<small class="pmh">Mehrere Antworten sind richtig.</small>` : ""}<div class="pmo">${st.ord[qi].map(oi => { const o = q.o[oi], on = st.v[qi].includes(oi);
      const cls = c.done ? (o.r && on ? "ok" : !o.r && on ? "bad" : o.r && c.loes ? "pmiss" : "") : "";
      return `<button type="button" class="popt ${cls}" data-mc="${qi}:${oi}" aria-pressed="${on}"${c.done ? " disabled" : ""}><i class="${multi ? "pbox" : "pdot"}"></i>${md(o.t)}</button>`; }).join("")}</div></div>`; }).join(""); },
  on(e, a, st){ const b = e.target.closest("[data-mc]"); if (!b) return false; const [qi, oi] = b.dataset.mc.split(":").map(Number), q = st.q[qi], multi = q.o.filter(o => o.r).length > 1;
    const v = st.v[qi]; if (multi){ const k = v.indexOf(oi); k < 0 ? v.push(oi) : v.splice(k, 1); } else st.v[qi] = [oi]; return true; },
  check(a, st){ st.r = st.q.map((q, qi) => q.o.every((o, oi) => o.r === st.v[qi].includes(oi))); return st.r.filter(Boolean).length; } },

richtigfalsch: { name: "Richtig oder falsch", gruppe: "Alle Fächer", auftrag: "Richtig oder falsch?",
  felder: [{ k: "aussagen", l: "Aussagen: «R: …» richtig, «F: …» falsch", t: "area", ph: "R: Der Rhein fliesst durch Basel.\nF: Bern liegt am Bodensee." }],
  A: a => lines(a.aussagen).map(l => { const m = /^([RFrf])\s*[:.)]\s*(.+)$/.exec(l); return m ? { t: m[2], r: m[1].toUpperCase() === "R" } : null; }).filter(Boolean),
  ok(a){ return this.A(a).length ? "" : "Mindestens eine Aussage mit «R:» oder «F:» am Anfang eingeben."; },
  init(a){ const s = this.A(a); return { s, v: s.map(() => null) }; },
  n: (a, st) => st.s.length,
  view(a, st, c){ return `<div class="prf">${st.s.map((x, i) => { const ok = c.done ? st.v[i] === x.r : null;
    const b = (val, l) => { const on = st.v[i] === val; let cls = on ? "on" : ""; if (c.done){ if (on) cls += ok ? " ok" : " bad"; else if (c.loes && x.r === val && !ok) cls += " pmiss"; }
      return `<button type="button" class="${cls}" data-rf="${i}:${val ? 1 : 0}" aria-pressed="${on}"${c.done ? " disabled" : ""}>${l}</button>`; };
    return `<div class="prfrow"><p>${md(x.t)}</p><div class="pseg">${b(true, "Richtig")}${b(false, "Falsch")}</div></div>`; }).join("")}</div>`; },
  on(e, a, st){ const b = e.target.closest("[data-rf]"); if (!b) return false; const [i, v] = b.dataset.rf.split(":").map(Number); st.v[i] = !!v; return true; },
  check(a, st){ st.r = st.s.map((x, i) => st.v[i] === x.r); return st.r.filter(Boolean).length; } },

paare: { name: "Paare zuordnen", gruppe: "Alle Fächer", auftrag: "Ordne zu, was zusammengehört.",
  felder: [{ k: "paare", l: "«Links = Rechts», ein Paar pro Zeile", t: "area", ph: "le chien = der Hund\nle chat = die Katze\nla vache = die Kuh" }],
  P: a => lines(a.paare).map(l => { const i = l.indexOf("="); return i < 0 ? null : { l: l.slice(0, i).trim(), r: l.slice(i + 1).trim() }; }).filter(x => x && x.l && x.r),
  ok(a){ return this.P(a).length >= 2 ? "" : "Mindestens zwei Paare «Links = Rechts» eingeben."; },
  init(a){ const p = this.P(a); return { p, L: mix(p.map((x, i) => i)), R: mix(p.map((x, i) => i)), link: {}, sel: null }; },
  n: (a, st) => st.p.length,
  view(a, st, c){ const col = {}; Object.keys(st.link).forEach((l, k) => { col["l" + l] = col["r" + st.link[l]] = k % 6; });
    const okL = l => st.link[l] != null && st.p[l].r === st.p[st.link[l]].r;
    return `<div class="ppairs"><div>${st.L.map(i => `<button type="button" class="pchip pp${col["l" + i] != null ? " pw" + col["l" + i] : ""}${st.sel === "l" + i ? " psel" : ""}${c.done ? (okL(i) ? " ok" : " bad") : ""}" data-pp="l${i}"${c.done ? " disabled" : ""}>${md(st.p[i].l)}${c.done && c.loes && !okL(i) ? `<small>→ ${E(st.p[i].r)}</small>` : ""}</button>`).join("")}</div>
      <div>${st.R.map(i => `<button type="button" class="pchip pp${col["r" + i] != null ? " pw" + col["r" + i] : ""}${st.sel === "r" + i ? " psel" : ""}" data-pp="r${i}"${c.done ? " disabled" : ""}>${md(st.p[i].r)}</button>`).join("")}</div></div>
      ${c.done ? "" : `<p class="phint">Links antippen, dann das passende Feld rechts. Nochmals antippen löst das Paar.</p>`}`; },
  on(e, a, st){ const b = e.target.closest("[data-pp]"); if (!b) return false; const k = b.dataset.pp, side = k[0], i = +k.slice(1);
    const unlink = () => { if (side === "l") delete st.link[i]; else Object.keys(st.link).forEach(l => { if (st.link[l] === i) delete st.link[l]; }); };
    const linked = side === "l" ? st.link[i] != null : Object.values(st.link).includes(i);
    if (!st.sel){ if (linked){ unlink(); return true; } st.sel = k; return true; }
    if (st.sel === k){ st.sel = null; return true; }
    if (st.sel[0] === side){ st.sel = k; return true; }
    const l = side === "l" ? i : +st.sel.slice(1), r = side === "r" ? i : +st.sel.slice(1);
    delete st.link[l]; Object.keys(st.link).forEach(x => { if (st.link[x] === r) delete st.link[x]; }); st.link[l] = r; st.sel = null; return true; },
  check(a, st){ st.r = st.p.map((x, l) => st.link[l] != null && st.p[st.link[l]].r === x.r); return st.r.filter(Boolean).length; } }
};
/* Punkte: Standard = Anzahl Teile (schriftliche Verfahren: fester Wert), gerundet auf halbe Punkte */
function punkte(a, st){ const T = TYPEN[a.typ]; const p = num(a.punkte); return p > 0 ? p : T.punkte || T.n(a, st); }
const half = x => Math.round(x * 2) / 2;
function score(a, st){ const T = TYPEN[a.typ], n = T.n(a, st) || 1, ok = T.check(a, st); return { ok, n, p: half(punkte(a, st) * ok / n), max: punkte(a, st) }; }
return { TYPEN, E, md, mix, lines, num, fmt, score, punkte, half, same, calc, rid };
})();
