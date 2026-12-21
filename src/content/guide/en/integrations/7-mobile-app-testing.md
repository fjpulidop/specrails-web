<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow streams the iOS Simulator and Android emulators into Specrails. With it on, an agent building a Spec can run the app it builds and its own tests on a device. **Install** runs Tapflow's setup, which may ask for your password and install the Android SDK. Then **Turn Tapflow on** while you test and **Turn Tapflow off** afterwards; devices start when needed. It needs macOS on Apple Silicon.

## The catalog

| Plugin | Scope | What it does |
| --- | --- | --- |
| **Headroom AI** | All of Specrails | Sends Claude and Codex requests through a local proxy that saves tokens |
| **Tapflow** | All of Specrails | Runs iPhone simulators and Android emulators, so agents can test the mobile apps they build |
| **Jira** | One project | Keeps a project's Specs in sync with a [Jira board](3-jira-integration.md) |
| **Serena** | One project | Helps the agent find its way in the code by symbols and references, not just by text |

A **Global** plugin applies everywhere. A **Project** plugin only affects the projects where you set it up.

Each card has one button: **Install**, **Manage** once it is there, or **Review** when something needs your attention.

[Add plugins](2-plugins.md)
