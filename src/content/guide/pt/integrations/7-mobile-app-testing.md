<!-- guide-revision: mission-first-v1 -->

# Tapflow

O Tapflow transmite o iOS Simulator e os emuladores Android para dentro do Specrails. Com ele ativo, um agente que constrói uma Spec pode executar num dispositivo a app que constrói e os seus próprios testes. **Instalar** executa a configuração do Tapflow, que pode pedir a sua palavra-passe e instalar o Android SDK. Depois, **Ativar Tapflow** enquanto testa e **Desativar Tapflow** no fim; os dispositivos arrancam quando são precisos. Requer macOS em Apple Silicon.

## O catálogo

| Plugin | Âmbito | O que faz |
| --- | --- | --- |
| **Headroom AI** | Todo o Specrails | Envia os pedidos do Claude e do Codex por um proxy local que poupa tokens |
| **Tapflow** | Todo o Specrails | Executa simuladores de iPhone e emuladores Android, para que os agentes possam testar as apps móveis que constroem |
| **Jira** | Um projeto | Mantém as Specs de um projeto sincronizadas com um [quadro Jira](3-jira-integration.md) |
| **Serena** | Um projeto | Ajuda o agente a orientar-se no código por símbolos e referências, não só por texto |

Um plugin **Global** aplica-se em todo o lado. Um plugin de **Projeto** só afeta os projetos em que o configurar.

Cada cartão tem um botão: **Instalar**, **Gerir** depois de instalado, ou **Rever** quando algo precisa da sua atenção.

[Adicionar plugins](2-plugins.md)
