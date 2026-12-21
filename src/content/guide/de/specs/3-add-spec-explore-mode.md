<!-- guide-revision: mission-first-v1 -->

# Mit einem neuen Leser prüfen

Bevor er gespeichert wird, gibt Specrails den Intent einem neuen Leser: einem anderen Modell, das dein Gespräch nicht gesehen hat, genau so, wie ihn ein Agent bekäme, der ihn allein baut. Der Leser markiert vage Kriterien, Teile des Ergebnisses, die kein Kriterium abdeckt, und alles, was er raten müsste. Er kann vorschlagen, einen Intent aufzuteilen, der zwei unabhängige Ergebnisse enthält.

Jede Markierung steht neben dem, was sie betrifft. Wähle **Vorschlag übernehmen** oder **Als Kriterium hinzufügen**, formuliere es selbst um oder wähle **Passt so**. Eine Markierung, die eine Frage stellt, hat ein eigenes Antwortfeld: Schreib Deine Antwort oder wähle **Überlass es dem Agenten**. In beiden Fällen wird sie zu einer der offenen Fragen. Der Agent im Gespräch sieht dieselben Markierungen und kann helfen, sie zu klären. **Mit neuem Leser prüfen** liest ihn erneut; nach dem ersten Lesen wird nur gelesen, was sich geändert hat.

## Ihn speichern

**Vor dem Speichern noch offen** listet auf, was fehlt: ein Titel, ein Problem, ein Ergebnis, mindestens ein Kriterium, Kriterien, die auf deine Annahme warten, Fragen, die weder beantwortet noch dem Agenten überlassen sind, und nicht geklärte Markierungen des Lesers. Fehlt nichts mehr, wähle **Als Spec speichern**.

Eine gespeicherte Spec bekommt ihre Nummer und erscheint auf dem Board. Dann bau sie: **Live bauen** oder **Auf einem Rail starten…**. Siehe [live oder allein](../pipeline/1-rails-and-jobs.md). Oder lass sie gespeichert und bau sie später.

## Ein Plan aus mehreren Specs

Für etwas Größeres kann der Agent mehrere Intents in einer Reihenfolge vorlegen: einen Plan. Ein Streifen über dem Nachrichtenfeld zeigt ihn (**Plan mit N Specs**). Jeder Intent wird wie jeder andere angenommen, gelesen und gespeichert. Sind alle gespeichert, kann der Plan als [Kette](../pipeline/5-the-loop-builder.md) gestartet werden.

[Vom Intent zur Spec](../missions/6-intent-mode.md)
