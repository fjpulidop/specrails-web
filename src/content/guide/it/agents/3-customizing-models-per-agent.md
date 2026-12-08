<!-- guide-revision: mission-first-v1 -->

# Regolare i modelli senza perdere il contratto

La regolazione dei modelli dovrebbe migliorare una fase nota del tuo processo lasciando intatti gli obblighi di spec e di verifica.

## Fai una modifica circoscritta

Apri le impostazioni dei modelli disponibili per il provider, il rail o il ruolo che intendi modificare. In un profilo, ogni agente della catena ha un campo modello (per Claude, alias come `opus`, `sonnet` e `haiku`); lascialo vuoto per usare il valore predefinito del ruolo. Un buon metodo è usare **Duplica** sul profilo `default` per crearne, per esempio, `fast` e `max`, e cambiare solo i modelli che ti interessano. Usa identificatori e valori di effort supportati. Se l’interfaccia non offre una capacità, non dare per scontato che aggiungere a un prompt un valore dal nome simile la attivi.

Verifica su quale ambito agisce l’impostazione: una conversazione, un passaggio dell’esecuzione o il profilo dei ruoli di un provider. Salva la modifica e controlla la configurazione effettiva all’esecuzione successiva.

## Rivaluta qualità e utilizzo

Confronta il diff reale, la verifica e il numero di tentativi. Mantieni una revisione più solida quando l’attività riguarda codice poco familiare o contratti tra repository. La rendicontazione dei costi varia a seconda del provider, quindi un utilizzo non disponibile non va considerato pari a zero.

Un aggiornamento del runtime può cambiare le capacità disponibili. Risolvi gli errori di configurazione o di compatibilità prima di usare le nuove impostazioni in un progetto di produzione.
