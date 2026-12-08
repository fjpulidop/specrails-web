<!-- guide-revision: mission-first-v1 -->

# Conecta integraciones del proyecto

Los plugins conectan Specrails con herramientas y sistemas del proyecto, como ayudas de navegación por el código o un proveedor externo de tickets. Cada proyecto decide qué plugins usa; instalar uno en un proyecto nunca afecta a otro.

## Instala desde el catálogo

Abre **Plugins** desde la barra lateral y elige el proyecto. El catálogo solo contiene plugins incluidos con la app: no hay un registro remoto ni se carga código de terceros en tiempo de ejecución. Cada tarjeta muestra su estado (**Activo**, **Desactivado**, **Degradado** o **Huérfano**) y lo que requiere.

**Instalar** muestra primero los **Archivos que cambiarán** y los requisitos previos, y después instala con el progreso visible. Un plugin solo añade sus propias entradas a la configuración MCP del proveedor para ese proyecto, nunca reescribe el archivo y se revierte si no puede verificar que está sano. **Desinstalar** quita solo lo que pertenece al plugin, y **Eliminar huérfano** limpia las entradas que dejó un cambio interrumpido.

## Comprueba propiedad y credenciales

Revisa la configuración requerida del plugin y usa la cuenta y el proyecto externo previstos. Las credenciales y reglas de acceso pertenecen a esa integración; activar un plugin no concede acceso a todos los recursos del sistema externo.

Antes de ejecutar un rail, Specrails da al agente las herramientas de los plugins instalados y sanos; un plugin degradado se omite en esa ejecución y el rail se lanza igualmente. Las misiones también recogen la configuración MCP del proyecto. Prueba la conexión y revisa los datos importados antes de implementar. Conserva los identificadores externos para que las actualizaciones lleguen al registro correcto.

## Añade repositorios sin dividir el backlog

Añadir un repositorio no crea otro propietario de integración ni fusiona un backlog ajeno. Las specs pueden abarcar varios repositorios con una integración de tickets compartida.

Si el plugin no está disponible o falla, conserva el error y evita repetir escrituras que creen duplicados. Consulta [Jira](/docs/integrations-jira-integration) para la vinculación del proyecto y [MCP](/docs/integrations-mcp-server) para las herramientas del agente.
