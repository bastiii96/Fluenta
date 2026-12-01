# Changelog

Format: pro Version neu, geändert, behoben. Einträge 2.0–2.4 nachträglich aus der alten Arbeitsanweisung zusammengestellt, nur aus vorhandenen Angaben. Ob ein Punkt neu oder geändert war, ist dort meist nicht unterschieden; Behebungen sind für diese Versionen nicht dokumentiert. Zuordnungsfragen: `docs/00-Ausgangslage.md`, D-16 und D-17.

## [Unveröffentlicht]

## [2.4.7] – 01.12.2026
### Behoben
- Fortschritt hängt nicht mehr an der Position einer Aufgabe in der Inhaltsdatei: Jede Grammatik-Aufgabe, Lesefrage und jeder Dialog hat eine feste `id` (gleich der bisherigen ID, Spielstände bleiben gültig). Einfügen, Löschen oder Umsortieren von Inhalten verschiebt keinen Leitner-Stand und kein Fehlerheft mehr (B-064).
### Geändert
- `content.js`: Lesefragen und Dialoge übernehmen eine vorhandene `id` (wie Grammatik-Aufgaben).
- `check-content`: Fehler bei fehlender oder doppelter `id`, bei verschwundener eingefrorener ID (außer ausgemustert) und bei geänderter Set-Zuordnung einer Vokabel; neue IDs mit `--update-ids` übernehmen. Eingefrorene Liste `tools/ids-frozen.json`, Lader `tools/load-content.mjs` (echte App-Logik ohne Browser), einmaliges Skript `tools/freeze-ids.mjs`.
### Tests
- Neu: `tools/check-content-selftest.mjs`. Rauchtest: Pfad B-064.

## [2.4.6] – 01.12.2026
### Behoben
- Touch-Ziele mindestens 44 × 44 px (Mobil-Regel 5): Textknöpfe, Chips, Stufen-Köpfe und Tageskarten-Knöpfe etwas höher; Kristalle, Profilbild und Lautsprecher behalten ihre Größe, haben aber eine größere unsichtbare Trefferfläche (B-086).
### Tests
- Rauchtest: Pfad B-086 (Trefferfläche aller sichtbaren Bedienelemente).

## [2.4.5] – 01.12.2026
### Behoben
- Sicherung laden und „Profil von anderem Gerät“ überschreiben ein vorhandenes Profil nicht mehr ohne Rückfrage: Vergleich (Name, gespeichert, XP, Niveau), Warnung bei neuerem Gerätestand, „Überschreiben“/„Abbrechen“. Beschädigte Dateien werden abgewiesen; eine Sicherung ohne Profil-ID wird als neues Profil angelegt statt das aktive zu ersetzen; danach werden Inhalte und Migration wie beim Anmelden ausgeführt (B-045).
- Wurde der ganze Speicher geleert (Browserdaten, Speicher geräumt), behält die App den Stand im Arbeitsspeicher und legt ihn neu an, statt ihn zu verwerfen (B-090).
### Tests
- Rauchtest: Pfade B-045 und B-090.

## [2.4.4] – 01.12.2026
### Behoben
- Ein Fenster oder eine App-Instanz mit altem Stand überschreibt keinen neueren Spielstand mehr. Jeder Spielstand hat eine Revisionsnummer; gespeichert wird nur auf der aktuellen Revision, sonst wird der neuere Stand übernommen (Hinweis). Abgleich auch beim Wieder-Sichtbarwerden und wenn ein anderes Fenster speichert. Ein in einem anderen Fenster gelöschtes Profil wird nicht wiederbelebt; eine offene Runde wird dann sauber geschlossen (B-003). Dieselbe Regel ist die Grundlage für den späteren Abgleich zwischen Geräten (E-041).
- Liga-Push nach Profilwechsel schreibt den Sync-Zeitpunkt ins richtige Profil; die Warteschlange für fehlgeschlagene Pushes gilt je Profil (B-060).
### Geändert
- Spielstand: neues Feld `rev`. Alte Spielstände werden ohne Migration übernommen (Revision 0).
### Tests
- Rauchtest: Pfade B-003 und B-060.

## [2.4.3] – 01.12.2026
### Behoben
- „Ich hatte recht“ gibt es im Boss und Endboss nicht mehr; der Boss ist damit nicht mehr beliebig gewinnbar (B-055, E-037).
- „Ich hatte recht“ setzt die Wiederholung nicht mehr zurück: Der Leitner-Stand vor der Antwort wird wiederhergestellt und dann +1 bewertet (vorher z. B. Stufe 5 → 2). Ein älterer Fehlerheft-Eintrag bleibt erhalten (B-056).
### Tests
- Rauchtest: Pfad B-055/056.

## [2.4.2] – 01.12.2026
### Behoben
- Sicherheit: Profilfarbe aus Liga-Tabelle, Profilliste oder Import wird nur als `#rrggbb` übernommen; der Lückentext von Grammatik-Aufgaben wird in der Lösung vollständig escaped. Vorher konnte ein importiertes Paket oder eine manipulierte Sicherung Code im App-Kontext ausführen (B-054).
### Tests
- Rauchtest: Pfad B-054 (Escaping von Farbe und Lückentext).

## [2.4.1] – 01.12.2026
### Behoben
- „Weiß ich nicht“ bei „Satz bauen“ ließ die Runde einfrieren (`TypeError`, kein Feedback, kein „Weiter“), in Lektion, Boss und Endboss. Jetzt: als falsch gewertet, Lösung mit Erklärung, Runde läuft weiter (B-051).
### Tests
- Rauchtest: gezielte Pfade (Regressionstests) mit Exit-Code 1 bei Fehlschlag; erster Pfad B-051.
- `tools/cdp.mjs` startet Chrome mit frischem Profil, damit kein alter Service-Worker-Cache den Test verfälscht.
### Geändert (nur Doku, Aufräum-Schritte 2–5)
- Dokumentation in `CLAUDE.md`, `docs/01`–`09` und `CHANGELOG.md` aufgeteilt (Aufräum-Schritt 2). Kein App-Code geändert.
- Vision mit Kernversprechen, Nicht-Zielen und Erfolgskriterien K1–K4 (`docs/01`), Entscheidungslog E-001–E-034 (`docs/07`), priorisierter Backlog B-001–B-040 (`docs/08`); `CLAUDE.md`: „kein Tracking“ durch E-030 ersetzt (Aufräum-Schritt 3). Kein App-Code geändert.
- Ist-Zustand aus dem Code dokumentiert: `docs/03` mit Funktionen F-001–F-082 und Akzeptanzkriterien, `docs/04` mit Ladereihenfolge, Zuständigkeiten, localStorage-Schlüsseln, Spielstand, `F.migrate`, Service Worker, Liga-Schnittstelle (App-Seite) und Sicherheitsgrenzen. `CLAUDE.md`, `docs/06`, `docs/09`: Repo statt Artifact als Quelle, Abschluss über Branch → Tests → Merge → Tag. Backlog B-041–B-050. `backend/Code.gs` (Liga-Server, nie bereitgestellt) aus dem Chatverlauf vom 28.11.2026 wiederhergestellt und ins Repo gelegt (B-008) (Aufräum-Schritt 4). Kein App-Code geändert.

## [2.4.0] – Tag `v2.4.0` (Commit `7a78aec`), Doku-Datum 29.11.2026
### Neu / geändert
- Tastatur: Esc schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X); Enter = prüfen/weiter, 1–4 = Auswahl.
- Dialoge und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und zurück, Rückmeldung per `aria-live`.
- Hover-Effekte nur bei Maus.
- Paket-Import in Sandbox-iframe ohne Zugriff auf Spielstand und Liga-Adresse; kein `new Function` mehr im App-Kontext.
- Code-Format Prettier (Zeilenbreite 120).
- Offline: `sw.js` speichert alle App- und Inhaltsdateien der Version vorab; Startseite Netz zuerst (max. 3 s); Update-Hinweis „Neue Version ist bereit – Aktualisieren“, aktualisiert erst nach Tippen.
- Inhalt: `vocab-verwechslung.js` (Sets `b1-wortpaare`, `b1-falsefriends`, `b2-falsefriends`).

## [2.3] – Doku-Datum 29.11.2026
### Neu / geändert
- Selbst formulieren: bekannte Satzbau-Aufgaben zu 60 % als `sw`, bekannte Fehler-finden-Aufgaben zu 50 % als `ew`; „Ich hatte recht“ für andere richtige Formulierungen.
- Tipps kosten Kristalle: „Anfangsbuchstaben zeigen“ bei `vtype`, `mg`, `sw` kostet 5 Kristalle; kein Tipp in Boss, Endboss, Duell, Einstufung, Blitzrunde; Tipp-Antworten zählen nicht als „sitzt sofort“.

## [2.1] / [2.2] – Doku-Datum 29.11.2026
Die alte Doku fasst beide Versionen als „Aufgaben-Logik (seit 2.1/2.2)“ zusammen; welche Punkte zu welcher Version gehören, ist nicht dokumentiert.
### Neu / geändert
- Vokabeln grundsätzlich Deutsch → Englisch (`vtype`, `vmcr`, `vgap`); Englisch → Deutsch (`vmc`) nur noch selten.
- Neues Wort sofort selbst schreiben (`F.qFirst`); richtig ohne Tipp = direkt Leitner-Stufe 2.
- Synonyme beim Tippen als „Auch richtig“ (`F.synonymsOf`).
- Ablenker nach Wortart, Schreibweise, Endung, Set, Niveau; Verwechslungspartner aus `note` immer dabei (`vDistract`).
- Grammatik-Auswahl ab zweiter Begegnung zu 70 % als Tippaufgabe `mg`.
- Zwei Lücken in `m` über `F.fillGap`.
- Paare finden nur bei mindestens 2 nicht sitzenden Wörtern, ohne Bewertung.
- Einstufung in Blöcken à 5 mit Nachprüf-Block.
- Wortschatz-Check für ungesehene Wörter unterhalb des eigenen Niveaus (`F.startVocabCheck`).
- Lösung wird automatisch vorgelesen (abschaltbar, `settings.say`).
- Handy: Eingabefeld synchron fokussiert, nach dem Prüfen readOnly, Enter = Weiter.

## [2.0] – Datum nicht dokumentiert
### Neu / geändert
- Liga-Push sendet zusätzlich `av` (Gesicht als JSON-Text).
