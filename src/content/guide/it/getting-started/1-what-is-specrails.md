<!-- guide-revision: mission-first-v1 -->

# Scopri Specrails

Specrails è uno spazio di lavoro locale che trasforma un’idea software in una spec precisa, un’implementazione coordinata e una consegna verificabile. Inizia da una conversazione di missione; usa il Board quando vuoi organizzare il backlog e le corsie di esecuzione.

## Il primo percorso

1. Installa l’app e accedi a un provider di IA.
2. Prova il [progetto di esempio](/docs/getting-started-try-the-sample-project), oppure aggiungi il tuo progetto e i suoi repository.
3. Apri una missione e descrivi il problema. Prima di scrivere una spec, l’agente concorda con te un [intent](/docs/missions-intent-mode).
4. Esplora la modifica con l’agente, oppure delega la spec a un rail e seguine le prove.
5. Rivedi ogni repository interessato prima di accettarne la consegna.

Oltre a implementare, una missione può esplorare, esaminare file, usare il browser e supervisionare processi. Una spec registra cosa deve cambiare; un loop definisce come procede il lavoro. Sono decisioni separate.

## Cosa viene eseguito e dove

Specrails è un’unica app. Desktop include il suo motore, **Specrails Core**: quando aggiungi un progetto, Desktop usa Core per preparare i file di workflow di cui ha bisogno il tuo provider, e il loop integrato Implement si affida a Core per pianificare, sviluppare, verificare e revisionare la modifica prima di restituire il risultato a Desktop. Desktop gestisce tutto il resto: missioni, Board, worktree, commit, pull request e cronologia.

Desktop e Core lavorano tramite una CLI di programmazione che installi e a cui accedi (Claude Code, Codex CLI, Gemini CLI o Kimi Code), oppure tramite un motore locale compatibile con OpenAI che colleghi. Una cronologia di progetto locale non significa che le chiamate ai modelli restino sul tuo computer: le chiamate ai provider e le integrazioni configurate possono inviare contesto e generare costi.

## Core è integrato in Desktop

Core non è un prodotto a sé. Non lo installi, non lo avvii da un terminale e non lo aggiungi ai tuoi repository. Desktop ne include una versione testata; in **Impostazioni Desktop → Aggiornamenti → Specrails Core** vedi la versione in uso e applichi gli aggiornamenti di Core a tutti i progetti. Vedi gli [aggiornamenti](/docs/settings-updates).

Questa guida descrive il flusso di lavoro attuale del prodotto. Se un comando non è disponibile, controlla la versione installata e le [note di rilascio](https://github.com/fjpulidop/specrails-desktop/releases).

Continua con l’[installazione](/docs/getting-started-installing-and-first-run) o la [prima missione](/docs/missions-first-mission).
