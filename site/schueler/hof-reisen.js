/* Klassenhof Sonnweid: Reisen (Pipo 18.12.2026: «was gäbe es noch für eine Alternative zum Weltraumbahnhof?» → «alle übernehmen»).
   Vier neue Gebäude, jedes mit eigenem Fahrzeug und eigenen Zielen:
   - Hafen: Segelschiff «Möwe» zu 6 Inseln
   - Luftschiffhalle: Luftschiff «Säntisvogel» über 10 Kantone der Schweiz
   - Zeitmaschine: Zeitkapsel zu 6 Zeiten (Dinosaurier bis Mittelalter)
   - Forschungsstation: U-Boot «Tiefseeperle» zu 6 Unterwasserwelten
   Ablauf wie im Weltall: Reise-Animation, Szene mit 3 Fundstellen (je 1 Aufgabe, je eine Wissenskarte), Wissensfrage, Reisebuch.
   Gespeichert in S.reisen[art][ziel] = {wer, n, kenner} (geteilt). Eigene Pixelzeichnungen, keine Emojis. */
"use strict";
(function(){
  const H = window.HofDaten; if (!H) return;
  const I = () => window.KlassenHof._innen();
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const W = 256, Hh = 144;

  /* ---------- neue Waren ---------- */
  const WAREN = { proviant: { name: "Proviant", f: "#c8955a" }, zeitkristall: { name: "Zeitkristall", f: "#a87ae8" } };
  for (const [k, v] of Object.entries(WAREN)) if (!H.SACHEN[k]) H.SACHEN[k] = v;
  function symbolReise(g, k, J){
    const r = (x, y, w, h, f) => J.R(g, x, y, w, h, f);
    if (k === "proviant"){ r(2, 4, 8, 7, "#a8743f"); r(2, 4, 8, 1, "#c8955a"); r(3, 2, 6, 2, "#8a5a32"); r(5, 1, 2, 1, "#6a4228"); r(2, 7, 8, 1, "#6a4228"); r(4, 8, 4, 2, "#e0c08a"); r(9, 5, 1, 5, "#8a5a32"); return true; }
    if (k === "zeitkristall"){ r(5, 0, 2, 2, "#e8d8ff"); r(4, 2, 4, 2, "#c8a8f8"); r(3, 4, 6, 4, "#a87ae8"); r(4, 8, 4, 2, "#8a5ad0"); r(5, 10, 2, 2, "#6a3ab0"); r(4, 3, 1, 4, "#f0e8ff"); return true; }
    return false;
  }
  function symbolEinhaengen(){
    const G = window.HofGewerbe; if (!G || !G.symbol) return setTimeout(symbolEinhaengen, 50);
    const alt = G.symbol; G.symbol = (g, k, J) => symbolReise(g, k, J) || alt(g, k, J);
  }
  symbolEinhaengen();

  /* ---------- Gebäude ---------- */
  const G0 = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht });
  H.GEBAEUDE.push(
    G0("hafen", "Hafen", 12, 3, 3, { holz: 80, bretter: 24, stein: 30 }, { wand: "blau", dach: "rot", schild: "fisch" }, "Segelt mit dem Schiff zu fernen Inseln"),
    G0("luftschiffhalle", "Luftschiffhalle", 15, 3, 3, { holz: 60, bretter: 40, stein: 40 }, { wand: "weiss", dach: "grau", schild: "stern" }, "Fliegt mit dem Luftschiff über die Kantone"),
    G0("zeitlabor", "Zeitmaschine", 20, 2, 2, { stein: 60, eisen: 12, glaswaren: 4 }, { wand: "lila", dach: "dunkel", kamin: 1, schild: "stern" }, "Reist in vergangene Zeiten"),
    G0("forschungsstation", "Forschungsstation", 26, 3, 3, { stein: 100, eisen: 20, glaswaren: 8 }, { wand: "weiss", dach: "blau", schild: "fisch" }, "Taucht mit dem U-Boot in die Meere")
  );
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);
  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 6, n: 1, cd: 0, ...o });
  const ZWECK = {
    hafen: { raum: "fischer", wer: "Kapitänin Frau Möwe", hallo: "Leinen los! Mit unserem Segelschiff fahren wir zu fernen Inseln. Für jede Fahrt brauchen wir Proviant.", a: [A("In See stechen", { fx: "reise:hafen" }), A("Proviant packen", { ein: { brot: 1, apfel: 2 }, aus: { proviant: 2 } }), A("Logbuch lesen", { fx: "reisebuch:hafen" })] },
    luftschiffhalle: { raum: "halle", wer: "Pilot Herr Wolkenreich", hallo: "Unser Luftschiff schwebt ganz leise über die Schweiz. Wohin fliegen wir heute?", a: [A("Losfliegen", { fx: "reise:luft" }), A("Proviant packen", { ein: { brot: 1, kaese: 1 }, aus: { proviant: 2 } }), A("Flugbuch lesen", { fx: "reisebuch:luft" })] },
    zeitlabor: { raum: "labor", wer: "Professorin Frau Sekunde", hallo: "Die Zeitmaschine läuft mit Zeitkristallen. Stell die Jahreszahl ein, und los geht die Reise!", a: [A("Zeitreise starten", { fx: "reise:zeit" }), A("Zeitkristall züchten", { ein: { glaswaren: 1, erz: 2 }, aus: { zeitkristall: 1 }, n: 2, xp: 10 }), A("Zeitbuch lesen", { fx: "reisebuch:zeit" })] },
    forschungsstation: { raum: "labor", wer: "Meeresforscherin Frau Koralle", hallo: "Mit dem U-Boot tauchen wir dorthin, wo noch kaum jemand war. Vergiss den Proviant nicht!", a: [A("Abtauchen", { fx: "reise:meer" }), A("Proviant packen", { ein: { brot: 1, fisch: 1 }, aus: { proviant: 2 } }), A("Forschungsbuch lesen", { fx: "reisebuch:meer" })] }
  };
  function einbauen(){
    const J = window.KlassenHofInnen; if (!J || !J._ZWECK) return setTimeout(einbauen, 50);
    Object.assign(J._ZWECK, ZWECK); if (J.PREIS_NEU) Object.assign(J.PREIS_NEU, { proviant: 6, zeitkristall: 30 });
  }
  einbauen();

  /* ---------- Ziele ---------- */
  const Z = (id, name, lv, lohn, probe, wissen, frage) => ({ id, name, lv, lohn, probe, wissen, frage });
  const REISEN = {
    hafen: { geb: "hafen", titel: "Mit dem Segelschiff", fahrzeug: "Segelschiff «Möwe»", kosten: { proviant: 1 }, buch: "Logbuch der Klasse", wohin: "Wohin segeln wir?", tun: "Fundstücke sammeln", hin: n => `Wir segeln zur ${n} …`, da: n => `Angekommen auf der ${n}!`, heim: "Heimsegeln",
      ziele: [
        Z("moewe", "Möweninsel", 12, 10, "Muschel", ["Möwen können Salzwasser trinken. Eine Drüse über den Augen spült das Salz wieder hinaus.", "Bei Ebbe zieht sich das Meer zurück, bei Flut kommt es wieder. Das passiert etwa zweimal am Tag.", "Seehunde ruhen sich gern auf Sandbänken aus und wärmen sich in der Sonne."], ["Wie oft kommt die Flut ungefähr an einem Tag?", ["etwa zweimal", "einmal pro Woche", "jede Stunde"]]),
        Z("palmen", "Palmeninsel", 13, 12, "Kokosnuss", ["Kokosnüsse können übers Meer schwimmen und an einem anderen Strand zu einer neuen Palme keimen.", "Korallenriffe werden von winzigen Tieren gebaut, den Korallenpolypen.", "In der Nähe des Äquators ist es das ganze Jahr über warm."], ["Wer baut ein Korallenriff?", ["winzige Tiere, die Korallenpolypen", "die Fische", "die Menschen"]]),
        Z("vulkan", "Vulkaninsel", 15, 14, "Lavastein", ["Viele Inseln sind aus Vulkanen entstanden, zum Beispiel Island und Hawaii.", "Unter der Erde heisst das flüssige Gestein Magma. Wenn es aus dem Vulkan fliesst, heisst es Lava.", "Erkaltete Lava wird zu dunklem Gestein, zum Beispiel zu Basalt."], ["Wie heisst flüssiges Gestein, das aus dem Vulkan fliesst?", ["Lava", "Granit", "Sandstein"]]),
        Z("schildkroete", "Schildkröteninsel", 17, 16, "Treibholz", ["Riesenschildkröten können über 100 Jahre alt werden.", "Meeresschildkröten legen ihre Eier am Strand in den Sand.", "Auf manchen Inseln leben Tiere, die es sonst nirgends auf der Welt gibt."], ["Wo legen Meeresschildkröten ihre Eier hin?", ["in den Sand am Strand", "ins tiefe Wasser", "auf Bäume"]]),
        Z("eis", "Eisinsel", 19, 18, "Eisprobe", ["Eisberge bestehen aus Süsswasser, obwohl sie im salzigen Meer schwimmen.", "Von einem Eisberg sieht man nur etwa einen Zehntel. Der Rest ist unter Wasser.", "Eisbären haben unter dem hellen Fell eine schwarze Haut. So speichern sie die Wärme der Sonne."], ["Wie viel von einem Eisberg sieht man über dem Wasser?", ["etwa einen Zehntel", "die Hälfte", "den ganzen Eisberg"]]),
        Z("leuchtturm", "Leuchtturminsel", 22, 20, "Flaschenpost", ["Ein Leuchtturm zeigt den Schiffen nachts mit seinem Licht den Weg.", "Jeder Leuchtturm blinkt in seinem eigenen Rhythmus. So wissen die Seeleute, wo sie sind.", "Früher fanden Seefahrer den Weg mit dem Kompass und mit den Sternen."], ["Wozu dient ein Leuchtturm?", ["Er zeigt den Schiffen nachts den Weg", "Er misst den Wind", "Er fängt Fische"]])
      ] },
    luft: { geb: "luftschiffhalle", titel: "Mit dem Luftschiff", fahrzeug: "Luftschiff «Säntisvogel»", kosten: { proviant: 1 }, buch: "Flugbuch der Klasse", wohin: "Über welchen Kanton fliegen wir?", tun: "Sehenswürdigkeiten fotografieren", hin: n => `Wir fliegen nach ${n} …`, da: n => `Wir schweben über ${n}!`, heim: "Heimfliegen",
      ziele: [
        Z("ai", "Appenzell Innerrhoden", 15, 10, "Foto vom Säntis", ["Der Säntis ist mit 2502 Metern der höchste Berg im Alpstein.", "Appenzell Innerrhoden hat am wenigsten Einwohner von allen Kantonen der Schweiz.", "An der Landsgemeinde stimmen die Leute unter freiem Himmel ab, mit erhobener Hand."], ["Wie heisst der Hauptort von Appenzell Innerrhoden?", ["Appenzell", "Herisau", "Trogen"]]),
        Z("sg", "St. Gallen", 15, 10, "Foto vom Stiftsbezirk", ["Die Stiftsbibliothek in St. Gallen ist eine der ältesten Bibliotheken der Welt.", "Der Stiftsbezirk St. Gallen gehört zum Welterbe der UNESCO.", "Der Kanton St. Gallen grenzt an den Bodensee."], ["Was in St. Gallen gehört zum Welterbe der UNESCO?", ["der Stiftsbezirk", "der Bahnhof", "das Fussballstadion"]]),
        Z("lu", "Luzern", 17, 12, "Foto der Kapellbrücke", ["Die Kapellbrücke ist eine der ältesten gedeckten Holzbrücken Europas.", "Der Vierwaldstättersee grenzt an die Kantone Luzern, Uri, Schwyz, Obwalden und Nidwalden.", "Auf den Pilatus fährt die steilste Zahnradbahn der Welt."], ["Wie heisst die berühmte Holzbrücke in Luzern?", ["Kapellbrücke", "Teufelsbrücke", "Rheinbrücke"]]),
        Z("ur", "Uri", 18, 12, "Foto vom Telldenkmal", ["In Altdorf steht das Denkmal von Wilhelm Tell und seinem Sohn.", "Die Teufelsbrücke führt durch die wilde Schöllenenschlucht.", "Ein Teil des Vierwaldstättersees heisst Urnersee."], ["Wie heisst der Hauptort von Uri?", ["Altdorf", "Andermatt", "Flüelen"]]),
        Z("zh", "Zürich", 19, 14, "Foto vom Zürichsee", ["Zürich ist die Stadt mit den meisten Einwohnern der Schweiz.", "Durch die Stadt Zürich fliessen die Limmat und die Sihl.", "Der Flughafen Zürich ist der grösste Flughafen der Schweiz."], ["Welche Stadt der Schweiz hat am meisten Einwohner?", ["Zürich", "Bern", "Basel"]]),
        Z("be", "Bern", 20, 14, "Foto vom Bundeshaus", ["Im Bundeshaus in Bern tagen das Parlament und der Bundesrat.", "Der Zytglogge ist ein berühmter Uhrturm in der Berner Altstadt.", "Im Bärenpark an der Aare leben Bären."], ["Wo tagt das Schweizer Parlament?", ["im Bundeshaus in Bern", "im Rathaus von Zürich", "in Genf am See"]]),
        Z("gr", "Graubünden", 22, 16, "Foto vom Nationalpark", ["Graubünden ist der grösste Kanton der Schweiz.", "In Graubünden spricht man Deutsch, Rätoromanisch und Italienisch.", "Der Schweizerische Nationalpark liegt im Engadin."], ["Wie heisst der Hauptort von Graubünden?", ["Chur", "Davos", "St. Moritz"]]),
        Z("ti", "Tessin", 24, 16, "Foto der Burgen", ["Im Tessin spricht man Italienisch.", "Bellinzona hat drei Burgen. Sie gehören zum Welterbe der UNESCO.", "Der Gotthard-Basistunnel ist mit 57 Kilometern der längste Eisenbahntunnel der Welt."], ["Wie heisst der Hauptort des Tessins?", ["Bellinzona", "Lugano", "Locarno"]]),
        Z("vs", "Wallis", 26, 18, "Foto vom Matterhorn", ["Das Matterhorn ist 4478 Meter hoch.", "Der Aletschgletscher ist der grösste Gletscher der Alpen.", "Die Rhone entspringt im Wallis am Rhonegletscher."], ["Wie heisst der Hauptort des Wallis?", ["Sitten", "Zermatt", "Brig"]]),
        Z("ge", "Genf", 28, 18, "Foto vom Jet d'eau", ["Der Jet d'eau im Genfersee spritzt das Wasser etwa 140 Meter hoch.", "In Genf haben viele internationale Organisationen ihren Sitz, zum Beispiel das Rote Kreuz.", "In Genf spricht man Französisch."], ["Welche Sprache spricht man in Genf?", ["Französisch", "Italienisch", "Rätoromanisch"]])
      ] },
    zeit: { geb: "zeitlabor", titel: "Mit der Zeitmaschine", fahrzeug: "Zeitkapsel", kosten: { zeitkristall: 1 }, buch: "Zeitbuch der Klasse", wohin: "In welche Zeit reisen wir?", tun: "Funde sammeln", hin: n => `Die Zeitkapsel reist in die Zeit: ${n} …`, da: n => `Angekommen: ${n}!`, heim: "Zurück in die Gegenwart",
      ziele: [
        Z("dino", "Zeit der Dinosaurier", 20, 16, "Fossil", ["Die Dinosaurier lebten vor über 66 Millionen Jahren, lange bevor es Menschen gab.", "Der Tyrannosaurus war ein grosser Fleischfresser mit winzigen Armen.", "Die Vögel stammen von Dinosauriern ab."], ["Lebten Menschen zur Zeit der Dinosaurier?", ["Nein, Menschen gab es erst viel später", "Ja, zusammen mit ihnen", "Nur in Europa"]]),
        Z("stein", "Steinzeit", 21, 16, "Faustkeil", ["In der Steinzeit machten die Menschen Werkzeuge aus Stein, Knochen und Holz.", "Steinzeitmenschen malten Tiere an die Wände von Höhlen.", "Sie lebten als Jäger und Sammler und zogen den Tieren nach."], ["Woraus waren die Werkzeuge in der Steinzeit?", ["aus Stein, Knochen und Holz", "aus Eisen", "aus Plastik"]]),
        Z("pfahl", "Pfahlbauer", 23, 18, "Tonscherbe", ["Die Pfahlbauer bauten ihre Häuser an Seeufern, zum Beispiel am Bodensee und am Zürichsee.", "Die Pfahlbauten rund um die Alpen gehören zum Welterbe der UNESCO.", "Die Pfahlbauer waren schon Bauern: Sie pflanzten Getreide an und hielten Tiere."], ["Wo bauten die Pfahlbauer ihre Häuser?", ["an Seeufern", "auf Berggipfeln", "in Höhlen"]]),
        Z("aegypten", "Alte Ägypter", 25, 18, "Papyrus", ["Die grosse Pyramide von Gizeh ist über 4500 Jahre alt.", "Die alten Ägypter schrieben mit Bildzeichen, den Hieroglyphen.", "Der Nil brachte jedes Jahr Hochwasser und fruchtbaren Schlamm für die Felder."], ["Wie heisst die Bilderschrift der alten Ägypter?", ["Hieroglyphen", "Runen", "Blindenschrift"]]),
        Z("roemer", "Römer", 27, 20, "Römermünze", ["Vor etwa 2000 Jahren gehörte das Gebiet der heutigen Schweiz zum Römischen Reich.", "In Augusta Raurica bei Basel kann man ein römisches Theater besichtigen.", "Die Römer bauten lange, gerade Strassen und Wasserleitungen."], ["Welche römische Stadt kann man bei Basel besuchen?", ["Augusta Raurica", "Pompeji", "Rom"]]),
        Z("mittelalter", "Mittelalter", 30, 22, "Siegel", ["Im Mittelalter bauten Adlige Burgen auf Hügeln, damit man sie gut verteidigen konnte.", "Mönche schrieben Bücher von Hand ab, zum Beispiel im Kloster St. Gallen.", "1291 schlossen Uri, Schwyz und Unterwalden einen Bund. Das steht im Bundesbrief."], ["Welche Jahreszahl steht auf dem Bundesbrief?", ["1291", "1848", "1515"]])
      ] },
    meer: { geb: "forschungsstation", titel: "Mit dem U-Boot", fahrzeug: "U-Boot «Tiefseeperle»", kosten: { proviant: 1 }, buch: "Forschungsbuch der Klasse", wohin: "Wohin tauchen wir?", tun: "Proben nehmen", hin: n => `Wir tauchen: ${n} …`, da: n => `Angekommen: ${n}!`, heim: "Auftauchen",
      ziele: [
        Z("bodensee", "Bodensee", 26, 14, "Wasserprobe", ["Der Bodensee grenzt an die Schweiz, an Deutschland und an Österreich.", "An der tiefsten Stelle ist der Bodensee etwa 250 Meter tief.", "Im Bodensee leben Fische wie Felchen und Egli."], ["An welche Länder grenzt der Bodensee?", ["Schweiz, Deutschland und Österreich", "Schweiz, Italien und Frankreich", "nur an die Schweiz"]]),
        Z("riff", "Korallenriff", 27, 16, "Korallensand", ["Das Great Barrier Reef in Australien ist das grösste Korallenriff der Welt.", "Clownfische wohnen zwischen den Armen von Seeanemonen. Die Anemone nesselt sie nicht.", "Korallen brauchen warmes, klares Wasser und viel Licht."], ["Wo wohnt der Clownfisch?", ["in einer Seeanemone", "in einer Muschel", "im Sand vergraben"]]),
        Z("kelp", "Tangwald", 29, 18, "Tangblatt", ["Riesentang kann an einem einzigen Tag über einen halben Meter wachsen.", "Seeotter wickeln sich beim Schlafen in Tang ein, damit sie nicht wegtreiben.", "Seeigel fressen Tang. Zu viele Seeigel können einen ganzen Tangwald abfressen."], ["Warum wickeln sich Seeotter in Tang ein?", ["damit sie beim Schlafen nicht wegtreiben", "weil sie Tang essen", "um sich zu verkleiden"]]),
        Z("tiefsee", "Tiefsee", 31, 20, "Tiefseeschlamm", ["In der Tiefsee ist es stockdunkel. So weit hinunter kommt kein Sonnenlicht.", "Der Anglerfisch lockt seine Beute mit einem leuchtenden Köder an.", "Der Marianengraben ist fast 11 Kilometer tief, die tiefste Stelle der Meere."], ["Wie lockt der Anglerfisch seine Beute an?", ["mit einem leuchtenden Köder", "mit lautem Gesang", "mit bunten Flossen im Sonnenlicht"]]),
        Z("eismeer", "Eismeer", 33, 22, "Krill", ["Robben machen Atemlöcher ins Meereis, damit sie unter dem Eis jagen können.", "Der lange Spiess des Narwals ist ein Zahn.", "Krill sind winzige Krebse. Riesige Wale fressen davon jeden Tag tonnenweise."], ["Was ist der lange Spiess des Narwals?", ["ein Zahn", "seine Nase", "ein Horn auf dem Kopf"]]),
        Z("wrack", "Schiffswrack", 35, 24, "alte Glocke", ["Auf alten Wracks wachsen mit der Zeit Muscheln, Schwämme und Korallen.", "Forscherinnen und Forscher untersuchen Wracks, um mehr über die Vergangenheit zu lernen.", "Unter Wasser verschwindet das rote Licht zuerst. Darum sieht in der Tiefe alles blau aus."], ["Warum sieht unter Wasser alles blau aus?", ["Das rote Licht verschwindet zuerst", "Das Wasser ist blau angemalt", "Wegen der vielen Fische"]])
      ] }
  };
  const sachName = k => (H.SACHEN[k] || { name: k }).name;
  const buchVon = art => { const S = I().S; S.reisen = S.reisen || {}; S.reisen[art] = S.reisen[art] || {}; return S.reisen[art]; };

  /* ---------- Pixel-Helfer ---------- */
  let g = null; const r = (x, y, w, h, f) => I().R(g, Math.round(x), Math.round(y), w, h, f), ov = (x, y, a, b, f) => I().oval(g, x, y, a, b, f), kr = (x, y, a, f) => I().kreis(g, x, y, a, f);
  function himmel(farben, bis = Hh){ r(0, 0, W, Hh, farben[farben.length - 1]); const n = farben.length, h = Math.ceil(bis / n); farben.forEach((f, i) => r(0, i * h, W, h + 1, f)); }
  function wolke(x, y, s, f = "#f8f8f8"){ ov(x, y, 9 * s, 3 * s, f); ov(x - 5 * s, y + 1, 6 * s, 2 * s, f); ov(x + 6 * s, y, 6 * s, 3 * s, f); ov(x + 1, y - 2 * s, 5 * s, 3 * s, f); }
  function berge(y0, f, seed, hoch, schnee){ for (let x = 0; x < W; x++){ const h = Math.round(hoch * (.55 + .45 * Math.sin(x / 23 + seed) * Math.cos(x / 41 + seed * 2)) + Math.sin(x / 7 + seed) * 2); r(x, y0 - h, 1, h + 1, f); if (schnee && h > hoch * .78) r(x, y0 - h, 1, Math.round((h - hoch * .78) * .8) + 1, "#f4f8fc"); } }
  function wellen(y0, f, t, h = Hh){ r(0, y0, W, h - y0, f[0]); for (let k = 0; k < 40; k++){ const x = ((k * 53 + t / (20 + (k % 3) * 10)) % (W + 20)) - 10, y = y0 + 3 + (k * 29) % Math.max(4, h - y0 - 4); r(x, y, 5 + k % 4, 1, f[1 + (k % 2)]); } }
  function palme(x, y, s = 1){ for (let k = 0; k < 22 * s; k++) r(x + Math.round(Math.sin(k / 9) * 3), y - k, 3, 1, k % 4 ? "#a8743f" : "#8a5a32"); const tx = x + Math.round(Math.sin(22 * s / 9) * 3), ty = y - 22 * s; for (const [dx, dy] of [[-10, 3], [10, 3], [-7, -3], [7, -3], [0, -5]]){ I().linie(g, tx, ty, tx + dx, ty + dy, "#2e7a2a"); I().linie(g, tx, ty + 1, tx + dx, ty + dy + 2, "#4e9a3a"); } r(tx - 1, ty + 1, 3, 3, "#6a4228"); }
  function haus(x, y, w, h, wand, dach, fenster = true){ r(x, y - h, w, h, wand); r(x - 1, y - h - 4, w + 2, 4, dach); r(x + 1, y - h - 6, w - 2, 2, dach); if (fenster) for (let fx = x + 2; fx < x + w - 2; fx += 5) r(fx, y - h + 3, 2, 2, "#3a4a6a"); r(x + Math.floor(w / 2) - 1, y - 4, 3, 4, "#6a4228"); }
  function fisch(x, y, f, dir, gross = 1){ ov(x, y, 4 * gross, 2 * gross, f); r(x - dir * (5 * gross) - (dir < 0 ? 0 : 2), y - 2 * gross, 2, 4 * gross, f); r(x + dir * 2 * gross, y - 1, 1, 1, "#1a1a1a"); }
  function blasen(t, n = 14){ for (let k = 0; k < n; k++){ const x = (k * 47) % W + Math.sin(t / 500 + k) * 3, y = Hh - ((t / 18 + k * 37) % Hh); r(x, y, 2, 2, "#c8e8f880"); } }
  function strahlen(t){ g.save(); g.globalAlpha = .08; g.fillStyle = "#e8f8ff"; for (let k = 0; k < 4; k++){ const x = 30 + k * 60 + Math.sin(t / 3000 + k) * 10; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 50, Hh); g.lineTo(x + 20, Hh); g.fill(); } g.restore(); }
  const fels = (x, y, w, h, art, seed) => g.drawImage(I().felsBild(seed || x * 7 + y, w, h, art), x, y - h);

  /* ---------- Fahrzeuge ---------- */
  function schiff(x, y, t){ const wog = Math.round(Math.sin(t / 400) * 1.5); y += wog;
    r(x - 16, y - 6, 32, 6, "#8a5a32"); r(x - 14, y, 28, 2, "#6a4228"); r(x - 16, y - 7, 32, 2, "#c8955a"); r(x - 12, y - 4, 3, 2, "#3a2a1a"); r(x - 4, y - 4, 3, 2, "#3a2a1a"); r(x + 4, y - 4, 3, 2, "#3a2a1a");
    r(x - 1, y - 34, 2, 28, "#6a4228"); for (let k = 0; k < 22; k++) r(x + 1, y - 32 + k, Math.round(4 + k * .6), 1, k % 7 === 6 ? "#e0d8c8" : "#f8f4ec"); for (let k = 0; k < 14; k++) r(x - 2 - Math.round(k * .7), y - 22 + k, Math.round(k * .7) + 1, 1, "#f0ece0");
    r(x + 1, y - 38, 7, 4, "#d83a2e"); r(x + 1, y - 37, 7, 1, "#f8f8f8"); }
  function luftschiff(x, y, t){ const sch = Math.round(Math.sin(t / 700) * 2); y += sch;
    ov(x, y, 30, 10, "#b8bcc8"); ov(x, y - 2, 28, 7, "#d8dce4"); ov(x - 6, y - 5, 14, 2, "#f0f4f8"); for (let k = -20; k <= 20; k += 10) r(x + k, y - 9 + Math.abs(k) / 6, 1, 18 - Math.abs(k) / 3, "#a8acb8");
    r(x - 30, y - 1, 5, 2, "#d83a2e"); r(x - 34, y - 6, 4, 12, "#d83a2e"); r(x - 33, y - 5, 2, 10, "#f8f8f8");
    r(x - 8, y + 10, 16, 6, "#8a5a32"); r(x - 7, y + 11, 3, 2, "#8ac8f0"); r(x - 2, y + 11, 3, 2, "#8ac8f0"); r(x + 3, y + 11, 3, 2, "#8ac8f0"); I().linie(g, x - 6, y + 10, x - 10, y + 6, "#6a6a74"); I().linie(g, x + 6, y + 10, x + 10, y + 6, "#6a6a74");
    const p = Math.floor(t / 60) % 2; r(x + 9, y + 11 + p, 1, 3 - p, "#3a3a44"); r(x + 9, y + 12, 2, 1, "#3a3a44"); }
  function kapsel(x, y, t){ const leuchten = Math.floor(t / 200) % 2;
    kr(x, y, 14, "#4a3a6a"); kr(x, y, 12, "#8a7ab0"); kr(x - 3, y - 3, 6, "#a898d0"); kr(x, y, 6, "#1e1430"); kr(x, y, 5, leuchten ? "#c8a8f8" : "#a87ae8");
    const a = t / 300; I().linie(g, x, y, x + Math.round(Math.sin(a) * 4), y - Math.round(Math.cos(a) * 4), "#f8f0ff"); for (let k = 0; k < 8; k++){ const w = k / 8 * Math.PI * 2; r(x + Math.round(Math.cos(w) * 13), y + Math.round(Math.sin(w) * 13), 2, 2, k % 2 ? "#f0c040" : "#4ae0c0"); }
    r(x - 10, y + 13, 4, 4, "#3a3a44"); r(x + 6, y + 13, 4, 4, "#3a3a44"); }
  function uboot(x, y, t){ const sch = Math.round(Math.sin(t / 600) * 1.5); y += sch;
    ov(x, y, 24, 8, "#c89020"); ov(x, y - 1, 22, 6, "#f0c040"); ov(x - 6, y - 4, 10, 2, "#f8e080"); r(x - 4, y - 14, 10, 7, "#e0b030"); r(x - 4, y - 14, 10, 1, "#f8e080"); r(x + 2, y - 19, 1, 5, "#6a6a74"); r(x + 2, y - 19, 4, 1, "#6a6a74");
    for (const dx of [-12, -2, 8]){ kr(x + dx, y, 3, "#5a5a64"); kr(x + dx, y, 2, "#8ae0f8"); }
    const p = Math.floor(t / 80) % 3; r(x - 27, y - 3 + p, 2, 6 - p * 2, "#5a5a64"); r(x - 25, y - 1, 2, 2, "#5a5a64"); r(x + 22, y - 1, 6, 2, "#f8f0a0"); }

  /* ---------- Szenen ---------- */
  const PUNKTE = { land: [[70, 118], [140, 110], [208, 122]], luft: [[58, 116], [130, 104], [204, 118]], meer: [[60, 112], [136, 84], [206, 116]] };
  const SZENE = {
    moewe: t => { himmel(["#8ac8f0", "#a8d8f4", "#c8e8f8"], 80); wolke(60, 20, 1); wolke(190, 30, 1.2); wellen(80, ["#3e7ad0", "#6a9ae0", "#2e5ab8"], t); ov(150, 104, 90, 22, "#e0c890"); ov(150, 100, 80, 16, "#ecd8a8"); fels(160, 102, 22, 16, "grau", 4); fels(120, 106, 14, 10, "grau", 9); for (let k = 0; k < 3; k++){ const x = (t / 30 + k * 90) % W, y = 30 + k * 9 + Math.sin(t / 300 + k) * 3, fl = Math.floor(t / 200 + k) % 2; r(x, y, 3, 1, "#f8f8f8"); r(x - 3, y - fl, 3, 1, "#f8f8f8"); r(x + 3, y - fl, 3, 1, "#f8f8f8"); } ov(206, 118, 8, 3, "#8a8a84"); ov(208, 116, 4, 2, "#a8a8a0"); },
    palmen: t => { himmel(["#58b0f0", "#7ac4f4", "#a8dcf8"], 76); kr(210, 22, 10, "#fff0a0"); wellen(76, ["#2ab0c0", "#6ad8d8", "#1a90a8"], t); ov(140, 102, 100, 24, "#f0dca0"); ov(140, 98, 90, 18, "#f8e8b8"); palme(100, 100); palme(170, 96, 1.2); palme(130, 98, .8); kr(176, 72, 2, "#6a4228"); for (let k = 0; k < 6; k++) r(40 + k * 34, 124 + (k % 2) * 6, 4, 2, k % 2 ? "#e86a8a" : "#f0a040"); },
    vulkan: t => { himmel(["#a8b8c8", "#c8b8a8", "#e0c8a0"], 80); for (let k = 0; k < 5; k++){ const p = ((t / 1600 + k / 5) % 1); ov(150 + k * 4 + p * 30, 26 - p * 22, 8 + p * 12, 4 + p * 6, `rgba(90,86,90,${.7 - p * .6})`); } wellen(84, ["#2e5a90", "#4a7ab0", "#1e4070"], t);
      for (let x = 70; x < 230; x++){ const h = Math.max(0, 58 - Math.abs(x - 150) * .78); r(x, 92 - h, 1, h, x < 150 ? "#4a4248" : "#3a3238"); } r(140, 34, 20, 4, "#e05020"); const fl = Math.floor(t / 150) % 3; r(146 - fl, 30, 8 + fl * 2, 4, "#f8a020"); for (let k = 0; k < 6; k++) r(150 - k * 3 + (k % 2) * 6, 38 + k * 9, 3, 9, "#e05020"); ov(150, 104, 96, 18, "#2a2428"); fels(80, 112, 12, 8, "dunkel", 3); fels(200, 116, 14, 9, "dunkel", 5); },
    schildkroete: t => { himmel(["#78c0e8", "#98d0f0", "#b8e0f4"], 78); wolke(70, 24, 1); wellen(78, ["#2a90c0", "#5ab8e0", "#1a70a0"], t); ov(140, 104, 104, 22, "#c8b080"); ov(140, 100, 94, 16, "#d8c898"); fels(170, 100, 18, 12, "dunkel", 7); for (const [x, y, s] of [[100, 112, 1], [190, 118, .8]]){ const sx = x + Math.round(Math.sin(t / 2000 + x) * 4); ov(sx, y, 10 * s, 6 * s, "#6a5a32"); ov(sx, y - 1, 8 * s, 5 * s, "#8a7a4a"); for (let k = -1; k <= 1; k++) r(sx + k * 4 * s, y - 2 * s, 2, 2, "#5a4a2a"); ov(sx + 11 * s, y - 1, 3, 2, "#7a8a4a"); r(sx + 12 * s, y - 2, 1, 1, "#1a1a1a"); } palme(60, 98, .9); },
    eis: t => { himmel(["#c8d8f0", "#d8e4f4", "#e8f0f8"], 80); wellen(80, ["#2e5a90", "#5a8ab8", "#1e4070"], t); for (const [x, w, h] of [[60, 30, 40], [170, 46, 56], [230, 20, 24]]){ for (let k = 0; k < w; k++){ const hh = Math.round(h * (1 - Math.abs(k - w / 2) / (w / 2)) ** .6); r(x - w / 2 + k, 84 - hh, 1, hh, k < w / 2 ? "#f4f8fc" : "#c8d8e8"); } } ov(140, 110, 90, 14, "#e8f0f8"); ov(140, 108, 84, 10, "#f8fcff");
      const bx = 150 + Math.round(Math.sin(t / 3000) * 10); ov(bx, 104, 10, 5, "#f0ece0"); ov(bx + 9, 101, 4, 3, "#f0ece0"); r(bx + 12, 100, 1, 1, "#1a1a1a"); for (const dx of [-6, -2, 3, 7]) r(bx + dx, 108, 2, 3, "#e0dcd0"); },
    leuchtturm: t => { const nacht = true; himmel(["#1e2c54", "#2a3a6a", "#3a4a7a"], 80); for (let k = 0; k < 30; k++) r((k * 97) % W, (k * 37) % 70, 1, 1, "#f8f0dc"); wellen(84, ["#1a2a50", "#2e4070", "#14204a"], t); ov(170, 104, 80, 18, "#5a5a64"); fels(140, 104, 20, 12, "dunkel", 11); fels(200, 108, 16, 10, "dunkel", 13);
      for (let k = 0; k < 50; k++) r(166 + k * .04, 98 - k, 9 - k * .06, 1, Math.floor(k / 8) % 2 ? "#d83a2e" : "#f8f8f8"); r(164, 44, 13, 6, "#3a3a44"); r(166, 45, 9, 4, "#fff4a0"); r(163, 42, 15, 2, "#2a2a32"); void nacht;
      g.save(); g.globalAlpha = .18; g.fillStyle = "#fff4a0"; const a = t / 900; g.beginPath(); g.moveTo(170, 47); g.lineTo(170 + Math.cos(a) * 200, 47 + Math.sin(a) * 30 - 10); g.lineTo(170 + Math.cos(a) * 200, 47 + Math.sin(a) * 30 + 10); g.fill(); g.restore(); },
    /* Kantone: Blick vom Luftschiff */
    ai: t => { himmel(["#8ac8f0", "#a8d8f4", "#c8e8f8"], 90); wolke(50, 18, 1); berge(70, "#8a8a94", 1, 40, true); r(60, 26, 2, 8, "#d8d8e0"); r(58, 26, 6, 2, "#c8c8d0"); berge(90, "#5a9a4a", 3, 18); r(0, 90, W, Hh - 90, "#6ab04a"); for (let k = 0; k < 6; k++) haus(30 + k * 34, 120 + (k % 2) * 6, 12, 8, ["#f8f0dc", "#e8c890", "#f0e0c0"][k % 3], "#6a4228"); r(126, 104, 6, 18, "#e8e0d0"); r(125, 98, 8, 6, "#6a4228"); r(128, 94, 2, 4, "#6a4228"); },
    sg: t => { himmel(["#98c8ec", "#b0d8f0", "#c8e4f4"], 80); berge(82, "#7aa86a", 5, 20); r(0, 82, W, Hh, "#7ab05a"); r(0, 82, W, 6, "#5a8ab8"); for (let k = 0; k < 8; k++) haus(10 + k * 30, 128 + (k % 3) * 3, 14, 10, ["#f0e0c0", "#e8d0a8", "#f8f0e0"][k % 3], "#a83a2e"); r(110, 92, 40, 26, "#f0e8d8"); r(110, 88, 40, 4, "#6a4228"); for (const tx of [104, 150]){ r(tx, 66, 8, 52, "#e8e0d0"); r(tx - 1, 60, 10, 6, "#4a7a5a"); r(tx + 3, 54, 2, 6, "#4a7a5a"); } for (let k = 0; k < 6; k++) r(114 + k * 6, 98, 3, 6, "#3a4a6a"); },
    lu: t => { himmel(["#88c4ec", "#a8d4f0", "#c4e4f4"], 70); berge(70, "#6a7a8a", 7, 34, true); r(0, 70, W, Hh, "#3e7ad0"); for (let k = 0; k < 20; k++) r((k * 53 + t / 40) % W, 74 + (k * 13) % 30, 6, 1, "#6a9ae0"); r(0, 112, W, Hh - 112, "#6ab04a");
      for (let k = 0; k < 7; k++) haus(10 + k * 36, 136, 14, 12, ["#f0e0c0", "#e8c890"][k % 2], "#a83a2e"); for (let x = 40; x < 200; x += 2){ const y = 96 + Math.round(Math.sin((x - 40) / 50) * 4); r(x, y, 2, 2, "#8a5a32"); r(x, y - 4, 2, 2, "#a83a2e"); if (x % 12 === 0) r(x, y - 3, 1, 3, "#6a4228"); } r(110, 82, 10, 16, "#a8743f"); r(108, 78, 14, 4, "#6a4228"); },
    ur: t => { himmel(["#88c0ea", "#a4d0f0", "#c0e0f4"], 60); berge(60, "#5a6a7a", 2, 40, true); berge(84, "#4a7a4a", 9, 28); r(0, 84, W, Hh, "#5a9a4a"); r(0, 84, W, 10, "#3e7ad0"); for (let k = 0; k < 4; k++) haus(30 + k * 50, 132, 14, 10, "#f0e0c0", "#5e3a22");
      r(124, 102, 12, 4, "#8a8a94"); r(126, 92, 3, 10, "#a8a8b0"); r(131, 96, 2, 6, "#a8a8b0"); kr(127, 89, 2, "#a8a8b0"); r(128, 84, 1, 6, "#6a4228"); kr(132, 94, 1, "#a8a8b0"); },
    zh: t => { himmel(["#90c4ec", "#acd4f0", "#c8e4f4"], 60); berge(60, "#8a9aa8", 4, 16, true); r(0, 60, W, Hh, "#3e7ad0"); for (let k = 0; k < 24; k++) r((k * 47 + t / 30) % W, 64 + (k * 11) % 30, 5, 1, "#6a9ae0"); r(0, 96, W, Hh - 96, "#6ab04a");
      for (let k = 0; k < 12; k++) haus(4 + k * 21, 140 - (k % 3) * 4, 16, 14 + (k % 4) * 4, ["#f0e0c0", "#e8d0a8", "#d8c8b8", "#f8f0e0"][k % 4], k % 2 ? "#a83a2e" : "#5a5a64"); for (const tx of [90, 104]){ r(tx, 74, 8, 44, "#e8e0d0"); r(tx - 1, 66, 10, 8, "#4a7a5a"); } const sch = (t / 40) % (W + 30) - 30; r(sch, 80, 14, 3, "#f8f8f8"); r(sch + 4, 77, 5, 3, "#d83a2e"); },
    be: t => { himmel(["#8cc4ec", "#a8d4f0", "#c4e4f4"], 60); berge(60, "#8a9aa8", 6, 28, true); r(0, 60, W, Hh, "#6ab04a"); for (let x = 0; x < W; x++){ const y = 104 + Math.round(Math.sin(x / 30) * 8); r(x, y, 1, 8, "#4ab0c0"); }
      r(96, 70, 64, 26, "#d8c8a0"); r(96, 66, 64, 4, "#4a7a5a"); ov(128, 62, 14, 10, "#4a7a5a"); r(126, 50, 4, 4, "#f0c040"); for (let k = 0; k < 8; k++) r(100 + k * 8, 76, 3, 8, "#3a4a6a"); r(118, 86, 20, 10, "#8a5a32"); r(40, 82, 12, 22, "#e0c890"); r(38, 76, 16, 6, "#5e3a22"); kr(46, 88, 4, "#3a3a44"); kr(46, 88, 3, "#f0c040");
      const bx = 200 + Math.round(Math.sin(t / 2000) * 10); ov(bx, 130, 7, 4, "#6a4228"); ov(bx + 6, 128, 3, 3, "#6a4228"); r(bx + 8, 127, 1, 1, "#1a1a1a"); },
    gr: t => { himmel(["#7ab8e8", "#98ccf0", "#b8dcf4"], 50); berge(56, "#6a6a7a", 8, 44, true); berge(84, "#3e6a3e", 2, 34); r(0, 84, W, Hh, "#4e8a3a"); for (let k = 0; k < 14; k++) g.drawImage(I().baumBild("tanne", k % 5), (k * 41) % W - 8, 86 + (k * 23) % 40); const hx = 180 + Math.round(Math.sin(t / 2500) * 14); ov(hx, 128, 8, 4, "#a8743f"); r(hx - 6, 120, 2, 6, "#e8d8b0"); r(hx + 4, 120, 2, 6, "#e8d8b0"); ov(hx + 9, 126, 3, 3, "#a8743f"); },
    ti: t => { himmel(["#58aaf0", "#7ac0f4", "#a0d4f8"], 60); kr(220, 20, 9, "#fff0a0"); berge(70, "#7a8a6a", 3, 30); r(0, 70, W, Hh, "#7ab04a"); r(0, 120, W, 24, "#3e8ad0"); for (const [x, y] of [[60, 98], [130, 78], [200, 94]]){ r(x - 10, y - 18, 20, 18, "#c8b890"); for (let k = 0; k < 5; k++) r(x - 10 + k * 4, y - 22, 3, 4, "#c8b890"); r(x - 4, y - 32, 8, 14, "#b8a880"); for (let k = 0; k < 3; k++) r(x - 4 + k * 3, y - 35, 2, 3, "#b8a880"); } for (let x = 60; x < 200; x++) r(x, 92 - Math.round(Math.sin((x - 60) / 140 * Math.PI) * 14), 1, 2, "#a89870"); palme(30, 118, .7); },
    vs: t => { himmel(["#6ab0e8", "#8ac4f0", "#acd8f4"], 40); for (let x = 90; x < 170; x++){ const h = Math.round(76 - Math.abs(x - 124) * (x < 124 ? 1.6 : 1.1)); if (h > 0){ r(x, 84 - h, 1, h, x < 124 ? "#8a8a94" : "#6a6a74"); if (h > 50) r(x, 84 - h, 1, Math.round((h - 50) * .7) + 1, "#f4f8fc"); } } berge(96, "#5a7a5a", 5, 24); r(0, 96, W, Hh, "#6aa04a");
      for (let x = 0; x < 90; x++) r(x, 104 + Math.round(Math.sin(x / 12) * 2), 1, 6, "#e0f0f8"); for (let k = 0; k < 5; k++) haus(150 + k * 20, 134, 12, 10, "#8a5a32", "#5e3a22"); },
    ge: t => { himmel(["#8ac4ec", "#a8d4f0", "#c8e4f4"], 60); berge(60, "#8a8a9a", 1, 14, true); r(0, 60, W, Hh, "#3e7ad0"); for (let k = 0; k < 24; k++) r((k * 59 + t / 35) % W, 64 + (k * 13) % 34, 5, 1, "#6a9ae0"); r(0, 108, W, Hh - 108, "#7ab05a"); for (let k = 0; k < 10; k++) haus(6 + k * 25, 140, 18, 16 + (k % 3) * 4, ["#f8f0e0", "#e8d8c0"][k % 2], "#5a5a64");
      const h = 52 + Math.round(Math.sin(t / 200) * 2); for (let k = 0; k < h; k++) r(128 - Math.round(k / 30), 100 - k, 3, 1, k > h - 6 ? "#e8f4ff" : "#c8e8f8"); for (let k = 0; k < 6; k++) r(118 + k * 4, 100 - h + 4 + (k % 3) * 2, 2, 2, "#f0f8ff"); r(120, 100, 16, 2, "#e8e0d0"); },
    /* Zeiten */
    dino: t => { himmel(["#e8a070", "#f0b880", "#f8d0a0"], 80); kr(60, 30, 10, "#fff0a0"); for (let x = 150; x < 240; x++){ const h = Math.max(0, 50 - Math.abs(x - 195) * 1.1); r(x, 84 - h, 1, h, "#5a4a42"); } r(190, 30, 10, 4, "#e05020"); r(0, 84, W, Hh, "#5a8a3a"); for (let k = 0; k < 4; k++) palme(20 + k * 60, 92 + (k % 2) * 4, .8);
      const dx = 120 + Math.round(Math.sin(t / 3000) * 20), st = Math.floor(t / 300) % 2; ov(dx, 108, 18, 8, "#4a7a3a"); ov(dx + 16, 96, 7, 5, "#4a7a3a"); r(dx + 9, 98, 6, 6, "#4a7a3a"); r(dx + 20, 94, 1, 1, "#1a1a1a"); r(dx + 18, 99, 6, 1, "#f8f8f8"); r(dx + 10, 104, 3, 2, "#3a6a2a"); for (let k = 0; k < 14; k++) r(dx - 18 - k, 106 + k * .3, 3, 3, "#4a7a3a"); r(dx - 6, 114, 4, 8 - st, "#3a6a2a"); r(dx + 6, 114, 4, 7 + st, "#3a6a2a");
      ov(200, 126, 10, 5, "#8a8a6a"); for (let k = 0; k < 4; k++) r(196 + k * 3, 124 - k, 2, 2, "#6a6a4a"); },
    stein: t => { himmel(["#98b8d0", "#b0c8d8", "#c8d8e0"], 70); berge(70, "#6a7a6a", 2, 24, true); r(0, 70, W, Hh, "#7a8a5a"); for (let x = 130; x < 256; x++) r(x, 40 + Math.abs(Math.sin(x / 14)) * 8, 1, 84, x % 9 ? "#6a6a74" : "#5a5a64"); ov(190, 108, 30, 22, "#1e181c"); r(176, 96, 3, 2, "#c84a2a"); r(180, 94, 6, 3, "#c84a2a"); r(186, 96, 2, 3, "#c84a2a");
      const fl = Math.floor(t / 120) % 3; for (const [dx, dy] of [[-6, -4], [6, -4], [0, -8]]) r(100 + dx, 118 + dy, 2, 6, "#6a4228"); r(96 - fl, 108, 8 + fl * 2, 6, "#f8a020"); r(98, 104 - fl, 4, 5, "#f8d040"); for (let k = 0; k < 3; k++) ov(100 + k * 3, 94 - ((t / 20 + k * 20) % 40), 3, 2, "#a8a8b0a0"); fels(40, 122, 10, 7, "grau", 22); },
    pfahl: t => { himmel(["#a0c8e8", "#b8d8f0", "#d0e4f4"], 60); berge(60, "#6a8a6a", 4, 20); r(0, 60, W, Hh, "#5a9a4a"); r(0, 84, W, Hh - 84, "#4a8ac8"); for (let k = 0; k < 20; k++) r((k * 53 + t / 40) % W, 90 + (k * 17) % 50, 5, 1, "#7ab0e0");
      for (const x of [60, 130, 196]){ for (let k = 0; k < 5; k++) r(x - 12 + k * 6, 84, 2, 26, "#6a4228"); r(x - 16, 80, 34, 4, "#8a5a32"); r(x - 12, 64, 26, 16, "#a8743f"); for (let k = 0; k < 8; k++) r(x - 16 + k * 2, 52 + k * 1.5, 34 - k * 4 + 0, 2, "#c8a050"); r(x - 2, 72, 5, 8, "#3a2a1a"); } ov(100, 120, 14, 3, "#6a4228"); r(92, 118, 14, 2, "#8a5a32"); },
    aegypten: t => { himmel(["#f0c870", "#f8d890", "#f8e8b0"], 80); kr(220, 24, 11, "#fff4c0"); r(0, 80, W, Hh, "#e8c880"); for (let k = 0; k < 30; k++) r((k * 53) % W, 84 + (k * 31) % 56, 3, 1, "#d8b870");
      for (const [x, s] of [[90, 52], [160, 40], [214, 26]]) for (let k = 0; k < s; k++) r(x - k, 84 - s + k, k * 2 + 1, 1, k % 6 === 0 ? "#c8a860" : x === 90 ? "#e0c080" : "#d8b878"); for (let x = 0; x < W; x++) r(x, 128 + Math.round(Math.sin(x / 20) * 2), 1, 6, "#3e8ad0"); palme(30, 126, .7); palme(240, 128, .6);
      const kx = (t / 60) % (W + 40) - 20; ov(kx, 112, 7, 4, "#c8a060"); r(kx - 2, 106, 4, 4, "#c8a060"); r(kx + 5, 104, 3, 6, "#c8a060"); for (const dx of [-5, -1, 3, 6]) r(kx + dx, 115, 1, 5, "#a88040"); },
    roemer: t => { himmel(["#88c4ec", "#a4d4f0", "#c4e4f4"], 70); berge(70, "#7a9a6a", 6, 18); r(0, 70, W, Hh, "#8ab05a"); for (let x = 0; x < W; x += 4) r(x, 124, 3, 3, "#a8a8a0"); r(0, 122, W, 1, "#8a8a84");
      r(90, 64, 80, 6, "#e8e0d0"); for (let k = 0; k < 6; k++) r(94 + k * 14, 70, 6, 40, "#f0e8d8"); for (let k = 0; k < 6; k++) r(94 + k * 14, 70, 1, 40, "#c8c0b0"); r(86, 110, 88, 6, "#e0d8c8"); for (let k = 0; k < 20; k++) r(92 + k * 4, 64 - k * 1.2 + (k > 10 ? (k - 10) * 2.4 : 0), 2, 2, "#d8d0c0"); r(130, 52, 2, 2, "#d8d0c0");
      for (let k = 0; k < 7; k++){ r(10 + k * 12, 78 - k * 2, 3, 30, "#c8c0b0"); } r(8, 74, 84, 4, "#c8c0b0"); },
    mittelalter: t => { himmel(["#90b8e0", "#a8c8e8", "#c0d8f0"], 70); berge(70, "#6a8a5a", 3, 26); r(0, 70, W, Hh, "#5a9a4a"); for (let x = 90; x < 200; x++) r(x, 74 - Math.round(Math.sin((x - 90) / 110 * Math.PI) * 18), 1, 30, "#6a9a4a");
      r(110, 34, 50, 36, "#a8a8b0"); for (let k = 0; k < 7; k++) r(110 + k * 8, 30, 5, 4, "#a8a8b0"); r(150, 16, 16, 54, "#9a9aa4"); for (let k = 0; k < 3; k++) r(150 + k * 6, 12, 4, 4, "#9a9aa4"); r(157, 2, 1, 10, "#6a4228"); r(158, 2, 8, 5, Math.floor(t / 400) % 2 ? "#d83a2e" : "#c82a1e"); r(130, 52, 10, 18, "#3a2a1a"); r(118, 42, 3, 5, "#2a2a32"); r(154, 26, 3, 5, "#2a2a32");
      for (let k = 0; k < 3; k++) haus(20 + k * 30, 130, 16, 12, "#e8d8b8", "#6a4228"); for (let k = 0; k < 6; k++) r(24 + k * 14, 126, 1, 12, "#6a4228"); },
    /* Unterwasser */
    bodensee: t => { himmel(["#2e6a8a", "#245a78", "#1a4a66", "#143a54"]); strahlen(t); r(0, 124, W, 20, "#6a6a4a"); for (let k = 0; k < 20; k++) r((k * 37) % W, 122 + (k % 4), 1, 6 + k % 6, "#4a7a3a"); fels(40, 128, 14, 8, "grau", 31); fels(190, 130, 18, 10, "grau", 33);
      for (let k = 0; k < 5; k++){ const dir = k % 2 ? 1 : -1, x = ((t / (30 + k * 6) * dir + k * 60) % (W + 40) + W + 40) % (W + 40) - 20; fisch(x, 50 + k * 14, k % 2 ? "#a8b0a0" : "#c8b870", dir); } blasen(t, 8); },
    riff: t => { himmel(["#2ab0d8", "#1e98c8", "#1880b0", "#126898"]); strahlen(t); r(0, 126, W, 18, "#e8d8a8"); for (const [x, h, f] of [[20, 30, "#e86a8a"], [50, 20, "#f0a040"], [90, 36, "#a87ae8"], [180, 28, "#e86a8a"], [220, 34, "#f0c040"]]){ for (let k = 0; k < h; k += 2) r(x + Math.round(Math.sin(k / 4) * 3), 126 - k, 3, 2, f); r(x - 6, 126 - h / 2, 6, 2, f); r(x + 3, 126 - h / 1.5, 6, 2, f); }
      const ax = 140; for (let k = 0; k < 9; k++){ const w = Math.sin(t / 300 + k) * 3; I().linie(g, ax - 8 + k * 2, 126, ax - 8 + k * 2 + w, 108, "#f08ac0"); } const cx = ax + Math.round(Math.sin(t / 700) * 10); fisch(cx, 104, "#f08020", 1); r(cx - 1, 102, 1, 5, "#f8f8f8"); r(cx + 2, 103, 1, 3, "#f8f8f8");
      for (let k = 0; k < 6; k++){ const dir = k % 2 ? 1 : -1, x = ((t / (25 + k * 5) * dir + k * 50) % (W + 40) + W + 40) % (W + 40) - 20; fisch(x, 30 + k * 12, ["#f0d040", "#4a9ad8", "#e84a4a"][k % 3], dir); } blasen(t, 10); },
    kelp: t => { himmel(["#2e8a7a", "#227a6a", "#1a6a5a", "#125a4a"]); strahlen(t); r(0, 128, W, 16, "#6a5a3a"); for (let k = 0; k < 12; k++){ const x = 10 + k * 22; for (let y = 128; y > 10 + (k % 3) * 12; y -= 2){ const sw = Math.round(Math.sin(t / 900 + y / 18 + k) * 3); r(x + sw, y, 2, 2, "#6a8a2a"); if (y % 12 === 0) r(x + sw + 2, y, 4, 2, "#8aa83a"); } }
      const ox = 130 + Math.round(Math.sin(t / 2000) * 20); ov(ox, 26, 9, 3, "#6a4a32"); kr(ox + 8, 24, 3, "#8a6a4a"); r(ox + 9, 23, 1, 1, "#1a1a1a"); for (let k = 0; k < 4; k++) kr(30 + k * 60, 132, 3, "#5a2a6a"); blasen(t, 8); },
    tiefsee: t => { himmel(["#0a1a30", "#081428", "#060e20", "#040a18"]); for (let k = 0; k < 20; k++) r((k * 59) % W, (k * 31) % 120, 1, 1, "#4ae0c0" + (Math.floor(t / 300 + k) % 3 ? "60" : "c0")); r(0, 130, W, 14, "#1a1a24"); fels(30, 132, 20, 10, "dunkel", 41); fels(200, 132, 24, 12, "dunkel", 43);
      const ax = 120 + Math.round(Math.sin(t / 2500) * 30), ay = 80; ov(ax, ay, 12, 8, "#2a2a3a"); r(ax + 6, ay + 2, 8, 2, "#e8e8e8"); for (let k = 0; k < 4; k++) r(ax + 6 + k * 2, ay + 1, 1, 2, "#f8f8f8"); r(ax + 6, ay - 3, 2, 2, "#1a1a1a"); I().linie(g, ax + 4, ay - 8, ax + 12, ay - 16, "#4a4a5a"); kr(ax + 13, ay - 17, 2 + (Math.floor(t / 250) % 2), "#c8fff0"); r(ax - 14, ay - 3, 3, 6, "#2a2a3a"); },
    eismeer: t => { himmel(["#5a8ab0", "#3e6a98", "#2e5680", "#204668"]); r(0, 0, W, 12, "#e8f0f8"); for (let x = 0; x < W; x++) r(x, 12, 1, 2 + Math.round(Math.abs(Math.sin(x / 9)) * 4), "#c8d8e8"); r(60, 0, 20, 14, "#5a8ab0"); strahlen(t);
      const nx = ((t / 40) % (W + 60)) - 30; ov(nx, 60, 16, 6, "#8a8a94"); ov(nx, 58, 14, 4, "#a8a8b0"); for (let k = 0; k < 22; k++) r(nx + 14 + k, 58 - k * .15, 1, 1, "#f0ece0"); r(nx + 8, 57, 1, 1, "#1a1a1a"); r(nx - 18, 56, 4, 8, "#8a8a94");
      const rx = 180 + Math.round(Math.sin(t / 1800) * 16); ov(rx, 96, 10, 4, "#5a5a64"); r(rx + 9, 94, 2, 2, "#1a1a1a"); for (let k = 0; k < 30; k++) r((k * 41 + t / 20) % W, 110 + (k * 7) % 30, 1, 1, "#f8b0a0"); },
    wrack: t => { himmel(["#1e5a7a", "#184e6a", "#12405a", "#0e344a"]); strahlen(t); r(0, 126, W, 18, "#8a7a5a"); g.save(); g.translate(130, 118); g.rotate(-.18); r(-60, -14, 120, 18, "#5a3a22"); r(-60, -14, 120, 2, "#7a5a32"); for (let k = 0; k < 6; k++) r(-50 + k * 18, -10, 6, 4, "#2a1a12"); r(-10, -54, 4, 40, "#4a2e1a"); r(-26, -46, 36, 2, "#4a2e1a"); g.restore();
      for (let k = 0; k < 10; k++) r(80 + k * 10, 104 + (k % 3), 3, 3, ["#e86a8a", "#f0a040", "#a87ae8"][k % 3]); kr(186, 112, 5, "#a8863a"); r(184, 104, 4, 4, "#8a6a2a"); for (let k = 0; k < 4; k++){ const dir = k % 2 ? 1 : -1, x = ((t / (35 + k * 6) * dir + k * 70) % (W + 40) + W + 40) % (W + 40) - 20; fisch(x, 40 + k * 16, "#a8c0c8", dir); } blasen(t, 9); }
  };
  const ARTPUNKTE = art => art === "luft" ? PUNKTE.luft : art === "meer" ? PUNKTE.meer : PUNKTE.land;

  /* ---------- Menü: Ziele ---------- */
  const bildC = {};
  function zielBild(id){ if (window.ReiseBild && window.ReiseBild.hat(id)) return bildC[id] ||= window.ReiseBild.bildUrl(id, 128, 72); return bildC[id] ||= (() => { const [c, gg] = I().leinwand(W, Hh), alt = g; g = gg; SZENE[id](0); g = alt; const [c2, g2] = I().leinwand(64, 36); g2.imageSmoothingEnabled = false; g2.drawImage(c, 0, 0, 64, 36); return c2.toDataURL(); })(); }
  function menu(art){
    const R0 = REISEN[art]; if (!R0) return; const { S, menu: M, symbolUrl, lv } = I(), b = buchVon(art), stufe = lv();
    const kost = Object.entries(R0.kosten), fehlt = kost.filter(([k, v]) => (S.lager[k] || 0) < v);
    const liste = R0.ziele.map(z => { const v = b[z.id], zu = stufe < z.lv ? `ab Level ${z.lv}` : fehlt.length ? `braucht ${fehlt.map(([k, v]) => `${v} ${sachName(k)}`).join(", ")}` : "";
      return `<button class="kh-geb kh-ziel kh-rziel${zu ? " zu" : ""}" data-rziel="${z.id}" ${zu ? "disabled" : ""}><img src="${zielBild(z.id)}" alt=""><b>${E(z.name)}</b><small>${E(zu || (v ? `schon ${v.n} Mal besucht` : "noch nie besucht"))}</small><span class="kh-kost">${kost.map(([k, v]) => `<span><img src="${symbolUrl(k)}" alt="">${v}</span>`).join("")}</span></button>`; }).join("");
    M(R0.wohin, `<p>${E(R0.fahrzeug)} · Im Lager: <b>${kost.map(([k]) => `${S.lager[k] || 0} ${sachName(k)}`).join(", ")}</b></p><div class="kh-gebs">${liste}</div>`, [], true);
    I().ov().querySelectorAll("[data-rziel]").forEach(el => el.onclick = () => starten(art, R0.ziele.find(z => z.id === el.dataset.rziel)));
  }
  function buch(art){
    const R0 = REISEN[art]; if (!R0) return; const b = buchVon(art);
    I().menu(R0.buch, `<p>Besucht: <b>${R0.ziele.filter(z => b[z.id]).length} von ${R0.ziele.length}</b></p><div class="kh-wbuch">${R0.ziele.map(z => { const v = b[z.id];
      return `<div class="kh-wseite${v ? "" : " zu"}"><img class="kh-rbild" src="${zielBild(z.id)}" alt=""><div><b>${E(z.name)}</b>${v ? `<small>Zuerst dort: ${E(v.wer || "?")} · ${v.n} Mal besucht${v.kenner ? ` · ${v.kenner.length} wissen viel darüber` : ""}</small><ul>${z.wissen.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<small>Noch nicht besucht. Ab Level ${z.lv}.</small>`}</div></div>`; }).join("")}</div>`, [], true);
  }

  /* ---------- Reise ---------- */
  let F = null;
  function starten(art, z){
    const R0 = REISEN[art], { S, zu, speichern, oben, lv } = I(); if (!R0 || !z || lv() < z.lv) return;
    for (const [k, v] of Object.entries(R0.kosten)) if ((S.lager[k] || 0) < v) return;
    for (const [k, v] of Object.entries(R0.kosten)) S.lager[k] -= v; speichern(); oben(); zu();
    const box = document.createElement("div"); box.className = "kh-ort kh-weltall kh-reise";
    box.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-w="zu">‹ Zurück ins Dorf</button><b>${E(R0.titel)}: ${E(z.name)}</b><span class="kh-ortlager"></span></div>
      <div class="kh-ortbild"><canvas width="${W}" height="${Hh}"></canvas><div class="kh-orthinweis">${E(R0.hin(z.name))}</div></div><div class="kh-ortsterne kh-wissen"></div>`;
    I().ov().querySelector(".kh-welt").appendChild(box);
    const cv = box.querySelector("canvas"), gg = cv.getContext("2d"); gg.imageSmoothingEnabled = false;
    F = { art, R0, z, box, cv, g: gg, t0: performance.now(), phase: "reise", proben: [false, false, false], wissen: [], frage: false, raf: 0, teile: [] };
    if (window.KlassenHofWelt && KlassenHofWelt.ton) KlassenHofWelt.ton("pling");
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.w === "zu") ende(); if (b.dataset.w === "frage") frage(); if (b.dataset.a != null) antwort(+b.dataset.a); });
    cv.addEventListener("pointerup", e => { const rc = cv.getBoundingClientRect(); tippen((e.clientX - rc.left) / rc.width * W, (e.clientY - rc.top) / rc.height * Hh); });
    const loop = t => { if (!F) return; try { zeichnen(t); } catch (e){ console.error(e); } F.raf = requestAnimationFrame(loop); }; F.raf = requestAnimationFrame(loop);
    knoepfe();
  }
  function ende(){ if (!F) return; cancelAnimationFrame(F.raf); F.box.remove(); F = null; I().oben(); }
  const hinweisSetzen = t => { const h = F && F.box.querySelector(".kh-orthinweis"); if (h) h.textContent = t; };
  function knoepfe(){
    if (!F) return; const k = F.box.querySelector(".kh-wissen"), z = F.z, zuletzt = F.wissen[F.wissen.length - 1];
    k.innerHTML = F.wissen.length ? `<div class="kh-wkarte"><b>Wissen ${F.wissen.length} von 3</b>${E(z.wissen[zuletzt])}</div>` + (F.proben.every(Boolean) && !F.frage ? `<button class="kh-knopf" data-w="frage"><b>Wissensfrage</b><small>+${z.lohn * 2} Taler</small></button>` : "")
      : `<span class="kh-ortguthaben">${F.phase === "da" ? `Tippe auf die blinkenden Stellen: ${E(F.R0.tun)} (je 1 Aufgabe).` : "Unterwegs …"}</span>`;
  }
  function tippen(x, y){
    if (!F || F.phase !== "da" || F.warte) return;
    const pts = ARTPUNKTE(F.art), j = pts.findIndex(([px, py], k) => !F.proben[k] && Math.hypot(px - x, py - y) < 16); if (j < 0) return;
    F.warte = true;
    I().aufgabe(ok => { if (!F) return; F.warte = false; if (!ok) return;
      const { S, speichern, oben, log, levelPruefen } = I(), b = buchVon(F.art), z = F.z; F.proben[j] = true; F.wissen.push(j);
      S.lager.taler = (S.lager.taler || 0) + z.lohn; S.xp += 10 + Math.round(z.lv / 3); S.rang[S.ich] = (S.rang[S.ich] || 0) + 2;
      for (let k = 0; k < 16; k++) F.teile.push({ x: pts[j][0], y: pts[j][1], vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, t: 700, f: "#f0c040" });
      hinweisSetzen(`${z.probe} gefunden! +${z.lohn} Taler`);
      if (F.proben.every(Boolean)){
        const v = b[z.id] || { n: 0 }, erst = !v.wer; v.n = (v.n || 0) + 1; if (erst){ v.wer = S.ich; S.xp += 60; } b[z.id] = v;
        log(S.ich, erst ? `war als Erstes aus der Klasse hier: ${z.name}` : `war auf Reisen: ${z.name}`);
        hinweisSetzen(erst ? `Ihr seid die Ersten hier! +60 Dorfpunkte` : "Alles gesammelt!");
      }
      levelPruefen(); speichern(); oben(); knoepfe(); });
  }
  function frage(){
    if (!F) return; const z = F.z, k = F.box.querySelector(".kh-wissen"), [f, opts] = z.frage;
    const ord = opts.map((o, i) => [o, i]).sort((a, b) => ((a[0].length * 7 + z.id.length) % 5) - ((b[0].length * 7 + z.id.length) % 5));
    k.innerHTML = `<div class="kh-wkarte gross"><b>Wissensfrage</b>${E(f)}</div>${ord.map(([o, i]) => `<button class="kh-knopf" data-a="${i}"><b>${E(o)}</b></button>`).join("")}`;
  }
  function antwort(i){
    if (!F) return; const z = F.z, { S, speichern, oben, log } = I(), b = buchVon(F.art); F.frage = true;
    if (i === 0){ S.lager.taler = (S.lager.taler || 0) + z.lohn * 2; S.xp += 20; const v = b[z.id] || { n: 0 }; v.kenner = Array.from(new Set([...(v.kenner || []), S.ich])); b[z.id] = v; log(S.ich, `weiss jetzt viel über: ${z.name}`); hinweisSetzen(`Richtig! +${z.lohn * 2} Taler`); }
    else hinweisSetzen(`Leider falsch. Richtig ist: ${z.frage[1][0]}.`);
    speichern(); oben(); knoepfe();
    F.box.querySelector(".kh-wissen").insertAdjacentHTML("beforeend", `<button class="kh-knopf" data-w="zu"><b>${E(F.R0.heim)}</b><small>zurück ins Dorf</small></button>`);
  }

  /* ---------- Zeichnen ---------- */
  const DAUER = 3400, eI = x => x * x;
  function zeichnen(t){
    g = F.g; const dt = t - F.t0, z = F.z, art = F.art;
    if (F.phase === "reise"){
      const p = Math.min(1, dt / DAUER), RB = window.ReiseBild, FZ = { hafen: schiff, luft: luftschiff, zeit: kapsel, meer: uboot }[art];
      if (RB){ RB.reise(g, art, dt, p, z, (gg, x, y, tt) => { const alt = g; g = gg; FZ(x, y, tt); g = alt; }); if (art === "zeit"){ const span = { dino: 66000000, stein: 12000, pfahl: 6000, aegypten: 4500, roemer: 2000, mittelalter: 750 }[z.id] || 1000, jahre = String(Math.round(eI(p) * span)).replace(/\B(?=(\d{3})+(?!\d))/g, "'"); g.font = "bold 9px sans-serif"; g.fillStyle = "#f0c040"; g.textAlign = "center"; g.fillText(p < .02 ? "Heute" : `vor ${jahre} Jahren`, 128, 130); g.textAlign = "start"; } }
      else if (art === "hafen"){ himmel(["#8ac8f0", "#a8d8f4", "#c8e8f8"], 80); wolke((200 - dt / 30) % 300, 24, 1); wolke((80 - dt / 40 + 300) % 300, 40, .8); const ix = 260 - p * 70; ov(ix, 80, 10 + p * 30, 4 + p * 8, "#5a9a4a"); wellen(80, ["#3e7ad0", "#6a9ae0", "#2e5ab8"], t * 3); schiff(80 + p * 30, 104, t); }
      else if (art === "luft"){ himmel(["#7ab8e8", "#98ccf0", "#b8dcf4"]); for (let k = 0; k < 4; k++) berge(144 - k * 2, ["#5a8a4a", "#4a7a3a", "#6a9a5a", "#3e6a3e"][k], k * 2 + dt / 900, 20 + k * 6); for (let k = 0; k < 5; k++) wolke(((k * 70 - dt / (12 + k * 3)) % 340 + 340) % 340 - 40, 20 + k * 18, .9 + (k % 2) * .4); luftschiff(128, 60, t); }
      else if (art === "zeit"){ r(0, 0, W, Hh, "#14082a"); for (let k = 12; k > 0; k--){ const rr = ((k * 14 + dt / 6) % 170); kr(128, 72, Math.round(rr), ["#2a1450", "#4a2a80", "#6a3ab0", "#8a5ad0", "#3a1a6a", "#1e0e3a"][k % 6]); } kapsel(128, 72, t); const span = { dino: 66000000, stein: 12000, pfahl: 6000, aegypten: 4500, roemer: 2000, mittelalter: 750 }[z.id] || 1000, jahre = String(Math.round(eI(p) * span)).replace(/\B(?=(\d{3})+(?!\d))/g, "'"); g.font = "bold 9px sans-serif"; g.fillStyle = "#f0c040"; g.textAlign = "center"; g.fillText(p < .02 ? "Heute" : `vor ${jahre} Jahren`, 128, 130); g.textAlign = "start"; }
      else { const tief = p; himmel([`rgb(${Math.round(60 - tief * 40)},${Math.round(140 - tief * 90)},${Math.round(190 - tief * 110)})`]); if (dt < 900){ r(0, 0, W, 20 - dt / 45, "#8ac8f0"); } blasen(t, 20); for (let k = 0; k < 6; k++) r((k * 47 + dt / 8) % W, (k * 29 + dt / 4) % Hh, 1, 6, "#ffffff30"); uboot(128, 64 + Math.sin(t / 500) * 3, t); }
      hinweisSetzen(F.R0.hin(z.name));
      if (dt >= DAUER){ F.phase = "da"; hinweisSetzen(F.R0.da(z.name)); knoepfe(); }
    } else {
      if (!(window.ReiseBild && window.ReiseBild.zeichne(g, z.id, t))) SZENE[z.id](t);
      if (art === "hafen") schiff(30, 110, t); else if (art === "luft") luftschiff(36, 34, t); else if (art === "zeit") kapsel(30, 112, t); else uboot(40, 40, t);
      if (art === "hafen" || art === "zeit"){ const ich = I().leute().find(l => l.ich), aus = ich ? ich.aus : { h: "#5e3a22", s: "#f0c098", t: "#e88a30", p: "#34507e" }; const hx = 50 + Math.round((Math.sin(t / 1500) + 1) * 8); g.drawImage(I().kind(Math.floor(t / 250) % 2, aus, false), hx, 106); }
      ARTPUNKTE(art).forEach(([x, y], k) => { if (F.proben[k]){ r(x - 3, y - 1, 2, 2, "#4ae070"); r(x - 1, y + 1, 2, 2, "#4ae070"); r(x + 1, y - 1, 2, 2, "#4ae070"); r(x + 3, y - 3, 2, 2, "#4ae070"); return; }
        const bb = 5 + Math.round((Math.sin(t / 250 + k) + 1) * 2); kr(x, y, bb + 1, "#f0c040"); kr(x, y, bb, "#00000040"); r(x - 1, y - 1, 3, 3, "#f8f8f8"); });
    }
    F.teile = F.teile.filter(q => (q.t -= 16) > 0); for (const q of F.teile){ q.x += q.vx * 16; q.y += q.vy * 16; r(q.x, q.y, 2, 2, q.f); }
  }

  window.KlassenHofReise = { menu, buch, REISEN, ZWECK, _SZENE: SZENE, _F: () => F, _starten: (art, id) => starten(art, REISEN[art].ziele.find(z => z.id === id)) };
})();
