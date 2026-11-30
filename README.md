# pipoamchoche

Persönliche Website: Rezeptsammlung und Werkzeuge fürs Schulzimmer. Live unter https://pipoamchoche.ch

- Die Website liegt im Ordner `site/` (reines HTML, CSS und JavaScript).
- Jeder Push auf `main` veröffentlicht `site/` automatisch auf GitHub Pages
  (`.github/workflows/deploy.yml`).

## Einrichtung

1. GitHub: *Settings → Pages → Build and deployment → Source: GitHub Actions*.
   Unter *Custom domain* `pipoamchoche.ch` eintragen, danach *Enforce HTTPS* aktivieren.
2. Hostpoint, Domain pipoamchoche.ch → *DNS-Zone*:

| Typ | Name | Wert |
| --- | --- | --- |
| A | (leer / @) | 185.199.108.153 |
| A | (leer / @) | 185.199.109.153 |
| A | (leer / @) | 185.199.110.153 |
| A | (leer / @) | 185.199.111.153 |
| AAAA | (leer / @) | 2606:50c0:8000::153 |
| AAAA | (leer / @) | 2606:50c0:8001::153 |
| AAAA | (leer / @) | 2606:50c0:8002::153 |
| AAAA | (leer / @) | 2606:50c0:8003::153 |
| CNAME | www | quidisch.github.io. |

Vorhandene A-, AAAA- oder CNAME-Einträge für die Domain selbst und `www` vorher löschen.
