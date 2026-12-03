<!-- guide-revision: mission-first-v1 -->

# Scegliere un loop e seguirne il rail

Un loop definisce il processo; un rail è la corsia di esecuzione; un job o un’esecuzione registra ciò che è effettivamente successo. Le missioni possono avviarli per te, mentre Board espone direttamente gli stessi controlli.

## Scegli il processo adatto alla richiesta

| Loop | Usalo per |
| --- | --- |
| Implement | Una spec concordata con architettura, implementazione e revisione |
| Personalizzato | I tuoi passaggi di IA, shell e decisione, compresi i loop che aggiungi dalla galleria dei loop (per esempio Freestyle o Quick SDD) |
| Intent → Spec | Codice che hai costruito in una [sessione Intent](/docs/missions-intent-mode): ricava la spec e la modifica OpenSpec, poi verifica, revisiona, archivia e consegna |

Implement è l’unico loop integrato e Specrails non propone mai altri loop di propria iniziativa. Intent → Spec si avvia solo da una sessione Intent, quando premi **Affida**; non compare come loop selezionabile per una spec.

Implement esegue ogni spec di un rail in un’unica esecuzione. Per lavorare in parallelo su spec indipendenti, mettile su rail separati.

Seleziona il provider, le impostazioni del modello supportate e i repository prima di iniziare. Controlla prerequisiti e capacità: un rail riservato o in coda non dimostra che un modello abbia iniziato a lavorare.

## Leggi il completamento come prova

Segui il passaggio in corso, il risultato della verifica e l’eventuale motivo del fallimento. Un test di base superato non dimostra che la funzionalità esista; la revisione deve controllare anche il comportamento richiesto. I limiti di iterazioni e di tempo fermano un loop quando non può completarsi in sicurezza.

Un’implementazione terminata produce una [consegna da rivedere](/docs/missions-review-and-delivery). Non rende automatiche tutte le integrazioni o pubblicazioni.
