<!-- guide-revision: mission-first-v1 -->

# Projektintegrationen verbinden

Plugins verbinden Specrails mit Projektsystemen wie externen Ticket-Anbietern. Konfigurieren Sie sie für das logische Projekt und nicht einzeln für jedes Repository.

## Zuständigkeit und Zugangsdaten prüfen

Öffnen Sie die Integrationseinstellungen des Projekts und prüfen Sie die erforderliche Konfiguration des Plugins. Verwenden Sie das vorgesehene Konto und die vorgesehene Projektzuordnung. Zugangsdaten und Zugriffsregeln gehören zu dieser Integration; ein aktiviertes Plugin gewährt nicht Zugriff auf jede externe Ressource.

Testen Sie die Verbindung und prüfen Sie importierte Daten, bevor Sie sich bei der Umsetzung darauf verlassen. Bewahren Sie externe Kennungen, damit Aktualisierungen in das richtige System zurückfließen.

## Repositories hinzufügen, ohne den Backlog aufzuteilen

Ein weiteres Repository erzeugt weder einen weiteren Integrationseigentümer noch übernimmt es einen fremden Backlog. Specs können mehrere Repositories betreffen, während die Ticket-Integration des Projekts gemeinsam bleibt.

Ist ein Plugin nicht verfügbar oder meldet es einen Fehler, bewahren Sie den Fehler auf und vermeiden Sie wiederholte Schreibvorgänge, die doppelte Einträge erzeugen könnten. Siehe [Jira](/docs/integrations-jira-integration) für die Projektzuordnung und [MCP](/docs/integrations-mcp-server) für Agentenwerkzeuge.
