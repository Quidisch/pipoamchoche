/* Klassenhof · Deutsch-Aufgaben (Pipo 17.12.: «bei Deutsch will ich die allgemeine Grammatik fördern, auch Gross-/Kleinschreibung, mit tausenden Wörtern»)
   Schweizer Schreibweise (immer ss). window.HofDeutsch.neu() → { thema, vor, wort, nach, opts, richtig, loesung } */
(function(){
  "use strict";
  /* Nomen: Einzahl/Mehrzahl, nach Artikel. "-" = keine Mehrzahl */
  const NOMEN = {
    der: `Hund/Hunde Tisch/Tische Stuhl/Stühle Baum/Bäume Ball/Bälle Berg/Berge Fluss/Flüsse See/Seen Weg/Wege Zug/Züge Bus/Busse
      Vogel/Vögel Fisch/Fische Fuchs/Füchse Hase/Hasen Bär/Bären Wolf/Wölfe Löwe/Löwen Affe/Affen Elefant/Elefanten Tiger/Tiger
      Igel/Igel Esel/Esel Hahn/Hähne Frosch/Frösche Käfer/Käfer Wurm/Würmer Schmetterling/Schmetterlinge Adler/Adler Storch/Störche
      Garten/Gärten Wald/Wälder Stein/Steine Sand/- Schnee/- Regen/- Wind/Winde Himmel/Himmel Mond/Monde Stern/Sterne Planet/Planeten
      Apfel/Äpfel Kuchen/Kuchen Käse/Käse Saft/Säfte Tee/Tees Kaffee/Kaffees Zucker/- Salat/Salate Teller/Teller Löffel/Löffel
      Topf/Töpfe Becher/Becher Kühlschrank/Kühlschränke Ofen/Öfen Schrank/Schränke Teppich/Teppiche Spiegel/Spiegel Kamm/Kämme
      Schuh/Schuhe Hut/Hüte Mantel/Mäntel Rock/Röcke Pullover/Pullover Handschuh/Handschuhe Schal/Schals Knopf/Knöpfe Gürtel/Gürtel
      Lehrer/Lehrer Schüler/Schüler Freund/Freunde Bruder/Brüder Vater/Väter Onkel/Onkel Opa/Opas Nachbar/Nachbarn Bauer/Bauern
      Arzt/Ärzte König/Könige Ritter/Ritter Koch/Köche Bäcker/Bäcker Förster/Förster Maler/Maler Polizist/Polizisten Pilot/Piloten
      Kopf/Köpfe Arm/Arme Fuss/Füsse Finger/Finger Zahn/Zähne Mund/Münder Hals/Hälse Bauch/Bäuche Rücken/Rücken Daumen/Daumen
      Bleistift/Bleistifte Radiergummi/Radiergummis Spitzer/Spitzer Ordner/Ordner Rucksack/Rucksäcke Computer/Computer Bildschirm/Bildschirme
      Brief/Briefe Kalender/Kalender Morgen/Morgen Abend/Abende Tag/Tage Monat/Monate Sommer/Sommer Winter/Winter Herbst/Herbste Frühling/Frühlinge
      Montag/Montage Geburtstag/Geburtstage Urlaub/Urlaube Ausflug/Ausflüge Markt/Märkte Laden/Läden Bahnhof/Bahnhöfe Platz/Plätze
      Turm/Türme Zaun/Zäune Stall/Ställe Hof/Höfe Brunnen/Brunnen Keller/Keller Boden/Böden Dachboden/Dachböden Kamin/Kamine
      Schlüssel/Schlüssel Korb/Körbe Eimer/Eimer Hammer/Hämmer Nagel/Nägel Pinsel/Pinsel Faden/Fäden Sack/Säcke Kasten/Kästen
      Traum/Träume Witz/Witze Spass/Spässe Durst/- Hunger/- Mut/- Fehler/Fehler Satz/Sätze Text/Texte Buchstabe/Buchstaben
      Name/Namen Punkt/Punkte Preis/Preise Sieg/Siege Wunsch/Wünsche Plan/Pläne Pfad/Pfade Schritt/Schritte Sprung/Sprünge
      Wagen/Wagen Traktor/Traktoren Lastwagen/Lastwagen Hafen/Häfen Strand/Strände Kanal/Kanäle Tunnel/Tunnel
      Kürbis/Kürbisse Pilz/Pilze Strauch/Sträucher Ast/Äste Zweig/Zweige Stamm/Stämme Samen/Samen Kern/Kerne Honig/- Teig/Teige
      Biber/Biber Dachs/Dachse Hirsch/Hirsche Luchs/Luchse Steinbock/Steinböcke Hamster/Hamster Papagei/Papageien Pinguin/Pinguine Delfin/Delfine
      Hai/Haie Wal/Wale Lemur/Lemuren Schneeleopard/Schneeleoparden Panda/Pandas Gorilla/Gorillas Koala/Koalas Seehund/Seehunde Otter/Otter
      Vorhang/Vorhänge Sessel/Sessel Gang/Gänge Briefkasten/Briefkästen Abfall/- Besen/Besen
      Hamburger/Hamburger Pudding/Puddings Keks/Kekse Braten/Braten Reis/- Senf/- Pfeffer/- Knödel/Knödel
      Fussball/Fussbälle Schlitten/Schlitten Helm/Helme Rekord/Rekorde Pokal/Pokale Gegner/Gegner Spieler/Spieler Trainer/Trainer
      Gipfel/Gipfel Hügel/Hügel Felsen/Felsen Bach/Bäche Weiher/Weiher Nebel/Nebel Blitz/Blitze Donner/Donner Sturm/Stürme Hagel/-`,
    die: `Katze/Katzen Maus/Mäuse Kuh/Kühe Ziege/Ziegen Ente/Enten Gans/Gänse Biene/Bienen Ameise/Ameisen Spinne/Spinnen Schlange/Schlangen
      Eule/Eulen Taube/Tauben Möwe/Möwen Schnecke/Schnecken Raupe/Raupen Kröte/Kröten Robbe/Robben Giraffe/Giraffen Henne/Hennen
      Blume/Blumen Rose/Rosen Tulpe/Tulpen Wiese/Wiesen Pflanze/Pflanzen Birne/Birnen Kirsche/Kirschen Banane/Bananen Erdbeere/Erdbeeren
      Kartoffel/Kartoffeln Karotte/Karotten Zwiebel/Zwiebeln Tomate/Tomaten Gurke/Gurken Nuss/Nüsse Suppe/Suppen Wurst/Würste
      Milch/- Butter/- Schokolade/Schokoladen Torte/Torten Pizza/Pizzas Nudel/Nudeln Gabel/Gabeln Tasse/Tassen Flasche/Flaschen Schüssel/Schüsseln
      Pfanne/Pfannen Lampe/Lampen Tür/Türen Treppe/Treppen Wand/Wände Decke/Decken Küche/Küchen Wohnung/Wohnungen Stadt/Städte Strasse/Strassen
      Brücke/Brücken Schule/Schulen Klasse/Klassen Pause/Pausen Tafel/Tafeln Kreide/Kreiden Schere/Scheren Mappe/Mappen
      Seite/Seiten Zeile/Zeilen Frage/Fragen Antwort/Antworten Aufgabe/Aufgaben Lösung/Lösungen Note/Noten Prüfung/Prüfungen Geschichte/Geschichten
      Mutter/Mütter Schwester/Schwestern Tante/Tanten Oma/Omas Freundin/Freundinnen Lehrerin/Lehrerinnen Familie/Familien Ärztin/Ärztinnen
      Hand/Hände Nase/Nasen Zunge/Zungen Stirn/Stirnen Schulter/Schultern Zehe/Zehen Haut/Häute Wange/Wangen
      Hose/Hosen Jacke/Jacken Mütze/Mützen Socke/Socken Brille/Brillen Uhr/Uhren Tasche/Taschen Kette/Ketten Kappe/Kappen
      Sonne/Sonnen Wolke/Wolken Insel/Inseln Quelle/Quellen Höhle/Höhlen Wüste/Wüsten Welle/Wellen Küste/Küsten Alp/Alpen
      Nacht/Nächte Woche/Wochen Stunde/Stunden Minute/Minuten Zeit/Zeiten Reise/Reisen Ferien/- Feier/Feiern Party/Partys
      Bahn/Bahnen Fähre/Fähren Rakete/Raketen Kutsche/Kutschen Ampel/Ampeln Kreuzung/Kreuzungen Garage/Garagen Mauer/Mauern
      Burg/Burgen Hütte/Hütten Scheune/Scheunen Mühle/Mühlen Werkstatt/Werkstätten Bäckerei/Bäckereien Kasse/Kassen
      Kerze/Kerzen Puppe/Puppen Karte/Karten Münze/Münzen Kiste/Kisten Leiter/Leitern Säge/Sägen Schaufel/Schaufeln Zange/Zangen
      Farbe/Farben Musik/- Freude/Freuden Angst/Ängste Wut/- Idee/Ideen Hilfe/Hilfen Arbeit/Arbeiten Sprache/Sprachen Zahl/Zahlen
      Feder/Federn Wolle/- Perle/Perlen Glocke/Glocken Trommel/Trommeln Geige/Geigen Flöte/Flöten Gitarre/Gitarren Fahne/Fahnen
      Hummel/Hummeln Libelle/Libellen Fliege/Fliegen Mücke/Mücken Wespe/Wespen Forelle/Forellen Qualle/Quallen Muschel/Muscheln
      Tanne/Tannen Eiche/Eichen Birke/Birken Buche/Buchen Linde/Linden Wurzel/Wurzeln Blüte/Blüten Knospe/Knospen Beere/Beeren Traube/Trauben
      Zitrone/Zitronen Orange/Orangen Melone/Melonen Ananas/Ananas Bohne/Bohnen Erbse/Erbsen Linse/Linsen Paprika/Paprikas Sosse/Sossen
      Badewanne/Badewannen Dusche/Duschen Heizung/Heizungen Steckdose/Steckdosen Klingel/Klingeln Vase/Vasen Waage/Waagen
      Turnhalle/Turnhallen Bibliothek/Bibliotheken Post/- Apotheke/Apotheken Fabrik/Fabriken Polizei/- Feuerwehr/Feuerwehren Gemeinde/Gemeinden
      Mannschaft/Mannschaften Medaille/Medaillen Runde/Runden Strecke/Strecken Kurve/Kurven Grenze/Grenzen Landschaft/Landschaften Gegend/Gegenden`,
    das: `Haus/Häuser Kind/Kinder Pferd/Pferde Schaf/Schafe Schwein/Schweine Huhn/Hühner Reh/Rehe Kamel/Kamele Krokodil/Krokodile Nest/Nester
      Ei/Eier Brot/Brote Brötchen/Brötchen Glas/Gläser Messer/Messer Mehl/- Wasser/- Öl/Öle Gemüse/- Obst/- Eis/-
      Bett/Betten Sofa/Sofas Fenster/Fenster Dach/Dächer Zimmer/Zimmer Bad/Bäder Regal/Regale Kissen/Kissen Bild/Bilder Licht/Lichter
      Buch/Bücher Heft/Hefte Blatt/Blätter Lineal/Lineale Spiel/Spiele Rätsel/Rätsel Lied/Lieder Gedicht/Gedichte Märchen/Märchen
      Auto/Autos Velo/Velos Schiff/Schiffe Boot/Boote Flugzeug/Flugzeuge Rad/Räder Tram/Trams Taxi/Taxis Ticket/Tickets
      Dorf/Dörfer Land/Länder Feld/Felder Tal/Täler Meer/Meere Ufer/Ufer Gras/Gräser Moos/Moose Holz/Hölzer Laub/-
      Auge/Augen Ohr/Ohren Bein/Beine Knie/Knie Haar/Haare Herz/Herzen Gesicht/Gesichter Kinn/Kinne Blut/-
      Hemd/Hemden Kleid/Kleider Tuch/Tücher Band/Bänder Geschenk/Geschenke Paket/Pakete Spielzeug/Spielzeuge Seil/Seile
      Jahr/Jahre Fest/Feste Wetter/- Gewitter/Gewitter Feuer/Feuer Geld/- Ziel/Ziele Tor/Tore Team/Teams Rennen/Rennen
      Mädchen/Mädchen Baby/Babys Tier/Tiere Pony/Ponys Kaninchen/Kaninchen Kalb/Kälber Lamm/Lämmer Fohlen/Fohlen Küken/Küken
      Schloss/Schlösser Rathaus/Rathäuser Museum/Museen Kino/Kinos Hotel/Hotels Zelt/Zelte Gehege/Gehege Schwimmbad/Schwimmbäder
      Werkzeug/Werkzeuge Instrument/Instrumente Klavier/Klaviere Telefon/Telefone Tablet/Tablets Kabel/Kabel Radio/Radios Foto/Fotos
      Fass/Fässer Netz/Netze Beet/Beete Korn/Körner Stroh/- Heu/- Futter/- Gold/- Silber/-
      Eichhörnchen/Eichhörnchen Murmeltier/Murmeltiere Nashorn/Nashörner Zebra/Zebras Faultier/Faultiere Känguru/Kängurus Walross/Walrosse Insekt/Insekten
      Fleisch/- Müesli/Müesli Brötli/Brötli Gipfeli/Gipfeli Getränk/Getränke Rezept/Rezepte Frühstück/Frühstücke Abendessen/Abendessen
      Klassenzimmer/Klassenzimmer Pult/Pulte Etui/Etuis Zeugnis/Zeugnisse Diktat/Diktate Thema/Themen Beispiel/Beispiele Wörterbuch/Wörterbücher
      Gebirge/Gebirge Gewässer/Gewässer Gestein/Gesteine Eisen/- Wappen/Wappen Abenteuer/Abenteuer Geheimnis/Geheimnisse Ende/Enden`
  };
  /* Verben: Grundform/ich-Gegenwart/ich-Vergangenheit */
  const VERBEN = `gehen/gehe/ging kommen/komme/kam laufen/laufe/lief rennen/renne/rannte springen/springe/sprang schwimmen/schwimme/schwamm fahren/fahre/fuhr
    fliegen/fliege/flog sehen/sehe/sah lesen/lese/las schreiben/schreibe/schrieb singen/singe/sang trinken/trinke/trank essen/esse/ass schlafen/schlafe/schlief
    finden/finde/fand helfen/helfe/half geben/gebe/gab nehmen/nehme/nahm sprechen/spreche/sprach treffen/treffe/traf werfen/werfe/warf
    ziehen/ziehe/zog sitzen/sitze/sass stehen/stehe/stand liegen/liege/lag rufen/rufe/rief fallen/falle/fiel halten/halte/hielt
    tragen/trage/trug waschen/wasche/wusch backen/backe/backte bringen/bringe/brachte denken/denke/dachte wissen/weiss/wusste
    beissen/beisse/biss reiten/reite/ritt streiten/streite/stritt schneiden/schneide/schnitt greifen/greife/griff pfeifen/pfeife/pfiff
    steigen/steige/stieg bleiben/bleibe/blieb schreien/schreie/schrie leihen/leihe/lieh
    giessen/giesse/goss schliessen/schliesse/schloss riechen/rieche/roch frieren/friere/fror verlieren/verliere/verlor
    beginnen/beginne/begann gewinnen/gewinne/gewann vergessen/vergesse/vergass messen/messe/mass 
    spielen/spiele/spielte lachen/lache/lachte malen/male/malte bauen/baue/baute kaufen/kaufe/kaufte suchen/suche/suchte machen/mache/machte
    lernen/lerne/lernte hören/höre/hörte sagen/sage/sagte fragen/frage/fragte zeigen/zeige/zeigte holen/hole/holte wohnen/wohne/wohnte
    kochen/koche/kochte putzen/putze/putzte tanzen/tanze/tanzte turnen/turne/turnte rechnen/rechne/rechnete zählen/zähle/zählte
    pflanzen/pflanze/pflanzte ernten/ernte/erntete füttern/füttere/fütterte streicheln/streichle/streichelte hüpfen/hüpfe/hüpfte
    klettern/klettere/kletterte wandern/wandere/wanderte warten/warte/wartete arbeiten/arbeite/arbeitete antworten/antworte/antwortete
    öffnen/öffne/öffnete reden/rede/redete baden/bade/badete leben/lebe/lebte lieben/liebe/liebte glauben/glaube/glaubte
    hoffen/hoffe/hoffte schauen/schaue/schaute brauchen/brauche/brauchte drehen/drehe/drehte nähen/nähe/nähte sägen/säge/sägte
    hämmern/hämmere/hämmerte angeln/angle/angelte sammeln/sammle/sammelte basteln/bastle/bastelte segeln/segle/segelte
    träumen/träume/träumte weinen/weine/weinte stellen/stelle/stellte legen/lege/legte decken/decke/deckte wecken/wecke/weckte
    packen/packe/packte schicken/schicke/schickte drucken/drucke/druckte klopfen/klopfe/klopfte 
    hacken/hacke/hackte melken/melke/melkte mähen/mähe/mähte säen/säe/säte jagen/jage/jagte retten/rette/rettete
    rollen/rolle/rollte kleben/klebe/klebte schmücken/schmücke/schmückte zeichnen/zeichne/zeichnete rutschen/rutsche/rutschte
    schaukeln/schaukle/schaukelte flüstern/flüstere/flüsterte schütteln/schüttle/schüttelte erzählen/erzähle/erzählte besuchen/besuche/besuchte
    reisen/reise/reiste fischen/fische/fischte schenken/schenke/schenkte lösen/löse/löste üben/übe/übte
    brechen/breche/brach heben/hebe/hob schieben/schiebe/schob wachsen/wachse/wuchs
    graben/grabe/grub lassen/lasse/liess wiegen/wiege/wog binden/binde/band `;
  /* Adjektive: Grundform/Vergleich/Höchststufe (ohne «am») */
  const ADJ = `gross/grösser/grössten klein/kleiner/kleinsten alt/älter/ältesten jung/jünger/jüngsten lang/länger/längsten kurz/kürzer/kürzesten
    warm/wärmer/wärmsten kalt/kälter/kältesten stark/stärker/stärksten schwach/schwächer/schwächsten hoch/höher/höchsten nah/näher/nächsten
    gut/besser/besten viel/mehr/meisten gern/lieber/liebsten arm/ärmer/ärmsten scharf/schärfer/schärfsten klug/klüger/klügsten
    schnell/schneller/schnellsten langsam/langsamer/langsamsten laut/lauter/lautesten leise/leiser/leisesten hell/heller/hellsten
    dunkel/dunkler/dunkelsten schön/schöner/schönsten müde/müder/müdesten wild/wilder/wildesten weich/weicher/weichsten hart/härter/härtesten
    leicht/leichter/leichtesten schwer/schwerer/schwersten breit/breiter/breitesten schmal/schmaler/schmalsten dick/dicker/dicksten
    dünn/dünner/dünnsten tief/tiefer/tiefsten flach/flacher/flachsten nass/nasser/nassesten trocken/trockener/trockensten
    frisch/frischer/frischesten süss/süsser/süssesten sauer/saurer/sauersten bitter/bitterer/bittersten salzig/salziger/salzigsten
    lustig/lustiger/lustigsten traurig/trauriger/traurigsten fröhlich/fröhlicher/fröhlichsten mutig/mutiger/mutigsten fleissig/fleissiger/fleissigsten
    freundlich/freundlicher/freundlichsten wichtig/wichtiger/wichtigsten richtig/richtiger/richtigsten einfach/einfacher/einfachsten
    sauber/sauberer/saubersten schmutzig/schmutziger/schmutzigsten bunt/bunter/buntesten ruhig/ruhiger/ruhigsten neu/neuer/neuesten
    teuer/teurer/teuersten billig/billiger/billigsten reich/reicher/reichsten spannend/spannender/spannendsten weit/weiter/weitesten
    früh/früher/frühesten spät/später/spätesten glatt/glatter/glattesten rund/runder/rundesten eng/enger/engsten stolz/stolzer/stolzesten
    gesund/gesünder/gesündesten krank/kränker/kränksten dumm/dümmer/dümmsten grob/gröber/gröbsten
    sicher/sicherer/sichersten gefährlich/gefährlicher/gefährlichsten bekannt/bekannter/bekanntesten nett/netter/nettesten
    feucht/feuchter/feuchtesten heiss/heisser/heissesten kühl/kühler/kühlsten mild/milder/mildesten sanft/sanfter/sanftesten
    still/stiller/stillsten klar/klarer/klarsten fein/feiner/feinsten satt/satter/sattesten wach/wacher/wachsten`;

  const N = []; for (const [art, s] of Object.entries(NOMEN)) for (const e of s.trim().split(/\s+/)){ const [w, m] = e.split("/"); N.push({ art, w, m: m === "-" ? null : m }); }
  const V = VERBEN.trim().split(/\s+/).map(e => { const [g, ich, prae] = e.split("/"); return { g, ich, prae }; });
  const A = ADJ.trim().split(/\s+/).map(e => { const [g, k, s] = e.split("/"); return { g, k, s }; });
  const zuf = l => l[Math.floor(Math.random() * l.length)];
  const misch = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const drei = (richtig, falsch) => misch([richtig, ...misch([...new Set(falsch)].filter(f => f && f !== richtig)).slice(0, 2)]);
  const klein = w => w.charAt(0).toLowerCase() + w.slice(1), gross = w => w.charAt(0).toUpperCase() + w.slice(1);
  const UML = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };
  const umlaut = w => { const i = Math.max(w.lastIndexOf("a"), w.lastIndexOf("o"), w.lastIndexOf("u")); if (i < 0 || (w[i] === "u" && w[i - 1] === "a")) return w; return w.slice(0, i) + UML[w[i]] + w.slice(i + 1); };
  const ohneUml = w => w.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/Ä/g, "A").replace(/Ö/g, "O").replace(/Ü/g, "U");
  const AKK = { der: "den", die: "die", das: "das" }, EIN = { der: "ein", die: "eine", das: "ein" };

  /* Pipo 18.12.: «bei den Deutschübungen auf Satzbau und Rechtschreibung schauen» → nur Sätze, die Sinn ergeben */
  const ABSTRAKT = new Set("Traum Witz Spass Fehler Satz Text Name Punkt Preis Sieg Wunsch Plan Schritt Sprung Morgen Abend Tag Monat Sommer Winter Herbst Frühling Montag Geburtstag Urlaub Ausflug Rekord Freude Angst Idee Hilfe Arbeit Sprache Zahl Zeit Reise Nacht Woche Stunde Minute Pause Frage Antwort Aufgabe Lösung Note Prüfung Geschichte Feier Party Jahr Fest Ziel Thema Beispiel Geheimnis Ende Abenteuer Rennen Diktat Gewitter Donner Blitz Nebel Wind Sturm Runde Strecke Grenze Gegend Landschaft Gemeinde Mannschaft Familie Klasse Seite Zeile Rezept Frühstück Abendessen Kurve Licht Gegner Team Spiel Lied Gedicht Märchen Rätsel Musik".split(" "));
  /* Verben, die in «Wir wollen heute …» und «Beim … bin ich gut» passen */
  const TUN = "gehen laufen rennen springen schwimmen fahren fliegen lesen schreiben singen essen trinken schlafen helfen sprechen reiten pfeifen klettern wandern spielen lachen malen bauen kochen putzen tanzen turnen rechnen zählen pflanzen ernten angeln sammeln basteln segeln backen nähen sägen hämmern zeichnen rutschen schaukeln erzählen reisen fischen üben baden hüpfen lernen arbeiten mähen melken säen giessen gewinnen streicheln füttern denken flüstern werfen"
    .split(" ").map(g => V.find(v => v.g === g)).filter(Boolean);
  /* Zu jedem Adjektiv ein passender Satzanfang */
  const WER = { gross: "Der Elefant", klein: "Die Maus", alt: "Der Baum", jung: "Das Fohlen", lang: "Der Weg", kurz: "Die Pause", warm: "Die Suppe", kalt: "Das Wasser", stark: "Der Bär", schwach: "Das Küken", hoch: "Der Turm", nah: "Das Dorf", gut: "Der Kuchen", arm: "Die Familie", scharf: "Das Messer", klug: "Die Eule", schnell: "Das Pferd", langsam: "Die Schnecke", laut: "Der Hahn", leise: "Die Katze", hell: "Die Lampe", dunkel: "Die Nacht", schön: "Die Blume", müde: "Das Kind", wild: "Der Wolf", weich: "Das Kissen", hart: "Der Stein", leicht: "Die Feder", schwer: "Der Sack", breit: "Der Fluss", schmal: "Der Pfad", dick: "Der Stamm", dünn: "Der Faden", tief: "Der See", flach: "Der Weiher", nass: "Die Wiese", trocken: "Das Heu", frisch: "Das Brot", süss: "Der Honig", sauer: "Die Zitrone", bitter: "Der Tee", salzig: "Das Meer", lustig: "Der Witz", traurig: "Das Lied", fröhlich: "Das Mädchen", mutig: "Der Ritter", fleissig: "Die Biene", freundlich: "Die Lehrerin", wichtig: "Die Prüfung", richtig: "Die Antwort", einfach: "Die Aufgabe", sauber: "Der Stall", schmutzig: "Der Boden", bunt: "Der Schmetterling", ruhig: "Der Wald", neu: "Das Velo", teuer: "Das Auto", billig: "Der Apfel", reich: "Der König", spannend: "Die Geschichte", weit: "Die Reise", früh: "Es ist noch", spät: "Es ist schon", glatt: "Das Eis", rund: "Der Ball", eng: "Die Treppe", stolz: "Der Pfau", gesund: "Das Gemüse", krank: "Der Hund", dumm: "Die Idee", grob: "Der Sand", sicher: "Die Brücke", gefährlich: "Die Strasse", bekannt: "Das Märchen", nett: "Der Nachbar", feucht: "Das Moos", heiss: "Der Ofen", kühl: "Der Keller", mild: "Das Wetter", sanft: "Das Pony", still: "Der Weiher", klar: "Die Quelle", fein: "Das Mehl", satt: "Die Katze", wach: "Die Eule" };
  /* Hier sind zwei Formen richtig (glätter/glatter usw.), darum keine Steigerungs-Aufgabe */
  const ZWEI = new Set(["glatt", "nass", "schmal", "gesund"]);
  const TYPEN = {
    artikel(){ const n = zuf(N); return { thema: "der, die oder das?", vor: "", wort: "?", nach: " " + n.w, opts: ["der", "die", "das"], richtig: n.art, loesung: `${n.art} ${n.w}` }; },
    mehrzahl(){ const n = zuf(N.filter(n => n.m)), w = n.w, e = w.endsWith("e");
      const falsch = [w + (e ? "n" : "e"), w + "s", w + (e ? "s" : "en"), umlaut(w) + "e", umlaut(w) + "er", w + "er", ohneUml(n.m), w];
      return { thema: "Mehrzahl", vor: `${n.art} ${w} → die `, wort: "?", nach: "", opts: drei(n.m, falsch), richtig: n.m, loesung: `${n.art} ${w}, die ${n.m}` }; },
    grossNomen(){ const n = zuf(N), ding = n.m && !ABSTRAKT.has(n.w);
      const satz = zuf(ding ? [[`Ich sehe ${AKK[n.art]} `, "."], [`Dort ist ${EIN[n.art]} `, "."], [`Wo ist ${n.art} `, "?"], [`Wir suchen ${AKK[n.art]} `, "."]]
        : [[`Wir sprechen heute über ${AKK[n.art]} `, "."], [`Was weisst du über ${AKK[n.art]} `, "?"]]);
      return { thema: "Gross oder klein?", vor: satz[0], wort: "?", nach: satz[1], opts: misch([n.w, klein(n.w)]), richtig: n.w, loesung: `${satz[0]}${n.w}${satz[1]} (Nomen schreibt man gross)` }; },
    grossVerb(){ const v = zuf(TUN), satz = zuf([["Wir wollen heute ", "."], ["Kannst du gut ", "?"], ["Ich möchte gern ", "."], ["Morgen werden wir ", "."]]);
      return { thema: "Gross oder klein?", vor: satz[0], wort: "?", nach: satz[1], opts: misch([v.g, gross(v.g)]), richtig: v.g, loesung: `${satz[0]}${v.g}${satz[1]} (Verben schreibt man klein)` }; },
    grossNominal(){ const v = zuf(TUN), satz = zuf([["Beim ", " bin ich gut."], ["Das ", " macht mir Spass."], ["Zum ", " brauche ich Zeit."], ["Vom vielen ", " bin ich müde."]]);
      return { thema: "Gross oder klein?", vor: satz[0], wort: "?", nach: satz[1], opts: misch([gross(v.g), v.g]), richtig: gross(v.g), loesung: `${satz[0]}${gross(v.g)}${satz[1]} (nach «beim», «das», «zum», «vom» wird das Verb zum Nomen)` }; },
    grossAdj(){ const a = zuf(A.filter(a => WER[a.g])), w = WER[a.g], satz = w.startsWith("Es ") ? [w + " ", "."] : zuf([[`${w} ist `, "."], [`Ist ${klein(w)} `, "?"]]);
      return { thema: "Gross oder klein?", vor: satz[0], wort: "?", nach: satz[1], opts: misch([a.g, gross(a.g)]), richtig: a.g, loesung: `${satz[0]}${a.g}${satz[1]} (Adjektive schreibt man klein)` }; },
    wortart(){ const r = Math.random(), x = r < .4 ? { w: zuf(N).w, a: "Nomen" } : r < .7 ? { w: zuf(V).g, a: "Verb" } : { w: zuf(A.filter(a => WER[a.g])).g, a: "Adjektiv" };
      return { thema: "Welche Wortart?", vor: "", wort: x.w, nach: "", opts: ["Nomen", "Verb", "Adjektiv"], richtig: x.a, loesung: `«${x.w}» ist ein ${x.a}` }; },
    vergangenheit(){ const v = zuf(V), stamm = v.g.replace(/e?n$/, ""), sch = v.ich.replace(/e$/, "");
      const falsch = [stamm + "te", stamm + "ete", v.ich, sch + "t", v.prae.endsWith("te") ? stamm.replace(/i/, "a") : stamm + "e"];
      return { thema: "Vergangenheit", vor: `Heute: ich ${v.ich}. Gestern: ich `, wort: "?", nach: ".", opts: drei(v.prae, falsch), richtig: v.prae, loesung: `ich ${v.ich}, ich ${v.prae}` }; },
    zeitform(){ const v = zuf(V), r = Math.floor(Math.random() * 3), form = [`ich ${v.ich}`, `ich ${v.prae}`, `ich werde ${v.g}`][r], name = ["Gegenwart", "Vergangenheit", "Zukunft"][r];
      return { thema: "Welche Zeitform?", vor: "", wort: form, nach: "", opts: ["Gegenwart", "Vergangenheit", "Zukunft"], richtig: name, loesung: `«${form}» ist ${name}` }; },
    steigerung(){ const a = zuf(A.filter(a => !ZWEI.has(a.g))), hoechst = Math.random() < .5;
      if (hoechst) return { thema: "Steigerung", vor: `${a.g}, ${a.k}, am `, wort: "?", nach: "", opts: drei(a.s, [a.g + "sten", a.g + "esten", ohneUml(a.s), a.k + "sten", umlaut(a.g) + "sten"]), richtig: a.s, loesung: `${a.g}, ${a.k}, am ${a.s}` };
      return { thema: "Steigerung", vor: `${a.g}, `, wort: "?", nach: `, am ${a.s}`, opts: drei(a.k, [a.g + "er", ohneUml(a.k), umlaut(a.g) + "er", "mehr " + a.g, a.g + "erer"]), richtig: a.k, loesung: `${a.g}, ${a.k}, am ${a.s}` }; }
  };
  /* Gross/Klein kommt am häufigsten (Pipo) */
  const GEWICHT = [["grossNomen", 3], ["grossVerb", 2], ["grossNominal", 2], ["grossAdj", 2], ["artikel", 2], ["mehrzahl", 2], ["wortart", 2], ["vergangenheit", 2], ["zeitform", 1], ["steigerung", 2]];
  function neu(){ let r = Math.random() * GEWICHT.reduce((s, [, g]) => s + g, 0); for (const [t, g] of GEWICHT){ if ((r -= g) < 0) return TYPEN[t](); } return TYPEN.artikel(); }
  window.HofDeutsch = { neu, anzahl: () => N.length + V.length + A.length, _N: N, _V: V, _A: A, _TYPEN: TYPEN };
})();
