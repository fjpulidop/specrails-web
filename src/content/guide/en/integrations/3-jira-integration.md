<!-- guide-revision: mission-first-v1 -->

# Keep Jira tied to the project

Jira integration links a project's specs to issues on one Jira board and keeps their statuses in sync as work runs. Repository selection describes where code changes belong; it does not redefine Jira ownership.

## Configure the mapping

Open **Plugins**, choose **Connect** on the Jira card and pick the project. The wizard has four steps: connect your account (the Jira URL plus an account email and API token for Jira Cloud, or a personal access token for Jira Data Center), choose the Jira project, map statuses (optional; automatic detection by category is used otherwise) and **Connect**. The token is stored encrypted on your computer; the app only shows whether one is present.

Inspect the imported issue identifiers, titles and descriptions before launching work. Decide which behavior remains managed in Jira and which spec details are refined in Specrails. Avoid creating independent copies of the same issue just to target another repository. A project syncs with exactly one board; different projects can use different boards.

## Follow the sync

Launching a rail moves the linked issue to in progress. A successful run moves it to your review status, and it reaches done only when the delivery's pull request is merged or you accept the local result; a failed run goes back to to do with a comment that includes the result, run id, cost and duration. Specrails polls Jira for changes made on the board, so they appear within the poll interval rather than instantly. A spec created in an [Intent](/docs/missions-intent-mode) reaches Jira only when its delivery reaches review.

Jira-backed specs show their key on the card, with **Open in Jira**. The Jira connection card offers **Sync now**, the **Pending Jira updates** list with **Retry**, the sync toggle and **Disconnect**. Disconnecting returns the project to local specs; existing Jira metadata is kept unused, not deleted.

## Review updates

Check the external issue key before an action that writes back. A local execution status and a Jira workflow status are different systems; a completed run does not prove that a remote transition succeeded. Write-backs go through a retrying queue, and an update that keeps failing appears in the inbox as a Jira sync failure instead of being lost.

If a sync fails, inspect the error and reconcile the existing issue before retrying. Adding another folder to Specrails preserves the logical project's backlog and integration mapping.
