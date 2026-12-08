<!-- guide-revision: mission-first-v1 -->

# Use the mission conversation

The mission conversation is the primary place to work with Specrails. It combines project context, references, tools and delivery decisions while Board remains available for direct organization.

## Begin with intent

Describe the outcome and constraints. Ask for investigation when the implementation is not yet clear, and review a spec before launching substantial work. Use `@` for relevant context and `#` for a spec or other recorded reference; spec results take priority in the picker. `@rail-N` references a rail with its specs and state.

References belong where you insert them in the message. Check the selected repository when adding files with similar paths. Spec numbers and run ids in the agent's replies are clickable.

## Set the agent's permission level

The level beside the composer decides what the agent may do; press **Shift+Tab** to cycle it. Each level includes the ones before it:

| Level | What it can do |
| --- | --- |
| **Observe** | Read only; nothing changes |
| **Edit** | Create and edit specs, settings and rail configuration (reversible) |
| **Operate** | Launch AI work that costs money |
| **Autonomous** | Delete and stop things (irreversible) |

If an action needs a higher level, the agent stops and names it. Raising to **Autonomous** always asks you to confirm; lowering is immediate.

## Keep control while work runs

Sending during a turn queues a follow-up by default. Promote a pending message with **Steer** when it should reach the active agent without stopping it, or edit and delete messages that are still pending. Stop is a separate action.

The **Work plan** follows the agent's own task list live, step by step: Claude's task list or Codex's plan. When the agent launches work, one strip above the composer follows the run (what it is doing, the time and the real cost so far) and offers the one action it needs from you. Actions that start a new paid run or that other people see open the run's card so you confirm there.

A ring next to the composer shows how full the provider's context is. From its popover, **Start fresh with a summary** begins a new provider session that knows only a written summary of the mission; the history stays.

## Arrange and reuse missions

Right-click a mission in the sidebar for **Split view**, **Open to the right** or **Open below**, or drag one beside another. Each pane's **Split and arrange panes** menu moves, swaps, maximizes or closes it; closing a pane never stops the mission. **Archive** keeps a finished mission read-only until you **Restore** it; deleted missions stay in **Recently deleted** for 30 days.

Select text in a conversation for **Ask about this** (a side question that is not saved), **Add to mission**, or **Start a separate mission**, from scratch or as a fork with the conversation's context.

## Sub-agents and connectors

Some providers can hand parts of a task to sub-agents that work in parallel. They are on by default and multiply what one request costs: switch them off per project in **Project settings ▸ Sub-agents**, and choose under **Run sub-agents with** whether the mission's own CLI runs them or another provider and model. Running sub-agents appear as one compact line under the reply that launched them.

Missions can also use the connectors and MCP servers you already set up in each provider. **Settings ▸ AI providers ▸ Connectors in missions** lists them; switch off the ones your missions don't need, because each can add tokens to every request. **Measure sizes** estimates that cost. A change applies on the next turn.

Start with [your first mission](/docs/missions-first-mission), then read [receipts and steering](/docs/missions-steering-and-receipts) and [delivery actions](/docs/missions-review-and-delivery).
