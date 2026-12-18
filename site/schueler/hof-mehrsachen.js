/* Klassenhof · 200 weitere Sachen (Pipo 17.12.: «mache noch 200 Dinge mehr, also Gebäude, Tiere, Gehege usw.»)
   Wird nach hof-daten.js geladen und ergänzt window.HofDaten. Zeichnungen: hof.js (Gebäude aus Bausteinen, Tiere aus Vorlagen, Deko-Familien). */
(function(){
  "use strict";
  const H = window.HofDaten; if (!H || !H.TIERARTEN) return;
  /* ---------- Waren aus den besonderen Orten ---------- */
  Object.assign(H.SACHEN, { erz: { name: "Erz", f: "#c87a4a" }, apfel: { name: "Äpfel", f: "#d83a2e" }, pilze: { name: "Pilze", f: "#c89a5a" }, schilf: { name: "Schilf", f: "#c8b070" }, lehm: { name: "Lehm", f: "#b8784a" }, federn: { name: "Federn", f: "#f4f0e8" } });
  /* ---------- 2 neue Gehege ---------- */
  Object.assign(H.GEHEGE, { voliere: { name: "Vogelhaus", platz: 8 }, nachthaus: { name: "Nachttierhaus", platz: 6 } });
  const KO = [{ holz: 14 }, { holz: 12, stein: 8 }, { stein: 18 }, { holz: 18, bretter: 6 }, { stein: 14, holz: 10 }, { bretter: 10, holz: 12 }];
  const E6 = l => l.map(([id, name], i) => ({ id, name, kosten: KO[i] }));
  H.EINRICHTUNG.voliere = E6([["sitzstange", "Sitzstangen"], ["nistkasten", "Nistkasten"], ["vogelbad", "Vogelbad"], ["kletterbaum", "Kletterbaum"], ["futterhaus", "Futterhäuschen"], ["schaukel", "Vogelschaukel"]]);
  H.EINRICHTUNG.nachthaus = E6([["mondlampe", "Mondlampe"], ["hoehle", "Schlafhöhle"], ["ast", "Kletterast"], ["laubhaufen", "Laubhaufen"], ["schale", "Wasserschale"], ["versteck", "Versteck"]]);
  const gehege = (id, name, lv, w, h, kosten, geh) => ({ id, name, lv, w, h, kosten, aussehen: { form: "gehege", geh }, macht: `Hier wohnen bis zu ${H.GEHEGE[geh].platz} Tiere`, geh });
  H.GEBAEUDE.push(gehege("vogelhaus", "Vogelhaus", 10, 4, 4, { holz: 40, bretter: 12 }, "voliere"), gehege("nachttierhaus", "Nachttierhaus", 28, 4, 3, { stein: 60, bretter: 40 }, "nachthaus"));

  /* ---------- 66 neue Tiere ---------- */
  const T = (id, name, geh, v, lv, futter, f, m, h) => ({ id, name, geh, v, lv, futter, f, m, h });
  H.TIERARTEN.push(
    /* Vogelhaus */
    T("pfau", "Pfau", "voliere", "vogel", 10, "weizen", { B: "#2e5ab0", L: "#4a9ad8", D: "#3a5a2a", N: "#e0c040", T: "#2e8a5a", P: "#e0c040" }, "flecken"),
    T("fasan", "Fasan", "voliere", "vogel", 10, "weizen", { B: "#b8602a", L: "#d8904a", D: "#2e5a3a", N: "#e0c040", T: "#8a4a22" }),
    T("kakadu", "Kakadu", "voliere", "vogel", 11, "sonnenblume", { B: "#f8f8f0", L: "#ffffff", D: "#8a8a8a", N: "#3a3a3a", T: "#f0e080" }),
    T("ara", "Ara", "voliere", "vogel", 12, "melone", { B: "#d8302a", L: "#f0c030", D: "#2e5ab0", N: "#f0f0e0", T: "#2e5ab0" }),
    T("wellensittich", "Wellensittich", "voliere", "vogel", 10, "weizen", { B: "#6ac04a", L: "#f0e060", D: "#2a3a22", N: "#e0a070", T: "#3a6ab0", P: "#2a3a22" }, "streifen"),
    T("kolibri", "Kolibri", "voliere", "vogel", 14, "honig", { B: "#2e9a6a", L: "#a8e8c0", D: "#1e4a3a", N: "#2a2a2a", T: "#8a3ab0" }),
    T("eisvogel", "Eisvogel", "voliere", "vogel", 13, "fisch", { B: "#2a8ad8", L: "#e88a30", D: "#1e4a8a", N: "#2a2a2a", T: "#2a8ad8" }),
    T("rabe", "Kolkrabe", "voliere", "vogel", 11, "eier", { B: "#2a2a34", L: "#4a4a5a", D: "#1a1a22", N: "#3a3a44", T: "#2a2a34" }),
    T("storch", "Weissstorch", "voliere", "stelz", 15, "fisch", { B: "#f8f8f0", L: "#ffffff", D: "#e04a2a", N: "#e04a2a", T: "#2a2a2a" }),
    T("kranich", "Kranich", "voliere", "stelz", 17, "mais", { B: "#9a9aa8", L: "#c8c8d0", D: "#3a3a44", N: "#3a3a44", T: "#5a5a64" }),
    T("graureiher", "Graureiher", "voliere", "stelz", 16, "fisch", { B: "#8a96a4", L: "#d0d8e0", D: "#3a4250", N: "#e0c040", T: "#5a6470" }),
    T("pelikan", "Pelikan", "voliere", "stelz", 19, "fisch", { B: "#f4f0e8", L: "#ffffff", D: "#d8a040", N: "#f0b040", T: "#8a8a8a" }),
    /* Nachttierhaus */
    T("fledermaus", "Fledermaus", "nachthaus", "vogel", 28, "heidelbeere", { B: "#4a3a3a", L: "#6a5a5a", D: "#2a1e1e", N: "#d08a8a", T: "#3a2a2a" }),
    T("fennek", "Fennek", "nachthaus", "klein", 28, "eier", { B: "#e8c898", L: "#f8ecd0", D: "#a87a4a", N: "#3a2a22", T: "#e8c898" }),
    T("springmaus", "Wüstenspringmaus", "nachthaus", "nager", 29, "weizen", { B: "#d8b888", L: "#f8ecd0", D: "#8a6a4a", N: "#e0a0a0", T: "#3a2a22" }),
    T("stachelschwein", "Stachelschwein", "nachthaus", "nager", 30, "kartoffel", { B: "#4a3a32", L: "#e8e0d0", D: "#2a1e18", N: "#2a1e18", T: "#e8e0d0", P: "#f8f0e0" }, "streifen"),
    T("guerteltier", "Gürteltier", "nachthaus", "schild", 31, "eier", { B: "#a8907a", L: "#c8b49c", D: "#6a5a4a", N: "#a8907a", P: "#8a745e" }),
    T("plumplori", "Plumplori", "nachthaus", "affe", 32, "melone", { B: "#c8a888", L: "#f0dcc0", D: "#6a4a32", N: "#4a3020", T: "#c8a888" }),
    T("koboldmaki", "Koboldmaki", "nachthaus", "affe", 33, "heidelbeere", { B: "#a8805a", L: "#d8b890", D: "#5a3a22", N: "#3a2a1a", T: "#a8805a" }),
    T("erdferkel", "Erdferkel", "nachthaus", "klein", 34, "eier", { B: "#c8a8a0", L: "#e8d0c8", D: "#8a6a62", N: "#e8b0b0", T: "#c8a8a0" }),
    T("kiwi", "Kiwi", "nachthaus", "vogel", 35, "heidelbeere", { B: "#8a6a42", L: "#a8885a", D: "#4a3a22", N: "#e0d0a0", T: "#8a6a42" }),
    T("schuppentier", "Schuppentier", "nachthaus", "reptil", 36, "eier", { B: "#a88a5a", L: "#c8aa78", D: "#6a5232", N: "#a88a5a", P: "#7a603a" }, "streifen"),
    /* Weide */
    T("kaninchen", "Kaninchen", "weide", "nager", 5, "ruebli", { B: "#e8e0d8", L: "#ffffff", D: "#8a7a6a", N: "#e8a0a0", T: "#ffffff" }),
    T("zwergziege", "Zwergziege", "weide", "klein", 6, "salat", { B: "#3a3a3a", L: "#f0e8e0", D: "#2a2a2a", N: "#c8a898", T: "#3a3a3a", H: "#b8a888" }, 0, 1),
    T("wollschwein", "Wollschwein", "weide", "klein", 7, "kartoffel", { B: "#c8a070", L: "#e0c090", D: "#5a3a22", N: "#e8a0a0", T: "#c8a070" }),
    T("maultier", "Maultier", "weide", "gross", 9, "ruebli", { B: "#6a4a32", L: "#a8805a", D: "#3a2a1a", N: "#c8a888", T: "#3a2a1a" }),
    T("perlhuhn", "Perlhuhn", "weide", "vogel", 8, "weizen", { B: "#4a4a5a", L: "#8a8a9a", D: "#2a2a3a", N: "#e04a3a", T: "#4a4a5a", P: "#f8f8f8" }, "flecken"),
    T("wachtel", "Wachtel", "weide", "vogel", 6, "weizen", { B: "#a8805a", L: "#d8c0a0", D: "#5a3a22", N: "#5a3a22", T: "#a8805a", P: "#5a3a22" }, "streifen"),
    /* Waldgehege */
    T("elch", "Elch", "wald", "gross", 16, "kohl", { B: "#5a3a22", L: "#8a6a4a", D: "#2a1a12", N: "#4a3020", T: "#5a3a22", H: "#c8b088" }, 0, 1),
    T("wisent", "Wisent", "wald", "baer", 18, "kohl", { B: "#4a3020", L: "#6a4a32", D: "#2a1a10", N: "#3a2a1a", H: "#d8d0c0" }, 0, 1),
    T("siebenschlaefer", "Siebenschläfer", "wald", "nager", 9, "heidelbeere", { B: "#a8a0a0", L: "#e8e0e0", D: "#5a5252", N: "#e0a0a0", T: "#a8a0a0" }),
    T("hermelin", "Hermelin", "wald", "nager", 11, "eier", { B: "#f8f8f8", L: "#ffffff", D: "#2a2a2a", N: "#2a2a2a", T: "#2a2a2a" }),
    T("auerhahn", "Auerhahn", "wald", "vogel", 13, "heidelbeere", { B: "#2a3a3a", L: "#4a6a5a", D: "#1a2222", N: "#e0d0a0", T: "#2a3a3a", P: "#d83a2e" }),
    T("feuersalamander", "Feuersalamander", "wald", "reptil", 12, "salat", { B: "#2a2a2a", L: "#3a3a3a", D: "#1a1a1a", N: "#2a2a2a", P: "#f8c820" }, "flecken"),
    T("ringelnatter", "Ringelnatter", "wald", "schlange", 14, "eier", { B: "#5a6a4a", L: "#a8b090", D: "#2a3222", N: "#5a6a4a", P: "#f0e060" }, "flecken"),
    /* Berggehege */
    T("schneeziege", "Schneeziege", "berg", "gross", 15, "kraeuter", { B: "#f8f8f0", L: "#ffffff", D: "#c8c8c0", N: "#2a2a2a", H: "#2a2a2a" }, 0, 1),
    T("takin", "Takin", "berg", "gross", 21, "kohl", { B: "#d8b060", L: "#f0d090", D: "#5a4a2a", N: "#2a2a2a", H: "#3a3a3a" }, 0, 1),
    T("schneehuhn", "Alpenschneehuhn", "berg", "vogel", 14, "heidelbeere", { B: "#f4f4f0", L: "#ffffff", D: "#c8c0b0", N: "#2a2a2a", T: "#2a2a2a" }),
    T("pika", "Pfeifhase", "berg", "nager", 13, "kraeuter", { B: "#a8907a", L: "#d8c8b0", D: "#5a4a3a", N: "#e0a0a0", T: "#a8907a" }),
    T("mufflon", "Mufflon", "berg", "gross", 17, "kraeuter", { B: "#8a5a32", L: "#f0e0c8", D: "#3a2a1a", N: "#c8b098", H: "#b8a888" }, 0, 1),
    /* Affenwald */
    T("gibbon", "Gibbon", "dschungel", "affe", 14, "melone", { B: "#3a2a22", L: "#e8d8c0", D: "#1e1610", N: "#2a1e18", T: "#3a2a22" }),
    T("mandrill", "Mandrill", "dschungel", "affe", 19, "melone", { B: "#6a6a3a", L: "#e04a3a", D: "#3a3a22", N: "#3a6ab0", T: "#6a6a3a" }),
    T("totenkopfaeffchen", "Totenkopfäffchen", "dschungel", "affe", 15, "erdbeere", { B: "#e8b040", L: "#f8f0e0", D: "#5a4a32", N: "#2a2a2a", T: "#e8b040" }),
    T("bonobo", "Bonobo", "dschungel", "affe", 22, "melone", { B: "#2a2220", L: "#4a3a32", D: "#1a1210", N: "#3a2a22", T: "#2a2220" }),
    T("okapi", "Okapi", "dschungel", "hals", 25, "kohl", { B: "#5a2a22", L: "#f8f0e0", D: "#2a1210", N: "#3a2a22", P: "#f8f0e0" }, "streifen"),
    T("nasenbaer", "Nasenbär", "dschungel", "klein", 16, "erdbeere", { B: "#a8784a", L: "#e0c098", D: "#4a3220", N: "#2a1e18", T: "#a8784a", P: "#4a3220" }, "ring"),
    /* Savanne */
    T("dromedar", "Dromedar", "savanne", "gross", 14, "mais", { B: "#d8b078", L: "#f0d0a0", D: "#8a6a42", N: "#a8885a", T: "#8a6a42" }),
    T("kudu", "Kudu", "savanne", "gross", 18, "mais", { B: "#a8805a", L: "#d8c0a0", D: "#5a4030", N: "#f8f0e0", H: "#6a5a4a", P: "#f8f0e0" }, "streifen", 1),
    T("bueffel", "Kaffernbüffel", "savanne", "baer", 20, "mais", { B: "#3a3232", L: "#5a5050", D: "#1e1a1a", N: "#2a2222", H: "#4a4242" }, 0, 1),
    T("wildhund", "Afrikanischer Wildhund", "savanne", "klein", 22, "eier", { B: "#8a6a3a", L: "#e0c890", D: "#2a2218", N: "#2a2218", T: "#f8f0e0", P: "#2a2218" }, "flecken"),
    T("serval", "Serval", "savanne", "raubkatze", 23, "eier", { B: "#e0b060", L: "#f8e8c0", D: "#6a4a22", N: "#3a2a1a", T: "#e0b060", P: "#2a1e12" }, "flecken"),
    T("karakal", "Karakal", "savanne", "raubkatze", 24, "eier", { B: "#c8905a", L: "#f0d8b8", D: "#5a3a22", N: "#3a2a1a", T: "#c8905a" }),
    /* Polarwelt */
    T("narwal", "Narwal", "polar", "flosse", 30, "fisch", { B: "#8a9aa8", L: "#e0e8ee", D: "#4a5a68", N: "#f8f8f0", P: "#4a5a68" }, "flecken"),
    T("beluga", "Beluga", "polar", "flosse", 29, "fisch", { B: "#f0f4f8", L: "#ffffff", D: "#b8c8d4", N: "#f0f4f8" }),
    T("moschusochse", "Moschusochse", "polar", "baer", 26, "kohl", { B: "#3a2a22", L: "#6a5442", D: "#1e1610", N: "#2a1e18", H: "#d8c8a8" }, 0, 1),
    T("papageitaucher", "Papageitaucher", "polar", "pinguin", 24, "fisch", { B: "#2a2a2a", L: "#f8f8f8", D: "#e88a30", N: "#e88a30" }),
    /* Aquarium */
    T("doktorfisch", "Doktorfisch", "aquarium", "fisch", 23, "salat", { B: "#2e5ad8", L: "#4a8ae8", D: "#1e2a6a", N: "#2e5ad8", T: "#f0d030", P: "#1e2a6a" }, "streifen"),
    T("kofferfisch", "Kofferfisch", "aquarium", "fisch", 25, "salat", { B: "#f0d030", L: "#f8e880", D: "#a88a20", N: "#f0d030", P: "#2a2a2a" }, "flecken"),
    T("tintenfisch", "Tintenfisch", "aquarium", "fisch", 27, "fisch", { B: "#d86a5a", L: "#f0a898", D: "#8a3a32", N: "#d86a5a", P: "#f0c0b0" }, "flecken"),
    T("muraene", "Muräne", "aquarium", "schlange", 29, "fisch", { B: "#6a8a3a", L: "#a8c070", D: "#3a4a22", N: "#6a8a3a", P: "#e0d060" }, "flecken"),
    T("mondfisch", "Mondfisch", "aquarium", "flosse", 31, "salat", { B: "#a8b0b8", L: "#d8e0e8", D: "#6a7078", N: "#a8b0b8" }),
    T("hammerhai", "Hammerhai", "aquarium", "flosse", 33, "fisch", { B: "#7a8a98", L: "#e8ecf0", D: "#3a4a58", N: "#7a8a98" }),
    /* Terrarium */
    T("bartagame", "Bartagame", "terrarium", "reptil", 25, "salat", { B: "#d8b070", L: "#f0d8a0", D: "#8a6a3a", N: "#d8b070", P: "#a8804a" }, "streifen"),
    T("kornnatter", "Kornnatter", "terrarium", "schlange", 26, "eier", { B: "#e0703a", L: "#f8c090", D: "#8a3a1e", N: "#e0703a", P: "#a8301e" }, "flecken"),
    T("pfeilgiftfrosch", "Pfeilgiftfrosch", "terrarium", "reptil", 27, "heidelbeere", { B: "#2a8ad8", L: "#6ab8f0", D: "#1a2a4a", N: "#2a8ad8", P: "#1a1a2a" }, "flecken"),
    T("waran", "Waran", "terrarium", "reptil", 32, "eier", { B: "#5a5a3a", L: "#8a8a5a", D: "#2a2a1a", N: "#5a5a3a", P: "#c8c088" }, "flecken"),
    /* Pipo 18.12.: «ich will auch noch Axolotl und Schildkröten als Tiere», «Koala auch noch» */
    T("koala", "Koala", "dschungel", "baer", 11, "kraeuter", { B: "#9a9aa4", L: "#e8e8ec", D: "#3a3a42", N: "#2a2a2e", P: "#5a5a62" }),
    T("axolotl_gold", "Gold-Axolotl", "aquarium", "reptil", 22, "salat", { B: "#f0c050", L: "#f8e098", D: "#c08a20", N: "#f0c050", P: "#e87a5a" }),
    T("axolotl_wild", "Wildfarben-Axolotl", "aquarium", "reptil", 23, "salat", { B: "#6a6a4a", L: "#9a9a72", D: "#3a3a2a", N: "#6a6a4a", P: "#c86a7a" }, "flecken"),
    T("axolotl_weiss", "Weisser Axolotl", "terrarium", "reptil", 24, "salat", { B: "#f8f4ee", L: "#ffffff", D: "#d8c8c0", N: "#f8f4ee", P: "#f07890" }),
    T("landschildkroete", "Landschildkröte", "wald", "schild", 4, "salat", { B: "#b89a4a", L: "#e0c878", D: "#5a4a22", N: "#8a8a5a", P: "#e8d088" }),
    T("sumpfschildkroete", "Sumpfschildkröte", "aquarium", "schild", 22, "salat", { B: "#3a4a3a", L: "#e8d048", D: "#1e2a1e", N: "#4a5a3a", P: "#e8d048" }, "flecken"),
    T("riesenschildkroete", "Riesenschildkröte", "savanne", "schild", 14, "salat", { B: "#6a5a4a", L: "#9a8a72", D: "#3a2e22", N: "#6a6252", P: "#8a7a62" }),
    T("schnappschildkroete", "Schnappschildkröte", "terrarium", "schild", 27, "fisch", { B: "#4a4a32", L: "#7a7a52", D: "#22221a", N: "#5a5a3a", P: "#3a3a2a" })
  );

  /* ---------- 40 neue Gebäude (jedes 10 Stufen) ---------- */
  const G = (id, name, lv, w, h, kosten, aussehen, macht) => ({ id, name, lv, w, h, kosten, aussehen, macht });
  H.GEBAEUDE.push(
    G("geraeteschuppen", "Geräteschuppen", 2, 2, 2, { holz: 16 }, { wand: "holz", dach: "gruen", schild: "werkzeug" }, "Werkzeuge für alle"),
    G("hundehuette", "Hundehütte", 3, 2, 2, { holz: 14, stein: 4 }, { wand: "rot", dach: "braun", schild: "pfote" }, "Der Dorfhund passt auf"),
    G("kaninchenstall", "Kaninchenstall", 5, 2, 2, { holz: 18, ruebli: 6 }, { wand: "holz", dach: "rot" }, "Kaninchen fühlen sich wohl"),
    G("taubenschlag", "Taubenschlag", 6, 2, 2, { holz: 20, weizen: 8 }, { wand: "weiss", dach: "blau", glocke: 1 }, "Tauben bringen Briefe"),
    G("gemuesestand", "Gemüsestand", 7, 2, 2, { holz: 22, ruebli: 10 }, { wand: "creme", dach: "gruen", markise: 1, schild: "apfel" }, "Mehr Taler auf dem Markt"),
    G("blumenladen", "Blumenladen", 8, 2, 2, { holz: 22, sonnenblume: 4 }, { wand: "rosa", dach: "gruen", markise: 1, schild: "blume" }, "Blumen machen das Dorf schöner"),
    G("velowerkstatt", "Velowerkstatt", 9, 2, 2, { holz: 24, stein: 16 }, { wand: "blau", dach: "grau", schild: "werkzeug" }, "Repariert Velos"),
    G("fischerhuette", "Fischerhütte", 10, 2, 2, { holz: 26, fisch: 6 }, { wand: "holz", dach: "blau", schild: "fisch" }, "Mehr Fische beim Angeln"),
    G("eierhof", "Eierhof", 11, 3, 2, { holz: 30, eier: 10 }, { wand: "gelb", dach: "rot", tor: 1 }, "Mehr Eier"),
    G("molkerei", "Molkerei", 12, 3, 2, { stein: 30, milch: 12 }, { wand: "weiss", dach: "blau", kamin: 1, schild: "kaese" }, "Milch wird zu Butter"),
    G("tierarzt", "Tierarztpraxis", 13, 3, 2, { stein: 34, bretter: 12 }, { wand: "weiss", dach: "rot", schild: "herz" }, "Tiere werden schneller glücklich"),
    G("musikschule", "Musikschule", 14, 3, 2, { bretter: 30, stein: 24 }, { wand: "lila", dach: "dunkel", schild: "note" }, "Musik im ganzen Dorf"),
    G("buecherei", "Kinderbücherei", 15, 2, 2, { bretter: 24, stein: 20 }, { wand: "gelb", dach: "blau", schild: "buch" }, "Geschichten für alle"),
    G("kiosk", "Kiosk", 15, 2, 2, { bretter: 18, honig: 4 }, { wand: "rot", dach: "weiss", markise: 1, schild: "glace" }, "Glace und Zeitungen"),
    G("feuerwehr", "Feuerwehrhaus", 16, 3, 2, { stein: 50, bretter: 20 }, { wand: "rot", dach: "grau", tor: 1, glocke: 1 }, "Das Dorf ist sicher"),
    G("post", "Dorfpost", 17, 2, 2, { stein: 36, bretter: 16 }, { wand: "gelb", dach: "braun", schild: "brief" }, "Pakete für Bestellungen"),
    G("sennerei", "Sennerei", 18, 3, 2, { holz: 50, milch: 20 }, { wand: "holz", dach: "grau", kamin: 1, schild: "kaese" }, "Feiner Bergkäse"),
    G("obstpresse", "Mosterei", 19, 2, 2, { holz: 40, erdbeere: 12 }, { wand: "creme", dach: "rot", schild: "apfel" }, "Macht Saft aus Früchten"),
    G("turnhalle", "Turnhalle", 20, 4, 3, { stein: 70, bretter: 40 }, { wand: "blau", dach: "grau", uhr: 1 }, "Alle bleiben fit"),
    G("schwimmbad", "Schwimmbad", 21, 4, 3, { stein: 80, bretter: 30 }, { wand: "weiss", dach: "blau", fahne: 1 }, "Abkühlung im Sommer"),
    G("kinderhaus", "Kinderhaus", 22, 3, 3, { bretter: 50, wolle: 12 }, { wand: "rosa", dach: "rot", schild: "herz" }, "Die Kleinsten spielen hier"),
    G("schreibstube", "Schreibstube", 23, 2, 2, { bretter: 30, stein: 30 }, { wand: "creme", dach: "dunkel", schild: "buch" }, "Mehr Punkte für Deutsch"),
    G("rechenturm", "Rechenhaus", 24, 2, 3, { stein: 50, bretter: 30 }, { wand: "stein", dach: "blau", uhr: 1 }, "Mehr Punkte für Mathe"),
    G("theater", "Dorftheater", 26, 4, 3, { bretter: 80, wolle: 20 }, { wand: "rot", dach: "dunkel", saeulen: 1, fahne: 1 }, "Die Klasse spielt Theater"),
    G("kino", "Freiluftkino", 27, 3, 2, { bretter: 60, stein: 40 }, { wand: "dunkel", dach: "rot", schild: "stern" }, "Filmabend für alle"),
    G("hotel", "Hotel Sonnweid", 29, 4, 4, { stein: 120, bretter: 80 }, { wand: "creme", dach: "rot", uhr: 1, fahne: 1 }, "Gäste besuchen den Tierpark"),
    G("forschung", "Tierforschung", 31, 3, 3, { stein: 90, bretter: 50 }, { wand: "weiss", dach: "grau", schild: "pfote" }, "Lernt alles über die Tiere"),
    G("gaertnerei", "Gärtnerei", 32, 3, 2, { holz: 60, lavendel: 12 }, { form: "glas" }, "Seltene Blumen"),
    G("pizzeria", "Pizzeria", 33, 2, 2, { stein: 60, tomate: 20, pilze: 10 }, { wand: "creme", dach: "rot", kamin: 1, schild: "stern" }, "Pizza für die Klasse"),
    G("konditorei", "Konditorei", 34, 2, 2, { stein: 50, honig: 14, erdbeere: 14 }, { wand: "rosa", dach: "weiss", markise: 1, schild: "brot" }, "Kuchen und Torten"),
    G("bergbahn", "Bergbahn-Station", 37, 3, 2, { stein: 120, bretter: 60 }, { wand: "stein", dach: "rot", uhr: 1 }, "Fährt zum Gipfel"),
    G("wetterstation", "Wetterstation", 38, 2, 3, { stein: 90, bretter: 40 }, { form: "turm" }, "Sagt das Wetter voraus"),
    G("leuchtturm", "Leuchtturm", 39, 2, 4, { stein: 140, bretter: 40 }, { form: "turm" }, "Leuchtet über den See"),
    G("planetarium", "Planetarium", 41, 3, 3, { stein: 140, bretter: 80, lavendel: 20 }, { form: "sternwarte" }, "Sterne auch am Tag"),
    G("zirkus", "Zirkuszelt", 42, 4, 3, { wolle: 50, bretter: 80 }, { wand: "rot", dach: "gelb", fahne: 1, markise: 1 }, "Manege frei!"),
    G("stadion", "Sportplatz", 44, 4, 3, { stein: 160, bretter: 90 }, { wand: "gruen", dach: "grau", fahne: 1 }, "Klassenmeisterschaft"),
    G("schatzhaus", "Schatzkammer", 47, 3, 3, { stein: 200, honig: 30 }, { wand: "stein", dach: "gelb", saeulen: 1, schild: "stern" }, "Hier liegen die Funde"),
    G("glaspalast", "Glaspalast", 50, 4, 3, { stein: 220, bretter: 140 }, { form: "glas" }, "Ein Garten unter Glas"),
    G("rathausturm", "Uhrturm", 53, 2, 4, { stein: 240, bretter: 120 }, { form: "turm" }, "Die Uhr fürs ganze Dorf"),
    G("toepferei", "Töpferei", 12, 2, 2, { holz: 30, lehm: 20 }, { wand: "creme", dach: "rot", kamin: 1, schild: "krug" }, "Macht Töpfe und Ziegel aus Lehm"),
    G("korbflechterei", "Korbflechterei", 20, 2, 2, { holz: 30, schilf: 30 }, { wand: "holz", dach: "gelb", schild: "werkzeug" }, "Flicht Körbe aus Schilf"),
    G("erzschmelze", "Erzschmelze", 52, 3, 2, { stein: 200, erz: 60 }, { wand: "stein", dach: "dunkel", kamin: 1 }, "Macht Eisen aus Erz"),
    G("apfelpresse", "Apfelpresse", 15, 2, 2, { holz: 40, apfel: 30 }, { wand: "holz", dach: "rot", schild: "apfel" }, "Süssmost für das ganze Dorf"),
    G("vogelwarte", "Vogelwarte", 21, 2, 3, { holz: 60, federn: 10 }, { form: "turm" }, "Hier zählt die Klasse die Vögel"),
        G("sonnenpalast", "Sonnenpalast", 58, 4, 4, { stein: 400, bretter: 260, honig: 60 }, { form: "burg" }, "Das allerletzte Ziel")
  );
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);

  /* ---------- 80 neue Deko-Sachen (Familien, Zeichnung in hof.js) ---------- */
  const D = (id, name, lv, kosten) => ({ id, name, lv, kosten, w: 1, h: 1 });
  const DK = [];
  const STATUEN = [["kuh", "Kuh"], ["schaf", "Schaf"], ["pferd", "Pferd"], ["hund", "Hund"], ["katze", "Katze"], ["hase", "Hase"], ["fuchs", "Fuchs"], ["igel", "Igel"], ["eichhorn", "Eichhörnchen"], ["steinbock", "Steinbock"],
    ["murmeltier", "Murmeltier"], ["schneeleopard", "Schneeleopard"], ["katta", "Katta"], ["loewe", "Löwe"], ["elefant", "Elefant"], ["giraffe", "Giraffe"], ["pinguin", "Pinguin"], ["eisbaer", "Eisbär"], ["rotpanda", "Roter Panda"], ["biber", "Biber"]];
  STATUEN.forEach(([art, n], i) => DK.push(D("st_" + art, `Statue ${n}`, 10 + i * 2, { stein: 14 + i * 2 })));
  [["schneeleopard", "Schneeleopard"], ["katta", "Katta"], ["steinbock", "Steinbock"], ["loewe", "Löwe"], ["pinguin", "Pinguin"]].forEach(([art, n], i) => DK.push(D("gs_" + art, `Goldene Statue ${n}`, 40 + i * 4, { stein: 60, honig: 10 + i * 4 })));
  ["Rot", "Gelb", "Blau", "Lila", "Weiss", "Bunt"].forEach((n, i) => DK.push(D("bl_" + i, `Blumenbeet ${n}`, 2 + i * 2, { holz: 2, weizen: 2 + i })));
  ["Rot", "Blau", "Grün", "Gelb", "Lila", "Schachbrett"].forEach((n, i) => DK.push(D("fa_" + i, `Fahne ${n}`, 12 + i * 3, { wolle: 4 + i, holz: 4 })));
  [["laub", 1, "Eiche"], ["laub", 2, "Birke"], ["laub", 3, "Buche"], ["laub", 4, "Blütenbaum"], ["laub", 0, "Linde"], ["tanne", 0, "Tanne"], ["tanne", 1, "Föhre"], ["tanne", 3, "Lärche"]].forEach(([a, v, n], i) => DK.push(D(`ba_${a}_${v}`, n, 3 + i * 3, { holz: 6 + i })));
  ["Strauch", "Blühender Busch", "Beerenbusch", "Farn", "Hecke", "Rosenstrauch"].forEach((n, i) => DK.push(D("bu_" + i, n, 2 + i * 2, { holz: 3 + i })));
  ["Gold", "Rot", "Blau", "Grün", "Silber"].forEach((n, i) => DK.push(D("la_" + i, `Laterne ${n}`, 6 + i * 4, { stein: 6 + i * 2, holz: 2 })));
  ["Rot", "Gelb", "Blau", "Lila", "Weiss", "Kräuter"].forEach((n, i) => DK.push(D("to_" + i, `Blumentopf ${n}`, 4 + i * 3, { stein: 3 + i })));
  ["Heckenkugel", "Heckenkegel", "Heckenwürfel", "Heckenspirale"].forEach((n, i) => DK.push(D("he_" + i, n, 18 + i * 6, { holz: 10 + i * 4 })));
  [["briefkasten", "Briefkasten", 3], ["velo", "Velo", 5], ["vogeltraenke", "Vogeltränke", 6], ["picknick", "Picknicktisch", 7], ["sandkasten", "Sandkasten", 8], ["rutsche", "Rutschbahn", 10],
    ["wippe", "Wippe", 11], ["gartenzwerg", "Gartenzwerg", 12], ["windrad", "Windrad", 14], ["insektenhotel", "Insektenhotel", 15], ["hochbeet", "Hochbeet", 16], ["milchkanne", "Milchkannen", 17],
    ["fass", "Holzfass", 19], ["bienenstock", "Bienenkorb", 21]].forEach(([id, n, lv]) => DK.push(D(id, n, lv, { holz: 4 + lv, stein: Math.round(lv / 2) })));
  H.DEKO.push(...DK); H.DEKO.sort((a, b) => a.lv - b.lv);
  H.MEHR_ANZAHL = 2 + 12 + 66 + 45 + DK.length;
})();
