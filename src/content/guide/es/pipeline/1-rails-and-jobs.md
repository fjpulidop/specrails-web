<!-- guide-revision: mission-first-v1 -->

# Elige un loop y sigue su rail

Un loop define el proceso; un rail es el carril de ejecución; un job o run registra lo ocurrido. Las misiones pueden lanzarlos por ti y Board ofrece los mismos controles directamente.

## Elige el proceso adecuado

| Loop | Para qué sirve |
| --- | --- |
| Implement | Una spec acordada: planifica, implementa, revisa y verifica, corrigiendo fallos hasta que pasen las comprobaciones |
| Arreglar CI del PR | Una pull request cuya CI falla o entra en conflicto con su rama base; se inicia desde **Arreglar CI / conflictos** o desde una oferta de la misión |
| Personalizado | Tus pasos de IA, shell y decisión, incluidos los loops que añades desde la galería de **Plantillas** (por ejemplo Freestyle o SDD Quick) |
| Intent → Spec | Código que construiste en una [sesión Intent](/docs/missions-intent-mode): deriva la spec y el cambio OpenSpec, y después verifica, revisa, archiva y entrega |

Implement es el loop incluido que eliges para una spec. Arreglar CI del PR también viene incluido y se inicia desde una entrega o una pull request, no desde una spec. Specrails nunca pone un loop de la galería en un rail por su cuenta. Intent → Spec solo se lanza desde una sesión Intent, cuando pulsas **Entregar**; no aparece como un loop que puedas elegir para una spec.

Implement ejecuta todas las specs de un rail en una sola ejecución. Para avanzar en paralelo con specs independientes, repártelas en varios rails: cada rail respaldado por Git trabaja en su propio worktree aislado. **+ Añadir** en la cabecera de los rails crea otro carril, y **Lanzar todos** inicia todos los rails listos tras una única confirmación que indica el coste total.

## Comprueba antes de lanzar

Selecciona proveedor, ajustes de modelo compatibles y repositorios antes de empezar. Antes de lanzar, **Lanzar todos** comprueba el espacio libre en disco donde viven los worktrees, si cada motor y GitHub tienen sesión iniciada y cuánta cuota de suscripción queda; una comprobación fallida bloquea el lanzamiento hasta que la resuelvas. Un rail reservado o en cola no demuestra que el modelo haya empezado.

Cuando hay suficiente historial, el rail muestra cuánto suelen tardar las ejecuciones similares y, si el motor factura por uso, cuánto suelen costar, por ejemplo *Normalmente 6–9 min · 2–4 $ en ejecuciones como esta*. El rango sale de al menos cinco ejecuciones comparables en este proyecto; hasta entonces indica *Aún no hay suficiente historial*. Es una estimación, nunca una factura.

## Interpreta el resultado mediante evidencias

Sigue el paso activo, la verificación y los motivos de fallo. Un test de base correcto no demuestra que exista la función: la revisión debe comprobar también el comportamiento pedido. Los límites de iteración, tiempo y gasto detienen un loop que no puede completar el trabajo de forma segura.

Cuando una ejecución alcanza el límite de uso de un proveedor, se pausa en lugar de fallar y se reanuda sola cuando se reinicia el límite. Puedes elegir **Reanudar ahora**, **No reanudar sola** o, en un loop cuyos pasos ejecuta Specrails, **Continuar ahora con** otro proveedor. Un turno de misión que alcanza el límite deja una tarjeta con la hora de reinicio y nunca continúa por su cuenta.

Para detener un rail, usa **Detener** en su cabecera. Un [límite de gasto](/docs/insights-analytics-and-cost-tracking) diario, semanal o mensual pausa la cola por sí solo.

Una implementación terminada produce una [entrega revisable](/docs/missions-review-and-delivery). No automatiza por sí sola todas las integraciones o publicaciones.
