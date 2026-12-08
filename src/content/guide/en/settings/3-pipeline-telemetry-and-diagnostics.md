<!-- guide-revision: mission-first-v1 -->

# Diagnose a problem with evidence

A useful problem report identifies the application version, affected operation and observable failure without exposing unrelated project data.

## Capture the relevant state

Record your OS, Specrails version, provider, run or conversation identifier and the exact error. Include the failed step and relevant logs. Distinguish a disconnected interface from an empty database: first check backend and runtime status before concluding that records were lost.

For delivery problems, identify the repository, branch and action. Preserve local changes and worktrees until the failure is understood. For browser problems, say whether you used the native app or a development/browser-hosted surface.

## Save a problem report

**Report a problem** saves a ZIP on your computer; nothing is uploaded. Open it from **Settings ▸ About**, from the banner after a server stop, or by typing *report a problem* in the command palette. Before saving, the window lists every file and shows its content: versions and operating system, app settings without secrets, server logs, unexpected stops and moments the app was unresponsive. Tokens, keys, passwords and credentials in URLs are redacted and your home folder appears as `~`, but read the files before sharing: a project or file name can still appear.

## If the local server stops

The desktop app runs a small local server and restarts it if it stops; open windows reconnect on their own and the status bar shows **Reconnecting…** for a few seconds. A banner explains when and why it stopped, and work running at that moment may need a retry. After three restarts in a minute, Specrails stops retrying and shows a dialog with **Try again**; your saved projects stay on disk.

## Share a bounded report

Remove credentials, session tokens and unrelated source from logs or screenshots. Model requests, integrations and optional diagnostic features have their own data boundaries; “local-first” is not a claim that every configured operation is offline.

Report a reproducible sequence and expected result through the project's [issue tracker](https://github.com/fjpulidop/specrails-desktop/issues).

## Pipeline telemetry

Pipeline telemetry records traces, metrics and logs of queued pipeline jobs locally, in the standard OpenTelemetry format. It is on by default for projects without a saved choice; switch it off in **Project settings ▸ Telemetry**. When a job has telemetry, **Export diagnostic** downloads a ZIP with the job's metadata, signals, log and a readable summary. Loop runs and interactive sessions such as missions are not instrumented. Nothing is sent anywhere.

## Completion evidence

Loop history stores a terminal result independently of optional provider telemetry.
It separates process execution from Core acceptance and delivery, and distinguishes
steps, decider evaluations and agent turns. Phase durations and attempts come from
Core's journal; no per-phase cost is inferred from the total. Older runtimes keep
acceptance evidence unavailable. See how to [read the implementation result](/docs/pipeline-the-job-detail-view).
