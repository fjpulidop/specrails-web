<!-- guide-revision: mission-first-v1 -->

# Einen Anbieter und seine Fähigkeiten wählen

Ausführungseinstellungen gehören zum gewählten Anbieter. Ein bekannter Modellname bedeutet nicht, dass jeder Anbieter dieselben Steuerelemente für Reasoning, strukturierte Ausgabe oder Freigaben unterstützt.

## Zuerst die Verfügbarkeit prüfen

Authentifizieren Sie die CLI des Anbieters und bestätigen Sie ihren Status in Specrails. Wählen Sie unter den Modellen und Aufwandswerten, die die Steuerelemente dieses Anbieters anbieten. Eine installierte CLI kann trotzdem scheitern, wenn ihre Sitzung, ihr Kontingent oder ihr entfernter Dienst nicht verfügbar ist.

Claude und Codex haben unterschiedliche Adapter. Nicht unterstützte Kombinationen sollten scheitern, bevor ein Loop startet; zum Beispiel kann man nicht davon ausgehen, dass ein Schritt, der eine strukturierte Antwort ohne Werkzeuge verlangt, mit jedem Anbieter funktioniert.

## Das richtige Maß an Kontrolle nutzen

Die Wahl von Anbieter und Modell einer Rail steuert deren Ausführung. Rollenprofile und das Routing pro Agent hängen vom Anbieter und vom Core-Workflow ab, den Desktop im Projekt installiert hat; prüfen Sie die wirksame Konfiguration, statt anzunehmen, dass ein Profil jeden Aufruf ändert.

Der Loop Freestyle aus der Galerie läuft mit jedem CLI-Anbieter und jeder lokalen Engine. Bei einem Start aus einer Mission übernehmen Loop-Schritte Anbieter, Modell und Aufwand der Mission, sofern ein Schritt sie im Loop-Editor nicht ausdrücklich überschreibt. Anbieterverbindungen verwalten Sie unter **Einstellungen ▸ KI-Anbieter**.

Halten Sie beim Vergleichen von Läufen Spec, Repository-Revision und Verifikationskriterien gleich. Behandeln Sie gemeldete, geschätzte und nicht verfügbare Kosten getrennt. Siehe [Profile](/docs/agents-profiles-and-the-balanced-default) und [Nutzung](/docs/insights-analytics-and-cost-tracking).
