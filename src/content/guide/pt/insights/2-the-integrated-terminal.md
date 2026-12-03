<!-- guide-revision: mission-first-v1 -->

# Usar o terminal do projeto

O terminal integrado dá-lhe uma shell local ao lado da missão. É uma ferramenta de trabalho, separada do histórico de processos em segundo plano registado pelo agente.

## Confirmar o diretório

Verifique o projeto, o repositório e o diretório atual selecionados antes de executar um comando. Num projeto com vários repositórios, caminhos relativos parecidos podem referir-se a código diferente. Um separador de terminal não segue automaticamente um worktree de entrega nem outro repositório selecionado noutro sítio.

Use os comandos de desenvolvimento e de verificação documentados no projeto. Mantenha visíveis os serviços de longa duração e pare o processo que iniciou quando já não for necessário.

## Observar os serviços do agente

Para um servidor iniciado através das ferramentas de segundo plano da missão, abra [Processos](/docs/insights-background-processes). Essa vista conserva logs limitados e a identidade do processo mesmo depois de o indicador ao vivo desaparecer.

A saída do terminal e os logs dos processos podem conter dados da aplicação ou segredos. Reveja-os antes de os copiar ou anexar a outro serviço.
