<!-- guide-revision: mission-first-v1 -->

# Reveja e aceite a entrega

Uma implementação produz alterações e evidências para rever. Testes de base bem-sucedidos não provam que a funcionalidade pedida foi implementada.

## Escolha a ação

Integrar localmente aplica o trabalho ao ramo de integração verificado. Checkout move o ramo de trabalho para a pasta local do repositório; isso não aceita a spec. Antes de uma PR, verifique repositório, ramo de destino e diff. O Specrails abre as PR como rascunho e nunca as funde: o merge é feito no GitHub, por si ou pelos seus revisores. Um worktree é um checkout Git isolado, não um espaço alojado no GitHub.

## Leia o pacote de revisão

O pacote de revisão lista os pontos de atenção antes de decidir. As instalações de dependências que falharam aparecem primeiro, por exemplo um registry privado que responde 401, porque as verificações que delas precisam não correram. As contagens de ficheiros de teste cobrem todos os repositórios da alteração. Se a execução [deixou a verificação à CI](/docs/missions-intent-mode), o pacote indica que a alteração não foi verificada localmente: verifique a CI da PR antes de integrar.

## Preserve os resultados parciais

Com vários repositórios, reveja cada entrega, incluindo os resultados explicitamente sem alterações. A integração não é uma transação atómica entre repositórios: as entregas aceites continuam registadas se outra ação falhar.

Perante conflitos ou uma base alterada, preserve as alterações locais, leia o erro e repita apenas a ação pendente. Não apague um worktree só para esconder um cartão. Uma revisão mantém o âmbito congelado e o contexto da entrega anterior.

Num Intent com vários repositórios, integre pela ordem de lançamento registada. Integrar ou publicar um repositório antes daqueles de que depende é recusado; pode forçá-lo depois de confirmar.
