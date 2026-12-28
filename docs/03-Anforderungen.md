# 03 – Anforderungen (Ist-Zustand 2.4.0)

Stand: 29.11.2026, Aufräum-Schritt 4. **Quelle ist der Code** (Commit `28bb4c1`, Version 2.4.0), nicht die alte Doku. Wo Code und alte Doku abweichen, gilt der Code; die Abweichung steht als Backlog-Eintrag in `08` (→ B-0xx).
Technischer Aufbau, Spielstand und Schnittstellen: `04-Architektur.md`. Inhaltsformat der Aufgaben: `06-Inhaltsformat.md`.

**Lesart:** Je Funktion eine ID (F-xxx), kurzes Verhalten, Akzeptanzkriterien (AK). Ein AK ist so formuliert, dass man es in der App oder im Rauchtest prüfen kann. Zahlen sind die Werte im Code. „Test“ sagt, ob `tools/smoke.mjs` die Funktion heute berührt (nur Start und Ende, keine fachliche Prüfung, siehe A-05).
Neue Funktionen bekommen die nächste freie ID. Nächste freie ID: **F-096**.

## Übersicht
| Bereich | IDs |
|---|---|
| A. Aufgaben-Logik | F-001 – F-018 |
| B. Lernpfad | F-020 – F-027 |
| C. Bosse | F-030 – F-032 |
| D. Einstufung und Wortschatz-Check | F-035 – F-037 |
| E. Wiederholung und freies Üben | F-040 – F-044 |
| F. Motivation: XP, Serie, Aufgaben, Abzeichen, Kristalle, Shop | F-045 – F-050 |
| G. Liga und Duell | F-055 – F-058 |
| H. Profile und Einstellungen | F-060 – F-065 |
| I. Offline und Betrieb | F-070 – F-072 |
| J. Import und Export | F-075 – F-077 |
| K. Querschnitt | F-080 – F-082 |
| L. Spielwelt | F-083 – F-095 |

---

## A. Aufgaben-Logik

### F-001 Antwortprüfung bei Tippaufgaben
Verhalten (`js/check.js`): Vergleich nach Normalisierung (Kleinschreibung, typografische Apostrophe, Satzzeichen weg). Kurzformen gelten als gleich (`don't` = `do not`, `can't` = `cannot`, `'s` = is/has, `'d` = would/had, `dont` → `don't`). Tippfehler: genau ein Wort weicht ab, Levenshtein 1 bei Wörtern ab 4 Buchstaben; bei Vokabeln (nicht streng) bis 2 bei Wörtern ab 9 Buchstaben. Im strengen Modus (Grammatik, Sätze) zählt eine Abweichung in Endung (`-s`, `-es`, `-d`, `-ed`) oder in einem Funktionswort (a, the, is, have, to, will …) **nicht** als Tippfehler.
- AK1: „I dont know“ wird bei Lösung „I don't know“ als richtig gewertet.
- AK2: „recieve“ statt „receive“ (Vokabel) = „Richtig, mit Tippfehler“, 6 statt 10 XP.
- AK3: „He go“ statt „He goes“ (Grammatik) = falsch, nicht Tippfehler.
- AK4: Bei falscher Antwort zeigt das Feedback einen Wort-Diff (gestrichen/eingefügt) gegen die nächstliegende akzeptierte Lösung.

### F-002 Vokabel-Aufgabentypen und Richtung
Verhalten (`vocabTypes`, `F.qFor`): Bekannte Wörter (schon im Spielstand) bekommen gewichtet zufällig: `vtype` Deutsch → Englisch tippen (5), `vmcr` Deutsch → englische Auswahl (2), `vgap` Lücke im Beispielsatz (1,5, nur wenn das Wort im Beispielsatz gefunden wird), `vlisten` Hören → deutsche Bedeutung wählen (0,8, nur mit Sprachausgabe; ×1,6 bei Rubrik reisen/smalltalk), `vmc` Englisch → Deutsch (0,3). Redewendungen (endet auf ?!. oder > 4 Wörter): kein `vgap`, `vtype` erst ab Leitner-Stufe 2 (1,5), `vmcr` +2.
- AK1: In Lektionen und Einheiten ist Englisch → Deutsch (`vmc`) selten (Gewicht 0,3 von ca. 9,6).
- AK2: Ohne Sprachausgabe erscheint kein `vlisten`.
- AK3: `vlisten` hat „Kann gerade nicht hören“: Aufgabe wird zu `vmc`.
- AK4: `vgap` ohne passenden Beispielsatz fällt auf `vmc` zurück.

### F-003 Neues Wort (direkter Abruf)
Verhalten (`F.qFirst`, `record`): Ein Wort ohne Spielstand-Eintrag kommt als `vtype` (Redewendung: `vmcr`) mit Kennzeichen `adaptive`. Richtig ohne Tipp: Wort zählt als „sitzt sofort“, wird doppelt bewertet (Leitner 0 → 1 → 2, nächste Fälligkeit in 3 Tagen) und kommt in dieser Runde nicht nochmal. Falsch oder „Weiß ich nicht“ bei `vtype`: 3 Aufgaben später eine `vmcr`-Auswahl (`follow`, nicht bewertet, 4 XP) und am Rundenende nochmal das Schreiben (F-017).
- AK1: Neues Wort richtig ohne Tipp → `srs[id].s = 2`, `srs[id].d` = heute + 3 Tage.
- AK2: Neues Wort mit Tipp richtig → `srs[id].s = 1` (kein „sitzt sofort“).
- AK3: Neues Wort falsch → Auswahl-Aufgabe zum selben Wort erscheint 3 Positionen später.
- AK4: Jedes neue Wort erhöht den Tageszähler „neue Wörter“ (Tagesaufgabe F-047), außer in Modi ohne Bewertung.

### F-004 Synonyme beim Tippen
Verhalten (`F.synonymsOf`): Hat ein anderes Wort exakt denselben deutschen Teilbegriff (Trennung an `/ ; ,` außerhalb von Klammern), gilt dessen englische Lösung beim Tippen als „Auch richtig“. Unterschiedliche Klammerzusätze gelten als bewusst unterschieden.
- AK1: Gesucht „verschieben“ = postpone, getippt „put off“ (gleiches Deutsch) → „Auch richtig!“.
- AK2: „Rechnung (Strom)“ und „Rechnung (zwischen Firmen)“ sind keine Synonyme.

### F-005 Ablenker in Auswahlaufgaben
Verhalten (`vDistract`, Wortdaten gecacht): Punktwertung je Kandidat: gleiche Wortart (Heuristik) +3, ähnliche Schreibweise (Bigramme) bis +5, gleiche Endung +1,2, ähnliche Länge +0,5, gleiches Set +1,5, gleiche Rubrik +0,5, gleiches Niveau +1 (zwei Niveaus Abstand −1,5). Wörter, die in `note` des anderen genannt werden, sind echte Verwechslungen und immer dabei (max. 2). Ausgeschlossen: gleiche Anzeige, gleiches Deutsch, überlappender deutscher Teilbegriff, Wortart Redewendung ≠ Wort, Ablenker, die ein Wort des Lösungsworts enthalten.
- AK1: Keine Auswahl enthält zwei Optionen mit überlappender deutscher Bedeutung.
- AK2: Steht in der Notiz von „actually“ das Wort „current“, ist „current“ bei „actually“ unter den Optionen.

### F-006 Grammatik-Auswahl (`m`) und Lücke tippen (`mg`)
Verhalten: Erste Begegnung als Auswahl mit gemischten Optionen. Danach zu 70 % als Tippaufgabe `mg`, wenn `F.canType`: `de` vorhanden, genau eine Lücke, Lösung nicht „–“, ohne „/“, höchstens 4 Wörter. Tippt man eine der falschen Optionen, erscheint deren Erklärung aus `w`. Deutsche Übersetzung wird bei `m` gezeigt, außer in Einstufung und Duell.
- AK1: Bekannte `m`-Aufgabe ohne `de` kommt nie als `mg`.
- AK2: Bei `mg` mit getippter falscher Option erscheint „Warum falsch“ mit dem passenden `w`-Text, kein „Ich hatte recht“.

### F-007 Zwei Lücken
Verhalten (`F.fillGap`): Satz mit zwei `___` und Option „Have / been“ wird der Reihe nach gefüllt; Option „–“ = Lücke bleibt leer, doppelte Leerzeichen und Leerzeichen vor Satzzeichen werden entfernt.
- AK1: „___ you ever ___ to Paris?“ + „Have / been“ → „Have you ever been to Paris?“.

### F-008 Satz bauen (`s`) und Selbst formulieren (`sw`)
Verhalten: `s` = Wörter in Reihenfolge tippen; erstes Wort wird kleingeschrieben (außer „I“, Abkürzungen, Anreden, `keep`). Ist die Mischung zufällig die Lösung, wird sie umgedreht. Bekannte `s`-Aufgaben mit `de` kommen zu 60 % als `sw`: ganzen Satz aus dem Deutschen schreiben; akzeptiert `s` und `alt`.
- AK1: Prüfen ist erst möglich, wenn alle Wörter gelegt sind.
- AK2: Ein gelegtes Wort lässt sich durch Antippen zurücknehmen.
- AK3: `sw` akzeptiert jede Formulierung aus `alt`; sonst Wort-Diff und „Ich hatte recht“.
- Offen: Rauchtest blieb einmal in `s` hängen (A-01 → B-001).

### F-009 Fehler finden (`e`) und Fehler korrigieren (`ew`)
Verhalten: `e` = falsches Wort antippen; Feedback zeigt Wort → Korrektur bzw. „streichen“ und `why`. Bekannte `e`-Aufgaben kommen zu 50 % als `ew`: Satz ist vorausgefüllt, man korrigiert ihn selbst. Unveränderter Satz → „Der Fehler steckt noch drin.“ (kein „Ich hatte recht“).
- AK1: Bei `ew` ist das Eingabefeld mit dem fehlerhaften Satz vorbelegt.
- AK2: Abschicken des unveränderten Satzes = falsch ohne Override-Knopf.

### F-010 Lücke tippen (`g`) und Übersetzen (`t`)
Verhalten: Akzeptiert alle Einträge aus `a` (bei `g` auch leere Antwort, wenn `a` „“ enthält). Bei falscher Antwort prüft `tr` (Regex-Fallen) und zeigt die passende Erklärung. `t` zeigt bis zu 2 weitere richtige Lösungen.
- AK1: Antwort, die eine `tr`-Falle trifft, zeigt „Warum falsch“ mit deren Text.
- AK2: Andere richtige Lösung als `a[0]` bei `t` → „Auch möglich: a[0]“.

### F-011 Dialog (`dlg`) und Lesefrage (`rd`)
Verhalten: Auswahl, Option 0 ist richtig, Reihenfolge zufällig. Dialog zeigt Sprecher (Text vor „: “, wenn < 30 Zeichen) und Vorlese-Knopf. Lesefrage zeigt den Text aufklappbar über der Frage. `w` erklärt falsche Wahl.
- AK1: Bei falscher Wahl erscheinen „Deine Wahl“, „Warum falsch“ (falls `w`) und die richtige Antwort.

### F-012 Hören, Diktat, Nachsprechen
Verhalten: `vlisten` siehe F-002. `dict`: Beispielsatz wird vorgelesen, man schreibt ihn auf („Langsamer abspielen“ = Tempo 0,65). `speak`: siehe F-088; „Gerade nicht sprechen“ überspringt ohne Wertung. `speak` wird nie bewertet (kein Leitner, kein Fehlerheft).
- AK1: Ohne Spracherkennung ist „Aussprache“ unter Üben deaktiviert.
- Plattform (01.12.2026): in der iOS-Home-Bildschirm-App laut Quellen keine Spracherkennung, Android Chrome nutzt Googles Server (B-087, `04` §11). Geprüft wird heute nur, ob die Schnittstelle vorhanden ist.
- AK2: `dict` richtig zählt für die Tagesaufgabe „5 Höraufgaben“.

### F-013 Paare finden
Verhalten (`pairsFor`): Am Ende von Grammatik-Lektion und Wortschatz-Einheit, nur wenn mindestens 2 Wörter der Runde (keine Redewendungen) falsch waren. Bis zu 5 schwache Wörter, aufgefüllt mit verwechselbaren, schon gelernten Wörtern ohne überlappendes Deutsch; mindestens 4 Paare, sonst entfällt die Aufgabe. Deutsch links. Richtig bei höchstens 1 Fehlgriff, 12 XP. Keine Leitner-Bewertung; Fehlgriffe und „Überspringen“ landen im Fehlerheft.
- AK1: Runde mit 0–1 falschen Wörtern hat keine Paare-Aufgabe.
- AK2: Nach Paare finden ändert sich `srs` der beteiligten Wörter nicht.

### F-014 Tipps kosten Kristalle
Verhalten: Knopf „Tipp: Anfangsbuchstaben zeigen“ nur bei `vtype`, `mg`, `sw`. Kostet 5 Kristalle (`TIP_COST`), zeigt Anfangsbuchstaben + Punkte. Nicht in Boss, Endboss, Duell, Einstufung, Blitzrunde (Modi `boss`, `test`, `duel`, `placement`, Timer). Tipp-Antworten: 6 statt 10 XP, nicht „sitzt sofort“.
- AK1: Mit < 5 Kristallen erscheint „Zu wenige Kristalle“, keine Abbuchung.
- AK2: Im Boss gibt es keinen Tipp-Knopf.

### F-015 Feedback, „Ich hatte recht“, Vorlesen
Verhalten: Nach jeder Antwort Feedback mit Lösung, Erklärung (`why`, `why0`, `w`, Merke-Satz des Themas, Notiz/Beispiel des Worts), Knopf „Regel“ bei Grammatik. „Ich hatte recht“ erscheint bei getippten Antworten, die falsch gewertet wurden (nicht bei leer, „Weiß ich nicht“, unverändertem `ew`, getippter falscher Option): wertet als richtig, entfernt die Wiederholung am Ende und die Folge-Auswahl; beim Weitergehen wird der Leitner- und Fehlerheft-Stand von vor der Antwort wiederhergestellt und dann +1 bewertet (bei Wiederholung ohne Bewertung). Ein Fehlerheft-Eintrag, der erst durch diese Antwort entstand, ist danach weg; ein älterer bleibt (B-056, 2.4.3). Nicht im Boss und Endboss (E-037, B-055, 2.4.3). Lösung wird nach dem Prüfen automatisch vorgelesen (abschaltbar, `settings.say`), nicht bei `vlisten`, `dict`, `speak`, `rd`.
- AK1: Nach „Ich hatte recht“ steht die Aufgabe nicht mehr im Fehlerheft und kommt nicht als zweiter Versuch.
- AK2: Mit „Lösung automatisch vorlesen“ aus wird nichts automatisch gesprochen.

### F-016 Bedienung in der Runde
Verhalten: Eingabefeld wird am Handy synchron fokussiert (Tastatur öffnet sich), nach dem Prüfen `readOnly`. Enter = Prüfen bzw. Weiter, 1–4 = Auswahl, Esc = X. Hintergrund ist inert. X: In Boss, Endboss, Duell, Einstufung erst nach zweitem Tippen; Duell-Abbruch zählt als Versuch mit 0 Punkten. Sonst: ab 3 beantworteten Aufgaben Abschluss mit Ergebnis, darunter Schließen ohne Ergebnis.
- AK1: Duell nach erstem Tippen auf X: Hinweis; nach zweitem: geschlossen, Duell für heute gespielt (0 Punkte).
- AK2: Lektion nach 3 Antworten abbrechen → Ergebnisbildschirm mit XP.
- Hinweis: Bewertungen (Leitner) werden schon je Antwort gesetzt, auch wenn die Runde ohne Ergebnis abgebrochen wird (→ B-047).

### F-017 Zweiter Versuch am Rundenende
Verhalten: Falsch beantwortete Aufgaben (außer Paare, Sprechen, Folge-Auswahl) kommen am Ende einmal als „Zweiter Versuch“ (4 XP, keine neue Leitner-Bewertung; richtig = +1 auf den Fehlerheft-Zähler). Nicht in Modi mit `noRetry` (Boss, Endboss, Duell, Einstufung, Blitz, Aussprache).
- AK1: Jede falsche Aufgabe einer Lektion erscheint genau einmal am Ende erneut.

### F-018 XP je Aufgabe und Serie in der Runde
Verhalten (`record`): Richtig 10 XP; Tipp oder Tippfehler 6; zweiter Versuch/Folge-Auswahl 4; Zuschlag `t`/`dict` +4, `sw`/`ew` +4, `mg` +2; Paare 12. Combo ab 5 richtigen in Folge ×1,5, ab 10 ×2 (Hinweis bei 5 und 10). Doppel-XP aus dem Shop ×2. Einstufung und Duell: 0 XP je Aufgabe.
- AK1: 10. richtige Antwort in Folge (`vtype`, ohne Tipp, kein Boost) bringt 20 XP.

## B. Lernpfad

### F-020 Aufbau Niveau → Stufe → Einheit
Verhalten (`content.js`, `curriculum.js`): 5 Niveaus (A1–C1), heute je 3 Stufen, je Stufe 5–10 Pflicht-Einheiten (`units`) und Extras (`extra`). Einheiten: Grammatik (`g:`, Schlüssel = Themen-ID), Wortschatz-Set (`v:`), Lesen & Dialoge (`r:`). Was nicht im Lernpfad steht (z. B. importierte Pakete), wird an die letzte Stufe seines Niveaus angehängt; Wortschatz der Rubriken business/technik/ingenieur dabei als Extra. Extras sind nur sichtbar, wenn ihre Rubrik gewählt ist, immer offen und zählen nicht für den Boss.
- AK1: Ein importiertes Thema ohne Lernpfad-Eintrag erscheint als Einheit in der letzten Stufe seines Niveaus.
- AK2: Extra-Einheit „Beruf“ ist ohne Rubrik business unsichtbar; mit Rubrik sichtbar und ohne Vorbedingung startbar.

### F-021 Freischaltung
Verhalten (`F.stageUnlocked`, `F.unitOpen`): Niveaus unter `maxLevel` sind komplett offen; Niveaus darüber gesperrt. Im aktuellen Niveau ist Stufe 1 offen, jede weitere nach Sieg über den Boss der vorigen Stufe. In einer offenen Stufe ist Einheit 1 offen, jede weitere nach ≥ 1 Stern auf der vorigen. Nach Boss-Sieg sind alle Einheiten der Stufe offen.
- AK1: Gesperrte Einheit antippen → Hinweis „erst die Einheit davor mit einem Stern abschließen“, kein Start.
- AK2: Niveau-Reiter über `maxLevel` zeigt „gesperrt“; beim nächsthöheren Niveau Angebot „Endboss direkt herausfordern“ (F-032).

### F-022 Grammatik-Lektion
Verhalten (`F.startLesson`, `F.buildLesson`): Erst Erklärung: beim ersten Mal Schritt für Schritt (ein Regelblock pro Seite, „Kenne ich schon, direkt üben“), danach nur „Kurz erinnert“ mit Aha-Satz. Dann 6 Themenaufgaben (Rubrik `pruefung`: 7), bevorzugt neue/fällige, leichte zuerst (m vor s, g, e, t); 4 neue oder fällige Wörter des Niveaus und des Niveaus darunter (Rubrik `pruefung`: 3), gewichtet nach gewählten Rubriken; 1 Dialog (±1 Niveau); bis zu 2 fällige Wiederholungen; am Ende ggf. Paare finden. Erste 3 Grammatikaufgaben mit 2 Wörtern verzahnt.
- AK1: Zweiter Start desselben Themas zeigt „Kurz erinnert“ statt Schrittfolge.
- AK2: Lektion enthält höchstens 6 Themenaufgaben + 4 Wörter + 1 Dialog + 2 Wiederholungen + 1 Paare (ohne zweite Versuche).

### F-023 Wortschatz-Einheit
Verhalten (`F.startVocabUnit`): Bis zu 7 noch nie gesehene Wörter des Sets als neues Wort (F-003), dazu fällige Wörter des Sets und fällige Karten aus anderen Einheiten (füllen auf ca. 9 auf, plus bis zu 6 weitere; nicht Fälliges nur, wenn sonst weniger als 3 bekannte Karten da sind, B-117). Ohne neue Wörter: die schwächsten des Sets; Paare finden in der Mitte. Stern erst, wenn alle Wörter des Sets einmal dran waren.
- AK1: Set mit 15 neuen Wörtern braucht mindestens 3 Runden bis zum ersten Stern; Hinweis „n von 15 Wörtern kennengelernt“.

### F-024 Lesen-&-Dialoge-Einheit
Verhalten (`F.startReadUnit`): Alle Fragen zum Text, danach gemischt bis zu 4 Dialoge desselben Niveaus (bevorzugt gleiche Rubrik) und, mit Sprachausgabe, 2 Hör-Aufgaben zu bekannten Wörtern bis zu diesem Niveau.
- AK1: Einheit startet mit den Textfragen in Originalreihenfolge.

### F-025 Sterne einer Einheit
Verhalten (`unitDone`, `starAcc`): In Grammatik-Einheiten zählen für den Stern nur Aufgaben des Themas; ein neues Wort, das bei der allerersten Begegnung nicht gewusst wird, zählt nirgends als Fehler (B-102). Eingemischte Wörter stammen nur aus begonnenen Einheiten. Stern bei ≥ 70 % richtig beim ersten Versuch und Zusatzbedingung (Grammatik: ≥ 6 beantwortete Aufgaben; Wortschatz: alle Wörter gesehen; Lesen: keine). Höchstens 3 Sterne. Stern 2 und 3 nur an einem späteren Tag als der vorige Stern. Bestwert in % wird gespeichert.
- AK1: Zwei Runden am selben Tag mit je 90 % → 1 Stern und Hinweis „Den nächsten Stern gibt es ab morgen“.
- AK2: 69 % → kein Stern, Hinweis „Ab 70 % gibt es einen Stern“.

### F-026 Nächster Schritt (Startkarte)
Verhalten (`F.nextStep`): Im aktuellen Niveau: erste offene Einheit ohne Stern; sonst Boss der Stufe, wenn bereit; nach allen Stufen-Bossen der Endboss; danach „Vertiefen“ der schwächsten offenen Einheit. Darunter Tagesziel-Ring, Tagesaufgaben, Zahl fälliger Wiederholungen, ggf. Karte Wortschatz-Check (F-037) und Wochenabschluss-Meldung der Liga.
- AK1: Nach dem letzten Stern einer Stufe zeigt die Startkarte den Boss dieser Stufe.

### F-027 Rubrik „Prüfung & Zertifikat“ (`pruefung`) – Ist-Verhalten (B-016)
Verhalten: Keine eigene Einheit im Lernpfad und kein Extra. Wirkt nur auf die Aufgabenauswahl: In Grammatik-Lektionen 7 statt 6 Themenaufgaben und 3 statt 4 Wörter, `e`- und `m`-Aufgaben ×1,4 gewichtet. Im Themen-Training (Üben) liefert sie 12 zufällige Grammatikaufgaben (`e`, `m`, `g`, `t`) bis zum eigenen Niveau. 2 Dialoge (B2, C1) tragen die Rubrik. Kein Prüfungsformat (Cambridge/TOEIC) vorhanden, obwohl der Beschreibungstext es nennt.
- AK1: Mit gewählter Rubrik `pruefung` hat eine Grammatik-Lektion 7 Themenaufgaben.
- Entscheidung offen (Nicht-Ziel E-033): entfernen oder umbenennen (B-016).

## C. Bosse

### F-030 Stufen-Boss
Verhalten (`F.startBoss`, `bossRun`): Bereit, wenn alle **Pflicht**-Einheiten der Stufe ≥ 1 Stern haben; Extras zählen nicht (klärt B-015). Fragen nur aus den Pflicht-Einheiten: je Einheit 3 (Stufe ≤ 6 Einheiten) bzw. 2, Lesen-Einheit 2; Grammatik bevorzugt Produktion (`g`, `t`, `e`), Wortschatz abwechselnd `vtype`/`vmcr`; gemischt, höchstens 18 (heute 14–18 je Stufe). Sieg bei ≥ 80 % (aufgerundet) Treffern und vollständig gespielter Runde. Kein zweiter Versuch, kein Tipp, Erklärung nach jeder Frage. Lebensbalken zeigt noch nötige Treffer und erlaubte Fehler. Sieg: Stufe gewonnen (Datum), alle Einheiten offen, nächste Stufe frei, beim ersten Sieg +25 Kristalle. Niederlage: schwache Einheiten werden markiert („nochmal üben“), Ergebnis bietet „Fehler direkt üben“ (bis 12). Danach schlägt die Startleiste zuerst die bis zu drei schwächsten Einheiten vor (`F.bossWeak`), erst dann wieder den Kampf; „Revanche“ geht jederzeit (B-115). Gilt ebenso für F-031. Fehler landen im Fehlerheft. Beliebig oft wiederholbar.
- AK1: Stufe mit 16 Fragen: 13 Treffer = Sieg, 12 = Niederlage.
- AK2: Nach Sieg ist die nächste Stufe offen und die Startkarte zeigt deren erste Einheit.
- AK3: Abbruch über X (zweimal tippen) wertet weder Sieg noch Niederlage.
- Test: Rauchtest startet Boss B1.1 direkt (Hänger A-01 → B-001).

### F-031 Endboss
Verhalten (`F.startEndboss`): Bereit, wenn alle Stufen-Bosse des aktuellen Niveaus besiegt sind. Je Stufe bis zu 4 Grammatik-, 2 Wortschatz- und 1 Lesen-Einheit mit je 1 Frage, gemischt, höchstens 24. **Mit dem heutigen Lernpfad sind es höchstens 21 Fragen (C1: 16)**, obwohl App und Doku „24 Fragen“ nennen (→ B-041). Sieg bei ≥ 80 %: Niveau abgeschlossen, alle Stufen-Bosse des Niveaus gelten als besiegt, `maxLevel` + 1 (bis C1), aktuelles Niveau und Ansicht springen mit, Ziel-Niveau wird mindestens auf das neue Niveau gesetzt, beim ersten Sieg +60 Kristalle, Abzeichen „Aufsteiger“.
- AK1: Endboss B1 gewonnen → Niveau-Reiter B2 offen, Startkarte zeigt B2.1.
- AK2: Endboss C1 gewonnen → kein weiteres Niveau, Hinweis „C1 gemeistert!“.

### F-032 Direkt herausfordern
Verhalten: Jeder Stufen-Boss einer offenen Stufe lässt sich ohne Sterne starten („Ich kann das schon“). Der Endboss des aktuellen Niveaus lässt sich vor den Stufen-Bossen starten; vom gesperrten nächsten Niveau aus ebenfalls („Du kannst … schon?“). Sieg wirkt wie ein normaler Sieg.
- AK1: Direkter Sieg über Boss A1.1 ohne Sterne → Stufe A1.2 offen, alle Einheiten A1.1 offen (ohne Sterne).

## D. Einstufung und Wortschatz-Check

### F-035 Einstufungstest
Verhalten (`F.startPlacement`): Start-Niveau aus Selbsteinschätzung (Kaum A1, Etwas A2, Ordentlich B1, Gut B2). Block à 5 Fragen (3 Grammatik-Auswahl aus verschiedenen Themen, 2 Vokabeln Deutsch → Englisch) ohne Lösungen und ohne XP. Genau 4 von 5 im ersten Block eines Niveaus → Nachprüf-Block à 4 auf gleichem Niveau. Bestanden ab 78 % aller Fragen des Niveaus → eine Stufe höher, sonst tiefer, bis die Grenze feststeht. Ergebnis: höchstes sicheres Niveau; Start eine Stufe darüber (max. C1). Überspringen = Start A1. Alle Grammatik-Einheiten darunter gelten als offen, Ziel-Niveau wird mindestens auf das Start-Niveau gesetzt.
- AK1: Alle Antworten richtig ab Selbsteinschätzung „Gut“ → Ergebnis C1, Start C1.
- AK2: Keine Antwort richtig → „Start bei A1“.
- AK3: Während des Tests kein Feedback, keine Bewertung im Spielstand.
- Hinweis: Code-Kommentar nennt „Blöcke à 4“ (→ B-044).

### F-036 Einrichtung (Onboarding) mit Plan
Verhalten (`F.renderOnb`): 5 Schritte: Name, Gesicht (bei eingerichteter Liga zusätzlich PIN, genau 6 Ziffern), ggf. Sprache; Rubriken (Mehrfachauswahl, mindestens eine); Ziel-Niveau und Minuten pro Tag (5/10/15/20/30); Selbsteinschätzung + Einstufung; Ergebnis mit Lernstunden-Richtwert (Cambridge English, `F.GLH`) und Wochen bei gewählter Tageszeit. Kein Zieldatum (E-013).
- AK1: Ohne Namen kein Weiter; mit Liga ohne gültige PIN kein Weiter.
- AK2: Nach „Los geht's“ ist das Profil in der Profilliste und die Liga-Woche gesetzt.

### F-037 Wortschatz-Check
Verhalten (`F.startVocabCheck`): Pool = noch nie gesehene Wörter unter dem eigenen Niveau (`level`); Wörter der Extra-Rubriken nur, wenn gewählt. 12 je Runde, als neues Wort (F-003), gewichtet nach Rubrik und niedrigerem Niveau. Karte auf der Startseite ab 12 offenen Wörtern, Kachel unter Üben ab Niveau A2.
- AK1: Nach der Runde Hinweis „k von 12 Wörtern konntest du schon … Noch n ungeprüfte Wörter“.
- AK2: Auf A1 gibt es weder Karte noch Kachel.

## E. Wiederholung und freies Üben

### F-040 Verteiltes Wiederholen (Leitner)
Verhalten (`F.grade`): Stufen 0–6 mit Abständen 0, 1, 3, 7, 16, 35, 75 Tagen. Richtig: Stufe +1 (max. 6), aber nur wenn die Karte neu oder fällig ist (E-049); neu und ohne Hilfe geschrieben: Stufe 3; falsch: Stufe 1 (1 Tag). Gezählt werden richtig/falsch je Aufgabe. Bewertet wird nur der erste Versuch, nicht in Blitz, Duell, Einstufung, Paare, Sprechen.
- AK1: Stufe 3 richtig → Stufe 4, fällig in 16 Tagen.
- AK2: Stufe 5 falsch → Stufe 1, fällig morgen.

### F-041 Wiederholung
Verhalten (`F.startReview`): Bis zu 15 fällige Karten (älteste zuerst); bei weniger als 6 aufgefüllt mit den schwächsten Karten bis 10. Gemischt, als Wiederholung gekennzeichnet. Ohne Karten: Hinweis „Noch nichts zu wiederholen“.
- AK1: Richtige fällige Wiederholung zählt für die Tagesaufgabe „10 Wiederholungen richtig“.

### F-042 Fehlerheft
Verhalten (`F.noteError`): Jede falsche Antwort (auch in Boss, Blitz, Duell, Paare) wird mit Datum, Anzahl und eigener Antwort (max. 140 Zeichen) gespeichert. Erledigt nach 2 richtigen Antworten danach (Zähler `errFixed`). Höchstens 200 Einträge, ältester fliegt raus. Üben: 12 zufällige Einträge. Liste zeigt bis zu 50, neueste zuerst.
- AK1: Fehler zweimal richtig → verschwindet aus dem Fehlerheft, „Fehler behoben“ +1.

### F-043 Freies Üben
Verhalten (Reiter „Üben“): Themen-Training je Rubrik (9 Wörter + 3 Dialoge bis Niveau + 1; `pruefung` siehe F-027), Dialoge (8, bis Niveau + 1), Lesen (zufälliger Text bis zum Niveau), Hörtraining (8 Diktate aus Beispielsätzen ≤ 12 Wörter, aktuelles und darunterliegendes Niveau), Aussprache (6 Sätze ≤ 10 Wörter), Grammatik nachschlagen (Regel als Sheet), Themen-Aufgaben (10, aus Profil-Schwachstellen und Einheiten-Sheet), Wortschatz-Suche (ab 2 Zeichen, max. 30 Treffer, Englisch oder Deutsch).
- AK1: Hörtraining ist ohne Sprachausgabe deaktiviert.
- AK2: Suche „flug“ findet Wörter mit „Flug“ im Deutschen.

### F-044 Blitzrunde
Verhalten (`F.startBlitz`): 60 Sekunden, Wörter bis `maxLevel` ohne Redewendungen, 80 % Deutsch → Englisch (`vmcr`), 20 % Englisch → Deutsch (`vmc`). Antippen = sofort prüfen, kein Feedback-Schritt, keine Leitner-Bewertung, Fehler ins Fehlerheft. Rekord = meiste Treffer.
- AK1: Nach 60 s endet die Runde automatisch mit Treffern und Rekord.

## F. Motivation

### F-045 XP, Tagesziel, Spielerlevel
Verhalten (`store.js`): Tagesziel in XP = gewählte Minuten pro Tag × 30 (Annahme im Code: ca. 30 XP je Lernminute; klärt B-017). Rundenbonus in Lektion/Wiederholung/Üben: +10 ab 5 beantworteten Aufgaben, +15 bei ≥ 6 Erstversuchen alle richtig. Duell: Punkte ÷ 2 als XP. Spielerlevel L ab 50 × L × (L − 1) XP (L2 = 100, L3 = 300 …). Lernzeit je Tag in Sekunden.
- AK1: 10 Minuten pro Tag → Tagesziel 300 XP.
- AK2: Level-up in einer Runde → „Level up!“ und +20 Kristalle.

### F-046 Serie und Serienschutz
Verhalten: Ein Tag zählt, sobald XP > 0 über Aufgaben verdient wurden (XP aus Tagesaufgaben zählen nicht). Verpasste Tage werden mit Serienschutz abgefangen, sonst Neustart bei 1. Alle 7 Serientage +1 Serienschutz (max. 2); kaufbar im Shop. Abgefangene Tage stehen in `streak.ice`, der Rückweg nach einer Pause in F-094.
- AK1: Serie 7 erreicht → Hinweis „Serienschutz verdient“, Vorrat +1 (wenn < 2).
- AK2: Ein Tag Pause mit 1 Serienschutz → Serie läuft weiter, Vorrat 0.

### F-047 Tagesaufgaben
Verhalten (`F.questsToday`): Täglich 3: immer „Tagesziel erreichen“, dazu 2 aus 7 (2 Lektionen, 8 in Folge, 10 Wiederholungen richtig, eine Blitzrunde, eine Lektion ohne Fehler, 5 Höraufgaben [nur mit Sprachausgabe], 8 neue Wörter), fest je Tag und Profil. Je erledigte Aufgabe +15 XP und +10 Kristalle (Prüfung beim Rundenende).
- AK1: Gleiches Profil, gleicher Tag → gleiche 3 Aufgaben nach Neustart.

### F-048 Abzeichen
Verhalten (`F.BADGES`): 22 Abzeichen (Lektionen, Serie 3/7/30/100, XP 1.000/10.000, fehlerfrei, 15 in Folge, 20 Blitz-Treffer, 100/500 sichere Wörter [Leitner ≥ 3], 10 Fehler behoben, Endboss, 1/5 Stufen-Bosse [ohne „frei“], C1-Endboss, Ligaaufstieg, Wochensieg, Duell 100 Punkte, Lektion vor 7 bzw. nach 22 Uhr). Vergeben beim Rundenende, Datum gespeichert.
- AK1: Erste abgeschlossene Lektion → Abzeichen „Erste Lektion“.
- Abweichung: „Duellant“ (100 Punkte) ist nicht erreichbar, das Duell hat höchstens 97 Punkte (→ B-042).

### F-049 Kristalle
Verhalten: Start 20. Rundenende: XP ÷ 20 (abgerundet), Lektion ab 5 Aufgaben +5, fehlerfrei +5, Duell Punkte ÷ 10, Level-up +20. Erster Boss-Sieg +25, erster Endboss-Sieg +60, Tagesaufgabe +10, Wochensieg +20, Aufstieg +30. Ausgaben: Tipps (F-014), Shop (F-050). Keine Einstufung, kein Echtgeld.
- AK1: Lektion mit 200 XP (inkl. Bonus) ohne Fehlerfrei-Bonus → +15 Kristalle (10 + 5).

### F-050 Shop
Verhalten (`F.SHOP`): Serienschutz 50 (nur bei < 2), Rahmen ums Gesicht (Messing 150, Smaragd 300, Nachthimmel 500), beim Kauf gleich angelegt. Doppel-XP ist seit 2.18.0 entfernt (E-067); noch laufende Zeit gilt zu Ende.
- AK1: Kauf mit zu wenig Kristallen → „Zu wenige Kristalle“, nichts abgebucht.

## G. Liga und Duell

### F-055 Wochenliga mit Bots
Verhalten (`league.js`): 7 Ligen (Bronze … Diamant), 10 Plätze. Echte Mitspieler derselben Gruppe (Liga-Code) aus der Tabelle, Rest Bots. Bot-XP je Tag = eigene XP an diesem Tag × Ligastärke (0,75 … 1,35) × Aktivität × Tagesform, auf 5 gerundet; lernt man nicht, lernen Bots nicht (E-011). Woche Montag–Sonntag (ISO-Woche), alle starten bei 0. Beim ersten Öffnen einer neuen Woche: Platz 1–3 steigen auf (nur mit XP > 0, bis Diamant, +30 Kristalle), die letzten 3 steigen ab (ab Silber); Platz 1 mit XP > 0 = Wochensieg (+20). Das Ergebnis steht im Wochenrückblick (F-095). Verlauf der letzten 20 Wochen.
- AK1: Ohne Liga-Adresse: Tabelle mit 9 Bots, Status „Nur Bots“.
- AK2: Woche mit 0 XP → kein Aufstieg, auch nicht auf Platz 1.
- AK3: Mitspieler ohne Update seit > 3 Tagen wird intern als „veraltet“ markiert (heute ohne Anzeige).

### F-056 Tagesduell
Verhalten (`F.duelQuestions`): Einmal pro Tag 10 Fragen (A1 2, A2 3, B1 3, B2 2; Grammatik-Auswahl/Dialog und Vokabel-Auswahl im Wechsel), Auswahl der Aufgaben fest aus Datum + Liga-Code + Sprache. Punkte je Frage 6/8/11/14 nach Niveau, Summe **97** (Code-Kommentar sagt 100 → B-042). Rangliste nach Punkten, bei Gleichstand Zeit. Bots füllen auf, solange < 3 echte Mitspieler gespielt haben. Keine Leitner-Bewertung, Fehler ins Fehlerheft. Abbruch = 0 Punkte.
- AK1: Zwei Geräte derselben Liga bekommen am selben Tag dieselben 10 Aufgaben.
- Abweichung: Reihenfolge der Optionen und Ablenker sind auf jedem Gerät zufällig (→ B-043).
- AK2: Zweiter Start am selben Tag → „Heute schon gespielt“.

### F-057 Liga-Synchronisation
Verhalten: Nach jedem Speichern (2,5 s verzögert, höchstens alle 45 s) und sofort bei Rundenende, Profilwechsel, Abmelden, Einrichtung und beim Verlassen der App (`visibilitychange`) wird der Spielstand mit Kurzwerten an die Tabelle gesendet. Antwort enthält die Liga-Tabelle, die lokal zwischengespeichert wird. Tabelle wird beim Start und beim Öffnen des Liga-Reiters (wenn älter als 60 s) geholt. Fehlgeschlagene Sendung wird vorgemerkt und beim nächsten Online-Ereignis bzw. erfolgreichen Abruf nachgeholt. Status: aus / verbunden / offline / Fehler / PIN fehlt / Gerät nicht angemeldet (die letzten beiden seit 2.4.8: dann wird nichts übertragen, bis die PIN eingegeben ist). Schnittstelle: `04-Architektur.md`. Die Liga war bisher nie in Betrieb (keine Tabelle, `04` Abschnitt 1).
- AK1: Ohne Netz zeigt der Liga-Reiter „Offline – zeigt letzten Stand“ mit der zuletzt geladenen Tabelle.

### F-058 Liga einrichten und Einladungslink
Verhalten: Im Profil Liga-Adresse (muss `https://script.google.com/…/exec` sein, wird mit `ping` getestet) und Liga-Code (Standard „familie“, klein geschrieben) je Gerät. Einladungslink = App-Adresse + `#join=` + Base64 aus Adresse und Code; wird beim Öffnen aus der Adresszeile entfernt und erst nach Rückfrage übernommen (seit 2.4.8, B-053: Liga-Code, Hinweis auf übertragene Daten, ggf. „ersetzt deine bisherige Liga“; nur Adressen `https://script.google.com/macros/s/<ID>/exec`). Wird die Liga eingerichtet und das Profil hat noch keine PIN, erscheint das PIN-Blatt; vorher wird nichts übertragen (B-049). Teilen über Teilen-Dialog, sonst Zwischenablage, sonst Textfeld.
- AK1: Link mit fremder Adresse (z. B. `https://example.com`) wird ignoriert.
- AK2: Ungültige Adresse im Formular → Fehlermeldung, nichts gespeichert.
- AK3 (seit 2.4.8): Einladungslink → Rückfrage; „Abbrechen“ lässt die bisherige Liga unverändert.

## H. Profile und Einstellungen

### F-060 Mehrere Profile auf einem Gerät
Verhalten: Profilauswahl beim Start (wenn kein aktives Profil), neues Profil, Wechsel über das Gesicht oben rechts, Abmelden, „Profil auf diesem Gerät löschen“ (zweimal tippen). Löschen entfernt nur die lokale Kopie, nicht den Eintrag in der Liga-Tabelle.
- AK1: Zwei Profile haben getrennte Fortschritte; Wechsel lädt den anderen Stand.
- AK2: Nach Löschen erscheint die Profilauswahl, das Profil fehlt in der Liste.
- AK3 (seit 2.4.4, B-003): Speichert ein anderes Fenster desselben Profils einen neueren Stand, überschreibt dieses Fenster ihn nicht; es übernimmt den neueren Stand (beim Sichtbarwerden, beim fremden Speichern oder spätestens beim eigenen Speichern, dann mit Hinweis). Ein in einem anderen Fenster gelöschtes Profil wird nicht wiederbelebt.

### F-061 Profil von anderem Gerät laden
Verhalten: Nur mit Liga. Liste der Spieler der Gruppe, Auswahl + PIN → Spielstand aus der Tabelle wird geladen und als lokales Profil gespeichert. Falsche PIN → „PIN falsch.“; nach 5 Fehlversuchen 15 Minuten gesperrt. Seit 2.4.8 (E-043) über `login` mit der öffentlichen Kennung aus der Rangliste: dieses Gerät bekommt dabei einen eigenen Geräteschlüssel, gespeichert erst, wenn das Profil übernommen wird (Fehler oder „Abbrechen“ hinterlassen nichts). Profile ohne PIN gibt es auf dem Server nicht mehr (B-049). Seit 2.4.5 (B-045): Strukturprüfung (`F.checkState`); gibt es das Profil auf dem Gerät schon, erscheint vorher ein Vergleich (Name, gespeichert, XP, Niveau) mit „Überschreiben“/„Abbrechen“ und einer Warnung, wenn der Gerätestand neuer ist oder mehr XP hat.
- AK1: Richtige PIN → Profil geladen, Lernpfad-Stand wie auf dem anderen Gerät.

### F-062 PIN
Verhalten (seit 2.4.8, E-043): Nur mit eingerichteter Liga. Genau 6 Ziffern; die App sendet SHA-256 aus „fluenta:“ + Liga-Adresse + „|“ + Gruppe + „:“ + PIN, speichert ihn aber nicht. Ohne `crypto.subtle` (keine sichere Verbindung) keine Liga. Ob die PIN gesetzt ist, steht je Liga im Gerätedatensatz, nicht im Spielstand. Gibt es das Profil in der Liga schon und ist dieses Gerät angemeldet, wird eine neu eingegebene PIN über `setpin` gesetzt (nie still verworfen). Festlegen beim Einrichten bzw. im Profil („Liga-PIN“), ändern über `setpin` mit Geräteschlüssel; übernommen erst nach Antwort des Servers (B-057). Andere Geräte des Profils laufen nach einer Änderung weiter. Hinweistext: kein Bankschutz. Sicherheit: `04`, Abschnitt Sicherheitsgrenzen (→ B-023, B-046).
- AK1: PIN „12a4“ und „1234“ (zu kurz) werden abgelehnt.
- AK2: Scheitert die Übertragung, meldet das Blatt „Nicht gespeichert“, der Spielstand bleibt unverändert.

### F-063 Name und Gesicht
Verhalten (`F.faceEditor`): Vorschläge, Frisur (10), Haarfarbe (7), Hautton (6), Augenfarbe (4), Brille (3), Bart (4), Hintergrundfarbe (8), Zufall. Name max. 20 Zeichen, Pflicht. Ungültiges Gesicht wird beim Laden durch ein aus der ID erzeugtes ersetzt. Bots und Bosse haben aus festen Schlüsseln erzeugte Gesichter.
- AK1: Gespeichertes Gesicht erscheint oben rechts, im Profil und in der eigenen Liga-Zeile.
- Abweichung: Mitspieler sehen ein aus der ID erzeugtes Gesicht, weil `Code.gs` `av` nicht speichert (→ B-038).

### F-064 Einstellungen und Ziele
Verhalten (Profil): Ziel-Niveau, Minuten pro Tag, Rubriken (mindestens eine), Töne an/aus, Lösung automatisch vorlesen, Sprechtempo (0,75/0,95/1,1, mit Hörprobe), PIN, Liga, „Einstufung wiederholen“ (zurück zu Schritt 4 der Einrichtung; senkt `maxLevel` nie, kann aber `level` unter `maxLevel` setzen → B-048).
- AK1: Letzte Rubrik abwählen → „Mindestens eine Rubrik“, keine Änderung.

### F-065 Statistik im Profil
Verhalten: Spielerlevel mit Fortschritt, XP je Wochentag gegen Tagesziel, sichere Wörter (Leitner ≥ 3), gemeisterte Wörter (≥ 4), Trefferquote gesamt, XP gesamt, Lernminuten, behobene Fehler, bis zu 4 Schwachstellen (Themen mit > 25 % falsch bei ≥ 4 Antworten, antippen = Themen-Training), Rekorde, Abzeichen.
- AK1: Thema mit 3 von 8 falsch erscheint als Schwachstelle „38 % falsch“.

## I. Offline und Betrieb

### F-070 Offline nach dem ersten Öffnen
Verhalten (`sw.js`): Nur über http/https. Beim Installieren werden App-Dateien und alle Inhaltsdateien aus den Manifesten vorab gespeichert. Startseite und alle Dateien kommen aus dem Cache derselben Version, sonst aus dem Netz (B-107). Liga-Aufrufe gehen immer direkt ins Netz.
- AK1: Nach einmaligem Öffnen startet die App im Flugmodus vollständig.
- Test: noch nicht automatisiert (B-005).

### F-071 Update-Hinweis
Verhalten (`main.js`): Neue Version (`js/version.js`) → Hinweis „Neue Version von Fluenta ist bereit. Aktualisieren“; Aktualisieren erst nach Tippen und nicht während einer Runde. Prüfung auf Updates zusätzlich stündlich. Bei der Erstinstallation kein Hinweis.
- AK1: Tippen auf „Aktualisieren“ während einer Lektion → „Erst die Runde beenden“.

### F-072 Start direkt aus dem Ordner
Verhalten: `index.html` per Doppelklick (`file://`) läuft ohne Service Worker und ohne Offline-Cache; Inhalte werden per Script-Tag geladen, ohne Cache-Bust.
- AK1: App startet aus dem Ordner ohne Konsolenfehler.

## J. Import und Export

### F-075 Sicherung speichern
Verhalten: Datei `fluenta-<name>-<datum>.json` mit `{ app: "fluenta", v: 1, state: <Spielstand> }`, Download. Enthält seit 2.4.8 weder PIN-Hash noch Geräteschlüssel (B-046).
- AK1: Datei enthält den vollständigen Spielstand des aktiven Profils.

### F-076 Sicherung laden
Verhalten: JSON mit `app: "fluenta"` und `state`; Spielstand wird mit Standardwerten ergänzt und als Profil registriert (ID aus der Datei, sonst die aktuelle). Seit 2.4.5 (B-045): Strukturprüfung, beschädigte Datei wird abgewiesen; Datei ohne ID wird als **neues Profil** angelegt; gleiche ID → erst Vergleich und Bestätigung; danach `F.afterLogin` (Inhalte der Sprache laden, `F.migrate`, speichern). Vorher: Gleiche ID überschreibt ohne Rückfrage; `F.migrate` läuft erst beim nächsten Login (→ B-045). Ungültige Datei → „keine gültige Fluenta-Sicherung“.
- AK1: Export → Import auf anderem Gerät ergibt denselben Lernstand (heute nicht automatisch getestet, B-005).
- AK2 (seit 2.4.4): Laden übernimmt die Revision des Geräts als Basis (`F.adoptState`) und wird gespeichert, auch wenn das Gerät eine höhere Revision hatte. Rückfrage vor dem Überschreiben: B-045.

### F-077 Inhaltspaket importieren und entfernen
Verhalten: `.js` oder `.json` (max. 3 MB) wird im Sandbox-iframe ausgewertet, nur reine Daten kommen zurück (Zeitlimit 5 s). Gilt nur auf diesem Gerät und für die aktuelle Sprache; gleiche Paket-ID ersetzt. Pakete werden im Profil gelistet (Themen, Wörter, Dialoge) und lassen sich entfernen. Inhaltsprobleme erscheinen unter „Inhaltshinweise“.
- AK1: Paket mit `Fluenta.pack({...})` ergänzt Themen/Wörter; ohne Lernpfad-Eintrag in der letzten Stufe des Niveaus (F-020).
- AK2: Datei ohne `pack`-Angabe → „Keine Fluenta.pack(...)-Angabe gefunden“.

## K. Querschnitt

### F-080 Sprachausgabe und Töne
Verhalten: Browser-Sprachausgabe (bevorzugt natürliche Stimmen der Lernsprache, `en-GB`), Texte max. 500 Zeichen, „___“ wird als „blank“ gesprochen. Klänge per Web Audio (`F.sfx`, `js/feel.js`, E-058), abschaltbar; schweigen während Sprachausgabe und Aufnahme. Vibration nur auf Android, abschaltbar.
- AK1: Ohne Sprachausgabe fehlen alle Lautsprecher-Knöpfe, ohne Fehler.

### F-081 Barrierefreiheit (Ist)
Verhalten: Lektion und Sheets als Dialog (`aria-modal`), Hintergrund `inert`, Fokus wandert in Sheets und zurück, Esc schließt das oberste Element, Feedback-Bereich `aria-live`, Reiter mit `aria-current`. Weiteres: `05-Design.md`.
- AK1: Mit offener Lektion ist die Navigation per Tab nicht erreichbar.

### F-082 Mehrere Lernsprachen (vorbereitet)
Verhalten: Sprachen in `content/languages.js`; bei mehr als einer Sprache Auswahl in der Einrichtung. Heute nur Englisch. Liga-Kurzwert `lvl` bekommt bei anderen Sprachen ein Sprachkürzel, Duell nur gegen Spieler derselben Sprache.
- AK1: Mit nur einer Sprache erscheint keine Sprachauswahl.

## L. Spielwelt
Seit 2.5.0. Code: `js/world.js`, `js/games.js`, `css/world.css`; Inhalt: `content/en/story.js`; Hintergrund: `docs/11-Story.md`.

### F-083 Inselkarte und Story
Verhalten: Wortschatz-Runden enden mit zwei Dialogen und einem Sprechsatz (B-119), Wiederholungen nehmen bis zu 20 Karten. Ab 8 fälligen Karten ist zuerst Wiederholung dran, höchstens zwei Runden am Stück, dann Neues (`F.reviewFirst`, B-116). Der Reiter „Lernen“ ist eine Seekarte je Niveau, die man von unten nach oben befährt: 6 Inseln (Stufen), oben der Endboss. Die aktuelle Insel ist aufgeklappt, Einheiten sind Knoten auf dem Weg, über gesperrten Inseln liegen Wolken. Einheiten sind Bojen auf dem Weg, die Spielfigur steht an der nächsten; das Schiff wächst mit dem Niveau. In jeder Lektion zeigt eine Bühne den Ort der Einheit mit der Spielfigur, im Kampf auch den Boss (E-057). „Seekarte“ zeigt alle 5 Akte, „Logbuch“ Marlens gefundene Seiten und Fundstücke. Die Leiste unten zeigt immer den nächsten Schritt (bei ≥ 8 fälligen Karten zuerst die Wiederholung), Minuten, Tagesaufgaben. Szenen kommen vor einem Lernschritt und nach Boss-Siegen, je einmal.
- AK1: Jede Stufe hat eine Insel, genau ein nächster Schritt ist markiert.
- AK2: Jede Szene lässt sich mit einem Tipp überspringen, danach startet der Lernschritt.
- AK3: Fundstücke und Seiten hängen nur an Lernfortschritt, nie an Kristallen.

### F-084 Hafentaverne (Minispiele)
Verhalten: Kartenpaare und Buchstabensalat, nur mit schon gesehenen Wörtern (ab 6). Je Runde 3 Kristalle, höchstens 3 Runden pro Tag, keine XP, keine Leitner-Bewertung.
- AK1: Eine Lektion bringt immer mehr als die Minispiele.

### F-085 Kleidung und Hüte
Verhalten: Im Gesichtseditor, freigeschaltet durch die Zahl besiegter Bosse (ohne „frei“). Nur Aussehen.

### F-086 Hörtexte
Verhalten: Lesetext mit `listen: 1`. Der Text ist verdeckt; abspielen, einen Satz zurück, langsam. „Text zeigen“ ist jederzeit möglich. Mitlesen nach einem Fehler oder nach der letzten Frage. Personen („Name: …“) klingen verschieden hoch. Ohne Sprachausgabe erscheint der Text.
- AK1: Der Text ist vor der Antwort nicht sichtbar.

### F-087 Fehler melden
Verhalten: Link nach jeder Antwort; Meldung (Aufgabe, eigene Antwort, Kommentar) bleibt auf dem Gerät (max. 100) und lässt sich im Profil teilen.

### F-088 Sprechen
Verhalten: Satz anhören, aufnehmen (max. 15 s), beides vergleichen, sich selbst einschätzen. Ohne Mikrofon nur nachsprechen und einschätzen. Zählt nicht für die Wiederholung.
- AK1: Die Aufnahme wird weder gespeichert noch gesendet.

### F-089 Online-Spielstand
Verhalten: Mit eingerichteter Liga und PIN gleicht die App den Spielstand beim Öffnen und nach jeder Runde mit der Google-Tabelle ab (`L.sync`, `L.push`, B-083). Hat dieses Gerät nichts Neues, gilt der Stand vom Server; sonst werden beide zusammengeführt (`F.joinStates`, E-059). Während einer Lektion oder eines offenen Fensters wird nichts ausgetauscht, das folgt danach (`L.resume`). Neues Gerät: Einladungslink öffnen oder einfügen, Profil wählen, PIN eingeben.
- AK1: Lernen zwei Geräte ohne Netz, haben danach beide alle Karten, Einheiten und Bosse.
- AK2: Ohne Liga oder ohne Netz funktioniert alles wie bisher.

### F-090 Lernstand und „Das kannst du“
Wozu: Man sieht, wo man steht und was als Nächstes hilft. Verhalten: Das Profil zeigt für das aktuelle Niveau sechs Bereiche. Gezählt wird der erste Versuch (`F.countArea`, `S.area`), neue Wörter nicht; ab 60 Antworten zählen ältere nur noch halb. Unter 10 Antworten steht kein Wert da. Schreiben sind ganze Sätze (`t`, `sw`, `ew`), Sprechen ist nur die Zahl der Sätze. Darunter die Ziele der Inseln (`can` in `curriculum.js`), abgehakt nach dem Boss.
- AK1: Tippen auf einen Bereich startet passende Übungen.
- AK2: Kein Wert für Aussprache, die App kann sie nicht prüfen.

### F-091 Selbst sagen
Wozu: Sprechen heißt abrufen, nicht nur nachsprechen. Verhalten: Aufgabe `speak` mit `say`: deutscher Satz, laut auf Englisch sagen, dann Lösung, eigene Aufnahme und Vorlesen vergleichen, selbst einschätzen. Nur Sätze aus Aufgaben, die schon dran waren. Jede Lern- und Wiederholungsrunde endet mit zwei Sprechaufgaben (`speakPair`).
- AK1: Die Lösung ist vor dem Aufdecken nicht sichtbar. Ohne Mikrofon geht es auch.
- AK2: „Gerade nicht sprechen“ entfernt alle weiteren Sprechaufgaben der Runde. Die Selbsteinschätzung ändert nichts an der Wiederholung.

### F-092 Frei schreiben
Wozu: eigene Gedanken auf Englisch formulieren, nicht nur Lücken füllen. Verhalten: Je Insel ein Auftrag mit Satzanfängen und Mindestlänge (15 bis 70 Wörter), einmal am Ende einer Leserunde, jederzeit unter „Üben“. Danach zeigt die App typische Fehler (`F.textHints`, feste Muster), drei Prüffragen und einen Mustertext. Entwürfe sichert `F.setDraft` laufend auf dem Gerät. XP gibt es je Auftrag einmal am Tag. Der letzte Text je Insel steht in `S.texts` und wird mit dem Spielstand abgeglichen.
- AK1: Kein Urteil und kein Einfluss auf Sterne oder Wiederholung. Die App sagt, dass sie nicht alle Fehler erkennt.
- AK2: „Später“ überspringt, der Auftrag kommt in einer späteren Leserunde wieder.

### F-093 Übersicht
Verhalten (`viewStart`): Erste Seite der App und erster Menüpunkt. Hauptknopf, Text und zweite Wahl („Lieber etwas Neues“, „Direkt zur Revanche“) kommen aus derselben Funktion wie die Startleiste der Karte (`nextInfo`, `wireNext`). Darunter Woche (`weekCard`), Weg zum Boss mit „Ich kann …“-Ziel (`pathCard`), fällige Karten, Tagesaufgaben, Lernstand mit schwächstem Bereich als Knopf (`skillCard`), Logbuch und Liga.
- AK1: Frisch geöffnet beginnt die App auf der Übersicht, auch mit `#lernen` in der Adresse. Nur beim Neuladen bleibt der Bereich.
- AK2: Ohne Lerndaten erscheinen nur Startknopf, erstes Ziel und Geschichte, keine leeren Werte.
- AK3: Übersicht und Karte schlagen immer dasselbe vor.

### F-094 Lerntage und Belohnungen
Verhalten (`F.checkDay`, `F.dayWin`, `daySheet`): Ein Lerntag zählt ab einer fertigen Runde mit XP, nie nach Minuten. Die erste Runde des Tages zeigt nach dem Ergebnis einen eigenen Schritt „Lerntag“: Serie, Wochenpunkte, 5 Kristalle (ab 3 Tagen 8, ab 7 Tagen 10). **Proviantkiste** bei 5 Lerntagen in einer Woche: 40 Kristalle, nach 4, 12 und 26 Kisten ein Rahmen. **Meilensteine** bei 3, 7, 14, 30, 60, 100 Tagen in Folge: Kristalle und Rahmen (Tau, Koralle, Gold) oder Hut (Kopftuch, Dreispitz, Admiralshut); einmal verdient bleibt verdient. **Rückweg:** Reißt eine Serie ab 3 Tagen, zählt sie nach 3 neuen Lerntagen am Stück wieder mit (höchstens 7 Tage Pause, 14 Tage Zeit, einmal je 30 Tage), kostenlos und nicht kaufbar. **Kalender „Dein Kurs“** (Wochenkarte auf Start, Tagesziel auf der Karte, Profil): Monate mit gelernten, vollen und geschützten Tagen, Lerntage gesamt, Kisten, Meilensteine, sichere Wörter je Woche (`track`).
- AK1: Zweite Runde am selben Tag bringt keine Tagesbelohnung, auch nicht auf einem zweiten Gerät nach dem Abgleich.
- AK2: Zwei verpasste Tage in der Woche kosten die Kiste nicht.
- AK3: 12 Tage Serie, 3 Tage Pause, 3 Lerntage am Stück: Serie 15.
- AK4: Nichts belohnt mehr als eine Runde am Tag, kein Text nennt eine Serie „verloren“.

### F-095 Lernplan und Wochenrückblick
Verhalten (`js/plan.js`, `planSheet`, `reviewSheet`): **Lernplan:** Lerntage und Uhrzeit wählen (Vorschlag Mo bis Fr, 18:30). „In den Handykalender“ erzeugt eine Kalenderdatei (`.ics`) mit wöchentlichem Termin und Meldung zur gewählten Zeit, „Nur hier merken“ speichert ohne Termin. Angebot auf der Startseite nach dem ersten Lerntag, bis gewählt oder abgelehnt; später unter „Dein Kurs“ und im Profil. An geplanten, noch offenen Tagen nennt die Begrüßung die Lernzeit. Weitergabe über „Teilen“, sonst als Download; in der iPhone-App vom Home-Bildschirm nie als Download (WebKit 290847), dort sonst eine Anleitung für den Termin von Hand (`F.saveFile`, gilt auch für die Sicherung). Keine Push-Nachricht (bräuchte einen Server). **Wochenrückblick:** ersetzt die Liga-Meldung zum Wochenwechsel. Karte unter „Heute dran“, auf Tipp: Lerntage der Woche, Vergleich mit dem Plan oder der Vorwoche, Minuten, neu sichere Wörter, behobene Fehler, Liga in einer Zeile.
- AK1: Der erste Termin liegt nie in der Vergangenheit und immer auf einem gewählten Tag; die Uhrzeit bleibt bei Sommer- und Winterzeit gleich.
- AK2: Der Plan zählt im Rückblick nur, wenn er schon die ganze Woche galt. Ohne Vergleichswert wird kein Zuwachs behauptet.
- AK3: Eine Woche ohne Lerntag bekommt keinen Vorwurf und keine Nullen.
- AK4: Der Startknopf bleibt bei 360 × 640 mit Rückblick im Bild.

