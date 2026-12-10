<!-- guide-revision: mission-first-v1 -->

# Inicie a primeira missão

Comece pelo resultado que pretende e deixe a missão reunir contexto suficiente do projeto para propor uma alteração precisa.

## Dê ao agente um briefing útil

Por exemplo: «Adiciona a recuperação de palavra-passe a este produto. Verifica a API e o frontend, propõe os critérios de aceitação e espera pela spec antes de implementar.» Mencione as restrições, o comportamento existente e como vai avaliar o resultado. Por omissão, o agente começa por entrevistá-lo sobre os utilizadores, os limites e como saberá que funcionou, e depois mostra um cartão [Intent](/docs/missions-intent-mode) para que o acorde. O atalho **Começar por um problema**, no início da missão, inicia essa entrevista.

Selecione o projeto pretendido. Use **#** para referir uma spec e **@** para contexto do projeto, como ficheiros. As sugestões de specs têm prioridade, e as referências ficam no ponto de inserção. Verifique a etiqueta do repositório quando houver nomes de ficheiros repetidos entre repositórios. Anexe capturas de ecrã ou ficheiros relevantes; não inclua credenciais.

## Da conversa ao trabalho

Depois de acordado o intent, escolha **Explorar** para o construir com o agente numa sessão Intent isolada, ou **Delegar** para que o agente escreva a spec e a lance num rail. Reveja a spec proposta e o seu âmbito de repositórios; o agente entrega-lhe um cartão de lançamento com o rail, o motor, o modelo e o loop já preenchidos, e nada corre até premir **Lançar**. Acompanhe os passos em direto e os cartões de entrega. Um modelo dizer «concluído» não substitui a verificação registada nem a sua decisão de entrega.

Enquanto o agente trabalha, Enviar põe outra mensagem em fila por omissão. Use a ação explícita de orientação da mensagem pendente para entregar uma correção sem parar a invocação. **Parar** é uma ação separada.

A seguir: [orientar um agente em execução](/docs/missions-steering-and-receipts) e depois [rever a entrega](/docs/missions-review-and-delivery).
