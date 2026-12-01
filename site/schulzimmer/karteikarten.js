/* Karteikarten (Pipo 1.12.): eigener Bereich in der Klassenzimmer-Übersicht (Stapel nach Fächern, Lernstand,
   bearbeiten, einlesen, üben) und ein Fenster «Karteikarten» auf der Tafel, das dieselben Stapel zum Üben öffnet.
   Lernmodi und Daten: karten-ueben.js, Einlesen: karten-import.js. Läuft nach tafel.js, klassenwerkzeuge.js und mobil.js. */
"use strict";
(() => {
const KU = window.KartenUeben, D = KU.D, I = KU.I, nK = KU.nK;
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  back: I.back, x: I.x, ok: I.ok, play: I.play, pen: I.pen, list: I.list,
  trash: ic('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  plus: ic('<path d="M5 12h14"/><path d="M12 5v14"/>'),
  scan: ic('<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8h10"/><path d="M7 12h10"/><path d="M7 16h6"/>'),
  reset: I.again,
  up: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'),
  dl: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>')
};
ICON.karten = '<rect x="2" y="7" width="15" height="13" rx="2" /> <path d="M6 7V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /> <path d="M6 12h7" /> <path d="M6 15.5h4" />';
const NOF = "Ohne Fach";
const fachOf = d => (d.fach || "").trim();
const pctTxt = st => `${st.pct} %`;
/* Veröffentlichte Stapel darf nur löschen, wer angemeldet ist (Pipo): dann bleibt er im Konto gelöscht */
const loggedIn = () => { try{ return !!JSON.parse(localStorage.getItem("konto.stand"))?.uid; }catch(e){ return false; } };
const newCard = () => ({ id: D.uid(), f: "", b: "", l: 0 });

/* ---------- Herunterladen (für andere Lernplattformen oder als Sicherung) ---------- */
const fname = n => String(n || "Karteikarten").replace(/[\\/:*?"<>|]+/g, "-").trim() || "Karteikarten";
function download(name, text, type){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const one = t => String(t || "").replace(/\s*\n\s*/g, " ").trim();
function exportDecks(decks, kind){
  const name = decks.length === 1 ? fname(decks[0].name) : "Karteikarten";
  const cards = decks.flatMap(D.usable);
  if (kind === "txt") download(name + ".txt", cards.map(c => one(c.f).replace(/\t/g, " ") + "\t" + one(c.b).replace(/\t/g, " ")).join("\n") + "\n", "text/plain;charset=utf-8");
  else if (kind === "csv"){ const q = t => '"' + one(t).replace(/"/g, '""') + '"';
    download(name + ".csv", "\ufeff" + cards.map(c => q(c.f) + "," + q(c.b)).join("\r\n") + "\r\n", "text/csv;charset=utf-8"); }
  else download(name + ".json", JSON.stringify({ app: "karteikarten", version: 1, decks: decks.map(d => ({ name: d.name, fach: d.fach || "", stufe: d.stufe || "", cards: D.usable(d).map(c => ({ f: c.f, b: c.b, l: D.lvl(c) })) })) }, null, 1), "application/json");
}
const dlMenu = (attr) => `<span class="kdlw"><button class="kbtn" ${attr} aria-expanded="false">${IC.dl}Herunterladen</button>
  <span class="kdlm" hidden><button data-kx-kind="txt"><b>Text mit Tabulator (.txt)</b><small>Zum Importieren in andere Lernplattformen und Anki</small></button>
  <button data-kx-kind="csv"><b>Tabelle (.csv)</b><small>Für Excel und Plattformen mit CSV-Import</small></button>
  <button data-kx-kind="json"><b>Stapel-Datei (.json)</b><small>Mit Fach und Lernstand, zum Wieder-Hochladen hier</small></button></span></span>`;
document.addEventListener("click", e => { if (!e.target.closest(".kdlw")) document.querySelectorAll(".kdlm").forEach(x => { x.hidden = true; x.previousElementSibling?.setAttribute("aria-expanded", "false"); }); });

/* ---------- Üben im Vollbild ---------- */
let ov = null, ovS = null, ovCtx = null;
function openPractice(deckId){
  closePractice(true);
  ovS = KU.newState(deckId);
  ov = document.createElement("div"); ov.className = "kov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Karteikarten üben");
  ov.innerHTML = `<div class="kp kfull"></div>`; document.body.append(ov); document.body.classList.add("kov-open");
  ovCtx = { onClose: () => closePractice(), onManage: () => { const id = ovS.deck; closePractice(); editId = id; renderHome(); } };
  KU.render(ov.firstChild, ovS, ovCtx);
}
function closePractice(quiet){ if (!ov) return; ovCtx?.cleanup?.(); ov.remove(); ov = null; ovS = null; ovCtx = null; document.body.classList.remove("kov-open"); if (!quiet && sec === "karten" && !$("#home").hidden) renderHome(); }
addEventListener("keydown", e => { if (!ov) return; if (e.key === "Escape"){ e.preventDefault(); closePractice(); return; } KU.keys(ov.firstChild, e); }, true);

/* =====================================================================
   BEREICH «KARTEIKARTEN» IN DER ÜBERSICHT
   ===================================================================== */
let editId = null, delArm = null, fachSel = store.get("tafel.kartenFach", ""), stufeSel = store.get("tafel.kartenStufe", ""), flash = "";
const stufeOf = d => (d.stufe || "").trim();
function goManage(deckId){
  editId = deckId || null; location.hash = "#uebersicht";
  setTimeout(() => document.querySelector('.hnav[data-sec="karten"]')?.click(), 30);
}
function importNew(file){
  KartenImport.open({ file, title: file ? "Hochladen" : "Neuen Stapel einlesen", onDecks: list => {
    const all = D.all(); list.slice().reverse().forEach(d => { let nm = d.name, i = 1; while (all.some(x => x.name === nm)) nm = d.name + " (" + (++i) + ")";
      all.unshift({ id: D.uid(), name: nm, fach: d.fach, ...(d.stufe ? { stufe: d.stufe } : {}), cards: d.cards.map(c => ({ id: D.uid(), f: c.f, b: c.b, l: c.l })) }); });
    D.save(all); editId = null; renderHome(); },
    onAdd: list => {
    const all = D.all(); let i = 1, nm = "Neuer Stapel"; while (all.some(x => x.name === nm)) nm = "Neuer Stapel " + (++i);
    const d = { id: D.uid(), name: nm, fach: fachSel && fachSel !== NOF ? fachSel : "", cards: list.map(x => ({ id: D.uid(), f: x.f, b: x.b, l: 0 })) };
    all.unshift(d); D.save(all); editId = d.id; flash = `${nK(list.length)} eingelesen. Gib dem Stapel noch einen Namen.`; renderHome(); setTimeout(() => { const n = $(".kename"); n?.focus(); n?.select(); }, 30); } });
}
function render(m){
  let all = D.all();
  if (editId && !all.some(d => d.id === editId)) editId = null;
  if (editId) return renderEdit(m);
  /* Leere Karten, die beim Bearbeiten übrig geblieben sind, aufräumen */
  if (all.some(d => d.cards.some(c => !D.filled(c)))){ all.forEach(d => d.cards = d.cards.filter(D.filled)); D.save(all); }
  const faecher = D.faecher(), hasNo = all.some(d => !fachOf(d));
  if (fachSel && fachSel !== NOF && !faecher.includes(fachSel)) fachSel = "";
  if (fachSel === NOF && !hasNo) fachSel = "";
  /* Klasse (Pipo: Unité 1 = 5. Klasse, Unité 2 = 6. Klasse): Filter erst ab zwei verschiedenen Klassen */
  const stufen = D.stufen(); if (stufeSel && !stufen.includes(stufeSel)) stufeSel = "";
  const shown = all.filter(d => !stufeSel || stufeOf(d) === stufeSel);
  const groups = [...faecher, ...(hasNo ? [NOF] : [])].filter(f => !fachSel || f === fachSel)
    .map(f => ({ f, decks: shown.filter(d => (fachOf(d) || NOF) === f) })).filter(g => g.decks.length || !stufeSel);
  const allCards = all.flatMap(D.usable), tot = D.stand(allCards);
  m.innerHTML = `<section class="ksec">
    <div class="hello"><span class="hi" style="color:var(--peach)">${svg("karten")}</span><div style="position:relative;z-index:1;flex:1;min-width:0"><h1>Karteikarten</h1>
      ${allCards.length ? `<div class="date">Lernstand gesamt: <b>${pctTxt(tot)}</b> · ${nK(allCards.length)} in ${all.length} ${all.length === 1 ? "Stapel" : "Stapeln"}</div>` : ""}</div></div>
    <div class="kacts"><button class="kbtn kpri" data-kn>${IC.plus}Neuer Stapel</button><button class="kbtn" data-kimp>${IC.scan}Foto oder Datei einlesen</button>${all.length ? dlMenu("data-kdlall") : ""}<button class="kbtn" data-kup title="Stapel-Datei oder Datei aus einer anderen Lernplattform (.txt, .csv)">${IC.up}Hochladen</button></div>
    ${faecher.length ? `<div class="kchips" role="group" aria-label="Nach Fach filtern"><button data-kf="" aria-pressed="${!fachSel}">Alle Fächer</button>${faecher.map(f => `<button data-kf="${D.esc(f)}" aria-pressed="${fachSel === f}">${D.esc(f)}</button>`).join("")}${hasNo ? `<button data-kf="${NOF}" aria-pressed="${fachSel === NOF}">${NOF}</button>` : ""}</div>` : ""}
    ${stufen.length > 1 ? `<div class="kchips kchips2" role="group" aria-label="Nach Klasse filtern"><button data-ks="" aria-pressed="${!stufeSel}">Alle Klassen</button>${stufen.map(x => `<button data-ks="${D.esc(x)}" aria-pressed="${stufeSel === x}">${D.esc(x)}</button>`).join("")}</div>` : ""}
    ${groups.map(g => { const st = D.stand(g.decks.flatMap(D.usable)); return `<div class="kgroup">
      ${faecher.length ? `<div class="kgh"><h2>${D.esc(g.f)}</h2><span class="kgpct" title="Lernstand ${D.esc(g.f)}">${pctTxt(st)}</span>${KU.standBar(st, false)}</div>` : `<div class="hh"><h2>Meine Stapel</h2></div>`}
      <div class="klist">${g.decks.map(deckCard).join("")}</div></div>`; }).join("")}
    ${all.length ? "" : `<div class="kempty2"><p>Noch keine Stapel. Lege einen neuen Stapel an oder lies eine Wörterliste ein.</p></div>`}
  </section>`;
  m.onclick = e => {
    if (e.target.closest("[data-kn]")){ const all2 = D.all(); let i = 1, nm = "Neuer Stapel"; while (all2.some(x => x.name === nm)) nm = "Neuer Stapel " + (++i);
      const d = { id: D.uid(), name: nm, fach: fachSel && fachSel !== NOF ? fachSel : "", cards: [newCard()] };
      all2.unshift(d); D.save(all2); editId = d.id; renderHome(); m.scrollTo?.({ top: 0 }); const n = $(".kename"); n?.focus(); n?.select(); return; }
    if (e.target.closest("[data-kimp]")){ importNew(); return; }
    if (e.target.closest("[data-kup]")){ KartenImport.pickUpload(f => importNew(f)); return; }
    if (dlClick(e, () => D.all())) return;
    const sc = e.target.closest("[data-ks]"); if (sc){ stufeSel = sc.dataset.ks; store.set("tafel.kartenStufe", stufeSel); renderHome(); return; }
    const fc = e.target.closest("[data-kf]"); if (fc){ fachSel = fc.dataset.kf; store.set("tafel.kartenFach", fachSel); renderHome(); return; }
    const card = e.target.closest(".kdeck"); if (!card) return; const did = card.dataset.id;
    if (e.target.closest("[data-kp]")){ if (D.usable(D.get(did)).length) openPractice(did); else { editId = did; renderHome(); } return; }
    if (e.target.closest("[data-ke]")){ editId = did; renderHome(); m.scrollTo?.({ top: 0 }); return; }
    if (e.target.closest("[data-kd]")){
      if (delArm === did){ D.save(D.all().filter(d => d.id !== did)); delArm = null; }
      else { delArm = did; setTimeout(() => { if (delArm === did){ delArm = null; if (sec === "karten" && !editId) renderHome(); } }, 3000); }
      renderHome(); }
  };
}
/* Menü «Herunterladen»: öffnen und Format wählen */
function dlClick(e, decks){
  const t = e.target.closest("[data-kdl],[data-kdlall]"); if (t){ const mm = t.nextElementSibling; mm.hidden = !mm.hidden; t.setAttribute("aria-expanded", !mm.hidden); return true; }
  const k = e.target.closest("[data-kx-kind]"); if (k){ exportDecks(decks(), k.dataset.kxKind); k.closest(".kdlm").hidden = true; return true; }
  return false;
}
function deckCard(d){
  const cards = D.usable(d), st = D.stand(cards), n = cards.length;
  return `<div class="kdeck" data-id="${d.id}">
    <button class="kdhead" data-kp aria-label="${D.esc(d.name)} üben"><span class="kdt"><b>${D.esc(d.name)}</b>${n ? `<span class="kdpct">${pctTxt(st)}</span>` : ""}</span>
      <small>${nK(n)}${fachOf(d) ? ` · ${D.esc(fachOf(d))}` : ""}${stufeOf(d) ? ` · <span class="kstufe">${D.esc(stufeOf(d))}</span>` : ""}${d.pub ? ` · <span class="kpub">Für alle</span>` : ""}</small>${KU.standBar(st, false)}</button>
    <div class="krowb"><button class="kbtn kpri" data-kp ${n ? "" : "disabled"}>${IC.play}Üben</button><button class="kbtn" data-ke>${IC.pen}Bearbeiten</button>
      ${d.pub && !loggedIn() ? "" : `<button class="kbtn kdel" data-kd aria-label="Stapel löschen" title="Löschen">${delArm === d.id ? "Wirklich löschen?" : IC.trash}</button>`}</div></div>`;
}
const LV = ["neu", "noch lernen", "fast", "sicher"];
function renderEdit(m){
  const d = D.get(editId), faecher = D.faecher();
  const rows = d.cards.map((c, i) => `<div class="krow" data-c="${c.id}"><span class="knum"><i class="kdot s${D.lvl(c)}" title="${LV[D.lvl(c)]}"></i>${i + 1}</span>
      <textarea class="kf" rows="1" placeholder="Vorderseite" aria-label="Vorderseite Karte ${i + 1}">${D.esc(c.f || "")}</textarea>
      <textarea class="kb" rows="1" placeholder="Rückseite" aria-label="Rückseite Karte ${i + 1}">${D.esc(c.b || "")}</textarea>
      <button class="kicon" data-kx title="Karte entfernen" aria-label="Karte ${i + 1} entfernen">${IC.x}</button></div>`).join("");
  const st = D.stand(D.usable(d));
  m.innerHTML = `<section class="ksec kedit">
    <button class="kbackl" data-kback>${IC.back}Alle Stapel</button>
    <div class="kecard">
      <div class="kemeta"><label class="kelbl">Name des Stapels<input class="kename" value="${D.esc(d.name)}" maxlength="80"></label>
        <label class="kelbl">Fach<input class="kefach" value="${D.esc(d.fach || "")}" maxlength="40" list="kFaecher" placeholder="z. B. Englisch"><datalist id="kFaecher">${faecher.map(f => `<option value="${D.esc(f)}">`).join("")}</datalist></label>
        <label class="kelbl">Klasse (freiwillig)<input class="kestufe" value="${D.esc(d.stufe || "")}" maxlength="30" list="kStufen" placeholder="z. B. 5. Klasse"><datalist id="kStufen">${D.stufen().map(f => `<option value="${D.esc(f)}">`).join("")}</datalist></label></div>
      ${D.usable(d).length ? `<div class="kestand"><span>Lernstand <b>${st.pct} %</b></span>${KU.standBar(st, true)}</div>` : ""}
      <div class="kehead"><h2>Karten <span class="kcount">${D.usable(d).length}</span></h2>
        <div class="ketools"><button class="kbtn" data-kimp>${IC.scan}Einlesen (Foto, Datei, Text)</button></div></div>
      <p class="kmini kfmsg"${flash ? "" : " hidden"}>${D.esc(flash)}</p>
      <div class="krows">${rows}</div>
      <button class="kadd" data-kadd>${IC.plus}Karte hinzufügen</button>
      <p class="kmini">Tipp: Mit der Eingabetaste springst du zur Rückseite und dann zur nächsten Karte.</p>
    </div>
    <div class="kfoot"><button class="kbtn kpri" data-ksave>${IC.ok}Speichern</button><button class="kbtn" data-kplay ${D.usable(d).length ? "" : "disabled"}>${IC.play}Üben</button>${D.usable(d).length ? dlMenu("data-kdl") : ""}<button class="kbtn" data-kup title="Karten aus einer Stapel-Datei oder einer anderen Lernplattform (.txt, .csv) hinzufügen">${IC.up}Hochladen</button>
      ${d.cards.some(c => D.lvl(c)) ? `<button class="kbtn" data-kreset>${IC.reset}Lernstand zurücksetzen</button>` : ""}</div>
  </section>`;
  flash = "";
  const get = () => { const a = D.all(); return [a, a.find(x => x.id === editId)]; };
  const grow = t => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 260) + "px"; };
  m.querySelectorAll(".krow textarea").forEach(grow);
  const count = () => { const [, dd] = get(); $(".kcount", m).textContent = dd ? D.usable(dd).length : 0; const p = $("[data-kplay]", m); if (p) p.disabled = !dd || !D.usable(dd).length; };
  m.oninput = e => {
    const t = e.target, [a, dd] = get(); if (!dd) return;
    if (t.classList.contains("kename")){ dd.name = t.value.trim() || "Ohne Namen"; D.save(a); return; }
    if (t.classList.contains("kefach")){ dd.fach = t.value.trim(); D.save(a); return; }
    if (t.classList.contains("kestufe")){ dd.stufe = t.value.trim(); D.save(a); return; }
    const r = t.closest(".krow"); if (!r) return;
    const c = dd.cards.find(x => x.id === r.dataset.c); if (!c) return;
    if (t.classList.contains("kf")) c.f = t.value; else if (t.classList.contains("kb")) c.b = t.value;
    D.save(a); grow(t); count();
  };
  m.onkeydown = e => {
    const t = e.target; if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    if (t.classList.contains("kename") || t.classList.contains("kefach")){ e.preventDefault(); (t.classList.contains("kename") ? $(".kefach", m) : $(".krow .kf", m))?.focus(); return; }
    const r = t.closest(".krow"); if (!r) return; e.preventDefault();
    if (t.classList.contains("kf")){ $(".kb", r).focus(); return; }
    const nx = r.nextElementSibling; if (nx){ $(".kf", nx).focus(); return; }
    $("[data-kadd]", m).click();
  };
  m.onclick = e => {
    if (dlClick(e, () => [D.get(editId)].filter(Boolean))) return;
    const b = e.target.closest("button"); if (!b) return;
    if ("kback" in b.dataset || "ksave" in b.dataset){ const [a, dd] = get(); if (dd){ dd.cards = dd.cards.filter(D.filled); D.save(a); } editId = null; renderHome(); m.scrollTo?.({ top: 0 }); return; }
    if ("kplay" in b.dataset){ openPractice(editId); return; }
    if ("kreset" in b.dataset){ const [a, dd] = get(); dd.cards.forEach(c => { c.l = 0; delete c.k; }); D.save(a); renderHome(); return; }
    if ("kadd" in b.dataset){ const [a, dd] = get(); const c = newCard(); dd.cards.push(c); D.save(a); renderHome(); const r = m.querySelector(`.krow[data-c="${c.id}"] .kf`); r?.focus(); r?.scrollIntoView({ block: "nearest" }); return; }
    if ("kx" in b.dataset){ const r = b.closest(".krow"), [a, dd] = get(); dd.cards = dd.cards.filter(c => c.id !== r.dataset.c); if (!dd.cards.length) dd.cards.push(newCard()); D.save(a); renderHome(); return; }
    if ("kup" in b.dataset){ KartenImport.pickUpload(f => addFrom(f)); return; }
    if ("kimp" in b.dataset){ addFrom(); return; }
  };
  const addFrom = file => { KartenImport.open({ file, onAdd: list => { const [a, dd] = get(); if (!dd) return;
      dd.cards = dd.cards.filter(D.filled).concat(list.map(x => ({ id: D.uid(), f: x.f, b: x.b, l: 0 }))); D.save(a); flash = `${nK(list.length)} hinzugefügt.`; renderHome(); } }); };
}
window.Karten = { render, open: openPractice };
/* Eintrag in der Seitenleiste selbst beschriften, falls tafel.js ihn (z. B. aus einem alten Zwischenspeicher) nicht kennt */
{ const hb = document.querySelector('.hnav[data-sec="karten"]'); if (hb && !hb.textContent.trim()) hb.innerHTML = `${svg("karten")}Karteikarten`; }

/* Bereich auch in der unteren Leiste auf dem Handy */
const mnav = document.querySelector("#home .mnav");
if (mnav && !mnav.querySelector('[data-m="karten"]')){
  const b = document.createElement("button"); b.type = "button"; b.dataset.m = "karten";
  b.innerHTML = `${svg("karten")}<span>Karten</span>`;
  mnav.insertBefore(b, mnav.querySelector('[data-m="mehr"]'));
  mnav.classList.add("k5");
}
document.querySelector('.hnav[data-sec="karten"]')?.addEventListener("click", () => { if (sec !== "karten") editId = null; }, true);
/* Falls tafel.js (alte Version aus einem Zwischenspeicher) den Bereich nicht kennt: selbst anzeigen */
$("#home")?.addEventListener("click", e => { const hb = e.target.closest('.hnav[data-sec="karten"]'); if (!hb) return;
  setTimeout(() => { const m = $("#hmain"); if (m && !m.querySelector(".ksec")){ document.querySelectorAll(".hnav[data-sec]").forEach(b => b.setAttribute("aria-current", b === hb)); render(m); } }, 0); });

/* =====================================================================
   FENSTER AUF DER TAFEL
   ===================================================================== */
W.karten = { title: "Karteikarten", w: 600, h: 480, init: { deck: null, s: null },
  render(el, d, save, api){
    const all = D.all();
    if (!d.deck || !all.some(x => x.id === d.deck) || !d.s){
      d.deck = null; d.s = null; el.onclick = el.oninput = el.onsubmit = null;
      const faecher = D.faecher(), groups = [...faecher, NOF].map(f => ({ f, decks: all.filter(x => (fachOf(x) || NOF) === f) })).filter(g => g.decks.length);
      el.innerHTML = `<div class="kp kpick"><div class="khead"><b class="kname">Stapel wählen</b></div>
        ${all.length ? `<div class="kpl">${groups.map(g => `${faecher.length ? `<h4>${D.esc(g.f)}</h4>` : ""}${g.decks.map(x => { const c = D.usable(x), st = D.stand(c);
            return `<button data-deck="${x.id}"><span class="kdt"><b>${D.esc(x.name)}</b><span class="kdpct">${c.length ? st.pct + " %" : ""}</span></span><small>${nK(c.length)}</small>${KU.standBar(st, false)}</button>`; }).join("")}`).join("")}</div>`
          : `<div class="kstart kempty"><p>Noch keine Karteikarten. Lege deine Stapel in der Übersicht unter «Karteikarten» an.</p></div>`}
        <div class="kendb"><button class="kbtn" data-manage>${IC.pen}Stapel verwalten</button></div></div>`;
      el.onclick = e => { const b = e.target.closest("[data-deck]");
        if (b){ d.deck = b.dataset.deck; d.s = KU.newState(d.deck); save(); api.rerender(); return; }
        if (e.target.closest("[data-manage]")) goManage(); };
      return;
    }
    d.s.deck = d.deck;
    el.innerHTML = `<div class="kp kwid"></div>`;
    const box = el.firstChild, ctx = { save, noFocus: false,
      onPick: () => { d.deck = null; d.s = null; save(); api.rerender(); },
      onManage: () => goManage(d.deck) };
    KU.render(box, d.s, ctx);
    const key = e => { if (!el.closest(".w")?.classList.contains("active") || ov || document.body.classList.contains("kov-open")) return; if (KU.keys(box, e)) e.stopPropagation(); };
    addEventListener("keydown", key, true);
    return () => { removeEventListener("keydown", key, true); ctx.cleanup?.(); };
  }};
if (!DOCK.some(x => x[0] === "karten")) DOCK.push(["karten", "Karteikarten"]);
TOOL_NAMES0.karten = TOOL_NAMES.karten = "Karteikarten";
{ const f = FOLDERS.find(f => f.id === "inhalte"); if (f && !f.tools.includes("karten")) f.tools.splice(Math.max(0, f.tools.indexOf("cards") + 1), 0, "karten"); }
MAIN = store.get("tafel.dockTools", MAIN0).filter(k => TOOL_NAMES0[k]);
renderDock();
})();
