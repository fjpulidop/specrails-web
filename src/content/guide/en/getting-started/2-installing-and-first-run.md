<!-- guide-revision: mission-first-v1 -->

# Install and connect your provider

Install Specrails, check its prerequisites and sign in to the provider you intend to use before asking an agent to work.

## Choose the application

Download an installer for your machine from the [download page](/download), which lists the installers published on [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Native builds target macOS on Apple Silicon (`.dmg`) and Windows on x64 or ARM64 (`.exe`). The native app bundles the Node.js, npm and Git it needs, so a fresh machine usually needs nothing else from Specrails.

The npm distribution serves Specrails in a browser and needs Node.js 20.19+, Git and an authenticated provider CLI:

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Open `http://127.0.0.1:4200`. This does not install the native app or enable separate native mission windows. Avoid running both distributions on the same port.

Either way, Desktop is the only Specrails software you install. The native app includes Specrails Core, its engine; the npm distribution downloads the matching Core version itself when it prepares a project.

## Complete setup

Install and sign in to at least one supported provider with its own CLI: Claude Code, Codex CLI, Gemini CLI or Kimi Code. You can also connect a [local engine](/docs/integrations-ai-providers) instead. Specrails detects the installed CLIs; if a required tool is missing, **More info** shows install commands for your operating system, and you can check again without restarting.

There is no account to create. The first launch shows a welcome screen with **Add your first project** and **Try it on a sample project**. Desktop then uses Core to prepare the workflow files for your project: there is no separate Core package to install or command to run, and Core does not include a model subscription.

If setup reports a missing runtime or a pending update, resolve that status in Desktop before launching implementations. **Settings ▸ Updates ▸ Specrails Core** shows the Core version in use and offers **Finish updating** after an interrupted update; don't try to install Core by hand. Keep the reported error: an empty view is not proof that your projects were deleted.

Next: [try the sample project](/docs/getting-started-try-the-sample-project) or [add your project](/docs/getting-started-adding-your-first-project).
