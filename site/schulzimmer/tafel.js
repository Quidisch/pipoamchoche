"use strict";
var VZ = 1; /* Massstab der Tafel auf dem Handy, siehe fitBoard() */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Schutz vor eingeschleustem Code (z. B. aus einer fremden Sicherungsdatei):
   cleanHTML lässt im Textfeld nur einfache Formatierungen durch, safeImg nur eingebettete Bilder, safeCol nur Farbcodes. */
const HTML_OK = new Set(["B","STRONG","I","EM","U","S","STRIKE","SPAN","FONT","DIV","P","BR","A","UL","OL","LI","MARK","SUB","SUP","H1","H2","H3","BLOCKQUOTE","IMG"]);
const HTML_WEG = new Set(["SCRIPT","STYLE","IFRAME","FRAME","OBJECT","EMBED","SVG","MATH","TEMPLATE","LINK","META","BASE","FORM","INPUT","BUTTON","TEXTAREA","SELECT","NOSCRIPT","NOEMBED","NOFRAMES","AUDIO","VIDEO","SOURCE","TRACK","CANVAS","PORTAL"]);
const safeImg = s => typeof s === "string" && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+\/=\s]+$/i.test(s) ? s : "";
const safeCol = s => typeof s === "string" && /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test(s.trim()) ? s.trim() : "";
function cleanHTML(html){
  /* DOMParser erzeugt ein totes Dokument: Bilder laden nicht, Code läuft nicht */
  const body = new DOMParser().parseFromString(typeof html === "string" ? html : "", "text/html").body;
  (function walk(node){
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1){ n.remove(); return; }
      const tag = n.tagName.toUpperCase();
      if (HTML_WEG.has(tag) || n.namespaceURI !== "http://www.w3.org/1999/xhtml"){ n.remove(); return; }
      if (!HTML_OK.has(tag)){ walk(n); n.replaceWith(...n.childNodes); return; }
      [...n.attributes].forEach(a => {
        const k = a.name.toLowerCase(), v = a.value;
        const ok = (k === "style" && !/url\s*\(|expression|@import|javascript:|behavior|-moz-binding/i.test(v))
          || ((k === "color" || k === "face" || k === "size") && tag === "FONT" && !/[<>"]/.test(v))
          || (k === "href" && tag === "A" && /^https?:\/\//i.test(v.trim()))
          || (k === "src" && tag === "IMG" && safeImg(v)) || (k === "alt" && tag === "IMG");
        if (!ok) n.removeAttribute(a.name);
      });
      if (tag === "A"){ n.setAttribute("target", "_blank"); n.setAttribute("rel", "noopener noreferrer"); }
      if (tag === "IMG" && !n.getAttribute("src")){ n.remove(); return; }
      walk(n);
    });
  })(body);
  return body.innerHTML;
}
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
};
const board = $("#board");
/* Symbole: Lucide (ISC-Lizenz, lucide.dev), Ampel im selben Stil selbst gezeichnet */
const ICON = {
  move:'<path d="M12 2v20" /> <path d="m15 19-3 3-3-3" /> <path d="m19 9 3 3-3 3" /> <path d="M2 12h20" /> <path d="m5 9-3 3 3 3" /> <path d="m9 5 3-3 3 3" />',
  undo:'<path d="M9 14 4 9l5-5" /> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />',
  redo:'<path d="m15 14 5-5-5-5" /> <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" />',
  bold:'<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />',
  italic:'<line x1="19" x2="10" y1="4" y2="4" /> <line x1="14" x2="5" y1="20" y2="20" /> <line x1="15" x2="9" y1="4" y2="20" />',
  sup:'<path d="m4 19 8-8" /> <path d="m12 19-8-8" /> <path d="M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06" />',
  al_left:'<path d="M15 12H3" /> <path d="M17 18H3" /> <path d="M21 6H3" />',
  al_center:'<path d="M17 12H7" /> <path d="M19 18H5" /> <path d="M21 6H3" />',
  al_right:'<path d="M21 12H9" /> <path d="M21 18H7" /> <path d="M21 6H3" />',
  ulist:'<path d="M3 12h.01" /> <path d="M3 18h.01" /> <path d="M3 6h.01" /> <path d="M8 12h13" /> <path d="M8 18h13" /> <path d="M8 6h13" />',
  link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /> <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />',
  hilite:'<path d="m9 11-6 6v3h9l3-3" /> <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />',
  fcolor:'<path d="M4 20h16" /> <path d="m6 16 6-12 6 12" /> <path d="M8 12h8" />',
  shrink:'<path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8" /> <path d="M9 19.8V15m0 0H4.2M9 15l-6 6" /> <path d="M15 4.2V9m0 0h4.8M15 9l6-6" /> <path d="M9 4.2V9m0 0H4.2M9 9 3 3" />',
  translate:'<path d="m5 8 6 6" /> <path d="m4 14 6-6 2-3" /> <path d="M2 5h12" /> <path d="M7 2h1" /> <path d="m22 22-5-10-5 10" /> <path d="M14 18h6" />',
  gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /> <circle cx="12" cy="12" r="3" />',
  dots:'<circle cx="12" cy="12" r="1" /> <circle cx="12" cy="5" r="1" /> <circle cx="12" cy="19" r="1" />',
  trash:'<path d="M3 6h18" /> <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /> <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /> <line x1="10" x2="10" y1="11" y2="17" /> <line x1="14" x2="14" y1="11" y2="17" />',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  pin:'<path d="M12 17v5" /> <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />',
  lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',
  spot:'<circle cx="12" cy="12" r="3" /> <path d="M3 7V5a2 2 0 0 1 2-2h2" /> <path d="M17 3h2a2 2 0 0 1 2 2v2" /> <path d="M21 17v2a2 2 0 0 1-2 2h-2" /> <path d="M7 21H5a2 2 0 0 1-2-2v-2" />',
  front:'<path d="M5 3h14" /> <path d="m18 13-6-6-6 6" /> <path d="M12 7v14" />',
  back:'<path d="M12 17V3" /> <path d="m6 11 6 6 6-6" /> <path d="M19 21H5" />',
  palette:'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />',
  countdown:'<path d="M5.8 11.3 2 22l10.7-3.79" /> <path d="M4 3h.01" /> <path d="M22 8h.01" /> <path d="M15 2h.01" /> <path d="M22 20h.01" /> <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" /> <path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17" /> <path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7" /> <path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" />',
  order:'<path d="M10 12h11" /> <path d="M10 18h11" /> <path d="M10 6h11" /> <path d="M4 10h2" /> <path d="M4 6h1v4" /> <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />',
  homework:'<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" /> <path d="M2 6h4" /> <path d="M2 10h4" /> <path d="M2 14h4" /> <path d="M2 18h4" /> <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />',
  imgdown:'<path d="M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21" /> <path d="m14 19 3 3v-5.5" /> <path d="m17 22 3-3" /> <circle cx="9" cy="9" r="2" />',
  printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" />',
  timer:'<path d="M5 22h14" /> <path d="M5 2h14" /> <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" /> <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />',
  clock:'<circle cx="12" cy="12" r="10" /> <polyline points="12 6 12 12 16 14" />',
  stopwatch:'<line x1="10" x2="14" y1="2" y2="2" /> <line x1="12" x2="15" y1="14" y2="11" /> <circle cx="12" cy="14" r="8" />',
  names:'<circle cx="10" cy="8" r="5" /> <path d="M2 21a8 8 0 0 1 10.434-7.62" /> <circle cx="18" cy="18" r="3" /> <path d="m22 22-1.9-1.9" />',
  groups:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />',
  noise:'<path d="M2 10v3" /> <path d="M6 6v11" /> <path d="M10 3v18" /> <path d="M14 8v7" /> <path d="M18 5v13" /> <path d="M22 10v3" />',
  light:'<rect x="7" y="2" width="10" height="20" rx="5"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
  symbol:'<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" /> <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" /> <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" /> <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />',
  text:'<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" /> <path d="M15 3v4a2 2 0 0 0 2 2h4" />',
  draw:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',
  qr:'<rect width="5" height="5" x="3" y="3" rx="1" /> <rect width="5" height="5" x="16" y="3" rx="1" /> <rect width="5" height="5" x="3" y="16" rx="1" /> <path d="M21 16h-3a2 2 0 0 0-2 2v3" /> <path d="M21 21v.01" /> <path d="M12 7v3a2 2 0 0 1-2 2H7" /> <path d="M3 12h.01" /> <path d="M12 3h.01" /> <path d="M12 16v.01" /> <path d="M16 12h1" /> <path d="M21 12v.01" /> <path d="M12 21v-1" />',
  dice:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /> <path d="M16 8h.01" /> <path d="M8 8h.01" /> <path d="M8 16h.01" /> <path d="M16 16h.01" /> <path d="M12 12h.01" />',
  calendar:'<path d="M8 2v4" /> <path d="M16 2v4" /> <rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M3 10h18" /> <path d="M8 14h.01" /> <path d="M12 14h.01" /> <path d="M16 14h.01" /> <path d="M8 18h.01" /> <path d="M12 18h.01" /> <path d="M16 18h.01" />',
  poll:'<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />',
  cam:'<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" /> <rect x="2" y="6" width="14" height="12" rx="2" />',
  image:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /> <circle cx="9" cy="9" r="2" /> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
  bg:'<circle cx="8" cy="9" r="2" /> <path d="m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2" /> <path d="M8 21h8" /> <path d="M12 17v4" />',
  full:'<path d="M8 3H5a2 2 0 0 0-2 2v3" /> <path d="M21 8V5a2 2 0 0 0-2-2h-3" /> <path d="M3 16v3a2 2 0 0 0 2 2h3" /> <path d="M16 21h3a2 2 0 0 0 2-2v-3" />',
  hide:'<path d="m6 9 6 6 6-6" />',
  clear:'<path d="M3 6h18" /> <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /> <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /> <line x1="10" x2="10" y1="11" y2="17" /> <line x1="14" x2="14" y1="11" y2="17" />',
  keys:'<path d="M10 8h.01" /> <path d="M12 12h.01" /> <path d="M14 8h.01" /> <path d="M16 12h.01" /> <path d="M18 8h.01" /> <path d="M6 8h.01" /> <path d="M7 16h10" /> <path d="M8 12h.01" /> <rect width="20" height="16" x="2" y="4" rx="2" />',
  sun:'<circle cx="12" cy="12" r="4" /> <path d="M12 2v2" /> <path d="M12 20v2" /> <path d="m4.93 4.93 1.41 1.41" /> <path d="m17.66 17.66 1.41 1.41" /> <path d="M2 12h2" /> <path d="M20 12h2" /> <path d="m6.34 17.66-1.41 1.41" /> <path d="m19.07 4.93-1.41 1.41" />',
  sunrise:'<path d="M12 2v8" /> <path d="m4.93 10.93 1.41 1.41" /> <path d="M2 18h2" /> <path d="M20 18h2" /> <path d="m19.07 10.93-1.41 1.41" /> <path d="M22 22H2" /> <path d="m8 6 4-4 4 4" /> <path d="M16 18a4 4 0 0 0-8 0" />',
  sunset:'<path d="M12 10V2" /> <path d="m4.93 10.93 1.41 1.41" /> <path d="M2 18h2" /> <path d="M20 18h2" /> <path d="m19.07 10.93-1.41 1.41" /> <path d="M22 22H2" /> <path d="m16 6-4 4-4-4" /> <path d="M16 18a4 4 0 0 0-8 0" />',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />',
  plus:'<path d="M5 12h14" /> <path d="M12 5v14" />',
  search:'<circle cx="11" cy="11" r="8" /> <path d="m21 21-4.3-4.3" />',
  more:'<circle cx="12" cy="12" r="1" /> <circle cx="12" cy="5" r="1" /> <circle cx="12" cy="19" r="1" />',
  grid:'<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  trash:'<path d="M3 6h18" /> <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /> <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /> <line x1="10" x2="10" y1="11" y2="17" /> <line x1="14" x2="14" y1="11" y2="17" />',
  pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',
  lists:'<path d="M16 2v2" /> <path d="M17.915 22a6 6 0 0 0-12 0" /> <path d="M8 2v2" /> <circle cx="12" cy="12" r="4" /> <rect x="3" y="4" width="18" height="18" rx="2" />',
  pen:'<path d="M12 20h9" /> <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />',
  pointer:'<path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />',
  collapse:'<path d="m7 6 5 5 5-5" /> <path d="m7 13 5 5 5-5" />',
  eraser:'<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" /> <path d="M22 21H7" /> <path d="m5 11 9 9" />',
  apps:'<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',
  sticker:'<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z" /> <path d="M15 3v4a2 2 0 0 0 2 2h4" /> <path d="M8 13h.01" /> <path d="M16 13h.01" /> <path d="M10 16s.8 1 2 1c1.3 0 2-1 2-1" />',
  left:'<path d="m15 18-6-6 6-6" />',
  right:'<path d="m9 18 6-6-6-6" />',
  place:'<path d="M3 5h18v14H3z"/><path d="M9 5v14M15 5v14M3 9h18"/><circle cx="6" cy="14" r="1.3"/><circle cx="12" cy="13" r="1.3"/><circle cx="12" cy="16" r="1.3"/><circle cx="18" cy="14" r="1.3"/>',
  lclock:'<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  h100:'<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M3 15h18" /><path d="M9 3v18" /><path d="M15 3v18" />',
  eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" />',
  eyeoff:'<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" />',
  unlock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" />',
  reset:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />',
  user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />',
  upload:'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M12 12v6" /><path d="m15 15-3-3-3 3" />'
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
if (!ICON.check) ICON.check = '<path d="M20 6 9 17l-5-5"/>';

/* ---------- Klassenlisten (gemeinsam für Zufallsname und Gruppen) ---------- */
let classes = store.get("tafel.classes", {});
if ("Beispielklasse" in classes){ delete classes["Beispielklasse"]; store.set("tafel.classes", classes); }
const saveClasses = () => store.set("tafel.classes", classes);
const classNames = () => Object.keys(classes);
const classSelect = (cur) => `<select class="inp cls" aria-label="Klasse">${classNames().map(n => `<option ${n === cur ? "selected" : ""}>${esc(n)}</option>`).join("")}<option value="__new">+ Neue Klasse …</option></select>`;
/* Klassenliste direkt im Fenster bearbeiten: Klasse umbenennen, Namen hinzufügen, ändern, entfernen */
function classEditor(el, d, save, api){
  let c = curClass(d);
  if (!c){ let i = 1; c = "Neue Liste"; while (classes[c]) c = "Neue Liste " + (++i); classes[c] = []; saveClasses(); d.cls = c; save(); }
  let names = (classes[c] || []).slice();
  const commit = () => { classes[c] = names.map(x => x.trim()).filter(Boolean); saveClasses(); };
  function draw(){
    el.innerHTML = `<div class="col ced"><input class="inp nm" value="${esc(c)}" placeholder="Name der Klasse" aria-label="Name der Klasse">
      <div class="crows">${names.map((n,i) => `<div class="crow"><span class="cno">${i+1}</span><input class="inp" data-i="${i}" value="${esc(n)}" aria-label="Name ${i+1}"><button class="hb" data-rm="${i}" aria-label="Entfernen">✕</button></div>`).join("")}</div>
      <div class="crow cadd"><input class="inp add" placeholder="Name hinzufügen und Enter drücken" aria-label="Name hinzufügen"><button class="b" data-add1>Hinzufügen</button><button class="b fimp" data-fimp type="button" title="Liste aus PDF, Word, Excel oder Textdatei einfügen">${svg("upload")} Aus Datei</button></div><div class="mini fimsg" hidden></div></div>
      <div class="bar"><button class="b p" data-ok>Fertig</button><button class="b" data-del>Klasse löschen</button></div>`;
    const add = $(".add", el);
    const addNow = () => { const parts = add.value.split(/[\n,;]/).map(x => x.trim()).filter(Boolean); if (!parts.length) return; names.push(...parts); commit(); draw(); $(".add", el).focus(); $(".crows", el).scrollTop = 1e6; };
    if (window.ListImport) ListImport.attach($("[data-fimp]", el), { drop: $(".crows", el), msg: $(".fimsg", el), onRows: rows => { names.push(...rows.filter(r => !names.includes(r))); commit(); const m = $(".fimsg", el).textContent; draw(); const g = $(".fimsg", el); g.textContent = m; g.hidden = false; $(".crows", el).scrollTop = 1e6; } });
    add.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); addNow(); } };
    add.onpaste = e => { const t = e.clipboardData.getData("text"); if (/\n/.test(t)){ e.preventDefault(); add.value = t; addNow(); } };
    el.querySelectorAll("[data-i]").forEach(inp => { inp.oninput = () => { names[+inp.dataset.i] = inp.value; commit(); };
      inp.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); add.focus(); } }; });
    $(".nm", el).onchange = e => { const nn = e.target.value.trim(); if (!nn || nn === c) return;
      if (classes[nn]){ e.target.value = c; return; }
      delete classes[c]; c = nn; commit(); d.cls = c; save(); };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.rm){ names.splice(+b.dataset.rm, 1); commit(); draw(); }
      else if ("add1" in b.dataset) addNow();
      else if ("ok" in b.dataset){ commit(); d.edit = false; d.drawn = []; save(); api.refreshAll(); api.rerender(); }
      else if ("del" in b.dataset){ if (b.dataset.armed){ delete classes[c]; saveClasses(); d.cls = null; d.edit = false; save(); api.refreshAll(); api.rerender(); }
        else { b.dataset.armed = 1; b.textContent = "Wirklich löschen?"; setTimeout(() => { if (b.isConnected){ delete b.dataset.armed; b.textContent = "Klasse löschen"; } }, 3000); } }
    };
  }
  draw();
}
function handleClassSelect(sel, data, save, rerender){
  sel.onchange = () => {
    if (sel.value === "__new"){
      let i = 1, name = "Neue Liste";
      while (classes[name]) name = "Neue Liste " + (++i);
      classes[name] = []; saveClasses(); data.cls = name; data.edit = true;
    } else data.cls = sel.value;
    save(); rerender();
  };
}
const curClass = data => (classes[data.cls] ? data.cls : (data.cls = classNames()[0] || null));

/* ---------- Gong ----------
   Der Gong wird einmal als WAV-Datei im Browser erzeugt und über ein <audio>-Element gespielt.
   Das klingt auch auf dem iPhone, wenn der Lautlos-Schalter an ist (Web Audio wäre dort stumm).
   Browser spielen Ton erst, wenn die Seite einmal angetippt wurde: beim ersten Antippen wird
   das Element darum stumm kurz angespielt und so freigeschaltet. */
/* Musik anderer Apps (z.B. Spotify) soll beim Öffnen weiterlaufen: normalerweise «ambient» (mischt sich),
   nur während der Gong klingt «playback» (hörbar trotz Lautlos-Schalter). */
let sessT = null;
function session(t){ try{ if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; }catch(e){} }
session("ambient");
function gongDone(ms){ clearTimeout(sessT); sessT = setTimeout(() => session("ambient"), ms); }
const GONG = [[0,659.3],[.7,523.3],[1.4,392]], PART = [[1,.5],[2.01,.16],[2.98,.08],[4.1,.04]];
function gongWav(){
  const sr = 22050, n = Math.floor(sr * 4.2), buf = new Float32Array(n);
  GONG.forEach(([t, f]) => PART.forEach(([m, v]) => { const s0 = Math.floor(t * sr), dec = 2.4 / m + .4, w = 2 * Math.PI * f * m / sr;
    for (let i = 0; s0 + i < n; i++){ const x = i / sr; if (x > dec + .2) break; const env = x < .015 ? x / .015 : Math.exp(-(x - .015) * 6.9 / dec); buf[s0 + i] += v * env * Math.sin(w * i); } }));
  const dv = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); dv.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, "data"); dv.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, buf[i] * .9)) * 32767, true);
  return URL.createObjectURL(new Blob([dv], { type: "audio/wav" }));
}
/* Freischalten mit einer stillen Mini-Datei, nicht mit dem Gong selbst: so klingt beim Antippen oder Öffnen einer Tafel nie etwas. */
let gongEl = null, gongAc = null, gongReady = false, gongUrl = "", gongPriming = false;
function silentWav(){
  const n = 2205, dv = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); dv.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 22050, true); dv.setUint32(28, 44100, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, "data"); dv.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([dv], { type: "audio/wav" }));
}
function gongSrc(){ if (gongEl.src !== gongUrl){ gongEl.src = gongUrl; gongEl.load(); } }
function audio(){
  try{
    if (!gongEl){ gongUrl = gongWav(); gongEl = new Audio(); gongEl.preload = "auto"; gongEl.setAttribute("playsinline", ""); }
    if (!gongReady && !gongPriming){ gongPriming = true; gongEl.src = silentWav(); gongEl.muted = true; gongEl.volume = 0;
      const done = () => { gongPriming = false; try{ gongEl.pause(); }catch(e){} gongEl.muted = false; gongEl.volume = 1; gongSrc(); };
      const pr = gongEl.play(); if (pr) pr.then(() => { gongReady = true; done(); }, done); else done(); }
  }catch(e){}
  try{ gongAc ||= new (window.AudioContext || window.webkitAudioContext)(); if (gongAc.state === "suspended") gongAc.resume(); }catch(e){}
  return gongAc;
}
/* Nur freischalten, wenn ein Timer mit Gong läuft: sonst bleibt die Seite ganz still und stört keine Musik. */
const gongNeed = new Set();
const gongWanted = () => [...gongNeed].some(x => x.isConnected || !gongNeed.delete(x));
["pointerdown","keydown","touchend"].forEach(ev => addEventListener(ev, () => { if (gongWanted()) audio(); }, { capture:true, passive:true }));
/* Ersatz, falls das <audio>-Element nicht spielen darf */
function gongWebAudio(){
  const ac = gongAc; if (!ac) return;
  const play = () => { const t0 = ac.currentTime + .05;
    GONG.forEach(([t,f]) => PART.forEach(([m,v]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * m;
      g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(v, t0 + t + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + 2.4 / m + .4);
      o.connect(g).connect(ac.destination); o.start(t0 + t); o.stop(t0 + t + 3);
    }));
  };
  session("playback"); gongDone(4500);
  if (ac.state === "suspended") ac.resume().then(play, play); else play();
}
function gong(){
  session("playback"); gongDone(4500);
  audio();
  try{ gongPriming = false; gongEl.pause(); gongSrc(); gongEl.currentTime = 0; gongEl.muted = false; gongEl.volume = 1;
    const pr = gongEl.play(); if (pr) pr.catch(gongWebAudio); }
  catch(e){ gongWebAudio(); }
}
const mmss = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60;
  return (h ? h + ":" + String(m).padStart(2,"0") : String(m).padStart(2,"0")) + ":" + String(x).padStart(2,"0"); };

/* =====================================================================
   WIDGETS: each has title, default size, and render(body, data, save, api)
   render returns an optional cleanup function.
   ===================================================================== */
const W = {};
const CLASS_TOOLS = ["names","groups","order"]; // Fenster, die Klassenlisten brauchen

W.timer = { title:"Timer", w:340, h:400, init:{ total:300, remain:300, endAt:0, running:false, sound:true },
  render(el, d, save){
    /* Zeit frei einstellen: über Minuten und Sekunden je ein +, darunter ein −; die Zahlen lassen sich auch antippen und eintippen */
    el.innerHTML = `<div class="fill"><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" stroke-width="7"/>
      <circle class="arc" cx="50" cy="50" r="44" fill="none" stroke="var(--basil)" stroke-width="7" stroke-linecap="round" stroke-dasharray="276.46"/></svg>
      <div class="big t tmset">
        <div class="tmg"><button class="tmb" data-st="60" aria-label="Eine Minute mehr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg></button><input class="tmi" data-u="m" inputmode="numeric" maxlength="3" aria-label="Minuten"><button class="tmb" data-st="-60" aria-label="Eine Minute weniger"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div>
        <span class="tmc">:</span>
        <div class="tmg"><button class="tmb" data-st="5" aria-label="Fünf Sekunden mehr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg></button><input class="tmi" data-u="s" inputmode="numeric" maxlength="2" aria-label="Sekunden"><button class="tmb" data-st="-5" aria-label="Fünf Sekunden weniger"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div>
      </div></div></div>
      <div class="bar opt">${[1,2,5,10,15,20].map(m => `<button class="b" data-m="${m}">${m}′</button>`).join("")}
        <button class="b ${d.sound ? "on" : ""}" data-snd>Gong</button></div>
      <div class="bar"><button class="b p" data-go></button><button class="b" data-reset>Zurück</button></div>`;
    const box = $(".fill", el), arc = $(".arc", el), go = $("[data-go]", el), set0 = $(".tmset", el);
    const im = $('[data-u="m"]', el), is = $('[data-u="s"]', el);
    let iv, editing = false;
    const left = () => d.running ? (d.endAt - Date.now())/1000 : d.remain;
    function draw(){
      if (d.running && d.sound) gongNeed.add(el); else gongNeed.delete(el);
      const r = Math.max(0, left()), ratio = d.total ? r/d.total : 0, sec = Math.ceil(r);
      if (!editing){ im.value = String(Math.floor(sec / 60)).padStart(2, "0"); is.value = String(sec % 60).padStart(2, "0"); }
      im.readOnly = is.readOnly = d.running; set0.classList.toggle("run", d.running);
      arc.setAttribute("stroke-dashoffset", (276.46*(1-ratio)).toFixed(2));
      arc.setAttribute("stroke", ratio < .1 ? "var(--stop)" : ratio < .25 ? "var(--wait)" : "var(--basil)");
      go.textContent = d.running ? "Pause" : "Start"; go.disabled = !d.running && d.remain <= 0;
      /* Gong nur, wenn der Timer gerade eben abläuft; war er schon vorher abgelaufen (Tafel neu geöffnet), bleibt es still */
      if (d.running && r <= 0){ const fresh = left() > -3; d.running = false; d.remain = 0; save(); box.classList.add("done"); if (d.sound && fresh) gong(); draw(); }
    }
    function set(sec){ d.running = false; d.total = d.remain = Math.max(0, Math.min(999*60 + 59, Math.round(sec))); box.classList.remove("done"); save(); draw(); }
    const val = inp => parseInt((inp.value || inp.placeholder).replace(/\D/g, "")) || 0;
    const typed = () => { editing = false; set(val(im) * 60 + Math.min(59, val(is))); };
    [im, is].forEach(inp => {
      inp.onfocus = () => { if (d.running) return inp.blur(); editing = true; inp.placeholder = inp.value; inp.value = ""; };
      inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ""); if (inp === is && +is.value > 59) is.value = "59"; };
      inp.onblur = () => { if (editing) typed(); };
      inp.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); inp.blur(); }
        else if (e.key === "ArrowUp" || e.key === "ArrowDown"){ e.preventDefault(); typed(); step((inp === im ? 60 : 5) * (e.key === "ArrowUp" ? 1 : -1)); inp.focus(); } };
    });
    function step(a){
      if (d.running){ if (left() + a > 0){ d.endAt += a*1000; d.total = Math.max(d.total + a, 1); } save(); draw(); return; }
      box.classList.remove("done"); let v = d.remain + a; if (a > 0 && d.remain % Math.abs(a)) v = Math.ceil(d.remain / a) * a; set(Math.max(0, v));
    }
    /* + und − gedrückt halten: zählt schneller weiter */
    let hold = null;
    const stopHold = () => { clearTimeout(hold); clearInterval(hold); hold = null; };
    el.addEventListener("pointerdown", e => { const b = e.target.closest(".tmb"); if (!b) return; e.preventDefault(); const a = +b.dataset.st; step(a);
      stopHold(); hold = setTimeout(() => { hold = setInterval(() => step(a), 90); }, 450); });
    ["pointerup","pointerleave","pointercancel"].forEach(ev => el.addEventListener(ev, stopHold));
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b || b.classList.contains("tmb")) return;
      if (b.dataset.m) set(b.dataset.m*60);
      else if ("snd" in b.dataset){ d.sound = !d.sound; b.classList.toggle("on", d.sound); save(); if (d.sound) gong(); }
      else if ("go" in b.dataset){
        if (editing) typed();
        if (d.running){ d.remain = left(); d.running = false; }
        else if (d.remain > 0){ if (d.sound) audio(); d.running = true; d.endAt = Date.now() + d.remain*1000; box.classList.remove("done"); }
        save(); draw(); }
      else if ("reset" in b.dataset) set(d.total);
    };
    draw(); iv = setInterval(draw, 200);
    return () => { clearInterval(iv); stopHold(); };
  }};

W.clock = { title:"Uhr", w:340, h:220, init:{ analog:false, secs:true },
  render(el, d, save){
    el.innerHTML = `<div class="fill c"></div><div class="bar opt"><button class="b" data-a>Analog / Digital</button><button class="b" data-s>Sekunden</button></div>`;
    const c = $(".c", el);
    function draw(){
      const n = new Date();
      if (d.analog){
        const h = n.getHours()%12 + n.getMinutes()/60, m = n.getMinutes() + n.getSeconds()/60, s = n.getSeconds();
        const hand = (deg, len, w, col) => `<line x1="50" y1="50" x2="${50 + len*Math.sin(deg*Math.PI/180)}" y2="${50 - len*Math.cos(deg*Math.PI/180)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
        let ticks = ""; for (let i = 0; i < 60; i++){ const a = i*6*Math.PI/180, r1 = i%5 ? 44 : 40;
          ticks += `<line x1="${50+r1*Math.sin(a)}" y1="${50-r1*Math.cos(a)}" x2="${50+46*Math.sin(a)}" y2="${50-46*Math.cos(a)}" stroke="currentColor" stroke-width="${i%5 ? .6 : 1.8}"/>`; }
        let nums = ""; for (let i = 1; i <= 12; i++){ const a = i*30*Math.PI/180; nums += `<text x="${50+33*Math.sin(a)}" y="${50-33*Math.cos(a)+3}" text-anchor="middle" font-size="8" font-family="var(--display)" font-weight="700" fill="currentColor">${i}</text>`; }
        c.innerHTML = `<svg viewBox="0 0 100 100" style="width:min(95cqw,85cqh);height:auto"><circle cx="50" cy="50" r="48" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>${ticks}${nums}
          ${hand(h*30,24,3.5,"currentColor")}${hand(m*6,36,2.4,"currentColor")}${d.secs ? hand(s*6,40,1,"var(--stop)") : ""}<circle cx="50" cy="50" r="2.5" fill="currentColor"/></svg>`;
      } else {
        const t = n.toLocaleTimeString("de-CH", { hour:"2-digit", minute:"2-digit", second: d.secs ? "2-digit" : undefined });
        c.innerHTML = `<div><div class="big">${t}</div><div class="mini" style="font-size:clamp(.8rem,7cqmin,2rem);margin-top:.4em">${n.toLocaleDateString("de-CH",{weekday:"long", day:"numeric", month:"long"})}</div></div>`;
      }
    }
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("a" in b.dataset) d.analog = !d.analog; else d.secs = !d.secs; save(); draw(); };
    draw(); const iv = setInterval(draw, 1000); return () => clearInterval(iv);
  }};

W.stopwatch = { title:"Stoppuhr", w:320, h:260, init:{ acc:0, start:0, running:false, laps:[] },
  render(el, d, save){
    el.innerHTML = `<div class="fill"><div><div class="big t"></div><div class="laps"></div></div></div>
      <div class="bar"><button class="b p" data-go></button><button class="b" data-lap>Runde</button><button class="b" data-reset>Zurück</button></div>`;
    const t = $(".t", el), go = $("[data-go]", el), laps = $(".laps", el);
    const now = () => d.acc + (d.running ? Date.now() - d.start : 0);
    const f = ms => { const s = Math.floor(ms/1000); return mmss(s) + "." + Math.floor(ms%1000/100); };
    function draw(){ t.textContent = f(now()); go.textContent = d.running ? "Stopp" : "Start";
      laps.innerHTML = d.laps.map((l,i) => `<div>Runde ${i+1}: ${f(l)}</div>`).reverse().join(""); }
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("go" in b.dataset){ if (d.running){ d.acc = now(); d.running = false; } else { d.start = Date.now(); d.running = true; } }
      else if ("lap" in b.dataset){ if (now()) d.laps.push(now()); }
      else { d.acc = 0; d.running = false; d.laps = []; }
      save(); draw(); };
    draw(); const iv = setInterval(() => { if (d.running) t.textContent = f(now()); }, 100); return () => clearInterval(iv);
  }};

W.names = { title:"Zufallsname", w:460, h:540, init:{ cls:null, drawn:[], noRepeat:true, edit:false, last:"", rot:0, autospin:false },
  render(el, d, save, api){
    const c = curClass(d); const list = classes[c] || [];
    el.classList.remove("nmplay");
    if (d.edit){ classEditor(el, d, save, api); return; }
    /* Glücksrad: Zeiger oben, Rad dreht im Uhrzeigersinn */
    if (!list.length){
      el.innerHTML = `<div class="fill"><div class="nmempty">${svg("names")}<b>${c ? "Diese Liste hat noch keine Namen" : "Noch keine Klassenliste"}</b><button class="b p" data-edit>${c ? "Namen eintragen" : "Liste erstellen"}</button></div></div><div class="bar opt">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button></div>`;
      handleClassSelect($(".cls", el), d, save, () => api.rerender());
      el.onclick = e => { if (e.target.closest("[data-edit]")){ d.edit = true; save(); api.rerender(); } };
      return;
    }
    if (d.noRepeat && list.every(n => d.drawn.includes(n))) d.drawn = [];
    const pool = d.noRepeat ? list.filter(n => !d.drawn.includes(n)) : list.slice();
    const N = pool.length, A = 360 / N, R = 96;
    const COLS = ["#2f6b4f","#f2b632","#7a2e5c","#2d6a8f","#e2763a","#5a8f6e","#c0566b","#8a7a4f"];
    const col = i => { let k = i % COLS.length; if (i === N - 1 && N > 1 && k === 0) k = 1; return COLS[k]; };
    const pt = deg => { const r = (deg - 90) * Math.PI / 180; return [100 + R*Math.cos(r), 100 + R*Math.sin(r)]; };
    const fs = Math.max(6, Math.min(15, 150 / N));
    let slices = "";
    pool.forEach((name, i) => {
      const [x1,y1] = pt(i*A), [x2,y2] = pt((i+1)*A), fill = col(i), ink = fill === "#f2b632" ? "#1d2321" : "#fff";
      const shape = N === 1 ? `<circle cx="100" cy="100" r="${R}" fill="${fill}"/>` : `<path d="M100 100L${x1.toFixed(2)} ${y1.toFixed(2)}A${R} ${R} 0 ${A > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z" fill="${fill}" stroke="#fff" stroke-width=".8"/>`;
      const label = name.length > 14 ? name.slice(0, 13) + "…" : name;
      slices += shape + `<g transform="rotate(${(i+.5)*A - 90} 100 100)"><text x="${100 + R - 6}" y="100" dy=".35em" text-anchor="end" font-size="${fs}" font-weight="700" font-family="var(--body)" fill="${ink}">${esc(label)}</text></g>`;
    });
    el.innerHTML = `<div class="fill wheelbox">
        <div class="wheel">
          <svg class="rot" viewBox="0 0 200 200" style="transform:rotate(${d.rot || 0}deg)"><circle cx="100" cy="100" r="99" fill="#1d2321"/>${slices}</svg>
          <svg class="ptr" viewBox="0 0 20 24" aria-hidden="true"><path d="M2 2h16L10 22z" fill="#1d2321" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>
          <button class="spin" data-pick aria-label="Glücksrad drehen">Drehen</button>
        </div>
        <div class="winner" hidden><span></span></div>
      </div>
      <div class="bar opt">${classSelect(c)}<button class="b ${d.noRepeat ? "on" : ""}" data-nr>Ohne Wiederholung</button><button class="b" data-edit>Liste bearbeiten</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => api.rerender());
    const rot = $(".rot", el), win = $(".winner", el), wheel = $(".wheel", el);
    let spinning = false;
    function spin(){
      if (spinning) return;
      /* Beim Drehen und solange der Name steht, ist die Leiste unten weg (Pipo 1.12.) */
      el.classList.add("nmplay");
      if (!win.hidden){ d.autospin = true; save(); api.rerender(); return; } // Rad mit den übrigen Namen neu aufbauen, dann drehen
      spinning = true;
      const w = Math.floor(Math.random() * N), jitter = (Math.random() - .5) * A * .16; // Zeiger landet immer mitten auf einem Namen
      const target = ((-(w + .5) * A - jitter) % 360 + 360) % 360;
      const cur = d.rot || 0, base = ((cur % 360) + 360) % 360;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next = cur + (reduce ? 0 : 360 * (4 + Math.floor(Math.random()*3))) + ((target - base + 360) % 360);
      const ms = reduce ? 300 : 4600;
      rot.style.transition = `transform ${ms}ms cubic-bezier(.12,.7,.08,1)`;
      requestAnimationFrame(() => { rot.style.transform = `rotate(${next}deg)`; });
      setTimeout(() => {
        spinning = false; d.rot = next % 3600; d.last = pool[w];
        if (d.noRepeat) d.drawn.push(pool[w]);
        save(); $("span", win).textContent = pool[w]; win.hidden = false;
      }, ms + 60);
    }
    if (d.autospin){ d.autospin = false; save(); el.classList.add("nmplay"); setTimeout(spin, 30); }
    /* Antippen oder Wischen über das Rad dreht es ebenfalls */
    let start = null;
    wheel.addEventListener("pointerdown", e => { if (!e.target.closest(".spin")) start = [e.clientX, e.clientY]; });
    wheel.addEventListener("pointerup", e => { if (start){ start = null; spin(); } });
    /* Auf den Namen tippen = nochmals drehen; daneben tippen = Name weg, Leiste wieder da */
    win.onclick = e => { if (e.target.closest("span")) spin(); else { win.hidden = true; el.classList.remove("nmplay"); } };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("nr" in b.dataset){ d.noRepeat = !d.noRepeat; d.drawn = []; save(); api.rerender(); }
      else if ("edit" in b.dataset){ d.edit = true; save(); api.rerender(); }
      else if ("pick" in b.dataset) spin();
    };
  },
  settings: {
    tabs: [["gezogen","Gezogene Namen"]],
    render(tab, w){ const d = w.d, list = classes[curClass(d)] || [], drawn = d.drawn.filter(n => list.includes(n));
      return `<label class="tgl">Ohne Wiederholung <input type="checkbox" data-nnr ${d.noRepeat ? "checked" : ""}></label>
        <h3>Schon gezogen</h3>${!d.noRepeat ? `<p class="mini">Ist «Ohne Wiederholung» aus, kann jeder Name immer wieder kommen.</p>` : drawn.length
          ? `<p class="mini">Diese Namen kommen nicht mehr aufs Rad. Mit ✕ kommt ein Name zurück.</p><div class="nmdrawn">${drawn.map(n => `<button class="nmchip" data-back="${esc(n)}">${esc(n)}<span aria-hidden="true">✕</span></button>`).join("")}</div>
             <button class="b pdanger" data-allback style="margin-top:10px">Alle zurückholen</button>`
          : `<p class="mini">Noch niemand gezogen.</p>`}`; },
    bind(p, tab, w, L, again){ const d = w.d, up = () => { persist(); L.api.rerender(); again(); };
      const nr = p.querySelector("[data-nnr]"); if (nr) nr.onchange = () => { d.noRepeat = nr.checked; d.drawn = []; up(); };
      p.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { d.drawn = d.drawn.filter(n => n !== b.dataset.back); up(); });
      const all = p.querySelector("[data-allback]"); if (all) all.onclick = () => { d.drawn = []; up(); };
    }
  }};

const GRPCOL = ["#2f6b4f","#2d6a8f","#b45309","#7a2e5c","#0f766e","#c0566b","#5b5bd6","#8a7a4f"];
W.groups = { title:"Gruppen", w:520, h:360, init:{ cls:null, mode:"size", n:3, result:[] },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    const c = curClass(d);
    el.innerHTML = `<div class="bar opt" style="border-top:0;border-bottom:1px solid var(--line)">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button>
        <select class="inp md" aria-label="Art"><option value="size" ${d.mode === "size" ? "selected" : ""}>Personen pro Gruppe</option><option value="count" ${d.mode === "count" ? "selected" : ""}>Anzahl Gruppen</option></select>
        <input class="inp n" type="number" min="1" max="30" value="${d.n}" style="width:64px" aria-label="Zahl"></div>
      <div class="grps">${d.result.length ? d.result.map((g,i) => `<div class="grp" style="--gc:${GRPCOL[i % GRPCOL.length]}"><div class="grph"><span class="grpn">${i+1}</span><b>Gruppe ${i+1}</b><small>${g.length}</small></div><ul>${g.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("") : ""}</div>
      <div class="bar"><button class="b p" data-mix>Mischen</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => api.rerender());
    $("[data-edit]", el).onclick = () => { d.edit = true; save(); api.rerender(); };
    $(".md", el).onchange = e => { d.mode = e.target.value; save(); };
    $(".n", el).onchange = e => { d.n = Math.max(1, Math.min(30, +e.target.value || 1)); save(); };
    $("[data-mix]", el).onclick = () => {
      const a = (classes[c] || []).slice(); for (let i = a.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; }
      const k = d.mode === "size" ? Math.max(1, Math.round(a.length / d.n)) : Math.min(d.n, a.length || 1);
      d.result = Array.from({length:k}, () => []); a.forEach((x,i) => d.result[i%k].push(x)); save(); api.rerender();
    };
  }};

W.noise = { title:"Lärmmesser", w:300, h:380, init:{ limit:60, sens:5 },
  render(el, d, save){
    el.innerHTML = `<div class="meter"><div class="mtrack"><div class="mfill"></div><div class="mline"></div><div class="mface">Mikrofon aus</div></div>
      <div style="display:grid;gap:6px">
        <label class="mini">Grenze <input class="lim" type="range" min="10" max="95" value="${d.limit}" style="width:100%"></label>
        <label class="mini">Empfindlichkeit <input class="sen" type="range" min="1" max="10" value="${d.sens}" style="width:100%"></label>
      </div></div>
      <div class="bar"><button class="b p" data-go>Mikrofon starten</button></div>`;
    const fill = $(".mfill", el), line = $(".mline", el), face = $(".mface", el), go = $("[data-go]", el);
    let stream, ac, raf, over = 0, lastOver = 0, smooth = 0;
    const setLine = () => line.style.bottom = d.limit + "%"; setLine();
    $(".lim", el).oninput = e => { d.limit = +e.target.value; setLine(); save(); };
    $(".sen", el).oninput = e => { d.sens = +e.target.value; save(); };
    const meter = $(".meter", el);
    const msg = t => { face.classList.add("msg"); face.textContent = t; };
    msg("Mikrofon aus");
    function stop(){ cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); ac?.close?.(); stream = ac = null;
      meter.classList.remove("on"); go.textContent = "Mikrofon starten"; msg("Mikrofon aus"); fill.style.height = 0; }
    go.onclick = async () => {
      if (stream){ stop(); return; }
      if (!navigator.mediaDevices?.getUserMedia){ msg("Dieser Browser kann das Mikrofon nicht verwenden."); return; }
      msg("Bitte den Zugriff aufs Mikrofon erlauben …");
      try{ stream = await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:false, noiseSuppression:false, autoGainControl:false } }); }
      catch(err){ stream = null;
        msg(err.name === "NotFoundError" ? "Kein Mikrofon gefunden. Bitte eines anschliessen."
          : err.name === "NotReadableError" ? "Das Mikrofon wird gerade von einem anderen Programm verwendet."
          : "Das Mikrofon ist blockiert. Erlaube es im Browser über das Schloss neben der Adresse und lade die Seite neu. Am Mac zusätzlich: Systemeinstellungen › Datenschutz › Mikrofon.");
        return; }
      try{
        ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") await ac.resume();
        meter.classList.add("on"); face.classList.remove("msg");
        const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize); go.textContent = "Mikrofon stoppen";
        const loop = () => {
          an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v*v;
          const lvl = Math.min(100, Math.sqrt(s/buf.length) * 60 * d.sens * 4);
          smooth = smooth*.85 + lvl*.15;
          fill.style.height = smooth + "%";
          const st = smooth > d.limit ? "stop" : smooth > d.limit*.7 ? "wait" : "go";
          fill.style.background = `var(--${st})`;
          face.textContent = st === "stop" ? "Zu laut!" : st === "wait" ? "Etwas leiser" : "Gut so";
          
          raf = requestAnimationFrame(loop);
        }; loop();
      }catch(err){ stop(); msg("Das Mikrofon konnte nicht gestartet werden."); }
    };
    return stop;
  }};

W.light = { title:"Ampel", w:220, h:420, init:{ on:"g" },
  render(el, d, save){
    el.innerHTML = `<div class="fill"><div class="amp">${["r","y","g"].map(k => `<button class="${k} ${d.on === k ? "on" : ""}" data-k="${k}" aria-label="${{r:"Rot",y:"Gelb",g:"Grün"}[k]}"></button>`).join("")}</div></div>`;
    el.onclick = e => { const b = e.target.closest("[data-k]"); if (!b) return; d.on = d.on === b.dataset.k ? "" : b.dataset.k; save();
      el.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("on", x.dataset.k === d.on)); };
  }};

const P = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="currentColor"><circle cx="0" cy="-9" r="5"/><path d="M-8 9Q-8-2 0-2Q8-2 8 9Z"/></g>`;
const SYMBOLS = {
  einzel:{ l:"Einzelarbeit", s:P(28,22,1.4) },
  partner:{ l:"Partnerarbeit", s:P(18,22,1.25)+P(38,22,1.25) },
  gruppe:{ l:"Gruppenarbeit", s:P(14,15,.9)+P(42,15,.9)+P(14,32,.9)+P(42,32,.9)+'<rect x="22" y="17" width="12" height="12" rx="2" fill="currentColor" opacity=".35"/>' },
  plenum:{ l:"Plenum", s:'<rect x="4" y="2" width="48" height="10" rx="2" fill="currentColor" opacity=".35"/>'+P(10,30,.7)+P(22,30,.7)+P(34,30,.7)+P(46,30,.7) },
  still:{ l:"Stille", s:P(22,22,1.4)+'<text x="36" y="16" font-size="11" font-family="monospace" font-weight="700" fill="currentColor">zZ</text>' },
  fluestern:{ l:"Flüstern", s:P(16,22,1.2)+P(40,22,1.2)+'<path d="M24 12q4-3 8 0" stroke="currentColor" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>' },
  melden:{ l:"Aufstrecken", s:'<g fill="currentColor"><circle cx="24" cy="14" r="5"/><path d="M16 36Q16 22 24 22Q32 22 32 36Z"/><rect x="32" y="2" width="4" height="22" rx="2" transform="rotate(10 34 22)"/></g>' },
  aufraeumen:{ l:"Aufräumen", s:'<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 34h32M16 34l3-18h18l3 18"/><path d="M24 16V8h8v8"/></g>' },
  pause:{ l:"Pause", s:'<rect x="16" y="6" width="9" height="28" rx="2" fill="currentColor"/><rect x="31" y="6" width="9" height="28" rx="2" fill="currentColor"/>' },
  pruefung:{ l:"Prüfung", s:P(20,24,1.2)+'<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M32 8h16v22H32z"/><path d="M35 14h10M35 19h10M35 24h7" stroke-width="1.5"/></g>' },
  kreis:{ l:"Kreis", s:Array.from({length:8},(_,i)=>P(28+15*Math.cos(i*Math.PI/4),21+13*Math.sin(i*Math.PI/4),.55)).join("") }
};
W.symbol = { title:"Arbeitsform", w:360, h:340, init:{ k:"einzel" },
  render(el, d, save, api){
    const s = SYMBOLS[d.k] || SYMBOLS.einzel, SC = { einzel:"#2f74d0", partner:"#0d9488", gruppe:"#ea6a2a", plenum:"#4f46e5", still:"#475569", fluestern:"#c026d3", melden:"#d4a106", aufraeumen:"#16a34a", pause:"#e11d48", kreis:"#9333ea", pruefung:"#b45309" };
    el.style.setProperty("--sc", SC[d.k] || "var(--basil)");
    const k0 = SYMBOLS[d.k] ? d.k : "einzel";
    el.innerHTML = `<div class="fill sym"><div><img class="symimg" src="arbeitsform/${k0}.svg" alt="" draggable="false"><div class="huge" style="font-size:clamp(1rem,13cqmin,6rem)">${s.l}</div></div></div>
      <div class="symgrid opt bar">${Object.entries(SYMBOLS).map(([k,v]) => `<button data-k="${k}" class="${k === d.k ? "on" : ""}"><img src="arbeitsform/${k}.svg" alt="" draggable="false">${v.l}</button>`).join("")}</div>`;
    el.onclick = e => { const b = e.target.closest("[data-k]"); if (b){ d.k = b.dataset.k; save(); api.rerender(); } };
  }};

/* ---------- Countdown bis zu einem Datum (z. B. Ferien) ---------- */
W.countdown = { title:"Countdown", w:380, h:300, init:{ label:"", date:"", edit:true },
  render(el, d, save, api){
    if (d.edit || !d.date){
      const chDate = iso => iso ? iso.split("-").reverse().join(".") : "";
      el.innerHTML = `<div class="col"><label class="mini">Wofür?<input class="inp lb" value="${esc(d.label)}" placeholder="z. B. Weihnachtsferien" aria-label="Wofür"></label>
        <label class="mini">Datum<span class="cdrow"><input class="inp dt" type="text" inputmode="numeric" autocomplete="off" value="${chDate(d.date)}" placeholder="TT.MM.JJJJ" aria-label="Datum, zum Beispiel 24.12.2026">
          <button class="b cdcal" type="button" data-cal aria-label="Kalender öffnen" title="Kalender öffnen">${svg("calendar")}</button><input class="cdpick" type="date" tabindex="-1" aria-hidden="true"></span></label>
        <div class="mini cderr" hidden>Bitte ein Datum wie 24.12.2026 eingeben.</div></div>
        <div class="bar"><button class="b p" data-ok>Fertig</button></div>`;
      const inp = $(".dt", el), pick = $(".cdpick", el), err = $(".cderr", el);
      /* Eingabe lesen: 24.12.2026, 24.12.26, 24.12. oder 24/12/2026 (ohne Jahr: nächstes Mal) */
      const parse = v => { const m = v.trim().match(/^(\d{1,2})\D+(\d{1,2})(?:\D+(\d{2,4}))?\D*$/); if (!m) return "";
        const now = new Date(); let y = m[3] ? +m[3] : now.getFullYear(); if (y < 100) y += 2000;
        const mo = +m[2], da = +m[1], x = new Date(y, mo - 1, da);
        if (x.getMonth() !== mo - 1 || x.getDate() !== da) return "";
        if (!m[3]){ const t0 = new Date(now); t0.setHours(0,0,0,0); if (x < t0) x.setFullYear(y + 1); }
        return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
      const ok = () => { const dt = parse(inp.value); if (!dt){ err.hidden = false; inp.focus(); return; }
        d.label = $(".lb", el).value.trim(); d.date = dt; d.edit = false; save(); api.rerender(); };
      $("[data-ok]", el).onclick = ok;
      inp.onkeydown = e => { if (e.key === "Enter") ok(); };
      inp.oninput = () => { err.hidden = true; };
      $(".lb", el).onkeydown = e => { if (e.key === "Enter") inp.focus(); };
      $("[data-cal]", el).onclick = () => { pick.value = parse(inp.value); try{ pick.showPicker(); }catch(e){ pick.focus(); pick.click(); } };
      pick.onchange = () => { if (pick.value){ inp.value = chDate(pick.value); err.hidden = true; } };
      return;
    }
    let t;
    const draw = () => {
      const now = new Date(), end = new Date(d.date + "T00:00:00"), t0 = new Date(now); t0.setHours(0,0,0,0);
      const days = Math.round((end - t0) / 864e5);
      let wd = 0; for (let x = new Date(t0); x < end; x.setDate(x.getDate()+1)) if (x.getDay() % 6) wd++;
      $(".cd", el).innerHTML = days > 0 ? `<div class="huge cdn">${days}</div><div class="cdl">${days === 1 ? "Tag" : "Tage"}${d.label ? " bis " + esc(d.label) : ""}</div><div class="mini">davon ${wd} Schultag${wd === 1 ? "" : "e"}</div>`
        : days === 0 ? `<div class="huge cdn">Heute!</div><div class="cdl">${esc(d.label)}</div>` : `<div class="cdl">${esc(d.label) || "Datum"} ist vorbei.</div>`;
    };
    el.innerHTML = `<div class="fill cd"></div><div class="bar opt"><button class="b" data-ed>Bearbeiten</button></div>`;
    $("[data-ed]", el).onclick = () => { d.edit = true; save(); api.rerender(); };
    draw(); t = setInterval(draw, 60000); return () => clearInterval(t);
  }};

/* ---------- Reihenfolge: wer ist dran, merkt sich, wer schon dran war ---------- */
W.order = { title:"Reihenfolge", w:380, h:480, init:{ cls:null, list:[], done:[] },
  render(el, d, save, api){
    if (d.edit){ classEditor(el, d, save, api); return; }
    const c = curClass(d), names = classes[c] || [];
    if (d.list.length !== names.length || d.list.some(n => !names.includes(n))){ d.list = names.slice(); d.done = d.done.filter(n => names.includes(n)); }
    const next = d.list.find(n => !d.done.includes(n));
    el.innerHTML = `<div class="bar opt" style="border-top:0;border-bottom:1px solid var(--line)">${classSelect(c)}<button class="b" data-edit>Liste bearbeiten</button></div>
      <div class="ordnow">${next ? `<span class="mini">Jetzt dran</span><b>${esc(next)}</b>` : names.length ? `<b>Alle waren dran</b>` : `<span class="mini">Noch keine Namen</span>`}</div>
      <ol class="ordl">${d.list.map(n => `<li class="${d.done.includes(n) ? "dn" : n === next ? "nx" : ""}"><button data-n="${esc(n)}">${esc(n)}</button></li>`).join("")}</ol>
      <div class="bar"><button class="b p" data-go ${next ? "" : "disabled"}>Weiter</button><button class="b" data-mix>Mischen</button><button class="b" data-reset>Von vorn</button></div>`;
    handleClassSelect($(".cls", el), d, save, () => { d.list = []; d.done = []; api.rerender(); });
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("edit" in b.dataset){ d.edit = true; }
      else if ("go" in b.dataset && next) d.done.push(next);
      else if ("mix" in b.dataset){ const a = d.list.slice(); for (let i = a.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } d.list = a; d.done = []; }
      else if ("reset" in b.dataset) d.done = [];
      else if (b.dataset.n){ const n = b.dataset.n; d.done = d.done.includes(n) ? d.done.filter(x => x !== n) : [...d.done, n]; }
      else return;
      save(); api.rerender(); };
  }};

/* ---------- Hausaufgaben für die Woche ---------- */
const WDAYS = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag"];
W.homework = { title:"Hausaufgaben", w:620, h:380, init:{ days:["","","","",""] },
  render(el, d, save){
    const today = (new Date().getDay() + 6) % 7;
    el.innerHTML = `<div class="hwk">${WDAYS.map((n,i) => `<div class="hwd ${i === today ? "td" : ""}"><b>${n}</b><div class="hwt" contenteditable="true" data-i="${i}" aria-label="Hausaufgaben ${n}"></div></div>`).join("")}</div>
      <div class="bar opt"><button class="b" data-clr>Woche leeren</button></div>`;
    el.querySelectorAll(".hwt").forEach(t => { t.innerText = d.days[+t.dataset.i] || ""; t.oninput = () => { d.days[+t.dataset.i] = t.innerText; save(); }; });
    $("[data-clr]", el).onclick = e => { const b = e.currentTarget;
      if (b.dataset.armed){ d.days = ["","","","",""]; save(); el.querySelectorAll(".hwt").forEach(t => t.innerText = ""); delete b.dataset.armed; b.textContent = "Woche leeren"; }
      else { b.dataset.armed = 1; b.textContent = "Wirklich leeren?"; setTimeout(() => { if (b.isConnected){ delete b.dataset.armed; b.textContent = "Woche leeren"; } }, 3000); } };
  }};

/* ---------- Übersetzen: Deutsch → Englisch (UK) und Französisch, kostenlos über MyMemory ---------- */
const LANGS = { en:["en-GB","Englisch (UK)","EN"], fr:["fr-FR","Französisch","FR"] };
async function translateText(text, to){
  const parts = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [text], chunks = []; let c = "";
  for (const p of parts){ if ((c + p).length > 450 && c){ chunks.push(c); c = ""; } c += p; } if (c) chunks.push(c);
  const out = [];
  for (const ch of chunks){
    if (!ch.trim()){ out.push(ch); continue; }
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(ch.trim())}&langpair=de|${to}`);
    if (!r.ok) throw new Error("http");
    const j = await r.json();
    if (j.responseStatus != 200 || !j.responseData?.translatedText || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(j.responseData.translatedText)) throw new Error("api");
    const t = document.createElement("textarea"); t.innerHTML = j.responseData.translatedText;
    out.push(t.value + (/\s$/.test(ch) ? (ch.match(/\s+$/)[0]) : ""));
  }
  return out.join("");
}
W.translate = { title:"Übersetzen", w:620, h:400, init:{ src:"", show:"both", en:"", fr:"", done:"", size:22 },
  render(el, d, save){
    const cols = d.show === "both" ? ["en","fr"] : [d.show];
    el.innerHTML = `<div class="tr3"><div class="trc"><b>Deutsch</b><textarea class="trin" placeholder="Text auf Deutsch eingeben" aria-label="Text auf Deutsch" style="font-size:${d.size}px">${esc(d.src)}</textarea></div>
      ${cols.map(k => `<div class="trc trout"><b>${LANGS[k][1]}</b><div class="trt" data-l="${k}" style="font-size:${d.size}px">${esc(d[k])}</div></div>`).join("")}</div>
      <p class="trmsg" aria-live="polite"></p>
      <div class="bar"><button class="b p" data-go>Übersetzen</button>
        <button class="b ${d.show === "en" ? "on" : ""}" data-sh="en">EN</button><button class="b ${d.show === "fr" ? "on" : ""}" data-sh="fr">FR</button><button class="b ${d.show === "both" ? "on" : ""}" data-sh="both">Beide</button>
        <button class="b" data-s="-2" aria-label="Kleiner">A−</button><button class="b" data-s="2" aria-label="Grösser">A+</button></div>`;
    const inp = $(".trin", el), msg = $(".trmsg", el);
    inp.oninput = () => { d.src = inp.value; save(); };
    async function go(){
      const text = inp.value.trim(); if (!text){ inp.focus(); return; }
      if (text.length > 2000){ msg.textContent = "Der Text ist zu lang. Bitte höchstens 2000 Zeichen."; return; }
      msg.textContent = "Wird übersetzt …";
      try{
        for (const k of ["en","fr"]){ d[k] = await translateText(text, LANGS[k][0]); const t = el.querySelector(`.trt[data-l="${k}"]`); if (t) t.textContent = d[k]; }
        d.done = text; save(); msg.textContent = "";
      }catch(e){ msg.textContent = navigator.onLine === false ? "Keine Internetverbindung. Übersetzen geht nur online." : "Die Übersetzung hat gerade nicht geklappt. Bitte später nochmals versuchen."; }
    }
    inp.onkeydown = e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); go(); } };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("go" in b.dataset) go();
      else if (b.dataset.sh){ d.show = b.dataset.sh; save(); W.translate.render(el, d, save); }
      else if (b.dataset.s){ d.size = Math.max(12, Math.min(72, d.size + +b.dataset.s)); save(); el.querySelectorAll(".trin,.trt").forEach(x => x.style.fontSize = d.size + "px"); } };
  }};

const NOTE_COLORS = ["#ffffff","#fff6c7","#ffe0e6","#dff3e6","#dceafe"];
const FONTS = [["body","Standard","var(--body)"],["display","Titel","var(--display)"],["andika","Schulschrift","Andika,var(--body)"],["caveat","Handschrift","Caveat,cursive"],["serif","Serif","Georgia,serif"],["mono","Mono","var(--mono)"]];
W.text = { title:"Text", w:420, h:220, init:{ html:"", size:28, bg:"#ffffff", font:"body", align:"left" },
  render(el, d, save){
    el.innerHTML = `<div class="note" contenteditable="true" data-ph="Text eingeben …"></div>`;
    const n = $(".note", el), win = el.closest(".w"); n.innerHTML = cleanHTML(d.html);
    const look = () => { if (win && !win.classList.contains("themed")) win.style.setProperty("--card", d.bg);
      n.style.fontSize = d.size + "px"; n.style.fontFamily = (FONTS.find(f => f[0] === d.font) || FONTS[0])[2]; n.style.textAlign = d.align;
      n.classList.toggle("empty", !n.textContent.trim() && !n.querySelector("li,img")); };
    look(); if (win){ win._look = look; win._note = n; }
    n.oninput = () => { d.html = n.innerHTML; look(); save(); };
  }};
/* Formatleiste für das Text-Werkzeug (erscheint über dem gewählten Textfenster) */
const TB = (k, ic, t) => `<button data-tf="${k}" title="${t}" aria-label="${t}">${svg(ic)}</button>`;
function textBar(L){
  const d = L.w.d;
  return `<span class="wmove" data-wmove title="Verschieben" aria-label="Verschieben">${svg("move")}</span>` + TB("undo","undo","Rückgängig") + TB("redo","redo","Wiederholen") + `<i class="sep"></i>` +
    `<select class="tfont" aria-label="Schriftart">${FONTS.map(f => `<option value="${f[0]}" ${f[0] === d.font ? "selected" : ""} style="font-family:${f[2]}">${f[1]}</option>`).join("")}</select>` +
    `<input class="tsize" type="number" min="8" max="200" value="${d.size}" aria-label="Schriftgrösse" title="Schriftgrösse">` + `<i class="sep"></i>` +
    TB("bold","bold","Fett") + TB("italic","italic","Kursiv") + TB("sup","sup","Hochgestellt") + TB("align","al_" + d.align,"Ausrichtung") + TB("list","ulist","Liste") + TB("link","link","Link") +
    `<label class="tcl" title="Schriftfarbe">${svg("fcolor")}<input type="color" data-tc="foreColor" value="#1d2321" aria-label="Schriftfarbe"></label>` +
    `<label class="tcl" title="Markieren">${svg("hilite")}<input type="color" data-tc="hiliteColor" value="#fde68a" aria-label="Markierfarbe"></label>` +
    TB("fit","shrink","Grösse an Text anpassen") + `<i class="sep"></i>` +
    `<span class="tlang" role="group" aria-label="Sprache">${[["de","DE"],["en","EN"],["fr","FR"]].map(([k,t]) => `<button data-tl="${k}" class="${(d.lang || "de") === k ? "on" : ""}" title="${{de:"Original auf Deutsch",en:"Auf Englisch (UK) übersetzen",fr:"Auf Französisch übersetzen"}[k]}">${t}</button>`).join("")}</span><i class="sep"></i>`;
}
let tRange = null;
document.addEventListener("selectionchange", () => { const L = activeW(); if (!L || L.w.type !== "text") return; const sel = getSelection();
  if (sel.rangeCount && L.el._note?.contains(sel.getRangeAt(0).commonAncestorContainer)) tRange = sel.getRangeAt(0).cloneRange(); });
function tRestore(L){ const n = L.el._note; n.focus(); const sel = getSelection();
  if (tRange && n.contains(tRange.commonAncestorContainer)){ sel.removeAllRanges(); sel.addRange(tRange); return true; } return false; }
function tCmd(L, cmd, val){ const n = L.el._note; if (!tRestore(L) || getSelection().isCollapsed && !["undo","redo","insertUnorderedList"].includes(cmd)) { if (!["undo","redo","insertUnorderedList"].includes(cmd)) document.execCommand("selectAll"); }
  document.execCommand("styleWithCSS", false, cmd === "hiliteColor"); document.execCommand(cmd, false, val); L.w.d.html = n.innerHTML; L.el._look(); persist(); }
function textBarEvents(b, L){
  const d = L.w.d;
  b.querySelectorAll("[data-tf]").forEach(x => x.onmousedown = e => e.preventDefault());
  b.onclick = e => { const x = e.target.closest("[data-tf]"); if (!x) return; const k = x.dataset.tf;
    if (k === "undo" || k === "redo") tCmd(L, k);
    else if (k === "bold" || k === "italic") tCmd(L, k);
    else if (k === "sup") tCmd(L, "superscript");
    else if (k === "list") tCmd(L, "insertUnorderedList");
    else if (k === "align"){ d.align = { left:"center", center:"right", right:"left" }[d.align] || "left"; L.el._look(); persist(); x.innerHTML = svg("al_" + d.align); }
    else if (k === "link"){ const had = tRestore(L); const u = prompt("Link-Adresse", "https://"); if (u && /^https?:\/\/\S+$/.test(u)){ tRestore(L); if (getSelection().isCollapsed) document.execCommand("insertText", false, u); else document.execCommand("createLink", false, u); d.html = L.el._note.innerHTML; persist(); } }
    else if (k === "fit"){ const n = L.el._note, w = L.w; const need = n.scrollHeight + 16; const r = document.createRange(); r.selectNodeContents(n); const tw = Math.ceil(r.getBoundingClientRect().width) + 40;
      w.h = Math.max(80, need); w.w = Math.max(160, Math.min(w.w, tw)); clamp(w); place(w, L.el); persist(); }
  };
  b.querySelectorAll("[data-tl]").forEach(x => x.onclick = async () => {
    const k = x.dataset.tl, n = L.el._note, cur0 = d.lang || "de"; if (k === cur0) return;
    const mark = () => b.querySelectorAll("[data-tl]").forEach(y => y.classList.toggle("on", y.dataset.tl === (d.lang || "de")));
    if (k === "de"){ if (d.orig != null){ n.innerHTML = cleanHTML(d.orig); d.html = n.innerHTML; } d.orig = null; d.lang = "de"; L.el._look(); persist(); mark(); return; }
    if (cur0 === "de") d.orig = n.innerHTML;
    const tmp = document.createElement("div"); tmp.innerHTML = cleanHTML(d.orig); const text = tmp.innerText.trim() || (n.innerText || "").trim();
    if (!text) return;
    x.classList.add("busy");
    try{ const out = await translateText(text, LANGS[k][0]); n.innerText = out; d.html = n.innerHTML; d.lang = k; L.el._look(); persist(); mark(); }
    catch(e){ x.classList.remove("busy"); x.title = "Die Übersetzung hat gerade nicht geklappt. Bitte später nochmals versuchen."; x.classList.add("err"); setTimeout(() => x.classList.remove("err"), 2500); if (cur0 === "de") d.orig = null; return; }
    x.classList.remove("busy");
  });
  b.querySelectorAll("[data-tc]").forEach(i => { i.oninput = () => tCmd(L, i.dataset.tc, i.value); });
  const fs = b.querySelector(".tfont"); fs.onchange = () => { d.font = fs.value; L.el._look(); persist(); };
  const sz = b.querySelector(".tsize"); sz.oninput = () => { const v = +sz.value; if (v >= 8 && v <= 200){ d.size = v; L.el._look(); persist(); } };
  sz.onkeydown = e => { if (e.key === "Enter") sz.blur(); };
  const mv = b.querySelector("[data-wmove]"); mv.onpointerdown = e => { e.preventDefault(); const sx = e.clientX, sy = e.clientY, s0 = { x:L.w.x, y:L.w.y }; mv.setPointerCapture(e.pointerId);
    const m = ev => { if (L.w.locked) return; L.w.x = s0.x + (ev.clientX - sx) / VZ; L.w.y = s0.y + (ev.clientY - sy) / VZ; clamp(L.w); place(L.w, L.el); };
    const u = () => { mv.removeEventListener("pointermove", m); mv.removeEventListener("pointerup", u); persist(); }; mv.addEventListener("pointermove", m); mv.addEventListener("pointerup", u); };
}

W.draw = { title:"Zeichnen", w:520, h:400, init:{ img:"", color:"#1d2321", size:4 },
  render(el, d, save){
    const cols = ["#1d2321","#d2443a","#2f6b4f","#2563eb","#e8a317","#7a2e5c"];
    el.innerHTML = `<canvas class="draw"></canvas><div class="bar opt"><span class="swatches">${cols.map(c => `<button data-c="${c}" style="background:${c}" aria-label="Farbe"></button>`).join("")}</span>
      <button class="b" data-w="3">Fein</button><button class="b" data-w="8">Dick</button><button class="b" data-er>Radierer</button><button class="b" data-clr>Leeren</button></div>`;
    const cv = $("canvas", el), cx = cv.getContext("2d"); let drawing = false, last, erase = false;
    function fit(){
      const r = { width: cv.offsetWidth, height: cv.offsetHeight }, dpr = devicePixelRatio || 1;
      const snap = cv.width ? cv.toDataURL() : d.img;
      cv.width = Math.max(1, r.width*dpr); cv.height = Math.max(1, r.height*dpr); cx.setTransform(dpr,0,0,dpr,0,0);
      if (snap){ const im = new Image(); im.onload = () => cx.drawImage(im, 0, 0, r.width, r.height); im.src = snap; }
    }
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / VZ, (e.clientY - r.top) / VZ]; };
    cv.onpointerdown = e => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); e.stopPropagation(); };
    cv.onpointermove = e => { if (!drawing) return; const p = pos(e);
      cx.globalCompositeOperation = erase ? "destination-out" : "source-over";
      cx.strokeStyle = d.color; cx.lineWidth = erase ? 24 : d.size; cx.lineCap = cx.lineJoin = "round";
      cx.beginPath(); cx.moveTo(...last); cx.lineTo(...p); cx.stroke(); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { if (drawing){ drawing = false; d.img = cv.toDataURL(); save(); } };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c){ d.color = b.dataset.c; erase = false; }
      else if (b.dataset.w){ d.size = +b.dataset.w; erase = false; }
      else if ("er" in b.dataset) erase = true;
      else if ("clr" in b.dataset){ cx.clearRect(0,0,cv.width,cv.height); d.img = ""; }
      save(); };
    return () => ro.disconnect();
  }};

W.qr = { title:"QR-Code", w:320, h:380, init:{ text:"" },
  render(el, d, save){
    el.innerHTML = `<div class="fill qr"></div><div class="bar"><input class="inp" style="flex:1" value="${esc(d.text)}" aria-label="Link oder Text" placeholder="Link oder Text"></div>`;
    const out = $(".qr", el), inp = $("input", el);
    function draw(){
      if (!d.text.trim()){ out.innerHTML = ""; return; }
      try{
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
        const q = qrcode(0, "M"); q.addData(d.text); q.make();
        const n = q.getModuleCount(), m = 2; let p = "";
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r,c)) p += `M${c+m} ${r+m}h1v1h-1z`;
        out.innerHTML = `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" shape-rendering="crispEdges"><path d="${p}" fill="#000"/></svg>`;
      }catch(e){ out.innerHTML = `<p class="mini">Text ist zu lang für einen QR-Code.</p>`; }
    }
    inp.oninput = () => { d.text = inp.value; save(); draw(); }; draw();
  }};

const PIPS = {1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
W.dice = { title:"Würfel", w:360, h:260, init:{ n:1, v:[1] },
  render(el, d, save, api){
    el.innerHTML = `<div class="fill"><div class="dice">${d.v.slice(0,d.n).map(v => `<svg class="die" viewBox="0 0 100 100" aria-label="${v}"><rect x="3" y="3" width="94" height="94" rx="18" class="dbg"/>${PIPS[v].map(p => `<circle cx="${22 + ((p - 1) % 3) * 28}" cy="${22 + Math.floor((p - 1) / 3) * 28}" r="9.5"/>`).join("")}</svg>`).join("")}</div></div>
      <div class="bar"><button class="b p" data-roll>Würfeln</button><button class="b" data-n="-1" aria-label="Weniger Würfel">−</button><span class="mini" style="align-self:center">${d.n}</span><button class="b" data-n="1" aria-label="Mehr Würfel">+</button></div>`;
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.n){ d.n = Math.max(1, Math.min(3, d.n + +b.dataset.n)); while (d.v.length < d.n) d.v.push(1); save(); api.rerender(); }
      else { d.v = Array.from({length:3}, () => 1 + Math.floor(Math.random()*6)); save(); api.rerender(); el.querySelectorAll(".die").forEach(x => x.classList.add("roll")); }
    };
  }};

/* ---------- Hundertertafel: Zahlen 1–100 antippen und farbig markieren ---------- */
const H100 = ["#f2b632","#2f74d0","#e5484d","#16a34a"];
W.h100 = { title:"Hundertertafel", w:520, h:560, init:{ m:{}, col:0, hide:false },
  render(el, d, save, api){
    const cell = n => { const c = d.m[n]; return `<button class="h1c${c != null ? " on" : ""}" data-n="${n}" style="${c != null ? "--hc:" + H100[c] : ""}">${d.hide && c == null ? "" : n}</button>`; };
    el.innerHTML = `<div class="h1g">${Array.from({ length:100 }, (_, i) => cell(i + 1)).join("")}</div>
      <div class="bar opt">${H100.map((c, i) => `<button class="h1p${d.col === i ? " on" : ""}" data-col="${i}" style="--hc:${c}" aria-label="Farbe ${i + 1}"></button>`).join("")}
        <button class="b${d.hide ? " on" : ""}" data-hide>${d.hide ? "Zahlen aufdecken" : "Zahlen verdecken"}</button><button class="b" data-clr>Leeren</button></div>`;
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.n){ const n = b.dataset.n; if (d.m[n] === d.col) delete d.m[n]; else d.m[n] = d.col; save();
        b.outerHTML = cell(+n); return; }
      if (b.dataset.col) d.col = +b.dataset.col;
      else if ("hide" in b.dataset) d.hide = !d.hide;
      else if ("clr" in b.dataset) d.m = {};
      else return;
      save(); api.rerender(); };
  }};

/* ---------- Stellenwerttafel: Plättchen legen, bündeln und entbündeln ---------- */
const STW = [["M","Millionen",1e6,"#7c3aed"],["HT","Hunderttausender",1e5,"#db2777"],["ZT","Zehntausender",1e4,"#ea6a2a"],["T","Tausender",1e3,"#d4a106"],
  ["H","Hunderter",100,"#16a34a"],["Z","Zehner",10,"#2f74d0"],["E","Einer",1,"#e5484d"],["z","Zehntel",.1,"#0d9488"],["h","Hundertstel",.01,"#64748b"]];
W.place = { title:"Stellenwerttafel", w:620, h:440, init:{ big:"T", dec:0, n:{}, hide:false },
  render(el, d, save, api){
    const i0 = STW.findIndex(c => c[0] === d.big), i1 = 6 + (d.dec || 0), cols = STW.slice(Math.max(0, i0), i1 + 1);
    const val = cols.reduce((a, c) => a + (d.n[c[0]] || 0) * c[2], 0);
    const shown = (+val.toFixed(2)).toLocaleString("de-CH", { minimumFractionDigits: d.dec || 0, maximumFractionDigits: 2 });
    el.innerHTML = `<div class="pvnum${d.hide ? " hid" : ""}">${d.hide ? "?" : shown}</div>
      <div class="pvg" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">${cols.map((c, j) => { const k = c[0], n = d.n[k] || 0;
        return `<div class="pvc${k === "E" && d.dec ? " comma" : ""}" style="--pc:${c[3]}">
          <div class="pvh" title="${c[1]}">${k}</div>
          <div class="pvb" data-add="${k}">${Array.from({ length:n }, (_, t) => `<i data-rm="${k}" title="Plättchen wegnehmen"></i>`).join("")}</div>
          <div class="pvn">${n}</div>
          <div class="pvx"><button data-pm="${k}" aria-label="${c[1]} weniger" ${n ? "" : "disabled"}>−</button><button data-pp="${k}" aria-label="${c[1]} mehr">+</button></div>
          <div class="pvx2">${j > 0 && n >= 10 ? `<button class="pvbd" data-bund="${k}" title="10 ${c[1]} zu 1 ${cols[j - 1][1].replace(/n$/, "")} bündeln">Bündeln</button>` : ""}${j < cols.length - 1 && n > 0 ? `<button class="pvbd" data-ent="${k}" title="1 ${c[1].replace(/n$/, "")} in 10 ${cols[j + 1][1]} tauschen">Entbündeln</button>` : ""}</div>
        </div>`; }).join("")}</div>
      <div class="bar opt"><label class="mini">Bis <select class="inp" data-big>${STW.slice(0, 5).map(c => `<option value="${c[0]}" ${c[0] === d.big ? "selected" : ""}>${c[1]}</option>`).join("")}</select></label>
        <label class="mini">Kommastellen <select class="inp" data-dec>${[0,1,2].map(x => `<option ${x === (d.dec || 0) ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <button class="b${d.hide ? " on" : ""}" data-hide>${d.hide ? "Zahl aufdecken" : "Zahl verdecken"}</button><button class="b" data-clr>Leeren</button></div>`;
    const keys = cols.map(c => c[0]);
    const chg = (k, by) => { d.n[k] = Math.max(0, Math.min(99, (d.n[k] || 0) + by)); };
    el.onclick = e => { const t = e.target.closest("[data-rm],[data-pm],[data-pp],[data-bund],[data-ent],[data-hide],[data-clr],[data-add]"); if (!t) return;
      const ds = t.dataset;
      if (ds.rm) chg(ds.rm, -1);
      else if (ds.pm) chg(ds.pm, -1);
      else if (ds.pp || ds.add) chg(ds.pp || ds.add, 1);
      else if (ds.bund){ const j = keys.indexOf(ds.bund); chg(ds.bund, -10); chg(keys[j - 1], 1); }
      else if (ds.ent){ const j = keys.indexOf(ds.ent); chg(ds.ent, -1); chg(keys[j + 1], 10); }
      else if ("hide" in ds) d.hide = !d.hide;
      else if ("clr" in ds) d.n = {};
      save(); api.rerender(); };
    $("[data-big]", el).onchange = e => { d.big = e.target.value; save(); api.rerender(); };
    $("[data-dec]", el).onchange = e => { d.dec = +e.target.value; save(); api.rerender(); };
    /* Viele Plättchen: so weit verkleinern, dass alle in die Spalte passen */
    const fit = () => el.querySelectorAll(".pvb").forEach(b => { const n = b.children.length; if (!n){ b.style.removeProperty("--pz"); return; }
      const cs = getComputedStyle(b), W0 = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H0 = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      let z = Math.min(30, W0 / 2.3);
      for (; z > 4; z -= .5){ const g = Math.max(1, z * .14), per = Math.max(1, Math.floor((W0 + g) / (z + g))); if (Math.ceil(n / per) * (z + g) - g <= H0) break; }
      b.style.setProperty("--pz", z + "px"); b.style.gap = Math.max(1, z * .14) + "px"; });
    requestAnimationFrame(fit);
    const ro = new ResizeObserver(() => fit()); ro.observe(el);
    return () => ro.disconnect();
  }};

/* ---------- Lernuhr: Zeiger von Hand stellen ---------- */
W.lclock = { title:"Lernuhr", w:420, h:500, init:{ t:0, dig:false, mins:false, snap:1 },
  render(el, d, save, api){
    const P = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)];
    let face = `<circle cx="100" cy="100" r="96" class="lcf"/>`;
    for (let i = 0; i < 60; i++){ const big = i % 5 === 0, [x1, y1] = P(i * 6, big ? 80 : 86), [x2, y2] = P(i * 6, 91);
      face += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${big ? "lct5" : "lct"}"/>`; }
    for (let h = 1; h <= 12; h++){ const [x, y] = P(h * 30, 67); face += `<text x="${x}" y="${y + 6}" class="lcn">${h}</text>`; }
    if (d.mins) for (let m = 5; m <= 60; m += 5){ const [x, y] = P(m * 6, 104); face += `<text x="${x}" y="${y + 3}" class="lcmn">${m === 60 ? "00" : m}</text>`; }
    el.innerHTML = `<div class="lcw"><svg class="lcs" viewBox="${d.mins ? "-12 -12 224 224" : "0 0 200 200"}">${face}
        <line x1="100" y1="100" x2="100" y2="48" class="lch" data-hand="h"/><line x1="100" y1="100" x2="100" y2="22" class="lcm" data-hand="m"/>
        <circle cx="100" cy="100" r="5" class="lcc"/></svg>
        <div class="lcd"${d.dig ? "" : " hidden"}></div></div>
      <div class="bar opt"><button class="b${d.dig ? " on" : ""}" data-dig>Digital</button><button class="b${d.mins ? " on" : ""}" data-mins>Minuten</button>
        <button class="b${d.snap === 5 ? " on" : ""}" data-snap>5er-Schritte</button><button class="b" data-rnd>Zufällige Zeit</button></div>`;
    const sv = $(".lcs", el), hh = $(".lch", el), mm = $(".lcm", el), dg = $(".lcd", el);
    const draw = () => { const t = ((d.t % 1440) + 1440) % 1440, m = t % 60, h12 = (t / 60) % 12;
      hh.setAttribute("transform", `rotate(${h12 * 30} 100 100)`); mm.setAttribute("transform", `rotate(${m * 6} 100 100)`);
      dg.textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
    draw();
    const ang = e => { const r = sv.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; };
    sv.addEventListener("pointerdown", e => {
      const hand = e.target.closest("[data-hand]")?.dataset.hand || (() => { /* nahe am Zentrum: Stunden, sonst Minuten */
        const r = sv.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        return Math.hypot(dx, dy) < r.width * .27 ? "h" : "m"; })();
      e.preventDefault(); e.stopPropagation(); sv.setPointerCapture(e.pointerId);
      const mv = ev => { const a = ang(ev);
        if (hand === "m"){ let m = Math.round(a / 6 / d.snap) * d.snap % 60; const cur = ((d.t % 60) + 60) % 60; let dm = m - cur;
          if (dm > 30) dm -= 60; if (dm < -30) dm += 60; d.t = (d.t + dm + 1440) % 1440; }
        else { const base = d.t >= 720 ? 720 : 0; let t = Math.round(a / 0.5 / d.snap) * d.snap; d.t = (base + t) % 1440; }
        draw(); };
      mv(e); sv.onpointermove = mv;
      sv.onpointerup = sv.onpointercancel = () => { sv.onpointermove = null; save(); };
    });
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if ("dig" in b.dataset) d.dig = !d.dig; else if ("mins" in b.dataset) d.mins = !d.mins;
      else if ("snap" in b.dataset){ d.snap = d.snap === 5 ? 1 : 5; d.t = Math.round(d.t / d.snap) * d.snap; }
      else if ("rnd" in b.dataset) d.t = Math.floor(Math.random() * 1440 / d.snap) * d.snap;
      else return; save(); api.rerender(); };
  }};

W.calendar = { title:"Kalender", w:340, h:360, init:{ off:0 },
  render(el, d, save, api){
    const today = new Date(), base = new Date(today.getFullYear(), today.getMonth() + d.off, 1);
    const start = (base.getDay() + 6) % 7, days = new Date(base.getFullYear(), base.getMonth()+1, 0).getDate();
    const week = (() => { const t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn);
      return Math.ceil(((t - new Date(Date.UTC(t.getUTCFullYear(),0,1))) / 864e5 + 1) / 7); })();
    let cells = ["Mo","Di","Mi","Do","Fr","Sa","So"].map(x => `<span class="hd">${x}</span>`).join("");
    for (let i = 0; i < start; i++) cells += `<span></span>`;
    for (let i = 1; i <= days; i++){ const isT = d.off === 0 && i === today.getDate(); cells += `<span class="${isT ? "td" : ""}">${i}</span>`; }
    el.innerHTML = `<div class="col" style="align-items:center;justify-content:center;text-align:center">
      <div class="huge" style="font-size:clamp(1rem,9cqmin,4rem)">${today.toLocaleDateString("de-CH",{weekday:"long"})}, ${today.getDate()}. ${today.toLocaleDateString("de-CH",{month:"long"})}</div>
      <div class="mini">Kalenderwoche ${week}</div>
      <div style="display:flex;gap:8px;align-items:center;font-weight:700"><button class="hb" data-o="-1" aria-label="Voriger Monat">‹</button>${base.toLocaleDateString("de-CH",{month:"long",year:"numeric"})}<button class="hb" data-o="1" aria-label="Nächster Monat">›</button></div>
      <div class="cal">${cells}</div></div>`;
    el.onclick = e => { const b = e.target.closest("[data-o]"); if (b){ d.off += +b.dataset.o; save(); api.rerender(); } };
  }};

/* ---------- Umfrage: Auswahl (A, B, C …), Smileys oder Richtig/Falsch ---------- */
const FACE = m => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="16" r="2.2" fill="currentColor"/><circle cx="25" cy="16" r="2.2" fill="currentColor"/><path d="${m}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const FACES = { vgood:["#2f9e5b", FACE("M12 23q8 9 16 0")], good:["#8cc63f", FACE("M13 24q7 5 14 0")], mid:["#f2b632", FACE("M13 26h14")], bad:["#ef8a3c", FACE("M13 28q7-4 14 0")], vbad:["#e5484d", FACE("M12 29q8-8 16 0")] };
const SMILE_SETS = { 2:["vgood","vbad"], 3:["vgood","mid","vbad"], 4:["vgood","good","bad","vbad"], 5:["vgood","good","mid","bad","vbad"] };
const SMILE_NAMES = { vgood:"Sehr gut", good:"Gut", mid:"Mittel", bad:"Eher schlecht", vbad:"Schlecht" };
const ABC_COLS = ["#2f9cc7","#8cc63f","#f2b632","#e5484d","#7c3aed","#ea6a2a"];
function pollOpts(d){
  if (d.kind === "smile") return SMILE_SETS[d.faces || 3].map(k => ({ c:FACES[k][0], ic:FACES[k][1], t:SMILE_NAMES[k] }));
  if (d.kind === "tf") return [{ c:"#2f9e5b", ic:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 21l6 6 12-13" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', t:"Richtig" },
    { c:"#e5484d", ic:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 13l14 14M27 13L13 27" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>', t:"Falsch" }];
  return Array.from({ length: d.count || 3 }, (_, i) => ({ c:ABC_COLS[i], ic:`<b>${"ABCDEF"[i]}</b>`, t:(d.labels || [])[i] || "" }));
}
/* Handgezeichnete Diagramme mit Rough.js (MIT-Lizenz, roughjs.com). Feste «seed», damit die Striche nicht bei jeder Stimme springen. */
function roughChart(d, opts, n, tot, lbl, nm){
  const g = window.rough.generator(), ink = "currentColor";
  const P = (dr) => g.toPaths(dr).map(p => `<path d="${p.d}" fill="${p.fill || "none"}" stroke="${p.stroke === "none" ? "none" : (p.stroke || ink)}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const o = (i, x) => Object.assign({ seed: i + 7, roughness: .85, bowing: 1, stroke: ink, strokeWidth: .9, fill: opts[i] ? opts[i].c : undefined, fillStyle: "hachure", hachureGap: 3.2, hachureAngle: -41 + i * 23, fillWeight: 1.1 }, x || {});
  if (d.chart === "bar"){
    const k = opts.length, mx = Math.max(1, ...n), bw = Math.min(30, 150 / k), gap = (180 - bw * k) / (k + 1);
    let s = P(g.line(6, 88, 194, 88, { seed: 3, roughness: .9, stroke: ink, strokeWidth: 1.1 }));
    n.forEach((v, i) => { const x = 10 + gap + i * (bw + gap), h = tot ? v / mx * 70 : 0;
      if (h > .5) s += P(g.rectangle(x, 88 - h, bw, h, o(i)));
      if (nm !== "none") s += `<text x="${x + bw / 2}" y="${88 - h - 4}" class="plt">${lbl(i)}</text>`; });
    return `<svg class="pline rgh" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  }
  if (d.chart === "line"){
    const k = opts.length, mx = Math.max(1, ...n), X = i => 100 + (i - (k - 1) / 2) * Math.min(38, 172 / Math.max(1, k - 1)), Y = v => 86 - v / mx * 66;
    let s = P(g.line(6, 86, 194, 86, { seed: 3, roughness: .9, stroke: ink, strokeWidth: 1.1 }));
    if (k > 1) s += P(g.linearPath(n.map((v, i) => [X(i), Y(v)]), { seed: 5, roughness: 1, stroke: ink, strokeWidth: 1.2 }));
    n.forEach((v, i) => { s += P(g.circle(X(i), Y(v), 9, o(i, { fillStyle: "solid", strokeWidth: .8 })));
      if (nm !== "none") s += `<text x="${X(i)}" y="${Y(v) - 8}" class="plt">${lbl(i)}</text>`; });
    return `<svg class="pline rgh" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  }
  const ring = d.chart === "ring";
  let s = "", a0 = -Math.PI / 2;
  if (!tot) s = P(g.circle(50, 50, 92, { seed: 2, stroke: ink, strokeWidth: .9, roughness: 1 }));
  n.forEach((v, i) => { if (!v) return; const a1 = a0 + v / tot * 2 * Math.PI;
    s += P(v === tot ? g.circle(50, 50, 92, o(i, { fillStyle: "solid" })) : g.arc(50, 50, 92, 92, a0, a1, true, o(i, { fillStyle: "solid" }))); a0 = a1; });
  if (ring) s += P(g.circle(50, 50, 52, { seed: 4, stroke: ink, strokeWidth: .9, fill: "var(--card)", fillStyle: "solid", roughness: .9 }));
  let tx = "", b0 = -Math.PI / 2; const rr = ring ? 37 : 30;
  if (nm !== "none") n.forEach((v, i) => { if (!v) return; const a = b0 + v / tot * Math.PI; b0 += v / tot * 2 * Math.PI;
    const small = v / tot < .08, r = small ? 54 : rr;
    tx += `<text x="${50 + r * Math.cos(a)}" y="${50 + r * Math.sin(a) + 3}" class="ppt rgt${small ? " out" : ""}">${lbl(i)}</text>`; });
  return `<svg class="ppie rgh" viewBox="-8 -8 116 116">${s}${tx}</svg>`;
}
function pollChart(d, opts){
  const n = opts.map((_, i) => d.n[i] || 0), tot = n.reduce((a,b) => a+b, 0);
  if (d.hide) return `<div class="pc-hidden">${svg("eyeoff")}</div>`;
  const nm = d.nums || "both", lbl = i => { const p = tot ? Math.round(n[i] / tot * 100) : 0;
    return nm === "none" ? "" : nm === "count" ? String(n[i]) : nm === "pct" ? p + " %" : `${n[i]} · ${p} %`; };
  if (d.rough && window.rough) return roughChart(d, opts, n, tot, lbl, nm);
  if (d.chart === "bar") return `<div class="pbars">${opts.map((o,i) => `<div class="pbar"><i style="height:${tot ? n[i]/tot*100 : 0}%;background:${o.c}"></i><span>${lbl(i)}</span></div>`).join("")}</div>`;
  if (d.chart === "line"){ /* Liniendiagramm: Punkte je Antwort, verbunden */
    const k = opts.length, mx = Math.max(1, ...n), X = i => 100 + (i - (k - 1) / 2) * Math.min(38, 172 / Math.max(1, k - 1)), Y = v => 86 - v / mx * 66;
    const pts = n.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
    return `<svg class="pline" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet"><line x1="6" y1="86" x2="194" y2="86" class="plax"/>
      ${[.25,.5,.75,1].map(f => `<line x1="6" y1="${86 - f * 66}" x2="194" y2="${86 - f * 66}" class="plgr"/>`).join("")}
      <polyline points="${pts}" class="plln"/>${n.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4.2" fill="${opts[i].c}" stroke="#fff" stroke-width="1.2"/>${nm !== "none" ? `<text x="${X(i)}" y="${Y(v) - 7}" class="plt">${lbl(i)}</text>` : ""}`).join("")}</svg>`; }
  const mid = "pm" + Math.random().toString(36).slice(2, 8), ring = d.chart === "ring",
    mk = ring ? `<mask id="${mid}"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="26" fill="#000"/></mask>` : "", ma = ring ? ` mask="url(#${mid})"` : "";
  if (!tot) return `<svg class="ppie" viewBox="-8 -8 116 116">${mk}<circle cx="50" cy="50" r="46" fill="var(--soft)"${ma}/></svg>`;
  let a0 = -Math.PI/2, seg = "";
  n.forEach((v,i) => { if (!v) return; const a1 = a0 + v/tot*2*Math.PI;
    if (v === tot) seg += `<circle cx="50" cy="50" r="46" fill="${opts[i].c}"/>`;
    else seg += `<path d="M50 50L${50+46*Math.cos(a0)} ${50+46*Math.sin(a0)}A46 46 0 ${a1-a0 > Math.PI ? 1 : 0} 1 ${50+46*Math.cos(a1)} ${50+46*Math.sin(a1)}Z" fill="${opts[i].c}" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>`;
    a0 = a1; });
  /* Zahlen auf den Stücken (bei kleinen Stücken ausserhalb) */
  let tx = "", b0 = -Math.PI/2; const rr = ring ? 36 : 30;
  if (nm !== "none") n.forEach((v,i) => { if (!v) return; const a = b0 + v/tot*Math.PI; b0 += v/tot*2*Math.PI;
    const small = v / tot < .08, r = small ? 53 : rr, x = 50 + r*Math.cos(a), y = 50 + r*Math.sin(a);
    tx += `<text x="${x}" y="${y + 2}" class="ppt${small ? " out" : ""}">${lbl(i)}</text>`; });
  return `<svg class="ppie" viewBox="-8 -8 116 116">${mk}<g${ma}>${seg}</g>${tx}</svg>`;
}
W.poll = { title:"Umfrage", w:640, h:420, init:{ kind:null, q:"", count:3, labels:[], faces:3, n:[], locked:false, hide:false, chart:"pie" },
  render(el, d, save, api){
    if (!d.kind && d.o && d.o.length){ d.kind = "abc"; d.labels = d.o; d.count = Math.min(6, d.o.length); delete d.o; delete d.edit; }
    if (!d.kind){
      el.innerHTML = `<div class="pchoose"><div class="pch">${svg("poll")}<b>Umfrageart wählen</b></div><div class="pkinds">
        <button data-kind="abc"><span>${pollOpts({ kind:"abc", count:3 }).map(o => `<i style="background:${o.c}">${o.ic}</i>`).join("")}</span>Auswahl</button>
        <button data-kind="smile"><span>${pollOpts({ kind:"smile", faces:3 }).map(o => `<i style="background:${o.c}">${o.ic}</i>`).join("")}</span>Smileys</button>
        <button data-kind="tf"><span>${pollOpts({ kind:"tf" }).map(o => `<i style="background:${o.c}">${o.ic}</i>`).join("")}</span>Richtig / Falsch</button></div></div>`;
      el.onclick = e => { const b = e.target.closest("[data-kind]"); if (!b) return; d.kind = b.dataset.kind; d.n = []; save(); api.rerender(); };
      return;
    }
    const opts = pollOpts(d), tot = opts.reduce((a,_,i) => a + (d.n[i] || 0), 0);
    el.innerHTML = `<div class="pq" contenteditable="true" data-ph="Frage eingeben …"></div>
      <div class="pmid"><div class="pchart">${pollChart(d, opts)}</div>
        <div class="pside"><button data-plock title="${d.locked ? "Abstimmung öffnen" : "Abstimmung schliessen"}" class="${d.locked ? "on" : ""}">${svg(d.locked ? "lock" : "unlock")}</button>
          <button data-phide title="${d.hide ? "Ergebnisse zeigen" : "Ergebnisse verbergen"}" class="${d.hide ? "on" : ""}">${svg(d.hide ? "eyeoff" : "eye")}</button>
          <button data-preset title="Zurücksetzen" ${tot ? "" : "disabled"}>${svg("reset")}</button><span class="pcount" title="Stimmen">${svg("user")}<b>${tot}</b></span></div></div>
      <div class="popts${d.locked ? " locked" : ""}">${opts.map((o,i) => `<button class="pbtn" data-v="${i}" ${d.locked ? "disabled" : ""} title="${esc(o.t)}"><i style="background:${o.c}">${o.ic}</i>${o.t && d.kind === "abc" ? `<span>${esc(o.t)}</span>` : ""}</button>`).join("")}</div>`;
    const q = $(".pq", el); q.textContent = d.q; q.classList.toggle("empty", !d.q);
    q.oninput = () => { if (q.textContent.length > 160) q.textContent = q.textContent.slice(0, 160); d.q = q.textContent; q.classList.toggle("empty", !d.q); save(); };
    q.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); q.blur(); } };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.v != null){ if (d.locked) return; const i = +b.dataset.v; d.n[i] = (d.n[i] || 0) + 1; b.classList.remove("pbump"); void b.offsetWidth; b.classList.add("pbump");
        save(); $(".pchart", el).innerHTML = pollChart(d, opts); const c = $(".pcount b", el); c.textContent = +c.textContent + 1; $("[data-preset]", el).disabled = false; return; }
      if ("plock" in b.dataset) d.locked = !d.locked;
      else if ("phide" in b.dataset) d.hide = !d.hide;
      else if ("preset" in b.dataset) d.n = [];
      else return;
      save(); api.rerender(); };
  },
  settings: {
    tabs: [["typ","Fragetyp"],["einst","Einstellungen"]],
    render(tab, w){ const d = w.d;
      if (tab === "typ") return `<h3>Umfrageart</h3><div class="pkinds small">${[["abc","Auswahl"],["smile","Smileys"],["tf","Richtig / Falsch"]].map(([k,t]) => `<button data-skind="${k}" class="${d.kind === k ? "sel" : ""}"><span>${pollOpts({ kind:k, count:3, faces:3 }).map(o => `<i style="background:${o.c}">${o.ic}</i>`).join("")}</span>${t}</button>`).join("")}</div>
        ${d.kind === "smile" ? `<h3>Anzahl Smileys</h3>${[2,3,4,5].map(f => `<label class="prad"><input type="radio" name="pfaces" value="${f}" ${(d.faces || 3) === f ? "checked" : ""}><span class="pfl">${pollOpts({ kind:"smile", faces:f }).map(o => `<i style="background:${o.c}">${o.ic}</i>`).join("")}</span></label>`).join("")}` : ""}
        ${d.kind === "abc" ? `<h3>Antworten</h3><div class="pabc">${Array.from({ length: d.count || 3 }, (_, i) => `<label class="prow"><i style="background:${ABC_COLS[i]}"><b>${"ABCDEF"[i]}</b></i><input class="inp" data-lbl="${i}" value="${esc((d.labels || [])[i] || "")}" placeholder="Antwort ${"ABCDEF"[i]} (freiwillig)" maxlength="40"></label>`).join("")}</div>
          <div style="display:flex;gap:6px;margin-top:8px"><button class="b" data-pcnt="-1" ${(d.count || 3) <= 2 ? "disabled" : ""}>− Antwort</button><button class="b" data-pcnt="1" ${(d.count || 3) >= 6 ? "disabled" : ""}>+ Antwort</button></div>` : ""}`;
      return `<h3>Deine Frage</h3><textarea class="inp pqta" maxlength="160" rows="3" placeholder="Frage eingeben …">${esc(d.q)}</textarea><div class="pcnt"><span id="pqn">${d.q.length}</span> / 160</div>
        <h3>Abstimmung</h3><label class="tgl">Abstimmung schliessen <input type="checkbox" data-popt="locked" ${d.locked ? "checked" : ""}></label><label class="tgl">Ergebnisse verbergen <input type="checkbox" data-popt="hide" ${d.hide ? "checked" : ""}></label>
        <h3>Diagramm</h3>${[["pie","Kreis"],["ring","Ring"],["bar","Balken"],["line","Linie"]].map(([k,t]) => `<label class="prad"><input type="radio" name="pchart" value="${k}" ${d.chart === k ? "checked" : ""}> ${t}</label>`).join("")}
        <label class="tgl">Handgezeichnet <input type="checkbox" data-popt="rough" ${d.rough ? "checked" : ""}></label>
        <h3>Zahlen im Diagramm</h3>${[["both","Stimmen und Prozent"],["count","Nur Stimmen"],["pct","Nur Prozent"],["none","Keine"]].map(([k,t]) => `<label class="prad"><input type="radio" name="pnums" value="${k}" ${(d.nums || "both") === k ? "checked" : ""}> ${t}</label>`).join("")}
        <h3>Zurücksetzen</h3><button class="b pdanger" data-preset2>Ergebnisse zurücksetzen</button>`;
    },
    bind(p, tab, w, L, again){ const d = w.d, up = () => { persist(); L.api.rerender(); };
      p.querySelectorAll("[data-skind]").forEach(b => b.onclick = () => { if (d.kind !== b.dataset.skind){ d.kind = b.dataset.skind; d.n = []; up(); again(); } });
      p.querySelectorAll('[name="pfaces"]').forEach(r => r.onchange = () => { d.faces = +r.value; d.n = []; up(); });
      p.querySelectorAll("[data-lbl]").forEach(i => i.oninput = () => { d.labels = d.labels || []; d.labels[+i.dataset.lbl] = i.value; up(); });
      p.querySelectorAll("[data-pcnt]").forEach(b => b.onclick = () => { d.count = Math.max(2, Math.min(6, (d.count || 3) + +b.dataset.pcnt)); d.n = d.n.slice(0, d.count); up(); again(); });
      const ta = p.querySelector(".pqta"); if (ta) ta.oninput = () => { d.q = ta.value.slice(0, 160); $("#pqn").textContent = d.q.length; up(); };
      p.querySelectorAll("[data-popt]").forEach(c => c.onchange = () => { d[c.dataset.popt] = c.checked; up(); });
      p.querySelectorAll('[name="pchart"]').forEach(r => r.onchange = () => { d.chart = r.value; up(); });
      p.querySelectorAll('[name="pnums"]').forEach(r => r.onchange = () => { d.nums = r.value; up(); });
      const rs = p.querySelector("[data-preset2]"); if (rs) rs.onclick = () => { if (rs.dataset.armed){ d.n = []; up(); rs.textContent = "Zurückgesetzt"; delete rs.dataset.armed; setTimeout(() => { if (rs.isConnected) rs.textContent = "Ergebnisse zurücksetzen"; }, 1500); }
        else { rs.dataset.armed = 1; rs.textContent = "Wirklich zurücksetzen?"; setTimeout(() => { if (rs.isConnected && rs.dataset.armed){ delete rs.dataset.armed; rs.textContent = "Ergebnisse zurücksetzen"; } }, 3000); } };
    }
  }};


W.image = { title:"Bild", w:420, h:340, init:{ src:"" },
  render(el, d, save, api){
    el.innerHTML = `${safeImg(d.src) ? `<img class="pic" alt="Eigenes Bild" src="${safeImg(d.src)}">` : `<div class="fill"></div>`}
      <div class="bar"><label class="b p">Bild wählen<input type="file" accept="image/*" hidden></label></div>`;
    $("input", el).onchange = e => { const f = e.target.files[0]; if (!f) return; shrink(f, 1600, url => { d.src = url; if (!save()) d.src = url; api.rerender(); }); };
  }};

function shrink(file, max, cb){
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => {
    const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = im.width*k; c.height = im.height*k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    cb(c.toDataURL("image/jpeg", .85)); }; im.src = r.result; };
  r.readAsDataURL(file);
}

/* =====================================================================
   BOARD: create, drag, resize, persist
   ===================================================================== */
/* Mehrere Tafeln: jede hat Name, Fenster und Hintergrund */
const uid = () => Math.random().toString(36).slice(2, 10);
let boards = store.get("tafel.boards", null);
if (!Array.isArray(boards)){
  boards = []; const old = store.get("tafel.state", null);
  if (old && Array.isArray(old.widgets) && old.widgets.length) boards.push({ id: uid(), name: "Meine Tafel", created: Date.now(), used: Date.now(), state: old });
  store.set("tafel.boards", boards);
}
/* Früher gab es Vorlagen. Daraus erstellte Beispieltafeln einmalig entfernen. */
if (!store.get("tafel.noExamples", false)){
  const EX = ["Tagesablauf","Exit-Ticket","Geburtstag","Stationen","Gruppenarbeit","Stillarbeit","Wer ist dran?"];
  boards = boards.filter(b => !EX.includes(b.name)); store.set("tafel.boards", boards); store.set("tafel.noExamples", true);
}
/* Neue Tafeln starten weiss (Wunsch von Pipo). Einmalig auch eine früher gespeicherte Vorgabe zurücksetzen. */
/* Start-Hintergrund für neue Tafeln: «Ruhiges Meer» (Pipo 1.12.); bleibt unter Übersicht › Hintergründe änderbar */
if (!store.get("tafel.meerDefault", false)){ store.set("tafel.defaultBg", "n_meer"); store.set("tafel.meerDefault", true); }
let cur = null;
let state = { bg: "g1", widgets: [] };
let z = 10;
const live = new Map(); // id -> {el, cleanup}
function saveBoards(){ return store.set("tafel.boards", boards); }
function persist(){ if (!cur) return true; cur.pages[cur.pageIdx] = state; cur.used = Date.now(); if (VZ === 1){ state.vw = board.clientWidth || innerWidth; state.vh = board.clientHeight || innerHeight; } return saveBoards(); }
/* Handy: Eine am Computer gebaute Seite wird als Ganzes verkleinert, statt die Fenster zusammenzuschieben.
   VZ = Massstab der Tafel (1 = normal). Alle Ziehbewegungen werden durch VZ geteilt. */
function fitBoard(){
  /* Beim Schreiben schiebt die Bildschirmtastatur die Höhe zusammen: dann den Massstab nicht ändern */
  const ae = document.activeElement; if (ae && (ae.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) && board.contains(ae)) return;
  const small = Math.min(innerWidth, innerHeight) < 600, vw = state?.vw || innerWidth, vh = state?.vh || innerHeight;
  const z = small ? Math.min(1, innerWidth / vw, innerHeight / vh) : 1;
  VZ = z > .98 ? 1 : z; const s = board.style;
  if (VZ === 1){ s.width = s.height = s.transform = s.transformOrigin = s.right = s.bottom = ""; }
  else { s.right = s.bottom = "auto"; s.width = innerWidth / VZ + "px"; s.height = innerHeight / VZ + "px"; s.transformOrigin = "0 0"; s.transform = `scale(${VZ})`; }
  document.body.classList.toggle("fitted", VZ < 1);
}

function defaultState(){
  const vw = innerWidth, vh = innerHeight, s = [];
  const add = (type, x, y) => s.push({ id: Math.random().toString(36).slice(2), type, x, y, w: W[type].w, h: W[type].h, d: structuredClone(W[type].init) });
  add("timer", 24, 76); add("names", Math.min(vw-404, 388), 76); add("light", Math.max(24, vw-244), 76);
  if (vh > 760) add("symbol", 24, 460);
  return { bg: "g1", widgets: s };
}

function clamp(w){
  const vw = board.clientWidth, vh = board.clientHeight, m = W[w.type]?.min;
  w.w = Math.min(Math.max(w.w, m || 160), vw); w.h = Math.min(Math.max(w.h, m || 120), vh);
  w.x = Math.min(Math.max(w.x, 0), vw - 60); w.y = Math.min(Math.max(w.y, 0), vh - 40);
}
const allW = () => [...state.widgets, ...(cur?.pinned || [])];
const findW = id => allW().find(x => x.id === id);
const THEMES = [
  ["#ffffff","#1d2321","#2f6b4f"],["#ffffff","#1d2321","#2f74d0"],["#ffffff","#1d2321","#e08a1e"],["#ffffff","#1d2321","#c026d3"],["#ffffff","#1d2321","#0d9488"],
  ["transparent","#ffffff","#f2b632"],["transparent","#1d2321","#2f6b4f"],["rgba(255,255,255,.72)","#1d2321","#4f46e5"],["#f1f4f0","#1d2321","#2f6b4f"],["#fff6c7","#1d2321","#b45309"],
  ["#e8f0fe","#1e3a8a","#2f74d0"],["#e6f4ea","#14532d","#16a34a"],["#fdf0e1","#7c2d12","#ea6a2a"],["#fbe7f0","#831843","#db2777"],["#efe7fb","#4c1d95","#7c3aed"],
  ["#f2b632","#1d2321","#7a2e5c"],["#2f74d0","#ffffff","#f2b632"],["#7a2e5c","#ffffff","#f2b632"],["#b91c1c","#ffffff","#fde68a"],["#2f6b4f","#ffffff","#f2b632"],
  ["#0f766e","#ffffff","#fde68a"],["#1e3a8a","#ffffff","#7dd3fc"],["#1d2321","#ffffff","#f2b632"],["#111827","#ffffff","#5eead4"],["#2b2140","#ffffff","#f9a8d4"]
];
const CLEAR_THEMES = [
  ["transparent","#1d2321","#2f74d0"],["transparent","#1d2321","#e5484d"],["transparent","#1d2321","#e08a1e"],["transparent","#1d2321","#7c3aed"],["transparent","#1d2321","#0d9488"],
  ["transparent","#ffffff","#7dd3fc"],["transparent","#ffffff","#86efac"],["transparent","#ffffff","#f9a8d4"],["transparent","#ffffff","#fde68a"],["transparent","#1e3a8a","#2f74d0"],
  ["rgba(255,255,255,.55)","#1d2321","#2f6b4f"],["rgba(255,255,255,.55)","#1d2321","#2f74d0"],["rgba(255,255,255,.55)","#1d2321","#db2777"],["rgba(255,246,199,.6)","#1d2321","#b45309"],["rgba(232,240,254,.6)","#1e3a8a","#2f74d0"],
  ["rgba(0,0,0,.35)","#ffffff","#f2b632"],["rgba(0,0,0,.35)","#ffffff","#5eead4"],["rgba(30,58,138,.45)","#ffffff","#7dd3fc"],["rgba(47,107,79,.45)","#ffffff","#fde68a"],["rgba(122,46,92,.45)","#ffffff","#f9a8d4"]
];
function applyTheme(w, el){
  const t = w.theme; if (!t) el.classList.remove("frost"); el.classList.toggle("clear", !!t && t[0] === "transparent"); el.classList.toggle("themed", !!t);
  ["--card","--ink","--basil","--soft","--line","--muted","--basil-soft"].forEach(v => el.style.removeProperty(v));
  if (!t) return;
  const [bg, fg, ac] = t, tr = bg === "transparent";
  el.classList.toggle("frost", bg.startsWith("rgba"));
  el.style.setProperty("--card", bg); el.style.setProperty("--ink", fg); el.style.setProperty("--basil", ac);
  el.style.setProperty("--soft", tr ? "color-mix(in srgb," + fg + " 10%,transparent)" : "color-mix(in srgb," + fg + " 6%," + bg + ")");
  el.style.setProperty("--line", "color-mix(in srgb," + fg + " 18%,transparent)");
  el.style.setProperty("--muted", "color-mix(in srgb," + fg + " 70%,transparent)");
  el.style.setProperty("--basil-soft", "color-mix(in srgb," + ac + " 18%,transparent)");
}
function place(w, el){ el.style.left = w.x + "px"; el.style.top = w.y + "px"; el.style.width = w.w + "px"; el.style.height = w.h + "px"; el.style.rotate = w.rot ? w.rot + "deg" : ""; if (el.classList.contains("active")) syncWbar(); }

function mount(w){
  const def = W[w.type]; if (!def) return;
  w.d = Object.assign(structuredClone(def.init), w.d || {});
  const el = document.createElement("section");
  el.className = def.bare ? "w bare" : "w"; el.style.zIndex = ++z; el.setAttribute("aria-label", def.title);
  el.innerHTML = `<div class="wh"><span class="wt"><svg class="grip" viewBox="0 0 16 10" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="2.5" r="1.4"/><circle cx="8" cy="2.5" r="1.4"/><circle cx="13" cy="2.5" r="1.4"/><circle cx="3" cy="7.5" r="1.4"/><circle cx="8" cy="7.5" r="1.4"/><circle cx="13" cy="7.5" r="1.4"/></g></svg></span>
    <button class="xb" data-x title="Schliessen" aria-label="Schliessen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><div class="wb"></div><div class="rz" aria-hidden="true"></div>`;
  board.appendChild(el); clamp(w); place(w, el); applyTheme(w, el); el.classList.toggle("lockd", !!w.locked);
  const body = $(".wb", el);
  const api = {
    rerender(){ const L = live.get(w.id); L.cleanup?.(); L.cleanup = def.render(body, w.d, save, api); },
    refreshAll(){ live.forEach((L, id) => { const ww = findW(id); if (ww && CLASS_TOOLS.includes(ww.type)) L.api.rerender(); }); }
  };
  const save = () => persist() !== false;
  live.set(w.id, { el, api, cleanup: null, w });
  api.rerender();

  el.addEventListener("pointerdown", () => { el.style.zIndex = Math.max(+el.style.zIndex, ++z); document.querySelectorAll(".w.active").forEach(x => x.classList.remove("active")); el.classList.add("active"); document.body.classList.toggle("focus", !def.bare); syncWbar(); }, true);
  /* Die Optionen bleiben sichtbar, solange das Widget ausgewählt ist (Pipo 30.11.) */
  $("[data-x]", el).onclick = () => remove(w.id);
  dragAnywhere(el, (dx, dy, s) => { if (w.locked) return; w.x = s.x + dx; w.y = s.y + dy; clamp(w); place(w, el); }, () => ({ x:w.x, y:w.y }));
  drag($(".rz", el), (dx, dy, s) => { if (w.locked) return; if (def.square){ const q = Math.max(56, s.w + (dx + dy)/2); w.w = w.h = Math.min(q, board.clientWidth, board.clientHeight); } else { w.w = s.w + dx; w.h = s.h + dy; } clamp(w); place(w, el); }, () => ({ w:w.w, h:w.h }));
}
/* Fenster an jeder freien Stelle verschieben (Maus, Stift, Finger). Bedienelemente bleiben klickbar. */
const NO_DRAG = ".trt, button, input, select, textarea, label, a, canvas, [contenteditable='true'], .wheel, .winner, .vote, .amp, .rz, .cal span, .laps, .grps, .votes";
function dragAnywhere(el, move, snap){
  el.addEventListener("pointerdown", e => {
    if (e.button > 0) return;
    /* Textfelder: solange nicht am Schreiben, lässt sich das Fenster auch am Text verschieben; Antippen ohne Bewegung setzt den Cursor */
    const nd = e.target.closest(NO_DRAG), note = nd && nd.classList.contains("note") && document.activeElement !== nd ? nd : null;
    if (nd && !note) return;
    if (note) e.preventDefault();
    const sx = e.clientX, sy = e.clientY, s = snap(), id = e.pointerId; let on = false;
    const mv = ev => {
      if (ev.pointerId !== id) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!on && Math.hypot(dx, dy) < 6) return;
      if (!on){ on = true; el.classList.add("dragging"); try{ el.setPointerCapture(id); }catch(_){} }
      move(dx / VZ, dy / VZ, s); ev.preventDefault();
    };
    const up = ev => { if (ev.pointerId !== id) return; el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      if (!on && note){ note.focus(); const r = document.caretRangeFromPoint?.(ev.clientX, ev.clientY); if (r && note.contains(r.startContainer)){ const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } }
      if (on && note){ note.blur(); getSelection().removeAllRanges(); }
      if (on){ el.classList.remove("dragging"); persist(); const stop = c => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener("click", stop, { capture:true, once:true }); setTimeout(() => el.removeEventListener("click", stop, true), 0); } };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  });
}
function drag(handle, move, snap){
  handle.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    e.preventDefault(); handle.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY, s = snap();
    const mv = ev => move((ev.clientX - sx) / VZ, (ev.clientY - sy) / VZ, s);
    const up = () => { handle.removeEventListener("pointermove", mv); handle.removeEventListener("pointerup", up); handle.removeEventListener("pointercancel", up); persist(); };
    handle.addEventListener("pointermove", mv); handle.addEventListener("pointerup", up); handle.addEventListener("pointercancel", up);
  });
}
function remove(id){
  const L = live.get(id); if (!L) return;
  if (L.el.classList.contains("active")) document.body.classList.remove("focus");
  L.cleanup?.(); L.el.remove(); live.delete(id);
  state.widgets = state.widgets.filter(w => w.id !== id); if (cur?.pinned) cur.pinned = cur.pinned.filter(w => w.id !== id); persist(); syncWbar();
}
function dupW(w){ const c = structuredClone(w); c.id = Math.random().toString(36).slice(2); c.x += 30; c.y += 30; delete c.spot;
  (cur.pinned?.includes(w) ? cur.pinned : state.widgets).push(c); mount(c); persist(); }
function activeW(){ const el = document.querySelector(".w.active"); if (!el) return null; for (const [id, L] of live) if (L.el === el) return L; return null; }
/* ---------- Leiste über dem gewählten Fenster ---------- */
function syncWbar(){
  const L = activeW(), b = $("#wbar");
  if (!L || document.body.classList.contains("inking")){ b.hidden = true; delete b.dataset.for; $("#wmenu").hidden = true; syncSel(null); return; }
  syncSel(L);
  if (b.dataset.for !== L.w.id){ b.dataset.for = L.w.id;
    b.innerHTML = (L.w.type === "text" ? textBar(L) : "") + WB_STD; b.onclick = null; if (L.w.type === "text") textBarEvents(b, L); b.classList.toggle("wide", L.w.type === "text"); }
  b.hidden = false; const r = L.el.getBoundingClientRect(), bw = b.offsetWidth || 120;
  b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width/2 - bw/2)) + "px";
  const bh = b.offsetHeight || 40; /* Höhe zählt: die Textleiste bricht auf dem Handy in mehrere Zeilen um */
  b.style.top = (r.top > bh + 14 ? r.top - bh - 6 : Math.max(8, Math.min(innerHeight - bh - 8, r.bottom + 8))) + "px";
  if (!$("#wmenu").hidden) placeWmenu();
}
function placeWmenu(){ const b = $("#wbar").getBoundingClientRect(), m = $("#wmenu"), mh = m.offsetHeight;
  m.style.left = Math.min(innerWidth - m.offsetWidth - 8, b.right - 40) + "px"; m.style.top = (b.bottom + mh + 8 < innerHeight ? b.bottom + 6 : Math.max(8, b.top - mh - 6)) + "px"; }
const MOD = /Mac|iP/.test(navigator.platform) ? "⌘" : "Strg";
function wAction(a, L = activeW() || live.get($("#wbar").dataset.for)){
  if (!L) return;
  if (a === "del" && L.el.contains(document.activeElement)) document.activeElement.blur(); const w = L.w, el = L.el;
  if (a === "del") remove(w.id);
  else if (a === "set") openSettings(L);
  else if (a === "copy") dupW(w);
  else if (a === "pin"){ cur.pinned = cur.pinned || [];
    if (cur.pinned.includes(w)){ cur.pinned = cur.pinned.filter(x => x !== w); state.widgets.push(w); } else { state.widgets = state.widgets.filter(x => x !== w); cur.pinned.push(w); } persist(); }
  else if (a === "spot"){ const on = !el.classList.contains("spot"); document.querySelectorAll(".w.spot").forEach(x => x.classList.remove("spot")); el.classList.toggle("spot", on); }
  else if (a === "lock"){ w.locked = !w.locked; el.classList.toggle("lockd", w.locked); persist(); }
  else if (a === "front") el.style.zIndex = ++z;
  else if (a === "back"){ const min = Math.min(...[...live.values()].map(x => +x.el.style.zIndex || 10)); el.style.zIndex = min - 1; }
  if (!$("#wmenu").hidden) renderWmenu(); syncWbar();
}
function renderWmenu(){ const L = activeW(); if (!L) return; const w = L.w;
  const it = (a, ic, t, k, on) => `<button type="button" data-wa="${a}" class="${on ? "on" : ""}">${svg(ic)}<span>${t}</span><kbd>${k}</kbd></button>`;
  $("#wmenu").innerHTML = it("del","trash","Löschen","Entf") + it("set","gear","Einstellungen","E") +
    it("pin","pin", cur.pinned?.includes(w) ? "Nur auf dieser Seite" : "Auf allen Seiten zeigen","⇧ P", cur.pinned?.includes(w)) +
    it("spot","spot","Hervorheben","⇧ S", L.el.classList.contains("spot")) + it("lock","lock", w.locked ? "Position entsperren" : "Position sperren","⇧ L", w.locked) +
    it("front","front","Nach vorne",MOD + " ↑") + it("back","back","Nach hinten",MOD + " ↓");
}
/* Auswahlrahmen mit Griffen an allen Seiten und Drehgriff */
function syncSel(L){ const b = $("#selbox"); if (!L || L.w.locked){ b.hidden = true; b._L = null; return; }
  b.hidden = false; b._L = L; const w = L.w, br = board.getBoundingClientRect();
  b.style.left = (br.left + w.x * VZ) + "px"; b.style.top = (br.top + w.y * VZ) + "px"; b.style.width = w.w * VZ + "px"; b.style.height = w.h * VZ + "px"; b.style.rotate = w.rot ? w.rot + "deg" : ""; }
$("#selbox").addEventListener("pointerdown", e => {
  const L = $("#selbox")._L; if (!L) return; const h = e.target.closest("[data-h]"), ro = e.target.closest("[data-rot]"); if (!h && !ro) return;
  e.preventDefault(); e.stopPropagation(); const t = e.target; t.setPointerCapture(e.pointerId);
  const w = L.w, s0 = { x:w.x, y:w.y, w:w.w, h:w.h }, sx = e.clientX, sy = e.clientY, MINW = 120, MINH = 60;
  const r = L.el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  const mv = ev => {
    if (ro){ let a = Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI - 90; a = ((a % 360) + 360) % 360; if (a > 180) a -= 360;
      if (ev.shiftKey) a = Math.round(a / 15) * 15; else if (Math.abs(a) < 4) a = 0; w.rot = Math.round(a); place(w, L.el); syncSel(L); return; }
    const k = h.dataset.h, dx = (ev.clientX - sx) / VZ, dy = (ev.clientY - sy) / VZ;
    if (k.includes("e")) w.w = Math.max(MINW, s0.w + dx);
    if (k.includes("s")) w.h = Math.max(MINH, s0.h + dy);
    if (k.includes("w")){ w.w = Math.max(MINW, s0.w - dx); w.x = s0.x + s0.w - w.w; }
    if (k.includes("n")){ w.h = Math.max(MINH, s0.h - dy); w.y = s0.y + s0.h - w.h; }
    place(w, L.el); syncSel(L); };
  const up = () => { t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); persist(); syncWbar(); };
  t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
});
const WB_STD = `<button data-wb="del" title="Löschen (Entf)" aria-label="Löschen">${svg("trash")}</button><button data-wb="set" title="Einstellungen (E)" aria-label="Einstellungen">${svg("gear")}</button><button data-wb="more" title="Weitere Aktionen" aria-label="Weitere Aktionen">${svg("dots")}</button>`;
$("#wbar").addEventListener("pointerdown", e => e.stopPropagation());
$("#wmenu").addEventListener("pointerdown", e => e.stopPropagation());
$("#wbar").addEventListener("click", e => { const b = e.target.closest("[data-wb]"); if (!b) return;
  if (b.dataset.wb === "more"){ const m = $("#wmenu"); m.hidden = !m.hidden; if (!m.hidden){ renderWmenu(); placeWmenu(); } } else wAction(b.dataset.wb); });
/* Handy: Löschen schon beim Loslassen des Fingers ausführen. Sonst kann die Tastatur des Textfelds beim Antippen
   alles verschieben, und das Antippen geht verloren (Pipo 1.12.). Das spätere click findet das Fenster nicht mehr und tut nichts. */
["#wbar", "#wmenu"].forEach(id => $(id).addEventListener("pointerup", e => { if (e.pointerType !== "touch") return;
  const b = e.target.closest('[data-wb="del"],[data-wa="del"]'); if (!b) return; $("#wmenu").hidden = true; wAction("del"); }));
$("#wmenu").onclick = e => { const b = e.target.closest("[data-wa]"); if (!b) return; const a = b.dataset.wa; if (a === "del" || a === "set") $("#wmenu").hidden = true; wAction(a); };
/* ---------- Einstellungen eines Fensters (Seitenleiste) ---------- */
let setTab = "farbe";
function openSettings(L){
  const w = L.w, def = W[w.type], p = $("#wset");
  const mine = store.get("tafel.myThemes", []);
  const sw = (t, i, own) => `<button class="th${t[0] === "transparent" || t[0].startsWith("rgba") ? " chk" : ""}${JSON.stringify(w.theme || THEMES[0]) === JSON.stringify(t) ? " sel" : ""}" data-th='${JSON.stringify(t)}' style="${t[0] === "transparent" ? "" : t[0].startsWith("rgba") ? "box-shadow:inset 0 0 0 99px " + t[0] : "background:" + t[0]}" aria-label="Farbthema">
    <i style="background:${t[1]}"></i><i style="background:${t[2]}"></i>${own ? `<span class="rmv" data-rmth="${i}" aria-label="Entfernen">✕</span>` : ""}</button>`;
  const hasSound = "sound" in w.d;
  if (p._for !== w.id){ p._for = w.id; setTab = def.settings ? def.settings.tabs[0][0] : "farbe"; }
  const curTab = def.settings && [...def.settings.tabs.map(t => t[0]), "farbe"].includes(setTab) ? setTab : "farbe";
  p.innerHTML = `<div class="wsh" style="--ic:var(--ic-${w.type},#2f6b4f)"><span class="ic" style="--ic:${getComputedStyle(document.querySelector(`[data-add="${w.type}"],[data-pin="${w.type}"]`) || document.body).getPropertyValue("--ic") || "#2f6b4f"}">${svg(w.type)}</span><h2>${def.title}</h2><button class="xb" data-close aria-label="Schliessen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
    ${def.settings ? `<div class="wtabs" role="tablist">${[...def.settings.tabs, ["farbe","Farbe"]].map(([k,t]) => `<button role="tab" data-tab="${k}" aria-selected="${curTab === k}">${t}</button>`).join("")}</div>` : ""}
    <div class="wsb">${curTab !== "farbe" ? def.settings.render(curTab, w, L) : `
      <h3>Farbthema</h3><div class="thg">${THEMES.map((t,i) => sw(t,i,false)).join("")}</div>
      <h3>Durchsichtig</h3><div class="thg">${CLEAR_THEMES.map((t,i) => sw(t,i,false)).join("")}</div>
      <h3>Meine Farbthemen</h3><div class="thg">${mine.map((t,i) => sw(t,i,true)).join("")}</div>
      <div class="thnew" id="thnew" hidden><label>Hintergrund <input type="color" id="tnb" value="#ffffff"></label><label>Schrift <input type="color" id="tnf" value="#1d2321"></label><label>Akzent <input type="color" id="tna" value="#2f6b4f"></label>
        <label>Durchsichtig <input type="checkbox" id="tnt"></label><div style="display:flex;gap:6px"><button class="b p" data-thsave>Speichern</button><button class="b" data-thcancel>Abbrechen</button></div></div>
      <button class="b" data-thadd style="margin-top:10px">+ Farbthema hinzufügen</button>`}</div>`;
  p.hidden = false;
  if (def.settings && curTab !== "farbe") def.settings.bind(p, curTab, w, L, () => openSettings(L));
  p.onclick = e => {
    const t = e.target;
    if (t.closest("[data-close]")){ p.hidden = true; p._for = null; return; }
    const tb = t.closest("[data-tab]"); if (tb){ setTab = tb.dataset.tab; openSettings(L); return; }
    const rm = t.closest("[data-rmth]"); if (rm){ e.stopPropagation(); const l = store.get("tafel.myThemes", []); l.splice(+rm.dataset.rmth, 1); store.set("tafel.myThemes", l); openSettings(L); return; }
    const th = t.closest("[data-th]"); if (th){ const v = JSON.parse(th.dataset.th); w.theme = JSON.stringify(v) === JSON.stringify(THEMES[0]) ? null : v; applyTheme(w, L.el); L.api.rerender(); persist(); openSettings(L); return; }
    if (t.closest("[data-thadd]")){ $("#thnew").hidden = false; t.closest("[data-thadd]").hidden = true; return; }
    if (t.closest("[data-thcancel]")){ openSettings(L); return; }
    if (t.closest("[data-thsave]")){ const v = [$("#tnt").checked ? "transparent" : $("#tnb").value, $("#tnf").value, $("#tna").value];
      store.set("tafel.myThemes", [...store.get("tafel.myThemes", []), v]); w.theme = v; applyTheme(w, L.el); L.api.rerender(); persist(); openSettings(L); return; }
  };
  p.onchange = e => { const o = e.target.dataset.opt; if (!o) return;
    if (o === "sound"){ w.d.sound = e.target.checked; persist(); L.api.rerender(); } else wAction(o, L); };
}
function addWidget(type, data){
  if (type === "sticker" && !data) return openStickers();
  const def = W[type], n = state.widgets.length % 6;
  /* Schmaler Bildschirm (Handy): neues Fenster so gross, dass es ganz zu sehen ist */
  let fw = def.w, fh = def.h; const bw = board.clientWidth, bh = board.clientHeight;
  if (bw < 600){ const k = Math.min(1, (bw - 16) / fw, (bh - 170) / fh); if (k < 1){ fw = Math.round(fw * k); fh = Math.round(fh * k); } }
  const w = { id: Math.random().toString(36).slice(2), type, w: fw, h: fh, d: Object.assign(structuredClone(def.init), data || {}),
    x: Math.max(0, bw < 600 ? Math.min(bw - fw, 8 + n*14) : (bw - def.w)/2 + n*24 - 60), y: Math.max(0, bw < 600 ? 64 + n*28 : (bh - fh)/2 + n*24 - 80) };
  state.widgets.push(w); mount(w); persist();
  const el = live.get(w.id)?.el; if (el){ document.querySelectorAll(".w.active").forEach(x => x.classList.remove("active")); el.classList.add("active"); document.body.classList.toggle("focus", !def.bare); syncWbar(); if (type === "text") setTimeout(() => el._note?.focus(), 30); }
}

/* ---------- Sticker (siehe sticker.js) ---------- */
W.sticker = { title:"Sticker", w:150, h:150, min:56, bare:true, square:true, init:{ k:"", r:0 },
  render(el, d){ el.innerHTML = `<div class="stk" style="--r:${d.r || 0}deg">${Sticker.svg(d.k)}</div>`; } };
function openStickers(){ const o = Sticker.isOpen; closePops(); if (o) return;
  Sticker.open(k => addWidget("sticker", { k, r: Math.round(Math.random()*12 - 6) })); }

/* ---------- Hintergründe (siehe hintergruende.js) ---------- */
const BG = Hintergruende.init({ store, shrink });
function applyBg(){
  board.style.background = BG.css(state.bg, Math.min(2560, Math.round(screen.width * (devicePixelRatio || 1))));
  $("#credit").innerHTML = BG.credit(state.bg);
}
function renderBgs(){ BG.render($("#bgList"), { current: state.bg, pick: k => { state.bg = k; persist(); applyBg(); renderBgs(); } }); }
setInterval(() => { if (cur && state.bg === "auto") applyBg(); }, 36e5);
$("#bgClose").onclick = () => $("#bgPop").hidden = true;

/* ---------- Dock ---------- */
const DOCK = [["timer","Timer"],["clock","Uhr"],["stopwatch","Stoppuhr"],["names","Name"],["groups","Gruppen"],["noise","Lärm"],["light","Ampel"],["symbol","Arbeitsform"],
  ["text","Text"],["draw","Zeichnen"],["qr","QR-Code"],["dice","Würfel"],["calendar","Kalender"],["poll","Umfrage"],["image","Bild"],["countdown","Countdown"],["translate","Übersetzen"],["order","Reihenfolge"],["homework","Hausaufgaben"],["sticker","Sticker"],["h100","Hundertertafel"],["place","Stellenwerttafel"],["lclock","Lernuhr"]];
const MAIN0 = ["poll","names","noise","image","text","symbol","light","timer","clock"];
const TOOL_NAMES0 = Object.fromEntries(DOCK);
let MAIN = store.get("tafel.dockTools", MAIN0).filter(k => TOOL_NAMES0[k]);
if (!store.get("tafel.textInDock", false)){ if (!MAIN.includes("text")){ MAIN.splice(Math.min(4, MAIN.length), 0, "text"); store.set("tafel.dockTools", MAIN); } store.set("tafel.textInDock", true); }
let dockEdit = false;
const dk = k => `<button class="dk" data-add="${k}" title="${TOOL_NAMES0[k]} hinzufügen">${svg(k)}${TOOL_NAMES0[k]}</button>`;
/* ⋮-Menü und Verkleinern sitzen rechts in der Leiste (Pipo 1.12.). Ist die Leiste ausgeblendet,
   bleibt nur der Knopf zum Wieder-Einblenden unten in der Mitte stehen (#corner). */
document.body.appendChild($("#tmenu"));
function placeCornerBtns(){
  const off = $("#dock").classList.contains("hide"), end = $("#dkend");
  if (!off && end) end.append($("#moreBtn"), $("#miniBtn")); else $("#corner").append($("#miniBtn"));
  document.body.classList.toggle("barsoff", off);
}
function renderDock(){
  const open = !$("#morePop").hidden;
  $("#corner").append($("#moreBtn"), $("#miniBtn"));
  $("#dock").innerHTML =
    `<div class="modes"><button data-mode="ink" aria-pressed="${document.body.classList.contains("inking")}" title="Zeichnen (D)" aria-label="Zeichnen">${svg("pen")}</button><button data-mode="sel" aria-pressed="${!document.body.classList.contains("inking")}" title="Auswählen" aria-label="Auswählen">${svg("pointer")}</button></div>` +
    `<button class="dk" data-bgp>${svg("bg")}Hintergrund</button>` + MAIN.map(dk).join("") +
    `<button class="dk" data-more aria-pressed="${open}">${svg("apps")}Mehr</button><span class="dksep" aria-hidden="true"></span><div class="dkend" id="dkend"></div>`;
  placeCornerBtns();
  const groups = folders(!dockEdit), fn = store.get("tafel.folderNames", {});
  const fname = g => esc(fn[g.id] || g.name);
  const pinBtn = k => `<button class="dk ed" data-pin="${k}" aria-pressed="${MAIN.includes(k)}">${svg(k)}${TOOL_NAMES0[k]}<em>${MAIN.includes(k) ? "−" : "+"}</em></button>`;
  const g0 = groups.find(g => g.id === openFolder);
  if (dockEdit) $("#moreGrid").innerHTML = groups.map(g => `<div class="fsec"><input class="fname" data-fid="${g.id}" value="${fname(g)}" aria-label="Name des Ordners"><div class="fgrid">${g.tools.map(pinBtn).join("")}</div></div>`).join("");
  else if (g0) $("#moreGrid").innerHTML = `<div class="fopen"><div class="fhead" data-fback role="button" tabindex="0" title="Zurück zu den Ordnern"><button class="fback" aria-label="Zurück">${svg("left")}</button><b>${fname(g0)}</b></div><div class="fgrid">${g0.tools.map(dk).join("")}</div></div>`;
  else $("#moreGrid").innerHTML = `<div class="fgrid folders">${groups.map(g => `<button class="fold" data-folder="${g.id}"><span class="fmini">${g.tools.slice(0, 9).map(k => `<i data-add-ic="${k}">${svg(k)}</i>`).join("")}</span>${fname(g)}</button>`).join("")}</div>`;
  $("#moreGrid").classList.toggle("flat", !!dockEdit || !!g0);
  $("#moreEdit").textContent = dockEdit ? "Fertig" : "Leiste anpassen";
  $("#morePop").classList.toggle("editing", dockEdit);
  try { applyCaps(); } catch {}
  placeMore();
}
/* Ordner im «Mehr»-Fenster, wie auf dem Handy. Unbekannte Werkzeuge landen in «Weitere». */
const FOLDERS = [
  { id:"zeit", name:"Zeit", tools:["timer","stopwatch","clock","lclock","countdown","calendar","schedule","homework"] },
  { id:"klasse", name:"Klasse", tools:["names","groups","order","seats","jobs","reward","hands","poll"] },
  { id:"inhalte", name:"Inhalte", tools:["text","image","translate","sticker","cards","qr"] },
  { id:"signale", name:"Signale", tools:["light","noise","symbol"] },
  { id:"mathe", name:"Mathe", tools:["dice","h100","place","ruler","geo","numline"] }
];
let openFolder = null;
/* hideMain: Werkzeuge, die schon in der Leiste sind, erscheinen im Mehr-Menü nicht nochmals */
function folders(hideMain){
  const have = new Set(DOCK.map(x => x[0]).filter(k => !(hideMain && MAIN.includes(k)))), used = new Set();
  const out = FOLDERS.map(f => ({ ...f, tools: f.tools.filter(k => have.has(k) && (used.add(k), true)) })).filter(f => f.tools.length);
  const rest = [...have].filter(k => !used.has(k) && k !== "draw"); if (rest.length) out.push({ id:"weitere", name:"Weitere", tools:rest });
  return out;
}
function placeMore(){
  const p = $("#morePop"), m = $("#dock [data-more]"); if (p.hidden || !m) return;
  const r = m.getBoundingClientRect(), w = p.offsetWidth;
  p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width/2 - w/2)) + "px";
}
$("#moreEdit").onclick = () => { dockEdit = !dockEdit; openFolder = null; renderDock(); };
$("#moreGrid").addEventListener("change", e => { const i = e.target.closest("[data-fid]"); if (!i) return; const fn = store.get("tafel.folderNames", {}); const v = i.value.trim();
  if (v) fn[i.dataset.fid] = v; else delete fn[i.dataset.fid]; store.set("tafel.folderNames", fn); });
$("#morePop").onclick = e => {
  const fo = e.target.closest("[data-folder]"); if (fo){ openFolder = fo.dataset.folder; renderDock(); return; }
  if (e.target.closest("[data-fback]")){ openFolder = null; renderDock(); return; }
  const pin = e.target.closest("[data-pin]");
  if (pin){ const k = pin.dataset.pin; MAIN = MAIN.includes(k) ? MAIN.filter(x => x !== k) : [...MAIN, k];
    store.set("tafel.dockTools", MAIN); renderDock(); return; }
  const b = e.target.closest("[data-add]"); if (b){ addWidget(b.dataset.add); $("#morePop").hidden = true; dockEdit = false; renderDock(); } };
function toggleFull(){ if (document.fullscreenElement) document.exitFullscreen?.().catch(()=>{}); else document.documentElement.requestFullscreen?.().catch(()=>{}); }
function closePops(){ ["#bgPop","#keysPop","#morePop","#tmenu"].forEach(x => $(x).hidden = true); Sticker.close(); }
$("#dock").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.mode) setInk(b.dataset.mode === "ink");
  else if (b.dataset.add) addWidget(b.dataset.add);
  else if ("bgp" in b.dataset){ const o = $("#bgPop").hidden; closePops(); renderBgs(); $("#bgPop").hidden = !o; }
  else if ("more" in b.dataset){ const o = $("#morePop").hidden; closePops(); dockEdit = false; openFolder = null; $("#morePop").hidden = !o; renderDock(); }
  else if ("hide" in b.dataset) setBars(false);
};
renderDock();
$("#fullBtn").onclick = toggleFull;
$("#moreBtn").onclick = () => { const o = $("#tmenu").hidden; closePops(); $("#tmenu").hidden = !o;
  if (o){ const r = $("#moreBtn").getBoundingClientRect(), t = $("#tmenu"); t.style.right = Math.max(8, innerWidth - r.right - 6) + "px"; t.style.bottom = (innerHeight - r.top + 16) + "px"; }
  if (cur){ $("#tmName").textContent = cur.name; $("#tmPages").textContent = cur.pages.length === 1 ? "1 Seite" : `${cur.pages.length} Seiten`; }
  $('[data-m="delpage"]').hidden = !cur || cur.pages.length < 2;
  $('[data-m="fav"]').lastChild.textContent = cur?.fav ? "Lesezeichen entfernen" : "Lesezeichen setzen"; };
let clearArmed = 0;
$("#tmenu").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return;
  if (b.dataset.m === "keys"){ closePops(); $("#keysPop").hidden = false; }
  else if (b.dataset.m === "fav" && cur){ cur.fav = !cur.fav; saveBoards(); closePops(); }
  else if (b.dataset.m === "clear"){
    if (Date.now() - clearArmed < 3000){ [...live.keys()].forEach(remove); state.ink = ""; drawInk(); persist(); clearArmed = 0; b.lastChild.textContent = "Seite leeren"; closePops(); }
    else { clearArmed = Date.now(); b.lastChild.textContent = "Wirklich leeren?"; setTimeout(() => b.lastChild.textContent = "Seite leeren", 3000); } }
  else if (b.dataset.m === "delpage"){
    if (b.dataset.armed){ delete b.dataset.armed; b.lastChild.textContent = "Seite löschen"; deletePage(); closePops(); }
    else { b.dataset.armed = 1; b.lastChild.textContent = "Seite wirklich löschen?"; setTimeout(() => { delete b.dataset.armed; b.lastChild.textContent = "Seite löschen"; }, 3000); } }
  else if (b.dataset.m === "print"){ closePops(); unfocus(); setTimeout(() => print(), 50); }
  else if (b.dataset.m === "png"){ closePops(); exportPng(); }
  else if (b.dataset.m === "rename" && cur){ const i = document.createElement("input"); i.value = cur.name; i.setAttribute("aria-label","Name der Tafel"); $("#tmName").replaceWith(i); i.focus(); i.select();
    const done = () => { if (!i.isConnected) return; cur.name = i.value.trim() || cur.name; persist(); const nb = document.createElement("b"); nb.id = "tmName"; nb.textContent = cur.name; i.replaceWith(nb); };
    i.onkeydown = e => { if (e.key === "Enter") done(); }; i.onblur = done; }
};
$("#pager").onclick = e => { const b = e.target.closest("[data-pg]"); if (!b || b.disabled) return;
  if (b.dataset.pg === "add") addPage();
  else if (b.dataset.pg === "del"){ /* zweimal tippen: erst fragen, dann löschen */
    if (b.classList.contains("armed")){ b.classList.remove("armed"); deletePage(); }
    else { b.classList.add("armed"); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("armed"), 3000); } }
  else gotoPage(cur.pageIdx + +b.dataset.pg); };

/* ---------- Seiten ---------- */
function pagesOf(b){ if (!b.pages){ b.pages = [b.state || { bg:"g1", widgets:[] }]; b.pageIdx = 0; delete b.state; } return b.pages; }
function renderPager(){ if (!cur) return; const n = cur.pages.length, i = cur.pageIdx;
  $("#pgn").textContent = `${i+1} / ${n}`; const del = $('[data-pg="del"]'); del.hidden = n < 2; del.classList.remove("armed"); $('[data-pg="-1"]').disabled = i === 0; $('[data-pg="1"]').disabled = i >= n-1; }
function showPage(){ unmountAll(); state = cur.pages[cur.pageIdx]; z = 10; fitBoard(); applyBg(); state.widgets.forEach(mount); (cur.pinned || []).forEach(mount); drawInk(); renderPager(); persist(); }
function gotoPage(i){ if (!cur || i < 0 || i >= cur.pages.length || i === cur.pageIdx) return; persist(); cur.pageIdx = i; showPage(); }
function addPage(){ if (!cur) return; persist(); cur.pages.splice(cur.pageIdx + 1, 0, { bg: state.bg, widgets: [], ink: "" }); cur.pageIdx++; showPage(); }
function deletePage(){ if (!cur || cur.pages.length < 2) return; cur.pages.splice(cur.pageIdx, 1); cur.pageIdx = Math.max(0, cur.pageIdx - 1); showPage(); }

/* ---------- Tafel als Bild speichern ---------- */
async function exportPng(){
  if (!window.html2canvas) return;
  unfocus(); document.body.classList.add("exporting");
  try{
    const c = await html2canvas(document.body, { useCORS:true, backgroundColor:null, scale: Math.min(2, devicePixelRatio || 1),
      ignoreElements: n => ["dock","tr","pager","inkbar","menu","showDock","eraseCur","credit"].includes(n.id) || n.classList?.contains("pop") });
    const a = document.createElement("a"); a.download = `${(cur?.name || "Tafel").replace(/[^\wäöüÄÖÜ .-]/g, "")} Seite ${cur ? cur.pageIdx + 1 : 1}.png`;
    a.href = c.toDataURL("image/png"); a.click();
  }catch(e){ console.warn(e); }
  document.body.classList.remove("exporting");
}

/* ---------- Zeichnen über die ganze Tafel ---------- */
const ink = $("#ink"), ictx = ink.getContext("2d");
const INK_COLS = ["#ffffff","#1d2321","#e5484d","#f2b632","#2f9e5b","#2d6a8f"];
let inkColor = store.get("tafel.inkColor", "#ffffff"), inkSize = store.get("tafel.inkSize", 5), eraseSize = store.get("tafel.eraseSize", 40), inkErase = false;
const myCols = () => (store.get("tafel.myColors", []) || []).map(safeCol).filter(Boolean);
function renderInkbar(){
  const own = myCols();
  $("#inkbar").innerHTML = `<div class="iks">` + [...INK_COLS, ...own].map(c => `<button class="sw${own.includes(c) && !INK_COLS.includes(c) ? " own" : ""}" data-ic="${c}" style="background:${c}" aria-label="Farbe ${c}" title="${own.includes(c) ? "Eigene Farbe (Rechtsklick entfernt)" : ""}"></button>`).join("") +
    `<label class="sw mix" title="Eigene Farbe mischen" aria-label="Eigene Farbe mischen"><input type="color" value="${esc(inkColor)}">+</label></div>` +
    `<label class="iksz"><span id="szLbl">${inkErase ? "Radierer" : "Stift"}</span><input type="range" id="inkSz" min="${inkErase ? 10 : 1}" max="${inkErase ? 160 : 40}" value="${inkErase ? eraseSize : inkSize}"><i id="szDot"></i></label>` +
    `<button class="b" data-ie>${svg("eraser").replace('<svg','<svg style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;vertical-align:-4px"')} Radierer</button><button class="b" data-iclr>Alles löschen</button>`;
  const r = $("#inkSz"); r.oninput = () => { if (inkErase){ eraseSize = +r.value; store.set("tafel.eraseSize", eraseSize); } else { inkSize = +r.value; store.set("tafel.inkSize", inkSize); } szDot(); };
  const mix = $("#inkbar .mix input");
  mix.oninput = () => { inkColor = mix.value; inkErase = false; inkUi(); };
  mix.onchange = () => { const c = mix.value.toLowerCase(); if (!INK_COLS.includes(c)){ store.set("tafel.myColors", [c, ...myCols().filter(x => x !== c)].slice(0, 8)); }
    inkColor = c; store.set("tafel.inkColor", c); inkErase = false; renderInkbar(); };
  inkUi();
}
function szDot(){ const d = $("#szDot"); if (!d) return; const v = inkErase ? eraseSize : inkSize, px = Math.min(32, Math.max(3, v * (inkErase ? .25 : .8)));
  d.style.width = d.style.height = px + "px"; d.style.background = inkErase ? "transparent" : inkColor; d.style.borderColor = inkErase ? "var(--muted)" : "transparent"; }
function inkUi(){ document.querySelectorAll("#inkbar [data-ic]").forEach(b => b.setAttribute("aria-pressed", !inkErase && b.dataset.ic === inkColor));
  $("#inkbar [data-ie]").setAttribute("aria-pressed", inkErase);
  const r = $("#inkSz"); if (r){ r.min = inkErase ? 10 : 1; r.max = inkErase ? 160 : 40; r.value = inkErase ? eraseSize : inkSize; $("#szLbl").textContent = inkErase ? "Radierer" : "Stift"; }
  szDot(); ink.style.cursor = inkErase ? "none" : "crosshair"; if (!inkErase) $("#eraseCur").hidden = true; }
$("#inkbar").onclick = e => { const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.ic){ inkColor = b.dataset.ic; store.set("tafel.inkColor", inkColor); inkErase = false; }
  else if ("ie" in b.dataset) inkErase = !inkErase; else if ("iclr" in b.dataset){ ictx.clearRect(0,0,ink.width,ink.height); state.ink = ""; persist(); }
  inkUi(); };
$("#inkbar").oncontextmenu = e => { const b = e.target.closest(".sw.own"); if (!b) return; e.preventDefault();
  store.set("tafel.myColors", myCols().filter(x => x !== b.dataset.ic)); renderInkbar(); };
renderInkbar();
function setInk(on){ document.body.classList.toggle("inking", on); $("#inkbar").hidden = !on;
  document.querySelectorAll("#dock [data-mode]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.mode === "ink") === on)); if (on){ unfocus(); inkUi(); } }
function sizeInk(){ const dpr = devicePixelRatio || 1; ink.width = innerWidth*dpr; ink.height = innerHeight*dpr; ictx.setTransform(dpr,0,0,dpr,0,0); }
function drawInk(){ sizeInk(); ictx.clearRect(0,0,innerWidth,innerHeight); if (state.ink){ const im = new Image(); im.onload = () => ictx.drawImage(im, 0, 0, VZ < 1 ? (state.vw || innerWidth) * VZ : innerWidth, VZ < 1 ? (state.vh || innerHeight) * VZ : innerHeight); im.src = state.ink; } }
let inkLast = null;
ink.addEventListener("pointerdown", e => { inkLast = [e.clientX, e.clientY]; ink.setPointerCapture(e.pointerId); });
ink.addEventListener("pointermove", e => { moveEraseCur(e); if (!inkLast) return;
  ictx.globalCompositeOperation = inkErase ? "destination-out" : "source-over"; ictx.strokeStyle = inkColor; ictx.lineWidth = inkErase ? eraseSize : inkSize; ictx.lineCap = ictx.lineJoin = "round";
  ictx.beginPath(); ictx.moveTo(...inkLast); ictx.lineTo(e.clientX, e.clientY); ictx.stroke(); inkLast = [e.clientX, e.clientY]; });
function moveEraseCur(e){ const c = $("#eraseCur"); if (!inkErase){ c.hidden = true; return; }
  c.hidden = false; c.style.width = c.style.height = eraseSize + "px"; c.style.transform = `translate(${e.clientX - eraseSize/2}px,${e.clientY - eraseSize/2}px)`; }
ink.addEventListener("pointerleave", () => $("#eraseCur").hidden = true);
const inkUp = () => { if (!inkLast) return; inkLast = null; state.ink = ink.toDataURL(); persist(); };
ink.addEventListener("pointerup", inkUp); ink.addEventListener("pointercancel", inkUp);
addEventListener("resize", () => { if (cur) drawInk(); });
$("#showDock").onclick = () => setBars(true);
$("#miniBtn").onclick = () => setBars($("#dock").classList.contains("hide"));
board.addEventListener("pointerdown", e => { closePops(); if (e.target === board){ document.querySelectorAll(".w.active").forEach(x => x.classList.remove("active")); document.body.classList.remove("focus"); syncWbar(); document.querySelectorAll(".w.spot").forEach(x => x.classList.remove("spot")); $("#bgPop").hidden = true; } });
/* ---------- Tastenkürzel ---------- */
const KEYS_TOOLS = { t:"timer", u:"clock", s:"stopwatch", n:"names", g:"groups", m:"noise", a:"light", r:"symbol", o:"text", z:"draw", q:"qr", w:"dice", k:"calendar", p:"poll", b:"image", i:"sticker" };
const KEY_HELP = [
  ["L","Werkzeugleiste und Menü aus- oder einblenden"],["F","Vollbild ein oder aus"],["H","Hintergrund wählen"],["D","Zeichnen über die ganze Tafel ein oder aus"],["← →","Vorherige oder nächste Seite"],
  ["Leertaste","Gewähltes Fenster bedienen: Timer starten, Name ziehen, würfeln …"],["Entf","Gewähltes Fenster schliessen"],
  ["Esc","Auswahl aufheben, Fenster wie diese schliessen"],["?","Diese Übersicht"]
];
const TOOL_NAMES = Object.fromEntries(DOCK);
function applyCaps(){
  Object.entries(KEYS_TOOLS).forEach(([k,t]) => document.querySelectorAll(`#dock [data-add="${t}"], #moreGrid [data-add="${t}"]`).forEach(b => { b.title = `${TOOL_NAMES[t]} hinzufügen (${k.toUpperCase()})`;  }));
  /* Tastenkürzel nur noch im Tooltip und unter ⋮ › Tastenkürzel (Pipo 30.11.) */
}
applyCaps();
/* Beim ersten Besuch die Übersicht einmal zeigen */
function firstVisit(){
  if (store.get("tafel.keysSeen", false) || matchMedia("(hover: none)").matches || document.body.classList.contains("locked") || document.body.classList.contains("home")) return false;
  $("#keysPop").hidden = false; store.set("tafel.keysSeen", true); return true;
}
if (!firstVisit()){ const mo = new MutationObserver(() => { if (firstVisit() || store.get("tafel.keysSeen", false)) mo.disconnect(); }); mo.observe(document.body, { attributes:true, attributeFilter:["class"] }); }
$("#keysList").innerHTML = KEY_HELP.map(([k,t]) => `<kbd>${k}</kbd><span>${t}</span>`).join("") +
  `<span class="kh">Werkzeug öffnen</span>` + Object.entries(KEYS_TOOLS).map(([k,t]) => `<kbd>${k.toUpperCase()}</kbd><span>${TOOL_NAMES[t]}</span>`).join("");
function setBars(show){
  ["#dock","#menu","#tr","#pager"].forEach(x => $(x).classList.toggle("hide", !show)); $("#showDock").hidden = true; if (!show){ closePops(); setInk(false); }
  const mb = $("#miniBtn"); mb.classList.toggle("off", !show); mb.title = show ? "Leisten ausblenden (L)" : "Leisten zeigen (L)"; mb.setAttribute("aria-label", show ? "Leisten ausblenden" : "Leisten zeigen");
  placeCornerBtns();
  mb.innerHTML = show ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 6-6M10 19v-5H5M20 4l-6 6M14 5v5h5"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 14-6 6M4 15v5h5M14 10l6-6M15 4h5v5"/></svg>';
}
function unfocus(){ document.querySelectorAll(".w.active").forEach(x => x.classList.remove("active")); document.body.classList.remove("focus"); syncWbar(); }
addEventListener("keydown", e => {
  const t = e.target, typing = t.closest && t.closest("input, textarea, select, [contenteditable='true']");
  if (!typing && (e.ctrlKey || e.metaKey) && activeW() && !document.body.classList.contains("home")){
    const a = { ArrowUp:"front", ArrowDown:"back" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (a){ wAction(a); e.preventDefault(); return; } }
  if (!typing && e.shiftKey && !e.ctrlKey && !e.metaKey && activeW()){
    const a = { P:"pin", S:"spot", L:"lock" }[e.key.toUpperCase()]; if (a){ wAction(a); e.preventDefault(); return; } }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (t.closest && (t.closest("input, textarea, select, [contenteditable='true']"))){ if (e.key === "Escape") t.blur(); return; }
  if (document.body.classList.contains("locked") || document.body.classList.contains("home")) return;
  if (!$("#keysPop").hidden && !["Shift","Control","Alt","Meta","CapsLock"].includes(e.key)){ $("#keysPop").hidden = true; e.preventDefault(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const active = document.querySelector(".w.active");
  if (k === "Escape"){ if (document.body.classList.contains("inking")) setInk(false); else if ((["#keysPop","#bgPop","#morePop","#tmenu"].some(x => !$(x).hidden) || Sticker.isOpen)) closePops(); else unfocus(); return; }
  if (k === "e" && active){ wAction("set"); return; }
  if (k === "d"){ setInk(!document.body.classList.contains("inking")); return; }
  if ((k === "ArrowLeft" || k === "ArrowRight") && !active){ gotoPage(cur.pageIdx + (k === "ArrowRight" ? 1 : -1)); return; }
  if (k === "?"){ $("#keysPop").hidden = !$("#keysPop").hidden; $("#bgPop").hidden = true; e.preventDefault(); return; }
  if (k === "l"){ setBars($("#dock").classList.contains("hide")); return; }
  if (k === "f"){ toggleFull(); return; }
  if (k === "h"){ const o = $("#bgPop").hidden; closePops(); renderBgs(); $("#bgPop").hidden = !o; return; }
  if ((k === "Delete" || k === "Backspace") && active){ const id = [...live].find(([,L]) => L.el === active)?.[0]; if (id) remove(id); e.preventDefault(); return; }
  if (k === " " && active){ const b = active.querySelector("[data-go],[data-pick],[data-roll],[data-mix]"); if (b){ b.click(); e.preventDefault(); } return; }
  if (KEYS_TOOLS[k]) addWidget(KEYS_TOOLS[k]);
});
$("#keysClose").onclick = () => $("#keysPop").hidden = true;
addEventListener("resize", () => { if (cur && !document.body.classList.contains("home")) fitBoard(); });
addEventListener("resize", () => setTimeout(syncWbar)); addEventListener("resize", () => allW().forEach(w => { const L = live.get(w.id); if (L){ clamp(w); place(w, L.el); } }));

/* Konto (konto/konto.js): Nach dem Anmelden steht der Name aus dem Konto in «tafel.name», Begrüssung neu zeichnen */
addEventListener("konto", () => { if (started && document.body.classList.contains("home")) renderHome(); });
/* Name auf der Tafel geändert, aber schon vergeben: kurz darauf hinweisen */
addEventListener("konto-name-vergeben", e => {
  const h = document.querySelector("#hmain .hello h1"); if (!h) return;
  const m = document.createElement("div"); m.className = "date"; m.style.color = "var(--berry, #b8432f)";
  m.textContent = `Der Name «${e.detail.name}» ist schon vergeben. Bitte wähle einen anderen.`;
  h.after(m); setTimeout(() => m.remove(), 6000);
});

/* Die Tafel startet erst, wenn die Anmeldung (anmeldung.js) sie freigibt. */
let started = false;
window.startBoard = () => {
  if (started) return; started = true;
  document.body.classList.remove("locked");
  route();
};

/* =====================================================================
   ÜBERSICHT: Begrüssung, Vorlagen, gespeicherte Tafeln, Klassenlisten, Hintergründe
   ===================================================================== */
function unmountAll(){ live.forEach(L => { L.cleanup?.(); L.el.remove(); }); live.clear(); unfocus(); $("#wset").hidden = true; }
function openBoard(id){
  const b = boards.find(x => x.id === id); if (!b){ showHome(); return; }
  if (cur === b && !document.body.classList.contains("home")) return;
  unmountAll(); cur = b; pagesOf(b); if (!(b.pageIdx < b.pages.length)) b.pageIdx = 0;
  document.body.classList.remove("home"); $("#home").hidden = true; setBars(true); setInk(false);
  showPage();
  if (location.hash !== "#tafel-" + id) history.replaceState(null, "", "#tafel-" + id);
  firstVisit();
}
function showHome(){
  if (document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
  unmountAll(); cur = null; closePops(); setInk(false);
  document.body.classList.add("home"); $("#home").hidden = false; renderHome();
}
function route(){
  if (!started) return;
  const m = location.hash.match(/^#tafel-([a-z0-9]+)$/);
  if (location.hash === "#klassenlisten"){ sec = "klassen"; history.replaceState(null, "", location.pathname); }
  if (m && boards.some(b => b.id === m[1])) openBoard(m[1]); else showHome();
}
addEventListener("hashchange", route);

/* ---------- Vorlagen ---------- */
function layout(items){
  const vw = innerWidth, vh = innerHeight, top = 76, bot = 104, H = vh - top - bot;
  return items.map(([type, fx, fy, fw, fh, d]) => ({ id: uid(), type, x: Math.round(16 + fx*(vw-32)), y: Math.round(top + fy*H),
    w: Math.round(fw*(vw-32)), h: Math.round(fh*H), d: Object.assign(structuredClone(W[type].init), d || {}) }));
}
function newBoard(){
  const t = null; let n = 1; while (boards.some(b => b.name === "Tafel " + n)) n++; const name = "Tafel " + n; /* keine Zeitstempel sichtbar (Pipo 1.12.) */
  const b = { id: uid(), name, created: Date.now(), used: Date.now(),
    pageIdx: 0, pages: [{ bg: t ? t.bg : store.get("tafel.defaultBg", "n_meer"), widgets: t ? layout(t.items) : [], vw: innerWidth, vh: innerHeight, ink: "" }] };
  boards.push(b); saveBoards(); location.hash = "tafel-" + b.id;
}

/* ---------- Vorschaubildchen ---------- */
function bgCss(v, w){ return BG.css(v, w); }
function thumb(st){
  /* Alles massstabsgetreu in die Vorschau einpassen, auch Fenster, die über den Bildschirm hinausragen (z. B. vom Handy) */
  const ws = st.widgets || [];
  const x0 = Math.min(0, ...ws.map(w => w.x)), y0 = Math.min(0, ...ws.map(w => w.y));
  const vw = Math.max(st.vw || 1440, ...ws.map(w => w.x + w.w)) - x0, vh = Math.max(st.vh || 900, ...ws.map(w => w.y + w.h)) - y0;
  const k = Math.max(vw / 16, vh / 10) / .86, fw = 16 * k, fh = 10 * k; // Seitenverhältnis 16:10, ringsum etwas Abstand zum Rand
  const mx = (fw - vw) / 2 / fw, my = (fh - vh) / 2 / fh, p = v => (v * 100).toFixed(2) + "%";
  const rects = ws.map(w => `<i style="left:${p(mx + (w.x - x0) / fw)};top:${p(my + (w.y - y0) / fh)};width:${p(w.w / fw)};height:${p(w.h / fh)}">${ICON[w.type] ? svg(w.type) : ""}</i>`).join("");
  const inkImg = st.ink ? `<img src="${st.ink}" alt="" style="position:absolute;left:${p(mx - x0 / fw)};top:${p(my - y0 / fh)};width:${p((st.vw || 1440) / fw)};height:${p((st.vh || 900) / fh)}">` : "";
  return `<div class="thumb" style="background:${bgCss(st.bg, 480)}"><span class="tin">${inkImg}${rects}</span></div>`;
}
function ago(ts){
  const d0 = new Date(); d0.setHours(0,0,0,0); const d = new Date(ts); d.setHours(0,0,0,0);
  const n = Math.round((d0 - d) / 864e5);
  return n <= 0 ? "heute" : n === 1 ? "gestern" : n < 30 ? `vor ${n} Tagen` : new Date(ts).toLocaleDateString("de-CH");
}

/* ---------- Seiten der Übersicht ---------- */
const openCls = new Set(); /* Klassenlisten, die gerade bearbeitet werden; alle anderen stehen zugeklappt als «Gespeichert» */
let sec = "tafeln", query = "", sortBy = store.get("tafel.sort", "used"), menuFor = null, renameId = null, delArmed = null;
const SECS = { tafeln:["grid","Alle Tafeln"], klassen:["lists","Klassenlisten"], pruefungen:["pruefung","Übungsprüfungen"], karten:["karten","Karteikarten"], hintergruende:["bg","Hintergründe"] };
/* Symbol für Karteikarten (Stapel); karteikarten.js nutzt es auch für das Tafel-Fenster */
ICON.karten = '<rect x="2" y="7" width="15" height="13" rx="2" /> <path d="M6 7V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /> <path d="M6 12h7" /> <path d="M6 15.5h4" />';
/* Symbol für Übungsprüfungen (Klemmbrett mit Haken), pruefungen.js */
ICON.pruefung = '<rect x="5" y="4" width="14" height="17" rx="2" /> <path d="M9 4V2.8h6V4" /> <path d="m9 11.5 2 2 4-4" /> <path d="M9 17h6" />';
/* Unbekannte Bereiche überspringen, damit eine alte und eine neue Datei zusammen nie die ganze Leiste leeren */
document.querySelectorAll(".hnav[data-sec]").forEach(b => { const x = SECS[b.dataset.sec]; if (x && ICON[x[0]]) b.innerHTML = svg(x[0]) + x[1]; });
function greet(){
  const h = new Date().getHours();
  return h < 5 ? ["Gute Nacht","moon"] : h < 11 ? ["Guten Morgen","sunrise"] : h < 17 ? ["Guten Tag","sun"] : h < 22 ? ["Guten Abend","sunset"] : ["Gute Nacht","moon"];
}
/* Digitaluhr rechts im Begrüssungsbanner (Pipo 2026-12-01): Stunden und Minuten, läuft live mit */
function hhmm(){ const d = new Date(); return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0"); }
setInterval(() => { const c = document.getElementById("hclock"); if (c){ const t = hhmm(); if (c.textContent !== t) c.textContent = t; } }, 1000);
function renderHome(){
  document.querySelectorAll(".hnav[data-sec]").forEach(b => b.setAttribute("aria-current", b.dataset.sec === sec));
  const m = $("#hmain");
  if (sec === "tafeln"){
    const [g, ic] = greet(), who = store.get("tafel.name", "");
    let list = boards.filter(b => b.name.toLowerCase().includes(query.toLowerCase()));
    list.sort(sortBy === "name" ? (a,b) => a.name.localeCompare(b.name, "de") : sortBy === "created" ? (a,b) => b.created - a.created : (a,b) => b.used - a.used);
    m.innerHTML = `<section>
      <div class="hello"><span class="hi">${svg(ic)}</span><div style="position:relative;z-index:1"><h1>${g}${who ? `, <button class="who" id="who" title="Namen ändern">${esc(who)}</button>` : ""}</h1>
        <div class="date">${new Date().toLocaleDateString("de-CH",{weekday:"long", day:"numeric", month:"long", year:"numeric"})}</div></div><time class="hclock" id="hclock" aria-label="Uhrzeit">${hhmm()}</time></div>
      ${boards.some(b => b.fav) ? `<div class="hh"><h2>Lesezeichen</h2></div>
      <div class="favs">${boards.filter(b => b.fav).sort((a,b) => a.name.localeCompare(b.name, "de")).map(b => `<button class="fav" data-open="${b.id}" aria-label="${esc(b.name)} öffnen">${thumb(pagesOf(b)[0])}<span>${esc(b.name)}</span></button>`).join("")}</div>` : ""}
      <div class="hh"><h2>Neu erstellen</h2></div>
      <div class="tpls"><button class="tpl new" data-new="">${svg("plus")}<b>Neue Tafel</b></button>
</div>
      <div class="hh"><h2>Meine Tafeln</h2><div class="htools">
        <label class="hsearch">${svg("search")}<input id="hq" type="search" placeholder="Suchen" value="${esc(query)}" aria-label="Tafeln suchen"></label>
        <select class="hsel" id="hsort" aria-label="Sortieren"><option value="used" ${sortBy==="used"?"selected":""}>Zuletzt benutzt</option><option value="created" ${sortBy==="created"?"selected":""}>Neueste zuerst</option><option value="name" ${sortBy==="name"?"selected":""}>Name A–Z</option></select>
      </div></div>
      ${list.length ? `<div class="boards">${list.map(b => `<div class="bcard">
          <button class="open" data-open="${b.id}" aria-label="${esc(b.name)} öffnen">${thumb(pagesOf(b)[0])}</button>
          <div class="row">${renameId === b.id ? `<input class="nm" id="rn" value="${esc(b.name)}" aria-label="Name der Tafel">` : `<span class="nm">${esc(b.name)}</span>`}
            <button class="hb bm" data-fav="${b.id}" aria-pressed="${!!b.fav}" title="${b.fav ? "Lesezeichen entfernen" : "Lesezeichen setzen"}" aria-label="Lesezeichen">${svg("bookmark")}</button>
            <button class="hb" data-more="${b.id}" aria-label="Weitere Aktionen">${svg("more")}</button></div>
          <div class="meta">${b.pages.length > 1 ? b.pages.length + " Seiten" : b.pages[0].widgets.length + " Fenster"}</div>
          ${menuFor === b.id ? `<div class="bmenu"><button data-ren="${b.id}">${svg("pencil")}Umbenennen</button>
            <button class="danger" data-del="${b.id}">${svg("trash")}${delArmed === b.id ? "Wirklich löschen?" : "Löschen"}</button></div>` : ""}
        </div>`).join("")}</div>` : `<div class="empty">${boards.length ? "Keine Tafel gefunden." : "Noch keine Tafel gespeichert."}</div>`}
    </section>`;
    const q = $("#hq"); q.oninput = () => { query = q.value; const pos = q.selectionStart; renderHome(); const n = $("#hq"); n.focus(); n.setSelectionRange(pos, pos); };
    $("#hsort").onchange = e => { sortBy = e.target.value; store.set("tafel.sort", sortBy); renderHome(); };
    const rn = $("#rn"); if (rn){ rn.focus(); rn.select();
      const done = () => { if (renameId === null) return; const b = boards.find(x => x.id === renameId); if (b && rn.value.trim()) b.name = rn.value.trim(); renameId = null; saveBoards(); renderHome(); };
      rn.onkeydown = e => { if (e.key === "Enter") done(); if (e.key === "Escape"){ renameId = null; renderHome(); } }; rn.onblur = done; }
  } else if (sec === "klassen"){
    const csort = store.get("tafel.csort", "new");
    let names = classNames(); names = csort === "name" ? names.sort((x,y) => x.localeCompare(y, "de")) : names.reverse();
    m.innerHTML = `<section>
      <div class="hello"><span class="hi" style="color:var(--basil)">${svg("lists")}</span><div style="position:relative;z-index:1"><h1>Klassenlisten</h1></div></div>
      <div class="hh"><h2>Listen erstellen und bearbeiten</h2>
        <select class="hsel" id="csort" aria-label="Sortieren"><option value="new" ${csort==="new"?"selected":""}>Neueste zuerst</option><option value="name" ${csort==="name"?"selected":""}>Name A–Z</option></select></div>
      <div class="clist"><button class="cnew" id="addCls" aria-label="Neue Klassenliste">${svg("plus")}<b>Neue Liste</b></button>
      ${names.map(n => `<div class="ccard${classes[n].length && !openCls.has(n) ? " closed" : ""}" data-cls="${esc(n)}">
        <div class="csum"><span class="cok" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9"/></svg></span>
          <span class="cinfo"><b>${esc(n)}</b><small><span class="ccount">${classes[n].length} Namen</span> · Gespeichert</small></span>
          <button class="cdots" type="button" data-cmenu aria-label="Optionen" aria-expanded="false">${svg("dots")}</button>
          <div class="cmenu"${delArmed === "c:" + n ? "" : " hidden"}><button type="button" data-copen>Bearbeiten</button><button type="button" class="danger" data-cdel2>${delArmed === "c:" + n ? "Wirklich löschen?" : "Löschen"}</button></div></div>
        <div class="cbody"><div class="cin">
        <input class="cn" value="${esc(n)}" aria-label="Name der Klasse">
        <textarea class="ct" aria-label="Namen, einer pro Zeile" placeholder="Namen einfügen, einer pro Zeile">${esc(classes[n].join("\n"))}</textarea>
        <div class="mini fimsg" hidden></div>
        <div class="row"><span>${classes[n].length} Namen</span><button class="b fimp" type="button" title="Liste aus PDF, Word, Excel oder Textdatei einfügen">${svg("upload")} Aus Datei</button><button class="b csave" type="button" data-csave>${svg("check")} Speichern</button><button class="b" data-cdel>${delArmed === "c:" + n ? "Wirklich löschen?" : "Löschen"}</button></div></div></div></div>`).join("")}</div></section>`;
    $("#csort").onchange = e => { store.set("tafel.csort", e.target.value); renderHome(); };
    m.querySelectorAll(".ccard").forEach(c => {
      const old = c.dataset.cls;
      const save = () => { const nn = $(".cn", c).value.trim() || c.dataset.cls, names = $(".ct", c).value.split("\n").map(x => x.trim()).filter(Boolean);
        const cur = c.dataset.cls;
        if (nn !== cur){ if (classes[nn]) $(".cn", c).value = cur; else { delete classes[cur]; c.dataset.cls = nn; } }
        classes[c.dataset.cls] = names; saveClasses(); $(".row span", c).textContent = `${names.length} Namen`; };
      $(".cn", c).onchange = save; $(".ct", c).oninput = save;
      /* Sichtbarer Speichern-Knopf (Pipo 1.12.): speichert Name und Namen sofort und bestätigt kurz */
      /* Nach dem Speichern klappt die Karte animiert zu und zeigt oben Name, Anzahl und einen Haken «Gespeichert» (Pipo 1.12.) */
      const sb = $("[data-csave]", c); sb.onclick = () => { save(); document.activeElement?.blur?.(); const n = c.dataset.cls;
        openCls.delete(n); $(".cinfo b", c).textContent = n; $(".ccount", c).textContent = `${(classes[n] || []).length} Namen`;
        c.classList.remove("fresh"); void c.offsetWidth; c.classList.add("closed", "fresh"); };
      if (!window.__cmClose){ window.__cmClose = 1; document.addEventListener("click", e => { if (!e.target.closest(".cmenu,[data-cmenu]")) document.querySelectorAll("#home .cmenu").forEach(x => x.hidden = true); }); }
      const cm = $(".cmenu", c), cmb = $("[data-cmenu]", c);
      cmb.onclick = e => { e.stopPropagation(); const open = cm.hidden; document.querySelectorAll("#home .cmenu").forEach(x => x.hidden = true); cm.hidden = !open; cmb.setAttribute("aria-expanded", open); };
      $("[data-cdel2]", c).onclick = e => { e.stopPropagation(); delCls(); };
      $("[data-copen]", c).onclick = () => { cm.hidden = true; openCls.add(c.dataset.cls); c.classList.remove("closed", "fresh"); setTimeout(() => $(".ct", c).focus({ preventScroll: true }), 260); };
      $(".ct", c).addEventListener("focus", () => openCls.add(c.dataset.cls));
      if (window.ListImport) ListImport.attach($(".fimp", c), { ta: $(".ct", c), msg: $(".fimsg", c) });
      const delCls = () => { const n = c.dataset.cls;
        if (delArmed === "c:" + n){ delete classes[n]; saveClasses(); delArmed = null; }
        else { delArmed = "c:" + n; setTimeout(() => { if (delArmed === "c:" + n){ delArmed = null; if (sec === "klassen") renderHome(); } }, 3000); }
        renderHome(); };
      $("[data-cdel]", c).onclick = delCls;
    });
    $("#addCls").onclick = () => { let i = 1, n = "Neue Liste"; while (classes[n]) n = "Neue Liste " + (++i); classes[n] = []; openCls.add(n); saveClasses(); renderHome(); m.querySelector(`.ccard[data-cls="${n}"] .ct`)?.focus(); };
  } else if (sec === "karten"){
    if (window.Karten) Karten.render(m); else m.innerHTML = "";
  } else if (sec === "pruefungen"){
    if (window.Pruefungen) Pruefungen.render(m); else m.innerHTML = "";
  } else {
    m.innerHTML = `<section><div class="hello"><span class="hi" style="color:var(--basil)">${svg("bg")}</span><div style="position:relative;z-index:1"><h1>Hintergründe</h1></div></div>
      <div class="hh"><h2>Hintergrund für neue Tafeln</h2></div><div id="hbgList" class="bgwide"></div></section>`;
    BG.render($("#hbgList"), { current: store.get("tafel.defaultBg", "n_meer"), wide: true, pick: k => { store.set("tafel.defaultBg", k); renderHome(); } });
  }
}
$("#home").addEventListener("click", e => {
  const t = e.target;
  const nav = t.closest(".hnav[data-sec]"); if (nav){ sec = nav.dataset.sec; menuFor = null; renderHome(); return; }
  if (t.closest("#who")){ const b = t.closest("#who"); const i = document.createElement("input"); i.className = "who"; i.value = b.textContent; b.replaceWith(i); i.focus(); i.select();
    const done = () => { store.set("tafel.name", i.value.trim()); renderHome(); }; i.onblur = done; i.onkeydown = e => { if (e.key === "Enter") i.blur(); }; return; }
  const n = t.closest("[data-new]"); if (n){ newBoard(n.dataset.new); return; }
  const fv = t.closest("#hmain [data-fav]"); if (fv){ const b = boards.find(x => x.id === fv.dataset.fav); if (b){ b.fav = !b.fav; saveBoards(); } renderHome(); return; }
  const o = t.closest("[data-open]"); if (o){ location.hash = "tafel-" + o.dataset.open; return; }
  const mo = t.closest("[data-more]"); if (mo){ menuFor = menuFor === mo.dataset.more ? null : mo.dataset.more; delArmed = null; renderHome(); return; }
  const r = t.closest("[data-ren]"); if (r){ renameId = r.dataset.ren; menuFor = null; renderHome(); return; }
  const du = t.closest("#hmain [data-dup]"); if (du){ const b = boards.find(x => x.id === du.dataset.dup); if (b){ const c = structuredClone(b); c.id = uid(); c.name = b.name + " (Kopie)"; c.created = c.used = Date.now(); boards.push(c); saveBoards(); } menuFor = null; renderHome(); return; }
  const de = t.closest("#hmain [data-del]"); if (de){ const id = de.dataset.del;
    if (delArmed === id){ boards = boards.filter(x => x.id !== id); saveBoards(); delArmed = null; menuFor = null; }
    else { delArmed = id; setTimeout(() => { if (delArmed === id){ delArmed = null; if (!$("#home").hidden) renderHome(); } }, 3000); }
    renderHome(); return; }
  const db = t.closest("[data-dbg]"); if (db){ store.set("tafel.defaultBg", db.dataset.dbg); renderHome(); return; }
  if (menuFor && !t.closest(".bmenu")){ menuFor = null; renderHome(); }
});
