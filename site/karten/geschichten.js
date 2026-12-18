/* Geschichten, Steckbriefe und Zusatz-Fähigkeiten für alle Karten von «Fünf Reiche»
   (Pipo 17.12.2026: «alle Karten massiv mehr Eigenschaften oder zu jeder Karte eine Geschichte, sie sehen noch so leer aus»).
   Alles ist fest aus der Karten-id berechnet: gleiche Karte = gleiche Geschichte auf jedem Gerät. */

function hash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed){ let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wahl = (R, a) => a[Math.floor(R() * a.length)];

/* ---------- Orte der fünf Reiche ---------- */
const ORTE = {
  G: ["am Glutberg", "in den Kraterschluchten", "bei den Essen von Funkental", "am Rand des Aschenfelds", "unter dem Rauchgipfel",
    "in den Lavahöhlen von Zunderloch", "am Kohlenbach", "auf dem Schlackenpass", "in der Schmiedestadt Brandau", "an den heissen Felsen von Glimmen",
    "im Funkenwald", "am Feuersee"],
  F: ["am Gletschersee", "im Nebeltal", "an den Wasserfällen von Tropfen", "unter dem Eisdach", "am Quellbach", "in den Reifwiesen",
    "an der Küste von Wellenried", "im Frostmoor", "bei der Brücke von Seefelden", "auf den Schneefeldern", "in der Tropfsteinhöhle", "am Regenhorn"],
  W: ["im tiefen Tannenwald", "unter der Rieseneiche", "im Farnmoor", "am Wurzelbach", "auf der Beerenlichtung", "im Moosgrund",
    "bei den Pilzkreisen von Waldhaus", "im Dornengestrüpp", "am Harzfelsen", "im Efeutal", "in den Laubhügeln", "beim alten Bannwald"],
  L: ["auf der Sonnenalp", "am Gipfelkreuz", "auf den Edelweisswiesen", "über dem Nebelmeer", "im Dorf Morgenrot", "beim Himmelssee",
    "auf dem Glanzgrat", "in der Alphütte am Föhnhang", "bei der Sternwarte von Wolkenstein", "auf dem Goldpass", "am Morgenhang", "im Tal der hundert Glocken"],
  S: ["im Unkenmoor", "in der Gruft von Finsterau", "am Mondsee", "im Rabenwald", "zwischen den Irrlichtern im Sumpf", "unter der alten Brücke",
    "in den Nebelgruben", "beim schiefen Turm von Dämmerdorf", "auf dem Friedhof der Riesen", "in der Schattenschlucht", "am schwarzen Weiher", "in den Kellern von Moorburg"]
};
const DOERFER = { G: ["Funkental", "Brandau", "Zunderloch", "Glimmen"], F: ["Seefelden", "Wellenried", "Tropfen", "Reifbach"],
  W: ["Waldhaus", "Moosegg", "Farnwil", "Eichbühl"], L: ["Morgenrot", "Wolkenstein", "Glockental", "Sonnegg"], S: ["Dämmerdorf", "Finsterau", "Moorburg", "Unkenried"] };
const ZEIT = ["im Morgengrauen", "in mondhellen Nächten", "bei Föhnwetter", "kurz vor dem ersten Schnee", "an langen Sommerabenden",
  "nach drei Tagen Regen", "zur Zeit der Alpabfahrt", "im tiefsten Winter", "ganz heimlich", "bei Vollmond"];

/* ---------- Wesen ---------- */
const WOHNT = ["lebt", "wohnt", "haust", "wurde geboren", "schläft am liebsten", "wacht", "ist zu Hause"];
const ORT_ZUSATZ = {
  G: ["wo die Steine nie ganz kalt werden.", "wo es nach Rauch und Schwefel riecht.", "wo selbst der Regen zischt.", "wo die Funken wie Glühwürmchen tanzen.", "wo man nachts kein Licht braucht."],
  F: ["wo das Wasser so klar ist, dass man die Fische zählen kann.", "wo der Nebel nie ganz verschwindet.", "wo jedes Geräusch ein Echo hat.", "wo das Eis im Sommer leise singt.", "wo es nie ganz trocken wird."],
  W: ["wo die Bäume älter sind als jedes Dorf.", "wo es nach Harz und nassem Moos riecht.", "wo man vor lauter Blättern den Himmel kaum sieht.", "wo jeder Pilz einen Namen hat.", "wo die Wurzeln flüstern."],
  L: ["wo die Sonne zuerst aufgeht.", "wo man bis zu den fünf Reichen sieht.", "wo die Kuhglocken den ganzen Tag läuten.", "wo die Luft nach Gras und Honig riecht.", "wo die Wolken unter einem vorbeiziehen."],
  S: ["wo nachts komische Lichter flackern.", "wo die Frösche die alten Lieder kennen.", "wo man den eigenen Schatten verliert.", "wo jeder Schritt quietscht.", "wo es nie richtig Tag wird."]
};
const TAT = {
  wesen: [
    "Man sagt, es habe einmal einen ganzen Winter lang nicht geschlafen.",
    "Es sammelt glänzende Dinge und versteckt sie, wo niemand sie findet.",
    "Wer es zum ersten Mal sieht, vergisst vor Staunen das Weglaufen.",
    "Es kennt jeden Pfad im Umkreis von drei Tagesmärschen.",
    "Einmal hat es einen verirrten Hirtenjungen sicher nach Hause gebracht.",
    "Es lernt schnell und vergisst nie, wer ihm geholfen hat.",
    "Niemand weiss genau, wie alt es ist, nicht einmal es selbst.",
    "Es trainiert jeden Morgen, auch wenn es regnet.",
    "Seine Spuren findet man oft, es selbst fast nie.",
    "Es hat Angst vor nichts, ausser vor lauten Kuhglocken.",
    "Es mag keine Eile und kommt trotzdem immer rechtzeitig.",
    "Es hat schon drei Kämpfe gewonnen, bevor sie überhaupt begonnen haben.",
    "Wenn es müde ist, rollt es sich zusammen und schnarcht wie ein Donner.",
    "Es teilt sein Essen nur mit denen, die zuerst teilen.",
    "Früher war es ganz klein und wurde ausgelacht. Heute lacht keiner mehr.",
    "Es zählt die Sterne und kommt jedes Mal auf eine andere Zahl.",
    "Bevor es angreift, schaut es dem Gegner lange in die Augen.",
    "Es kann einen Sturm riechen, lange bevor er kommt.",
    "Es reist gern und bringt aus jedem Reich ein Andenken mit.",
    "Wer ihm einen Streich spielt, bekommt einen zurück, doppelt so gross.",
    "Es summt beim Wandern immer dasselbe alte Lied.",
    "Es hat einen besten Freund in einem anderen Reich, den es jeden Sommer besucht.",
    "Es läuft lieber zehn Umwege, als einen einzigen Blumenstrauch zu zertreten.",
    "Es wartet geduldig, bis der richtige Moment kommt."
  ],
  figur: [
    "Sie hat ihr Handwerk von ihrer Grossmutter gelernt und übt jeden Tag.",
    "Sie trägt immer einen Beutel voller seltsamer Dinge bei sich.",
    "In jedem Dorf kennt man ihren Namen, aber kaum jemand ihr Gesicht.",
    "Sie hat geschworen, das Reich zu schützen, solange ihre Stiefel halten.",
    "Sie schreibt alles auf, was sie erlebt, in ein Buch mit tausend Seiten.",
    "Sie spricht wenig, aber wenn sie spricht, hören alle zu.",
    "Sie hat schon alle fünf Reiche bereist, zu Fuss.",
    "Sie hat einmal einen Drachen zum Lachen gebracht.",
    "Sie verliert nie die Geduld, nur manchmal den Hut.",
    "Sie backt das beste Brot weit und breit, auch mitten im Kampf.",
    "Sie hat eine Narbe und erzählt jedes Mal eine andere Geschichte dazu.",
    "Sie trainiert die Kinder im Dorf und ist streng, aber gerecht."
  ]
};
const SPRUCH = [
  "«Wer leise geht, sieht mehr», sagen die Alten in {d}.",
  "«Gross ist, wer klein anfängt», heisst es in {d}.",
  "«Ein guter Freund ist mehr wert als zehn Schwerter», sagt man in {d}.",
  "In {d} erzählen die Kinder, man könne {N} {z} sehen.",
  "Die Leute in {d} lassen {z} immer eine Schale Milch vor die Tür.",
  "«Pass auf, wohin du trittst», warnen die Hirten von {d}.",
  "«Nur Mut, dann kommt die Kraft von selbst», singen sie in {d}.",
  "Wer {N} {z} trifft, soll Glück haben, sagen die Leute in {d}.",
  "Auf dem Markt von {d} kann man Bilder davon kaufen.",
  "In {d} gibt es sogar ein Fest zu Ehren von {N}.",
  "«Schneller ist nicht immer besser», sagen die Alten in {d}.",
  "Die Fischer von {d} schwören, {N} schon gesehen zu haben."
];
/* ---------- Zauber, Rituale, Banne, Geräte, Quellen ---------- */
const ZAUBER = {
  spontan: [
    "Dieser Spruch ist so schnell, dass man ihn mitten im Satz wirken kann.",
    "Die Kundschafter lernen diesen Spruch als Erstes, noch vor dem Kartenlesen.",
    "Ein Fingerschnippen, ein Wort, und schon ist es geschehen.",
    "Wer zu lange überlegt, verpasst den richtigen Moment für diesen Spruch.",
    "Man sagt, ein Hirte habe diesen Spruch erfunden, als sein Hund davonlief.",
    "Dieser Spruch hat schon manche Schlacht in letzter Sekunde gedreht.",
    "Leise gesprochen, laut gewirkt.",
    "Die Lehrlinge üben diesen Spruch hundertmal, bevor er zum ersten Mal klappt."
  ],
  ritual: [
    "Für dieses Ritual braucht es Ruhe, Mut und einen klaren Kopf.",
    "Das Ritual stammt aus einem uralten Buch, das in einer Höhle gefunden wurde.",
    "Früher durften nur die Ältesten dieses Ritual ausführen.",
    "Wer es richtig macht, spürt danach ein Kribbeln in den Fingern.",
    "Das Ritual wird mit Kreide auf einen flachen Stein gezeichnet.",
    "Man muss es dreimal laut aufsagen und darf dabei nicht lachen.",
    "Dieses Ritual wurde bei der grossen Versammlung der fünf Reiche erfunden.",
    "Es dauert lange, aber die Wirkung lohnt sich."
  ],
  bann: [
    "Dieser Bann liegt wie ein unsichtbares Tuch über dem Land.",
    "Einmal gesprochen, wirkt dieser Bann, bis jemand ihn bricht.",
    "Die Weisen haben lange gestritten, ob man so einen Bann überhaupt sprechen darf.",
    "Man spürt den Bann wie einen leisen Wind, der nie aufhört."
  ],
  geraet: [
    "Dieses Ding wurde in einer Werkstatt gebaut, die heute niemand mehr findet.",
    "Es sieht einfach aus, aber in jedem Teil steckt ein kleiner Zauber.",
    "Ein fahrender Händler hat es gegen drei Käselaibe eingetauscht.",
    "Wer es benutzt, sollte gut darauf aufpassen, es gibt nur wenige davon.",
    "Es wurde von Generation zu Generation weitergegeben."
  ]
};
const QUELLE = {
  G: "Hier brodelt die Glut tief unter der Erde. Wer die Hände auf den Boden legt, spürt die Kraft des Feuers.",
  F: "Das Wasser hier ist so kalt und klar, dass es die Gedanken ordnet. Aus ihm schöpfen die Magier der Flut ihre Kraft.",
  W: "Zwischen den Stämmen wächst alles ein bisschen schneller. Die Kraft des Waldes steckt in jeder Wurzel.",
  L: "Im ersten Sonnenstrahl des Morgens leuchten die Wiesen golden. Hier sammelt sich die Kraft des Lichts.",
  S: "Im Nebel des Moores verschwimmen die Wege. Wer sich nicht verirrt, findet hier die Kraft der Schatten."
};
const QUELLE_MEHR = ["Hier treffen zwei Reiche aufeinander, und ihre Kräfte mischen sich.", "An diesem Ort ist es nie ganz ruhig: zwei Kräfte streiten und spielen miteinander.",
  "Nur wer beide Reiche kennt, kann diese Quelle richtig nutzen."];

/* ---------- Steckbrief ---------- */
const CHARAKTER = ["mutig", "neugierig", "geduldig", "verspielt", "stur", "schlau", "treu", "frech", "ruhig", "stolz", "hilfsbereit", "listig",
  "fröhlich", "ernst", "schüchtern", "wild", "weise", "flink im Kopf", "eigensinnig", "freundlich", "misstrauisch", "verträumt", "ehrgeizig", "gemütlich"];
const ESSEN = {
  G: ["geröstete Kastanien", "scharfe Pfefferschoten", "Glutbeeren", "warmes Brot direkt aus dem Ofen", "Rauchwurst", "Röstzwiebeln"],
  F: ["Bergforellen", "Eisbonbons", "Wasserkresse", "kalte Gurkensuppe", "Seetang-Chips", "Schneeflocken"],
  W: ["Heidelbeeren", "Haselnüsse", "Pilzsuppe", "Tannenhonig", "Waldmeister", "frische Äpfel"],
  L: ["Alpkäse", "Honigbrot", "frische Milch", "Löwenzahnsalat", "Birnenwecken", "Butterzopf"],
  S: ["Moorbeeren", "schwarze Johannisbeeren", "Nebelpilze", "Mitternachtssuppe", "Lakritz", "Krötenkekse"]
};
const GROESSE = ["so klein wie ein Daumen", "so gross wie eine Maus", "so gross wie eine Katze", "so gross wie ein Hund", "so gross wie ein Mensch",
  "so gross wie ein Pferd", "so gross wie eine Alphütte", "so gross wie ein Kirchturm", "grösser als ein Berg"];
const FIGUR_WORT = /(Hexe|Kräuterfrau|Hirt|Hüter|Späher|Magier|Schmied|Ritter|Seher|Bergführer|Wächter|Bote|König|Fürst|Mönch|Jäger|Riese|Schüler|Träger|Läufer|Geselle|Krieger|Zauberin|Königin|Riesin|Druide|Sennerin|Senn\b|Köhler|Müller|Fischer|Flösser|Weber|Gaukler|Spielmann|Wander|Pilger|Hauptmann|Schütze|Bäcker|Prinzessin|Prinz|Gelehrter|Wirtin|Bergsteiger)(in)?/i;

/* ---------- Zusatz-Fähigkeiten für Wesen ohne Text ---------- */
const FAEHIG = {
  G: [[`Wenn dieses Wesen ins Spiel kommt, fügt es deinem Gegner 1 Schaden zu.`, { wann: "eintritt", wirkung: [{ op: "schaden", z: "gegner", n: 1 }] }, 0],
      [`Immer wenn dieses Wesen angreift, erhält es +1/+0 bis zum Ende des Zuges.`, { wann: "angriff", wirkung: [{ op: "staerken", z: "selbst", p: 1 }] }, 0],
      [`Wenn dieses Wesen stirbt, fügt es deinem Gegner 2 Schaden zu.`, { wann: "stirbt", wirkung: [{ op: "schaden", z: "gegner", n: 2 }] }, 0]],
  F: [[`Wenn dieses Wesen ins Spiel kommt, legt dein Gegner die obersten 2 Karten seines Decks in die Ablage.`, { wann: "eintritt", wirkung: [{ op: "muehle", z: "gegner", n: 2 }] }, 0],
      [`Wenn dieses Wesen stirbt, ziehe eine Karte.`, { wann: "stirbt", wirkung: [{ op: "ziehen", n: 1 }] }, 1]],
  W: [[`Wenn dieses Wesen ins Spiel kommt, erhältst du 2 Lebenspunkte.`, { wann: "eintritt", wirkung: [{ op: "leben", n: 2 }] }, 0],
      [`Wenn dieses Wesen stirbt, erzeuge einen 1/1 Pilzling-Spielstein.`, { wann: "stirbt", wirkung: [{ op: "stein", karte: "t_pilzling", n: 1 }] }, 1]],
  L: [[`Wenn dieses Wesen ins Spiel kommt, erhältst du 2 Lebenspunkte.`, { wann: "eintritt", wirkung: [{ op: "leben", n: 2 }] }, 0],
      [`Immer wenn dieses Wesen angreift, erhältst du 1 Lebenspunkt.`, { wann: "angriff", wirkung: [{ op: "leben", n: 1 }] }, 0]],
  S: [[`Wenn dieses Wesen stirbt, verliert dein Gegner 2 Lebenspunkte.`, { wann: "stirbt", wirkung: [{ op: "leben", z: "gegner", n: -2 }] }, 0],
      [`Wenn dieses Wesen ins Spiel kommt, verliert dein Gegner 1 Lebenspunkt und du erhältst 1.`, { wann: "eintritt", wirkung: [{ op: "leben", z: "gegner", n: -1 }, { op: "leben", n: 1 }] }, 0]],
  N: [[`Wenn dieses Wesen ins Spiel kommt, erhältst du 2 Lebenspunkte.`, { wann: "eintritt", wirkung: [{ op: "leben", n: 2 }] }, 0]]
};

export function anreichern(K, SETS = []){
  const setName = Object.fromEntries(SETS.map(s => [s.nr, s.name]));
  const benutzt = new Set();
  for (const d of Object.values(K)){
    if (d.stein) continue;
    const R = rng(hash(d.id)), r = d.reich || (d.kraft_gibt && d.kraft_gibt[0]) || "L";
    const dorf = wahl(R, DOERFER[r]);
    let gs = "";
    if (d.gsFest){ d.gs = d.gsFest; d.hk = { G: "Glimmen", F: "Seefelden", W: "Tannenmoos", L: "Gipfelruh", S: "Raben-Gruft" }[r] || dorf; benutzt.add(d.gs); continue; }
    if (d.typ === "quelle"){
      gs = d.kraft_gibt.length > 1 ? QUELLE[d.kraft_gibt[0]].split(". ")[0] + ". " + wahl(R, QUELLE_MEHR) : QUELLE[r];
      d.hk = d.name;
    } else if (d.typ === "wesen"){
      const figur = d.name.match(FIGUR_WORT);
      for (let v = 0; v < 12; v++){
        const ort = wahl(R, ORTE[r]);
        const s1 = `${d.name} ${wahl(R, WOHNT)} ${ort}, ${wahl(R, ORT_ZUSATZ[r])}`;
        let s2 = wahl(R, figur ? TAT.figur : TAT.wesen);
        if (figur && !(figur[2] || /hexe|frau|in$|essin$/i.test(figur[1]))) s2 = s2.replace(/\b(Sie|sie|ihr|ihre|ihrer|ihren|ihrem)\b/g, w => ({ Sie: "Er", sie: "er", ihr: "sein", ihre: "seine", ihrer: "seiner", ihren: "seinen", ihrem: "seinem" })[w]);
        const s3 = wahl(R, SPRUCH).replace("{d}", dorf).replace("{z}", wahl(R, ZEIT)).replace("{N}", d.name);
        const sch = s2 + "|" + s3.replace(d.name, "");
        if (!benutzt.has(sch) || v === 11){ benutzt.add(sch); gs = `${s1} ${s2} ${s3}`; d.hk = ort; break; }
      }
      const kosten = Object.values(d.kosten || {}).reduce((a, b) => a + b, 0);
      d.steck = { charakter: [wahl(R, CHARAKTER), wahl(R, CHARAKTER)].filter((x, i, a) => a.indexOf(x) === i).join(", "),
        essen: wahl(R, ESSEN[r]), groesse: GROESSE[Math.min(GROESSE.length - 1, Math.max(0, Math.round((d.kraft + d.ausdauer) / 2) + (figur ? 2 : 0) - (kosten <= 1 ? 1 : 0)))] };
      /* leere Wesen bekommen eine kleine Fähigkeit */
      if (!d.text && !d.ausloeser && !d.faehig && !d.statisch){
        const pool = FAEHIG[d.reich] || FAEHIG.N, [text, aus, stark] = wahl(R, pool);
        d.text = text; d.ausloeser = [JSON.parse(JSON.stringify(aus))];
        if (stark && d.ausdauer > 1) d.ausdauer -= 1;
        d.neuFaehig = true;
      }
    } else {
      const art = ZAUBER[d.typ] ? d.typ : "ritual";
      const set = d.set && setName[d.set] ? ` Seit dem ${setName[d.set]} kennt man ihn auch in ${dorf}.` : ` In ${dorf} kennt ihn jedes Kind.`;
      const wer = { spontan: "Erfunden wurde dieser Spruch", ritual: "Zuerst ausgeführt wurde dieses Ritual", bann: "Zuerst gesprochen wurde dieser Bann", geraet: "Gefunden wurde es" }[art];
      /* jede Geschichte nur einmal: sonst neu würfeln (die ersten Karten bleiben dabei gleich) */
      for (let v = 0; v < 12; v++){
        const ort = wahl(R, ORTE[r]);
        gs = `${wahl(R, ZAUBER[art])} ${wer} ${ort}, ${wahl(R, ZEIT)}.` + (art === "spontan" || art === "bann" ? set : ` In ${dorf} erzählt man noch heute davon.`);
        d.hk = ort;
        if (!benutzt.has(gs)) break;
        if (v === 11) gs = `«${d.name}» ist ein alter Spruch. ` + gs;
      }
      benutzt.add(gs);
    }
    d.gs = gs;
  }
  return K;
}
