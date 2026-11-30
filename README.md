# pipoamchoche

Persönliche Website: Rezeptsammlung und Werkzeuge fürs Schulzimmer.

- Die Website liegt im Ordner `site/` (reines HTML, CSS und JavaScript).
- Jeder Push auf `main` lädt `site/` automatisch per FTP auf das Hostpoint-Webhosting hoch
  (`.github/workflows/deploy.yml`).

## Einrichtung des automatischen Uploads

Unter *Settings → Secrets and variables → Actions* im GitHub-Repository:

| Art | Name | Inhalt |
| --- | --- | --- |
| Secret | `FTP_SERVER` | FTP-Server aus dem Hostpoint Control Panel |
| Secret | `FTP_USERNAME` | FTP-Benutzername |
| Secret | `FTP_PASSWORD` | FTP-Passwort |
| Variable (optional) | `FTP_REMOTE_DIR` | Zielordner auf Hostpoint, mit `/` am Ende. Standard: `./www/` |

Fehlen die Secrets, läuft der Workflow durch, lädt aber nichts hoch.
