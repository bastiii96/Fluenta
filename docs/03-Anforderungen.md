# 03 – Anforderungen

Stand: Beschreibung aus der Arbeitsanweisung (29.11.2026) übernommen. In Aufräum-Schritt 4 wird daraus der Ist-Zustand aus dem Code mit Funktions-IDs (F-001 …) und prüfbaren Akzeptanzkriterien (→ D-13).

## Aufgaben-Logik (seit 2.1/2.2, 29.11.2026)
- Vokabeln grundsätzlich **Deutsch oben → Englisch suchen/schreiben** (`vtype`, `vmcr`, `vgap`). Englisch → Deutsch (`vmc`) nur noch selten (Blitz/Duell ca. 20 %), Hören (`vlisten`) bleibt.
- Neues Wort (`F.qFirst`): sofort selbst schreiben (Redewendungen: Auswahl DE→EN). Richtig ohne Tipp = sitzt: in dieser Runde nicht mehr abgefragt, direkt Leitner-Stufe 2 (3 Tage). Falsch/„Weiß ich nicht“: Auswahl-Aufgabe 3 Fragen später (`follow`, unbewertet) und am Ende nochmal schreiben.
- Synonyme (`F.synonymsOf`): Gleicher deutscher Begriff bei mehreren englischen Wörtern (verschieben → postpone / put off) wird beim Tippen als „Auch richtig“ gewertet. Unterschiedliche Klammerzusätze gelten als bewusst unterschieden (Rechnung (Strom) ≠ Rechnung (zwischen Firmen), sagen (etwas) ≠ sagen (jemandem)).
- Ablenker (`vDistract`, Wortdaten gecacht): gleiche Wortart (Heuristik), ähnliche Schreibweise, gleiche Endung, gleiches Set, Niveau. Wörter, die in `note` des anderen genannt werden, gelten als echte Verwechslung und sind **immer** dabei (max. 2). Ausgeschlossen: überlappende deutsche Bedeutung, Ablenker, die das Lösungswort enthalten.
- Grammatik-Auswahl (`m`): erste Begegnung als Auswahl, danach zu 70 % als Tippaufgabe `mg` (nur mit `de`, eine Lücke, kein „–“). Tippt man eine der falschen Optionen, erscheint deren Erklärung aus `w`.
- Zwei Lücken in `m` („___ you ever ___“, Option „Have / been“) werden über `F.fillGap` korrekt aufgelöst.
- Selbst formulieren (seit 2.3): Bekannte Satzbau-Aufgaben (`s` mit `de`) kommen zu 60 % als `sw` (ganzen Satz aus dem Deutschen selbst schreiben, akzeptiert `s` + `alt`). Bekannte Fehler-finden-Aufgaben (`e`) kommen zu 50 % als `ew` (Satz vorausgefüllt, Fehler selbst korrigieren). Andere richtige Formulierungen per „Ich hatte recht“.
- Tipps kosten Kristalle (seit 2.3): „Anfangsbuchstaben zeigen“ bei `vtype`, `mg`, `sw` kostet 5 Kristalle (`TIP_COST`). Kein Tipp in Boss, Endboss, Duell, Einstufung, Blitzrunde. Tipp-Antworten zählen nicht als „sitzt sofort“.
- Paare finden: nur, wenn mindestens 2 Wörter der Runde nicht saßen; aufgefüllt mit verwechselbaren, schon gelernten Wörtern. Deutsch links. Keine Bewertung (keine Doppelbewertung am selben Tag).
- Einstufung: Block à 5 (3 Grammatik, 2 Vokabeln DE→EN). Bei knapp 4/5 folgt ein Nachprüf-Block à 4 auf gleichem Niveau, bestanden ab 78 % gesamt.
- Wortschatz-Check (`F.startVocabCheck`): ungesehene Wörter unterhalb des eigenen Niveaus, 12 pro Runde. Karte auf der Startseite (ab 12 offenen Wörtern) und Kachel unter Üben. Grund: Wer hoch eingestuft wird, bekäme sonst den Wortschatz darunter nie.
- Lösung wird nach dem Prüfen automatisch vorgelesen (abschaltbar: Profil → „Lösung automatisch vorlesen“, `settings.say`).
- Handy: Eingabefeld wird synchron fokussiert (Tastatur öffnet sich), nach dem Prüfen readOnly, Enter = Weiter.
