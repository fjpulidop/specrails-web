<!-- guide-revision: mission-first-v1 -->

# Usare la conversazione della missione

La conversazione della missione è il luogo principale per lavorare con Specrails. Riunisce contesto del progetto, riferimenti, strumenti e decisioni di consegna, mentre la Bacheca resta disponibile per organizzare direttamente.

## Partire dall’intento

Descrivi il risultato e i vincoli. Chiedi un’indagine quando l’implementazione non è ancora chiara, e rivedi una spec prima di lanciare un lavoro consistente. Usa `@` per il contesto rilevante e `#` per una spec o un altro riferimento registrato; nel selettore le spec hanno la precedenza. `@rail-N` fa riferimento a un rail con le sue spec e il suo stato.

I riferimenti stanno nel punto del messaggio in cui li inserisci. Controlla il repository selezionato quando aggiungi file con percorsi simili. I numeri di spec e gli id delle esecuzioni nelle risposte dell’agente sono cliccabili.

## Imposta il livello di permesso dell’agente

Il livello accanto al compositore decide cosa può fare l’agente; premi **Shift+Tab** per passare da uno all’altro. Ogni livello include quelli precedenti:

| Livello | Cosa può fare |
| --- | --- |
| **Osserva** | Solo lettura; nulla cambia |
| **Modifica** | Creare e modificare spec, impostazioni e configurazione dei rail (reversibile) |
| **Opera** | Avviare lavoro di IA che costa denaro |
| **Autonomo** | Eliminare e fermare elementi (irreversibile) |

Se un’azione richiede un livello più alto, l’agente si ferma e lo nomina. Passare ad **Autonomo** chiede sempre una conferma; abbassare il livello è immediato.

## Mantenere il controllo mentre si lavora

Inviare durante un turno mette in coda il messaggio per impostazione predefinita. Promuovi un messaggio in attesa con **Indirizza** quando deve raggiungere l’agente attivo senza fermarlo, oppure modifica ed elimina i messaggi ancora in attesa. **Ferma** è un’azione separata.

Il **Piano di lavoro** segue in diretta la lista di attività dell’agente, passo dopo passo: la lista di attività di Claude o il piano di Codex. Quando l’agente avvia un lavoro, una striscia sopra il compositore segue l’esecuzione (cosa sta facendo, il tempo e il costo reale fino a quel momento) e offre l’unica azione che le serve da te. Le azioni che avviano una nuova esecuzione a pagamento o che altre persone vedono aprono la scheda dell’esecuzione, così confermi lì.

Un anello accanto al compositore mostra quanto è pieno il contesto del provider. Dal suo riquadro, **Ricomincia con un riepilogo** avvia una nuova sessione del provider che conosce solo un riepilogo scritto della missione; la cronologia resta.

## Disporre e riutilizzare le missioni

Fai clic con il tasto destro su una missione nella barra laterale per **Vista divisa**, **Apri a destra** o **Apri sotto**, oppure trascinane una accanto a un’altra. Il menu **Dividi e disponi i riquadri** di ogni riquadro lo sposta, lo scambia, lo ingrandisce o lo chiude; chiudere un riquadro non ferma mai la missione. **Archivia** mantiene una missione terminata in sola lettura finché non la **Ripristini**; le missioni eliminate restano in **Eliminati di recente** per 30 giorni.

Seleziona del testo in una conversazione per **Chiedi su questo** (una domanda a margine che non viene salvata), **Aggiungi alla missione** o **Avvia una missione separata**, da zero o come fork con il contesto della conversazione.

## Sotto-agenti e connettori

Alcuni provider possono affidare parti di un’attività a sotto-agenti che lavorano in parallelo. Sono attivi per impostazione predefinita e moltiplicano il costo di una singola richiesta: disattivali per progetto in **Impostazioni del progetto ▸ Sotto-agenti** e scegli in **Esegui i sub-agenti con** se eseguirli con la CLI della missione stessa o con un altro provider e modello. I sotto-agenti in esecuzione compaiono come una riga compatta sotto la risposta che li ha avviati.

Le missioni possono anche usare i connettori e i server MCP che hai già configurato in ogni provider. **Impostazioni ▸ Provider di IA ▸ Connettori nelle missioni** li elenca; disattiva quelli che non servono alle tue missioni, perché ognuno può aggiungere token a ogni richiesta. **Misura dimensioni** stima quel costo. Una modifica si applica dal turno successivo.

Inizia con [la tua prima missione](/docs/missions-first-mission), poi leggi [conferme di ricezione e indirizzamento](/docs/missions-steering-and-receipts) e [le azioni di consegna](/docs/missions-review-and-delivery).
