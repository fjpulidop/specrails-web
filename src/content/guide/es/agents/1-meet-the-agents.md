<!-- guide-revision: mission-first-v1 -->

# Comprende los roles de los agentes

Los roles permiten inspeccionar la implementación: planificación, desarrollo y revisión tienen responsabilidades distintas aunque los ejecute el mismo proveedor.

## Sigue los traspasos

El arquitecto (`sr-architect`) convierte el alcance en diseño y tareas. El desarrollador (`sr-developer`) modifica los repositorios seleccionados y verifica el resultado. El revisor (`sr-reviewer`) contrasta la implementación con la spec, el código y las evidencias.

El agente de la misión coordina el flujo exterior: inspecciona el proyecto, crea specs, lanza loops y presenta acciones de entrega. Esa conversación no equivale a las sesiones internas de los roles.

## Revisa evidencias, no etiquetas

La etiqueta «revisor» no demuestra que haya revisión. Busca la fase registrada, las comprobaciones y los hallazgos. El reintento debe continuar el trabajo pendiente con contexto acotado, no simular una sesión que ya no existe.

Todo agente que trabaja en una spec recibe primero su [intent](/docs/missions-intent-mode), como fuente de verdad del porqué y del resultado buscado; el revisor también juzga el trabajo frente a él.

Los roles proceden de Specrails Core, el motor incluido en Desktop, no de archivos de tu repositorio; **Agentes ▸ Catálogo** del proyecto muestra la definición vigente de cada rol. El flujo de Core que Desktop instaló en el proyecto y las capacidades del proveedor determinan cómo se ejecutan. Consulta la [configuración del proveedor](/docs/pipeline-picking-an-engine-per-rail) antes de asumir que todos usan los mismos subagentes.
