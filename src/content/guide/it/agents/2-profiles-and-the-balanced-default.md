<!-- guide-revision: mission-first-v1 -->

# Usare i profili con criterio

I profili sono preimpostazioni del flusso di lavoro per distribuire la capacità dei modelli tra i ruoli. Sono utili solo dove il provider selezionato e il flusso di lavoro installato li supportano.

## Parti dalle impostazioni effettive

I profili si trovano nella scheda **Agenti ▸ Profili** del progetto. Se non ne crei uno, un progetto usa un profilo `default` con i tre ruoli di base. Un rail usa il profilo scelto nella sua intestazione, poi il tuo valore predefinito personale per il progetto, poi `default`; la scelta viene congelata al lancio, quindi modificare un profilo non riscrive mai un’esecuzione già avviata.

Controlla il profilo mostrato da Specrails invece di presumere che alla tua installazione si applichi un valore predefinito storico. Una preimpostazione bilanciata cerca di distribuire il lavoro in modo sensato; non può prevedere la complessità o il costo di una modifica specifica.

Claude dispone di percorsi che tengono conto dei profili. Codex espone i propri controlli di modello e di capacità, e i motori locali non usano profili né ruoli personalizzati. Il nome di un profilo non va interpretato come la promessa che ogni chiamata annidata usi lo stesso modello.

## Confronta con un’attività reale

Mantieni stabili la spec e i criteri di verifica, poi confronta completamento, correzioni e utilizzo misurato. La scheda **Utilizzo** mostra quante esecuzioni hanno usato ciascun profilo. Una singola chiamata più economica può comunque portare a più tentativi. Cambia solo i ruoli che hai un motivo per regolare e verifica la configurazione risultante prima dell’avvio.

Continua con i [modelli per agente](/docs/agents-customizing-models-per-agent).
