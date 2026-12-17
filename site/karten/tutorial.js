/* Tutorials im Übemodus (Pipo 17.12.2026: «beim Lehrer ein Tutorial für komplette Anfänger, für Fortgeschrittene und Profis»,
   «ich komme bei deinen Erklärungen nicht draus»). Anfänger: ganz kurze Sätze, eine Sache pro Schritt.
   Schritt: { t: Text, karten?: [ids], szene?: {...} }  Frage: { frage, antworten: [{ t, ok }] | karten: [{ id, ok }], warum }  */

export const STUFEN = [
  { id: "anf", name: "Anfänger", icon: "spross", text: "Du hast noch nie gespielt? Hier lernst du alles von Anfang an, ganz langsam." },
  { id: "fort", name: "Fortgeschrittene", icon: "schwerter", text: "Du kennst die Grundregeln. Jetzt lernst du Schlüsselwörter, die Kette und Tricks im Kampf." },
  { id: "profi", name: "Profis", icon: "pokal", text: "Für Kenner: Priorität, Kartenvorteil, Tempo und Rechnen im Kampf." }
];

export const LEKTIONEN = {
  anf: [
    { id: "a1", titel: "Worum geht es?", schritte: [
      { t: "Du spielst gegen einen Gegner." },
      { t: "Ihr habt beide 20 Lebenspunkte.", szene: { leben: [20, 20] } },
      { t: "Du gewinnst, wenn dein Gegner 0 Lebenspunkte hat.", szene: { leben: [20, 0] } },
      { t: "Dafür rufst du Wesen. Wesen kämpfen für dich.", karten: ["lavakroete", "esseneule"] },
      { frage: "Wann gewinnst du?", antworten: [{ t: "Wenn mein Gegner 0 Lebenspunkte hat", ok: true }, { t: "Wenn ich alle meine Karten gespielt habe" }, { t: "Wenn ich 20 Karten habe" }],
        warum: "Richtig ist: Wenn dein Gegner 0 Lebenspunkte hat." }
    ] },
    { id: "a2", titel: "Quellen geben Kraft", schritte: [
      { t: "Jede Karte kostet etwas. Das nennen wir Kraft." },
      { t: "Was eine Karte kostet, steht oben rechts. Diese Maus kostet 1 Glut-Kraft.", karten: ["funkenmaus"] },
      { t: "Kraft bekommst du von Quellen. Das sind die fünf Grund-Quellen.", karten: ["vulkan", "bergsee", "wald", "alpweide", "moor"] },
      { t: "Jede Quelle gibt 1 Kraft pro Zug." },
      { t: "In jedem Zug darfst du 1 Quelle hinlegen. Nur eine!" },
      { t: "So hast du jeden Zug mehr Kraft. Darum kannst du später teurere Karten spielen." },
      { t: "Du musst nicht selbst rechnen. Das Spiel zahlt mit deinen Quellen für dich." },
      { frage: "Darfst du in einem Zug 2 Quellen hinlegen?", antworten: [{ t: "Nein, nur 1 pro Zug", ok: true }, { t: "Ja, so viele ich will" }, { t: "Ja, aber nur am Anfang" }],
        warum: "Pro Zug darfst du genau 1 Quelle hinlegen." },
      { frage: "Du hast 3 Vulkane. Welche Karte kannst du bezahlen?", karten: [{ id: "lavakroete", ok: true }, { id: "kraterdrache" }, { id: "ascheriese" }],
        warum: "Die Lavakröte kostet 3. Die anderen kosten mehr als 3." }
    ] },
    { id: "a3", titel: "Wesen", schritte: [
      { t: "Wesen bleiben auf dem Tisch liegen, bis sie besiegt werden.", karten: ["lavakroete"] },
      { t: "Unten rechts stehen zwei Zahlen. Bei der Lavakröte steht 3/3." },
      { t: "Die erste Zahl ist die Kraft. So viel Schaden macht das Wesen." },
      { t: "Die zweite Zahl ist die Ausdauer. So viel Schaden hält das Wesen aus." },
      { t: "Ein neues Wesen ist zuerst müde. Es darf erst im nächsten Zug angreifen." },
      { frage: "Ein Wesen hat 4/2. Wie viel Schaden macht es?", antworten: [{ t: "4", ok: true }, { t: "2" }, { t: "6" }],
        warum: "Die erste Zahl ist die Kraft. Das Wesen macht 4 Schaden." },
      { frage: "Du hast gerade ein Wesen gespielt. Darf es sofort angreifen?", antworten: [{ t: "Nein, erst im nächsten Zug", ok: true }, { t: "Ja, sofort" }],
        warum: "Neue Wesen sind zuerst müde. Nur Wesen mit «Flink» dürfen sofort angreifen." }
    ] },
    { id: "a4", titel: "Angreifen", schritte: [
      { t: "In deinem Zug darfst du mit deinen Wesen angreifen." },
      { t: "Ein Wesen, das angreift, wird dunkel und bekommt einen kleinen Pfeil. Das nennen wir «getappt»." },
      { t: "Wenn der Gegner nicht blockt, verliert er Lebenspunkte. So viele, wie dein Wesen Kraft hat.", szene: { du: ["lavakroete"], pfeil: "3 Schaden", leben: [20, 17] } },
      { frage: "Deine Lavakröte (3/3) greift an. Niemand blockt. Der Gegner hatte 20. Wie viele hat er jetzt?", antworten: [{ t: "17", ok: true }, { t: "20" }, { t: "14" }],
        warum: "20 minus 3 ist 17." }
    ] },
    { id: "a5", titel: "Blocken", schritte: [
      { t: "Wenn du angegriffen wirst, darfst du blocken." },
      { t: "Blocken heisst: Du stellst eines deiner Wesen in den Weg." },
      { t: "Dann kämpfen die zwei Wesen. Du selbst verlierst keine Lebenspunkte." },
      { t: "Beide Wesen machen einander Schaden, gleichzeitig." },
      { t: "Ist der Schaden gleich gross wie die Ausdauer oder grösser, wird das Wesen besiegt.", szene: { gegner: ["lavakroete"], du: ["bachotter"], pfeil: "Kampf" } },
      { t: "Hier: Die Kröte (3/3) macht 3 Schaden. Der Otter (1/1) hält nur 1 aus. Der Otter wird besiegt. Die Kröte bekommt nur 1 Schaden und überlebt.", szene: { gegner: ["lavakroete"], du: ["bachotter"], pfeil: "Kampf" } },
      { frage: "Dein Wesen 2/2 blockt ein Wesen 3/3. Was passiert?", antworten: [{ t: "Mein Wesen wird besiegt, das andere nicht", ok: true }, { t: "Beide werden besiegt" }, { t: "Nichts passiert" }],
        warum: "3 Schaden ist mehr als deine 2 Ausdauer. Dein Wesen macht nur 2 Schaden, das reicht nicht für 3 Ausdauer." },
      { frage: "Du blockst mit einem Wesen. Verlierst du dann Lebenspunkte?", antworten: [{ t: "Nein", ok: true }, { t: "Ja, trotzdem" }],
        warum: "Wenn du blockst, trifft der Schaden das Wesen und nicht dich." }
    ] },
    { id: "a6", titel: "Zauber", schritte: [
      { t: "Zauber spielst du nur einmal. Danach kommen sie auf den Ablagestapel." },
      { t: "Rituale darfst du nur in deinem eigenen Zug spielen.", karten: ["aschenregen"] },
      { t: "Spontanzauber darfst du immer spielen, sogar im Zug des Gegners.", karten: ["funkenschlag"] },
      { frage: "Welche Karte darfst du im Zug des Gegners spielen?", karten: [{ id: "funkenschlag", ok: true }, { id: "aschenregen" }, { id: "lavakroete" }],
        warum: "Nur Spontanzauber gehen im Zug des Gegners. Funkenschlag ist ein Spontanzauber." }
    ] },
    { id: "a7", titel: "Ein ganzer Zug", schritte: [
      { t: "1. Deine Karten drehen sich wieder gerade." },
      { t: "2. Du ziehst 1 Karte." },
      { t: "3. Du legst 1 Quelle und spielst Karten." },
      { t: "4. Du greifst an, wenn du willst." },
      { t: "5. Du darfst danach nochmals Karten spielen." },
      { t: "6. Dann ist der Gegner dran." },
      { t: "Wenn du fertig bist, drückst du auf «Weiter»." },
      { frage: "Was passiert am Anfang von deinem Zug?", antworten: [{ t: "Ich ziehe 1 Karte", ok: true }, { t: "Ich greife an" }, { t: "Der Gegner zieht 1 Karte" }],
        warum: "Am Anfang drehen sich deine Karten gerade, und du ziehst 1 Karte." },
      { t: "Super! Du kennst jetzt die Grundregeln. Probier es in einer Übungspartie aus. Der Lehrer hilft dir dabei.", partie: true }
    ] }
  ],

  fort: [
    { id: "f1", titel: "Fliegen, Netz und Verteidiger", schritte: [
      { t: "Schlüsselwörter sind kurze Regeln auf einer Karte. Sie stehen fett über dem Text." },
      { t: "Fliegen: Dieses Wesen kann nur von Wesen mit Fliegen oder Netz geblockt werden.", karten: ["esseneule"] },
      { t: "Netz: Dieses Wesen kann fliegende Wesen blocken.", karten: ["netzspinne"] },
      { t: "Verteidiger: Dieses Wesen kann nicht angreifen. Es ist aber ein guter Blocker.", karten: ["schlackenmauer"] },
      { frage: "Die Esseneule (Fliegen) greift dich an. Welches deiner Wesen kann sie blocken?", karten: [{ id: "netzspinne", ok: true }, { id: "lavakroete" }, { id: "schlackenmauer" }],
        warum: "Fliegende Wesen kann man nur mit Fliegen oder Netz blocken. Die Netzspinne hat Netz." }
    ] },
    { id: "f2", titel: "Flink, Wächter und Erstschlag", schritte: [
      { t: "Flink: Das Wesen darf sofort angreifen. Es muss nicht eine Runde warten.", karten: ["funkenmaus"] },
      { t: "Wächter: Das Wesen dreht sich beim Angreifen nicht. Darum kann es im Zug des Gegners trotzdem blocken.", karten: ["grosserelch"] },
      { t: "Erstschlag: Das Wesen macht seinen Schaden zuerst. Ist der Gegner danach besiegt, schlägt er nicht mehr zurück.", karten: ["glockentraeger"] },
      { frage: "Dein Wesen 2/2 mit Erstschlag blockt ein Wesen 2/1. Was passiert?", antworten: [{ t: "Nur das angreifende Wesen wird besiegt", ok: true }, { t: "Beide werden besiegt" }, { t: "Nur mein Wesen wird besiegt" }],
        warum: "Dein Wesen trifft zuerst mit 2 Schaden. Das reicht für 1 Ausdauer. Das andere Wesen ist weg, bevor es zuschlagen kann." }
    ] },
    { id: "f3", titel: "Durchbruch, Lebensdurst und Giftzahn", schritte: [
      { t: "Durchbruch: Schaden, der beim Blocker übrig bleibt, trifft trotzdem den Spieler.", karten: ["vulkanbock"] },
      { t: "Beispiel: Ein 4/3 mit Durchbruch wird von einem 1/1 geblockt. 1 Schaden reicht für den Blocker. 3 Schaden gehen an den Spieler." },
      { t: "Lebensdurst: Der Schaden, den das Wesen macht, gibt dir gleich viele Lebenspunkte.", karten: ["saentiswaechterin"] },
      { t: "Giftzahn: Schon 1 Schaden von diesem Wesen besiegt jedes Wesen.", karten: ["nachtkauz"] },
      { frage: "Ein 5/5 mit Durchbruch wird von einem 2/2 geblockt. Wie viel Schaden bekommt der Spieler?", antworten: [{ t: "3", ok: true }, { t: "0" }, { t: "5" }],
        warum: "2 Schaden braucht der Blocker. 5 minus 2 sind 3, die gehen an den Spieler." },
      { frage: "Ein 1/1 mit Giftzahn blockt ein Wesen 6/6. Was passiert mit dem 6/6?", antworten: [{ t: "Es wird besiegt", ok: true }, { t: "Es überlebt" }],
        warum: "Mit Giftzahn ist jeder Schaden tödlich." }
    ] },
    { id: "f4", titel: "Die Kette", schritte: [
      { t: "Spielt jemand einen Zauber, wirkt er nicht sofort. Er kommt zuerst auf die Kette." },
      { t: "Dann darf der andere Spieler antworten, zum Beispiel mit einem Spontanzauber." },
      { t: "Die Antwort liegt oben auf der Kette. Sie wirkt zuerst." },
      { t: "Erst wenn beide Spieler nacheinander «Weiter» drücken, wirkt das oberste Teil der Kette." },
      { t: "Beispiel: Der Gegner wirkt Funkenschlag auf dein Wesen. Du antwortest mit Riesenwuchs (+3/+3). Riesenwuchs wirkt zuerst. Dein Wesen ist stärker und überlebt den Funkenschlag.", karten: ["funkenschlag", "riesenwuchs"] },
      { frage: "Zwei Zauber liegen auf der Kette. Welcher wirkt zuerst?", antworten: [{ t: "Der, der zuletzt gespielt wurde", ok: true }, { t: "Der, der zuerst gespielt wurde" }, { t: "Beide gleichzeitig" }],
        warum: "Die Kette löst sich von oben nach unten auf. Was zuletzt kam, wirkt zuerst." }
    ] },
    { id: "f5", titel: "Tricks im Kampf", schritte: [
      { t: "Spontanzauber kannst du mitten im Kampf spielen." },
      { t: "Der beste Moment ist oft: nachdem der Gegner seine Blocker gewählt hat." },
      { t: "Dann kann er seinen Plan nicht mehr ändern." },
      { t: "Beispiel: Dein 2/2 wird von einem 3/3 geblockt. Du spielst Heller Segen (+2/+2). Jetzt ist dein Wesen 4/4 und gewinnt den Kampf.", karten: ["hellersegen"] },
      { frage: "Wann ist ein Stärke-Zauber im Kampf am besten?", antworten: [{ t: "Nachdem die Blocker gewählt sind", ok: true }, { t: "Bevor ich angreife" }, { t: "Am Ende meines Zuges" }],
        warum: "Nach dem Blocken kann der Gegner nicht mehr reagieren, indem er anders blockt." }
    ] },
    { id: "f6", titel: "Fähigkeiten lesen", schritte: [
      { t: "«Wenn … ins Spiel kommt»: Das passiert einmal, sobald die Karte auf den Tisch kommt.", karten: ["schmiedegeselle"] },
      { t: "«Immer wenn»: Das passiert jedes Mal wieder, wenn es geschieht.", karten: ["funkenschmied"] },
      { t: "Steht ein Preis und ein Doppelpunkt vor dem Text, kannst du die Fähigkeit selbst nutzen. Du zahlst den Preis jedes Mal.", karten: ["feuersalamander"] },
      { t: "Das Zeichen mit dem Pfeil heisst «tappen». Die Karte wird dabei dunkel und bekommt einen kleinen Pfeil." },
      { frage: "«Wenn dieses Wesen ins Spiel kommt, ziehe eine Karte.» Wie oft ziehst du?", antworten: [{ t: "Einmal", ok: true }, { t: "Jeden Zug" }, { t: "Jedes Mal, wenn es angreift" }],
        warum: "«Wenn … ins Spiel kommt» passiert nur einmal." }
    ] },
    { id: "f7", titel: "Starthand und Deckbau", schritte: [
      { t: "Am Anfang ziehst du 7 Karten. Gut sind 2 bis 5 Quellen darin." },
      { t: "Hast du zu wenige oder zu viele Quellen, nimm einen Mulligan. Du bekommst 7 neue Karten, musst dann aber 1 Karte unter dein Deck legen." },
      { t: "Ein Deck hat mindestens 60 Karten. Von jeder Karte höchstens 4 gleiche, ausser Grund-Quellen." },
      { t: "Etwa 24 Quellen und 36 andere Karten sind gut." },
      { t: "Nimm am besten 2 Reiche. Mit mehr Reichen fehlt dir oft die richtige Kraft." },
      { t: "Nimm viele günstige Karten und nur wenige teure." },
      { frage: "Deine Starthand hat keine einzige Quelle. Was machst du?", antworten: [{ t: "Mulligan nehmen", ok: true }, { t: "Behalten" }],
        warum: "Ohne Quellen kannst du keine Karte bezahlen." },
      { frage: "Wie viele Quellen gehören etwa in ein Deck mit 60 Karten?", antworten: [{ t: "24", ok: true }, { t: "10" }, { t: "40" }],
        warum: "Mit etwa 24 Quellen hast du meistens genug Kraft, aber nicht zu viel." },
      { t: "Stark! Probier die Tricks jetzt in einer Übungspartie aus.", partie: true }
    ] }
  ],

  profi: [
    { id: "p1", titel: "Priorität genau verstehen", schritte: [
      { t: "Wer am Zug ist, bekommt in jedem Schritt zuerst die Priorität." },
      { t: "Ein Schritt endet erst, wenn die Kette leer ist und beide nacheinander passen." },
      { t: "Wirkt jemand etwas, bekommen beide wieder die Priorität. Es wird also neu gepasst." },
      { t: "Spontanzauber spielst du am besten am Ende des gegnerischen Zuges (Endschritt). So hast du in deinem Zug wieder alle Quellen frei." },
      { frage: "Der Gegner hat einen Zauber gewirkt. Du passt. Was passiert?", antworten: [{ t: "Der Zauber wirkt, dann bekommen beide wieder Priorität", ok: true }, { t: "Der Schritt ist sofort vorbei" }, { t: "Der Zauber wird abgebrochen" }],
        warum: "Wenn beide passen, wirkt das oberste Teil der Kette. Danach geht die Priorität wieder an den Spieler am Zug." }
    ] },
    { id: "p2", titel: "Kartenvorteil", schritte: [
      { t: "Wer mehr nützliche Karten hat, gewinnt lange Partien meistens." },
      { t: "Eine Karte, die zwei gegnerische Karten erledigt, ist ein «Zwei-für-eins». Das ist sehr stark." },
      { t: "Karten, die dich eine Karte ziehen lassen, geben dir Vorteil, auch wenn sie klein wirken." },
      { t: "Ein Stärke-Zauber auf ein Wesen ist riskant: Wird das Wesen entfernt, verlierst du zwei Karten." },
      { frage: "Welcher Tausch ist für dich am besten?", antworten: [{ t: "Ein Zauber von mir besiegt 2 Wesen des Gegners", ok: true }, { t: "Mein Wesen und das Wesen des Gegners werden beide besiegt" }, { t: "Ich spiele 2 Zauber auf 1 Wesen des Gegners" }],
        warum: "Du gibst 1 Karte aus, der Gegner verliert 2. Das ist Kartenvorteil." }
    ] },
    { id: "p3", titel: "Tempo und Kraftkurve", schritte: [
      { t: "Nutze in jedem Zug möglichst alle Kraft. Ungenutzte Kraft ist verloren." },
      { t: "Ein gutes Deck hat Karten für jede Stufe: 1, 2, 3, 4 Kraft und ein paar teure." },
      { t: "Früh viele kleine Wesen zu spielen, setzt den Gegner unter Druck. Das nennt man Tempo." },
      { frage: "Du hast 4 Kraft. Auf der Hand: zwei Wesen für je 2 und eines für 3. Was ist am stärksten?", antworten: [{ t: "Beide Wesen für 2 spielen", ok: true }, { t: "Das Wesen für 3 spielen" }, { t: "Nichts spielen und sparen" }],
        warum: "Mit beiden 2ern nutzt du alle 4 Kraft. Beim 3er bleibt 1 Kraft ungenutzt." }
    ] },
    { id: "p4", titel: "Rechnen im Kampf", schritte: [
      { t: "Vor jedem Angriff rechnest du: Was passiert, wenn der Gegner am besten blockt?" },
      { t: "Der Gegner blockt fast immer dein stärkstes Wesen. Zähle nur, was dann noch durchkommt." },
      { t: "Denk auch an seinen nächsten Zug: Wen hast du dann noch zum Blocken?" },
      { frage: "Der Gegner hat 5 Lebenspunkte und einen Blocker 2/2. Du greifst mit 3/3, 2/2 und 1/1 an. Gewinnst du sicher?", antworten: [{ t: "Nein", ok: true }, { t: "Ja" }],
        warum: "Er blockt das 3/3. Dann kommen nur 2 + 1 = 3 Schaden durch. 5 minus 3 sind 2, er lebt noch." },
      { frage: "Der Gegner hat 4 Lebenspunkte und keinen ungetappten Blocker. Du hast 2/2 und 2/1, beide können angreifen. Gewinnst du?", antworten: [{ t: "Ja, wenn er keinen Trick hat", ok: true }, { t: "Nein, nie" }],
        warum: "2 + 2 sind 4 Schaden. Nur ein Spontanzauber könnte dich noch stoppen." }
    ] },
    { id: "p5", titel: "Lebenspunkte als Werkzeug", schritte: [
      { t: "Lebenspunkte sind wichtig, aber nur der letzte Lebenspunkt zählt wirklich." },
      { t: "Am Anfang ist es oft besser, Schaden zu nehmen, statt ein gutes Wesen beim Blocken zu verlieren." },
      { t: "Wenn du wenig Leben hast, musst du vorsichtig sein und mehr blocken." },
      { frage: "Du hast 18 Lebenspunkte. Ein 2/2 greift an. Dein einziges Wesen ist ein 1/1, das du später brauchst. Was ist meistens klug?", antworten: [{ t: "Nicht blocken und 2 Schaden nehmen", ok: true }, { t: "Blocken, mein 1/1 wird besiegt" }],
        warum: "2 Lebenspunkte sind bei 18 nicht schlimm. Dein Wesen ist mehr wert." }
    ] },
    { id: "p6", titel: "Den Gegner lesen", schritte: [
      { t: "Lässt der Gegner Quellen ungetappt, hat er vielleicht einen Spontanzauber auf der Hand." },
      { t: "Zwei freie Flut-Quellen können zum Beispiel heissen: Er kann deinen Zauber neutralisieren." },
      { t: "Schau in die Ablage. Dort siehst du, welche Karten schon gespielt wurden." },
      { t: "Du kannst auch selbst Quellen offen lassen. Dann muss der Gegner vorsichtig sein, auch wenn du nichts hast." },
      { frage: "Der Gegner greift mit einem kleinen Wesen in dein grosses Wesen und lässt 3 Quellen frei. Was vermutest du?", antworten: [{ t: "Er hat einen Trick für den Kampf", ok: true }, { t: "Er hat einen Fehler gemacht" }, { t: "Er will verlieren" }],
        warum: "Wer so angreift und Kraft frei lässt, hat oft einen Spontanzauber bereit." },
      { t: "Du bist jetzt ein Profi! Zeig es in einer Partie gegen den Bot.", partie: true }
    ] }
  ]
};
