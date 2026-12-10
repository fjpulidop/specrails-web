<!-- guide-revision: mission-first-v1 -->

# Dar ao agente ferramentas que conhecem o projeto

O Specrails MCP disponibiliza ferramentas estruturadas para o contexto do projeto, specs, rails, loops, entregas e observação. O agente da missão usa-as para operar a aplicação com estado registado, e assistentes externos como o Claude Code ou o Codex podem usá-las para conduzir o Specrails a partir de fora da aplicação.

## Ligar o Claude Code ou o Codex

O Specrails MCP está ativo por omissão. Abra **Definições ▸ MCP** e clique em **Ligar** ao lado do Claude Code ou do Codex, ou execute um comando num terminal:

```bash
specrails-desktop mcp connect --client claude   # ou codex
```

O Specrails adiciona-se à configuração do próprio cliente, guarda um backup do ficheiro, não grava nenhum token de acesso e verifica a ligação de imediato. Repetir não faz mal. Depois, abra uma nova sessão do Claude Code ou do Codex. **Copiar comando** mostra o comando do próprio cliente, se preferir executá-lo. Para outros assistentes, use **Copiar configuração**.

`specrails-desktop mcp status` mostra que clientes estão instalados e ligados. Se algo não funcionar, execute `specrails-desktop mcp doctor`. Verifica a app, o ficheiro do token de acesso, a ponte e o Node que a executa, a entrada de cada cliente e uma ligação real, e indica a solução para cada problema. Não altera nada. Depois de atualizar o Node, volte a clicar em **Ligar** se o assistente deixou de encontrar o Specrails.

## Decidir o que um assistente pode fazer

**Definições ▸ MCP** mantém os assistentes ligados sob quatro níveis de permissão. **Leitura** está sempre ativo; **Escrita**, **Iniciar IA** (lançar rails e execuções que custam dinheiro) e **Destrutivo** estão ativos por omissão, e pode desativar qualquer um deles. Uma chamada que precise de um nível desativado é recusada com uma mensagem que o nomeia. Estes níveis só regem os assistentes externos; o agente da missão tem os seus próprios níveis de permissão.

**Perguntar antes de gastar** (no mesmo painel) é o montante acima do qual um assistente tem de lhe perguntar antes de iniciar trabalho pago; integrações, pull requests e eliminações perguntam sempre. Com **Ferramentas MCP simplificadas** ativo (por omissão), os assistentes recebem um conjunto compacto de 15 ferramentas, como `specrails_overview`, `specrails_inbox`, `specrails_specs`, `specrails_rails`, `specrails_runs` e `specrails_wait`, com próximos passos sugeridos e respostas no seu idioma. As missões do próprio Specrails usam sempre este conjunto.

Cada decisão chega-lhe como um menu curto com a opção recomendada em primeiro lugar. Antes de qualquer ação irreversível, ou de trabalho pago acima do seu limite, o assistente mostra uma pré-visualização e pergunta; o seu sim aplica-se apenas a essa ação exata. O servidor MCP vive dentro da aplicação e só escuta na sua máquina, por isso o Specrails tem de estar em execução; fechar a janela mantém-no a correr na área de notificação.

## Só para agentes: ligar o seu cliente

Quando uma pessoa pede a um agente para se ligar, leia o [guia dedicado de ligação MCP](https://specrails.dev/for-agents/mcp.md). Cobre a ligação com um só comando, o registo manual para o Claude Code e o Codex, a verificação e a resolução de problemas. A versão web é Markdown simples e não precisa de JavaScript.

Mantenha o Specrails em execução. Nenhum token pertence à configuração do cliente. O registo, por si só, não prova a ligação: conclua `initialize`, `tools/list` e uma chamada só de leitura, por exemplo `specrails_overview` com `{"action":"app"}`.

## Manter as referências delimitadas

Um projeto lógico é dono do seu backlog. Os identificadores de repositório selecionam raízes de código individuais, enquanto uma spec ou execução coordenada pode nomear vários repositórios. O mesmo caminho de ficheiro em dois repositórios não é a mesma referência.

Prefira as ferramentas coordenadas de rails e loops para implementações com vários repositórios. O antigo lançamento direto de jobs continua limitado ao repositório principal e exige seleção explícita num projeto com vários repositórios; não é um atalho para alterar um repositório secundário qualquer.

## Conduzir um Intent

Um agente pode conduzir um Intent inteiro através do MCP. `intent_start` envia a sua mensagem como primeiro turno. `intent_add_repository` adiciona um repositório ao Intent e `intent_launch_order` regista a ordem entre as PR dos repositórios. `intent_hand_off` e `intent_relaunch` aceitam `options.verifyInCi` para deixar a verificação à CI quando uma verificação não pode correr aqui. A pré-visualização da passagem a um rail nomeia os repositórios que não têm verificação.

## Inspecionar o resultado da ferramenta

Ter uma ferramenta disponível não prova que uma ação teve êxito. Leia os erros estruturados e os identificadores devolvidos. Use o inventário atual do projeto em vez de adivinhar um ID, um caminho ou uma capacidade de loop a partir de uma conversa antiga.

A ligação da missão ativa pode entregar [mensagens de orientação](/docs/missions-steering-and-receipts) promovidas explicitamente em limites seguros entre ferramentas quando a entrega nativa não está disponível. Isso não interrompe uma operação já em curso.
