#!/usr/bin/env bash
# Luftraum-Bulletin DABS (Skyguide, öffentlich) für den Gleitschirm-Bereich holen:
# site/gleitschirm/dabs.json (Gebiete als Liste) und dabs-heute.png / dabs-morgen.png (Karte aus dem PDF).
# Läuft beim Veröffentlichen und alle 15 Minuten (deploy.yml). Fehler hier dürfen das Veröffentlichen nie stoppen.
set -u
ziel=site/gleitschirm
tmp=$(mktemp -d)
command -v pdftotext >/dev/null || { sudo apt-get update -qq >/dev/null && sudo apt-get install -y -qq poppler-utils >/dev/null; }
for d in today:heute tomorrow:morgen; do
  en=${d%%:*}; de=${d##*:}
  if curl -sfL -m 60 "https://www.skybriefing.com/o/dabs?$en" -o "$tmp/$de.pdf" && head -c 4 "$tmp/$de.pdf" | grep -q "%PDF"; then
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
node tools/ms-text.js || true
node tools/dabs.js "$tmp/heute.txt" "$tmp/morgen.txt" > "$ziel/dabs.json" || echo '{"tage":[]}' > "$ziel/dabs.json"
rm -rf "$tmp"
exit 0
