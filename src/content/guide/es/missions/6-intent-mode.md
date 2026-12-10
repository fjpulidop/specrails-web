<!-- guide-revision: mission-first-v1 -->

# Intent: di el problema, no la solución

**Intent** es la forma de empezar un trabajo en Specrails. En lugar de escribir una solución, escribes el **intent**: el problema, el resultado que buscas, cómo sabrás que funcionó, a quién y a qué afecta, los límites y lo que nadie sabe todavía. Specrails deriva la spec a partir de él y tú revisas la spec en lugar de escribirla. (Intent es el nuevo nombre de lo que antes se llamaba Flow, y conserva todo lo que Flow hacía.)

## El intent

Un intent tiene seis partes y ninguna para la solución:

| Parte | Qué contiene |
| --- | --- |
| **Problema** | Qué falla hoy, para quién y cuándo duele |
| **Resultado buscado** | Qué es cierto cuando se resuelve, con una hipótesis opcional |
| **Cómo sabremos** | Señales observables; se convierten en criterios de aceptación |
| **A quién y a qué afecta** | Personas, pantallas o sistemas |
| **Restricciones** | Límites que toda solución debe respetar |
| **Preguntas abiertas** | Lo que nadie sabe todavía; los agentes lo investigan en lugar de adivinar |

Si nombras una solución («añade una caché Redis»), el intent conserva para qué sirve («la API responde en menos de 200 ms») como resultado. Tu solución pasa a ser una restricción si la exiges, o una pregunta abierta si es una opción más. Un intent se queda en Specrails y nunca se envía a Jira.

## De dónde sale un intent

- **En una misión.** Cuando describes un trabajo, el agente te entrevista sobre los usuarios, los límites y cómo sabrás que funcionó, y muestra una tarjeta **Intent** con todas las partes y, si la petición es ambigua, dos lecturas de ella. Pulsa una lectura o responde con tus palabras; cada pregunta abierta puede responderse en la propia tarjeta. Cuando el intent está acordado, la tarjeta indica **Acordado** y pregunta **¿Cómo quieres continuar?**. Para saltarte el paso del intent en una misión, envía `#noframe`; `#frame` lo vuelve a activar.
- **En Añadir spec.** **Intent** es el primer modo y se abre por defecto. Describe el problema, pulsa **Escribir el intent y una spec** y revisa ambos. Consulta los [modos de Añadir spec](/docs/specs-specs-and-the-backlog).
- **En cualquier spec.** El intent aparece sobre la descripción en el detalle de la spec, donde puedes editar cada parte; una spec sin intent ofrece **Añadir intent**.

Todo agente que trabaja en la spec recibe primero el intent, como fuente de verdad del porqué y del resultado, nunca del cómo. Cuando un rail entrega una spec con intent, se escribe como `intent.md` en el cambio OpenSpec, de modo que vive en Git junto al código.

## Explorar o Delegar

Un intent asentado ofrece dos caminos iguales. Ninguno es el recomendado; decides tú.

- **Explorar** lo construye contigo un agente en una sesión Intent aislada. Cuando el resultado es el bueno, un rail deriva la spec de lo que construisteis. Úsalo cuando la forma aún no está clara: algo exploratorio o visual.
- **Delegar** hace que el agente escriba la spec a partir del intent. La revisas y un rail la construye con [Implement](/docs/pipeline-rails-and-jobs). Úsalo cuando lo que quieres ya está claro.

## Inicia una sesión Intent

Elige **Explorar**. Se abre la confirmación **Explorar con el agente**: Specrails crea un worktree aislado en su propia rama de Intent donde el agente puede escribir código, y tu rama principal no se toca. Pulsa **Empezar a explorar**. Una spec provisional con tu intent aparece en el board con la etiqueta **En Intent**; haz clic para volver a la misión.

También puedes explorar cualquier spec existente: elige **Explorar con el agente** en el menú de la spec en el board, en el detalle de la spec o en una tarjeta de lanzamiento de rail. La misma confirmación muestra la spec, su intent, el motor y, en un proyecto con varios repositorios, un selector de **Repositorio**. La propia spec pasa a **En Intent** (no se crea ninguna provisional). **Descartar** la devuelve exactamente como estaba; tras la entrega, la spec se reescribe a partir de lo construido y su texto original se conserva como comentario.

## Trabaja en varios repositorios

Un Intent puede trabajar en varios repositorios del proyecto. La tarjeta del intent los nombra («Trabaja en A, B, C») y el agente puede añadir otro repositorio cuando lo necesita.

- Cada repositorio tiene su propio worktree, y todos están en la misma rama. El agente solo escribe dentro de ellos.
- El orden de lanzamiento se registra como dependencias entre los PR de los repositorios (A → B, o A & B → C) y se muestra por oleadas, como «A → B & C».
- Cada repositorio tiene su propio cambio OpenSpec.

Consulta [un proyecto, varios repositorios](/docs/getting-started-multiple-repositories).

## Mantén el control mientras construyes

Una barra sobre el compositor muestra la rama del worktree, los archivos cambiados con líneas añadidas y quitadas, y el coste real facturado por el proveedor (nunca una estimación).

- **Ver cambios** lista cada archivo cambiado con su estado y sus +/−, en todos los repositorios, medido desde el commit en el que empezó el Intent.
- **Pausar Intent** detiene al agente y conserva el worktree y la spec. La misión ofrece entonces **Reanudar Intent**, incluso tras reiniciar la app.
- **Descartar** elimina el worktree, su rama y la spec provisional, tras una confirmación. Una spec que ya existía vuelve exactamente como estaba.
- **Interrumpe cuando quieras**: escribe mientras el agente trabaja y tu mensaje interrumpe el paso actual.
- **Prueba la app**: cuando hay algo que probar, el agente ofrece **Iniciar la app**, **Iniciar y exponer en la red local** o **Ahora no**. Mientras está en marcha, **Vista previa** la abre; se ejecuta desde la copia del Intent, y Specrails la detiene cuando pausas, descartas o entregas.

Intent solo escribe dentro de sus worktrees, uno por repositorio; fuera de Intent, las misiones son de solo lectura. Una misión tiene un Intent a la vez.

## Entregar

Cuando el resultado te convence, pulsa **Entregar**. Se rechaza mientras no se haya construido nada, es decir, mientras no haya cambiado ningún archivo en ningún repositorio. La fila dice **Listo para convertirse en un PR** y se abre la tarjeta **Convierte este Intent en un PR revisado**, con rail, motor, modelo y esfuerzo ya elegidos. Ajústalos si quieres y pulsa **Lanzar**, o **Todavía no** para volver. Si se alcanza el límite de revisión o un presupuesto, la línea lo indica y no se lanza nada.

El rail deriva la spec y el cambio OpenSpec de lo que construiste, los verifica y revisa, archiva el cambio y entrega como cualquier ejecución. La tarjeta de entrega aparece en la misión, y el [paquete de revisión](/docs/missions-review-and-delivery) muestra cuánto del cambio explica la spec derivada. Si la ejecución falla por una causa técnica, el trabajo vuelve al Intent intacto.

Con varios repositorios, **Entregar** congela todos los worktrees y lanza una sola entrega para el grupo, con un PR por repositorio. Cada descripción de PR incluye un bloque «Part of a multi-repository change» que lista los repositorios hermanos con los enlaces a sus PR y «Merge after: …». Si la ejecución tiene éxito, el cambio OpenSpec de cada repositorio se archiva y sus specs se fusionan; un cambio que no se puede archivar sigue activo en ese PR. **Volver a Intent** y **Relanzar** funcionan para todos los repositorios.

## Cuando una comprobación no puede ejecutarse aquí

Una ejecución verifica el cambio con los comandos de verificación del proyecto o, si no los hay, con la comprobación que detecta en cada repositorio (un script de test en package.json, pytest, go test o cargo test). También ejecuta los comandos que propone el tasks.md del cambio.

Cuando una comprobación no puede ejecutarse en esta máquina, por ejemplo porque no hay ninguna, falta una toolchain o un registry privado responde 401, la ejecución se detiene en la comprobación y dice qué añadir. No falla con un error críptico.

Si tu CI ejecuta esas comprobaciones, abre **Cambiar cómo** en la tarjeta de **Entregar** y activa **Dejar la verificación a la CI si una comprobación no puede ejecutarse aquí**. Está desactivada por defecto.

- Una comprobación que no puede ejecutarse aquí ya no detiene la ejecución. La ejecución pasa a la revisión, donde el revisor lee el código y los tests, y después archiva el cambio y entrega.
- Las comprobaciones que sí pueden ejecutarse siguen decidiendo.
- El paquete de revisión avisa de que el cambio no se verificó en local y pide revisar la CI del PR antes de fusionar. La descripción del PR empieza con «Not verified locally.»
- **Relanzar** conserva tu elección.

Cuando una ejecución vuelve porque una comprobación no pudo ejecutarse, el agente del Intent te ofrece esta opción.

## Jira solo en la entrega

Nada llega a Jira mientras estás en Intent ni si lo descartas. En proyectos conectados a [Jira](/docs/integrations-jira-integration), la incidencia se crea solo cuando la entrega llega a revisión, ya completa con la spec derivada.

## Requisitos

Intent necesita que el Specrails Core integrado en Desktop lo soporte. Si **Empezar a explorar** está desactivado, la tarjeta lista lo que falta; actualiza Specrails Core desde **Ajustes de Desktop → Actualizaciones → Specrails Core**. El coste de Intent aparece en Analítica como superficie propia, **Intent**.
