<!-- guide-revision: mission-first-v1 -->

# Esaminare un’esecuzione prima di ritentarla

Il dettaglio dell’esecuzione riunisce avanzamento dei passaggi, log, verifica e contesto di consegna. Parti da qui quando un’implementazione si ferma o un risultato richiede una spiegazione.

## Trova il punto di confine reale

Leggi il passaggio fallito e il suo errore prima di ricominciare. Distingui prerequisiti mancanti, quota o autenticazione del provider, errori dei comandi, criteri della spec non soddisfatti e conflitti di consegna. Il paragrafo finale di un modello non sostituisce l’esito registrato.

Apri i log pertinenti e il diff del repository. Cerca i comandi effettivamente eseguiti, il loro codice di uscita ed eventuali verifiche saltate. Le informazioni su costi o token possono essere stimate o non disponibili a seconda del provider.

## Continua il lavoro giusto

Usa l’azione di nuovo tentativo o di revisione disponibile per quell’esecuzione. Non avviare più implementazioni identiche perché una vista è lenta a riconnettersi. Controlla prima lo stato autorevole.

Una revisione dovrebbe mantenere la spec congelata originale e il contesto di consegna. Se intendi un ambito diverso, aggiorna il backlog e avvia una nuova esecuzione. Conserva l’identificatore dell’esecuzione e i log pertinenti di una segnalazione di errore quando [segnali un problema](/docs/settings-pipeline-telemetry-and-diagnostics).

## Leggi il risultato dell’implementazione

Con un runtime Core che supporta le prove di accettazione, l’esecuzione completata mostra quattro
stati separati: implementazione, validazione, archiviazione e consegna. “Verificata con
eccezioni” significa che restano visibili interpretazioni accettate dei requisiti o controlli
supplementari falliti/non disponibili. “Consegna dell’host in attesa” significa che Core non ha
eseguito il lavoro di consegna dell’host, anche se la modifica è stata archiviata.

Apri **Prove, eccezioni e tempi per fase** per esaminare decisioni, riferimenti di approvazione,
ambito e limiti delle misurazioni, risultati della revisione e tempi registrati per fase. I
controlli obbligatori e i requisiti non risolti bloccano l’accettazione. Un benchmark Node
superato non stabilisce le prestazioni di rendering nel browser. Le modifiche sostanziali ai
requisiti richiedono un’autorizzazione esistente dell’utente o dell’host; le interpretazioni minori
possono essere accettate dal revisore con un motivo e un impatto registrati.

Il successo dell’esecuzione descrive il processo. Se il runtime corrente segnala
un’implementazione incompleta o una validazione bloccata/in attesa, Desktop chiude l’esecuzione
come bloccata e non completa i suoi ticket. I runtime meno recenti o non disponibili mostrano le
prove di accettazione come non disponibili; un processo riuscito da solo non dimostra l’accettazione.
Il risultato è un’istantanea acquisita al completamento, non una nuova validazione delle modifiche successive.

I contatori finali distinguono passaggi eseguiti, valutazioni dei decisori e turni dell’agente.
Un’esecuzione del loop integrato Implement può avere un passaggio, zero valutazioni dei decisori e
molti turni dell’agente. Durate e tentativi delle fasi di Core vengono mostrati quando registrati; i
costi per fase non sono disponibili perché l’utilizzo del provider è attribuito ai passaggi del loop.
Le ricevute valide della suite di test completa vengono riutilizzate finché i loro input non cambiano;
ogni fase non ha bisogno di un’altra esecuzione identica dell’intera suite.

## Riprendi l’esecuzione originale

Le esecuzioni salvate mantengono il flusso di lavoro, l’ambito dei repository e il contesto di consegna originali. Rispondi a una domanda in sospeso o approva esplicitamente l’operazione mostrata. Per una scrittura interrotta, esamina prima il diff del worktree, poi seleziona i tentativi esatti da recuperare. Il nodo e l’ambito distinguono rami separati che hanno visitato lo stesso passaggio. La ripresa mantiene l’esecuzione esistente e la sua contabilità.

La conferma dell’annullamento significa che la richiesta è stata registrata; attendi che l’esecuzione si stabilizzi prima di avviare lavoro concorrente. Le ricevute di indirizzamento distinguono un’istruzione accettata da una consumata da un tentativo successivo dell’agente. Nessuna delle due ricevute dimostra che la modifica richiesta sia stata completata. Informazioni di costo mancanti non equivalgono a costo zero.

## Dopo un riavvio del flusso di lavoro

Dopo un arresto anomalo, riprendi il flusso di lavoro salvato con la configurazione e i repository originali. Una scrittura interrotta richiede di selezionare il tentativo esatto dopo aver esaminato il diff del worktree. I passaggi completati vengono riutilizzati. Una chiamata al provider la cui risposta è andata persa resta conteggiata come interrotta con utilizzo sconosciuto; non viene mai riportata come gratuita. Se la consegna originale non può essere dimostrata dai dati salvati, il recupero mostra un errore e conserva il worktree.

Quando un passaggio di decisione si mette in pausa per una domanda, la ripresa riutilizza la decisione salvata e invia la risposta umana al passaggio successivo. Non richiama il modello per quella stessa decisione. Un prompt in pausa può aver bisogno di un altro turno del modello per agire sulla tua risposta.

## Conservazione della cronologia

Per impostazione predefinita, le esecuzioni salvate vengono conservate a tempo indeterminato. In **Esecuzioni salvate → Conservazione della cronologia**, un progetto può invece conservarle da 1 a 3650 giorni. Nulla viene eliminato in background: salva il criterio, scegli **Anteprima pulizia** ed esamina ogni esecuzione e il relativo motivo prima di **Elimina cronologia scaduta**. Un’esecuzione resta protetta finché è attiva, attende la tua risposta o approvazione, ha una scrittura interrotta, ha una consegna aperta o un fork che dipende ancora da essa. Viene rimossa solo la cronologia di runtime nell’archivio Specrails del progetto; il tuo repository, i worktree, il log dei job e i dati sui costi restano. Un’esecuzione scaduta appare come **Scaduto** e non può più essere ripresa né duplicata con un fork. Le versioni di Core ancora usate da un’esecuzione superstite vengono sempre conservate.
