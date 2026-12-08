/* Gemeinde-Jagd (Pipo 8.12.): NMG-Spiel im Schülerbereich, damit sich die Kinder die Appenzeller Gemeinden merken.
   Zwei Spiele in einem (Pipo wählte «Beides in einem Spiel»):
   - Jagd: Ein Name erscheint, das Kind tippt die Gemeinde auf der Karte an. Bläss (Appenzeller Sennenhund) springt hin.
     Stufe 1 mit Nummern, Stufe 2 ohne Nummern gegen die Zeit, Stufe 3 «Nummern-Profi»: Namen zur Nummer schreiben (wie die Prüfung).
   - Puzzle: Die Gemeinden sind Puzzleteile und kommen an den richtigen Platz (ziehen oder antippen + Platz antippen).
   - Entdecken: frei antippen, Name und Nummer erscheinen.
   Karte und Nummern = Skizze der Übungsprüfungen Appenzellerland (gemeinden-karte.js). Alles bleibt auf dem Gerät (localStorage schueler.gemeinden). */
"use strict";
(() => {
const K = window.GEMEINDE_KARTE; if (!K) return;
const ORTE = K.orte, BYID = Object.fromEntries(ORTE.map(o => [o.id, o]));
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const KEY = "schueler.gemeinden";
let P = Object.assign({ best: {}, sterne: {}, ton: true }, LS.get(KEY, {}) || {});
const save = () => LS.set(KEY, P);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, ms));
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";
/* Namen vergleichen: gross/klein egal, ä = ae, Bindestrich/Leerzeichen egal */
const norm = t => String(t || "").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[\s\-.]/g, "");
const art = o => o.k === "AR" ? "Gemeinde" : "Bezirk";

/* ---------- Spiele und Stufen ---------- */
const SPIELE = {
  j1: { typ: "jagd", name: "Jagd 1", titel: "Mit Nummern", info: "Alle 20 Gemeinden und 6 Bezirke. Die Nummern helfen dir.", nummern: true },
  j2: { typ: "jagd", name: "Jagd 2", titel: "Ohne Nummern", info: "Ohne Nummern und gegen die Zeit: Je schneller, desto mehr Punkte.", nummern: false, zeit: 9 },
  j3: { typ: "name", name: "Jagd 3", titel: "Nummern-Profi", info: "Bläss zeigt eine Nummer. Schreib den Namen, wie in der Prüfung.", nummern: true },
  p1: { typ: "puzzle", name: "Puzzle 1", titel: "Ausserrhoden", info: "Lege die 20 Gemeinden an den richtigen Platz.", nur: "AR" },
  p2: { typ: "puzzle", name: "Puzzle 2", titel: "Innerrhoden", info: "Lege die 6 Bezirke an den richtigen Platz.", nur: "AI" },
  p3: { typ: "puzzle", name: "Puzzle 3", titel: "Ganzes Appenzellerland", info: "Alle 26 Teile, ohne Nummern auf der Karte.", nur: "" }
};
const sterneVon = f => f === 0 ? 3 : f <= 4 ? 2 : 1;

/* ---------- Spielzeiten: wie Biber-Sprung und Adventskalender (während der Schulzeit gesperrt) ----------
   6.00–8.00, 11.45–13.30 und ab Schulschluss bis Mitternacht (Mo/Fr 15.15, Di/Do 16.00, Mi 12.00, Sa/So ab 7.00).
   Weihnachtsferien (20.12.–5.1.) den ganzen Tag. Ein angefangenes Spiel darf fertig gespielt werden. */
const AB = [[7, 0], [15, 15], [16, 0], [12, 0], [16, 0], [15, 15], [7, 0]];
const FENSTER = [[6 * 60, 8 * 60], [11 * 60 + 45, 13 * 60 + 30]];
const ferien = d => (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() <= 5);
const hm = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
function fenster(d){
  if (ferien(d)) return [[0, 24 * 60]];
  const ab = AB[d.getDay()];
  return [...FENSTER, [ab[0] * 60 + ab[1], 24 * 60]].sort((a, b) => a[0] - b[0]).reduce((l, f) => {
    const z = l[l.length - 1]; if (z && f[0] <= z[1]) z[1] = Math.max(z[1], f[1]); else l.push([...f]); return l; }, []);
}
function zeit(d = new Date()){
  const min = d.getHours() * 60 + d.getMinutes(), l = fenster(d);
  const jetzt = l.find(f => min >= f[0] && min < f[1]), n = l.find(f => f[0] > min);
  return { offen: !!jetzt, bis: jetzt ? (jetzt[1] >= 24 * 60 ? "Mitternacht" : hm(jetzt[1]) + " Uhr") : "", naechst: n ? hm(n[0]) : "" };
}
let TEST = false; /* #test-gemeinden: Pipo darf immer spielen */

/* ---------- Zeichnungen ---------- */
/* Bläss, ein Appenzeller Sennenhund (eigene Zeichnung): schwarz mit weisser Blesse, Brust und Pfoten, braune Backen, Ringelschwanz. */
function blaessSVG(){
  return `<g class="gj-hund">
  <path class="gj-schwanz" d="M-19 -15q-10-12 0-17q8-3 7 6q-1 5-6 3" fill="none" stroke="#1d1a17" stroke-width="4.5" stroke-linecap="round"/>
  <g class="gj-beine"><path class="gj-b1" d="M-13 -5v10" stroke="#1d1a17" stroke-width="5" stroke-linecap="round"/><path class="gj-b2" d="M10 -5v10" stroke="#1d1a17" stroke-width="5" stroke-linecap="round"/>
    <path d="M-13 3v3M10 3v3" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <path class="gj-b3" d="M-7 -5v10" stroke="#2f2a26" stroke-width="5" stroke-linecap="round"/><path class="gj-b4" d="M16 -5v10" stroke="#2f2a26" stroke-width="5" stroke-linecap="round"/>
    <path d="M-7 3v3M16 3v3" stroke="#f3ede4" stroke-width="5" stroke-linecap="round"/><path d="M-13 -2v3M10 -2v3M-7 -2v3M16 -2v3" stroke="#b4602a" stroke-width="5"/></g>
  <ellipse cx="0" cy="-13" rx="21" ry="11" fill="#1d1a17"/>
  <path d="M8 -6q10 2 13-6q2 8-4 10q-6 2-9-4z" fill="#fff"/>
  <g class="gj-kopf"><path d="M13 -22q2-11 13-11q11 0 12 10q1 8-9 9q-10 1-14-2q-3-2-2-6z" fill="#1d1a17"/>
    <path d="M27 -33q2 8 0 16q6 3 11-1q1-6-4-8q-3-2-7-7z" fill="#fff"/>
    <ellipse cx="35" cy="-17" rx="5" ry="3.5" fill="#fff"/><ellipse cx="38.5" cy="-19" rx="2.3" ry="1.8" fill="#1d1a17"/>
    <circle cx="22" cy="-17" r="3" fill="#b4602a"/><circle cx="31" cy="-26" r="2.4" fill="#b4602a"/>
    <g class="gj-auge"><circle cx="31" cy="-23.5" r="2.2" fill="#1d1a17"/><circle cx="31.8" cy="-24.3" r=".8" fill="#fff"/></g>
    <path class="gj-ohr" d="M17 -32l-6 4 5 7 4-8z" fill="#2f2a26"/>
    <path d="M34 -13q-2 2-5 1" stroke="#1d1a17" stroke-width="1" fill="none"/>
    <path d="M20 -13q5 3 11 0" stroke="#c8452c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="-11.5" r="1.4" fill="#f2b632"/></g>
  </g>`;
}
const HUND_KLEIN = `<svg viewBox="-28 -40 74 50" aria-hidden="true">${blaessSVG()}</svg>`;
const ICON = { ton: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  still: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>',
  zu: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>' };
const STERN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
const VB = K.vb.join(" ");
const pathsOf = o => o.d.map(d => `<path d="${d}"/>`).join("");
/* Kleines Kartenbild für die Karte im Schülerbereich */
function bild(){
  return `<span class="gj-mini"><svg viewBox="${VB}" aria-hidden="true">${ORTE.map(o => `<g class="gj-mo ${o.k}">${pathsOf(o)}</g>`).join("")}</svg><span class="gj-mhund">${HUND_KLEIN}</span></span>`;
}

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
let AC = null;
function ton(t0){
  if (!P.ton) return;
  try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const env = (d, v = .16) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .05); };
  if (t0 === "ok"){ o.type = "triangle"; o.frequency.setValueAtTime(587, t); o.frequency.setValueAtTime(880, t + .09); env(.3); }
  else if (t0 === "hop"){ o.type = "sine"; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(760, t + .2); env(.24, .1); }
  else if (t0 === "falsch"){ o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(120, t + .3); env(.32, .07); }
  else if (t0 === "klick"){ o.type = "square"; o.frequency.setValueAtTime(1200, t); env(.06, .05); }
  else if (t0 === "wuff"){ o.type = "sawtooth"; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(140, t + .12); env(.16, .09); }
  else if (t0 === "sieg"){ o.type = "triangle"; [523, 659, 784, 1047, 1319].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .12)); env(.75); }
}

/* ---------- Overlay ---------- */
let ov = null, G = null, vvH = null;
const $ = s => ov && ov.querySelector(s);
const $$ = s => ov ? [...ov.querySelectorAll(s)] : [];
function open(){
  if (ov) return;
  ov = document.createElement("div"); ov.className = "gj"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Gemeinde-Jagd");
  ov.innerHTML = `
  <div class="gj-top"><button class="gj-ib" data-menu aria-label="Zur Spielauswahl" hidden>${ICON.menu}</button>
    <div class="gj-hud"></div>
    <button class="gj-ib" data-ton aria-label="Ton an oder aus"></button><button class="gj-ib" data-zu aria-label="Spiel schliessen">${ICON.zu}</button></div>
  <div class="gj-stage">
    <div class="gj-himmel"><i class="gj-wolke w1"></i><i class="gj-wolke w2"></i></div>
    <div class="gj-kartebox"><svg class="gj-map" viewBox="${VB}" role="img" aria-label="Karte vom Appenzellerland"></svg>
      <div class="gj-zoom"><button class="gj-zb" data-zoom="1" aria-label="Karte vergrössern">+</button><button class="gj-zb" data-zoom="-1" aria-label="Karte verkleinern" disabled>−</button></div></div>
    <div class="gj-ablage" hidden></div>
    <div class="gj-fx"></div>
    <div class="gj-msg" aria-live="assertive"></div>
    <div class="gj-menu" hidden></div>
  </div>
  <div class="gj-bar" aria-live="polite"></div>`;
  document.body.append(ov); document.body.classList.add("gj-open");
  ov.addEventListener("click", onClick);
  ov.addEventListener("submit", e => { e.preventDefault(); if (G?.typ === "name") namePruefen(); });
  if (window.visualViewport){ vvH = () => { ov.style.height = visualViewport.height + "px"; ov.style.top = visualViewport.offsetTop + "px"; }; visualViewport.addEventListener("resize", vvH); visualViewport.addEventListener("scroll", vvH); vvH(); }
  setTon(); karte(); menu();
}
function close(){
  if (!ov) return; G = null; stopTimer();
  if (vvH){ visualViewport.removeEventListener("resize", vvH); visualViewport.removeEventListener("scroll", vvH); vvH = null; }
  ov.remove(); ov = null; document.body.classList.remove("gj-open");
  document.dispatchEvent(new CustomEvent("gemeinden-zu"));
}
function setTon(){ const b = $("[data-ton]"); b.innerHTML = P.ton ? ICON.ton : ICON.still; b.setAttribute("aria-pressed", P.ton); }

/* ---------- Karte ---------- */
function karte(){
  const m = $(".gj-map");
  m.innerHTML = `
    <defs><filter id="gjSchatten" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3a2a1a" flood-opacity=".35"/></filter></defs>
    <g class="gj-land" filter="url(#gjSchatten)">${ORTE.map(o => `<g class="gj-o ${o.k}" data-id="${o.id}">${pathsOf(o)}</g>`).join("")}</g>
    <g class="gj-deko" aria-hidden="true">
      <path d="${K.saentis}" fill="#5b524a"/><text x="287" y="535" class="gj-dt">Säntis</text>
      <rect x="325" y="131" width="12" height="12" rx="2" fill="#5b524a"/><text x="319" y="142" text-anchor="end" class="gj-dt">St. Gallen</text>
      <g transform="translate(60 470)"><path d="M0 -22l7 18-7-5-7 5z" fill="#5b524a"/><text y="14" text-anchor="middle" class="gj-dt">N</text></g>
    </g>
    <g class="gj-nr" aria-hidden="true">${ORTE.map(o => o.k === "AR"
      ? `<g class="gj-n" data-n="${o.id}"><circle cx="${o.lx}" cy="${o.ly}" r="11.5"/><text x="${o.lx}" y="${o.ly + 4.2}">${o.nr}</text></g>`
      : `<g class="gj-n AI" data-n="${o.id}"><rect x="${o.lx - (o.nr.length * 4.5 + 6)}" y="${o.ly - 12}" width="${o.nr.length * 9 + 12}" height="24" rx="5"/><text x="${o.lx}" y="${o.ly + 5}">${o.nr}</text></g>`).join("")}</g>
    <g class="gj-namen" aria-hidden="true"></g>
    <g class="gj-blaess" transform="translate(630 515)">${blaessSVG()}</g>
    <g class="gj-blase" aria-hidden="true" hidden><rect rx="9"/><path class="gj-zipfel"/><text></text></g>`;
  m.addEventListener("click", kartenKlick);
  m.addEventListener("pointerdown", panStart);
  sicht = [...K.vb]; sichtSetzen();
  hund.x = 630; hund.y = 515; hund.dir = 1;
}
const ortEl = id => $(`.gj-o[data-id="${id}"]`);
function zustand(id, cls, an = true){ ortEl(id)?.classList.toggle(cls, an); }
function nummern(an){ $(".gj-map").classList.toggle("ohne-nr", !an); }
/* Sprechblase mit dem Namen über einer Gemeinde */
let blaseT = 0;
function blase(o, text, art = ""){
  const b = $(".gj-blase"); if (!b) return; clearTimeout(blaseT);
  const t = b.querySelector("text"); t.textContent = text; b.removeAttribute("hidden"); b.setAttribute("class", "gj-blase " + art);
  const w = t.getComputedTextLength ? t.getComputedTextLength() + 22 : text.length * 9 + 22;
  let x = Math.max(K.vb[0] + w / 2 + 4, Math.min(K.vb[0] + K.vb[2] - w / 2 - 4, o.lx)), y = o.ly - 40;
  if (y < K.vb[1] + 20) y = o.ly + 40;
  b.querySelector("rect").setAttribute("x", x - w / 2); b.querySelector("rect").setAttribute("y", y - 15);
  b.querySelector("rect").setAttribute("width", w); b.querySelector("rect").setAttribute("height", 30);
  t.setAttribute("x", x); t.setAttribute("y", y + 6);
  const oben = y < o.ly; b.querySelector(".gj-zipfel").setAttribute("d", oben ? `M${o.lx - 7} ${y + 14}L${o.lx} ${o.ly - 13}L${o.lx + 7} ${y + 14}z` : `M${o.lx - 7} ${y - 14}L${o.lx} ${o.ly + 13}L${o.lx + 7} ${y - 14}z`);
  b.style.animation = "none"; b.getBBox(); b.style.animation = "";
  blaseT = setTimeout(() => { if (b.isConnected) b.setAttribute("hidden", ""); }, 1800);
}

/* ---------- Zoom (Handy: kleine Gemeinden wie Lutzenberg sind sonst schwer zu treffen) ----------
   Knöpfe + und −, mit dem Finger verschieben, mit zwei Fingern zoomen. Ein Verschieben zählt nicht als Antippen. */
let sicht = null, pan = null, panBewegt = 0;
const zeiger = new Map();
function sichtSetzen(){
  const [X, Y, W, H] = K.vb, w = Math.min(W, Math.max(W / 4, sicht[2])), h = w * H / W;
  sicht[2] = w; sicht[3] = h; sicht[0] = Math.max(X, Math.min(X + W - w, sicht[0])); sicht[1] = Math.max(Y, Math.min(Y + H - h, sicht[1]));
  const m = $(".gj-map"); if (!m) return; m.setAttribute("viewBox", sicht.map(v => v.toFixed(1)).join(" "));
  const gross = w < W - 1; m.classList.toggle("gezoomt", gross);
  const zb = $$(".gj-zb"); if (zb.length){ zb[0].disabled = w <= W / 4 + 1; zb[1].disabled = !gross; }
}
function zoom(f, cx, cy){
  if (cx === undefined){ cx = sicht[0] + sicht[2] / 2; cy = sicht[1] + sicht[3] / 2; }
  const w = sicht[2] * f, h = sicht[3] * f;
  sicht = [cx - (cx - sicht[0]) * f, cy - (cy - sicht[1]) * f, w, h]; sichtSetzen(); ton("klick");
}
function svgPunkt(x, y){ return new DOMPoint(x, y).matrixTransform($(".gj-map").getScreenCTM().inverse()); }
function panStart(e){
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  if (zeiger.size === 1){ panBewegt = 0; pan = { x: e.clientX, y: e.clientY, s: [...sicht] }; }
  else if (zeiger.size === 2){ const [a, b] = [...zeiger.values()]; pan = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: [...sicht], m: svgPunkt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }
  if (zeiger.size === 1){ addEventListener("pointermove", panMove, { passive: false }); addEventListener("pointerup", panEnde); addEventListener("pointercancel", panEnde); }
}
function panMove(e){
  if (!zeiger.has(e.pointerId) || !pan) return;
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  const m = $(".gj-map"); if (!m) return;
  if (zeiger.size >= 2 && pan.d){
    const [a, b] = [...zeiger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 10) return;
    const f = pan.d / d, w = pan.s[2] * f, h = pan.s[3] * f;
    sicht = [pan.m.x - (pan.m.x - pan.s[0]) * f, pan.m.y - (pan.m.y - pan.s[1]) * f, w, h]; sichtSetzen(); panBewegt = 99; e.preventDefault(); return;
  }
  if (zeiger.size !== 1 || pan.d) return;
  const dx = e.clientX - pan.x, dy = e.clientY - pan.y; panBewegt = Math.max(panBewegt, Math.hypot(dx, dy));
  if (sicht[2] >= K.vb[2] - 1 || panBewegt < 6) return;
  const ctm = m.getScreenCTM(), sk = 1 / ctm.a;
  sicht[0] = pan.s[0] - dx * sk; sicht[1] = pan.s[1] - dy * sk; sichtSetzen(); e.preventDefault();
}
function panEnde(e){
  zeiger.delete(e.pointerId);
  if (zeiger.size === 1){ const [p] = [...zeiger.values()]; pan = { x: p[0], y: p[1], s: [...sicht] }; return; }
  if (zeiger.size) return;
  pan = null; removeEventListener("pointermove", panMove); removeEventListener("pointerup", panEnde); removeEventListener("pointercancel", panEnde);
}

/* ---------- Bläss springt ---------- */
const hund = { x: 630, y: 515, dir: 1, raf: 0 };
function hundStellen(){ const g = $(".gj-blaess"); if (g) g.setAttribute("transform", `translate(${hund.x.toFixed(1)} ${hund.y.toFixed(1)}) scale(${hund.dir} 1)`); }
function springe(x, y, dauer = 520){
  return new Promise(res => {
    cancelAnimationFrame(hund.raf);
    const x0 = hund.x, y0 = hund.y, g = $(".gj-blaess"); if (!g){ res(); return; }
    hund.dir = x < x0 - 2 ? -1 : x > x0 + 2 ? 1 : hund.dir;
    if (RUHIG){ hund.x = x; hund.y = y; hundStellen(); res(); return; }
    const hoch = Math.min(120, 40 + Math.hypot(x - x0, y - y0) * .35), t0 = performance.now();
    g.classList.add("springt"); ton("hop");
    const f = now => {
      if (!ov){ res(); return; }
      const k = Math.min(1, (now - t0) / dauer), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      hund.x = x0 + (x - x0) * e; hund.y = y0 + (y - y0) * e - Math.sin(Math.PI * k) * hoch; hundStellen();
      if (k < 1) hund.raf = requestAnimationFrame(f); else { g.classList.remove("springt"); g.classList.add("landet"); setTimeout(() => g.classList.remove("landet"), 300); res(); }
    };
    hund.raf = requestAnimationFrame(f);
  });
}
const heim = () => springe(630, 515, 600);
function hundMacht(cls, ms = 700){ const g = $(".gj-blaess"); if (!g) return; g.classList.remove(cls); g.getBBox(); g.classList.add(cls); setTimeout(() => g.classList.remove(cls), ms); }

/* ---------- Effekte ---------- */
function svgZuBild(x, y){ const m = $(".gj-map"), p = new DOMPoint(x, y).matrixTransform(m.getScreenCTM()), r = $(".gj-fx").getBoundingClientRect(); return [p.x - r.left, p.y - r.top]; }
function funken(o, n = 12){
  if (RUHIG) return; const [x, y] = svgZuBild(o.lx, o.ly), fx = $(".gj-fx");
  for (let i = 0; i < n; i++){ const d = document.createElement("i"); d.className = "gj-funke f" + (i % 3); const a = Math.PI * 2 * i / n + rnd(-.2, .2), r = rnd(36, 80);
    d.style.left = x + "px"; d.style.top = y + "px"; d.style.setProperty("--x", Math.cos(a) * r + "px"); d.style.setProperty("--y", Math.sin(a) * r - 16 + "px"); d.style.setProperty("--r", rnd(-180, 180) + "deg");
    fx.append(d); setTimeout(() => d.remove(), 950); }
}
function plus(o, t){ const [x, y] = svgZuBild(o.lx, o.ly), d = document.createElement("div"); d.className = "gj-plus"; d.textContent = t; d.style.left = x + "px"; d.style.top = y + "px"; $(".gj-fx").append(d); setTimeout(() => d.remove(), 1100); }
function meldung(t, art = ""){ const m = $(".gj-msg"); m.className = "gj-msg " + art; m.textContent = t; m.style.animation = "none"; m.offsetWidth; m.style.animation = ""; }

/* ---------- Menü ---------- */
function menu(){
  G = null; stopTimer(); $(".gj-msg").textContent = ""; $(".gj-blase")?.setAttribute("hidden", "");
  ov.classList.remove("spielt", "puzzle");
  $("[data-menu]").hidden = true; $(".gj-hud").innerHTML = `<b class="gj-titel">Gemeinde-Jagd</b>`;
  $(".gj-ablage").hidden = true; $(".gj-bar").innerHTML = "";
  ORTE.forEach(o => { const e = ortEl(o.id); e.setAttribute("class", "gj-o " + o.k); });
  $(".gj-namen").innerHTML = ""; nummern(true); sicht = [...K.vb]; sichtSetzen();
  const z = zeit(), zu = !z.offen && !TEST;
  const karteS = id => { const s = SPIELE[id], st = P.sterne[id] || 0, b = P.best[id];
    return `<button class="gj-wahl ${s.typ}" data-spiel="${id}" ${zu ? "disabled" : ""}><b>${esc(s.name)}: ${esc(s.titel)}</b><span>${esc(s.info)}</span>
      <span class="gj-st" aria-label="${st} von 3 Sternen">${[1, 2, 3].map(i => `<i class="${i <= st ? "an" : ""}">${STERN}</i>`).join("")}${b ? `<small>${s.typ === "puzzle" ? `Bestzeit ${zeitText(b)}` : `Rekord ${b} Punkte`}</small>` : ""}</span></button>`; };
  const m = $(".gj-menu"); m.hidden = false;
  m.innerHTML = `<div class="gj-mk">
    <div class="gj-mkopf"><span class="gj-mhund2">${HUND_KLEIN}</span><div><h2>Gemeinde-Jagd</h2><p>Hilf Bläss, alle Gemeinden und Bezirke im Appenzellerland zu finden!</p></div></div>
    ${zu ? `<p class="gj-schlaf">Bläss schläft gerade${z.naechst ? `. Wieder wach ab ${esc(z.naechst)} Uhr` : ". Morgen geht es weiter"}.</p>` : ""}
    <h3>Jagd: Finde die Gemeinde auf der Karte</h3><div class="gj-wl">${["j1", "j2", "j3"].map(karteS).join("")}</div>
    <h3>Puzzle: Lege die Teile an ihren Platz</h3><div class="gj-wl">${["p1", "p2", "p3"].map(karteS).join("")}</div>
    <button class="gj-entdecken" data-spiel="ent" ${zu ? "disabled" : ""}>Zuerst entdecken: Tippe die Karte an und lerne die Namen</button>
  </div>`;
  m.scrollTop = 0;
  heim();
}
const zeitText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function onClick(e){
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-zu")){ close(); return; }
  if (b.hasAttribute("data-ton")){ P.ton = !P.ton; save(); setTon(); return; }
  if (b.hasAttribute("data-menu")){ menu(); return; }
  if (b.dataset.spiel){ const z = zeit(); if (!z.offen && !TEST){ menu(); return; } starte(b.dataset.spiel); return; }
  if (b.hasAttribute("data-nochmal")){ starte(G.id); return; }
  if (b.dataset.teil){ teilWaehlen(b.dataset.teil); return; }
  if (b.dataset.zoom){ zoom(+b.dataset.zoom > 0 ? 1 / 1.7 : 1.7); return; }
}

/* ---------- Spiel starten ---------- */
function starte(id){
  stopTimer(); $(".gj-msg").textContent = ""; $(".gj-blase")?.setAttribute("hidden", ""); $(".gj-menu").hidden = true; $("[data-menu]").hidden = false; ov.classList.add("spielt");
  ORTE.forEach(o => ortEl(o.id).setAttribute("class", "gj-o " + o.k)); $(".gj-namen").innerHTML = "";
  if (id === "ent"){ G = { id, typ: "ent" }; nummern(true); $(".gj-hud").innerHTML = `<b class="gj-titel">Entdecken</b>`;
    $(".gj-bar").innerHTML = `<p class="gj-frage">Tippe eine Gemeinde an. Bläss zeigt dir den Namen.</p>`; ov.classList.remove("puzzle"); $(".gj-ablage").hidden = true; return; }
  const s = SPIELE[id];
  G = { id, typ: s.typ, s, fehler: 0, pkt: 0, serie: 0, start: Date.now(), fertig: new Set(), falsch: {} };
  if (s.typ === "puzzle"){ puzzleStart(); return; }
  ov.classList.remove("puzzle"); $(".gj-ablage").hidden = true;
  nummern(s.nummern);
  G.liste = shuffle(ORTE.map(o => o.id)); G.n = G.liste.length;
  naechste();
}
function hud(){
  if (!G) return; const s = G.s, n = G.fertig.size, total = G.n;
  $(".gj-hud").innerHTML = `<span class="gj-fort" aria-label="${n} von ${total}"><i style="width:${(n / total * 100).toFixed(1)}%"></i><b>${n} / ${total}</b></span>
    ${s.typ === "puzzle" ? `<span class="gj-pkt gj-uhr">${zeitText(Math.floor((Date.now() - G.start) / 1000))}</span>` : `<span class="gj-pkt">${G.pkt} Punkte</span>`}
    ${G.serie >= 3 ? `<span class="gj-serie">${G.serie}er-Serie!</span>` : ""}`;
}

/* ---------- Jagd ---------- */
let timer = 0;
function stopTimer(){ clearInterval(timer); timer = 0; }
function naechste(){
  stopTimer();
  if (!G) return;
  if (!G.liste.length){ ende(); return; }
  G.ziel = G.liste[0]; G.versuche = 0; G.t0 = Date.now(); G.gesperrt = false;
  const o = BYID[G.ziel];
  hud();
  if (G.typ === "name"){
    zustand(o.id, "zeigt");
    $(".gj-bar").innerHTML = `<form class="gj-nf" autocomplete="off"><label for="gjIn">Wie heisst ${o.k === "AR" ? "die Gemeinde" : "der Bezirk"} <b class="gj-zahl">${esc(o.nr)}</b>?</label>
      <span class="gj-nz"><input id="gjIn" class="gj-in" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="30" placeholder="Name"><button class="gj-go" type="submit">Prüfen</button></span></form>`;
    springe(o.lx - 20, o.ly + 8).then(() => hundMacht("bellt"));
    setTimeout(() => { const i = $(".gj-in"); if (i && matchMedia("(pointer:fine)").matches) i.focus(); }, 50);
    return;
  }
  $(".gj-bar").innerHTML = `<p class="gj-frage">Wo ist ${o.k === "AR" ? "die Gemeinde" : "der Bezirk"} <b>${esc(o.n)}</b>?</p>${G.s.zeit ? `<span class="gj-zeit"><i></i></span>` : ""}`;
  const f = $(".gj-frage b"); f.style.animation = "none"; f.offsetWidth; f.style.animation = "";
  if (G.s.zeit){ const bar = $(".gj-zeit i"), d = G.s.zeit * 1000;
    timer = setInterval(() => { if (!G || G.gesperrt) return; const r = 1 - (Date.now() - G.t0) / d; if (bar) bar.style.width = Math.max(0, r * 100) + "%";
      if (r <= .3) bar?.classList.add("knapp"); if (r <= 0){ stopTimer(); zuSpaet(); } }, 100); }
}
function kartenKlick(e){
  if (panBewegt > 8) return; /* verschoben, nicht angetippt */
  const g = e.target.closest(".gj-o"); if (!g || !G) return;
  const o = BYID[g.dataset.id];
  if (G.typ === "ent"){ ton("klick"); zustand(o.id, "gefunden"); blase(o, `${o.nr} ${o.n}`); springe(o.lx - 20, o.ly + 8); return; }
  if (G.typ === "puzzle"){ if (G.wahl) ablegen(G.wahl, o.id); return; }
  if (G.typ !== "jagd" || G.gesperrt) return;
  if (o.id === G.ziel) treffer(o); else daneben(o);
}
async function treffer(o){
  const g = G; G.gesperrt = true; stopTimer();
  const fehlerfrei = !G.versuche;
  G.serie = fehlerfrei ? G.serie + 1 : 0;
  let p = fehlerfrei ? 10 : G.versuche === 1 ? 5 : 2;
  if (G.s.zeit && fehlerfrei) p += Math.max(0, Math.round(G.s.zeit - (Date.now() - G.t0) / 1000));
  if (G.serie >= 3) p += 5;
  G.pkt += p; G.fertig.add(o.id); G.liste.shift();
  zustand(o.id, "zeigt", false); zustand(o.id, "gefunden"); ton("ok");
  blase(o, o.n, "gut"); funken(o); plus(o, "+" + p);
  if (G.serie >= 3 && G.serie % 3 === 0) meldung(`${G.serie} richtig hintereinander!`, "gut");
  hud();
  await springe(o.lx - 20, o.ly + 8); hundMacht("freut");
  await wait(RUHIG ? 400 : 550);
  if (G === g) naechste();
}
function daneben(o){
  G.versuche++; G.fehler++; G.serie = 0; ton("falsch");
  G.falsch[G.ziel] = true;
  const e = ortEl(o.id); e.classList.remove("wackelt"); e.getBBox(); e.classList.add("wackelt"); setTimeout(() => e.classList.remove("wackelt"), 600);
  blase(o, `Das ist ${o.n}`, "falsch"); hundMacht("schuettelt");
  if (G.versuche >= 2) zustand(G.ziel, "tipp"); /* nach dem zweiten Fehler blinkt der richtige Ort */
  hud();
}
async function zuSpaet(){
  if (!G) return; G.gesperrt = true; G.fehler++; G.serie = 0; G.falsch[G.ziel] = true;
  const g = G, o = BYID[G.ziel]; ton("falsch"); meldung("Zu spät!", "falsch");
  zustand(o.id, "tipp"); blase(o, `Hier ist ${o.n}`, "falsch"); await springe(o.lx - 20, o.ly + 8);
  await wait(1500); if (G !== g) return; zustand(o.id, "tipp", false);
  G.liste.push(G.liste.shift()); /* kommt später nochmals */
  naechste();
}
/* Nummern-Profi: Namen eintippen */
async function namePruefen(){
  if (!G || G.gesperrt) return;
  const i = $(".gj-in"), v = i?.value || ""; if (!v.trim()){ i?.focus(); return; }
  const o = BYID[G.ziel], ok = norm(v) === norm(o.n);
  if (ok){
    G.gesperrt = true; const fehlerfrei = !G.versuche; G.serie = fehlerfrei ? G.serie + 1 : 0;
    let p = fehlerfrei ? 10 : 3; if (G.serie >= 3) p += 5; G.pkt += p;
    G.fertig.add(o.id); G.liste.shift(); zustand(o.id, "zeigt", false); zustand(o.id, "gefunden");
    ton("ok"); blase(o, o.n, "gut"); funken(o); plus(o, "+" + p); hundMacht("freut"); hud();
    i.classList.add("gut"); const g = G; await wait(900); if (G === g) naechste(); return;
  }
  G.versuche++; G.fehler++; G.serie = 0; ton("falsch"); hundMacht("schuettelt"); hud();
  i.classList.remove("falsch"); i.offsetWidth; i.classList.add("falsch");
  if (G.versuche === 1){ meldung(nahe(norm(v), norm(o.n)) ? "Fast! Schau genau, wie man es schreibt." : "Nicht ganz. Versuch es nochmals!", "falsch"); i.select(); return; }
  /* zweiter Fehler: richtige Lösung zeigen, kommt später nochmals */
  const g = G; G.gesperrt = true; G.falsch[o.id] = true; blase(o, o.n, "falsch"); meldung(`Das ist ${o.n}. Das kommt nochmals.`, "falsch");
  await wait(2200); if (G !== g) return; G.liste.push(G.liste.shift()); zustand(o.id, "zeigt", false); naechste();
}
function nahe(a, b){ /* höchstens ein Buchstabe anders */
  if (Math.abs(a.length - b.length) > 1) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length] <= 1;
}

/* ---------- Puzzle ---------- */
function puzzleStart(){
  const nur = G.s.nur;
  ov.classList.add("puzzle"); nummern(false);
  G.teile = shuffle(ORTE.filter(o => !nur || o.k === nur).map(o => o.id)); G.n = G.teile.length;
  ORTE.forEach(o => { if (nur && o.k !== nur) zustand(o.id, "fix"); else zustand(o.id, "leer"); });
  $(".gj-bar").innerHTML = `<p class="gj-frage">Zieh ein Teil auf die Karte. Oder: Teil antippen, dann den Platz antippen.</p>`;
  ablage(); hud();
  timer = setInterval(() => { if (G?.typ === "puzzle" && !G.ende) hud(); }, 1000);
}
function teilSVG(o){
  const xs = o.d.flatMap(d => [...d.matchAll(/([\d.]+) ([\d.]+)/g)].map(m => [+m[1], +m[2]]));
  const x0 = Math.min(...xs.map(p => p[0])), x1 = Math.max(...xs.map(p => p[0])), y0 = Math.min(...xs.map(p => p[1])), y1 = Math.max(...xs.map(p => p[1]));
  const w = x1 - x0, h = y1 - y0, m = 4;
  o.box = [x0, y0, w, h];
  return `<svg viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true"><g class="gj-o ${o.k}">${pathsOf(o)}</g></svg>`;
}
function ablage(){
  const a = $(".gj-ablage"); a.hidden = false;
  a.innerHTML = G.teile.filter(id => !G.fertig.has(id)).map(id => { const o = BYID[id];
    return `<button class="gj-teil ${o.k}${G.wahl === id ? " gewaehlt" : ""}" data-teil="${id}" aria-pressed="${G.wahl === id}" aria-label="${esc(o.n)}">${teilSVG(o)}<b>${esc(o.n)}</b></button>`; }).join("");
  a.querySelectorAll(".gj-teil").forEach(b => b.addEventListener("pointerdown", ziehStart));
}
function teilWaehlen(id){
  if (!G || G.typ !== "puzzle" || zieh?.bewegt) return;
  G.wahl = G.wahl === id ? null : id; ton("klick");
  $$(".gj-teil").forEach(b => { const an = b.dataset.teil === G.wahl; b.classList.toggle("gewaehlt", an); b.setAttribute("aria-pressed", an); });
  if (G.wahl) meldung(`Tippe auf der Karte, wo ${BYID[id].n} liegt.`);
}
/* Ziehen: ein Kartenteil in Kartengrösse folgt dem Finger */
let zieh = null;
function ziehStart(e){
  if (!G || G.typ !== "puzzle" || e.button > 0) return;
  const id = e.currentTarget.dataset.teil, o = BYID[id], m = $(".gj-map"), ctm = m.getScreenCTM(); if (!ctm) return;
  zieh = { id, o, sx: e.clientX, sy: e.clientY, bewegt: false, el: null, ctm, quelle: e.currentTarget, pid: e.pointerId };
  addEventListener("pointermove", ziehMove, { passive: false }); addEventListener("pointerup", ziehEnde); addEventListener("pointercancel", ziehEnde);
}
function ziehMove(e){
  if (!zieh || e.pointerId !== zieh.pid) return;
  const dx = e.clientX - zieh.sx, dy = e.clientY - zieh.sy;
  if (!zieh.bewegt){
    if (Math.hypot(dx, dy) < 8) return;
    /* In der Ablage darf man wischen (scrollen); nur in Richtung Karte ziehen nimmt das Teil */
    const a = $(".gj-ablage"), quer = a.scrollWidth > a.clientWidth + 4, hoch = a.scrollHeight > a.clientHeight + 4;
    if (quer && Math.abs(dx) > Math.abs(dy) * 1.2){ ziehWeg(); return; } /* Handy: Ablage seitlich wischen */
    if (!quer && hoch && Math.abs(dy) > Math.abs(dx) * 1.2 && e.pointerType !== "mouse"){ ziehWeg(); return; } /* Tablet quer: Ablage rauf/runter wischen */
    zieh.bewegt = true;
    const o = zieh.o, s = zieh.ctm.a, [x0, y0, w, h] = o.box || [0, 0, 0, 0], m = 4;
    const el = document.createElement("div"); el.className = "gj-ziehen";
    el.innerHTML = `<svg viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" width="${(w + 2 * m) * s}" height="${(h + 2 * m) * s}"><g class="gj-o ${o.k}">${pathsOf(o)}</g></svg>`;
    zieh.ax = (o.lx - x0 + m) * s; zieh.ay = (o.ly - y0 + m) * s; /* Ankerpunkt = Nummernpunkt der Gemeinde */
    ov.append(el); zieh.el = el; zieh.quelle.classList.add("weg"); ton("klick");
  }
  e.preventDefault();
  const auf = matchMedia("(pointer:coarse)").matches ? 46 : 0; /* auf dem Tablet etwas über dem Finger, damit man den Platz sieht */
  zieh.el.style.transform = `translate(${e.clientX - zieh.ax}px, ${e.clientY - zieh.ay - auf}px)`;
  zieh.px = e.clientX; zieh.py = e.clientY - auf;
}
function ziehWeg(){ removeEventListener("pointermove", ziehMove); removeEventListener("pointerup", ziehEnde); removeEventListener("pointercancel", ziehEnde); }
function ziehEnde(e){
  ziehWeg(); const z = zieh; if (!z) return;
  setTimeout(() => { zieh = null; }, 0);
  if (!z.bewegt) return;
  z.el.remove(); z.quelle.classList.remove("weg");
  if (e.type === "pointercancel") return;
  const m = $(".gj-map"), p = new DOMPoint(z.px, z.py).matrixTransform(m.getScreenCTM().inverse());
  const unter = document.elementsFromPoint(z.px, z.py).find(el => el.closest?.(".gj-map .gj-o"));
  const ziel = unter ? unter.closest(".gj-o").dataset.id : null;
  const o = z.o, nah = Math.hypot(p.x - o.lx, p.y - o.ly) < 26;
  const r = $(".gj-kartebox").getBoundingClientRect();
  if (z.px < r.left || z.px > r.right || z.py < r.top || z.py > r.bottom){ return; } /* zurück in die Ablage */
  ablegen(z.id, nah ? z.id : ziel);
}
async function ablegen(id, zielId){
  if (!G || G.typ !== "puzzle") return;
  const o = BYID[id];
  if (zielId === id){
    G.fertig.add(id); G.wahl = null; G.serie++;
    zustand(id, "leer", false); zustand(id, "gefunden"); zustand(id, "rastet"); setTimeout(() => zustand(id, "rastet", false), 700);
    ton("ok"); funken(o, 10); blase(o, o.n, "gut"); ablage(); hud();
    springe(o.lx - 20, o.ly + 8).then(() => hundMacht("freut"));
    if (G.fertig.size === G.n){ const g = G; G.ende = true; await wait(900); if (G === g) ende(); }
    return;
  }
  G.fehler++; G.serie = 0; G.falsch[id] = (G.falsch[id] || 0) + 1; ton("falsch"); hundMacht("schuettelt");
  const t = zielId && BYID[zielId];
  if (t && !G.fertig.has(zielId) && !ortEl(zielId).classList.contains("fix")){
    const e = ortEl(zielId); e.classList.remove("wackelt"); e.getBBox(); e.classList.add("wackelt"); setTimeout(() => e.classList.remove("wackelt"), 600);
    meldung(`Dort liegt nicht ${o.n}.`, "falsch");
  } else meldung(`Da passt ${o.n} nicht hin.`, "falsch");
  if (G.falsch[id] >= 2){ zustand(id, "tipp"); setTimeout(() => zustand(id, "tipp", false), 2600); } /* Hilfe nach zwei Fehlern */
  hud();
}

/* ---------- Ende ---------- */
async function ende(){
  stopTimer(); if (!G) return;
  const g = G, id = g.id, st = sterneVon(g.fehler), puzzle = g.typ === "puzzle";
  const sek = Math.max(1, Math.round((Date.now() - g.start) / 1000));
  let neu = false;
  if (puzzle){ if (!P.best[id] || sek < P.best[id]){ P.best[id] = sek; neu = true; } }
  else if (!P.best[id] || g.pkt > P.best[id]){ P.best[id] = g.pkt; neu = true; }
  P.sterne[id] = Math.max(P.sterne[id] || 0, st); save();
  ton("sieg"); hud();
  /* Siegesrunde: alle Gemeinden leuchten nacheinander auf */
  if (!RUHIG){ const ids = [...ORTE].sort((a, b) => a.lx - b.lx).map(o => o.id);
    ids.forEach((x, i) => setTimeout(() => { if (G === g){ zustand(x, "welle"); setTimeout(() => G === g && zustand(x, "welle", false), 600); } }, i * 45)); }
  await springe(560, 470, 700); if (G !== g) return; hundMacht("tanzt", 2400);
  $(".gj-bar").innerHTML = "";
  const m = $(".gj-menu"); m.hidden = false;
  m.innerHTML = `<div class="gj-mk gj-ende">
    <div class="gj-gross-st">${[1, 2, 3].map(i => `<i class="${i <= st ? "an" : ""}" style="--d:${i * .25}s">${STERN}</i>`).join("")}</div>
    <h2>${st === 3 ? "Perfekt! Ohne einen Fehler!" : st === 2 ? "Super gemacht!" : "Geschafft!"}</h2>
    <p class="gj-erg">${puzzle ? `Zeit: <b>${zeitText(sek)}</b>` : `<b>${g.pkt}</b> Punkte`} · ${g.fehler === 0 ? "keine Fehler" : g.fehler === 1 ? "1 Fehler" : `${g.fehler} Fehler`}</p>
    ${neu ? `<p class="gj-neu">Neuer Rekord!</p>` : `<p class="gj-alt">${puzzle ? `Deine Bestzeit: ${zeitText(P.best[id])}` : `Dein Rekord: ${P.best[id]} Punkte`}</p>`}
    ${Object.keys(g.falsch).length ? `<p class="gj-ueben">Übe nochmals: ${Object.keys(g.falsch).map(x => `<b>${esc(BYID[x].n)}</b>`).join(", ")}</p>` : ""}
    <div class="gj-knoepfe"><button class="gj-go" data-nochmal>Nochmals spielen</button><button class="gj-go2" data-menu>Anderes Spiel</button></div>
  </div>`;
}

addEventListener("keydown", e => { if (!ov || e.key !== "Escape") return; e.preventDefault(); close(); }, true);
const stand = () => { P = Object.assign(P, LS.get(KEY, {}) || {}); return { sterne: Object.values(P.sterne || {}).reduce((a, b) => a + b, 0), von: Object.keys(SPIELE).length * 3 }; };
window.GemeindeJagd = { open, close, offen: () => !!ov, stand, bild, zeit, test: v => { TEST = !!v; } };
})();
