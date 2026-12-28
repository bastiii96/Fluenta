# 09 – Testplan

Stand: 24.12.2026 (2.7.1). Ein Befehl prüft alles; Testfälle je Modus, Pfade, Release-Checkliste und bekannte Grenzen stehen hier (B-020, D-14 erledigt).
Regel „Regressionstest je Fehler“ und Kurzfassung der Befehle: `CLAUDE.md`.

## Testbefehle
| Befehl | Wann | Dauer |
|---|---|---|
| `node tools/test-all.mjs` | **vor jedem Merge**, nach jedem Teilschritt in Schritt 8 | ca. 1,5–2 min |
| `node tools/test-all.mjs --skip-smoke` | schnell zwischendurch, ohne Browser (Exit 2 = nicht freigabefähig) | ca. 5 s |
| `node tools/smoke.mjs [--only <Name>]` | Rauchtest allein bzw. nur Pfade, deren Name `<Name>` enthält (Fehlersuche, Exit 2) | ca. 80 s |
| `node tools/smoke.mjs --update-fingerprint` | nur bei **gewollter** Verhaltensänderung (Inhalte, Lernlogik), nie im Umbau | ca. 80 s |
| `node tools/smoke.mjs file:///<pfad>/index.html` | Start aus dem Ordner prüfen (ohne Service Worker; Offline-Pfad übersprungen, Exit 2) | ca. 80 s |
| `node tools/serve.mjs [port]` | App von Hand im Browser (http://127.0.0.1:8765/index.html), ersetzt `python3 -m http.server` | – |

Voraussetzungen: Node 22 (globales `WebSocket`), Google Chrome oder Chromium. Chrome wird gesucht unter Linux (`/usr/bin/google-chrome` …), macOS (`/Applications/Google Chrome.app`) und Windows (Program Files, Program Files (x86), `%LOCALAPPDATA%`); sonst `CHROME_PATH=<pfad>` setzen. Keine Bibliotheken, kein `npm install` (E-009, E-047).

**Exit-Codes `test-all`:** 0 = alles grün; 1 = mindestens ein Teil rot (Ausgabe des Teils wird vollständig gezeigt); 2 = kein Fehler, aber etwas übersprungen. Nur 0 erlaubt einen Merge.

## Was `test-all` ausführt
1. `node tools/check-content.mjs` – Inhalte (Fehler = Abbruch, Hinweise = Qualität), feste IDs gegen `tools/ids-frozen.json` (B-064, `06` „Feste IDs“); neue IDs übernehmen mit `--update-ids`.
2. `node tools/check-content-selftest.mjs` – manipulierte Inhaltskopien müssen rot sein (fehlende/doppelte `id`, umbenannte Vokabel, gelöschte Aufgabe, verschobenes Auto-Set), unveränderte Kopie und „ausgemustert“ grün.
3. `node tools/check-shell.mjs` – **`SHELL`-Abgleich (B-070):** jede Datei aus `index.html` (Skripte, Stylesheets, Manifest, Icons), jedes Icon aus `manifest.webmanifest` und jede Datei in `js/`, `css/`, `img/` steht in `SHELL` (`sw.js`); jeder `SHELL`-Eintrag existiert; keine externen Dateien.
4. `node tools/check-shell.mjs --selftest` – rot bei: neue Datei `js/session-core.js` mit Script-Tag, aber ohne `SHELL` (Fall aus Schritt 8); `js/check.js` aus `SHELL` entfernt; neue Datei in `js/` ohne Tag; `SHELL`-Eintrag ohne Datei; neues Stylesheet ohne `SHELL`. Grün bei unveränderter Kopie.
5. `node tools/test-cdp.mjs` – Chrome-Suche (B-006) für Windows (Program Files, nur `%LOCALAPPDATA%`), macOS, Linux, `CHROME_PATH` mit Vorrang, falscher `CHROME_PATH` und „nichts gefunden“ mit klarer Meldung. Simuliert die Dateisysteme; echter Start unter Windows/macOS: Release-Checkliste.
6. `node tools/test-backend.mjs [Code.gs]` – Regressionstests für `backend/Code.gs` (seit 2.4.8, Liga-Block; erweitert nach Review): lädt `Code.gs` in den Nachbau `tools/gas-mock.mjs` (SpreadsheetApp, Lock-, Properties-, CacheService, Utilities mit HMAC, verstellbare Uhr) und prüft 26 Fälle: fremde Gruppe (B-052), kein Profil ohne PIN/Schlüssel, `check` (B-049), `EXISTS` statt stillem Verwerfen (Review 1), kein Klartext in der Tabelle, gleiche PIN → verschiedene Prüfsummen, PIN-Hash ist kein Schlüssel, Sperre 5 × / 15 min auch bei leerem Cache, Durchprobieren ausgebremst, Zähler-Rücksetzen, Anmelden über Kennung oder ID, max. 5 Schlüssel (B-046), PIN ändern bei zwei Geräten (B-057), Formate/Grenzen/Formeln, Name mit `'`, Duell mit Kennung, Spielstand mit fremder ID, Stücke mit `' ~ = + - @` am Anfang (B-062), `BIG`, `FULL`, Rangliste ohne ID, Vorab-Belegen, `srvRev`, Gruppen-Normalisierung. Ohne Browser und Server.
  - **Jeder Fall läuft in 5 Varianten des Nachbaus** (`MODES`): wie bisher; Apostroph bleibt in der Zelle stehen; Zahlen kommen als Text; Bereich über die vorhandenen Spalten wirft einen Fehler; alles zusammen. Grund: Googles Verhalten in Textzellen ist nicht live geprüft (B-050), `Code.gs` muss in jeder Variante stimmen. Am Stand vor dem Review (`git show 00a9eb9:backend/Code.gs`) 105 von 130 Läufen rot – u. a. fast alles bei „Apostroph bleibt“ und „strenge Bereiche“.
  - **Grenzen des Nachbaus:** Google selbst ist nicht nachgebildet. Nicht nachgebildet: Datums-/Zahlumwandlung bei Format „Automatisch“, echte Laufzeiten und Kontingente. Deshalb bleibt der Live-Test Pflicht (B-050, Abschnitt „Liga live prüfen“).
7. `node tools/test-league.mjs` – App-Logik der Liga ohne Browser (seit Review 2.4.8): lädt die echten `js/version.js`, `util.js`, `content.js`, `store.js`, `league.js` mit einer Attrappe für `document`/`localStorage` in Node, simuliert mehrere Geräte und leitet `fetch` auf `Code.gs` im Nachbau um (Varianten „wie bisher“ und „alles zusammen“). 10 Fälle: ohne PIN nichts senden, PIN offline vormerken, Gruppenwechsel A → B → A und neue PIN gilt wirklich (Review 1), Schlüssel/Prüfsumme nur je Liga (Review 3), Sicherung auf neuem Gerät, Profil laden über Kennung ohne Reste bei Fehler, eigene Zeile in Tabelle/Duell, Push nach Profilwechsel nachgeholt (Review 6), PIN ändern offline/zwei Geräte (B-057), Normalisierung des Liga-Codes. Am Stand vor dem Review 18 von 20 Läufen rot. Prüft keine Oberfläche – dafür der Rauchtest.
8. `node tools/smoke.mjs` – Rauchtest im echten Chrome (unten).

Einzeln nützlich: `node tools/gas-server.mjs [port]` – derselbe Nachbau als lokaler HTTP-Server (Standard 8766, CORS offen). Startet der Rauchtest selbst; einzeln nützlich, um die App von Hand gegen eine „Liga“ zu testen (Liga-Adresse in der Seite per `fetch`-Umleitung, siehe Pfad „Liga Ende-zu-Ende“).

## Rauchtest (`tools/smoke.mjs`)
**Ablauf:** startet einen eigenen Webserver (`tools/serve.mjs`, freier Port) und den `Code.gs`-Nachbau (Port 8766), Chrome mit frischem Profil (`tools/cdp.mjs`, seit 2.4.1; vorher lieferte ein alter Service Worker den vorigen Code). Testprofil `t1` (Niveau 2, Ziel 3, Rubriken alltag/reisen/ingenieur). Handy 390 × 844: alle Reiter (Screenshots), alle Modi, alle Pfade. PC 1440 × 900: alle Reiter (Screenshots). Screenshots im Temp-Ordner (`fluenta-shots`), bei Änderungen an Oberfläche ansehen.

**Reproduzierbar (B-004):** vor jedem Laden ersetzt der Test `Math.random` durch einen Generator mit festem Seed (20261202, je Modus neu gesetzt) und stellt die Uhr auf Montag, 01.06.2026, 08:00 (läuft ab da normal weiter; Tages- und Wochenwechsel liegen nicht im Lauf). `crypto` (IDs, Schlüssel) bleibt echt. Gemessen 02.12.2026: drei Läufe hintereinander mit identischem Fingerabdruck; ohne Seed weicht er schon nach der ersten Lektion ab.

**Simulierter Lerner:** antwortet zufällig (Auswahl, Tippen von Unsinn, „Weiß ich nicht“ zu 30 %, Wörter antippen). **„Satz bauen“ legt er gezielt (B-001):** zu 75 % in richtiger Reihenfolge, sonst bewusst umgekehrt. Jeder richtig gelegte Satz muss als richtig gewertet werden, sonst rot. Vorher klickte er zufällig und schaffte lange Sätze nicht (A-01: 8 Wörter ≈ 300, 10 ≈ 1.200 Klicks).

**Fingerabdruck (Schutz für Schritt 8):** nach jedem Modus wird der Spielstand mit `tools/smoke-fingerprint.json` verglichen: Übersicht (XP, Kristalle, Niveau, Anzahl Leitner-Einträge je Stufe, Fehlerheft, Einheiten, Lektionen, Serie, Boss/Endboss) plus Prüfsumme je Feld. Nicht verglichen: `rev`, `updatedAt`, `sync`, `time` und die Duell-Dauer `ms` (hängen von Laufzeit/Speichern ab). Bei Abweichung meldet der Test den ersten betroffenen Modus und die Felder. **Bedeutung:** Lernverhalten hat sich geändert (Leitner, XP, Freischaltung, Fehlerheft, Auswahl der Aufgaben). Im Umbau (Schritt 8) ist das ein Fehler. Bei gewollter Änderung (z. B. neue Inhalte – sie ändern die Auswahl der Aufgaben) neu setzen mit `--update-fingerprint` und im CHANGELOG nennen. Neu gesetzt: 2.4.9.

**Konsolenfehler:** jeder Fehler oder jede Warnung ist rot. Ausnahmen: Sprachausgabe (Headless ohne Stimmen), Manifest unter `file://`, Netzfehler zu `script.google.com` (Pfad B-053 stellt eine erfundene Liga-Adresse ein, die App ruft sie im Hintergrund ab).

### Testfälle je Modus
Start im Handy-Durchlauf, Lerner bis die Runde schließt (höchstens 400 Schritte). **Rot**, wenn die Runde nicht schließt (B-002), wenn mehr Schritte als die Grenze nötig sind (Hänger, Endlosschleife), bei Konsolenfehlern, bei falsch gewertetem Satz oder abweichendem Fingerabdruck.

| Modus | Start | Schritte 2.4.9 (Seed) | Grenze | Prüft zusätzlich |
|---|---|---|---|---|
| Lektion | `F.startUnit(F.nextStep().unit)` | 86 | 200 | Fingerabdruck: erste Leitner-Einträge, Fehlerheft, Einheit erledigt, Serie 1 |
| Wortschatz | erste `v`-Einheit B1 Stufe 1 | 77 | 200 | Fingerabdruck |
| Lesen | erste `r`-Einheit B1 Stufe 1 | 40 | 100 | Fingerabdruck (hier steigt erstmals eine Leitner-Stufe auf 2) |
| Boss | `F.startBoss(B1-Stufe-1, true)` | 31 | 150 | Fingerabdruck (Boss-Ergebnis) |
| Endboss | `F.startEndboss("B1", true)` | 45 | 120 | Fingerabdruck |
| Check | `F.startVocabCheck()` | 74 | 180 | Fingerabdruck |
| Dialoge | `F.startDialogs()` | 26 | 80 | Fingerabdruck |
| Hören | `F.startListening()` | 34 | 90 | Fingerabdruck |
| Duell | `F.startDuel()` | 22 | 60 | Fingerabdruck (Duell-Ergebnis ohne Dauer) |

Die Schrittzahlen sind mit Seed fest; ändert sich eine, ändert sich auch der Fingerabdruck.

### Gezielte Pfade (Ende des Handy-Durchlaufs, `PATHS`)
- Seit 2.17.0: „Übersicht“ (F-093).
- Seit E-063: „Bossfiguren“ (jede Stufe und jeder Endboss hat eine eigene Figur mit eigener, ladbarer Bilddatei); `check-shell` prüft Grafikliste und Schriften.
- Seit E-061: „Story-Szenen“ (jede Insel mit Zwischenszene und Boss-Sätzen, alle Bilder und Figuren in allen Stimmungen, Antwort wird gemerkt, letzte Seite nur als Text).
- Seit 2.11.0: „B-121 Lesbarkeit“, „B-122 Revanche“; `test-league` und `test-backend` mit Online-Spielstand (B-083).
- Seit 2.10.0: „B-120 Spielgefühl“ (Animation, Serien-Hinweis, Ergebnis); `check-content` prüft Antwortlängen (B-118).
- Seit 2.16.0: „Kampfarten“ (E-065), „Schreiben“ (F-092).
- Seit 2.13.0: „Festsitzen“ (E-064) und „Lernstand“ (F-090, F-091). Lernsimulation auch mit schwachem Lerner (60 %).
- Seit 2.19.0: „Lernplan“ (F-095): Auswahl, Kalenderdatei (Format, erster Termin, Zeitumstellung), Rückblick mit Zahlen der Vorwoche, Wochenwechsel, zwei Geräte, 360 × 640 und 375 × 553.
- Seit 2.18.0: „Belohnungen“ (Lerntag, Proviantkiste, Meilensteine, Serienschutz, Rückweg, zwei Geräte, Rahmenkauf, Kalender auf kleinen Handys).
- Seit 2.9.0: „B-117 Rückstau“ (Wortschatz-Runde holt fällige Karten); „B-113“ mit Aufgaben aller Niveaus, „B-115“ mit allen Einheiten.
- Seit 2.8.1: „B-115 Startleiste“ (alle Zustände lesbar, Üben vor Revanche, höchstens zwei Wiederholungsrunden); „B-113“ um Lücken, Dialoge, Hörtexte und Bosskampf erweitert.
- Seit 2.5.0: Karte, Story, Wiederholung, Hörtext, Sprechen, Minispiele (F-083 bis F-088, E-049). Seit 2.5.1: Anfänger (B-102: Stern trotz unbekannter Wörter, keine Wörter aus geschlossenen Einheiten). Seit 2.6.0: Antworten (B-103, B-104), Erstbegegnung (B-105). Seit 2.6.1: Seitenbreite (B-106), nur mit Handy-Emulation sichtbar; Sichtprüfungen deshalb immer mit `isMobile` machen. Seit 2.7.0: B-107 Update (alte und neue Version mischen sich nicht, Übernahme ohne laufende Runde), Antworten auch mit Einzahl/Mehrzahl und Nudeln (B-110, B-111). Seit 2.7.1: B-113 Wenig Höhe (Antworten über der Fußleiste bei drei Handy-Größen, Eingabefeld, Inselname), B-114 Auch richtig.
Je Pfad ein Ablauf mit festem Ergebnis; jeder Pfad ≠ „ok“ ist rot.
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
  - **B-001 Satz bauen** (2.4.9): die 8 längsten `s`-Aufgaben aller Themen als Runde; der Lerner legt sie gezielt → Runde endet, alle richtig gelegten Sätze „richtig“, bewusst falsch gelegte nicht alle „richtig“.
  - **Export → Import identisch** (2.4.9, B-005): Stand mit Inhalt in Leitner, Fehlerheft, Einheiten, Regeln, XP; echter Knopf „Sicherung speichern“ im Profil (Datei abgefangen), Profil löschen und abmelden (wie neues Gerät), `F.importBackup` → keine Rückfrage, Profil aktiv und in der Liste, geladener **und** gespeicherter Stand in jedem Feld gleich dem Stand vor dem Export. Ausgenommen nur `rev` (Revision des Geräts, B-003) und `updatedAt` (Speicherzeit).
  - **Zwei Tabs** (2.4.9, B-003/B-071): zweite echte Seite im selben Chrome (echtes `storage`-Ereignis). (a) Tab B lernt eine ganze Lektion, Tab A ist untätig → A hat den Stand von B (XP, Revision). (b) Tab A hat eine Lektion offen, B speichert in der Zeit → A beendet die Lektion, der Fortschritt aus B bleibt erhalten, B zeigt danach den neuesten Stand; keine Konsolenfehler in B.
  - **Offline-Start** (2.4.9, B-005): eigene Herkunft (zweiter Webserver), Testprofil schon vor dem ersten Laden → Service Worker installiert und steuert die Seite; Vorab-Cache enthält **alle** Dateien aus `SHELL` und allen Inhalts-Manifesten (fehlende übergeht `sw.js` still, B-070); dann Webserver beenden (echt offline – die Netz-Emulation von Chrome erreicht den Service Worker nicht), neu laden → gleiche Anzahl Vokabeln/Aufgaben, keine Inhaltsprobleme, Profil da, eine Lektion bis zum Ende, Fortschritt gespeichert, keine Skriptfehler.

### Nachweis: Tests werden am kaputten Stand rot (02.12.2026)
Jede Sabotage nur lokal, danach zurückgesetzt.
| Sabotage | Test | Ergebnis |
|---|---|---|
| Duell endet nie (`showQ` hängt die erste Aufgabe immer wieder an) | `smoke` | rot: „duell 400 Schritte, offen … Modus nicht beendet (B-002)“, Fingerabdruck nach duell |
| `F.sentEq` liefert immer `false` | `smoke --only B-001` | rot: richtig gelegte Sätze als falsch gewertet |
| Import verliert das Fehlerheft (`delete st.err`) | `smoke --only Export` | rot (vor der Ergänzung „Stand mit Inhalt“ fälschlich grün – deshalb wird der Stand vorher gefüllt) |
| `js/check.js` aus `SHELL` entfernt | `check-shell`, `test-all --skip-smoke` | rot (`test-all` Exit 1); **Offline-Pfad bleibt grün**, siehe Grenzen |
| Offline-Rückfall der Startseite in `sw.js` kaputt | `smoke --only Offline` | rot: „offline nicht vollständig gestartet“ |
| `storage`-Ereignis ignoriert (`main.js`) | `smoke --only Zwei` | rot: Tab A übernimmt den Stand aus B nicht |
| Revisionsprüfung aus (`sameRev` immer wahr) | `smoke --only Zwei` | rot: Fortschritt aus Tab B verloren |
| Leitner +2 statt +1 (`F.grade`) | `smoke` | rot: Fingerabdruck nach lesen, Stufen `{"1":25,"2":1}` → `{"1":25,"3":1}` |
| ohne Seed | `smoke` | Fingerabdruck weicht nach der ersten Lektion ab (XP 22 → 64) |
| `CHROME_PATH=/gibt/es/nicht` | `smoke` | Exit 1, Meldung „CHROME_PATH zeigt auf …, dort ist keine Datei“ |

## Abschluss einer Änderung
1. Eigener Branch vom aktuellen `main` (`docs/…`, `fix/B-0xx`, `test/…`, `refactor/n`, später `feature/…`).
2. Code bzw. Inhalte ändern, Doku im selben Branch nachziehen. Neue App-Datei → auch in `SHELL`.
3. `js/version.js` hochzählen (Versionsregel: `CLAUDE.md`). Reine Doku-Änderungen ohne App-Datei: keine neue Version.
4. `node tools/test-all.mjs` → Exit 0. Fingerabdruck nur bei gewollter Verhaltensänderung neu setzen.
5. Merge auf `main` (bei mittlerem/großem Aufwand erst nach Review, Vorlage F), Eintrag in `CHANGELOG.md`.
6. Tag `v<Version>` auf den Merge-Commit. Claude kann in dieser Umgebung keine Tags pushen; der Nutzer setzt ihn (GitHub → Releases oder `git tag` + `git push origin <tag>`), Claude nennt den Commit.
7. GitHub Pages veröffentlicht `main` automatisch (https://bastiii96.github.io/Fluenta/, E-035). Nutzer sehen beim nächsten Öffnen „Neue Version ist bereit – Aktualisieren“. OneDrive-Ordner bei Bedarf aus `main`. Das Artifact „Fluenta“ wird nur bei einem Release laut Projektplan aktualisiert (zuletzt Schritt 9, 2.5.0).

Rückweg zum Ausgangsstand: `git checkout v2.4.0`.

## Release-Checkliste (jede Version mit Tag ab 2.5.0; Ergebnis kurz im CHANGELOG)
**A. Automatisch**
- [ ] `node tools/test-all.mjs` auf `main` → „ALLES GRÜN“.
- [ ] Screenshots Handy/PC kurz ansehen (Temp-Ordner `fluenta-shots`).
- [ ] Einmal am eigenen PC (Windows/macOS) `node tools/test-all.mjs` – prüft die Chrome-Suche echt (B-006 ist hier nur simuliert). Nur nötig, wenn `tools/` sich geändert hat oder noch nie gelaufen.

**B. Echtes iPhone, Fluenta als Home-Bildschirm-App** (von https://bastiii96.github.io/Fluenta/ über Teilen → „Zum Home-Bildschirm“)
- [ ] Installieren, Profil **in der App** anlegen (nicht in Safari: getrennte Speicher, `04` §11).
- [ ] Eine Lektion bis zum Ende; „Satz bauen“ mit Antippen; Tippen mit Bildschirmtastatur: Eingabefeld bleibt sichtbar.
- [ ] App ganz schließen und wieder öffnen → Stand da.
- [ ] Flugmodus → App starten → startet, Lektion läuft.
- [ ] Neue Version: Hinweis „Neue Version ist bereit“ erscheint, „Aktualisieren“ lädt erst nach Tippen, nicht mitten in der Lektion.
- [ ] Vorlesen beim ersten Mal; Töne mit Stummschalter aus/an.
- [ ] Safe-Area: nichts unter Notch oder Home-Balken; Touch-Ziele gut treffbar.
- [ ] Sicherung speichern (Teilen/Dateien) und wieder laden.
- [ ] Lernplan → „In den Handykalender“: Datei lässt sich öffnen, Termin hinzufügen, Meldung kommt zur Uhrzeit (F-095, ungeprüft auf echten Geräten).
- [ ] Hintergrund länger als einige Minuten, zurückholen → Stand korrekt, keine Fehlermeldung (prüft `visibilitychange` aus dem Seiten-Zwischenspeicher, B-092).
- [ ] Spracherkennung („Aussprache“): Verhalten notieren (B-087, SE11).

**C. Echtes Android-Gerät mit Chrome**
- [ ] „App installieren“, dieselben Punkte wie B.
- [ ] Tab-Abgleich (B-003): installierte App und Chrome-Tab mit demselben Profil – in einem lernen, zum anderen wechseln → neuer Stand ist da, nichts wird zurückgeschrieben.

**D. Liga (nur wenn eingerichtet, seit 2.4.8, mit B-050)**
- [ ] Vorher einmalig Abschnitt „Liga live prüfen“.
- [ ] iPhone (Home-Bildschirm-App): Profil von anderem Gerät mit PIN laden (gilt als neues Gerät). Einladungslink aus Nachrichten öffnet Safari statt der App (bekannt, B-094) – Liga in der App im Profil von Hand eintragen.
- [ ] Android: Einladungslink → Rückfrage, PIN festlegen, zweites Gerät mit PIN anmelden, PIN ändern, erstes Gerät überträgt weiter.

## Bekannte Grenzen der automatischen Tests
- **Kein echtes iOS:** Chrome (Blink) statt WebKit; Home-Bildschirm-App, getrennte Speicher, 7-Tage-Löschung, Stummschalter, Tastatur und Safe-Area nur auf dem Gerät (Checkliste B, E-047).
- **Kein echtes Google:** Liga nur gegen den Nachbau (`test-backend`, `test-league`, Pfad „Liga Ende-zu-Ende“). Live-Test: „Liga live prüfen“ (B-050).
- **Keine Sprachausgabe/-erkennung:** Headless-Chrome hat keine Stimmen; Hören-Modus läuft, aber ohne Ton.
- **`SHELL`-Lücken findet nur `check-shell`, nicht der Offline-Pfad:** Nach der Installation lädt die App einmal neu (`controllerchange` in `main.js`); dabei legt der Service Worker jede geladene Datei zusätzlich im Cache ab. Eine in `SHELL` fehlende Datei ist danach trotzdem offline da. Fehlt sie, schlägt es nur fehl, wenn dieses Neuladen offline passiert oder abbricht – deshalb bleibt `check-shell` Pflicht (B-070).
- **`file://`:** kein Service Worker, Offline-Pfad übersprungen (Exit 2).
- **Alter Spielstand (2.4.0) wird nicht geladen:** entfällt bis zum Start-Release (E-042, B-093); ab dann Pflichttest mit Migration (Schritt 8 baut die Mechanik).
- **Zufall nur fest, nicht vollständig:** Der Lerner trifft mit Seed immer dieselben Aufgaben. Andere Aufgaben (z. B. „Satz bauen“ in den Modi – im Seed-Lauf kommt keine vor, deshalb der eigene Pfad B-001) prüft nur der jeweilige Pfad.
- **Nicht getestet (offen in B-071):** Speicher voll beim Speichern (B-065), beschädigter Spielstand auf der Platte, Unit-Tests für den Antwortvergleich (`check.js`).
- **Windows/macOS:** Chrome-Suche nur simuliert, echter Lauf siehe Checkliste A.

## Liga live prüfen (B-050, vor dem ersten Mitspieler, ca. 15 Minuten)
Der Nachbau bildet Google nicht vollständig ab (siehe `test-backend`). Diese Punkte einmal gegen die echte Tabelle prüfen, Ergebnis in `10-Audit.md` eintragen:
1. `Code.gs` aus dem Repo einfügen, als Web-App bereitstellen (Kopf der Datei), URL im Browser mit `?a=ping` öffnen → `{"ok":true,"app":"fluenta","api":4}`.
2. In der App (Handy oder PC) Liga eintragen, Profil anlegen, 6-stellige PIN festlegen. In der Tabelle: Blätter `players`, `states` mit **45 Spalten** angelegt, kein Fehler im Apps-Script-Protokoll (Ausführungen).
3. Zelle `players!A2` ansehen: steht dort die ID **mit** sichtbarem `'` am Anfang oder ohne? Beides ist für den Code in Ordnung – Ergebnis notieren (klärt die Annahme hinter der Variante „Apostroph bleibt“).
4. Eine Lektion machen → Zeile in `players` wird aktualisiert, **keine zweite Zeile** für dasselbe Profil; `states` hat `srvRev` 2 oder höher.
5. Zweites Gerät: „Profil laden“ → Profil aus der Liste, PIN → Spielstand kommt an. Fünfmal falsche PIN → „Zu viele Fehlversuche“, in `players` steht `lockUntil`.
6. Beide Geräte in den Flugmodus, auf jedem eine Lektion machen, wieder online, App öffnen: Beide zeigen danach denselben Stand mit beiden Lektionen (B-083).
7. Auf Gerät 2 PIN ändern; Gerät 1 lernt weiter und überträgt (Zeitstempel `updated` ändert sich).
8. Rangliste im Browser `?a=board&g=<code>` öffnen: keine Profil-ID, keine PIN, keine Schlüssel.

## Bekannte Hinweise
- Doppelte Wörter aus `check-content`: Stand 2.4.0: **39 Hinweise** (gemessen in Schritt 1 und 4), meist nur andere Schreibweise der gleichen Bedeutung. Liste in `00-Ausgangslage.md`, Abschnitt 2; Bereinigung B-022.
- Erledigte Testlücken aus `00-Ausgangslage.md` Abschnitt 4: A-01 (B-001), A-02 (B-002), A-04 (B-004), A-05 (B-005, teilweise: alter Spielstand E-042), A-06 (B-006) – alle 2.4.9.

## Bekannte Fehler
Audit-Befunde mit Schwere: `10-Audit.md` (Stand Schritt 5), offene Einträge in `08-Backlog.md`. Ursprüngliche Hinweise: `00-Ausgangslage.md`, Abschnitt 4 (A-01 bis A-13).
