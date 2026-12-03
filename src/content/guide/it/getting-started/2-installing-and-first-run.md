<!-- guide-revision: mission-first-v1 -->

# Installare e collegare il provider

Installa Specrails, controlla i prerequisiti e accedi al provider che intendi usare prima di chiedere a un agente di lavorare.

## Scegli l’applicazione

Scarica un programma di installazione per il tuo computer dalla [pagina di download](/download), che elenca i programmi di installazione pubblicati su [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Controlla gli artefatti e i requisiti di quella release: le build native sono per macOS Apple Silicon e Windows x64/ARM64. La disponibilità di un programma di installazione non significa che ogni funzionalità della piattaforma si comporti in modo identico.

La distribuzione npm serve Specrails in un browser e richiede Node.js 20.19+, Git e una CLI del provider autenticata:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Apri `http://127.0.0.1:4200`. In questo modo non installi l’app nativa né attivi le finestre di missione native separate. Evita di eseguire entrambe le distribuzioni sulla stessa porta.

In entrambi i casi, Desktop è l’unico software Specrails che installi. L’app nativa include Specrails Core, il suo motore; la distribuzione npm scarica da sé la versione di Core corrispondente quando prepara un progetto.

## Completa la configurazione

Installa e autentica almeno un provider supportato usando la sua CLI. In Specrails, controlla la disponibilità del provider e aggiungi il tuo progetto. Desktop usa quindi Core per preparare i file del flusso di lavoro nel tuo repository: non c’è un pacchetto Core separato da installare né un comando da eseguire, e Core non include un abbonamento a un modello.

Se la configurazione segnala un runtime mancante o un aggiornamento in sospeso, risolvi quello stato in Desktop prima di avviare implementazioni. **Impostazioni di Desktop → Aggiornamenti → Specrails Core** mostra la versione di Core in uso e offre **Completa aggiornamento** dopo un aggiornamento interrotto; non provare a installare Core a mano. Conserva l’errore segnalato: una vista vuota non dimostra che i tuoi progetti siano stati eliminati.

Poi: [aggiungi il tuo progetto](/docs/getting-started-adding-your-first-project).
