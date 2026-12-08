<!-- guide-revision: mission-first-v1 -->

# Die Agentenrollen verstehen

Rollen machen eine Umsetzung leichter nachvollziehbar: Planung, Entwicklung und Review haben unterschiedliche Verantwortlichkeiten, selbst wenn derselbe Anbieter sie ausführt.

## Den Übergaben folgen

Der Architect (`sr-architect`) macht aus dem vereinbarten Umfang einen konkreten Entwurf mit Aufgaben. Der Developer (`sr-developer`) ändert die ausgewählten Repositories und verifiziert das Ergebnis. Der Reviewer (`sr-reviewer`) prüft die Umsetzung gegen die Spec, den tatsächlichen Quellcode und die Verifikationsnachweise.

Der Missions-Agent koordiniert den umgebenden Ablauf: Er kann das Projekt untersuchen, Specs anlegen, Loops starten und Lieferaktionen anbieten. Seine Unterhaltung ist nicht dasselbe wie die internen Rollensitzungen der Ausführung.

## Nachweise prüfen, nicht Bezeichnungen

Die Bezeichnung „Reviewer“ beweist nicht, dass ein Review stattgefunden hat. Achten Sie auf die aufgezeichnete Phase, die Prüfungen und die Befunde. Ein erneuter Versuch sollte die passende unvollständige Arbeit mit begrenztem Kontext fortsetzen, statt vorzugeben, eine Anbietersitzung fortzuführen, die nicht mehr existiert.

Jeder Agent, der an einer Spec arbeitet, erhält zuerst ihren [Intent](/docs/missions-intent-mode) als Quelle der Wahrheit für das Warum und das angestrebte Ergebnis; auch der Reviewer beurteilt die Arbeit daran.

Die Rollen stammen aus Specrails Core, der in Desktop enthaltenen Engine, nicht aus Dateien in Ihrem Repository; der Tab **Agenten ▸ Katalog** des Projekts zeigt die aktuelle Definition jeder Rolle. Wie Rollen verteilt werden, bestimmen der Core-Workflow, den Desktop im Projekt installiert hat, und die Fähigkeiten des Anbieters. Lesen Sie die [Anbietereinstellungen](/docs/pipeline-picking-an-engine-per-rail), bevor Sie annehmen, dass alle Adapter identische Subagenten verwenden.
