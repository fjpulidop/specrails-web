<!-- guide-revision: mission-first-v1 -->

# Conecta un proveedor de IA {#ai-providers}

Specrails funciona con la IA que ya tienes: un CLI de programación con la sesión iniciada en tu ordenador (Claude Code, Codex), o un modelo que ejecutas tú mismo. Tu cuenta del proveedor y su facturación siguen siendo tuyas.

## Conecta un CLI

1. Instala el CLI con sus instrucciones oficiales e inicia sesión con la cuenta que quieras usar.
2. Abre **Ajustes ▸ Proveedores de IA**. Specrails encuentra los CLI de este ordenador y muestra si cada uno tiene la sesión iniciada.
3. En cada misión, elige entre los proveedores del selector. El modelo y las opciones de esfuerzo dependen del proveedor.

Desktop detecta los CLI instalados, como Claude Code y Codex. Cada tarea tiene sus propias opciones. Para los subagentes puedes usar el proveedor de la misión o elegir Claude o Codex en los ajustes del proyecto. La lista muestra los que Desktop detecta y conserva la selección guardada.

Tener la sesión iniciada no garantiza cuota para la siguiente llamada. Si una llamada falla por el inicio de sesión o por una versión antigua, arréglalo antes de construir nada.

## Mira cuánto te queda del plan

La barra de estado muestra un anillo pequeño por proveedor que se llena a medida que usas tu suscripción. Haz clic para ver cada ventana de uso y cuándo se reinicia cada una. **Ajustes ▸ Uso de suscripciones** muestra lo mismo con más detalle. Las cifras incluyen lo que usas fuera de Specrails.

## Añade un motor local

Un motor local es cualquier servidor con un endpoint compatible con OpenAI.

1. En **Ajustes ▸ Proveedores de IA**, elige **Mostrar conexiones de proveedores** y luego **Añadir motor local**.
2. Introduce un id y la **URL base de la API**, por ejemplo `http://127.0.0.1:11434/v1`.
3. Si el servidor necesita una clave, introduce el **nombre** de la variable de entorno que la contiene. Specrails nunca guarda la clave.
4. Pulsa **Probar conexión**. Lista los modelos que ofrece el servidor.
5. Elige un **Modelo por defecto** y guarda.

Después, el motor está disponible en las misiones.

- Ajusta la ventana de contexto a la capacidad real del servidor. El editor admite desde 4096 tokens y el ajuste para modelos pequeños usa 32768.
- **Bucle del agente** es **Compacto** para modelos pequeños (de menos de unos 30B) o **Libre** para los potentes. **Recomendado para modelos pequeños** fija las opciones que mejor funcionan con modelos de 7–14B.
- El **coste** sigue siendo desconocido salvo que indiques tarifas; entonces se marca como estimado.
- Los adjuntos no funcionan con motores locales.

La calidad depende del modelo. Pruébalo con una Spec pequeña, en vivo, antes de dejarle un cambio entero para que lo haga solo.

Si la app dice que la variable no está definida, es porque una app abierta desde el Dock, el Finder o el menú Inicio no ve las variables de tu shell. Defínela para todo el sistema, o inicia Specrails desde un terminal que la tenga.

## Qué sale de tu ordenador

Specrails guarda sus registros en tu ordenador. El proveedor que elijas recibe los mensajes, archivos y referencias que necesita una petición. Un motor local los recibe en tu propio servidor.

Los proveedores difieren en lo que admiten, como el esfuerzo de razonamiento o guiar una respuesta en curso. Consulta [conectores y sub-agentes en las misiones](../agents/4-custom-agents-catalog.md).
