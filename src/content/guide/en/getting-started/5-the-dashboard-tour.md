<!-- guide-revision: mission-first-v1 -->

# Find your way around the workspace

Mission mode is the starting point for talking to the agent and following the work. Board mode gives the same project backlog an organizational view.

## Start with the mission

Select the project, open a mission and use the composer to describe an outcome. The provider, model and permission controls apply to agent operations; choose settings appropriate to the task. Use references to identify a spec, file or repository precisely.

The workspace brings together conversation, delivery cards, files, Git, browser and terminal. Open only the panels you need: reading code does not require an editor, and inspecting a process does not require another terminal session.

## Use Board when organizing work

Board groups specs by status and priority. Rails let you choose a loop and inspect an implementation's steps. Switch views to plan several specs or spread independent work across rails; returning to the mission keeps the conversation as your place to direct the work.

In the native app, [separate mission windows](/docs/missions-mission-windows) let you keep independent tasks visible. The agent remains in the shared local backend. Settings, a job opened from a mission, and Loops and Plugins in Mission mode also open as windows of their own; in the browser version they open as panels.

## Read the status bar

The thin bar at the bottom stays empty while there is nothing to say:

- **Connection** reads **Reconnecting…** or **Offline** only when the app loses its local server.
- **Update** appears when a new version is ready and the app has been idle for a moment. See [updates](/docs/settings-updates).
- **Plan usage** shows the provider closest to its subscription limit: neutral below 80 %, amber from 80 %, red from 90 %, and the reset time when the provider refuses requests. Hover or click it for every provider's windows. Usage includes activity outside Specrails; unavailable values are not zero.
- **App resources** appears while work runs: CPU, memory and processes by source, the ports each rail's run uses, and responsiveness. In the native app, **Keep computer awake** is here too; while it is on, a cup icon says so.
- The **terminal toggle** opens the [project terminal](/docs/insights-the-integrated-terminal) (**Cmd+J** / **Ctrl+J**).

## Arrange conversations and find things

Use Split View to compare different missions; a conversation already visible does not offer a redundant split action. The sidebar holds your projects and missions, with Docs, Analytics, Companion and Settings in its bottom row.

**Cmd/Ctrl+K** opens the command palette, the **Needs attention** inbox collects what waits for you, and the **live board** shows every run of every project. See [search, inbox and live board](/docs/getting-started-search-inbox-and-live-board). Press **?** for the shortcuts cheatsheet, which also searches this guide.
