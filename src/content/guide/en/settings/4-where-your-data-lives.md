<!-- guide-revision: mission-first-v1 -->

# Know what to back up

Your repositories and Specrails' local records are different parts of the workspace. Back up both when protecting or moving your work.

## Keep the two layers

Source files remain in the folders you registered. Specs, runtime artifacts, worktrees and project history can have distinct managed locations. The default Specrails data home is `~/.specrails`; explicit environment configuration can change it. **Settings ▸ About** shows the exact database location. Specrails does not rewrite your repository's `.gitignore` or scatter its own files in it; the deliberate exception is your OpenSpec specs, which live in the repository under `openspec/` so they are versioned and reviewed with the code.

A logical multi-repository project keeps one backlog and integration identity while retaining separate repository memberships. Adding a folder does not import another project's history.

## Reclaim disk from kept worktrees

Each rail run works in its own Git worktree. When a run settles, Specrails removes that worktree only if it can prove nothing would be lost; otherwise it keeps it. **Settings ▸ Storage** lists kept worktrees for every project with their size, idle time and what removing them would lose. Select the ones marked as having nothing to lose and choose **Remove**; branches are kept unless you also ask to delete those that hold nothing new. Worktrees with uncommitted changes or files that exist only there cannot be selected.

Files Specrails adds to a run's worktree never go into the pull request. If one was changed during the run, it is moved aside instead of deleted, and **Files kept outside a PR** in the same panel lists those folders so you can inspect or delete them.

## Move or remove deliberately

Before moving a repository or deleting a project, inspect pending runs, delivery references and saved process history. Membership removal must not silently delete your source folders, but deleting application records can remove their history.

Stop the relevant app processes before manually restoring a database backup. Preserve the original backup until the restored projects and paths have been checked. Do not fix a startup error by deleting the data directory without understanding which records it contains.
