# 08 – Backlog

Stand: 02.12.2026, Aufräum-Schritt 7 erledigt (2.4.9); vorher Schritt 5 (Audit, `10-Audit.md`). Alles, was keinem Aufräum-Schritt zugeordnet ist, bleibt bis Schritt 9 gesperrt (Feature-Sperre, `CLAUDE.md`).
Neue Einträge über Vorlage H. Nächste freie ID: B-126.

**Spalten:** Typ = Feature / Fix / Inhalt / Umbau („Fix (Doku)“ = nur Dokumentation, „Fix (Test)“ = nur Prüfwerkzeuge). Nutzen und Aufwand: hoch/mittel/niedrig bzw. klein/mittel/groß, grobe **Schätzung**. Priorität: Must / Should / Could / Won't. Wann: Aufräum-Schritt (S4 …) oder „nach S9“. Status: offen, sofern nicht anders angegeben.
Quelle: A-xx / D-xx = `00-Ausgangslage.md`, K = Erfolgskriterium in `01`, E = Entscheidung in `07`.

In Schritt 3 erledigt: D-11 (Vision), D-15 (Entscheidungslog). D-01 teilweise erledigt durch E-034, Rest in B-040.
In Schritt 4 erledigt: B-009, B-010, B-011, B-015, B-017, B-019 (= D-02, D-03, D-04, D-06, D-13, D-18, D-20); B-016 Doku-Teil, B-026 geklärt. Neu aus dem Code-Abgleich: B-041 – B-050. B-008 nachträglich erledigt (Code.gs aus dem Chatverlauf vom 28.11. wiederhergestellt).
Fix-Liste S6 freigegeben (E-036). In Schritt 5 bewertet: B-001, B-003, B-014, B-023, B-041 – B-049 (Ergebnis je Eintrag unten, Details in `10-Audit.md`). Neu aus dem Audit: B-051 – B-073 (Abschnitt 8). Spalte „Schwere“ (kritisch/hoch/mittel/niedrig) steht in `10`.

## 1. Fehler und Testlücken (Aufräumphase)
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-001 | Boss hängt in „Satz bauen“ (B1 · if-Sätze Typ 1), Lektion braucht bis 399 Schritte. **Geklärt S5:** kein App-Fehler, Grenze des simulierten Lerners (Zufallsklicks, 8 Wörter ≈ 300, 10 ≈ 1.200 Klicks). Echter Nachbarfehler: B-051 | Fix (Test) | A-01 | hoch (verdeckt echte Hänger) | klein | Must | **erledigt 2.4.9** (Lerner legt Sätze gezielt, Pfad „B-001 Satz bauen“) |
| B-002 | Rauchtest wertet „Modus nicht beendet“ als Fehler (Exit-Code 1) | Fix (Test) | A-02 | hoch (sonst bleibt B-001 unsichtbar) | klein | Must | **erledigt 2.4.9** (nicht beendet oder über Schrittgrenze = rot) |
| B-003 | Neuladen schreibt alten Spielstand zurück (`visibilitychange`), auch nach `localStorage.clear()`/Import. **Bestätigt S5, kritisch:** jeder Tab/jede App-Instanz mit altem Stand im Speicher überschreibt beim Verlassen den neueren Stand (Tab + installierte App). Fix: `updatedAt` vor dem Schreiben vergleichen, `storage`-Ereignis **Umgesetzt 2.4.4** (S6, Revision je Spielstand, Branch `fix/B-003-060`, Merge nach Review) | Fix | A-03 | hoch (stiller Datenverlust) | mittel | Must | S6 (mit B-060) |
| B-004 | Rauchtest mit festem Zufalls-Seed, reproduzierbar | Fix (Test) | A-04 | mittel | klein | Must | **erledigt 2.4.9** (Seed + feste Startzeit, Fingerabdruck) |
| B-005 | Fachliche Prüfungen im Rauchtest: Freischaltung, Wiederholung, Export → Import identisch, alter 2.4.0-Spielstand lädt, Offline-Start | Fix (Test) | A-05, D-14 | hoch | mittel | Must | **erledigt 2.4.9** (Export → Import, Offline-Start; Freischaltung/Wiederholung über Fingerabdruck; alter Spielstand entfällt bis Start-Release, E-042) |
| B-006 | `tools/cdp.mjs`: Chrome-Pfad für Windows/macOS | Fix (Test) | A-06 | mittel (Tests auch am eigenen PC) | klein | Should | **erledigt 2.4.9** (`findChrome`, `CHROME_PATH`; Windows/macOS nur simuliert, Gerätetest in `09`) |
| B-023 | Liga-Sicherheit bewerten: beschreibbare Apps-Script-URL, PIN, Einladungslink; Folgen für öffentliches Repo und Kennzahlen (E-030). **Erledigt S5** (`10` Abschnitt 4): Liga so nicht in Betrieb nehmen; Folge-Einträge B-046, B-049, B-052, B-053, B-054, B-057, B-062, B-063 | Fix | A-12, PP-Risiken | hoch | mittel | Must | **erledigt** (Bewertung) |

## 2. Dokumentation und fehlende Dateien
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-008 | `backend/Code.gs` ins Repo (Nutzer liefert die Datei aus dem Apps-Script-Editor) | Fix | A-08, D-08 | hoch (Liga-Schnittstelle sonst nicht dokumentier- und prüfbar; Voraussetzung für B-027) | klein | Must | **erledigt** 29.11. (S4): aus dem Chatverlauf vom 28.11. wiederhergestellt, nie bereitgestellt (`backend/README.md`); `04` Abschnitt 8 vollständig |
| B-010 | `CLAUDE.md` und `04`: „Dateien aus dem Artifact lesen“ → Repo ist einzige Quelle | Fix (Doku) | D-02 | hoch (führt jeden neuen Chat auf alte Kopien) | klein | Must | S4 – **erledigt** (CLAUDE.md, 04) |
| B-011 | Abschluss-Ablauf in `09` und `06` auf Git umstellen (Branch → Tests → Merge → Tag); klären, ob das Artifact noch nachgezogen wird | Fix (Doku) | D-03, D-04, A-11 | mittel | klein | Must | S4 – **erledigt** (09, 06; Artifact nur noch bei Release, zuletzt S9) |
| B-012 | **Hosting-Entscheidung:** GitHub Pages ist bei privatem Repo mit Free-Konto nicht verfügbar. Optionen: (a) Repo nach S5 öffentlich, Liga-URL bleibt draußen; (b) privates Quell-Repo + öffentliches Pages-Repo nur mit App-Dateien; (c) bezahltes Konto – verstößt gegen „keine Kosten“ | Fix (Entscheidung) | D-05, E-018, E-020 | hoch (ohne Hosting kein Pilot außer per Ordner) | klein | Must | **entschieden S5 (E-035):** (a) öffentlich + GitHub Pages, umschalten nach Merge des Liga-Blocks (S6), spätestens S9 |
| B-015 | Boss: „alle Einheiten“ vs. „Pflicht-Einheiten“ am Code klären, Doku angleichen | Fix (Doku) | D-18 | niedrig | klein | Should | S4 – **erledigt**: Pflicht-Einheiten, Extras zählen nicht (02, 03 F-030) |
| B-016 | Rubrik `pruefung` („Prüfung & Zertifikat“): steht im Konflikt mit Nicht-Ziel E-033. Verhalten im Lernpfad dokumentieren (S4), dann entscheiden: entfernen oder umbenennen (z. B. „Mehr Grammatik & Fehlersuche“) | Umbau | D-19, E-033 | mittel | klein | Should | S4 Doku **erledigt** (03 F-027, 06); Entscheidung offen |
| B-017 | „Tagesziel = 30 XP/Minute“ eindeutig formulieren (Code: `goal.minutes × 30`) | Fix (Doku) | D-20 | niedrig | klein | Could | S4 – **erledigt** (03 F-045) |
| B-026 | Spielstand enthält `goal.date` trotz „kein Zieldatum“ (E-013): ungenutzter Rest oder aktiv? **Geklärt S4:** nur in `F.defState`, nirgends gelesen oder geschrieben = ungenutzter Rest. Entfernen mit B-044 | Fix | E-013 | niedrig | klein | Should | S4 geprüft, Entfernen S8 (B-044) |
| B-019 | `03`/`04` als Ist-Zustand aus dem Code (F-IDs, localStorage, Migration, Liga-Schnittstelle) | Fix (Doku) | D-13 | hoch | groß | Must | S4 – **erledigt** (03, 04; Liga-Backend-Teil wartet auf B-008) |
| B-020 | `09` vollständig: Testfälle je Modus, Release-Checkliste mit echtem Handy, Gesamtbefehl | Fix (Doku) | D-14 | hoch | mittel | Must | **erledigt 2.4.9** |
| B-014 | Regel „keine Zeilen über 120 Zeichen außer HTML-Vorlagen“ vs. 257 längere Zeilen: Regel oder Code anpassen. **Bewertet S5:** 182 davon Vorlagen, 75 sonstige → Regel um „Vorlagen ausgenommen“ ergänzen, Rest bricht Prettier (B-007) um | Fix | D-10 | niedrig | klein | Could | S8 |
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
| B-029 | **Erledigt 2.5.0** (22.12.2026). **Knopf „Fehler melden“** an jeder Aufgabe (Aufgaben-ID, eigene Antwort, Kommentar) → Tabelle | Feature | K4 | hoch (Inhaltsqualität im Pilot) | klein–mittel | Must | mit B-027 |

## 5. Lernen und Inhalte
| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-022 | 39 `check-content`-Hinweise bereinigen: Zusatzbedeutungen gehen verloren (`to turn down` „leiser stellen“, `to give up`, `to spend`, `to deal with` …) | Inhalt | `00` Abschn. 2 | mittel (falsche/unvollständige Lösungen, K4) | klein–mittel | Should | nach S9 (in S6 nur, wenn Audit „hoch“ einstuft) |
| B-030 | **Technik erledigt 2.5.0, Texte folgen.** **Hörtexte** pro Stufe mit Verständnisfragen (Browser-Sprachausgabe, kostenlos, offline) | Feature + Inhalt | altes Backlog | hoch (größte inhaltliche Lücke) | groß | Should | nach B-027/Pilot |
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
| B-038 | **Erledigt 2.11.0** (25.12.2026). Liga zeigt echte Gesichter: `Code.gs` speichert Spalte `av` und gibt sie in `board` zurück. **Bestätigt S4:** `av` fehlt in `players` und `board` | Fix | D-08, `04` Liga | niedrig | klein | Could | mit B-027 (gleiche Datei) |
| B-039 | Weitere Sprache (z. B. Spanisch) | Feature + Inhalt | E-006 | niedrig (jetzt) | groß | Could | frühestens nach Erreichen von K1–K4 |

## 7. Neu aus Schritt 4 (Abweichungen Code ↔ Doku, Funde beim Code-Abgleich)
Regel aus Schritt 4: Code gilt, Doku beschreibt den Code; jede Abweichung steht hier. Bewertung der Schwere im Audit (S5).

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-041 | **Endboss-Fragenzahl:** App-Text, `02` und E-026 nennen 24 Fragen, Code liefert mit dem heutigen Lernpfad höchstens 21 (C1: 16), weil je Stufe max. 4 Grammatik + 2 Wortschatz + 1 Lesen zu je 1 Frage gezogen werden. Entscheiden: Text an Code oder Code an 24 | Fix | `03` F-031 | mittel (Erwartung „24“ stimmt nicht, 80-%-Hürde in Treffern anders) | klein | Should | **Bewertet S5:** niedrig; Text an Code („bis zu 21“), S6 optional |
| B-042 | **Tagesduell 97 statt 100 Punkte:** 2×6 + 3×8 + 3×11 + 2×14 = 97; Code-Kommentar sagt 100. Abzeichen „Duellant“ (100 Punkte) dadurch **nicht erreichbar** | Fix | `03` F-056, F-048 | mittel (Abzeichen kaputt) | klein | Should | **Bestätigt S5:** niedrig; Abzeichen = alle 10 richtig, S6 optional |
| B-043 | **Tagesduell nicht für alle gleich:** Aufgaben sind fest, aber Reihenfolge der Optionen und Vokabel-Ablenker sind je Gerät zufällig (Kommentar im Code behauptet das Gegenteil). Fairness des Vergleichs | Fix | `03` F-056 | niedrig–mittel | klein | Could | **Bestätigt S5:** niedrig; Seed durchreichen, nach S9 |
| B-044 | **Toter Code und ungenutzte Spielstandfelder:** `F.startLevelTestOld` (Modus `test`), `S.open` (gelesen, nie geschrieben), `plevel`, `goal.date` (B-026), `league.joined`/`joinWeek`, `S.v` (nie ausgewertet), `q.recall` (nie gesetzt), Bedingung `… && false` in `record`, Zweige `g`/`t` in `hintTarget` ohne Tipp-Knopf, Parameter `final` in `standings`, Kommentar „Blöcke à 4“ in der Einstufung (Code: 5 + Nachprüf-Block 4) | Umbau | `04` Abschn. 3, 5 | mittel (Wartbarkeit, falsche Fährten) | klein | Should | **Bestätigt S5**, ergänzt um `F.startLevelTest`; S8 entfernen (mit B-024, Migration für Felder) |
| B-045 | **Spielstand überschreiben ohne Rückfrage:** „Sicherung laden“ und „Profil von anderem Gerät laden“ ersetzen ein lokales Profil gleicher ID ohne Rückfrage und ohne Vergleich (`updatedAt`); `F.migrate` läuft erst beim nächsten Login. **Bestätigt S5, ergänzt:** Datei ohne `id` überschreibt das aktive Profil, keine Strukturprüfung, älterer Tabellenstand gewinnt **Erledigt 2.4.5** (S6): Vergleich + Bestätigung, Strukturprüfung, ohne ID neues Profil, danach `afterLogin` | Fix | `03` F-061, F-076 | hoch (Datenverlust möglich) | klein–mittel | Must | S6 |
| B-046 | **PIN-Hash als Zugangsschlüssel:** App sendet den Hash bei `push`/`pull`/`setpin` und im mitgesendeten `state`; wer den Hash kennt, braucht die PIN nicht. 4–6 Ziffern mit bekannter ID schnell durchprobierbar. Teil von B-023. **Bestätigt S4 am Code.gs:** Server vergleicht den Hash als Text und bremst Fehlversuche nicht. **S5:** Hash auch in Sicherungsdatei; Fix: nicht im `state`/Export, Server-Salz, Fehlversuchssperre | Fix | `04` Abschn. 9 | hoch (Liga-Sicherheit) | mittel | Must | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-047 | **Abbruch einer Runde:** Leitner-Bewertungen werden je Antwort gesetzt; Runde mit ≤ 2 Antworten oder Boss-Abbruch endet ohne Ergebnis, die Bewertungen bleiben (im Speicher, gespeichert beim nächsten Speichern). Prüfen, ob gewollt. **Bewertet S5:** gewollt (jeder Abruf ist ein Lernereignis), nur in `03` F-016 als gewollt festhalten | Fix (Doku) | `03` F-016 | niedrig | klein | Won't (Code) | S6 Doku |
| B-048 | **Niveau-Felder können auseinanderlaufen:** „Einstufung wiederholen“ setzt `level` neu, `maxLevel` sinkt nie → `level` < `maxLevel` möglich (Wortschatz-Check, Hörtraining, Liga-Kurzwert nutzen `level`, Lernpfad `maxLevel`). Ziel-Niveau im Profil auch unter dem aktuellen Niveau wählbar. **Bestätigt S5**, Entscheidung offen | Fix | `03` F-064, `04` Abschn. 5 | niedrig | klein | Could | nach S9 |
| B-049 | **Profile ohne PIN sind offen:** `Code.gs` prüft die PIN nur, wenn eine gespeichert ist. Profile ohne PIN (z. B. Liga erst nach der Einrichtung verbunden; Hinweis „Bitte PIN setzen“ ist nur ein Toast) können von jedem mit der Liga-URL per `pull` gelesen, per `push` überschrieben und per `setpin` übernommen werden. IDs stehen in `board`. Gehört zu B-023. **Bestätigt S5** | Fix | `04` Abschn. 8, 9 | hoch (Spielstand-Übernahme) | klein | Must | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-050 | **Liga nie live in Betrieb:** keine Tabelle, keine Bereitstellung, `Code.gs` nur gegen Nachbau getestet. Vor dem Pilot: nach Audit-Fixes Tabelle einrichten, echter Test mit 2 Geräten (Push, Board, Duell, Profil laden, falsche PIN; seit 2.4.8 zusätzlich: Server-Salz wird angelegt, `computeHmacSha256Signature` liefert dieselbe Prüfsumme über Aufrufe, Sperre nach 5 Fehlversuchen greift, PIN festlegen/ändern auf zwei Geräten, Einladungslink-Rückfrage auf iPhone und Android), Ergebnis in `09` | Fix (Test) | `backend/README.md` | hoch (Pilot setzt Liga voraus, K1-Messung über Sync B-027) | klein–mittel | Must | nach S6, vor dem Pilot |

## 8. Neu aus Schritt 5 (Audit)
Details, Orte und Belege je Eintrag: `10-Audit.md`. Schwere in Klammern beim Titel.

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-051 | **(kritisch)** „Weiß ich nicht“ bei „Satz bauen“ wirft `TypeError`, Runde friert ein (Lektion, Boss). **Erledigt 2.4.1** (S6), Regressionstest im Rauchtest | Fix | `10` §2 | hoch | klein | Must | S6 |
| B-052 | **(kritisch)** `Code.gs`: Spielstand nur nach ID gesucht, PIN je (ID, Gruppe) → über fremde Gruppe jeden Spielstand lesen und überschreiben (am Nachbau bestätigt) | Fix | `10` §4 | hoch | klein | Must | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-053 | **(hoch)** Einladungslink übernimmt Liga-Adresse ohne Rückfrage; `script.google.com`-Prüfung schützt nicht vor fremden Skripten | Fix | `10` §4 | hoch | klein | Must | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-054 | **(hoch)** Ungeprüfte Werte im HTML: `color` (Liga, Import, Profilliste) roh in SVG, `it.g` roh in `fullSol` → Import-Pakete können Code im App-Kontext ausführen. **Erledigt 2.4.2** (S6), Regressionstest im Rauchtest | Fix | `10` §4 | hoch | klein | Must | S6 |
| B-055 | **(mittel)** „Ich hatte recht“ im Boss/Endboss → Boss beliebig gewinnbar, K3 unbrauchbar. **Entschieden (E-037): im Boss/Endboss abschalten.** **Erledigt 2.4.3** (S6) | Fix | `10` §2 | mittel | klein | Must | S6 |
| B-056 | **(mittel)** „Ich hatte recht“ setzt Leitner auf Stufe 2 (z. B. 5 → 2) und löscht Fehlerheft-Historie. **Erledigt 2.4.3** (S6) | Fix | `10` §2 | mittel | klein | Should | S6 |
| B-057 | **(mittel)** PIN-Änderung wird lokal übernommen, auch wenn `setpin` scheitert → jeder Push „PIN falsch“ | Fix | `10` §4 | mittel | klein | Should | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-058 | **(mittel)** Wochenabschluss: Server hält nur aktuelle Woche, Rollover vor dem Abruf → falsche Plätze/Auf-/Abstiege mit echten Mitspielern | Fix | `10` §5 | mittel | mittel | Should | nach S9, vor B-050 |
| B-059 | **(niedrig)** Tabelle ignoriert Ligastufe und Sprache, > 10 echte Spieler = > 10 Plätze. Entscheidung: Familien-Tabelle oder echte Stufen | Fix (Entscheidung) | `10` §5 | niedrig–mittel | klein–mittel | Could | nach S9 |
| B-060 | **(niedrig)** Push nach Profilwechsel setzt `sync.last`/Warteschlange im neuen Profil; Warteschlange nur für ein Profil **Umgesetzt 2.4.4** (S6, mit B-003) | Fix | `10` §3 | niedrig | klein | Should | S6 mit B-003 |
| B-061 | **(mittel)** `Code.gs` liest bei jedem Push ganze Blätter inkl. aller Spielstände; App sendet ganzen Stand alle 45 s → Zeitüberschreitungen wahrscheinlich. **2.4.8:** Server liest beim Speichern nur noch Spalten ID/Gruppe statt aller Spielstände (im Nachbau 15 × 162 KB: ~2,4 Mio. Zeichen weniger je Push); App sendet weiter den ganzen Stand – Rest offen | Fix | `10` §5 | mittel | klein–mittel | Should | nach S9, im Live-Test messen (B-050) |
| B-062 | **(mittel)** Server prüft Werte und Formate nicht (XP, Duell, `color`, `lang`, `lvl`; Formel-Schutz nur teilweise) | Fix | `10` §4 | mittel | klein | Should | **erledigt 2.4.8** (Liga-Block, E-043) |
| B-063 | **Erledigt 2.5.0** (22.12.2026). **(mittel)** Datenhinweis fehlt: ganzer Spielstand inkl. Fehlerheft-Antworten in der Tabelle, Besitzer sieht alles | Fix | `10` §4, E-030 | mittel | klein | Must | vor dem Pilot |
| B-064 | **(hoch)** Inhalts-IDs hängen an Position/Text (Aufgaben `thema:index`, Dialoge, Lesefragen, Vokabel-Slug, Auto-Sets) → Inhaltsänderungen verschieben/verwerfen Fortschritt. Fix: feste IDs = heutige IDs, Prüfung in `check-content`. **Erledigt 2.4.7** (S6): 640 feste `id` (= bisherige IDs), `tools/ids-frozen.json` (Aufgaben, Vokabeln + Sets), `check-content` + Selbsttest, Rauchtest-Pfad; Regeln `06` „Feste IDs“ | Fix | `10` §3 | hoch | mittel | Must | S6 (vor S7) |
| B-065 | **Erledigt 2.5.0** (22.12.2026). **(mittel)** Speichern scheitert still (`ls.set` → `false`); Safari-Löschung nach 7 Tagen ohne Installation; `storage.persist()` fehlt | Fix | `10` §3 | mittel | klein–mittel | Should | nach S9, vor dem Pilot |
| B-066 | **(mittel)** Spielstand ohne Schema/Typprüfung (`merge` zwei Ebenen) **E-042:** Schema + Migrationsmechanik bauen, aber keine Migration der Test-Spielstände; Test mit altem Spielstand erst für Stände ab Start-Release | Umbau | `10` §3 | mittel | in B-024 | Must | S8 (mit B-024) |
| B-067 | **(niedrig)** `check.js`: „were“ wird zu „we are“ (falsch akzeptiert, Tippfehler-Erkennung gestört) | Fix | `10` §2 | niedrig | klein | Could | nach S9 |
| B-068 | **(mittel)** Kontrast unter WCAG AA: Weiß auf Mint 2,5 : 1, Koralle 2,8 : 1, Rot 3,7 : 1; `--mute` auf `--sunk` 4,1 : 1 | Fix (Design) | `10` §8 | mittel | klein | Should | nach S9 mit B-018 (oder S6 nach Freigabe) |
| B-069 | **(mittel)** Screenreader: Toasts ohne `aria-live`, Aufgaben-Eingaben ohne Label, Farbfelder ohne Namen, Paare nur über Farbe/Ton | Fix | `10` §8 | mittel | klein | Should | (1)+(2) S6 optional, Rest nach S9 |
| B-070 | **(mittel)** Offline: `SHELL` von Hand gepflegt (Risiko S8), Lücken bei Erstinstallation still, 3-s-Start bei schlechtem Netz, Update lädt andere Tabs mitten in der Runde neu | Fix | `10` §6 | mittel | klein | Should | `SHELL`-Test **erledigt 2.4.9** (`check-shell.mjs`), Rest nach S9 |
| B-071 | **(hoch)** Logik ohne Tests (ergänzt aus Review B-003: `storage`-Ereignis mit zwei echten Seiten, beschädigter Spielstand, Speicher voll): Unit-Tests für `check.js`/`store.js`/`league.js`, `Code.gs`-Nachbau als Test, gezielte Rauchtest-Pfade (s + Weiß ich nicht, Override, zwei Tabs, Export/Import, Profilwechsel), Escaping-Test | Fix (Test) | `10` §10 | hoch | mittel–groß | Must | **Teil erledigt 2.4.9** (zwei echte Tabs, Export/Import, `SHELL`, Fingerabdruck); offen: Unit-Tests `check.js`, Speicher voll, beschädigter Stand → nach S9 |
| B-072 | **(niedrig)** Duplikate: Moduslisten 3×, Extra-Rubriken 2×, Duell-Punkte 2×, Regex-Escape, zwei `keydown`-Listener; doppelte Berechnungen je Ansicht | Umbau | `10` §7, §9 | niedrig | klein | Should | S8 |
| B-073 | **(niedrig)** Inhalt: zeitabhängige Zahl in `b2-nondef`, kleine Stilpunkte; Stichprobe nur 5 %, kein Muttersprachler | Inhalt | `10` §11 | niedrig | klein | Could | nach S9 mit B-022 |

## 9. Spielkonzept (Übergabe aus dem Claude-Projekt, 01.12.2026)
Grundlage: E-038, E-039, Spielkonzept-Fahrplan im Projektplan. `docs/01-Vision.md` erst nach SE1 ändern.

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-074 | Spielschicht in Architektur Stufe 2 vorbereiten (SE9): Lernlogik und Spielschicht trennen, Platz im Spielstand-Schema | Umbau | E-038 | hoch | mittel | Should | S8 |
| B-075 | Spielkonzept-Doku KS1–KS3 (Marktanalyse, Story-Skizzen, Story-Bibel), danach als `docs/11`–`13` ins Repo. **KS1 + KS2 erledigt 02.12.2026** (im Claude-Projekt, Ergebnisse in E-044, E-045, `01`, B-097–B-101); KS3 offen | Doku | E-038 | hoch | mittel | Must | vor P1 |
| B-076 | Spielwelt-Prototyp P1: eine Welt mit 6 Missionen, 3 Story-Gegenständen, 1 Boss, 1 Minigame | Feature | E-038 | hoch | groß | Should | nach Pilot 1 |
| B-077 | Charakter-Editor Version 1 (Umfang SE6) | Feature | E-038 | mittel | mittel | Should | mit P1 |
| B-078 | Minigames Version 1 (1–2 Stück, SE7) | Feature | E-038 | mittel | mittel | Should | mit P1 |
| B-079 | Pilot 2 mit Spielwelt gegen Pilot 1 (K1–K4) | Test | E-038 | hoch | mittel | Must | nach P1 |
| B-080 | Veröffentlichung prüfen (SE13–SE15) | – | E-039 | – | – | Won't (zurückgestellt) | nur auf ausdrücklichen Wunsch nach P2 |

## Vorgeschlagene Reihenfolge

| Phase | Einträge | Begründung |
|---|---|---|
| 0. Vor Schritt 4 | B-008 | `Code.gs` ist Teil der Liga-Schnittstelle, die Schritt 4 dokumentieren soll. Ohne die Datei bleibt `04` unvollständig. Kostet dich 5 Minuten. |
| 1. Schritt 4 | B-010, B-011 zuerst, dann B-019 mit B-015, B-016 (Doku-Teil), B-017, B-026, B-009 | B-010/B-011 zuerst, weil sie jeden weiteren Chat falsch anleiten (Artifact statt Repo). Die übrigen sind Fragen, die man beim Lesen des Codes ohnehin beantwortet. |
| 2. Schritt 5 | **erledigt** (`10-Audit.md`): B-001, B-003, B-023, B-014, B-041 – B-049 bewertet, B-051 – B-073 neu; B-012 vorbereitet | – |
| 3. Schritt 6 | Vorschlag aus `10` §12: B-051 → B-003 + B-060 → B-045 → B-054 → B-064 → Liga-Block (B-052, B-049, B-046, B-053, B-057, B-062) → B-055 + B-056; optional B-041, B-042, B-069 (1)+(2) | Erst kritische Datenfehler, dann IDs festschreiben (vor S7-Testdateien), dann Liga als ein Block in denselben Dateien. |
| 4. Schritt 7 | B-001, B-002, B-004, B-005, B-020, B-006, B-071, `SHELL`-Test aus B-070, B-089 (WebKit), B-084 falls nicht im Liga-Block | Ohne B-002/B-004 ist der Rauchtest als Schutz für den Umbau unzuverlässig. |
| 5. Schritt 8 | B-007, dann B-024 mit B-044, B-066, B-072, B-014, B-074, B-088; Speicher-Schicht mit Revision und Schnittstelle für Online-Abgleich (E-041) | Prettier-Konfiguration vor dem Umbau, sonst entstehen Formatierungs-Diffs, die echte Änderungen verdecken. |
| 6. Schritt 9 | B-013, B-040 | Doppelte Anweisungen beim Übergang beseitigen. |
| 7. Erstes Feature | **B-027 + B-029**, zusammen mit **B-083** (Online-Spielstand, E-041); B-082 | Ohne Messung sind K1–K4 nicht prüfbar, und kein späteres Feature lässt sich bewerten. **Weicht vom Projektplan ab** (dort: Hörtexte zuerst). |
| 8. Pilot | Vorher: **B-101** (gelernt erst nach mehreren Tagen), B-063, B-065; Liga nur einrichten (B-050 = Checkliste `09`), B-058/B-059/B-061 nur bei echtem Problem (E-046). Dann 2–4 Personen, 4 Wochen, gegen K1–K4 | Pilot erst mit Messung. Ein Pilot nach Schritt 7 ohne B-027 liefert nur Meinungen. |
| 9. Danach | B-022, B-031, B-030, B-037, B-033, B-035, B-036, B-038, B-032 | Inhaltskorrektur (B-022) und Produktion (B-031) sind klein und wirken direkt auf K2/K4. Hörtexte als großer Lernbaustein danach. Weltkarte erst, wenn der Pilot zeigt, ob Dranbleiben (K1) das Problem ist. Sonst wiederholt sich „Features vor Fundament“. |

## 10. Mobil und Online-Spielstand (01.12.2026)
Grundlage: E-040, E-041, `04` Abschnitt 11. Quelle der Vorgabe: `claude/Fluenta-Mobil-Vorgaben.md` (Claude-Projekt). Einträge B-086 – B-089 aus der Prüfung des Codes gegen die Mobil-Regeln am 01.12.2026.

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-081 | Mobil-Regeln, E-040, E-041 in `docs/`, `CLAUDE.md`, README und Projektplan übernehmen. **Erledigt 01.12.2026** (S6) | Doku | Vorgabe | hoch | klein | Must | S6 |
| B-082 | **Erledigt 2.5.0** (22.12.2026). Mobil-Paket: Installationsanleitung iOS/Android in der App (inkl. Hinweis: auf iOS Profil erst **in** der Home-Bildschirm-App anlegen, Safari-Daten werden nicht übernommen), `navigator.storage.persist()` | Feature | Vorgabe, `04` §11 | mittel | klein | Should | nach S9 |
| B-083 | **Erledigt 2.11.0** (25.12.2026). Online-Spielstand: Anmeldung auf neuem Gerät (Profil + Geheimnis), Laden/Hochladen, Konfliktregel über Revision, Wiederherstellungscode. Grundlage seit 2.4.8: Geräteschlüssel + `login` (E-043), `srvRev` je Spielstand (noch ohne Prüfung). Offen: Laden einer Sicherung auf neuem Gerät + Anmelden überträgt danach den Gerätestand ohne Vergleich mit dem Server-Stand | Feature | E-041 | hoch | groß | Must | nach S9, mit B-027/B-029, vor Pilot 1 |
| B-084 | Größe und Grenzen der Google-Tabelle für Spielstände messen (Zellgröße, Apps-Script-Kontingente, Last 10–15 Personen, mit B-061) | Prüfung | E-041 | hoch | klein | Must | **erledigt 2.4.8** (Messung `04` §8: ungünstig ~162 KB je Profil = 4 Zellen, weit unter den Grenzen; Live-Werte in B-050) |
| B-085 | Android-APK / iOS-App per Capacitor | Feature | E-040 | – | – | Won't (zurückgestellt) | nur falls die Web-App im Pilot nicht reicht |
| B-086 | Touch-Ziele unter 44 px (gemessen 390 px Breite, 01.12.2026): Profilbild oben 34 px, kleine Lautsprecher 34 px, Schalter Ton/Vorlesen 24 px, viele Textknöpfe und Chips 40–42 px (`#fDunno`, `#fRule`, `#fOver`, `#hint`, `#goRev`, `.chip` …) **Erledigt 2.4.6** (S6, Entscheidung Nutzer 01.12.2026) | Fix (Design) | Mobil-Regel 5 | mittel | klein | Should | Entscheidung Nutzer: S6 (Fix) oder S8 |
| B-087 | Spracherkennung (`speak`, „Aussprache“): in der **iOS-Home-Bildschirm-App laut Quellen nicht verfügbar** (in Safari ja) – Erkennung, ob sie wirklich funktioniert, statt nur Vorhandensein prüfen; in **Android Chrome** geht das Audio an Googles Server (Dienst Dritter, Konflikt mit E-018/E-030, Datenschutz). Entscheidung SE11 vorziehen | Fix + Entscheidung | Mobil-Regel 1, SE11 | mittel | klein | Should | Entscheidung vor S9, Gerätetest |
| B-088 | `content.js` greift für importierte Pakete (`fluenta.custom.*`) direkt auf `localStorage` zu – Verstoß gegen Mobil-Regel 2 (Speicher nur über eine Stelle) | Umbau | Mobil-Regel 2 | niedrig | klein | Should | S8 |
| B-089 | Rauchtest zusätzlich mit WebKit-Engine (z. B. Playwright als reines Entwicklungswerkzeug in `tools/`, nicht in der App). Entscheidung nötig: E-009 verbietet Bibliotheken für die App; für Testwerkzeuge ist es nicht geregelt | Fix (Test) | Mobil-Regel 7 | mittel | klein | Should | **entschieden E-047:** nicht einbauen; echtes iPhone in der Release-Checkliste |
| B-095 | **PIN gegenüber fremder Liga:** Ein Einladungslink zu einem fremden Skript bekommt beim Anlegen die PIN-Prüfsumme und kann daraus die 6-stellige PIN zurückrechnen (10⁶ Möglichkeiten). Schlüssel und Prüfsumme sind seit dem Review an die Liga gebunden, die PIN selbst nicht. Mögliche Abhilfe: langsame Ableitung (PBKDF2 mit vielen Runden) bremst nur, löst nicht; echte Lösung wäre ein PAKE-Verfahren (zu groß für die Familien-Liga). Bis dahin: Rückfrage beim Einladungslink, Hinweis „keine wichtige PIN“. Gefunden im Review Liga-Block (Befund 3) | Risiko | `04` §9 | niedrig–mittel | – | Could | bewusst akzeptiert |
| B-096 | **Toter Schlüsselplatz nach „Profil laden“ mit Abbruch:** Der Server nimmt den Schlüssel beim erfolgreichen `login` auf; bricht der Nutzer die Übernahme danach ab, belegt der (nirgends gespeicherte) Schlüssel einen der 5 Plätze, bis er herausfällt. Harmlos, aber nach mehreren Abbrüchen fällt ein echtes Gerät heraus. Abhilfe mit B-094 (Geräte verwalten) | Fix | Review Liga-Block | niedrig | klein | Could | mit B-094 |
| B-094 | **Teilweise 2.11.0** (Einladungslink einfügen). Liga-Geräte verwalten: Gerät abmelden (Schlüssel entziehen, z. B. verlorenes Handy) und Profil auf dem Server löschen; heute nur durch den Tabellenbesitzer (Zeile löschen, Spalte `keys` leeren). Dazu: `#join`-Link öffnet auf iOS Safari statt der Home-Bildschirm-App – Liga dort von Hand eintragen (Hinweis in B-082) | Feature | Liga-Block, E-043 | mittel | klein–mittel | Should | mit B-083 |

## 11. Aus dem Review B-003/B-060 (01.12.2026)
Review in eigenem Chat, Urteil „mergen nach kleiner Nachbesserung“. Pflichtpunkte erledigt in 2.4.4 (Absturz bei offener Lektion, Gerätetest in `09`, Doku `04` §11). Offen:

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-090 | **Entscheidung:** Fehlender Spielstand gilt immer als „in anderem Fenster gelöscht“, der Stand im Arbeitsspeicher wird verworfen – auch wenn der ganze Speicher weg ist (Browserdaten gelöscht, iOS räumt auf); dann oft die letzte Kopie. Vorschlag Review: nur als gelöscht werten, wenn die Profilliste noch da ist; fehlt alles, Stand behalten und neu registrieren **Entschieden und erledigt 2.4.5** (Vorschlag Review übernommen) | Fix + Entscheidung | Review Befund 2 | mittel | klein | Should | S6 (mit B-045) |
| B-091 | **Erledigt 2.11.0** (25.12.2026). Speichern ohne Änderung zählt `rev` hoch → anderes Fenster lädt unnötig neu und zeigt „In einem anderen Fenster wurde weitergelernt“; Hinweis nur bei echtem Unterschied. Wichtig vor B-083 (sonst neue Server-Revision bei jedem Verlassen der App) | Fix | Review Befund 3 | niedrig | klein | Should | S6 oder S8 (Speicher-Schicht) |
| B-092 | `pageshow` zusätzlich zu `visibilitychange` (Rückkehr aus dem Seiten-Zwischenspeicher, iOS) – erst nach Gerätetest | Fix | Review Befund 5 | niedrig | klein | Could | nach Gerätetest |

## 12. Start-Release (E-042, 01.12.2026)

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-093 | **Start bei 0:** Beim Start-Release (Nutzer erklärt die App für „bereit zum Spielen“) alle Spielstände aus der Testphase verwerfen – auf den Geräten (z. B. neuer Speicher-Schlüssel oder einmaliges Zurücksetzen mit Hinweis) und in der Liga-Tabelle; Tag und CHANGELOG-Eintrag „Start-Release“. Ab dann Migrationspflicht. | Umbau | E-042 | hoch | klein | Must | beim Start-Release (frühestens nach S9) |

## 13. Aus KS1/KS2 (Marktanalyse, Story-Skizzen) und Testbefund T-01 (02.12.2026)
Übergabe aus dem Claude-Projekt (`Fluenta-Marktanalyse.md` §6, `Fluenta-Testbefunde.md`). Nichts davon vor Schritt 9 bauen. **Liga-Einträge ab hier: E-046** – Liga ist Nebenschauplatz; B-058, B-059, B-061, B-094, B-095, B-096, B-097 gelten als Could und werden nur bei einem echten Problem im Betrieb angefasst.

| ID | Titel | Typ | Quelle | Nutzen | Aufwand | Prio | Wann |
|---|---|---|---|---|---|---|---|
| B-097 | Liga-Punkte an Lernleistung koppeln (neu gefestigte Elemente, richtige Wiederholungen) statt reiner XP, Tagesdeckel. Heute zählt die Liga Wochen-XP (`04` §8). Vorher prüfen, ob es bei 2–5 Personen ein Problem gibt (K-01) | Feature | Marktanalyse §2/§5 („Gamification Misuse“), E-046 | niedrig | mittel | Could | nur bei Bedarf nach Pilot 1 |
| B-098 | **Erledigt 2.18.0** (27.12.2026). Nachsicht bei der Serie: Wochenkiste mit zwei freien Tagen, Rückweg nach einer Pause (F-094). | – | – | – | – | – | – |
| B-099 | Gruppenziel der Woche (gemeinsam X Lektionen), neben oder statt der Liga (K-03). Passt bei 2 Personen eher als eine Rangliste | Feature | Marktanalyse §2 (Wettbewerb + Zusammenarbeit) | mittel | klein–mittel | Should | nach Pilot 1 |
| B-100 | Akzeptanzkriterium für P1: Story-Anteil ≤ 10 % der Sessionzeit, alles überspringbar (K-04) | Regel | E-044, Marktanalyse §5 | hoch | – | Must | mit P1 (B-076) |
| B-101 | **Erledigt 2.5.0** (22.12.2026). **Gelernt erst nach mehreren Tagen abhaken (T-01):** Nach Fehler oder „Weiß ich nicht“ zählen richtige Antworten in derselben Session nicht als gelernt; erneute Abfrage frühestens am nächsten Tag; abgehakt erst nach mehreren getrennten Kalendertagen (Vorschlag ≥ 2). Beim ersten Mal sofort richtig → abhaken, bei Auswahlaufgaben (Zufallstreffer ca. 33 %) trotzdem eine späte Kontrollwiederholung (mit Nutzer klären). Braucht im Spielstand je Element Datum des letzten Fehlers und Zahl der Tage mit richtiger Antwort. Gestützt durch Kim & Webb 2022 (Abstand ≥ 1 Tag wirkt im Langzeittest besser). Zusammenhang SE8, K2 | Feature (Didaktik) | Testbefund T-01 (Nutzer, 29.11.2026), Marktanalyse §1 | hoch (Kern der Lernwirkung) | mittel | Must | nach S9, **vor Pilot 1** |
| B-102 | **Erledigt 2.5.1** (22.12.2026). Anfänger ohne Wortkenntnisse bekamen in Grammatik-Einheiten nie einen Stern, der Pfad blieb zu. Gefunden vom Prüf-Thread. | – | – | – | – | – | – |
| B-103 | **Erledigt 2.6.0** (23.12.2026). Andere echte Wörter galten als Tippfehler und damit als richtig (Großmutter = grandfather). | – | – | – | – | – | – |
| B-104 | **Erledigt 2.6.0** (23.12.2026). Gängige richtige Antworten wurden abgelehnt (hi, thank you, TV, US-Formen). Neu: `content/en/accept.js`. | – | – | – | – | – | – |
| B-105 | **Erledigt 2.6.0** (23.12.2026). Anfänger mussten neue Wörter schreiben, bevor sie sie gesehen hatten. | – | – | – | – | – | – |
| B-106 | **Erledigt 2.6.1** (23.12.2026). Skalenleiste der Kopfzeile machte die Seite auf dem Handy breiter als das Gerät. | – | – | – | – | – | – |
| B-107 | **Erledigt 2.7.0** (24.12.2026). Nach einem Update mischten sich alte Skripte mit neuer Startseite. Jetzt kommt alles aus dem Cache einer Version; ohne laufende Runde übernimmt die App ein Update selbst. | – | – | – | – | – | – |
| B-108 | **Erledigt 2.7.0** (24.12.2026). Schrift unter 12 px auf Karte, Startleiste und Abschnittstiteln. | – | – | – | – | – | – |
| B-109 | **Erledigt 2.7.0** (24.12.2026). Startleiste verdeckte den Namen der aktuellen Insel. | – | – | – | – | – | – |
| B-110 | **Erledigt 2.7.0** (24.12.2026). Einzahl und Mehrzahl galten als Tippfehler (parent/parents, minute/minutes). | – | – | – | – | – | – |
| B-111 | **Erledigt 2.7.0** (24.12.2026). Nudeln = noodles wurde abgelehnt. | – | – | – | – | – | – |
| B-112 | **Erledigt 2.7.0** (24.12.2026). Zu wenig Kontrast beim Ziel-Niveau, abgeschnittener Pfeil am Knopf „Neues“. | – | – | – | – | – | – |
| B-113 | **Erledigt 2.7.1** (24.12.2026). Letzte Antwort im Handy-Browser unter der Fußleiste, Eingabefeld hinter der Tastatur. Tastatur auf echten Geräten noch prüfen. | – | – | – | – | – | – |
| B-114 | **Erledigt 2.7.1** (24.12.2026). „Auch richtig“ wiederholte bei „Weiß ich nicht“ die gezeigte Lösung. | – | – | – | – | – | – |
| B-115 | **Erledigt 2.8.1** (24.12.2026). Startleiste bei Boss und Endboss unlesbar; nach verlorenem Boss führte der Hauptknopf direkt wieder in den Kampf. | – | – | – | – | – | – |
| B-116 | **Erledigt 2.8.1** (24.12.2026). Zu viele Wiederholungsrunden am Stück, jetzt höchstens zwei. | – | – | – | – | – | – |
| B-117 | **Erledigt 2.9.0** (25.12.2026). Nach B-116 blieben fällige Karten liegen; Wortschatz- und Leseeinheiten nehmen jetzt fällige Karten mit. | – | – | – | – | – | – |
| B-118 | **Erledigt 2.10.0** (25.12.2026). Richtige Antwort war in Dialogen und Lesefragen oft klar die längste. | – | – | – | – | – | – |
| B-119 | **Erledigt 2.10.0** (25.12.2026). Zu wenig Sprache im Zusammenhang: Wortschatz-Runden enden mit zwei Dialogen und einem Sprechsatz. | – | – | – | – | – | – |
| B-120 | **Erledigt 2.10.0** (25.12.2026). Richtige Antwort wuchs auf 135 %, Serien-Hinweis unlesbar und über dem Beispielsatz. | – | – | – | – | – | – |
| B-121 | **Erledigt 2.11.0** (25.12.2026). Lesbarkeit: Abzeichen, Namen für Vorlesehilfen, 320 px, Liga ohne XP. | – | – | – | – | – | – |
| B-122 | **Erledigt 2.11.0** (25.12.2026). Boss war bei 80 % Können ein Münzwurf (52 bis 69 % Siegchance); Revanche fragt nur noch Verfehltes. | – | – | – | – | – | – |
| B-123 | **Erledigt 2.12.0** (25.12.2026). Zusammenführen zweier Geräte: Serie, Niveau, Tagesaufgaben, Revanche, alte Lerntage. | – | – | – | – | – | – |
| B-124 | **Erledigt 2.12.1** (25.12.2026). Bossname im Kampf auf schmalen Handys abgeschnitten. | – | – | – | – | – | – |
| B-125 | **Erledigt 2.12.1** (25.12.2026). Name lief aus dem Fundstück-Schild. | – | – | – | – | – | – |
| B-128 | Gemeinsames Wochenziel mit Freunden (Lerntage zusammenzählen), sobald die Google-Tabelle läuft | Feature | Vergleich mit anderen Lernapps, 27.12.2026 | mittel | mittel | Should | nach B-050 |

