<!-- guide-revision: mission-first-v1 -->

# Crea una spec con Quick o Raw

**Intent** es el primer modo de Añadir spec y el que se abre por defecto: describe el problema y pulsa **Escribir el intent y una spec**, y una sola pasada escribe el [intent](/docs/missions-intent-mode) y la spec derivada de él. Quick, Explore y Raw siguen ahí para cuando prefieras otro camino.

Quick convierte una petición concreta en un borrador revisable. Raw permite escribir la especificación directamente sin llamar a un modelo para redactarla.

## Empieza por un resultado comprobable

Abre Añadir spec en el proyecto activo. En Quick, explica quién necesita el cambio, qué debe ocurrir y cómo lo comprobarás. Añade restricciones y selecciona los repositorios objetivo. Envía la petición y espera el borrador; un pequeño aviso muestra el tiempo transcurrido y ofrece **Ver** cuando está listo.

Por defecto, Quick escribe solo a partir de tu descripción. El control deslizante de contexto le permite leer antes tus specs existentes, tus specs de OpenSpec o todo el código; tarda más, pero ancla la spec en código real. Adjunta maquetas o briefs cuando ayuden. **Enriquecer con Contract Layer** añade nombres exactos, formas de datos, invariantes y los archivos que hay que tocar; está desactivado por defecto y se recuerda por proyecto.

Revisa título, descripción, criterios de aceptación y alcance. Corrige las suposiciones inventadas antes de guardar. Un error de generación permite reintentar; no equivale a un guardado correcto.

## Separa crear de ejecutar

Guardar añade la spec al backlog compartido. Lanzar la implementación es otra acción, con su loop y configuración. El alcance guardado será la referencia de la ejecución.

Si quedan decisiones de diseño, continúa en [Explore](/docs/specs-add-spec-explore-mode). Si ya hay un contrato acordado, pégalo en Raw y revisa los mismos campos.
