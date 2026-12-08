<!-- guide-revision: mission-first-v1 -->

# Use profiles deliberately

Profiles are workflow presets for allocating model capability across roles. They are useful only where the selected provider and installed workflow support them.

## Start with the effective settings

Profiles live in the project's **Agents ▸ Profiles** tab. Without one you create, a project resolves to a `default` profile with the three baseline roles. A rail uses the profile chosen in its header, then your personal default for the project, then `default`; the choice is frozen at launch, so changing a profile never rewrites a run already started.

Inspect the profile shown by Specrails rather than assuming a historical default applies to your installation. A balanced preset aims to distribute work sensibly; it cannot predict the complexity or cost of a particular change.

Claude has profile-aware paths. Codex exposes its own model and capability controls, and local engines do not use profiles or custom roles. A profile name should not be interpreted as a promise that every nested call uses the same model.

## Compare with a real task

Keep the spec and verification criteria stable, then compare completion, corrections and measured usage. The **Usage** tab shows how many runs used each profile. A cheaper individual call can still lead to more retries. Change only the roles you have a reason to tune, and verify the resulting configuration before launch.

Continue with [per-agent models](/docs/agents-customizing-models-per-agent).
