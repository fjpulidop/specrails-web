<!-- guide-revision: mission-first-v1 -->

# Usa la conversación de misión

La conversación de misión es el lugar principal para trabajar con Specrails. Reúne contexto, referencias, herramientas y decisiones de entrega, mientras Board permite organizar directamente el trabajo.

## Empieza por la intención

Describe resultado y restricciones. Pide investigación si la implementación no está clara y revisa una spec antes de lanzar trabajo importante. Usa `@` para contexto y `#` para specs u otras referencias; el selector prioriza las specs. `@rail-N` referencia un rail con sus specs y su estado.

Las referencias conservan el lugar donde las insertas. Comprueba el repositorio si añades archivos con rutas similares. Los números de spec y los ids de ejecución de las respuestas del agente son clicables.

## Fija el nivel de permiso del agente

El nivel junto al compositor decide qué puede hacer el agente; pulsa **Shift+Tab** para cambiarlo. Cada nivel incluye los anteriores:

| Nivel | Qué puede hacer |
| --- | --- |
| **Observa** | Solo leer; no cambia nada |
| **Edita** | Crear y editar specs, ajustes y configuración de rails (reversible) |
| **Opera** | Lanzar trabajo de IA que cuesta dinero |
| **Autónomo** | Eliminar y detener cosas (irreversible) |

Si una acción necesita un nivel superior, el agente se detiene y lo nombra. Subir a **Autónomo** siempre pide confirmación; bajar es inmediato.

## Mantén el control durante el trabajo

Enviar durante un turno deja el mensaje en cola por defecto. Usa **Guiar** para entregarlo al agente activo sin detenerlo, o edita y elimina los que sigan pendientes. Detener es una acción independiente.

El **Plan de trabajo** sigue en directo la lista de tareas del propio agente, paso a paso: la lista de tareas de Claude o el plan de Codex. Cuando el agente lanza trabajo, una franja sobre el compositor sigue la ejecución (qué está haciendo, el tiempo y el coste real hasta el momento) y ofrece la única acción que necesita de ti. Las acciones que inician una nueva ejecución de pago o que ven otras personas abren la tarjeta de la ejecución para que confirmes allí.

Un anillo junto al compositor muestra cuánto se ha llenado el contexto del proveedor. Desde su ventana emergente, **Empezar de cero con un resumen** inicia una nueva sesión del proveedor que solo conoce un resumen escrito de la misión; el historial se conserva.

## Organiza y reutiliza misiones

Haz clic derecho en una misión de la barra lateral para **Vista dividida**, **Abrir a la derecha** o **Abrir debajo**, o arrastra una junto a otra. El menú **Dividir y organizar paneles** de cada panel lo mueve, intercambia, maximiza o cierra; cerrar un panel nunca detiene la misión. **Archivar** deja una misión terminada en solo lectura hasta que la **Restaurar**; las misiones eliminadas se conservan en **Eliminados recientemente** durante 30 días.

Selecciona texto en una conversación para **Preguntar sobre esto** (una pregunta aparte que no se guarda), **Añadir a la misión** o **Empezar una misión aparte**, desde cero o como bifurcación con el contexto de la conversación.

## Sub-agentes y conectores

Algunos proveedores pueden delegar partes de una tarea en sub-agentes que trabajan en paralelo. Están activados por defecto y multiplican lo que cuesta una petición: desactívalos por proyecto en **Ajustes del proyecto ▸ Sub-agentes** y elige en **Ejecutar sub-agentes con** si los ejecuta la propia CLI de la misión u otro proveedor y modelo. Los sub-agentes en marcha aparecen como una línea compacta bajo la respuesta que los lanzó.

Las misiones también pueden usar los conectores y servidores MCP que ya configuraste en cada proveedor. **Ajustes ▸ Proveedores de IA ▸ Conectores en las misiones** los lista; desactiva los que tus misiones no necesiten, porque cada uno puede añadir tokens a cada petición. **Medir tamaños** estima ese coste. Un cambio se aplica en el siguiente turno.

Empieza por [tu primera misión](/docs/missions-first-mission) y continúa con [recibos y Guiar](/docs/missions-steering-and-receipts) y [entregas](/docs/missions-review-and-delivery).
