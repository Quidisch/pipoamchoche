/* Biber-Sprung (Pipo 7.12.): Lückenwörter für das Spiel im Schülerbereich.
   Schreibweise "Vorne|Lücke|Hinten": Die Kinder tippen nur die Lücke. Richtig ist jede Eingabe, die genau das Wort ergibt
   (Gross/Klein egal). Die Lücke ist immer gleich breit, damit ihre Länge nichts verrät.
   Regeln (Pipo): Schweizer Schreibweise (ss, kein ß). Jede andere Füllung der Lücke darf KEIN echtes Wort ergeben
   (darum fehlen z. B. Uhr/Ur, Kamm/kam, Kälte/Kelte, heute/Häute, Herz/Hertz, Hase/hasse, Lied/Lid, Meer/mehr).
   s1 = ★ (k/ck, z/tz), s2 = ★★ (ie/i, ss/s, Dehnung), s3 = ★★★ (Doppelkonsonanten, ä/e, äu/eu). */
"use strict";
window.BIBER_WOERTER = {
  s1: {
    "k oder ck": ["Bä|ck|er", "Zu|ck|er", "Ja|ck|e", "Brü|ck|e", "Glo|ck|e", "Schne|ck|e", "So|ck|e", "Sto|ck", "Ro|ck", "le|ck|er", "we|ck|en",
      "Ra|k|ete", "Ban|k", "Schau|k|el", "Win|k|el", "Mar|k|t", "Bal|k|on", "Fabri|k", "Gur|k|e", "Pau|k|e"],
    "z oder tz": ["Ka|tz|e", "Hi|tz|e", "Pla|tz", "Spi|tz|e", "Mü|tz|e", "Bli|tz", "Sa|tz", "Schmu|tz", "Wi|tz",
      "Pil|z", "Sal|z", "Hol|z", "Kreu|z", "Wei|z|en", "Pel|z", "Mär|z", "schwar|z", "tan|z|en", "Pflan|z|e"]
  },
  s2: {
    "i oder ie": ["W|ie|se", "Sp|ie|gel", "Z|ie|ge", "Br|ie|f", "R|ie|se", "Fl|ie|ge", "T|ie|r", "sp|ie|len", "Kn|ie", "Pap|ie|r", "Zw|ie|bel", "S|ie|b", "D|ie|b",
      "T|i|ger", "K|i|no", "B|i|ber", "L|i|neal", "Masch|i|ne", "Krokod|i|l", "Mus|i|k", "Vitam|i|n", "w|i|r", "Benz|i|n"],
    "s oder ss": ["Wa|ss|er", "Ta|ss|e", "Schlü|ss|el", "Fa|ss", "Ku|ss", "Stra|ss|e", "Fu|ss", "Grü|ss|e", "Spa|ss", "Me|ss|er", "Flu|ss", "Schlo|ss", "Nu|ss",
      "Gla|s", "Gra|s", "Hau|s", "Mau|s", "Ho|s|e", "Bu|s", "Kä|s|e", "le|s|en", "Ne|s|t", "Blu|s|e"],
    "mit oder ohne h": ["Ba|h|n", "Za|h|n", "Hu|h|n", "O|h|r", "Ja|h|r", "Me|h|l", "Stu|h|l", "fa|h|ren", "wo|h|nen", "ne|h|men", "Schu|h", "Sa|h|ne",
      "Bo|h|ne", "Le|h|rer", "Fe|h|ler", "H|aa|r", "S|aa|l", "M|oo|s", "T|ee", "Z|oo", "Schn|ee", "B|ee|re"]
  },
  s3: {
    "doppelt oder einfach": ["So|nn|e", "Te|ll|er", "Wo|ll|e", "Su|pp|e", "Schi|ff", "Ka|ff|ee", "Mi|tt|ag", "Bu|tt|er", "Ze|tt|el", "Pu|pp|e",
      "Ha|mm|er", "Bri|ll|e", "Ta|nn|e", "Pfa|nn|e", "Schli|tt|en", "Ro|ll|er", "Ki|ss|en", "Ki|nn", "We|tt|er"],
    "ä oder e": ["H|ä|nde", "L|ä|nder", "B|ä|r", "M|ä|dchen", "K|ä|fer", "Gl|ä|ser", "St|ä|dte", "|Ä|pfel", "H|e|rbst", "F|e|nster", "B|e|cher"],
    "äu oder eu": ["B|äu|me", "H|äu|ser", "M|äu|se", "tr|äu|men", "Kr|äu|ter", "Geb|äu|de", "F|eu|er", "Fr|eu|nd", "|Eu|le", "n|eu|n"]
  }
};
