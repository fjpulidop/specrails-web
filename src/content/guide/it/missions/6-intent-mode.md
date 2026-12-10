<!-- guide-revision: mission-first-v1 -->

# Intent: di’ il problema, non la soluzione

**Intent** è il modo in cui un lavoro comincia in Specrails. Invece di scrivere una soluzione, scrivi l’**intent**: il problema, il risultato che cerchi, come saprai che ha funzionato, chi e cosa riguarda, i limiti e ciò che nessuno sa ancora. Specrails ne deriva la spec e tu rivedi la spec invece di scriverla. (Intent è il nuovo nome di ciò che prima si chiamava Flow, e mantiene tutto ciò che Flow faceva.)

## L’intent

Un intent ha sei parti e nessuna per la soluzione:

| Parte | Cosa contiene |
| --- | --- |
| **Problema** | Cosa non va oggi, per chi e quando fa male |
| **Risultato cercato** | Cosa è vero quando è risolto, con un’ipotesi facoltativa |
| **Come lo sapremo** | Segnali osservabili; diventano criteri di accettazione |
| **Chi e cosa riguarda** | Persone, schermate o sistemi |
| **Vincoli** | Limiti che ogni soluzione deve rispettare |
| **Domande aperte** | Ciò che nessuno sa ancora; gli agenti indagano invece di tirare a indovinare |

Se indichi una soluzione («aggiungi una cache Redis»), l’intent conserva a cosa serve («l’API risponde in meno di 200 ms») come risultato. La tua soluzione diventa un vincolo se la richiedi, o una domanda aperta se è solo un’opzione. Un intent resta in Specrails e non viene mai inviato a Jira.

## Da dove arriva un intent

- **In una missione.** Quando descrivi un lavoro, l’agente ti intervista su utenti, limiti e su come saprai che ha funzionato, poi mostra una scheda **Intent** con tutte le parti e, se la richiesta è ambigua, due letture. Clicca una lettura o rispondi con parole tue; ogni domanda aperta si può risolvere direttamente sulla scheda. Una volta concordato l’intent, la scheda indica **Concordato** e chiede **Come vuoi proseguire?**. Per saltare il passaggio dell’intent in una missione, invia `#noframe`; `#frame` lo riattiva.
- **In Aggiungi spec.** **Intent** è il primo modo e si apre per impostazione predefinita. Descrivi il problema, premi **Scrivere l’intent e una spec** e rivedi entrambi. Vedi i [modi di Aggiungi spec](/docs/specs-specs-and-the-backlog).
- **Su qualsiasi spec.** L’intent si trova sopra la descrizione nel dettaglio della spec, dove puoi modificarne ogni parte; una spec senza intent offre **Aggiungi intent**.

Ogni agente che lavora sulla spec riceve prima l’intent, come fonte di verità del perché e del risultato, mai del come. Quando un rail consegna una spec con intent, questo viene scritto come `intent.md` nella modifica OpenSpec, quindi vive in Git accanto al codice.

## Esplora o Delega

Un intent definito offre due strade uguali. Nessuna è consigliata; scegli tu.

- **Esplora** lo costruisce con un agente in una sessione Intent isolata. Quando il risultato è giusto, un rail deriva la spec da ciò che avete costruito. Usalo quando la forma non è ancora chiara: qualcosa di esplorativo o visivo.
- **Delega** fa scrivere la spec all’agente a partire dall’intent. La rivedi e un rail la costruisce con [Implement](/docs/pipeline-rails-and-jobs). Usalo quando ciò che vuoi è già chiaro.

## Avviare una sessione Intent

Scegli **Esplora**. Si apre la conferma **Esplora con l’agente**: Specrails crea un worktree isolato, su un proprio branch Intent, in cui l’agente può scrivere codice, e il tuo branch principale non viene toccato. Premi **Inizia a esplorare**. Una spec provvisoria con il tuo intent compare sul board con l’etichetta **In Intent**; cliccala per tornare alla missione.

Si può esplorare anche qualsiasi spec esistente: scegli **Esplora con l’agente** dal menu della spec sul board, nel dettaglio della spec o su una scheda di lancio di un rail. La stessa conferma mostra la spec, il suo intent, il motore e, in un progetto con più repository, un selettore **Repository**. La spec stessa passa a **In Intent** (non viene creata nessuna spec provvisoria). **Scarta** te la restituisce esattamente com’era; dopo la consegna, la spec viene riscritta in base a ciò che è stato costruito e il testo originale viene conservato come commento.

## Lavorare in più repository

Un Intent può lavorare in più repository del progetto. La scheda dell’intent li nomina («Lavora in A, B, C») e l’agente può aggiungere un altro repository quando gli serve.

- Ogni repository ha il proprio worktree, tutti sullo stesso branch. L’agente scrive solo al loro interno.
- L’ordine di lancio viene registrato come dipendenze tra le PR dei repository (A → B, oppure A & B → C) e mostrato a ondate, come «A → B & C».
- Ogni repository ha la propria modifica OpenSpec.

Vedi [Un progetto, più repository](/docs/getting-started-multiple-repositories).

## Mantieni il controllo mentre costruisci

Una barra sopra il compositore mostra il branch del worktree, i file modificati con righe aggiunte e rimosse, e il costo reale fatturato dal provider (mai una stima).

- **Vedi modifiche** elenca ogni file modificato con il suo stato e +/−, in tutti i repository, misurato dal commit da cui è partito l’Intent.
- **Sospendi Intent** ferma l’agente e conserva il worktree e la spec. La missione offre poi **Riprendi Intent**, anche dopo il riavvio dell’app.
- **Scarta** elimina il worktree, il suo branch e la spec provvisoria, dopo una conferma. Una spec già esistente torna esattamente com’era.
- **Interrompi quando vuoi**: scrivi mentre l’agente lavora e il tuo messaggio interrompe il passo corrente.
- **Prova l’app**: quando c’è qualcosa da provare, l’agente offre **Avvia l’app**, **Avvia ed esponi sulla rete locale** o **Non ora**. Mentre è in esecuzione, **Anteprima** la apre; gira dalla copia dell’Intent e Specrails la ferma quando sospendi, scarti o affidi.

Intent scrive solo dentro i suoi worktree, uno per repository; fuori da Intent le missioni restano in sola lettura. Una missione ha un solo Intent alla volta.

## Affidare a un rail

Quando il risultato ti convince, premi **Affida**. Viene rifiutato finché non è stato costruito nulla, cioè finché nessun file è cambiato in nessun repository. La riga dice **Pronto a diventare una PR** e si apre la scheda **Trasforma questo Intent in una PR revisionata**, con rail, motore, modello e impegno già scelti. Modificali se vuoi e premi **Lancia**, oppure **Non ancora** per tornare indietro. Se si raggiunge il limite di revisione o un budget, la riga lo dice e non parte nulla.

Il rail deriva la spec e la modifica OpenSpec da ciò che hai costruito, le verifica e le rivede, archivia la modifica e consegna come qualsiasi esecuzione. La scheda di consegna compare nella missione, e il [pacchetto di revisione](/docs/missions-review-and-delivery) mostra quanta parte della modifica la spec derivata spiega. Se l’esecuzione fallisce per un motivo tecnico, il lavoro torna intatto nell’Intent.

Con più repository, **Affida** congela tutti i worktree e lancia un’unica consegna per il gruppo, con una PR per repository. Ogni descrizione di PR contiene un blocco «Part of a multi-repository change» che elenca gli altri repository con i link alle loro PR e «Merge after: …». Se l’esecuzione riesce, la modifica OpenSpec di ogni repository viene archiviata e le sue spec vengono unite; una modifica che non si può archiviare resta attiva in quella PR. **Torna in Intent** e **Rilancia** valgono per tutti i repository.

## Quando un controllo non può essere eseguito qui

Un’esecuzione verifica la modifica con i comandi di verifica del progetto o, se non ce ne sono, con il controllo rilevato in ogni repository (uno script di test in package.json, pytest, go test o cargo test). Esegue anche i comandi che propone il tasks.md della modifica.

Quando un controllo non può essere eseguito su questa macchina, per esempio perché non ce n’è nessuno, manca una toolchain o un registry privato risponde 401, l’esecuzione si ferma al controllo e dice cosa aggiungere. Non fallisce con un errore criptico.

Se la tua CI esegue quei controlli, apri **Cambia impostazioni** nella scheda **Affida** e attiva **Lascia la verifica alla CI se un controllo non può essere eseguito qui**. È disattivata per impostazione predefinita.

- Un controllo che non può essere eseguito qui non ferma più l’esecuzione. L’esecuzione passa alla revisione, dove il revisore legge il codice e i test, poi archivia la modifica e consegna.
- I controlli che possono essere eseguiti decidono comunque.
- Il pacchetto di revisione avvisa che la modifica non è stata verificata in locale e chiede di controllare la CI della PR prima del merge. La descrizione della PR inizia con «Not verified locally.»
- **Rilancia** mantiene la tua scelta.

Quando un’esecuzione torna indietro perché un controllo non è stato eseguito, l’agente dell’Intent propone questa opzione.

## Jira solo alla consegna

Nulla arriva a Jira mentre sei in Intent o se lo scarti. Nei progetti collegati a [Jira](/docs/integrations-jira-integration), l’issue viene creata solo quando la consegna arriva in revisione, già completa della spec derivata.

## Requisiti

Intent richiede che lo Specrails Core incluso in Desktop lo supporti. Se **Inizia a esplorare** è disattivato, la scheda elenca cosa manca; aggiorna Specrails Core da **Impostazioni Desktop → Aggiornamenti → Specrails Core**. Il costo di Intent compare in Analytics come superficie a sé, **Intent**.
