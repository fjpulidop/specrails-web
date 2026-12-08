<!-- guide-revision: mission-first-v1 -->

# Instalar e ligar o seu fornecedor

Instale o Specrails, verifique os pré-requisitos e inicie sessão no fornecedor que pretende usar antes de pedir a um agente que trabalhe.

## Escolher a aplicação

Descarregue um instalador para a sua máquina a partir da [página de transferências](/download), que lista os instaladores publicados nos [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). As compilações nativas destinam-se a macOS em Apple Silicon (`.dmg`) e a Windows em x64 ou ARM64 (`.exe`). A aplicação nativa inclui o Node.js, o npm e o Git de que precisa, por isso uma máquina acabada de instalar normalmente não precisa de mais nada do lado do Specrails.

A distribuição npm serve o Specrails num navegador e precisa de Node.js 20.19+, Git e a CLI de um fornecedor autenticada:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Abra `http://127.0.0.1:4200`. Isto não instala a aplicação nativa nem ativa as janelas de missão nativas separadas. Evite executar as duas distribuições na mesma porta.

Em qualquer dos casos, o Desktop é o único software Specrails que instala. A aplicação nativa inclui o Specrails Core, o seu motor; a distribuição npm descarrega ela própria a versão do Core correspondente quando prepara um projeto.

## Concluir a configuração

Instale e inicie sessão em pelo menos um fornecedor suportado com a sua própria CLI: Claude Code, Codex CLI, Gemini CLI ou Kimi Code. Em alternativa, pode ligar um [motor local](/docs/integrations-ai-providers). O Specrails deteta as CLIs instaladas; se faltar uma ferramenta necessária, **Mais informações** mostra os comandos de instalação para o seu sistema operativo, e pode voltar a verificar sem reiniciar.

Não há nenhuma conta para criar. O primeiro arranque mostra um ecrã de boas-vindas com **Adicione o seu primeiro projeto** e **Experimente num projeto de exemplo**. O Desktop usa então o Core para preparar os ficheiros de fluxo de trabalho do seu projeto: não há nenhum pacote Core separado para instalar nem comando para executar, e o Core não inclui uma subscrição de modelos.

Se a configuração indicar um runtime em falta ou uma atualização pendente, resolva esse estado no Desktop antes de lançar implementações. **Definições ▸ Atualizações ▸ Specrails Core** mostra a versão do Core em uso e oferece **Concluir atualização** depois de uma atualização interrompida; não tente instalar o Core à mão. Guarde o erro indicado: uma vista vazia não prova que os seus projetos foram apagados.

A seguir: [experimente o projeto de exemplo](/docs/getting-started-try-the-sample-project) ou [adicione o seu projeto](/docs/getting-started-adding-your-first-project).
