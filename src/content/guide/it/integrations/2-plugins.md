<!-- guide-revision: mission-first-v1 -->

# Collegare le integrazioni del progetto

I plugin collegano Specrails a strumenti e sistemi del progetto, come aiuti alla navigazione del codice o un provider di ticket esterno. Ogni progetto decide quali plugin usa; installarne uno in un progetto non ne tocca mai un altro.

## Installa dal catalogo

Apri **Plugin** dalla barra laterale e scegli il progetto. Il catalogo contiene solo plugin inclusi nell’app: non c’è un registro remoto e nessun codice di terze parti viene caricato in fase di esecuzione. Ogni scheda mostra il suo stato (**Attivo**, **Disattivato**, **Degradato** o **Orfano**) e cosa richiede.

**Installa** mostra prima i **File che verranno modificati** ed eventuali prerequisiti, poi installa con un avanzamento visibile. Un plugin aggiunge solo le proprie voci alla configurazione MCP del provider per quel progetto, non riscrive mai il file e annulla l’installazione se non riesce a verificare di essere in buono stato. **Disinstalla** rimuove solo ciò che appartiene al plugin, e **Rimuovi orfano** ripulisce le voci lasciate da una modifica interrotta.

## Controlla proprietà e credenziali

Esamina la configurazione richiesta dal plugin e usa l’account e la mappatura di progetto previsti. Credenziali e regole di accesso appartengono a quell’integrazione; attivare un plugin non concede accesso a ogni risorsa esterna.

Prima che un rail parta, Specrails dà all’agente gli strumenti dei plugin installati e in buono stato; un plugin degradato viene saltato per quell’esecuzione e il rail parte comunque. Anche le missioni usano la configurazione MCP del progetto. Prova la connessione ed esamina i dati importati prima di farci affidamento per l’implementazione. Conserva gli identificatori esterni, così gli aggiornamenti tornano al sistema corretto.

## Aggiungi repository senza dividere il backlog

Aggiungere un altro repository non crea un altro proprietario dell’integrazione né unisce un backlog esterno. Le spec possono avere come destinazione più repository mentre l’integrazione dei ticket del progetto resta condivisa.

Se un plugin non è disponibile o segnala un errore, conserva l’errore ed evita scritture ripetute che potrebbero creare record duplicati. Consulta [Jira](/docs/integrations-jira-integration) per la mappatura del progetto e [MCP](/docs/integrations-mcp-server) per gli strumenti degli agenti.
