# Fluenta – Inhaltsformat

Alle Lerninhalte liegen als einzelne Dateien in `content/<sprache>/` (Englisch: `content/en/`).
Jede Datei ruft genau einmal `Fluenta.pack({...})` auf. Welche Dateien geladen werden, steht in `content/<sprache>/manifest.js`. Der Lernpfad (Stufen, Einheiten) steht in `content/<sprache>/curriculum.js`.

Neue Inhaltspakete erst nach Aufräum-Schritt 9 (Feature-Sperre, `CLAUDE.md`).

## Neues Paket hinzufügen
1. Datei anlegen, z. B. `content/en/vocab-hobbys.js`. Immer eine **neue Datei** pro Paket. Bestehende Dateien nur für Korrekturen ändern.
2. Vor dem Schreiben prüfen, welche Wörter und Themen es schon gibt.
3. Dateinamen in `content/en/manifest.js` eintragen.
4. Neue Einheiten in `content/en/curriculum.js` einer Stufe zuordnen (sonst landen sie automatisch in der letzten Stufe ihres Niveaus).
5. Prüfen: `node tools/check-content.mjs` muss ohne Fehler durchlaufen.
6. Liefern: fertige Datei plus Zeile für `manifest.js` und ggf. `curriculum.js`.
7. Abschluss wie jede Änderung über Git: eigener Branch, `js/version.js` hochzählen, beide Prüfungen grün, Merge auf `main`, Tag (Ablauf: `09-Testplan.md`, „Abschluss einer Änderung“).

Alternativ ohne Ordner: in der App unter **Profil → Daten → Paket importieren** die Datei wählen. Diese Pakete gelten dann nur auf diesem Gerät.

## Grundgerüst
```js
Fluenta.pack({
  id: "eindeutige-id",          // Pflicht, nie doppelt
  title: "Anzeigename",
  topics:  [ ...Grammatikthemen... ],
  vocab:   [ ...Wortgruppen... ],
  dialogs: [ ...Dialoge... ],
  reads:   [ ...Lesetexte... ]
});
```
Alle Bereiche sind optional.

## Niveaus und Rubriken
- `lv`: `A1`, `A2`, `B1`, `B2`, `C1`
- `rub` (Rubrik): `alltag`, `essen`, `reisen`, `smalltalk`, `business`, `technik`, `ingenieur`, `gesundheit`, `pruefung`
- Pflicht im Lernpfad: alltag, essen, reisen, smalltalk, gesundheit. `business`, `technik`, `ingenieur` sind Extras (nur sichtbar, wenn die Rubrik gewählt ist; zählen nicht für den Boss). `pruefung` ist weder Pflicht noch Extra: Sie erzeugt keine Einheit, sondern verschiebt nur die Aufgabenauswahl zu mehr Grammatik und Fehlersuche (`03`, F-027; Entscheidung offen, B-016).

## Vokabeln
```js
vocab: [
  { lv: "A2", rub: "reisen", set: "a2-flughafen", title: "Am Flughafen", words: [
    // [Zielsprache, Deutsch, Beispielsatz, Hinweis (optional)]
    ["luggage", "Gepäck", "My luggage is still at the airport.", "luggage ist unzählbar: two pieces of luggage."],
    ["to arrive", "ankommen", "We arrived in Rome at midnight."]
  ]}
]
```
- `set` + `title` optional: Daraus wird eine eigene Wortschatz-Einheit `v:a2-flughafen`. Ohne `set` werden Wörter automatisch in Häppchen à ~15 pro Niveau und Rubrik aufgeteilt (`A2-reisen-1`, `A2-reisen-2` …). 12–20 Wörter pro Set sind ideal (max. 7 neue pro Lektionsrunde).
- Verben mit `to` davor, Wendungen als ganzer Satz mit Satzzeichen.
- Beispielsatz kurz (max. ca. 12 Wörter), endet mit `.` `?` oder `!`, und enthält das Wort.
- Hinweis = typischer Fehler deutscher Lerner (falscher Freund, Präposition, unzählbar …). Wird als „Aha!“ gezeigt.
- Vokabel-`note`: Verwechslungspartner auf Englisch nennen („Sensibel = sensitive“). Daraus entstehen die schweren Ablenker. Gleiche deutsche Bedeutung bei verschiedenen Wörtern nur, wenn sie wirklich austauschbar sind, sonst per Klammerzusatz unterscheiden.
- Gleiches Wort in mehreren Dateien wird zusammengeführt (Rubriken addieren sich). Niveau und Beispielsatz kommen aus der zuerst geladenen Datei; ein `set` aus einer späteren Datei wird übernommen, wenn das Wort noch keins hat.
- Doppelte Wörter: Steht ein Wort schon in einer früher geladenen Datei, gilt deren Bedeutung, die spätere wird ignoriert. `node tools/check-content.mjs` listet solche Fälle (aktueller Stand: `09-Testplan.md`, bekannte Hinweise).

## Grammatikthemen
```js
topics: [{
  id: "b1-beispiel", lv: "B1", title: "Titel",
  tip: "Ein-Satz-Merkregel (Aha!-Box)",
  rule: `Erklärtext. Zeilen mit
+ richtiges Beispiel
- falsches Beispiel
! Merke-Tipp`,
  items: [ ...Aufgaben... ]
}]
```
Themen-ids sind eindeutig. Die Position im Lernpfad bestimmt `curriculum.js`. 8–10 Aufgaben pro Thema, alle Aufgabentypen gemischt (für Bosse werden Schreibaufgaben bevorzugt).

### Aufgabentypen
| Typ | Felder | Hinweis |
|---|---|---|
| Lücke wählen | `m` (Satz mit `___`), `o` (Optionen, **erste richtig**), `w` (Erklärung je Option, `w[0]` = ""), `de` (Übersetzung, optional) | `w` hat genau so viele Einträge wie `o`. |
| Lücke tippen | `g` (Satz mit `___`, Hinweis in Klammern am Ende), `a` (akzeptierte Antworten), `tr` (typische Fehler) | `tr`: `[["regex", "Erklärung"], ...]`, Regex klein geschrieben, Satzzeichen werden vorher entfernt. |
| Satz bauen | `s` (Satz **ohne** Satzzeichen), `de`, `alt` (weitere gültige Reihenfolgen, optional) | |
| Fehler finden | `e` (Satz), `x` (Index des falschen Worts ab 0, Satzzeichen hängen am Wort), `f` (Ersatz für genau dieses Wort, darf mehrere Wörter haben, `"–"` = streichen), `why` | Korrigierten Satz immer gegenlesen. |
| Übersetzen | `t` (deutscher Satz), `a` (alle sinnvollen Übersetzungen), `tr` | Kurzformen (I'm/I am) werden automatisch gleich gewertet. |

### Dialoge
```js
dialogs: [
  { lv: "B1", rub: "reisen", c: "Officer: How long are you staying?",
    o: ["For ten days.", "Since ten days.", "Ten days long."],   // erste richtig
    w: ["", "since steht mit Zeitpunkt. Dauer: for.", "Unnatürlich."] }
]
```

### Lesetexte
```js
reads: [
  { id: "r-b1-4", lv: "B1", rub: "reisen", title: "Titel",
    text: `Kurzer Text (A1 ca. 60, C1 ca. 150 Wörter)`,
    q: [ { q: "Question in English?", o: ["richtig", "falsch", "falsch"], w: ["", "Erklärung", "Erklärung"] } ] }
]
```
Im Lernpfad als Einheit `r:r-b1-4`: erst die Fragen zum Text, dann passende Dialoge des Niveaus.

## Lernpfad (`curriculum.js`)
```js
Fluenta.curriculum([
  { id: "B1.1", lv: "B1", title: "Erfahrungen und Bedingungen",
    can: "Ich kann ... (Kann-Ziel der Stufe)",
    units: ["g:b1-pp", "v:B1-alltag-1", "r:r-b1-1"],   // Pflicht, Reihenfolge = Freischaltung
    extra: ["v:ing-b1"] }                               // nur bei gewählter Rubrik
]);
```
- 3 Stufen pro Niveau, 5–10 Einheiten pro Stufe, gemischt aus Grammatik, Wortschatz und einer Lese-Einheit am Ende.
- Boss nach jeder Stufe und Endboss pro Niveau entstehen automatisch aus den Pflicht-Einheiten. Regeln für Bosse: `02-Didaktik.md`.
- Boss-Namen stehen in `js/session.js` (`BOSSN`, `ENDN`). Neue Stufen-IDs dort ergänzen, sonst heißt der Boss „Wächter B1.4“.

## Qualitätsregeln
- Erklärungen auf Deutsch, kurz, konkret: **warum** falsch, **wie** richtig.
- Nur ein eindeutig richtiges Ergebnis pro Auswahlaufgabe.
- Natürliches, aktuelles Englisch (britisch als Standard, amerikanische Varianten im Hinweis).
- Neutral: keine realen Personen, keine Markennamen, keine persönlichen Bezüge (Wohnort, Arbeitgeber).

## Neue Sprache (z. B. Spanisch)
1. Ordner `content/es/` mit eigener `manifest.js`, `curriculum.js` und Paketen anlegen (gleiches Format; erste Spalte = Spanisch).
2. In `content/languages.js` die Zeile für Spanisch aktivieren: `{ code: "es", name: "Spanisch", native: "Español", speech: "es-ES", folder: "es" }`.
3. Beim Anlegen eines Profils erscheint dann die Sprachauswahl. Ein Profil = eine Sprache.

## Inhaltsstand Englisch (29.11.2026, 2.4.0)
59 Grammatikthemen mit 525 Aufgaben (davon 257 Auswahl-Lücken auch tippbar), 746 Vokabeln, 65 Dialoge, 15 Lesetexte mit 50 Fragen, 15 Stufen mit 129 Einheiten. Neu: `vocab-verwechslung.js` (Sets `b1-wortpaare`, `b1-falsefriends`, `b2-falsefriends`).
Inhaltliche Lücken: `08-Backlog.md`.
