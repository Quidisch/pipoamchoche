/* Klassenhof Sonnweid · Tiere 179–306 (Pipo 18.12.2026: «ich will sicher 300 Tiere und dazu auch die richtigen Gebäude»)
   8 neue Gehege mit je 16 Tieren, jedes Tier mit eigenem Pixelbild (Vorlagen in hof.js) und Steckbrief für NMG.
   Eigene Zeichnungen, keine Emojis. Wird nach hof-steckbriefe.js geladen. */
(function(){
  "use strict";
  const H = window.HofDaten; if (!H || !H.TIERARTEN) return;

  /* ---------- 8 neue Gehege ---------- */
  Object.assign(H.GEHEGE, {
    streichel: { name: "Streichelzoo", platz: 8 }, insekten: { name: "Insektenhaus", platz: 8 }, wueste: { name: "Wüstenhaus", platz: 7 }, meer: { name: "Meereswelt", platz: 8 },
    outback: { name: "Outback", platz: 7 }, sumpf: { name: "Sumpfland", platz: 7 }, bambus: { name: "Bambuswald", platz: 7 }, fluss: { name: "Flusslandschaft", platz: 7 }
  });
  const KO = [{ holz: 14 }, { holz: 12, stein: 8 }, { stein: 18 }, { holz: 18, bretter: 6 }, { stein: 14, holz: 10 }, { bretter: 10, holz: 12 }];
  const E6 = l => l.map(([id, name], i) => ({ id, name, kosten: KO[i] }));
  /* Die Einrichtung nutzt vorhandene Zeichnungen (gleiche Id = gleiches Bild) */
  Object.assign(H.EINRICHTUNG, {
    streichel: E6([["heuraufe", "Heuraufe"], ["strohbett", "Strohbett"], ["traenke", "Tränke"], ["unterstand", "Kleiner Stall"], ["buerste", "Bürste zum Striegeln"], ["versteck", "Versteckhäuschen"]]),
    insekten: E6([["ast", "Kletterzweig"], ["laubhaufen", "Laubhaufen"], ["seegras", "Blütenpflanzen"], ["schale", "Honigschale"], ["baumhoehle", "Morscher Stamm"], ["lampe", "Wärmelampe"]]),
    wueste: E6([["duene", "Sanddüne"], ["kaktus", "Kaktus"], ["felsen", "Sonnenfelsen"], ["lampe", "Wärmelampe"], ["wasserloch", "Oase"], ["versteck", "Erdhöhle"]]),
    meer: E6([["korallen", "Korallenriff"], ["seegras", "Seegraswiese"], ["wrack", "Altes Schiffswrack"], ["riff", "Felsenhöhle"], ["truhe", "Schatztruhe"], ["blasen", "Sprudelstein"]]),
    outback: E6([["akazie", "Eukalyptusbaum"], ["termiten", "Termitenhügel"], ["wasserloch", "Wasserstelle"], ["felsen", "Roter Felsen"], ["hoehle", "Erdbau"], ["futterkorb", "Futterkorb"]]),
    sumpf: E6([["teich", "Tümpel"], ["seegras", "Schilfinsel"], ["baumhoehle", "Alter Baumstamm"], ["becken", "Tiefes Wasserloch"], ["lampe", "Sonnenplatz"], ["versteck", "Versteck im Ried"]]),
    bambus: E6([["kletterbaum", "Kletterbaum"], ["haengematte", "Hängematte"], ["becken", "Wasserbecken"], ["hoehle", "Felsenhöhle"], ["haengebruecke", "Hängebrücke"], ["futterkrippe", "Bambuskrippe"]]),
    fluss: E6([["teich", "Ruhige Bucht"], ["wasserfall", "Kleiner Wasserfall"], ["felsen", "Sonnenstein"], ["baumhoehle", "Uferhöhle"], ["seegras", "Wasserpflanzen"], ["kletterfels", "Kiesbank"]])
  });
  /* Pipo 23.12. «hier passen doch andere nicht herein, ein Panda und so»: jedes Tier wohnt im passenden Gehege.
     Darum gibt es diese Gehege schon ab dem Level ihres ersten Tiers. */
  const gehege = (id, name, lv, w, h, kosten, geh) => ({ id, name, lv, w, h, kosten, aussehen: { form: "gehege", geh }, macht: `Hier wohnen bis zu ${H.GEHEGE[geh].platz} Tiere`, geh });
  H.GEBAEUDE.push(
    gehege("streichelzoo", "Streichelzoo", 4, 4, 3, { holz: 25, bretter: 4 }, "streichel"),
    gehege("insektenhaus", "Insektenhaus", 30, 3, 2, { holz: 40, bretter: 30 }, "insekten"),
    gehege("wuestenhaus", "Wüstenhaus", 14, 4, 3, { stein: 40, bretter: 12 }, "wueste"),
    gehege("meereswelt", "Meereswelt", 25, 4, 3, { stein: 80, bretter: 50 }, "meer"),
    gehege("outback", "Outback", 11, 4, 4, { holz: 45, stein: 25 }, "outback"),
    gehege("sumpfland", "Sumpfland", 22, 4, 4, { holz: 60, stein: 50 }, "sumpf"),
    gehege("bambuswald", "Bambuswald", 14, 4, 4, { holz: 50, bretter: 12 }, "bambus"),
    gehege("flusslandschaft", "Flusslandschaft", 20, 4, 4, { stein: 90, holz: 60 }, "fluss"));
  H.GEBAEUDE.sort((a, b) => a.lv - b.lv);

  /* ---------- 128 neue Tiere ----------
     Zeile: id|Name|Gehege|Vorlage|Level|Lieblingsfutter|Farben B,L,D,N,T,P|Muster */
  const L = `
hamster|Goldhamster|streichel|nager|4|weizen|#d8a060,#f8e8d0,#8a5a32,#e8a0a0,#d8a060,|
rennmaus|Rennmaus|streichel|nager|4|sonnenblume|#c8a070,#f0e0c8,#7a5a3a,#e8a0a0,#c8a070,|
chinchilla|Chinchilla|streichel|nager|5|heidelbeere|#a8a8b0,#e8e8ec,#5a5a64,#e0b0b0,#a8a8b0,|
degu|Degu|streichel|nager|5|kraeuter|#8a7258,#c8b090,#4a3a2a,#3a2a22,#5a4a3a,|
frettchen|Frettchen|streichel|klein|6|eier|#e8dcc0,#f8f4e8,#6a5a4a,#e8a0a0,#c8b898,#5a4a3a|flecken
farbmaus|Farbmaus|streichel|nager|4|weizen|#f4f0e8,#ffffff,#b0a8a0,#f0a0b0,#f0c0c8,#a87a5a|flecken
zwerghuhn|Zwerghuhn|streichel|vogel|4|weizen|#c86a2a,#e8a050,#3a2a1a,#e0c040,#2e5a3a,|
seidenhuhn|Seidenhuhn|streichel|vogel|5|mais|#f8f8f0,#ffffff,#c8c0b0,#5a4a5a,#f8f8f0,|
laufente|Laufente|streichel|vogel|5|salat|#d8c8a8,#f0e8d8,#8a7a5a,#e0b040,#a89878,|
zwergesel|Zwergesel|streichel|gross|6|ruebli|#8a8a90,#d8d8dc,#3a3a40,#3a3a40,#5a5a60,|
shetlandpony|Shetlandpony|streichel|klein|6|ruebli|#8a5a32,#c8955a,#3a2418,#3a2418,#2a1a12,#f4ecdc|flecken
minischwein|Minischwein|streichel|klein|5|kartoffel|#f0b8b0,#f8d8d0,#a86a6a,#e08a8a,#f0b8b0,#3a2a2a|flecken
angoraziege|Angoraziege|streichel|klein|7|kraeuter|#f4f0e8,#ffffff,#b0a898,#c89a8a,#f4f0e8,|
kanarienvogel|Kanarienvogel|voliere|vogel|10|sonnenblume|#f8e040,#fff4a0,#c8a020,#e8a040,#f0d030,|
zebrafink|Zebrafink|voliere|vogel|10|weizen|#9a9aa0,#f4ece0,#3a3a40,#e85a2a,#3a3a40,#f8f8f8|streifen
zwergkaninchen|Zwergkaninchen|streichel|nager|4|ruebli|#f4f0e8,#ffffff,#a89888,#f0a0b0,#f4f0e8,#6a5a4a|flecken
marienkaefer|Marienkäfer|insekten|insekt|30|honig|#2a2a2a,#3a3a3a,#1a1a1a,#2a2a2a,,#d8302a|
hirschkaefer|Hirschkäfer|insekten|insekt|30|honig|#5a3a2a,#7a5a3a,#2a1a12,#8a3a22,,#4a2a1a|
nashornkaefer|Nashornkäfer|insekten|insekt|31|kuerbis|#6a3a22,#8a5a3a,#2a1a12,#4a2a1a,,#7a4a2a|
ameise|Blattschneiderameise|insekten|insekt|31|salat|#a84a2a,#c86a3a,#5a2a1a,#3a8a2a,,#b85a32|
honigbiene|Honigbiene|insekten|insekt|30|honig|#3a2a1a,#f0e8d0,#1a1210,#3a2a1a,,#e8b020|streifen
hummel|Hummel|insekten|insekt|30|honig|#2a2a2a,#f8f0d8,#1a1a1a,#2a2a2a,,#f0c030|streifen
gottesanbeterin|Gottesanbeterin|insekten|insekt|33|honig|#6ab84a,#a8e070,#3a7a2a,#4a8a3a,,#5aa83a|
stabschrecke|Stabschrecke|insekten|schlange|32|salat|#8a7a4a,#a8986a,#5a4a2a,#6a5a3a,#7a6a3a,|
wandelndesblatt|Wandelndes Blatt|insekten|insekt|34|salat|#6ab84a,#a8e070,#3a7a2a,#4a8a3a,,#8ad060|flecken
heuschrecke|Grünes Heupferd|insekten|insekt|31|salat|#5ab84a,#a8e070,#2e7a2a,#3a8a2a,,#4aa83a|
tagpfauenauge|Tagpfauenauge|insekten|falter|32|honig|#3a2a22,#f8e0a0,#1a1210,#2a2a2a,,#c83a2a|flecken
zitronenfalter|Zitronenfalter|insekten|falter|30|honig|#8a7a3a,#fff4a0,#5a4a2a,#3a3a2a,,#f8e040|
schwalbenschwanz|Schwalbenschwanz|insekten|falter|33|honig|#2a2a2a,#f8f0a0,#1a1a1a,#2a2a2a,,#f0d860|streifen
monarchfalter|Monarchfalter|insekten|falter|35|honig|#2a2a2a,#f8f8f0,#1a1a1a,#2a2a2a,,#e87a20|streifen
morphofalter|Blauer Morphofalter|insekten|falter|36|melone|#2a2a3a,#a8e0f8,#1a1a2a,#2a2a2a,,#2a8ae8|
vogelspinne|Vogelspinne|terrarium|krebs|36|eier|#4a3a32,#c89a6a,#2a1e18,#2a1e18,,#6a5242|
trampeltier|Trampeltier|wueste|gross|34|kraeuter|#b08a5a,#d8b888,#6a4a2a,#5a3a22,#8a6a42,|
oryx|Arabische Oryx|wueste|gross|35|weizen|#f4ece0,#ffffff,#3a2e22,#3a2e22,#5a4a3a,#3a2e22|streifen
addax|Mendesantilope|wueste|gross|37|weizen|#e8dcc0,#f8f4e8,#8a7a5a,#5a4a3a,#a89878,|
sandkatze|Sandkatze|wueste|raubkatze|36|eier|#e0c898,#f8ecd0,#a8885a,#e8a0a0,#c8a878,#a8885a|streifen
dornschwanzagame|Dornschwanzagame|wueste|reptil|35|salat|#d8b048,#f0d878,#8a6a2a,#a88a3a,#c89a3a,#e87a3a|flecken
skorpion|Kaiserskorpion|wueste|krebs|38|eier|#2a2a2e,#4a4a52,#1a1a1e,#1a1a1e,,#3a3a44|
klapperschlange|Klapperschlange|wueste|schlange|39|eier|#b8a070,#d8c8a0,#6a5a3a,#5a4a2a,#f0e0c0,#6a5232|flecken
hornviper|Hornviper|wueste|schlange|40|eier|#d8c098,#f0e0c0,#9a8058,#8a6a4a,#c8b088,#9a8058|flecken
krustenechse|Gila-Krustenechse|wueste|reptil|38|eier|#2a2a2a,#f0a060,#1a1a1a,#2a2a2a,#e88a4a,#f08a5a|flecken
dornteufel|Dornteufel|wueste|reptil|39|honig|#c88a4a,#e8b878,#7a4a22,#8a5a32,#b07a3a,#7a4a22|flecken
wuestenschildkroete|Wüstenschildkröte|wueste|schild|35|salat|#8a7a5a,#b0a080,#4a3e2a,#6a5a42,,#a08a62|
rennkuckuck|Rennkuckuck|wueste|vogel|36|eier|#7a6a52,#d8c8a8,#3a3228,#3a3228,#5a4a3a,#e8e0d0|flecken
wuestenigel|Wüstenigel|wueste|nager|34|eier|#c8b090,#f0e4d0,#6a5a42,#3a2a22,#c8b090,#8a7258|flecken
borstenhoernchen|Kap-Borstenhörnchen|wueste|nager|35|sonnenblume|#c8a070,#f4ecd8,#7a5a3a,#3a2a22,#c8a070,#f4ecd8|streifen
streifenhyaene|Streifenhyäne|wueste|klein|40|eier|#c8b898,#e8dcc8,#4a3e32,#2a2420,#8a7a62,#3a322a|streifen
lannerfalke|Lannerfalke|wueste|vogel|37|eier|#8a7a6a,#e8dcc8,#3a3230,#e0c040,#5a4e44,#c8a070|flecken
ohrenqualle|Ohrenqualle|meer|qualle|38|fisch|#c8d8f0,#f0f4ff,#a8b8e0,#e8b0d8,#d8e4f8,|
feuerqualle|Feuerqualle|meer|qualle|40|fisch|#e88a4a,#f8c890,#b85a2a,#d86a3a,#f0a060,|
krake|Gewöhnlicher Krake|meer|qualle|41|fisch|#c86a4a,#e8a080,#8a3a22,#a84a32,#c86a4a,|
einsiedlerkrebs|Einsiedlerkrebs|meer|krebs|38|fisch|#e86a3a,#f8a070,#a83a1a,#2a1a12,,#d8b888|
taschenkrebs|Taschenkrebs|meer|krebs|39|fisch|#c8603a,#e8986a,#8a3a1e,#2a1a12,,#b85030|
hummer|Europäischer Hummer|meer|krebs|42|fisch|#2e4a7a,#5a7ab0,#1a2a4a,#1a1a2a,,#3a5a8a|flecken
anglerfisch|Anglerfisch|meer|fisch|44|fisch|#4a3a3a,#6a5a5a,#2a1e1e,#f8f0a0,#3a2e2e,|
schwertfisch|Schwertfisch|meer|flosse|45|fisch|#3a4a6a,#c8d0e0,#1e2a40,#5a6a8a,#2e3e5a,|
thunfisch|Roter Thun|meer|flosse|43|fisch|#2a3a6a,#d8dce8,#1a2244,#3a4a7a,#e8c040,|
barrakuda|Barrakuda|meer|fisch|42|fisch|#8a9aa8,#e0e8f0,#3a4a58,#3a4a58,#5a6a78,#3a4a58|streifen
feuerfisch|Rotfeuerfisch|meer|fisch|40|fisch|#f0e8e0,#ffffff,#8a3a2a,#c84a3a,#d8603a,#b83a2a|streifen
papageifisch|Papageifisch|meer|fisch|39|salat|#3ab8a0,#a8e8d8,#1e6a5a,#e8a0c0,#e86a9a,#f0a0c8|flecken
kaiserfisch|Kaiserfisch|meer|fisch|41|salat|#2a5ab0,#f8e040,#1a2a6a,#f8e040,#f8e040,#f8f8f8|streifen
mantarochen|Mantarochen|meer|flosse|46|fisch|#2a2e3a,#f0f0f4,#14161e,#3a3e4a,#2a2e3a,|
walhai|Walhai|meer|flosse|48|fisch|#3a4a6a,#e8ecf0,#1e2a40,#5a6a8a,#3a4a6a,#e8ecf0|flecken
seekuh|Seekuh|meer|flosse|44|salat|#8a8a8a,#b0b0b0,#4a4a4a,#6a6a6a,#7a7a7a,|
kaenguru|Rotes Riesenkänguru|outback|kaenguru|42|kraeuter|#c86a3a,#f0d0b0,#7a3a1a,#3a2418,#b05a2e,|
wallaby|Bennett-Wallaby|outback|kaenguru|42|kraeuter|#9a8a7a,#e0d4c4,#4a3e32,#2a2420,#7a6a5a,|
baumkaenguru|Baumkänguru|outback|kaenguru|45|heidelbeere|#8a4a2a,#e8b070,#4a2a14,#2a1a12,#d8a050,|
wombat|Wombat|outback|baer|43|kraeuter|#8a7a6a,#a89888,#4a3e32,#2a2420,#6a5a4a,|
schnabeltier|Schnabeltier|outback|klein|47|fisch|#6a4a2e,#a8805a,#3a2618,#2a2a2a,#5a3a22,|
ameisenigel|Ameisenigel|outback|nager|44|eier|#3a2e26,#e8dcc0,#1e1814,#2a2420,#3a2e26,#f0e4c8|flecken
dingo|Dingo|outback|klein|43|eier|#d89a4a,#f4e0c0,#8a5a2a,#2a1a12,#d89a4a,|
emu|Emu|outback|stelz|42|mais|#6a5a4a,#8a7a6a,#3a3028,#3a4a6a,#4a3e32,|
kasuar|Helmkasuar|outback|stelz|46|melone|#1e1e24,#3a3a44,#2a6ab0,#d83a2a,#1e1e24,|
kookaburra|Lachender Hans|outback|vogel|43|eier|#8a6a4a,#f0e8d8,#3a2a1e,#3a3a3a,#5a7ab0,#f0e8d8|streifen
rosakakadu|Rosakakadu|outback|vogel|44|sonnenblume|#e88aa0,#f8f0f4,#9a9aa8,#e8e0d0,#b8b8c4,|
beutelteufel|Beutelteufel|outback|klein|48|eier|#1e1e1e,#f4f0e8,#0e0e0e,#e0a0a0,#1e1e1e,|
gleitbeutler|Kurzkopfgleitbeutler|outback|nager|45|honig|#9a9aa8,#f0f0f4,#3a3a44,#e0a0b0,#9a9aa8,#3a3a44|streifen
quokka|Quokka|outback|nager|44|kraeuter|#9a7a5a,#d8c0a0,#4a3626,#2a1e16,#7a5e42,|
kragenechse|Kragenechse|outback|reptil|47|eier|#a87a4a,#e8b878,#5a3e22,#d84a2a,#8a6238,#e86a3a|flecken
blauzungenskink|Blauzungenskink|outback|reptil|45|salat|#9a8a6a,#c8b898,#4a3e2a,#3a5ab0,#8a7a5a,#5a4a32|streifen
alligator|Mississippi-Alligator|sumpf|reptil|46|fisch|#3a4a32,#6a7a5a,#1e2a1a,#2a3a22,#2e3a26,#2a3424|flecken
kaiman|Brillenkaiman|sumpf|reptil|47|fisch|#6a7a4a,#a8b080,#3a4628,#4a5a32,#5a6a3a,#3a4628|flecken
gavial|Gangesgavial|sumpf|reptil|50|fisch|#6a7a5a,#a8b098,#3a4632,#5a6a4a,#5a6a4a,|
anakonda|Grüne Anakonda|sumpf|schlange|49|eier|#4a5a2a,#c8c070,#2a3418,#3a4a22,#3a4a22,#1e2412|flecken
capybara|Wasserschwein|sumpf|gross|46|kohl|#9a6a42,#b88a5a,#5a3a22,#3a2418,#8a5a32,|
nutria|Nutria|sumpf|nager|46|kohl|#6a4e36,#9a7a5a,#3a2a1a,#f0a040,#3a2a1a,|
laubfrosch|Laubfrosch|sumpf|reptil|46|honig|#4ab84a,#c8f0a0,#2a7a2a,#3a8a3a,,#2a2a2a|
ochsenfrosch|Ochsenfrosch|sumpf|reptil|48|fisch|#5a7a3a,#d8d8a0,#2e4a1e,#4a6a2e,,#3a5228|flecken
rotbauchunke|Rotbauchunke|sumpf|reptil|47|honig|#3a3a32,#e85a2a,#1e1e1a,#2a2a24,,#1e1e1a|flecken
purpurreiher|Purpurreiher|sumpf|stelz|48|fisch|#8a5a4a,#c8a080,#3a3a4a,#e0c040,#6a6a7a,|
loeffler|Löffler|sumpf|stelz|47|fisch|#f8f8f0,#ffffff,#3a3a3a,#2a2a2a,#e8e0d0,|
schuhschnabel|Schuhschnabel|sumpf|stelz|52|fisch|#7a8aa0,#a8b4c4,#3a4250,#c8b080,#5a6a80,|
rohrdommel|Rohrdommel|sumpf|stelz|49|fisch|#a8885a,#d8c098,#5a4228,#e0c040,#8a6a42,#5a4228|streifen
sitatunga|Sitatunga|sumpf|gross|50|kohl|#8a5a32,#c8955a,#3a2418,#2a1a12,#6a4228,#f4ecdc|streifen
sumpfhirsch|Sumpfhirsch|sumpf|gross|51|kohl|#b8683a,#e0a070,#5a2e18,#2a1a12,#8a4a2a,|
bisamratte|Bisamratte|sumpf|nager|46|kohl|#5a3e2a,#8a6a4a,#2e2016,#2a1a12,#3a2a1a,|
sonnenbaer|Malaienbär|bambus|baer|52|honig|#2a2a2a,#f0c060,#141414,#c8a070,#2a2a2a,|
kragenbaer|Kragenbär|bambus|baer|51|heidelbeere|#1e1e22,#f4f0e8,#0e0e12,#8a7a6a,#1e1e22,|
lippenbaer|Lippenbär|bambus|baer|53|honig|#2a2622,#f0e8d8,#141210,#d8c8b8,#2a2622,|
binturong|Binturong|bambus|klein|52|melone|#2a2a2a,#6a6a6a,#141414,#2a2a2a,#2a2a2a,|
schabrackentapir|Schabrackentapir|bambus|gross|54|melone|#2a2a2a,#f4f0e8,#141414,#2a2a2a,#2a2a2a,|
sikahirsch|Sikahirsch|bambus|gross|50|kohl|#a8603a,#e0a070,#5a3018,#2a1a12,#8a4a2a,#f4ecdc|flecken
muntjak|Muntjak|bambus|gross|50|kohl|#c87a3a,#e8b070,#6a3a1a,#2a1a12,#a8602e,|
goldfasan|Goldfasan|bambus|vogel|50|mais|#e83a2a,#f8d040,#2e5aa8,#e0c040,#c8902a,#f0c030|streifen
mandarinente|Mandarinente|bambus|vogel|51|weizen|#e8803a,#f8f0e8,#3a5a8a,#e85a3a,#8a5a3a,#6a3a8a|flecken
nashornvogel|Doppelhornvogel|bambus|vogel|55|melone|#1e1e1e,#f4f0e8,#0e0e0e,#f0c030,#f4f0e8,|
japanmakak|Rotgesichtsmakak|bambus|affe|52|kuerbis|#a8988a,#e88a8a,#5a4e44,#c85a5a,#a8988a,|
stumpfnasenaffe|Goldstumpfnase|bambus|affe|55|heidelbeere|#e8a040,#b8d0f0,#8a5a22,#5a7ab0,#e8a040,|
fischkatze|Fischkatze|bambus|raubkatze|54|fisch|#9a9a8a,#d0d0c0,#4a4a3e,#e0a0a0,#7a7a6a,#3a3a30|flecken
bengalkatze|Bengalkatze|bambus|raubkatze|53|eier|#d8a860,#f4e4c0,#7a5a2a,#e0a0a0,#c8984a,#5a3a1a|flecken
kantschil|Kleinkantschil|bambus|klein|51|heidelbeere|#a8784a,#e0c098,#5a3e22,#2a1a12,#8a603a,|
gaur|Gaur|bambus|gross|57|kohl|#2a2220,#5a4a42,#141010,#2a2220,#2a2220,#f0e8d0|
nerz|Europäischer Nerz|fluss|klein|55|fisch|#4a3222,#6a4a32,#2a1c12,#f8f0e8,#3a2618,|
wasserspitzmaus|Wasserspitzmaus|fluss|nager|55|fisch|#2a2a2e,#d8d8dc,#141418,#e0a0b0,#2a2a2e,|
forelle|Bachforelle|fluss|fisch|55|fisch|#8a7a4a,#e8dcb0,#4a3e22,#5a4a2a,#8a7a4a,#c83a2a|flecken
lachs|Atlantischer Lachs|fluss|fisch|56|fisch|#8a9aa8,#f0d8d0,#3a4a58,#3a4a58,#8a9aa8,#3a4a58|flecken
hecht|Hecht|fluss|fisch|57|fisch|#6a7a3a,#d8d8a8,#3a4620,#3a4620,#5a6a2e,#c8c88a|flecken
wels|Europäischer Wels|fluss|flosse|58|fisch|#4a4a3e,#a8a898,#2a2a22,#3a3a30,#4a4a3e,#2a2a22|flecken
aal|Europäischer Aal|fluss|schlange|56|fisch|#4a4a32,#c8c098,#2a2a1a,#3a3a28,#4a4a32,|
flussbarsch|Flussbarsch|fluss|fisch|55|fisch|#8a9a3a,#e8e0a0,#3a4a1a,#e87a3a,#e87a3a,#3a4a1a|streifen
stoer|Sterlet|fluss|flosse|59|fisch|#6a6a6a,#d8d8d0,#3a3a3a,#5a5a5a,#6a6a6a,#e8e8e0|flecken
wasseramsel|Wasseramsel|fluss|vogel|55|fisch|#4a3a32,#f8f8f0,#2a1e18,#2a2a2a,#4a3a32,|
hoeckerschwan|Höckerschwan|fluss|vogel|56|weizen|#f8f8f4,#ffffff,#c8c8c0,#e86a2a,#f8f8f4,|
haubentaucher|Haubentaucher|fluss|vogel|57|fisch|#6a5a4a,#f4ece0,#2a2420,#d84a2a,#c86a3a,|
fischadler|Fischadler|fluss|vogel|60|fisch|#5a4a3a,#f4f0e8,#2a2018,#e0c040,#3a2e24,|
flusskrebs|Edelkrebs|fluss|krebs|55|fisch|#6a4a2a,#a87a4a,#3a2614,#2a1a12,,#8a5a32|
kammmolch|Nördlicher Kammmolch|fluss|reptil|56|fisch|#3a3a32,#f0a030,#1e1e1a,#2a2a24,#3a3a32,#1e1e1a|flecken
wuerfelnatter|Würfelnatter|fluss|schlange|57|fisch|#8a8a6a,#d8d0b0,#4a4a32,#3a3a28,#8a8a6a,#3a3a28|flecken`;
  for (const z of L.trim().split("\n")){
    const [id, name, geh, v, lv, futter, farben, m] = z.split("|"), [B, Lc, D, N, Tc, P] = farben.split(",");
    if (H.TIERARTEN.some(a => a.id === id)) continue;
    const f = { B, L: Lc, D, N }; if (Tc !== undefined) f.T = Tc; if (P) f.P = P;
    H.TIERARTEN.push({ id, name, geh, v, lv: +lv, futter, f, m: m || undefined });
  }

  /* ---------- Steckbriefe (Lebensraum | Nahrung | Grösse | Alter | Besonders), für die 5. Klasse gerundet ---------- */
  const S = `
hamster|Steppen in Syrien, als Haustier|Körner, Samen, Gemüse|bis 18 cm, 150 g|2 bis 3 Jahre|Er trägt Futter in seinen Backentaschen in sein Versteck.
rennmaus|Steppen in der Mongolei, als Haustier|Samen, Körner, Gräser|bis 12 cm ohne Schwanz|3 bis 4 Jahre|Rennmäuse leben gern in Gruppen und graben lange Gänge.
chinchilla|Anden in Südamerika|Gräser, Heu, Kräuter|bis 35 cm, 600 g|bis 20 Jahre|Sein Fell ist so dicht, dass es nie nass werden darf: Es badet in Sand.
degu|Chile in Südamerika|Gräser, Kräuter, Rinde|bis 20 cm ohne Schwanz|5 bis 8 Jahre|Degus sind am Tag wach und sehr gesprächig.
frettchen|als Haustier, wild: Iltis in Europa|Fleisch, Eier|bis 45 cm, 2 kg|6 bis 10 Jahre|Frettchen schlafen bis zu 18 Stunden am Tag.
farbmaus|als Haustier|Körner, Samen, Obst|bis 10 cm ohne Schwanz|2 bis 3 Jahre|Farbmäuse stammen von der wilden Hausmaus ab.
zwerghuhn|Bauernhof, Garten|Körner, Würmer, Grünzeug|bis 30 cm, 800 g|bis 10 Jahre|Es legt kleine Eier, ist aber sehr flink und mutig.
seidenhuhn|Bauernhof, Garten|Körner, Grünzeug|bis 35 cm, 1,2 kg|bis 9 Jahre|Seine Federn sind weich wie Fell, darum kann es nicht fliegen.
laufente|Bauernhof, Garten|Schnecken, Würmer, Pflanzen|bis 70 cm hoch|bis 10 Jahre|Sie läuft aufrecht wie eine Flasche und frisst Schnecken im Garten.
zwergesel|Bauernhof|Heu, Gras, Stroh|bis 90 cm hoch, 150 kg|bis 35 Jahre|Zwergesel sind sehr klug und merken sich Wege jahrelang.
shetlandpony|Shetlandinseln, Bauernhof|Gras, Heu|bis 1,07 m hoch, 200 kg|bis 30 Jahre|Es ist klein, aber sehr stark und hat ein dickes Winterfell.
minischwein|Bauernhof, als Haustier|Gemüse, Obst, Körner|bis 70 cm hoch|bis 18 Jahre|Minischweine lernen ihren Namen und kommen, wenn man ruft.
angoraziege|Bauernhof, ursprünglich Türkei|Gras, Kräuter, Blätter|bis 70 cm hoch, 50 kg|bis 15 Jahre|Aus ihrem glänzenden Haar macht man die weiche Mohairwolle.
kanarienvogel|Kanarische Inseln, als Haustier|Samen, Grünzeug|bis 14 cm|bis 12 Jahre|Die Männchen singen sehr schöne, lange Lieder.
zebrafink|Australien, als Haustier|Grassamen|bis 11 cm|5 bis 7 Jahre|Jedes Männchen lernt sein Lied vom Vater.
zwergkaninchen|als Haustier|Heu, Gemüse, Kräuter|bis 25 cm, 1,5 kg|8 bis 12 Jahre|Seine Zähne wachsen das ganze Leben lang nach.
marienkaefer|Wiesen, Gärten, Wälder|Blattläuse|bis 8 mm|bis 1 Jahr|Ein Marienkäfer frisst bis zu 50 Blattläuse am Tag.
hirschkaefer|alte Eichenwälder in Europa|Baumsaft|bis 8 cm|Larve bis 5 Jahre, Käfer wenige Wochen|Er ist der grösste Käfer Europas, die Männchen haben ein «Geweih».
nashornkaefer|Komposthaufen, Wälder|als Larve morsches Holz|bis 4 cm|bis 4 Jahre als Larve|Das Männchen hat ein Horn auf dem Kopf wie ein Nashorn.
ameise|Regenwald in Amerika|Pilz, den sie auf Blättern züchten|bis 1,5 cm|Königin bis 15 Jahre|Sie schneiden Blätter und züchten darauf in ihrem Bau einen Pilz.
honigbiene|Wiesen, Gärten, Bienenstöcke|Nektar, Pollen|bis 1,5 cm|Arbeiterin 6 Wochen, Königin 5 Jahre|Mit einem Tanz zeigt die Biene den anderen, wo Blüten sind.
hummel|Wiesen, Gärten, Wälder|Nektar, Pollen|bis 2,5 cm|Königin etwa 1 Jahr|Hummeln fliegen auch bei Kälte, weil sie sich warm zittern können.
gottesanbeterin|warme Wiesen, auch im Wallis|Insekten|bis 7,5 cm|etwa 1 Jahr|Sie kann ihren Kopf fast ganz herumdrehen.
stabschrecke|Wälder in warmen Ländern|Blätter|bis 30 cm|etwa 1 Jahr|Sie sieht aus wie ein Ästchen und bewegt sich wie ein Zweig im Wind.
wandelndesblatt|Regenwald in Asien|Blätter|bis 10 cm|bis 1 Jahr|Es sieht aus wie ein grünes Blatt mit Adern.
heuschrecke|Wiesen, Hecken, Gärten|Insekten, Blätter|bis 4 cm|etwa 1 Sommer|Es hört mit Ohren, die an den Vorderbeinen sitzen.
tagpfauenauge|Wiesen, Gärten, Waldränder|Nektar, Raupe: Brennnesseln|bis 6 cm Flügelweite|bis 1 Jahr|Die Augenflecken auf den Flügeln erschrecken Vögel.
zitronenfalter|Waldränder, Gärten|Nektar, Raupe: Faulbaum|bis 6 cm Flügelweite|bis 1 Jahr|Er überwintert draussen und erträgt sogar Frost.
schwalbenschwanz|Wiesen, Gärten|Nektar, Raupe: Rüebli, Dill, Fenchel|bis 8 cm Flügelweite|wenige Wochen als Falter|An den Hinterflügeln hat er zwei lange «Schwänzchen».
monarchfalter|Nord- und Mittelamerika|Nektar, Raupe: Seidenpflanze|bis 10 cm Flügelweite|bis 8 Monate|Er fliegt im Herbst bis zu 4000 km weit nach Mexiko.
morphofalter|Regenwald in Südamerika|Saft von reifen Früchten|bis 15 cm Flügelweite|wenige Wochen als Falter|Seine Flügel glänzen blau, obwohl sie gar keine blaue Farbe haben.
vogelspinne|Regenwälder, Wüsten in warmen Ländern|Insekten, kleine Tiere|bis 12 cm|Weibchen bis 25 Jahre|Bei Gefahr streift sie feine Brennhaare von ihrem Körper ab.
trampeltier|Steppen und Wüsten in Asien|Gräser, Dornbüsche|bis 2,3 m hoch, 650 kg|bis 40 Jahre|Es hat zwei Höcker voller Fett und kann lange ohne Wasser auskommen.
oryx|Wüsten in Arabien|Gräser, Kräuter|bis 1 m hoch, 70 kg|bis 20 Jahre|Fast ausgestorben, wurde sie dank Zoos wieder ausgewildert.
addax|Sahara in Afrika|Gräser, Kräuter|bis 1,1 m hoch, 120 kg|bis 20 Jahre|Sie trinkt fast nie und holt das Wasser aus ihren Pflanzen.
sandkatze|Wüsten in Afrika und Asien|Mäuse, Echsen, Insekten|bis 57 cm ohne Schwanz, 3 kg|bis 13 Jahre|Ihre Pfoten haben Haare an den Sohlen gegen den heissen Sand.
dornschwanzagame|Wüsten in Nordafrika|Pflanzen, Blüten, Samen|bis 40 cm|bis 20 Jahre|Bei Gefahr versteckt sie sich in ihrer Höhle und schlägt mit dem Stachelschwanz.
skorpion|Regenwald und Savanne in Westafrika|Insekten, Würmer|bis 20 cm|bis 8 Jahre|Unter UV-Licht leuchtet ein Skorpion blaugrün.
klapperschlange|Wüsten in Nordamerika|Mäuse, Echsen|bis 2 m|bis 20 Jahre|Mit der Rassel am Schwanzende warnt sie: Komm nicht näher!
hornviper|Sahara in Afrika|Echsen, Mäuse|bis 85 cm|bis 18 Jahre|Über den Augen hat sie zwei kleine Hörnchen.
krustenechse|Wüsten in Nordamerika|Eier, junge Vögel|bis 60 cm|bis 20 Jahre|Sie ist eine der wenigen giftigen Echsen der Welt.
dornteufel|Wüsten in Australien|Ameisen|bis 20 cm|bis 20 Jahre|Wasser läuft über Rillen in seiner Haut direkt zum Maul.
wuestenschildkroete|Wüsten in Nordamerika|Gräser, Blumen, Kakteen|bis 36 cm|bis 80 Jahre|Sie verbringt die heissen Stunden in ihrer selbst gegrabenen Höhle.
rennkuckuck|Wüsten in Nordamerika|Echsen, Schlangen, Insekten|bis 60 cm|bis 8 Jahre|Er rennt bis zu 30 km/h schnell, fliegt aber nur ungern.
wuestenigel|Wüsten in Nordafrika und Arabien|Insekten, Skorpione|bis 25 cm|bis 10 Jahre|Seine grossen Ohren geben Wärme ab und kühlen ihn.
borstenhoernchen|trockene Gebiete im südlichen Afrika|Samen, Wurzeln, Insekten|bis 25 cm ohne Schwanz|bis 6 Jahre|Seinen buschigen Schwanz hält es wie einen Sonnenschirm über sich.
streifenhyaene|Steppen in Afrika und Asien|Aas, Knochen, Früchte|bis 80 cm hoch, 40 kg|bis 20 Jahre|Bei Gefahr stellt sie ihre lange Mähne auf und wirkt viel grösser.
lannerfalke|Wüsten und Steppen in Afrika|Vögel, Echsen|bis 50 cm|bis 15 Jahre|Er jagt Vögel in der Luft und ist sehr wendig.
ohrenqualle|Meere, auch Nord- und Ostsee|Plankton|bis 40 cm|etwa 1 Jahr|Eine Qualle besteht fast ganz aus Wasser.
feuerqualle|Nordsee, Ostsee, kalte Meere|Plankton, kleine Fische|bis 50 cm|etwa 1 Jahr|Ihre Nesselfäden brennen wie Brennnesseln auf der Haut.
krake|Felsenküsten im Meer|Krebse, Muscheln, Fische|bis 1,3 m mit Armen|1 bis 2 Jahre|Er hat drei Herzen und blaues Blut und kann seine Farbe wechseln.
einsiedlerkrebs|Küsten und Meeresboden|Algen, Reste|bis 10 cm|bis 30 Jahre|Er wohnt in leeren Schneckenhäusern und zieht um, wenn er wächst.
taschenkrebs|Nordsee, Atlantik|Muscheln, Schnecken|bis 30 cm breit|bis 20 Jahre|Er läuft am liebsten seitwärts.
hummer|felsige Küsten im Atlantik|Muscheln, Krebse, Fische|bis 60 cm|bis 50 Jahre|Lebend ist er blau, erst beim Kochen wird er rot.
anglerfisch|Tiefsee|Fische|bis 1 m|bis 25 Jahre|Ein leuchtender «Köder» am Kopf lockt Beute in der Dunkelheit an.
schwertfisch|offene Meere weltweit|Fische, Tintenfische|bis 4,5 m|bis 15 Jahre|Er wärmt seine Augen und sein Gehirn, damit er im kalten Wasser gut sieht.
thunfisch|Atlantik, Mittelmeer|Fische, Tintenfische|bis 3 m, 600 kg|bis 40 Jahre|Er schwimmt bis zu 70 km/h schnell.
barrakuda|warme Meere|Fische|bis 1,8 m|bis 14 Jahre|Er hat spitze Zähne und ist ein blitzschneller Jäger.
feuerfisch|Korallenriffe im Pazifik|kleine Fische, Krebse|bis 38 cm|bis 15 Jahre|Seine langen Flossenstacheln sind giftig.
papageifisch|Korallenriffe|Algen auf Korallen|bis 1 m|bis 20 Jahre|Was er ausscheidet, wird zu weissem Sand am Strand.
kaiserfisch|Korallenriffe|Schwämme, Algen|bis 40 cm|bis 20 Jahre|Junge Kaiserfische haben ganz andere Farben als die Erwachsenen.
mantarochen|warme Meere|Plankton|bis 7 m Spannweite|bis 40 Jahre|Er hat das grösste Gehirn aller Fische.
walhai|warme Meere|Plankton, kleine Fische|bis 12 m, 20 Tonnen|bis 100 Jahre|Der grösste Fisch der Welt ist ganz friedlich.
seekuh|warme Küsten und Flüsse|Seegras, Wasserpflanzen|bis 4 m, 600 kg|bis 60 Jahre|Seekühe sind mit den Elefanten verwandt.
kaenguru|Grasland in Australien|Gräser, Kräuter|bis 1,6 m hoch, 85 kg|bis 22 Jahre|Ein Junges lebt fast ein Jahr im Beutel der Mutter.
wallaby|Wälder und Grasland in Australien|Gräser, Blätter|bis 90 cm ohne Schwanz, 20 kg|bis 15 Jahre|Es ist ein kleines Känguru und springt sehr weit.
baumkaenguru|Regenwald in Neuguinea|Blätter, Früchte|bis 80 cm ohne Schwanz|bis 20 Jahre|Es klettert auf Bäume und springt von Ast zu Ast.
wombat|Wälder und Grasland in Australien|Gräser, Wurzeln|bis 1,2 m, 35 kg|bis 15 Jahre|Sein Kot hat die Form von kleinen Würfeln.
schnabeltier|Bäche und Flüsse in Australien|Würmer, Krebse, Larven|bis 50 cm, 2 kg|bis 17 Jahre|Es ist ein Säugetier, das Eier legt.
ameisenigel|Australien und Neuguinea|Ameisen, Termiten|bis 45 cm, 6 kg|bis 50 Jahre|Wie das Schnabeltier legt er Eier, obwohl er ein Säugetier ist.
dingo|Wüsten und Wälder in Australien|Kängurus, Kaninchen, Echsen|bis 60 cm hoch, 20 kg|bis 10 Jahre|Dingos bellen kaum, sie heulen lieber.
emu|Grasland in Australien|Pflanzen, Insekten|bis 1,9 m hoch, 45 kg|bis 20 Jahre|Der Vater brütet die Eier aus und kümmert sich um die Küken.
kasuar|Regenwald in Australien und Neuguinea|Früchte|bis 1,8 m hoch, 60 kg|bis 40 Jahre|Er trägt einen Helm auf dem Kopf und kann nicht fliegen.
kookaburra|Wälder in Australien|Insekten, Echsen, Schlangen|bis 45 cm|bis 20 Jahre|Sein Ruf klingt wie lautes Lachen.
rosakakadu|ganz Australien|Samen, Wurzeln|bis 35 cm|bis 40 Jahre|Rosakakadus fliegen in grossen, lauten Schwärmen.
beutelteufel|Tasmanien|Aas, kleine Tiere|bis 65 cm, 12 kg|bis 6 Jahre|Wenn er sich aufregt, werden seine Ohren rot.
gleitbeutler|Wälder in Australien|Baumsaft, Nektar, Insekten|bis 20 cm ohne Schwanz|bis 12 Jahre|Mit einer Flughaut segelt er von Baum zu Baum.
quokka|Inseln vor Westaustralien|Gräser, Blätter|bis 50 cm, 4 kg|bis 10 Jahre|Weil es immer zu lächeln scheint, heisst es «glücklichstes Tier».
kragenechse|Wälder in Australien|Insekten, kleine Echsen|bis 90 cm mit Schwanz|bis 20 Jahre|Bei Gefahr klappt sie einen grossen Kragen auf und rennt auf zwei Beinen.
blauzungenskink|Australien|Schnecken, Insekten, Früchte|bis 60 cm|bis 20 Jahre|Zur Warnung streckt er seine blaue Zunge heraus.
alligator|Sümpfe im Süden der USA|Fische, Schildkröten, Vögel|bis 4,5 m|bis 50 Jahre|Ob die Jungen Männchen oder Weibchen werden, hängt von der Wärme im Nest ab.
kaiman|Flüsse und Sümpfe in Südamerika|Fische, Frösche, Schnecken|bis 2,5 m|bis 40 Jahre|Ein Knochenwulst zwischen den Augen sieht aus wie eine Brille.
gavial|Flüsse in Indien und Nepal|Fische|bis 6 m|bis 60 Jahre|Seine lange, schmale Schnauze ist perfekt zum Fischefangen.
anakonda|Flüsse und Sümpfe in Südamerika|Fische, Vögel, Wasserschweine|bis 7 m, 200 kg|bis 30 Jahre|Sie ist die schwerste Schlange der Welt.
capybara|Flüsse und Sümpfe in Südamerika|Gräser, Wasserpflanzen|bis 1,3 m, 65 kg|bis 10 Jahre|Es ist das grösste Nagetier der Welt und schwimmt sehr gut.
nutria|Flüsse und Seen, auch in Europa|Wasserpflanzen, Wurzeln|bis 60 cm ohne Schwanz, 9 kg|bis 6 Jahre|Ihre grossen Nagezähne sind orange.
laubfrosch|Hecken und Teiche in Europa|Insekten, Spinnen|bis 5 cm|bis 15 Jahre|Mit Haftscheiben an den Zehen klettert er sogar an Glas hoch.
ochsenfrosch|Teiche in Nordamerika|Insekten, Fische, Frösche|bis 20 cm|bis 10 Jahre|Sein Ruf klingt wie das Brüllen eines Ochsen.
rotbauchunke|Tümpel in Osteuropa|Insekten, Würmer|bis 5 cm|bis 12 Jahre|Bei Gefahr zeigt sie ihren leuchtend roten Bauch.
purpurreiher|Schilf an Seen in Europa und Afrika|Fische, Frösche|bis 90 cm|bis 20 Jahre|Er versteckt sich im Schilf und wartet ganz still auf Beute.
loeffler|Sümpfe und Küsten|kleine Fische, Krebse|bis 90 cm|bis 25 Jahre|Mit seinem Löffelschnabel siebt er das Wasser nach Futter durch.
schuhschnabel|Sümpfe in Ostafrika|Fische, Lungenfische|bis 1,4 m hoch|bis 35 Jahre|Er steht oft stundenlang ganz still wie eine Statue.
rohrdommel|Schilf an Seen in Europa|Fische, Frösche|bis 80 cm|bis 11 Jahre|Bei Gefahr streckt sie den Hals hoch und sieht aus wie Schilf.
sitatunga|Sümpfe in Afrika|Wasserpflanzen, Gräser|bis 1,2 m hoch, 100 kg|bis 20 Jahre|Ihre langen, gespreizten Hufe sinken im Sumpf nicht ein.
sumpfhirsch|Sümpfe in Südamerika|Wasserpflanzen, Gräser|bis 1,2 m hoch, 120 kg|bis 15 Jahre|Er ist der grösste Hirsch Südamerikas und ein guter Schwimmer.
bisamratte|Gewässer, auch in Europa|Wasserpflanzen, Muscheln|bis 35 cm ohne Schwanz|bis 4 Jahre|Sie baut Burgen aus Schilf, ähnlich wie der Biber.
sonnenbaer|Regenwald in Südostasien|Honig, Insekten, Früchte|bis 1,4 m, 65 kg|bis 30 Jahre|Seine Zunge ist bis 25 cm lang, perfekt für Honig.
kragenbaer|Wälder in Asien|Früchte, Nüsse, Insekten|bis 1,9 m, 150 kg|bis 30 Jahre|Er hat einen hellen Fleck in Form eines Halbmonds auf der Brust.
lippenbaer|Wälder in Indien|Termiten, Früchte, Honig|bis 1,8 m, 140 kg|bis 25 Jahre|Er saugt Termiten mit seinen beweglichen Lippen aus dem Bau.
binturong|Regenwald in Südostasien|Früchte, kleine Tiere|bis 95 cm ohne Schwanz|bis 25 Jahre|Er riecht nach Popcorn.
schabrackentapir|Regenwald in Südostasien|Blätter, Früchte|bis 1 m hoch, 400 kg|bis 30 Jahre|Seine schwarz-weisse Farbe macht ihn im Mondlicht fast unsichtbar.
sikahirsch|Wälder in Japan und China|Gräser, Blätter|bis 1 m hoch, 70 kg|bis 20 Jahre|Im Sommer hat er weisse Punkte im Fell.
muntjak|Wälder in Asien|Blätter, Früchte|bis 65 cm hoch, 20 kg|bis 20 Jahre|Er bellt wie ein Hund, darum heisst er auch Bellhirsch.
goldfasan|Bergwälder in China|Samen, Blätter, Insekten|bis 1 m mit Schwanz|bis 15 Jahre|Das Männchen trägt einen goldenen Federschopf.
mandarinente|Wälder an Gewässern in Ostasien|Samen, Eicheln, Insekten|bis 50 cm|bis 10 Jahre|Sie brütet in Baumhöhlen, manchmal hoch oben.
nashornvogel|Regenwald in Indien und Südostasien|Früchte, kleine Tiere|bis 1,3 m|bis 40 Jahre|Auf dem Schnabel trägt er einen grossen, gelben Helm.
japanmakak|Wälder in Japan|Früchte, Blätter, Insekten|bis 60 cm, 11 kg|bis 30 Jahre|Im Winter wärmen sich manche Makaken in heissen Quellen.
stumpfnasenaffe|Bergwälder in China|Flechten, Blätter, Rinde|bis 75 cm, 20 kg|bis 25 Jahre|Er lebt hoch in den Bergen, wo im Winter Schnee liegt.
fischkatze|Sümpfe in Süd- und Südostasien|Fische, Frösche|bis 85 cm ohne Schwanz, 15 kg|bis 12 Jahre|Sie taucht ins Wasser, um Fische zu fangen.
bengalkatze|Wälder in Asien|Mäuse, Vögel|bis 60 cm ohne Schwanz, 5 kg|bis 15 Jahre|Die wilde Bengalkatze ist so gross wie eine Hauskatze.
kantschil|Regenwald in Südostasien|Blätter, Früchte|bis 45 cm, 2 kg|bis 14 Jahre|Es ist eines der kleinsten Huftiere der Welt.
gaur|Wälder in Indien und Südostasien|Gräser, Blätter, Bambus|bis 2,2 m hoch, 1000 kg|bis 30 Jahre|Er ist das grösste Wildrind der Welt.
nerz|Flüsse und Bäche in Osteuropa|Fische, Frösche, Krebse|bis 40 cm ohne Schwanz|bis 7 Jahre|Er ist sehr selten geworden und schwimmt sehr gut.
wasserspitzmaus|Bäche und Teiche in Europa|Insekten, Larven, kleine Fische|bis 10 cm ohne Schwanz|1 bis 2 Jahre|Unter Wasser glitzert ihr Fell silbern, weil Luft darin hängt.
forelle|kühle, klare Bäche|Insekten, Larven, kleine Fische|bis 60 cm|bis 10 Jahre|Bachforellen gibt es auch in der Schweiz in Bergbächen.
lachs|Atlantik und Flüsse|Krebse, Fische|bis 1,5 m|bis 13 Jahre|Zum Laichen schwimmt er den Fluss hinauf und springt über Wasserfälle.
hecht|Seen und Flüsse in Europa|Fische, Frösche|bis 1,5 m|bis 30 Jahre|Er lauert gut versteckt und schiesst blitzschnell hervor.
wels|grosse Flüsse und Seen in Europa|Fische, Frösche, Vögel|bis 2,5 m|bis 50 Jahre|Er ist der grösste Süsswasserfisch Europas und hat lange Barteln.
aal|Flüsse und Seen, Sargassosee im Atlantik|Würmer, Krebse, Fische|bis 1,3 m|bis 50 Jahre|Zum Laichen schwimmt er über 5000 km weit ins Meer.
flussbarsch|Seen und Flüsse in Europa|Insekten, kleine Fische|bis 50 cm|bis 20 Jahre|Er hat dunkle Streifen und rote Flossen.
stoer|Flüsse in Osteuropa|Larven, Würmer, Krebse|bis 1,2 m|bis 25 Jahre|Störe gibt es schon seit der Zeit der Dinosaurier.
wasseramsel|schnelle Bäche in Europa|Larven im Wasser|bis 18 cm|bis 8 Jahre|Sie ist der einzige Singvogel, der tauchen kann.
hoeckerschwan|Seen und Flüsse in Europa|Wasserpflanzen|bis 1,6 m, 12 kg|bis 20 Jahre|Die Jungen reiten oft auf dem Rücken der Eltern.
haubentaucher|Seen in Europa|Fische|bis 50 cm|bis 10 Jahre|Im Frühling tanzen die Paare gemeinsam auf dem Wasser.
fischadler|Seen und Flüsse weltweit|Fische|bis 60 cm, 1,7 m Flügelweite|bis 25 Jahre|Er taucht mit den Füssen voraus ins Wasser und packt den Fisch.
flusskrebs|saubere Bäche und Seen in Europa|Pflanzen, Würmer, Schnecken|bis 15 cm|bis 20 Jahre|Er lebt nur in sehr sauberem Wasser.
kammmolch|Weiher und Tümpel in Europa|Würmer, Larven, Insekten|bis 18 cm|bis 15 Jahre|Im Frühling trägt das Männchen einen gezackten Kamm auf dem Rücken.
wuerfelnatter|Flüsse und Seen, auch im Tessin|Fische|bis 1 m|bis 15 Jahre|Ihr Muster sieht aus wie viele kleine Würfel.`;
  const SB = window.HofSteckbrief || (window.HofSteckbrief = {});
  for (const z of S.trim().split("\n")){ const [id, wo, isst, gross, alt, extra] = z.split("|"); if (!SB[id]) SB[id] = { wo, isst, gross, alt, extra }; }
})();
