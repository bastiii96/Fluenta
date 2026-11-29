# 04 – Architektur (Ist-Zustand 2.4.0)

Stand: 29.11.2026, Aufräum-Schritt 4. **Quelle ist der Code** (Commit `28bb4c1`, Version 2.4.0). Abweichungen zur alten Doku stehen als Backlog-Einträge in `08`.
Grundsätzliche Verbote (kein Framework, keine ES-Module, keine externen Dienste): `CLAUDE.md`. Verhalten der Funktionen (F-IDs): `03-Anforderungen.md`.

## 1. Betrieb
- Quelle: privates Git-Repo `bastiii96/Fluenta`, einzige Quelle (E-021). Artifact „Fluenta“ und OneDrive-Ordner (file://) sind nur Ausgaben aus `main`.
- Hosting: offen (B-012). GitHub Pages ist bei privatem Repo mit Free-Konto nicht verfügbar (D-05).
- Startwege (GitHub Pages, lokaler Server, Ordner) und Offline-Verhalten je Weg: `README.md`, F-070–F-072.
- Fortschritt: localStorage pro Gerät und Profil. Mit Liga zusätzlich als Sicherung in der Tabelle (Profil laden mit PIN, F-061).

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
| `js/store.js` | 550 | localStorage-Zugriff (`F.ls`), Spielstand (`F.defState`, `F.mergeState`), Profile, Speichern, Liga-Einstellungen, PIN-Hash, Leitner, Fehlerheft, XP/Tagesziel/Serie, Spielerlevel, Kristalle, Shop, Tagesaufgaben, Abzeichen, Freischaltung, nächster Schritt, Migration, Sprachausgabe, Töne | `F.save`, `F.grade`, `F.noteError`, `F.dueList`, `F.addXP`, `F.goalXP`, `F.checkQuests`, `F.checkBadges`, `F.stageUnlocked`, `F.unitOpen`, `F.bossReady`, `F.endbossReady`, `F.nextStep`, `F.migrate`, `F.speak` |
| `js/league.js` | 349 | Liga-Aufrufe (`call`), Push/Refresh/Pull/Test, Tabelle mit Bots, Wochenwechsel, Duell-Rangliste, Einladungslink | `F.League.push`, `.refresh`, `.pull`, `.standings`, `.rollover`, `.duelBoard`, `.inviteLink`, `.readInvite` |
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
| `tools/smoke.mjs`, `tools/cdp.mjs` | 83, 23 | Rauchtest: Headless-Chrome, simulierter Lerner, Handy + PC, Konsolenfehler, Screenshots | – |
| `README.md` | 18 | Kurzanleitung | – |

Toter Code und ungenutzte Felder: B-044.

## 4. localStorage
Alle Werte sind JSON. Zugriff über `F.ls` (Fehler beim Lesen → `null`, beim Schreiben → `false`, ohne Meldung). Ausnahme: `fluenta.custom.*` wird in `content.js` direkt gelesen/geschrieben.

| Schlüssel | Inhalt | Geschrieben von |
|---|---|---|
| `fluenta.profiles` | Liste `[{ id, name, color, av }]` aller Profile auf dem Gerät | `F.registerProfile`, `F.save` (bei geändertem Namen/Gesicht), `F.deleteProfile` |
| `fluenta.current` | ID des aktiven Profils (String) | `F.loadProfile`, `F.registerProfile`; gelöscht bei Abmelden/Löschen |
| `fluenta.p.<id>` | **Spielstand** eines Profils (Abschnitt 5) | `F.save` |
| `fluenta.liga` | `{ url, code }` – Liga je Gerät, überschreibt `config.js` | `F.setLigaCfg` (Formular, Einladungslink) |
| `fluenta.board.<code>` | Zwischenspeicher der Liga-Tabelle: `{ at, players: [], duel: [] }` (Felder: Abschnitt 8) | `storeBoard` nach Push/Refresh |
| `fluenta.queue` | `{ id, at }` – Marker „Push fehlgeschlagen, nachholen“ | `F.League.push`; gelöscht nach Erfolg |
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
| `srs` | `{ Aufgaben-ID: { s: 0–6, d: fällig am, ok, ko, l: zuletzt } }` | Leitner je Aufgabe/Vokabel (F-040). IDs: Vokabel `v:<slug>`, Grammatik `<thema>:<n>` oder eigene `id`, Lesefrage `r:<text>:<n>`, Dialog `d:<paket>:<n>` |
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
| `pinHash` | Hex-String oder `""` | PIN-Hash (Abschnitt 9) |
| `sync` | `{ last: ms }` | Letzter erfolgreicher Liga-Push |
| `updatedAt` | ms | Zeitpunkt des letzten Speicherns |

Speichern: `F.save()` schreibt den ganzen Spielstand, aktualisiert ggf. die Profilliste und plant einen Liga-Push (2,5 s). `F.save(true)` ohne Push. Gespeichert wird am Rundenende, bei Einstellungen, Käufen, Tipps, Duell-Abbruch, beim Verlassen der App (`visibilitychange` → hidden) und vor dem Neuladen nach einem Update (`controllerchange`). Während einer Runde ändern Bewertungen nur den Spielstand im Speicher. Bekannter Verdacht: Zurückschreiben eines alten Stands (B-003).

Export-Format (F-075): `{ app: "fluenta", v: 1, state: <Spielstand> }`.

## 6. Migration `F.migrate`
Läuft bei jedem Login (`afterLogin`) und am Ende der Einrichtung. Nicht versioniert, idempotent:
1. `boss` / `endboss` werden zu Objekten, falls sie fehlen oder kein Objekt sind.
2. Für jedes Niveau unter `maxLevel`: Endboss und alle Stufen-Bosse ohne Eintrag werden `"frei"` (ältere Spielstände ohne Bosse behalten ihr Niveau).
3. Ungültiges Gesicht (`av`) wird aus der Profil-ID erzeugt.

Zusätzlich wirkt `F.mergeState` als stille Migration (fehlende Felder mit Standardwerten). Es gibt **keine** Migration über `v`, keine Umbenennung oder Entfernung von Feldern und keinen Test mit altem Spielstand (B-005, B-024). Import (F-076) und Profil laden (F-061) rufen `F.migrate` nicht sofort auf (B-045).

## 7. Service Worker `sw.js`
- Cache-Name `fluenta-<Version>` aus `js/version.js` (`importScripts`). Andere `fluenta-*`-Caches werden beim Aktivieren gelöscht, danach `clients.claim()`.
- Vorab-Cache beim Installieren: App-Dateien (Liste `SHELL` in `sw.js`, muss bei neuen App-Dateien von Hand ergänzt werden) plus `content/languages.js`, alle Manifeste und alle Inhaltsdateien daraus, jeweils mit `?v=<Version>`. Jede Datei einzeln, eine fehlende verhindert die Installation nicht. Ohne lesbares Manifest werden Inhalte erst beim ersten Laden gespeichert.
- Abruf: nur GET derselben Herkunft. Navigation: Netz mit 3-s-Zeitlimit, Antwort wird als `index.html` gespeichert; sonst Cache. Übrige Dateien: Cache zuerst, sonst Netz und speichern. Liga (Google) läuft am Service Worker vorbei.
- Update: Neue Version wartet (`waiting`), bis die App `skipWaiting` sendet (Knopf im Update-Hinweis, F-071). `controllerchange` → speichern und einmal neu laden. Registrierung mit `updateViaCache: "none"`, Update-Prüfung stündlich.
- Unter `file://` wird kein Service Worker registriert.

## 8. Liga-Schnittstelle
Backend: Google-Tabelle + Google Apps Script als Web-App (`backend/Code.gs`). **`Code.gs` liegt nicht im Repo (B-008 offen).** Dieser Abschnitt beschreibt deshalb nur, was die App sendet und erwartet. Ob und wie das Backend Felder speichert, prüft, zurückgibt oder PINs vergleicht, ist offen und wird ergänzt, sobald die Datei vorliegt.

**Transport (`call` in `league.js`):** URL aus `F.ligaCfg().url`. POST mit JSON im Body und `Content-Type: text/plain;charset=utf-8` (vermeidet CORS-Preflight; Apps Script liest `e.postData.contents`). GET mit Query-Parametern. `redirect: "follow"`, Zeitlimit 15 s. Antwort muss JSON mit `ok: true` sein; sonst Fehler mit `error`-Text. Nicht-JSON → Hinweis „Ist die Web-App für ‚Jeder‘ freigegeben?“.

| Aufruf | Methode | Gesendet | Erwartet | Auslöser |
|---|---|---|---|---|
| `ping` | GET `?a=ping` | – | `{ ok: true }` | Liga-Formular „Speichern & testen“ |
| `board` | GET | `a=board, g=<code>, w=<Woche>, d=<Datum>` | `{ ok, board: { players, duel } }` (oder `players`/`duel` direkt) | Start, Liga-Reiter (> 60 s alt), Profil laden, „Aktualisieren“ |
| `push` | POST | `a, g, pin=<pinHash>, state=<ganzer Spielstand als JSON-Text>` + Kurzwerte (unten) | `{ ok, board? }` | F-057 |
| `pull` | POST | `a=pull, g, id, pin=<pinHash>` | `{ ok, state: <JSON-Text> }`; Fehlertext mit „pin“ → „PIN falsch“ | Profil laden (F-061) |
| `setpin` | POST | `a=setpin, g, id, pin=<alter Hash>, newpin=<neuer Hash>` | `{ ok }` | PIN ändern (F-062) |

**Kurzwerte beim Push (`summary`):** `id`, `lang`, `name`, `color`, `av` (Gesicht als JSON-Text), `lvl` (z. B. „B1“, bei anderen Sprachen mit Sprachkürzel), `tier`, `week`, `weekXP`, `totalXP`, `streak`, `goal` (Tagesziel-XP), `duelDate`, `duelScore` (−1 = heute nicht gespielt), `duelMs`.

**Erwartete Felder in `board`:**
- `players[]`: `id`, `name`, `color`, `av` (JSON-Text oder Objekt; fehlt/ungültig → Gesicht aus `id`, siehe B-038), `week`, `weekXP` (zählt nur, wenn `week` = aktuelle Woche), `lvl`, `streak`, `updated` (ms; > 3 Tage = veraltet).
- `duel[]`: `id`, `date`, `score`, `ms`, `lang`, `name`, `color`, `av`. Gezählt nur bei heutigem Datum, `score ≥ 0` und gleicher Sprache.
- Die Gruppe (`g`) trennt Ligen; die App filtert nicht selbst nach Gruppe.

**Takt:** Push nach `F.save()` mit 2,5 s Verzögerung, höchstens alle 45 s (sonst nachgeholt); `force` umgeht die Sperre. Ein Push gleichzeitig. Fehlschlag → `fluenta.queue`, nachgeholt bei `online` oder nach erfolgreichem `board`.

## 9. Sicherheitsgrenzen (Ist)
Bewertung folgt im Audit (Schritt 5, B-023). Hier nur, was der Code tut.

| Bereich | Ist | Grenze / offenes Risiko |
|---|---|---|
| Ausgabe in HTML | Alle Inhalte, Namen und Antworten gehen durch `F.esc` bzw. `F.wordDiff` (escaped), bevor sie in `innerHTML` landen. Gesichter sind SVG aus Zahlen-Indizes. | Nicht automatisch geprüft; jede neue `innerHTML`-Stelle braucht `F.esc` (Audit). |
| Paket-Import | Auswertung in `iframe sandbox="allow-scripts"` mit `srcdoc` (eigener, leerer Ursprung): kein Zugriff auf localStorage oder Liga-Adresse. Zurück kommen nur per JSON kopierte Daten; max. 3 MB, 5 s. Kein `new Function` im App-Kontext (E-024). | Regex aus `tr` importierter Pakete läuft im App-Kontext (`new RegExp`), Gefahr extrem langsamer Muster. |
| Einladungslink | Übernimmt nur Adressen `https://script.google.com/…` bzw. `script.googleusercontent.com`. Formular verlangt `https://script.google.com/…/exec`. | Wer den Link hat, kann in die Gruppe schreiben (B-023). |
| PIN | Nur Hash gespeichert: SHA-256 aus `fluenta:<id>:<PIN>`; ohne `crypto.subtle` schwacher Ersatz-Hash (FNV). 4–6 Ziffern. | Der Hash wird bei `push`/`pull`/`setpin` gesendet und wirkt damit selbst als Zugangsschlüssel; er steckt zusätzlich im mitgesendeten `state`. 10.000–1.000.000 Möglichkeiten sind mit bekannter ID schnell durchprobiert (→ B-046, B-023). |
| Liga-Daten | Bei jedem Push geht der **ganze Spielstand** an die Tabelle (inkl. Fehlerheft-Antworten, PIN-Hash). | Was die Tabelle davon wieder ausgibt (z. B. in `board`), hängt an `Code.gs` (B-008). |
| Liga-URL | Nicht in `config.js`, nur per Einladungslink bzw. Formular in localStorage (E-019). | Im öffentlichen Repo wäre die URL damit nicht sichtbar, aber jeder Einladungslink enthält sie (Base64, keine Verschlüsselung). |
| Service Worker | Cacht nur GET derselben Herkunft. | – |
| Lokale Daten | localStorage unverschlüsselt, pro Gerät und Browser. Löschen der Browserdaten = Stand weg, außer Liga-Sicherung oder Export. | Datenverlust-Risiko, B-003. |

## 10. Technik-Standards
- Code-Format: Prettier (`.prettierrc.json`, Zeilenbreite 120), z. B. `npx prettier --write js css sw.js`. Neue Funktionen kurz kommentieren, keine Einzeiler über 120 Zeichen außer HTML-Vorlagen. (→ D-07, D-10; `.prettierrc.json` fehlt, B-007; Zeilenlänge B-014)
- Neue App-Datei: in `index.html` (Reihenfolge, Abschnitt 2) **und** in `SHELL` in `sw.js` eintragen, sonst fehlt sie offline.
- Neue Spielstand-Felder: in `F.defState` mit Standardwert anlegen; bis Schritt 8 (B-024) gibt es keine versionierte Migration.
