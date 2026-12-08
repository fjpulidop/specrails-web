<!-- guide-revision: mission-first-v1 -->

# Encola, guía e interpreta los checks

Puedes preparar el siguiente mensaje mientras trabaja el agente o guiar expresamente la invocación activa. Enviar y detener son acciones separadas.

## Encola o guía

Enviar durante una ejecución deja el mensaje para el siguiente turno. Los pendientes ofrecen **Guiar**, borrar y **Editar**. Con el compositor vacío, **↑**/**↓** también recorre la cola para que edites un mensaje encolado en su sitio; al borrar uno aparece **Deshacer** durante unos segundos. La edición usa el compositor para conservar referencias, adjuntos y borrador. Cuando la entrega ya está en curso, esas acciones se deshabilitan para no cambiar una entrada que el agente puede haber recibido.

Con Claude y Codex, Guiar utiliza el canal nativo del proveedor. Las otras vías compatibles entregan en puntos seguros del MCP de Specrails; si no llegan a tiempo, continúan en un turno posterior. Guiar no cancela retroactivamente una acción que ya ha empezado.

## Interpreta los recibos

| Icono | Significado |
| --- | --- |
| Un check gris | **Enviado al agente**: preparando la entrega |
| Dos checks grises | **Entregado al agente**: el transporte confirmó la entrega |
| Dos checks verdes | **Leído por el agente**: el agente ha confirmado expresamente su lectura |

Pasa el ratón o enfoca el recibo para ver su explicación. Una respuesta posterior no demuestra automáticamente que se leyera la corrección. **Entrega no confirmada** no se repite en silencio: revisa el mensaje antes de decidir qué enviar otra vez.

Usa Detener cuando realmente quieras detener la invocación.
