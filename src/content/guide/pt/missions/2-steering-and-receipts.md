<!-- guide-revision: mission-first-v1 -->

# Pôr em fila, orientar e compreender as confirmações

Pode preparar a mensagem seguinte enquanto um agente trabalha, ou orientar explicitamente a invocação ativa. Enviar e parar são ações separadas.

## Pôr em fila ou orientar

Enviar durante uma execução põe a mensagem em fila para o turno seguinte. As mensagens pendentes oferecem **Orientar**, eliminação e **Editar**. Com o compositor vazio, **↑**/**↓** também percorrem a fila, para que possa editar no próprio sítio uma mensagem em fila; eliminar uma mostra **Desfazer** durante alguns segundos. Editar usa o compositor, para que as referências, os anexos e o rascunho possam ser recuperados. Quando a entrega já está em curso, essas ações ficam desativadas para não alterar uma entrada que o agente possa já ter recebido.

Com o Claude e o Codex, a orientação explícita usa o canal nativo do fornecedor. Os outros caminhos suportados entregam nos pontos seguros do MCP do Specrails; a entrada pendente passa para um turno posterior se não puder ser entregue a tempo. Orientar não cancela retroativamente uma ação que já está a decorrer.

## Ler as confirmações de entrega

| Ícone | Significado |
| --- | --- |
| Um visto cinzento | **Enviado ao agente**: a preparar a entrega |
| Dois vistos cinzentos | **Entregue ao agente**: o transporte confirmou a entrega |
| Dois vistos verdes | **Lido pelo agente**: o agente confirmou explicitamente que leu a entrada |

Passe o cursor ou dê foco à confirmação para ver a explicação. Uma resposta posterior do modelo não prova automaticamente que uma correção foi lida. Uma mensagem com **Entrega não confirmada** não é repetida em silêncio; inspecione a mensagem antes de decidir o que enviar de novo.

Use **Parar** quando quiser mesmo parar a invocação.
