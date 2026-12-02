#!/usr/bin/env bash
# Luftraum-Bulletin DABS (Skyguide, öffentlich) für den Gleitschirm-Bereich holen:
# site/fliegen/dabs.json (Gebiete als Liste) und dabs-heute.png / dabs-morgen.png (Karte aus dem PDF).
# Läuft beim Veröffentlichen und alle 15 Minuten (deploy.yml). Fehler hier dürfen das Veröffentlichen nie stoppen.
set -u
ziel=site/fliegen
tmp=$(mktemp -d)
command -v pdftotext >/dev/null || { sudo apt-get update -qq >/dev/null && sudo apt-get install -y -qq poppler-utils >/dev/null; }
for d in today:heute tomorrow:morgen; do
  en=${d%%:*}; de=${d##*:}
  # bis zu dreimal versuchen: Skyguide antwortet gelegentlich nicht
  ok=""
  for v in 1 2 3; do
    if curl -sfL -m 60 "https://www.skybriefing.com/o/dabs?$en" -o "$tmp/$de.pdf" && head -c 4 "$tmp/$de.pdf" | grep -q "%PDF"; then ok=1; break; fi
    echo "DABS $en Versuch $v fehlgeschlagen"; sleep $((v * 5))
  done
  if [ -n "$ok" ]; then
    pdftotext -layout "$tmp/$de.pdf" "$tmp/$de.txt" || true
    # Karte ist die Seite mit der wenigsten Schrift (meist Seite 2)
    n=$(pdfinfo "$tmp/$de.pdf" 2>/dev/null | awk '/^Pages:/{print $2}'); best=2; min=999999
    for p in $(seq 1 "${n:-2}"); do c=$(pdftotext -f "$p" -l "$p" "$tmp/$de.pdf" - 2>/dev/null | wc -c); [ "$c" -lt "$min" ] && { min=$c; best=$p; }; done
    pdftoppm -r 110 -png -singlefile -f "$best" -l "$best" "$tmp/$de.pdf" "$ziel/dabs-$de" || true
  else
    rm -f "$ziel/dabs-$de.png"
  fi
done
node tools/sonden.js || true
node tools/shv-luftraum.js || true
node tools/fluggebiete.js || true
node tools/metar.js || true
node tools/alpstein.js || true
node tools/ms-text.js || true
node tools/ms-lokal.js || true
# Europa-Bodenwetterkarte (DWD Open Data); ohne neue Karte die veröffentlichte behalten
python3 -c "import PIL" 2>/dev/null || pip install -q pillow >/dev/null 2>&1 || true
if ! python3 tools/wetterkarte.py; then
  curl -sf -m 30 https://pipoamchoche.ch/fliegen/wetterkarte.webp -o "$ziel/wetterkarte.webp" && curl -sf -m 20 https://pipoamchoche.ch/fliegen/wetterkarte.json -o "$ziel/wetterkarte.json" || rm -f "$ziel/wetterkarte.webp" "$ziel/wetterkarte.json"
fi
node tools/dabs.js "$tmp/heute.txt" "$tmp/morgen.txt" > "$ziel/dabs.json" || echo '{"tage":[]}' > "$ziel/dabs.json"
# Kein DABS bekommen? Dann die bisher veröffentlichte Fassung behalten (statt «nicht verfügbar»)
if ! node -e 'const d=require("./'"$ziel"'/dabs.json");process.exit(d.tage&&d.tage.some(t=>t.datum)?0:1)' 2>/dev/null; then
  echo "DABS leer, behalte die veröffentlichte Fassung"
  curl -sf -m 20 https://pipoamchoche.ch/fliegen/dabs.json -o "$tmp/alt.json" && node -e 'const d=require(process.argv[1]);process.exit(d.tage&&d.tage.some(t=>t.datum)?0:1)' "$tmp/alt.json" && cp "$tmp/alt.json" "$ziel/dabs.json"
  for de in heute morgen; do [ -f "$ziel/dabs-$de.png" ] || curl -sf -m 30 "https://pipoamchoche.ch/fliegen/dabs-$de.png" -o "$ziel/dabs-$de.png" || rm -f "$ziel/dabs-$de.png"; done
fi
rm -rf "$tmp"
exit 0
