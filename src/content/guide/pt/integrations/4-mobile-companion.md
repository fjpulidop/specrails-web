<!-- guide-revision: desktop-4 -->

# O companion móvel {#mobile-companion}

Acompanhe missões no telemóvel com o Companion.

A PWA 1.0.1+5 e o Desktop 4.0.0 têm comandos diferentes. Use apenas os permitidos pelas duas versões e pelas suas permissões. Guarde Specs, gira cadeias, retome o trabalho e faça a integração no Desktop. Após voltar a ligar, confirme a receção antes de reenviar.

## Antes de começar

- **Use o Specrails Desktop mais recente.** A app precisa de um Desktop recente. Com um mais antigo, mostra **Atualiza o Specrails Desktop**: atualize o Desktop (**Definições ▸ Atualizações**) e volte a verificar.
- **Abra a app.** No telemóvel, vá a [Companion](https://specrails.dev/companion-app/) e adicione-a ao ecrã principal.
- **Só quer espreitar?** Abra a demo. Tem dados de exemplo e todos os ecrãs, mas as ações apenas respondem que a demo é só para ver.

## Emparelhar o telemóvel

O emparelhamento usa dois códigos QR, por isso não escreve nada:

1. No Desktop, escolha **Companion** na barra de título (abre **Definições ▸ Móvel**). **Ligue** o acesso móvel e escolha **Emparelhar companion web**. Aparece um código QR.
2. Na app do telemóvel, escolha **Ligar ao Desktop** e leia-o. O telemóvel mostra então um código QR próprio.
3. No Desktop, prima **Ler código do telemóvel** e aponte o telemóvel à câmara do computador. O Desktop mostra **✓ Emparelhado**.

Use os dois códigos QR. Emparelhe manualmente apenas se ambos os dispositivos oferecerem o mesmo procedimento.

Pode emparelhar um telemóvel com vários Desktops, como um Mac do trabalho e outro de casa. **Definições ▸ Desktops emparelhados**, na app, lista-os, e o título do Início alterna entre eles.

## Orientar-se na app

- **O menu.** Toque no botão redondo no canto superior esquerdo ou deslize para a direita no primeiro ecrã. Tem **Precisa de si**, os seus **Projetos**, as missões **Recentes** e **Ver tudo**. Em baixo estão **Definições**, **Procurar** e **Nova missão**.
- **Procurar.** **Procurar**, no menu, encontra missões (títulos e mensagens), Specs, ficheiros e projetos, agrupados por tipo.
- **Para trás e para a frente.** Deslize para a direita para voltar e para a esquerda para avançar, como num browser. O ecrã para onde vai aparece por baixo enquanto desliza.
- **Início.** **Em que vamos trabalhar?** Escolha um projeto e, por baixo, um modelo, descreva a missão e envie. Por cima, o cartão **Precisa de si** lista o que está à sua espera.

## O que pode fazer a partir do telemóvel

### Missões

Numa missão pode:

- enviar uma mensagem enquanto ele trabalha: fica em **Em fila para o próximo turno**, onde a pode editar, **Orientar agora** ou remover.
- anexar uma foto ou um ficheiro com **+**. Os anexos não funcionam com motores locais.

Por baixo de cada resposta do agente tem **Copiar** e **Ramificar a partir daqui**. Uma ramificação é uma missão nova com a conversa até esse ponto. O menu **…** da missão tem **Ramificar numa nova missão**, **Renomear**, **Adicionar às favoritas**, **Arquivar** e **Mover para o lixo** (com **Anular**). As favoritas são as mesmas que o Desktop mostra.

### Precisa de si

**Precisa de si** agrupa por projeto tudo o que está à sua espera, como as [Pendências](../getting-started/7-the-inbox.md) do Desktop. Pode adiar uma linha ou marcá-la como feita; o Desktop vê o mesmo.

Ver um pedido na caixa de entrada não dá autorização para o resolver. As missões e as decisões no telemóvel exigem acesso a todos os projetos.

### Opções do projeto

O menu **…** de um projeto abre as definições do projeto, **Código** (os ficheiros do projeto) e **Lixo**. O **Lixo** guarda as missões e Specs eliminadas; **Restaurar** recupera uma. Apagar de vez faz-se no Desktop.

As **Análises** mostram o gasto em IA, a sua tendência e os tokens, para 7, 30 ou 90 dias e por fornecedor.

### Tablets

Num ecrã largo, as missões mostram a lista ao lado da conversa, e duas missões lado a lado. Com um teclado, **⌘↵** envia, **Esc** volta atrás e **⌘1–3** muda de secção.

### Claro ou escuro

**Definições ▸ Aparência ▸ Tema**, na app, tem **Sistema**, **Claro** e **Escuro**.

## Permissões

O telemóvel segue as mesmas regras que o [servidor MCP](5-mcp-server.md) do Desktop. **Definições ▸ MCP**, no Desktop, decide o que pode fazer: fazer alterações, gastar dinheiro em trabalho de IA ou dar passos que não se podem desfazer. Uma ação desativada diz-o no telemóvel.

Um passo que gasta dinheiro mostra primeiro o custo. Um passo que não se pode desfazer mostra exatamente o que vai fazer e espera pelo seu **Sim**.

Em **Definições ▸ Móvel**, no Desktop, pode limitar um dispositivo emparelhado a alguns projetos. Esse dispositivo mantém as Specs, os rails e o que precisa de si desses projetos. As missões precisam de acesso a todos os projetos.

## Longe do seu Wi-Fi

O telemóvel fala diretamente com o seu computador, por uma ligação cifrada. As suas missões, Specs e código nunca passam por um servidor nosso.

Só a religação usa um: quando a app volta a abrir, o telemóvel e o Desktop encontram-se através de uma pequena caixa de correio em specrails.dev. Transporta os dados da ligação (endereços de rede e identificadores dos dispositivos), que expiram ao fim de 60 segundos, e nada sobre os seus projetos.

Na mesma rede Wi-Fi, funciona sem mais. Fora de casa, ponha os dois dispositivos na mesma rede privada, por exemplo com o **Tailscale**: instale-o no computador e no telemóvel e inicie sessão com a mesma conta.

## Se algo não funcionar

- **Não emparelha ou não volta a ligar.** Verifique se os dois dispositivos estão na mesma Wi-Fi ou na mesma rede privada e se a rede não isola os dispositivos uns dos outros. Confirme que o Desktop está aberto e que **Definições ▸ Móvel** mostra o acesso ligado. Depois volte a abrir o ecrã de emparelhamento para obter um QR novo.
- **Aparece Atualiza o Specrails Desktop.** Atualize o Desktop no computador e volte a verificar.
- **Uma ação diz que está desativada.** Ative-a em **Definições ▸ MCP** no Desktop.
- **Falta um projeto.** O dispositivo pode estar limitado a alguns projetos em **Definições ▸ Móvel** no Desktop.

## Bom saber

- Só há avisos com a aplicação aberta.
- **Mantenha o Desktop a correr.** A app fala com um Desktop em execução. Se o computador adormecer ou o Desktop fechar, as atualizações em direto param até ele voltar. [Manter o computador ativo](../insights/4-background-processes.md) evita-o.
- **Nada corre no telemóvel.** Os repositórios, as sessões dos fornecedores e o trabalho dos agentes ficam no seu computador.
