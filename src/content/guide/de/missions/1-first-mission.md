<!-- guide-revision: mission-first-v1 -->

# Die erste Mission starten

Beginnen Sie mit dem gewünschten Ergebnis und lassen Sie die Mission dann genug Projektkontext sammeln, um eine präzise Änderung vorzuschlagen.

## Dem Agenten einen nützlichen Auftrag geben

Zum Beispiel: „Füge diesem Produkt eine Passwort-Wiederherstellung hinzu. Prüfe API und Frontend, schlage die Akzeptanzkriterien vor und warte mit der Umsetzung auf die Spec.“ Nennen Sie Einschränkungen, das bestehende Verhalten und wie Sie das Ergebnis beurteilen werden. Standardmäßig befragt Sie der Agent zuerst zu den Nutzern, den Grenzen und dazu, woran Sie erkennen, dass es funktioniert hat, und zeigt dann eine [Intent](/docs/missions-intent-mode)-Karte, der Sie zustimmen. Der Chip **Mit einem Problem beginnen** auf der Startseite der Mission startet diese Befragung.

Wählen Sie das vorgesehene Projekt. Nutzen Sie **#**, um auf eine Spec zu verweisen, und **@** für Projektkontext wie Dateien. Spec-Vorschläge haben Vorrang, und Referenzen bleiben an der Einfügestelle. Prüfen Sie die Repository-Kennzeichnung, wenn sich Dateinamen über Repositories hinweg wiederholen. Hängen Sie relevante Screenshots oder Dateien an; fügen Sie keine Zugangsdaten bei.

## Von der Unterhaltung zur Arbeit

Ist der Intent abgestimmt, wählen Sie **Erkunden**, um ihn mit dem Agenten in einer isolierten Intent-Sitzung zu bauen, oder **Delegieren**, damit der Agent die Spec schreibt und sie auf einer Rail startet. Prüfen Sie die vorgeschlagene Spec und ihren Repository-Umfang; der Agent übergibt Ihnen eine Startkarte mit bereits ausgefüllter Rail, Engine, Modell und Loop, und nichts läuft, bevor Sie **Starten** drücken. Verfolgen Sie die Live-Schritte und die Auslieferungskarten. Wenn ein Modell „fertig“ sagt, ersetzt das weder die aufgezeichnete Verifikation noch Ihre Auslieferungsentscheidung.

Während der Agent läuft, stellt Senden standardmäßig eine weitere Nachricht in die Warteschlange. Nutzen Sie die ausdrückliche Steueraktion der wartenden Nachricht, um eine Korrektur zu übermitteln, ohne den Aufruf anzuhalten. **Stopp** ist eine eigene Aktion.

Weiter: [einen laufenden Agenten lenken](/docs/missions-steering-and-receipts), dann [das Ergebnis prüfen](/docs/missions-review-and-delivery).
