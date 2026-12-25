# 04 – Architektur (Ist-Zustand 2.4.0, Liga-Abschnitte Stand 2.4.8)

Stand: 29.11.2026, Aufräum-Schritt 4. **Quelle ist der Code** (Commit `28bb4c1`, Version 2.4.0). Abweichungen zur alten Doku stehen als Backlog-Einträge in `08`.
Grundsätzliche Verbote (kein Framework, keine ES-Module, keine externen Dienste): `CLAUDE.md`. Verhalten der Funktionen (F-IDs): `03-Anforderungen.md`.

## 1. Betrieb
- Quelle: öffentliches Git-Repo `bastiii96/Fluenta` (seit 02.12.2026, E-035), einzige Quelle (E-021). Artifact „Fluenta“ und OneDrive-Ordner (file://) sind nur Ausgaben aus `main`.
- Hosting: GitHub Pages aus `main`, aktiv seit 02.12.2026 (E-035, B-012): https://bastiii96.github.io/Fluenta/ . Nie Liga-Adresse, PINs oder Zugangsdaten ins Repo (E-019).
- Startwege (GitHub Pages, lokaler Server, Ordner) und Offline-Verhalten je Weg: `README.md`, F-070–F-072.
- Fortschritt: localStorage pro Gerät und Profil. Mit Liga zusätzlich als Sicherung in der Tabelle (Profil laden mit PIN, F-061).
- **Liga bisher nicht in Betrieb** (Stand 29.11.2026): Es gibt keine Liga-Tabelle und keine Bereitstellung, `config.js` ist leer. Die App läuft überall im Modus „Nur Bots“. `backend/Code.gs` wurde nie gegen echtes Google getestet (`backend/README.md`).

## 2. Ladereihenfolge
Alle Skripte sind klassische Skripte (kein `defer`, kein `async`, keine Module) und hängen sich an `window.F`. Die Reihenfolge in `index.html` ist verbindlich:

| # | Datei | Braucht beim Laden | Legt an |
|---|---|---|---|
| 1 | `config.js` | – | `window.FLUENTA_CONFIG` (`ligaUrl`, `ligaCode`) |
| 2 | `js/version.js` | – | `self.FLUENTA_VERSION` (auch vom Service Worker per `importScripts` gelesen) |
| 3 | `js/util.js` | – | `window.F`, Hilfen, Konstanten, Gesichter, Esc-Handler |
| 4 | `js/content.js` | `F` | `F.C`, `window.Fluenta` (Empfänger für Inhaltsdateien), Lade- und Aufbaufunktionen |
| 5 | `js/store.js` | `F.uid`, `F.COLORS`, `F.today` (erst bei Aufruf) | Spielstand, Profile, Wiederholung, Belohnungen, Freischaltung; wählt sofort eine Stimme |
| 6 | `js/league.js` | `F.ls`, `F.ligaCfg` | `F.League`, `online`-Listener |
| 7 | `js/check.js` | `F.esc` | Antwortvergleich |
| 8 | `js/session.js` | `F.$`, `F.esc`, `F.IC` (beim Laden kopiert) | Runden, Aufgabentypen, Bosse, Modi; `keydown`-Listener |
| 8 y | `js/art.js` | – | Zeichenkasten, Figuren, Besetzung der Story (`F.CAST`), Logo (E-057); braucht `util.js` |
| 8 z | `js/chart.js` | – | Zeichnungen: Inselformen, Bauwerke, Schiffe, Meer, Symbole (E-057); braucht `art.js` |
| 8a | `js/world.js` | `F.esc`, `F.IC` (beim Laden kopiert) | Inselkarte, Schiff, Szenen, Logbuch; liest Lernstand, schreibt nur `S.story` |
| 8b | `js/gl.js`, `js/world3d.js`, `js/people3d.js` | `util.js`, `art.js` (`F.CAST`) | Eigener 3D-Zeichner und Modelle als Code (E-061); bauen beim Laden nichts |
| 8c | `js/stage3d.js` | **nach** `js/views.js` (umschließt dessen `F.closeSheet`), `js/world.js`, `js/feel.js`, 8b | 3D-Szenen und Bosskampf; legt sich um `F.playScene`, `F.lessonScene`, `F.sceneAsk`, `F.sceneReact`, `F.closeSheet` |
| 8b | `js/games.js` | `F.esc`, `F.IC` | Minispiele (F-084) |
| 9 | `js/views.js` | `F.$`, `F.esc`, `F.IC` (beim Laden kopiert) | Oberflächen, Sheets, Einrichtung |
| 10 | `js/main.js` | alles | Start (`boot`), Service-Worker-Registrierung, Update-Hinweis |

**Startablauf (`boot`, nach `DOMContentLoaded`):**
1. `F.loadLanguages()` lädt `content/languages.js` per Script-Tag.
2. Einladungslink im Hash (`#join=…`) übernehmen (F-058), Hash entfernen.
3. Aktives Profil (`fluenta.current`) laden → `F.afterLogin()`; sonst Profilauswahl.
4. `F.afterLogin()`: `F.loadContent(lang)` lädt `content/<folder>/manifest.js`, dann alle Dateien daraus parallel per Script-Tag (`async = false`, Ausführung in Manifest-Reihenfolge), dann eigene Pakete aus localStorage, dann `build()` (Themen, Aufgaben, Vokabeln, Lesetexte, Dialoge, Auto-Sets, Lernpfad). Danach `F.dayRec()`, `F.migrate()`, Liga-Wochenwechsel, `F.save(true)`, `F.render()`, Liga-Tabelle im Hintergrund holen.
5. Hash `#lernen|ueben|liga|profil` wählt den Reiter. Service Worker registrieren, `visibilitychange`-Listener setzen (Speichern + Liga-Push beim Verlassen; neuer Tag beim Zurückkommen).

Cache-Bust der Inhalte: über http(s) hängt `content.js` `?v=<Version>` an; unter `file://` nicht. App-Skripte in `index.html` haben keinen Query-Parameter, ihre Aktualität sichert der versionierte Cache des Service Workers.

## 3. Zuständigkeit je Datei

| Datei | Zeilen | Zuständigkeit | Wichtige Funktionen |
|---|---:|---|---|
| `index.html` | 36 | Gerüst: `#top`, `#view`, `#tabs`, `#lesson` (Runde), `#sheet` (Dialog), Skript-Reihenfolge | – |
| `config.js` | 13 | Liga-Standardwerte, im Repo leer (Liga-URL nur per Einladungslink, E-019) | – |
| `js/version.js` | 4 | **Einzige Versionsnummer** | – |
| `js/util.js` | 391 | DOM-Kurzformen, `F.esc`, Niveaus (`F.LV`, `F.LVN`, `F.GLH`), Rubriken (`F.RUB`), Datum/ISO-Woche, Hash und Zufall mit Seed (`F.hash`, `F.rng`), `F.shuffle`, `F.toast`, `F.syncInert` + Esc, Farben, Icons (`F.IC`), Gesichter (`F.face`, `F.avatar`, `F.AV`, `F.AV_PRESETS`, `F.avFromSeed`, `F.parseAv`, `F.avValid`), Maskottchen, Logo | |
| `js/content.js` | 542 | Inhalte laden (Script-Tags), eigene Pakete (Sandbox-Import), Prüfung und Aufbau von `F.C`, Auto-Sets à ~15, Lernpfad (`F.C.stages`, `F.C.units`), Vokabel-Hilfen | `F.loadContent`, `F.importPackText`, `F.removeCustomPack`, `F.stagesOf`, `F.stageById`, `F.find`, `F.vCores`, `F.vAccept`, `F.gapFor`, `F.isPhrase` |
| `js/store.js` | 550 | localStorage-Zugriff (`F.ls`), Spielstand (`F.defState`, `F.mergeState`), Profile, Speichern, Liga-Einstellungen, PIN-Hash, Leitner, Fehlerheft, XP/Tagesziel/Serie, Spielerlevel, Kristalle, Shop, Tagesaufgaben, Abzeichen, Freischaltung, nächster Schritt, Migration, Sprachausgabe | `F.save`, `F.grade`, `F.noteError`, `F.dueList`, `F.addXP`, `F.goalXP`, `F.checkQuests`, `F.checkBadges`, `F.stageUnlocked`, `F.unitOpen`, `F.bossReady`, `F.endbossReady`, `F.nextStep`, `F.migrate`, `F.speak` |
| `js/feel.js` | 150 | Klänge, Vibration, gestaffeltes Ergebnis (E-058); lädt nach `store.js` | `F.sfx`, `F.beep`, `F.buzz`, `F.revealResult` |
| `js/gl.js` | 670 | WebGL-1-Zeichner: Comic-Licht, Konturen, Schatten, Meer, Himmel (E-061) | `F.gl` |
| `js/world3d.js` | 1.200 | 35 Orte, Inseln, 5 Schiffe, Truhe, Fundstücke | `F.world3d` |
| `js/people3d.js` | 740 | Figuren aus `F.CAST` in 3D: Mienen, Gesten, Bewegung | `F.world3d.person` |
| `js/stage3d.js` | 960 | Szenen, Kamera, Bosskampf, Tempo-Stufen, Rückfall auf 2D | `F.stage3d` |
| `js/league.js` | 482 | Liga-Aufrufe (`call`), Push (mit `check` vor dem ersten Senden)/Refresh/PIN/Anmelden/Test, Tabelle mit Bots, Wochenwechsel, Duell-Rangliste, Einladungslink | `F.League.push`, `.refresh`, `.setPin`, `.login`, `.remember`, `.connect`, `.myPub`, `.standings`, `.rollover`, `.duelBoard`, `.inviteLink`, `.readInvite` |
| `js/check.js` | 155 | Normalisieren, Kurzformen, Tippfehler, Wort-Diff | `F.norm`, `F.matchAny`, `F.typoOf`, `F.closest`, `F.wordDiff`, `F.sentEq`, `F.lev` |
| `js/session.js` | 2.334 | Aufgaben erzeugen und gewichten, Runde (`SES`), Darstellen, Prüfen, Bewerten, Abschluss, alle Modi und Starter, Bosse, Einstufung, Duell | `F.qFor`, `F.qFirst`, `F.buildLesson`, `F.runSession`, `F.vDistract`, `F.synonymsOf`, `F.fillGap`, `F.canType`, `F.start*`, `F.duelQuestions`, `F.startPlacement` |
| `js/views.js` | 1.293 | Reiter Lernen/Üben/Liga/Profil, Kopfzeile, Sheets (Regel, Shop, Einheit, Boss, Tagesaufgaben, Fehlerheft, Liga-Hilfe), Profilauswahl/-wechsel, Profil laden, Einrichtung, Gesichts-Editor, Liga-Formular, Export/Import | `F.render`, `F.setTab`, `F.sheet`, `F.closeSheet`, `F.renderOnb`, `F.faceEditor`, `F.planHtml` |
| `js/main.js` | 109 | Start, Service Worker, Update-Hinweis | `F.afterLogin`, `F.updateBanner` |
| `sw.js` | 105 | Offline-Cache `fluenta-<Version>` | – |
| `css/app.css` | 3.154 | Design (Abschnitt „PC & Maus“ am Ende) | – |
| `content/languages.js` | 6 | Lernsprachen | – |
| `content/<sprache>/manifest.js` | 28 | Liste der Inhaltsdateien (Reihenfolge = Ladereihenfolge) | – |
| `content/<sprache>/curriculum.js` | 65 | Lernpfad: Stufen mit `units` (Pflicht) und `extra` | – |
| `content/<sprache>/*.js` | | Inhaltspakete, je Datei ein `Fluenta.pack({...})` (`06`) | – |
| `tools/check-content.mjs` | 153 | Inhaltsprüfung (Node, ohne Abhängigkeiten), Exit 1 bei Fehlern | – |
| `tools/test-all.mjs` | 62 | Alle Prüfungen mit einem Befehl, Zusammenfassung, Exit 0/1/2 (`09`) | – |
| `tools/smoke.mjs`, `tools/cdp.mjs`, `tools/serve.mjs` | 766, 117, 62 | Rauchtest: Headless-Chrome mit Seed und fester Uhr, simulierter Lerner, gezielte Pfade, Fingerabdruck (`tools/smoke-fingerprint.json`), Handy + PC, Konsolenfehler, Screenshots; Chrome-Suche je Betriebssystem; eigener Webserver | – |
| `tools/check-shell.mjs`, `tools/test-cdp.mjs` | 112, 29 | `SHELL` in `sw.js` gegen App-Dateien (mit Selbsttest); Chrome-Suche ohne Browser | – |
| `tools/test-backend.mjs`, `tools/test-league.mjs`, `tools/gas-mock.mjs`, `tools/gas-server.mjs` | | Liga: `Code.gs`-Nachbau und App-Logik ohne Browser (`09`) | – |
| `tools/check-content-selftest.mjs`, `tools/load-content.mjs`, `tools/freeze-ids.mjs`, `tools/ids-frozen.json` | | Feste Inhalts-IDs (B-064, `06`) | – |
| `README.md` | 18 | Kurzanleitung | – |
| `backend/Code.gs` | 118 | Liga-Server (Apps Script, läuft in Google, nicht im Browser): Tabellenblätter, `doGet`, `doPost`, Spielstand-Ablage | `board`, `doGet`, `doPost`, `writeState`, `readState`, `cleanup` |
| `backend/README.md` | | Herkunft von `Code.gs`, Regel für Änderungen und Bereitstellung | – |

Toter Code und ungenutzte Felder: B-044.

### 3D-Szenen (E-061)
- **Wo:** Überfahrt (`arr:`), Aufbruch in einen Akt (`act:`), Schatzfund (`win:`), besiegter Endboss (`out:`), Bosskampf. Prolog, Halbzeit-, Zielszene, Logbuch und normale Lektionen bleiben 2D.
- **Rückfall auf 2D:** kein WebGL, „Bewegung reduzieren“, Schalter „3D-Szenen“ im Profil aus (`S.settings.d3`), Gerät zu langsam. Geht die Grafik mitten in der Szene verloren, läuft das Gespräch vor der gezeichneten Kulisse weiter.
- **Tempo:** Braucht ein Bild im Mittel über 30 ms, sinkt erst die Auflösung (2 → 1,5 → 1,1), dann fallen die Schatten weg, zuletzt gilt das Gerät für diese Version als zu langsam (`localStorage` `fluenta.3d` = Versionsnummer; Geräteeigenschaft, nicht im Spielstand).
- **Akku und Speicher:** Im Bosskampf wird nur bei Reaktionen gezeichnet, sonst steht das Bild. Szenen ruhen nach 60 s und im Hintergrund. Nach jeder Szene wird der WebGL-Kontext freigegeben; höchstens zehn Modelle bleiben im Speicher.
- **Knöpfe zuerst:** `#scNext` und `#scSkip` stehen sofort im Dokument, das 3D-Bild kommt danach.
- **Zufall** nur über `F.rng`, sonst kippt der Fingerabdruck des Rauchtests.

## 4. localStorage
Alle Werte sind JSON. Zugriff über `F.ls` (Fehler beim Lesen → `null`, beim Schreiben → `false`, ohne Meldung). Ausnahme: `fluenta.custom.*` wird in `content.js` direkt gelesen/geschrieben.

| Schlüssel | Inhalt | Geschrieben von |
|---|---|---|
| `fluenta.profiles` | Liste `[{ id, name, color, av }]` aller Profile auf dem Gerät | `F.registerProfile`, `F.save` (bei geändertem Namen/Gesicht), `F.deleteProfile` |
| `fluenta.current` | ID des aktiven Profils (String) | `F.loadProfile`, `F.registerProfile`; gelöscht bei Abmelden/Löschen |
| `fluenta.p.<id>` | **Spielstand** eines Profils (Abschnitt 5) | `F.save` |
| `fluenta.liga` | `{ url, code }` – Liga je Gerät, überschreibt `config.js` | `F.setLigaCfg` (Formular, Einladungslink) |
| `fluenta.board.<hash>` | Je Liga (Hash aus Adresse + Gruppe, seit Review 2.4.8): Zwischenspeicher der Liga-Tabelle: `{ at, players: [], duel: [] }` (Felder: Abschnitt 8) | `storeBoard` nach Push/Refresh |
| `fluenta.queue` | `{ <profil-id>: ms }` – je Profil „Push fehlgeschlagen, nachholen“ (seit 2.4.4, B-060; altes Format `{ id, at }` wird beim Lesen übernommen). Nachgeholt wird nur für das aktive Profil | `F.League.push`; Eintrag des Profils gelöscht nach Erfolg |
| `fluenta.dev.<id>` | Je Liga (`"<url>|<gruppe>"`, `F.ligaScope`): `{ k: <Geräteschlüssel, 32 Hex>, p?: <PIN-Prüfsumme bis zum Anlegen>, ok?: true (Server kennt Profil + Schlüssel), pub?: <öffentliche Kennung>, srv?: <Server-Revision> }` (seit 2.4.8, E-043; je Liga seit Review). Nicht im Spielstand, nicht im Export | `F.devRec`, `F.devSet`, `F.devKey`, `F.setPendingPin`, `F.dropDevice`, `F.League.remember`; gelöscht mit dem Profil |
| `fluenta.custom.<sprache>` | Liste importierter Pakete (reine Daten) | `F.importPackText`, `F.removeCustomPack` |

## 5. Spielstand `fluenta.p.<id>`
Definiert in `F.defState()` (`store.js`). Beim Laden ergänzt `F.mergeState` fehlende Felder auf oberster Ebene und eine Ebene tiefer (nur Objekte, keine Arrays, nicht tiefer). Datum immer `JJJJ-MM-TT` (lokale Zeit), Woche `JJJJ-Www` (ISO).

| Feld | Typ / Struktur | Bedeutung |
|---|---|---|
| `v` | Zahl, `1` | Schema-Version. **Wird nirgends ausgewertet** (→ B-024, B-044) |
| `id` | String (`F.uid`) | Profil-ID, auch Liga-ID und Salz des PIN-Hashs |
| `lang` | `"en"` | Lernsprache |
| `name`, `color` | String, Farbe aus `F.COLORS` | Anzeigename (max. 20), Hintergrund des Gesichts |
| `av` | `{ s, h, hc, g, b, e }` Ganzzahlen | Gesicht (Haut, Frisur, Haarfarbe, Brille, Bart, Augen) |
| `created` | Datum | Anlagedatum |
| `onb` | Bool | Einrichtung abgeschlossen |
| `goal` | `{ level: 0–4, minutes: 5/10/15/20/30, date: "", rubrics: [Rubrik-Schlüssel] }` | Ziel-Niveau, Minuten pro Tag, Rubriken. `date` ungenutzt (B-026, E-013) |
| `self` | 0–3 | Selbsteinschätzung für den Einstufungsstart |
| `place` | `null` oder `{ solid, start, date, correct, total }` | Ergebnis der Einstufung (`solid` −1…4) |
| `level` | 0–4 | Aktuelles Niveau (Inhaltsauswahl, Wortschatz-Check, Liga-Kurzwert) |
| `maxLevel` | 0–4 | Höchstes freigeschaltetes Niveau (Lernpfad, Bosse) |
| `viewLevel` | 0–4 oder `null` | Im Lernpfad angezeigtes Niveau |
| `xp` | `{ total, days: { Datum: XP } }` | XP; `days` max. 400 Einträge |
| `streak` | `{ count, last: Datum, best, freezes: 0–2 }` | Serie und Serienschutz |
| `srs` | `{ Aufgaben-ID: { s: 0–6, d: fällig am, ok, ko, l: zuletzt } }` | Leitner je Aufgabe/Vokabel (F-040). IDs: Vokabel `v:<slug>`; Grammatik, Lesefrage, Dialog: eigene `id` aus der Inhaltsdatei (seit 2.4.7 Pflicht, B-064; ohne `id` berechnet: `<thema>:<n>`, `r:<text>:<n>`, `d:<paket>:<n>`) |
| `story` | `{ seen: { Szene/Logbuchseite: Datum } }` | gesehene Szenen (F-083); Fundstücke werden aus `boss` abgeleitet |
| `reports` | `[{ id, at, ans, note }]` | gemeldete Aufgaben (F-087) |
| `err` | `{ Aufgaben-ID: { n, at: Datum, ans, fix } }` | Fehlerheft, max. 200 |
| `errFixed` | Zahl | Behobene Fehler gesamt |
| `units` | `{ Einheiten-Schlüssel: { st: 0–3, best: %, open: Bool, ls: Datum letzter Stern } }` | Sterne; Schlüssel = Themen-ID bzw. `v:<set>` / `r:<text>` |
| `seenRule` | `{ Themen-ID: Datum }` | Erklärung schon gesehen |
| `records` | `{ lessons, perfect, combo, blitz, weekBest, duelBest, weekWins }` | Rekorde |
| `badges` | `{ Abzeichen-ID: Datum, lvupDone, promoDone, earlyDone, nightDone }` | Abzeichen und Merker |
| `league` | `{ tier: 0–6, week, joined, joinWeek, hist: [{ week, tier, rank, xp }] (max. 20), msg }` | Liga; `joined`/`joinWeek` ungenutzt |
| `day` | `{ date, lessons, comboMax, reviewOk, blitz, perfect, listenOk, newWords, done: [Quest-ID] }` | Tageszähler, neu je Tag |
| `duel` | `{ Datum: { score, ms } }` | Duell-Ergebnisse, max. 30 |
| `time` | `{ Datum: Sekunden }` | Lernzeit |
| `settings` | `{ sound, rate, say? }` | Töne, Sprechtempo, Vorlesen (`say` fehlt = an) |
| `gems` | Zahl (Start 20) | Kristalle |
| `boost` | Zeitstempel ms | Doppel-XP aktiv bis |
| `plevel` | `1` | Ungenutzt (B-044) |
| `boss` | `{ Stufen-ID: Datum | "frei" }` | Stufe gewonnen (`"frei"` = durch Migration/Einstufung) |
| `endboss` | `{ Niveau: Datum | "frei" }` | Niveau abgeschlossen |
| `bossFail` | `{ Stufen-ID: [Einheiten-Schlüssel] }` | Schwache Einheiten nach Niederlage |
| `open` | `{}` | Wird gelesen (`F.stageUnlocked`), nie geschrieben (B-044) |
| `sync` | `{ last: ms }` | Letzter erfolgreicher Liga-Push. Anmeldestand und Server-Revision gehören zu einer Liga und liegen deshalb nicht im Spielstand, sondern in `fluenta.dev.<id>` (Abschnitt 4). `pinHash` (bis 2.4.7), `pinSet` und `sync.srvRev` (2.4.8 vor dem Review) werden beim Laden entfernt (B-046) |
| `updatedAt` | ms | Zeitpunkt des letzten Speicherns (nur Anzeige; nicht für Konflikte, Geräteuhren gehen verschieden) |
| `rev` | Ganzzahl ≥ 0 | **Revision** (seit 2.4.4, B-003): +1 je erfolgreichem `F.save`. Grundlage der Konfliktregel (Abschnitt 11), später auch im Server (B-083). Alte Stände: 0 über `mergeState` |

Speichern: `F.save()` schreibt den ganzen Spielstand, aktualisiert ggf. die Profilliste und plant einen Liga-Push (2,5 s). `F.save(true)` ohne Push. Gespeichert wird am Rundenende, bei Einstellungen, Käufen, Tipps, Duell-Abbruch, beim Verlassen der App (`visibilitychange` → hidden) und vor dem Neuladen nach einem Update (`controllerchange`). Während einer Runde ändern Bewertungen nur den Spielstand im Speicher. Bekannter Verdacht: Zurückschreiben eines alten Stands (B-003).

**Nachtrag B-064 (2.4.7): feste Inhalts-IDs.** Schlüssel in `srs`, `err` und `units` hängen nicht mehr an der Position in der Inhaltsdatei. Jede Grammatik-Aufgabe, Lesefrage und jeder Dialog trägt eine eigene `id` (eingefügt gleich der bis 2.4.6 berechneten ID, daher keine Migration; Spielstände sind ohnehin Testdaten, E-042). `content.js` übernimmt eine vorhandene `id` und berechnet nur noch ersatzweise (z. B. für importierte Fremdpakete ohne `id`). Vokabel-IDs (`v:<slug>`) und die Set-Zuordnung (auch der Auto-Sets) sind in `tools/ids-frozen.json` eingefroren; `check-content` meldet fehlende, doppelte und verschwundene IDs sowie verschobene Sets. Regeln: `06`, Abschnitt „Feste IDs“. `units` hängt weiter an Themen-ID bzw. `v:<set>` / `r:<text>` (schon fest).

Export-Format (F-075): `{ app: "fluenta", v: 1, state: <Spielstand> }`.

## 6. Migration `F.migrate`
Läuft bei jedem Login (`afterLogin`) und am Ende der Einrichtung. Nicht versioniert, idempotent:
1. `boss` / `endboss` werden zu Objekten, falls sie fehlen oder kein Objekt sind.
2. Für jedes Niveau unter `maxLevel`: Endboss und alle Stufen-Bosse ohne Eintrag werden `"frei"` (ältere Spielstände ohne Bosse behalten ihr Niveau).
3. Ungültiges Gesicht (`av`) wird aus der Profil-ID erzeugt.

**Testphase (E-042):** Bis zum Start-Release sind alle Spielstände Testdaten; Schema-Änderungen brauchen keine Migration und keinen Test mit altem Spielstand, ein Bruch ist erlaubt. Ab dem Start-Release beginnen alle bei 0 (B-093), danach gilt das Folgende als Pflicht.

Zusätzlich wirkt `F.mergeState` als stille Migration (fehlende Felder mit Standardwerten). Es gibt **keine** Migration über `v`, keine Umbenennung oder Entfernung von Feldern und keinen Test mit altem Spielstand (B-005, B-024). Import (F-076) und Profil laden (F-061) rufen `F.migrate` nicht sofort auf (B-045).

## 7. Service Worker `sw.js`
- Cache-Name `fluenta-<Version>` aus `js/version.js` (`importScripts`). Andere `fluenta-*`-Caches werden beim Aktivieren gelöscht, danach `clients.claim()`.
- Vorab-Cache beim Installieren: App-Dateien (Liste `SHELL` in `sw.js`, muss bei neuen App-Dateien von Hand ergänzt werden) plus `content/languages.js`, alle Manifeste und alle Inhaltsdateien daraus, jeweils mit `?v=<Version>`. Jede Datei einzeln, eine fehlende verhindert die Installation nicht. Ohne lesbares Manifest werden Inhalte erst beim ersten Laden gespeichert.
- Abruf: nur GET derselben Herkunft. Alles, auch die Startseite: Cache der eigenen Version zuerst, sonst Netz. So mischen sich nie zwei Versionen (B-107). Liga (Google) läuft am Service Worker vorbei.
- Update: Neue Version wartet (`waiting`), bis die App `skipWaiting` sendet: von selbst, wenn keine Runde läuft und noch nichts angetippt wurde oder die App in den Hintergrund geht, sonst über den Knopf im Update-Hinweis (F-071). `controllerchange` → speichern und einmal neu laden. Registrierung mit `updateViaCache: "none"`, Update-Prüfung stündlich.
- Unter `file://` wird kein Service Worker registriert.

## 8. Liga-Schnittstelle
Stand 2.4.8 (Liga-Block S6, E-043). Backend: Google-Tabelle + Google Apps Script als Web-App (`backend/Code.gs`, Herkunft und Einrichtung: `backend/README.md`). Bereitstellung laut Kopf der Datei: „Ausführen als: Ich“, „Zugriff: Jeder“ (ohne Anmeldung aufrufbar). **Nie live betrieben**, nur gegen den Nachbau `tools/gas-mock.mjs` getestet (B-050).

**Transport (`call` in `league.js`):** URL aus `F.ligaCfg().url`. POST mit JSON im Body und `Content-Type: text/plain;charset=utf-8` (vermeidet CORS-Preflight; Apps Script liest `e.postData.contents`). GET mit Query-Parametern. `redirect: "follow"`, Zeitlimit 15 s (auch `L.test`). Antwort muss JSON mit `ok: true` sein; sonst Fehler mit `error`-Text und `code` (am Fehlerobjekt `e.code`). Nicht-JSON → Hinweis „Ist die Web-App für ‚Jeder‘ freigegeben?“.

**Gruppe:** Server (`grp`) und App (`F.normGroup`) normalisieren den Liga-Code gleich: klein, nur `a–z 0–9 ä ö ü ß _ -`, max. 30 Zeichen, leer → `familie`. Eine **Liga** ist Adresse + Gruppe (`F.ligaScope`); alles Gerätebezogene gilt je Liga.

**Identität (E-043, nach Review):** Profil = (ID, Gruppe); dieselbe ID in einer anderen Gruppe ist ein anderes Profil mit eigenem Spielstand und eigener PIN (B-052). Je Gerät, Profil **und Liga** ein **Geräteschlüssel** (32 Hex-Zeichen aus `crypto.getRandomValues`) in `fluenta.dev.<id>`, nie im Spielstand oder Export. Die **PIN** hat genau 6 Ziffern; die App sendet `F.pinHash` = SHA-256 aus `fluenta:<url>|<gruppe>:<PIN>` (eine andere Liga bekommt also nie eine hier gültige Prüfsumme; ohne `crypto.subtle` keine Liga). Sie dient nur zum Anlegen des Profils und zum Anmelden eines neuen Geräts. Bis der Server das Profil angelegt hat, liegt die Prüfsumme als `p` im Gerätedatensatz und wird danach gelöscht. Server speichert PIN (HMAC aus ID + Prüfsumme, also je Profil verschieden) und Schlüssel nur als HMAC-SHA256 mit geheimem Server-Salz (Skript-Eigenschaft `salt`, beim ersten Aufruf erzeugt; löschen = alle PINs und Geräte ungültig), höchstens 5 Schlüssel je Profil (ältester fällt heraus). Nach außen (Rangliste, Duell) erscheint nie die ID, nur die **öffentliche Kennung** `pub` (16 Hex, HMAC aus ID + Gruppe).

| Aufruf | Methode | App sendet | Server prüft und tut | Antwort |
|---|---|---|---|---|
| `ping` | GET `?a=ping` | – | – | `{ ok: true, app: "fluenta", api: 4 }` |
| `board` | GET | `a=board, g, w, d` | `w` wird ignoriert; `d` = Tag für das Duell (sonst heute, Europe/Berlin) | `{ ok, board: { players, duel } }` |
| `check` | POST | `a, g, id, key` | Schreibt nichts. Profil unbekannt → `NEED_PIN`; Schlüssel unbekannt → `AUTH` | `{ ok, pub }` |
| `push` | POST | `a, g, id, key, state=<Spielstand als JSON-Text>` + Kurzwerte; `pin` nur solange das Profil noch nicht angelegt ist | Unbekanntes Profil: nur mit gültiger `pin` (sonst `NEED_PIN`) und nur bei < 30 Profilen in der Gruppe (sonst `FULL`). Bekanntes Profil: `key` muss passen (sonst `AUTH`); kommt trotzdem eine `pin` mit → `EXISTS`, nichts geschrieben (PIN ändern nur über `setpin`). `state` > 450.000 Zeichen → `BIG`, nichts geschrieben. Kurzwerte geprüft (unten). Duell: nur der erste Eintrag je Gruppe, Tag und Kennung. `state` nur, wenn JSON-Objekt mit derselben `id`; `pinHash`/`pinSet` werden entfernt | `{ ok, pub, board, srvRev }` (`srvRev` nur, wenn ein Spielstand gespeichert wurde) |
| `login` | POST | `a, g, pin, key` + `pub` (Profil aus der Rangliste) **oder** `id` (eigenes Profil, z. B. nach Sicherung) | Profil muss existieren. Gesperrt nach 5 Fehlversuchen für 15 min (`LOCKED`; Zähler und Sperrzeit **in der Tabelle**, Spalten `fails`/`lockUntil`). Falsche PIN → `AUTH`, Zähler +1. Richtig → Zähler auf 0, `key` aufgenommen | `{ ok, id, pub, state, srvRev }` |
| `setpin` | POST | `a, g, id, key, newpin` | `key` muss zum Profil gehören (`AUTH`), dann ersetzt die PIN. Schlüssel anderer Geräte bleiben gültig | `{ ok, pub }` |
| sonst | | | | `{ ok: false, code: "BAD", error: "unbekannte Aktion" }` |

Fehler-Codes: `NEED_PIN` (Profil in dieser Gruppe unbekannt, PIN nötig), `AUTH` (Schlüssel bzw. PIN passt nicht), `EXISTS` (PIN beim `push` für ein bestehendes Profil), `FULL` (Gruppe voll), `BIG` (Spielstand zu groß), `LOCKED`, `BAD` (Format), `ERR` (Ausnahme im Server). Die Sperre trifft nur `login`; wer die Rangliste sieht (Kennung), kann das Anmelden neuer Geräte eines Mitspielers 15 Minuten blockieren, nicht aber die Übertragung der angemeldeten Geräte. Durchprobieren: höchstens 5 Versuche je 15 Minuten = 480 je Tag; bei 10⁶ möglichen PINs im Mittel rund 3 Jahre.

Alle POST-Aufrufe laufen unter einer Skript-Sperre (`LockService`, bis 20 s Wartezeit). Eine Aktion zum Löschen oder zum Abmelden eines Geräts gibt es nicht (B-094); „Profil auf diesem Gerät löschen“ lässt die Zeilen in der Tabelle stehen und löscht die Gerätedaten.

**App-Verhalten (`league.js`):** Ist das Gerät für diese Liga nicht als angemeldet vermerkt (`ok`) und liegt keine PIN zum Anlegen vor, fragt `push` zuerst mit `check` nach – ohne Spielstand. `NEED_PIN` → Status `pin` („PIN fehlt – ohne PIN wird nichts übertragen“); `AUTH` → Status `anmelden` („Dieses Gerät ist noch nicht angemeldet“, z. B. Sicherung auf neuem Gerät; war es vorher angemeldet, zusätzlich ein Hinweis). In beiden Fällen keine Warteschlange, im Profil erscheint ein Knopf zum PIN-Blatt (`F.pinSheet`). `EXISTS` (Gerät angemeldet, Anmeldestand aber verloren) → die App ruft `setpin` mit der neuen PIN auf und pusht dann ohne PIN: die eingegebene PIN gilt wirklich. `FULL`/`BIG`/`BAD` → Status `fehler` ohne Wiederholen. `L.setPin` (festlegen/ändern), `L.login` (mit `pub` oder `id`; erzeugt einen neuen Schlüssel, speichert aber nichts), `L.remember` (Gerätedaten speichern, erst wenn das Profil wirklich übernommen wird), `L.connect` (dieses Gerät für das aktive Profil anmelden, danach Push; der Stand auf dem Gerät bleibt – Abgleich erst mit B-083). Status und Fehlertext ändern sich nur, wenn Profil und Liga beim Ende des Aufrufs noch aktiv sind.

**Kurzwerte beim Push (`summary` in der App):** `id`, `lang`, `name`, `color`, `av` (Gesicht als JSON-Text), `lvl`, `tier`, `week`, `weekXP`, `totalXP`, `streak`, `goal` (Tagesziel-XP), `duelDate`, `duelScore` (−1 = heute nicht gespielt), `duelMs`. Gespeichert werden alle **außer `av`** (B-038). Prüfung im Server (B-062): `lang` `^[a-z]{2,3}$` (sonst `en`), `color` `#rrggbb` (sonst leer), `lvl` z. B. `B1` oder `ES B1` (sonst leer), `week` `JJJJ-Www` (sonst leer), `tier` 0–6, `weekXP` 0–100.000, `totalXP` 0–10⁸, `streak` und `goal` 0–10.000, Duell nur für heute ±1 Tag (Berlin) mit ganzzahligen 0–100 Punkten, `duelMs` 0–3.600.000. Name max. 20 Zeichen ohne Steuerzeichen. Alle Texte mit Apostroph-Präfix (keine Formeln, keine Umwandlung). Fälschen bleibt möglich (bewusst akzeptiert, Familien-Liga).

**Tabellenblätter** (werden beim ersten Zugriff angelegt, alle Zellen als Text formatiert):

| Blatt | Spalten |
|---|---|
| `players` | `id, group, pub, lang, name, color, lvl, tier, pin, keys, fails, lockUntil, week, weekXP, totalXP, streak, goal, updated` – eine Zeile je (ID, Gruppe); `pin` = HMAC, `keys` = JSON-Liste von HMAC-Werten, `fails`/`lockUntil` = Sperre beim Anmelden |
| `duel` | `group, date, pub, lang, name, color, score, ms` (eine Zeile je Gruppe, Tag, Kennung) |
| `states` | `id, group, updated, srvRev`, danach der Spielstand in Stücken à 45.000 Zeichen (höchstens 10), jedes Stück als `'~<Stück>` geschrieben. Gesucht wird nach (ID, Gruppe); beim Suchen werden nur 3 Spalten gelesen |

**Text in Zellen:** Alle Blätter sind als Text formatiert; neue Blätter bekommen vorher 45 Spalten (Google legt nur 26 an). Texte werden mit Apostroph geschrieben (keine Formel, keine Umwandlung) und beim Lesen ohne führenden Apostroph verglichen (`U`). Ob Google den Apostroph in Textzellen entfernt oder stehen lässt, ist **nicht live geprüft** – der Code ist so gebaut, dass beides stimmt (Test in allen Varianten des Nachbaus). Damit das eindeutig ist, beginnen Namen nie mit `'` (wird entfernt) und Spielstand-Stücke immer mit `~`.

`srvRev` (04 §11): zählt je gespeichertem Spielstand um 1 hoch, wird bei `push` und `login` zurückgegeben; die App legt den Wert je Liga im Gerätedatensatz ab (`srv`). **Seit 2.11.0 geprüft** (B-083: `push` mit `baseRev`, bei Abweichung `CONFLICT` mit Stand und Revision; `pull` liefert den Stand an angemeldete Geräte. Ursprünglicher Plan: Server nimmt einen Stand nur an, wenn die Basis-Revision passt).

`cleanup()` löscht Duell-Zeilen älter als 60 Tage, nur wenn von Hand als Zeit-Trigger eingerichtet.

**Was `board` zurückgibt und die App nutzt:**
- `players[]`: `pub, lang, name, color, lvl, tier, week, weekXP, totalXP, streak, goal, updated` (Zahlen als Zahl). Keine `id`, kein `pin`, keine `keys`, kein `av` (App erzeugt das Gesicht aus der Kennung, B-038). Die eigene Zeile erkennt die App an `pub` (`F.League.myPub`). Die App zählt `weekXP` nur bei aktueller `week`; `updated` > 3 Tage = veraltet.
- `duel[]`: `date, pub, lang, name, color, score, ms`, schon nach Gruppe und Tag gefiltert. Die App filtert zusätzlich nach Sprache und `score ≥ 0`.

**Takt:** Push nach `F.save()` mit 2,5 s Verzögerung, höchstens alle 45 s (sonst nachgeholt); `force` umgeht die Sperre. Ein Push gleichzeitig; ein Push, der in dieser Zeit (z. B. nach Profilwechsel) angestoßen wird, kommt in die Warteschlange und wird direkt danach nachgeholt. Fehlschlag (Netz) → `fluenta.queue`, nachgeholt bei `online` oder nach erfolgreichem `board`.

**Größe und Grenzen (B-084, gemessen 01.12.2026):**

| Größe | Wert | Grenze | Bewertung |
|---|---|---|---|
| Spielstand leer | ca. 1,1 KB | – | – |
| Spielstand ungünstigster Fall heute (alle 640 Aufgaben + 746 Wörter in der Wiederholung, Fehlerheft voll mit 200 × 140 Zeichen, 365 Lerntage, 30 Duelle, alle 129 Einheiten) | ca. 162 KB = 4 Zellen | 50.000 Zeichen je Zelle (Stücke à 45.000), max. 10 Stücke = 450.000 Zeichen (seit Review; vorher 40) | Faktor > 10 Reserve; wächst mit neuen Inhalten (Wiederholung ≈ 72 Zeichen je Aufgabe/Wort) |
| Grenze je Spielstand (seit Review) | 10 Stücke = 450.000 Zeichen, sonst `BIG` | – | 2,8 × der heutige ungünstigste Fall; bei neuen Inhalten im Blick behalten |
| Grenze je Gruppe (seit Review) | 30 Profile, sonst `FULL` | – | begrenzt Speicher-Flut durch Dritte mit der Liga-URL auf 30 × 450 KB |
| 15 Spieler × 162 KB | ca. 2,4 MB, rund 15 × 8 Zellen in `states` | 10 Mio. Zellen je Tabelle (Google, 2022; seit 09/2026 schrittweise 20 Mio.) | unkritisch |
| Push-Takt | höchstens 1 je 45 s je lernendem Gerät | 30 gleichzeitige Ausführungen je Nutzer (Apps Script; bei „Ausführen als: Ich“ zählt der Besitzer), 6 min Laufzeit je Ausführung | bei 10–15 Personen unkritisch (Annahme: kurze Aufrufe); Wartezeit an der Skript-Sperre bei gleichzeitigen Pushes im Live-Test messen (B-050, B-061) |
| Skript-Eigenschaften | Salz einmal je Aufruf gelesen | 50.000 Zugriffe/Tag (private Konten) | unkritisch |
| Sperr-Zähler | Spalten `fails`/`lockUntil` in `players` (seit Review; vorher Cache, der früher verdrängen darf) | – | dauerhaft |
| Server liest je Push | alt: alle Spielstände (bei 15 × 162 KB ≈ 2,4 Mio. Zeichen); neu: Spalten ID/Gruppe + eigene Zeile | – | Teil von B-061 behoben |

Messweg: Spielstand im Browser künstlich gefüllt (`F.C.items`, `F.C.v`, `F.C.units`), Länge von `JSON.stringify`; Leselast im Nachbau (`gas-mock.mjs`). **Nicht gemessen:** Größenlimit einer POST-Anfrage an eine Apps-Script-Web-App (nicht dokumentiert gefunden) und echte Laufzeiten – beides im Live-Test (B-050). Quellen: Google Workspace Updates „Google Sheets doubles cell limit“ (03/2022) und „Doubled cell limits … generally available“ (09/2026); Apps Script „Quotas for Google Services“; Apps Script „Class Cache“; 50.000 Zeichen je Zelle laut Google-Hilfe „Files you can store in Google Drive“ (nur über Sekundärquellen geprüft: ablebits, sheetgo).

## 9. Sicherheitsgrenzen (Ist)
Bewertung: `10-Audit.md` Abschnitt 4 (Schritt 5, B-023). Hier nur, was der Code (App und `backend/Code.gs`) tut.

| Bereich | Ist | Grenze / offenes Risiko |
|---|---|---|
| Ausgabe in HTML | Alle Inhalte, Namen und Antworten gehen durch `F.esc` bzw. `F.wordDiff` (escaped), bevor sie in `innerHTML` landen. Gesichter sind SVG aus Zahlen-Indizes. | Nicht automatisch geprüft; jede neue `innerHTML`-Stelle braucht `F.esc`. Werte in Attributen und SVG ebenfalls prüfen: Farben nur als `#rrggbb` (geprüft zentral in `F.face`, sonst Standardfarbe). **Audit S5:** zwei Ausnahmen gefunden (Farbe roh in SVG, `it.g` roh in der `g`-Lösung), **behoben in 2.4.2** (B-054), Regressionstest im Rauchtest. |
| Paket-Import | Auswertung in `iframe sandbox="allow-scripts"` mit `srcdoc` (eigener, leerer Ursprung): kein Zugriff auf localStorage oder Liga-Adresse. Zurück kommen nur per JSON kopierte Daten; max. 3 MB, 5 s. Kein `new Function` im App-Kontext (E-024). | Regex aus `tr` importierter Pakete läuft im App-Kontext (`new RegExp`), Gefahr extrem langsamer Muster. |
| Einladungslink | Seit 2.4.8 (B-053): nur Adressen `https://script.google.com/macros/s/<ID>/exec` (auch im Formular); Übernahme erst nach Rückfrage mit Liga-Code, Datenhinweis und ggf. „ersetzt deine bisherige Liga“. | Ein fremdes Skript in dieser Form ist möglich, Schutz ist die Rückfrage. Wer den Link hat, kann in der Gruppe ein eigenes Profil anlegen und in der Rangliste erscheinen, aber kein fremdes Profil öffnen. Auf iOS öffnet ein Link Safari, nicht die Home-Bildschirm-App (B-094). |
| PIN und Geräte | Seit 2.4.8 (E-043, nach Review): Geräteschlüssel (128 Bit) je Gerät, Profil und Liga für `push`/`setpin`; PIN (genau 6 Ziffern, SHA-256 aus `fluenta:<url>|<gruppe>:<PIN>`, ohne `crypto.subtle` keine Liga) nur für Anlegen und `login`. Server speichert beides nur als HMAC mit Server-Salz; Sperre nach 5 Fehlversuchen für 15 min, dauerhaft in der Tabelle. Kein Profil ohne PIN (B-049), Profil = (ID, Gruppe) (B-052), Rangliste ohne ID (nur Kennung), höchstens 30 Profile je Gruppe. PIN-Hash weder im Spielstand noch im Export, Schlüssel nur in `fluenta.dev.<id>`. | Wer das entsperrte Gerät (bzw. dessen localStorage) hat, hat das Profil; Gerät abmelden gibt es noch nicht (B-094). Wer die Rangliste sieht, kann das Anmelden neuer Geräte eines Mitspielers 15 min blockieren (Kennung genügt). **Eine fremde Liga (Einladungslink zu einem anderen Skript) kann aus der Prüfsumme die 6-stellige PIN zurückrechnen** (10⁶ Möglichkeiten); mit der PIN allein kommt sie in die echte Liga nur, wenn sie auch deren Adresse, Gruppe und die Kennung kennt – Schutz ist die Rückfrage beim Einladungslink und „keine wichtige PIN verwenden“ (B-095). Kein Bankschutz (Hinweistext). |
| Liga-Daten | Bei jedem Push geht der **ganze Spielstand** an die Tabelle (inkl. Fehlerheft-Antworten; seit 2.4.8 ohne PIN-Hash). `board` gibt weder Spielstand noch PIN noch Profil-ID aus (nur die Kennung `pub`); den Spielstand gibt nur `login` mit richtiger PIN heraus. | Web-App ist ohne Anmeldung für jeden mit der URL erreichbar. Werte seit 2.4.8 mit Format- und Obergrenzen geprüft (B-062); Punkte fälschen bleibt möglich. Wer die Tabelle besitzt, sieht alle Spielstände im Klartext. |
| Liga-URL | Nicht in `config.js`, nur per Einladungslink bzw. Formular in localStorage (E-019). | Im öffentlichen Repo wäre die URL damit nicht sichtbar, aber jeder Einladungslink enthält sie (Base64, keine Verschlüsselung). |
| Service Worker | Cacht nur GET derselben Herkunft. | – |
| Lokale Daten | localStorage unverschlüsselt, pro Gerät und Browser; auf iOS zusätzlich getrennt zwischen Safari und Home-Bildschirm-App (Abschnitt 11). Löschen der Browserdaten = Stand weg, außer Liga-Sicherung oder Export. | Überschreiben durch alten Stand behoben in 2.4.4 (B-003, Revision). Ziel: Online-Spielstand als Original (E-041, B-083). |

## 10. Technik-Standards
- Code-Format: Prettier (`.prettierrc.json`, Zeilenbreite 120), z. B. `npx prettier --write js css sw.js`. Neue Funktionen kurz kommentieren, keine Einzeiler über 120 Zeichen außer HTML-Vorlagen. (→ D-07, D-10; `.prettierrc.json` fehlt, B-007; Zeilenlänge B-014)
- Neue App-Datei: in `index.html` (Reihenfolge, Abschnitt 2) **und** in `SHELL` in `sw.js` eintragen, sonst fehlt sie offline.
- Backend: Änderungen an `backend/Code.gs` zuerst im Repo, dann in den Apps-Script-Editor kopieren und als neue Version bereitstellen. Der Editor ist nur Ausgabe, kein Arbeitsstand (Regel und Ablauf: `backend/README.md`). Abgleich ist manuell; ein automatischer Abgleich wäre mit `clasp` (Google-Werkzeug, Node) möglich, ist aber nicht eingerichtet.
- Neue Spielstand-Felder: in `F.defState` mit Standardwert anlegen; bis Schritt 8 (B-024) gibt es keine versionierte Migration. Bis zum Start-Release keine Rücksicht auf bestehende Spielstände (E-042).

## 11. Plattform iOS und Android (E-040, E-041)
Gilt für alle Aufräum-Schritte und alle späteren Features. Herkunft: `claude/Fluenta-Mobil-Vorgaben.md` (Nutzer, 01.12.2026).

### Verbindliche Regeln
1. **Kein Browser-Feature ohne Prüfung in iOS Safari (auch als Home-Bildschirm-App) und Android Chrome.** Besonders: Speicher, Tab-Abgleich, Audio, Sprachausgabe, Spracherkennung, Benachrichtigungen.
2. **Speicher nur über eine Stelle:** Alle Lese- und Schreibzugriffe auf den Spielstand laufen über `store.js` (`F.save`, `F.loadProfile`, `F.ls`), mit Revisionsnummer. Kein direkter `localStorage`-Zugriff anderswo (offen: `content.js`, B-088).
3. **Keine festen Annahmen über die Umgebung:** kein Pflicht-Bezug auf `location.origin`, GitHub-Pages-Pfade oder `file://` im App-Code. (Ist: erfüllt; `file://` wird nur als Sonderfall erkannt, z. B. kein Service Worker.)
4. **Liga-/Speicher-Schnittstelle herkunftsunabhängig:** POST als `text/plain` (kein CORS-Preflight), Weiterleitung von Apps Script folgen (Ist: so in `league.js`). Liga und Online-Spielstand nutzen dieselbe abgesicherte Identität (serverseitig geprüftes Geheimnis je Profil, umgesetzt in 2.4.8: Geräteschlüssel je Liga + PIN zum Anmelden, E-043, Abschnitt 8).
5. **Touch:** Touch-Ziele mindestens ca. 44 px, keine Hover-Abhängigkeit, Safe-Area über `env(safe-area-inset-*)`, kein festes `100vh`, Eingabefelder mindestens 16 px Schrift (sonst zoomt iOS beim Antippen), die Bildschirmtastatur verdeckt keine Eingabefelder.
6. **Leistung auf älteren Handys:** Größenbudget für Grafik der Spielwelt (SE4), Offline-Cache begrenzen.
7. **Test auf echten Geräten:** Release-Checkliste mit je einem echten iPhone (Home-Bildschirm-App) und einem Android-Gerät (`09`). Rauchtest mit Handy-Viewport, nach Möglichkeit zusätzlich mit WebKit-Engine (B-089).

### Plattform-Fakten (geprüft 01.12.2026, Quellen)
| Thema | Fakt | Folge für Fluenta | Quelle |
|---|---|---|---|
| Speicher Safari ↔ Home-Bildschirm-App (iOS) | Getrennt, gewollt so: Die Home-Bildschirm-App teilt keinen Speicher mit Safari. | Wer in Safari ein Profil anlegt und danach die App installiert, startet leer. Liga-Adresse aus einem in Safari geöffneten Einladungslink fehlt in der App. Bis B-083: Installationshinweis (B-082), Export/Import. | WebKit-Bug 181849 |
| 7-Tage-Grenze (iOS) | In Safari wird Skript-Speicher (u. a. localStorage, Service-Worker-Registrierung) nach 7 Tagen Safari-Nutzung ohne Besuch der Seite gelöscht. Home-Bildschirm-Apps haben einen eigenen Zähler und sind praktisch nicht betroffen. | Auf dem iPhone nur als Home-Bildschirm-App nutzen. Online-Spielstand (B-083) als Absicherung. | WebKit-Blog „Full Third-Party Cookie Blocking and More“ (2020), webkit.org/tracking-prevention |
| `storage.persist()` | WebKit gewährt dauerhaften Speicher nach Heuristik, u. a. wenn als Home-Bildschirm-App geöffnet. | In B-082 anfragen. | WebKit-Blog „Updates to Storage Policy“ |
| Spracherkennung | iOS Safari ab 14.5 (`webkitSpeechRecognition`), laut WebKit-Bug und Kompatibilitätstabellen **nicht in Home-Bildschirm-Apps**; eine Quelle widerspricht – Gerätetest nötig. Android Chrome schickt das Audio an Googles Server. | B-087, SE11. | WebKit-Bug 225298, caniuse/w3cub, whatpwacando.today |
| Sprachausgabe, Web Audio (iOS) | **Annahme, Gerätetest nötig:** iOS lässt Ton oft erst nach einer Nutzeraktion zu, der Stummschalter kann Web Audio stummschalten. Automatisches Vorlesen per `setTimeout` (Lösung, `vlisten`) könnte beim ersten Mal ausbleiben. | Punkt der Release-Checkliste (`09`). | – |

### Speicher-Revision (Zielbild, Grundlage für B-003 und B-083)
- Jeder Spielstand trägt eine Revisionsnummer `rev`. Geschrieben wird nur, wenn der gespeicherte Stand noch die Revision hat, auf der der eigene Stand beruht; dann `rev + 1`. Sonst Konflikt: nicht überschreiben, neueren Stand übernehmen.
- Für den Server (`Code.gs`, B-083) gilt **dasselbe Prinzip, aber nicht dasselbe Feld**: `rev` ist ein lokaler Zähler je Gerät. Der Online-Abgleich braucht zusätzlich eine Server-Basis (z. B. `srvRev`: Revision des Servers, auf der der lokale Stand beruht); der Server nimmt einen Stand nur an, wenn `srvRev` seiner aktuellen Revision entspricht. Das Feld wird mit B-083 ergänzt (Vorbereitung im Liga-Block), `rev` bleibt für den lokalen Abgleich. **Vorbereitet in 2.4.8:** Spalte `srvRev` in `states` (zählt je gespeichertem Stand hoch), Rückgabe bei `push`/`login`, abgelegt je Liga im Gerätedatensatz (`fluenta.dev.<id>`, Feld `srv`; nicht im Spielstand, weil die Revision zu einer Liga gehört); die Prüfung „nur annehmen, wenn die Basis passt“ fehlt noch (B-083). (Korrigiert nach Review 01.12.2026, Befund 4.)
- Bewusstes Überschreiben (Import, Laden von anderem Gerät) übernimmt die aktuelle Revision als Basis.
- **Umgesetzt lokal in 2.4.4 (B-003 + B-060):**
  - `F.save(quiet, st)` liest vor dem Schreiben den gespeicherten Stand (`readDisk`). Gleiche Revision → schreiben, `rev + 1` (nur bei Erfolg). Andere Revision → **nicht** schreiben; `onConflict` lädt den gespeicherten Stand in `F.S`, Hinweis „In einem anderen Fenster wurde weitergelernt …“. Fehlt der gespeicherte Stand bei `rev > 0` (in anderem Fenster gelöscht) → Profilauswahl statt Wiederbeleben. Beschädigter gespeicherter Stand darf überschrieben werden.
  - `F.syncFromDisk()` bei `visibilitychange` (sichtbar) und beim `storage`-Ereignis (anderes Fenster hat gespeichert): neueren Stand übernehmen, bevor hier etwas geschrieben wird.
  - `F.adoptState(st)` für bewusstes Überschreiben (Sicherung laden F-076, Profil von anderem Gerät F-061).
  - `League.push` hält das Profil beim Start fest und schreibt `sync.last` nur in dieses (`F.save(true, S)`); Warteschlange je Profil.
- **Grenzen:** Konfliktregel „wer zuerst auf der aktuellen Revision speichert, gewinnt“; der andere verliert seine ungespeicherte Aktion (gespeichert wird am Rundenende, im Ernstfall also eine Runde), es gibt kein Zusammenführen. Da beide Fenster beim Sichtbarwerden und bei jedem fremden Speichern abgleichen, tritt das nur bei zwei gleichzeitig benutzten Fenstern auf. Zusatzlast: ein Lesen+Parsen je Speichern (gemessen 9,4 ms bei 214 KB Spielstand und 6-fach gedrosselter CPU; gespeichert wird selten). Übergang: Ein noch offenes Fenster mit Version ≤ 2.4.3 schreibt beim Speichern den `rev`-Wert, den es beim Laden mitbekommen hat (zählt nicht hoch). Das neue Fenster sieht dann eine abweichende Revision und übernimmt diesen **älteren** Stand, weil auf „ungleich“ geprüft wird, nicht auf „größer“. Das gilt nur, bis auch das alte Fenster aktualisiert ist (Update-Hinweis). Auf iOS teilen Safari und Home-Bildschirm-App keinen Speicher, dort gibt es keinen Konflikt zwischen beiden (aber auch keinen Abgleich, B-083). Realistischer Konfliktfall ist Android: installierte App und Chrome-Tab teilen sich den Speicher. Fehlt der gespeicherte Stand: Gibt es die Profilliste noch, gilt das Profil als in einem anderen Fenster gelöscht (Runde/Dialog schließen, Profilauswahl). Fehlt auch die Profilliste (ganzer Speicher geleert), bleibt der Stand im Arbeitsspeicher erhalten und wird neu angelegt (seit 2.4.5, B-090, Entscheidung Nutzer 01.12.2026). Offen aus dem Review: B-091, B-092.
