<!-- guide-revision: mission-first-v1 -->

# Choose a loop and follow its rail

A loop defines the process; a rail is the execution lane; a job or run records what actually happened. Missions can launch them for you, while Board exposes the same controls directly.

## Pick the process for the request

| Loop | Use it for |
| --- | --- |
| Implement | An agreed spec: plan, implement, review and verify, fixing failures until the checks pass |
| Fix PR CI | A pull request whose CI fails or conflicts with its base branch; started from **Fix CI / conflicts** or a mission's offer |
| Custom | Your own AI, shell and decision steps, including loops you add from the **Templates** gallery (for example Freestyle or SDD Quick) |
| Intent → Spec | Code you built in an [Intent session](/docs/missions-intent-mode): derives the spec and OpenSpec change, then verifies, reviews, archives and delivers |

Implement is the built-in loop you pick for a spec. Fix PR CI is built in too, and starts from a delivery or a pull request rather than from a spec. Specrails never puts a gallery loop on a rail by itself. Intent → Spec is launched only from an Intent session, when you press **Hand off**; it does not appear as a loop you can pick for a spec.

Implement runs every spec on a rail in one run. To work on independent specs in parallel, put them on separate rails: each Git-backed rail works in its own isolated worktree. **+ Add** in the rails header creates another lane, and **Launch all** starts every ready rail after one confirmation that states the total cost.

## Check before you launch

Select the provider, supported model settings and repositories before starting. Before launching, **Launch all** checks free disk where the worktrees live, whether each engine and GitHub are signed in, and how much subscription quota is left; a failed check blocks the launch until you fix it. A reserved or queued rail is not evidence that a model has begun working.

When there is enough history, the rail shows how long runs like this usually take and, when the engine bills per use, what they usually cost, for example *Usually 6–9 min · $2–4 for runs like this*. The range comes from at least five comparable runs in this project; until then it reads *Not enough history yet*. It is an estimate, never a bill.

## Read completion as evidence

Follow the live step, verification result and any failure reason. A successful baseline test does not prove the feature exists; review must check the requested behavior too. Iteration, time and spend limits stop a loop when it cannot complete safely.

When a run reaches a provider's usage limit, it pauses instead of failing and resumes on its own at the reset. You can choose **Resume now**, **Don't resume on its own** or, for a loop whose steps Specrails runs, **Continue now with** another provider. A mission turn that hits the limit leaves a card with the reset time and never continues on its own.

To stop a rail, use **Stop** on its header. A daily, weekly or monthly [spend limit](/docs/insights-analytics-and-cost-tracking) pauses the queue by itself.

A finished implementation produces a [reviewable delivery](/docs/missions-review-and-delivery). It does not make every integration or publication automatic.
