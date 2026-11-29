# 09 – Testplan

Stand: aus Arbeitsanweisung und README (29.11.2026) übernommen. Testfälle je Modus mit erwartetem Ergebnis, Release-Checkliste inkl. Test auf echtem Handy und ein Gesamtbefehl folgen in Aufräum-Schritt 7 (→ D-14).
Testbefehle und Regel „Regressionstest je Fehler“: `CLAUDE.md`.

## Prüfwerkzeuge
- `node tools/check-content.mjs` – Inhalte (Fehler = Abbruch, Hinweise = Qualität).
- `node tools/smoke.mjs` (Server vorher in zweitem Fenster starten) – klickt sich als simulierter Lerner durch alle Modi: Lektion, Wortschatz, Lesen, Boss, Endboss, Check, Dialoge, Hören, Duell; Handy 390 px und PC 1440 px; keine Konsolenfehler; speichert Screenshots, Screenshots ansehen.
- Bekannte Grenzen des Rauchtests: `00-Ausgangslage.md`, A-01 bis A-06.

## Abschluss einer Änderung
1. Code bzw. Inhalte ändern.
2. `js/version.js` hochzählen (Versionsregel: `CLAUDE.md`).
3. Prüfen mit beiden Werkzeugen (siehe oben).
4. Hochladen. Nutzer sehen beim nächsten Öffnen „Neue Version ist bereit – Aktualisieren“. (→ D-03)
5. Am Ende: Artifact „Fluenta“ aktualisieren (nur geänderte Dateien, Modus patch). Für GitHub (später) die geänderten Dateien nennen. (→ D-03)

Rückweg zum Ausgangsstand: `git checkout v2.4.0`.

## Bekannte Hinweise
- Doppelte Wörter aus `check-content`: Stand 2.4: 37 Hinweise, meist nur andere Schreibweise der gleichen Bedeutung. (→ D-06; gemessen in Schritt 1: 39, Liste in `00-Ausgangslage.md`, Abschnitt 2)

## Bekannte Fehler
Siehe `00-Ausgangslage.md`, Abschnitt 4 (A-01 bis A-13), bis zum Audit in Schritt 5.
