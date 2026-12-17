/* Schachfiguren als Bilder (site/schach/figuren/<satz>/wK.svg …).
   Die Figurensätze kommen aus freien Sammlungen im Internet (Lizenzen in figuren/LIZENZEN.txt),
   «fineliner» ist selbst gezeichnet (Pipo am choche). */

export function figur(farbe, art, satz = "celtic"){
  if (!/^[wb]$/.test(farbe) || !/^[kqrbnp]$/.test(art) || !/^[a-z-]+$/.test(satz)) return "";
  return `<img class="sch-fig" src="/schach/figuren/${satz}/${farbe}${art.toUpperCase()}.svg" alt="" draggable="false">`;
}

/* Deutsche Namen und Buchstaben (K D T L S, Bauer ohne Buchstaben) */
export const NAME = { k: "König", q: "Dame", r: "Turm", b: "Läufer", n: "Springer", p: "Bauer" };
export const BUCHSTABE = { K: "K", Q: "D", R: "T", B: "L", N: "S" };
