<!-- guide-revision: mission-first-v1 -->

# Orientarsi nello spazio di lavoro

La modalità missione è il punto di partenza per parlare con l’agente e seguire il lavoro. La modalità Board offre una vista organizzativa dello stesso backlog del progetto.

## Inizia dalla missione

Seleziona il progetto, apri una missione e usa il compositore per descrivere un risultato. I controlli di provider, modello e permessi si applicano alle operazioni dell’agente; scegli impostazioni adatte all’attività. Usa i riferimenti per identificare con precisione una spec, un file o un repository.

Lo spazio di lavoro riunisce conversazione, schede di consegna, file, Git, browser e terminale. Apri solo i pannelli che ti servono: leggere il codice non richiede un editor e controllare un processo non richiede un’altra sessione di terminale.

## Usa Board per organizzare il lavoro

Board raggruppa le spec per stato e priorità. I rail ti permettono di scegliere un loop ed esaminare i passaggi di un’implementazione. Cambia vista per pianificare più spec o distribuire il lavoro indipendente su più rail; tornando alla missione, la conversazione resta il luogo da cui dirigi il lavoro.

Nell’app nativa, le [finestre di missione separate](/docs/missions-mission-windows) ti permettono di tenere visibili attività indipendenti. L’agente resta nel backend locale condiviso. Anche le Impostazioni, un job aperto da una missione, e Loops e Plugin in modalità missione si aprono in finestre proprie; nella versione browser si aprono come pannelli.

## Leggi la barra di stato

La sottile barra in basso resta vuota finché non c’è nulla da segnalare:

- **Connessione** indica **Riconnessione…** o **Offline** solo quando l’app perde il suo server locale.
- **Aggiorna** compare quando una nuova versione è pronta e l’app è rimasta inattiva per un momento. Vedi gli [aggiornamenti](/docs/settings-updates).
- **Uso del piano** mostra il provider più vicino al limite del suo abbonamento: neutro sotto l’80 %, ambra dall’80 %, rosso dal 90 %, e l’ora del reset quando il provider rifiuta le richieste. Passaci sopra con il puntatore o fai clic per vedere le finestre di ogni provider. L’utilizzo include l’attività esterna a Specrails; i valori non disponibili non sono zero.
- **Risorse dell’app** compare mentre è in corso del lavoro: CPU, memoria e processi per origine, le porte usate dall’esecuzione di ogni rail e la reattività. Nell’app nativa qui trovi anche **Mantieni il computer attivo**; finché è attivo, lo indica un’icona a forma di tazza.
- L’**interruttore del terminale** apre il [terminale del progetto](/docs/insights-the-integrated-terminal) (**Cmd+J** / **Ctrl+J**).

## Disponi le conversazioni e trova ciò che cerchi

Usa Vista divisa per confrontare missioni diverse; una conversazione già visibile non offre un’azione di divisione ridondante. La barra laterale contiene i tuoi progetti e le tue missioni, con Docs, Analytics, Companion e Impostazioni nella riga inferiore.

**Cmd/Ctrl+K** apre la palette dei comandi, la casella **Da gestire** raccoglie ciò che ti aspetta e la **bacheca live** mostra ogni esecuzione di ogni progetto. Vedi [ricerca, Da gestire e bacheca live](/docs/getting-started-search-inbox-and-live-board). Premi **?** per il riepilogo delle scorciatoie, che cerca anche in questa guida.
