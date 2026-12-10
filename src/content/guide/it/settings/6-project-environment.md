<!-- guide-revision: mission-first-v1 -->

# Dare alle esecuzioni l’ambiente di cui hanno bisogno

Alcuni progetti hanno bisogno di credenziali o di file locali in fase di esecuzione, per esempio un token per un registry di pacchetti privato. Rail e loop vengono eseguiti in worktree isolati, quindi fornisci loro esplicitamente ciò che serve invece di fare il commit di segreti.

## Indica i nomi delle variabili

In **Impostazioni del progetto ▸ Ambiente**, aggiungi i **nomi** delle variabili d’ambiente di cui hanno bisogno le tue esecuzioni. Specrails memorizza solo i nomi, mai i valori. Quando un’esecuzione parte, legge ogni nome dall’ambiente con cui è stata avviata l’app; un’app aperta dal Dock o dal Finder non include gli export del profilo della tua shell, quindi Specrails legge i nomi mancanti anche dalla tua login shell. Tieni il valore reale nel profilo della shell, non nel repository.

Ogni nome mostra il suo stato:

| Stato | Cosa fare |
| --- | --- |
| **Ereditata** | Niente: l’app è stata avviata con questa variabile |
| **Dalla login shell** | Niente: Specrails l’ha letta dalla tua login shell |
| **Non definita** | Aggiungi un `export` per la variabile nel profilo della shell |
| Timeout della shell o controllo non riuscito | Velocizza o correggi il profilo, oppure avvia Specrails da un terminale |

Dopo aver corretto il profilo, scegli **Verifica di nuovo**; non serve riavviare. Un’esecuzione che parte con un nome non risolto parte comunque, e il suo log nomina la variabile una volta. I valori non vengono mai mostrati nell’app, nei log o negli strumenti MCP. Su Windows, Specrails usa solo l’ambiente con cui è stato avviato.

## Copia i file .env nelle esecuzioni

**Copia i file .env di questo progetto nelle esecuzioni** (disattivato per impostazione predefinita) copia i file `.env` ignorati di ogni repository nel worktree di ogni esecuzione, così i test che ne hanno bisogno possono girare. Gli agenti in quelle esecuzioni possono leggere i file; non finiscono mai in un commit né vengono mostrati nelle revisioni.

## Rispetta le regole già presenti nel progetto

**Impostazioni del progetto ▸ Regole** elenca i controlli che il progetto esegue già (lint, controlli dei tipi, test, CI) e le regole scritte in file come `CLAUDE.md` o `AGENTS.md`, suddivise in regole applicate, automatizzabili (**Crea spec** ne trasforma una in spec) e solo umane, che compaiono in ogni pagina di revisione. **Comandi di verifica** imposta i comandi che un’esecuzione deve superare. Entrambe richiedono uno Specrails Core che le supporti; fino ad allora l’impostazione indica di aggiornare Core.
