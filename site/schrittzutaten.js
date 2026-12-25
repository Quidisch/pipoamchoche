/* Welche Zutat gehört zu welchem Schritt? (Rezeptansicht und Kochmodus)
   Jede Zutat wird dem Schritt zugeordnet, in dem sie zum ersten Mal vorkommt. So steht die Menge genau dort,
   wo man sie braucht. Kommt eine Zutat zweimal vor (z. B. Butter für den Teig und zum Bestreichen), entscheidet
   die Zutatengruppe. Was nicht sicher zugeordnet werden kann, steht einfach nur in der Zutatenliste. */
const SZ_FUELL = new Set(["prise", "prisen", "messerspitze", "messerspitzen", "bund", "stueck", "belieben", "schale", "saft",
  "scheiben", "wuerfel", "wuerfeln", "streifen", "zweig", "zweige", "blatt", "blaetter", "typ", "art", "raum", "zimmertemperatur",
  "packung", "dose", "glas", "schuss", "spritzer", "handvoll", "rand", "form", "blech", "bestreichen", "bestaeuben", "garnieren"]);
/* Oberbegriffe, die in den Schritten statt der genauen Zutat stehen */
const SZ_AUCH = { rahm:["sahne"], ei:["eigelb", "eiweiss"], eigelb:["eigelbe"], kaese:["gruyere", "greyerzer", "sbrinz", "parmesan", "pecorino", "mozzarella", "emmentaler", "appenzeller", "raclette", "tilsiter"],
  fleisch:["steak", "huft", "poulet", "pouletbrust", "hackfleisch"], schokolade:["couverture", "kuvertuere"], teigwaren:["spaghetti", "tagliatelle", "cannelloni"], pasta:["spaghetti", "tagliatelle"],
  kraeuter:["petersilie", "schnittlauch", "basilikum", "thymian"], nuesse:["baumnuesse", "haselnuesse", "mandeln"], bouillon:["gemuesebouillon", "fleischbouillon", "huehnerbouillon"] };
/* Korrekturen von Hand: Rezept -> { Schritt (ab 1): [Nummern der Zutaten in «ing», ab 0] }.
   Wer bei diesen Rezepten Zutaten oder Schritte einfügt, muss die Nummern hier nachführen. */
const SZ_FEST = {
  "sauerteig-weizenbrot":{ 1:[0], 3:[6] }, "sauerteig-basler-brot":{ 2:[0], 3:[5] }, "pulled-beef-burger":{ 2:[7] },
  "vanille-granola":{ 2:[3], 3:[11] }, "beef-dumplings":{ 3:[5] }, "fladenbrot":{ 2:[3, 4, 5, 6, 7, 8], 6:[10] },
  "ciabatta":{ 8:[9] }, "capuns":{ 1:[5] }, "capuns-aus-dem-ofen":{ 4:[10] }, "kuerbissuppe":{ 3:[7] }, "rindstatar":{ 1:[0] },
  "buendner-gerstensuppe":{ 4:[7, 9] }, "minestrone":{ 3:[3, 4, 5, 6, 7, 8, 9], 4:[12], 5:[13] }, "salatsauce":{ 2:[7] },
  "knoepfli-spaetzli":{ 4:[5] }, "apfelstrudel":{ 3:[7] }, "muehlebrot":{ 1:[0, 1, 2, 3, 4, 5, 6, 7], 0:[8] },
  "manakish":{ 2:[3, 4, 5, 6, 7, 8], 5:[12] }, "linsen-dal":{ 4:[8], 5:[12] },
  "butter-chicken":{ 1:[1, 2, 3, 4, 5, 6, 7, 8, 9], 2:[11, 12], 5:[15, 16, 17, 18, 19, 20, 21], 11:[26] },
  "spaghetti-carbonara":{ 1:[1] }, "tagliatelle-lachs":{ 2:[5] }, "spaghetti-sardellen":{ 4:[7], 5:[5] },
  "grahambrot":{ 1:[0, 1, 2, 3, 4] }, "kartoffelbrot":{ 2:[0, 1, 2], 4:[3] }, "multikornbrot":{ 2:[0, 1, 2, 3], 4:[4] }, "roggenbrot":{ 2:[0, 1, 2, 3], 4:[4] },
  "zaehringerbrot":{ 1:[1, 2, 3] }, "brownies":{ 2:[1], 4:[6] }, "cremeschnitten":{ 10:[13] }, "fruechtekuchen":{ 2:[3], 7:[9] },
  "haselnusskuchen":{ 5:[7, 8, 9, 10, 11, 12, 13] }, "kastanienkuchen":{ 2:[3], 6:[9] }, "meringuierter-beerenkuchen":{ 2:[0] },
  "totenbeinli":{ 3:[7] }, "truffestorte":{ 3:[7] }, "zitronen-blechkuchen":{ 2:[0] }, "gelberbsensuppe":{ 3:[4] },
  "randensuppe":{ 6:[7], 7:[8] }, "kaeseschnitte":{ 1:[4] }, "roesti":{ 6:[4] }, "riz-casimir":{ 4:[6] }, "wirzrouladen":{ 3:[5, 9, 10] }, "mueesli":{ 2:[3], 3:[8] },
  "panettone":{ 2:[0, 1, 2], 5:[3, 4, 5, 6], 6:[7, 8], 7:[9, 10], 9:[11, 12], 11:[13], 14:[14, 15], 15:[16, 17, 18, 19], 18:[20], 19:[21] }
};
/* Zutaten, die auf mehrere Schritte verteilt werden: dort steht «insgesamt» vor der Menge */
const SZ_TEIL = { "gulasch":[10], "butter-chicken":[14, 23], "quinoa-braetlinge":[8], "doenerbrot":[6], "rueeblisuppe":[3], "riz-casimir":[6], "spaghetti-sardellen":[1], "panettone":[1, 2] };
const szNorm = x => x.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const szStamm = w => w.length > 4 ? w.replace(/(innen|en|er|es|em|e|n|s)$/, "") : w.replace(/(e|n|s)$/, m => w.length > 3 ? "" : m);
const szNomen = t => (t.match(/[A-ZÄÖÜ][\p{L}]+/gu) || []).map(szNorm).filter(w => !SZ_FUELL.has(w));
/* 3 = gleiches Wort, 2 = Kurzform («Fleisch» für «Rindfleisch»), 1 = Zusammensetzung («Butterwürfel»), 0 = nichts */
function szPasst(zutat, wort){
  const a = szStamm(zutat), b = szStamm(wort);
  if (a === b) return 3;
  if (zutat.length > wort.length && (wort.length >= 4 || wort === "oel") && (zutat.endsWith(wort) || (b.length >= 4 && a.endsWith(b)))) return 2;
  if (b.length >= 5 && zutat.startsWith(b)) return 2;                 /* «Knoblauch» für «Knoblauchzehen» */
  if ((SZ_AUCH[wort] || SZ_AUCH[b] || []).some(x => szStamm(x) === a)) return 2;
  if (a.length >= 4 && wort.startsWith(a)) return 1;
  return 0;
}
function schrittZutaten(r){
  const out = r.steps.map(() => []);
  const woerter = r.steps.map(szNomen);
  const zut = r.ing.map(([, , n]) => { const kern = n.replace(/\([^)]*\)/g, " ").replace(/·.*$/, ""); return szNomen(kern.split(",")[0]).length ? szNomen(kern.split(",")[0]) : szNomen(n); });
  const punkte = zut.map(z => woerter.map(ws => Math.max(0, ...z.flatMap(w => ws.map(x => szPasst(w, x))))));
  const erster = (p, ab, stufen = [2, 1]) => { for (const min of stufen){ const i = p.findIndex((v, k) => k >= ab && v >= min); if (i > -1) return i; } return -1; };
  const gleich = (i, j) => zut[i].some(a => zut[j].some(b => szPasst(a, b) >= 2 || szPasst(b, a) >= 2));
  const ziel = zut.map(() => -1);
  const doppelt = zut.map((_, i) => zut.some((_, j) => j !== i && r.ing[i][3] !== r.ing[j][3] && gleich(i, j)));
  zut.forEach((_, i) => { if (!doppelt[i]) ziel[i] = erster(punkte[i], 0); });
  /* Beginn einer Gruppe: der Schritt, der sie nennt («Für die Glasur …») */
  const beginn = g => { const gw = szNomen(g || "");
    return r.steps.findIndex(t => { const m = t.match(/\b[Ff]ür (?:den|die|das) ([^,.]*)/); return m && szNomen(m[1]).slice(0, 1).some(x => gw.some(w => szPasst(w, x) >= 2)); }); };
  const gruppen = [...new Set(r.ing.map(x => x[3]))], start = gruppen.map(beginn);
  zut.forEach((_, i) => { if (!doppelt[i]) return;
    const g = gruppen.indexOf(r.ing[i][3]);
    const vorher = Math.max(-1, ...zut.map((_, j) => j < i && doppelt[j] && gleich(i, j) && r.ing[j][3] !== r.ing[i][3] ? ziel[j] : -1));
    ziel[i] = erster(punkte[i], start[g] > -1 ? start[g] : vorher + 1, [1]); });
  /* «Alle Zutaten mischen»: was noch keinen Schritt hat, gehört dorthin (bei mehreren Gruppen nur, wenn der Schritt sie nennt) */
  r.steps.forEach((t, k) => { if (!/\b(alle|die|restlichen|übrigen)\s+((restlichen|übrigen|anderen)\s+)?Zutaten\b/i.test(t)) return;
    ziel.forEach((s, i) => { if (s < 0 && (gruppen.length === 1 || start[gruppen.indexOf(r.ing[i][3])] === k || (!start.includes(k) && r.ing[i][3] === gruppen[0]))) ziel[i] = k; }); });
  /* Von Hand festgelegt, wo die Automatik danebenliegt */
  const fest = SZ_FEST[r.id] || {}, teile = SZ_TEIL[r.id] || [];
  for (const k in fest) for (const i of fest[k]) ziel[i] = k - 1;
  ziel.forEach((s, i) => { if (out[s]) out[s].push({ i, teil:teile.includes(i) }); });
  return out;
}
