<!-- guide-revision: mission-first-v1 -->

# Einen Lauf prüfen, bevor Sie ihn wiederholen

Die Laufdetails vereinen Schrittfortschritt, Logs, Verifikation und Lieferkontext. Beginnen Sie hier, wenn eine Umsetzung stoppt oder ein Ergebnis einer Erklärung bedarf.

## Die tatsächliche Grenze finden

Lesen Sie den fehlgeschlagenen Schritt und seinen Fehler, bevor Sie neu starten. Unterscheiden Sie fehlende Voraussetzungen, Kontingent oder Authentifizierung des Anbieters, fehlgeschlagene Befehle, unerfüllte Spec-Kriterien und Lieferkonflikte. Der letzte Absatz eines Modells ersetzt nicht das aufgezeichnete Ergebnis.

Öffnen Sie die relevanten Logs und den Diff des Repositorys. Achten Sie auf Befehle, die tatsächlich ausgeführt wurden, ihren Exit-Status und jede übersprungene Verifikation. Kosten- oder Token-Angaben können je nach Anbieter geschätzt oder nicht verfügbar sein.

## Die Fehlerkarte lesen

Ein fehlgeschlagener oder gestoppter Lauf öffnet sich auf **Fehlerursachen**: einer Diagnosekarte mit der Ursache (Tests fehlgeschlagen, Anbieterlimit, Umgebung, Port belegt, unerledigte Aufgaben, Spec abgelehnt, blockiert, Zeit abgelaufen oder unbekannt) und, sofern aufgezeichnet, dem Schritt und Versuch, bei dem er angehalten hat. Es folgen bis zu drei Abhilfen, die jeweils sagen, was sie mit Ihrer Arbeit tun: **Fortsetzen**, **Weiter zum Review**, **Spec bearbeiten und neu starten**, **Umgebung reparieren** oder die Logs an der Fehlerstelle öffnen. **Neu beginnen** liegt im Menü **⋯** und führt den Lauf erneut von der Basis aus, ohne die Arbeit dieses Versuchs.

**Fortsetzen** behält alles, was der Lauf getan hat, und macht im selben Worktree als nächster Versuch weiter. Ist die Ursache bekannt und lässt sie sich mit weiterer Arbeit beheben, setzt Specrails einmal von selbst fort und hält *Specrails hat automatisch fortgesetzt* fest; bei Zugangsdaten, Richtlinienverweigerungen, Budget- oder Nutzungslimits, einem von Ihnen gewählten Stopp oder demselben Fehler zum zweiten Mal tut es das nie. Abschalten können Sie das unter **Einstellungen ▸ KI-Anbieter ▸ Fehlgeschlagene Läufe fortsetzen**.

Unter der Karte liest eine **KI-Analyse** das Log mit demselben Anbieter und Modell und zitiert die Zeilen, auf die sie sich stützt. Sie ist als KI-Deutung gekennzeichnet und ersetzt nie die aufgezeichnete Diagnose; prüfen Sie ihre Zitate, bevor Sie danach handeln. Hat das Limit des Anbieters den Fehler verursacht, starten Sie sie selbst mit **Mit KI analysieren**.

Bei Loop-Läufen zeichnet **Ausführungsgraph** den Pfad, den der Lauf genommen hat (aktivieren Sie **Nur der gegangene Pfad**, um den Rest auszublenden), und **Protokolldetails** zeigt einen aufklappbaren Kasten pro Schritt. **Ab hier wiederholen** bei einem abgeschlossenen Versuch startet einen verknüpften Lauf genau ab diesem Punkt.

## Die richtige Arbeit fortsetzen

Nutzen Sie die Abhilfe, die die Karte für diesen Lauf anbietet. Starten Sie nicht mehrere identische Umsetzungen, nur weil eine Ansicht sich langsam neu verbindet. Prüfen Sie zuerst den maßgeblichen Status.

Eine Revision sollte die ursprünglich eingefrorene Spec und den Lieferkontext behalten. Wenn Sie einen anderen Umfang beabsichtigen, aktualisieren Sie den Backlog und starten Sie einen neuen Lauf. Bewahren Sie die Lauf-ID eines Fehlerberichts und die relevanten Logs auf, wenn Sie [ein Problem melden](/docs/settings-pipeline-telemetry-and-diagnostics).

## Das Ergebnis der Umsetzung lesen

Mit einer Core-Runtime, die Akzeptanznachweise unterstützt, zeigt der abgeschlossene Lauf vier
getrennte Zustände: Umsetzung, Validierung, Archivierung und Lieferung. „Mit Ausnahmen
verifiziert“ bedeutet, dass akzeptierte Auslegungen von Anforderungen oder fehlgeschlagene bzw.
nicht verfügbare ergänzende Prüfungen sichtbar bleiben. „Auslieferung durch Host ausstehend“
bedeutet, dass Core die Lieferarbeit des Hosts nicht ausgeführt hat, auch wenn die Änderung archiviert wurde.

Öffnen Sie **Nachweise, Ausnahmen und Phasenzeiten**, um Entscheidungen, Freigabe-Referenzen,
Messumfang und Einschränkungen, Review-Befunde und aufgezeichnete Phasenzeiten zu prüfen.
Erforderliche Prüfungen und ungelöste Anforderungen blockieren die Akzeptanz. Ein bestandener
Node-Benchmark belegt keine Rendering-Performance im Browser. Wesentliche Änderungen an
Anforderungen brauchen eine bestehende Autorisierung durch Benutzer oder Host; kleinere Auslegungen
kann der Reviewer mit dokumentiertem Grund und Auswirkung akzeptieren.

Erfolgreiche Ausführung beschreibt den Prozess. Meldet die aktuelle Runtime eine unvollständige
Umsetzung oder eine blockierte bzw. ausstehende Validierung, schließt Desktop den Lauf als blockiert ab
und schließt seine Tickets nicht. Ältere oder nicht verfügbare Runtimes zeigen Akzeptanznachweise
als nicht verfügbar; ein erfolgreicher Prozess allein ist kein Akzeptanznachweis.
Das Ergebnis ist eine Momentaufnahme zum Zeitpunkt des Abschlusses, keine erneute Validierung späterer Änderungen.

Die abschließenden Zähler unterscheiden ausgeführte Schritte, Entscheider-Auswertungen und Agentenrunden.
Ein integrierter Implement-Lauf kann einen Schritt, null Entscheider-Auswertungen und viele
Agentenrunden haben. Dauer und Versuche der Core-Phasen werden angezeigt, wenn sie aufgezeichnet
wurden; Kosten pro Phase sind nicht verfügbar, weil die Anbieternutzung Loop-Schritten zugeordnet
wird. Gültige Belege vollständiger Testläufe werden wiederverwendet, bis sich ihre Eingaben ändern;
nicht jede Phase braucht eine weitere identische Ausführung der gesamten Testsuite.

## Die ursprüngliche Ausführung fortsetzen

Gespeicherte Ausführungen behalten ihren ursprünglichen Workflow, Repository-Umfang und Lieferkontext. Beantworten Sie eine offene Frage oder geben Sie den angezeigten Vorgang ausdrücklich frei. Bei einem unterbrochenen Schreibvorgang prüfen Sie zuerst den Diff des Worktrees und wählen dann genau die Versuche aus, die wiederhergestellt werden sollen. Knoten und Umfang unterscheiden getrennte Zweige, die denselben Schritt durchlaufen haben. Das Fortsetzen behält die bestehende Ausführung und ihre Abrechnung bei.

Die Bestätigung eines Abbruchs bedeutet, dass die Anfrage aufgezeichnet wurde; warten Sie, bis die Ausführung abgeschlossen ist, bevor Sie konkurrierende Arbeit starten. Zustellbestätigungen beim Lenken unterscheiden eine angenommene Anweisung von einer, die ein späterer Agentenversuch verarbeitet hat. Keine der beiden Bestätigungen beweist, dass die gewünschte Änderung umgesetzt wurde. Fehlende Kosteninformationen bedeuten keine Kosten von null.

## Nach einem Neustart des Workflows

Setzen Sie nach einem Absturz den gespeicherten Workflow mit seiner ursprünglichen Konfiguration und seinen Repositories fort. Ein unterbrochener Schreibvorgang erfordert, nach der Prüfung des Worktree-Diffs genau den Versuch auszuwählen. Abgeschlossene Schritte werden wiederverwendet. Ein Anbieteraufruf, dessen Antwort verloren ging, zählt weiterhin als unterbrochen mit unbekannter Nutzung; er wird nie als kostenlos ausgewiesen. Lässt sich die ursprüngliche Lieferung nicht anhand gespeicherter Daten nachweisen, zeigt die Wiederherstellung einen Fehler und bewahrt den Worktree.

Pausiert ein Entscheidungsschritt für eine Frage, verwendet das Fortsetzen seine gespeicherte Entscheidung wieder und schickt die Antwort des Menschen an den folgenden Schritt. Für dieselbe Entscheidung wird das Modell nicht erneut aufgerufen. Ein pausierter Prompt kann einen weiteren Modelldurchgang brauchen, um auf Ihre Antwort zu reagieren.

## Aufbewahrung des Verlaufs

Gespeicherte Ausführungen werden standardmäßig unbegrenzt aufbewahrt. Unter **Gespeicherte Ausführungen → Aufbewahrung des Verlaufs** kann ein Projekt sie stattdessen 1 bis 3650 Tage aufbewahren. Im Hintergrund wird nichts gelöscht: Speichern Sie die Richtlinie, wählen Sie **Bereinigung prüfen** und prüfen Sie jeden Lauf und seinen Grund, bevor Sie **Abgelaufenen Verlauf löschen** wählen. Ein Lauf bleibt geschützt, solange er aktiv ist, auf Ihre Antwort oder Freigabe wartet, einen unterbrochenen Schreibvorgang hat, eine offene Lieferung besitzt oder ein Fork noch von ihm abhängt. Entfernt wird nur der Runtime-Verlauf im Specrails-Speicher des Projekts; Ihr Repository, Worktrees, das Job-Log und die Kostendaten bleiben erhalten. Ein abgelaufener Lauf wird als **Abgelaufen** angezeigt und kann nicht mehr fortgesetzt oder geforkt werden. Core-Versionen, die ein verbleibender Lauf noch nutzt, werden immer behalten.
