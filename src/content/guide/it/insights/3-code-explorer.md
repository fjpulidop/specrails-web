<!-- guide-revision: mission-first-v1 -->

# Esplorare i file e le loro prove

L’esploratore **Codice**, e il pannello **File** in una missione, sono superfici di sola lettura. Usali per capire il codice sorgente e le modifiche registrate, non come editor di codice.

## Parti dal repository giusto

Seleziona il repository, cerca un percorso e apri il file. Per impostazione predefinita l’albero mostra i file toccati dall’IA, contrassegnati da chip di provenienza che li collegano alla spec che li ha modificati; passa a tutti i file quando ti serve l’albero completo. Lo stesso percorso in un altro repository è un riferimento diverso. Aggiungi alla missione i file utili, così l’agente riceve un contesto esplicito.

Leggi il codice sorgente insieme alla sua spiegazione. Un riepilogo in linguaggio semplice sopra il codice descrive scopo visibile, responsabilità e relazioni; il modello, il momento di generazione e l’aggiornamento ti aiutano a valutare se sono ancora validi. Rigenera le spiegazioni obsolete quando il codice sorgente cambia. Riepiloghi e spiegazioni delle modifiche condividono un limite mensile impostato in **Impostazioni ▸ Codice**.

## Segui il lavoro registrato

La storia di costruzione sotto il codice elenca ogni spec e ogni job che ha costruito il file; **Spiega questa modifica** scrive una breve spiegazione di una modifica. La provenienza funziona anche al contrario: il dettaglio di una spec elenca i file che ha toccato. Un diff registrato descrive le prove di quel job, non necessariamente ogni modifica mai apportata al file. Una cronologia mancante è diversa da un errore di caricamento.

Un sorgente troncato o prove assenti limitano la spiegazione. Controlla il codice reale e i file correlati prima di accettare una relazione dedotta. Usa i [dettagli dell’esecuzione](/docs/pipeline-the-job-detail-view) per il contesto più ampio di implementazione e verifica.
