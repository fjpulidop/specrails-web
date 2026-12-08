<!-- guide-revision: mission-first-v1 -->

# Escolher um loop e acompanhar o seu rail

Um loop define o processo; um rail é a faixa de execução; um job ou execução regista o que realmente aconteceu. As missões podem lançá-los por si, enquanto o Quadro expõe os mesmos controlos diretamente.

## Escolher o processo para o pedido

| Loop | Use-o para |
| --- | --- |
| Implementar | Uma spec acordada: planear, implementar, rever e verificar, corrigindo as falhas até as verificações passarem |
| Corrigir CI da PR | Um pull request cuja CI falha ou que tem conflitos com o seu branch base; iniciado a partir de **Corrigir CI / conflitos** ou de uma oferta de uma missão |
| Personalizado | Os seus próprios passos de IA, shell e decisão, incluindo loops que acrescenta a partir da galeria de **Modelos** (por exemplo Freestyle ou SDD Quick) |
| Intent → Spec | Código que construiu numa [sessão Intent](/docs/missions-intent-mode): deriva a spec e a alteração OpenSpec e depois verifica, revê, arquiva e entrega |

Implementar é o loop integrado que escolhe para uma spec. Corrigir CI da PR também é integrado, e começa a partir de uma entrega ou de um pull request, não de uma spec. O Specrails nunca coloca num rail um loop da galeria por iniciativa própria. O Intent → Spec só é lançado a partir de uma sessão Intent, quando carrega em **Passar a um rail**; não aparece como um loop que possa escolher para uma spec.

Implementar executa todas as specs de um rail numa única execução. Para trabalhar em specs independentes em paralelo, coloque-as em rails separados: cada rail com Git trabalha no seu próprio worktree isolado. **+ Adicionar**, no cabeçalho dos rails, cria outra faixa, e **Lançar todos** inicia todos os rails prontos depois de uma única confirmação que indica o custo total.

## Verificar antes de lançar

Selecione o fornecedor, as definições de modelo suportadas e os repositórios antes de começar. Antes de lançar, **Lançar todos** verifica o espaço livre em disco onde ficam os worktrees, se cada motor e o GitHub têm sessão iniciada e quanta quota da subscrição resta; uma verificação falhada bloqueia o lançamento até a corrigir. Um rail reservado ou em fila não é evidência de que um modelo começou a trabalhar.

Quando há histórico suficiente, o rail mostra quanto tempo costumam demorar execuções como esta e, quando o motor cobra por utilização, quanto costumam custar, por exemplo *Normalmente 6–9 min · 2–4 $ em execuções como esta*. O intervalo vem de pelo menos cinco execuções comparáveis neste projeto; até lá indica *Ainda sem histórico suficiente*. É uma estimativa, nunca uma fatura.

## Ler a conclusão como evidência

Acompanhe o passo em curso, o resultado da verificação e qualquer motivo de falha. Um teste de base bem-sucedido não prova que a funcionalidade existe; a revisão também tem de verificar o comportamento pedido. Os limites de iterações, de tempo e de gasto param um loop quando ele não consegue concluir em segurança.

Quando uma execução atinge o limite de utilização de um fornecedor, fica em pausa em vez de falhar e retoma sozinha no momento da reposição. Pode escolher **Retomar agora**, **Não retomar sozinha** ou, num loop cujos passos são executados pelo Specrails, **Continuar agora com** outro fornecedor. Um turno de missão que atinge o limite deixa um cartão com a hora da reposição e nunca continua sozinho.

Para parar um rail, use **Parar** no seu cabeçalho. Um [limite de gasto](/docs/insights-analytics-and-cost-tracking) diário, semanal ou mensal pausa a fila por si só.

Uma implementação terminada produz uma [entrega para rever](/docs/missions-review-and-delivery). Não torna automáticas todas as integrações ou publicações.
