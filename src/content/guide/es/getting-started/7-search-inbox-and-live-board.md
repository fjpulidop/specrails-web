<!-- guide-revision: mission-first-v1 -->

# Búsqueda, Pendientes y tablero en vivo

Tres lugares te ayudan a seguir varios proyectos a la vez: la paleta de comandos encuentra cosas y ejecuta acciones, la bandeja **Pendientes** lista lo que te espera y el tablero en vivo muestra todas las ejecuciones en una sola vista.

## Busca y actúa con ⌘K

Pulsa **Cmd+K** (**Ctrl+K** en Windows y Linux). Con la caja vacía, **Volver a** lista tus misiones y trabajos más recientes; **Cmd/Ctrl+1** a **6** abre uno directamente. Escribe para buscar misiones, proyectos, specs y trabajos recientes, o empieza con un prefijo para buscar en una sola fuente:

| Prefijo | Busca |
| --- | --- |
| `#` | Specs del proyecto abierto; `#12` encuentra la spec 12 |
| `@` | Misiones, por título y contenido de la conversación |
| `/` | Ajustes de Desktop y del proyecto, abiertos en el bloque correcto |
| `f:` | Archivos del proyecto abierto |
| `log:` | Un índice compacto de los logs de trabajos: comandos, nombres de loops, fases y diagnósticos de fallos |
| `?` | Páginas y encabezados de esta guía |
| `>` | Acciones: nueva spec, lanzar o mover una spec, abrir su revisión, entregar o pausar un Intent, cambiar de tema o de modo, ejecutar un loop, deshacer y más |

La búsqueda ignora mayúsculas y acentos. Las acciones solo aparecen donde funcionan, y cada una muestra su atajo de teclado.

## Atiende Pendientes

El botón **Pendientes** de la barra de título (**Cmd+Shift+I**, **Ctrl+Alt+I** en Windows y Linux) abre la bandeja **Pendientes**: revisiones listas para decidir, preguntas a las que un agente espera respuesta, ejecuciones fallidas o bloqueadas, ejecuciones pausadas por un límite de gasto, actualizaciones de Jira que no se pudieron sincronizar, hitos en pausa y tarjetas de misión que esperan tu decisión, agrupadas por proyecto.

Cada fila tiene un botón principal, como **Abrir revisión**, **Responder**, **Reanudar**, **Reintentar** o **Subir límite**. **Más acciones** ofrece **Posponer 1 hora**, **Posponer hasta mañana**, **Hecho**, **Marcar como leído** o **Marcar como no leído**, y silenciar el proyecto. Un elemento pospuesto o hecho vuelve por sí solo si cambia su estado.

## Sigue todas las ejecuciones en el tablero en vivo

Abre el **Tablero en vivo** desde la barra de título o con **Cmd+Shift+B** (**Ctrl+Shift+B**). **Por estado** muestra **Requiere atención** (los mismos elementos y el mismo recuento que Pendientes), **En curso** y **Terminado hoy**; **Por misión** agrupa las ejecuciones bajo la misión que las lanzó. Cada tarjeta muestra el estado de la ejecución, el paso, el motor, el tiempo transcurrido, el coste cuando se conoce y la misma acción principal que Pendientes. Filtra por proyecto, tipo o motor. En la aplicación nativa el tablero se abre en su propia ventana, así que puedes dejarlo en una segunda pantalla.

## Elige tus notificaciones

Specrails te avisa cuando algo te necesita: una pregunta o respuesta de una misión, una revisión lista, una ejecución fallida, bloqueada o detenida, un límite de gasto o un trabajo terminado. Si no estás en la app, recibes una notificación del sistema; en otra parte de la app, un pequeño aviso; si ya lo estás viendo, nada. Elige categorías, un sonido, la insignia del Dock o silencia un proyecto en **Ajustes ▸ Notificaciones**.
