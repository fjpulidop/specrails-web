<!-- guide-revision: mission-first-v1 -->

# Revisa y entrega el cambio

Una implementación produce evidencias y una decisión de entrega. Revisa el diff real y la verificación de cada repositorio antes de llevar el trabajo a tu carpeta habitual o a una pull request.

## Distingue las acciones

Una ejecución terminada te pregunta una sola cosa: qué hacer con su resultado. La tarjeta muestra un botón principal para el siguiente paso (crear la PR, publicarla o verificarla) y **Revisar**, que abre el paquete de revisión. El resto queda en **Más acciones**.

| Acción | Qué comprobar |
| --- | --- |
| **Crear PR** / **Publicar** | Repositorio, rama base, diff y autenticación disponible en GitHub |
| **Integrar en local** | La rama de integración en este equipo; no necesita GitHub y la confirmas antes |
| **Cambiar a la rama** | La rama revisada y verificada se trasladará a la carpeta local de ese repositorio |
| **Descartar** | El resultado y su rama se eliminan tras tu confirmación |
| **Pedir cambios** | Se mantienen como referencia el alcance congelado original y la entrega anterior |

Specrails abre las PR como borrador y nunca las fusiona: la fusión la haces tú o tu equipo de revisión en GitHub. Hacer checkout no equivale a aceptar la spec compartida. Un worktree es una carpeta de trabajo aislada de Git; no es un espacio alojado en GitHub. Las acciones de entrega conservan el repositorio y la revisión para los que se prepararon.

**Integrar en local** no necesita un checkout limpio. Los cambios sin confirmar que no tocan los archivos entregados se quedan donde están; los que se solapan se guardan en un stash de Git con nombre y se restauran después. Si al restaurarlos hay conflicto, la integración se queda como está, el stash se conserva y la tarjeta ofrece **Restaurar mis cambios**. Con **Hacer push tras integrar en local** activado para el repositorio, la rama de integración también se sube a `origin`, nunca de forma forzada.

## Lee el paquete de revisión

El paquete tiene dos vistas. **Resumen** reúne el veredicto, las evidencias y los botones de decisión; empieza con **Qué mirar**, el breve resumen del revisor con los puntos más arriesgados, las rutas de código que ningún test ejercita y las comprobaciones que solo puede hacer una persona. **Cambios** lista cada archivo modificado con sus recuentos `+`/`−` y muestra su diff en vista **Unificado** o **Dividido**, con las notas del revisor bajo las líneas a las que se refieren. Selecciona líneas y elige **Pedir un cambio al agente** para guardar comentarios de revisión en la spec para su próxima ejecución; **Abrir en el editor** abre el archivo en el editor elegido en **Ajustes ▸ Código**.

**Merece un vistazo antes de aceptar** lista los puntos de atención. Primero aparecen las instalaciones de dependencias que fallaron, por ejemplo un registry privado que responde 401, porque las comprobaciones que las necesitan no se ejecutaron. Los recuentos de archivos de test cubren todos los repositorios del cambio. Si la ejecución [dejó la verificación a la CI](/docs/missions-intent-mode), el paquete indica que el cambio no se verificó en local: revisa la CI de la PR antes de fusionar.

Cada entrega también se comprueba contra su rama base tal como está ahora, en memoria y sin tocar tu checkout: puede indicar **Choca con main**, que colisiona con la entrega de otro rail o que la base ha avanzado desde que se creó la rama. Esto requiere Git 2.38 o posterior.

## Mantén la pull request en verde

Después de crear una PR desde una misión, la conversación ofrece **Vigilar y arreglar el CI de la PR #N**. Nunca empieza sola. Elige **Iniciar** y el loop integrado **Arreglar CI del PR** espera a los checks, corrige los que fallan, resuelve los conflictos con la rama base fusionándola, verifica en local y hace push a la misma PR hasta que los checks pasen. Nunca hace push forzado, debilita un check, fusiona ni cierra la PR; si no puede terminar, se detiene y explica por qué. Puedes iniciarlo más tarde con **Arreglar CI / conflictos** en la tarjeta de la PR.

## Resuelve una entrega bloqueada

Lee el conflicto o el aviso de estado desactualizado. Conserva tus cambios locales, resuelve el problema concreto y reintenta la acción pendiente. No borres un worktree solo para quitar la tarjeta: puede contener el trabajo que necesitas revisar.

En una spec con varios repositorios deben aceptarse todos, incluidos los resultados explícitos sin cambios. Los aceptados siguen registrados si falla otra integración. Comprueba el resultado: los tests de base o el resumen del modelo no demuestran por sí solos que la función esté implementada.

En un Intent con varios repositorios, fusiona en el orden de lanzamiento registrado. Fusionar o publicar un repositorio antes que aquellos de los que depende se rechaza con **Primero mergea los PRs de los que depende**; aun así puedes forzarlo tras confirmar, con **Forzar de todos modos**.
