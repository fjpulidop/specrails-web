import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { addressOf, pinDemo, putDemo, readPins } from "./demos.mjs";

const DEMO = { repository: "owner/app", asset: "app-web-demo.tar.gz", folder: "app-demo", page: "demo.html", version: null, sha256: null };

function site(t, pins = { app: DEMO }) {
  const root = mkdtempSync(join(tmpdir(), "demos-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "public"));
  writeFileSync(join(root, "demos.json"), JSON.stringify(pins));
  return root;
}
/** A release's file, as the app's workflow packs it. */
function release(t, files) {
  const dir = mkdtempSync(join(tmpdir(), "demo-files-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  const bytes = execFileSync("tar", ["-czf", "-", "-C", dir, "."]);
  return { bytes, sha256: createHash("sha256").update(bytes).digest("hex") };
}
const answers = (table, asked = []) => async (url) => {
  asked.push(url);
  return url in table ? new Response(table[url]) : new Response("", { status: 404 });
};
const page = (root) => readFileSync(join(root, "public/app-demo/demo.html"), "utf8");

test("the site pins both apps, each from its own repository", () => {
  const pins = readPins();
  assert.deepEqual(Object.keys(pins), ["desktop", "companion"]);
  for (const [name, demo] of Object.entries(pins)) {
    assert.equal(demo.folder, `${name}-demo`);
    assert.equal(!demo.version, !demo.sha256);
    assert.equal(new URL(addressOf(demo, "v1.0.0")).pathname, `/${demo.repository}/releases/download/v1.0.0/${demo.asset}`);
  }
});
test("without a pin the folder is left as it is, and nothing can be published", async (t) => {
  const root = site(t);
  assert.match(await putDemo("app", DEMO, { root }), /none pinned/);
  mkdirSync(join(root, "public/app-demo"));
  writeFileSync(join(root, "public/app-demo/demo.html"), "by hand");
  assert.match(await putDemo("app", DEMO, { root }), /already in/);
  assert.equal(page(root), "by hand");
  await assert.rejects(putDemo("app", DEMO, { root, require: true }), /pins no release of app/);
});
test("pinning takes the checksum, and the next build downloads that file once", async (t) => {
  const root = site(t);
  const { bytes, sha256 } = release(t, { "demo.html": "v2" });
  const url = addressOf(DEMO, "v2.0.0");
  const fetcher = answers({ [url]: bytes, [`${url}.sha256`]: `${sha256}  app-web-demo.tar.gz\n` });
  await pinDemo("app", "v2.0.0", { root, fetcher });
  const pinned = readPins(root).app;
  assert.deepEqual([pinned.version, pinned.sha256, pinned.folder], ["v2.0.0", sha256, "app-demo"]);

  mkdirSync(join(root, "public/app-demo"));
  writeFileSync(join(root, "public/app-demo/demo.html"), "old");
  writeFileSync(join(root, "public/app-demo/old.js"), "old");
  assert.equal(await putDemo("app", pinned, { root, fetcher, require: true }), "app: v2.0.0");
  assert.equal(page(root), "v2");
  assert.equal(existsSync(join(root, "public/app-demo/old.js")), false);
  assert.deepEqual(readdirSync(join(root, "public")), ["app-demo"]);
  const asked = [];
  assert.match(await putDemo("app", pinned, { root, fetcher: answers({}, asked) }), /already there/);
  assert.deepEqual(asked, []);
});
test("a file that is not the pinned one, or lacks its page, never takes the place of the one that was there", async (t) => {
  const root = site(t);
  mkdirSync(join(root, "public/app-demo"));
  writeFileSync(join(root, "public/app-demo/demo.html"), "good");
  const other = release(t, { "other.html": "x" });
  const url = addressOf(DEMO, "v3.0.0");
  const fetcher = answers({ [url]: other.bytes, [`${url}.sha256`]: `${"0".repeat(64)}  x\n` });
  await assert.rejects(putDemo("app", { ...DEMO, version: "v3.0.0", sha256: "a".repeat(64) }, { root, fetcher }), /not the file that was pinned/);
  await assert.rejects(putDemo("app", { ...DEMO, version: "v3.0.0", sha256: other.sha256 }, { root, fetcher }), /has no demo\.html/);
  await assert.rejects(putDemo("app", { ...DEMO, version: "latest", sha256: other.sha256 }, { root, fetcher }), /needs a version/);
  await assert.rejects(pinDemo("app", "v3.0.0", { root, fetcher }), /published checksum/);
  await assert.rejects(pinDemo("app", "v9.0.0", { root, fetcher }), /answered 404/);
  await assert.rejects(pinDemo("app", "3", { root, fetcher }), /version like/);
  await assert.rejects(pinDemo("nobody", "v3.0.0", { root, fetcher }), /Unknown app/);
  assert.equal(page(root), "good");
  assert.deepEqual(readdirSync(join(root, "public")), ["app-demo"]);
  assert.equal(readPins(root).app.version, null);
});
test("what is published requires both demos", () => {
  const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  assert.match(ci, /run: npm run build\n\s+env:\n\s+REQUIRE_DEMOS: \$\{\{ inputs\.publish_artifact \}\}/);
  assert.match(readFileSync(new URL("../package.json", import.meta.url), "utf8"), /"prebuild": "[^"]*node scripts\/demos\.mjs"/);
});
