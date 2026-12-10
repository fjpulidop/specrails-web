<!-- guide-revision: mission-first-v1 -->

# Um projeto, vários repositórios

Use uma spec partilhada quando uma funcionalidade atravessa vários repositórios, por exemplo um endpoint de API e o cliente que o consome.

## Definir os limites

Adicione os repositórios ao mesmo projeto em **Definições do projeto ▸ Geral ▸ Repositórios e pastas**, dê-lhes nome e escolha o branch de integração de cada um, por exemplo `staging`. Os novos rails e missões partem desse branch, e **Integrar localmente** integra nele. Selecione na spec os repositórios afetados. As specs antigas sem âmbito explícito usam o repositório principal. Um lançamento pode acrescentar âmbito, mas não pode omitir um repositório exigido pelas suas specs.

Os worktrees Git dos repositórios selecionados são preparados antes de começar a execução coordenada. Cada referência de ficheiro e cada entrega mantêm a identidade do seu repositório. Em execuções com vários repositórios, os passos shell personalizados têm de indicar um repositório explicitamente.

## Aceitar a alteração completa

O cartão de entrega tem uma secção por repositório. Reveja-os e integre-os separadamente. A spec partilhada só termina quando todas as entregas exigidas forem aceites, incluindo um resultado explícito sem alterações. Uma integração bem-sucedida fica registada mesmo que outro repositório falhe; resolva e repita a parte pendente.

O Git não consegue tornar repositórios separados numa única transação atómica. Não assuma que um repositório a verde significa que toda a funcionalidade foi entregue.

Alterar ou desligar um membro fica bloqueado enquanto specs ou trabalho ativo o referirem. Desligar nunca apaga ficheiros locais. Veja as [decisões de entrega](/docs/missions-review-and-delivery).

## Com Intent

Um [Intent](/docs/missions-intent-mode) também pode trabalhar em vários repositórios, cada um no seu próprio worktree no mesmo branch. **Passar a um rail** entrega uma PR por repositório. Cada descrição tem um bloco «Part of a multi-repository change» que lista os outros repositórios com as ligações às suas PR e «Merge after: …». Integrar ou publicar um repositório antes daqueles de que depende é recusado com **Integre primeiro os pull requests de que depende**; pode mesmo assim forçá-lo depois de confirmar, com **Avançar mesmo assim**.
