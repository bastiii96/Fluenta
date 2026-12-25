# backend – Liga-Server (Google Apps Script)

`Code.gs` ist der Liga-Server: eine Google-Tabelle mit Apps Script als Web-App. Schnittstelle, Tabellenblätter und Sicherheitsgrenzen stehen in `docs/04-Architektur.md`, Abschnitte 8 und 9.

## Herkunft (B-008)
- Erstellt am 28.11.2026 im Chat „Englisch-Lern-App mit Liga“ und damals als ZIP ausgeliefert. Im Artifact „Fluenta“ war die Datei nie enthalten.
- Am 29.11.2026 aus dem Chatverlauf wiederhergestellt: ursprüngliche Fassung plus die zwei Änderungen aus demselben Chat (alle Blätter als Text formatiert, Werte mit Apostroph-Präfix). Inhaltlich unverändert übernommen, nur Zeilenumbruch und Zeichenkodierung normalisiert.
- **Nie bereitgestellt.** Eine Liga-Tabelle wurde bisher nicht angelegt, die Liga lief nie gegen echtes Google. Getestet wurde sie damals nur gegen eine nachgebaute Google-Umgebung.

## Regel
Das Repo ist die einzige Quelle, auch für das Backend. Wird `Code.gs` geändert, dann zuerst hier im Repo (Branch, Review), danach in den Apps-Script-Editor kopieren und neu bereitstellen (**Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version: Neu**). Die Web-App-URL bleibt dabei gleich. Die URL selbst kommt nie ins Repo (E-019).

Zielbild (E-041, 01.12.2026): Die Tabelle wird später die maßgebliche Quelle für Spielstände (B-083). Deshalb wird im Liga-Block (S6) die Absicherung so gebaut, dass ein serverseitig geprüftes Geheimnis je Profil auch Laden und Speichern des Spielstands schützt und eine Revisionsprüfung vorbereitet ist. Größe und Grenzen der Tabelle: B-084.

Einrichtung: Anleitung im Kopf von `Code.gs`. Die Sicherheitsbefunde aus dem Audit sind seit 2.4.8 eingearbeitet (Liga-Block: B-052, B-049, B-046, B-053, B-057, B-062; Modell E-043: Geräteschlüssel + PIN nur zum Anmelden). Die Einrichtung mit Live-Test auf zwei Geräten ist B-050.

## Stand 2.4.8 (Liga-Block, 01.12.2026)
- Neu geschrieben für den Liga-Block: Profil = (ID, Gruppe), Geräteschlüssel je Liga, `check`, `login` mit Kennung oder ID (ersetzt `pull`), Sperre nach Fehlversuchen (dauerhaft in der Tabelle), öffentliche Kennung statt ID in der Rangliste, Grenzen (30 Profile je Gruppe, 450.000 Zeichen je Spielstand), Prüfung der Werte, Server-Revision `srvRev`. Schnittstelle (`api: 3`): `docs/04-Architektur.md` Abschnitt 8.
- **Skript-Eigenschaft `salt`** wird beim ersten Aufruf automatisch angelegt (Projekteinstellungen → Skripteigenschaften). Nicht löschen und nicht weitergeben: Ohne sie passen alle gespeicherten PINs und Geräte nicht mehr.
- Getestet nur im Nachbau: `node tools/test-backend.mjs` (26 Fälle in 5 Varianten, u. a. „Apostroph bleibt in Textzellen“), `node tools/test-league.mjs`, Rauchtest-Pfad „Liga Ende-zu-Ende“. Nicht gegen echtes Google – vor dem ersten Mitspieler `docs/09-Testplan.md` „Liga live prüfen“ (B-050).
- Kein Übergang von einer alten Tabelle nötig: Es gab nie eine (E-042, Testphase).

## Stand 2.11.0 (Online-Spielstand, 25.12.2026)
- `api: 4`. `push` nennt mit `baseRev` die Revision, auf der das Gerät aufbaut; veraltet → `CONFLICT` mit Stand und Revision vom Server, nichts geschrieben. `pull` liefert den Stand an ein angemeldetes Gerät, `check` zusätzlich `srvRev`. Unveränderter Stand bekommt keine neue Revision. Neue Spalte `av` (Gesicht).
- Weiter nur im Nachbau getestet (B-050).
