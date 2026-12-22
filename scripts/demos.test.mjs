import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DEMOS, addressOf, latestVersion, putDemo, releasesOf } from "./demos.mjs";

const DEMO = { repository: "owner/app", asset: "app-web-demo.tar.gz", folder: "app-demo", page: "demo.html" };

function site(t, files) {
  const root = mkdtempSync(join(tmpdir(), "demos-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "public/app-demo"), { recursive: true });
  for (const [name, text] of Object.entries(files ?? {})) writeFileSync(join(root, "public/app-demo", name), text);
  return root;
}
/** A release's file, as the app's workflow packs it. */
function packed(t, files) {
  const dir = mkdtempSync(join(tmpdir(), "demo-files-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return execFileSync("tar", ["-czf", "-", "-C", dir, "."]);
}
const release = (tag, { assets = [DEMO.asset, `${DEMO.asset}.sha256`], ...more } = {}) => ({ tag_name: tag, draft: false, prerelease: false, assets: assets.map((name) => ({ name })), ...more });
/** GitHub with these releases, and these files of the version asked for. */
function github(releases, version, bytes, checksum = bytes && createHash("sha256").update(bytes).digest("hex")) {
  const url = version && addressOf(DEMO, version);
  const table = { [releasesOf(DEMO)]: JSON.stringify(releases), ...(url ? { [url]: bytes, [`${url}.sha256`]: `${checksum}  ${DEMO.asset}\n` } : {}) };
  const asked = [];
  const fetcher = async (address, options) => {
    asked.push({ address, authorization: options.headers?.authorization });
    return address in table ? new Response(table[address]) : new Response("", { status: 404 });
  };
  return Object.assign(fetcher, { asked });
}
const page = (root) => readFileSync(join(root, "public/app-demo/demo.html"), "utf8");

test("each app gives its demo from its own repository", () => {
  assert.deepEqual(Object.keys(DEMOS), ["desktop", "companion"]);
  for (const [name, demo] of Object.entries(DEMOS)) {
    assert.equal(demo.folder, `${name}-demo`);
    assert.equal(new URL(addressOf(demo, "v1.0.0")).pathname, `/${demo.repository}/releases/download/v1.0.0/${demo.asset}`);
  }
});

test("the latest is the highest version that already has its files", async () => {
  const fetcher = github([release("v2.10.0", { assets: [] }), release("v3.0.0", { prerelease: true }), release("v4.0.0", { draft: true }), release("nightly"), release("v2.8.1"), release("v2.9.0"), release("v2.9.1", { assets: [DEMO.asset] })]);
  assert.equal(await latestVersion(DEMO, { fetcher }), "v2.9.0");
  await assert.rejects(latestVersion(DEMO, { fetcher: github([release("v1.0.0", { assets: ["app.dmg"] })]) }), /no release of owner\/app carries/);
});

test("a build takes the latest demo once, in place of the one it had", async (t) => {
  const root = site(t, { "demo.html": "old", "old.js": "old", "release.json": '{"version":"v1.0.0"}' });
  const fetcher = github([release("v2.0.0"), release("v1.0.0")], "v2.0.0", packed(t, { "demo.html": "v2" }));
  assert.equal(await putDemo("app", DEMO, { root, fetcher, require: true, token: "secret" }), "app: v2.0.0");
  assert.equal(page(root), "v2");
  assert.equal(existsSync(join(root, "public/app-demo/old.js")), false);
  assert.deepEqual(readdirSync(join(root, "public")), ["app-demo"]);
  // The token is for the list of releases, never for the address a file comes from.
  assert.deepEqual(fetcher.asked.map(({ authorization }) => authorization), ["Bearer secret", undefined, undefined]);
  assert.match(await putDemo("app", DEMO, { root, fetcher, require: true }), /v2\.0\.0, already there/);
  assert.equal(fetcher.asked.length, 4);
});

test("a demo put by hand stays, except in what is published", async (t) => {
  const root = site(t, { "demo.html": "by hand" });
  const fetcher = github([release("v2.0.0")], "v2.0.0", packed(t, { "demo.html": "v2" }));
  assert.match(await putDemo("app", DEMO, { root, fetcher }), /by hand/);
  assert.equal(page(root), "by hand");
  assert.equal(fetcher.asked.length, 0);
  await putDemo("app", DEMO, { root, fetcher, require: true });
  assert.equal(page(root), "v2");
});

test("without GitHub one can still work, and nothing can be published", async (t) => {
  const fetcher = async () => { throw new Error("offline"); };
  assert.match(await putDemo("app", DEMO, { root: site(t), fetcher }), /will not open \(offline\)/);
  const root = site(t, { "demo.html": "good", "release.json": '{"version":"v1.0.0"}' });
  assert.match(await putDemo("app", DEMO, { root, fetcher }), /that was there stays/);
  await assert.rejects(putDemo("app", DEMO, { root, fetcher, require: true }), /offline/);
  assert.equal(page(root), "good");
});

test("a damaged file, or one without its page, never takes the place of the one that was there", async (t) => {
  const root = site(t, { "demo.html": "good", "release.json": '{"version":"v1.0.0"}' });
  const bytes = packed(t, { "other.html": "x" });
  await assert.rejects(putDemo("app", DEMO, { root, require: true, fetcher: github([release("v2.0.0")], "v2.0.0", bytes, "0".repeat(64)) }), /published checksum/);
  await assert.rejects(putDemo("app", DEMO, { root, require: true, fetcher: github([release("v2.0.0")], "v2.0.0", bytes) }), /has no demo\.html/);
  assert.equal(page(root), "good");
  assert.deepEqual(readdirSync(join(root, "public")), ["app-demo"]);
});

test("what is published has both demos, and its films are rehearsed before it is kept", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const [build, rehearsal, upload] = ["run: npm run build\n", "run: npm run test:films", "name: Upload verified site"].map((step) => ci.indexOf(step));
  assert.ok(build > 0 && build < rehearsal && rehearsal < upload);
  assert.match(ci, /REQUIRE_DEMOS: \$\{\{ inputs\.publish_artifact \|\| /);
  assert.match(readFileSync(new URL("../package.json", import.meta.url), "utf8"), /"prebuild": "[^"]*node scripts\/demos\.mjs"/);
});
