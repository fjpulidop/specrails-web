<!-- guide-revision: mission-first-v1 -->

# Explora los archivos y sus evidencias

El explorador **Código** y el panel **Archivos** de una misión son vistas de solo lectura. Sirven para comprender el código y los cambios registrados, no para editarlo.

## Empieza por el repositorio correcto

Selecciona repositorio, busca una ruta y abre el archivo. Por defecto, el árbol muestra los archivos que ha tocado la IA, marcados con chips de procedencia que los enlazan con la spec que los cambió; cambia a todos los archivos cuando necesites el árbol completo. La misma ruta en otro repositorio es otra referencia. Añade los archivos útiles a la misión para aportar contexto explícito.

Lee el código junto a su explicación. Un resumen en lenguaje llano sobre el código describe propósito, responsabilidades y relaciones visibles; el modelo, la fecha y la vigencia permiten valorar si sigue siendo válido. Regenera una explicación desactualizada cuando cambie el código. Los resúmenes y las explicaciones de cambios comparten un límite mensual que se fija en **Ajustes ▸ Código**.

## Sigue el trabajo registrado

La historia de construcción bajo el código lista cada spec y job que construyó el archivo; **Explicar este cambio** escribe una breve explicación de un cambio. La procedencia también funciona al revés: el detalle de una spec lista los archivos que tocó. Un diff registrado muestra la evidencia de ese job, no necesariamente todos los cambios del archivo. La ausencia de historial no equivale a un error de carga.

El código truncado o la falta de evidencias limitan la explicación. Comprueba el código real y sus relaciones antes de aceptar una inferencia. Usa el [detalle de ejecución](/docs/pipeline-the-job-detail-view) para el contexto de implementación y verificación.
