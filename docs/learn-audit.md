# Aprende · revisión de las secuencias publicadas

Base web `30607f2`. Se usó el tiempo de reproducción, incluidas las pausas de lectura de HOLDS y el desplazamiento del plano D de EP00. Cada fila identifica el control o estado de la secuencia de origen. El inventario conserva también el rótulo narrativo. Se evalúa el plano completo, incluida la apariencia del producto. Una operación puede seguir disponible aunque el plano que la muestra haya caducado.

* D = Desktop `3d84adf75536d2051b031a6fb7ec6d44f16bde3d`, rutas desde `client/src/features/` salvo `server/`, que parte de la raíz. En las operaciones retiradas se indica la implementación actual más próxima para comparar el flujo. El terminal de EP04 es un cliente externo. Se referencia la configuración, las ofertas, la confirmación y la espera del servidor que recibe sus llamadas.
* C = Companion `431fd50f4a42720534ecb7f0607e956a1f6230e3`, rutas desde `lib/features/`.
* Las cartelas de entrada, síntesis y despedida pertenecen al guion de cada episodio. Se actualiza su texto y se conserva la identidad gráfica de la serie.

| EP | Tiempo original | Estado o acción del guion anterior | Producto y main | Contraste en código | Veredicto |
|---|---|---|---|---|---|
| 0 | 0:10.1–0:16.9 | Selector de motor de la misión con Claude seleccionado | D | `missions/components/AgentComposer.tsx` | desactualizada |
| 0 | 0:17.5–0:24.8 | Redacción del problema en el compositor | D | `missions/components/AgentComposer.tsx` | desactualizada |
| 0 | 0:25.9–0:36.4 | Tarjeta con criterios y pregunta del agente | D | `missions/components/MissionAskDialog.tsx` | desactualizada |
| 0 | 0:36.6–0:43.5 | Envío de una aclaración sobre el caso límite | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 0 | 0:43.8–0:53.8 | Revisión del borrador y creación de la Spec | D | `specs/components/spec-panel/IntentEditor.tsx` | desactualizada |
| 0 | 0:54.2–1:00.2 | Lanzamiento de la Spec en un raíl | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 0 | 1:00.6–1:06.8 | Aviso de cuota agotada de Claude en el teléfono | C | `inbox/inbox_screen.dart` | desactualizada |
| 0 | 1:07.1–1:14.8 | Selección de Codex para continuar desde Companion | C | `inbox/inbox_screen.dart` | desactualizada |
| 0 | 1:15.1–1:23.2 | Ejecución reanudada y paso a revisión | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 0 | 1:23.5–1:31.5 | Apertura del resumen del revisor | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 0 | 1:31.9–1:45.5 | Comparación del problema con el resultado | D | `specs/components/spec-panel/SpecSections.tsx` | desactualizada |
| 0 | 1:45.8–1:50.2 | Resultado de verificación con 42 pruebas | D | `server/modules/harness/runtime/core-verification.ts` | desactualizada |
| 0 | 1:50.5–1:57.6 | Diff de archivos con el caso UTC+13 | D | `code/components/code-explorer/RecordedDiff.tsx` | desactualizada |
| 0 | 1:57.8–2:03.8 | Acciones de revisión y apertura de una PR | D | `server/modules/delivery/runtime/pr-publisher.ts` | desactualizada |
| 1 | 0:10.5–0:17.3 | Menú Add project con tres entradas | D | `projects/components/AddProjectDialog.tsx` | desactualizada |
| 1 | 0:17.7–0:27.7 | Misión sin proyecto para localizar el portal | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 1 | 0:29.9–0:40.6 | Plan de trabajo con repositorio encontrado | D | `missions/components/AgentWorkspacePlanCard.tsx` | desactualizada |
| 1 | 0:41.0–0:49.0 | Confirmación de clonación y misión dentro del proyecto | D | `missions/components/AgentWorkspacePlanCard.tsx` | desactualizada |
| 1 | 0:59.9–1:06.2 | Entrada al Builder y escritura de la idea | D | `projects/components/AddProjectDialog.tsx` | desactualizada |
| 1 | 1:06.8–1:13.0 | Pregunta del agente y panel Blueprint | D | `projects/components/AddProjectDialog.tsx` | desactualizada |
| 1 | 1:13.6–1:21.6 | Aprobación del plan y auditoría de las Specs de M1 | D | `projects/components/AddProjectDialog.tsx` | desactualizada |
| 1 | 1:22.0–1:32.0 | Confirmación de creación del repositorio | D | `projects/components/AddProjectDialog.tsx` | desactualizada |
| 1 | 1:32.5–1:44.5 | Tablero M1 con el backlog y los raíles | D | `specs/components/SpecsBoard.tsx` | desactualizada |
| 2 | 0:09.4–0:25.6 | Tarjeta de Intent con dos interpretaciones | D | `missions/components/MissionAskDialog.tsx` | desactualizada |
| 2 | 0:25.9–0:33.8 | Corrección en el compositor y envío | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 2 | 0:36.9–0:42.5 | Tarjeta revisada con problema y resultado | D | `specs/components/spec-panel/IntentEditor.tsx` | desactualizada |
| 2 | 0:42.8–0:54.2 | Selección de Explore e inicio de la sesión de Intent | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 2 | 0:55.0–1:09.5 | Sesión en la rama Intent con cambios en archivos | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 2 | 1:10.3–1:19.3 | Panel con rama, cambios y coste acumulado | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 2 | 1:20.0–1:27.2 | Pause y Resume en la sesión de Intent | D | `specs/components/spec-panel/SpecPanel.tsx` | desactualizada |
| 2 | 1:28.0–1:38.9 | Hand off y confirmación de lanzamiento con Launch | D | `specs/components/spec-panel/SpecPanel.tsx` | desactualizada |
| 2 | 1:39.5–1:49.9 | Progreso de la redacción de la Spec y decisión | D | `specs/components/spec-panel/IntentEditor.tsx` | desactualizada |
| 3 | 0:07.8–0:15.1 | Tarjeta lista para iniciar el loop Implement | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 3 | 0:15.5–0:19.7 | Apertura del selector de loops | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 3 | 0:20.3–0:28.4 | Catálogo de plantillas de Loops | D | `specs/components/spec-panel/SpecRulesEditor.tsx` | desactualizada |
| 3 | 0:31.2–0:45.4 | Vista de la plantilla Freestyle | D | `specs/components/spec-panel/SpecRulesEditor.tsx` | desactualizada |
| 3 | 0:46.1–0:54.1 | Copia de la plantilla y edición del grafo | D | `specs/components/spec-panel/SpecRulesEditor.tsx` | desactualizada |
| 3 | 0:58.3–1:06.7 | Editor de límites de rondas, tiempo y coste | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 3 | 1:07.7–1:12.2 | Publicación del loop personalizado | D | `specs/components/spec-panel/SpecRulesEditor.tsx` | desactualizada |
| 3 | 1:13.0–1:18.4 | Cambio de loop en la tarjeta de la Spec | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 3 | 1:19.4–1:24.1 | Lanzamiento del raíl con el loop elegido | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 3 | 1:25.1–1:31.7 | Grafo de ejecución en el paso de verificación | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 3 | 1:32.5–1:40.8 | Verificación fallida y vuelta al paso de corrección | D | `server/modules/harness/runtime/core-verification.ts` | desactualizada |
| 3 | 1:41.8–1:49.4 | Segundo intento con verificación superada | D | `server/modules/harness/runtime/core-verification.ts` | desactualizada |
| 3 | 1:50.2–1:55.9 | Entrega pendiente de revisión | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 4 | 0:07.8–0:13.3 | Ajustes del servidor MCP en estado activo | D | `settings/components/McpSettingsSection.tsx` | desactualizada |
| 4 | 0:20.0–0:29.7 | Copia del bloque de configuración MCP | D | `server/mcp/connect/client-config.ts` | desactualizada |
| 4 | 0:31.3–0:36.1 | Configuración pegada en el terminal externo | D | `server/mcp/connect/client-config.ts` | desactualizada |
| 4 | 0:36.9–0:54.7 | Consulta de pendientes y ofertas en el terminal | D | `server/mcp/v2/tools/specs.ts` | desactualizada |
| 4 | 0:56.7–1:11.3 | Solicitud de confirmación para abrir una PR | D | `server/mcp/v2/core/confirm.ts` | desactualizada |
| 4 | 1:15.5–1:23.9 | Tarjeta del tablero con PR en borrador | D | `specs/components/SpecCard.tsx` | desactualizada |
| 4 | 1:24.5–1:36.5 | Creación de Spec y elección del loop desde el terminal | D | `server/mcp/v2/tools/specs.ts` | desactualizada |
| 4 | 1:37.1–1:48.9 | Confirmación del lanzamiento de pago | D | `server/mcp/v2/core/confirm.ts` | desactualizada |
| 4 | 1:50.9–1:56.5 | Llamada de espera en el terminal | D | `server/mcp/v2/tools/wait.ts` | desactualizada |
| 4 | 1:57.1–2:05.7 | Misión que registra la actividad de MCP | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 4 | 2:14.3–2:19.4 | Resultado de la ejecución pendiente de revisión | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 5 | 0:07.5–0:12.2 | Apertura de Plugins | D | `plugins/pages/PluginsPage.tsx` | desactualizada |
| 5 | 0:13.1–0:23.7 | Catálogo con cuatro plugins según su ámbito | D | `plugins/pages/PluginsPage.tsx` | desactualizada |
| 5 | 0:24.5–0:30.4 | Selección del proyecto para Jira | D | `integrations/components/jira/JiraConnectWizard.tsx` | desactualizada |
| 5 | 0:30.8–0:47.2 | Formulario de URL, usuario y token con prueba de conexión | D | `integrations/components/jira/JiraConnectWizard.tsx` | desactualizada |
| 5 | 0:52.3–1:01.8 | Asignación automática de estados de Jira | D | `integrations/components/jira/JiraConnectWizard.tsx` | desactualizada |
| 5 | 1:06.7–1:19.3 | Integración de Jira conectada | D | `server/jira/jira-sync-manager.ts` | desactualizada |
| 5 | 1:20.3–1:31.9 | Tablero de Specs importadas de Jira | D | `server/jira/jira-materializer.ts` | desactualizada |
| 5 | 1:32.9–1:38.0 | Asignación de una Spec al raíl | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 5 | 1:38.8–1:45.8 | Sincronización del estado en curso con Jira | D | `server/jira/jira-sync-manager.ts` | desactualizada |
| 5 | 1:46.2–1:53.8 | Actualización de Jira al revisar y completar | D | `server/jira/jira-sync-manager.ts` | desactualizada |
| 6 | 0:07.1–0:13.6 | Panel de acceso móvil de Desktop junto a Companion | D | `settings/components/MobileAccessSection.tsx` | desactualizada |
| 6 | 0:15.0–0:22.9 | Activación del acceso móvil en Desktop | D | `settings/components/MobileAccessSection.tsx` | desactualizada |
| 6 | 0:24.7–0:36.5 | Apertura de Companion en la página móvil | C | `pairing/pairing_screen.dart` | desactualizada |
| 6 | 0:36.9–0:44.0 | Escaneo del código y presentación del código de respuesta | C | `pairing/pairing_screen.dart` | desactualizada |
| 6 | 0:44.4–0:51.6 | Validación del código de respuesta en Desktop | D | `settings/components/MobileAccessSection.tsx` | desactualizada |
| 6 | 0:52.4–0:57.6 | Emparejamiento completado | C | `pairing/pairing_screen.dart` | desactualizada |
| 6 | 0:58.8–1:04.8 | Conexión directa al equipo por red local | C | `pairing/pairing_screen.dart` | desactualizada |
| 6 | 1:10.2–1:16.3 | Rail 1 en ejecución en Companion | C | `specs/spec_rails_list.dart` | desactualizada |
| 6 | 1:17.3–1:26.2 | Aviso de revisión pendiente en el teléfono | C | `inbox/inbox_screen.dart` | desactualizada |
| 6 | 1:31.9–1:51.7 | Resumen de cambios, comprobaciones y archivos | C | `specs/spec_screen.dart` | desactualizada |
| 6 | 1:52.3–1:59.7 | Diff con la línea de fecha incorrecta | C | `specs/spec_screen.dart` | desactualizada |
| 6 | 2:00.3–2:06.3 | Acciones de revisión, incluida la petición de cambios | C | `specs/spec_actions.dart` | desactualizada |
| 6 | 2:06.9–2:18.3 | Confirmación de la creación de la PR | C | `specs/spec_actions.dart` | desactualizada |
| 6 | 2:19.3–2:26.0 | Recibo móvil de la PR en borrador #86 | C | `specs/spec_merge.dart` | desactualizada |
| 6 | 2:27.2–2:32.4 | Tablero de Desktop con la PR en borrador #86 | D | `specs/components/SpecsBoard.tsx` | desactualizada |
| 7 | 0:06.8–0:13.4 | Rail 2 con entrega pendiente | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 7 | 0:14.4–0:23.8 | Resumen del revisor y recomendación | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 7 | 0:24.9–0:32.3 | Diff por archivo con comentario en línea | D | `code/components/code-explorer/RecordedDiff.tsx` | desactualizada |
| 7 | 0:34.7–0:47.8 | Envío de petición de cambios sobre la rama | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 7 | 0:51.0–0:58.5 | Segunda versión de la entrega | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 7 | 0:59.5–1:05.1 | Diff revisado sin la línea de NIF | D | `code/components/code-explorer/RecordedDiff.tsx` | desactualizada |
| 7 | 1:05.9–1:14.9 | Aviso de solapamiento de archivos con Rail 1 | D | `specs/components/spec-merge/MergeRow.tsx` | desactualizada |
| 7 | 1:16.0–1:25.9 | Selector de entrega por PR, integración local o descarte | D | `server/modules/harness/runtime/deliver-service.ts` | desactualizada |
| 7 | 1:27.3–1:34.1 | Publicación de la PR en borrador | D | `server/modules/delivery/runtime/pr-publisher.ts` | desactualizada |
| 7 | 1:35.1–1:42.9 | Estado de PR fusionada en GitHub | D | `server/modules/delivery/runtime/pr-merge/pr-merge.ts` | desactualizada |
| 7 | 1:43.9–1:52.3 | Conflicto de Rail 1 con main | D | `specs/components/spec-merge/MergeRow.tsx` | desactualizada |
| 7 | 1:53.3–2:03.3 | Resolución del conflicto, pruebas y push | D | `server/modules/delivery/runtime/pr-merge/pr-merge.ts` | desactualizada |
| 8 | 0:09.2–0:18.0 | Rail 2 detenido con motivo visible | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 8 | 0:18.7–0:25.7 | Bandeja de avisos con la ejecución detenida | D | `inbox/components/InboxDialog.tsx` | desactualizada |
| 8 | 0:27.1–0:36.9 | Detalle de la causa de la parada | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 8 | 0:38.1–0:48.5 | Análisis del registro por IA | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 8 | 0:49.9–0:56.0 | Apertura de la línea citada en el registro | D | `missions/components/AgentConversationView.tsx` | desactualizada |
| 8 | 0:58.2–1:08.4 | Opción de empezar desde cero | D | `specs/components/spec-panel/SpecPanel.tsx` | desactualizada |
| 8 | 1:09.6–1:17.2 | Opción de continuar conservando el trabajo | D | `specs/components/spec-panel/SpecPanel.tsx` | desactualizada |
| 8 | 1:18.0–1:22.6 | Base de datos disponible antes del reintento | D | `server/modules/harness/runtime/core-verification.ts` | desactualizada |
| 8 | 1:24.6–1:29.8 | Reanudación de las comprobaciones | D | `server/modules/harness/runtime/core-verification.ts` | desactualizada |
| 8 | 1:31.4–1:38.0 | Historial del segundo intento enlazado al primero | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 8 | 1:40.4–1:49.6 | Espera por cuota de Claude y reanudación automática | D | `provider-quota/components/MissionUsageLimitCard.tsx` | desactualizada |
| 8 | 1:51.3–1:59.3 | Cambio de motor al alcanzar la cuota | D | `provider-quota/components/MissionUsageLimitCard.tsx` | desactualizada |
| 8 | 2:00.5–2:05.4 | Ejecución en curso al cerrar el portátil | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 8 | 2:07.2–2:12.8 | Progreso de la ejecución tras regresar | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 8 | 2:14.8–2:24.1 | Resume tras el reinicio del Mac | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 9 | 0:06.2–0:12.1 | Tablero con cinco tickets de Jira | D | `specs/components/SpecsBoard.tsx` | desactualizada |
| 9 | 0:15.1–0:20.2 | Ordenación por prioridad | D | `specs/components/SpecSortControl.tsx` | desactualizada |
| 9 | 0:23.0–0:29.1 | Asignación de una Spec al primer raíl | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 9 | 0:29.7–0:35.8 | Estimación de tiempo del raíl | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 9 | 0:36.6–0:45.6 | Selección múltiple con ⌘ y asignación conjunta | D | `specs/components/SpecsBulkBar.tsx` | desactualizada |
| 9 | 0:47.0–0:54.2 | Tercer raíl con Codex seleccionado | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 9 | 0:56.0–1:06.0 | Launch all y comprobaciones previas | D | `specs/components/SpecsBulkBar.tsx` | desactualizada |
| 9 | 1:06.6–1:16.1 | Desglose de costes para los tres raíles | D | `specs/components/spec-panel/SpecLaunchDialog.tsx` | desactualizada |
| 9 | 1:18.1–1:23.8 | Tres ejecuciones simultáneas | D | `rails/components/SpecRailsList.tsx` | desactualizada |
| 9 | 1:27.2–1:35.8 | Registro con aviso de posible conflicto | D | `specs/components/spec-panel/RailFacts.tsx` | desactualizada |
| 9 | 1:39.2–1:46.6 | Vista en directo del tablero | D | `specs/components/SpecsBoard.tsx` | desactualizada |
| 9 | 1:48.4–2:00.4 | Respuesta a una pregunta desde la bandeja | D | `inbox/components/InboxDialog.tsx` | desactualizada |
| 9 | 2:01.0–2:05.4 | Reintento de la sincronización con Jira | D | `inbox/components/InboxDialog.tsx` | desactualizada |
| 9 | 2:06.2–2:11.0 | Aviso de entrega lista para revisar | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 9 | 2:12.4–2:18.8 | Revisión de las tres entregas | D | `missions/components/AgentDeliveryReceipt.tsx` | desactualizada |
| 9 | 2:20.4–2:26.9 | Tablero con cuatro tareas completadas y una pendiente | D | `specs/components/SpecsBoard.tsx` | desactualizada |


## Montaje publicado

Los capítulos originales dibujaban los controles de Desktop con código del propio vídeo o reproducían capturas de otra interfaz. El tablero actual tiene filtros y cadenas, la misión ofrece referencias y comandos y la ficha de Intent muestra criterios. En Plugins se ven tres integraciones disponibles en la demo. En Companion el trabajo detenido y la desconexión son avisos distintos. No se extrapolan las condiciones de la demo a una instalación real.

Se sustituyeron los planos y sus rótulos en bloque, incluidos los que compartían controles con la versión actual. EP03 pasa del constructor de Loops a la cadena del tablero, EP07 de la fusión a la lectura de un Intent y EP09 de los lanzamientos simultáneos a los costes de varios proyectos. EP06–08 usan la demo de Companion. La serie sigue en /learn, con portada de marca y número, texto en ocho idiomas y música sin locución. La transcripción recoge el contenido escrito.

| EP | Tiempo | Control o estado | Producto y main | Ubicación | Veredicto |
|---|---|---|---|---|---|
| 0 | 0:06–0:13 | Board muestra las Specs activas junto a los raíles. | D | `specs/components/SpecsBoard.tsx` | vigente |
| 0 | 0:13–0:20 | Abre Filters para ver las etiquetas. | D | `specs/components/SpecFiltersPopover.tsx` | vigente |
| 0 | 0:20–0:27 | Selecciona backend en la lista. | D | `specs/components/SpecFiltersPopover.tsx` | vigente |
| 0 | 0:27–0:34 | Done cierra la lista. Quedan siete Specs. | D | `specs/components/SpecsBoard.tsx` | vigente |
| 1 | 0:06–0:13 | Add project ofrece tres formas de empezar. | D | `projects/components/AddProjectDialog.tsx` | vigente |
| 1 | 0:13–0:20 | En un proyecto existente, el nombre visible es opcional. | D | `projects/components/AddProjectDialog.tsx` | vigente |
| 1 | 0:20–0:27 | Vuelve a Add project y elige New project. | D | `projects/components/AddProjectDialog.tsx` | vigente |
| 1 | 0:27–0:34 | Indica el nombre y la ubicación del repositorio. | D | `projects/components/AddProjectDialog.tsx` | vigente |
| 2 | 0:06–0:13 | Abre Mission en my-saas-app. | D | `missions/components/MissionHome.tsx` | vigente |
| 2 | 0:13–0:20 | @ abre el selector de referencias. | D | `missions/components/AgentComposer.tsx` | vigente |
| 2 | 0:20–0:27 | / muestra comandos como /model. | D | `missions/components/ComposerCommandPanel.tsx` | vigente |
| 2 | 0:27–0:34 | Está seleccionado Sonnet con esfuerzo medio. | D | `missions/components/AgentComposer.tsx` | vigente |
| 3 | 0:06–0:13 | Abre el menú de Live activity feed a la derecha. | D | `specs/components/spec-chain/ChainCard.tsx` | vigente |
| 3 | 0:13–0:20 | Abre el diálogo para cambiar el nombre. | D | `specs/components/spec-chain/ChainCard.tsx` | vigente |
| 3 | 0:20–0:27 | De vuelta en la cadena, busca la segunda Spec. | D | `specs/components/spec-chain/ChainCard.tsx` | vigente |
| 3 | 0:27–0:34 | Move up está desactivado. La primera Spec ya está en ejecución. | D | `specs/components/spec-chain/ChainCard.tsx` | vigente |
| 4 | 0:06–0:13 | Abre Settings desde la barra superior. | D | `settings/pages/GlobalSettingsPage.tsx` | vigente |
| 4 | 0:13–0:20 | En MCP, el servidor de la demo está apagado. | D | `settings/components/McpSettingsSection.tsx` | vigente |
| 4 | 0:20–0:27 | Mobile indica que el acceso también está desactivado. | D | `settings/components/MobileAccessSection.tsx` | vigente |
| 5 | 0:06–0:13 | Abre Plugins para ver el catálogo. | D | `plugins/pages/PluginsPage.tsx` | vigente |
| 5 | 0:13–0:20 | Global muestra Headroom AI. | D | `plugins/pages/PluginsPage.tsx` | vigente |
| 5 | 0:20–0:27 | Project muestra Jira y Serena. | D | `plugins/pages/PluginsPage.tsx` | vigente |
| 5 | 0:27–0:34 | All vuelve a mostrar los dos grupos. | D | `plugins/pages/PluginsPage.tsx` | vigente |
| 6 | 0:06–0:13 | Abre el menú de la demo de Companion. | C | `shell/companion_shell.dart` | vigente |
| 6 | 0:13–0:20 | Elige acme-storefront para ver sus misiones. | C | `project/project_shell.dart` | vigente |
| 6 | 0:20–0:27 | Pulsa Board para ver las Specs abiertas. | C | `board/specs_zone.dart` | vigente |
| 6 | 0:27–0:34 | Rails muestra la cadena Milestone 2. | C | `specs/spec_rails_list.dart` | vigente |
| 7 | 0:06–0:13 | Busca en el tablero la Spec de restablecimiento de contraseña. | C | `board/specs_zone.dart` | vigente |
| 7 | 0:13–0:20 | La Spec 14 es un Intent con tres criterios. | C | `specs/spec_intent_editor.dart` | vigente |
| 7 | 0:20–0:27 | Abre el menú para leer las opciones sin elegir ninguna. | C | `specs/spec_screen.dart` | vigente |
| 8 | 0:06–0:13 | Abre la bandeja para ver los dos avisos. | C | `inbox/inbox_screen.dart` | vigente |
| 8 | 0:13–0:20 | See options muestra las acciones para la Spec detenida. | C | `inbox/inbox_screen.dart` | vigente |
| 8 | 0:20–0:27 | Vuelve a la bandeja y busca el aviso de red. | C | `inbox/inbox_screen.dart` | vigente |
| 8 | 0:27–0:34 | El menú permite reintentar ahora o esperar a que vuelva la red. | C | `inbox/inbox_screen.dart` | vigente |
| 9 | 0:06–0:13 | Abre las estadísticas de todos los proyectos. La primera vista abarca siete días. | D | `analytics/pages/DesktopAnalyticsPage.tsx` | vigente |
| 9 | 0:13–0:20 | Selecciona 30d para ver los últimos treinta días. | D | `analytics/pages/DesktopAnalyticsPage.tsx` | vigente |
| 9 | 0:20–0:27 | Cambia a 90d para ver los costes por proyecto en noventa días. | D | `analytics/pages/DesktopAnalyticsPage.tsx` | vigente |

Cada vídeo abre con título y resumen durante seis segundos. Tras el último plano hay seis segundos de síntesis y seis de firma. La composición de 1920 × 1080 conserva el fondo grafito, la línea a x=458, la columna de Newsreader, el reloj en IBM Plex Mono, el trazo naranja, el cursor y la marca animada. La hora del relato se sustituye por el tiempo de reproducción. El clip conserva la proporción del dispositivo dentro del marco. Las transiciones de la interfaz se muestrean a ocho fotogramas por segundo y se sostiene el último para leer. Cada grupo del guion empieza desde la demo, por lo que hay cortes entre acciones independientes.

### Reproducción de las grabaciones

1. Compilar las dos demos según los pasos 1 y 2 de [las capturas](demo-evidence.md#reproducción-y-comprobación). Se usan los fixtures del cliente y `lib/data/demo_mcp_client.dart`, sin iniciar sesión. La configuración de red de prueba se comparte en `scripts/prepare-demo.mjs`.
2. Con Playwright Chromium y FFmpeg con libx264, ejecutar `node scripts/record-learn.mjs RUTA_CLIENT_DIST_DEMO RUTA_BUILD_WEB`. Se pueden pasar números de episodio al final. Las coordenadas de las pulsaciones se guardan en `public/videos/epN.json`.
3. Aplicar una vez a los clips recién grabados `node scripts/score-learn.mjs 0 1 2 3 4 5 6 7 8 9` para incorporar las cartelas temporizadas y la pista de cada episodio con fundido. El reproductor superpone los textos de `episodes.json` en el idioma seleccionado.
4. Con FFmpeg, ffprobe y Tesseract (inglés) disponibles, ejecutar `node --test scripts/learn.test.mjs` y `npx vitest run src/test/VideosPage.test.tsx`. Comprobar cada corte en el reproductor antes de publicar.

La prueba coteja los tiempos, rótulos, productos y rutas anteriores con el inventario revisado de `scripts/learn-original.json`. Extrae un fotograma al quinto segundo de cada acción del montaje actual y lee los controles en inglés con Tesseract. El control de reproducción se mide respecto al primer renglón dibujado en la vista integrada. También se comprueban el crecimiento del trazo, la tipografía de la nota, la sombra de Desktop, el bisel, la batería y el indicador inferior de Companion. La hora del marco de teléfono pertenece al grafismo original.
