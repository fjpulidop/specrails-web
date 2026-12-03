<!-- guide-revision: mission-first-v1 -->

# Collegare le integrazioni del progetto

I plugin collegano Specrails ai sistemi del progetto, come i provider di ticket esterni. Configurali per il progetto logico anziché separatamente per ogni repository.

## Controlla proprietà e credenziali

Apri le impostazioni delle integrazioni del progetto ed esamina la configurazione richiesta dal plugin. Usa l’account e la mappatura di progetto previsti. Credenziali e regole di accesso appartengono a quell’integrazione; attivare un plugin non concede accesso a ogni risorsa esterna.

Prova la connessione ed esamina i dati importati prima di farci affidamento per l’implementazione. Conserva gli identificatori esterni, così gli aggiornamenti tornano al sistema corretto.

## Aggiungi repository senza dividere il backlog

Aggiungere un altro repository non crea un altro proprietario dell’integrazione né unisce un backlog esterno. Le spec possono avere come destinazione più repository mentre l’integrazione dei ticket del progetto resta condivisa.

Se un plugin non è disponibile o segnala un errore, conserva l’errore ed evita scritture ripetute che potrebbero creare record duplicati. Consulta [Jira](/docs/integrations-jira-integration) per la mappatura del progetto e [MCP](/docs/integrations-mcp-server) per gli strumenti degli agenti.
