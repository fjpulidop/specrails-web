<!-- guide-revision: mission-first-v1 -->

# Manter o Specrails atualizado

**Definições ▸ Atualizações** mantém duas coisas em dia: a aplicação Specrails Desktop e o Specrails Core, o motor nela integrado. Nunca instala o Core em separado.

## Escolher um canal

**Mais recente** (o canal por omissão) recebe cada versão assim que é publicada. **Estável** recebe apenas as versões que passaram pelo menos uma semana em Mais recente com a CI a verde e foram depois promovidas. O canal aplica-se ao Desktop e ao Core; mudar de Mais recente para Estável nunca o faz recuar de versão: fica na sua versão até o canal Estável a alcançar. Cada atualização é assinada e verificada antes de ser instalada.

## Atualizar a aplicação

O Desktop verifica no arranque e a cada poucas horas. Quando há uma atualização pronta, aparece um botão **Atualizar** na barra de estado depois de a aplicação estar inativa durante um momento, nunca por cima de uma janela aberta. Abra-o para descarregar, instalar e reiniciar, ou para ignorar essa versão. **Verificar atualizações**, nas Definições, faz o mesmo a pedido.

Se ainda houver missões ou execuções a trabalhar, o cartão de atualização indica-o e oferece **Instalar quando nada estiver em execução** (espera e reinicia por si só) ou **Reiniciar agora** (o trabalho interrompido é-lhe proposto de novo depois do reinício).

## Atualizar o Specrails Core

O cartão **Specrails Core** mostra a versão instalada e de onde vem. O Core nunca se atualiza sozinho: escolha **Procurar atualizações** e depois **Atualizar**. A nova versão aplica-se a todos os seus projetos sem reiniciar a aplicação; as execuções que já começaram mantêm a versão do Core que as criou. Se uma atualização tiver sido interrompida, o cartão oferece **Concluir atualização**.

## Continuar de onde parou

Depois de um reinício para atualizar, de uma saída normal com trabalho a correr ou de uma paragem inesperada, o arranque seguinte mostra **Continue de onde parou**: as missões que estavam a meio de um turno e as execuções que estavam em pausa, cada uma com uma caixa de verificação. Nada é retomado sozinho. **Agora não** fecha a lista; as execuções em pausa continuam nas pendências.
