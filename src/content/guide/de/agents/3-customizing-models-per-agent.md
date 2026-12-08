<!-- guide-revision: mission-first-v1 -->

# Modelle abstimmen, ohne den Vertrag aufzugeben

Die Abstimmung von Modellen sollte eine bekannte Phase Ihres Prozesses verbessern und dabei die Spec und die Verifikationspflichten unangetastet lassen.

## Eine begrenzte Änderung vornehmen

Öffnen Sie die verfügbaren Modelleinstellungen für den Anbieter, die Rail oder die Rolle, die Sie ändern möchten. In einem Profil hat jeder Agent der Kette ein Modellfeld (bei Claude Aliasse wie `opus`, `sonnet` und `haiku`); lassen Sie es leer, gilt der Standard der Rolle. Bewährt hat sich, das Profil `default` zu **Duplizieren**, etwa zu `fast` und `max`, und nur die Modelle zu ändern, die Sie wirklich ändern wollen. Verwenden Sie unterstützte Bezeichner und Aufwandswerte. Bietet die Oberfläche eine Fähigkeit nicht an, nehmen Sie nicht an, dass ein ähnlich benannter Wert in einem Prompt sie aktiviert.

Prüfen Sie, welchen Bereich die Einstellung betrifft: eine Unterhaltung, einen Ausführungsschritt oder das Rollenprofil eines Anbieters. Speichern Sie die Änderung und prüfen Sie beim nächsten Lauf die wirksame Konfiguration.

## Qualität und Nutzung neu bewerten

Vergleichen Sie den tatsächlichen Diff, die Verifikation und die Zahl der Wiederholungen. Behalten Sie ein stärkeres Review bei, wenn die Aufgabe unbekannten Code oder Verträge zwischen Repositories betrifft. Die Kostenerfassung unterscheidet sich je nach Anbieter; nicht verfügbare Nutzung darf daher nicht als null gewertet werden.

Ein Runtime-Update kann die verfügbaren Fähigkeiten ändern. Beheben Sie Einrichtungs- oder Kompatibilitätsfehler, bevor Sie die neuen Einstellungen in einem Produktivprojekt verwenden.
