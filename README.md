# Fluenta – Englisch lernen

Kostenlose Lern-App ohne Framework, ohne Build-Schritt, ohne Tracking. Läuft im Browser auf Handy und PC,
offline als installierbare Web-App (PWA) und direkt aus einem Ordner (`index.html` doppelklicken).

## Starten
| Weg | Wie | Offline |
|---|---|---|
| GitHub Pages | Ordner ins Repo, Pages aktivieren | ja, nach dem ersten Öffnen |
| Lokal mit Server | `python3 -m http.server 8765` → http://localhost:8765 | ja |
| Ordner (OneDrive) | `index.html` öffnen | läuft, aber ohne Offline-Cache |

Am Handy: Seite öffnen → „Zum Startbildschirm hinzufügen“. Dann startet Fluenta wie eine App.

## Ordner
| Pfad | Inhalt |
|---|---|
| `js/version.js` | **Versionsnummer – bei jeder Änderung hochzählen** (steuert Offline-Cache und Update-Hinweis) |
| `js/util.js` | Hilfen, Icons, Gesichter, Esc/Fokus-Steuerung für Dialoge |
| `js/content.js` | Lädt Inhalte und Lernpfad, isolierter Paket-Import |
| `js/store.js` | Profile, Spielstand, Wiederholung, XP, Freischaltung |
| `js/league.js` | Wochenliga, Bots, Duell, Sync mit Google-Tabelle |
| `js/check.js` | Antwortvergleich |
| `js/session.js` | Lektionen, Aufgabentypen, Boss, Modi |
| `js/views.js` | Oberflächen |
| `js/main.js` | Start, Offline-Registrierung, Update-Hinweis |
| `css/app.css` | Design (Handy zuerst, ab 1024 px Seitenleiste) |
| `content/<sprache>/` | Lerninhalte, Liste in `manifest.js`, Lernpfad in `curriculum.js` |
| `sw.js` | Service Worker (Vorab-Cache aller Dateien der Version) |
| `tools/` | Prüfwerkzeuge (nur Entwicklung, Node 22) |

Inhaltsformat: siehe Projekt-Dokument „Fluenta-Inhaltsformat“.

## Änderungen machen – Checkliste
1. Code bzw. Inhalte ändern.
2. `js/version.js` hochzählen (z. B. 2.4.0 → 2.4.1). Ohne neue Nummer bekommen installierte Apps die Änderung nicht.
3. Prüfen:
   - `node tools/check-content.mjs` – Inhalte (Fehler = Abbruch, Hinweise = Qualität)
   - `python3 -m http.server 8765` und in zweitem Fenster `node tools/smoke.mjs` – klickt sich als
     simulierter Lerner durch alle Modi (Handy und PC), meldet Konsolenfehler, speichert Screenshots
4. Hochladen. Nutzer sehen beim nächsten Öffnen „Neue Version ist bereit – Aktualisieren“.

Formatierung: Prettier (`.prettierrc.json`), z. B. `npx prettier --write js css sw.js`.

## Technische Grundsätze
- Klassische Skripte statt ES-Module: Module laufen nicht unter `file://` (OneDrive-Ordner). Alle Dateien
  hängen am Namensraum `window.F`; Ladereihenfolge steht in `index.html`.
- Inhalte per `<script>` statt `fetch`, aus demselben Grund.
- Keine externen Dienste außer der eigenen Google-Tabelle (Liga). Keine Schriften oder Bibliotheken aus dem Netz.
- Importierte Pakete laufen in einer Sandbox ohne Zugriff auf Spielstand und Liga-Adresse.
- Bedienung: Tastatur (Enter = prüfen/weiter, 1–4 = Auswahl, Esc = schließen), Fokus bleibt im Dialog,
  Hover-Effekte nur bei Maus.
