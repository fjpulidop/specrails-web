<!-- guide-revision: mission-first-v1 -->

# Installare e collegare il provider

Installa Specrails, controlla i prerequisiti e accedi al provider che intendi usare prima di chiedere a un agente di lavorare.

## Scegli l’applicazione

Scarica un programma di installazione per il tuo computer dalla [pagina di download](/download), che elenca i programmi di installazione pubblicati su [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Le build native sono per macOS su Apple Silicon (`.dmg`) e Windows su x64 o ARM64 (`.exe`). L’app nativa include Node.js, npm e Git di cui ha bisogno, quindi su un computer appena configurato di solito non serve nient’altro da parte di Specrails.

La distribuzione npm serve Specrails in un browser e richiede Node.js 20.19+, Git e una CLI del provider autenticata:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Apri `http://127.0.0.1:4200`. In questo modo non installi l’app nativa né attivi le finestre di missione native separate. Evita di eseguire entrambe le distribuzioni sulla stessa porta.

In entrambi i casi, Desktop è l’unico software Specrails che installi. L’app nativa include Specrails Core, il suo motore; la distribuzione npm scarica da sé la versione di Core corrispondente quando prepara un progetto.

## Completa la configurazione

Installa almeno un provider supportato con la sua CLI e accedi: Claude Code, Codex CLI, Gemini CLI o Kimi Code. In alternativa puoi collegare un [motore locale](/docs/integrations-ai-providers). Specrails rileva le CLI installate; se manca uno strumento necessario, **Maggiori informazioni** mostra i comandi di installazione per il tuo sistema operativo e puoi ricontrollare senza riavviare.

Non c’è nessun account da creare. Al primo avvio compare una schermata di benvenuto con **Aggiungi il tuo primo progetto** e **Provalo su un progetto di esempio**. Desktop usa poi Core per preparare i file del flusso di lavoro del tuo progetto: non c’è un pacchetto Core separato da installare né un comando da eseguire, e Core non include un abbonamento a un modello.

Se la configurazione segnala un runtime mancante o un aggiornamento in sospeso, risolvi quello stato in Desktop prima di avviare implementazioni. **Impostazioni ▸ Aggiornamenti ▸ Specrails Core** mostra la versione di Core in uso e offre **Completa aggiornamento** dopo un aggiornamento interrotto; non provare a installare Core a mano. Conserva l’errore segnalato: una vista vuota non dimostra che i tuoi progetti siano stati eliminati.

Poi: [prova il progetto di esempio](/docs/getting-started-try-the-sample-project) o [aggiungi il tuo progetto](/docs/getting-started-adding-your-first-project).
