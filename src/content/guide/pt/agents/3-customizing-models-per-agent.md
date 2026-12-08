<!-- guide-revision: mission-first-v1 -->

# Afinar modelos sem perder o contrato

Afinar os modelos deve melhorar uma etapa conhecida do seu processo, mantendo intactas as obrigações da spec e da verificação.

## Fazer uma alteração delimitada

Abra as definições de modelo disponíveis para o fornecedor, rail ou papel que pretende alterar. Num perfil, cada agente da cadeia tem um campo de modelo (no Claude, aliases como `opus`, `sonnet` e `haiku`); deixe-o vazio para usar o modelo por omissão do papel. Uma boa prática é **Duplicar** o perfil `default` para, por exemplo, `fast` e `max`, e alterar apenas os modelos que pretende. Use identificadores e valores de esforço suportados. Se a interface não oferece uma capacidade, não assuma que acrescentar a um prompt um valor com nome parecido a ativa.

Verifique que âmbito a definição afeta: uma conversa, um passo de execução ou o perfil de papéis de um fornecedor. Guarde a alteração e inspecione a configuração efetiva na execução seguinte.

## Reavaliar qualidade e consumo

Compare o diff real, a verificação e o número de repetições. Mantenha uma revisão mais forte quando a tarefa envolve código desconhecido ou contratos entre repositórios. O registo de custos varia de fornecedor para fornecedor, por isso um consumo indisponível não deve ser tratado como zero.

Uma atualização do runtime pode alterar as capacidades disponíveis. Resolva os erros de configuração ou de compatibilidade antes de usar as novas definições num projeto de produção.
