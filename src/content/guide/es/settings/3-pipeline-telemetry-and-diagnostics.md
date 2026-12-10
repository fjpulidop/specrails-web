<!-- guide-revision: mission-first-v1 -->

# Diagnostica un problema con evidencias

Un informe útil identifica versión, operación y fallo observable sin exponer datos ajenos al problema.

## Recoge el estado relevante

Anota sistema operativo, versión de Specrails, proveedor, identificador de ejecución o conversación y error exacto. Incluye paso y logs relevantes. Distingue una interfaz desconectada de una base vacía: comprueba backend y runtime antes de concluir que se perdieron registros.

Para entregas, identifica repositorio, rama y acción. Conserva cambios y worktrees hasta entender el fallo. Para navegador, indica si usabas la aplicación nativa o la versión de desarrollo en navegador.

## Guarda un informe de problema

**Informar de un problema** guarda un ZIP en tu equipo; no se sube nada. Ábrelo desde **Ajustes ▸ Acerca de**, desde el aviso que aparece tras una parada del servidor o escribiendo *informar de un problema* en la paleta de comandos. Antes de guardar, la ventana lista cada archivo y muestra su contenido: versiones y sistema operativo, ajustes de la app sin secretos, logs del servidor, paradas inesperadas y momentos en que la app no respondía. Los tokens, claves, contraseñas y credenciales en URLs se ocultan y tu carpeta personal aparece como `~`, pero lee los archivos antes de compartirlos: aún puede aparecer el nombre de un proyecto o de un archivo.

## Si el servidor local se detiene

La aplicación de escritorio ejecuta un pequeño servidor local y lo reinicia si se detiene; las ventanas abiertas se reconectan solas y la barra de estado muestra **Reconectando…** durante unos segundos. Un aviso explica cuándo y por qué se detuvo, y el trabajo que estaba en marcha en ese momento puede necesitar un reintento. Tras tres reinicios en un minuto, Specrails deja de reintentar y muestra un diálogo con **Reintentar**; tus proyectos guardados siguen en el disco.

## Comparte un informe acotado

Elimina credenciales, tokens y código ajeno al fallo. Proveedores, integraciones y diagnósticos tienen sus propios límites de datos; «local-first» no significa que toda operación configurada sea offline.

Describe cómo reproducirlo y qué esperabas en el [registro de incidencias](https://github.com/fjpulidop/specrails-desktop/issues).

## Telemetría del pipeline

La telemetría del pipeline registra localmente trazas, métricas y logs de los jobs del pipeline en cola, en el formato estándar OpenTelemetry. Está activada por defecto en los proyectos sin una elección guardada; desactívala en **Ajustes del proyecto ▸ Telemetría**. Cuando un job tiene telemetría, **Exportar diagnóstico** descarga un ZIP con los metadatos del job, las señales, el log y un resumen legible. Las ejecuciones de loops y las sesiones interactivas como las misiones no se instrumentan. No se envía nada a ningún sitio.

## Evidencia al finalizar

El historial del loop conserva el resultado final independientemente de la telemetría
opcional del proveedor. Separa ejecución, aceptación de Core y entrega, y distingue
pasos, evaluaciones del decider y turnos del agente. Los tiempos e intentos por fase
proceden del registro de Core; no se deduce un coste por fase a partir del total. Con
runtimes antiguos, la evidencia queda como no disponible. Consulta cómo [interpretar el
resultado de Implement](/docs/pipeline-the-job-detail-view).
