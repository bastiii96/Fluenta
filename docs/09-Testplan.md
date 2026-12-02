# 09 – Testplan

Stand: aus Arbeitsanweisung und README (29.11.2026) übernommen. Testfälle je Modus mit erwartetem Ergebnis, Release-Checkliste inkl. Test auf echtem Handy und ein Gesamtbefehl folgen in Aufräum-Schritt 7 (→ D-14).
Testbefehle und Regel „Regressionstest je Fehler“: `CLAUDE.md`.

## Prüfwerkzeuge
- `node tools/check-content.mjs` – Inhalte (Fehler = Abbruch, Hinweise = Qualität). Seit 2.4.7 auch feste IDs gegen `tools/ids-frozen.json` (B-064, Regeln `06` „Feste IDs“); neue IDs übernehmen mit `--update-ids`.
- `node tools/check-content-selftest.mjs` – Regressionstest für `check-content` (B-064): manipulierte Kopien (fehlende `id` bei Aufgabe/Lesefrage/Dialog, doppelte `id`, umbenannte Vokabel, gelöschte Aufgabe, verschobenes Auto-Set) müssen rot sein, unveränderte Kopie und „ausgemustert“ grün. Läuft ohne Browser und Server.
- `node tools/test-backend.mjs [Code.gs]` – Regressionstests für `backend/Code.gs` (seit 2.4.8, Liga-Block; erweitert nach Review): lädt `Code.gs` in den Nachbau `tools/gas-mock.mjs` (SpreadsheetApp, Lock-, Properties-, CacheService, Utilities mit HMAC, verstellbare Uhr) und prüft 26 Fälle: fremde Gruppe (B-052), kein Profil ohne PIN/Schlüssel, `check` (B-049), `EXISTS` statt stillem Verwerfen (Review 1), kein Klartext in der Tabelle, gleiche PIN → verschiedene Prüfsummen, PIN-Hash ist kein Schlüssel, Sperre 5 × / 15 min auch bei leerem Cache, Durchprobieren ausgebremst, Zähler-Rücksetzen, Anmelden über Kennung oder ID, max. 5 Schlüssel (B-046), PIN ändern bei zwei Geräten (B-057), Formate/Grenzen/Formeln, Name mit `'`, Duell mit Kennung, Spielstand mit fremder ID, Stücke mit `' ~ = + - @` am Anfang (B-062), `BIG`, `FULL`, Rangliste ohne ID, Vorab-Belegen, `srvRev`, Gruppen-Normalisierung. Ohne Browser und Server.
  - **Jeder Fall läuft in 5 Varianten des Nachbaus** (`MODES`): wie bisher; Apostroph bleibt in der Zelle stehen; Zahlen kommen als Text; Bereich über die vorhandenen Spalten wirft einen Fehler; alles zusammen. Grund: Googles Verhalten in Textzellen ist nicht live geprüft (B-050), `Code.gs` muss in jeder Variante stimmen. Am Stand vor dem Review (`git show 00a9eb9:backend/Code.gs`) 105 von 130 Läufen rot – u. a. fast alles bei „Apostroph bleibt“ und „strenge Bereiche“.
  - **Grenzen des Nachbaus:** Google selbst ist nicht nachgebildet. Nicht nachgebildet: Datums-/Zahlumwandlung bei Format „Automatisch“, echte Laufzeiten und Kontingente. Deshalb bleibt der Live-Test Pflicht (B-050, Abschnitt „Liga live prüfen“).
- `node tools/test-league.mjs` – App-Logik der Liga ohne Browser (seit Review 2.4.8): lädt die echten `js/version.js`, `util.js`, `content.js`, `store.js`, `league.js` mit einer Attrappe für `document`/`localStorage` in Node, simuliert mehrere Geräte und leitet `fetch` auf `Code.gs` im Nachbau um (Varianten „wie bisher“ und „alles zusammen“). 10 Fälle: ohne PIN nichts senden, PIN offline vormerken, Gruppenwechsel A → B → A und neue PIN gilt wirklich (Review 1), Schlüssel/Prüfsumme nur je Liga (Review 3), Sicherung auf neuem Gerät, Profil laden über Kennung ohne Reste bei Fehler, eigene Zeile in Tabelle/Duell, Push nach Profilwechsel nachgeholt (Review 6), PIN ändern offline/zwei Geräte (B-057), Normalisierung des Liga-Codes. Am Stand vor dem Review 18 von 20 Läufen rot. Prüft keine Oberfläche – dafür der Rauchtest.
- `node tools/gas-server.mjs [port]` – derselbe Nachbau als lokaler HTTP-Server (Standard 8766, CORS offen). Startet der Rauchtest selbst; einzeln nützlich, um die App von Hand gegen eine „Liga“ zu testen (Liga-Adresse in der Seite per `fetch`-Umleitung, siehe Pfad „Liga Ende-zu-Ende“).
- `node tools/smoke.mjs` (Server vorher in zweitem Fenster starten; ohne Server geht auch `node tools/smoke.mjs file://<pfad>/index.html` – dann meldet Chrome nur, dass `manifest.webmanifest` unter `file://` nicht ladbar ist, das ist erwartet; startet selbst den Code.gs-Nachbau auf Port 8766) – klickt sich als simulierter Lerner durch alle Modi: Lektion, Wortschatz, Lesen, Boss, Endboss, Check, Dialoge, Hören, Duell; Handy 390 px und PC 1440 px; keine Konsolenfehler; speichert Screenshots, Screenshots ansehen.
- Gezielte Pfade (Regressionstests, Ende des Handy-Durchlaufs in `tools/smoke.mjs`, `PATHS`): je behobenem Audit-Befund ein Ablauf mit festem Ergebnis; ein fehlgeschlagener Pfad = Exit-Code 1.
  - B-051: „Satz bauen“, ein Wort legen, „Weiß ich nicht“ → Feedback „falsch“ mit Lösung und „Weiter“, danach läuft die Runde weiter.
  - B-054: Farbe mit Markup in `F.avatar`/`F.face` und `g`-Aufgabe mit `<img onerror>` im Lückentext → kein Element, kein Skript, Text sichtbar.
  - B-055/B-056: getippte falsche Antwort im Modus `boss` → kein „Ich hatte recht“; in einer Lektion → „Ich hatte recht“: Leitner 5 → 6, `ko` unverändert, älterer Fehlerheft-Eintrag bleibt (`fix` +1).
  - B-003: gespeicherter Stand mit höherer Revision (simuliert zweites Fenster) → eigenes Speichern schreibt nicht, neuerer Stand geladen; `visibilitychange` übernimmt neueren Stand; Revision +1 je Speichern; Import über `adoptState` wird gespeichert; in anderem Fenster gelöschtes Profil wird nicht wiederbelebt; Profil verschwindet bei offener Lektion → Runde schließt ohne Fehler (Review-Befund 1).
  - B-045: beschädigte Sicherung abgewiesen; gleiche ID → Rückfrage mit Warnung, Stand erst nach „Überschreiben“ ersetzt; Sicherung ohne ID → zweites Profil, aktives bleibt.
  - B-086: in allen vier Reitern und den ersten Aufgaben einer Lektion trifft ein Tipp 21 px neben der Mitte jedes ganz sichtbaren, nicht verdeckten Bedienelements noch dieses Element (Trefferfläche ≥ 44 × 44 px). Elemente unter Tab-Leiste bzw. Lektions-Fußleiste und Hinweis-Meldungen werden ausgenommen.
  - B-090: `localStorage.clear()` bei offenem Profil → Stand wird wiederhergestellt statt verworfen.
  - B-064: je eine neue Grammatik-Aufgabe, Lesefrage und ein Dialog werden vorne eingefügt und die Inhalte neu geladen → alle bisherigen IDs zeigen auf denselben Inhalt, die neuen sind da; danach Inhalte wiederhergestellt.
  - B-060: Push mit verzögertem Netz-Stub, Profilwechsel während der Antwort → `sync.last` nur im alten Profil; Warteschlange je Profil, altes Format wird übernommen. (Seit 2.4.8 mit Gerätedatensatz `ok`, weil die App ohne Anmeldung nicht pusht.)
  - Liga Ende-zu-Ende (Liga-Block, 2.4.8, angepasst nach Review): App gegen den Code.gs-Nachbau (Liga-Adresse per `fetch`-Umleitung auf Port 8766). Ohne PIN Status `pin`, kein Spielstand gesendet, Knopf „PIN festlegen“ im Profil, nichts auf dem Server (B-049); PIN offline vorgemerkt; PIN festlegen legt das Profil an; Push mit Geräteschlüssel, ohne PIN-Hash, Spielstand und übertragener `state` ohne Geheimnis, `srvRev` übernommen (B-046); Rangliste ohne Profil-ID, eigene Zeile genau einmal; Gruppe wechseln und zurück → wieder `ok` (Review 1); Gerät ohne Schlüssel → Status `anmelden` ohne Senden, falsche PIN abgelehnt, richtige verbindet; Profil laden über die Kennung; PIN auf anderem Gerät ändern, dieses pusht weiter; PIN ändern offline → Fehler, lokal unverändert (B-057).
  - B-053 Einladung: `#join`-Link → Rückfrage mit Liga-Code und „ersetzt“, Liga vorher unverändert, Link aus der Adresse entfernt; „Abbrechen“ ändert nichts, „Beitreten“ stellt um; Adressen außer `/macros/s/<ID>/exec` werden abgelehnt.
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
- **Liga (seit 2.4.8, mit B-050):** vorher Abschnitt „Liga live prüfen“. iPhone als Home-Bildschirm-App: Profil von anderem Gerät mit PIN laden (gilt als neues Gerät), Einladungslink aus Nachrichten öffnet Safari statt der App (bekannt, B-094) – Liga dann im Profil von Hand eintragen; Android: Einladungslink → Rückfrage, PIN festlegen, zweites Gerät mit PIN anmelden, PIN ändern, erstes Gerät überträgt weiter.
Geplante Testfälle (Schritt 7, B-071): Export → Import ergibt identischen Spielstand; Konflikt zwei Tabs; im `Code.gs`-Nachbau „veraltete Revision wird abgelehnt“; WebKit-Engine im Rauchtest (B-089).

## Liga live prüfen (B-050, vor dem ersten Mitspieler, ca. 15 Minuten)
Der Nachbau bildet Google nicht vollständig ab (siehe `test-backend`). Diese Punkte einmal gegen die echte Tabelle prüfen, Ergebnis in `10-Audit.md` eintragen:
1. `Code.gs` aus dem Repo einfügen, als Web-App bereitstellen (Kopf der Datei), URL im Browser mit `?a=ping` öffnen → `{"ok":true,"app":"fluenta","api":3}`.
2. In der App (Handy oder PC) Liga eintragen, Profil anlegen, 6-stellige PIN festlegen. In der Tabelle: Blätter `players`, `states` mit **45 Spalten** angelegt, kein Fehler im Apps-Script-Protokoll (Ausführungen).
3. Zelle `players!A2` ansehen: steht dort die ID **mit** sichtbarem `'` am Anfang oder ohne? Beides ist für den Code in Ordnung – Ergebnis notieren (klärt die Annahme hinter der Variante „Apostroph bleibt“).
4. Eine Lektion machen → Zeile in `players` wird aktualisiert, **keine zweite Zeile** für dasselbe Profil; `states` hat `srvRev` 2 oder höher.
5. Zweites Gerät: „Profil laden“ → Profil aus der Liste, PIN → Spielstand kommt an. Fünfmal falsche PIN → „Zu viele Fehlversuche“, in `players` steht `lockUntil`.
6. Auf Gerät 2 PIN ändern; Gerät 1 lernt weiter und überträgt (Zeitstempel `updated` ändert sich).
7. Rangliste im Browser `?a=board&g=<code>` öffnen: keine Profil-ID, keine PIN, keine Schlüssel.

## Bekannte Hinweise
- Doppelte Wörter aus `check-content`: Stand 2.4.0: **39 Hinweise** (gemessen in Schritt 1 und 4), meist nur andere Schreibweise der gleichen Bedeutung. Liste in `00-Ausgangslage.md`, Abschnitt 2; Bereinigung B-022.

## Bekannte Fehler
Audit-Befunde mit Schwere: `10-Audit.md` (Stand Schritt 5), offene Einträge in `08-Backlog.md`. Ursprüngliche Hinweise: `00-Ausgangslage.md`, Abschnitt 4 (A-01 bis A-13).
