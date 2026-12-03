/* Veröffentlichte Übungsprüfungen (Pipo 1.12.): für alle frei zugänglich (ohne Passwort).
   Aufbau einer Aufgabe: { typ, auftrag?, punkte?, tipp?, ...Felder des Typs } (siehe pruefung-aufgaben.js).
   stufe: "5. Klasse" zeigt die Klassenstufe als Etikett, sterne: 1–3 die Schwierigkeit. offline: true blendet eine Übungsprüfung aus, ohne sie zu löschen.
   test: true = Pipo testet zuerst: im Klassenzimmer sichtbar (Etikett «Test»), im Schülerbereich nur über den direkten Link /schueler/#test-<id>, zählt nicht für «Ø aller».
   Neue Prüfung: eindeutige id. Pipo schickt ein Foto oder Dokument, daraus wird hier eine Prüfung. */
"use strict";
window.PRUEFUNGEN_OEFFENTLICH = [
 {
  id: "pub-mathe-division-1",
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
     tipp: "schön → schöner → am schönsten. Die Dopplung bleibt: dünn → am dünnsten.",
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
  id: "pub-mathe-multiplikation-1",
  test: true, /* Pipo 3.12.: zuerst selber testen, dann für die Kinder freigeben */
  stufe: "5. Klasse",
  sterne: 2,
  name: "Schriftliche Multiplikation",
  fach: "Mathematik",
  thema: "Mehrstellige Zahlen mal ein- und zweistellige Zahlen",
  tasks: [
   { typ: "multiplikation", a: "437", b: "6", tipp: "Beginne ganz rechts: 6 · 7. Den Zehner merkst du dir und zählst ihn beim nächsten Schritt dazu." },
   { typ: "multiplikation", a: "1285", b: "4" },
   { typ: "multiplikation", a: "2908", b: "7", tipp: "Bei der 0 rechnest du 7 · 0 = 0 und zählst nur den gemerkten Übertrag dazu." },
   { typ: "multiplikation", a: "346", b: "23", tipp: "Rechne zuerst 346 · 2 (Zehner, eine Stelle nach links verschoben), dann 346 · 3. Am Schluss zählst du beide Zeilen zusammen." },
   { typ: "multiplikation", a: "518", b: "47" },
   { typ: "multiplikation", a: "1206", b: "35" },
   { typ: "rechnen", auftrag: "Rechne im Kopf.", tipp: "40 · 30: Rechne 4 · 3 und hänge die beiden Nullen an.",
     liste: "40 · 30\n600 · 8\n25 · 4\n120 · 5\n7 · __ = 4200\n__ · 9 = 360" },
   { typ: "auswahl", auftrag: "Überschlagen: Was passt am besten?", tipp: "Runde die Zahlen, bis du gut im Kopf rechnen kannst.",
     fragen: "Welcher Überschlag passt zu 489 · 21?\n* 500 · 20\n- 400 · 20\n- 500 · 30\n\nUngefähr wie viel gibt 3112 · 9?\n* etwa 27 000\n- etwa 2 700\n- etwa 270 000\n\nUngefähr wie viel gibt 198 · 52?\n* etwa 10 000\n- etwa 1 000\n- etwa 100 000" },
   { typ: "eingabe", auftrag: "Rechne auf einem Blatt und schreibe nur das Ergebnis (die Zahl) hin.",
     fragen: "Ein Bus hat 52 Plätze. Wie viele Plätze haben 14 Busse? = 728\nEine Packung hat 24 Farbstifte. Die Schule kauft 36 Packungen. Wie viele Farbstifte sind das? = 864\nEin Eintritt kostet 18 Franken. 125 Kinder gehen in den Zoo. Wie viele Franken kostet das? = 2250 | 2'250\nEin Apfelbaum trägt 312 Äpfel. Im Garten stehen 8 Bäume. Wie viele Äpfel sind das? = 2496 | 2'496" }
  ]
 },
 {
  id: "pub-deutsch-zeitformen-1",
  test: true, /* Pipo 3.12.: zuerst selber testen, dann für die Kinder freigeben */
  name: "Zeitformen",
  fach: "Deutsch",
  stufe: "5. Klasse",
  sterne: 2,
  thema: "Präsens, Präteritum, Perfekt und Futur: Verben selber schreiben",
  tasks: [
   { typ: "eingabe", auftrag: "Schreibe das Verb im Präteritum.",
     tipp: "Das Präteritum ist die Erzählform der Vergangenheit: er spielt → er spielte, er geht → er ging.",
     fragen: "spielen: er … = spielte\nlachen: sie … = lachte\ngehen: er … = ging\nsingen: sie … = sang\nkommen: es … = kam\nschreiben: er … = schrieb\nlaufen: sie … = lief\nessen: er … = ass | aß\ntrinken: wir … = tranken\nsehen: ihr … = saht" },
   { typ: "eingabe", auftrag: "Schreibe das Verb im Perfekt. Vergiss «hat» oder «ist» nicht.",
     tipp: "Das Perfekt hat zwei Teile: hat gespielt, ist gegangen. Bei Bewegung von einem Ort zum andern brauchst du meistens «ist».",
     fragen: "spielen: er … = hat gespielt\ngehen: sie … = ist gegangen\nschreiben: er … = hat geschrieben\nfahren: sie … = ist gefahren\nbringen: es … = hat gebracht\nfallen: er … = ist gefallen\ndenken: sie … = hat gedacht\nspringen: er … = ist gesprungen" },
   { typ: "lueckentext", auftrag: "Im Wald: Setze die Verben im Präteritum ein. Das Verb in Klammern hilft dir.", bausteine: false,
     text: "Gestern [ging] (gehen) Tim mit seinem Hund in den Wald. Plötzlich [sah] (sehen) er ein Reh. Der Hund [bellte] (bellen) laut, und das Reh [rannte] (rennen) davon. Tim [lachte] (lachen) und [rief] (rufen) den Hund zurück. Am Abend [erzählte] (erzählen) er alles seiner Schwester." },
   { typ: "sortieren", auftrag: "In welcher Zeitform steht der Satz?",
     tipp: "Präsens = jetzt, Präteritum = ein Verbteil in der Vergangenheit, Perfekt = hat/ist + Partizip, Futur = wird + Grundform.",
     gruppen: "Präsens, Präteritum, Perfekt, Futur",
     woerter: "Lena liest ein Buch. = Präsens\nDer Ball rollt weg. = Präsens\nWir backten Kekse. = Präteritum\nEr fand den Schlüssel. = Präteritum\nIch habe gewonnen. = Perfekt\nSie sind gerannt. = Perfekt\nMorgen wird es schneien. = Futur\nIhr werdet staunen. = Futur" },
   { typ: "eingabe", auftrag: "Schreibe den Satz im Perfekt.",
     fragen: "Ich male ein Bild. = Ich habe ein Bild gemalt.\nWir fahren nach Bern. = Wir sind nach Bern gefahren.\nDu findest den Schlüssel. = Du hast den Schlüssel gefunden.\nDie Kinder spielen im Schnee. = Die Kinder haben im Schnee gespielt." },
   { typ: "eingabe", auftrag: "Schreibe den Satz im Futur.", tipp: "Futur = werden + Grundform am Schluss: Ich werde lernen.",
     fragen: "Ich lerne. = Ich werde lernen.\nEr kommt morgen. = Er wird morgen kommen.\nWir spielen Fussball. = Wir werden Fussball spielen." },
   { typ: "richtigfalsch", auftrag: "Richtig oder falsch?",
     aussagen: "R: «Ich ging» steht im Präteritum.\nF: Das Perfekt besteht nur aus einem Verbteil.\nR: Für das Perfekt braucht es «haben» oder «sein».\nF: «Er wird kommen» steht im Präsens.\nR: «Wir sind gerannt» steht im Perfekt.\nF: Das Präteritum von «bringen» heisst «bringte»." }
  ]
 }
];
