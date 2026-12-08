<!-- guide-revision: mission-first-v1 -->

# Un proyecto, varios repositorios

Usa una spec compartida cuando una función atraviese varios repositorios, por ejemplo un endpoint y el cliente que lo consume.

## Define los límites

Añade los repositorios al mismo proyecto en **Ajustes del proyecto ▸ General ▸ Repositorios y carpetas**, ponles nombre y elige la rama de integración de cada uno, por ejemplo `staging`. Los rails y las misiones nuevos parten de ella, e **Integrar en local** fusiona en ella. Selecciona los repositorios afectados en la spec. Las specs antiguas sin alcance explícito usan el principal. Un lanzamiento puede añadir alcance, pero no omitir un repositorio requerido por sus specs.

Antes de la ejecución coordinada se preparan los worktrees Git de los repositorios seleccionados. Cada referencia de archivo y cada entrega conservan su identidad de repositorio. Los pasos shell personalizados deben indicar el repositorio explícitamente en ejecuciones con varios repositorios.

## Acepta el cambio completo

La tarjeta de entrega muestra una sección por repositorio. Revísalos e intégralos por separado. La spec compartida termina solo cuando se aceptan todas las entregas requeridas, incluidos los resultados explícitos sin cambios. Si una integración funciona y otra falla, la primera queda registrada; resuelve y reintenta la parte pendiente.

Git no convierte varios repositorios en una transacción atómica. Que uno esté en verde no significa que toda la función esté entregada.

No se puede cambiar o separar un repositorio mientras haya specs o trabajo activo que lo referencien. Separarlo nunca borra archivos locales. Consulta las [decisiones de entrega](/docs/missions-review-and-delivery).

## Con Intent

Un [Intent](/docs/missions-intent-mode) también puede trabajar en varios repositorios, cada uno en su propio worktree en la misma rama. **Entregar** entrega una PR por repositorio. Cada descripción incluye un bloque «Part of a multi-repository change» que lista los repositorios hermanos con los enlaces a sus PR y «Merge after: …». Fusionar o publicar un repositorio antes que aquellos de los que depende se rechaza con **Primero mergea los PRs de los que depende**; aun así puedes forzarlo tras confirmar, con **Forzar de todos modos**.
