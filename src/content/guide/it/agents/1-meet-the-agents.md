<!-- guide-revision: mission-first-v1 -->

# Comprendere i ruoli degli agenti

I ruoli rendono un’implementazione più facile da esaminare: pianificazione, sviluppo e revisione hanno responsabilità diverse anche quando li esegue lo stesso provider.

## Segui i passaggi di consegne

L’architetto (`sr-architect`) trasforma l’ambito concordato in un design concreto e in attività. Lo sviluppatore (`sr-developer`) modifica i repository selezionati e verifica il risultato. Il revisore (`sr-reviewer`) controlla l’implementazione rispetto alla spec, al codice sorgente reale e alle prove di verifica.

L’agente della missione coordina il flusso di lavoro circostante: può esaminare il progetto, creare spec, avviare loop e presentare le azioni di consegna. La sua conversazione non coincide con le sessioni interne dei ruoli dell’esecuzione.

## Esamina le prove, non le etichette

Un’etichetta “revisore” non dimostra che la revisione sia avvenuta. Cerca la fase registrata, i controlli e i risultati. Un nuovo tentativo dovrebbe riprendere il lavoro incompleto appropriato con un contesto limitato, anziché fingere di riprendere una sessione del provider che non esiste più.

Ogni agente che lavora su una spec riceve prima il suo [intent](/docs/missions-intent-mode), come fonte di verità del perché e del risultato cercato; anche il revisore giudica il lavoro rispetto a esso.

I ruoli provengono da Specrails Core, il motore incluso in Desktop, non da file nel tuo repository; **Agenti ▸ Catalogo** del progetto mostra la definizione attuale di ogni ruolo. Il flusso di lavoro Core che Desktop ha installato nel progetto e le capacità del provider determinano come vengono assegnati i ruoli. Leggi le [impostazioni del provider](/docs/pipeline-picking-an-engine-per-rail) prima di dare per scontato che tutti gli adattatori usino subagenti identici.
