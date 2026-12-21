<!-- guide-revision: mission-first-v1 -->

# Verificar com um leitor novo

Antes de ser guardado, o Specrails entrega o Intent a um leitor novo: outro modelo que não viu a sua conversa, exatamente como o receberia um agente que o construísse sozinho. O leitor assinala critérios vagos, partes do resultado que nenhum critério cobre e tudo o que teria de adivinhar. Pode sugerir dividir um Intent que contenha dois resultados independentes.

Cada marca fica junto ao que afeta. Escolha **Usar a sugestão** ou **Adicionar como critério**, reescreva o texto pela sua mão, ou escolha **Está bem assim**. Uma marca que faz uma pergunta tem o seu próprio campo de resposta: escreva a sua resposta ou escolha **Deixe-o ao agente**. Em ambos os casos passa a ser uma das perguntas em aberto. O agente na conversa vê as mesmas marcas e pode ajudar a resolvê-las. **Verificar com um leitor novo** volta a lê-lo; depois da primeira leitura, só se lê o que mudou.

## Guardá-lo

**Antes de o poder guardar** lista o que falta: um título, um problema, um resultado, pelo menos um critério, critérios à espera da sua aceitação, perguntas nem respondidas nem deixadas ao agente, e marcas do leitor por resolver. Quando não faltar nada, **Guardar como Spec**.

Uma Spec guardada recebe o seu número e aparece no Quadro. Depois construa-a: **Construí-la em direto** ou **Lançar num rail…**. Veja [em direto ou sozinho](../pipeline/1-rails-and-jobs.md). Ou deixe-a guardada e construa-a mais tarde.

## Um plano de várias Specs

Para algo maior, o agente pode apresentar vários Intents por ordem: um plano. Uma faixa por cima da caixa de mensagem mostra-o (**Plano de N Specs**). Cada Intent é aceite, lido e guardado como qualquer outro. Quando estiverem todos guardados, o plano pode ser lançado como uma [cadeia](../pipeline/5-the-loop-builder.md).

[Do Intent à Spec](../missions/6-intent-mode.md)
