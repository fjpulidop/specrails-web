import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { advisories, evaluate } from "./audit-gate.mjs";

const report = { vulnerabilities: {
  braces: { via: [{ url: "https://github.com/advisories/GHSA-vfj7-8cjw-p6xm", severity: "high", title: "braces DoS" }] },
  micromatch: { via: ["braces"] },
  "source-map-js": { via: [{ url: "https://github.com/advisories/GHSA-68fv-2mgg-jv7q", severity: "high", title: "source-map-js DoS" }] },
  "postcss-selector-parser": { via: [{ url: "https://github.com/advisories/GHSA-rj75-hqrm-r3gf", severity: "moderate", title: "quadratic" }] },
} };
const allow = [{ id: "GHSA-vfj7-8cjw-p6xm", reason: "no fix", expires: "2026-12-31" }];

test("collects unique advisories with the packages they reach", () => {
  assert.deepEqual(advisories(report).map(item => [item.id, item.packages]), [
    ["GHSA-vfj7-8cjw-p6xm", ["braces"]], ["GHSA-68fv-2mgg-jv7q", ["source-map-js"]], ["GHSA-rj75-hqrm-r3gf", ["postcss-selector-parser"]],
  ]);
});

test("blocks unlisted high advisories, allows dated exceptions and ignores moderate ones", () => {
  const { allowed, failing } = evaluate(report, allow, "2026-10-14");
  assert.deepEqual(allowed.map(item => item.id), ["GHSA-vfj7-8cjw-p6xm"]);
  assert.deepEqual(failing.map(item => item.id), ["GHSA-68fv-2mgg-jv7q"]);
});

test("an expired exception blocks again", () => {
  const { failing } = evaluate(report, allow, "2027-01-01");
  assert.deepEqual(failing.map(item => [item.id, item.expired]), [["GHSA-vfj7-8cjw-p6xm", true], ["GHSA-68fv-2mgg-jv7q", false]]);
});

test("Gitleaks exceptions are confined to the verified accessibility hashes in two historical commits", () => {
  const entries = readFileSync(new URL("../.gitleaksignore", import.meta.url), "utf8")
    .split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#"));
  const expected = [
    ["56c6cb70311115446eba7fb3d81df2c07e05fcd3", "referencia.json", [40, 81, 122, 163, 204, 245, 286, 327]],
    ["8e8fa040a9708e5c58b33c9db320632d64f4d492", "web-1.23.json", [43, 90, 137, 184, 231, 278, 325, 372]],
  ].flatMap(([commit, file, lines]) =>
    lines.map(line => `${commit}:docs/auditoria/${file}:generic-api-key:${line}`));
  assert.deepEqual(entries.sort(), expected.sort());
});
