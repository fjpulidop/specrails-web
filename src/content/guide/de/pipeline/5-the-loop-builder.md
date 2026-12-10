<!-- guide-revision: mission-first-v1 -->

# Einen wiederverwendbaren eigenen Loop bauen

Der Loop Builder macht aus einem Prozess verbundene Schritte, die Sie prüfen und wiederverwenden können. Beginnen Sie mit einem integrierten Loop, wenn er passt, und passen Sie dann die Prüfungen an, die Ihr Projekt tatsächlich braucht.

## Einen integrierten Loop bearbeiten

Die integrierten Loops sind Implement und PR-CI reparieren (dazu Auf Mobilgerät testen, wenn ein Plugin für Mobilgeräte installiert ist). Öffnen Sie einen und bearbeiten Sie ihn direkt wie jeden anderen Loop. Nichts ändert sich, bevor Sie veröffentlichen; danach wird Ihre Version überall verwendet, wo dieser integrierte Loop läuft, auch in Rails, Missionsstarts und Companion. **Original wiederherstellen** setzt ihn auf die mit Desktop ausgelieferte Version zurück, und **Duplizieren** legt stattdessen eine separate Kopie an. Integrierte Loops lassen sich nicht löschen. **Auf einem PR ausführen…** startet PR-CI reparieren auf einem beliebigen offenen Pull Request des Projekts. Der Loop Intent → Spec ist nicht in der Bibliothek: Er läuft nur aus einer [Intent-Sitzung](/docs/missions-intent-mode).

Freestyle und SDD Quick (OpenSpec) sind fertige Loops in der Galerie **Vorlagen**. Fügen Sie einen bewusst hinzu, wenn Sie ihn möchten; Specrails legt sie nie von sich aus auf eine Rail. Eine Rail, die noch auf einen der alten integrierten Loops eingestellt war, fällt auf Implement zurück, und ein integrierter Loop, den Sie bearbeitet hatten, bleibt als gewöhnlicher Loop in Ihrer Bibliothek erhalten.

## Jedem Schritt einen Vertrag geben

Nutzen Sie KI-Schritte für Untersuchung oder Umsetzung, Shell-Schritte für deterministische Befehle und Entscheider für ausdrückliche Fortsetzungsbedingungen. Verbinden Sie Erfolgs- und Fehlerpfade und legen Sie, wo verfügbar, Iterations-, Zeit- und Budgetlimits fest.

Ein nützlicher Verifikationsschritt testet sowohl den Build als auch das gewünschte Verhalten. Eine Reparaturanweisung muss den gemeldeten Fehler angehen: Eine fehlende Umsetzung braucht Umsetzungsarbeit, während ein fehlgeschlagener Test eine gezielte Korrektur brauchen kann. Reduzieren Sie nicht jeden Fehler auf „mach die Tests grün“.

## Den Repository-Umfang festlegen

Wählen Sie das Repository für Befehle, die von einem Arbeitsverzeichnis abhängen. Bei koordinierter Arbeit muss der Start jedes erforderliche Ziel enthalten. Vermeiden Sie Shell-Befehle, die über einen relativen Pfad außerhalb des ausgewählten Umfangs auf ein anderes Repository schließen.

Prüfen Sie die Vorschau des Graphen, verifizieren Sie die Fähigkeiten des Anbieters und probieren Sie eine begrenzte Änderung aus, bevor Sie den Loop breit wiederverwenden. Der Ende-Knoten eines Graphen hält das konfigurierte Ergebnis fest; prüfen Sie seine Nachweise, bevor Sie [die Lieferung akzeptieren](/docs/missions-review-and-delivery).

## Den Graphen zusammensetzen und validieren

Nutzen Sie den Katalog, den Ihre Desktop-Version bereitstellt. Ziehen Sie Schritte auf die Arbeitsfläche, verbinden Sie ihre Ergebnisse und konfigurieren Sie jeden Schritt in seinem Inspektor. Validieren Sie den Graphen vor dem Veröffentlichen; beheben Sie die gemeldeten Knoten- und Parameterfehler vor dem Start. Specrails Core ist die in Desktop integrierte Engine, die diese Workflows ausführt. Verwalten Sie ihre Version unter Desktop-Einstellungen → Updates → Specrails Core.

Geben Sie jeder Rolle nur den Zugriff, den sie braucht. Trennen Sie lesende Untersuchung von Codeänderungen und verbinden Sie Änderungen mit ausdrücklicher Verifikation. Parallele Zweige teilen sich das Workflow-Budget; ein erfolgreicher Ende-Knoten allein belegt nicht, dass ein schreibender Workflow verifizierte Nachweise hat.

Wenn der ausgewählte Core Aufruflimits bereitstellt, bieten Prompt-, Rollen- und
Entscheider-Bausteine `timeoutMs` und `idleTimeoutMs` an. Setzen Sie ein Limit auf `0`, um diesen
Schritt-Timer zu deaktivieren, oder entfernen Sie das Feld, um den Standard zu übernehmen. Budgets
und Abbruch für den gesamten Workflow gelten weiterhin. Ein Verifikationsschritt, der eine blockierende
Frage stellt, wartet auf Ihre Antwort, bevor er ein Erfolgsergebnis akzeptiert.

Wenn ein gespeicherter Legacy-Graph zum ersten Mal durch Core-Bausteine ersetzt wird, bleibt sein ursprünglicher Graph erhalten. Die Bibliothek bietet dann **Ursprünglichen Graphen exportieren** an. Der Export hat einen eigenen Namen, sodass Sie ihn als separaten Entwurf importieren können, ohne den aktuellen Workflow zu ersetzen. Umwandlung und spätere Bearbeitungen veröffentlichen einen Loop nie automatisch.

Nutzen Sie **Variablen setzen** für Zustand, der eine Pause überstehen muss: Setzen Sie typisierte JSON-Werte oder passen Sie einen bestehenden Ganzzahlzähler an. Dieser Baustein ruft keine KI auf. Alle Aktualisierungen werden gemeinsam übernommen; ein ungültiger Zähler lässt alle Variablen unverändert. Variablen in einer gemappten Komponente bleiben lokal in dieser Komponente.

Bei einem Entscheider kann **Fortsetzen, solange diese Bedingung erfüllt ist** unfertige erforderliche Arbeit schützen. Zum Beispiel wandelt `$vars.failedPass == true` einen Stopp-Vorschlag in Fortsetzen um, bis der Workflow dieses Flag zurücksetzt. Die Entscheidung läuft trotzdem, und wiederholte unveränderte Arbeit unterliegt weiterhin dem Limit für fehlenden Fortschritt. Fragen an Menschen pausieren weiterhin für eine Antwort.

Um einen gespeicherten Legacy-Loop zu migrieren, wählen Sie **In Core umwandeln** in der Loop-Bibliothek. Wählen Sie das ursprüngliche Repository, wenn ein Shell-Schritt keinen ausdrücklichen Umfang hat. Die Umwandlung validiert den Graphen und speichert einen Entwurf mit einer exportierbaren Kopie des Originals. Prüfen Sie die verbundenen Schritte und veröffentlichen Sie ausdrücklich. Laufende Loops lassen sich nicht umwandeln; widersprüchliche Bearbeitungen bleiben erhalten. Umgewandelte schreibende Schritte erfordern echte Verifikationsbefehle, und SDD Quick nutzt die in Core enthaltene OpenSpec-Version. Aktualisieren Sie Core, wenn die Umwandlung nicht verfügbar ist.

Um zu sehen, welche gespeicherten Loops noch Aufmerksamkeit brauchen, öffnen Sie **Core-Migrationsprüfung** in der Loop-Bibliothek und wählen Sie **Prüfen**. Sie listet Loops auf, die der installierte Core ablehnt, Loops, die zur Umwandlung bereit sind, und Loops, die ein Repository oder eine andere Korrektur brauchen. Sie wandelt nie etwas von sich aus um und veröffentlicht nichts.

Ein künftiger Core, der nur Core-Workflows ausführt, weigert sich, einen nicht umgewandelten Loop auf einer Rail zu starten. Desktop zeigt dann eine Meldung, die Sie zu **In Core umwandeln** führt, statt einen Lauf zu starten, der mittendrin scheitern würde. Bereits gestartete Läufe behalten die Core-Version, mit der sie erstellt wurden.
