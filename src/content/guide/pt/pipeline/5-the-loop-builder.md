<!-- guide-revision: mission-first-v1 -->

# Construir um loop personalizado reutilizável

O Loop Builder transforma um processo em passos ligados que pode inspecionar e reutilizar. Comece por um loop incorporado quando ele se adequa e depois personalize as verificações de que o seu projeto realmente precisa.

## Editar um loop incorporado

Os loops incorporados são Implementar e Corrigir CI da PR (mais Testar em dispositivo móvel quando está instalado um plugin de dispositivos móveis). Abra um e edite-o no próprio sítio, como qualquer outro loop. Nada muda até publicar; a partir daí, a sua versão é usada em todo o lado onde esse loop incorporado corre, incluindo rails, lançamentos a partir de missões e o Companion. **Restaurar original** repõe a versão incluída no Desktop, e **Duplicar** cria antes uma cópia separada. Os loops incorporados não podem ser eliminados. **Executar numa PR…** inicia Corrigir CI da PR em qualquer pull request aberto do projeto. O loop Intent → Spec não está na biblioteca: só corre a partir de uma [sessão Intent](/docs/missions-intent-mode).

Freestyle e SDD Quick (OpenSpec) são loops prontos a usar na galeria de **Modelos**. Acrescente um deliberadamente quando o quiser; o Specrails nunca os coloca num rail por iniciativa própria. Um rail que ainda estivesse definido para um dos antigos loops incorporados passa a usar Implementar, e um loop incorporado que tivesse editado é mantido como loop normal na sua biblioteca.

## Dar um contrato a cada passo

Use passos de IA para investigação ou implementação, passos de shell para comandos deterministas e decisores para condições de continuação explícitas. Ligue os caminhos de sucesso e de falha e defina limites de iterações, de tempo e de orçamento quando estiverem disponíveis.

Um passo de verificação útil testa tanto a compilação como o comportamento pedido. Uma instrução de reparação tem de abordar a falha reportada: uma implementação em falta precisa de trabalho de implementação, enquanto um teste falhado pode precisar de uma correção focada. Não reduza todas as falhas a «pôr os testes a verde».

## Definir o âmbito de repositórios

Escolha o repositório para os comandos que dependem de um diretório de trabalho. Para trabalho coordenado, o lançamento tem de incluir todos os destinos necessários. Evite comandos de shell que deduzam outro repositório a partir de um caminho relativo fora do âmbito selecionado.

Pré-visualize o grafo, verifique as capacidades do fornecedor e experimente uma alteração delimitada antes de o reutilizar em larga escala. O nó **Fim** de um grafo regista o resultado configurado; reveja as suas evidências antes de [aceitar a entrega](/docs/missions-review-and-delivery).

## Compor e validar o grafo

Use o catálogo disponível na sua versão do Desktop. Arraste passos para a tela, ligue os seus resultados e configure cada passo no respetivo inspetor. Valide o grafo antes de o publicar; corrija os erros de nós e de parâmetros reportados antes de lançar. O Specrails Core é o motor incorporado no Desktop que executa estes fluxos de trabalho. Faça a gestão da sua versão em Definições do Desktop → Atualizações → Specrails Core.

Dê a cada papel apenas o acesso de que precisa. Separe a investigação só de leitura das alterações de código e ligue as alterações a uma verificação explícita. Os ramos paralelos partilham o orçamento do fluxo de trabalho; um nó **Fim** bem-sucedido, por si só, não estabelece que um fluxo de trabalho que escreve tem evidências verificadas.

Quando o Core selecionado expõe limites de invocação, as peças de prompt, papel e decisor oferecem `timeoutMs` e `idleTimeoutMs`. Defina um limite como `0` para desativar esse temporizador do passo, ou remova o campo para herdar o valor por omissão. Os orçamentos e o cancelamento do fluxo de trabalho completo continuam a aplicar-se. Um passo de verificação que faz uma pergunta bloqueante espera pela sua resposta antes de aceitar um resultado de sucesso.

Quando um grafo legado guardado é substituído pela primeira vez por peças do Core, o grafo original é preservado. A biblioteca passa então a oferecer **Exportar grafo original**. A exportação tem um nome distinto, para que a possa importar como um rascunho separado sem substituir o fluxo de trabalho atual. A conversão e as edições posteriores nunca publicam um loop automaticamente.

Use **Definir variáveis** para o estado que tem de sobreviver a uma pausa: defina valores JSON tipados ou ajuste um contador inteiro existente. Esta peça não faz nenhuma chamada de IA. Todas as atualizações são confirmadas em conjunto; um contador inválido deixa todas as variáveis inalteradas. As variáveis num componente mapeado continuam locais a esse componente.

Num **Decisor**, **Continuar enquanto esta condição se verificar** pode proteger trabalho obrigatório por terminar. Por exemplo, `$vars.failedPass == true` converte uma proposta de paragem em continuação até o fluxo de trabalho limpar essa marca. A decisão continua a correr, e o trabalho repetido sem alterações continua sujeito ao limite de falta de progresso. As perguntas a humanos continuam a pausar à espera de resposta.

Para migrar um loop legado guardado, escolha **Converter para Core** na biblioteca de loops. Selecione o repositório original quando um passo de shell não tem âmbito explícito. A conversão valida o grafo e guarda um rascunho com uma cópia exportável do original. Reveja os passos ligados e publique explicitamente. Os loops em execução não podem ser convertidos; as edições em conflito são preservadas. Os loops convertidos que escrevem exigem comandos de verificação reais, e o SDD Quick usa a versão do OpenSpec incluída no Core. Atualize o Core se a conversão não estiver disponível.

Para ver que loops guardados ainda precisam de atenção, abra **Verificação da migração para o Core** na biblioteca de loops e escolha **Verificar**. A lista mostra os loops que o Core instalado rejeita, os loops prontos a converter e os loops que precisam de um repositório ou de outra correção. Nunca converte nem publica nada por iniciativa própria.

Um Core futuro que execute apenas fluxos de trabalho do Core recusa lançar num rail um loop não convertido. O Desktop mostra uma mensagem que o encaminha para **Converter para Core**, em vez de iniciar uma execução que falharia a meio. As execuções que já começaram mantêm a versão do Core que as criou.
