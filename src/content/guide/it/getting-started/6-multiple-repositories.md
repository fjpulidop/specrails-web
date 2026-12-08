<!-- guide-revision: mission-first-v1 -->

# Un progetto, più repository

Usa una spec condivisa quando una funzionalità attraversa più repository, per esempio un endpoint di API e il client che lo usa.

## Definire i confini

Aggiungi i repository allo stesso progetto in **Impostazioni del progetto ▸ Generale ▸ Repository e cartelle**, dai loro un nome e scegli il branch di integrazione di ciascuno, per esempio `staging`. I nuovi rail e le nuove missioni partono da quel branch, e **Integra in locale** esegue il merge al suo interno. Seleziona nella spec i repository interessati. Le spec precedenti senza un ambito esplicito usano il repository principale. Un lancio può aggiungere ambito, ma non può omettere un repository richiesto dalle sue spec.

I worktree Git dei repository selezionati vengono preparati prima che inizi l’esecuzione coordinata. Ogni riferimento a un file e ogni consegna mantengono l’identità del proprio repository. Nelle esecuzioni su più repository, i passi shell personalizzati devono indicare esplicitamente un repository.

## Accettare la modifica completa

La scheda di consegna ha una sezione per ogni repository. Rivedili e integrali separatamente. La spec condivisa si chiude solo quando ogni consegna richiesta è stata accettata, compreso un risultato esplicito senza modifiche. Un’integrazione riuscita resta registrata anche se un altro repository fallisce; risolvi e riprova la parte mancante.

Git non può trasformare repository separati in un’unica transazione atomica. Evita di dare per scontato che un repository verde significhi che l’intera funzionalità sia consegnata.

Modificare o scollegare un membro è bloccato finché spec o lavoro attivo vi fanno riferimento. Scollegare non elimina mai i file locali. Vedi le [decisioni di consegna](/docs/missions-review-and-delivery).

## Con Intent

Anche un [Intent](/docs/missions-intent-mode) può lavorare in più repository, ognuno nel proprio worktree sullo stesso branch. **Affida** consegna una PR per repository. Ogni descrizione contiene un blocco «Part of a multi-repository change» che elenca gli altri repository con i link alle loro PR e «Merge after: …». Fare il merge o pubblicare un repository prima di quelli da cui dipende viene rifiutato con **Prima unisci le pull request da cui dipende**; puoi comunque forzarlo dopo una conferma, con **Procedi comunque**.
