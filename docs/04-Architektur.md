# 04 – Architektur

Stand: aus Arbeitsanweisung und README (29.11.2026) übernommen. Ladereihenfolge im Detail, Datenmodell/Spielstand (alle localStorage-Schlüssel), `F.migrate` und Liga-Schnittstelle folgen in Aufräum-Schritt 4 aus dem Code (→ D-13).
Grundsätzliche Verbote (kein Framework, keine ES-Module, keine externen Dienste): `CLAUDE.md`.

## Aufbau (Ordner `fluenta/`)
Ladereihenfolge der Skripte steht in `index.html`.

| Datei | Inhalt |
|---|---|
| `js/version.js` | **Einzige Versionsnummer** (App, Cache-Bust der Inhalte, Service Worker) |
| `js/util.js` | Hilfen, Rubriken, Icons, Gesichter (`F.face`, `F.avatar`, `F.AV_PRESETS`), Logo, `F.syncInert` + Esc |
| `js/content.js` | Lädt Pakete und Lernpfad, baut Stufen/Einheiten (`F.C.stages`, `F.C.units`), Lesetexte, Vokabel-Sets, isolierter Import |
| `js/store.js` | Profile, Spielstand, Wiederholung, XP (Tagesziel = 30 XP/Minute), Serie, Kristalle, Shop, Aufgaben, Abzeichen, Freischaltlogik (`F.nextStep`, `F.stageUnlocked`, `F.unitOpen`, `F.migrate`) (→ D-20) |
| `js/league.js` | Wochenliga, Bots, Tagesduell, Sync, Einladungslink |
| `js/check.js` | Antwortvergleich (Kurzformen, Tippfehler, Wort-Diff) |
| `js/session.js` | Lektionen, Einheiten, Boss & Endboss, alle Aufgabentypen, Vokabel-Logik (`F.qFirst`, `vDistract`, `F.synonymsOf`, `pairsFor`, `F.fillGap`, `F.canType`), Einstufung, Wortschatz-Check, Blitzrunde, Duell |
| `js/views.js` | Oberflächen inkl. Lernpfad mit Stufen, Boss-/Einheiten-Sheets, Gesichts-Editor (`F.faceEditor`), Seitenleiste am PC |
| `js/main.js` | Start, Service-Worker-Registrierung, Update-Hinweis (`F.updateBanner`) |
| `css/app.css` | Design (Abschnitt „PC & Maus“ am Ende) |
| `content/<sprache>/` | Inhalte, Liste in `manifest.js`, Lernpfad in `curriculum.js` |
| `sw.js` | Offline-Cache `fluenta-<Version>` |
| `tools/check-content.mjs` | Inhaltsprüfung (Node, ohne Abhängigkeiten): Fehler + Qualitätshinweise, Exit-Code 1 bei Fehlern |
| `tools/smoke.mjs`, `tools/cdp.mjs` | Rauchtest: Headless-Chrome, simulierter Lerner durch alle Modi, Handy + PC, Konsolenfehler, Screenshots |
| `tools/` allgemein | Prüfwerkzeuge (nur Entwicklung, Node 22) |
| `README.md` | Kurzanleitung für Entwicklung und Betrieb |

## Betrieb
- Hosting: GitHub Pages. Zusätzlich als Claude-Artifact „Fluenta“ und als Ordner im OneDrive (file://). **Testphase derzeit nur über das Artifact**; GitHub folgt später. Ab Aufräum-Schritt 1 ist ein privates Git-Repo die einzige Quelle; Artifact und OneDrive sind dann nur Ausgaben. (→ D-02, D-05)
- Startwege (GitHub Pages, lokaler Server, Ordner) und Offline-Verhalten je Weg: `README.md`.
- Fortschritt: localStorage pro Gerät und Profil. Mit Liga zusätzlich als Sicherung in der Tabelle (Profil laden mit PIN).

## Offline (seit 2.4)
- `sw.js` speichert beim Installieren alle App- und Inhaltsdateien der Version vorab (liest dazu `content/languages.js` und die Manifeste).
- Startseite: Netz zuerst (max. 3 s), Rest aus dem Cache der Version.
- Neue Version → Hinweis „Neue Version ist bereit – Aktualisieren“; aktualisiert wird erst nach Tippen, nie mitten in einer Lektion.

## Liga
- Google-Tabelle + Google Apps Script (`backend/Code.gs`). (→ D-08)
- Die Liga-URL wird per Einladungslink verteilt, nicht in `config.js` im öffentlichen Repo.
- Liga-Push sendet seit 2.0 zusätzlich `av` (Gesicht als JSON-Text). Speichert das Backend das Feld nicht, sehen Mitspieler ein aus der ID erzeugtes Gesicht. Für echte Gesichter in der Liga muss `Code.gs` die Spalte `av` speichern und in `board` zurückgeben.

## Sicherheitsgrenzen
- Paket-Import (Profil → Daten) läuft in einem Sandbox-iframe ohne Zugriff auf Spielstand und Liga-Adresse; zurück kommen nur JSON-Daten. Kein `new Function` mehr im App-Kontext.

## Technik-Standards
- Code-Format: Prettier (`.prettierrc.json`, Zeilenbreite 120), z. B. `npx prettier --write js css sw.js`. Neue Funktionen kurz kommentieren, keine Einzeiler über 120 Zeichen außer HTML-Vorlagen. (→ D-07, D-10)
