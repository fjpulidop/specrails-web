<!-- guide-revision: mission-first-v1 -->

# Ein Projekt, mehrere Repositories

Nutzen Sie eine gemeinsame Spec, wenn ein Feature Repository-Grenzen überschreitet, etwa ein API-Endpunkt und der Client, der ihn nutzt.

## Die Grenzen festlegen

Fügen Sie die Repositories unter **Projekteinstellungen ▸ Allgemein ▸ Repositories und Ordner** demselben Projekt hinzu, benennen Sie sie und wählen Sie für jedes den Integrations-Branch, zum Beispiel `staging`. Neue Rails und Missionen zweigen davon ab, und **Lokal integrieren** führt in ihn zusammen. Wählen Sie in der Spec die betroffenen Repositories aus. Ältere Specs ohne ausdrücklichen Umfang nutzen das Haupt-Repository. Ein Start kann Umfang hinzufügen, aber kein Repository weglassen, das seine Specs verlangen.

Git-Worktrees werden für die ausgewählten Repositories vorbereitet, bevor die koordinierte Ausführung beginnt. Jede Dateireferenz und jede Auslieferung behält ihre Repository-Zuordnung. Eigene Shell-Schritte müssen in Läufen über mehrere Repositories ausdrücklich ein Repository als Ziel angeben.

## Die ganze Änderung annehmen

Die Auslieferungskarte hat einen Abschnitt pro Repository. Prüfen und integrieren Sie sie getrennt. Die gemeinsame Spec ist erst abgeschlossen, wenn jede erforderliche Auslieferung angenommen ist, auch ein ausdrückliches Ergebnis ohne Änderungen. Eine erfolgreiche Integration bleibt festgehalten, wenn ein anderes Repository scheitert; beheben Sie den offenen Teil und versuchen Sie ihn erneut.

Git kann getrennte Repositories nicht zu einer atomaren Transaktion machen. Ein grünes Repository bedeutet nicht, dass das ganze Feature ausgeliefert ist.

Ein Mitglied zu ändern oder zu lösen ist gesperrt, solange Specs oder aktive Arbeit darauf verweisen. Lösen löscht nie lokale Dateien. Siehe [Auslieferungsentscheidungen](/docs/missions-review-and-delivery).

## Mit Intent

Ein [Intent](/docs/missions-intent-mode) kann ebenfalls in mehreren Repositories arbeiten, jedes in einem eigenen Worktree auf demselben Branch. **Übergeben** liefert einen PR pro Repository. Jede Beschreibung enthält einen Block „Part of a multi-repository change“, der die anderen Repositories mit den Links zu ihren PRs und „Merge after: …“ auflistet. Ein Repository vor denen zu mergen oder zu veröffentlichen, von denen es abhängt, wird mit **Erst die Pull Requests mergen, von denen er abhängt** abgelehnt; nach einer Bestätigung können Sie es mit **Trotzdem ausliefern** dennoch erzwingen.
