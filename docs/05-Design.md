# 05 – Design

Stand: 23.12.2026 (2.6.0), Entscheidung E-055. Umsetzung: `css/look.css` (Look), `js/chart.js` (Zeichnungen), Farben in `css/app.css` (`:root`).

## Leitidee: gedruckte Seekarte und Logbuch
Jeder Bildschirm sieht aus, als gehöre er an Bord. Vorbild sind Admiralitätskarten: sandgelbes Land, blaue Tiefenstufen, Tiefenzahlen, Kurs und Notizen in Magenta, schwarz-weiße Skalenleiste am Rand.
- **Skalenleiste** statt Verlauf oder Schatten: unter der Kopfleiste, über Fenstern und unterer Leiste, als Fortschritt in der Lektion (mit Boot).
- **Signalflaggen** statt Symbolkacheln (`F.flag`): Der Buchstabe stimmt, wo es geht: W Wortschatz, G Grammatik, L Lesen, H Hören, D Dialoge, S Sprechen, R Wiederholung, F Fehlerheft und Fluenta (Logo, App-Symbol).
- **Tinte zeigt Fortschritt:** Unerkundetes ist nur skizziert, mit dem ersten Stern bekommt die Stelle Farbe. Gesperrte Inseln: gestrichelt, „nicht vermessen“. Flaggen steigen mit jedem Stern.
- **Jede Insel eine eigene Form** (`SHAPE`) und ein eigenes Bauwerk (`LM`) passend zum Namen.
- Akte haben eigene Stimmung: `body[data-act]` (`F.setAct`), auch in Lektionen.

## Regeln
- Farben: Tinte #14283a, Magenta #a3195b (Kurs, Notizen, Links), Signalgelb #f2b705 (nächster Schritt), Signalrot, Kartengrün, Land #f3dc9c. Kein Lila, keine Verläufe, keine weichen Schatten.
- Ecken 2–3 px, Linien 1,5 px in Tinte. Rund sind nur Bullaugen (Gesichter) und Stempel.
- Schrift: Systemschriften, schmal und kräftig für Beschriftungen (`--fh`), kursive Antiqua für Inselnamen und Story (`--fs`). Keine externen Schriften.
- Aufgabenflächen bleiben ruhig; Zierde nur am Rand.
- Texte: konkret und kurz, keine Werbesprache.
- Mobil zuerst, am PC Seitenleiste links.
- In Lektionen erscheint das Gesicht des Profils.

## Bedienung & Barrierefreiheit (seit 2.4, 29.11.2026)
- Tastatur: Enter = prüfen/weiter, 1–4 = Auswahl, **Esc** schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X).
- Dialoge (Sheets) und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und beim Schließen zurück. Rückmeldung in der Lektion per `aria-live`.
- Hover-Effekte nur bei Maus (`@media (hover: hover) and (pointer: fine)`).
- Touch (Mobil-Regel 5, `04` §11): Touch-Ziele mindestens ca. 44 px, Safe-Area über `env(safe-area-inset-*)` (Ist: vorhanden), kein festes `100vh`, Eingabefelder mindestens 16 px Schrift (Ist: erfüllt). Seit 2.4.6 (B-086): `.link`, `.chip`, `.stage-h`, `.dchip` mindestens 44 px hoch; kleine Symbol-Knöpfe (`button.pill`, `.avbtn`, `.say`) behalten ihre Optik und haben eine unsichtbare Trefferfläche von mindestens 44 × 44 px (`::after`). Neue Bedienelemente: mindestens 44 px oder dieselbe Technik; geprüft im Rauchtest (Pfad B-086).
