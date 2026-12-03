<!-- guide-revision: mission-first-v1 -->

# Da al agente herramientas con contexto

Specrails MCP ofrece herramientas estructuradas de contexto, specs, rails, loops, entregas y observación. El agente de la misión las utiliza para operar con estados registrados.

## Conecta Claude Code o Codex

Specrails MCP está activado por defecto. Abre **Ajustes ▸ MCP** y pulsa **Conectar** junto a Claude Code o Codex, o escribe un comando en una terminal:

```bash
specrails-desktop mcp connect --client claude   # o codex
```

Specrails se añade a la configuración del propio cliente, guarda una copia del archivo, no escribe ningún token de acceso y comprueba la conexión al momento. Repetirlo no hace daño. Después abre una sesión nueva de Claude Code o Codex. **Copiar comando** muestra el comando del propio cliente si prefieres lanzarlo tú. Para otros asistentes, usa **Copiar configuración**.

Si algo no funciona, ejecuta `specrails-desktop mcp doctor`. Revisa la app, el archivo del token de acceso, el puente y el Node que lo ejecuta, la entrada de cada cliente y una conexión real, y da la solución de cada problema. No cambia nada. Tras actualizar Node, vuelve a pulsar **Conectar** si tu asistente dejó de encontrar Specrails.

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
