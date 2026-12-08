<!-- guide-revision: mission-first-v1 -->

# Ein Projekt und seine Repositories hinzufügen

Ein Projekt ist ein logisches Produkt mit einem gemeinsamen Backlog. Es kann ein Repository, mehrere Repositories oder zusätzliche Ordner als Kontext enthalten.

## Das Projekt anlegen

Wählen Sie auf dem Willkommensbildschirm **Erstes Projekt hinzufügen** oder in der Seitenleiste **Projekt hinzufügen**. Wählen Sie den Hauptordner (die Wurzel Ihres Repositorys) und optional einen gut erkennbaren Namen; ohne Namen verwendet Specrails den Ordnernamen. Eine kurze Prüfung bestätigt zuerst die benötigten Tools: Fehlt etwas Wesentliches, bleibt **Hinzufügen** deaktiviert, und **Mehr Infos** zeigt, wie Sie es installieren.

Es gibt keinen Einrichtungsassistenten und keinen Befehl, den Sie ausführen müssen. Das Projekt erscheint sofort in der Seitenleiste, und Sie können es gleich öffnen. Im Hintergrund bereitet Desktop mit seiner eingebauten Engine Specrails Core den Arbeitsbereich des Projekts vor: Ein kleiner pulsierender Punkt in der Projektzeile zeigt die Arbeit an und verschwindet, wenn alles bereit ist. Scheitert die Vorbereitung für einen Anbieter, funktioniert das Projekt mit den anderen trotzdem; ein bernsteinfarbener Punkt erscheint, und ein Klick darauf versucht es erneut.

Missionen, Intent und Specs funktionieren sofort. Ihr Repository wird durch diese Vorbereitung nicht verändert: Specrails legt seine eigenen Dateien in seinem Datenverzeichnis ab (siehe [wo Ihre Daten liegen](/docs/settings-where-your-data-lives)).

Für ein bestehendes Projekt nutzen Sie **Projekteinstellungen ▸ Allgemein ▸ Repositories und Ordner**, um die anderen Ordner des Produkts hinzuzufügen und für jedes Repository den Integrations-Branch zu wählen. Repository-Namen helfen, Pfade wie `frontend/src/index.ts` und `api/src/index.ts` zu unterscheiden; stabile Mitglieds-IDs halten ihren Kontext getrennt.

## Den Implementierungsumfang wählen

Eine Spec ohne ausdrückliche Auswahl zielt auf das Haupt-Repository. Wählen Sie vor dem Start jedes Repository aus, das eine Änderung braucht. Einen anderen Ordner zu lesen gibt ihm keinen Implementierungsumfang. Sekundäre Ordner ohne Git liefern Kontext, können aber keine zusätzlichen isolierten Implementierungsziele sein.

Das Projekt besitzt sein Backlog und seine Integrationen. Einen Ordner hinzuzufügen, der schon anderswo genutzt wird, übernimmt weder die Tickets des anderen Projekts noch dessen Jira-Zuordnung.

## Mehrere Projekte auf einem Repository

Sie können einem neuen Projekt ein Repository hinzufügen, das ein anderes Projekt bereits nutzt. Die Projekte sind unabhängig: Jedes hat eigene Specs, Läufe, Einstellungen und einen eigenen Specrails-Arbeitsbereich. Nur der Code-Checkout wird geteilt. Wenn Sie ein Projekt entfernen, bleiben die anderen unverändert.

Weiter: [sich zurechtfinden](/docs/getting-started-the-dashboard-tour), [Arbeit über mehrere Repositories](/docs/getting-started-multiple-repositories) und [Ihre erste Mission](/docs/missions-first-mission).
