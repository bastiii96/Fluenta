# 11 – Story: Das Logbuch der Marlen

Stand: 25.12.2026 (E-061). Texte: `content/en/story.js`. Grundsatz (E-038): Fluenta ist eine Sprachlern-App, die Story ist Rahmen. Sie bestimmt nie den Wortschatz, prüft nichts ab und lässt sich überall überspringen.

## Worum es geht
Die Spielfigur erbt ein Boot und das lückenhafte Logbuch der Forscherin **Marlen Voss**, die vor zwölf Jahren verschwand. **Tomás**, alter Lotse, versteht kein Englisch und braucht Hilfe. Die Inselbewohner geben Marlens Seiten nur jemandem, der sie wirklich versteht. Ab A2 begleitet **Bo**, Funkerin, die Reise auf Englisch. Gegenspieler ist die Firma **Greywater** von **Victoria Crane**, Marlens früherer Freundin, die auf der verschollenen Insel Gold vermutet.
Auflösung: Marlen lebt. Sie hat ihr Boot selbst versenkt, um ein Archiv der Stimmen zu schützen. Der Schatz ist die Sprache selbst.

## Der Bogen um Marlen und Victoria
Jede Insel beantwortet eine Frage und öffnet eine neue. Die zweite Geschichte läuft unter der ersten und dreht das Bild von Victoria:
1. **A1:** Ein graues Schiff kauft alte Karten und folgte Marlen schon am ersten Tag. Im Westen brennt ein Licht, wo keine Insel ist.
2. **A2:** V.C. auf dem Fernglas ist Victoria, Marlens Freundin. Ein altes Foto zeigt beide lachend in einem Boot.
3. **B1:** In der Nacht des Verschwindens gab es keinen Sturm. Das Wrack wurde von innen versenkt und vorher geputzt. Crane bezahlt Marlowe seit zwölf Jahren, nicht um Gold zu finden, sondern Marlen.
4. **B2:** Crane zahlt jährlich an Adas Leuchtturm („Just in case.“) und hat den falschen Nachruf selbst bezahlt.
5. **C1:** Der Nachruf war ein Gefallen: Wen alle für tot halten, den jagt niemand. Die Lampe im letzten Leuchtturm kam von Victoria. „Gold“ war die Ausrede vor den Geldgebern.
6. **Epilog:** Tomás spricht Englisch, die Inseln schicken Grüße, die Spielfigur schreibt die letzte Seite.

## Akte
| Niveau | Akt | Ton | Endboss |
|---|---|---|---|
| A1 | Heimathafen | Szenen deutsch | Basil, Hafenmeister |
| A2 | Die nahen Inseln | einfache englische Sätze mit Übersetzung | Mrs. Sterling, Greywater |
| B1 | Offenes Meer | Englisch mit Übersetzung | Captain Marlowe |
| B2 | Die Handelsinseln | Englisch mit Übersetzung | Professor Whitlock |
| C1 | Die verschollene Insel | anspruchsvolles Englisch mit Übersetzung | Victoria Crane |

## Regeln
- Ankunft ein bis zwei Karten, Zwischenszene ab halber Stufe (Insulaner, Antwortauswahl, Reaktion, offene Frage), Sieg ein bis zwei Karten, je Insel zwei Logbuchseiten auf dem Niveau der Stufe und ein Fundstück.
- Wer höher einsteigt, bekommt Prolog und Akt-Einstieg; frühere Inseln gelten als befahren.
- Keine Gewalt, keine Altersgrenze unter 16 nötig, neutrale Anrede der Spielfigur (kein Geschlecht).
- Beim Sieg über den Endboss des Zielniveaus kommt eine eigene Zielszene.

## Ton und Figuren (seit 2.7.0, E-057)
- Für Erwachsene: trockener Humor, knappe Sätze, keine Babysprache, kein übertriebenes Lob.
- Aussehen aller Figuren in `F.CAST` (`js/art.js`). Tomás (Seemannsmütze, weißer Bart, Stock) führt durch die Einrichtung. Jeder Boss hat eigene Kleidung und einen Gegenstand, der zu seiner Insel passt.
- Jede Figur ist am Satz erkennbar: Hank knapp, Molly herzlich und spitz, Boris übellaunig, Iris Behördenton, Desmond in Schlagzeilen, Maximilian auf der Suche nach dem Wort. Neue Sätze daran messen.

## Technik (E-061)
- `mid`: Zwischenszene. Eine Karte mit viertem Feld ist eine Antwortauswahl: `[Englisch, Deutsch, Reaktion, Deutsch]`. Beide Antworten sind richtig, nichts wird gewertet. Die Wahl steht in `S.story.pick[Stufe]`; `{A1.2|tea|coffee}` greift später darauf zurück.
- `say`: Satz des Bosses bei halber Kraft, beim letzten Treffer (je höchstens etwa 40 Zeichen) und zur Begrüßung in der Revanche.
- `pictures`: großes Bild je Szene und Karte aus `js/scenes.js`, sonst die Insel als Kulisse.
- `recap`: ein Satz je geschafftem Akt im Logbuch. Dort lassen sich alle gesehenen Szenen nachlesen.
- Die letzte Seite (`S.story.page`, höchstens 600 Zeichen) wird nur als Text angezeigt.

## Szenen in 3D (E-062)
- Überfahrt: Das eigene Schiff (Farbe und Größe wie im Spielstand) läuft die Insel an, danach spricht die Figur an Land. Schatzfund: Truhe ruckt, springt auf, das Fundstück steigt auf. Endboss: Er verneigt sich, am Steg liegt das nächste Schiff.
- Neue Figur in `F.CAST`, neuer Ort oder neues Fundstück: 3D-Fassung in `people3d.js` bzw. `world3d.js` (`PLACES`, `ITEMS`) ergänzen. Fehlt der Ort, läuft die Szene in 2D.
