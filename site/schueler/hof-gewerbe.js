/* Klassenhof Sonnweid: neue Werkstätten und das Weltall (Pipo 18.12.2026: «fülle den Bauernhof mit mehr Gebäuden und Aufgaben, gehe auch ins Detail»,
   «du darfst auch moderne Dinge nehmen wie einen Weltraumbahnhof, damit man auf die Planeten des Sonnensystems fliegen kann»).
   - 16 neue Waren mit eigenen Pixel-Symbolen, 17 neue Gebäude, jedes mit Innenraum, Person und Stationen (Warenketten).
   - Ketten: Raps → Ölmühle (Öl) → Treibstofflabor (Treibstoff) → Weltraumbahnhof · Wolle → Spinnerei (Garn) → Weberei (Stoff) → Schneiderei (Kleider)
     Lehm → Ziegelei (Ziegel) · Honig → Kerzenzieherei (Wachs, Kerzen) → Apotheke (Salbe) · Beeren → Einmachküche (Konfi) → Hofcafé
     Stein + Holz → Glasbläserei (Glas) → Rakete · Schilf/Garn → Seilerei (Seil) → Rakete
   Braucht hof-daten.js, hof-mehrsachen.js und hof-innen.js (Zweck-Tabelle). Keine Emojis. */
"use strict";
(function(){
  const H = window.HofDaten; if (!H) return;
  const WAREN = {
    oel: { name: "Öl", f: "#e8c040" }, garn: { name: "Garn", f: "#9a6ac8" }, stoff: { name: "Stoff", f: "#d83a2e" }, kleid: { name: "Kleider", f: "#3e6ab0" },
    ziegel: { name: "Ziegel", f: "#c85a3a" }, wachs: { name: "Wachs", f: "#f0d878" }, kerze: { name: "Kerzen", f: "#f8f0c8" }, konfi: { name: "Konfi", f: "#c83a5a" },
    seil: { name: "Seile", f: "#c8b070" }, figur: { name: "Holzfiguren", f: "#c8955a" }, tee: { name: "Kräutertee", f: "#5aaa4a" }, salbe: { name: "Salbe", f: "#e8f4e8" },
    kraftfutter: { name: "Kraftfutter", f: "#e0b030" }, bild: { name: "Bilder", f: "#8ac8f0" }, glaswaren: { name: "Glas", f: "#b8e8f0" }, treibstoff: { name: "Treibstoff", f: "#4ae0c0" }
  };
  for (const [k, v] of Object.entries(WAREN)) if (!H.SACHEN[k]) H.SACHEN[k] = v;

  /* Pixel-Symbole 12 × 12 */
  function symbol(g, k, I){
    const { R, oval, kreis } = I; const r = (x, y, w, h, f) => R(g, x, y, w, h, f);
    if (k === "oel"){ r(4, 0, 4, 2, "#6a4228"); r(4, 2, 4, 2, "#e8f4f8"); r(2, 4, 8, 8, "#e8f4f8"); r(3, 6, 6, 5, "#e8c040"); r(3, 6, 1, 4, "#fff4b0"); }
    else if (k === "garn"){ kreis(g, 6, 6, 5, "#9a6ac8"); for (let y = 2; y < 11; y += 2) r(2, y, 8, 1, "#7a4aa8"); r(9, 9, 3, 1, "#9a6ac8"); r(5, 3, 2, 1, "#c8a8e8"); }
    else if (k === "stoff"){ r(1, 2, 10, 8, "#d83a2e"); for (let x = 1; x < 11; x += 3) r(x, 2, 1, 8, "#f0c040"); r(1, 9, 10, 2, "#a82a1e"); r(9, 3, 2, 6, "#f8a0a0"); }
    else if (k === "kleid"){ r(3, 1, 6, 3, "#3e6ab0"); r(1, 2, 2, 4, "#3e6ab0"); r(9, 2, 2, 4, "#3e6ab0"); r(3, 4, 6, 7, "#3e6ab0"); r(5, 1, 2, 1, "#f8f0dc"); r(5, 4, 2, 1, "#f0c040"); r(5, 7, 2, 1, "#f0c040"); }
    else if (k === "ziegel"){ for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++){ r(1 + i * 5 + (j % 2) * 2, 2 + j * 3, 4, 2, "#c85a3a"); r(1 + i * 5 + (j % 2) * 2, 2 + j * 3, 4, 1, "#e07a5a"); } }
    else if (k === "wachs"){ oval(g, 6, 7, 5, 4, "#f0d878"); r(2, 6, 8, 1, "#d8b840"); r(3, 4, 3, 1, "#fff0b0"); for (const [x, y] of [[4, 8], [7, 7], [6, 9]]) r(x, y, 1, 1, "#d8b840"); }
    else if (k === "kerze"){ r(3, 4, 3, 8, "#f8f0c8"); r(7, 6, 3, 6, "#e86aa0"); r(4, 1, 1, 3, "#f8d040"); r(8, 3, 1, 3, "#f8d040"); r(4, 2, 1, 1, "#f0a020"); r(8, 4, 1, 1, "#f0a020"); }
    else if (k === "konfi"){ r(3, 1, 6, 2, "#f8f0dc"); r(3, 1, 6, 1, "#d83a2e"); r(2, 3, 8, 9, "#e8f4f8"); r(3, 5, 6, 6, "#c83a5a"); r(3, 5, 1, 5, "#e86a8a"); r(4, 7, 4, 2, "#f8f0dc"); }
    else if (k === "seil"){ for (let k2 = 0; k2 < 3; k2++) oval(g, 6, 4 + k2 * 3, 5 - k2 % 2, 2, k2 % 2 ? "#a89050" : "#c8b070"); r(9, 9, 3, 2, "#c8b070"); }
    else if (k === "figur"){ r(4, 3, 4, 4, "#c8955a"); r(3, 1, 2, 3, "#c8955a"); r(7, 1, 2, 3, "#c8955a"); r(3, 7, 6, 4, "#c8955a"); r(5, 4, 1, 1, "#3a2a1a"); r(6, 6, 1, 1, "#d83a2e"); r(2, 11, 8, 1, "#8a5a32"); }
    else if (k === "tee"){ r(2, 5, 7, 6, "#f8f8f8"); r(9, 6, 2, 3, "#f8f8f8"); r(3, 6, 5, 2, "#8a5a32"); r(5, 1, 1, 3, "#ffffff90"); r(7, 2, 1, 2, "#ffffff90"); r(1, 11, 10, 1, "#c8c8d0"); r(3, 3, 2, 2, "#5aaa4a"); }
    else if (k === "salbe"){ oval(g, 6, 8, 5, 3, "#c8c8d0"); r(1, 4, 10, 4, "#e8f4e8"); r(1, 3, 10, 2, "#4a9a3a"); r(4, 6, 4, 1, "#4a9a3a"); r(5, 5, 2, 3, "#4a9a3a"); }
    else if (k === "kraftfutter"){ r(2, 3, 8, 9, "#c8a060"); r(3, 2, 6, 2, "#a8803a"); r(4, 6, 1, 1, "#e0b030"); r(7, 7, 1, 1, "#e88a30"); r(5, 9, 1, 1, "#4a9a3a"); r(6, 5, 1, 1, "#e0b030"); r(3, 10, 6, 1, "#a8803a"); }
    else if (k === "bild"){ r(0, 1, 12, 10, "#8a5a32"); r(1, 2, 10, 8, "#8ac8f0"); r(1, 7, 10, 3, "#5aa843"); r(7, 3, 2, 2, "#f8d040"); r(3, 5, 3, 2, "#3f8530"); }
    else if (k === "glaswaren"){ r(2, 3, 3, 8, "#b8e8f0"); r(2, 3, 1, 8, "#f0ffff"); r(6, 1, 4, 10, "#b8e8f0"); r(6, 1, 1, 10, "#f0ffff"); r(7, 0, 2, 1, "#b8e8f0"); r(2, 11, 8, 1, "#84a8b0"); }
    else if (k === "treibstoff"){ r(3, 1, 6, 11, "#c8c8d0"); r(3, 1, 6, 1, "#e8e8f0"); r(4, 4, 4, 7, "#4ae0c0"); r(4, 4, 1, 6, "#b0fff0"); r(5, 0, 2, 1, "#d83a2e"); r(4, 7, 4, 1, "#2a2a32"); }
    else return false;
    return true;
  }

  /* ---------- Gebäude ---------- */
  const G = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht });
  H.GEBAEUDE.push(
    G("einmachkueche", "Einmachküche", 9, 2, 2, { holz: 26, erdbeere: 8 }, { wand: "weiss", dach: "rot", kamin: 1, schild: "krug" }, "Kocht Beeren zu Konfi ein"),
    G("oelmuehle", "Ölmühle", 11, 2, 2, { holz: 30, stein: 20 }, { wand: "creme", dach: "braun", schild: "korn" }, "Presst Raps und Sonnenblumen zu Öl"),
    G("spinnerei", "Spinnerei und Weberei", 13, 3, 2, { holz: 34, wolle: 10 }, { wand: "holz", dach: "gruen", schild: "wolle" }, "Aus Wolle wird Garn und Stoff"),
    G("ziegelei", "Ziegelei", 14, 3, 2, { stein: 30, lehm: 20 }, { wand: "rot", dach: "dunkel", kamin: 1, schild: "holz" }, "Brennt Ziegel aus Lehm"),
    G("futterkueche", "Futterküche", 15, 2, 2, { holz: 30, mais: 10 }, { wand: "holz", dach: "rot", schild: "korn" }, "Kraftfutter für alle Tiere"),
    G("kerzenzieherei", "Kerzenzieherei", 16, 2, 2, { holz: 30, honig: 8 }, { wand: "gelb", dach: "braun", kamin: 1, schild: "honig" }, "Zieht Kerzen aus Bienenwachs"),
    G("seilerei", "Seilerei", 18, 3, 2, { holz: 40, schilf: 20 }, { wand: "creme", dach: "grau", schild: "werkzeug" }, "Dreht starke Seile"),
    G("schneiderei", "Schneiderei", 19, 2, 2, { bretter: 30, garn: 10 }, { wand: "rosa", dach: "blau", markise: 1, schild: "herz" }, "Näht Kleider aus Stoff"),
    G("schnitzerei", "Holzschnitzerei", 20, 2, 2, { holz: 50, bretter: 20 }, { wand: "holz", dach: "braun", schild: "holz" }, "Schnitzt Tierfiguren"),
    G("raumfahrtschule", "Astronautenschule", 21, 3, 3, { stein: 70, bretter: 40, eisen: 6 }, { wand: "weiss", dach: "blau", uhr: 1, fahne: 1, schild: "stern" }, "Hier lernen alle fürs Weltall"),
    G("treibstofflabor", "Treibstofflabor", 22, 3, 2, { stein: 60, glaswaren: 6, eisen: 8 }, { wand: "weiss", dach: "grau", kamin: 1, schild: "stern" }, "Mischt Treibstoff für die Rakete"),
    G("apotheke", "Kräuterapotheke", 23, 2, 2, { stein: 40, kraeuter: 16 }, { wand: "gruen", dach: "rot", schild: "herz" }, "Tee und Salben aus Kräutern"),
    G("weltraumbahnhof", "Weltraumbahnhof", 24, 4, 4, { stein: 160, eisen: 30, werkzeug: 12, glaswaren: 8 }, { form: "raumhafen" }, "Startet Raketen zum Mond und zu den Planeten"),
    G("hofcafe", "Hofcafé", 25, 3, 2, { bretter: 50, kuchen: 4 }, { wand: "creme", dach: "rot", markise: 1, schild: "brot" }, "Kaffee, Kuchen und Konfibrot"),
    G("glaserei", "Glasbläserei", 17, 2, 2, { stein: 50, holz: 30 }, { wand: "stein", dach: "blau", kamin: 1, schild: "krug" }, "Bläst Glas aus heissem Sand"),
    G("malatelier", "Malatelier", 28, 2, 2, { bretter: 40, saft: 6 }, { wand: "weiss", dach: "gelb", schild: "blume" }, "Malt Bilder für die Gäste")
  );
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);

  /* ---------- Zweck: wer arbeitet dort, was kann man tun ---------- */
  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 6, n: 1, cd: 0, ...o });
  const ZWECK = {
    einmachkueche: { raum: "einmach", wer: "Köchin Hanni", hallo: "Riechst du die Beeren? Wir kochen Konfi für den Winter ein.", a: [A("Erdbeerkonfi kochen", { ein: { erdbeere: 3, honig: 1 }, aus: { konfi: 2 } }), A("Heidelbeerkonfi kochen", { ein: { heidelbeere: 3, honig: 1 }, aus: { konfi: 2 } }), A("Konfi verkaufen", { ein: { konfi: 2 }, taler: 18 })] },
    oelmuehle: { raum: "oelmuehle", wer: "Ölmüller Kari", hallo: "Die grosse Schraube presst das Öl aus den Samen. Tropfen für Tropfen!", a: [A("Rapsöl pressen", { ein: { raps: 3 }, aus: { oel: 2 } }), A("Sonnenblumenöl pressen", { ein: { sonnenblume: 3 }, aus: { oel: 2 } }), A("Öl verkaufen", { ein: { oel: 2 }, taler: 16 })] },
    spinnerei: { raum: "spinnerei", wer: "Weberin Elsbeth", hallo: "Am Spinnrad wird aus Wolle ein Faden, am Webstuhl ein ganzer Stoff.", a: [A("Wolle spinnen", { ein: { wolle: 2 }, aus: { garn: 2 } }), A("Stoff weben", { ein: { garn: 3 }, aus: { stoff: 1 }, n: 2, xp: 10 }), A("Garn verkaufen", { ein: { garn: 3 }, taler: 15 })] },
    ziegelei: { raum: "ziegelei", wer: "Ziegler Bruno", hallo: "Im Ofen wird der weiche Lehm steinhart. So entstehen Ziegel fürs Dach.", a: [A("Ziegel brennen", { ein: { lehm: 3, holz: 1 }, aus: { ziegel: 3 } }), A("Dachziegel verkaufen", { ein: { ziegel: 4 }, taler: 18 })] },
    futterkueche: { raum: "futter", wer: "Tierpflegerin Rahel", hallo: "Mais, Rüebli und Kohl: das Kraftfutter macht alle Tiere froh.", a: [A("Kraftfutter mischen", { ein: { mais: 2, ruebli: 2, kohl: 1 }, aus: { kraftfutter: 3 } }), A("Alle Tiere füttern", { ein: { kraftfutter: 2 }, fx: "tiere", xp: 12 })] },
    kerzenzieherei: { raum: "kerzen", wer: "Kerzenmacherin Lotte", hallo: "Wir tauchen den Docht immer wieder ins Wachs. So wird die Kerze dicker und dicker.", a: [A("Waben schmelzen", { ein: { honig: 2 }, aus: { wachs: 2 } }), A("Kerzen ziehen", { ein: { wachs: 2, garn: 1 }, aus: { kerze: 2 } }), A("Kerzen verkaufen", { ein: { kerze: 2 }, taler: 20 })] },
    seilerei: { raum: "seilerei", wer: "Seiler Ruedi", hallo: "Drei dünne Fäden werden zusammengedreht. So wird ein Seil ganz stark.", a: [A("Seil aus Schilf drehen", { ein: { schilf: 3 }, aus: { seil: 1 } }), A("Seil aus Garn drehen", { ein: { garn: 2 }, aus: { seil: 1 } }), A("Seile verkaufen", { ein: { seil: 2 }, taler: 20 })] },
    schneiderei: { raum: "schneiderei", wer: "Schneiderin Frau Faden", hallo: "Messen, zuschneiden, nähen. Hier bekommt das Dorf neue Kleider.", a: [A("Kleider nähen", { ein: { stoff: 2, garn: 1 }, aus: { kleid: 1 }, n: 2, xp: 10 }), A("Kleider verkaufen", { ein: { kleid: 1 }, taler: 28 }), A("Knöpfe annähen", { taler: 6, cd: 4 })] },
    schnitzerei: { raum: "schnitzerei", wer: "Schnitzer Sepp", hallo: "Aus einem Stück Holz schnitze ich einen Steinbock. Siehst du ihn schon?", a: [A("Tierfigur schnitzen", { ein: { holz: 3 }, aus: { figur: 1 } }), A("Figuren bemalen und verkaufen", { ein: { figur: 2 }, taler: 30, n: 2, xp: 10 })] },
    raumfahrtschule: { raum: "schule", wer: "Astronautin Frau Nova", hallo: "Wer ins Weltall will, muss viel lernen: Planeten, Raketen und Rechnen.", a: [A("Astronautentraining", { n: 3, xp: 45, rang: 6 }), A("Planetenkunde", { n: 2, xp: 30 })] },
    treibstofflabor: { raum: "labor", wer: "Chemikerin Dr. Funke", hallo: "Aus Öl und Kräutern mischen wir einen sauberen Treibstoff für die Rakete.", a: [A("Treibstoff mischen", { ein: { oel: 3, kraeuter: 1 }, aus: { treibstoff: 1 }, n: 2, xp: 12 }), A("Tank prüfen", { fx: "glanz", cd: 10 })] },
    apotheke: { raum: "apotheke", wer: "Apothekerin Frau Minze", hallo: "Gegen fast alles ist ein Kraut gewachsen. Aber nur wenn man es kennt!", a: [A("Kräutertee mischen", { ein: { kraeuter: 2, lavendel: 1 }, aus: { tee: 2 } }), A("Salbe rühren", { ein: { kraeuter: 2, wachs: 1 }, aus: { salbe: 1 } }), A("Tee verkaufen", { ein: { tee: 2 }, taler: 18 }), A("Tiere verarzten", { ein: { salbe: 1 }, fx: "tiere", xp: 14 })] },
    weltraumbahnhof: { raum: "kontrolle", wer: "Missionsleiterin Frau Orbit", hallo: "Willkommen in der Raketen-Zentrale! Von hier fliegen wir zum Mond und zu allen Planeten.", a: [A("Rakete bauen", { fx: "rakete" }), A("Losfliegen", { fx: "flug" }), A("Weltraumbuch", { fx: "weltbuch" })] },
    hofcafe: { raum: "cafe", wer: "Wirtin Frau Krümel", hallo: "Setz dich! Heute gibt es Erdbeerkuchen und frischen Kräutertee.", a: [A("Kaffee und Kuchen servieren", { ein: { kuchen: 1, milch: 1 }, taler: 30 }), A("Konfibrot servieren", { ein: { brot: 1, konfi: 1, butter: 1 }, taler: 26 }), A("Tee servieren", { ein: { tee: 1 }, taler: 10 })] },
    glaserei: { raum: "glaserei", wer: "Glasbläser Kuno", hallo: "Bei 1000 Grad wird Sand zu Glas. Dann blase ich es wie einen Ballon auf.", a: [A("Glas blasen", { ein: { stein: 4, holz: 2 }, aus: { glaswaren: 1 } }), A("Glas verkaufen", { ein: { glaswaren: 2 }, taler: 30 })] },
    malatelier: { raum: "atelier", wer: "Malerin Frau Pinsel", hallo: "Unsere Farben machen wir selber aus Beerensaft. Was malst du heute?", a: [A("Bild malen", { ein: { saft: 1, bretter: 1 }, aus: { bild: 1 }, n: 2, xp: 10 }), A("Bild ausstellen und verkaufen", { ein: { bild: 1 }, taler: 40 })] }
  };
  function einbauen(){
    const I = window.KlassenHofInnen; if (!I || !I._ZWECK) return setTimeout(einbauen, 50);
    Object.assign(I._ZWECK, ZWECK);
    if (I.PREIS_NEU) Object.assign(I.PREIS_NEU, { oel: 8, garn: 5, stoff: 12, kleid: 26, ziegel: 4, wachs: 5, kerze: 9, konfi: 9, seil: 10, figur: 15, tee: 8, salbe: 12, kraftfutter: 5, bild: 38, glaswaren: 14, treibstoff: 20 });
  }
  einbauen();
  window.HofGewerbe = { symbol, WAREN, ZWECK };
})();
