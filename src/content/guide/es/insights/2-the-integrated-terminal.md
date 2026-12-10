<!-- guide-revision: mission-first-v1 -->

# Usa el terminal del proyecto

El terminal integrado ofrece una shell local junto a la misión. Es una herramienta distinta del historial de procesos en segundo plano del agente.

## Ábrelo

Pulsa **Cmd+J** (**Ctrl+J** en Windows y Linux) o usa el conmutador del extremo derecho de la barra de estado. Puedes mantener hasta diez sesiones por proyecto, cada una en su propia pestaña, que puedes renombrar. Empiezan en la carpeta del proyecto con tu perfil de shell y siguen en marcha cuando ocultas el panel, cambias de pestaña o de proyecto; solo cerrar una sesión la termina. El estado del panel se recuerda por proyecto, y **Cmd+F** busca en el historial de salida.

## Confirma el directorio

Comprueba proyecto, repositorio y directorio antes de ejecutar. En un proyecto con varios repositorios, rutas similares pueden apuntar a código diferente. Una pestaña de terminal no sigue automáticamente al worktree de una entrega ni a cualquier selección de otra vista.

Usa los comandos de desarrollo y verificación del proyecto. Mantén visibles los servicios duraderos y detén el proceso que iniciaste cuando ya no haga falta.

## Observa los servicios del agente

Si se inició un servidor mediante las herramientas de la misión, abre [Procesos](/docs/insights-background-processes). Esa vista conserva logs acotados y la identidad aunque desaparezca el chip.

La salida puede contener datos o secretos. Revísala antes de copiarla o adjuntarla a otro servicio.
