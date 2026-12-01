/* Klassenwerkzeuge: Sitzplan, Ämtli, Stundenplan, Belohnung, Abstimmen.
   Läuft nach dem Hauptskript in index.html und hängt sich in W, ICON und DOCK ein. */
"use strict";
(() => {
const STAR = '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />';
/* Symbole im Stil von Lucide (ISC-Lizenz), Pult und Strichliste selbst gezeichnet */
Object.assign(ICON, {
  seats:'<rect x="3" y="5" width="18" height="6" rx="1.5" /> <path d="M6 11v8" /> <path d="M18 11v8" /> <path d="M9 15h6" /> <path d="M10 19h4" />',
  jobs:'<path d="m17 2 4 4-4 4" /> <path d="M3 11v-1a4 4 0 0 1 4-4h14" /> <path d="m7 22-4-4 4-4" /> <path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  schedule:'<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" /> <path d="M9 3v18" /> <path d="M15 9v12" /> <path d="M3 15h18" />',
  reward: STAR,
  hands:'<path d="M5 4v16" /> <path d="M9 4v16" /> <path d="M13 4v16" /> <path d="M17 4v16" /> <path d="M3 17 20 7" />',
  bookmark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />'
});
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Knopf, der erst beim zweiten Klick innert 3 Sekunden auslöst */
function armed(b, label, ask, run){
  if (b.dataset.armed){ delete b.dataset.armed; run(); return; }
  b.dataset.armed = 1; b.textContent = ask;
  setTimeout(() => { if (b.isConnected && b.dataset.armed){ delete b.dataset.armed; b.textContent = label; } }, 3000);
}

/* =====================================================================
   SITZPLAN: Einzel-, Doppel- und Vierertische, frei verschieben und drehen
   ===================================================================== */
const TK = { 1:{ c:1, r:1, l:"Einzeltisch" }, 2:{ c:2, r:1, l:"Doppeltisch" }, 4:{ c:2, r:2, l:"Vierertisch" } };
const tShape = k => `<svg class="tsh" viewBox="0 0 24 18" aria-hidden="true">${k === 1 ? '<rect x="7" y="4" width="10" height="7" rx="1.5"/><rect x="9" y="12.5" width="6" height="2.5" rx="1"/>'
  : k === 2 ? '<rect x="2" y="4" width="20" height="7" rx="1.5"/><path d="M12 4v7"/><rect x="4" y="12.5" width="6" height="2.5" rx="1"/><rect x="14" y="12.5" width="6" height="2.5" rx="1"/>'
  : '<rect x="4" y="1" width="16" height="16" rx="1.5"/><path d="M12 1v16M4 9h16"/>'}</svg>`;
/* Grösse eines Tischs in Prozent der Raumbreite (w) und -höhe (h), Drehung berücksichtigt */
const tSize = (t, u, asp) => { const K = TK[t.k], w = K.c * u, h = K.r * u * .72 + (t.k === 4 ? 0 : u * .25), q = t.r % 180 !== 0; return { w: q ? h : w, h: (q ? w : h) * asp }; };
function tidy(d, asp){
  const gap = d.u * .5; let x = 3, y = 12, rowH = 0;
  d.tables.forEach(t => { t.r = 0; const s = tSize(t, d.u, asp);
    if (x + s.w > 97 && x > 3){ x = 3; y += rowH + gap * asp * 1.4; rowH = 0; }
    t.x = x + s.w / 2; t.y = y + s.h / 2; x += s.w + gap; rowH = Math.max(rowH, s.h); });
}
W.seats = { title:"Sitzplan", w:720, h:520, init:{ cls:null, tables:[], u:9, kind:2, edit:false },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    if (d.desks){ d.tables = d.desks.map(k => ({ k:1, x:k.x, y:k.y, r:0, s:[k.n || ""] })); delete d.desks; }
    const c = curClass(d), names = classes[c] || [];
    d.tables.forEach(t => { t.s = Array.from({ length: t.k }, (_, i) => names.includes(t.s[i]) ? t.s[i] : ""); });
    let sel = null; // [Tisch, Platz]
    const seated = () => d.tables.flatMap(t => t.s).filter(Boolean);
    const free = () => names.filter(n => !seated().includes(n));
    const cap = () => d.tables.reduce((a, t) => a + t.k, 0);
    el.innerHTML = `<div class="sroom"><div class="sfront">Wandtafel</div><div class="sdesks"></div></div>
      <div class="bar opt">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button><button class="b" data-tidy>Ordnen</button>
        <button class="b" data-u="-1" aria-label="Tische kleiner">Kleiner</button><button class="b" data-u="1" aria-label="Tische grösser">Grösser</button><button class="b" data-clr>Alle entfernen</button></div>
      <div class="bar">${[1, 2, 4].map(k => `<button class="b tadd${d.kind === k ? " on" : ""}" data-k="${k}" title="${TK[k].l} hinzufügen">${tShape(k)}${TK[k].l}</button>`).join("")}
        <button class="b p" data-mix>Mischen</button><button class="b" data-all>Plätze für alle</button>
        <button class="b" data-rot hidden>Drehen</button><button class="b" data-rm hidden>Tisch entfernen</button><span class="mini sfree"></span></div>`;
    handleClassSelect($(".cls", el), d, save, () => api.rerender());
    const box = $(".sdesks", el), room = $(".sroom", el);
    const asp = () => room.clientWidth / Math.max(1, room.clientHeight);
    function draw(){
      const u = d.u;
      box.innerHTML = d.tables.map((t, i) => { const K = TK[t.k], on = sel && sel[0] === i;
        return `<div class="tbl k${t.k}${on ? " on" : ""}" data-t="${i}" style="left:${t.x}%;top:${t.y}%;width:${K.c * u}cqw;--sh:${u * .72}cqw;transform:translate(-50%,-50%) rotate(${t.r}deg)">
          <div class="top" style="grid-template-columns:repeat(${K.c},1fr);grid-template-rows:repeat(${K.r},var(--sh))">${t.s.map((n, j) => `<button class="seat${n ? "" : " empty"}${on && sel[1] === j ? " sel" : ""}${t.k === 4 && j < 2 ? " up" : ""}" data-j="${j}"><span style="transform:rotate(${-t.r}deg)">${esc(n)}</span></button>`).join("")}</div>
          ${t.k === 4 ? "" : `<div class="chairs" style="grid-template-columns:repeat(${K.c},1fr)">${t.s.map(() => "<i></i>").join("")}</div>`}
          ${on ? `<button class="trot" data-trot aria-label="Tisch drehen" title="Um 90° drehen">${svg("rotate")}</button>` : ""}</div>`; }).join("");
      $("[data-rm]", el).hidden = $("[data-rot]", el).hidden = !sel;
      const f = free().length; $(".sfree", el).textContent = f && d.tables.length ? `${f} ohne Platz` : "";
    }
    draw();
    const addTable = (k, x, y) => { const t = { k, x, y, r:0, s: Array(k).fill("") }; const fr = free(); t.s = t.s.map((_, i) => fr[i] || ""); d.tables.push(t); return t; };
    const rotate = i => { const t = d.tables[i]; t.r = (t.r + 90) % 360; };
    /* Tisch ziehen = verschieben; Platz antippen = wählen; zweiten Platz antippen = Kinder tauschen */
    box.addEventListener("pointerdown", e => {
      const tb = e.target.closest(".tbl"); if (!tb || e.button > 0) return;
      if (e.target.closest("[data-trot]")){ e.stopPropagation(); return; }
      e.preventDefault(); tb.setPointerCapture(e.pointerId);
      const i = +tb.dataset.t, t = d.tables[i], r = room.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = t.x, oy = t.y;
      const seat = e.target.closest(".seat"), j = seat ? +seat.dataset.j : 0;
      let moved = false;
      const mv = ev => { const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; tb.classList.add("drag");
        t.x = Math.min(99, Math.max(1, ox + dx / r.width * 100)); t.y = Math.min(99, Math.max(8, oy + dy / r.height * 100));
        tb.style.left = t.x + "%"; tb.style.top = t.y + "%"; };
      const up = () => { tb.removeEventListener("pointermove", mv); tb.removeEventListener("pointerup", up); tb.removeEventListener("pointercancel", up);
        if (moved){ tb.classList.remove("drag"); save(); return; }
        if (!sel) sel = [i, j];
        else if (sel[0] === i && sel[1] === j) sel = null;
        else { const a = d.tables[sel[0]]; [a.s[sel[1]], t.s[j]] = [t.s[j], a.s[sel[1]]]; sel = null; save(); }
        draw(); };
      tb.addEventListener("pointermove", mv); tb.addEventListener("pointerup", up); tb.addEventListener("pointercancel", up);
    });
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b || b.classList.contains("seat")) return;
      if ("edit" in b.dataset){ d.edit = true; save(); api.rerender(); return; }
      if ("trot" in b.dataset || "rot" in b.dataset){ if (sel) rotate(sel[0]); }
      else if (b.dataset.k){ const k = +b.dataset.k, n = d.tables.length; d.kind = k;
        addTable(k, 15 + (n * 13) % 70, 22 + (n * 11) % 65); el.querySelectorAll(".tadd").forEach(x => x.classList.toggle("on", +x.dataset.k === k)); }
      else if (b.dataset.u){ d.u = Math.max(4, Math.min(20, d.u * (+b.dataset.u > 0 ? 1.12 : 1 / 1.12))); }
      else if ("tidy" in b.dataset) tidy(d, asp());
      else if ("all" in b.dataset || "mix" in b.dataset){
        if (!names.length){ d.edit = true; save(); api.rerender(); return; }
        const grow = cap() < names.length;
        while (cap() < names.length) addTable(d.kind, 50, 50);
        const pool = "mix" in b.dataset ? shuffle([...names, ...Array(cap() - names.length).fill("")]) : [...names, ...Array(cap() - names.length).fill("")];
        let p = 0; d.tables.forEach(t => t.s = t.s.map(() => pool[p++]));
        if (grow) tidy(d, asp()); sel = null;
      }
      else if ("rm" in b.dataset){ if (sel){ d.tables.splice(sel[0], 1); sel = null; } }
      else if ("clr" in b.dataset){ armed(b, "Alle entfernen", "Wirklich alle?", () => { d.tables = []; sel = null; save(); draw(); }); return; }
      else return;
      save(); draw();
    };
  }};

/* =====================================================================
   ÄMTLI-PLAN: Karten mit Symbol und Farbe, Namen hineinziehen,
   rückt automatisch weiter (Woche, Schultag oder von Hand), Abwesende werden übersprungen
   ===================================================================== */
const monday = t => { const x = new Date(t); x.setHours(0,0,0,0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getTime(); };
const kw = t => { const n = new Date(t), u = new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())), dn = u.getUTCDay() || 7; u.setUTCDate(u.getUTCDate() + 4 - dn);
  return Math.ceil(((u - new Date(Date.UTC(u.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7); };
const JOBCOL = ["#0f766e","#b45309","#7c3aed","#2f74d0","#db2777","#65a30d","#e08a1e","#0891b2"];
const AECOL = ["#0f766e","#2f74d0","#7c3aed","#db2777","#e11d48","#ea580c","#d97706","#65a30d","#0891b2","#475569"];
/* Symbole im Stil von Lucide (ISC-Lizenz), Tafel, Besen und Fenster selbst gezeichnet */
const AEIC = {
  tafel:'<rect x="2" y="4" width="20" height="13" rx="1.5" /> <path d="m8 21 2-4" /> <path d="m16 21-2-4" /> <path d="M6 9h6" /> <path d="M6 12h9" />',
  besen:'<path d="M15 2 10 11" /> <path d="M5.5 11h9l2.5 10H3z" /> <path d="m7.5 21 1-5" /> <path d="M11.5 21v-5" />',
  pflanze:'<path d="M7 20h10" /> <path d="M10 20c5.5-2.5.8-6.4 3-10" /> <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" /> <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />',
  wasser:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />',
  znueni:'<path d="M12 6.528V3a1 1 0 0 1 1-1" /> <path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21" />',
  abfall: ICON.trash,
  licht:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /> <path d="M9 18h6" /> <path d="M10 22h4" />',
  fenster:'<rect x="4" y="2" width="16" height="20" rx="1.5" /> <path d="M12 2v20" /> <path d="M4 12h16" />',
  post:'<rect width="20" height="16" x="2" y="4" rx="2" /> <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />',
  buch:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />',
  stuhl: ICON.seats,
  computer:'<rect width="20" height="14" x="2" y="3" rx="2" /> <path d="M8 21h8" /> <path d="M12 17v4" />',
  kalender: ICON.calendar,
  glocke:'<path d="M10.268 21a2 2 0 0 0 3.464 0" /> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />',
  stern: STAR
};
const aeSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${AEIC[k] || AEIC.stern}</svg>`;
const dayKey = t => { const x = new Date(t); x.setHours(0,0,0,0); return x.getTime(); };
const isSchool = t => { const g = new Date(t).getDay(); return g > 0 && g < 6; };
/* Alle Ämtli neu besetzen: Plätze reihum aus der Klasse, um den Zeiger verschoben (Abwesende ersetzt danach aeCover) */
const aeSlots = d => d.jobs.reduce((a, j) => a + j.need, 0);
const aeStep = (d, names) => names.length > aeSlots(d) ? aeSlots(d) : 1;
function aeFill(d, names){
  const N = names.length, M = Math.max(N, aeSlots(d), 1); let s = 0;
  d.jobs.forEach(j => { j.kids = Array.from({ length: j.need }, () => { const i = (((s++ - d.ptr) % M) + M) % M; return i < N ? names[i] : ""; }); });
}
/* Abwesende ersetzen, ohne die übrigen Ämtli zu verändern */
function aeCover(d, names){
  const away = d.absent.names, used = () => d.jobs.flatMap(j => j.kids).filter(Boolean);
  d.jobs.forEach(j => { j.kids = j.kids.map(n => { if (!n || !away.includes(n)) return n && names.includes(n) ? n : "";
    const sub = names.find(x => !away.includes(x) && !used().includes(x)); return sub || ""; }); });
}
W.jobs = { title:"Ämtli", w:680, h:600, init:{ cls:null, jobs:[], every:"week", ptr:0, last:0, absent:{ day:0, names:[] }, setup:true, show:false, edit:false },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    if (d.jobs.some(j => typeof j === "string")){ d.jobs = d.jobs.map((n, i) => typeof n === "string" ? { n, ic:"stern", col:AECOL[i % AECOL.length], need:1, kids:[] } : n); d.setup = false; d.last = 0; }
    if (!d.absent || typeof d.absent !== "object") d.absent = { day:0, names:[] };
    const c = curClass(d), names = classes[c] || [];
    if (d.setup || !d.jobs.length){ aeSetup(el, d, save, api, c); return; }
    /* Automatisch weiterrücken */
    const now = Date.now();
    if (d.absent.day !== dayKey(now)) d.absent = { day: dayKey(now), names: [] };
    const key = d.every === "week" ? monday(now) : d.every === "day" ? (isSchool(now) ? dayKey(now) : d.last) : d.last;
    if (!d.last){ d.last = key || dayKey(now); aeFill(d, names); }
    else if (key && key !== d.last){ d.ptr += aeStep(d, names); d.last = key; aeFill(d, names); }
    aeCover(d, names); save();
    const used = d.jobs.flatMap(j => j.kids).filter(Boolean);
    const per = d.every === "week" ? `Woche ${kw(now)}` : d.every === "day" ? new Date(now).toLocaleDateString("de-CH", { weekday:"long", day:"numeric", month:"long" }) : "Von Hand";
    el.innerHTML = `<div class="aehead"><span class="jwk">${per}</span></div>
      <div class="aegrid${d.show ? " big" : ""}">${d.jobs.map((j, i) => `<div class="aecard" data-job="${i}" style="--jc:${j.col}">
          <div class="aeic">${aeSvg(j.ic)}</div><div class="aen">${esc(j.n)}</div>
          <div class="aekids">${j.kids.map((k, s) => `<button class="aekid${k ? "" : " free"}" data-slot="${i}:${s}">${esc(k)}</button>`).join("")}</div></div>`).join("")}</div>
      ${d.show ? "" : `<div class="aepool">${names.map(n => `<button class="aechip${d.absent.names.includes(n) ? " away" : ""}${used.includes(n) ? " used" : ""}" data-name="${esc(n)}">${esc(n)}</button>`).join("")}</div>`}
      <div class="bar opt">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button><button class="b" data-setup>Ämtli bearbeiten</button></div>
      <div class="bar"><button class="b p" data-go>Weiterrücken</button><button class="b" data-back>Eins zurück</button><button class="b ${d.show ? "on" : ""}" data-show>Klassenansicht</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => { d.last = 0; api.rerender(); });
    /* Ziehen: Name aus der Klasse oder aus einem Ämtli auf ein Ämtli ziehen. Antippen eines Namens in der Klasse: abwesend. */
    el.onpointerdown = e => {
      const src = e.target.closest(".aechip, .aekid:not(.free)"); if (!src || e.button > 0) return;
      e.preventDefault(); e.stopPropagation(); src.setPointerCapture(e.pointerId);
      const name = src.dataset.name || src.textContent, sx = e.clientX, sy = e.clientY; let ghost = null, hot = null;
      const mv = ev => { if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        if (!ghost){ ghost = document.createElement("div"); ghost.className = "aeghost"; ghost.textContent = name; document.body.appendChild(ghost); }
        ghost.style.transform = `translate(${ev.clientX - 20}px,${ev.clientY - 20}px)`;
        ghost.hidden = true; const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-slot], .aecard"); ghost.hidden = false;
        if (hot !== t){ hot?.classList.remove("hot"); hot = t && el.contains(t) ? t : null; hot?.classList.add("hot"); } };
      const up = () => { src.removeEventListener("pointermove", mv); src.removeEventListener("pointerup", up); src.removeEventListener("pointercancel", up);
        hot?.classList.remove("hot"); ghost?.remove();
        if (!ghost){ if (src.dataset.name){ const a = d.absent.names; d.absent.names = a.includes(name) ? a.filter(x => x !== name) : [...a, name]; save(); api.rerender(); } return; }
        if (!hot) return;
        const [ji, si] = hot.dataset.slot ? hot.dataset.slot.split(":").map(Number) : [+hot.dataset.job, -1];
        const j = d.jobs[ji]; let s = si >= 0 ? si : j.kids.findIndex(k => !k); if (s < 0) s = 0;
        const from = src.dataset.slot ? src.dataset.slot.split(":").map(Number) : null;
        const prev = j.kids[s];
        d.jobs.forEach(x => x.kids = x.kids.map(k => k === name ? "" : k));
        j.kids[s] = name; if (from && prev && prev !== name) d.jobs[from[0]].kids[from[1]] = prev;
        d.absent.names = d.absent.names.filter(x => x !== name); save(); api.rerender(); };
      src.addEventListener("pointermove", mv); src.addEventListener("pointerup", up); src.addEventListener("pointercancel", up);
    };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("go" in b.dataset || "back" in b.dataset){ d.ptr += ("go" in b.dataset ? 1 : -1) * aeStep(d, names); aeFill(d, names); }
      else if ("show" in b.dataset) d.show = !d.show;
      else if ("setup" in b.dataset) d.setup = true;
      else if ("edit" in b.dataset) d.edit = true;
      else return;
      save(); api.rerender(); };
  }};
function aeSetup(el, d, save, api, c){
  el.onpointerdown = null;
  let rows = d.jobs.length ? structuredClone(d.jobs) : [{ n:"", ic:"stern", col:AECOL[0], need:1, kids:[] }], pick = -1;
  const read = () => el.querySelectorAll(".aerow").forEach(r => { const i = +r.dataset.r; rows[i].n = $(".aename", r).value; rows[i].need = Math.max(1, Math.min(4, +$(".aeneed", r).value || 1)); });
  function draw(){
    el.innerHTML = `<div class="col"><div class="crows aerows">${rows.map((j, i) => `<div class="aerow" data-r="${i}" style="--jc:${j.col}">
        <button class="aeib" data-ic="${i}" aria-label="Symbol wählen">${aeSvg(j.ic)}</button><button class="aecb" data-col="${i}" aria-label="Farbe wechseln"></button>
        <input class="inp aename" value="${esc(j.n)}" aria-label="Name des Ämtli" placeholder="Ämtli">
        <label class="mini aenl">Kinder <input class="inp aeneed" type="number" min="1" max="4" value="${j.need}"></label>
        <button class="hb" data-rm="${i}" aria-label="Entfernen">✕</button></div>
        ${pick === i ? `<div class="aeicons">${Object.keys(AEIC).map(k => `<button class="aeib${k === j.ic ? " on" : ""}" data-set="${k}" style="--jc:${j.col}" aria-label="${k}">${aeSvg(k)}</button>`).join("")}</div>` : ""}`).join("")}</div>
      <div class="aeopts"><label class="mini">Klasse ${classSelect(c)}</label>
        <label class="mini">Weiterrücken <select class="inp aeev"><option value="week" ${d.every === "week" ? "selected" : ""}>Jede Woche</option><option value="day" ${d.every === "day" ? "selected" : ""}>Jeden Schultag</option><option value="hand" ${d.every === "hand" ? "selected" : ""}>Von Hand</option></select></label></div></div>
      <div class="bar"><button class="b p" data-ok>Fertig</button><button class="b" data-add1>Ämtli +</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => { read(); d.jobs = rows.filter(j => j.n.trim()); d.last = 0; api.rerender(); });
  }
  draw();
  el.onclick = e => { const b = e.target.closest("button"); if (!b) return; read();
    if (b.dataset.ic){ pick = pick === +b.dataset.ic ? -1 : +b.dataset.ic; }
    else if (b.dataset.set){ rows[pick].ic = b.dataset.set; pick = -1; }
    else if (b.dataset.col){ const j = rows[+b.dataset.col]; j.col = AECOL[(AECOL.indexOf(j.col) + 1) % AECOL.length]; }
    else if (b.dataset.rm){ rows.splice(+b.dataset.rm, 1); if (!rows.length) rows.push({ n:"", ic:"stern", col:AECOL[0], need:1, kids:[] }); pick = -1; }
    else if ("add1" in b.dataset){ rows.push({ n:"", ic:"stern", col:AECOL[rows.length % AECOL.length], need:1, kids:[] }); pick = -1; draw(); el.querySelectorAll(".aename")[rows.length - 1]?.focus(); return; }
    else if ("ok" in b.dataset){ const j = rows.filter(x => x.n.trim()).map(x => ({ ...x, n: x.n.trim() }));
      if (!j.length){ $(".aename", el)?.focus(); return; }
      const ev = $(".aeev", el).value, changed = ev !== d.every || j.length !== d.jobs.length || j.some((x, i) => x.need !== d.jobs[i]?.need);
      d.jobs = j; d.every = ev; d.setup = false; if (changed) d.last = 0; save(); api.rerender(); return; }
    else return;
    draw(); };
}

/* =====================================================================
   STUNDENPLAN: Fächer nach Lehrplan 21 (Lektionentafel Appenzell Ausserrhoden)
   ===================================================================== */
const FAECHER = [
  ["Deutsch","Deutsch","#dc2626"],["Französisch","Französisch","#2563eb"],["Englisch","Englisch","#7c3aed"],["Mathematik","Mathematik","#0891b2"],
  ["Natur, Mensch, Gesellschaft","NMG","#16a34a"],["Natur und Technik","NT","#65a30d"],["Räume, Zeiten, Gesellschaften","RZG","#b45309"],
  ["Wirtschaft, Arbeit, Haushalt","WAH","#ea580c"],["Ethik, Religionen, Gemeinschaft","ERG","#a16207"],
  ["Bildnerisches Gestalten","BG","#db2777"],["Textiles und Technisches Gestalten","TTG","#9333ea"],["Musik","Musik","#d97706"],
  ["Bewegung und Sport","Sport","#0ea5e9"],["Medien und Informatik","MI","#475569"],["Berufliche Orientierung","BO","#4d7c0f"],["Projektunterricht","Projekt","#0f766e"]
];
const OWNCOL = ["#e11d48","#0d9488","#4f46e5","#ca8a04","#be185d","#15803d","#1e40af","#9a3412"];
const TAGE = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag"];
const parseSpan = s => { const m = String(s || "").match(/(\d{1,2})[.:h](\d{2})\s*[-–bis ]+\s*(\d{1,2})[.:h](\d{2})/); return m ? [m[1] * 60 + +m[2], m[3] * 60 + +m[4]] : null; };
W.schedule = { title:"Stundenplan", w:760, h:480, init:{ rows:8, times:[], cells:{}, own:[] },
  render(el, d, save, api){
    const subj = n => { const f = FAECHER.find(x => x[0] === n); if (f) return { s:f[1], c:f[2] }; const o = d.own.find(x => x.n === n); return o ? { s:o.n, c:o.c } : { s:n, c:"#6b7280" }; };
    const today = (new Date().getDay() + 6) % 7;
    let cells = `<span></span>` + TAGE.map((t, i) => `<b class="${i === today ? "td" : ""}"><span class="lg">${t}</span><span class="sh">${t.slice(0, 2)}</span></b>`).join("");
    for (let r = 0; r < d.rows; r++){
      cells += `<input class="spt" size="11" data-t="${r}" value="${esc(d.times[r] || "")}" aria-label="Zeit der ${r + 1}. Lektion">`;
      for (let t = 0; t < 5; t++){ const v = d.cells[r + "-" + t], s = v ? subj(v) : null;
        cells += `<button class="spc${s ? "" : " em"}${t === today ? " tdc" : ""}" data-c="${r}-${t}" style="${s ? "--fc:" + s.c : ""}" aria-label="${TAGE[t]}, ${r + 1}. Lektion${v ? ": " + esc(v) : ""}">${s ? esc(s.s) : ""}</button>`; }
    }
    el.innerHTML = `<div class="sp" style="grid-template-rows:auto repeat(${d.rows},minmax(0,1fr))">${cells}</div><div class="sppick" hidden></div>
      <div class="bar opt"><button class="b" data-rows="1">Lektion +</button><button class="b" data-rows="-1">Lektion −</button><button class="b" data-clr>Leeren</button></div>`;
    const pick = $(".sppick", el);
    const mark = () => { const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), td = (now.getDay() + 6) % 7;
      el.querySelectorAll(".spc").forEach(b => { const [r, t] = b.dataset.c.split("-").map(Number), sp = parseSpan(d.times[r]);
        b.classList.toggle("now", t === td && !!sp && m >= sp[0] && m < sp[1]); }); };
    mark(); const iv = setInterval(mark, 3e4);
    el.querySelectorAll(".spt").forEach(i => { i.oninput = () => { d.times[+i.dataset.t] = i.value; save(); mark(); }; });
    function openPick(key){
      const [r, t] = key.split("-").map(Number);
      pick.innerHTML = `<div class="spph"><b>${TAGE[t]}, ${r + 1}. Lektion</b><button class="xb" data-pclose aria-label="Schliessen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
        <div class="spgrid">${[...FAECHER.map(f => [f[0], f[2]]), ...d.own.map(o => [o.n, o.c])].map(([n, c]) => `<button class="spf${d.cells[key] === n ? " on" : ""}" data-f="${esc(n)}" style="--fc:${c}">${esc(n)}</button>`).join("")}</div>
        <div class="spown"><input class="inp" aria-label="Eigenes Fach" placeholder="Eigenes Fach"><button class="b" data-fown>Hinzufügen</button><button class="b" data-fclr>Feld leeren</button></div>`;
      pick.hidden = false;
      const inp = $(".spown input", pick);
      const addOwn = () => { const n = inp.value.trim(); if (!n) return;
        if (!FAECHER.some(f => f[0] === n) && !d.own.some(o => o.n === n)) d.own.push({ n, c: OWNCOL[d.own.length % OWNCOL.length] });
        d.cells[key] = n; save(); api.rerender(); };
      inp.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); addOwn(); } };
      pick.onclick = e => { const b = e.target.closest("button"); if (!b) return;
        if ("pclose" in b.dataset){ pick.hidden = true; return; }
        if ("fown" in b.dataset){ addOwn(); return; }
        if ("fclr" in b.dataset) delete d.cells[key]; else if (b.dataset.f) d.cells[key] = b.dataset.f; else return;
        save(); api.rerender(); };
    }
    el.onclick = e => { const b = e.target.closest("button"); if (!b || b.closest(".sppick")) return;
      if (b.dataset.c) openPick(b.dataset.c);
      else if (b.dataset.rows){ d.rows = Math.max(1, Math.min(12, d.rows + +b.dataset.rows)); save(); api.rerender(); }
      else if ("clr" in b.dataset) armed(b, "Leeren", "Wirklich leeren?", () => { d.cells = {}; d.times = []; save(); api.rerender(); }); };
    return () => clearInterval(iv);
  }};

/* =====================================================================
   BELOHNUNG: Sterne oder Punkte für die ganze Klasse, für Gruppen oder einzeln
   ===================================================================== */
/* Je mehr Sterne, desto grüner: von Rot über Orange und Gelb zu Grün */
const rwCol = f => `hsl(${Math.round(6 + Math.min(1, Math.max(0, f)) * 124)} 62% ${Math.round(48 - Math.min(1, f) * 8)}%)`;
W.reward = { title:"Belohnung", w:560, h:440, init:{ mode:"klasse", kind:"star", cls:null, total:0, goal:0, groups:[], kids:{}, edit:false },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    const ic = d.kind === "star" ? `<svg class="rwst" viewBox="0 0 24 24" aria-hidden="true">${STAR.replace("/>", 'fill="currentColor" />')}</svg>` : "";
    const unit = n => d.kind === "star" ? (n === 1 ? "Stern" : "Sterne") : (n === 1 ? "Punkt" : "Punkte");
    const c = d.mode === "kinder" ? curClass(d) : null, names = c ? classes[c] || [] : [];
    let body = "";
    if (d.mode === "klasse"){
      const reached = d.goal > 0 && d.total >= d.goal;
      body = `<div class="fill rwbig${reached ? " goal" : ""}" data-tap="all"><div><div class="rwn">${ic}<span class="big">${d.total}</span></div>
        <div class="rwu">${d.goal > 0 ? `${d.total} von ${d.goal} ${unit(d.goal)}` : unit(d.total)}</div>
        ${d.goal > 0 ? `<div class="rwbar"><i style="width:${Math.min(100, d.total / d.goal * 100)}%;background:${rwCol(d.total / d.goal)}"></i></div>` : ""}</div></div>`;
    } else {
      const list = d.mode === "gruppen" ? d.groups.map((g, i) => ({ k: "g" + i, n: g.n, p: g.p, i })) : names.map(n => ({ k: "k" + n, n, p: d.kids[n] || 0 }));
      const max = Math.max(0, ...list.map(x => x.p));
      body = `<div class="rwtiles">${list.map(x => `<div class="rwt${max > 0 && x.p === max ? " top" : ""}${d.goal > 0 && x.p >= d.goal ? " goal" : ""}" data-tap="${esc(x.k)}">
          ${d.mode === "gruppen" ? `<input class="rwname" data-gn="${x.i}" value="${esc(x.n)}" aria-label="Name der Gruppe">` : `<span class="rwname">${esc(x.n)}</span>`}
          <div class="rwc">${ic}<span>${x.p}</span></div>
          <div class="rwtb"><button class="hb" data-minus="${esc(x.k)}" aria-label="Eins weniger">−</button>${d.mode === "gruppen" ? `<button class="hb" data-gdel="${x.i}" aria-label="Gruppe entfernen">✕</button>` : ""}</div></div>`).join("")}</div>`;
    }
    el.innerHTML = body + `<div class="bar opt">
        <select class="inp rwm" aria-label="Für wen"><option value="klasse" ${d.mode === "klasse" ? "selected" : ""}>Ganze Klasse</option><option value="gruppen" ${d.mode === "gruppen" ? "selected" : ""}>Gruppen</option><option value="kinder" ${d.mode === "kinder" ? "selected" : ""}>Einzeln</option></select>
        <select class="inp rwk" aria-label="Sterne oder Punkte"><option value="star" ${d.kind === "star" ? "selected" : ""}>Sterne</option><option value="point" ${d.kind === "point" ? "selected" : ""}>Punkte</option></select>
        ${d.mode === "kinder" ? classSelect(c) + `<button class="b" data-edit>Liste bearbeiten</button>` : ""}
        <label class="mini" style="display:flex;align-items:center;gap:4px">Ziel <input class="inp rwg" type="number" min="0" max="999" value="${d.goal || ""}" style="width:64px" aria-label="Ziel"></label></div>
      <div class="bar">${d.mode === "klasse" ? `<button class="b" data-minus="all" aria-label="Eins weniger">−</button><button class="b p" data-tap="all">+1</button>` : ""}
        ${d.mode === "gruppen" ? `<button class="b p" data-gadd>Gruppe +</button>` : ""}<button class="b" data-reset>Zurücksetzen</button></div>`;
    if (d.mode === "kinder") handleClassSelect($(".cls", el), d, save, () => api.rerender());
    $(".rwm", el).onchange = e => { d.mode = e.target.value; save(); api.rerender(); };
    $(".rwk", el).onchange = e => { d.kind = e.target.value; save(); api.rerender(); };
    $(".rwg", el).onchange = e => { d.goal = Math.max(0, Math.min(999, Math.round(+e.target.value) || 0)); save(); api.rerender(); };
    el.querySelectorAll("[data-gn]").forEach(i => { i.onchange = () => { d.groups[+i.dataset.gn].n = i.value.trim() || d.groups[+i.dataset.gn].n; save(); }; });
    const bump = (k, v) => {
      if (k === "all") d.total = Math.max(0, d.total + v);
      else if (k[0] === "g"){ const g = d.groups[+k.slice(1)]; if (g) g.p = Math.max(0, g.p + v); }
      else { const n = k.slice(1); d.kids[n] = Math.max(0, (d.kids[n] || 0) + v); }
      const st = $(".rwtiles", el)?.scrollTop; save(); api.rerender(); if (st) $(".rwtiles", el).scrollTop = st;
      if (v > 0){ const t = el.querySelector(`[data-tap="${CSS.escape(k)}"] .rwst, [data-tap="${CSS.escape(k)}"] .big, [data-tap="${CSS.escape(k)}"] .rwc span`); t?.classList.add("bump"); }
    };
    el.onclick = e => {
      if (e.target.closest("input, select")) return;
      const b = e.target.closest("button");
      if (b){
        if (b.dataset.minus){ bump(b.dataset.minus, -1); return; }
        if (b.dataset.gdel){ armed(b, "✕", "?", () => { d.groups.splice(+b.dataset.gdel, 1); save(); api.rerender(); }); return; }
        if ("gadd" in b.dataset){ d.groups.push({ n: "Gruppe " + (d.groups.length + 1), p: 0 }); save(); api.rerender(); return; }
        if ("edit" in b.dataset){ d.edit = true; save(); api.rerender(); return; }
        if ("reset" in b.dataset){ armed(b, "Zurücksetzen", "Wirklich zurücksetzen?", () => { d.total = 0; d.groups.forEach(g => g.p = 0); d.kids = {}; save(); api.rerender(); }); return; }
      }
      const t = e.target.closest("[data-tap]"); if (t) bump(t.dataset.tap, 1);
    };
  }};

/* =====================================================================
   ABSTIMMEN: Handzeichen zählen
   ===================================================================== */
W.hands = { title:"Abstimmen", w:480, h:440, init:{ q:"", o:[], n:[], cls:"", hide:false, setup:true },
  render(el, d, save, api){
    if (d.setup || !d.o.length){
      el.innerHTML = `<div class="col"><input class="inp q1" value="${esc(d.q)}" aria-label="Frage" placeholder="Frage">
        <textarea class="inp ta" aria-label="Antworten, eine pro Zeile" placeholder="Antworten, eine pro Zeile">${esc(d.o.join("\n"))}</textarea>
        <label class="mini">Klasse <select class="inp hc" aria-label="Klasse"><option value="">Ohne Klasse</option>${classNames().map(n => `<option ${n === d.cls ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label></div>
        <div class="bar"><button class="b p" data-ok>Fertig</button></div>`;
      el.onclick = null;
      $("[data-ok]", el).onclick = () => {
        const o = $(".ta", el).value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 10);
        if (!o.length){ $(".ta", el).focus(); return; }
        const same = o.length === d.o.length && o.every((x, i) => x === d.o[i]);
        d.q = $(".q1", el).value.trim(); d.o = o; if (!same) d.n = o.map(() => 0); d.cls = $(".hc", el).value; d.setup = false; save(); api.rerender(); };
      return;
    }
    const tot = d.n.reduce((a, b) => a + b, 0), size = d.cls && classes[d.cls] ? classes[d.cls].length : 0, max = Math.max(1, ...d.n);
    el.innerHTML = `${d.q ? `<div class="q">${esc(d.q)}</div>` : ""}<div class="hrows">${d.o.map((o, i) => `<div class="hrow" data-i="${i}" style="--hc:${JOBCOL[i % JOBCOL.length]}">
        <i class="hfill" style="width:${d.hide ? 0 : d.n[i] / max * 100}%"></i><span class="hn">${esc(o)}</span><b class="hv">${d.hide ? "?" : d.n[i]}</b>
        <button class="hb" data-m="${i}" aria-label="Eins weniger">−</button><button class="hb" data-p="${i}" aria-label="Eins mehr">+</button></div>`).join("")}</div>
      <div class="hsum mini">${d.hide ? "" : `${tot} ${tot === 1 ? "Stimme" : "Stimmen"}${size ? ` von ${size}${size - tot > 0 ? ` · ${size - tot} ohne Stimme` : ""}` : ""}`}</div>
      <div class="bar"><button class="b ${d.hide ? "on" : ""}" data-hide>${d.hide ? "Aufdecken" : "Verdecken"}</button><button class="b" data-reset>Zurücksetzen</button><button class="b" data-setup>Bearbeiten</button></div>`;
    el.onclick = e => { const b = e.target.closest("button");
      if (b){
        if (b.dataset.m) d.n[+b.dataset.m] = Math.max(0, d.n[+b.dataset.m] - 1);
        else if (b.dataset.p) d.n[+b.dataset.p]++;
        else if ("hide" in b.dataset) d.hide = !d.hide;
        else if ("reset" in b.dataset) d.n = d.o.map(() => 0);
        else if ("setup" in b.dataset) d.setup = true;
        else return;
      } else { const r = e.target.closest(".hrow"); if (!r) return; d.n[+r.dataset.i]++; }
      const st = $(".hrows", el)?.scrollTop; save(); api.rerender(); if (st) $(".hrows", el).scrollTop = st; };
  }};

/* =====================================================================
   MATHEMATIK: Lineal, Geodreieck, Zahlenstrahl
   ===================================================================== */
Object.assign(ICON, {
  ruler:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" /> <path d="m14.5 12.5 2-2" /> <path d="m11.5 9.5 2-2" /> <path d="m8.5 6.5 2-2" /> <path d="m17.5 15.5 2-2" />',
  geo:'<path d="M2 18h20L12 8z" /> <path d="M8.5 18a3.5 3.5 0 0 1 7 0" /> <path d="M12 18v-2" />',
  numline:'<path d="M2 14h19" /> <path d="m18 11 3 3-3 3" /> <path d="M5 11v6" /> <path d="M10 12v4" /> <path d="M15 12v4" /> <path d="M5 8q2.5-4 5 0" />',
  cards:'<rect x="3" y="7" width="13" height="14" rx="2" /> <path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3" /> <path d="m7 17 2.5-6 2.5 6" /> <path d="M7.8 15h3.4" />',
  bell:'<path d="M10.268 21a2 2 0 0 0 3.464 0" /> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />',
  rotate:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /> <path d="M21 3v5h-5" />',
  download:'<path d="M12 15V3" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path d="m7 10 5 5 5-5" />',
  upload:'<path d="M12 3v12" /> <path d="m17 8-5-5-5 5" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />'
});
const num = v => (+v.toFixed(6)).toLocaleString("de-CH", { maximumFractionDigits: 6 });
/* Gemeinsamer Rahmen für Lineal und Geodreieck: durchsichtig, drehbar, Grösse einstellbar */
function mathTool(el, d, save, kind){
  el.closest(".w")?.classList.add("mt");
  el.innerHTML = `<div class="mtwrap"><div class="mtool" style="transform:rotate(${d.rot}deg)"><svg class="mtsvg" aria-hidden="true"></svg>
      <button class="mtrot" aria-label="Drehen" title="Drehen (mit Umschalttaste in 15°-Schritten)">${svg("rotate")}</button></div><span class="mtdeg" hidden></span></div>
    <div class="bar opt"><button class="b" data-r="-15">−15°</button><button class="b" data-r="0">0°</button><button class="b" data-r="15">+15°</button>
      ${kind === "ruler" ? `<button class="b" data-z="-1">Kleiner</button><button class="b" data-z="1">Grösser</button>` : ""}</div>`;
  el.closest(".w")?.classList.toggle("mtgeo", kind === "geo");
  const wrap = $(".mtwrap", el), tool = $(".mtool", el), sv = $(".mtsvg", el), deg = $(".mtdeg", el);
  function draw(){
    const pc = d.pxcm, fs = Math.max(10, Math.min(18, pc * .36));
    let W, H, s = "";
    if (kind === "ruler"){
      const n = Math.max(1, Math.floor((wrap.clientWidth - 30) / pc)); W = n * pc + 24; H = Math.max(54, pc * 1.7);
      s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="6" class="mtb"/>`;
      for (let mm = 0; mm <= n * 10; mm++){ if (pc < 22 && mm % 5) continue;
        const x = 12 + mm * pc / 10, len = mm % 10 === 0 ? H * .36 : mm % 5 === 0 ? H * .25 : H * .15;
        s += `<line x1="${x}" y1="1" x2="${x}" y2="${len}" class="mtk"/>`;
        if (mm % 10 === 0) s += `<text x="${x}" y="${H * .36 + fs + 2}" font-size="${fs}" text-anchor="middle" class="mtn">${mm / 10}</text>`; }
      s += `<text x="${W - 10}" y="${H - 8}" font-size="${fs * .8}" text-anchor="end" class="mtn">cm</text>`;
    } else {
      /* Geodreieck: Grösse folgt dem Fenster, Zentimeter ab der 0 in der Mitte, Winkel 0–180° in beide Richtungen */
      const g = Math.max(6, Math.min((wrap.clientWidth - 40) / 16.6, (wrap.clientHeight - 24) / 8.6)), T = 8 * g, m = g * .3;
      W = 16 * g + 2 * m; H = T + 2 * m; const cx = W / 2, cy = T + m, f = n => (n * g).toFixed(2), P = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
      const R0 = T * .6, k = .3 * g;
      s = `<defs><linearGradient id="gdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".55"/><stop offset="1" stop-color="#bae6fd" stop-opacity=".42"/></linearGradient></defs>
        <path d="M${m + k} ${cy}L${W - m - k} ${cy}Q${W - m} ${cy} ${W - m - k * .7} ${cy - k * .7}L${cx + k * .7} ${m + k * .7}Q${cx} ${m} ${cx - k * .7} ${m + k * .7}L${m + k * .7} ${cy - k * .7}Q${m} ${cy} ${m + k} ${cy}Z" class="gd-b"/>
        <path d="M${m + 2.2 * k} ${cy - k * .9}L${cx} ${m + 2.6 * k}L${W - m - 2.2 * k} ${cy - k * .9}" class="gd-in"/>`;
      /* Zentimeter an der langen Kante */
      for (let mm = -75; mm <= 75; mm++){ if (g < 20 && mm % 5) continue;
        const x = cx + mm * g / 10, len = mm % 10 === 0 ? .42 : mm % 5 === 0 ? .3 : .18;
        s += `<line x1="${x.toFixed(2)}" y1="${cy}" x2="${x.toFixed(2)}" y2="${(cy - len * g).toFixed(2)}" class="${mm % 10 ? "gd-t" : "gd-t b"}"/>`;
        if (mm % 10 === 0 && Math.abs(mm) <= 70) s += `<text x="${x.toFixed(2)}" y="${(cy - .5 * g).toFixed(2)}" font-size="${f(.3)}" class="gd-n">${Math.abs(mm / 10)}</text>`; }
      /* Winkelskala */
      s += `<path d="M${P(R0, 0).join(" ")}A${R0} ${R0} 0 0 0 ${P(R0, 180).join(" ")}" class="gd-t"/><path d="M${P(R0 - .5 * g, 0).join(" ")}A${R0 - .5 * g} ${R0 - .5 * g} 0 0 0 ${P(R0 - .5 * g, 180).join(" ")}" class="gd-t faint"/>`;
      for (let a = 0; a <= 180; a++){
        const len = a % 10 === 0 ? .42 : a % 5 === 0 ? .28 : .16, [x1, y1] = P(R0, a), [x2, y2] = P(R0 + len * g, a);
        s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" class="${a % 10 ? "gd-t" : "gd-t b"}"/>`;
        if (a % 10 === 0 && a > 0 && a < 180){
          const [ox, oy] = P(R0 + .62 * g, a), [ix, iy] = P(R0 - .25 * g, a), rt = (90 - a).toFixed(1);
          s += `<text x="${ox.toFixed(2)}" y="${oy.toFixed(2)}" font-size="${f(.26)}" transform="rotate(${rt} ${ox.toFixed(2)} ${oy.toFixed(2)})" class="gd-n">${a}</text>`;
          s += `<text x="${ix.toFixed(2)}" y="${iy.toFixed(2)}" font-size="${f(.2)}" transform="rotate(${rt} ${ix.toFixed(2)} ${iy.toFixed(2)})" class="gd-n dim">${180 - a}</text>`; } }
      /* Mittelpunkt und Senkrechte */
      s += `<line x1="${cx}" y1="${cy - .5 * g}" x2="${cx}" y2="${(cy - R0 + .5 * g).toFixed(2)}" class="gd-t faint"/><path d="M${cx - .35 * g} ${cy}A${.35 * g} ${.35 * g} 0 0 1 ${cx + .35 * g} ${cy}" class="gd-t b"/><text x="${cx}" y="${(cy - .5 * g).toFixed(2)}" font-size="${f(.3)}" class="gd-n">0</text>`;
    }
    sv.setAttribute("width", W); sv.setAttribute("height", H); sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.innerHTML = s;
  }
  const ro = new ResizeObserver(draw); ro.observe(wrap);
  const rot = $(".mtrot", el);
  rot.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation(); rot.setPointerCapture(e.pointerId);
    const r = tool.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI, s0 = d.rot;
    const mv = ev => { let a = s0 + Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI - a0;
      a = ev.shiftKey ? Math.round(a / 15) * 15 : Math.round(a); a = ((a + 540) % 360) - 180; d.rot = a;
      tool.style.transform = `rotate(${a}deg)`; deg.hidden = false; deg.textContent = a + "°"; };
    const up = () => { rot.removeEventListener("pointermove", mv); rot.removeEventListener("pointerup", up); rot.removeEventListener("pointercancel", up); deg.hidden = true; save(); };
    rot.addEventListener("pointermove", mv); rot.addEventListener("pointerup", up); rot.addEventListener("pointercancel", up);
  });
  el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.r){ d.rot = +b.dataset.r === 0 ? 0 : ((d.rot + +b.dataset.r + 540) % 360) - 180; tool.style.transform = `rotate(${d.rot}deg)`; }
    else if (b.dataset.z){ d.pxcm = Math.max(15, Math.min(90, d.pxcm * (+b.dataset.z > 0 ? 1.12 : 1 / 1.12))); draw(); }
    else return;
    save(); };
  return () => ro.disconnect();
}
W.ruler = { title:"Lineal", w:860, h:200, init:{ rot:0, pxcm:38 }, render(el, d, save){ return mathTool(el, d, save, "ruler"); } };
W.geo = { title:"Geodreieck", w:700, h:420, init:{ rot:0, pxcm:38 }, render(el, d, save){ return mathTool(el, d, save, "geo"); } };

W.numline = { title:"Zahlenstrahl", w:820, h:330, init:{ from:0, to:10, step:1, marks:[], jumps:true },
  render(el, d, save, api){
    el.innerHTML = `<div class="nlw"><svg class="nls"></svg></div>
      <div class="bar opt"><label class="mini nli">Von <input class="inp" data-k="from" type="number" value="${d.from}"></label><label class="mini nli">Bis <input class="inp" data-k="to" type="number" value="${d.to}"></label>
        <label class="mini nli">Schritt <input class="inp" data-k="step" type="number" min="0" value="${d.step}"></label>
        <button class="b ${d.jumps ? "on" : ""}" data-j>Sprünge</button></div>
      <div class="bar">${d.jumps ? `<button class="b nlbk" data-jb title="Rückwärts springen">${svg("left")} Zurückspringen</button>
        <label class="mini nli">Sprung <input class="inp" data-jw type="number" min="0" value="${d.jw || d.step || 1}" aria-label="Sprungweite"></label>
        <button class="b p nlfw" data-jf title="Vorwärts springen">Vorwärts ${svg("right")}</button>` : ""}
        <button class="b" data-undo>Rückgängig</button><button class="b" data-clr>Löschen</button></div>`;
    const wrap = $(".nlw", el), sv = $(".nls", el);
    let X, ok, pad = 40;
    /* Einteilung wie im Schulbuch: Haupt-, Mittel- und kleine Striche auf runden Zahlen, unabhängig vom Schritt */
    const r6 = v => +v.toFixed(6);
    function draw(){
      const W = wrap.clientWidth, H = wrap.clientHeight, span = d.to - d.from;
      sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.setAttribute("width", W); sv.setAttribute("height", H);
      ok = d.to > d.from && W > 120 && isFinite(span); if (!ok){ sv.innerHTML = ""; return; }
      const fs = Math.max(12, Math.min(22, H * .07)), y = d.jumps ? Math.max(60, H * .48) : Math.max(60, H * .62);
      const wOf = t => fs * .58 * String(t).length + fs * .8;
      const lwK = k => Math.max(wOf(num(d.from)), wOf(num(d.to)), wOf(num(r6(Math.round(d.to / k) * k - k))));
      pad = Math.max(30, wOf(num(d.from)) / 2 + 6, wOf(num(d.to)) / 2 - 8);
      const L = W - 2 * pad - 14; X = v => pad + (v - d.from) / span * L;
      const px = L / span;
      let M = 10 ** Math.ceil(Math.log10(span / 12)); while (M * px < 30 && M < 1e12) M *= 10;
      /* Ganze Zahlen von/bis/Schritt: keine Kommazahlen-Striche */
      const ints = [d.from, d.to, d.step].every(Number.isInteger), lo = ints ? 1 : 0;
      const half = M / 2 >= lo ? M / 2 : M, minor = [M / 10, M / 5, M / 2].filter(k => k >= lo).find(k => k * px >= 6) || M;
      const lstep = [minor, half, M, 2 * M, 5 * M, 10 * M].find(k => k * px >= lwK(k)) || 10 * M;
      let s = `<line x1="${pad - 18}" y1="${y}" x2="${W - 8}" y2="${y}" class="nlx"/><path d="M${W - 20} ${y - 9}L${W - 6} ${y}L${W - 20} ${y + 9}" class="nlx" fill="none"/>`;
      const lab = (v, x) => `<text x="${x}" y="${y + 20 + fs}" font-size="${fs}" text-anchor="middle" class="nln">${num(v)}</text>`;
      const on = (v, k) => Math.abs(v / k - Math.round(v / k)) < 1e-6, isM = v => on(v, M), isH = v => on(v, half);
      const k0 = Math.ceil(r6(d.from / minor)), k1 = Math.floor(r6(d.to / minor));
      for (let k = k0; k <= k1; k++){ const v = r6(k * minor), x = X(v), big = isM(v), mid = !big && isH(v), t = big ? 15 : mid ? 10 : 6;
        s += `<line x1="${x}" y1="${y - t}" x2="${x}" y2="${y + t}" class="nlt"/>`;
        const lw = lwK(lstep);
        if (on(v, lstep) && Math.abs(x - X(d.from)) >= lw * .9 && Math.abs(X(d.to) - x) >= lw * .9) s += lab(v, x); }
      [d.from, d.to].forEach(v => { const x = X(v); s += `<line x1="${x}" y1="${y - 15}" x2="${x}" y2="${y + 15}" class="nlt"/>` + lab(v, x); });
      if (d.jumps){
        /* Plus-Sprünge grün oben, Minus-Sprünge rot unten, jeweils mit Pfeilspitze auf der Zielzahl */
        const ah = Math.max(9, fs * .55);
        for (let i = 1; i < d.marks.length; i++){ const a = d.marks[i - 1], b = d.marks[i]; if (a === b) continue;
          const xa = X(a), xb = X(b), up = b > a, dir = up ? -1 : 1, room = up ? y - fs * 1.6 - 10 : H - y - fs * 1.6 - 10,
            h = Math.max(24, Math.min(room, 22 + Math.abs(xb - xa) * .45)), y0 = y + dir * 6, yt = y0 + dir * h;
          const tip = y + dir * 3, base = tip + dir * ah * 1.1;
          s += `<path d="M${xa} ${y0}C${xa} ${yt} ${xb} ${yt} ${xb} ${base}" class="nlj ${up ? "plus" : "minus"}"/>
            <path d="M${xb} ${tip}L${xb - ah * .7} ${base}L${xb + ah * .7} ${base}Z" class="nla ${up ? "plus" : "minus"}"/>
            <text x="${(xa + xb) / 2}" y="${up ? yt + dir * 2 + 6 : yt + fs + 2}" font-size="${fs}" text-anchor="middle" class="nlk ${up ? "plus" : "minus"}">${up ? "+" : "−"}${num(Math.abs(b - a))}</text>`; }
        if (d.marks.length) s += `<circle cx="${X(d.marks[0])}" cy="${y}" r="${Math.max(6, fs * .38)}" class="nlm" style="--mc:var(--ink)"/>`;
      } else d.marks.forEach((v, i) => { s += `<circle cx="${X(v)}" cy="${y}" r="${Math.max(7, fs * .45)}" class="nlm" style="--mc:${JOBCOL[i % JOBCOL.length]}"/>`; });
      sv.innerHTML = s;
    }
    const ro = new ResizeObserver(draw); ro.observe(wrap);
    /* Antippen setzt eine Marke; «Schritt» bestimmt das Raster der Marken und damit die Sprungbögen */
    sv.addEventListener("click", e => { if (!ok) return; const r = sv.getBoundingClientRect(), x = e.clientX - r.left;
      const L = r.width - 2 * pad - 14, raw = d.from + (x - pad) / L * (d.to - d.from);
      if (raw < d.from - (d.to - d.from) * .02 || raw > d.to + (d.to - d.from) * .02) return;
      const st = d.step > 0 ? d.step : 1, v = r6(Math.min(d.to, Math.max(d.from, d.from + Math.round((raw - d.from) / st) * st)));
      const k = d.marks.indexOf(v);
      if (d.jumps){ if (d.marks[d.marks.length - 1] === v) d.marks.pop(); else d.marks.push(v); }
      else if (k >= 0) d.marks.splice(k, 1); else d.marks.push(v);
      save(); draw(); });
    const jw = $("[data-jw]", el); if (jw) jw.onchange = () => { const v = Math.abs(parseFloat(jw.value)); if (v > 0){ d.jw = v; save(); } };
    el.querySelectorAll("[data-k]").forEach(inp => inp.onchange = () => { const v = parseFloat(inp.value); if (isNaN(v)) return; d[inp.dataset.k] = v; d.marks = d.marks.filter(m => m >= d.from && m <= d.to); save(); draw(); });
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("j" in b.dataset){ d.jumps = !d.jumps; save(); api.rerender(); return; }
      else if ("jf" in b.dataset || "jb" in b.dataset){
        /* Sprung vom letzten Punkt aus (ohne Punkt: ab «Von») um die Sprungweite vor oder zurück */
        const w = Math.abs(d.jw || d.step || 1); if (!d.marks.length) d.marks.push(r6(Math.max(d.from, Math.min(d.to, "jb" in b.dataset ? d.to : d.from))));
        const v = r6(d.marks[d.marks.length - 1] + ("jf" in b.dataset ? w : -w));
        if (v < d.from - 1e-9 || v > d.to + 1e-9){ b.classList.remove("nlno"); void b.offsetWidth; b.classList.add("nlno"); save(); draw(); return; }
        d.marks.push(v); }
      else if ("clr" in b.dataset) d.marks = []; else if ("undo" in b.dataset) d.marks.pop(); else return;
      save(); draw(); };
    return () => ro.disconnect();
  }};

/* =====================================================================
   BUCHSTABEN- UND WORTKARTEN
   ===================================================================== */
W.cards = { title:"Wortkarten", w:560, h:400, init:{ cards:[], setup:true, mode:"one", idx:0, order:[], pos:[], cs:0, cover:false },
  render(el, d, save, api){
    if (d.setup || !d.cards.length){
      el.onclick = null;
      el.innerHTML = `<div class="col"><textarea class="inp ta" aria-label="Karten, eine pro Zeile" placeholder="Eine Karte pro Zeile">${esc(d.cards.join("\n"))}</textarea><div class="mini fimsg" hidden></div></div><div class="bar"><button class="b p" data-ok>Fertig</button><button class="b fimp" type="button" title="Liste aus PDF, Word, Excel oder Textdatei einfügen">${svg("upload")} Aus Datei</button></div>`;
      if (window.ListImport) ListImport.attach($(".fimp", el), { ta: $(".ta", el), msg: $(".fimsg", el) });
      $("[data-ok]", el).onclick = () => { const c = $(".ta", el).value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 500);
        if (!c.length){ $(".ta", el).focus(); return; }
        const same = c.length === d.cards.length && c.every((x, i) => x === d.cards[i]);
        d.cards = c; if (!same){ d.order = c.map((_, i) => i); d.idx = 0; d.pos = []; } d.setup = false; save(); api.rerender(); };
      return;
    }
    if (d.order.length !== d.cards.length) d.order = d.cards.map((_, i) => i);
    const show = t => d.cs === 1 ? t.toLocaleUpperCase("de-CH") : d.cs === 2 ? t.toLocaleLowerCase("de-CH") : t;
    const csLbl = ["Aa", "AA", "aa"][d.cs];
    const n = d.cards.length;
    if (d.mode === "lay"){
      const cols = Math.ceil(Math.sqrt(n * 1.8));
      d.cards.forEach((_, i) => { if (!d.pos[i]) d.pos[i] = { x: 8 + (i % cols + .5) * 84 / cols, y: 12 + (Math.floor(i / cols) + .5) * 76 / Math.ceil(n / cols) }; });
      el.innerHTML = `<div class="wlay">${d.cards.map((c, i) => `<button class="wtile" data-i="${i}" style="left:${d.pos[i].x}%;top:${d.pos[i].y}%">${esc(show(c))}</button>`).join("")}</div>`;
    } else {
      d.idx = Math.min(d.idx, n - 1);
      el.innerHTML = `<div class="fill wone"><button class="wcard${d.cover ? " cover" : ""}" data-next aria-label="Nächste Karte"><span class="huge">${d.cover ? "" : esc(show(d.cards[d.order[d.idx]]))}</span></button></div>
        <div class="wnav"><button class="hb" data-step="-1" aria-label="Vorherige Karte">${svg("left")}</button><span class="mini">${d.idx + 1} / ${n}</span><button class="hb" data-step="1" aria-label="Nächste Karte">${svg("right")}</button></div>`;
    }
    el.innerHTML += `<div class="bar opt"><button class="b ${d.mode === "one" ? "on" : ""}" data-mode="one">Einzeln</button><button class="b ${d.mode === "lay" ? "on" : ""}" data-mode="lay">Legen</button>
        <button class="b" data-cs>${csLbl}</button>${d.mode === "one" ? `<button class="b ${d.cover ? "on" : ""}" data-cover>${d.cover ? "Aufdecken" : "Abdecken"}</button>` : `<button class="b" data-tidy>Ordnen</button>`}<button class="b" data-setup>Bearbeiten</button></div>
      <div class="bar"><button class="b p" data-mix>Mischen</button></div>`;
    if (d.mode === "lay"){
      const lay = $(".wlay", el);
      lay.addEventListener("pointerdown", e => { const b = e.target.closest(".wtile"); if (!b || e.button > 0) return;
        e.preventDefault(); b.setPointerCapture(e.pointerId); const i = +b.dataset.i, p = d.pos[i], r = lay.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = p.x, oy = p.y;
        b.style.zIndex = 5;
        const mv = ev => { p.x = Math.min(98, Math.max(2, ox + (ev.clientX - sx) / r.width * 100)); p.y = Math.min(97, Math.max(3, oy + (ev.clientY - sy) / r.height * 100)); b.style.left = p.x + "%"; b.style.top = p.y + "%"; };
        const up = () => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up); b.style.zIndex = ""; save(); };
        b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); });
    }
    el.onclick = e => { const b = e.target.closest("button"); if (!b || b.classList.contains("wtile")) return;
      if (b.dataset.mode) d.mode = b.dataset.mode;
      else if ("cs" in b.dataset) d.cs = (d.cs + 1) % 3;
      else if ("cover" in b.dataset) d.cover = !d.cover;
      else if ("next" in b.dataset){ if (d.cover) d.cover = false; else d.idx = (d.idx + 1) % n; }
      else if (b.dataset.step) d.idx = (d.idx + +b.dataset.step + n) % n;
      else if ("tidy" in b.dataset) d.pos = [];
      else if ("setup" in b.dataset) d.setup = true;
      else if ("mix" in b.dataset){
        if (d.mode === "lay") d.pos = d.cards.map(() => ({ x: 8 + Math.random() * 84, y: 10 + Math.random() * 80 }));
        else { d.order = shuffle(d.cards.map((_, i) => i)); d.idx = 0; } }
      else return;
      save(); api.rerender(); };
  }};

/* =====================================================================
   PAUSENGLOCKE: Gong zu festen Zeiten
   ===================================================================== */
const hm = s => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? m[1] * 60 + +m[2] : null; };
/* Pause auf der ganzen Tafel: Hat ein Eintrag eine «bis»-Zeit, steht dazwischen gross der Pausentext.
   Mehrere Glocken auf einer Tafel teilen sich eine Anzeige; ausblenden gilt nur für die laufende Pause. */
const pauseOwners = new Map(); let pauseHidden = "";
function setPause(owner, info){
  if (info) pauseOwners.set(owner, info); else pauseOwners.delete(owner);
  const cur = [...pauseOwners.values()].find(x => x.key !== pauseHidden);
  let ov = document.getElementById("pauseOv");
  if (!cur){ if (ov) ov.remove(); return; }
  if (!ov){
    ov = document.createElement("div"); ov.id = "pauseOv"; ov.setAttribute("role", "status");
    ov.innerHTML = `<div class="pov"><svg class="psun" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="22"/><g class="prays">${Array.from({ length: 12 }, (_, i) => `<path d="M60 ${i % 2 ? 24 : 18}V${i % 2 ? 32 : 30}" transform="rotate(${i * 30} 60 60)"/>`).join("")}</g></svg><div class="ptxt"></div></div><button class="b phide" type="button">Ausblenden</button>`;
    ov.querySelector(".phide").onclick = () => { pauseHidden = ov.dataset.key; setPause(null, null); };
    document.body.append(ov);
  }
  ov.dataset.key = cur.key; $(".ptxt", ov).textContent = cur.text;
}
W.bell = { title:"Pausenglocke", w:400, h:420, init:{ times:[], setup:true, weekdays:true, sound:true, last:"", ptext:"Schöne Pause" },
  render(el, d, save, api){
    if (d.setup || !d.times.length){
      el.onclick = null;
      const rows = d.times.length ? d.times : [{ t:"", e:"", l:"" }];
      el.innerHTML = `<div class="col"><div class="bhead"><span>Gong</span><span>Pause bis</span><span>Bezeichnung</span></div><div class="crows bl">${rows.map((x, i) => `<div class="crow"><input class="inp bt" type="time" value="${esc(x.t)}" aria-label="Zeit ${i + 1}"><input class="inp bt be" type="time" value="${esc(x.e || "")}" aria-label="Pause bis, Zeile ${i + 1} (freiwillig)"><input class="inp bll" value="${esc(x.l)}" aria-label="Bezeichnung ${i + 1}" placeholder="Bezeichnung"><button class="hb" data-rm="${i}" aria-label="Entfernen">✕</button></div>`).join("")}</div>
        <p class="mini bhint">Während «Pause bis» steht gross auf der Tafel:</p><input class="inp bpt" value="${esc(d.ptext ?? "Schöne Pause")}" aria-label="Text während der Pause" placeholder="Schöne Pause" maxlength="40">
        <label class="tgl" style="border:0">Nur Montag bis Freitag <input type="checkbox" class="bwd" ${d.weekdays ? "checked" : ""}></label></div>
        <div class="bar"><button class="b p" data-ok>Fertig</button><button class="b" data-add1>Zeit +</button><button class="b" data-test>Gong testen</button></div>`;
      const read = () => [...el.querySelectorAll(".bl .crow")].map(r => ({ t: $(".bt", r).value, e: $(".be", r).value, l: $(".bll", r).value.trim() }));
      el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
        if ("test" in b.dataset){ gong(); return; }
        let t = read();
        if (b.dataset.rm){ t.splice(+b.dataset.rm, 1); d.times = t; api.rerender(); return; }
        if ("add1" in b.dataset){ t.push({ t:"", e:"", l:"" }); d.times = t; api.rerender(); el.querySelectorAll(".bt")[t.length - 1]?.focus(); return; }
        if ("ok" in b.dataset){ t = t.filter(x => hm(x.t) !== null).sort((a, b) => hm(a.t) - hm(b.t));
          if (!t.length){ $(".bt", el)?.focus(); return; }
          t.forEach(x => { if (hm(x.e) === null || hm(x.e) <= hm(x.t)) delete x.e; });
          d.times = t; d.ptext = $(".bpt", el).value.trim() || "Schöne Pause"; d.weekdays = $(".bwd", el).checked; d.setup = false; save(); api.rerender(); } };
      return () => setPause(el, null);
    }
    el.innerHTML = `<div class="fill bnext"><div><div class="bico">${svg("bell")}</div><div class="big btime"></div><div class="cdl blab"></div><div class="mini bin"></div></div></div>
      <ul class="blist">${d.times.map(x => `<li data-m="${hm(x.t)}"><b>${esc(x.t)}${x.e ? "–" + esc(x.e) : ""}</b><span>${esc(x.l)}</span></li>`).join("")}</ul>
      <div class="bar"><button class="b ${d.sound ? "on" : ""}" data-snd>Ton</button><button class="b" data-test>Gong testen</button><button class="b" data-setup>Bearbeiten</button></div>`;
    const box = $(".bnext", el); let ringUntil = 0;
    function tick(){
      const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), wd = now.getDay(), off = d.weekdays && (wd === 0 || wd === 6);
      const today = now.toISOString().slice(0, 10);
      if (!off) for (const x of d.times){ const k = today + " " + x.t;
        if (hm(x.t) === m && d.last !== k && now.getSeconds() < 50){ d.last = k; save(); ringUntil = Date.now() + 60000; if (d.sound){ gong(); setTimeout(gong, 4300); } $(".blab", el).dataset.ring = x.l; } }
      const p = off ? null : d.times.find(x => x.e && hm(x.t) <= m && m < hm(x.e));
      setPause(el, p ? { key: today + " " + p.t, text: d.ptext || "Schöne Pause" } : null);
      const ringing = Date.now() < ringUntil; box.classList.toggle("ring", ringing);
      const next = off ? null : d.times.find(x => hm(x.t) > m);
      el.querySelectorAll(".blist li").forEach(li => li.classList.toggle("past", !off && +li.dataset.m <= m));
      if (ringing){ $(".btime", el).textContent = "Gong!"; $(".blab", el).textContent = $(".blab", el).dataset.ring || ""; $(".bin", el).textContent = ""; return; }
      if (!next){ $(".btime", el).textContent = "–"; $(".blab", el).textContent = ""; $(".bin", el).textContent = off ? "Wochenende" : "Heute keine Glocke mehr"; return; }
      const left = hm(next.t) * 60 - (m * 60 + now.getSeconds());
      $(".btime", el).textContent = next.t; $(".blab", el).textContent = next.l;
      $(".bin", el).textContent = left >= 3600 ? `in ${Math.floor(left / 3600)} h ${Math.floor(left % 3600 / 60)} min` : left >= 60 ? `in ${Math.ceil(left / 60)} min` : `in ${left} s`;
    }
    tick(); const iv = setInterval(tick, 1000);
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("snd" in b.dataset){ d.sound = !d.sound; b.classList.toggle("on", d.sound); save(); }
      else if ("test" in b.dataset) gong();
      else if ("setup" in b.dataset){ d.setup = true; save(); api.rerender(); } };
    return () => { clearInterval(iv); setPause(el, null); };
  }};

/* =====================================================================
   ÜBERSICHT: Sichern und Laden, helle oder dunkle Darstellung
   ===================================================================== */
const side = $(".hside");
if (side && !side.querySelector("[data-bk]")){
  side.insertAdjacentHTML("beforeend", `<button class="hnav" data-bk="theme"></button><button class="hnav" data-bk="save">${svg("download")}<span>Sichern</span></button>
    <button class="hnav" data-bk="load">${svg("upload")}<span>Laden</span></button><input type="file" id="bkFile" accept=".json,application/json" hidden>`);
  /* Der kleine Link zu den Rezepten bleibt zuunterst, sonst wirkt er wie eine Überschrift über Hell/Sichern/Laden */
  const rez = side.querySelector(".torez"); if (rez) side.append(rez);
  const dark = () => (store.get("tafel.look", "") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
  const look = () => { const v = store.get("tafel.look", ""); if (v) document.documentElement.dataset.look = v; else delete document.documentElement.dataset.look;
    $('[data-bk="theme"]', side).innerHTML = dark() ? `${svg("sun")}<span>Hell</span>` : `${svg("moon")}<span>Dunkel</span>`; };
  look(); matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", look);
  const flash = (b, t) => { const s = $("span", b), o = b.dataset.lbl ||= s.textContent; s.textContent = t; clearTimeout(b._ft); b._ft = setTimeout(() => s.textContent = o, 3000); };
  side.addEventListener("click", e => { const b = e.target.closest("[data-bk]"); if (!b) return;
    if (b.dataset.bk === "theme"){ store.set("tafel.look", dark() ? "light" : "dark"); look(); }
    else if (b.dataset.bk === "save"){
      const data = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k.startsWith("tafel.")) data[k] = store.get(k, null); }
      const blob = new Blob([JSON.stringify({ app:"schulzimmertafel", version:1, saved:new Date().toISOString(), data })], { type:"application/json" });
      const a = document.createElement("a"), t = new Date(); a.href = URL.createObjectURL(blob);
      a.download = `Klassenzimmer ${t.getDate()}.${t.getMonth() + 1}.${t.getFullYear()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      flash(b, "Gesichert");
    } else $("#bkFile").click(); });
  $("#bkFile").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const b = $('[data-bk="load"]', side);
    f.text().then(txt => { const j = JSON.parse(txt); if (j?.app !== "schulzimmertafel" || !j.data || typeof j.data !== "object") throw 0;
      /* Fremde Dateien entschärfen: in Texten keine Zeichen, mit denen sich Code einschleusen liesse; Textfelder nur mit einfacher Formatierung */
      const ent = (v, k) => typeof v === "string" ? (k === "html" || k === "orig" ? cleanHTML(v) : v.replace(/[<>"`]/g, ""))
        : Array.isArray(v) ? v.map(x => ent(x, "")) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([kk]) => kk !== "__proto__" && kk !== "constructor" && kk !== "prototype").map(([kk, x]) => [kk, ent(x, kk)])) : v;
      j.data = ent(j.data, ""); delete j.data["tafel.admin"];
      const inB = j.data["tafel.boards"] || [], have = store.get("tafel.boards", []) || [];
      inB.forEach(nb => { const i = have.findIndex(x => x.id === nb.id); if (i >= 0) have[i] = nb; else have.push(nb); });
      Object.entries(j.data).forEach(([k, v]) => { if (!k.startsWith("tafel.") || k === "tafel.boards") return;
        if (k === "tafel.classes") store.set(k, Object.assign(store.get(k, {}) || {}, v)); else store.set(k, v); });
      if (!store.set("tafel.boards", have)){ flash(b, "Zu wenig Speicher"); return; }
      location.hash = "#uebersicht"; location.reload();
    }).catch(() => flash(b, "Datei ungültig")); };
}

/* =====================================================================
   PAUSEN für alle Tafeln: Zeiten einmal in der Übersicht eintragen,
   dann steht während der Pause gross der Pausentext auf jeder offenen Tafel
   (ohne Pausenglocken-Fenster). Gespeichert unter «tafel.pausen», mit dem Konto abgeglichen.
   ===================================================================== */
ICON.coffee = '<path d="M10 2v2" /> <path d="M14 2v2" /> <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" /> <path d="M6 2v2" />';
const PZ = () => { const v = store.get("tafel.pausen", null) || {}; return { list: Array.isArray(v.list) ? v.list : [], text: v.text || "Schöne Pause", weekdays: v.weekdays !== false }; };
function pauseTick(){
  const P = PZ(), now = new Date(), m = now.getHours() * 60 + now.getMinutes(), wd = now.getDay();
  const off = P.weekdays && (wd === 0 || wd === 6);
  const p = off ? null : P.list.find(x => hm(x.s) !== null && hm(x.e) !== null && hm(x.s) <= m && m < hm(x.e));
  setPause("alle", p ? { key: now.toDateString() + " " + p.s, text: P.text } : null);
}
pauseTick(); setInterval(pauseTick, 5000);
addEventListener("storage", e => { if (e.key === "tafel.pausen") pauseTick(); });
function openPausen(P = PZ()){
  document.getElementById("pausePop")?.remove();
  const rows = P.list.length ? P.list : [{ s:"", e:"" }];
  const pop = document.createElement("div"); pop.id = "pausePop";
  pop.innerHTML = `<div class="ppbox" role="dialog" aria-modal="true" aria-labelledby="ppT"><h3 id="ppT">Pausen</h3>
    <p class="mini">Während dieser Zeiten steht auf jeder offenen Tafel gross:</p>
    <input class="inp ppt" value="${esc(P.text)}" aria-label="Text während der Pause" placeholder="Schöne Pause" maxlength="40">
    <div class="pphead"><span>von</span><span>bis</span></div>
    <div class="pprows">${rows.map((x, i) => `<div class="crow"><input class="inp pps" type="time" value="${esc(x.s)}" aria-label="Pause ${i + 1} von"><span>–</span><input class="inp ppe" type="time" value="${esc(x.e)}" aria-label="Pause ${i + 1} bis"><button class="hb" data-rm="${i}" aria-label="Pause entfernen">✕</button></div>`).join("")}</div>
    <label class="tgl" style="border:0">Nur Montag bis Freitag <input type="checkbox" class="ppwd" ${P.weekdays ? "checked" : ""}></label>
    <div class="bar"><button class="b p" data-ok>Fertig</button><button class="b" data-add>Pause +</button><button class="b" data-x>Abbrechen</button></div></div>`;
  document.body.append(pop);
  const read = () => [...pop.querySelectorAll(".pprows .crow")].map(r => ({ s: $(".pps", r).value, e: $(".ppe", r).value }));
  /* Neu zeichnen mit dem Entwurf; gespeichert wird erst mit «Fertig» */
  const redraw = list => openPausen({ list, text: $(".ppt", pop).value, weekdays: $(".ppwd", pop).checked });
  pop.addEventListener("click", e => {
    if (e.target === pop || e.target.closest("[data-x]")){ pop.remove(); return; }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.rm){ const l = read(); l.splice(+b.dataset.rm, 1); redraw(l); }
    else if ("add" in b.dataset){ const l = read(); l.push({ s:"", e:"" }); redraw(l); [...document.querySelectorAll("#pausePop .pps")].pop()?.focus(); }
    else if ("ok" in b.dataset){
      const l = read().filter(x => hm(x.s) !== null && hm(x.e) !== null && hm(x.e) > hm(x.s)).sort((a, b) => hm(a.s) - hm(b.s));
      store.set("tafel.pausen", { list: l, text: $(".ppt", pop).value.trim() || "Schöne Pause", weekdays: $(".ppwd", pop).checked });
      pauseHidden = ""; pauseTick(); pop.remove(); }
  });
  pop.addEventListener("keydown", e => { if (e.key === "Escape") pop.remove(); });
  $(".pps", pop)?.focus();
}
if (side && !side.querySelector("[data-pz]")){
  const at = side.querySelector('[data-bk="theme"]');
  const btn = document.createElement("button"); btn.className = "hnav"; btn.dataset.pz = ""; btn.innerHTML = `${svg("coffee")}<span>Pausen</span>`;
  btn.onclick = () => openPausen(); if (at) at.before(btn); else side.append(btn);
}

/* ---------- In die Werkzeugleiste und ins «Mehr»-Fenster einhängen ---------- */
const NEU = [["seats","Sitzplan"],["jobs","Ämtli"],["schedule","Stundenplan"],["reward","Belohnung"],["hands","Abstimmen"],["ruler","Lineal"],["geo","Geodreieck"],["numline","Zahlenstrahl"],["cards","Wortkarten"],["bell","Pausenglocke"]];
NEU.forEach(([k, l]) => { if (!DOCK.some(x => x[0] === k)) DOCK.push([k, l]); TOOL_NAMES0[k] = l; TOOL_NAMES[k] = l; });
MAIN = store.get("tafel.dockTools", MAIN0).filter(k => TOOL_NAMES0[k]);
CLASS_TOOLS.push("seats", "jobs", "reward", "hands");
renderDock();
})();
