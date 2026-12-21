<!-- guide-revision: mission-first-v1 -->

# Sub-agents {#sub-agents}

Some providers split a task among sub-agents that work in parallel. They are on by default, and each one adds to the cost. Turn them off in **Project settings ▸ Sub-agents**, or choose there, under **Run sub-agents with**, another provider and model for them.

Desktop detects installed CLIs such as Claude Code and Codex. Each task has its own options. For sub-agents, use the mission provider or choose Claude or Codex in project settings. The list shows detected providers and keeps your saved selection.

## See what a mission uses

**Usage**, next to the message box, shows the tokens and cost of the mission, by agent: the main agent and its sub-agents. It warns you when the conversation fills most of the agent's window. When it is nearly full, `/compact` (or **Start fresh with a summary**) begins a new session that knows only a summary of the mission. Your history stays.

## Connectors

Missions can use the connectors and MCP servers you set up in Claude or Codex. They start on, and some add thousands of tokens to every request. **Settings ▸ AI providers ▸ Connectors in missions** lists them: switch off the ones you don't need. **Measure sizes** estimates how much each one adds.

[Work with several missions](4-custom-agents-catalog.md)
