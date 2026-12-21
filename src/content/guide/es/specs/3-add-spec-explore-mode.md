<!-- guide-revision: mission-first-v1 -->

# Compruébalo con un lector nuevo

Antes de guardarlo, Specrails da el Intent a un lector nuevo: otro modelo que no ha visto tu conversación, tal como lo recibiría un agente que lo construyera solo. El lector señala los criterios vagos, las partes del resultado que ningún criterio cubre y todo lo que tendría que adivinar. Puede sugerir dividir un Intent que contiene dos resultados independientes.

Cada señal aparece junto a lo que afecta. **Usar la sugerencia**, **Añadir como criterio**, reescríbelo tú, o elige **Así está bien**. Una señal que hace una pregunta tiene su propio hueco para responder: escribe tu respuesta o elige **Déjaselo al agente**. En los dos casos pasa a ser una de las preguntas abiertas. El agente de la conversación ve las mismas señales y puede ayudar a resolverlas. **Comprobar con un lector nuevo** lo lee de nuevo; después de la primera lectura, solo se lee lo que ha cambiado.

## Guárdalo

**Antes de poder guardarlo** enumera lo que falta: un título, un problema, un resultado, al menos un criterio, criterios a la espera de que los aceptes, preguntas ni respondidas ni dejadas al agente, y señales del lector sin resolver. Cuando no falta nada, **Guardar como Spec**.

Una Spec guardada recibe su número y aparece en el Tablero. Después constrúyela: **Construirla en vivo** o **Lanzar en un rail…**. Consulta [en vivo o solo](../pipeline/1-rails-and-jobs.md). O déjala guardada y constrúyela más tarde.

## Un plan de varias Specs

Para algo más grande, el agente puede presentar varios Intents en orden: un plan. Una franja sobre el cuadro de mensaje lo muestra (**Plan de N Specs**). Cada Intent se acepta, se lee y se guarda como cualquier otro. Cuando están todos guardados, el plan se puede lanzar como una [cadena](../pipeline/5-the-loop-builder.md).

[Del Intent a la Spec](../missions/6-intent-mode.md)
