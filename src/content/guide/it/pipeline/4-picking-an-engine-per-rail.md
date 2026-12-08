<!-- guide-revision: mission-first-v1 -->

# Scegliere un provider e le sue capacità

Le impostazioni di esecuzione appartengono al provider scelto. Il nome di un modello familiare non implica che ogni provider supporti gli stessi controlli di ragionamento, output strutturato o approvazione.

## Controlla prima la disponibilità

Autentica la CLI del provider e conferma il suo stato in Specrails. Scegli tra i modelli e i valori di effort offerti dai controlli di quel provider. Una CLI installata può comunque fallire perché la sessione, la quota o il servizio remoto non sono disponibili.

Claude e Codex hanno adattatori diversi. Le combinazioni non supportate dovrebbero fallire prima dell’avvio di un loop; per esempio, non si può dare per scontato che un passaggio che richiede una risposta strutturata senza strumenti funzioni con ogni provider.

## Usa il livello di controllo adeguato

La scelta di provider/modello di un rail controlla la sua esecuzione. I profili dei ruoli e l’instradamento per agente dipendono dal provider e dal flusso di lavoro Core che Desktop ha installato nel progetto; esamina la configurazione effettiva invece di presumere che un profilo modifichi ogni chiamata.

Il loop Freestyle della galleria funziona con ogni provider CLI e ogni motore locale. Per un lancio da una missione, i passaggi del loop ereditano provider, modello ed effort della missione, a meno che un passaggio non li sovrascriva esplicitamente nell’editor del loop. Le connessioni ai provider si gestiscono in **Impostazioni ▸ Provider di IA**.

Quando confronti le esecuzioni, mantieni la stessa spec, la stessa revisione del repository e gli stessi criteri di verifica. Tratta separatamente costi riportati, stimati e non disponibili. Consulta [profili](/docs/agents-profiles-and-the-balanced-default) e [utilizzo](/docs/insights-analytics-and-cost-tracking).
