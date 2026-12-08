<!-- guide-revision: mission-first-v1 -->

# Mantenere Jira legato al progetto

L’integrazione con Jira collega le spec di un progetto ai ticket di una board Jira e ne mantiene sincronizzati gli stati mentre il lavoro procede. La selezione dei repository indica dove vanno le modifiche al codice; non ridefinisce la proprietà di Jira.

## Configura la mappatura

Apri **Plugin**, scegli **Connetti** sulla scheda Jira e seleziona il progetto. La procedura guidata ha quattro passaggi: collega il tuo account (l’URL di Jira più l’email di un account e un token API per Jira Cloud, oppure un token di accesso personale per Jira Data Center), scegli il progetto Jira, mappa gli stati (facoltativo; altrimenti si usa il rilevamento automatico per categoria) e **Connetti**. Il token viene salvato cifrato sul tuo computer; l’app mostra solo se è presente.

Esamina identificatori, titoli e descrizioni dei ticket importati prima di avviare il lavoro. Decidi quale comportamento resta gestito in Jira e quali dettagli della spec vengono affinati in Specrails. Evita di creare copie indipendenti dello stesso ticket solo per puntare a un altro repository. Un progetto si sincronizza con esattamente una board; progetti diversi possono usare board diverse.

## Segui la sincronizzazione

Lanciare un rail sposta il ticket collegato in corso. Un’esecuzione riuscita lo sposta nel tuo stato di revisione, e arriva a completato solo quando la pull request della consegna viene unita o accetti il risultato locale; un’esecuzione fallita torna a da fare con un commento che include risultato, id dell’esecuzione, costo e durata. Specrails interroga periodicamente Jira per le modifiche fatte sulla board, quindi compaiono entro l’intervallo di interrogazione e non all’istante. Una spec creata in un [Intent](/docs/missions-intent-mode) arriva a Jira solo quando la sua consegna arriva in revisione.

Le spec collegate a Jira mostrano la loro chiave sulla scheda, con **Apri in Jira**. La scheda della connessione Jira offre **Sincronizza ora**, l’elenco **Aggiornamenti Jira in sospeso** con **Riprova**, l’interruttore della sincronizzazione e **Disconnetti**. La disconnessione riporta il progetto alle spec locali; i metadati Jira esistenti restano conservati e inutilizzati, non vengono eliminati.

## Controlla gli aggiornamenti

Verifica la chiave del ticket esterno prima di un’azione che scrive di ritorno. Lo stato di un’esecuzione locale e lo stato di un flusso di lavoro Jira appartengono a sistemi diversi; un’esecuzione completata non dimostra che una transizione remota sia riuscita. Le scritture verso Jira passano da una coda che ritenta, e un aggiornamento che continua a fallire compare in Da gestire come errore di sincronizzazione Jira invece di andare perso.

Se una sincronizzazione non riesce, esamina l’errore e riconcilia il ticket esistente prima di ritentare. Aggiungere un’altra cartella a Specrails preserva il backlog e la mappatura dell’integrazione del progetto logico.
