<!-- guide-revision: mission-first-v1 -->

# Search, the inbox and the live board

Three places help you keep track of several projects at once: the command palette finds things and runs actions, the **Needs attention** inbox lists what waits for you, and the live board shows every run in one view.

## Search and act with ⌘K

Press **Cmd+K** (**Ctrl+K** on Windows and Linux). With an empty box, **Jump back in** lists your most recent missions and jobs; **Cmd/Ctrl+1** to **6** opens one directly. Type to search missions, projects, specs and recent jobs, or start with a prefix to search one source:

| Prefix | Searches |
| --- | --- |
| `#` | Specs of the open project; `#12` finds spec 12 |
| `@` | Missions, by title and conversation content |
| `/` | Desktop and project settings, opened at the right block |
| `f:` | Files of the open project |
| `log:` | A compact index of job logs: commands, loop names, phases and failure diagnoses |
| `?` | This guide's pages and headings |
| `>` | Actions: new spec, launch or move a spec, open its review, hand off or pause an Intent, switch theme or mode, run a loop, undo and more |

Matching ignores case and accents. Actions only appear where they work, and each shows its keyboard shortcut.

## Answer the inbox

The **Inbox** button in the title bar (**Cmd+Shift+I**, **Ctrl+Alt+I** on Windows and Linux) opens **Needs attention**: reviews ready to decide, questions an agent is waiting on, failed or blocked runs, runs paused at a spend limit, Jira updates that could not sync, paused milestones and mission cards waiting for your decision, grouped by project.

Each row has one main button, such as **Open review**, **Answer**, **Resume**, **Retry** or **Raise limit**. **More actions** offers **Snooze 1 hour**, **Snooze until tomorrow**, **Done**, **Mark as read** or **Mark as unread**, and muting the project. A snoozed or done item comes back by itself if its state changes.

## Watch every run on the live board

Open the **Live board** from the title bar or with **Cmd+Shift+B** (**Ctrl+Shift+B**). **By status** shows **Needs attention** (the same items and count as the inbox), **In progress** and **Done today**; **By mission** groups runs under the mission that launched them. Each card shows the run's state, step, engine, elapsed time, cost when known and the same main action as the inbox. Filter by project, kind or engine. In the native app the board opens as its own window, so you can keep it on a second screen.

## Choose your notifications

Specrails notifies you when something needs you: a question or mission reply, a review ready, a failed, blocked or stalled run, a spend limit or a finished job. Away from the app you get a system notification; elsewhere in the app, a small toast; if you are already looking at it, nothing. Choose categories, a sound, the Dock badge or mute a project in **Settings ▸ Notifications**.
