<!-- guide-revision: mission-first-v1 -->

# Sapere che cosa salvare nei backup

I tuoi repository e i dati locali di Specrails sono parti diverse dello spazio di lavoro. Esegui il backup di entrambi quando proteggi o sposti il tuo lavoro.

## Mantieni i due livelli

I file sorgente restano nelle cartelle che hai registrato. Spec, artefatti di runtime, worktree e cronologia del progetto possono avere posizioni gestite distinte. La cartella dati predefinita di Specrails è `~/.specrails`; una configurazione esplicita dell’ambiente può cambiarla. **Impostazioni ▸ Info** mostra la posizione esatta del database. Specrails non riscrive il `.gitignore` del tuo repository né sparge al suo interno i propri file; l’eccezione voluta sono le tue spec OpenSpec, che vivono nel repository sotto `openspec/` per essere versionate e revisionate insieme al codice.

Un progetto logico con più repository mantiene un unico backlog e un’unica identità di integrazione, pur conservando appartenenze ai repository separate. Aggiungere una cartella non importa la cronologia di un altro progetto.

## Recupera spazio dai worktree conservati

Ogni esecuzione di un rail lavora nel proprio worktree Git. Quando un’esecuzione si conclude, Specrails rimuove quel worktree solo se può dimostrare che non si perderebbe nulla; altrimenti lo conserva. **Impostazioni ▸ Archiviazione** elenca i worktree conservati di ogni progetto con dimensione, tempo di inattività e cosa si perderebbe rimuovendoli. Seleziona quelli indicati come privi di contenuti da perdere e scegli **Rimuovi**; i branch vengono conservati, a meno che tu non chieda anche di eliminare quelli che non contengono nulla di nuovo. I worktree con modifiche non salvate in un commit o con file che esistono solo lì non si possono selezionare.

I file che Specrails aggiunge al worktree di un’esecuzione non finiscono mai nella pull request. Se uno è stato modificato durante l’esecuzione, viene spostato da parte invece che eliminato, e **File conservati fuori da una PR** nello stesso pannello elenca quelle cartelle così puoi esaminarle o eliminarle.

## Sposta o rimuovi con attenzione

Prima di spostare un repository o eliminare un progetto, esamina le esecuzioni in sospeso, i riferimenti di consegna e la cronologia dei processi salvata. Rimuovere un’appartenenza non deve eliminare in silenzio le tue cartelle sorgente, ma eliminare i dati dell’applicazione può rimuoverne la cronologia.

Ferma i processi pertinenti dell’app prima di ripristinare manualmente un backup del database. Conserva il backup originale finché non hai controllato i progetti e i percorsi ripristinati. Non risolvere un errore di avvio eliminando la directory dei dati senza capire quali dati contiene.
