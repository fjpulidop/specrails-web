<!-- guide-revision: mission-first-v1 -->

# Prozesse und aufbewahrte Logs prüfen

Öffnen Sie Prozesse in einer gespeicherten Mission, um aktive Dienste und ihren aufbewahrten Verlauf zu prüfen. Beendete Prozesse bleiben auffindbar, nachdem ihre temporären Chips im Eingabefeld verschwunden sind.

## Den relevanten Prozess finden

Durchsuchen Sie den Verlauf und prüfen Sie Befehl, Repository, Arbeitsverzeichnis und Startzeit. Öffnen Sie die Logs, um stdout und stderr zu prüfen, die Ausgabe zu filtern oder zu durchsuchen, das Mitverfolgen zu pausieren und den verfügbaren Stand zu kopieren oder herunterzuladen.

Der Verlauf übersteht Neuladen und erneutes Verbinden, sofern die Persistenz verfügbar ist. Die Aufbewahrung ist nach Alter, Anzahl und Speichergröße begrenzt; ein Log ist keine unbegrenzte Aufzeichnung. Kürzungen und Persistenzfehler sollten sichtbar bleiben.

## Mit Bestätigung stoppen

Stoppen zielt auf die registrierte Prozessidentität, nicht nur auf eine wiederverwendete PID. Solange die Bestätigung aussteht, bleibt der Stopp-Zustand sichtbar; ein Anfragefehler kann wiederholt werden, ohne vorzugeben, dass der Dienst verschwunden ist.

Nach einem Neustart von Desktop bedeutet **Getrennt**, dass die Überwachung unterbrochen wurde. Der Prozessstatus im Betriebssystem kann unbekannt sein, deshalb übernimmt oder beendet Specrails keine alte PID, als gehöre sie ihm noch. Das Löschen einer Mission oder eines Projekts entfernt auch dessen Prozessverlauf.
