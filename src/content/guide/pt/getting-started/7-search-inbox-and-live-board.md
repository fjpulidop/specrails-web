<!-- guide-revision: mission-first-v1 -->

# Pesquisa, pendências e o quadro ao vivo

Há três sítios que o ajudam a acompanhar vários projetos ao mesmo tempo: a paleta de comandos encontra coisas e executa ações, a caixa **Pendências** lista o que está à sua espera e o quadro ao vivo mostra todas as execuções numa só vista.

## Pesquisar e agir com ⌘K

Prima **Cmd+K** (**Ctrl+K** no Windows e no Linux). Com a caixa vazia, **Retomar** lista as missões e os jobs mais recentes; **Cmd/Ctrl+1** a **6** abre um diretamente. Escreva para pesquisar missões, projetos, specs e jobs recentes, ou comece com um prefixo para pesquisar uma única origem:

| Prefixo | Pesquisa |
| --- | --- |
| `#` | Specs do projeto aberto; `#12` encontra a spec 12 |
| `@` | Missões, pelo título e pelo conteúdo da conversa |
| `/` | Definições do Desktop e do projeto, abertas no bloco certo |
| `f:` | Ficheiros do projeto aberto |
| `log:` | Um índice compacto dos logs dos jobs: comandos, nomes de loops, fases e diagnósticos de falhas |
| `?` | Páginas e títulos deste guia |
| `>` | Ações: nova spec, lançar ou mover uma spec, abrir a sua revisão, passar a um rail ou pausar um Intent, mudar de tema ou de modo, executar um loop, desfazer e mais |

A correspondência ignora maiúsculas e acentos. As ações só aparecem onde funcionam, e cada uma mostra o seu atalho de teclado.

## Responder às pendências

O botão **Pendências** na barra de título (**Cmd+Shift+I**, **Ctrl+Alt+I** no Windows e no Linux) abre a lista do que precisa de si: revisões prontas a decidir, perguntas a que um agente aguarda resposta, execuções falhadas ou bloqueadas, execuções em pausa num limite de gasto, atualizações do Jira que não sincronizaram, marcos em pausa e cartões de missão à espera da sua decisão, agrupados por projeto.

Cada linha tem um botão principal, como **Abrir revisão**, **Responder**, **Retomar**, **Tentar novamente** ou **Aumentar limite**. **Mais ações** oferece **Adiar 1 hora**, **Adiar até amanhã**, **Concluído**, **Marcar como lido** ou **Marcar como não lido**, e silenciar o projeto. Um item adiado ou concluído volta por si só se o seu estado mudar.

## Acompanhar todas as execuções no quadro ao vivo

Abra o **Quadro ao vivo** a partir da barra de título ou com **Cmd+Shift+B** (**Ctrl+Shift+B**). **Por estado** mostra **Pendências** (os mesmos itens e a mesma contagem que a caixa de pendências), **Em curso** e **Concluído hoje**; **Por missão** agrupa as execuções sob a missão que as lançou. Cada cartão mostra o estado da execução, o passo, o motor, o tempo decorrido, o custo quando é conhecido e a mesma ação principal que as pendências. Filtre por projeto, tipo ou motor. Na aplicação nativa, o quadro abre numa janela própria, para o poder manter num segundo ecrã.

## Escolher as notificações

O Specrails notifica-o quando algo precisa de si: uma pergunta ou resposta de missão, uma revisão pronta, uma execução falhada, bloqueada ou parada, um limite de gasto ou um job terminado. Fora da aplicação recebe uma notificação do sistema; noutro sítio da aplicação, um pequeno aviso; se já estiver a olhar para isso, nada. Escolha categorias, um som, o distintivo na Dock ou silencie um projeto em **Definições ▸ Notificações**.
