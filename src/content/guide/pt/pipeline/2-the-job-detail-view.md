<!-- guide-revision: mission-first-v1 -->

# Inspecionar uma execução antes de repetir

O detalhe da execução reúne o progresso dos passos, os logs, a verificação e o contexto de entrega. Comece por aqui quando uma implementação para ou um resultado precisa de explicação.

## Encontrar o verdadeiro ponto de paragem

Leia o passo que falhou e o respetivo erro antes de reiniciar. Distinga pré-requisitos em falta, quota ou autenticação do fornecedor, falhas de comandos, critérios da spec não cumpridos e conflitos de entrega. O parágrafo final de um modelo não substitui o resultado registado.

Abra os logs relevantes e o diff do repositório. Procure os comandos que realmente correram, o seu código de saída e qualquer verificação ignorada. A informação de custos ou tokens pode ser estimada ou estar indisponível, consoante o fornecedor.

## Ler o cartão de falha

Uma execução falhada ou parada abre em **Motivos da falha**: um cartão de diagnóstico com a causa (testes falhados, limite do fornecedor, ambiente, porta em uso, tarefas por terminar, spec rejeitada, bloqueada, tempo esgotado ou desconhecida) e, quando registados, o passo e a tentativa em que parou. Seguem-se até três soluções, cada uma a dizer o que faz ao seu trabalho: **Continuar**, **Continuar para a revisão**, **Editar a spec e relançar**, **Corrigir o ambiente** ou abrir os logs no ponto da falha. **Começar de novo** está no menu **⋯** e executa de novo a partir da base, sem o trabalho desta tentativa.

**Continuar** mantém tudo o que a execução fez e prossegue no mesmo worktree como a sua tentativa seguinte. Quando a causa é conhecida e mais trabalho a pode resolver, o Specrails continua uma vez por si só e regista *O Specrails continuou automaticamente*; nunca o faz em caso de credenciais, recusas de política, limites de gasto ou de utilização, uma paragem que escolheu ou a mesma falha duas vezes. Desative isto em **Definições ▸ Fornecedores de IA ▸ Continuar execuções falhadas**.

Por baixo do cartão, uma **Análise de IA** lê o log com o mesmo fornecedor e modelo e cita as linhas em que se baseou. Está identificada como uma leitura de IA e nunca substitui o diagnóstico registado; verifique as citações antes de agir com base nela. Quando o limite do fornecedor causou a falha, inicie-a manualmente com **Analisar com IA**.

Nas execuções de loops, **Grafo de execução** desenha o caminho que a execução seguiu (ative **Só o caminho percorrido** para esconder o resto) e **Detalhe do registo** mostra uma caixa recolhível por passo. **Repetir a partir daqui**, numa tentativa terminada, inicia uma execução ligada exatamente a partir desse ponto.

## Continuar o trabalho certo

Use a solução que o cartão oferece para essa execução. Não lance várias implementações idênticas porque uma vista está lenta a voltar a ligar. Verifique primeiro o estado de referência.

Uma revisão deve manter a spec congelada original e o contexto de entrega. Se pretende um âmbito diferente, atualize o backlog e lance uma nova execução. Guarde o identificador da execução de um relatório de erro e os logs relevantes quando [comunicar um problema](/docs/settings-pipeline-telemetry-and-diagnostics).

## Ler o resultado da implementação

Com um runtime do Core que suporte evidências de aceitação, a execução concluída mostra quatro estados separados: implementação, validação, arquivo e entrega. «Verificada com exceções» significa que continuam visíveis interpretações de requisitos aceites ou verificações complementares que falharam ou estavam indisponíveis. «Entrega pelo host pendente» significa que o Core não realizou o trabalho de entrega do host, mesmo que a alteração tenha sido arquivada.

Abra **Evidências, exceções e tempos por fase** para inspecionar decisões, referências de aprovação, âmbito e limitações das medições, conclusões da revisão e tempos de fase registados. As verificações obrigatórias e os requisitos por resolver bloqueiam a aceitação. Um benchmark de Node aprovado não estabelece o desempenho de renderização no navegador. As alterações materiais de requisitos precisam de uma autorização já existente do utilizador ou do host; as interpretações menores podem ser aceites pelo revisor com um motivo e um impacto registados.

O êxito da execução descreve o processo. Se o runtime atual indicar uma implementação incompleta ou uma validação bloqueada ou pendente, o Desktop dá a execução como bloqueada e não conclui os seus tickets. Os runtimes mais antigos ou indisponíveis mostram as evidências de aceitação como indisponíveis; um processo bem-sucedido, por si só, não prova a aceitação. O resultado é um instantâneo captado no momento da conclusão, não uma nova validação de edições posteriores.

Os contadores finais distinguem passos executados, avaliações do decisor e turnos do agente. Uma execução do loop incorporado Implementar pode ter um passo, zero avaliações do decisor e muitos turnos do agente. As durações e tentativas das fases do Core são mostradas quando estão registadas; os custos por fase não estão disponíveis porque o consumo do fornecedor é atribuído aos passos do loop. Os recibos válidos de testes completos são reutilizados até as suas entradas mudarem; cada fase não precisa de outra execução idêntica de toda a bateria de testes.

## Retomar a execução original

As execuções guardadas mantêm o fluxo de trabalho, o âmbito de repositórios e o contexto de entrega originais. Responda a uma pergunta pendente ou aprove explicitamente a operação apresentada. Numa escrita interrompida, inspecione primeiro o diff do worktree e depois selecione as tentativas exatas a recuperar. O nó e o âmbito distinguem ramos separados que passaram pelo mesmo passo. Retomar mantém a execução existente e a sua contabilidade.

A confirmação de cancelamento significa que o pedido foi registado; aguarde que a execução assente antes de iniciar trabalho concorrente. As confirmações de orientação distinguem uma instrução aceite de uma consumida por uma tentativa posterior do agente. Nenhuma das confirmações prova que a alteração pedida foi concluída. Informação de custos em falta não significa custo zero.

## Depois de reiniciar um fluxo de trabalho

Depois de uma falha, retome o fluxo de trabalho guardado com a configuração e os repositórios originais. Uma escrita interrompida exige selecionar a tentativa exata depois de inspecionar o diff do worktree. Os passos concluídos são reutilizados. Uma chamada ao fornecedor cuja resposta se perdeu continua contabilizada como interrompida, com consumo desconhecido; nunca é apresentada como gratuita. Se a entrega original não puder ser comprovada a partir dos registos guardados, a recuperação mostra um erro e preserva o worktree.

Quando um passo de decisão pausa para fazer uma pergunta, retomar reutiliza a decisão guardada e envia a resposta humana para o passo seguinte. Não volta a chamar o modelo para essa mesma decisão. Um prompt em pausa pode precisar de outro turno do modelo para agir sobre a sua resposta.

## Retenção do histórico

As execuções guardadas são mantidas indefinidamente por omissão. Em **Execuções guardadas → Retenção do histórico**, um projeto pode, em vez disso, mantê-las entre 1 e 3650 dias. Nada é eliminado em segundo plano: guarde a política, escolha **Pré-visualizar limpeza** e reveja cada execução e o respetivo motivo antes de **Eliminar histórico expirado**. Uma execução fica protegida enquanto estiver ativa, à espera da sua resposta ou aprovação, tiver uma escrita interrompida, uma entrega aberta ou uma bifurcação que ainda dependa dela. Só é removido o histórico de runtime no armazenamento Specrails do projeto; o seu repositório, os worktrees, o log do job e os registos de custos mantêm-se. Uma execução expirada aparece como **Expirado** e já não pode ser retomada nem bifurcada. As versões do Core ainda usadas por uma execução que se mantém são sempre conservadas.
