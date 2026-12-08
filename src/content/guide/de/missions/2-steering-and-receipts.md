<!-- guide-revision: mission-first-v1 -->

# Einreihen, lenken und die Häkchen verstehen

Sie können die nächste Nachricht vorbereiten, während ein Agent arbeitet, oder den aktiven Aufruf ausdrücklich lenken. Senden und Stoppen sind getrennte Aktionen.

## Einreihen oder lenken

Senden während eines Laufs reiht die Nachricht für den nächsten Durchgang ein. Wartende Nachrichten bieten **Steuern**, Löschen und **Bearbeiten** an. Bei leerem Eingabefeld gehen Sie mit **↑**/**↓** auch durch die Warteschlange und können eine eingereihte Nachricht direkt bearbeiten; nach dem Löschen einer Nachricht erscheint einige Sekunden lang **Rückgängig**. Bearbeiten nutzt das Eingabefeld, sodass Referenzen, Anhänge und Entwurf wiederhergestellt werden können. Sobald die Übermittlung läuft, sind diese Aktionen deaktiviert, damit keine Eingabe verändert wird, die der Agent womöglich schon erhalten hat.

Bei Claude und Codex nutzt ausdrückliches Lenken den nativen Kanal des Anbieters. Andere unterstützte Wege übermitteln an sicheren Grenzen des Specrails-MCP; kann eine wartende Eingabe nicht rechtzeitig übermittelt werden, geht sie in einen späteren Durchgang. Eine bereits laufende Aktion wird durch Lenken nicht rückwirkend abgebrochen.

## Die Zustellbestätigungen lesen

| Symbol | Bedeutung |
| --- | --- |
| Ein graues Häkchen | **An Agent gesendet**: Übermittlung wird vorbereitet |
| Zwei graue Häkchen | **An Agent übergeben**: Der Transport hat die Übermittlung bestätigt |
| Zwei grüne Häkchen | **Vom Agenten gelesen**: Der Agent hat das Lesen der Eingabe ausdrücklich bestätigt |

Fahren Sie mit der Maus über die Bestätigung oder fokussieren Sie sie, um ihre Erklärung zu sehen. Eine spätere Modellantwort beweist nicht automatisch, dass eine Korrektur gelesen wurde. **Übergabe unbestätigt** wird nicht stillschweigend wiederholt; prüfen Sie die Nachricht, bevor Sie entscheiden, was Sie erneut senden.

Nutzen Sie Stoppen, wenn Sie den Aufruf tatsächlich beenden möchten.
