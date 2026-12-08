<!-- guide-revision: mission-first-v1 -->

# Eine Spec mit Quick oder Raw erstellen

**Intent** ist der erste und standardmäßige Modus von Spec hinzufügen: Beschreiben Sie das Problem und drücken Sie **Intent und Spec schreiben**; ein einziger Durchgang schreibt den [Intent](/docs/missions-intent-mode) und die daraus abgeleitete Spec. Quick, Explore und Raw bleiben für den Fall, dass Sie einen anderen Weg bevorzugen.

Quick macht aus einer fokussierten Anfrage einen Entwurf, den Sie prüfen können. Mit Raw geben Sie die Spezifikation direkt ein, ohne dass ein Modell zur Erstellung aufgerufen wird.

## Mit einem beobachtbaren Ergebnis beginnen

Öffnen Sie **Spec hinzufügen** im aktiven Projekt. Beschreiben Sie in Quick, wer die Änderung braucht, was passieren soll und wie Sie es prüfen werden. Fügen Sie relevante Einschränkungen hinzu und wählen Sie die Ziel-Repositories. Senden Sie die Anfrage ab und warten Sie auf den Entwurf; ein kleiner Toast zeigt die verstrichene Zeit und bietet **Anzeigen** an, sobald er fertig ist.

Standardmäßig schreibt Quick allein aus Ihrer Beschreibung. Mit dem Kontextregler kann es zuerst Ihre bestehenden Specs, Ihre OpenSpec-Specs oder die ganze Codebasis lesen; das dauert länger, verankert die Spec aber in echtem Code. Hängen Sie Mockups oder Briefings an, wenn sie helfen. **Mit Contract Layer anreichern** ergänzt exakte Namen, Datenstrukturen, Invarianten und die zu ändernden Dateien; die Option ist standardmäßig aus und wird pro Projekt gespeichert.

Prüfen Sie Titel, Beschreibung, Akzeptanzkriterien und Repository-Umfang. Korrigieren Sie erfundene Annahmen vor dem Speichern. Erstellungsfehler hinterlassen eine Aktion zum erneuten Versuchen; sie sind keine erfolgreichen Speichervorgänge.

## Erstellung und Ausführung trennen

Beim Speichern wird die Spec dem gemeinsamen Backlog hinzugefügt. Eine Umsetzung zu starten ist eine separate Aktion, bei der Loop und Ausführungseinstellungen gewählt werden. Der gespeicherte Umfang wird zur Referenz für den Lauf.

Hat die Anfrage offene Designentscheidungen, fahren Sie in [Explore](/docs/specs-add-spec-explore-mode) fort. Haben Sie bereits einen vereinbarten Vertrag, fügen Sie ihn in Raw ein und prüfen Sie dieselben Felder.
