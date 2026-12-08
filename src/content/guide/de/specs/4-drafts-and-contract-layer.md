<!-- guide-revision: mission-first-v1 -->

# Entwürfe, Verträge und eingefrorener Umfang

Entwürfe sind bearbeitbarer Planungsstand. Eine zugelassene Umsetzung behält eine Momentaufnahme ihrer Spec und ihres Repository-Umfangs, damit spätere Bearbeitungen bereits laufende Arbeit nicht neu definieren.

## Vor dem Start prüfen

Entwürfe erscheinen auf dem Board mit einer Plakette **Entwurf** und haben eventuell noch keine Priorität; sie werden nie automatisch gelöscht. Der optionale Contract Layer fügt einer Spec fünf Abschnitte hinzu: Benennungsvertrag, Datenstrukturen, Zustandsautomat, Invarianten und Liste der betroffenen Dateien. Fügen Sie ihn in Quick, über die Voreinstellungen Max oder Desktop in Explore oder später in den Spec-Details hinzu, wo ein Badge zeigt, wie viele Abschnitte zutreffen.

Halten Sie im Vertrag Schnittstellen, Datenstrukturen, Invarianten und Akzeptanzkriterien fest, wo sie wichtig sind. Bevorzugen Sie präzise Anforderungen gegenüber einer langen Liste vermuteter Dateien. Der Agent sollte Beziehungen am Quellcode überprüfen, statt eine vorgeschlagene Dateiliste als Tatsache zu behandeln.

Speichern Sie die vorgesehene Repository-Auswahl mit der Spec. Beim Start können notwendige Repositories hinzukommen, aber ein vom gespeicherten Vertrag benötigtes Ziel darf nicht stillschweigend wegfallen.

## Bewusst überarbeiten

Wenn Sie den Backlog bearbeiten, während ein Lauf aktiv ist, ändert das künftige Arbeit, nicht die eingefrorene Anfrage dieses Laufs. Nutzen Sie **Änderungen erbitten** an der Auslieferung oder fügen Sie der Spec einen Nachtrag hinzu, um die geprüfte Umsetzung mit ihrem ursprünglichen Kontext und einer ausdrücklichen Korrektur fortzusetzen.

Für einen neuen Umfang aktualisieren Sie die Spec und starten einen neuen Lauf. Vergleichen Sie das Ergebnis mit dem gespeicherten Vertrag und den [Liefernachweisen](/docs/missions-review-and-delivery), nicht nur mit der letzten Formulierung im Chat.
