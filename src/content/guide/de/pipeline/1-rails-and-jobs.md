<!-- guide-revision: mission-first-v1 -->

# Einen Loop wählen und seiner Rail folgen

Ein Loop definiert den Prozess; eine Rail ist die Ausführungsspur; ein Job oder Lauf hält fest, was tatsächlich geschehen ist. Missionen können sie für Sie starten, während das Board dieselben Steuerelemente direkt anbietet.

## Den Prozess für die Anfrage wählen

| Loop | Einsatz |
| --- | --- |
| Implement | Eine vereinbarte Spec: planen, umsetzen, reviewen und verifizieren und dabei Fehler beheben, bis die Prüfungen bestehen |
| PR-CI reparieren | Ein Pull Request, dessen CI fehlschlägt oder der mit seinem Basis-Branch kollidiert; gestartet über **CI / Konflikte reparieren** oder das Angebot einer Mission |
| Benutzerdefiniert | Ihre eigenen KI-, Shell- und Entscheidungsschritte, einschließlich Loops, die Sie aus der Galerie **Vorlagen** hinzufügen (zum Beispiel Freestyle oder SDD Quick) |
| Intent → Spec | Code, den Sie in einer [Intent-Sitzung](/docs/missions-intent-mode) gebaut haben: leitet die Spec und die OpenSpec-Änderung ab, verifiziert, reviewt, archiviert und liefert dann |

Implement ist der integrierte Loop, den Sie für eine Spec wählen. Auch PR-CI reparieren ist integriert und startet von einer Auslieferung oder einem Pull Request statt von einer Spec. Specrails legt nie von sich aus einen Loop aus der Galerie auf eine Rail. Intent → Spec wird nur aus einer Intent-Sitzung gestartet, wenn Sie **Übergeben** drücken; er erscheint nicht als Loop, den Sie für eine Spec auswählen können.

Implement führt alle Specs einer Rail in einem Lauf aus. Um unabhängige Specs parallel zu bearbeiten, legen Sie sie auf getrennte Rails: Jede Rail mit Git arbeitet in einem eigenen isolierten Worktree. **+ Hinzufügen** im Kopf der Rails legt eine weitere Spur an, und **Alle starten** startet jede bereite Rail nach einer einzigen Bestätigung, die die Gesamtkosten nennt.

## Vor dem Start prüfen

Wählen Sie vor dem Start den Anbieter, unterstützte Modelleinstellungen und die Repositories. Vor dem Start prüft **Alle starten** den freien Speicherplatz dort, wo die Worktrees liegen, ob jede Engine und GitHub angemeldet sind und wie viel Abonnementkontingent übrig ist; eine fehlgeschlagene Prüfung blockiert den Start, bis Sie das Problem behoben haben. Eine reservierte oder eingereihte Rail ist kein Nachweis dafür, dass ein Modell mit der Arbeit begonnen hat.

Gibt es genug Verlauf, zeigt die Rail, wie lange solche Läufe üblicherweise dauern und, wenn die Engine nach Nutzung abrechnet, was sie üblicherweise kosten, zum Beispiel *Üblicherweise 6–9 min · 2–4 $ für solche Läufe*. Die Spanne stammt aus mindestens fünf vergleichbaren Läufen in diesem Projekt; bis dahin steht dort *Noch nicht genug Verlauf*. Sie ist eine Schätzung, nie eine Rechnung.

## Den Abschluss als Nachweis lesen

Verfolgen Sie den aktuellen Schritt, das Verifikationsergebnis und jeden Fehlergrund. Ein erfolgreicher Basistest beweist nicht, dass die Funktion existiert; das Review muss auch das gewünschte Verhalten prüfen. Iterations-, Zeit- und Budgetlimits stoppen einen Loop, wenn er nicht sicher abschließen kann.

Erreicht ein Lauf das Nutzungslimit eines Anbieters, pausiert er, statt zu scheitern, und setzt beim Zurücksetzen von selbst fort. Sie können **Jetzt fortsetzen** oder **Nicht von selbst fortsetzen** wählen oder, bei einem Loop, dessen Schritte Specrails ausführt, **Jetzt mit einem anderen Anbieter fortfahren**. Ein Missions-Turn, der das Limit erreicht, hinterlässt eine Karte mit der Uhrzeit des Zurücksetzens und setzt nie von selbst fort.

Um eine Rail zu stoppen, nutzen Sie **Stopp** in ihrem Kopf. Ein tägliches, wöchentliches oder monatliches [Budgetlimit](/docs/insights-analytics-and-cost-tracking) pausiert die Warteschlange von selbst.

Eine abgeschlossene Umsetzung erzeugt eine [prüfbare Lieferung](/docs/missions-review-and-delivery). Sie macht nicht jede Integration oder Veröffentlichung automatisch.
