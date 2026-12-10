<!-- guide-revision: mission-first-v1 -->

# Review and deliver the change

An implementation produces evidence and a delivery decision. Review the actual diff and verification for each affected repository before moving the work into your normal checkout or a pull request.

## Understand the actions

A finished run asks one thing: what to do with its result. The card shows one main button for the next step (create the PR, publish it or verify it) and **Review**, which opens the review packet. The rest sits behind **More actions**.

| Action | What to check |
| --- | --- |
| **Create PR** / **Publish** | Target repository, base branch, diff and available GitHub authentication |
| **Integrate locally** | The integration branch on this computer; no GitHub needed, and you confirm first |
| **Checkout** | The verified review branch will move into that repository's local folder |
| **Discard** | The result and its branch are dropped after you confirm |
| **Ask for changes** | The original frozen scope and previous delivery remain the reference |

Specrails opens pull requests as drafts and never merges them: you or your reviewers merge in GitHub. Checkout is not the same as accepting the shared spec. A worktree is an isolated Git checkout; it is not a GitHub-hosted workspace. Delivery actions retain the repository and revision they were prepared for.

**Integrate locally** does not need a clean checkout. Uncommitted changes that do not touch the delivered files stay where they are; overlapping changes are saved in a named Git stash and restored afterwards. If restoring them conflicts, the integration stays as it is, the stash is kept and the card offers **Restore my changes**. With **Push after integrating locally** turned on for the repository, the integration branch is also pushed to `origin`, never forced.

## Read the review packet

The packet has two views. **Overview** holds the verdict, the evidence and the decision buttons; it opens with **What to look at**, the reviewer's short brief of the riskiest spots, the code paths no test exercises and the checks only a person can do. **Changes** lists every changed file with its `+`/`−` counts and shows its diff in **Unified** or **Split** layout, with the reviewer's notes under the lines they are about. Select lines and choose **Ask agent for a change** to save review feedback on the spec for its next run; **Open in editor** opens the file in the editor chosen in **Settings ▸ Code**.

**Worth a look before you accept** lists watch-outs. Failed dependency installs come first, for example a private registry answering 401, because the checks that need them did not run. Test-file counts cover every repository of the change. If the run [left verification to CI](/docs/missions-intent-mode), the packet says the change was not verified locally: check the pull request's CI before merging.

Each delivery is also checked against its base branch as it is now, in memory and without touching your checkout: it can say **Conflicts with main**, collides with another rail's delivery, or that the base moved since the branch was cut. This needs Git 2.38 or later.

## Keep the pull request green

After you create a PR from a mission, the conversation offers **Watch and fix the CI of PR #N**. It never starts by itself. Choose **Start** and the built-in **Fix PR CI** loop waits for the checks, fixes failing ones, resolves conflicts with the base branch by merging it, verifies locally and pushes to the same PR until the checks pass. It never force-pushes, weakens a check, merges or closes the PR; if it cannot finish, it stops and says why. You can start it later with **Fix CI / conflicts** on the PR card.

## Resolve a blocked delivery

Read the reported conflict or stale-state explanation. Preserve local edits, resolve the specific issue and retry the outstanding action. Do not delete a worktree simply to make the card disappear: it may contain the reviewable work.

For a multi-repository spec, every required repository must be accepted, including explicit no-change deliveries. Accepted repositories stay recorded if another integration fails. Inspect the final outcome instead of assuming that baseline tests or a model summary prove the feature is implemented.

For an Intent across several repositories, merge in the recorded launch order. Merging or publishing a repository before the ones it depends on is refused with **Merge the pull requests it depends on first**; you can still force it after confirming, with **Ship it anyway**.
