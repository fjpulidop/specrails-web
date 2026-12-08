<!-- guide-revision: mission-first-v1 -->

# Einen KI-Anbieter verbinden

Specrails koordiniert eine Coding-CLI, die Sie installieren und bei der Sie sich anmelden (Claude Code, Codex CLI, Gemini CLI oder Kimi Code), oder eine lokale OpenAI-kompatible Engine, die Sie verbinden. Installation des Anbieters, Kontozugang und Modellabrechnung bleiben von der Anwendung getrennt.

## Verbinden und prüfen

Installieren Sie die gewünschte CLI nach deren offizieller Anleitung und melden Sie sich mit dem Konto an, das Sie nutzen möchten. Specrails erkennt installierte CLIs; prüfen Sie ihre Verfügbarkeit unter **Einstellungen ▸ KI-Anbieter** und wählen Sie dann ein unterstütztes Modell und passende Einstellungen für die Mission oder die Rail.

Eine erfolgreiche Erkennung garantiert nicht, dass Kontingent oder Netzwerk beim nächsten Aufruf verfügbar sind. Beheben Sie Authentifizierungs- und Kompatibilitätsfehler, bevor Sie eine Umsetzung erneut versuchen.

## Eine lokale Engine hinzufügen

Um mit einem Modell zu arbeiten, das Sie selbst hosten, öffnen Sie **Einstellungen ▸ KI-Anbieter** und wählen **Anbieterverbindungen anzeigen** und **Lokale Engine hinzufügen**. Geben Sie eine ID und die OpenAI-kompatible Basis-URL des Servers ein (zum Beispiel `http://127.0.0.1:11434/v1`). Braucht der Server einen Schlüssel, geben Sie nur den **Namen** der Umgebungsvariable ein, die ihn enthält: Specrails speichert den Schlüssel nie. **Verbindung testen** listet die Modelle auf, die der Server anbietet; wählen Sie ein Standardmodell und speichern Sie. Die Engine steht sofort in Rails, Spec hinzufügen, Missionen und im Chat zur Verfügung.

Stellen Sie das **Kontextfenster (Tokens)** auf die tatsächliche Größe Ihres Servers ein; Missionen brauchen ein großes (64k Tokens oder mehr). Kleine Modelle (7–14B) funktionieren am besten mit der kompakten Agentenschleife, die die Voreinstellung für kleine Modelle auswählt. Tokens werden erfasst, die Kosten bleiben aber unbekannt, solange Sie keine Preise eingeben; dann werden sie als geschätzt gekennzeichnet. Lokale Engines unterstützen keine Agentenprofile, eigenen Rollen oder Anhänge. Die Qualität hängt vom Modell ab: Probieren Sie eine Explore-Sitzung aus, bevor Sie einem neuen Modell eine vollständige Umsetzung anvertrauen.

Eine App, die über das Dock, den Finder oder das Startmenü geöffnet wird, erbt die Exporte Ihrer Shell nicht. Meldet die Karte, dass die Variable im App-Prozess nicht gesetzt ist, setzen Sie sie systemweit oder starten Sie die App aus einem Terminal, in dem sie gesetzt ist.

## Die Grenze verstehen

Die App speichert Projektdaten lokal, während Modellanfragen und konfigurierte Integrationen Kontext außerhalb Ihres Rechners senden können. Wählen Sie Referenzen und Anhänge mit diesem Wissen aus.

Die Fähigkeiten unterscheiden sich: Steuerung des Reasonings, strukturierte Antworten, Sub-Agenten und das Lenken eines aktiven Durchgangs sind zwischen Anbietern nicht austauschbar. Siehe [Ausführungseinstellungen des Anbieters](/docs/pipeline-picking-an-engine-per-rail), [Lenken](/docs/missions-steering-and-receipts) und [Sub-Agenten und Konnektoren in Missionen](/docs/integrations-agent-chat).
