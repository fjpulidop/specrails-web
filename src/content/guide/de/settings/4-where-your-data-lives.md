<!-- guide-revision: mission-first-v1 -->

# Wissen, was Sie sichern müssen

Ihre Repositories und die lokalen Daten von Specrails sind unterschiedliche Teile des Arbeitsbereichs. Sichern Sie beide, wenn Sie Ihre Arbeit schützen oder umziehen.

## Beide Ebenen behalten

Quelldateien bleiben in den Ordnern, die Sie registriert haben. Specs, Runtime-Artefakte, Worktrees und Projektverlauf können eigene verwaltete Speicherorte haben. Das Standard-Datenverzeichnis von Specrails ist `~/.specrails`; eine ausdrückliche Umgebungskonfiguration kann es ändern.

Ein logisches Projekt mit mehreren Repositories behält einen Backlog und eine Integrationsidentität, während die einzelnen Repository-Mitgliedschaften getrennt bleiben. Ein hinzugefügter Ordner importiert nicht den Verlauf eines anderen Projekts.

## Bewusst verschieben oder entfernen

Prüfen Sie vor dem Verschieben eines Repositorys oder dem Löschen eines Projekts ausstehende Läufe, Lieferreferenzen und den gespeicherten Prozessverlauf. Das Entfernen einer Mitgliedschaft darf Ihre Quellordner nicht stillschweigend löschen, das Löschen von Anwendungsdaten kann jedoch deren Verlauf entfernen.

Beenden Sie die betreffenden App-Prozesse, bevor Sie eine Datenbanksicherung von Hand wiederherstellen. Bewahren Sie die ursprüngliche Sicherung auf, bis die wiederhergestellten Projekte und Pfade geprüft sind. Beheben Sie einen Startfehler nicht, indem Sie das Datenverzeichnis löschen, ohne zu verstehen, welche Daten es enthält.
