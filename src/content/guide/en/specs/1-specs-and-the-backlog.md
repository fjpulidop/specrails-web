<!-- guide-revision: mission-first-v1 -->

# Specs and the shared backlog

A spec is the durable agreement for a change. It gives an implementation more than a chat request: an outcome, boundaries and evidence you can review.

## Make the contract useful

Describe the problem, expected behavior, acceptance criteria, constraints and affected repositories. Include concrete examples and failure cases. State what is outside scope so the agent can distinguish necessary work from adjacent ideas.

“Premium” describes the depth of the contract and authoring experience, not a guarantee that a model will implement it correctly. Review generated assumptions and make every important criterion observable.

## Organize the board

A spec moves through **Draft**, **Todo**, **In progress**, **On review**, **Done** and **Cancelled**, and carries a priority from **Critical** to **Low**. The board's status selector shows each status with a live count, plus **Active** (everything still moving, the default) and **All**. Search with `/`, filter by labels (and by epic, sprint or Jira status on Jira-connected projects) and save the arrangement as a named view with **Views**.

Select several specs (`x`, Ctrl/Cmd-click or Shift-click) to move, label, prioritize, put on a rail, launch or delete them together. Deleting, moving and relabelling happen at once with an **Undo** toast (or **Cmd/Ctrl+Z**); a deleted spec stays in **Project settings ▸ Recently deleted** for 30 days.

## Iterate with addenda

When a spec already has work behind it and you want more, add an **addendum** instead of rewriting its description: a short note with a kind (change request, review feedback, clarification or constraint). Open addenda ride into the spec's next launch, so the run changes only what you asked, and the review packet reports each one as applied, partially applied or blocked. Every spec can also list what it deliberately leaves **Out of scope**.

The spec's **Timeline** tab tells its whole story: edits and addenda, missions, runs, pull request events and review verdicts, with reported and estimated cost kept apart. **Export hand-off** writes it as Markdown or HTML.

## Keep one backlog

Missions and Board use the same project backlog. A multi-repository spec stays one spec with an explicit repository selection; it is not copied into unrelated backlogs. A spec without that selection uses the primary repository.

Add Spec opens in **Intent**, the default mode: describe the problem, not the solution, and Specrails writes the [intent](/docs/missions-intent-mode) and the spec derived from it for you to review. Then use [Quick](/docs/specs-add-spec-quick-mode) for a clear, focused request, [Explore](/docs/specs-add-spec-explore-mode) to work through uncertainty, or Raw to write the contract yourself. Review the draft before saving and launching it.
