# 11 – Story: Das Logbuch der Marlen

Stand: 22.12.2026 (2.5.0). Texte: `content/en/story.js`. Grundsatz (E-038): Fluenta ist eine Sprachlern-App, die Story ist Rahmen. Sie bestimmt nie den Wortschatz, prüft nichts ab und lässt sich überall überspringen.

## Worum es geht
Die Spielfigur erbt ein Boot und das lückenhafte Logbuch der Forscherin **Marlen Voss**, die vor zwölf Jahren verschwand. **Tomás**, alter Lotse, versteht kein Englisch und braucht Hilfe. Die Inselbewohner geben Marlens Seiten nur jemandem, der sie wirklich versteht. Ab A2 begleitet **Bo**, Funkerin, die Reise auf Englisch. Gegenspieler ist die Firma **Greywater** von **Victoria Crane**, Marlens früherer Freundin, die auf der verschollenen Insel Gold vermutet.
Auflösung: Marlen lebt. Sie hat ihren Tod vorgetäuscht, um ein Archiv der Stimmen zu schützen. Der Schatz ist die Sprache selbst.

## Akte
| Niveau | Akt | Ton | Endboss |
|---|---|---|---|
| A1 | Heimathafen | Szenen deutsch | Basil, Hafenmeister |
| A2 | Die nahen Inseln | einfache englische Sätze mit Übersetzung | Mrs. Sterling, Greywater |
| B1 | Offenes Meer | Englisch mit Übersetzung | Captain Marlowe |
| B2 | Die Handelsinseln | Englisch mit Übersetzung | Professor Whitlock |
| C1 | Die verschollene Insel | anspruchsvolles Englisch mit Übersetzung | Victoria Crane |

## Regeln
- Ankunft ein bis zwei Karten, Sieg eine Karte, je Insel zwei Logbuchseiten auf dem Niveau der Stufe und ein Fundstück.
- Wer höher einsteigt, bekommt Prolog und Akt-Einstieg; frühere Inseln gelten als befahren.
- Keine Gewalt, keine Altersgrenze unter 16 nötig, neutrale Anrede der Spielfigur (kein Geschlecht).
- Beim Sieg über den Endboss des Zielniveaus kommt eine eigene Zielszene.

## Ton und Figuren (seit 2.7.0, E-057)
- Für Erwachsene: trockener Humor, knappe Sätze, keine Babysprache, kein übertriebenes Lob.
- Aussehen aller Figuren in `F.CAST` (`js/art.js`). Tomás (Seemannsmütze, weißer Bart, Stock) führt durch die Einrichtung. Jeder Boss hat eigene Kleidung und einen Gegenstand, der zu seiner Insel passt.

## Szenen in 3D (E-061)
- Überfahrt: Das eigene Schiff (Farbe und Größe wie im Spielstand) läuft die Insel an, danach spricht die Figur an Land. Schatzfund: Truhe ruckt, springt auf, das Fundstück steigt auf. Endboss: Er verneigt sich, am Steg liegt das nächste Schiff.
- Neue Figur in `F.CAST`, neuer Ort oder neues Fundstück: 3D-Fassung in `people3d.js` bzw. `world3d.js` (`PLACES`, `ITEMS`) ergänzen. Fehlt der Ort, läuft die Szene in 2D.
