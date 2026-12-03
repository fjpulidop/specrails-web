<!-- guide-revision: mission-first-v1 -->

# Collegare un provider di IA

Specrails coordina la tua CLI di Claude o Codex autenticata, oppure un motore locale compatibile con OpenAI che colleghi in **Impostazioni ▸ Provider di IA** (**Mostra connessioni dei fornitori**). Installazione del provider, accesso all’account e fatturazione dei modelli restano separati dall’applicazione.

## Collega e verifica

Installa la CLI desiderata seguendo le istruzioni ufficiali e accedi con l’account che intendi usare. Controlla la disponibilità in Specrails, poi seleziona un modello e impostazioni supportati per la missione o il rail.

Un controllo di rilevamento riuscito non garantisce quota o disponibilità di rete per la chiamata successiva. Risolvi gli errori di autenticazione e di compatibilità prima di ritentare un’implementazione.

## Comprendi il confine

L’app conserva localmente i dati del progetto, mentre le richieste ai modelli e le integrazioni configurate possono inviare contesto all’esterno del tuo computer. Tienine conto quando scegli quali riferimenti e allegati fornire.

Le capacità differiscono: controlli di ragionamento, risposte strutturate, subagenti e indirizzamento del turno attivo non sono intercambiabili tra i provider. Consulta le [impostazioni di esecuzione del provider](/docs/pipeline-picking-an-engine-per-rail) e l’[indirizzamento](/docs/missions-steering-and-receipts).
