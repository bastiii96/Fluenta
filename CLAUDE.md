# CLAUDE.md – Fluenta

Kurze Arbeitsanweisung für alle Chats und Claude-Code-Sessions am Projekt Fluenta. Details stehen in `docs/`.
Statuszeile, Aufräum-Fahrplan, Feature-Zyklus und Prompt-Vorlagen A–H: `Fluenta-Projektplan.md` im Claude-Projekt „Englisch Lernapp“.

## Feature-Sperre – zuerst lesen (verbindlich ab 30.11.2026)
- **Erst der Aufräum-Fahrplan, dann neue Features.** Der Fahrplan (Schritte 1–9) und die aktuelle **Statuszeile** stehen ganz oben in `Fluenta-Projektplan.md`. Prüfe die Statuszeile zu Beginn jedes Chats.
- Solange die Sperre aktiv ist: **keine** neuen Funktionen, Aufgabentypen, Design-Änderungen oder Inhaltspakete. Erlaubt ist nur, was der aktuelle Aufräum-Schritt vorsieht.
- Fragt der Nutzer nach einem Feature: nicht bauen. Auf Sperre und aktuellen Schritt hinweisen, Backlog-Eintrag formulieren (Vorlage H), zum aktuellen Schritt zurückkehren.
- Aufheben nur durch ausdrückliche Anweisung des Nutzers („Feature-Sperre aufheben für …“); vorher das Risiko nennen.
- Nach Schritt 9 gelten Feature-Zyklus und Vorlagen A–H. (→ Doku-Befund D-01)

## Grundprinzipien
- Bei jeder Codeänderung: erst Plan mit betroffenen Dateien, Risiken und Testfällen vorlegen, Freigabe abwarten, dann umsetzen, `node tools/test-all.mjs` ausführen, Doku aktualisieren. Kein Merge ohne grüne Tests; bei mittlerem/großem Aufwand vorher Review in neuem Chat.
- Nur **ein** Chat arbeitet gleichzeitig am Code.
- `main` ist immer lauffähig. Jede Änderung auf eigenem Branch (`docs/…`, `fix/B-0xx`, `refactor/n`, später `feature/…`). Merge auf `main` nur bei grünem `test-all`.
- Erst Entwurf liefern, dann gemeinsam verbessern. Ehrlich auf Schwächen und Risiken hinweisen.
- Neue Wünsche gegen die Grundsätze und die Feature-Sperre prüfen (kostenlos, offline, ohne KI nutzbar, neutral). Bei Konflikt: sagen und Alternative vorschlagen.
- Aktuelle Dateien: immer aus dem Git-Repo (`main` bzw. aktueller Branch). Das Repo ist die einzige Quelle (E-021); Artifact „Fluenta“ und OneDrive-Ordner sind nur Ausgaben. Nie auf alten Kopien aufbauen.

## Verbote
- Kein Framework, keine Bibliotheken, kein Build. Alles muss direkt aus dem Ordner (file://) und über GitHub Pages laufen. Deshalb klassische Skripte mit Namensraum `window.F`, keine ES-Module (Module laufen nicht unter `file://`). Inhalte per Script-Tag laden, nicht per fetch.
- Keine externen Dienste außer der eigenen Google-Tabelle. Keine Kosten, keine Google Fonts, keine Analyse- oder Werbedienste Dritter. Lern-Kennzahlen dürfen an die eigene Tabelle gehen (`07`, E-030).
- Nichts wieder einbauen, was in `docs/07-Entscheidungen.md` unter „Nicht wieder einbauen“ steht.

## Mobil (E-040, E-041, Regeln in `docs/04` Abschnitt 11)
- Jede Änderung muss in iOS Safari (auch als Home-Bildschirm-App) und Android Chrome laufen; Browser-Features vorher prüfen, Ungeprüftes als Gerätetest in die Release-Checkliste.
- Spielstand nur über `store.js` lesen/schreiben, mit Revisionsnummer; keine nur lokale Lösung, die den späteren Online-Abgleich (B-083) verbaut. Touch-Ziele ≥ 44 px.

## Testbefehle
- **`node tools/test-all.mjs`** im App-Ordner prüft alles (Inhalte, Selbsttests, `SHELL`, Liga-Nachbau, Rauchtest; ca. 2 min, startet Webserver und Code.gs-Nachbau selbst). Exit 0 = grün, 1 = Fehler, 2 = Teile übersprungen. Merge nur bei Exit 0. Voraussetzung: Node 22, Google Chrome (sonst `CHROME_PATH`). Schnell ohne Browser: `--skip-smoke` (nicht freigabefähig).
- Rauchtest einzeln: `node tools/smoke.mjs`; nur einzelne Pfade: `--only <Name>`. Er vergleicht den Spielstand nach jedem Modus mit `tools/smoke-fingerprint.json`. Weicht er ab, hat sich Lernverhalten geändert: im Umbau (Schritt 8) ein Fehler; bei gewollter Änderung (Inhalte, Lernlogik) bewusst neu setzen mit `--update-fingerprint` und im CHANGELOG nennen. Was welcher Test abdeckt: `docs/09-Testplan.md`.
- Neue App-Datei (z. B. in Schritt 8): in `index.html` **und** in `SHELL` (`sw.js`), sonst wird `check-shell` rot.
- Inhalts-IDs sind fest (B-064): jede Aufgabe/Lesefrage/Dialog mit eigener `id`, nie ändern; neue IDs mit `check-content --update-ids` übernehmen. Regeln: `docs/06` „Feste IDs“.
- Bei neuen Modi den Rauchtest um den Modus ergänzen. Jeder behobene Fehler bekommt einen Regressionstest, der am kaputten Stand nachweislich rot ist.

## Versionsregel
- Bei Änderungen nur `js/version.js` hochzählen (aktuell 2.4.9). Cache-Name und Inhalts-Cache-Bust folgen automatisch. Ohne neue Nummer bekommen installierte Apps die Änderung nicht.
- SemVer: 2.4.1 Fix, 2.5.0 Feature/Umbau, 3.0.0 nicht migrierbarer Bruch im Spielstand. Jede Version bekommt einen Tag und einen Eintrag in `CHANGELOG.md`. (Quelle: Projektplan, Grundregel 8 → D-09)

## Verweise
| Thema | Datei |
|---|---|
| Baseline 2.4.0, Doku-Befunde (nur Aufräumphase) | `docs/00-Ausgangslage.md` |
| Was Fluenta ist, Zielgruppe | `docs/01-Vision.md` |
| Lernmethoden, Lernpfad | `docs/02-Didaktik.md` |
| Funktionen F-xxx mit Verhalten und Akzeptanzkriterien (Ist-Zustand) | `docs/03-Anforderungen.md` |
| Ladereihenfolge, Dateien, localStorage/Spielstand, Migration, Offline, Liga-Schnittstelle, Sicherheit, Code-Format, Plattform iOS/Android (§11) | `docs/04-Architektur.md` |
| Farben, Gesichter, Bedienung, Barrierefreiheit | `docs/05-Design.md` |
| Inhaltsformat, Inhalte erweitern, Inhaltsstand | `docs/06-Inhaltsformat.md` |
| Festgelegte Entscheidungen | `docs/07-Entscheidungen.md` |
| Geplantes, Lücken | `docs/08-Backlog.md` |
| Rauchtest, Abschluss einer Änderung, bekannte Hinweise | `docs/09-Testplan.md` |
| Audit-Befunde (Schritt 5, später je Review) | `docs/10-Audit.md` |
| Versionen | `CHANGELOG.md` |
