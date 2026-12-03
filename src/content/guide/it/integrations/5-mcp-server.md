<!-- guide-revision: mission-first-v1 -->

# Dare all’agente strumenti che conoscono il progetto

Specrails MCP espone strumenti strutturati per il contesto del progetto, le spec, i rail, i loop, le consegne e l’osservazione. L’agente della missione li usa per far funzionare l’applicazione con uno stato registrato.

## Collegare Claude Code o Codex

Specrails MCP è attivo per impostazione predefinita. Apri **Impostazioni ▸ MCP** e fai clic su **Collega** accanto a Claude Code o Codex, oppure esegui un comando nel terminale:

```bash
specrails-desktop mcp connect --client claude   # o codex
```

Specrails si aggiunge alla configurazione del client, conserva un backup del file, non scrive alcun token di accesso e verifica subito la connessione. Ripeterlo non fa danni. Poi apri una nuova sessione di Claude Code o Codex. **Copia comando** mostra il comando del client se preferisci eseguirlo tu. Per altri assistenti, usa **Copia configurazione**.

Se qualcosa non funziona, esegui `specrails-desktop mcp doctor`. Controlla l’app, il file del token di accesso, il bridge e il Node che lo esegue, la voce di ogni client e una connessione reale, e indica la soluzione per ogni problema. Non cambia niente. Dopo un aggiornamento di Node, fai di nuovo clic su **Collega** se il tuo assistente non trova più Specrails.

## Solo per agenti: collegare il tuo client

Quando una persona chiede a un agente di collegarsi, leggi la [guida dedicata alla connessione MCP](https://specrails.dev/for-agents/mcp.md). Copre il collegamento con un comando, la registrazione manuale per Claude Code e Codex, la verifica e la risoluzione dei problemi. La versione web è Markdown semplice e non richiede JavaScript.

Tieni Specrails in esecuzione. Nessun token va nella configurazione del client. La sola registrazione non prova la connessione: completa `initialize`, `tools/list` e una chiamata in sola lettura, per esempio `specrails_overview` con `{"action":"app"}`.

## Tenere i riferimenti circoscritti

Un progetto logico possiede il proprio backlog. Gli identificatori di repository selezionano le singole radici di codice, mentre una spec o un’esecuzione coordinata può nominare più repository. Lo stesso percorso di file in due repository non è lo stesso riferimento.

Per implementazioni su più repository preferisci gli strumenti coordinati di rail e loop. Il vecchio avvio diretto di job resta limitato al repository principale e richiede una selezione esplicita in un progetto con più repository; non è una scorciatoia per modificare un repository secondario qualsiasi.

## Guidare un Intent

Un agente può portare avanti un intero Intent tramite MCP. `intent_start` invia il suo messaggio come primo turno. `intent_add_repository` aggiunge un repository all’Intent e `intent_launch_order` registra l’ordine tra le PR dei repository. `intent_hand_off` e `intent_relaunch` accettano `options.verifyInCi` per lasciare la verifica alla CI quando un controllo non può essere eseguito qui. L’anteprima dell’affidamento nomina i repository che non hanno alcun controllo.

## Controllare il risultato dello strumento

La disponibilità di uno strumento non prova che un’azione sia riuscita. Leggi gli errori strutturati e gli identificatori restituiti. Usa l’inventario attuale del progetto invece di indovinare un ID, un percorso o una capacità di loop da una vecchia conversazione.

La connessione della missione attiva può consegnare [messaggi di indirizzamento](/docs/missions-steering-and-receipts) promossi esplicitamente nei punti sicuri tra uno strumento e l’altro quando la consegna nativa non è disponibile. Questo non interrompe un’operazione già in corso.
