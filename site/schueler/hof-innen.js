/* Klassenhof Sonnweid: In die Häuser hineingehen (Pipo 18.12.2026: «ich will in die Häuser reingehen können, gib dir sehr viel mehr Mühe»,
   «jedes Gebäude soll einen Zweck haben», «ein sehr logischer Spielaufbau»).
   - Jedes fertige Gebäude hat einen eigenen Innenraum (eigene Pixelzeichnungen, gemütlicher Stil): Boden, Wände, Fenster mit Licht, Möbel.
   - Drinnen arbeitet eine Person aus dem Dorf. Die eigene Figur läuft dorthin, wo man tippt.
   - Stationen (funkeln) = der Zweck des Gebäudes: Waren herstellen (Warenketten), verkaufen (Taler), Tiere pflegen, Dorf helfen.
   - Warenketten: Feld → Mühle (Mehl) → Bäckerei (Brot) → Laden/Gasthaus (Taler). Kühe → Milch → Käserei/Molkerei → Konditorei, Pizzeria …
   Braucht hof.js (KlassenHof._innen). Keine Emojis. */
"use strict";
(function(){
  const I = () => window.KlassenHof._innen(), D = () => window.HofDaten;
  const W = 256, H = 160, SCHARF = 4, K = "#2b1d14", BODEN_Y = 56, WAND_U = 52;
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Neue Waren aus den Werkstätten ---------- */
  const NEU = { butter: { name: "Butter", f: "#f8e070" }, saft: { name: "Beerensaft", f: "#c83a5a" }, most: { name: "Süssmost", f: "#d8a030" }, kuchen: { name: "Kuchen", f: "#e8a0b0" },
    pizza: { name: "Pizza", f: "#e0703a" }, topf: { name: "Töpfe", f: "#c8703a" }, korb: { name: "Körbe", f: "#c8a060" }, eisen: { name: "Eisen", f: "#8a8a9a" }, werkzeug: { name: "Werkzeug", f: "#7a7a84" },
    strauss: { name: "Blumensträusse", f: "#e86aa0" }, glace: { name: "Glace", f: "#f8d0e0" }, pakete: { name: "Pakete", f: "#c8955a" } };
  if (window.HofDaten) for (const [k, v] of Object.entries(NEU)) if (!HofDaten.SACHEN[k]) HofDaten.SACHEN[k] = v;

  function symbol(g, k){
    const { R, oval, kreis } = I(); const r = (x, y, w, h, f) => R(g, x, y, w, h, f);
    if (k === "butter"){ r(1, 5, 10, 5, "#f8e070"); r(1, 5, 10, 1, "#fff4b0"); r(1, 9, 10, 1, "#d8b840"); r(3, 3, 6, 2, "#e8e0d0"); }
    else if (k === "saft" || k === "most"){ const f = k === "saft" ? "#c83a5a" : "#d8a030"; r(4, 1, 4, 2, "#7a5a32"); r(3, 3, 6, 8, "#e8f4f8"); r(4, 5, 4, 5, f); r(4, 5, 1, 3, "#fff"); }
    else if (k === "kuchen"){ r(1, 6, 10, 5, "#c8853a"); r(1, 5, 10, 2, "#f8f0f0"); r(1, 8, 10, 1, "#e8a0b0"); r(5, 2, 2, 3, "#d83a2e"); r(5, 1, 1, 1, "#4a9a3a"); }
    else if (k === "pizza"){ kreis(g, 6, 6, 5, "#e8b060"); kreis(g, 6, 6, 4, "#e0703a"); for (const [x, y] of [[4, 4], [7, 5], [5, 8], [8, 8]]) r(x, y, 2, 1, "#f8e070"); r(6, 6, 1, 1, "#a8683a"); }
    else if (k === "topf"){ oval(g, 6, 8, 5, 3, "#a85a2a"); r(2, 4, 8, 5, "#c8703a"); r(1, 3, 10, 2, "#a85a2a"); r(3, 5, 2, 3, "#e09060"); }
    else if (k === "korb"){ r(1, 5, 10, 6, "#c8a060"); for (let x = 2; x < 11; x += 2) r(x, 5, 1, 6, "#a8803a"); r(1, 7, 10, 1, "#a8803a"); r(3, 1, 1, 4, "#a8803a"); r(8, 1, 1, 4, "#a8803a"); r(3, 1, 6, 1, "#a8803a"); }
    else if (k === "eisen"){ r(1, 5, 10, 5, "#8a8a9a"); r(2, 4, 8, 1, "#b8b8c8"); r(1, 9, 10, 1, "#5a5a68"); r(3, 6, 3, 1, "#d8d8e8"); }
    else if (k === "werkzeug"){ r(5, 1, 2, 10, "#8a5a32"); r(2, 1, 8, 3, "#7a7a84"); r(2, 1, 8, 1, "#b8b8c8"); }
    else if (k === "strauss"){ r(5, 6, 2, 5, "#4a9a3a"); for (const [x, y, f] of [[3, 2, "#e86aa0"], [7, 2, "#f0c040"], [5, 0, "#d83a2e"], [2, 5, "#9a6ac8"], [8, 5, "#e86aa0"]]) r(x, y, 3, 3, f); r(4, 8, 4, 2, "#f8f0dc"); }
    else if (k === "glace"){ r(4, 6, 4, 5, "#d8a060"); r(5, 10, 2, 1, "#d8a060"); kreis(g, 6, 4, 3, "#f8d0e0"); r(4, 2, 2, 1, "#fff"); }
    else if (k === "pakete"){ r(1, 3, 10, 8, "#c8955a"); r(1, 3, 10, 1, "#e0b078"); r(5, 3, 2, 8, "#8a5a32"); r(1, 6, 10, 1, "#8a5a32"); }
    else return window.HofGewerbe ? HofGewerbe.symbol(g, k, I()) : false;
    return true;
  }

  /* ---------- Zweck jedes Gebäudes ----------
     raum = Innenraum-Thema, wer = wer drinnen arbeitet, a = Stationen: t Titel, ein/aus Waren, taler, xp, n Aufgaben, cd Minuten Pause, fx Wirkung */
  const A = (t, o) => ({ t, ein: {}, aus: {}, taler: 0, xp: 6, n: 1, cd: 0, ...o });
  const ZWECK = {
    rathaus: { raum: "saal", wer: "Gemeindeschreiber Bruno", hallo: "Willkommen im Rathaus! Hier plant die Klasse das Dorf.", a: [A("Bestelltafel ansehen", { fx: "bestell" }), A("Wochenziel ansehen", { fx: "woche" }), A("Dorfmarkt", { fx: "markt" }), A("Sternenladen", { fx: "sternen" })] },
    scheune: { raum: "lager", wer: "Bauer Ueli", hallo: "In der Scheune lagert das ganze Dorf seine Vorräte.", a: [A("Heu für die Tiere bündeln", { ein: { weizen: 3 }, fx: "tiere", xp: 8 }), A("Alte Kisten ausräumen", { aus: { holz: 3, stein: 1 }, cd: 8, fund: 1 })] },
    huehnerhaus: { raum: "stall", tier: "huhn", wer: "Bäuerin Heidi", hallo: "Die Hühner legen jeden Tag frische Eier.", a: [A("Eier einsammeln", { aus: { eier: 3 }, cd: 4 }), A("Hühner füttern", { ein: { weizen: 2 }, aus: { eier: 2 }, xp: 8 })] },
    muehle: { raum: "muehle", wer: "Müller Sepp", hallo: "Die Mühle mahlt aus Weizen feines Mehl.", a: [A("Weizen mahlen", { ein: { weizen: 3 }, aus: { mehl: 2 } }), A("Mehlsäcke füllen", { ein: { weizen: 6 }, aus: { mehl: 4 }, n: 2, xp: 12 })] },
    kuhstall: { raum: "stall", tier: "kuh", wer: "Bauer Ueli", hallo: "Unsere Kühe geben Milch für Käse und Butter.", a: [A("Kühe melken", { aus: { milch: 3 }, cd: 5 }), A("Kühe füttern", { ein: { ruebli: 2 }, aus: { milch: 2 }, xp: 8 })] },
    baeckerei: { raum: "backstube", wer: "Bäckerin Rosa", hallo: "Riechst du das? Hier backen wir Brot für das ganze Dorf.", a: [A("Brot backen", { ein: { mehl: 2 }, aus: { brot: 1 } }), A("Zopf backen", { ein: { mehl: 3, eier: 1, milch: 1 }, aus: { brot: 3 }, n: 2, xp: 12 }), A("Brot im Laden verkaufen", { ein: { brot: 2 }, taler: 15 })] },
    brunnen: { raum: null },
    schafstall: { raum: "stall", tier: "schaf", wer: "Hirtin Vreni", hallo: "Die Schafe haben ganz dicke Wolle.", a: [A("Schafe scheren", { aus: { wolle: 2 }, cd: 6 }), A("Schafe füttern", { ein: { kartoffel: 2 }, aus: { wolle: 1 }, xp: 8 })] },
    schreinerei: { raum: "werkstatt", wer: "Schreiner Max", hallo: "Aus Holz machen wir Bretter. Die braucht ihr zum Bauen.", a: [A("Bretter sägen", { ein: { holz: 3 }, aus: { bretter: 2 } }), A("Möbel bauen und verkaufen", { ein: { bretter: 3 }, taler: 18, n: 2, xp: 10 })] },
    bienenhaus: { raum: "imkerei", wer: "Imker Fritz", hallo: "Pssst, die Bienen arbeiten! Sie machen süssen Honig.", a: [A("Honig schleudern", { ein: { sonnenblume: 1 }, aus: { honig: 2 } }), A("Waben kontrollieren", { aus: { honig: 1 }, cd: 6 })] },
    kaeserei: { raum: "kaeserei", wer: "Käser Hans", hallo: "Im Kessi wird aus Milch feiner Käse.", a: [A("Käse machen", { ein: { milch: 3 }, aus: { kaese: 1 } }), A("Käselaibe pflegen", { aus: { kaese: 1 }, cd: 10, xp: 8 })] },
    gewaechshaus: { raum: "glas", wer: "Gärtnerin Lotti", hallo: "Im Gewächshaus wächst alles, auch wenn es kalt ist.", a: [A("Setzlinge pflegen", { aus: { tomate: 2, salat: 2 }, cd: 6 }), A("Erdbeeren ernten", { aus: { erdbeere: 3 }, cd: 8 })] },
    hofladen: { raum: "laden", wer: "Verkäuferin Nina", hallo: "Im Hofladen kaufen die Leute frische Sachen vom Hof.", a: [A("Eier verkaufen", { ein: { eier: 4 }, taler: 14 }), A("Gemüsekiste verkaufen", { ein: { ruebli: 3, kartoffel: 3, salat: 2 }, taler: 24, xp: 8 }), A("Käse verkaufen", { ein: { kaese: 2 }, taler: 22 })] },
    silo: { raum: "lager", wer: "Bauer Ueli", hallo: "Im Silo bleiben die Körner trocken.", a: [A("Körner umfüllen", { ein: { weizen: 4 }, aus: { mais: 3 }, xp: 6 }), A("Silo putzen", { fx: "glanz", cd: 10 })] },
    pferdestall: { raum: "stall", tier: "pferd", wer: "Stallmeisterin Lea", hallo: "Unsere Pferde ziehen den Wagen ins Tal.", a: [A("Pferde striegeln", { fx: "tiere", cd: 5 }), A("Waren ins Tal fahren", { ein: { brot: 2, kaese: 1 }, taler: 30, n: 2, xp: 12 })] },
    schmiede: { raum: "schmiede", wer: "Schmied Toni", hallo: "Im Feuer wird das Eisen weich. Dann schmieden wir Werkzeug.", a: [A("Werkzeug schmieden", { ein: { eisen: 1, holz: 1 }, aus: { werkzeug: 1 } }), A("Hufeisen machen", { ein: { stein: 4, holz: 2 }, taler: 12 })] },
    wassermuehle: { raum: "muehle", wer: "Müllerin Anni", hallo: "Das Wasserrad dreht die grossen Steine.", a: [A("Viel Weizen mahlen", { ein: { weizen: 5 }, aus: { mehl: 4 } }), A("Mais mahlen", { ein: { mais: 3 }, aus: { mehl: 2 } })] },
    schule: { raum: "schule", wer: "Lehrerin Frau Sommer", hallo: "Willkommen in der Dorfschule! Wer lernt, bringt das Dorf weiter.", a: [A("Lernstunde", { n: 3, xp: 45, rang: 6 }), A("Hausaufgaben korrigieren", { n: 2, xp: 25 })] },
    gasthaus: { raum: "gaststube", wer: "Wirt Kurt", hallo: "Im Gasthaus «Zum Esel» essen die Gäste aus dem Zug.", a: [A("Zmittag kochen", { ein: { kartoffel: 3, kaese: 1 }, taler: 24, n: 2, xp: 10 }), A("Brot mit Käse servieren", { ein: { brot: 1, kaese: 1 }, taler: 16 })] },
    marktplatz: { raum: "laden", wer: "Händlerin Frieda", hallo: "Am Markt tauscht das Dorf Waren gegen Taler.", a: [A("Marktstand aufbauen", { ein: { kuerbis: 2, erdbeere: 3 }, taler: 26, xp: 8 }), A("Dorfmarkt", { fx: "markt" })] },
    bibliothek: { raum: "bibliothek", wer: "Bibliothekar Herr Brun", hallo: "Pssst. Hier stehen hunderte Bücher.", a: [A("In Ruhe lesen", { n: 2, xp: 30 }), A("Bücher einräumen", { fx: "glanz", cd: 12 })] },
    kapelle: { raum: "saal", wer: "Turmwartin Marie", hallo: "Die Glocke ruft alle ins Dorf zurück.", a: [A("Glocke läuten", { fx: "glanz", cd: 15, xp: 10 })] },
    eisdiele: { raum: "laden", wer: "Glacefrau Bea", hallo: "Erdbeerglace ist der Hit bei den Gästen!", a: [A("Glace machen", { ein: { milch: 2, erdbeere: 2 }, aus: { glace: 2 } }), A("Glace verkaufen", { ein: { glace: 2 }, taler: 18 })] },
    bahnhof: { raum: "post", wer: "Bahnhofvorstand Erwin", hallo: "Am Güterbahnhof lädt der Zug Waren ein.", a: [A("Güterwagen beladen", { ein: { bretter: 4, mehl: 2 }, taler: 34, n: 2, xp: 12 }), A("Pakete verladen", { ein: { pakete: 2 }, taler: 26 })] },
    museum: { raum: "museum", wer: "Museumsführerin Klara", hallo: "Hier zeigen wir, was die Klasse gefunden hat.", a: [A("Führung für Gäste", { n: 2, taler: 20, xp: 10 }), A("Funde ansehen", { fx: "museum" })] },
    turm: { raum: "turm", wer: "Turmwart Ruedi", hallo: "Von oben sieht man das ganze Tal.", a: [A("Ausschau halten", { n: 1, xp: 12, cd: 5, fund: 1 })] },
    sternwarte: { raum: "stern", wer: "Sternforscherin Iris", hallo: "Durch das Fernrohr sieht man den Mond ganz nah.", a: [A("Sterne beobachten", { n: 2, xp: 30 }), A("Sternkarte zeichnen", { ein: { bretter: 1 }, taler: 14 })] },
    seilbahn: { raum: "post", wer: "Bähnler Godi", hallo: "Die Seilbahn bringt Gäste auf die Alp.", a: [A("Gäste auf die Alp fahren", { n: 2, taler: 28, xp: 10 })] },
    alphuette: { raum: "kaeserei", wer: "Sennin Trudi", hallo: "Auf der Alp machen wir den besten Bergkäse.", a: [A("Alpkäse machen", { ein: { milch: 4 }, aus: { kaese: 2 } }), A("Alpkäse verkaufen", { ein: { kaese: 2 }, taler: 26 })] },
    dorfhaus: { raum: "saal", wer: "Gemeindepräsidentin Ruth", hallo: "Im Dorfhaus feiert das ganze Dorf.", a: [A("Dorfversammlung", { n: 3, xp: 50, rang: 6 }), A("Dorf schmücken", { fx: "glanz", cd: 15 })] },
    schloss: { raum: "burg", wer: "Burgvogt Konrad", hallo: "Willkommen in der Burg! Das grösste Haus im Dorf.", a: [A("Burgfest feiern", { ein: { brot: 4, kaese: 3, honig: 2 }, taler: 60, n: 3, xp: 30 }), A("Schatzkammer zählen", { aus: { stein: 6 }, cd: 15, fund: 1 })] },
    geraeteschuppen: { raum: "werkstatt", wer: "Gärtner Noldi", hallo: "Hier hängen Rechen, Schaufeln und Giesskannen.", a: [A("Alle Felder giessen", { fx: "felder", cd: 6, xp: 10 }), A("Werkzeug schärfen", { ein: { stein: 2 }, aus: { werkzeug: 1 } })] },
    hundehuette: { raum: null },
    kaninchenstall: { raum: "stall", tier: "hase", wer: "Tierpflegerin Mia", hallo: "Die Kaninchen lieben frische Rüebli.", a: [A("Kaninchen füttern", { ein: { ruebli: 2 }, fx: "tiere" }), A("Stall ausmisten", { fx: "glanz", cd: 8 })] },
    taubenschlag: { raum: "stall", tier: "taube", wer: "Postbote Hugo", hallo: "Unsere Tauben bringen Briefe in die Nachbardörfer.", a: [A("Brief verschicken", { ein: { weizen: 1 }, taler: 8, cd: 3 })] },
    gemuesestand: { raum: "laden", wer: "Gemüsehändler Beni", hallo: "Frisches Gemüse direkt vom Feld!", a: [A("Rüebli verkaufen", { ein: { ruebli: 4 }, taler: 12 }), A("Tomaten verkaufen", { ein: { tomate: 3 }, taler: 14 })] },
    blumenladen: { raum: "laden", wer: "Floristin Jasmin", hallo: "Mit Blumen wird das ganze Dorf fröhlich.", a: [A("Strauss binden", { ein: { sonnenblume: 2, lavendel: 1 }, aus: { strauss: 1 } }), A("Sträusse verkaufen", { ein: { strauss: 1 }, taler: 14, fx: "glanz" })] },
    velowerkstatt: { raum: "werkstatt", wer: "Velomech Luca", hallo: "Platter Reifen? Wir flicken alles!", a: [A("Velo flicken", { ein: { werkzeug: 1 }, taler: 22 }), A("Velo putzen", { taler: 6, cd: 4 })] },
    fischerhuette: { raum: "fischer", wer: "Fischer Walti", hallo: "Mit dem Netz fangen wir Fische im See.", a: [A("Netz auslegen", { aus: { fisch: 2 }, cd: 6 }), A("Fische räuchern und verkaufen", { ein: { fisch: 2, holz: 1 }, taler: 18 })] },
    eierhof: { raum: "stall", tier: "huhn", wer: "Bäuerin Heidi", hallo: "So viele Hühner! Hier gibt es Eier im Überfluss.", a: [A("Eier einsammeln", { aus: { eier: 5 }, cd: 5 }), A("Eier verpacken", { ein: { eier: 6 }, taler: 20 })] },
    molkerei: { raum: "kaeserei", wer: "Molkerin Sonja", hallo: "Wir machen aus Rahm feine Butter.", a: [A("Butter rühren", { ein: { milch: 2 }, aus: { butter: 1 } }), A("Butter verkaufen", { ein: { butter: 2 }, taler: 16 })] },
    tierarzt: { raum: "praxis", wer: "Tierärztin Dr. Zoe", hallo: "Gesunde Tiere sind glückliche Tiere.", a: [A("Alle Tiere untersuchen", { n: 2, fx: "tiere", xp: 14, cd: 5 })] },
    musikschule: { raum: "musik", wer: "Musiklehrer Herr Ton", hallo: "Hier üben die Kinder Klavier und Trommel.", a: [A("Konzert für die Gäste", { n: 2, taler: 22, xp: 10 }), A("Musik im Dorf", { fx: "tiere", cd: 8 })] },
    buecherei: { raum: "bibliothek", wer: "Bibliothekarin Lina", hallo: "Bücher für die Kleinen und die Grossen.", a: [A("Vorlesen", { n: 2, xp: 28 }), A("Bücher ausleihen", { taler: 8, cd: 4 })] },
    kiosk: { raum: "laden", wer: "Kioskfrau Gabi", hallo: "Zeitungen, Glace und Süsses für die Reise.", a: [A("Zeitungen verkaufen", { taler: 9, cd: 3 }), A("Honigbonbons verkaufen", { ein: { honig: 1 }, taler: 12 })] },
    feuerwehr: { raum: "halle", wer: "Kommandant Röbi", hallo: "Die Feuerwehr schützt das Dorf, auch nach einem Sturm.", a: [A("Übung: Dorf aufräumen", { n: 2, fx: "glanz", xp: 14, cd: 6 })] },
    post: { raum: "post", wer: "Pöstlerin Edith", hallo: "Briefe und Pakete für das ganze Land.", a: [A("Pakete packen", { ein: { bretter: 1, wolle: 1 }, aus: { pakete: 2 } }), A("Pakete verschicken", { ein: { pakete: 2 }, taler: 22 })] },
    sennerei: { raum: "kaeserei", wer: "Senn Jakob", hallo: "Unser Bergkäse ist weit herum bekannt.", a: [A("Bergkäse machen", { ein: { milch: 4 }, aus: { kaese: 2 } }), A("Butter machen", { ein: { milch: 2 }, aus: { butter: 1 } })] },
    obstpresse: { raum: "presse", wer: "Mostmacher Ernst", hallo: "Wir pressen Beeren zu feinem Saft.", a: [A("Beerensaft pressen", { ein: { erdbeere: 3 }, aus: { saft: 2 } }), A("Heidelbeersaft pressen", { ein: { heidelbeere: 3 }, aus: { saft: 2 } })] },
    turnhalle: { raum: "turnhalle", wer: "Turnlehrerin Frau Sprung", hallo: "Bewegung macht den Kopf frei für neue Aufgaben!", a: [A("Turnstunde", { n: 2, xp: 24, rang: 4 }), A("Turnfest für Gäste", { ein: { saft: 2 }, taler: 26 })] },
    schwimmbad: { raum: "bad", wer: "Bademeister Fabio", hallo: "Im Sommer ist das Bad voller Gäste.", a: [A("Eintritt kassieren", { taler: 12, cd: 4 }), A("Becken putzen", { fx: "glanz", cd: 10 })] },
    kinderhaus: { raum: "kinder", wer: "Betreuerin Sara", hallo: "Hier spielen die Kleinsten aus dem Dorf.", a: [A("Mit den Kleinen spielen", { fx: "tiere", n: 1, xp: 10, cd: 4 }), A("Zvieri machen", { ein: { brot: 1, honig: 1 }, xp: 14, taler: 6 })] },
    schreibstube: { raum: "schule", wer: "Schreiberin Frau Feder", hallo: "Hier üben wir Deutsch. Gute Texte bringen viele Punkte.", a: [A("Schreibstunde", { n: 3, xp: 45, rang: 6, fach: "deutsch" })] },
    rechenturm: { raum: "schule", wer: "Rechenmeister Herr Zahl", hallo: "Im Rechenhaus wird gerechnet, was das Zeug hält!", a: [A("Rechenstunde", { n: 3, xp: 45, rang: 6, fach: "mathe" })] },
    theater: { raum: "theater", wer: "Regisseurin Frau Vorhang", hallo: "Bühne frei! Die Klasse spielt Theater.", a: [A("Theater spielen", { n: 3, taler: 40, xp: 20 })] },
    kino: { raum: "kino", wer: "Kinomann Bert", hallo: "Heute Abend läuft ein Film unter dem Sternenhimmel.", a: [A("Filmabend", { ein: { mais: 3 }, taler: 24, xp: 10 })] },
    hotel: { raum: "hotel", wer: "Hotelière Frau Stern", hallo: "Gäste aus dem Zug übernachten bei uns.", a: [A("Zimmer machen", { ein: { wolle: 1 }, taler: 26 }), A("Zmorge servieren", { ein: { brot: 2, butter: 1, honig: 1 }, taler: 34, n: 2, xp: 12 })] },
    forschung: { raum: "praxis", wer: "Forscherin Dr. Ada", hallo: "Wir lernen alles über die Tiere im Tierpark.", a: [A("Tiere erforschen", { n: 3, xp: 40, fx: "tiere" })] },
    gaertnerei: { raum: "glas", wer: "Gärtner Remo", hallo: "Seltene Blumen und Kräuter wachsen hier.", a: [A("Kräuter ernten", { aus: { kraeuter: 3 }, cd: 8 }), A("Lavendel ernten", { aus: { lavendel: 2 }, cd: 8 })] },
    pizzeria: { raum: "backstube", wer: "Pizzaiolo Gino", hallo: "Pizza aus dem Holzofen, mit Tomaten, Käse und Pilzen!", a: [A("Pizza backen", { ein: { mehl: 2, tomate: 2, kaese: 1 }, aus: { pizza: 1 } }), A("Pizza verkaufen", { ein: { pizza: 1 }, taler: 18 })] },
    konditorei: { raum: "backstube", wer: "Konditorin Lisa", hallo: "Kuchen und Torten, so süss wie Honig.", a: [A("Erdbeerkuchen backen", { ein: { mehl: 2, butter: 1, erdbeere: 2 }, aus: { kuchen: 1 } }), A("Kuchen verkaufen", { ein: { kuchen: 1 }, taler: 20 })] },
    bergbahn: { raum: "post", wer: "Bähnlerin Sabina", hallo: "Die Bergbahn fährt bis zum Gipfel.", a: [A("Gipfelfahrt", { n: 2, taler: 32, xp: 10 })] },
    wetterstation: { raum: "turm", wer: "Wetterfrau Petra", hallo: "Wir messen Wind, Regen und Sonne.", a: [A("Wetter messen", { n: 1, xp: 14, cd: 5 }), A("Felder vor dem Wetter schützen", { fx: "felder", cd: 8 })] },
    leuchtturm: { raum: "turm", wer: "Leuchtturmwärter Kuno", hallo: "Unser Licht zeigt den Fischern den Weg.", a: [A("Lampe putzen", { fx: "glanz", cd: 8 }), A("Fischern helfen", { aus: { fisch: 3 }, cd: 8 })] },
    planetarium: { raum: "stern", wer: "Sternforscher Leo", hallo: "Unter unserer Kuppel leuchten die Sterne auch am Tag.", a: [A("Sternenshow für Gäste", { n: 2, taler: 36, xp: 14 })] },
    zirkus: { raum: "zirkus", wer: "Zirkusdirektorin Bella", hallo: "Manege frei für die Klasse!", a: [A("Vorstellung", { n: 3, taler: 48, xp: 20 })] },
    stadion: { raum: "turnhalle", wer: "Trainer Mario", hallo: "Hier findet die Klassenmeisterschaft statt.", a: [A("Training", { n: 2, xp: 26, rang: 4 }), A("Match mit Zuschauern", { ein: { saft: 2, brot: 2 }, taler: 40 })] },
    schatzhaus: { raum: "museum", wer: "Schatzmeister Gold", hallo: "Hier liegen die wertvollsten Funde.", a: [A("Funde ansehen", { fx: "museum" }), A("Schatz polieren", { taler: 15, cd: 10 })] },
    glaspalast: { raum: "glas", wer: "Gärtnerin Flora", hallo: "Ein ganzer Garten unter Glas.", a: [A("Melonen ernten", { aus: { melone: 2 }, cd: 10 }), A("Führung im Glaspalast", { n: 2, taler: 30 })] },
    rathausturm: { raum: "turm", wer: "Uhrmacher Herr Zeiger", hallo: "Tick, tack. Die Uhr fürs ganze Dorf.", a: [A("Uhr aufziehen", { n: 1, xp: 16, cd: 6 })] },
    toepferei: { raum: "werkstatt", deko: "toepfer", wer: "Töpferin Ursi", hallo: "Aus Lehm drehen wir Töpfe auf der Scheibe.", a: [A("Töpfe drehen", { ein: { lehm: 3 }, aus: { topf: 1 } }), A("Töpfe verkaufen", { ein: { topf: 2 }, taler: 22 })] },
    korbflechterei: { raum: "werkstatt", deko: "korb", wer: "Korbflechter Ruedi", hallo: "Aus Schilf flechten wir feste Körbe.", a: [A("Körbe flechten", { ein: { schilf: 3 }, aus: { korb: 1 } }), A("Körbe verkaufen", { ein: { korb: 2 }, taler: 22 })] },
    erzschmelze: { raum: "schmiede", wer: "Hüttenmann Bruno", hallo: "Im heissen Ofen wird aus Erz Eisen.", a: [A("Erz schmelzen", { ein: { erz: 3, holz: 2 }, aus: { eisen: 1 } }), A("Eisen verkaufen", { ein: { eisen: 2 }, taler: 30 })] },
    apfelpresse: { raum: "presse", wer: "Mostmacherin Elsa", hallo: "Süssmost aus Äpfeln, frisch gepresst!", a: [A("Süssmost pressen", { ein: { apfel: 4 }, aus: { most: 2 } }), A("Süssmost verkaufen", { ein: { most: 2 }, taler: 18 })] },
    vogelwarte: { raum: "turm", wer: "Vogelkundlerin Elsbeth", hallo: "Mit dem Feldstecher zählen wir die Vögel.", a: [A("Vögel zählen", { n: 2, xp: 24 }), A("Federn sammeln", { aus: { federn: 2 }, cd: 8 })] },
    sonnenpalast: { raum: "burg", wer: "Hofmeisterin Sonja", hallo: "Der Sonnenpalast: das allerletzte Ziel der Klasse!", a: [A("Grosses Fest", { ein: { kuchen: 2, saft: 3, pizza: 2 }, taler: 90, n: 3, xp: 50 })] }
  };
  /* Weitere Gebäude (ohne eigenen Eintrag) bekommen nach ihrem Namen einen passenden Raum */
  function zweck(def){
    if (ZWECK[def.id]) return ZWECK[def.id];
    const n = (def.name + " " + def.macht).toLowerCase();
    const r = /stall|hof|tier/.test(n) ? "stall" : /laden|stand|markt/.test(n) ? "laden" : /haus|hütte/.test(n) ? "wohn" : "saal";
    return { raum: r, wer: "Dorfbewohnerin Anna", hallo: `${def.name}: ${def.macht}.`, a: [A("Mithelfen", { n: 1, xp: 10, taler: 6, cd: 4 })] };
  }
  const faktor = b => 1 + Math.floor((b.stufe - 1) / 3);
  /* Pipo 18.12.: «komplexer» → Herstellen braucht Zeit. Waren kommen in die Warteschlange des Gebäudes und werden später abgeholt.
     Plätze = 2 + Stufe/3. Verkaufen, Lernen und Helfen gehen sofort. */
  const braucht = a => Object.keys(a.aus).length && Object.keys(a.ein).length && !a.cd;
  const dauer = a => (a.min || (1.5 + (a.n - 1) * 1.5 + Object.values(a.aus).reduce((x, y) => x + y, 0) * .5)) * 60000;
  const plaetze = b => 2 + Math.floor(b.stufe / 3);
  const reihe = pid => { const S = I().S; S.prod = S.prod || {}; return S.prod[pid] = S.prod[pid] || []; };
  const bereit = pid => reihe(pid).filter(j => j.bis <= I().jetzt());
  function abholen(p, b){
    const { S, speichern, oben, log, gebDef } = I(), def = gebDef(b.id), z = zweck(def), f = faktor(b), fertigeJobs = bereit(p.id); if (!fertigeJobs.length) return null;
    const summe = {}; for (const j of fertigeJobs){ const a = z.a[j.i]; if (!a) continue; for (const [k, v] of Object.entries(a.aus)) summe[k] = (summe[k] || 0) + v * f; }
    for (const [k, v] of Object.entries(summe)) S.lager[k] = (S.lager[k] || 0) + v;
    S.prod[p.id] = reihe(p.id).filter(j => j.bis > I().jetzt()); S.xp += 2 * fertigeJobs.length; S.rang[S.ich] = (S.rang[S.ich] || 0) + fertigeJobs.length;
    log(S.ich, `hat in ${def.name} ${Object.entries(summe).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", ")} abgeholt`); speichern(); oben(); return summe;
  }
  function abholKnopf(p, danach){
    const b = I().S.bau[p.id]; if (!b || !b.fertig) return null; const j = bereit(p.id); if (!j.length) return null;
    return { t: "Fertige Waren abholen", sub: `${j.length} ${j.length === 1 ? "Ladung ist" : "Ladungen sind"} bereit`, go: () => { const s = abholen(p, b); if (s){ const { zahl, funken, T } = I(); funken((p.x + p.w / 2) * T, p.y * T + 8, "#f0c040"); I().hinweis(`Abgeholt: ${Object.entries(s).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", ")}`); } danach && danach(); } };
  }
  /* Pipo 18.12.: «sobald zu einem Gebäude Tiere dazukommen, sollen zuerst Zäune gebaut werden» */
  const TIERSTALL = { huehnerhaus: ["huhn", 3, "Hühner"], eierhof: ["huhn", 4, "Hühner"], kuhstall: ["kuh", 2, "Kühe"], schafstall: ["schaf", 2, "Schafe"], pferdestall: ["pferd", 2, "Pferde"], kaninchenstall: ["kaninchen", 2, "Kaninchen"] };
  const ZAUN_KOSTEN = { holz: 10 };
  function zaunKnopf(p, b, def, cx, cy, danach){
    const ts = TIERSTALL[def.id]; if (!ts || b.zaun) return null; const { S, arbeit, log, hinweis } = I();
    /* Pipo 23.12.: Herr Wetter baut direkt, ohne Aufgaben und Material */
    if (I().chef()) return { t: "Zuerst einen Zaun bauen", sub: `Ohne Aufgaben: danach könnt ihr ${ts[2]} kaufen`, go: () => { b.zaun = true; S.tiere = S.tiere || []; I().speichern(); setTimeout(I().tiereNeu, 50); hinweis(`Der Zaun steht! Jetzt könnt ihr ${ts[2]} kaufen.`, true); danach(); } };
    const fehlt = Object.entries(ZAUN_KOSTEN).find(([k, v]) => (S.lager[k] || 0) < v);
    return { t: "Zuerst einen Zaun bauen", sub: fehlt ? `Zu wenig ${D().SACHEN[fehlt[0]].name} (${ZAUN_KOSTEN[fehlt[0]]} nötig)` : `10 Holz + 2 Aufgaben: danach könnt ihr ${ts[2]} kaufen`, nein: fehlt && `Zu wenig ${D().SACHEN[fehlt[0]].name}: ${ZAUN_KOSTEN[fehlt[0]]} nötig`,
      go: () => arbeit(cx, cy, () => { for (const [k, v] of Object.entries(ZAUN_KOSTEN)) S.lager[k] -= v; b.zaun = true; S.tiere = S.tiere || [];
        S.rang[S.ich] = (S.rang[S.ich] || 0) + 4; log(S.ich, `hat einen Zaun um ${def.name} gebaut`); hinweis(`Der Zaun steht! Jetzt könnt ihr ${ts[2]} kaufen.`, true); }, 8, danach, 2) };
  }
  /* Pipo 18.12.: «in den Häusern sollen erst Tiere sein, wenn ich Tiere kaufe» */
  const stallTiere = pid => (I().S.tiere || []).filter(t => t.geh === pid);
  const stallPlatz = (b, ts) => ts[1] + (b.stufe || 1) - 1;
  function kaufKnopf(p, b, def, cx, cy, danach){
    const ts = TIERSTALL[def.id]; if (!ts || !b.zaun || !b.fertig) return null; const { S, arbeit, log, hinweis, tierArt } = I();
    const art = tierArt(ts[0]) || { name: ts[0], futter: "weizen", lv: 1 }, ko = { [art.futter]: 4, holz: 4 }, n = stallTiere(p.id).length, platz = stallPlatz(b, ts);
    const fehlt = Object.entries(ko).find(([k, v]) => (S.lager[k] || 0) < v);
    return { t: `${art.name} kaufen`, sub: `${n} von ${platz} Plätzen · ${Object.entries(ko).map(([k, v]) => `${v} ${D().SACHEN[k].name}`).join(", ")} + 3 Aufgaben`,
      nein: n >= platz ? "Der Stall ist voll. Ausbauen gibt mehr Platz." : fehlt && `Zu wenig ${D().SACHEN[fehlt[0]].name}`,
      go: () => arbeit(cx, cy, () => { for (const [k, v] of Object.entries(ko)) S.lager[k] -= v; S.tiere = S.tiere || [];
        const u = "z" + Date.now().toString(36); S.tiere.push({ u, art: ts[0], geh: p.id, name: "", pate: "", glueck: 70, t: I().jetzt() });
        setTimeout(() => { if (I().tierMenu) I().tierMenu(u); }, 450);   /* Pipo 18.12.: «wenn man ein Tier kauft, direkt nach dem Namen fragen» */
        S.rang[S.ich] = (S.rang[S.ich] || 0) + 3; log(S.ich, `hat ein Tier gekauft: ${art.name}`); setTimeout(I().tiereNeu, 50); }, 6, danach, 3) };
  }
  const symbolBilder = {};
  function blase(g, p, b, x, y, t){
    const r0 = reihe(p.id); if (!r0.length) return; const R = I().R, j = bereit(p.id);
    if (!j.length){ /* läuft noch: kleiner Fortschrittsbalken */ const n = r0[0], a = 1 - Math.max(0, n.bis - I().jetzt()) / n.d; R(g, x - 9, y - 6, 18, 4, K); R(g, x - 8, y - 5, 16, 2, "#5e3a22"); R(g, x - 8, y - 5, Math.round(16 * a), 2, "#8ad04a"); return; }
    const z = zweck(I().gebDef(b.id)), a = z.a[j[0].i], k = a && Object.keys(a.aus)[0]; if (!k) return;
    const im = symbolBilder[k] || (symbolBilder[k] = Object.assign(new Image(), { src: I().symbolUrl(k) })), by = y - 18 + (Math.floor(t / 400) % 2);
    R(g, x - 9, by - 1, 18, 16, K); R(g, x - 8, by, 16, 14, "#fffaf0"); R(g, x - 2, by + 14, 4, 3, K); R(g, x - 1, by + 14, 2, 2, "#fffaf0");
    if (im.complete && im.naturalWidth) g.drawImage(im, x - 6, by + 1, 12, 12);
    if (j.length > 1) I().pixText(g, String(j.length), x + 7, by - 4, "#f0c040");
  }   /* Stufe 1–3 ×1, 4–6 ×2, 7–9 ×3, 10 ×4 */

  /* ---------- Möbel und Räume (eigene Pixelzeichnungen) ---------- */
  let G = null, Rr = null;
  const r = (x, y, w, h, f) => Rr(G, x, y, w, h, f);
  const ov = (x, y, a, b, f) => I().oval(G, x, y, a, b, f);
  const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const STIL = {
    saal: { wand: "#e8d8b0", w2: "#d8c498", muster: "streifen", sockel: "#8a5a32", boden: "parkett", b1: "#b07a44", b2: "#9a6a3a", teppich: "#a83a2e", vorhang: "#a83a2e" },
    lager: { wand: "#a8743f", w2: "#8a5a32", muster: "bretter", sockel: "#5e3a22", boden: "dielen", b1: "#8a6a42", b2: "#7a5a38", vorhang: null },
    stall: { wand: "#b8885a", w2: "#9a6a3a", muster: "bretter", sockel: "#5e3a22", boden: "stroh", b1: "#d8b860", b2: "#c8a048", vorhang: null },
    muehle: { wand: "#d8d0c0", w2: "#c0b8a8", muster: "stein", sockel: "#6a6a74", boden: "stein", b1: "#a4a4ae", b2: "#8a8a94", vorhang: null },
    backstube: { wand: "#f0e4c8", w2: "#e0d0b0", muster: "kacheln", sockel: "#c8703a", boden: "fliesen", b1: "#d8b890", b2: "#b8704a", teppich: null, vorhang: "#e0c040" },
    werkstatt: { wand: "#b8885a", w2: "#a07448", muster: "bretter", sockel: "#5e3a22", boden: "dielen", b1: "#9a7448", b2: "#86643c", vorhang: "#3e6a8a" },
    imkerei: { wand: "#f0d890", w2: "#e0c070", muster: "waben", sockel: "#8a5a32", boden: "dielen", b1: "#b08050", b2: "#9a7046", vorhang: "#f0b830" },
    kaeserei: { wand: "#f4f0e8", w2: "#e4e0d8", muster: "kacheln", sockel: "#3e6ab0", boden: "fliesen", b1: "#d8dce4", b2: "#a8b4c8", vorhang: "#3e6ab0" },
    glas: { wand: "#c8e8f0", w2: "#a8d8e8", muster: "glas", sockel: "#4a8a3a", boden: "erde", b1: "#8a6a42", b2: "#6a4e30", vorhang: null },
    laden: { wand: "#f0e0c0", w2: "#e8c8a0", muster: "punkte", sockel: "#4a8a3a", boden: "fliesen", b1: "#e8d8b8", b2: "#4a8a5a", teppich: null, vorhang: "#4a9a3a" },
    schmiede: { wand: "#8a8a94", w2: "#74747e", muster: "stein", sockel: "#3a3a44", boden: "stein", b1: "#6a6a74", b2: "#5a5a64", vorhang: null },
    schule: { wand: "#e8e0c0", w2: "#d8cca8", muster: "streifen", sockel: "#5a7a3a", boden: "parkett", b1: "#c08a50", b2: "#a87444", vorhang: "#3e6ab0" },
    gaststube: { wand: "#c8955a", w2: "#b07a44", muster: "bretter", sockel: "#5e3a22", boden: "dielen", b1: "#8a5a32", b2: "#7a4e2c", teppich: "#3e6a52", vorhang: "#d83a2e" },
    bibliothek: { wand: "#7a5a8a", w2: "#6a4a7a", muster: "streifen", sockel: "#3e2618", boden: "parkett", b1: "#8a5a32", b2: "#74482a", teppich: "#a83a2e", vorhang: "#d8b040" },
    post: { wand: "#f0d890", w2: "#e0c470", muster: "streifen", sockel: "#2a4a8a", boden: "fliesen", b1: "#d8d0b8", b2: "#a8a090", vorhang: "#2a4a8a" },
    museum: { wand: "#e8e4dc", w2: "#d4d0c8", muster: "saeulen", sockel: "#8a7a6a", boden: "stein", b1: "#c8c4bc", b2: "#a8a49c", teppich: "#8a2a3a", vorhang: "#8a2a3a" },
    turm: { wand: "#b8b0a0", w2: "#a49c8c", muster: "stein", sockel: "#5a5a64", boden: "dielen", b1: "#9a7448", b2: "#86643c", vorhang: null },
    stern: { wand: "#2a3a6a", w2: "#1e2c54", muster: "sterne", sockel: "#141c3a", boden: "parkett", b1: "#5a4a6a", b2: "#4a3a5a", teppich: "#3e6ab0", vorhang: null },
    praxis: { wand: "#e8f4f0", w2: "#d4e8e0", muster: "kacheln", sockel: "#4a9a8a", boden: "fliesen", b1: "#e8f0f0", b2: "#c0d4d4", vorhang: "#4a9a8a" },
    musik: { wand: "#e8c8d8", w2: "#d8b0c4", muster: "noten", sockel: "#5a3a6a", boden: "parkett", b1: "#b07a44", b2: "#9a6a3a", teppich: "#5a3a6a", vorhang: "#5a3a6a" },
    halle: { wand: "#d84a3a", w2: "#b83a2e", muster: "stein", sockel: "#3a3a44", boden: "beton", b1: "#a4a4ae", b2: "#94949e", vorhang: null },
    presse: { wand: "#c8955a", w2: "#b07a44", muster: "bretter", sockel: "#5e3a22", boden: "stein", b1: "#a49c8c", b2: "#8a8274", vorhang: "#d83a2e" },
    turnhalle: { wand: "#e8e0c8", w2: "#d4ccb4", muster: "sprossen", sockel: "#3e6ab0", boden: "turn", b1: "#d8a868", b2: "#c89858", vorhang: null },
    bad: { wand: "#d8f0f8", w2: "#b8e0f0", muster: "kacheln", sockel: "#3e6ab0", boden: "fliesen", b1: "#e8f4f8", b2: "#c8e0ec", vorhang: null },
    kinder: { wand: "#f8e0a8", w2: "#f0c890", muster: "punkte", sockel: "#e86a6a", boden: "parkett", b1: "#d8a868", b2: "#c89858", teppich: "#4a9ad8", vorhang: "#e86a6a" },
    theater: { wand: "#5a1e2a", w2: "#4a1622", muster: "streifen", sockel: "#2a0e14", boden: "parkett", b1: "#7a4a2a", b2: "#6a3e22", vorhang: null },
    kino: { wand: "#2a2a3a", w2: "#22222e", muster: "sterne", sockel: "#141420", boden: "teppich", b1: "#6a2a3a", b2: "#5a2232", vorhang: null },
    hotel: { wand: "#f0e0d0", w2: "#e4cfbc", muster: "punkte", sockel: "#8a2a3a", boden: "parkett", b1: "#a87444", b2: "#946638", teppich: "#8a2a3a", vorhang: "#d8b040" },
    zirkus: { wand: "#d83a2e", w2: "#f0e0c0", muster: "zelt", sockel: "#3e2618", boden: "sand", b1: "#e0c890", b2: "#d0b47a", vorhang: null },
    burg: { wand: "#a4a4ae", w2: "#8a8a94", muster: "stein", sockel: "#4a4a54", boden: "stein", b1: "#8a8a94", b2: "#74747e", teppich: "#a83a2e", vorhang: "#a83a2e" },
    wohn: { wand: "#e8d8b0", w2: "#d8c498", muster: "punkte", sockel: "#8a5a32", boden: "dielen", b1: "#b07a44", b2: "#9a6a3a", teppich: "#4a8a5a", vorhang: "#4a8a5a" },
    oelmuehle: { wand: "#d8c8a0", w2: "#c8b488", muster: "stein", sockel: "#6a5a3a", boden: "stein", b1: "#a49c8c", b2: "#8a8274", vorhang: "#e0c040" },
    spinnerei: { wand: "#e8d8c0", w2: "#d8c4a8", muster: "bretter", sockel: "#8a5a32", boden: "dielen", b1: "#b08050", b2: "#9a7046", teppich: "#7a5aa8", vorhang: "#7a5aa8" },
    schneiderei: { wand: "#f0d0dc", w2: "#e0b8c8", muster: "streifen", sockel: "#8a3a5a", boden: "parkett", b1: "#c08a50", b2: "#a87444", teppich: "#3e6ab0", vorhang: "#e86aa0" },
    ziegelei: { wand: "#c87a5a", w2: "#b0664a", muster: "stein", sockel: "#5a2a1e", boden: "erde", b1: "#9a6a4a", b2: "#7a5236", vorhang: null },
    kerzen: { wand: "#f4e8c8", w2: "#e8d8b0", muster: "punkte", sockel: "#8a5a32", boden: "dielen", b1: "#b07a44", b2: "#9a6a3a", vorhang: "#d83a2e" },
    einmach: { wand: "#f8f0e0", w2: "#e8dcc4", muster: "kacheln", sockel: "#c83a5a", boden: "fliesen", b1: "#e8d8c8", b2: "#c83a5a", vorhang: "#c83a5a" },
    seilerei: { wand: "#b8a070", w2: "#a08a5a", muster: "bretter", sockel: "#5e3a22", boden: "dielen", b1: "#9a7a58", b2: "#86684a", vorhang: null },
    schnitzerei: { wand: "#c8955a", w2: "#b07a44", muster: "bretter", sockel: "#5e3a22", boden: "dielen", b1: "#a8743f", b2: "#8a5a32", vorhang: "#4a8a5a" },
    apotheke: { wand: "#e8f0e0", w2: "#d4e0c8", muster: "kacheln", sockel: "#3e6a3a", boden: "fliesen", b1: "#e0e8d8", b2: "#a8c098", vorhang: "#4a9a3a" },
    cafe: { wand: "#f0dcc0", w2: "#e4c8a4", muster: "streifen", sockel: "#5e3a22", boden: "fliesen", b1: "#f0e8dc", b2: "#5e3a22", teppich: null, vorhang: "#d83a2e" },
    futter: { wand: "#b8885a", w2: "#9a6a3a", muster: "bretter", sockel: "#3e6a3a", boden: "stroh", b1: "#d8b860", b2: "#c8a048", vorhang: null },
    atelier: { wand: "#f8f8f0", w2: "#e8e8e0", muster: "punkte", sockel: "#3e6ab0", boden: "dielen", b1: "#c8a878", b2: "#b09060", teppich: "#e86aa0", vorhang: "#f0c040" },
    glaserei: { wand: "#8ab0b8", w2: "#7aa0a8", muster: "stein", sockel: "#3a4a54", boden: "stein", b1: "#8a8a94", b2: "#74747e", vorhang: null },
    labor: { wand: "#e8eef4", w2: "#d4dce8", muster: "kacheln", sockel: "#2a4a8a", boden: "fliesen", b1: "#e8ecf0", b2: "#b8c4d4", vorhang: null },
    kontrolle: { wand: "#2a3a5a", w2: "#22304c", muster: "sterne", sockel: "#141c3a", boden: "beton", b1: "#5a5a64", b2: "#4a4a54", teppich: "#3e6ab0", vorhang: null },
    fischer: { wand: "#8ab0c8", w2: "#7aa0b8", muster: "bretter", sockel: "#3e5a7a", boden: "dielen", b1: "#9a7a58", b2: "#86684a", vorhang: "#d83a2e" }
  };

  function wandZeichnen(s){
    r(0, 0, W, WAND_U, s.wand);
    if (s.muster === "streifen") for (let x = 4; x < W; x += 12) r(x, 0, 4, WAND_U, s.w2);
    else if (s.muster === "bretter") for (let x = 0; x < W; x += 10){ r(x, 0, 1, WAND_U, s.w2); for (let k = 0; k < 3; k++) r(x + 2 + Math.floor(hsh(x, k) * 6), 6 + Math.floor(hsh(k, x) * 40), 2, 1, s.w2); }
    else if (s.muster === "stein") for (let y = 0; y < WAND_U; y += 8) for (let x = (y / 8 % 2) * 8 - 8; x < W; x += 16){ r(x, y, 15, 7, hsh(x, y) < .5 ? s.wand : s.w2); r(x, y + 7, 16, 1, "#00000022"); r(x + 15, y, 1, 7, "#00000022"); }
    else if (s.muster === "kacheln"){ for (let y = 0; y < WAND_U; y += 6) r(0, y, W, 1, s.w2); for (let x = 0; x < W; x += 6) r(x, 22, 1, WAND_U - 22, s.w2); r(0, 18, W, 4, s.sockel); }
    else if (s.muster === "punkte") for (let y = 4; y < WAND_U - 6; y += 8) for (let x = (y % 16 ? 6 : 2); x < W; x += 8) r(x, y, 2, 2, s.w2);
    else if (s.muster === "waben") for (let y = 2; y < WAND_U - 4; y += 7) for (let x = (y % 14 ? 4 : 0); x < W; x += 8){ r(x + 1, y, 4, 1, s.w2); r(x, y + 1, 1, 3, s.w2); r(x + 5, y + 1, 1, 3, s.w2); r(x + 1, y + 4, 4, 1, s.w2); }
    else if (s.muster === "glas"){ for (let x = 0; x < W; x += 24) r(x, 0, 2, WAND_U, "#e8f4f8"); r(0, 16, W, 1, "#e8f4f8"); r(0, 34, W, 1, "#e8f4f8"); for (let x = 10; x < W; x += 34){ r(x, 20, 1, 30, "#4a9a3a"); r(x - 3, 24, 3, 2, "#5aaa4a"); r(x + 1, 30, 3, 2, "#5aaa4a"); } }
    else if (s.muster === "sterne") for (let k = 0; k < 40; k++) r(Math.floor(hsh(k, 3) * W), Math.floor(hsh(3, k) * (WAND_U - 6)), 1, 1, hsh(k, k) < .3 ? "#f8e070" : "#e8f0ff");
    else if (s.muster === "saeulen") for (let x = 20; x < W; x += 56){ r(x, 0, 10, WAND_U, s.w2); r(x + 2, 0, 1, WAND_U, "#fff8f0"); r(x - 2, 0, 14, 3, s.sockel); r(x - 2, WAND_U - 4, 14, 4, s.sockel); }
    else if (s.muster === "noten") for (let k = 0; k < 16; k++){ const x = 8 + k * 16 + Math.floor(hsh(k, 1) * 6), y = 8 + Math.floor(hsh(1, k) * 26); r(x, y, 3, 2, s.w2); r(x + 2, y - 6, 1, 6, s.w2); }
    else if (s.muster === "sprossen"){ for (let x = 12; x < W; x += 60){ r(x, 4, 2, WAND_U - 4, "#b07a44"); r(x + 24, 4, 2, WAND_U - 4, "#b07a44"); for (let y = 8; y < WAND_U; y += 6) r(x, y, 26, 1, "#c8955a"); } }
    else if (s.muster === "zelt") for (let x = 0; x < W; x += 16) r(x, 0, 8, WAND_U, s.w2);
    /* Lichtkante oben + Sockelleiste */
    r(0, 0, W, 3, "#00000030"); r(0, WAND_U, W, BODEN_Y - WAND_U, s.sockel); r(0, WAND_U, W, 1, "#ffffff30");
  }
  function bodenZeichnen(s){
    const y0 = BODEN_Y, h = H - y0;
    if (s.boden === "parkett") for (let y = y0; y < H; y += 6) for (let x = -((y / 6) % 4) * 6; x < W; x += 24){ r(x, y, 24, 6, hsh(x, y) < .5 ? s.b1 : s.b2); r(x, y, 24, 1, "#00000018"); r(x, y, 1, 6, "#00000024"); }
    else if (s.boden === "dielen") for (let y = y0; y < H; y += 8){ r(0, y, W, 8, (y / 8) % 2 ? s.b1 : s.b2); r(0, y, W, 1, "#00000030"); const off = Math.floor(hsh(y, 9) * 60); for (let x = off; x < W; x += 70){ r(x, y, 1, 8, "#00000030"); r(x + 3, y + 3, 1, 1, "#00000040"); } for (let k = 0; k < 6; k++) r(Math.floor(hsh(k, y) * W), y + 2 + Math.floor(hsh(y, k) * 4), 6, 1, "#ffffff14"); }
    else if (s.boden === "fliesen") for (let y = y0; y < H; y += 12) for (let x = 0; x < W; x += 12){ r(x, y, 12, 12, (Math.floor(x / 12) + Math.floor((y - y0) / 12)) % 2 ? s.b1 : s.b2); r(x, y, 12, 1, "#00000020"); r(x, y, 1, 12, "#00000020"); r(x + 2, y + 2, 3, 1, "#ffffff30"); }
    else if (s.boden === "stein") for (let y = y0; y < H; y += 10) for (let x = (y / 10 % 2) * 9 - 9; x < W; x += 18){ r(x, y, 17, 9, hsh(x, y) < .5 ? s.b1 : s.b2); r(x, y + 9, 18, 1, "#00000030"); r(x + 17, y, 1, 9, "#00000030"); r(x + 3, y + 2, 4, 1, "#ffffff22"); }
    else if (s.boden === "stroh"){ r(0, y0, W, h, s.b1); for (let k = 0; k < 900; k++){ const x = Math.floor(hsh(k, 1) * W), y = y0 + Math.floor(hsh(1, k) * h); r(x, y, 2 + Math.floor(hsh(k, 2) * 3), 1, hsh(k, 3) < .5 ? s.b2 : "#f0d890"); } }
    else if (s.boden === "erde"){ r(0, y0, W, h, s.b1); for (let k = 0; k < 500; k++) r(Math.floor(hsh(k, 5) * W), y0 + Math.floor(hsh(5, k) * h), 2, 1, hsh(k, 6) < .5 ? s.b2 : "#9a7a52"); }
    else if (s.boden === "beton"){ r(0, y0, W, h, s.b1); for (let y = y0; y < H; y += 26) r(0, y, W, 1, s.b2); for (let x = 0; x < W; x += 40) r(x, y0, 1, h, s.b2); }
    else if (s.boden === "turn"){ for (let y = y0; y < H; y += 5) r(0, y, W, 5, (y / 5) % 2 ? s.b1 : s.b2); r(30, 70, 196, 1, "#d83a2e"); r(30, 140, 196, 1, "#d83a2e"); r(30, 70, 1, 70, "#d83a2e"); r(225, 70, 1, 70, "#d83a2e"); r(127, 70, 1, 70, "#3e6ab0"); }
    else if (s.boden === "teppich"){ r(0, y0, W, h, s.b1); for (let y = y0; y < H; y += 4) for (let x = (y % 8) ? 2 : 0; x < W; x += 4) r(x, y, 1, 1, s.b2); }
    else if (s.boden === "sand"){ r(0, y0, W, h, s.b1); for (let k = 0; k < 600; k++) r(Math.floor(hsh(k, 8) * W), y0 + Math.floor(hsh(8, k) * h), 1, 1, s.b2); }
    /* Wandschatten auf dem Boden, Seitenwände, Vorderkante mit Tür */
    r(0, y0, W, 3, "#00000030"); r(0, y0 + 3, W, 2, "#00000014");
    r(0, 0, 6, H, s.sockel); r(1, 0, 3, H, s.w2); r(W - 6, 0, 6, H, s.sockel); r(W - 4, 0, 3, H, s.w2);
    r(0, H - 6, 110, 6, s.sockel); r(146, H - 6, 110, 6, s.sockel); r(0, H - 6, 110, 1, "#ffffff30"); r(146, H - 6, 110, 1, "#ffffff30");
    r(112, H - 8, 32, 8, "#a8643a"); for (let x = 114; x < 142; x += 3) r(x, H - 7, 1, 6, "#8a4a2a");   /* Fussmatte */
  }
  function fenster(x, y, s, nacht){
    r(x - 1, y - 1, 26, 22, K); r(x, y, 24, 20, "#8a5a32");
    r(x + 2, y + 2, 20, 16, nacht ? "#1e2c54" : "#9ad4f0"); r(x + 2, y + 12, 20, 6, nacht ? "#2a3a6a" : "#b8e4f8");
    if (!nacht){ r(x + 3, y + 14, 6, 4, "#6ab04a"); r(x + 12, y + 13, 9, 5, "#5aa040"); r(x + 4, y + 4, 4, 2, "#ffffff"); r(x + 6, y + 3, 4, 1, "#ffffff"); }
    r(x + 11, y + 2, 2, 16, "#8a5a32"); r(x + 2, y + 9, 20, 2, "#8a5a32"); r(x + 3, y + 3, 1, 5, "#e8f8ff");
    if (s.vorhang){ r(x - 4, y - 3, 6, 25, s.vorhang); r(x + 22, y - 3, 6, 25, s.vorhang); r(x - 4, y - 3, 6, 1, "#ffffff40"); r(x - 2, y, 1, 20, "#00000030"); r(x + 24, y, 1, 20, "#00000030"); r(x - 6, y - 4, 36, 2, "#5e3a22"); }
    r(x - 2, y + 20, 28, 3, "#a8743f"); r(x - 2, y + 20, 28, 1, "#c8955a");   /* Fensterbrett */
    r(x + 2, y + 16, 4, 4, "#c8703a"); r(x + 2, y + 13, 4, 3, "#d83a5a"); r(x + 18, y + 16, 4, 4, "#c8703a"); r(x + 18, y + 13, 4, 3, "#f0c040");
  }
  function lichtstrahl(x){ G.save(); G.globalAlpha = .1; G.fillStyle = "#fff4c0"; G.beginPath(); G.moveTo(x + 2, BODEN_Y); G.lineTo(x + 22, BODEN_Y); G.lineTo(x + 52, H - 10); G.lineTo(x + 26, H - 10); G.closePath(); G.fill(); G.restore(); }
  function bild(x, y, art){ r(x - 1, y - 1, 18, 14, K); r(x, y, 16, 12, "#c8955a"); r(x + 2, y + 2, 12, 8, art === 1 ? "#f0c890" : "#8ac8e8"); if (art === 1){ ov(x + 8, y + 6, 3, 3, "#d83a2e"); } else { r(x + 2, y + 7, 12, 3, "#5aa040"); r(x + 6, y + 4, 4, 3, "#f8f8f8"); r(x + 7, y + 3, 2, 1, "#f8f8f8"); } }
  function uhr(x, y, t){ I().kreis(G, x, y, 6, K); I().kreis(G, x, y, 5, "#f8f0dc"); const a = t / 4000, b = t / 48000; I().linie(G, x, y, x + Math.round(Math.sin(a) * 4), y - Math.round(Math.cos(a) * 4), K); I().linie(G, x, y, x + Math.round(Math.sin(b) * 3), y - Math.round(Math.cos(b) * 3), "#a83a2e"); }
  function regal(x, y, w, inhalt){
    r(x, y, w, 3, "#8a5a32"); r(x, y + 3, w, 1, "#5e3a22"); r(x + 2, y + 4, 2, 4, "#5e3a22"); r(x + w - 4, y + 4, 2, 4, "#5e3a22");
    for (let k = 0; k * 7 + 3 < w - 4; k++){ const ix = x + 3 + k * 7, s = hsh(k, x);
      if (inhalt === "brot"){ ov(ix + 3, y - 2, 3, 2, "#c8853a"); r(ix + 1, y - 3, 4, 1, "#e8a858"); }
      else if (inhalt === "glas"){ r(ix + 1, y - 7, 5, 7, "#e8f4f8"); r(ix + 2, y - 5, 3, 4, s < .5 ? "#f0a820" : "#c83a5a"); r(ix + 1, y - 8, 5, 1, "#8a5a32"); }
      else if (inhalt === "buch"){ for (let j = 0; j < 3; j++) r(ix + j * 2, y - 7 - (j % 2), 2, 7 + (j % 2), ["#d83a2e", "#3e6ab0", "#4a9a3a", "#f0c040", "#8060a8"][(k + j) % 5]); }
      else if (inhalt === "kaese"){ ov(ix + 3, y - 2, 3, 2, "#f8d050"); r(ix + 1, y - 3, 4, 1, "#f8e080"); }
      else if (inhalt === "topf"){ r(ix + 1, y - 5, 5, 5, s < .5 ? "#c8703a" : "#3e6ab0"); r(ix, y - 6, 7, 1, "#a85a2a"); }
      else if (inhalt === "werkzeug"){ r(ix + 3, y - 9, 1, 9, "#8a5a32"); r(ix + 1, y - 10, 5, 2, "#7a7a84"); }
      else if (inhalt === "pflanze"){ r(ix + 1, y - 3, 5, 3, "#c8703a"); r(ix, y - 7, 3, 4, "#4a9a3a"); r(ix + 3, y - 8, 3, 5, "#5aaa4a"); }
      else { r(ix + 1, y - 5, 5, 5, ["#c8955a", "#e0c08a", "#a8743f"][k % 3]); r(ix + 1, y - 5, 5, 1, "#ffffff40"); }
    }
  }
  function lampe(x, y){ r(x, 0, 1, y, "#3a3a44"); r(x - 5, y, 11, 4, "#5e3a22"); r(x - 4, y + 4, 9, 2, "#f8e070"); }

  /* Möbel auf dem Boden (Fuss bei y). Jede Funktion zeichnet, gibt Trefferbox zurück. */
  const kreis2 = (x, y, rr, f) => I().kreis(G, x, y, rr, f);
  /* Rakete «Sonnweid» (auch für hof-weltraum.js): Fuss bei x,y, Stufe 1–4 */
  function R0rakete(x, y, st, t){ if (window.KlassenHofAll) KlassenHofAll.rakete(G, x, y, st, t); }
  const MOEBEL = {
    theke: (x, y, t, o) => { const w = o.w || 60; r(x, y - 18, w, 18, "#8a5a32"); r(x, y - 20, w, 3, "#c8955a"); r(x, y - 20, w, 1, "#e0b078"); for (let k = 4; k < w - 4; k += 14) r(x + k, y - 15, 10, 11, "#74482a"); r(x + w - 16, y - 28, 12, 8, "#3a3a44"); r(x + w - 15, y - 27, 10, 4, "#8ac8a0"); r(x + w - 14, y - 22, 8, 2, "#5a5a64"); return [x, y - 28, w, 28]; },
    ofen: (x, y, t) => { r(x, y - 34, 40, 34, "#a8503a"); for (let yy = y - 34; yy < y; yy += 5) for (let xx = x + ((yy / 5) % 2) * 4; xx < x + 40; xx += 8) r(xx, yy, 7, 4, "#c0603e"); r(x + 18, y - 48, 8, 14, "#8a4030"); ov(x + 20, y - 12, 11, 9, "#2a1a12"); r(x + 9, y - 12, 22, 10, "#2a1a12");
      const f = Math.floor(t / 120) % 3; r(x + 12, y - 8, 16, 4, "#e05020"); r(x + 14 + f, y - 12, 4, 5, "#f8a020"); r(x + 21 - f, y - 13, 4, 6, "#f8d040"); r(x + 17, y - 10, 3, 3, "#fff0a0"); r(x - 2, y - 2, 44, 2, "#6a3a2a"); return [x, y - 48, 40, 48]; },
    sack: (x, y) => { ov(x + 6, y - 6, 7, 6, "#e8e0c8"); r(x + 3, y - 15, 6, 4, "#e8e0c8"); r(x + 2, y - 12, 8, 1, "#a8803a"); r(x + 3, y - 8, 6, 3, "#e0b030"); return [x - 1, y - 16, 14, 16]; },
    muehlstein: (x, y, t) => { ov(x + 18, y - 6, 20, 7, "#74747e"); ov(x + 18, y - 9, 18, 6, "#a4a4ae"); ov(x + 18, y - 9, 4, 2, "#5a5a64"); const a = t / 500; for (let k = 0; k < 4; k++){ const dx = Math.round(Math.cos(a + k * 1.57) * 13), dy = Math.round(Math.sin(a + k * 1.57) * 4); r(x + 18 + dx, y - 9 + dy, 2, 1, "#5a5a64"); } r(x + 17, y - 30, 3, 21, "#6a4228"); r(x + 6, y - 30, 26, 3, "#8a5a32"); return [x, y - 30, 36, 30]; },
    kessi: (x, y, t) => { r(x + 4, y - 4, 26, 4, "#3a3a44"); ov(x + 17, y - 12, 14, 10, "#c8703a"); ov(x + 17, y - 18, 14, 4, "#e8903a"); ov(x + 17, y - 18, 11, 3, "#f8f0e0"); r(x + 10, y - 14, 2, 6, "#f0a860");
      for (let k = 0; k < 3; k++){ const s = (t / 30 + k * 40) % 120; G.globalAlpha = Math.max(0, .5 - s / 240); r(x + 10 + k * 6, y - 22 - s / 6, 3, 3, "#ffffff"); G.globalAlpha = 1; } return [x, y - 24, 34, 24]; },
    kaeselaibe: (x, y) => { for (let k = 0; k < 3; k++){ ov(x + 8, y - 4 - k * 6, 8, 3, "#e8b830"); ov(x + 8, y - 6 - k * 6, 8, 3, "#f8d050"); } r(x + 14, y - 30, 2, 30, "#8a5a32"); return [x, y - 22, 18, 22]; },
    werkbank: (x, y, t) => { r(x, y - 16, 48, 4, "#c8955a"); r(x, y - 16, 48, 1, "#e0b078"); r(x + 2, y - 12, 3, 12, "#8a5a32"); r(x + 43, y - 12, 3, 12, "#8a5a32"); r(x + 2, y - 5, 44, 2, "#8a5a32"); r(x + 8, y - 20, 22, 4, "#e0c08a"); r(x + 8, y - 20, 22, 1, "#f0d8a8"); const s = Math.floor(t / 200) % 2; r(x + 32 + s, y - 24, 12, 3, "#b8b8c8"); r(x + 42 + s, y - 26, 4, 6, "#8a5a32"); return [x, y - 26, 48, 26]; },
    holzstapel: (x, y) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++){ const cx = x + 5 + j * 10 + k * 5, cy = y - 5 - k * 8; I().kreis(G, cx, cy, 4, "#8a5a32"); I().kreis(G, cx, cy, 3, "#e0c08a"); r(cx, cy, 1, 1, "#a8743f"); } return [x, y - 26, 32, 26]; },
    amboss: (x, y, t) => { r(x + 6, y - 6, 12, 6, "#3a3a44"); r(x + 8, y - 10, 8, 4, "#4a4a54"); r(x, y - 14, 26, 4, "#5a5a64"); r(x, y - 14, 26, 1, "#8a8a94"); r(x - 4, y - 13, 4, 2, "#5a5a64"); if (Math.floor(t / 300) % 4 === 0){ r(x + 10, y - 18, 1, 1, "#f8e070"); r(x + 14, y - 19, 1, 1, "#f8a020"); } return [x - 4, y - 18, 30, 18]; },
    esse: (x, y, t) => { r(x, y - 26, 34, 26, "#5a5a64"); for (let yy = y - 26; yy < y; yy += 6) for (let xx = x + ((yy / 6) % 2) * 5; xx < x + 34; xx += 10) r(xx, yy, 9, 5, "#6a6a74"); r(x + 10, y - 52, 14, 26, "#4a4a54"); const g = .6 + Math.sin(t / 150) * .2; r(x + 5, y - 18, 24, 8, "#2a1a12"); G.globalAlpha = g; r(x + 6, y - 16, 22, 6, "#f86020"); r(x + 10, y - 15, 12, 3, "#f8c040"); G.globalAlpha = 1; return [x, y - 52, 34, 52]; },
    scheibe: (x, y, t) => { r(x + 2, y - 12, 22, 12, "#8a5a32"); ov(x + 13, y - 14, 11, 3, "#6a4228"); const a = Math.floor(t / 100) % 4; ov(x + 13, y - 18, 5, 4, "#b8784a"); r(x + 10 + a, y - 20, 1, 3, "#d0905a"); return [x, y - 22, 26, 22]; },
    pult: (x, y) => { r(x, y - 12, 22, 3, "#c8955a"); r(x, y - 12, 22, 1, "#e0b078"); r(x + 2, y - 9, 2, 9, "#8a5a32"); r(x + 18, y - 9, 2, 9, "#8a5a32"); r(x + 5, y - 15, 8, 3, "#f8f8f8"); r(x + 14, y - 14, 4, 1, "#3e6ab0"); r(x + 6, y - 4, 10, 4, "#6a8a3a"); r(x + 6, y - 7, 10, 3, "#7a9a4a"); return [x, y - 15, 22, 15]; },
    tafel: (x, y) => { r(x - 1, 9, 62, 34, "#8a5a32"); r(x, 10, 60, 32, "#2e5a42"); for (let k = 0; k < 4; k++) r(x + 6, 16 + k * 6, 20 + Math.floor(hsh(k, x) * 28), 1, "#e8f0e8"); r(x + 40, 16, 1, 5, "#e8f0e8"); r(x + 38, 18, 5, 1, "#e8f0e8"); r(x + 2, 42, 56, 2, "#c8955a"); r(x + 6, 41, 4, 1, "#f8f8f8"); return [x, 9, 60, 36]; },
    globus: (x, y, t) => { r(x + 5, y - 3, 8, 3, "#8a5a32"); r(x + 8, y - 8, 2, 5, "#8a5a32"); I().kreis(G, x + 9, y - 14, 6, "#3e8ad0"); const a = Math.floor(t / 400) % 6; r(x + 4 + a, y - 17, 3, 3, "#5aa040"); r(x + 6 + (a + 3) % 6, y - 12, 4, 2, "#5aa040"); return [x, y - 20, 18, 20]; },
    buecherregal: (x, y) => { r(x, y - 46, 30, 46, "#6a4228"); for (let k = 0; k < 4; k++){ r(x + 2, y - 44 + k * 11, 26, 9, "#3e2618"); for (let j = 0; j < 8; j++){ const h = 6 + Math.floor(hsh(j, k + x) * 3); r(x + 3 + j * 3, y - 44 + k * 11 + 9 - h, 3, h, ["#d83a2e", "#3e6ab0", "#4a9a3a", "#f0c040", "#8060a8", "#e07030"][(j + k * 2) % 6]); } } return [x, y - 46, 30, 46]; },
    sessel: (x, y, o) => { const f = (o && o.f) || "#a83a2e"; r(x, y - 16, 18, 10, f); r(x - 2, y - 12, 4, 10, f); r(x + 16, y - 12, 4, 10, f); r(x + 2, y - 8, 14, 6, f); r(x + 2, y - 15, 14, 1, "#ffffff30"); r(x + 1, y - 2, 2, 2, "#3e2618"); r(x + 15, y - 2, 2, 2, "#3e2618"); return [x - 2, y - 16, 22, 16]; },
    tisch: (x, y, o) => { r(x, y - 12, 30, 4, "#a8743f"); r(x, y - 12, 30, 1, "#c8955a"); r(x + 2, y - 8, 2, 8, "#6a4228"); r(x + 26, y - 8, 2, 8, "#6a4228"); if (o && o.decke){ r(x - 1, y - 12, 32, 3, "#f8f0f0"); for (let k = 0; k < 32; k += 4) r(x - 1 + k, y - 12, 2, 3, "#d83a2e"); } r(x + 10, y - 17, 6, 5, "#f8f0dc"); r(x + 11, y - 19, 4, 2, "#f0c040"); for (const sx of [x - 8, x + 32]){ r(sx, y - 14, 6, 2, "#8a5a32"); r(sx, y - 12, 2, 12, "#6a4228"); r(sx + 4, y - 12, 2, 12, "#6a4228"); r(sx, y - 22, 2, 8, "#8a5a32"); } return [x - 8, y - 22, 46, 22]; },
    kamin: (x, y, t) => { r(x, y - 34, 38, 34, "#8a8a94"); for (let yy = y - 34; yy < y; yy += 6) for (let xx = x + ((yy / 6) % 2) * 5; xx < x + 38; xx += 10) r(xx, yy, 9, 5, "#a4a4ae"); r(x - 2, y - 36, 42, 4, "#6a4228"); r(x + 8, y - 22, 22, 22, "#2a1a12"); const f = Math.floor(t / 130) % 3; r(x + 11, y - 4, 16, 3, "#6a4228"); r(x + 13 + f, y - 10, 4, 6, "#f8a020"); r(x + 19 - f, y - 12, 4, 8, "#f8d040"); r(x + 16, y - 7, 3, 3, "#fff0a0"); r(x + 6, y - 42, 6, 6, "#c8703a"); r(x + 26, y - 41, 6, 5, "#4a9a3a"); return [x, y - 42, 38, 42]; },
    fass: (x, y) => { r(x + 1, y - 18, 14, 18, "#8a5a32"); r(x, y - 15, 16, 2, "#3a3a44"); r(x, y - 6, 16, 2, "#3a3a44"); r(x + 3, y - 18, 2, 18, "#a8743f"); ov(x + 8, y - 18, 7, 2, "#a8743f"); return [x, y - 20, 16, 20]; },
    pflanze: (x, y, t) => { r(x + 2, y - 8, 10, 8, "#c8703a"); r(x + 1, y - 9, 12, 2, "#a85a2a"); const w = Math.round(Math.sin(t / 900 + x) * 1); for (const [dx, dy, f] of [[0, -16, "#4a9a3a"], [6, -20, "#5aaa4a"], [3, -13, "#3e8a30"], [8, -14, "#4a9a3a"]]) r(x + dx + w, y + dy, 6, 6, f); return [x, y - 22, 14, 22]; },
    beet: (x, y, t, o) => { r(x, y - 8, 52, 8, "#6a4228"); r(x + 2, y - 7, 48, 5, "#4a3020"); for (let k = 0; k < 6; k++){ const px = x + 4 + k * 8, sw = Math.round(Math.sin(t / 800 + k) * 1); r(px + 2, y - 14, 1, 7, "#4a9a3a"); r(px + sw, y - 16, 5, 4, (o && o.f) || ["#d83a2e", "#f0c040", "#9a6ac8"][k % 3]); r(px + 4, y - 11, 3, 2, "#5aaa4a"); } return [x, y - 18, 52, 18]; },
    teleskop: (x, y, t) => { r(x + 6, y - 4, 14, 4, "#5a5a64"); r(x + 12, y - 16, 2, 12, "#5a5a64"); G.save(); G.translate(x + 13, y - 18); G.rotate(-.6 + Math.sin(t / 3000) * .1); r(-4, -3, 26, 6, "#3e6ab0"); r(-4, -3, 26, 1, "#6a9ae0"); r(20, -4, 4, 8, "#f0c040"); G.restore(); return [x, y - 34, 34, 34]; },
    box: (x, y, t, o) => { r(x, y - 24, 44, 2, "#8a5a32"); r(x, y - 14, 44, 2, "#8a5a32"); r(x, y - 26, 3, 26, "#6a4228"); r(x + 41, y - 26, 3, 26, "#6a4228"); r(x + 3, y - 4, 38, 4, "#e0c070"); for (let k = 0; k < 10; k++) r(x + 4 + k * 4, y - 6, 3, 1, "#c8a048"); if (!O || !TIERSTALL[O.def.id] || stallTiere(O.p.id).length > (o.i || 0)) tierZeichnen(o.tier, x + 22, y - 3, t, o.i || 0); return [x, y - 30, 44, 30]; },
    trog: (x, y) => { r(x, y - 8, 34, 8, "#8a5a32"); r(x + 2, y - 7, 30, 3, "#e0c070"); r(x + 3, y - 8, 28, 1, "#f0d890"); r(x + 2, y - 2, 3, 2, "#5e3a22"); r(x + 29, y - 2, 3, 2, "#5e3a22"); return [x, y - 10, 34, 10]; },
    heu: (x, y) => { ov(x + 14, y - 8, 14, 9, "#d8b850"); ov(x + 12, y - 12, 10, 6, "#e8c860"); for (let k = 0; k < 10; k++) r(x + 4 + Math.floor(hsh(k, x) * 22), y - 14 + Math.floor(hsh(x, k) * 12), 3, 1, "#f0d890"); return [x, y - 18, 28, 18]; },
    bienenkasten: (x, y, t) => { r(x, y - 22, 24, 22, "#f0c040"); r(x, y - 22, 24, 2, "#f8e080"); r(x - 2, y - 24, 28, 3, "#8a5a32"); r(x, y - 15, 24, 1, "#c89020"); r(x, y - 8, 24, 1, "#c89020"); r(x + 9, y - 4, 6, 2, "#2a1a12"); for (let k = 0; k < 3; k++){ const a = t / 300 + k * 2; r(x + 12 + Math.round(Math.cos(a) * 14), y - 26 + Math.round(Math.sin(a * 1.3) * 6), 2, 1, "#2a2a2a"); } return [x - 2, y - 30, 28, 30]; },
    schleuder: (x, y, t) => { r(x + 2, y - 26, 22, 26, "#b8b8c8"); r(x + 2, y - 26, 22, 2, "#e8e8f0"); r(x + 4, y - 22, 2, 18, "#e8e8f0"); r(x + 11, y - 32, 4, 6, "#5a5a64"); const a = Math.floor(t / 90) % 2; r(x + 8 + a * 4, y - 34, 6, 2, "#8a5a32"); r(x + 9, y - 5, 8, 3, "#f0a820"); return [x, y - 34, 26, 34]; },
    netz: (x, y) => { r(x, y - 30, 2, 30, "#8a5a32"); r(x + 36, y - 30, 2, 30, "#8a5a32"); for (let k = 0; k < 6; k++){ r(x + 2, y - 28 + k * 5, 34, 1, "#c8b890"); r(x + 4 + k * 6, y - 28, 1, 26, "#c8b890"); } r(x + 10, y - 16, 6, 3, "#6a9ac0"); r(x + 22, y - 10, 6, 3, "#6a9ac0"); return [x, y - 30, 38, 30]; },
    presse: (x, y, t) => { r(x, y - 6, 34, 6, "#6a4228"); ov(x + 17, y - 12, 13, 6, "#8a5a32"); r(x + 5, y - 30, 3, 24, "#5e3a22"); r(x + 26, y - 30, 3, 24, "#5e3a22"); r(x + 3, y - 32, 28, 4, "#8a5a32"); const p = Math.floor(t / 400) % 3; r(x + 16, y - 28, 2, 10 + p, "#5a5a64"); r(x + 9, y - 18 + p, 16, 3, "#a8743f"); r(x + 30, y - 6, 6, 4, "#d83a5a"); return [x, y - 32, 36, 32]; },
    vitrine: (x, y, t, o) => { r(x, y - 12, 26, 12, "#8a5a32"); r(x, y - 28, 26, 16, "#c8e8f0"); r(x, y - 28, 26, 1, "#e8f8ff"); r(x + 1, y - 27, 1, 14, "#ffffff"); const f = ["#f0c040", "#c87a4a", "#8a8a9a", "#d83a5a"][(o && o.i) || 0]; ov(x + 13, y - 17, 5, 3, f); r(x + 11, y - 19, 3, 1, "#fff8c0"); if (Math.floor(t / 700) % 3 === 0) r(x + 18, y - 24, 1, 1, "#ffffff"); return [x, y - 28, 26, 28]; },
    klavier: (x, y) => { r(x, y - 30, 40, 30, "#2a1a12"); r(x + 2, y - 28, 36, 8, "#3e2618"); r(x - 2, y - 16, 44, 4, "#2a1a12"); for (let k = 0; k < 10; k++) r(x - 1 + k * 4, y - 16, 3, 2, "#f8f8f0"); for (let k = 0; k < 7; k++) r(x + 2 + k * 5, y - 16, 2, 1, K); r(x + 14, y - 36, 12, 6, "#f8f0dc"); return [x - 2, y - 36, 44, 36]; },
    trommel: (x, y) => { ov(x + 8, y - 4, 8, 3, "#a83a2e"); r(x, y - 14, 16, 10, "#d83a2e"); ov(x + 8, y - 14, 8, 3, "#f8f0dc"); for (let k = 0; k < 4; k++) r(x + 1 + k * 4, y - 12, 1, 7, "#f0c040"); return [x, y - 18, 16, 18]; },
    bett: (x, y) => { r(x, y - 14, 44, 14, "#8a5a32"); r(x + 2, y - 16, 40, 8, "#f8f0f0"); r(x + 2, y - 16, 12, 6, "#ffffff"); r(x + 14, y - 16, 28, 8, "#4a8ad8"); for (let k = 14; k < 42; k += 6) r(x + k, y - 15, 3, 3, "#6aa8e8"); r(x, y - 26, 4, 26, "#6a4228"); return [x, y - 26, 44, 26]; },
    becken: (x, y, t) => { r(x, y - 34, 120, 34, "#5a8ab0"); r(x + 3, y - 31, 114, 28, "#4ab0e0"); for (let k = 0; k < 8; k++){ const s = Math.floor(t / 300 + k) % 6; r(x + 8 + k * 14 + s, y - 26 + (k % 3) * 8, 6, 1, "#a8e4f8"); } for (let k = 0; k < 4; k++) r(x + 20 + k * 26, y - 32, 2, 28, "#f8f8f8"); r(x + 100, y - 46, 2, 14, "#b8b8c8"); r(x + 108, y - 46, 2, 14, "#b8b8c8"); for (let k = 0; k < 3; k++) r(x + 100, y - 44 + k * 4, 10, 1, "#b8b8c8"); return [x, y - 46, 120, 46]; },
    matte: (x, y) => { r(x, y - 8, 40, 8, "#3e6ab0"); r(x, y - 8, 40, 2, "#5a8ad8"); r(x + 6, y - 46, 1, 30, "#8a8a94"); r(x + 30, y - 46, 1, 30, "#8a8a94"); I().kreis(G, x + 6, y - 14, 3, "#c8955a"); I().kreis(G, x + 30, y - 14, 3, "#c8955a"); return [x, y - 46, 40, 46]; },
    buehne: (x, y, t) => { r(x, y - 20, 140, 20, "#7a4a2a"); r(x, y - 20, 140, 2, "#a8743f"); r(x - 4, 4, 30, y - 24, "#a8202e"); r(x + 114, 4, 30, y - 24, "#a8202e"); for (let k = 0; k < 6; k++){ r(x + k * 5, 4, 1, y - 24, "#80141e"); r(x + 116 + k * 5, 4, 1, y - 24, "#80141e"); } r(x - 4, 2, 148, 6, "#d8b040"); const s = Math.floor(t / 600) % 2; G.globalAlpha = .18; r(x + 40 + s * 30, 8, 30, y - 28, "#fff8c0"); G.globalAlpha = 1; return [x, y - 30, 140, 30]; },
    leinwand: (x, y, t) => { r(x, 6, 120, 40, "#f8f8f0"); r(x - 2, 4, 124, 2, "#3a3a44"); const f = Math.floor(t / 800) % 3; r(x + 10, 30, 100, 16, ["#5aa040", "#3e8ad0", "#e0a040"][f]); I().kreis(G, x + 30 + f * 20, 18, 6, "#f8e070"); r(x + 60, 24, 14, 10, "#a83a2e"); return [x, 4, 120, 44]; },
    stuhlreihe: (x, y) => { for (let k = 0; k < 6; k++){ r(x + k * 14, y - 10, 12, 6, "#a8202e"); r(x + k * 14, y - 14, 12, 4, "#c8303e"); r(x + k * 14 + 1, y - 4, 2, 4, "#3a3a44"); r(x + k * 14 + 9, y - 4, 2, 4, "#3a3a44"); } return [x, y - 14, 84, 14]; },
    manege: (x, y, t) => { ov(x + 60, y - 14, 60, 16, "#d83a2e"); ov(x + 60, y - 16, 54, 13, "#e8c890"); for (let k = 0; k < 12; k++){ const a = k / 12 * 6.28; r(x + 60 + Math.round(Math.cos(a) * 57), y - 15 + Math.round(Math.sin(a) * 14), 3, 2, "#f8f0dc"); } const b = Math.round(Math.sin(t / 300) * 5); I().kreis(G, x + 60, y - 30 + b, 6, "#3e6ab0"); r(x + 56, y - 34 + b, 3, 3, "#f0c040"); return [x, y - 36, 120, 36]; },
    kisten: (x, y) => { for (const [dx, dy, w] of [[0, 0, 16], [16, 0, 14], [6, -14, 14]]){ r(x + dx, y + dy - 14, w, 14, "#a8743f"); r(x + dx, y + dy - 14, w, 1, "#c8955a"); r(x + dx, y + dy - 8, w, 1, "#6a4228"); r(x + dx + w / 2, y + dy - 14, 1, 14, "#6a4228"); } return [x, y - 28, 30, 28]; },
    pakete: (x, y) => { for (const [dx, dy, w, h] of [[0, 0, 14, 10], [14, 0, 12, 12], [4, -10, 12, 9], [16, -12, 9, 8]]){ r(x + dx, y + dy - h, w, h, "#c8955a"); r(x + dx + w / 2 - 1, y + dy - h, 2, h, "#8a5a32"); r(x + dx, y + dy - h, w, 1, "#e0b078"); } return [x, y - 24, 26, 24]; },
    schalter: (x, y, t, o) => { MOEBEL.theke(x, y, t, { w: 70 }); r(x + 4, y - 40, 62, 18, "#e8f4f8"); r(x + 4, y - 40, 62, 2, "#8a5a32"); r(x + 34, y - 40, 2, 18, "#8a5a32"); r(x + 8, y - 36, 22, 2, "#3e6ab0"); return [x, y - 40, 70, 40]; },
    tresor: (x, y, t) => { r(x, y - 26, 26, 26, "#5a5a64"); r(x + 2, y - 24, 22, 22, "#74747e"); I().kreis(G, x + 13, y - 13, 5, "#3a3a44"); const a = t / 800; r(x + 13 + Math.round(Math.cos(a) * 3), y - 13 + Math.round(Math.sin(a) * 3), 1, 1, "#f0c040"); for (let k = 0; k < 5; k++) ov(x + 32 + k * 3, y - 3 - (k % 2) * 3, 3, 2, "#f0c040"); return [x, y - 26, 44, 26]; },
    thron: (x, y) => { r(x, y - 38, 28, 38, "#d8b040"); r(x + 4, y - 34, 20, 20, "#a83a2e"); r(x + 2, y - 14, 24, 6, "#a83a2e"); r(x + 10, y - 42, 8, 4, "#d8b040"); r(x + 12, y - 44, 4, 2, "#f8e070"); return [x, y - 44, 28, 44]; },
    spielkiste: (x, y, t) => { r(x, y - 14, 26, 14, "#e86a6a"); r(x, y - 14, 26, 2, "#f89a9a"); for (const [dx, f] of [[4, "#4a9ad8"], [11, "#f0c040"], [18, "#5aaa4a"]]) r(x + dx, y - 20, 5, 6, f); I().kreis(G, x + 34, y - 5, 4, "#d83a2e"); r(x + 32, y - 7, 2, 1, "#fff"); return [x, y - 20, 40, 20]; },
    liege: (x, y) => { r(x, y - 12, 40, 6, "#f8f8f8"); r(x, y - 12, 40, 1, "#ffffff"); r(x + 2, y - 6, 2, 6, "#8a8a94"); r(x + 36, y - 6, 2, 6, "#8a8a94"); r(x + 30, y - 16, 8, 4, "#4a9a8a"); r(x + 44, y - 26, 12, 26, "#e8f0f0"); r(x + 46, y - 24, 8, 6, "#d83a2e"); r(x + 49, y - 25, 2, 8, "#ffffff"); return [x, y - 26, 56, 26]; },
    treppe: (x, y) => { for (let k = 0; k < 6; k++) r(x + k * 6, y - 8 - k * 7, 30 - k * 4, 8, k % 2 ? "#8a5a32" : "#a8743f"); r(x - 2, y - 52, 2, 52, "#5e3a22"); return [x, y - 52, 34, 52]; },
    messgeraet: (x, y, t) => { r(x + 8, y - 30, 2, 30, "#5a5a64"); const a = t / 200; for (let k = 0; k < 3; k++){ const dx = Math.round(Math.cos(a + k * 2.1) * 6), dy = Math.round(Math.sin(a + k * 2.1) * 2); r(x + 9 + dx, y - 32 + dy, 3, 2, "#d83a2e"); } r(x + 16, y - 20, 16, 20, "#e8e8f0"); r(x + 18, y - 18, 12, 6, "#2a3a6a"); r(x + 19, y - 15 + Math.round(Math.sin(t / 400) * 2), 10, 1, "#8ae0a0"); return [x, y - 34, 34, 34]; },
    rad: (x, y, t) => { const a = t / 400; for (const cx of [x + 8, x + 34]){ I().kreis(G, cx, y - 8, 7, K); I().kreis(G, cx, y - 8, 6, "#d8d8e0"); I().kreis(G, cx, y - 8, 5, "#5a5a64"); r(cx + Math.round(Math.cos(a) * 4), y - 8 + Math.round(Math.sin(a) * 4), 1, 1, "#d8d8e0"); } I().linie(G, x + 8, y - 8, x + 20, y - 18, "#d83a2e"); I().linie(G, x + 20, y - 18, x + 34, y - 8, "#d83a2e"); I().linie(G, x + 20, y - 18, x + 28, y - 18, "#d83a2e"); r(x + 18, y - 21, 6, 2, "#3a3a44"); return [x, y - 22, 44, 22]; },
    korbstapel: (x, y) => { for (let k = 0; k < 3; k++){ const cx = x + k * 11; r(cx, y - 10, 10, 10, "#c8a060"); for (let j = 1; j < 10; j += 2) r(cx + j, y - 10, 1, 10, "#a8803a"); r(cx, y - 6, 10, 1, "#a8803a"); } r(x + 4, y - 16, 22, 6, "#c8b070"); return [x, y - 16, 34, 16]; },
    glacetheke: (x, y, t) => { r(x, y - 18, 60, 18, "#f8f0f0"); r(x, y - 26, 60, 8, "#c8e8f0"); r(x, y - 26, 60, 1, "#e8f8ff"); for (let k = 0; k < 6; k++) ov(x + 6 + k * 9, y - 20, 4, 2, ["#f8d0e0", "#f8e070", "#8a5a32", "#a8e0a0", "#f8f8f0", "#c83a5a"][k]); r(x, y - 10, 60, 2, "#e890b0"); return [x, y - 26, 60, 26]; },
    /* ---------- Pipo 18.12.: «mehr Gebäude, gehe ins Detail» → eigene Möbel für die neuen Werkstätten ---------- */
    oelpresse: (x, y, t) => { r(x, y - 44, 4, 44, "#6a4228"); r(x + 36, y - 44, 4, 44, "#6a4228"); r(x, y - 46, 40, 5, "#8a5a32"); r(x, y - 46, 40, 1, "#b07a44");
      const d = Math.round(Math.sin(t / 500) * 3); r(x + 18, y - 41, 4, 14 + d, "#a4a4ae"); for (let k = 0; k < 14 + d; k += 3) r(x + 18, y - 41 + k, 4, 1, "#7e7e88"); r(x + 6, y - 27 + d, 28, 5, "#a8743f"); r(x + 4 + Math.round(Math.cos(t / 300) * 6), y - 44, 32 - Math.round(Math.cos(t / 300) * 12), 2, "#5e3a22");
      r(x + 6, y - 18, 28, 10, "#8a5a32"); r(x + 8, y - 17, 24, 3, "#e8c040"); r(x + 30, y - 10, 3, 3, "#8a5a32"); const tr = (t / 120) % 12; r(x + 31, y - 7 + tr, 1, 2, "#e8c040"); r(x + 27, y - 4, 8, 4, "#e8f4f8"); r(x + 28, y - 3, 6, 2, "#e8c040"); return [x, y - 46, 40, 46]; },
    spinnrad: (x, y, t) => { const a = t / 300; I().kreis(G, x + 16, y - 24, 13, "#6a4228"); I().kreis(G, x + 16, y - 24, 11, "#c8955a"); I().kreis(G, x + 16, y - 24, 10, "#f0e0c0");
      for (let k = 0; k < 6; k++){ const w = a + k * Math.PI / 3; I().linie(G, x + 16, y - 24, x + 16 + Math.round(Math.cos(w) * 10), y - 24 + Math.round(Math.sin(w) * 10), "#8a5a32"); } I().kreis(G, x + 16, y - 24, 2, "#5e3a22");
      r(x + 4, y - 10, 30, 3, "#8a5a32"); r(x + 6, y - 7, 2, 7, "#6a4228"); r(x + 30, y - 7, 2, 7, "#6a4228"); r(x + 32, y - 30, 2, 22, "#6a4228"); ov(x + 33, y - 32, 4, 3, "#f4f0e6"); I().linie(G, x + 30, y - 31, x + 18, y - 26, "#e8e0d0"); return [x, y - 38, 40, 38]; },
    webstuhl: (x, y, t) => { r(x, y - 42, 3, 42, "#6a4228"); r(x + 45, y - 42, 3, 42, "#6a4228"); r(x, y - 42, 48, 3, "#8a5a32"); r(x, y - 16, 48, 3, "#8a5a32");
      for (let k = 4; k < 44; k += 2) r(x + k, y - 39, 1, 23, "#e8e0d0"); const n = Math.floor(t / 900) % 8; for (let k = 0; k < 8; k++) r(x + 4, y - 19 - k * 2, 40, 2, k <= n ? ["#d83a2e", "#f0c040", "#3e6ab0", "#4a9a3a"][k % 4] : "#00000000");
      const sx = x + 4 + Math.round((Math.sin(t / 400) + 1) * 17); r(sx, y - 21 - n * 2, 6, 2, "#a8743f"); r(x + 3, y - 13, 42, 4, "#c8955a"); r(x + 6, y - 9, 2, 9, "#6a4228"); r(x + 40, y - 9, 2, 9, "#6a4228"); return [x, y - 42, 48, 42]; },
    naehtisch: (x, y, t) => { r(x, y - 14, 44, 4, "#a8743f"); r(x, y - 14, 44, 1, "#c8955a"); r(x + 2, y - 10, 2, 10, "#6a4228"); r(x + 40, y - 10, 2, 10, "#6a4228");
      r(x + 8, y - 28, 22, 6, "#3a3a44"); r(x + 8, y - 28, 22, 1, "#5a5a64"); r(x + 26, y - 28, 5, 14, "#3a3a44"); r(x + 9, y - 22, 4, 8, "#3a3a44"); r(x + 13, y - 27, 10, 2, "#f0c040"); const h = Math.floor(t / 90) % 2; r(x + 10, y - 22 + h, 1, 4, "#c8c8d0");
      r(x + 2, y - 16, 28, 2, "#e86aa0"); for (let k = 2; k < 28; k += 4) r(x + k, y - 16, 2, 2, "#f8c8d8"); kreis2(x + 38, y - 18, 3, "#3e6ab0"); r(x + 37, y - 22, 2, 2, "#c8c8d0"); return [x, y - 30, 44, 30]; },
    puppe: (x, y, t, o) => { const f = (o && o.f) || "#d83a2e"; r(x + 9, y - 4, 2, 4, "#5e3a22"); r(x + 4, y - 2, 12, 2, "#5e3a22"); r(x + 9, y - 10, 2, 6, "#5e3a22");
      r(x + 3, y - 32, 14, 6, f); r(x + 2, y - 26, 16, 16, f); r(x + 1, y - 14, 18, 4, f); r(x + 5, y - 32, 10, 2, "#f8f0dc"); r(x + 9, y - 36, 2, 4, "#c8955a"); ov(x + 10, y - 37, 3, 2, "#c8955a"); for (let k = 0; k < 3; k++) r(x + 9, y - 28 + k * 5, 2, 2, "#f0c040"); return [x, y - 40, 20, 40]; },
    ziegelofen: (x, y, t) => { ov(x + 22, y - 14, 22, 18, "#8a3a2a"); for (let k = 0; k < 6; k++) for (let j = 0; j < 7; j++) r(x + 4 + j * 6 + (k % 2) * 3, y - 28 + k * 4, 5, 3, "#b04a32"); r(x, y - 10, 44, 10, "#8a3a2a");
      r(x + 30, y - 48, 8, 20, "#6a2a1e"); const fl = Math.floor(t / 110) % 3; ov(x + 22, y - 6, 9, 7, "#2a1a12"); ov(x + 22, y - 4, 7, 4 + fl, ["#f0a020", "#f8d040", "#e06020"][fl]); ov(x + 22, y - 3, 4, 2, "#fff4c0");
      if (fl === 0) r(x + 33, y - 52, 3, 3, "#c8c8c890"); return [x, y - 48, 44, 48]; },
    ziegelstapel: (x, y) => { for (let k = 0; k < 5; k++) for (let j = 0; j < 4 - (k > 2 ? 1 : 0); j++) { r(x + j * 9 + (k % 2) * 4, y - 5 - k * 5, 8, 4, k % 2 ? "#b84a32" : "#c85a3a"); r(x + j * 9 + (k % 2) * 4, y - 5 - k * 5, 8, 1, "#e07a5a"); } r(x, y - 1, 38, 1, "#6a4228"); return [x, y - 30, 40, 30]; },
    kerzenkessel: (x, y, t) => { r(x + 4, y - 4, 30, 4, "#5a5a64"); const fl = Math.floor(t / 100) % 3; for (let k = 0; k < 4; k++) r(x + 8 + k * 6, y - 8 - (fl + k) % 3, 3, 4, ["#f0a020", "#f8d040", "#e06020"][(fl + k) % 3]);
      ov(x + 19, y - 16, 15, 7, "#3a3a44"); r(x + 4, y - 22, 30, 8, "#3a3a44"); r(x + 6, y - 22, 26, 3, "#f8f0c8"); r(x + 2, y - 50, 2, 30, "#6a4228"); r(x + 34, y - 50, 2, 30, "#6a4228"); r(x + 2, y - 50, 34, 2, "#8a5a32");
      const d = Math.round((Math.sin(t / 700) + 1) * 5); for (let k = 0; k < 5; k++){ r(x + 8 + k * 5, y - 48, 1, 6 + d, "#e8e0d0"); r(x + 7 + k * 5, y - 42 + d, 3, 10, ["#f8f0c8", "#e86aa0", "#f0c040", "#8ac8f0", "#f8f0c8"][k]); } return [x, y - 52, 38, 52]; },
    kerzenstaender: (x, y, t) => { r(x, y - 6, 30, 6, "#8a5a32"); for (let k = 0; k < 4; k++){ const h = 10 + (k * 5) % 8, fl = Math.floor(t / 130 + k) % 2; r(x + 3 + k * 7, y - 6 - h, 4, h, ["#f8f0c8", "#d83a2e", "#f0c040", "#3e6ab0"][k]); r(x + 4 + k * 7, y - 9 - h - fl, 2, 3 + fl, "#f8d040"); r(x + 4 + k * 7, y - 7 - h, 2, 1, "#f0a020"); } return [x, y - 26, 30, 26]; },
    einmachherd: (x, y, t) => { r(x, y - 26, 40, 26, "#e8e8f0"); r(x, y - 26, 40, 3, "#3a3a44"); r(x + 4, y - 18, 32, 14, "#c8c8d0"); r(x + 6, y - 16, 28, 10, "#3a3a44"); r(x + 8, y - 14, 24, 2, "#e06020");
      ov(x + 20, y - 30, 12, 4, "#a4a4ae"); r(x + 8, y - 38, 24, 9, "#c8c8d0"); r(x + 10, y - 36, 20, 3, "#c83a5a"); r(x + 6, y - 38, 28, 2, "#84848e"); const s = (t / 500) % 1; for (let k = 0; k < 3; k++) r(x + 12 + k * 7 + Math.round(Math.sin(t / 300 + k) * 2), y - 42 - Math.round(((s + k / 3) % 1) * 10), 2, 2, "#ffffff90");
      for (let k = 0; k < 3; k++){ r(x + 42 + k * 7, y - 8, 6, 8, "#e8f4f8"); r(x + 43 + k * 7, y - 6, 4, 5, k % 2 ? "#5a3a8a" : "#c83a5a"); r(x + 42 + k * 7, y - 10, 6, 2, "#f8f0dc"); r(x + 42 + k * 7, y - 10, 6, 1, "#d83a2e"); } return [x, y - 44, 62, 44]; },
    seilrad: (x, y, t) => { r(x, y - 30, 4, 30, "#6a4228"); const a = t / 200; I().kreis(G, x + 2, y - 30, 7, "#8a5a32"); for (let k = 0; k < 3; k++){ const w = a + k * 2.09; r(x + 2 + Math.round(Math.cos(w) * 5), y - 30 + Math.round(Math.sin(w) * 5), 2, 2, "#c8c8d0"); }
      for (let k = 0; k < 60; k += 2) r(x + 8 + k, y - 30 + Math.round(Math.sin((k + t / 60) / 3)), 2, 2, k % 4 ? "#c8b070" : "#a89050"); r(x + 66, y - 32, 4, 32, "#6a4228"); r(x + 64, y - 34, 8, 3, "#8a5a32");
      for (let k = 0; k < 3; k++){ ov(x + 22 + k * 14, y - 4, 6, 3, "#c8b070"); ov(x + 22 + k * 14, y - 5, 3, 1, "#a89050"); } return [x, y - 36, 72, 36]; },
    schnitzbank: (x, y, t) => { r(x, y - 14, 46, 4, "#a8743f"); r(x + 2, y - 10, 3, 10, "#6a4228"); r(x + 41, y - 10, 3, 10, "#6a4228"); r(x + 36, y - 20, 8, 6, "#5e3a22");
      const n = Math.floor(t / 1200) % 4; r(x + 14, y - 30, 10, 16, "#c8955a"); if (n > 0){ r(x + 14, y - 30, 3, 4, "#00000000"); r(x + 16, y - 33, 6, 4, "#c8955a"); r(x + 17, y - 31, 1, 1, K); } if (n > 1){ r(x + 12, y - 22, 3, 6, "#c8955a"); r(x + 23, y - 22, 3, 6, "#c8955a"); } if (n > 2) r(x + 15, y - 26, 8, 2, "#d83a2e");
      if (Math.floor(t / 150) % 3 === 0) r(x + 26 + Math.floor(t / 50) % 6, y - 18 + Math.floor(t / 70) % 4, 2, 1, "#e0c08a"); for (let k = 0; k < 5; k++) r(x + 4 + k * 8, y - 15, 3, 1, "#e0c08a"); r(x + 30, y - 18, 1, 6, "#84848e"); r(x + 29, y - 13, 3, 3, "#6a4228"); return [x, y - 34, 46, 34]; },
    kraeuterschrank: (x, y) => { r(x, y - 50, 40, 50, "#6a4228"); r(x + 1, y - 49, 38, 1, "#8a5a32"); for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++){ r(x + 2 + j * 9, y - 46 + k * 9, 8, 8, "#a8743f"); r(x + 3 + j * 9, y - 44 + k * 9, 6, 2, "#f8f0dc"); r(x + 5 + j * 9, y - 41 + k * 9, 2, 1, "#f0c040"); }
      for (let k = 0; k < 4; k++){ r(x + 4 + k * 9, y - 56, 5, 6, "#c8703a"); r(x + 3 + k * 9, y - 60, 3, 4, "#4a9a3a"); r(x + 6 + k * 9, y - 61, 3, 5, k % 2 ? "#9a6ac8" : "#5aaa4a"); } return [x, y - 62, 40, 62]; },
    moerser: (x, y, t) => { r(x, y - 12, 40, 4, "#a8743f"); r(x + 2, y - 8, 2, 8, "#6a4228"); r(x + 36, y - 8, 2, 8, "#6a4228"); ov(x + 12, y - 15, 6, 3, "#a4a4ae"); r(x + 7, y - 18, 10, 4, "#c8c8d0"); r(x + 8, y - 17, 8, 1, "#4a9a3a");
      const a = Math.sin(t / 200) * 3; I().linie(G, x + 12 + Math.round(a), y - 17, x + 18 + Math.round(a), y - 28, "#e8e8f0"); for (let k = 0; k < 3; k++){ r(x + 24 + k * 5, y - 22, 4, 10, "#e8f4f8"); r(x + 25 + k * 5, y - 18, 2, 5, ["#4a9a3a", "#9a6ac8", "#f0c040"][k]); }
      for (let k = 0; k < 4; k++){ r(x + 4 + k * 9, y - 50, 1, 8, "#8a5a32"); r(x + 2 + k * 9, y - 44, 5, 6, ["#5aaa4a", "#9a6ac8", "#4a9a3a", "#e0c040"][k]); } r(x, y - 51, 40, 2, "#6a4228"); return [x, y - 52, 40, 52]; },
    kaffeemaschine: (x, y, t) => { r(x, y - 18, 60, 18, "#5e3a22"); r(x, y - 20, 60, 3, "#c8955a"); r(x + 4, y - 38, 20, 18, "#c8c8d0"); r(x + 4, y - 38, 20, 3, "#e8e8f0"); r(x + 8, y - 32, 12, 6, "#3a3a44"); r(x + 9, y - 31, 4, 2, "#d83a2e"); r(x + 15, y - 31, 4, 2, "#4a9a3a");
      r(x + 10, y - 26, 2, 3, "#84848e"); r(x + 9, y - 23, 5, 3, "#f8f8f8"); for (let k = 0; k < 3; k++) r(x + 10 + Math.round(Math.sin(t / 250 + k) * 2), y - 42 - ((t / 40 + k * 6) % 14), 2, 2, "#ffffff80");
      ov(x + 44, y - 26, 10, 6, "#e8f4f880"); r(x + 36, y - 26, 16, 5, "#c8853a"); r(x + 36, y - 27, 16, 2, "#f8f0f0"); r(x + 43, y - 30, 2, 3, "#d83a2e"); r(x + 34, y - 21, 20, 1, "#e8e8f0"); return [x, y - 44, 60, 44]; },
    bistro: (x, y) => { r(x + 10, y - 16, 2, 16, "#3a3a44"); ov(x + 11, y - 17, 10, 2, "#f8f0dc"); r(x + 5, y - 1, 12, 1, "#3a3a44"); r(x + 8, y - 21, 6, 4, "#f8f8f8"); r(x + 9, y - 20, 4, 2, "#8a5a32");
      for (const dx of [-8, 26]){ r(x + dx, y - 10, 8, 2, "#d83a2e"); r(x + dx + (dx < 0 ? 0 : 6), y - 20, 2, 10, "#3a3a44"); r(x + dx, y - 8, 1, 8, "#3a3a44"); r(x + dx + 7, y - 8, 1, 8, "#3a3a44"); } return [x - 8, y - 22, 42, 22]; },
    futtermischer: (x, y, t) => { r(x + 4, y - 30, 30, 30, "#3e6a3a"); r(x + 4, y - 30, 30, 3, "#5a8a4a"); for (let k = 0; k < 30; k += 6) r(x + 4, y - 24 + k * .8, 30, 1, "#2e5a2a"); ov(x + 19, y - 31, 14, 3, "#c8a048");
      const a = t / 250; I().linie(G, x + 19, y - 50, x + 19, y - 31, "#84848e"); I().linie(G, x + 19 - Math.round(Math.cos(a) * 10), y - 32, x + 19 + Math.round(Math.cos(a) * 10), y - 32, "#a4a4ae"); r(x + 14, y - 54, 10, 6, "#d83a2e");
      for (const [dx, f] of [[2, "#e0b030"], [8, "#e88a30"], [14, "#4a9a3a"]]) r(x + 36 + (dx / 2), y - 4 - dx / 2, 4, 4 + dx / 2, f); return [x, y - 54, 48, 54]; },
    staffelei: (x, y, t, o) => { I().linie(G, x + 4, y, x + 14, y - 46, "#8a5a32"); I().linie(G, x + 26, y, x + 16, y - 46, "#8a5a32"); I().linie(G, x + 15, y - 46, x + 15, y, "#6a4228"); r(x + 2, y - 16, 26, 2, "#8a5a32");
      r(x + 1, y - 42, 28, 24, "#f8f8f0"); r(x + 1, y - 42, 28, 1, "#c8c8c0"); const n = (o && o.i) || 0, b = Math.floor(t / 2000 + n) % 3;
      if (b === 0){ r(x + 3, y - 40, 24, 10, "#8ac8f0"); kreis2(x + 22, y - 36, 3, "#f8d040"); r(x + 3, y - 30, 24, 10, "#5aa843"); ov(x + 11, y - 30, 7, 4, "#3f8530"); r(x + 18, y - 28, 4, 4, "#d83a2e"); }
      else if (b === 1){ r(x + 3, y - 40, 24, 20, "#1e2c54"); kreis2(x + 15, y - 30, 6, "#e88a30"); r(x + 9, y - 31, 12, 2, "#c8a878"); for (let k = 0; k < 6; k++) r(x + 4 + k * 4, y - 39 + (k * 5) % 7, 1, 1, "#f8f0dc"); }
      else { r(x + 3, y - 40, 24, 20, "#f0e0c0"); for (let k = 0; k < 5; k++) kreis2(x + 7 + k * 4, y - 30 + (k % 2) * 4, 2, ["#e86aa0", "#f0c040", "#9a6ac8", "#d83a2e", "#e86aa0"][k]); r(x + 5, y - 24, 20, 2, "#4a9a3a"); } return [x, y - 46, 30, 46]; },
    palette: (x, y) => { r(x, y - 12, 40, 4, "#a8743f"); r(x + 2, y - 8, 2, 8, "#6a4228"); r(x + 36, y - 8, 2, 8, "#6a4228"); ov(x + 14, y - 15, 10, 3, "#e0c08a"); for (let k = 0; k < 5; k++) r(x + 7 + k * 3, y - 16 + (k % 2), 2, 2, ["#d83a2e", "#f0c040", "#3e6ab0", "#4a9a3a", "#f8f8f8"][k]);
      for (let k = 0; k < 3; k++){ r(x + 28 + k * 3, y - 24, 2, 10, "#e8f4f8"); r(x + 28 + k * 3, y - 26, 2, 3, ["#8a5a32", "#c8955a", "#6a4228"][k]); } return [x, y - 26, 40, 26]; },
    glasofen: (x, y, t) => { r(x, y - 40, 40, 40, "#6a6a74"); for (let k = 0; k < 8; k++) for (let j = 0; j < 5; j++) r(x + 2 + j * 8 + (k % 2) * 4, y - 38 + k * 5, 6, 3, "#7e7e88"); r(x + 14, y - 56, 12, 16, "#5a5a64");
      const fl = Math.floor(t / 90) % 3; ov(x + 20, y - 18, 10, 8, "#2a1a12"); ov(x + 20, y - 17, 8, 6, ["#f8a020", "#f8d040", "#f07020"][fl]); ov(x + 20, y - 17, 4, 3, "#fff8d0");
      const p = (Math.sin(t / 600) + 1) / 2; I().linie(G, x + 30, y - 18, x + 54, y - 26, "#84848e"); I().kreis(G, x + 56, y - 27, 3 + Math.round(p * 2), "#f8a050"); I().kreis(G, x + 56, y - 27, 1 + Math.round(p), "#fff0b0"); return [x, y - 56, 62, 56]; },
    labor: (x, y, t) => { r(x, y - 14, 56, 4, "#e8e8f0"); r(x, y - 10, 56, 10, "#c8c8d0"); r(x + 4, y - 8, 22, 6, "#a4a4ae"); r(x + 30, y - 8, 22, 6, "#a4a4ae");
      for (let k = 0; k < 4; k++){ const fx = x + 4 + k * 13, f = ["#4ae070", "#e04a8a", "#4ab0f0", "#f0c040"][k]; ov(fx + 4, y - 18, 5, 4, "#e8f4f8"); r(fx + 2, y - 28, 4, 10, "#e8f4f8"); ov(fx + 4, y - 17, 4, 2, f);
        if ((t / 300 + k) % 3 < 2) r(fx + 3 + Math.floor(t / 100) % 2, y - 22 - Math.floor((t / 80 + k * 4) % 8), 1, 1, f); }
      I().linie(G, x + 8, y - 28, x + 8, y - 34, "#c8c8d0"); I().linie(G, x + 8, y - 34, x + 34, y - 34, "#c8c8d0"); I().linie(G, x + 34, y - 34, x + 34, y - 28, "#c8c8d0"); return [x, y - 36, 56, 36]; },
    tank: (x, y, t) => { r(x + 2, y - 50, 32, 50, "#c8c8d0"); r(x + 2, y - 50, 4, 50, "#e8e8f0"); r(x + 30, y - 50, 4, 50, "#a4a4ae"); ov(x + 18, y - 50, 16, 4, "#e8e8f0"); for (let k = 0; k < 4; k++) r(x + 2, y - 42 + k * 10, 32, 1, "#a4a4ae");
      r(x + 10, y - 40, 16, 30, "#3a3a44"); const f = Math.round(((Math.sin(t / 2000) + 1) / 2) * 20) + 6; r(x + 12, y - 12 - f, 12, f, "#4ae0c0"); r(x + 12, y - 12 - f, 12, 1, "#b0fff0"); I().kreis(G, x + 18, y - 46, 3, "#f8f8f8"); r(x + 18, y - 48, 1, 2, "#d83a2e");
      r(x + 34, y - 20, 12, 3, "#84848e"); r(x + 44, y - 20, 3, 20, "#84848e"); return [x, y - 54, 48, 54]; },
    konsole: (x, y, t, o) => { r(x, y - 16, 70, 16, "#3a3a44"); r(x, y - 18, 70, 3, "#5a5a64"); for (let k = 0; k < 10; k++) r(x + 4 + k * 6, y - 12, 3, 2, (Math.floor(t / 200) + k) % 4 === 0 ? "#f04a4a" : (k % 3 ? "#4ae070" : "#f0c040"));
      for (let k = 0; k < 3; k++){ const sx = x + 2 + k * 23; r(sx, y - 38, 20, 18, "#22222e"); r(sx + 1, y - 37, 18, 16, "#0e1a2e");
        if (k === 0){ I().kreis(G, sx + 10, y - 29, 3, "#4ab0f0"); const a = t / 700; r(sx + 10 + Math.round(Math.cos(a) * 7), y - 29 + Math.round(Math.sin(a) * 5), 2, 2, "#f8f8f8"); }
        else if (k === 1){ for (let j = 0; j < 16; j++) r(sx + 2 + j, y - 26 - Math.round(Math.sin(j / 2 + t / 300) * 4), 1, 1, "#4ae070"); }
        else { const n = 3 - (Math.floor(t / 1000) % 4); I().pixText(G, n ? String(n) : "GO", sx + 6, y - 32, "#f0c040"); } }
      return [x, y - 40, 70, 40]; },
    raketenmodell: (x, y, t, o) => { r(x + 2, y - 6, 24, 6, "#5a5a64"); const st = (o && o.s) || 1; R0rakete(x + 8, y - 6, st, t); return [x, y - 52, 28, 52]; }
  };

  /* Tiere im Stall (eigene kleine Pixelbilder) */
  function tierZeichnen(art, x, y, t, i){
    const b = Math.floor(t / 500 + i) % 2;
    if (art === "kuh"){ const c = I().tierSprite("kuh", b, true); G.drawImage(c, Math.round(x - c.width / 2), y - c.height + 1); }   /* gleiche Kuh wie im Dorf */
    else if (art === "schaf"){ ov(x, y - 9, 10, 6, "#f4f0e8"); for (let k = -8; k <= 8; k += 4) I().kreis(G, x + k, y - 13, 2, "#ffffff"); r(x + 8, y - 13 + b, 5, 6, "#3a3a44"); r(x + 10, y - 11 + b, 1, 1, "#fff"); for (const lx of [-6, -2, 3, 6]) r(x + lx, y - 4, 2, 4, "#3a3a44"); }
    else if (art === "pferd"){ r(x - 10, y - 16, 20, 9, "#8a5a32"); r(x + 6, y - 24 + b, 6, 12, "#8a5a32"); r(x + 10, y - 24 + b, 5, 5, "#8a5a32"); r(x + 5, y - 24 + b, 2, 9, "#3e2618"); r(x + 12, y - 22 + b, 1, 1, K); for (const lx of [-9, -5, 4, 8]) r(x + lx, y - 7, 2, 7, "#6a4228"); r(x - 12, y - 15, 3, 9, "#3e2618"); }
    else if (art === "huhn") for (let k = 0; k < 3; k++){ const hx = x - 14 + k * 12, hb = Math.floor(t / 300 + k) % 2; ov(hx, y - 5, 4, 3, "#f8f8f0"); r(hx + 2, y - 10 + hb, 3, 3, "#f8f8f0"); r(hx + 3, y - 12 + hb, 2, 2, "#d83a2e"); r(hx + 5, y - 9 + hb, 2, 1, "#f0b030"); r(hx - 1, y - 2, 1, 2, "#f0b030"); r(hx + 1, y - 2, 1, 2, "#f0b030"); }
    else if (art === "hase") for (let k = 0; k < 2; k++){ const hx = x - 8 + k * 14, hb = Math.floor(t / 400 + k * 3) % 3 === 0 ? -2 : 0; ov(hx, y - 4 + hb, 5, 3, k ? "#c8a888" : "#f0ece4"); r(hx + 3, y - 9 + hb, 4, 4, k ? "#c8a888" : "#f0ece4"); r(hx + 3, y - 13 + hb, 1, 4, k ? "#c8a888" : "#f0ece4"); r(hx + 5, y - 13 + hb, 1, 4, k ? "#c8a888" : "#f0ece4"); r(hx + 5, y - 8 + hb, 1, 1, K); }
    else if (art === "taube") for (let k = 0; k < 3; k++){ const hx = x - 12 + k * 11, hb = Math.floor(t / 350 + k) % 2; ov(hx, y - 6, 4, 3, "#a8a8b8"); r(hx + 2, y - 11 + hb, 3, 3, "#8a8a9a"); r(hx + 3, y - 9 + hb, 2, 1, "#6aa890"); r(hx + 5, y - 10 + hb, 1, 1, "#f0b030"); }
  }

  /* Raum-Aufbau: Hintergrund (Wand) + Möbel mit Station-Nummer */
  function aufbau(z, def){
    const raum = z.raum, st = z.a.length, L = [];
    const S0 = (f, x, y, o) => L.push({ f, x, y, o: o || {}, st: L.filter(l => l.st != null).length < st ? L.filter(l => l.st != null).length : null });
    const D0 = (f, x, y, o) => L.push({ f, x, y, o: o || {}, st: null });
    const wand = [];
    if (raum === "stall"){ for (let k = 0; k < 3; k++) D0("box", 24 + k * 50, 92, { tier: z.tier, i: k }); S0("heu", 180, 92); S0("trog", 60, 128); D0("heu", 200, 140); wand.push(["fenster", 56, 10], ["fenster", 170, 10], ["regal", 104, 30, 40, "werkzeug"]); }
    else if (raum === "backstube"){ S0("ofen", 24, 98); S0("theke", 120, 130, { w: 70 }); S0("sack", 208, 140); D0("sack", 196, 98); D0("sack", 210, 100); D0("tisch", 80, 104); wand.push(["regal", 104, 22, 60, "brot"], ["regal", 104, 40, 60, "glas"], ["fenster", 184, 10], ["uhr", 80, 18]); }
    else if (raum === "muehle"){ S0("muehlstein", 100, 108); S0("sack", 40, 136); D0("sack", 26, 132); D0("sack", 196, 106); D0("sack", 210, 108); D0("kisten", 180, 144); wand.push(["fenster", 40, 10], ["fenster", 190, 10], ["regal", 104, 36, 48, "kiste"]); }
    else if (raum === "kaeserei"){ S0("kessi", 40, 106); S0("kaeselaibe", 190, 104); D0("kaeselaibe", 210, 104); D0("fass", 120, 104); D0("tisch", 104, 140, { decke: 1 }); wand.push(["regal", 150, 24, 56, "kaese"], ["regal", 150, 42, 56, "kaese"], ["fenster", 90, 10]); }
    else if (raum === "werkstatt"){ S0(z.deko === "toepfer" ? "scheibe" : z.deko === "korb" ? "korbstapel" : def.id === "velowerkstatt" ? "rad" : "werkbank", 36, 108); S0(z.deko === "toepfer" ? "sack" : "holzstapel", 180, 106); D0("werkbank", 120, 140); D0("fass", 212, 140); wand.push(["regal", 30, 32, 60, z.deko === "toepfer" ? "topf" : "werkzeug"], ["fenster", 120, 10], ["regal", 170, 32, 60, "werkzeug"]); }
    else if (raum === "imkerei"){ S0("schleuder", 60, 106); S0("bienenkasten", 170, 106); D0("bienenkasten", 200, 106); D0("tisch", 110, 140); wand.push(["regal", 100, 28, 60, "glas"], ["fenster", 30, 10], ["fenster", 196, 10]); }
    else if (raum === "glas"){ S0("beet", 20, 100); S0("beet", 150, 100, { f: "#d83a2e" }); D0("beet", 20, 140, { f: "#f0c040" }); D0("pflanze", 150, 140); D0("pflanze", 200, 142); wand.push(["regal", 96, 34, 60, "pflanze"]); }
    else if (raum === "laden"){ S0(def.id === "eisdiele" ? "glacetheke" : "theke", 90, 104, { w: 76 }); if (st > 1) S0("kisten", 200, 140); if (st > 2) S0("fass", 30, 140); D0("pflanze", 24, 100); D0("kisten", 200, 102); wand.push(["regal", 30, 26, 60, def.id === "blumenladen" ? "pflanze" : "kiste"], ["regal", 166, 26, 60, def.id === "hofladen" ? "kaese" : "glas"], ["fenster", 116, 6]); }
    else if (raum === "schmiede"){ S0("esse", 30, 106); S0("amboss", 120, 118); D0("fass", 200, 104); D0("holzstapel", 180, 144); wand.push(["regal", 150, 30, 70, "werkzeug"], ["fenster", 200, 6]); }
    else if (raum === "schule"){ D0("tafel", 98, 0); S0("pult", 40, 104); if (st > 1) S0("pult", 194, 104); for (let k = 0; k < 4; k++) D0("pult", 50 + k * 42, 140); D0("globus", 210, 140); wand.push(["fenster", 26, 10], ["fenster", 200, 10], ["uhr", 176, 18]); }
    else if (raum === "gaststube"){ S0("kamin", 24, 98); S0("theke", 150, 100, { w: 76 }); D0("tisch", 70, 128, { decke: 1 }); D0("tisch", 150, 146, { decke: 1 }); D0("fass", 210, 140); wand.push(["regal", 160, 30, 60, "glas"], ["bild", 90, 16, 0], ["fenster", 110, 10]); }
    else if (raum === "bibliothek"){ S0("sessel", 120, 120); S0("buecherregal", 20, 100); D0("buecherregal", 52, 100); D0("buecherregal", 180, 100); D0("buecherregal", 212, 100); D0("tisch", 110, 146); wand.push(["fenster", 116, 8], ["lampe", 128, 20]); }
    else if (raum === "post"){ S0("schalter", 90, 104); S0("pakete", 200, 140); D0("pakete", 30, 140); D0("pflanze", 24, 100); wand.push(["regal", 26, 32, 50, "kiste"], ["uhr", 200, 18], ["bild", 170, 14, 0]); }
    else if (raum === "museum"){ S0("vitrine", 60, 110, { i: 0 }); if (st > 1) S0("vitrine", 170, 110, { i: 1 }); D0("vitrine", 115, 110, { i: 2 }); D0("vitrine", 115, 146, { i: 3 }); wand.push(["bild", 40, 14, 0], ["bild", 190, 14, 1], ["bild", 115, 14, 1]); }
    else if (raum === "turm"){ S0(def.id === "wetterstation" ? "messgeraet" : "teleskop", 100, 110); if (st > 1) S0("kisten", 40, 140); D0("treppe", 200, 108); D0("tisch", 40, 104); wand.push(["fenster", 40, 8], ["fenster", 110, 8], ["uhr", 170, 18]); }
    else if (raum === "stern"){ S0("teleskop", 110, 112); if (st > 1) S0("tisch", 40, 140); D0("sessel", 190, 140, { f: "#3e6ab0" }); wand.push(["fenster", 40, 8], ["fenster", 190, 8]); }
    else if (raum === "praxis"){ S0("liege", 90, 110); D0("pflanze", 24, 100); D0("tisch", 190, 140); wand.push(["regal", 30, 30, 50, "glas"], ["fenster", 180, 10], ["bild", 130, 14, 1]); }
    else if (raum === "musik"){ S0("klavier", 40, 108); if (st > 1) S0("trommel", 180, 112); D0("sessel", 120, 140, { f: "#5a3a6a" }); D0("trommel", 200, 140); wand.push(["fenster", 120, 8], ["bild", 190, 14, 1]); }
    else if (raum === "halle"){ S0("kisten", 40, 108); D0("fass", 200, 108); D0("trog", 110, 140); wand.push(["regal", 90, 30, 80, "werkzeug"], ["uhr", 210, 18]); }
    else if (raum === "presse"){ S0("presse", 40, 108); if (st > 1) S0("fass", 180, 108); D0("fass", 200, 108); D0("kisten", 200, 146); D0("tisch", 100, 142); wand.push(["regal", 100, 30, 60, "glas"], ["fenster", 190, 6]); }
    else if (raum === "turnhalle"){ S0("matte", 40, 110); if (st > 1) S0("kisten", 190, 110); D0("trog", 110, 144); wand.push(["uhr", 128, 14]); }
    else if (raum === "bad"){ S0("becken", 66, 128); if (st > 1) S0("pflanze", 24, 100); D0("liege", 196, 146); wand.push(["fenster", 40, 8], ["fenster", 190, 8], ["uhr", 128, 14]); }
    else if (raum === "kinder"){ S0("spielkiste", 40, 108); if (st > 1) S0("tisch", 160, 108); D0("sessel", 100, 144, { f: "#4a9ad8" }); D0("pflanze", 220, 144); wand.push(["fenster", 40, 8], ["fenster", 180, 8], ["bild", 120, 14, 1]); }
    else if (raum === "theater"){ S0("buehne", 58, 100); D0("stuhlreihe", 86, 132); D0("stuhlreihe", 86, 150); }
    else if (raum === "kino"){ D0("leinwand", 68, 0); S0("theke", 20, 104, { w: 50 }); D0("stuhlreihe", 86, 120); D0("stuhlreihe", 86, 140); }
    else if (raum === "hotel"){ S0("bett", 30, 108); if (st > 1) S0("theke", 150, 104, { w: 76 }); D0("sessel", 100, 144); D0("pflanze", 220, 144); wand.push(["bild", 40, 14, 0], ["fenster", 110, 8], ["lampe", 190, 20]); }
    else if (raum === "zirkus"){ S0("manege", 68, 130); D0("fass", 30, 108); D0("fass", 210, 108); }
    else if (raum === "burg"){ S0("thron", 114, 100); if (st > 1) S0("tresor", 196, 140); D0("tisch", 40, 140, { decke: 1 }); D0("fass", 40, 102); wand.push(["fenster", 40, 8], ["fenster", 190, 8], ["bild", 120, 14, 0]); }
    else if (raum === "fischer"){ S0("netz", 40, 108); if (st > 1) S0("fass", 180, 108); D0("trog", 110, 144); D0("fass", 200, 108); wand.push(["fenster", 120, 8], ["regal", 180, 30, 50, "kiste"]); }
    else if (raum === "lager"){ S0("heu", 40, 108); if (st > 1) S0("kisten", 180, 108); D0("kisten", 200, 146); D0("sack", 120, 106); D0("fass", 100, 146); wand.push(["fenster", 120, 8], ["regal", 30, 32, 50, "kiste"]); }
    else if (raum === "oelmuehle"){ S0("oelpresse", 40, 108); S0("sack", 150, 138); if (st > 2) S0("fass", 200, 108); D0("sack", 166, 140); D0("fass", 220, 140); D0("tisch", 110, 146); wand.push(["regal", 100, 30, 60, "glas"], ["fenster", 30, 8], ["fenster", 200, 8]); }
    else if (raum === "spinnerei"){ S0("spinnrad", 30, 110); S0("webstuhl", 110, 112); if (st > 2) S0("korbstapel", 190, 140); D0("korbstapel", 196, 106); D0("sessel", 40, 146, { f: "#7a5aa8" }); wand.push(["regal", 170, 30, 60, "kiste"], ["fenster", 40, 8], ["bild", 120, 14, 1]); }
    else if (raum === "schneiderei"){ S0("naehtisch", 30, 110); S0("puppe", 180, 110, { f: "#3e6ab0" }); if (st > 2) S0("theke", 100, 146, { w: 60 }); D0("puppe", 206, 110, { f: "#e86aa0" }); D0("puppe", 150, 112, { f: "#4a9a3a" }); wand.push(["regal", 40, 30, 60, "kiste"], ["fenster", 120, 8], ["uhr", 200, 18]); }
    else if (raum === "ziegelei"){ S0("ziegelofen", 30, 110); S0("ziegelstapel", 170, 110); D0("ziegelstapel", 120, 146); D0("holzstapel", 200, 146); D0("sack", 30, 146); wand.push(["fenster", 120, 8], ["regal", 160, 30, 60, "werkzeug"]); }
    else if (raum === "kerzen"){ S0("kerzenkessel", 30, 110); S0("kerzenstaender", 120, 106); if (st > 2) S0("theke", 170, 146, { w: 60 }); D0("kerzenstaender", 190, 106); D0("tisch", 110, 146, { decke: 1 }); wand.push(["regal", 150, 30, 70, "glas"], ["fenster", 90, 8], ["lampe", 60, 20]); }
    else if (raum === "einmach"){ S0("einmachherd", 20, 110); S0("theke", 140, 110, { w: 70 }); if (st > 2) S0("tisch", 100, 146, { decke: 1 }); D0("sack", 220, 144); wand.push(["regal", 100, 24, 70, "glas"], ["regal", 100, 42, 70, "glas"], ["fenster", 200, 8], ["uhr", 40, 18]); }
    else if (raum === "seilerei"){ S0("seilrad", 20, 112); S0("korbstapel", 170, 146); D0("kisten", 120, 146); D0("fass", 210, 108); wand.push(["regal", 120, 30, 60, "werkzeug"], ["fenster", 40, 8], ["fenster", 200, 8]); }
    else if (raum === "schnitzerei"){ S0("schnitzbank", 30, 112); S0("holzstapel", 170, 108); D0("tisch", 110, 146); D0("puppe", 210, 146, { f: "#c8955a" }); wand.push(["regal", 100, 30, 70, "werkzeug"], ["regal", 160, 40, 60, "kiste"], ["fenster", 40, 8]); }
    else if (raum === "apotheke"){ S0("moerser", 20, 112); S0("kraeuterschrank", 100, 108); if (st > 2) S0("theke", 160, 146, { w: 70 }); if (st > 3) S0("liege", 180, 106); D0("pflanze", 220, 108); wand.push(["regal", 160, 30, 60, "glas"], ["fenster", 40, 8]); }
    else if (raum === "cafe"){ S0("kaffeemaschine", 20, 108); S0("bistro", 120, 146); if (st > 2) S0("bistro", 190, 146); D0("bistro", 160, 108); D0("pflanze", 226, 108); wand.push(["bild", 110, 14, 0], ["fenster", 160, 8], ["lampe", 140, 26], ["lampe", 200, 26]); }
    else if (raum === "futter"){ S0("futtermischer", 30, 110); S0("trog", 140, 140); D0("sack", 180, 108); D0("sack", 196, 110); D0("heu", 200, 146); wand.push(["regal", 120, 30, 60, "kiste"], ["fenster", 180, 8]); }
    else if (raum === "atelier"){ S0("staffelei", 30, 112, { i: 0 }); S0("palette", 100, 140); D0("staffelei", 170, 112, { i: 1 }); D0("staffelei", 210, 146, { i: 2 }); wand.push(["bild", 60, 14, 0], ["bild", 110, 14, 1], ["bild", 160, 14, 0], ["fenster", 210, 8]); }
    else if (raum === "glaserei"){ S0("glasofen", 20, 110); S0("theke", 150, 110, { w: 70 }); D0("fass", 100, 146); D0("kisten", 200, 146); wand.push(["regal", 150, 26, 70, "glas"], ["regal", 150, 44, 70, "glas"], ["fenster", 100, 8]); }
    else if (raum === "labor"){ S0("labor", 20, 110); S0("tank", 170, 112); D0("tisch", 100, 146); D0("kisten", 40, 146); wand.push(["regal", 100, 30, 50, "glas"], ["uhr", 150, 18], ["fenster", 30, 8]); }
    else if (raum === "kontrolle"){ S0("raketenmodell", 20, 112, { s: (I().S.rakete || 0) }); S0("konsole", 80, 112); S0("konsole", 160, 146); D0("sessel", 110, 146, { f: "#3e6ab0" }); D0("sessel", 60, 146, { f: "#3e6ab0" }); wand.push(["fenster", 40, 8], ["fenster", 110, 8], ["fenster", 180, 8]); }
    else { /* saal, wohn, Rathaus */ for (let k = 0; k < st; k++) S0(["tisch", "theke", "buecherregal", "pult"][k % 4], 26 + k * 56, k % 2 ? 140 : 108, { decke: 1, w: 50 }); D0("pflanze", 230, 100); D0("sessel", 200, 146); wand.push(["fenster", 40, 8], ["bild", 116, 14, 0], ["fenster", 190, 8], ["lampe", 128, 30]); }
    /* gemütliche Ecken: Pflanzen und Hocker, wo Platz ist */
    if (!["stall", "zirkus", "theater", "kino", "bad", "turnhalle", "glas"].includes(raum)){ D0("pflanze", 10, 150); if (!L.some(l => l.x > 200 && l.y > 135)) D0("pflanze", 232, 152); }
    return { L, wand };
  }


  /* ---------- Geräte benutzen: jedes Möbelstück antippen, hingehen, etwas damit machen ---------- */
  const GA = (t, fx, ...sag) => ({ t, fx, sag });
  const GERAET = {
    ofen: GA("Feuer im Ofen schüren", "feuer", "Das Brot wird schön knusprig.", "Puh, ist das heiss!"), esse: GA("Blasebalg pumpen", "feuer", "Die Kohle glüht ganz hell.", "Fauch, fauch!"),
    kamin: GA("Holz nachlegen", "feuer", "Jetzt ist es gemütlich warm.", "Das Feuer knistert."), ziegelofen: GA("Ofentür prüfen", "feuer", "Die Ziegel werden hart wie Stein."),
    glasofen: GA("Glas blasen", "feuer", "Eine Glaskugel entsteht!", "Ganz vorsichtig blasen ..."), kerzenkessel: GA("Wachs umrühren", "dampf", "Das Wachs riecht nach Honig."),
    einmachherd: GA("Konfi umrühren", "dampf", "Mmh, Erdbeerduft!", "Nicht anbrennen lassen!"), kessi: GA("Milch umrühren", "dampf", "Die Milch wird langsam zu Käse."),
    kaffeemaschine: GA("Kakao machen", "dampf", "Ein heisser Kakao, mit Schaum!"), labor: GA("Experiment machen", "blasen", "Blubb! Es schäumt grün.", "Die Flüssigkeit wechselt die Farbe."),
    tank: GA("Druck prüfen", "funken", "Alles im grünen Bereich."), futtermischer: GA("Kurbel drehen", "spaene", "Das Futter ist gut gemischt."),
    werkbank: GA("Brett hobeln", "spaene", "Ritsch, ratsch, schön glatt.", "Die Späne fliegen."), holzstapel: GA("Holz aufschichten", "spaene", "Ordentlich gestapelt!"),
    schnitzbank: GA("Figur schnitzen", "spaene", "Es wird ein kleines Pferd."), seilrad: GA("Seil drehen", "faden", "Das Seil wird immer länger."),
    rad: GA("Velo flicken", "funken", "Der Platten ist geflickt!"), korbstapel: GA("Korb flechten", "faden", "Drüber, drunter, drüber ..."), scheibe: GA("Topf drehen", "spaene", "Die Töpferscheibe surrt."),
    spinnrad: GA("Wolle spinnen", "faden", "Aus Wolle wird Garn."), webstuhl: GA("Weben", "faden", "Klack, klack, ein Muster entsteht."), naehtisch: GA("Nähen", "faden", "Ein Knopf ist angenäht."),
    puppe: GA("Kleid anprobieren", "glanz", "Das sieht schick aus!"), amboss: GA("Hufeisen schmieden", "funken", "Kling, klang, kling!", "Die Funken sprühen."),
    konsole: GA("Knöpfe drücken", "funken", "Piep! Alle Systeme bereit.", "Countdown-Probe läuft."), messgeraet: GA("Wetter messen", "funken", "Heute bleibt es trocken."),
    raketenmodell: GA("Modell ansehen", "glanz", "Eines Tages fliegt die echte Rakete!"), teleskop: GA("Durchs Fernrohr schauen", "glanz", "Ich sehe einen Krater auf dem Mond!", "Dort blinkt ein Stern."),
    klavier: GA("Klavier spielen", "noten", "Pling, plong, eine Melodie!"), trommel: GA("Trommeln", "noten", "Bum, bum, ba-dum!"),
    sessel: GA("Im Sessel ausruhen", "sitzen", "Ahh, das tut gut."), bett: GA("Probeliegen", "sitzen", "So weich! Fast eingeschlafen."), liege: GA("Hinlegen", "sitzen", "Kurz die Augen zu."),
    stuhlreihe: GA("Hinsetzen und zuschauen", "sitzen", "Wann geht die Vorstellung los?"), bistro: GA("Am Tischchen sitzen", "sitzen", "Ein Kuchen wäre jetzt fein."), thron: GA("Auf den Thron sitzen", "glanz", "Ich bin König oder Königin für einen Tag!"),
    matte: GA("Purzelbaum machen", "glanz", "Hopp, geschafft!"), buecherregal: GA("Ein Buch lesen", "lesen", "Eine spannende Geschichte!", "Noch ein Kapitel ..."),
    pult: GA("Am Pult schreiben", "lesen", "Ich schreibe eine Geschichte."), tafel: GA("An die Tafel schreiben", "lesen", "3 mal 7 ist 21!"), globus: GA("Globus drehen", "glanz", "Wo liegt eigentlich die Schweiz?"),
    tisch: GA("Am Tisch arbeiten", "lesen", "Alles schön aufgeräumt."), fass: GA("Ans Fass klopfen", "glanz", "Tock, tock: noch halb voll."), pflanze: GA("Pflanze giessen", "wasser", "Sie wächst und wächst."),
    beet: GA("Unkraut jäten", "erde", "Das Beet ist sauber."), box: GA("Box ausmisten", "erde", "Frisches Stroh für die Tiere."), trog: GA("Wasser auffüllen", "wasser", "Frisches Wasser!"),
    heu: GA("Heu verteilen", "spaene", "Hatschi! Heu kitzelt in der Nase."), bienenkasten: GA("Bienen beobachten", "glanz", "Summ, summ, fleissige Bienen."), schleuder: GA("Schleuder drehen", "dampf", "Der Honig läuft!"),
    netz: GA("Netz flicken", "faden", "Kein Fisch entwischt mehr."), presse: GA("Presse drehen", "wasser", "Frischer Saft tropft heraus."), oelpresse: GA("Presse drehen", "wasser", "Goldenes Öl tropft heraus."),
    vitrine: GA("Fund anschauen", "glanz", "Das ist ja uralt!"), becken: GA("Mit den Füssen plantschen", "wasser", "Platsch!"), buehne: GA("Auf der Bühne tanzen", "noten", "Applaus, Applaus!"),
    leinwand: GA("Film schauen", "glanz", "Psst, es wird spannend."), manege: GA("Jonglieren", "glanz", "Drei Bälle in der Luft!"), kisten: GA("Kisten sortieren", "glanz", "Alles am richtigen Platz."),
    pakete: GA("Pakete stapeln", "glanz", "Dieses geht nach Appenzell."), schalter: GA("Briefmarke stempeln", "glanz", "Stempel drauf, fertig!"), tresor: GA("Tresor prüfen", "glanz", "Alles noch da."),
    spielkiste: GA("Spielen", "glanz", "Ich baue einen Turm aus Klötzen."), treppe: GA("Treppe hochschauen", "glanz", "Ganz schön hoch!"), glacetheke: GA("Glace probieren", "glanz", "Mmh, Erdbeere!"),
    theke: GA("Theke putzen", "wasser", "Blitzblank!"), sack: GA("Sack zubinden", "spaene", "Gut verschnürt."), muehlstein: GA("Mühlstein anschieben", "spaene", "Das Mehl staubt."),
    kaeselaibe: GA("Käse wenden", "glanz", "Der Käse muss jeden Tag gewendet werden."), ziegelstapel: GA("Ziegel zählen", "glanz", "Zehn, elf, zwölf ..."), kerzenstaender: GA("Kerze anzünden", "feuer", "Ein warmes Licht."),
    kraeuterschrank: GA("Kräuter riechen", "glanz", "Pfefferminze und Kamille."), moerser: GA("Kräuter zerstossen", "spaene", "Tock, tock, tock."), staffelei: GA("Malen", "farbe", "Ein Bild vom Säntis!"), palette: GA("Farben mischen", "farbe", "Blau und Gelb gibt Grün!")
  };
  const WAND = { fenster: GA("Aus dem Fenster schauen", "glanz", "Draussen ist viel los im Dorf."), regal: GA("Regal aufräumen", "glanz", "Jetzt ist alles ordentlich."), bild: GA("Bild anschauen", "glanz", "Ein schönes Bild!"), uhr: GA("Auf die Uhr schauen", "glanz", "") };
  const GKEY = "schueler.hof.vorschau.geraete";
  function geraetLohn(schluessel){
    const heute = new Date().toISOString().slice(0, 10); let m = {}; try { m = JSON.parse(localStorage.getItem(GKEY) || "{}"); } catch {}
    if (m.d !== heute) m = { d: heute, a: [] }; if (m.a.includes(schluessel) || m.a.length >= 30) return false;
    m.a.push(schluessel); try { localStorage.setItem(GKEY, JSON.stringify(m)); } catch {} return true; }
  function geraetGehen(ding){
    const [x, y, w, h] = ding.r, zx = Math.max(10, Math.min(W - 10, x + w / 2 + (ding.wand ? 0 : (x + w / 2 > O.ich.x ? -Math.min(12, w / 2) : Math.min(12, w / 2))))), zy = ding.wand ? BODEN_Y + 16 : Math.min(H - 8, Math.max(BODEN_Y + 14, y + h + 4));
    O.ich.ziel = [zx, zy]; O.ich.danach = () => optionen(ding);
  }
  /* Pipo 18.12.: «ich möchte noch einen weiteren Zoom und dort die Optionen haben», «mit allen Gegenständen» */
  function optionen(ding){
    /* Pipo 19.12.: Tier in der Box antippen = wem es gehört + allgemeine Infos (Glück, Futter, Steckbrief) */
    if (O && ding.f === "box" && TIERSTALL[O.def.id]){ const tt = stallTiere(O.p.id)[(ding.o && ding.o.i) || 0]; if (tt && I().tierMenu){ fokus(ding.r, true, 600); I().tierMenu(tt.u); return; } }
    if (!O) return; const G0 = (ding.wand ? WAND : GERAET)[ding.f] || GA("Anschauen", "glanz", "Interessant!"), { menu, zu } = I();
    fokus(ding.r, true, 600); if (O.fokus) O.fokus.z = Math.min(4, O.fokus.z * 1.25);
    const k = O.p.id + ":" + ding.f + ":" + ding.r[0]; let heute = []; try { const m = JSON.parse(localStorage.getItem(GKEY) || "{}"); if (m.d === new Date().toISOString().slice(0, 10)) heute = m.a || []; } catch {}
    const satz = G0.sag[Math.floor(Math.random() * G0.sag.length)] || "Interessant!";
    menu(G0.t, `<p>${E(O.z.wer)} schaut zu.</p>`, [
      { t: G0.t, sub: heute.includes(k) ? "Heute schon gemacht" : "+2 Taler (einmal pro Tag)", go: () => { zu(); benutzen(ding); } },
      { t: "Genau anschauen", sub: "Noch näher heranzoomen", go: () => { zu(); fokus(ding.r, false, 3400); if (O.fokus) O.fokus.z = Math.min(5, O.fokus.z * 1.7); O.sprech = { txt: satz, bis: performance.now() + 3200 }; } },
      { t: "Zurück in den Raum", sub: "Wieder alles sehen", go: () => { zu(); if (O) O.fokus = null; } }
    ]);
  }
  function benutzen(ding, still){
    if (!O) return; const G0 = (ding.wand ? WAND : GERAET)[ding.f] || GA("Anschauen", "glanz", "Interessant!"), t = performance.now();
    O.ich.tut = { bis: t + 2600, fx: G0.fx, r: ding.r, t0: t };
    if (still) return; fokus(ding.r, false, 3400);
    let satz = G0.sag[Math.floor(Math.random() * G0.sag.length)] || "";
    if (ding.f === "uhr"){ satz = window.KlassenHofWelt && KlassenHofWelt.uhrText ? `Im Dorf ist es ${KlassenHofWelt.uhrText()}.` : ""; }
    O.sprech = { txt: satz, bis: t + 3200 };
    const k = O.p.id + ":" + ding.f + ":" + ding.r[0];
    if (geraetLohn(k)){ const { S, speichern, oben } = I(); S.lager.taler = (S.lager.taler || 0) + 2; S.xp += 1; text(O.ich.x, O.ich.y - 26, "+2 Taler", "#f0c040"); speichern(); oben(); knoepfe(); }
  }
  function tutZeichnen(t){
    const u = O.ich.tut; if (!u) return; if (t > u.bis){ O.ich.tut = null; return; }
    const [x, y, w] = u.r, cx = x + w / 2, top = y + 2, R1 = (a, b, c, d, f) => r(Math.round(a), Math.round(b), c, d, f), q = Math.random;
    if (Math.floor(t / 90) % 2) switch (u.fx){
      case "feuer": O.partikel.push({ x: cx + (q() - .5) * w * .5, y: top + 8, vx: (q() - .5) * .02, vy: -.03 - q() * .03, t: 700, f: q() < .5 ? "#f8a020" : "#f8d040", g: -.00002 }); break;
      case "dampf": case "blasen": O.partikel.push({ x: cx + (q() - .5) * 8, y: top, vx: (q() - .5) * .01, vy: -.02, t: 1100, f: u.fx === "blasen" ? (q() < .5 ? "#8ae08a" : "#c8f8c8") : "#f8f8f8", g: 0, gr: 3 }); break;
      case "spaene": O.partikel.push({ x: cx, y: top + 6, vx: (q() - .5) * .1, vy: -.05 - q() * .04, t: 700, f: q() < .5 ? "#e8c890" : "#c8955a", g: .0003 }); break;
      case "funken": O.partikel.push({ x: cx, y: top + 4, vx: (q() - .5) * .14, vy: -.04 - q() * .06, t: 400, f: q() < .5 ? "#fff4c0" : "#f8d040", g: .0003, gr: 1 }); break;
      case "faden": O.partikel.push({ x: cx + (q() - .5) * w * .6, y: top + 4, vx: 0, vy: -.012, t: 900, f: ["#e86aa0", "#4a9ad8", "#f0c040"][Math.floor(q() * 3)], g: 0, gr: 1 }); break;
      case "wasser": O.partikel.push({ x: cx + (q() - .5) * 8, y: top, vx: (q() - .5) * .05, vy: -.04, t: 700, f: q() < .5 ? "#6ac8f0" : "#b8e8f8", g: .0003 }); break;
      case "erde": O.partikel.push({ x: cx + (q() - .5) * w * .5, y: y + u.r[3] - 2, vx: (q() - .5) * .06, vy: -.04, t: 600, f: q() < .5 ? "#7a5a32" : "#5aa040", g: .0003 }); break;
      case "farbe": O.partikel.push({ x: cx, y: top + 6, vx: (q() - .5) * .06, vy: -.03, t: 900, f: ["#d83a2e", "#3e6ab0", "#f0c040", "#4a9a3a", "#e86aa0"][Math.floor(q() * 5)], g: .0001, gr: 2 }); break;
      case "noten": if (Math.floor(t / 90) % 6 === 1) O.partikel.push({ x: cx + (q() - .5) * w * .4, y: top, vx: (q() - .5) * .02, vy: -.025, t: 1400, f: "#2b1d14", g: 0, note: 1 }); break;
      case "sitzen": if (Math.floor(t / 90) % 8 === 1) O.partikel.push({ x: cx + 4, y: top - 2, vx: .01, vy: -.018, t: 1500, f: "#f8f0dc", g: 0, zz: 1 }); break;
      case "lesen": if (Math.floor(t / 90) % 4 === 1) O.partikel.push({ x: cx, y: top - 2, vx: (q() - .5) * .03, vy: -.02, t: 900, f: "#ffffff", g: 0, gr: 2 }); break;
      default: if (Math.floor(t / 90) % 3 === 1) O.partikel.push({ x: cx + (q() - .5) * w, y: top + q() * 10, vx: 0, vy: -.01, t: 700, f: "#fff8c0", g: 0, stern: 1 });
    }
    void R1;
  }
  function partikelZeichnen(dt){
    O.partikel = O.partikel.filter(p => (p.t -= dt) > 0);
    for (const p of O.partikel){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const x = Math.round(p.x), y = Math.round(p.y);
      if (p.note){ r(x, y, 1, 5, p.f); r(x - 2, y + 4, 3, 2, p.f); r(x + 1, y, 2, 1, p.f); }
      else if (p.zz){ G.font = "bold 7px sans-serif"; G.fillStyle = "#2b1d14"; G.fillText("z", x + 1, y + 1); G.fillStyle = p.f; G.fillText("z", x, y); }
      else if (p.stern){ r(x, y - 1, 1, 3, p.f); r(x - 1, y, 3, 1, p.f); }
      else r(x, y, p.gr || 2, p.gr || 2, p.f); }
  }

  /* ---------- Szene ---------- */
  let O = null;
  function rein(p){
    /* p.alt: Altstadthaus ohne Bauplatz (hof-altstadt.js bringt def, b und z selbst mit) */
    const { S, gebDef, zu, ov: ovf } = I(), b = p.alt ? p.alt.b : S.bau[p.id]; if (!b || !b.fertig) return;
    const def = p.alt ? p.alt.def : gebDef(b.id), z = p.alt ? p.alt.z : zweck(def); if (!z.raum) return;
    zu();
    const box = document.createElement("div"); box.className = "kh-ort kh-innen";
    box.innerHTML = `<div class="kh-ortkopf"><button class="kh-zu" data-innen="zu">‹ Hinaus ins Dorf</button><b>${E(def.name)} <small>Stufe ${b.stufe}</small></b><span class="kh-ortlager"></span></div>
      <div class="kh-ortbild"><canvas width="${W * SCHARF}" height="${H * SCHARF}"></canvas><div class="kh-orthinweis"></div></div><div class="kh-ortsterne kh-innenknoepfe"></div>`;
    ovf().querySelector(".kh-welt").appendChild(box);
    const cv = box.querySelector("canvas"), sicht = cv.getContext("2d"), [buf, g] = I().leinwand(W, H); sicht.imageSmoothingEnabled = false; g.imageSmoothingEnabled = false;
    const auf = aufbau(z, def), ich = I().leute().find(l => l.ich);
    O = { p, b, def, z, box, cv, g, sicht, buf, blick: { x: W / 2, y: H / 2, z: 1 }, fokus: null, auf, ich: { x: 128, y: H - 12, ziel: null, f: 0, aus: ich ? ich.aus : I().ICH_AUS }, wer: { x: 0, y: 0, f: 0 }, texte: [], funken: [], partikel: [], dinge: [], sprech: null, raf: 0, hg: null, boxen: [], t0: performance.now() };
    const s0 = auf.L.find(l => l.st === 0); O.wer.x = s0 ? s0.x + 30 : 200; O.wer.y = s0 ? Math.min(H - 14, s0.y + 10) : 120;
    hinweis(z.hallo);
    knoepfe();
    box.addEventListener("click", e => { const k = e.target.closest("button"); if (!k) return; if (k.dataset.innen === "zu") raus(); if (k.dataset.st != null) station(+k.dataset.st); if (k.dataset.abholen){ const s = abholen(O.p, O.b); if (s) for (const [kk, v] of Object.entries(s)) text(O.ich.x, O.ich.y - 26, `+${v} ${D().SACHEN[kk].name}`, "#fff8c0"); knoepfe(); } });
    cv.addEventListener("pointerup", e => { const rr = cv.getBoundingClientRect(), x = (e.clientX - rr.left) / rr.width * W, y = (e.clientY - rr.top) / rr.height * H; const bl = O.blick; tippen(bl.x + (x - W / 2) / bl.z, bl.y + (y - H / 2) / bl.z); });
    const passen = () => { if (!O) return; const bb = O.box.querySelector(".kh-ortbild"), w = bb.clientWidth - 8, h = bb.clientHeight - 8, z = Math.max(1, Math.min(w / W, h / H)), zz = z >= 2 ? Math.floor(z * 2) / 2 : z; cv.style.width = Math.floor(W * zz) + "px"; cv.style.height = Math.floor(H * zz) + "px"; };
    O.passen = passen; requestAnimationFrame(passen); addEventListener("resize", passen);
    const loop = t => { if (!O) return; try { zeichnen(t); } catch (e){ console.error(e); } if (!O) return; if (t - (O.kt || 0) > 1000){ O.kt = t; if (reihe(O.p.id).length) knoepfe(); passen(); } O.raf = requestAnimationFrame(loop); }; O.raf = requestAnimationFrame(loop);
  }
  function raus(){ if (!O) return; cancelAnimationFrame(O.raf); removeEventListener("resize", O.passen); O.box.remove(); O = null; I().oben(); }
  function hinweis(t){ const h = O && O.box.querySelector(".kh-orthinweis"); if (h){ h.textContent = `${O.z.wer}: «${t}»`; } }
  const cdRest = i => { const { S } = I(), m = ((S.innen || {})[O.p.id] || {})[i] || 0; return Math.max(0, m - I().jetzt()); };
  function warum(a, i){
    const { S, glanz } = I();
    if (glanz(O.b) < 30) return "Zu staubig: zuerst draussen putzen";
    if (TIERSTALL[O.def.id] && !O.b.zaun) return "Zuerst draussen einen Zaun bauen";
    if (TIERSTALL[O.def.id] && !stallTiere(O.p.id).length) return "Zuerst draussen Tiere kaufen";
    const rest = cdRest(i); if (rest > 0) return `Wieder bereit in ${Math.ceil(rest / 60000)} Min.`;
    for (const [k, v] of Object.entries(a.ein)) if ((S.lager[k] || 0) < v) return `Zu wenig ${D().SACHEN[k].name}`;
    if (braucht(a) && reihe(O.p.id).length >= plaetze(O.b)) return `Alle ${plaetze(O.b)} Plätze belegt: zuerst abholen`;
    return "";
  }
  function subText(a){
    const n = k => (D().SACHEN[k] || {}).name || k, f = faktor(O.b);
    const ein = Object.entries(a.ein).map(([k, v]) => `${v} ${n(k)}`).join(", "), aus = Object.entries(a.aus).map(([k, v]) => `${v * f} ${n(k)}`);
    if (a.taler) aus.push(`${a.taler * f} Taler`);
    const fx = a.fx && a.fx.startsWith("dl:") ? (a.was || "Öffnen") : a.fx && a.fx.startsWith("reise:") ? "Ziel auswählen und losreisen" : a.fx && a.fx.startsWith("reisebuch:") ? "Was die Klasse schon entdeckt hat" : { rakete: "Die Rakete Stufe für Stufe bauen", flug: "Zum Mond und zu den Planeten", weltbuch: "Was die Klasse im Weltall entdeckt hat", tiere: "Tiere werden glücklicher", glanz: "Gebäude glänzen wieder", felder: "Alle Felder sind gegossen", bestell: "Bestellungen der Leute", woche: "Ziel der ganzen Klasse", markt: "Waren für Taler kaufen", sternen: "Sachen für Sterne", museum: "Alle Funde der Klasse" }[a.fx];
    if (fx) aus.push(fx); if (!a.fx && !aus.length && a.xp) aus.push(`${a.xp} Dorfpunkte`);
    const aufg = a.n > 1 ? `${a.n} Aufgaben` : a.fx && (["bestell", "woche", "markt", "sternen", "museum", "rakete", "flug", "weltbuch"].includes(a.fx) || /^reise/.test(a.fx)) ? "" : "1 Aufgabe";
    const zeit = braucht(a) ? ` (${Math.round(dauer(a) / 60000 * 10) / 10} Min.)` : "";
    return [aufg, (ein ? ein + " → " + aus.join(", ") : aus.join(", ")) + zeit].filter(Boolean).join(": ");
  }
  function knoepfe(){
    if (!O) return;
    const r0 = reihe(O.p.id), fertigN = bereit(O.p.id).length, n = I().jetzt();
    const schlange = r0.length || O.z.a.some(braucht) ? `<div class="kh-schlange"><b>Plätze ${r0.length}/${plaetze(O.b)}</b>${r0.map(j => { const a = O.z.a[j.i], k = a && Object.keys(a.aus)[0], rest = Math.max(0, j.bis - n); return k ? `<span class="${rest ? "" : "ok"}"><img src="${I().symbolUrl(k)}" alt="">${rest ? Math.floor(rest / 60000) + ":" + String(Math.floor(rest % 60000 / 1000)).padStart(2, "0") : "fertig"}</span>` : ""; }).join("")}${fertigN ? `<button class="kh-knopf klein" data-abholen="1"><b>Abholen</b></button>` : ""}</div>` : "";
    O.box.querySelector(".kh-innenknoepfe").innerHTML = schlange + O.z.a.map((a, i) => { const w = warum(a, i); return `<button class="kh-knopf" data-st="${i}" ${w ? `data-nein="${E(w)}"` : ""}><b>${E(a.t)}</b><small>${E(w || subText(a))}</small></button>`; }).join("");
    const L = Object.keys(O.z.a.reduce((m, a) => ({ ...m, ...a.ein, ...a.aus }), {})).slice(0, 4);
    O.box.querySelector(".kh-ortlager").innerHTML = L.map(k => `<span><img src="${I().symbolUrl(k)}" alt="">${I().S.lager[k] || 0}</span>`).join("") + `<span class="kh-taler">${I().S.lager.taler || 0} Taler</span>`;
  }
  function tippen(x, y){
    if (!O) return;
    const DT = window.KlassenHofDetails; if (DT && DT.tippen(O, x, y, 0)) return;
    const st = O.boxen.find(bx => bx.st != null && x >= bx.r[0] && x < bx.r[0] + bx.r[2] && y >= bx.r[1] && y < bx.r[1] + bx.r[3] + 4);
    if (st){ station(st.st); return; }
    if (Math.abs(x - O.wer.x) < 8 && y < O.wer.y + 2 && y > O.wer.y - 18){ hinweis(O.z.hallo); return; }
    const im = (bx, pad = 2) => x >= bx.r[0] - pad && x < bx.r[0] + bx.r[2] + pad && y >= bx.r[1] - pad && y < bx.r[1] + bx.r[3] + pad;
    const ding = [...O.dinge].filter(Boolean).reverse().find(d => im(d)) || O.auf.wand.map(([f, wx, wy, ww]) => ({ f, wand: 1, r: f === "fenster" ? [wx - 2, wy - 2, 28, 26] : f === "regal" ? [wx, wy - 12, ww, 20] : f === "bild" ? [wx - 1, wy - 1, 18, 14] : f === "uhr" ? [wx - 7, wy - 7, 14, 14] : null })).filter(d => d.r).find(d => im(d));
    if (ding){ geraetGehen(ding); return; }
    if (Math.abs(x - O.wer.x) < 8 && y < O.wer.y + 2 && y > O.wer.y - 18){ hinweis(O.z.hallo); return; }
    if (DT && DT.tippen(O, x, y, 1)) return;
    if (y > H - 6 && x > 110 && x < 146){ raus(); return; }
    /* Pipo 18.12.: «mein Avatar geht immer dorthin, wo ich klicke» → leerer Boden tut nichts */
  }
  function station(i){
    const a = O.z.a[i]; if (!a) return;
    const w = warum(a, i); if (w){ text(128, 80, w, "#f8e070"); I().hinweis(I().erklaer(w), true); return; }
    const bx = O.boxen.find(b => b.st === i), zx = bx ? bx.r[0] + bx.r[2] / 2 : 128, zy = bx ? Math.min(H - 8, bx.r[1] + bx.r[3] + 6) : 120;
    O.ich.ziel = [zx, zy]; O.ich.danach = () => tun(i);
  }
  function tun(i){
    const a = O.z.a[i], M = window.KlassenHofMehr;
    /* Pipo 18.12.: bei ALLEN Gegenständen im Raum bleiben, näher zoomen, Auswahl dort zeigen */
    { const bx = O.boxen[i]; if (bx) fokus(bx.r, true, a.fx ? 2500 : 1500); }
    if (a.fx && a.fx.startsWith("dl:")){ if (window.KlassenHofDorf) KlassenHofDorf.tun(a.fx.slice(3)); return; }
    if (a.fx && /^reise(buch)?:/.test(a.fx)){ const [k, art] = a.fx.split(":"); if (window.KlassenHofReise) KlassenHofReise[k === "reise" ? "menu" : "buch"](art); return; }
    if (a.fx && /^(rakete|flug|weltbuch)$/.test(a.fx)){ if (window.KlassenHofAll) KlassenHofAll[a.fx === "rakete" ? "raketeMenu" : a.fx === "flug" ? "flugMenu" : "buch"](); return; }
    if (a.fx === "bestell" || a.fx === "woche" || a.fx === "markt" || a.fx === "sternen" || a.fx === "museum"){
      /* Pipo 18.12.: «wenn ich aufs Regal zugehe, verlasse ich immer den Raum» → drinnen bleiben, näher heranzoomen, Auswahl über dem Raum */
      { const bx = O.boxen[i]; if (bx) fokus(bx.r, true, 2500); }
      if (!M) return; if (a.fx === "bestell") M.bestelltafel ? M.bestelltafel() : (O && O.p.alt ? null : I().platzMenu(O && O.p)); else if (a.fx === "woche") M.wochenziel && M.wochenziel(); else if (a.fx === "markt") M.markt && M.markt(); else if (a.fx === "sternen") M.sternenladen && M.sternenladen(); else if (a.fx === "museum") M.museum && M.museum(); return; }
    const n = a.n || 1, lauf = (k) => I().aufgabe(ok => { if (!O) return; if (!ok) return; if (k < n) return lauf(k + 1); fertig(i); }, n > 1 ? { i: k, n, neu: () => lauf(1) } : undefined);
    lauf(1);
  }
  function fertig(i){
    const { S, speichern, oben, log, glanz } = I(), a = O.z.a[i], f = faktor(O.b);
    if (warum(a, i)) return knoepfe();
    for (const [k, v] of Object.entries(a.ein)) S.lager[k] -= v;
    let y = 70; const zeig = (txt, farbe) => { text(O.ich.x, O.ich.y - 24 - (70 - y), txt, farbe); y -= 9; };
    if (braucht(a)){ const d = dauer(a); reihe(O.p.id).push({ i, bis: Math.max(I().jetzt(), ...reihe(O.p.id).map(j => j.bis)) + d, d }); zeig(`In Arbeit: ${Object.keys(a.aus).map(k => D().SACHEN[k].name).join(", ")}`, "#fff8c0"); }
    else for (const [k, v] of Object.entries(a.aus)){ S.lager[k] = (S.lager[k] || 0) + v * f; zeig(`+${v * f} ${D().SACHEN[k].name}`, "#fff8c0"); }
    if (a.taler){ S.lager.taler = (S.lager.taler || 0) + a.taler * f; zeig(`+${a.taler * f} Taler`, "#f0c040"); }
    if (a.fx === "tiere") for (const tt of S.tiere || []) tt.glueck = Math.min(100, (tt.glueck ?? 60) + 15);
    if (a.fx === "glanz") for (const bb of Object.values(S.bau)) if (bb.fertig){ bb.glanz = Math.min(100, glanz(bb) + 15); bb.t = I().jetzt(); }
    if (a.fx === "felder") for (const fe of Object.values(S.felder || {})) if (fe && fe.c) fe.nass = true;
    if (a.fx) zeig({ tiere: "Alle Tiere sind fröhlicher", glanz: "Das Dorf glänzt", felder: "Alle Felder gegossen" }[a.fx] || "", "#a8f0a0");
    S.xp += a.xp || 6; S.rang[S.ich] = (S.rang[S.ich] || 0) + (a.rang || 2);
    if (a.cd){ S.innen = S.innen || {}; S.innen[O.p.id] = S.innen[O.p.id] || {}; S.innen[O.p.id][i] = I().jetzt() + a.cd * 60000; }
    if (a.fund && window.KlassenHofMehr && Math.random() < .35) setTimeout(() => KlassenHofMehr.fund("holz"), 600);
    log(S.ich, `hat in ${O.def.name} gearbeitet: ${a.t}`);
    { const bx = O.boxen[i], lf = O.auf.L.find(l => l.st === i); if (bx && lf) benutzen({ f: lf.f, r: bx.r }, true); }
    for (let k = 0; k < 12; k++) O.funken.push({ x: O.ich.x, y: O.ich.y - 10, vx: (Math.random() - .5) * .12, vy: -Math.random() * .12, t: 800 });
    hinweis(["Super gemacht!", "Merci vielmal!", "Das hast du toll gemacht!", "Genau so!"][Math.floor(Math.random() * 4)]);
    I().levelPruefen(); speichern(); oben(); knoepfe();
  }

  function text(x, y, txt, f){ O.texte.push({ x, y, txt, f, t: 1600 }); }

  function hintergrund(){
    const [c, g] = I().leinwand(W, H), s = STIL[O.z.raum] || STIL.saal; G = g; Rr = I().R;
    wandZeichnen(s); bodenZeichnen(s);
    if (s.teppich){ const tx = 70, ty = 112, tw = 116, th = 34; r(tx, ty, tw, th, s.teppich); r(tx + 3, ty + 3, tw - 6, th - 6, "#f0d8a0"); r(tx + 5, ty + 5, tw - 10, th - 10, s.teppich); for (let x = tx + 10; x < tx + tw - 10; x += 8) r(x, ty + th / 2, 4, 1, "#f0d8a0"); for (let x = tx; x < tx + tw; x += 3){ r(x, ty - 2, 1, 2, "#f0d8a0"); r(x, ty + th, 1, 2, "#f0d8a0"); } }
    const nacht = O.z.raum === "stern" || O.z.raum === "kino";
    for (const [art, x, y, w, inh] of O.auf.wand){ if (art === "fenster"){ fenster(x, y, s, nacht); if (!nacht) lichtstrahl(x); } else if (art === "regal") regal(x, y, w, inh); else if (art === "bild") bild(x, y, w); }
    return c;
  }
  function zeichnen(t){
    if (!O) return;
    const g = O.g; G = g; Rr = I().R; const dt = Math.min(60, t - (O.lt || t)); O.lt = t;
    /* Pipo 19.12.: leere Sprechblase blieb nach dem Lösen stehen → hintergrund() stellt G um; danach wieder auf den Puffer, sonst landet das erste Bild im Hintergrund */
    if (!O.hg){ O.hg = hintergrund(); G = g; Rr = I().R; }
    g.drawImage(O.hg, 0, 0);
    const DT = window.KlassenHofDetails; if (DT) DT.unten(O, g, t);   /* Pipo 19.12.: mehr Details und Dinge zum Entdecken (hof-innen-details.js) */
    for (const [art, x, y] of O.auf.wand){ if (art === "uhr") uhr(x, y, t); if (art === "lampe") lampe(x, y); }
    /* Figuren laufen */
    const ich = O.ich;
    if (ich.ziel){ const dx = ich.ziel[0] - ich.x, dy = ich.ziel[1] - ich.y, d = Math.hypot(dx, dy);
      if (d < 1){ ich.ziel = null; const f = ich.danach; ich.danach = null; if (f) f(); if (!O) return; }
      else { const s = Math.min(d, .06 * dt); ich.x += dx / d * s; ich.y += dy / d * s; ich.f += dt; ich.hinten = dy < -Math.abs(dx); } }
    O.wer.f += dt;
    const liste = O.auf.L.map((l, li) => ({ y: l.y, d: () => { const rr = MOEBEL[l.f](l.x, l.y, t, l.o); if (l.st != null){ O.boxen[l.st] = { st: l.st, r: rr }; } else if (rr) O.dinge[li] = { f: l.f, r: rr, o: l.o }; } }));
    liste.push({ y: ich.y, d: () => { const b = I().kind(ich.ziel ? I().lauf(ich.f) : 0, ich.aus, ich.hinten && ich.ziel); r(Math.round(ich.x - 5), Math.round(ich.y), 10, 2, "rgba(0,0,0,.25)"); const tu = ich.tut, arm = tu ? Math.floor((t - tu.t0) / 160) % 2 : 0, hop = tu && tu.fx === "glanz" && ich.danachHop ? 0 : 0; g.drawImage(b, Math.round(ich.x - 7), Math.round(ich.y - 17 - (tu && tu.fx !== "sitzen" ? arm : 0) + hop)); if (tu && tu.fx !== "sitzen"){ const sx = tu.r[0] + tu.r[2] / 2 > ich.x ? 1 : -1; r(Math.round(ich.x + sx * 5), Math.round(ich.y - 11 - arm * 2), 2, 2, ich.aus.s || "#f0c098"); } const k = Math.floor(t / 300) % 2; r(ich.x - 2, ich.y - 22 - k, 5, 2, "#f0c040"); r(ich.x - 1, ich.y - 20 - k, 3, 1, "#f0c040"); } });
    const wer = O.wer, wa = { h: "#5e3a22", s: "#f0c098", t: "#f8f8f0", p: "#3a3a44", hut: O.z.raum === "backstube" ? 4 : O.z.raum === "stall" || O.z.raum === "glas" ? 3 : 0, hf: "#d83a2e" };
    liste.push({ y: wer.y, d: () => { const bob = Math.floor(wer.f / 700) % 2; r(Math.round(wer.x - 5), Math.round(wer.y), 10, 2, "rgba(0,0,0,.25)"); g.drawImage(I().kind(0, wa, false), Math.round(wer.x - 7), Math.round(wer.y - 17 + bob)); r(wer.x - 4, wer.y - 9 + bob, 8, 5, O.z.raum === "backstube" || O.z.raum === "kaeserei" ? "#f8f8f8" : "#a8743f"); } });
    if (DT) DT.liste(O, liste, t);
    liste.sort((a, b) => a.y - b.y); for (const o of liste) o.d();
    /* Stationen funkeln */
    /* Pipo 18.12.: das gelbe «Nicken» sah komisch aus → ruhige Sprechblase mit dem Bild der Ware, wie im Dorf (tunBlase) */
    O.z.a.forEach((a, i) => { const bx = O.boxen[i]; if (!bx || warum(a, i)) return; const k = Object.keys(a.aus || {})[0] || Object.keys(a.ein || {})[0];
      const im = k && (symbolBilder[k] || (symbolBilder[k] = Object.assign(new Image(), { src: I().symbolUrl(k) }))), x = Math.round(bx.r[0] + bx.r[2] / 2), y = bx.r[1] - 18 + (Math.floor(t / 900 + i) % 2);
      r(x - 8, y - 1, 16, 14, K); r(x - 7, y, 14, 12, "#fffaf0"); r(x - 7, y, 14, 1, "#ffffff"); r(x - 2, y + 12, 4, 2, K); r(x - 1, y + 12, 2, 1, "#fffaf0"); r(x - 1, y + 14, 2, 1, K);
      if (im && im.complete && im.naturalWidth) g.drawImage(im, x - 5, y + 1, 10, 10); else for (let d = 0; d < 3; d++) r(x - 4 + d * 3, y + 5, 2, 2, "#5e3a22"); });
    /* Staub im Licht */
    for (let k = 0; k < 10; k++){ const px = (k * 37 + t / 40) % W, py = BODEN_Y + 10 + ((k * 53 + t / 70) % 80); r(Math.round(px), Math.round(py), 1, 1, "rgba(255,248,210,.35)"); }
    O.funken = O.funken.filter(p => (p.t -= dt) > 0); for (const p of O.funken){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .0003 * dt; r(Math.round(p.x), Math.round(p.y), 2, 2, "#f0c040"); }
    tutZeichnen(t); partikelZeichnen(dt);
    /* Pipo 18.12.: «wenn ich zu einem Gegenstand im Haus gehe, will ich einen weiteren Zoom» → Nahansicht, solange man dort etwas tut */
    const ov = I().ov(), offen = ov && (!ov.querySelector(".kh-aufgabe")?.hidden || !ov.querySelector(".kh-menu")?.hidden), f = O.fokus, an = f && (t < f.bis || (f.halten && offen) || (O.ich.tut && t < O.ich.tut.bis));
    if (f && !an) O.fokus = null;
    const ziel = an ? { x: f.x, y: f.y, z: f.z } : { x: W / 2, y: H / 2, z: 1 }, bl = O.blick, k = Math.min(1, dt / 220);
    bl.z += (ziel.z - bl.z) * k; bl.x += (ziel.x - bl.x) * k; bl.y += (ziel.y - bl.y) * k;
    const hw = W / 2 / bl.z, hh = H / 2 / bl.z; bl.x = Math.max(hw, Math.min(W - hw, bl.x)); bl.y = Math.max(hh, Math.min(H - hh, bl.y));
    O.sicht.setTransform(1, 0, 0, 1, 0, 0); O.sicht.imageSmoothingEnabled = false; O.sicht.clearRect(0, 0, W * SCHARF, H * SCHARF); O.sicht.drawImage(O.buf, bl.x - hw, bl.y - hh, hw * 2, hh * 2, 0, 0, W * SCHARF, H * SCHARF);
    /* Pipo 18.12.: «beim noch weiter Hineinzoomen ist der Text völlig verschwommen» → Schrift auf der 4-fach grossen Leinwand zeichnen */
    O.sicht.setTransform(SCHARF, 0, 0, SCHARF, 0, 0);
    /* Sprechblase und Zahlen erst nach dem Zoom zeichnen, damit die Schrift scharf bleibt */
    { const c = O.sicht, ox = bl.x - hw, oy = bl.y - hh, z = bl.z, P = (x, y) => [(x - ox) * z, (y - oy) * z], q = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
      if (O.sprech && t < O.sprech.bis && O.sprech.txt){ c.font = "bold 7px sans-serif"; const [sx, sy] = P(O.ich.x, O.ich.y - 22 * Math.min(z, 1.6) / z), tw = Math.ceil(c.measureText(O.sprech.txt).width) + 8, bx = Math.round(Math.max(2, Math.min(W - tw - 2, sx - tw / 2))), by = Math.round(Math.max(2, sy - 18));
        q(bx, by, tw, 12, K); q(bx + 1, by + 1, tw - 2, 10, "#fff8e8"); q(sx - 1, by + 12, 3, 2, K); q(sx, by + 11, 1, 2, "#fff8e8"); c.fillStyle = K; c.fillText(O.sprech.txt, bx + 4, by + 9); }
      O.texte = O.texte.filter(x => (x.t -= dt) > 0);
      c.font = "bold 8px sans-serif"; c.textAlign = "center";
      for (const x of O.texte){ const [sx, sy] = P(x.x, x.y); const yy = sy - (1600 - x.t) / 60; c.fillStyle = "#2b1d14"; c.fillText(x.txt, sx + 1, yy + 1); c.fillStyle = x.f; c.fillText(x.txt, sx, yy); }
      /* Pipo 19.12.: «wenn ich zu den Tieren gehe, will ich auch sehen, wem sie gehören» → Schild unter jeder Box: Tiername und Götti/Gotti */
      if (TIERSTALL[O.def.id]){ const tiere = stallTiere(O.p.id); c.font = "bold 6px sans-serif";
        for (const l of O.auf.L){ if (l.f !== "box") continue; const tt = tiere[(l.o && l.o.i) || 0]; if (!tt) continue;
          const art = (I().tierArt && I().tierArt(tt.art)) || {}, z1 = tt.name || art.name || "Tier", z2 = tt.pate ? "von " + tt.pate : "ohne Götti";
          const [sx, sy] = P(l.x + 22, l.y + 3), w = Math.min(46 * z, Math.ceil(Math.max(c.measureText(z1).width, c.measureText(z2).width)) + 6), bx = Math.round(sx - w / 2), by = Math.round(sy);
          q(bx - 1, by - 1, w + 2, 18, K); q(bx, by, w, 16, tt.pate ? "#fff8e8" : "#e8dcc4"); q(bx, by, w, 1, "#ffffff");
          c.fillStyle = K; c.fillText(z1, sx, by + 7, w - 3); c.fillStyle = tt.pate ? "#7a3a10" : "#7a6a5a"; c.fillText(z2, sx, by + 14, w - 3); } }
      c.textAlign = "start"; }
  }
  function fokus(r, halten, ms){ if (!O || !r) return; const [x, y, w, h] = r; O.fokus = { x: x + w / 2, y: Math.max(y + h / 2 - 6, BODEN_Y), z: Math.max(1.8, Math.min(3, 90 / Math.max(w, h * 1.4, 24))), bis: performance.now() + (ms || 3200), halten }; }

  const kurz = id => { const z = ZWECK[id]; return z && z.a ? z.a.map(a => a.t).slice(0, 2).join(", ") : "Schau dich drinnen um"; };
  window.KlassenHofInnen = { kaufKnopf, rein, raus, symbol, kurz, zweck, blase, abholKnopf, zaunKnopf, TIERSTALL, offen: () => !!O, NEU, _ZWECK: ZWECK, _station: i => station(i), _O: () => O, _det: { STIL }, PREIS_NEU: { butter: 6, saft: 7, most: 7, kuchen: 12, pizza: 14, topf: 9, korb: 9, eisen: 12, werkzeug: 10, strauss: 8, glace: 6, pakete: 8 } };
})();
