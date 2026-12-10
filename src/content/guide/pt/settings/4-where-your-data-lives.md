<!-- guide-revision: mission-first-v1 -->

# Saber o que guardar em cópia de segurança

Os seus repositórios e os registos locais do Specrails são partes diferentes do espaço de trabalho. Faça cópia de segurança de ambos quando proteger ou mover o seu trabalho.

## Manter as duas camadas

Os ficheiros de código-fonte ficam nas pastas que registou. As specs, os artefactos de runtime, os worktrees e o histórico do projeto podem ter localizações geridas distintas. A pasta de dados do Specrails por omissão é `~/.specrails`; uma configuração de ambiente explícita pode alterá-la. **Definições ▸ Sobre** mostra a localização exata da base de dados. O Specrails não reescreve o `.gitignore` do seu repositório nem espalha nele os seus próprios ficheiros; a exceção deliberada são as suas specs OpenSpec, que ficam no repositório em `openspec/` para serem versionadas e revistas com o código.

Um projeto lógico com vários repositórios mantém um único backlog e uma única identidade de integração, conservando as associações de repositórios separadas. Acrescentar uma pasta não importa o histórico de outro projeto.

## Recuperar espaço em disco dos worktrees conservados

Cada execução de rail trabalha no seu próprio worktree Git. Quando uma execução termina, o Specrails só remove esse worktree se conseguir provar que nada se perderia; caso contrário, conserva-o. **Definições ▸ Armazenamento** lista os worktrees conservados de todos os projetos, com o tamanho, o tempo de inatividade e o que se perderia ao removê-los. Selecione os que estão marcados como não tendo nada a perder e escolha **Remover**; os branches são mantidos, a menos que peça também para apagar os que não contêm nada de novo. Os worktrees com alterações por confirmar ou com ficheiros que só existem ali não podem ser selecionados.

Os ficheiros que o Specrails acrescenta ao worktree de uma execução nunca entram no pull request. Se um deles tiver sido alterado durante a execução, é posto de lado em vez de apagado, e **Ficheiros guardados fora de um PR**, no mesmo painel, lista essas pastas para que as possa inspecionar ou apagar.

## Mover ou remover de forma deliberada

Antes de mover um repositório ou apagar um projeto, inspecione as execuções pendentes, as referências de entrega e o histórico de processos guardado. Remover uma associação não deve apagar em silêncio as suas pastas de código-fonte, mas apagar registos da aplicação pode remover o respetivo histórico.

Pare os processos relevantes da aplicação antes de restaurar manualmente uma cópia de segurança da base de dados. Guarde a cópia de segurança original até ter verificado os projetos e os caminhos restaurados. Não resolva um erro de arranque apagando o diretório de dados sem compreender que registos contém.
