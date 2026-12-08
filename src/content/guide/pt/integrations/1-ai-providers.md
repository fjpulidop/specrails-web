<!-- guide-revision: mission-first-v1 -->

# Ligar um fornecedor de IA

O Specrails coordena uma CLI de programação que instala e em que inicia sessão (Claude Code, Codex CLI, Gemini CLI ou Kimi Code) ou um motor local compatível com OpenAI que ligue. A instalação do fornecedor, o acesso à conta e a faturação dos modelos continuam separados da aplicação.

## Ligar e verificar

Instale a CLI pretendida seguindo as instruções oficiais e inicie sessão com a conta que tenciona usar. O Specrails deteta as CLIs instaladas; verifique a sua disponibilidade em **Definições ▸ Fornecedores de IA** e depois selecione um modelo e definições suportados para a missão ou o rail.

Uma verificação de deteção bem-sucedida não garante quota nem disponibilidade de rede para a chamada seguinte. Resolva os erros de autenticação e de compatibilidade antes de repetir uma implementação.

## Adicionar um motor local

Para trabalhar com um modelo alojado por si, abra **Definições ▸ Fornecedores de IA**, escolha **Mostrar ligações a fornecedores** e **Adicionar motor local**. Introduza um id e o URL base compatível com OpenAI do servidor (por exemplo `http://127.0.0.1:11434/v1`). Se o servidor precisar de uma chave, introduza apenas o **nome** da variável de ambiente que a contém: o Specrails nunca guarda a chave. **Testar ligação** lista os modelos que o servidor oferece; escolha um por omissão e guarde. O motor fica disponível de imediato nos rails, em Adicionar Spec, nas missões e no chat.

Defina a **Janela de contexto** com o tamanho real do seu servidor; as missões precisam de uma grande (64k tokens ou mais). Os modelos pequenos (7–14B) funcionam melhor com o loop de agente compacto que a predefinição para modelos pequenos seleciona. Os tokens são registados, mas o custo fica desconhecido a menos que introduza tarifas, e nesse caso é assinalado como estimado. Os motores locais não suportam perfis de agentes, papéis personalizados nem anexos. A qualidade depende do modelo: experimente uma sessão Explore antes de confiar uma implementação completa a um modelo novo.

Uma aplicação aberta a partir da Dock, do Finder ou do menu Iniciar não herda as variáveis exportadas da sua shell. Se o cartão indicar que a variável não está definida no processo da aplicação, defina-a ao nível do sistema ou inicie a aplicação a partir de um terminal que a tenha.

## Compreender a fronteira

A aplicação guarda os registos do projeto localmente, mas os pedidos aos modelos e as integrações configuradas podem enviar contexto para fora da sua máquina. Escolha as referências e os anexos que fornece tendo isso em conta.

As capacidades diferem: controlos de raciocínio, respostas estruturadas, subagentes e orientação durante o turno ativo não são intercambiáveis entre fornecedores. Consulte as [definições de execução do fornecedor](/docs/pipeline-picking-an-engine-per-rail), a [orientação](/docs/missions-steering-and-receipts) e os [subagentes e conectores nas missões](/docs/integrations-agent-chat).
