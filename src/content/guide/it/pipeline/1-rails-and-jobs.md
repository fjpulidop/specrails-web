<!-- guide-revision: mission-first-v1 -->

# Scegliere un loop e seguirne il rail

Un loop definisce il processo; un rail è la corsia di esecuzione; un job o un’esecuzione registra ciò che è effettivamente successo. Le missioni possono avviarli per te, mentre Board espone direttamente gli stessi controlli.

## Scegli il processo adatto alla richiesta

| Loop | Usalo per |
| --- | --- |
| Implement | Una spec concordata: pianifica, implementa, revisiona e verifica, correggendo gli errori finché i controlli non passano |
| Correggi CI della PR | Una pull request la cui CI fallisce o è in conflitto con il branch base; si avvia da **Correggi CI / conflitti** o dall’offerta di una missione |
| Personalizzato | I tuoi passaggi di IA, shell e decisione, compresi i loop che aggiungi dalla galleria **Modelli** (per esempio Freestyle o SDD Quick) |
| Intent → Spec | Codice che hai costruito in una [sessione Intent](/docs/missions-intent-mode): ricava la spec e la modifica OpenSpec, poi verifica, revisiona, archivia e consegna |

Implement è il loop integrato che scegli per una spec. Anche Correggi CI della PR è integrato, e parte da una consegna o da una pull request invece che da una spec. Specrails non mette mai di propria iniziativa un loop della galleria su un rail. Intent → Spec si avvia solo da una sessione Intent, quando premi **Affida**; non compare come loop selezionabile per una spec.

Implement esegue ogni spec di un rail in un’unica esecuzione. Per lavorare in parallelo su spec indipendenti, mettile su rail separati: ogni rail basato su Git lavora nel proprio worktree isolato. **+ Aggiungi** nell’intestazione dei rail crea un’altra corsia, e **Lancia tutti** avvia ogni rail pronto dopo un’unica conferma che indica il costo totale.

## Controlla prima del lancio

Seleziona il provider, le impostazioni del modello supportate e i repository prima di iniziare. Prima del lancio, **Lancia tutti** controlla lo spazio libero su disco dove risiedono i worktree, se ogni motore e GitHub hanno l’accesso effettuato e quanta quota dell’abbonamento resta; un controllo non superato blocca il lancio finché non lo risolvi. Un rail riservato o in coda non dimostra che un modello abbia iniziato a lavorare.

Quando c’è abbastanza cronologia, il rail mostra quanto durano di solito esecuzioni come questa e, quando il motore fattura a consumo, quanto costano di solito, per esempio *Di solito 6–9 min · 2–4 $ per esecuzioni come questa*. L’intervallo deriva da almeno cinque esecuzioni comparabili in questo progetto; fino ad allora indica *Cronologia ancora insufficiente*. È una stima, mai una fattura.

## Leggi il completamento come prova

Segui il passaggio in corso, il risultato della verifica e l’eventuale motivo del fallimento. Un test di base superato non dimostra che la funzionalità esista; la revisione deve controllare anche il comportamento richiesto. I limiti di iterazioni, di tempo e di spesa fermano un loop quando non può completarsi in sicurezza.

Quando un’esecuzione raggiunge il limite di utilizzo di un provider, va in pausa invece di fallire e riprende da sola al reset. Puoi scegliere **Riprendi ora**, **Non riprendere da sola** oppure, per un loop i cui passaggi sono eseguiti da Specrails, **Continua ora con** un altro provider. Un turno di missione che raggiunge il limite lascia una scheda con l’ora del reset e non continua mai da solo.

Per fermare un rail, usa **Stop** nella sua intestazione. Un [limite di spesa](/docs/insights-analytics-and-cost-tracking) giornaliero, settimanale o mensile mette in pausa la coda da solo.

Un’implementazione terminata produce una [consegna da rivedere](/docs/missions-review-and-delivery). Non rende automatiche tutte le integrazioni o pubblicazioni.
