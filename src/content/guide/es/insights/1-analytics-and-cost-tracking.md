<!-- guide-revision: mission-first-v1 -->

# Interpreta el consumo y los costes

El consumo ayuda a entender el flujo, pero cada proveedor ofrece evidencias distintas. Distingue valores reportados, estimaciones y datos no disponibles.

## Lee la página de Analíticas

La página **Analíticas** de un proyecto cuenta cada llamada de IA de ese proyecto: rails, loops y jobs, redacción de specs, resúmenes de archivos, análisis de fallos y los turnos de misión e Intent fijados al proyecto. Las misiones sin proyecto fijado solo cuentan en la vista de todos los proyectos. Cada llamada pertenece a una de cinco categorías que explican en qué se gastó: **Implementación**, **Misiones**, **Specs**, **Código** y **Soporte**.

La página va del total del periodo (con la variación respecto al periodo anterior) a dónde fue el dinero, una línea temporal diaria, los límites de gasto, motores y modelos, tus diez specs más caras y la tabla en bruto de llamadas. Los filtros de periodo, categoría y motor se guardan en la URL, así que puedes añadir una vista filtrada a favoritos. **Exportar** descarga un resumen o las filas en bruto en CSV o JSON, respetando los filtros. El coste propio de una spec aparece bajo su título y enlaza a Analíticas filtrada por ella. **Analíticas de todos los proyectos**, en la barra lateral, muestra todos los proyectos juntos.

## Compara lo comparable

Revisa proveedor, modelo, duración, tokens y coste cuando estén disponibles. Un importe ausente no significa ejecución gratuita. El coste estimado (de motores que no lo reportan) se marca como tal, y cuando todos los motores están en un plan de suscripción, el total es una estimación equivalente a la API, no dinero cobrado. Las suscripciones, límites de cuenta y cargos de herramientas externas son independientes del historial local de Specrails.

Compara ejecuciones con alcances y criterios de aceptación similares. Incluye reintentos y revisión: un primer intento barato puede encarecer el resultado final. Las ejecuciones fallidas y abortadas quedan fuera de las medias de coste, pero cuentan en el total de ejecuciones y en la tasa de fallos.

## Fija límites de gasto

Todos los topes se editan en **Analíticas ▸ Presupuesto**: límites diarios, semanales y mensuales por proyecto y para toda la app, y un tope flexible por ejecución que se detiene y pregunta antes de superar un importe. Los días y semanas siguen tu hora local. Cuando se alcanza un límite, la cola se pausa, los rails no se lanzan y un loop en curso se aparca entre pasos; la bandeja Pendientes ofrece **Subir límite**. Un loop detenido solo por el límite diario se reanuda por sí mismo cuando empieza el nuevo día.

El tope por ejecución se comprueba antes de cada paso de IA frente a lo que ese paso suele costar, así que un paso que cueste mucho más de lo habitual puede llegar a superarlo. El panel también muestra una proyección a fin de mes y una simulación que recalcula el uso reciente con otro modelo; ambas son estimaciones. Con un plan de suscripción muestra turnos y límites del plan en lugar de dólares.

## Investiga un límite

Lee el error real de cuota o autenticación. Los límites pueden compartirse entre aplicaciones y conversaciones. No relances trabajo repetidamente para comprobar si se han restablecido: la barra de estado y **Ajustes ▸ Uso de suscripciones** muestran cada ventana y su hora de reinicio.

Conserva el identificador y los diagnósticos relevantes si una cifra parece incoherente. Evita publicar prompts, credenciales o contenido ajeno al problema.
