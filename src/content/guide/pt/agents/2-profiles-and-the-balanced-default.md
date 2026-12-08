<!-- guide-revision: mission-first-v1 -->

# Usar perfis de forma deliberada

Os perfis são predefinições do fluxo de trabalho para distribuir a capacidade dos modelos pelos papéis. Só são úteis quando o fornecedor selecionado e o fluxo de trabalho instalado os suportam.

## Começar pelas definições efetivas

Os perfis estão no separador **Agentes ▸ Perfis** do projeto. Enquanto não criar nenhum, o projeto usa um perfil `default` com os três papéis de base. Um rail usa o perfil escolhido no seu cabeçalho, depois a sua predefinição pessoal para o projeto e, por fim, `default`; a escolha fica congelada no lançamento, por isso alterar um perfil nunca reescreve uma execução já iniciada.

Inspecione o perfil que o Specrails mostra em vez de assumir que uma predefinição histórica se aplica à sua instalação. Uma predefinição equilibrada procura distribuir o trabalho de forma sensata; não consegue prever a complexidade nem o custo de uma alteração concreta.

O Claude tem caminhos que reconhecem perfis. O Codex expõe os seus próprios controlos de modelo e de capacidade, e os motores locais não usam perfis nem papéis personalizados. O nome de um perfil não deve ser interpretado como garantia de que todas as chamadas aninhadas usam o mesmo modelo.

## Comparar com uma tarefa real

Mantenha estáveis a spec e os critérios de verificação e depois compare a conclusão, as correções e o consumo medido. O separador **Utilização** mostra quantas execuções usaram cada perfil. Uma chamada individual mais barata pode mesmo assim levar a mais repetições. Altere apenas os papéis que tem razões para afinar e verifique a configuração resultante antes de lançar.

Continue com [modelos por agente](/docs/agents-customizing-models-per-agent).
