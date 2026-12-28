# Changelog

Format: pro Version neu, geändert, behoben. Einträge 2.0–2.4 nachträglich aus der alten Arbeitsanweisung zusammengestellt, nur aus vorhandenen Angaben. Ob ein Punkt neu oder geändert war, ist dort meist nicht unterschieden; Behebungen sind für diese Versionen nicht dokumentiert. Zuordnungsfragen: `docs/00-Ausgangslage.md`, D-16 und D-17.

## [Unveröffentlicht]

## [2.19.0] – 28.12.2026
### Neu
- **Lernplan** (F-095, E-068): Lerntage und Uhrzeit wählen. Fluenta erstellt daraus einen wöchentlichen Termin für den Handykalender, der dann erinnert. Zu finden auf der Startseite nach dem ersten Lerntag, unter „Dein Kurs“ und im Profil.
- **Wochenrückblick:** Zum Wochenwechsel zeigt die Startseite, was die letzte Woche gebracht hat: Lerntage, Minuten, neu sichere Wörter, behobene Fehler, Vergleich mit dem Plan. Die Liga steht in einer Zeile darunter.
### Geändert
- Die Meldung „Wochenabschluss“ der Liga geht im Rückblick auf.
- Sicherung und Kalenderdatei gehen auf dem Handy über „Teilen“, wenn möglich. In der iPhone-App vom Home-Bildschirm gibt es keinen Download mehr, weil der die App blockieren kann.
### Technik
- Neue Datei `js/plan.js`, neue Felder `plan` und `fixes` im Spielstand (Fingerabdruck deshalb neu gesetzt, Lernverhalten unverändert). Neuer Testpfad „Lernplan“. Kalenderdatei auf echten Handys noch nicht geprüft.

## [2.18.0] – 27.12.2026
### Neu
- **Belohnungen für Lerntage** (F-094): Die erste Runde des Tages zeigt Serie und Woche und bringt Kristalle. Proviantkiste bei 5 Lerntagen in der Woche. Meilensteine bei 3, 7, 14, 30, 60 und 100 Tagen in Folge mit drei neuen Hüten und Rahmen ums Gesicht, die auch in der Liga zu sehen sind.
- **Rückweg nach einer Pause:** Nach drei Lerntagen am Stück zählt die alte Serie wieder mit.
- **Kalender „Dein Kurs“:** Lerntage je Monat, Tagesziel, Minuten, geschützte Tage, Lerntage gesamt, sichere Wörter je Woche.
- **294 Wörter für A2 und B1** (`vocab-a2b1-3.js`), vor allem häufige Alltagswörter, die gefehlt haben (everything, ago, to seem, unfortunately …). Bis B1 jetzt 2.220 Wörter.
### Geändert
- Lernpfad A2 und B1: neue häufige Wörter ersetzen seltenere als Pflicht, diese sind jetzt Extras (z. B. Küste, Aussehen, Tierwelt). Der Weg zu den Bossen bleibt so lang wie vorher.
- Shop: Rahmen statt Doppel-XP (E-067). Meldungen zum Serienschutz stehen im Block zum Lerntag statt in einem eigenen Fenster.
### Tests
- Rauchtest „Belohnungen“. Fingerabdruck neu gesetzt: neue Wörter im Lernpfad, Kristalle für Lerntage, neue Felder `rew`, `own`, `track`.

## [2.17.0] – 27.12.2026
### Neu
- **Übersicht als erste Seite** (F-093): heutige Aufgabe als großer Knopf, Woche mit Serie und Tagesziel, Weg zum nächsten Boss mit dem Ziel der Insel, Tagesaufgaben, Lernstand, Logbuch und Liga. Wer neu ist, sieht nur Startknopf, erstes Ziel und Geschichte.
### Geändert
- Menü: Start, Karte, Üben, Logbuch, Liga. Das Profil öffnet sich über das eigene Gesicht oben links, „Profil wechseln“ steht dort unter Einstellungen.
- Die App beginnt beim Öffnen immer auf der Übersicht. Wochenabschluss und Wortschatz-Lücken stehen jetzt dort statt auf der Karte. Auch an einem neuen Tag geht es wieder auf der Übersicht los.
### Tests
- Rauchtest „Übersicht“, „B-115 Startleiste“ prüft Übersicht und Karte in allen Zuständen. Lernverhalten unverändert.
- „B-115 Startleiste“ wechselt die Adresse nicht mehr hunderte Male. Chrome sperrte danach kurz jeden Adresswechsel, dadurch war „B-053 Einladung“ zufällig rot. Kein Fehler in der App.

## [2.16.0] – 27.12.2026
### Neu
- **Fünf Kampfarten** (E-065): Gespräch, Gutes Ohr, Klare Worte, Scharfer Blick, Alles auf einmal. Jeder Boss prüft weiter alle Einheiten seiner Insel mit 80 %, aber mit anderen Aufgaben, passend zur Figur. Ohne Ton geht jede Kampfart auch.
- **Revanche mit neuen Fragen:** gleiches Thema, anderer Satz; gleiches Wort, andere Aufgabe. Auswendig gelernte Lösungen helfen nicht mehr.
- **Frei schreiben** (F-092): 30 Schreibaufträge (`writing.js`), einer je Insel, nach dem Lesen und unter „Üben“. Danach typische Fehler, Checkliste und Mustertext. Eigene Texte bleiben gespeichert.
- Ergebnisbildschirm zeigt den Weg bis zum nächsten Boss, sichere Wörter der Insel und ob du besser warst als beim letzten Mal. Diktat mit „Kann gerade nicht hören“.
### Behoben
- Im Bosskampf auf sehr kleinen Handys (375 × 553) sind alle Antworten ohne Scrollen sichtbar (B-127).
### Tests
- Rauchtest „Kampfarten“, „Schreiben“; `check-content` prüft Schreibaufträge. Fingerabdruck bewusst neu gesetzt (Aufgabenauswahl der Bosse, neue Felder).

## [2.15.0] – 27.12.2026 (mit 2.16.0 veröffentlicht)
### Neu
- **Logbuch als eigener Bereich** im Menü mit Fortschritt der gefundenen Seiten und rotem Punkt bei neuen Seiten.
- Neues App-Symbol: der Schatzsucher mit goldenem F am Hut.
### Geändert
- Kleine Schriften auf der Karte und in Szenen mindestens 14 px. Titel auf der Karte werden nicht mehr mitten im Wort getrennt.
- Farbe der Statusleiste und des Startbildschirms passt zum blauen Kopf der App.

## [2.14.0] – 27.12.2026
### Neu
- **Neuer Look** (E-063): Karte als Pirateninseln, von Station zu Station über das Meer, mit eigener Landschaft je Akt. Alle Bildschirme, Szenen und Kämpfe passen dazu, Aufgaben bleiben ruhig und hell.
- **Jeder der 35 Bosse ist eine eigene Figur** mit eigener Statur, Haltung und eigenem Gegenstand. Endbosse sind deutlich größer, kommende Bosse stehen als Schattenriss im Nebel.
- Die Spielfigur ist ein Schatzsucher mit Hut, Gesicht und Kleidung bleiben einstellbar.
- Zwei freie Schriften (Fraunces, Figtree), mit ausgeliefert statt nachgeladen.
### Geändert
- Das Finale zeigt Victoria und Marlen zusammen im Archiv.
- **Story geschärft:** Hinweise bauen aufeinander auf, jede Insel öffnet eine Frage und beantwortet eine frühere, das Englisch der Stufe wird in der Szene gebraucht.
- Grafiken (rund 4,4 MB) liegen in einem eigenen Offline-Cache und werden bei App-Updates nur neu geladen, wenn sie sich geändert haben.
### Tests
- Rauchtest „Bossfiguren“, `check-shell` prüft Grafikliste und Schriften. Lernverhalten unverändert.

## [2.13.0] – 27.12.2026
### Neu
- **Niemand hängt mehr fest** (E-064): Nach zwei Runden unter 70 % kommt eine Hilfsrunde mit ganzer Erklärung, der Regel zum Nachsehen, freien Tipps und genau den Aufgaben, die noch nicht sitzen. Reicht das nicht, geht es mit der nächsten Einheit weiter. Die zurückgestellte kommt nach 1, 3, 7, dann alle 14 Tage wieder, bis der Stern da ist, und der Boss fragt sie immer ab.
- **Lernstand im Profil** (F-090): sechs Bereiche auf dem aktuellen Niveau mit Trefferquote, Tippen startet passende Übungen. Dazu „Das kannst du“: die Ziele der Inseln, abgehakt nach dem Boss.
- **Selbst sagen** (F-091): deutschen Satz laut auf Englisch sagen, dann mit Lösung und eigener Aufnahme vergleichen. Jede Lern- und Wiederholungsrunde endet mit zwei Sprechaufgaben, „Gerade nicht sprechen“ schaltet sie für die Runde ab.
- **156 neue Wörter für B1** in acht Themensets (`vocab-b1-2.js`): Natur, Stadt, Gesundheit, Arbeit, Küche, Phrasal Verbs, Bindewörter, Urteilen. Übliche Alternativen zählen (`accept.js`).
- 56 Dialoge für B1 bis C1 (`dialogs-5.js`). Ab B2 geht es auch um Ton, Höflichkeit und das, was gemeint ist.
### Behoben
- Die Spitze der Sprechblase deckt keine Buchstaben mehr ab (B-126). Relativsatz `b2-nondef:7` mit Kommas, „that“ gilt dort nicht mehr.
- Lange Themenangaben neben der Aufgabenart enden mit Auslassungspunkten statt hart abgeschnitten; eine Lesefrage in A2 einfacher.
### Tests
- Rauchtest „Festsitzen“ und „Lernstand“. Fingerabdruck bewusst neu gesetzt (neue Inhalte, Sprechaufgaben, Lernstand).

## [2.12.1] – 25.12.2026
### Behoben
- Lange Bossnamen werden im Kampf nicht mehr abgeschnitten, der Trefferzähler steht im Lebensbalken (B-124).
- Fundstück-Schild wächst mit dem Namen und verdeckt kein Gesicht mehr (B-125), abgelaufene Revanchen verdrängen keine gültigen, drei Erklärungen klarer.
- 22 Lesefragen, bei denen die kürzeste Antwort immer stimmte, haben jetzt ausgeglichene Antworten.
### Tests
- Rauchtest „B-124 Bossname“, „B-125 Fundstück“ (am alten Stand rot).

## [2.12.0] – 25.12.2026
### Neu
- **Story ausgebaut** (E-061): Figuren neu gezeichnet, 22 Szenenbilder, kurze Szene mit eigener Antwort auf jeder Insel, Bosse sprechen im Kampf, neues Ende nach C1 mit eigener letzter Logbuchseite, Logbuch mit Rückblick und Szenen zum Wiederansehen. Eigene Haltungen für alle Figuren, Bosse begrüßen dich zur Revanche.
- 60 Dialoge für A1 bis B1 (`dialogs-4.js`), damit sich auf den ersten Inseln weniger wiederholt.
### Behoben
- Zusammenführen zweier Geräte (B-123): Serie, erreichtes Niveau, belohnte Tagesaufgaben und Treffer der Revanche gehen nicht mehr verloren.
- Bedienhilfen: Profilkopf nennt den Namen, Bosseinstieg per Tastatur scrollbar.
### Tests
- `test-league` „B-123“, am Stand 2.11.0 rot. Neu „Story-Szenen“. Fingerabdruck bewusst neu gesetzt (neue Dialoge).

## [2.11.0] – 25.12.2026
### Neu
- **Online-Spielstand** (B-083, E-059): Mehrere Geräte lernen am selben Profil weiter. Beim Öffnen gleicht die App ab. Haben zwei Geräte unabhängig gelernt, werden beide Stände zusammengeführt, nie überschrieben; während einer Lektion wird gewartet. Braucht die Google-Tabelle, ohne sie ändert sich nichts.
- `Code.gs` (api 4): Prüfung der Revision (`CONFLICT`), `pull`, Gesicht in der Rangliste (B-038).
- Einladungslink lässt sich im Profil und beim Laden eines Profils einfügen (wichtig für die iPhone-App vom Home-Bildschirm, B-094 teilweise).
### Geändert
- **Fairer Bosskampf** (B-122, E-060): Nach einer Niederlage bleiben die Treffer 14 Tage gültig, die Revanche fragt nur, was gefehlt hat. Nötig bleiben 80 % aller Fragen.
- „someone/somebody“ und „sb“ zählen überall gleich, ebenso „something“ und „sth“.
- Speichern ohne Änderung zählt keine neue Revision mehr (B-091).
- Nach dem Endboss heißt es „Fluenta-Route B1 geschafft“ statt „Niveau abgeschlossen“: Die App ersetzt keinen Sprachtest.
### Behoben
- Zwei Aufgaben zu Auslassungen (C1) hatten zwei richtige Antworten; weitere übliche Antworten und kleine Sprachfehler aus der Prüfung von 2.10.0.
- Lesbarkeit (B-121): Kontrast offener Abzeichen, Namen für Vorlesehilfen, abgeschnittene Wörter bei 320 px, Liga-Text ohne XP.
### Tests
- `test-backend` +3, `test-league` +5 (zwei Geräte, ohne Netz, während der Lektion, Sicherung), Rauchtest „B-121 Lesbarkeit“ und „B-122 Revanche“. Nur gegen den Nachbau geprüft, nicht gegen echtes Google (B-050).

## [2.10.0] – 25.12.2026
### Neu
- **C1 ist gefüllt:** 192 neue Wörter in zwölf Themensets (`vocab-c1.js`), neun Texte, davon sechs zum Hören; jede C1-Insel hat 6 oder 7 Einheiten.
- Jede Insel von A1 bis C1 hat mindestens einen Lese- und einen Hörtext (`reading-4.js`), 30 neue Dialoge für A1 und A2 (`dialogs-3.js`).
- Sechs Grammatikthemen (`grammar-b-3.js`): Zeitpräpositionen, indirekte Fragen, ever/never/yet; Partizipien, Auslassungen, Berichten für Fortgeschrittene.
- **Klänge aus einem Guss** (`js/feel.js`, E-058): Holz- und Glockentöne, eine Serie klingt Schritt für Schritt höher, eigene Klänge für Treffer, Boss, Level und Rundenende. Nie über Sprachausgabe oder Aufnahme.
- Vibration auf Android, im Profil abschaltbar.
### Geändert
- Jede Wortschatz-Runde endet mit zwei Dialogen und einem Satz zum Nachsprechen (B-119). Wiederholungen nehmen bis zu 20 statt 15 Karten.
- Ergebnis erscheint gestaffelt, XP zählen hoch, ein Tipp zeigt alles sofort. Konfetti nur noch bei fehlerfreier Runde, Level und Boss.
- Weicher Übergang zwischen Aufgaben; die Karte steht still, solange eine Lektion offen ist.
### Behoben
- Richtige Antworten in Dialogen und Texten waren oft an der Länge zu erkennen (B-118).
- Richtige Antwort wuchs kurz auf 135 %, der Serien-Hinweis war weiß auf Gelb und verdeckte den Beispielsatz (B-120).
- Weitere richtige Antworten und kleine Inhaltsfehler (`accept.js`, „to crash“, „ground floor“).
### Tests
- `check-content` meldet zu lange richtige Antworten (B-118, mit Selbsttest); neu „B-120 Spielgefühl“. Fingerabdruck bewusst neu gesetzt (neue Inhalte, Lernlogik).

## [2.9.0] – 25.12.2026
### Neu
- **B1 und B2 sind gefüllt:** 432 neue Wörter in 24 Themensets (`vocab-b1.js`, `vocab-b2.js`), jede Insel hat jetzt 7 oder 8 Pflicht-Einheiten.
- 18 Texte (`reading-3.js`), davon zwölf zum Hören. Jede Insel in B1 und B2 hat mindestens einen Lese- und einen Hörtext.
- Weitere richtige Antworten für die neuen Wörter (`accept.js`).
### Geändert
- Wiederholungen ab acht Karten enden mit einem Dialog.
- Wortschatz-Runden füllen mit fälligen Karten auf, Leseeinheiten hängen bis zu vier an (B-117).
### Behoben
- Lange Dialoge, Lücken und Hörfragen aus B1 bis C1 passen ohne Scrollen auf kleine Handys (B-113, Rest). Lange Titel in der Startleiste werden getrennt.
### Tests
- Neu „B-117 Rückstau“, am Stand 2.8.1 rot. B-113 prüft alle Niveaus, B-115 alle Einheiten. Fingerabdruck bewusst neu gesetzt (neue Inhalte, Lernlogik).

## [2.8.1] – 24.12.2026
### Geändert
- Nach einem verlorenen Bosskampf schlägt „Lernen“ zuerst die bis zu drei schwächsten Einheiten vor, danach die Revanche. „Revanche“ bleibt als eigener Knopf direkt erreichbar, auch beim Endboss (B-115).
- Wiederholungen haben weiter Vorrang, aber höchstens zwei Runden am Stück, dann kommt Neues (B-116). Die Abstände der Karten sind unverändert.
- Hörtext-Player in einer Zeile. „to study“ heißt jetzt „lernen (für Schule, Uni) / studieren“.
### Behoben
- Startleiste: Name und Zeile waren unlesbar, wenn ein Boss dran war (B-115).
- Letzte Antwort lag bei Grammatiklücken, Dialogen und Hörtexten auf kleinen Handys unter der Fußleiste, auch im Bosskampf (B-113, Rest).
- Lebensbalken bleibt beim Schreiben im Bosskampf sichtbar.
- Weitere richtige Antworten: to practice, to lift up, to run away, „too quickly“, „is lying on the table“, „I hope I'll see you soon“, „was thinking“.
### Tests
- B-113 prüft jetzt auch Lücken, Dialoge, Hörtexte und Bosskampf; neu „B-115 Startleiste“ (mit B-116). Beide am Stand 2.8.0 rot.
- Fingerabdruck bewusst neu gesetzt: Der Tagesstand zählt jetzt die Wiederholungsrunden am Stück (`day.revRow`), und je Boss werden höchstens drei schwache Einheiten gemerkt (`bossFail`).

## [2.8.0] – 24.12.2026
### Neu
- **A2 ist gefüllt:** 473 neue Wörter in 25 Themensets (`vocab-a2.js`), jede A2-Insel hat jetzt 10 bis 12 Einheiten.
- Acht Grammatikthemen (`grammar-a-3.js`): Ort, like/would like (A1); unregelmäßige Verben, Adverbien, to do/doing, Richtung, Artikel, if/when (A2). Je 10 Aufgaben.
- Zehn Texte (`reading-2.js`), davon sieben zum Hören: die ersten Hörtexte der App.
- Weitere richtige Antworten für rund 200 neue Wörter (`accept.js`).
### Tests
- Fingerabdruck bewusst neu gesetzt (neue Inhalte im Lernpfad A1/A2). `check-content`: Ziel je Stufe jetzt 5 bis 12 Einheiten.

## [2.7.1] – 24.12.2026
### Geändert
- Jede Figur der Story hat eigene Statur, Haltung und Miene, am deutlichsten die fünf Endbosse und Tomás.
- Im Bosskampf steht der Lebensbalken oben anstelle des Fortschritts, die Figuren sind frei zu sehen.
### Behoben
- Im Handy-Browser lag die letzte Antwort unter der Fußleiste; bei wenig Höhe sind Bühne und Antworten jetzt kompakter (B-113).
- Beim Schreiben weicht die Bühne, das Eingabefeld bleibt über der Tastatur (B-113, auf echten Geräten noch zu prüfen).
- Name der aktuellen Insel liegt nicht mehr hinter der Startleiste (B-109, Rest).
- „Auch richtig“ wiederholt nicht mehr die gezeigte Lösung (B-114).
- Kleinste Schrift im Logbuch, Kontrast der roten Marken, „nochmal“ an gesperrten Einheiten (B-108, Rest).
### Tests
- Neue Rauchtest-Pfade „B-113 Wenig Höhe“ (390×664, 360×640, 375×553) und „B-114 Auch richtig“, beide am Stand 2.7.0 rot.

## [2.7.0] – 24.12.2026
### Neu
- **Comic-Spiel-Look auf allen Bildschirmen (E-057)**, für Erwachsene gestaltet: plastische Inseln, Holz und Pergament, dicke Knöpfe, eigene Stimmung je Akt.
- Eigene Figuren: Spielfigur in ganzer Größe mit Kleidung und Hüten, Crew und 35 verschiedene Bosse.
- Jede Lektion hat eine Bühne am Ort der Einheit. Im Bosskampf stehen sich beide gegenüber, Treffer und Fehler sind sichtbar.
- Tomás führt schon durch die Einrichtung. Eigenes Logo und App-Symbol.
### Geändert
- Rückmeldungen kürzer und trockener. Profilfarben kräftiger.
### Behoben
- Updates mischen nicht mehr alte und neue Version und werden ohne laufende Runde selbst übernommen (B-107).
- Kleinste Schrift, verdeckter Inselname, Kontrast und abgeschnittener Pfeil (B-108, B-109, B-112).
- Einzahl statt Mehrzahl gilt nicht mehr als Tippfehler (B-110). „noodles“ für Nudeln ist richtig (B-111).
### Tests
- Neuer Rauchtest-Pfad „B-107 Update“, Pfad „Antworten“ erweitert; beide am Stand 2.6.1 rot. Fingerabdruck bewusst neu gesetzt (nur Profilfarbe).

## [2.6.1] – 23.12.2026
### Behoben
- Auf dem Handy war die Seite viel breiter als der Bildschirm, „Starten“ und die unteren Reiter lagen außerhalb (B-106, Fehler aus 2.6.0).
### Tests
- Neuer Rauchtest-Pfad „B-106 Seitenbreite“: Handy- und Tablet-Emulation, alle Reiter und Lektion, am Stand 2.6.0 rot.

## [2.6.0] – 23.12.2026
### Neu
- **Kompletter neuer Look „Seekarte und Logbuch“ (E-055)** auf allen Bildschirmen: Kartenpapier mit Tiefenlinien, Skalenleiste, Signalflaggen als Symbole, neues Logo und App-Symbol. Jeder Akt hat eine eigene Stimmung.
- 30 Inseln mit eigener Form und eigenem Bauwerk; unerkundetes Land ist nur skizziert und bekommt mit den Sternen Farbe.
- Profil als Seefahrtsbuch mit Stempeln, Liga als Regatta mit Booten.
- Weitere richtige Antworten für mehrere hundert Wörter und amerikanische Schreibweisen (`accept.js`, B-104).
### Behoben
- Andere echte englische Wörter gelten nicht mehr als Tippfehler (B-103).
- Anfänger sehen neue Wörter zuerst als Auswahl; Unbekanntes wird neutral statt rot gezeigt (B-105, E-056).
- Ergebnis nennt neue Wörter getrennt, die Prozentzahl passt zur Sternregel.
- Sprechen: Lernwort im Satz markiert und übersetzt. Tagesziel überall in Minuten. Einstufung zeigt zuerst das nächste Ziel statt der Gesamtdauer. Texte laufen nicht mehr aus Kacheln.
### Tests
- Neue Rauchtest-Pfade Antworten und Erstbegegnung, beide am Stand 2.5.1 rot. Fingerabdruck bewusst neu gesetzt (Aufgabenfolge, Farben).

## [2.5.1] – 22.12.2026
### Behoben
- **Anfänger blieben in der zweiten Einheit hängen (B-102, kritisch):** Grammatik-Lektionen mischten unbekannte Wörter aus noch geschlossenen Einheiten ein, und jedes davon zählte gegen den Stern. Jetzt kommen nur Wörter aus begonnenen Einheiten, für den Stern zählen in Grammatik-Einheiten allein die Aufgaben des Themas, und ein neues Wort, das man beim ersten Mal nicht kennt, ist kein Fehler.
### Tests
- Neuer Rauchtest-Pfad „Anfänger“ (am Stand 2.5.0 rot). Fingerabdruck bewusst neu gesetzt (andere Wortauswahl in Lektionen).

## [2.5.0] – 22.12.2026
Spielwelt: Aus der Liste wird eine Seekarte mit Geschichte (E-048 bis E-054).
### Neu
- Inselkarte mit 30 Inseln in 5 Akten, wachsendem Schiff, Zwischenboss je Insel und Endboss je Niveau; Übersicht „Seekarte“ (F-083).
- Story „Das Logbuch der Marlen“: Szenen, 30 Fundstücke, 60 Logbuchseiten zum Lesen und Anhören.
- 553 neue A1-Wörter in 28 Themengruppen (jetzt rund 1.300 Wörter); Lernpfad mit 6 statt 3 Stufen je Niveau.
- Sprechen mit eigener Aufnahme (F-088), Technik für Hörtexte (F-086), Minispiele (F-084), Kleidung und Hüte (F-085), „Fehler melden“ (F-087).
- Anleitung für den Home-Bildschirm, Datenhinweis, Warnung bei fehlgeschlagenem Speichern, Bitte um dauerhaften Speicher.
### Geändert
- Wiederholung: Karten steigen nur bei Fälligkeit auf, „sicher“ erst ab Stufe 3 (E-049, B-101). Bei 8 oder mehr fälligen Karten kommt die Wiederholung zuerst.
- Tagesziel in Minuten, höchstens 20 (E-050). Bosse haben auch in kurzen Stufen rund 12 Fragen.
- Lange Texte werden satzweise vorgelesen. Spracherkennung entfällt (E-051).
### Tests
- Neue Rauchtest-Pfade: Karte, Story, Wiederholung, Hörtext, Sprechen, Minispiele. Rauchtest rechnet immer in Berliner Zeit. Fingerabdruck bewusst neu gesetzt (Lernpfad, Lernlogik, Inhalte).
- `check-content` prüft die Story.

## [2.4.9] – 02.12.2026
Aufräum-Schritt 7: Testplan und Testabdeckung. **Keine Änderung an der App** (nur `js/version.js`); neue Nummer, damit installierte Apps einen sauberen Stand haben.
### Tests
- Neu: `node tools/test-all.mjs` prüft alles mit einem Befehl (Inhalte, Selbsttests, `SHELL`, Chrome-Suche, Liga-Nachbau, Rauchtest), Zusammenfassung, Exit 0/1/2 (B-020).
- Rauchtest zuverlässig: „Modus nicht beendet“ und Überschreiten einer Schrittgrenze je Modus sind Fehler (B-002); fester Zufalls-Seed und feste Startzeit (B-004); der simulierte Lerner legt „Satz bauen“ gezielt, richtig gelegte Sätze müssen als richtig gelten (B-001, neuer Pfad „B-001 Satz bauen“).
- Fingerabdruck des Spielstands nach jedem Modus gegen `tools/smoke-fingerprint.json` – Schutz für den Umbau in Schritt 8 (erstmals gesetzt).
- Neue Pfade: „Export → Import identisch“, „Zwei Tabs“ (echte zweite Seite, `storage`-Ereignis), „Offline-Start“ nach Erstinstallation mit Prüfung des Vorab-Caches (B-005, B-071).
- Neu: `tools/check-shell.mjs` mit Selbsttest – jede App-Datei muss in `SHELL` (`sw.js`) stehen (B-070, Test-Teil).
- `tools/cdp.mjs` findet Chrome unter Windows, macOS und Linux bzw. über `CHROME_PATH`, mit Test `tools/test-cdp.mjs` (B-006). Temp-Ordner über das Betriebssystem statt `/tmp`.
- Neu: `tools/serve.mjs` – Webserver ohne Python; der Rauchtest startet ihn selbst.
- Jeder neue Test am absichtlich kaputten Stand rot (Liste in `docs/09`).
### Doku
- `docs/09` vollständig: Testbefehle, Testfälle je Modus, Pfade, Release-Checkliste (iPhone als Home-Bildschirm-App, Android), bekannte Grenzen. `CLAUDE.md`: `test-all` statt Einzelbefehlen.
- E-035 umgesetzt eingetragen (Repo öffentlich, GitHub Pages seit 02.12.2026). E-047: kein WebKit im Rauchtest (B-089).

## [2.4.8] – 01.12.2026
Liga-Block (Aufräum-Schritt 6) inkl. Befunde aus dem Review (02.12.2026). Abgesichert und im Nachbau getestet, aber **nicht live gegen Google geprüft** – vor dem ersten Mitspieler `docs/09` „Liga live prüfen“ (B-050). App und `backend/Code.gs` passen nur in dieser Fassung zusammen.
### Behoben
- Über eine fremde Liga-Gruppe ließ sich jeder Spielstand lesen und überschreiben. Profil und Spielstand hängen jetzt an ID **und** Gruppe (B-052).
- Kein Liga-Profil mehr ohne Schutz: Ohne PIN überträgt die App nichts, der Server legt ohne PIN kein Profil an (B-049).
- Der PIN-Hash wirkt nicht mehr als Schlüssel: Jedes Gerät meldet sich mit einem eigenen Zufallsschlüssel an; die PIN dient nur zum Anlegen und zum Anmelden eines neuen Geräts, mit Sperre nach 5 Fehlversuchen für 15 Minuten. In der Tabelle stehen PIN und Schlüssel nur als Prüfsumme mit geheimem Server-Salz. Der PIN-Hash steht nicht mehr im Spielstand und nicht mehr in der Sicherungsdatei (B-046, E-043).
- Einladungslink stellt die Liga erst nach Rückfrage um (Liga-Code, Hinweis auf übertragene Daten, „ersetzt deine bisherige Liga“); nur Adressen der Form `https://script.google.com/macros/s/<ID>/exec` (B-053).
- PIN ändern wird erst nach Zustimmung des Servers übernommen; andere Geräte des Profils laufen weiter (B-057).
- Server prüft Formate (Farbe, Sprache, Stufe, Woche, Duell-Datum), begrenzt Zahlen (XP, Serie, Duell 0–100) und speichert alle Texte als Text (keine Formeln) (B-062).
- Review: Eine neu eingegebene PIN wurde nach einem Gruppenwechsel still verworfen (App meldete „gespeichert“, Server behielt die alte). Anmeldestand jetzt je Liga, Server antwortet `EXISTS`, die App setzt die PIN dann wirklich.
- Review: Geräteschlüssel und PIN-Prüfsumme gelten nur noch für eine Liga (Adresse + Gruppe); ein fremder Einladungslink bekommt keine hier gültigen Werte.
- Review: Sperre nach Fehlversuchen steht dauerhaft in der Tabelle (vorher Cache, den Google jederzeit leeren darf). PIN hat jetzt genau 6 Ziffern.
- Review: Die Rangliste zeigt keine Profil-ID mehr, nur eine öffentliche Kennung. Höchstens 30 Profile je Gruppe, Spielstand höchstens 450.000 Zeichen.
- Review: Lesen aus der Tabelle stimmt jetzt auch, wenn Google den Apostroph in Textzellen stehen lässt; neue Blätter bekommen erst die Spalten, dann das Format (vorher Fehler bei 26 Spalten möglich).
- Review: Ein Push, der während eines laufenden Pushs (z. B. nach Profilwechsel) angestoßen wurde, ging verloren – wird jetzt nachgeholt. Liga-Status ändert sich nur für das aktive Profil. Liga-Code wird in der App wie im Server normalisiert. „Profil laden“ hinterlässt bei Fehler oder Abbruch keine Gerätedaten mehr. Ohne `crypto.subtle` gibt es keine Liga mehr statt eines schwachen Ersatz-Hashs.
- Spielstände über 45.000 Zeichen konnten in der Tabelle kaputtgehen, wenn ein Stück mit einem Apostroph begann (Google entfernt es). Jedes Stück wird jetzt als Text markiert (gefunden im Liga-Block, unter B-062).
### Geändert
- Liga-Schnittstelle (`api: 3`): `push` mit Geräteschlüssel, neu `check` (fragt ohne Daten), `login` mit Kennung oder ID (ersetzt `pull`), `setpin` mit Geräteschlüssel, Fehler mit `code` (`NEED_PIN`, `AUTH`, `EXISTS`, `FULL`, `BIG`, `LOCKED`, `BAD`). Gerätedaten je Liga in `fluenta.dev.<id>`; `pinSet` und `sync.srvRev` sind nicht mehr im Spielstand. Liga-Status „PIN fehlt“ bzw. „Gerät nicht angemeldet“ mit Knopf im Profil; PIN-Zeile nur bei eingerichteter Liga.
- Server-Revision `srvRev` je Spielstand wird gezählt und je Liga im Gerätedatensatz abgelegt (Vorbereitung B-083, noch ohne Prüfung).
- Server liest beim Speichern nur die Spalten ID und Gruppe statt aller Spielstände (Teil von B-061).
- „Verbindung testen“ hat ein Zeitlimit (15 s).
### Tests
- Neu: `tools/test-backend.mjs` mit `tools/gas-mock.mjs` (Nachbau von Apps Script, 26 Fälle in 5 Varianten für ungeprüftes Google-Verhalten, rot am alten `Code.gs`). Neu: `tools/test-league.mjs` (App-Logik `store.js` + `league.js` gegen den Nachbau, ohne Browser, 10 Fälle). Rauchtest: Pfade „Liga Ende-zu-Ende“ (gegen den Nachbau als lokaler Server `tools/gas-server.mjs`) und „B-053 Einladung“.

## [2.4.7] – 01.12.2026
### Behoben
- Fortschritt hängt nicht mehr an der Position einer Aufgabe in der Inhaltsdatei: Jede Grammatik-Aufgabe, Lesefrage und jeder Dialog hat eine feste `id` (gleich der bisherigen ID, Spielstände bleiben gültig). Einfügen, Löschen oder Umsortieren von Inhalten verschiebt keinen Leitner-Stand und kein Fehlerheft mehr (B-064).
### Geändert
- `content.js`: Lesefragen und Dialoge übernehmen eine vorhandene `id` (wie Grammatik-Aufgaben).
- `check-content`: Fehler bei fehlender oder doppelter `id`, bei verschwundener eingefrorener ID (außer ausgemustert) und bei geänderter Set-Zuordnung einer Vokabel; neue IDs mit `--update-ids` übernehmen. Eingefrorene Liste `tools/ids-frozen.json`, Lader `tools/load-content.mjs` (echte App-Logik ohne Browser), einmaliges Skript `tools/freeze-ids.mjs`.
### Tests
- Neu: `tools/check-content-selftest.mjs`. Rauchtest: Pfad B-064.

## [2.4.6] – 01.12.2026
### Behoben
- Touch-Ziele mindestens 44 × 44 px (Mobil-Regel 5): Textknöpfe, Chips, Stufen-Köpfe und Tageskarten-Knöpfe etwas höher; Kristalle, Profilbild und Lautsprecher behalten ihre Größe, haben aber eine größere unsichtbare Trefferfläche (B-086).
### Tests
- Rauchtest: Pfad B-086 (Trefferfläche aller sichtbaren Bedienelemente).

## [2.4.5] – 01.12.2026
### Behoben
- Sicherung laden und „Profil von anderem Gerät“ überschreiben ein vorhandenes Profil nicht mehr ohne Rückfrage: Vergleich (Name, gespeichert, XP, Niveau), Warnung bei neuerem Gerätestand, „Überschreiben“/„Abbrechen“. Beschädigte Dateien werden abgewiesen; eine Sicherung ohne Profil-ID wird als neues Profil angelegt statt das aktive zu ersetzen; danach werden Inhalte und Migration wie beim Anmelden ausgeführt (B-045).
- Wurde der ganze Speicher geleert (Browserdaten, Speicher geräumt), behält die App den Stand im Arbeitsspeicher und legt ihn neu an, statt ihn zu verwerfen (B-090).
### Tests
- Rauchtest: Pfade B-045 und B-090.

## [2.4.4] – 01.12.2026
### Behoben
- Ein Fenster oder eine App-Instanz mit altem Stand überschreibt keinen neueren Spielstand mehr. Jeder Spielstand hat eine Revisionsnummer; gespeichert wird nur auf der aktuellen Revision, sonst wird der neuere Stand übernommen (Hinweis). Abgleich auch beim Wieder-Sichtbarwerden und wenn ein anderes Fenster speichert. Ein in einem anderen Fenster gelöschtes Profil wird nicht wiederbelebt; eine offene Runde wird dann sauber geschlossen (B-003). Dieselbe Regel ist die Grundlage für den späteren Abgleich zwischen Geräten (E-041).
- Liga-Push nach Profilwechsel schreibt den Sync-Zeitpunkt ins richtige Profil; die Warteschlange für fehlgeschlagene Pushes gilt je Profil (B-060).
### Geändert
- Spielstand: neues Feld `rev`. Alte Spielstände werden ohne Migration übernommen (Revision 0).
### Tests
- Rauchtest: Pfade B-003 und B-060.

## [2.4.3] – 01.12.2026
### Behoben
- „Ich hatte recht“ gibt es im Boss und Endboss nicht mehr; der Boss ist damit nicht mehr beliebig gewinnbar (B-055, E-037).
- „Ich hatte recht“ setzt die Wiederholung nicht mehr zurück: Der Leitner-Stand vor der Antwort wird wiederhergestellt und dann +1 bewertet (vorher z. B. Stufe 5 → 2). Ein älterer Fehlerheft-Eintrag bleibt erhalten (B-056).
### Tests
- Rauchtest: Pfad B-055/056.

## [2.4.2] – 01.12.2026
### Behoben
- Sicherheit: Profilfarbe aus Liga-Tabelle, Profilliste oder Import wird nur als `#rrggbb` übernommen; der Lückentext von Grammatik-Aufgaben wird in der Lösung vollständig escaped. Vorher konnte ein importiertes Paket oder eine manipulierte Sicherung Code im App-Kontext ausführen (B-054).
### Tests
- Rauchtest: Pfad B-054 (Escaping von Farbe und Lückentext).

## [2.4.1] – 01.12.2026
### Behoben
- „Weiß ich nicht“ bei „Satz bauen“ ließ die Runde einfrieren (`TypeError`, kein Feedback, kein „Weiter“), in Lektion, Boss und Endboss. Jetzt: als falsch gewertet, Lösung mit Erklärung, Runde läuft weiter (B-051).
### Tests
- Rauchtest: gezielte Pfade (Regressionstests) mit Exit-Code 1 bei Fehlschlag; erster Pfad B-051.
- `tools/cdp.mjs` startet Chrome mit frischem Profil, damit kein alter Service-Worker-Cache den Test verfälscht.
### Geändert (nur Doku, Aufräum-Schritte 2–5)
- Dokumentation in `CLAUDE.md`, `docs/01`–`09` und `CHANGELOG.md` aufgeteilt (Aufräum-Schritt 2). Kein App-Code geändert.
- Vision mit Kernversprechen, Nicht-Zielen und Erfolgskriterien K1–K4 (`docs/01`), Entscheidungslog E-001–E-034 (`docs/07`), priorisierter Backlog B-001–B-040 (`docs/08`); `CLAUDE.md`: „kein Tracking“ durch E-030 ersetzt (Aufräum-Schritt 3). Kein App-Code geändert.
- Ist-Zustand aus dem Code dokumentiert: `docs/03` mit Funktionen F-001–F-082 und Akzeptanzkriterien, `docs/04` mit Ladereihenfolge, Zuständigkeiten, localStorage-Schlüsseln, Spielstand, `F.migrate`, Service Worker, Liga-Schnittstelle (App-Seite) und Sicherheitsgrenzen. `CLAUDE.md`, `docs/06`, `docs/09`: Repo statt Artifact als Quelle, Abschluss über Branch → Tests → Merge → Tag. Backlog B-041–B-050. `backend/Code.gs` (Liga-Server, nie bereitgestellt) aus dem Chatverlauf vom 28.11.2026 wiederhergestellt und ins Repo gelegt (B-008) (Aufräum-Schritt 4). Kein App-Code geändert.

## [2.4.0] – Tag `v2.4.0` (Commit `7a78aec`), Doku-Datum 29.11.2026
### Neu / geändert
- Tastatur: Esc schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X); Enter = prüfen/weiter, 1–4 = Auswahl.
- Dialoge und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und zurück, Rückmeldung per `aria-live`.
- Hover-Effekte nur bei Maus.
- Paket-Import in Sandbox-iframe ohne Zugriff auf Spielstand und Liga-Adresse; kein `new Function` mehr im App-Kontext.
- Code-Format Prettier (Zeilenbreite 120).
- Offline: `sw.js` speichert alle App- und Inhaltsdateien der Version vorab; Startseite Netz zuerst (max. 3 s); Update-Hinweis „Neue Version ist bereit – Aktualisieren“, aktualisiert erst nach Tippen.
- Inhalt: `vocab-verwechslung.js` (Sets `b1-wortpaare`, `b1-falsefriends`, `b2-falsefriends`).

## [2.3] – Doku-Datum 29.11.2026
### Neu / geändert
- Selbst formulieren: bekannte Satzbau-Aufgaben zu 60 % als `sw`, bekannte Fehler-finden-Aufgaben zu 50 % als `ew`; „Ich hatte recht“ für andere richtige Formulierungen.
- Tipps kosten Kristalle: „Anfangsbuchstaben zeigen“ bei `vtype`, `mg`, `sw` kostet 5 Kristalle; kein Tipp in Boss, Endboss, Duell, Einstufung, Blitzrunde; Tipp-Antworten zählen nicht als „sitzt sofort“.

## [2.1] / [2.2] – Doku-Datum 29.11.2026
Die alte Doku fasst beide Versionen als „Aufgaben-Logik (seit 2.1/2.2)“ zusammen; welche Punkte zu welcher Version gehören, ist nicht dokumentiert.
### Neu / geändert
- Vokabeln grundsätzlich Deutsch → Englisch (`vtype`, `vmcr`, `vgap`); Englisch → Deutsch (`vmc`) nur noch selten.
- Neues Wort sofort selbst schreiben (`F.qFirst`); richtig ohne Tipp = direkt Leitner-Stufe 2.
- Synonyme beim Tippen als „Auch richtig“ (`F.synonymsOf`).
- Ablenker nach Wortart, Schreibweise, Endung, Set, Niveau; Verwechslungspartner aus `note` immer dabei (`vDistract`).
- Grammatik-Auswahl ab zweiter Begegnung zu 70 % als Tippaufgabe `mg`.
- Zwei Lücken in `m` über `F.fillGap`.
- Paare finden nur bei mindestens 2 nicht sitzenden Wörtern, ohne Bewertung.
- Einstufung in Blöcken à 5 mit Nachprüf-Block.
- Wortschatz-Check für ungesehene Wörter unterhalb des eigenen Niveaus (`F.startVocabCheck`).
- Lösung wird automatisch vorgelesen (abschaltbar, `settings.say`).
- Handy: Eingabefeld synchron fokussiert, nach dem Prüfen readOnly, Enter = Weiter.

## [2.0] – Datum nicht dokumentiert
### Neu / geändert
- Liga-Push sendet zusätzlich `av` (Gesicht als JSON-Text).
