<!-- guide-revision: mission-first-v1 -->

# Conectores

Las misiones pueden usar los conectores y servidores MCP que configuraste en Claude o Codex. Empiezan activados, y algunos añaden miles de tokens a cada petición. **Ajustes ▸ Proveedores de IA ▸ Conectores en las misiones** los enumera: desactiva los que no necesites. **Medir tamaños** estima cuánto añade cada uno.

## Mira qué consume una misión

**Consumo**, junto al cuadro de mensaje, muestra los tokens y el coste de la misión, por agente: el agente principal y sus sub-agentes. Te avisa cuando la conversación ocupa la mayor parte de la ventana del agente. Cuando está casi llena, `/compact` (o **Empezar de cero con un resumen**) inicia una sesión nueva que solo conoce un resumen de la misión. Tu historial se conserva.

## Sub-agentes {#sub-agents}

Algunos proveedores reparten una tarea entre sub-agentes que trabajan en paralelo. Están activados por defecto, y cada uno suma al coste. Desactívalos en **Ajustes del proyecto ▸ Sub-agentes**, o elige ahí, en **Ejecutar sub-agentes con**, otro proveedor y otro modelo para ellos.

Desktop detecta los CLI instalados, como Claude Code y Codex. Cada tarea tiene sus propias opciones. Para los subagentes puedes usar el proveedor de la misión o elegir Claude o Codex en los ajustes del proyecto. La lista muestra los que Desktop detecta y conserva la selección guardada.

[Trabaja con varias misiones](4-custom-agents-catalog.md)
