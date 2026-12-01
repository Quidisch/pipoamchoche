/* Erzeugt für jedes Rezept eine statische Seite /rezept/<id>/ mit schema.org-Rezeptdaten.
   Bring! (Rezept-Import) liest diese Seiten. Sie leiten bewusst nicht weiter, damit Bring! die Daten sicher findet.
   Läuft beim Veröffentlichen (deploy.yml), die Seiten werden nicht eingecheckt. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "site");
const src = fs.readFileSync(path.join(root, "rezepte.js"), "utf8");
const a = src.indexOf("const RECIPES"), b = src.indexOf("\n];", a);
const RECIPES = new Function("return " + src.slice(src.indexOf("[", a), b + 2))();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const zahl = q => String(Math.round(q * 100) / 100);
const zutat = ([q, u, n]) => (q == null ? "" : zahl(q) + (u ? " " + u : "") + " ") + n.replace(/\s*·\s*Teil\s*\d+\s*$/i, "");
const out = path.join(root, "rezept");
fs.rmSync(out, { recursive: true, force: true });
for (const r of RECIPES){
  const url = "https://pipoamchoche.ch/rezept/" + r.id + "/";
  const ing = r.ing.map(zutat);
  const yieldText = r.serves + " " + (r.unit || (r.serves === 1 ? "Person" : "Personen"));
  const ld = { "@context":"https://schema.org", "@type":"Recipe", name:r.name, url, recipeYield:yieldText,
    recipeCategory:r.tags[0], recipeIngredient:ing, recipeInstructions:r.steps.map(t => ({ "@type":"HowToStep", text:t })),
    author:{ "@type":"Person", name:"Pipo am choche" }, ...(r.draw ? { image:"https://pipoamchoche.ch/" + r.draw } : {}) };
  const html = `<!doctype html>
<html lang="de-CH"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'self'">
<title>${esc(r.name)} · Pipo am choche</title>
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#24211d;background:#faf7f2;line-height:1.5}a{color:#b8432f}</style>
</head><body>
<div itemscope itemtype="http://schema.org/Recipe">
<p><a href="/#rezept/${esc(r.id)}">Zum Rezept auf pipoamchoche.ch</a></p>
<h1 itemprop="name">${esc(r.name)}</h1>
<p>Für <span itemprop="recipeYield yield">${esc(yieldText)}</span></p>
<h2>Zutaten</h2>
<ul>${ing.map(t => `<li itemprop="recipeIngredient ingredients">${esc(t)}</li>`).join("")}</ul>
<h2>Zubereitung</h2>
<ol>${r.steps.map(t => `<li itemprop="recipeInstructions">${esc(t)}</li>`).join("")}</ol>
</div>
</body></html>
`;
  fs.mkdirSync(path.join(out, r.id), { recursive: true });
  fs.writeFileSync(path.join(out, r.id, "index.html"), html);
}
console.log(RECIPES.length + " Rezeptseiten erzeugt");
