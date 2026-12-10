<!-- guide-revision: mission-first-v1 -->

# Wissen, was Sie sichern müssen

Ihre Repositories und die lokalen Daten von Specrails sind unterschiedliche Teile des Arbeitsbereichs. Sichern Sie beide, wenn Sie Ihre Arbeit schützen oder umziehen.

## Beide Ebenen behalten

Quelldateien bleiben in den Ordnern, die Sie registriert haben. Specs, Runtime-Artefakte, Worktrees und Projektverlauf können eigene verwaltete Speicherorte haben. Das Standard-Datenverzeichnis von Specrails ist `~/.specrails`; eine ausdrückliche Umgebungskonfiguration kann es ändern. **Einstellungen ▸ Info** zeigt den genauen Speicherort der Datenbank. Specrails schreibt die `.gitignore` Ihres Repositorys nicht um und verteilt keine eigenen Dateien darin; die bewusste Ausnahme sind Ihre OpenSpec-Specs, die im Repository unter `openspec/` liegen, damit sie mit dem Code versioniert und geprüft werden.

Ein logisches Projekt mit mehreren Repositories behält einen Backlog und eine Integrationsidentität, während die einzelnen Repository-Mitgliedschaften getrennt bleiben. Ein hinzugefügter Ordner importiert nicht den Verlauf eines anderen Projekts.

## Speicherplatz von aufbewahrten Worktrees zurückgewinnen

Jeder Rail-Lauf arbeitet in einem eigenen Git-Worktree. Ist ein Lauf abgeschlossen, entfernt Specrails diesen Worktree nur, wenn es belegen kann, dass nichts verloren ginge; andernfalls bewahrt es ihn auf. **Einstellungen ▸ Speicher** listet die aufbewahrten Worktrees aller Projekte mit ihrer Größe, ihrer Leerlaufzeit und dem, was beim Entfernen verloren ginge. Wählen Sie die aus, die als verlustfrei markiert sind, und wählen Sie **Entfernen**; Branches bleiben erhalten, es sei denn, Sie lassen zusätzlich die löschen, die nichts Neues enthalten. Worktrees mit nicht committeten Änderungen oder Dateien, die nur dort existieren, lassen sich nicht auswählen.

Dateien, die Specrails dem Worktree eines Laufs hinzufügt, gelangen nie in den Pull Request. Wurde eine davon während des Laufs geändert, wird sie beiseitegelegt statt gelöscht, und **Außerhalb eines PR aufbewahrte Dateien** im selben Bereich listet diese Ordner auf, damit Sie sie prüfen oder löschen können.

## Bewusst verschieben oder entfernen

Prüfen Sie vor dem Verschieben eines Repositorys oder dem Löschen eines Projekts ausstehende Läufe, Lieferreferenzen und den gespeicherten Prozessverlauf. Das Entfernen einer Mitgliedschaft darf Ihre Quellordner nicht stillschweigend löschen, das Löschen von Anwendungsdaten kann jedoch deren Verlauf entfernen.

Beenden Sie die betreffenden App-Prozesse, bevor Sie eine Datenbanksicherung von Hand wiederherstellen. Bewahren Sie die ursprüngliche Sicherung auf, bis die wiederhergestellten Projekte und Pfade geprüft sind. Beheben Sie einen Startfehler nicht, indem Sie das Datenverzeichnis löschen, ohne zu verstehen, welche Daten es enthält.
