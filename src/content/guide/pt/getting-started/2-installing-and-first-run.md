<!-- guide-revision: mission-first-v1 -->

# Instalar e ligar o seu fornecedor

Instale o Specrails, verifique os pré-requisitos e inicie sessão no fornecedor que pretende usar antes de pedir a um agente que trabalhe.

## Escolher a aplicação

Descarregue um instalador para a sua máquina a partir da [página de transferências](/download), que lista os instaladores publicados nos [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Verifique os artefactos e os requisitos dessa versão: as compilações nativas destinam-se a macOS Apple Silicon e a Windows x64/ARM64. A existência de um instalador não garante que todas as funcionalidades da plataforma se comportem de forma idêntica.

A distribuição npm serve o Specrails num navegador e precisa de Node.js 20.19+, Git e a CLI de um fornecedor autenticada:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Abra `http://127.0.0.1:4200`. Isto não instala a aplicação nativa nem ativa as janelas de missão nativas separadas. Evite executar as duas distribuições na mesma porta.

Em qualquer dos casos, o Desktop é o único software Specrails que instala. A aplicação nativa inclui o Specrails Core, o seu motor; a distribuição npm descarrega ela própria a versão do Core correspondente quando prepara um projeto.

## Concluir a configuração

Instale e autentique pelo menos um fornecedor suportado com a sua própria CLI. No Specrails, verifique a disponibilidade do fornecedor e adicione o seu projeto. O Desktop usa então o Core para preparar os ficheiros de fluxo de trabalho no seu repositório: não há nenhum pacote Core separado para instalar nem comando para executar, e o Core não inclui uma subscrição de modelos.

Se a configuração indicar um runtime em falta ou uma atualização pendente, resolva esse estado no Desktop antes de lançar implementações. **Definições → Atualizações → Specrails Core** mostra a versão do Core em uso e oferece **Concluir atualização** depois de uma atualização interrompida; não tente instalar o Core à mão. Guarde o erro indicado: uma vista vazia não prova que os seus projetos foram apagados.

A seguir: [adicione o seu projeto](/docs/getting-started-adding-your-first-project).
