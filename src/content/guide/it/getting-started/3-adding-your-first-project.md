<!-- guide-revision: mission-first-v1 -->

# Aggiungere un progetto e i suoi repository

Un progetto è un prodotto logico con un unico backlog condiviso. Può contenere un repository, più repository o cartelle aggiuntive usate come contesto.

## Creare il progetto

Apri **Aggiungi progetto**, scegli la cartella principale e dai al progetto un nome riconoscibile. Aggiungi le altre cartelle che fanno parte del prodotto, poi completa i controlli dei prerequisiti. Desktop prepara il progetto con il suo motore integrato, Specrails Core; non devi eseguire alcun comando di installazione. Un nuovo progetto funziona subito. Preparare agenti su misura per il suo codice è facoltativo.

Per un progetto esistente, usa **Impostazioni del progetto → Generale → Repository e cartelle**. I nomi dei repository aiutano a distinguere percorsi come `frontend/src/index.ts` e `api/src/index.ts`; ID di appartenenza stabili tengono separati i loro contesti.

## Scegliere l’ambito di implementazione

Una spec senza una selezione esplicita punta al repository principale. Seleziona ogni repository necessario a una modifica prima di lanciarla. Leggere un’altra cartella non le dà un ambito di implementazione. Le cartelle secondarie non Git forniscono contesto ma non possono essere ulteriori destinazioni di implementazione isolate.

Il progetto possiede il proprio backlog e le proprie integrazioni. Aggiungere una cartella già usata altrove non importa i ticket dell’altro progetto né il suo collegamento a Jira.

## Più progetti sullo stesso repository

Puoi aggiungere a un nuovo progetto un repository che un altro progetto usa già. I progetti sono indipendenti: ognuno ha le proprie spec, esecuzioni, impostazioni e il proprio spazio di lavoro Specrails. Si condivide solo il checkout del codice. Rimuovere un progetto lascia intatti gli altri.

Poi: [il lavoro su più repository](/docs/getting-started-multiple-repositories) e [la tua prima missione](/docs/missions-first-mission).
