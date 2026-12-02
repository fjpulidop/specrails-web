<!-- guide-revision: mission-first-v1 -->

# Adicionar um projeto e os seus repositórios

Um projeto é um produto lógico com um backlog partilhado. Pode conter um repositório, vários repositórios ou pastas adicionais usadas como contexto.

## Criar o projeto

Abra **Adicionar projeto**, escolha a pasta principal e dê ao projeto um nome reconhecível. Adicione as outras pastas que pertencem ao produto e conclua as verificações de pré-requisitos. O Desktop prepara o projeto com o seu motor integrado, o Specrails Core; não tem de executar nenhum comando de instalação. Um projeto novo funciona de imediato. Preparar agentes adaptados ao seu código é opcional.

Para um projeto existente, use **Definições do projeto → Geral → Repositórios e pastas**. Os nomes dos repositórios ajudam a distinguir caminhos como `frontend/src/index.ts` e `api/src/index.ts`; IDs de pertença estáveis mantêm os contextos separados.

## Escolher o âmbito da implementação

Uma spec sem seleção explícita tem como alvo o repositório principal. Selecione todos os repositórios de que uma alteração precisa antes de a lançar. Ler outra pasta não lhe dá âmbito de implementação. As pastas secundárias sem Git dão contexto, mas não podem ser alvos de implementação isolados adicionais.

O projeto é dono do seu backlog e das suas integrações. Adicionar uma pasta já usada noutro projeto não importa os tickets desse projeto nem a sua ligação ao Jira.

## Vários projetos sobre um repositório

Pode adicionar a um projeto novo um repositório que outro projeto já usa. Os projetos são independentes: cada um tem as suas próprias specs, execuções, definições e espaço de trabalho do Specrails. Só o checkout do código é partilhado. Remover um projeto deixa os outros intactos.

A seguir: [trabalho com vários repositórios](/docs/getting-started-multiple-repositories) e [a sua primeira missão](/docs/missions-first-mission).
