<!-- guide-revision: mission-first-v1 -->

# Borradores, contratos y alcance congelado

Los borradores son planificación editable. Una implementación admitida conserva una instantánea de la spec y sus repositorios para que una edición posterior no redefina el trabajo en curso.

## Revisa antes de lanzar

Los borradores aparecen en el board con una píldora **Borrador** y pueden no tener prioridad todavía; nunca se eliminan automáticamente. La Contract Layer opcional añade cinco secciones a una spec: contrato de nombres, formas de datos, máquina de estados, invariantes y lista de archivos que tocar. Añádela desde Quick, desde los preajustes Max o Desktop de Explore, o más tarde desde el detalle de la spec, donde una insignia muestra cuántas secciones aplican.

Recoge interfaces, datos, invariantes y criterios de aceptación cuando sean relevantes. Prioriza requisitos precisos frente a una lista larga de archivos supuestos. El agente debe contrastar las relaciones con el código.

Guarda la selección de repositorios en la spec. El lanzamiento puede añadir repositorios necesarios, pero no debe omitir silenciosamente un objetivo exigido por el contrato.

## Revisa de forma deliberada

Editar el backlog durante una ejecución cambia el trabajo futuro, no su petición congelada. Usa **Pedir cambios** en la entrega, o añade una adenda a la spec, para continuar la implementación revisada con el contexto original y una corrección explícita.

Para otro alcance, actualiza la spec e inicia una ejecución nueva. Contrasta el resultado con el contrato guardado y las [evidencias de entrega](/docs/missions-review-and-delivery), no sólo con el último mensaje.
