<!-- guide-revision: mission-first-v1 -->

# Diagnosticare un problema con le prove

Una segnalazione di problema utile identifica la versione dell’applicazione, l’operazione interessata e il fallimento osservabile senza esporre dati di progetto non pertinenti.

## Acquisisci lo stato pertinente

Annota il sistema operativo, la versione di Specrails, il provider, l’identificatore dell’esecuzione o della conversazione e l’errore esatto. Includi il passaggio fallito e i log pertinenti. Distingui un’interfaccia disconnessa da un database vuoto: controlla prima lo stato del backend e del runtime, poi trai conclusioni sulla perdita di dati.

Per i problemi di consegna, identifica repository, branch e azione. Conserva le modifiche locali e i worktree finché il fallimento non è stato compreso. Per i problemi del browser, indica se hai usato l’app nativa o una superficie di sviluppo/ospitata nel browser.

## Condividi una segnalazione circoscritta

Rimuovi credenziali, token di sessione e codice sorgente non pertinente da log o screenshot. Le richieste ai modelli, le integrazioni e le funzionalità di diagnostica facoltative hanno i propri confini per i dati; “local-first” non significa che ogni operazione configurata avvenga offline.

Segnala una sequenza riproducibile e il risultato atteso tramite l’[issue tracker](https://github.com/fjpulidop/specrails-desktop/issues) del progetto.


## Prove di completamento

La cronologia dei loop memorizza un risultato terminale indipendentemente dalla telemetria facoltativa del provider.
Separa l’esecuzione del processo dall’accettazione e dalla consegna di Core e distingue
passaggi, valutazioni dei decisori e turni dell’agente. Durate e tentativi delle fasi provengono dal
journal di Core; nessun costo per fase viene dedotto dal totale. I runtime meno recenti mantengono
non disponibili le prove di accettazione. Scopri come [leggere il risultato dell’implementazione](/docs/pipeline-the-job-detail-view).
