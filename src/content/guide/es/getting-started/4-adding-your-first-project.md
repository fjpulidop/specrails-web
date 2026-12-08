<!-- guide-revision: mission-first-v1 -->

# Añade un proyecto y sus repositorios

Un proyecto representa un producto con un único backlog compartido. Puede incluir un repositorio, varios repositorios o carpetas adicionales de contexto.

## Crea el proyecto

Elige **Añade tu primer proyecto** en la pantalla de bienvenida o **Añadir proyecto** en la barra lateral. Selecciona la carpeta principal (la raíz de tu repositorio) y, si quieres, un nombre reconocible; si no, Specrails usa el nombre de la carpeta. Primero se comprueba rápidamente que estén las herramientas necesarias: si falta algo esencial, **Añadir** queda desactivado y **Más información** explica cómo instalarlo.

No hay asistente de configuración ni comandos que ejecutar. El proyecto aparece al instante en la barra lateral y puedes abrirlo enseguida. En segundo plano, Desktop prepara el espacio de trabajo del proyecto con su motor integrado, Specrails Core: un pequeño punto que late en la fila del proyecto indica ese trabajo y desaparece cuando está listo. Si la preparación falla para un proveedor, el proyecto sigue funcionando con los demás; aparece un punto ámbar, y al pulsarlo se reintenta.

Las misiones, Intent y las specs funcionan desde el primer momento. Esta preparación no modifica tu repositorio: Specrails guarda sus propios archivos en su directorio de datos (consulta [dónde se guardan tus datos](/docs/settings-where-your-data-lives)).

Para un proyecto existente, usa **Ajustes del proyecto ▸ General ▸ Repositorios y carpetas** para añadir las demás carpetas que forman parte del producto y elegir la rama de integración de cada repositorio. Los nombres de los repositorios permiten distinguir rutas como `frontend/src/index.ts` y `api/src/index.ts`; los identificadores estables de pertenencia mantienen separado su contexto.

## Selecciona dónde implementar

Una spec sin selección explícita apunta al repositorio principal. Selecciona todos los repositorios que requiera el cambio antes de lanzarlo. Leer otra carpeta no la convierte en objetivo de implementación. Las carpetas secundarias sin Git aportan contexto, pero no pueden ser objetivos adicionales de implementación aislada.

El backlog y las integraciones pertenecen al proyecto. Añadir una carpeta utilizada en otro proyecto no importa sus tickets ni su relación con Jira.

## Varios proyectos sobre un repositorio

Puedes añadir a un proyecto nuevo un repositorio que ya usa otro proyecto. Los proyectos son independientes: cada uno tiene sus propias specs, ejecuciones, ajustes y espacio de trabajo de Specrails. Solo se comparte el checkout del código. Eliminar un proyecto deja intactos los demás.

Siguiente: [oriéntate en el espacio de trabajo](/docs/getting-started-the-dashboard-tour), [varios repositorios](/docs/getting-started-multiple-repositories) y [tu primera misión](/docs/missions-first-mission).
