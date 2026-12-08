<!-- guide-revision: mission-first-v1 -->

# Escolher um fornecedor e as suas capacidades

As definições de execução pertencem ao fornecedor escolhido. Um nome de modelo familiar não implica que todos os fornecedores suportem os mesmos controlos de raciocínio, de saída estruturada ou de aprovação.

## Verificar primeiro a disponibilidade

Autentique a CLI do fornecedor e confirme o seu estado no Specrails. Escolha entre os modelos e os valores de esforço oferecidos pelos controlos desse fornecedor. Uma CLI instalada pode mesmo assim falhar porque a sessão, a quota ou o serviço remoto não estão disponíveis.

O Claude e o Codex têm adaptadores diferentes. As combinações não suportadas devem falhar antes de um loop começar; por exemplo, não se pode assumir que um passo que exige uma resposta estruturada sem ferramentas funcione com todos os fornecedores.

## Usar o nível de controlo certo

A escolha de fornecedor e modelo de um rail controla a sua execução. Os perfis de papéis e o encaminhamento por agente dependem do fornecedor e do fluxo de trabalho do Core que o Desktop instalou no projeto; inspecione a configuração efetiva em vez de assumir que um perfil altera todas as chamadas.

O loop Freestyle da galeria corre em todos os fornecedores CLI e motores locais. Num lançamento a partir de uma missão, os passos do loop herdam o fornecedor, o modelo e o esforço da missão, a menos que um passo os substitua explicitamente no editor de loops. As ligações aos fornecedores gerem-se em **Definições ▸ Fornecedores de IA**.

Ao comparar execuções, mantenha a mesma spec, a mesma revisão do repositório e os mesmos critérios de verificação. Trate separadamente os custos reportados, estimados e indisponíveis. Consulte [perfis](/docs/agents-profiles-and-the-balanced-default) e [consumo](/docs/insights-analytics-and-cost-tracking).
