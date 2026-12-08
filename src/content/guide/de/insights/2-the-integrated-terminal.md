<!-- guide-revision: mission-first-v1 -->

# Das Projektterminal nutzen

Das integrierte Terminal stellt Ihnen neben der Mission eine lokale Shell bereit. Es ist ein Arbeitswerkzeug, getrennt vom aufgezeichneten Verlauf der Hintergrundprozesse des Agenten.

## Es öffnen

Drücken Sie **Cmd+J** (**Strg+J** unter Windows und Linux) oder nutzen Sie den Schalter am rechten Ende der Statusleiste. Sie können bis zu zehn Sitzungen pro Projekt offen halten, jede in einem eigenen Tab, den Sie umbenennen können. Sie starten im Projektordner mit Ihrem Shell-Profil und laufen weiter, wenn Sie den Bereich ausblenden, den Tab oder das Projekt wechseln; nur das Schließen einer Sitzung beendet sie. Der Zustand des Bereichs wird pro Projekt gespeichert, und **Cmd+F** durchsucht den Verlauf der Ausgabe.

## Das Verzeichnis bestätigen

Prüfen Sie vor einem Befehl das ausgewählte Projekt, das Repository und das aktuelle Verzeichnis. In einem Projekt mit mehreren Repositories können ähnliche relative Pfade auf unterschiedlichen Code verweisen. Ein Terminal-Tab folgt nicht automatisch einem Liefer-Worktree oder einem anderswo ausgewählten Repository.

Verwenden Sie die dokumentierten Entwicklungs- und Verifikationsbefehle des Projekts. Halten Sie lang laufende Dienste sichtbar und beenden Sie den gestarteten Prozess, wenn Sie ihn nicht mehr brauchen.

## Dienste des Agenten beobachten

Für einen Server, der über die Hintergrundwerkzeuge der Mission gestartet wurde, öffnen Sie [Prozesse](/docs/insights-background-processes). Diese Ansicht behält begrenzte Logs und die Identität des Prozesses, auch wenn der Live-Chip verschwunden ist.

Terminalausgaben und Prozesslogs können Anwendungsdaten oder Geheimnisse enthalten. Prüfen Sie sie, bevor Sie sie kopieren oder an einen anderen Dienst anhängen.
