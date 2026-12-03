<!-- guide-revision: mission-first-v1 -->

# Ligar um fornecedor de IA

O Specrails coordena a CLI do Claude ou do Codex em que já se autenticou, ou um motor local compatível com OpenAI que ligue em **Definições ▸ Fornecedores de IA** (**Mostrar ligações a fornecedores**). A instalação do fornecedor, o acesso à conta e a faturação dos modelos continuam separados da aplicação.

## Ligar e verificar

Instale a CLI pretendida seguindo as instruções oficiais e inicie sessão com a conta que tenciona usar. Verifique a disponibilidade no Specrails e depois selecione um modelo e definições suportados para a missão ou o rail.

Uma verificação de deteção bem-sucedida não garante quota nem disponibilidade de rede para a chamada seguinte. Resolva os erros de autenticação e de compatibilidade antes de repetir uma implementação.

## Compreender a fronteira

A aplicação guarda os registos do projeto localmente, mas os pedidos aos modelos e as integrações configuradas podem enviar contexto para fora da sua máquina. Escolha as referências e os anexos que fornece tendo isso em conta.

As capacidades diferem: controlos de raciocínio, respostas estruturadas, subagentes e orientação durante o turno ativo não são intercambiáveis entre fornecedores. Consulte as [definições de execução do fornecedor](/docs/pipeline-picking-an-engine-per-rail) e a [orientação](/docs/missions-steering-and-receipts).
