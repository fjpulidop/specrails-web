<!-- guide-revision: mission-first-v1 -->

# Bozze, contratti e ambito congelato

Le bozze sono uno stato di pianificazione modificabile. Un’implementazione ammessa conserva un’istantanea della sua spec e dell’ambito dei repository, così le modifiche successive non ridefiniscono il lavoro già in esecuzione.

Le bozze compaiono sul board con una pillola **Bozza** e possono non avere ancora una priorità; non vengono mai eliminate automaticamente. Il Contract Layer facoltativo aggiunge cinque sezioni a una spec: contratto dei nomi, forme dei dati, macchina a stati, invarianti ed elenco dei file da toccare. Aggiungilo da Quick, dai preset Max o Desktop in Esplora, oppure più tardi dal dettaglio della spec, dove un badge mostra quante sezioni si applicano.

## Rivedi prima dell’avvio

Usa il contratto per registrare interfacce, forme dei dati, invarianti e criteri di accettazione dove contano. Preferisci requisiti precisi a un lungo elenco di file ipotizzati. L’agente dovrebbe verificare le relazioni rispetto al codice sorgente invece di trattare come un fatto un elenco di file proposto.

Salva con la spec la selezione dei repository prevista. L’avvio può aggiungere i repository necessari, ma non deve omettere in silenzio una destinazione richiesta dal contratto salvato.

## Rivedi con intenzione

Modificare il backlog mentre un’esecuzione è attiva cambia il lavoro futuro, non la richiesta congelata di quell’esecuzione. Usa **Chiedi modifiche** sulla consegna, oppure aggiungi un addendum alla spec, per continuare l’implementazione rivista con il suo contesto originale e una correzione esplicita.

Per un nuovo ambito, aggiorna la spec e avvia una nuova esecuzione. Confronta il risultato con il contratto salvato e con le [prove di consegna](/docs/missions-review-and-delivery), non solo con l’ultima formulazione in chat.
