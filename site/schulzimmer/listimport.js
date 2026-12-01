/* Listen aus Dateien einlesen (Wortkarten, Klassenlisten).
   Alles passiert im Browser, nichts wird hochgeladen. Unterstützt:
   Text (.txt, .csv, .tsv, .md), Word (.docx), OpenOffice/LibreOffice (.odt, .ods),
   Excel (.xlsx), RTF (.rtf) und PDF (.pdf, mit pdf.js aus vendor/pdfjs, Apache-2.0).
   ListImport.read(file) liefert ein Array mit einer Zeile pro Eintrag. */
(function(){
  const ACCEPT = ".txt,.csv,.tsv,.md,.docx,.odt,.ods,.xlsx,.rtf,.pdf,text/plain,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.oasis.opendocument.text,application/rtf";

  const clean = arr => arr.map(s => String(s).replace(/ /g, " ").replace(/\s+/g, " ").trim())
    .map(s => s.replace(/^(?:\d{1,3}[.)]|[-–•*·▪◦]|\(\d{1,3}\))\s+/, "")) // Nummern und Aufzählungszeichen weg
    .filter(Boolean);

  /* ---------- ZIP lesen (für docx, xlsx, odt, ods) ---------- */
  async function unzip(buf, want){
    const v = new DataView(buf), u8 = new Uint8Array(buf);
    let e = -1; for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (v.getUint32(i, true) === 0x06054b50){ e = i; break; }
    if (e < 0) throw new Error("zip");
    const cnt = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
    for (let k = 0; k < cnt; k++){
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const meth = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (!want(name)) continue;
      const lnl = v.getUint16(off + 26, true), lxl = v.getUint16(off + 28, true), data = u8.subarray(off + 30 + lnl + lxl, off + 30 + lnl + lxl + csize);
      let bytes;
      if (meth === 0) bytes = data;
      else if (meth === 8){ const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")); bytes = new Uint8Array(await new Response(ds).arrayBuffer()); }
      else continue;
      out[name] = new TextDecoder().decode(bytes);
    }
    return out;
  }
  const xml = s => new DOMParser().parseFromString(s, "application/xml");
  const byTag = (doc, ns, tag) => [...doc.getElementsByTagNameNS(ns, tag)];
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const TX = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";
  const TB = "urn:oasis:names:tc:opendocument:xmlns:table:1.0";

  async function docx(buf){
    const f = await unzip(buf, n => n === "word/document.xml"); const d = xml(f["word/document.xml"] || "");
    return byTag(d, W, "p").map(p => { let t = ""; p.querySelectorAll("*").forEach(n => { if (n.namespaceURI !== W) return;
      if (n.localName === "t") t += n.textContent; else if (n.localName === "tab") t += " "; else if (n.localName === "br") t += "\n"; }); return t; })
      .flatMap(t => t.split("\n"));
  }
  async function xlsx(buf){
    const f = await unzip(buf, n => n === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
    const ss = f["xl/sharedStrings.xml"] ? byTag(xml(f["xl/sharedStrings.xml"]), S, "si").map(si => byTag(si, S, "t").map(t => t.textContent).join("")) : [];
    const sheets = Object.keys(f).filter(n => n.startsWith("xl/worksheets/")).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
    const out = [];
    sheets.forEach(n => byTag(xml(f[n]), S, "c").forEach(c => { const t = c.getAttribute("t"), vv = byTag(c, S, "v")[0]?.textContent;
      if (t === "s") out.push(ss[+vv] || ""); else if (t === "inlineStr") out.push(byTag(c, S, "t").map(x => x.textContent).join("")); else if (vv != null) out.push(vv); }));
    return out;
  }
  async function odf(buf, sheet){
    const f = await unzip(buf, n => n === "content.xml"); const d = xml(f["content.xml"] || "");
    if (sheet) return byTag(d, TB, "table-cell").map(c => byTag(c, TX, "p").map(p => p.textContent).join(" "));
    return [...byTag(d, TX, "p"), ...byTag(d, TX, "h")].sort((a, b) => a.compareDocumentPosition(b) & 2 ? 1 : -1).map(p => p.textContent);
  }
  function rtf(s){
    s = s.replace(/\\'([0-9a-f]{2})/gi, (_, h) => new TextDecoder("windows-1252").decode(new Uint8Array([parseInt(h, 16)])))
      .replace(/\\u(-?\d+)\??/g, (_, n) => String.fromCharCode(n < 0 ? 65536 + +n : +n))
      .replace(/\{\\\*[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, "")
      .replace(/\{\\(fonttbl|colortbl|stylesheet|info)[\s\S]*?\}\s*\}/g, "")
      .replace(/\\(par|line|row|cell)\b ?/g, "\n").replace(/\\[a-z]+-?\d* ?/gi, "").replace(/[{}]/g, "");
    return s.split(/\r?\n/);
  }
  function text(s, sep){
    return s.split(/\r?\n/).flatMap(l => sep && /[;\t]/.test(l) ? l.split(/[;\t]/) : sep && l.includes(",") && !/\s,\s/.test(l) ? l.split(",") : [l]).map(x => x.replace(/^"(.*)"$/, "$1"));
  }
  async function pdf(buf){
    const lib = await import(new URL("vendor/pdfjs/pdf.min.mjs", document.baseURI).href);
    lib.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.mjs", document.baseURI).href;
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true }).promise, out = [];
    for (let i = 1; i <= Math.min(doc.numPages, 50); i++){
      const tc = await (await doc.getPage(i)).getTextContent();
      /* Textstücke nach Zeilen (y-Position) gruppieren */
      const rows = []; tc.items.forEach(it => { if (!("str" in it)) return; const y = it.transform[5], x = it.transform[4];
        let r = rows.find(r => Math.abs(r.y - y) < Math.max(2, (it.height || 10) * .4)); if (!r) rows.push(r = { y, parts: [] }); r.parts.push([x, it.str]); });
      rows.sort((a, b) => b.y - a.y).forEach(r => out.push(r.parts.sort((a, b) => a[0] - b[0]).map(p => p[1]).join(" ")));
    }
    return out;
  }

  async function read(file){
    const n = (file.name || "").toLowerCase(), ext = n.split(".").pop();
    if (ext === "doc" || ext === "xls" || ext === "ppt") throw new Error("Ältere Office-Dateien (.doc) gehen nicht. Bitte in Word als .docx oder als PDF speichern.");
    if (ext === "pages" || ext === "numbers") throw new Error("Pages- und Numbers-Dateien gehen nicht. Bitte als PDF oder Word exportieren.");
    const buf = await file.arrayBuffer();
    let lines;
    try{
      if (ext === "docx") lines = await docx(buf);
      else if (ext === "xlsx") lines = await xlsx(buf);
      else if (ext === "odt") lines = await odf(buf, false);
      else if (ext === "ods") lines = await odf(buf, true);
      else if (ext === "pdf" || file.type === "application/pdf") lines = await pdf(buf);
      else { let s = new TextDecoder("utf-8").decode(buf); if (s.includes("�")) s = new TextDecoder("windows-1252").decode(buf);
        lines = ext === "rtf" || s.startsWith("{\\rtf") ? rtf(s) : text(s, ext === "csv" || ext === "tsv"); }
    }catch(e){ throw new Error("Diese Datei konnte nicht gelesen werden."); }
    const out = clean(lines);
    if (!out.length) throw new Error(ext === "pdf" ? "In diesem PDF wurde kein Text gefunden (eingescanntes Bild?)." : "In dieser Datei wurde kein Text gefunden.");
    return out;
  }

  /* Knopf «Aus Datei» an ein Textfeld hängen: liest die Datei und hängt die Zeilen an.
     Dateien lassen sich auch direkt aufs Textfeld ziehen. */
  function attach(btn, { ta, drop, onRows, msg } = {}){
    const pick = document.createElement("input"); pick.type = "file"; pick.accept = ACCEPT; pick.hidden = true; btn.after(pick);
    const say = (t, bad) => { if (!msg) return; msg.textContent = t; msg.hidden = !t; msg.classList.toggle("bad", !!bad); };
    const take = async f => { if (!f) return; const old = btn.innerHTML; btn.disabled = true; btn.textContent = "Wird gelesen …"; say("");
      let rows = null;
      try{ rows = await read(f); }catch(e){ say(e.message, true); }
      btn.disabled = false; btn.innerHTML = old; pick.value = "";
      if (!rows) return;
      if (ta){ const cur = ta.value.trim(); ta.value = (cur ? cur + "\n" : "") + rows.join("\n"); ta.dispatchEvent(new Event("input", { bubbles: true })); }
      onRows?.(rows);
      say(`${rows.length} ${rows.length === 1 ? "Zeile" : "Zeilen"} eingefügt. Bitte kurz prüfen.`); };
    btn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); pick.click(); });
    pick.onchange = () => take(pick.files[0]);
    const z = drop || ta; if (!z) return;
    z.addEventListener("dragover", e => { if ([...(e.dataTransfer?.types || [])].includes("Files")){ e.preventDefault(); z.classList.add("drop"); } });
    z.addEventListener("dragleave", () => z.classList.remove("drop"));
    z.addEventListener("drop", e => { const f = e.dataTransfer?.files?.[0]; if (!f) return; e.preventDefault(); e.stopPropagation(); z.classList.remove("drop"); take(f); });
  }
  window.ListImport = { read, attach, ACCEPT };
})();
