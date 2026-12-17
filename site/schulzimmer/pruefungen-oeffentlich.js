/* Veröffentlichte Übungsprüfungen (Pipo 1.12.): für alle frei zugänglich (ohne Passwort).
   Aufbau einer Aufgabe: { typ, auftrag?, punkte?, tipp?, ...Felder des Typs } (siehe pruefung-aufgaben.js).
   stufe: "5. Klasse" zeigt die Klassenstufe als Etikett, sterne: 1–3 die Schwierigkeit. offline: true blendet eine Übungsprüfung aus, ohne sie zu löschen.
   karte: true / false = vor dem Start ein Fenster «Mit Karte» / «Ohne Karte» (und ein Etikett auf der Karte).
   vergangen: true = im Schülerbereich unten im aufklappbaren Reiter «Vergangene» (bleibt lösbar).
   test: true = Pipo testet zuerst: im Klassenzimmer sichtbar (Etikett «Test»), im Schülerbereich nur über den direkten Link /schueler/#test-<id>, zählt nicht für «Ø aller».
   Rechnen: mehrere Lücken in einer Zeile mit «| 8; 10» (Lösungen mit ; trennen); fest: true = Zeilen beim Wiederholen nicht mischen (Auswahl: Antworten in der geschriebenen Reihenfolge).
   Neue Prüfung: eindeutige id. Pipo schickt ein Foto oder Dokument, daraus wird hier eine Prüfung. */
"use strict";
window.PRUEFUNGEN_OEFFENTLICH = [
 {
  id: "pub-mathe-division-1",
  vergangen: true, /* Pipo 4.12.: im Schülerbereich unter «Vergangene» */
  stufe: "5. Klasse",
  sterne: 1,
  name: "Schriftliche Division",
  fach: "Mathematik",
  thema: "Dreistellige Zahlen durch einstellige Zahlen teilen",
  tasks: [
   { typ: "division", a: "896", b: "7", tipp: "Wie oft passt die 7 in die 8? Schreib das Ergebnis oben hin, rechne 1 · 7 und ziehe ab." },
   { typ: "division", a: "672", b: "4" },
   { typ: "division", a: "936", b: "6", tipp: "Ganz am Schluss muss 0 herauskommen." },
   { typ: "division", a: "714", b: "7", tipp: "Passt die 7 nicht in die Zahl, schreibst du eine 0 ins Ergebnis und holst die nächste Ziffer herunter." },
   { typ: "rechnen", auftrag: "Rechne im Kopf.", liste: "56 : 7\n81 : 9\n64 : 8\n120 : 4\n__ : 6 = 9" }
  ]
 },
 {
  id: "pub-deutsch-nomen-1",
  offline: true, /* Pipo 1.12.: vorläufig offline, Inhalt bleibt hier */
  name: "Nomen und Artikel",
  fach: "Deutsch",
  thema: "Nomen erkennen, bestimmte und unbestimmte Artikel",
  tasks: [
   { typ: "wortgitter", auftrag: "Im Wortgitter sind 6 Nomen versteckt. Finde sie.", woerter: "König\nMonster\nAuto\nHase\nTisch\nBlume", groesse: "10", richtung: "einfach",
     tipp: "Die Wörter stehen von links nach rechts oder von oben nach unten. Tippe den ersten und den letzten Buchstaben an." },
   { typ: "lueckentext", text: "Vor ein Nomen kann man einen [Artikel] schreiben. *Der, die* und *das* sind [bestimmte Artikel]. *Ein, eine* sind [unbestimmte Artikel].", bausteine: true, extra: "Punkt, Pronomen" },
   { typ: "sortieren", auftrag: "Ist es ein Nomen, ein Verb oder ein Adjektiv?", gruppen: "Nomen, Verb, Adjektiv", woerter: "Hund = Nomen\nspringen = Verb\ngross = Adjektiv\nSchule = Nomen\nlachen = Verb\nleise = Adjektiv\nFreund = Nomen\nschreiben = Verb" },
   { typ: "auswahl", fragen: "Welches Wort ist ein Nomen?\n* Fenster\n- schnell\n- rennen\n- unter\n\nWelcher Artikel passt zu «Sonne»?\n* die\n- der\n- das" },
   { typ: "eingabe", auftrag: "Schreibe den bestimmten Artikel.", fragen: "___ Baum = der\n___ Katze = die\n___ Buch = das\n___ Löffel = der" }
  ]
 },
 {
  id: "pub-mathe-division-2",
  vergangen: true, /* Pipo 4.12.: im Schülerbereich unter «Vergangene» */
  stufe: "5. Klasse",
  sterne: 2,
  name: "Division mit zweistelligem Teiler",
  fach: "Mathematik",
  thema: "4- bis 6-stellige Zahlen durch zweistellige Zahlen teilen",
  tasks: [
   { typ: "division", a: "1176", b: "24", tipp: "Überschlage zuerst: Wie oft passt der Teiler ungefähr hinein? Runde ihn dazu auf einen Zehner." },
   { typ: "division", a: "3648", b: "38" },
   { typ: "division", a: "25935", b: "35" },
   { typ: "division", a: "34036", b: "67" },
   { typ: "division", a: "151105", b: "47" },
   { typ: "division", a: "511812", b: "84" }
  ]
 },
 {
  id: "pub-mathe-division-3",
  vergangen: true, /* Pipo 4.12.: im Schülerbereich unter «Vergangene» */
  stufe: "5. Klasse",
  sterne: 3,
  name: "Division mit dreistelligem Teiler",
  fach: "Mathematik",
  thema: "4- bis 6-stellige Zahlen durch dreistellige Zahlen teilen",
  tasks: [
   { typ: "division", a: "4750", b: "125", tipp: "Überschlage zuerst: Runde den Teiler auf einen Hunderter und schätze, wie oft er hineinpasst." },
   { typ: "division", a: "9202", b: "214" },
   { typ: "division", a: "23408", b: "308" },
   { typ: "division", a: "95735", b: "467" },
   { typ: "division", a: "429012", b: "153" },
   { typ: "division", a: "624024", b: "729" }
  ]
 },
 {
  id: "pub-franz-disdonc-u1",
  vergangen: true, /* Pipo 4.12.: im Schülerbereich unter «Vergangene» */
  name: "Dis donc! Unité 1",
  stufe: "5. Klasse", /* Pipo: Unité 1 = 5. Klasse, Unité 2 = 6. Klasse */
  fach: "Französisch",
  thema: "Schulsachen, Artikel, Wochentage, Schulfächer und was man darin macht",
  tasks: [
   { typ: "paare", auftrag: "Les affaires scolaires: Was gehört zusammen?",
     paare: "le livre = das Buch\nla règle = das Lineal\nle classeur = der Ordner\nle cahier = das Heft\nle crayon = der Bleistift\nle stylo = der Kugelschreiber\nla gomme = der Gummi\nla trousse = das Etui" },
   { typ: "eingabe", auftrag: "Schreibe das französische Wort mit dem bestimmten Artikel (le, la oder l').",
     tipp: "Vor einem Vokal steht l', zum Beispiel l'école.",
     fragen: "der Tisch = la table\nder Stuhl = la chaise\ndie Wandtafel = le tableau noir\ndie Schultasche = le cartable\ndie Schule = l'école\ndie Agenda = l'agenda" },
   { typ: "sortieren", auftrag: "Masculin oder féminin? Ordne die Nomen zu.",
     tipp: "Denk an den Artikel: le und un sind masculin, la und une sind féminin.",
     gruppen: "masculin, féminin",
     woerter: "crayon = masculin\nstylo = masculin\ncahier = masculin\nlivre = masculin\nclasseur = masculin\ncartable = masculin\nagenda = masculin\ntrousse = féminin\ngomme = féminin\nrègle = féminin\ntable = féminin\nchaise = féminin\nécole = féminin" },
   { typ: "lueckentext", auftrag: "Setze den richtigen Artikel ein: le, la, l', un oder une.", bausteine: true, extra: "le, la, une",
     text: "Range [le] crayon. Ouvre [la] trousse. Prends [le] cahier. Range [la] gomme.\n\n[l']école – [une] école\n\n[le] cartable – [un] cartable\n\n[l']agenda – [un] agenda\n\n[la] table – [une] table" },
   { typ: "richtigfalsch", auftrag: "Les articles: Richtig oder falsch?",
     aussagen: "R: «l'» steht vor Nomen, die mit einem Vokal beginnen.\nF: Nomen mit «l'» sind immer weiblich.\nR: «un» ist der unbestimmte Artikel für männliche Nomen.\nF: «une» gehört zu masculin.\nR: «la table» heisst «der Tisch».\nR: Im Englischen gibt es die Artikel «the» und «a»/«an»." },
   { typ: "reihenfolge", auftrag: "Les jours de la semaine: Bring die Wochentage in die richtige Reihenfolge. Beginne mit Montag.", nebeneinander: false,
     teile: "lundi\nmardi\nmercredi\njeudi\nvendredi\nsamedi\ndimanche" },
   { typ: "eingabe", auftrag: "Schreibe den Wochentag auf Französisch.", tipp: "Wochentage schreibt man im Französischen klein.",
     fragen: "Montag = lundi\nDienstag = mardi\nMittwoch = mercredi\nDonnerstag = jeudi\nFreitag = vendredi\nSamstag = samedi\nSonntag = dimanche" },
   { typ: "paare", auftrag: "Les matières scolaires: Welches Schulfach ist das?",
     paare: "l'allemand = Deutsch\nle français = Französisch\nl'anglais = Englisch\nles maths = Mathematik\nla géo = Geografie\nl'histoire = Geschichte\nla musique = Musik\nle dessin = Zeichnen\nla gym = Turnen" },
   { typ: "paare", auftrag: "Que fais-tu à l'école? Was machst du in welchem Fach?",
     paare: "les maths = calculer\nla musique = chanter\nl'allemand = réciter un poème\nles sciences de la nature = expérimenter\nles ACM = tricoter et bricoler\nl'histoire = visiter un musée\nle dessin = dessiner\nla gym = sauter et grimper" },
   { typ: "eingabe", auftrag: "Schreibe das Verb auf Französisch.",
     fragen: "rechnen = calculer\nzeichnen = dessiner\nsingen = chanter\nexperimentieren = expérimenter" },
   { typ: "sortieren", auftrag: "Une stratégie lexicale: Gruppiere die Wörter in Wortfelder.",
     gruppen: "Schulfächer, Schulsachen, Wochentage",
     woerter: "la géo = Schulfächer\nle français = Schulfächer\nla gym = Schulfächer\nl'allemand = Schulfächer\nles mathématiques = Schulfächer\nle cahier = Schulsachen\nla gomme = Schulsachen\nle stylo = Schulsachen\nle classeur = Schulsachen\nla trousse = Schulsachen\nlundi = Wochentage\nmercredi = Wochentage\ndimanche = Wochentage" },
   { typ: "paare", auftrag: "Langage de classe: Was heisst das?",
     paare: "Chouette, c'est la rentrée! = Toll, es ist Schulanfang!\nZut, c'est la rentrée! = Oje, es ist Schulanfang!\nJ'ai une question. = Ich habe eine Frage.\nMettez-vous à deux. = Arbeitet zu zweit.\nOuvrez le livre. = Öffnet das Buch.\nÉcoutez. = Hört zu.\nÉcrivez. = Schreibt.\nVenez au tableau noir. = Kommt an die Wandtafel." }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-1",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 1,
  thema: "Dopplungen, tz/ck und langes ie: einsetzen und zuordnen",
  tasks: [
   { typ: "lueckentext", auftrag: "f oder ff? Setze ein. Prüfe mit den Silben: Af-fen.", bausteine: true,
     tipp: "Nach einem kurzen Selbstlaut hörst du beim Klatschen zwei Silben mit dem gleichen Laut: of-fen. Dann schreibst du ff.",
     text: "A[ff]en · Ta[f]el · gi[f]tig · anru[f]en · schla[f]en · Schi[ff]e · o[ff]en · Stra[f]e · O[f]en · ga[ff]en · Prü[f]ung · ho[ff]en · Ko[ff]er · Tele[f]on" },
   { typ: "lueckentext", auftrag: "t oder tt? Setze ein.", bausteine: true,
     text: "be[tt]eln · heu[t]e · rü[tt]eln · Mo[t]or · fü[tt]ern · rich[t]ig · Dok[t]or · schü[tt]eln · Kar[t]e · Spli[tt]er · saf[t]ig · Trak[t]or · Gewi[tt]er · Pla[tt]e" },
   { typ: "paare", auftrag: "Welche zwei Silben gehören zusammen?",
     paare: "Prü = fung\nRu = he\nmüs = sen\nschrei = ben\nfal = len\nim = mer\nSchu = le\nTas = se\nschla = fen" },
   { typ: "lueckentext", auftrag: "k oder ck? Setze ein.", bausteine: true,
     tipp: "ck steht nur nach einem kurzen Selbstlaut: Ja-cke. Nach l, n, r steht nie ck: mer-ken.",
     text: "mer[k]en · Ja[ck]e · wel[k]en · He[ck]e · Gur[k]e · bü[ck]en · schen[k]en · So[ck]en · Ha[k]en · spi[ck]en · A[ck]er · Ke[k]s" },
   { typ: "lueckentext", auftrag: "z oder tz, k oder ck? Setze ein.", bausteine: true,
     tipp: "tz und ck stehen nur nach einem kurzen Selbstlaut: Mü-tze, Rü-cken. Nach l, n, r und nach einem langen Laut schreibst du z oder k: Hol-z, wer-ken, Kreu-z.",
     text: "Rü[ck]en · Hol[z] · Mü[tz]e · wer[k]en · schle[ck]en · Kreu[z] · wi[tz]ig · Inse[k]ten · bese[tz]en · anhei[z]en · schlu[ck]en · Pil[z]" },
   { typ: "lueckentext", auftrag: "Ein Sommergewitter: Was gehört in die Lücken?", bausteine: true,
     text: "Im August ist eine grosse Hi[tz]e. Bald kommen di[ck]e Wolken am Hi[mm]el auf. Schon zu[ck]en die ersten Bli[tz]e. Ra[ss]ig suchen wir in einer Hü[tt]e Unterschlupf. Draussen ro[ll]en die Do[nn]er. Die Mu[tt]er kocht eine heisse Su[pp]e." },
   { typ: "lueckentext", auftrag: "ie oder i? Setze ein.", bausteine: true,
     tipp: "Hörst du ein langes i, schreibst du meistens ie: l-ie-gen. Ein kurzes i schreibst du nur i: s-i-ngen.",
     text: "l[ie]gen · s[i]ngen · fl[ie]gen · w[i]nken · d[ie]nen · l[ie]ben · n[i]cken · kr[ie]chen · r[ie]chen · sp[ie]len · tr[i]nken · Z[ie]gen" },
   { typ: "lueckentext", auftrag: "Die Diebe: Welche Buchstaben fehlen? Setze ein.", bausteine: true, extra: "s, m, t, p, i, z",
     text: "In unserer Stra[ss]e pa[ss]ieren intere[ss]ante Dinge. Manche Sachen ko[mm]en abhanden. Der Schli[tt]en stand am Morgen nicht im Tre[pp]enhaus. Die Zeitungen l[ie]gen nicht im Milchkasten. Sind das D[ie]be? Nein, drei Kinder haben das gemacht. Sie dachten, dieser Streich sei wi[tz]ig." }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-2",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Dopplungen, tz/ck und langes ie: selber schreiben",
  tasks: [
   { typ: "eingabe", auftrag: "Schreibe die Er-Form. Die Dopplung bleibt, auch wenn du sie nicht mehr hörst.",
     tipp: "murren → er murrt: Das rr bleibt.",
     fragen: "murren: er … = murrt\nzerren: er … = zerrt\nknurren: er … = knurrt\nsperren: er … = sperrt\nirren: er … = irrt\nschwimmen: er … = schwimmt\nsummen: er … = summt\nkrümmen: er … = krümmt\nklemmen: er … = klemmt\nkommen: er … = kommt" },
   { typ: "eingabe", auftrag: "ie oder i? Schreibe die Er-Form. Das ie bleibt.",
     fragen: "spielen: er … = spielt\nzielen: er … = zielt\nmarschieren: er … = marschiert\noperieren: er … = operiert\nfliehen: er … = flieht\nziehen: er … = zieht\nfilmen: er … = filmt\nschimpfen: er … = schimpft\ntrinken: er … = trinkt\ngrinsen: er … = grinst" },
   { typ: "eingabe", auftrag: "Schreibe die Du-Form.",
     fragen: "liegen: du … = liegst\nsingen: du … = singst\nfliegen: du … = fliegst\nwinken: du … = winkst\ndienen: du … = dienst\nlieben: du … = liebst\nnicken: du … = nickst\nkriechen: du … = kriechst" },
   { typ: "eingabe", auftrag: "Setze die Adjektive in die Vergleichsform (am …sten).",
     tipp: "Schreibe «am» auch hin: am schönsten. Die Dopplung bleibt: dünn → am dünnsten.",
     fragen: "gross: am … = am grössten\nschnell: am … = am schnellsten\ndünn: am … = am dünnsten\ndick: am … = am dicksten\nhell: am … = am hellsten\nschlimm: am … = am schlimmsten\ndürr: am … = am dürrsten\nstill: am … = am stillsten" },
   { typ: "lueckentext", auftrag: "Karin: Da haben sich Buchstaben versteckt. Schreibe i oder ie.", bausteine: false,
     text: "Die K[i]nder sp[ie]len auf der grossen W[ie]se. Peter spr[i]ngt ganz fl[i]nk herum. Kar[i]n ist traur[i]g. Sie darf nicht m[i]tsp[ie]len. Zwei junge Z[ie]gen l[ie]gen in der prallen Sonne. Karin streichelt s[ie]." },
   { typ: "eingabe", auftrag: "Die Selbstlaute sind vertauscht. Schreibe den Satz richtig.",
     fragen: "Das Fanstar ast affan. = Das Fenster ist offen.\nOr hot hooto longo golornt. = Er hat heute lange gelernt.\nUbur ur ust ummur nuch uufgurugt. = Aber er ist immer noch aufgeregt.\nSiini Mittir bringt Mirkis iini Tissi Milch. = Seine Mutter bringt Markus eine Tasse Milch." },
   { typ: "eingabe", auftrag: "Diese Sätze sind rückwärts geschrieben. Schreibe sie richtig.",
     fragen: ".redniK nebeis neleips eseiW red fuA = Auf der Wiese spielen sieben Kinder.\n.edieW red fua ehüK nehets suaH med retniH = Hinter dem Haus stehen Kühe auf der Weide.\n.nedeirfuz nesarg negeiZ iewZ = Zwei Ziegen grasen zufrieden." },
   { typ: "reihenfolge", auftrag: "Die Silben sind durcheinander. Bring sie in die richtige Reihenfolge.",
     teile: "Ras\nsig\nsu\nchen\nwir\nin\nei\nner\nHüt\nte\nUn\nter\nschlupf." },
   { typ: "eingabe", auftrag: "Im Sommer: Die Wörter stehen rückwärts. Schreibe jeden Satz richtig. Achte auf tz, ck und ss.",
     fragen: "Hitze dieser bei schwitzen Lisa und Reto. = Reto und Lisa schwitzen bei dieser Hitze.\nBadi die in radeln Sie. = Sie radeln in die Badi.\nKinder andere sie treffen Dort. = Dort treffen sie andere Kinder.\nEis schlecken und Witze machen Sie. = Sie machen Witze und schlecken Eis.\nWette die um schwimmen Anna und Pia. = Pia und Anna schwimmen um die Wette.\nschneller ist Pia. = Pia ist schneller.\nBadetuch ein auf sich setzen Beide. = Beide setzen sich auf ein Badetuch.\nSüsses etwas beiden den bringt Reto. = Reto bringt den beiden etwas Süsses." }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-3",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Dopplungen, tz/ck und langes ie: neue Wörter, Buchstaben selber schreiben",
  tasks: [
   { typ: "lueckentext", auftrag: "f oder ff? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "Klatsche die Silben: Löf-fel. Hörst du nach einem kurzen Selbstlaut den Laut zweimal, schreibst du ff. Nach einem langen Laut nur f: Kä-fer.",
     text: "Lö[ff]el · Ha[f]er · tre[ff]en · Stu[f]e · Wa[ff]el · Ru[f] · Gri[ff] · Lu[f]t · Pfe[ff]er · Ho[f] · Kä[f]er · Gira[ff]e" },
   { typ: "lueckentext", auftrag: "t oder tt? Schreibe die fehlenden Buchstaben.", bausteine: false,
     text: "Bu[tt]er · Ra[tt]e · Mi[tt]ag · Fu[tt]er · Bo[t]e · Ke[tt]e · Gi[tt]er · Hü[tt]e · Wa[tt]e · Kno[t]en · We[tt]er · Flö[t]e" },
   { typ: "lueckentext", auftrag: "k oder ck? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "ck steht nur nach einem kurzen Selbstlaut: Glo-cke. Nach l, n, r und nach einem langen Laut steht k: Bal-ken, Pau-ke.",
     text: "Bä[ck]er · Lü[ck]e · Bal[k]en · Glo[ck]e · Dan[k] · Ste[ck]er · Sto[ck] · Pau[k]e · Rö[ck]e · Win[k]el · E[k]el · Zu[ck]er" },
   { typ: "lueckentext", auftrag: "z oder tz? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "tz steht nur nach einem kurzen Selbstlaut: Kat-ze. Nach l, n, r und nach einem langen Laut oder ei, au, eu steht z: Her-z, Wei-zen.",
     text: "Ka[tz]e · Her[z] · Wei[z]en · Pla[tz] · Ker[z]e · Spi[tz]e · Bre[z]el · Sa[tz] · Wur[z]el · Schmu[tz] · Kau[z] · Pfü[tz]e" },
   { typ: "lueckentext", auftrag: "ie oder i? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "Langes i: meistens ie (R-ie-se). Kurzes i: nur i (W-i-nd).",
     text: "R[ie]se · W[i]nd · T[ie]r · K[i]rche · Br[ie]f · F[i]sch · Sp[ie]gel · B[i]rne · Kn[ie] · H[i]mmel · s[ie]ben · Z[i]mmer" },
   { typ: "paare", auftrag: "Welche zwei Silben gehören zusammen?",
     paare: "Was = ser\nPfan = ne\nHam = mer\nBril = le\nBrü = cke\nSpie = gel\nKä = fer\nLöf = fel" },
   { typ: "lueckentext", auftrag: "Ein Wintertag: Schreibe die fehlenden Buchstaben.", bausteine: false,
     text: "Am Morgen pa[ck]en wir unsere Rucksä[ck]e. Wir ste[ck]en Mü[tz]en und Handschuhe ein. Der Schnee gli[tz]ert in der So[nn]e. Auf dem Hügel fahren wir mit dem Schli[tt]en. Mein Bruder fä[ll]t in den Schnee. Danach trinken wir hei[ss]en Tee aus der Ta[ss]e. Das war ein to[ll]er Tag!" }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-4",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 3,
  thema: "Dopplungen, tz/ck und langes ie: neue Wörter selber schreiben",
  tasks: [
   { typ: "eingabe", auftrag: "Schreibe die Er-Form. Die Dopplung bleibt.",
     tipp: "rennen → er rennt: Das nn bleibt.",
     fragen: "rennen: er … = rennt\nkennen: er … = kennt\nbrennen: es … = brennt\nstellen: er … = stellt\nfüllen: er … = füllt\nbellen: er … = bellt\nhoffen: er … = hofft\ntreffen: er … = trifft\nnicken: er … = nickt\nschützen: er … = schützt" },
   { typ: "eingabe", auftrag: "Schreibe die Du-Form. tz und ck bleiben.",
     tipp: "packen → du packst. Bei tz kommt nur ein t dazu: sitzen → du sitzt.",
     fragen: "packen: du … = packst\nschwitzen: du … = schwitzt\nschmecken: du … = schmeckst\nkratzen: du … = kratzt\nsitzen: du … = sitzt\nlecken: du … = leckst\nverstecken: du … = versteckst\nputzen: du … = putzt" },
   { typ: "eingabe", auftrag: "Schreibe die Mehrzahl.",
     tipp: "Aus a wird manchmal ä, aus o wird ö: der Platz → die Plätze.",
     fragen: "der Platz → die … = Plätze | die Plätze\nder Fleck → die … = Flecken | die Flecken\nder Satz → die … = Sätze | die Sätze\nder Rock → die … = Röcke | die Röcke\nder Blitz → die … = Blitze | die Blitze\nder Stock → die … = Stöcke | die Stöcke\ndie Mütze → die … = Mützen | die Mützen\nder Sack → die … = Säcke | die Säcke\nder Spatz → die … = Spatzen | die Spatzen\ndas Stück → die … = Stücke | die Stücke" },
   { typ: "eingabe", auftrag: "Setze die Adjektive in die Vergleichsform (am …sten).",
     tipp: "Schreibe «am» auch hin: am nettesten. Die Dopplung bleibt: toll → am tollsten.",
     fragen: "nett: am … = am nettesten\nglatt: am … = am glattesten\nsatt: am … = am sattesten\ntoll: am … = am tollsten\nknapp: am … = am knappsten\nkrumm: am … = am krümmsten | am krummsten\nflott: am … = am flottesten" },
   { typ: "eingabe", auftrag: "Schreibe das passende Verb in der Grundform. Alle Verben haben ein langes ie.",
     tipp: "der Flug → fliegen",
     fragen: "das Spiel = spielen\nder Flug = fliegen\nder Geruch = riechen\nder Zug = ziehen\nder Schub = schieben\nder Schluss = schliessen\nder Guss = giessen\nder Verlust = verlieren" },
   { typ: "eingabe", auftrag: "Die Selbstlaute sind vertauscht. Schreibe den Satz richtig.",
     fragen: "Um Wuntur fullun ducku Fluckun. = Im Winter fallen dicke Flocken.\nWor pockon don Schlotton. = Wir packen den Schlitten.\nDaa Katza satzt aaf dar Trappa. = Die Katze sitzt auf der Treppe.\nMiin Vitir trinkt hiissin Tii. = Mein Vater trinkt heissen Tee." },
   { typ: "eingabe", auftrag: "Im Winter: Die Wörter stehen rückwärts. Schreibe jeden Satz richtig. Achte auf tz, ck und ss.",
     fragen: "Mütze warme eine trägt Lea. = Lea trägt eine warme Mütze.\nSchlitten dem mit fahren Sie. = Sie fahren mit dem Schlitten.\nSchneemann einen baut Nick. = Nick baut einen Schneemann.\nhinunter Hügel den flitzen Kinder Die. = Die Kinder flitzen den Hügel hinunter.\nTee heissen trinkt Mia. = Mia trinkt heissen Tee.\nOfen warmen am sitzt Katze Die. = Die Katze sitzt am warmen Ofen." }
  ]
 },
 /* Pipo 3.12.: Dis donc! Unité 2 (6. Klasse) in vier Stufen (sterneVon: 4). Eigene Texte nach den Buchseiten 43–71:
    Räume und Stockwerke, Lage (sur, sous, devant, derrière, entre, à gauche de, à droite de, au milieu de), Möbel,
    Verneinung ne … pas / n' … pas, Fragewörter, 1er/2ème, Laut «ou», Logical «Qui habite où?», Ludwig XIV.
    Pipo hat sie am 3.12. für die Kinder freigegeben. */
 {
  id: "pub-franz-disdonc6-u2-1",
  name: "Dis donc! Unité 2",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 1,
  sterneVon: 4,
  thema: "Räume, Stockwerke, Möbel und wo etwas ist: Wörter erkennen",
  tasks: [
   { typ: "paare", auftrag: "Les pièces: Welcher Raum ist das?",
     paare: "la cuisine = die Küche\nle salon = das Wohnzimmer\nla chambre = das Schlafzimmer\nla salle de bains = das Badezimmer\nla salle à manger = das Esszimmer\nla buanderie = die Waschküche\nle grenier = der Estrich\nla chambre d'amis = das Gästezimmer" },
   { typ: "paare", auftrag: "Les étages: Was gehört zusammen?",
     paare: "le sous-sol = das Untergeschoss\nle rez-de-chaussée = das Erdgeschoss\nle premier étage = der erste Stock\nle deuxième étage = der zweite Stock\nle troisième étage = der dritte Stock\nen haut = oben\nen bas = unten" },
   { typ: "paare", auftrag: "Les meubles: Was gehört zusammen?",
     paare: "le lit = das Bett\nla chaise = der Stuhl\nla table = der Tisch\nl'armoire = der Schrank\nle fauteuil = der Sessel\nle tapis = der Teppich\nla commode = die Kommode\nle rideau = der Vorhang\nla corbeille à papier = der Papierkorb\nla fenêtre = das Fenster" },
   { typ: "paare", auftrag: "Où est …? Was heisst das?",
     paare: "sur = auf\nsous = unter\ndans = in\ndevant = vor\nderrière = hinter\nentre … et = zwischen … und\nà gauche de = links von\nà droite de = rechts von\nau milieu de = in der Mitte von" },
   { typ: "lueckentext", auftrag: "Wo ist die Katze? Setze das richtige Wort ein.", bausteine: true,
     tipp: "Die deutschen Wörter in Klammern helfen dir.",
     text: "Le chat est [sous] la table. (unter)\n\nLe chat est [sur] le lit. (auf)\n\nLe chat est [dans] l'armoire. (in)\n\nLe chat est [devant] la porte. (vor)\n\nLe chat est [derrière] le fauteuil. (hinter)\n\nLe chat est [entre] la chaise et la commode. (zwischen)" },
   { typ: "auswahl", auftrag: "Les mots interrogatifs: Was heisst das Fragewort?",
     fragen: "Qui habite avec toi?\n* wer?\n- wo?\n- wie?\n\nOù est ta chambre?\n* wo?\n- wer?\n- welche?\n\nCombien de pièces a ta maison?\n* wie viele?\n- was?\n- wo?\n\nComment s'appelle le robot?\n* wie?\n- wie viele?\n- wer?\n\nQu'est-ce que la maman fait à la cuisine?\n* was?\n- wo?\n- welche?\n\nQuelle chambre est au milieu?\n* welche?\n- wie?\n- wer?" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: «Mon appartement a trois pièces.» heisst: Meine Wohnung hat drei Zimmer.\nR: «C'est ma chambre.» heisst: Das ist mein Zimmer.\nF: Der Estrich (le grenier) ist im Untergeschoss.\nR: «au rez-de-chaussée» heisst «im Erdgeschoss».\nR: Für «1.» schreibt man auf Französisch «1er».\nF: Für «2.» schreibt man auf Französisch «2er».\nF: «à droite de la table» heisst «links vom Tisch»." }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2-2",
  name: "Dis donc! Unité 2",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 2,
  sterneVon: 4,
  thema: "Wörter schreiben, du/de la/de l', ne … pas und Fragewörter mit Hilfe",
  tasks: [
   { typ: "eingabe", auftrag: "Schreibe den Raum oder das Stockwerk auf Französisch, mit dem Artikel le, la oder l'.",
     tipp: "Achte auf die Akzente und Bindestriche: le rez-de-chaussée.",
     fragen: "die Küche = la cuisine\ndas Wohnzimmer = le salon | le séjour\ndas Badezimmer = la salle de bains\ndas Esszimmer = la salle à manger\nder Estrich = le grenier\ndie Waschküche = la buanderie\ndas Erdgeschoss = le rez-de-chaussée\ndas Untergeschoss = le sous-sol" },
   { typ: "eingabe", auftrag: "Schreibe das Möbelstück auf Französisch, mit dem Artikel le, la oder l'.",
     tipp: "Vor einem Vokal steht l': l'armoire.",
     fragen: "das Bett = le lit\nder Stuhl = la chaise\nder Schrank = l'armoire\ndas Fenster = la fenêtre\ndie Türe = la porte\nder Teppich = le tapis\nder Vorhang = le rideau\ndie Pflanze = la plante" },
   { typ: "lueckentext", auftrag: "du, de la oder de l'? Setze ein.", bausteine: true,
     tipp: "de + le = du (à gauche du piano). de + la bleibt de la. Vor einem Vokal: de l' (à droite de l'étagère).",
     text: "La lampe est à gauche [du] piano.\n\nLa chaise est à droite [de la] table.\n\nLe tapis est à gauche [de l']armoire.\n\nLe lit est à droite [du] fauteuil.\n\nLa plante est à gauche [de la] fenêtre.\n\nL'affiche est à droite [de l']étagère." },
   { typ: "paare", auftrag: "premier, deuxième …: Was gehört zusammen?",
     paare: "1er = premier\n2ème = deuxième\n3ème = troisième\n4ème = quatrième\n5ème = cinquième" },
   { typ: "lueckentext", auftrag: "Dico sagt immer nein. Setze ne, n' und pas ein.", bausteine: true,
     tipp: "Die Verneinung hat zwei Teile: ne steht vor dem Verb, pas danach. Beginnt das Verb mit einem Vokal, wird ne zu n': je n'aime pas.",
     text: "Va au lit! – Non, je [ne] vais [pas] au lit!\n\nRange tes livres! – Non, je [ne] range [pas] mes livres!\n\nÉcoute la musique! – Non, je [n']écoute [pas] la musique!\n\nMange le poisson! – Non, je [n']aime [pas] le poisson!" },
   { typ: "auswahl", auftrag: "Welches Fragewort passt?",
     fragen: "… habite avec toi?\n* Qui\n- Où\n- Combien\n\n… est ta chambre?\n* Où\n- Qui\n- Quelle\n\n… de pièces a ta maison?\n* Combien\n- Comment\n- Où\n\n… chambre est au milieu?\n* Quelle\n- Qui\n- Combien\n\n… tu fais à la cuisine?\n* Qu'est-ce que\n- Où\n- Quelle\n\n… s'appelle le robot?\n* Comment\n- Combien\n- Qu'est-ce que" },
   { typ: "lueckentext", auftrag: "Les étages: Wo wohnen sie? Setze ein.", bausteine: true,
     tipp: "à + le = au: J'habite au premier étage.",
     text: "Léa wohnt im ersten Stock: Elle habite au [premier] étage.\n\nTom wohnt im dritten Stock: Il habite au [troisième] étage.\n\nDie Küche ist im Erdgeschoss: La cuisine est au [rez-de-chaussée].\n\nDie Waschküche ist im Untergeschoss: La buanderie est au [sous-sol].",
     extra: "deuxième" }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2-3",
  name: "Dis donc! Unité 2",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 3,
  sterneVon: 4,
  thema: "Selber schreiben: Lage, Verneinung, Fragewörter, Laut «ou» und ein Lesetext",
  tasks: [
   { typ: "lueckentext", auftrag: "ou oder u? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "«ou» klingt wie das deutsche u: c-ou-sine. Das französische «u» klingt wie ü: s-u-r.",
     text: "c[ou]sine · r[ou]ge · s[ou]s · s[u]r · j[ou]er · m[u]sique · d[ou]ze · b[ou]che · l[u]ne · s[ou]pe · t[ou]r · [u]ne" },
   { typ: "eingabe", auftrag: "Wo ist das? Schreibe auf Französisch.",
     tipp: "de + le = du, de + la = de la, vor einem Vokal de l'.",
     fragen: "links vom Klavier = à gauche du piano\nrechts vom Gestell = à droite de l'étagère\nlinks von der Lampe = à gauche de la lampe\nrechts vom Bett = à droite du lit\nin der Mitte vom Zimmer = au milieu de la chambre | au milieu de la pièce\nunter dem Tisch = sous la table\nhinter der Türe = derrière la porte" },
   { typ: "eingabe", auftrag: "Verneine den Satz mit ne … pas oder n' … pas.",
     tipp: "Das Verb steht in der Mitte: je ne range pas. Vor einem Vokal: je n'aime pas.",
     fragen: "Je range ma chambre. = Je ne range pas ma chambre\nDico va au lit. = Dico ne va pas au lit\nTu habites au premier étage. = Tu n'habites pas au premier étage\nIl aime le poisson. = Il n'aime pas le poisson\nMa maison est jaune. = Ma maison n'est pas jaune\nElle écoute la musique. = Elle n'écoute pas la musique\nC'est ma chambre. = Ce n'est pas ma chambre" },
   { typ: "eingabe", auftrag: "Schreibe das Fragewort auf Französisch.", klein: true,
     tipp: "Bei «wo» brauchst du einen Akzent: où.",
     fragen: "wer? = qui\nwo? = où\nwie viele? = combien\nwie? = comment\nwas? = qu'est-ce que\nwelche (Zimmer)? = quelle" },
   { typ: "eingabe", auftrag: "Schreibe das Stockwerk aus.",
     tipp: "1er = premier, danach mit -ième: deuxième, troisième …",
     fragen: "J'habite au 1er étage. → au … étage = premier\nJ'habite au 2ème étage. → au … étage = deuxième\nJ'habite au 3ème étage. → au … étage = troisième\nJ'habite au 4ème étage. → au … étage = quatrième" },
   { typ: "richtigfalsch", auftrag: "Lies den Text. Richtig oder falsch?",
     lesetext: "**Chez Léa**\nBonjour! Je m'appelle Léa. J'habite avec ma mère et mon frère Noah dans un appartement au troisième étage. L'appartement a quatre pièces: la cuisine, le salon, la salle de bains et ma chambre. Noah n'a pas de chambre, il dort dans le salon. Dans ma chambre, il y a un lit, une armoire et une table. La table est devant la fenêtre. Mon chat est souvent sous le lit.",
     aussagen: "R: Léa habite dans un appartement.\nF: L'appartement est au rez-de-chaussée.\nR: L'appartement a quatre pièces.\nF: Noah a une chambre.\nR: La table est devant la fenêtre.\nF: Le chat est souvent sur l'armoire." },
   { typ: "auswahl", auftrag: "Quel est l'intrus? Welches Wort passt nicht in die Reihe?",
     fragen: "la cuisine, le salon, la chaise, la chambre\n* la chaise\n- la cuisine\n- le salon\n- la chambre\n\nle lit, la table, le grenier, l'armoire\n* le grenier\n- le lit\n- la table\n- l'armoire\n\nsous, sur, devant, la porte\n* la porte\n- sous\n- sur\n- devant\n\npremier, deuxième, combien, troisième\n* combien\n- premier\n- deuxième\n- troisième\n\nqui, où, derrière, comment\n* derrière\n- qui\n- où\n- comment" }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2-4",
  name: "Dis donc! Unité 2",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 4,
  sterneVon: 4,
  thema: "Profi: Logical, ganze Sätze übersetzen, nein sagen, Fragen beantworten, Ludwig XIV.",
  tasks: [
   { typ: "auswahl", auftrag: "Qui habite où? Lies die Informationen und löse das Logical.",
     tipp: "Beginne mit den sicheren Informationen (1 und 3). Dann findest du den Rest nach und nach heraus.",
     lesetext: "Im Haus gibt es drei Wohnungen: au rez-de-chaussée, au premier étage und au deuxième étage. Hier wohnen die Familien Dubois, Rossi und Keller. Jede Familie hat ein Tier: un chat, un lapin oder un perroquet.\n1. La famille Rossi habite au deuxième étage.\n2. Le perroquet habite en haut.\n3. Le lapin habite au rez-de-chaussée.\n4. La famille Keller n'a pas de lapin.\n5. L'appartement avec trois pièces est au milieu.\n6. La famille Dubois a cinq pièces.",
     fragen: "Qui habite au rez-de-chaussée?\n* la famille Dubois\n- la famille Rossi\n- la famille Keller\n\nQui habite au premier étage?\n* la famille Keller\n- la famille Dubois\n- la famille Rossi\n\nQuel animal a la famille Keller?\n* un chat\n- un lapin\n- un perroquet\n\nQuel animal a la famille Rossi?\n* un perroquet\n- un chat\n- un lapin\n\nCombien de pièces a l'appartement de la famille Rossi?\n* quatre\n- trois\n- cinq" },
   { typ: "eingabe", auftrag: "Tonton Hibou gibt Befehle. Antworte wie Dico mit «Non, je …».",
     tipp: "Aus ta/tes wird ma/mes: Range ta chambre! → Non, je ne range pas ma chambre!",
     fragen: "Range ta chambre! = Non, je ne range pas ma chambre | Je ne range pas ma chambre\nFais tes devoirs! = Non, je ne fais pas mes devoirs | Je ne fais pas mes devoirs\nOuvre la fenêtre! = Non, je n'ouvre pas la fenêtre | Je n'ouvre pas la fenêtre\nDessine ta maison! = Non, je ne dessine pas ma maison | Je ne dessine pas ma maison\nÉcoute la musique! = Non, je n'écoute pas la musique | Je n'écoute pas la musique\nLis le poème! = Non, je ne lis pas le poème | Je ne lis pas le poème" },
   { typ: "eingabe", auftrag: "Schreibe den Satz auf Französisch.",
     tipp: "Ein Zimmer im Haus allgemein heisst «la pièce», das Schlafzimmer «la chambre».",
     fragen: "Ich wohne im zweiten Stock. = J'habite au deuxième étage\nDie Küche ist im Erdgeschoss. = La cuisine est au rez-de-chaussée\nWo ist dein Zimmer? = Où est ta chambre\nWer wohnt mit dir? = Qui habite avec toi\nWie viele Zimmer hat dein Haus? = Combien de pièces a ta maison | Ta maison a combien de pièces | Il y a combien de pièces dans ta maison\nDer Stuhl ist links vom Tisch. = La chaise est à gauche de la table\nDie Katze ist nicht unter dem Bett. = Le chat n'est pas sous le lit" },
   { typ: "eingabe", auftrag: "Lies den Text und beantworte die Fragen mit einem Wort oder einer Zahl.", klein: true,
     lesetext: "**La maison de Tom**\nMa maison a deux étages et sept pièces. Au sous-sol, il y a la buanderie. Au rez-de-chaussée, il y a la cuisine, la salle à manger et le salon. Au premier étage, il y a la salle de bains, ma chambre et la chambre de ma sœur Mia. Ma chambre est à gauche, la chambre de Mia est à droite et la salle de bains est au milieu. En haut, sous le toit, il y a le grenier. Mon chien Rocky n'aime pas le grenier, il dort sous la table de la cuisine.",
     fragen: "Combien de pièces a la maison de Tom? = sept | 7\nQuelle pièce est au sous-sol? = la buanderie | buanderie\nOù est la chambre de Mia: à gauche ou à droite? = à droite\nQuelle pièce est au milieu, au premier étage? = la salle de bains | salle de bains\nComment s'appelle le chien? = Rocky\nOù dort le chien: sous la table ou sur le lit? = sous la table" },
   { typ: "richtigfalsch", auftrag: "Le Roi-Soleil: Wie hat Ludwig XIV. gewohnt? Richtig oder falsch?",
     aussagen: "R: Ludwig XIV. war König von Frankreich.\nR: Man nennt ihn «le Roi-Soleil», den Sonnenkönig.\nR: Er wohnte im Schloss Versailles bei Paris.\nF: Das Schloss Versailles ist ein kleines Haus mit drei Zimmern.\nR: Im Schloss gibt es einen berühmten Spiegelsaal, la galerie des Glaces.\nF: Ludwig XIV. wohnte in einer Wohnung im dritten Stock in Lausanne." },
   { typ: "lueckentext", auftrag: "Dicos Baumhaus: Schreibe die fehlenden Wörter.", bausteine: false,
     tipp: "à + le = au. Die deutschen Wörter in Klammern helfen dir.",
     text: "Dico habite dans un arbre. Au [sous-sol] (Untergeschoss), il y a le robot. Au [premier] (ersten) étage, il y a la cuisine. La salle de bains est [en haut] (oben). La grand-mère est à [droite] (rechts), dans sa [chambre] (Zimmer). Le piano [n']est [pas] (nicht) dans la cuisine." }
  ]
 },
 /* Pipo 7.12.: mehr Übungsprüfungen zu Dis donc! Unité 2 (6. Klasse), wieder in vier Stufen, neue eigene Sätze und Texte.
    Dazu zwei Aufgaben wie 1B «Quel plan?» (Texte zu Grundrissen zuordnen) mit eigenen Grundriss-Zeichnungen
    pruefung-bilder/quel-plan-1.svg (★★) und quel-plan-2.svg (★★★, zwei Pläne passen zu keinem Text). Erzeugt mit tools/quel-plan.py. */
 {
  id: "pub-franz-disdonc6-u2b-1",
  name: "Dis donc! Unité 2 (Übung 2)",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 1,
  sterneVon: 4,
  thema: "Wörter erkennen: Möbel, Räume, wo etwas ist, Fragewörter",
  tasks: [
   { typ: "paare", auftrag: "Dans la maison: Was gehört zusammen?",
     paare: "la lampe = die Lampe\nle piano = das Klavier\nl'étagère = das Gestell\nl'affiche = das Plakat\nla plante = die Pflanze\nla porte = die Türe\nle tapis = der Teppich\nle fauteuil = der Sessel" },
   { typ: "auswahl", auftrag: "Où est le ballon? Was heisst der Satz?",
     fragen: "Le ballon est sous la chaise.\n* Der Ball ist unter dem Stuhl.\n- Der Ball ist auf dem Stuhl.\n- Der Ball ist hinter dem Stuhl.\n\nLe ballon est sur l'armoire.\n* Der Ball ist auf dem Schrank.\n- Der Ball ist im Schrank.\n- Der Ball ist vor dem Schrank.\n\nLe ballon est derrière le lit.\n* Der Ball ist hinter dem Bett.\n- Der Ball ist unter dem Bett.\n- Der Ball ist neben dem Bett.\n\nLe ballon est à droite de la porte.\n* Der Ball ist rechts von der Türe.\n- Der Ball ist links von der Türe.\n- Der Ball ist vor der Türe.\n\nLe ballon est au milieu de la chambre.\n* Der Ball ist in der Mitte vom Zimmer.\n- Der Ball ist hinter dem Zimmer.\n- Der Ball ist unter dem Zimmer.\n\nLe ballon est entre la table et le piano.\n* Der Ball ist zwischen dem Tisch und dem Klavier.\n- Der Ball ist auf dem Tisch.\n- Der Ball ist links vom Klavier." },
   { typ: "lueckentext", auftrag: "Was macht man in diesem Raum? Setze den Raum ein.", bausteine: true,
     tipp: "Die deutschen Wörter in Klammern helfen dir.",
     text: "On dort dans la [chambre]. (schlafen)\n\nOn cuisine dans la [cuisine]. (kochen)\n\nOn mange dans la [salle à manger]. (essen)\n\nOn lave le linge dans la [buanderie]. (Wäsche waschen)\n\nOn regarde la télé dans le [salon]. (fernsehen)\n\nOn prend un bain dans la [salle de bains]. (baden)" },
   { typ: "paare", auftrag: "Les mots interrogatifs: Was gehört zusammen?",
     paare: "qui? = wer?\noù? = wo?\ncombien? = wie viele?\ncomment? = wie?\nqu'est-ce que? = was?\nquelle? = welche?" },
   { typ: "auswahl", auftrag: "Les étages: Welches Stockwerk ist gemeint?",
     fragen: "J'habite au 3ème étage.\n* troisième\n- deuxième\n- premier\n\nLa chambre est au 1er étage.\n* premier\n- deuxième\n- quatrième\n\nTom habite au 2ème étage.\n* deuxième\n- troisième\n- premier\n\nLe bureau est au 4ème étage.\n* quatrième\n- cinquième\n- troisième" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: «Je n'habite pas à Paris.» heisst: Ich wohne nicht in Paris.\nF: «Le chat n'est pas sous la table.» heisst: Die Katze ist unter dem Tisch.\nR: «en haut» heisst «oben».\nF: «en bas» heisst «oben».\nR: Die Waschküche (la buanderie) ist oft im Untergeschoss.\nR: «le séjour» ist ein anderes Wort für «le salon».\nF: «la salle de bains» ist das Esszimmer." }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2b-2",
  name: "Dis donc! Unité 2 (Übung 2)",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 2,
  sterneVon: 4,
  thema: "Quel plan? Texte zu Grundrissen, Wörter schreiben, ne … pas mit Hilfe",
  tasks: [
   { typ: "auswahl", auftrag: "Quel plan? Lies die Texte. Welcher Grundriss passt?", bild: "quel-plan-1.svg?v=2",
     bildtext: "Sechs nummerierte Grundrisse mit Möbeln, je ein Stockwerk",
     tipp: "Schau die Möbel an: Herd = la cuisine, Tisch mit Stühlen = la salle à manger, Sofa = le salon, Bett = la chambre, Badewanne = la salle de bains, nur ein WC = les toilettes, Waschmaschine = la buanderie. Zähle auch die Räume.",
     lesetext: "**Texte A**\nJe m'appelle Léa. Ma maison a deux étages. Au rez-de-chaussée, il y a la cuisine et le salon. Au premier étage, il y a deux chambres et la salle de bains.\n\n**Texte B**\nMoi, c'est Noah. Au rez-de-chaussée de ma maison, il y a la cuisine, la salle à manger et les toilettes. Au premier étage, il y a ma chambre, la salle de bains et le séjour.\n\n**Texte C**\nJe suis Mia. Au rez-de-chaussée, il y a la buanderie, la salle à manger et le salon. Au premier étage, il y a deux chambres et un WC.",
     fragen: "Texte A: au rez-de-chaussée\n* Plan 4\n- Plan 1\n- Plan 5\n\nTexte A: au premier étage\n* Plan 2\n- Plan 3\n- Plan 6\n\nTexte B: au rez-de-chaussée\n* Plan 1\n- Plan 4\n- Plan 5\n\nTexte B: au premier étage\n* Plan 6\n- Plan 2\n- Plan 3\n\nTexte C: au rez-de-chaussée\n* Plan 5\n- Plan 1\n- Plan 4\n\nTexte C: au premier étage\n* Plan 3\n- Plan 2\n- Plan 6" },
   { typ: "eingabe", auftrag: "Schreibe das Wort auf Französisch, mit dem Artikel le, la oder l'.",
     tipp: "Vor einem Vokal steht l': l'étagère.",
     fragen: "die Lampe = la lampe\ndas Klavier = le piano\ndas Gestell = l'étagère\nder Sessel = le fauteuil\ndie Kommode = la commode\nder Tisch = la table\ndie Küche = la cuisine\ndas Schlafzimmer = la chambre" },
   { typ: "lueckentext", auftrag: "du, de la oder de l'? Setze ein.", bausteine: true,
     tipp: "de + le = du. de + la bleibt de la. Vor einem Vokal: de l'.",
     text: "Le chat est à droite [du] lit.\n\nLa plante est à gauche [de la] porte.\n\nLe piano est au milieu [du] salon.\n\nLa lampe est à droite [de l']armoire.\n\nLe tapis est au milieu [de la] chambre.\n\nLa chaise est à gauche [de l']étagère." },
   { typ: "lueckentext", auftrag: "Nein! Setze ne, n' und pas ein.", bausteine: true,
     tipp: "ne steht vor dem Verb, pas danach. Vor einem Vokal wird ne zu n'.",
     text: "Le chat [n']est [pas] sous le lit.\n\nNous [n']habitons [pas] au premier étage.\n\nMon frère [ne] range [pas] sa chambre.\n\nLa lampe [n']est [pas] sur la table.\n\nTu [ne] dessines [pas] ta maison." },
   { typ: "lueckentext", auftrag: "ou oder u? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "«ou» klingt wie das deutsche u. Das französische «u» klingt wie ü. Das deutsche Wort hilft dir.",
     text: "n[ou]s (wir) · v[ou]s (ihr) · t[u] (du) · le j[ou]r (der Tag) · la r[u]e (die Strasse) · le l[ou]p (der Wolf) · la j[u]pe (der Jupe) · la d[ou]che (die Dusche)" },
   { typ: "auswahl", auftrag: "Welche Antwort passt zur Frage?",
     fragen: "Où est ta chambre?\n* Au premier étage.\n- Trois.\n- Ma sœur.\n\nQui habite avec toi?\n* Mon père et ma sœur.\n- Au rez-de-chaussée.\n- Quatre pièces.\n\nCombien de pièces a ton appartement?\n* Cinq.\n- Au deuxième étage.\n- Il s'appelle Max.\n\nComment s'appelle ton chat?\n* Il s'appelle Félix.\n- Sous le lit.\n- Deux.\n\nQuelle chambre est au milieu?\n* La chambre de Mia.\n- Je range ma chambre.\n- Oui, merci." }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2b-3",
  name: "Dis donc! Unité 2 (Übung 2)",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 3,
  sterneVon: 4,
  thema: "Selber schreiben: Quel plan?, Lage, Verneinung, Fragewörter und ein Lesetext",
  tasks: [
   { typ: "eingabe", auftrag: "Quel plan? Lies die Texte. Schreibe die Nummer des passenden Grundrisses.", bild: "quel-plan-2.svg?v=2", klein: true,
     bildtext: "Acht nummerierte Grundrisse mit Möbeln, je ein Stockwerk oder eine Wohnung",
     tipp: "Zwei Pläne passen zu keinem Text. Achte auf die Anzahl Räume und auf Badewanne oder nur WC. Arbeite nach dem Ausschlussverfahren.",
     lesetext: "**Texte A**\nSalut, je suis Marco. J'habite dans un appartement au deuxième étage. Dans l'appartement, il y a la cuisine, le salon, ma chambre et la salle de bains. Les toilettes sont dans la salle de bains.\n\n**Texte B**\nMoi, c'est Sofia. Ma maison a deux étages et un sous-sol. Au sous-sol, il y a la buanderie. Au rez-de-chaussée, il y a la salle à manger, la cuisine et les toilettes. Au premier étage, il y a la salle de bains, ma chambre et la chambre de mon frère.\n\n**Texte C**\nJe m'appelle Lina. J'habite avec mes parents et mes deux sœurs. Au rez-de-chaussée, il y a le salon, la cuisine et la salle de bains. En haut, au premier étage, il y a trois chambres: ma chambre, la chambre de mes sœurs et la chambre de mes parents.",
     fragen: "Texte A: l'appartement de Marco → Plan = 3\nTexte B: au sous-sol → Plan = 5\nTexte B: au rez-de-chaussée → Plan = 8\nTexte B: au premier étage → Plan = 1\nTexte C: au rez-de-chaussée → Plan = 6\nTexte C: au premier étage → Plan = 4" },
   { typ: "eingabe", auftrag: "Wo ist das? Schreibe auf Französisch.",
     tipp: "de + le = du, de + la = de la, vor einem Vokal de l'.",
     fragen: "auf dem Tisch = sur la table\nvor dem Fenster = devant la fenêtre\nzwischen dem Bett und dem Schrank = entre le lit et l'armoire\nlinks vom Sessel = à gauche du fauteuil\nrechts von der Türe = à droite de la porte\nin der Mitte vom Wohnzimmer = au milieu du salon | au milieu du séjour" },
   { typ: "eingabe", auftrag: "Verneine den Satz mit ne … pas oder n' … pas.",
     tipp: "ne steht vor dem Verb, pas danach. Vor einem Vokal: n'.",
     fragen: "Nous habitons au rez-de-chaussée. = Nous n'habitons pas au rez-de-chaussée\nLe lit est sous la fenêtre. = Le lit n'est pas sous la fenêtre\nMon frère regarde la télé. = Mon frère ne regarde pas la télé\nTu ouvres la porte. = Tu n'ouvres pas la porte\nElle range l'armoire. = Elle ne range pas l'armoire\nJ'aime le grenier. = Je n'aime pas le grenier" },
   { typ: "lueckentext", auftrag: "Schreibe das passende Fragewort. Die Antwort hilft dir.", bausteine: false,
     tipp: "Am Satzanfang schreibst du gross. Bei «wo» brauchst du einen Akzent: Où.",
     text: "[Où] est le chat? – Il est sous le lit.\n\n[Qui] habite au deuxième étage? – La famille Rossi.\n\n[Combien] de pièces a ton appartement? – Quatre.\n\n[Comment] s'appelle ta sœur? – Elle s'appelle Mia.\n\n[Quelle] pièce est en haut? – Le grenier.\n\n[Qu'est-ce que] tu fais au salon? – Je regarde la télé." },
   { typ: "richtigfalsch", auftrag: "Lies den Text. Richtig oder falsch?",
     lesetext: "**Chez Marco**\nJe m'appelle Marco. J'habite dans une grande maison avec mes parents et mes deux frères. Au rez-de-chaussée, il y a la cuisine et le salon. Ma chambre est au premier étage, entre la salle de bains et la chambre de mes frères. Dans ma chambre, il y a un lit, une table et une étagère avec beaucoup de livres. Je n'aime pas ranger ma chambre! Mon chien Max dort devant la porte.",
     aussagen: "R: Marco habite dans une maison.\nF: Marco a une sœur.\nR: La cuisine est au rez-de-chaussée.\nF: La chambre de Marco est au deuxième étage.\nR: La chambre de Marco est entre la salle de bains et la chambre de ses frères.\nF: Marco aime ranger sa chambre.\nR: Le chien dort devant la porte." }
  ]
 },
 {
  id: "pub-franz-disdonc6-u2b-4",
  name: "Dis donc! Unité 2 (Übung 2)",
  fach: "Französisch",
  stufe: "6. Klasse",
  sterne: 4,
  sterneVon: 4,
  thema: "Profi: Logical, Sätze übersetzen, mit Non antworten, Lesetext mit Fragen",
  tasks: [
   { typ: "auswahl", auftrag: "Qui habite où? Lies die Informationen und löse das Logical.",
     tipp: "Beginne mit den sicheren Informationen (1 und 3). Dann findest du den Rest nach und nach heraus.",
     lesetext: "Anna, Luca und Sara wohnen im gleichen Haus: au rez-de-chaussée, au premier étage und au deuxième étage. Jedes Kind hat ein Tier: un chien, un chat oder un poisson.\n1. Luca habite au rez-de-chaussée.\n2. Le chien n'habite pas en haut.\n3. Sara n'habite pas au premier étage.\n4. Le poisson habite au deuxième étage.\n5. Luca n'a pas de chien.",
     fragen: "Qui habite au premier étage?\n* Anna\n- Luca\n- Sara\n\nQui habite en haut, au deuxième étage?\n* Sara\n- Anna\n- Luca\n\nQuel animal a Luca?\n* un chat\n- un chien\n- un poisson\n\nQuel animal a Anna?\n* un chien\n- un chat\n- un poisson\n\nOù habite le poisson?\n* au deuxième étage\n- au premier étage\n- au rez-de-chaussée" },
   { typ: "eingabe", auftrag: "Schreibe den Satz auf Französisch.",
     tipp: "à + le = au. de + le = du. Vor einem Vokal: n'.",
     fragen: "Mein Zimmer ist im ersten Stock. = Ma chambre est au premier étage\nDie Lampe ist auf dem Tisch. = La lampe est sur la table\nDer Hund ist nicht im Wohnzimmer. = Le chien n'est pas dans le salon | Le chien n'est pas au salon | Le chien n'est pas dans le séjour\nWie heisst dein Bruder? = Comment s'appelle ton frère\nDas Badezimmer ist zwischen der Küche und dem Wohnzimmer. = La salle de bains est entre la cuisine et le salon | La salle de bains est entre la cuisine et le séjour\nWir wohnen im Erdgeschoss. = Nous habitons au rez-de-chaussée | On habite au rez-de-chaussée\nDas Klavier ist rechts vom Fenster. = Le piano est à droite de la fenêtre" },
   { typ: "eingabe", auftrag: "Antworte mit «Non, je …» und verneine.",
     tipp: "Aus «tu» wird «je», aus «ta/tes» wird «ma/mes»: Tu ranges ta chambre? → Non, je ne range pas ma chambre.",
     fragen: "Tu habites au premier étage? = Non, je n'habite pas au premier étage | Je n'habite pas au premier étage\nTu ranges ta chambre? = Non, je ne range pas ma chambre | Je ne range pas ma chambre\nTu aimes le grenier? = Non, je n'aime pas le grenier | Je n'aime pas le grenier\nTu regardes la télé au salon? = Non, je ne regarde pas la télé au salon | Je ne regarde pas la télé au salon\nTu dessines ta maison? = Non, je ne dessine pas ma maison | Je ne dessine pas ma maison" },
   { typ: "eingabe", auftrag: "Lies den Text und beantworte die Fragen kurz.", klein: true,
     lesetext: "**L'appartement de Nina**\nSalut! Je suis Nina. J'habite à Genève avec mon père et ma sœur Zoé. Notre appartement est au quatrième étage. Il a cinq pièces: la cuisine, le salon, la salle de bains, la chambre de mon père et notre chambre. Zoé et moi, nous dormons dans la même chambre. Mon lit est à gauche de la fenêtre, le lit de Zoé est à droite. Entre les deux lits, il y a un tapis rouge. Le piano est dans le salon, devant l'étagère. Mon hamster Pico habite dans une cage sur la commode.",
     fragen: "Où habite Nina? = à Genève | Genève\nL'appartement est à quel étage? = au quatrième étage | quatrième | au 4ème étage | 4ème | 4\nCombien de pièces a l'appartement? = cinq | 5\nComment s'appelle la sœur de Nina? = Zoé | Zoe\nLe lit de Zoé est à gauche ou à droite de la fenêtre? = à droite | à droite de la fenêtre\nQu'est-ce qu'il y a entre les deux lits? = un tapis rouge | un tapis | le tapis | tapis | tapis rouge\nOù est la cage de Pico? = sur la commode" },
   { typ: "lueckentext", auftrag: "Ma chambre: Schreibe die fehlenden Wörter.", bausteine: false,
     tipp: "Die deutschen Wörter in Klammern helfen dir. Achte auf die Akzente.",
     text: "Ma chambre est au [deuxième] (zweiten) étage. Le [lit] (Bett) est à gauche de la [fenêtre] (Fenster). L'armoire est [derrière] (hinter) la porte. Le tapis est [au milieu] (in der Mitte) de la chambre. Mon chat dort [sous] (unter) le lit. Il [n']aime [pas] (nicht) l'armoire." }
  ]
 },
 /* NMG Appenzellerland (5. Klasse), Pipo 4.12., aus den Lösungsblättern AB 1.3–1.12 und den Lernzielen.
    Die Kinder dürfen ihre Schulkarte Appenzellerland (1:75 000) und ihren Massstreifen brauchen.
    Teil 1 = mit Karte und Massstreifen, Teil 2 = ohne Karte (wie in den Lernzielen). Bilder = eigene Zeichnungen in pruefung-bilder/ (Windrose, Signaturen, Gemeinde-Skizze, Höhenprofil, Säntis-Skizze). */
 {
  id: "pub-nmg-appenzell-t1-1",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 1,
  sterneVon: 5,
  thema: "Mit Karte: Himmelsrichtungen, Kartenzeichen, Massstab und Höhenstufen erkennen",
  tasks: [
   { typ: "paare", auftrag: "Himmelsrichtungen: Was bedeutet die Abkürzung?",
     paare: "N = Norden\nO = Osten\nS = Süden\nW = Westen\nNO = Nordosten\nSO = Südosten\nSW = Südwesten\nNW = Nordwesten" },
   { typ: "auswahl", auftrag: "Schau die Windrose an. Welche Himmelsrichtung zeigt die Nummer?", bild: "windrose.svg", bildtext: "Windrose mit 16 Spitzen, oben N, die anderen Spitzen nummeriert",
     tipp: "Oben ist Norden. Im Uhrzeigersinn folgen Osten, Süden und Westen.",
     fragen: "Nummer 4\n* Osten\n- Westen\n- Süden\n\nNummer 8\n* Süden\n- Norden\n- Osten\n\nNummer 12\n* Westen\n- Osten\n- Norden\n\nNummer 2\n* Nordosten\n- Nordwesten\n- Südosten\n\nNummer 10\n* Südwesten\n- Südosten\n- Nordwesten" },
   { typ: "paare", auftrag: "Kartenzeichen (Signaturen): Was bedeutet das Zeichen?", bild: "signaturen.svg", bildtext: "Zwanzig nummerierte Kartenzeichen wie in der Legende der Schulkarte",
     tipp: "Schau in der Legende deiner Schulkarte nach.",
     paare: "Zeichen 1 = Kirche\nZeichen 2 = Autobahn\nZeichen 5 = Höhle\nZeichen 7 = Kapelle\nZeichen 9 = Schlachtfeld\nZeichen 12 = Fussweg\nZeichen 15 = Flugplatz\nZeichen 17 = Hauptstrasse" },
   { typ: "auswahl", auftrag: "Massstab: Die Schulkarte Appenzellerland hat den Massstab 1 : 75 000.",
     tipp: "1 : 75 000 heisst: 1 cm auf der Karte sind 75 000 cm in Wirklichkeit. Das sind 750 m.",
     fragen: "1 cm auf der Karte ist in Wirklichkeit …\n* 750 m\n- 75 m\n- 7,5 km\n\n2 cm auf der Karte sind in Wirklichkeit …\n* 1,5 km\n- 150 m\n- 15 km\n\n4 cm auf der Karte sind in Wirklichkeit …\n* 3 km\n- 4 km\n- 30 km" },
   { typ: "auswahl", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose: Welcher Ort ist es?",
     tipp: "Suche zuerst den Ort am Schluss. Lege dort den Massstreifen an und drehe ihn in die Himmelsrichtung.",
     fragen: "Ortschaft, etwa 5 km SW von Gais\n* Appenzell\n- Trogen\n- Teufen\n\nOrtschaft, etwa 8 km N von Urnäsch\n* Herisau\n- Heiden\n- Appenzell\n\nBerg, etwa 6,5 km SW von der Ebenalp\n* Säntis\n- Kronberg\n- Gäbris\n\nFlugplatz, etwa 5,5 km NW von Walzenhausen\n* Altenrhein\n- Altstätten\n- St. Gallen" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: Gegenüber von Norden liegt Süden.\nF: Auf einer Karte ist Norden immer unten.\nR: Mit dem Massstreifen misst du Distanzen auf der Karte.\nF: Über der Schneegrenze wachsen Tannen.\nR: Zwischen Norden und Osten liegt Nordosten." }
  ]
 },
 {
  id: "pub-nmg-appenzell-t1-2",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 2,
  sterneVon: 5,
  thema: "Mit Karte: Zwischenrichtungen, Luftlinie, Distanzen messen, Höhenprofil",
  tasks: [
   { typ: "lueckentext", auftrag: "Zwischenrichtungen: Setze ein.", bausteine: true, extra: "Nordwesten, OSO",
     tipp: "Zwischen zwei Richtungen setzt man die Namen zusammen. Norden und Süden kommen zuerst: Nord-ost, Süd-west.",
     text: "Zwischen Norden und Osten liegt [Nordosten].\n\nZwischen Süden und Westen liegt [Südwesten].\n\nZwischen Süden und Osten liegt [Südosten].\n\nZwischen N und NO liegt [NNO].\n\nZwischen W und NW liegt [WNW].\n\nZwischen S und SW liegt [SSW]." },
   { typ: "auswahl", auftrag: "Gegenrichtung: Du gehst in diese Richtung und drehst dich ganz um. Wohin schaust du jetzt?",
     fragen: "Norden\n* Süden\n- Osten\n- Westen\n\nNordosten\n* Südwesten\n- Südosten\n- Nordwesten\n\nWesten\n* Osten\n- Norden\n- Süden\n\nSüdosten\n* Nordwesten\n- Nordosten\n- Südwesten" },
   { typ: "auswahl", auftrag: "Wie verläuft die Luftlinie? Nimm die Schulkarte und die Windrose.",
     tipp: "Suche zuerst den ersten Ort, dann den zweiten. In welche Richtung musst du von dort aus gehen?",
     fragen: "Stein – Säntis\n* von N nach S\n- von S nach N\n- von W nach O\n\nOberegg – Reute\n* von W nach O\n- von O nach W\n- von N nach S\n\nWaldstatt – Schönengrund\n* von NO nach SW\n- von SW nach NO\n- von NW nach SO\n\nRehetobel – Altstätten\n* von NW nach SO\n- von SO nach NW\n- von NO nach SW" },
   { typ: "eingabe", auftrag: "Rechne mit dem Massstab 1 : 75 000 in Kilometer um. Schreibe nur die Zahl.", klein: true,
     tipp: "1 cm sind 750 m. 4 cm sind also 3000 m = 3 km. Kommazahlen schreibst du mit Komma, z. B. 1,5.",
     fragen: "2 cm = 1,5 | 1.5 | 1,5 km | 1.5 km\n4 cm = 3 | 3 km\n8 cm = 6 | 6 km\n12 cm = 9 | 9 km" },
   { typ: "auswahl", auftrag: "Distanz messen: Miss auf der Schulkarte mit dem Massstreifen. Wie weit ist es ungefähr in Wirklichkeit?",
     tipp: "Lege den Massstreifen genau von einem Ort zum anderen.",
     fragen: "Kirche Wolfhalden – Kirche Walzenhausen\n* etwa 4 km\n- etwa 1 km\n- etwa 9 km\n\nKirche Walzenhausen – Kirche Altenrhein\n* etwa 6 km\n- etwa 2 km\n- etwa 11 km\n\nKapelle Meglisalp – Bahnhof Wasserauen\n* etwa 4,5 km\n- etwa 1,5 km\n- etwa 9 km\n\nKirche Heiden – Kirche Trogen\n* etwa 6,5 km\n- etwa 3 km\n- etwa 12 km" },
   { typ: "lueckentext", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose.", bausteine: true, extra: "Wald, Kronberg",
     tipp: "Suche zuerst den Ort am Schluss vom Satz. Lege dort den Massstreifen an und drehe ihn in die Himmelsrichtung.",
     text: "Die Ortschaft [Trogen] liegt etwa 5 km N von Gais.\n\nDie Ortschaft [Bühler] liegt etwa 2,5 km SO von Teufen.\n\nDer Hügel [Hundwiler Höhi] liegt etwa 6,5 km SO von Herisau.\n\nDie Stadt [Altstätten] liegt etwa 5 km S von Oberegg.\n\nDer See [Seealpsee] liegt etwa 7 km S von Appenzell.\n\nDie Höhle [Kristallhöhle] liegt etwa 10 km O von Appenzell." },
   { typ: "sortieren", auftrag: "Höhenstufen: Lies im Höhenprofil ab. In welcher Stufe liegt der Ort?", bild: "hoehenprofil.svg", bildtext: "Höhenprofil vom Säntis bis zum Alten Rhein mit den Grenzen bei 600, 1200, 1600 und 2400 m",
     tipp: "Die roten Linien sind die Grenzen. Liegt der Punkt über oder unter der Linie?",
     gruppen: "unter 600 m, 600 bis 1200 m, 1200 bis 1600 m, über 2400 m",
     woerter: "Thal = unter 600 m\nAlter Rhein = unter 600 m\nHeiden = 600 bis 1200 m\nSpeicher = 600 bis 1200 m\nUrnäsch = 600 bis 1200 m\nRehetobel = 600 bis 1200 m\nSchwägalp = 1200 bis 1600 m\nSäntis = über 2400 m" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t1-3",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 3,
  sterneVon: 5,
  thema: "Mit Karte: Richtungen schreiben, Massstab rechnen, Ergänze, Höhenprofil ablesen",
  tasks: [
   { typ: "eingabe", auftrag: "Windrose: Schreibe die Abkürzung der Himmelsrichtung (z. B. NNO).", bild: "windrose.svg", bildtext: "Windrose mit 16 Spitzen, oben N, die anderen Spitzen nummeriert",
     tipp: "Zuerst die Hauptrichtungen suchen (N, O, S, W), dann die Zwischenrichtungen. Osten kürzt man mit O ab.",
     fragen: "Nummer 2 = NO\nNummer 6 = SO\nNummer 14 = NW\nNummer 1 = NNO\nNummer 5 = OSO\nNummer 9 = SSW\nNummer 13 = WNW\nNummer 15 = NNW" },
   { typ: "eingabe", auftrag: "Schreibe die Gegenrichtung als Abkürzung.",
     tipp: "Jeder Buchstabe dreht sich um: N wird S, O wird W.",
     fragen: "NO = SW\nWNW = OSO\nSSO = NNW\nO = W\nSW = NO\nNNO = SSW" },
   { typ: "eingabe", auftrag: "Wie verläuft die Luftlinie? Nimm die Schulkarte und schreibe die Richtung als Abkürzung.",
     tipp: "Der erste Ort ist der Anfang. Schau von dort aus zum zweiten Ort.",
     fragen: "Wald – Bühler: von NO nach … = SW\nHerisau – Urnäsch: von N nach … = S\nTeufen – Bühler: von NW nach … = SO\nWalzenhausen – Altenrhein: von … nach NW = SO\nAppenzell – Gais: von … nach NO = SW" },
   { typ: "auswahl", auftrag: "Schau die Skizze an: In welcher Himmelsrichtung liegt der zweite Ort?", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     tipp: "Stell dich in Gedanken auf den ersten Ort. Oben ist Norden.",
     fragen: "Von Herisau (2) aus: Wo liegt Urnäsch (1)?\n* im Süden\n- im Norden\n- im Osten\n\nVon Herisau (2) aus: Wo liegt Teufen (8)?\n* im Osten\n- im Westen\n- im Süden\n\nVon Gais (10) aus: Wo liegt Appenzell (I)?\n* im Südwesten\n- im Nordosten\n- im Nordwesten\n\nVon Appenzell (I) aus: Wo liegt Oberegg (V)?\n* im Nordosten\n- im Südosten\n- im Nordwesten" },
   { typ: "eingabe", auftrag: "Massstab 1 : 75 000: Rechne um. Schreibe nur die Zahl.", klein: true,
     tipp: "1 cm = 750 m. Für Kilometer → Zentimeter rechnest du rückwärts: 3 km sind 4 cm.",
     fragen: "6 cm sind … km = 4,5 | 4.5\n10 cm sind … km = 7,5 | 7.5\n16 cm sind … km = 12\n3 km sind … cm = 4\n9 km sind … cm = 12\n1,5 km sind … cm = 2" },
   { typ: "eingabe", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose: Welcher Ort ist es?", klein: true,
     tipp: "Lege den Massstreifen beim zweiten Ort an und drehe ihn in die richtige Himmelsrichtung.",
     fragen: "Ortschaft, 4 km NW von Hundwil = Herisau\nOrtschaft, 3,5 km N von Wolfhalden = Oberegg\nOrtschaft, 5 km S von Trogen = Gais\nBerg, 5,5 km W vom Hohen Kasten = Ebenalp\nFlugplatz, 4 km N von Wolfhalden = Altenrhein\nHöhle, 5,5 km NO vom Hohen Kasten = Kristallhöhle\nStadt, 9 km NW von Gais = St. Gallen | St.Gallen | Sankt Gallen" },
   { typ: "eingabe", auftrag: "Höhenprofil: Lies ab, wie hoch der Ort liegt. Schreibe nur die Zahl (Meter).", bild: "hoehenprofil.svg", bildtext: "Höhenprofil vom Säntis bis zum Alten Rhein", klein: true,
     tipp: "Jede feine Linie sind 100 m. Liegt der Punkt genau zwischen zwei Linien, sind es 50 m mehr.",
     fragen: "Schwägalp = 1300\nUrnäsch = 850\nThal = 400\nRehetobel = 950\nHeiden = 800" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t1-4",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 4,
  sterneVon: 5,
  thema: "Mit Karte: alle Richtungen, Signaturen, Ergänze, genau messen, Höhenprofil",
  tasks: [
   { typ: "eingabe", auftrag: "Windrose: Schreibe die Abkürzung der Himmelsrichtung.", bild: "windrose.svg", bildtext: "Windrose mit 16 Spitzen, oben N, die anderen Spitzen nummeriert",
     fragen: "Nummer 3 = ONO\nNummer 4 = O\nNummer 7 = SSO\nNummer 8 = S\nNummer 10 = SW\nNummer 11 = WSW\nNummer 12 = W" },
   { typ: "eingabe", auftrag: "Kartenzeichen: Schreibe, was das Zeichen bedeutet.", bild: "signaturen.svg", bildtext: "Zwanzig nummerierte Kartenzeichen wie in der Legende der Schulkarte", klein: true,
     fragen: "2 = Autobahn\n3 = Ruine\n4 = Kantonsgrenze\n8 = Zählkurve\n10 = Nebenstrasse\n11 = Kloster\n13 = Schloss | Burg | Schloss, Burg\n14 = Klubhütte | Hütte\n16 = Luftseilbahn | Seilbahn | Sesselbahn | Luftseilbahn und Sesselbahn\n18 = Bahn | Eisenbahn | Zug | Normalspurbahn | Schmalspurbahn | Zahnradbahn\n19 = Fahrweg" },
   { typ: "eingabe", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose: Welcher Ort ist es?", klein: true,
     tipp: "Lege den Massstreifen beim zweiten Ort an und drehe ihn in die richtige Himmelsrichtung.",
     fragen: "Hügel, 6,5 km SO von Herisau = Hundwiler Höhi | Hundwilerhöhi | Hundwiler Höhe\nHöhle, 7,5 km SO von Gais = Kristallhöhle\nFlugplatz, 5,5 km NW von Walzenhausen = Altenrhein\nHügel, 6 km W von Altstätten = Gäbris\nBerg, 5,5 km S von der Hundwiler Höhi = Kronberg\nBahnstation, 3 km NO vom Seealpsee = Wasserauen\nKapelle, 8 km NO von Gais = St. Anton | St.Anton | Sankt Anton" },
   { typ: "eingabe", auftrag: "Ergänze umgekehrt: In welcher Himmelsrichtung liegt der Ort? Schreibe die Abkürzung.",
     tipp: "Stell dich auf der Karte auf den zweiten Ort und schau zum ersten.",
     fragen: "Urnäsch liegt von Herisau aus im … = S\nAppenzell liegt von Gais aus im … = SW\nAltenrhein liegt von Walzenhausen aus im … = NW\nDer Säntis liegt von der Ebenalp aus im … = SW\nTrogen liegt von Bühler aus im … = NO\nOberegg liegt von Wolfhalden aus im … = N\nAltstätten liegt vom Gäbris aus im … = O" },
   { typ: "auswahl", auftrag: "Distanz messen: Miss mit dem Massstreifen auf der Schulkarte. Wie weit ist es ungefähr?",
     tipp: "1 cm auf der Karte sind 750 m. Miss genau, die Antworten liegen nahe beieinander.",
     fragen: "Gäbris – Hundwiler Höhi\n* etwa 11 km\n- etwa 8 km\n- etwa 14 km\n\nKirche Rehetobel – Kirche Gais\n* etwa 7,5 km\n- etwa 5 km\n- etwa 10 km\n\nKronbergbahn: Talstation Jakobsbad – Bergstation Kronberg\n* etwa 3 km\n- etwa 1 km\n- etwa 5 km\n\nKirche Stein – Kirche Hundwil\n* etwa 2 km\n- etwa 4 km\n- etwa 6 km\n\nHerisau – Urnäsch\n* etwa 8 km\n- etwa 5 km\n- etwa 11 km" },
   { typ: "richtigfalsch", auftrag: "Höhenprofil: Richtig oder falsch?", bild: "hoehenprofil.svg", bildtext: "Höhenprofil vom Säntis bis zum Alten Rhein mit den Grenzen bei 600, 1200, 1600 und 2400 m",
     aussagen: "R: Die Schwägalp liegt zwischen der Laubwald- und der Nadelwaldgrenze.\nF: Urnäsch liegt unter der Acker- und Rebengrenze.\nR: Nur der Säntis liegt über der Schneegrenze.\nR: Thal liegt unter der Acker- und Rebengrenze.\nF: Heiden liegt über der Laubwaldgrenze.\nF: Die Sitter ist der tiefste Punkt im Profil." }
  ]
 },
 {
  id: "pub-nmg-appenzell-t1-5",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 5,
  sterneVon: 5,
  thema: "Mit Karte: alles selber schreiben, rechnen und genau messen",
  tasks: [
   { typ: "eingabe", auftrag: "Windrose: Schreibe zu jeder Nummer die Abkürzung.", bild: "windrose.svg", bildtext: "Windrose mit 16 Spitzen, oben N, die anderen Spitzen nummeriert", klein: true,
     fragen: "Nummer 1 = NNO\nNummer 2 = NO\nNummer 3 = ONO\nNummer 4 = O\nNummer 5 = OSO\nNummer 6 = SO\nNummer 7 = SSO\nNummer 8 = S\nNummer 9 = SSW\nNummer 10 = SW\nNummer 11 = WSW\nNummer 12 = W\nNummer 13 = WNW\nNummer 14 = NW\nNummer 15 = NNW" },
   { typ: "eingabe", auftrag: "Kartenzeichen: Schreibe, was jedes Zeichen bedeutet.", bild: "signaturen.svg", bildtext: "Zwanzig nummerierte Kartenzeichen wie in der Legende der Schulkarte", klein: true,
     fragen: "1 = Kirche\n2 = Autobahn\n3 = Ruine\n4 = Kantonsgrenze\n5 = Höhle\n7 = Kapelle\n8 = Zählkurve\n9 = Schlachtfeld\n10 = Nebenstrasse\n11 = Kloster\n12 = Fussweg\n13 = Schloss | Burg | Schloss, Burg\n14 = Klubhütte | Hütte\n15 = Flugplatz\n16 = Luftseilbahn | Seilbahn | Sesselbahn | Luftseilbahn und Sesselbahn\n17 = Hauptstrasse\n18 = Bahn | Eisenbahn | Zug | Normalspurbahn | Schmalspurbahn | Zahnradbahn\n19 = Fahrweg\n20 = Seetiefe" },
   { typ: "eingabe", auftrag: "Massstab 1 : 75 000: Rechne um.", klein: true,
     tipp: "1 cm auf der Karte sind 750 m. Für 4 cm auf der Karte sind es 3 km.",
     fragen: "1 cm auf der Karte sind in Wirklichkeit … m = 750\n5 cm auf der Karte sind in Wirklichkeit … km = 3,75 | 3.75\n11 cm auf der Karte sind in Wirklichkeit … km = 8,25 | 8.25\n3 km in Wirklichkeit sind auf der Karte … cm = 4\n7,5 km in Wirklichkeit sind auf der Karte … cm = 10\n2,25 km in Wirklichkeit sind auf der Karte … cm = 3" },
   { typ: "auswahl", auftrag: "Distanz messen: Miss sehr genau mit dem Massstreifen. Wie weit ist es?",
     tipp: "Die Antworten liegen nahe beieinander. Lege den Massstreifen genau an die Punkte.",
     fragen: "Kirche Wolfhalden – Kirche Walzenhausen\n* etwa 4 km\n- etwa 2,5 km\n- etwa 5,5 km\n\nKirche Walzenhausen – Kirche Altenrhein\n* etwa 6 km\n- etwa 4,5 km\n- etwa 7,5 km\n\nKapelle Meglisalp – Bahnhof Wasserauen\n* etwa 4,5 km\n- etwa 3 km\n- etwa 6 km\n\nKirche Heiden – Kirche Trogen\n* etwa 6,5 km\n- etwa 5 km\n- etwa 8 km\n\nGäbris – Hundwiler Höhi\n* etwa 11 km\n- etwa 9,5 km\n- etwa 12,5 km" },
   { typ: "eingabe", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose: Welcher Ort ist es?", klein: true,
     tipp: "Lege den Massstreifen beim zweiten Ort an und drehe ihn in die richtige Himmelsrichtung.",
     fragen: "Ortschaft, 8 km N von Urnäsch = Herisau\nOrtschaft, 5 km SW von Gais = Appenzell\nOrtschaft, 2,5 km SO von Teufen = Bühler\nBerg, 6,5 km SW von der Ebenalp = Säntis\nStadt, 5 km S von Oberegg = Altstätten\nSee, 7 km S von Appenzell = Seealpsee\nHöhle, 10 km O von Appenzell = Kristallhöhle" },
   { typ: "eingabe", auftrag: "Himmelsrichtung: In welcher Richtung liegt der Ort? Schreibe die Abkürzung.", klein: true,
     tipp: "Stell dich auf der Karte auf den zweiten Ort und schau zum ersten.",
     fragen: "Herisau liegt von Urnäsch aus im … = N\nGais liegt von Appenzell aus im … = NO\nTeufen liegt von Bühler aus im … = NW\nWalzenhausen liegt von Altenrhein aus im … = SO\nWolfhalden liegt von Oberegg aus im … = S\nDie Ebenalp liegt vom Säntis aus im … = NO\nBühler liegt von Trogen aus im … = SW" },
   { typ: "eingabe", auftrag: "Höhenprofil: Lies ab, wie hoch der Ort liegt. Schreibe nur die Zahl (Meter).", bild: "hoehenprofil.svg", bildtext: "Höhenprofil vom Säntis bis zum Alten Rhein", klein: true,
     tipp: "Jede feine Linie sind 100 m. Liegt der Punkt genau zwischen zwei Linien, sind es 50 m mehr.",
     fragen: "Säntis = 2500\nSchwellbrunn = 950\nStein = 800\nSpeicher = 900\nWolfhalden = 700" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t1-messen",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: true,
  name: "Appenzellerland Teil 1: Messen",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 3,
  sterneVon: 5,
  thema: "Mit Karte: 20 Mal messen und den Ort finden wie AB 1.5",
  tasks: [
   { typ: "eingabe", auftrag: "Ergänze mit der Karte, dem Massstreifen und der Windrose: Welcher Ort ist es?", klein: true,
     tipp: "Suche zuerst den Ort am Schluss. Lege dort den Massstreifen an und drehe ihn in die Himmelsrichtung. 1 cm auf der Karte sind 750 m.",
     fragen: "Ortschaft, 8,5 km W von Teufen = Herisau\nBerg, 5,5 km O von der Ebenalp = Hoher Kasten | Hohe Kasten | Kasten\nFlugplatz, 7,5 km N von Oberegg = Altenrhein\nOrtschaft, 2,5 km W von Waldstatt = Schwellbrunn\nSee, 3 km SW von Wasserauen = Seealpsee\nOrtschaft, 10 km SW von Oberegg = Gais\nHöhle, 9,5 km O von Appenzell = Kristallhöhle | Kristallhoehle\nOrtschaft, 4 km SO von Herisau = Hundwil\nStadt, 8,5 km S von Wolfhalden = Altstätten | Altstaetten\nBerg, 9 km S von Gonten = Säntis | Saentis\nOrtschaft, 7,5 km NO von Gonten = Bühler | Buehler\nHügel, 9,5 km N von der Schwägalp = Hundwiler Höhi | Hundwilerhöhi | Hundwiler Höhe\nOrtschaft, 4 km O von Wolfhalden = Walzenhausen\nPasshöhe, 12 km S von Hundwil = Schwägalp | Schwaegalp\nOrtschaft, 7 km N vom Seealpsee = Appenzell\nOrtschaft, 8,5 km W von Gais = Stein\nHügel, 6 km W von Altstätten = Gäbris | Gaebris\nOrtschaft, 5 km SW von Walzenhausen = Oberegg\nOrtschaft, 12 km NO von Urnäsch = Teufen\nOrtschaft, 3,5 km S von Herisau = Waldstatt" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t2-1",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: false,
  name: "Appenzellerland Teil 2",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 1,
  sterneVon: 5,
  thema: "Ohne Karte: Ausserrhoden oder Innerrhoden, Säntis-Bild erkennen",
  tasks: [
   { typ: "sortieren", auftrag: "Gehört der Ort zu Ausserrhoden oder zu Innerrhoden?",
     tipp: "Innerrhoden hat 5 Bezirke. Einer davon liegt ganz allein im Osten.",
     gruppen: "Appenzell Ausserrhoden, Appenzell Innerrhoden",
     woerter: "Herisau = Appenzell Ausserrhoden\nTrogen = Appenzell Ausserrhoden\nHeiden = Appenzell Ausserrhoden\nUrnäsch = Appenzell Ausserrhoden\nTeufen = Appenzell Ausserrhoden\nWalzenhausen = Appenzell Ausserrhoden\nAppenzell = Appenzell Innerrhoden\nGonten = Appenzell Innerrhoden\nOberegg = Appenzell Innerrhoden\nSchwende-Rüte = Appenzell Innerrhoden\nSchlatt-Haslen = Appenzell Innerrhoden" },
   { typ: "auswahl", auftrag: "Wähle die richtige Antwort.",
     fragen: "Wie viele Gemeinden hat Appenzell Ausserrhoden?\n* 20\n- 6\n- 26\n\nWie viele Bezirke hat Appenzell Innerrhoden?\n* 5\n- 20\n- 3\n\nWelcher Bezirk von Innerrhoden liegt ganz allein im Osten?\n* Oberegg\n- Gonten\n- Schwende-Rüte\n\nWelches ist die grösste Gemeinde von Ausserrhoden?\n* Herisau\n- Wald\n- Stein" },
   { typ: "paare", auftrag: "Blick zum Säntis: Was ist das?", bild: "alpstein.svg", bildtext: "Blick von Osten auf den Alpstein mit dem Säntis, nummeriert wie auf dem Blatt «Blick zum Säntis»",
     tipp: "Der Säntis hat oben eine hohe Antenne. Der See liegt im Tal.",
     paare: "Nummer 9 = Säntis\nNummer 6 = Seealpsee\nNummer 7 = Wasserauen\nNummer 3 = Altmann\nNummer 10 = Ebenalp\nNummer 4 = Meglisalp" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: Der Säntis ist der höchste Berg im Alpstein.\nF: Der Seealpsee ist ein Berg.\nR: Ausserrhoden hat 20 Gemeinden.\nF: Innerrhoden hat 20 Bezirke.\nR: Der Hauptort von Innerrhoden heisst Appenzell.\nF: Wasserauen liegt auf dem Gipfel vom Säntis." }
  ]
 },
 {
  id: "pub-nmg-appenzell-t2-2",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: false,
  name: "Appenzellerland Teil 2",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 2,
  sterneVon: 5,
  thema: "Ohne Karte: Gemeinden zuordnen und Säntis-Bild",
  tasks: [
   { typ: "lueckentext", auftrag: "Setze ein.", bausteine: true, extra: "26, Trogen, Ebenalp",
     text: "Appenzell Ausserrhoden hat [20] Gemeinden.\n\nAppenzell Innerrhoden hat [5] Bezirke.\n\nDie grösste Gemeinde von Ausserrhoden ist [Herisau].\n\nDer Hauptort von Innerrhoden heisst [Appenzell].\n\nDer höchste Berg im Alpstein ist der [Säntis]." },
   { typ: "paare", auftrag: "Gemeinden: Welcher Ort hat diese Nummer auf der Skizze?", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     tipp: "Die Nummern sind gleich wie auf deinem Arbeitsblatt «20 Gemeinden in Ausserrhoden».",
     paare: "1 = Urnäsch\n2 = Herisau\n8 = Teufen\n10 = Gais\n12 = Trogen\n16 = Heiden\nI = Appenzell\nV = Oberegg" },
   { typ: "auswahl", auftrag: "Blick zum Säntis: Was ist die Nummer?", bild: "alpstein.svg", bildtext: "Blick von Osten auf den Alpstein mit dem Säntis, nummeriert wie auf dem Blatt «Blick zum Säntis»",
     fragen: "Nummer 1\n* Zwinglipass\n- Rotsteinpass\n- Lisengrat\n\nNummer 5\n* Rotsteinpass\n- Zwinglipass\n- Öhrli\n\nNummer 8\n* Lisengrat\n- Marwees\n- Schäfler\n\nNummer 14\n* Stockberg\n- Girenspitz\n- Ebenalp" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t2-3",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: false,
  name: "Appenzellerland Teil 2",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 3,
  sterneVon: 5,
  thema: "Ohne Karte: Gemeinden und Säntis-Bild selber schreiben",
  tasks: [
   { typ: "eingabe", auftrag: "Gemeinden: Schreibe den Namen zur Nummer auf der Skizze.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     tipp: "Die Nummern sind gleich wie auf deinem Arbeitsblatt «20 Gemeinden in Ausserrhoden».",
     fragen: "1 = Urnäsch\n2 = Herisau\n6 = Schönengrund\n8 = Teufen\n10 = Gais\n12 = Trogen\n16 = Heiden\n20 = Reute\nI = Appenzell\nV = Oberegg" },
   { typ: "eingabe", auftrag: "Gemeinden: Schreibe den Namen zur Nummer auf der Skizze.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     tipp: "Kreise sind Gemeinden von Ausserrhoden, Vierecke sind Bezirke von Innerrhoden.",
     fragen: "3 = Schwellbrunn\n4 = Hundwil\n5 = Stein\n7 = Waldstatt\n9 = Bühler\n11 = Speicher\n13 = Rehetobel\n19 = Walzenhausen\nIII = Schlatt-Haslen | Schlatt Haslen\nIV = Gonten" },
   { typ: "eingabe", auftrag: "Blick zum Säntis: Schreibe den Namen zur Nummer.", bild: "alpstein.svg", bildtext: "Blick von Osten auf den Alpstein mit dem Säntis, nummeriert wie auf dem Blatt «Blick zum Säntis»", klein: true,
     fragen: "9 = Säntis\n6 = Seealpsee\n7 = Wasserauen\n3 = Altmann\n2 = Marwees\n11 = Girenspitz\n12 = Öhrli | Oehrli\n13 = Schäfler | Schaefler" },
   { typ: "richtigfalsch", auftrag: "Säntis und Alpstein: Richtig oder falsch?",
     aussagen: "R: Der Seealpsee ist ein See im Alpstein.\nF: Die Ebenalp ist ein See.\nR: Wasserauen liegt unten im Tal.\nF: Der Zwinglipass ist ein See.\nR: Der Säntis ist der höchste Berg im Alpstein." }
  ]
 },
 {
  id: "pub-nmg-appenzell-t2-4",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: false,
  name: "Appenzellerland Teil 2",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 4,
  sterneVon: 5,
  thema: "Ohne Karte: alle 20 Gemeinden, 5 Bezirke und das ganze Säntis-Bild",
  tasks: [
   { typ: "eingabe", auftrag: "Ausserrhoden: Schreibe die Gemeinden 1 bis 10.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     fragen: "1 = Urnäsch\n2 = Herisau\n3 = Schwellbrunn\n4 = Hundwil\n5 = Stein\n6 = Schönengrund\n7 = Waldstatt\n8 = Teufen\n9 = Bühler\n10 = Gais" },
   { typ: "eingabe", auftrag: "Ausserrhoden: Schreibe die Gemeinden 11 bis 20.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     fragen: "11 = Speicher\n12 = Trogen\n13 = Rehetobel\n14 = Wald\n15 = Grub\n16 = Heiden\n17 = Wolfhalden\n18 = Lutzenberg\n19 = Walzenhausen\n20 = Reute" },
   { typ: "eingabe", auftrag: "Innerrhoden: Schreibe die 5 Bezirke.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     fragen: "I = Appenzell\nII = Schwende-Rüte | Schwende Rüte\nIII = Schlatt-Haslen | Schlatt Haslen\nIV = Gonten\nV = Oberegg" },
   { typ: "eingabe", auftrag: "Blick zum Säntis: Schreibe den Namen zur Nummer.", bild: "alpstein.svg", bildtext: "Blick von Osten auf den Alpstein mit dem Säntis, nummeriert wie auf dem Blatt «Blick zum Säntis»", klein: true,
     fragen: "1 = Zwinglipass\n2 = Marwees\n3 = Altmann\n4 = Meglisalp\n5 = Rotsteinpass\n6 = Seealpsee\n7 = Wasserauen\n8 = Lisengrat\n9 = Säntis\n10 = Ebenalp\n11 = Girenspitz\n12 = Öhrli | Oehrli\n13 = Schäfler | Schaefler\n14 = Stockberg" }
  ]
 },
 {
  id: "pub-nmg-appenzell-t2-5",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  karte: false,
  name: "Appenzellerland Teil 2",
  fach: "NMG",
  stufe: "5. Klasse",
  sterne: 5,
  sterneVon: 5,
  thema: "Ohne Karte: Nummern, Bezirke, Lage der Gemeinden und Säntis-Bild umgekehrt",
  tasks: [
   { typ: "eingabe", auftrag: "Ausserrhoden: Welche Nummer hat die Gemeinde auf der Skizze?", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken", klein: true,
     fragen: "Trogen = 12\nWaldstatt = 7\nGrub = 15\nLutzenberg = 18\nSchönengrund = 6\nBühler = 9\nRehetobel = 13\nWolfhalden = 17\nStein = 5\nHundwil = 4\nReute = 20\nSchwellbrunn = 3" },
   { typ: "eingabe", auftrag: "Innerrhoden: Welche Zahl hat der Bezirk auf der Skizze? Schreibe die römische Zahl.", bild: "gemeinden.svg", bildtext: "Skizze vom Appenzellerland mit den Gemeinden und Bezirken",
     fragen: "Oberegg = V | 5\nGonten = IV | 4\nSchlatt-Haslen = III | 3\nSchwende-Rüte = II | 2\nAppenzell = I | 1" },
   { typ: "lueckentext", auftrag: "Schreibe das fehlende Wort selber in die Lücke.", bausteine: false,
     text: "Der Hauptort von Innerrhoden heisst [Appenzell].\n\nDer Bezirk [Oberegg] liegt getrennt vom übrigen Innerrhoden.\n\nDie grösste Gemeinde von Ausserrhoden ist [Herisau].\n\nAusserrhoden hat [20] Gemeinden und Innerrhoden hat [5] Bezirke.\n\nDer höchste Berg im Alpstein ist der [Säntis]." },
   { typ: "reihenfolge", auftrag: "Ordne die Gemeinden von Westen nach Osten.", nebeneinander: false,
     tipp: "Denk an die Skizze: Westen ist links, Osten ist rechts.",
     teile: "Schönengrund\nHerisau\nTeufen\nTrogen\nHeiden\nWalzenhausen" },
   { typ: "eingabe", auftrag: "Blick zum Säntis: Welche Nummer hat der Ort im Bild?", bild: "alpstein.svg", bildtext: "Blick von Osten auf den Alpstein mit dem Säntis, nummeriert wie auf dem Blatt «Blick zum Säntis»", klein: true,
     fragen: "Seealpsee = 6\nSäntis = 9\nAltmann = 3\nEbenalp = 10\nZwinglipass = 1\nÖhrli = 12\nWasserauen = 7\nRotsteinpass = 5\nStockberg = 14\nMeglisalp = 4\nLisengrat = 8\nSchäfler = 13\nMarwees = 2\nGirenspitz = 11" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: Oberegg gehört zu Innerrhoden, liegt aber nicht beim übrigen Innerrhoden.\nF: Herisau gehört zu Innerrhoden.\nR: Walzenhausen liegt nahe am Bodensee.\nF: Schönengrund liegt im Osten von Ausserrhoden.\nR: Der Seealpsee liegt zwischen Wasserauen und der Meglisalp.\nF: Teufen gehört zu Innerrhoden." }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-5",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 1,
  thema: "Dopplungen, tz/ck und langes ie: neue Wörter einsetzen",
  tasks: [
   { typ: "lueckentext", auftrag: "l oder ll? Setze ein.", bausteine: true,
     tipp: "Klatsche die Silben: Kel-ler. Hörst du nach einem kurzen Selbstlaut den Laut zweimal, schreibst du ll.",
     text: "Ba[ll] · Ke[ll]er · Wo[ll]e · Sa[l]at · Bri[ll]e · Fe[ll] · Mau[l] · Schu[l]e · Ro[ll]er · Ta[l] · Gri[ll] · Ze[ll]e" },
   { typ: "lueckentext", auftrag: "n oder nn? Setze ein.", bausteine: true,
     text: "Ta[nn]e · Kro[n]e · So[nn]e · Ka[nn]e · Ho[n]ig · Ri[nn]e · Mo[n]d · Wa[nn]e · Ka[n]u · Spi[nn]e · Ki[n]o · Ba[n]ane" },
   { typ: "lueckentext", auftrag: "p oder pp? Setze ein.", bausteine: true,
     text: "Su[pp]e · Pu[pp]e · Gru[pp]e · Lu[p]e · Ka[pp]e · Li[pp]e · Tre[pp]e · Ra[pp]en · Pa[p]ier · Kla[pp]e · Tul[p]e · Ma[pp]e" },
   { typ: "paare", auftrag: "Welche zwei Silben gehören zusammen?",
     paare: "Kis = sen\nTel = ler\nKan = ne\nPup = pe\nWol = ke\nTep = pich\nSchlüs = sel\nMit = tag" },
   { typ: "lueckentext", auftrag: "ie oder i? Setze ein.", bausteine: true,
     tipp: "Hörst du ein langes i, schreibst du meistens ie: Sp-ie-l. Ein kurzes i schreibst du nur i: K-i-nd.",
     text: "Sp[ie]l · W[i]nter · B[ie]ne · K[i]nd · Fl[ie]ge · G[i]ft · W[ie]se · R[i]ng · D[ie]b · St[i]ft · Z[ie]l · S[i]lber" },
   { typ: "lueckentext", auftrag: "Auf dem Bauernhof: Was gehört in die Lücken?", bausteine: true,
     text: "Lea wohnt auf einem Bauernhof. Am Morgen fü[tt]ert sie die Hühner. Die Ka[tz]e schläft in der So[nn]e. Im Sta[ll] steht eine braune Kuh. Lea bringt ihr frisches Wa[ss]er. Am Abend ko[mm]t ihr Vater nach Hause. Alle e[ss]en zusammen eine Su[pp]e." },
   { typ: "auswahl", auftrag: "Welches Wort ist richtig geschrieben?",
     fragen: "Was steht auf dem Tisch?\n* Teller\n- Teler\n- Tehler\n\nWas trägst du im Winter auf dem Kopf?\n* Mütze\n- Müze\n- Müzze\n\nWas bringt die Post?\n* Brief\n- Brif\n- Brihf\n\nWas läutet im Kirchturm?\n* Glocke\n- Gloke\n- Glokke\n\nWas machen die Fische?\n* schwimmen\n- schwimen\n- schwiemen" }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-6",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Dopplungen, tz/ck und langes ie: neue Wörter, Buchstaben selber tippen",
  tasks: [
   { typ: "lueckentext", auftrag: "s oder ss? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "Nach einem kurzen Selbstlaut hörst du beim Klatschen den Laut zweimal: Kis-sen. Dann schreibst du ss. Nach einem langen Laut nur s: Do-se.",
     text: "Ki[ss]en · Do[s]e · Fa[ss] · Me[ss]er · Ta[ss]e · Flu[ss] · Glä[s]er · Schlo[ss] · Ho[s]e · Ka[ss]e · Ri[ss] · Rie[s]e" },
   { typ: "lueckentext", auftrag: "m oder mm? Schreibe die fehlenden Buchstaben.", bausteine: false,
     text: "Ha[mm]er · Blu[m]e · Zi[mm]er · Na[m]e · Schwa[mm] · Kla[mm]er · Tro[mm]el · Hu[mm]el · Krü[m]el · Sa[m]en · Li[m]o · Fla[mm]e" },
   { typ: "lueckentext", auftrag: "z oder tz? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "tz steht nur nach einem kurzen Selbstlaut: Blitz. Nach l, n, r und nach einem langen Laut oder ei, au, eu steht z: Salz, Heizung.",
     text: "Bli[tz] · Wi[tz] · Schmer[z] · Ta[tz]e · Sal[z] · Si[tz] · Hei[z]ung · Schwei[z] · Ar[z]t · Spa[tz] · Ne[tz] · Glan[z]" },
   { typ: "lueckentext", auftrag: "k oder ck? Schreibe die fehlenden Buchstaben.", bausteine: false,
     tipp: "ck steht nur nach einem kurzen Selbstlaut: De-cke. Nach l, n, r und nach einem langen Laut steht k: Wol-ke, Ra-ke-te.",
     text: "Sa[ck] · Bal[k]on · Fle[ck] · Ra[k]ete · Schne[ck]e · De[ck]e · Wol[k]e · Hen[k]el · Spe[ck] · Brü[ck]e · Mar[k]t · Bli[ck]" },
   { typ: "lueckentext", auftrag: "ie oder i? Schreibe die fehlenden Buchstaben.", bausteine: false,
     text: "Sch[ie]ne · Pr[i]nz · Bl[i]tz · W[ie]ge · T[i]nte · D[ie]nstag · S[ie]b · F[i]nger · Sch[i]rm · G[ie]sskanne · K[i]ste · Pap[ie]r" },
   { typ: "lueckentext", auftrag: "Im Zoo: Schreibe die fehlenden Buchstaben.", bausteine: false,
     text: "Heute besuchen wir den Zoo. Zuerst sehen wir die A[ff]en. Sie kle[tt]ern auf einen Baum. Ein kleiner A[ff]e fri[ss]t eine Banane. Danach schauen wir den Robben zu. Sie schwi[mm]en schnell im Wa[ss]er. Das war ein spa[nn]ender Tag!" }
  ]
 },
 {
  id: "pub-deutsch-rechtschreiben-rep13-7",
  vergangen: true, /* Pipo 17.12.: im Schülerbereich unter «Vergangene» */
  name: "Rechtschreiben (Repetition 1-3)",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 3,
  thema: "Dopplungen, tz/ck und langes ie: Verben, Mehrzahl und Rätsel selber schreiben",
  tasks: [
   { typ: "eingabe", auftrag: "Schreibe die Er-Form. Die Dopplung bleibt.",
     tipp: "rollen → er rollt: Das ll bleibt.",
     fragen: "küssen: er … = küsst\npassen: es … = passt\nfassen: er … = fasst\nkippen: er … = kippt\nklappen: es … = klappt\nrollen: er … = rollt\nknallen: es … = knallt\nschaffen: er … = schafft\ndrücken: er … = drückt\nstimmen: es … = stimmt" },
   { typ: "lueckentext", auftrag: "Setze das Verb in der richtigen Form ein. Das Verb in Klammern hilft dir.", bausteine: false,
     tipp: "Die Dopplung bleibt, auch wenn sich das Verb verändert: schwimmen → sie schwimmt. Achtung: essen → er isst.",
     text: "Der Hund [bellt] (bellen) laut. Du [rennst] (rennen) schnell nach Hause. Lea [schwimmt] (schwimmen) im See. Der Ball [rollt] (rollen) unter das Auto. Papa [backt] (backen) einen Kuchen. Die Katze [sitzt] (sitzen) auf dem Dach. Opa [isst] (essen) eine Suppe. Mama [füllt] (füllen) die Flasche." },
   { typ: "eingabe", auftrag: "Schreibe die Mehrzahl.",
     tipp: "Aus a wird manchmal ä, aus o wird ö und aus u wird ü: der Ball → die Bälle.",
     fragen: "der Ball → die … = Bälle | die Bälle\nder Kamm → die … = Kämme | die Kämme\ndas Schloss → die … = Schlösser | die Schlösser\nder Fluss → die … = Flüsse | die Flüsse\ndie Nuss → die … = Nüsse | die Nüsse\nder Kuss → die … = Küsse | die Küsse\ndas Fass → die … = Fässer | die Fässer\ndas Bett → die … = Betten | die Betten\nder Klotz → die … = Klötze | die Klötze\ndas Brett → die … = Bretter | die Bretter" },
   { typ: "eingabe", auftrag: "Rätsel: Schreibe das Nomen. Jedes Wort hat einen doppelten Mitlaut, tz, ck oder ie.",
     fragen: "Daraus trinkt man Tee: die … = Tasse | Teetasse\nDarin schläft man in der Nacht: das … = Bett\nDamit schneidet man Brot: das … = Messer\nDieses Tier trägt sein Haus auf dem Rücken: die … = Schnecke\nEr leuchtet bei einem Gewitter am Himmel: der … = Blitz\nDarauf legt man in der Nacht den Kopf: das … = Kissen | Kopfkissen\nSie summt und macht Honig: die … = Biene\nDamit schliesst man eine Tür auf: der … = Schlüssel" },
   { typ: "eingabe", auftrag: "Die Selbstlaute sind vertauscht. Schreibe den Satz richtig.",
     fragen: "Am Sammar schwamman war am Saa. = Im Sommer schwimmen wir im See.\nMoon Brodor osst gorn Nosso. = Mein Bruder isst gern Nüsse.\nDii Kitzi klittirt iif din Biim. = Die Katze klettert auf den Baum.\nWur buckun um Muntug Kuksu. = Wir backen am Montag Kekse." },
   { typ: "eingabe", auftrag: "Die Wörter stehen rückwärts. Schreibe jeden Satz richtig. Achte auf die Dopplungen, tz und ck.",
     fragen: "Wasser im schwimmt Fisch Der. = Der Fisch schwimmt im Wasser.\nSuppe heisse eine kocht Papa. = Papa kocht eine heisse Suppe.\nKissen weiche das auf sich legt Tim. = Tim legt sich auf das weiche Kissen.\nBrille neue eine hat Oma. = Oma hat eine neue Brille.\nTrommel die auf schlägt Mia. = Mia schlägt auf die Trommel.\nNüsse sammelt Eichhörnchen Das. = Das Eichhörnchen sammelt Nüsse." }
  ]
 },
 {
  id: "pub-mathe-zahlen-1b",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 1,
  thema: "Teilbarkeitsregeln anwenden, Faktoren und Würfelfolgen",
  tasks: [
   { typ: "paare", auftrag: "Welche Regel gehört zu welcher Teilbarkeit?", paare: "Die letzte Ziffer ist gerade. = durch 2 teilbar\nDie letzte Ziffer ist 0 oder 5. = durch 5 teilbar\nDie letzte Ziffer ist 0. = durch 10 teilbar\nDie Quersumme ist eine Zahl der Dreierreihe. = durch 3 teilbar\nDie Quersumme ist eine Zahl der Neunerreihe. = durch 9 teilbar" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?", tipp: "Die Quersumme ist die Summe aller Ziffern: 378 → 3 + 7 + 8 = 18.", aussagen: "R: 346 ist durch 2 teilbar.\nF: 527 ist durch 2 teilbar.\nR: 615 ist durch 5 teilbar.\nF: 512 ist durch 5 teilbar.\nR: 780 ist durch 10 teilbar.\nF: 705 ist durch 10 teilbar.\nR: 411 ist durch 3 teilbar.\nF: 502 ist durch 3 teilbar.\nR: 738 ist durch 9 teilbar.\nF: 456 ist durch 9 teilbar." },
   { typ: "auswahl", auftrag: "Kreuze alle passenden Zahlen an.", tipp: "Wenn eine Zahl durch zwei Zahlen teilbar sein muss, prüfst du beide Regeln.", fragen: "Welche Zahlen sind durch 2 und durch 5 teilbar?\n* 40\n- 55\n- 72\n* 130\n- 205\n* 990\n\nWelche Zahlen sind durch 2 und durch 3 teilbar?\n* 24\n- 39\n- 51\n* 84\n* 102\n- 115\n\nWelche Zahlen sind durch 9 teilbar?\n* 99\n* 189\n- 290\n* 333\n- 451\n* 702\n\nWelche Zahlen sind durch 5 teilbar?\n* 105\n- 252\n* 340\n- 501\n* 655\n* 1000" },
   { typ: "sortieren", auftrag: "Ist die Zahl durch 9 teilbar? Ordne zu.", tipp: "Die Quersumme ist die Summe aller Ziffern: 378 → 3 + 7 + 8 = 18.", gruppen: "durch 9 teilbar, nicht durch 9 teilbar", woerter: "81 = durch 9 teilbar\n99 = durch 9 teilbar\n108 = durch 9 teilbar\n145 = nicht durch 9 teilbar\n207 = durch 9 teilbar\n300 = nicht durch 9 teilbar\n369 = durch 9 teilbar\n512 = nicht durch 9 teilbar\n630 = durch 9 teilbar\n778 = nicht durch 9 teilbar" },
   { typ: "rechnen", fest: true, auftrag: "Zerlege die Zahl in zwei Faktoren.", tipp: "Frage dich: 5 mal wie viel gibt 30?", liste: "30 = 1 · __ | 30\n30 = 2 · __ | 15\n30 = 3 · __ | 10\n30 = 5 · __ | 6\n30 = 6 · __ | 5\n40 = 1 · __ | 40\n40 = 2 · __ | 20\n40 = 4 · __ | 10\n40 = 5 · __ | 8\n40 = 8 · __ | 5" },
   { typ: "division", a: "945", b: "5", auftrag: "Ist 945 durch 5 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-treppe.svg", bildtext: "Drei Treppen aus Holzwürfeln mit einer, zwei und drei Stufen", tipp: "Zähle die Würfel Säule für Säule.", liste: "1. Figur: __ Würfel | 1\n2. Figur: __ Würfel | 3\n3. Figur: __ Würfel | 6\n4. Figur: __ Würfel | 10\n5. Figur: __ Würfel | 15\nWie viele Würfel kommen von der 4. zur 5. Figur dazu? __ | 5" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "6, 12, 18, 24, __, __ | 30; 36\n2, 4, 8, 16, __, __ | 32; 64\n60, 54, 48, 42, __, __ | 36; 30\n11, 21, 31, 41, __, __ | 51; 61\n5, 15, 45, __, __ | 135; 405" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Schreibe zuerst alle Zahlen im Bereich auf, die zur ersten Regel passen. Streiche dann die falschen.", fragen: "Meine Zahl liegt zwischen 20 und 30. Sie ist durch 3 und durch 9 teilbar. = 27\nMeine Zahl liegt zwischen 65 und 75. Sie ist durch 2 und durch 5 teilbar. = 70\nMeine Zahl liegt zwischen 100 und 110. Ihre Quersumme ist 9. = 108\nMeine Zahl ist zweistellig und durch 10 teilbar. Ihre Quersumme ist 8. = 80" }
  ]
 },
 {
  id: "pub-mathe-zahlen-1a",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 1,
  thema: "Teilbarkeit durch 2, 3, 5, 9 und 10, Faktoren und Zahlenfolgen",
  tasks: [
   { typ: "lueckentext", auftrag: "Teilbarkeitsregeln: Setze ein.", bausteine: true, extra: "ungerade, Fünferreihe, erste", text: "Eine Zahl ist durch 2 teilbar, wenn die letzte Ziffer [gerade] ist.\n\nEine Zahl ist durch 5 teilbar, wenn die letzte Ziffer eine [~Null] oder eine [~Fünf] ist.\n\nEine Zahl ist durch 10 teilbar, wenn die [letzte] Ziffer eine Null ist.\n\nEine Zahl ist durch 3 teilbar, wenn die [Quersumme] eine Zahl der [Dreierreihe] ist.\n\nEine Zahl ist durch 9 teilbar, wenn die Quersumme eine Zahl der [Neunerreihe] ist." },
   { typ: "rechnen", auftrag: "Berechne die Quersumme.", tipp: "Die Quersumme ist die Summe aller Ziffern: 378 → 3 + 7 + 8 = 18.", liste: "Quersumme von 135: __ | 9\nQuersumme von 207: __ | 9\nQuersumme von 418: __ | 13\nQuersumme von 999: __ | 27\nQuersumme von 1203: __ | 6\nQuersumme von 586: __ | 19" },
   { typ: "auswahl", auftrag: "Kreuze alle passenden Zahlen an.", tipp: "Bei 2, 5 und 10 schaust du nur die letzte Ziffer an. Bei 3 und 9 rechnest du die Quersumme.", fragen: "Welche Zahlen sind durch 2 teilbar?\n* 48\n- 75\n* 90\n- 123\n* 306\n- 415\n\nWelche Zahlen sind durch 5 teilbar?\n* 75\n* 90\n- 123\n* 250\n- 304\n* 415\n\nWelche Zahlen sind durch 10 teilbar?\n* 90\n- 105\n* 250\n- 307\n* 400\n- 555\n\nWelche Zahlen sind durch 3 teilbar?\n* 123\n- 205\n* 306\n- 412\n* 621\n- 740\n\nWelche Zahlen sind durch 9 teilbar?\n* 117\n* 243\n- 305\n- 418\n* 621\n- 1001" },
   { typ: "sortieren", auftrag: "Ist die Zahl durch 3 teilbar? Ordne zu.", tipp: "Die Quersumme ist die Summe aller Ziffern: 378 → 3 + 7 + 8 = 18.", gruppen: "durch 3 teilbar, nicht durch 3 teilbar", woerter: "57 = durch 3 teilbar\n64 = nicht durch 3 teilbar\n111 = durch 3 teilbar\n202 = nicht durch 3 teilbar\n333 = durch 3 teilbar\n412 = nicht durch 3 teilbar\n516 = durch 3 teilbar\n700 = nicht durch 3 teilbar\n801 = durch 3 teilbar\n925 = nicht durch 3 teilbar" },
   { typ: "rechnen", fest: true, auftrag: "Zerlege die Zahl in zwei Faktoren.", tipp: "Frage dich: 2 mal wie viel gibt 24?", liste: "24 = 1 · __ | 24\n24 = 2 · __ | 12\n24 = 3 · __ | 8\n24 = 4 · __ | 6\n36 = 1 · __ | 36\n36 = 2 · __ | 18\n36 = 3 · __ | 12\n36 = 4 · __ | 9\n36 = 6 · __ | 6" },
   { typ: "division", a: "852", b: "3", auftrag: "Ist 852 durch 3 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-kreuz.svg", bildtext: "Drei Figuren aus Holzwürfeln: ein Würfel, ein kleines Kreuz und ein grösseres Kreuz", tipp: "Schau, wie viele Würfel von einer Figur zur nächsten dazukommen.", liste: "1. Figur: __ Würfel | 1\n2. Figur: __ Würfel | 5\n3. Figur: __ Würfel | 9\n4. Figur: __ Würfel | 13\n5. Figur: __ Würfel | 17\nWie viele Würfel kommen jedes Mal dazu? __ | 4" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "4, 8, 12, 16, __, __ | 20; 24\n3, 6, 12, 24, __, __ | 48; 96\n95, 85, 75, 65, __, __ | 55; 45\n7, 10, 13, 16, __, __ | 19; 22\n800, 400, 200, 100, __, __ | 50; 25" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Schreibe zuerst alle Zahlen im Bereich auf, die zur ersten Regel passen. Streiche dann die falschen.", fragen: "Meine Zahl liegt zwischen 30 und 40. Sie ist durch 2 und durch 9 teilbar. = 36\nMeine Zahl liegt zwischen 50 und 60. Sie ist durch 5, aber nicht durch 2 teilbar. = 55\nMeine Zahl liegt zwischen 100 und 130. Sie ist durch 10 und durch 3 teilbar. = 120\nMeine Zahl ist zweistellig und ungerade. Ihre Quersumme ist 9 und sie ist durch 5 teilbar. = 45" }
  ]
 },
 {
  id: "pub-mathe-zahlen-2b",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Teilbarkeit prüfen und begründen, Faktoren, Würfelfolgen und Zahlenrätsel",
  tasks: [
   { typ: "lueckentext", auftrag: "Teilbarkeitsregeln: Setze ein.", bausteine: true, extra: "vier, 9, Neunerreihe", text: "Eine Zahl ist durch 4 teilbar, wenn die letzten [zwei] Ziffern eine Zahl bilden, die durch 4 teilbar ist.\n\nEine Zahl ist durch 8 teilbar, wenn die letzten [drei] Ziffern eine Zahl bilden, die durch 8 teilbar ist.\n\nEine Zahl ist durch 6 teilbar, wenn die letzte Ziffer [gerade] ist und die Quersumme eine Zahl der [Dreierreihe] ist.\n\nEine Zahl ist durch 25 teilbar, wenn sie auf 00, 25, [50] oder 75 endet.\n\nEine Zahl ist durch 100 teilbar, wenn sie auf [00] endet." },
   { typ: "auswahl", fest: true, auftrag: "Kreuze alle Zahlen an, durch die die Zahl teilbar ist.", tipp: "Prüfe jede Regel einzeln. Bei 25 und 100 schaust du die letzten zwei Ziffern an.", fragen: "Durch welche Zahlen ist 1500 teilbar?\n* 2\n* 3\n* 4\n* 5\n* 6\n- 8\n- 9\n* 10\n* 25\n* 100\n\nDurch welche Zahlen ist 864 teilbar?\n* 2\n* 3\n* 4\n- 5\n* 6\n* 8\n* 9\n- 10\n- 25\n- 100\n\nDurch welche Zahlen ist 2775 teilbar?\n- 2\n* 3\n- 4\n* 5\n- 6\n- 8\n- 9\n- 10\n* 25\n- 100" },
   { typ: "rechnen", fest: true, auftrag: "Zerlege 1500 in zwei Faktoren.", tipp: "1500 : 4 = 375, also ist 1500 = 4 · 375.", liste: "1500 = 2 · __ | 750\n1500 = 3 · __ | 500\n1500 = 4 · __ | 375\n1500 = 5 · __ | 300\n1500 = 6 · __ | 250\n1500 = 10 · __ | 150\n1500 = 25 · __ | 60\n1500 = 100 · __ | 15" },
   { typ: "sortieren", auftrag: "Ist die Zahl durch 6 teilbar? Ordne zu.", tipp: "Durch 6 teilbar heisst: gerade und die Quersumme ist in der Dreierreihe.", gruppen: "durch 6 teilbar, nicht durch 6 teilbar", woerter: "114 = durch 6 teilbar\n126 = durch 6 teilbar\n208 = nicht durch 6 teilbar\n222 = durch 6 teilbar\n315 = nicht durch 6 teilbar\n402 = durch 6 teilbar\n534 = durch 6 teilbar\n618 = durch 6 teilbar\n724 = nicht durch 6 teilbar\n1001 = nicht durch 6 teilbar" },
   { typ: "auswahl", auftrag: "Die Aussage ist falsch. Finde das Gegenbeispiel.", tipp: "Das Gegenbeispiel passt zum ersten Teil der Aussage, aber nicht zum zweiten.", fragen: "«Jede Zahl, die durch 4 teilbar ist, ist auch durch 8 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 12\n- 16\n- 24\n- 40\n\n«Jede gerade Zahl ist durch 6 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 14\n- 18\n- 30\n- 36\n\n«Jede Zahl, die auf 5 endet, ist durch 25 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 35\n- 75\n- 125\n- 225\n\n«Jede Zahl mit der Quersumme 9 ist durch 6 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 27\n- 18\n- 36\n- 54" },
   { typ: "division", a: "3168", b: "6", auftrag: "Ist 3168 durch 6 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-rahmen.svg", bildtext: "Drei quadratische Rahmen aus Holzwürfeln, in der Mitte ist jeweils ein Loch", tipp: "In der Mitte ist ein Loch. Zähle nur die Würfel am Rand.", liste: "1. Figur: __ Würfel | 8\n2. Figur: __ Würfel | 12\n3. Figur: __ Würfel | 16\n4. Figur: __ Würfel | 20\n5. Figur: __ Würfel | 24\nUm wie viele Würfel wird der Rahmen jedes Mal grösser? __ | 4" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "5, 10, 20, 40, __, __ | 80; 160\n729, 243, 81, 27, __, __ | 9; 3\n100, 98, 94, 88, 80, __, __ | 70; 58\n3, 5, 9, 15, 23, __, __ | 33; 45\n15, 30, 45, 60, __, __ | 75; 90" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Suche zuerst die Zahlen, die zur ersten Regel passen. Prüfe dann die anderen Regeln.", fragen: "Meine Zahl liegt zwischen 80 und 100. Sie ist durch 4 und durch 6 teilbar. Ihre Quersumme ist 15. = 96\nMeine Zahl liegt zwischen 400 und 500. Sie ist durch 25 und durch 9 teilbar. = 450\nMeine Zahl ist kleiner als 500. Sie ist durch 100 und durch 6 teilbar. = 300\nTim hat mehr als 30 und weniger als 40 Kärtchen. Er kann sie ohne Rest auf 4 oder auf 6 Kinder verteilen. Wie viele Kärtchen hat Tim? = 36" }
  ]
 },
 {
  id: "pub-mathe-zahlen-2a",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Teilbarkeit durch 2 bis 10, 25 und 100, Zerlegungen, Aussagen und Folgen",
  tasks: [
   { typ: "auswahl", auftrag: "Wie heisst die Teilbarkeitsregel? Wähle die richtige Antwort.", fragen: "Eine Zahl ist durch 4 teilbar, wenn …\n* die letzten zwei Ziffern eine Zahl bilden, die durch 4 teilbar ist.\n- die letzte Ziffer eine 4 ist.\n- die Quersumme durch 4 teilbar ist.\n\nEine Zahl ist durch 8 teilbar, wenn …\n* die letzten drei Ziffern eine Zahl bilden, die durch 8 teilbar ist.\n- die letzten zwei Ziffern eine Zahl bilden, die durch 8 teilbar ist.\n- die letzte Ziffer eine 8 ist.\n\nEine Zahl ist durch 6 teilbar, wenn …\n* die letzte Ziffer gerade ist und die Quersumme eine Zahl der Dreierreihe ist.\n- die letzte Ziffer eine 6 ist.\n- die Quersumme eine Zahl der Sechserreihe ist.\n\nEine Zahl ist durch 25 teilbar, wenn die letzten zwei Ziffern …\n* 00, 25, 50 oder 75 sind.\n- eine Zahl der Fünferreihe bilden.\n- 25 oder 50 sind.\n\nEine Zahl ist durch 100 teilbar, wenn …\n* die letzten zwei Ziffern Nullen sind.\n- die Zahl mindestens drei Ziffern hat.\n- die letzte Ziffer eine Null ist." },
   { typ: "auswahl", fest: true, auftrag: "Kreuze alle Zahlen an, durch die die Zahl teilbar ist.", tipp: "Prüfe jede Regel einzeln. Bei 8 schaust du die letzten drei Ziffern an.", fragen: "Durch welche Zahlen ist 420 teilbar?\n* 2\n* 3\n* 4\n* 5\n* 6\n- 8\n- 9\n* 10\n\nDurch welche Zahlen ist 1350 teilbar?\n* 2\n* 3\n- 4\n* 5\n* 6\n- 8\n* 9\n* 10\n\nDurch welche Zahlen ist 2024 teilbar?\n* 2\n- 3\n* 4\n- 5\n- 6\n* 8\n- 9\n- 10\n\nDurch welche Zahlen ist 945 teilbar?\n- 2\n* 3\n- 4\n* 5\n- 6\n- 8\n* 9\n- 10" },
   { typ: "rechnen", fest: true, auftrag: "Zerlege 480 in zwei Faktoren.", tipp: "480 : 4 = 120, also ist 480 = 4 · 120.", liste: "480 = 2 · __ | 240\n480 = 3 · __ | 160\n480 = 4 · __ | 120\n480 = 5 · __ | 96\n480 = 6 · __ | 80\n480 = 8 · __ | 60\n480 = 10 · __ | 48" },
   { typ: "sortieren", auftrag: "Ist die Zahl durch 4 teilbar? Ordne zu.", tipp: "Schau nur die letzten zwei Ziffern an: 1108 → 08 ist durch 4 teilbar.", gruppen: "durch 4 teilbar, nicht durch 4 teilbar", woerter: "316 = durch 4 teilbar\n322 = nicht durch 4 teilbar\n1108 = durch 4 teilbar\n1250 = nicht durch 4 teilbar\n2036 = durch 4 teilbar\n514 = nicht durch 4 teilbar\n728 = durch 4 teilbar\n930 = nicht durch 4 teilbar\n1444 = durch 4 teilbar\n2010 = nicht durch 4 teilbar" },
   { typ: "richtigfalsch", auftrag: "Stimmt die Aussage? Überlege dir Beispiele oder ein Gegenbeispiel.", tipp: "Ein einziges Gegenbeispiel reicht, damit eine Aussage falsch ist.", aussagen: "R: Jede Zahl, die durch 6 teilbar ist, ist auch durch 3 teilbar.\nF: Jede Zahl, die durch 2 teilbar ist, ist auch durch 4 teilbar.\nR: Jede Zahl, die durch 10 teilbar ist, ist auch durch 5 teilbar.\nF: Jede Zahl, die durch 3 teilbar ist, ist auch durch 9 teilbar.\nR: Jede Zahl, die durch 100 teilbar ist, ist auch durch 25 teilbar.\nR: Wenn zwei Zahlen je durch 5 teilbar sind, ist auch ihre Summe durch 5 teilbar.\nF: Die Summe von zwei ungeraden Zahlen ist ungerade." },
   { typ: "division", a: "2136", b: "8", auftrag: "Ist 2136 durch 8 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-platte.svg", bildtext: "Drei quadratische Platten aus Holzwürfeln: 1 Würfel, 2 mal 2 und 3 mal 3 Würfel", tipp: "Jede Platte ist ein Quadrat. Rechne Würfel pro Reihe mal Anzahl Reihen.", liste: "1. Figur: __ Würfel | 1\n2. Figur: __ Würfel | 4\n3. Figur: __ Würfel | 9\n4. Figur: __ Würfel | 16\n5. Figur: __ Würfel | 25\nWie viele Würfel hat die 10. Figur? __ | 100" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "640, 320, 160, 80, __, __ | 40; 20\n2, 6, 18, 54, __, __ | 162; 486\n1, 3, 6, 10, 15, __, __ | 21; 28\n4, 5, 7, 10, 14, __, __ | 19; 25\n1200, 1125, 1050, 975, __, __ | 900; 825" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Suche zuerst die Zahlen, die durch die grössere Zahl teilbar sind. Prüfe dann die anderen Regeln.", fragen: "Meine Zahl liegt zwischen 200 und 220. Sie ist durch 4 und durch 9 teilbar. = 216\nMeine Zahl liegt zwischen 500 und 700. Sie ist durch 8 und durch 25 teilbar. = 600\nMeine Zahl liegt zwischen 30 und 50. Sie ist durch 6 und durch 8 teilbar. = 48\nMeine Zahl liegt zwischen 1000 und 1100. Sie ist durch 50 teilbar, aber nicht durch 100. = 1050" }
  ]
 },
 {
  id: "pub-mathe-zahlen-3b",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 3,
  thema: "Teilbarkeit begründen, Zerlegungen zählen, Folgen und knifflige Zahlenrätsel",
  tasks: [
   { typ: "sortieren", auftrag: "Durch 6, durch 9, durch beide oder durch keine? Ordne zu.", tipp: "Durch 6: gerade und Quersumme in der Dreierreihe. Durch 9: Quersumme in der Neunerreihe.", gruppen: "nur durch 6, nur durch 9, durch 6 und 9, durch keine", woerter: "42 = nur durch 6\n78 = nur durch 6\n27 = nur durch 9\n63 = nur durch 9\n54 = durch 6 und 9\n126 = durch 6 und 9\n35 = durch keine\n1001 = durch keine\n234 = durch 6 und 9\n315 = nur durch 9\n444 = nur durch 6\n500 = durch keine" },
   { typ: "rechnen", auftrag: "Wie viele verschiedene Multiplikationen mit zwei Faktoren gibt es zu jeder Zahl?", tipp: "Schreibe alle auf: 1 · 36, 2 · 18, … Dabei zählen 4 · 9 und 9 · 4 nur einmal.", liste: "36: __ Multiplikationen | 5\n48: __ Multiplikationen | 5\n60: __ Multiplikationen | 6\n100: __ Multiplikationen | 5\n64: __ Multiplikationen | 4" },
   { typ: "auswahl", fest: true, auftrag: "Kreuze alle Zahlen an, durch die die Zahl teilbar ist.", tipp: "Prüfe jede Regel einzeln. Bei 8 die letzten drei Ziffern, bei 25 und 100 die letzten zwei.", fragen: "Durch welche Zahlen ist 6300 teilbar?\n* 2\n* 3\n* 4\n* 5\n* 6\n- 8\n* 9\n* 10\n* 25\n* 100\n\nDurch welche Zahlen ist 2808 teilbar?\n* 2\n* 3\n* 4\n- 5\n* 6\n* 8\n* 9\n- 10\n- 25\n- 100\n\nDurch welche Zahlen ist 5175 teilbar?\n- 2\n* 3\n- 4\n* 5\n- 6\n- 8\n* 9\n- 10\n* 25\n- 100\n\nDurch welche Zahlen ist 1240 teilbar?\n* 2\n- 3\n* 4\n* 5\n- 6\n* 8\n- 9\n* 10\n- 25\n- 100" },
   { typ: "richtigfalsch", auftrag: "Stimmt die Aussage? Überlege dir Beispiele oder ein Gegenbeispiel.", tipp: "Probiere mehrere Beispiele aus. Ein einziges Gegenbeispiel reicht, damit eine Aussage falsch ist.", aussagen: "R: Wenn zwei Zahlen je durch 4 teilbar sind, ist auch ihre Summe durch 4 teilbar.\nR: Wenn zwei Zahlen je durch 6 teilbar sind, ist auch ihre Differenz durch 6 teilbar.\nF: Wenn zwei Zahlen je durch 3 teilbar sind, ist ihre Summe durch 6 teilbar.\nR: Die Summe von fünf aufeinanderfolgenden Zahlen ist durch 5 teilbar.\nF: Die Summe von vier aufeinanderfolgenden Zahlen ist durch 4 teilbar.\nR: Jede Zahl, die durch 9 teilbar ist, ist auch durch 3 teilbar.\nF: Jede Zahl, die durch 2 und durch 5 teilbar ist, ist auch durch 100 teilbar.\nR: Die Summe von zwei geraden Zahlen ist gerade." },
   { typ: "richtigfalsch", auftrag: "Diese Zahlenfolgen gehen unendlich weiter. Stimmt die Aussage?", tipp: "Schreibe die Folge ein Stück weiter auf und prüfe die Zahlen.", aussagen: "R: 6, 12, 18, 24, … Alle Zahlen der Folge sind durch 3 teilbar.\nF: 5, 10, 20, 40, … Die Zahl 300 gehört zur Folge.\nF: 11, 22, 33, 44, … Keine Zahl der Folge ist durch 4 teilbar.\nR: 3, 9, 27, 81, … Keine Zahl der Folge ist durch 2 teilbar.\nR: 10, 20, 40, 80, … Alle Zahlen der Folge sind durch 5 teilbar.\nF: 10, 16, 22, 28, … Keine Zahl der Folge ist durch 4 teilbar." },
   { typ: "division", a: "4356", b: "12", auftrag: "Ist 4356 durch 12 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-pyramide.svg", bildtext: "Drei Stufenpyramiden aus Holzwürfeln mit einer, zwei und drei Schichten", tipp: "Jede Schicht ist ein Quadrat: 1, 4, 9, … Würfel. Denke auch an die Würfel, die du nicht siehst.", liste: "1. Figur: __ Würfel | 1\n2. Figur: __ Würfel | 5\n3. Figur: __ Würfel | 14\n4. Figur: __ Würfel | 30\n5. Figur: __ Würfel | 55\nWie viele Würfel kommen von der 4. zur 5. Figur dazu? __ | 25" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "1, 3, 7, 15, 31, __, __ | 63; 127\n5000, 4900, 4700, 4400, 4000, __, __ | 3500; 2900\n7, 14, 16, 32, 34, __, __ | 68; 70\n1, 8, 27, 64, __, __ | 125; 216\n2, 5, 11, 23, __, __ | 47; 95" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Suche zuerst die Zahlen, die durch alle Zahlen zusammen teilbar sind. Prüfe dann die anderen Hinweise.", fragen: "Meine Zahl liegt zwischen 300 und 400. Sie ist durch 4, 5 und 9 teilbar. = 360\nMeine Zahl ist vierstellig und kleiner als 2000. Sie ist durch 8, 9 und 25 teilbar. = 1800\nEin Bäcker hat weniger als 200 Guetsli. Er kann sie ohne Rest in Säckli zu 6, zu 8 oder zu 10 Stück verpacken. Wie viele Guetsli hat er? = 120\nMeine Zahl liegt zwischen 50 und 100. Ihre Quersumme ist 15 und sie ist ungerade. Die Zehnerziffer ist kleiner als die Einerziffer. = 69" }
  ]
 },
 {
  id: "pub-mathe-zahlen-3a",
  name: "Zahlen untersuchen",
  fach: "Mathematik",
  stufe: "5. Klasse",
  sterne: 3,
  thema: "Alle Teilbarkeitsregeln, Zerlegungen, Aussagen begründen und schwierige Folgen",
  tasks: [
   { typ: "auswahl", fest: true, auftrag: "Kreuze alle Zahlen an, durch die die Zahl teilbar ist.", tipp: "Prüfe jede Regel einzeln. Bei 8 die letzten drei Ziffern, bei 25 und 100 die letzten zwei.", fragen: "Durch welche Zahlen ist 7560 teilbar?\n* 2\n* 3\n* 4\n* 5\n* 6\n* 8\n* 9\n* 10\n- 25\n- 100\n\nDurch welche Zahlen ist 4125 teilbar?\n- 2\n* 3\n- 4\n* 5\n- 6\n- 8\n- 9\n- 10\n* 25\n- 100\n\nDurch welche Zahlen ist 9900 teilbar?\n* 2\n* 3\n* 4\n* 5\n* 6\n- 8\n* 9\n* 10\n* 25\n* 100\n\nDurch welche Zahlen ist 3016 teilbar?\n* 2\n- 3\n* 4\n- 5\n- 6\n* 8\n- 9\n- 10\n- 25\n- 100" },
   { typ: "rechnen", auftrag: "Ergänze die fehlenden Faktoren.", tipp: "Teile die Zahl durch den Faktor, den du kennst.", liste: "2160 = 8 · __ | 270\n2160 = 9 · __ | 240\n3600 = 25 · __ | 144\n3600 = 16 · __ | 225\n4500 = 36 · __ | 125\n__ · 50 = 2500 | 50" },
   { typ: "richtigfalsch", auftrag: "Stimmt die Aussage? Überlege dir Beispiele oder ein Gegenbeispiel.", tipp: "Ein einziges Gegenbeispiel reicht, damit eine Aussage falsch ist.", aussagen: "F: Jede Zahl, die durch 3 und durch 6 teilbar ist, ist auch durch 9 teilbar.\nF: Jede Zahl, die durch 4 und durch 6 teilbar ist, ist auch durch 24 teilbar.\nR: Jede Zahl, die durch 8 teilbar ist, ist auch durch 4 teilbar.\nR: Die Summe von drei aufeinanderfolgenden Zahlen ist immer durch 3 teilbar.\nF: Die Summe von zwei aufeinanderfolgenden Zahlen ist immer gerade.\nR: Wenn man zu einer durch 9 teilbaren Zahl 18 addiert, ist das Resultat wieder durch 9 teilbar.\nR: Jede Zahl, die durch 1000 teilbar ist, ist auch durch 8 teilbar.\nF: Das Produkt von zwei ungeraden Zahlen ist gerade." },
   { typ: "auswahl", auftrag: "Die Aussage ist falsch. Finde das Gegenbeispiel.", tipp: "Das Gegenbeispiel passt zum ersten Teil der Aussage, aber nicht zum zweiten.", fragen: "«Jede Zahl, die durch 3 und durch 4 teilbar ist, ist auch durch 24 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 36\n- 24\n- 48\n- 72\n\n«Jede Zahl, die durch 2 und durch 4 teilbar ist, ist auch durch 8 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 20\n- 16\n- 32\n- 40\n\n«Jede Zahl, deren Quersumme durch 3 teilbar ist, ist auch durch 6 teilbar.» Welche Zahl zeigt, dass die Aussage falsch ist?\n* 75\n- 48\n- 66\n- 84" },
   { typ: "division", a: "3675", b: "25", auftrag: "Ist 3675 durch 25 teilbar? Prüfe mit einer schriftlichen Division." },
   { typ: "rechnen", fest: true, auftrag: "Bestimme, aus wie vielen Holzwürfeln die Figuren bestehen. Wie viele Würfel haben die 4. und die 5. Figur?", bild: "wuerfel-wuerfel.svg", bildtext: "Drei grosse Würfel aus Holzwürfeln: 1 Würfel, 2 mal 2 mal 2 und 3 mal 3 mal 3", tipp: "Jede Figur ist ein grosser Würfel. Auch innen und hinten liegen Würfel, die du nicht siehst.", liste: "1. Figur: __ Würfel | 1\n2. Figur: __ Würfel | 8\n3. Figur: __ Würfel | 27\n4. Figur: __ Würfel | 64\n5. Figur: __ Würfel | 125\nWie viele Würfel der 3. Figur kann man nicht sehen? __ | 8" },
   { typ: "rechnen", auftrag: "Ergänze die nächsten zwei Zahlen der Zahlenfolge.", tipp: "Schau, wie du von einer Zahl zur nächsten kommst: plus, minus, mal oder geteilt? Manchmal ändert sich der Schritt jedes Mal ein bisschen.", liste: "5, 10, 12, 24, 26, __, __ | 52; 54\n1, 2, 4, 7, 11, 16, __, __ | 22; 29\n4800, 2400, 1200, 600, __, __ | 300; 150\n3, 4, 7, 11, 18, __, __ | 29; 47\n1, 4, 9, 16, __, __ | 25; 36\n100, 99, 97, 94, 90, __, __ | 85; 79" },
   { typ: "eingabe", auftrag: "Löse die Zahlenrätsel. Schreibe die Zahl.", tipp: "Suche zuerst die Zahlen, die durch die grösste Zahl teilbar sind. Prüfe dann die anderen Regeln.", fragen: "Meine Zahl ist vierstellig und durch 1000 und durch 9 teilbar. = 9000\nMeine Zahl liegt zwischen 700 und 750. Sie ist durch 2, 4, 5, 8 und 10 teilbar. = 720\nLena kann ihre Murmeln ohne Rest auf 4, auf 6 oder auf 9 Kinder verteilen. Wie viele Murmeln hat sie mindestens? = 36\nMeine Zahl liegt zwischen 2000 und 2100. Sie ist durch 25 und durch 9 teilbar, aber nicht durch 2. = 2025" }
  ]
 },
 /* NMG «Die Schweiz», 6. Klasse (Pipo 8.12.): Teil 1 = Posten 1–13 (prüfungsrelevant), Teil 2 = Posten 14–26 (Geschichte, Zusatz).
    Karten = eigene Zeichnungen aus swisstopo-Daten (pruefung-bilder/schweiz-*.svg), eigene Nummern. */
 {
  id: "pub-nmg-schweiz-t1-1",
  name: "Die Schweiz Teil 1 (prüfungsrelevant)",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 1,
  sterneVon: 5,
  thema: "Grundwissen: Zahlen, Nachbarländer, Kantone, Sprachen, Seen und Flüsse",
  tasks: [
   { typ: "auswahl", auftrag: "Die Schweiz in Zahlen: Wähle die richtige Antwort.",
     fragen: "Wie viele Kantone hat die Schweiz?\n* 26\n- 20\n- 32\n\nWie viele Landessprachen gibt es in der Schweiz?\n* 4\n- 3\n- 5\n\nWie viele Nachbarländer hat die Schweiz?\n* 5\n- 4\n- 6\n\nWie heisst der höchste Berg der Schweiz?\n* Dufourspitze\n- Matterhorn\n- Säntis\n\nWie heisst die Bundesstadt der Schweiz?\n* Bern\n- Zürich\n- Genf" },
   { typ: "auswahl", auftrag: "Welches Nachbarland hat diesen Buchstaben?", bild: "schweiz-nachbarn.svg", bildtext: "Karte: die Schweiz in der Mitte, rundherum die Nachbarländer mit den Buchstaben A bis E",
     tipp: "Oben auf der Karte ist Norden, unten ist Süden.",
     fragen: "Buchstabe A\n* Italien\n- Frankreich\n- Österreich\n\nBuchstabe B\n* Frankreich\n- Deutschland\n- Italien\n\nBuchstabe C\n* Deutschland\n- Österreich\n- Frankreich\n\nBuchstabe D\n* Liechtenstein\n- Österreich\n- Italien\n\nBuchstabe E\n* Österreich\n- Deutschland\n- Liechtenstein" },
   { typ: "paare", auftrag: "Welche Hauptstadt gehört zum Nachbarland?",
     paare: "Deutschland = Berlin\nFrankreich = Paris\nItalien = Rom\nÖsterreich = Wien\nLiechtenstein = Vaduz" },
   { typ: "paare", auftrag: "Kantone haben eine Abkürzung mit zwei Buchstaben. Welcher Kanton ist es?",
     tipp: "Manche Abkürzungen kommen vom französischen oder italienischen Namen: TI = Ticino.",
     paare: "ZH = Zürich\nBE = Bern\nLU = Luzern\nTI = Tessin\nGR = Graubünden\nVS = Wallis\nSG = St. Gallen\nGE = Genf" },
   { typ: "sortieren", auftrag: "Welche Sprache spricht man an diesem Ort?",
     gruppen: "Deutsch, Französisch, Italienisch, Rätoromanisch",
     woerter: "Zürich = Deutsch\nBasel = Deutsch\nGenf = Französisch\nLausanne = Französisch\nLugano = Italienisch\nBellinzona = Italienisch\nScuol = Rätoromanisch\nSavognin = Rätoromanisch" },
   { typ: "lueckentext", auftrag: "Setze ein.", bausteine: true, extra: "Zürich, Uri",
     text: "Die Hauptstadt der Schweiz heisst Bundesstadt. Es ist [Bern].\n\nDas Schweizer Parlament tagt im [Bundeshaus].\n\nDer Mittelpunkt der Schweiz liegt auf der [Älggi-Alp] im Kanton [Obwalden].\n\nDer tiefste Punkt der Schweiz ist der See [Lago Maggiore]." },
   { typ: "auswahl", auftrag: "Die drei Grosslandschaften: Wähle richtig.",
     tipp: "Im Nordwesten liegt der Jura, in der Mitte das Mittelland, im Süden die Alpen.",
     fragen: "Wie heissen die drei Grosslandschaften der Schweiz?\n* Jura, Mittelland, Alpen\n- Jura, Tessin, Alpen\n- Hügelland, Mittelland, Seenland\n\nIn welcher Grosslandschaft leben die meisten Menschen?\n* Mittelland\n- Alpen\n- Jura\n\nWelche Grosslandschaft ist am grössten?\n* Alpen\n- Mittelland\n- Jura\n\nIn welcher Grosslandschaft liegt die Dufourspitze?\n* Alpen\n- Jura\n- Mittelland" },
   { typ: "auswahl", auftrag: "Seen: An welchem See liegt die Stadt?",
     fragen: "Genf\n* Genfersee\n- Neuenburgersee\n- Bodensee\n\nLuzern\n* Vierwaldstättersee\n- Zugersee\n- Thunersee\n\nZürich\n* Zürichsee\n- Walensee\n- Bielersee\n\nLugano\n* Luganersee\n- Lago Maggiore\n- Genfersee" },
   { typ: "auswahl", auftrag: "Flüsse: Welcher Fluss fliesst durch die Stadt?",
     fragen: "Basel\n* Rhein\n- Aare\n- Rhone\n\nBern\n* Aare\n- Reuss\n- Emme\n\nZürich\n* Limmat\n- Thur\n- Inn\n\nSitten (Sion) im Wallis\n* Rhone\n- Ticino\n- Saane" },
   { typ: "richtigfalsch", auftrag: "Wie nutzen wir den Boden der Schweiz? Richtig oder falsch?",
     aussagen: "R: Über ein Drittel des Bodens ist Landwirtschaftsfläche.\nF: Häuser, Strassen und Städte bedecken mehr als die Hälfte der Schweiz.\nR: Der Wald bedeckt fast gleich viel Fläche wie die Landwirtschaft.\nF: Gletscher und Seen bedecken den grössten Teil der Schweiz.\nR: Felsen und Geröll gibt es vor allem in den Alpen." },
   { typ: "auswahl", auftrag: "Unterwegs in der Schweiz: Wähle richtig.",
     fragen: "Wie heisst der längste Eisenbahntunnel der Welt?\n* Gotthard-Basistunnel\n- Vereinatunnel\n- Lötschbergtunnel\n\nWelche Landesteile verbindet der Gotthard-Basistunnel?\n* Tessin und Deutschschweiz\n- Wallis und Genf\n- Graubünden und Österreich\n\nWie lang ist der Gotthard-Basistunnel ungefähr?\n* 57 km\n- 15 km\n- 120 km" }
  ]
 },
 {
  id: "pub-nmg-schweiz-t1-2",
  name: "Die Schweiz Teil 1 (prüfungsrelevant)",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 2,
  sterneVon: 5,
  thema: "Karten lesen: Kantone, Flüsse, Seen, Hauptorte und Grosslandschaften",
  tasks: [
   { typ: "auswahl", auftrag: "Welcher Kanton hat diese Nummer auf der Karte?", bild: "schweiz-kantone.svg", bildtext: "Karte der Schweiz mit allen 26 Kantonen, jeder Kanton hat eine Nummer",
     tipp: "Suche zuerst die grossen Kantone: Graubünden im Osten, Wallis im Süden, Bern in der Mitte.",
     fragen: "Nummer 21\n* Graubünden\n- Tessin\n- Wallis\n\nNummer 9\n* Wallis\n- Waadt\n- Bern\n\nNummer 16\n* Bern\n- Luzern\n- Freiburg\n\nNummer 6\n* Zürich\n- Aargau\n- Thurgau\n\nNummer 11\n* Tessin\n- Uri\n- Graubünden\n\nNummer 23\n* Genf\n- Waadt\n- Neuenburg" },
   { typ: "auswahl", auftrag: "Welcher Fluss hat diese Nummer auf der Karte?", bild: "schweiz-fluesse.svg", bildtext: "Karte der Schweiz mit den wichtigsten Flüssen, jeder Fluss hat eine Nummer",
     fragen: "Nummer 1\n* Rhone\n- Aare\n- Inn\n\nNummer 13\n* Rhein\n- Thur\n- Aare\n\nNummer 9\n* Aare\n- Reuss\n- Emme\n\nNummer 4\n* Inn\n- Hinterrhein\n- Ticino\n\nNummer 8\n* Ticino\n- Maggia\n- Rhone" },
   { typ: "auswahl", auftrag: "Welcher See hat diese Nummer auf der Karte?", bild: "schweiz-seen.svg", bildtext: "Karte der Schweiz mit den wichtigsten Seen, jeder See hat eine Nummer",
     fragen: "Nummer 5\n* Genfersee\n- Neuenburgersee\n- Thunersee\n\nNummer 13\n* Bodensee\n- Zürichsee\n- Walensee\n\nNummer 10\n* Vierwaldstättersee\n- Zugersee\n- Sempachersee\n\nNummer 8\n* Neuenburgersee\n- Bielersee\n- Murtensee\n\nNummer 2\n* Lago Maggiore\n- Luganersee\n- Genfersee" },
   { typ: "paare", auftrag: "Bei diesen Kantonen heisst der Hauptort anders als der Kanton. Welcher Hauptort gehört dazu?",
     paare: "Uri = Altdorf\nObwalden = Sarnen\nNidwalden = Stans\nGraubünden = Chur\nAargau = Aarau\nThurgau = Frauenfeld\nTessin = Bellinzona\nWaadt = Lausanne\nWallis = Sitten\nJura = Delsberg" },
   { typ: "sortieren", auftrag: "In welcher Grosslandschaft liegt der Ort?",
     tipp: "Der Jura ist eine lange Hügelkette im Nordwesten. Das Mittelland liegt dazwischen. Die Alpen sind die hohen Berge im Süden.",
     gruppen: "Jura, Mittelland, Alpen",
     woerter: "Chasseral = Jura\nLa Chaux-de-Fonds = Jura\nDelsberg = Jura\nBern = Mittelland\nZürich = Mittelland\nWinterthur = Mittelland\nZermatt = Alpen\nDavos = Alpen\nMatterhorn = Alpen" },
   { typ: "sortieren", auftrag: "Welche Sprache spricht man an diesem Ort?",
     gruppen: "Deutsch, Französisch, Italienisch, Rätoromanisch",
     woerter: "Baden = Deutsch\nThun = Deutsch\nYverdon-les-Bains = Französisch\nLa Chaux-de-Fonds = Französisch\nLocarno = Italienisch\nChiasso = Italienisch\nVal Müstair = Rätoromanisch\nLej da Silvaplauna = Rätoromanisch" },
   { typ: "auswahl", auftrag: "In welches Meer fliesst das Wasser am Schluss?",
     tipp: "Rhein und Aare fliessen nach Norden, die Rhone nach Westen, der Inn nach Osten, der Ticino nach Süden.",
     fragen: "Rhein\n* Nordsee\n- Mittelmeer\n- Schwarzes Meer\n\nRhone\n* Mittelmeer\n- Nordsee\n- Schwarzes Meer\n\nInn\n* Schwarzes Meer (über die Donau)\n- Nordsee\n- Mittelmeer (über die Rhone)\n\nTicino\n* Adria (über den Po)\n- Nordsee\n- Schwarzes Meer" },
   { typ: "lueckentext", auftrag: "Die Schweiz in Zahlen: Setze ein.", bausteine: true, extra: "100 km, 2 Millionen",
     text: "Die Schweiz ist [41 285 km²] gross.\n\nVon Westen nach Osten misst sie [348 km], von Norden nach Süden [220 km].\n\nIn der Schweiz leben rund [8,7 Millionen] Menschen.\n\nDie Stadt mit den meisten Einwohnern ist [Zürich]." },
   { typ: "paare", auftrag: "In welchem Kanton liegt der Berg?",
     paare: "Matterhorn = Wallis\nNiesen = Bern\nPiz Bernina = Graubünden\nMonte Tamaro = Tessin\nRigi = Schwyz" },
   { typ: "sortieren", auftrag: "Wo findet man das vor allem?",
     gruppen: "Alpen, Mittelland, Jura",
     woerter: "Gletscher und ewiger Schnee = Alpen\nFelsen und Geröll = Alpen\nviele Städte, Dörfer und Strassen = Mittelland\ngrosse Felder und Äcker = Mittelland\nlange, dicht bewaldete Hügelketten = Jura" },
   { typ: "auswahl", auftrag: "Warum gibt es in der Schweiz so viele Seen?",
     fragen: "Wie sind die meisten Seen entstanden?\n* In der Eiszeit haben Gletscher tiefe Gräben ausgehobelt. Als das Eis schmolz, füllten sie sich mit Wasser.\n- Die Menschen haben die Seen gegraben, damit es genug Trinkwasser gibt.\n- Die Seen sind durch Vulkane entstanden.\n\nWann waren die Gletscher am grössten?\n* vor etwa 20 000 Jahren\n- vor etwa 200 Jahren\n- vor etwa 2 Millionen Jahren" }
  ]
 },
 {
  id: "pub-nmg-schweiz-t1-3",
  name: "Die Schweiz Teil 1 (prüfungsrelevant)",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 3,
  sterneVon: 5,
  thema: "Karten: Nummern finden, Hauptorte, Berge, Wege des Wassers und Landnutzung",
  tasks: [
   { typ: "eingabe", auftrag: "Welche Nummer hat der Kanton auf der Karte? Schreibe nur die Zahl.", bild: "schweiz-kantone.svg", bildtext: "Karte der Schweiz mit allen 26 Kantonen, jeder Kanton hat eine Nummer", klein: true,
     fragen: "Luzern = 1\nUri = 12\nSchwyz = 24\nAargau = 4\nThurgau = 5\nSt. Gallen = 26\nFreiburg = 10\nWaadt = 17\nJura = 22\nSchaffhausen = 14" },
   { typ: "eingabe", auftrag: "Welche Nummer hat der Hauptort auf der Karte? Schreibe nur die Zahl.", bild: "schweiz-hauptorte.svg", bildtext: "Karte der Schweiz mit den 26 Kantonshauptorten als rote Punkte, jeder Punkt hat eine Nummer", klein: true,
     tipp: "Die Hauptorte liegen oft an einem See oder Fluss.",
     fragen: "Bern = 19\nZürich = 5\nLuzern = 11\nGenf = 23\nLausanne = 24\nBasel = 15\nSt. Gallen = 6\nChur = 20\nBellinzona = 3\nSitten = 10" },
   { typ: "eingabe", auftrag: "Welche Nummer hat der Berg auf der Karte? Schreibe nur die Zahl.", bild: "schweiz-berge.svg", bildtext: "Karte der Schweiz mit 20 bekannten Bergen als Dreiecke, jeder Berg hat eine Nummer", klein: true,
     tipp: "Die Dufourspitze und das Matterhorn liegen ganz im Süden vom Wallis. Der Säntis liegt im Nordosten.",
     fragen: "Dufourspitze = 9\nMatterhorn = 5\nJungfrau = 7\nSäntis = 17\nPilatus = 16\nRigi = 2\nPiz Bernina = 18\nChasseral = 6" },
   { typ: "sortieren", auftrag: "In welches Meer fliesst das Wasser dieser Flüsse am Schluss?",
     tipp: "Schau auf der Karte, in welche Richtung der Fluss die Schweiz verlässt. Die Reuss, die Limmat und die Thur fliessen zuerst in einen anderen Fluss.",
     gruppen: "Nordsee, Mittelmeer (über die Rhone), Adria (über den Po), Schwarzes Meer (über die Donau)",
     woerter: "Rhein = Nordsee\nAare = Nordsee\nReuss = Nordsee\nLimmat = Nordsee\nThur = Nordsee\nRhone = Mittelmeer (über die Rhone)\nDoubs = Mittelmeer (über die Rhone)\nTicino = Adria (über den Po)\nMaggia = Adria (über den Po)\nInn = Schwarzes Meer (über die Donau)" },
   { typ: "reihenfolge", auftrag: "Ein Wassertropfen reist vom Gotthard bis ins Meer. Bring die Stationen in die richtige Reihenfolge.", nebeneinander: false,
     tipp: "Die Reuss fliesst durch den Vierwaldstättersee und mündet in die Aare. Die Aare mündet in den Rhein.",
     teile: "Gotthard\nReuss\nVierwaldstättersee bei Luzern\nAare\nRhein\nBasel\nNordsee" },
   { typ: "paare", auftrag: "Durch welchen See fliesst der Fluss?",
     paare: "Rhein = Bodensee\nRhone = Genfersee\nReuss = Vierwaldstättersee\nAare = Thunersee\nLinth = Walensee\nTicino = Lago Maggiore" },
   { typ: "lueckentext", auftrag: "Kantone und Hauptorte: Setze ein.", bausteine: true, extra: "8, Zug",
     text: "Die Schweiz hat [26] Kantone.\n\nBei [14] Kantonen heisst der Hauptort gleich wie der Kanton, zum Beispiel Luzern.\n\nDer Hauptort von Uri heisst [Altdorf], der Hauptort von Graubünden [Chur].\n\nDer Kanton Appenzell Ausserrhoden hat den Hauptort [Herisau]." },
   { typ: "auswahl", auftrag: "So viele Menschen leben in der Schweiz: Wähle richtig.",
     tipp: "Je mehr Menschen auf einem Quadratkilometer wohnen, desto dichter ist ein Kanton besiedelt.",
     fragen: "Wie viele Menschen leben in der Schweiz im Durchschnitt auf einem Quadratkilometer?\n* rund 210\n- rund 21\n- rund 2100\n\nWelcher Kanton ist am dichtesten besiedelt?\n* Basel-Stadt\n- Graubünden\n- Uri\n\nWelcher Kanton ist am dünnsten besiedelt?\n* Graubünden\n- Zürich\n- Genf\n\nIn welcher Grosslandschaft wohnen die Menschen am dichtesten?\n* Mittelland\n- Alpen\n- Jura" },
   { typ: "auswahl", auftrag: "Bodennutzung: Wie viel Prozent der Fläche der Schweiz ist es ungefähr?",
     tipp: "Zusammen gibt es 100 %. Landwirtschaft und Wald sind die grössten Teile.",
     fragen: "Landwirtschaftsfläche\n* 35 %\n- 8 %\n- 70 %\n\nWald\n* 32 %\n- 3 %\n- 60 %\n\nSiedlungsfläche (Häuser, Strassen)\n* 8 %\n- 35 %\n- 50 %\n\nGewässer (Seen, Flüsse)\n* 4 %\n- 32 %\n- 20 %" },
   { typ: "richtigfalsch", auftrag: "Unterwegs in der Schweiz: Richtig oder falsch?",
     aussagen: "R: Der Gotthard-Basistunnel ist ein Eisenbahntunnel.\nF: Der Gotthard-Basistunnel ist ein Autotunnel.\nR: Der Vereinatunnel liegt im Kanton Graubünden.\nR: Chiasso liegt an der Grenze zu Italien.\nF: Der Brünigpass liegt im Tessin.\nR: Über den Furkapass kommt man vom Kanton Uri ins Wallis." },
   { typ: "eingabe", auftrag: "Die Schweiz in Zahlen: Schreibe nur die Zahl.", klein: true,
     fragen: "Wie viele Kantone hat die Schweiz? = 26\nWie viele Landessprachen gibt es? = 4\nWie viele Nachbarländer hat die Schweiz? = 5\nWie viele Kilometer misst die Schweiz von Westen nach Osten? = 348 | 348 km\nWie viele Kilometer misst die Schweiz von Norden nach Süden? = 220 | 220 km" }
  ]
 },
 {
  id: "pub-nmg-schweiz-t1-4",
  name: "Die Schweiz Teil 1 (prüfungsrelevant)",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 4,
  sterneVon: 5,
  thema: "Selber schreiben: Kantone, Flüsse, Seen, Hauptorte, Sprachen und Prozente",
  tasks: [
   { typ: "eingabe", auftrag: "Wie heisst der Kanton mit dieser Nummer? Schreibe den Namen oder die Abkürzung.", bild: "schweiz-kantone.svg", bildtext: "Karte der Schweiz mit allen 26 Kantonen, jeder Kanton hat eine Nummer", klein: true,
     fragen: "Nummer 16 = Bern | BE\nNummer 9 = Wallis | VS | Valais\nNummer 21 = Graubünden | GR | Graubuenden\nNummer 11 = Tessin | TI | Ticino\nNummer 6 = Zürich | ZH | Zuerich\nNummer 12 = Uri | UR\nNummer 25 = Glarus | GL\nNummer 18 = Neuenburg | NE | Neuchâtel\nNummer 7 = Solothurn | SO\nNummer 15 = Zug | ZG" },
   { typ: "eingabe", auftrag: "Wie heisst der Fluss mit dieser Nummer?", bild: "schweiz-fluesse.svg", bildtext: "Karte der Schweiz mit den wichtigsten Flüssen, jeder Fluss hat eine Nummer", klein: true,
     fragen: "Nummer 9 = Aare\nNummer 13 = Rhein\nNummer 1 = Rhone | Rhône | Rotten\nNummer 5 = Reuss\nNummer 7 = Limmat\nNummer 2 = Thur\nNummer 3 = Saane | Sarine\nNummer 10 = Emme\nNummer 12 = Linth\nNummer 4 = Inn | En" },
   { typ: "eingabe", auftrag: "Wie heisst der See mit dieser Nummer?", bild: "schweiz-seen.svg", bildtext: "Karte der Schweiz mit den wichtigsten Seen, jeder See hat eine Nummer", klein: true,
     fragen: "Nummer 1 = Zürichsee\nNummer 15 = Thunersee\nNummer 9 = Brienzersee\nNummer 3 = Bielersee\nNummer 14 = Zugersee\nNummer 7 = Walensee\nNummer 12 = Murtensee\nNummer 16 = Sempachersee\nNummer 11 = Luganersee | Lago di Lugano\nNummer 4 = Sihlsee" },
   { typ: "eingabe", auftrag: "Wie heisst der Hauptort des Kantons?", klein: true,
     tipp: "Sitten heisst auf Französisch Sion, Delsberg heisst Delémont.",
     fragen: "Uri = Altdorf\nObwalden = Sarnen\nNidwalden = Stans\nBasel-Landschaft = Liestal\nAppenzell Ausserrhoden = Herisau\nGraubünden = Chur\nThurgau = Frauenfeld\nTessin = Bellinzona\nWallis = Sitten | Sion\nJura = Delsberg | Delémont" },
   { typ: "lueckentext", auftrag: "Welche Sprache spricht man dort? Schreibe die Sprache selber.", bausteine: false, klein: true,
     text: "Am Lago Maggiore spricht man [Italienisch].\n\nIn Savognin im Kanton Graubünden spricht man [Rätoromanisch].\n\nAm Greifensee im Kanton Zürich spricht man [Deutsch].\n\nAm Lac de la Gruyère im Kanton Freiburg spricht man [Französisch].\n\nIm Kanton Graubünden spricht man [drei|3] Landessprachen." },
   { typ: "eingabe", auftrag: "Wie heisst die Hauptstadt des Nachbarlandes?", klein: true,
     fragen: "Deutschland = Berlin\nFrankreich = Paris\nItalien = Rom | Roma\nÖsterreich = Wien\nLiechtenstein = Vaduz" },
   { typ: "sortieren", auftrag: "Welche Sprache spricht man in diesem Kanton?",
     tipp: "In einigen Kantonen spricht man mehr als eine Landessprache, zum Beispiel in Freiburg Französisch und Deutsch.",
     gruppen: "Deutsch, Französisch, Italienisch, mehrsprachig",
     woerter: "Luzern = Deutsch\nThurgau = Deutsch\nGenf = Französisch\nWaadt = Französisch\nJura = Französisch\nTessin = Italienisch\nBern = mehrsprachig\nFreiburg = mehrsprachig\nWallis = mehrsprachig\nGraubünden = mehrsprachig" },
   { typ: "eingabe", auftrag: "Bodennutzung: Wie viele Prozent der Fläche der Schweiz sind es? Schreibe nur die Zahl.", klein: true,
     tipp: "Landwirtschaft 35, Wald 32 … die anderen Teile sind viel kleiner. Alles zusammen gibt 100.",
     fragen: "Landwirtschaftsfläche = 35 | 35 %\nWald = 32 | 32 %\nFelsen und Geröll = 11 | 11 %\nSiedlungsfläche = 8 | 8 %\nGewässer = 4 | 4 %" },
   { typ: "reihenfolge", auftrag: "Ordne die Seen von Westen nach Osten.", nebeneinander: false,
     tipp: "Westen ist auf der Karte links, Osten ist rechts.",
     teile: "Genfersee\nNeuenburgersee\nThunersee\nVierwaldstättersee\nWalensee\nBodensee" },
   { typ: "auswahl", auftrag: "Warum ist das so? Wähle die beste Erklärung.",
     fragen: "Warum werden heute kanalisierte Flüsse wieder natürlicher gestaltet?\n* Damit Fische und andere Tiere wieder einen Lebensraum haben.\n- Damit die Schiffe schneller fahren können.\n- Damit die Flüsse weniger Wasser haben.\n\nWarum wurde der Gotthard-Basistunnel gebaut?\n* Damit Züge schnell und flach durch die Alpen fahren können.\n- Damit die Autos nicht mehr über den Pass müssen.\n- Damit man im Tessin Strom gewinnen kann.\n\nWarum leben im Mittelland so viele Menschen?\n* Es ist flacher, man kann gut bauen und Landwirtschaft betreiben.\n- Es hat die höchsten Berge.\n- Dort liegen die meisten Gletscher." },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: Vorderrhein und Hinterrhein fliessen in Graubünden zum Rhein zusammen.\nF: Die Aare fliesst ins Mittelmeer.\nR: Der Inn fliesst durch das Engadin.\nF: Der Bodensee liegt ganz in der Schweiz.\nR: Der Doubs bildet ein Stück der Grenze zu Frankreich.\nF: Die Limmat fliesst aus dem Genfersee." }
  ]
 },
 {
  id: "pub-nmg-schweiz-t1-5",
  name: "Die Schweiz Teil 1 (prüfungsrelevant)",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 5,
  sterneVon: 5,
  thema: "Profi: Berge und Hauptorte benennen, Flüsse verfolgen, Landschaften und Zahlen",
  tasks: [
   { typ: "eingabe", auftrag: "Wie heisst der Berg mit dieser Nummer?", bild: "schweiz-berge.svg", bildtext: "Karte der Schweiz mit 20 bekannten Bergen als Dreiecke, jeder Berg hat eine Nummer", klein: true,
     fragen: "Nummer 9 = Dufourspitze\nNummer 5 = Matterhorn\nNummer 7 = Jungfrau\nNummer 17 = Säntis | Saentis\nNummer 16 = Pilatus\nNummer 2 = Rigi\nNummer 18 = Piz Bernina | Bernina\nNummer 20 = Titlis\nNummer 6 = Chasseral\nNummer 19 = Monte Tamaro | Tamaro" },
   { typ: "eingabe", auftrag: "Wie heisst der Hauptort mit dieser Nummer?", bild: "schweiz-hauptorte.svg", bildtext: "Karte der Schweiz mit den 26 Kantonshauptorten als rote Punkte, jeder Punkt hat eine Nummer", klein: true,
     fragen: "Nummer 19 = Bern\nNummer 1 = Herisau\nNummer 9 = Altdorf\nNummer 7 = Sarnen\nNummer 25 = Stans\nNummer 8 = Liestal\nNummer 21 = Frauenfeld\nNummer 16 = Aarau\nNummer 2 = Delsberg | Delémont\nNummer 26 = Neuenburg | Neuchâtel" },
   { typ: "eingabe", auftrag: "Schau die Kantonskarte an. Wie heisst der Hauptort des Kantons mit dieser Nummer?", bild: "schweiz-kantone.svg", bildtext: "Karte der Schweiz mit allen 26 Kantonen, jeder Kanton hat eine Nummer", klein: true,
     tipp: "Finde zuerst heraus, welcher Kanton es ist. Dann überlege, wie sein Hauptort heisst.",
     fragen: "Nummer 21 = Chur\nNummer 9 = Sitten | Sion\nNummer 11 = Bellinzona\nNummer 4 = Aarau\nNummer 13 = Herisau\nNummer 19 = Appenzell\nNummer 3 = Liestal\nNummer 17 = Lausanne" },
   { typ: "lueckentext", auftrag: "Die Reise des Rheins: Schreibe die fehlenden Wörter selber.", bausteine: false, klein: true,
     text: "In Graubünden fliessen der Vorderrhein und der [Hinterrhein] zusammen. Ab hier heisst der Fluss [Rhein].\n\nEr fliesst in den [Bodensee]. Danach stürzt er beim Rheinfall bei [Schaffhausen] in die Tiefe.\n\nBei Koblenz (AG) mündet die [Aare] in den Rhein. In [Basel] verlässt der Rhein die Schweiz und fliesst am Schluss in die [Nordsee]." },
   { typ: "eingabe", auftrag: "Welcher Fluss fliesst durch diesen Ort?", klein: true,
     fragen: "Bern = Aare\nLuzern = Reuss\nZürich = Limmat\nGenf = Rhone | Rhône\nFreiburg = Saane | Sarine\nSt. Moritz = Inn | En\nBellinzona = Ticino | Tessin\nChur = Rhein" },
   { typ: "sortieren", auftrag: "Zu welchem Teil der Schweiz gehört der Ort oder Berg?",
     tipp: "Die Voralpen sind die niedrigeren Berge am Nordrand der Alpen. Die Südalpen liegen südlich vom Alpenkamm, vor allem im Tessin.",
     gruppen: "Jura, Mittelland, Voralpen, Alpen, Südalpen",
     woerter: "Chasseron = Jura\nWeissenstein = Jura\nWinterthur = Mittelland\nBern = Mittelland\nRigi = Voralpen\nPilatus = Voralpen\nJungfrau = Alpen\nDufourspitze = Alpen\nLugano = Südalpen\nMonte Tamaro = Südalpen" },
   { typ: "reihenfolge", auftrag: "Ordne die Hauptorte von Westen nach Osten.", nebeneinander: false,
     tipp: "Westen ist auf der Karte links. Stell dir die Karte der Hauptorte vor.",
     teile: "Genf\nLausanne\nNeuenburg\nBern\nLuzern\nZürich\nSt. Gallen\nChur" },
   { typ: "eingabe", auftrag: "Die Schweiz in Zahlen: Schreibe nur die Zahl.", klein: true,
     tipp: "Grosse Zahlen darfst du mit oder ohne Abstand schreiben.",
     fragen: "Wie viele Menschen leben in der Schweiz im Durchschnitt auf einem Quadratkilometer? = 210\nWie viele Quadratkilometer ist die Schweiz gross? = 41285 | 41 285 | 41'285\nWie viele Menschen leben in Zürich, der grössten Stadt? = 420000 | 420 000 | 420'000\nWie viele Kilometer ist der Gotthard-Basistunnel lang? = 57 | 57 km" },
   { typ: "paare", auftrag: "Welche Beschreibung passt?",
     paare: "Kapellbrücke in Luzern = war ursprünglich ein Wehrgang\nÄlggi-Alp = Mittelpunkt der Schweiz\nBundeshaus = hier tagt das Parlament\nDufourspitze = höchster Berg der Schweiz\nLago Maggiore = tiefster Punkt der Schweiz\nGotthard-Basistunnel = längster Eisenbahntunnel der Welt" },
   { typ: "auswahl", auftrag: "Kantone: Wähle alle richtigen Antworten.",
     tipp: "Es können mehrere Antworten richtig sein.",
     fragen: "Welche Kantone grenzen an Italien?\n* Wallis\n* Tessin\n* Graubünden\n- Uri\n- Bern\n\nWelche Kantone grenzen an Deutschland?\n* Schaffhausen\n* Basel-Stadt\n* Thurgau\n- Luzern\n- Freiburg\n\nWelche Kantone grenzen an den Vierwaldstättersee?\n* Luzern\n* Uri\n* Schwyz\n* Nidwalden\n- Zug\n- Glarus" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch? Überlege genau.",
     aussagen: "R: Der Neuenburgersee ist der grösste See, der ganz in der Schweiz liegt.\nF: Der Ticino fliesst über die Rhone ins Mittelmeer.\nR: Der Kanton Wallis ist zweisprachig: Französisch und Deutsch.\nF: Der Jura ist die grösste Grosslandschaft der Schweiz.\nR: Der Gotthard-Basistunnel verbindet Erstfeld (Uri) mit Bodio (Tessin).\nF: Basel-Stadt ist der Kanton mit der grössten Fläche." }
  ]
 },
 {
  id: "pub-nmg-schweiz-t2-1",
  name: "Die Schweiz Teil 2",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 1,
  sterneVon: 3,
  thema: "Geschichte (Zusatz): von der Steinzeit bis zu den Eidgenossen",
  tasks: [
   { typ: "reihenfolge", auftrag: "Ordne die Zeitalter: das älteste zuerst.", nebeneinander: false,
     tipp: "Zuerst gab es nur Werkzeuge aus Stein, später aus Metall.",
     teile: "Altsteinzeit\nJungsteinzeit\nBronzezeit\nEisenzeit\nRömerzeit\nMittelalter\nNeuzeit" },
   { typ: "paare", auftrag: "Was passt zum Zeitalter?",
     paare: "Altsteinzeit = Jäger und Sammler mit dem Faustkeil\nJungsteinzeit = Ackerbau, Viehzucht und Häuser am Seeufer\nEisenzeit = die Helvetier besiedeln das Mittelland\nRömerzeit = Legionslager und Amphitheater\nHochmittelalter = Ritter bauen Burgen" },
   { typ: "auswahl", auftrag: "Wähle richtig.",
     fragen: "Wie nennt man Fachleute, die alte Fundstücke ausgraben und untersuchen?\n* Archäologinnen und Archäologen\n- Astronauten\n- Architektinnen und Architekten\n\nWas ist der Faustkeil von Pratteln?\n* einer der ältesten Gegenstände, die in der Schweiz gefunden wurden\n- ein Schwert aus der Römerzeit\n- ein Turm einer Burg\n\nWas änderte sich in der Jungsteinzeit?\n* Die Menschen wurden sesshaft und bauten selber Nahrung an.\n- Die Menschen lernten, Eisen zu schmieden.\n- Die Menschen bauten Burgen." },
   { typ: "paare", auftrag: "Burgen im Hochmittelalter: Was ist was?",
     paare: "Bergfried = höchster Turm der Burg\nRingmauer = Mauer rund um die Burg\nWehrgang = Weg oben auf der Mauer\nSchiessscharte = schmale Öffnung zum Schiessen\nFallgatter = Gitter, das man vor dem Tor herunterlässt" },
   { typ: "lueckentext", auftrag: "Die Sage von Wilhelm Tell: Setze ein.", bausteine: true, extra: "Bern, Birne",
     text: "Wilhelm Tell musste in [Altdorf] mit der Armbrust einen [Apfel] vom Kopf seines Sohnes schiessen.\n\nDer böse Vogt hiess [Gessler].\n\nIn der Hohlen Gasse bei [Küssnacht] wartete Tell auf den Vogt.\n\nUri, Schwyz und Unterwalden trafen sich heimlich auf der Wiese [Rütli] am Vierwaldstättersee." },
   { typ: "auswahl", auftrag: "Die ersten Bündnisse: Wähle richtig.",
     fragen: "Welche drei Orte schlossen 1291 einen Bund?\n* Uri, Schwyz und Unterwalden\n- Zürich, Bern und Luzern\n- Genf, Waadt und Wallis\n\nWarum feiern wir am 1. August den Geburtstag der Schweiz?\n* Der Bundesbrief ist auf Anfang August 1291 datiert.\n- An diesem Tag wurde das Bundeshaus eröffnet.\n- An diesem Tag fand die Schlacht am Morgarten statt." },
   { typ: "paare", auftrag: "Berühmte Schlachten: Welches Jahr gehört dazu?",
     paare: "Morgarten = 1315\nSempach = 1386\nMurten = 1476\nMarignano = 1515" },
   { typ: "richtigfalsch", auftrag: "Die Römer: Richtig oder falsch?",
     aussagen: "R: Die Römer bauten bei Windisch (AG) das Legionslager Vindonissa.\nR: Im Amphitheater hatten etwa 10 000 Menschen Platz.\nF: Die Römer brachten die deutsche Sprache in die Schweiz.\nR: Mit dem Lager wollten die Römer die Grenze am Rhein sichern." },
   { typ: "auswahl", auftrag: "Helvetier und Sprachen: Wähle richtig.",
     fragen: "Wofür steht «CH» bei Autos und Internetadressen?\n* Confoederatio Helvetica\n- Canton Helvetia\n- Charta Helvetica\n\nWer waren die Helvetier?\n* ein keltischer Stamm in der Eisenzeit\n- römische Soldaten\n- Ritter im Mittelalter\n\nWelcher Stamm brachte im Frühmittelalter die deutsche Sprache in die Schweiz?\n* die Alemannen\n- die Römer\n- die Helvetier" },
   { typ: "sortieren", auftrag: "Aus welcher Zeit stammt das?",
     gruppen: "Steinzeit, Römerzeit, Mittelalter",
     woerter: "Faustkeil = Steinzeit\nHäuser am Seeufer = Steinzeit\nMünze mit einem Kaiser = Römerzeit\nÖllampe = Römerzeit\nAmphitheater = Römerzeit\nBurg mit Bergfried = Mittelalter\nRütlischwur = Mittelalter" },
   { typ: "richtigfalsch", auftrag: "Neuere Zeit: Richtig oder falsch?",
     aussagen: "R: Der Buchdruck half, Bücher und Schriften schnell zu verbreiten.\nR: Im Kanton Solothurn war die Uhrenindustrie sehr wichtig.\nR: 1944 bombardierten amerikanische Flugzeuge aus Versehen Schaffhausen.\nF: Die Schweiz wurde im Jahr 2000 gegründet." }
  ]
 },
 {
  id: "pub-nmg-schweiz-t2-2",
  name: "Die Schweiz Teil 2",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 2,
  sterneVon: 3,
  thema: "Geschichte (Zusatz): Metall, Römer, Bündnisse und Schlachten",
  tasks: [
   { typ: "paare", auftrag: "Bronze- und Eisenzeit: Welches Satzende passt?",
     paare: "Mit dem Metall entstanden neue Berufe, … = zum Beispiel Bronzehandwerker und Händler.\nAb etwa 800 v. Chr. … = wurde immer häufiger Eisen statt Bronze verwendet.\nEisen ist härter als Bronze, … = darum war es für Waffen wichtig.\nIn La Tène am Neuenburgersee … = fand man eiserne Schwerter im Wasser.\nVon den Helvetiern wissen wir wenig, … = weil sie keine Texte hinterlassen haben." },
   { typ: "auswahl", auftrag: "Altsteinzeit: Wofür brauchten die Menschen den Faustkeil? Wähle alle richtigen Antworten.",
     tipp: "Es können mehrere Antworten richtig sein.",
     fragen: "Wofür brauchte man den Faustkeil?\n* Tierhaut abtrennen\n* Holz schnitzen\n* Nüsse knacken\n- Brot backen\n- Eisen schmieden" },
   { typ: "lueckentext", auftrag: "Jungsteinzeit: Setze ein.", bausteine: true, extra: "Eisen, Burgen",
     text: "Ab etwa [5500] v. Chr. wurden die Menschen sesshaft.\n\nSie betrieben [Ackerbau] und [Viehzucht].\n\nIhre Häuser bauten sie oft am [Ufer] von Seen." },
   { typ: "reihenfolge", auftrag: "Die Eidgenossenschaft wächst: Ordne die Orte nach dem Jahr, in dem sie beigetreten sind.", nebeneinander: false,
     tipp: "Uri, Schwyz und Unterwalden waren die ersten. Appenzell kam als letzter der 13 Orte dazu.",
     teile: "Uri, Schwyz, Unterwalden (1291)\nLuzern\nZürich\nBern\nFreiburg und Solothurn\nBasel und Schaffhausen\nAppenzell" },
   { typ: "paare", auftrag: "In welchem Jahr kam der Ort zur Eidgenossenschaft?",
     paare: "Luzern = 1332\nZürich = 1351\nBern = 1353\nFreiburg = 1481\nBasel = 1501\nAppenzell = 1513" },
   { typ: "auswahl", auftrag: "Die Römerzeit: Wähle richtig.",
     fragen: "Warum bauten die Römer das Legionslager Vindonissa?\n* um die Nordgrenze ihres Reiches am Rhein zu sichern\n- um dort Bodenschätze abzubauen\n- weil dort der Kaiser wohnte\n\nIn welchem heutigen Kanton liegt Vindonissa?\n* Aargau\n- Tessin\n- Genf\n\nWas haben die Archäologen in Vindonissa NICHT gefunden?\n* ein Handy\n- Holzsandalen\n- Würfel aus Knochen" },
   { typ: "sortieren", auftrag: "Wo spielt die Tell-Sage? Ordne den Ort dem Kanton zu.",
     gruppen: "Uri, Schwyz",
     woerter: "Altdorf (Apfelschuss) = Uri\nTellsplatte am Vierwaldstättersee = Uri\nRütli = Uri\nHohle Gasse in Küssnacht = Schwyz" },
   { typ: "auswahl", auftrag: "Schlachten der Eidgenossen: Wähle richtig.",
     fragen: "An welche Schlacht erinnert ein Denkmal am Ägerisee im Kanton Zug?\n* Morgarten\n- Murten\n- Marignano\n\nWelche Schlacht fand 1386 statt?\n* Sempach\n- Morgarten\n- Marignano\n\nWelche Schlacht war 1515 südlich von Mailand?\n* Marignano\n- Sempach\n- Murten" },
   { typ: "auswahl", auftrag: "Frühmittelalter: Woher kommen unsere Sprachen?",
     fragen: "Welche Sprache brachten die Alemannen mit?\n* Deutsch\n- Französisch\n- Italienisch\n\nAus welcher Sprache sind Französisch, Italienisch und Rätoromanisch entstanden?\n* aus dem Latein der Römer\n- aus dem Deutsch der Alemannen\n- aus dem Englischen" },
   { typ: "paare", auftrag: "Was gehört zusammen?",
     paare: "Buchdruck = Bücher und Schriften verbreiten sich schnell\nSolothurn = Uhrenindustrie\nSchaffhausen 1944 = aus Versehen bombardiert\nBundesbrief = Anfang August 1291\nLa Tène = Fundort aus der Eisenzeit" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: Die Bronzezeit kam vor der Eisenzeit.\nF: Die Helvetier waren Römer.\nR: Die Helvetier besiedelten zwischen Rhein und Rhone zwölf «Oppida», erste Städte.\nF: Der Bergfried ist das Tor der Burg.\nR: Ende des Mittelalters bestand die Eidgenossenschaft aus 13 Orten." }
  ]
 },
 {
  id: "pub-nmg-schweiz-t2-3",
  name: "Die Schweiz Teil 2",
  fach: "NMG",
  stufe: "6. Klasse",
  sterne: 3,
  sterneVon: 3,
  thema: "Geschichte (Zusatz): selber schreiben, Zeitstrahl und Zusammenhänge",
  tasks: [
   { typ: "lueckentext", auftrag: "Schreibe das fehlende Wort selber.", bausteine: false, klein: true,
     text: "Fachleute, die alte Fundstücke ausgraben, heissen [Archäologen|Archäologinnen|Archaeologen].\n\nDas wichtigste Werkzeug der Altsteinzeit war der [Faustkeil].\n\nIn der Eisenzeit lebte im Mittelland der keltische Stamm der [Helvetier].\n\nDas Legionslager der Römer im Aargau hiess [Vindonissa].\n\nDer höchste Turm einer Burg heisst [Bergfried]." },
   { typ: "eingabe", auftrag: "In welchem Jahr war das? Schreibe nur die Jahreszahl.", klein: true,
     fragen: "Bundesbrief von Uri, Schwyz und Unterwalden = 1291\nSchlacht am Morgarten = 1315\nSchlacht bei Sempach = 1386\nSchlacht bei Murten = 1476\nSchlacht bei Marignano = 1515\nBombardierung von Schaffhausen = 1944" },
   { typ: "reihenfolge", auftrag: "Zeitstrahl: Ordne die Ereignisse, das älteste zuerst.", nebeneinander: false,
     teile: "Menschen jagen mit dem Faustkeil\nDie Menschen werden sesshaft\nEisen ersetzt die Bronze\nDie Römer bauen Vindonissa\nDie Alemannen kommen ins Mittelland\nRitter bauen Burgen\nBundesbrief von 1291\nSchlacht bei Marignano" },
   { typ: "eingabe", auftrag: "Die Tell-Sage: Schreibe den Ort.", klein: true,
     fragen: "Wo schoss Tell den Apfel vom Kopf seines Sohnes? = Altdorf\nAuf welcher Wiese trafen sich die drei Orte heimlich? = Rütli\nIn welcher Gasse wartete Tell auf Gessler? = Hohle Gasse | Hohlen Gasse | in der Hohlen Gasse\nAn welchem See liegt das Rütli? = Vierwaldstättersee" },
   { typ: "sortieren", auftrag: "Zu welchem Zeitalter gehört das Fundstück oder Ereignis?",
     gruppen: "Altsteinzeit, Jungsteinzeit, Eisenzeit, Römerzeit, Mittelalter",
     woerter: "Faustkeil von Pratteln = Altsteinzeit\nJäger und Sammler = Altsteinzeit\nerste Äcker und Haustiere = Jungsteinzeit\nSchwerter von La Tène = Eisenzeit\nHelvetier = Eisenzeit\nAmphitheater mit 10 000 Plätzen = Römerzeit\nWürfel aus Knochen in Vindonissa = Römerzeit\nBurgen mit Ringmauer = Mittelalter\nSchlacht bei Sempach = Mittelalter" },
   { typ: "eingabe", auftrag: "Die 13 alten Orte: In welchem Jahr kamen sie zur Eidgenossenschaft?", klein: true,
     tipp: "Zug und Glarus kamen ein Jahr nach Zürich dazu, Bern ein Jahr danach.",
     fragen: "Luzern = 1332\nZürich = 1351\nGlarus = 1352\nBern = 1353\nSolothurn = 1481\nSchaffhausen = 1501\nAppenzell = 1513" },
   { typ: "auswahl", auftrag: "Warum? Wähle die beste Erklärung.",
     fragen: "Warum wissen wir wenig über die Helvetier?\n* Sie haben keine Texte hinterlassen.\n- Sie lebten nur ganz kurz in der Schweiz.\n- Ihre Funde sind alle verschwunden.\n\nWarum wurde Eisen wichtiger als Bronze?\n* Eisen ist härter, damit konnte man bessere Werkzeuge und Waffen machen.\n- Eisen glänzt schöner.\n- Eisen ist leichter zu finden als Stein.\n\nWarum ermöglichte der Buchdruck neue Ideen?\n* Bücher konnten in grosser Zahl hergestellt werden und viele Leute konnten sie lesen.\n- Die Bücher wurden dadurch dicker.\n- Nur noch Könige durften Bücher lesen." },
   { typ: "lueckentext", auftrag: "Sprachen und Namen: Schreibe selber.", bausteine: false, klein: true,
     text: "Die Abkürzung CH steht für [Confoederatio Helvetica].\n\nAuf dem Ein- und Zweifränkler ist die [Helvetia] mit Speer und Schild abgebildet.\n\nIm Frühmittelalter brachten die [Alemannen] die deutsche Sprache mit." },
   { typ: "paare", auftrag: "Welcher Kanton passt?",
     paare: "Faustkeil von Pratteln = Basel-Landschaft\nLa Tène = Neuenburg\nVindonissa = Aargau\nSchlacht am Morgarten = Zug\nRütli = Uri\nSchlacht bei Murten = Freiburg" },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch? Überlege genau.",
     aussagen: "R: Die Altsteinzeit dauerte viel länger als alle anderen Zeitalter zusammen.\nF: In der Jungsteinzeit lebten die Menschen nur noch in Burgen.\nR: Römische Fundstücke zeigen, wie die Menschen im Alltag lebten.\nF: Die Schlacht bei Marignano war ein grosser Sieg der Eidgenossen.\nR: Wilhelm Tell ist eine Sage. Ob er wirklich gelebt hat, weiss man nicht." },
   { typ: "eingabe", auftrag: "Schreibe die Antwort.", klein: true,
     fragen: "Welcher Stamm brachte die deutsche Sprache? = Alemannen | die Alemannen\nWie heisst die Wiese, auf der der Rütlischwur stattfand? = Rütli\nWelche Erfindung verbreitete am Anfang der Neuzeit Schriften schnell? = Buchdruck | der Buchdruck\nIn welchem Monat feiern wir den Geburtstag der Schweiz? = August" }
  ]
 },
 {
  "id": "pub-mathe-kopf-1b",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 1,
  "thema": "Einmaleins, Zehnereinmaleins, mal und geteilt durch 10, 100, 1000",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Einmaleins: Rechne so schnell du kannst.",
    "tipp": "Weisst du ein Ergebnis nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.",
    "liste": "6 · 7 = __ | 42\n8 · 9 = __ | 72\n7 · 7 = __ | 49\n4 · 8 = __ | 32\n9 · 6 = __ | 54\n56 : 7 = __ | 8\n48 : 8 = __ | 6\n81 : 9 = __ | 9\n42 : 6 = __ | 7\n36 : 9 = __ | 4"
   },
   {
    "typ": "rechnen",
    "auftrag": "Zehnereinmaleins",
    "tipp": "Rechne zuerst ohne die Nullen und hänge sie am Schluss wieder an: 70 · 8 → 7 · 8 = 56 → 560.",
    "liste": "60 · 7 = __ | 420\n8 · 90 = __ | 720\n30 · 40 = __ | 1200\n500 · 6 = __ | 3000\n490 : 7 = __ | 70\n3600 : 9 = __ | 400\n2400 : 60 = __ | 40\n5600 : 8 = __ | 700"
   },
   {
    "typ": "rechnen",
    "auftrag": "Mal und geteilt durch 10, 100 und 1000",
    "tipp": "Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.",
    "liste": "38 · 10 = __ | 380\n54 · 100 = __ | 5400\n7 · 1000 = __ | 7000\n260 : 10 = __ | 26\n8100 : 100 = __ | 81\n63'000 : 1000 = __ | 63\n__ · 100 = 4900 | 49\n__ : 10 = 72 | 720"
   },
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 1000.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "400 + __ = 1000 | 600\n750 + __ = 1000 | 250\n380 + __ = 1000 | 620\n910 + __ = 1000 | 90\n645 + __ = 1000 | 355\n__ + 125 = 1000 | 875"
   },
   {
    "typ": "rechnen",
    "auftrag": "Addiere und subtrahiere im Kopf.",
    "tipp": "Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8.",
    "liste": "400 + 90 = __ | 490\n2300 + 700 = __ | 3000\n5600 − 800 = __ | 4800\n6000 − 1500 = __ | 4500\n47 + 38 = __ | 85\n92 − 57 = __ | 35\n350 + 270 = __ | 620\n810 − 340 = __ | 470"
   },
   {
    "typ": "rechnen",
    "auftrag": "Verdopple oder halbiere.",
    "tipp": "Halbiere Zehner und Einer einzeln: Die Hälfte von 84 ist die Hälfte von 80 plus die Hälfte von 4.",
    "liste": "Das Doppelte von 45: __ | 90\nDas Doppelte von 260: __ | 520\nDas Doppelte von 1500: __ | 3000\nDie Hälfte von 84: __ | 42\nDie Hälfte von 350: __ | 175\nDie Hälfte von 7000: __ | 3500"
   },
   {
    "typ": "rechnen",
    "auftrag": "Zähle weiter in Schritten.",
    "tipp": "Schau zuerst, wie gross die Schritte sind und ob es vorwärts oder rückwärts geht.",
    "liste": "250, 500, 750, __, __ | 1000; 1250\n4900, 5000, 5100, __, __ | 5200; 5300\n12'000, 11'000, 10'000, __, __ | 9000; 8000\n75, 70, 65, __, __ | 60; 55"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 398 + 207?\n* ≈ 600\n- ≈ 500\n- ≈ 700\n- ≈ 6000\n\nUngefähr wie viel gibt 812 − 495?\n* ≈ 300\n- ≈ 200\n- ≈ 400\n- ≈ 1300\n\nUngefähr wie viel gibt 49 · 6?\n* ≈ 300\n- ≈ 200\n- ≈ 250\n- ≈ 3000"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?",
    "liste": "Ein Buch kostet 9 Franken. Wie viel kosten 8 Bücher? __ Fr. | 72\nIn einer Packung sind 6 Eier. Wie viele Eier sind in 7 Packungen? __ Eier | 42\n48 Kinder bilden Gruppen zu 6 Kindern. Wie viele Gruppen gibt es? __ Gruppen | 8\nMia hat 1000 Punkte. Sie bekommt noch 350 Punkte dazu. Wie viele Punkte hat sie jetzt? __ Punkte | 1350"
   }
  ]
 },
 {
  "id": "pub-mathe-kopf-1a",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 1,
  "thema": "Einmaleins, Zehnereinmaleins, Ergänzen und Überschlagen",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Einmaleins: Rechne so schnell du kannst.",
    "tipp": "Weisst du ein Ergebnis nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.",
    "liste": "7 · 8 = __ | 56\n6 · 9 = __ | 54\n8 · 8 = __ | 64\n9 · 7 = __ | 63\n3 · 8 = __ | 24\n72 : 9 = __ | 8\n49 : 7 = __ | 7\n36 : 6 = __ | 6\n72 : 8 = __ | 9\n28 : 7 = __ | 4"
   },
   {
    "typ": "rechnen",
    "auftrag": "Zehnereinmaleins",
    "tipp": "Rechne zuerst ohne die Nullen und hänge sie am Schluss wieder an: 70 · 8 → 7 · 8 = 56 → 560.",
    "liste": "70 · 8 = __ | 560\n6 · 90 = __ | 540\n40 · 50 = __ | 2000\n300 · 7 = __ | 2100\n560 : 7 = __ | 80\n4200 : 6 = __ | 700\n3600 : 90 = __ | 40\n2400 : 8 = __ | 300"
   },
   {
    "typ": "rechnen",
    "auftrag": "Mal und geteilt durch 10, 100 und 1000",
    "tipp": "Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.",
    "liste": "47 · 10 = __ | 470\n35 · 100 = __ | 3500\n8 · 1000 = __ | 8000\n620 : 10 = __ | 62\n9300 : 100 = __ | 93\n45'000 : 1000 = __ | 45\n__ · 10 = 860 | 86\n__ : 100 = 37 | 3700"
   },
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 1000.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "600 + __ = 1000 | 400\n850 + __ = 1000 | 150\n320 + __ = 1000 | 680\n990 + __ = 1000 | 10\n575 + __ = 1000 | 425\n__ + 240 = 1000 | 760"
   },
   {
    "typ": "rechnen",
    "auftrag": "Addiere und subtrahiere im Kopf.",
    "tipp": "Zerlege eine Zahl: 56 + 37 = 56 + 30 + 7.",
    "liste": "500 + 80 = __ | 580\n3400 + 600 = __ | 4000\n7200 − 900 = __ | 6300\n5000 − 2500 = __ | 2500\n56 + 37 = __ | 93\n83 − 48 = __ | 35\n460 + 280 = __ | 740\n720 − 350 = __ | 370"
   },
   {
    "typ": "rechnen",
    "auftrag": "Verdopple oder halbiere.",
    "tipp": "Halbiere Zehner und Einer einzeln: Die Hälfte von 66 ist die Hälfte von 60 plus die Hälfte von 6.",
    "liste": "Das Doppelte von 35: __ | 70\nDas Doppelte von 180: __ | 360\nDas Doppelte von 2500: __ | 5000\nDie Hälfte von 66: __ | 33\nDie Hälfte von 450: __ | 225\nDie Hälfte von 9000: __ | 4500"
   },
   {
    "typ": "rechnen",
    "auftrag": "Zähle weiter in Schritten.",
    "tipp": "Schau zuerst, wie gross die Schritte sind und ob es vorwärts oder rückwärts geht.",
    "liste": "200, 400, 600, __, __ | 800; 1000\n2800, 2900, 3000, __, __ | 3100; 3200\n25'000, 30'000, 35'000, __, __ | 40000; 45000\n90, 81, 72, __, __ | 63; 54"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 502 + 297?\n* ≈ 800\n- ≈ 700\n- ≈ 900\n- ≈ 8000\n\nUngefähr wie viel gibt 697 − 304?\n* ≈ 400\n- ≈ 300\n- ≈ 500\n- ≈ 1000\n\nUngefähr wie viel gibt 8 · 51?\n* ≈ 400\n- ≈ 300\n- ≈ 500\n- ≈ 4000"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?",
    "liste": "Ein Heft kostet 4 Franken. Wie viel kosten 9 Hefte? __ Fr. | 36\nIn einer Kiste sind 8 Flaschen. Wie viele Flaschen sind in 6 Kisten? __ Flaschen | 48\n63 Stühle werden in Reihen zu 9 Stühlen gestellt. Wie viele Reihen gibt es? __ Reihen | 7\nEin Zug hat 1000 Plätze. 640 Plätze sind besetzt. Wie viele Plätze sind noch frei? __ Plätze | 360"
   }
  ]
 },
 {
  "id": "pub-mathe-kopf-2b",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 2,
  "thema": "Grosse Zahlen, Rechenvorteile, Umkehraufgaben und Dezimalzahlen",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf mit grossen Zahlen.",
    "tipp": "Rechne mit den Tausendern wie mit Einern: 35 Tausend + 7 Tausend = 42 Tausend.",
    "liste": "240'000 + 50'000 = __ | 290000\n608 + 70 = __ | 678\n35'000 + 7000 = __ | 42000\n90'000 − 6000 = __ | 84000\n1'000'000 − 200'000 = __ | 800000\n4500 + 3700 = __ | 8200"
   },
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 10'000 oder 100'000.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "6500 + __ = 10'000 | 3500\n8250 + __ = 10'000 | 1750\n2900 + __ = 10'000 | 7100\n70'000 + __ = 100'000 | 30000\n45'000 + __ = 100'000 | 55000\n__ + 99'000 = 100'000 | 1000"
   },
   {
    "typ": "rechnen",
    "auftrag": "Multipliziere im Kopf. Zerlege die grössere Zahl.",
    "tipp": "6 · 24 = 6 · 20 + 6 · 4 = 120 + 24.",
    "liste": "6 · 24 = __ | 144\n7 · 35 = __ | 245\n8 · 42 = __ | 336\n4 · 76 = __ | 304\n9 · 15 = __ | 135\n3 · 250 = __ | 750"
   },
   {
    "typ": "rechnen",
    "auftrag": "Dividiere im Kopf.",
    "tipp": "Zerlege die Zahl in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4.",
    "liste": "96 : 4 = __ | 24\n84 : 6 = __ | 14\n135 : 5 = __ | 27\n720 : 8 = __ | 90\n1500 : 3 = __ | 500\n4800 : 12 = __ | 400"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne geschickt.",
    "tipp": "Suche Zahlen, die zusammen eine runde Zahl geben: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst danach.",
    "liste": "25 · 7 · 4 = __ | 700\n136 + 58 + 42 = __ | 236\n5 · 13 · 2 = __ | 130\n74 + 99 = __ | 173\n8 · 99 = __ | 792\n365 − 98 = __ | 267"
   },
   {
    "typ": "rechnen",
    "auftrag": "Finde die fehlende Zahl.",
    "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8.",
    "liste": "__ · 8 = 640 | 80\n7 · __ = 4900 | 700\n__ : 6 = 90 | 540\n3600 : __ = 40 | 90\n__ + 370 = 900 | 530\n1200 − __ = 450 | 750"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne mit Franken und Rappen.",
    "tipp": "Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10.",
    "liste": "2,50 + 3,50 = __ | 6\n4,80 + 1,30 = __ | 6,1\n10 − 3,50 = __ | 6,5\n7,60 − 2,40 = __ | 5,2\n0,75 + 0,25 = __ | 1\n5 − 1,20 = __ | 3,8"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 4980 + 3020?\n* ≈ 8000\n- ≈ 7000\n- ≈ 9000\n- ≈ 80'000\n\nUngefähr wie viel gibt 6 · 397?\n* ≈ 2400\n- ≈ 1800\n- ≈ 3000\n- ≈ 24'000\n\nUngefähr wie viel gibt 3590 : 9?\n* ≈ 400\n- ≈ 40\n- ≈ 300\n- ≈ 500"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?",
    "liste": "Ein Velo kostet 480 Franken. Lea hat schon 290 Franken gespart. Wie viel fehlt noch? __ Fr. | 190\nEin Bus fährt jeden Tag 4-mal 35 km. Wie viele Kilometer sind das an einem Tag? __ km | 140\n4 Kinder teilen 96 Murmeln gerecht. Wie viele Murmeln bekommt jedes Kind? __ Murmeln | 24\nEin Glacé kostet 2,40 Fr. Tim bezahlt mit 5 Franken. Wie viel bekommt er zurück? __ Fr. | 2,6"
   }
  ]
 },
 {
  "id": "pub-mathe-kopf-2a",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 2,
  "thema": "Grosse Zahlen, geschickt rechnen, Umkehraufgaben und Franken",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf mit grossen Zahlen.",
    "tipp": "Rechne mit den Tausendern wie mit Einern: 46 Tausend + 8 Tausend = 54 Tausend.",
    "liste": "320'000 + 38'000 = __ | 358000\n402 + 90 = __ | 492\n46'000 + 8000 = __ | 54000\n80'000 − 5000 = __ | 75000\n1'000'000 − 400'000 = __ | 600000\n3800 + 2600 = __ | 6400"
   },
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 10'000 oder 100'000.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "7500 + __ = 10'000 | 2500\n6750 + __ = 10'000 | 3250\n4800 + __ = 10'000 | 5200\n60'000 + __ = 100'000 | 40000\n72'000 + __ = 100'000 | 28000\n__ + 98'000 = 100'000 | 2000"
   },
   {
    "typ": "rechnen",
    "auftrag": "Multipliziere im Kopf. Zerlege die grössere Zahl.",
    "tipp": "7 · 23 = 7 · 20 + 7 · 3 = 140 + 21.",
    "liste": "7 · 23 = __ | 161\n6 · 45 = __ | 270\n8 · 34 = __ | 272\n4 · 58 = __ | 232\n9 · 16 = __ | 144\n3 · 270 = __ | 810"
   },
   {
    "typ": "rechnen",
    "auftrag": "Dividiere im Kopf.",
    "tipp": "Zerlege die Zahl in Teile, die du gut teilen kannst: 78 : 3 = 60 : 3 + 18 : 3.",
    "liste": "78 : 3 = __ | 26\n92 : 4 = __ | 23\n125 : 5 = __ | 25\n630 : 7 = __ | 90\n2800 : 4 = __ | 700\n3600 : 12 = __ | 300"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne geschickt.",
    "tipp": "Suche Zahlen, die zusammen eine runde Zahl geben: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst danach.",
    "liste": "4 · 9 · 25 = __ | 900\n247 + 66 + 34 = __ | 347\n2 · 17 · 5 = __ | 170\n58 + 99 = __ | 157\n6 · 99 = __ | 594\n432 − 99 = __ | 333"
   },
   {
    "typ": "rechnen",
    "auftrag": "Finde die fehlende Zahl.",
    "tipp": "Rechne mit der Umkehraufgabe: __ · 9 = 450 → 450 : 9.",
    "liste": "__ · 9 = 450 | 50\n6 · __ = 4200 | 700\n__ : 8 = 70 | 560\n2700 : __ = 30 | 90\n__ + 450 = 1000 | 550\n1500 − __ = 820 | 680"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne mit Franken und Rappen.",
    "tipp": "Rechne zuerst die Franken, dann die Rappen: 3,70 + 2,60 = 5 + 1,30.",
    "liste": "1,50 + 2,50 = __ | 4\n3,70 + 2,60 = __ | 6,3\n10 − 4,50 = __ | 5,5\n8,90 − 3,40 = __ | 5,5\n0,60 + 0,40 = __ | 1\n5 − 2,30 = __ | 2,7"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 6010 + 2970?\n* ≈ 9000\n- ≈ 8000\n- ≈ 10'000\n- ≈ 90'000\n\nUngefähr wie viel gibt 7 · 302?\n* ≈ 2100\n- ≈ 1400\n- ≈ 2800\n- ≈ 21'000\n\nUngefähr wie viel gibt 4810 : 8?\n* ≈ 600\n- ≈ 60\n- ≈ 500\n- ≈ 700"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Überlege zuerst: Musst du plus, minus, mal oder geteilt rechnen?",
    "liste": "Ein Skateboard kostet 350 Franken. Noah hat 175 Franken. Wie viel fehlt noch? __ Fr. | 175\nEine Klasse läuft 5-mal um den Platz. Eine Runde ist 240 m lang. Wie viele Meter sind das? __ m | 1200\n3 Freundinnen teilen 84 Sticker gerecht. Wie viele Sticker bekommt jede? __ Sticker | 28\nEin Sandwich kostet 6,50 Fr. Sara bezahlt mit 10 Franken. Wie viel bekommt sie zurück? __ Fr. | 3,5"
   }
  ]
 },
 {
  "id": "pub-mathe-kopf-3b",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 3,
  "thema": "Grosse Zahlen bis 1 Million, Rechentricks, Dezimalzahlen und Rechenketten",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 1 Million.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "650'000 + __ = 1'000'000 | 350000\n999'000 + __ = 1'000'000 | 1000\n425'000 + __ = 1'000'000 | 575000\n990'500 + __ = 1'000'000 | 9500\n__ + 1500 = 1'000'000 | 998500"
   },
   {
    "typ": "rechnen",
    "auftrag": "Multipliziere im Kopf.",
    "tipp": "Verdoppeln und halbieren: 25 · 36 = 50 · 18 = 100 · 9. Mal 50 ist die Hälfte von mal 100.",
    "liste": "45 · 20 = __ | 900\n25 · 36 = __ | 900\n15 · 16 = __ | 240\n12 · 25 = __ | 300\n40 · 240 = __ | 9600\n50 · 68 = __ | 3400"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne geschickt.",
    "tipp": "7 · 98 = 7 · 100 − 7 · 2. Rechne mit einer runden Zahl und korrigiere danach.",
    "liste": "7 · 98 = __ | 686\n9 · 102 = __ | 918\n19 · 6 = __ | 114\n8 · 125 = __ | 1000\n998 + 457 = __ | 1455\n2000 − 1997 = __ | 3"
   },
   {
    "typ": "rechnen",
    "auftrag": "Dividiere im Kopf.",
    "tipp": "Zerlege: 231 : 7 = 210 : 7 + 21 : 7.",
    "liste": "231 : 7 = __ | 33\n168 : 8 = __ | 21\n612 : 6 = __ | 102\n3500 : 50 = __ | 70\n4800 : 16 = __ | 300\n1000 : 25 = __ | 40"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne mit Dezimalzahlen.",
    "tipp": "Schreibe die Zahlen im Kopf mit gleich vielen Stellen nach dem Komma: 0,7 + 0,35 = 0,70 + 0,35.",
    "liste": "30,8 + 5,6 = __ | 36,4\n12,5 − 4,8 = __ | 7,7\n10 − 3,65 = __ | 6,35\n0,7 + 0,35 = __ | 1,05\n2,4 + 3,75 = __ | 6,15\n5 − 0,25 = __ | 4,75"
   },
   {
    "typ": "rechnen",
    "fest": true,
    "auftrag": "Rechenketten: Rechne immer mit dem letzten Ergebnis weiter. «…» ist das Ergebnis der Zeile darüber.",
    "tipp": "36 : 4 = 9. In der nächsten Zeile rechnest du mit der 9 weiter: 9 · 7.",
    "liste": "36 : 4 = __ | 9\n… · 7 = __ | 63\n… + 37 = __ | 100\n… : 10 = __ | 10\n250 · 4 = __ | 1000\n… − 400 = __ | 600\n… : 6 = __ | 100\n… · 8 = __ | 800\n7,5 + 2,5 = __ | 10\n… · 30 = __ | 300\n… : 6 = __ | 50\n… − 49 = __ | 1"
   },
   {
    "typ": "richtigfalsch",
    "auftrag": "Stimmt die Rechnung? Prüfe mit einem Rechentrick oder der Umkehraufgabe.",
    "tipp": "Umkehraufgabe: 56 : 7 = 8, weil 7 · 8 = 56.",
    "aussagen": "R: 8 · 26 = 4 · 52\nR: 16 · 25 = 400\nF: 56 : 7 = 9\nR: 48 + 49 + 50 + 51 + 52 = 5 · 50\nF: 99 · 5 = 500 − 1\nR: 3,5 + 1,75 = 5,25\nF: 720 : 9 = 8"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 48 · 52?\n* ≈ 2500\n- ≈ 200\n- ≈ 2000\n- ≈ 25'000\n\nUngefähr wie viel gibt 29'800 + 40'300?\n* ≈ 70'000\n- ≈ 60'000\n- ≈ 80'000\n- ≈ 700'000\n\nUngefähr wie viel gibt 8 · 4,9?\n* ≈ 40\n- ≈ 32\n- ≈ 48\n- ≈ 400"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Schreibe dir die Zwischenergebnisse auf, wenn die Aufgabe mehrere Schritte hat.",
    "liste": "Ein Konzert hat 2500 Plätze. Es werden 1875 Billette verkauft. Wie viele Plätze bleiben leer? __ Plätze | 625\nEin Velofahrer fährt jeden Tag 45 km. Wie weit fährt er in 20 Tagen? __ km | 900\nEine Packung mit 24 Stiften kostet 12 Franken. Wie viel kostet ein Stift? __ Fr. | 0,5\nJonas kauft ein Buch für 18,40 Fr. und ein Heft für 3,60 Fr. Er bezahlt mit 50 Franken. Wie viel bekommt er zurück? __ Fr. | 28"
   }
  ]
 },
 {
  "id": "pub-mathe-kopf-3a",
  "test": true,
  "name": "Kopfrechnen",
  "fach": "Mathematik",
  "stufe": "5. Klasse",
  "sterne": 3,
  "thema": "Bis 1 Million, Verdoppeln und Halbieren, Dezimalzahlen und Rechenketten",
  "tasks": [
   {
    "typ": "rechnen",
    "auftrag": "Ergänze bis 1 Million.",
    "tipp": "Ergänze in Schritten: zuerst bis zum nächsten Zehner, dann bis zum Hunderter, dann bis zum Tausender.",
    "liste": "750'000 + __ = 1'000'000 | 250000\n998'000 + __ = 1'000'000 | 2000\n380'000 + __ = 1'000'000 | 620000\n995'500 + __ = 1'000'000 | 4500\n__ + 2500 = 1'000'000 | 997500"
   },
   {
    "typ": "rechnen",
    "auftrag": "Multipliziere im Kopf.",
    "tipp": "Verdoppeln und halbieren: 25 · 28 = 50 · 14 = 100 · 7. Mal 50 ist die Hälfte von mal 100.",
    "liste": "45 · 240 = __ | 10800\n25 · 28 = __ | 700\n15 · 18 = __ | 270\n14 · 25 = __ | 350\n30 · 120 = __ | 3600\n50 · 46 = __ | 2300"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne geschickt.",
    "tipp": "6 · 98 = 6 · 100 − 6 · 2. Rechne mit einer runden Zahl und korrigiere danach.",
    "liste": "6 · 98 = __ | 588\n8 · 101 = __ | 808\n29 · 4 = __ | 116\n4 · 125 = __ | 500\n999 + 286 = __ | 1285\n5000 − 4996 = __ | 4"
   },
   {
    "typ": "rechnen",
    "auftrag": "Dividiere im Kopf.",
    "tipp": "Zerlege: 287 : 7 = 280 : 7 + 7 : 7.",
    "liste": "287 : 7 = __ | 41\n144 : 6 = __ | 24\n824 : 8 = __ | 103\n4500 : 50 = __ | 90\n3600 : 15 = __ | 240\n2000 : 25 = __ | 80"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne mit Dezimalzahlen.",
    "tipp": "Schreibe die Zahlen im Kopf mit gleich vielen Stellen nach dem Komma: 0,8 + 0,45 = 0,80 + 0,45.",
    "liste": "24,6 + 7,8 = __ | 32,4\n15,3 − 6,7 = __ | 8,6\n10 − 2,45 = __ | 7,55\n0,8 + 0,45 = __ | 1,25\n3,6 + 2,85 = __ | 6,45\n8 − 0,75 = __ | 7,25"
   },
   {
    "typ": "rechnen",
    "fest": true,
    "auftrag": "Rechenketten: Rechne immer mit dem letzten Ergebnis weiter. «…» ist das Ergebnis der Zeile darüber.",
    "tipp": "48 : 6 = 8. In der nächsten Zeile rechnest du mit der 8 weiter: 8 · 9.",
    "liste": "48 : 6 = __ | 8\n… · 9 = __ | 72\n… + 28 = __ | 100\n… : 25 = __ | 4\n125 · 8 = __ | 1000\n… − 280 = __ | 720\n… : 9 = __ | 80\n… · 6 = __ | 480\n4,5 + 5,5 = __ | 10\n… · 70 = __ | 700\n… : 7 = __ | 100\n… − 99 = __ | 1"
   },
   {
    "typ": "richtigfalsch",
    "auftrag": "Stimmt die Rechnung? Prüfe mit einem Rechentrick oder der Umkehraufgabe.",
    "tipp": "Umkehraufgabe: 63 : 9 = 7, weil 9 · 7 = 63.",
    "aussagen": "R: 6 · 32 = 12 · 16\nR: 24 · 25 = 600\nF: 63 : 9 = 8\nR: 19 + 20 + 21 = 3 · 20\nR: 99 · 4 = 400 − 1\nF: 2,5 + 1,75 = 4,15\nR: 640 : 8 = 80"
   },
   {
    "typ": "auswahl",
    "auftrag": "Überschlage. Wähle das ungefähre Ergebnis.",
    "tipp": "Runde die Zahlen zuerst auf Zehner, Hunderter oder Tausender und rechne dann im Kopf.",
    "fragen": "Ungefähr wie viel gibt 31 · 49?\n* ≈ 1500\n- ≈ 150\n- ≈ 1200\n- ≈ 15'000\n\nUngefähr wie viel gibt 59'700 + 20'400?\n* ≈ 80'000\n- ≈ 70'000\n- ≈ 90'000\n- ≈ 800'000\n\nUngefähr wie viel gibt 6 · 5,1?\n* ≈ 30\n- ≈ 24\n- ≈ 36\n- ≈ 300"
   },
   {
    "typ": "rechnen",
    "auftrag": "Rechne im Kopf.",
    "fest": true,
    "tipp": "Schreibe dir die Zwischenergebnisse auf, wenn die Aufgabe mehrere Schritte hat.",
    "liste": "Ein Stadion hat 4000 Plätze. Es kommen 2650 Zuschauer. Wie viele Plätze bleiben leer? __ Plätze | 1350\nEin Zug fährt jeden Tag 25-mal die Strecke von 36 km. Wie viele Kilometer sind das? __ km | 900\nEine Packung mit 20 Kaugummis kostet 5 Franken. Wie viel kostet ein Kaugummi? __ Fr. | 0,25\nLina kauft ein Spiel für 27,50 Fr. und eine Karte für 2,50 Fr. Sie bezahlt mit 50 Franken. Wie viel bekommt sie zurück? __ Fr. | 20"
   }
  ]
 },
 {"id": "pub-mathe-training-10", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 3, "thema": "Training 10: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 3, "anzahl": 8, "liste": "715'000 + 18'000 = __ | 733000\n8004 + 760 = __ | 8764\n662 + 754 = __ | 1416\n659'000 + 29'000 = __ | 688000\n7880 + 970 = __ | 8850\n193'000 + 43'000 = __ | 236000\n391 + 415 = __ | 806\n7838 + 880 = __ | 8718"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 3, "anzahl": 8, "liste": "854 − 430 = __ | 424\n7813 − 750 = __ | 7063\n530'000 − 49'000 = __ | 481000\n842'000 − 43'000 = __ | 799000\n531 − 297 = __ | 234\n6981 − 790 = __ | 6191\n10'000 − 2890 = __ | 7110\n10'000 − 4790 = __ | 5210"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 3, "anzahl": 8, "liste": "36 · 50 = __ | 1800\n25 · 68 = __ | 1700\n70 · 26 = __ | 1820\n74 · 50 = __ | 3700\n11 · 11 = __ | 121\n18 · 12 = __ | 216\n44 · 25 = __ | 1100\n11 · 13 = __ | 143"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 3, "anzahl": 8, "liste": "1050 : 15 = __ | 70\n468 : 12 = __ | 39\n404 : 4 = __ | 101\n1125 : 9 = __ | 125\n625 : 25 = __ | 25\n360 : 12 = __ | 30\n384 : 4 = __ | 96\n900 : 18 = __ | 50"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 3, "anzahl": 6, "liste": "1433 − __ = 853 | 580\n5271 + __ = 5701 | 430\n630 : __ = 90 | 7\n634'000 + __ = 696'000 | 62000\n2431 − __ = 1511 | 920\n452'000 − __ = 426'000 | 26000"}]},
 {"id": "pub-mathe-training-9", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 3, "thema": "Training 9: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 3, "anzahl": 8, "liste": "8060 + 180 = __ | 8240\n4726 + 160 = __ | 4886\n781 + 669 = __ | 1450\n624 + 869 = __ | 1493\n2114 + 120 = __ | 2234\n473 + 177 = __ | 650\n747 + 470 = __ | 1217\n568 + 522 = __ | 1090"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 3, "anzahl": 8, "liste": "187'000 − 57'000 = __ | 130000\n1060 − 782 = __ | 278\n606'000 − 33'000 = __ | 573000\n6796 − 970 = __ | 5826\n7672 − 350 = __ | 7322\n626'000 − 33'000 = __ | 593000\n898 − 735 = __ | 163\n3031 − 900 = __ | 2131"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 3, "anzahl": 8, "liste": "70 · 20 = __ | 1400\n11 · 12 = __ | 132\n25 · 80 = __ | 2000\n5 · 415 = __ | 2075\n16 · 25 = __ | 400\n19 · 25 = __ | 475\n18 · 15 = __ | 270\n11 · 11 = __ | 121"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 3, "anzahl": 8, "liste": "520 : 13 = __ | 40\n945 : 9 = __ | 105\n640 : 16 = __ | 40\n396 : 12 = __ | 33\n786 : 6 = __ | 131\n1080 : 18 = __ | 60\n100 : 25 = __ | 4\n545 : 5 = __ | 109"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 3, "anzahl": 6, "liste": "3606 + __ = 4276 | 670\n3315 − __ = 2385 | 930\n981 : __ = 109 | 9\n137'000 + __ = 216'000 | 79000\n354'000 + __ = 432'000 | 78000\n703 + __ = 1352 | 649"}]},
 {"id": "pub-mathe-training-8", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 3, "thema": "Training 8: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 3, "anzahl": 8, "liste": "217'000 + 67'000 = __ | 284000\n751 + 418 = __ | 1169\n687 + 846 = __ | 1533\n401 + 551 = __ | 952\n2996 + 520 = __ | 3516\n811'000 + 27'000 = __ | 838000\n8152 + 160 = __ | 8312\n368 + 695 = __ | 1063"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 3, "anzahl": 8, "liste": "718'000 − 41'000 = __ | 677000\n4687 − 520 = __ | 4167\n4673 − 270 = __ | 4403\n558'000 − 13'000 = __ | 545000\n493 − 347 = __ | 146\n751'000 − 64'000 = __ | 687000\n10'000 − 815 = __ | 9185\n464'000 − 93'000 = __ | 371000"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 3, "anzahl": 8, "liste": "70 · 20 = __ | 1400\n25 · 70 = __ | 1750\n7 · 358 = __ | 2506\n50 · 13 = __ | 650\n6 · 265 = __ | 1590\n50 · 54 = __ | 2700\n12 · 25 = __ | 300\n25 · 18 = __ | 450"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 3, "anzahl": 8, "liste": "420 : 14 = __ | 30\n350 : 5 = __ | 70\n240 : 15 = __ | 16\n240 : 12 = __ | 20\n585 : 15 = __ | 39\n480 : 16 = __ | 30\n963 : 9 = __ | 107\n1850 : 50 = __ | 37"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 3, "anzahl": 6, "liste": "703 − __ = 321 | 382\n1710 : __ = 90 | 19\n__ · 241 = 1205 | 5\n2000 : __ = 40 | 50\n7950 + __ = 8900 | 950\n834'000 + __ = 897'000 | 63000"}]},
 {"id": "pub-mathe-training-7", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 2, "thema": "Training 7: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 2, "anzahl": 8, "liste": "260 + 130 = __ | 390\n8600 + 7700 = __ | 16300\n290 + 290 = __ | 580\n2700 + 3100 = __ | 5800\n406 + 54 = __ | 460\n690 + 420 = __ | 1110\n833 + 18 = __ | 851\n177 + 35 = __ | 212"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 2, "anzahl": 8, "liste": "940 − 200 = __ | 740\n1000 − 50 = __ | 950\n1000 − 170 = __ | 830\n740 − 340 = __ | 400\n11'800 − 4200 = __ | 7600\n507 − 92 = __ | 415\n340 − 220 = __ | 120\n6100 − 2100 = __ | 4000"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 2, "anzahl": 8, "liste": "40 · 70 = __ | 2800\n8 · 210 = __ | 1680\n70 · 30 = __ | 2100\n5 · 160 = __ | 800\n240 · 9 = __ | 2160\n360 · 7 = __ | 2520\n8 · 31 = __ | 248\n5 · 120 = __ | 600"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 2, "anzahl": 8, "liste": "600 : 30 = __ | 20\n1500 : 5 = __ | 300\n184 : 8 = __ | 23\n4000 : 50 = __ | 80\n228 : 6 = __ | 38\n4800 : 80 = __ | 60\n5600 : 70 = __ | 80\n48 : 4 = __ | 12"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 2, "anzahl": 6, "liste": "__ · 410 = 1640 | 4\n2800 : __ = 700 | 4\n815 − __ = 756 | 59\n600 + __ = 1410 | 810\n1800 : __ = 300 | 6\n710 − __ = 420 | 290"}]},
 {"id": "pub-mathe-training-6", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 2, "thema": "Training 6: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 2, "anzahl": 8, "liste": "703 + 71 = __ | 774\n1100 + 4900 = __ | 6000\n859 + 70 = __ | 929\n538 + 66 = __ | 604\n5700 + 1900 = __ | 7600\n2700 + 8600 = __ | 11300\n1200 + 8500 = __ | 9700\n2500 + 7300 = __ | 9800"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 2, "anzahl": 8, "liste": "1000 − 550 = __ | 450\n381 − 53 = __ | 328\n6400 − 1500 = __ | 4900\n7000 − 2600 = __ | 4400\n1000 − 720 = __ | 280\n147 − 32 = __ | 115\n12'600 − 6900 = __ | 5700\n1000 − 900 = __ | 100"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 2, "anzahl": 8, "liste": "8 · 82 = __ | 656\n8 · 67 = __ | 536\n30 · 40 = __ | 1200\n6 · 26 = __ | 156\n80 · 90 = __ | 7200\n150 · 9 = __ | 1350\n5 · 270 = __ | 1350\n5 · 67 = __ | 335"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 2, "anzahl": 8, "liste": "3600 : 9 = __ | 400\n105 : 5 = __ | 21\n288 : 6 = __ | 48\n132 : 4 = __ | 33\n7200 : 8 = __ | 900\n70 : 5 = __ | 14\n119 : 7 = __ | 17\n60 : 3 = __ | 20"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 2, "anzahl": 6, "liste": "2800 : __ = 70 | 40\n727 + __ = 809 | 82\n1600 : __ = 200 | 8\n7200 : __ = 800 | 9\n__ · 60 = 5400 | 90\n__ · 50 = 2000 | 40"}]},
 {"id": "pub-mathe-training-5", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 2, "thema": "Training 5: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 2, "anzahl": 8, "liste": "8800 + 2300 = __ | 11100\n740 + 770 = __ | 1510\n2100 + 1100 = __ | 3200\n861 + 82 = __ | 943\n8400 + 2300 = __ | 10700\n8200 + 6500 = __ | 14700\n250 + 820 = __ | 1070\n234 + 79 = __ | 313"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 2, "anzahl": 8, "liste": "735 − 81 = __ | 654\n1000 − 720 = __ | 280\n214 − 96 = __ | 118\n4800 − 2100 = __ | 2700\n4000 − 2400 = __ | 1600\n6200 − 1400 = __ | 4800\n790 − 330 = __ | 460\n3600 − 1200 = __ | 2400"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 2, "anzahl": 8, "liste": "4 · 13 = __ | 52\n430 · 7 = __ | 3010\n2 · 260 = __ | 520\n4 · 75 = __ | 300\n70 · 20 = __ | 1400\n5 · 72 = __ | 360\n8 · 200 = __ | 1600\n70 · 30 = __ | 2100"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 2, "anzahl": 8, "liste": "192 : 6 = __ | 32\n369 : 9 = __ | 41\n2000 : 40 = __ | 50\n1400 : 20 = __ | 70\n1200 : 4 = __ | 300\n1800 : 9 = __ | 200\n111 : 3 = __ | 37\n2500 : 50 = __ | 50"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 2, "anzahl": 6, "liste": "750 − __ = 130 | 620\n7100 − __ = 2800 | 4300\n__ · 3 = 330 | 110\n2500 : __ = 50 | 50\n246 : __ = 41 | 6\n__ · 8 = 960 | 120"}]},
 {"id": "pub-mathe-training-4", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 2, "thema": "Training 4: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 2, "anzahl": 8, "liste": "4000 + 8800 = __ | 12800\n630 + 270 = __ | 900\n400 + 250 = __ | 650\n8400 + 8300 = __ | 16700\n194 + 15 = __ | 209\n6800 + 2300 = __ | 9100\n350 + 240 = __ | 590\n655 + 29 = __ | 684"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 2, "anzahl": 8, "liste": "16'300 − 7400 = __ | 8900\n8600 − 6400 = __ | 2200\n1000 − 900 = __ | 100\n10'600 − 4300 = __ | 6300\n666 − 68 = __ | 598\n1000 − 850 = __ | 150\n400 − 87 = __ | 313\n246 − 96 = __ | 150"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 2, "anzahl": 8, "liste": "4 · 94 = __ | 376\n40 · 50 = __ | 2000\n90 · 90 = __ | 8100\n330 · 2 = __ | 660\n3 · 32 = __ | 96\n330 · 7 = __ | 2310\n20 · 50 = __ | 1000\n20 · 90 = __ | 1800"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 2, "anzahl": 8, "liste": "2400 : 30 = __ | 80\n2100 : 7 = __ | 300\n6300 : 70 = __ | 90\n7200 : 8 = __ | 900\n8100 : 90 = __ | 90\n3500 : 5 = __ | 700\n2500 : 5 = __ | 500\n3600 : 40 = __ | 90"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 2, "anzahl": 6, "liste": "4800 : __ = 80 | 60\n4800 : __ = 60 | 80\n128 : __ = 32 | 4\n1150 − __ = 500 | 650\n280 + __ = 420 | 140\n1600 : __ = 400 | 4"}]},
 {"id": "pub-mathe-training-3", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 1, "thema": "Training 3: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 1, "anzahl": 8, "liste": "510 + 200 = __ | 710\n304 + 100 = __ | 404\n56 + 41 = __ | 97\n141 + 50 = __ | 191\n154 + 200 = __ | 354\n263 + 300 = __ | 563\n13 + 55 = __ | 68\n276 + 90 = __ | 366"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 1, "anzahl": 8, "liste": "567 − 40 = __ | 527\n784 − 90 = __ | 694\n453 − 80 = __ | 373\n744 − 10 = __ | 734\n755 − 100 = __ | 655\n780 − 300 = __ | 480\n365 − 100 = __ | 265\n152 − 77 = __ | 75"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 1, "anzahl": 8, "liste": "80 · 3 = __ | 240\n5 · 5 = __ | 25\n2 · 14 = __ | 28\n30 · 6 = __ | 180\n5 · 24 = __ | 120\n5 · 4 = __ | 20\n5 · 18 = __ | 90\n16 · 5 = __ | 80"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 1, "anzahl": 8, "liste": "49 : 7 = __ | 7\n48 : 3 = __ | 16\n48 : 6 = __ | 8\n88 : 4 = __ | 22\n110 : 5 = __ | 22\n18 : 2 = __ | 9\n720 : 8 = __ | 90\n54 : 3 = __ | 18"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 1, "anzahl": 6, "liste": "87 + __ = 127 | 40\n4 : __ = 2 | 2\n187 + __ = 197 | 10\n123 − __ = 35 | 88\n488 − __ = 408 | 80\n535 + __ = 575 | 40"}]},
 {"id": "pub-mathe-training-2", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 1, "thema": "Training 2: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 1, "anzahl": 8, "liste": "298 + 50 = __ | 348\n28 + 18 = __ | 46\n465 + 10 = __ | 475\n359 + 200 = __ | 559\n56 + 66 = __ | 122\n249 + 20 = __ | 269\n361 + 100 = __ | 461\n29 + 37 = __ | 66"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 1, "anzahl": 8, "liste": "631 − 100 = __ | 531\n261 − 100 = __ | 161\n725 − 40 = __ | 685\n778 − 50 = __ | 728\n174 − 89 = __ | 85\n656 − 70 = __ | 586\n432 − 300 = __ | 132\n68 − 46 = __ | 22"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 1, "anzahl": 8, "liste": "9 · 6 = __ | 54\n8 · 50 = __ | 400\n4 · 25 = __ | 100\n4 · 19 = __ | 76\n20 · 6 = __ | 120\n4 · 23 = __ | 92\n5 · 30 = __ | 150\n12 · 4 = __ | 48"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 1, "anzahl": 8, "liste": "540 : 9 = __ | 60\n630 : 9 = __ | 70\n720 : 8 = __ | 90\n60 : 3 = __ | 20\n280 : 7 = __ | 40\n14 : 7 = __ | 2\n22 : 2 = __ | 11\n420 : 7 = __ | 60"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 1, "anzahl": 6, "liste": "104 − __ = 50 | 54\n129 − __ = 85 | 44\n447 + __ = 487 | 40\n386 − __ = 316 | 70\n48 : __ = 8 | 6\n__ · 2 = 48 | 24"}]},
 {"id": "pub-mathe-training-1", "test": true, "name": "Rechentraining", "fach": "Mathematik", "stufe": "5. Klasse", "sterne": 1, "thema": "Training 1: plus, minus, mal und geteilt im Kopf", "tasks": [{"typ": "rechnen", "auftrag": "Plus: Rechne im Kopf.", "tipp": "Zerlege die zweite Zahl: 47 + 38 = 47 + 30 + 8. Oder rechne zuerst die Hunderter, dann die Zehner, dann die Einer.", "zufall": "plus", "stufe": 1, "anzahl": 8, "liste": "486 + 80 = __ | 566\n707 + 20 = __ | 727\n32 + 18 = __ | 50\n77 + 31 = __ | 108\n719 + 70 = __ | 789\n19 + 32 = __ | 51\n314 + 300 = __ | 614\n89 + 38 = __ | 127"}, {"typ": "rechnen", "auftrag": "Minus: Rechne im Kopf.", "tipp": "Ziehe in Schritten ab: 83 − 48 = 83 − 40 − 8. Oder ergänze von der kleineren zur grösseren Zahl.", "zufall": "minus", "stufe": 1, "anzahl": 8, "liste": "752 − 40 = __ | 712\n374 − 90 = __ | 284\n641 − 300 = __ | 341\n481 − 30 = __ | 451\n184 − 80 = __ | 104\n130 − 81 = __ | 49\n827 − 40 = __ | 787\n224 − 50 = __ | 174"}, {"typ": "rechnen", "auftrag": "Mal: Rechne im Kopf.", "tipp": "Zerlege die grössere Zahl: 7 · 48 = 7 · 40 + 7 · 8. Bei Nullen rechnest du ohne sie und hängst sie am Schluss an.", "zufall": "mal", "stufe": 1, "anzahl": 8, "liste": "5 · 30 = __ | 150\n8 · 8 = __ | 64\n4 · 22 = __ | 88\n4 · 2 = __ | 8\n5 · 24 = __ | 120\n4 · 15 = __ | 60\n21 · 4 = __ | 84\n6 · 4 = __ | 24"}, {"typ": "rechnen", "auftrag": "Geteilt: Rechne im Kopf.", "tipp": "Denke an die Malrechnung: 56 : 7 = 8, weil 7 · 8 = 56. Grosse Zahlen zerlegst du: 156 : 6 = 120 : 6 + 36 : 6.", "zufall": "geteilt", "stufe": 1, "anzahl": 8, "liste": "100 : 5 = __ | 20\n320 : 4 = __ | 80\n14 : 2 = __ | 7\n32 : 2 = __ | 16\n30 : 2 = __ | 15\n42 : 6 = __ | 7\n10 : 2 = __ | 5\n84 : 4 = __ | 21"}, {"typ": "rechnen", "auftrag": "Finde die fehlende Zahl.", "tipp": "Rechne mit der Umkehraufgabe: __ · 8 = 640 → 640 : 8. Prüfe am Schluss, ob die Rechnung stimmt.", "zufall": "luecke", "stufe": 1, "anzahl": 6, "liste": "__ · 16 = 48 | 3\n59 + __ = 79 | 20\n81 − __ = 45 | 36\n__ · 4 = 28 | 7\n88 − __ = 60 | 28\n__ · 20 = 60 | 3"}]},
 {"id":"pub-mathe-kopf-franken","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Franken und Rappen: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Rechne mit Franken und Rappen.","tipp":"Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10.","zufall":"kopf:franken","stufe":1,"anzahl":8,"liste":"14,50 − 5 = __ | 9,5\n10 − 1 = __ | 9\n1 + 7,50 = __ | 8,5\n10 − 5 = __ | 5\n10 − 6,50 = __ | 3,5\n7 − 0,50 = __ | 6,5\n10 − 2,50 = __ | 7,5\n13 − 5 = __ | 8"},{"typ":"rechnen","auftrag":"Mittel: Rechne mit Franken und Rappen.","tipp":"Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10.","zufall":"kopf:franken","stufe":2,"anzahl":8,"liste":"0,80 + 2,80 = __ | 3,6\n10 − 5,50 = __ | 4,5\n10 − 7,50 = __ | 2,5\n50 − 26,50 = __ | 23,5\n6,40 + 2 = __ | 8,4\n8,70 + 1,10 = __ | 9,8\n5,90 − 4 = __ | 1,9\n50 − 25,90 = __ | 24,1"},{"typ":"rechnen","auftrag":"Schwer: Rechne mit Franken und Rappen.","tipp":"Rechne zuerst die Franken, dann die Rappen: 4,80 + 1,30 = 5 + 1,10.","zufall":"kopf:franken","stufe":3,"anzahl":8,"liste":"6,45 + 34,05 = __ | 40,5\n29 + 18,85 = __ | 47,85\n20 − 1,50 = __ | 18,5\n50,85 − 33,15 = __ | 17,7\n27,65 − 2,35 = __ | 25,3\n44 − 11,50 = __ | 32,5\n18,55 + 24,75 = __ | 43,3\n59 − 28,65 = __ | 30,35"}]},
 {"id":"pub-mathe-kopf-luecke","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Fehlende Zahl: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Finde die fehlende Zahl.","tipp":"Rechne mit der Umkehraufgabe: ? · 8 = 640 → 640 : 8.","zufall":"kopf:luecke","stufe":1,"anzahl":8,"liste":"__ · 9 = 36 | 4\n4 · __ = 20 | 5\n1000 − __ = 200 | 800\n__ · 7 = 14 | 2\n4 · __ = 36 | 9\n__ : 2 = 7 | 14\n3 · __ = 18 | 6\n6 · __ = 24 | 4"},{"typ":"rechnen","auftrag":"Mittel: Finde die fehlende Zahl.","tipp":"Rechne mit der Umkehraufgabe: ? · 8 = 640 → 640 : 8.","zufall":"kopf:luecke","stufe":2,"anzahl":8,"liste":"4 · __ = 120 | 30\n__ : 3 = 90 | 270\n1000 − __ = 400 | 600\n5000 − __ = 3730 | 1270\n9 · __ = 360 | 40\n6 · __ = 540 | 90\n__ · 2 = 80 | 40\n__ : 9 = 30 | 270"},{"typ":"rechnen","auftrag":"Schwer: Finde die fehlende Zahl.","tipp":"Rechne mit der Umkehraufgabe: ? · 8 = 640 → 640 : 8.","zufall":"kopf:luecke","stufe":3,"anzahl":8,"liste":"10'000 − __ = 4650 | 5350\n__ : 3 = 800 | 2400\n8 · __ = 240 | 30\n__ : 4 = 700 | 2800\n5000 − __ = 1170 | 3830\n__ : 7 = 60 | 420\n10'000 − __ = 5920 | 4080\n__ · 9 = 7200 | 800"}]},
 {"id":"pub-mathe-kopf-geschickt","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Geschickt rechnen: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Rechne geschickt.","tipp":"Suche runde Zahlen: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst.","zufall":"kopf:geschickt","stufe":1,"anzahl":8,"liste":"20 · 11 · 5 = __ | 1100\n25 · 4 · 4 = __ | 400\n322 + 60 + 40 = __ | 422\n20 · 18 · 5 = __ | 1800\n225 + 21 + 79 = __ | 325\n20 · 8 · 5 = __ | 800\n286 + 56 + 44 = __ | 386\n50 · 13 · 2 = __ | 1300"},{"typ":"rechnen","auftrag":"Mittel: Rechne geschickt.","tipp":"Suche runde Zahlen: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst.","zufall":"kopf:geschickt","stufe":2,"anzahl":8,"liste":"883 − 99 = __ | 784\n4 · 101 = __ | 404\n334 + 98 = __ | 432\n20 · 3 · 5 = __ | 300\n314 + 27 + 73 = __ | 414\n5 · 101 = __ | 505\n1001 − 98 = __ | 903\n50 · 9 · 2 = __ | 900"},{"typ":"rechnen","auftrag":"Schwer: Rechne geschickt.","tipp":"Suche runde Zahlen: 25 · 4 = 100, 58 + 42 = 100. Bei 99 rechnest du mit 100 und korrigierst.","zufall":"kopf:geschickt","stufe":3,"anzahl":8,"liste":"237 + 35 + 65 = __ | 337\n516 + 998 = __ | 1514\n5 · 2 · 2 = __ | 20\n20 · 17 · 5 = __ | 1700\n50 · 15 · 2 = __ | 1500\n185 + 70 + 30 = __ | 285\n3 · 102 = __ | 306\n317 − 97 = __ | 220"}]},
 {"id":"pub-mathe-kopf-geteilt","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Geteiltrechnen: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Geteiltrechnen: Rechne im Kopf.","tipp":"Zerlege in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4.","zufall":"kopf:geteilt","stufe":1,"anzahl":8,"liste":"85 : 5 = __ | 17\n48 : 2 = __ | 24\n72 : 3 = __ | 24\n64 : 4 = __ | 16\n26 : 2 = __ | 13\n28 : 2 = __ | 14\n125 : 5 = __ | 25\n84 : 4 = __ | 21"},{"typ":"rechnen","auftrag":"Mittel: Geteiltrechnen: Rechne im Kopf.","tipp":"Zerlege in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4.","zufall":"kopf:geteilt","stufe":2,"anzahl":8,"liste":"138 : 6 = __ | 23\n192 : 4 = __ | 48\n42 : 3 = __ | 14\n261 : 9 = __ | 29\n126 : 6 = __ | 21\n180 : 9 = __ | 20\n304 : 8 = __ | 38\n152 : 8 = __ | 19"},{"typ":"rechnen","auftrag":"Schwer: Geteiltrechnen: Rechne im Kopf.","tipp":"Zerlege in Teile, die du gut teilen kannst: 96 : 4 = 80 : 4 + 16 : 4.","zufall":"kopf:geteilt","stufe":3,"anzahl":8,"liste":"924 : 12 = __ | 77\n511 : 7 = __ | 73\n396 : 12 = __ | 33\n840 : 7 = __ | 120\n651 : 7 = __ | 93\n833 : 7 = __ | 119\n990 : 15 = __ | 66\n2625 : 25 = __ | 105"}]},
 {"id":"pub-mathe-kopf-mal","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Malrechnen: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Malrechnen: Zerlege die grössere Zahl.","tipp":"Zerlege die grössere Zahl: 6 · 24 = 6 · 20 + 6 · 4 = 120 + 24.","zufall":"kopf:mal","stufe":1,"anzahl":8,"liste":"4 · 18 = __ | 72\n3 · 16 = __ | 48\n3 · 15 = __ | 45\n3 · 19 = __ | 57\n4 · 17 = __ | 68\n3 · 12 = __ | 36\n2 · 25 = __ | 50\n5 · 20 = __ | 100"},{"typ":"rechnen","auftrag":"Mittel: Malrechnen: Zerlege die grössere Zahl.","tipp":"Zerlege die grössere Zahl: 6 · 24 = 6 · 20 + 6 · 4 = 120 + 24.","zufall":"kopf:mal","stufe":2,"anzahl":8,"liste":"8 · 84 = __ | 672\n7 · 99 = __ | 693\n4 · 82 = __ | 328\n8 · 49 = __ | 392\n4 · 68 = __ | 272\n4 · 67 = __ | 268\n8 · 13 = __ | 104\n8 · 15 = __ | 120"},{"typ":"rechnen","auftrag":"Schwer: Malrechnen: Zerlege die grössere Zahl.","tipp":"Zerlege die grössere Zahl: 6 · 24 = 6 · 20 + 6 · 4 = 120 + 24.","zufall":"kopf:mal","stufe":3,"anzahl":8,"liste":"58 · 25 = __ | 1450\n82 · 50 = __ | 4100\n125 · 4 = __ | 500\n60 · 25 = __ | 1500\n125 · 16 = __ | 2000\n25 · 34 = __ | 850\n38 · 50 = __ | 1900\n15 · 8 = __ | 120"}]},
 {"id":"pub-mathe-kopf-verdoppeln","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Verdoppeln und halbieren: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Verdopple oder halbiere.","tipp":"Halbiere Zehner und Einer einzeln: Die Hälfte von 84 = 40 + 2.","zufall":"kopf:verdoppeln","stufe":1,"anzahl":8,"liste":"Die Hälfte von 142 = __ | 71\nDie Hälfte von 134 = __ | 67\nDie Hälfte von 66 = __ | 33\nDas Doppelte von 83 = __ | 166\nDie Hälfte von 176 = __ | 88\nDie Hälfte von 198 = __ | 99\nDie Hälfte von 100 = __ | 50\nDie Hälfte von 186 = __ | 93"},{"typ":"rechnen","auftrag":"Mittel: Verdopple oder halbiere.","tipp":"Halbiere Zehner und Einer einzeln: Die Hälfte von 84 = 40 + 2.","zufall":"kopf:verdoppeln","stufe":2,"anzahl":8,"liste":"Das Doppelte von 535 = __ | 1070\nDie Hälfte von 1680 = __ | 840\nDie Hälfte von 800 = __ | 400\nDie Hälfte von 1510 = __ | 755\nDie Hälfte von 1040 = __ | 520\nDie Hälfte von 1660 = __ | 830\nDie Hälfte von 1350 = __ | 675\nDas Doppelte von 990 = __ | 1980"},{"typ":"rechnen","auftrag":"Schwer: Verdopple oder halbiere.","tipp":"Halbiere Zehner und Einer einzeln: Die Hälfte von 84 = 40 + 2.","zufall":"kopf:verdoppeln","stufe":3,"anzahl":8,"liste":"Die Hälfte von 140'200 = __ | 70100\nDas Doppelte von 3780 = __ | 7560\nDas Doppelte von 7350 = __ | 14700\nDas Doppelte von 69'200 = __ | 138400\nDas Doppelte von 7130 = __ | 14260\nDie Hälfte von 127'800 = __ | 63900\nDas Doppelte von 89'900 = __ | 179800\nDas Doppelte von 8120 = __ | 16240"}]},
 {"id":"pub-mathe-kopf-plusminus","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Plus und minus: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Plus und minus: Rechne im Kopf.","tipp":"Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8.","zufall":"kopf:plusminus","stufe":1,"anzahl":8,"liste":"130 − 43 = __ | 87\n83 − 50 = __ | 33\n66 − 48 = __ | 18\n23 + 23 = __ | 46\n79 + 76 = __ | 155\n20 + 37 = __ | 57\n76 + 86 = __ | 162\n107 − 22 = __ | 85"},{"typ":"rechnen","auftrag":"Mittel: Plus und minus: Rechne im Kopf.","tipp":"Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8.","zufall":"kopf:plusminus","stufe":2,"anzahl":8,"liste":"2300 + 2000 = __ | 4300\n5600 + 6100 = __ | 11700\n18'500 − 9800 = __ | 8700\n12'600 − 8000 = __ | 4600\n7700 + 1100 = __ | 8800\n14'300 − 8400 = __ | 5900\n5200 − 2500 = __ | 2700\n15'800 − 7400 = __ | 8400"},{"typ":"rechnen","auftrag":"Schwer: Plus und minus: Rechne im Kopf.","tipp":"Zerlege eine Zahl: 47 + 38 = 47 + 30 + 8.","zufall":"kopf:plusminus","stufe":3,"anzahl":8,"liste":"106'000 + 77'000 = __ | 183000\n517'000 + 62'000 = __ | 579000\n495'000 + 36'000 = __ | 531000\n588'000 − 69'000 = __ | 519000\n496'000 − 36'000 = __ | 460000\n652'000 + 51'000 = __ | 703000\n474'000 − 85'000 = __ | 389000\n686'000 − 66'000 = __ | 620000"}]},
 {"id":"pub-mathe-kopf-ergaenzen","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Ergänzen: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Ergänze.","tipp":"Ergänze in Schritten: bis zum nächsten Zehner, dann Hunderter, dann Tausender.","zufall":"kopf:ergaenzen","stufe":1,"anzahl":8,"liste":"900 + __ = 1000 | 100\n__ + 910 = 1000 | 90\n__ + 870 = 1000 | 130\n__ + 600 = 1000 | 400\n580 + __ = 1000 | 420\n__ + 255 = 1000 | 745\n970 + __ = 1000 | 30\n685 + __ = 1000 | 315"},{"typ":"rechnen","auftrag":"Mittel: Ergänze.","tipp":"Ergänze in Schritten: bis zum nächsten Zehner, dann Hunderter, dann Tausender.","zufall":"kopf:ergaenzen","stufe":2,"anzahl":8,"liste":"10'000 + __ = 100'000 | 90000\n50'000 + __ = 100'000 | 50000\n__ + 70'000 = 100'000 | 30000\n__ + 370 = 1000 | 630\n3500 + __ = 10'000 | 6500\n__ + 5000 = 100'000 | 95000\n__ + 250 = 1000 | 750\n__ + 45'000 = 100'000 | 55000"},{"typ":"rechnen","auftrag":"Schwer: Ergänze.","tipp":"Ergänze in Schritten: bis zum nächsten Zehner, dann Hunderter, dann Tausender.","zufall":"kopf:ergaenzen","stufe":3,"anzahl":8,"liste":"__ + 46'000 = 100'000 | 54000\n14'800 + __ = 100'000 | 85200\n5300 + __ = 100'000 | 94700\n__ + 5300 = 10'000 | 4700\n40'000 + __ = 100'000 | 60000\n__ + 180'000 = 1'000'000 | 820000\n__ + 746'000 = 1'000'000 | 254000\n1120 + __ = 10'000 | 8880"}]},
 {"id":"pub-mathe-kopf-stufenzahl","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Mal und geteilt durch 10, 100, 1000: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Mal und geteilt durch 10, 100 und 1000","tipp":"Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.","zufall":"kopf:stufenzahl","stufe":1,"anzahl":8,"liste":"6400 : 100 = __ | 64\n370 : 10 = __ | 37\n7400 : 100 = __ | 74\n620 : 10 = __ | 62\n930 : 10 = __ | 93\n33 · 100 = __ | 3300\n22 · 100 = __ | 2200\n110 : 10 = __ | 11"},{"typ":"rechnen","auftrag":"Mittel: Mal und geteilt durch 10, 100 und 1000","tipp":"Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.","zufall":"kopf:stufenzahl","stufe":2,"anzahl":8,"liste":"600 : 100 = __ | 6\n__ · 10 = 600 | 60\n__ : 1000 = 32 | 32000\n__ : 100 = 36 | 3600\n23 · 1000 = __ | 23000\n78'000 : 1000 = __ | 78\n90 · 10 = __ | 900\n12 · 1000 = __ | 12000"},{"typ":"rechnen","auftrag":"Schwer: Mal und geteilt durch 10, 100 und 1000","tipp":"Mal 10: Jede Ziffer rutscht eine Stelle nach links. Geteilt durch 10: eine Stelle nach rechts.","zufall":"kopf:stufenzahl","stufe":3,"anzahl":8,"liste":"600 · 10 = __ | 6000\n__ : 1000 = 631 | 631000\n__ · 100 = 50'500 | 505\n__ : 1000 = 215 | 215000\n__ · 1000 = 201'000 | 201\n51'000 : 1000 = __ | 51\n971'000 : 1000 = __ | 971\n__ : 10 = 145 | 1450"}]},
 {"id":"pub-mathe-kopf-zehner","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Zehnereinmaleins: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Zehnereinmaleins: Rechne im Kopf.","tipp":"Rechne ohne die Nullen und hänge sie am Schluss an: 70 · 8 → 7 · 8 = 56 → 560.","zufall":"kopf:zehner","stufe":1,"anzahl":8,"liste":"90 : 3 = __ | 30\n30 · 4 = __ | 120\n160 : 40 = __ | 4\n250 : 50 = __ | 5\n3 · 60 = __ | 180\n40 · 7 = __ | 280\n320 : 40 = __ | 8\n360 : 4 = __ | 90"},{"typ":"rechnen","auftrag":"Mittel: Zehnereinmaleins: Rechne im Kopf.","tipp":"Rechne ohne die Nullen und hänge sie am Schluss an: 70 · 8 → 7 · 8 = 56 → 560.","zufall":"kopf:zehner","stufe":2,"anzahl":8,"liste":"900 · 8 = __ | 7200\n600 · 3 = __ | 1800\n70 · 30 = __ | 2100\n630 : 9 = __ | 70\n2000 : 50 = __ | 40\n280 : 4 = __ | 70\n2000 : 40 = __ | 50\n90 · 2 = __ | 180"},{"typ":"rechnen","auftrag":"Schwer: Zehnereinmaleins: Rechne im Kopf.","tipp":"Rechne ohne die Nullen und hänge sie am Schluss an: 70 · 8 → 7 · 8 = 56 → 560.","zufall":"kopf:zehner","stufe":3,"anzahl":8,"liste":"40 · 300 = __ | 12000\n200 · 4 = __ | 800\n8000 : 20 = __ | 400\n80 · 70 = __ | 5600\n4200 : 7 = __ | 600\n500 · 30 = __ | 15000\n60 · 200 = __ | 12000\n1800 : 90 = __ | 20"}]},
 {"id":"pub-mathe-kopf-einmaleins","test":true,"name":"Kopfrechnen","fach":"Mathematik","stufe":"5. Klasse","thema":"Einmaleins: von leicht bis schwer","tasks":[{"typ":"rechnen","auftrag":"Leicht: Einmaleins: Rechne so schnell du kannst.","tipp":"Weisst du es nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.","zufall":"kopf:einmaleins","stufe":1,"anzahl":8,"liste":"36 : 4 = __ | 9\n54 : 9 = __ | 6\n48 : 6 = __ | 8\n42 : 6 = __ | 7\n5 · 5 = __ | 25\n8 : 2 = __ | 4\n7 · 9 = __ | 63\n9 · 6 = __ | 54"},{"typ":"rechnen","auftrag":"Mittel: Einmaleins: Rechne so schnell du kannst.","tipp":"Weisst du es nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.","zufall":"kopf:einmaleins","stufe":2,"anzahl":8,"liste":"63 : 7 = __ | 9\n60 : 6 = __ | 10\n3 · 5 = __ | 15\n24 : 8 = __ | 3\n48 : 4 = __ | 12\n77 : 7 = __ | 11\n7 · 10 = __ | 70\n80 : 8 = __ | 10"},{"typ":"rechnen","auftrag":"Schwer: Einmaleins: Rechne so schnell du kannst.","tipp":"Weisst du es nicht sofort, nimm eine Nachbaraufgabe: 7 · 8 ist 8 mehr als 6 · 8.","zufall":"kopf:einmaleins","stufe":3,"anzahl":8,"liste":"4 · 7 = __ | 28\n49 : 7 = __ | 7\n42 : 7 = __ | 6\n18 : 3 = __ | 6\n90 : 9 = __ | 10\n6 · 10 = __ | 60\n80 : 8 = __ | 10\n33 : 3 = __ | 11"}]}
];
