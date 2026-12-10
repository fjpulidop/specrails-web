<!-- guide-revision: mission-first-v1 -->

# Orientar-se no espaço de trabalho

O modo Missão é o ponto de partida para falar com o agente e acompanhar o trabalho. O modo Quadro dá ao mesmo backlog do projeto uma vista de organização.

## Começar pela missão

Selecione o projeto, abra uma missão e use o compositor para descrever um resultado. Os controlos de fornecedor, modelo e permissões aplicam-se às operações do agente; escolha as definições adequadas à tarefa. Use referências para identificar com precisão uma spec, um ficheiro ou um repositório.

O espaço de trabalho reúne conversa, cartões de entrega, ficheiros, Git, navegador e terminal. Abra apenas os painéis de que precisa: ler código não exige um editor, e inspecionar um processo não exige outra sessão de terminal.

## Usar o Quadro para organizar o trabalho

O Quadro agrupa as specs por estado e prioridade. Os rails permitem escolher um loop e inspecionar os passos de uma implementação. Mude de vista para planear várias specs ou distribuir trabalho independente por rails; voltar à missão mantém a conversa como o sítio onde dirige o trabalho.

Na aplicação nativa, as [janelas de missão separadas](/docs/missions-mission-windows) permitem manter visíveis tarefas independentes. O agente continua no backend local partilhado. As Definições, um job aberto a partir de uma missão, e os Loops e os Plugins no modo Missão também abrem em janelas próprias; na versão para navegador abrem como painéis.

## Ler a barra de estado

A barra fina na parte inferior fica vazia enquanto não houver nada a dizer:

- **Ligação** mostra **A religar…** ou **Sem ligação** apenas quando a aplicação perde o seu servidor local.
- **Atualizar** aparece quando há uma nova versão pronta e a aplicação esteve inativa durante um momento. Veja as [atualizações](/docs/settings-updates).
- **Uso do plano** mostra o fornecedor mais próximo do limite da subscrição: neutro abaixo de 80 %, âmbar a partir de 80 %, vermelho a partir de 90 %, e a hora de reposição quando o fornecedor recusa pedidos. Passe o cursor ou clique para ver as janelas de todos os fornecedores. O consumo inclui atividade fora do Specrails; valores indisponíveis não são zero.
- **Recursos da app** aparece enquanto há trabalho a correr: CPU, memória e processos por origem, as portas que a execução de cada rail usa e a capacidade de resposta. Na aplicação nativa, **Manter o computador ativo** também está aqui; enquanto estiver ligado, um ícone de chávena indica-o.
- O **botão do terminal** abre o [terminal do projeto](/docs/insights-the-integrated-terminal) (**Cmd+J** / **Ctrl+J**).

## Organizar conversas e encontrar coisas

Use a **Vista dividida** para comparar missões diferentes; uma conversa já visível não oferece uma ação de divisão redundante. A barra lateral reúne os seus projetos e missões, com **Docs**, **Análises**, **Companion** e **Definições** na fila inferior.

**Cmd/Ctrl+K** abre a paleta de comandos, a caixa **Pendências** reúne o que está à sua espera e o **Quadro ao vivo** mostra todas as execuções de todos os projetos. Veja [pesquisa, pendências e quadro ao vivo](/docs/getting-started-search-inbox-and-live-board). Prima **?** para ver a lista de atalhos, que também pesquisa este guia.
