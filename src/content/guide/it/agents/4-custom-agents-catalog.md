<!-- guide-revision: mission-first-v1 -->

# Aggiungere agenti personalizzati mirati

Gli agenti personalizzati racchiudono un ruolo o un insieme di istruzioni riutilizzabile. Assegna loro una responsabilità ristretta e un output chiaro invece di duplicare l’intero processo di implementazione.

## Definisci il ruolo

Descrivi gli input che può esaminare, il lavoro che deve svolgere e le prove che deve restituire. Separa i fatti del progetto dalle istruzioni e mantieni i riferimenti legati al repository corretto.

**Agenti ▸ Catalogo** elenca i ruoli di base definiti da Core e i tuoi agenti personalizzati, chiamati `custom-*`. Gli agenti personalizzati sono file nel tuo repository (`.claude/agents/custom-*.md`), quindi farne il commit li condivide con il tuo team; il loro modello si configura per progetto nei profili. Usa il catalogo e la configurazione del provider supportati. Disponibilità e invocazione differiscono tra i provider; un file Markdown da solo non dimostra che un ruolo sia stato installato o chiamato.

## Prova un passaggio utile

Prova il ruolo su un’attività circoscritta ed esamina il risultato. Per esempio, un revisore di contratti può confrontare una modifica dell’API con il suo uso da parte del client e restituire incompatibilità specifiche. Non dovrebbe segnare come completa un’intera spec basandosi solo su un riepilogo.

Usa i [loop personalizzati](/docs/pipeline-the-loop-builder) per collegare il ruolo a controlli deterministici e a condizioni di continuazione esplicite.
