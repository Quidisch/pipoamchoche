/* Gefährten (Pipo 18.12.2026: «Kollegen auf dem Spielfeld, die helfen»).
   Eigene Kartenart von «Fünf Reiche»: Ein Gefährte bleibt im Spiel und hat Treuepunkte.
   Einmal pro Zug (in deiner Hauptphase, wenn die Kette leer ist) nutzt er eine seiner Fähigkeiten:
   «+1» bringt Treue, «−2» kostet Treue. Schaden an einem Gefährten nimmt ihm Treue, bei 0 geht er in die Ablage.
   Wesen des Gegners können einen Gefährten angreifen. Namen, Texte und Zeichnungen sind eigene. */
import { BAU } from "./bilder.js";
const { P, C, g, figur, strahlen, flamme, funken, welle, spirale, pilz, baum } = BAU;

const FARBE = { G: ["#c9643a", "#f39a4a"], F: ["#4f8aa8", "#9fd0e6"], W: ["#6d9a5a", "#86a85c"], L: ["#c99a4a", "#f7d562"], S: ["#5e536d", "#9c8ab8"] };
const STAB = { G: flamme(30, -40, 0.35), F: spirale(30, -48, 7, "#9fd0e6"), W: P("M30 -40 q-10 -10 -6 -20 q8 4 6 20Z", "#86a85c"),
  L: strahlen(30, -46, 4, 9, 8) + C(30, -46, 4, "#f7d562"), S: C(30, -46, 5, "#d9f0a8", "1.4") };
const DEKO = { G: () => flamme(30, 118, 0.45) + flamme(170, 118, 0.4) + funken(150, 40), F: () => welle(10, 124, 50) + welle(130, 126, 50),
  W: () => pilz(36, 124, 0.45, "#d4553f") + baum(170, 122, 0.45), L: () => strahlen(168, 28, 8, 14, 8) + C(168, 28, 6, "#f7d562"),
  S: () => C(36, 70, 3.5, "#d9f0a8", "1.2") + C(166, 62, 3, "#d9f0a8", "1.2") };

function zeichne(r, f){
  return () => {
    const [a, b] = FARBE[r];
    /* Leuchtkreis hinter dem Gefährten: so erkennt man sie sofort */
    return C(100, 72, 46, b + "55", "0") + strahlen(100, 72, 48, 58, 18) + DEKO[r]() +
      figur(Object.assign({ x: 100, y: 90, s: 1.05, farbe: a, haar: "#3a2b20", hutFarbe: b }, f, { stabKopf: f.stab ? STAB[r] : null, umhang: f.umhang ? b : null, schild: f.schild ? b : null, bart: f.bart ? (f.haar || "#3a2b20") : null }));
  };
}

const LISTE = [
  /* Glut */
  { id: "gf_fina", name: "Funken-Fina", reich: "G", kosten: { N: 2, G: 1 }, sel: "s", treue: 3, bild: { hut: "spitz", stab: true, umhang: true, haar: "#c94a3a" },
    gs: "Funken-Fina hat als Kind im Vulkan Glühwürmchen gezählt. Heute zählt sie die Funken, bevor sie sie loslässt.",
    faehig: [{ treue: 1, text: "Fina fügt deinem Gegner 1 Schaden zu.", wirkung: [{ op: "schaden", z: "gegner", n: 1 }] },
      { treue: -2, text: "Fina fügt einem beliebigen Ziel 3 Schaden zu.", ziel: "beliebig", wirkung: [{ op: "schaden", z: 0, n: 3 }] },
      { treue: -6, text: "Fina fügt jedem Wesen des Gegners 4 Schaden zu.", wirkung: [{ op: "schaden", z: "gegner_wesen", n: 4 }] }] },
  { id: "gf_koebi", name: "Kohlen-Köbi", reich: "G", kosten: { N: 3, G: 1 }, sel: "m", treue: 4, bild: { hammer: true, bart: true, haar: "#1d1a17" },
    gs: "Kohlen-Köbi schmiedet in der Nacht, damit die Funklinge am Morgen warme Füsse haben.",
    faehig: [{ treue: 1, text: "Deine Wesen erhalten +1/+0 und Flink bis zum Ende des Zuges.", wirkung: [{ op: "staerken", z: "eigene_wesen", p: 1, kw: ["flink"] }] },
      { treue: -2, text: "Erzeuge zwei 1/1 Funkling-Spielsteine mit Flink.", wirkung: [{ op: "stein", karte: "t_funkling", n: 2 }] },
      { treue: -7, text: "Köbi fügt deinem Gegner 6 Schaden zu.", wirkung: [{ op: "schaden", z: "gegner", n: 6 }] }] },
  /* Flut */
  { id: "gf_nora", name: "Nebel-Nora", reich: "F", kosten: { N: 2, F: 1 }, sel: "s", treue: 3, bild: { hut: "kapuze", umhang: true, haar: "#d2d0cb" },
    gs: "Nebel-Nora wohnt dort, wo der Bergsee in den Nebel übergeht. Sie weiss immer, was hinter der nächsten Kurve kommt.",
    faehig: [{ treue: 1, text: "Ziehe eine Karte.", wirkung: [{ op: "ziehen", n: 1 }] },
      { treue: -2, text: "Bringe ein Wesen auf die Hand seines Besitzers zurück.", ziel: "wesen", wirkung: [{ op: "zurueck", z: 0 }] },
      { treue: -7, text: "Ziehe vier Karten.", wirkung: [{ op: "ziehen", n: 4 }] }] },
  { id: "gf_eli", name: "Eis-Eli", reich: "F", kosten: { N: 3, F: 1 }, sel: "m", treue: 4, bild: { hut: "krone", stab: true, umhang: true, haar: "#f3ead8" },
    gs: "Eis-Eli hat den Gletscher gefragt, ob er mit ihr spielt. Seither friert alles, worauf sie zeigt.",
    faehig: [{ treue: 1, text: "Tappe ein Wesen des Gegners. Es enttappt im nächsten Enttappschritt nicht.", ziel: "wesen_gegner", wirkung: [{ op: "frieren", z: 0 }] },
      { treue: -3, text: "Tappe alle Wesen des Gegners. Sie enttappen im nächsten Enttappschritt nicht.", wirkung: [{ op: "frieren", z: "gegner_wesen" }] },
      { treue: -8, text: "Ziehe drei Karten. Dein Gegner legt die obersten 10 Karten seines Decks in die Ablage.", wirkung: [{ op: "ziehen", n: 3 }, { op: "muehle", z: "gegner", n: 10 }] }] },
  /* Wald */
  { id: "gf_mira", name: "Moos-Mira", reich: "W", kosten: { N: 2, W: 1 }, sel: "s", treue: 3, bild: { hut: "zipfel", stab: true, haar: "#8d6748" },
    gs: "Moos-Mira pflanzt jeden Morgen einen Pilz. Manche davon stehen auf und laufen mit ihr mit.",
    faehig: [{ treue: 1, text: "Erzeuge einen 1/1 Pilzling-Spielstein.", wirkung: [{ op: "stein", karte: "t_pilzling", n: 1 }] },
      { treue: -1, text: "Lege zwei +1/+1-Marken auf eines deiner Wesen.", ziel: "wesen_eigen", wirkung: [{ op: "marken", z: 0, n: 2 }] },
      { treue: -6, text: "Deine Wesen erhalten +3/+3 und Durchbruch bis zum Ende des Zuges.", wirkung: [{ op: "staerken", z: "eigene_wesen", p: 3, t: 3, kw: ["durchbruch"] }] }] },
  { id: "gf_ruedi", name: "Wurzel-Ruedi", reich: "W", kosten: { N: 3, W: 1 }, sel: "m", treue: 4, bild: { hut: "zipfel", stab: true, bart: true, haar: "#c9a57a" },
    gs: "Wurzel-Ruedi ist so alt wie die älteste Tanne. Die Wölfe im Wald hören nur auf ihn.",
    faehig: [{ treue: 1, text: "Suche in deinem Deck eine Grund-Quelle und bringe sie getappt ins Spiel.", wirkung: [{ op: "quelle_suchen", n: 1 }] },
      { treue: -2, text: "Erzeuge zwei 2/2 Wolf-Spielsteine.", wirkung: [{ op: "stein", karte: "t_wolf", n: 2 }] },
      { treue: -7, text: "Lege drei +1/+1-Marken auf jedes deiner Wesen.", wirkung: [{ op: "marken", z: "eigene_wesen", n: 3 }] }] },
  /* Licht */
  { id: "gf_selina", name: "Sonnen-Selina", reich: "L", kosten: { N: 2, L: 1 }, sel: "s", treue: 4, bild: { hut: "krone", umhang: true, haar: "#f2c14e" },
    gs: "Sonnen-Selina steht jeden Tag als Erste auf dem Gipfel. Wer sie grüsst, dem wird es warm ums Herz.",
    faehig: [{ treue: 1, text: "Du erhältst 3 Lebenspunkte.", wirkung: [{ op: "leben", n: 3 }] },
      { treue: -2, text: "Erzeuge zwei 1/1 Lichtfunke-Spielsteine mit Fliegen.", wirkung: [{ op: "stein", karte: "t_lichtfunke", n: 2 }] },
      { treue: -6, text: "Du erhältst 10 Lebenspunkte. Ziehe zwei Karten.", wirkung: [{ op: "leben", n: 10 }, { op: "ziehen", n: 2 }] }] },
  { id: "gf_gion", name: "Gipfel-Gion", reich: "L", kosten: { N: 3, L: 1 }, sel: "m", treue: 4, bild: { hut: "helm", schild: true, stab: true, haar: "#3a2b20" },
    gs: "Gipfel-Gion bewacht den Pass seit hundert Wintern. Die Steinböcke nennen ihn «Onkel».",
    faehig: [{ treue: 1, text: "Erzeuge einen 2/2 Steinbock-Spielstein mit Wächter.", wirkung: [{ op: "stein", karte: "t_steinbock", n: 1 }] },
      { treue: -3, text: "Verbanne ein Wesen des Gegners.", ziel: "wesen_gegner", wirkung: [{ op: "verbannen", z: 0 }] },
      { treue: -8, text: "Lege zwei +1/+1-Marken auf jedes deiner Wesen.", wirkung: [{ op: "marken", z: "eigene_wesen", n: 2 }] }] },
  /* Schatten */
  { id: "gf_mona", name: "Moor-Mona", reich: "S", kosten: { N: 2, S: 1 }, sel: "s", treue: 3, bild: { hut: "spitz", stab: true, umhang: true, haar: "#1d1a17" },
    gs: "Moor-Mona kocht ihre Suppe aus Nebel und Mondlicht. Wer davon kostet, wird ganz still.",
    faehig: [{ treue: 1, text: "Dein Gegner verliert 1 Lebenspunkt und du erhältst 1.", wirkung: [{ op: "leben", z: "gegner", n: -1 }, { op: "leben", n: 1 }] },
      { treue: -3, text: "Zerstöre ein Wesen.", ziel: "wesen", wirkung: [{ op: "zerstoeren", z: 0 }] },
      { treue: -6, text: "Dein Gegner wirft drei zufällige Karten ab und verliert 3 Lebenspunkte.", wirkung: [{ op: "abwerfen", z: "gegner", n: 3 }, { op: "leben", z: "gegner", n: -3 }] }] },
  { id: "gf_rolf", name: "Raben-Rolf", reich: "S", kosten: { N: 3, S: 1 }, sel: "m", treue: 5, bild: { hut: "kapuze", stab: true, bart: true, umhang: true, haar: "#5e536d" },
    gs: "Raben-Rolf spricht mit den Raben der Gruft. Sie erzählen ihm, wer gestern gefallen ist, und er holt sie zurück.",
    faehig: [{ treue: 1, text: "Erzeuge einen 1/1 Irrlicht-Spielstein.", wirkung: [{ op: "stein", karte: "t_irrlicht", n: 1 }] },
      { treue: -2, text: "Nimm das stärkste Wesen aus deiner Ablage auf die Hand.", wirkung: [{ op: "ausgraben_staerkstes" }] },
      { treue: -7, text: "Bringe das stärkste Wesen aus deiner Ablage ins Spiel. Dein Gegner opfert ein Wesen.", wirkung: [{ op: "ausgraben_staerkstes", aufsFeld: true }, { op: "opfern_lassen" }] }] }
];

export const treueText = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);

export function gefaehrtenHinzufuegen(K){
  K.t_funkling = { id: "t_funkling", name: "Funkling", typ: "wesen", reich: "G", kosten: null, kraft: 1, ausdauer: 1, kw: ["flink"], text: "Spielstein", stein: true };
  for (const x of LISTE){
    K[x.id] = { id: x.id, name: x.name, typ: "gefaehrte", reich: x.reich, kosten: x.kosten, sel: x.sel, treue: x.treue, set: 31, gsFest: x.gs,
      text: x.faehig.map(f => `${treueText(f.treue)}: ${f.text}`).join(" "),
      faehig: x.faehig.map(f => Object.assign({ name: treueText(f.treue) }, f)), zeichne: zeichne(x.reich, x.bild) };
  }
  return K;
}
export const GEFAEHRTEN_SET = { nr: 31, name: "Gefährten" };
