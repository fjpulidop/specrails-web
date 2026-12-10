<!-- guide-revision: mission-first-v1 -->

# Costruire un loop personalizzato riutilizzabile

Il Loop Builder trasforma un processo in passaggi collegati che puoi esaminare e riutilizzare. Parti da un loop integrato quando è adatto, poi personalizza i controlli di cui il tuo progetto ha davvero bisogno.

## Modifica un loop integrato

I loop integrati sono Implement e Correggi CI della PR (più Prova su dispositivo mobile quando è installato un plugin per dispositivi mobili). Aprine uno e modificalo direttamente come qualsiasi altro loop. Nulla cambia finché non pubblichi; da quel momento la tua versione viene usata ovunque venga eseguito quel loop integrato, compresi rail, lanci dalle missioni e Companion. **Ripristina originale** lo riporta alla versione distribuita con Desktop, mentre **Duplica** crea invece una copia separata. I loop integrati non possono essere eliminati. **Esegui su una PR…** avvia Correggi CI della PR su qualsiasi pull request aperta del progetto. Il loop Intent → Spec non è nella libreria: viene eseguito solo da una [sessione Intent](/docs/missions-intent-mode).

Freestyle e SDD Quick (OpenSpec) sono loop già pronti nella galleria **Modelli**. Aggiungine uno di proposito quando ti serve; Specrails non li mette mai su un rail di propria iniziativa. Un rail ancora impostato su uno dei vecchi loop integrati torna a Implement, e un loop integrato che avevi modificato viene conservato come loop ordinario nella tua libreria.

## Dai a ogni passaggio un contratto

Usa i passaggi di IA per indagine o implementazione, i passaggi shell per comandi deterministici e i decisori per condizioni di continuazione esplicite. Collega i percorsi di successo e di fallimento e imposta limiti di iterazioni, timeout e budget dove disponibili.

Un passaggio di verifica utile testa sia la build sia il comportamento richiesto. Un’istruzione di riparazione deve affrontare il fallimento segnalato: un’implementazione mancante richiede lavoro di implementazione, mentre un test fallito può richiedere una correzione mirata. Non ridurre ogni fallimento a “fai diventare verdi i test.”

## Imposta l’ambito dei repository

Scegli il repository per i comandi che dipendono da una directory di lavoro. Per un lavoro coordinato, l’avvio deve includere ogni destinazione necessaria. Evita comandi shell che deducono un altro repository da un percorso relativo esterno all’ambito selezionato.

Visualizza l’anteprima del grafo, verifica le capacità del provider e prova una modifica circoscritta prima di riutilizzarlo su larga scala. Il nodo End di un grafo registra l’esito configurato; esamina le sue prove prima di [accettare la consegna](/docs/missions-review-and-delivery).

## Componi e valida il grafo

Usa il catalogo disponibile nella tua versione di Desktop. Trascina i passaggi sulla tela, collega i loro esiti e configura ogni passaggio nel suo pannello di ispezione. Valida il grafo prima di pubblicarlo; correggi gli errori di nodi e parametri segnalati prima dell’avvio. Specrails Core è il motore integrato in Desktop che esegue questi flussi di lavoro. Gestisci la sua versione in Impostazioni di Desktop → Aggiornamenti → Specrails Core.

Dai a ogni ruolo solo l’accesso di cui ha bisogno. Separa l’indagine in sola lettura dalle modifiche al codice e collega le modifiche a una verifica esplicita. I rami paralleli condividono il budget del flusso di lavoro; un nodo End riuscito da solo non stabilisce che un flusso di lavoro che scrive abbia prove verificate.

Quando il Core selezionato espone limiti di invocazione, i pezzi prompt, ruolo e decisore
offrono `timeoutMs` e `idleTimeoutMs`. Imposta un limite a `0` per disattivare quel
timer del passaggio, oppure rimuovi il campo per ereditare il valore predefinito. I budget
dell’intero flusso di lavoro e l’annullamento restano validi. Un passaggio di verifica che pone
una domanda bloccante attende la tua risposta prima di accettare un risultato di successo.

Quando un grafo legacy salvato viene sostituito per la prima volta con pezzi Core, il suo grafo originale viene conservato. La libreria offre quindi **Esporta il grafo originale**. L’esportazione ha un nome distinto, così puoi importarla come bozza separata senza sostituire il flusso di lavoro corrente. La conversione e le modifiche successive non pubblicano mai un loop automaticamente.

Usa **Impostare variabili** per lo stato che deve sopravvivere a una pausa: imposta valori JSON tipizzati o modifica un contatore intero esistente. Questo pezzo non effettua chiamate all’IA. Tutti gli aggiornamenti vengono applicati insieme; un contatore non valido lascia invariate tutte le variabili. Le variabili in un componente mappato restano locali a quel componente.

Per un decisore, **Continua finché questa condizione è vera** può proteggere il lavoro obbligatorio non ancora terminato. Per esempio, `$vars.failedPass == true` trasforma una proposta di arresto in una di continuazione finché il flusso di lavoro non azzera quel flag. La decisione viene comunque eseguita e il lavoro ripetuto senza cambiamenti resta soggetto al limite di assenza di progressi. Le domande umane continuano a mettere in pausa in attesa di una risposta.

Per migrare un loop legacy salvato, scegli **Converti in Core** nella libreria dei loop. Seleziona il repository originale quando un passaggio shell non ha un ambito esplicito. La conversione valida il grafo e salva una bozza con una copia esportabile dell’originale. Esamina i passaggi collegati e pubblica esplicitamente. I loop in esecuzione non possono essere convertiti; le modifiche in conflitto vengono conservate. I loop convertiti che scrivono richiedono comandi di verifica reali, e SDD Quick usa la versione di OpenSpec inclusa in Core. Aggiorna Core se la conversione non è disponibile.

Per vedere quali loop salvati richiedono ancora attenzione, apri **Verifica della migrazione a Core** nella libreria dei loop e scegli **Verifica**. Elenca i loop che il Core installato rifiuta, quelli pronti per la conversione e quelli che richiedono un repository o un’altra correzione. Non converte né pubblica mai nulla di propria iniziativa.

Un futuro Core che esegua solo flussi di lavoro Core rifiuterà di avviare un loop non convertito su un rail. Desktop mostra un messaggio che ti indirizza a **Converti in Core** invece di avviare un’esecuzione che fallirebbe a metà. Le esecuzioni già avviate mantengono la versione di Core che le ha create.
