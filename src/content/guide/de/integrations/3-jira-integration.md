<!-- guide-revision: mission-first-v1 -->

# Jira an das Projekt gebunden halten

Die Jira-Integration verknüpft die Specs eines Projekts mit Issues auf einem Jira-Board und hält ihre Status synchron, während die Arbeit läuft. Die Repository-Auswahl beschreibt, wohin Codeänderungen gehören; sie definiert die Zuständigkeit in Jira nicht neu.

## Die Zuordnung konfigurieren

Öffnen Sie **Plugins**, wählen Sie auf der Jira-Karte **Verbinden** und wählen Sie das Projekt. Der Assistent hat vier Schritte: Ihr Konto verbinden (die Jira-URL plus E-Mail-Adresse des Kontos und API-Token bei Jira Cloud oder ein persönliches Zugriffstoken bei Jira Data Center), das Jira-Projekt wählen, Status zuordnen (optional; sonst wird die automatische Erkennung nach Kategorie verwendet) und **Verbinden**. Das Token wird verschlüsselt auf Ihrem Rechner gespeichert; die App zeigt nur an, ob eines vorhanden ist.

Prüfen Sie die importierten Issue-Kennungen, Titel und Beschreibungen, bevor Sie Arbeit starten. Legen Sie fest, welches Verhalten in Jira verwaltet bleibt und welche Spec-Details in Specrails verfeinert werden. Legen Sie keine unabhängigen Kopien desselben Issues an, nur um ein anderes Repository anzusprechen. Ein Projekt synchronisiert mit genau einem Board; verschiedene Projekte können verschiedene Boards nutzen.

## Der Synchronisierung folgen

Wird eine Rail gestartet, wechselt das verknüpfte Issue auf „in Arbeit“. Ein erfolgreicher Lauf setzt es auf Ihren Review-Status, und „erledigt“ erreicht es erst, wenn der Pull Request der Auslieferung gemergt ist oder Sie das lokale Ergebnis annehmen; ein fehlgeschlagener Lauf setzt es auf „zu erledigen“ zurück, mit einem Kommentar, der Ergebnis, Lauf-ID, Kosten und Dauer enthält. Specrails fragt Jira regelmäßig nach Änderungen auf dem Board ab; sie erscheinen daher innerhalb des Abfrageintervalls und nicht sofort. Eine in einem [Intent](/docs/missions-intent-mode) erstellte Spec erreicht Jira erst, wenn ihre Auslieferung das Review erreicht.

Specs aus Jira zeigen ihren Schlüssel auf der Karte, mit **In Jira öffnen**. Die Jira-Verbindungskarte bietet **Jetzt synchronisieren**, die Liste **Ausstehende Jira-Updates** mit **Erneut versuchen**, den Schalter für die Synchronisierung und **Trennen**. Nach dem Trennen arbeitet das Projekt wieder mit lokalen Specs; vorhandene Jira-Metadaten bleiben ungenutzt erhalten und werden nicht gelöscht.

## Aktualisierungen prüfen

Prüfen Sie den externen Issue-Schlüssel vor einer Aktion, die zurückschreibt. Ein lokaler Ausführungsstatus und ein Jira-Workflow-Status gehören zu verschiedenen Systemen; ein abgeschlossener Lauf beweist nicht, dass ein Übergang im entfernten System gelungen ist. Rückschreibungen laufen über eine Warteschlange mit Wiederholungen, und ein Update, das immer wieder scheitert, erscheint im Posteingang als Jira-Synchronisierungsfehler, statt verloren zu gehen.

Schlägt eine Synchronisierung fehl, prüfen Sie den Fehler und gleichen Sie das bestehende Issue ab, bevor Sie es erneut versuchen. Ein weiterer Ordner in Specrails bewahrt den Backlog und die Integrationszuordnung des logischen Projekts.
