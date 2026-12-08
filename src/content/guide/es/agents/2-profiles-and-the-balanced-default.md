<!-- guide-revision: mission-first-v1 -->

# Usa los perfiles de forma deliberada

Los perfiles distribuyen capacidades de modelo entre roles. Son útiles cuando el proveedor y el flujo instalado los admiten.

## Comprueba la configuración efectiva

Los perfiles están en la pestaña **Agentes ▸ Perfiles** del proyecto. Si no creas ninguno, el proyecto usa un perfil `default` con los tres roles base. Un rail usa el perfil elegido en su cabecera, después tu perfil por defecto personal para el proyecto y, por último, `default`; la elección se congela al lanzar, así que cambiar un perfil nunca reescribe una ejecución ya iniciada.

Revisa el perfil que muestra Specrails, sin asumir que un valor por defecto antiguo sigue vigente. Un perfil equilibrado intenta repartir el trabajo, pero no predice la complejidad ni el coste de un cambio.

Claude tiene rutas con perfiles. Codex ofrece sus propios controles de modelo y capacidades, y los motores locales no usan perfiles ni roles personalizados. El nombre de un perfil no garantiza qué modelo utiliza cada llamada interna.

## Compara una tarea real

Conserva la spec y sus criterios para comparar resultados, correcciones y consumo medido. La pestaña **Uso** muestra cuántas ejecuciones usaron cada perfil. Una llamada más barata puede producir más reintentos. Ajusta sólo los roles que lo necesiten y comprueba la configuración antes de lanzar.

Continúa con [modelos por agente](/docs/agents-customizing-models-per-agent).
