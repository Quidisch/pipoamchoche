/* Profilbilder fürs Schach, selbst gezeichnet (viewBox 0 0 64 64).
   Ersetzen seit 17.12. die Emojis (Pipo: «ich will nirgend emojis drin haben»). */
const L = 'stroke="#2b2724" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const D = "#2b2724";
const auge = (x, y, r = 2.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${(r * .35).toFixed(2)}" fill="#fff"/>`;
const augen = (y, a = 8, r) => auge(32 - a, y, r) + auge(32 + a, y, r);
const nase = (y, rx = 3.4, ry = 2.6) => `<ellipse cx="32" cy="${y}" rx="${rx}" ry="${ry}" fill="${D}"/>`;
const wangen = (y, a = 14, f = "#f4a3a3") => `<circle cx="${32 - a}" cy="${y}" r="3.4" fill="${f}" opacity=".7"/><circle cx="${32 + a}" cy="${y}" r="3.4" fill="${f}" opacity=".7"/>`;
const svg = s => `<svg viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`;

export const TIERBILD = {
  fuchs: svg(`<path d="M10 22 L15 5 L26 17 Q32 15 38 17 L49 5 L54 22 Q57 40 32 57 Q7 40 10 22Z" fill="#f08a3c" ${L}/>
    <path d="M16 10 L23 18 L18 21Z M48 10 L41 18 L46 21Z" fill="${D}"/>
    <path d="M12 33 Q24 36 32 49 Q40 36 52 33 Q47 48 32 57 Q17 48 12 33Z" fill="#fff8ee" ${L}/>
    ${augen(30)}${nase(50)}`),
  katze: svg(`<path d="M11 27 L13 7 L26 17 Q32 15 38 17 L51 7 L53 27 Q57 52 32 55 Q7 52 11 27Z" fill="#b9b3ad" ${L}/>
    <path d="M16 12 L24 18 L17 22Z M48 12 L40 18 L47 22Z" fill="#f4a3a3"/>
    <path d="M27 20 L29 26 M32 19 L32 26 M37 20 L35 26" ${L} fill="none" opacity=".55"/>
    ${augen(33)}<path d="M29 40 L35 40 L32 43Z" fill="#e57b8c" ${L} stroke-width="1.5"/>
    <path d="M32 43 Q30 47 27 46 M32 43 Q34 47 37 46 M10 39 L22 41 M10 45 L22 44 M54 39 L42 41 M54 45 L42 44" ${L} stroke-width="1.6" fill="none"/>`),
  hund: svg(`<ellipse cx="13" cy="30" rx="7" ry="15" transform="rotate(14 13 30)" fill="#7a4e2a" ${L}/>
    <ellipse cx="51" cy="30" rx="7" ry="15" transform="rotate(-14 51 30)" fill="#7a4e2a" ${L}/>
    <circle cx="32" cy="33" r="20" fill="#d39a5c" ${L}/>
    <ellipse cx="32" cy="44" rx="11" ry="8" fill="#f6e2c8" ${L}/>
    ${augen(30, 8)}${nase(41, 4.2, 3)}<path d="M32 44 L32 47 M27 47 Q32 51 37 47" ${L} fill="none" stroke-width="1.8"/>`),
  baer: svg(`<circle cx="15" cy="15" r="8" fill="#9a6a3e" ${L}/><circle cx="49" cy="15" r="8" fill="#9a6a3e" ${L}/>
    <circle cx="15" cy="15" r="3.6" fill="#d9a878"/><circle cx="49" cy="15" r="3.6" fill="#d9a878"/>
    <circle cx="32" cy="34" r="21" fill="#9a6a3e" ${L}/>
    <ellipse cx="32" cy="43" rx="10" ry="8" fill="#d9a878" ${L}/>
    ${augen(30, 9)}${nase(40, 4, 3)}<path d="M32 43 L32 46 M28 47 Q32 50 36 47" ${L} fill="none" stroke-width="1.8"/>`),
  panda: svg(`<circle cx="15" cy="15" r="8" fill="${D}"/><circle cx="49" cy="15" r="8" fill="${D}"/>
    <circle cx="32" cy="34" r="21" fill="#fff" ${L}/>
    <ellipse cx="23" cy="32" rx="6" ry="8" transform="rotate(30 23 32)" fill="${D}"/>
    <ellipse cx="41" cy="32" rx="6" ry="8" transform="rotate(-30 41 32)" fill="${D}"/>
    <circle cx="24" cy="31" r="2.3" fill="#fff"/><circle cx="40" cy="31" r="2.3" fill="#fff"/>
    ${nase(42, 3.6, 2.6)}<path d="M32 44 L32 46 M28 47 Q32 50 36 47" ${L} fill="none" stroke-width="1.8"/>${wangen(44, 13)}`),
  frosch: svg(`<circle cx="20" cy="19" r="10" fill="#7cc06a" ${L}/><circle cx="44" cy="19" r="10" fill="#7cc06a" ${L}/>
    <ellipse cx="32" cy="39" rx="25" ry="17" fill="#7cc06a" ${L}/>
    <circle cx="20" cy="19" r="6" fill="#fff"/><circle cx="44" cy="19" r="6" fill="#fff"/>
    ${auge(21, 19, 3.2)}${auge(45, 19, 3.2)}
    <path d="M18 40 Q32 52 46 40" ${L} fill="none"/>${wangen(40, 18)}
    <circle cx="28" cy="33" r="1.2" fill="${D}"/><circle cx="36" cy="33" r="1.2" fill="${D}"/>`),
  pinguin: svg(`<circle cx="32" cy="32" r="23" fill="#2f3a4a" ${L}/>
    <path d="M32 22 Q23 13 16 23 Q11 41 32 52 Q53 41 48 23 Q41 13 32 22Z" fill="#fff"/>
    ${augen(30, 8)}<path d="M27 37 L37 37 L32 44Z" fill="#f2a33a" ${L} stroke-width="2"/>${wangen(40, 13)}`),
  eule: svg(`<path d="M11 25 L13 7 L24 15 Q32 12 40 15 L51 7 L53 25 Q55 53 32 57 Q9 53 11 25Z" fill="#a9754a" ${L}/>
    <path d="M20 44 Q32 56 44 44 Q40 53 32 55 Q24 53 20 44Z" fill="#e3c39b"/>
    <path d="M24 47 l2 2 M31 49 l2 2 M38 47 l2 2" ${L} stroke-width="1.6" fill="none"/>
    <circle cx="23" cy="29" r="9" fill="#fff" ${L}/><circle cx="41" cy="29" r="9" fill="#fff" ${L}/>
    ${auge(23, 29, 4)}${auge(41, 29, 4)}<path d="M29 37 L35 37 L32 44Z" fill="#f2a33a" ${L} stroke-width="2"/>`),
  kuh: svg(`<path d="M20 15 Q16 6 10 8 M44 15 Q48 6 54 8" stroke="#2b2724" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M20 15 Q16 6 10 8 M44 15 Q48 6 54 8" stroke="#f3e6c6" stroke-width="3" stroke-linecap="round" fill="none"/>
    <ellipse cx="9" cy="25" rx="8" ry="4.5" transform="rotate(20 9 25)" fill="#c9c1b8" ${L}/>
    <ellipse cx="55" cy="25" rx="8" ry="4.5" transform="rotate(-20 55 25)" fill="#c9c1b8" ${L}/>
    <ellipse cx="32" cy="30" rx="19" ry="19" fill="#fff" ${L}/>
    <path d="M36 12 Q48 12 49 24 Q42 28 38 22 Q33 18 36 12Z" fill="${D}"/>
    ${augen(28, 8)}
    <ellipse cx="32" cy="46" rx="15" ry="10" fill="#f4b6b6" ${L}/>
    <ellipse cx="26" cy="46" rx="2.4" ry="3.2" fill="${D}"/><ellipse cx="38" cy="46" rx="2.4" ry="3.2" fill="${D}"/>`),
  steinbock: svg(`<path d="M25 19 C21 5 11 3 6 13 M39 19 C43 5 53 3 58 13" stroke="#2b2724" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M25 19 C21 5 11 3 6 13 M39 19 C43 5 53 3 58 13" stroke="#8a765c" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M14 8 l2 3 M19 7 l1 3.4 M50 8 l-2 3 M45 7 l-1 3.4" stroke="#2b2724" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="13" cy="27" rx="7" ry="3.5" transform="rotate(20 13 27)" fill="#b39c7d" ${L}/>
    <ellipse cx="51" cy="27" rx="7" ry="3.5" transform="rotate(-20 51 27)" fill="#b39c7d" ${L}/>
    <path d="M19 22 Q32 13 45 22 Q47 40 39 51 Q32 56 25 51 Q17 40 19 22Z" fill="#b39c7d" ${L}/>
    <path d="M27 52 Q32 63 37 52" fill="#8a765c" ${L}/>
    ${augen(31, 7)}<ellipse cx="32" cy="45" rx="7" ry="5" fill="#e3d3bc"/><circle cx="29.5" cy="45" r="1.4" fill="${D}"/><circle cx="34.5" cy="45" r="1.4" fill="${D}"/>`),
  loewe: svg(`<path d="M32 4 L38 9 L45 7 L48 14 L55 15 L55 22 L61 27 L57 33 L61 39 L55 43 L55 50 L48 51 L45 58 L38 56 L32 61 L26 56 L19 58 L16 51 L9 50 L9 43 L3 39 L7 33 L3 27 L9 22 L9 15 L16 14 L19 7 L26 9Z" fill="#c8742c" ${L}/>
    <circle cx="20" cy="20" r="5" fill="#f2b84b" ${L}/><circle cx="44" cy="20" r="5" fill="#f2b84b" ${L}/>
    <circle cx="32" cy="34" r="17" fill="#f2b84b" ${L}/>
    <ellipse cx="32" cy="42" rx="9" ry="6.5" fill="#fbe3b0"/>
    ${augen(31, 7)}${nase(39, 3.6, 2.6)}<path d="M32 41 L32 44 M28 45 Q32 48 36 45" ${L} fill="none" stroke-width="1.8"/>`),
  tiger: svg(`<circle cx="15" cy="15" r="7" fill="#f08a2c" ${L}/><circle cx="49" cy="15" r="7" fill="#f08a2c" ${L}/>
    <circle cx="15" cy="15" r="3" fill="#fff"/><circle cx="49" cy="15" r="3" fill="#fff"/>
    <circle cx="32" cy="34" r="21" fill="#f08a2c" ${L}/>
    <path d="M32 13 L30 20 L32 24 L34 20Z M24 15 L25 22 M40 15 L39 22 M11 30 L19 31 M11 37 L19 36 M53 30 L45 31 M53 37 L45 36" stroke="#2b2724" stroke-width="2.6" stroke-linecap="round" fill="${D}"/>
    <ellipse cx="32" cy="44" rx="12" ry="8.5" fill="#fff"/>
    ${augen(31, 8)}${nase(41, 3.6, 2.6)}<path d="M32 43 L32 46 M28 47 Q32 50 36 47" ${L} fill="none" stroke-width="1.8"/>`),
  einhorn: svg(`<path d="M17 18 Q6 26 10 40 Q12 50 20 54 Q14 42 20 30Z" fill="#e58ac9" ${L}/>
    <path d="M22 13 Q12 18 14 30 Q18 24 26 22Z" fill="#9b7be0" ${L}/>
    <path d="M40 16 L46 6 L47 20Z" fill="#fff" ${L}/>
    <ellipse cx="34" cy="36" rx="16" ry="19" fill="#fff" ${L}/>
    <path d="M29 19 L39 19 L34 2Z" fill="#f2c94c" ${L}/><path d="M31 14 L37 12 M32 9 L36 8" stroke="#2b2724" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 33 Q27 30 30 33 M38 33 Q41 30 44 33" ${L} fill="none"/>
    <ellipse cx="34" cy="48" rx="10" ry="6.5" fill="#fbe1ee"/><circle cx="30.5" cy="48" r="1.4" fill="${D}"/><circle cx="37.5" cy="48" r="1.4" fill="${D}"/>
    <circle cx="22" cy="40" r="3.2" fill="#f4a3c8" opacity=".8"/><circle cx="46" cy="40" r="3.2" fill="#f4a3c8" opacity=".8"/>`),
  rakete: svg(`<path d="M27 46 Q32 62 37 46Z" fill="#f2a33a" ${L}/><path d="M30 46 Q32 55 34 46Z" fill="#f9dc6a"/>
    <path d="M22 34 L12 46 L22 44Z M42 34 L52 46 L42 44Z" fill="#e2553f" ${L}/>
    <path d="M32 3 Q47 15 44 45 L20 45 Q17 15 32 3Z" fill="#f4f1ea" ${L}/>
    <path d="M25.5 12 Q32 6 38.5 12Z" fill="#e2553f" ${L}/>
    <circle cx="32" cy="25" r="6.5" fill="#7cc4f0" ${L}/><circle cx="30" cy="23" r="1.8" fill="#fff"/>
    <path d="M32 36 L32 45" ${L}/>`),
  drache: svg(`<path d="M20 16 L14 2 L27 13Z M44 16 L50 2 L37 13Z" fill="#f2c94c" ${L}/>
    <path d="M28 10 L32 3 L36 10Z" fill="#3f8f4e" ${L}/>
    <path d="M12 26 L3 22 L9 32Z M52 26 L61 22 L55 32Z" fill="#3f8f4e" ${L}/>
    <ellipse cx="32" cy="29" rx="20" ry="18" fill="#5fb36a" ${L}/>
    <ellipse cx="32" cy="45" rx="16" ry="11" fill="#9ad38a" ${L}/>
    ${augen(26, 9, 3)}<ellipse cx="27" cy="43" rx="2" ry="2.6" fill="${D}"/><ellipse cx="37" cy="43" rx="2" ry="2.6" fill="${D}"/>
    <path d="M23 50 Q32 55 41 50" ${L} fill="none"/>`),
  krone: svg(`<path d="M8 46 L9 17 L21 31 L32 10 L43 31 L55 17 L56 46Z" fill="#f2c94c" ${L}/>
    <rect x="8" y="45" width="48" height="10" rx="2" fill="#e0ad2e" ${L}/>
    <circle cx="9" cy="16" r="3.5" fill="#f2c94c" ${L}/><circle cx="32" cy="9" r="3.5" fill="#f2c94c" ${L}/><circle cx="55" cy="16" r="3.5" fill="#f2c94c" ${L}/>
    <circle cx="20" cy="50" r="3" fill="#e2553f"/><circle cx="32" cy="50" r="3" fill="#4a90d9"/><circle cx="44" cy="50" r="3" fill="#4fae5e"/>
    <path d="M32 26 L35 33 L32 40 L29 33Z" fill="#e2553f" ${L} stroke-width="2"/>`)
};
