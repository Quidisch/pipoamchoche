/* Biber-Sprung (Pipo 7.12.): Lückenwörter für das Spiel im Schülerbereich.
   Pipo 7.12.: NUR Themen aus dem Heft (Rechtschreiben Repetition 1-3): k/ck, z/tz, i/ie, s/ss und Dopplungen
   (ff, tt, ll, nn, pp, mm). Regeln wie im Heft: ck/tz/Dopplung nur nach kurzem Selbstlaut; nach l, n, r und nach
   langem Laut (auch ei, au, eu) k, z, einfacher Mitlaut; langes i meistens ie, kurzes i nur i; nach langem Laut s.
   Darum keine Wörter, die der Heft-Regel widersprechen (z. B. Strasse, Fuss, Bus, Nest, Tiger, Kino).
   Schreibweise "Vorne|Lücke|Hinten": Die Kinder tippen nur die Lücke. Richtig ist jede Eingabe, die genau das Wort ergibt
   (Gross/Klein egal). Die Lücke ist immer gleich breit, damit ihre Länge nichts verrät.
   Jede andere Füllung der Lücke darf KEIN echtes Wort ergeben (darum fehlen z. B. Kamm/kam, Hütte/Hüte, Ratte/Rate,
   offen/Ofen, Herz/Hertz, Hase/hasse, Rose/Rosse, Nase/nasse, Biene/Bienne, Fisch/Fiesch).
   s1 = ★ (k/ck, z/tz), s2 = ★★ (i/ie, s/ss), s3 = ★★★ (Dopplungen). */
"use strict";
window.BIBER_WOERTER = {
  s1: {
    "k oder ck": ["Bä|ck|er", "Zu|ck|er", "Ja|ck|e", "Brü|ck|e", "Glo|ck|e", "Schne|ck|e", "So|ck|e", "Sto|ck", "Ro|ck", "le|ck|er", "we|ck|en",
      "Ra|k|ete", "Ban|k", "Schau|k|el", "Win|k|el", "Mar|k|t", "Bal|k|on", "Gur|k|e", "Pau|k|e", "De|ck|e", "Spe|ck", "Hen|k|el"],
    "z oder tz": ["Ka|tz|e", "Hi|tz|e", "Pla|tz", "Spi|tz|e", "Mü|tz|e", "Bli|tz", "Sa|tz", "Schmu|tz", "Wi|tz", "Ta|tz|e", "Ne|tz", "Spa|tz",
      "Pil|z", "Sal|z", "Hol|z", "Kreu|z", "Wei|z|en", "Pel|z", "Mär|z", "schwar|z", "tan|z|en", "Pflan|z|e", "Ker|z|e"]
  },
  s2: {
    "i oder ie": ["W|ie|se", "Sp|ie|gel", "Z|ie|ge", "Br|ie|f", "R|ie|se", "Fl|ie|ge", "T|ie|r", "sp|ie|len", "Kn|ie", "Pap|ie|r", "Zw|ie|bel", "S|ie|b", "D|ie|b",
      "Sch|ie|ne", "W|ie|ge", "Z|ie|l", "s|ie|ben",
      "W|i|nd", "K|i|nd", "K|i|rche", "S|i|lber", "R|i|ng", "St|i|ft", "T|i|nte", "K|i|ste", "F|i|nger", "Sch|i|rm", "W|i|nter", "G|i|ft"],
    "s oder ss": ["Wa|ss|er", "Ta|ss|e", "Schlü|ss|el", "Fa|ss", "Ku|ss", "Me|ss|er", "Flu|ss", "Schlo|ss", "Nu|ss", "Ki|ss|en", "Ka|ss|e",
      "Gla|s", "Gra|s", "Hau|s", "Mau|s", "Ho|s|e", "Kä|s|e", "le|s|en", "Blu|s|e", "Do|s|e", "Glä|s|er"]
  },
  s3: {
    "f oder ff": ["A|ff|e", "Schi|ff", "Ka|ff|ee", "Lö|ff|el", "Wa|ff|el", "Gira|ff|e", "Ko|ff|er", "Pfe|ff|er", "Ta|f|el", "O|f|en", "Ha|f|er", "Kä|f|er", "Stu|f|e"],
    "t oder tt": ["Bu|tt|er", "Mi|tt|ag", "Fu|tt|er", "Ke|tt|e", "Gi|tt|er", "We|tt|er", "Schli|tt|en", "Ze|tt|el", "Bre|tt", "Flö|t|e", "Bo|t|e", "Kno|t|en", "Mo|t|or"],
    "l oder ll": ["Ba|ll", "Ke|ll|er", "Wo|ll|e", "Bri|ll|e", "Fe|ll", "Ro|ll|er", "Te|ll|er", "Sa|l|at", "Schu|l|e", "Ta|l", "Ma|l|er"],
    "n oder nn": ["Ta|nn|e", "So|nn|e", "Ka|nn|e", "Spi|nn|e", "Pfa|nn|e", "Ki|nn", "Kro|n|e", "Ho|n|ig", "Mo|n|d", "Ba|n|ane"],
    "p oder pp": ["Su|pp|e", "Pu|pp|e", "Gru|pp|e", "Tre|pp|e", "Kla|pp|e", "Ma|pp|e", "Lu|p|e", "Tul|p|e"],
    "m oder mm": ["Ha|mm|er", "Zi|mm|er", "Schwa|mm", "Tro|mm|el", "Hu|mm|el", "Fla|mm|e", "Blu|m|e", "Na|m|e", "Sa|m|en"]
  }
};
