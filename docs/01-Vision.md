# 01 – Vision

Stand: 02.12.2026 (Kernversprechen und Nicht-Ziel nach SE1/E-044; Gruppengröße nach E-046). Ursprünglich Aufräum-Schritt 3, 29.11.2026, vom Nutzer beantwortet (5 Fragen).
Ändert sich selten. Wer etwas hier ändern will, braucht einen Eintrag in `07-Entscheidungen.md`.

## Kernversprechen
**Fluenta bringt dich mit wenig Aufwand pro Tag nachweisbar ein GER-Niveau weiter. Eine Story-Kampagne mit eigenem Charakter, Weltkarte und Rangliste in der eigenen Gruppe sorgt dafür, dass man dranbleibt; sie bestimmt nie, was gelernt wird.** (E-044)

- „Wenig Aufwand“ = Tagesziel 10–15 Minuten (Standard im Spielstand heute: 10 Minuten).
- „Nachweisbar“ = über den Lernpfad mit Mastery-Prüfung (Boss je Stufe, Endboss je Niveau, 80 %), siehe Erfolgskriterium K3. Ein wiederholter Einstufungstest ist ausdrücklich **kein** Messweg (E-032).

## Problem und Unterschied
- Große Lern-Apps belohnen Dranbleiben, erklären aber Fehler kaum und lehren Grammatik nicht ausdrücklich.
- Fluenta: Jeder Fehler wird erklärt (warum falsch, wie richtig), Grammatik wird ausdrücklich gelehrt, Bekanntes wird nicht ständig wiederholt. Lernmethoden mit Quellen: `02-Didaktik.md`.
- Spiel und Wettbewerb (Liga, Rangliste, Bosse, Weltkarte) sind Mittel zum Dranbleiben, nicht Selbstzweck.

## Zielgruppe
- Erwachsene deutsche Muttersprachler aus dem Umfeld des Entwicklers (Familie, Freunde), **höchstens etwa 10–15 Personen**. Realistisch (Nutzer, 02.12.2026): zuerst der Nutzer und seine Freundin, später etwa 4–5 Personen (E-046).
- Niveau A1 bis C1.
- Start mit Englisch, später weitere Sprachen möglich (z. B. Spanisch).

## Was Fluenta ist (Rahmen)
- Selbst gebaute, kostenlose Lern-App (HTML/CSS/JavaScript). Start: `index.html`. Technische Vorgaben: `CLAUDE.md` (Verbote), `04-Architektur.md`.
- **Neutral:** Inhalte und Stufen sind allgemeingültig (GER + Core Inventory), nicht auf eine Person oder deren Vorgeschichte zugeschnitten. Regeln für Inhalte: `06-Inhaltsformat.md`, Qualitätsregeln.
- Gelernt wird ohne KI. KI wird nur gebraucht, um Inhaltspakete zu schreiben oder die App weiterzuentwickeln. Die App funktioniert ohne Claude-Konto.
- Lern-Kennzahlen werden erfasst und an die eigene Google-Tabelle übertragen, damit die Erfolgskriterien über alle Nutzer messbar sind (E-030). Keine Dienste Dritter.
- **Plattform:** installierbare Web-App auf iPhone (Home-Bildschirm) und Android, kein Store (E-040). **Spielstände** liegen künftig in der eigenen Google-Tabelle als Original, das Gerät hält eine offline nutzbare Arbeitskopie; man kann auf jedem Gerät weitermachen (E-041, Feature B-083 nach Schritt 9).

## Nicht-Ziele
- **Keine KI beim Lernen.** Daraus folgt: freies Sprechen mit einem KI-Bot ist ausgeschlossen, höchstens geführte Dialoge ohne KI (B-032).
- **Keine Kosten** – weder für Nutzer noch für den Betrieb (Hosting, Dienste, Konten).
- **Keine Kinder** als Zielgruppe.
- **Keine Prüfungsvorbereitung** (Cambridge, TOEIC o. Ä.). Die vorhandene Rubrik `pruefung` steht damit zur Entscheidung (B-016).
- **Keine Fremden, keine öffentliche Verbreitung.**
- **Keine Spielinhalte, die Lernzeit verdrängen** (E-044). Story-Anteil klein und überspringbar; Spielwelt-Elemente müssen Lernzeit oder Lernwirkung erhöhen oder mindestens neutral sein.
- Dazu die festgelegten Entscheidungen „Nicht wieder einbauen“ in `07-Entscheidungen.md` (u. a. kein Zieldatum, keine Lebenspunkte).

## Erfolgskriterien
Zielwerte sind **Schätzungen** ohne Vergleichsdaten. Sie werden nach dem Pilot einmal überprüft und dann festgeschrieben (Eintrag in `07`).
Grundgesamtheit „aktive Nutzer“: Profile mit mindestens einer abgeschlossenen Lektion in der ersten Woche.
**Alle Messwege brauchen B-027 (Kennzahlen erfassen und übertragen); K4 zusätzlich B-029 (Fehler melden).** Heute misst die App keines der Kriterien über die Zeit.

| Nr. | Kriterium | Zielwert | Messweg in der App |
|---|---|---|---|
| K1 | **Dranbleiben** | ≥ 75 % der aktiven Nutzer erreichen über 4 Wochen an ≥ 4 Tagen pro Woche ihr Tagesziel | Tagesprotokoll je Profil (Datum, XP, Tagesziel erreicht ja/nein), wöchentlich mit dem Liga-Sync in die Tabelle; Auswertung je Kalenderwoche |
| K2 | **Behalten** | ≥ 80 % richtige Antworten bei fälligen Wiederholungen ab Leitner-Stufe 3 (≥ 7 Tage Abstand), ohne Tipp | Zähler je Leitner-Stufe: fällig abgefragt / richtig ohne Tipp; Quote je Woche und Profil |
| K3 | **Lernwirkung** | Jeder aktive Nutzer besteht innerhalb von 8 Wochen mindestens einen Stufen-Boss beim ersten Versuch (≥ 80 %); Hochrechnung: ein Niveau (3 Stufen + Endboss) in ≤ 6 Monaten | Zeitstempel je bestandenem Boss/Endboss mit Ergebnis und Versuchsnummer; Startdatum des Profils |
| K4 | **Inhaltsqualität** | `check-content` ohne Fehler (heute erfüllt) und ≤ 1 bestätigter Inhaltsfehler je 200 verschiedene gespielte Aufgaben; jeder bestätigte Fehler ist in der nächsten Version behoben | Knopf „Fehler melden“ an jeder Aufgabe (Aufgaben-ID, Antwort, Kommentar) in die Tabelle; Zähler verschiedener gespielter Aufgaben-IDs |

### Grenzen der Messung (ehrlich)
- K3 misst Lernen **innerhalb des Lehrplans**, nicht ein unabhängig geprüftes GER-Niveau. „Nachweisbar“ ist nur so gut wie die Endboss-Aufgaben. Deshalb zählt K4 mit.
- Bei 10–15 Personen sind Quoten grob. Ein einzelner Nutzer verschiebt K1 um mehrere Prozentpunkte. Entscheidungen nicht auf einer Woche Daten treffen.
- Das Tempo ist eine Annahme. Mit 10–15 Minuten am Tag ist ein ganzes GER-Niveau ambitioniert, vor allem ab B1. Der Pilot zeigt, ob 6 Monate realistisch sind.
