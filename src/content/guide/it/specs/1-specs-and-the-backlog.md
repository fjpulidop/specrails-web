<!-- guide-revision: mission-first-v1 -->

# Le spec e il backlog condiviso

Una spec è l’accordo duraturo per una modifica. Dà a un’implementazione più di una richiesta in chat: un risultato, dei confini e prove che puoi rivedere.

## Rendi utile il contratto

Descrivi il problema, il comportamento atteso, i criteri di accettazione, i vincoli e i repository interessati. Includi esempi concreti e casi di errore. Indica cosa è fuori ambito, così l’agente può distinguere il lavoro necessario dalle idee adiacenti.

“Premium” descrive la profondità del contratto e dell’esperienza di scrittura, non la garanzia che un modello la implementi correttamente. Rivedi le ipotesi generate e rendi osservabile ogni criterio importante.

## Organizza il board

Una spec passa per **Bozza**, **Da fare**, **In corso**, **In revisione**, **Completato** e **Annullato**, e ha una priorità da **Critica** a **Bassa**. Il selettore di stato del board mostra ogni stato con un conteggio aggiornato in tempo reale, più **Attive** (tutto ciò che è ancora in movimento, l’impostazione predefinita) e **Tutti**. Cerca con `/`, filtra per etichette (e per epic, sprint o stato Jira nei progetti collegati a Jira) e salva la disposizione come vista con nome tramite **Viste**.

Seleziona più spec (`x`, Ctrl/Cmd-clic o Maiusc-clic) per spostarle, etichettarle, assegnare la priorità, metterle su un rail, lanciarle o eliminarle insieme. Eliminazioni, spostamenti e cambi di etichetta avvengono subito, con un avviso **Annulla** (o **Cmd/Ctrl+Z**); una spec eliminata resta in **Impostazioni del progetto ▸ Eliminati di recente** per 30 giorni.

## Itera con gli addenda

Quando una spec ha già del lavoro alle spalle e vuoi di più, aggiungi un **addendum** invece di riscriverne la descrizione: una breve nota con un tipo (richiesta di modifica, feedback di revisione, chiarimento o vincolo). Gli addenda aperti viaggiano con il lancio successivo della spec, così l’esecuzione cambia solo ciò che hai chiesto, e il pacchetto di revisione indica per ciascuno se è stato applicato, applicato in parte o bloccato. Ogni spec può anche elencare ciò che lascia deliberatamente **Fuori ambito**.

La scheda **Cronologia** della spec ne racconta l’intera storia: modifiche e addenda, missioni, esecuzioni, eventi delle pull request e verdetti di revisione, tenendo separati costi riportati e stimati. **Esporta passaggio di consegne** la scrive in Markdown o HTML.

## Mantieni un unico backlog

Le missioni e Board usano lo stesso backlog del progetto. Una spec su più repository resta un’unica spec con una selezione esplicita dei repository; non viene copiata in backlog non correlati. Una spec senza quella selezione usa il repository principale.

Aggiungi spec si apre in **Intent**, la modalità predefinita: descrivi il problema, non la soluzione, e Specrails scrive l’[intent](/docs/missions-intent-mode) e la spec che ne deriva perché tu li riveda. Poi usa [Quick](/docs/specs-add-spec-quick-mode) per una richiesta chiara e mirata, [Esplora](/docs/specs-add-spec-explore-mode) per affrontare l’incertezza, o Raw per scrivere tu stesso il contratto. Rivedi la bozza prima di salvarla e avviarla.
