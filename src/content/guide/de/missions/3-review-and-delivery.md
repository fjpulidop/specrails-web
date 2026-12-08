<!-- guide-revision: mission-first-v1 -->

# Ergebnisse prüfen und übernehmen

Eine Umsetzung liefert Nachweise und verlangt eine Auslieferungsentscheidung. Prüfen Sie den tatsächlichen Diff und die Verifikation jedes betroffenen Repositorys, bevor Sie die Arbeit in Ihren normalen Checkout oder einen Pull Request übernehmen.

## Die Aktionen verstehen

Ein abgeschlossener Lauf fragt nur eines: was mit seinem Ergebnis geschehen soll. Die Karte zeigt eine Hauptschaltfläche für den nächsten Schritt (den PR erstellen, ihn veröffentlichen oder ihn verifizieren) und **Prüfen**, das das Review-Paket öffnet. Der Rest liegt unter **Weitere Aktionen**.

| Aktion | Was zu prüfen ist |
| --- | --- |
| **PR erstellen** / **Veröffentlichen** | Ziel-Repository, Basis-Branch, Diff und verfügbare GitHub-Authentifizierung |
| **Lokal integrieren** | Der Integrations-Branch auf diesem Rechner; kein GitHub nötig, und Sie bestätigen zuerst |
| **Branch auschecken** | Der verifizierte Review-Branch wird in den lokalen Ordner dieses Repositorys verschoben |
| **Verwerfen** | Ergebnis und Branch werden nach Ihrer Bestätigung verworfen |
| **Änderungen erbitten** | Der ursprünglich eingefrorene Umfang und die vorherige Auslieferung bleiben die Referenz |

Specrails öffnet PRs als Entwurf und führt sie nie zusammen: Den Merge erledigen Sie oder Ihre Reviewer in GitHub. Auschecken ist nicht dasselbe wie das Annehmen der gemeinsamen Spec. Ein Worktree ist ein isolierter Git-Checkout und kein von GitHub gehosteter Arbeitsbereich. Auslieferungsaktionen behalten das Repository und die Revision, für die sie vorbereitet wurden.

**Lokal integrieren** braucht keinen sauberen Checkout. Nicht committete Änderungen, die die ausgelieferten Dateien nicht berühren, bleiben, wo sie sind; überlappende Änderungen werden in einem benannten Git-Stash gesichert und danach wiederhergestellt. Kommt es dabei zu Konflikten, bleibt die Integration bestehen, der Stash wird behalten und die Karte bietet **Meine Änderungen wiederherstellen** an. Ist **Nach lokaler Integration pushen** für das Repository aktiviert, wird der Integrations-Branch auch nach `origin` gepusht, nie erzwungen.

## Das Review-Paket lesen

Das Paket hat zwei Ansichten. **Übersicht** enthält das Urteil, die Nachweise und die Entscheidungsschaltflächen; sie beginnt mit **Worauf achten**, der kurzen Zusammenfassung des Reviewers zu den riskantesten Stellen, den Codepfaden, die kein Test abdeckt, und den Prüfungen, die nur ein Mensch vornehmen kann. **Änderungen** listet jede geänderte Datei mit ihren `+`/`−`-Zählern auf und zeigt ihren Diff in der Darstellung **Vereint** oder **Geteilt**, mit den Anmerkungen des Reviewers unter den betreffenden Zeilen. Markieren Sie Zeilen und wählen Sie **Änderung beim Agenten anfragen**, um Review-Feedback für den nächsten Lauf an der Spec zu speichern; **Im Editor öffnen** öffnet die Datei in dem Editor, den Sie unter **Einstellungen ▸ Code** gewählt haben.

**Vor dem Annehmen ansehen** listet Hinweise auf. Fehlgeschlagene Installationen von Abhängigkeiten stehen ganz oben, zum Beispiel eine private Registry, die mit 401 antwortet, denn die Prüfungen, die sie brauchen, sind nicht gelaufen. Die Zahl der Testdateien umfasst alle Repositories der Änderung. Hat der Lauf [die Verifikation der CI überlassen](/docs/missions-intent-mode), meldet das Paket, dass die Änderung nicht lokal verifiziert wurde: Prüfen Sie vor dem Mergen die CI des PRs.

Jede Auslieferung wird außerdem gegen den aktuellen Stand ihres Basis-Branchs geprüft, im Speicher und ohne Ihren Checkout zu berühren: Sie kann **Konflikt mit main** melden, eine Kollision mit der Auslieferung einer anderen Rail oder dass sich die Basis verändert hat, seit der Branch abgezweigt wurde. Dafür ist Git 2.38 oder neuer nötig.

## Den Pull Request grün halten

Nachdem Sie aus einer Mission einen PR erstellt haben, bietet die Unterhaltung **CI von PR #N überwachen und reparieren** an. Das startet nie von selbst. Wählen Sie **Starten**, und der integrierte Loop **PR-CI reparieren** wartet auf die Prüfungen, behebt fehlschlagende, löst Konflikte mit dem Basis-Branch, indem er ihn einmergt, verifiziert lokal und pusht in denselben PR, bis die Prüfungen bestehen. Er pusht nie mit Zwang, schwächt keine Prüfung ab und mergt oder schließt den PR nie; kann er nicht abschließen, hält er an und sagt, warum. Sie können ihn später mit **CI / Konflikte reparieren** auf der PR-Karte starten.

## Eine blockierte Auslieferung auflösen

Lesen Sie den gemeldeten Konflikt oder die Erklärung zum veralteten Zustand. Bewahren Sie lokale Änderungen auf, beheben Sie das konkrete Problem und wiederholen Sie die offene Aktion. Löschen Sie keinen Worktree, nur damit eine Karte verschwindet: Er kann die prüfbare Arbeit enthalten.

Bei einer Spec über mehrere Repositories muss jedes erforderliche Repository angenommen werden, auch ausdrückliche Auslieferungen ohne Änderungen. Angenommene Repositories bleiben festgehalten, wenn eine andere Integration scheitert. Prüfen Sie das Endergebnis, statt anzunehmen, dass Basistests oder eine Modellzusammenfassung beweisen, dass die Funktion umgesetzt ist.

Bei einem Intent über mehrere Repositories mergen Sie in der festgehaltenen Startreihenfolge. Ein Repository vor denen zu mergen oder zu veröffentlichen, von denen es abhängt, wird mit **Erst die Pull Requests mergen, von denen er abhängt** abgelehnt; nach einer Bestätigung können Sie es mit **Trotzdem ausliefern** dennoch erzwingen.
