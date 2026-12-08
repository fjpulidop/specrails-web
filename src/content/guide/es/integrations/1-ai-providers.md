<!-- guide-revision: mission-first-v1 -->

# Conecta un proveedor de IA

Specrails coordina una CLI de programación que instalas e inicias sesión (Claude Code, Codex CLI, Gemini CLI o Kimi Code) o un motor local compatible con OpenAI que conectes. Su instalación, el acceso a la cuenta y la facturación del modelo son independientes de la aplicación.

## Conecta y comprueba

Instala la CLI siguiendo sus instrucciones oficiales e inicia sesión con la cuenta elegida. Specrails detecta las CLI instaladas; revisa su disponibilidad en **Ajustes ▸ Proveedores de IA** y selecciona un modelo y ajustes compatibles para la misión o el rail.

Detectar la CLI no garantiza cuota ni conexión en la siguiente llamada. Resuelve los errores de autenticación y compatibilidad antes de reintentar una implementación.

## Añade un motor local

Para usar un modelo que alojas tú, abre **Ajustes ▸ Proveedores de IA**, elige **Mostrar conexiones de proveedores** y **Añadir motor local**. Introduce un id y la URL base compatible con OpenAI del servidor (por ejemplo `http://127.0.0.1:11434/v1`). Si el servidor necesita una clave, introduce solo el **nombre** de la variable de entorno que la contiene: Specrails nunca guarda la clave. **Probar conexión** lista los modelos que ofrece el servidor; elige uno por defecto y guarda. El motor está disponible al momento en rails, Añadir spec, misiones y chat.

Ajusta la **Ventana de contexto** al tamaño real de tu servidor; las misiones necesitan una grande (64k tokens o más). Los modelos pequeños (7–14B) funcionan mejor con el loop de agente compacto que selecciona el preajuste para modelos pequeños. Los tokens se registran, pero el coste queda desconocido salvo que introduzcas tarifas, y entonces se marca como estimado. Los motores locales no admiten perfiles de agente, roles personalizados ni adjuntos. La calidad depende del modelo: prueba una sesión de Explore antes de confiar una implementación completa a uno nuevo.

Una app abierta desde el Dock, el Finder o el menú Inicio no hereda los `export` de tu shell. Si la tarjeta indica que la variable no está definida en el proceso de la app, defínela a nivel de sistema o inicia la app desde una terminal que la tenga.

## Comprende los límites

Los registros del proyecto se guardan localmente, pero las llamadas al modelo y las integraciones configuradas pueden enviar contexto fuera del equipo. Elige referencias y adjuntos teniendo esto presente.

Razonamiento, respuestas estructuradas, sub-agentes y guía durante un turno varían por proveedor. Consulta los [ajustes de ejecución](/docs/pipeline-picking-an-engine-per-rail), [Guiar](/docs/missions-steering-and-receipts) y [sub-agentes y conectores en las misiones](/docs/integrations-agent-chat).
