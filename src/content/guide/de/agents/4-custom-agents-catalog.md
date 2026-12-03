<!-- guide-revision: mission-first-v1 -->

# Fokussierte eigene Agenten hinzufügen

Eigene Agenten bündeln eine wiederverwendbare Rolle oder einen Satz von Anweisungen. Geben Sie ihnen eine enge Verantwortung und ein klares Ergebnis, statt den gesamten Umsetzungsprozess zu duplizieren.

## Die Rolle definieren

Beschreiben Sie, welche Eingaben sie untersuchen darf, welche Arbeit sie leisten soll und welche Nachweise sie zurückgeben muss. Trennen Sie Projektfakten von Anweisungen und halten Sie Referenzen an das richtige Repository gebunden.

Nutzen Sie den unterstützten Katalog und die Anbieterkonfiguration. Verfügbarkeit und Aufruf unterscheiden sich zwischen Anbietern; eine Markdown-Datei allein beweist nicht, dass eine Rolle installiert oder aufgerufen wurde.

## Eine nützliche Übergabe testen

Probieren Sie die Rolle an einer begrenzten Aufgabe aus und prüfen Sie ihr Ergebnis. Ein Vertragsprüfer kann zum Beispiel eine API-Änderung mit ihrer Nutzung im Client vergleichen und konkrete Inkompatibilitäten melden. Er sollte eine ganze Spec nicht allein aufgrund einer Zusammenfassung als erledigt markieren.

Nutzen Sie [eigene Loops](/docs/pipeline-the-loop-builder), um die Rolle mit deterministischen Prüfungen und ausdrücklichen Fortsetzungsbedingungen zu verbinden.
