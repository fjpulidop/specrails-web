<!-- guide-revision: mission-first-v1 -->

# Dateien und ihre Nachweise erkunden

Der Explorer **Code** und der Bereich **Dateien** in einer Mission sind reine Leseoberflächen. Nutzen Sie sie, um Quellcode und aufgezeichnete Änderungen zu verstehen, nicht als Code-Editor.

## Im richtigen Repository beginnen

Wählen Sie das Repository, suchen Sie nach einem Pfad und öffnen Sie die Datei. Standardmäßig zeigt der Baum die von der KI berührten Dateien, markiert mit Herkunfts-Chips, die sie mit der Spec verknüpfen, die sie geändert hat; wechseln Sie zu allen Dateien, wenn Sie den vollständigen Baum brauchen. Derselbe Pfad in einem anderen Repository ist eine andere Referenz. Fügen Sie nützliche Dateien zur Mission hinzu, damit der Agent ausdrücklichen Kontext erhält.

Lesen Sie den Quellcode zusammen mit seiner Erklärung. Eine verständliche Zusammenfassung über dem Code beschreibt den sichtbaren Zweck, die Verantwortlichkeiten und die Beziehungen; Modell, Erstellungszeit und Aktualität helfen Ihnen einzuschätzen, ob sie noch zutreffen. Erzeugen Sie veraltete Erklärungen neu, wenn sich der Quellcode ändert. Zusammenfassungen und Änderungserklärungen teilen sich ein monatliches Limit, das Sie unter **Einstellungen ▸ Code** festlegen.

## Aufgezeichneter Arbeit folgen

Die Entstehungsgeschichte unter dem Code listet jede Spec und jeden Job auf, die die Datei gebaut haben; **Diese Änderung erklären** schreibt eine kurze Erklärung zu einer einzelnen Änderung. Die Herkunft funktioniert auch in die andere Richtung: Die Details einer Spec listen die Dateien auf, die sie berührt hat. Ein aufgezeichneter Diff beschreibt die Nachweise dieses Jobs, nicht unbedingt jede Änderung, die je an der Datei vorgenommen wurde. Fehlender Verlauf ist etwas anderes als ein Ladefehler.

Gekürzter Quellcode oder fehlende Nachweise begrenzen die Erklärung. Prüfen Sie den tatsächlichen Code und die zugehörigen Dateien, bevor Sie eine abgeleitete Beziehung akzeptieren. Nutzen Sie die [Laufdetails](/docs/pipeline-the-job-detail-view) für den breiteren Kontext von Umsetzung und Verifikation.
