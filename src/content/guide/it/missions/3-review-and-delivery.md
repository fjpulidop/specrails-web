<!-- guide-revision: mission-first-v1 -->

# Rivedi e accetta la consegna

Un’implementazione produce modifiche e prove da esaminare. Il superamento dei test esistenti non dimostra che la funzionalità richiesta sia stata implementata.

## Scegli l’azione

Integrare in locale applica il lavoro al branch di integrazione verificato. Checkout sposta il branch di lavoro nella cartella locale del repository; non equivale ad accettare la spec. Prima di una PR controlla repository, branch di destinazione e diff. Specrails apre le PR come bozza e non le unisce mai: il merge lo fai tu o chi revisiona, su GitHub. Un worktree è un checkout Git isolato, non uno spazio ospitato da GitHub.

## Leggi il pacchetto di revisione

Il pacchetto di revisione elenca i punti di attenzione prima che tu decida. Le installazioni di dipendenze fallite vengono per prime, per esempio un registry privato che risponde 401, perché i controlli che ne hanno bisogno non sono stati eseguiti. Il conteggio dei file di test copre tutti i repository della modifica. Se l’esecuzione [ha lasciato la verifica alla CI](/docs/missions-intent-mode), il pacchetto indica che la modifica non è stata verificata in locale: controlla la CI della PR prima del merge.

## Conserva i risultati parziali

Con più repository, esamina ogni consegna, compresi i risultati esplicitamente senza modifiche. L’integrazione non è una transazione atomica tra repository: i risultati già accettati restano registrati se un’altra azione fallisce.

In caso di conflitti o base cambiata, conserva le modifiche locali, leggi l’errore e ripeti solo l’azione pendente. Non eliminare un worktree per nascondere una scheda. Una revisione mantiene l’ambito congelato e il contesto della consegna precedente.

Per un Intent su più repository, fai il merge nell’ordine di lancio registrato. Fare il merge o pubblicare un repository prima di quelli da cui dipende viene rifiutato; puoi forzarlo dopo una conferma.
