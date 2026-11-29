# 00 – Ausgangslage Fluenta 2.4.0

Stand: 29.11.2026 · Aufräum-Schritt 1 · Tag `v2.4.0` (Commit `7a78aec`)
Quelle: Artifact „Fluenta“, Version `1795941674-3cbd` (zuletzt geändert 29.11.2026 08:41 UTC).
Alle 48 Dateien gegen die SHA-256-Prüfsummen des Artifacts geprüft, keine Abweichung. App-Code unverändert.

Dieses Dokument ist nur für die Aufräumphase gedacht und wird in Schritt 9 archiviert.

## 1. Dateien (Zeilenzahl)

| Datei | Zeilen | Datei | Zeilen |
|---|---:|---|---:|
| `index.html` | 36 | `content/languages.js` | 6 |
| `config.js` | 13 | `content/en/manifest.js` | 28 |
| `manifest.webmanifest` | 15 | `content/en/curriculum.js` | 65 |
| `sw.js` | 105 | `content/en/grammar-a1.js` | 201 |
| `README.md` | 52 | `content/en/grammar-a1-plus.js` | 124 |
| `js/version.js` | 4 | `content/en/grammar-a2.js` | 187 |
| `js/util.js` | 391 | `content/en/grammar-a2-plus.js` | 131 |
| `js/content.js` | 542 | `content/en/grammar-b1.js` | 189 |
| `js/store.js` | 550 | `content/en/grammar-b1-plus.js` | 99 |
| `js/league.js` | 349 | `content/en/grammar-b2.js` | 185 |
| `js/check.js` | 155 | `content/en/grammar-b2-plus.js` | 99 |
| `js/session.js` | **2.334** | `content/en/grammar-c1.js` | 119 |
| `js/views.js` | **1.293** | `content/en/grammar-c1-plus.js` | 96 |
| `js/main.js` | 109 | `content/en/reading.js` | 132 |
| `css/app.css` | **3.154** | `content/en/dialogs.js` | 36 |
| `tools/check-content.mjs` | 153 | `content/en/dialogs-2.js` | 35 |
| `tools/smoke.mjs` | 83 | `content/en/vocab-grundwortschatz.js` | 180 |
| `tools/cdp.mjs` | 23 | `content/en/vocab-alltag.js` | 94 |
| `img/icon.svg` | 1 | `content/en/vocab-essen.js` | 91 |
| `img/icon-192.png` | (Bild) | `content/en/vocab-reisen.js` | 81 |
| `img/icon-512.png` | (Bild) | `content/en/vocab-smalltalk.js` | 58 |
| | | `content/en/vocab-business.js` | 102 |
| | | `content/en/vocab-gesundheit.js` | 54 |
| | | `content/en/vocab-technik.js` | 68 |
| | | `content/en/vocab-ingenieur.js` | 83 |
| | | `content/en/vocab-2.js` | 137 |
| | | `content/en/vocab-verwechslung.js` | 65 |

Summe Textdateien: 12.107 Zeilen. App-Code (`js/`, `sw.js`): 5.832 Zeilen, davon 62 % in `session.js` und `views.js`.

Zeilen über 120 Zeichen (Regel: nur in HTML-Vorlagen erlaubt): `views.js` 154, `session.js` 61, `util.js` 38, `content.js` 3, `main.js` 1. Nicht geprüft, wie viele davon HTML-Vorlagen sind.

## 2. Testergebnis

Umgebung: Node 22.23, Google Chrome headless, `python3 -m http.server 8765`.

### `node tools/check-content.mjs`
- **Ergebnis: grün** (Exit 0, keine Fehler).
- 24 Pakete, 59 Grammatikthemen, 525 Aufgaben, 746 Vokabeln, 15 Lesetexte, 15 Stufen.
- **39 Hinweise**, alle vom Typ „Wort schon in früherer Datei mit anderer Bedeutung“. Fast alle sind nur andere Schreibweise derselben Bedeutung („/“ statt „,“). Inhaltlich relevant, weil die spätere Bedeutung ignoriert wird:
  - `bill`: „Rechnung (Strom, Restaurant)“ (alltag) vs. „Rechnung (Restaurant)“ (essen)
  - `to turn down`: „ablehnen“ vs. „ablehnen; leiser stellen“ – zweite Bedeutung geht verloren
  - `to give up`: „aufgeben“ vs. „aufgeben, aufhören mit“
  - `to call it a day`: „Schluss machen für heute“ vs. „Feierabend machen“
  - `eventually`: „schließlich / letztendlich“ vs. „schließlich, irgendwann“
  - `to be on the same page`, `to spend`, `to deal with`: Zusatzbedeutung in der späteren Datei geht verloren
- Dateien mit Hinweisen: `vocab-2.js` (28), `vocab-technik.js` (6), `vocab-ingenieur.js` (2), `vocab-essen.js`, `vocab-business.js`, `vocab-verwechslung.js` (je 1).

### `node tools/smoke.mjs` (3 Läufe, simulierter Lerner antwortet zufällig)

| Modus (Handy 390 px) | Lauf 1 | Lauf 2 | Lauf 3 |
|---|---|---|---|
| Lektion | 77, beendet | **399**, beendet | 82, beendet |
| Wortschatz | 125, beendet | 101, beendet | 104, beendet |
| Lesen | 26, beendet | 34, beendet | 32, beendet |
| Boss | 39, beendet | 226, beendet | **400, nicht beendet** |
| Endboss | 45, beendet | 45, beendet | 45, beendet |
| Check | 74, beendet | 74, beendet | 70, beendet |
| Dialoge | 32, beendet | 28, beendet | 30, beendet |
| Hören | 34, beendet | 34, beendet | 34, beendet |
| Duell | 22, beendet | 22, beendet | 22, beendet |

(Zahl = Schritte des simulierten Lerners, Abbruch bei 400.)

- Ladezeit lokal: Handy 172 ms, PC 94 ms. `F.C.problems`: 0. Version: 2.4.0.
- Tabs Lernen/Üben/Liga/Profil auf Handy und PC (1440 px) gerendert, 17 Screenshots, optisch unauffällig.
- **Exit-Code in allen drei Läufen 0.**
- Server-Log: keine 404 oder sonstigen Fehlercodes.

## 3. Konsolenfehler
Keine Konsolenfehler, Warnungen oder Ausnahmen in allen drei Läufen (Sprachausgabe-Meldungen filtert der Test bewusst heraus).

## 4. Auffälligkeiten

Nur Befunde, keine Bewertung der Ursache. Gehören in das Audit (Schritt 5) und den Backlog (Schritt 3).

| Nr. | Befund | Einordnung |
|---|---|---|
| A-01 | Boss blieb in Lauf 3 nach 400 Schritten in einer „Satz bauen“-Aufgabe (B1 · if-Sätze Typ 1) hängen; Lektion brauchte in Lauf 2 399 Schritte. Ursache unklar: App-Fehler (Aufgabe nicht abschließbar) oder Grenze des simulierten Lerners (klickt zufällig gelegte Wörter wieder weg). | Prüfen, hoch |
| A-02 | Rauchtest wertet „Modus nicht beendet“ nicht als Fehler, Exit-Code 0 trotz hängendem Modus. Nur Konsolenfehler lassen ihn scheitern. | Testlücke, hoch |
| A-03 | PC-Lauf startet nicht mit frischem Testprofil (272 XP, Serie 1 aus dem Handy-Lauf), obwohl `SEED` `localStorage.clear()` ausführt. Vermutlich speichert die App beim Neuladen den alten Stand zurück (`visibilitychange` in `main.js`). Gleicher Mechanismus kann echte Nutzer betreffen, die Daten löschen oder ein Profil importieren. | Prüfen, mittel |
| A-04 | Rauchtest ist zufallsabhängig (kein fester Seed), Ergebnisse nicht reproduzierbar. | Testlücke, mittel |
| A-05 | Rauchtest prüft nur Konsolenfehler und „beendet“, keine fachlichen Ergebnisse (Freischaltung, Wiederholung, Spielstand, Export/Import, Offline). Deckt sich mit Schritt 7. | Testlücke, bekannt |
| A-06 | `tools/cdp.mjs` setzt fest `google-chrome` voraus (kein Pfad für Windows/macOS). Rauchtest läuft so nur unter Linux. | Werkzeug, niedrig |
| A-07 | `README.md` und Arbeitsanweisung nennen `.prettierrc.json` – Datei fehlt im Artifact und damit im Repo. | Doku/Datei fehlt, niedrig |
| A-08 | `backend/Code.gs` (Liga-Backend) laut Arbeitsanweisung vorhanden, fehlt im Artifact und damit im Repo. Liga-Schnittstelle ist so nicht versioniert. | Datei fehlt, mittel |
| A-09 | Arbeitsanweisung nennt 37 Hinweise aus `check-content`, tatsächlich 39. | Doku veraltet, niedrig |
| A-10 | `README.md` verweist auf das Projekt-Dokument „Fluenta-Inhaltsformat“, das nicht im Repo liegt (folgt in Schritt 2 als `docs/06-Inhaltsformat.md`). | Doku, Schritt 2 |
| A-11 | `README.md`: Schritt „Hochladen“ beschreibt noch den Weg ohne Git (Artifact/OneDrive). Ab jetzt gilt: Branch, Tests, Merge, Tag. | Doku, Schritt 2 |
| A-12 | `config.js` enthält keine Liga-URL (`ligaUrl: ""`) – gut für ein Repo. Trotzdem: Repo privat halten, bis Schritt 5 die Liga-Sicherheit bewertet hat. | Hinweis |
| A-13 | Größe: `session.js` 2.334 und `views.js` 1.293 Zeilen, `app.css` 3.154 Zeilen. Bekannt, Umbau in Schritt 8. | Bekannt |

## 5. README-Prüfung
Inhaltlich passend zum Code-Stand (Ordner, Startwege, Prüfbefehle, Grundsätze). Abweichungen siehe A-07, A-10, A-11. README wurde in Schritt 1 bewusst **nicht** geändert (Ausgangsstand = Artifact-Stand); Anpassung in Schritt 2.

## 6. Arbeitsregeln ab jetzt
In Schritt 2 verschoben: Branch- und Merge-Regeln nach `CLAUDE.md` (Grundprinzipien), Tag je Version nach `CLAUDE.md` (Versionsregel), Rückweg `git checkout v2.4.0` nach `09-Testplan.md`.

## 7. Doku-Befunde (Aufräum-Schritt 2)

Grundlage: `Fluenta-Arbeitsanweisung.md`, `Fluenta-Inhaltsformat.md` (Claude-Projekt, Stand 28.11.2026) und `README.md` (Repo), aufgeteilt in `CLAUDE.md`, `docs/01`–`09`, `CHANGELOG.md`. Inhalte wurden nur verschoben, nicht korrigiert. Die Befunde sind im Text der neuen Dateien mit „(→ D-xx)“ markiert. Einordnung für den Backlog in Schritt 3.

### 7.1 Widersprüche und veraltete Stellen

| Nr. | Ort | Befund | Einordnung |
|---|---|---|---|
| D-01 | `CLAUDE.md`, Feature-Sperre | Alte Anweisung: „Nach Schritt 9 wird diese Datei durch `CLAUDE.md` ersetzt … Bis zur Aufteilung gilt diese Anweisung unverändert.“ Dieser Übergangssatz ist mit Schritt 2 gegenstandslos und wurde nicht übernommen. Bis Schritt 9 gibt es damit **zwei** Arbeitsanweisungen: `CLAUDE.md` im Repo und die alte `Fluenta-Arbeitsanweisung.md` im Claude-Projekt. Ändert sich eine Regel, laufen beide auseinander. | Widerspruch, hoch |
| D-02 | `CLAUDE.md` (Grundprinzipien), `04` (Betrieb) | „Aktuelle Dateien: aus dem Artifact ‚Fluenta‘ lesen oder um das ZIP bitten“ widerspricht „Ab Aufräum-Schritt 1 ist ein privates Git-Repo die einzige Quelle“. Schritt 1 ist abgeschlossen. | Veraltet, hoch |
| D-03 | `09` (Abschluss einer Änderung) | „Hochladen“ und „Artifact ‚Fluenta‘ aktualisieren (Modus patch); für GitHub (später) die geänderten Dateien nennen“ beschreiben den Weg ohne Git. Gilt jetzt: Branch → Tests → Merge → Tag (Tag setzt der Nutzer). Offen, ob und wann das Artifact noch nachgezogen wird (Projektplan Schritt 9 nennt es). Entspricht A-11. | Veraltet, mittel |
| D-04 | `06`, Neues Paket Schritt 7 | „Ordner auf GitHub hochladen bzw. in OneDrive ersetzen. Fertig.“ – gleicher Befund wie D-03 für Inhalte. | Veraltet, niedrig |
| D-05 | `04`, Betrieb | „Testphase derzeit nur über das Artifact; GitHub folgt später“ ist nach Schritt 1 unklar. Zusätzlich: Hosting über GitHub Pages bei **privatem** Repo setzt ein kostenpflichtiges GitHub-Konto (z. B. Pro) voraus: GitHub Free für persönliche Konten enthält Pages nur für öffentliche Repos (docs.github.com, „About GitHub's plans“, geprüft 29.11.2026). Mit Free-Konto also nur bei öffentlichem Repo möglich – Konflikt mit A-12 (Repo privat halten). | Widerspruch/Lücke, mittel |
| D-06 | `09`, Bekannte Hinweise | „37 Hinweise“ aus `check-content`, gemessen 39 (= A-09). | Veraltet, niedrig |
| D-07 | `04`, Technik-Standards | Regel verweist auf `.prettierrc.json`, Datei fehlt im Repo (= A-07). | Lücke, niedrig |
| D-08 | `04`, Liga | `backend/Code.gs` als Teil der Liga beschrieben, fehlt im Repo (= A-08). Ob `Code.gs` die Spalte `av` speichert, ist damit nicht prüfbar. | Lücke, mittel |
| D-09 | `CLAUDE.md`, Versionsregel | Alte Anweisung kennt nur „`js/version.js` hochzählen“. SemVer, Tag je Version und CHANGELOG stehen nur im Projektplan (Grundregel 8) und wurden für die Versionsregel in `CLAUDE.md` übernommen. Damit steht diese Regel in `CLAUDE.md` **und** im Projektplan. | Doppelung außerhalb des Repos, niedrig |
| D-10 | `04`, Technik-Standards | Regel „keine Einzeiler über 120 Zeichen außer HTML-Vorlagen“ – Code hat 257 längere Zeilen (Abschnitt 1), unklar, wie viele davon HTML-Vorlagen sind. Doku oder Code stimmt nicht. | Abweichung Doku/Code, niedrig, Schritt 5 |
| D-18 | `02`, Lernpfad / `06`, Lernpfad | Boss „alle Einheiten“ (02) vs. „entstehen automatisch aus den Pflicht-Einheiten“ (06). Gemeint ist vermutlich: alle Pflicht-Einheiten, Extras zählen nicht. | Unschärfe, niedrig, in Schritt 4 am Code prüfen |
| D-19 | `06`, Niveaus und Rubriken | Alte Lernpfad-Beschreibung nannte Extras „Beruf, Technik, Ingenieurwesen“, das Inhaltsformat die Rubriken `business`, `technik`, `ingenieur` (übernommen). Rubrik `pruefung` ist weder als Pflicht noch als Extra eingeordnet – Verhalten im Lernpfad nicht dokumentiert. | Lücke, niedrig |
| D-20 | `04`, Aufbau `js/store.js` | „Tagesziel = 30 XP/Minute“ ist missverständlich (Tagesziel in Minuten, umgerechnet mit 30 XP pro Minute?). | Unklar, niedrig, Schritt 4 |
| D-21 | Projektplan (Claude-Projekt) | Feature-Sperre, Grundregeln (Plan vor Code, ein Chat am Code, Branches, Versionen) stehen inhaltlich auch im Projektplan. „Jede Regel in genau einer Datei“ gilt damit nur innerhalb des Repos. Zu klären bis Schritt 9: Projektplan verweist auf `CLAUDE.md`, statt die Regeln zu wiederholen. | Doppelung außerhalb des Repos, mittel |

### 7.2 Lücken gegenüber der Ziel-Dokumentenstruktur

| Nr. | Datei | Fehlt | Wann |
|---|---|---|---|
| D-11 | `01-Vision.md` | Kernversprechen in einem Satz, Nicht-Ziele, 3–5 messbare Erfolgskriterien | Schritt 3 |
| D-12 | `05-Design.md` | Schrift, Komponenten, Screens; Barrierefreiheit nur teilweise | später, bei Designarbeit |
| D-13 | `03`, `04` | Funktionen mit ID und Akzeptanzkriterien; Ladereihenfolge im Detail, localStorage-Schlüssel, Spielstand-Struktur, `F.migrate`, Liga-Schnittstelle (Aufrufe, Felder) | Schritt 4 |
| D-14 | `09-Testplan.md` | Testfälle je Modus mit erwartetem Ergebnis, Release-Checkliste inkl. echtem Handy, Gesamtbefehl | Schritt 7 |
| D-15 | `07-Entscheidungen.md` | Nr., Datum, Grund, verworfene Alternativen je Entscheidung (Grund nur bei Lebenspunkten dokumentiert) | Schritt 3 |

### 7.3 CHANGELOG-Zuordnung

| Nr. | Befund |
|---|---|
| D-16 | „Lernpfad 2.0 (seit 29.11.2026)“: Unklar, ob „2.0“ die App-Version oder nur der Name des Lernpfads ist. Deshalb im CHANGELOG **keiner** Version zugeordnet. Ebenso ohne Version: Gesichter-Avatare, Shop, Kristalle, Liga, Bots, Bosse. |
| D-17 | Aufgaben-Logik ist mit „seit 2.1/2.2“ überschrieben, die Aufteilung auf 2.1 und 2.2 fehlt; ob jeder Punkt in dieser Version neu war, ist nicht belegt. Für 2.1–2.4 nennt die Doku dasselbe Datum 29.11.2026 – möglich, aber nicht prüfbar (Repo-Historie beginnt bei 2.4.0). Für 2.0 kein Datum. |

### 7.4 Zusammengeführte Doppelungen
Bei wörtlich oder sinngleich doppelten Regeln wurde eine Fassung behalten, die andere entfernt.

| Regel | Behalten in | Entfernt aus |
|---|---|---|
| Kein Framework/Build, klassische Skripte, keine ES-Module, Inhalte per Script-Tag | `CLAUDE.md` (Verbote), Begründung „file://“ aus README ergänzt | Arbeitsanweisung „Was Fluenta ist“ (Technik-Teil), README „Technische Grundsätze“ |
| Keine externen Dienste, keine Schriften/Bibliotheken aus dem Netz | `CLAUDE.md` (Verbote) | README „Technische Grundsätze“ |
| Keine persönlichen Orte, Firmen, Namen in Inhalten | `06`, Qualitätsregeln („keine persönlichen Bezüge“) | Arbeitsanweisung „Neutral“ (Grundsatz bleibt in `01`) |
| Wörter ohne `set` → Häppchen à ~15 | `06`, Vokabeln | Arbeitsanweisung „Lernpfad 2.0“ |
| Extra-Einheiten nur bei gewählter Rubrik, zählen nicht für den Boss | `06`, Niveaus und Rubriken | Arbeitsanweisung „Lernpfad 2.0“ |
| 3 Stufen pro Niveau, 5–10 Einheiten | `06`, Lernpfad | Arbeitsanweisung „Lernpfad 2.0“ (in `02` Verweis) |
| Neue Einheiten in `curriculum.js` zuordnen | `06`, Neues Paket | Arbeitsanweisung „Inhalte erweitern“ Nr. 3 |
| `w` gleich lang wie `o`, ein eindeutig richtiges Ergebnis, britisches Englisch, Erklärung je falscher Option | `06`, Aufgabentypen/Qualitätsregeln | Arbeitsanweisung „Inhalte erweitern“ Nr. 4 |
| Fehler-finden: genau ein Wort ersetzen, gegenlesen | `06`, Aufgabentypen | Arbeitsanweisung „Inhalte erweitern“ Nr. 5 |
| Grammatik: neue Themen mit mehr Produktion | `08`, Geplant | Arbeitsanweisung „Stand Englisch“ (Lücken-Satz) |
| „Zuerst: Aufräum-Fahrplan Schritte 1–9“ | `CLAUDE.md`, Feature-Sperre | Arbeitsanweisung „Geplant“ |
| Ordner-Tabelle | `04`, Aufbau (ausführlicher); „Ladereihenfolge in `index.html`“ und „Node 22“ aus README ergänzt | README „Ordner“ |
| Änderungs-Checkliste, Prettier-Befehl, Bedienung | `09`, `04`, `05` | README (README verweist jetzt auf `docs/`, erledigt A-10) |
