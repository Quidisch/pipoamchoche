/* Veröffentlichte Übungsprüfungen (Pipo 1.12.): für alle frei zugänglich (ohne Passwort).
   Aufbau einer Aufgabe: { typ, auftrag?, punkte?, tipp?, ...Felder des Typs } (siehe pruefung-aufgaben.js).
   stufe: "5. Klasse" zeigt die Klassenstufe als Etikett. offline: true blendet eine Übungsprüfung aus, ohne sie zu löschen.
   Neue Prüfung: eindeutige id. Pipo schickt ein Foto oder Dokument, daraus wird hier eine Prüfung. */
"use strict";
window.PRUEFUNGEN_OEFFENTLICH = [
 {
  id: "pub-mathe-division-1",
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
   { typ: "paare", auftrag: "L'origine des jours de la semaine: Was bedeutet der Name?",
     tipp: "Die Namen kommen aus dem Lateinischen, zum Beispiel «Lunae dies» für lundi.",
     paare: "lundi = Tag des Mondes\nmardi = Tag des Mars\nmercredi = Tag des Merkur\njeudi = Tag des Jupiter\nvendredi = Tag der Venus\nsamedi = Tag des Sabbat\ndimanche = Tag des Herrn" },
   { typ: "auswahl", auftrag: "L'origine des jours de la semaine: Wähle die richtige Antwort.",
     fragen: "Aus welcher Sprache kommen die französischen Namen der Wochentage?\n* Latein\n- Englisch\n- Griechisch\n\nMars war bei den Römern der Gott …\n* des Krieges\n- der Aussaat\n- der Liebe\n\nWelcher Gott war für Blitz und Donner zuständig?\n* Jupiter\n- Merkur\n- Saturn\n\nVenus war die Göttin …\n* der Liebe und Schönheit\n- des Krieges\n- der Reisenden\n\nMerkur war der Gott …\n* der Diebe, des Handels und der Reisenden\n- der Aussaat\n- von Blitz und Donner" },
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
 }
];
