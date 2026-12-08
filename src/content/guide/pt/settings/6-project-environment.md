<!-- guide-revision: mission-first-v1 -->

# Dar às execuções o ambiente de que precisam

Alguns projetos precisam de credenciais ou de ficheiros locais em tempo de execução, por exemplo um token para um registry privado de pacotes. Os rails e os loops correm em worktrees isolados, por isso dê-lhes explicitamente o que precisam em vez de fazer commit de segredos.

## Indicar os nomes das variáveis

Em **Definições do projeto ▸ Ambiente**, adicione os **nomes** das variáveis de ambiente de que as suas execuções precisam. O Specrails guarda apenas os nomes, nunca os valores. Quando uma execução começa, lê cada nome do ambiente com que a aplicação foi iniciada; uma aplicação aberta a partir da Dock ou do Finder não inclui as variáveis exportadas no perfil da sua shell, por isso o Specrails também lê os nomes em falta a partir da sua shell de login. Mantenha o valor real no perfil da shell, não no repositório.

Cada nome mostra o seu estado:

| Estado | O que fazer |
| --- | --- |
| **Herdada** | Nada: a aplicação foi iniciada com ela |
| **Do login shell** | Nada: o Specrails leu-a a partir da sua shell de login |
| **Não definida** | Acrescente um `export` para ela ao perfil da sua shell |
| A shell excedeu o tempo ou a verificação falhou | Torne o perfil mais rápido ou corrija-o, ou inicie o Specrails a partir de um terminal |

Depois de corrigir o perfil, escolha **Verificar novamente**; não é preciso reiniciar. Uma execução que começa com um nome por resolver começa na mesma, e o seu log nomeia a variável uma vez. Os valores nunca são mostrados na aplicação, nos logs nem nas ferramentas MCP. No Windows, o Specrails usa apenas o ambiente com que foi iniciado.

## Copiar ficheiros .env para as execuções

**Copiar os ficheiros .env deste projeto para as execuções** (desativado por omissão) copia os ficheiros `.env` ignorados de cada repositório para o worktree de cada execução, para que os testes que precisam deles possam correr. Os agentes nessas execuções podem ler os ficheiros; nunca entram num commit nem aparecem nas revisões.

## Respeitar as regras que o projeto já tem

**Definições do projeto ▸ Regras** lista as verificações que o seu projeto já executa (lint, verificação de tipos, testes, CI) e as regras escritas em ficheiros como `CLAUDE.md` ou `AGENTS.md`, organizadas em regras aplicadas, automatizáveis (**Criar spec** transforma uma numa spec) e só humanas, que aparecem em todas as páginas de revisão. **Comandos de verificação** define os comandos que uma execução tem de passar. Ambas precisam de um Specrails Core que as suporte; até lá, a definição indica que deve atualizar o Core.
