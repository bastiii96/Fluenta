# 08 – Backlog

Stand: 29.11.2026, Aufräum-Schritt 4. Alles, was keinem Aufräum-Schritt zugeordnet ist, bleibt bis Schritt 9 gesperrt (Feature-Sperre, `CLAUDE.md`).
Neue Einträge über Vorlage H. Nächste freie ID: B-051.

**Spalten:** Typ = Feature / Fix / Inhalt / Umbau („Fix (Doku)“ = nur Dokumentation, „Fix (Test)“ = nur Prüfwerkzeuge). Nutzen und Aufwand: hoch/mittel/niedrig bzw. klein/mittel/groß, grobe **Schätzung**. Priorität: Must / Should / Could / Won't. Wann: Aufräum-Schritt (S4 …) oder „nach S9“. Status: offen, sofern nicht anders angegeben.
Quelle: A-xx / D-xx = `00-Ausgangslage.md`, K = Erfolgskriterium in `01`, E = Entscheidung in `07`.

In Schritt 3 erledigt: D-11 (Vision), D-15 (Entscheidungslog). D-01 teilweise erledigt durch E-034, Rest in B-040.
In Schritt 4 erledigt: B-009, B-010, B-011, B-015, B-017, B-019 (= D-02, D-03, D-04, D-06, D-13, D-18, D-20); B-016 Doku-Teil, B-026 geklärt. Neu aus dem Code-Abgleich: B-041 – B-050. B-008 nachträglich erledigt (Code.gs aus dem Chatverlauf vom 28.11. wiederhergestellt).

## 1. Fehler und Testlücken (Aufräumphase)
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-001 | Boss hängt in „Satz bauen“ (B1 · if-Sätze Typ 1), Lektion braucht bis 399 Schritte. Ursache klären: App-Fehler oder Grenze des simulierten Lerners | Fix | A-01 | hoch (Boss nicht abschließbar = Lernpfad blockiert) | mittel | Must | S5 Ursache, S6 Fix |
| B-002 | Rauchtest wertet „Modus nicht beendet“ als Fehler (Exit-Code 1) | Fix (Test) | A-02 | hoch (sonst bleibt B-001 unsichtbar) | klein | Must | S7 |
| B-003 | Neuladen schreibt alten Spielstand zurück (`visibilitychange`), auch nach `localStorage.clear()`/Import | Fix | A-03 | hoch (Datenrisiko bei Import/Profilwechsel) | mittel | Must | S5 prüfen, S6 Fix |
| B-004 | Rauchtest mit festem Zufalls-Seed, reproduzierbar | Fix (Test) | A-04 | mittel | klein | Must | S7 |
| B-005 | Fachliche Prüfungen im Rauchtest: Freischaltung, Wiederholung, Export → Import identisch, alter 2.4.0-Spielstand lädt, Offline-Start | Fix (Test) | A-05, D-14 | hoch | mittel | Must | S7 |
| B-006 | `tools/cdp.mjs`: Chrome-Pfad für Windows/macOS | Fix (Test) | A-06 | mittel (Tests auch am eigenen PC) | klein | Should | S7 |
| B-023 | Liga-Sicherheit bewerten: beschreibbare Apps-Script-URL, PIN, Einladungslink; Folgen für öffentliches Repo und Kennzahlen (E-030). Ergänzung S4: B-046 | Fix | A-12, PP-Risiken | hoch | mittel | Must | S5 |

## 2. Dokumentation und fehlende Dateien
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-008 | `backend/Code.gs` ins Repo (Nutzer liefert die Datei aus dem Apps-Script-Editor) | Fix | A-08, D-08 | hoch (Liga-Schnittstelle sonst nicht dokumentier- und prüfbar; Voraussetzung für B-027) | klein | Must | **erledigt** 29.11. (S4): aus dem Chatverlauf vom 28.11. wiederhergestellt, nie bereitgestellt (`backend/README.md`); `04` Abschnitt 8 vollständig |
| B-010 | `CLAUDE.md` und `04`: „Dateien aus dem Artifact lesen“ → Repo ist einzige Quelle | Fix (Doku) | D-02 | hoch (führt jeden neuen Chat auf alte Kopien) | klein | Must | S4 – **erledigt** (CLAUDE.md, 04) |
| B-011 | Abschluss-Ablauf in `09` und `06` auf Git umstellen (Branch → Tests → Merge → Tag); klären, ob das Artifact noch nachgezogen wird | Fix (Doku) | D-03, D-04, A-11 | mittel | klein | Must | S4 – **erledigt** (09, 06; Artifact nur noch bei Release, zuletzt S9) |
| B-012 | **Hosting-Entscheidung:** GitHub Pages ist bei privatem Repo mit Free-Konto nicht verfügbar. Optionen: (a) Repo nach S5 öffentlich, Liga-URL bleibt draußen; (b) privates Quell-Repo + öffentliches Pages-Repo nur mit App-Dateien; (c) bezahltes Konto – verstößt gegen „keine Kosten“ | Fix (Entscheidung) | D-05, E-018, E-020 | hoch (ohne Hosting kein Pilot außer per Ordner) | klein | Must | nach S5 entscheiden |
| B-015 | Boss: „alle Einheiten“ vs. „Pflicht-Einheiten“ am Code klären, Doku angleichen | Fix (Doku) | D-18 | niedrig | klein | Should | S4 – **erledigt**: Pflicht-Einheiten, Extras zählen nicht (02, 03 F-030) |
| B-016 | Rubrik `pruefung` („Prüfung & Zertifikat“): steht im Konflikt mit Nicht-Ziel E-033. Verhalten im Lernpfad dokumentieren (S4), dann entscheiden: entfernen oder umbenennen (z. B. „Mehr Grammatik & Fehlersuche“) | Umbau | D-19, E-033 | mittel | klein | Should | S4 Doku **erledigt** (03 F-027, 06); Entscheidung offen |
| B-017 | „Tagesziel = 30 XP/Minute“ eindeutig formulieren (Code: `goal.minutes × 30`) | Fix (Doku) | D-20 | niedrig | klein | Could | S4 – **erledigt** (03 F-045) |
| B-026 | Spielstand enthält `goal.date` trotz „kein Zieldatum“ (E-013): ungenutzter Rest oder aktiv? **Geklärt S4:** nur in `F.defState`, nirgends gelesen oder geschrieben = ungenutzter Rest. Entfernen mit B-044 | Fix | E-013 | niedrig | klein | Should | S4 geprüft, Entfernen S8 (B-044) |
| B-019 | `03`/`04` als Ist-Zustand aus dem Code (F-IDs, localStorage, Migration, Liga-Schnittstelle) | Fix (Doku) | D-13 | hoch | groß | Must | S4 – **erledigt** (03, 04; Liga-Backend-Teil wartet auf B-008) |
| B-020 | `09` vollständig: Testfälle je Modus, Release-Checkliste mit echtem Handy, Gesamtbefehl | Fix (Doku) | D-14 | hoch | mittel | Must | S7 (= Schritt 7) |
| B-014 | Regel „keine Zeilen über 120 Zeichen außer HTML-Vorlagen“ vs. 257 längere Zeilen: Regel oder Code anpassen | Fix | D-10 | niedrig | klein | Could | S5 bewerten, S8 umsetzen |
| B-007 | `.prettierrc.json` fehlt, anlegen (Zeilenbreite 120) | Fix | A-07, D-07 | niedrig | klein | Should | S8 (vor dem Umbau) |
| B-009 | `09`: „37 Hinweise“ → 39 | Fix (Doku) | A-09, D-06 | niedrig | klein | Could | S4 – **erledigt** (in S4 erneut 39 gemessen) |
| B-013 | Doppelte Regeln Projektplan ↔ `CLAUDE.md` (Feature-Sperre, Grundregeln, Versionsregel): Projektplan verweist nur noch | Fix (Doku) | D-09, D-21 | mittel | klein | Should | S9 |
| B-040 | `CLAUDE.md` liegt doppelt (Repo + Claude-Projekt, E-034): Regel festlegen, wer die Projekt-Kopie wann nachzieht (z. B. am Ende jedes Schritts per Vorlage G) | Fix (Doku) | D-01, E-034 | mittel (sonst laufen zwei Anweisungen auseinander) | klein | Should | ab sofort, je Vorlage G |
| B-021 | CHANGELOG 2.0–2.3 genauer zuordnen | Fix (Doku) | D-16, D-17 | niedrig | – | Won't | nicht rekonstruierbar ohne Historie |
| B-018 | `05-Design`: Schrift, Komponenten, Screens, Barrierefreiheit | Fix (Doku) | D-12 | mittel | mittel | Could | mit B-037 |

## 3. Umbau
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-024 | Architektur Stufe 2: `session.js` (2.334 Z.) in `session-core.js`, `tasks.js`, `vocab-logic.js`, `modes.js` aufteilen, `views.js` nach Reitern, Spielstand-Schema `S.v` mit Migration und Test. Reiner Umbau ohne Funktionsänderung | Umbau | A-13, altes Backlog | hoch (Wartbarkeit, Fehler zuordenbar) | groß | Must | S8 (= Schritt 8) |

## 4. Messbarkeit der Vision (nach S9 zuerst)
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-027 | **Kennzahlen erfassen und übertragen:** Tagesprotokoll (K1), Leitner-Zähler (K2), Boss-Zeitstempel/Versuche (K3), Zähler gespielter Aufgaben-IDs (K4); lokal speichern, mit Liga-Sync an die eigene Tabelle; Hinweis in der App, was übertragen wird; Migration des Spielstands. Braucht B-008 und angepasstes `Code.gs` | Feature | K1–K4, E-030 | hoch (ohne das ist kein Erfolgskriterium prüfbar) | mittel | Must | 1. Feature nach S9 |
| B-029 | **Knopf „Fehler melden“** an jeder Aufgabe (Aufgaben-ID, eigene Antwort, Kommentar) → Tabelle | Feature | K4 | hoch (Inhaltsqualität im Pilot) | klein–mittel | Must | mit B-027 |

## 5. Lernen und Inhalte
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-022 | 39 `check-content`-Hinweise bereinigen: Zusatzbedeutungen gehen verloren (`to turn down` „leiser stellen“, `to give up`, `to spend`, `to deal with` …) | Inhalt | `00` Abschn. 2 | mittel (falsche/unvollständige Lösungen, K4) | klein–mittel | Should | nach S9 (in S6 nur, wenn Audit „hoch“ einstuft) |
| B-030 | **Hörtexte** pro Stufe mit Verständnisfragen (Browser-Sprachausgabe, kostenlos, offline) | Feature + Inhalt | altes Backlog | hoch (größte inhaltliche Lücke) | groß | Should | nach B-027/Pilot |
| B-031 | Grammatik: mehr Produktion (`g`, `t`, `e`, `s`) in neuen Themen, heute ca. 50 % Auswahl | Inhalt | altes Backlog | mittel–hoch (K2/K3) | mittel | Should | nach S9 |
| B-033 | Mehr Lesetexte je Stufe (heute 15 für 15 Stufen) | Inhalt | altes Backlog | mittel | mittel | Should | nach S9 |
| B-035 | C1-Wortschatz ausbauen | Inhalt | altes Backlog | mittel (Zielgruppe bis C1) | mittel | Could | nach S9 |
| B-036 | Technik-/Ingenieur-Sets erweitern (heute klein) | Inhalt | altes Backlog | niedrig–mittel (nur Extra-Rubrik) | klein | Could | nach S9 |
| B-032 | Sprechen: geführte Rollenspiele mit festen Dialogbäumen + Spracherkennung des Browsers. **KI-Variante ausgeschlossen** (E-031). Vorher prüfen: Spracherkennung im Browser ist je nach Browser an einen Online-Dienst gebunden – Konflikt mit „offline“/„keine Dienste Dritter“ möglich | Feature | altes Backlog, N | mittel | groß | Could | nach S9, nach B-030 |
| B-034 | Prüfungsformat (Cambridge/TOEIC) | Inhalt | altes Backlog | – | – | Won't | Nicht-Ziel (E-033) |

## 6. Spiel und Oberfläche
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-037 | **Weltkarte / Level Progression Map:** heutigen Lernpfad (Stufen, Bosse) zur Weltkarte ausbauen. Vor dem Bau festlegen, was über den heutigen Lernpfad hinausgeht (Akzeptanzkriterien), damit es kein reines Design-Projekt wird | Feature | Vision (Kernversprechen) | mittel (Motivation, K1) | mittel–groß | Should | nach Pilot |
| B-038 | Liga zeigt echte Gesichter: `Code.gs` speichert Spalte `av` und gibt sie in `board` zurück. **Bestätigt S4:** `av` fehlt in `players` und `board` | Fix | D-08, `04` Liga | niedrig | klein | Could | mit B-027 (gleiche Datei) |
| B-039 | Weitere Sprache (z. B. Spanisch) | Feature + Inhalt | E-006 | niedrig (jetzt) | groß | Could | frühestens nach Erreichen von K1–K4 |

## 7. Neu aus Schritt 4 (Abweichungen Code ↔ Doku, Funde beim Code-Abgleich)
Regel aus Schritt 4: Code gilt, Doku beschreibt den Code; jede Abweichung steht hier. Bewertung der Schwere im Audit (S5).

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-041 | **Endboss-Fragenzahl:** App-Text, `02` und E-026 nennen 24 Fragen, Code liefert mit dem heutigen Lernpfad höchstens 21 (C1: 16), weil je Stufe max. 4 Grammatik + 2 Wortschatz + 1 Lesen zu je 1 Frage gezogen werden. Entscheiden: Text an Code oder Code an 24 | Fix | `03` F-031 | mittel (Erwartung „24“ stimmt nicht, 80-%-Hürde in Treffern anders) | klein | Should | S5 bewerten, S6 |
| B-042 | **Tagesduell 97 statt 100 Punkte:** 2×6 + 3×8 + 3×11 + 2×14 = 97; Code-Kommentar sagt 100. Abzeichen „Duellant“ (100 Punkte) dadurch **nicht erreichbar** | Fix | `03` F-056, F-048 | mittel (Abzeichen kaputt) | klein | Should | S5, S6 |
| B-043 | **Tagesduell nicht für alle gleich:** Aufgaben sind fest, aber Reihenfolge der Optionen und Vokabel-Ablenker sind je Gerät zufällig (Kommentar im Code behauptet das Gegenteil). Fairness des Vergleichs | Fix | `03` F-056 | niedrig–mittel | klein | Could | S5 bewerten |
| B-044 | **Toter Code und ungenutzte Spielstandfelder:** `F.startLevelTestOld` (Modus `test`), `S.open` (gelesen, nie geschrieben), `plevel`, `goal.date` (B-026), `league.joined`/`joinWeek`, `S.v` (nie ausgewertet), `q.recall` (nie gesetzt), Bedingung `… && false` in `record`, Zweige `g`/`t` in `hintTarget` ohne Tipp-Knopf, Parameter `final` in `standings`, Kommentar „Blöcke à 4“ in der Einstufung (Code: 5 + Nachprüf-Block 4) | Umbau | `04` Abschn. 3, 5 | mittel (Wartbarkeit, falsche Fährten) | klein | Should | S5 bestätigen, S8 entfernen (mit B-024, Migration für Felder) |
| B-045 | **Spielstand überschreiben ohne Rückfrage:** „Sicherung laden“ und „Profil von anderem Gerät laden“ ersetzen ein lokales Profil gleicher ID ohne Rückfrage und ohne Vergleich (`updatedAt`); `F.migrate` läuft erst beim nächsten Login. Zusammen mit B-003 prüfen | Fix | `03` F-061, F-076 | hoch (Datenverlust möglich) | klein–mittel | Must | S5 prüfen |
| B-046 | **PIN-Hash als Zugangsschlüssel:** App sendet den Hash bei `push`/`pull`/`setpin` und im mitgesendeten `state`; wer den Hash kennt, braucht die PIN nicht. 4–6 Ziffern mit bekannter ID schnell durchprobierbar. Teil von B-023. **Bestätigt S4 am Code.gs:** Server vergleicht den Hash als Text und bremst Fehlversuche nicht | Fix | `04` Abschn. 9 | hoch (Liga-Sicherheit, öffentliches Repo B-012) | mittel | Must | S5 (mit B-023) |
| B-047 | **Abbruch einer Runde:** Leitner-Bewertungen werden je Antwort gesetzt; Runde mit ≤ 2 Antworten oder Boss-Abbruch endet ohne Ergebnis, die Bewertungen bleiben (im Speicher, gespeichert beim nächsten Speichern). Prüfen, ob gewollt | Fix | `03` F-016 | niedrig | klein | Could | S5 prüfen |
| B-048 | **Niveau-Felder können auseinanderlaufen:** „Einstufung wiederholen“ setzt `level` neu, `maxLevel` sinkt nie → `level` < `maxLevel` möglich (Wortschatz-Check, Hörtraining, Liga-Kurzwert nutzen `level`, Lernpfad `maxLevel`). Ziel-Niveau im Profil auch unter dem aktuellen Niveau wählbar | Fix | `03` F-064, `04` Abschn. 5 | niedrig | klein | Could | S5 prüfen |
| B-049 | **Profile ohne PIN sind offen:** `Code.gs` prüft die PIN nur, wenn eine gespeichert ist. Profile ohne PIN (z. B. Liga erst nach der Einrichtung verbunden; Hinweis „Bitte PIN setzen“ ist nur ein Toast) können von jedem mit der Liga-URL per `pull` gelesen, per `push` überschrieben und per `setpin` übernommen werden. IDs stehen in `board`. Gehört zu B-023 | Fix | `04` Abschn. 8, 9 | hoch (Spielstand-Übernahme) | klein | Must | S5 (mit B-023) |
| B-050 | **Liga nie live in Betrieb:** keine Tabelle, keine Bereitstellung, `Code.gs` nur gegen Nachbau getestet. Vor dem Pilot: nach Audit-Fixes Tabelle einrichten, echter Test mit 2 Geräten (Push, Board, Duell, Profil laden, falsche PIN), Ergebnis in `09` | Fix (Test) | `backend/README.md` | hoch (Pilot setzt Liga voraus, K1-Messung über Sync B-027) | klein–mittel | Must | nach S6, vor dem Pilot |

## Vorgeschlagene Reihenfolge

| Phase | Einträge | Begründung |
|---|---|---|
| 0. Vor Schritt 4 | B-008 | `Code.gs` ist Teil der Liga-Schnittstelle, die Schritt 4 dokumentieren soll. Ohne die Datei bleibt `04` unvollständig. Kostet dich 5 Minuten. |
| 1. Schritt 4 | B-010, B-011 zuerst, dann B-019 mit B-015, B-016 (Doku-Teil), B-017, B-026, B-009 | B-010/B-011 zuerst, weil sie jeden weiteren Chat falsch anleiten (Artifact statt Repo). Die übrigen sind Fragen, die man beim Lesen des Codes ohnehin beantwortet. |
| 2. Schritt 5 | B-001, B-003 (Ursache), B-023 mit B-046 und B-049, B-045, B-014; B-041 – B-044, B-047, B-048 bewerten; danach B-012 entscheiden | B-001/B-003 sind die einzigen bekannten Fehler mit Wirkung auf Nutzer (blockierter Boss, Datenverlust). Die Hosting-Entscheidung hängt an der Liga-Bewertung aus B-023. |
| 3. Schritt 6 | Fixes zu B-001, B-003 (+ was das Audit als kritisch/hoch einstuft) | Erst Fundament, bevor Tests darauf festgeschrieben werden. |
| 4. Schritt 7 | B-002, B-004, B-005, B-020, B-006 | Ohne B-002/B-004 ist der Rauchtest als Schutz für den Umbau unzuverlässig. |
| 5. Schritt 8 | B-007, dann B-024 mit B-044 | Prettier-Konfiguration vor dem Umbau, sonst entstehen Formatierungs-Diffs, die echte Änderungen verdecken. |
| 6. Schritt 9 | B-013, B-040 | Doppelte Anweisungen beim Übergang beseitigen. |
| 7. Erstes Feature | **B-027 + B-029** | Ohne Messung sind K1–K4 nicht prüfbar, und kein späteres Feature lässt sich bewerten. **Weicht vom Projektplan ab** (dort: Hörtexte zuerst). |
| 8. Pilot | 2–4 Personen, 4 Wochen, gegen K1–K4 | Pilot erst mit Messung. Ein Pilot nach Schritt 7 ohne B-027 liefert nur Meinungen. |
| 9. Danach | B-022, B-031, B-030, B-037, B-033, B-035, B-036, B-038, B-032 | Inhaltskorrektur (B-022) und Produktion (B-031) sind klein und wirken direkt auf K2/K4. Hörtexte als großer Lernbaustein danach. Weltkarte erst, wenn der Pilot zeigt, ob Dranbleiben (K1) das Problem ist. Sonst wiederholt sich „Features vor Fundament“. |
