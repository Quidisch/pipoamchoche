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
   SITZPLAN: Pulte frei verschieben, Namen aus der Klassenliste
   ===================================================================== */
function arrange(d, kind){
  const n = d.desks.length; if (!n) return;
  d.layout = kind;
  if (kind === "groups"){
    const g = Math.ceil(n / 4), gc = Math.max(1, Math.ceil(Math.sqrt(g * 1.4))), gr = Math.ceil(g / gc);
    const cw = 92 / gc, ch = 82 / gr;
    d.dw = Math.min(15, cw / 2 - 2.5); d.dh = Math.min(12, ch / 2 - 3);
    d.desks.forEach((k, i) => { const c = Math.floor(i / 4), j = i % 4;
      k.x = 4 + (c % gc + .5) * cw + (j % 2 - .5) * d.dw; k.y = 15 + (Math.floor(c / gc) + .5) * ch + (Math.floor(j / 2) - .5) * d.dh; });
  } else if (kind === "u"){
    let side = Math.ceil(n / 3), bottom = n - 2 * side; if (bottom < 0){ side = Math.ceil(n / 2); bottom = 0; }
    const right = n - side - bottom;
    d.dw = Math.min(14, 76 / (bottom + 2) - 2); d.dh = Math.min(12, 72 / side - 2);
    const sx = 4 + d.dw / 2, ex = 96 - d.dw / 2, by = 96 - d.dh / 2;
    const ys = (cnt, i) => 17 + d.dh / 2 + (cnt > 1 ? i * (by - d.dh - 2 - 17 - d.dh / 2) / (cnt - 1) : 0);
    d.desks.forEach((k, i) => {
      if (i < side){ k.x = sx; k.y = ys(side, i); }
      else if (i < side + bottom){ const j = i - side; k.y = by; k.x = sx + d.dw + 2 + (bottom > 1 ? j * (ex - sx - 2 * d.dw - 4) / (bottom - 1) : (ex - sx - 2 * d.dw - 4) / 2); }
      else { const j = i - side - bottom; k.x = ex; k.y = ys(right, right - 1 - j); }
    });
  } else {
    const cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.6))), rows = Math.ceil(n / cols);
    d.dw = Math.min(16, 92 / cols - 2.5); d.dh = Math.min(13, 82 / rows - 4);
    d.desks.forEach((k, i) => { k.x = 4 + (i % cols + .5) * 92 / cols; k.y = 15 + (Math.floor(i / cols) + .5) * 82 / rows; });
  }
}
W.seats = { title:"Sitzplan", w:680, h:500, init:{ cls:null, desks:[], dw:14, dh:11, layout:"rows", edit:false },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    const c = curClass(d), names = classes[c] || [];
    d.desks.forEach(k => { if (k.n && !names.includes(k.n)) k.n = ""; });
    let sel = null;
    const seated = () => d.desks.map(k => k.n).filter(Boolean);
    const free = () => names.filter(n => !seated().includes(n));
    el.innerHTML = `<div class="sroom"><div class="sfront">Wandtafel</div><div class="sdesks"></div></div>
      <div class="bar opt">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button>
        <button class="b" data-ar="rows">Reihen</button><button class="b" data-ar="groups">Gruppentische</button><button class="b" data-ar="u">Hufeisen</button></div>
      <div class="bar"><button class="b p" data-mix>Mischen</button><button class="b" data-all>Pulte für alle</button><button class="b" data-one>Pult +</button>
        <button class="b" data-rm hidden>Pult entfernen</button><button class="b" data-clr>Alle entfernen</button><span class="mini sfree"></span></div>`;
    handleClassSelect($(".cls", el), d, save, () => api.rerender());
    const box = $(".sdesks", el), room = $(".sroom", el);
    function draw(){
      box.innerHTML = d.desks.map((k, i) => `<button class="desk${sel === i ? " sel" : ""}${k.n ? "" : " empty"}" data-i="${i}" style="left:${k.x}%;top:${k.y}%;width:${d.dw}%;height:${d.dh}%"><span>${esc(k.n || "")}</span></button>`).join("");
      $("[data-rm]", el).hidden = sel === null;
      const f = free().length; $(".sfree", el).textContent = f && d.desks.length ? `${f} ohne Platz` : "";
    }
    draw();
    /* Pult ziehen = verschieben; kurz antippen = wählen; zweites Pult antippen = Plätze tauschen */
    box.addEventListener("pointerdown", e => {
      const b = e.target.closest(".desk"); if (!b || e.button > 0) return;
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      const i = +b.dataset.i, k = d.desks[i], r = room.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = k.x, oy = k.y;
      let moved = false;
      const mv = ev => { const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; b.classList.add("drag");
        k.x = Math.min(100 - d.dw / 2, Math.max(d.dw / 2, ox + dx / r.width * 100));
        k.y = Math.min(100 - d.dh / 2, Math.max(9 + d.dh / 2, oy + dy / r.height * 100));
        b.style.left = k.x + "%"; b.style.top = k.y + "%"; };
      const up = () => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up);
        if (moved){ save(); b.classList.remove("drag"); return; }
        if (sel === null) sel = i;
        else if (sel === i) sel = null;
        else { const a = d.desks[sel]; [a.n, k.n] = [k.n, a.n]; sel = null; save(); }
        draw(); };
      b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    });
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b || b.classList.contains("desk")) return;
      if ("edit" in b.dataset){ d.edit = true; save(); api.rerender(); return; }
      if (b.dataset.ar){ arrange(d, b.dataset.ar); }
      else if ("all" in b.dataset){
        if (!names.length){ d.edit = true; save(); api.rerender(); return; }
        while (d.desks.length < names.length) d.desks.push({ x:50, y:50, n:"" });
        d.desks.forEach((k, i) => k.n = names[i] || "");
        arrange(d, d.layout || "rows");
      }
      else if ("mix" in b.dataset){
        if (!names.length) return;
        const fresh = d.desks.length < names.length;
        while (d.desks.length < names.length) d.desks.push({ x:50, y:50, n:"" });
        const pool = shuffle([...names, ...Array(d.desks.length - names.length).fill("")]);
        d.desks.forEach((k, i) => k.n = pool[i]);
        if (fresh) arrange(d, d.layout || "rows");
      }
      else if ("one" in b.dataset){
        const j = d.desks.length; d.desks.push({ x: 20 + (j * 9) % 60, y: 30 + (j * 7) % 50, n: free()[0] || "" });
      }
      else if ("rm" in b.dataset){ if (sel !== null){ d.desks.splice(sel, 1); sel = null; } }
      else if ("clr" in b.dataset){ armed(b, "Alle entfernen", "Wirklich alle?", () => { d.desks = []; sel = null; save(); draw(); }); return; }
      else return;
      save(); draw();
    };
  }};

/* =====================================================================
   ÄMTLI: rücken jede Woche automatisch eine Person weiter
   ===================================================================== */
const monday = t => { const x = new Date(t); x.setHours(0,0,0,0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getTime(); };
const kw = t => { const n = new Date(t), u = new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())), dn = u.getUTCDay() || 7; u.setUTCDate(u.getUTCDate() + 4 - dn);
  return Math.ceil(((u - new Date(Date.UTC(u.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7); };
const JOBCOL = ["#0f766e","#b45309","#7c3aed","#2f74d0","#db2777","#65a30d","#e08a1e","#0891b2"];
W.jobs = { title:"Ämtli", w:440, h:460, init:{ cls:null, jobs:[], start:0, shift:0, setup:true, edit:false },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    const c = curClass(d), names = classes[c] || [];
    if (d.setup || !d.jobs.length){
      el.innerHTML = `<div class="col"><label class="mini">Klasse ${classSelect(c)}</label>
        <label class="mini" style="flex:1;display:flex;flex-direction:column">Ämtli<textarea class="inp ta" aria-label="Ämtli, eines pro Zeile">${esc(d.jobs.join("\n"))}</textarea></label></div>
        <div class="bar"><button class="b p" data-ok>Fertig</button><button class="b" data-edit>Liste bearbeiten</button></div>`;
      handleClassSelect($(".cls", el), d, save, () => { d.jobs = $(".ta", el).value.split("\n").map(s => s.trim()).filter(Boolean); api.rerender(); });
      el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
        if ("edit" in b.dataset){ d.jobs = $(".ta", el).value.split("\n").map(s => s.trim()).filter(Boolean); d.edit = true; save(); api.rerender(); return; }
        if (!("ok" in b.dataset)) return;
        const j = $(".ta", el).value.split("\n").map(s => s.trim()).filter(Boolean);
        if (!j.length){ $(".ta", el).focus(); return; }
        d.jobs = j; if (!d.start) d.start = monday(Date.now()); d.setup = false; save(); api.rerender(); };
      return;
    }
    let iv;
    const draw = () => {
      const now = Date.now(), wk = Math.round((monday(now) - monday(d.start)) / 6048e5) + d.shift, L = names.length;
      const mo = new Date(monday(now)), fr = new Date(mo); fr.setDate(fr.getDate() + 4);
      const f = x => `${x.getDate()}.${x.getMonth() + 1}.`;
      $(".jwk", el).textContent = `Woche ${kw(now)} · ${f(mo)} bis ${f(fr)}`;
      $(".jlist", el).innerHTML = d.jobs.map((j, i) => `<li style="--jc:${JOBCOL[i % JOBCOL.length]}"><span>${esc(j)}</span><b>${L ? esc(names[((i + wk) % L + L) % L]) : "–"}</b></li>`).join("");
    };
    el.innerHTML = `<div class="jhead"><span class="jwk"></span></div><ul class="jlist"></ul>
      <div class="bar opt">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button><button class="b" data-setup>Ämtli bearbeiten</button></div>
      <div class="bar"><button class="b" data-sh="-1">Eins zurück</button><button class="b p" data-sh="1">Weiterrücken</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => api.rerender());
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.sh){ d.shift += +b.dataset.sh; save(); draw(); }
      else if ("setup" in b.dataset){ d.setup = true; save(); api.rerender(); }
      else if ("edit" in b.dataset){ d.edit = true; save(); api.rerender(); } };
    draw(); iv = setInterval(draw, 6e4); return () => clearInterval(iv);
  }};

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
        ${d.goal > 0 ? `<div class="rwbar"><i style="width:${Math.min(100, d.total / d.goal * 100)}%"></i></div>` : ""}</div></div>`;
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
      <div class="bar"><button class="b ${d.hide ? "on" : ""}" data-hide>Verdecken</button><button class="b" data-reset>Zurücksetzen</button><button class="b" data-setup>Bearbeiten</button></div>`;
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

/* ---------- In die Werkzeugleiste und ins «Mehr»-Fenster einhängen ---------- */
const NEU = [["seats","Sitzplan"],["jobs","Ämtli"],["schedule","Stundenplan"],["reward","Belohnung"],["hands","Abstimmen"]];
NEU.forEach(([k, l]) => { if (!DOCK.some(x => x[0] === k)) DOCK.push([k, l]); TOOL_NAMES0[k] = l; TOOL_NAMES[k] = l; });
MAIN = store.get("tafel.dockTools", MAIN0).filter(k => TOOL_NAMES0[k]);
CLASS_TOOLS.push("seats", "jobs", "reward", "hands");
renderDock();
})();
