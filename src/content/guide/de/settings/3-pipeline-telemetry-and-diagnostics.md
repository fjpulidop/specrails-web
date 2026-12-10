<!-- guide-revision: mission-first-v1 -->

# Ein Problem mit Nachweisen diagnostizieren

Ein nützlicher Problembericht nennt die Anwendungsversion, den betroffenen Vorgang und den beobachtbaren Fehler, ohne fremde Projektdaten preiszugeben.

## Den relevanten Zustand festhalten

Notieren Sie Ihr Betriebssystem, die Specrails-Version, den Anbieter, die Lauf- oder Unterhaltungs-ID und den genauen Fehler. Fügen Sie den fehlgeschlagenen Schritt und die relevanten Logs bei. Unterscheiden Sie eine getrennte Oberfläche von einer leeren Datenbank: Prüfen Sie zuerst den Status von Backend und Runtime, bevor Sie schließen, dass Daten verloren gegangen sind.

Nennen Sie bei Lieferproblemen Repository, Branch und Aktion. Bewahren Sie lokale Änderungen und Worktrees auf, bis der Fehler verstanden ist. Geben Sie bei Browserproblemen an, ob Sie die native App oder eine Entwicklungs- bzw. Browser-Oberfläche verwendet haben.

## Einen Problembericht speichern

**Problem melden** speichert eine ZIP-Datei auf Ihrem Rechner; nichts wird hochgeladen. Sie öffnen es unter **Einstellungen ▸ Info**, über das Banner nach einem Serverstopp oder indem Sie in der Befehlspalette *Problem melden* eingeben. Vor dem Speichern listet das Fenster jede Datei auf und zeigt ihren Inhalt: Versionen und Betriebssystem, App-Einstellungen ohne Geheimnisse, Serverlogs, unerwartete Stopps und Momente, in denen die App nicht reagierte. Tokens, Schlüssel, Passwörter und Zugangsdaten in URLs werden geschwärzt und Ihr Benutzerordner erscheint als `~`, lesen Sie die Dateien aber vor dem Teilen: Ein Projekt- oder Dateiname kann trotzdem auftauchen.

## Wenn der lokale Server stoppt

Die Desktop-App betreibt einen kleinen lokalen Server und startet ihn neu, wenn er stoppt; offene Fenster verbinden sich von selbst neu, und die Statusleiste zeigt einige Sekunden lang **Verbinde neu…**. Ein Banner erklärt, wann und warum er gestoppt hat, und Arbeit, die in diesem Moment lief, muss eventuell erneut versucht werden. Nach drei Neustarts innerhalb einer Minute hört Specrails auf, es erneut zu versuchen, und zeigt einen Dialog mit **Erneut versuchen**; Ihre gespeicherten Projekte bleiben auf der Festplatte.

## Einen begrenzten Bericht teilen

Entfernen Sie Zugangsdaten, Sitzungstokens und fremden Quellcode aus Logs oder Screenshots. Modellanfragen, Integrationen und optionale Diagnosefunktionen haben eigene Datengrenzen; „lokal zuerst“ bedeutet nicht, dass jeder konfigurierte Vorgang offline läuft.

Melden Sie eine reproduzierbare Abfolge und das erwartete Ergebnis im [Issue-Tracker](https://github.com/fjpulidop/specrails-desktop/issues) des Projekts.

## Pipeline-Telemetrie

Die Pipeline-Telemetrie zeichnet Traces, Metriken und Logs eingereihter Pipeline-Jobs lokal im Standardformat OpenTelemetry auf. Für Projekte ohne gespeicherte Wahl ist sie standardmäßig aktiv; abschalten können Sie sie unter **Projekteinstellungen ▸ Telemetrie**. Hat ein Job Telemetrie, lädt **Diagnose exportieren** eine ZIP-Datei mit den Metadaten, Signalen, dem Log und einer lesbaren Zusammenfassung des Jobs herunter. Loop-Läufe und interaktive Sitzungen wie Missionen werden nicht instrumentiert. Nichts wird irgendwohin gesendet.

## Abschlussnachweise

Der Loop-Verlauf speichert ein Endergebnis unabhängig von optionaler Anbieter-Telemetrie.
Er trennt die Prozessausführung von Core-Akzeptanz und Lieferung und unterscheidet
Schritte, Entscheider-Auswertungen und Agentenrunden. Phasendauern und Versuche stammen aus
dem Journal von Core; Kosten pro Phase werden nicht aus der Gesamtsumme abgeleitet. Ältere Runtimes
zeigen Akzeptanznachweise weiterhin als nicht verfügbar. Lesen Sie, wie Sie [das Ergebnis der Umsetzung lesen](/docs/pipeline-the-job-detail-view).
