<!-- guide-revision: mission-first-v1 -->

# Da forma a la spec en Explore

Explore combina una conversación con un borrador que se actualiza. Úsalo cuando la petición necesita investigación o decisiones antes de implementar.

## Resuelve la incertidumbre

Antes de que responda el agente, elige cuánto del proyecto puede ver: **Mínimo** (solo tu mensaje), **Ligero** (más tus specs), **Estándar** (más las specs de OpenSpec), **Amplio** (acceso de lectura al código), **Max** (Amplio más una pasada de Contract Layer) o **Desktop** (Max más los servidores MCP del proyecto y los que hayas aprobado). Cada nivel cuesta más. **Ajuste fino** permite ajustar las opciones a mano.

Describe el resultado y aporta referencias del proyecto. Pide al agente que inspeccione el comportamiento actual, identifique restricciones y compare opciones concretas. Responde a las preguntas que cambien el diseño; no aceptes un borrador largo sin revisar sus suposiciones.

El borrador puede evolucionar mientras conversas. Comprueba criterios, dependencias y repositorios después de cada cambio importante. Leer contexto de otro repositorio no autoriza automáticamente a modificarlo.

## Guarda un borrador coherente

Cuando el contrato esté listo, elige **Crear spec** (o **Actualizar spec** si estás refinando una existente). **Revisar** muestra primero la spec propuesta frente a la original. **Guardar como borrador** conserva la conversación como una spec en borrador que puedes reabrir más tarde con **Seguir editando**; minimizarla la aparca en el dock sin perder nada. Al reabrir o continuar un borrador deben conservarse sus campos, incluida la selección de repositorios.

Si divides una petición grande en specs o hitos, revisa el alcance y las dependencias de cada hija. Heredar el alcance sirve de punto de partida; no demuestra que todas necesiten todos los repositorios. Después elige un [loop de implementación](/docs/pipeline-rails-and-jobs).
