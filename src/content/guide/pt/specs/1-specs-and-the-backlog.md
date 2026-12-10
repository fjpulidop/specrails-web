<!-- guide-revision: mission-first-v1 -->

# Specs e o backlog partilhado

Uma spec é o acordo duradouro para uma alteração. Dá a uma implementação mais do que um pedido no chat: um resultado, limites e evidências que pode rever.

## Tornar o contrato útil

Descreva o problema, o comportamento esperado, os critérios de aceitação, as restrições e os repositórios afetados. Inclua exemplos concretos e casos de falha. Indique o que fica fora do âmbito, para que o agente consiga distinguir o trabalho necessário de ideias adjacentes.

«Premium» descreve a profundidade do contrato e da experiência de redação, não uma garantia de que um modelo o vai implementar corretamente. Reveja os pressupostos gerados e torne observável cada critério importante.

## Organizar o Quadro

Uma spec passa por **Rascunho**, **Por fazer**, **Em curso**, **Em revisão**, **Concluído** e **Cancelado**, e tem uma prioridade de **Crítica** a **Baixa**. O seletor de estado do Quadro mostra cada estado com uma contagem em direto, mais **Ativas** (tudo o que ainda está em movimento, por omissão) e **Todas**. Pesquise com `/`, filtre por etiquetas (e por epic, sprint ou estado do Jira nos projetos ligados ao Jira) e guarde a disposição como uma vista com nome em **Vistas**.

Selecione várias specs (`x`, Ctrl/Cmd-clique ou Shift-clique) para as mover, etiquetar, priorizar, colocar num rail, lançar ou apagar em conjunto. Apagar, mover e reetiquetar acontecem de imediato, com um aviso **Desfazer** (ou **Cmd/Ctrl+Z**); uma spec apagada fica em **Definições do projeto ▸ Eliminados recentemente** durante 30 dias.

## Iterar com adendos

Quando uma spec já tem trabalho feito e quer mais, acrescente um **adendo** em vez de reescrever a sua descrição: uma nota curta com um tipo (pedido de alteração, feedback de revisão, esclarecimento ou restrição). Os adendos em aberto seguem com o lançamento seguinte da spec, para que a execução altere apenas o que pediu, e o pacote de revisão indica cada um como aplicado, parcialmente aplicado ou bloqueado. Cada spec também pode listar o que deixa deliberadamente **Fora do âmbito**.

O separador **Cronologia** da spec conta toda a sua história: edições e adendos, missões, execuções, eventos de pull request e veredictos de revisão, com o custo reportado e o estimado mantidos à parte. **Exportar passagem** escreve-a em Markdown ou HTML.

## Manter um único backlog

As missões e o Quadro usam o mesmo backlog do projeto. Uma spec com vários repositórios continua a ser uma única spec com uma seleção explícita de repositórios; não é copiada para backlogs não relacionados. Uma spec sem essa seleção usa o repositório principal.

**Adicionar Spec** abre em **Intent**, o modo por omissão: descreva o problema, não a solução, e o Specrails escreve o [intent](/docs/missions-intent-mode) e a spec dele derivada para que os reveja. Depois use [Quick](/docs/specs-add-spec-quick-mode) para um pedido claro e focado, [Explore](/docs/specs-add-spec-explore-mode) para trabalhar a incerteza, ou Raw para escrever o contrato por si próprio. Reveja o rascunho antes de o guardar e lançar.
