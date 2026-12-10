<!-- guide-revision: mission-first-v1 -->

# Create a spec with Quick or Raw

**Intent** is the first and default mode of Add Spec: describe the problem and press **Write the intent and a spec**, and one pass writes the [intent](/docs/missions-intent-mode) and the spec derived from it. Quick, Explore and Raw remain for when you prefer another route.

Quick turns a focused request into a draft you can inspect. Raw lets you enter the specification directly without an authoring model call.

## Start with an observable outcome

Open Add Spec in the active project. In Quick, describe who needs the change, what should happen and how you will check it. Add relevant constraints and choose the target repositories. Submit the request and wait for the draft; a small toast shows the elapsed time and offers **View** when it is ready.

By default Quick writes from your description alone. The context slider lets it read your existing specs, your OpenSpec specs or the whole codebase first; this takes longer but grounds the spec in real code. Attach mockups or briefs when they help. **Enrich with Contract Layer** adds exact names, data shapes, invariants and the files to touch; it is off by default and remembered per project.

Check its title, description, acceptance criteria and repository scope. Correct invented assumptions before saving. Generation errors leave an action to retry; they are not successful saves.

## Separate creation from execution

Saving adds the spec to the shared backlog. Launching an implementation is a separate action that selects the loop and execution settings. The saved scope becomes the reference for the run.

If the request has unresolved design choices, continue in [Explore](/docs/specs-add-spec-explore-mode). If you already have an agreed contract, paste it into Raw and review the same fields.
