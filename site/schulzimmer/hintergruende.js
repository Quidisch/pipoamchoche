/* Hintergründe für die Schulzimmertafel.
   Alle Bilder sind hier selbst gezeichnet (CSS und SVG), frei von Lizenzen, ohne Fotos. */
"use strict";
window.Hintergruende = (function(){

/* ---------- Werkzeuge zum Zeichnen ---------- */
const enc = s => "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29") + "')";
const scene = (body, base) => `center/cover no-repeat ${enc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1000' preserveAspectRatio='xMidYMid slice'>${body}</svg>`)}, ${base}`;
const tile = (w, h, body, base) => `${enc(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)} 0 0/${w}px ${h}px repeat, ${base}`;
const R = seed => { let s = seed * 7919 % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const f0 = n => Math.round(n);
let gid = 0;
const sky = (a, b) => { const id = "s" + (++gid); return `<defs><linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='1600' height='1000' fill='url(#${id})'/>`; };
const glow = (x, y, r, c, o = .5) => { const id = "g" + (++gid); return `<defs><radialGradient id='${id}'><stop offset='0' stop-color='${c}' stop-opacity='${o}'/><stop offset='1' stop-color='${c}' stop-opacity='0'/></radialGradient></defs><circle cx='${x}' cy='${y}' r='${r}' fill='url(#${id})'/>`; };
/* sanfte Hügel- oder Wellenlinie */
const line = (seed, y, amp, f = 1) => { const r = R(seed), a = r() * 6, b = r() * 6; return x => y + amp * Math.sin(x / 260 * f + a) + amp * .5 * Math.sin(x / 110 * f + b); };
const hill = (seed, y, amp, fill, f = 1) => { const fy = line(seed, y, amp, f), p = []; for (let x = 0; x <= 1600; x += 20) p.push(`${x} ${f0(fy(x))}`); return `<path fill='${fill}' d='M0 1000L${p.join("L")}L1600 1000Z'/>`; };
/* Bergkette */
const ridge = (seed, y, amp, fill, step = 100) => { const r = R(seed), p = []; let i = 0;
  for (let x = -step; x <= 1600 + step; x += step * (.6 + r() * .8), i++) p.push(`${f0(x)} ${f0(y - (i % 2 ? amp * (.55 + r() * .45) : amp * r() * .3))}`);
  return `<path fill='${fill}' d='M-300 1000L${p.join("L")}L1900 1000Z'/>`; };
const pines = (seed, fy, n, h0, h1, fill) => { const r = R(seed); let d = "";
  for (let i = 0; i < n; i++){ const x = r() * 1700 - 50, y = fy(x) + 8, h = h0 + r() * (h1 - h0), w = h * .26;
    d += `M${f0(x)} ${f0(y - h)}L${f0(x + w)} ${f0(y)}L${f0(x - w)} ${f0(y)}Z`; }
  return `<path fill='${fill}' d='${d}'/>`; };
const roundTrees = (seed, fy, n, s0, s1, cols, trunk) => { const r = R(seed); let o = "";
  for (let i = 0; i < n; i++){ const x = r() * 1700 - 50, y = fy(x) + 6, s = s0 + r() * (s1 - s0);
    o += `<rect x='${f0(x - s * .06)}' y='${f0(y - s * .9)}' width='${f0(s * .12) || 1}' height='${f0(s * .9)}' fill='${trunk}'/><circle cx='${f0(x)}' cy='${f0(y - s * 1.1)}' r='${f0(s * .55)}' fill='${cols[i % cols.length]}'/>`; }
  return o; };
const dots = (seed, n, fill, r0, r1, o0, o1, ymax = 1000) => { const r = R(seed); let o = "";
  for (let i = 0; i < n; i++) o += `<circle cx='${f0(r() * 1600)}' cy='${f0(r() * ymax)}' r='${(r0 + r() * (r1 - r0)).toFixed(1)}' fill='${fill}' fill-opacity='${(o0 + r() * (o1 - o0)).toFixed(2)}'/>`;
  return o; };
/* Punkte auf einem lockeren Raster, damit nichts aufeinander liegt */
const scatter = (seed, cols, rows, fn) => { const r = R(seed); let o = "";
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
    o += fn((i + .5 + (r() - .5) * .7) * 1600 / cols, (j + .5 + (r() - .5) * .7) * 1000 / rows, r, i + j * cols);
  return o; };
const leaf = (x, y, s, rot, fill, vein) => `<g transform='translate(${f0(x)} ${f0(y)}) rotate(${f0(rot)}) scale(${s.toFixed(2)})'><path fill='${fill}' d='M0 -50C32 -24 32 24 0 50C-32 24 -32 -24 0 -50Z'/><path d='M0 -40V58' stroke='${vein}' stroke-width='2.5' fill='none' stroke-linecap='round'/></g>`;
const star = (x, y, r, fill, o = 1) => { let d = ""; for (let i = 0; i < 10; i++){ const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + f0(x + rr * Math.cos(a)) + " " + f0(y + rr * Math.sin(a)); }
  return `<path d='${d}Z' fill='${fill}' fill-opacity='${o}'/>`; };
const flake = (x, y, s, c, o) => { let d = ""; for (let i = 0; i < 6; i++){ const a = Math.PI / 3 * i, cx = Math.cos(a), sy = Math.sin(a);
    d += `M${f0(x)} ${f0(y)}L${f0(x + cx * s)} ${f0(y + sy * s)}`;
    const m = .6, bx = x + cx * s * m, by = y + sy * s * m;
    for (const t of [-.6, .6]){ const b = a + t; d += `M${f0(bx)} ${f0(by)}L${f0(bx + Math.cos(b) * s * .3)} ${f0(by + Math.sin(b) * s * .3)}`; } }
  return `<path d='${d}' stroke='${c}' stroke-opacity='${o}' stroke-width='${Math.max(1.5, s / 12).toFixed(1)}' stroke-linecap='round' fill='none'/>`; };
const blossom = (x, y, s, c) => { let o = `<g transform='translate(${f0(x)} ${f0(y)}) scale(${s.toFixed(2)})'>`;
  for (let i = 0; i < 5; i++){ const a = Math.PI * 2 / 5 * i; o += `<circle cx='${f0(Math.cos(a) * 11)}' cy='${f0(Math.sin(a) * 11)}' r='10' fill='${c}'/>`; }
  return o + `<circle r='5' fill='#e5b04c'/></g>`; };
const egg = (x, y, s, rot, c) => `<g transform='translate(${f0(x)} ${f0(y)}) rotate(${f0(rot)}) scale(${s.toFixed(2)})'><path d='M0 -36C20 -36 28 -6 28 10C28 28 15 36 0 36C-15 36 -28 28 -28 10C-28 -6 -20 -36 0 -36Z' fill='${c}'/><path d='M-27 4L-18 -4L-9 4L0 -4L9 4L18 -4L27 4' stroke='#fff' stroke-opacity='.75' stroke-width='3' fill='none' stroke-linejoin='round'/></g>`;
const cloud = (x, y, s, o = .9) => `<g transform='translate(${x} ${y}) scale(${s})' fill='#fff' fill-opacity='${o}'><circle cx='0' cy='0' r='40'/><circle cx='45' cy='-18' r='52'/><circle cx='100' cy='0' r='42'/><rect x='-10' y='0' width='120' height='40' rx='20'/></g>`;
const lake = (top, a, b, body) => { const id = "c" + (++gid), gi = "w" + gid;
  return `<defs><clipPath id='${id}'><rect y='${top}' width='1600' height='${1000 - top}'/></clipPath><linearGradient id='${gi}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>
    <rect y='${top}' width='1600' height='${1000 - top}' fill='url(#${gi})'/><g clip-path='url(#${id})'><g opacity='.28' transform='translate(0 ${top * 2}) scale(1 -1)'>${body}</g></g>`; };
const noise = (w, freq, rgb, a, base) => tile(w, w, `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 ${a} 0'/></filter><rect width='${w}' height='${w}' filter='url(#n)'/>`, base);

/* Appenzellerhaus mit angebautem Stall; y = Boden */
const house = (x, y, s, night) => { const w = night ? "#f2cf7a" : "#4a4540", f = "#d9c3a0", st = "#a8825c", rf = "#7a4f3c";
  let win = ""; for (const wy of [-42, -27, -13]) for (let i = -2; i <= 2; i++) win += `<rect x='${i * 10 - 3}' y='${wy}' width='6' height='8' fill='${w}'/>`;
  return `<g transform='translate(${f0(x)} ${f0(y)}) scale(${s.toFixed(2)})'><path d='M24 -34L54 -56L86 -34V0H24Z' fill='${st}'/><path d='M20 -34L54 -58L90 -34' fill='none' stroke='${rf}' stroke-width='6' stroke-linejoin='round'/>
    <path d='M-28 0V-50L0 -76L28 -50V0Z' fill='${f}'/><path d='M-34 -45L0 -82L34 -45' fill='none' stroke='${rf}' stroke-width='7' stroke-linejoin='round'/>${win}</g>`; };
const cow = (x, y, s, c = "#7a5a43", flip) => `<g transform='translate(${f0(x)} ${f0(y)}) scale(${(flip ? -s : s).toFixed(2)} ${s.toFixed(2)})'>
  <rect x='-16' y='-14' width='4' height='14' fill='${c}'/><rect x='-9' y='-14' width='4' height='14' fill='${c}'/><rect x='9' y='-14' width='4' height='14' fill='${c}'/><rect x='15' y='-14' width='4' height='14' fill='${c}'/>
  <rect x='-20' y='-32' width='42' height='20' rx='9' fill='${c}'/><path d='M22 -28Q30 -26 28 -14' stroke='${c}' stroke-width='2.5' fill='none'/>
  <ellipse cx='-26' cy='-30' rx='8' ry='6' fill='${c}'/><path d='M-30 -36L-33 -41M-23 -36L-21 -41' stroke='#efe6d6' stroke-width='2' stroke-linecap='round'/><circle cx='-20' cy='-21' r='3.2' fill='#d9b45a'/></g>`;
const senn = (x, y, s) => `<g transform='translate(${f0(x)} ${f0(y)}) scale(${s.toFixed(2)})'><rect x='-6' y='-22' width='5' height='22' fill='#e3c04a'/><rect x='1' y='-22' width='5' height='22' fill='#e3c04a'/>
  <rect x='-8' y='-44' width='16' height='24' rx='3' fill='#f4f0e6'/><rect x='-6' y='-44' width='12' height='18' fill='#b8463a'/><circle cy='-51' r='7' fill='#e6c3a0'/><path d='M-9 -55H9L5 -62H-5Z' fill='#2f2f2f'/></g>`;
const church = (x, y, s) => `<g transform='translate(${f0(x)} ${f0(y)}) scale(${s.toFixed(2)})'><path d='M-70 0V-55L-25 -90L20 -55V0Z' fill='#efe8dc'/><path d='M-76 -50L-25 -94L26 -50' fill='none' stroke='#8a5a46' stroke-width='8' stroke-linejoin='round'/>
  <rect x='20' y='-160' width='36' height='160' fill='#f3ede2'/><path d='M14 -158L38 -250L62 -158Z' fill='#5f7d70'/><circle cx='38' cy='-130' r='9' fill='#c9a24b'/>
  <rect x='-52' y='-40' width='10' height='22' rx='5' fill='#6d6a64'/><rect x='-30' y='-40' width='10' height='22' rx='5' fill='#6d6a64'/><rect x='-8' y='-40' width='10' height='22' rx='5' fill='#6d6a64'/></g>`;
/* Silvesterchlaus mit grosser Haube und Schellen */
const chlaus = (x, y, s, i) => { const r = R(300 + i); let lights = "";
  for (let k = 0; k < 26; k++) lights += `<circle cx='${f0(-46 + r() * 92)}' cy='${f0(-215 + r() * 70)}' r='${(2 + r() * 2.5).toFixed(1)}' fill='#f6d68b'/>`;
  return `<g transform='translate(${f0(x)} ${f0(y)}) scale(${s.toFixed(2)})'>` + glow(0, -170, 90, "#f5c66b", .25)
    + `<path d='M-34 0L-24 -115H24L34 0Z' fill='#3b3a4a'/><circle cx='-12' cy='-80' r='16' fill='#c9a24b'/><circle cx='14' cy='-62' r='16' fill='#c9a24b'/>
    <rect x='-12' y='-140' width='24' height='26' rx='6' fill='#e8d9c4'/><path d='M-56 -140Q-60 -225 0 -232Q60 -225 56 -140Z' fill='#6b3f45'/><path d='M-56 -146H56' stroke='#c9a24b' stroke-width='5'/>${lights}</g>`; };
const alpstein = c => `<path fill='${c}' d='M0 1000L0 620L150 560L300 520L420 470L520 430L600 400L680 360L740 380L800 330L870 300L930 280L980 262L1010 255L1040 262L1080 300L1120 320L1170 295L1210 285L1250 320L1320 360L1400 350L1480 410L1600 460L1600 1000Z'/>`;
const saentisTop = c => `<path d='M1012 255V192' stroke='${c}' stroke-width='5'/><circle cx='1012' cy='214' r='6' fill='${c}'/><rect x='994' y='244' width='36' height='14' rx='2' fill='${c}'/>`;
/* Gehöfte auf einer Hügellinie verteilt */
const farms = (seed, fy, n, s0, s1, night) => { const r = R(seed); let o = ""; for (let i = 0; i < n; i++){ const x = 60 + (i + r() * .6) * 1500 / n; o += house(x, fy(x) + 10, s0 + r() * (s1 - s0), night); } return o; };

/* ---------- Adventszeit und Feste nach Datum ---------- */
const day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function easter(y){ const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
  h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
  mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1; return new Date(y, mo - 1, da); }
function advent1(y){ const d = new Date(y, 11, 24); while (d.getDay()) d.setDate(d.getDate() - 1); return add(d, -21); }
/* Wie viele Adventskerzen brennen heute? */
function candles(now = new Date()){ const t = day(now), a = advent1(t.getFullYear()); if (t < a) return 4; return Math.min(4, 1 + Math.floor((t - a) / 864e5 / 7)); }
function themeOf(now = new Date()){
  const t = day(now), y = t.getFullYear(), m = t.getMonth(), dd = t.getDate(), e = easter(y), in_ = (a, b) => t >= a && t <= b;
  if ((m === 11 && dd === 31) || (m === 0 && (dd === 1 || dd === 12 || dd === 13))) return "chlausen";
  if ((m === 11 && dd >= 24) || (m === 0 && dd <= 6)) return "weihnachten";
  if (in_(advent1(y), new Date(y, 11, 23))) return "advent";
  if (in_(add(e, -56), add(e, -39))) return "fasnacht";
  if (in_(add(e, -14), add(e, 7))) return "ostern";
  if (in_(new Date(y, 6, 25), new Date(y, 7, 1))) return "august";
  if (in_(new Date(y, 4, 25), new Date(y, 5, 20))) return "alpaufzug";
  if (in_(new Date(y, 8, 10), new Date(y, 9, 5))) return "alpabfahrt";
  if (in_(new Date(y, 2, 20), new Date(y, 5, 20))) return "fruehling";
  if (in_(new Date(y, 5, 21), new Date(y, 8, 22))) return "sommer";
  if (in_(new Date(y, 8, 23), new Date(y, 11, 31))) return "herbst";
  return "winter";
}

/* ---------- Alle Hintergründe ---------- */
function advent(n){ let o = "";
  [560, 720, 880, 1040].forEach((x, i) => { o += `<rect x='${x}' y='480' width='70' height='230' rx='6' fill='#e9dcc7'/><rect x='${x + 33}' y='462' width='4' height='20' fill='#3a3a3a'/>`;
    if (i < n) o += glow(x + 35, 430, 120, "#f5c66b", .35) + `<path d='M${x + 35} 395C${x + 52} 425 ${x + 50} 460 ${x + 35} 466C${x + 20} 460 ${x + 18} 425 ${x + 35} 395Z' fill='#f4c35c'/>`; });
  const r = R(181); let g = "";
  for (let i = 0; i < 70; i++) g += leaf(480 + r() * 700, 715 + r() * 40, .35 + r() * .25, 60 + r() * 60 * (r() < .5 ? -1 : 1) + (r() < .5 ? 0 : 180), ["#3f6b4f","#2f5a40","#4f7d5c"][i % 3], "#1f3a2b");
  return scene(`<rect width='1600' height='1000' fill='#1f2b26'/>` + glow(800, 560, 700, "#3b5a49", .6) + `<g transform='translate(800 600) scale(1.15) translate(-800 -600)'>` + o + g + `</g>` + dots(182, 25, "#d9b45a", 2, 5, .5, .9, 380), "#1f2b26"); }
/* [Schlüssel, Name, CSS oder Funktion] – Funktionen werden erst beim ersten Gebrauch gezeichnet */
const NATUR = [
  ["n_berge", "Berge am Morgen", () => scene(sky("#f4e7da", "#cddbe6") + `<circle cx='1150' cy='330' r='70' fill='#f8efe3'/>` + ridge(3, 520, 230, "#b4c3d1") + ridge(7, 620, 200, "#8fa3b6", 120) + ridge(11, 740, 160, "#6b8299", 140) + ridge(13, 860, 120, "#4d6278", 160), "#cddbe6")],
  ["n_see", "Bergsee", () => { const m = ridge(17, 470, 230, "#a9b9c8", 110) + ridge(19, 560, 170, "#8399ad", 130);
    return scene(sky("#f1e4d6", "#c9d7e2") + m + lake(560, "#a7bacb", "#6d8799", m), "#a7bacb"); }],
  ["n_huegel", "Grüne Hügel", () => scene(sky("#eef3ea", "#d6e6dc") + hill(2, 560, 40, "#b7cfa8") + hill(5, 650, 45, "#93b386") + hill(8, 760, 40, "#6f9563") + hill(9, 880, 35, "#527a49"), "#93b386")],
  ["n_wald", "Tannenwald", () => { const L = [[31, 560, "#aebdb4", 110, 170], [32, 680, "#849a8d", 150, 230], [33, 820, "#5a7364", 190, 290], [34, 950, "#3c5345", 240, 360]];
    return scene(sky("#ebefec", "#d3ddd7") + L.map(([s, y, c, a, b]) => { const fy = line(s, y, 25); return pines(s, fy, 34, a, b, c) + hill(s, y, 25, c); }).join(""), "#849a8d"); }],
  ["n_meer", "Ruhiges Meer", () => scene(sky("#f7efe5", "#d9e6ee") + `<circle cx='800' cy='560' r='95' fill='#f3d6bb'/>` + hill(21, 600, 5, "#a3bfcd", 3) + hill(22, 680, 8, "#83a6b8", 2.6) + hill(23, 790, 10, "#628aa0", 2.2) + hill(24, 910, 12, "#466e85", 1.8), "#83a6b8")],
  ["n_duenen", "Dünen", () => scene(sky("#f7eddd", "#ecd8bb") + `<circle cx='420' cy='300' r='80' fill='#fbf2e3'/>` + hill(41, 600, 50, "#e2c39a", .7) + hill(42, 700, 60, "#d2a978", .6) + hill(43, 820, 50, "#b98a5c", .7) + hill(44, 940, 40, "#9c6f48", .8), "#d2a978")],
  ["n_nacht", "Sternennacht", () => scene(sky("#141c33", "#2c3a63") + dots(51, 220, "#fff", .8, 2.2, .3, .9, 700) + `<circle cx='1200' cy='220' r='50' fill='#f1ead7'/>` + ridge(52, 720, 180, "#1f2a47", 120) + ridge(53, 850, 130, "#151d33", 160), "#1f2a47")],
  ["n_boot", "See mit Boot", () => { const m = hill(401, 520, 25, "#a8bcae", .7) + hill(402, 560, 18, "#86a092", .9);
    return scene(sky("#f4ede2", "#d6e2e6") + m + lake(575, "#b9cdd6", "#7c9aab", m) + `<path d='M690 760Q760 800 860 760Z' fill='#7a5a43'/><path d='M700 760H850' stroke='#5b4232' stroke-width='3'/><path d='M760 762L720 800' stroke='#5b4232' stroke-width='3'/>
      <path d='M690 784Q760 800 860 784' stroke='#5b4232' stroke-opacity='.25' stroke-width='6' fill='none'/>`, "#9fb7c3"); }],
  ["n_nebelwald", "Nebelwald", () => { const L = [[411, 520, "#c3cdc6", 120, 180], [412, 640, "#a2b2a8", 160, 240], [413, 790, "#7a8f82", 200, 300], [414, 940, "#556a5d", 260, 380]];
    return scene(sky("#eef1ee", "#dde4df") + L.map(([sd, y, c, a, b], i) => { const fy = line(sd, y, 20); return pines(sd, fy, 30, a, b, c) + hill(sd, y, 20, c) + (i < 3 ? `<rect y='${y - 60}' width='1600' height='140' fill='#f4f6f3' fill-opacity='.35'/>` : ""); }).join(""), "#a2b2a8"); }],
  ["n_nebel", "Nebelhügel", () => scene(sky("#f3f4f2", "#dfe3e0") + hill(61, 520, 30, "#cfd6d2", .8) + hill(62, 620, 35, "#b6c1bb", .9) + hill(63, 740, 35, "#97a69e", .8) + hill(64, 880, 30, "#76887e", .9), "#b6c1bb")]
];
/* frühere Fotos: werden auf ähnliche gezeichnete Hintergründe umgeleitet */
const ALIAS = { u1:"n_see", u2:"ar_alp", u3:"n_boot", u4:"n_nebelwald", u5:"n_nebelwald", u6:"s_holz", u7:"s_holz2" };

const UNI = [["s1","Tafelgrün","#2a3b33"],["s3","Nachtblau","#24304a"],["e_anthrazit","Anthrazit","#2b2d30"],["e_petrol","Petrol","#1f5560"],["e_schiefer","Schiefer","#4a5560"],
  ["e_oliv","Oliv","#5f6544"],["e_tauben","Taubenblau","#6f8aa3"],["e_salbei","Salbei","#8fa58f"],["e_terra","Terrakotta","#b56a4c"],["e_rose","Altrosa","#c9a3a0"],
  ["e_lavendel","Lavendel","#b8b3d1"],["e_sand","Sand","#e8dfd0"],["e_creme","Creme","#f3eee4"],["s2","Kreideweiss","#f6f7f4"]];
const VERLAUF = [["g1","Tannengrün","linear-gradient(135deg,#2f6b4f,#1f4a37)"],["g2","Ozean","linear-gradient(135deg,#1e3a5f,#2d6a8f)"],["g6","Graphit","linear-gradient(135deg,#232526,#414345)"],
  ["f_licht","Lichtkegel","radial-gradient(ellipse at 50% 30%,#3d7a5c,#1d3a2d 70%)"],["f_lagune","Lagune","linear-gradient(135deg,#1f6f78,#1b3b5a)"],["f_pflaume","Pflaume","linear-gradient(135deg,#4a2c4f,#2b1f3a)"],
  ["f_abend","Abendhimmel","linear-gradient(180deg,#2b3a67,#6b5b8a 60%,#d39a8a)"],["f_bernstein","Bernstein","linear-gradient(135deg,#d99a4e,#9c4f2e)"],["f_morgen","Morgenrot","linear-gradient(160deg,#f6d5b8,#e7b8c2 55%,#b9b4d8)"],
  ["f_salbei","Salbei","linear-gradient(160deg,#dfe8dc,#9fb79a)"],["f_minze","Minze","linear-gradient(160deg,#e6f4ef,#a8d5c6)"],["f_sand","Sand","linear-gradient(160deg,#f4ecdf,#dcc9aa)"],
  ["g5","Wolkengrau","linear-gradient(160deg,#e9eef2,#c9d6df)"],["f_nebel","Nebel","linear-gradient(180deg,#f6f7f8,#d5dade)"]];
const MUSTER = [
  ["p2","Raster","repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 32px),#25463a"],
  ["m_punkte","Punkte","radial-gradient(rgba(255,255,255,.15) 1.6px,transparent 2.2px) 0 0/26px 26px,#24304a"],
  ["m_punkte2","Punkte hell","radial-gradient(#d6cebe 1.6px,transparent 2.2px) 0 0/26px 26px,#f6f2ea"],
  ["m_streifen","Streifen","repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 16px,transparent 16px 32px),#2f4a5a"],
  ["m_rauten","Rauten", () => tile(48, 48, `<path d='M24 2L46 24L24 46L2 24Z' fill='none' stroke='#fff' stroke-opacity='.09' stroke-width='1.5'/>`, "#3b4a43")],
  ["m_wellen","Wellen", () => tile(80, 24, `<path d='M0 12Q20 0 40 12T80 12' fill='none' stroke='#5e7f9a' stroke-opacity='.35' stroke-width='2'/>`, "#e7eef3")],
  ["m_kreise","Kreise", () => tile(60, 60, [[0,0],[60,0],[0,60],[60,60],[30,30]].map(([x,y]) => `<circle cx='${x}' cy='${y}' r='30' fill='none' stroke='#cbbfab' stroke-width='1.2'/>`).join(""), "#f4f0e8")],
  ["m_zickzack","Zickzack", () => tile(40, 20, `<path d='M0 15L10 5L20 15L30 5L40 15' fill='none' stroke='#fff' stroke-opacity='.12' stroke-width='2'/>`, "#6b4f3f")],
  ["m_kreuze","Kreuze", () => tile(32, 32, `<path d='M16 12V20M12 16H20' stroke='#fff' stroke-opacity='.14' stroke-width='1.5' stroke-linecap='round'/>`, "#2a3b33")],
  ["m_vichy","Vichy","linear-gradient(90deg,rgba(255,255,255,.4) 50%,transparent 0) 0 0/40px 40px,linear-gradient(rgba(255,255,255,.4) 50%,transparent 0) 0 0/40px 40px,#b7c8d5"],
  ["m_leinen","Leinen","repeating-linear-gradient(0deg,rgba(0,0,0,.035) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(0,0,0,.035) 0 1px,transparent 1px 4px),#e9e2d4"],
  ["m_terrazzo","Terrazzo", () => { const r = R(71), c = ["#c9a58a","#9fb3a6","#d8c7a8","#a7a39b","#c98f7c"]; let o = "";
    for (let i = 0; i < 70; i++){ const x = r() * 400, y = r() * 400, s = 3 + r() * 9; o += `<ellipse cx='${f0(x)}' cy='${f0(y)}' rx='${s.toFixed(1)}' ry='${(s * (.5 + r() * .4)).toFixed(1)}' transform='rotate(${f0(r() * 180)} ${f0(x)} ${f0(y)})' fill='${c[i % 5]}'/>`; }
    return tile(400, 400, o, "#f2ede4"); }]
];
const wood = (seed, cols, line_) => { const r = R(seed); let o = "";
  for (let i = 0; i < 9; i++){ const x = i * 180; o += `<rect x='${x}' width='180' height='1000' fill='${cols[i % cols.length]}'/><rect x='${x}' width='3' height='1000' fill='${line_}' fill-opacity='.45'/>`;
    for (let g = 0; g < 6; g++){ const gx = x + 20 + r() * 140, a = 6 + r() * 14, ph = r() * 6; let d = `M${f0(gx)} 0`; for (let yy = 40; yy <= 1000; yy += 40) d += `L${f0(gx + Math.sin(yy / 160 + ph) * a)} ${yy}`; o += `<path d='${d}' fill='none' stroke='${line_}' stroke-opacity='.18' stroke-width='2'/>`; } }
  return o; };
const SCHULE = [
  ["s_tafel","Wandtafel","radial-gradient(ellipse at 25% 20%,rgba(255,255,255,.07),transparent 55%),radial-gradient(ellipse at 80% 75%,rgba(255,255,255,.05),transparent 50%),#2e4a3d"],
  ["s_schiefer","Schiefertafel","radial-gradient(ellipse at 30% 25%,rgba(255,255,255,.06),transparent 55%),radial-gradient(ellipse at 75% 80%,rgba(255,255,255,.04),transparent 50%),#2c3134"],
  ["s_whiteboard","Whiteboard","linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.6) 50%,rgba(255,255,255,0) 60%),linear-gradient(180deg,#f7f8f9,#e7eaee)"],
  ["s_kariert","Kariert","linear-gradient(#d3e0ee 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#d3e0ee 1px,transparent 1px) 0 0/24px 24px,#fdfdfb"],
  ["p3","Liniert","repeating-linear-gradient(0deg,#cfe0f5 0 1px,transparent 1px 34px),#fbfcfe"],
  ["s_heft","Schulheft","linear-gradient(90deg,transparent 96px,#e4a5a5 96px 98px,transparent 98px),repeating-linear-gradient(180deg,transparent 0 35px,#c8d8ea 35px 36px),#fdfcf8"],
  ["s_mm","Millimeterpapier","linear-gradient(rgba(214,120,60,.35) 1px,transparent 1px) 0 0/60px 60px,linear-gradient(90deg,rgba(214,120,60,.35) 1px,transparent 1px) 0 0/60px 60px,linear-gradient(rgba(214,120,60,.14) 1px,transparent 1px) 0 0/12px 12px,linear-gradient(90deg,rgba(214,120,60,.14) 1px,transparent 1px) 0 0/12px 12px,#fffdf8"],
  ["s_noten","Notenlinien", () => tile(10, 150, [40,52,64,76,88].map(y => `<rect y='${y}' width='10' height='1.2' fill='#b9c0ca'/>`).join(""), "#fdfcf9")],
  ["s_kork","Pinnwand", () => noise(240, .9, [.42, .27, .14], .6, "#c99c6e")],
  ["s_packpapier","Packpapier", () => noise(300, .5, [.55, .4, .25], .25, "#d9c19c")],
  ["s_holz","Helles Holz", () => scene(wood(501, ["#e3cba6","#dcc29b","#e8d3b1"], "#a5835c"), "#e3cba6")],
  ["s_holz2","Dunkles Holz", () => scene(wood(502, ["#9c7350","#8f6847","#a67c58"], "#5a3d28"), "#9c7350")]
];

/* Jahreszeiten und Feste */
const SAISON = {
  winter:   ["Winter", [
    ["j_wi1","Schneefall", () => scene(sky("#4a6380", "#9fb4c8") + dots(81, 160, "#fff", 1.5, 4, .4, .9) + dots(82, 40, "#fff", 5, 8, .3, .6), "#6f88a3")],
    ["j_wi2","Winterlandschaft", () => { const a = line(84, 640, 30), b = line(85, 780, 30);
      return scene(sky("#dbe5ee", "#f3f6f8") + hill(83, 560, 30, "#e6edf3", .8) + pines(84, a, 26, 90, 150, "#8ea3b3") + hill(84, 640, 30, "#eef3f7") + pines(85, b, 18, 150, 230, "#5f7a8c") + hill(85, 780, 30, "#f6f9fb") + dots(86, 120, "#fff", 1.5, 3.5, .6, 1), "#eef3f7"); }],
    ["j_wi3","Eiskristalle", () => scene(`<rect width='1600' height='1000' fill='#e4edf5'/>` + scatter(87, 8, 5, (x, y, r) => flake(x, y, 22 + r() * 30, "#8fb0cc", (.35 + r() * .4).toFixed(2))), "#e4edf5")]]],
  fasnacht: ["Fasnacht", [
    ["j_fa1","Konfetti", () => { const c = ["#d46a5f","#e5b25d","#6aa9c9","#7fb07a","#a58bc4"], r = R(91); let o = "";
      for (let i = 0; i < 260; i++){ const x = r() * 1600, y = r() * 1000; o += r() < .5 ? `<circle cx='${f0(x)}' cy='${f0(y)}' r='${(4 + r() * 5).toFixed(1)}' fill='${c[i % 5]}'/>` : `<rect x='${f0(x)}' y='${f0(y)}' width='16' height='8' rx='2' fill='${c[i % 5]}' transform='rotate(${f0(r() * 180)} ${f0(x)} ${f0(y)})'/>`; }
      return scene(`<rect width='1600' height='1000' fill='#f6f2ea'/>` + o, "#f6f2ea"); }],
    ["j_fa2","Harlekin", () => tile(36, 54, `<path d='M18 0L36 27L18 54L0 27Z' fill='#c9776a'/>`, "#efe4d6")],
    ["j_fa3","Luftschlangen", () => { const c = ["#d46a5f","#e5b25d","#6aa9c9","#7fb07a","#a58bc4"], r = R(93); let o = "";
      for (let i = 0; i < 14; i++){ const x0 = r() * 1600, y0 = r() * 1000, a = r() * 6; let d = `M${f0(x0)} ${f0(y0)}`;
        for (let t = 1; t <= 24; t++) d += `L${f0(x0 + t * 14)} ${f0(y0 + Math.sin(t * .9 + a) * 26 + t * 6)}`;
        o += `<path d='${d}' fill='none' stroke='${c[i % 5]}' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/>`; }
      return scene(`<rect width='1600' height='1000' fill='#24304a'/>` + o + dots(94, 80, "#e5b25d", 3, 6, .5, .9), "#24304a"); }]]],
  ostern:   ["Ostern", [
    ["j_os1","Ostereier", () => { const c = ["#e9b8a8","#b9d3c2","#c6c3e3","#f1d79a","#a9c7dc"];
      return scene(`<rect width='1600' height='1000' fill='#f6f1e7'/>` + scatter(101, 9, 5, (x, y, r, i) => egg(x, y, .9 + r() * .5, r() * 60 - 30, c[i % 5])), "#f6f1e7"); }],
    ["j_os2","Osterwiese", () => { const c = ["#e9b8a8","#c6c3e3","#f1d79a","#a9c7dc"], r = R(103); let e = "";
      for (let i = 0; i < 9; i++){ const x = 120 + i * 170 + r() * 60; e += egg(x, 870 + r() * 60, 1 + r() * .3, r() * 40 - 20, c[i % 4]); }
      return scene(sky("#eaf2f6", "#f6f2e6") + hill(102, 620, 30, "#c4d9b0") + hill(103, 760, 30, "#a3c38e") + hill(104, 880, 25, "#86ad72") + e, "#a3c38e"); }]]],
  fruehling:["Frühling", [
    ["j_fr1","Blüten", () => { const c = ["#f2c6cf","#f8e1e5","#ffffff"], r = R(111); let o = "";
      for (let i = 0; i < 26; i++) o += leaf(r() * 1600, r() * 1000, .4 + r() * .3, r() * 360, "#b4cc9f", "#eef3e8");
      return scene(`<rect width='1600' height='1000' fill='#eef3e8'/>` + o + scatter(112, 10, 6, (x, y, r, i) => blossom(x, y, .9 + r() * .9, c[i % 3])), "#eef3e8"); }],
    ["j_fr2","Frühlingswiese", () => { const r = R(121); let f = "";
      for (let i = 0; i < 160; i++) f += `<circle cx='${f0(r() * 1600)}' cy='${f0(800 + r() * 200)}' r='${(3 + r() * 4).toFixed(1)}' fill='${["#fff","#f3d36b","#f2c6cf"][i % 3]}'/>`;
      return scene(sky("#e6f0f6", "#f5f2e6") + cloud(300, 200, 1, .8) + cloud(1150, 150, .8, .7) + hill(122, 600, 30, "#c7dcae") + hill(123, 700, 35, "#a9c98f") + hill(124, 800, 30, "#8bb574") + f, "#a9c98f"); }]]],
  sommer:   ["Sommer", [
    ["j_so1","Sommer am See", () => scene(sky("#fbe9cf", "#bfdbe8") + `<circle cx='1200' cy='300' r='110' fill='#f6c76b'/>` + ridge(131, 560, 120, "#9db7a4", 140) + hill(132, 600, 4, "#7fb0c6", 3) + hill(133, 700, 7, "#5f98b3", 2.4) + hill(134, 830, 9, "#4a809c", 2) + `<path d='M520 640L520 560L570 640Z M500 645H590L575 660H515Z' fill='#f6efe4'/>`, "#5f98b3")],
    ["j_so2","Sommerhimmel", () => scene(sky("#8fc0e0", "#e6f1f7") + cloud(180, 260, 1.4) + cloud(820, 180, 1.1, .85) + cloud(1250, 380, 1.6) + cloud(520, 620, .9, .7) + cloud(1350, 760, 1.1, .8), "#b9d7ea")]]],
  august:   ["1. August", [
    ["j_au1","Lampions", () => { let o = `<path d='M-20 160Q800 360 1620 160' fill='none' stroke='#c9c3b5' stroke-opacity='.6' stroke-width='3'/>`;
      for (let i = 0; i < 9; i++){ const x = 80 + i * 180, t = (x + 20) / 1640, y = 160 + 400 * t * (1 - t), red = i % 2 === 0;
        o += glow(x, y + 60, 120, "#f5c66b", .22) + `<rect x='${x - 3}' y='${f0(y)}' width='6' height='12' fill='#3a3a3a'/><ellipse cx='${x}' cy='${f0(y + 62)}' rx='52' ry='50' fill='${red ? "#d24b3e" : "#f3efe6"}'/>`;
        o += red ? `<path d='M${x - 6} ${f0(y + 40)}h12v16h16v12h-16v16h-12v-16h-16v-12h16Z' fill='#fff'/>` : `<path d='M${x - 52} ${f0(y + 62)}h104' stroke='#d24b3e' stroke-width='4'/>`; }
      return scene(sky("#1d2a4a", "#3b4a73") + dots(141, 120, "#fff", .8, 1.8, .3, .8, 1000) + o, "#2a375c"); }]]],
  herbst:   ["Herbst", [
    ["j_he1","Herbstlaub", () => { const c = ["#c8743a","#d9a441","#a44a2f","#8a8f4a","#b85c38"];
      return scene(`<rect width='1600' height='1000' fill='#f5efe4'/>` + scatter(151, 10, 6, (x, y, r, i) => leaf(x, y, .7 + r() * .6, r() * 360, c[i % 5], "#f5efe4")), "#f5efe4"); }],
    ["j_he2","Herbstwald", () => { const a = line(162, 640, 25), b = line(163, 780, 25);
      return scene(sky("#f3e2cc", "#e9cba5") + hill(161, 540, 30, "#dcb07a", .8) + roundTrees(162, a, 30, 70, 110, ["#c98a45","#b5683a","#d9a441"], "#6e4a30") + hill(162, 640, 25, "#c58b52") + roundTrees(163, b, 18, 120, 170, ["#a9512f","#c47a37","#8d6a35"], "#5b3b25") + hill(163, 780, 25, "#9a5d36") + hill(164, 900, 20, "#6e4428"), "#c58b52"); }],
    ["j_he3","Herbstnebel", () => scene(sky("#f2eadf", "#e2d3bf") + `<circle cx='1180' cy='320' r='75' fill='#f8f1e6'/>` + hill(171, 540, 30, "#d8c3a5", .8) + hill(172, 640, 35, "#c2a582", .9) + hill(173, 760, 35, "#a6855f", .8) + hill(174, 890, 30, "#856546", .9), "#c2a582")]]],
  advent:   ["Advent", [
    ["j_ad1","Adventskerzen (diese Woche)", () => advent(candles())],
    ["j_ad_k1","1. Advent", () => advent(1)], ["j_ad_k2","2. Advent", () => advent(2)], ["j_ad_k3","3. Advent", () => advent(3)], ["j_ad_k4","4. Advent", () => advent(4)],
    ["j_ad2","Goldene Sterne", () => scene(`<rect width='1600' height='1000' fill='#22312c'/>` + scatter(191, 10, 6, (x, y, r) => star(x, y, 8 + r() * 22, "#d9b45a", (.45 + r() * .5).toFixed(2))), "#22312c")],
    ["j_ad3","Lichterkette", () => { let o = ""; [[140, 220], [420, 160], [700, 240]].forEach(([y, sag], j) => {
        o += `<path d='M-20 ${y}Q800 ${y + sag * 2} 1620 ${y}' fill='none' stroke='#5b5f52' stroke-width='2'/>`;
        for (let x = 40 + j * 40; x < 1600; x += 120){ const t = (x + 20) / 1640, yy = y + 4 * sag * t * (1 - t); o += glow(x, yy + 14, 40, "#f5d28a", .4) + `<circle cx='${x}' cy='${f0(yy + 14)}' r='8' fill='#f7dc9c'/>`; } });
      return scene(`<rect width='1600' height='1000' fill='#1b2236'/>` + o, "#1b2236"); }]]],
  weihnachten: ["Weihnachten", [
    ["j_we1","Winternacht", () => { const a = line(202, 700, 30), b = line(203, 830, 30);
      return scene(sky("#1a2340", "#3a4a78") + dots(201, 200, "#fff", .8, 2, .3, .9, 650) + star(1250, 180, 26, "#f1dc9a") + hill(201, 600, 30, "#c9d4e4", .8) + pines(202, a, 22, 90, 150, "#2f4a45") + hill(202, 700, 30, "#dfe7f1") + pines(203, b, 14, 150, 230, "#243b36") + hill(203, 830, 30, "#eef2f8") + dots(204, 90, "#fff", 1.5, 3.5, .5, .9), "#dfe7f1"); }],
    ["j_we2","Sterne auf Rot", () => scene(`<rect width='1600' height='1000' fill='#6e2528'/>` + glow(800, 500, 800, "#8a3a35", .6) + scatter(211, 10, 6, (x, y, r) => star(x, y, 8 + r() * 20, "#e2c26e", (.5 + r() * .45).toFixed(2))), "#6e2528")],
    ["j_we3","Christbaumkugeln", () => { const c = ["#b5473f","#3f6b4f","#c9a24b","#6d5a8c","#b5473f","#3f6b4f","#c9a24b"]; let o = "";
      [180, 400, 620, 800, 980, 1200, 1420].forEach((x, i) => { const y = 260 + ((i * 137) % 5) * 70, r = 55 + (i % 3) * 14;
        o += `<path d='M${x} 0V${y - r}' stroke='#9a8f7a' stroke-width='2'/><rect x='${x - 12}' y='${y - r - 14}' width='24' height='16' rx='3' fill='#c2b38f'/><circle cx='${x}' cy='${y}' r='${r}' fill='${c[i]}'/><ellipse cx='${x - r * .35}' cy='${y - r * .4}' rx='${f0(r * .22)}' ry='${f0(r * .12)}' fill='#fff' fill-opacity='.35' transform='rotate(-35 ${f0(x - r * .35)} ${f0(y - r * .4)})'/>`; });
      return scene(`<rect width='1600' height='1000' fill='#eef0ec'/>` + o + dots(221, 60, "#c9a24b", 1.5, 3, .3, .7), "#eef0ec"); }]]]
};
const AR = [
  ["ar_saentis","Säntis", () => { const a = line(601, 700, 25), b = line(602, 830, 30);
    return scene(sky("#f6e6d4", "#d3e0ea") + `<path d='M0 1000L0 560L300 470L520 400L700 330L860 280L1010 240L1180 280L1400 330L1600 380L1600 1000Z' fill='#c3cfdb'/>` + alpstein("#8fa0b3") + saentisTop("#8fa0b3")
      + `<path d='M930 280L980 262L1010 255L1040 262L1080 300L1040 292L1010 280L975 290Z' fill='#f2f4f6'/>`
      + hill(601, 700, 25, "#a9c49a") + farms(603, a, 5, .7, .9) + hill(602, 830, 30, "#86ad72") + farms(604, b, 3, 1.1, 1.4), "#a9c49a"); }],
  ["ar_huegel","Appenzeller Hügel", () => { const a = line(611, 620, 35), b = line(612, 760, 40), c = line(613, 900, 30);
    return scene(sky("#eef4f1", "#d9e8e2") + hill(610, 520, 30, "#c6d9b8", .8) + hill(611, 620, 35, "#a9c798") + farms(614, a, 6, .6, .8) + roundTrees(615, a, 6, 40, 60, ["#6f9563"], "#5b4a3a")
      + hill(612, 760, 40, "#8cb57c") + farms(616, b, 4, .9, 1.2) + hill(613, 900, 30, "#6f9a60") + roundTrees(617, c, 4, 70, 100, ["#527a49","#5e8752"], "#4a3a2c"), "#8cb57c"); }],
  ["ar_alp","Alpaufzug", () => { let o = ""; const fy = x => 820 - x * .22;
    for (let i = 0; i < 9; i++){ const x = 260 + i * 120; o += i % 4 === 0 ? senn(x, fy(x) + 6, 1.6) : cow(x, fy(x) + 6, 1.5, i % 4 === 2 ? "#5e4636" : "#7a5a43"); }
    return scene(sky("#e8f1f6", "#f4f1e6") + alpstein("#a9b8c6") + saentisTop("#a9b8c6") + `<path d='M0 1000L0 760Q500 700 1600 450L1600 1000Z' fill='#a3c38e'/>` + `<path d='M0 1000L0 880Q800 820 1600 640L1600 1000Z' fill='#8bb574'/>`
      + `<path d='M100 860L1500 550' stroke='#cfc3a3' stroke-width='22' stroke-linecap='round' stroke-opacity='.7'/>` + o, "#a3c38e"); }],
  ["ar_herisau","Herisau", () => { const a = line(621, 640, 30), b = line(622, 800, 30); let v = "";
    const r = R(623); for (let i = 0; i < 14; i++){ const x = 520 + r() * 560; v += house(x, 690 + r() * 50, .8 + r() * .3); }
    return scene(sky("#f3ece2", "#d8e3e9") + hill(620, 540, 25, "#c3d4b5", .8) + hill(621, 640, 30, "#a8c497") + farms(624, a, 4, .6, .7) + church(800, 700, 1.3) + v
      + hill(622, 800, 30, "#8ab27a") + roundTrees(625, b, 6, 70, 100, ["#5e8752","#6f9563"], "#4a3a2c"), "#a8c497"); }],
  ["ar_sitter","Sittertal mit Brücke", () => { let river = "", L = [], Rr = [];
    for (let t = 0; t <= 1; t += .05){ const y = 1000 - t * 420, cx = 800 + 260 * Math.sin(t * 5), w = 150 * (1 - t) + 8; L.push(`${f0(cx - w)} ${f0(y)}`); Rr.unshift(`${f0(cx + w)} ${f0(y)}`); }
    river = `<path d='M${L.join("L")}L${Rr.join("L")}Z' fill='#8fb3c4'/>`;
    let via = `<rect x='120' y='600' width='1360' height='16' fill='#d8d0c2'/>`;
    for (let x = 120; x < 1480; x += 136) via += `<rect x='${x}' y='612' width='18' height='${x > 400 && x < 1200 ? 200 : 110}' fill='#cfc6b6'/><path d='M${x + 18} 616Q${x + 77} 690 ${x + 136} 616' fill='none' stroke='#cfc6b6' stroke-width='10'/>`;
    return scene(sky("#eef2ee", "#dfe7e4") + hill(631, 540, 30, "#b9cdb0", .7) + `<rect y='575' width='1600' height='425' fill='#a5c294'/>`
      + pines(632, x => 600, 22, 70, 120, "#6f8a78") + hill(633, 760, 20, "#93b386", .6) + river + via, "#93b386"); }],
  ["ar_muster","Appenzeller Muster", () => tile(90, 90, `<path d='M45 20C52 30 52 40 45 48C38 40 38 30 45 20Z' fill='#b8463a'/><path d='M45 48C34 44 28 36 30 28C38 32 42 40 45 48ZM45 48C56 44 62 36 60 28C52 32 48 40 45 48Z' fill='#d27a4f'/><path d='M45 48V66' stroke='#4f7d5c' stroke-width='2.5'/><path d='M45 60C40 56 34 56 32 58C36 62 41 62 45 60ZM45 60C50 56 56 56 58 60C54 63 49 62 45 60Z' fill='#4f7d5c'/>
      <circle cx='0' cy='0' r='3' fill='#c9a24b'/><circle cx='90' cy='0' r='3' fill='#c9a24b'/><circle cx='0' cy='90' r='3' fill='#c9a24b'/><circle cx='90' cy='90' r='3' fill='#c9a24b'/>`, "#f3ead9")],
  ["ar_winter","Appenzellerland im Winter", () => { const a = line(641, 640, 35), b = line(642, 790, 35);
    return scene(sky("#dfe7ef", "#f3f6f8") + alpstein("#c9d3de") + saentisTop("#c9d3de") + hill(640, 560, 25, "#e8eef3", .8) + hill(641, 640, 35, "#eef3f7") + farms(643, a, 5, .6, .8) + pines(644, a, 10, 50, 80, "#7d8f88")
      + hill(642, 790, 35, "#f7f9fb") + farms(645, b, 3, 1, 1.3) + dots(646, 120, "#fff", 1.5, 3.5, .6, 1), "#eef3f7"); }],
  ["ar_chlaus","Silvesterchläuse", () => { const a = line(651, 640, 25);
    return scene(sky("#1e2747", "#4a5680") + dots(650, 140, "#fff", .8, 1.8, .3, .8, 550) + hill(651, 640, 25, "#cfd8e6") + farms(652, a, 4, .7, .9, true) + `<rect y='780' width='1600' height='220' fill='#e7edf5'/>`
      + chlaus(520, 930, 1.7, 1) + chlaus(800, 950, 1.85, 2) + chlaus(1080, 930, 1.7, 3), "#cfd8e6"); }],
  ["ar_alpab","Alpabfahrt", () => { let o = ""; const fy = x => 600 + x * .2;
    for (let i = 0; i < 9; i++){ const x = 300 + i * 120; o += i % 4 === 0 ? senn(x, fy(x) + 6, 1.6) : cow(x, fy(x) + 6, 1.5, i % 4 === 2 ? "#5e4636" : "#7a5a43", true); }
    return scene(sky("#f4e6d2", "#e8d3b8") + alpstein("#b9a58d") + saentisTop("#b9a58d") + `<path d='M0 1000L0 560Q700 640 1600 760L1600 1000Z' fill='#c9a96a'/>` + roundTrees(661, x => 600 + x * .02, 8, 50, 80, ["#c98a45","#b5683a","#d9a441"], "#6e4a30")
      + `<path d='M0 1000L0 700Q800 760 1600 860L1600 1000Z' fill='#a99256'/>` + `<path d='M150 630L1500 900' stroke='#e2d3b0' stroke-width='22' stroke-linecap='round' stroke-opacity='.7'/>` + o, "#c9a96a"); }]
];
const AR_DEF = Object.fromEntries(AR.map(x => [x[0], x]));
SAISON.chlausen = ["Silvesterchlausen", [AR_DEF.ar_chlaus, AR_DEF.ar_winter]];
SAISON.alpaufzug = ["Alpaufzug", [AR_DEF.ar_alp, AR_DEF.ar_huegel]];
SAISON.alpabfahrt = ["Alpabfahrt", [AR_DEF.ar_alpab]];
const SAISON_ORDER = ["winter","fasnacht","ostern","fruehling","alpaufzug","sommer","august","alpabfahrt","herbst","advent","weihnachten","chlausen"];
const NEXT_SEASON = { advent:"winter", weihnachten:"winter", chlausen:"winter", fasnacht:"winter", ostern:"fruehling", alpaufzug:"fruehling", august:"sommer", alpabfahrt:"herbst" };

/* Register */
const DEF = {}, NAME = {};
const reg = list => list.map(([k, n, c]) => { NAME[k] = n; DEF[k] = c; return k; });
const CATS = [
  ["saison", "Jahreszeiten und Feste", [...new Set(SAISON_ORDER.flatMap(t => reg(SAISON[t][1])))]],
  ["ar", "Herisau und Appenzellerland", reg(AR)],
  ["natur", "Natur", reg(NATUR)],
  ["verlauf", "Farbverläufe", reg(VERLAUF)],
  ["uni", "Ruhig und einfarbig", reg(UNI)],
  ["muster", "Muster", reg(MUSTER)],
  ["schule", "Schule", reg(SCHULE)]
];
const cache = {};

/* ---------- Speicher (Favoriten, eigene Bilder) ---------- */
let store, shrink;
const favs = () => store.get("tafel.bgfav", []);
const ups = () => store.get("tafel.bgup", []);

function autoKey(now){ return SAISON[themeOf(now)][1][0][0]; }
function resolve(k){ return k === "auto" ? autoKey() : (k && k.startsWith("img:") ? "up:1" : ALIAS[k] || k); }
function css(k, w = 1600){
  k = resolve(k);
  if (k && k.startsWith("up:")){ const u = ups().find(x => x.id === k.slice(3)); return u ? `center/cover no-repeat url('${u.src}'), #2f3b35` : css("g1"); }
  const d = DEF[k]; if (d === undefined) return css("g1");
  if (typeof d !== "function") return d;
  const ck = k === "j_ad1" ? k + candles() : k;
  return cache[ck] || (cache[ck] = d());
}
function name(k){ k = ALIAS[k] || k; if (k === "auto") return "Automatisch nach Jahreszeit"; if (k && (k.startsWith("up:") || k.startsWith("img:"))) return "Eigenes Bild"; return NAME[k] || "Hintergrund"; }
function credit(){ return ""; }

/* ---------- Auswahl (Seitenleiste und Übersicht) ---------- */
const open = new Set();
let delArmed = null, msg = "";
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.3l-5.6 2.9 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>`;
const ZOOM = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5M11 8v6M8 11h6"/></svg>`;
/* Grossansicht: ganzer Bildschirm, mit Pfeilen blättern */
function preview(keys, i, pick){
  const v = document.createElement("div"); v.className = "bgview"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "Grossansicht");
  v.innerHTML = `<div class="bgvbar"><button class="bgvnav" data-v="-1" aria-label="Vorheriger Hintergrund">‹</button><b class="bgvname"></b><button class="bgvnav" data-v="1" aria-label="Nächster Hintergrund">›</button>
    <span class="bgvgap"></span><button class="bgvbtn" data-v="close">Schliessen</button><button class="bgvbtn bgvok" data-v="pick">Wählen</button></div>`;
  document.body.appendChild(v);
  const show = () => { v.style.background = css(keys[i], Math.min(2560, Math.round(screen.width * (devicePixelRatio || 1)))); v.querySelector(".bgvname").textContent = name(keys[i]) + ` (${i + 1} von ${keys.length})`; };
  const go = d => { i = (i + d + keys.length) % keys.length; show(); };
  const close = () => { v.remove(); removeEventListener("keydown", key, true); };
  const key = e => { e.stopPropagation();
    if (e.key === "ArrowLeft"){ go(-1); e.preventDefault(); } else if (e.key === "ArrowRight"){ go(1); e.preventDefault(); }
    else if (e.key === "Escape"){ close(); e.preventDefault(); } else if (e.key === "Enter"){ close(); pick(keys[i]); e.preventDefault(); } };
  addEventListener("keydown", key, true);
  let sx = null; v.onpointerdown = e => { sx = e.clientX; }; v.onpointerup = e => { if (sx !== null && Math.abs(e.clientX - sx) > 60 && !e.target.closest(".bgvbar")) go(e.clientX < sx ? 1 : -1); sx = null; };
  v.onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; const a = b.dataset.v;
    if (a === "close") close(); else if (a === "pick"){ close(); pick(keys[i]); } else go(+a); };
  show(); v.querySelector(".bgvok").focus();
}
function tileHtml(k, cur, opts = {}){
  const f = favs().includes(k), on = cur === k;
  return `<div class="bgt${on ? " on" : ""}"><button class="bgb" data-bg="${k}" style="background:${css(k, 360)}" aria-pressed="${on}" aria-label="${name(k)}"></button>`
    + `<button class="bgzoom" data-bgzoom="${k}" aria-label="Grossansicht">${ZOOM}</button>`
    + (opts.cap ? `<span class="bgcap">${opts.cap}</span>` : "")
    + (opts.del ? `<button class="bgx${delArmed === k ? " armed" : ""}" data-bgdel="${k}" aria-label="Bild löschen">${delArmed === k ? "Löschen?" : "✕"}</button>`
                : `<button class="bgfav${f ? " on" : ""}" data-bgfav="${k}" aria-label="${f ? "Favorit entfernen" : "Als Favorit markieren"}" aria-pressed="${f}">${STAR}</button>`)
    + `</div>`;
}
function render(el, o){
  const cur = o.current, lim = o.wide ? 14 : 6, th = themeOf(), fv = favs();
  const sec = (id, title, keys, pre = "", extra = "") => {
    const n = keys.length, isOpen = open.has(id), show = isOpen || n <= lim ? keys : keys.slice(0, lim - (pre ? 1 : 0));
    return `<div class="bgsec"><div class="bgsh"><h4>${title}</h4>${n > lim ? `<button class="bgmore" data-bgmore="${id}">${isOpen ? "Weniger" : `Alle anzeigen (${n})`}</button>` : ""}</div>
      <div class="bggrid">${pre}${show.map(k => tileHtml(k, cur)).join("")}</div>${extra}</div>`; };
  const nowKeys = SAISON[th][1].map(x => x[0]).concat(NEXT_SEASON[th] ? SAISON[NEXT_SEASON[th]][1].map(x => x[0]) : []);
  let h = "";
  if (fv.length) h += sec("fav", "Favoriten", fv.filter(k => k.startsWith("up:") ? ups().some(u => "up:" + u.id === k) : DEF[k] !== undefined));
  h += `<div class="bgsec"><div class="bgsh"><h4>Jetzt aktuell: ${SAISON[th][0]}</h4></div><div class="bggrid">${tileHtml("auto", cur, { cap: "Automatisch" })}${nowKeys.map(k => tileHtml(k, cur)).join("")}</div></div>`;
  h += `<div class="bgsec"><div class="bgsh"><h4>Meine Bilder</h4></div><div class="bggrid"><label class="bgadd" aria-label="Eigenes Bild hinzufügen"><input type="file" accept="image/*" hidden data-bgfile><span>+</span></label>${ups().map(u => tileHtml("up:" + u.id, cur, { del: true })).join("")}</div>${msg ? `<p class="bgmsg">${msg}</p>` : ""}</div>`;
  h += CATS.map(([id, t, keys]) => sec(id, t, keys)).join("");
  el.innerHTML = h;
  const again = () => render(el, o);
  el.onclick = e => {
    const t = e.target;
    const zb = t.closest("[data-bgzoom]"); if (zb){ const keys = [...zb.closest(".bggrid").querySelectorAll("[data-bgzoom]")].map(x => x.dataset.bgzoom); preview(keys, keys.indexOf(zb.dataset.bgzoom), o.pick); return; }
    const fb = t.closest("[data-bgfav]"); if (fb){ const k = fb.dataset.bgfav, l = favs(), i = l.indexOf(k); i < 0 ? l.unshift(k) : l.splice(i, 1); store.set("tafel.bgfav", l); again(); return; }
    const db = t.closest("[data-bgdel]"); if (db){ const k = db.dataset.bgdel;
      if (delArmed === k){ store.set("tafel.bgup", ups().filter(u => "up:" + u.id !== k)); store.set("tafel.bgfav", favs().filter(x => x !== k)); delArmed = null; if (o.current === k) o.pick("auto"); else again(); }
      else { delArmed = k; again(); setTimeout(() => { if (delArmed === k){ delArmed = null; if (el.isConnected) again(); } }, 3000); }
      return; }
    const mb = t.closest("[data-bgmore]"); if (mb){ const id = mb.dataset.bgmore; open.has(id) ? open.delete(id) : open.add(id); again(); return; }
    const b = t.closest("[data-bg]"); if (b){ o.pick(b.dataset.bg); return; }
  };
  el.onchange = e => { const inp = e.target.closest("[data-bgfile]"); if (!inp || !inp.files[0]) return;
    shrink(inp.files[0], 1920, url => { const id = Date.now().toString(36), l = ups(); l.unshift({ id, src: url });
      if (store.set("tafel.bgup", l)){ msg = ""; o.pick("up:" + id); }
      else { msg = "Kein Platz mehr für weitere Bilder. Lösche zuerst ein eigenes Bild."; again(); } }); };
}

function init(opts){
  store = opts.store; shrink = opts.shrink;
  /* früheres einzelnes eigenes Bild übernehmen */
  const old = store.get("tafel.bgimg", ""); if (old && !ups().some(u => u.id === "1")){ const l = ups(); l.push({ id: "1", src: old }); if (store.set("tafel.bgup", l)) try{ localStorage.removeItem("tafel.bgimg"); }catch(e){} }
  const fv = favs(); if (fv.some(k => ALIAS[k])) store.set("tafel.bgfav", [...new Set(fv.map(k => ALIAS[k] || k))]);
  return { css, name, credit, render, resolve, themeOf, candles };
}
return { init, themeOf, candles, easter };
})();
