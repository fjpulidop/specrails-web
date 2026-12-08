<!-- guide-revision: mission-first-v1 -->

# Eine Spec in Explore ausarbeiten

Explore verbindet eine Unterhaltung mit einem live aktualisierten Entwurf. Nutzen Sie es, wenn die Anfrage vor der Umsetzung Untersuchung oder Entscheidungen braucht.

## Die Unsicherheit durcharbeiten

Bevor der Agent antwortet, wählen Sie, wie viel vom Projekt er sehen darf: **Minimal** (nur Ihre Nachricht), **Leicht** (dazu Ihre Specs), **Standard** (dazu OpenSpec-Specs), **Umfangreich** (Lesezugriff auf die Codebasis), **Max** (Umfangreich plus ein Durchgang mit Contract Layer) oder **Desktop** (Max plus die MCP-Server des Projekts und die von Ihnen freigegebenen). Jede Stufe kostet mehr. **Feinabstimmung** passt die Optionen von Hand an.

Beschreiben Sie das Ergebnis und geben Sie relevante Projektreferenzen an. Bitten Sie den Agenten, das bestehende Verhalten zu untersuchen, Einschränkungen zu erkennen und konkrete Optionen zu vergleichen. Beantworten Sie die Fragen, die den Entwurf verändern; übernehmen Sie keinen langen Entwurf, ohne seine Annahmen zu lesen.

Der Entwurf kann sich während des Gesprächs weiterentwickeln. Prüfen Sie nach jeder wichtigen Änderung seine Akzeptanzkriterien, Abhängigkeiten und Ziel-Repositories. Kontext aus einem anderen Repository ist nicht automatisch eine Erlaubnis, es zu ändern.

## Einen stimmigen Entwurf speichern

Wenn der Vertrag fertig ist, wählen Sie **Spec erstellen** (oder **Spec aktualisieren**, wenn Sie eine bestehende verfeinern). **Prüfen** zeigt die vorgeschlagene Spec zuerst im Vergleich zum Original. **Als Entwurf speichern** behält die Unterhaltung als Entwurfs-Spec, die Sie später mit **Weiter bearbeiten** wieder öffnen; Minimieren parkt sie im Dock, ohne dass etwas verloren geht. Beim erneuten Öffnen oder Fortsetzen eines Entwurfs sollten seine Felder erhalten bleiben, statt dass die Repository-Auswahl stillschweigend verloren geht.

Wird eine große Anfrage in kleinere Specs aufgeteilt oder in Meilensteinen geplant, prüfen Sie Umfang und Abhängigkeiten jeder Teil-Spec. Ein übergeordneter Umfang ist ein Ausgangspunkt, kein Nachweis, dass jede Teil-Spec jedes Repository braucht. Wählen Sie dann einen [Umsetzungs-Loop](/docs/pipeline-rails-and-jobs).
