<!-- guide-revision: mission-first-v1 -->

# Las specs y el backlog compartido

Una spec es el acuerdo duradero de un cambio. Aporta a la implementación algo más que un mensaje: un resultado, unos límites y evidencias que puedas revisar.

## Haz útil el contrato

Describe el problema, el comportamiento esperado, los criterios de aceptación, las restricciones y los repositorios afectados. Incluye ejemplos y casos de fallo. Indica lo que queda fuera para distinguir el trabajo necesario de las ideas relacionadas.

«Premium» describe la profundidad del contrato y su creación, no una garantía de que el modelo lo implemente bien. Revisa las suposiciones generadas y haz comprobable cada criterio importante.

## Organiza el board

Una spec pasa por **Borrador**, **Por hacer**, **En curso**, **En revisión**, **Hecho** y **Cancelado**, y tiene una prioridad de **Crítica** a **Baja**. El selector de estado del board muestra cada estado con un recuento en vivo, además de **Activas** (todo lo que sigue en marcha, la opción por defecto) y **Todos**. Busca con `/`, filtra por etiquetas (y por épica, sprint o estado de Jira en proyectos conectados a Jira) y guarda la disposición como una vista con nombre en **Vistas**.

Selecciona varias specs (`x`, Ctrl/Cmd-clic o Mayús-clic) para moverlas, etiquetarlas, priorizarlas, ponerlas en un rail, lanzarlas o eliminarlas a la vez. Eliminar, mover y reetiquetar ocurren al instante con un aviso **Deshacer** (o **Cmd/Ctrl+Z**); una spec eliminada se conserva en **Ajustes del proyecto ▸ Eliminado recientemente** durante 30 días.

## Itera con adendas

Cuando una spec ya tiene trabajo detrás y quieres más, añade una **adenda** en lugar de reescribir su descripción: una nota breve con un tipo (petición de cambio, comentario de revisión, aclaración o restricción). Las adendas abiertas viajan con el siguiente lanzamiento de la spec, de modo que la ejecución cambia solo lo que pediste, y el paquete de revisión indica si cada una se aplicó, se aplicó en parte o quedó bloqueada. Cada spec también puede listar lo que deja deliberadamente **Fuera de alcance**.

La pestaña **Cronología** de la spec cuenta toda su historia: ediciones y adendas, misiones, ejecuciones, eventos de pull request y veredictos de revisión, con el coste notificado y el estimado por separado. **Exportar traspaso** la escribe en Markdown o HTML.

## Conserva un único backlog

Misiones y Board comparten el backlog del proyecto. Una spec con varios repositorios sigue siendo una spec con una selección explícita; no se copia a otros backlogs. Sin esa selección se utiliza el repositorio principal.

Añadir spec se abre en **Intent**, el modo por defecto: describe el problema, no la solución, y Specrails escribe el [intent](/docs/missions-intent-mode) y la spec derivada de él para que la revises. Después usa [Quick](/docs/specs-add-spec-quick-mode) para una petición clara y concreta, [Explore](/docs/specs-add-spec-explore-mode) para resolver dudas o Raw para escribir el contrato. Revisa el borrador antes de guardar y lanzar.
