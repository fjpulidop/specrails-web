<!-- guide-revision: mission-first-v1 -->

# Ein Projekt und seine Repositories hinzufügen

Ein Projekt ist ein logisches Produkt mit einem gemeinsamen Backlog. Es kann ein Repository, mehrere Repositories oder zusätzliche Ordner als Kontext enthalten.

## Das Projekt anlegen

Öffnen Sie **Projekt hinzufügen**, wählen Sie den Hauptordner und geben Sie dem Projekt einen gut erkennbaren Namen. Fügen Sie die anderen Ordner des Produkts hinzu und schließen Sie dann die Prüfung der Voraussetzungen ab. Desktop bereitet das Projekt mit seiner eingebauten Engine Specrails Core vor; Sie müssen keinen Einrichtungsbefehl ausführen. Ein neues Projekt funktioniert sofort. Agenten, die auf seinen Code zugeschnitten sind, einzurichten ist optional.

Für ein bestehendes Projekt nutzen Sie **Projekteinstellungen → Allgemein → Repositories und Ordner**. Repository-Namen helfen, Pfade wie `frontend/src/index.ts` und `api/src/index.ts` zu unterscheiden; stabile Mitglieds-IDs halten ihren Kontext getrennt.

## Den Implementierungsumfang wählen

Eine Spec ohne ausdrückliche Auswahl zielt auf das Haupt-Repository. Wählen Sie vor dem Start jedes Repository aus, das eine Änderung braucht. Einen anderen Ordner zu lesen gibt ihm keinen Implementierungsumfang. Sekundäre Ordner ohne Git liefern Kontext, können aber keine zusätzlichen isolierten Implementierungsziele sein.

Das Projekt besitzt sein Backlog und seine Integrationen. Einen Ordner hinzuzufügen, der schon anderswo genutzt wird, übernimmt weder die Tickets des anderen Projekts noch dessen Jira-Zuordnung.

## Mehrere Projekte auf einem Repository

Sie können einem neuen Projekt ein Repository hinzufügen, das ein anderes Projekt bereits nutzt. Die Projekte sind unabhängig: Jedes hat eigene Specs, Läufe, Einstellungen und einen eigenen Specrails-Arbeitsbereich. Nur der Code-Checkout wird geteilt. Wenn Sie ein Projekt entfernen, bleiben die anderen unverändert.

Weiter: [Arbeit über mehrere Repositories](/docs/getting-started-multiple-repositories) und [Ihre erste Mission](/docs/missions-first-mission).
