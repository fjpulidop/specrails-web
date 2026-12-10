<!-- guide-revision: mission-first-v1 -->

# Aggiungere un progetto e i suoi repository

Un progetto è un prodotto logico con un unico backlog condiviso. Può contenere un repository, più repository o cartelle aggiuntive usate come contesto.

## Creare il progetto

Scegli **Aggiungi il tuo primo progetto** nella schermata di benvenuto, oppure **Aggiungi progetto** nella barra laterale. Seleziona la cartella principale (la radice del tuo repository) e, se vuoi, un nome riconoscibile; senza nome, Specrails usa il nome della cartella. Un rapido controllo verifica prima gli strumenti necessari: se manca qualcosa di essenziale, **Aggiungi** resta disattivato e **Maggiori informazioni** mostra come installarlo.

Non c’è una procedura guidata di configurazione né un comando da eseguire. Il progetto compare subito nella barra laterale e puoi aprirlo immediatamente. In background, Desktop prepara lo spazio di lavoro del progetto con il suo motore integrato, Specrails Core: un piccolo punto pulsante sulla riga del progetto indica il lavoro in corso e scompare quando è pronto. Se la preparazione non riesce per un provider, il progetto funziona comunque con gli altri; compare un punto ambra e, facendo clic, si riprova.

Missioni, Intent e spec funzionano subito. Questa preparazione non modifica il tuo repository: Specrails tiene i propri file nella sua cartella dati (vedi [dove si trovano i tuoi dati](/docs/settings-where-your-data-lives)).

Per un progetto esistente, usa **Impostazioni del progetto ▸ Generale ▸ Repository e cartelle** per aggiungere le altre cartelle che fanno parte del prodotto e scegliere il branch di integrazione di ogni repository. I nomi dei repository aiutano a distinguere percorsi come `frontend/src/index.ts` e `api/src/index.ts`; ID di appartenenza stabili tengono separati i loro contesti.

## Scegliere l’ambito di implementazione

Una spec senza una selezione esplicita punta al repository principale. Seleziona ogni repository necessario a una modifica prima di lanciarla. Leggere un’altra cartella non le dà un ambito di implementazione. Le cartelle secondarie non Git forniscono contesto ma non possono essere ulteriori destinazioni di implementazione isolate.

Il progetto possiede il proprio backlog e le proprie integrazioni. Aggiungere una cartella già usata altrove non importa i ticket dell’altro progetto né il suo collegamento a Jira.

## Più progetti sullo stesso repository

Puoi aggiungere a un nuovo progetto un repository che un altro progetto usa già. I progetti sono indipendenti: ognuno ha le proprie spec, esecuzioni, impostazioni e il proprio spazio di lavoro Specrails. Si condivide solo il checkout del codice. Rimuovere un progetto lascia intatti gli altri.

Poi: [orientati nello spazio di lavoro](/docs/getting-started-the-dashboard-tour), [il lavoro su più repository](/docs/getting-started-multiple-repositories) e [la tua prima missione](/docs/missions-first-mission).
