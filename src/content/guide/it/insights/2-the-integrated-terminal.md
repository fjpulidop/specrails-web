<!-- guide-revision: mission-first-v1 -->

# Usare il terminale del progetto

Il terminale integrato ti offre una shell locale accanto alla missione. È uno strumento di lavoro, separato dalla cronologia dei processi in background registrata dall’agente.

## Conferma la directory

Controlla il progetto, il repository e la directory corrente selezionati prima di eseguire un comando. In un progetto con più repository, percorsi relativi simili possono riferirsi a codice diverso. Una scheda del terminale non segue automaticamente un worktree di consegna o un altro repository selezionato altrove.

Usa i comandi di sviluppo e di verifica documentati dal progetto. Mantieni visibili i servizi a lunga esecuzione e ferma il processo che hai avviato quando non serve più.

## Osserva i servizi gestiti dall’agente

Per un server avviato tramite gli strumenti in background della missione, apri [Processi](/docs/insights-background-processes). Quella vista conserva log limitati e l’identità del processo anche dopo che il chip attivo è scomparso.

L’output del terminale e i log dei processi possono contenere dati dell’applicazione o segreti. Esaminali prima di copiarli o allegarli a un altro servizio.
