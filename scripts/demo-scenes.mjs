/*
 * The scenes the Desktop demo of this site can open. A demo says which ones it has in scenes.json, an array
 * with their names; one without that file has the scenes of Desktop 4.2.0, the last that did not say it.
 *
 * What the site offers follows from here, so it never offers what the released app does not have: the site
 * knows the scenes when it is built (src/lib/demo-scenes.ts) and leaves out a scene that is not there, and
 * every film played on it.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const SCENES_FILE = "desktop-demo/scenes.json";
export const SCENES_BEFORE = ["intent", "idea", "day", "deliver", "rails", "launch", "plugins", "projects", "analytics", "mcp", "companion"];

/** The scenes a scenes.json lists. Anything else in its place, like the page some servers answer for a missing file, lists none of its own. */
export function scenesFrom(text) {
  try {
    const scenes = JSON.parse(text);
    if (Array.isArray(scenes) && scenes.length && scenes.every((scene) => typeof scene === "string")) return scenes;
  } catch {
    // Not a list.
  }
  return SCENES_BEFORE;
}

/** How long nothing has to arrive for a demo to be whole in its place. */
const QUIET_MS = 500;

/** The scenes a film needs, as its script says them: the one it is played on, and the one that came with what it shows. */
export const scenesOf = (script) => [...script.matchAll(/^\s*(?:scene|since): "([^"]+)"/gm)].map(([, scene]) => scene);

/** Tells the site the scenes of the demo in public/. In development it starts again once another demo is there. */
export function demoScenes(root = ROOT) {
  const file = resolve(root, "public", SCENES_FILE);
  return {
    name: "demo-scenes",
    config: () => ({ define: { __DESKTOP_SCENES__: JSON.stringify(scenesFrom(existsSync(file) ? readFileSync(file, "utf8") : "")) } }),
    configureServer(server) {
      let settled;
      server.watcher.on("all", (_event, changed) => {
        if (changed !== file && settled === undefined) return;
        // A server that starts while the demo is still being copied never learns of the files that come after.
        clearTimeout(settled);
        settled = setTimeout(() => {
          settled = undefined;
          void server.restart();
        }, QUIET_MS);
      });
    },
  };
}
