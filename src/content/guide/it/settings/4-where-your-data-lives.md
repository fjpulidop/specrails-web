<!-- guide-revision: mission-first-v1 -->

# Sapere che cosa salvare nei backup

I tuoi repository e i dati locali di Specrails sono parti diverse dello spazio di lavoro. Esegui il backup di entrambi quando proteggi o sposti il tuo lavoro.

## Mantieni i due livelli

I file sorgente restano nelle cartelle che hai registrato. Spec, artefatti di runtime, worktree e cronologia del progetto possono avere posizioni gestite distinte. La cartella dati predefinita di Specrails è `~/.specrails`; una configurazione esplicita dell’ambiente può cambiarla.

Un progetto logico con più repository mantiene un unico backlog e un’unica identità di integrazione, pur conservando appartenenze ai repository separate. Aggiungere una cartella non importa la cronologia di un altro progetto.

## Sposta o rimuovi con attenzione

Prima di spostare un repository o eliminare un progetto, esamina le esecuzioni in sospeso, i riferimenti di consegna e la cronologia dei processi salvata. Rimuovere un’appartenenza non deve eliminare in silenzio le tue cartelle sorgente, ma eliminare i dati dell’applicazione può rimuoverne la cronologia.

Ferma i processi pertinenti dell’app prima di ripristinare manualmente un backup del database. Conserva il backup originale finché non hai controllato i progetti e i percorsi ripristinati. Non risolvere un errore di avvio eliminando la directory dei dati senza capire quali dati contiene.
