/* Veröffentlichte Übungsprüfungen (Pipo 1.12.): sichtbar für alle, die sich mit Benutzer und Passwort freischalten
   (zugang.js). fuer: ["5a"] beschränkt eine Prüfung auf bestimmte Benutzer, ohne fuer sehen sie alle freigeschalteten.
   Aufbau einer Aufgabe: { typ, auftrag?, punkte?, tipp?, ...Felder des Typs } (siehe pruefung-aufgaben.js).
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
   { typ: "division", a: "935", b: "6", tipp: "Was am Schluss übrig bleibt, ist der Rest (R)." },
   { typ: "division", a: "714", b: "7", tipp: "Passt die 7 nicht in die Zahl, schreibst du eine 0 ins Ergebnis und holst die nächste Ziffer herunter." },
   { typ: "rechnen", auftrag: "Rechne im Kopf.", liste: "56 : 7\n81 : 9\n64 : 8\n120 : 4\n__ : 6 = 9" }
  ]
 },
 {
  id: "pub-deutsch-nomen-1",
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
 }
];
