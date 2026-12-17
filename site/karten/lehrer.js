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
      return { text: "Du darfst jetzt angreifen. Tippe die Wesen an, die angreifen sollen. Angreifer werden getappt (dunkel mit Pfeil) und können im nächsten Zug des Gegners nicht blocken. " +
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
  if (vorschlag.art === "spielen" && d.typ === "quelle") text += `Tipp: Lege ${d.name}. Pro Zug darfst du genau eine Quelle legen. Beim Bezahlen tappt das Spiel die passenden Quellen automatisch.`;
  else if (vorschlag.art === "spielen"){
    text += `Tipp: Spiele ${d.name} (kostet ${kostenText(d.kosten)}).`;
    if (d.typ === "wesen" && !(d.kw || []).includes("flink")) text += " Neue Wesen müssen eine Runde warten, bevor sie angreifen können.";
    if (vorschlag.ziele && vorschlag.ziele.length) text += " Ziel: " + vorschlag.ziele.map(t => typeof t === "number" ? (t === ICH ? "du" : "der Bot") : n(z, t)).join(", ") + ".";
    for (const k of d.kw || []) if (KW_TEXT[k]) { text += ` ${KW_NAME[k]}: ${KW_TEXT[k]}`; break; }
  } else text += `Tipp: Nutze die Fähigkeit von ${d.name}.`;
  return { text, ids: [vorschlag.id].concat((vorschlag.ziele || []).filter(t => typeof t === "string")) };
}

/* Kurze Erklärung, was der Bot gerade gemacht hat (für die Sprechblase) */
export function botErklaert(z, neue, einfach = false){
  const t = neue.filter(x => !x.startsWith("—")).slice(-3).join(" ");
  if (!t) return "";
  if (einfach) return t;
  if (/greift an/.test(t)) return t + " Jetzt kannst du blocken.";
  if (/wirkt/.test(t) && z.kette.length) return t + " Du darfst darauf antworten, bevor es wirkt.";
  return t;
}

/* Ganz einfache Tipps für Anfänger (Pipo 17.12.: «ich komme bei deinen Erklärungen nicht draus»):
   zuerst, was du jetzt tun sollst, in einem kurzen Satz. Höchstens ein kurzer Grund dazu. */
export function tippEinfach(z){
  if (z.ende) return { text: z.ende.sieger === ICH ? "Du hast gewonnen!" : "Diesmal hat der Bot gewonnen. Versuch es nochmals!", ids: [] };
  const w = z.wahl;
  if (w && w.spieler !== ICH) return { text: "Warte kurz. Der Bot überlegt.", ids: [] };
  const v = (w && w.spieler === ICH) || z.prio === ICH ? botZug(z, ICH) : null;
  if (w){
    if (w.art === "mulligan"){
      const q = z.spieler[ICH].hand.filter(id => def(z.obj[id]).typ === "quelle").length;
      return { text: `Du hast ${q} Quelle${q === 1 ? "" : "n"} auf der Hand. ` + (v.mulligan ? "Das ist nicht gut. Drück auf «Mulligan» für neue Karten." : "Das passt. Drück auf «Behalten»."), ids: [] };
    }
    if (w.art === "unterlegen") return { text: `Tippe ${w.n === 1 ? "1 Karte" : w.n + " Karten"} an. ${w.n === 1 ? "Sie kommt" : "Sie kommen"} unter dein Deck. Nimm eine, die du nicht brauchst.`, ids: v.ids || [] };
    if (w.art === "angriff"){
      const ids = v.ids || [];
      return ids.length ? { text: `Tippe ${ids.map(id => n(z, id)).join(" und ")} an. Dann drück auf «Angreifen».`, ids }
        : { text: "Greif diesmal nicht an. Der Gegner hat starke Blocker. Drück auf «Nicht angreifen».", ids: [] };
    }
    if (w.art === "block"){
      const paare = Object.entries(v.block || {});
      return paare.length ? { text: paare.map(([x, y]) => `Tippe zuerst ${n(z, x)} an, dann ${n(z, y)}.`).join(" ") + " So blockst du. Dann drück auf «Blocken».", ids: paare.flat() }
        : { text: "Blocke nicht. Du würdest dein Wesen verlieren. Drück auf «Nicht blocken».", ids: [] };
    }
    if (w.art === "abwerfen") return { text: `Du hast zu viele Karten. Tippe ${w.n === 1 ? "1 Karte" : w.n + " Karten"} an, die du weglegst.`, ids: v.ids || [] };
    if (w.art === "opfern") return { text: "Du musst ein Wesen weggeben. Tippe dein schwächstes an.", ids: [v.id] };
    if (w.art === "ausloeserziel") return { text: "Eine Karte will ein Ziel. Tippe das leuchtende Ziel an.", ids: v.ziele || [] };
  }
  if (z.prio !== ICH) return { text: "Warte kurz. Der Bot ist dran.", ids: [] };
  if (!v || v.art === "passen"){
    const mein = z.aktiv === ICH;
    if (z.kette.length) return { text: "Der Gegner hat etwas gespielt. Du kannst nichts dagegen tun. Drück auf «Auflösen».", ids: [] };
    if (mein && z.schritt === "haupt1") return { text: "Du hast alles gespielt, was geht. Drück auf «Weiter zum Kampf».", ids: [] };
    if (mein && z.schritt === "haupt2") return { text: "Dein Zug ist fertig. Drück auf «Zug beenden».", ids: [] };
    return { text: "Hier musst du nichts tun. Drück auf «Weiter».", ids: [] };
  }
  const d = def(z.obj[v.id]), ziele = (v.ziele || []).filter(t => typeof t === "string");
  if (v.art === "spielen" && d.typ === "quelle") return { text: `Tippe die Quelle ${d.name} an. So legst du sie hin. Sie gibt dir Kraft.`, ids: [v.id] };
  if (v.art === "spielen"){
    let t = `Tippe ${d.name} an. So spielst du die Karte.`;
    if (ziele.length) t += ` Danach tippst du ${ziele.map(x => n(z, x)).join(" und ")} an.`;
    else if ((v.ziele || []).some(x => typeof x === "number")) t += ` Danach tippst du auf ${v.ziele.includes(ICH) ? "deinen eigenen Namen" : "den Namen des Gegners"}.`;
    if (d.typ === "wesen" && !(d.kw || []).includes("flink")) t += " Das Wesen darf erst im nächsten Zug angreifen.";
    return { text: t, ids: [v.id].concat(ziele) };
  }
  return { text: `Tippe ${d.name} an. Die Karte kann etwas Besonderes.`, ids: [v.id].concat(ziele) };
}
