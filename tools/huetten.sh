#!/bin/bash
# Hüttenliste für den Biwak-Bereich aktuell halten, ohne Overpass bei jedem Deploy zu belasten:
# neuere Fassung von der Live-Seite übernehmen; ist die Liste älter als 7 Tage, neu aus OpenStreetMap holen.
# Fehler stoppen nichts (eingecheckte Datei bleibt).
set +e
F=site/biwak/huetten.json
stand(){ python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('stand',''))" "$1" 2>/dev/null; }
if curl -sf -m 30 https://pipoamchoche.ch/biwak/huetten.json -o /tmp/huetten-live.json; then
  L=$(stand /tmp/huetten-live.json); E=$(stand $F)
  if [ -n "$L" ] && [[ "$L" > "$E" ]]; then cp /tmp/huetten-live.json $F; echo "Hütten: Live-Fassung $L übernommen"; fi
fi
E=$(stand $F)
if [ -z "$E" ] || [ "$(date -u -d "$E +7 days" +%s 2>/dev/null || echo 0)" -lt "$(date -u +%s)" ]; then node tools/huetten.js; fi
true
