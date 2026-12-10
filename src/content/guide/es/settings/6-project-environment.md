<!-- guide-revision: mission-first-v1 -->

# Da a las ejecuciones el entorno que necesitan

Algunos proyectos necesitan credenciales o archivos locales al ejecutarse, por ejemplo un token para un registry privado de paquetes. Los rails y los loops se ejecutan en worktrees aislados, así que dales lo que necesitan de forma explícita en lugar de hacer commit de secretos.

## Nombra las variables

En **Ajustes del proyecto ▸ Entorno**, añade los **nombres** de las variables de entorno que necesitan tus ejecuciones. Specrails guarda solo los nombres, nunca los valores. Cuando empieza una ejecución, lee cada nombre del entorno con el que se inició la app; una app abierta desde el Dock o el Finder no incluye los `export` de tu perfil de shell, así que Specrails también lee los nombres que faltan desde tu login shell. Guarda el valor real en tu perfil de shell, no en el repositorio.

Cada nombre muestra su estado:

| Estado | Qué hacer |
| --- | --- |
| **Heredada** | Nada: la app se inició con ella |
| **Del login shell** | Nada: Specrails la leyó de tu login shell |
| **No definida** | Añade un `export` para ella a tu perfil de shell |
| Shell agotó el tiempo o fallo al leer el shell | Acelera o corrige el perfil, o inicia Specrails desde una terminal |

Después de corregir tu perfil, elige **Comprobar de nuevo**; no hace falta reiniciar. Una ejecución que empieza con un nombre sin resolver arranca igualmente, y su log nombra la variable una vez. Los valores nunca se muestran en la app, en los logs ni en las herramientas MCP. En Windows, Specrails usa solo el entorno con el que se inició.

## Copia los archivos .env en las ejecuciones

**Copiar los archivos .env de este proyecto en las ejecuciones** (desactivado por defecto) copia los archivos `.env` ignorados de cada repositorio en el worktree de cada ejecución, para que puedan ejecutarse los tests que los necesitan. Los agentes de esas ejecuciones pueden leer los archivos; nunca se incluyen en commits ni se muestran en las revisiones.

## Respeta las reglas existentes del proyecto

**Ajustes del proyecto ▸ Reglas** lista las comprobaciones que tu proyecto ya ejecuta (lint, comprobación de tipos, tests, CI) y las reglas escritas en archivos como `CLAUDE.md` o `AGENTS.md`, clasificadas en aplicadas, automatizables (**Crear spec** convierte una en spec) y solo humanas, que aparecen en cada página de revisión. **Comandos de verificación** fija los comandos que debe superar una ejecución. Ambos necesitan un Specrails Core que los admita; hasta entonces, el ajuste indica que actualices Core.
