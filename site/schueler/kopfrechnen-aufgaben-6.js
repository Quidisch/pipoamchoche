/* Kopfrechnen-Aufgaben 6. Klasse (Pipo 18.12.: «beim Rechnen auch Übungen für die 6. Klasse»), Lehrplan 21 Zyklus 2 Ende:
   grosse Zahlen bis 1 Milliarde, Dezimalzahlen, Brüche und Prozent als Anteil, Grössen umrechnen, Runden (MA.1.A.2–4, MA.1.B.2, MA.3.A.2).
   Gleiche Schnittstelle wie kopfrechnen-aufgaben.js, aber window.KopfAufgaben6 (das Kopfrechnen-Rennen bleibt unverändert):
     KopfAufgaben6.THEMEN = [{ id, name, kurz, tipp, training? }]  (training: true = nur fürs Rechentraining 6)
     KopfAufgaben6.neu(themaId, stufe, rng) → { id, f, a }   f mit «?» als Lücke, a: Zahl (auch Dezimalzahl), nie negativ
   In Übungsprüfungen: rechnen-Feld zufall: "kopf6:<thema>" (pruefung-aufgaben.js ZUFALL).
   Rechnet intern mit ganzen Zahlen (Tausendstel), damit keine Rundungsfehler entstehen. Divisionen gehen immer auf. */
"use strict";
(function(){
  let R = Math.random;
  const r = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const half = () => R() < .5;
  const rund = n => Math.round(n * 1e6) / 1e6;
  /* Schweizer Schreibweise: ab 5 Stellen mit Apostroph, Dezimalkomma */
  const z = n => { n = rund(n); const [g, d] = String(Math.abs(n)).split(".");
    return (g.length > 4 ? g.replace(/\B(?=(\d{3})+(?!\d))/g, "'") : g) + (d ? "," + d : ""); };
  const T = {
    gross: { name: "Grosse Zahlen", kurz: "Mio.", tipp: "Rechne mit den Tausendern oder Millionen wie mit kleinen Zahlen: 340'000 + 80'000 → 340 + 80 = 420 → 420'000.",
      f(s){ const e = s === 1 ? 1000 : s === 2 ? 10000 : 100000, [x, y] = s === 1 ? [r(101, 899), r(11, 99)] : s === 2 ? [r(101, 999), r(11, 99)] : [r(1001, 9999), r(11, 99) * pick([1, 10])];
        return half() ? [`${z(x * e)} + ${z(y * e)}`, (x + y) * e] : [`${z((x + y) * e)} − ${z(y * e)}`, x * e]; } },
    zehner: { name: "Mit Nullen rechnen", kurz: "300 · 40", tipp: "Rechne ohne die Nullen und hänge sie am Schluss an: 300 · 40 → 3 · 4 = 12 → 12'000.",
      f(s){ const x = r(2, 9), y = r(2, 9), ex = s === 1 ? [[2, 1], [1, 2], [2, 0]] : s === 2 ? [[2, 2], [3, 1], [1, 3]] : [[3, 2], [2, 3], [4, 1], [3, 3]];
        const [e1, e2] = pick(ex), A = x * 10 ** e1, B = y * 10 ** e2;
        return half() ? [`${z(A)} · ${z(B)}`, A * B] : [`${z(A * B)} : ${z(B)}`, A]; } },
    stufenzahl: { name: "Dezimalzahlen mal und durch 10, 100, 1000", kurz: "· 10", tipp: "Mal 10: Das Komma rutscht eine Stelle nach rechts (3,45 · 10 = 34,5). Durch 10: eine Stelle nach links.",
      f(s){ const k = pick(s === 3 ? [10, 100, 1000] : [10, 100]), n = s === 1 ? r(11, 99) / 10 : s === 2 ? r(101, 999) / 100 : r(11, 999) / 10;
        const t = r(0, s === 1 ? 1 : 3);
        if (t === 0) return [`${z(n)} · ${z(k)}`, n * k];
        if (t === 1) return [`${z(n)} : ${z(k)}`, n / k];
        if (t === 2) return [`? · ${z(k)} = ${z(n * k)}`, n];
        return [`? : ${z(k)} = ${z(n / k)}`, n]; } },
    dezimal: { name: "Dezimalzahlen plus und minus", kurz: "2,5 + 1,8", tipp: "Rechne zuerst die Ganzen, dann die Zehntel und Hundertstel. Achte darauf, dass Komma unter Komma steht.",
      f(s){ const st = s === 1 ? 10 : 100, x = s === 3 ? r(101, 1999) : r(11, s === 1 ? 99 : 999), y = s === 3 ? r(101, 999) : r(11, s === 1 ? 59 : 499);
        if (s >= 2 && R() < .3){ const g = pick([1, 10, 100].slice(0, s)) * st, n = r(1, g - 1); return [`${z(g / st)} − ${z(n / st)}`, (g - n) / st]; }
        return half() ? [`${z(x / st)} + ${z(y / st)}`, (x + y) / st] : [`${z((x + y) / st)} − ${z(y / st)}`, x / st]; } },
    dezimalmal: { name: "Dezimalzahlen mal und geteilt", kurz: "0,4 · 6", tipp: "Rechne zuerst ohne Komma: 0,4 · 6 → 4 · 6 = 24. Dann setzt du das Komma: 2,4.",
      f(s){ if (s === 1){ const a = r(1, 9), b = r(2, 9); return half() ? [`${z(a / 10)} · ${b}`, a * b / 10] : [`${z(a * b / 10)} : ${b}`, a / 10]; }
        if (s === 2){ const a = r(11, 49), b = r(2, 9); return half() ? [`${z(a / 10)} · ${b}`, a * b / 10] : [`${z(a * b / 100)} : ${b}`, a / 100]; }
        const t = r(0, 2), a = r(2, 9), b = r(2, 9);
        if (t === 0) return [`${z(a / 10)} · ${z(b / 10)}`, a * b / 100];
        if (t === 1){ const c = r(11, 25); return [`${z(c / 10)} · ${z(c / 10)}`, c * c / 100]; }
        return [`${z(a * b / 10)} : ${z(b / 10)}`, a]; } },
    brueche: { name: "Brüche von einer Zahl", kurz: "¾ von 80", tipp: "Teile zuerst durch den Nenner, dann mal den Zähler: 3/4 von 80 → 80 : 4 = 20 → 20 · 3 = 60.",
      f(s){ const n = s === 1 ? pick([2, 3, 4, 5, 10]) : pick([3, 4, 5, 6, 8, 10]), gcd = (a, b) => b ? gcd(b, a % b) : a, zz = s === 1 ? 1 : pick([...Array(n - 1)].map((_, i) => i + 1).filter(i => gcd(i, n) === 1)), q = s === 3 ? r(11, 60) : r(2, 12) * (s === 1 ? 1 : pick([1, 10]));
        const g = n * q * (s === 1 ? pick([1, 10]) : 1), w = g / n * zz;
        if (s === 3 && R() < .35) return [`${zz}/${n} von ? = ${z(w)}`, g];
        return [`${zz}/${n} von ${z(g)}`, w]; } },
    prozent: { name: "Prozent", kurz: "25 %", tipp: "50 % ist die Hälfte, 25 % ein Viertel, 10 % ein Zehntel, 1 % ein Hundertstel. 20 % = 2 · 10 %.",
      f(s){ const p = pick(s === 1 ? [50, 10, 100] : s === 2 ? [25, 20, 75, 5, 1] : [15, 30, 40, 60, 35, 12, 2]), g = r(2, s === 3 ? 30 : 20) * 100 / (s === 1 ? pick([1, 10]) : 1) * (p === 1 ? 10 : 1);
        if (s >= 2 && R() < .25) return [`? % von ${z(g)} = ${z(g * p / 100)}`, p];
        return [`${p} % von ${z(g)}`, g * p / 100]; } },
    groessen: { name: "Grössen umrechnen", kurz: "km · m", tipp: "1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1000 g, 1 t = 1000 kg, 1 l = 1000 ml, 1 h = 60 min.",
      f(s){ const P = s === 1 ? [["m", "cm", 100], ["kg", "g", 1000], ["km", "m", 1000], ["l", "ml", 1000], ["cm", "mm", 10], ["h", "min", 60]]
          : [["m", "cm", 100], ["kg", "g", 1000], ["km", "m", 1000], ["l", "ml", 1000], ["t", "kg", 1000], ["m", "mm", 1000], ["dl", "ml", 100], ["l", "dl", 10]];
        const [g, k, f] = pick(P);
        if (s === 1){ const n = r(2, 15); return half() ? [`${n} ${g} = ? ${k}`, n * f] : [`${z(n * f)} ${k} = ? ${g}`, n]; }
        const n = s === 2 ? r(11, 99) / 10 : r(101, 999) / 100;
        return half() ? [`${z(n)} ${g} = ? ${k}`, n * f] : [`${z(n * f / (s === 3 ? 10 : 1))} ${k} = ? ${g}`, n / (s === 3 ? 10 : 1)]; } },
    runden: { name: "Runden", kurz: "≈", tipp: "Schau die Ziffer rechts von der Rundungsstelle an: 0 bis 4 abrunden, 5 bis 9 aufrunden.",
      f(s){ if (s === 3 && half()){ const k = r(1001, 99999), st = pick([["Zehntel", 100], ["Hundertstel", 10]]); return [`${z(k / 1000)} gerundet auf ${st[0]}`, Math.round(k / st[1]) * st[1] / 1000]; }
        const st = pick(s === 1 ? [["Hunderter", 100], ["Tausender", 1000]] : [["Tausender", 1000], ["Zehntausender", 10000], ["Hunderttausender", 100000]]);
        const n = r(st[1] * 2, st[1] * (s === 1 ? 99 : 999)) + r(1, 9); return [`${z(n)} gerundet auf ${st[0]}`, Math.round(n / st[1]) * st[1]]; } },
    geschickt: { name: "Geschickt rechnen", kurz: "Tricks", tipp: "Suche Partner: 25 · 4 = 100, 125 · 8 = 1000. Bei 99 rechnest du mit 100 und korrigierst: 7 · 99 = 700 − 7.",
      f(s){ const t = r(0, s === 1 ? 1 : 4);
        if (t === 0){ const x = r(3, 49), [p, q] = pick([[25, 4], [50, 2], [125, 8], [20, 5]]); return [`${p} · ${x} · ${q}`, p * q * x]; }
        if (t === 1){ const k = pick([99, 101, 98, 999]), x = r(3, s === 1 ? 9 : 25); return [`${x} · ${k}`, x * k]; }
        if (t === 2){ const x = r(12, 96) * 4; return [`${x} · 25`, x * 25]; } /* · 100 : 4 */
        if (t === 3){ const a = r(11, 49) / 10, b = 10 - a, c = r(11, 99) / 10; return [`${z(a)} + ${z(c)} + ${z(b)}`, 10 + c]; }
        const x = r(11, 39), a = r(2, 9), b = 10 - a; return [`${x} · ${a} + ${x} · ${b}`, x * 10]; } },
    luecke: { name: "Fehlende Zahl", kurz: "? · 60", tipp: "Rechne mit der Umkehraufgabe: ? · 60 = 4200 → 4200 : 60. Bei Dezimalzahlen: Ergänze bis zur nächsten ganzen Zahl.",
      f(s){ const t = r(0, 3);
        if (t === 0){ const x = r(2, 9) * (s === 1 ? 10 : 100), y = r(2, 9) * (s === 3 ? 100 : 10); return [`? · ${z(y)} = ${z(x * y)}`, x]; }
        if (t === 1){ const d = r(2, 9) * (s === 1 ? 1 : 10), q = r(2, 9) * 10 * (s === 3 ? 10 : 1); return [`? : ${d} = ${z(q)}`, d * q]; }
        if (t === 2){ const g = s === 1 ? 10 : pick([10, 100]), n = s === 1 ? r(1, 99) / 10 : r(1, g * 100 - 1) / 100; return [`${z(n)} + ? = ${z(g)}`, g - n]; }
        const g = s === 3 ? 1000000 : s === 2 ? 100000 : 10000, n = r(1, 99) * g / 100; return [`${z(g)} − ? = ${z(g - n)}`, n]; } },
    /* nur fürs Rechentraining 6 (gemischte Grundoperationen, grössere Zahlen als 5. Klasse) */
    plus: { name: "Plus", training: true, tipp: "Zerlege die zweite Zahl: 4870 + 2350 = 4870 + 2000 + 300 + 50.",
      f(s){ const [x, y] = pick(s === 1 ? [[r(101, 899), r(101, 899)], [r(11, 89) * 100, r(11, 89) * 100], [r(1001, 8999), r(11, 99) * 10]]
          : s === 2 ? [[r(1001, 8999), r(101, 999)], [r(101, 899) * 1000, r(101, 899) * 1000], [r(11, 99) / 10, r(11, 99) / 10]]
          : [[r(1001, 9999), r(1001, 9999)], [r(101, 999) * 10000, r(11, 99) * 10000], [r(101, 999) / 100, r(11, 99) / 10]]);
        return [`${z(x)} + ${z(y)}`, x + y]; } },
    minus: { name: "Minus", training: true, tipp: "Ziehe in Schritten ab: 7230 − 2480 = 7230 − 2000 − 400 − 80. Oder ergänze von der kleineren zur grösseren Zahl.",
      f(s){ const q = T.plus.f(s), [x, y] = q[0].split(" + "); return [`${z(q[1])} − ${y}`, rund(q[1] - +y.replace(/'/g, "").replace(",", "."))]; } },
    mal: { name: "Mal", training: true, tipp: "Zerlege: 8 · 245 = 8 · 200 + 8 · 45. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.",
      f(s){ const [x, y] = pick(s === 1 ? [[r(3, 9), r(101, 499)], [r(11, 19), r(11, 19)], [r(2, 9) * 100, r(2, 9) * 10]]
          : s === 2 ? [[r(6, 9), r(201, 999)], [pick([15, 25, 50, 12]), r(12, 48)], [r(2, 9) / 10, r(11, 99)]]
          : [[r(11, 25), r(11, 25)], [r(3, 9), r(1001, 2499)], [r(11, 99) / 10, r(2, 9)], [r(2, 9) * 1000, r(2, 9) * 300]]);
        return half() ? [`${z(x)} · ${z(y)}`, x * y] : [`${z(y)} · ${z(x)}`, x * y]; } },
    geteilt: { name: "Geteilt", training: true, tipp: "Denke an die Malrechnung und zerlege: 1872 : 6 = 1800 : 6 + 72 : 6.",
      f(s){ const [d, q] = pick(s === 1 ? [[r(3, 9), r(21, 99)], [r(2, 9) * 10, r(2, 9) * 10], [pick([12, 15, 25]), r(4, 20)]]
          : s === 2 ? [[r(4, 9), r(101, 399)], [pick([12, 15, 25, 50]), r(11, 40)], [r(2, 9), r(11, 99) / 10]]
          : [[r(6, 9), r(201, 999)], [r(11, 19), r(11, 49)], [r(2, 9), r(101, 999) / 100], [r(2, 9) * 100, r(2, 9) * 100]]);
        return [`${z(rund(d * q))} : ${z(d)}`, q]; } },
  };
  const THEMEN = Object.keys(T).map(id => ({ id, name: T[id].name, kurz: T[id].kurz, tipp: T[id].tipp, ...(T[id].training ? { training: true } : {}) }));
  function neu(themaId, stufe, rng){
    R = typeof rng === "function" ? rng : Math.random;
    try {
      const s = Math.min(3, Math.max(1, Math.round(+stufe || 1)));
      const id = T[themaId] ? themaId : pick(THEMEN.filter(t => !t.training)).id;
      const [f, a] = T[id].f(s);
      return { id, f, a: rund(a) };
    } finally { R = Math.random; }
  }
  window.KopfAufgaben6 = { THEMEN, neu, zahl: z };
})();
