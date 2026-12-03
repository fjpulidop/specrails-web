<!-- guide-revision: mission-first-v1 -->

# Saber o que guardar em cópia de segurança

Os seus repositórios e os registos locais do Specrails são partes diferentes do espaço de trabalho. Faça cópia de segurança de ambos quando proteger ou mover o seu trabalho.

## Manter as duas camadas

Os ficheiros de código-fonte ficam nas pastas que registou. As specs, os artefactos de runtime, os worktrees e o histórico do projeto podem ter localizações geridas distintas. A pasta de dados do Specrails por omissão é `~/.specrails`; uma configuração de ambiente explícita pode alterá-la.

Um projeto lógico com vários repositórios mantém um único backlog e uma única identidade de integração, conservando as associações de repositórios separadas. Acrescentar uma pasta não importa o histórico de outro projeto.

## Mover ou remover de forma deliberada

Antes de mover um repositório ou apagar um projeto, inspecione as execuções pendentes, as referências de entrega e o histórico de processos guardado. Remover uma associação não deve apagar em silêncio as suas pastas de código-fonte, mas apagar registos da aplicação pode remover o respetivo histórico.

Pare os processos relevantes da aplicação antes de restaurar manualmente uma cópia de segurança da base de dados. Guarde a cópia de segurança original até ter verificado os projetos e os caminhos restaurados. Não resolva um erro de arranque apagando o diretório de dados sem compreender que registos contém.
