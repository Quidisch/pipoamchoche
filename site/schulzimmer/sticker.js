/* Sticker für die Tafel: alle selbst als SVG gezeichnet (viewBox 0 0 120 120).
   Der weisse Rand und der Schatten kommen aus einem gemeinsamen Filter (#stkCut). */
(function(){
"use strict";
const FONT = `font-family="'Bricolage Grotesque','Segoe UI',system-ui,sans-serif" font-weight="800" text-anchor="middle"`;
const D = "#4a3418";            // Gesichtszüge
const Y = "#f9cf4a";            // Gesichtsfarbe

/* ---------- Bausteine ---------- */
function tx(s, y, maxW, max, fill = "#fff", f = .58, x = 60){
  const fs = Math.min(max, maxW / (s.length * f));
  return `<text x="${x}" y="${y}" dy=".35em" font-size="${fs.toFixed(1)}" fill="${fill}" ${FONT}>${s}</text>`;
}
function pts(cx, cy, R, r, n = 5, rot = -90){
  const p = [];
  for (let i = 0; i < 2*n; i++){ const a = (rot + i*180/n) * Math.PI/180, rr = i % 2 ? r : R; p.push([cx + rr*Math.cos(a), cy + rr*Math.sin(a)]); }
  return p;
}
const P = a => a.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
const star = (cx, cy, R, r, fill, n = 5, extra = "") => `<polygon points="${P(pts(cx, cy, R, r, n))}" fill="${fill}" stroke="${fill}" stroke-width="${Math.max(1, R/14).toFixed(1)}" stroke-linejoin="round" ${extra}/>`;
/* Stern mit zwei Farbtönen, wirkt leicht plastisch */
function facetStar(cx, cy, R, r, dark, light){
  const p = pts(cx, cy, R, r);
  let s = star(cx, cy, R, r, dark);
  for (let i = 0; i < 10; i += 2){ const a = p[i], b = p[(i+9) % 10]; s += `<polygon points="${P([[cx, cy], a, b])}" fill="${light}"/>`; }
  return s;
}
function scallop(cx, cy, R, n, d, fill){
  let s = "";
  for (let i = 0; i < n; i++){
    const a0 = i*2*Math.PI/n, a1 = (i+1)*2*Math.PI/n, am = (a0 + a1)/2;
    const p = a => [cx + R*Math.cos(a), cy + R*Math.sin(a)], c = [cx + (R + 2*d)*Math.cos(am), cy + (R + 2*d)*Math.sin(am)];
    if (!i) s += `M${p(a0).map(v => v.toFixed(1))}`;
    s += ` Q${c.map(v => v.toFixed(1))} ${p(a1).map(v => v.toFixed(1))}`;
  }
  return `<path d="${s}Z" fill="${fill}"/>`;
}
function banner(y, fill, dark, text, tfill = "#fff", w = 96){
  const l = 60 - w/2, r = 60 + w/2;
  return `<polygon points="${l-8},${y+5} ${l+10},${y+5} ${l+10},${y+31} ${l-8},${y+31} ${l-2},${y+18}" fill="${dark}"/>` +
    `<polygon points="${r+8},${y+5} ${r-10},${y+5} ${r-10},${y+31} ${r+8},${y+31} ${r+2},${y+18}" fill="${dark}"/>` +
    `<rect x="${l}" y="${y}" width="${w}" height="26" rx="4" fill="${fill}"/>` + tx(text, y + 13, w - 12, 17, tfill);
}
const sq = (fill) => `<rect x="6" y="6" width="108" height="108" rx="26" fill="${fill}"/>`;
const sign = (fill) => sq(fill) + `<rect x="13" y="13" width="94" height="94" rx="20" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5"/>`;
function fach(fill, icon, label){
  const L = Array.isArray(label) ? label : [label], n = L.length;
  const fs = Math.min(n === 1 ? 19 : n === 2 ? 16 : 14, ...L.map(t => 90 / (t.length * .63)));
  const ys = n === 1 ? [96] : n === 2 ? [86, 101] : [76, 90, 104], sc = n === 1 ? 1 : n === 2 ? .78 : .6, cy = n === 1 ? 48 : n === 2 ? 41 : 35;
  return sq(fill) + `<g transform="translate(60 ${cy}) scale(${sc}) translate(-60 -48)"><circle cx="60" cy="48" r="34" fill="#fff" opacity=".14"/>${icon}</g>` +
    L.map((t, i) => `<text x="60" y="${ys[i]}" dy=".35em" font-size="${fs.toFixed(1)}" fill="#fff" ${FONT}>${t}</text>`).join("");
}
const signal = (fill, icon, label) => sign(fill) + icon + tx(label, 92, 82, 19);
const face = (fill = Y) => `<circle cx="60" cy="60" r="52" fill="${fill}"/><ellipse cx="42" cy="28" rx="14" ry="7" fill="#fff" opacity=".28" transform="rotate(-28 42 28)"/>`;
const cheeks = `<circle cx="34" cy="70" r="7" fill="#f08a7a" opacity=".45"/><circle cx="86" cy="70" r="7" fill="#f08a7a" opacity=".45"/>`;
const heart = (cx, cy, s, fill) => `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0 9 C-7 4 -10 0 -10 -4 C-10 -8 -6 -10 -3 -9 C-1.5 -8.5 -.5 -7.5 0 -6 C.5 -7.5 1.5 -8.5 3 -9 C6 -10 10 -8 10 -4 C10 0 7 4 0 9Z" fill="${fill}"/>`;
const THUMB = `<rect x="34" y="50" width="12" height="28" rx="3"/><path d="M48 50 L58 32 Q61 26 66 28 Q70 30 68 38 L65 48 L80 48 Q87 48 86 56 L82 72 Q80 78 74 78 L48 78Z"/>`;

/* ---------- Sticker ---------- */
const S = {};
const CATS = [];
function cat(key, name, list){ CATS.push({ key, name, items: list.map(x => x[0]) }); list.forEach(([k, n, art]) => S[k] = { n, art }); }

cat("lob", "Lob", [
  ["super", "Super!", () => star(60, 60, 57, 46, "#f2b632", 14) + `<circle cx="60" cy="60" r="40" fill="#f7c948"/>` +
    star(30, 30, 7, 2.6, "#fff", 4) + star(92, 88, 6, 2.2, "#fff", 4) + tx("Super!", 60, 72, 26, "#7a4110")],
  ["toll", "Toll gemacht", () =>
    `<polygon points="44,74 30,116 44,108 52,118 62,78" fill="#2d6fb7"/><polygon points="76,74 90,116 76,108 68,118 58,78" fill="#2d6fb7"/>` +
    scallop(60, 50, 43, 16, 3.5, "#3b8fd8") + `<circle cx="60" cy="50" r="34" fill="#eaf3fd"/>` +
    tx("Toll", 41, 56, 22, "#1f4f86") + tx("gemacht", 60, 58, 20, "#1f4f86")],
  ["bravo", "Bravo!", () => `<rect x="8" y="14" width="104" height="72" rx="24" fill="#e8664f"/><path d="M34 82 L26 108 L56 84Z" fill="#e8664f"/>` +
    tx("Bravo!", 50, 86, 30)],
  ["wow", "Wow!", () => star(60, 64, 58, 30, "#e06a8f") + tx("Wow!", 66, 50, 20)],
  ["spitze", "Spitze!", () => `<circle cx="60" cy="60" r="54" fill="#3fae84"/>` +
    `<path d="M18 92 L48 46 L60 62 L74 40 L102 92Z" fill="#2b7d5e"/><path d="M74 40 L66 52 L71 50 L75 55 L79 50 L83 53Z" fill="#fff"/><path d="M48 46 L42 55 L46 54 L50 58 L53 52Z" fill="#fff"/>` +
    `<path d="M17 88 Q60 80 103 88 A54 54 0 0 1 17 88Z" fill="#6bb04a"/>` + tx("Spitze!", 26, 64, 22)],
  ["klasse", "Klasse!", () => star(60, 20, 11, 4.8, "#f2b632") + star(36, 26, 7, 3, "#f2b632") + star(84, 26, 7, 3, "#f2b632") +
    `<polygon points="2,52 22,52 22,84 2,84 10,68" fill="#1f7a6f"/><polygon points="118,52 98,52 98,84 118,84 110,68" fill="#1f7a6f"/>` +
    `<rect x="12" y="42" width="96" height="36" rx="6" fill="#2f9c8f"/>` + tx("Klasse!", 60, 84, 26) +
    star(60, 98, 8, 3.4, "#f2b632")],
  ["gut", "Gut gemacht", () => `<circle cx="60" cy="54" r="48" fill="#6bb04a"/><g fill="#fff" transform="translate(2 -6)">${THUMB}</g>` +
    banner(84, "#3f8a2c", "#2e6a1f", "Gut gemacht", "#fff", 100)],
  ["prima", "Prima!", () => facetStar(60, 50, 50, 22, "#f2b632", "#f7c948") +
    `<circle cx="52" cy="48" r="3.2" fill="${D}"/><circle cx="68" cy="48" r="3.2" fill="${D}"/><path d="M53 56 Q60 62 67 56" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>` +
    banner(84, "#e06a8f", "#b8486c", "Prima!")],
  ["weiter", "Weiter so!", () => `<circle cx="60" cy="54" r="48" fill="#2a3d66"/>` + star(26, 40, 4, 1.6, "#fff", 4) + star(92, 28, 5, 2, "#fff", 4) + star(86, 64, 3.5, 1.4, "#fff", 4) +
    `<g transform="rotate(35 60 50)"><path d="M50 66 Q60 92 70 66Z" fill="#f2b632"/><path d="M55 66 Q60 80 65 66Z" fill="#fff6dc"/>` +
    `<path d="M46 54 L34 72 L47 68Z" fill="#e8664f"/><path d="M74 54 L86 72 L73 68Z" fill="#e8664f"/>` +
    `<path d="M60 16 Q78 32 75 66 L45 66 Q42 32 60 16Z" fill="#eef2f7"/><circle cx="60" cy="42" r="8" fill="#3b8fd8" stroke="#2a3140" stroke-width="2.5"/></g>` +
    banner(84, "#f2b632", "#c98d1a", "Weiter so!", "#5a3a0c", 100)],
  ["sehrgut", "Sehr gut", () => `<polygon points="34,4 52,4 68,50 50,50" fill="#3b8fd8"/><polygon points="86,4 68,4 52,50 70,50" fill="#e8664f"/>` +
    `<circle cx="60" cy="78" r="36" fill="#f2b632"/><circle cx="60" cy="78" r="28" fill="#f7c948" stroke="#d99a1c" stroke-width="2.5"/>` +
    tx("Sehr", 70, 40, 16, "#7a4110") + tx("gut", 87, 40, 18, "#7a4110")],
  ["stark", "Stark!", () => `<polygon points="60,6 106,32 106,88 60,114 14,88 14,32" fill="#5a6fd1" stroke="#5a6fd1" stroke-width="8" stroke-linejoin="round"/>` +
    `<path d="M66 18 L42 56 L57 56 L51 82 L78 42 L62 42 L70 18Z" fill="#f7c948" stroke="#f7c948" stroke-width="3" stroke-linejoin="round"/>` + tx("Stark!", 97, 62, 18)],
  ["fleissig", "Fleissig", () => `<circle cx="60" cy="60" r="54" fill="#ffe7a3"/>` +
    `<ellipse cx="50" cy="34" rx="11" ry="16" fill="#fff" stroke="#9cc7e8" stroke-width="2" transform="rotate(-25 50 34)"/><ellipse cx="66" cy="32" rx="11" ry="16" fill="#fff" stroke="#9cc7e8" stroke-width="2" transform="rotate(20 66 32)"/>` +
    `<path d="M30 56 L20 60 L30 63Z" fill="${D}"/><ellipse cx="56" cy="58" rx="28" ry="19" fill="#f7c948"/>` +
    `<path d="M46 41 Q42 58 46 75 L54 77 Q50 58 54 39Z" fill="${D}"/><path d="M62 39 Q58 58 62 77 L69 75 Q66 58 69 41Z" fill="${D}"/>` +
    `<circle cx="86" cy="54" r="13" fill="${D}"/><circle cx="90" cy="51" r="3.4" fill="#fff"/><path d="M84 42 Q82 32 76 30 M92 42 Q96 32 102 32" fill="none" stroke="${D}" stroke-width="2.5" stroke-linecap="round"/>` +
    tx("Fleissig", 98, 68, 18, "#7a4110")],
  ["schoen", "Schön geschrieben", () => sq("#8a5cc7") +
    `<path d="M20 52 q8 -12 14 0 t14 0 t14 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>` +
    `<g transform="rotate(-32 70 34)"><rect x="46" y="27" width="44" height="14" fill="#f2b632"/><rect x="46" y="27" width="44" height="5" fill="#f7c948"/><rect x="90" y="27" width="10" height="14" rx="3" fill="#f4a3c0"/><rect x="87" y="27" width="5" height="14" fill="#c9d1db"/><path d="M46 27 L32 34 L46 41Z" fill="#f6d9b0"/><path d="M36 32 L32 34 L36 36Z" fill="#2a3140"/></g>` +
    tx("Schön", 76, 80, 22) + tx("geschrieben", 97, 92, 18)],
  ["danke", "Danke!", () => `<path d="M60 108 C20 82 6 60 10 38 C14 16 42 10 60 32 C78 10 106 16 110 38 C114 60 100 82 60 108Z" fill="#e5484d"/>` +
    `<ellipse cx="32" cy="34" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-35 32 34)"/>` + tx("Danke!", 58, 72, 24)]
]);

cat("faecher", "Fächer", [
  ["deutsch", "Deutsch", () => fach("#e8664f", `<path d="M22 30 Q40 22 58 31 L58 72 Q40 63 22 70Z M62 31 Q80 22 98 30 L98 70 Q80 63 62 72Z" fill="#fff"/><path d="M30 38 Q40 34 50 38 M30 46 Q40 42 50 46 M30 54 Q40 50 50 54 M70 38 Q80 34 90 38 M70 46 Q80 42 90 46 M70 54 Q80 50 90 54" fill="none" stroke="#f3b1a5" stroke-width="2.5" stroke-linecap="round"/>`, "Deutsch")],
  ["englisch", "Englisch", () => fach("#2f9c8f", `<rect x="20" y="24" width="80" height="42" rx="14" fill="#fff"/><path d="M38 64 L32 78 L52 64Z" fill="#fff"/>` + tx("Hello", 45, 64, 22, "#2f9c8f"), "Englisch")],
  ["franzoesisch", "Französisch", () => fach("#5a6fd1", `<rect x="16" y="24" width="88" height="42" rx="14" fill="#fff"/><path d="M80 64 L88 78 L68 64Z" fill="#fff"/>` + tx("Bonjour", 45, 74, 20, "#5a6fd1"), "Französisch")],
  ["mathe", "Mathematik", () => fach("#3b8fd8", `<path d="M34 34 h18 M43 25 v18 M68 34 h18 M37 55 l13 13 M50 55 l-13 13 M68 62 h18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="77" cy="54" r="3.4" fill="#fff"/><circle cx="77" cy="70" r="3.4" fill="#fff"/>`, "Mathematik")],
  ["nmg", "Natur, Mensch, Gesellschaft", () => fach("#3fae84", `<path d="M44 44 C44 32 54 26 62 26 C62 38 56 46 44 44Z M44 44 L54 34" fill="#bfe8d2" stroke="#fff" stroke-width="2" transform="translate(-2 6)"/><circle cx="52" cy="46" r="18" fill="none" stroke="#fff" stroke-width="6"/><path d="M65 59 L80 74" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`, ["Natur, Mensch,", "Gesellschaft"])],
  ["nt", "Natur und Technik", () => fach("#2f8fa8", `<path d="M50 22 H70 M54 22 V44 L36 72 Q34 78 40 78 H80 Q86 78 84 72 L66 44 V22" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M44 62 H76 L83 73 Q84 76 80 76 H40 Q36 76 37 73Z" fill="#7fd0e0"/><circle cx="56" cy="68" r="3" fill="#fff"/><circle cx="66" cy="64" r="2.2" fill="#fff"/>`, ["Natur und", "Technik"])],
  ["wah", "Wirtschaft, Arbeit, Haushalt", () => fach("#d9822b", `<path d="M58 24 Q60 16 66 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M48 26 Q50 18 56 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><rect x="30" y="38" width="60" height="8" rx="4" fill="#fff"/><path d="M34 46 H86 V66 Q86 76 76 76 H44 Q34 76 34 66Z" fill="#fff"/><path d="M20 50 H34 M86 50 H100" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`, ["Wirtschaft,", "Arbeit,", "Haushalt"])],
  ["rzg", "Räume, Zeiten, Gesellschaften", () => fach("#3b7dd8", `<circle cx="60" cy="48" r="28" fill="#fff"/><path d="M44 30 Q52 34 50 42 Q46 48 52 54 Q56 60 50 70 M70 24 Q66 32 72 36 Q80 40 78 48 Q76 56 84 58" fill="none" stroke="#3fae84" stroke-width="6" stroke-linecap="round"/><path d="M32 48 H88 M60 20 Q46 48 60 76 Q74 48 60 20" fill="none" stroke="#3b7dd8" stroke-width="2" opacity=".5"/>`, ["Räume, Zeiten,", "Gesellschaften"])],
  ["erg", "Ethik, Religionen, Gemeinschaft", () => fach("#8a5cc7", `<circle cx="40" cy="36" r="9" fill="#fff"/><circle cx="80" cy="36" r="9" fill="#fff"/><circle cx="60" cy="30" r="10" fill="#fff"/><path d="M26 70 Q26 50 40 50 Q54 50 54 70Z M66 70 Q66 50 80 50 Q94 50 94 70Z" fill="#fff" opacity=".8"/><path d="M44 74 Q44 44 60 44 Q76 44 76 74Z" fill="#fff"/>`, ["Ethik,", "Religionen,", "Gemeinschaft"])],
  ["bg", "Bildnerisches Gestalten", () => fach("#e06a8f", `<path d="M58 22 C84 22 98 36 98 50 C98 62 86 62 78 60 C70 58 66 64 70 70 C74 78 66 80 56 80 C34 80 22 66 22 50 C22 34 36 22 58 22Z" fill="#fff"/><circle cx="40" cy="42" r="6" fill="#3b8fd8"/><circle cx="57" cy="34" r="6" fill="#f2b632"/><circle cx="76" cy="38" r="6" fill="#3fae84"/><circle cx="38" cy="60" r="6" fill="#e8664f"/>`, ["Bildnerisches", "Gestalten"])],
  ["ttg", "Textiles und Technisches Gestalten", () => fach("#b5773a", `<g transform="rotate(-35 60 48)"><rect x="55" y="34" width="10" height="46" rx="4" fill="#fff6dc"/><rect x="38" y="20" width="44" height="18" rx="4" fill="#fff"/><rect x="78" y="22" width="8" height="14" rx="2" fill="#fff"/></g>`, ["Textiles und", "Technisches", "Gestalten"])],
  ["musik", "Musik", () => fach("#8a5cc7", `<path d="M48 66 V30 L86 22 V58" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M48 30 L86 22 V32 L48 40Z" fill="#fff"/><ellipse cx="40" cy="67" rx="10" ry="7.5" fill="#fff" transform="rotate(-20 40 67)"/><ellipse cx="78" cy="59" rx="10" ry="7.5" fill="#fff" transform="rotate(-20 78 59)"/>`, "Musik")],
  ["bs", "Bewegung und Sport", () => fach("#ec8a35", `<circle cx="60" cy="48" r="26" fill="#fff"/><polygon points="${P(pts(60, 48, 10, 10, 5).filter((_, i) => !(i % 2)))}" fill="#2a3140"/><path d="M60 38 V22 M69.5 45 L84 40 M66 56 L74 68 M54 56 L46 68 M50.5 45 L36 40" stroke="#2a3140" stroke-width="2.5"/>`, ["Bewegung", "und Sport"])],
  ["mi", "Medien und Informatik", () => fach("#2a3d66", `<rect x="28" y="24" width="64" height="42" rx="5" fill="#fff"/><rect x="33" y="29" width="54" height="32" rx="2" fill="#3b8fd8"/>` + tx("&lt;/&gt;", 45, 120, 16) + `<path d="M20 68 H100 L94 76 H26Z" fill="#fff"/>`, ["Medien und", "Informatik"])],
  ["bo", "Berufliche Orientierung", () => fach("#4a5568", `<rect x="56" y="20" width="8" height="60" rx="3" fill="#fff"/><path d="M38 28 H80 L90 36 L80 44 H38Z" fill="#f2b632"/><path d="M82 50 H40 L30 58 L40 66 H82Z" fill="#7fd0e0"/>`, ["Berufliche", "Orientierung"])]
]);

cat("signale", "Signale", [
  ["leise", "Leise", () => signal("#3b8fd8", `<path d="M30 38 H42 L60 24 V68 L42 54 H30Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M68 38 q6 8 0 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M77 31 q11 15 0 30 M86 24 q16 22 0 44" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>`, "Leise")],
  ["haendehoch", "Hände hoch", () => signal("#8a5cc7", `<g fill="#fff"><rect x="44" y="24" width="8" height="34" rx="4"/><rect x="53" y="18" width="8" height="38" rx="4"/><rect x="62" y="20" width="8" height="36" rx="4"/><rect x="71" y="28" width="8" height="30" rx="4"/><rect x="44" y="44" width="35" height="30" rx="12"/><rect x="31" y="46" width="8" height="26" rx="4" transform="rotate(-38 35 68)"/></g><path d="M30 26 l-7 -6 M28 38 h-9 M90 26 l7 -6 M92 38 h9" stroke="#f7c948" stroke-width="3" stroke-linecap="round"/>`, "Hände hoch")],
  ["zuhoeren", "Zuhören", () => signal("#2f9c8f", `<path d="M46 42 C46 28 56 22 66 24 C78 26 82 38 78 48 C75 56 68 58 67 66 C66 76 56 80 50 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M57 44 C57 37 66 34 69 41 C71 47 63 49 63 55" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M88 34 q6 10 0 20 M96 28 q10 16 0 32" fill="none" stroke="#f7c948" stroke-width="3" stroke-linecap="round"/>`, "Zuhören")],
  ["schauen", "Hinschauen", () => signal("#ec8a35", `<ellipse cx="45" cy="46" rx="14" ry="18" fill="#fff"/><ellipse cx="75" cy="46" rx="14" ry="18" fill="#fff"/><circle cx="48" cy="50" r="7" fill="#2a3140"/><circle cx="78" cy="50" r="7" fill="#2a3140"/><circle cx="50" cy="47" r="2.2" fill="#fff"/><circle cx="80" cy="47" r="2.2" fill="#fff"/>`, "Hinschauen")],
  ["aufraeumen", "Aufräumen", () => signal("#3fae84", `<rect x="44" y="20" width="9" height="40" rx="2" fill="#f2b632" transform="rotate(-18 48 40)"/><circle cx="72" cy="42" r="12" fill="#e8664f"/><path d="M62 38 Q72 46 82 38" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M30 52 L90 52 L84 78 L36 78Z" fill="#fff"/><path d="M30 52 L90 52" stroke="#d8efe3" stroke-width="4"/>`, "Aufräumen")],
  ["pause", "Pause", () => signal("#f2b632", `<circle cx="60" cy="46" r="28" fill="#fff"/><rect x="47" y="32" width="10" height="28" rx="3" fill="#d9921c"/><rect x="63" y="32" width="10" height="28" rx="3" fill="#d9921c"/>`, "Pause")],
  ["znueni", "Znüni", () => signal("#6bb04a", `<g transform="translate(60 46) scale(.74) translate(-60 -62)"><path d="M60 40 C70 30 92 34 92 58 C92 80 78 96 66 94 C62 93 58 93 54 94 C42 96 28 80 28 58 C28 34 50 30 60 40Z" fill="#e5484d"/><ellipse cx="44" cy="56" rx="6" ry="11" fill="#fff" opacity=".35" transform="rotate(20 44 56)"/><path d="M60 40 Q60 30 64 22" fill="none" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/><path d="M63 30 Q74 16 86 22 Q78 34 63 30Z" fill="#bfe8a8"/></g>`, "Znüni")],
  ["trinken", "Trinken", () => signal("#3b8fd8", `<path d="M40 22 L80 22 L75 72 L45 72Z" fill="#fff"/><path d="M42.5 42 L77.5 42 L75 72 L45 72Z" fill="#a9d4f5"/><circle cx="54" cy="56" r="3" fill="#fff"/><circle cx="64" cy="50" r="2.2" fill="#fff"/>`, "Trinken")],
  ["fertig", "Fertig", () => signal("#2f8f5b", `<circle cx="60" cy="46" r="28" fill="#fff"/><path d="M45 47 L56 58 L77 35" fill="none" stroke="#2f8f5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, "Fertig")],
  ["hausaufgaben", "Hausaufgaben", () => signal("#5a6fd1", `<path d="M60 18 L92 44 L84 44 L84 74 L36 74 L36 44 L28 44Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="45" y="50" width="30" height="20" rx="2" fill="#dfe4fb"/><path d="M50 56 h20 M50 62 h14" stroke="#5a6fd1" stroke-width="2.5" stroke-linecap="round"/>`, "Hausaufgaben")],
  ["stopp", "Stopp", () => `<polygon points="${P(pts(60, 60, 56, 56, 4, -112.5))}" fill="#e5484d" stroke="#e5484d" stroke-width="6" stroke-linejoin="round"/><polygon points="${P(pts(60, 60, 48, 48, 4, -112.5))}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` + tx("STOPP", 60, 76, 28, "#fff", .68)]
]);

cat("feste", "Jahreszeiten und Feste", [
  ["schneemann", "Schneemann", () => `<circle cx="60" cy="86" r="26" fill="#fff" stroke="#c9d8e6" stroke-width="2"/><circle cx="60" cy="48" r="19" fill="#fff" stroke="#c9d8e6" stroke-width="2"/>` +
    `<rect x="40" y="29" width="40" height="6" rx="3" fill="#2a3140"/><rect x="47" y="6" width="26" height="25" rx="3" fill="#2a3140"/><rect x="47" y="22" width="26" height="5" fill="#e5484d"/>` +
    `<circle cx="53" cy="45" r="2.4" fill="#2a3140"/><circle cx="67" cy="45" r="2.4" fill="#2a3140"/><path d="M60 50 L78 54 L60 56Z" fill="#ec8a35"/>` +
    `<path d="M42 62 Q60 72 78 62 L78 69 Q60 79 42 69Z" fill="#e5484d"/><rect x="66" y="66" width="9" height="22" rx="2" fill="#c93b40" transform="rotate(12 70 66)"/>` +
    `<circle cx="60" cy="84" r="2.8" fill="#2a3140"/><circle cx="60" cy="96" r="2.8" fill="#2a3140"/>`],
  ["schneeflocke", "Schneeflocke", () => `<circle cx="60" cy="60" r="54" fill="#3b8fd8"/><g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none">` +
    [0,60,120,180,240,300].map(a => `<path transform="rotate(${a} 60 60)" d="M60 60 V18 M60 32 L50 23 M60 32 L70 23 M60 45 L52 39 M60 45 L68 39"/>`).join("") + `</g><circle cx="60" cy="60" r="6" fill="#fff"/>`],
  ["tanne", "Tannenbaum", () => `<rect x="53" y="96" width="14" height="18" rx="2" fill="#8a5a3c"/><polygon points="60,52 104,102 16,102" fill="#2f8f5b" stroke="#2f8f5b" stroke-width="5" stroke-linejoin="round"/>` +
    `<polygon points="60,32 94,76 26,76" fill="#34a074" stroke="#34a074" stroke-width="5" stroke-linejoin="round"/><polygon points="60,16 84,50 36,50" fill="#3fae84" stroke="#3fae84" stroke-width="5" stroke-linejoin="round"/>` +
    `<circle cx="50" cy="44" r="4" fill="#e5484d"/><circle cx="72" cy="64" r="4.5" fill="#f2b632"/><circle cx="44" cy="70" r="4.5" fill="#3b8fd8"/><circle cx="62" cy="88" r="5" fill="#e5484d"/><circle cx="84" cy="92" r="4.5" fill="#f2b632"/><circle cx="34" cy="94" r="4.5" fill="#e06a8f"/>` +
    star(60, 14, 12, 5, "#f2b632")],
  ["geschenk", "Geschenk", () => `<ellipse cx="48" cy="34" rx="13" ry="8" fill="none" stroke="#f2b632" stroke-width="6" transform="rotate(-25 48 34)"/><ellipse cx="72" cy="34" rx="13" ry="8" fill="none" stroke="#f2b632" stroke-width="6" transform="rotate(25 72 34)"/>` +
    `<rect x="22" y="56" width="76" height="54" rx="5" fill="#e5484d"/><rect x="16" y="42" width="88" height="18" rx="5" fill="#d23c41"/><rect x="54" y="42" width="12" height="68" fill="#f2b632"/><circle cx="60" cy="40" r="6" fill="#d99a1c"/>`],
  ["kerze", "Kerze", () => `<circle cx="60" cy="28" r="20" fill="#fff1b8" opacity=".9"/><path d="M60 10 C67 21 69 30 60 38 C51 30 53 21 60 10Z" fill="#f2b632"/><path d="M60 22 C63 28 63 32 60 36 C57 32 57 28 60 22Z" fill="#fff6dc"/>` +
    `<path d="M60 38 V44" stroke="#2a3140" stroke-width="2.5"/><rect x="45" y="44" width="30" height="60" rx="4" fill="#e5484d"/><rect x="49" y="50" width="5" height="48" rx="2.5" fill="#fff" opacity=".3"/><path d="M66 44 V58 a3 3 0 0 0 6 0 V44Z" fill="#c93b40"/>` +
    `<ellipse cx="34" cy="104" rx="24" ry="8" fill="#2f8f5b" transform="rotate(-12 34 104)"/><ellipse cx="86" cy="104" rx="24" ry="8" fill="#3fae84" transform="rotate(12 86 104)"/><circle cx="44" cy="106" r="4" fill="#e5484d"/><circle cx="78" cy="108" r="4" fill="#e5484d"/>`],
  ["stern", "Stern", () => facetStar(60, 63, 56, 24, "#f2b632", "#f7c948") + star(98, 18, 7, 2.4, "#f7c948", 4) + star(20, 24, 5, 1.8, "#f7c948", 4)],
  ["maske", "Fasnachtsmaske", () => `<rect x="14" y="94" width="8" height="5" rx="1" fill="#3b8fd8" transform="rotate(20 18 96)"/><rect x="90" y="96" width="8" height="5" rx="1" fill="#f2b632" transform="rotate(-25 94 98)"/><circle cx="30" cy="104" r="3.5" fill="#e06a8f"/><circle cx="96" cy="16" r="3.5" fill="#3fae84"/><rect x="60" y="100" width="7" height="5" rx="1" fill="#e8664f" transform="rotate(35 63 102)"/>` +
    `<ellipse cx="26" cy="30" rx="7" ry="22" fill="#3fae84" transform="rotate(-38 26 30)"/><ellipse cx="38" cy="22" rx="7" ry="22" fill="#3b8fd8" transform="rotate(-16 38 22)"/><ellipse cx="50" cy="20" rx="6" ry="18" fill="#e06a8f" transform="rotate(4 50 20)"/>` +
    `<path d="M10 56 C10 42 34 38 60 47 C86 38 110 42 110 56 C110 78 92 88 79 82 C70 78 67 69 60 69 C53 69 50 78 41 82 C28 88 10 78 10 56Z" fill="#8a5cc7"/>` +
    `<path d="M26 58 C30 50 42 50 48 58 C42 64 32 64 26 58Z M94 58 C90 50 78 50 72 58 C78 64 88 64 94 58Z" fill="#2a3140"/>` +
    `<circle cx="20" cy="50" r="2.6" fill="#f7c948"/><circle cx="60" cy="56" r="3" fill="#f7c948"/><circle cx="100" cy="50" r="2.6" fill="#f7c948"/><circle cx="36" cy="74" r="2.6" fill="#f7c948"/><circle cx="84" cy="74" r="2.6" fill="#f7c948"/>`],
  ["osterei", "Osterei", () => `<path d="M60 8 C84 8 100 48 100 74 C100 98 82 112 60 112 C38 112 20 98 20 74 C20 48 36 8 60 8Z" fill="#f4a3c0"/>` +
    `<path d="M24 62 L34 52 L44 62 L54 52 L64 62 L74 52 L84 62 L94 52 L97 56" fill="none" stroke="#f2b632" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M22 82 H98" stroke="#3fae84" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="98" r="4" fill="#fff"/><circle cx="60" cy="100" r="4" fill="#fff"/><circle cx="76" cy="98" r="4" fill="#fff"/>` +
    `<circle cx="50" cy="32" r="3.5" fill="#fff"/><circle cx="66" cy="28" r="3.5" fill="#fff"/><circle cx="62" cy="40" r="3.5" fill="#fff"/><ellipse cx="38" cy="38" rx="5" ry="10" fill="#fff" opacity=".35" transform="rotate(22 38 38)"/>`],
  ["hase", "Osterhase", () => `<ellipse cx="44" cy="30" rx="11" ry="28" fill="#fff" stroke="#d3d9e1" stroke-width="2" transform="rotate(-12 44 30)"/><ellipse cx="44" cy="32" rx="5" ry="19" fill="#f6b9cb" transform="rotate(-12 44 32)"/>` +
    `<ellipse cx="76" cy="30" rx="11" ry="28" fill="#fff" stroke="#d3d9e1" stroke-width="2" transform="rotate(12 76 30)"/><ellipse cx="76" cy="32" rx="5" ry="19" fill="#f6b9cb" transform="rotate(12 76 32)"/>` +
    `<ellipse cx="60" cy="78" rx="37" ry="32" fill="#fff" stroke="#d3d9e1" stroke-width="2"/><circle cx="47" cy="72" r="4.5" fill="#2a3140"/><circle cx="73" cy="72" r="4.5" fill="#2a3140"/><circle cx="48.5" cy="70.5" r="1.4" fill="#fff"/><circle cx="74.5" cy="70.5" r="1.4" fill="#fff"/>` +
    `<circle cx="38" cy="86" r="6" fill="#f6b9cb" opacity=".7"/><circle cx="82" cy="86" r="6" fill="#f6b9cb" opacity=".7"/><ellipse cx="60" cy="82" rx="5" ry="4" fill="#e06a8f"/>` +
    `<path d="M60 86 Q57 92 52 90 M60 86 Q63 92 68 90 M48 84 L30 80 M48 88 L30 90 M72 84 L90 80 M72 88 L90 90" fill="none" stroke="#2a3140" stroke-width="1.8" stroke-linecap="round"/>`],
  ["tulpe", "Tulpe", () => `<path d="M60 60 Q57 86 60 112" fill="none" stroke="#3a8f4a" stroke-width="5" stroke-linecap="round"/><path d="M60 108 C40 104 28 88 30 68 C46 76 56 90 60 108Z" fill="#4fa65a"/><path d="M60 98 C78 96 92 82 90 62 C74 70 64 82 60 98Z" fill="#6bb04a"/>` +
    `<path d="M34 24 C34 50 44 64 60 64 C76 64 86 50 86 24 L73 38 L60 18 L47 38Z" fill="#e06a8f"/><path d="M47 38 L60 18 L73 38 C71 52 67 60 60 64 C53 60 49 52 47 38Z" fill="#f08aa8"/>`],
  ["kaefer", "Marienkäfer", () => `<path d="M30 52 L16 44 M28 70 L12 70 M30 88 L16 96 M90 52 L104 44 M92 70 L108 70 M90 88 L104 96 M52 20 Q46 8 38 8 M68 20 Q74 8 82 8" fill="none" stroke="#2a3140" stroke-width="3.5" stroke-linecap="round"/>` +
    `<circle cx="60" cy="30" r="17" fill="#2a3140"/><circle cx="60" cy="68" r="40" fill="#e5484d"/><path d="M60 30 V108" stroke="#2a3140" stroke-width="3"/>` +
    `<circle cx="42" cy="54" r="7" fill="#2a3140"/><circle cx="78" cy="54" r="7" fill="#2a3140"/><circle cx="38" cy="80" r="6" fill="#2a3140"/><circle cx="82" cy="80" r="6" fill="#2a3140"/><circle cx="52" cy="96" r="5" fill="#2a3140"/><circle cx="68" cy="96" r="5" fill="#2a3140"/>` +
    `<circle cx="53" cy="26" r="3" fill="#fff"/><circle cx="67" cy="26" r="3" fill="#fff"/><ellipse cx="40" cy="44" rx="5" ry="9" fill="#fff" opacity=".3" transform="rotate(40 40 44)"/>`],
  ["sonne", "Sonne", () => star(60, 60, 56, 40, "#f2b632", 12) + `<circle cx="60" cy="60" r="36" fill="#f7c948"/>` +
    `<circle cx="49" cy="55" r="3.6" fill="${D}"/><circle cx="71" cy="55" r="3.6" fill="${D}"/><path d="M47 67 Q60 78 73 67" fill="none" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="66" r="5" fill="#f08a7a" opacity=".5"/><circle cx="80" cy="66" r="5" fill="#f08a7a" opacity=".5"/>`],
  ["glace", "Glace", () => `<polygon points="38,62 82,62 60,114" fill="#e3a857" stroke="#e3a857" stroke-width="4" stroke-linejoin="round"/><path d="M44 72 L72 94 M52 64 L77 84 M76 72 L48 94 M68 64 L43 84" stroke="#c98a3a" stroke-width="2.2"/>` +
    `<circle cx="47" cy="58" r="17" fill="#f4a3c0"/><circle cx="73" cy="58" r="17" fill="#9adbbc"/><circle cx="60" cy="38" r="19" fill="#fff0cf"/><path d="M64 22 Q66 10 74 6" fill="none" stroke="#3a8f4a" stroke-width="2.5" stroke-linecap="round"/><circle cx="64" cy="20" r="7" fill="#e5484d"/><circle cx="62" cy="18" r="2" fill="#fff" opacity=".6"/>`],
  ["schweiz", "Schweizerfahne", () => `<rect x="10" y="10" width="100" height="100" rx="8" fill="#e5302a"/><rect x="28.75" y="50.6" width="62.5" height="18.75" fill="#fff"/><rect x="50.6" y="28.75" width="18.75" height="62.5" fill="#fff"/>`],
  ["lampion", "Lampion", () => `<path d="M60 4 V16" stroke="#2a3140" stroke-width="2.5"/><rect x="46" y="14" width="28" height="9" rx="2" fill="#2a3140"/><ellipse cx="60" cy="62" rx="42" ry="40" fill="#e5302a"/>` +
    `<path d="M25 42 H95 M20 52 H100 M18 62 H102 M20 72 H100 M25 82 H95" stroke="#c42a24" stroke-width="2"/><rect x="47" y="56" width="26" height="12" fill="#fff"/><rect x="54" y="49" width="12" height="26" fill="#fff"/>` +
    `<rect x="46" y="100" width="28" height="8" rx="2" fill="#2a3140"/><path d="M60 108 V116" stroke="#f2b632" stroke-width="4" stroke-linecap="round"/>`],
  ["blatt", "Herbstblatt", () => `<path d="M60 92 V114" stroke="#a0522d" stroke-width="5" stroke-linecap="round"/><path d="M60 94 C30 86 16 58 28 30 C42 36 52 22 60 10 C68 22 78 36 92 30 C104 58 90 86 60 94Z" fill="#ec8a35"/>` +
    `<path d="M60 94 V24 M60 72 L40 54 M60 72 L80 54 M60 50 L46 38 M60 50 L74 38" fill="none" stroke="#c4621a" stroke-width="2.6" stroke-linecap="round"/>`],
  ["kuerbis", "Kürbis", () => `<path d="M58 40 Q56 28 64 20 L70 25 Q64 32 66 40Z" fill="#5b8a3a"/><path d="M66 28 Q80 16 94 24 Q84 36 66 28Z" fill="#6bb04a"/>` +
    `<ellipse cx="38" cy="74" rx="24" ry="32" fill="#d96f1f"/><ellipse cx="82" cy="74" rx="24" ry="32" fill="#d96f1f"/><ellipse cx="60" cy="74" rx="24" ry="35" fill="#ec8a35"/><ellipse cx="54" cy="58" rx="5" ry="12" fill="#fff" opacity=".25"/>`],
  ["raebeliechtli", "Räbeliechtli", () => `<path d="M34 46 L60 8 L86 46" fill="none" stroke="#8a6a4a" stroke-width="2.2"/><circle cx="60" cy="8" r="3" fill="#8a6a4a"/>` +
    `<path d="M60 30 C88 30 98 52 96 74 C94 98 78 110 60 110 C42 110 26 98 24 74 C22 52 32 30 60 30Z" fill="#f6ead0" stroke="#e2cfa6" stroke-width="2"/>` +
    `<path d="M27 56 C30 38 44 30 60 30 C76 30 90 38 93 56 C80 48 40 48 27 56Z" fill="#b46aa8"/><circle cx="60" cy="78" r="22" fill="#ffe9a0" opacity=".7"/>` +
    star(60, 78, 15, 6.5, "#f7b733") + `<circle cx="38" cy="72" r="4" fill="#f7b733"/><circle cx="82" cy="72" r="4" fill="#f7b733"/><circle cx="60" cy="102" r="3.5" fill="#f7b733"/>`],
  ["pilz", "Fliegenpilz", () => `<path d="M46 66 C44 84 42 96 40 104 L80 104 C78 96 76 84 74 66Z" fill="#fbf3e4" stroke="#e6d6bb" stroke-width="2"/>` +
    `<path d="M14 64 C14 32 40 16 60 16 C80 16 106 32 106 64 C106 70 100 72 60 72 C20 72 14 70 14 64Z" fill="#e5484d"/>` +
    `<circle cx="40" cy="40" r="6" fill="#fff"/><circle cx="64" cy="30" r="7" fill="#fff"/><circle cx="86" cy="46" r="5" fill="#fff"/><circle cx="58" cy="54" r="5" fill="#fff"/><circle cx="28" cy="58" r="4" fill="#fff"/>` +
    `<path d="M28 106 Q32 94 36 106 Q40 96 44 106 M76 106 Q80 94 84 106 Q88 96 92 106" fill="#6bb04a" stroke="#6bb04a" stroke-width="3" stroke-linejoin="round"/>`],
  ["kuchen", "Geburtstagskuchen", () => `<ellipse cx="60" cy="106" rx="48" ry="7" fill="#dfe5ec"/><rect x="20" y="64" width="80" height="40" rx="6" fill="#f2a7bf"/>` +
    `<path d="M20 72 Q20 62 30 62 L90 62 Q100 62 100 72 Q94 80 88 72 Q82 80 76 72 Q70 80 64 72 Q58 80 52 72 Q46 80 40 72 Q34 80 28 72 Q24 78 20 72Z" fill="#fff6dc"/>` +
    `<rect x="36" y="88" width="6" height="3" rx="1.5" fill="#3b8fd8"/><rect x="58" y="92" width="6" height="3" rx="1.5" fill="#f2b632"/><rect x="78" y="86" width="6" height="3" rx="1.5" fill="#3fae84"/>` +
    `<rect x="38" y="36" width="7" height="28" rx="2" fill="#3b8fd8"/><rect x="56.5" y="32" width="7" height="32" rx="2" fill="#f2b632"/><rect x="75" y="36" width="7" height="28" rx="2" fill="#3fae84"/>` +
    [41.5, 60, 78.5].map((x, i) => `<path d="M${x} ${20 - (i === 1) * 4} C${x + 5} ${27 - (i === 1) * 4} ${x + 4} ${32 - (i === 1) * 4} ${x} ${33 - (i === 1) * 4} C${x - 4} ${32 - (i === 1) * 4} ${x - 5} ${27 - (i === 1) * 4} ${x} ${20 - (i === 1) * 4}Z" fill="#ec8a35"/>`).join("")]
]);

cat("gefuehle", "Gefühle", [
  ["froh", "Fröhlich", () => face() + cheeks + `<ellipse cx="44" cy="52" rx="5" ry="7" fill="${D}"/><ellipse cx="76" cy="52" rx="5" ry="7" fill="${D}"/><path d="M40 72 Q60 90 80 72" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`],
  ["lachen", "Lachend", () => face() + cheeks + `<path d="M34 54 Q43 42 52 54 M68 54 Q77 42 86 54" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><path d="M34 66 Q60 70 86 66 Q82 98 60 98 Q38 98 34 66Z" fill="${D}"/><path d="M46 90 Q60 80 74 90 Q68 97 60 97 Q52 97 46 90Z" fill="#f08a8a"/>`],
  ["verliebt", "Verliebt", () => face() + heart(42, 50, 1.4, "#e5484d") + heart(78, 50, 1.4, "#e5484d") + `<path d="M42 74 Q60 90 78 74" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`],
  ["sternaugen", "Begeistert", () => face() + star(42, 50, 12, 5, "#ec8a35") + star(78, 50, 12, 5, "#ec8a35") + `<path d="M38 70 Q60 72 82 70 Q78 94 60 94 Q42 94 38 70Z" fill="${D}"/><path d="M48 88 Q60 80 72 88 Q66 93 60 93 Q54 93 48 88Z" fill="#f08a8a"/>`],
  ["cool", "Cool", () => face() + `<path d="M22 44 H98 V50 Q96 66 80 66 Q66 66 64 52 H56 Q54 66 40 66 Q24 66 22 50Z" fill="#2a3140"/><path d="M30 50 L38 50 L32 58Z M72 50 L80 50 L74 58Z" fill="#fff" opacity=".35"/><path d="M46 80 Q62 88 76 76" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`],
  ["staunen", "Erstaunt", () => face() + `<path d="M34 34 Q42 28 50 32 M70 32 Q78 28 86 34" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="50" r="8" fill="#fff"/><circle cx="77" cy="50" r="8" fill="#fff"/><circle cx="43" cy="51" r="4.5" fill="${D}"/><circle cx="77" cy="51" r="4.5" fill="${D}"/><ellipse cx="60" cy="80" rx="9" ry="12" fill="${D}"/>`],
  ["nachdenklich", "Nachdenklich", () => face() + `<path d="M34 38 Q42 32 50 38 M70 36 L86 34" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/><ellipse cx="45" cy="50" rx="4.5" ry="6" fill="${D}"/><ellipse cx="77" cy="48" rx="4.5" ry="6" fill="${D}"/><path d="M48 80 Q58 74 76 76" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>` +
    tx("?", 16, 20, 26, "#5a6fd1", .6, 104)],
  ["traurig", "Traurig", () => face() + `<path d="M34 40 L50 34 M70 34 L86 40" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/><ellipse cx="44" cy="52" rx="5" ry="6" fill="${D}"/><ellipse cx="76" cy="52" rx="5" ry="6" fill="${D}"/><path d="M42 86 Q60 70 78 86" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><path d="M80 60 C84 68 86 72 82 75 C78 76 76 72 80 60Z" fill="#6fb6ef"/>`],
  ["muede", "Müde", () => face() + `<path d="M36 54 Q44 60 52 54 M68 54 Q76 60 84 54" fill="none" stroke="${D}" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="60" cy="80" rx="7" ry="5" fill="${D}"/>` +
    tx("z", 26, 20, 16, "#5a6fd1", .6, 90) + tx("z", 14, 20, 12, "#5a6fd1", .6, 102)],
  ["wuetend", "Wütend", () => face("#f3925f") + `<path d="M32 38 L52 46 M88 38 L68 46" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><ellipse cx="45" cy="56" rx="5" ry="6" fill="${D}"/><ellipse cx="75" cy="56" rx="5" ry="6" fill="${D}"/><path d="M42 88 Q60 74 78 88" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`],
  ["verlegen", "Verlegen", () => face() + `<ellipse cx="34" cy="70" rx="10" ry="7" fill="#f08a7a" opacity=".6"/><ellipse cx="86" cy="70" rx="10" ry="7" fill="#f08a7a" opacity=".6"/><path d="M36 56 Q44 62 52 56 M68 56 Q76 62 84 56" fill="none" stroke="${D}" stroke-width="4.5" stroke-linecap="round"/><path d="M46 80 Q50 76 54 80 Q58 84 62 80 Q66 76 70 80" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>`],
  ["daumen", "Daumen hoch", () => `<g transform="translate(60 60) scale(1.9) translate(-60.5 -52)" fill="${Y}" stroke="#d9a521" stroke-width="1.8" stroke-linejoin="round">${THUMB}<path d="M70 57 H80 M70 65 H79 M70 72 H76" fill="none"/></g>`],
  ["herz", "Herz", () => `<path d="M60 108 C20 82 6 60 10 38 C14 16 42 10 60 32 C78 10 106 16 110 38 C114 60 100 82 60 108Z" fill="#e5484d"/><path d="M60 92 C34 74 26 58 28 44 C30 32 46 28 60 44 C74 28 90 32 92 44 C94 58 86 74 60 92Z" fill="#ef6a6e"/><ellipse cx="32" cy="36" rx="9" ry="5" fill="#fff" opacity=".4" transform="rotate(-35 32 36)"/>`]
]);

/* ---------- Ausgabe ---------- */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="stkCut" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>
  <feGaussianBlur in="d" stdDeviation="2.6" result="b"/><feOffset in="b" dy="2.4" result="o"/><feFlood flood-color="#1b2230" flood-opacity=".3"/><feComposite in2="o" operator="in" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>`;
const cache = {};
const ALIAS = { sport:"bs", gestalten:"bg", werken:"ttg", informatik:"mi" };
function svg(k){
  k = ALIAS[k] || k; const s = S[k]; if (!s) return "";
  return cache[k] || (cache[k] = `<svg class="stksvg" viewBox="-8 -8 136 136" role="img" aria-label="${s.n}"><g filter="url(#stkCut)">${s.art()}</g></svg>`);
}

/* ---------- Auswahl (Seitenleiste) ---------- */
const store = { get(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
let pop, onPick = null, tab = store.get("tafel.stkTab", "lob");
function build(){
  document.body.insertAdjacentHTML("beforeend", DEFS +
    `<div class="pop stkside" id="stkPop" hidden><div class="stkh"><h3>Sticker</h3><button class="hb" id="stkClose" aria-label="Schliessen">✕</button></div>
     <div class="stktabs" role="tablist"></div><div class="stkgrid"></div></div>`);
  pop = document.getElementById("stkPop");
  pop.querySelector("#stkClose").onclick = close;
  pop.addEventListener("click", e => {
    const t = e.target.closest("[data-tab]"); if (t){ tab = t.dataset.tab; store.set("tafel.stkTab", tab); render(); return; }
    const b = e.target.closest("[data-stk]");
    if (b && onPick){ onPick(b.dataset.stk); if (innerWidth < 700) close(); }
  });
}
function render(){
  if (!CATS.some(c => c.key === tab)) tab = CATS[0].key;
  pop.querySelector(".stktabs").innerHTML = CATS.map(c => `<button role="tab" data-tab="${c.key}" aria-selected="${c.key === tab}">${c.name}</button>`).join("");
  pop.querySelector(".stkgrid").innerHTML = CATS.find(c => c.key === tab).items.map(k => `<button data-stk="${k}" aria-label="${S[k].n}">${svg(k)}</button>`).join("");
}
function open(pick){ onPick = pick; render(); pop.hidden = false; }
function close(){ pop.hidden = true; }
if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);

window.Sticker = { svg, open, close, name: k => S[k]?.n || "Sticker", cats: CATS, get isOpen(){ return pop && !pop.hidden; } };
})();
