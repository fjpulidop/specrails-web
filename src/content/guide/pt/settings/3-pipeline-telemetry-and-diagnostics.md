<!-- guide-revision: mission-first-v1 -->

# Diagnosticar um problema com evidências

Um relatório de problema útil identifica a versão da aplicação, a operação afetada e a falha observável sem expor dados do projeto não relacionados.

## Registar o estado relevante

Registe o seu sistema operativo, a versão do Specrails, o fornecedor, o identificador da execução ou da conversa e o erro exato. Inclua o passo que falhou e os logs relevantes. Distinga uma interface desligada de uma base de dados vazia: verifique primeiro o estado do backend e do runtime antes de concluir que se perderam registos.

Em problemas de entrega, identifique o repositório, o ramo e a ação. Preserve as alterações locais e os worktrees até a falha estar compreendida. Em problemas de navegador, indique se usou a aplicação nativa ou uma superfície de desenvolvimento ou alojada no navegador.

## Partilhar um relatório delimitado

Remova credenciais, tokens de sessão e código-fonte não relacionado dos logs ou das capturas de ecrã. Os pedidos aos modelos, as integrações e as funcionalidades opcionais de diagnóstico têm as suas próprias fronteiras de dados; «local-first» não significa que todas as operações configuradas funcionem offline.

Comunique uma sequência reproduzível e o resultado esperado através do [gestor de issues](https://github.com/fjpulidop/specrails-desktop/issues) do projeto.


## Evidências de conclusão

O histórico de loops guarda um resultado final independentemente da telemetria opcional do fornecedor. Separa a execução do processo da aceitação e da entrega do Core, e distingue passos, avaliações do decisor e turnos do agente. As durações e tentativas das fases vêm do diário do Core; nenhum custo por fase é deduzido do total. Os runtimes mais antigos mantêm as evidências de aceitação indisponíveis. Veja como [ler o resultado da implementação](/docs/pipeline-the-job-detail-view).
