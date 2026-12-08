<!-- guide-revision: mission-first-v1 -->

# Instala y conecta tu proveedor

Instala Specrails, comprueba sus requisitos e inicia sesión en el proveedor elegido antes de pedir trabajo al agente.

## Elige la aplicación

Descarga el instalador para tu equipo desde [Descargas](/download), que muestra los instaladores publicados en [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Los builds nativos se dirigen a macOS con Apple Silicon (`.dmg`) y a Windows x64 o ARM64 (`.exe`). La aplicación nativa incluye el Node.js, npm y Git que necesita, así que un equipo recién instalado normalmente no necesita nada más de Specrails.

La distribución npm abre Specrails en tu navegador y necesita Node.js 20.19+, Git y la CLI de un proveedor autenticada:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Abre `http://127.0.0.1:4200`. Esto no instala la aplicación nativa ni habilita ventanas de misión separadas. Evita ejecutar ambas distribuciones en el mismo puerto.

En ambos casos, Desktop es el único software de Specrails que instalas. La aplicación nativa incluye Specrails Core, su motor; la distribución npm descarga por sí misma la versión de Core correspondiente cuando prepara un proyecto.

## Completa la configuración

Instala al menos un proveedor compatible con su propia CLI e inicia sesión: Claude Code, Codex CLI, Gemini CLI o Kimi Code. También puedes conectar un [motor local](/docs/integrations-ai-providers). Specrails detecta las CLI instaladas; si falta una herramienta necesaria, **Más información** muestra los comandos de instalación para tu sistema operativo y puedes volver a comprobarlo sin reiniciar.

No hay ninguna cuenta que crear. El primer arranque muestra una pantalla de bienvenida con **Añade tu primer proyecto** y **Pruébalo en un proyecto de ejemplo**. Después, Desktop usa Core para preparar los archivos de flujo de tu proyecto: no hay un paquete de Core aparte que instalar ni un comando que ejecutar, y Core no incluye una suscripción a modelos.

Si la configuración indica un runtime ausente o una actualización pendiente, resuelve ese estado en Desktop antes de lanzar implementaciones. **Ajustes ▸ Actualizaciones ▸ Specrails Core** muestra la versión de Core en uso y ofrece **Completar actualización** tras una actualización interrumpida; no intentes instalar Core a mano. Conserva el error mostrado: una vista vacía no demuestra que tus proyectos se hayan borrado.

Siguiente: [prueba el proyecto de ejemplo](/docs/getting-started-try-the-sample-project) o [añade tu proyecto](/docs/getting-started-adding-your-first-project).
