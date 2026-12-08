<!-- guide-revision: mission-first-v1 -->

# Diagnosticare un problema con le prove

Una segnalazione di problema utile identifica la versione dell’applicazione, l’operazione interessata e il fallimento osservabile senza esporre dati di progetto non pertinenti.

## Acquisisci lo stato pertinente

Annota il sistema operativo, la versione di Specrails, il provider, l’identificatore dell’esecuzione o della conversazione e l’errore esatto. Includi il passaggio fallito e i log pertinenti. Distingui un’interfaccia disconnessa da un database vuoto: controlla prima lo stato del backend e del runtime, poi trai conclusioni sulla perdita di dati.

Per i problemi di consegna, identifica repository, branch e azione. Conserva le modifiche locali e i worktree finché il fallimento non è stato compreso. Per i problemi del browser, indica se hai usato l’app nativa o una superficie di sviluppo/ospitata nel browser.

## Salva una segnalazione di problema

**Segnala un problema** salva un file ZIP sul tuo computer; non viene caricato nulla. Aprilo da **Impostazioni ▸ Info**, dal banner dopo un arresto del server, oppure digitando *segnala un problema* nella palette dei comandi. Prima del salvataggio, la finestra elenca ogni file e ne mostra il contenuto: versioni e sistema operativo, impostazioni dell’app senza segreti, log del server, arresti imprevisti e momenti in cui l’app non rispondeva. Token, chiavi, password e credenziali negli URL vengono oscurati e la tua cartella personale compare come `~`, ma leggi i file prima di condividerli: può comunque comparire il nome di un progetto o di un file.

## Se il server locale si ferma

L’app desktop esegue un piccolo server locale e lo riavvia se si ferma; le finestre aperte si riconnettono da sole e la barra di stato mostra **Riconnessione…** per qualche secondo. Un banner spiega quando e perché si è fermato, e il lavoro in corso in quel momento potrebbe dover essere ritentato. Dopo tre riavvii in un minuto, Specrails smette di riprovare e mostra una finestra di dialogo con **Riprova**; i progetti salvati restano sul disco.

## Condividi una segnalazione circoscritta

Rimuovi credenziali, token di sessione e codice sorgente non pertinente da log o screenshot. Le richieste ai modelli, le integrazioni e le funzionalità di diagnostica facoltative hanno i propri confini per i dati; “local-first” non significa che ogni operazione configurata avvenga offline.

Segnala una sequenza riproducibile e il risultato atteso tramite l’[issue tracker](https://github.com/fjpulidop/specrails-desktop/issues) del progetto.

## Telemetria della pipeline

La telemetria della pipeline registra localmente tracce, metriche e log dei job della pipeline in coda, nel formato standard OpenTelemetry. È attiva per impostazione predefinita nei progetti senza una scelta salvata; disattivala in **Impostazioni del progetto ▸ Telemetria**. Quando un job ha la telemetria, **Esporta diagnostica** scarica uno ZIP con i metadati del job, i segnali, il log e un riepilogo leggibile. Le esecuzioni dei loop e le sessioni interattive come le missioni non sono strumentate. Nulla viene inviato altrove.


## Prove di completamento

La cronologia dei loop memorizza un risultato terminale indipendentemente dalla telemetria facoltativa del provider.
Separa l’esecuzione del processo dall’accettazione e dalla consegna di Core e distingue
passaggi, valutazioni dei decisori e turni dell’agente. Durate e tentativi delle fasi provengono dal
journal di Core; nessun costo per fase viene dedotto dal totale. I runtime meno recenti mantengono
non disponibili le prove di accettazione. Scopri come [leggere il risultato dell’implementazione](/docs/pipeline-the-job-detail-view).
