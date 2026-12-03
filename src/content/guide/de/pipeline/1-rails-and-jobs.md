<!-- guide-revision: mission-first-v1 -->

# Einen Loop wählen und seiner Rail folgen

Ein Loop definiert den Prozess; eine Rail ist die Ausführungsspur; ein Job oder Lauf hält fest, was tatsächlich geschehen ist. Missionen können sie für Sie starten, während das Board dieselben Steuerelemente direkt anbietet.

## Den Prozess für die Anfrage wählen

| Loop | Einsatz |
| --- | --- |
| Implement | Eine vereinbarte Spec mit Architektur, Umsetzung und Review |
| Benutzerdefiniert | Ihre eigenen KI-, Shell- und Entscheidungsschritte, einschließlich Loops, die Sie aus der Loop-Galerie hinzufügen (zum Beispiel Freestyle oder Quick SDD) |
| Intent → Spec | Code, den Sie in einer [Intent-Sitzung](/docs/missions-intent-mode) gebaut haben: leitet die Spec und die OpenSpec-Änderung ab, verifiziert, reviewt, archiviert und liefert dann |

Implement ist der einzige integrierte Loop, und Specrails bietet von sich aus nie andere Loops an. Intent → Spec wird nur aus einer Intent-Sitzung gestartet, wenn Sie **Übergeben** drücken; er erscheint nicht als Loop, den Sie für eine Spec auswählen können.

Implement führt alle Specs einer Rail in einem Lauf aus. Um unabhängige Specs parallel zu bearbeiten, legen Sie sie auf getrennte Rails.

Wählen Sie vor dem Start den Anbieter, unterstützte Modelleinstellungen und die Repositories. Prüfen Sie Voraussetzungen und Kapazität: Eine reservierte oder eingereihte Rail ist kein Nachweis dafür, dass ein Modell mit der Arbeit begonnen hat.

## Den Abschluss als Nachweis lesen

Verfolgen Sie den aktuellen Schritt, das Verifikationsergebnis und jeden Fehlergrund. Ein erfolgreicher Basistest beweist nicht, dass die Funktion existiert; das Review muss auch das gewünschte Verhalten prüfen. Iterations- und Zeitlimits stoppen einen Loop, wenn er nicht sicher abschließen kann.

Eine abgeschlossene Umsetzung erzeugt eine [prüfbare Lieferung](/docs/missions-review-and-delivery). Sie macht nicht jede Integration oder Veröffentlichung automatisch.
