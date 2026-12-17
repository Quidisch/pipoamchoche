/* Kopfrechnen-Aufgaben 5. Klasse (Lehrplan 21 AR: MA.1.A.2.f/g, MA.1.A.3.e/f, MA.1.A.4, MA.1.B.2), Pipo 17.12.
   Gleiche Themen wie die Übungsprüfungen «Kopfrechnen» (pub-mathe-kopf-*), für Spiele (Kopfrechnen-Spiel).
     KopfAufgaben.THEMEN = [{ id, name, kurz, tipp, komma? }]
     KopfAufgaben.neu(themaId, stufe, rng) → { id, f, a }
       themaId: id aus THEMEN oder "gemischt" (gemischt nimmt keine Komma-Themen); stufe 1 (★), 2 (★★), 3 (★★★)
       rng: Funktion wie Math.random (gleicher Seed = gleiche Aufgaben, fürs Online-Rennen); Standard Math.random
       f: "70 · 8" (gesucht ist das Ergebnis) oder mit «?» als Lücke: "? · 8 = 640"; Text: "Das Doppelte von 45"
       a: Zahl, immer ganz und nie negativ; nur beim Thema mit komma: true (Franken) auch 6.35
     KopfAufgaben.richtig(eingabe, a) → true/false (Komma oder Punkt, 6,30 = 6,3, Apostroph und Leerzeichen egal)
     KopfAufgaben.zahl(n) → Schweizer Schreibweise (12'500, 6,35)
   Divisionen gehen immer ohne Rest auf (Pipos Regel). Klassisches Script, kein Modul. */
"use strict";
(function(){
  let R = Math.random;
  const r = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const half = () => R() < .5;
  /* Schweizer Schreibweise: ab 5 Stellen mit Apostroph (12'500), Dezimalkomma */
  const zahl = n => { const [g, d] = String(Math.round(Math.abs(n) * 100) / 100).split(".");
    return (n < 0 ? "−" : "") + (g.length > 4 ? g.replace(/\B(?=(\d{3})+(?!\d))/g, "'") : g) + (d ? "," + d : ""); };
  const z = zahl;
  const fr = rp => zahl(rp / 100) + (rp % 100 && rp % 10 === 0 ? "0" : ""); /* Franken mit zwei Stellen: 4,80 */

  const T = {
    einmaleins: { name: "Einmaleins", kurz: "1 · 1", tipp: "Weisst du es nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.",
      f(s){ const x = r(s > 1 ? 3 : 2, 9), y = r(s > 2 ? 6 : 3, s > 1 ? 12 : 9);
        return half() ? [`${x} · ${y}`, x * y] : [`${x * y} : ${x}`, y]; } },
    zehner: { name: "Zehnereinmaleins", kurz: "10er", tipp: "Rechne ohne die Nullen und hänge sie am Schluss an: 70 · 8 → 7 · 8 = 56 → 560.",
      f(s){ const x = r(2, 9), y = r(2, 9), ex = s === 1 ? [[1, 0], [0, 1]] : s === 2 ? [[1, 0], [1, 1], [2, 0]] : [[1, 1], [2, 0], [2, 1], [1, 2]];
        const [e1, e2] = pick(ex), A = x * 10 ** e1, B = y * 10 ** e2;
        return half() ? [`${z(A)} · ${z(B)}`, A * B] : [`${z(A * B)} : ${z(B)}`, A]; } },
    stufenzahl: { name: "Mal und geteilt durch 10, 100, 1000", kurz: "· 10", tipp: "Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.",
      f(s){ const k = pick(s === 1 ? [10, 100] : [10, 100, 1000]), n = s === 3 ? r(11, 999) : r(2, 99), t = r(0, s === 1 ? 1 : 3);
        if (t === 0) return [`${z(n)} · ${z(k)}`, n * k];
        if (t === 1) return [`${z(n * k)} : ${z(k)}`, n];
        if (t === 2) return [`? · ${z(k)} = ${z(n * k)}`, n];
        return [`? : ${z(k)} = ${z(n)}`, n * k]; } },
    ergaenzen: { name: "Ergänzen", kurz: "bis 1000", tipp: "Ergänze in Schritten: bis zum nächsten Zehner, dann Hunderter, dann Tausender.",
      f(s){ const ziel = s === 1 ? 1000 : s === 2 ? pick([1000, 10000, 100000]) : pick([10000, 100000, 1000000]);
        const schritt = s === 1 ? pick([5, 10, 50]) : ziel / 1000 * pick([5, 10, 50]) / (s === 3 ? 5 : 1);
        const n = r(1, ziel / schritt - 1) * schritt;
        return R() < .7 ? [`${z(n)} + ? = ${z(ziel)}`, ziel - n] : [`? + ${z(n)} = ${z(ziel)}`, ziel - n]; } },
    plusminus: { name: "Plus und minus", kurz: "+ −", tipp: "Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8.",
      f(s){ const [x, y] = s === 1 ? [r(12, 89), r(11, 89)] : s === 2 ? [r(11, 99) * 100, r(11, 99) * 100] : [r(101, 899) * 1000, r(11, 99) * 1000];
        return half() ? [`${z(x)} + ${z(y)}`, x + y] : [`${z(x + y)} − ${z(y)}`, x]; } },
    verdoppeln: { name: "Verdoppeln und halbieren", kurz: "Doppelt", tipp: "Halbiere Zehner und Einer einzeln: Die Hälfte von 84 = 40 + 2.",
      f(s){ const n = s === 1 ? r(11, 99) : s === 2 ? r(11, 99) * 10 + pick([0, 5]) : r(101, 999) * pick([10, 100]);
        return half() ? [`Das Doppelte von ${z(n)}`, 2 * n] : [`Die Hälfte von ${z(2 * n)}`, n]; } },
    mal: { name: "Malrechnen", kurz: "6 · 24", tipp: "Zerlege die grössere Zahl: 6 · 24 = 6 · 20 + 6 · 4 = 120 + 24.",
      f(s){ if (s === 1){ const x = r(2, 5), y = r(11, 25); return [`${x} · ${y}`, x * y]; }
        if (s === 2){ const x = r(3, 9), y = r(13, 99); return [`${x} · ${y}`, x * y]; }
        const p = pick([[25, r(2, 40) * 2], [15, r(3, 9) * 2], [50, r(11, 99)], [45, r(2, 9) * 20], [12, r(2, 9) * 5], [125, pick([4, 8, 16])]]);
        return half() ? [`${p[0]} · ${z(p[1])}`, p[0] * p[1]] : [`${z(p[1])} · ${p[0]}`, p[0] * p[1]]; } },
    geteilt: { name: "Geteiltrechnen", kurz: "96 : 4", tipp: "Zerlege in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4.",
      f(s){ const d = s === 1 ? r(2, 5) : s === 2 ? r(3, 9) : pick([6, 7, 8, 9, 12, 15, 25]), q = s === 1 ? r(11, 25) : s === 2 ? r(12, 49) : r(21, 120);
        return [`${z(d * q)} : ${d}`, q]; } },
    geschickt: { name: "Geschickt rechnen", kurz: "Tricks", tipp: "Suche runde Zahlen: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst.",
      f(s){ const t = r(0, s === 1 ? 1 : 3);
        if (t === 0){ const x = r(2, 19), [p, q] = pick([[25, 4], [5, 2], [50, 2], [20, 5]]); return [`${p} · ${x} · ${q}`, p * q * x]; }
        if (t === 1){ const b = r(11, 89), x = r(101, 399); return [`${x} + ${b} + ${100 - b}`, x + 100]; }
        if (t === 2){ const x = r(3, 9), k = pick(s === 3 ? [98, 99, 101, 102, 998] : [99, 101]); return [`${x} · ${k}`, x * k]; }
        const x = r(120, 999), k = pick(s === 3 ? [97, 98, 99, 999, 998] : [99, 98]);
        return half() ? [`${z(x)} + ${k}`, x + k] : [`${z(x + k)} − ${k}`, x]; } },
    luecke: { name: "Fehlende Zahl", kurz: "? · 8", tipp: "Rechne mit der Umkehraufgabe: ? · 8 = 640 → 640 : 8.",
      f(s){ const x = r(2, 9), y = r(2, 9) * (s === 1 ? 1 : 10) * (s === 3 ? pick([1, 10]) : 1), t = r(0, 3);
        if (t === 0) return [`? · ${x} = ${z(x * y)}`, y];
        if (t === 1) return [`${x} · ? = ${z(x * y)}`, y];
        if (t === 2) return [`? : ${x} = ${z(y)}`, x * y];
        const g = s === 1 ? 1000 : pick([1000, 5000, 10000]), n = r(1, g / 10 - 1) * 10; return [`${z(g)} − ? = ${z(n)}`, g - n]; } },
    franken: { name: "Franken und Rappen", kurz: "Fr.", komma: true, tipp: "Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10.",
      f(s){ const st = s === 1 ? 50 : s === 2 ? 10 : 5, max = s === 3 ? 4000 : 1000;
        if (R() < .3){ const g = s === 1 ? 1000 : pick([1000, 2000, 5000]), n = r(1, g / st - 1) * st; return [`${fr(g)} − ${fr(n)}`, (g - n) / 100]; }
        const x = r(1, max / st) * st, y = r(1, max / st) * st;
        return half() ? [`${fr(x)} + ${fr(y)}`, (x + y) / 100] : [`${fr(x + y)} − ${fr(y)}`, x / 100]; } }
  };
  const THEMEN = Object.keys(T).map(id => ({ id, name: T[id].name, kurz: T[id].kurz, tipp: T[id].tipp, ...(T[id].komma ? { komma: true } : {}) }));
  const ganz = Object.keys(T).filter(id => !T[id].komma);
  function neu(themaId, stufe, rng){
    R = typeof rng === "function" ? rng : Math.random;
    try {
      const s = Math.min(3, Math.max(1, Math.round(+stufe || 1)));
      const id = T[themaId] ? themaId : pick(ganz);
      const [f, a] = T[id].f(s);
      return { id, f, a: Math.round(a * 100) / 100 };
    } finally { R = Math.random; }
  }
  const num = v => Number(String(v ?? "").replace(/['’\s]/g, "").replace(",", "."));
  const richtig = (eingabe, a) => String(eingabe ?? "").trim() !== "" && Math.abs(num(eingabe) - num(a)) < 1e-9;
  window.KopfAufgaben = { THEMEN, neu, richtig, zahl };
})();
