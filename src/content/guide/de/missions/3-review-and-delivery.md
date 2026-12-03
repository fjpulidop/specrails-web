<!-- guide-revision: mission-first-v1 -->

# Ergebnisse prüfen und übernehmen

Eine Umsetzung liefert Änderungen und Nachweise zur Prüfung. Bestehende grüne Tests allein beweisen nicht, dass die gewünschte Funktion umgesetzt wurde.

## Die passende Aktion wählen

Lokal integrieren übernimmt die Arbeit in den geprüften Integrationsbranch. Checkout verschiebt den Arbeitsbranch in den lokalen Repository-Ordner; das akzeptiert die Spec noch nicht. Prüfen Sie vor einer PR Repository, Zielbranch und Diff. Specrails öffnet PRs als Entwurf und führt sie nie zusammen: Den Merge erledigen Sie oder Ihre Reviewer in GitHub. Ein Worktree ist ein isolierter Git-Checkout und kein von GitHub gehosteter Arbeitsbereich.

## Das Review-Paket lesen

Das Review-Paket listet Hinweise auf, bevor Sie entscheiden. Fehlgeschlagene Installationen von Abhängigkeiten stehen ganz oben, zum Beispiel eine private Registry, die mit 401 antwortet, denn die Prüfungen, die sie brauchen, sind nicht gelaufen. Die Zahl der Testdateien umfasst alle Repositories der Änderung. Hat der Lauf [die Verifikation der CI überlassen](/docs/missions-intent-mode), meldet das Paket, dass die Änderung nicht lokal verifiziert wurde: Prüfen Sie vor dem Mergen die CI des PRs.

## Teilergebnisse erhalten

Prüfen Sie bei mehreren Repositories jede Lieferung, einschließlich ausdrücklich unveränderter Ergebnisse. Die Integration ist keine atomare Transaktion über Repositories hinweg: bereits akzeptierte Ergebnisse bleiben erhalten, wenn eine andere Aktion scheitert.

Bewahren Sie bei Konflikten oder geänderter Basis lokale Änderungen auf, lesen Sie den Fehler und wiederholen Sie nur die offene Aktion. Löschen Sie keinen Worktree, um eine Karte auszublenden. Eine Revision behält den eingefrorenen Umfang und den vorherigen Lieferkontext.

Bei einem Intent über mehrere Repositories mergen Sie in der festgehaltenen Startreihenfolge. Ein Repository vor denen zu mergen oder zu veröffentlichen, von denen es abhängt, wird abgelehnt; nach einer Bestätigung können Sie es erzwingen.
