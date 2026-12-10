<!-- guide-revision: mission-first-v1 -->

# Die Missionsunterhaltung nutzen

Die Missionsunterhaltung ist der wichtigste Ort, um mit Specrails zu arbeiten. Sie verbindet Projektkontext, Referenzen, Tools und Auslieferungsentscheidungen, während das Board für die direkte Organisation verfügbar bleibt.

## Mit der Absicht beginnen

Beschreiben Sie das Ergebnis und die Grenzen. Bitten Sie um eine Untersuchung, wenn die Umsetzung noch unklar ist, und prüfen Sie eine Spec, bevor Sie größere Arbeit starten. Nutzen Sie `@` für relevanten Kontext und `#` für eine Spec oder eine andere festgehaltene Referenz; Specs haben in der Auswahl Vorrang. `@rail-N` verweist auf eine Rail mit ihren Specs und ihrem Zustand.

Referenzen gehören an die Stelle, an der Sie sie in die Nachricht einfügen. Prüfen Sie das gewählte Repository, wenn Sie Dateien mit ähnlichen Pfaden hinzufügen. Spec-Nummern und Lauf-IDs in den Antworten des Agenten sind anklickbar.

## Die Berechtigungsstufe des Agenten festlegen

Die Stufe neben dem Eingabefeld bestimmt, was der Agent darf; mit **Shift+Tab** wechseln Sie sie reihum. Jede Stufe schließt die vorherigen ein:

| Stufe | Was sie darf |
| --- | --- |
| **Beobachten** | Nur lesen; nichts ändert sich |
| **Bearbeiten** | Specs, Einstellungen und Rail-Konfiguration anlegen und bearbeiten (umkehrbar) |
| **Ausführen** | KI-Arbeit starten, die Geld kostet |
| **Autonom** | Dinge löschen und stoppen (unumkehrbar) |

Braucht eine Aktion eine höhere Stufe, hält der Agent an und nennt sie. Das Hochstufen auf **Autonom** verlangt immer Ihre Bestätigung; das Herabstufen gilt sofort.

## Die Kontrolle behalten, während gearbeitet wird

Senden während eines Turns stellt eine Folgenachricht standardmäßig in die Warteschlange. Mit **Steuern** erreicht eine wartende Nachricht den aktiven Agenten, ohne ihn anzuhalten; noch wartende Nachrichten können Sie bearbeiten und löschen. **Stopp** ist eine eigene Aktion.

Der **Arbeitsplan** folgt live der eigenen Aufgabenliste des Agenten, Schritt für Schritt: der Aufgabenliste von Claude oder dem Plan von Codex. Startet der Agent Arbeit, verfolgt ein Streifen über dem Eingabefeld den Lauf (was er gerade tut, die Zeit und die bisherigen tatsächlichen Kosten) und bietet die eine Aktion an, die er von Ihnen braucht. Aktionen, die einen neuen bezahlten Lauf starten oder die andere Personen sehen, öffnen die Karte des Laufs, damit Sie dort bestätigen.

Ein Ring neben dem Eingabefeld zeigt, wie voll der Kontext des Anbieters ist. In seinem Popover startet **Neu beginnen mit Zusammenfassung** eine neue Anbietersitzung, die nur eine schriftliche Zusammenfassung der Mission kennt; der Verlauf bleibt erhalten.

## Missionen anordnen und wiederverwenden

Klicken Sie mit der rechten Maustaste auf eine Mission in der Seitenleiste für **Geteilte Ansicht**, **Rechts öffnen** oder **Unten öffnen**, oder ziehen Sie eine Mission neben eine andere. Das Menü **Bereiche teilen und anordnen** jedes Bereichs verschiebt, tauscht, maximiert oder schließt ihn; das Schließen eines Bereichs stoppt die Mission nie. **Archivieren** hält eine abgeschlossene Mission schreibgeschützt, bis Sie sie **Wiederherstellen**; gelöschte Missionen bleiben 30 Tage unter **Zuletzt gelöscht**.

Markieren Sie Text in einer Unterhaltung für **Dazu fragen** (eine Nebenfrage, die nicht gespeichert wird), **Zur Mission hinzufügen** oder **Separate Mission starten**, von Grund auf neu oder als Abzweig mit dem Kontext der Unterhaltung.

## Sub-Agenten und Konnektoren

Manche Anbieter können Teile einer Aufgabe an Sub-Agenten übergeben, die parallel arbeiten. Sie sind standardmäßig aktiv und vervielfachen die Kosten einer Anfrage: Schalten Sie sie pro Projekt unter **Projekteinstellungen ▸ Sub-Agenten** ab, und wählen Sie unter **Sub-Agenten ausführen mit**, ob die CLI der Mission sie ausführt oder ein anderer Anbieter mit anderem Modell. Laufende Sub-Agenten erscheinen als eine kompakte Zeile unter der Antwort, die sie gestartet hat.

Missionen können auch die Konnektoren und MCP-Server nutzen, die Sie bereits in jedem Anbieter eingerichtet haben. **Einstellungen ▸ KI-Anbieter ▸ Konnektoren in Missionen** listet sie auf; schalten Sie die ab, die Ihre Missionen nicht brauchen, denn jeder kann jeder Anfrage Tokens hinzufügen. **Größen messen** schätzt diese Kosten. Eine Änderung gilt ab dem nächsten Turn.

Beginnen Sie mit [Ihrer ersten Mission](/docs/missions-first-mission) und lesen Sie dann [Zustellbestätigungen und Steuern](/docs/missions-steering-and-receipts) und [Auslieferungsaktionen](/docs/missions-review-and-delivery).
