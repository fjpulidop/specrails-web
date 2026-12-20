# Recorrido de las demostraciones y los vídeos

Las fichas F1–F9 remiten a versiones, impacto y correcciones del [informe](README.md). Comparación con controles descritos en la guía de Desktop 4.0.0 y con Companion 1.0.1+5. Se comprobaron los componentes de la web y la PWA pública. No se ejecutó el binario nativo de Desktop.

## Interacción

Repetir con `npm test -- src/test/demos src/test/CompanionSection.test.tsx` (12 archivos, 167 pruebas). Las siete pestañas de LandingStage y el teléfono son simulaciones React. Son reales los clics, la edición local, el cambio de pantalla y el estado compartido de world.tsx. Son ejemplos los proyectos, respuestas, tiempos, costes y cambios de estado. Ninguno prueba llamadas a proveedores, ejecución en Git, MCP o entregas reales. Las tres rutas /replica montan el mismo componente en móvil.

|Escena|Camino comprobado en las pruebas del componente|Contraste y decisión|
|---|---|---|
|intent|Enviar → dos lecturas → Explore → cambios y pausa → hand-off → Launch → PR. También Delegate directo.|F1. Mantener preguntas. Sustituir ambas salidas por la tarjeta editable y guardado antes de construir.|
|rails|Mover y apilar Specs en tres raíles, confirmar o cancelar el cohete, parar y llegar a Done.|F2 y F3. Sustituir cola y cohete por la lista de Specs autónomas y el estado de cada supervisor de D building/1.|
|loops|Filtrar plantillas, editar Implement, cambiar nodos, provocar fallo y rechazo, pasar por Fixer y publicar.|F2. Retirar réplica y marco móvil. Enseñar pruebas y revisión de D building/3.|
|providers|Parar raíl, cambiar motor, reanudar, abrir anillos y agotar Claude.|F5. ProvidersDemo limita las opciones a Claude, Codex y local. Mover elección a misión y distinguir espera por cuota de cambio manual.|
|observability|Cambiar periodo, consultar gasto de un día, abrir alerta, analizar fallo y continuar.|F6. Conservar Analytics. Cambiar grafo de job por motivo de parada y opciones de retomar en directo, ampliar margen o descartar.|
|mcp|Pedir gasto e Inbox, lanzar Specs, esperar revisión y PR en terminal.|F8. Mantener consultas de lectura verificadas. Rehacer escritura y nombres con catálogo externo de D.|
|projects|Registrar carpeta o clonar, crear por entrevista y blueprint, aceptar o cancelar plan conversacional.|F4. Mantener registro y plan. Cambiar Builder por creación de repositorio y primera misión.|
|Companion|Home → revisión → confirmar PR, responder pregunta, encolar mensaje y dirigir turno, recuperar desde Jobs. CompanionPair refleja las decisiones en escritorio. Volver y repetir.|F7. Identificar simulación en / y /companion. Retirar Jobs y el éxito aparente de operaciones pendientes de validar.|
|PWA|Chrome, /companion-app/ → Demo → Continue → acme-storefront → Rate-limit the password reset endpoint #14 → Inbox → Create draft PR.|F7. La app real muestra «Demo mode — actions are disabled». Conservar la advertencia y el doble QR. No hubo emparejamiento ni PR.|

## Grabaciones de octubre

W public/product/recordings.json, 26-10-2026, Desktop f1ed7f8, 1440 × 900. Interfaz React real con puente Tauri simulado y datos de muestra. Revisión local de MP4 y WebM a un fotograma por segundo con FFmpeg, duración con ffprobe. Diferencia media de luminancia inferior a 0,5 sobre 255 entre mosaicos por par. Marcas aproximadas en segundos. Son archivos públicos de componentes anteriores (HeroSection, ProductsSection y DemoSection), fuera de la composición actual de Index. Sus PNG y variantes preview, dashboard y loops deben seguir la misma decisión.

|Grabación|Secuencias|Decisión|
|---|---|---|
|mission-control|00–04 conversación sobre checkout interrumpido · 04–10 consumo Claude y Codex desplegado · 10–15 vuelve al compositor.|F5. Mantener la idea de consultar cuota. Volver a grabar el selector y anillos actuales sin sugerir que solo existen dos proveedores.|
|board|00–03 tablero y tres raíles · 03–06 ficha de streaming WebSocket · 06–07 foco en título · 07–12 tarjeta resaltada al volver.|F1 y F2. Regrabar con panel de Spec, criterios, estado y acciones de D specs/2. No se ve una ejecución.|
|loop-builder|00–01 grafo Freestyle · 01–05 nodo Decision e inspector · 05–10 permanece el panel con condiciones y opciones. MP4 termina en 9,96 s.|F2. Retirar ambos formatos. No se observa publicación ni verificación real.|

## Serie de /learn

Cada HTML dibuja la interfaz en canvas y reproduce música M4A. Son animaciones guionizadas con datos ficticios. El reproductor, el cambio de idioma y el paso al episodio siguiente pertenecen a la web. Ningún QR, terminal o botón dibujado opera sobre Desktop. Revisión del guion ejecutable, cortes y subtítulos de public/videos/specrails-epN.html (SHOTS, CAPS y draw). Marcas en segundos de reproducción desde cero, redondeadas, incluyendo pausas HOLDS mediante s2w y el desplazamiento de la escena D en ep0. Cada marca inicia el tramo hasta la siguiente. Fin según videos-copy.ts. Revisar también título y resumen en los ocho idiomas al cambiar un episodio.

|Episodio|Secuencias|Contraste y acción|
|---|---|---|
|ep0|0 portada · 10 misión y preguntas · 43 creación de Spec · 60 teléfono · 75 ejecución · 83 revisión · 124 cierre · 140 fin|F1, F5 y F7. Conservar el problema inicial. Mostrar guardado explícito, elección de modo y revisión independiente antes de entregar.|
|ep1|0 portada · 10 añadir · 20 misión de proyecto · 49 transición · 58 Builder · 105 cierre · 121 fin|F4. Mantener consentimiento para clonar. Sustituir segunda mitad por proyecto vacío y misión.|
|ep2|0 portada · 8 dos interpretaciones y Explore · 54 sesión, pausa y traspaso · 110 cierre · 125 fin|F1. Mantener la aclaración. Rehacer bifurcación y rama a partir de Spec guardada.|
|ep3|0 portada · 7 tarjeta de raíl · 20 plantilla, grafo y publicación · 72 selección · 84 ejecución · 110 listo · 116 cierre · 131 fin|F2. Retirar tutorial de loops y dedicar el episodio a prueba, verificación y revisión.|
|ep4|0 portada · 7 copiar configuración · 31 terminal y confirmación · 75 resultado en app · 84 nueva petición · 117 app · 126 fin de espera · 134 resultado · 139 cierre · 155 fin|F8. Enseñar Connect y doctor. Revalidar cada operación con el catálogo de D antes de animar la espera.|
|ep5|0 portada · 7 tablero vacío · 13 cuatro plugins y Jira · 80 incidencias y lanzamiento · 114 cierre · 128 fin|F6 y F1. Conservar ámbito de plugins y mapeo. Mostrar la Spec sincronizada y su modo de construcción.|
|ep6|0 portada · 7 activar Mobile y doble QR · 58 ejecución y decisión móvil · 146 escritorio · 152 cierre · 168 fin|F7. Conservar QR. Suspender promesa de abrir PR desde móvil hasta validar la pareja real.|
|ep7|0 portada · 6 tablero · 14 revisión inicial · 50 segunda versión y aviso · 75 elección y fusión · 103 otro raíl · 123 cierre · 137 fin|F6. Mantener iteración en la misma rama. Mostrar checks y Merge humano en el panel.|
|ep8|0 portada · 6 parada · 26 diagnóstico · 57 nuevo intento · 99 límite de uso · 133 reinicio · 144 cierre · 158 fin|F6 y F3. Distinguir espera recuperable y parada por regla. Sustituir acciones antiguas por las de D building/1.|
|ep9|0 portada · 6 ordenar · 20 llenar tres raíles · 55 Launch all · 77 paralelo · 96 tablero e Inbox · 131 resultados · 147 cierre · 160 fin|F2 y F3. Retirar lanzamiento colectivo. Contraponer Specs independientes y cadena secuencial con una PR.|
