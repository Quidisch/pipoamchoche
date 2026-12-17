/* Klassenhof Sonnenbühl: Spieldaten (Pipo 17.12.2026: gemeinsames Klassen-Bauernhofspiel, «sehr viele Levels und sehr viel zum Bauen»).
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
    eier: { name: "Eier", f: "#f8f0dc" }, milch: { name: "Milch", f: "#ffffff" }, wolle: { name: "Wolle", f: "#e8e0d0" }, honig: { name: "Honig", f: "#f0a820" },
    mehl: { name: "Mehl", f: "#f0ead8" }, brot: { name: "Brot", f: "#c8853a" }, kaese: { name: "Käse", f: "#f8d050" }, bretter: { name: "Bretter", f: "#c8955a" }
  };
  /* Pflanzen: lv = ab Dorf-Level, min = Minuten pro Wachstumsstufe (3 Stufen), ertrag pro Feld */
  const PFLANZEN = [
    { id: "weizen", lv: 1, min: 2, ertrag: 3 }, { id: "ruebli", lv: 1, min: 3, ertrag: 3 }, { id: "kartoffel", lv: 2, min: 4, ertrag: 3 },
    { id: "salat", lv: 3, min: 3, ertrag: 2 }, { id: "mais", lv: 4, min: 5, ertrag: 3 }, { id: "erdbeere", lv: 6, min: 6, ertrag: 3 },
    { id: "tomate", lv: 8, min: 6, ertrag: 3 }, { id: "sonnenblume", lv: 10, min: 7, ertrag: 2 }, { id: "kuerbis", lv: 12, min: 9, ertrag: 2 },
    { id: "kohl", lv: 14, min: 8, ertrag: 3 }, { id: "lavendel", lv: 17, min: 10, ertrag: 2 }, { id: "heidelbeere", lv: 20, min: 10, ertrag: 3 },
    { id: "raps", lv: 24, min: 12, ertrag: 3 }, { id: "kraeuter", lv: 28, min: 12, ertrag: 3 }, { id: "melone", lv: 33, min: 15, ertrag: 2 }
  ];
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
    G("kapelle", "Kapelle", 20, 2, 3, { stein: 80, bretter: 20 }, { form: "kapelle" }, "Glocke ruft alle ins Dorf"),
    G("eisdiele", "Glacestand", 21, 2, 2, { milch: 20, erdbeere: 14, honig: 6 }, { wand: "rosa", dach: "weiss", markise: 1 }, "Kinder im Dorf sind fröhlich"),
    G("bahnhof", "Bahnhof", 23, 4, 2, { bretter: 70, stein: 70 }, { wand: "rot", dach: "dunkel", uhr: 1 }, "Ein Zug holt Waren ab"),
    G("museum", "Dorfmuseum", 25, 3, 3, { stein: 90, bretter: 40, wolle: 20 }, { wand: "weiss", dach: "grau", saeulen: 1 }, "Zeigt alles, was ihr gebaut habt"),
    G("turm", "Aussichtsturm", 27, 2, 4, { stein: 100, bretter: 40 }, { form: "turm" }, "Mehr Land wird sichtbar"),
    G("sternwarte", "Sternwarte", 30, 2, 3, { stein: 80, bretter: 50, lavendel: 10 }, { form: "sternwarte" }, "Nachts leuchten Sterne"),
    G("seilbahn", "Seilbahn", 34, 2, 2, { bretter: 90, stein: 90 }, { wand: "stein", dach: "rot", seil: 1 }, "Fährt zur Alp hinauf"),
    G("alphuette", "Alphütte", 36, 2, 2, { holz: 120, kaese: 20 }, { wand: "dunkel", dach: "grau", kamin: 1 }, "Alpkäse"),
    G("rathaus", "Dorfhaus", 40, 4, 3, { stein: 150, bretter: 120, brot: 30 }, { wand: "creme", dach: "rot", uhr: 1, fahne: 1 }, "Das Dorf wird zur Stadt"),
    G("schloss", "Burg Sonnenbühl", 45, 4, 4, { stein: 300, bretter: 200, honig: 40 }, { form: "burg" }, "Das grösste Ziel der Klasse")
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
  const LEVEL = 60;
  const xpFuer = lv => Math.round(30 * Math.pow(lv - 1, 1.55));   /* Punkte, die man für Level lv braucht */
  const levelAus = xp => { let l = 1; while (l < LEVEL && xp >= xpFuer(l + 1)) l++; return l; };
  /* Land: das Dorf wird grösser (Pipo: sehr viel zum Bauen) */
  const ERWEITERUNG = [{ lv: 5, name: "Wiese am Bach" }, { lv: 10, name: "Obstgarten" }, { lv: 15, name: "Hügel" }, { lv: 22, name: "Seeufer" }, { lv: 30, name: "Alp" }, { lv: 40, name: "Burgberg" }];
  window.HofDaten = { SACHEN, PFLANZEN, GEBAEUDE, DEKO, LEVEL, xpFuer, levelAus, ERWEITERUNG };
})();
