import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const readExamples = [
  '## Read-only examples for Desktop 4.0.0',
  '',
  'Run tools/list first. Replace spec:shop-api/7 with a Spec ref returned by your server. Use the cursor as since on the next wait.',
  '',
  '```json',
  '[',
  '  {"name":"specrails_overview","arguments":{"action":"app"}},',
  '  {"name":"specrails_specs","arguments":{"action":"record","ref":"spec:shop-api/7"}},',
  '  {"name":"specrails_wait","arguments":{"action":"until","refs":["spec:shop-api/7"],"timeoutMs":1000}}',
  ']',
  '```',
  '',
].join('\n');

export const AGENT_DOCS = ['mcp.md'];

// Only this explicit allowlist is published; do not copy Desktop's whole docs tree.
export async function syncAgentDocs(projectRoot, check = false, desktopSource) {
  if (desktopSource) {
    // Explicit opt-in import; normal builds never need a sibling repository.
    const sources = await Promise.all(AGENT_DOCS.map(async name => [name,
      (await readFile(resolve(desktopSource, 'docs/agents', name), 'utf8'))
        .replace('## Operate Specrails', readExamples + '\n## Operate Specrails')
        .replace('Pairing: pair shows', 'Pairing: prefer the two QR codes. PWA 1.0.1+5 and Desktop 4.0.0 have different command sets. Only use manual pairing if both devices offer the same procedure. In that case, pair shows')]));
    for (const [name, content] of sources) {
      const target = resolve(projectRoot, 'src/content/for-agents', name);
      if (check) {
        if (await readFile(target, 'utf8') !== content) throw new Error(`Agent source differs from Desktop: ${name}`);
      } else {
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, content);
      }
    }
  }
  const outputs = AGENT_DOCS.map(name => [`public/for-agents/${name}`, null]);
  for (const output of outputs) {
    output[1] = await readFile(resolve(projectRoot, 'src/content/for-agents', output[0].split('/').at(-1)), 'utf8');
    if (!output[1].startsWith('# ')) throw new Error(`Agent runbook needs a title: ${output[0]}`);
  }
  outputs.push(['public/llms.txt', `# Specrails — agent documentation

> Instructions for agents: what Specrails includes, and how to connect to Specrails Desktop MCP.

## Product facts

- Specrails is one app, Specrails Desktop: installers for macOS and Windows are published on GitHub Releases (https://github.com/fjpulidop/specrails-desktop/releases/latest; https://specrails.dev/download lists the latest one), or \`npm install -g specrails-desktop\`. For missions, sign in to Claude Code, Codex, Gemini or Kimi, or connect an OpenAI-compatible engine. Local engines need a large context window (64k+) and do not support attachments. Provider billing is separate.
- Specrails Core (the \`specrails-core\` package) is the engine built into Desktop, not a standalone product. Core 7 hosts resident Claude Code and Codex sessions, handles Gemini, Kimi and OpenAI-compatible requests in batches, verifies changes, allocates execution slots and inventories rules. Desktop 4 manages Git and delivery. Do not tell people to install \`specrails-core\` or run \`npx specrails-core\`.

## Connecting to the MCP

Use the local bridge included with the running Desktop app. Configure only the requested client and verify a read-only call. Do not include tokens in configuration or reports.

## Connection runbooks

- [Claude and Codex — English](https://specrails.dev/for-agents/mcp.md)
- [Agent documentation index](https://specrails.dev/for-agents/index.html)

These static files need no JavaScript. The human product guide is at https://specrails.dev/docs.
`]);
  const catalog = Array.from(outputs[0][1].matchAll(/^\| `(specrails_\w+)` \|/gm), match => match[1]);
  outputs.push(['public/for-agents/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>For agents only — Specrails MCP</title>
  <meta name="description" content="Connect Claude or Codex to Specrails MCP with verified local setup instructions.">
  <link rel="canonical" href="https://specrails.dev/for-agents/index.html">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="Agent documentation index">
</head>
<body>
  <main>
    <h1>For agents only / Exclusivamente para agentes</h1>
    <p>When asked to connect to Specrails MCP, read the runbook for local discovery, client-specific registration, read-only verification and troubleshooting.</p>
    <p>Cuando te pidan conectar al MCP de Specrails, consulta el procedimiento de descubrimiento local, registro por cliente, verificación de lectura y diagnóstico.</p>
    <ul>
      <li><a href="/for-agents/mcp.md" lang="en">Claude and Codex — English Markdown</a></li>
    </ul>
    <h2>Desktop 4.0.0 MCP</h2>
    <p>Check <code>tools/list</code> against this external catalog. In-app missions also have <code>specrails_mission</code>.</p>
    <ul>${catalog.map(name => `<li><code>${name}</code></li>`).join('')}</ul>
    <p>Verify with <code>specrails_overview(app)</code>. Read a saved Spec with <code>specrails_specs(record)</code> and follow its ref with <code>specrails_wait(until)</code>.</p>
    <p>These instructions require no JavaScript. Keep tokens out of configuration and reports.</p>
    <a href="/docs">Human product guide / Guía del producto</a>
  </main>
</body>
</html>
`]);
  for (const [file, expected] of outputs) {
    const path = resolve(projectRoot, file);
    if (check) {
      let actual = '';
      try { actual = await readFile(path, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (actual !== expected) throw new Error(`Outdated ${file}; run npm run docs:sync`);
    } else {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, expected);
    }
  }
}
