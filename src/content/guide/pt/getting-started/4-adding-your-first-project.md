<!-- guide-revision: mission-first-v1 -->

# Adicionar um projeto e os seus repositórios

Um projeto é um produto lógico com um backlog partilhado. Pode conter um repositório, vários repositórios ou pastas adicionais usadas como contexto.

## Criar o projeto

Escolha **Adicione o seu primeiro projeto** no ecrã de boas-vindas, ou **Adicionar projeto** na barra lateral. Escolha a pasta principal (a raiz do seu repositório) e, se quiser, um nome reconhecível; sem nome, o Specrails usa o nome da pasta. Uma verificação rápida confirma primeiro as ferramentas necessárias: se faltar algo essencial, **Adicionar** fica desativado e **Mais informações** mostra como o instalar.

Não há assistente de configuração nem comandos para executar. O projeto aparece logo na barra lateral e pode abri-lo de imediato. Em segundo plano, o Desktop prepara o espaço de trabalho do projeto com o seu motor integrado, o Specrails Core: um pequeno ponto a pulsar na linha do projeto mostra esse trabalho e desaparece quando está pronto. Se a preparação falhar para um fornecedor, o projeto continua a funcionar com os outros; aparece um ponto âmbar, e clicar nele tenta de novo.

As missões, o Intent e as specs funcionam de imediato. Esta preparação não modifica o seu repositório: o Specrails guarda os seus próprios ficheiros na sua pasta de dados (veja [onde ficam os seus dados](/docs/settings-where-your-data-lives)).

Para um projeto existente, use **Definições do projeto ▸ Geral ▸ Repositórios e pastas** para adicionar as outras pastas que pertencem ao produto e escolher o branch de integração de cada repositório. Os nomes dos repositórios ajudam a distinguir caminhos como `frontend/src/index.ts` e `api/src/index.ts`; IDs de pertença estáveis mantêm os contextos separados.

## Escolher o âmbito da implementação

Uma spec sem seleção explícita tem como alvo o repositório principal. Selecione todos os repositórios de que uma alteração precisa antes de a lançar. Ler outra pasta não lhe dá âmbito de implementação. As pastas secundárias sem Git dão contexto, mas não podem ser alvos de implementação isolados adicionais.

O projeto é dono do seu backlog e das suas integrações. Adicionar uma pasta já usada noutro projeto não importa os tickets desse projeto nem a sua ligação ao Jira.

## Vários projetos sobre um repositório

Pode adicionar a um projeto novo um repositório que outro projeto já usa. Os projetos são independentes: cada um tem as suas próprias specs, execuções, definições e espaço de trabalho do Specrails. Só o checkout do código é partilhado. Remover um projeto deixa os outros intactos.

A seguir: [orientar-se no espaço de trabalho](/docs/getting-started-the-dashboard-tour), [trabalho com vários repositórios](/docs/getting-started-multiple-repositories) e [a sua primeira missão](/docs/missions-first-mission).
