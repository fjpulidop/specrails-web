<!-- guide-revision: mission-first-v1 -->

# Ligar integrações do projeto

Os plugins ligam o Specrails a ferramentas e sistemas do projeto, como auxiliares de navegação no código ou um fornecedor externo de tickets. Cada projeto decide que plugins usa; instalar um num projeto nunca afeta outro.

## Instalar a partir do catálogo

Abra **Plugins** na barra lateral e escolha o projeto. O catálogo contém apenas plugins incluídos na aplicação: não há registo remoto nem código de terceiros carregado em tempo de execução. Cada cartão mostra o seu estado (**Ativo**, **Desativado**, **Degradado** ou **Órfão**) e o que exige.

**Instalar** mostra primeiro os **Ficheiros que vão mudar** e os pré-requisitos, e depois instala com progresso visível. Um plugin acrescenta apenas as suas próprias entradas à configuração MCP do fornecedor para esse projeto, nunca reescreve o ficheiro e reverte a instalação se não conseguir confirmar que está em bom estado. **Desinstalar** remove apenas o que pertence ao plugin, e **Remover órfão** limpa as entradas deixadas por uma alteração interrompida.

## Verificar a titularidade e as credenciais

Reveja a configuração exigida pelo plugin e use a conta e o mapeamento de projeto pretendidos. As credenciais e as regras de acesso pertencem a essa integração; ativar um plugin não dá acesso a todos os recursos externos.

Antes de um rail correr, o Specrails dá ao agente as ferramentas dos plugins instalados e em bom estado; um plugin degradado é ignorado nessa execução e o rail é lançado na mesma. As missões também usam a configuração MCP do projeto. Teste a ligação e inspecione os dados importados antes de confiar neles para a implementação. Preserve os identificadores externos para que as atualizações regressem ao sistema correto.

## Acrescentar repositórios sem dividir o backlog

Acrescentar outro repositório não cria outro titular da integração nem funde um backlog alheio. As specs podem visar vários repositórios enquanto a integração de tickets do projeto continua partilhada.

Se um plugin estiver indisponível ou indicar um erro, guarde o erro e evite escritas repetidas que possam criar registos duplicados. Consulte [Jira](/docs/integrations-jira-integration) para o mapeamento de projetos e [MCP](/docs/integrations-mcp-server) para as ferramentas dos agentes.
