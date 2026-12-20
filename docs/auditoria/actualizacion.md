# Correcciones documentales para Desktop 4.0.0

El inventario y el cruce describen la web 1.23.0. Para conservar ese punto de comparación, `web-1.23.json` registra el SHA-256 de cada artículo de df1ae8e sin el comentario inicial ni los espacios exteriores. Los destinos siguientes se publican en los ocho idiomas.

| Ficha | Dónde comprobar el cambio |
| --- | --- |
| F1 | [Del Intent a la Spec](/docs/missions-from-intent-to-spec) y [construcción](/docs/building-live-or-alone). Se aceptan los criterios y se resuelven las preguntas antes de guardar. La guía sigue el orden del lector de 4.0.0. |
| F2 | [Pruebas y revisión](/docs/building-verification-review-and-delivery), [ayudantes](/docs/missions-organize-missions) y [política](/docs/building-agent-safety-policy). El agente trabaja con un plan y pruebas por criterio. |
| F3 | [Reglas](/docs/building-rules-and-limits), [cadenas](/docs/building-chains) y [aislamiento](/docs/building-checkouts-and-ports). La verificación distingue fallos previos y reintentos. |
| F4 | [Añadir proyecto](/docs/getting-started-adding-your-first-project), [bandeja](/docs/getting-started-the-inbox) y [glosario](/docs/getting-started-glossary). Un proyecto nuevo empieza con un repositorio vacío y una misión. |
| F5 | [Core](/docs/getting-started#core-is-built-into-desktop), [descarga](/download), [proveedores](/docs/integrations-ai-providers) y [mensajes](/docs/missions-steering-and-receipts). La elección del motor de la misión es independiente del cliente MCP. |
| F6 | [Gasto](/docs/insights-spend-and-limits), [entrega](/docs/building-verification-review-and-delivery) y [diagnóstico](/docs/settings-telemetry-and-diagnostics). La aprobación en vivo, el borrador automático y la fusión son decisiones distintas. |
| F7 | [Companion](/companion) y [guía móvil](/docs/integrations-mobile-companion). La PWA 1.0.1+5 usa llamadas ausentes en Desktop 4. Las acciones sin prueba entre dispositivos se remiten al escritorio. La demo de la PWA es de solo lectura. |
| F8 | [MCP](/docs/integrations-mcp-server), [índice estático](/for-agents/index.html), [catálogo](/for-agents/mcp.md) y [entrada de agentes](/llms.txt). Once herramientas externas, con la de misión aparte. |
| F9 | [Webhooks](/docs/integrations-webhooks) y [Plugins](/docs/integrations-plugins). Las pruebas móviles están en Tapflow. El antiguo enlace de Agent Chat lleva a la primera misión porque no se confirmó su disponibilidad en el binario. |

Las simulaciones se identifican como ejemplos. Su comportamiento y la renovación de capturas pertenecen a la Spec 14 y los vídeos y sus textos a la 15. No se han usado como prueba de disponibilidad ni de permisos. Los archivos de Hub sin versión siguen sin enlazarse.

## Comprobación de MCP

[Esquemas externos](tools-list-4.0.json) conserva solo `name` e `inputSchema` de la respuesta a `tools/list`. Para reproducirla, usar Desktop v4.0.0 con la configuración de `server/mcp/v2/catalog-budget.test.ts`. Crear `h = createHarness()`, registrar `registerV2Surface(h.server, h.ctx, {inApp:false})`, conectar con `await h.connect()` y extraer esos dos campos de cada elemento de `(await client.listTools()).tools`. Se comprobó también que las tres llamadas de lectura devuelven `ok` en la sesión real, sustituyendo la referencia de ejemplo por la de la Spec en curso y usando 1000 ms para la espera.

[Huellas de las adaptaciones](adaptaciones.json) fija el texto íntegro de los cinco artículos por idioma que cambian instrucciones de Desktop. Se calcula como en la referencia histórica, tras quitar la marca inicial. Antes de actualizar estas huellas hay que revisar en cada idioma los requisitos de instalación, las tareas de Core, los adjuntos en misiones y capturas, y los permisos y confirmaciones de Companion. En los artículos que solo añaden una advertencia final se compara el original con Desktop y se comprueba la advertencia por separado.

## Recorridos y capturas de la Spec 14

El inventario sigue describiendo la publicación 1.23. Los módulos Legacy conservan las pruebas de aquella versión. La portada actual monta las mismas siete escenas interactivas en móvil y escritorio. Los tres enlaces independientes de /replica siguen disponibles. El enlace histórico /#demo-loops abre pruebas, revisión y aprobación de entrega.

En / y /companion el teléfono indica que los datos son ficticios, también al confirmar una PR. La recuperación remite a Desktop. La demo de solo lectura de /companion-app/ se publica aparte. Ninguna simulación demuestra que una pareja de dispositivos sea compatible.

Se retiran las cuatro capturas de Hub y los duplicados dashboard y loops. Los cuatro pósteres de archivo conservan el fotograma de su grabación con un aviso de versión anterior. Las siete imágenes de Companion proceden del simulador web. Con la web local en marcha se regeneran mediante `node scripts/capture-previews.mjs http://localhost:5187` con Chromium y cwebp. La prueba `node --test scripts/public-tours.test.mjs` arranca y cierra su propia instancia de Vite.

La prueba necesita conexión para abrir la PWA publicada desde /companion. Comprueba el aviso previo y la negativa a crear una PR en modo Demo sin emparejar ningún equipo. Las once respuestas de imagen se cotejan con [las huellas de las vistas previas](preview-sha256.txt). Antes de renovar las huellas, comprobar los avisos de archivo en los pósteres y de simulación en el teléfono, el estado del supervisor y la remisión a Desktop para recuperar trabajo.

## Vídeos · edición del 20 de diciembre de 2026

La edición de /learn usa diagramas animados con ejemplos ficticios. El [registro de los diez episodios](desktop4/episodes.json) guarda por HTML la revisión de referencia de Desktop 4.0.0, la hora UTC de captura, la huella del HTML y un fotograma por escena. Se capturaron en Chromium a 960 × 540 en inglés. Cada guía ofrece textos en ocho idiomas. Las animaciones no prueban una conexión con Jira, un emparejamiento real ni una ejecución de agente.

| Material de 1.23 | Destino y fuente de contraste en la guía |
| --- | --- |
| Mission Control | MP4 y WebM retirados. La selección de proveedor y el anillo de uso pasan a ep8, integrations/1. |
| Tablero | Ambos formatos retirados. Panel, estado y criterios en ep3 y ep5, specs/2. |
| Editor de loops | Ambos formatos retirados. ep3 explica pruebas, verificación y revisión independiente, building/3. |
| ep0 y ep2 | Aclaración, guardado y modo de construcción, missions/2 y building/1. |
| ep1 | Clonación o repositorio vacío y misión, getting-started/4. |
| ep4 y ep5 | Conexión y diagnóstico MCP, mapeo de Jira, integrations/5 y 3. |
| ep6 | Doble QR, integrations/4. Sin acciones remotas de entrega. |
| ep7 y ep8 | Revisión de cambios, fusión humana, espera y parada, building/3 y 1. |
| ep9 | Trabajo independiente y cadena con una PR, building/4. |

Los originales y el manifiesto con fecha y revisión de octubre están en [1.23](1.23/). Solo las imágenes rotuladas de archivo permanecen en public/product. La portada no monta reproductores históricos.

Los diez guiones por idioma están en src/lib/episodes.json. Las escenas duran siete segundos. ep0 y ep2 incluyen seis para cubrir la aceptación de criterios, las preguntas y la revisión del Intent. Los demás incluyen cuatro. La música opcional original se detiene al terminar el diagrama. Para actualizar la serie, editar los guiones, los iconos en src/lib/episode-icons.js o la plantilla scripts/episode.html y ejecutar `node scripts/episodes.mjs`. Comprobar la sincronización con `node scripts/episodes.mjs --check` y la reproducción con `node --test scripts/episodes.test.mjs` en Chromium de Playwright. La prueba móvil usa emulación táctil.

### Procedencia de los controles

El [manifiesto de Desktop](desktop4/capture.json) identifica la etiqueta v4.0.0, su commit y las huellas WebP. En ep8 se abre el selector a los 0 s, se ven los anillos a los 3,5 s y el consumo desplegado a los 7 s. El selector aplica el filtro de proveedores públicos del cliente y muestra también un modelo local. En ep5 se ven el criterio a los 14 s y el panel guardado completo a los 21 s. Pulsar sobre el fotograma lo amplía y pausa la animación.

Son capturas de AgentRuntimeSelector, SubscriptionUsageFooter y SpecPanel en inglés, montados de forma aislada con el tema Specrails y datos de muestra. Se sustituyen los hooks de datos y el contenedor nativo. Los componentes proceden de la etiqueta, sin editar su presentación. Para repetir la captura con Chromium, cwebp y las dependencias del cliente instaladas, ejecutar desde la web `node scripts/recordings/desktop4.mjs /ruta/a/specrails-desktop`. A continuación regenerar los HTML y capturar la edición con `node scripts/recordings/episodes.mjs` en la fecha UTC indicada en episodes.json. Comprobar los cambios de imágenes y huellas antes de publicar.
