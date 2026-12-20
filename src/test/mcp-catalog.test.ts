/// <reference types="node" />
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Actual external tools/list from Desktop 4.0.0. See docs/auditoria/actualizacion.md.
const catalog = JSON.parse(readFileSync("docs/auditoria/tools-list-4.0.json", "utf8"));
const md = readFileSync("public/for-agents/mcp.md", "utf8");

it("matches every published action to the external tools/list schema", () => {
  expect(catalog).toHaveLength(11);
  for (const { name, inputSchema } of catalog) {
    const section = md.split("### `" + name + "`")[1].split("\n##")[0];
    const actions = [...section.matchAll(/^\| `(\w+)` \|/gm)].map(match => match[1]);
    expect(actions.sort(), name).toEqual([...inputSchema.properties.action.enum].sort());
  }
});

it("validates the documented read-only arguments against the advertised shapes", () => {
  const block = md.split("## Read-only examples")[1].split("```json")[1].split("```")[0];
  const examples = JSON.parse(block);
  const ref = "spec:shop-api/7";
  expect(examples).toEqual([
    { name: "specrails_overview", arguments: { action: "app" } },
    { name: "specrails_specs", arguments: { action: "record", ref } },
    { name: "specrails_wait", arguments: { action: "until", refs: [ref], timeoutMs: 1000 } },
  ]);
  for (const { name, arguments: args } of examples) {
    const schema = catalog.find((tool: {name: string}) => tool.name === name).inputSchema;
    for (const required of schema.required) expect(args).toHaveProperty(required);
    expect(schema.properties.action.enum).toContain(args.action);
    for (const [field, value] of Object.entries(args)) {
      const rule = schema.properties[field];
      expect(rule, field).toBeDefined();
      if (rule.type === "array") {
        expect(Array.isArray(value)).toBe(true);
        for (const entry of value as unknown[]) expect(typeof entry).toBe(rule.items.type);
      } else if (rule.type === "integer") {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(rule.minimum);
        expect(value).toBeLessThanOrEqual(rule.maximum);
      } else expect(typeof value).toBe(rule.type);
    }
  }
  expect(md).toMatch(/missions and decisions from the phone need every project.*two QR codes.*1\.0\.1\+5.*both devices.*4-digit check.*numbers match/);
});
