<!-- guide-revision: mission-first-v1 -->

# Jira an das Projekt gebunden halten

Die Jira-Integration verknüpft externe Issues mit dem gemeinsamen Workflow des Projekts. Die Repository-Auswahl beschreibt, wohin Codeänderungen gehören; sie definiert die Zuständigkeit in Jira nicht neu.

## Die Zuordnung konfigurieren

Verbinden Sie in den Projekteinstellungen des Jira-Plugins die vorgesehene Site und das Issue-Projekt. Bestätigen Sie die Authentifizierung und prüfen Sie die importierten Issue-Kennungen, Titel und Beschreibungen, bevor Sie Arbeit starten.

Legen Sie fest, welches Verhalten in Jira verwaltet bleibt und welche Spec-Details in Specrails verfeinert werden. Legen Sie keine unabhängigen Kopien desselben Issues an, nur um ein anderes Repository anzusprechen.

## Aktualisierungen prüfen

Prüfen Sie den externen Issue-Schlüssel vor einer Aktion, die zurückschreibt. Ein lokaler Ausführungsstatus und ein Jira-Workflow-Status gehören zu verschiedenen Systemen; ein abgeschlossener Lauf beweist nicht, dass ein Übergang im entfernten System gelungen ist.

Schlägt eine Synchronisierung fehl, prüfen Sie den Fehler und gleichen Sie das bestehende Issue ab, bevor Sie es erneut versuchen. Ein weiterer Ordner in Specrails bewahrt den Backlog und die Integrationszuordnung des logischen Projekts.
