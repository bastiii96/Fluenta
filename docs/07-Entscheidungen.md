# 07 – Entscheidungen

Stand: 02.12.2026, Aufräum-Schritt 7 (E-047 neu); vorher Schritt 5 (E-035 – E-037 neu; Schritt 3 erledigte D-15). Wer eine Entscheidung ändern will, muss den alten Grund widerlegen (Projektplan, Grundregel 7) und einen neuen Eintrag anlegen, der den alten ausdrücklich ersetzt. Alte Einträge werden nicht gelöscht, sondern als „ersetzt durch E-0xx“ markiert.

Regeln für diesen Log:
- „Grund nachtragen“ = Grund ist nirgends dokumentiert. Nicht raten, beim Nutzer erfragen.
- „Datum nachtragen“ = Entscheidung lag vor dem 29.11.2026, genaues Datum unbekannt.
- „–“ bei Alternativen = keine verworfene Alternative dokumentiert.
- Quelle in Klammern: alte Arbeitsanweisung (AA), Projektplan (PP), `02-Didaktik.md` (02), Nutzerangabe im Chat (N).

## Nicht wieder einbauen (Kurzliste)
Verbindlich laut `CLAUDE.md`. Details im Log unten.
- Kein Zieldatum (E-013).
- Keine vorgeschalteten Wortkarten; neue Wörter direkt abfragen, Schreiben vor Auswahl (E-014).
- Keine festen Wiederholungsschleifen für Wörter, die sofort sitzen (E-015).
- Vokabeln Deutsch → Englisch (E-016).
- Grammatik-Erklärung Schritt für Schritt (E-017).
- Liga: alle starten montags bei 0, Bots lernen nur, wenn der Spieler lernt (E-011).
- Keine Lebenspunkte/Herzen. Bosse haben einen Lebensbalken des Bosses, nicht des Spielers (E-012).

## Log

### Produkt und Zielgruppe
| Nr. | Datum | Entscheidung | Grund | Verworfene Alternativen |
|---|---|---|---|---|
| E-001 | Datum nachtragen; bestätigt 29.11.2026 | Zielgruppe: Erwachsene deutsche Muttersprachler aus Familie und Freundeskreis, max. ca. 10–15 Personen, A1–C1. Keine Kinder, keine Fremden, keine öffentliche Verbreitung. (N, AA) | Grund nachtragen | Öffentliche Verbreitung (Schritt 3 als Nicht-Ziel festgelegt) |
| E-002 | 28.11.2026 | Name „Fluenta“. (N) | Grund nachtragen | „Fluentwerk“ (vorheriger Name) |
| E-003 | Datum nachtragen | Spielerisch und kompetitiv lernen: Liga, Rangliste, Bots, Bosse. (N, AA) | App soll wie ein Spiel sein; Bots, weil der Entwickler anfangs allein spielt (N) | – |
| E-004 | 29.11.2026 | Inhalte neutral und allgemeingültig (GER + Core Inventory), nicht auf eine Person zugeschnitten. (N, AA) | Grund nachtragen | Auf die Englisch-Vorgeschichte des Entwicklers zugeschnittene Inhalte |
| E-005 | Datum nachtragen | Gelernt wird ohne KI; KI nur für Inhaltspakete und Weiterentwicklung. App muss ohne Claude-Konto funktionieren. (AA) | App soll mit anderen ohne Claude geteilt werden (N); kostenlos und offline (CLAUDE.md) | KI-Gespräch beim Lernen (siehe E-031) |
| E-006 | Datum nachtragen | Start mit Englisch, Struktur für weitere Sprachen (`content/<sprache>/`). (N, AA) | Grund nachtragen | – |
| E-007 | Datum nachtragen | Design hell und verspielt, mobil zuerst, Seitenleiste am PC. (N, AA) | Grund nachtragen | – |
| E-008 | 29.11.2026 | Menschliche Gesichter als Avatare (eigene SVG), auch für Bots und Bosse. (N, AA) | Grund nachtragen | – |

### Technik und Betrieb
| Nr. | Datum | Entscheidung | Grund | Verworfene Alternativen |
|---|---|---|---|---|
| E-009 | Datum nachtragen | Kein Framework, keine Bibliotheken, kein Build; klassische Skripte mit Namensraum `window.F`. (AA, README) | Muss direkt aus dem Ordner (`file://`) und über GitHub Pages laufen (CLAUDE.md) | ES-Module (laufen nicht unter `file://`), Frameworks, Build-Schritt |
| E-010 | Datum nachtragen | Inhalte per Script-Tag laden, nicht per `fetch`. (AA) | `file://` (CLAUDE.md) | `fetch` |
| E-018 | Datum nachtragen | Hosting über GitHub Pages, Liga über eigene Google-Tabelle + Apps Script; keine weiteren externen Dienste, keine Kosten, keine Google Fonts. (N, AA) | Hosting muss kostenlos sein (N) | Grund nachtragen (welche Alternativen geprüft wurden, ist nicht dokumentiert). Konflikt mit privatem Repo gelöst durch E-035 |
| E-019 | Datum nachtragen | Liga-URL wird per Einladungslink verteilt, nicht in `config.js`. (AA) | URL soll nicht im öffentlichen Repo stehen (AA) | URL in `config.js` |
| E-020 | 29.11.2026 | Repo `fluenta` privat. (PP, A-12) | Liga-Sicherheit ist bis zum Audit (Schritt 5) nicht bewertet (A-12) | Öffentliches Repo – vorerst. **Ersetzt durch E-035** (ab Merge des Liga-Blocks) |
| E-021 | 29.11.2026 | Git-Repo ist die einzige Quelle; Artifact und OneDrive sind nur Ausgaben. (PP, Schritt 1) | Drei Kopien ohne Versionsstand: kein Rückweg bei Fehlern, Gefahr alter Kopien (PP) | Artifact bzw. OneDrive als Arbeitsstand |
| E-022 | Datum nachtragen; SemVer seit 29.11.2026 | Eine einzige Versionsnummer in `js/version.js`; SemVer (Fix/Feature/Bruch), Tag und CHANGELOG je Version. (AA, PP) | Ohne neue Nummer bekommen installierte Apps die Änderung nicht (CLAUDE.md); Rückweg über Tags (PP) | – |
| E-023 | 2.4 (29.11.2026) | Update-Hinweis statt Zwangs-Update; aktualisiert erst nach Tippen. (AA) | Nie mitten in einer Lektion aktualisieren (AA) | Automatisches Update |
| E-024 | 2.4 (29.11.2026) | Paket-Import im Sandbox-iframe, kein `new Function` im App-Kontext. (AA) | Kein Zugriff fremder Pakete auf Spielstand und Liga-Adresse (AA) | `new Function` im App-Kontext |
| E-030 | 29.11.2026 | **Lern-Kennzahlen werden erfasst** und an die eigene Google-Tabelle übertragen. Weiterhin keine Analyse-, Werbe- oder sonstigen Dienste Dritter. **Ersetzt** den Grundsatz „kein Tracking“ aus `CLAUDE.md`/README. (N) | „Kein Tracking ist kein Ziel mehr“ (N); die Erfolgskriterien in `01` sollen über alle Nutzer messbar sein (Kontext Schritt 3, Frage 3) | Nur lokale Werte, die jeder selbst abliest und in einen Feedbackbogen einträgt |

### Didaktik und Lernpfad
| Nr. | Datum | Entscheidung | Grund | Verworfene Alternativen |
|---|---|---|---|---|
| E-025 | Datum nachtragen | Lernmethoden wissenschaftlich begründet und nicht aufweichen: Abrufen, verteiltes Wiederholen (Leitner 1/3/7/16/35/75 Tage), Mastery, explizite Grammatik mit erklärendem Feedback. (02, N) | Quellen in `02-Didaktik.md` | – |
| E-026 | 29.11.2026 | Lernpfad: Niveau → 3 Stufen → Einheiten; Boss je Stufe (80 %, kein zweiter Versuch), Endboss je Niveau (24 Fragen, 80 %) als einziger Weg ins nächste Niveau. (02, N) | Mastery Learning (02); Nutzerwunsch Zwischenstufen + Bosse (N) | Grund nachtragen (Vorgänger-Lernpfad vor „2.0“ nicht dokumentiert, D-16) |
| E-013 | Datum nachtragen | Kein Zieldatum. (AA) | Grund nachtragen. Hinweis: Spielstand enthält noch `goal.date` (B-026) | Zieldatum |
| E-014 | Datum nachtragen | Keine vorgeschalteten Wortkarten; neue Wörter direkt abfragen, Schreiben vor Auswahl. (AA) | Pretesting- und Generierungseffekt (02) | Wortkarten vor der Abfrage |
| E-015 | 29.11.2026 | Keine festen Wiederholungsschleifen für Wörter, die sofort sitzen; richtig ohne Tipp → direkt Leitner-Stufe 2. (AA, N) | Keine ständigen Wiederholungen bekannter Wörter (N) | Feste Wiederholungsschleifen |
| E-016 | 2.1/2.2 (29.11.2026) | Vokabeln Deutsch → Englisch; Englisch → Deutsch nur selten (Blitz/Duell ca. 20 %). (AA, N) | Produktion vor Wiedererkennen (02); Nutzerwunsch „Deutsch oben, Englisch suchen“ (N) | Englisch → Deutsch als Standard |
| E-017 | Datum nachtragen | Grammatik-Erklärung Schritt für Schritt. (AA) | Grund nachtragen (Bezug zu „explizite Grammatik“ in 02 naheliegend, aber nicht belegt) | Grund nachtragen |
| E-011 | Datum nachtragen | Liga: alle starten montags bei 0; Bots lernen nur, wenn der Spieler lernt. (AA) | Grund nachtragen | Grund nachtragen |
| E-012 | Datum nachtragen | Keine Lebenspunkte/Herzen; Bosse haben einen Lebensbalken des Bosses. (AA) | Herzen blockieren das Lernen (AA) | Herzen-System |
| E-027 | 2.3 (29.11.2026) | Tipps kosten Kristalle (5), kein Tipp in Boss, Endboss, Duell, Einstufung, Blitzrunde; Tipp-Antworten zählen nicht als „sitzt sofort“. (AA, N) | Grund nachtragen | Kostenlose Tipps |
| E-028 | 2.3 (29.11.2026) | Grammatik enthält selbst formulierte Produktion (`sw`, `ew`). (AA, N) | Grund nachtragen (Generierungseffekt in 02 naheliegend) | Nur Auswahlaufgaben |
| E-031 | 29.11.2026 | Keine KI beim Lernen ist **Nicht-Ziel** (`01`). Freies Sprechen mit KI-Bot damit ausgeschlossen; nur geführte Dialoge ohne KI denkbar. (N) | Grund nachtragen (Vorgabe aus Schritt 3) | KI-Anbindung mit eigenem API-Schlüssel (Option b in altem Backlog) |
| E-032 | 29.11.2026 | Lernwirkung wird **nicht** über einen wiederholten Einstufungstest gemessen, sondern über Boss-/Endboss-Ergebnisse. (N) | Grund nachtragen | Einstufung nach z. B. 8 Wochen wiederholen |
| E-033 | 29.11.2026 | Keine Prüfungsvorbereitung (Cambridge, TOEIC) als Ziel. (N) | Grund nachtragen | Prüfungsformat als Inhaltsbereich (altes Backlog). Folge für Rubrik `pruefung`: B-016 |

### Arbeitsweise
| Nr. | Datum | Entscheidung | Grund | Verworfene Alternativen |
|---|---|---|---|---|
| E-029 | 29.11.2026 | Erst Aufräum-Fahrplan (Schritte 1–9), Feature-Sperre bis Schritt 9; danach nur über Backlog und Feature-Zyklus. Hörtexte zurückgestellt. (PP, N) | Features vor Fundament, mehrfach gedrehte Entscheidungen, keine Versionierung (PP, Ausgangslage) | Weiterbauen parallel zum Aufräumen |
| E-034 | 29.11.2026 | Alte `Fluenta-Arbeitsanweisung.md` im Claude-Projekt schon jetzt durch `CLAUDE.md` ersetzt (nicht erst in Schritt 9). (N) | Grund nachtragen | Ersatz erst in Schritt 9 (PP) |

Nummern sind nicht chronologisch, sondern in der Reihenfolge der Erfassung vergeben. Nächste freie Nummer: E-048.

### Aufräum-Schritt 5 (Audit)
| Nr. | Datum | Entscheidung | Grund | Verworfene Alternativen |
|---|---|---|---|---|
| E-035 | 29.11.2026 | **Hosting (B-012):** Repo `fluenta` wird öffentlich, Hosting über GitHub Pages aus `main`. Umschalten erst, wenn der Liga-Block aus Schritt 6 (B-052, B-049, B-046, B-053, B-057, B-062) gemergt ist, spätestens in Schritt 9. Vorher: Historie erneut auf Liga-URL/Token prüfen, Lizenz festlegen. Liga-URL bleibt draußen (E-019). Ersetzt E-020. (N) | Kostenlos (E-018), ein Repo als einzige Quelle (E-021); der App-Code ist bei jedem Hosting öffentlich lesbar, Liga-Sicherheit darf nicht auf Geheimhaltung beruhen (`10` §13). Die Seite ist damit erreichbar, aber nicht beworben – vereinbar mit E-001 („keine öffentliche Verbreitung“) | Privates Repo + öffentliches Pages-Repo (zweite Kopie, widerspricht E-021); privates Repo + Cloudflare Pages (weiterer Dienst, widerspricht E-018); GitHub Pro (Kosten); sofort öffentlich (Audit würde offene Lücken öffentlich beschreiben) **Umgesetzt 02.12.2026:** Repo öffentlich, GitHub Pages aktiv unter https://bastiii96.github.io/Fluenta/ (Historie vorher geprüft). |
| E-036 | 29.11.2026 | **Fix-Liste Schritt 6 freigegeben** wie `10-Audit.md` §12 A: B-051, B-003 + B-060, B-045, B-054, B-064, Liga-Block (B-052, B-049, B-046, B-053, B-057, B-062), B-055 + B-056. Optionale Punkte (B-041, B-042, B-069) nicht freigegeben. (N) | Kritische/hohe Befunde vor Tests (S7) und Umbau (S8); B-055/B-056 sind klein und verfälschen sonst K2/K3 | Nur kritisch/hoch; zusätzlich die Optionalen |
| E-037 | 29.11.2026 | **„Ich hatte recht“ im Boss und Endboss abgeschaltet** (B-055). In Lektionen, Wiederholung und Üben bleibt es. (N) | Boss = Prüfung (Mastery-Gate, K3); mit Override ist jeder Boss gewinnbar. Falsch gewertete richtige Alternativen fängt das Fehlerheft bzw. später „Fehler melden“ (B-029) auf | Erlauben und in den Kennzahlen (B-027) markieren |
| E-038 | 29.11.2026 | **Spielkonzept-Festlegungen:** eigene Levelwelt mit Karte, Hauptstory mit Missionen und Story-Gegenständen, Minigames, Charakter-Editor; Story-Gegenstände nur über Lernleistung. Details: `claude/Fluenta-Konzept-V0.2.md` im Claude-Projekt (später `docs/11`). (N) | Wunsch des Nutzers, Motivation über Story | City Builder, Escape-Room, Krimi, Weltreise, Lebenssimulation, Würfelmechaniken, KI-Dialoge, zweite Währung |
| E-039 | 29.11.2026 | **Zielgruppe und Plattform:** Fluenta ist für den Nutzer selbst und Familie/Freunde; Web-App mit heutiger Technik über GitHub Pages; 3D-Optik über vorgerenderte Grafik; Veröffentlichung zurückgestellt (höchstens nach Pilot 2 neu bewerten, SE13). (N) | Hoher Nutzen für die eigene Gruppe; Story-Lernspiele gibt es am Markt bereits, Einzigartigkeit und Einnahmechancen gering | Store-Veröffentlichung als Ziel, Game-Engine, 3D-Bibliothek |
| E-040 | 01.12.2026 | **Plattform iOS + Android:** installierbare Web-App (PWA) über GitHub Pages; iOS über „Zum Home-Bildschirm“ (SE16), Android über „App installieren“. Kein Store, kein Apple-Developer-Konto. Verbindliche Mobil-Regeln: `04` Abschnitt 11. (N) | Kostenlos (E-018); bezahltes Apple-Konto ist dem Nutzer den Nutzen nicht wert | iOS-Sideloading mit kostenloser Apple-ID (7 Tage, max. 3 Geräte), bezahltes Apple-Konto (TestFlight/Ad-hoc), EU-Web-Distribution, native Apps/Flutter/React Native. Später möglich ohne Mehraufwand: Capacitor (B-085, zurückgestellt) |
| E-041 | 01.12.2026 | **Online-Spielstand (SE17, Grundsatz):** Die eigene Google-Tabelle (über `Code.gs`) wird die maßgebliche Quelle für Profile und Spielstände; das Gerät hält eine Arbeitskopie (offline nutzbar). Voraussetzungen: serverseitig geprüftes Geheimnis je Profil, Revisionsnummer je Spielstand (gleiche Logik lokal zwischen Tabs und später zwischen Geräten), Speicherzugriff nur über `store.js`, Export/Import bleibt als Notfallweg. Umsetzung als Feature B-083 nach Schritt 9; Vorbereitung in S6 (B-003, Liga-Block) und S8. (N) | Neues Handy, gelöschte App oder zweites Gerät: anmelden und weitermachen; auf iOS sind Safari und Home-Bildschirm-App getrennte Speicher (`04` §11) | Nur lokaler Spielstand (heute); reine Online-Speicherung ohne lokale Kopie (nicht offline nutzbar, jede Antwort wartet auf den Server) |
| E-042 | 01.12.2026 | **Testphase: keine Rücksicht auf bestehende Spielstände.** Bis der Nutzer die App ausdrücklich für „bereit zum Spielen“ erklärt (Start-Release), sind alle Spielstände Testdaten. Änderungen am Spielstand brauchen bis dahin keine Migration und keinen Test mit alten Spielständen; ein Bruch ist erlaubt (SemVer-Regel 3.0.0 gilt erst ab Start-Release). **Ab dem Start-Release beginnen alle Spielstände bei 0**, danach gilt volle Migrationspflicht mit Test. (N) | Der Nutzer testet nur; Migrationsaufwand für Testdaten ist verschwendet und bremst Schritt 6–8 | Migration aller Spielstände ab 2.4.0 (bisherige Annahme in `04` §6, B-024, B-066, Schritt 7) |
| E-043 | 01.12.2026 | **Liga-Identität: Geräteschlüssel + PIN nur zum Anmelden** (Liga-Block S6, Grundlage für B-083). Jedes Gerät erzeugt je Profil einen zufälligen 128-Bit-Schlüssel (`fluenta.dev.<id>`, nie im Spielstand oder Export); `push`/`setpin` nur mit gültigem Schlüssel. Die PIN (4–6 Ziffern) dient nur zum Anlegen des Profils und zum Anmelden eines neuen Geräts (`login`, Sperre nach 5 Fehlversuchen für 15 Minuten). Server speichert PIN und bis zu 5 Schlüssel je Profil nur als HMAC mit geheimem Server-Salz. Profil = (ID, Gruppe). **Ergänzt nach Review (02.12.2026):** Schlüssel und PIN-Prüfsumme gelten je Liga (Adresse + Gruppe); PIN genau 6 Ziffern; Sperre dauerhaft in der Tabelle statt im Cache; Rangliste zeigt statt der ID eine öffentliche Kennung (HMAC); `EXISTS` statt stillem Verwerfen einer PIN; höchstens 30 Profile je Gruppe und 450.000 Zeichen je Spielstand. (N) | Eine PIN mit 4–6 Ziffern kann nicht zugleich automatisches Gerätegeheimnis sein: Durchprobieren, Aussperren des Besitzers durch Fehlversuche, PIN-Änderung auf einem Gerät sperrt die anderen (B-046, B-057). Ein Gerät = ein Schlüssel ist genau das, was der Online-Spielstand braucht (E-041) | PIN gehärtet als einziges Geheimnis (Salz + Sperre, Fehlversuche sperren auch den Besitzer aus); ein Schlüssel je Profil, beim Anmelden im Klartext zurückgegeben (Schlüssel stünde lesbar in der Tabelle); Anmeldung über Google-Konto (widerspricht E-018/E-001, nicht alle Mitspieler haben eins) |
| E-044 | 02.12.2026 | **Vision (SE1): Story ist Motivationsrahmen, nicht Kern.** Kernversprechen bleibt der Lernfortschritt; Story-Kampagne, eigener Charakter, Weltkarte und Rangliste sorgen nur dafür, dass man dranbleibt, und bestimmen nie, was gelernt wird. Neues Nicht-Ziel „Spielinhalte, die Lernzeit verdrängen“ (`01`). (N) | Forschung: Story wirkt auf Zufriedenheit und Dranbleiben, kaum auf Wissen, und kann Lernzeit kosten (Marktanalyse KS1 §2: Armstrong & Landers 2017, Sailer & Homner 2020) | Story als Kern der App; Spielwelt mit eigenem Wortschatz |
| E-045 | 02.12.2026 | **Genre (SE3): Insel mit Schiff** – „Das Logbuch der Marlen“ (Story-Skizzen KS2, Skizze B). Grundlage für KS3 Story-Bibel. (N) | Wahl des Nutzers: zugänglich und warm für die Familie | Weltall „Funkstille“ (Empfehlung Claude: Sprache als Schlüssel am plausibelsten, geringster Grafikaufwand); Fantasy-Rettung (fast deckungsgleich mit WonderLang, für Erwachsene altbacken, hoher Grafikaufwand) |
| E-046 | 02.12.2026 | **Liga ist Nebenschauplatz.** Spielen werden zuerst der Nutzer und seine Freundin, später etwa 4–5 Personen. Nach dem Liga-Block (2.4.8) kein weiterer Ausbau der Liga vor Schritt 9 und Pilot 1; Liga-Einträge (B-058, B-059, B-061, B-094–B-096, B-097) nur, wenn im Betrieb ein echtes Problem auftritt. Der Live-Test (B-050) ist die Einrichtung der Liga selbst (`09` „Liga live prüfen“). (N) | Ziel ist eine Sprachlern-App; Zeit gehört in Lernwirkung (T-01/B-101, Input, Messung), nicht in Absicherung für eine Gruppe von 2–5 Bekannten | weitere Härtung (Geräte verwalten, Wochenabschluss mit echten Mitspielern, Lastmessung) vor dem Pilot |
| E-047 | 02.12.2026 | **Kein WebKit im Rauchtest (B-089).** iOS wird auf dem echten iPhone als Home-Bildschirm-App geprüft (Release-Checkliste `09`). Neu bewerten, wenn ein iOS-Fehler auftaucht, den der Gerätetest zu spät findet. Prüfwerkzeuge bleiben ohne Bibliotheken (nur Node + Chrome). (N) | Playwright-WebKit ist nicht iOS Safari: keine Home-Bildschirm-App, keine getrennten Speicher, keine 7-Tage-Löschung, kein Stummschalter – genau die Risiken aus `04` §11. Bei zwei Nutzern ist das echte Gerät genauer und billiger. | Playwright-WebKit als Testwerkzeug (npm-Abhängigkeit, ca. 100–200 MB Browser-Download, zweiter Treiber neben `cdp.mjs`) |

