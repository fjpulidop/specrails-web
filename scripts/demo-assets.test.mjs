import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

test("the public product images match the reviewed Desktop and Companion builds", () => {
  const inventory = JSON.parse(readFileSync("scripts/demo-assets.json", "utf8"));
  assert.equal(inventory.desktop, "3d84adf75536d2051b031a6fb7ec6d44f16bde3d");
  assert.equal(inventory.companion, "431fd50f4a42720534ecb7f0607e956a1f6230e3");
  const paths = readdirSync("public", { recursive: true })
    .filter((name) => /\.(webp|png|jpe?g|avif)$/i.test(name) && name !== "og-image.png")
    .map((name) => name.replaceAll("\\", "/"))
    .sort();
  assert.deepEqual(paths, Object.keys(inventory.files).sort());
  for (const path of paths) {
    const data = readFileSync("public/" + path);
    assert.equal(createHash("sha256").update(data).digest("hex"), inventory.files[path], path);
  }
  for (const prefix of ["companion/", "demos/"]) {
    const dark = paths.filter((name) => name.startsWith(prefix) && !name.includes("/light/"));
    assert.equal(dark.length, prefix === "demos/" ? 23 : 19);
    for (const name of dark) {
      const light = name.replace(prefix, prefix + "light/");
      assert.ok(inventory.files[light], light);
      assert.notEqual(inventory.files[name], inventory.files[light], name);
    }
  }
});
