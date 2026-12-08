<!-- guide-revision: mission-first-v1 -->

# Leggere utilizzo e costi con onestà

L’utilizzo ti aiuta a capire un flusso di lavoro, ma i provider espongono prove diverse. Distingui valori riportati, stime e dati non disponibili.

## Leggi la pagina Analytics

La pagina **Analytics** di un progetto conta ogni chiamata all’IA in quel progetto: rail, loop e job, scrittura di spec, riepiloghi dei file, analisi degli errori, e i turni di missione e di Intent fissati al progetto. Le missioni senza un progetto fissato vengono conteggiate solo nella vista di tutti i progetti. Ogni chiamata appartiene a una di cinque categorie che dicono perché è stata spesa: **Implementazione**, **Missioni**, **Spec**, **Codice** e **Supporto**.

La pagina si legge dal totale del periodo (con la variazione rispetto al periodo precedente) a dove sono finiti i soldi, una cronologia giornaliera, i limiti di spesa, motori e modelli, le tue dieci spec più costose e la tabella grezza delle chiamate. I filtri per periodo, categoria e motore restano nell’URL, quindi una vista filtrata si può salvare nei preferiti. **Esporta** scarica un riepilogo o le righe grezze in CSV o JSON, rispettando i filtri. Il costo di una spec compare sotto il suo titolo e rimanda ad Analytics filtrato su di essa. **Analytics di tutti i progetti** nella barra laterale mostra tutti i progetti insieme.

## Confronta elementi omogenei

Esamina provider, modello, durata, token e costo dell’esecuzione, dove disponibili. Un importo non disponibile non indica un’esecuzione gratuita. Il costo stimato (per i motori che non lo riportano) è indicato come tale, e quando tutti i motori usano un piano in abbonamento il totale è una stima equivalente alle API, non denaro addebitato. Abbonamenti ai provider, limiti dell’account e addebiti di strumenti esterni sono separati dalla cronologia locale di Specrails.

Confronta esecuzioni con ambito e criteri di accettazione simili. Includi nuovi tentativi e lavoro di revisione: un primo tentativo a basso costo può produrre un risultato finale più costoso. Le esecuzioni fallite e interrotte restano fuori dalle medie dei costi, ma contano nel totale delle esecuzioni e nel tasso di fallimento.

## Imposta i limiti di spesa

Ogni tetto si modifica in **Analytics ▸ Budget**: limiti giornalieri, settimanali e mensili per progetto e per l’intera app, e un tetto flessibile per esecuzione che mette in pausa e chiede prima di superare un importo. Giorni e settimane seguono la tua ora locale. Quando si raggiunge un limite, la coda va in pausa, i rail rifiutano di partire e un loop in corso si ferma tra un passaggio e l’altro; Da gestire offre **Aumenta limite**. Un loop trattenuto solo dal limite giornaliero riprende da solo quando il giorno si azzera.

Il tetto per esecuzione viene controllato prima di ogni passaggio di IA in base a quanto costa di solito quel passaggio, quindi un passaggio che costa molto più del solito può comunque superarlo. Il pannello mostra anche una proiezione a fine mese e una simulazione che ricalcola l’utilizzo recente su un altro modello; entrambe sono stime. Con un piano in abbonamento mostra turni e limiti del piano invece di dollari.

## Indaga su un limite

Leggi l’errore effettivo di quota o di autenticazione del provider. I limiti dell’account possono essere condivisi tra applicazioni e conversazioni. Non avviare lavoro ripetutamente per verificare se un limite si è azzerato: la barra di stato e **Impostazioni ▸ Utilizzo abbonamenti** mostrano ogni finestra e l’ora del suo reset.

Usa l’identificatore dell’esecuzione e la diagnostica pertinente quando un valore registrato sembra incoerente. Evita di condividere prompt grezzi, credenziali o contenuti di progetto non pertinenti in una segnalazione pubblica.
