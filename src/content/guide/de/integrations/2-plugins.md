<!-- guide-revision: mission-first-v1 -->

# Projektintegrationen verbinden

Plugins verbinden Specrails mit Tools und Projektsystemen, etwa Hilfen zur Code-Navigation oder einem externen Ticket-Anbieter. Jedes Projekt entscheidet selbst, welche Plugins es nutzt; die Installation in einem Projekt berührt nie ein anderes.

## Aus dem Katalog installieren

Öffnen Sie **Plugins** in der Seitenleiste und wählen Sie das Projekt. Der Katalog enthält nur Plugins, die mit der App ausgeliefert werden: Es gibt kein entferntes Verzeichnis, und zur Laufzeit wird kein Code von Drittanbietern geladen. Jede Karte zeigt ihren Zustand (**Aktiv**, **Deaktiviert**, **Beeinträchtigt** oder **Verwaist**) und was sie voraussetzt.

**Installieren** zeigt zuerst die **Dateien, die geändert werden** und etwaige Voraussetzungen und installiert dann mit sichtbarem Fortschritt. Ein Plugin fügt der MCP-Konfiguration des Anbieters für dieses Projekt nur seine eigenen Einträge hinzu, schreibt die Datei nie neu und macht alles rückgängig, wenn es sich nicht als funktionsfähig bestätigen kann. **Deinstallieren** entfernt nur, was dem Plugin gehört, und **Verwaisten Eintrag entfernen** räumt Einträge auf, die eine unterbrochene Änderung hinterlassen hat.

## Zuständigkeit und Zugangsdaten prüfen

Prüfen Sie die erforderliche Konfiguration des Plugins und verwenden Sie das vorgesehene Konto und die vorgesehene Projektzuordnung. Zugangsdaten und Zugriffsregeln gehören zu dieser Integration; ein aktiviertes Plugin gewährt nicht Zugriff auf jede externe Ressource.

Bevor eine Rail läuft, gibt Specrails dem Agenten die Tools der installierten und funktionsfähigen Plugins; ein beeinträchtigtes Plugin wird für diesen Lauf übersprungen, und die Rail startet trotzdem. Auch Missionen übernehmen die MCP-Konfiguration des Projekts. Testen Sie die Verbindung und prüfen Sie importierte Daten, bevor Sie sich bei der Umsetzung darauf verlassen. Bewahren Sie externe Kennungen, damit Aktualisierungen in das richtige System zurückfließen.

## Repositories hinzufügen, ohne den Backlog aufzuteilen

Ein weiteres Repository erzeugt weder einen weiteren Integrationseigentümer noch übernimmt es einen fremden Backlog. Specs können mehrere Repositories betreffen, während die Ticket-Integration des Projekts gemeinsam bleibt.

Ist ein Plugin nicht verfügbar oder meldet es einen Fehler, bewahren Sie den Fehler auf und vermeiden Sie wiederholte Schreibvorgänge, die doppelte Einträge erzeugen könnten. Siehe [Jira](/docs/integrations-jira-integration) für die Projektzuordnung und [MCP](/docs/integrations-mcp-server) für Agentenwerkzeuge.
