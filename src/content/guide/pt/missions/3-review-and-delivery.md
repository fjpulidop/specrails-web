<!-- guide-revision: mission-first-v1 -->

# Reveja e entregue a alteração

Uma implementação produz evidências e uma decisão de entrega. Reveja o diff real e a verificação de cada repositório afetado antes de passar o trabalho para o seu checkout habitual ou para um pull request.

## Compreender as ações

Uma execução terminada pergunta uma coisa: o que fazer com o seu resultado. O cartão mostra um botão principal para o passo seguinte (criar a PR, publicá-la ou verificá-la) e **Rever**, que abre o pacote de revisão. O resto fica em **Mais ações**.

| Ação | O que verificar |
| --- | --- |
| **Criar PR** / **Publicar** | Repositório de destino, branch base, diff e autenticação GitHub disponível |
| **Integrar localmente** | O branch de integração neste computador; não precisa do GitHub e confirma primeiro |
| **Mudar para o branch** | O branch de revisão verificado passa para a pasta local desse repositório |
| **Descartar** | O resultado e o seu branch são descartados depois de confirmar |
| **Pedir alterações** | O âmbito congelado original e a entrega anterior continuam a ser a referência |

O Specrails abre as PR como rascunho e nunca as integra: o merge é feito no GitHub, por si ou pelos seus revisores. Mudar para o branch não é o mesmo que aceitar a spec partilhada. Um worktree é um checkout Git isolado, não um espaço alojado no GitHub. As ações de entrega mantêm o repositório e a revisão para que foram preparadas.

**Integrar localmente** não precisa de um checkout limpo. As alterações por confirmar que não tocam nos ficheiros entregues ficam onde estão; as que se sobrepõem são guardadas num Git stash com nome e restauradas depois. Se restaurá-las gerar conflito, a integração fica como está, o stash é mantido e o cartão oferece **Restaurar as minhas alterações**. Com **Fazer push depois de integrar localmente** ativado para o repositório, o branch de integração também é enviado para `origin`, nunca de forma forçada.

## Ler o pacote de revisão

O pacote tem duas vistas. **Resumo** contém o veredicto, as evidências e os botões de decisão; abre com **O que ver**, o resumo curto do revisor com os pontos mais arriscados, os caminhos de código que nenhum teste exercita e as verificações que só uma pessoa pode fazer. **Alterações** lista cada ficheiro alterado com as contagens `+`/`−` e mostra o seu diff em modo **Unificado** ou **Dividido**, com as notas do revisor por baixo das linhas a que se referem. Selecione linhas e escolha **Pedir uma alteração ao agente** para guardar feedback de revisão na spec para a sua próxima execução; **Abrir no editor** abre o ficheiro no editor escolhido em **Definições ▸ Código**.

**Vale a pena ver antes de aceitar** lista os pontos de atenção. As instalações de dependências que falharam aparecem primeiro, por exemplo um registry privado que responde 401, porque as verificações que delas precisam não correram. As contagens de ficheiros de teste cobrem todos os repositórios da alteração. Se a execução [deixou a verificação à CI](/docs/missions-intent-mode), o pacote indica que a alteração não foi verificada localmente: verifique a CI da PR antes de integrar.

Cada entrega é também comparada com o seu branch base tal como está agora, em memória e sem tocar no seu checkout: pode indicar **Conflita com main**, que colide com a entrega de outro rail ou que a base avançou desde que o branch foi criado. Isto requer Git 2.38 ou posterior.

## Manter o pull request a verde

Depois de criar uma PR a partir de uma missão, a conversa oferece **Acompanhar e corrigir o CI do PR #N**. Nunca começa sozinho. Escolha **Iniciar** e o loop integrado **Corrigir CI da PR** espera pelos checks, corrige os que falham, resolve conflitos com o branch base integrando-o, verifica localmente e faz push para a mesma PR até os checks passarem. Nunca faz push forçado, nunca enfraquece um check, nunca integra nem fecha a PR; se não conseguir terminar, para e diz porquê. Pode iniciá-lo mais tarde com **Corrigir CI / conflitos** no cartão da PR.

## Resolver uma entrega bloqueada

Leia a explicação do conflito ou do estado desatualizado indicado. Preserve as alterações locais, resolva o problema concreto e repita a ação pendente. Não apague um worktree só para fazer desaparecer o cartão: pode conter o trabalho a rever.

Numa spec com vários repositórios, todos os repositórios exigidos têm de ser aceites, incluindo as entregas explicitamente sem alterações. Os repositórios aceites continuam registados se outra integração falhar. Inspecione o resultado final em vez de assumir que os testes de base ou um resumo do modelo provam que a funcionalidade foi implementada.

Num Intent com vários repositórios, integre pela ordem de lançamento registada. Integrar ou publicar um repositório antes daqueles de que depende é recusado com **Integre primeiro os pull requests de que depende**; pode mesmo assim forçá-lo depois de confirmar, com **Avançar mesmo assim**.
