# Fluenta – Englisch lernen

Kostenlose Lern-App ohne Framework und ohne Build-Schritt; keine Dienste Dritter, Lern-Kennzahlen nur an die eigene Google-Tabelle (E-030). Läuft im Browser auf Handy (iPhone, Android) und PC,
offline als installierbare Web-App (PWA) und direkt aus einem Ordner (`index.html` doppelklicken).

## Starten
| Weg | Wie | Offline |
|---|---|---|
| GitHub Pages | Ordner ins Repo, Pages aktivieren | ja, nach dem ersten Öffnen |
| Lokal mit Server | `python3 -m http.server 8765` → http://localhost:8765 | ja |
| Ordner (OneDrive) | `index.html` öffnen | läuft, aber ohne Offline-Cache |

Am Handy: Seite öffnen → iPhone: Teilen → „Zum Home-Bildschirm“; Android (Chrome): „App installieren“. Dann startet Fluenta wie eine App.
**iPhone:** Profil erst in der installierten App anlegen. Safari und die Home-Bildschirm-App haben getrennte Speicher; was in Safari gelernt wurde, ist in der App nicht da (Übertragen bis zum Online-Spielstand nur über Sicherung speichern/laden). Details: `docs/04-Architektur.md` Abschnitt 11.

## Dokumentation
- `CLAUDE.md` – Arbeitsregeln, Feature-Sperre, Verbote, Testbefehle, Versionsregel
- `docs/` – Vision, Didaktik, Anforderungen, Architektur (Ordner und Dateien), Design, Inhaltsformat, Entscheidungen, Backlog, Testplan
- `CHANGELOG.md` – Versionen
