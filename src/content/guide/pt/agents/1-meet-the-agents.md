<!-- guide-revision: mission-first-v1 -->

# Compreender os papéis dos agentes

Os papéis tornam uma implementação mais fácil de inspecionar: planeamento, desenvolvimento e revisão têm responsabilidades diferentes, mesmo quando é o mesmo fornecedor a executá-los.

## Seguir as passagens de testemunho

O arquiteto (`sr-architect`) transforma o âmbito acordado num desenho concreto e em tarefas. O programador (`sr-developer`) altera os repositórios selecionados e verifica o resultado. O revisor (`sr-reviewer`) confronta a implementação com a spec, o código-fonte real e as evidências de verificação.

O agente da missão coordena o fluxo de trabalho à volta: pode inspecionar o projeto, criar specs, lançar loops e apresentar ações de entrega. A sua conversa não é a mesma coisa que as sessões internas de cada papel durante a execução.

## Inspecionar evidências, não rótulos

Um rótulo de «revisor» não prova que a revisão aconteceu. Procure a fase registada, as verificações e as conclusões. Repetir deve retomar o trabalho incompleto adequado com contexto delimitado, em vez de fingir que retoma uma sessão do fornecedor que já não existe.

Todos os agentes que trabalham numa spec recebem primeiro o seu [intent](/docs/missions-intent-mode), como fonte de verdade do porquê e do resultado pretendido; o revisor também avalia o trabalho em relação a ele.

Os papéis vêm do Specrails Core, o motor incluído no Desktop, e não de ficheiros do seu repositório; **Agentes ▸ Catálogo**, no projeto, mostra a definição atual de cada papel. O fluxo de trabalho do Core que o Desktop instalou no projeto e as capacidades do fornecedor determinam como os papéis são distribuídos. Leia as [definições do fornecedor](/docs/pipeline-picking-an-engine-per-rail) antes de assumir que todos os adaptadores usam subagentes idênticos.
