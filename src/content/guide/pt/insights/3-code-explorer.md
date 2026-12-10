<!-- guide-revision: mission-first-v1 -->

# Explorar ficheiros e as suas evidências

O explorador **Código**, e o painel **Ficheiros** numa missão, são superfícies só de leitura. Use-os para compreender o código-fonte e as alterações registadas, não como editor de código.

## Começar pelo repositório certo

Selecione o repositório, procure um caminho e abra o ficheiro. Por omissão, a árvore mostra os ficheiros tocados pela IA, marcados com indicadores de proveniência que os ligam à spec que os alterou; mude para todos os ficheiros quando precisar da árvore completa. O mesmo caminho noutro repositório é uma referência diferente. Adicione à missão os ficheiros úteis para que o agente receba contexto explícito.

Leia o código-fonte juntamente com a sua explicação. Um resumo em linguagem simples por cima do código descreve o propósito visível, as responsabilidades e as relações; o modelo, a hora de geração e a atualidade ajudam a avaliar se ainda se aplica. Gere de novo as explicações desatualizadas quando o código-fonte muda. Os resumos e as explicações de alterações partilham um limite mensal definido em **Definições ▸ Código**.

## Seguir o trabalho registado

A história de construção por baixo do código lista todas as specs e jobs que construíram o ficheiro; **Explicar esta alteração** escreve uma explicação curta de uma alteração. A proveniência também funciona no sentido inverso: o detalhe de uma spec lista os ficheiros em que tocou. Um diff registado descreve as evidências desse job, não necessariamente todas as alterações alguma vez feitas ao ficheiro. Não haver histórico é diferente de um erro de carregamento.

Código-fonte truncado ou evidências em falta limitam a explicação. Verifique o código real e os ficheiros relacionados antes de aceitar uma relação inferida. Use os [detalhes da execução](/docs/pipeline-the-job-detail-view) para o contexto mais amplo da implementação e da verificação.
