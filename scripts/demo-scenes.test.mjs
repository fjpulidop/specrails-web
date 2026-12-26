import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { resolveConfig } from "vite";
import { SCENES_BEFORE, SCENES_FILE, demoScenes, scenesFrom, scenesOf } from "./demo-scenes.mjs";

const known = (root) => JSON.parse(demoScenes(root).config().define.__DESKTOP_SCENES__);

test("a demo says which scenes it has, and one that does not say it has those of Desktop 4.2.0", () => {
  assert.deepEqual(scenesFrom('["intent","cloud"]'), ["intent", "cloud"]);
  assert.equal(SCENES_BEFORE.includes("cloud"), false);
  for (const other of ["", "<!doctype html><title>Specrails</title>", "{}", "[]", "[1]", '"cloud"', "null"]) assert.equal(scenesFrom(other), SCENES_BEFORE, other);
});

test("the site knows the scenes of the demo it is built with", (t) => {
  const root = mkdtempSync(join(tmpdir(), "demo-scenes-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.deepEqual(known(root), SCENES_BEFORE);
  mkdirSync(join(root, "public/desktop-demo"), { recursive: true });
  assert.deepEqual(known(root), SCENES_BEFORE);
  writeFileSync(join(root, "public", SCENES_FILE), '["intent","cloud"]');
  assert.deepEqual(known(root), ["intent", "cloud"]);
});

test("in development, the site starts again once a demo with other scenes is whole in its place, and only then", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const watcher = new EventEmitter();
  let restarts = 0;
  demoScenes("/site").configureServer({ watcher, restart: async () => void restarts++ });
  for (const other of ["/site/public/desktop-demo/demo.html", "/site/src/App.tsx"]) watcher.emit("all", "change", other);
  t.mock.timers.tick(10_000);
  assert.equal(restarts, 0);
  for (const [before, event] of ["unlink", "add", "change"].entries()) {
    watcher.emit("all", event, `/site/public/${SCENES_FILE}`);
    for (const late of ["main.js", "main.css"]) {
      t.mock.timers.tick(400);
      watcher.emit("all", "add", `/site/public/desktop-demo/assets/${late}`);
    }
    t.mock.timers.tick(400);
    assert.equal(restarts, before, "its files are still arriving");
    t.mock.timers.tick(10_000);
    assert.equal(restarts, before + 1, event);
  }
});

test("a film needs the scene it is played on, and the one that came with what it shows", () => {
  assert.deepEqual(scenesOf('  id: "ep3",\n  scene: "launch",\n'), ["launch"]);
  assert.deepEqual(scenesOf('  scene: "day",\n  since: "cloud",\n'), ["day", "cloud"]);
});

test("every film names scenes that some demo has, so none is left out by mistake", () => {
  const folder = new URL("../src/films/episodes/", import.meta.url);
  const films = readdirSync(folder).filter((file) => /^ep\d+\.ts$/.test(file));
  assert.ok(films.length >= 10);
  for (const film of films) {
    const needed = scenesOf(readFileSync(new URL(film, folder), "utf8"));
    assert.ok(needed.length > 0, film);
    for (const scene of needed) assert.ok([...SCENES_BEFORE, "cloud"].includes(scene), `${film}: ${scene}`);
  }
});

test("the build of the site asks for them", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const { define } = await resolveConfig({ root, logLevel: "silent" }, "build");
  assert.deepEqual(JSON.parse(define.__DESKTOP_SCENES__), known(root));
});
