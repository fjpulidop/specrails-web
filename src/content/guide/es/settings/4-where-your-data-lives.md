<!-- guide-revision: mission-first-v1 -->

# Qué datos debes respaldar

Los repositorios y los registros locales de Specrails son partes distintas del espacio de trabajo. Respalda ambas para protegerlo o trasladarlo.

## Conserva las dos capas

El código sigue en las carpetas registradas. Specs, artefactos del runtime, worktrees e historial pueden tener ubicaciones gestionadas diferentes. El directorio de datos por defecto es `~/.specrails`; una configuración explícita del entorno puede cambiarlo. **Ajustes ▸ Acerca de** muestra la ubicación exacta de la base de datos. Specrails no reescribe el `.gitignore` de tu repositorio ni dispersa en él sus propios archivos; la excepción deliberada son tus specs de OpenSpec, que viven en el repositorio bajo `openspec/` para versionarse y revisarse junto al código.

Un proyecto con varios repositorios conserva un backlog y una identidad de integración, con miembros separados. Añadir una carpeta no importa el historial de otro proyecto.

## Recupera disco de los worktrees conservados

Cada ejecución de un rail trabaja en su propio worktree de Git. Cuando una ejecución termina, Specrails elimina ese worktree solo si puede demostrar que no se perdería nada; si no, lo conserva. **Ajustes ▸ Almacenamiento** lista los worktrees conservados de todos los proyectos con su tamaño, su tiempo sin uso y lo que se perdería al quitarlos. Selecciona los marcados como sin nada que perder y elige **Quitar**; las ramas se conservan salvo que también pidas borrar las que no contienen nada nuevo. No se pueden seleccionar los worktrees con cambios sin confirmar o con archivos que solo existen ahí.

Los archivos que Specrails añade al worktree de una ejecución nunca entran en la pull request. Si alguno cambió durante la ejecución, se aparta en lugar de borrarse, y **Archivos guardados fuera de una PR**, en el mismo panel, lista esas carpetas para que puedas inspeccionarlas o borrarlas.

## Mueve o elimina con contexto

Antes de trasladar un repositorio o borrar un proyecto, revisa ejecuciones, entregas e historial de procesos. Quitar una carpeta del proyecto no debe borrar sus fuentes, pero eliminar registros puede eliminar su historial.

Detén la aplicación antes de restaurar manualmente una base de datos. Conserva la copia original hasta comprobar proyectos y rutas. No resuelvas un error de arranque borrando el directorio sin saber qué contiene.
