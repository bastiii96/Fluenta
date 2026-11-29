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
- `main` ist immer lauffähig.
- Jede Änderung auf eigenem Branch (`docs/…`, `fix/B-0xx`, `refactor/n`, später `feature/…`).
- Merge auf `main` nur bei grünem `check-content` und `smoke`.
- Jede Version bekommt einen Tag. Rückweg zum Ausgangsstand: `git checkout v2.4.0`.
