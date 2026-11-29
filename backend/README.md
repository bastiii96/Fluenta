# backend – Liga-Server (Google Apps Script)

`Code.gs` ist der Liga-Server: eine Google-Tabelle mit Apps Script als Web-App. Schnittstelle, Tabellenblätter und Sicherheitsgrenzen stehen in `docs/04-Architektur.md`, Abschnitte 8 und 9.

## Herkunft (B-008)
- Erstellt am 28.11.2026 im Chat „Englisch-Lern-App mit Liga“ und damals als ZIP ausgeliefert. Im Artifact „Fluenta“ war die Datei nie enthalten.
- Am 29.11.2026 aus dem Chatverlauf wiederhergestellt: ursprüngliche Fassung plus die zwei Änderungen aus demselben Chat (alle Blätter als Text formatiert, Werte mit Apostroph-Präfix). Inhaltlich unverändert übernommen, nur Zeilenumbruch und Zeichenkodierung normalisiert.
- **Nie bereitgestellt.** Eine Liga-Tabelle wurde bisher nicht angelegt, die Liga lief nie gegen echtes Google. Getestet wurde sie damals nur gegen eine nachgebaute Google-Umgebung.

## Regel
Das Repo ist die einzige Quelle, auch für das Backend. Wird `Code.gs` geändert, dann zuerst hier im Repo (Branch, Review), danach in den Apps-Script-Editor kopieren und neu bereitstellen (**Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version: Neu**). Die Web-App-URL bleibt dabei gleich. Die URL selbst kommt nie ins Repo (E-019).

Einrichtung: erst nach dem Audit (Schritt 5), damit die Sicherheitsbefunde (B-023, B-046, B-049) vorher eingearbeitet werden können.
