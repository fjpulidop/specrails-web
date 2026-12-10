<!-- guide-revision: mission-first-v1 -->

# Give runs the environment they need

Some projects need credentials or local files at run time, for example a token for a private package registry. Rails and loops run in isolated worktrees, so give them what they need explicitly instead of committing secrets.

## Name the variables

In **Project settings ▸ Environment**, add the **names** of the environment variables your runs need. Specrails stores only the names, never the values. When a run starts, it reads each name from the environment the app was started with; an app opened from the Dock or Finder does not include your shell profile's exports, so Specrails also reads missing names from your login shell. Keep the real value in your shell profile, not in the repository.

Each name shows its status:

| Status | What to do |
| --- | --- |
| **Inherited** | Nothing: the app was started with it |
| **From login shell** | Nothing: Specrails read it from your login shell |
| **Not defined** | Add an `export` for it to your shell profile |
| Shell timed out or check failed | Speed up or fix the profile, or start Specrails from a terminal |

After fixing your profile, choose **Check again**; no restart is needed. A run that starts with an unresolved name still starts, and its log names the variable once. Values are never shown in the app, the logs or the MCP tools. On Windows, Specrails uses only the environment it was started with.

## Copy .env files into runs

**Copy this project's .env files into runs** (off by default) copies each repository's ignored `.env` files into every run's worktree, so tests that need them can run. Agents in those runs can read the files; they are never committed or shown in reviews.

## Respect the project's existing rules

**Project settings ▸ Rules** lists the checks your project already runs (lint, type checks, tests, CI) and the rules written in files such as `CLAUDE.md` or `AGENTS.md`, sorted into enforced, automatable (**Create spec** turns one into a spec) and human-only rules, which appear on every review page. **Verification commands** sets the commands a run must pass. Both need a Specrails Core that supports them; until then the setting says to update Core.
