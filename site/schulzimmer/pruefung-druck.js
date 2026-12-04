/* Druckversion der Übungsprüfungen (Pipo 1.12.): Arbeitsblatt zum Ausfüllen auf Papier, auf Wunsch mit Lösungsblatt.
   Beide Blätter entstehen aus demselben Zustand (gleiches Wortgitter, gleiche Reihenfolge der Antworten),
   darum werden sie immer zusammen gedruckt. Druck über den Browser («Als PDF sichern» geht auch). Läuft nach pruefung-aufgaben.js. */
"use strict";
window.PruefDruck = (() => {
const PA = window.PruefAufgaben, T = PA.TYPEN, E = PA.E, md = PA.md;
const pts = x => String(x).replace(".", ",");
const L2 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const line = (v, L, w) => `<span class="dr-line${L ? " dr-l" : ""}"${w ? ` style="min-width:${w}"` : ""}>${L ? E(v) : ""}</span>`;
const altsFirst = g => String(g).split("|")[0].trim();

/* Karo-Raster für schriftliche Verfahren (Modell aus pruefung-aufgaben.js) */
function karo(m, st, L){
  const head = m.head ? `<tr class="dr-hd">${Array.from({ length: m.cols }, (_, i) => `<td>${E(m.head[i] || "")}</td>`).join("")}</tr>` : "";
  return `<table class="dr-karo">${head}${m.rows.map(r => `<tr${r.small ? ' class="dr-sm"' : ""}>${Array.from({ length: m.cols }, (_, i) => {
    const x = r.cells[i], cls = [r.line?.includes(i) ? "dr-u" : "", r.top?.includes(i) ? "dr-ob" : "", x && x.op ? "dr-op" : ""].filter(Boolean).join(" ");
    let v = "";
    if (x){ if (x.f){ const a = st.ans[x.f]; v = L && a != null ? `<span class="dr-l">${E(a)}</span>` : ""; } else v = E(x.g ?? x.t); }
    return `<td${cls ? ` class="${cls}"` : ""}>${v}</td>`; }).join("")}</tr>`).join("")}</table>`;
}

const VIEW = {
  division: (a, st, L) => karo(st.m, st, L),
  multiplikation: (a, st, L) => karo(st.m, st, L),
  addition: (a, st, L) => karo(st.m, st, L) + (L ? "" : `<p class="dr-hint">In die kleinen Felder kommt der Übertrag.</p>`),
  subtraktion: (a, st, L) => karo(st.m, st, L) + (L ? "" : `<p class="dr-hint">In die kleinen Felder kommt der Übertrag.</p>`),
  rechnen: (a, st, L) => `<div class="dr-rech" style="--sp:${st.it.length > 5 && st.it.every(x => x.t.length < 22) ? 2 : 1}">${st.it.map((x, i) => { const seg = x.t.split("__");
    return `<div>${seg.map((s, k) => `<span>${E(s)}</span>${k < seg.length - 1 ? line(st.ans[PA.rid(i, k)], L, "22mm") : ""}`).join("")}</div>`; }).join("")}</div>`,
  zahlenstrahl(a, st, L){
    const v = PA.num(a.von), b = PA.num(a.bis), s = PA.num(a.schritt), f = PA.num(a.fein), W = 640, Lx = 24, R = W - 24, X = x => Lx + (x - v) / (b - v) * (R - Lx);
    let t = ""; const N = Math.round((b - v) / s);
    if (f > 0 && (b - v) / f <= 400) for (let x = v; x <= b + 1e-9; x += f) t += `<line x1="${X(x)}" x2="${X(x)}" y1="62" y2="78"/>`;
    for (let k = 0; k <= N; k++){ const x = v + k * s; t += `<line class="pmaj" x1="${X(x)}" x2="${X(x)}" y1="54" y2="86"/>`;
      if (a.alle || k === 0 || k === N) t += `<text x="${X(x)}" y="108">${E(PA.fmt(x))}</text>`; }
    const mk = st.mk.map((x, i) => `<g class="parr"><path d="M${X(x)} 50 l-7 -12 h14z"/><text x="${X(x)}" y="28">${L2[i]}</text></g>`).join("");
    return `<div class="dr-zs"><svg viewBox="0 0 ${W} 118"><line class="pax" x1="${Lx - 10}" x2="${R + 14}" y1="70" y2="70"/>${t}${mk}</svg></div>
      <div class="dr-rech" style="--sp:${st.mk.length > 3 ? 2 : 1};margin-top:8px">${st.mk.map((x, i) => `<div><b>${L2[i]}</b><span>=</span>${line(st.ans["z" + i], L, "26mm")}</div>`).join("")}</div>`; },
  lueckentext(a, st, L){ let gi = 0;
    /* Stücke: Text (k gerade) und Lücken (k ungerade); ein Wort mit Lücke darin bricht nie um (wie im Klassenzimmer) */
    const pieces = T.lueckentext.parts(a).map(p => { if (!p.gap) return md(p.t); const i = gi++;
      const w = Math.max(4, ...p.gap.split("|").map(x => x.trim().length)) * .62 + 1.6;
      return `<span class="dr-gap${L ? " dr-l" : ""}" style="min-width:${w}em">${L ? E(altsFirst(st.gaps[i])) : ""}</span>`; });
    const out = []; let grp = "", gap = false;
    const flush = () => { if (grp) out.push(gap ? `<span class="dr-gw">${grp}</span>` : grp); grp = ""; gap = false; };
    pieces.forEach((h, k) => { if (k % 2){ grp += h; gap = true; return; }
      h.split(/( +|<br>)/).forEach(t => { if (!t) return; if (/^( +|<br>)$/.test(t)){ flush(); out.push(t); } else grp += t; }); });
    flush();
    const bank = a.bausteine && !L && st.bank.length ? `<div class="dr-bank">${st.bank.map(b => `<span>${md(b.t)}</span>`).join("")}</div>` : "";
    return bank + `<div class="dr-lt">${out.join("")}</div>`; },
  wortgitter(a, st, L){ const { g, pos } = st.gr, hit = new Set();
    if (L) pos.forEach(p => { const dr = Math.sign(p.r1 - p.r0), dc = Math.sign(p.c1 - p.c0), n = Math.max(Math.abs(p.r1 - p.r0), Math.abs(p.c1 - p.c0)) + 1;
      for (let i = 0; i < n; i++) hit.add((p.r0 + dr * i) + "," + (p.c0 + dc * i)); });
    const grid = `<table class="dr-wgt">${g.map((row, r) => `<tr>${row.map((ch, c) => `<td${hit.has(r + "," + c) ? ' class="dr-hit"' : ""}>${E(ch)}</td>`).join("")}</tr>`).join("")}</table>`;
    const list = a.liste || L ? `<ul class="dr-wl">${st.words.map(w => `<li>${E(w)}</li>`).join("")}</ul>` : `<p class="dr-hint" style="margin:0">Es sind ${st.words.length} Wörter versteckt.</p>`;
    return `<div class="dr-wg">${grid}${list}</div>`; },
  sortieren(a, st, L){ const G = T.sortieren.G(a), per = G.map(g => st.w.filter(x => x.g === g)), rows = Math.max(...per.map(x => x.length));
    const bank = L ? "" : `<div class="dr-bank">${st.it.map(i => `<span>${md(st.w[i].w)}</span>`).join("")}</div>`;
    return bank + `<table class="dr-sort"><tr>${G.map(g => `<th>${E(g)}</th>`).join("")}</tr>${Array.from({ length: rows }, (_, r) => `<tr>${per.map(col => `<td>${L && col[r] ? `<span class="dr-l">${md(col[r].w)}</span>` : ""}</td>`).join("")}</tr>`).join("")}</table>`; },
  reihenfolge(a, st, L){
    if (a.nebeneinander){
      const teile = `<div class="dr-teile">${st.pool.map(i => `<span>${md(st.t[i])}</span>`).join("")}</div>`;
      const len = st.t.join(" ").length, n = len > 70 ? 2 : 1;
      return teile + (L ? `<span class="dr-satz dr-l">${md(st.t.join(" "))}</span>` : Array.from({ length: n }, () => `<span class="dr-satz"></span>`).join("")); }
    return `<div class="dr-teile dr-col">${st.pool.map(i => `<span><i class="dr-box${L ? " dr-l" : ""}">${L ? i + 1 : ""}</i>${md(st.t[i])}</span>`).join("")}</div>
      ${L ? "" : `<p class="dr-hint">Nummeriere die Teile in der richtigen Reihenfolge.</p>`}`; },
  eingabe: (a, st, L) => `<table class="dr-qa">${st.q.map(x => `<tr><td>${md(x.f)}</td><td>${line(x.a.split("|").map(s => s.trim()).join(" / "), L)}</td></tr>`).join("")}</table>`,
  auswahl: (a, st, L) => st.q.map((q, qi) => { const multi = q.o.filter(o => o.r).length > 1;
    return `<div class="dr-mc">${q.f ? `<p>${md(q.f)}</p>` : ""}${multi ? `<small>Mehrere Antworten sind richtig.</small>` : ""}<div class="dr-opts">${st.ord[qi].map(oi => { const o = q.o[oi], on = L && o.r;
      return `<span><i class="dr-o${multi ? " dr-q" : ""}${on ? " dr-on" : ""}"></i>${on ? `<b>${md(o.t)}</b>` : md(o.t)}</span>`; }).join("")}</div></div>`; }).join(""),
  richtigfalsch: (a, st, L) => `<table class="dr-rf"><tr><th style="width:auto"></th><th>richtig</th><th>falsch</th></tr>${st.s.map(x => `<tr><td>${md(x.t)}</td>
    <td><i class="dr-box${L ? " dr-l" : ""}">${L && x.r ? "✕" : ""}</i></td><td><i class="dr-box${L ? " dr-l" : ""}">${L && !x.r ? "✕" : ""}</i></td></tr>`).join("")}</table>`,
  paare(a, st, L){ const letter = {}; st.R.forEach((i, k) => letter[i] = L2[k]);
    /* gleiche rechte Seite (doppelte Paare): erster passender Buchstabe */
    const sol = l => { const k = st.R.findIndex(i => st.p[i].r === st.p[l].r); return L2[k]; };
    return `<div class="dr-paare"><ul>${st.L.map(i => `<li><span>${md(st.p[i].l)}</span><i class="dr-box${L ? " dr-l" : ""}">${L ? sol(i) : ""}</i></li>`).join("")}</ul>
      <ul>${st.R.map(i => `<li><b>${letter[i]}</b><span>${md(st.p[i].r)}</span></li>`).join("")}</ul></div>
      ${L ? "" : `<p class="dr-hint">Schreibe den passenden Buchstaben ins Kästchen.</p>`}`; }
};

function blatt(p, items, L){
  const max = items.reduce((s, x) => s + x.max, 0), v = Math.min(5, Math.max(3, Math.round(+p.sterneVon || 3))), n = Math.max(0, Math.min(v, Math.round(+p.sterne || 0)));
  const meta = [p.fach, p.stufe].map(x => String(x || "").trim()).filter(Boolean).map(E).join(" · ");
  return `<section class="dr-blatt">
    <div class="dr-kopf"><div>${meta || n ? `<p class="dr-meta">${meta}${n ? `${meta ? " · " : ""}<span class="dr-st">${"★".repeat(n)}<i>${"★".repeat(v - n)}</i></span>` : ""}</p>` : ""}
      <h1>${E(p.name)}${L ? `<span class="dr-loes">Lösungen</span>` : ""}</h1>${p.thema ? `<p class="dr-thema">${E(p.thema)}</p>` : ""}</div>
      <div class="dr-tot"><b>${pts(max)}</b>Punkte</div></div>
    ${L ? "" : `<div class="dr-felder"><span class="dr-name">Name</span><span class="dr-pk">Punkte</span><span class="dr-nt">Note</span></div>`}
    ${items.map((x, i) => `<div class="dr-a"><div class="dr-ah"><span class="dr-n">${i + 1}</span><h2>${md(x.a.auftrag || T[x.a.typ].auftrag)}</h2>
      <span class="dr-pt">${L ? "" : "<span></span>"}${L ? "" : "/ "}${pts(x.max)} ${x.max === 1 ? "Punkt" : "Punkte"}</span></div>
      ${x.a.lesetext ? `<div class="dr-lese">${md(x.a.lesetext)}</div>` : ""}${x.a.bild ? `<img class="dr-bild" src="${E(/^(\/|https?:)/.test(x.a.bild) ? x.a.bild : "/schulzimmer/pruefung-bilder/" + x.a.bild)}" alt="">` : ""}<div class="dr-body">${VIEW[x.a.typ](x.a, x.st, L)}</div></div>`).join("")}
  </section>`;
}

/* Aufbauen (ohne zu drucken), damit man die Vorschau auch testen kann */
function aufbauen(p, tasks, mitLoesung){
  abbauen();
  const items = tasks.filter(a => VIEW[a.typ]).map(a => { const st = T[a.typ].init(a); return { a, st, max: PA.punkte(a, st) }; });
  const d = document.createElement("div"); d.id = "pdruck";
  d.innerHTML = `<table class="dr-frame"><thead><tr><td><div class="dr-top"></div></td></tr></thead>
    <tfoot><tr><td><div class="dr-bot"></div></td></tr></tfoot>
    <tbody><tr><td>${blatt(p, items, false)}${mitLoesung ? blatt(p, items, true) : ""}</td></tr></tbody></table>
    <div class="dr-fuss"><span>${E(p.name)}</span><b>Pipo <i>am</i> choche</b></div>`;
  const s = document.createElement("style"); s.id = "pdruck-seite";
  s.textContent = "@media print{@page{size:A4 portrait;margin:0}}";
  document.head.append(s); document.body.append(d); document.body.classList.add("pdruck-an");
}
function abbauen(){ document.getElementById("pdruck")?.remove(); document.getElementById("pdruck-seite")?.remove(); document.body.classList.remove("pdruck-an"); }
function drucken(p, tasks, mitLoesung){
  aufbauen(p, tasks, mitLoesung);
  const weg = () => { removeEventListener("afterprint", weg); setTimeout(abbauen, 300); };
  addEventListener("afterprint", weg);
  /* Schriften laden lassen, dann drucken */
  (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(() => print(), 60));
}
return { drucken, aufbauen, abbauen };
})();
