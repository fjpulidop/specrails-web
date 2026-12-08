<!-- guide-revision: mission-first-v1 -->

# Add a project and its repositories

A project is a logical product with one shared backlog. It can contain one repository, several repositories or extra folders used as context.

## Create the project

Choose **Add your first project** on the welcome screen, or **Add project** in the sidebar. Pick the primary folder (the root of your repository) and, optionally, a recognizable name; without one, Specrails uses the folder name. A quick check confirms the required tools first: if something essential is missing, **Add** stays disabled and **More info** shows how to install it.

There is no setup wizard and no command for you to run. The project appears in the sidebar at once and you can open it right away. In the background, Desktop prepares the project's workspace with its built-in engine, Specrails Core: a small pulsing dot on the project's row shows the work and disappears when it is ready. If preparation fails for one provider, the project still works with the others; an amber dot appears, and clicking it retries.

Missions, Intent and specs work right away. Your repository is not modified by this preparation: Specrails keeps its own files under its data home (see [where your data lives](/docs/settings-where-your-data-lives)).

For an existing project, use **Project settings ▸ General ▸ Repositories and folders** to add the other folders that belong to the product and choose each repository's integration branch. Repository names help distinguish paths such as `frontend/src/index.ts` and `api/src/index.ts`; stable membership IDs keep their context separate.

## Select implementation scope

A spec without an explicit selection targets the primary repository. Select every repository required by a change before launching it. Reading another folder does not grant it implementation scope. Secondary non-Git folders provide context but cannot be additional isolated implementation targets.

The project owns its backlog and integrations. Adding a folder already used elsewhere does not import that other project's tickets or Jira ownership.

## Several projects on one repository

You can add a repository that another project already uses to a new project. The projects are independent: each has its own specs, runs, settings and Specrails workspace. Only the code checkout is shared. Removing one project leaves the others intact.

Next: [find your way around](/docs/getting-started-the-dashboard-tour), [multi-repository work](/docs/getting-started-multiple-repositories) and [your first mission](/docs/missions-first-mission).
