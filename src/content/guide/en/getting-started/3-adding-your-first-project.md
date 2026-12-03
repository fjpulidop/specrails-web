<!-- guide-revision: mission-first-v1 -->

# Add a project and its repositories

A project is a logical product with one shared backlog. It can contain one repository, several repositories or extra folders used as context.

## Create the project

Open Add Project, choose the primary folder and give the project a recognizable name. Add the other folders that belong to the product, then complete the prerequisite checks. Desktop prepares the project with its built-in engine, Specrails Core; there is no setup command for you to run. A new project works right away. Setting up agents tailored to its code is optional.

For an existing project, use **Project settings → General → Repositories and folders**. Repository names help distinguish paths such as `frontend/src/index.ts` and `api/src/index.ts`; stable membership IDs keep their context separate.

## Select implementation scope

A spec without an explicit selection targets the primary repository. Select every repository required by a change before launching it. Reading another folder does not grant it implementation scope. Secondary non-Git folders provide context but cannot be additional isolated implementation targets.

The project owns its backlog and integrations. Adding a folder already used elsewhere does not import that other project's tickets or Jira ownership.

## Several projects on one repository

You can add a repository that another project already uses to a new project. The projects are independent: each has its own specs, runs, settings and Specrails workspace. Only the code checkout is shared. Removing one project leaves the others intact.

Next: [multi-repository work](/docs/getting-started-multiple-repositories) and [your first mission](/docs/missions-first-mission).
