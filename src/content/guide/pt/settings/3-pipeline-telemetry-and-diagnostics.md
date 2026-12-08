<!-- guide-revision: mission-first-v1 -->

# Diagnosticar um problema com evidências

Um relatório de problema útil identifica a versão da aplicação, a operação afetada e a falha observável sem expor dados do projeto não relacionados.

## Registar o estado relevante

Registe o seu sistema operativo, a versão do Specrails, o fornecedor, o identificador da execução ou da conversa e o erro exato. Inclua o passo que falhou e os logs relevantes. Distinga uma interface desligada de uma base de dados vazia: verifique primeiro o estado do backend e do runtime antes de concluir que se perderam registos.

Em problemas de entrega, identifique o repositório, o ramo e a ação. Preserve as alterações locais e os worktrees até a falha estar compreendida. Em problemas de navegador, indique se usou a aplicação nativa ou uma superfície de desenvolvimento ou alojada no navegador.

## Guardar um relatório de problema

**Reportar um problema** guarda um ZIP no seu computador; nada é enviado. Abra-o em **Definições ▸ Sobre**, a partir do aviso que aparece depois de uma paragem do servidor, ou escrevendo *reportar um problema* na paleta de comandos. Antes de guardar, a janela lista cada ficheiro e mostra o seu conteúdo: versões e sistema operativo, definições da aplicação sem segredos, logs do servidor, paragens inesperadas e momentos em que a aplicação não respondeu. Tokens, chaves, palavras-passe e credenciais em URLs são ocultados e a sua pasta pessoal aparece como `~`, mas leia os ficheiros antes de os partilhar: o nome de um projeto ou de um ficheiro pode continuar a aparecer.

## Se o servidor local parar

A aplicação de desktop executa um pequeno servidor local e reinicia-o se ele parar; as janelas abertas voltam a ligar-se sozinhas e a barra de estado mostra **A religar…** durante alguns segundos. Um aviso explica quando e porque parou, e o trabalho que estava a correr nesse momento pode precisar de ser repetido. Depois de três reinícios num minuto, o Specrails deixa de tentar e mostra um diálogo com **Tentar novamente**; os seus projetos guardados continuam no disco.

## Partilhar um relatório delimitado

Remova credenciais, tokens de sessão e código-fonte não relacionado dos logs ou das capturas de ecrã. Os pedidos aos modelos, as integrações e as funcionalidades opcionais de diagnóstico têm as suas próprias fronteiras de dados; «local-first» não significa que todas as operações configuradas funcionem offline.

Comunique uma sequência reproduzível e o resultado esperado através do [gestor de issues](https://github.com/fjpulidop/specrails-desktop/issues) do projeto.

## Telemetria do pipeline

A telemetria do pipeline regista localmente traces, métricas e logs dos jobs do pipeline em fila, no formato padrão OpenTelemetry. Está ativa por omissão nos projetos sem escolha guardada; desative-a em **Definições do projeto ▸ Telemetria**. Quando um job tem telemetria, **Exportar diagnóstico** descarrega um ZIP com os metadados do job, os sinais, o log e um resumo legível. As execuções de loops e as sessões interativas, como as missões, não são instrumentadas. Nada é enviado para lado nenhum.

## Evidências de conclusão

O histórico de loops guarda um resultado final independentemente da telemetria opcional do fornecedor. Separa a execução do processo da aceitação e da entrega do Core, e distingue passos, avaliações do decisor e turnos do agente. As durações e tentativas das fases vêm do diário do Core; nenhum custo por fase é deduzido do total. Os runtimes mais antigos mantêm as evidências de aceitação indisponíveis. Veja como [ler o resultado da implementação](/docs/pipeline-the-job-detail-view).
