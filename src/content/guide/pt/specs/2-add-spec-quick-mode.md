<!-- guide-revision: mission-first-v1 -->

# Criar uma spec com Quick ou Raw

**Intent** é o primeiro modo de **Adicionar Spec** e o modo por omissão: descreva o problema e carregue em **Escrever o intent e uma spec**, e uma única passagem escreve o [intent](/docs/missions-intent-mode) e a spec dele derivada. Quick, Explore e Raw continuam disponíveis para quando prefere outro caminho.

Quick transforma um pedido focado num rascunho que pode inspecionar. Raw permite introduzir a especificação diretamente, sem uma chamada a um modelo de redação.

## Começar por um resultado observável

Abra **Adicionar Spec** no projeto ativo. Em Quick, descreva quem precisa da alteração, o que deve acontecer e como vai verificá-lo. Acrescente as restrições relevantes e escolha os repositórios de destino. Submeta o pedido e aguarde pelo rascunho; um pequeno aviso mostra o tempo decorrido e oferece **Ver** quando estiver pronto.

Por omissão, Quick escreve apenas a partir da sua descrição. O seletor de contexto permite-lhe ler primeiro as suas specs existentes, as suas specs OpenSpec ou todo o código; demora mais, mas assenta a spec em código real. Anexe maquetes ou briefings quando ajudarem. **Enriquecer com Contract Layer** acrescenta nomes exatos, formatos de dados, invariantes e os ficheiros a tocar; está desativado por omissão e é lembrado por projeto.

Verifique o título, a descrição, os critérios de aceitação e o âmbito de repositórios. Corrija os pressupostos inventados antes de guardar. Os erros de geração deixam uma ação para tentar de novo; não são gravações bem-sucedidas.

## Separar a criação da execução

Guardar acrescenta a spec ao backlog partilhado. Lançar uma implementação é uma ação separada, que seleciona o loop e as definições de execução. O âmbito guardado passa a ser a referência para a execução.

Se o pedido tiver escolhas de desenho por resolver, continue em [Explore](/docs/specs-add-spec-explore-mode). Se já tiver um contrato acordado, cole-o em Raw e reveja os mesmos campos.
