#!/usr/bin/env python3
"""Bodenwetterkarte Europa (Hochs, Tiefs, Fronten) vom Deutschen Wetterdienst, Open-Data-Server (opendata.dwd.de, frei mit Quellenangabe).
Pipo 2026-12-02: europäische Wetterlage im Flugwetter-Bereich. Schreibt site/fliegen/wetterkarte.webp + wetterkarte.json.
Läuft beim Veröffentlichen und alle 15 Minuten; Fehler dürfen das Veröffentlichen nie stoppen."""
import io, json, re, sys, urllib.request
from datetime import datetime, timezone

BASIS = "https://opendata.dwd.de/weather/charts/analysis/"
ZIEL = "site/fliegen/"

def holen(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
        return r.read()

def main():
    from PIL import Image
    liste = holen(BASIS).decode("utf-8", "replace")
    # Analyse Mitteleuropa/Nordostatlantik in Farbe: ...ana_bwkman_dwdc_O_000000_000000_<YYYYMMDDHHMM>_WV12.png
    namen = re.findall(r'href="([^"]*ana_bwkman_dwdc_O_000000_000000_(\d{12})_WV12\.png)"', liste)
    if not namen:
        print("Wetterkarte: keine Analyse gefunden"); return 1
    name, zeit = max(namen, key=lambda x: x[1])
    roh = holen(BASIS + name)
    bild = Image.open(io.BytesIO(roh)).convert("RGB")
    breite = 1800
    bild = bild.resize((breite, round(bild.height * breite / bild.width)), Image.LANCZOS)
    bild.save(ZIEL + "wetterkarte.webp", "WEBP", quality=72, method=6)
    t = datetime.strptime(zeit, "%Y%m%d%H%M").replace(tzinfo=timezone.utc)
    json.dump({"zeit": t.isoformat().replace("+00:00", "Z"), "breite": bild.width, "hoehe": bild.height}, open(ZIEL + "wetterkarte.json", "w"))
    print("Wetterkarte", zeit, bild.size)
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("Wetterkarte fehlgeschlagen:", e); sys.exit(1)
