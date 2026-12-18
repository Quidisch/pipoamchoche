/* Ferientraining Rechnen 6. Klasse (Pipo 18.12.: «beim Rechnen und Lesen auch Übungen für die 6. Klasse»).
   Erzeugt wie die 5. Klasse: «Kopfrechnen» je Thema (pub-mathe-kopf6-<thema>, Leicht/Mittel/Schwer × 8) und
   10 × «Rechentraining» (pub-mathe-training6-1..10: 1–3 ★, 4–7 ★★, 8–10 ★★★). zufall "kopf6:<thema>" = bei jedem Start
   neue Zahlen aus site/schueler/kopfrechnen-aufgaben-6.js, liste = feste Ersatzliste.
   Schreibt direkt in site/schulzimmer/pruefungen-oeffentlich.js (ersetzt alte Einträge). Aufruf: node tools/ferien-rechnen-6.js */
const fs = require("fs"), path = require("path");
global.window = {}; require("../site/schueler/kopfrechnen-aufgaben-6.js");
const K = window.KopfAufgaben6;
const AUF = { gross: "Grosse Zahlen: Rechne im Kopf.", zehner: "Mit Nullen rechnen.", stufenzahl: "Mal und durch 10, 100 und 1000 mit Dezimalzahlen.",
  dezimal: "Dezimalzahlen: plus und minus.", dezimalmal: "Dezimalzahlen: mal und geteilt.", brueche: "Brüche von einer Zahl.", prozent: "Prozent von einer Zahl.",
  groessen: "Rechne die Grössen um.", runden: "Runde die Zahl.", geschickt: "Rechne geschickt.", luecke: "Finde die fehlende Zahl." };
const zeile = q => { const f = q.f.replace(/\?/g, "__"); return (f.includes("__") ? f : f + " = __") + " | " + String(q.a).replace(".", ","); };
const liste = (id, s, n) => { const seen = new Set(); while (seen.size < n) seen.add(zeile(K.neu(id, s))); return [...seen].join("\n"); };
const kopf = [], training = [];
for (const t of K.THEMEN.filter(t => !t.training)){
  const tasks = [1, 2, 3].map(s => ({ typ: "rechnen", auftrag: ["Leicht", "Mittel", "Schwer"][s - 1] + ": " + AUF[t.id], tipp: t.tipp, zufall: "kopf6:" + t.id, stufe: s, anzahl: 8, liste: liste(t.id, s, 8) }));
  kopf.push({ id: "pub-mathe-kopf6-" + t.id, name: "Kopfrechnen", fach: "Ferientraining Mathe", stufe: "6. Klasse", thema: t.name + ": von leicht bis schwer", tasks });
}
const TT = Object.fromEntries(K.THEMEN.map(t => [t.id, t.tipp]));
for (let i = 1; i <= 10; i++){
  const s = i <= 3 ? 1 : i <= 7 ? 2 : 3;
  const T = (id, auf, n) => ({ typ: "rechnen", auftrag: auf, tipp: TT[id], zufall: "kopf6:" + id, stufe: s, anzahl: n, liste: liste(id, s, n) });
  training.push({ id: "pub-mathe-training6-" + i, name: "Rechentraining", fach: "Ferientraining Mathe", stufe: "6. Klasse", sterne: s, thema: `Training ${i}: plus, minus, mal und geteilt im Kopf`,
    tasks: [T("plus", "Plus: Rechne im Kopf.", 8), T("minus", "Minus: Rechne im Kopf.", 8), T("mal", "Mal: Rechne im Kopf.", 8), T("geteilt", "Geteilt: Rechne im Kopf.", 8), T("luecke", "Finde die fehlende Zahl.", 6)] });
}
/* Reihenfolge wie 5. Klasse: neueste = weiter hinten → Training 1 und das erste Thema stehen vorne */
const neu = [...kopf.reverse(), ...training.reverse()];
const ziel = path.join(__dirname, "../site/schulzimmer/pruefungen-oeffentlich.js");
let src = fs.readFileSync(ziel, "utf8").split("\n").filter(z => !/"id":"pub-mathe-(kopf6|training6)-/.test(z)).join("\n");
const e = src.trimEnd().lastIndexOf("];"); let vor = src.slice(0, e).trimEnd(); if (!vor.endsWith(",")) vor += ",";
fs.writeFileSync(ziel, vor + "\n" + neu.map(p => " " + JSON.stringify(p)).join(",\n") + "\n];\n");
console.log(kopf.length, "Kopfrechnen +", training.length, "Rechentraining geschrieben");
