<!-- guide-revision: mission-first-v1 -->

# Sub-Agenten {#sub-agents}

Manche Anbieter teilen eine Aufgabe auf Sub-Agenten auf, die parallel arbeiten. Sie sind standardmäßig an, und jeder erhöht die Kosten. Schalte sie unter **Projekteinstellungen ▸ Sub-Agenten** aus oder wähle dort unter **Sub-Agenten ausführen mit** einen anderen Anbieter und ein anderes Modell für sie.

Desktop erkennt installierte CLIs wie Claude Code und Codex. Die Auswahl hängt von der Aufgabe ab. Für Subagenten kannst du den Anbieter der Mission verwenden oder in den Projekteinstellungen Claude oder Codex auswählen. Die Liste zeigt erkannte Anbieter und behält deine gespeicherte Auswahl bei.

## Sehen, was eine Mission verbraucht

**Verbrauch** neben dem Nachrichtenfeld zeigt die Tokens und Kosten der Mission, nach Agent: der Hauptagent und seine Sub-Agenten. Er warnt dich, wenn das Gespräch den Großteil des Fensters des Agenten füllt. Ist es fast voll, beginnt `/compact` (oder **Neu beginnen mit Zusammenfassung**) eine neue Sitzung, die nur eine Zusammenfassung der Mission kennt. Dein Verlauf bleibt erhalten.

## Konnektoren

Missionen können die Konnektoren und MCP-Server nutzen, die du in Claude oder Codex eingerichtet hast. Sie sind anfangs an, und manche fügen jeder Anfrage Tausende Tokens hinzu. **Einstellungen ▸ KI-Anbieter ▸ Konnektoren in Missionen** listet sie auf: Schalte die aus, die du nicht brauchst. **Größen messen** schätzt, wie viel jeder hinzufügt.

[Mit mehreren Missionen arbeiten](4-custom-agents-catalog.md)
