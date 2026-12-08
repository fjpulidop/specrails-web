<!-- guide-revision: mission-first-v1 -->

# Collegare un provider di IA

Specrails coordina una CLI di programmazione che installi e a cui accedi (Claude Code, Codex CLI, Gemini CLI o Kimi Code) oppure un motore locale compatibile con OpenAI che colleghi. Installazione del provider, accesso all’account e fatturazione dei modelli restano separati dall’applicazione.

## Collega e verifica

Installa la CLI desiderata seguendo le istruzioni ufficiali e accedi con l’account che intendi usare. Specrails rileva le CLI installate; controllane la disponibilità in **Impostazioni ▸ Provider di IA**, poi seleziona un modello e impostazioni supportati per la missione o il rail.

Un controllo di rilevamento riuscito non garantisce quota o disponibilità di rete per la chiamata successiva. Risolvi gli errori di autenticazione e di compatibilità prima di ritentare un’implementazione.

## Aggiungi un motore locale

Per lavorare con un modello che ospiti tu stesso, apri **Impostazioni ▸ Provider di IA**, scegli **Mostra connessioni dei fornitori** e **Aggiungi motore locale**. Inserisci un id e l’URL di base compatibile con OpenAI del server (per esempio `http://127.0.0.1:11434/v1`). Se il server richiede una chiave, inserisci solo il **nome** della variabile d’ambiente che la contiene: Specrails non memorizza mai la chiave. **Prova connessione** elenca i modelli offerti dal server; scegline uno predefinito e salva. Il motore è subito disponibile nei rail, in Aggiungi spec, nelle missioni e nella chat.

Imposta la **Finestra di contesto** sulla dimensione reale del tuo server; le missioni ne richiedono una ampia (64k token o più). I modelli piccoli (7–14B) funzionano meglio con il loop dell’agente compatto selezionato dal preset per modelli piccoli. I token vengono registrati, ma il costo resta sconosciuto a meno che tu non inserisca delle tariffe, e in quel caso è indicato come stimato. I motori locali non supportano profili degli agenti, ruoli personalizzati né allegati. La qualità dipende dal modello: prova una sessione di esplorazione prima di affidare un’implementazione completa a un modello nuovo.

Un’app aperta dal Dock, dal Finder o dal menu Start non eredita gli export della tua shell. Se la scheda indica che la variabile non è impostata nel processo dell’app, impostala a livello di sistema o avvia l’app da un terminale che la contiene.

## Comprendi il confine

L’app conserva localmente i dati del progetto, mentre le richieste ai modelli e le integrazioni configurate possono inviare contesto all’esterno del tuo computer. Tienine conto quando scegli quali riferimenti e allegati fornire.

Le capacità differiscono: controlli di ragionamento, risposte strutturate, sotto-agenti e indirizzamento del turno attivo non sono intercambiabili tra i provider. Consulta le [impostazioni di esecuzione del provider](/docs/pipeline-picking-an-engine-per-rail), l’[indirizzamento](/docs/missions-steering-and-receipts) e i [sotto-agenti e connettori nelle missioni](/docs/integrations-agent-chat).
