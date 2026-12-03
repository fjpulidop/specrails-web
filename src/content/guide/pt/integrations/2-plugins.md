<!-- guide-revision: mission-first-v1 -->

# Ligar integrações do projeto

Os plugins ligam o Specrails a sistemas do projeto, como fornecedores externos de tickets. Configure-os para o projeto lógico, e não separadamente para cada repositório.

## Verificar a titularidade e as credenciais

Abra as definições de integração do projeto e reveja a configuração exigida pelo plugin. Use a conta e o mapeamento de projeto pretendidos. As credenciais e as regras de acesso pertencem a essa integração; ativar um plugin não dá acesso a todos os recursos externos.

Teste a ligação e inspecione os dados importados antes de confiar neles para a implementação. Preserve os identificadores externos para que as atualizações regressem ao sistema correto.

## Acrescentar repositórios sem dividir o backlog

Acrescentar outro repositório não cria outro titular da integração nem funde um backlog alheio. As specs podem visar vários repositórios enquanto a integração de tickets do projeto continua partilhada.

Se um plugin estiver indisponível ou indicar um erro, guarde o erro e evite escritas repetidas que possam criar registos duplicados. Consulte [Jira](/docs/integrations-jira-integration) para o mapeamento de projetos e [MCP](/docs/integrations-mcp-server) para as ferramentas dos agentes.
