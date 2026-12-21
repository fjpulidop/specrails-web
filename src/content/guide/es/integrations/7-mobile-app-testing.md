<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow transmite el iOS Simulator y los emuladores de Android dentro de Specrails. Con él activado, un agente que construye una Spec puede ejecutar la app que construye y sus propias pruebas en un dispositivo. **Instalar** ejecuta la configuración de Tapflow, que puede pedirte la contraseña e instalar el SDK de Android. Después, **Activar Tapflow** mientras pruebas y **Desactivar Tapflow** al terminar; los dispositivos se inician cuando hacen falta. Necesita macOS en Apple Silicon.

## El catálogo

| Plugin | Alcance | Qué hace |
| --- | --- | --- |
| **Headroom AI** | Todo Specrails | Envía las peticiones de Claude y Codex a través de un proxy local que ahorra tokens |
| **Tapflow** | Todo Specrails | Ejecuta simuladores de iPhone y emuladores de Android, para que los agentes puedan probar las apps móviles que construyen |
| **Jira** | Un proyecto | Mantiene las Specs de un proyecto sincronizadas con un [tablero de Jira](3-jira-integration.md) |
| **Serena** | Un proyecto | Ayuda al agente a orientarse en el código por símbolos y referencias, no solo por texto |

Un plugin **Global** se aplica en todas partes. Un plugin de **Proyecto** solo afecta a los proyectos donde lo configures.

Cada tarjeta tiene un botón: **Instalar**, **Gestionar** cuando ya está instalado, o **Revisar** cuando algo necesita tu atención.

[Añade plugins](2-plugins.md)
