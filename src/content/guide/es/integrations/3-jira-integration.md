<!-- guide-revision: mission-first-v1 -->

# Mantén Jira vinculado al proyecto

La integración con Jira vincula las specs de un proyecto con incidencias de un tablero de Jira y mantiene sus estados sincronizados mientras avanza el trabajo. La selección de repositorios indica dónde cambiar código; no redefine quién gestiona Jira.

## Configura la relación

Abre **Plugins**, elige **Conectar** en la tarjeta de Jira y selecciona el proyecto. El asistente tiene cuatro pasos: conectar tu cuenta (la URL de Jira más el email de una cuenta y un token de API para Jira Cloud, o un token de acceso personal para Jira Data Center), elegir el proyecto de Jira, asignar estados (opcional; si no, se usa la detección automática por categoría) y **Conectar**. El token se guarda cifrado en tu equipo; la app solo muestra si hay uno.

Revisa identificadores, títulos y descripciones importados antes de ejecutar. Decide qué se mantiene en Jira y qué detalles se refinan en Specrails. No crees copias independientes de una incidencia solo para apuntar a otro repositorio. Un proyecto se sincroniza con un único tablero; proyectos distintos pueden usar tableros distintos.

## Sigue la sincronización

Lanzar un rail pasa la incidencia vinculada a en curso. Una ejecución correcta la pasa a tu estado de revisión, y solo llega a hecho cuando se fusiona la pull request de la entrega o aceptas el resultado local; una ejecución fallida vuelve a pendiente con un comentario que incluye el resultado, el id de ejecución, el coste y la duración. Specrails consulta Jira periódicamente para recoger los cambios hechos en el tablero, así que aparecen dentro del intervalo de consulta, no al instante. Una spec creada en un [Intent](/docs/missions-intent-mode) solo llega a Jira cuando su entrega llega a revisión.

Las specs respaldadas por Jira muestran su clave en la tarjeta, con **Abrir en Jira**. La tarjeta de conexión de Jira ofrece **Sincronizar ahora**, la lista **Actualizaciones pendientes de Jira** con **Reintentar**, el interruptor de sincronización y **Desconectar**. Al desconectar, el proyecto vuelve a specs locales; los metadatos de Jira existentes se conservan sin usar, no se borran.

## Revisa las actualizaciones

Comprueba la clave antes de escribir en Jira. El estado local y el flujo de Jira son sistemas distintos: terminar una ejecución no demuestra que una transición remota haya funcionado. Las escrituras pasan por una cola con reintentos, y una actualización que sigue fallando aparece en Pendientes como fallo de sincronización con Jira en lugar de perderse.

Si falla la sincronización, inspecciona el error y reconcilia la incidencia antes de repetir. Añadir otra carpeta conserva el backlog y la integración del proyecto lógico.
