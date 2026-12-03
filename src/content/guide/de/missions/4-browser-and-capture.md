<!-- guide-revision: mission-first-v1 -->

# Durchsuchen, aufnehmen und annotieren

Nutzen Sie den Missionsbrowser, um die Anwendung zu prüfen, die Sie bauen, und dem Agenten konkreten visuellen Kontext zu geben.

## Die richtige Oberfläche wählen

Die native App nutzt für den Missionsbrowser WebKit unter macOS und WebView2 unter Windows. Browserbasierte Entwicklungs- und Aufnahme-Workflows verwenden eine Oberfläche auf Basis von Playwright. Darstellung, Authentifizierung und Aufnahmefähigkeiten unterscheiden sich zwischen ihnen; eine Browseransicht ist nicht automatisch eine Aufzeichnung Ihres gesamten Desktops.

Öffnen Sie die relevante Seite, wählen Sie den Viewport und warten Sie, bis sie geladen ist. Anmelde-Popups gehören zu dieser Browsersitzung; schließen Sie die Authentifizierung im sichtbaren Popup ab und kehren Sie zur Anwendung zurück. Fügen Sie keine Passwörter oder Sitzungstokens in die Mission ein.

## Das Feedback konkret machen

Wählen Sie den relevanten Bereich oder das Element aus und annotieren Sie die Aufnahme im Editor, bevor Sie sie an die Mission anhängen. Abgeschlossene Auswahlen, auch Aufnahmen in voller Größe, durchlaufen diesen Prüfschritt. Mit Abbrechen verwerfen Sie die Aufnahme; schlägt das Anhängen fehl, bleibt der Editor geöffnet und Sie können es erneut versuchen, ohne die Annotationen zu verlieren. Erklären Sie, was falsch ist, was stattdessen passieren soll und wie es sich prüfen lässt. Zum Beispiel: „Bei dieser Breite die Hauptaktion ohne horizontales Scrollen sichtbar halten.“

Schließen Sie eine laufende Aufnahme ab oder brechen Sie sie ab, bevor Sie eine Mission in ein anderes Fenster verschieben. Die native Übergabe kann ihre Browsersitzung behalten; beim Browser-Fallback muss die Aufnahmeoberfläche eventuell zuerst geschlossen werden. Ein Screenshot belegt, was sichtbar war, nicht, dass sich die Seite korrekt verhält.
