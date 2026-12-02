#!/bin/bash
# Hütten für den Biwak-Bereich aktuell halten, ohne die Quellen bei jedem Deploy (alle 15 Min) zu belasten:
# neuere Fassungen von der Live-Seite übernehmen, nur Veraltetes neu holen. Fehler stoppen nichts.
#  - huetten.json (OpenStreetMap): neu, wenn älter als 7 Tage
#  - sac-huetten.json (SAC-Tourenportal, Bewartungskalender zum Gegenprüfen): wöchentlich
#  - huetten-verzeichnis.json / huetten-status.json (hut-reservation.org): Verzeichnis wöchentlich, Status alle 3 Std (tools/huetten-status.js)
set +e
stand(){ python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('stand',''))" "$1" 2>/dev/null; }
for G in huetten huetten-status huetten-verzeichnis sac-huetten; do
  if curl -sf -m 30 https://pipoamchoche.ch/biwak/$G.json -o /tmp/$G-live.json; then
    L=$(stand /tmp/$G-live.json); E=$(stand site/biwak/$G.json)
    if [ -n "$L" ] && [[ "$L" > "$E" ]]; then cp /tmp/$G-live.json site/biwak/$G.json; echo "$G: Live-Fassung $L übernommen"; fi
  fi
done
timeout 900 node tools/huetten-status.js
timeout 1200 node tools/sac-huetten.js
E=$(stand site/biwak/huetten.json)
if [ -z "$E" ] || [ "$(date -u -d "${E:0:10} +7 days" +%s 2>/dev/null || echo 0)" -lt "$(date -u +%s)" ]; then node tools/huetten.js; fi
true
