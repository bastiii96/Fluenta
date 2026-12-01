# 05 – Design

Stand: aus der Arbeitsanweisung (29.11.2026) übernommen. Schrift, Komponenten und Screen-Übersicht fehlen noch (→ D-12).

## Erscheinungsbild
- Design: hell und verspielt, Farben Lila #5b4cf5, Koralle #ff6b4a, Gelb #ffc531, Mint #17b890.
- Mobil zuerst, am PC (ab 1024 px) Seitenleiste links und breiterer Inhalt.
- Logo = Sprechblase.
- In Lektionen erscheint das **menschliche Gesicht des Profils** (eigene SVG-Avatare, im Profil anpassbar). Bots und Bosse haben eigene Gesichter.

## Bedienung & Barrierefreiheit (seit 2.4, 29.11.2026)
- Tastatur: Enter = prüfen/weiter, 1–4 = Auswahl, **Esc** schließt Sheet bzw. Lektion (Boss/Duell mit Sicherheitsabfrage über das X).
- Dialoge (Sheets) und Lektion: Hintergrund `inert` (`F.syncInert`), Fokus springt in den Dialog und beim Schließen zurück. Rückmeldung in der Lektion per `aria-live`.
- Hover-Effekte nur bei Maus (`@media (hover: hover) and (pointer: fine)`).
- Touch (Mobil-Regel 5, `04` §11): Touch-Ziele mindestens ca. 44 px, Safe-Area über `env(safe-area-inset-*)` (Ist: vorhanden), kein festes `100vh`, Eingabefelder mindestens 16 px Schrift (Ist: erfüllt). Seit 2.4.6 (B-086): `.link`, `.chip`, `.stage-h`, `.dchip` mindestens 44 px hoch; kleine Symbol-Knöpfe (`button.pill`, `.avbtn`, `.say`) behalten ihre Optik und haben eine unsichtbare Trefferfläche von mindestens 44 × 44 px (`::after`). Neue Bedienelemente: mindestens 44 px oder dieselbe Technik; geprüft im Rauchtest (Pfad B-086).
