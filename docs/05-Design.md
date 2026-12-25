# 05 – Design

Stand: 25.12.2026, Entscheidungen E-057 und E-061. Umsetzung: `css/look.css` (Oberfläche), `css/world.css` (Karte, Kulissen, Kampf), `js/art.js` (Zeichenkasten, Logo), `js/figures.js` (Figuren), `js/scenes.js` (große Szenenbilder), `js/chart.js` (Welt, Symbole), Farben in `css/app.css` (`:root`).

## Leitidee: ein Comic-Abenteuerspiel für Erwachsene
Jeder Bildschirm sieht aus wie ein Spiel, das zur Story gehört: rund, dick, bunt, mit Bewegung. **Verspielt, aber nicht kindlich:** erwachsene Figuren (Kopf höchstens ein Viertel der Körperhöhe, schmale Augen, Falten, Bärte), trockener Humor, Stimmung je Akt, kein überschwängliches Lob, keine Babysprache.
- **Kontur:** alles hat eine dunkelbraune Linie (#3b1f14, `--k`), 2,5 bis 4 px. Licht von links oben, Schatten leicht violett, dicke Kante unten (`F.land`, `vol()`).
- **Material sagt, was es ist:** Meer = Hintergrund, Pergament = lesen, Holz = Leisten und Schilder, Grün = weiter, Rot = Kampf oder Schließen, Gelb = ausgewählt oder jetzt dran.
- **Knöpfe geben nach:** Kante unten in dunklerer Farbe, beim Drücken rutscht der Knopf nach unten.
- **Lektion hat eine Bühne:** oben steht die eigene Figur auf der Insel der Einheit, im Dialog der Gesprächspartner, im Kampf der Boss. Richtig: Sprung und Sternplatzer mit XP. Falsch: kurz ducken, „Daneben“. Die Aufgabe darunter bleibt ruhig.
- **Geschichte ab dem ersten Bildschirm:** Tomás führt durch die Einrichtung.
- **Akte** (`body[data-act]`, `F.setAct`): A1 sonniges Türkis, A2 sattes Grün, B1 stürmisches Schieferblau mit Regen, B2 goldener Abend, C1 violette Nacht.
- **Logo:** Boot, dessen Segel eine Sprechblase ist. Schriftzug aus eigenen Strichen (`F.logo`), damit er auf jedem Gerät gleich aussieht. App-Symbol: `img/icon.svg` und die beiden PNG daraus.

## Regeln
- Alles selbst gezeichneter SVG-Code. Keine Bilddateien, keine fremden Vorlagen, keine externen Schriften.
- Schrift: runde Systemschriften (`--f`), 800 bis 900 für Titel und Knöpfe. Kleinste Größe 12 px (Reiter, Level), sonst 13 px und mehr. Weiße Schrift auf Farbe immer mit dunkler Kontur (`-webkit-text-stroke` mit `paint-order`).
- Ecken 12 bis 28 px. Keine SVG-Filter und keine großen Weichzeichner (ruckelt auf älteren iPhones).
- Neue Figur: Eintrag in `F.CAST` (`js/figures.js`). Statur (`b`), Zug um den Mund (`look`), Kiefer (`jaw`), Nase (`nose`), Stand (`legs`) und Arme (`armL`, `armR`) so setzen, dass keine Figur wie die andere aussieht. Gegenstände bekommen in `GRIP` eine Haltung, damit nichts schwebt.
- Figuren haben Gelenke: neue Haltungen in `ARM_L`, `ARM_R`, `LEGS` ergänzen, nicht einzelne Figuren nachzeichnen.
- Neues Szenenbild: ein Blickfang, drei Ebenen, eine Lichtquelle im Bild, flache Farbbänder statt Verläufe. Es muss genau diesen Moment zeigen. Vor dem Einbau groß und als Vorschau ansehen.
- Neue Insel: `SHAPE` und `LM`. Neues Symbol: `SYM`.
- Bewegung kurz und nur als Antwort oder leise im Hintergrund; bei „Bewegung reduzieren“ ist alles aus.
- Texte: konkret und kurz, keine Werbesprache, keine Ausrufezeichen-Ketten.
- Nichts darf breiter sein als das Gerät (B-106). Sichtprüfung immer mit Handy-Emulation, auch bei 390 × 664, 360 × 640 und 375 × 553: Alle Antworten müssen ohne Scrollen passen (B-113).
- Mobil zuerst, am PC Seitenleiste links.

## Bedienung & Barrierefreiheit (seit 2.4, 29.11.2026)
- Tastatur: Enter = prüfen/weiter, 1–4 = Auswahl, **Esc** schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X).
- Dialoge (Sheets) und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und beim Schließen zurück. Rückmeldung in der Lektion per `aria-live`.
- Hover-Effekte nur bei Maus (`@media (hover: hover) and (pointer: fine)`).
- Touch (Mobil-Regel 5, `04` §11): Touch-Ziele mindestens ca. 44 px, Safe-Area über `env(safe-area-inset-*)` (Ist: vorhanden), kein festes `100vh`, Eingabefelder mindestens 16 px Schrift (Ist: erfüllt). Seit 2.4.6 (B-086): `.link`, `.chip`, `.dchip` mindestens 44 px hoch; kleine Symbol-Knöpfe (`button.pill`, `.avbtn`, `.say`) behalten ihre Optik und haben eine unsichtbare Trefferfläche von mindestens 44 × 44 px (`::after`). Neue Bedienelemente: mindestens 44 px oder dieselbe Technik; geprüft im Rauchtest (Pfad B-086).
