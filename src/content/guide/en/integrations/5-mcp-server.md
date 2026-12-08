<!-- guide-revision: mission-first-v1 -->

# Give the agent project-aware tools

Specrails MCP exposes structured tools for project context, specs, rails, loops, deliveries and observation. The mission agent uses them to operate the application with recorded state, and external assistants such as Claude Code or Codex can use them to drive Specrails from outside the app.

## Connect Claude Code or Codex

Specrails MCP is on by default. Open **Settings ▸ MCP** and click **Connect** next to Claude Code or Codex, or run one command in a terminal:

```bash
specrails-desktop mcp connect --client claude   # or codex
```

Specrails adds itself to the client's own configuration, keeps a backup of the file, writes no access token and checks the connection right away. Running it again is harmless. Start a new Claude Code or Codex session afterwards. **Copy command** shows the client's own command if you prefer to run it yourself. For other assistants, use **Copy client config**.

`specrails-desktop mcp status` shows which clients are installed and connected. If something doesn't work, run `specrails-desktop mcp doctor`. It checks the app, the access token file, the bridge and the Node that runs it, each client's entry and a real connection, and gives the fix for each problem. It changes nothing. After a Node upgrade, click **Connect** again if your assistant stopped finding Specrails.

## Decide what an assistant may do

**Settings ▸ MCP** keeps connected assistants under four permission tiers. **Read** is always on; **Write**, **AI spawn** (launching rails and runs that cost money) and **Destructive** are on by default, and you can switch any of them off. A call that needs a switched-off tier is refused with a message naming it. These tiers govern external assistants only; the mission agent has its own permission levels.

**Ask before spending** (in the same panel) is the amount above which an assistant must ask you before starting paid work; merges, pull requests and deletions always ask. With **Simplified MCP tools** on (the default), assistants get a compact set of 15 tools such as `specrails_overview`, `specrails_inbox`, `specrails_specs`, `specrails_rails`, `specrails_runs` and `specrails_wait`, with suggested next steps and answers in your language. Specrails' own missions always use this set.

Every decision reaches you as a short menu with the recommended option first. Before anything irreversible, or paid work above your limit, the assistant shows a preview and asks; your yes applies only to that exact action. The MCP server lives inside the app and listens only on your machine, so Specrails must be running; closing the window keeps it running in the tray.

## For agents only: connect your client

When a person asks an agent to connect, read the [dedicated MCP connection runbook](https://specrails.dev/for-agents/mcp.md). It covers the one-command connect, manual registration for Claude Code and Codex, verification and troubleshooting. The web version is plain Markdown and needs no JavaScript.

Keep Specrails running. No token belongs in client configuration. Registration alone is not proof of connection: complete `initialize`, `tools/list` and a read-only call, such as `specrails_overview` with `{"action":"app"}`.

## Keep references scoped

A logical project owns its backlog. Repository identifiers select individual code roots, while a spec or coordinated execution can name several repositories. The same file path in two repositories is not the same reference.

Prefer the coordinated rails and loops tools for multi-repository implementation. Legacy direct job spawning remains limited to the primary repository and requires explicit selection in a multi-repository project; it is not a shortcut for changing an arbitrary secondary repository.

## Drive an Intent

An agent can run a whole Intent through MCP. `intent_start` sends its message as the first turn. `intent_add_repository` adds a repository to the Intent and `intent_launch_order` records the order between the repositories’ pull requests. `intent_hand_off` and `intent_relaunch` accept `options.verifyInCi` to leave verification to CI when a check cannot run here. The Hand off preview names the repositories that have no check.

## Inspect the tool result

Tool availability is not proof that an action succeeded. Read structured errors and returned identifiers. Use the current project inventory rather than guessing an ID, path or loop capability from an old conversation.

The active mission connection can deliver explicitly promoted [steering messages](/docs/missions-steering-and-receipts) at safe tool boundaries when native delivery is unavailable. That does not interrupt an operation already in flight.
