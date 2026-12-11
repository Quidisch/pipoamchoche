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
    "k oder ck": ["Be|ck|en", "Stre|ck|e", "Ste|ck|er", "Dru|ck", "Pi|ck|el", "Fa|ck|el", "Ho|ck|er", "Gepä|ck", "Pa|k|et", "En|k|el", "Geschen|k", "Geträn|k", "Gedan|k|e", "Kal|k", "mel|k|en", "Kor|k|en", "Stär|k|e", "Fer|k|el", "Zir|k|el", "Mar|k|e",
      "Ru|ck|sack", "We|ck|er", "He|ck|e", "Lü|ck|e", "Mü|ck|e", "Rü|ck|en", "A|ck|er", "Da|ck|el", "Fle|ck", "Sa|ck", "Bli|ck", "Glü|ck", "Stü|ck", "Ze|ck|e", "E|ck|e", "Lo|ck|e", "Schmu|ck", "Na|ck|en",
      "On|k|el", "An|k|er", "Schran|k", "Fun|k|e", "Wol|k|e", "Wer|k", "Par|k", "Bir|k|e", "Schin|k|en", "Quar|k", "den|k|en", "trin|k|en", "Ke|k|s", "E|k|el",
      "Bä|ck|er", "Zu|ck|er", "Ja|ck|e", "Brü|ck|e", "Glo|ck|e", "Schne|ck|e", "So|ck|e", "Sto|ck", "Ro|ck", "le|ck|er", "we|ck|en",
      "Ra|k|ete", "Ban|k", "Schau|k|el", "Win|k|el", "Mar|k|t", "Bal|k|on", "Gur|k|e", "Pau|k|e", "De|ck|e", "Spe|ck", "Hen|k|el", "Pa|ck|ung", "Dre|ck", "Bo|ck", "Vol|k", "Spu|k", "hei|k|el", "Scho|k|olade", "pa|ck|en", "ba|ck|en", "Ste|ck|dose", "tro|ck|en", "schme|ck|en", "Schre|ck", "Har|k|e", "dun|k|el", "Tan|k", "Dan|k", "Ker|k|er", "Bal|k|en", "Lo|k", "Ku|ck|uck"],
    "z oder tz": ["Gla|tz|e", "Me|tz|ger", "Gese|tz", "Schu|tz", "kra|tz|en", "fli|tz|en", "je|tz|t", "Stur|z", "Tan|z", "Wan|z|e", "Pin|z|ette", "zwan|z|ig", "Ran|z|en", "Kon|z|ert", "Stol|z",
      "Pfü|tz|e", "Scha|tz", "Si|tz", "Klo|tz", "Matra|tz|e", "Spri|tz|e", "Fe|tz|en", "Kra|tz|er", "si|tz|en", "schwi|tz|en", "pu|tz|en",
      "Schwan|z", "Kran|z", "Glan|z", "Fil|z", "Wur|z|el", "Schmer|z", "Bre|z|el", "Kau|z", "Schnau|z|e", "Hei|z|ung", "Kapu|z|e", "Gren|z|e", "Min|z|e", "Mün|z|e", "Ar|z|t",
      "Ka|tz|e", "Hi|tz|e", "Pla|tz", "Spi|tz|e", "Mü|tz|e", "Bli|tz", "Sa|tz", "Schmu|tz", "Wi|tz", "Ta|tz|e", "Ne|tz", "Spa|tz",
      "Pil|z", "Sal|z", "Hol|z", "Kreu|z", "Wei|z|en", "Pel|z", "Mär|z", "schwar|z", "tan|z|en", "Pflan|z|e", "Ker|z|e", "Schü|tz|e", "Her|z", "Schür|z|e", "Mie|z|e", "Ri|tz|e", "Lä|tz|chen", "Tro|tz", "nü|tz|lich", "Wal|z|er", "schmel|z|en", "gan|z", "Rei|z", "Gei|z", "Mil|z", "Schwei|z"]
  },
  s2: {
    "i oder ie": ["D|ie|nstag", "T|ie|fe", "R|ie|men", "K|ie|s", "St|ie|r", "Klav|ie|r", "r|ie|chen", "t|ie|f", "K|i|rsche", "Z|i|mt", "P|i|nsel", "R|i|tter", "W|i|pfel", "Z|i|pfel", "W|i|ld", "L|i|nse", "Zw|i|lling", "H|i|lfe",
      "K|ie|fer", "L|ie|be", "K|ie|sel", "St|ie|fel", "Z|ie|gel", "W|ie|sel", "S|ie|ger", "Kr|ie|g", "Fr|ie|den", "fl|ie|gen", "sch|ie|ben", "fr|ie|ren", "Sp|ie|l", "v|ie|r", "n|ie|mand", "N|ie|re",
      "T|i|sch", "M|i|lch", "B|i|ld", "L|i|cht", "H|i|mmel", "B|i|rne", "H|i|rsch", "R|i|nd", "D|i|stel", "F|i|chte", "Sch|i|ld", "K|i|nder",
      "W|ie|se", "Sp|ie|gel", "Z|ie|ge", "Br|ie|f", "R|ie|se", "Fl|ie|ge", "T|ie|r", "sp|ie|len", "Kn|ie", "Pap|ie|r", "Zw|ie|bel", "S|ie|b", "D|ie|b",
      "Sch|ie|ne", "W|ie|ge", "Z|ie|l", "s|ie|ben",
      "W|i|nd", "K|i|nd", "K|i|rche", "S|i|lber", "R|i|ng", "St|i|ft", "T|i|nte", "K|i|ste", "F|i|nger", "Sch|i|rm", "W|i|nter", "G|i|ft", "L|i|ste", "R|ie|gel", "kr|ie|chen", "l|ie|gen", "b|ie|gen", "D|ie|nst", "Z|i|rkus", "R|i|nde", "M|i|nute", "Fl|i|cken"],
    "s oder ss": ["E|ss|ig", "Kompa|ss", "Prinze|ss|in", "mü|ss|en", "me|ss|en", "kü|ss|en", "Brau|s|e", "lei|s|e", "Krei|s|el", "Ro|s|ine", "Ei|s|en",
      "Ke|ss|el", "Rü|ss|el", "Schü|ss|el", "Se|ss|el", "Ri|ss", "Schlu|ss", "Nä|ss|e", "wi|ss|en", "Ha|ss", "Ra|ss|el",
      "E|s|el", "Lau|s", "Ei|s", "Be|s|en", "Va|s|e", "Gemü|s|e", "Pau|s|e", "Mäu|s|e", "Häu|s|er", "Krei|s", "Amei|s|e",
      "Wa|ss|er", "Ta|ss|e", "Schlü|ss|el", "Fa|ss", "Ku|ss", "Me|ss|er", "Flu|ss", "Schlo|ss", "Nu|ss", "Ki|ss|en", "Ka|ss|e",
      "Gla|s", "Gra|s", "Hau|s", "Mau|s", "Ho|s|e", "Kä|s|e", "le|s|en", "Blu|s|e", "Do|s|e", "Glä|s|er", "Bi|ss", "Pa|ss", "Pre|ss|e", "Mu|s|ik", "Gän|s|e", "Hal|s", "Kla|ss|e", "Fe|ss|el", "na|ss", "Gu|ss", "Schu|ss", "Mei|s|e", "Prei|s", "Fel|s", "Lö|s|ung", "bö|s|e", "Ga|s", "pa|ss|en"]
  },
  s3: {
    "f oder ff": ["Tre|ff|er", "Panto|ff|el", "ho|ff|en", "scha|ff|en", "ru|f|en", "He|f|e", "Karto|ff|el", "Sto|ff", "Gri|ff", "Wa|ff|e", "Ho|ff|nung", "Ha|f|en", "Schla|f", "Hu|f|e", "Stra|f|e", "U|f|er", "A|ff|e", "Schi|ff", "Ka|ff|ee", "Lö|ff|el", "Wa|ff|el", "Gira|ff|e", "Ko|ff|er", "Pfe|ff|er", "Ta|f|el", "O|f|en", "Ha|f|er", "Kä|f|er", "Stu|f|e", "Bü|ff|el", "Ne|ff|e", "Pfi|ff", "tre|ff|en", "Ri|ff", "Lau|f", "Wol|f", "Dor|f", "Har|f|e"],
    "t oder tt": ["We|tt|e", "La|tt|e", "Fe|tt", "O|tt|er", "Gewi|tt|er", "Glu|t", "Mu|t", "Hu|t", "Be|tt", "Mu|tt|er", "Bla|tt", "Sa|tt|el", "Scha|tt|en", "Mi|tt|woch", "Krö|t|e", "Tü|t|e", "Blü|t|e", "No|t|e", "Spa|t|en", "Ka|t|er", "Va|t|er", "Bu|tt|er", "Mi|tt|ag", "Fu|tt|er", "Ke|tt|e", "Gi|tt|er", "We|tt|er", "Schli|tt|en", "Ze|tt|el", "Bre|tt", "Flö|t|e", "Bo|t|e", "Kno|t|en", "Mo|t|or", "Bi|tt|e", "Mi|tt|e", "Ro|t", "Gu|t", "Ma|tt|e", "Schri|tt", "Tri|tt", "Gro|tt|e", "Wa|tt|e", "Mo|tt|e", "ne|tt", "Bee|t", "Bra|t|en", "Gar|t|en"],
    "l oder ll": ["Gri|ll|e", "Fa|ll|e", "Ke|ll|ner", "Schna|ll|e", "Sei|l", "Pfei|l", "Beu|l|e", "Sta|ll", "Kna|ll", "Ha|ll|e", "Que|ll|e", "Ro|ll|e", "Kra|ll|e", "Eu|l|e", "Säu|l|e", "Pi|l|ot", "Keu|l|e", "Ba|ll", "Ke|ll|er", "Wo|ll|e", "Bri|ll|e", "Fe|ll", "Ro|ll|er", "Te|ll|er", "Sa|l|at", "Schu|l|e", "Ta|l", "Ma|l|er", "We|ll|e", "Ze|ll|e", "Fa|ll", "Fü|ll|er", "Wi|ll|e", "Bu|ll|e", "Mü|ll", "to|ll", "Hü|ll|e", "Mau|l"],
    "n oder nn": ["Pfe|nn|ig", "re|nn|en", "bre|nn|en", "ke|nn|en", "Ka|n|inchen", "Wa|nn|e", "Ante|nn|e", "Bru|nn|en", "He|nn|e", "Ka|n|u", "Pla|n|et", "Zitro|n|e", "Melo|n|e", "Ta|nn|e", "So|nn|e", "Ka|nn|e", "Spi|nn|e", "Pfa|nn|e", "Ki|nn", "Kro|n|e", "Ho|n|ig", "Mo|n|d", "Ba|n|ane", "To|n", "Zah|n", "Lau|n|e", "Ri|nn|e", "Do|nn|er", "Pa|nn|e", "Te|nn|is", "Kö|n|ig", "Mo|n|tag"],
    "p oder pp": ["Li|pp|e", "Ri|pp|e", "Kri|pp|e", "Wi|pp|e", "Ku|pp|el", "O|p|a", "Ta|p|ete", "La|pp|en", "Ra|pp|en", "Te|pp|ich", "Schu|pp|en", "Wa|pp|en", "Pa|pp|e", "Rau|p|e", "Hu|p|e", "Su|pp|e", "Pu|pp|e", "Gru|pp|e", "Tre|pp|e", "Kla|pp|e", "Ma|pp|e", "Lu|p|e", "Tul|p|e", "Ka|pp|e", "Pa|pp|el", "Schu|pp|e", "Pa|p|a"],
    "m oder mm": ["Hu|mm|er", "schwi|mm|en", "Ko|mm|ode", "sa|mm|eln", "Hei|m|at", "Rau|m", "Trau|m", "Schau|m", "Lei|m", "Kla|mm|er", "Nu|mm|er", "So|mm|er", "Sti|mm|e", "La|mm", "Schi|mm|el", "To|m|ate", "Krü|m|el", "Bau|m", "Pu|m|a", "Ha|mm|er", "Zi|mm|er", "Schwa|mm", "Tro|mm|el", "Hu|mm|el", "Fla|mm|e", "Blu|m|e", "Na|m|e", "Sa|m|en", "Gu|mm|i", "Ko|mm|a", "schli|mm", "Stro|m", "ko|mm|en", "Su|mm|e", "du|mm", "Ka|m|el", "Hel|m", "stu|mm", "Da|mm"]
  },
  s4: { /* Pipo 11.12.: Gross- und Kleinschreibung für Stufe 5 und 6 – Lücke = erster Buchstabe, Gross/Klein zählt */
    "gross oder klein": ["der |G|arten", "die |S|chule", "das |F|enster", "ein |B|aum", "mein |H|und", "viele |K|inder", "im |W|ald", "am |M|orgen", "zum |G|eburtstag", "beim |B|äcker", "unsere |L|ehrerin", "die |F|reude", "das |G|lück", "die |A|ngst", "keine |Z|eit", "am |A|bend", "mit |M|ut", "die |W|ärme", "grosse |H|itze", "der |S|chnee", "ohne |H|ilfe", "die |K|älte", "zwei |B|ücher", "mein |F|reund", "wir |l|aufen", "sie |s|pielt", "ich |l|ese", "er |s|chreibt", "du |r|ennst", "wir |s|ingen", "sie |t|anzen", "ich |h|elfe", "er |w|artet", "ihr |l|acht", "sie |r|echnet", "wir |b|auen", "er |f|ährt", "ich |k|oche", "sehr |s|chnell", "ganz |l|eise", "zu |k|alt", "so |g|ross", "ein |r|otes Auto", "der |k|leine Hund", "das |n|eue Buch", "eine |l|ange Reise", "sehr |m|üde", "ganz |f|röhlich", "zu |s|pät", "ein |w|armer Tag", "das |L|aufen", "beim |S|pielen", "zum |L|esen", "das |S|chwimmen", "beim |E|ssen", "etwas |N|eues", "nichts |G|utes", "viel |S|pass", "das |R|echnen", "beim |T|urnen", "|H|eute regnet es.", "|S|chnell rennt er weg.", "|M|orgen gehen wir baden.", "|L|eise schleicht die Katze."]
  }
};
