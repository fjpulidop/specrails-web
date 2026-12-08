<!-- guide-revision: mission-first-v1 -->

# Conheça o Specrails

O Specrails é um espaço de trabalho local que transforma uma ideia de software numa spec precisa, numa implementação coordenada e numa entrega que pode rever. Comece por uma conversa numa missão; use o Quadro quando quiser organizar o backlog e as faixas de execução.

## O primeiro percurso

1. Instale a aplicação e inicie sessão num fornecedor de IA.
2. Experimente o [projeto de exemplo](/docs/getting-started-try-the-sample-project) ou adicione o seu próprio projeto e os seus repositórios.
3. Abra uma missão e descreva o problema. O agente acorda consigo um [intent](/docs/missions-intent-mode) antes de escrever uma spec.
4. Explore a alteração com o agente, ou delegue a spec num rail e acompanhe as suas evidências.
5. Reveja cada repositório afetado antes de aceitar a sua entrega.

Uma missão pode explorar, inspecionar ficheiros, operar o navegador e supervisionar processos, além de implementar. Uma spec regista o que tem de mudar; um loop define como o trabalho avança. São decisões separadas.

## O que corre onde

O Specrails é uma única aplicação. O Desktop inclui o seu motor, o **Specrails Core**: quando adiciona um projeto, o Desktop usa o Core para preparar os ficheiros de fluxo de trabalho de que o seu fornecedor precisa, e o loop integrado Implement recorre ao Core para planear, desenvolver, verificar e rever a alteração antes de devolver o resultado ao Desktop. O Desktop trata de tudo o resto: missões, Quadro, worktrees, commits, pull requests e histórico.

O Desktop e o Core trabalham através de uma CLI de programação que instala e em que inicia sessão (Claude Code, Codex CLI, Gemini CLI ou Kimi Code), ou de um motor local compatível com OpenAI que ligue. Ter o histórico do projeto local não significa que as chamadas aos modelos fiquem na sua máquina: as chamadas aos fornecedores e as integrações configuradas podem enviar contexto e gerar custos.

## O Core vem integrado no Desktop

O Core não é um produto à parte. Não o instala, não o executa num terminal nem o adiciona aos seus repositórios. O Desktop inclui uma versão testada; em **Definições do Desktop → Atualizações → Specrails Core** vê a versão em uso e aplica as atualizações do Core a todos os projetos. Veja as [atualizações](/docs/settings-updates).

Este guia descreve o fluxo de trabalho atual do produto. Verifique a versão instalada e as [notas de versão](https://github.com/fjpulidop/specrails-desktop/releases) se faltar um controlo.

Continue com a [instalação](/docs/getting-started-installing-and-first-run) ou a [primeira missão](/docs/missions-first-mission).
