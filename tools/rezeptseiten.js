/* Erzeugt für jedes Rezept eine statische Seite /rezept/<id>/ mit schema.org-Rezeptdaten.
   Bring! (Rezept-Import) und Google lesen diese Seiten. Menschen werden per /rezept-weiter.js sofort ins Rezept
   der Website (/#rezept/<id>) geschickt; Bots und Bring! bleiben hier (kein serverseitiger Redirect, sonst fehlen die Daten).
   Läuft beim Veröffentlichen (deploy.yml), die Seiten werden nicht eingecheckt. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "site");
const src = fs.readFileSync(path.join(root, "rezepte.js"), "utf8");
const a = src.indexOf("const RECIPES"), b = src.indexOf("\n];", a);
const RECIPES = new Function("return " + src.slice(src.indexOf("[", a), b + 2))();
/* Dieselbe Logik wie die Einkaufsliste der Website (Packungen, zusammengezählt, Migros-Reihenfolge) */
const E = new Function(fs.readFileSync(path.join(root, "einkauf.js"), "utf8") + "; return { einkaufPosten, bringZeile, GANG };")();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const zahl = q => String(Math.round(q * 100) / 100);
const zutat = ([q, u, n]) => (q == null ? "" : zahl(q) + (u ? " " + u : "") + " ") + n.replace(/\s*·\s*Teil\s*\d+\s*$/i, "");
const out = path.join(root, "rezept");
fs.rmSync(out, { recursive: true, force: true });
function seite(r, n, ing, dir){
  const url = "https://pipoamchoche.ch/rezept/" + r.id + "/" + (n === r.serves && dir === r.id ? "" : n + "/");
  const yieldText = n + " " + (r.unit || (n === 1 ? "Person" : "Personen"));
  /* Bring! braucht Titel, Autor und Zutaten; ein Bild (PNG/JPG, kein SVG) wird empfohlen. */
  const png = r.draw && r.draw.replace(/^zeichnungen\/(.*)\.svg$/, "zeichnungen/png/$1.png");
  const image = "https://pipoamchoche.ch/" + (png && fs.existsSync(path.join(root, png)) ? png : "icon-512.png");
  /* Kurzbeschreibung für Google (Suchergebnis) und Vorschauen beim Teilen */
  const namen = r.ing.map(([, , t]) => t.replace(/\s*·\s*Teil\s*\d+\s*$/i, "").replace(/\s*\(.*?\)\s*/g, " ").split(",")[0].replace(/^\d+\s+(prise|msp\.?|stk\.?)\s+/i, "").trim())
    .filter((t, i, a) => t && !/^(wasser|salz|pfeffer|neutrales öl)$/i.test(t) && a.indexOf(t) === i);
  const beschreibung = r.name + ": Rezept für " + yieldText + " von Pipo am choche. Zutaten: " + namen.slice(0, 6).join(", ") + (namen.length > 6 ? " und mehr." : ".");
  const ld = { "@context":"https://schema.org", "@type":"Recipe", name:r.name, url, image:[image],
    author:{ "@type":"Person", name:r.von || "Pipo am choche" }, description:beschreibung,
    recipeYield:[String(n), yieldText], recipeCategory:r.tags[0], recipeIngredient:ing,
    ...(dir === r.id ? { recipeInstructions:r.steps.map(t => ({ "@type":"HowToStep", text:t })) } : {}) };
  const html = `<!doctype html>
<html lang="de-CH"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'self'">
<script src="/rezept-weiter.js?v=1"></script>
<title>${esc(r.name)} · Rezept · Pipo am choche</title>
<meta name="description" content="${esc(beschreibung)}">
${dir === r.id ? "" : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(r.name)}">
<meta property="og:description" content="${esc(beschreibung)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<link rel="stylesheet" href="/fonts/fonts.css?v=1">
<link rel="stylesheet" href="/rechtliches.css?v=2">
</head><body>
<header><div class="wrap bar">
  <a class="brand" href="/"><img src="/logo.svg?v=2" alt="">Pipo <span class="am">am</span> choche</a>
  <a class="back" href="/#rezept/${esc(r.id)}">Zum Rezept →</a>
</div></header>
<main class="wrap">
<h1>${esc(r.name)}</h1>
<img src="${esc(image)}" alt="" width="240" style="max-width:100%;height:auto">
<p>Für <span>${esc(yieldText)}</span></p>
<h2>${dir === r.id ? "Zutaten" : "Einkaufen"}</h2>
<ul>${ing.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
${dir === r.id ? `<h2>Zubereitung</h2>\n<ol>${r.steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>` : `<p>Einkaufsliste: auf Ladenpackungen gerundet.</p>`}
</main>
</body></html>
`;
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, dir, "index.html"), html);
}
/* /rezept/<id>/ = Originalrezept. /rezept/<id>/<n>/ = Einkaufsliste für n Personen, so wie sie die Website zeigt:
   auf Packungen gerundet, gleiche Zutaten zusammengezählt, ohne Wasser, in Migros-Reihenfolge. Bring! bekommt diese Seite. */
let anzahl = 0;
for (const r of RECIPES){
  seite(r, r.serves, r.ing.map(zutat), r.id);
  const bis = Math.min(120, Math.max(40, r.serves * 2));
  for (let n = 1; n <= bis; n++){
    seite(r, n, E.einkaufPosten([{ id:r.id, n }], [r]).map(E.bringZeile).filter(Boolean), r.id + "/" + n);
    anzahl++;
  }
}
/* sitemap.xml für Suchmaschinen: Hauptseiten und je Rezept die Originalseite (nicht die Einkaufsseiten) */
const basis = "https://pipoamchoche.ch/";
/* Startseite zuerst und am wichtigsten. Impressum, Datenschutz und AGB tragen «noindex» und fehlen hier (Pipo 2026-12-02:
   bei Google soll die Startseite oben stehen, nicht die AGB). */
const urls = [["", "1.0"], ["schulzimmer/", "0.8"], ["schueler/", "0.5"], ["schach/", "0.6"], ["karten/", "0.6"]].concat(RECIPES.map(r => ["rezept/" + r.id + "/", "0.6"]));
fs.writeFileSync(path.join(root, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(([u, p]) => "  <url><loc>" + esc(basis + u) + "</loc><priority>" + p + "</priority></url>").join("\n") + "\n</urlset>\n");
/* Hinweise für neue Rezepte: Zutaten ohne Regal/Packung (Regel in site/einkauf.js ergänzen) und Zeichnungen ohne PNG */
const ohne = [...new Set(E.einkaufPosten(RECIPES.map(r => ({ id:r.id, n:r.serves })), RECIPES).filter(i => i.gang === 10 && !/^wasser/i.test(i.name)).map(i => i.name))];
if (ohne.length) console.log("Ohne Regal (Sonstiges): " + ohne.join(", "));
const ohnePng = RECIPES.filter(r => r.draw && !fs.existsSync(path.join(root, r.draw.replace(/^zeichnungen\/(.*)\.svg$/, "zeichnungen/png/$1.png")))).map(r => r.id);
if (ohnePng.length) console.log("Zeichnung ohne PNG (Bring! zeigt das Logo): " + ohnePng.join(", "));
console.log(RECIPES.length + " Rezeptseiten und " + anzahl + " Einkaufsseiten für Bring! erzeugt");
