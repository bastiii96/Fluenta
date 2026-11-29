# 08 – Backlog

Stand: aus der Arbeitsanweisung (29.11.2026) übernommen. IDs (B-001 …), Typ, Nutzen, Aufwand, Priorität und Status folgen in Aufräum-Schritt 3. Alles hier ist gesperrt bis Aufräum-Schritt 9 (Feature-Sperre, `CLAUDE.md`).

## Geplant (vorgemerkt)
- **Hörtexte** pro Stufe mit Verständnisfragen (Browser-Sprachausgabe, kostenlos, offline) und weitere Hör-/Sprechformate. Voraussichtlich erstes neues Feature nach Schritt 9, über den Feature-Zyklus. Größte inhaltliche Lücke gegenüber großen Apps.
- Grammatik-Inhalte: mehr Produktion (`g`, `t`, `e`, `s`) in neuen Themen; aktuell ca. 50 % Auswahl.
- **Freies Sprechen mit einem Bot über Mikrofon** als eigener Aufgabenblock. Konflikt mit Grundsatz „ohne KI“: echtes freies Gespräch braucht ein Sprachmodell (Kosten, Datenschutz, Internet). Vor dem Bau Optionen klären: (a) geführte Rollenspiele mit festen Dialogbäumen + Spracherkennung des Browsers (kostenlos, offline-nah, aber begrenzt), (b) optionale KI-Anbindung mit eigenem API-Schlüssel.
- **Architektur Stufe 2 (vorgeschlagen 29.11.2026, = Aufräum-Schritt 8):** `js/session.js` (≈ 2.300 Zeilen) aufteilen in `session-core.js` (Ablauf, Fortschritt), `tasks.js` (Aufgabentypen: rendern/prüfen), `vocab-logic.js` (Ablenker, Synonyme, Wortarten), `modes.js` (Boss, Blitz, Duell, Einstufung). Ebenso `views.js` nach Reitern. Spielstand-Schema versionieren (`S.v`) mit Migrationsfunktionen. Erst nach Freigabe durch den Nutzer und nach Schritt 7 (Testplan); reiner Umbau ohne Funktionsänderung.

## Inhaltliche Lücken (Stand 2.4.0)
- Mehr Lesetexte und Hörtexte je Stufe
- Prüfungsformat (Cambridge/TOEIC)
- C1-Wortschatz ausbauen
- Technik-Sets klein
