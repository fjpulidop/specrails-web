<!-- guide-revision: mission-first-v1 -->

# Manter o Jira associado ao projeto

A integração com o Jira liga issues externas ao fluxo de trabalho partilhado do projeto. A seleção de repositórios descreve onde pertencem as alterações de código; não redefine a titularidade no Jira.

## Configurar o mapeamento

Use as definições de projeto do plugin Jira para ligar o site e o projeto de issues pretendidos. Confirme a autenticação e inspecione os identificadores, títulos e descrições das issues importadas antes de lançar trabalho.

Decida que comportamento continua a ser gerido no Jira e que detalhes da spec são refinados no Specrails. Evite criar cópias independentes da mesma issue só para visar outro repositório.

## Rever as atualizações

Verifique a chave da issue externa antes de uma ação que escreva de volta. Um estado de execução local e um estado de workflow do Jira são sistemas diferentes; uma execução concluída não prova que uma transição remota foi bem-sucedida.

Se uma sincronização falhar, inspecione o erro e reconcilie a issue existente antes de repetir. Acrescentar outra pasta ao Specrails preserva o backlog e o mapeamento de integração do projeto lógico.
