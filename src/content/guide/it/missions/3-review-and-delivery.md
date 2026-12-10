<!-- guide-revision: mission-first-v1 -->

# Rivedi e accetta la consegna

Un’implementazione produce prove e una decisione di consegna. Esamina il diff reale e la verifica di ogni repository interessato prima di portare il lavoro nel tuo checkout abituale o in una pull request.

## Capire le azioni

Un’esecuzione terminata chiede una sola cosa: cosa fare con il suo risultato. La scheda mostra un pulsante principale per il passo successivo (creare la PR, pubblicarla o verificarla) e **Rivedi**, che apre il pacchetto di revisione. Il resto si trova in **Altre azioni**.

| Azione | Cosa controllare |
| --- | --- |
| **Crea PR** / **Pubblica** | Repository di destinazione, branch base, diff e autenticazione GitHub disponibile |
| **Integra in locale** | Il branch di integrazione su questo computer; GitHub non serve e prima confermi |
| **Passa al branch** | Il branch di revisione verificato verrà spostato nella cartella locale di quel repository |
| **Scarta** | Il risultato e il suo branch vengono eliminati dopo la tua conferma |
| **Chiedi modifiche** | L’ambito congelato originale e la consegna precedente restano il riferimento |

Specrails apre le PR come bozza e non le unisce mai: il merge lo fai tu o chi revisiona, su GitHub. Passare al branch non equivale ad accettare la spec condivisa. Un worktree è un checkout Git isolato, non uno spazio di lavoro ospitato da GitHub. Le azioni di consegna conservano il repository e la revisione per cui sono state preparate.

**Integra in locale** non richiede un checkout pulito. Le modifiche non salvate in un commit che non toccano i file consegnati restano dove sono; quelle sovrapposte vengono salvate in uno stash Git con nome e ripristinate in seguito. Se il ripristino crea conflitti, l’integrazione resta com’è, lo stash viene conservato e la scheda offre **Ripristina le mie modifiche**. Con **Esegui il push dopo l’integrazione locale** attivo per il repository, viene fatto anche il push del branch di integrazione su `origin`, mai forzato.

## Leggi il pacchetto di revisione

Il pacchetto ha due viste. **Panoramica** contiene il verdetto, le prove e i pulsanti di decisione; si apre con **Cosa guardare**, il breve riepilogo del revisore sui punti più rischiosi, sui percorsi di codice che nessun test esercita e sui controlli che solo una persona può fare. **Modifiche** elenca ogni file modificato con i suoi conteggi `+`/`−` e ne mostra il diff in modalità **Unificato** o **Affiancato**, con le note del revisore sotto le righe a cui si riferiscono. Seleziona delle righe e scegli **Chiedi una modifica all'agente** per salvare un feedback di revisione sulla spec per la sua prossima esecuzione; **Apri nell'editor** apre il file nell’editor scelto in **Impostazioni ▸ Codice**.

**Da guardare prima di accettare** elenca i punti di attenzione. Le installazioni di dipendenze fallite vengono per prime, per esempio un registry privato che risponde 401, perché i controlli che ne hanno bisogno non sono stati eseguiti. Il conteggio dei file di test copre tutti i repository della modifica. Se l’esecuzione [ha lasciato la verifica alla CI](/docs/missions-intent-mode), il pacchetto indica che la modifica non è stata verificata in locale: controlla la CI della PR prima del merge.

Ogni consegna viene anche confrontata con il suo branch base così com’è ora, in memoria e senza toccare il tuo checkout: può segnalare **In conflitto con main**, una collisione con la consegna di un altro rail o che la base si è spostata da quando il branch è stato creato. Serve Git 2.38 o successivo.

## Mantieni verde la pull request

Dopo che hai creato una PR da una missione, la conversazione offre **Monitora e correggi la CI della PR #N**. Non parte mai da sola. Scegli **Avvia** e il loop integrato **Correggi CI della PR** attende i check, corregge quelli che falliscono, risolve i conflitti con il branch base facendone il merge, verifica in locale e fa il push sulla stessa PR finché i check non passano. Non fa mai push forzati, non indebolisce un check, non unisce né chiude la PR; se non riesce a finire, si ferma e spiega perché. Puoi avviarlo più tardi con **Correggi CI / conflitti** sulla scheda della PR.

## Risolvere una consegna bloccata

Leggi il conflitto segnalato o la spiegazione dello stato obsoleto. Conserva le modifiche locali, risolvi il problema specifico e ripeti l’azione pendente. Non eliminare un worktree solo per far sparire la scheda: potrebbe contenere il lavoro da revisionare.

Per una spec su più repository, ogni repository richiesto deve essere accettato, comprese le consegne esplicitamente senza modifiche. I repository accettati restano registrati se un’altra integrazione fallisce. Esamina il risultato finale invece di dare per scontato che i test di base o un riepilogo del modello dimostrino che la funzionalità è implementata.

Per un Intent su più repository, fai il merge nell’ordine di lancio registrato. Fare il merge o pubblicare un repository prima di quelli da cui dipende viene rifiutato con **Prima unisci le pull request da cui dipende**; puoi comunque forzarlo dopo una conferma, con **Procedi comunque**.
