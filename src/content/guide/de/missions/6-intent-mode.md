<!-- guide-revision: mission-first-v1 -->

# Intent: Sagen Sie das Problem, nicht die Lösung

**Intent** ist der Weg, in Specrails eine Arbeit zu beginnen. Statt eine Lösung zu schreiben, halten Sie den **Intent** fest: das Problem, das gewünschte Ergebnis, woran Sie erkennen, dass es funktioniert hat, wen und was es betrifft, die Grenzen und was noch niemand weiß. Specrails leitet daraus die Spec ab, und Sie prüfen die Spec, statt sie zu schreiben. (Intent ist der neue Name für das, was früher Flow hieß, und kann alles, was Flow konnte.)

## Der Intent

Ein Intent hat sechs Teile und keinen für die Lösung:

| Teil | Was hineingehört |
| --- | --- |
| **Problem** | Was heute nicht stimmt, für wen und wann es weh tut |
| **Angestrebtes Ergebnis** | Was gilt, wenn es gelöst ist, mit optionaler Hypothese |
| **Woran wir es erkennen** | Beobachtbare Signale; sie werden zu Akzeptanzkriterien |
| **Wen und was es betrifft** | Menschen, Bildschirme oder Systeme |
| **Rahmenbedingungen** | Grenzen, die jede Lösung einhalten muss |
| **Offene Fragen** | Was noch niemand weiß; Agenten untersuchen es, statt zu raten |

Nennen Sie eine Lösung („einen Redis-Cache hinzufügen“), behält der Intent deren Zweck („die API antwortet in unter 200 ms“) als Ergebnis. Ihre Lösung wird zur Rahmenbedingung, wenn Sie sie verlangen, oder zur offenen Frage, wenn sie nur eine Option ist. Ein Intent bleibt in Specrails und wird nie an Jira gesendet.

## Woher ein Intent kommt

- **In einer Mission.** Beschreiben Sie eine Arbeit, befragt Sie der Agent zu Nutzern, Grenzen und dazu, woran Sie den Erfolg erkennen, und zeigt eine **Intent**-Karte mit allen Teilen und, bei mehrdeutiger Anfrage, zwei Lesarten. Klicken Sie eine Lesart an oder antworten Sie mit eigenen Worten; jede offene Frage lässt sich direkt auf der Karte beantworten. Ist der Intent abgestimmt, zeigt die Karte **Abgestimmt** und fragt **Wie möchtest du weitermachen?**. Um den Intent-Schritt in einer Mission zu überspringen, senden Sie `#noframe`; `#frame` schaltet ihn wieder ein.
- **In Spec hinzufügen.** **Intent** ist der erste Modus und wird standardmäßig geöffnet. Beschreiben Sie das Problem, drücken Sie **Intent und Spec schreiben** und prüfen Sie beides. Siehe die [Modi von Spec hinzufügen](/docs/specs-specs-and-the-backlog).
- **An jeder Spec.** Der Intent steht in den Spec-Details über der Beschreibung, wo Sie jeden Teil bearbeiten können; eine Spec ohne Intent bietet **Intent hinzufügen** an.

Jeder Agent, der an der Spec arbeitet, erhält zuerst den Intent, als Quelle der Wahrheit für das Warum und das Ergebnis, nie für das Wie. Liefert ein Rail eine Spec mit Intent aus, wird er als `intent.md` in die OpenSpec-Änderung geschrieben und liegt damit in Git neben dem Code.

## Erkunden oder Delegieren

Ein geklärter Intent bietet zwei gleichwertige Wege. Keiner wird empfohlen; Sie entscheiden.

- **Erkunden** baut es gemeinsam mit einem Agenten in einer isolierten Intent-Sitzung. Stimmt das Ergebnis, leitet ein Rail die Spec aus dem Gebauten ab. Geeignet, wenn die Form noch unklar ist: etwas Exploratives oder Visuelles.
- **Delegieren** lässt den Agenten die Spec aus dem Intent schreiben. Sie prüfen sie, und ein Rail baut sie mit [Implement](/docs/pipeline-rails-and-jobs). Geeignet, wenn klar ist, was Sie wollen.

## Eine Intent-Sitzung starten

Wählen Sie **Erkunden**. Die Bestätigung **Mit dem Agenten erkunden** öffnet sich: Specrails legt einen isolierten Worktree auf einem eigenen Intent-Branch an, in dem der Agent Code schreiben kann, und Ihr Hauptbranch bleibt unberührt. Drücken Sie **Erkundung starten**. Eine Platzhalter-Spec mit Ihrem Intent erscheint auf dem Board mit dem Label **Im Intent**; ein Klick bringt Sie zurück zur Mission.

Auch jede bestehende Spec lässt sich erkunden: Wählen Sie **Mit dem Agenten erkunden** im Menü der Spec auf dem Board, in den Spec-Details oder auf einer Startkarte einer Rail. Dieselbe Bestätigung zeigt die Spec, ihren Intent, die Engine und in einem Projekt mit mehreren Repositories eine Auswahl **Repository**. Die Spec selbst geht **Im Intent** (es wird kein Platzhalter angelegt). **Verwerfen** gibt sie genau so zurück, wie sie war; nach der Auslieferung wird die Spec aus dem Gebauten neu geschrieben, und ihr ursprünglicher Text bleibt als Kommentar erhalten.

## In mehreren Repositories arbeiten

Ein Intent kann in mehreren Repositories des Projekts arbeiten. Die Intent-Karte nennt sie („Arbeitet in A, B, C“), und der Agent kann ein weiteres Repository hinzufügen, wenn er eines braucht.

- Jedes Repository bekommt einen eigenen Worktree, alle auf demselben Branch. Der Agent schreibt nur darin.
- Die Startreihenfolge wird als Abhängigkeiten zwischen den PRs der Repositories festgehalten (A → B oder A & B → C) und in Wellen angezeigt, etwa „A → B & C“.
- Jedes Repository hat seine eigene OpenSpec-Änderung.

Siehe [Ein Projekt, mehrere Repositories](/docs/getting-started-multiple-repositories).

## Behalten Sie beim Bauen die Kontrolle

Eine Leiste über dem Eingabefeld zeigt den Worktree-Branch, die geänderten Dateien mit hinzugefügten und entfernten Zeilen und die tatsächlichen Kosten laut Anbieter (nie eine Schätzung).

- **Änderungen ansehen** listet jede geänderte Datei mit Status und +/−, in allen Repositories, gemessen ab dem Commit, mit dem der Intent begonnen hat.
- **Intent pausieren** hält den Agenten an und behält Worktree und Spec. Die Mission bietet dann **Intent fortsetzen**, auch nach einem Neustart der App.
- **Verwerfen** löscht nach einer Bestätigung den Worktree, seinen Branch und die Platzhalter-Spec. Eine zuvor vorhandene Spec kommt genau so zurück, wie sie war.
- **Jederzeit unterbrechen**: Schreiben Sie, während der Agent arbeitet, und Ihre Nachricht unterbricht den aktuellen Schritt.
- **Die App ausprobieren**: Gibt es etwas zum Ausprobieren, bietet der Agent **App starten**, **Starten und im lokalen Netzwerk freigeben** oder **Nicht jetzt** an. Während sie läuft, öffnet **Vorschau** sie; sie läuft aus der Kopie des Intents, und Specrails beendet sie, wenn Sie pausieren, verwerfen oder übergeben.

Intent schreibt nur in seine Worktrees, einen pro Repository; außerhalb von Intent bleiben Missionen schreibgeschützt. Eine Mission hat jeweils einen Intent.

## Übergeben

Sind Sie mit dem Ergebnis zufrieden, drücken Sie **Übergeben**. Das wird abgelehnt, solange noch nichts gebaut wurde, also solange in keinem Repository eine Datei geändert ist. Die Zeile zeigt **Bereit, ein PR zu werden**, und die Karte **Mach aus diesem Intent einen geprüften PR** öffnet sich, mit bereits gewähltem Rail, Engine, Modell und Aufwand. Passen Sie sie bei Bedarf an und drücken Sie **Starten**, oder **Noch nicht**, um zurückzugehen. Ist das Review-Limit oder ein Budget erreicht, sagt die Zeile es und es wird nichts gestartet.

Das Rail leitet Spec und OpenSpec-Änderung aus dem Gebauten ab, verifiziert und prüft sie, archiviert die Änderung und liefert wie jeder Lauf aus. Die Auslieferungskarte erscheint in der Mission, und das [Review-Paket](/docs/missions-review-and-delivery) zeigt, wie viel der Änderung die abgeleitete Spec erklärt. Scheitert der Lauf aus technischen Gründen, kehrt die Arbeit unversehrt in den Intent zurück.

Bei mehreren Repositories friert **Übergeben** alle Worktrees ein und startet eine einzige Auslieferung für die Gruppe, mit einem PR pro Repository. Jede PR-Beschreibung enthält einen Block „Part of a multi-repository change“, der die anderen Repositories mit den Links zu ihren PRs und „Merge after: …“ auflistet. Ist der Lauf erfolgreich, wird die OpenSpec-Änderung jedes Repositorys archiviert und seine Specs werden zusammengeführt; eine Änderung, die sich nicht archivieren lässt, bleibt in diesem PR aktiv. **Zurück zum Intent** und **Neu starten** wirken für alle Repositories.

## Wenn eine Prüfung hier nicht laufen kann

Ein Lauf verifiziert die Änderung mit den Verifikationsbefehlen des Projekts oder, falls es keine gibt, mit der erkannten Prüfung jedes Repositorys (ein Test-Skript in package.json, pytest, go test oder cargo test). Außerdem führt er die Befehle aus, die die tasks.md der Änderung vorschlägt.

Kann eine Prüfung auf diesem Rechner nicht laufen, etwa weil es keine gibt, eine Toolchain fehlt oder eine private Registry mit 401 antwortet, hält der Lauf bei der Prüfung an und sagt, was zu ergänzen ist. Er scheitert nicht mit einer kryptischen Fehlermeldung.

Wenn Ihre CI diese Prüfungen ausführt, öffnen Sie auf der Karte **Übergeben** den Bereich **Vorgehen ändern** und aktivieren **Verifikation der CI überlassen, wenn eine Prüfung hier nicht laufen kann**. Die Option ist standardmäßig aus.

- Eine Prüfung, die hier nicht laufen kann, stoppt den Lauf nicht mehr. Er geht weiter zum Review, in dem der Reviewer Code und Tests liest, archiviert dann die Änderung und liefert aus.
- Prüfungen, die laufen können, entscheiden weiterhin.
- Das Review-Paket warnt, dass die Änderung nicht lokal verifiziert wurde, und bittet Sie, vor dem Mergen die CI des PRs zu prüfen. Die PR-Beschreibung beginnt mit „Not verified locally.“
- **Neu starten** behält Ihre Wahl bei.

Kommt ein Lauf zurück, weil eine Prüfung nicht laufen konnte, bietet der Intent-Agent diese Option an.

## Jira erst bei der Auslieferung

Jira erhält nichts, solange Sie im Intent sind oder wenn Sie ihn verwerfen. In mit [Jira](/docs/integrations-jira-integration) verbundenen Projekten wird das Issue erst angelegt, wenn die Auslieferung das Review erreicht, dann bereits vollständig mit der abgeleiteten Spec.

## Voraussetzungen

Intent setzt voraus, dass das in Desktop integrierte Specrails Core es unterstützt. Ist **Erkundung starten** deaktiviert, listet die Karte auf, was fehlt; aktualisieren Sie Specrails Core unter **Desktop-Einstellungen → Updates → Specrails Core**. Die Intent-Kosten erscheinen in Analytics als eigene Fläche **Intent**.
