<!-- guide-revision: mission-first-v1 -->

# O que é o Specrails

O Specrails transforma o que quer numa alteração que pode verificar. Conversa com um agente numa **missão** até o que quer ficar claro, guarda-o como uma **Spec**, e um agente constrói-a na sua própria cópia do seu código até a entregar como um pull request.

## O caminho de uma alteração

1. **Conversar.** Abra uma missão e diga o que quer. O agente lê o seu projeto e pergunta o que precisa de saber. Veja [a sua primeira missão](../missions/1-first-mission.md).
2. **Definir.** O agente escreve-o como um **Intent**: o problema, o resultado e os critérios de aceitação. Aceita cada critério e guarda-o como uma **Spec**. Veja [do Intent à Spec](../missions/6-intent-mode.md).
3. **Construir.** Um agente constrói a Spec no seu próprio ramo, no seu próprio checkout: **em direto**, consigo na conversa, ou **sozinho, num rail**, dentro das regras que definir. Veja [em direto ou sozinho](../pipeline/1-rails-and-jobs.md).
4. **Entregar.** O agente prova cada critério, o Specrails executa as verificações do projeto, outro agente revê a alteração e o trabalho é entregue como um pull request em rascunho. Veja [verificação, revisão e entrega](../missions/3-review-and-delivery.md).
5. **Decidir.** Integra o pull request, ou fecha ou descarta a Spec. O que espera por si aparece nas [Pendências](7-search-inbox-and-live-board.md).

O agente trabalha no seu próprio checkout, nunca na pasta do seu projeto, e nada chega ao seu ramo principal a menos que o integre.

## O que corre onde

O Specrails é uma só app. Funciona através de uma CLI de programação que instala e onde inicia sessão (Claude Code, Codex) ou através de um motor local que liga. O seu motor, o **Specrails Core**, vem incluído: nunca o instala nem o adiciona aos seus repositórios. **Definições ▸ Atualizações ▸ Specrails Core** mostra a versão em uso. Veja as [atualizações](../settings/5-updates.md).

Os seus projetos, missões e Specs ficam guardados no seu computador. As chamadas aos modelos vão para o fornecedor que escolher e podem custar dinheiro. Veja [onde ficam os seus dados](../settings/4-where-your-data-lives.md).

Continue com a [instalação](2-installing-and-first-run.md).
