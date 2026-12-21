<!-- guide-revision: mission-first-v1 -->

# Sotto-agenti {#sub-agents}

Alcuni provider dividono un’attività tra sotto-agenti che lavorano in parallelo. Sono attivi per impostazione predefinita, e ognuno aggiunge costo. Disattivali in **Impostazioni progetto ▸ Sotto-agenti**, oppure scegli lì, in **Esegui i sub-agenti con**, un altro provider e un altro modello per loro.

Desktop rileva le CLI installate, come Claude Code e Codex. Le opzioni variano in base all’attività. Per i sottoagenti puoi usare il provider della missione o scegliere Claude o Codex nelle impostazioni del progetto. L’elenco mostra i provider rilevati e conserva la selezione salvata.

## Vedere cosa usa una missione

**Consumo**, accanto alla casella del messaggio, mostra i token e il costo della missione, per agente: l’agente principale e i suoi sotto-agenti. Ti avvisa quando la conversazione riempie gran parte della finestra dell’agente. Quando è quasi piena, `/compact` (oppure **Ricomincia con un riepilogo**) avvia una nuova sessione che conosce solo un riepilogo della missione. La tua cronologia resta.

## Connettori

Le missioni possono usare i connettori e i server MCP che hai configurato in Claude o Codex. Partono attivi, e alcuni aggiungono migliaia di token a ogni richiesta. **Impostazioni ▸ Provider di IA ▸ Connettori nelle missioni** li elenca: disattiva quelli che non ti servono. **Misura dimensioni** stima quanto aggiunge ciascuno.

[Lavorare con più missioni](4-custom-agents-catalog.md)
