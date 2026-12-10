<!-- guide-revision: mission-first-v1 -->

# Read usage and cost honestly

Usage helps you understand a workflow, but providers expose different evidence. Distinguish reported values, estimates and unavailable data.

## Read the Analytics page

A project's **Analytics** page counts every AI call in that project: rails, loops and jobs, spec writing, file summaries, failure analysis, and the mission and Intent turns pinned to the project. Missions with no project pinned are counted only in the all-projects view. Each call belongs to one of five categories that say why it was spent: **Implementation**, **Missions**, **Specs**, **Code** and **Support**.

The page reads from the total for the period (with the change against the previous period) to where the money went, a daily timeline, spend limits, engines and models, your ten most expensive specs and the raw table of calls. Filters for period, category and engine are kept in the URL, so a filtered view can be bookmarked. **Export** downloads a summary or the raw rows as CSV or JSON, respecting the filters. A spec's own cost appears under its title and links to Analytics filtered to it. **All-projects analytics** in the sidebar shows every project together.

## Compare like with like

Inspect the run's provider, model, duration, tokens and cost where available. An unavailable amount is not a free run. Estimated cost (engines that do not report it) is marked as such, and when every engine is on a subscription plan the total is an API-equivalent estimate, not money charged. Provider subscriptions, account limits and external tool charges are separate from Specrails' local history.

Compare runs with similar scope and acceptance criteria. Include retries and review work: a low-cost first attempt can produce a more expensive final result. Failed and aborted runs stay out of cost averages but count in the run total and failure rate.

## Set spend limits

Every cap is edited in **Analytics ▸ Spend limits**: daily, weekly and monthly limits per project and for the whole app, and a per-run soft cap that pauses and asks before passing an amount. Days and weeks follow your local time. When a limit is reached, the queue pauses, rails refuse to launch and a loop in progress parks between steps; the inbox offers **Raise limit**. A loop held only by the daily limit resumes by itself when the day resets.

The per-run cap is checked before each AI step against what that step usually costs, so a step that costs far more than usual can still pass it. The panel also shows a month-end projection and a what-if that re-prices recent usage on another model; both are estimates. On a subscription plan it shows turns and plan limits instead of dollars.

## Investigate a limit

Read the provider's actual quota or authentication error. Account limits can be shared across applications and conversations. Do not repeatedly launch work to test whether a limit has reset: the status bar and **Settings ▸ Subscription usage** show each window and its reset time.

Use the run identifier and relevant diagnostics when a recorded figure appears inconsistent. Avoid sharing raw prompts, credentials or unrelated project content in a public report.
