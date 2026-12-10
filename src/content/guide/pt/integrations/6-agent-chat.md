<!-- guide-revision: mission-first-v1 -->

# Usar a conversa da missão

A conversa da missão é o sítio principal para trabalhar com o Specrails. Reúne o contexto do projeto, referências, ferramentas e decisões de entrega, enquanto o Quadro continua disponível para organizar diretamente.

## Começar pela intenção

Descreva o resultado e as restrições. Peça uma investigação quando a implementação ainda não estiver clara, e reveja uma spec antes de lançar trabalho significativo. Use `@` para contexto relevante e `#` para uma spec ou outra referência registada; no seletor, as specs têm prioridade. `@rail-N` refere-se a um rail com as suas specs e o seu estado.

As referências ficam no ponto da mensagem onde as insere. Confirme o repositório selecionado quando adicionar ficheiros com caminhos parecidos. Os números de specs e os ids de execuções nas respostas do agente são clicáveis.

## Definir o nível de permissão do agente

O nível ao lado do compositor decide o que o agente pode fazer; prima **Shift+Tab** para alternar entre eles. Cada nível inclui os anteriores:

| Nível | O que pode fazer |
| --- | --- |
| **Observa** | Só leitura; nada muda |
| **Edita** | Criar e editar specs, definições e a configuração dos rails (reversível) |
| **Opera** | Lançar trabalho de IA que custa dinheiro |
| **Autónomo** | Apagar e parar coisas (irreversível) |

Se uma ação precisar de um nível superior, o agente para e diz qual. Subir para **Autónomo** pede sempre confirmação; descer é imediato.

## Manter o controlo enquanto o trabalho decorre

Enviar durante um turno põe a mensagem em fila por omissão. Promova uma mensagem pendente com **Orientar** quando ela deve chegar ao agente ativo sem o parar, ou edite e apague as mensagens que ainda estão pendentes. **Parar** é uma ação separada.

O **Plano de trabalho** segue em direto a lista de tarefas do próprio agente, passo a passo: a lista de tarefas do Claude ou o plano do Codex. Quando o agente lança trabalho, uma faixa por cima do compositor acompanha a execução (o que está a fazer, o tempo e o custo real até ao momento) e oferece a única ação de que precisa de si. As ações que iniciam uma nova execução paga ou que outras pessoas veem abrem o cartão da execução, para que confirme aí.

Um anel ao lado do compositor mostra quão cheio está o contexto do fornecedor. No seu painel, **Recomeçar com um resumo** inicia uma nova sessão do fornecedor que só conhece um resumo escrito da missão; o histórico mantém-se.

## Organizar e reutilizar missões

Clique com o botão direito numa missão na barra lateral para **Vista dividida**, **Abrir à direita** ou **Abrir abaixo**, ou arraste-a para junto de outra. O menu **Dividir e organizar painéis** de cada painel move-o, troca-o, maximiza-o ou fecha-o; fechar um painel nunca para a missão. **Arquivar** mantém uma missão terminada só de leitura até a **Restaurar**; as missões apagadas ficam em **Eliminados recentemente** durante 30 dias.

Selecione texto numa conversa para **Perguntar sobre isto** (uma pergunta à parte, que não fica guardada), **Adicionar à missão** ou **Começar uma missão separada**, do zero ou como ramificação com o contexto da conversa.

## Subagentes e conectores

Alguns fornecedores podem entregar partes de uma tarefa a subagentes que trabalham em paralelo. Estão ativos por omissão e multiplicam o custo de um pedido: desative-os por projeto em **Definições do projeto ▸ Subagentes** e escolha em **Executar subagentes com** se é a própria CLI da missão a executá-los ou outro fornecedor e modelo. Os subagentes em execução aparecem como uma linha compacta por baixo da resposta que os lançou.

As missões também podem usar os conectores e servidores MCP que já configurou em cada fornecedor. **Definições ▸ Fornecedores de IA ▸ Conectores nas missões** lista-os; desative os que as suas missões não precisam, porque cada um pode acrescentar tokens a todos os pedidos. **Medir tamanhos** estima esse custo. Uma alteração aplica-se no turno seguinte.

Comece pela [sua primeira missão](/docs/missions-first-mission) e depois leia [confirmações de entrega e orientação](/docs/missions-steering-and-receipts) e [ações de entrega](/docs/missions-review-and-delivery).
