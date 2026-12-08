<!-- guide-revision: mission-first-v1 -->

# Connect project integrations

Plugins connect Specrails with tools and project systems, such as code-navigation helpers or an external ticket provider. Each project decides which plugins it uses; installing one in a project never touches another.

## Install from the catalog

Open **Plugins** from the sidebar and choose the project. The catalog contains only plugins bundled with the app: there is no remote registry and no third-party code loaded at run time. Each card shows its state (**Active**, **Deactivated**, **Degraded** or **Orphan**) and what it requires.

**Install** first shows the **Files that will change** and any prerequisites, then installs with visible progress. A plugin adds only its own entries to the provider's MCP configuration for that project, never rewrites the file and rolls back if it cannot verify itself as healthy. **Uninstall** removes only what the plugin owns, and **Remove orphan** cleans up entries left behind by an interrupted change.

## Check ownership and credentials

Review the plugin's required configuration and use the intended account and project mapping. Credentials and access rules belong to that integration; enabling a plugin does not grant access to every external resource.

Before a rail runs, Specrails gives the agent the tools of the plugins that are installed and healthy; a degraded plugin is skipped for that run and the rail still launches. Missions pick up the project's MCP configuration too. Test the connection and inspect imported data before relying on it for implementation. Preserve external identifiers so updates return to the correct system.

## Add repositories without splitting the backlog

Adding another repository does not create another integration owner or merge a foreign backlog. Specs may target several repositories while the project's ticket integration remains shared.

If a plugin is unavailable or reports an error, retain the error and avoid repeated writes that could create duplicate records. See [Jira](/docs/integrations-jira-integration) for project mapping and [MCP](/docs/integrations-mcp-server) for agent tools.
