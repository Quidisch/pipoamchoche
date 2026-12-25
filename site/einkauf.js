/* Einkaufsliste: Zutaten werden zu kaufbaren Produkten zusammengefasst, auf übliche
   Ladenpackungen aufgerundet und in der Reihenfolge eines typischen Migros-Rundgangs sortiert.
   Die Packungsgrössen sind Richtwerte (Migros-Sortiment), keine Preise oder Live-Daten. */

/* Reihenfolge im Laden: oben anfangen, unten an der Kasse ankommen. */
const GANG = ["Früchte & Gemüse", "Brot & Backwaren", "Fleisch, Wurst & Fisch", "Milchprodukte, Käse & Eier",
  "Backen: Mehl, Zucker & Co.", "Frühstück & Nüsse", "Teigwaren, Reis, Öl & Saucen", "Gewürze", "Getränke", "Tiefkühl", "Sonstiges"];

/* Weg durch die Filiale (Pipo): 1. Früchte & Gemüse, 2. Kühlregale & Frische (Milch, Fleisch/Wurst, Brot, Tiefkühl),
   3. Trockenware (Backen, Frühstück, Teigwaren, Gewürze, Getränke). Zahlen = Stellen in GANG, in Laufreihenfolge. */
const WEG = [0, 3, 2, 1, 9, 4, 5, 6, 7, 8, 10];
const RANG = WEG.reduce((m, g, i) => (m[g] = i, m), {});

/* Packung: per = Inhalt in Grundeinheit (g, ml oder Stück), label = wie eine Packung heisst.
   «klein» = kleine Menge aus einer Packung (Gewürze, Backpulver …): es reicht 1 Packung.
   null = Offenverkauf/Theke: genaue Menge, leicht aufgerundet. */
const P = (per, label, mehrzahl) => ({ per, label, mehrzahl });
const KLEIN = { klein: true };
/* [Muster (Kleinbuchstaben, ohne Umlaute), Produktname, Gang, Masseinheit, Packung, Gramm pro EL] */
const PRODUKTE = [
  /* Hüttenrezepte: zuerst die genaueren Muster */
  [/kartoffelstock/, "Kartoffelstock-Pulver", 6, null, KLEIN],
  /* Asiatisch (Pad Thai) */
  [/reisnudeln/, "Reisnudeln", 6, "g", P(250, "250 g")],
  [/tofu/, "Tofu", 3, "g", P(250, "250 g")],
  [/mungobohnensprossen|sojasprossen/, "Mungobohnensprossen", 0, "g", P(250, "250 g")],
  [/fischsauce/, "Fischsauce", 6, null, KLEIN],
  [/austernsauce/, "Austernsauce", 6, null, KLEIN],
  [/kurkuma/, "Kurkuma", 7, null, KLEIN],
  [/garam masala/, "Garam Masala", 7, null, KLEIN],
  /* Panettone */
  [/panettonemehl|panettone- oder manitobamehl|manitobamehl/, "Manitobamehl (Panettonemehl)", 4, "g", P(1000, "1 kg"), 10],
  [/panettone-papierform/, "Panettone-Papierformen", 4, null, KLEIN],
  [/^rosinen/, "Rosinen", 5, "g", P(250, "250 g")],
  [/^getrocknete cranberries|^cranberries, getrocknet/, "Getrocknete Cranberries", 5, "g", P(200, "200 g")],
  [/orange/, "Bio-Orangen", 0, "st", null],
  /* Italienisch */
  [/cannelloni/, "Cannelloni", 6, "g", P(250, "250 g")],
  [/spinat/, "Frischer Spinat", 0, "g", P(250, "250 g")],
  [/ricotta/, "Ricotta", 3, "g", P(250, "250 g")],
  [/guanciale/, "Guanciale", 2, "g", null],
  [/pecorino/, "Pecorino", 3, "g", P(100, "100 g")],
  [/mascarpone/, "Mascarpone", 3, "g", P(250, "250 g")],
  [/rucola/, "Rucola", 0, "g", P(100, "100 g")],
  [/lachs/, "Lachsfilet", 2, "g", null],
  [/sardellen/, "Frische Sardellen", 2, "g", null],
  [/bockshornklee/, "Bockshornkleeblätter, getrocknet", 7, null, KLEIN],
  [/korianderpulver|koriander, gemahlen|gemahlener koriander/, "Korianderpulver", 7, null, KLEIN],
  [/cashew/, "Cashewnüsse", 5, "g", P(200, "200 g")],
  [/passierte tomaten|passata/, "Passierte Tomaten", 6, "ml", P(500, "Packung (500 g)", "Packungen (500 g)")],
  [/erdnusse/, "Erdnüsse, ungesalzen", 5, "g", P(200, "200 g")],
  [/limette/, "Limetten", 0, "st", null],
  [/(burebrot|campagnard|huttenbrot|kartoffelbrot|multikorn|roggenbrot|zahringer)-mehl/, null, 4, "g", P(1000, "1 kg"), 10],
  [/grahammehl/, "Grahammehl", 4, "g", P(1000, "1 kg"), 10],
  [/sauerteigpulver|levit/, "Sauerteigpulver", 4, null, KLEIN],
  /* Sauerteig/Anstellgut: eigener aus dem Kühlschrank oder ein Stück von der Bäckerei */
  [/sauerteig|anstellgut|starter/, "Sauerteig (Anstellgut)", 1, null, KLEIN],
  [/apfelmus/, "Apfelmus", 5, "g", P(700, "Glas (700 g)", "Gläser (700 g)")],
  [/konfiture|gelee/, null, 5, "g", P(500, "Glas (500 g)", "Gläser (500 g)")],
  [/vanillezucker/, "Vanillezucker", 4, null, KLEIN],
  [/vanilleschote/, "Vanilleschote", 4, null, KLEIN],
  [/rahmhalter/, "Rahmhalter", 4, null, KLEIN],
  [/maizena/, "Maizena", 4, null, KLEIN],
  [/gelatine/, "Gelatine", 4, null, KLEIN],
  [/creme-pulver|flanpulver/, null, 4, null, KLEIN],
  [/kakaopulver/, "Kakaopulver", 4, null, KLEIN],
  [/milchschokolade/, "Milchschokolade", 4, "g", P(100, "Tafel (100 g)", "Tafeln (100 g)")],
  [/schokoladenglasur/, "Schokoladen-Kuchenglasur", 4, "g", P(125, "125 g")],
  [/gemahlene haselnusse/, "Gemahlene Haselnüsse", 4, "g", P(200, "200 g")],
  [/gemahlene mandeln/, "Gemahlene Mandeln", 4, "g", P(200, "200 g")],
  [/^haselnusse$/, "Haselnüsse, ganz", 4, "g", P(200, "200 g")],
  [/mandelsplitter/, "Mandelsplitter", 4, "g", P(100, "100 g")],
  [/kastanienpuree/, "Kastanienpüree", 3, "g", P(250, "250 g")],
  [/blatterteig/, "Blätterteig, ausgewallt", 3, "g", P(320, "Rolle (320 g)", "Rollen (320 g)")],
  [/vollrahm|schlagrahm/, "Vollrahm", 3, "ml", P(250, "2,5 dl")],
  [/\beiweiss/, "Eier", 3, "st", P(6, "6er-Pack")],
  [/reibkase/, "Reibkäse", 3, "g", P(120, "120 g")],
  [/^(wurziger )?kase$/, "Würziger Käse (z. B. Appenzeller)", 3, "g", P(200, "200 g")],
  [/rosti/, "Rösti (Beutel)", 3, "g", P(500, "Beutel (500 g)", "Beutel (500 g)")],
  [/kirsch/, "Kirsch", 8, null, KLEIN],
  [/weisswein/, "Weisswein", 8, "ml", P(750, "Flasche (75 cl)", "Flaschen (75 cl)")],
  [/espresso|^kaffee$/, "Kaffee", 5, null, KLEIN],
  [/aceto|balsamico/, "Aceto balsamico", 6, null, KLEIN],
  [/himbeeren/, "Himbeeren (tiefgekühlt)", 9, "g", P(500, "500 g")],
  [/beeren/, "Beeren", 0, "g", P(250, "Schale (250 g)", "Schalen (250 g)")],
  [/fruchtcocktail/, "Fruchtcocktail (Dose)", 6, "st", null],
  [/^fruchte/, "Früchte nach Saison", 0, "g", null],
  [/birne/, "Birnen", 0, "st", null],
  [/banane/, "Bananen", 0, "st", null],
  [/zucchetti/, "Zucchetti", 0, "g", null],
  [/aubergine/, "Auberginen", 0, "g", null],
  [/randen/, "Randen", 0, "g", null],
  [/rotkraut/, "Rotkraut", 0, "g", null],
  [/^gemuse$/, "Gemüse (Wirz, Mangold, Rüebli, Stangensellerie)", 0, "g", null],
  [/silberzwiebel/, "Silberzwiebeln", 6, null, KLEIN],
  [/safran/, "Safran", 7, null, KLEIN],
  [/nelke/, "Nelkenpulver", 7, null, KLEIN],
  [/gelberbsen/, "Gelberbsen", 6, "g", P(500, "500 g")],
  [/rote linsen/, "Rote Linsen", 6, "g", P(500, "500 g")],
  [/quinoa/, "Quinoa", 6, "g", P(500, "500 g")],
  [/pizzoccheri/, "Pizzoccheri", 6, "g", P(500, "500 g")],
  [/pelati/, "Pelati (Dose)", 6, "g", P(400, "Dose (400 g)", "Dosen (400 g)")],
  [/sultaninen/, "Sultaninen", 5, null, KLEIN],
  [/brotscheiben|hartes brot|brotwurfeli/, "Brot", 1, null, P(500, "Brot (500 g)", "Brote (500 g)")],
  [/semmeli/, "Semmeli", 1, "st", null],
  [/knoblauch/, "Knoblauch", 0, "st", P(10, "Knolle", "Knollen")],
  [/fruhlingszwiebel/, "Frühlingszwiebeln", 0, "st", P(6, "Bund", "Bund")],
  [/schalotte/, "Schalotten", 0, "st", null],
  [/zwiebel/, "Zwiebeln", 0, "st", null],
  [/kartoffel/, "Kartoffeln", 0, "st", null],
  [/rote peperoni/, "Rote Peperoni", 0, "st", null],
  [/gelbe peperoni/, "Gelbe Peperoni", 0, "st", null],
  [/sonnenblumenkerne|kurbis- und/, null, 5, null, KLEIN],
  [/salatkrauter|maggikraut|liebstockel/, "Salatkräuter (Maggikraut, Schnittlauch)", 0, null, P(1, "Bund", "Bund")],
  [/salat/, "Salat", 0, null, null],
  [/kurbis(?!kern)/, "Kürbis", 0, "g", null],
  [/apfel/, "Äpfel", 0, "g", null],
  [/avocado/, "Avocados", 0, "st", null],
  [/essiggurke/, "Essiggurken", 6, null, KLEIN],
  [/gurke/, "Gurke", 0, "st", null],
  [/karotte|ruebli/, "Rüebli", 0, null, null],
  [/knollensellerie|sellerie/, "Knollensellerie", 0, "st", null],
  [/lauch/, "Lauch", 0, "st", null],
  [/wirz/, "Wirz", 0, "st", null],
  [/tomate(?!npuree)/, "Tomaten", 0, "st", null],
  [/peperoncino/, "Peperoncino", 0, "st", null],
  [/peperoni/, "Peperoni", 0, "st", null],
  [/basilikum|thymian|salbei|koriander|rosmarin/, null, 0, null, P(1, "Bund", "Bund")],
  [/weisskabis/, "Weisskabis", 0, "g", null],
  [/mangold|krautstiel/, "Schnittmangold", 0, null, null],
  [/ingwer/, "Ingwer", 0, null, KLEIN],
  [/zitrone/, "Bio-Zitrone", 0, "el", P(3, "Stück", "Stück")],
  [/peterli/, "Peterli", 0, "bund", P(1, "Bund", "Bund")],
  [/schnittlauch/, "Schnittlauch", 0, "bund", P(1, "Bund", "Bund")],
  [/majoran/, "Majoran (frisch)", 0, "st", P(10, "Bund", "Bund")],
  [/brotchen/, "Burgerbrötchen", 1, "st", P(4, "4er-Pack")],
  [/toastbrot/, "Toastbrot", 1, "st", P(20, "Paket (500 g)", "Pakete (500 g)")],
  [/weissbrot/, "Weissbrot", 1, "g", P(500, "Brot (500 g)", "Brote (500 g)")],
  [/speck/, "Speckwürfeli", 2, "g", P(150, "150 g")],
  [/salsiz/, "Salsiz", 2, "st", P(2, "Paar", "Paar")],
  [/rind|hackfleisch|schwein/, null, 2, "g", null],
  [/poulet/, null, 2, "g", null],
  [/schinken/, "Schinken", 2, "g", null],
  [/kalbsfuss/, "Kalbsfuss (an der Theke bestellen)", 2, "st", null],
  [/butter|margarine|ghee/, "Butter", 3, "g", P(250, "250 g"), 15],
  [/halbrahm|rahm/, "Saucenhalbrahm", 3, "ml", P(250, "2,5 dl")],
  [/creme fraiche/, "Crème fraîche", 3, "g", P(200, "200 g")],
  [/griechischer joghurt/, "Griechischer Joghurt", 3, "g", P(150, "150 g")],
  [/joghurt/, "Naturjoghurt", 3, "g", P(180, "180 g")],
  [/quark/, "Quark", 3, "g", P(250, "250 g")],
  [/^milch$|^milch |milch,|milch \(|milchwasser/, "Milch", 3, "ml", P(1000, "1 l"), 15],
  [/bergkase/, "Bündner Bergkäse", 3, "g", P(200, "200 g")],
  [/alpkase/, "Alpkäse", 3, "g", P(200, "200 g")],
  [/parmesan/, "Parmesan", 3, "g", P(150, "150 g")],
  [/mozzarella/, "Mozzarella", 3, "g", P(125, "Kugel (125 g)", "Kugeln (125 g)")],
  [/\bei(er)?\b|eigelb/, "Eier", 3, "st", P(6, "6er-Pack")],
  [/trockenhefe/, "Trockenhefe", 4, "g", P(7, "Päckli (7 g)", "Päckli (7 g)"), 9],
  [/hefe/, "Frische Hefe", 3, "g", P(42, "Würfel (42 g)", "Würfel (42 g)")],
  [/zopfmehl/, "Zopfmehl", 4, "g", P(1000, "1 kg"), 10],
  [/knopflimehl/, "Knöpflimehl", 4, "g", P(1000, "1 kg"), 10],
  [/griess/, "Hartweizengriess", 4, "g", P(500, "500 g")],
  [/paniermehl/, "Paniermehl", 4, "g", P(200, "200 g")],
  [/ruchmehl/, "Ruchmehl", 4, "g", P(1000, "1 kg"), 10],
  [/roggenmehl/, "Roggenmehl", 4, "g", P(1000, "1 kg"), 10],
  [/dinkel.*vollkornmehl|dinkelvollkorn/, "Dinkel-Vollkornmehl", 4, "g", P(1000, "1 kg"), 10],
  [/dinkelmehl/, "Dinkelmehl", 4, "g", P(1000, "1 kg"), 10],
  [/pizzamehl/, "Pizzamehl (Typ 00)", 4, "g", P(1000, "1 kg"), 10],
  [/weissmehl|weizenmehl|^mehl/, "Weissmehl", 4, "g", P(1000, "1 kg"), 10],
  [/starke/, "Maisstärke", 4, null, KLEIN],
  [/puderzucker/, "Puderzucker", 4, "g", P(500, "500 g")],
  [/brauner zucker/, "Brauner Zucker", 4, "g", P(500, "500 g"), 12],
  [/zucker/, "Zucker", 4, "g", P(1000, "1 kg"), 12],
  [/backpulver/, "Backpulver", 4, null, KLEIN],
  [/natron/, "Natron", 4, null, KLEIN],
  [/vanilleextrakt/, "Vanilleextrakt", 4, null, KLEIN],
  [/mandelextrakt/, "Mandelextrakt", 4, null, KLEIN],
  [/schokoladenpulver/, "Schokoladenpulver", 4, null, KLEIN],
  [/schokolade/, "Dunkle Schokolade", 4, "g", P(100, "Tafel (100 g)", "Tafeln (100 g)")],
  [/mandelstifte/, "Mandelstifte", 4, "g", P(100, "100 g")],
  [/mandelblattchen/, "Mandelblättchen", 4, "g", P(100, "100 g")],
  [/nusse/, "Gehackte Nüsse", 4, "g", P(200, "200 g")],
  [/kokos/, "Kokosraspel", 4, "g", P(200, "200 g")],
  [/sesam(?!ol)/, "Sesam", 4, null, KLEIN],
  [/kurbiskerne/, "Kürbiskerne", 5, null, KLEIN],
  [/haferflocken/, "Haferflocken", 5, "g", P(500, "500 g")],
  [/honig/, "Honig", 5, "g", P(500, "500 g"), 20],
  [/cranberries|rosinen/, "Cranberries oder Rosinen", 5, null, KLEIN],
  [/weizenkeime|kleie/, "Weizenkeime oder Kleie", 5, null, KLEIN],
  [/teigwaren|maccheroni|spaghetti|tagliatelle|linguine|nudeln/, "Teigwaren", 6, "g", P(500, "500 g"), 15],
  [/reis/, "Reis", 6, "g", P(1000, "1 kg"), 15],
  [/rollgerste/, "Rollgerste", 6, "g", P(500, "500 g")],
  [/borlotti|bohnen/, "Borlottibohnen", 6, null, KLEIN],
  [/olivenol/, "Olivenöl", 6, "ml", P(500, "5 dl"), 15],
  [/sesamol/, "Sesamöl, geröstet", 6, null, KLEIN],
  [/raps|sonnenblumenol|pflanzenol|neutrales ol|^ol$|etwas ol/, "Rapsöl", 6, "ml", P(1000, "1 l"), 15],
  [/kapern/, "Kapern", 6, null, KLEIN],
  [/ketchup/, "Ketchup", 6, null, KLEIN],
  [/worcestershire/, "Worcestershire-Sauce", 6, null, KLEIN],
  [/sojasauce/, "Sojasauce", 6, null, KLEIN],
  [/bbq/, "BBQ-Sauce", 6, null, KLEIN],
  [/hot sauce/, "Hot Sauce", 6, null, KLEIN],
  [/tomatenpuree/, "Tomatenpüree", 6, "g", P(200, "Tube (200 g)", "Tuben (200 g)"), 15],
  [/bouillon/, "Gemüsebouillon (Pulver)", 6, null, KLEIN],
  [/bratenfond/, "Bratenfond", 6, null, KLEIN],
  [/essig/, "Essig", 6, null, KLEIN],
  [/mayonnaise/, "Mayonnaise", 6, null, KLEIN],
  [/senf/, "Senf", 6, null, KLEIN],
  [/sambal/, "Sambal Oelek", 6, null, KLEIN],
  [/maggi|flussigwurze/, "Maggi-Würze", 6, null, KLEIN],
  [/aromat|streuwurze/, "Aromat", 7, null, KLEIN],
  [/krautersalz/, "Kräutersalz", 7, null, KLEIN],
  [/zaatar|za.atar/, "Zaatar", 7, null, KLEIN],
  [/salz/, "Salz", 7, null, KLEIN],
  [/pfeffer(?!minz)|paprika|zimt|curry|chili|cayenne|kummel|muskat|lorbeer|gewurz/, null, 7, null, KLEIN],
  [/cognac|whisky/, "Cognac oder Whisky", 8, null, KLEIN],
  [/wein/, "Rotwein", 8, "ml", P(750, "Flasche (75 cl)", "Flaschen (75 cl)")],
  [/eiswurfel/, "Eiswürfel", 9, null, null],
];
const nk = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

/* Menge in Grundeinheit: Gewicht in g, Volumen in ml, sonst Stück. */
function grundmenge(q, u, gramPerEL){
  const f = { g:["g",1], kg:["g",1000], ml:["ml",1], dl:["ml",100], cl:["ml",10], l:["ml",1000],
    EL:["el",1], TL:["el",1/3], Bund:["bund",1], "":["st",1], "Stück":["st",1] }[u];
  if (!f) return null;
  if (f[0] === "el") return gramPerEL ? { dim:"g", q:q * f[1] * gramPerEL } : { dim:"el", q:q * f[1] };
  return { dim:f[0], q:q * f[1] };
}
const VORSATZ = /^(etwas|ca\.|einige|wenig)\s+|^[\d½¼¾–-]+\s+(messerspitzen?|prisen?|handvoll|zweige)\s+|^zweige\s+/i;
const gross = s => s.replace(/^\w/u, c => c.toUpperCase());
/* Teile ohne Nomen («fein gehackt», «in Stücken») zählen nicht als eigenes Produkt. */
const teile = name => name.replace(/\([^)]*\)/g, "").replace(/\s*·.*$/, "").split(/,|\bund\b/)
  .map(x => x.trim()).filter(x => /[A-ZÄÖÜ]/.test(x) && !/^(in|im|zum|zur|für|ohne|mit|von)\b/i.test(x));
function produktVon(name){
  const ohne = name.replace(/\s*·\s*Teil\s*\d+\s*$/i, "");
  const base = ohne.replace(/\([^)]*\)/g, "").split(",")[0].replace(/\s+/g, " ").replace(VORSATZ, "").trim();
  const b = nk(base);
  /* «Salz und Pfeffer», «Olivenöl, grobes Salz und Rosmarin»: mehrere Produkte, die Zeile bleibt wie im Rezept */
  const mehrere = teile(ohne).length > 1 || /\bund\b/.test(b);
  for (const [re, label, gang, dim, pack, gEL] of PRODUKTE){
    if (re.test(b)) return mehrere ? { name:gross(ohne.replace(/\s+nach Belieben/i, "")), gang, dim:null, pack:pack && pack.klein ? pack : null, gEL }
      : { name: label || gross(base), gang, dim, pack, gEL };
  }
  return { name:gross(mehrere ? ohne : base), gang:10, dim:null, pack:null };
}

/* Genaue Menge lesbar: 2200 g → 2,2 kg, 750 ml → 7,5 dl */
function mengeText(q, dim){
  const z = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace(".", ",");
  if (dim === "g") return q >= 1000 ? z(q / 1000, 2) + " kg" : Math.ceil(q) + " g";
  if (dim === "ml") return q >= 1000 ? z(q / 1000, 2) + " l" : q >= 100 ? z(q / 100) + " dl" : Math.ceil(q) + " ml";
  if (dim === "el") return z(q) + " EL";
  if (dim === "bund") return z(q) + " Bund";
  return z(q) + " Stück";
}
/* Was man im Laden nimmt: «3 × 1 kg», «2 Würfel (42 g)», «1 Packung», «5 Stück» */
function kaufText(it){
  if (it.q == null || !it.dim) return !it.pack ? "" : it.pack.klein ? "1 Packung" : it.pack.mehrzahl ? "1 " + it.pack.label : "1 × " + it.pack.label;
  if (it.pack && it.pack.klein) return "1 Packung";
  if (it.dim.startsWith("x:")) return fmtZahl(it.q) + " " + it.dim.slice(2);
  if (it.pack && it.pack.per && (!it.pdim || it.pdim === it.dim)){
    const n = Math.max(1, Math.ceil(it.q / it.pack.per - 0.02));
    return it.pack.mehrzahl ? n + " " + (n === 1 ? it.pack.label : it.pack.mehrzahl) : n + " × " + it.pack.label;
  }
  if (it.dim === "st") return Math.ceil(it.q - 0.02) + "";
  if (it.dim === "g") return it.q >= 1000 ? mengeText(Math.ceil(it.q / 50) * 50, "g") : Math.ceil(it.q / 10) * 10 + " g";
  return mengeText(it.q, it.dim);
}

/* Alle Rezepte der Liste zusammenzählen. shop = [{id, n}], n = gewünschte Personen/Stück. */
function einkaufPosten(shop, rezepte){
  const map = new Map();
  for (const { id, n } of shop){
    const r = rezepte.find(x => x.id === id); if (!r) continue;
    const k = n / r.serves;
    /* «Salz und Pfeffer», «Zimtzucker, Rosinen und Mandelstifte» ohne Menge: jedes Produkt einzeln */
    const zeilen = r.ing.flatMap(z => z[0] == null && teile(z[2]).length > 1 && !/-\s/.test(z[2]) ? teile(z[2]).map(t => [null, "", t.replace(VORSATZ, "").replace(/\s+nach Belieben/i, "")]) : [z]);
    for (const [q, u, name] of zeilen){
      const p = produktVon(name);
      let g = q == null ? null : grundmenge(q * k, u, p.gEL || (/^(g|ml)$/.test(p.dim) ? 15 : 0));   /* 1 EL ≈ 15 g/ml */
      if (g && p.dim && g.dim !== p.dim && /^(g|ml)$/.test(g.dim) && /^(g|ml)$/.test(p.dim)) g.dim = p.dim;  /* 1 ml ≈ 1 g */
      if (q != null && !g) g = { dim:"x:" + u, q:q * k };
      const key = nk(p.name) + "|" + (p.pack && p.pack.klein ? "klein" : g ? g.dim : "-");
      const it = map.get(key) || { key, name:p.name, gang:p.gang, pack:p.pack, pdim:p.dim, dim:g ? g.dim : null, q:g ? 0 : null, from:new Map() };
      if (g && it.dim && it.dim !== g.dim){ (it.mehr ||= {})[g.dim] = (it.mehr[g.dim] || 0) + g.q; }
      else if (g){ it.dim = g.dim; it.q = (it.q || 0) + g.q; }
      it.from.set(r.name, n + " " + (r.unit || (n === 1 ? "Person" : "Personen")));
      map.set(key, it);
    }
  }
  /* «Butter für die Form» ohne Menge gehört zur Butter mit Menge */
  for (const [key, it] of map) if (it.q == null){
    const mit = [...map.values()].find(x => x !== it && x.q != null && nk(x.name) === nk(it.name));
    if (mit){ it.from.forEach((v, k) => mit.from.set(k, v)); map.delete(key); }
  }
  return [...map.values()].map(it => ({ ...it, kauf:kaufText(it),
    genau: it.q == null ? "" : it.dim && it.dim.startsWith("x:") ? fmtZahl(it.q) + " " + it.dim.slice(2) : mengeText(it.q, it.dim) + Object.entries(it.mehr || {}).map(([d, q]) => " + " + (d.startsWith("x:") ? fmtZahl(q) + " " + d.slice(2) : mengeText(q, d))).join("") }))
    .sort((a, b) => RANG[a.gang] - RANG[b.gang] || a.name.localeCompare(b.name, "de"));
}
const fmtZahl = q => String(Math.round(q * 4) / 4).replace(".", ",");

/* Zeile für Bring!: gekaufte Menge vor dem Produkt («3 kg Weissmehl», «12 Eier», «2 Würfel Frische Hefe»).
   Kleine Mengen (Gewürze …) nur als Produktname. Bring! liest die Zahl am Anfang als Menge. */
const OHNE_BRING = /^wasser\b/i;
function bringZeile(it){
  return bringRoh(it).replace(/^(\d+),(\d)/, "$1.$2");   /* Bring! liest «1.8 kg», nicht «1,8 kg» */
}
function bringRoh(it){
  if (OHNE_BRING.test(it.name)) return "";
  if ((it.q == null || !it.dim) && it.pack && it.pack.per)
    return (it.pack.mehrzahl ? "1 " + it.pack.label.replace(/\s*\([^)]*\)/, "") : /er-Pack$/.test(it.pack.label) ? it.pack.per : it.pack.label) + " " + it.name;
  if (it.q == null || !it.dim || (it.pack && it.pack.klein)) return it.name;
  const p = it.pack;
  if (p && p.per && (!it.pdim || it.pdim === it.dim)){
    const n = Math.max(1, Math.ceil(it.q / p.per - 0.02));
    if (p.mehrzahl) return n + " " + (n === 1 ? p.label : p.mehrzahl).replace(/\s*\([^)]*\)/, "") + " " + it.name;
    if (/er-Pack$/.test(p.label)) return n * p.per + " " + it.name;
    return mengeText(n * p.per, it.dim).replace(/ Stück$/, "") + " " + it.name;
  }
  return kaufText(it) + " " + it.name;
}
