<!-- guide-revision: mission-first-v1 -->

# Esaminare i processi e i log conservati

Apri Processi in una missione salvata per esaminare i servizi attivi e la loro cronologia conservata. I processi terminati restano consultabili dopo che i chip temporanei del compositore sono scomparsi.

## Trova il processo pertinente

Cerca nella cronologia e controlla comando, repository, directory di lavoro e ora di avvio. Apri i log per esaminare stdout e stderr, filtrare o cercare nell’output, mettere in pausa lo scorrimento e copiare o scaricare l’istantanea disponibile.

La cronologia sopravvive a ricaricamenti e riconnessioni quando la persistenza è disponibile. La conservazione è limitata per età, numero e spazio di archiviazione; un log non è una registrazione illimitata. Troncamenti ed errori di persistenza devono restare visibili.

## Ferma con conferma

Ferma agisce sull’identità registrata del processo, non solo su un PID riutilizzato. Mentre la conferma è in sospeso, mantieni visibile lo stato di arresto; un errore della richiesta può essere ritentato senza fingere che il servizio sia scomparso.

Dopo un riavvio di Desktop, **Disconnesso** significa che la supervisione è stata interrotta. Lo stato del processo nel sistema operativo può essere sconosciuto, quindi Specrails non adotta né termina un vecchio PID come se gli appartenesse ancora. Eliminare una missione o un progetto rimuove anche la sua cronologia dei processi.
