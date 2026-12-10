<!-- guide-revision: mission-first-v1 -->

# Connect an AI provider

Specrails coordinates a coding CLI that you install and sign in to (Claude Code, Codex CLI, Gemini CLI or Kimi Code) or a local OpenAI-compatible engine that you connect. Provider installation, account access and model billing remain separate from the application.

## Connect and verify

Install the desired CLI using its official instructions and sign in with the account you intend to use. Specrails detects installed CLIs; check their availability in **Settings ▸ AI providers**, then select a supported model and settings for the mission or rail.

A successful discovery check does not guarantee quota or network availability for the next call. Resolve authentication and compatibility errors before retrying an implementation.

## Add a local engine

To run on a model you host yourself, open **Settings ▸ AI providers**, choose **Show provider connections** and **Add local engine**. Enter an id and the server's OpenAI-compatible base URL (for example `http://127.0.0.1:11434/v1`). If the server needs a key, enter only the **name** of the environment variable that holds it: Specrails never stores the key. **Test connection** lists the models the server offers; pick a default and save. The engine is available at once in rails, Add Spec, missions and chat.

Set the **Context window** to your server's real size; missions need a large one (64k tokens or more). Small models (7–14B) work best with the compact agent loop that the small-model preset selects. Tokens are recorded, but cost stays unknown unless you enter rates, and then it is marked as estimated. Local engines do not support agent profiles, custom roles or attachments. Quality depends on the model: try an Explore session before trusting a full implementation to a new one.

An app opened from the Dock, Finder or Start menu does not inherit your shell's exports. If the card says the variable is not set in the app process, set it system-wide or start the app from a terminal that has it.

## Understand the boundary

The app keeps project records locally, while model requests and configured integrations may send context outside your machine. Choose which references and attachments to provide with that in mind.

Capabilities differ: reasoning controls, structured responses, sub-agents and active-turn steering are not interchangeable across providers. See [provider execution settings](/docs/pipeline-picking-an-engine-per-rail), [steering](/docs/missions-steering-and-receipts) and [sub-agents and connectors in missions](/docs/integrations-agent-chat).
