/* Schnellere Website (Pipo 2026-12-18: «wieso läd alles so langsam»).
   Läuft nur beim Veröffentlichen (deploy.yml), die Dateien im Repo bleiben lesbar.
   1. Eigene JS- und CSS-Dateien werden verkleinert (esbuild, ohne Bündeln): etwa halb so viele Bytes.
      Namen auf oberster Ebene bleiben gleich, die Dateien sprechen weiter miteinander.
   2. Seiten mit vielen Skripten (Schülerbereich): Die Skripte unten im <body> bekommen «defer».
      Dann lädt der Browser alle gleichzeitig statt eins nach dem anderen; ausgeführt werden sie
      weiterhin in derselben Reihenfolge, und ein Fehler in einem Spiel stoppt die anderen nicht.
   Aufruf: node tools/schneller.js site */
"use strict";
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const root = path.resolve(process.argv[2] || "site");
const AUSLASSEN = [/[\\/]vendor[\\/]/, /\.min\.m?js$/, /[\\/]sw\.js$/];
/* Seiten, deren Body-Skripte «defer» bekommen. Nur Seiten ohne Modul-Skripte im Body,
   weil sich sonst die Reihenfolge Modul/klassisch verschieben könnte. */
const DEFER_SEITEN = ["schueler/index.html"];

function dateien(dir, out = []){
  for (const n of fs.readdirSync(dir, { withFileTypes: true })){
    const p = path.join(dir, n.name);
    if (n.isDirectory()) dateien(p, out);
    else if (/\.(m?js|css)$/.test(n.name) && !AUSLASSEN.some((r) => r.test(p))) out.push(p);
  }
  return out;
}

let vorher = 0, nachher = 0, fehler = 0;
for (const f of dateien(root)){
  const src = fs.readFileSync(f, "utf8");
  try {
    const { code } = esbuild.transformSync(src, {
      loader: f.endsWith(".css") ? "css" : "js",
      minify: true,
      charset: "utf8",
      legalComments: "none",
      target: "es2020"
    });
    if (code.length < src.length){ fs.writeFileSync(f, code); vorher += src.length; nachher += code.length; }
  } catch (e){
    fehler++;
    console.log("Nicht verkleinert (bleibt wie es ist):", path.relative(root, f), String(e.message).split("\n")[0]);
  }
}
console.log(`Verkleinert: ${Math.round(vorher / 1024)} KB -> ${Math.round(nachher / 1024)} KB` + (fehler ? `, ${fehler} Dateien übersprungen` : ""));

for (const s of DEFER_SEITEN){
  const f = path.join(root, s);
  if (!fs.existsSync(f)) continue;
  let html = fs.readFileSync(f, "utf8");
  const i = html.indexOf("<body");
  if (i < 0) continue;
  let kopf = html.slice(0, i), body = html.slice(i);
  if (/<script[^>]*type=["']module/.test(body)){ console.log("Modul-Skript im Body, kein defer:", s); continue; }
  let n = 0;
  body = body.replace(/<script(\s[^>]*\bsrc=[^>]*)><\/script>/g, (m, attr) => {
    if (/\b(defer|async)\b/.test(attr)) return m;
    n++;
    return `<script${attr} defer></script>`;
  });
  fs.writeFileSync(f, kopf + body);
  console.log(`${s}: ${n} Skripte mit defer`);
}
