/* Alle Karten von «Fünf Reiche» – eigene Welt, eigene Namen, eigene Texte (Pipo 17.12.2026).
   Kosten: G = Glut, F = Flut, W = Wald, L = Licht, S = Schatten, N = beliebige Kraft.
   sel: g = gewöhnlich, s = selten, m = mythisch. Zeichnungen: bilder.js (gleiche id). */

import { generieren, SETS as GEN_SETS } from "./generator.js";
import { anreichern } from "./geschichten.js";
import { gefaehrtenHinzufuegen, GEFAEHRTEN_SET } from "./gefaehrten.js";
export const SETS = GEN_SETS.concat([GEFAEHRTEN_SET]);
const K = {};
const w = (id, name, reich, kosten, kraft, ausdauer, sel, kw, text, mehr = {}) =>
  K[id] = Object.assign({ id, name, typ: "wesen", reich, kosten, kraft, ausdauer, sel, kw, text }, mehr);
const z = (id, name, typ, reich, kosten, sel, text, mehr) => K[id] = Object.assign({ id, name, typ, reich, kosten, sel, text }, mehr);
const q = (id, name, gibt, mehr = {}) => K[id] = Object.assign({ id, name, typ: "quelle", reich: gibt.length === 1 ? gibt : null, kraft_gibt: gibt, sel: mehr.grund ? "g" : "s",
  text: mehr.getappt ? "Kommt getappt ins Spiel." : "" }, mehr);
const stein = (id, name, reich, kraft, ausdauer, kw = []) => K[id] = { id, name, typ: "wesen", reich, kosten: null, kraft, ausdauer, kw, text: "Spielstein", stein: true };

/* ---------- Quellen ---------- */
q("vulkan", "Vulkan", "G", { grund: true });
q("bergsee", "Bergsee", "F", { grund: true });
q("wald", "Wald", "W", { grund: true });
q("alpweide", "Alpweide", "L", { grund: true });
q("moor", "Moor", "S", { grund: true });
q("heissequelle", "Heisse Quelle", "GF", { getappt: true });
q("brandrodung", "Brandrodung", "GW", { getappt: true });
q("gletschersee", "Gletschersee", "FL", { getappt: true });
q("nebelwald", "Nebelwald", "WS", { getappt: true });
q("daemmerweide", "Dämmerweide", "LS", { getappt: true });

/* ---------- Spielsteine ---------- */
stein("t_pilzling", "Pilzling", "W", 1, 1);
stein("t_wolf", "Wolf", "W", 2, 2);
stein("t_lichtfunke", "Lichtfunke", "L", 1, 1, ["fliegen"]);
stein("t_irrlicht", "Irrlicht", "S", 1, 1);
stein("t_steinbock", "Steinbock", "L", 2, 2, ["waechter"]);

/* ---------- Glut ---------- */
w("funkenmaus", "Funkenmaus", "G", { G: 1 }, 1, 1, "g", ["flink"], "");
w("glutmarder", "Glutmarder", "G", { N: 1, G: 1 }, 2, 1, "g", ["flink"], "");
w("rauchfuchs", "Rauchfuchs", "G", { N: 1, G: 1 }, 3, 1, "g", [], "");
w("feuersalamander", "Feuersalamander", "G", { N: 1, G: 1 }, 2, 2, "u", [], "{G}: Dieses Wesen erhält +1/+0 bis zum Ende des Zuges.",
  { faehig: [{ kosten: { G: 1 }, wirkung: [{ op: "staerken", z: "selbst", p: 1 }] }] });
w("schlackenmauer", "Schlackenmauer", "G", { N: 1, G: 1 }, 0, 5, "g", ["verteidiger"], "");
w("schmiedegeselle", "Schmiedegeselle", "G", { N: 2, G: 1 }, 2, 2, "u", [], "Wenn dieses Wesen ins Spiel kommt, fügt es einem beliebigen Ziel 1 Schaden zu.",
  { ausloeser: [{ wann: "eintritt", ziel: "beliebig", wirkung: [{ op: "schaden", z: 0, n: 1 }] }] });
w("esseneule", "Esseneule", "G", { N: 2, G: 1 }, 2, 2, "g", ["fliegen"], "");
w("lavakroete", "Lavakröte", "G", { N: 2, G: 1 }, 3, 3, "g", [], "");
w("vulkanbock", "Vulkanbock", "G", { N: 3, G: 1 }, 4, 3, "u", ["durchbruch"], "");
w("funkenschmied", "Funkenschmied", "G", { N: 1, G: 1 }, 1, 3, "s", [], "Immer wenn du einen Spontanzauber oder ein Ritual wirkst, fügt der Funkenschmied deinem Gegner 1 Schaden zu.",
  { ausloeser: [{ wann: "zauber", wirkung: [{ op: "schaden", z: "gegner", n: 1 }] }] });
w("kraterdrache", "Kraterdrache", "G", { N: 4, G: 2 }, 5, 4, "s", ["fliegen"], "Wenn der Kraterdrache ins Spiel kommt, fügt er deinem Gegner 2 Schaden zu.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "schaden", z: "gegner", n: 2 }] }] });
w("ascheriese", "Ascheriese", "G", { N: 5, G: 1 }, 6, 6, "s", ["durchbruch"], "");
w("essenphoenix", "Phönix der Esse", "G", { N: 3, G: 2 }, 3, 2, "m", ["fliegen", "flink"], "Wenn der Phönix stirbt, kehrt er aus der Ablage auf deine Hand zurück.",
  { ausloeser: [{ wann: "stirbt", wirkung: [{ op: "selbst_zurueck" }] }] });
z("funkenschlag", "Funkenschlag", "spontan", "G", { G: 1 }, "g", "Funkenschlag fügt einem beliebigen Ziel 2 Schaden zu.", { ziel: "beliebig", wirkung: [{ op: "schaden", z: 0, n: 2 }] });
z("glutfaust", "Glutfaust", "spontan", "G", { N: 1, G: 1 }, "u", "Glutfaust fügt einem Wesen 3 Schaden zu.", { ziel: "wesen", wirkung: [{ op: "schaden", z: 0, n: 3 }] });
z("kampfrausch", "Kampfrausch", "spontan", "G", { G: 1 }, "g", "Ein Wesen erhält +3/+0 und Erstschlag bis zum Ende des Zuges.", { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: 3, kw: ["erstschlag"] }] });
z("aschenregen", "Aschenregen", "ritual", "G", { N: 1, G: 1 }, "g", "Aschenregen fügt jedem Wesen 1 Schaden zu.", { wirkung: [{ op: "schaden", z: "alle_wesen", n: 1 }] });
z("lavastrom", "Lavastrom", "ritual", "G", { N: 3, G: 1 }, "u", "Lavastrom fügt einem Wesen 5 Schaden zu.", { ziel: "wesen", wirkung: [{ op: "schaden", z: 0, n: 5 }] });
z("feuersturm", "Feuersturm", "ritual", "G", { N: 4, G: 2 }, "s", "Feuersturm fügt jedem Wesen und jedem Spieler 3 Schaden zu.", { wirkung: [{ op: "schaden", z: "alle_wesen", n: 3 }, { op: "schaden", z: "alle_spieler", n: 3 }] });

/* ---------- Flut ---------- */
w("sturmfalke", "Sturmfalke", "F", { F: 1 }, 1, 1, "g", ["fliegen"], "");
w("bachotter", "Bachotter", "F", { N: 1, F: 1 }, 1, 1, "g", [], "Wenn der Bachotter ins Spiel kommt, ziehe eine Karte.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "ziehen", n: 1 }] }] });
w("nebelgeist", "Nebelgeist", "F", { N: 1, F: 1 }, 2, 1, "u", ["unblockbar"], "");
w("nebelreiher", "Nebelreiher", "F", { N: 2, F: 1 }, 2, 2, "g", ["fliegen"], "");
w("eiskrabbe", "Eiskrabbe", "F", { N: 2, F: 1 }, 1, 4, "u", [], "Wenn die Eiskrabbe ins Spiel kommt, tappe ein Wesen des Gegners. Es enttappt im nächsten Enttappschritt nicht.",
  { ausloeser: [{ wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "frieren", z: 0 }] }] });
w("gezeitenschueler", "Gezeitenschüler", "F", { N: 1, F: 1 }, 1, 3, "u", [], "Immer wenn du einen Spontanzauber oder ein Ritual wirkst, erhält der Gezeitenschüler +1/+1 und Fliegen bis zum Ende des Zuges.",
  { ausloeser: [{ wann: "zauber", wirkung: [{ op: "staerken", z: "selbst", p: 1, t: 1, kw: ["fliegen"] }] }] });
w("seeschlange", "Seeschlange", "F", { N: 4, F: 1 }, 4, 5, "g", [], "");
w("seherin", "Seherin vom Bergsee", "F", { N: 3, F: 1 }, 1, 3, "s", [], "Zu Beginn deiner Versorgung ziehst du eine Karte.",
  { ausloeser: [{ wann: "versorgung", wirkung: [{ op: "ziehen", n: 1 }] }] });
w("wolkenwal", "Wolkenwal", "F", { N: 5, F: 1 }, 5, 5, "s", ["fliegen"], "");
w("tiefenwaechter", "Tiefenwächter", "F", { N: 4, F: 2 }, 5, 6, "m", ["tarnung"], "Wenn der Tiefenwächter ins Spiel kommt, bringe ein Wesen des Gegners auf die Hand seines Besitzers zurück.",
  { ausloeser: [{ wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "zurueck", z: 0 }] }] });
z("gegenstroemung", "Gegenströmung", "spontan", "F", { N: 1, F: 2 }, "u", "Neutralisiere einen Zauber.", { ziel: "zauber", wirkung: [{ op: "neutralisieren" }] });
z("ablenkung", "Ablenkung", "spontan", "F", { F: 1 }, "g", "Neutralisiere einen Zauber, der kein Wesen ist.", { ziel: "nichtwesenzauber", wirkung: [{ op: "neutralisieren" }] });
z("strudel", "Strudel", "spontan", "F", { N: 1, F: 1 }, "g", "Bringe ein Wesen auf die Hand seines Besitzers zurück.", { ziel: "wesen", wirkung: [{ op: "zurueck", z: 0 }] });
z("raureif", "Raureif", "spontan", "F", { N: 1, F: 1 }, "u", "Tappe ein Wesen. Es enttappt im nächsten Enttappschritt seines Beherrschers nicht. Ziehe eine Karte.",
  { ziel: "wesen", wirkung: [{ op: "frieren", z: 0 }, { op: "ziehen", n: 1 }] });
z("gedankenquelle", "Gedankenquelle", "spontan", "F", { N: 2, F: 1 }, "g", "Ziehe zwei Karten.", { wirkung: [{ op: "ziehen", n: 2 }] });
z("nebelschleier", "Nebelschleier", "spontan", "F", { F: 1 }, "g", "Eines deiner Wesen erhält Tarnung bis zum Ende des Zuges. Ziehe eine Karte.",
  { ziel: "wesen_eigen", wirkung: [{ op: "staerken", z: 0, kw: ["tarnung"] }, { op: "ziehen", n: 1 }] });
z("wissensdurst", "Wissensdurst", "ritual", "F", { N: 3, F: 1 }, "u", "Ziehe drei Karten.", { wirkung: [{ op: "ziehen", n: 3 }] });
z("flutwelle", "Flutwelle", "ritual", "F", { N: 4, F: 1 }, "s", "Bringe alle Wesen auf die Hand ihrer Besitzer zurück.", { wirkung: [{ op: "zurueck", z: "alle_wesen" }] });

/* ---------- Wald ---------- */
w("moosling", "Moosling", "W", { W: 1 }, 1, 1, "g", [], "{T}: Erzeuge {W}.", { kraft_gibt: "W" });
w("wildschwein", "Wildschwein", "W", { N: 1, W: 1 }, 3, 2, "g", ["durchbruch"], "");
w("netzspinne", "Netzspinne", "W", { N: 2, W: 1 }, 2, 3, "g", ["netz"], "");
w("rindenhirsch", "Rindenhirsch", "W", { N: 2, W: 1 }, 3, 3, "g", [], "");
w("borkenkaefer", "Borkenkäfer", "W", { N: 2, W: 1 }, 2, 2, "u", [], "Wenn der Borkenkäfer ins Spiel kommt, zerstöre einen Bann oder ein Gerät.",
  { ausloeser: [{ wann: "eintritt", ziel: "bann_geraet", wirkung: [{ op: "zerstoeren", z: 0 }] }] });
w("waldbaer", "Waldbär", "W", { N: 3, W: 1 }, 4, 4, "g", [], "");
w("wolfsmutter", "Wolfsmutter", "W", { N: 3, W: 1 }, 2, 2, "u", [], "Wenn die Wolfsmutter ins Spiel kommt, erzeuge einen 2/2 Wolf-Spielstein.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "stein", karte: "t_wolf", n: 1 }] }] });
w("grosserelch", "Grosser Elch", "W", { N: 4, W: 1 }, 5, 4, "u", ["waechter"], "");
w("waldhueterin", "Waldhüterin", "W", { N: 2, W: 1 }, 2, 3, "s", [], "Deine anderen Wesen erhalten +1/+1.", { statisch: [{ art: "herr", andere: true, p: 1, t: 1 }] });
w("uralterahorn", "Uralter Ahorn", "W", { N: 5, W: 2 }, 7, 7, "s", ["durchbruch"], "");
w("alpenkoloss", "Alpenkoloss", "W", { N: 4, W: 2 }, 6, 6, "m", ["durchbruch", "tarnung"], "");
z("riesenwuchs", "Riesenwuchs", "spontan", "W", { W: 1 }, "g", "Ein Wesen erhält +3/+3 bis zum Ende des Zuges.", { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: 3, t: 3 }] });
z("wurzelwuchs", "Wurzelwuchs", "ritual", "W", { N: 1, W: 1 }, "g", "Suche in deinem Deck eine Grund-Quelle und bringe sie getappt ins Spiel. Mische danach dein Deck.", { wirkung: [{ op: "quelle_suchen", n: 1 }] });
z("kraeftemessen", "Kräftemessen", "ritual", "W", { W: 1 }, "u", "Eines deiner Wesen kämpft gegen ein Wesen des Gegners (jedes fügt dem anderen Schaden in Höhe seiner Kraft zu).",
  { ziel: ["wesen_eigen", "wesen_gegner"], wirkung: [{ op: "kampf" }] });
z("pilzkreis", "Pilzkreis", "ritual", "W", { N: 2, W: 1 }, "g", "Erzeuge zwei 1/1 Pilzling-Spielsteine.", { wirkung: [{ op: "stein", karte: "t_pilzling", n: 2 }] });
z("dornenhaut", "Dornenhaut", "ritual", "W", { N: 1, W: 1 }, "u", "Lege zwei +1/+1-Marken auf ein Wesen.", { ziel: "wesen", wirkung: [{ op: "marken", z: 0, n: 2 }] });
z("wachsenderanke", "Wachsende Ranke", "bann", "W", { N: 1, W: 1 }, "g", "Bann für eines deiner Wesen. Das verzauberte Wesen erhält +2/+2 und Durchbruch.",
  { anlegen: "wesen_eigen", statisch: [{ art: "angelegt", p: 2, t: 2, kw: ["durchbruch"] }] });

/* ---------- Licht ---------- */
w("bergziege", "Bergziege", "L", { L: 1 }, 2, 1, "g", [], "");
w("murmeltier", "Murmeltier-Späher", "L", { L: 1 }, 1, 1, "g", [], "Wenn der Murmeltier-Späher ins Spiel kommt, erhältst du 2 Lebenspunkte.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "leben", n: 2 }] }] });
w("alpwaechter", "Alpwächter", "L", { N: 1, L: 1 }, 2, 2, "g", ["waechter"], "");
w("glockentraeger", "Glockenträger", "L", { N: 1, L: 1 }, 2, 1, "g", ["erstschlag"], "");
w("schildtraegerin", "Schildträgerin", "L", { N: 1, L: 1 }, 1, 4, "g", [], "");
w("sennenhund", "Sennenhund", "L", { N: 2, L: 1 }, 2, 3, "u", ["waechter"], "Wenn der Sennenhund ins Spiel kommt, erhältst du 2 Lebenspunkte.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "leben", n: 2 }] }] });
w("sonnenadler", "Sonnenadler", "L", { N: 3, L: 1 }, 3, 2, "u", ["fliegen"], "");
w("alpkoenigin", "Alpkönigin", "L", { N: 2, L: 2 }, 3, 3, "s", [], "Deine anderen Wesen erhalten +1/+1.", { statisch: [{ art: "herr", andere: true, p: 1, t: 1 }] });
w("himmelslaeuferin", "Himmelsläuferin", "L", { N: 3, L: 2 }, 4, 4, "s", ["fliegen", "waechter"], "");
w("saentiswaechterin", "Säntis-Wächterin", "L", { N: 3, L: 2 }, 4, 5, "m", ["fliegen", "lebensdurst"], "Wenn die Säntis-Wächterin ins Spiel kommt, erzeuge einen 2/2 Steinbock-Spielstein mit Wächter.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "stein", karte: "t_steinbock", n: 1 }] }] });
z("hellersegen", "Heller Segen", "spontan", "L", { L: 1 }, "g", "Ein Wesen erhält +2/+2 bis zum Ende des Zuges.", { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: 2, t: 2 }] });
z("bannstrahl", "Bannstrahl", "spontan", "L", { N: 2, L: 1 }, "u", "Verbanne ein angreifendes Wesen.", { ziel: "wesen_angreifend", wirkung: [{ op: "verbannen", z: 0 }] });
z("heilkraeuter", "Heilkräuter", "ritual", "L", { N: 1, L: 1 }, "g", "Du erhältst 4 Lebenspunkte. Ziehe eine Karte.", { wirkung: [{ op: "leben", n: 4 }, { op: "ziehen", n: 1 }] });
z("lichtgarde", "Lichtgarde", "ritual", "L", { N: 3, L: 1 }, "u", "Erzeuge zwei 1/1 Lichtfunke-Spielsteine mit Fliegen.", { wirkung: [{ op: "stein", karte: "t_lichtfunke", n: 2 }] });
z("sonnenwende", "Sonnenwende", "ritual", "L", { N: 3, L: 2 }, "s", "Zerstöre alle Wesen.", { wirkung: [{ op: "zerstoeren", z: "alle_wesen" }] });
z("sonnenbann", "Sonnenbann", "bann", "L", { N: 2, L: 1 }, "u", "Bann für ein Wesen des Gegners. Das verzauberte Wesen kann weder angreifen noch blocken.",
  { anlegen: "wesen_gegner", statisch: [{ art: "angelegt", kw: ["gefesselt"] }] });
z("lebensband", "Lebensband", "bann", "L", { L: 1 }, "g", "Bann für eines deiner Wesen. Das verzauberte Wesen erhält +1/+1 und Lebensdurst.",
  { anlegen: "wesen_eigen", statisch: [{ art: "angelegt", p: 1, t: 1, kw: ["lebensdurst"] }] });

/* ---------- Schatten ---------- */
w("moorratte", "Moorratte", "S", { S: 1 }, 2, 1, "g", [], "");
w("nachtkauz", "Nachtkauz", "S", { N: 1, S: 1 }, 1, 1, "g", ["fliegen", "giftzahn"], "");
w("sumpfnatter", "Sumpfnatter", "S", { N: 1, S: 1 }, 1, 2, "g", ["giftzahn"], "");
w("grabschleicher", "Grabschleicher", "S", { N: 1, S: 1 }, 2, 2, "g", [], "Wenn der Grabschleicher stirbt, verliert dein Gegner 2 Lebenspunkte.",
  { ausloeser: [{ wann: "stirbt", wirkung: [{ op: "leben", z: "gegner", n: -2 }] }] });
w("blutfledermaus", "Blutfledermaus", "S", { N: 2, S: 1 }, 2, 2, "u", ["fliegen", "lebensdurst"], "");
w("moorhexe", "Moorhexe", "S", { N: 2, S: 1 }, 2, 3, "u", [], "Wenn die Moorhexe ins Spiel kommt, verliert dein Gegner 2 Lebenspunkte und du erhältst 2 Lebenspunkte.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "leben", z: "gegner", n: -2 }, { op: "leben", n: 2 }] }] });
w("nachtmahr", "Nachtmahr", "S", { N: 3, S: 1 }, 4, 3, "u", ["flink"], "");
w("moorhirt", "Moorhirt", "S", { N: 3, S: 1 }, 2, 2, "s", [], "Immer wenn ein anderes deiner Wesen stirbt, erzeuge einen 1/1 Irrlicht-Spielstein.",
  { ausloeser: [{ wann: "eigenes_wesen_stirbt", wirkung: [{ op: "stein", karte: "t_irrlicht", n: 1 }] }] });
w("moorkoenig", "Moorkönig", "S", { N: 3, S: 2 }, 4, 4, "m", ["fliegen"], "Wenn der Moorkönig ins Spiel kommt, opfert dein Gegner ein Wesen.",
  { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "opfern_lassen" }] }] });
z("schattenbiss", "Schattenbiss", "spontan", "S", { N: 1, S: 1 }, "g", "Ein Wesen erhält −2/−2 bis zum Ende des Zuges.", { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: -2, t: -2 }] });
z("schwarzerdolch", "Schwarzer Dolch", "spontan", "S", { N: 2, S: 1 }, "u", "Zerstöre ein Wesen.", { ziel: "wesen", wirkung: [{ op: "zerstoeren", z: 0 }] });
z("albtraum", "Albtraum", "ritual", "S", { N: 1, S: 1 }, "g", "Dein Gegner wirft zwei zufällige Karten ab.", { wirkung: [{ op: "abwerfen", z: "gegner", n: 2 }] });
z("grabraub", "Grabraub", "ritual", "S", { N: 1, S: 1 }, "u", "Bringe das teuerste Wesen aus deiner Ablage auf deine Hand zurück.", { wirkung: [{ op: "ausgraben_staerkstes" }] });
z("tribut", "Tributforderung", "ritual", "S", { N: 1, S: 1 }, "u", "Dein Gegner opfert ein Wesen.", { wirkung: [{ op: "opfern_lassen" }] });
z("lebensraub", "Lebensraub", "ritual", "S", { N: 2, S: 1 }, "g", "Dein Gegner verliert 3 Lebenspunkte und du erhältst 3 Lebenspunkte.", { wirkung: [{ op: "leben", z: "gegner", n: -3 }, { op: "leben", n: 3 }] });
z("seuchenwind", "Seuchenwind", "ritual", "S", { N: 2, S: 2 }, "s", "Alle Wesen erhalten −2/−2 bis zum Ende des Zuges.", { wirkung: [{ op: "staerken", z: "alle_wesen", p: -2, t: -2 }] });

/* ---------- Farblos ---------- */
w("steinmaennli", "Steinmännli", null, { N: 3 }, 2, 3, "g", [], "");
z("wanderstab", "Wanderstab", "geraet", null, { N: 1 }, "g", "Das ausgerüstete Wesen erhält +1/+1. Ausrüsten {2}",
  { statisch: [{ art: "angelegt", p: 1, t: 1 }], faehig: [{ kosten: { N: 2 }, ausruesten: true, name: "Ausrüsten" }] });
z("kampfhorn", "Kampfhorn", "geraet", null, { N: 2 }, "u", "Das ausgerüstete Wesen erhält +2/+0 und Erstschlag. Ausrüsten {2}",
  { statisch: [{ art: "angelegt", p: 2, kw: ["erstschlag"] }], faehig: [{ kosten: { N: 2 }, ausruesten: true, name: "Ausrüsten" }] });
z("kristallprisma", "Kristallprisma", "geraet", null, { N: 3 }, "s", "{T}: Erzeuge eine Kraft einer beliebigen Farbe.", { kraft_gibt: "GFWLS" });
z("heiltrank", "Heiltrank", "geraet", null, { N: 1 }, "u", "{1}, {T}, opfere den Heiltrank: Du erhältst 4 Lebenspunkte.",
  { faehig: [{ kosten: { N: 1 }, drehen: true, opfern: true, wirkung: [{ op: "leben", n: 4 }] }] });


/* ===================== Erweiterung «Zweite Welle» (Pipo 17.12.2026: «deutlich mehr Karten») ===================== */
const E2 = [];
const w2 = (...a) => { const k = w(...a); k.set = 2; E2.push(k.id); return k; };
const z2 = (...a) => { const k = z(...a); k.set = 2; E2.push(k.id); return k; };
/* Glut */
w2("feuerdachs", "Feuerdachs", "G", { N: 2, G: 1 }, 3, 2, "u", [], "Wenn der Feuerdachs ins Spiel kommt, fügt er jedem Wesen des Gegners 1 Schaden zu.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "schaden", z: "gegner_wesen", n: 1 }] }] });
w2("glutwurm", "Glutwurm", "G", { G: 1 }, 2, 1, "g", ["durchbruch"], "");
w2("kohlenkaefer", "Kohlenkäfer", "G", { G: 1 }, 1, 2, "g", [], "{1}{G}: Der Kohlenkäfer erhält +2/+0 bis zum Ende des Zuges.", { faehig: [{ kosten: { N: 1, G: 1 }, wirkung: [{ op: "staerken", z: "selbst", p: 2 }] }] });
w2("funkenbote", "Funkenbote", "G", { G: 1 }, 1, 1, "g", [], "Wenn der Funkenbote stirbt, fügt er deinem Gegner 1 Schaden zu.", { ausloeser: [{ wann: "stirbt", wirkung: [{ op: "schaden", z: "gegner", n: 1 }] }] });
w2("glutwolf", "Glutwolf", "G", { N: 2, G: 1 }, 3, 2, "g", ["flink"], "");
w2("steinbrecher", "Steinbrecher", "G", { N: 2, G: 1 }, 4, 2, "u", [], "Wenn der Steinbrecher ins Spiel kommt, zerstöre einen Bann oder ein Gerät.", { ausloeser: [{ wann: "eintritt", ziel: "bann_geraet", wirkung: [{ op: "zerstoeren", z: 0 }] }] });
w2("magmariese", "Magmariese", "G", { N: 4, G: 1 }, 5, 3, "g", ["durchbruch"], "");
z2("brandpfeil", "Brandpfeil", "spontan", "G", { G: 1 }, "g", "Brandpfeil fügt einem Wesen mit Fliegen 4 Schaden zu.", { ziel: "wesen_flieger", wirkung: [{ op: "schaden", z: 0, n: 4 }] });
z2("wutschrei", "Wutschrei", "spontan", "G", { N: 1, G: 1 }, "g", "Deine Wesen erhalten +2/+0 bis zum Ende des Zuges.", { wirkung: [{ op: "staerken", z: "eigene_wesen", p: 2 }] });
z2("glutsturm", "Glutsturm", "ritual", "G", { N: 3, G: 2 }, "s", "Glutsturm fügt jedem Wesen des Gegners 2 Schaden zu.", { wirkung: [{ op: "schaden", z: "gegner_wesen", n: 2 }] });
z2("schmelzofen", "Schmelzofen", "geraet", "G", { N: 2, G: 1 }, "u", "{T}: Der Schmelzofen fügt deinem Gegner 1 Schaden zu.", { faehig: [{ drehen: true, wirkung: [{ op: "schaden", z: "gegner", n: 1 }] }] });
z2("glutkern", "Glutkern", "bann", "G", { N: 2, G: 2 }, "m", "Zu Beginn deiner Versorgung fügt der Glutkern deinem Gegner 2 Schaden zu.", { ausloeser: [{ wann: "versorgung", wirkung: [{ op: "schaden", z: "gegner", n: 2 }] }] });
/* Flut */
w2("bachforelle", "Bachforelle", "F", { F: 1 }, 1, 2, "g", ["unblockbar"], "");
w2("eisvogel", "Eisvogel", "F", { N: 1, F: 1 }, 2, 1, "g", ["fliegen"], "");
w2("libelle", "Bergsee-Libelle", "F", { N: 1, F: 1 }, 1, 2, "g", ["fliegen"], "Wenn die Libelle ins Spiel kommt, ziehe eine Karte.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "ziehen", n: 1 }] }] });
w2("nebelfrosch", "Nebelfrosch", "F", { F: 1 }, 1, 1, "g", [], "Wenn der Nebelfrosch ins Spiel kommt, tappe ein Wesen.", { ausloeser: [{ wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "drehen", z: 0 }] }] });
w2("gletschergeist", "Gletschergeist", "F", { N: 3, F: 1 }, 2, 4, "u", ["fliegen"], "");
w2("eisriese", "Eisriese", "F", { N: 5, F: 1 }, 4, 6, "g", [], "Wenn der Eisriese ins Spiel kommt, tappe ein Wesen des Gegners. Es enttappt im nächsten Enttappschritt nicht.", { ausloeser: [{ wann: "eintritt", ziel: "wesen_gegner", wirkung: [{ op: "frieren", z: 0 }] }] });
w2("gezeitenhueterin", "Gezeitenhüterin", "F", { N: 2, F: 2 }, 3, 4, "m", ["fliegen"], "Immer wenn du einen Spontanzauber oder ein Ritual wirkst, ziehe eine Karte.", { ausloeser: [{ wann: "zauber", wirkung: [{ op: "ziehen", n: 1 }] }] });
z2("vorahnung", "Vorahnung", "spontan", "F", { F: 1 }, "g", "Ziehe eine Karte. Dein Gegner legt die obersten 2 Karten seines Decks in die Ablage.", { wirkung: [{ op: "ziehen", n: 1 }, { op: "muehle", z: "gegner", n: 2 }] });
z2("tiefensog", "Tiefensog", "ritual", "F", { N: 2, F: 1 }, "u", "Dein Gegner legt die obersten 6 Karten seines Decks in die Ablage.", { wirkung: [{ op: "muehle", z: "gegner", n: 6 }] });
z2("wasserwand", "Wasserwand", "spontan", "F", { F: 1 }, "g", "Eines deiner Wesen erhält +0/+4 bis zum Ende des Zuges.", { ziel: "wesen_eigen", wirkung: [{ op: "staerken", z: 0, t: 4 }] });
z2("spiegelsee", "Spiegelsee", "spontan", "F", { N: 2, F: 2 }, "u", "Neutralisiere einen Zauber. Ziehe eine Karte.", { ziel: "zauber", wirkung: [{ op: "neutralisieren" }, { op: "ziehen", n: 1 }] });
z2("schneesturm", "Schneesturm", "ritual", "F", { N: 3, F: 1 }, "s", "Tappe alle Wesen des Gegners. Sie enttappen im nächsten Enttappschritt nicht.", { wirkung: [{ op: "frieren", z: "gegner_wesen" }] });
/* Wald */
w2("eichhoernchen", "Eichhörnchen", "W", { W: 1 }, 1, 1, "g", [], "Wenn das Eichhörnchen ins Spiel kommt, lege eine +1/+1-Marke auf eines deiner Wesen.", { ausloeser: [{ wann: "eintritt", ziel: "wesen_eigen", wirkung: [{ op: "marken", z: 0, n: 1 }] }] });
w2("dachs", "Dachs", "W", { N: 1, W: 1 }, 2, 3, "g", [], "");
w2("pilzsammler", "Pilzsammlerin", "W", { N: 2, W: 1 }, 2, 2, "g", [], "Wenn die Pilzsammlerin ins Spiel kommt, erzeuge einen 1/1 Pilzling-Spielstein.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "stein", karte: "t_pilzling", n: 1 }] }] });
w2("hornkaefer", "Hornkäfer", "W", { N: 2, W: 2 }, 4, 4, "u", ["waechter"], "");
w2("baumhirte", "Baumhirte", "W", { N: 3, W: 1 }, 3, 5, "u", ["netz", "waechter"], "");
w2("moosriese", "Moosriese", "W", { N: 4, W: 1 }, 5, 5, "g", [], "");
w2("keilerkoenig", "Keiler-König", "W", { N: 3, W: 2 }, 5, 4, "s", ["durchbruch"], "Deine anderen Wesen erhalten +1/+0 und Durchbruch.", { statisch: [{ art: "herr", andere: true, p: 1, kw: ["durchbruch"] }] });
w2("weltenbaum", "Weltenbaum", "W", { N: 4, W: 2 }, 0, 8, "m", ["verteidiger"], "{T}: Erzeuge eine Kraft beliebiger Farbe. Zu Beginn deiner Versorgung erhältst du 2 Lebenspunkte.", { kraft_gibt: "GFWLS", ausloeser: [{ wann: "versorgung", wirkung: [{ op: "leben", n: 2 }] }] });
z2("wildwuchs", "Wildwuchs", "ritual", "W", { N: 2, W: 1 }, "u", "Suche in deinem Deck zwei Grund-Quellen und bringe sie getappt ins Spiel. Mische danach dein Deck.", { wirkung: [{ op: "quelle_suchen", n: 2 }] });
z2("wurfnetz", "Wurfnetz", "spontan", "W", { W: 1 }, "g", "Zerstöre ein Wesen mit Fliegen.", { ziel: "wesen_flieger", wirkung: [{ op: "zerstoeren", z: 0 }] });
z2("waldlauf", "Waldlauf", "spontan", "W", { N: 1, W: 1 }, "g", "Deine Wesen erhalten +1/+1 und Durchbruch bis zum Ende des Zuges.", { wirkung: [{ op: "staerken", z: "eigene_wesen", p: 1, t: 1, kw: ["durchbruch"] }] });
z2("urkraft", "Urkraft", "ritual", "W", { N: 3, W: 1 }, "u", "Lege drei +1/+1-Marken auf eines deiner Wesen.", { ziel: "wesen_eigen", wirkung: [{ op: "marken", z: 0, n: 3 }] });
/* Licht */
w2("schneehase", "Schneehase", "L", { L: 1 }, 1, 2, "g", ["lebensdurst"], "");
w2("gaemse", "Gämse", "L", { N: 1, L: 1 }, 2, 2, "u", ["erstschlag"], "");
w2("alphornblaeser", "Alphornbläser", "L", { N: 1, L: 1 }, 1, 3, "u", [], "Deine anderen Wesen haben Wächter.", { statisch: [{ art: "herr", andere: true, kw: ["waechter"] }] });
w2("alphirtin", "Alphirtin", "L", { N: 2, L: 1 }, 2, 3, "g", [], "Zu Beginn deiner Versorgung erhältst du 1 Lebenspunkt.", { ausloeser: [{ wann: "versorgung", wirkung: [{ op: "leben", n: 1 }] }] });
w2("bergretterin", "Bergretterin", "L", { N: 3, L: 1 }, 2, 3, "u", [], "Wenn die Bergretterin ins Spiel kommt, bringe das teuerste Wesen aus deiner Ablage auf deine Hand zurück.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "ausgraben_staerkstes" }] }] });
w2("sonnenritter", "Sonnenritter", "L", { N: 3, L: 1 }, 3, 3, "u", ["erstschlag", "waechter"], "");
w2("morgensterngreif", "Morgenstern-Greif", "L", { N: 4, L: 2 }, 5, 5, "m", ["fliegen", "erstschlag", "lebensdurst"], "");
z2("sonnenschild", "Sonnenschild", "spontan", "L", { L: 1 }, "g", "Eines deiner Wesen wird unzerstörbar bis zum Ende des Zuges.", { ziel: "wesen_eigen", wirkung: [{ op: "staerken", z: 0, kw: ["unzerstoerbar"] }] });
z2("laeuterung", "Läuterung", "spontan", "L", { N: 1, L: 1 }, "g", "Zerstöre einen Bann oder ein Gerät.", { ziel: "bann_geraet", wirkung: [{ op: "zerstoeren", z: 0 }] });
z2("blendung", "Blendung", "spontan", "L", { L: 1 }, "g", "Tappe ein Wesen. Du erhältst 2 Lebenspunkte.", { ziel: "wesen", wirkung: [{ op: "drehen", z: 0 }, { op: "leben", n: 2 }] });
z2("morgenrot", "Morgenrot", "ritual", "L", { N: 2, L: 1 }, "u", "Lege eine +1/+1-Marke auf jedes deiner Wesen.", { wirkung: [{ op: "marken", z: "eigene_wesen", n: 1 }] });
z2("adlerhorst", "Adlerhorst", "ritual", "L", { N: 4, L: 1 }, "u", "Erzeuge drei 1/1 Lichtfunke-Spielsteine mit Fliegen.", { wirkung: [{ op: "stein", karte: "t_lichtfunke", n: 3 }] });
/* Schatten */
w2("fledermaus", "Fledermaus", "S", { S: 1 }, 1, 1, "g", ["fliegen"], "");
w2("sumpfkroete", "Sumpfkröte", "S", { N: 1, S: 1 }, 2, 2, "g", [], "Wenn die Sumpfkröte stirbt, wirft dein Gegner eine zufällige Karte ab.", { ausloeser: [{ wann: "stirbt", wirkung: [{ op: "abwerfen", z: "gegner", n: 1 }] }] });
w2("schattenkatze", "Schattenkatze", "S", { N: 1, S: 1 }, 2, 1, "u", ["unblockbar"], "");
w2("knochenwolf", "Knochenwolf", "S", { N: 2, S: 1 }, 3, 2, "g", [], "Wenn der Knochenwolf ins Spiel kommt, verliert dein Gegner 1 Lebenspunkt.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "leben", z: "gegner", n: -1 }] }] });
w2("nebelkraehe", "Nebelkrähe", "S", { N: 2, S: 1 }, 2, 2, "u", ["fliegen"], "Wenn die Nebelkrähe ins Spiel kommt, wirft dein Gegner eine zufällige Karte ab.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "abwerfen", z: "gegner", n: 1 }] }] });
w2("irrlichtmutter", "Irrlicht-Mutter", "S", { N: 2, S: 1 }, 1, 1, "g", [], "Wenn die Irrlicht-Mutter ins Spiel kommt, erzeuge zwei 1/1 Irrlicht-Spielsteine.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "stein", karte: "t_irrlicht", n: 2 }] }] });
w2("gruftwaechter", "Gruftwächter", "S", { N: 3, S: 1 }, 5, 4, "g", [], "Wenn der Gruftwächter ins Spiel kommt, verlierst du 2 Lebenspunkte.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "leben", n: -2 }] }] });
w2("schattenfuerstin", "Schattenfürstin", "S", { N: 3, S: 2 }, 4, 4, "m", ["fliegen", "giftzahn"], "Wenn die Schattenfürstin ins Spiel kommt, erhalten alle Wesen des Gegners −1/−1 bis zum Ende des Zuges.", { ausloeser: [{ wann: "eintritt", wirkung: [{ op: "staerken", z: "gegner_wesen", p: -1, t: -1 }] }] });
z2("nachtstich", "Nachtstich", "spontan", "S", { S: 1 }, "g", "Ein Wesen erhält −1/−1 bis zum Ende des Zuges. Du erhältst 1 Lebenspunkt.", { ziel: "wesen", wirkung: [{ op: "staerken", z: 0, p: -1, t: -1 }, { op: "leben", n: 1 }] });
z2("moorfluch", "Moorfluch", "ritual", "S", { N: 3, S: 1 }, "g", "Zerstöre ein Wesen. Dein Gegner verliert 2 Lebenspunkte.", { ziel: "wesen_gegner", wirkung: [{ op: "zerstoeren", z: 0 }, { op: "leben", z: "gegner", n: -2 }] });
z2("dunklerhandel", "Dunkler Handel", "ritual", "S", { N: 1, S: 1 }, "u", "Ziehe zwei Karten. Du verlierst 2 Lebenspunkte.", { wirkung: [{ op: "ziehen", n: 2 }, { op: "leben", n: -2 }] });
z2("grabesruf", "Grabesruf", "ritual", "S", { N: 3, S: 1 }, "s", "Bringe das teuerste Wesen aus deiner Ablage direkt ins Spiel.", { wirkung: [{ op: "ausgraben_staerkstes", aufsFeld: true }] });
/* Farblos */
w2("holzbaer", "Holzbär", null, { N: 4 }, 3, 3, "g", ["waechter"], "");
z2("gleitschirm", "Gleitschirm", "geraet", null, { N: 2 }, "u", "Das ausgerüstete Wesen erhält +1/+0 und Fliegen. Ausrüsten {2}",
  { statisch: [{ art: "angelegt", p: 1, kw: ["fliegen"] }], faehig: [{ kosten: { N: 2 }, ausruesten: true, name: "Ausrüsten" }] });
z2("taschenmesser", "Taschenmesser", "geraet", null, { N: 1 }, "g", "Das ausgerüstete Wesen erhält +1/+0 und Erstschlag. Ausrüsten {1}",
  { statisch: [{ art: "angelegt", p: 1, kw: ["erstschlag"] }], faehig: [{ kosten: { N: 1 }, ausruesten: true, name: "Ausrüsten" }] });
z2("kuhglocke", "Kuhglocke", "geraet", null, { N: 2 }, "u", "Deine Wesen erhalten +0/+1.", { statisch: [{ art: "herr", t: 1 }] });
z2("wegweiser", "Wegweiser", "geraet", null, { N: 2 }, "u", "{2}, {T}: Ziehe eine Karte.", { faehig: [{ kosten: { N: 2 }, drehen: true, wirkung: [{ op: "ziehen", n: 1 }] }] });
export const ERWEITERUNG = E2;

/* Generierte Erweiterungen (Sets 3–8), siehe generator.js */
Object.assign(K, generieren(K));
/* Geschichten, Steckbriefe, Fähigkeiten für leere Wesen (Pipo 17.12.) */
gefaehrtenHinzufuegen(K);
anreichern(K, SETS);
export const KARTEN = K;
export const SAMMEL = Object.values(K).filter(k => !k.stein);

/* Startdecks (je 2 Reiche, 24 Quellen + 36 Karten). Das Grunddeck bekommt man geschenkt. */
const mache = (quellen, karten) => { const d = []; for (const [k, n] of Object.entries(quellen)) for (let i = 0; i < n; i++) d.push(k);
  for (const [k, n] of Object.entries(karten)) for (let i = 0; i < n; i++) d.push(k); return d; };
export const STARTDECKS = {
  glutwald: { name: "Glut & Wald", farben: "GW", karten: mache({ vulkan: 12, wald: 12 }, {
    funkenmaus: 2, glutmarder: 3, wildschwein: 3, moosling: 2, feuersalamander: 2, rindenhirsch: 3, lavakroete: 2, netzspinne: 2,
    vulkanbock: 2, waldbaer: 2, wolfsmutter: 1, grosserelch: 1, funkenschlag: 3, glutfaust: 2, riesenwuchs: 2, kraeftemessen: 2, lavastrom: 1, wurzelwuchs: 1 }) },
  flutlicht: { name: "Flut & Licht", farben: "FL", karten: mache({ bergsee: 12, alpweide: 12 }, {
    sturmfalke: 2, bergziege: 2, murmeltier: 2, alpwaechter: 3, bachotter: 2, glockentraeger: 2, nebelreiher: 3, sennenhund: 2, eiskrabbe: 2,
    sonnenadler: 3, seeschlange: 1, gegenstroemung: 2, strudel: 2, hellersegen: 2, bannstrahl: 2, gedankenquelle: 1, sonnenbann: 2, lichtgarde: 1 }) },
  schattenglut: { name: "Schatten & Glut", farben: "SG", karten: mache({ moor: 12, vulkan: 12 }, {
    moorratte: 2, funkenmaus: 2, sumpfnatter: 2, grabschleicher: 3, rauchfuchs: 2, nachtkauz: 2, esseneule: 2, moorhexe: 2, blutfledermaus: 2,
    schmiedegeselle: 2, nachtmahr: 2, vulkanbock: 1, schattenbiss: 2, funkenschlag: 2, schwarzerdolch: 2, glutfaust: 2, tribut: 1, lebensraub: 1, albtraum: 2 }) },
  waldlicht: { name: "Wald & Licht", farben: "WL", karten: mache({ wald: 12, alpweide: 12 }, {
    moosling: 2, bergziege: 2, murmeltier: 2, alpwaechter: 2, wildschwein: 2, schildtraegerin: 2, rindenhirsch: 3, netzspinne: 2, sennenhund: 2,
    waldbaer: 3, sonnenadler: 2, grosserelch: 2, riesenwuchs: 2, hellersegen: 2, dornenhaut: 2, wachsenderanke: 2, lebensband: 2 }) },
  flutschatten: { name: "Flut & Schatten", farben: "FS", karten: mache({ bergsee: 12, moor: 12 }, {
    sturmfalke: 2, moorratte: 2, nebelgeist: 3, bachotter: 2, nachtkauz: 2, sumpfnatter: 2, nebelreiher: 2, blutfledermaus: 2, moorhexe: 2,
    eiskrabbe: 2, seeschlange: 2, strudel: 2, schattenbiss: 2, schwarzerdolch: 2, gegenstroemung: 2, gedankenquelle: 2, grabraub: 1, tribut: 2 }) }
};
