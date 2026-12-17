/* Kartengenerator für «Fünf Reiche» (Pipo 17.12.2026: «ich möchte an die 1000 Karten»).
   Setzt aus Tierarten, Figuren, Reichen, Schlüsselwörtern und Fähigkeiten ausgeglichene Karten zusammen.
   Alles ist fest vorgegeben (gleicher Startwert = gleiche Karten auf jedem Gerät), jede Karte bekommt eine eigene Zeichnung. */
import { BAU } from "./bilder.js";
const { P, C, E, g, auge, vierbeiner, vogel, figur, flamme, funken, welle, strahlen, spirale, baum, pilz, stein } = BAU;

function rng(seed){ let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const SETS = [
  { nr: 3, name: "Bergsommer" }, { nr: 4, name: "Gletscherzeit" }, { nr: 5, name: "Föhnsturm" },
  { nr: 6, name: "Nebelmeer" }, { nr: 7, name: "Sternennacht" }, { nr: 8, name: "Alpaufzug" },
  /* Grosse Erweiterung (Pipo 17.12.: «baue noch weitere 3000 Karten») */
  { nr: 9, name: "Wintersonne" }, { nr: 10, name: "Gipfelsturm" }, { nr: 11, name: "Mondsee" }, { nr: 12, name: "Feuernacht" },
  { nr: 13, name: "Talwind" }, { nr: 14, name: "Eiskristall" }, { nr: 15, name: "Waldgeister" }, { nr: 16, name: "Sonnenwende" },
  { nr: 17, name: "Schattenpass" }, { nr: 18, name: "Gewitterberg" }, { nr: 19, name: "Quellenzeit" }, { nr: 20, name: "Funkenflug" },
  { nr: 21, name: "Nebelschlucht" }, { nr: 22, name: "Sternschnuppe" }, { nr: 23, name: "Herbstfeuer" }, { nr: 24, name: "Lawinenwinter" },
  { nr: 25, name: "Frühlingsquelle" }, { nr: 26, name: "Drachenhöhle" }, { nr: 27, name: "Wolkenschloss" }, { nr: 28, name: "Kristallhöhle" },
  { nr: 29, name: "Mitternachtsmarkt" }, { nr: 30, name: "Goldener Herbst" }
];
const REICHE = ["G", "F", "W", "L", "S"];
const VORSILBE = {
  G: ["Glut", "Funken", "Asche", "Lava", "Feuer", "Flammen", "Rauch", "Kohlen", "Brand", "Esse", "Zunder", "Krater"],
  F: ["Nebel", "Eis", "Bach", "See", "Gletscher", "Regen", "Frost", "Wellen", "Quell", "Reif", "Schnee", "Tau"],
  W: ["Moos", "Rinden", "Wald", "Dorn", "Farn", "Wurzel", "Laub", "Harz", "Pilz", "Tannen", "Efeu", "Beeren"],
  L: ["Sonnen", "Alp", "Gold", "Morgen", "Himmels", "Gipfel", "Stern", "Glanz", "Föhn", "Licht", "Edelweiss", "Wolken"],
  S: ["Moor", "Nacht", "Schatten", "Grab", "Dämmer", "Sumpf", "Mond", "Finster", "Irr", "Gruft", "Unken", "Raben"]
};
/* Zusätzliche Vorsilben nur für die Sets ab 9 (die älteren Sets bleiben genau gleich) */
const VORSILBE_NEU = {
  G: ["Ofen", "Schmiede", "Fackel", "Sonnenglut", "Röst", "Pfeffer", "Zimt", "Kupfer", "Hitze", "Vulkan", "Russ", "Amboss"],
  F: ["Tropfen", "Strom", "Wasserfall", "Kristall", "Hagel", "Seerosen", "Fluss", "Brunnen", "Gischt", "Muschel", "Perlen", "Eiszapfen"],
  W: ["Eichen", "Buchen", "Moorgras", "Kastanien", "Hasel", "Ranken", "Blüten", "Lärchen", "Arven", "Heide", "Kiefern", "Holunder"],
  L: ["Tages", "Sommer", "Regenbogen", "Glocken", "Kristall", "Silber", "Feder", "Engel", "Bernstein", "Frühlings", "Strahlen", "Perlmutt"],
  S: ["Fledermaus", "Spinnen", "Grusel", "Geister", "Rauhreif", "Krähen", "Spuk", "Wisper", "Tinten", "Mitternachts", "Gespenster", "Schleier"]
};
const FARBE = { G: ["#c9643a", "#b65e36", "#8a4a32", "#d98a4a"], F: ["#4f8aa8", "#7fb0cc", "#3e6782", "#9fc6d8"], W: ["#7a5235", "#6d9a5a", "#8d6748", "#5f7a3a"],
  L: ["#c99a4a", "#e8dcc3", "#b08a5e", "#f3ead8"], S: ["#4a4252", "#5e536d", "#2b2724", "#6b6170"] };
/* Tiere mit Zeichen-Bauplan */
const TIERE = [
  ["fuchs", "fuchs", "vier", { ohren: "spitz", schwanz: "buschig", schnauze: "lang" }, "Fuchs"],
  ["wolf", "wolf", "vier", { ohren: "spitz", schwanz: "buschig", schnauze: "lang", beine: "lang" }, "Wolf"],
  ["baer", "bär", "vier", { ohren: "rund", schwanz: "kurz", beine: "kurz", breit: 36, hoch: 22, kopfR: 15 }, "Bär"],
  ["hirsch", "hirsch", "vier", { ohren: "spitz", hoerner: "hirsch", schwanz: "kurz", beine: "lang" }, "Hirsch"],
  ["bock", "bock", "vier", { ohren: "spitz", hoerner: "bock", schwanz: "kurz" }, "Bock"],
  ["luchs", "luchs", "vier", { ohren: "spitz", schwanz: "kurz", muster: "punkte" }, "Luchs"],
  ["dachs", "dachs", "vier", { ohren: "rund", schwanz: "kurz", beine: "kurz", schnauze: "lang", breit: 34, hoch: 15 }, "Dachs"],
  ["marder", "marder", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", breit: 40, hoch: 12, kopfR: 11 }, "Marder"],
  ["keiler", "keiler", "vier", { ohren: "spitz", schwanz: "kurz", beine: "kurz", breit: 36, hoch: 20 }, "Keiler"],
  ["hase", "hase", "vier", { ohren: "lang", schwanz: "kurz", beine: "kurz", breit: 24, hoch: 15, kopfR: 11 }, "Hase"],
  ["elch", "elch", "vier", { ohren: "spitz", hoerner: "elch", schwanz: "kurz", beine: "lang", schnauze: "lang", breit: 38, hoch: 20 }, "Elch"],
  ["stier", "stier", "vier", { ohren: "spitz", hoerner: "kuh", schwanz: "duenn", breit: 38, hoch: 20, kopfR: 14 }, "Stier"],
  ["katze", "katze", "vier", { ohren: "spitz", schwanz: "duenn", beine: "lang", schnauze: false, breit: 28, hoch: 13 }, "Katze"],
  ["hund", "hund", "vier", { ohren: "rund", schwanz: "buschig", schnauze: "lang" }, "Hund"],
  ["maus", "maus", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", breit: 22, hoch: 12, kopfR: 10 }, "Maus"],
  ["otter", "otter", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", breit: 36, hoch: 13 }, "Otter"],
  ["adler", "adler", "vogel", { fluegel: "offen", schnabel: "haken" }, "Adler"],
  ["falke", "falke", "vogel", { fluegel: "offen", schnabel: "haken", beine: false }, "Falke"],
  ["eule", "eule", "vogel", { fluegel: "zu", ohrbueschel: true, eule: true, schnabel: "haken" }, "Eule"],
  ["rabe", "rabe", "vogel", { fluegel: "offen", schnabel: "spitz" }, "Rabe"],
  ["reiher", "reiher", "vogel", { fluegel: "zu", schnabel: "lang" }, "Reiher"],
  ["specht", "specht", "vogel", { fluegel: "zu", schnabel: "lang" }, "Specht"],
  ["dohle", "dohle", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Dohle"],
  ["geier", "geier", "vogel", { fluegel: "offen", schnabel: "haken" }, "Geier"]
];
/* Zusätzliche Tiere nur für die Sets ab 9 */
const TIERE_NEU = [
  ["steinbock", "steinbock", "vier", { ohren: "spitz", hoerner: "bock", schwanz: "kurz", breit: 34 }, "Steinbock"],
  ["gaemse", "gämse", "vier", { ohren: "spitz", hoerner: "bock", schwanz: "kurz", beine: "lang", breit: 30 }, "Gämse"],
  ["murmeltier", "murmeltier", "vier", { ohren: "rund", schwanz: "kurz", beine: "kurz", breit: 30, hoch: 18, kopfR: 12 }, "Murmeltier"],
  ["igel", "igel", "vier", { ohren: "rund", schwanz: "kurz", beine: "kurz", schnauze: "lang", breit: 24, hoch: 14, kopfR: 9, muster: "streifen" }, "Igel"],
  ["eichhorn", "eichhorn", "vier", { ohren: "spitz", schwanz: "buschig", beine: "kurz", breit: 22, hoch: 13, kopfR: 10 }, "Eichhorn"],
  ["wiesel", "wiesel", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", breit: 38, hoch: 11, kopfR: 10 }, "Wiesel"],
  ["biber", "biber", "vier", { ohren: "rund", schwanz: "kurz", beine: "kurz", breit: 34, hoch: 17 }, "Biber"],
  ["ziege", "ziege", "vier", { ohren: "spitz", hoerner: "bock", schwanz: "kurz", breit: 30, hoch: 17 }, "Ziege"],
  ["pferd", "pferd", "vier", { ohren: "spitz", schwanz: "buschig", beine: "lang", schnauze: "lang", breit: 40, hoch: 20 }, "Pferd"],
  ["esel", "esel", "vier", { ohren: "lang", schwanz: "duenn", beine: "lang", schnauze: "lang", breit: 36, hoch: 18 }, "Esel"],
  ["schaf", "schaf", "vier", { ohren: "rund", schwanz: "kurz", breit: 32, hoch: 20, kopfR: 11 }, "Schaf"],
  ["kuh", "kuh", "vier", { ohren: "spitz", hoerner: "kuh", schwanz: "duenn", breit: 40, hoch: 21, kopfR: 14, muster: "punkte" }, "Kuh"],
  ["tiger", "tiger", "vier", { ohren: "rund", schwanz: "duenn", beine: "lang", breit: 38, hoch: 16, muster: "streifen" }, "Tiger"],
  ["loewe", "löwe", "vier", { ohren: "rund", schwanz: "duenn", beine: "lang", breit: 38, hoch: 18, kopfR: 15 }, "Löwe"],
  ["panther", "panther", "vier", { ohren: "rund", schwanz: "duenn", beine: "lang", breit: 36, hoch: 14 }, "Panther"],
  ["drache", "drache", "vier", { ohren: "spitz", hoerner: "bock", schwanz: "duenn", schnauze: "lang", breit: 44, hoch: 20, kopfR: 14, muster: "streifen" }, "Drache"],
  ["echse", "echse", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", schnauze: "lang", breit: 40, hoch: 10, kopfR: 9 }, "Echse"],
  ["ratte", "ratte", "vier", { ohren: "rund", schwanz: "duenn", beine: "kurz", schnauze: "lang", breit: 26, hoch: 12, kopfR: 10 }, "Ratte"],
  ["fohlen", "fohlen", "vier", { ohren: "spitz", schwanz: "buschig", beine: "lang", schnauze: "lang", breit: 30, hoch: 15 }, "Fohlen"],
  ["schwan", "schwan", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Schwan"],
  ["krähe", "krähe", "vogel", { fluegel: "offen", schnabel: "spitz" }, "Krähe"],
  ["elster", "elster", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Elster"],
  ["uhu", "uhu", "vogel", { fluegel: "zu", ohrbueschel: true, eule: true, schnabel: "haken" }, "Uhu"],
  ["kauz", "kauz", "vogel", { fluegel: "zu", eule: true, schnabel: "haken" }, "Kauz"],
  ["bussard", "bussard", "vogel", { fluegel: "offen", schnabel: "haken" }, "Bussard"],
  ["milan", "milan", "vogel", { fluegel: "offen", schnabel: "haken", beine: false }, "Milan"],
  ["storch", "storch", "vogel", { fluegel: "zu", schnabel: "lang" }, "Storch"],
  ["kranich", "kranich", "vogel", { fluegel: "offen", schnabel: "lang" }, "Kranich"],
  ["schwalbe", "schwalbe", "vogel", { fluegel: "offen", schnabel: "spitz", beine: false }, "Schwalbe"],
  ["meise", "meise", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Meise"],
  ["fink", "fink", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Fink"],
  ["moewe", "möwe", "vogel", { fluegel: "offen", schnabel: "spitz" }, "Möwe"],
  ["gans", "gans", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Gans"],
  ["hahn", "hahn", "vogel", { fluegel: "zu", schnabel: "spitz" }, "Hahn"],
  ["greif", "greif", "vogel", { fluegel: "offen", schnabel: "haken" }, "Greif"],
  ["phoenix", "phönix", "vogel", { fluegel: "offen", schnabel: "haken" }, "Phönix"]
];
/* Figuren (Menschen und Wesen der Berge) */
const FIGUREN = [
  ["Hirtin", { stab: true, hut: "zipfel" }], ["Hüter", { hut: "helm", schild: true }], ["Späherin", { hut: "kapuze" }], ["Magier", { hut: "spitz", stab: true }],
  ["Schmiedin", { hammer: true }], ["Ritter", { hut: "helm", schild: true }], ["Seherin", { hut: "kapuze", umhang: true }], ["Bergführer", { hut: "zipfel", stab: true, bart: true }],
  ["Wächterin", { hut: "helm", stab: true }], ["Bote", { hut: "zipfel", glocke: true }], ["Kräuterfrau", { hut: "kapuze", stab: true }], ["König", { hut: "krone", umhang: true }],
  ["Fürstin", { hut: "krone", umhang: true, stab: true }], ["Mönch", { hut: "kapuze", bart: true }], ["Jägerin", { hut: "zipfel", stab: true }], ["Riese", { riese: true }]
];
/* Zusätzliche Figuren nur für die Sets ab 9 */
const FIGUREN_NEU = [
  ["Zauberin", { hut: "spitz", stab: true, umhang: true }], ["Königin", { hut: "krone", umhang: true }], ["Riesin", { riese: true }], ["Druide", { hut: "kapuze", stab: true, bart: true }],
  ["Sennerin", { hut: "zipfel", glocke: true }], ["Senn", { hut: "zipfel", glocke: true, bart: true }], ["Köhler", { hammer: true, bart: true }], ["Müllerin", { hut: "kapuze" }],
  ["Fischer", { hut: "zipfel", stab: true }], ["Flösserin", { hut: "zipfel", stab: true }], ["Weberin", { hut: "kapuze", umhang: true }], ["Gaukler", { hut: "zipfel", glocke: true }],
  ["Spielmann", { hut: "zipfel", glocke: true }], ["Wanderin", { hut: "zipfel", stab: true }], ["Pilger", { hut: "kapuze", stab: true, bart: true }], ["Hauptmann", { hut: "helm", schild: true, bart: true }],
  ["Kriegerin", { hut: "helm", schild: true }], ["Schütze", { hut: "kapuze", stab: true }], ["Bäckerin", { hut: "kapuze", hammer: true }], ["Prinz", { hut: "krone" }],
  ["Prinzessin", { hut: "krone", umhang: true }], ["Gelehrter", { hut: "spitz", bart: true }], ["Wirtin", { hut: "kapuze", glocke: true }], ["Bergsteiger", { hut: "helm", stab: true }]
];
const ZAUBER_NOMEN_NEU = { schaden: ["Stoss", "Speer", "Donner", "Splitter"], massen: ["Flut", "Lawine", "Brandung", "Gewitter"], ziehen: ["Traum", "Weisheit", "Erinnerung", "Rätsel"],
  zurueck: ["Rückruf", "Brise", "Strudel"], neutral: ["Schweigen", "Spiegel", "Riegel"], staerken: ["Eifer", "Schwung", "Feuerherz", "Hymne"], marken: ["Spross", "Keim", "Reife"],
  stein: ["Rudel", "Schwarm", "Sippe", "Volk"], leben: ["Linderung", "Wärme", "Quellkur"], zerstoeren: ["Verderben", "Abgrund", "Schrecken"], minus: ["Moder", "Schwäche", "Zerfall"],
  abwerfen: ["Vergessen", "Diebstahl", "Wirrwarr"], frieren: ["Bann", "Eisgriff", "Kette"], kampf: ["Wettstreit", "Kampfruf", "Zweikampf"], quelle: ["Pfadsuche", "Fährte", "Wegweiser"] };
const ZAUBER_NOMEN = { schaden: ["Schlag", "Hagel", "Blitz", "Strahl", "Funke", "Pfeil"], massen: ["Sturm", "Regen", "Welle", "Glut"], ziehen: ["Einsicht", "Blick", "Ahnung", "Quelle", "Lied"],
  zurueck: ["Strömung", "Wirbel", "Sog"], neutral: ["Bann", "Echo", "Stille"], staerken: ["Kraft", "Mut", "Segen", "Ruf", "Tanz"], marken: ["Wuchs", "Gabe", "Blüte"],
  stein: ["Schar", "Ruf", "Horde", "Nest"], leben: ["Heilung", "Trost", "Atem"], zerstoeren: ["Fluch", "Biss", "Hauch", "Ende"], minus: ["Fäule", "Kälte", "Stich"], abwerfen: ["Albdruck", "Raub", "Spuk"],
  frieren: ["Starre", "Fessel", "Frost"], kampf: ["Kräftemessen", "Duell", "Ringkampf"], quelle: ["Pfad", "Spur", "Weg"] };

/* Schlüsselwörter pro Reich mit Preis (Werte-Punkte) */
const KW = {
  G: [["flink", 1], ["erstschlag", 1.5], ["durchbruch", 1], ["doppelschlag", 3]],
  F: [["fliegen", 1.5], ["unblockbar", 2], ["tarnung", 1], ["blitzauftritt", 0.5]],
  W: [["durchbruch", 1], ["netz", 0.5], ["waechter", 0.5], ["tarnung", 1]],
  L: [["fliegen", 1.5], ["waechter", 0.5], ["erstschlag", 1.5], ["lebensdurst", 1]],
  S: [["giftzahn", 1.5], ["fliegen", 1.5], ["lebensdurst", 1], ["flink", 1]]
};
/* Auslöser pro Reich: [Preis, Text, Daten] (n wird nach Kosten gewählt) */
function ausloeserFuer(r, n, R){
  const L = {
    G: [[1.5, `Wenn dieses Wesen ins Spiel kommt, fügt es einem beliebigen Ziel ${n} Schaden zu.`, { wann: "eintritt", ziel: "beliebig", wirkung: [{ op: "schaden", z: 0, n }] }, n],
        [1, `Wenn dieses Wesen stirbt, fügt es deinem Gegner ${n} Schaden zu.`, { wann: "stirbt", wirkung: [{ op: "schaden", z: "gegner", n }] }, n * 0.6],
        [1, `Immer wenn dieses Wesen angreift, erhält es +${n}/+0 bis zum Ende des Zuges.`, { wann: "angriff", wirkung: [{ op: "staerken", z: "selbst", p: n }] }, n * 0.6]],
    F: [[1.5, `Wenn dieses Wesen ins Spiel kommt, ziehe ${n === 1 ? "eine Karte" : n + " Karten"}.`, { wann: "eintritt", wirkung: [{ op: "ziehen", n }] }, n * 1.5],
        [1, "Wenn dieses Wesen ins Spiel kommt, tappe ein Wesen des Gegners. Es enttappt im nächsten Enttappschritt nicht.", { wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "frieren", z: 0 }] }, 1],
        [1, `Wenn dieses Wesen ins Spiel kommt, legt dein Gegner die obersten ${n * 2} Karten seines Decks in die Ablage.`, { wann: "eintritt", wirkung: [{ op: "muehle", z: "gegner", n: n * 2 }] }, n * 0.5]],
    W: [[1, `Wenn dieses Wesen ins Spiel kommt, lege ${n === 1 ? "eine +1/+1-Marke" : n + " +1/+1-Marken"} auf eines deiner Wesen.`, { wann: "eintritt", ziel: "wesen_eigen", wirkung: [{ op: "marken", z: 0, n }] }, n],
        [1.5, `Wenn dieses Wesen ins Spiel kommt, erzeuge ${n === 1 ? "einen 1/1 Pilzling-Spielstein" : n + " 1/1 Pilzling-Spielsteine"}.`, { wann: "eintritt", wirkung: [{ op: "stein", karte: "t_pilzling", n }] }, n * 1.5],
        [1, "Wenn dieses Wesen ins Spiel kommt, suche in deinem Deck eine Grund-Quelle und bringe sie getappt ins Spiel.", { wann: "eintritt", wirkung: [{ op: "quelle_suchen", n: 1 }] }, 1.2]],
    L: [[1, `Wenn dieses Wesen ins Spiel kommt, erhältst du ${n * 2} Lebenspunkte.`, { wann: "eintritt", wirkung: [{ op: "leben", n: n * 2 }] }, n * 0.8],
        [1.5, `Wenn dieses Wesen ins Spiel kommt, erzeuge ${n === 1 ? "einen 1/1 Lichtfunke-Spielstein" : n + " 1/1 Lichtfunke-Spielsteine"} mit Fliegen.`, { wann: "eintritt", wirkung: [{ op: "stein", karte: "t_lichtfunke", n }] }, n * 1.8],
        [1, `Zu Beginn deiner Versorgung erhältst du ${n} Lebenspunkt${n > 1 ? "e" : ""}.`, { wann: "versorgung", wirkung: [{ op: "leben", n }] }, n]],
    S: [[1.5, `Wenn dieses Wesen ins Spiel kommt, verliert dein Gegner ${n} Lebenspunkt${n > 1 ? "e" : ""} und du erhältst ${n}.`, { wann: "eintritt", wirkung: [{ op: "leben", z: "gegner", n: -n }, { op: "leben", n }] }, n * 1.2],
        [1, `Wenn dieses Wesen stirbt, wirft dein Gegner ${n === 1 ? "eine zufällige Karte" : n + " zufällige Karten"} ab.`, { wann: "stirbt", wirkung: [{ op: "abwerfen", z: "gegner", n }] }, n],
        [1, `Wenn dieses Wesen ins Spiel kommt, erhält ein Wesen des Gegners −${n}/−${n} bis zum Ende des Zuges.`, { wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "staerken", z: 0, p: -n, t: -n }] }, n * 1.3]]
  }[r];
  const a = L[Math.floor(R() * L.length)];
  return { text: a[1], data: a[2], preis: a[3] };
}

/* ---------- Zeichnung eines generierten Wesens ---------- */
function dekoration(r, R){
  return { G: () => flamme(30 + R() * 30, 118, 0.45) + flamme(150 + R() * 30, 118, 0.4) + funken(60 + R() * 80, 40 + R() * 20),
    F: () => welle(10 + R() * 30, 124, 50) + welle(120 + R() * 30, 128, 40) + P(`M${20 + R() * 40} 40 l6 6 m0 -6 l-6 6`, "none", "1.4"),
    W: () => pilz(30 + R() * 20, 124, 0.45, R() < 0.5 ? "#d4553f" : "#c9a57a") + (R() < 0.5 ? baum(170, 122, 0.45) : ""),
    L: () => strahlen(170, 26, 8, 14, 8) + C(170, 26, 6, "#f7d562") + P(`M${30 + R() * 30} 118 v-8 M${34 + R() * 30} 116 v-6`, "none", "1.4"),
    S: () => C(30 + R() * 20, 70 + R() * 30, 3.5, "#d9f0a8", "1.2") + C(160 + R() * 20, 60 + R() * 30, 3, "#d9f0a8", "1.2") }[r]();
}
function zeichneWesen(t, r, seed){
  return () => {
    const R = rng(seed), farbe = FARBE[r][Math.floor(R() * 4)], groesse = 0.95 + R() * 0.3;
    let motiv = "";
    if (t.art === "vier") motiv = vierbeiner(Object.assign({ x: 92 + R() * 14, y: 92 + R() * 8, s: groesse, farbe, spiegel: R() < 0.3,
      schwanzFarbe: r === "G" && R() < 0.4 ? "#f39a4a" : undefined }, t.plan, r === "G" && R() < 0.3 ? { schwanz: "flamme" } : {}, r === "G" && R() < 0.3 ? { muster: "glut" } : {}));
    else if (t.art === "vogel") motiv = vogel(Object.assign({ x: 96 + R() * 10, y: 72 + R() * 8, s: 1.1 + R() * 0.25, farbe, fluegelFarbe: FARBE[r][Math.floor(R() * 4)], brust: R() < 0.5 ? "#f3ead8" : undefined, spiegel: R() < 0.3 }, t.plan));
    else {
      const f = t.plan, haar = ["#3a2b20", "#c9a57a", "#8d6748", "#d2d0cb", "#1d1a17"][Math.floor(R() * 5)];
      if (f.riese) motiv = g(P("M-30 40 L-34 -10 Q-34 -40 0 -44 Q34 -40 34 -10 L30 40Z", farbe) + C(0, -56, 18, FARBE[r][(Math.floor(R() * 4))]) + auge(-6, -58, 3) + auge(8, -58, 3) + P("M-34 -20 q-20 20 -16 40 M34 -20 q22 16 20 38", "none", "6"), 100, 98, 0.95);
      else motiv = figur({ x: 92 + R() * 16, y: 88, s: 1, farbe, haar, hut: f.hut, hutFarbe: FARBE[r][Math.floor(R() * 4)], stab: f.stab, stabKopf: f.stab ? ({ G: flamme(30, -40, 0.35), F: spirale(30, -48, 7, "#9fd0e6"), W: P("M30 -40 q-10 -10 -6 -20 q8 4 6 20", "#86a85c"), L: strahlen(30, -46, 4, 9, 8) + C(30, -46, 4, "#f2c14e"), S: C(30, -46, 6, "#d9f0a8") }[r]) : null,
        schild: f.schild ? FARBE[r][Math.floor(R() * 4)] : null, hammer: f.hammer, glocke: f.glocke, umhang: f.umhang ? FARBE[r][Math.floor(R() * 4)] : null, bart: f.bart ? haar : null });
    }
    return motiv + dekoration(r, R);
  };
}
function zeichneZauber(art, r, seed){
  return () => {
    const R = rng(seed), x = 70 + R() * 60, y = 60 + R() * 20;
    const k = { G: "#f39a4a", F: "#9fd0e6", W: "#86a85c", L: "#f7d562", S: "#9c8ab8" }[r];
    switch (art){
      case "schaden": return r === "G" ? P(`M${x + 10} 18 L${x - 16} 70 H${x + 4} L${x - 22} 124 L${x + 32} 56 H${x + 10} L${x + 30} 18Z`, "#f7d562") + funken(40, 60) + funken(150, 100)
        : r === "S" ? g(P("M0 -50 L6 -10 H-6Z", "#c9c4bb") + P("M-14 -10 H14 V-5 H-14Z", "#3a3340"), x, y + 16, 1.2) : strahlen(x, y, 14, 40, 12) + C(x, y, 12, k);
      case "massen": return spirale(100, 66, 40 + R() * 8, k) + [40, 80, 120, 160].map(xx => r === "G" ? flamme(xx, 120, 0.5) : C(xx, 116, 4, k, "1.2")).join("");
      case "ziehen": return g(P("M-50 10 L0 0 L50 10 V40 L0 30 L-50 40Z", "#f7f2e4") + P("M0 0 V30", "none", "2") + P("M-40 14 l30 -6 M-40 22 l30 -6 M10 8 l30 6 M10 16 l30 6", "none", "1.4"), 100, 64, 1.2) + strahlen(100, 40, 34, 44, 10);
      case "zurueck": case "neutral": return spirale(x, y, 30 + R() * 10, k) + welle(30, 122, 60) + welle(120, 124, 50);
      case "staerken": case "marken": return strahlen(100, 70, 30, 52, 16) + C(100, 70, 22, k) + P("M100 56 v28 M86 70 h28", "none", "3");
      case "stein": return [[60, 70], [100, 56], [140, 74]].map(([a, b]) => r === "W" ? pilz(a, b + 40, 0.7) : strahlen(a, b, 6, 12, 8) + C(a, b, 7, k)).join("");
      case "leben": return P("M100 62 q-14 -18 -26 -6 q-8 10 26 34 q34 -24 26 -34 q-12 -12 -26 6Z", "#d4553f") + strahlen(100, 66, 36, 46, 12);
      case "zerstoeren": case "minus": return P("M40 40 Q100 10 160 40 L150 56 L140 44 L130 60 L120 46 L110 62 L100 48 L90 62 L80 46 L70 60 L60 44 L50 56Z", k) + C(100, 96, 8, "#d9f0a8");
      case "abwerfen": return P("M60 110 Q40 60 80 40 Q120 20 140 60 Q160 100 120 110Z", "#5e536d") + auge(90, 66, 4) + auge(118, 62, 4) + P("M86 88 q14 10 30 -2", "none", "2");
      case "frieren": return [[60, 60], [140, 54], [100, 96]].map(([a, b]) => g(P("M0 -20 V20 M-17 -10 L17 10 M-17 10 L17 -10", "none", "2.2"), a, b, 1)).join("");
      case "kampf": return vierbeiner({ x: 64, y: 96, s: 0.85, farbe: FARBE[r][0], ohren: "rund", schwanz: "kurz" }) + vierbeiner({ x: 140, y: 96, s: 0.85, farbe: "#8f8a84", ohren: "spitz", schwanz: "buschig", spiegel: true }) + P("M100 40 l-6 14 l10 -2 l-6 14", "#f7d562");
      case "quelle": return P("M0 90 H200", "none", "2") + P("M100 90 V40", "none", "3") + P("M100 60 q-18 -6 -22 -20 q16 0 22 14", "#86a85c") + P("M100 90 q-10 14 -24 20 M100 90 q10 14 24 20", "none", "2");
    }
    return C(100, 70, 20, k);
  };
}

/* ---------- Zauber nach Reich ---------- */
function zauberFuer(r, c, R){
  const n = Math.max(1, c);
  const T = {
    G: [["schaden", "spontan", { G: 1, N: c - 1 }, `Fügt einem beliebigen Ziel ${c + 1} Schaden zu.`, { ziel: "beliebig", wirkung: [{ op: "schaden", z: 0, n: c + 1 }] }],
        ["schaden", "ritual", { G: 1, N: c - 1 }, `Fügt einem Wesen ${c + 2} Schaden zu.`, { ziel: "wesen", wirkung: [{ op: "schaden", z: 0, n: c + 2 }] }],
        ["massen", "ritual", { G: 2, N: Math.max(0, c - 2) }, `Fügt jedem Wesen des Gegners ${Math.max(1, c - 2)} Schaden zu.`, { wirkung: [{ op: "schaden", z: "gegner_wesen", n: Math.max(1, c - 2) }] }],
        ["staerken", "spontan", { G: 1, N: c - 1 }, `Deine Wesen erhalten +${c}/+0 bis zum Ende des Zuges.`, { wirkung: [{ op: "staerken", z: "eigene_wesen", p: c }] }]],
    F: [["ziehen", "spontan", { F: 1, N: c - 1 }, `Ziehe ${n === 1 ? "eine Karte" : n + " Karten"}.`, { wirkung: [{ op: "ziehen", n }] }],
        ["zurueck", "spontan", { F: 1, N: c - 1 }, c >= 3 ? "Bringe ein Wesen auf die Hand seines Besitzers zurück. Ziehe eine Karte." : "Bringe ein Wesen auf die Hand seines Besitzers zurück.", { ziel: "wesen", wirkung: [{ op: "zurueck", z: 0 }].concat(c >= 3 ? [{ op: "ziehen", n: 1 }] : []) }],
        ["neutral", "spontan", { F: 2, N: Math.max(0, c - 2) }, c >= 4 ? "Neutralisiere einen Zauber. Ziehe eine Karte." : "Neutralisiere einen Zauber.", { ziel: "zauber", wirkung: [{ op: "neutralisieren" }].concat(c >= 4 ? [{ op: "ziehen", n: 1 }] : []) }],
        ["frieren", "spontan", { F: 1, N: c - 1 }, c >= 3 ? "Tappe alle Wesen des Gegners. Sie enttappen im nächsten Enttappschritt nicht." : "Tappe ein Wesen. Es enttappt im nächsten Enttappschritt nicht.", c >= 3 ? { wirkung: [{ op: "frieren", z: "gegner_wesen" }] } : { ziel: "wesen", wirkung: [{ op: "frieren", z: 0 }] }]],
    W: [["staerken", "spontan", { W: 1, N: c - 1 }, `Ein Wesen erhält +${c + 2}/+${c + 2} bis zum Ende des Zuges.`, { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: c + 2, t: c + 2 }] }],
        ["marken", "ritual", { W: 1, N: c - 1 }, `Lege ${c + 1} +1/+1-Marken auf eines deiner Wesen.`, { ziel: "wesen_eigen", wirkung: [{ op: "marken", z: 0, n: c + 1 }] }],
        ["kampf", "ritual", { W: 1, N: c - 1 }, c > 1 ? `Eines deiner Wesen erhält +${c - 1}/+${c - 1} bis zum Ende des Zuges und kämpft dann gegen ein Wesen des Gegners.` : "Eines deiner Wesen kämpft gegen ein Wesen des Gegners.", { ziel: ["wesen_eigen", "wesen_gegner"], wirkung: (c > 1 ? [{ op: "staerken", z: 0, p: c - 1, t: c - 1 }] : []).concat([{ op: "kampf" }]) }],
        ["stein", "ritual", { W: 1, N: c - 1 }, `Erzeuge ${c} 1/1 Pilzling-Spielsteine.`, { wirkung: [{ op: "stein", karte: "t_pilzling", n: c }] }],
        ["quelle", "ritual", { W: 1, N: Math.max(1, c - 1) }, `Suche in deinem Deck ${c >= 3 ? "zwei Grund-Quellen" : "eine Grund-Quelle"} und bringe sie getappt ins Spiel. Mische danach dein Deck.`, { wirkung: [{ op: "quelle_suchen", n: c >= 3 ? 2 : 1 }] }]],
    L: [["leben", "spontan", { L: 1, N: c - 1 }, `Du erhältst ${c * 3} Lebenspunkte.${c >= 2 ? " Ziehe eine Karte." : ""}`, { wirkung: [{ op: "leben", n: c * 3 }].concat(c >= 2 ? [{ op: "ziehen", n: 1 }] : []) }],
        ["zerstoeren", "spontan", { L: 1, N: Math.max(1, c - 1) }, "Verbanne ein angreifendes Wesen.", { ziel: "wesen_angreifend", wirkung: [{ op: "verbannen", z: 0 }] }],
        ["staerken", "spontan", { L: 1, N: c - 1 }, `Deine Wesen erhalten +${c}/+${c} bis zum Ende des Zuges.`, { wirkung: [{ op: "staerken", z: "eigene_wesen", p: c, t: c }] }],
        ["stein", "ritual", { L: 1, N: c }, `Erzeuge ${c} 1/1 Lichtfunke-Spielsteine mit Fliegen.`, { wirkung: [{ op: "stein", karte: "t_lichtfunke", n: c }] }]],
    S: [["zerstoeren", "spontan", { S: 1, N: Math.max(1, c) }, "Zerstöre ein Wesen.", { ziel: "wesen", wirkung: [{ op: "zerstoeren", z: 0 }] }],
        ["minus", "spontan", { S: 1, N: c - 1 }, `Ein Wesen erhält −${c + 1}/−${c + 1} bis zum Ende des Zuges.`, { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: -(c + 1), t: -(c + 1) }] }],
        ["abwerfen", "ritual", { S: 1, N: c - 1 }, `Dein Gegner wirft ${n === 1 ? "eine zufällige Karte" : n + " zufällige Karten"} ab.`, { wirkung: [{ op: "abwerfen", z: "gegner", n }] }],
        ["leben", "ritual", { S: 1, N: c - 1 }, `Dein Gegner verliert ${c + 1} Lebenspunkte und du erhältst ${c + 1} Lebenspunkte.`, { wirkung: [{ op: "leben", z: "gegner", n: -(c + 1) }, { op: "leben", n: c + 1 }] }]]
  }[r];
  return T[Math.floor(R() * T.length)];
}
const sauber = k => { const o = {}; for (const [f, n] of Object.entries(k)) if (n > 0) o[f] = n; return o; };

/* ---------- Generieren ---------- */
export function generieren(vorhanden){
  const K = {}, namen = new Set(Object.values(vorhanden).map(k => k.name));
  for (const set of SETS){
    const R = rng(set.nr * 7919), neu = set.nr >= 9;
    const TP = neu ? TIERE.concat(TIERE_NEU) : TIERE, FP = neu ? FIGUREN.concat(FIGUREN_NEU) : FIGUREN;
    let nr = 0;
    for (const r of REICHE){
      for (let i = 0; i < 28; i++){
        const sel = i < 13 ? "g" : i < 21 ? "u" : i < 26 ? "s" : "m";
        const id = `x${set.nr}_${r}${i}`, seed = set.nr * 100003 + nr++ * 97;
        const vs = neu ? VORSILBE[r].concat(VORSILBE_NEU[r]) : VORSILBE[r];
        if (i % 4 === 3){
          /* Zauber */
          const c = 1 + Math.floor(R() * 4);
          const [art, typ, kosten, text, daten] = zauberFuer(r, c, R);
          let name, versuch = 0;
          do { const zn = neu ? ZAUBER_NOMEN[art].concat(ZAUBER_NOMEN_NEU[art]) : ZAUBER_NOMEN[art]; name = vs[Math.floor(R() * vs.length)] + zn[Math.floor(R() * zn.length)].toLowerCase(); versuch++; } while (namen.has(name) && versuch < 20);
          if (namen.has(name)) name += " " + ["II", "III", "IV"][set.nr % 3];
          namen.add(name);
          K[id] = Object.assign({ id, name, typ, reich: r, kosten: sauber(kosten), sel, text, set: set.nr, zeichne: zeichneZauber(art, r, seed) }, daten);
          continue;
        }
        /* Wesen */
        const c = 1 + Math.floor(R() * (sel === "m" ? 3 : 6)) + (sel === "m" ? 3 : 0);
        const istTier = R() < 0.68;
        const figPool = FP.filter(x => c >= 4 || !["König", "Fürstin", "Riese", "Königin", "Riesin"].includes(x[0]));
        const tierPool = TP.filter(x => c >= 4 || !["drache", "greif", "phoenix", "loewe", "tiger"].includes(x[0]));
        const t = istTier ? tierPool[Math.floor(R() * tierPool.length)] : null, f = istTier ? null : figPool[Math.floor(R() * figPool.length)];
        let budget = c * 1.75 + 1.2 + { g: 0, u: 0.4, s: 0.8, m: 1.5 }[sel];
        const kw = [], pool = KW[r].filter(([k]) => !(k === "fliegen" && t && t[2] === "vier"));
        if (t && t[2] === "vogel" && !kw.includes("fliegen")){ kw.push("fliegen"); budget -= 1.5; }
        const anzahlKw = sel === "g" ? (R() < 0.5 ? 1 : 0) : sel === "u" ? 1 : sel === "s" ? 1 + (R() < 0.5 ? 1 : 0) : 2;
        for (let k = 0; k < anzahlKw && pool.length; k++){ const j = Math.floor(R() * pool.length), [kwn, p] = pool.splice(j, 1)[0]; if (kw.includes(kwn) || (kwn === "doppelschlag" && (c < 4 || kw.includes("erstschlag"))) || (kwn === "erstschlag" && kw.includes("doppelschlag"))) continue; kw.push(kwn); budget -= p; }
        let text = "", extra = {};
        if (sel !== "g" || R() < 0.3){
          const a = ausloeserFuer(r, Math.max(1, Math.min(3, Math.floor(c / 2))), R);
          text = a.text.replace("dieses Wesen", "dieses Wesen"); extra.ausloeser = [a.data]; budget -= a.preis;
        }
        budget = Math.max(2, Math.round(budget));
        const tKraft = r === "G" || r === "S" ? 0.6 : r === "W" ? 0.5 : 0.45;
        let kraft = Math.max(0, Math.round(budget * (tKraft + (R() - 0.5) * 0.25))), ausdauer = Math.max(1, budget - kraft);
        if (kw.includes("waechter") && kraft > ausdauer) [kraft, ausdauer] = [ausdauer, kraft];
        const farbig = c >= 4 && (sel === "s" || sel === "m") ? 2 : 1;
        let name, versuch = 0;
        do {
          name = istTier ? vs[Math.floor(R() * vs.length)] + t[1] : vs[Math.floor(R() * vs.length)] + f[0].toLowerCase();
          name = name.charAt(0).toUpperCase() + name.slice(1);
          versuch++;
        } while (namen.has(name) && versuch < 30);
        if (namen.has(name)) name = (sel === "m" ? "Alte " : "Junge ") + name;
        if (namen.has(name)) continue;
        namen.add(name);
        K[id] = Object.assign({ id, name, typ: "wesen", reich: r, kosten: sauber({ [r]: farbig, N: c - farbig }), kraft, ausdauer, sel, kw, text, set: set.nr,
          zeichne: zeichneWesen(istTier ? { art: t[2], plan: t[3] } : { art: "figur", plan: f[1] }, r, seed) }, extra);
      }
    }
  }
  return K;
}
