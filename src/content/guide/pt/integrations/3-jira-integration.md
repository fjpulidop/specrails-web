<!-- guide-revision: mission-first-v1 -->

# Manter o Jira associado ao projeto

A integração com o Jira liga as specs de um projeto a issues de um quadro Jira e mantém os seus estados sincronizados à medida que o trabalho avança. A seleção de repositórios descreve onde pertencem as alterações de código; não redefine a titularidade no Jira.

## Configurar o mapeamento

Abra **Plugins**, escolha **Ligar** no cartão do Jira e escolha o projeto. O assistente tem quatro passos: ligar a sua conta (o URL do Jira mais o email de uma conta e um token de API no Jira Cloud, ou um token de acesso pessoal no Jira Data Center), escolher o projeto Jira, mapear os estados (opcional; caso contrário é usada a deteção automática por categoria) e **Ligar**. O token é guardado cifrado no seu computador; a aplicação mostra apenas se existe um.

Inspecione os identificadores, títulos e descrições das issues importadas antes de lançar trabalho. Decida que comportamento continua a ser gerido no Jira e que detalhes da spec são refinados no Specrails. Evite criar cópias independentes da mesma issue só para visar outro repositório. Um projeto sincroniza com exatamente um quadro; projetos diferentes podem usar quadros diferentes.

## Acompanhar a sincronização

Lançar um rail passa a issue ligada para em curso. Uma execução bem-sucedida passa-a para o seu estado de revisão, e só chega a concluída quando o pull request da entrega é integrado ou quando aceita o resultado local; uma execução falhada volta a por fazer com um comentário que inclui o resultado, o id da execução, o custo e a duração. O Specrails consulta periodicamente o Jira para obter as alterações feitas no quadro, por isso aparecem dentro do intervalo de consulta e não instantaneamente. Uma spec criada num [Intent](/docs/missions-intent-mode) só chega ao Jira quando a sua entrega chega à revisão.

As specs ligadas ao Jira mostram a sua chave no cartão, com **Abrir no Jira**. O cartão da ligação ao Jira oferece **Sincronizar agora**, a lista **Atualizações Jira pendentes** com **Tentar de novo**, o interruptor de sincronização e **Desligar**. Desligar faz o projeto voltar a specs locais; os metadados do Jira existentes ficam guardados sem uso, não são apagados.

## Rever as atualizações

Verifique a chave da issue externa antes de uma ação que escreva de volta. Um estado de execução local e um estado de workflow do Jira são sistemas diferentes; uma execução concluída não prova que uma transição remota foi bem-sucedida. As escritas de volta passam por uma fila com novas tentativas, e uma atualização que continua a falhar aparece nas pendências como falha de sincronização do Jira, em vez de se perder.

Se uma sincronização falhar, inspecione o erro e reconcilie a issue existente antes de repetir. Acrescentar outra pasta ao Specrails preserva o backlog e o mapeamento de integração do projeto lógico.
