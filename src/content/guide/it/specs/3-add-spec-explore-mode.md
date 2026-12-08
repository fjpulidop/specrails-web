<!-- guide-revision: mission-first-v1 -->

# Dare forma a una spec in Esplora

Esplora combina una conversazione con una bozza dal vivo. Usala quando la richiesta richiede indagini o decisioni prima dell’implementazione.

## Affronta l’incertezza

Prima che l’agente risponda, scegli quanta parte del progetto può vedere: **Minimo** (solo il tuo messaggio), **Leggero** (più le tue spec), **Standard** (più le spec OpenSpec), **Ricco** (accesso in lettura al codice), **Max** (Ricco più un passaggio Contract Layer) o **Desktop** (Max più i server MCP del progetto e quelli che hai approvato). Ogni livello costa di più. **Affina** regola le opzioni a mano.

Descrivi il risultato e fornisci i riferimenti di progetto pertinenti. Chiedi all’agente di esaminare il comportamento esistente, individuare i vincoli e confrontare opzioni concrete. Rispondi alle domande che cambiano il design; evita di accettare una bozza lunga senza leggerne le ipotesi.

La bozza può evolvere mentre parli. Rivedi criteri di accettazione, dipendenze e repository di destinazione dopo ogni modifica importante. Il contesto proveniente da un altro repository non è automaticamente un permesso per modificarlo.

## Salva una bozza coerente

Quando il contratto è pronto, scegli **Crea spec** (o **Aggiorna spec** quando ne stai affinando una esistente). **Rivedi** mostra prima la spec proposta a confronto con l’originale. **Salva come bozza** conserva la conversazione come spec in bozza che puoi riaprire più tardi con **Continua a modificare**; ridurla a icona la parcheggia nel dock senza perdere nulla. Riaprire o continuare una bozza dovrebbe preservarne i campi, senza perdere in silenzio la selezione dei repository.

Se una richiesta ampia viene suddivisa in spec più piccole o pianificata in milestone, rivedi l’ambito e le dipendenze di ciascuna spec figlia. L’ambito della spec padre è un punto di partenza, non la prova che ogni spec figlia abbia bisogno di ogni repository. Poi scegli un [loop di implementazione](/docs/pipeline-rails-and-jobs).
