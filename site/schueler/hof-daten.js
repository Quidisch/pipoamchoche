/* Klassenhof Sonnweid: Spieldaten (Pipo 17.12.2026: gemeinsames Klassen-Bauernhofspiel, «sehr viele Levels und sehr viel zum Bauen»).
   Alles Eigenes: eigene Namen, eigene Pixel-Zeichnungen (hof.js zeichnet sie aus diesen Angaben).
   window.HofDaten = { SACHEN, PFLANZEN, GEBAEUDE, DEKO, LEVEL, xpFuer, levelAus, ERWEITERUNG } */
"use strict";
(function(){
  /* Waren im gemeinsamen Lager. f = Hauptfarbe fürs Pixel-Symbol */
  const SACHEN = {
    holz: { name: "Holz", f: "#a8743f" }, stein: { name: "Stein", f: "#9a9aa4" },
    weizen: { name: "Weizen", f: "#e8b830" }, ruebli: { name: "Rüebli", f: "#e88a30" }, kartoffel: { name: "Kartoffeln", f: "#c8955a" },
    salat: { name: "Salat", f: "#8ccc5a" }, mais: { name: "Mais", f: "#f8d860" }, erdbeere: { name: "Erdbeeren", f: "#e04a3a" },
    tomate: { name: "Tomaten", f: "#d83a2e" }, sonnenblume: { name: "Sonnenblumen", f: "#f8c830" }, kuerbis: { name: "Kürbisse", f: "#e87a20" },
    kohl: { name: "Kohl", f: "#7ab89a" }, lavendel: { name: "Lavendel", f: "#9a6ac8" }, heidelbeere: { name: "Heidelbeeren", f: "#4a5ab0" },
    raps: { name: "Raps", f: "#f0e040" }, kraeuter: { name: "Kräuter", f: "#5aa04a" }, melone: { name: "Melonen", f: "#4a9a3a" },
    zwiebel: { name: "Zwiebeln", f: "#d89a50" }, bohne: { name: "Bohnen", f: "#4a8a2a" }, erbse: { name: "Erbsen", f: "#6ab83a" }, gurke: { name: "Gurken", f: "#3a7a2a" }, himbeere: { name: "Himbeeren", f: "#d8305a" }, zucchetti: { name: "Zucchetti", f: "#2e6a2a" }, knoblauch: { name: "Knoblauch", f: "#d8d4c8" }, spinat: { name: "Spinat", f: "#2e7a34" }, randen: { name: "Randen", f: "#8a1e3a" }, hafer: { name: "Hafer", f: "#d8c890" }, paprika: { name: "Peperoni", f: "#e0502a" }, roggen: { name: "Roggen", f: "#b89a5a" }, gerste: { name: "Gerste", f: "#d0a848" }, lauch: { name: "Lauch", f: "#4a8a4a" }, johannisbeere: { name: "Johannisbeeren", f: "#c8202a" }, chili: { name: "Chili", f: "#d81e1e" }, aubergine: { name: "Auberginen", f: "#4a2a6a" }, spargel: { name: "Spargel", f: "#7a9a4a" }, flachs: { name: "Flachs", f: "#5a8ad8" }, reis: { name: "Reis", f: "#c8c070" }, baumwolle: { name: "Baumwolle", f: "#d8d4c8" }, hopfen: { name: "Hopfen", f: "#8ac04a" }, artischocke: { name: "Artischocken", f: "#6a8a7a" }, safran: { name: "Safran", f: "#8a4ac8" }, ananas: { name: "Ananas", f: "#e0a830" }, teestrauch: { name: "Teeblätter", f: "#2e6a2e" }, vanille: { name: "Vanille", f: "#f0e8b0" }, kaffee: { name: "Kaffeebohnen", f: "#a82a1e" }, kakao: { name: "Kakao", f: "#a85a2a" }, drachenfrucht: { name: "Drachenfrucht", f: "#e03a8a" }, goldweizen: { name: "Goldweizen", f: "#e8b818" }, sonnenstern: { name: "Sonnenstern-Blume", f: "#f8c020" },
    eier: { name: "Eier", f: "#f8f0dc" }, milch: { name: "Milch", f: "#ffffff" }, wolle: { name: "Wolle", f: "#e8e0d0" }, honig: { name: "Honig", f: "#f0a820" },
    mehl: { name: "Mehl", f: "#f0ead8" }, brot: { name: "Brot", f: "#c8853a" }, kaese: { name: "Käse", f: "#f8d050" }, bretter: { name: "Bretter", f: "#c8955a" },
    fisch: { name: "Fische", f: "#6a9ac0" }
  };
  /* Pflanzen: lv = ab Dorf-Level, min = Minuten pro Wachstumsstufe (3 Stufen), ertrag pro Feld */
  const PFLANZEN = [
    { id: "weizen", lv: 1, min: 2, ertrag: 3 }, { id: "ruebli", lv: 1, min: 3, ertrag: 3 }, { id: "kartoffel", lv: 2, min: 4, ertrag: 3 },
    { id: "salat", lv: 3, min: 3, ertrag: 2 }, { id: "mais", lv: 4, min: 5, ertrag: 3 }, { id: "erdbeere", lv: 6, min: 6, ertrag: 3 },
    { id: "tomate", lv: 8, min: 6, ertrag: 3 }, { id: "sonnenblume", lv: 10, min: 7, ertrag: 2 }, { id: "kuerbis", lv: 12, min: 9, ertrag: 2 },
    { id: "kohl", lv: 14, min: 8, ertrag: 3 }, { id: "lavendel", lv: 17, min: 10, ertrag: 2 }, { id: "heidelbeere", lv: 20, min: 10, ertrag: 3 },
    { id: "raps", lv: 24, min: 12, ertrag: 3 }, { id: "kraeuter", lv: 28, min: 12, ertrag: 3 }, { id: "melone", lv: 33, min: 15, ertrag: 2 },
    /* Pipo 18.12.: «baue mehr Sorten zum Pflanzen ein» */
    { id: "zwiebel", lv: 3, min: 4, ertrag: 3, bild: ["knolle", "#d89a50", "#f0c080"] },
    { id: "bohne", lv: 5, min: 5, ertrag: 3, bild: ["ranke", "#4a8a2a", "#7ab84a"] },
    { id: "erbse", lv: 7, min: 5, ertrag: 3, bild: ["ranke", "#6ab83a", "#a0e070"] },
    { id: "gurke", lv: 9, min: 6, ertrag: 3, bild: ["liegend", "#3a7a2a", "#6aa84a"] },
    { id: "himbeere", lv: 11, min: 7, ertrag: 3, bild: ["busch", "#d8305a", "#f07090"] },
    { id: "zucchetti", lv: 13, min: 7, ertrag: 3, bild: ["liegend", "#2e6a2a", "#5a9a3a"] },
    { id: "knoblauch", lv: 15, min: 8, ertrag: 3, bild: ["knolle", "#ece4d8", "#ffffff"] },
    { id: "spinat", lv: 16, min: 6, ertrag: 3, bild: ["blatt", "#2e7a34", "#4aa04a"] },
    { id: "randen", lv: 18, min: 8, ertrag: 3, bild: ["knolle", "#8a1e3a", "#b83a5a"] },
    { id: "hafer", lv: 19, min: 8, ertrag: 3, bild: ["aehre", "#d8c890", "#f0e4b0"] },
    { id: "paprika", lv: 21, min: 9, ertrag: 3, bild: ["busch", "#e0502a", "#f0c030"] },
    { id: "roggen", lv: 22, min: 9, ertrag: 3, bild: ["aehre", "#b89a5a", "#d8bc7a"] },
    { id: "gerste", lv: 23, min: 9, ertrag: 3, bild: ["aehre", "#d0a848", "#ecd078"] },
    { id: "lauch", lv: 25, min: 9, ertrag: 3, bild: ["stange", "#4a8a4a", "#e8f0d8"] },
    { id: "johannisbeere", lv: 27, min: 10, ertrag: 3, bild: ["busch", "#c8202a", "#f05050"] },
    { id: "chili", lv: 30, min: 11, ertrag: 2, bild: ["busch", "#d81e1e", "#f05a3a"] },
    { id: "aubergine", lv: 32, min: 12, ertrag: 2, bild: ["busch", "#4a2a6a", "#7a4a9a"] },
    { id: "spargel", lv: 36, min: 13, ertrag: 2, bild: ["stange", "#7a9a4a", "#d8e0a0"] },
    { id: "flachs", lv: 40, min: 14, ertrag: 3, bild: ["blume", "#5a8ad8", "#a0c0f0"] },
    { id: "reis", lv: 45, min: 14, ertrag: 3, bild: ["aehre", "#c8c070", "#e8e4b0"] },
    { id: "baumwolle", lv: 50, min: 15, ertrag: 2, bild: ["blume", "#f8f8f4", "#ffffff"] },
    { id: "hopfen", lv: 55, min: 16, ertrag: 2, bild: ["ranke", "#8ac04a", "#c0e080"] },
    { id: "artischocke", lv: 60, min: 17, ertrag: 2, bild: ["blume", "#6a8a7a", "#a888c8"] },
    { id: "safran", lv: 70, min: 18, ertrag: 2, bild: ["blume", "#8a4ac8", "#e04a2a"] },
    { id: "ananas", lv: 80, min: 20, ertrag: 2, bild: ["krone", "#e0a830", "#3a8a3a"] },
    { id: "teestrauch", lv: 90, min: 20, ertrag: 3, bild: ["busch", "#2e6a2e", "#5aa04a"] },
    { id: "vanille", lv: 100, min: 24, ertrag: 2, bild: ["ranke", "#f0e8b0", "#5a3a1a"] },
    { id: "kaffee", lv: 115, min: 24, ertrag: 2, bild: ["busch", "#a82a1e", "#d84a2a"] },
    { id: "kakao", lv: 130, min: 26, ertrag: 2, bild: ["krone", "#a85a2a", "#d8903a"] },
    { id: "drachenfrucht", lv: 150, min: 28, ertrag: 2, bild: ["krone", "#e03a8a", "#f080b8"] },
    { id: "goldweizen", lv: 170, min: 30, ertrag: 3, bild: ["aehre", "#e8b818", "#fff080"] },
    { id: "sonnenstern", lv: 200, min: 36, ertrag: 3, bild: ["blume", "#f8c020", "#f04a8a"] }
  ].sort((a, b) => a.lv - b.lv);
  /* Gebäude: w×h Felder, lv, kosten (Stufe 1; jede weitere Stufe ×1,6), aussehen (hof.js), macht = was es bringt.
     Jedes Gebäude hat 10 Stufen (Pipo 17.12.), sieht jedes Mal schöner aus. */
  const G = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht });
  const GEBAEUDE = [
    G("scheune", "Scheune", 1, 3, 3, { holz: 20, stein: 6 }, { wand: "rot", dach: "braun", tor: 1, heu: 1 }, "Mehr Platz im Lager"),
    G("huehnerhaus", "Hühnerhaus", 1, 2, 2, { holz: 12, weizen: 6 }, { wand: "holz", dach: "rot" }, "Hühner legen Eier"),
    G("muehle", "Windmühle", 2, 2, 3, { holz: 30, stein: 20, weizen: 10 }, { form: "muehle", wand: "weiss", dach: "braun" }, "Macht aus Weizen Mehl"),
    G("kuhstall", "Kuhstall", 3, 3, 2, { holz: 30, stein: 10, ruebli: 8 }, { wand: "weiss", dach: "braun", tor: 1 }, "Kühe geben Milch"),
    G("baeckerei", "Bäckerei", 4, 2, 2, { holz: 24, stein: 24, mehl: 6 }, { wand: "creme", dach: "rot", kamin: 1, schild: "brot" }, "Backt Brot"),
    G("brunnen", "Dorfbrunnen", 4, 2, 2, { stein: 30 }, { form: "brunnen" }, "Felder wachsen schneller"),
    G("schafstall", "Schafstall", 5, 2, 2, { holz: 26, kartoffel: 10 }, { wand: "holz", dach: "gruen" }, "Schafe geben Wolle"),
    G("schreinerei", "Schreinerei", 6, 3, 2, { holz: 40, stein: 16 }, { wand: "holz", dach: "braun", schild: "holz" }, "Macht Bretter aus Holz"),
    G("bienenhaus", "Bienenhaus", 7, 2, 2, { holz: 22, sonnenblume: 4 }, { wand: "gelb", dach: "braun", bienen: 1 }, "Bienen machen Honig"),
    G("kaeserei", "Käserei", 8, 3, 2, { holz: 30, stein: 30, milch: 10 }, { wand: "weiss", dach: "blau", schild: "kaese" }, "Macht Käse"),
    G("gewaechshaus", "Gewächshaus", 9, 3, 2, { holz: 20, stein: 20, bretter: 10 }, { form: "glas" }, "Pflanzen wachsen auch im Winter"),
    G("hofladen", "Hofladen", 10, 2, 2, { bretter: 16, eier: 10, brot: 6 }, { wand: "weiss", dach: "rot", markise: 1 }, "Mehr Sterne für Aufträge"),
    G("silo", "Silo", 11, 1, 3, { stein: 40, bretter: 10 }, { form: "silo" }, "Viel mehr Platz für Körner"),
    G("pferdestall", "Pferdestall", 12, 3, 2, { bretter: 30, kartoffel: 16, ruebli: 16 }, { wand: "dunkel", dach: "blau", tor: 1 }, "Pferde ziehen Wagen"),
    G("schmiede", "Schmiede", 13, 2, 2, { stein: 50, holz: 20 }, { wand: "stein", dach: "dunkel", kamin: 1 }, "Bessere Werkzeuge"),
    G("wassermuehle", "Wassermühle", 14, 2, 2, { stein: 40, bretter: 24 }, { form: "wasserrad", wand: "stein", dach: "braun" }, "Mahlt doppelt so schnell"),
    G("schule", "Dorfschule", 15, 3, 3, { bretter: 40, stein: 40, honig: 6 }, { wand: "weiss", dach: "blau", glocke: 1 }, "Mehr Punkte für Aufgaben"),
    G("gasthaus", "Gasthaus «Zum Esel»", 16, 3, 3, { bretter: 40, brot: 12, kaese: 10 }, { wand: "creme", dach: "braun", kamin: 1, schild: "krug" }, "Gäste bringen Aufträge"),
    G("marktplatz", "Marktplatz", 18, 3, 2, { bretter: 30, kuerbis: 10, erdbeere: 10 }, { form: "markt" }, "Händler mit seltenen Samen"),
    G("bibliothek", "Bibliothek", 19, 3, 2, { bretter: 50, stein: 40 }, { wand: "lila", dach: "dunkel" }, "Neue Rezepte für die Bäckerei"),
    G("kapelle", "Glockenturm", 20, 2, 3, { stein: 80, bretter: 20 }, { form: "kapelle" }, "Glocke ruft alle ins Dorf"),
    G("eisdiele", "Glacestand", 21, 2, 2, { milch: 20, erdbeere: 14, honig: 6 }, { wand: "rosa", dach: "weiss", markise: 1 }, "Kinder im Dorf sind fröhlich"),
    G("bahnhof", "Bahnhof", 23, 4, 2, { bretter: 70, stein: 70 }, { wand: "rot", dach: "dunkel", uhr: 1 }, "Ein Zug holt Waren ab"),
    G("museum", "Dorfmuseum", 25, 3, 3, { stein: 90, bretter: 40, wolle: 20 }, { wand: "weiss", dach: "grau", saeulen: 1 }, "Zeigt alles, was ihr gebaut habt"),
    G("turm", "Aussichtsturm", 27, 2, 4, { stein: 100, bretter: 40 }, { form: "turm" }, "Mehr Land wird sichtbar"),
    G("sternwarte", "Sternwarte", 30, 2, 3, { stein: 80, bretter: 50, lavendel: 10 }, { form: "sternwarte" }, "Nachts leuchten Sterne"),
    G("seilbahn", "Seilbahn", 34, 2, 2, { bretter: 90, stein: 90 }, { wand: "stein", dach: "rot", seil: 1 }, "Fährt zur Alp hinauf"),
    G("alphuette", "Alphütte", 36, 2, 2, { holz: 120, kaese: 20 }, { wand: "dunkel", dach: "grau", kamin: 1 }, "Alpkäse"),
    G("dorfhaus", "Dorfhaus", 40, 4, 3, { stein: 150, bretter: 120, brot: 30 }, { wand: "creme", dach: "rot", uhr: 1, fahne: 1 }, "Das Dorf wird zur Stadt"),
    G("schloss", "Burg Sonnweid", 45, 4, 4, { stein: 300, bretter: 200, honig: 40 }, { form: "burg" }, "Das grösste Ziel der Klasse")
  ];
  /* Deko: kleine Sachen, 1×1 Feld */
  const D = (id, name, lv, kosten) => ({ id, name, lv, kosten, w: 1, h: 1 });
  const DEKO = [
    D("blumen", "Blumenbeet", 1, { holz: 2 }), D("zaun", "Zaun", 1, { holz: 2 }), D("bank", "Bank", 2, { holz: 5 }),
    D("laterne", "Laterne", 3, { stein: 4, holz: 2 }), D("heuballen", "Heuballen", 3, { weizen: 6 }), D("vogelscheuche", "Vogelscheuche", 4, { holz: 4, weizen: 4 }),
    D("holzstapel", "Holzstapel", 4, { holz: 8 }), D("busch", "Busch", 5, { holz: 3 }), D("apfelbaum", "Apfelbaum", 5, { holz: 6 }),
    D("schubkarre", "Schubkarre", 6, { holz: 6, stein: 2 }), D("vogelhaus", "Vogelhaus", 7, { holz: 6 }), D("pilze", "Pilzkreis", 8, { holz: 3 }),
    D("steinweg", "Steinweg", 8, { stein: 3 }), D("kuerbishaufen", "Kürbishaufen", 12, { kuerbis: 3 }), D("statue", "Kuh-Statue", 13, { stein: 20 }),
    D("rosenbogen", "Rosenbogen", 14, { bretter: 6 }), D("wegweiser", "Wegweiser", 15, { bretter: 4 }), D("schaukel", "Schaukel", 16, { bretter: 10 }),
    D("traktor", "Traktor", 18, { stein: 20, bretter: 20 }), D("feuerstelle", "Feuerstelle", 19, { stein: 10, holz: 10 }), D("zelt", "Zelt", 20, { wolle: 10 }),
    D("pavillon", "Pavillon", 22, { bretter: 30 }), D("spielturm", "Spielturm", 24, { bretter: 40 }), D("teich", "Seerosenteich", 26, { stein: 30 }),
    D("fahne", "Fahne", 28, { wolle: 6, holz: 6 }), D("sonnenuhr", "Sonnenuhr", 30, { stein: 30 }), D("kirschbaum", "Kirschbaum", 32, { holz: 10 }),
    D("springbrunnen", "Springbrunnen", 35, { stein: 60 }), D("goldkuh", "Goldene Kuh", 45, { stein: 80, honig: 20 }), D("regenbogen", "Regenbogen-Tor", 50, { bretter: 80, lavendel: 20 })
  ];
  /* 60 Dorf-Levels. Jede gelöste Aufgabe gibt Punkte (Erfahrung) fürs ganze Dorf. */
  const LEVEL = 200;   /* Pipo 18.12.: «mache bis Level 200» */
  const xpFuer = lv => Math.round(150 * Math.pow(lv - 1, 1.8));   /* Punkte für Level lv. Pipo 17.12.: «die Levels gehen sehr schnell» → etwa 5× langsamer */
  const levelAus = xp => { let l = 1; while (l < LEVEL && xp >= xpFuer(l + 1)) l++; return l; };
  /* Land: das Dorf wird grösser (Pipo: sehr viel zum Bauen) */
  /* Landstücke (Pipo 17.12.: «viel mehr Bauplätze»): der Reihe nach kaufen */
  const ERWEITERUNG = [
    { lv: 6, name: "Tierpark-Wiese am Bach", kosten: { holz: 40, stein: 20 } },
    { lv: 10, name: "Obstgarten", kosten: { holz: 80, stein: 40, bretter: 10 } },
    { lv: 14, name: "Hügel", kosten: { holz: 120, stein: 80, bretter: 20 } },
    { lv: 18, name: "Seeufer", kosten: { holz: 160, stein: 120, bretter: 30, brot: 10 } },
    { lv: 22, name: "Alp", kosten: { holz: 220, stein: 160, bretter: 40, kaese: 10 } },
    { lv: 26, name: "Burgberg", kosten: { holz: 300, stein: 240, bretter: 60, honig: 20 } },
    /* Pipo 17.12.: «gegen rechts und unten mehr Land» */
    { lv: 30, name: "Ackerland Sonnenhang", kosten: { holz: 360, stein: 280, bretter: 70, brot: 20 } },
    { lv: 35, name: "Bienenwiese", kosten: { holz: 420, stein: 320, bretter: 80, honig: 25 } },
    { lv: 40, name: "Birkenwald", kosten: { holz: 480, stein: 360, bretter: 90, kaese: 25 } },
    { lv: 45, name: "Schilfried", kosten: { holz: 540, stein: 400, bretter: 100, fisch: 30 } },
    { lv: 50, name: "Felsental", kosten: { holz: 600, stein: 460, bretter: 110, brot: 40 } },
    { lv: 55, name: "Sonnweid-Höhe", kosten: { holz: 700, stein: 520, bretter: 130, honig: 40 } },
    /* Pipo 18.12.: «mehr Bauland, etwa 25 Kinder» → frei wählbar, ab tieferem Level */
    { lv: 4, name: "Uferwiese", kosten: { holz: 30, stein: 15 } },
    { lv: 8, name: "Apfelhang", kosten: { holz: 60, stein: 30 } },
    { lv: 12, name: "Sonnenfeld", kosten: { holz: 90, stein: 50, bretter: 10 } },
    { lv: 16, name: "Kirschenweg", kosten: { holz: 130, stein: 80, bretter: 20 } },
    { lv: 20, name: "Bachmatte", kosten: { holz: 180, stein: 120, bretter: 30 } },
    { lv: 24, name: "Nordwiese", kosten: { holz: 230, stein: 160, bretter: 40 } },
    { lv: 28, name: "Langacker", kosten: { holz: 280, stein: 200, bretter: 50 } },
    { lv: 32, name: "Lindenplatz", kosten: { holz: 340, stein: 240, bretter: 60 } },
    { lv: 36, name: "Hasenmatt", kosten: { holz: 400, stein: 290, bretter: 70 } },
    { lv: 40, name: "Fuchsrain", kosten: { holz: 460, stein: 340, bretter: 80 } },
    { lv: 44, name: "Grenzhof", kosten: { holz: 520, stein: 390, bretter: 90 } }
  ];
  /* Fische (Pipo 17.12.: «ich will auch angeln können»). ort: bach, see oder beide. selten 1 (oft) bis 4 (ganz selten).
     cm = [klein, gross]. f: B Körper, L Bauch, D Rücken/Flossen, P Muster */
  const FI = (id, name, ort, selten, lv, cm, f, muster, form) => ({ id, name, ort, selten, lv, cm, f, muster, form });
  const FISCHE = [
    FI("elritze", "Elritze", "bach", 1, 1, [5, 10], { B: "#8a9a6a", L: "#e8d0a0", D: "#4a5a3a", P: "#2a3a2a" }, "streifen", "klein"),
    FI("groppe", "Groppe", "bach", 1, 1, [8, 15], { B: "#8a7a5a", L: "#d8c8a0", D: "#5a4a32", P: "#4a3a22" }, "flecken", "dick"),
    FI("alet", "Alet", "beide", 1, 2, [20, 45], { B: "#a8b0a8", L: "#f0f0e8", D: "#5a6a6a", P: "#c86a3a" }),
    FI("bachforelle", "Bachforelle", "bach", 2, 1, [20, 45], { B: "#a88a4a", L: "#f0e0b0", D: "#6a5a2a", P: "#d83a2e" }, "punkte"),
    FI("aesche", "Äsche", "bach", 2, 4, [25, 45], { B: "#9aa0a8", L: "#e8e8e8", D: "#5a6070", P: "#3a4050" }, "punkte", "segel"),
    FI("barbe", "Barbe", "bach", 2, 6, [30, 60], { B: "#b0a070", L: "#f0e8c8", D: "#6a5a3a" }, null, "lang"),
    FI("regenbogen", "Regenbogenforelle", "beide", 2, 8, [25, 55], { B: "#a8b8a0", L: "#f0f0e0", D: "#5a6a5a", P: "#e07a9a" }, "band"),
    FI("aal", "Aal", "beide", 3, 12, [50, 100], { B: "#5a5a3a", L: "#c8c090", D: "#3a3a22" }, null, "aal"),
    FI("goldforelle", "Goldforelle", "bach", 4, 20, [30, 55], { B: "#f0c040", L: "#f8e8a0", D: "#c8901a", P: "#f8f0c0" }, "punkte"),
    FI("egli", "Egli", "see", 1, 1, [15, 35], { B: "#9ab05a", L: "#f0e8c0", D: "#4a6a2a", P: "#2a3a1a" }, "streifen"),
    FI("rotauge", "Rotauge", "see", 1, 1, [15, 30], { B: "#b8c0c8", L: "#f4f4f4", D: "#6a7080" }),
    FI("brachsmen", "Brachsmen", "see", 1, 3, [30, 60], { B: "#b0a890", L: "#e8e0d0", D: "#6a6450" }, null, "hoch"),
    FI("felchen", "Felchen", "see", 2, 1, [30, 50], { B: "#c8d0d8", L: "#f8f8f8", D: "#6a7a8a" }),
    FI("schleie", "Schleie", "see", 2, 5, [25, 50], { B: "#6a8a3a", L: "#c8b060", D: "#3a5a22" }, null, "dick"),
    FI("karpfen", "Karpfen", "see", 2, 7, [40, 80], { B: "#a88a3a", L: "#e8d090", D: "#6a5420", P: "#c8a050" }, "schuppen", "hoch"),
    FI("saibling", "Seesaibling", "see", 3, 10, [25, 45], { B: "#7a8a6a", L: "#e8703a", D: "#4a5a3a", P: "#f8e0c0" }, "punkte"),
    FI("zander", "Zander", "see", 3, 14, [40, 80], { B: "#a0a890", L: "#e8e8e0", D: "#5a6050", P: "#4a5040" }, "streifen", "lang"),
    FI("hecht", "Hecht", "see", 3, 16, [50, 110], { B: "#7a9a4a", L: "#e8e0b0", D: "#4a6a2a", P: "#c8d890" }, "flecken", "lang"),
    FI("seeforelle", "Seeforelle", "see", 3, 18, [40, 90], { B: "#a8b0b8", L: "#f0f0f0", D: "#5a6a7a", P: "#2a2a3a" }, "punkte"),
    FI("wels", "Wels", "see", 4, 25, [80, 200], { B: "#5a5048", L: "#c8b8a0", D: "#3a322a", P: "#7a6a5a" }, "flecken", "wels"),
    /* Pipo 18.12.: «ich will noch mehr Fische, die man angeln kann» → 37 weitere, viele davon leben auch in der Schweiz */
    FI("stichling", "Dreistachliger Stichling", "beide", 1, 2, [4, 8], { B: "#7a8a6a", L: "#e86a4a", D: "#3a4a3a", P: "#c8d0c8" }, "streifen", "klein"),
    FI("schmerle", "Bachschmerle", "bach", 1, 3, [8, 15], { B: "#a8905a", L: "#e8d8b0", D: "#5a4a2a", P: "#4a3a1e" }, "flecken", "lang"),
    FI("gruendling", "Gründling", "bach", 1, 4, [10, 18], { B: "#9a9070", L: "#e8e0c8", D: "#5a5440", P: "#3a3828" }, "punkte", "klein"),
    FI("laube", "Laube", "see", 1, 5, [10, 20], { B: "#c8d4e0", L: "#f8f8fc", D: "#7a8a9a" }, null, "klein"),
    FI("hasel", "Hasel", "bach", 1, 6, [15, 30], { B: "#a8b0b8", L: "#f0f0f0", D: "#5a6470", P: "#e8c070" }, "band"),
    FI("rotfeder", "Rotfeder", "see", 1, 6, [15, 35], { B: "#b8b090", L: "#f0e8d0", D: "#6a6448", P: "#d84a2a" }, "band", "hoch"),
    FI("schneider", "Schneider", "bach", 1, 7, [9, 15], { B: "#a8b0a0", L: "#f0f0e8", D: "#5a6458", P: "#2a2a2a" }, "band", "klein"),
    FI("moderlieschen", "Moderlieschen", "see", 1, 8, [6, 12], { B: "#a8b8c0", L: "#f4f8f8", D: "#6a7a84", P: "#8ab0c0" }, "band", "klein"),
    FI("stroemer", "Strömer", "bach", 2, 9, [12, 25], { B: "#8a9a8a", L: "#e8ecd8", D: "#4a5448", P: "#e0a040" }, "band"),
    FI("kaulbarsch", "Kaulbarsch", "see", 1, 10, [12, 25], { B: "#9a9a6a", L: "#e8e0b8", D: "#5a5a3a", P: "#3a3a22" }, "punkte", "dick"),
    FI("nase", "Nase", "bach", 2, 11, [25, 50], { B: "#9aa4b0", L: "#f0f0f0", D: "#5a6470", P: "#e88a5a" }, "band", "lang"),
    FI("karausche", "Karausche", "see", 2, 13, [20, 40], { B: "#a8903a", L: "#e8d890", D: "#6a5a22" }, null, "hoch"),
    FI("bachsaibling", "Bachsaibling", "bach", 2, 15, [20, 40], { B: "#5a6a4a", L: "#e8703a", D: "#3a4a2a", P: "#f0d060" }, "punkte"),
    FI("bitterling", "Bitterling", "see", 2, 17, [5, 9], { B: "#b0a8d0", L: "#f0e8f8", D: "#6a6090", P: "#e86a8a" }, "band", "klein"),
    FI("truesche", "Trüsche", "see", 3, 22, [30, 60], { B: "#8a7a4a", L: "#d8c890", D: "#4a4024", P: "#5a4a2a" }, "flecken", "lang"),
    FI("blaufelchen", "Blaufelchen", "see", 2, 24, [30, 55], { B: "#a8c0d8", L: "#f8f8f8", D: "#4a6a8a" }),
    FI("seelaube", "Seelaube", "see", 2, 26, [15, 30], { B: "#b8c8d8", L: "#f8fafc", D: "#6a7a90" }, null, "klein"),
    FI("sonnenbarsch", "Sonnenbarsch", "see", 2, 28, [10, 25], { B: "#8aa87a", L: "#f0a040", D: "#4a6a3a", P: "#3a8ac0" }, "punkte", "hoch"),
    FI("zaehrte", "Zährte", "see", 3, 30, [25, 45], { B: "#a8a8a0", L: "#e8e8e0", D: "#5a5a54" }, null, "hoch"),
    FI("zwergwels", "Zwergwels", "see", 2, 32, [20, 35], { B: "#5a4a3a", L: "#c8b098", D: "#3a2e22" }, null, "wels"),
    FI("rapfen", "Rapfen", "see", 3, 34, [40, 80], { B: "#9aa4b0", L: "#f0f0f0", D: "#4a5464" }, null, "lang"),
    FI("giebel", "Giebel", "see", 2, 36, [20, 40], { B: "#b8b8a8", L: "#f0f0e8", D: "#6a6a5a", P: "#d8d8c8" }, "schuppen", "hoch"),
    FI("kesslergrundel", "Kesslergrundel", "beide", 2, 40, [10, 25], { B: "#8a7a5a", L: "#d8c8a0", D: "#4a3e2a", P: "#3a3020" }, "flecken", "dick"),
    FI("schwarzmundgrundel", "Schwarzmundgrundel", "beide", 2, 42, [10, 25], { B: "#7a7a6a", L: "#d8d8c0", D: "#3a3a30", P: "#2a2a20" }, "flecken", "dick"),
    FI("huchen", "Huchen", "bach", 4, 45, [60, 130], { B: "#a88a6a", L: "#f0e0d0", D: "#5a4a3a", P: "#3a2a1e" }, "punkte", "lang"),
    FI("graskarpfen", "Graskarpfen", "see", 3, 45, [50, 110], { B: "#8a8a5a", L: "#e0dcb8", D: "#4a4a2a", P: "#a8a878" }, "schuppen", "lang"),
    FI("meerforelle", "Meerforelle", "beide", 3, 48, [40, 90], { B: "#b0bcc8", L: "#f8f8f8", D: "#5a6a7a", P: "#2a2a3a" }, "punkte"),
    FI("spiegelkarpfen", "Spiegelkarpfen", "see", 3, 50, [40, 90], { B: "#a88a3a", L: "#e8d090", D: "#6a5420", P: "#e8d8a0" }, "flecken", "hoch"),
    FI("marmorkarpfen", "Marmorkarpfen", "see", 3, 55, [50, 110], { B: "#8a8a8a", L: "#e0e0d8", D: "#4a4a4a", P: "#5a5a5a" }, "flecken", "hoch"),
    FI("marmorata", "Marmorierte Forelle", "bach", 4, 60, [40, 90], { B: "#8a8a6a", L: "#e8e0c0", D: "#4a4a32", P: "#5a5a3a" }, "flecken"),
    FI("namaycush", "Amerikanischer Seesaibling", "see", 3, 65, [40, 90], { B: "#6a7a7a", L: "#e8ece0", D: "#3a4a4a", P: "#d8e0d0" }, "punkte", "lang"),
    FI("koi", "Koi", "see", 3, 70, [40, 80], { B: "#f8f4ec", L: "#ffffff", D: "#e8603a", P: "#e8503a" }, "flecken", "hoch"),
    FI("sterlet", "Sterlet", "see", 4, 75, [40, 100], { B: "#7a7a72", L: "#e0e0d8", D: "#3e3e38", P: "#e8e8e0" }, "punkte", "lang"),
    FI("tigerforelle", "Tigerforelle", "bach", 4, 80, [30, 60], { B: "#a8985a", L: "#f0e8c0", D: "#5a5028", P: "#3a3218" }, "streifen"),
    FI("lachs", "Atlantischer Lachs", "bach", 4, 85, [60, 120], { B: "#a8b4c0", L: "#f8e8e0", D: "#4a5868", P: "#2a3440" }, "punkte", "lang"),
    FI("albinowels", "Weisser Wels", "see", 4, 90, [100, 220], { B: "#f0e0d8", L: "#fff8f4", D: "#c8a8a0", P: "#e8c8c0" }, "flecken", "wels"),
    FI("goldhecht", "Goldener Hecht", "see", 4, 120, [80, 140], { B: "#e8c040", L: "#f8ecb0", D: "#b8901a", P: "#f8f0c8" }, "flecken", "lang"),
    FI("stiefel", "Alter Stiefel", "beide", 1, 1, [0, 0], {}, null, "stiefel")
  ];
  /* Rathaus der 5. Klasse (Pipo 17.12.: «in der Mitte ist das Rathaus der 5. Klasse»): steht schon, kann ausgebaut werden */
  GEBAEUDE.push({ ...G("rathaus", "Rathaus", 1, 4, 4, { holz: 40, stein: 40, bretter: 6 }, { form: "rathaus" }, "Hier trifft sich die Klasse: Bestelltafel, Wochenziel und Sternenladen"), fest: true });
  window.HofDaten = { SACHEN, PFLANZEN, GEBAEUDE, DEKO, LEVEL, xpFuer, levelAus, ERWEITERUNG, FISCHE };
})();
/* Pipo 17.12. 22.41: 100 Tiere, «ein bisschen Richtung Zoo», besonders Schneeleopard und Lemuren.
   Jedes Tier lebt in einem Gehege (geh). v = Pixel-Vorlage in hof.js, f = Farben (B Körper, L hell, D dunkel/Beine, N Nase/Schnabel, H Hörner, T Schwanz, P Muster),
   m = Muster (flecken, streifen, ring = geringelter Schwanz), h = Hörner/Geweih, lv = ab Dorf-Level, futter = Lieblingsfutter */
(function(){
  const T = (id, name, geh, v, lv, futter, f, m, h) => ({ id, name, geh, v, lv, futter, f, m, h });
  const TIERARTEN = [
    /* Bauernhof (Weide) */
    T("kuh", "Kuh", "weide", "kuh", 1, "weizen"), T("schaf", "Schaf", "weide", "schaf", 1, "weizen"), T("huhn", "Huhn", "weide", "huhn", 1, "weizen"), T("schwein", "Schwein", "weide", "schwein", 1, "kartoffel"),
    T("ente", "Ente", "weide", "ente", 2, "salat"), T("katze", "Katze", "weide", "katze", 2, "milch"),
    T("ziege", "Ziege", "weide", "gross", 2, "salat", { B: "#e8dcc0", L: "#f8f0dc", D: "#6a5a4a", N: "#c8a898", H: "#b8a888" }, 0, 1),
    T("pferd", "Pferd", "weide", "pferd", 3, "ruebli", { B: "#a8683a", L: "#c88a5a", D: "#2e1c14", N: "#5a3622", T: "#4a2a1a", M: "#4a2a1a", F: "#7a4828", S: "#f4ead8" }),
    T("pony", "Pony", "weide", "klein", 3, "ruebli", { B: "#e0c8a0", L: "#f8e8c8", D: "#6a4a32", N: "#8a6a52", T: "#f8f0dc" }),
    T("esel", "Esel", "weide", "gross", 3, "ruebli", { B: "#9a948e", L: "#d8d0c4", D: "#4a3a32", N: "#d8d0c4", T: "#4a3a32" }),
    T("hahn", "Hahn", "weide", "vogel", 4, "weizen", { B: "#c84a2a", L: "#f0a040", D: "#5a3a22", N: "#f0c040", T: "#2e5a3a" }),
    T("gans", "Gans", "weide", "vogel", 4, "salat", { B: "#f4f0e8", L: "#ffffff", D: "#e08030", N: "#e08030" }),
    T("truthahn", "Truthahn", "weide", "vogel", 6, "mais", { B: "#5a3a2a", L: "#8a6a4a", D: "#c8402e", N: "#c8402e", T: "#8a5a32" }),
    T("hase", "Hase", "weide", "nager", 2, "ruebli", { B: "#c8a878", L: "#f0e0c8", D: "#8a6a4a", N: "#e8a0a0" }),
    T("meerschwein", "Meerschweinchen", "streichel", "nager", 4, "salat", { B: "#e0a060", L: "#f8f0dc", D: "#6a4228", N: "#e8a0a0", P: "#f8f0dc" }, "flecken"),
    T("alpaka", "Alpaka", "weide", "hals", 7, "weizen", { B: "#f0e0c4", L: "#f8f0dc", D: "#8a6a4a", N: "#8a6a4a" }),
    T("lama", "Lama", "weide", "hals", 8, "weizen", { B: "#c89870", L: "#e8c8a0", D: "#5a3a22", N: "#5a3a22", P: "#f8f0dc" }, "flecken"),
    T("hund", "Hund", "weide", "klein", 2, "milch", { B: "#c8904a", L: "#f0d8a8", D: "#5a3a22", N: "#2a1a12", T: "#c8904a" }),
    T("wasserbueffel", "Wasserbüffel", "weide", "gross", 10, "salat", { B: "#4a4448", L: "#6a6468", D: "#2a2428", N: "#8a8488", H: "#d8d0c4" }, 0, 1),
    T("hochlandrind", "Hochlandrind", "weide", "gross", 9, "weizen", { B: "#b8602a", L: "#d8884a", D: "#5a2e14", N: "#e0a080", H: "#f0e0c4" }, 0, 1),
    /* Wald */
    T("reh", "Reh", "wald", "gross", 3, "salat", { B: "#b8783a", L: "#e8c8a0", D: "#5a3a22", N: "#2a1a12" }),
    T("hirsch", "Hirsch", "wald", "gross", 5, "kartoffel", { B: "#9a5a2a", L: "#d8a878", D: "#4a2a14", N: "#2a1a12", H: "#d8c098" }, 0, 2),
    T("fuchs", "Fuchs", "wald", "klein", 3, "eier", { B: "#e0702a", L: "#f8f0dc", D: "#3a2a22", N: "#2a1a12", T: "#e0702a" }),
    T("dachs", "Dachs", "wald", "klein", 4, "kartoffel", { B: "#8a8480", L: "#f8f0dc", D: "#2a2420", N: "#2a2420", P: "#2a2420" }, "streifen"),
    T("wildschwein", "Wildschwein", "wald", "gross", 5, "kartoffel", { B: "#5a4232", L: "#7a5a44", D: "#2a1a12", N: "#3a2a22", H: "#f8f0dc" }),
    T("eichhorn", "Eichhörnchen", "wald", "nager", 3, "kuerbis", { B: "#c85a2a", L: "#f8e0c0", D: "#6a2e14", N: "#2a1a12", T: "#c85a2a" }),
    T("igel", "Igel", "wald", "nager", 3, "erdbeere", { B: "#6a5240", L: "#c8a888", D: "#2a1a12", N: "#2a1a12", P: "#3a2a22" }, "flecken"),
    T("uhu", "Uhu", "wald", "vogel", 6, "eier", { B: "#9a6a3a", L: "#d8b888", D: "#4a2e1e", N: "#f0a820", P: "#5a3a22" }, "flecken"),
    T("specht", "Specht", "wald", "vogel", 4, "heidelbeere", { B: "#3a3a3a", L: "#f8f8f8", D: "#2a2a2a", N: "#5a5a5a", T: "#c8302a", P: "#f8f8f8" }, "flecken"),
    T("wolf", "Wolf", "wald", "klein", 8, "eier", { B: "#8a8a8e", L: "#d8d8d8", D: "#3a3a3e", N: "#2a2a2e", T: "#6a6a6e" }),
    T("luchs", "Luchs", "wald", "katze", 9, "eier", { B: "#c8a070", L: "#f0e0c4", D: "#5a4232", N: "#e0a080", P: "#6a4a32" }, "flecken"),
    T("braunbaer", "Braunbär", "wald", "baer", 11, "honig", { B: "#7a4a2a", L: "#a87a52", D: "#3a2214", N: "#2a1a12" }),
    T("waschbaer", "Waschbär", "wald", "klein", 6, "erdbeere", { B: "#8a8480", L: "#f0ece4", D: "#2a2420", N: "#2a2420", T: "#8a8480" }, "ring"),
    T("biber", "Biber", "wald", "nager", 5, "holz", { B: "#8a5a32", L: "#b07a44", D: "#4a2e1e", N: "#f0e0c4", T: "#4a3a32" }),
    T("marder", "Marder", "wald", "klein", 7, "eier", { B: "#6a4228", L: "#f0d8a8", D: "#3a2214", N: "#2a1a12", T: "#6a4228" }),
    /* Berge */
    T("steinbock", "Steinbock", "berg", "gross", 6, "kraeuter", { B: "#8a7a64", L: "#c8b898", D: "#4a3a2a", N: "#5a4a3a", H: "#c8b898" }, 0, 1),
    T("gaemse", "Gämse", "berg", "gross", 6, "kraeuter", { B: "#6a4a2e", L: "#f0e0c4", D: "#2a1a12", N: "#f0e0c4", H: "#2a1a12" }, 0, 1),
    T("murmeltier", "Murmeltier", "berg", "nager", 6, "kraeuter", { B: "#a07a52", L: "#d8b888", D: "#4a3222", N: "#2a1a12" }),
    T("schneehase", "Schneehase", "berg", "nager", 7, "ruebli", { B: "#f4f4f0", L: "#ffffff", D: "#b8b8b4", N: "#e8a0a0" }),
    T("adler", "Steinadler", "berg", "vogel", 9, "eier", { B: "#6a4228", L: "#c8a060", D: "#3a2214", N: "#f0c040" }),
    T("bartgeier", "Bartgeier", "berg", "vogel", 12, "eier", { B: "#5a5a5e", L: "#f0b070", D: "#2a2a2e", N: "#3a3a3e" }),
    T("schneeleopard", "Schneeleopard", "berg", "katze", 8, "milch", { B: "#d8d4cc", L: "#f8f8f4", D: "#6a6a6e", N: "#c89090", P: "#5a5a60", T: "#d8d4cc" }, "flecken"),
    T("yak", "Yak", "berg", "gross", 13, "weizen", { B: "#3a2a22", L: "#5a4232", D: "#1a1210", N: "#8a7a6a", H: "#f0e8dc" }, 0, 1),
    T("alpendohle", "Alpendohle", "berg", "vogel", 7, "heidelbeere", { B: "#2a2a30", L: "#3a3a42", D: "#c8402e", N: "#f0d040" }),
    T("rotpanda", "Roter Panda", "bambus", "klein", 14, "heidelbeere", { B: "#c8502a", L: "#f8f0dc", D: "#2a1a12", N: "#2a1a12", T: "#c8502a" }, "ring"),
    /* Pipo 18.12.: «Nebelparder und Panda dazufügen» */
    T("panda", "Grosser Panda", "bambus", "baer", 16, "salat", { B: "#f4f2ec", L: "#ffffff", D: "#1e1e22", N: "#1e1e22", P: "#1e1e22" }, "panda"),
    /* Savanne */
    T("loewe", "Löwe", "savanne", "katze", 12, "eier", { B: "#d8a050", L: "#f0d8a0", D: "#6a4a22", N: "#8a5a3a", H: "#8a4a1a" }, 0, 3),
    T("gepard", "Gepard", "savanne", "katze", 13, "eier", { B: "#e8c060", L: "#f8ecc8", D: "#5a4222", N: "#2a1a12", P: "#2a1a12" }, "flecken"),
    T("leopard", "Leopard", "savanne", "katze", 14, "eier", { B: "#e0a848", L: "#f8e8c0", D: "#5a3a1a", N: "#c88a6a", P: "#3a2414" }, "flecken"),
    T("zebra", "Zebra", "savanne", "gross", 12, "weizen", { B: "#f8f8f4", L: "#ffffff", D: "#2a2a2a", N: "#2a2a2a", P: "#2a2a2a", T: "#2a2a2a" }, "streifen"),
    T("giraffe", "Giraffe", "savanne", "giraffe", 15, "salat", { B: "#e8b860", L: "#f8e4b0", D: "#6a4222", N: "#c89068", P: "#a8602a", H: "#6a4222" }, "flecken"),
    T("elefant", "Elefant", "savanne", "elefant", 16, "kuerbis", { B: "#9a9aa2", L: "#b8b8c0", D: "#5a5a62", N: "#7a7a82" }),
    T("nashorn", "Nashorn", "savanne", "gross", 17, "salat", { B: "#8a8a90", L: "#a8a8ae", D: "#4a4a50", N: "#e8e0d0", H: "#e8e0d0" }, 0, 4),
    T("nilpferd", "Flusspferd", "savanne", "baer", 18, "melone", { B: "#9a8088", L: "#e0a8a8", D: "#5a4048", N: "#e0a8a8" }),
    T("strauss", "Strauss", "savanne", "stelz", 13, "mais", { B: "#2a2a2a", L: "#f8f8f8", D: "#e0b0a0", N: "#e0b0a0", T: "#f8f8f8" }),
    T("antilope", "Antilope", "savanne", "gross", 12, "salat", { B: "#c8904a", L: "#f8f0dc", D: "#4a2e1e", N: "#2a1a12", H: "#2a1a12" }, 0, 1),
    T("gnu", "Gnu", "savanne", "gross", 14, "weizen", { B: "#6a6a70", L: "#8a8a90", D: "#2a2a30", N: "#2a2a30", H: "#4a4a50", P: "#4a4a50" }, "streifen", 1),
    T("hyaene", "Hyäne", "savanne", "klein", 15, "eier", { B: "#b8a070", L: "#d8c8a0", D: "#3a2a1a", N: "#2a1a12", P: "#4a3a22" }, "flecken"),
    T("erdmann", "Erdmännchen", "savanne", "nager", 12, "erdbeere", { B: "#c8a878", L: "#e8d4b0", D: "#4a3222", N: "#2a1a12" }),
    T("warzenschwein", "Warzenschwein", "savanne", "gross", 13, "kartoffel", { B: "#7a6458", L: "#9a8478", D: "#3a2a22", N: "#e8dcc8", H: "#f8f0dc" }),
    T("flamingo", "Flamingo", "savanne", "stelz", 16, "tomate", { B: "#f090a8", L: "#f8b8c8", D: "#d06080", N: "#2a2a2a" }),
    /* Dschungel / Affenwald (Lemuren!) */
    T("katta", "Katta-Lemur", "dschungel", "affe", 8, "erdbeere", { B: "#a8a49c", L: "#f8f8f4", D: "#2a2a2a", N: "#2a2a2a", T: "#f8f8f4", P: "#2a2a2a" }, "ring"),
    T("vari", "Vari-Lemur", "dschungel", "affe", 9, "melone", { B: "#f4f4f0", L: "#2a2a2a", D: "#2a2a2a", N: "#2a2a2a", T: "#2a2a2a" }),
    T("rotvari", "Roter Vari", "dschungel", "affe", 10, "tomate", { B: "#b8402a", L: "#2a1a12", D: "#2a1a12", N: "#2a1a12", T: "#2a1a12" }),
    T("mausmaki", "Mausmaki", "dschungel", "nager", 9, "heidelbeere", { B: "#a87a52", L: "#e8d8c0", D: "#5a3a22", N: "#e8a0a0", T: "#a87a52" }),
    T("kronensifaka", "Kronensifaka", "dschungel", "affe", 11, "salat", { B: "#f4f0e4", L: "#2a2a2a", D: "#c8702a", N: "#2a2a2a", T: "#f4f0e4" }),
    T("schimpanse", "Schimpanse", "dschungel", "affe", 14, "melone", { B: "#3a2a22", L: "#d8b898", D: "#1a1210", N: "#a8886a", T: "" }),
    T("gorilla", "Gorilla", "dschungel", "baer", 19, "salat", { B: "#2a2a2e", L: "#4a4a50", D: "#1a1a1e", N: "#3a3a3e" }),
    T("orang", "Orang-Utan", "dschungel", "affe", 17, "melone", { B: "#c8602a", L: "#e0a070", D: "#6a2e14", N: "#6a3a22", T: "" }),
    T("kapuziner", "Kapuzineraffe", "dschungel", "affe", 12, "erdbeere", { B: "#5a3a22", L: "#f0dcc0", D: "#2a1a12", N: "#c8a080", T: "#5a3a22" }),
    T("tiger", "Tiger", "dschungel", "katze", 18, "eier", { B: "#e8803a", L: "#f8f0dc", D: "#2a1a12", N: "#e0a080", P: "#2a1a12" }, "streifen"),
    T("jaguar", "Jaguar", "dschungel", "katze", 19, "eier", { B: "#d8a040", L: "#f8e8c0", D: "#4a2e14", N: "#c88a6a", P: "#2a1a12" }, "flecken"),
    T("tapir", "Tapir", "dschungel", "gross", 16, "melone", { B: "#2a2a2e", L: "#f0ece4", D: "#1a1a1e", N: "#3a3a3e" }),
    T("faultier", "Faultier", "dschungel", "affe", 15, "salat", { B: "#a89070", L: "#d8c8a8", D: "#5a4a3a", N: "#3a2a22", T: "" }),
    T("papagei", "Papagei", "dschungel", "vogel", 10, "mais", { B: "#d8302a", L: "#f0c040", D: "#3e5a8a", N: "#f8f0dc", T: "#3e5aa8" }),
    T("tukan", "Tukan", "dschungel", "vogel", 13, "erdbeere", { B: "#2a2a2a", L: "#f8f0dc", D: "#3a3a3a", N: "#f08a20" }),
    T("chamaeleon", "Chamäleon", "dschungel", "reptil", 14, "salat", { B: "#5ab84a", L: "#a8e070", D: "#2e6a2a", N: "#5ab84a", P: "#f0d040" }, "streifen"),
    T("nebelparder", "Nebelparder", "dschungel", "katze", 17, "eier", { B: "#d8b47c", L: "#f4e8cc", D: "#3a2a1a", N: "#c89080", P: "#2e2216", M: "#8a6a44", T: "#d8b47c" }, "wolken"),
    T("panther", "Schwarzer Panther", "dschungel", "katze", 22, "eier", { B: "#2a2a32", L: "#3a3a44", D: "#1a1a22", N: "#4a4a54" }),
    /* Polarwelt */
    T("eisbaer", "Eisbär", "polar", "baer", 18, "fisch", { B: "#f4f4ee", L: "#ffffff", D: "#c8c8c0", N: "#2a2a2a" }),
    T("pinguin", "Pinguin", "polar", "pinguin", 18, "fisch", { B: "#2a2a32", L: "#f8f8f8", D: "#2a2a32", N: "#f0a020" }),
    T("kaiserpinguin", "Kaiserpinguin", "polar", "pinguin", 21, "fisch", { B: "#2a3040", L: "#fff8e0", D: "#2a3040", N: "#f0b030" }),
    T("robbe", "Robbe", "polar", "flosse", 19, "fisch", { B: "#8a8a8a", L: "#c8c8c8", D: "#4a4a4a", N: "#2a2a2a", P: "#5a5a5a" }, "flecken"),
    T("seeloewe", "Seelöwe", "polar", "flosse", 20, "eier", { B: "#6a4a32", L: "#8a6a4a", D: "#3a2a1a", N: "#2a1a12" }),
    T("walross", "Walross", "polar", "flosse", 23, "eier", { B: "#9a6a4a", L: "#c8986a", D: "#5a3a22", N: "#f8f0dc" }),
    T("polarfuchs", "Polarfuchs", "polar", "klein", 18, "eier", { B: "#f8f8f4", L: "#ffffff", D: "#c8c8c0", N: "#2a2a2a", T: "#f8f8f4" }),
    T("schneeeule", "Schneeeule", "polar", "vogel", 19, "eier", { B: "#f8f8f4", L: "#ffffff", D: "#c8c8c0", N: "#2a2a2a", P: "#8a8a8a" }, "flecken"),
    T("rentier", "Rentier", "polar", "gross", 20, "kraeuter", { B: "#8a6a4a", L: "#e8dcc8", D: "#3a2a1a", N: "#2a1a12", H: "#d8c8a8" }, 0, 2),
    T("delfin", "Delfin", "meer", "flosse", 25, "eier", { B: "#7a9ab8", L: "#d8e8f4", D: "#4a6a88", N: "#7a9ab8" }),
    /* Aquarium und Terrarium */
    T("clownfisch", "Clownfisch", "aquarium", "fisch", 22, "salat", { B: "#f08030", L: "#f8f8f8", D: "#2a2a2a", N: "#f08030", P: "#f8f8f8", T: "#f08030" }, "streifen"),
    T("goldfisch", "Goldfisch", "aquarium", "fisch", 22, "weizen", { B: "#f0a020", L: "#f8d060", D: "#c87010", N: "#f0a020", T: "#f8c040" }),
    T("koi", "Koi", "aquarium", "fisch", 23, "weizen", { B: "#f8f4ec", L: "#ffffff", D: "#c8302a", N: "#f8f4ec", P: "#e0402a", T: "#f8f4ec" }, "flecken"),
    T("kugelfisch", "Kugelfisch", "aquarium", "fisch", 24, "salat", { B: "#e8d070", L: "#f8f0c0", D: "#8a7a3a", N: "#e8d070", P: "#6a5a2a" }, "flecken"),
    T("seepferd", "Seepferdchen", "aquarium", "fisch", 26, "salat", { B: "#f0c040", L: "#f8e080", D: "#a87a20", N: "#f0c040" }),
    T("rochen", "Rochen", "aquarium", "flosse", 27, "eier", { B: "#8a9aa8", L: "#c8d4dc", D: "#4a5a68", N: "#8a9aa8", P: "#4a5a68" }, "flecken"),
    T("hai", "Hai", "aquarium", "flosse", 30, "eier", { B: "#6a7a8a", L: "#e8ecf0", D: "#3a4a5a", N: "#6a7a8a" }),
    T("meeresschildkroete", "Meeresschildkröte", "aquarium", "schild", 28, "salat", { B: "#6a9a5a", L: "#a8c888", D: "#3a5a2a", N: "#6a9a5a", P: "#8a6a3a" }),
    T("otter", "Otter", "fluss", "klein", 20, "fisch", { B: "#7a5a3a", L: "#c8a878", D: "#3a2a1a", N: "#2a1a12", T: "#7a5a3a" }),
    T("schildkroete", "Schildkröte", "terrarium", "schild", 24, "salat", { B: "#8a9a5a", L: "#b8c888", D: "#4a5a2a", N: "#8a9a5a", P: "#a8803a" }),
    T("krokodil", "Krokodil", "sumpf", "reptil", 30, "eier", { B: "#4a7a3a", L: "#a8b870", D: "#2a4a22", N: "#4a7a3a", P: "#2a4a22" }, "flecken"),
    T("leguan", "Leguan", "terrarium", "reptil", 25, "salat", { B: "#6ab05a", L: "#c8e0a0", D: "#3a6a2a", N: "#6ab05a", P: "#3a6a2a" }, "streifen"),
    T("gecko", "Gecko", "terrarium", "reptil", 24, "erdbeere", { B: "#e8c048", L: "#f8e8a0", D: "#8a6a22", N: "#e8c048", P: "#c8602a" }, "flecken"),
    T("python", "Python", "terrarium", "schlange", 28, "eier", { B: "#c8a868", L: "#e8d8a8", D: "#5a4a2a", N: "#c8a868", P: "#6a4a2a" }, "flecken"),
    T("axolotl", "Axolotl", "terrarium", "reptil", 26, "salat", { B: "#f4b8c4", L: "#f8d8e0", D: "#d07890", N: "#f4b8c4", P: "#e06080" })
  ];
  /* Gehege (im Bau-Katalog). platz = so viele Tiere passen hinein (pro Stufe +1) */
  const GEHEGE = {
    weide: { name: "Weide", platz: 99 }, wald: { name: "Waldgehege", platz: 6 }, berg: { name: "Berggehege", platz: 6 }, dschungel: { name: "Dschungel", platz: 7 },
    savanne: { name: "Savanne", platz: 7 }, polar: { name: "Polarwelt", platz: 6 }, aquarium: { name: "Aquarium", platz: 7 }, terrarium: { name: "Terrarium", platz: 6 }
  };
  /* Einrichtung der Gehege (Pipo 17.12.: «Sachen drin, bei denen sich die Tiere wohlfühlen, das müssen die Kinder aber auch kaufen»).
     Jede Sache: +3 Glück für alle Tiere im Gehege, Glück sinkt 15 % langsamer. */
  const KO = [{ holz: 12 }, { holz: 10, stein: 8 }, { stein: 16 }, { holz: 18, bretter: 4 }, { stein: 12, holz: 8 }, { bretter: 8, holz: 10 }];
  const E6 = (liste) => liste.map(([id, name], i) => ({ id, name, kosten: KO[i] }));
  const EINRICHTUNG = {
    weide: E6([["traenke", "Tränke"], ["unterstand", "Unterstand"], ["buerste", "Kratzbürste"], ["heuraufe", "Heuraufe"], ["strohbett", "Strohbett"], ["sandbad", "Sandbad für Hühner"]]),
    wald: E6([["futterkrippe", "Futterkrippe"], ["baumhoehle", "Hohler Baumstamm"], ["teich", "Kleiner Teich"], ["laubhaufen", "Laubhaufen"], ["kletterbaum", "Kletterbaum"], ["salzstein", "Salzleckstein"]]),
    berg: E6([["kletterfels", "Kletterfelsen"], ["hoehle", "Höhle"], ["wasserfall", "Wasserfall"], ["schneehuegel", "Schneehügel"], ["aussicht", "Aussichtsfelsen"], ["heuraufe", "Heuraufe"]]),
    dschungel: E6([["lianen", "Lianen"], ["baumhaus", "Baumhaus"], ["haengebruecke", "Hängebrücke"], ["bananen", "Bananenstaude"], ["haengematte", "Hängematte"], ["becken", "Wasserbecken"]]),
    savanne: E6([["wasserloch", "Wasserloch"], ["akazie", "Schattenbaum"], ["termiten", "Termitenhügel"], ["sandbad", "Sandbad"], ["futterkorb", "Hoher Futterkorb"], ["felsen", "Sonnenfelsen"]]),
    polar: E6([["eisberg", "Eisberg"], ["rutsche", "Eisrutsche"], ["tauchbecken", "Tauchbecken"], ["schneehoehle", "Schneehöhle"], ["schollen", "Eisschollen"], ["fischkiste", "Fischkiste"]]),
    aquarium: E6([["korallen", "Korallen"], ["wrack", "Schiffswrack"], ["truhe", "Schatztruhe"], ["seegras", "Seegras"], ["riff", "Felsenhöhle"], ["blasen", "Luftblasen"]]),
    terrarium: E6([["lampe", "Wärmelampe"], ["ast", "Kletterast"], ["schale", "Wasserschale"], ["duene", "Sanddüne"], ["kaktus", "Kaktus"], ["versteck", "Versteck"]])
  };
  const G = window.HofDaten.GEBAEUDE, neu = (id, name, lv, w, h, kosten, geh) => ({ id, name, lv, w, h, kosten, aussehen: { form: "gehege", geh }, macht: `Hier wohnen bis zu ${GEHEGE[geh].platz} Tiere`, geh });
  G.push(neu("waldgehege", "Waldgehege", 3, 4, 4, { holz: 30, stein: 10 }, "wald"), neu("berggehege", "Berggehege", 6, 4, 4, { stein: 40, holz: 10 }, "berg"),
    neu("affenwald", "Dschungel", 8, 4, 4, { holz: 40, bretter: 6 }, "dschungel"), neu("savanne", "Savanne", 12, 4, 4, { holz: 40, stein: 30, weizen: 20 }, "savanne"),
    neu("polarwelt", "Polarwelt", 18, 4, 4, { stein: 70, bretter: 30 }, "polar"), neu("aquarium", "Aquarium", 22, 4, 3, { stein: 60, bretter: 40 }, "aquarium"), neu("terrarium", "Terrarium", 24, 3, 2, { stein: 40, bretter: 30 }, "terrarium"));
  G.sort((a, b) => a.lv - b.lv);
  Object.assign(window.HofDaten, { TIERARTEN, GEHEGE, EINRICHTUNG });
})();
