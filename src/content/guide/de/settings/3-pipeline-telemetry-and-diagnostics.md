<!-- guide-revision: mission-first-v1 -->

# Ein Problem mit Nachweisen diagnostizieren

Ein nützlicher Problembericht nennt die Anwendungsversion, den betroffenen Vorgang und den beobachtbaren Fehler, ohne fremde Projektdaten preiszugeben.

## Den relevanten Zustand festhalten

Notieren Sie Ihr Betriebssystem, die Specrails-Version, den Anbieter, die Lauf- oder Unterhaltungs-ID und den genauen Fehler. Fügen Sie den fehlgeschlagenen Schritt und die relevanten Logs bei. Unterscheiden Sie eine getrennte Oberfläche von einer leeren Datenbank: Prüfen Sie zuerst den Status von Backend und Runtime, bevor Sie schließen, dass Daten verloren gegangen sind.

Nennen Sie bei Lieferproblemen Repository, Branch und Aktion. Bewahren Sie lokale Änderungen und Worktrees auf, bis der Fehler verstanden ist. Geben Sie bei Browserproblemen an, ob Sie die native App oder eine Entwicklungs- bzw. Browser-Oberfläche verwendet haben.

## Einen begrenzten Bericht teilen

Entfernen Sie Zugangsdaten, Sitzungstokens und fremden Quellcode aus Logs oder Screenshots. Modellanfragen, Integrationen und optionale Diagnosefunktionen haben eigene Datengrenzen; „lokal zuerst“ bedeutet nicht, dass jeder konfigurierte Vorgang offline läuft.

Melden Sie eine reproduzierbare Abfolge und das erwartete Ergebnis im [Issue-Tracker](https://github.com/fjpulidop/specrails-desktop/issues) des Projekts.


## Abschlussnachweise

Der Loop-Verlauf speichert ein Endergebnis unabhängig von optionaler Anbieter-Telemetrie.
Er trennt die Prozessausführung von Core-Akzeptanz und Lieferung und unterscheidet
Schritte, Entscheider-Auswertungen und Agentenrunden. Phasendauern und Versuche stammen aus
dem Journal von Core; Kosten pro Phase werden nicht aus der Gesamtsumme abgeleitet. Ältere Runtimes
zeigen Akzeptanznachweise weiterhin als nicht verfügbar. Lesen Sie, wie Sie [das Ergebnis der Umsetzung lesen](/docs/pipeline-the-job-detail-view).
