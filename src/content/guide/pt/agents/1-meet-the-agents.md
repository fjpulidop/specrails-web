<!-- guide-revision: mission-first-v1 -->

# Subagentes {#sub-agents}

Alguns fornecedores dividem uma tarefa por subagentes que trabalham em paralelo. Estão ativos por predefinição, e cada um aumenta o custo. Desative-os em **Definições do projeto ▸ Subagentes**, ou escolha aí, em **Executar subagentes com**, outro fornecedor e modelo para eles.

O Desktop deteta os CLI instalados, como Claude Code e Codex. As opções variam consoante a tarefa. Para os subagentes, usa o fornecedor da missão ou escolhe Claude ou Codex nas definições do projeto. A lista mostra os fornecedores detetados e mantém a seleção guardada.

## Ver o que uma missão consome

**Consumo**, ao lado da caixa de mensagem, mostra os tokens e o custo da missão, por agente: o agente principal e os seus subagentes. Avisa-o quando a conversa ocupa a maior parte da janela do agente. Quando estiver quase cheia, `/compact` (ou **Recomeçar com um resumo**) inicia uma nova sessão que só conhece um resumo da missão. O seu histórico mantém-se.

## Conectores

As missões podem usar os conectores e os servidores MCP que configurou no Claude ou no Codex. Começam ativos, e alguns acrescentam milhares de tokens a cada pedido. **Definições ▸ Fornecedores de IA ▸ Conectores nas missões** lista-os: desative os que não precisa. **Medir tamanhos** estima quanto acrescenta cada um.

[Trabalhar com várias missões](4-custom-agents-catalog.md)
