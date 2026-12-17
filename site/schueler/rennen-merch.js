/* Figur, Merch und Welten des Kopfrechnen-Rennens (Pipo 17.12.2026: «Biber-Sprung-Vibes, aber etwas Neues,
   mit so abartig viel Merch und Welten», kein Weihnachtsthema). Alles eigene Zeichnungen im Fineliner-Stil.
   window.RennMerch = { TIERE, SACHEN, WELTEN, SLOTS, figur(aussehen), welt(id), ... } */
"use strict";
(function(){
  const L = "#2b2724";                       /* Fineliner-Strich */
  const S = `stroke="${L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const s1 = `stroke="${L}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

  /* ---------- Tiere (Fahrerinnen und Fahrer) ---------- */
  const TIERE = [
    { id: "fuchs", name: "Fuchs Flitz", ab: 0, fell: "#e8823a", bauch: "#fff3e3", ohr: "spitz", innen: "#3a2a22" },
    { id: "hase", name: "Hase Hopp", ab: 400, fell: "#c9b49a", bauch: "#fbf4ea", ohr: "lang", innen: "#f2a9b4" },
    { id: "katze", name: "Katze Mia", ab: 900, fell: "#8d8781", bauch: "#efe9e2", ohr: "spitz", innen: "#f2a9b4", streifen: 1 },
    { id: "panda", name: "Panda Pong", ab: 1500, fell: "#f7f4ef", bauch: "#ffffff", ohr: "rund", innen: "#2b2724", panda: 1 },
    { id: "waschbaer", name: "Waschbär Rocco", ab: 2200, fell: "#9a948d", bauch: "#e6e1da", ohr: "spitz", innen: "#4a4440", maske: 1 },
    { id: "koala", name: "Koala Kiki", ab: 3000, fell: "#a9a6a4", bauch: "#eeebe8", ohr: "gross", innen: "#efe2e2", nase: "#3b3532" },
    { id: "loewe", name: "Löwe Leo", ab: 4000, fell: "#e8b04a", bauch: "#fbecc8", ohr: "rund", innen: "#c27a2a", maehne: "#b5651d" },
    { id: "gepard", name: "Gepard Gino", ab: 5500, fell: "#f0c25a", bauch: "#fff4d6", ohr: "klein", innen: "#3a2a22", punkte: 1 },
    { id: "drache", name: "Drache Draco", ab: 8000, fell: "#5fb37a", bauch: "#e6f0a8", ohr: "horn", innen: "#f2b632", stacheln: 1 }
  ];

  function ohren(t){
    const f = t.fell, i = t.innen;
    switch (t.ohr){
      case "lang": return `<path d="M40 22 C34 2 38-6 45 0 C49 6 47 16 46 22Z" fill="${f}" ${S}/><path d="M42 18 C39 6 41 2 44 4 C46 8 45 14 44 18Z" fill="${i}"/>
        <path d="M54 22 C56 2 62-6 67 1 C70 8 63 16 60 23Z" fill="${f}" ${S}/><path d="M57 18 C59 7 62 3 64 5 C65 9 62 14 59 19Z" fill="${i}"/>`;
      case "rund": return `<circle cx="38" cy="20" r="7" fill="${t.panda ? L : f}" ${S}/><circle cx="62" cy="20" r="7" fill="${t.panda ? L : f}" ${S}/>${t.panda ? "" : `<circle cx="38" cy="20" r="3.2" fill="${i}"/><circle cx="62" cy="20" r="3.2" fill="${i}"/>`}`;
      case "gross": return `<circle cx="35" cy="22" r="10" fill="${f}" ${S}/><circle cx="65" cy="22" r="10" fill="${f}" ${S}/><circle cx="35" cy="23" r="5.5" fill="${i}"/><circle cx="65" cy="23" r="5.5" fill="${i}"/>`;
      case "klein": return `<path d="M37 24 L39 13 L47 19Z" fill="${f}" ${S}/><path d="M63 24 L61 13 L53 19Z" fill="${f}" ${S}/>`;
      case "horn": return `<path d="M40 21 L36 6 L46 17Z" fill="${i}" ${S}/><path d="M60 21 L64 6 L54 17Z" fill="${i}" ${S}/>`;
      default: return `<path d="M36 26 L37 8 L49 19Z" fill="${f}" ${S}/><path d="M39 21 L39.5 13 L45 18Z" fill="${i}"/><path d="M64 26 L63 8 L51 19Z" fill="${f}" ${S}/><path d="M61 21 L60.5 13 L55 18Z" fill="${i}"/>`;
    }
  }
  /* Kopf (Mitte 50/32), schaut nach rechts */
  function kopf(t){
    let x = ohren(t);
    if (t.maehne) x += `<circle cx="50" cy="33" r="21" fill="${t.maehne}" ${S}/>`;
    x += `<circle cx="50" cy="33" r="15" fill="${t.fell}" ${S}/>`;
    if (t.panda) x += `<ellipse cx="46" cy="31" rx="4.4" ry="5.4" fill="${L}"/><ellipse cx="57" cy="31" rx="4.4" ry="5.4" fill="${L}"/>`;
    if (t.maske) x += `<path d="M38 30 Q50 24 63 30 Q60 36 55 34 Q50 31 45 34 Q40 36 38 30Z" fill="#3b3532"/>`;
    if (t.streifen) x += `<path d="M47 19v5M51 18v6M55 19v5" ${s1} fill="none"/>`;
    if (t.punkte) x += `<circle cx="42" cy="24" r="1.3" fill="${L}"/><circle cx="58" cy="23" r="1.3" fill="${L}"/><circle cx="40" cy="38" r="1.2" fill="${L}"/>`;
    x += `<ellipse cx="57" cy="39" rx="8" ry="5.5" fill="${t.bauch}" ${s1}/>`;
    x += `<circle cx="46" cy="31" r="2.3" fill="${t.panda ? "#fff" : L}"/><circle cx="57" cy="31" r="2.3" fill="${t.panda ? "#fff" : L}"/>`;
    x += `<circle cx="46.8" cy="30.2" r=".8" fill="${t.panda ? L : "#fff"}"/><circle cx="57.8" cy="30.2" r=".8" fill="${t.panda ? L : "#fff"}"/>`;
    x += `<ellipse cx="63" cy="37" rx="2.6" ry="2" fill="${t.nase || L}"/><path d="M58 42 Q61 44 64 42" fill="none" ${s1}/>`;
    if (t.stacheln) x += `<path d="M36 26 l-5-3 l3 6 M35 33 l-6 0 l5 4" fill="${t.innen}" ${s1}/>`;
    return x;
  }
  function koerper(t, beine){
    return `${beine ? `<g class="kr-beine"><path d="M44 70 L42 80" ${S} fill="none"/><path d="M56 70 L59 80" ${S} fill="none"/></g>` : `<path d="M42 72 Q44 79 50 78 Q56 79 60 72" ${S} fill="${t.fell}"/>`}
      <path d="M36 56 Q35 44 50 44 Q65 44 64 58 Q64 73 50 73 Q36 73 36 56Z" fill="${t.fell}" ${S}/>
      <ellipse cx="51" cy="60" rx="8" ry="9" fill="${t.bauch}"/>
      <path d="M36 60 Q24 62 20 54" fill="none" ${S}/>`;  /* Schwanz nach hinten */
  }
  const arm = t => `<path d="M60 53 Q67 55 71 59" fill="none" ${S}/><circle cx="72" cy="60" r="3.2" fill="${t.fell}" ${S}/>`;

  /* ---------- Sachen pro Slot. d() = Zeichnung (Figur 100×100), vorne = über der Figur ---------- */
  const SLOTS = [
    { id: "fz", name: "Fahrzeuge" }, { id: "kopf", name: "Hüte und Helme" }, { id: "augen", name: "Brillen" },
    { id: "hals", name: "Hals" }, { id: "shirt", name: "Kleider" }, { id: "hand", name: "In der Hand" },
    { id: "spur", name: "Spuren" }, { id: "welt", name: "Welten" }, { id: "tier", name: "Tiere" }
  ];
  const rad = (x, y, r = 7, f = "#3b3532") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/><circle cx="${x}" cy="${y}" r="${r * .38}" fill="#d8d2ca" ${s1}/>`;
  const speiche = (x, y, r = 8) => `<g class="kr-dreh" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${S}/><path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" ${s1}/></g>`;
  const SACHEN = [
    /* Fahrzeuge (slot fz): hinten = hinter der Figur, vorne = davor */
    { id: "schuhe", slot: "fz", name: "Turnschuhe", ab: 0, laufen: 1, vorne: `<path d="M38 80h8l1 3h-10Z M55 80h8l2 3H54Z" fill="#e2543e" ${s1}/>` },
    { id: "skate", slot: "fz", name: "Skateboard", ab: 30, hinten: `<path d="M24 82 Q22 86 28 86 H74 Q80 86 78 82Z" fill="#4f8fc9" ${S}/>${rad(32, 91, 4)}${rad(70, 91, 4)}` },
    { id: "trotti", slot: "fz", name: "Trottinett", ab: 80, hinten: `<path d="M70 84 L74 46 M68 46h10" ${S} fill="none"/><path d="M26 84H74" ${S}/>${rad(28, 90, 5, "#f2b632")}${rad(73, 90, 5, "#f2b632")}` },
    { id: "velo", slot: "fz", name: "Velo", ab: 150, hinten: `${speiche(28, 88)}${speiche(74, 88)}<path d="M28 88 L44 74 L62 74 L74 88 M44 74 L52 88 L62 74 M62 74 L64 58 M60 58h8" fill="none" stroke="#e2543e" stroke-width="3" stroke-linecap="round"/>` },
    { id: "seifenkiste", slot: "fz", name: "Seifenkiste", ab: 250, hinten: `${rad(30, 90)}${rad(72, 90)}`, vorne: `<path d="M20 70 H80 L84 84 H18Z" fill="#c98a4b" ${S}/><path d="M28 75h46M30 79h44" ${s1}/><text x="49" y="83" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">7</text>` },
    { id: "kart", slot: "fz", name: "Go-Kart", ab: 400, hinten: `${rad(28, 90)}${rad(74, 90)}`, vorne: `<path d="M16 76 Q16 70 24 70 H70 L86 80 Q86 86 80 86 H20 Q16 86 16 80Z" fill="#2f9e6b" ${S}/><path d="M70 70 L66 60" ${S}/><circle cx="66" cy="59" r="4" fill="none" ${S}/>` },
    { id: "toeff", slot: "fz", name: "Töff", ab: 600, hinten: `${speiche(26, 88, 9)}${speiche(76, 88, 9)}`, vorne: `<path d="M26 88 L40 72 H64 L76 88" fill="none" ${S}/><path d="M38 70 Q52 62 66 70 L62 78 H42Z" fill="#3b6fb6" ${S}/><path d="M66 70 L72 60 h6" ${S} fill="none"/><circle cx="80" cy="64" r="2.5" fill="#f2b632" ${s1}/>` },
    { id: "quad", slot: "fz", name: "Quad", ab: 850, hinten: `${rad(28, 88, 9)}${rad(74, 88, 9)}`, vorne: `<path d="M18 80 Q20 70 32 72 H70 Q82 70 84 80 Z" fill="#f08a24" ${S}/><path d="M66 72 L70 60 h8" ${S} fill="none"/>` },
    { id: "traktor", slot: "fz", name: "Traktor", ab: 1100, hinten: `${rad(30, 84, 13, "#3b3532")}${rad(76, 90, 7, "#3b3532")}`, vorne: `<path d="M44 66 H80 Q86 66 86 74 V84 H44Z" fill="#c33a32" ${S}/><path d="M78 66 V56 M74 56h8" ${S}/><path d="M50 72h28" ${s1}/>` },
    { id: "rennwagen", slot: "fz", name: "Rennwagen", ab: 1500, hinten: `${rad(26, 89, 8)}${rad(76, 89, 8)}`, vorne: `<path d="M10 82 Q12 72 26 72 H58 Q70 70 90 80 L92 86 H12Z" fill="#d93b30" ${S}/><path d="M8 70 h14 v10" fill="#d93b30" ${S}/><text x="46" y="83" font-size="9" font-weight="800" text-anchor="middle" fill="#fff">1</text>` },
    { id: "jetski", slot: "fz", name: "Jetski", ab: 2000, hinten: `<path class="kr-welle" d="M8 92 Q18 86 28 92 T48 92 T68 92 T90 92" fill="none" stroke="#6fb7e3" stroke-width="3" stroke-linecap="round"/>`, vorne: `<path d="M16 80 H70 Q86 80 92 86 Q80 92 20 92 Q14 88 16 80Z" fill="#ffd23f" ${S}/><path d="M64 80 L68 62 h8" ${S} fill="none"/>` },
    { id: "hover", slot: "fz", name: "Hoverboard", ab: 2700, hinten: `<ellipse cx="50" cy="96" rx="28" ry="3" fill="#7fe3ff" opacity=".55"/><path d="M20 84 Q50 78 82 84 Q86 88 80 90 H22 Q16 88 20 84Z" fill="#9b6ad9" ${S}/><path d="M30 87h40" stroke="#7fe3ff" stroke-width="2"/>` },
    { id: "kutsche", slot: "fz", name: "Kürbis-Kutsche", ab: 3500, hinten: `${speiche(28, 88, 9)}${speiche(74, 88, 9)}`, vorne: `<path d="M18 80 Q14 62 32 64 Q50 56 68 64 Q86 62 82 80 Q50 92 18 80Z" fill="#f08a24" ${S}/><path d="M40 64 Q38 74 42 84 M60 64 Q62 74 58 84" ${s1} fill="none"/>` },
    { id: "rakete", slot: "fz", name: "Rakete", ab: 4500, hinten: `<path class="kr-flamme" d="M14 80 Q2 84 14 88 Q4 92 18 90" fill="#ffb03b" stroke="#e2543e" stroke-width="2"/>`, vorne: `<path d="M16 76 H70 Q90 76 96 84 Q90 92 70 92 H16Z" fill="#e8e4df" ${S}/><circle cx="74" cy="84" r="4" fill="#7fc4ff" ${s1}/><path d="M22 76 L14 68 V76 M22 92 L14 98 V92" fill="#d93b30" ${S}/>` },
    { id: "ufo", slot: "fz", name: "UFO", ab: 6000, hinten: `<path d="M40 96 L30 104 M60 96 L70 104" stroke="#bff26b" stroke-width="2"/>`, vorne: `<ellipse cx="50" cy="84" rx="40" ry="9" fill="#9aa4ad" ${S}/><ellipse cx="50" cy="81" rx="20" ry="4" fill="#c7d0d8"/><circle cx="22" cy="85" r="2" fill="#f2b632"/><circle cx="50" cy="89" r="2" fill="#f2b632"/><circle cx="78" cy="85" r="2" fill="#f2b632"/>` },
    { id: "teppich", slot: "fz", name: "Fliegender Teppich", ab: 7500, vorne: `<path class="kr-wehen" d="M12 82 Q30 76 50 82 T90 80 L88 88 Q70 94 50 88 T14 90Z" fill="#7a3fa0" ${S}/><path d="M20 85 Q50 80 82 84" stroke="#f2b632" stroke-width="2" fill="none"/>` },
    { id: "einhorn", slot: "fz", name: "Einhorn", ab: 9500, hinten: `<path d="M20 64 Q20 56 30 58 L68 60 Q78 60 78 70 L76 76 H24Z" fill="#fff" ${S}/><path d="M28 76v14M40 76v14M62 76v14M72 76v14" ${S}/><path d="M74 62 Q84 50 90 54 Q92 62 82 66" fill="#fff" ${S}/><path d="M86 52 L92 40 L90 54" fill="#f2b632" ${s1}/><path d="M20 62 Q10 60 12 72 Q16 66 22 68" fill="#f29bd0" ${S}/>` },

    /* Kopf */
    { id: "cap", slot: "kopf", name: "Dächlikappe", ab: 20, d: `<path d="M36 22 Q50 8 64 22Z" fill="#3b6fb6" ${S}/><path d="M60 21 Q72 20 76 24 H60Z" fill="#3b6fb6" ${S}/>` },
    { id: "stirnband", slot: "kopf", name: "Stirnband", ab: 60, d: `<path d="M35 26 Q50 18 65 26 L64 30 Q50 22 36 30Z" fill="#e2543e" ${S}/><path d="M36 29 Q28 30 26 36 M36 28 Q30 26 26 28" stroke="#e2543e" stroke-width="3" fill="none"/>` },
    { id: "velohelm", slot: "kopf", name: "Velohelm", ab: 120, d: `<path d="M34 28 Q34 10 52 12 Q68 14 67 28Z" fill="#2f9e6b" ${S}/><path d="M42 14 v10 M50 12 v12 M58 13 v12" ${s1}/>` },
    { id: "zylinder", slot: "kopf", name: "Zylinder", ab: 200, d: `<path d="M34 22 H66 L64 18 H36Z" fill="#2b2724" ${S}/><rect x="40" y="2" width="20" height="17" fill="#2b2724" ${S}/><path d="M40 15h20" stroke="#d93b30" stroke-width="3"/>` },
    { id: "cowboy", slot: "kopf", name: "Cowboyhut", ab: 300, d: `<path d="M28 22 Q50 30 72 20 Q66 24 50 25 Q34 26 28 22Z" fill="#a86b35" ${S}/><path d="M38 22 Q38 6 50 9 Q62 6 62 22Z" fill="#a86b35" ${S}/>` },
    { id: "bauhelm", slot: "kopf", name: "Bauhelm", ab: 450, d: `<path d="M34 24 Q34 8 50 9 Q66 8 66 24Z" fill="#ffd23f" ${S}/><path d="M30 24 H70" ${S}/><path d="M50 9 V24" ${s1}/>` },
    { id: "propeller", slot: "kopf", name: "Propellermütze", ab: 650, d: `<path d="M36 22 Q50 6 64 22Z" fill="#e2543e" ${S}/><path d="M43 18 Q50 8 57 18" fill="#3b6fb6"/><path d="M50 11 V4" ${S}/><g class="kr-propeller" style="transform-origin:50px 4px"><path d="M38 4 H62" stroke="#f2b632" stroke-width="3.5" stroke-linecap="round"/></g>` },
    { id: "pirat", slot: "kopf", name: "Piratenhut", ab: 900, d: `<path d="M28 22 Q34 4 50 10 Q66 4 72 22 Q50 16 28 22Z" fill="#2b2724" ${S}/><circle cx="50" cy="15" r="2.6" fill="#fff"/>` },
    { id: "wikinger", slot: "kopf", name: "Wikingerhelm", ab: 1200, d: `<path d="M35 24 Q35 9 50 9 Q65 9 65 24Z" fill="#9aa4ad" ${S}/><path d="M36 18 Q26 14 28 4 Q32 12 38 13Z M64 18 Q74 14 72 4 Q68 12 62 13Z" fill="#fbf4ea" ${S}/>` },
    { id: "koch", slot: "kopf", name: "Kochmütze", ab: 1600, d: `<path d="M38 22 V14 Q30 10 36 4 Q42 -2 50 3 Q58 -2 64 4 Q70 10 62 14 V22Z" fill="#fff" ${S}/>` },
    { id: "rennhelm", slot: "kopf", name: "Rennhelm", ab: 2100, d: `<path d="M33 34 Q30 12 50 12 Q70 12 68 30 L62 34Z" fill="#d93b30" ${S}/><path d="M52 24 H68 V31 H54Z" fill="#7fc4ff" ${S}/>` },
    { id: "zauber", slot: "kopf", name: "Zauberhut", ab: 2800, d: `<path d="M32 22 Q50 28 68 22 L54 -6 Q50 2 32 22Z" fill="#3a3d9e" ${S}/><path d="M48 8 l1.5 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.4z" fill="#f2b632"/>` },
    { id: "krone", slot: "kopf", name: "Krone", ab: 3800, d: `<path d="M37 22 L35 8 L43 15 L50 5 L57 15 L65 8 L63 22Z" fill="#f2b632" ${S}/><circle cx="50" cy="16" r="2" fill="#d93b30"/>` },
    { id: "astronaut", slot: "kopf", name: "Astronautenhelm", ab: 5000, vorne: 1, d: `<circle cx="50" cy="32" r="21" fill="#bfe6ff" fill-opacity=".35" ${S}/><path d="M38 20 Q44 15 50 15" stroke="#fff" stroke-width="2.5" fill="none"/>` },

    /* Augen */
    { id: "sonne", slot: "augen", name: "Sonnenbrille", ab: 40, d: `<path d="M40 29 H62" ${S}/><rect x="41" y="28" width="10" height="7" rx="3" fill="#2b2724"/><rect x="53" y="28" width="10" height="7" rx="3" fill="#2b2724"/>` },
    { id: "rund", slot: "augen", name: "Runde Brille", ab: 100, d: `<circle cx="46" cy="31" r="5" fill="none" ${S}/><circle cx="57" cy="31" r="5" fill="none" ${S}/><path d="M51 31h1" ${S}/>` },
    { id: "herz", slot: "augen", name: "Herzbrille", ab: 350, d: `<path d="M46 36 l-5-5 a3 3 0 0 1 5-3.5 a3 3 0 0 1 5 3.5Z M57 36 l-5-5 a3 3 0 0 1 5-3.5 a3 3 0 0 1 5 3.5Z" fill="#f2557e" ${s1}/>` },
    { id: "stern", slot: "augen", name: "Sternbrille", ab: 700, d: `<path d="M46 25 l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z M57 25 l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#f2b632" ${s1}/>` },
    { id: "rennbrille", slot: "augen", name: "Rennbrille", ab: 1000, d: `<path d="M36 31 Q50 24 66 30" stroke="#5a4a3a" stroke-width="3" fill="none"/><rect x="41" y="27" width="22" height="8" rx="4" fill="#f2b632" fill-opacity=".85" ${S}/>` },
    { id: "dreid", slot: "augen", name: "3D-Brille", ab: 1400, d: `<path d="M40 28 H64 V35 H40Z" fill="#fff" ${S}/><rect x="42" y="29.5" width="9" height="4" fill="#e2543e"/><rect x="53" y="29.5" width="9" height="4" fill="#4fb0e8"/>` },
    { id: "taucher", slot: "augen", name: "Taucherbrille", ab: 2400, d: `<rect x="40" y="25" width="25" height="12" rx="5" fill="#7fd6f2" fill-opacity=".7" ${S}/><path d="M36 30 Q30 30 30 36" ${S} fill="none"/>` },
    { id: "laser", slot: "augen", name: "Laserbrille", ab: 4200, d: `<path d="M40 28 H66 L64 35 H40Z" fill="#2b2724" ${s1}/><path class="kr-blink" d="M42 31 H64" stroke="#ff3b6b" stroke-width="2"/>` },

    /* Hals */
    { id: "schal", slot: "hals", name: "Schal", ab: 50, d: `<path d="M38 46 Q50 52 62 46 L62 50 Q50 56 38 50Z" fill="#e2543e" ${S}/><path d="M40 50 L34 64 L40 64 L44 52" fill="#e2543e" ${S}/>` },
    { id: "fliege", slot: "hals", name: "Fliege", ab: 140, d: `<path d="M50 48 L42 44 V52Z M50 48 L58 44 V52Z" fill="#d93b30" ${S}/><circle cx="50" cy="48" r="2" fill="#b02b22"/>` },
    { id: "halstuch", slot: "hals", name: "Halstuch", ab: 320, d: `<path d="M38 45 Q50 50 62 45 L52 60 Q50 62 48 60Z" fill="#3b6fb6" ${S}/><circle cx="46" cy="50" r="1.2" fill="#fff"/><circle cx="54" cy="50" r="1.2" fill="#fff"/>` },
    { id: "krawatte", slot: "hals", name: "Krawatte", ab: 550, d: `<path d="M47 46 H53 L52 50 L55 64 L50 68 L45 64 L48 50Z" fill="#2f9e6b" ${S}/>` },
    { id: "medaille", slot: "hals", name: "Goldmedaille", ab: 1300, d: `<path d="M42 45 L50 58 L58 45" stroke="#3b6fb6" stroke-width="3" fill="none"/><circle cx="50" cy="61" r="5" fill="#f2b632" ${S}/><text x="50" y="63.5" font-size="6" font-weight="800" text-anchor="middle" fill="#7a5a12">1</text>` },
    { id: "kette", slot: "hals", name: "Goldkette", ab: 2600, d: `<path d="M40 46 Q50 60 60 46" stroke="#f2b632" stroke-width="2.5" fill="none" stroke-dasharray="2 1.5"/><path d="M47 54 h6 l-3 5z" fill="#f2b632" ${s1}/>` },
    { id: "umhang", slot: "hals", name: "Superhelden-Umhang", ab: 3300, hinten: 1, d: `<path class="kr-wehen" d="M40 46 Q28 54 12 50 Q16 62 10 72 Q26 70 40 66Z" fill="#d93b30" ${S}/>` },

    /* Kleider */
    { id: "tshirt", slot: "shirt", name: "T-Shirt Blau", ab: 70, d: `<path d="M37 52 Q37 45 50 45 Q63 45 63 52 V68 Q50 72 37 68Z" fill="#4f8fc9" ${S}/>` },
    { id: "ringel", slot: "shirt", name: "Ringelshirt", ab: 180, d: `<path d="M37 52 Q37 45 50 45 Q63 45 63 52 V68 Q50 72 37 68Z" fill="#fff" ${S}/><path d="M37 52H63M37 58H63M37 64H63" stroke="#e2543e" stroke-width="2.6"/>` },
    { id: "hoodie", slot: "shirt", name: "Hoodie", ab: 380, d: `<path d="M36 52 Q36 44 50 44 Q64 44 64 52 V69 Q50 73 36 69Z" fill="#8a63c9" ${S}/><path d="M44 62 H56 V68 H44Z" fill="none" ${s1}/><path d="M47 46 V52 M53 46 V52" ${s1}/>` },
    { id: "trikot", slot: "shirt", name: "Fussballtrikot", ab: 600, d: `<path d="M37 52 Q37 45 50 45 Q63 45 63 52 V68 Q50 72 37 68Z" fill="#2f9e6b" ${S}/><text x="51" y="64" font-size="10" font-weight="800" text-anchor="middle" fill="#fff">10</text>` },
    { id: "latzhose", slot: "shirt", name: "Latzhose", ab: 800, d: `<path d="M40 56 H60 V70 Q50 73 40 70Z" fill="#3b6fb6" ${S}/><path d="M42 56 L40 46 M58 56 L60 46" stroke="#3b6fb6" stroke-width="3"/><circle cx="44" cy="58" r="1.4" fill="#f2b632"/><circle cx="56" cy="58" r="1.4" fill="#f2b632"/>` },
    { id: "rennanzug", slot: "shirt", name: "Rennanzug", ab: 1800, d: `<path d="M36 52 Q36 44 50 44 Q64 44 64 52 V70 Q50 74 36 70Z" fill="#f2f0ec" ${S}/><path d="M50 44 V72" stroke="#d93b30" stroke-width="4"/><path d="M36 60 H64" stroke="#d93b30" stroke-width="2"/>` },
    { id: "hawaii", slot: "shirt", name: "Hawaiihemd", ab: 2300, d: `<path d="M37 52 Q37 45 50 45 Q63 45 63 52 V68 Q50 72 37 68Z" fill="#2bb5a6" ${S}/><circle cx="43" cy="54" r="2.6" fill="#f2557e"/><circle cx="56" cy="62" r="2.6" fill="#ffd23f"/><circle cx="47" cy="65" r="2" fill="#f2557e"/><path d="M50 45 V70" ${s1}/>` },
    { id: "ritter", slot: "shirt", name: "Ritterrüstung", ab: 3600, d: `<path d="M36 52 Q36 44 50 44 Q64 44 64 52 V70 Q50 74 36 70Z" fill="#b8c0c8" ${S}/><path d="M42 50 L50 60 L58 50" fill="none" ${s1}/><circle cx="50" cy="64" r="3" fill="#d93b30" ${s1}/>` },
    { id: "goldanzug", slot: "shirt", name: "Goldanzug", ab: 6500, d: `<path d="M36 52 Q36 44 50 44 Q64 44 64 52 V70 Q50 74 36 70Z" fill="#f2b632" ${S}/><path d="M40 52 l2 2 M56 60 l2 2 M46 66 l2 -2" stroke="#fff" stroke-width="1.6"/>` },

    /* In der Hand */
    { id: "bleistift", slot: "hand", name: "Bleistift", ab: 30, d: `<path d="M70 62 L84 44 L87 46 L73 64Z" fill="#ffd23f" ${s1}/><path d="M84 44 L87 40 L87 46Z" fill="#2b2724"/>` },
    { id: "lolli", slot: "hand", name: "Lolli", ab: 90, d: `<path d="M72 60 V44" ${S}/><circle cx="72" cy="40" r="6" fill="#f2557e" ${S}/><path d="M68 38 Q72 34 76 40 Q72 44 70 40" fill="none" stroke="#fff" stroke-width="1.5"/>` },
    { id: "glace", slot: "hand", name: "Glace", ab: 240, d: `<path d="M68 52 L72 64 L76 52Z" fill="#e2b273" ${s1}/><circle cx="72" cy="48" r="5.5" fill="#f9c6d6" ${S}/>` },
    { id: "fahne", slot: "hand", name: "Zielflagge", ab: 420, d: `<path d="M72 64 V30" ${S}/><path class="kr-wehen" d="M72 30 H90 V42 H72Z" fill="#fff" ${s1}/><path d="M72 30h4.5v4h-4.5Z M81 30h4.5v4H81Z M76.5 34h4.5v4h-4.5Z M85.5 34H90v4h-4.5Z M72 38h4.5v4h-4.5Z M81 38h4.5v4H81Z" fill="#2b2724"/>` },
    { id: "rechner", slot: "hand", name: "Taschenrechner (ohne Batterie)", ab: 700, d: `<rect x="68" y="50" width="12" height="16" rx="2" fill="#5a6470" ${S}/><rect x="70" y="52" width="8" height="4" fill="#bff26b"/><path d="M71 59h1M74 59h1M77 59h1M71 62h1M74 62h1M77 62h1" stroke="#fff" stroke-width="1.6"/>` },
    { id: "ballon", slot: "hand", name: "Ballon", ab: 1000, d: `<path d="M72 60 Q76 44 74 26" fill="none" ${s1}/><ellipse cx="74" cy="18" rx="8" ry="10" fill="#e2543e" ${S}/>` },
    { id: "pokal", slot: "hand", name: "Pokal", ab: 1700, d: `<path d="M66 46 H80 Q80 58 73 58 Q66 58 66 46Z" fill="#f2b632" ${S}/><path d="M73 58 V62 M68 64 H78" ${S}/>` },
    { id: "zauberstab", slot: "hand", name: "Zauberstab", ab: 2900, d: `<path d="M70 62 L86 40" stroke="#2b2724" stroke-width="3" stroke-linecap="round"/><path class="kr-blink" d="M87 31 l2 4 4 .5-3 2.8.8 4.2-3.8-2-3.8 2 .8-4.2-3-2.8 4-.5z" fill="#f2b632"/>` },
    { id: "schwert", slot: "hand", name: "Leuchtschwert", ab: 4800, d: `<path d="M72 62 L76 54" stroke="#3b3532" stroke-width="4" stroke-linecap="round"/><path class="kr-blink" d="M76 54 L92 22" stroke="#6bff9b" stroke-width="4" stroke-linecap="round"/>` },

    /* Spuren hinter dem Fahrzeug (im Rennen) */
    { id: "staub", slot: "spur", name: "Staubwolke", ab: 0, farbe: ["#d8cfc2", "#e8e0d4"] },
    { id: "funken", slot: "spur", name: "Funken", ab: 260, farbe: ["#ffd23f", "#ff8a3b"] },
    { id: "blasen", slot: "spur", name: "Seifenblasen", ab: 500, farbe: ["#bfe6ff", "#e7d0ff"] },
    { id: "herzen", slot: "spur", name: "Herzli", ab: 900, farbe: ["#f2557e", "#ffb3c6"], form: "herz" },
    { id: "sterne", slot: "spur", name: "Sternenstaub", ab: 1500, farbe: ["#f2b632", "#fff2a8"], form: "stern" },
    { id: "feuer", slot: "spur", name: "Feuerstrahl", ab: 2500, farbe: ["#ff6b2b", "#ffd23f"] },
    { id: "regenbogen", slot: "spur", name: "Regenbogen", ab: 4000, regenbogen: 1 },
    { id: "zahlen", slot: "spur", name: "Zahlenregen", ab: 6000, farbe: ["#2b2724", "#4f8fc9"], form: "zahl" }
  ];

  /* ---------- Welten (Rennstrecken). himmel, ferne Berge/Häuser (fern), Boden ---------- */
  const W = (id, name, ab, himmel, fern, boden, deko = "", nacht = 0) => ({ id, slot: "welt", name, ab, himmel, fern, boden, deko, nacht });
  const berge = (c, c2) => `<path d="M0 220 L90 120 L150 170 L230 80 L320 180 L400 110 L480 190 L560 100 L650 175 L720 120 L800 200 V300 H0Z" fill="${c}"/><path d="M230 80 L252 106 L240 102 L228 112 L214 100Z M560 100 L580 124 L566 120 L552 128 L544 116Z" fill="${c2}"/>`;
  const WELTEN = [
    W("wiese", "Bergwiese", 0, ["#9fd6f5", "#e4f4ff"], berge("#8fb3a2", "#fff"), "#7cc46a", `<circle cx="120" cy="250" r="5" fill="#fff"/><circle cx="360" cy="262" r="4" fill="#ffd23f"/><circle cx="610" cy="248" r="5" fill="#f2557e"/>`),
    W("strand", "Sandstrand", 350, ["#7fd0f5", "#fdf0c8"], `<path d="M0 200 Q200 190 400 200 T800 200 V300 H0Z" fill="#3fa6d8"/><circle cx="660" cy="70" r="34" fill="#ffd23f"/>`, "#f1d394", `<path d="M140 250 V190 M140 190 Q120 180 110 192 M140 190 Q160 178 172 190 M140 190 Q130 172 140 166" stroke="#5a7a3a" stroke-width="5" fill="none"/>`),
    W("wald", "Zauberwald", 700, ["#b6e3c8", "#f0faef"], `<path d="M0 230 L40 120 L80 230Z M70 230 L120 100 L170 230Z M200 230 L240 130 L280 230Z M330 230 L380 90 L430 230Z M470 230 L510 130 L550 230Z M600 230 L650 100 L700 230Z M720 230 L760 140 L800 230Z" fill="#3f7d4e"/>`, "#5ea24c", `<circle cx="300" cy="255" r="6" fill="#e2543e"/><path d="M294 255h12" stroke="#fff" stroke-width="2"/>`),
    W("wueste", "Wüste", 1200, ["#ffd59e", "#fff3dc"], `<path d="M0 220 Q150 150 300 220 T600 220 T900 220 V300 H0Z" fill="#e8b66a"/><path d="M480 220 L540 130 L600 220Z" fill="#d49a4a"/><circle cx="160" cy="70" r="30" fill="#fff2b8"/>`, "#f0c983", `<path d="M650 260 V220 M650 235 h-14 v-12 M650 240 h12 v-14" stroke="#4d8a44" stroke-width="7" stroke-linecap="round" fill="none"/>`),
    W("stadt", "Grossstadt", 1800, ["#a9c8e8", "#eef4fb"], `<path d="M0 230 V150 H60 V230 M70 230 V110 H130 V230 M150 230 V170 H200 V230 M220 230 V90 H270 V230 M290 230 V140 H360 V230 M380 230 V120 H430 V230 M450 230 V160 H520 V230 M540 230 V100 H590 V230 M610 230 V150 H680 V230 M700 230 V130 H760 V230" fill="#7d8ea3"/>`, "#8a8f96", `<path d="M0 270 H800" stroke="#fff" stroke-width="3" stroke-dasharray="30 24"/>`),
    W("dschungel", "Dschungel", 2400, ["#8fd3a6", "#e3f7dc"], `<path d="M0 230 Q60 120 120 230 Q170 100 240 230 Q300 130 360 230 Q420 110 480 230 Q540 120 600 230 Q660 100 720 230 Q760 140 800 230Z" fill="#2e7a46"/><path d="M200 0 Q210 60 200 120 M520 0 Q530 50 516 100" stroke="#3f6a2a" stroke-width="4" fill="none"/>`, "#4f9a3c", `<circle cx="420" cy="250" r="7" fill="#ff8a3b"/>`),
    W("gletscher", "Gletscher", 3000, ["#c9e6ff", "#f6fbff"], berge("#cfe1ee", "#ffffff"), "#e8f3fa", `<path d="M100 260 l20-6 M500 270 l24-4" stroke="#9cc7e4" stroke-width="3"/>`),
    W("vulkan", "Vulkaninsel", 3700, ["#ffb38a", "#ffe3cc"], `<path d="M250 230 L380 90 H430 L560 230Z" fill="#6b4a3e"/><path d="M380 90 Q405 60 430 90 L420 130 L400 110 L388 130Z" fill="#ff6b2b"/><path class="kr-rauch" d="M405 80 Q390 40 410 20 Q430 0 420 -20" stroke="#8d8781" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>`, "#7d6455", `<path d="M600 262 q10 -6 20 0" stroke="#ff6b2b" stroke-width="4" fill="none"/>`),
    W("dino", "Dino-Tal", 4500, ["#f5d98f", "#fdf3d2"], `<path d="M0 230 Q100 170 200 230 Q300 160 420 230 Q540 170 640 230 Q720 180 800 230Z" fill="#9bb36a"/><path d="M540 200 Q560 150 600 150 Q640 150 650 190 L700 200 L650 205 Q640 230 600 230 L560 230Z M590 160 Q585 120 610 100 Q624 96 626 110 Q610 120 612 160" fill="#6f8a4a"/>`, "#b39a62", ``),
    W("zucker", "Zuckerland", 5300, ["#ffd1e8", "#fff4fa"], `<path d="M0 230 Q80 150 160 230 Q240 140 320 230 Q400 150 480 230 Q560 140 640 230 Q720 160 800 230Z" fill="#f7a8cf"/><path d="M120 230 V170 M120 170 a18 18 0 1 1 0.1 0" stroke="#fff" stroke-width="6" fill="#ff6bb0"/><path d="M600 230 V160 M600 160 a20 20 0 1 1 0.1 0" stroke="#fff" stroke-width="6" fill="#7fd6f2"/>`, "#fbe2b0", `<rect x="300" y="248" width="22" height="12" rx="4" fill="#ff6bb0"/>`),
    W("wolken", "Wolkenreich", 6200, ["#d6e6ff", "#fefcff"], `<path d="M0 240 Q60 200 120 230 Q180 190 260 230 Q330 200 400 236 Q470 196 540 232 Q610 200 680 234 Q740 206 800 236 V300 H0Z" fill="#fff"/><path d="M640 120 a40 40 0 0 1 0 -1" stroke="#ffd23f" stroke-width="0"/>`, "#ffffff", `<path d="M200 60 Q260 20 320 60" stroke="#ff8a3b" stroke-width="5" fill="none" opacity=".5"/>`),
    W("mond", "Mondbasis", 7200, ["#141a3a", "#2e3466"], `<circle cx="640" cy="80" r="36" fill="#6fb7e3"/><path d="M620 70 q10 -10 20 0 q-6 10 4 18" fill="#5ea24c"/><circle cx="120" cy="60" r="1.6" fill="#fff"/><circle cx="300" cy="40" r="1.4" fill="#fff"/><circle cx="460" cy="90" r="1.6" fill="#fff"/><circle cx="220" cy="120" r="1.2" fill="#fff"/><path d="M0 230 Q200 210 400 230 T800 230 V300 H0Z" fill="#8a8e9e"/><path d="M300 230 Q300 200 330 200 Q360 200 360 230Z" fill="#c7d0d8"/>`, "#a3a7b4", `<ellipse cx="200" cy="262" rx="20" ry="5" fill="#8a8e9e"/>`, 1),
    W("neon", "Neonstadt", 8500, ["#1b0f33", "#3a1f66"], `<path d="M0 230 V140 H70 V230 M90 230 V100 H150 V230 M170 230 V160 H220 V230 M240 230 V80 H300 V230 M320 230 V130 H390 V230 M410 230 V110 H460 V230 M480 230 V150 H550 V230 M570 230 V90 H630 V230 M650 230 V140 H720 V230 M740 230 V120 H800 V230" fill="#2a1a4a" stroke="#ff3bd4" stroke-width="2"/>`, "#2a2540", `<path d="M0 270 H800" stroke="#3bf2ff" stroke-width="3" stroke-dasharray="24 18"/>`, 1),
    W("regenbogen", "Regenbogenbahn", 10000, ["#bfe6ff", "#fff6e0"], `<path d="M60 240 A340 200 0 0 1 740 240" stroke="#e2543e" stroke-width="14" fill="none"/><path d="M74 240 A326 188 0 0 1 726 240" stroke="#f08a24" stroke-width="14" fill="none"/><path d="M88 240 A312 176 0 0 1 712 240" stroke="#ffd23f" stroke-width="14" fill="none"/><path d="M102 240 A298 164 0 0 1 698 240" stroke="#5ea24c" stroke-width="14" fill="none"/><path d="M116 240 A284 152 0 0 1 684 240" stroke="#4f8fc9" stroke-width="14" fill="none"/><path d="M130 240 A270 140 0 0 1 670 240" stroke="#8a63c9" stroke-width="14" fill="none"/>`, "#f7f2ff", ``)
  ];
  for (const w of WELTEN) SACHEN.push(w);
  for (const t of TIERE) SACHEN.push(Object.assign({ slot: "tier" }, t));
  SACHEN.sort((a, b) => a.ab - b.ab);
  const NACH_ID = {}; for (const x of SACHEN) NACH_ID[x.slot + ":" + x.id] = x;
  const sache = (slot, id) => NACH_ID[slot + ":" + id] || null;

  /* Aussehen = { tier, fz, kopf, augen, hals, shirt, hand, spur, welt } */
  const START = { tier: "fuchs", fz: "schuhe", kopf: "", augen: "", hals: "", shirt: "", hand: "", spur: "staub", welt: "wiese" };
  /* kurz: für das Online-Rennen (ein String, höchstens 120 Zeichen) */
  const ORDER = ["tier", "fz", "kopf", "augen", "hals", "shirt", "hand", "spur"];
  const kurz = a => ORDER.map(k => a[k] || "").join(".");
  const lang = s => { const p = String(s || "").split("."); const a = {}; ORDER.forEach((k, i) => { const v = p[i] || ""; a[k] = (k === "tier" ? (sache("tier", v) ? v : "fuchs") : (sache(k, v) ? v : "")); }); if (!a.fz) a.fz = "schuhe"; return a; };

  function figur(a, opt = {}){
    a = Object.assign({}, START, a || {});
    const t = sache("tier", a.tier) || TIERE[0];
    const fz = sache("fz", a.fz) || SACHEN.find(x => x.id === "schuhe");
    const g = slot => { const x = sache(slot, a[slot]); return x ? x.d || "" : ""; };
    const hals = sache("hals", a.hals), kopfS = sache("kopf", a.kopf);
    const hoch = fz.id === "einhorn" ? -14 : fz.id === "traktor" ? -4 : 0;   /* auf dem Einhorn sitzt man höher */
    return `<svg class="kr-fig${fz.laufen ? " kr-laeuft" : ""}" viewBox="0 -12 100 116" aria-hidden="true">
      ${fz.hinten || ""}
      <g transform="translate(0 ${hoch})">
        ${hals && hals.hinten ? hals.d : ""}
        ${koerper(t, !!fz.laufen)}${g("shirt")}${hals && !hals.hinten ? hals.d : ""}
        <g class="kr-kopf">${kopf(t)}${g("augen")}${kopfS && !kopfS.vorne ? kopfS.d : ""}${kopfS && kopfS.vorne ? kopfS.d : ""}</g>
        ${arm(t)}${g("hand")}
      </g>
      ${fz.vorne || ""}
    </svg>`;
  }
  /* Hintergrund einer Welt als SVG-Bild (für CSS background) */
  function weltSVG(id){
    const w = WELTEN.find(x => x.id === id) || WELTEN[0];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.himmel[0]}"/><stop offset="1" stop-color="${w.himmel[1]}"/></linearGradient></defs><rect width="800" height="300" fill="url(#h)"/>${w.fern}<rect y="230" width="800" height="70" fill="${w.boden}"/>${w.deko}</svg>`;
  }
  const weltBild = id => `url('data:image/svg+xml,${encodeURIComponent(weltSVG(id)).replace(/'/g, "%27")}')`;   /* einfache Anführungszeichen: steht auch in style="…" */
  const welt = id => WELTEN.find(x => x.id === id) || WELTEN[0];

  /* Vorschau-Bild einer Sache im Laden */
  function vorschau(x){
    if (x.slot === "welt") return `<span class="kr-wv" style="background-image:${weltBild(x.id)}"></span>`;
    if (x.slot === "spur") return `<span class="kr-sv">${spurTeile(x.id, 5)}</span>`;
    if (x.slot === "tier") return figur({ tier: x.id });
    const a = { tier: "fuchs" }; a[x.slot] = x.id; return figur(a);
  }
  function spurTeile(id, n = 6){
    const x = sache("spur", id) || sache("spur", "staub");
    if (x.regenbogen) return `<i class="kr-rb"></i>`;
    let h = "";
    for (let i = 0; i < n; i++){
      const c = x.farbe[i % 2], st = `style="--i:${i};--c:${c}"`;
      if (x.form === "herz") h += `<i class="kr-sp kr-sp-txt" ${st}>♥</i>`;
      else if (x.form === "stern") h += `<i class="kr-sp kr-sp-txt" ${st}>★</i>`;
      else if (x.form === "zahl") h += `<i class="kr-sp kr-sp-txt kr-sp-z" ${st}>${(i * 7 + 3) % 10}</i>`;
      else h += `<i class="kr-sp" ${st}></i>`;
    }
    return h;
  }

  /* Gegner im Solo-Rennen (eigene Figuren mit fester Ausrüstung) */
  const GEGNER = [
    { name: "Dachs Dino", a: { tier: "waschbaer", fz: "seifenkiste", kopf: "cap", shirt: "ringel" } },
    { name: "Hase Hopp", a: { tier: "hase", fz: "velo", kopf: "velohelm", augen: "sonne" } },
    { name: "Katze Mia", a: { tier: "katze", fz: "kart", kopf: "stirnband", hals: "schal" } },
    { name: "Panda Pong", a: { tier: "panda", fz: "toeff", kopf: "rennhelm", shirt: "rennanzug" } },
    { name: "Löwe Leo", a: { tier: "loewe", fz: "rennwagen", augen: "rennbrille", hals: "medaille" } },
    { name: "Koala Kiki", a: { tier: "koala", fz: "trotti", kopf: "propeller", hand: "ballon" } }
  ];

  window.RennMerch = { TIERE, SACHEN, SLOTS, WELTEN, GEGNER, START, sache, figur, weltBild, welt, vorschau, spurTeile, kurz, lang };
})();
