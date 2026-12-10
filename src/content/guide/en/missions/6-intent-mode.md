<!-- guide-revision: mission-first-v1 -->

# Intent: say the problem, not the solution

**Intent** is how work starts in Specrails. Instead of writing a solution, you write down the **intent**: the problem, the outcome you want, how you will know it worked, who and what it affects, the limits and what nobody knows yet. Specrails derives the spec from it, and you review the spec instead of writing it. (Intent is the new name of what used to be called Flow, and it keeps everything Flow could do.)

## The intent

An intent has six parts and no part for the solution:

| Part | What goes in it |
| --- | --- |
| **Problem** | What is wrong today, for whom, and when it hurts |
| **Outcome sought** | What is true once it is solved, with an optional hypothesis |
| **How we will know** | Observable signals; they become acceptance criteria |
| **Who and what it affects** | People, screens or systems |
| **Constraints** | Limits any solution must respect |
| **Open questions** | What nobody knows yet; agents investigate them instead of guessing |

If you name a solution (“add a Redis cache”), the intent keeps what it is for (“the API answers in under 200 ms”) as the outcome. Your solution becomes a constraint if you require it, or an open question if it is one option. An intent stays in Specrails and is never sent to Jira.

## Where an intent comes from

- **In a mission.** When you describe work, the agent interviews you about the users, the limits and how you will know it worked, then shows an **Intent** card with every part and, when the request is ambiguous, two readings of it. Click a reading or answer in your own words; each open question can be answered on the card. Once the intent is agreed, the card reads **Agreed** and asks **How do you want to continue?**. To skip the intent step in a mission, send `#noframe`; `#frame` turns it back on.
- **In Add Spec.** **Intent** is the first mode and opens by default. Describe the problem, press **Write the intent and a spec**, and review both. See [Add Spec modes](/docs/specs-specs-and-the-backlog).
- **On any spec.** The intent sits above the description in the spec detail, where you can edit each part; a spec without one offers **Add intent**.

Every agent that works on the spec receives the intent first, as the source of truth for why and for what outcome, never for how. When a rail delivers a spec that has an intent, it is written as `intent.md` in the OpenSpec change, so it lives in Git next to the code.

## Explore or Delegate

A settled intent offers two equal paths. Neither is recommended; you choose.

- **Explore** builds it together with an agent in an isolated Intent session. When the result is right, a rail derives the spec from what you built. Use it when the shape is still unclear: something exploratory or visual.
- **Delegate** has the agent write the spec from the intent. You review it and a rail builds it with [Implement](/docs/pipeline-rails-and-jobs). Use it when what you want is already clear.

## Start an Intent session

Choose **Explore**. The **Explore with the agent** confirmation opens: Specrails creates an isolated worktree on its own Intent branch where the agent can write code, and your main branch is not touched. Press **Start exploring**. A placeholder spec carrying your intent appears on the board with the **In Intent** label; click it to jump back to the mission.

Any existing spec can be explored too: choose **Explore with the agent** from the spec's menu on the board, in the spec detail or on a rail launch card. The same confirmation shows the spec, its intent, the engine and, in a project with several repositories, a **Repository** picker. The spec itself goes **In Intent** (no placeholder is created). **Discard** gives it back exactly as it was; after delivery, the spec is rewritten from what was built and its original text is kept as a comment.

## Work across several repositories

An Intent can work in several repositories of the project. The intent card names them (“Works in A, B, C”), and the agent can add another repository when it needs one.

- Each repository gets its own worktree, and all of them are on the same branch. The agent writes only inside them.
- The launch order is recorded as dependencies between the repositories’ pull requests (A → B, or A & B → C) and shown as waves, such as “A → B & C”.
- Each repository has its own OpenSpec change.

See [one project, several repositories](/docs/getting-started-multiple-repositories).

## Stay in control while you build

A bar above the composer shows the worktree branch, the files changed with lines added and removed, and the real cost as billed by the provider (never an estimate).

- **View changes** lists every changed file with its status and +/−, in every repository, measured from the commit the Intent started from.
- **Pause Intent** stops the agent and keeps the worktree and the spec. The mission then offers **Resume Intent**, even after an app restart.
- **Discard** deletes the worktree, its branch and the placeholder spec, after a confirmation. A spec that existed before comes back exactly as it was.
- **Interrupt anytime**: write while the agent is working and your message interrupts the current step.
- **Try the app**: when there is something to try, the agent offers **Start the app**, **Start and expose on the local network** or **Not now**. While it runs, **Preview** opens it; it runs from the Intent's copy, and Specrails stops it when you pause, discard or hand off.

Intent writes only inside its worktrees, one per repository; outside Intent, missions stay read-only. A mission has one Intent at a time.

## Hand off

When you are happy with the result, press **Hand off**. It is refused while nothing has been built yet, that is, while no file has changed in any repository. The row reads **Ready to turn into a PR** and the card **Turn this Intent into a reviewed PR** opens, with a rail, engine, model and effort already chosen for you. Adjust them if you like and press **Launch**, or **Not yet** to go back. If the review limit or a budget is reached, the line says so and nothing launches.

The rail derives the spec and the OpenSpec change from what you built, verifies and reviews them, archives the change and delivers as any run does. The delivery card appears in the mission, and the [review packet](/docs/missions-review-and-delivery) shows how much of the change the derived spec explains. If the run fails for a technical reason, the work returns to the Intent intact.

With several repositories, **Hand off** freezes every worktree and launches one delivery for the group, with one pull request per repository. Each pull request description has a “Part of a multi-repository change” block that lists the sibling repositories with their pull request links and “Merge after: …”. When the run succeeds, each repository’s OpenSpec change is archived and its specs are merged; a change that cannot be archived stays active in that pull request. **Back to Intent** and **Relaunch** work for every repository.

## When a check can’t run here

A run verifies the change with the project’s verification commands or, if there are none, with each repository’s own detected check (a test script in package.json, pytest, go test or cargo test). It also runs the commands that the change’s tasks.md proposes.

When a check cannot run on this machine, for example because there is no check at all, a toolchain is missing or a private registry answers 401, the run stops at the check and says what to add. It does not fail with a cryptic error.

If your CI runs those checks, open **Change how** on the **Hand off** card and turn on **Leave verification to CI if a check can't run here**. It is off by default.

- A check that cannot run here no longer stops the run. The run goes on to the review, where the reviewer reads the code and the tests, then archives the change and delivers.
- Checks that can run still decide.
- The review packet warns that the change was not verified locally and asks you to check the pull request’s CI before merging. The pull request description opens with “Not verified locally.”
- **Relaunch** keeps your choice.

When a run comes back because a check could not run, the Intent agent offers this option.

## Jira only at delivery

Nothing reaches Jira while you are in Intent or if you discard it. In projects connected to [Jira](/docs/integrations-jira-integration), the issue is created only when the delivery reaches review, already complete with the derived spec.

## Requirements

Intent needs the Specrails Core built into Desktop to support it. If **Start exploring** is disabled, the card lists what is missing; update Specrails Core from **Desktop Settings → Updates → Specrails Core**. Intent cost appears in Analytics as its own **Intent** surface.
