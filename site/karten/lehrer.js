/* Lehrer im Übemodus (Pipo 17.12.2026: «Bot mit Teacher-Funktion, er soll den Kindern helfen, das Spiel zu verstehen»).
   tipp(z) erklärt in einfachen Sätzen, wo man im Zug steht, was erlaubt ist und was ein guter nächster Schritt wäre. */
import { def, werte, moeglich, kannAngreifen, kannBlocken, SCHRITT_NAME, REICHE, KW_NAME, KW_TEXT, wertKosten, istWesen } from "./regeln.js";
import { botZug } from "./ki.js";

const ICH = 0;
const n = (z, id) => def(z.obj[id]).name;
const kostenText = k => {
  if (!k) return "nichts";
  const t = []; if (k.N) t.push(k.N + " beliebige");
  for (const f of Object.keys(REICHE)) if (k[f]) t.push(k[f] + " " + REICHE[f]);
  return t.join(" + ") || "nichts";
};
const SCHRITT_ERKL = {
  versorgung: "In der Versorgung lösen manche Karten etwas aus («zu Beginn deiner Versorgung …»).",
  ziehen: "Im Ziehschritt zieht der aktive Spieler eine Karte.",
  haupt1: "In der Hauptphase darfst du eine Quelle legen und Wesen, Rituale, Bänne und Geräte wirken.",
  kampfbeginn: "Der Kampf beginnt. Jetzt kann man noch Spontanzauber wirken, bevor angegriffen wird.",
  angreifer: "Die Angreifer sind gewählt. Getappte Wesen können später nicht blocken.",
  blocker: "Die Blocker stehen fest. Jetzt ist die letzte Chance für Tricks wie «+3/+3 bis zum Ende des Zuges».",
  erstschaden: "Wesen mit Erstschlag oder Doppelschlag haben schon zugeschlagen.",
  schaden: "Der Kampfschaden ist verteilt.",
  kampfende: "Der Kampf ist vorbei.",
  haupt2: "In der 2. Hauptphase darfst du nach dem Kampf noch Karten spielen (und eine Quelle, falls du noch keine gelegt hast).",
  ende: "Endschritt: Letzte Gelegenheit für Spontanzauber in diesem Zug."
};

export function tipp(z){
  if (z.ende) return { text: z.ende.sieger === ICH ? "Super gespielt! Du hast gewonnen." : "Diesmal hat der Bot gewonnen. Probier es nochmals, du lernst jedes Mal dazu!", ids: [] };
  const w = z.wahl;
  const vorschlag = (w && w.spieler === ICH) || z.prio === ICH ? botZug(z, ICH) : null;
  if (w && w.spieler !== ICH) return { text: "Der Bot überlegt …", ids: [] };
  if (w){
    if (w.art === "mulligan"){
      const q = z.spieler[ICH].hand.filter(id => def(z.obj[id]).typ === "quelle").length;
      return { text: `Das ist deine Starthand. Du hast ${q} Quelle${q === 1 ? "" : "n"}. Gut sind 2 bis 5 Quellen, damit du Kraft für deine Karten hast. ` +
        (vorschlag.mulligan ? "Tipp: Nimm einen Mulligan (neue Hand, dafür eine Karte weniger)." : "Tipp: Behalte diese Hand."), ids: [] };
    }
    if (w.art === "unterlegen") return { text: `Wähle ${w.n} Karte${w.n > 1 ? "n" : ""}, die unter dein Deck kommt. Am besten eine, die du nicht so bald brauchst.`, ids: vorschlag.ids || [] };
    if (w.art === "angriff"){
      const ids = vorschlag.ids || [];
      return { text: "Du darfst jetzt angreifen. Tippe die Wesen an, die angreifen sollen. Angreifer werden getappt (gedreht) und können im nächsten Zug des Gegners nicht blocken. " +
        (ids.length ? `Tipp: Greif mit ${ids.map(id => n(z, id)).join(", ")} an.` : "Tipp: Diesmal besser nicht angreifen, die Blocker des Gegners sind zu stark."), ids };
    }
    if (w.art === "block"){
      const b = vorschlag.block || {}, paare = Object.entries(b);
      const ein = Object.keys(z.kampf.angreifer).reduce((s, id) => s + Math.max(0, werte(z, id).kraft), 0);
      return { text: `Du wirst angegriffen (${ein} Schaden, wenn du nicht blockst). Tippe zuerst dein Wesen und dann den Angreifer, den es blocken soll. Wesen mit Fliegen kann man nur mit Fliegen oder Netz blocken. ` +
        (paare.length ? "Tipp: " + paare.map(([x, y]) => `${n(z, x)} blockt ${n(z, y)}`).join(", ") + "." : "Tipp: Nicht blocken, du würdest nur Wesen verlieren."), ids: paare.flat() };
    }
    if (w.art === "abwerfen") return { text: `Du hast mehr als 7 Karten. Wirf ${w.n} Karte${w.n > 1 ? "n" : ""} ab.`, ids: vorschlag.ids || [] };
    if (w.art === "opfern") return { text: "Du musst eines deiner Wesen opfern. Nimm das schwächste.", ids: [vorschlag.id] };
    if (w.art === "ausloeserziel") return { text: `${def({ karte: w.ausl.karte }).name} hat eine Fähigkeit ausgelöst. Wähle ein Ziel dafür.`, ids: vorschlag.ziele || [] };
  }
  if (z.prio !== ICH) return { text: z.aktiv === ICH ? "Der Bot darf reagieren …" : "Der Bot ist am Zug …", ids: [] };
  const s = z.schritt, mein = z.aktiv === ICH;
  let text = `${mein ? "Dein Zug" : "Zug des Bots"} · ${SCHRITT_NAME[s]}. `;
  if (z.kette.length){
    const top = z.kette[z.kette.length - 1];
    const nm = top.art === "zauber" ? n(z, top.id) : def({ karte: top.karte }).name;
    text += `Auf der Kette liegt ${nm}. Die Kette löst sich von oben nach unten auf, aber erst, wenn beide nacheinander «Weiter» drücken. Du kannst jetzt mit Spontanzaubern antworten. `;
  } else text += (SCHRITT_ERKL[s] || "") + " ";
  const opts = moeglich(z, ICH);
  if (!vorschlag || vorschlag.art === "passen"){
    text += opts.length ? "Tipp: Hier lohnt sich nichts. Drück «Weiter»." : "Du kannst gerade nichts spielen. Drück «Weiter».";
    return { text, ids: [] };
  }
  const o = z.obj[vorschlag.id], d = def(o);
  if (vorschlag.art === "spielen" && d.typ === "quelle") text += `Tipp: Lege ${d.name}. Pro Zug darfst du genau eine Quelle legen. Tippe eine Quelle an, um Kraft zu bekommen; das macht das Spiel beim Bezahlen für dich.`;
  else if (vorschlag.art === "spielen"){
    text += `Tipp: Spiele ${d.name} (kostet ${kostenText(d.kosten)}).`;
    if (d.typ === "wesen" && !(d.kw || []).includes("flink")) text += " Neue Wesen müssen eine Runde warten, bevor sie angreifen können.";
    if (vorschlag.ziele && vorschlag.ziele.length) text += " Ziel: " + vorschlag.ziele.map(t => typeof t === "number" ? (t === ICH ? "du" : "der Bot") : n(z, t)).join(", ") + ".";
    for (const k of d.kw || []) if (KW_TEXT[k]) { text += ` ${KW_NAME[k]}: ${KW_TEXT[k]}`; break; }
  } else text += `Tipp: Nutze die Fähigkeit von ${d.name}.`;
  return { text, ids: [vorschlag.id].concat((vorschlag.ziele || []).filter(t => typeof t === "string")) };
}

/* Kurze Erklärung, was der Bot gerade gemacht hat (für die Sprechblase) */
export function botErklaert(z, neue){
  const t = neue.filter(x => !x.startsWith("—")).slice(-3).join(" ");
  if (!t) return "";
  if (/greift an/.test(t)) return t + " Jetzt kannst du blocken.";
  if (/wirkt/.test(t) && z.kette.length) return t + " Du darfst darauf antworten, bevor es wirkt.";
  return t;
}
