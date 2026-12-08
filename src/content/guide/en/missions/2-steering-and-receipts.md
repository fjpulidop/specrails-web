<!-- guide-revision: mission-first-v1 -->

# Queue, steer and understand the checks

You can prepare the next message while an agent is working, or explicitly steer the active invocation. Sending and stopping are separate actions.

## Queue or steer

Send during a run queues the message for the next turn. Pending messages offer **Steer**, deletion and **Edit**. With the composer empty, **↑**/**↓** also walks the queue so you can edit a queued message in place; deleting one shows **Undo** for a few seconds. Editing uses the composer so its references, attachments and draft can be recovered. Once delivery is in progress, those actions are disabled to avoid changing an input the agent may already have received.

With Claude and Codex, explicit steering uses the native provider channel. Other supported paths deliver at safe Specrails MCP boundaries; pending input falls back to a subsequent turn if it cannot be delivered in time. An action already underway is not retroactively cancelled by steering.

## Read the delivery receipts

| Icon | Meaning |
| --- | --- |
| One gray check | **Sent to agent**: preparing delivery |
| Two gray checks | **Delivered to agent**: the transport confirmed delivery |
| Two green checks | **Read by agent**: the agent explicitly acknowledged reading the input |

Hover or focus the receipt for its explanation. A later model response does not automatically prove that a correction was read. **Delivery unconfirmed** is not silently replayed; inspect the message before deciding what to send again.

Use Stop when you actually want to stop the invocation.
