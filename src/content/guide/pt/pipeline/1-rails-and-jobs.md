<!-- guide-revision: mission-first-v1 -->

# Escolher um loop e acompanhar o seu rail

Um loop define o processo; um rail é a faixa de execução; um job ou execução regista o que realmente aconteceu. As missões podem lançá-los por si, enquanto o Quadro expõe os mesmos controlos diretamente.

## Escolher o processo para o pedido

| Loop | Use-o para |
| --- | --- |
| Implementar | Uma spec acordada com arquitetura, implementação e revisão |
| Personalizado | Os seus próprios passos de IA, shell e decisão, incluindo loops que acrescenta a partir da galeria de loops (por exemplo Freestyle ou Quick SDD) |
| Intent → Spec | Código que construiu numa [sessão Intent](/docs/missions-intent-mode): deriva a spec e a alteração OpenSpec e depois verifica, revê, arquiva e entrega |

Implementar é o único loop incorporado, e o Specrails nunca oferece outros loops por iniciativa própria. O Intent → Spec só é lançado a partir de uma sessão Intent, quando carrega em **Passar a um rail**; não aparece como um loop que possa escolher para uma spec.

Implementar executa todas as specs de um rail numa única execução. Para trabalhar em specs independentes em paralelo, coloque-as em rails separados.

Selecione o fornecedor, as definições de modelo suportadas e os repositórios antes de começar. Verifique os pré-requisitos e a capacidade: um rail reservado ou em fila não é evidência de que um modelo começou a trabalhar.

## Ler a conclusão como evidência

Acompanhe o passo em curso, o resultado da verificação e qualquer motivo de falha. Um teste de base bem-sucedido não prova que a funcionalidade existe; a revisão também tem de verificar o comportamento pedido. Os limites de iterações e de tempo param um loop quando ele não consegue concluir em segurança.

Uma implementação terminada produz uma [entrega para rever](/docs/missions-review-and-delivery). Não torna automáticas todas as integrações ou publicações.
