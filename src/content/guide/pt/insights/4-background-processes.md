<!-- guide-revision: mission-first-v1 -->

# Inspecionar processos e logs conservados

Abra **Processos** numa missão guardada para inspecionar os serviços ativos e o seu histórico conservado. Os processos terminados continuam a poder ser encontrados depois de os seus indicadores temporários no compositor desaparecerem.

## Encontrar o processo relevante

Pesquise o histórico e verifique o comando, o repositório, o diretório de trabalho e a hora de início. Abra os logs para inspecionar stdout e stderr, filtre ou pesquise a saída, pause o acompanhamento e copie ou descarregue o instantâneo disponível.

O histórico sobrevive a recarregamentos e reconexões quando a persistência está disponível. A conservação é limitada por idade, número e espaço de armazenamento; um log não é uma gravação ilimitada. Os erros de truncagem e de persistência devem continuar visíveis.

## Parar com confirmação

**Parar** visa a identidade registada do processo, não apenas um PID reutilizado. Enquanto a confirmação estiver pendente, mantenha visível o estado de paragem; um erro no pedido pode ser repetido sem fingir que o serviço desapareceu.

Depois de reiniciar o Desktop, **Desconectado** significa que a supervisão foi interrompida. O estado do processo no sistema operativo pode ser desconhecido, por isso o Specrails não adota nem termina um PID antigo como se ainda lhe pertencesse. Apagar uma missão ou um projeto também remove o seu histórico de processos.
