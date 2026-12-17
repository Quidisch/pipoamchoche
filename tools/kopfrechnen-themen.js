/* Erzeugt 11 Übungsprüfungen «Kopfrechnen» je Thema (Pipo 17.12.: «mache noch mehr Kopfrechnungsaufgaben»).
   Jede Aufgabe hat zufall: "kopf:<thema>" → im Browser bei jedem Start neue Zahlen aus site/schueler/kopfrechnen-aufgaben.js.
   liste = feste Ersatzliste (falls KopfAufgaben fehlt). Aufruf: node tools/kopfrechnen-themen.js > ausgabe */
global.window = {}; require("../site/schueler/kopfrechnen-aufgaben.js");
const K = window.KopfAufgaben;
const AUF = { einmaleins: "Einmaleins: Rechne so schnell du kannst.", zehner: "Zehnereinmaleins: Rechne im Kopf.", stufenzahl: "Mal und geteilt durch 10, 100 und 1000",
  ergaenzen: "Ergänze.", plusminus: "Plus und minus: Rechne im Kopf.", verdoppeln: "Verdopple oder halbiere.", mal: "Malrechnen: Zerlege die grössere Zahl.",
  geteilt: "Geteiltrechnen: Rechne im Kopf.", geschickt: "Rechne geschickt.", luecke: "Finde die fehlende Zahl.", franken: "Rechne mit Franken und Rappen." };
const zeile = q => { const f = q.f.replace(/\?/g, "__"); return (f.includes("__") ? f : f + " = __") + " | " + String(q.a).replace(".", ","); };
const out = [];
for (const t of K.THEMEN){
  const tasks = [1, 2, 3].map(s => { const seen = new Set(); while (seen.size < 8) seen.add(zeile(K.neu(t.id, s)));
    return { typ: "rechnen", auftrag: ["Leicht", "Mittel", "Schwer"][s - 1] + ": " + AUF[t.id], tipp: t.tipp, zufall: "kopf:" + t.id, stufe: s, anzahl: 8, liste: [...seen].join("\n") }; });
  out.push({ id: "pub-mathe-kopf-" + t.id, test: true, name: "Kopfrechnen", fach: "Mathematik", stufe: "5. Klasse", thema: t.name + ": von leicht bis schwer", tasks });
}
process.stdout.write(out.reverse().map(e => " " + JSON.stringify(e)).join(",\n"));
