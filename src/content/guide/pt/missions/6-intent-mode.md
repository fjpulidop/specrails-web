<!-- guide-revision: mission-first-v1 -->

# Intent: diga o problema, não a solução

**Intent** é a forma de começar um trabalho no Specrails. Em vez de escrever uma solução, escreve o **intent**: o problema, o resultado que procura, como saberá que funcionou, quem e o que é afetado, os limites e o que ninguém sabe ainda. O Specrails deriva a spec a partir dele, e revê a spec em vez de a escrever. (Intent é o novo nome do que antes se chamava Flow, e mantém tudo o que o Flow fazia.)

## O intent

Um intent tem seis partes e nenhuma para a solução:

| Parte | O que contém |
| --- | --- |
| **Problema** | O que falha hoje, para quem e quando dói |
| **Resultado buscado** | O que é verdade quando está resolvido, com uma hipótese opcional |
| **Como saberemos** | Sinais observáveis; tornam-se critérios de aceitação |
| **Quem e o que é afetado** | Pessoas, ecrãs ou sistemas |
| **Restrições** | Limites que qualquer solução deve respeitar |
| **Perguntas em aberto** | O que ninguém sabe ainda; os agentes investigam em vez de adivinhar |

Se indicar uma solução («adicionar uma cache Redis»), o intent guarda para que serve («a API responde em menos de 200 ms») como resultado. A sua solução passa a ser uma restrição, se a exigir, ou uma pergunta em aberto, se for uma opção. Um intent fica no Specrails e nunca é enviado ao Jira.

## De onde vem um intent

- **Numa missão.** Quando descreve um trabalho, o agente entrevista-o sobre os utilizadores, os limites e como saberá que funcionou, e mostra um cartão **Intent** com todas as partes e, se o pedido for ambíguo, duas leituras dele. Clique numa leitura ou responda por palavras suas; cada pergunta em aberto pode ser respondida no próprio cartão. Depois de acordado o intent, o cartão indica **Acordado** e pergunta **Como quer continuar?**. Para saltar o passo do intent numa missão, envie `#noframe`; `#frame` volta a ativá-lo.
- **Em Adicionar spec.** **Intent** é o primeiro modo e abre por omissão. Descreva o problema, prima **Escrever o intent e uma spec** e reveja ambos. Veja os [modos de Adicionar spec](/docs/specs-specs-and-the-backlog).
- **Em qualquer spec.** O intent fica por cima da descrição no detalhe da spec, onde pode editar cada parte; uma spec sem intent oferece **Adicionar intent**.

Todo o agente que trabalha na spec recebe primeiro o intent, como fonte de verdade do porquê e do resultado, nunca do como. Quando um rail entrega uma spec com intent, este é escrito como `intent.md` na alteração OpenSpec, ficando no Git junto ao código.

## Explorar ou Delegar

Um intent definido oferece dois caminhos iguais. Nenhum é recomendado; a escolha é sua.

- **Explorar** constrói-o consigo um agente numa sessão Intent isolada. Quando o resultado está certo, um rail deriva a spec do que construíram. Use quando a forma ainda não está clara: algo exploratório ou visual.
- **Delegar** faz o agente escrever a spec a partir do intent. Revê-a e um rail constrói-a com o [Implement](/docs/pipeline-rails-and-jobs). Use quando o que quer já está claro.

## Iniciar uma sessão Intent

Escolha **Explorar**. Abre-se a confirmação **Explorar com o agente**: o Specrails cria um worktree isolado, num branch Intent próprio, onde o agente pode escrever código, e o seu branch principal não é tocado. Prima **Começar a explorar**. Uma spec provisória com o seu intent aparece no Quadro com a etiqueta **Em Intent**; clique nela para voltar à missão.

Qualquer spec existente também pode ser explorada: escolha **Explorar com o agente** no menu da spec no Quadro, no detalhe da spec ou num cartão de lançamento de rail. A mesma confirmação mostra a spec, o seu intent, o motor e, num projeto com vários repositórios, um seletor de **Repositório**. A própria spec passa a **Em Intent** (não é criada nenhuma spec provisória). **Descartar** devolve-a exatamente como estava; depois da entrega, a spec é reescrita a partir do que foi construído e o texto original é guardado como comentário.

## Trabalhar em vários repositórios

Um Intent pode trabalhar em vários repositórios do projeto. O cartão do intent nomeia-os («Trabalha em A, B, C») e o agente pode adicionar outro repositório quando precisar.

- Cada repositório tem o seu próprio worktree, todos no mesmo branch. O agente só escreve dentro deles.
- A ordem de lançamento fica registada como dependências entre as PR dos repositórios (A → B, ou A & B → C) e é mostrada por vagas, como «A → B & C».
- Cada repositório tem a sua própria alteração OpenSpec.

Veja [Um projeto, vários repositórios](/docs/getting-started-multiple-repositories).

## Mantenha o controlo enquanto constrói

Uma barra acima do compositor mostra o branch do worktree, os ficheiros alterados com linhas adicionadas e removidas, e o custo real faturado pelo fornecedor (nunca uma estimativa).

- **Ver alterações** lista cada ficheiro alterado com o seu estado e +/−, em todos os repositórios, medido a partir do commit em que o Intent começou.
- **Pausar Intent** para o agente e mantém o worktree e a spec. A missão oferece então **Retomar Intent**, mesmo após reiniciar a app.
- **Descartar** apaga o worktree, o seu branch e a spec provisória, após confirmação. Uma spec que já existia volta exatamente como estava.
- **Interrompa quando quiser**: escreva enquanto o agente trabalha e a sua mensagem interrompe o passo atual.
- **Experimente a app**: quando há algo para experimentar, o agente oferece **Iniciar a app**, **Iniciar e expor na rede local** ou **Agora não**. Enquanto corre, **Pré-visualizar** abre-a; corre a partir da cópia do Intent, e o Specrails para-a quando pausa, descarta ou passa a um rail.

O Intent só escreve dentro dos seus worktrees, um por repositório; fora do Intent, as missões são só de leitura. Uma missão tem um Intent de cada vez.

## Passar a um rail

Quando o resultado lhe agradar, prima **Passar a um rail**. É recusado enquanto nada tiver sido construído, ou seja, enquanto nenhum ficheiro tiver mudado em nenhum repositório. A linha diz **Pronto para se tornar uma PR** e abre-se o cartão **Transforme este Intent numa PR revista**, com rail, motor, modelo e esforço já escolhidos. Ajuste-os se quiser e prima **Lançar**, ou **Ainda não** para voltar. Se o limite de revisão ou um orçamento for atingido, a linha di-lo e nada é lançado.

O rail deriva a spec e a alteração OpenSpec do que construiu, verifica-as e revê-as, arquiva a alteração e entrega como qualquer execução. O cartão de entrega aparece na missão, e o [pacote de revisão](/docs/missions-review-and-delivery) mostra quanto da alteração a spec derivada explica. Se a execução falhar por motivo técnico, o trabalho volta intacto ao Intent.

Com vários repositórios, **Passar a um rail** congela todos os worktrees e lança uma única entrega para o grupo, com uma PR por repositório. Cada descrição de PR tem um bloco «Part of a multi-repository change» que lista os outros repositórios com as ligações às suas PR e «Merge after: …». Se a execução tiver êxito, a alteração OpenSpec de cada repositório é arquivada e as suas specs são integradas; uma alteração que não possa ser arquivada continua ativa nessa PR. **Voltar ao Intent** e **Relançar** funcionam para todos os repositórios.

## Quando uma verificação não pode correr aqui

Uma execução verifica a alteração com os comandos de verificação do projeto ou, se não existirem, com a verificação detetada em cada repositório (um script de teste no package.json, pytest, go test ou cargo test). Também corre os comandos que o tasks.md da alteração propõe.

Quando uma verificação não pode correr nesta máquina, por exemplo porque não existe nenhuma, falta uma toolchain ou um registry privado responde 401, a execução para na verificação e diz o que acrescentar. Não falha com um erro críptico.

Se a sua CI corre essas verificações, abra **Ajustar opções** no cartão **Passar a um rail** e ative **Deixar a verificação à CI se uma verificação não puder correr aqui**. Está desativada por omissão.

- Uma verificação que não pode correr aqui já não para a execução. A execução segue para a revisão, onde o revisor lê o código e os testes, depois arquiva a alteração e entrega.
- As verificações que podem correr continuam a decidir.
- O pacote de revisão avisa que a alteração não foi verificada localmente e pede que verifique a CI da PR antes de integrar. A descrição da PR começa com «Not verified locally.»
- **Relançar** mantém a sua escolha.

Quando uma execução volta porque uma verificação não pôde correr, o agente do Intent oferece esta opção.

## Jira só na entrega

Nada chega ao Jira enquanto está em Intent nem se o descartar. Em projetos ligados ao [Jira](/docs/integrations-jira-integration), o issue só é criado quando a entrega chega à revisão, já completo com a spec derivada.

## Requisitos

O Intent precisa que o Specrails Core incluído no Desktop o suporte. Se **Começar a explorar** estiver desativado, o cartão indica o que falta; atualize o Specrails Core em **Definições do Desktop → Atualizações → Specrails Core**. O custo do Intent aparece nas Análises como superfície própria, **Intent**.
