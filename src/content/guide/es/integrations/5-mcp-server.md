<!-- guide-revision: mission-first-v1 -->

# Da al agente herramientas con contexto

Specrails MCP ofrece herramientas estructuradas de contexto, specs, rails, loops, entregas y observación. El agente de la misión las utiliza para operar con estados registrados, y asistentes externos como Claude Code o Codex pueden usarlas para manejar Specrails desde fuera de la app.

## Conecta Claude Code o Codex

Specrails MCP está activado por defecto. Abre **Ajustes ▸ MCP** y pulsa **Conectar** junto a Claude Code o Codex, o escribe un comando en una terminal:

```bash
specrails-desktop mcp connect --client claude   # o codex
```

Specrails se añade a la configuración del propio cliente, guarda una copia del archivo, no escribe ningún token de acceso y comprueba la conexión al momento. Repetirlo no hace daño. Después abre una sesión nueva de Claude Code o Codex. **Copiar comando** muestra el comando del propio cliente si prefieres lanzarlo tú. Para otros asistentes, usa **Copiar configuración**.

`specrails-desktop mcp status` muestra qué clientes están instalados y conectados. Si algo no funciona, ejecuta `specrails-desktop mcp doctor`. Revisa la app, el archivo del token de acceso, el puente y el Node que lo ejecuta, la entrada de cada cliente y una conexión real, y da la solución de cada problema. No cambia nada. Tras actualizar Node, vuelve a pulsar **Conectar** si tu asistente dejó de encontrar Specrails.

## Decide qué puede hacer un asistente

**Ajustes ▸ MCP** somete a los asistentes conectados a cuatro niveles de permiso. **Lectura** está siempre activado; **Escritura**, **Lanzar IA** (lanzar rails y ejecuciones que cuestan dinero) y **Destructivo** están activados por defecto, y puedes desactivar cualquiera. Una llamada que necesita un nivel desactivado se rechaza con un mensaje que lo nombra. Estos niveles solo rigen a los asistentes externos; el agente de la misión tiene sus propios niveles de permiso.

**Preguntar antes de gastar** (en el mismo panel) es el importe a partir del cual un asistente debe preguntarte antes de iniciar trabajo de pago; las fusiones, las pull requests y los borrados siempre preguntan. Con **Herramientas MCP simplificadas** activado (por defecto), los asistentes reciben un conjunto compacto de 15 herramientas, como `specrails_overview`, `specrails_inbox`, `specrails_specs`, `specrails_rails`, `specrails_runs` y `specrails_wait`, con pasos siguientes sugeridos y respuestas en tu idioma. Las misiones de Specrails siempre usan este conjunto.

Cada decisión te llega como un menú breve con la opción recomendada en primer lugar. Antes de cualquier acción irreversible, o de trabajo de pago por encima de tu límite, el asistente muestra una vista previa y pregunta; tu sí solo vale para esa acción concreta. El servidor MCP vive dentro de la app y solo escucha en tu equipo, así que Specrails debe estar en ejecución; cerrar la ventana lo mantiene funcionando en la bandeja del sistema.

## Exclusivamente para agentes: conecta tu cliente

Cuando una persona pida al agente conectarse, consulta el [procedimiento de conexión MCP para agentes](https://specrails.dev/for-agents/mcp.md). Cubre la conexión con un comando, el registro manual para Claude Code y Codex, la verificación y la resolución de problemas. La versión web es Markdown y no necesita JavaScript.

Mantén Specrails en ejecución. Ningún token va en la configuración del cliente. Registrar no demuestra conexión: completa `initialize`, `tools/list` y una llamada de solo lectura, como `specrails_overview` con `{"action":"app"}`.

## Mantén el alcance de las referencias

El proyecto lógico posee el backlog. Los identificadores de repositorio seleccionan carpetas de código; una spec o ejecución coordinada puede incluir varias. La misma ruta en dos repositorios no es la misma referencia.

Prefiere las herramientas coordinadas de rails y loops para implementar entre repositorios. El lanzamiento directo de jobs se limita al principal y exige seleccionarlo explícitamente en proyectos múltiples; no sirve para modificar cualquier secundario.

## Dirige un Intent

Un agente puede llevar un Intent completo por MCP. `intent_start` envía su mensaje como primer turno. `intent_add_repository` añade un repositorio al Intent e `intent_launch_order` registra el orden entre las PR de los repositorios. `intent_hand_off` e `intent_relaunch` aceptan `options.verifyInCi` para dejar la verificación a la CI cuando una comprobación no puede ejecutarse aquí. La vista previa de **Entregar** nombra los repositorios que no tienen comprobación.

## Lee el resultado

Disponer de una herramienta no demuestra éxito. Lee sus errores e identificadores. Consulta el inventario actual en lugar de deducir IDs, rutas o capacidades de una conversación antigua.

La conexión activa puede entregar mensajes promovidos con [Guiar](/docs/missions-steering-and-receipts) en límites seguros entre herramientas cuando no existe entrega nativa. Esto no interrumpe una operación ya iniciada.
