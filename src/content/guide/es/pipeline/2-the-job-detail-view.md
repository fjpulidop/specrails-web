<!-- guide-revision: mission-first-v1 -->

# Inspecciona la ejecución antes de reintentar

El detalle de ejecución reúne pasos, logs, verificación y entrega. Empieza aquí cuando una implementación se detiene o necesitas entender el resultado.

## Localiza el fallo real

Lee el paso y su error antes de reiniciar. Distingue requisitos ausentes, cuota o autenticación, fallos de comandos, criterios incumplidos y conflictos de entrega. El último párrafo del modelo no sustituye al estado registrado.

Abre los logs y el diff del repositorio. Busca los comandos ejecutados, su resultado y las verificaciones omitidas. Los costes y tokens pueden ser estimados o no estar disponibles.

## Lee la tarjeta de fallo

Una ejecución fallida o detenida se abre en **Motivos del fallo**: una tarjeta de diagnóstico con la causa (tests fallidos, límite del proveedor, entorno, puerto en uso, tareas sin terminar, spec rechazada, bloqueo, tiempo agotado o desconocida) y, si se registraron, el paso y el intento en que se detuvo. Después aparecen hasta tres remedios, cada uno indicando qué hace con tu trabajo: **Continuar**, **Continuar a revisión**, **Editar la spec y relanzar**, **Arreglar el entorno** o abrir los logs en el punto del fallo. **Empezar de nuevo** está en el menú **⋯** y vuelve a ejecutar desde la base sin el trabajo de este intento.

**Continuar** conserva todo lo que hizo la ejecución y sigue en el mismo worktree como su siguiente intento. Cuando la causa se conoce y más trabajo puede resolverla, Specrails continúa una vez por su cuenta y lo registra como *Specrails continuó automáticamente*; nunca lo hace con credenciales, denegaciones de la política, límites de gasto o de uso, una detención que elegiste o el mismo fallo dos veces. Desactívalo en **Ajustes ▸ Proveedores de IA ▸ Continuar ejecuciones fallidas**.

Bajo la tarjeta, un **Análisis de IA** lee el log con el mismo proveedor y modelo y cita las líneas en las que se basa. Está marcado como lectura de IA y nunca sustituye al diagnóstico registrado; comprueba sus citas antes de actuar. Cuando el fallo lo causó el límite del proveedor, inícialo tú con **Analizar con IA**.

En las ejecuciones de loops, **Grafo de ejecución** dibuja el camino que siguió la ejecución (activa **Solo el camino recorrido** para ocultar el resto) y **Detalle del registro** muestra un bloque plegable por paso. **Repetir desde aquí** en un intento terminado inicia una ejecución enlazada exactamente desde ese punto.

## Continúa el trabajo correcto

Usa el remedio que ofrece la tarjeta para esa ejecución. No lances varias implementaciones idénticas porque tarde en reconectar una vista: comprueba primero el estado.

Una revisión debe conservar la spec congelada y su contexto de entrega. Para otro alcance, actualiza el backlog y lanza de nuevo. Conserva el identificador y los logs relevantes al [informar de un problema](/docs/settings-pipeline-telemetry-and-diagnostics).

## Interpretar el resultado de Implement

Con un runtime de Core que admita evidencia de aceptación, el resultado muestra cuatro
estados separados: implementación, validación, archivo y entrega. «Verificada con
excepciones» conserva las interpretaciones aceptadas y los checks complementarios
fallidos o no disponibles. «Pendiente del host» indica que Core no ha realizado la
entrega que corresponde al host, aunque el cambio ya esté archivado.

Abre **Evidencia, excepciones y tiempos por fase** para consultar decisiones,
referencias de aprobación, alcance y limitaciones de las mediciones, conclusiones de
revisión y tiempos registrados. Los checks obligatorios fallidos y los requisitos
sin resolver bloquean la aceptación. Un benchmark de Node no demuestra el rendimiento
de renderizado del navegador. Los cambios materiales requieren autorización previa
del usuario o del host; el reviewer puede aceptar interpretaciones menores dejando
constancia de su motivo e impacto.

El éxito de ejecución describe el proceso. Si el runtime informa de implementación
incompleta o validación bloqueada/pendiente, Desktop cierra el run como bloqueado y
no completa sus tickets. Con runtimes antiguos o no disponibles, la evidencia aparece
como no disponible: el éxito del proceso por sí solo no prueba la aceptación.
El resultado se registra al terminar; no revalida modificaciones posteriores.

Los contadores distinguen pasos ejecutados, evaluaciones del decider y turnos del
agente. Un Implement integrado puede tener un paso, cero evaluaciones y muchos turnos.
Se muestran tiempos e intentos por fase de Core cuando están registrados; el coste por
fase no está disponible porque el consumo se atribuye a pasos del loop. Los receipts
completos se reutilizan mientras sus entradas sigan vigentes: cada fase no necesita
repetir la misma suite completa.

## Reanudar la ejecución original

Las ejecuciones guardadas conservan su workflow, alcance de repositorios y contexto de entrega originales. Responde a una pregunta pendiente o aprueba explícitamente la operación mostrada. Tras una escritura interrumpida, revisa primero el diff del worktree y selecciona los intentos exactos que quieres recuperar. El nodo y el ámbito distinguen las ramas que pasaron por el mismo paso. Reanudar conserva la ejecución y su contabilidad.

La confirmación de cancelación indica que la solicitud quedó registrada; espera a que termine la ejecución antes de iniciar trabajo concurrente sobre ella. Los recibos de instrucciones distinguen una instrucción aceptada de otra consumida por un intento posterior del agente. Ningún recibo demuestra que el cambio solicitado haya terminado. Un coste desconocido no equivale a coste cero.

## Después de reiniciar un workflow

Tras una caída, reanuda el workflow guardado con su configuración y repositorios originales. Una escritura interrumpida exige seleccionar el intento exacto después de revisar el diff del worktree. Los pasos completados se conservan. Una llamada al proveedor cuya respuesta se perdió sigue contabilizada como interrumpida y con consumo desconocido; nunca se presenta como gratuita. Si los registros guardados no permiten demostrar la entrega original, la recuperación muestra un error y conserva el worktree.

Cuando un paso de decisión se detiene para preguntar, la reanudación reutiliza la decisión guardada y transmite la respuesta humana al siguiente paso. No vuelve a llamar al modelo para esa misma decisión. Un prompt pausado sí puede necesitar otro turno del modelo para aplicar tu respuesta.

## Conservación del historial

Las ejecuciones guardadas se conservan indefinidamente por defecto. En **Ejecuciones guardadas → Conservación del historial**, un proyecto puede conservarlas entre 1 y 3650 días. Nada se borra en segundo plano: guarda la política, elige **Previsualizar limpieza** y revisa cada ejecución y su motivo antes de **Eliminar historial caducado**. Una ejecución sigue protegida mientras está activa, espera tu respuesta o aprobación, tiene una escritura interrumpida, una entrega abierta o un fork que aún depende de ella. Solo se elimina el historial de ejecución dentro del almacenamiento de Specrails del proyecto; tu repositorio, los worktrees, el log del job y los registros de coste se conservan. Una ejecución caducada aparece como **Caducado** y ya no se puede reanudar ni bifurcar. Las versiones de Core que aún usa una ejecución conservada nunca se eliminan.
