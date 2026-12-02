/* Volten der Schul-Landeplätze (Pipo 2026-12-02): eigene, vereinfachte Skizzen nach den Volten-Bildern der Flugschule,
   eigene Worte, kein Originaltext. Koordinaten 0–100 (Breite), Norden oben. Massgebend bleiben Flugschule und Tafel vor Ort.
   Elemente: zone (Sperr-/Verbotsgebiet), lp (Landeplatz), line (Strasse/Seilbahn/Bahn), haus, sack (Windsack), falt (Faltplatz),
   wind (Pfeil: woher der Wind kommt), volte (Abbau-Kreis ab + Flugweg p, letzter Punkt = Pfeilspitze), ziel (Zielpunkt). */
const KRON_BASIS = [
  { t:"zone", p:[[0,0],[64,0],[64,11],[37,16],[22,26],[22,75],[0,75]], l:"Sperrzone Seilbahn", lx:10, ly:52, rot:-90 },
  { t:"line", k:"bahn", p:[[21,7],[19,75]], l:"Seilbahn" },
  { t:"station", x:21, y:7, l:"Talstation Kronbergbahn" },
  { t:"line", k:"str", p:[[64,9.4],[73.4,21.9],[81,36],[84,58],[84,75]] },
  { t:"line", k:"str", p:[[45,30],[62.5,53],[84,55]] },
  { t:"haeuser", p:[[70,52],[66,54],[88,32],[93,40],[88,48],[95,55],[90,62],[95,68],[86,66]] },
  { t:"wind", c:"o", p:[[3,14],[17,19.5]] },
  { t:"wind", c:"g", p:[[94.5,10],[76.5,15.6]] },
  { t:"wind", c:"b", p:[[85,56],[76,45]] },
];
const KRON_LEG = { o:"Talwind (häufig)", g:"Gontenwind / Bise (häufig)", b:"Bergwind (selten)" };
export const VOLTEN = {
  s_kronberg: [
    { n:"Landeplatz Jakobsbad", ld:[47.31838,9.32926,880], leg:KRON_LEG, el:[...KRON_BASIS,
      { t:"haus", x:41, y:29.7, l:"Stall" },
      { t:"lp", p:[[25.5,40],[37.5,32],[54.7,46.9],[29.7,64.8]], lx:36, ly:56 }, { t:"ziel", x:39, y:42.6 },
      { t:"volte", c:"g", ab:[41,29.7], p:[[41,29.7],[62.5,54],[40.6,70.3],[32,48.4],[37.5,45]] },
      { t:"volte", c:"o", ab:[41,29.7], p:[[41,29.7],[60,54],[50,61.7],[40.3,45]] },
      { t:"volte", c:"b", ab:[71,31], p:[[71,31],[72,24],[64,13.5],[36,18.5],[30,24],[38.3,42]] },
    ], tx:["Abbau über dem Stall, Gegenanflug der Strasse entlang (Telefonleitung).", "Sperrzone rund um die Seilbahn nie überfliegen.", "Bergwind (blau) grossräumig um die anderen Volten herum."] },
    { n:"Kleiner Landeplatz", ld:[47.31910,9.32907,880], h:76, leg:KRON_LEG, el:[...KRON_BASIS,
      { t:"haus", x:41.4, y:30.5, l:"Stall" },
      { t:"lp", p:[[26.6,25],[35.6,19.5],[38,30],[33.6,36.7]], lx:31, ly:17.5 }, { t:"ziel", x:35.3, y:25 },
      { t:"volte", c:"g", ab:[41.4,30.5], p:[[41.4,30.5],[55.5,46],[35.2,66.4],[30.5,32],[34.4,26.9]] },
      { t:"volte", c:"o", ab:[41.4,30.5], p:[[41.4,30.5],[55.5,46],[45.3,55.5],[33.6,28.4]] },
      { t:"volte", c:"b", ab:[71,31], p:[[71,31],[72,24],[64,13.5],[38,18],[30.5,24],[31,32.8]] },
    ], tx:["Landeplatz liegt in einer Sackgasse: nicht zu hoch anfliegen.", "Wer in den Kinderspielplatz landet, erhält Flugverbot.", "Sperrzone Seilbahn bleibt tabu."] },
    { n:"Oben beim Stall", ld:[47.31950,9.32954,890], h:68, leg:KRON_LEG, el:[
      { t:"zone", p:[[0,0],[55,0],[38,10.5],[22,19.5],[22,68],[0,68]], l:"Sperrzone Seilbahn", lx:10, ly:40, rot:-90 },
      { t:"line", k:"bahn", p:[[20.3,6],[18.8,68]], l:"Seilbahn" },
      { t:"station", x:20.3, y:6, l:"Talstation Kronbergbahn" },
      { t:"line", k:"str", p:[[62.5,6],[73.4,17],[79.7,26.6],[81,51.6],[81,68]] },
      { t:"line", k:"str", p:[[46,23],[57.8,41.4],[81,45]] },
      { t:"wind", c:"o", p:[[3.1,10.2],[16.4,14.8]] },
      { t:"wind", c:"g", p:[[89,6.2],[72.6,11]] },
      { t:"wind", c:"b", p:[[81,51.6],[72.6,40]] },
      { t:"haeuser", p:[[65.6,45.3],[58.6,43],[81,55],[88,27],[93,35],[86,42],[94,50],[89,57],[95,62]] },
      { t:"lp", p:[[35.2,14],[41.4,11.2],[46,20],[41,21]], lx:50, ly:13 }, { t:"ziel", x:42, y:17.4 },
      { t:"falt", x:29, y:3, w:8, h:7 },
      { t:"haus", x:38.8, y:25, l:"Stall" },
      { t:"volte", c:"g", ab:[38.8,25], p:[[38.8,25],[53,41],[30.5,59.7],[26.6,24.2],[37.5,18.8]] },
      { t:"volte", c:"o", ab:[38.8,25], p:[[38.8,25],[53,41],[61.7,21],[46.6,19]] },
    ], tx:["Kleiner Platz oben: Einteilung früh beginnen.", "Falten in der markierten Zone unter dem Kletterpark, Platz rasch frei machen."] },
  ],

  s_ebenalp: [
    { n:"Wasserauen Talwind", ld:[47.28353,9.42706,870], h:75, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,63],[12,55],[22,47],[28,42],[31,38],[38,30],[48,20],[57,11],[64,3],[67,0]] },
      { t:"line", k:"str", p:[[61,13],[66,15],[73,18],[80,23],[88,24]] },
      { t:"line", k:"str", p:[[57,20],[58,28],[61,37],[66,42],[68,47]] },
      { t:"line", k:"str", p:[[50,40],[58,38],[68,33],[76,28],[84,23]] },
      { t:"line", k:"str", p:[[52,48],[46,57],[42,66],[40,75]] },
      { t:"line", k:"bahn", p:[[59,9],[64,4],[68,0]] },
      { t:"line", k:"bach", p:[[47,32],[50,37],[53,43],[55,50],[58,58],[60,66],[61,75]], l:"Bach" },
      { t:"line", k:"bach", p:[[70,40],[80,44],[90,46],[100,47]] },
      { t:"wald", p:[[66,75],[72,55],[85,50],[100,36],[100,75]] },
      { t:"haus", x:33, y:22, l:"" }, { t:"haus", x:38.5, y:33, l:"Hotel", links:true }, { t:"haus", x:42.5, y:53.5, l:"" }, { t:"haus", x:66.5, y:42.5, l:"" },
      { t:"haus", x:74.5, y:8, l:"" }, { t:"haus", x:71.5, y:13, l:"" }, { t:"haus", x:75, y:16, l:"" }, { t:"haus", x:78, y:22, l:"" }, { t:"haus", x:74, y:24, l:"" }, { t:"haus", x:82, y:18, l:"" },
      { t:"haus", x:50.5, y:20, l:"P" },
      { t:"station", x:66, y:3, l:"Talstation Ebenalpbahn", links:true },
      { t:"lp", p:[[49.5,26],[56.5,19],[59.5,21.5],[52.5,28.5]], lx:66, ly:27 },
      { t:"volte", c:"o", ab:[61,10], p:[[61,10],[56,12.5],[47,18],[39,25],[33.5,32.5],[31.5,40],[34,47],[40,55],[46,62],[50,67.5],[51.5,70.5],[49.5,71.5],[45.5,67],[40.5,60],[38,52],[39,44],[44,36.5],[51,30.5]] },
      { t:"volte", c:"b", ab:[59.5,44], p:[[59.5,44],[64.5,46],[72,39],[81,31],[94,20],[94,15.5],[88,9],[80,3],[74,3],[71,8],[65.5,15],[60,20.5],[57.3,23.2]] },
      { t:"ziel", x:54.2, y:26.3 },
    ], tx:["Talwind: Abbau über dem Bahnhof, Gegenanflug der Strasse entlang talauswärts, Endanflug von Süden über die Wiese.", "Bergwind: Abbau über der Wiese beim Bach, Gegenanflug über die Höfe, Endanflug von Norden.", "Gegenanflug höher als die Oberkante der Felswand.", "Queranflug über dem Bach nicht zu weit über die Wiese hinaus ziehen."] },
    { n:"Wasserauen Bise / Bergwind", ld:[47.28353,9.42706,870], h:74, leg:{ r:"Bise", g:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,64],[8,58],[15,50],[20,43],[27,36],[33,30],[40,23],[47,15],[53,6],[56,0]] },
      { t:"line", k:"str", p:[[13,36],[14,48],[15,52]] },
      { t:"line", k:"str", p:[[45,23],[52,22],[58,22],[64,25],[70,27]] },
      { t:"line", k:"str", p:[[46,24],[48,33],[51,41],[55,48],[58,54],[60,62]] },
      { t:"line", k:"str", p:[[49,21],[56,14],[63,7],[70,0]] },
      { t:"line", k:"bahn", p:[[49,10],[54,4],[57,0]] },
      { t:"line", k:"bach", p:[[34,44],[37,49],[40,54],[42,60],[44,66],[46,74]], l:"Bach" },
      { t:"line", k:"bach", p:[[70,45],[78,48],[86,53],[93,57],[100,60]] },
      { t:"wald", p:[[64,74],[72,62],[85,56],[96,40],[100,32],[100,74]] },
      { t:"haus", x:16, y:31, l:"" }, { t:"haus", x:13, y:33.5, l:"" }, { t:"haus", x:4, y:35, l:"" }, { t:"haus", x:22.5, y:46, l:"Hotel", links:true }, { t:"haus", x:28, y:68, l:"" }, { t:"haus", x:56, y:54, l:"" },
      { t:"haus", x:64, y:13, l:"" }, { t:"haus", x:60, y:19, l:"" }, { t:"haus", x:62.5, y:23.5, l:"" }, { t:"haus", x:68, y:21, l:"" }, { t:"haus", x:69, y:29.5, l:"" }, { t:"haus", x:67, y:33, l:"" },
      { t:"haus", x:35, y:31, l:"P" },
      { t:"station", x:53, y:6, l:"Talstation Ebenalpbahn", links:true },
      { t:"lp", p:[[38.5,34.5],[42.5,29],[44,30],[40,35.5]], lx:32, ly:39 },
      { t:"volte", c:"r", ab:[46.5,15], p:[[46.5,15],[42,13],[36,18],[28,27],[21,37],[17,47],[16,58],[18,67],[22,72.5],[27,73.5],[32.5,71],[31.5,63],[31,54],[33.5,46],[38,40],[41.5,35.5]] },
      { t:"volte", c:"g", ab:[51,56], p:[[51,56],[56.5,59],[66,48.5],[78,37],[88.5,27],[88.5,25.5],[79,16],[70,9.5],[67.5,9.5],[60,16],[50,22.5],[42.6,30.6]] },
      { t:"ziel", x:41.2, y:32.3 },
    ], tx:["Bise: Abbau beim Bahnhof, Gegenanflug über der Strasse talauswärts, Endanflug von Süden.", "Bergwind: Abbau über der Wiese beim Kiesweg, Gegenanflug über die Höfe, Endanflug von Nordosten.", "Parkieren nur auf dem markierten Parkplatz, nicht auf der durchgestrichenen Fläche."] },
  ],
  s_rorschach: [
    { n:"Landeplatz Goldach", nogm:true, ld:[47.47141,9.47558,450], h:74, leg:{ o:"Talwind, Abbau West", b:"Talwind, Abbau Ost" }, el:[
      { t:"zone", p:[[46,0],[100,0],[100,29]], l:"CTR Altenrhein", lx:84, ly:9 },
      { t:"line", k:"str", p:[[0,15],[28,30],[59,46],[100,65]] },
      { t:"line", k:"str", p:[[28,30],[25,45],[20,74]] },
      { t:"line", k:"str", p:[[42,9],[74,22],[78,45]] },
      { t:"acker", p:[[2,8],[30,12],[30,26],[2,22]] },
      { t:"haeuser", p:[[47,6],[58,6],[66,12],[80,10],[85,25],[90,40],[80,45],[87,58],[36,42],[45,47],[10,50],[15,60],[25,55],[30,65],[10,68],[40,62],[50,65],[60,60],[70,62],[94,15]] },
      { t:"haus", x:25.8, y:42, l:"P" },
      { t:"lp", p:[[41,12],[70,14],[73,40],[60,44],[44,35]], lx:58, ly:41 },
      { t:"line", k:"baum", p:[[57.5,22.5],[61.5,24]], l:"Bäume" }, { t:"line", k:"baum", p:[[55,33.5],[57,35.5]] },
      { t:"line", k:"kabel", p:[[15.6,43],[26.4,34.7]], l:"Kandelaber" },
      { t:"falt", x:46, y:36.5, w:6, h:2.5 }, { t:"falt", x:43, y:42.5, w:6, h:2.5 },
      { t:"volte", c:"o", ab:[52.8,11.2], p:[[52.8,11.2],[47,14],[41,24],[42,31],[51.5,34],[51.5,28.8]] },
      { t:"volte", c:"b", ab:[63.3,14.8], p:[[63.3,14.8],[72,22],[72.6,40.6],[64,42.5],[64,35]] },
      { t:"ziel", x:52.8, y:28 }, { t:"ziel", x:65.3, y:34.4 },
    ], tx:["Grosser Landeplatz, aber Bäume in der Mitte und Kandelaber an der Strasse beachten.", "Kontrollzone Altenrhein nicht berühren."] },
    { n:"Notlandeplatz", nogm:true, ld:[47.47156,9.49538,420], h:74, leg:{ r:"Talwind (vom See)", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,23.5],[100,23.5]] },
      { t:"line", k:"str", p:[[26,23.5],[22,74]] },
      { t:"lp", p:[[28,27],[66,26],[69,50],[31,52]], lx:48, ly:35 }, { t:"ziel", x:48.8, y:42.9 },
      { t:"falt", x:50, y:45.5, w:7.5, h:2.5 },
      { t:"haus", x:46, y:56, l:"P nur am Wochenende" },
      { t:"haeuser", p:[[30,8],[38,12],[48,10],[60,10],[72,8],[85,12],[92,22],[95,35],[90,48],[85,60],[72,58],[60,62],[50,66],[38,62],[25,58],[15,50],[8,40],[12,28],[5,15],[18,12]] },
      { t:"volte", c:"r", ab:[61,29.5], p:[[61,29.5],[57,26.6],[29.5,26.6],[29.2,42.5],[47.5,42.7]] },
      { t:"volte", c:"b", ab:[40,28.5], p:[[40,28.5],[45,24.6],[66,24.6],[66.3,42.5],[50,43.1]] },
    ], tx:["Nur mit Ausnahmebewilligung und nur wenn nötig hier landen.", "Das Feld ist oft gepflügt.", "Parkieren nur am Wochenende."] },
  ],
  s_hoherkasten: [
    { n:"Landeplatz Brülisau", ld:[47.29735,9.45837,920], h:70, leg:{ r:"Talwind", y:"Bergwind / wenig Wind" }, el:[
      { t:"wald", p:[[15,8],[70,0],[72,4],[45,11],[20,15]] },
      { t:"line", k:"bach", p:[[95,43],[88,55],[85,70]] },
      { t:"line", k:"str", p:[[22,31],[50,17],[69,4],[73,0]] },
      { t:"line", k:"str", p:[[70,4],[76,14],[80,32],[84,45]] },
      { t:"line", k:"str", p:[[30,47],[50,52],[58,58],[70,67]] },
      { t:"line", k:"str", p:[[80,33],[100,34]] },
      { t:"line", k:"bahn", p:[[25,51],[54,69.5]], l:"Seilbahn" },
      { t:"station", x:24, y:49, l:"Talstation Kastenbahn" },
      { t:"haeuser", p:[[36,30],[41,28.5],[79,38],[92,30],[48.5,57],[10,15],[13,22],[8,30],[15,35],[22,40],[10,45],[20,47],[30,43],[23,52]] },
      { t:"lp", p:[[42.5,25],[48,15],[55.5,15],[59,21],[58.5,32.5],[49,38]], lx:52, ly:34.5 },
      { t:"faltp", p:[[42,24.5],[48,20.5],[49,22],[43,25.8]] },
      { t:"volte", c:"r", ab:[65.5,8.4], p:[[65.5,8.4],[70,8],[88,41],[86.5,44.5],[69,54],[51.2,27.6]] },
      { t:"volte", c:"y", ab:[90,49], p:[[90,49],[88.5,44],[70,5],[66,3.5],[48,15],[46.5,18],[51.2,27.6]] },
      { t:"ziel", x:51.2, y:27.6 },
    ], tx:["Bei Talwind Rechtsvolte wegen der Seilbahn.", "Ab etwa 20 km/h auf den alten Landeplatz ausweichen (Wiese unter dem Bauernhaus), kürzer und weiter weg vom Lee landen.", "Lee hinter Baumreihe und Bauernhaus, Zäune teils mit Stacheldraht."] },
  ],
  s_stockberg: [
    { n:"Landeplatz Nesslau", ld:[47.22245,9.19952,760], h:69, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"bach", p:[[18.8,0],[23.4,31],[20.3,51.6],[47,58],[100,55]], l:"Thur" },
      { t:"line", k:"str", p:[[59,0],[84,22],[100,26.5]] },
      { t:"line", k:"str", p:[[29.7,53],[87.5,50]] },
      { t:"line", k:"str", p:[[0,37.5],[42,7.8]] },
      { t:"haeuser", p:[[42,30],[47,37.5],[50,38.3],[47,4.7],[52,5],[72,22],[87.5,28],[92,34],[94,42],[80,47],[4.7,22.7],[17.2,19.5],[32,6.2],[62,4],[70,8]] },
      { t:"lp", p:[[45,13],[62,10],[72,28],[62,42],[46,40]], lx:53, ly:36 },
      { t:"falt", x:63, y:13, w:5, h:5 },
      { t:"volte", c:"o", ab:[37.5,22.7], p:[[37.5,22.7],[36,27],[41.4,50],[64,41.4],[65.6,37.5],[63.3,33]] },
      { t:"volte", c:"b", ab:[79,30.5], p:[[79,30.5],[66,9.4],[53,7.8],[52.5,15],[56.5,21]] },
      { t:"haus", x:72, y:21, l:"P" }, { t:"ziel", x:59.4, y:28.6 },
    ], tx:["Bei Talwind landest du in leichtem Lee, Zielpunkt auf Höhe Parkplatz.", "Je näher am Faltplatz, desto weniger Gegenwind: Gleitwinkel wird flach."] },
  ],
  s_montlingen: [
    { n:"Montlinger Schwamm", ld:[47.32956,9.53616,420], h:77, leg:{ y:"Talwind / Bise", g:"wenig Wind / Westtendenz" }, el:[
      { t:"wald", p:[[0,58],[12,62],[25,77],[0,77]] }, { t:"wald", p:[[75,70],[100,64],[100,77],[80,77]] },
      { t:"line", k:"str", p:[[35,0],[78,64],[86,77]] },
      { t:"line", k:"str", p:[[40.6,65.6],[78,64]] },
      { t:"line", k:"str", p:[[54.7,73.4],[100,51.6]] },
      { t:"line", k:"str", p:[[7.8,31],[15.6,51.6],[26.6,73.4]] },
      { t:"line", k:"str", p:[[9.4,28],[43.8,7.8]] },
      { t:"line", k:"str", p:[[93.8,0],[97,51.6]] },
      { t:"haeuser", p:[[49,3],[52,6],[50,9],[87.5,19.5],[92,11.7],[6,17],[8,19],[26,1]] },
      { t:"lp", p:[[38.3,49.7],[65.6,47.7],[77.3,63.3],[40.6,65.6]], lx:55, ly:62 }, { t:"ziel", x:58.6, y:55.1 },
      { t:"faltp", p:[[65.6,47],[68,46],[78.5,62],[76.5,63.5]] },
      { t:"wind", c:"y", p:[[63.3,13.3],[56.3,18.8]] },
      { t:"wind", c:"g", p:[[45.3,18],[54,19.5]] },
      { t:"volte", c:"y", ab:[64.4,31.2], p:[[64.4,31.2],[60,33],[27.3,47],[32,58.6],[54.7,55.5]] },
      { t:"volte", c:"g", ab:[49.7,34], p:[[49.7,34],[52,26.6],[76.6,20.3],[81.6,52.3],[62.5,54.7]] },
    ], tx:["Sehr gutes Bisen-Fluggebiet.", "Faltplatz der Strasse entlang, Durchgang für den Anflug frei lassen."] },
  ],
  s_grabs: [
    { n:"Landeplatz Grabs", ld:[47.17655,9.45543,446], h:68, leg:{ r:"Talwind (Rechtsvolte)", y:"Bergwind" }, el:[
      { t:"zone", p:[[0,31],[19.5,31],[28,68],[0,68]], l:"Überflugverbot Villen", lx:12, ly:52, rot:-90 },
      { t:"acker", p:[[43.8,12.5],[57.8,12.5],[59.4,53],[45,53]] },
      { t:"acker", p:[[66,45],[87,40],[100,55],[100,68],[75,68]] },
      { t:"line", k:"str", p:[[14.8,0],[16.4,29.7]] },
      { t:"line", k:"str", p:[[86.7,0],[87.5,45],[100,59]] },
      { t:"line", k:"str", p:[[40,68],[86,35]] },
      { t:"haeuser", p:[[90.6,49],[17,27],[22,29],[27,28],[53,54]] },
      { t:"lp", p:[[59.5,11],[85,11],[86,44],[73,47],[60,40]] },
      { t:"volte", c:"r", ab:[68.8,14], p:[[68.8,14],[81,22],[81,40],[73.4,45.3],[64.4,35.2]] },
      { t:"volte", c:"y", ab:[90,49], p:[[90,49],[87.5,36],[80,13.3],[65.6,12.5],[61.7,17],[63,33]] },
      { t:"ziel", x:64.4, y:35.2 },
    ], tx:["Sehr grosser Landeplatz: Volte nicht zu weit ziehen.", "Villen westlich nie überfliegen.", "Am Landeplatz gilt Fahrverbot."] },
  ],
  s_vaduz: [
    { n:"Landeplatz Vaduz", ld:[47.12756,9.52166,455], h:80, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,8.8],[90,8.2]] },
      { t:"line", k:"str", p:[[35,69.5],[86,69]] },
      { t:"line", k:"str", p:[[86,0],[86,80]] },
      { t:"line", k:"bach", p:[[25,0],[27,40],[33,78]], l:"Bach" },
      { t:"line", k:"baum", p:[[62,12.5],[56,26],[50,41]], l:"Baumreihe" },
      { t:"acker", p:[[65,50],[81,50],[81,68],[65,68]] },
      { t:"haeuser", p:[[5,2.5],[7.5,15],[3,22],[19,47.5],[19,55],[21,62],[24,58],[24,74],[65,10.6],[88,30],[89,34],[92,40],[90,48],[95,55],[88,62],[92,70],[77,74],[46,13]] },
      { t:"zone", p:[[46.5,71.5],[72,71.5],[72,80],[46.5,80]], l:"Gefängnis", lx:59.2, ly:77 },
      { t:"haus", x:39, y:12.9, l:"Lampert-Dach" },
      { t:"block", p:[[38,71.6],[39.6,71.6],[39.6,79.2],[38,79.2]] }, { t:"block", p:[[40.6,71.6],[42.2,71.6],[42.2,79.2],[40.6,79.2]] }, { t:"block", p:[[43.2,71.6],[44.8,71.6],[44.8,79.2],[43.2,79.2]] },
      { t:"txt", x:36.4, y:76.6, l:"3 Tunnels", links:true },
      { t:"lp", p:[[56,19],[80,19],[80,41],[58,41]], lx:68, ly:38 },
      { t:"falt", x:80, y:31.5, w:4, h:6 },
      { t:"volte", c:"o", ab:[38.8,13.2], p:[[38.8,13.2],[31.3,18.5],[33,64.2],[39,68.5],[45,66],[62,49],[71,45],[71.5,31.5]] },
      { t:"volte", c:"b", ab:[41.4,75.4], p:[[41.4,75.4],[45.3,53.6],[63,15],[82.4,13.2],[72.5,30.5]] },
      { t:"ziel", x:72, y:31 },
    ], tx:["Talwind: Abbau über dem Lampert-Dach (Schriftzug auf dem Dach).", "Abbau über den drei Tunnels neben dem Gefängnis, danach früh nach Norden zum Landeplatz abdrehen.", "Nie über das Gefängnis fliegen.", "Volte nie hinter Hindernisse wie die Baumreihe legen.", "Zu tief? Nicht mit dem Beschleuniger retten, lieber früh neu einteilen."] },
  ],
  s_fanas: [
    { n:"Hanglandung", ld:[46.98824,9.66191,920], h:87, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[25,0],[60,3],[100,6]] },
      { t:"station", x:68, y:72, l:"Seilbahn Fanas", links:true },
      { t:"line", k:"str", p:[[45,58],[60,56],[70,62],[100,60]] },
      { t:"line", k:"str", p:[[30,82],[60,80],[100,78]] },
      { t:"wald", p:[[0,8],[8,6],[10,30],[0,35]] },
      { t:"haeuser", p:[[33,30],[49,20],[92,13.5],[93,40],[63,45],[70,47],[73,50],[78,52],[84,51],[88,55],[52,63],[58,62],[62,68],[80,68],[88,72],[60,84],[18,79],[8,82],[66,71]] },
      { t:"lp", p:[[27,12],[60,12],[62,30],[56,42],[28,45]], lx:50, ly:34 },
      { t:"falt", x:43, y:16, w:6, h:5 }, { t:"falt", x:33, y:34, w:6, h:5 },
      { t:"volte", c:"o", ab:[20.7,68.9], p:[[20.7,68.9],[26,75.9],[68.5,75.9],[69.4,24.4],[46,25.2]] },
      { t:"volte", c:"o", ab:[20.7,68.9], ast:5, p:[[20.7,68.9],[26,75.9],[68.5,75.9],[69.4,60],[69.4,52],[69.4,38.6],[39.4,39.3]] },
      { t:"volte", c:"b", ab:[67.3,72.4], p:[[67.3,72.4],[54,78],[8.6,77],[7.9,41.7],[33.8,39.6]] },
      { t:"ziel", x:43.2, y:25.3 }, { t:"ziel", x:36.6, y:39.4 },
    ], tx:["Am Hang hangparallel einteilen und früh gegen den Hang drehen."] },
    { n:"Landung im Tal (Schiers)", ld:[46.96552,9.69390,640], h:52, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"wald", p:[[0,49.5],[23,47.6],[46,45],[70,42.6],[100,39.6],[100,52],[0,52]] },
      { t:"line", k:"bach", p:[[0,46.6],[23,44.6],[46,42],[70,39.6],[100,36.6]], l:"Landquart" },
      { t:"line", k:"kabel", p:[[0,5.7],[50,5.2],[100,4.7]], l:"Bahn mit Fahrleitung!" },
      { t:"line", k:"str", p:[[100,19.3],[70,21.2],[39,23.4],[0,29.8]], l:"Autostrasse", lu:true },
      { t:"line", k:"str", p:[[46,16.8],[100,16.2]] },
      { t:"block", p:[[8.6,7],[12.6,7],[12.6,26.5],[8.6,26.5]] },
      { t:"txt", x:16.5, y:9.5, l:"erste grosse Halle" },
      { t:"block", p:[[30.3,28.4],[35.6,28.4],[35.6,32.6],[30.3,32.6]] },
      { t:"haeuser", p:[[48,1],[62,1.6],[76,1.2]] },
      { t:"lp", p:[[46.9,7.6],[80,7.2],[80,16],[46.9,16.6]], lx:72, ly:14.6 },
      { t:"volte", c:"o", ab:[10.6,14], p:[[10.6,14],[16,22],[24,26.3],[39,23.6],[70,21.6],[86,20.3],[88,15],[84,11],[61.3,11.8]] },
      { t:"volte", c:"b", ab:[90,11.5], p:[[90,11.5],[86,3.8],[60,3.6],[40,3.8],[36,8],[40,11.8],[55.5,11.9]] },
      { t:"ziel", x:58.4, y:11.9 },
    ], tx:["Talwind: Abbau über der ersten grossen Halle, Gegenanflug nach Osten über der Autostrasse, Queranflug nach Norden, Endanflug von Osten.", "Bergwind: Abbau im Osten über dem Feld, Gegenanflug nach Westen entlang der Bahn, Endanflug von Westen.", "Achtung Bahnlinie mit Fahrleitung: immer genug hoch darüber fliegen."] },
  ],
  s_ilanz: [
    { n:"Landeplatz Nord", ld:[46.77534,9.18923,700], h:70, leg:{ r:"Westwind / wenig Wind", b:"Talwind" }, el:[
      { t:"wald", p:[[0,0],[100,0],[100,15],[60,18],[30,12],[0,13]] },
      { t:"line", k:"str", p:[[0,19.5],[100,21]] },
      { t:"line", k:"str", p:[[0,58],[100,45]] },
      { t:"line", k:"str", p:[[22,24],[29,52]] },
      { t:"block", p:[[69,20.5],[81,20.5],[81,33],[69,33]], l:"Industrie" }, { t:"block", p:[[68.8,33.6],[79.7,33.6],[79.7,41.4],[68.8,41.4]], l:"" },
      { t:"haeuser", p:[[3,15],[10,13.5],[16,18],[20,22],[5,24],[12,28],[25,16],[30,19],[33.6,44.5],[88,25],[92,33]] },
      { t:"lp", p:[[40,22.8],[66,22.3],[66,38.5],[42,41]], lx:53, ly:36 }, { t:"ziel", x:58, y:24.5 },
      { t:"wind", c:"r", p:[[5.8,46.4],[18.1,46.4]] },
      { t:"wind", c:"b", p:[[94.6,56],[79.6,56]] },
      { t:"volte", c:"r", ab:[35.6,44.5], p:[[35.6,44.5],[65.6,42],[66.4,21.5],[61.5,23.6]] },
      { t:"volte", c:"b", ab:[73.4,26.6], p:[[73.4,26.6],[68,21.5],[41,21.5],[39.5,24],[41,26.2],[54.5,25.4]] },
    ], tx:["Diese Volte bei wenig Wind.", "Bei viel Talwind Rechtsvolte fliegen."] },
    { n:"Landeplatz Süd", ld:[46.78104,9.22143,705], h:67, leg:{ r:"Wind aus Südwest", b:"Talwind aus Nordost" }, el:[
      { t:"wald", p:[[0,0],[30,0],[25,15],[18,30],[10,45],[0,50]] },
      { t:"acker", p:[[76.5,9.4],[85,9.4],[91.4,33],[84,33]] },
      { t:"line", k:"str", p:[[4.7,66.4],[65.6,0]] },
      { t:"haeuser", p:[[51,10],[55,12],[57,16],[72.6,11.7],[64,2.3],[30,20],[34,22],[37,25],[33,28],[38,19],[31,64],[37.5,64],[72,56]] },
      { t:"lp", p:[[42,28.3],[54.7,27.3],[62.5,34.2],[54.7,46.9],[41,43.9]], lx:48, ly:31.5 },
      { t:"wind", c:"r", p:[[9.4,60],[23.4,54.7]] },
      { t:"wind", c:"b", p:[[93.8,46],[79.7,53]] },
      { t:"volte", c:"r", ab:[42.5,53], p:[[42.5,53],[75,39],[68.8,27.3],[62.5,15.6],[69,29.5],[53.9,35.6]] },
      { t:"volte", c:"b", ab:[72.3,35.6], p:[[72.3,35.6],[46.9,54.7],[38.3,42.2],[48.7,37.8]] },
      { t:"ziel", x:51.3, y:36.7 },
    ], tx:["Prüfungsgebiet, eher seltene Wetterlagen."] },
  ],
};
export const VFARBE = { o:"#e07a2e", g:"#3f9a5c", b:"#3b8fd9", r:"#c8352c", y:"#d9a521" };
const f1 = v => +v.toFixed(2);
const pkt = p => p.map(q => q.map(f1).join(",")).join(" ");
/* Weg mit abgerundeten Ecken */
function weg(p){
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 1; i < p.length; i++){
    const [x, y] = p[i];
    if (i === p.length - 1){ d += ` L${f1(x)},${f1(y)}`; break; }
    const [ax, ay] = p[i - 1], [bx, by] = p[i + 1];
    const l1 = Math.hypot(x - ax, y - ay), l2 = Math.hypot(bx - x, by - y), r = Math.min(4, l1 / 2, l2 / 2);
    d += ` L${f1(x - (x - ax) / l1 * r)},${f1(y - (y - ay) / l1 * r)} Q${f1(x)},${f1(y)} ${f1(x + (bx - x) / l2 * r)},${f1(y + (by - y) / l2 * r)}`;
  }
  return d;
}
function spitze(p, gr = 2.6){
  const [ax, ay] = p[p.length - 2], [bx, by] = p[p.length - 1];
  const l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l;
  const cx = bx - ux * gr, cy = by - uy * gr;
  return pkt([[bx, by], [cx - uy * gr * .55, cy + ux * gr * .55], [cx + uy * gr * .55, cy - ux * gr * .55]]);
}
/* Flugweg mit Abbau: zwei Kreise im Abbauraum, dann die Volte (Pipo 2026-12-02 «Animation für das Abbauen, drehen») */
/* Drehsinn der Volte (Pipo 2026-12-02: «nicht immer gleich drehen, voltenabhängig rechts oder links»):
   Summe der Richtungswechsel entlang des Wegs; im SVG (y nach unten) heisst positiv = Rechtsvolte */
function rechtsVolte(p){
  let s = 0;
  for (let i = 1; i < p.length - 1; i++){
    const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]), b = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
    let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; s += d;
  }
  return s >= 0;
}
/* Ausflug aus dem Abbauraum (Pipo 2026-12-02: «flüssig aus dem Abbauen heraus, Strich trifft den gestrichelten Kreis auf der richtigen Seite»):
   Tangentenpunkt am Kreis, an dem ein Schirm mit dem Drehsinn der Volte den Kreis Richtung nächstem Wegpunkt verlässt */
const AB_R = 4.6;
function ausflug(e){
  const [cx, cy] = e.ab, re = rechtsVolte(e.p);
  const k = e.p.findIndex(q => Math.hypot(q[0] - cx, q[1] - cy) > AB_R + .8);
  const [nx, ny] = k >= 0 ? e.p[k] : [cx, cy - 10], D = Math.hypot(nx - cx, ny - cy), tn = Math.atan2(ny - cy, nx - cx), al = Math.acos(Math.min(1, AB_R / D));
  let best = null;
  for (const ph of [tn + al, tn - al]){
    const tx = cx + AB_R * Math.cos(ph), ty = cy + AB_R * Math.sin(ph);
    const sg = re ? 1 : -1, vx = -sg * Math.sin(ph), vy = sg * Math.cos(ph); /* Flugrichtung am Kreis (im SVG: Winkel wächst = Rechtsdrehung) */
    const g = ((nx - tx) * vx + (ny - ty) * vy) / Math.hypot(nx - tx, ny - ty);
    if (!best || g > best.g) best = { g, ph, t:[tx, ty] };
  }
  return { t:best.t, ph:best.ph, re, rest:k >= 0 ? e.p.slice(k) : e.p.slice(-1) };
}
/* Schirm: genau zwei Kreise im Abbauraum (zusammen ~3 s), danach gleichmässig bis zum Landeplatz (Pipo: sonst zu lang) */
const KREIS_S = 3, TEMPO = 11;
function flugAnim(e, d, i){
  const beginn = (1.2 + i * .6 + (e.ast ? 4 : 0)).toFixed(1);
  if (!e.ab) return `<animateMotion dur="${(5 + e.p.length * .5).toFixed(1)}s" begin="${beginn}s" repeatCount="indefinite" rotate="0" path="${d}" calcMode="linear"/>`;
  const a = ausflug(e), rest = [a.t, ...a.rest];
  let lr = 0; for (let k = 1; k < rest.length; k++) lr += Math.hypot(rest[k][0] - rest[k - 1][0], rest[k][1] - rest[k - 1][1]);
  const lk = 2 * 2 * Math.PI * AB_R, dur = KREIS_S + lr / TEMPO, kp = (lk / (lk + lr)).toFixed(3), kt = (KREIS_S / dur).toFixed(3);
  return `<animateMotion dur="${dur.toFixed(1)}s" begin="${beginn}s" repeatCount="indefinite" rotate="0" path="${abbauWeg(e)}" keyPoints="0;${kp};1" keyTimes="0;${kt};1" calcMode="linear"/>`;
}
function abbauWeg(e){
  const [cx, cy] = e.ab, a = ausflug(e), sw = a.re ? 1 : 0, o = a.t, u = [2 * cx - o[0], 2 * cy - o[1]], r = AB_R;
  const kreis = `M${f1(o[0])},${f1(o[1])} A${r},${r} 0 1 ${sw} ${f1(u[0])},${f1(u[1])} A${r},${r} 0 1 ${sw} ${f1(o[0])},${f1(o[1])}`;
  return kreis + " " + kreis.replace(/^M[^A]*/, "") + " " + weg([o, ...a.rest]).replace(/^M[^ ]*/, "");
}
const schwer = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
/* Gleitschirm-Figur für die Flug-Animation */
const SCHIRM = `<g class="vo-gs" transform="translate(0,-1.2)"><path d="M-3.6,-1.2 Q0,-4.6 3.6,-1.2 Q0,-2.6 -3.6,-1.2Z"/><path d="M-3.3,-1.4 L0,1.8 L3.3,-1.4" class="ln"/><circle r=".85" cy="2"/></g>`;
export function volteSvg(v, ruhig, bestC, bild){
  const h = v.h || 75, x0 = v.x0 || 0; let n = 0, fl = 0;
  const unten = [], oben = [];
  for (const e of v.el){
    if (e.t === "acker" || (bild && (e.t === "wald" || e.t === "haeuser"))) continue; // Pipo 2026-12-02: schlicht, ohne Äcker und Kartenbild
    if (e.t === "zone"){ const [x, y] = e.lx != null ? [e.lx, e.ly] : schwer(e.p);
      unten.push(`<polygon class="vo-zone" points="${pkt(e.p)}"/>` + (e.l ? `<text class="vo-zt" transform="translate(${f1(x)},${f1(y)})${e.rot ? ` rotate(${e.rot})` : ""}">${e.l}</text>` : "")); }
    else if (e.t === "lp"){ const [x, y] = schwer(e.p), fl = Math.abs(e.p.reduce((a, q, i) => { const r = e.p[(i + 1) % e.p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
      unten.push(`<polygon class="vo-lp" points="${pkt(e.p)}"/>` + `<text class="vo-lt" x="${f1(e.lx != null ? e.lx : x)}" y="${f1(e.ly != null ? e.ly : y)}">Landeplatz</text>`); }
    else if (e.t === "line"){ const [ax, ay] = e.p[0], [bx, by] = e.p[1];
      let w = Math.atan2(by - ay, bx - ax) * 180 / Math.PI; if (w > 90) w -= 180; if (w < -90) w += 180;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      unten.push(`<polyline class="vo-${e.k}" points="${pkt(e.p)}"/>` + (e.l ? `<text class="vo-st${e.k === "kabel" ? " vo-warn" : ""}" transform="translate(${f1(mx)},${f1(my)}) rotate(${f1(w)})" dy="${e.lu ? 2.8 : -1.2}">${e.l}</text>` : "")); }
    else if (e.t === "wald") unten.unshift(`<polygon class="vo-wald" points="${pkt(e.p)}"/>`);
    else if (e.t === "acker") unten.unshift(`<polygon class="vo-acker" points="${pkt(e.p)}"/>`);
    else if (e.t === "txt") unten.push(`<text class="vo-ht" x="${e.x}" y="${e.y}"${e.links ? ' text-anchor="end"' : ""}>${e.l}</text>`);
    else if (e.t === "block"){ const [x, y] = schwer(e.p); unten.push(`<polygon class="vo-block" points="${pkt(e.p)}"/>` + (e.l ? `<text class="vo-ht" x="${f1(x)}" y="${f1(y + 1)}" text-anchor="middle">${e.l}</text>` : "")); }
    else if (e.t === "haeuser") unten.push(e.p.map(([x, y]) => `<rect class="vo-haus2" x="${f1(x - 1.3)}" y="${f1(y - 1)}" width="2.6" height="2" rx=".3"/>`).join(""));
    else if (e.t === "faltp") unten.push(`<polygon class="vo-falt" points="${pkt(e.p)}"/>`);
    else if (e.t === "station") oben.push(`<g class="vo-station" transform="translate(${e.x},${e.y})"><rect x="-2" y="-2" width="4" height="4" rx=".8"/><path d="M-1.2,-.4 h2.4 M0,-1.4 v-1.4 M-2.6,-3 L2.6,-2.6"/><text x="${e.links ? -3.2 : 3.2}" y="1"${e.links ? ' text-anchor="end"' : ""}>${e.l}</text></g>`);
    else if (e.t === "haus" && bild){ if (e.l) unten.push(`<rect class="vo-haus" x="${e.x - 1.2}" y="${e.y - 1.2}" width="2.4" height="2.4" rx=".4"/><text class="vo-ht" x="${e.links ? e.x - 2.6 : e.x + 2.6}" y="${e.y + 1}"${e.links ? ' text-anchor="end"' : ""}>${e.l}</text>`); }
    else if (e.t === "haus") unten.push(`<rect class="vo-haus" x="${e.x - 1.6}" y="${e.y - 1.6}" width="3.2" height="3.2" rx=".5"/>${e.l ? `<text class="vo-ht" x="${e.links ? e.x - 2.6 : e.x + 2.6}" y="${e.y + 1}"${e.links ? ' text-anchor="end"' : ""}>${e.l}</text>` : ""}`);
    else if (e.t === "falt") unten.push(`<rect class="vo-falt" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="1"/><text class="vo-ft" x="${e.x + e.w / 2}" y="${e.y + e.h + 3}">Falten</text>`);
    else if (e.t === "sack") oben.push(`<g class="vo-sack" transform="translate(${e.x},${e.y})"><line y1="0" y2="-4"/><path d="M0,-4 L4,-3.4 L4,-2.2 L0,-1.6Z"/></g>`);
    else if (e.t === "wind") oben.push(`<g class="vo-wind" style="--c:${VFARBE[e.c]};--i:${fl++}"><path d="${weg(e.p)}"/><polygon points="${spitze(e.p, 3.6)}"/></g>`);
    else if (e.t === "abbau") oben.push(`<circle class="vo-ab vo-ab-solo" style="--c:${VFARBE[e.c]};--i:0" cx="${e.x}" cy="${e.y}" r="4.6"/>`);
    else if (e.t === "ziel") oben.push(`<g class="vo-ziel" transform="translate(${e.x},${e.y})"><circle r="2.4"/><circle r="1"/></g>`);
    else if (e.t === "volte"){
      /* ast = Abzweigung (z. B. Fanas, zweiter Endanflug): nur der Ast ab p[ast-1] wird gezeichnet, der Schirm fliegt trotzdem ab dem Abbauraum */
      const c = VFARBE[e.c], d = e.ast ? weg(e.p.slice(e.ast - 1)) : e.ab ? weg([ausflug(e).t, ...ausflug(e).rest]) : weg(e.p), i = n++;
      oben.push(`<g class="vo-v${bestC ? (e.c === bestC ? " vo-best" : " vo-blass") : ""}" style="--c:${c};--i:${i}">` +
        (e.ab && !e.ast ? `<circle class="vo-ab${rechtsVolte(e.p) ? "" : " vo-links"}" cx="${e.ab[0]}" cy="${e.ab[1]}" r="4.6"/>` : "") +
        `<path class="vo-bahn" d="${d}" pathLength="1"/><polygon class="vo-sp" points="${spitze(e.p)}"/>` +
        (ruhig ? "" : `<g class="vo-flieger">${SCHIRM}${flugAnim(e, d, i)}</g>`) +
        `</g>`);
    }
  }
  return `<svg class="vo-svg${bild ? " vo-mitbild" : ""}" viewBox="${x0} 0 ${100 - x0} ${h}" role="img" aria-label="Volte ${v.n}">
    <defs><pattern id="voSchraff" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="2.4" class="vo-schr"/></pattern></defs>
    <rect class="vo-grund" x="${x0}" width="${100 - x0}" height="${h}" rx="3"/>${bild ? `<image class="vo-karte" href="${bild}" x="0" y="0" width="100" height="${h}" preserveAspectRatio="none"/>` : ""}
    ${unten.join("")}${oben.join("")}
    <g class="vo-nord" transform="translate(95,${h - 9})"><path d="M0,-4 L2,1.5 L0,.5 L-2,1.5Z"/><text y="5.5">N</text></g>
  </svg>`;
}
export function volteLegende(v){
  return Object.entries(v.leg || {}).map(([c, t]) => `<span class="vo-chip"><i style="background:${VFARBE[c]}"></i>${t}</span>`).join("");
}

/* Beste Volte jetzt (Pipo 2026-12-02): Endanflug gegen den gemessenen Wind am Landeplatz.
   Endanflug-Richtung = letzte Strecke der Volte (Skizze genordet); Wind kommt aus dieser Richtung, wenn man gegen ihn landet. */
const kurs = p => { const [ax, ay] = p[p.length - 2], [bx, by] = p[p.length - 1]; return (Math.atan2(bx - ax, -(by - ay)) * 180 / Math.PI + 360) % 360; };
const wdiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
export function volteWahl(v, wind, std){
  const vs = v.el.filter(e => e.t === "volte").map((e, i) => ({ i, c:e.c, kurs:kurs(e.p), leg:(v.leg || {})[e.c] || "" }));
  if (!vs.length || !wind) return null;
  const tag = std >= 10 && std < 18;
  const vorzug = x => /wenig/i.test(x.leg) && wind.w < 5 ? 3 : /talwind/i.test(x.leg) ? (tag ? 2 : 0) : /bergwind/i.test(x.leg) ? (tag ? 0 : 2) : 1;
  let best;
  if (wind.w < 5 || wind.dir == null) best = [...vs].sort((a, b) => vorzug(b) - vorzug(a))[0];
  else {
    const m = vs.map(x => ({ ...x, d:wdiff(x.kurs, wind.dir) })).sort((a, b) => a.d - b.d);
    best = m.filter(x => x.d <= m[0].d + 20).sort((a, b) => vorzug(b) - vorzug(a) || a.d - b.d)[0];
    best.gegen = best.d;
  }
  return best;
}
