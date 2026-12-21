# Pantallas públicas de Specrails

Las referencias son los HEAD de `refs/heads/main` consultados en origen. El cliente de Desktop es `3d84adf75536d2051b031a6fb7ec6d44f16bde3d` y la app Flutter de Companion es `431fd50f4a42720534ecb7f0607e956a1f6230e3`. La referencia visual de la web es `ca5e751215d72e48ff47a666d2f21951d95d3ecf`.

Las imágenes se obtuvieron ejecutando las dos aplicaciones con datos de muestra en Chromium. Las rutas interactivas superponen zonas de pulsación a los fotogramas. Las pantallas están en inglés y los textos que guían la visita siguen los ocho idiomas de la web. Solo se pueden recorrer los pasos representados. El texto introducido en la misión permanece local. Ninguna sesión real se inicia.

## Desktop

La portada usa `/#demo-<id>`. En móvil se reutilizan las tres primeras escenas en `/replica/<id>`. Los nombres de fotograma corresponden a `public/demos/{nombre}.webp` y su variante `light/`. Las rutas de código parten de `client/src/features/`.

| Escena | Fotogramas | Contraste con main |
|---|---|---|
| intent | m, problem, ref, commands, model | `missions/components/MissionHome.tsx`, `AgentComposer.tsx` y `ComposerCommandPanel.tsx`. El inicio ofrece plantear un problema, referencias, comandos y modelo. Se retiró la bifurcación Explore/Delegate. |
| rails | d, filters, backend | `specs/components/SpecsBoard.tsx` y `SpecFiltersPopover.tsx`. Se filtra por etiqueta y se quita el filtro en el tablero actual. |
| loops | chain, rename, actions, d | `specs/components/spec-chain/ChainCard.tsx`. La URL histórica abre la cadena del tablero, con el menú de nombre y el de la segunda Spec. Se retiró el editor de Loops. |
| providers | providers, cli, local | `settings/components/provider-connections/ProviderConnectionsCard.tsx` y `LocalConnectionEditor.tsx`. Distingue CLI y motores locales. Se retiró el cambio simulado por agotar una cuota. |
| observability | 7, an, 90 | `analytics/pages/DesktopAnalyticsPage.tsx`. Vista global de 7, 30 y 90 días con el gasto de muestra, sin diagnóstico de jobs. |
| mcp | settings, mcp, mobile, d | `settings/pages/GlobalSettingsPage.tsx`, `settings/components/McpSettingsSection.tsx` y `MobileAccessSection.tsx`. Las dos ventanas muestran la configuración y el tablero. Se retiraron las llamadas antiguas del terminal. |
| projects | add, existing, new | `projects/components/AddProjectDialog.tsx`. Están disponibles la entrada por misión, un proyecto existente y uno vacío. Se retiró la promesa de un backlog generado. |

Se conservan los enlaces históricos de imágenes. En `public/product/`, mission-control-real y mission-control-preview muestran m, board-real y dashboard-real muestran d, loop-builder-real y loops-real muestran chain. En `public/hub/`, dashboard muestra d, analytics muestra an y jobs muestra actions. La captura hero-hub también muestra d. Las imágenes de vídeo anticipan las vistas actuales y no son fotogramas de las grabaciones antiguas. Los vídeos y sus transcripciones pertenecen a la Spec 22. La tarjeta social og-image y el despliegue independiente de /companion-app/ quedan fuera.

## Companion

El teléfono de la portada y /companion usa `public/companion/screen-{nombre}.webp` y su variante `light/`. La galería reutiliza las versiones oscuras de delivery, inbox, mission, recover, rails, search y analytics. El marco contiguo muestra Mobile en Desktop sin simular una conexión. Las rutas parten de `lib/features/`.

| Fotogramas | Pantalla y diferencia comprobada |
|---|---|
| start, search, project | `shell/companion_shell.dart` y `project/project_shell.dart`. Inicio, menú con búsqueda y misiones recientes de acme-storefront. |
| inbox, network, options | `inbox/inbox_screen.dart`. La pérdida de conexión y la Spec detenida sustituyen la supuesta pregunta y la PR pendiente. |
| delivery, intentmore | `specs/spec_intent_editor.dart` y `spec_screen.dart`. El número 14 es un Intent con tres criterios, no una PR lista para abrir. |
| mission, review, quota | `missions/missions_screen.dart` y `ai_quota_button.dart`. Conversaciones de checkout y accesibilidad y cuota de Claude. |
| recover, more, working, saved | `specs/spec_screen.dart`, `spec_dock.dart` y `spec_actions.dart`. El número 19 llegó al límite, el 15 está trabajando y el 12 está guardado. |
| board, closed, rails | `board/specs_zone.dart`, `specs/spec_rails_list.dart` y `spec_chain.dart`. El tablero distingue abiertas y cerradas, y muestra Milestone 2. |
| analytics | `analytics/analytics_tab.dart`. Gasto, tokens y actividad por periodo. |

`lib/widgets/common.dart` muestra el aviso de demo. `lib/data/demo_repository.dart` y `demo_mcp_client.dart` impiden escrituras. `board/spec_status_control.dart` comprueba el bloqueo antes de abrir el selector y `board/specs_columns_board.dart` antes de cambiar de columna. El teléfono no añade un selector a tarjetas que no lo tienen. Los intentos de arrastre, descarte, reanudación, edición, envío y parada dejan intactos los datos. El simulador conectado solo se usa como contexto explícito para conservar la cobertura anterior. No hay un modo conectado seleccionable en la web.

## Reproducción y comprobación

1. Compilar una copia de Desktop con `vite build --config vite.demo.config.ts` en client. Para controlar la visita con Playwright, omitir la programación de startTour en demo-entry.tsx. En la tabla de demo-api.ts, antes del comodín, responder a available-providers con `{claude:true,codex:true}` y a mcp-admin con `{enabled:true,running:true}` para el inicio de misión. El guion usa los datos de la prueba de ProviderConnectionsCard y el estado apagado de McpSettingsSection al abrir ajustes. El resto del tablero procede de `client/src/demo-mode/fixtures`.
2. Compilar Companion con `flutter build web --no-web-resources-cdn`. Ejecutar `node scripts/capture-demo-frames.mjs RUTA_CLIENT_DIST_DEMO RUTA_BUILD_WEB` con Chromium de Playwright y cwebp. El guion entra desde Demo, sin emparejar. Usa 1280 × 800 y 402 × 874 a escala 1,5. Las fechas relativas pueden variar.
3. Revisar las imágenes y sus destinos antes de actualizar las huellas SHA-256 de `scripts/demo-assets.json`. Ejecutar `node --test scripts/demo-assets.test.mjs` y `npx vitest run src/test/demos/DesktopTour.test.tsx src/test/demos/Observation.test.tsx`.
4. Ejecutar `node --test scripts/demo-layout.test.mjs`. Compara / y /companion a 1440 × 1000 y 390 × 844 con las medidas y estilos de `scripts/demo-layout.json` tomados de la compilación anterior. Cada entrada contiene posición horizontal, posición vertical relativa a la sección, ancho, alto, familia, tamaño de texto, color, fondo, radio, sombra, animación y duración de transición. La comparación incluye la isla, los iconos y el indicador del teléfono, las tres réplicas móviles y las dos ventanas MCP. Con movimiento activado también se exige el evento de fin del paquete MCP a los 800 ms. Es una comparación de medidas y estilos.

La prueba pulsa palabras visibles en las imágenes claras de ambas aplicaciones usando coordenadas en píxeles extraídas con `tesseract imagen.webp stdout --psm 11 tsv` y posiciones de iconos revisadas en pantalla. Comprueba el control bajo cada punto sin consultar las tablas de la implementación. Comprueba además el encabezado inferior de la Spec 14, los criterios visibles C1 y C2, la conservación del texto al abrir las referencias y el intento de arrastrar la Spec 12 desde el tablero abierto hacia Closed. La prueba de observación recorre historial, gestos, reinicio y avisos en el contexto público.

En MCP se midieron las dos ventanas en la versión anterior. La derecha empieza en x = 986 y mide 310 × 478. Chromium compara la curva cubic-bezier(0.22, 0.9, 0.25, 1) y la transición de opacidad de 300 ms. La prueba con reloj simulado verifica que la línea sigue activa a los 949 ms y empieza a apagarse a los 950 ms. El mismo reloj reproduce la selección automática de la referencia del proyecto en Intent.
