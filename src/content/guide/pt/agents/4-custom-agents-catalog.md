<!-- guide-revision: mission-first-v1 -->

# Acrescentar agentes personalizados focados

Os agentes personalizados empacotam um papel ou um conjunto de instruções reutilizável. Dê-lhes uma responsabilidade estreita e um resultado claro, em vez de duplicarem todo o processo de implementação.

## Definir o papel

Descreva as entradas que pode inspecionar, o trabalho que deve realizar e as evidências que tem de devolver. Separe os factos do projeto das instruções e mantenha as referências associadas ao repositório correto.

**Agentes ▸ Catálogo** lista os papéis de base definidos pelo Core e os seus agentes personalizados, com nomes `custom-*`. Os agentes personalizados são ficheiros do seu repositório (`.claude/agents/custom-*.md`), por isso fazer commit de um partilha-o com a sua equipa; o seu modelo configura-se por projeto nos perfis. Use o catálogo suportado e a configuração do fornecedor. A disponibilidade e a forma de invocação diferem entre fornecedores; um ficheiro Markdown, por si só, não prova que um papel foi instalado ou chamado.

## Testar uma passagem útil

Experimente o papel numa tarefa delimitada e inspecione o resultado. Por exemplo, um revisor de contratos pode comparar uma alteração de API com a forma como o cliente a usa e devolver incompatibilidades concretas. Não deve dar uma spec inteira por concluída apenas com base num resumo.

Use [loops personalizados](/docs/pipeline-the-loop-builder) para ligar o papel a verificações deterministas e a condições de continuação explícitas.
