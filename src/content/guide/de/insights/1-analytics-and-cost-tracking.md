<!-- guide-revision: mission-first-v1 -->

# Nutzung und Kosten ehrlich lesen

Die Nutzung hilft Ihnen, einen Workflow zu verstehen, doch die Anbieter liefern unterschiedliche Nachweise. Unterscheiden Sie gemeldete Werte, Schätzungen und nicht verfügbare Daten.

## Die Analytics-Seite lesen

Die Seite **Analytics** eines Projekts zählt jeden KI-Aufruf in diesem Projekt: Rails, Loops und Jobs, das Schreiben von Specs, Dateizusammenfassungen, Fehleranalysen sowie die Missions- und Intent-Turns, die an das Projekt angeheftet sind. Missionen ohne angeheftetes Projekt werden nur in der Ansicht aller Projekte gezählt. Jeder Aufruf gehört zu einer von fünf Kategorien, die sagen, wofür er ausgegeben wurde: **Umsetzung**, **Missionen**, **Specs**, **Code** und **Support**.

Die Seite führt von der Summe des Zeitraums (mit der Veränderung gegenüber dem vorherigen Zeitraum) dazu, wohin das Geld geflossen ist, zu einer täglichen Zeitleiste, den Budgetlimits, Engines und Modellen, Ihren zehn teuersten Specs und der Rohtabelle der Aufrufe. Filter für Zeitraum, Kategorie und Engine stehen in der URL, sodass sich eine gefilterte Ansicht als Lesezeichen speichern lässt. **Exportieren** lädt eine Zusammenfassung oder die Rohzeilen als CSV oder JSON herunter und berücksichtigt dabei die Filter. Die Kosten einer Spec erscheinen unter ihrem Titel und verlinken auf Analytics, gefiltert auf diese Spec. **Analytics aller Projekte** in der Seitenleiste zeigt alle Projekte zusammen.

## Gleiches mit Gleichem vergleichen

Prüfen Sie, soweit verfügbar, Anbieter, Modell, Dauer, Tokens und Kosten des Laufs. Ein nicht verfügbarer Betrag bedeutet keinen kostenlosen Lauf. Geschätzte Kosten (bei Engines, die sie nicht melden) sind als solche gekennzeichnet, und wenn alle Engines über ein Abonnement laufen, ist die Summe eine Schätzung zu API-Preisen, kein berechnetes Geld. Anbieterabonnements, Kontolimits und Gebühren externer Tools sind vom lokalen Verlauf in Specrails getrennt.

Vergleichen Sie Läufe mit ähnlichem Umfang und ähnlichen Akzeptanzkriterien. Beziehen Sie Wiederholungen und Review-Arbeit ein: Ein günstiger erster Versuch kann zu einem teureren Endergebnis führen. Fehlgeschlagene und abgebrochene Läufe fließen nicht in Kostendurchschnitte ein, zählen aber zur Gesamtzahl der Läufe und zur Fehlerquote.

## Budgetlimits festlegen

Jede Obergrenze wird unter **Analytics ▸ Budget** bearbeitet: tägliche, wöchentliche und monatliche Limits pro Projekt und für die ganze App sowie ein weiches Limit pro Lauf, das pausiert und nachfragt, bevor ein Betrag überschritten wird. Tage und Wochen richten sich nach Ihrer Ortszeit. Ist ein Limit erreicht, pausiert die Warteschlange, Rails lassen sich nicht starten und ein laufender Loop hält zwischen zwei Schritten an; der Posteingang bietet **Limit erhöhen** an. Ein Loop, der nur durch das Tageslimit angehalten wurde, setzt von selbst fort, wenn der Tag zurückgesetzt wird.

Das Limit pro Lauf wird vor jedem KI-Schritt gegen das geprüft, was dieser Schritt üblicherweise kostet; ein Schritt, der weit mehr kostet als üblich, kann es also trotzdem überschreiten. Der Bereich zeigt außerdem eine Hochrechnung zum Monatsende und eine Was-wäre-wenn-Rechnung, die die jüngste Nutzung mit einem anderen Modell neu bepreist; beides sind Schätzungen. Bei einem Abonnement zeigt er Turns und Planlimits statt Dollar.

## Einem Limit nachgehen

Lesen Sie den tatsächlichen Kontingent- oder Authentifizierungsfehler des Anbieters. Kontolimits können zwischen Anwendungen und Unterhaltungen geteilt sein. Starten Sie nicht wiederholt Arbeit, um zu testen, ob ein Limit zurückgesetzt wurde: Die Statusleiste und **Einstellungen ▸ Abonnementnutzung** zeigen jedes Fenster und die Uhrzeit, zu der es zurückgesetzt wird.

Nutzen Sie die Lauf-ID und die relevanten Diagnosedaten, wenn ein aufgezeichneter Wert widersprüchlich erscheint. Teilen Sie in einem öffentlichen Bericht keine rohen Prompts, Zugangsdaten oder fremden Projektinhalte.
