#!/usr/bin/env bash
# Daten für den Ski-Bereich (site/ski/): Lawinenbulletin SLF/EAWS, SLF-Schneestationen und offene Pisten/Anlagen (Schweiz Tourismus).
# Läuft beim Veröffentlichen und alle 15 Minuten (deploy.yml). Fehler hier dürfen das Veröffentlichen nie stoppen.
# Nichts bekommen? Dann die bisher veröffentlichte Fassung behalten.
set -u
ziel=site/ski
node tools/ski-lawinen.js || true
node tools/ski-schnee.js || true
node tools/ski-pisten.js || true
for f in lawinen.json schnee.json pisten.json; do
  [ -s "$ziel/$f" ] || curl -sf -m 30 "https://pipoamchoche.ch/ski/$f" -o "$ziel/$f" || rm -f "$ziel/$f"
done
exit 0
