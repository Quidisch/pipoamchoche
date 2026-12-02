/* Skigebiete für «Pipo am skifahren» (Pipo 2026-12-02).
   Saisonstart, Saisonende, Tageskarte Erwachsene (Kassenpreis CHF, «ab» = dynamische Preise) und Pistenkilometer:
   eigene Recherche, Stand 26.11.2026 (Angaben der Bergbahnen und Übersichten von Skigebieteschweiz, Skiboard, Preisalp,
   Deinskigebiet, Nume). Bei widersprüchlichen Angaben ist der vorsichtigere Termin eingetragen.
   lat/lon = Talstation/Zentrum, u/o = tiefster/höchster Punkt in m.
   start = erste Betriebstage (oft nur Wochenenden oder Teilbetrieb), voll = täglicher Betrieb im ganzen Gebiet. */
export const STAND = "26.11.2026";
export const SKIGEBIETE = [
  { id:"flumserberg", n:"Flumserberg", lat:47.0905, lon:9.2830, u:1220, o:2222, km:65, preis:72, start:"2026-11-27", voll:"2026-12-12", ende:"2027-03-29", wispo:["flumserberg-113"] },
  { id:"pizol", n:"Pizol", lat:47.0110, lon:9.4140, u:1050, o:2222, km:43, preis:68, preisVon:62, preisBis:74, start:"2026-11-27", voll:"2026-12-12", ende:"2027-04-04", wispo:["pizol-bad-ragaz-wangs-41"] },
  { id:"chaeserrugg", n:"Toggenburg (Chäserrugg)", lat:47.1890, lon:9.3080, u:900, o:2262, km:50, preis:62, preisVon:45, dyn:true, start:"2026-11-28", voll:"2026-12-19", ende:"2027-04-04", wispo:["chaeserrugg-toggenburg-203","toggenburg-158"] },
  { id:"wildhaus", n:"Wildhaus – Gamserrugg", lat:47.2050, lon:9.3520, u:1090, o:2076, km:23, preis:63, start:"2026-11-21", voll:"2026-12-19", ende:"2027-03-29", wispo:["wildhaus-toggenburg-32","toggenburg-158"] },
  { id:"elm", n:"Elm", lat:46.9180, lon:9.1760, u:1000, o:2105, km:40, preis:59, start:"2026-12-05", voll:"2026-12-19", ende:"2027-03-29", wispo:["elm-49"] },
  { id:"malbun", n:"Malbun (FL)", lat:47.1020, lon:9.6090, u:1600, o:2000, km:null, preis:55, start:"2026-12-19", voll:"2026-12-19", ende:"2027-04-04", wispo:["malbun-steg-fl-112"] },
  { id:"amden", n:"Amden", lat:47.1530, lon:9.1500, u:900, o:1700, km:20, preis:41, start:null, voll:null, ende:null, wispo:["amden-arvenbueel-53"] },
  { id:"hochybrig", n:"Hoch-Ybrig", lat:47.0290, lon:8.7890, u:1050, o:1856, km:50, preis:62, start:"2026-11-28", voll:null, ende:null, wispo:["oberiberg-ybrig-287"] },
  { id:"stoos", n:"Stoos", lat:46.9770, lon:8.6630, u:1300, o:1922, km:35, preis:60, start:"2026-11-28", voll:"2026-12-12", ende:"2027-04-04", wispo:["stoos-19"] },
  { id:"laax", n:"Flims Laax Falera", lat:46.8370, lon:9.2580, u:1100, o:3018, km:224, preis:92, start:"2026-11-28", voll:"2026-12-18", ende:"2027-04-11", wispo:["laax-67"] },
  { id:"obersaxen", n:"Obersaxen Mundaun", lat:46.7480, lon:9.1130, u:1200, o:2310, km:120, preis:67, start:"2026-12-18", voll:"2026-12-18", ende:"2027-04-04", wispo:["bergbahnen-obersaxen-mundaun-64"] },
  { id:"brigels", n:"Brigels", lat:46.7690, lon:9.0640, u:1280, o:2418, km:40, preis:44, start:"2026-12-19", voll:"2026-12-19", ende:"2027-03-21", wispo:["bergbahnen-brigels-ag-126"] },
  { id:"disentis", n:"Disentis", lat:46.7040, lon:8.8510, u:1130, o:2833, km:60, preis:62, start:"2026-11-28", voll:"2026-12-19", ende:"2027-04-04", wispo:["disentis-130"] },
  { id:"andermatt", n:"Andermatt-Sedrun", lat:46.6350, lon:8.5940, u:1447, o:2961, km:120, preis:89, start:"2026-11-14", voll:"2026-12-12", ende:"2027-04-18", wispo:["andermatt-oberalp-sedrun-111","sedrun-oberalp-andermatt-125"] },
  { id:"parsenn", n:"Davos Parsenn", lat:46.8030, lon:9.8320, u:1560, o:2844, km:300, preis:94, start:"2026-11-13", voll:"2026-11-20", ende:"2027-04-04", wispo:["davos-klosters-parsenn-379"] },
  { id:"jakobshorn", n:"Davos Jakobshorn", lat:46.7910, lon:9.8380, u:1560, o:2590, km:300, preis:94, start:"2026-11-27", voll:"2026-12-04", ende:"2027-04-11", kmTxt:"Davos Klosters gesamt", wispo:["davos-jakobshorn-376"] },
  { id:"arosalenzerheide", n:"Arosa Lenzerheide", lat:46.7620, lon:9.5550, u:1230, o:2865, km:225, preis:89, start:"2026-11-28", voll:"2026-12-19", ende:"2027-04-11", wispo:["arosa-lenzerheide-66","arosa-lenzerheide-123"] },
  { id:"savognin", n:"Savognin", lat:46.5970, lon:9.5980, u:1200, o:2713, km:80, preis:54, dyn:true, start:"2026-12-05", voll:"2026-12-12", ende:"2027-03-29", wispo:["savognin-129"] },
  { id:"corviglia", n:"St. Moritz Corviglia", lat:46.4970, lon:9.8380, u:1720, o:3057, km:155, preis:95, start:"2026-11-28", voll:"2026-12-19", ende:"2027-04-04", wispo:["st-moritz-77"] },
  { id:"corvatsch", n:"Corvatsch", lat:46.4370, lon:9.7740, u:1870, o:3303, km:120, preis:88, start:"2026-11-21", voll:"2026-12-19", ende:"2027-04-25", wispo:["silvaplanaengadin-59"] },
  { id:"diavolezza", n:"Diavolezza – Lagalb", lat:46.4110, lon:9.9660, u:2093, o:2978, km:35, preis:88, start:"2026-10-24", voll:"2026-12-19", ende:"2027-05-02", wispo:["pontresinaengadin-63"] },
  { id:"scuol", n:"Scuol Motta Naluns", lat:46.7970, lon:10.2960, u:1250, o:2783, km:70, preis:66, start:"2026-12-12", voll:"2026-12-12", ende:"2027-04-04", wispo:["engadin-scuol-zernez-60"] },
  { id:"samnaun", n:"Samnaun – Ischgl", lat:46.9440, lon:10.3600, u:1400, o:2872, km:239, preis:82, start:"2026-11-26", voll:"2026-11-26", ende:null, wispo:["samnaunischgl-157"] },
  { id:"engelberg", n:"Engelberg-Titlis", lat:46.8200, lon:8.4050, u:1050, o:3020, km:82, preis:78, start:"2026-10-29", voll:"2026-12-05", ende:"2027-05-02", wispo:["engelberg-titlis-73"] },
  { id:"soerenberg", n:"Sörenberg", lat:46.8220, lon:8.0360, u:1166, o:2350, km:50, preis:64, start:"2026-11-28", voll:"2026-12-19", ende:"2027-03-29", wispo:["soerenberg-107"] },
  { id:"hasliberg", n:"Meiringen-Hasliberg", lat:46.7440, lon:8.1980, u:1050, o:2433, km:60, preis:65, start:"2026-12-19", voll:"2026-12-19", ende:"2027-03-29", wispo:["meiringen-hasliberg-225"] },
  { id:"adelboden", n:"Adelboden-Lenk", lat:46.4920, lon:7.5600, u:1068, o:2357, km:210, preis:80, start:"2026-11-28", voll:"2026-12-05", ende:"2027-04-04", wispo:["adelboden-102","lenk-im-simmental-94"] },
  { id:"jungfrau", n:"Grindelwald-Wengen", lat:46.5900, lon:7.9500, u:943, o:2500, km:102, preis:83, start:"2026-11-28", voll:"2026-12-12", ende:"2027-04-25", wispo:["grindelwald-jungfrau-region-228","wengen-jungfrau-ski-region-91"] },
  { id:"crans", n:"Crans-Montana", lat:46.3110, lon:7.4810, u:1500, o:3000, km:140, preis:85, start:"2026-11-28", voll:"2026-12-19", ende:"2027-04-04", wispo:["crans-montana-142"] },
  { id:"verbier", n:"Verbier 4 Vallées", lat:46.0960, lon:7.2280, u:1500, o:3330, km:410, preis:94, start:"2026-11-07", voll:"2026-12-12", ende:"2027-04-25", wispo:["verbier-132"] },
  { id:"saasfee", n:"Saas-Fee", lat:46.1080, lon:7.9270, u:1800, o:3600, km:100, preis:86, start:"2026-10-31", voll:"2026-10-31", ende:"2027-04-18", wispo:["saas-fee-176"] },
  { id:"zermatt", n:"Zermatt", lat:46.0200, lon:7.7490, u:1620, o:3883, km:360, preis:89, dyn:true, start:"2026-11-01", voll:"2026-11-28", ende:"2027-05-02", wispo:["zermatt-matterhorn-ski-paradise-170"] },
];
/* Favoriten-Knöpfe unter dem Standort (Ostschweiz zuerst) */
export const FAVORITEN = ["flumserberg", "pizol", "chaeserrugg", "elm", "malbun", "laax", "parsenn", "arosalenzerheide"];
