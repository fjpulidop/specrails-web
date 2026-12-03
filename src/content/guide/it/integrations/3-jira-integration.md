<!-- guide-revision: mission-first-v1 -->

# Mantenere Jira legato al progetto

L’integrazione con Jira collega i ticket esterni al flusso di lavoro condiviso del progetto. La selezione dei repository indica dove vanno le modifiche al codice; non ridefinisce la proprietà di Jira.

## Configura la mappatura

Usa le impostazioni di progetto del plugin Jira per collegare il sito e il progetto di ticket previsti. Conferma l’autenticazione ed esamina identificatori, titoli e descrizioni dei ticket importati prima di avviare il lavoro.

Decidi quale comportamento resta gestito in Jira e quali dettagli della spec vengono affinati in Specrails. Evita di creare copie indipendenti dello stesso ticket solo per puntare a un altro repository.

## Controlla gli aggiornamenti

Verifica la chiave del ticket esterno prima di un’azione che scrive di ritorno. Lo stato di un’esecuzione locale e lo stato di un flusso di lavoro Jira appartengono a sistemi diversi; un’esecuzione completata non dimostra che una transizione remota sia riuscita.

Se una sincronizzazione non riesce, esamina l’errore e riconcilia il ticket esistente prima di ritentare. Aggiungere un’altra cartella a Specrails preserva il backlog e la mappatura dell’integrazione del progetto logico.
