# 05 – Design

Stand: 27.12.2026, Entscheidung E-063 (vorher E-057, E-061). Umsetzung: `css/look.css` (Oberfläche), `css/world.css` (Karte, Kulissen, Kampf), `js/bilder.js` (Figuren und fertige Grafiken), `grafik/` (Bilddateien), `js/world.js` (Karte), `js/scenes.js` (große Szenenbilder), `js/chart.js` und `js/art.js` (Symbole, Logo), Farben in `css/app.css` (`:root`).

## Leitidee: ein Schatzsucher-Spiel für Erwachsene
Jeder Bildschirm sieht aus wie ein Spiel, das zur Story gehört: rund, dick, bunt, mit Bewegung. **Verspielt, aber nicht kindlich:** erwachsene Figuren (Kopf höchstens ein Viertel der Körperhöhe, schmale Augen, Falten, Bärte), trockener Humor, Stimmung je Akt, kein überschwängliches Lob, keine Babysprache.
- **Plastisch statt umrandet:** Figuren, Inseln und Dinge sind selbst modelliert und als flache Spielgrafik mit Licht- und Schattenstufen gerechnet. Kontur nur dünn und in der dunkleren Eigenfarbe, keine schwarzbraunen Ränder. Flächen der Oberfläche haben eine feine Kante (`--rim`) und unten eine dickere (`--edge`).
- **Karte:** Super-Mario-Prinzip: von Station zu Station über Pirateninseln und über das Meer. Je Insel zwei bis drei Lektionen, dazwischen Wasser und Platz. Jeder Akt hat eigenes Land, eigene Pflanzen und eigene Meeresfarbe.
- **Jeder Boss ist eine Figur** mit eigener Statur, Haltung, Kopfbedeckung und eigenem Gegenstand. Endbosse sind deutlich größer. Kommende Bosse stehen als Schattenriss im Nebel.
- **Spielfläche ist bunt, Lernfläche ist ruhig:** Spiel-Look auf Karte, in Szenen und Kämpfen. Aufgaben stehen auf heller Fläche mit einem kräftigen Knopf.
- **Farbe sagt, was es ist:** Meer = Hintergrund, helles Pergament = lesen, Orange = weiter, Rot = Kampf, Gelb = ausgewählt oder jetzt dran, Grün = richtig oder geschafft.
- **Knöpfe geben nach:** Kante unten in dunklerer Farbe, beim Drücken rutscht der Knopf nach unten.
- **Lektion hat eine Bühne:** oben steht die eigene Figur auf der Insel der Einheit, im Dialog der Gesprächspartner, im Kampf der Boss. Richtig: Sprung und Sternplatzer mit XP. Falsch: kurz ducken, „Daneben“. Die Aufgabe darunter bleibt ruhig.
- **Geschichte ab dem ersten Bildschirm:** Tomás führt durch die Einrichtung.
- **Akte** (`body[data-act]`, `F.setAct`): A1 sonniges Türkis, A2 sattes Grün, B1 stürmisches Schieferblau mit Regen, B2 goldener Abend, C1 violette Nacht.
- **Logo:** Boot, dessen Segel eine Sprechblase ist, daneben der Name in der Titelschrift (`F.logo`). App-Symbol: Schatzsucher mit goldenem F am Hut (`img/icon-192.png`, `img/icon-512.png`), Quelle in `quelle-6/` (`icon2d.py`, `icon2.mjs`).
- **Menü:** fünf Bereiche: Start (Übersicht), Karte, Üben, Logbuch, Liga. Profil über das eigene Gesicht oben links. Roter Punkt am Logbuch, solange eine neue Seite ungelesen ist.

## Regeln
- Alles selbst gemacht: keine fremden Vorlagen oder Modelle, kein Bildgenerator. Grafiken sind WebP-Dateien in `grafik/`, Szenen, Symbole und Logo SVG-Code. Nichts wird von fremden Servern geladen.
- Schriften liegen in `fonts/` (freie Lizenz OFL, Lizenztexte dabei): Fraunces 700 für Titel und Namen, Figtree 400 und 600 für alles andere. Karte und Menü nichts unter 14 px. Keine Schriftkonturen; Weiß auf Bild bekommt eine dunkle Fläche oder einen Verlauf dahinter.
- Ecken 12 bis 28 px. Keine SVG-Filter und keine großen Weichzeichner (ruckelt auf älteren iPhones).
- Neue Figur: Baukasten in `/mnt/project-files/neuer-look/quelle-6/` (`besetzung.py`: Körperbau, Haltung, Kopfdrehung, Kleidung, Gegenstand), dann `bau.sh`: schreibt `grafik/fig/<Kürzel>.webp`, die Tabelle `FIG` in `js/bilder.js` und `grafik/liste.js`. Immer alle Figuren nebeneinander und als Schattenriss vergleichen.
- Die Spielfigur ist aus Schichten gesetzt (Körper, Augen, Bart, Haare, Brille, Hut), damit jede Kombination ohne eigene Datei geht (`F.hero`).
- Neues Szenenbild: ein Blickfang, drei Ebenen, eine Lichtquelle im Bild, flache Farbbänder statt Verläufe. Es muss genau diesen Moment zeigen. Vor dem Einbau groß und als Vorschau ansehen.
- Neue Insel: Land je Akt in `grafik/welt/`, Wahrzeichen in `F.landmark` (`js/bilder.js`). Neues Symbol: `SYM`.
- Bewegung kurz und nur als Antwort oder leise im Hintergrund; bei „Bewegung reduzieren“ ist alles aus.
- Texte: konkret und kurz, keine Werbesprache, keine Ausrufezeichen-Ketten.
- Nichts darf breiter sein als das Gerät (B-106). Sichtprüfung immer mit Handy-Emulation, auch bei 390 × 664, 360 × 640 und 375 × 553: Alle Antworten müssen ohne Scrollen passen (B-113).
- Mobil zuerst, am PC Seitenleiste links.

## Bedienung & Barrierefreiheit (seit 2.4, 29.11.2026)
- Tastatur: Enter = prüfen/weiter, 1–4 = Auswahl, **Esc** schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X).
- Dialoge (Sheets) und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und beim Schließen zurück. Rückmeldung in der Lektion per `aria-live`.
- Hover-Effekte nur bei Maus (`@media (hover: hover) and (pointer: fine)`).
- Touch (Mobil-Regel 5, `04` §11): Touch-Ziele mindestens ca. 44 px, Safe-Area über `env(safe-area-inset-*)` (Ist: vorhanden), kein festes `100vh`, Eingabefelder mindestens 16 px Schrift (Ist: erfüllt). Seit 2.4.6 (B-086): `.link`, `.chip`, `.dchip` mindestens 44 px hoch; kleine Symbol-Knöpfe (`button.pill`, `.avbtn`, `.say`) behalten ihre Optik und haben eine unsichtbare Trefferfläche von mindestens 44 × 44 px (`::after`). Neue Bedienelemente: mindestens 44 px oder dieselbe Technik; geprüft im Rauchtest (Pfad B-086).
