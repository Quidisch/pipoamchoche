/* Klassenhof Sonnweid: viele tausend verschiedene Lernaufgaben für die Arbeiten im Dorf.
   Pipo 18.12.2026: «ich will, dass du tausende verschiedene Mathe- und Deutsch-Übungen im Hintergrund hast».
   5. Klasse, Schweizer Schreibweise (immer ss), keine Emojis, kein Weihnachtsthema.
   window.HofUebungen.mathe() / .deutsch() → { thema, frage, opts?, richtig, loesung }
   Ohne opts: Eingabe, prüfen mit HofUebungen.pruefen(eingabe, richtig). */
(function(){
  "use strict";
  const z = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const zuf = l => l[Math.floor(Math.random() * l.length)];
  const misch = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const tz = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'");   /* 12'345 */
  const fr = rp => (rp / 100).toFixed(2);
  const auswahl = (richtig, falsch, n = 3) => misch([richtig, ...misch([...new Set(falsch.filter(f => f !== richtig))]).slice(0, n - 1)]);
  const E = (thema, frage, richtig, loesung, opts) => ({ thema, frage, richtig: String(richtig), loesung: loesung || `${frage.replace(/ = \?$/, "")} = ${richtig}`, opts });

  /* ================= Mathe ================= */
  const M = {
    einmaleins(){ const a = z(2, 12), b = z(2, 10); return E("Einmaleins", `${a} · ${b} = ?`, a * b); },
    einmaleinsLuecke(){ const a = z(2, 10), b = z(2, 12); return E("Einmaleins", `${a} · ? = ${a * b}`, b, `${a} · ${b} = ${a * b}`); },
    teilen(){ const a = z(2, 12), b = z(2, 12); return E("Teilen", `${a * b} : ${a} = ?`, b); },
    teilenGross(){ const a = z(2, 9), b = z(12, 120); return E("Teilen", `${tz(a * b)} : ${a} = ?`, b); },
    plus(){ const a = z(120, 8800), b = z(15, 9999 - a); return E("Plus", `${tz(a)} + ${tz(b)} = ?`, a + b, `${tz(a)} + ${tz(b)} = ${tz(a + b)}`); },
    minus(){ const a = z(300, 9999), b = z(15, a - 10); return E("Minus", `${tz(a)} − ${tz(b)} = ?`, a - b, `${tz(a)} − ${tz(b)} = ${tz(a - b)}`); },
    ergaenzen(){ const ziel = zuf([100, 1000, 10000]), a = ziel === 100 ? z(11, 99) : ziel === 1000 ? z(11, 99) * 10 + zuf([0, 5]) : z(11, 99) * 100 + zuf([0, 50]); return E("Ergänzen", `${tz(a)} + ? = ${tz(ziel)}`, ziel - a, `${tz(a)} + ${tz(ziel - a)} = ${tz(ziel)}`); },
    platzhalter(){ const a = z(25, 500), b = z(25, 500); return zuf([E("Platzhalter", `? + ${b} = ${a + b}`, a, `${a} + ${b} = ${a + b}`), E("Platzhalter", `${a + b} − ? = ${a}`, b, `${a + b} − ${b} = ${a}`)]); },
    verdoppeln(){ const a = z(13, 4999); return E("Verdoppeln", `Verdopple ${tz(a)}`, 2 * a, `Das Doppelte von ${tz(a)} ist ${tz(2 * a)}`); },
    halbieren(){ const a = z(13, 4999) * 2; return E("Halbieren", `Halbiere ${tz(a)}`, a / 2, `Die Hälfte von ${tz(a)} ist ${tz(a / 2)}`); },
    runden(){ const n = z(1001, 99999), [s, w] = zuf([[10, "Zehner"], [100, "Hunderter"], [1000, "Tausender"]]), r = Math.round(n / s) * s; return E("Runden", `Runde ${tz(n)} auf ${w}`, r, `${tz(n)} gerundet auf ${w}: ${tz(r)}`); },
    stellenwert(){ const n = z(10000, 999999), st = [["Einerstelle", 0], ["Zehnerstelle", 1], ["Hunderterstelle", 2], ["Tausenderstelle", 3], ["Zehntausenderstelle", 4]], [w, i] = zuf(st), d = Math.floor(n / 10 ** i) % 10;
      return E("Stellenwert", `Welche Ziffer steht in ${tz(n)} an der ${w}?`, d, `In ${tz(n)} steht an der ${w} eine ${d}`); },
    folge(){ const art = z(0, 3); let s, t;
      if (art === 0){ const d = z(3, 75), a = z(1, 300); t = [0, 1, 2, 3, 4].map(i => a + i * d); s = "plus " + d; }
      else if (art === 1){ const d = z(3, 50), a = z(300, 900); t = [0, 1, 2, 3, 4].map(i => a - i * d); s = "minus " + d; }
      else if (art === 2){ const a = z(1, 12); t = [0, 1, 2, 3, 4].map(i => a * 2 ** i); s = "mal 2"; }
      else { const d = z(2, 9), a = z(1, 20); t = [0, 1, 2, 3, 4].map(i => a + i * d); s = "plus " + d; }
      return E("Zahlenfolge", `Wie geht es weiter? ${t.slice(0, 4).join(", ")}, ?`, t[4], `Immer ${s}: ${t.join(", ")}`); },
    einheiten(){
      const U = [["m", "cm", 100], ["km", "m", 1000], ["kg", "g", 1000], ["h", "min", 60], ["min", "s", 60], ["Fr.", "Rp.", 100], ["l", "dl", 10], ["l", "ml", 1000], ["cm", "mm", 10], ["t", "kg", 1000]];
      const [g, k, f] = zuf(U), n = z(2, 25);
      if (Math.random() < .5) return E("Masseinheiten", `${n} ${g} = ? ${k}`, n * f, `${n} ${g} = ${tz(n * f)} ${k}`);
      return E("Masseinheiten", `${tz(n * f)} ${k} = ? ${g}`, n, `${tz(n * f)} ${k} = ${n} ${g}`); },
    zehnerMal(){ const a = z(2, 9) * zuf([10, 100]), b = z(2, 9) * zuf([1, 10]); return E("Mit Nullen rechnen", `${tz(a)} · ${b} = ?`, a * b, `${tz(a)} · ${b} = ${tz(a * b)}`); },
    zehnerTeilen(){ const b = z(2, 9), e = z(2, 9) * zuf([10, 100]); return E("Mit Nullen rechnen", `${tz(b * e)} : ${b} = ?`, e, `${tz(b * e)} : ${b} = ${tz(e)}`); },
    malGross(){ const a = z(12, 99), b = z(3, 9); return E("Malrechnen", `${a} · ${b} = ?`, a * b); },
    punktVorStrich(){ const a = z(2, 30), b = z(2, 9), c = z(2, 9); return zuf([E("Punkt vor Strich", `${a} + ${b} · ${c} = ?`, a + b * c, `${a} + ${b * c} = ${a + b * c} (zuerst mal)`), E("Klammern", `(${a} + ${b}) · ${c} = ?`, (a + b) * c, `${a + b} · ${c} = ${(a + b) * c} (zuerst die Klammer)`)]); },
    bruchVon(){ const [w, t] = zuf([["die Hälfte", 2], ["ein Drittel", 3], ["ein Viertel", 4], ["ein Fünftel", 5], ["ein Zehntel", 10], ["drei Viertel", 4]]), n = t * z(2, 60), r = w === "drei Viertel" ? n / 4 * 3 : n / t;
      return E("Brüche", `Wie viel ist ${w} von ${n}?`, r, `${w[0].toUpperCase() + w.slice(1)} von ${n} ist ${r}`); },
    teilbar(){ const k = zuf([2, 3, 4, 5, 6, 9, 10]), ja = Math.random() < .5, n = ja ? k * z(5, 120) : k * z(5, 120) + z(1, k - 1);
      return E("Teilbarkeit", `Ist ${n} durch ${k} teilbar?`, ja ? "Ja" : "Nein", ja ? `Ja: ${n} : ${k} = ${n / k}` : `Nein: ${n} : ${k} geht nicht auf`, ["Ja", "Nein"]); },
    primzahl(){ const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], n = Math.random() < .5 ? zuf(P) : zuf([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 22, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95]), ja = P.includes(n);
      const t = ja ? "" : [2, 3, 5, 7].find(d => n % d === 0);
      return E("Primzahlen", `Ist ${n} eine Primzahl?`, ja ? "Ja" : "Nein", ja ? `Ja: ${n} kann man nur durch 1 und ${n} teilen` : `Nein: ${n} = ${t} · ${n / t}`, ["Ja", "Nein"]); },
    vergleich(){ const a = z(2, 12), b = z(2, 12), l = a * b, r = Math.max(1, l + zuf([-2, -1, 0, 1, 2]) * zuf([1, a])), s = l < r ? "<" : l > r ? ">" : "=";
      return E("Vergleichen", `${a} · ${b}  ?  ${r}`, s, `${a} · ${b} = ${l}, also ${a} · ${b} ${s} ${r}`, ["<", "=", ">"]); },
    uhr(){ const h = z(6, 20), m = z(0, 11) * 5, d = z(2, 17) * 5, t = h * 60 + m + d, a = `${Math.floor(t / 60) % 24}.${String(t % 60).padStart(2, "0")}`;
      return E("Uhrzeit", `Es ist ${h}.${String(m).padStart(2, "0")} Uhr. Wie spät ist es in ${d} Minuten?`, a, `${h}.${String(m).padStart(2, "0")} Uhr + ${d} Min. = ${a} Uhr`); },
    dauer(){ const h = z(7, 15), m = z(0, 11) * 5, d = z(3, 30) * 5, t = h * 60 + m + d, e = `${Math.floor(t / 60)}.${String(t % 60).padStart(2, "0")}`;
      return E("Zeitdauer", `Von ${h}.${String(m).padStart(2, "0")} Uhr bis ${e} Uhr: wie viele Minuten?`, d, `Das sind ${d} Minuten`); },
    rueckgeld(){ const preis = z(15, 190) * 5, mit = zuf([500, 1000, 2000, 5000].filter(x => x > preis)), w = zuf(["Ein Brot", "Ein Glas Honig", "Ein Korb Äpfel", "Ein Stück Käse", "Ein Sack Mehl", "Eine Flasche Most"]);
      return E("Geld", `${w} kostet ${fr(preis)} Fr. Du bezahlst mit ${fr(mit).replace(".00", "")} Fr. Wie viele Rappen bekommst du zurück?`, mit - preis, `${fr(mit)} Fr. − ${fr(preis)} Fr. = ${fr(mit - preis)} Fr. = ${mit - preis} Rp.`); },
    schnitt(){ const s = z(10, 90), d = [z(-9, 9), z(-9, 9)], l = [s + d[0], s + d[1], s - d[0] - d[1]]; return E("Durchschnitt", `Durchschnitt von ${l.join(", ")}?`, s, `(${l.join(" + ")}) : 3 = ${s}`); },
    ziffern(){ const d = misch([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), gross = Math.random() < .5, s = d.slice().sort((a, b) => gross ? b - a : a - b);
      if (!gross && s[0] === 0){ const i = s.findIndex(x => x > 0); [s[0], s[i]] = [s[i], s[0]]; }
      return E("Zahlen bilden", `Bilde aus den Ziffern ${d.join(", ")} die ${gross ? "grösste" : "kleinste"} vierstellige Zahl`, +s.join(""), `Die ${gross ? "grösste" : "kleinste"} Zahl ist ${tz(+s.join(""))}`); },
    text(){
      const T = [
        () => { const k = z(4, 12), n = k * z(3, 12); return [`Im Hühnerhaus liegen ${n} Eier. In eine Schachtel passen ${k} Eier. Wie viele Schachteln werden voll?`, n / k, `${n} : ${k} = ${n / k}`]; },
        () => { const k = z(3, 9), p = z(2, 12); return [`Ein Korb Äpfel kostet ${p} Taler. Die Klasse kauft ${k} Körbe. Wie viele Taler kostet das?`, k * p, `${k} · ${p} = ${k * p}`]; },
        () => { const a = z(20, 90), b = z(10, a - 5); return [`Im Lager sind ${a} Holzstämme. Der Baumeister braucht ${b}. Wie viele bleiben übrig?`, a - b, `${a} − ${b} = ${a - b}`]; },
        () => { const r = z(3, 9), s = z(4, 12); return [`Auf dem Feld stehen ${r} Reihen mit je ${s} Rüebli. Wie viele Rüebli sind es?`, r * s, `${r} · ${s} = ${r * s}`]; },
        () => { const k = z(3, 8), l = z(2, 6); return [`Eine Kuh gibt am Tag ${l * 5} Liter Milch. Wie viele Liter geben ${k} Kühe?`, k * l * 5, `${k} · ${l * 5} = ${k * l * 5}`]; },
        () => { const t = z(3, 8), p = t * z(4, 15); return [`${p} Kinder fahren mit dem Zug. In einen Wagen passen ${p / t} Kinder. Wie viele Wagen braucht es?`, t, `${p} : ${p / t} = ${t}`]; },
        () => { const a = z(120, 480), b = z(50, 300); return [`Am Morgen kommen ${a} Gäste in den Tierpark, am Nachmittag ${b}. Wie viele sind es zusammen?`, a + b, `${a} + ${b} = ${a + b}`]; },
        () => { const w = z(2, 6), m = z(3, 9); return [`Die Mühle mahlt in einer Stunde ${m} Säcke Mehl. Wie viele Säcke sind es in ${w} Stunden?`, w * m, `${w} · ${m} = ${w * m}`]; },
        () => { const s = z(2, 9), g = s * 4; return [`Ein Gehege ist quadratisch. Eine Seite ist ${s} m lang. Wie lang ist der Zaun rundherum (in m)?`, g, `4 · ${s} = ${g}`]; },
        () => { const l = z(3, 12), b = z(2, 9); return [`Ein Feld ist ${l} m lang und ${b} m breit. Wie gross ist die Fläche in m²?`, l * b, `${l} · ${b} = ${l * b}`]; },
        () => { const l = z(3, 12), b = z(2, 9); return [`Ein Garten ist ${l} m lang und ${b} m breit. Wie lang ist der Zaun rundherum (in m)?`, 2 * (l + b), `2 · (${l} + ${b}) = ${2 * (l + b)}`]; },
        () => { const k = z(3, 9), e = z(2, 6), s = k * e; return [`${s} Fische werden gerecht auf ${k} Katzen verteilt. Wie viele bekommt jede Katze?`, e, `${s} : ${k} = ${e}`]; },
        () => { const a = z(2, 9), p = z(3, 9) * 10; return [`Ein Glas Honig kostet ${p} Rappen. Wie viele Rappen kosten ${a} Gläser?`, a * p, `${a} · ${p} = ${a * p}`]; },
        () => { const d = z(3, 7), w = z(12, 40); return [`Der Zug fährt jeden Tag ${w} km. Wie viele km sind es in ${d} Tagen?`, d * w, `${d} · ${w} = ${d * w}`]; },
        () => { const h = z(2, 5), l = z(3, 9); return [`Ein Brot wiegt ${l * 100} g. Wie viele Gramm wiegen ${h} Brote?`, h * l * 100, `${h} · ${l * 100} g = ${h * l * 100} g`]; },
        () => { const k = z(12, 28), m = z(2, k - 3); return [`In der Klasse sind ${k} Kinder. ${m} sind krank. Wie viele sind in der Schule?`, k - m, `${k} − ${m} = ${k - m}`]; },
      ];
      const [f, r, l] = zuf(T)(); return E("Textaufgabe", f, r, l);
    },
  };
  const MG = [["einmaleins", 6], ["einmaleinsLuecke", 3], ["teilen", 5], ["teilenGross", 3], ["plus", 4], ["minus", 4], ["ergaenzen", 3], ["platzhalter", 3], ["verdoppeln", 2], ["halbieren", 2], ["runden", 3], ["stellenwert", 2], ["folge", 3], ["einheiten", 4], ["zehnerMal", 3], ["zehnerTeilen", 2], ["malGross", 3], ["punktVorStrich", 3], ["bruchVon", 3], ["teilbar", 2], ["primzahl", 1], ["vergleich", 2], ["uhr", 2], ["dauer", 2], ["rueckgeld", 2], ["schnitt", 1], ["ziffern", 2], ["text", 8]];

  /* ================= Deutsch ================= */
  const GEGENTEIL = "gross-klein hell-dunkel warm-kalt laut-leise schnell-langsam alt-jung hoch-tief voll-leer nass-trocken hart-weich schwer-leicht dick-dünn lang-kurz breit-schmal früh-spät stark-schwach reich-arm offen-geschlossen sauber-schmutzig fröhlich-traurig mutig-ängstlich nah-fern süss-sauer glatt-rau gesund-krank richtig-falsch billig-teuer fleissig-faul wild-zahm ruhig-unruhig gerade-krumm gewinnen-verlieren kommen-gehen kaufen-verkaufen öffnen-schliessen lachen-weinen fragen-antworten geben-nehmen beginnen-aufhören einschlafen-aufwachen sitzen-stehen ziehen-stossen werfen-fangen Tag-Nacht Sommer-Winter Anfang-Ende Freund-Feind Frage-Antwort oben-unten innen-aussen vorne-hinten links-rechts immer-nie viel-wenig Morgen-Abend Ebbe-Flut Krieg-Frieden"
    .split(" ").map(p => p.split("-"));
  const GLEICH = "schnell-rasch beginnen-anfangen schauen-gucken sprechen-reden fröhlich-lustig gross-riesig klein-winzig rennen-laufen schön-hübsch traurig-betrübt wütend-zornig leise-still kalt-eisig klug-schlau sofort-gleich nett-freundlich schwierig-schwer einfach-leicht Haus-Gebäude Weg-Pfad Auto-Wagen Pferd-Ross Junge-Bub Geschenk-Präsent Angst-Furcht Ende-Schluss fertig-erledigt kaputt-zerbrochen müde-erschöpft berichten-erzählen bauen-errichten helfen-unterstützen"
    .split(" ").map(p => p.split("-"));
  const OBER = { Obst: "Apfel Birne Kirsche Pflaume Banane Traube Aprikose Erdbeere", Gemüse: "Rüebli Lauch Kartoffel Salat Gurke Zwiebel Tomate Spinat", Möbel: "Tisch Stuhl Schrank Bett Regal Sofa Kommode Hocker", Werkzeug: "Hammer Säge Zange Schraubenzieher Bohrer Feile Hobel Schaufel", Fahrzeuge: "Auto Bus Velo Zug Traktor Lastwagen Tram Motorrad", Musikinstrumente: "Geige Flöte Trommel Klavier Gitarre Trompete Harfe Cello", Vögel: "Amsel Spatz Meise Rabe Specht Storch Adler Eule", Kleider: "Hose Jacke Pullover Rock Mantel Hemd Kleid Mütze", Getränke: "Milch Saft Tee Wasser Most Sirup Kakao Limonade", Blumen: "Rose Tulpe Nelke Lilie Sonnenblume Veilchen Krokus Enzian", Bäume: "Eiche Buche Tanne Fichte Ahorn Linde Birke Kastanie", Berufe: "Bäcker Lehrerin Bauer Ärztin Schreiner Gärtnerin Koch Pilotin", Körperteile: "Arm Bein Kopf Nase Ohr Hand Knie Fuss", Fische: "Forelle Hecht Lachs Barsch Karpfen Felchen Aal Egli", Farben: "Rot Blau Grün Gelb Orange Violett Braun Grau" };
  const KOMPOSITA = "Haus+die Tür|Apfel+der Baum|Kuh+der Stall|Hühner+das Ei|Schul+das Haus|Sonnen+die Blume|Wasser+das Glas|Blumen+der Topf|Winter+die Jacke|Feuer+die Wehr|Fuss+der Ball|Tier+der Park|Holz+die Hütte|Garten+der Zaun|Kinder+das Zimmer|Hand+der Schuh|Stein+der Bruch|Brot+der Korb|Milch+die Kanne|Wald+der Weg|Berg+die Hütte|Tisch+das Bein|Fenster+die Bank|Zahn+die Bürste|Regen+der Schirm|Schnee+der Mann|Vogel+das Nest|Bahn+der Hof|Post+das Auto|Sonnen+die Brille|Ruder+das Boot|Rat+das Haus|Fisch+die Suppe|Honig+das Glas|Kirschen+der Kuchen|Gras+der Halm|Kopf+das Kissen|Hosen+die Tasche|Uhr+der Zeiger|Spiel+der Platz|Leder+der Schuh|Lese+das Buch|Wiesen+die Blume|Stroh+der Hut|Mond+die Rakete|Glas+die Kugel|Dorf+der Platz|Schaf+die Wolle|Eis+der Bär|Sand+die Burg|Turn+die Halle|Wolken+der Kratzer|Hasen+der Stall|Käse+das Brot|Zug+der Wagen|Rasen+der Mäher|Pferde+der Stall|Brunnen+das Wasser|Fahr+das Rad|Markt+der Stand"
    .split("|").map(x => { const [a, r] = x.split("+"), [art, w] = r.split(" "); return { w: a + w.toLowerCase(), art, teile: `${a} + ${w}` }; });
  const SATZZEICHEN = { "?": "Wo wohnst du|Kommst du morgen mit|Wie spät ist es|Hast du die Eier geholt|Warum bellt der Hund|Wer hat den Stall geputzt|Wann fährt der Zug ab|Magst du Honig|Wie viele Kühe hat der Bauer|Was macht die Müllerin|Darf ich mitspielen|Wohin fliegt der Storch|Kannst du mir helfen|Welche Farbe hat dein Velo|Hast du Hunger", "!": "Pass auf|Komm sofort her|Hilfe|Hör auf damit|Lauf schnell weg|Mach die Tür zu|Sei bitte leise|Halt, stopp|Gib mir sofort den Ball|Vorsicht, der Boden ist nass|Räum dein Zimmer auf|Steh endlich auf|Bleib stehen|Hol den Arzt|Schliess das Gatter", ".": "Der Esel frisst Heu|Am Morgen kräht der Hahn|Wir bauen eine neue Scheune|Die Katze schläft auf dem Dach|Im Winter ist der Weiher gefroren|Meine Schwester liest ein Buch|Der Zug kommt um acht Uhr|Die Bienen sammeln Nektar|Unser Dorf heisst Sonnweid|Ich gehe heute früh ins Bett|Der Bäcker backt frisches Brot|Im Stall stehen fünf Kühe|Die Kinder spielen auf der Wiese|Das Feld ist voller Weizen|Der Fischer sitzt am See" };
  const DASS = [["Ich glaube, ", " es morgen regnet.", "dass"], ["Das Pferd, ", " im Stall steht, heisst Max.", "das"], ["Er weiss, ", " er gewonnen hat.", "dass"], ["", " Buch liegt auf dem Tisch.", "Das"], ["Ich hoffe, ", " du kommst.", "dass"], ["Das Haus, ", " dort steht, ist alt.", "das"], ["Sie sagt, ", " der Zug zu spät ist.", "dass"], ["", " ist mein Velo.", "Das"], ["Wir freuen uns, ", " ihr da seid.", "dass"], ["Das Kind, ", " lacht, heisst Lea.", "das"], ["Es ist schön, ", " die Sonne scheint.", "dass"], ["Ich sehe ", " Schaf auf der Weide.", "das"], ["Mama merkt, ", " die Milch leer ist.", "dass"], ["Das Feld, ", " wir gesät haben, wächst gut.", "das"], ["Ich wusste nicht, ", " Esel so klug sind.", "dass"], ["Er zeigt mir ", " neue Spiel.", "das"], ["Schade, ", " es schon dunkel wird.", "dass"], ["Das Brot, ", " der Bäcker backt, riecht fein.", "das"], ["Der Lehrer sagt, ", " wir leise sein sollen.", "dass"], ["Kennst du ", " Lied?", "das"], ["Ich bin froh, ", " der Hund gesund ist.", "dass"], ["Das Boot, ", " am Steg liegt, ist rot.", "das"], ["Wir merken, ", " der Winter kommt.", "dass"], ["Wo ist ", " Heft?", "das"], ["Es stimmt, ", " Kühe Gras fressen.", "dass"], ["Das Lied, ", " wir singen, ist neu.", "das"]];
  const VERBEN = "spielen machen lachen kaufen holen suchen bauen wohnen lernen sagen fragen zeigen tanzen hören malen kochen putzen hüpfen schauen fühlen träumen packen stellen legen springen singen trinken bringen gehen kommen schreiben bleiben schwimmen klettern"
    .split(" ").filter(v => !/[td]en$|eln$|ern$/.test(v));
  const PERS = [["ich", "e"], ["du", "st"], ["er", "t"], ["sie", "t"], ["wir", "en"], ["ihr", "t"]];
  const FAMILIE = { fahren: "Fahrer Fahrt Fahrrad gefahren Fähre", spielen: "Spieler Spielplatz verspielt Spielzeug spielerisch", backen: "Bäcker Bäckerei Gebäck Backofen gebacken", schreiben: "Schreiber Schrift Schreibtisch beschreiben Schriftstück", fliegen: "Flug Flugzeug Flieger Fliege geflogen", lesen: "Leser Lesebuch vorlesen leserlich Lesung", malen: "Maler Malerei Gemälde Malstift bemalen", bauen: "Bauer Bau Baustelle Gebäude umbauen", trinken: "Getränk Trinkflasche Trank Trinkwasser ausgetrunken", wohnen: "Wohnung Bewohner Wohnzimmer bewohnt Einwohner", singen: "Sänger Gesang Singvogel gesungen Sängerin", schwimmen: "Schwimmer Schwimmbad geschwommen Schwimmweste", fangen: "Fang Fänger gefangen Gefangener Anfang", sehen: "Sicht Fernseher Aussicht sichtbar gesehen", springen: "Sprung Springer Sprungbrett gesprungen Springseil" };
  const SILBEN = "Ba-na-ne Scheu-ne E-sel Hüh-ner-haus Ra-sen Kuh Stall Müh-le Bä-cke-rei Ro-se Tul-pe Kar-tof-fel Schmet-ter-ling Ka-nin-chen Pferd Zie-ge Scha-fe Ap-fel Bir-ne Erd-bee-re Wald Ham-mer Sä-ge Trak-tor Brot Kä-se But-ter Ho-nig Kro-ko-dil E-le-fant Gi-raf-fe Pin-gu-in Ti-ger Tisch Stuhl Fens-ter Lam-pe Schu-le Leh-re-rin Fe-der-mäpp-chen Re-gen-schirm Son-ne Mond Ster-ne Wol-ke Ge-wit-ter Win-ter Som-mer Früh-ling Herbst Dorf Brun-nen Brü-cke Was-ser-fall Ei-dech-se Schne-cke I-gel Fuchs Hirsch Ad-ler Pa-pa-gei Ka-mel Le-o-pard Bus Zug Flug-zeug Hub-schrau-ber Ra-ke-te Gar-ten Blu-me Baum Strauch Wie-se Kür-bis To-ma-te Gur-ke Zwie-bel Rüeb-li Sa-lat Korb Kis-te Ei-mer Lei-ter".split(" ");
  const REIME = [["Haus", "Maus", "Laus", "raus"], ["Hund", "rund", "bunt", "Mund"], ["Baum", "Raum", "Traum", "kaum"], ["Kuh", "Schuh", "zu", "du"], ["Stein", "Bein", "klein", "fein"], ["Hand", "Sand", "Wand", "Land"], ["Katze", "Tatze", "Glatze", "Matratze"], ["Tisch", "Fisch", "frisch", "wisch"], ["Nacht", "lacht", "Macht", "acht"], ["Wiese", "Riese", "Brise", "Liese"], ["Nase", "Hase", "Vase", "Blase"], ["Teller", "Keller", "schneller", "heller"], ["Ziege", "Wiege", "Fliege", "Stiege"]].map(r => r.slice(0, 3));
  const SATZ_S = ["Der Bauer", "Die Bäuerin", "Das Kind", "Mein Bruder", "Die Lehrerin", "Unsere Klasse", "Der Müller", "Die Gärtnerin", "Der Fischer", "Meine Freundin", "Der alte Esel", "Die Bäckerin"];
  const SATZ_H = [["holt", "die Eier"], ["putzt", "den Stall"], ["giesst", "die Blumen"], ["trägt", "das Holz"], ["füttert", "die Hühner"], ["malt", "ein Bild"], ["sucht", "den Schlüssel"], ["baut", "einen Zaun"], ["kauft", "frisches Brot"], ["pflückt", "reife Äpfel"], ["liest", "die Zeitung"], ["repariert", "das Velo"], ["öffnet", "das Fenster"], ["zieht", "den Wagen"], ["sammelt", "bunte Steine"]];

  const D = {
    gegenteil(){ const [a, b] = zuf(GEGENTEIL), [w, r] = Math.random() < .5 ? [a, b] : [b, a], gleichArt = /^[A-Z]/.test(r);
      const falsch = GEGENTEIL.flat().filter(x => /^[A-Z]/.test(x) === gleichArt && x !== w && x !== r);
      return E("Gegenteil", `Was ist das Gegenteil von «${w}»?`, r, `Das Gegenteil von «${w}» ist «${r}»`, auswahl(r, falsch)); },
    gleich(){ const [a, b] = zuf(GLEICH), [w, r] = Math.random() < .5 ? [a, b] : [b, a], gleichArt = /^[A-Z]/.test(r);
      const falsch = GLEICH.flat().filter(x => /^[A-Z]/.test(x) === gleichArt && x !== w && x !== r && !GLEICH.some(p => p.includes(x) && p.includes(w)));
      return E("Gleiche Bedeutung", `Welches Wort bedeutet fast dasselbe wie «${w}»?`, r, `«${w}» und «${r}» bedeuten fast dasselbe`, auswahl(r, falsch)); },
    oberbegriff(){ const k = Object.keys(OBER), r = zuf(k), w = misch(OBER[r].split(" ")).slice(0, 3);
      return E("Oberbegriff", `${w.join(", ")}: Wie heisst der Oberbegriff?`, r, `${w.join(", ")} gehören zu: ${r}`, auswahl(r, k)); },
    passtNicht(){ const k = Object.keys(OBER), a = zuf(k); let b; do { b = zuf(k); } while (b === a); const w = misch(OBER[a].split(" ")).slice(0, 3), x = zuf(OBER[b].split(" "));
      return E("Was passt nicht?", `Welches Wort passt nicht dazu?`, x, `«${x}» gehört zu ${b}, die anderen zu ${a}`, misch([...w, x])); },
    kompositum(){ const k = zuf(KOMPOSITA); return E("Zusammengesetzte Nomen", `${k.teile} = ${k.w}. Welcher Artikel?`, k.art, `${k.art} ${k.w} (das letzte Wort bestimmt den Artikel)`, ["der", "die", "das"]); },
    satzzeichen(){ const z0 = zuf(Object.keys(SATZZEICHEN)), s = zuf(SATZZEICHEN[z0].split("|")), name = { "?": "Fragesatz: Fragezeichen", "!": "Aufforderung oder Ausruf: Ausrufezeichen", ".": "Aussagesatz: Punkt" }[z0];
      return E("Satzzeichen", `${s} ...  Welches Satzzeichen fehlt?`, z0, `${s}${z0} (${name})`, [".", "?", "!"]); },
    dassDas(){ const [v, n, r] = zuf(DASS), gross = v === "", opts = gross ? ["Das", "Dass"] : ["das", "dass"];
      return E("das oder dass?", `${v}___${n}`, r, `${v}${r}${n}`, opts); },
    konjugieren(){ const v = zuf(VERBEN), st = v.replace(/en$/, ""), [p, e] = zuf(PERS);
      const stz = /[sßz]$/.test(st) && e === "st" ? "t" : e, form = st + stz;
      const falsch = PERS.map(([, x]) => st + (/[sßz]$/.test(st) && x === "st" ? "t" : x)).filter(f => f !== form).concat(st + "et", st + "e");
      return E("Verb anpassen", `${p} ___ (${v})`, form, `${p} ${form}`, auswahl(form, falsch)); },
    familie(){ const k = Object.keys(FAMILIE), a = zuf(k); let b; do { b = zuf(k); } while (b === a); const w = misch(FAMILIE[a].split(" ")).slice(0, 3), x = zuf(FAMILIE[b].split(" "));
      return E("Wortfamilie", `Welches Wort gehört NICHT zur Wortfamilie «${a}»?`, x, `«${x}» gehört zu «${b}»`, misch([...w, x])); },
    silben(){ const w = zuf(SILBEN), n = w.split("-").length;
      return E("Silben", `Wie viele Silben hat «${w.replace(/-/g, "")}»?`, String(n), `${w.replace(/-/g, " - ")}: ${n} ${n === 1 ? "Silbe" : "Silben"}`, ["1", "2", "3", "4"]); },
    reim(){ const r = zuf(REIMES()), w = r[0], ok = zuf(r.slice(1)); let fal = []; while (fal.length < 2){ const o = zuf(REIMES()); if (o !== r){ const x = zuf(o); if (!fal.includes(x)) fal.push(x); } }
      return E("Reimwörter", `Was reimt sich auf «${w}»?`, ok, `«${w}» und «${ok}» reimen sich`, misch([ok, ...fal])); },
    alphabet(){ const N = ((window.HofDeutsch || {})._N || []).map(n => n.w).filter(w => /^[A-ZÄÖÜ][a-zäöüß]+$/.test(w)); const L = N.length > 30 ? N : SILBEN.map(w => w.replace(/-/g, ""));
      let w; do { w = misch(L).slice(0, 4); } while (new Set(w.map(x => x.slice(0, 2).toLowerCase())).size < 4);
      const r = w.slice().sort((a, b) => a.localeCompare(b, "de"))[0];
      return E("ABC", `Welches Wort kommt im Wörterbuch zuerst?`, r, `Nach dem ABC: ${w.slice().sort((a, b) => a.localeCompare(b, "de")).join(", ")}`, w); },
    subjekt(){ const s = zuf(SATZ_S), [v, o] = zuf(SATZ_H);
      return E("Satzglieder", `${s} ${v} ${o}. Wer oder was ${v} ${o}?`, s, `Wer oder was ${v} ${o}? → ${s} (Subjekt)`, misch([s, o, zuf(SATZ_S.filter(x => x !== s))])); },
    einzahl(){ const N = ((window.HofDeutsch || {})._N || []).filter(n => n.m && n.m !== n.w); if (N.length < 10) return D.gegenteil(); const n = zuf(N), f = N.filter(x => x !== n).map(x => x.w);
      return E("Einzahl", `die ${n.m}: Wie heisst die Einzahl?`, n.w, `die ${n.m}, ${n.art} ${n.w}`, auswahl(n.w, [...f.slice(0, 40)].filter(x => x[0] === n.w[0]).concat(misch(f).slice(0, 3)))); },
  };
  function REIMES(){ return REIME; }
  const DG = [["gegenteil", 5], ["gleich", 3], ["oberbegriff", 3], ["passtNicht", 3], ["kompositum", 4], ["satzzeichen", 3], ["dassDas", 3], ["konjugieren", 4], ["familie", 3], ["silben", 3], ["reim", 2], ["alphabet", 3], ["subjekt", 3], ["einzahl", 3]];

  const ziehen = (G, T) => { let r = Math.random() * G.reduce((s, [, g]) => s + g, 0); for (const [t, g] of G){ if ((r -= g) < 0) return { ...T[t](), art: t }; } return { ...T[G[0][0]](), art: G[0][0] }; };
  /* zuletzt gestellte Fragen nicht gleich wiederholen */
  const zuletzt = [];
  const frisch = f => { for (let i = 0; i < 12; i++){ const a = f(); if (!zuletzt.includes(a.frage)){ zuletzt.push(a.frage); if (zuletzt.length > 60) zuletzt.shift(); return a; } } return f(); };
  const norm = s => String(s).trim().replace(/[’'\s]/g, "").replace(":", ".").replace(/,/g, ".").replace(/\.$/, "").toLowerCase();
  function pruefen(ein, richtig){ const a = norm(ein), b = norm(richtig); if (a === b) return true; const na = Number(a), nb = Number(b); return a !== "" && !isNaN(na) && !isNaN(nb) && na === nb; }
  window.HofUebungen = { mathe: () => frisch(() => ziehen(MG, M)), deutsch: () => frisch(() => ziehen(DG, D)), pruefen, _M: M, _D: D, MATHE_ARTEN: MG.length, DEUTSCH_ARTEN: DG.length };
})();
