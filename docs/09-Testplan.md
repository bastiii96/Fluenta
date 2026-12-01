# 09 – Testplan

Stand: aus Arbeitsanweisung und README (29.11.2026) übernommen. Testfälle je Modus mit erwartetem Ergebnis, Release-Checkliste inkl. Test auf echtem Handy und ein Gesamtbefehl folgen in Aufräum-Schritt 7 (→ D-14).
Testbefehle und Regel „Regressionstest je Fehler“: `CLAUDE.md`.

## Prüfwerkzeuge
- `node tools/check-content.mjs` – Inhalte (Fehler = Abbruch, Hinweise = Qualität). Seit 2.4.7 auch feste IDs gegen `tools/ids-frozen.json` (B-064, Regeln `06` „Feste IDs“); neue IDs übernehmen mit `--update-ids`.
- `node tools/check-content-selftest.mjs` – Regressionstest für `check-content` (B-064): manipulierte Kopien (fehlende `id` bei Aufgabe/Lesefrage/Dialog, doppelte `id`, umbenannte Vokabel, gelöschte Aufgabe, verschobenes Auto-Set) müssen rot sein, unveränderte Kopie und „ausgemustert“ grün. Läuft ohne Browser und Server.
- `node tools/smoke.mjs` (Server vorher in zweitem Fenster starten) – klickt sich als simulierter Lerner durch alle Modi: Lektion, Wortschatz, Lesen, Boss, Endboss, Check, Dialoge, Hören, Duell; Handy 390 px und PC 1440 px; keine Konsolenfehler; speichert Screenshots, Screenshots ansehen.
- Gezielte Pfade (Regressionstests, Ende des Handy-Durchlaufs in `tools/smoke.mjs`, `PATHS`): je behobenem Audit-Befund ein Ablauf mit festem Ergebnis; ein fehlgeschlagener Pfad = Exit-Code 1.
  - B-051: „Satz bauen“, ein Wort legen, „Weiß ich nicht“ → Feedback „falsch“ mit Lösung und „Weiter“, danach läuft die Runde weiter.
  - B-054: Farbe mit Markup in `F.avatar`/`F.face` und `g`-Aufgabe mit `<img onerror>` im Lückentext → kein Element, kein Skript, Text sichtbar.
  - B-055/B-056: getippte falsche Antwort im Modus `boss` → kein „Ich hatte recht“; in einer Lektion → „Ich hatte recht“: Leitner 5 → 6, `ko` unverändert, älterer Fehlerheft-Eintrag bleibt (`fix` +1).
  - B-003: gespeicherter Stand mit höherer Revision (simuliert zweites Fenster) → eigenes Speichern schreibt nicht, neuerer Stand geladen; `visibilitychange` übernimmt neueren Stand; Revision +1 je Speichern; Import über `adoptState` wird gespeichert; in anderem Fenster gelöschtes Profil wird nicht wiederbelebt; Profil verschwindet bei offener Lektion → Runde schließt ohne Fehler (Review-Befund 1).
  - B-045: beschädigte Sicherung abgewiesen; gleiche ID → Rückfrage mit Warnung, Stand erst nach „Überschreiben“ ersetzt; Sicherung ohne ID → zweites Profil, aktives bleibt.
  - B-086: in allen vier Reitern und den ersten Aufgaben einer Lektion trifft ein Tipp 21 px neben der Mitte jedes ganz sichtbaren, nicht verdeckten Bedienelements noch dieses Element (Trefferfläche ≥ 44 × 44 px). Elemente unter Tab-Leiste bzw. Lektions-Fußleiste und Hinweis-Meldungen werden ausgenommen.
  - B-090: `localStorage.clear()` bei offenem Profil → Stand wird wiederhergestellt statt verworfen.
  - B-064: je eine neue Grammatik-Aufgabe, Lesefrage und ein Dialog werden vorne eingefügt und die Inhalte neu geladen → alle bisherigen IDs zeigen auf denselben Inhalt, die neuen sind da; danach Inhalte wiederhergestellt.
  - B-060: Push mit verzögertem Netz-Stub, Profilwechsel während der Antwort → `sync.last` nur im alten Profil; Warteschlange je Profil, altes Format wird übernommen.
- `tools/cdp.mjs` startet Chrome mit frischem Profil (seit 2.4.1). Vorher konnte ein Service Worker aus einem früheren Lauf den alten Code-Stand liefern, der Test prüfte dann den falschen Stand.
- Bekannte Grenzen des Rauchtests: `00-Ausgangslage.md`, A-01 bis A-06.

## Abschluss einer Änderung
1. Eigener Branch vom aktuellen `main` (`docs/…`, `fix/B-0xx`, `refactor/n`, später `feature/…`).
2. Code bzw. Inhalte ändern, Doku im selben Branch nachziehen.
3. `js/version.js` hochzählen (Versionsregel: `CLAUDE.md`). Reine Doku-Änderungen ohne App-Datei: keine neue Version.
4. Prüfen mit beiden Werkzeugen (siehe oben), beide grün; bei Änderungen an `check-content` oder `tools/ids-frozen.json` zusätzlich der Selbsttest.
5. Merge auf `main` (bei mittlerem/großem Aufwand erst nach Review, Vorlage F), Eintrag in `CHANGELOG.md`.
6. Tag `v<Version>` auf den Merge-Commit. Claude kann in dieser Umgebung keine Tags pushen; der Nutzer setzt ihn (GitHub → Releases oder `git tag` + `git push origin <tag>`), Claude nennt den Commit.
7. Ausgaben nachziehen: Hosting (B-012 offen) bzw. OneDrive-Ordner aus `main`. Nutzer sehen beim nächsten Öffnen „Neue Version ist bereit – Aktualisieren“. Das Artifact „Fluenta“ wird nicht mehr je Änderung aktualisiert, nur bei einem Release laut Projektplan (zuletzt Schritt 9, 2.5.0).

Rückweg zum Ausgangsstand: `git checkout v2.4.0`.

## Mobil (E-040, `04` Abschnitt 11)
Release-Checkliste (vollständig in Schritt 7) enthält mindestens:
- Echtes **iPhone**, Fluenta als Home-Bildschirm-App: installieren, Profil anlegen, eine Lektion, App schließen und wieder öffnen (Stand da), Flugmodus → Start offline, Update-Hinweis, Vorlesen beim ersten Mal, Töne mit Stummschalter, Tastatur verdeckt kein Eingabefeld, Safe-Area (Notch, Home-Balken).
- Echtes **Android-Gerät** mit Chrome: installieren, dieselben Punkte.
- Spracherkennung („Aussprache“) auf beiden Geräten (B-087).
- **Tab-Abgleich (B-003, Mobil-Regel 1):** Android – installierte App und Chrome-Tab mit demselben Profil: in einem lernen, zum anderen wechseln → neuer Stand ist da, nichts wird zurückgeschrieben. iOS – Home-Bildschirm-App in den Hintergrund, nach längerer Zeit zurückholen → Stand korrekt, keine Fehlermeldung (prüft auch, ob `visibilitychange` aus dem Seiten-Zwischenspeicher kommt, B-092).
Geplante Testfälle (Schritt 7, B-071): Export → Import ergibt identischen Spielstand; Konflikt zwei Tabs; im `Code.gs`-Nachbau „veraltete Revision wird abgelehnt“; WebKit-Engine im Rauchtest (B-089).

## Bekannte Hinweise
- Doppelte Wörter aus `check-content`: Stand 2.4.0: **39 Hinweise** (gemessen in Schritt 1 und 4), meist nur andere Schreibweise der gleichen Bedeutung. Liste in `00-Ausgangslage.md`, Abschnitt 2; Bereinigung B-022.

## Bekannte Fehler
Audit-Befunde mit Schwere: `10-Audit.md` (Stand Schritt 5), offene Einträge in `08-Backlog.md`. Ursprüngliche Hinweise: `00-Ausgangslage.md`, Abschnitt 4 (A-01 bis A-13).
