<!-- guide-revision: mission-first-v1 -->

# Rascunhos, contratos e âmbito congelado

Os rascunhos são estado de planeamento editável. Uma implementação admitida guarda um instantâneo da sua spec e do âmbito de repositórios, para que edições posteriores não redefinam trabalho que já está a correr.

## Rever antes de lançar

Os rascunhos aparecem no Quadro com um indicador **Rascunho** e podem ainda não ter prioridade; nunca são apagados automaticamente. A Contract Layer opcional acrescenta cinco secções a uma spec: contrato de nomes, formatos de dados, máquina de estados, invariantes e lista de ficheiros a tocar. Acrescente-a a partir de Quick, a partir das predefinições Máx ou Desktop em Explore, ou mais tarde a partir do detalhe da spec, onde um distintivo mostra quantas secções se aplicam.

Use o contrato para registar interfaces, formatos de dados, invariantes e critérios de aceitação quando forem importantes. Prefira requisitos precisos a uma longa lista de ficheiros adivinhados. O agente deve verificar as relações no código-fonte, em vez de tratar uma lista de ficheiros proposta como um facto.

Guarde a seleção de repositórios pretendida com a spec. O lançamento pode acrescentar repositórios necessários, mas não deve omitir em silêncio um destino exigido pelo contrato guardado.

## Rever de forma deliberada

Editar o backlog enquanto uma execução está ativa altera o trabalho futuro, não o pedido congelado dessa execução. Use **Pedir alterações** na entrega, ou acrescente um adendo à spec, para continuar a implementação revista com o seu contexto original e uma correção explícita.

Para um novo âmbito, atualize a spec e inicie uma nova execução. Compare o resultado com o contrato guardado e com as [evidências da entrega](/docs/missions-review-and-delivery), não apenas com a formulação mais recente no chat.
