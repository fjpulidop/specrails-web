<!-- guide-revision: mission-first-v1 -->

# Dare all’agente strumenti che conoscono il progetto

Specrails MCP espone strumenti strutturati per il contesto del progetto, le spec, i rail, i loop, le consegne e l’osservazione. L’agente della missione li usa per far funzionare l’applicazione con uno stato registrato, e assistenti esterni come Claude Code o Codex possono usarli per guidare Specrails dall’esterno dell’app.

## Collegare Claude Code o Codex

Specrails MCP è attivo per impostazione predefinita. Apri **Impostazioni ▸ MCP** e fai clic su **Collega** accanto a Claude Code o Codex, oppure esegui un comando nel terminale:

```bash
specrails-desktop mcp connect --client claude   # o codex
```

Specrails si aggiunge alla configurazione del client, conserva un backup del file, non scrive alcun token di accesso e verifica subito la connessione. Ripeterlo non fa danni. Poi apri una nuova sessione di Claude Code o Codex. **Copia comando** mostra il comando del client se preferisci eseguirlo tu. Per altri assistenti, usa **Copia configurazione**.

`specrails-desktop mcp status` mostra quali client sono installati e collegati. Se qualcosa non funziona, esegui `specrails-desktop mcp doctor`. Controlla l’app, il file del token di accesso, il bridge e il Node che lo esegue, la voce di ogni client e una connessione reale, e indica la soluzione per ogni problema. Non cambia niente. Dopo un aggiornamento di Node, fai di nuovo clic su **Collega** se il tuo assistente non trova più Specrails.

## Decidere cosa può fare un assistente

**Impostazioni ▸ MCP** tiene gli assistenti collegati sotto quattro livelli di permesso. **Lettura** è sempre attivo; **Scrittura**, **Avvio IA** (lanciare rail ed esecuzioni che costano denaro) e **Distruttivo** sono attivi per impostazione predefinita, e puoi disattivarne qualsiasi. Una chiamata che richiede un livello disattivato viene rifiutata con un messaggio che lo nomina. Questi livelli valgono solo per gli assistenti esterni; l’agente della missione ha i propri livelli di permesso.

**Chiedi prima di spendere** (nello stesso pannello) è l’importo oltre il quale un assistente deve chiederti conferma prima di avviare un lavoro a pagamento; merge, pull request ed eliminazioni chiedono sempre. Con **Strumenti MCP semplificati** attivo (impostazione predefinita), gli assistenti ricevono un insieme compatto di 15 strumenti come `specrails_overview`, `specrails_inbox`, `specrails_specs`, `specrails_rails`, `specrails_runs` e `specrails_wait`, con i passi successivi suggeriti e risposte nella tua lingua. Le missioni di Specrails usano sempre questo insieme.

Ogni decisione ti arriva come un breve menu con l’opzione consigliata per prima. Prima di qualsiasi azione irreversibile, o di un lavoro a pagamento oltre il tuo limite, l’assistente mostra un’anteprima e chiede; il tuo sì vale solo per quell’azione esatta. Il server MCP vive dentro l’app e ascolta solo sul tuo computer, quindi Specrails deve essere in esecuzione; chiudere la finestra lo lascia in esecuzione nell’area di notifica.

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
