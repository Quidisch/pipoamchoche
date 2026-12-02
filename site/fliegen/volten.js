/* Volten der Schul-Landeplätze (Pipo 2026-12-02): eigene, vereinfachte Skizzen nach den Volten-Bildern der Flugschule,
   eigene Worte, kein Originaltext. Koordinaten 0–100 (Breite), Norden oben. Massgebend bleiben Flugschule und Tafel vor Ort.
   Elemente: zone (Sperr-/Verbotsgebiet), lp (Landeplatz), line (Strasse/Seilbahn/Bahn), haus, sack (Windsack), falt (Faltplatz),
   wind (Pfeil: woher der Wind kommt), volte (Abbau-Kreis ab + Flugweg p, letzter Punkt = Pfeilspitze), ziel (Zielpunkt). */
const KRON_BASIS = [
  { t:"zone", p:[[0,0],[64,0],[64,10.5],[30,20],[26,22],[24,75],[0,75]], l:"Sperrzone Seilbahn", lx:11, ly:52, rot:-90 },
  { t:"line", k:"bahn", p:[[21,10],[19,75]], l:"Seilbahn" },
  { t:"line", k:"str", p:[[64.7,1.8],[82,27],[83,75]], l:"Strasse" },
  { t:"wind", c:"o", p:[[2.8,13.5],[17.2,19.3]] },
  { t:"wind", c:"g", p:[[94.6,10],[77,15.3]] },
  { t:"wind", c:"b", p:[[85,55.4],[76.6,44.8]] },
];
const KRON_LEG = { o:"Talwind (häufig)", g:"Gontenwind / Bise (häufig)", b:"Bergwind (selten)" };
export const VOLTEN = {
  s_kronberg: [
    { n:"Landeplatz Jakobsbad", leg:KRON_LEG, el:[...KRON_BASIS,
      { t:"haus", x:41, y:29.3, l:"Stall" },
      { t:"lp", p:[[25.5,40],[37.6,31.5],[54.8,47.5],[29.9,65.9]] },
      { t:"volte", c:"g", ab:[43.5,31.5], p:[[43.5,31.5],[62.2,55.4],[38.8,71.6],[31.9,48.3],[37.1,44.8]] },
      { t:"volte", c:"o", ab:[47.1,34.3], p:[[47.1,34.3],[61.5,53.6],[50.1,61.5],[40.1,44.8]] },
      { t:"volte", c:"b", ab:[70.8,30.4], p:[[70.8,30.4],[65.5,17],[50,19.5],[38,24.5],[33,30],[38.3,43]] },
    ], tx:["Sperrzone rund um die Seilbahn nie überfliegen.", "Abbauraum je nach Wind wählen, Endanflug immer gegen den Wind."] },
    { n:"Kleiner Landeplatz", leg:KRON_LEG, el:[...KRON_BASIS,
      { t:"haus", x:41, y:29.3, l:"Stall" },
      { t:"lp", p:[[26,25],[34.8,19.8],[39.2,32.9],[31.3,36.7]] },
      { t:"volte", c:"g", ab:[47,31], p:[[47,31],[56.8,48.7],[34.8,67],[30.4,34.6],[33.7,27.6]] },
      { t:"volte", c:"o", ab:[41.8,31], p:[[41.8,31],[55,47],[44.5,55.7],[33,30.2]] },
      { t:"volte", c:"b", ab:[70.8,30.4], p:[[70.8,30.4],[65.5,17],[50,19.5],[40,23.5],[31,27],[31,33]] },
    ], tx:["Landeplatz liegt in einer Sackgasse: nicht zu hoch anfliegen.", "Sperrzone Seilbahn bleibt tabu."] },
    { n:"Oben beim Stall", h:68, leg:KRON_LEG, el:[
      { t:"zone", p:[[0,0],[21,0],[21,68],[0,68]], l:"Sperrzone Seilbahn", lx:10, ly:40, rot:-90 },
      { t:"line", k:"bahn", p:[[18,0],[18,68]], l:"Seilbahn" },
      { t:"line", k:"str", p:[[59.4,1.2],[75.2,17],[80.5,55.7]], l:"Strasse" },
      { t:"wind", c:"o", p:[[3.2,10],[17.2,15.3]] },
      { t:"wind", c:"g", p:[[88.4,6.5],[73.5,10.9]] },
      { t:"wind", c:"b", p:[[80.5,50.6],[72.6,39.2]] },
      { t:"lp", p:[[36.6,11.8],[44.5,18.8],[41,22.3],[35.9,18.5]] },
      { t:"falt", x:31, y:4, w:6, h:6 },
      { t:"haus", x:38.7, y:26, l:"Stall" },
      { t:"volte", c:"g", ab:[38.7,24.4], p:[[38.7,24.4],[53.2,40.6],[29.5,59.4],[26.9,24.2],[37.4,18.4]] },
      { t:"volte", c:"o", ab:[38.7,24.4], p:[[38.7,24.4],[53.2,40.6],[61.9,19.9],[46.2,19.2]] },
    ], tx:["Kleiner Platz oben: Einteilung früh beginnen.", "Falten neben dem Landeplatz, Platz rasch frei machen."] },
  ],
  s_ebenalp: [
    { n:"Wasserauen bei Talwind", leg:{ o:"Talwind" }, el:[
      { t:"line", k:"bahn", p:[[22,62],[35,38],[62,8],[75,2]], l:"Bahn / Strasse" },
      { t:"volte", c:"o", ab:[61,10], p:[[61,10],[95,18],[96,28],[70,47],[52,62],[45,72],[40,68],[38,55],[44,40],[54,26]] },
      { t:"ziel", x:54, y:26 },
    ], tx:["Abbauraum zwischen Bach und Bahn.", "Gegenanflug höher als die Felswand halten."] },
    { n:"Wasserauen bei Bise", leg:{ g:"Bise", r:"Bise, kurzer Anflug" }, el:[
      { t:"line", k:"bahn", p:[[22,62],[35,38],[62,8],[75,2]], l:"Bahn / Strasse" },
      { t:"haus", x:35, y:40, l:"P" },
      { t:"volte", c:"g", ab:[51,59], p:[[51,59],[90,25],[66,9],[51,23]] },
      { t:"volte", c:"r", p:[[36,75],[32,55],[40,47],[42,40]] },
      { t:"ziel", x:51, y:23 },
    ], tx:["Bei Bise von Süden her einteilen.", "Gegenanflug höher als die Felswand halten."] },
  ],
  s_rorschach: [
    { n:"Landeplatz Goldach", h:74, leg:{ o:"Talwind (vom See)", b:"Bergwind" }, el:[
      { t:"zone", p:[[52.4,1],[100,1],[100,29.2]], l:"CTR Altenrhein", lx:84, ly:10 },
      { t:"line", k:"str", p:[[0,15],[29.5,30],[66.4,48.5],[100,64.3]], l:"Strasse" },
      { t:"line", k:"str", p:[[31.3,29.2],[55.9,1]] },
      { t:"lp", p:[[45,15],[70,15],[75,42],[48,42]] },
      { t:"haus", x:25.5, y:42, l:"P" },
      { t:"volte", c:"o", ab:[52.7,11.2], p:[[52.7,11.2],[62.9,15.1],[75,30],[73,45],[55,44],[40,32],[52,22]] },
      { t:"volte", c:"b", ab:[71.4,54.3], p:[[71.4,54.3],[55,46],[40,32],[52,22]] },
      { t:"ziel", x:52, y:22 },
    ], tx:["Bäume in der Platzmitte und Kandelaber beachten.", "Kontrollzone Altenrhein nicht berühren."] },
    { n:"Notlandeplatz", h:74, leg:{ r:"Talwind (vom See)", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,23.5],[100,23.5]], l:"Goldacherstrasse" },
      { t:"line", k:"str", p:[[26,23.5],[22,74]] },
      { t:"lp", p:[[28,27],[66,26],[69,50],[31,52]] },
      { t:"falt", x:50, y:45.5, w:7.5, h:2.5 },
      { t:"haus", x:46, y:56, l:"P nur am Wochenende" },
      { t:"volte", c:"r", ab:[61,29.5], p:[[61,29.5],[57,26.6],[29.5,26.6],[29.2,42.5],[47.5,42.7]] },
      { t:"volte", c:"b", ab:[40,28.5], p:[[40,28.5],[45,24.6],[66,24.6],[66.3,42.5],[50,43.1]] },
    ], tx:["Nur mit Ausnahmebewilligung und nur wenn nötig hier landen.", "Das Feld ist oft gepflügt.", "Parkieren nur am Wochenende."] },
  ],
  s_hoherkasten: [
    { n:"Landeplatz Brülisau", h:70, leg:{ r:"Talwind", y:"Bergwind / wenig Wind" }, el:[
      { t:"line", k:"bahn", p:[[25.1,50.6],[54.1,69]], l:"Seilbahn" },
      { t:"lp", p:[[42.7,24.3],[54.1,15.5],[58.5,33.2],[49.7,38.5]] },
      { t:"sack", x:57.6, y:23.4 },
      { t:"volte", c:"r", ab:[65.6,8.4], p:[[65.6,8.4],[88.4,40],[68.2,53.3],[51.5,29.5]] },
      { t:"volte", c:"y", ab:[89.6,48.8], p:[[89.6,48.8],[70.8,4],[46.4,16.5],[52,28]] },
      { t:"ziel", x:51.2, y:27.7 },
    ], tx:["Bei Talwind Rechtsvolte wegen der Seilbahn.", "Ab etwa 20 km/h auf den alten Landeplatz ausweichen.", "Lee hinter Baumreihe und Bauernhaus, Stacheldraht am Rand."] },
  ],
  s_stockberg: [
    { n:"Landeplatz Nesslau", h:69, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"lp", p:[[50,20],[66,22],[64,36],[52,34]] },
      { t:"falt", x:63, y:12.5, w:6, h:5 },
      { t:"volte", c:"o", ab:[37.4,21.6], p:[[37.4,21.6],[41.8,48.9],[65.6,39.2],[59.4,28.6]] },
      { t:"volte", c:"b", ab:[78.7,30.4], p:[[78.7,30.4],[63.3,7.6],[53.6,12],[57.6,23.4]] },
      { t:"ziel", x:59.4, y:28.6 },
    ], tx:["Bei Talwind landest du in leichtem Lee.", "Zielpunkt auf Höhe Parkplatz."] },
  ],
  s_montlingen: [
    { n:"Montlinger Schwamm", h:77, leg:{ y:"Talwind / Bise", g:"wenig Wind / West" }, el:[
      { t:"line", k:"str", p:[[35.7,0],[77.9,64.1]], l:"Strasse" },
      { t:"lp", p:[[38.3,49.2],[64.7,47.5],[77.9,64.1],[40.1,65]] },
      { t:"falt", x:66, y:52, w:8, h:6 },
      { t:"wind", c:"y", p:[[63.3,12.8],[56.6,18.5]] },
      { t:"volte", c:"y", ab:[64.3,30.8], p:[[64.3,30.8],[26.9,47.1],[31.3,58.3],[54.7,55.4]] },
      { t:"volte", c:"g", ab:[49.7,33.4], p:[[49.7,33.4],[76.6,20.7],[82.4,51],[62,54.2]] },
    ], tx:["Sehr gutes Bisen-Fluggebiet.", "Faltplatz entlang der Strasse."] },
  ],
  s_grabs: [
    { n:"Landeplatz Grabs", h:68, leg:{ r:"Talwind (Rechtsvolte)", y:"Bergwind" }, el:[
      { t:"zone", p:[[0,31.1],[19,31.1],[27.8,68],[0,68]], l:"Überflugverbot Villen", lx:10, ly:52 },
      { t:"lp", p:[[56,24],[70,24],[72,40],[58,40]] },
      { t:"volte", c:"r", ab:[68.5,14.4], p:[[68.5,14.4],[82.4,31.1],[74.5,45.2],[64.3,35.1]] },
      { t:"volte", c:"y", ab:[89.6,49], p:[[89.6,49],[86.6,33.7],[80.5,13.5],[62.1,17],[62.1,29.3]] },
      { t:"ziel", x:64.3, y:35.1 },
    ], tx:["Grosser Landeplatz.", "Villen westlich nie überfliegen."] },
  ],
  s_vaduz: [
    { n:"Landeplatz Vaduz", h:80, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,8.8],[90,8.2]], l:"Schliessaweg" },
      { t:"line", k:"str", p:[[35,69.5],[86,69]], l:"Neugutweg" },
      { t:"line", k:"str", p:[[86,0],[86,80]], l:"Alte Landstrasse" },
      { t:"line", k:"bach", p:[[25,0],[27,40],[33,78]], l:"Bach" },
      { t:"line", k:"baum", p:[[62,12.5],[56,26],[50,41]], l:"Baumreihe" },
      { t:"zone", p:[[16,58],[30,58],[30,76],[16,76]], l:"Gefängnis", lx:23, ly:67.5 },
      { t:"haus", x:39, y:12.9, l:"Lampert-Dach" },
      { t:"haus", x:41.3, y:75.5, l:"3 Tunnels" },
      { t:"lp", p:[[56,30],[80,30],[80,52],[58,52]] },
      { t:"falt", x:80, y:31.5, w:4, h:6 },
      { t:"volte", c:"o", ab:[38.8,13.2], p:[[38.8,13.2],[31.3,18.5],[33,64.2],[40,69.5],[73.3,70.3],[75,50],[74.3,42.7]] },
      { t:"volte", c:"b", ab:[41,72], p:[[41,72],[45.3,53.6],[63,15],[82.4,13.2],[73.6,36]] },
      { t:"ziel", x:74.4, y:42.5 },
    ], tx:["Talwind: Abbau über dem Lampert-Dach (Schriftzug auf dem Dach).", "Bergwind: Abbau über den drei Tunnels neben dem Gefängnis.", "Nie über das Gefängnis fliegen.", "Volte nie hinter Hindernisse wie die Baumreihe legen.", "Zu tief? Nicht mit dem Beschleuniger retten, lieber früh neu einteilen."] },
  ],
  s_fanas: [
    { n:"Hanglandung", h:87, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"falt", x:43, y:16, w:6, h:5 }, { t:"falt", x:33, y:34, w:6, h:5 },
      { t:"volte", c:"o", ab:[20.7,68.9], p:[[20.7,68.9],[26,75.9],[68.5,75.9],[69.4,24.4],[51.5,24.8]] },
      { t:"volte", c:"o", p:[[69.4,52],[69.4,38.6],[46,37.8]] },
      { t:"volte", c:"b", ab:[67.3,72.4], p:[[67.3,72.4],[54,78],[8.6,77],[7.9,41.7],[26.9,38.7]] },
      { t:"ziel", x:43.2, y:25.3 }, { t:"ziel", x:36.6, y:39.4 },
    ], tx:["Am Hang hangparallel einteilen und früh gegen den Hang drehen."] },
    { n:"Landung im Tal (Schiers)", h:71, leg:{ o:"Talwind", b:"Bergwind" }, el:[
      { t:"line", k:"str", p:[[0,13.5],[30,7.8],[55,8.3],[80,18],[100,25]], l:"Kantonsstrasse" },
      { t:"line", k:"kabel", p:[[0,16.2],[30,10.6],[55,11],[80,20.8],[100,28]], l:"Bahn mit Fahrleitung!" },
      { t:"line", k:"str", p:[[0,54.5],[50,56],[100,68]], l:"Feldweg" },
      { t:"line", k:"str", p:[[16,12],[10,55]] },
      { t:"haus", x:36.5, y:33, l:"" }, { t:"haus", x:40, y:33, l:"Schöpfe" }, { t:"haus", x:62, y:35, l:"" },
      { t:"falt", x:38, y:12.5, w:6, h:5 },
      { t:"volte", c:"b", ab:[65.2,23], p:[[65.2,23],[27.6,2.3],[23.2,25],[34.4,25.8]] },
      { t:"volte", c:"o", ab:[26,44.1], p:[[26,44.1],[40,48.7],[53.4,48.7],[54.5,30],[45.7,28.1]] },
      { t:"ziel", x:39.7, y:26.9 },
    ], tx:["Achtung Bahnlinie mit Fahrleitung entlang der Strasse: Bergwind-Volte genug hoch darüber.", "Abbauraum je nach Wind wechseln."] },
  ],
  s_ilanz: [
    { n:"Landeplatz Nord", h:70, leg:{ r:"Westwind / wenig Wind", b:"Talwind" }, el:[
      { t:"line", k:"str", p:[[0,21],[100,19.5]], l:"Strasse" },
      { t:"line", k:"str", p:[[10.2,54.7],[100,43.2]], l:"Hauptstrasse" },
      { t:"wind", c:"r", p:[[5.8,46.4],[18.1,46.4]] },
      { t:"wind", c:"b", p:[[94.6,56],[79.6,56]] },
      { t:"volte", c:"r", ab:[35.3,44.6], p:[[35.3,44.6],[64.7,42],[66.4,22.5],[56.8,24]] },
      { t:"volte", c:"b", ab:[72.6,26.5], p:[[72.6,26.5],[68,21.5],[40.5,21.5],[40.5,27],[60.3,26.8]] },
    ], tx:["Diese Volte bei wenig Wind.", "Bei viel Talwind Rechtsvolte fliegen."] },
    { n:"Landeplatz Süd", h:67, leg:{ r:"Wind aus Südwest", b:"Talwind aus Nordost" }, el:[
      { t:"line", k:"str", p:[[10.2,67.3],[64.7,0.5]], l:"Strasse" },
      { t:"wind", c:"r", p:[[9.3,59.6],[23.4,54.7]] },
      { t:"wind", c:"b", p:[[94.6,46.2],[80.5,53.2]] },
      { t:"volte", c:"r", ab:[42.7,52.9], p:[[42.7,52.9],[73,38],[62,15.5],[69,29.5],[56.2,35]] },
      { t:"volte", c:"b", ab:[72.2,35.7], p:[[72.2,35.7],[48.9,55],[39.2,44.5],[48,39.2]] },
      { t:"ziel", x:51.3, y:36.6 },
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
function abbauWeg(e){
  const [cx, cy] = e.ab, r = 3.2, o = [cx, cy - r], u = [cx, cy + r];
  const kreis = `M${f1(o[0])},${f1(o[1])} A${r},${r} 0 1 1 ${f1(u[0])},${f1(u[1])} A${r},${r} 0 1 1 ${f1(o[0])},${f1(o[1])}`;
  return kreis + " " + kreis.replace(/^M[^A]*/, "") + " " + weg([o, ...e.p.slice(1)]).replace(/^M[^ ]*/, "");
}
const schwer = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
/* Gleitschirm-Figur für die Flug-Animation */
const SCHIRM = `<g class="vo-gs" transform="translate(0,-1.2)"><path d="M-3.6,-1.2 Q0,-4.6 3.6,-1.2 Q0,-2.6 -3.6,-1.2Z"/><path d="M-3.3,-1.4 L0,1.8 L3.3,-1.4" class="ln"/><circle r=".85" cy="2"/></g>`;
export function volteSvg(v, ruhig, bestC){
  const h = v.h || 75; let n = 0, fl = 0;
  const unten = [], oben = [];
  for (const e of v.el){
    if (e.t === "zone"){ const [x, y] = e.lx != null ? [e.lx, e.ly] : schwer(e.p);
      unten.push(`<polygon class="vo-zone" points="${pkt(e.p)}"/>` + (e.l ? `<text class="vo-zt" transform="translate(${f1(x)},${f1(y)})${e.rot ? ` rotate(${e.rot})` : ""}">${e.l}</text>` : "")); }
    else if (e.t === "lp"){ const [x, y] = schwer(e.p); unten.push(`<polygon class="vo-lp" points="${pkt(e.p)}"/><text class="vo-lt" x="${f1(x)}" y="${f1(y)}">Landeplatz</text>`); }
    else if (e.t === "line"){ const [ax, ay] = e.p[0], [bx, by] = e.p[1];
      let w = Math.atan2(by - ay, bx - ax) * 180 / Math.PI; if (w > 90) w -= 180; if (w < -90) w += 180;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      unten.push(`<polyline class="vo-${e.k}" points="${pkt(e.p)}"/>` + (e.l ? `<text class="vo-st${e.k === "kabel" ? " vo-warn" : ""}" transform="translate(${f1(mx)},${f1(my)}) rotate(${f1(w)})" dy="-1.2">${e.l}</text>` : "")); }
    else if (e.t === "haus") unten.push(`<rect class="vo-haus" x="${e.x - 1.6}" y="${e.y - 1.6}" width="3.2" height="3.2" rx=".5"/>${e.l ? `<text class="vo-ht" x="${e.x + 2.6}" y="${e.y + 1}">${e.l}</text>` : ""}`);
    else if (e.t === "falt") unten.push(`<rect class="vo-falt" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="1"/><text class="vo-ft" x="${e.x + e.w / 2}" y="${e.y + e.h + 3}">Falten</text>`);
    else if (e.t === "sack") oben.push(`<g class="vo-sack" transform="translate(${e.x},${e.y})"><line y1="0" y2="-4"/><path d="M0,-4 L4,-3.4 L4,-2.2 L0,-1.6Z"/></g>`);
    else if (e.t === "wind") oben.push(`<g class="vo-wind" style="--c:${VFARBE[e.c]};--i:${fl++}"><path d="${weg(e.p)}"/><polygon points="${spitze(e.p, 3.6)}"/></g>`);
    else if (e.t === "ziel") oben.push(`<g class="vo-ziel" transform="translate(${e.x},${e.y})"><circle r="2.4"/><circle r="1"/></g>`);
    else if (e.t === "volte"){
      const c = VFARBE[e.c], d = weg(e.p), i = n++;
      oben.push(`<g class="vo-v${bestC ? (e.c === bestC ? " vo-best" : " vo-blass") : ""}" style="--c:${c};--i:${i}">` +
        (e.ab ? `<circle class="vo-ab" cx="${e.ab[0]}" cy="${e.ab[1]}" r="4.6"/>` : "") +
        `<path class="vo-bahn" d="${d}" pathLength="1"/><polygon class="vo-sp" points="${spitze(e.p)}"/>` +
        (ruhig ? "" : `<g class="vo-flieger">${SCHIRM}<animateMotion dur="${(5 + e.p.length * .5 + (e.ab ? 4 : 0)).toFixed(1)}s" begin="${(1.2 + i * .6).toFixed(1)}s" repeatCount="indefinite" rotate="0" path="${e.ab ? abbauWeg(e) : d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/></g>`) +
        `</g>`);
    }
  }
  return `<svg class="vo-svg" viewBox="0 0 100 ${h}" role="img" aria-label="Volte ${v.n}">
    <defs><pattern id="voSchraff" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="2.4" class="vo-schr"/></pattern></defs>
    <rect class="vo-grund" width="100" height="${h}" rx="3"/>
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
