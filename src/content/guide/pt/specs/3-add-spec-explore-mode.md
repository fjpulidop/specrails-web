<!-- guide-revision: mission-first-v1 -->

# Dar forma a uma spec em Explore

Explore combina uma conversa com um rascunho ao vivo. Use-o quando o pedido precisa de investigação ou de decisões antes da implementação.

## Trabalhar a incerteza

Antes de o agente responder, escolha quanto do projeto ele pode ver: **Mínimo** (só a sua mensagem), **Leve** (mais as suas specs), **Padrão** (mais as specs OpenSpec), **Rico** (acesso de leitura ao código), **Máx** (Rico mais uma passagem de Contract Layer) ou **Desktop** (Máx mais os servidores MCP do projeto e os que aprovou). Cada nível custa mais. **Ajuste fino** permite ajustar as opções à mão.

Descreva o resultado e forneça as referências relevantes do projeto. Peça ao agente que inspecione o comportamento existente, identifique restrições e compare opções concretas. Responda às perguntas que mudam o desenho; evite aceitar um rascunho longo sem ler os seus pressupostos.

O rascunho pode evoluir enquanto conversa. Reveja os critérios de aceitação, as dependências e os repositórios de destino depois de cada alteração importante. Contexto de outro repositório não é automaticamente uma autorização para o modificar.

## Guardar um rascunho coerente

Quando o contrato estiver pronto, escolha **Criar Spec** (ou **Atualizar Spec** quando está a refinar uma existente). **Rever** mostra primeiro a spec proposta face à original. **Guardar como rascunho** mantém a conversa como uma spec em rascunho que pode reabrir mais tarde com **Continuar a editar**; minimizar estaciona-a na dock sem perder nada. Reabrir ou continuar um rascunho deve preservar os seus campos, em vez de perder em silêncio a seleção de repositórios.

Se um pedido grande for dividido em specs mais pequenas ou planeado em marcos, reveja o âmbito e as dependências de cada spec filha. O âmbito da spec mãe é um ponto de partida, não uma prova de que cada filha precisa de todos os repositórios. Depois escolha um [loop de implementação](/docs/pipeline-rails-and-jobs).
