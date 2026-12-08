<!-- guide-revision: mission-first-v1 -->

# Ler consumo e custos com honestidade

O consumo ajuda a compreender um fluxo de trabalho, mas os fornecedores expõem evidências diferentes. Distinga valores reportados, estimativas e dados indisponíveis.

## Ler a página de Análises

A página **Análises** de um projeto contabiliza todas as chamadas de IA desse projeto: rails, loops e jobs, redação de specs, resumos de ficheiros, análise de falhas e os turnos de missões e de Intent fixados ao projeto. As missões sem projeto fixado só são contabilizadas na vista de todos os projetos. Cada chamada pertence a uma de cinco categorias que dizem porque foi feito o gasto: **Implementação**, **Missões**, **Specs**, **Código** e **Suporte**.

A página lê-se do total do período (com a variação face ao período anterior) até onde foi parar o dinheiro, uma cronologia diária, os limites de gasto, os motores e modelos, as suas dez specs mais caras e a tabela em bruto das chamadas. Os filtros de período, categoria e motor ficam no URL, por isso uma vista filtrada pode ser guardada nos marcadores. **Exportar** descarrega um resumo ou as linhas em bruto em CSV ou JSON, respeitando os filtros. O custo de uma spec aparece sob o seu título e liga às Análises filtradas para ela. **Análises de todos os projetos**, na barra lateral, mostra todos os projetos em conjunto.

## Comparar o que é comparável

Inspecione o fornecedor, o modelo, a duração, os tokens e o custo da execução, quando disponíveis. Um montante indisponível não significa uma execução gratuita. O custo estimado (de motores que não o reportam) está assinalado como tal, e quando todos os motores estão num plano de subscrição o total é uma estimativa equivalente à API, não dinheiro cobrado. As subscrições dos fornecedores, os limites da conta e os custos de ferramentas externas são independentes do histórico local do Specrails.

Compare execuções com âmbito e critérios de aceitação semelhantes. Inclua as repetições e o trabalho de revisão: uma primeira tentativa barata pode produzir um resultado final mais caro. As execuções falhadas e abortadas ficam fora das médias de custo, mas contam no total de execuções e na taxa de falhas.

## Definir limites de gasto

Todos os limites se editam em **Análises ▸ Orçamento**: limites diários, semanais e mensais por projeto e para toda a aplicação, e um limite flexível por execução que pausa e pergunta antes de ultrapassar um montante. Os dias e as semanas seguem a sua hora local. Quando um limite é atingido, a fila pausa, os rails recusam ser lançados e um loop em curso fica estacionado entre passos; as pendências oferecem **Aumentar limite**. Um loop retido apenas pelo limite diário retoma sozinho quando o dia muda.

O limite por execução é verificado antes de cada passo de IA com base no que esse passo costuma custar, por isso um passo que custe muito mais do que o habitual pode mesmo assim ultrapassá-lo. O painel mostra também uma projeção para o fim do mês e uma simulação que recalcula o consumo recente com outro modelo; ambas são estimativas. Num plano de subscrição, mostra turnos e limites do plano em vez de dólares.

## Investigar um limite

Leia o erro real de quota ou de autenticação do fornecedor. Os limites da conta podem ser partilhados entre aplicações e conversas. Não lance trabalho repetidamente para testar se um limite já foi reposto: a barra de estado e **Definições ▸ Utilização de subscrições** mostram cada janela e a hora da sua reposição.

Use o identificador da execução e os diagnósticos relevantes quando um valor registado parecer inconsistente. Evite partilhar prompts em bruto, credenciais ou conteúdo do projeto não relacionado num relatório público.
