# Fluenta – Inhaltsformat

Alle Lerninhalte liegen als einzelne Dateien in `content/<sprache>/` (Englisch: `content/en/`).
Jede Datei ruft genau einmal `Fluenta.pack({...})` auf. Welche Dateien geladen werden, steht in `content/<sprache>/manifest.js`. Der Lernpfad (Stufen, Einheiten) steht in `content/<sprache>/curriculum.js`.

## Neues Paket hinzufügen
1. Datei anlegen, z. B. `content/en/vocab-hobbys.js`. Immer eine **neue Datei** pro Paket. Bestehende Dateien nur für Korrekturen ändern.
2. Vor dem Schreiben prüfen, welche Wörter und Themen es schon gibt.
3. Dateinamen in `content/en/manifest.js` eintragen.
4. Neue Einheiten in `content/en/curriculum.js` einer Stufe zuordnen (sonst landen sie automatisch in der letzten Stufe ihres Niveaus).
5. Prüfen: `node tools/check-content.mjs` muss ohne Fehler durchlaufen. Neue IDs danach mit `node tools/check-content.mjs --update-ids` in `tools/ids-frozen.json` übernehmen und mit committen (Abschnitt „Feste IDs“).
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
- `set` + `title` optional: Daraus wird eine eigene Wortschatz-Einheit `v:a2-flughafen`. **Neue Wörter immer mit eigenem `set`** (neues Set oder ein vorhandenes eigenes Set), nie in eine Gruppe ohne `set`: Das verschiebt die Auto-Sets und damit Sterne (Abschnitt „Feste IDs“). Ohne `set` werden Wörter automatisch in Häppchen à ~15 pro Niveau und Rubrik aufgeteilt (`A2-reisen-1`, `A2-reisen-2` …). 12–20 Wörter pro Set sind ideal (max. 7 neue pro Lektionsrunde).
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
  items: [
    { id: "b1-beispiel:0", m: "She ___ here.", o: ["works", "work"], w: ["", "…"] },   // id Pflicht, eindeutig
    ...
  ]
}]
```
Themen-ids sind eindeutig. Die Position im Lernpfad bestimmt `curriculum.js`. 8–10 Aufgaben pro Thema, alle Aufgabentypen gemischt (für Bosse werden Schreibaufgaben bevorzugt).

### Aufgabentypen
| Typ | Felder | Hinweis |
|---|---|---|
| Alle | `id` (Pflicht, eindeutig, nie ändern, Abschnitt „Feste IDs“) | Steht als erstes Feld in der Zeile. |
| Lücke wählen | `m` (Satz mit `___`), `o` (Optionen, **erste richtig**), `w` (Erklärung je Option, `w[0]` = ""), `de` (Übersetzung, optional) | `w` hat genau so viele Einträge wie `o`. |
| Lücke tippen | `g` (Satz mit `___`, Hinweis in Klammern am Ende), `a` (akzeptierte Antworten), `tr` (typische Fehler) | `tr`: `[["regex", "Erklärung"], ...]`, Regex klein geschrieben, Satzzeichen werden vorher entfernt. |
| Satz bauen | `s` (Satz **ohne** Satzzeichen), `de`, `alt` (weitere gültige Reihenfolgen, optional) | |
| Fehler finden | `e` (Satz), `x` (Index des falschen Worts ab 0, Satzzeichen hängen am Wort), `f` (Ersatz für genau dieses Wort, darf mehrere Wörter haben, `"–"` = streichen), `why` | Korrigierten Satz immer gegenlesen. |
| Übersetzen | `t` (deutscher Satz), `a` (alle sinnvollen Übersetzungen), `tr` | Kurzformen (I'm/I am) werden automatisch gleich gewertet. |

### Dialoge
```js
dialogs: [
  { id: "d:dialogs-3:0", lv: "B1", rub: "reisen", c: "Officer: How long are you staying?",
    o: ["For ten days.", "Since ten days.", "Ten days long."],   // erste richtig
    w: ["", "since steht mit Zeitpunkt. Dauer: for.", "Unnatürlich."] }
]
```

### Lesetexte
```js
reads: [
  { id: "r-b1-4", lv: "B1", rub: "reisen", title: "Titel",
    text: `Kurzer Text (A1 ca. 60, C1 ca. 150 Wörter)`,
    q: [ { id: "r:r-b1-4:0", q: "Question in English?", o: ["richtig", "falsch", "falsch"], w: ["", "Erklärung", "Erklärung"] } ] }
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
- 6 Stufen pro Niveau, 5–12 Einheiten pro Stufe, gemischt aus Grammatik, Wortschatz und einer Lese-Einheit am Ende.
- Boss nach jeder Stufe und Endboss pro Niveau entstehen automatisch aus den Pflicht-Einheiten. Regeln für Bosse: `02-Didaktik.md`.
- Boss-Namen stehen in `js/session.js` (`BOSSN`, `ENDN`). Neue Stufen-IDs dort ergänzen, sonst heißt der Boss „Wächter B1.4“.

## Feste IDs (B-064, seit 2.4.7)
Fortschritt (Leitner-Stand, Fehlerheft, Sterne) hängt an IDs. Damit Inhaltsarbeit keinen Fortschritt verschiebt oder löscht, gilt:
- **Jede Grammatik-Aufgabe, jede Lesefrage und jeder Dialog hat eine eigene `id`**, eindeutig über alle Pakete einer Sprache. Ohne `id` oder bei doppelter `id` meldet `check-content` einen Fehler.
- **Eine vergebene `id` wird nie geändert und nie neu vergeben**, auch nicht beim Umsortieren, Einfügen oder Löschen. Position in der Datei spielt keine Rolle mehr.
- Schema für neue IDs (Empfehlung, damit sie lesbar bleiben): Grammatik `<thema>:<n>`, Lesefrage `r:<lesetext>:<n>`, Dialog `d:<paket>:<n>` – mit der nächsten freien Nummer, **nicht** der Position. Eine Aufgabe, die vorne eingefügt wird, bekommt also z. B. `b1-pp:10`.
- Ein Element pro Zeile, `id` als erstes Feld (so wurden die bestehenden IDs eingefügt, `tools/freeze-ids.mjs`, einmalig in 2.4.7).
- **Vokabel-ID** = `v:` + Slug des Englischen (`F.slug`, max. 60 Zeichen). Das Englisch einer vorhandenen Vokabel daher nicht ändern; Tippfehler im Englisch nur mit Eintrag „ausgemustert“ (unten).
- **Set-Zuordnung bleibt fest.** Neue Wörter bekommen ein eigenes `set` (siehe Vokabeln). Ein Wort darf nicht in ein anderes Set wandern.
- **Eingefrorene Liste:** `tools/ids-frozen.json` enthält je Sprache alle IDs (`items`: Aufgaben, Lesefragen, Dialoge; `vocab`: Vokabel-ID → Set) und `retired` (ausgemustert: ID → Grund). `check-content` meldet einen **Fehler**, wenn eine eingefrorene ID fehlt (außer sie steht unter `retired`) oder ein eingefrorenes Wort in einem anderen Set liegt. Neue IDs erscheinen als Hinweis, bis sie übernommen sind.
- **Neue IDs übernehmen:** `node tools/check-content.mjs --update-ids` (schreibt nur, wenn sonst keine Fehler gemeldet werden; ergänzt nur, ändert und löscht nichts).
- **Aufgabe/Wort bewusst entfernen:** ID unter `retired` mit Grund eintragen (von Hand). Eine Set-Zuordnung ändert man nur nach einer Entscheidung in `07` und von Hand in der Liste – Sterne des Sets wandern dann mit.
- Selbsttest der Prüfung: `node tools/check-content-selftest.mjs`.

## Qualitätsregeln
- Erklärungen auf Deutsch, kurz, konkret: **warum** falsch, **wie** richtig.
- Nur ein eindeutig richtiges Ergebnis pro Auswahlaufgabe.
- Natürliches, aktuelles Englisch (britisch als Standard, amerikanische Varianten im Hinweis).
- Neutral: keine realen Personen, keine Markennamen, keine persönlichen Bezüge (Wohnort, Arbeitgeber).

## Neue Sprache (z. B. Spanisch)
1. Ordner `content/es/` mit eigener `manifest.js`, `curriculum.js` und Paketen anlegen (gleiches Format; erste Spalte = Spanisch).
2. In `content/languages.js` die Zeile für Spanisch aktivieren: `{ code: "es", name: "Spanisch", native: "Español", speech: "es-ES", folder: "es" }`.
3. Beim Anlegen eines Profils erscheint dann die Sprachauswahl. Ein Profil = eine Sprache.

## Inhaltsstand Englisch (25.12.2026, 2.9.0)
2.396 Vokabeln (A1 742, A2 630, B1 398, B2 359, C1 267), 73 Grammatikthemen, 61 Lese- und Hörtexte. Jede Insel hat mindestens einen Lese- und einen Hörtext. Die richtige Antwort darf je Niveau in höchstens 40 % der Fälle klar die längste sein (B-118). In B1 und B2 hat jede Insel 7 oder 8, in C1 6 oder 7 Pflicht-Einheiten.

### Stand vor dem Ausbau (29.11.2026, 2.4.0)
59 Grammatikthemen mit 525 Aufgaben (davon 257 Auswahl-Lücken auch tippbar), 746 Vokabeln, 65 Dialoge, 15 Lesetexte mit 50 Fragen, 15 Stufen mit 129 Einheiten. Neu: `vocab-verwechslung.js` (Sets `b1-wortpaare`, `b1-falsefriends`, `b2-falsefriends`).
Inhaltliche Lücken: `08-Backlog.md`.

## Hörtexte und Story (seit 2.5.0)
- Hörtext = Eintrag in `reads` mit `listen: 1`. Kurze Sätze; bei Gesprächen beginnt jede Zeile mit `Name: `, höchstens drei Personen.
- Lernpfad: 6 Stufen je Niveau, jede braucht einen Eintrag in `story.js` (`island`, `boss`, `item`, `log`, `arrive`, `win`). `check-content` prüft das.
- Neue Wörter immer in Gruppen mit eigenem `set` und `title`, rund 20 je Gruppe.

## Weitere richtige Antworten (`accept.js`, seit 2.6.0)
- `alt`: englisches Wort wie im Wortschatz → weitere richtige Antworten, mit `|` getrennt. Bei jedem neuen Wort prüfen, ob es gängige Alternativen oder US-Wörter gibt. `check-content` meldet unbekannte Schlüssel.
- `us`: amerikanische → britische Schreibweise, gilt überall. `words`: häufige Wörter, die nie als Tippfehler gelten.
- Neue Insel: Wahrzeichen in `F.landmark`. Neuer Boss oder neue Figur: eigene Bilddatei in `grafik/fig` und Eintrag in `F.CAST` (`js/bilder.js`), Ablauf in `05`.

## Schreibaufträge (`writing.js`, seit 2.16.0)
Je Stufe ein Eintrag: `t` Auftrag, `n` Mindestwörter, `s` drei Satzanfänge, `c` drei Prüffragen, `m` Mustertext. Der Mustertext muss die Grammatik der Insel zeigen und darf keine Regel aus `F.textHints` auslösen; `check-content` prüft beides, soweit es geht. Kampfart je Stufe: `fight` in `curriculum.js` (`talk`, `hear`, `write`, `fix`, `mix`).
