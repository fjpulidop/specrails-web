<!-- guide-revision: mission-first-v1 -->

# Dem Agenten projektbewusste Tools geben

Specrails MCP stellt strukturierte Tools für Projektkontext, Specs, Rails, Loops, Auslieferungen und Beobachtung bereit. Der Missionsagent nutzt sie, um die Anwendung mit festgehaltenem Zustand zu bedienen.

## Claude Code oder Codex verbinden

Specrails MCP ist standardmäßig aktiv. Öffnen Sie **Einstellungen ▸ MCP** und klicken Sie neben Claude Code oder Codex auf **Verbinden**, oder führen Sie einen Befehl im Terminal aus:

```bash
specrails-desktop mcp connect --client claude   # oder codex
```

Specrails trägt sich in die Konfiguration des Clients ein, sichert die Datei vorher, schreibt kein Zugriffstoken und prüft die Verbindung sofort. Mehrfaches Ausführen schadet nicht. Starten Sie danach eine neue Claude-Code- oder Codex-Sitzung. **Befehl kopieren** zeigt den Befehl des Clients, falls Sie ihn selbst ausführen möchten. Für andere Assistenten nutzen Sie **Konfiguration kopieren**.

Wenn etwas nicht funktioniert, führen Sie `specrails-desktop mcp doctor` aus. Er prüft die App, die Datei mit dem Zugriffstoken, die Brücke und das Node, das sie ausführt, den Eintrag jedes Clients und eine echte Verbindung und nennt zu jedem Problem die Lösung. Er ändert nichts. Findet Ihr Assistent Specrails nach einem Node-Update nicht mehr, klicken Sie noch einmal auf **Verbinden**.

## Nur für Agenten: den Client verbinden

Wenn eine Person einen Agenten bittet, sich zu verbinden, lesen Sie die [eigene MCP-Verbindungsanleitung](https://specrails.dev/for-agents/mcp.md). Sie behandelt das Verbinden mit einem Befehl, die manuelle Registrierung für Claude Code und Codex, die Überprüfung und die Fehlersuche. Die Webversion ist schlichtes Markdown und braucht kein JavaScript.

Lassen Sie Specrails laufen. In die Client-Konfiguration gehört kein Token. Eine Registrierung allein beweist keine Verbindung: Schließen Sie `initialize`, `tools/list` und einen nur lesenden Aufruf ab, etwa `specrails_overview` mit `{"action":"app"}`.

## Referenzen eingegrenzt halten

Ein logisches Projekt besitzt sein Backlog. Repository-Kennungen wählen einzelne Code-Wurzeln aus, während eine Spec oder eine koordinierte Ausführung mehrere Repositories nennen kann. Derselbe Dateipfad in zwei Repositories ist nicht dieselbe Referenz.

Bevorzugen Sie für Implementierungen über mehrere Repositories die koordinierten Rails- und Loops-Tools. Das ältere direkte Starten von Jobs bleibt auf das Haupt-Repository beschränkt und verlangt in einem Projekt mit mehreren Repositories eine ausdrückliche Auswahl; es ist keine Abkürzung, um ein beliebiges sekundäres Repository zu ändern.

## Einen Intent steuern

Ein Agent kann einen ganzen Intent über MCP führen. `intent_start` sendet seine Nachricht als ersten Turn. `intent_add_repository` fügt dem Intent ein Repository hinzu, und `intent_launch_order` hält die Reihenfolge zwischen den PRs der Repositories fest. `intent_hand_off` und `intent_relaunch` akzeptieren `options.verifyInCi`, um die Verifikation der CI zu überlassen, wenn eine Prüfung hier nicht laufen kann. Die Vorschau der Übergabe nennt die Repositories, die keine Prüfung haben.

## Das Tool-Ergebnis prüfen

Dass ein Tool verfügbar ist, beweist nicht, dass eine Aktion gelungen ist. Lesen Sie strukturierte Fehler und zurückgegebene Kennungen. Nutzen Sie das aktuelle Projektinventar, statt eine ID, einen Pfad oder eine Loop-Fähigkeit aus einer alten Unterhaltung zu erraten.

Die aktive Missionsverbindung kann ausdrücklich hochgestufte [Steuernachrichten](/docs/missions-steering-and-receipts) an sicheren Tool-Grenzen zustellen, wenn keine native Zustellung verfügbar ist. Eine bereits laufende Operation wird dadurch nicht unterbrochen.
