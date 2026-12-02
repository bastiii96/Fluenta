# 10 – Audit (Aufräum-Schritt 5)

Stand: 29.11.2026, Code-Stand `main` = `15a6fb6` (Version 2.4.0). Nur Befunde, **kein App-Code geändert**.
Geprüft: alle Dateien in `js/`, `sw.js`, `index.html`, `config.js`, `backend/Code.gs`, `tools/`, Stichprobe in `content/en/`. Grundlage: `03`, `04`, `08`, `09`.

**Befund-Nummer = Backlog-ID.** Neue Befunde haben B-051 bis B-073 und stehen zusätzlich in `08-Backlog.md`. Bestehende Einträge (B-001, B-003, B-041 – B-049 …) sind hier bewertet und in `08` nachgezogen.

## 0. Methode und Belastbarkeit

| Prüfweg | Was | Belastbarkeit |
|---|---|---|
| Code lesen | Alle App-Dateien vollständig, `Code.gs` vollständig | Fakt (Zeilenangaben zum Stand `15a6fb6`) |
| Headless-Chrome-Proben | Gezielte Abläufe per CDP (Treiber `tools/cdp.mjs`), Proben außerhalb des Repos | Fakt für Chrome; andere Browser nicht geprüft |
| Nachbau `Code.gs` | `SpreadsheetApp` usw. in Node nachgebaut, Angriffe durchgespielt | **Annahme**, dass Google sich wie der Nachbau verhält (Liga lief nie live, B-050) |
| Messung Leistung | CPU-Drosselung ×6 im Headless-Chrome | Näherung für ältere Handys, kein echtes Gerät |
| Inhalt | Stichprobe 30 Grammatik-Aufgaben, 30 Vokabeln, 6 Dialoge (≈ 5 % der Inhalte) | Stichprobe, keine Muttersprachler-Prüfung |

Testlauf zu Beginn: `check-content` 0 Fehler, 39 Hinweise; `smoke` alle 9 Modi „beendet“, keine Konsolenfehler.

**Schwere-Skala** (Wirkung × Wahrscheinlichkeit im heutigen Einsatz):
- **kritisch** – Datenverlust, Datenabfluss oder blockierter Kernablauf bei normalem Gebrauch bzw. sobald die Liga läuft.
- **hoch** – wie kritisch, aber nur unter Bedingungen (bestimmte Aktion, böswilliger Link oder Mitspieler) oder es gefährdet jede künftige Änderung.
- **mittel** – falsches Verhalten oder falsche Messwerte (K1–K4), keine Daten weg.
- **niedrig** – Kosmetik, Wartbarkeit, Randfälle.

Aufwand: klein (< 1 Session), mittel (1 Session), groß (mehrere).

## 1. Zusammenfassung

| Schwere | Anzahl | IDs |
|---|---:|---|
| kritisch | 3 | B-051, B-003, B-052 |
| hoch | 7 | B-045, B-046, B-049, B-053, B-054, B-064, B-071 |
| mittel | 12 | B-055, B-056, B-057, B-058, B-061, B-062, B-063, B-065, B-066, B-068, B-069, B-070 |
| niedrig | 13 | B-001 (App), B-014, B-041, B-042, B-043, B-044, B-047, B-048, B-059, B-060, B-067, B-072, B-073 |

Kernaussagen:
1. **B-001 ist kein App-Fehler**, sondern eine Grenze des simulierten Lerners. Daneben steckt aber ein echter Absturz: „Weiß ich nicht“ bei „Satz bauen“ friert die Runde ein (B-051).
2. **B-003 ist bestätigt und schärfer als vermutet:** Jeder Tab mit altem Stand im Speicher überschreibt beim Verlassen den neueren Stand im Gerät. Realistisch bei Browser-Tab + installierter App.
3. **Liga: in dieser Form nicht in Betrieb nehmen.** Über eine fremde Gruppe lässt sich jeder Spielstand lesen und überschreiben (B-052). PIN, Einladungslink und ungefilterte Server-Daten kommen dazu.
4. **Inhalts-IDs hängen an Position und Text** (B-064). Jede Inhaltsergänzung nach Schritt 9 würde Fortschritt verschieben oder verwerfen. Vor Schritt 7/8 festschreiben.
5. Leistung und Offline-Start sind unkritisch (gemessen). Barrierefreiheit hat Lücken bei Kontrast und Screenreader-Meldungen.

## 2. Korrektheit und Logik

### B-001 Boss hängt in „Satz bauen“ – Ursache geklärt
- **Ort:** `tools/smoke.mjs` (STEP), `js/session.js:822–846`.
- **Befund:** Der simulierte Lerner klickt zufällig auf ein freies Wort in der Bank **oder** auf ein schon gelegtes Wort im Satz (legt es zurück). Das ist eine Irrfahrt; die erwartete Klickzahl bis „alle Wörter liegen“ wächst exponentiell: 7 Wörter ≈ 160, 8 ≈ 300, 10 ≈ 1.200, 12 ≈ 4.600 Klicks (berechnet). Grenze im Rauchtest: 400 Schritte. `b1-cond1` hat einen 8-Wort-Satz, der Inhalt hat Sätze bis 14 Wörter. Die App selbst blockiert nicht: Prüfen wird frei, sobald alle Wörter liegen.
- **Schwere:** App niedrig (kein Fehler), Test hoch (verdeckt echte Hänger, siehe B-051).
- **Empfehlung:** In Schritt 7 den simulierten Lerner bei `s` die Bank von links nach rechts abräumen lassen (gelegentlich vertauscht). Zusammen mit B-002 (Hänger = Fehler). Kein App-Fix.
- **Aufwand:** klein.

### B-051 „Weiß ich nicht“ bei „Satz bauen“ friert die Runde ein – **kritisch** – **behoben in 2.4.1**
- **Behebung (S6, 01.12.2026):** `check()` Fall `s` wertet nur eine gelegte Reihenfolge (Array) aus; „Weiß ich nicht“ = falsch, Titel „So geht's:“, Lösung mit „Warum“ und Tipp. Regressionstest: Pfad „B-051“ in `tools/smoke.mjs`.
- **Ort:** `js/session.js:981–985` setzt `q.ans = ""`, `check()` Zeile 1263 ruft `q.ans.map(...)`.
- **Befund:** `TypeError: q.ans.map is not a function`. `SES.answered` ist schon `true`, es gibt kein Feedback und keinen „Weiter“-Knopf. Die Runde lässt sich nur über X verlassen; im Boss/Endboss nur ohne Ergebnis. Bestätigt im Headless-Chrome. Der Rauchtest findet es nicht, weil er bei `s` nie „Weiß ich nicht“ drückt.
- **Folge:** Häufiger Normalweg („ich kann den Satz nicht“) blockiert Lektion und Boss.
- **Empfehlung:** In `check()` Fall `s`: bei `dunno` bzw. Nicht-Array als falsch werten und die Lösung zeigen. Regressionstest: `s` + „Weiß ich nicht“ → Feedback mit Lösung, Runde läuft weiter.
- **Aufwand:** klein.

### B-055 „Ich hatte recht“ im Boss und Endboss – mittel – **behoben in 2.4.3**
- **Behebung (S6, 01.12.2026):** `check()` setzt im Modus `boss` (Boss und Endboss) `override = false` (E-037). Regressionstest: Pfad „B-055/056“.
- **Ort:** `js/session.js:1165, 1200, 1256, 1395` (Override ohne Modusprüfung), `bossRun` 1879 ff.
- **Befund:** Bei getippten Antworten (vtype, mg, g, t, sw, ew) erscheint im Boss „Ich hatte recht“. Jede falsche Tippantwort lässt sich zum Treffer machen; der Boss ist damit beliebig gewinnbar. Bestätigt im Headless-Chrome.
- **Folge:** Mastery-Gate und Kennzahl K3 (Bosse) sind nicht belastbar. Schaden nur für den Lernenden selbst.
- **Empfehlung:** Override im Boss/Endboss abschalten oder nur mit Kennzeichnung in den Kennzahlen (B-027) zulassen. Entscheidung nötig; Empfehlung: abschalten (Boss = Prüfung).
- **Aufwand:** klein.

### B-056 „Ich hatte recht“ setzt die Wiederholung zurück – mittel – **behoben in 2.4.3**
- **Behebung (S6, 01.12.2026):** `record()` merkt bei möglichem Override den Leitner- und Fehlerheft-Stand (`q.before`); `advance()` stellt ihn bei „Ich hatte recht“ wieder her und bewertet dann +1 (nicht bei Wiederholung). Ein schon vorher bestehender Fehlerheft-Eintrag bleibt und zählt als einmal korrigiert. Regressionstest: Stufe 5 → 6, `ko` unverändert, alter Fehlerheft-Eintrag bleibt.
- **Ort:** `js/session.js:1524` (`F.grade(id, false)` bei der Antwort), `advance()` 1533–1538 (`F.grade(id, true)`).
- **Befund:** Erst wird falsch bewertet (Stufe → 1), beim Weitergehen richtig (Stufe → 2). Eine Karte auf Stufe 5 (35 Tage) landet nach „Ich hatte recht“ auf Stufe 2 (3 Tage), `ko` bleibt erhöht. Bestätigt: `s:5 → s:2, ko:1`. Zusätzlich löscht der Override einen bestehenden Fehlerheft-Eintrag samt Historie.
- **Folge:** Richtige Alternativformulierungen kosten lange Intervalle; Trefferquote und K2 verzerrt.
- **Empfehlung:** Leitner-Stand vor der Bewertung in `q` merken und beim Override wiederherstellen, dann +1. Fehlerheft-Eintrag nur entfernen, wenn er in dieser Antwort entstanden ist.
- **Aufwand:** klein.

### B-067 Normalisierung „were“ → „we are“ – niedrig
- **Ort:** `js/check.js:18` (`(you|they|we)re` trifft auch „were“).
- **Befund:** „were“ wird zu „we are“. Folge 1: „They we're tired“ gilt als richtig für „They were tired“ (bestätigt). Folge 2: Bei Sätzen mit „were“ ändert sich die Wortzahl; die Tippfehler-Erkennung greift dort nicht („If I wer you“ = falsch statt Tippfehler).
- **Empfehlung:** Regel auf `youre|theyre` beschränken; „were“ nie umwandeln. Unit-Test (B-071).
- **Aufwand:** klein.

### Bewertung der Einträge aus Schritt 4
| ID | Ergebnis am Code | Schwere | Empfehlung |
|---|---|---|---|
| B-041 | Bestätigt: je Stufe max. 4 G + 2 V + 1 L = 21 Fragen (C1: 16); Texte nennen 24 (`views.js:547, 585, 702`). | niedrig | Text an Code („bis zu 21 Fragen“). Code an 24 hieße Lernpfad-Umbau. Klein, S6 optional. |
| B-042 | Bestätigt: 2×6 + 3×8 + 3×11 + 2×14 = 97. „Duellant“ unerreichbar. | niedrig | Abzeichen auf „alle 10 richtig“ statt 100 Punkte; Kommentar korrigieren. Klein. |
| B-043 | Bestätigt: Optionsreihenfolge (`renderQ` → `F.shuffle` ohne Seed) und Ablenker (`vDistract` mit `Math.random`) je Gerät verschieden. | niedrig | Seed des Duells an `renderQ`/`vDistract` durchreichen. Erst nach S9. |
| B-044 | Bestätigt, ergänzt: auch `F.startLevelTest` (keine Aufrufer). | niedrig | In S8 entfernen (Felder mit Migration über `S.v`). |
| B-047 | Bestätigt. Bewertung je Antwort ist didaktisch richtig (jeder Abruf ist ein Lernereignis), Abbruch verändert nur Bewertungen, keine Sterne/Bosse. | niedrig | Als gewollt in `03` F-016 festhalten, nicht ändern. |
| B-048 | Bestätigt (`finishPlacement`, `views.js:408–412`): `level` kann unter `maxLevel` fallen. | niedrig | Entscheiden: `level = max(level, start)` oder bewusst zulassen. Nach S9. |

## 3. Risiken für Spielstände

### B-003 Alter Stand im Speicher überschreibt neueren – **kritisch** (bestätigt) – **behoben in 2.4.4**
- **Behebung (S6, 01.12.2026):** Revision je Spielstand statt Zeitstempel (Mobil-Vorgabe E-041: dieselbe Regel später im Server). Details und Grenzen: `04` Abschnitt 11. Regressionstest: Pfad „B-003“ (fremdes Fenster speichert neuer, wieder sichtbar, Revision zählt, Import, gelöschtes Profil). Echter Test mit zwei Tabs: S7 (B-071).
- **Review (01.12.2026, eigener Chat):** mergen nach Nachbesserung. Behoben vor Merge: Absturz bei offener Lektion, wenn der Spielstand verschwindet (Runde/Dialog werden geschlossen, Testfall f). Offen: B-090 (Entscheidung fehlender Speicher), B-091 (Speichern ohne Änderung), B-092 (`pageshow`).
- **Ort:** `js/main.js:49–53` (`visibilitychange` → `F.save(true)`), `js/store.js:121–137` (`F.save` schreibt den ganzen Stand ohne Prüfung), `controllerchange` in `main.js`.
- **Befund:** `F.save` schreibt blind den Stand aus dem Arbeitsspeicher. Probe: Stand in localStorage von außen geändert (wie durch zweiten Tab), dann Neuladen → alter Stand zurückgeschrieben (999 statt 5 XP). Nach `localStorage.clear()` + Neuladen bleibt ein verwaister Spielstand ohne Profilliste.
- **Realistische Fälle:** (1) Browser-Tab und installierte App oder zwei Tabs: Der zuletzt verlassene Tab gewinnt, die Lernzeit im anderen ist weg. (2) Nutzer löscht Browserdaten bei offener App. (3) Rauchtest A-03. Ein Tab im Hintergrund, der später wieder sichtbar wird, schreibt bei der nächsten Aktion seinen alten Stand.
- **Empfehlung:** Vor jedem Schreiben `updatedAt` im Gerät mit dem eigenen vergleichen; ist das Gerät neuer, nicht schreiben, sondern neu laden bzw. Hinweis „In anderem Fenster geändert“. Zusätzlich `storage`-Ereignis auswerten und bei `visible` neu laden. Regressionstest mit zwei Seiten im Rauchtest.
- **Aufwand:** mittel.

### B-045 Laden überschreibt ohne Rückfrage – hoch (bestätigt, ergänzt) – **behoben in 2.4.5**
- **Behebung (S6, 01.12.2026):** `F.confirmLoad` (Vergleich, Bestätigung, Warnung bei neuerem Gerätestand) für Sicherung und Liga; `F.checkState` (Mindestprüfung der Struktur); Sicherung ohne ID = neues Profil; danach `afterLogin` (Sprache, Migration). Mit B-090 (fehlender Speicher). Offen: Punkt (4) „Tabellen-Stand älter als lokaler“ ist nur über die Warnung abgedeckt; echter Abgleich mit B-083. Regressionstest: Pfade „B-045“, „B-090“.
- **Ort:** `views.js:1231–1240` (Sicherung laden), `views.js:224–232` (Profil von anderem Gerät).
- **Befund:** Bestätigt wie in `08`. Ergänzt: (1) Datei **ohne** `state.id` überschreibt das gerade aktive Profil (`o.state.id || keepId`). (2) Keine Strukturprüfung: `mergeState` füllt nur fehlende Felder, falsche Typen (z. B. `srs` als Text) führen später zu Abstürzen. (3) Kein `F.migrate`, kein `loadContent` für eine andere Sprache. (4) Beim Profil-Laden kann der Stand der Tabelle älter sein als der lokale (unsynchronisierte Fortschritte), er gewinnt trotzdem.
- **Empfehlung:** Vor dem Überschreiben Vergleich zeigen (Name, Datum `updatedAt`, XP, Niveau) und bestätigen lassen; Mindestprüfung der Struktur; danach `migrate` + `afterLogin`. Fehlt `id`: neues Profil anlegen statt überschreiben.
- **Aufwand:** klein–mittel.

### B-064 Inhalts-IDs hängen an Position und Text – hoch – **behoben in 2.4.7**
- **Behebung (S6, 01.12.2026):** `tools/freeze-ids.mjs` (einmalig) hat 525 Grammatik-Aufgaben, 50 Lesefragen und 65 Dialogen eine feste `id` gleich der bisher berechneten ID gegeben (Vorher/nachher-Vergleich mit der echten App-Logik, keine Migration nötig). `content.js` übernimmt die `id` jetzt auch bei Lesefragen und Dialogen. `tools/ids-frozen.json` friert alle 640 IDs, 746 Vokabel-IDs und deren Set-Zuordnung ein; `check-content` meldet fehlende/doppelte `id`, verschwundene IDs (außer „ausgemustert“) und verschobene Sets, `--update-ids` übernimmt neue. Regressionstests: `tools/check-content-selftest.mjs` (manipulierte Kopien) und Rauchtest-Pfad „B-064“; beide am alten Stand rot. Bleibt: Slug-Kollision (60 Zeichen) wird nicht eigens gemeldet, zwei Wörter mit gleichem Slug verschmelzen weiter still (heute keine Kollision, Liste geprüft).
- **Ort:** `js/content.js:251` (Grammatik `thema:index`), 284 (Lesefrage `r:text:index`), 298 (Dialog `d:paket:index`), 193 (Vokabel `v:` + Slug des Englischen), 316–343 (Auto-Sets nach Anzahl).
- **Befund:** 0 von 525 Grammatik-Aufgaben haben eine eigene `id`. Wird eine Aufgabe eingefügt, gelöscht oder umsortiert, verschieben sich alle folgenden IDs: Leitner-Stände und Fehlerheft hängen dann an der **falschen** Aufgabe. Ändert man das Englisch einer Vokabel, ist ihr Fortschritt still weg (`dueList` filtert unbekannte IDs). Kommen Wörter in eine Rubrik ohne `set`, ändern sich die Auto-Sets; Sterne `v:A1-alltag-1` gelten dann für andere Wörter. Slug kürzt auf 60 Zeichen (Kollision möglich).
- **Folge:** Jede Inhaltsarbeit (B-022, B-031, B-033 …) beschädigt bestehende Spielstände unbemerkt; Kennzahlen K2/K4 werden falsch.
- **Empfehlung:** Einmalig jeder Aufgabe, jedem Dialog und jeder Lesefrage eine feste `id` geben, **gleich der heutigen berechneten ID** (dann ist keine Migration nötig). Vokabel-IDs und Auto-Set-Zuordnung einfrieren (Liste in `tools/`); `check-content` meldet fehlende `id`, doppelte IDs und verschwundene IDs gegenüber der eingefrorenen Liste. `06` um die Regel ergänzen. Muss vor Schritt 7 (Testdateien mit Spielständen) und vor jeder Inhaltsänderung passieren.
- **Aufwand:** mittel (skriptbar).

### B-065 Speichern scheitert still – mittel
- **Ort:** `store.js:17–24` (`ls.set` → `false` ohne Meldung), `content.js:145, 150` (`localStorage.setItem` ohne `try`).
- **Befund:** Voller Speicher, Privatmodus oder gesperrter Speicher: Fortschritt wird nicht gespeichert, die App sagt nichts. Gemessen: Spielstand bei voll genutzten Inhalten ≈ 122 KB, also weit unter üblichen Grenzen; Hauptrisiko ist daher nicht die Größe, sondern Browser, die Daten selbst löschen. Safari löscht laut WebKit (Ankündigung 2020, heute nicht erneut geprüft) per Skript geschriebene Daten von Websites nach 7 Tagen ohne Besuch; installierte Web-Apps sind ausgenommen.
- **Empfehlung:** Fehlschlag sichtbar melden; `navigator.storage.persist()` anfragen; Hinweis „Installieren oder Sicherung speichern“ für Safari ohne Installation; Erinnerung an Export, solange keine Liga-Sicherung läuft.
- **Aufwand:** klein–mittel.

### B-066 Spielstand ohne Schema – mittel (löst der Umbau)
- **Ort:** `store.js:73–84` (`merge` zwei Ebenen, keine Typen), `S.v` unbenutzt.
- **Befund:** Fehlende Felder werden ergänzt, falsche Typen nicht. Umbenennen oder Entfernen von Feldern ist nicht möglich. Bekannt (B-024).
- **Empfehlung:** In S8 mit `S.v` und Migrationsfunktionen lösen, mit Testdatei aus 2.4.0 (B-005). Bis dahin keine Feldänderungen. **Überholt durch E-042 (01.12.2026):** Test-Spielstände werden nicht migriert; Testdatei erst für Stände ab Start-Release.
- **Aufwand:** im Umbau enthalten.

### B-060 Push nach Profilwechsel schreibt ins neue Profil – niedrig – **behoben in 2.4.4**
- **Behebung (S6, 01.12.2026):** `push` hält das Profil beim Start fest; Warteschlange je Profil. Regressionstest: Pfad „B-060“ mit verzögertem Netz-Stub und Profilwechsel.
- **Ort:** `league.js:124–152`, Aufrufer `views.js:159–161`.
- **Befund:** `push` baut die Daten synchron, setzt aber nach dem `await` `F.S.sync.last` bzw. `fluenta.queue` mit `F.S` – das ist dann schon das neue Profil. Die Warteschlange hält nur ein Profil; ein fehlgeschlagener Push des alten Profils wird nie nachgeholt.
- **Empfehlung:** Profil-ID beim Start von `push` festhalten; Warteschlange je Profil.
- **Aufwand:** klein. Mit B-003 erledigen (gleiche Stelle).

## 4. Sicherheit (B-023)

**Stand 2.4.8 (Liga-Block, 01.12.2026):** B-052, B-049, B-046, B-053, B-057, B-062 behoben, Modell: Geräteschlüssel je Gerät + PIN nur zum Anmelden (E-043, `04` §8/§9). Nachweis im `Code.gs`-Nachbau (`tools/test-backend.mjs`, seit Review 26 Fälle in 5 Varianten, rot am alten Stand), in der App-Logik (`tools/test-league.mjs`, 10 Fälle) und im Rauchtest (Pfade „Liga Ende-zu-Ende“, „B-053 Einladung“, rot am alten Stand). Gegen echtes Google weiterhin ungetestet (B-050). Offen: B-063 (Datenhinweis), B-094 (Geräte verwalten).

**Gesamtbewertung B-023:** Für eine private Familien-Liga ist ein einfaches Modell (URL + PIN) angemessen. Der heutige Stand erfüllt aber selbst das nicht: Ein einziger Mitspieler mit der Liga-URL kann jeden Spielstand lesen und überschreiben (B-052). Vor B-050 (Inbetriebnahme) müssen B-052, B-049, B-046, B-053 und B-054 behoben sein. Für die Hosting-Frage (B-012) heißt das: Ein öffentliches Repo ändert an diesen Lücken nichts, weil die Sicherheit ohnehin nicht auf Geheimhaltung des Codes beruhen darf (der App-Code ist bei jedem Hosting für jeden lesbar).

### B-052 Fremde Gruppe öffnet jeden Spielstand – **kritisch** (am Nachbau bestätigt) – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** Profil und Spielstand hängen an (ID, Gruppe); in einer fremden Gruppe entsteht nur ein eigenes, leeres Profil. Test: `test-backend` „B-052“, Rauchtest „Liga Ende-zu-Ende“.
- **Ort:** `backend/Code.gs:63` (Profil = ID **und** Gruppe), 69 (`readState(id)`), 88 / 97–106 (`writeState` sucht nur nach ID), 107–111.
- **Befund:** Die PIN wird je (ID, Gruppe) geprüft, der Spielstand aber nur nach ID gesucht. Ablauf im Nachbau: `push` mit Opfer-ID in Gruppe „boese“ (dort keine PIN, eigene PIN wird gesetzt) → `pull` in „boese“ liefert den vollständigen Spielstand des Opfers inkl. PIN-Hash und Fehlerheft. Ein weiterer `push` mit `state` überschreibt die Sicherung des Opfers. IDs aller Spieler stehen in `board`.
- **Empfehlung:** Spielstand je (ID, Gruppe) ablegen **oder** eine ID nur in einer Gruppe zulassen; `pull`/`push` ohne passende Zeile ablehnen. Test im Nachbau als Regressionstest (B-071).
- **Aufwand:** klein.

### B-049 Profile ohne PIN – hoch (bestätigt) – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** Server legt ohne PIN kein Profil an (`NEED_PIN`), `setpin`/`login` nur für bestehende Profile mit gültigem Schlüssel bzw. PIN. App überträgt ohne PIN nichts (Status „PIN fehlt“, PIN-Blatt beim Einrichten der Liga).
- Bestätigt wie in `08`. Ergänzung: Das Onboarding verlangt die PIN nur, wenn die Liga **vor** der Einrichtung bekannt ist; der spätere Weg (`views.js:1055–1058`) zeigt nur einen Toast und pusht sofort ohne PIN.
- **Empfehlung:** Server lehnt `push`/`pull`/`setpin` ohne PIN ab (Ausnahme: allererster Push legt die PIN fest, und zwar nur mit PIN). App verlangt die PIN, bevor sie zum ersten Mal pusht.
- **Aufwand:** klein.

### B-046 PIN-Hash wirkt als Schlüssel – hoch (bestätigt) – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** Geräteschlüssel (128 Bit, nur in `fluenta.dev.<id>`) statt PIN-Hash für `push`/`setpin`; PIN nur für `login` mit Sperre (5 Fehlversuche → 15 min, `CacheService`, best effort). Tabelle speichert nur HMAC mit Server-Salz. `pinHash` weder im Spielstand noch im Export (beim Laden entfernt, Server entfernt ihn ebenfalls). Restrisiko: Wer das entsperrte Gerät hat, hat das Profil (kein Bankschutz, Hinweistext bleibt).
- Bestätigt wie in `08`. Ergänzungen: Der Hash steckt auch in jeder **Sicherungsdatei** (`views.js:1215`) und im Klartext in der Tabelle (`players.pin` und im `state`). Durchprobieren: 10.000 Versuche bei 4 Ziffern, ohne Bremse; die Kontingente von Apps Script verlangsamen das, verhindern es aber nicht (Annahme, nicht gemessen).
- **Empfehlung:** (1) `pinHash` nie im `state` und nicht im Export mitsenden. (2) Server speichert nicht den App-Hash, sondern einen eigenen Hash davon mit Server-Salz (Skript-Eigenschaft). (3) Fehlversuche je ID zählen und sperren (z. B. 5 Versuche, dann 15 Minuten, `CacheService`). (4) Ehrlicher Hinweistext bleibt („kein Bankschutz“).
- **Aufwand:** mittel.

### B-053 Einladungslink stellt die Liga ohne Rückfrage um – hoch – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** Rückfrage mit Liga-Code, Adresse (gekürzt), Hinweis auf übertragene Daten und „ersetzt deine bisherige Liga“; Pfad streng `/macros/s/<ID>/exec`. Ein fremdes Skript dieser Form bleibt möglich – die Rückfrage ist der Schutz. Test: Rauchtest „B-053 Einladung“.
- **Ort:** `main.js:31–39`, `league.js:340–348`.
- **Befund:** Öffnet man einen `#join=`-Link, wird die Liga-Adresse sofort und still übernommen (nur Toast). Die Prüfung „nur `script.google.com`“ schützt nicht: Jeder kann dort kostenlos ein eigenes Skript bereitstellen. Danach sendet die App bei jedem Speichern den ganzen Spielstand samt PIN-Hash an dieses Skript, und dessen Antwort landet ungefiltert in der Oberfläche (B-054). Eine bestehende Liga wird ebenfalls ohne Nachfrage ersetzt.
- **Empfehlung:** Bestätigungsdialog mit Liga-Code und Hinweis „Dein Fortschritt wird an diese Liga gesendet“; bei bestehender Liga ausdrücklich „ersetzen?“. Pfad auf `/macros/s/<ID>/exec` prüfen. Kleiner UI-Eingriff, als Sicherheits-Fix zulässig.
- **Aufwand:** klein.

### B-054 Ungeprüfte Werte landen im HTML – hoch – **behoben in 2.4.2**
- **Behebung (S6, 01.12.2026):** `F.face` lässt als Farbe nur `#rrggbb` zu (sonst `#5b4cf5`); `fullSol` escaped `it.g` vollständig. Regressionstest: Pfad „B-054“ in `tools/smoke.mjs` (Farbe mit Markup, `g`-Aufgabe mit `<img onerror>`). Offen bleibt der allgemeine Escaping-Test aller Vorlagen (B-071, S7).
- **Ort:** `util.js:362` (`fill="${bg}"` ohne Prüfung) über `F.avatar`/`F.face` mit `p.color` aus Liga-Board (`views.js:840, 846, 203`), Profilliste und Import; `session.js:1211–1214` (`it.g` ungeschützt in `fullSol`, nur der Lösungsteil ist escaped).
- **Befund:** (1) `color` kommt von der Tabelle bzw. aus importierten Dateien und wird roh in SVG-Attribute geschrieben. `Code.gs` kürzt auf 9 Zeichen, ein fremdes Skript (B-053) oder eine manipulierte Sicherung nicht. (2) Grammatik-Lücken aus importierten Paketen (`g`) gehen ungeschützt in `innerHTML`. Damit kann ein Paket trotz Sandbox-Import (E-024) Code im App-Kontext ausführen und an localStorage und Liga-Adresse kommen. Alle anderen `innerHTML`-Stellen nutzen `F.esc` korrekt (geprüft: 18 Stellen in `views.js`, alle Vorlagen in `session.js`).
- **Empfehlung:** Farbe nur aus `F.COLORS` bzw. `/^#[0-9a-f]{6}$/i` zulassen (sonst Standardfarbe), an einer Stelle (`F.face`). `fullSol` vollständig escapen. Regel in `04` Abschnitt 9 ergänzen: Werte in Attributen und SVG ebenfalls prüfen. Automatische Prüfung: einfacher Test, der alle Vorlagen mit `<script>`-Werten füttert (B-071).
- **Aufwand:** klein.

### B-057 PIN-Änderung ohne Serverbestätigung zerstört den Sync – mittel – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** PIN liegt nicht mehr auf dem Gerät; `setpin` mit Geräteschlüssel, lokal ändert sich erst nach `ok` etwas. Andere Geräte laufen mit ihrem Schlüssel weiter.
- **Ort:** `views.js:1197–1206`.
- **Befund:** Der neue Hash wird lokal gespeichert, bevor der Server zugestimmt hat. Scheitert `setpin` (offline, Fehler), hat das Gerät eine andere PIN als die Tabelle: Jeder weitere Push endet mit „PIN falsch“, die App zeigt nur „Verbindungsfehler“. Gleiches Bild, wenn auf einem zweiten Gerät die PIN geändert wird.
- **Empfehlung:** Neuen Hash erst nach `ok` übernehmen; bei „PIN falsch“ beim Push eine klare Meldung mit Weg „PIN neu eingeben“.
- **Aufwand:** klein.

### B-062 Server prüft Werte nicht – mittel – **behoben in 2.4.8**
- **Behebung (S6 Liga-Block, 2.4.8, E-043):** Formate per Regex (sonst Standardwert), Zahlen mit Grenzen (weekXP ≤ 100.000, totalXP ≤ 10⁸, Serie ≤ 10.000, Duell 0–100 nur heute ±1 Tag), alle Texte mit Apostroph, Steuerzeichen entfernt; Spielstand muss JSON-Objekt mit derselben ID sein. Zusätzlich gefunden: Spielstand-Stücke, die mit `'` begannen, verloren dieses Zeichen (Google entfernt es) → JSON kaputt; jetzt jedes Stück mit Apostroph. Fälschen bleibt möglich (Familien-Liga, bewusst akzeptiert).
- **Ort:** `Code.gs:80–86`.
- **Befund:** XP, Duell-Punkte, Serie ungeprüft (bekannt). Zusätzlich: `color`, `lang`, `lvl` ohne Format- und Apostroph-Schutz; ob Google Formeln in als Text formatierten Zellen per `setValues` auswertet, ist **nicht** geprüft (Annahme: Text-Format verhindert es). Duell: erster Eintrag je Tag zählt, Punkte frei wählbar.
- **Empfehlung:** Obergrenzen (Duell ≤ 97 bzw. Maximum laut App, weekXP ≤ Plausibilitätswert je Tag), Formate per Regex, alle Textfelder mit Apostroph. Fälschen wird damit aufwendiger, nicht unmöglich (bewusst akzeptiert: Familien-Liga).
- **Aufwand:** klein.

### B-063 Datenhinweis fehlt – mittel
- **Befund:** Bei jedem Push geht der **ganze** Spielstand in die Tabelle: Fehlerheft mit eigenen Antworten, Lernzeiten je Tag, PIN-Hash. Der Besitzer der Tabelle sieht alles im Klartext. Mit E-030 (Kennzahlen) kommt mehr dazu. In der App steht dazu nur „als Sicherung in der Liga-Tabelle“.
- **Empfehlung:** Vor dem Pilot ein kurzer Hinweis beim Liga-Beitritt: was übertragen wird, wer es sieht, wie man löscht (heute: nur der Tabellenbesitzer, B-050). Datensparsamkeit: `pinHash` raus (B-046).
- **Aufwand:** klein.

### Weitere Punkte ohne eigenen Eintrag
- Paket-Import: Regex aus `tr` läuft im App-Kontext (bekannt, `04`). Risiko nur bei selbst importierten Dateien, niedrig. Wird mit B-054 (Escaping) ausreichend begrenzt.
- `F.League.test` hat kein Zeitlimit; der Knopf hängt bei schlechtem Netz. Niedrig, im Liga-Block mitnehmen. **Erledigt 2.4.8** (15 s).

## 5. Liga-Logik und Betrieb

### B-058 Wochenabschluss rechnet mit falschen Daten – mittel
- **Ort:** `league.js:264–299` (`rollover`), Aufrufe `main.js:21, 29`, `Code.gs` (`players` hält nur die aktuelle Woche).
- **Befund:** Der Server speichert je Spieler nur `week` und `weekXP` der letzten Meldung. Wer in der neuen Woche schon gelernt hat, zählt für die alte Woche mit 0 XP. Zudem läuft `rollover` beim Start mit dem zwischengespeicherten Board **vor** dem Abruf. Folge: falsche Plätze, Auf-/Abstieg und Wochensiege, sobald echte Mitspieler dabei sind.
- **Empfehlung:** Server hält zusätzlich `prevWeek`/`prevWeekXP`; `rollover` erst nach erfolgreichem `refresh` (offline: Bots + zuletzt bekannte Werte, Hinweis „vorläufig“).
- **Aufwand:** mittel.

### B-059 Tabelle ignoriert Ligastufe und Sprache – niedrig
- **Ort:** `league.js:223–260`.
- **Befund:** Alle echten Spieler der Gruppe landen in jeder Tabelle, unabhängig von ihrer Liga (Bronze … Diamant) und Sprache. Bei mehr als 10 echten Spielern (Zielgruppe bis 15) hat die Tabelle über 10 Plätze, Bots fallen weg, Auf-/Abstieg bezieht sich auf die längere Liste.
- **Empfehlung:** Entscheiden: (a) eine gemeinsame Familien-Tabelle ohne Stufen-Fiktion oder (b) echte Stufen je Gruppe. Nach S9, vor dem Pilot mit Liga.
- **Aufwand:** klein (a) bis mittel (b).

### B-061 Server liest bei jedem Aufruf ganze Blätter – mittel
- **Ort:** `Code.gs:31, 62, 85, 98, 108`.
- **Befund:** Jeder Push liest `players`, `duel` und `states` komplett. `states` enthält alle Spielstände (gemessen bis ≈ 122 KB je Profil, bei 15 Spielern ≈ 1,8 MB) – nur um eine Zeile zu finden. Dazu sendet die App bei jedem Push den ganzen Stand (alle 45 s während des Lernens). Unter der Skript-Sperre (bis 20 s Wartezeit) und dem App-Zeitlimit (15 s) sind Zeitüberschreitungen bei mehreren Geräten wahrscheinlich (Annahme, nicht gemessen; Liga lief nie).
- **Empfehlung:** Zeile über `TextFinder` bzw. nur Spalte A suchen; Spielstand nur senden, wenn er sich seit dem letzten Push geändert hat bzw. höchstens alle paar Minuten, Kurzwerte öfter. Vor B-050 im Live-Test messen.
- **Aufwand:** klein–mittel.

## 6. Offline-Verhalten

Gemessen: Nach dem ersten Öffnen 44 Einträge im Cache `fluenta-2.4.0`; Neustart im Offline-Modus lädt alle 59 Themen ohne Fehler. Update-Ablauf (Hinweis, kein Neuladen in der Runde) entspricht F-071.

### B-070 Offline-Lücken und Pflegeaufwand – mittel
- **Ort:** `sw.js:12–30, 64–74`.
- **Befund:** (1) `SHELL` wird von Hand gepflegt. Schritt 8 legt neue Dateien an (`session-core.js` …); fehlt eine in `SHELL`, läuft die App online, offline aber nicht. (2) Fehlende Dateien bei der Erstinstallation werden still übergangen (`catch(() => {})`); offline erscheint später „Inhalte fehlen“. (3) Start wartet bei schlechtem Netz bis zu 3 s aufs Netz. (4) Tippt man in einem Tab „Aktualisieren“, laden auch andere offene Tabs neu, auch mitten in einer Runde.
- **Empfehlung:** Vor S8 ein Test, der `SHELL` mit den Skripten in `index.html` abgleicht (Teil von B-071). (2) Bei unvollständigem Vorab-Cache nicht aktivieren bzw. erneut versuchen. (3)–(4) nach S9.
- **Aufwand:** klein (Test), sonst klein–mittel.

## 7. Leistung auf älteren Handys

Messung mit CPU-Drosselung ×6 (grobe Näherung an ein einfaches Handy): Inhalte laden und aufbauen 39 ms, Lernpfad rendern < 10 ms, Liga rendern 54 ms, 10 Ablenker berechnen 102 ms (≈ 10 ms je Auswahlaufgabe), Blitzrunde starten 87 ms, Lektion starten 43 ms. Inhaltsumfang: 59 Themen, 640 Aufgaben, 746 Wörter, 15 Texte.

**Bewertung:** Kein Handlungsbedarf. Kleinigkeiten für S8 (ohne eigenen Eintrag, unter B-072): `F.checkPool()` und `F.dueList()` werden je Ansicht doppelt berechnet; jede Ansicht baut komplett neu auf. Größter Lastfaktor ist der Liga-Push (B-061), nicht die Oberfläche.

## 8. Barrierefreiheit

Vorhanden und korrekt: Dialoge mit `aria-modal`, `inert` im Hintergrund, Fokusführung in Sheets, Esc, `aria-live` im Feedback, `aria-current` in den Reitern, `:focus-visible`, eine `prefers-reduced-motion`-Regel.

### B-068 Kontrast unter WCAG AA – mittel
- **Ort:** `css/app.css` (Variablen Z. 2–30, `.btn.good/.coral/.bad` Z. 204–220).
- **Befund (berechnet):** Weiße Schrift auf `--good` 2,5 : 1 („Weiter“ nach richtiger Antwort), auf `--coral` 2,8 : 1 (Boss-Knöpfe), auf `--bad` 3,7 : 1. `--mute` auf `--sunk` 4,1 : 1, teils bei 11 px. Ziel AA: 4,5 : 1 (große Schrift 3 : 1).
- **Empfehlung:** Dunklere Knopf-Töne (`--good-d`, `--coral-d` reichen auch nicht ganz: 3,8 / 3,9) oder dunkle Schrift auf hellen Flächen. Design-Änderung → nach S9 mit B-018, außer du gibst es für S6 frei.
- **Aufwand:** klein.

### B-069 Screenreader-Lücken – mittel
- **Befund:** (1) Toasts (`util.js:108–115`) ohne `role="status"`/`aria-live`; wichtige Meldungen („Nochmal tippen zum Abbrechen“, „Zu wenige Kristalle“, „Liga übernommen“) werden nicht vorgelesen. (2) Eingabefelder der Aufgaben haben nur Platzhalter, kein Label. (3) Farbfelder im Gesichts-Editor (Haut, Augen, Hintergrund) ohne Namen. (4) „Paare finden“ meldet richtig/falsch nur über Farbe und Ton. (5) Blitzrunde: 60 s ohne Verlängerung – als Spielprinzip vertretbar, dokumentieren.
- **Empfehlung:** (1) und (2) sind klein und ohne sichtbare Änderung; (3)/(4) `aria-label` bzw. Live-Meldung. Nach S9, (1)/(2) auf Wunsch in S6.
- **Aufwand:** klein.

## 9. Wartbarkeit

| Punkt | Befund | Empfehlung |
|---|---|---|
| Dateigrößen | `session.js` 2.334, `views.js` 1.293, `app.css` 3.154 Zeilen | B-024 (S8) löst das |
| B-014 Zeilen > 120 Zeichen | 257 Zeilen: 182 HTML-/SVG-Vorlagen, 75 sonstige (`views.js` 154, `session.js` 61, `util.js` 38). Regel und Code passen nicht zusammen. | Regel anpassen: „Vorlagen ausgenommen“; Prettier (B-007, `printWidth` 120) bricht den Rest in S8 um. Niedrig. |
| B-044 toter Code | bestätigt, plus `F.startLevelTest` | S8 |
| B-072 Duplikate | Moduslisten „ohne Tipp/ohne Abbruch/ohne XP“ an 3 Stellen (`session.js:188, 659, 1489`); Liste der Extra-Rubriken doppelt (`content.js:433`, `session.js:2105`); Punkte-Tabelle des Duells doppelt (2221, 2226); Regex-Escape mehrfach kopiert; zwei `keydown`-Listener (`util.js:125`, `session.js:1035`) | In S8 zentralisieren (Konstanten `MODES`, `EXTRA_RUBS`, `F.reEsc`). Niedrig. |
| Fehlerbehandlung | `try {} catch {}` ohne Meldung an vielen Stellen (`F.ls`, SW-Registrierung, Speech) | Mit B-065 eine zentrale Fehlermeldung; Rest bewusst still |
| Globale Kopplung | Alles an `window.F`, Ladereihenfolge verbindlich | Wegen file:// so gewollt (CLAUDE.md); in S8 je Datei „braucht/legt an“ im Kopf dokumentieren |

## 10. Testabdeckung

### B-071 Logik ohne Tests – hoch (für Schritt 7/8)
- **Befund:** Es gibt nur den Rauchtest (Klickpfade, Konsolenfehler) und die Inhaltsprüfung. Keine Tests für: Antwortvergleich (`check.js`), Leitner, Serie, Freischaltung, Migration (`store.js`), Tabelle und Wochenwechsel (`league.js`), `Code.gs`. Der Rauchtest drückt nie „Weiß ich nicht“ bei `s`, nie „Ich hatte recht“, wechselt nie Profile, testet weder Import/Export noch zwei Tabs. B-051 und B-003 wären mit gezielten Pfaden sofort aufgefallen.
- **Empfehlung (S7):** (1) Unit-Tests ohne Abhängigkeiten in Node (Dateien per `vm` laden wie `check-content`) für `check.js`, `store.js`, `league.js`-Rechenteile. (2) `Code.gs`-Nachbau als Testdatei (`tools/test-backend.mjs`) mit den Angriffen aus B-052/B-049. (3) Rauchtest um gezielte Pfade: `s` + „Weiß ich nicht“, Override, zwei Seiten gleichzeitig, Export → Import, Profilwechsel, Offline-Start. (4) Abgleich `SHELL` ↔ `index.html`. (5) Escaping-Test (B-054). Ergänzt B-002, B-004, B-005.
- **Aufwand:** mittel–groß (verteilt auf S7).

## 11. Inhaltliche Stichprobe

Geprüft: 30 Grammatik-Aufgaben (A1–C1, alle Typen), 30 Vokabeln, 6 Dialoge, Seed-gesteuert zufällig gezogen.

**Ergebnis:** Keine sachlich falsche Erklärung gefunden. Erklärungen kurz, auf Deutsch, je falscher Option begründet; britisches Englisch konsistent („favour“, „centre of gravity“). Beispiele für gute Qualität: Uhrzeit „half seven“ (britisch 7:30) korrekt erklärt; „stress = mechanische Spannung, elektrisch = voltage“.

### B-073 Kleinigkeiten und Restrisiko – niedrig
- `b2-nondef` enthält eine Zahl, die veraltet („Berlin … has 3.7 million people“): neutraler ohne Zahl.
- „We eat lunch at twelve“ – korrekt, „have lunch“ wäre im britischen Englisch natürlicher.
- Die 39 `check-content`-Hinweise (B-022) bleiben; sie sind keine Fehler, verlieren aber Zusatzbedeutungen.
- **Restrisiko:** ≈ 5 % geprüft, kein Muttersprachler. Fehlerquote im Rest unbekannt; Messung über B-029 („Fehler melden“) im Pilot.
- **Empfehlung:** Mit B-022 nach S9; je Inhaltspaket künftig 10-%-Stichprobe in Vorlage E.
- **Aufwand:** klein.

## 12. Vorschlag: Was vor dem Umbau behoben wird, was der Umbau löst

**Grundsatz:** Schritt 8 ist ein reiner Umbau ohne Verhaltensänderung. Er löst nur Wartbarkeitsbefunde. Alle Verhaltensfehler müssen vorher behoben und mit Tests festgeschrieben sein, sonst wandern sie in die neue Struktur oder werden beim Umbau „nebenbei“ geändert und sind dann nicht mehr zuordenbar.

### A. Schritt 6 – vor dem Umbau beheben (freigegeben, E-036)
| Reihenfolge | Befund(e) | Schwere | Aufwand | Begründung |
|---|---|---|---|---|
| 1 | B-051 | kritisch | klein | Blockiert Lektion und Boss im Normalgebrauch |
| 2 | B-003 + B-060 | kritisch | mittel | Stiller Datenverlust; gleiche Stelle (Speichern/Push) |
| 3 | B-045 | hoch | klein–mittel | Datenverlust durch Laden |
| 4 | B-054 | hoch | klein | Code-Ausführung über Import bzw. Liga-Daten |
| 5 | B-064 | hoch | mittel | Muss vor Testdateien (S7) und jeder Inhaltsänderung stehen |
| 6 | Liga-Block: B-052, B-049, B-046, B-053, B-057, B-062 | kritisch/hoch | mittel–groß | Ein Chat, gleiche Dateien (`Code.gs`, `league.js`); Voraussetzung für B-050 |
| 7 | B-055 + B-056 | mittel | klein | Billig, sonst sind K2/K3-Daten im Pilot falsch |
| optional | B-041, B-042 (nur Texte/Abzeichen), B-069 (1)+(2) | niedrig/mittel | klein | Kosten fast nichts; brauchen deine Freigabe (über „kritisch/hoch“ hinaus) |

### B. Schritt 7 – Tests
B-001 (Lerner), B-002, B-004, B-005, B-006, B-071, Teil von B-070 (`SHELL`-Abgleich). Je Fix aus Schritt 6 ein Regressionstest.

### C. Schritt 8 – löst der Umbau
B-024, B-007, B-014, B-044, B-066 (Schema `S.v` + Migration), B-072, doppelte Berechnungen (Abschnitt 7).

### D. Nach Schritt 9, vor dem Pilot
B-050 (Live-Test), B-058, B-059, B-061, B-063, B-065, B-068, B-069 (Rest), B-070 (Rest), B-067, B-043, B-048, B-073, B-022.

## 13. Hosting-Entscheidung B-012

**Entschieden am 29.11.2026 (E-035): Option (a), Umschalten nach Merge des Liga-Blocks.** Fix-Liste §12 A freigegeben (E-036), B-055: im Boss abschalten (E-037).

**Fakten (geprüft 29.11.2026):** GitHub Pages ist mit GitHub Free nur für öffentliche Repos verfügbar, für private erst ab GitHub Pro (docs.github.com, „GitHub Pages limits“). Cloudflare Pages Free: 500 Builds/Monat, unbegrenzte Bandbreite, Anbindung privater GitHub-Repos (pages.cloudflare.com, developers.cloudflare.com). Repo-Historie (13 Commits) enthält keine Liga-URL, keine Zugangsdaten und keine persönlichen Daten (geprüft per Suche).

**Wichtiger Zusammenhang:** Der App-Code ist bei **jedem** Hosting öffentlich lesbar (statische Website). Geheim bleiben könnten nur `docs/` und `backend/`. Die Liga-Sicherheit darf deshalb nicht davon abhängen, ob das Repo privat ist.

| Option | Kosten | Aufwand je Release | Was wird öffentlich | Risiken | Passt zu Regeln |
|---|---|---|---|---|---|
| **(a) Repo öffentlich + GitHub Pages** | 0 € | keiner (Pages aus `main`) | alles inkl. `docs/`, `backend/Code.gs`, Audit | Audit beschreibt offene Liga-Lücken, bis der Liga-Block gemergt ist; Inhalte kopierbar (Lizenz festlegen) | ja (E-018, E-021: ein Repo) |
| (b) Privates Repo + öffentliches Pages-Repo | 0 € | Kopierschritt oder Action mit Token | App-Dateien (wie bei a), nicht `docs/` | zweite Kopie = genau das Problem, das E-021 beseitigt hat; Token muss verwaltet werden | eingeschränkt (zweite Kopie) |
| (c) Privates Repo + Cloudflare Pages | 0 € | keiner (automatisch) | App-Dateien | weiterer Dienst mit Lesezugriff aufs Repo; Konto bei Cloudflare | Konflikt mit E-018 („keine weiteren externen Dienste“), Entscheidung müsste geändert werden |
| (d) GitHub Pro | ca. 4 $/Monat (Annahme, Preis nicht geprüft) | keiner | nichts | – | nein (keine Kosten) |
| (e) Nur Ordner/OneDrive | 0 € | Ordner kopieren | – | kein Offline-Cache, keine Installation, Teilen schwierig | ja, aber kein Pilot möglich |

**Empfehlung: (a)**, mit zwei Bedingungen:
1. **Zeitpunkt:** öffentlich schalten erst, wenn der Liga-Block aus Schritt 6 gemergt ist (spätestens zu Schritt 9). Vorher gibt es keinen Bedarf für Hosting (Pilot erst nach S9) und das Audit wäre eine Anleitung für die offenen Lücken.
2. **Liga-URL bleibt draußen** (E-019 unverändert): `config.js` bleibt leer, die URL kommt nur über den Einladungslink. Vor dem Umschalten Historie erneut auf URL/Token prüfen und eine Lizenz festlegen (oder bewusst keine).

**Wann eine andere Option besser wäre:** (c), wenn du die Doku (Backlog, Audits, Projektplan) dauerhaft nicht öffentlich haben willst und dafür einen weiteren Dienst akzeptierst. (b) nur, wenn (c) aus Prinzip ausscheidet und dir der Kopierschritt nichts ausmacht.

Quellen: [GitHub Pages limits](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits), [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), [Cloudflare Pages](https://pages.cloudflare.com/), [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/).

## 14. Nachtrag: Prüfung gegen die Mobil-Vorgabe (01.12.2026)
Anlass: E-040/E-041 (`04` Abschnitt 11). Geprüft: Code gegen die Regeln 1–7, Messung der Touch-Ziele und Eingabe-Schriftgrößen im Headless-Chrome bei 390 px, Plattform-Fakten mit Quellen (`04` §11).
- **Erfüllt:** Safe-Area, Hover nur bei Maus, Eingabefelder 16 px, Viewport `viewport-fit=cover`, Manifest `standalone` mit Icons, Liga-Aufruf ohne CORS-Preflight, keine festen Umgebungsannahmen, `inert` (iOS ab 15.5).
- **Lücken:** B-086 Touch-Ziele < 44 px (mittel, **behoben in 2.4.6**), B-087 Spracherkennung auf iOS-Home-Bildschirm-App / Android über Google (mittel, Entscheidung SE11), B-088 direkter localStorage-Zugriff in `content.js` (niedrig), B-089 kein WebKit im Rauchtest (mittel).
- **Nur am Gerät prüfbar:** Vorlesen und Töne auf iOS ohne direkte Nutzeraktion, Bildschirmtastatur über Eingabefeldern, Offline-Start der Home-Bildschirm-App. Aufgenommen in die Release-Checkliste (`09`).
- **Keine** Lücke blockiert die Fixes aus Schritt 6. B-003 + B-060 und der Liga-Block werden nach `04` §11 (Revision, serverseitiges Geheimnis) gebaut.

## 15. Review Liga-Block (02.12.2026, Branch `fix/liga-block` 00a9eb9)
Review in eigenem Chat, Code nicht selbst geschrieben. Ergebnis: nicht mergen, bevor Befund 1 und 2 behoben sind. Alle Befunde auf Wunsch des Nutzers im selben Chat behoben (Freigabe 02.12.2026); ein **weiteres Review in neuem Chat** steht aus, weil derselbe Chat geprüft und behoben hat.

| # | Befund | Schwere | Behebung | Test |
|---|---|---|---|---|
| 1 | Neue PIN wurde still verworfen: `pinSet` hing am Profil statt an (Liga, Gruppe); nach Gruppenwechsel A → B → A meldete die App „PIN gespeichert“, auf dem Server galt die alte | hoch | Anmeldestand je Liga im Gerätedatensatz (`ok`), nicht im Spielstand; Server antwortet `EXISTS`, App setzt die PIN dann über `setpin` | `test-backend` „Review-1“, `test-league` „Gruppenwechsel“, Rauchtest „Liga Ende-zu-Ende“ |
| 2 | Nachbau weicht von Google ab (Apostroph in Textzellen, Bereich über 26 Spalten, Zahlen als Text) – genau dort, wo `findRow` und die Stücke des Spielstands hängen | hoch (Annahme) | Lesen ohne führenden Apostroph (`U`), Stücke mit `~`, Namen ohne führendes `'`; Spalten vor dem Formatieren ergänzen; Nachbau mit Schaltern, Tests in 5 Varianten. **Live-Test bleibt Pflicht** (`09` „Liga live prüfen“) | `test-backend` alle Varianten (vorher 105 von 130 rot) |
| 3 | Geräteschlüssel und PIN-Prüfsumme galten in jeder Liga (fremder Einladungslink bekommt sie) | mittel | Schlüssel je Liga, Prüfsumme mit Adresse + Gruppe. Rest: fremde Liga kann die 6-stellige PIN zurückrechnen → B-095 (akzeptiert) | `test-league` „nur in einer Liga“ |
| 4 | Sperre nur im Cache (best effort), 4 Ziffern | mittel | Sperre dauerhaft in der Tabelle (`fails`, `lockUntil`), PIN genau 6 Ziffern (Entscheidung Nutzer 02.12.2026) | `test-backend` „Sperre … auch wenn der Cache leer ist“, „Durchprobieren“ |
| 5 | Anlegen ohne Grenze, Vorab-Belegen fremder IDs, IDs öffentlich | mittel | Rangliste/Duell mit Kennung `pub` statt ID; höchstens 30 Profile je Gruppe (`FULL`), 450.000 Zeichen je Spielstand (`BIG`). Rest: Aussperren beim Anmelden durch Mitspieler mit der Kennung bleibt möglich (15 min, nur neue Geräte) | `test-backend` „Review-5“ |
| 6 | Kleinere Logik: Schlüssel blieb nach Fehlschlag/Abbruch liegen; still „anmelden“; Gruppen-Normalisierung nur im Server; Push nach Profilwechsel verloren; Status für inaktives Profil; schwacher Ersatz-Hash; Duell-Blatt ganz gelesen | niedrig–mittel | Gerätedaten erst nach Übernahme (`L.remember`), Hinweis bei verlorenem Anmeldestand, `F.normGroup`, Nachholen über die Warteschlange, Status nur fürs aktive Profil/Liga, ohne `crypto.subtle` keine Liga, Duell-Prüfung liest 3 Spalten. Rest: toter Schlüsselplatz nach Abbruch → B-096 | `test-league` |
| 7 | Doku gegen Code (`pull`, Zeilenzahlen, „sicher betreibbar“) | niedrig | korrigiert (`04`, `03`, `07`, `08`, `09`, `CHANGELOG`, `backend/README.md`) | – |

Rauchtest (02.12.2026, Stand 33e57c4) über `file://` statt über den lokalen Webserver (den hat die Sandbox abgelehnt): alle 9 Modi auf Handy und PC beendet, alle 11 Pfade `ok` (u. a. „Liga Ende-zu-Ende“, „B-060“, „B-053 Einladung“). Einzige Meldung: `manifest.webmanifest` lässt sich unter `file://` nicht laden (Chrome-Grenze, unabhängig vom Code; über GitHub Pages nicht betroffen). Screenshots Liga/Profil angesehen, unauffällig.

