/* Karteikarten einlesen: Foto (Texterkennung direkt im Browser, gratis, mit Tesseract aus vendor/tesseract, Apache-2.0),
   PDF, Word, Excel, Text oder eingefügter Text. Danach wählt man in einer Liste aus, was in den Stapel kommt.
   Nichts wird hochgeladen: Bild und Text bleiben auf dem Gerät. */
"use strict";
window.KartenImport = (() => {
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const abs = p => new URL(p, document.baseURI).href;
const SEP = /\t| ?; ?|\s=\s|\s[–—-]\s|\s->\s|\s→\s|\s\|\s/;
const DOCS = ".txt,.csv,.tsv,.md,.docx,.odt,.ods,.xlsx,.rtf,.pdf,.json";

/* Titelzeilen wie «Lernziel 1», «Unit 3», «Wortschatz:» oder nur eine Zahl: nicht als Karte vorschlagen */
const HEAD = /^(lernziel|lernziele|lektion|lekt\.?|unit|unité|kapitel|chapitre|chapter|thema|thème|topic|teil|block|woche|seite|page|wortschatz|wörter|vokabeln|vocabulaire|vocabulary|vocabulario|lista|liste|lesson|leçon|dossier|module|modul|étape|step)\b[^\t]{0,30}$/i;
const isHead = t => !SEP.test(t) && ((HEAD.test(t) && (/[\d:]/.test(t) || /^(lernziel|lektion|wortschatz|vokabeln|vocabulaire|vocabulary)/i.test(t))) || /^[\d.\s)]+$/.test(t) || (/:$/.test(t) && t.length < 40));
/* Sprache einer Zeile grob erkennen (für Listen, bei denen Wort und Übersetzung abwechselnd untereinander stehen) */
function lang(t){
  const w = t.toLowerCase(), s = { de: 0, fr: 0, en: 0, it: 0, es: 0 };
  if (/^(der|die|das|ein|eine|einen|dem|den|des|sich)\s/.test(w)) s.de += 3;
  if (/[äöüß]/.test(w)) s.de += 2;
  if (/^\S+\s+[A-ZÄÖÜ]/.test(t) && !/^(le|la|les|un|une|des|du|the|a|an|il|lo|el|los|las)\s/i.test(t)) s.de += 1;
  if (/^(le|la|les|un|une|des|du|se|de la|de l')\s|^(l'|l’|s'|s’|d'|d’)/.test(w)) s.fr += 3;
  if (/[éèêëàâçœîïôûù]/.test(w)) s.fr += 2;
  if (/^(the|a|an|to)\s/.test(w)) s.en += 3;
  if (/^(il|lo|gli|i|uno|una)\s/.test(w)) s.it += 3;
  if (/^(el|los|las|unos|unas)\s|[ñ¿¡]/.test(w)) s.es += 3;
  let best = null, v = 0; for (const k in s) if (s[k] > v){ v = s[k]; best = k; } else if (s[k] === v && v) best = null;
  return v >= 2 ? best : null;
}
const clean = lines => lines.map(l => (typeof l === "string" ? { t: l } : l)).map(l => ({ ...l, t: String(l.t || "").replace(/[^\S\t]+/g, " ").trim() })).filter(l => l.t && /[\p{L}\p{N}]/u.test(l.t));

/* Zeilen in Paare aufteilen. Rückgabe: [{ f, b, head }] – Titelzeilen kommen als eigene, abgewählte Zeile */
function splitLines(lines, how){
  lines = clean(lines);
  const head = l => l.f == null && isHead(l.t);
  if (how === "one") return lines.map(l => ({ f: l.t, b: "", head: head(l) }));
  if (how === "two"){ const o = []; let a = null;
    for (const l of lines){
      if (head(l)){ if (a){ o.push({ f: a.t, b: "" }); a = null; } o.push({ f: l.t, b: "", head: true }); continue; }
      if (a){ o.push({ f: a.t, b: l.t }); a = null; } else a = l; }
    if (a) o.push({ f: a.t, b: "" });
    return o; }
  return lines.map(l => { if (l.f != null) return { f: l.f, b: l.b };
    if (head(l)) return { f: l.t, b: "", head: true };
    const m = l.t.match(SEP); return m ? { f: l.t.slice(0, m.index).trim(), b: l.t.slice(m.index + m[0].length).trim() } : { f: l.t, b: "" }; });
}
/* Was passt am besten? Paare, wenn genug Zeilen ein Trennzeichen oder eine zweite Spalte haben;
   je zwei Zeilen, wenn die Sprache Zeile für Zeile abwechselt; sonst jede Zeile eine Karte */
function guess(lines){
  lines = clean(lines); const n = lines.length; if (!n) return "pair";
  const paired = lines.filter(l => (l.f != null && l.b) || SEP.test(l.t)).length;
  if (paired >= Math.max(1, n * .4)) return "pair";
  /* Abschnitte zwischen Titelzeilen; innerhalb jedes Abschnitts Paare (1./2., 3./4. …) prüfen */
  let same = 0, diff = 0, lead = {}, seg = [];
  const run = () => { for (let i = 0; i + 1 < seg.length; i += 2){ const a = lang(seg[i].t), b = lang(seg[i + 1].t);
      if (a && b){ if (a === b) same++; else { diff++; lead[a + b] = (lead[a + b] || 0) + 1; } } }
    seg = []; };
  for (const l of lines){ if (isHead(l.t)) run(); else seg.push(l); }
  run();
  const top = Math.max(0, ...Object.values(lead));
  if (diff >= 2 && diff >= same * 2 && top >= diff * .6) return "two";
  return "one";
}

/* ---------- Texterkennung ---------- */
let tessP = null, worker = null;
function loadTess(){
  return tessP ||= new Promise((ok, bad) => { if (window.Tesseract) return ok(window.Tesseract);
    const s = document.createElement("script"); s.src = "vendor/tesseract/tesseract.min.js"; s.onload = () => ok(window.Tesseract); s.onerror = () => { tessP = null; bad(new Error("Die Texterkennung konnte nicht geladen werden. Bitte Internetverbindung prüfen.")); }; document.head.append(s); });
}
let onProg = null;
async function getWorker(){
  if (worker) return worker;
  const T = await loadTess();
  worker = await T.createWorker(["deu", "eng", "fra"], 1, {
    workerPath: abs("vendor/tesseract/worker.min.js"), corePath: abs("vendor/tesseract/core/"), langPath: abs("vendor/tesseract/lang"),
    logger: m => onProg?.(m) });
  return worker;
}
async function toCanvas(src){
  const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("Dieses Bild kann nicht geöffnet werden. Bitte als JPG oder PNG versuchen.")); i.src = src; });
  const k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext("2d"); g.filter = "grayscale(1) contrast(1.15)"; g.drawImage(img, 0, 0, c.width, c.height); return c;
}
/* Wörter mit Position -> Zeilen; eine deutliche Lücke an immer etwa derselben Stelle gilt als zweite Spalte */
function linesFromOcr(data){
  const L = [];
  (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => {
    const w = (l.words || []).filter(w => w.text && w.text.trim() && w.confidence > 20).sort((a, b) => a.bbox.x0 - b.bbox.x0);
    if (w.length) L.push({ w, y: l.bbox.y0, h: Math.max(8, l.bbox.y1 - l.bbox.y0) }); })));
  L.sort((a, b) => a.y - b.y);
  const cand = [];
  L.forEach(l => { let best = 0, at = -1; for (let i = 1; i < l.w.length; i++){ const g = l.w[i].bbox.x0 - l.w[i - 1].bbox.x1; if (g > best){ best = g; at = i; } }
    if (at > 0 && best > l.h * 1.6) cand.push(l.w[at].bbox.x0); });
  let colX = null;
  if (cand.length >= Math.max(2, L.length * .3)){ cand.sort((a, b) => a - b); colX = cand[Math.floor(cand.length / 2)]; }
  return L.map(l => { const t = l.w.map(w => w.text).join(" ");
    if (colX == null) return { t };
    const tol = l.h * 1.2, i = l.w.findIndex(w => w.bbox.x0 >= colX - tol);
    if (i <= 0) return i === 0 ? { t, f: "", b: t } : { t };
    return { t, f: l.w.slice(0, i).map(w => w.text).join(" "), b: l.w.slice(i).map(w => w.text).join(" ") }; });
}
async function ocr(canvas, say){
  onProg = m => { if (m.status === "recognizing text") say(`Text wird erkannt … ${Math.round(m.progress * 100)} %`);
    else if (/load|initializ/i.test(m.status)) say("Texterkennung wird vorbereitet … (beim ersten Mal etwas länger)"); };
  const w = await getWorker();
  const { data } = await w.recognize(canvas, {}, { blocks: true, text: true });
  return linesFromOcr(data);
}
async function pdfPages(file, say){
  const lib = await import(abs("vendor/pdfjs/pdf.min.mjs"));
  lib.GlobalWorkerOptions.workerSrc = abs("vendor/pdfjs/pdf.worker.min.mjs");
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: true }).promise, out = [];
  for (let i = 1; i <= Math.min(doc.numPages, 10); i++){
    say(`Seite ${i} von ${Math.min(doc.numPages, 10)} wird gelesen …`);
    const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 2 }), c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
    await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    const lines = await ocr(c, t => say(`Seite ${i}: ${t}`)); out.push(...lines);
  }
  return out;
}
async function readAny(file, say){
  const ext = (file.name || "").toLowerCase().split(".").pop();
  if ((file.type || "").startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif", "bmp", "heic", "heif"].includes(ext)){
    say("Bild wird vorbereitet …"); const url = URL.createObjectURL(file);
    try{ return await ocr(await toCanvas(url), say); } finally { URL.revokeObjectURL(url); }
  }
  if (["txt", "csv", "tsv", "md"].includes(ext) || (file.type || "").startsWith("text/")){
    const buf = await file.arrayBuffer(); let s = new TextDecoder("utf-8").decode(buf); if (s.includes("�")) s = new TextDecoder("windows-1252").decode(buf);
    return s.split(/\r?\n/).map(l => ext === "csv" && !/[;\t]/.test(l) && l.includes(",") ? l.replace(",", "\t") : l).map(l => l.replace(/^"|"$/g, "").replace(/"\t"/g, "\t"));
  }
  say("Datei wird gelesen …");
  try{ return await ListImport.read(file); }
  catch(e){ if (ext === "pdf" && /kein Text/.test(e.message)) return pdfPages(file, say); throw e; }
}

/* Stapel-Datei lesen und prüfen: nur Texte und Zahlen übernehmen */
function readDeckFile(txt){
  let j; try{ j = JSON.parse(txt); }catch(e){ throw new Error("Diese Datei ist keine Karteikarten-Datei."); }
  const list = Array.isArray(j) ? j : j && Array.isArray(j.decks) ? j.decks : j && Array.isArray(j.cards) ? [j] : null;
  if (!list) throw new Error("Diese Datei ist keine Karteikarten-Datei.");
  const str = (v, n) => String(v ?? "").slice(0, n);
  const decks = list.filter(d => d && Array.isArray(d.cards)).map(d => ({ name: str(d.name, 80).trim() || "Stapel", fach: str(d.fach, 40).trim(), stufe: str(d.stufe, 30).trim(),
    cards: d.cards.filter(c => c && (c.f || c.b)).slice(0, 2000).map(c => ({ f: str(c.f, 2000), b: str(c.b, 2000), l: [0, 1, 2, 3].includes(c.l) ? c.l : 0 })) })).filter(d => d.cards.length);
  if (!decks.length) throw new Error("In dieser Datei sind keine Karten.");
  return decks;
}

/* ---------- Dialog ---------- */
let ov = null;
function close(){ ov?.remove(); ov = null; document.body.classList.remove("kov-open"); }
function open({ onAdd, onDecks, title, file } = {}){
  close();
  let lines = [], how = "pair", rows = [], busy = false;
  ov = document.createElement("div"); ov.className = "kov kimp"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Karten einlesen");
  document.body.append(ov); document.body.classList.add("kov-open");
  const camOk = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const start = () => {
    ov.innerHTML = `<div class="kdlg"><div class="khead"><b class="kname">${E(title || "Karten einlesen")}</b><button class="kicon" data-i="close" aria-label="Schliessen">${KartenUeben.I.x}</button></div>
      <div class="kdbody">
        <p class="kmini">Foto einer Wörterliste, PDF, Word, Excel oder Text. Danach wählst du aus, was in den Stapel kommt. Alles bleibt auf deinem Gerät.</p>
        <div class="ksrc">
          <button class="ksrcb" data-i="cam">${ic('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>')}<b>${camOk ? "Foto aufnehmen" : "Foto oder Bild"}</b><small>Wörterliste fotografieren</small></button>
          <button class="ksrcb" data-i="file">${ic('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h6"/><path d="M10 17h6"/>')}<b>Datei</b><small>PDF, Word, Excel, Text, Bild, Stapel-Datei</small></button>
          <button class="ksrcb" data-i="paste">${ic('<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>')}<b>Text einfügen</b><small>Aus Word, Excel oder einer Webseite</small></button>
        </div>
        <div class="kpaste" hidden><textarea class="kbt" rows="8" placeholder="Hund ; dog&#10;Katze ; cat"></textarea>
          <p class="kmini">Pro Zeile eine Karte. Vorder- und Rückseite trennst du mit <b>;</b>, <b>=</b>, einem Bindestrich mit Leerzeichen oder einem Tabulator. Zwei Spalten aus Excel oder Word gehen direkt.</p>
          <div class="kendb"><button class="kgo" data-i="pasteok">Weiter</button></div></div>
        <p class="kmsg" role="status" hidden></p>
      </div></div>
      <input type="file" class="kfcam" accept="image/*" ${camOk ? 'capture="environment"' : ""} hidden><input type="file" class="kfdoc" accept="${DOCS},image/*" hidden>`;
    const dlg = ov.querySelector(".kdlg");
    dlg.addEventListener("dragover", e => { if ([...(e.dataTransfer?.types || [])].includes("Files")){ e.preventDefault(); dlg.classList.add("drop"); } });
    dlg.addEventListener("dragleave", () => dlg.classList.remove("drop"));
    dlg.addEventListener("drop", e => { const f = e.dataTransfer?.files?.[0]; if (!f) return; e.preventDefault(); dlg.classList.remove("drop"); take(f); });
    ov.querySelector(".kfcam").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) take(f); };
    ov.querySelector(".kfdoc").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) take(f); };
  };
  const say = (t, bad) => { const p = ov?.querySelector(".kmsg"); if (!p) return; p.textContent = t; p.hidden = !t; p.classList.toggle("bad", !!bad); };
  const take = async f => {
    if (busy) return; busy = true; ov.querySelectorAll(".ksrcb").forEach(b => b.disabled = true); say("Einen Moment …");
    try{
      /* Eigene Stapel-Datei (Herunterladen im Klassenzimmer): ganze Stapel mit Fach und Lernstand */
      if (/\.json$/i.test(f.name || "")){
        const decks = readDeckFile(await f.text());
        if (onDecks){ close(); onDecks(decks); return; }
        lines = decks.flatMap(d => d.cards).map(c => ({ t: c.f + " " + c.b, f: c.f, b: c.b })); how = "pair"; review(); return;
      }
      const got = await readAny(f, say); if (!ov) return;
      lines = got.filter(l => typeof l === "string" ? l.trim() : l.t);
      if (!lines.length) throw new Error("Es wurde kein Text gefunden. Am besten gerade und hell fotografieren.");
      how = guess(lines); review(); }
    catch(e){ say(e.message || "Diese Datei konnte nicht gelesen werden.", true); }
    finally { busy = false; ov?.querySelectorAll(".ksrcb").forEach(b => b.disabled = false); }
  };
  const review = () => {
    rows = splitLines(lines, how).map(r => ({ ...r, on: !r.head }));
    draw();
  };
  const count = () => rows.filter(r => r.on && (r.f.trim() || r.b.trim())).length;
  const draw = () => {
    ov.innerHTML = `<div class="kdlg kdlg2"><div class="khead"><button class="kicon" data-i="back" title="Andere Quelle" aria-label="Zurück">${KartenUeben.I.back}</button><b class="kname">Auswählen</b><button class="kicon" data-i="close" aria-label="Schliessen">${KartenUeben.I.x}</button></div>
      <div class="kdbody">
        <div class="kopt"><span>Aufteilen</span><div class="kseg kwrap">
          <button data-i="how" data-v="pair" aria-pressed="${how === "pair"}">Vorder- und Rückseite in einer Zeile</button>
          <button data-i="how" data-v="two" aria-pressed="${how === "two"}">Je zwei Zeilen = eine Karte</button>
          <button data-i="how" data-v="one" aria-pressed="${how === "one"}">Jede Zeile eine Karte</button></div></div>
        <div class="krevtools"><button class="kbtn" data-i="all">Alle</button><button class="kbtn" data-i="none">Keine</button><button class="kbtn" data-i="swap" title="Vorder- und Rückseite tauschen">⇄ Seiten tauschen</button></div>
        <div class="krev">${rows.map((r, i) => `<div class="krr${r.on ? "" : " off"}" data-r="${i}"><label class="kchk"><input type="checkbox" ${r.on ? "checked" : ""} aria-label="Karte ${i + 1} übernehmen"></label>
          <input class="krf" value="${E(r.f)}" placeholder="Vorderseite" aria-label="Vorderseite ${i + 1}"><input class="krb" value="${E(r.b)}" placeholder="Rückseite" aria-label="Rückseite ${i + 1}"></div>`).join("")}</div>
      </div>
      <div class="kdfoot"><button class="kgo" data-i="add">${KartenUeben.I.ok}<span class="kaddn">${count()} ${count() === 1 ? "Karte" : "Karten"} übernehmen</span></button></div></div>`;
  };
  const upd = () => { const n = count(), s = ov.querySelector(".kaddn"); if (s) s.textContent = `${n} ${n === 1 ? "Karte" : "Karten"} übernehmen`; const b = ov.querySelector('[data-i="add"]'); if (b) b.disabled = !n; };
  ov.addEventListener("input", e => { const r = e.target.closest(".krr"); if (!r) return; const x = rows[+r.dataset.r];
    if (e.target.type === "checkbox"){ x.on = e.target.checked; r.classList.toggle("off", !x.on); }
    else if (e.target.classList.contains("krf")) x.f = e.target.value; else if (e.target.classList.contains("krb")) x.b = e.target.value;
    upd(); });
  ov.addEventListener("click", e => {
    if (e.target === ov){ close(); return; }
    const b = e.target.closest("[data-i]"); if (!b || b.disabled) return; const k = b.dataset.i;
    if (k === "close") close();
    else if (k === "cam") ov.querySelector(".kfcam").click();
    else if (k === "file") ov.querySelector(".kfdoc").click();
    else if (k === "paste"){ const p = ov.querySelector(".kpaste"); p.hidden = !p.hidden; if (!p.hidden) p.querySelector("textarea").focus(); }
    else if (k === "pasteok"){ const t = ov.querySelector(".kpaste textarea").value; lines = t.split(/\r?\n/).filter(l => l.trim()); if (!lines.length) return; how = guess(lines); review(); }
    else if (k === "back") start();
    else if (k === "how"){ how = b.dataset.v; review(); }
    else if (k === "all" || k === "none"){ rows.forEach(r => r.on = k === "all"); draw(); }
    else if (k === "swap"){ rows.forEach(r => { [r.f, r.b] = [r.b, r.f]; }); draw(); }
    else if (k === "add"){ const list = rows.filter(r => r.on && (r.f.trim() || r.b.trim())).map(r => ({ f: r.f.trim(), b: r.b.trim() })); if (!list.length) return; close(); onAdd?.(list); }
  });
  ov.addEventListener("keydown", e => { if (e.key === "Escape"){ e.stopPropagation(); close(); } });
  start();
  if (file) take(file);
}
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* Knopf «Hochladen»: Datei wählen (Stapel-Datei oder Export anderer Lernplattformen) */
function pickUpload(cb){
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,.txt,.csv,.tsv,text/plain,text/csv,application/json"; i.hidden = true;
  i.onchange = () => { const f = i.files[0]; i.remove(); if (f) cb(f); }; document.body.append(i); i.click();
}
return { open, pickUpload, splitLines, guess, lang, isHead, linesFromOcr, close };
})();
