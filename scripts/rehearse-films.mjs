#!/usr/bin/env node
/*
 * The films of Learn press real buttons of the real apps, so a new release of an app can leave one looking
 * for something that is no longer there. This plays them all on the site in dist/, as fast as the apps can,
 * and fails naming each thing a film asked for and did not find.
 *
 *   node scripts/rehearse-films.mjs                  every film in every language
 *   node scripts/rehearse-films.mjs ep2 ep5 es de    only those
 *   … --shots                                        leaves a picture of each beat in .cache/films/<film>-<language>/
 *   … --site=http://localhost:8080                   on the running dev server, to try a script without building
 *
 * A film that needs a scene the demo of the site does not have is not on the site either: it is left out, and it says so.
 *
 * How the films are written: docs/films.md
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { preview } from "vite";
import { SCENES_FILE, scenesFrom, scenesOf } from "./demo-scenes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const wanted = process.argv.slice(2);
const shots = wanted.includes("--shots");
const running = wanted.find((one) => one.startsWith("--site="))?.slice(7).replace(/\/?$/, "/");
const only = (all) => (all.some((one) => wanted.includes(one)) ? all.filter((one) => wanted.includes(one)) : all);
const films = only(readdirSync(join(ROOT, "src/films/episodes")).flatMap((file) => /^(ep\d+)\.ts$/.exec(file)?.[1] ?? []).sort());
const languages = only(readdirSync(join(ROOT, "src/content/guide"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name));

async function rehearse(browser, site, film, language) {
  // With a touch screen, as on a phone: an app that knows of one may do things its own way.
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: language, hasTouch: true });
  const wrong = [];
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) => wrong.push(`an error in the page: ${error.message}`));
    await page.addInitScript((id) => localStorage.setItem("specrails-web:language", id), language);
    await page.goto(`${site}learn?ep=${film.slice(2)}`);
    await page.locator("section[aria-labelledby=featured-title] button").first().click();
    await page.locator("[data-film][data-status=playing]").waitFor({ timeout: 60_000 });
    const beats = await page.evaluate(() => {
      const { line, pause } = window.specrailsFilm;
      pause();
      return [...line.beats.map((beat) => ({ t: beat.to - 0.08, say: beat.say })), { t: line.end, say: "close" }];
    });
    const pictures = join(ROOT, ".cache/films", `${film}-${language}`);
    if (shots) {
      rmSync(pictures, { recursive: true, force: true });
      mkdirSync(pictures, { recursive: true });
      await page.addStyleTag({ content: "[data-film]{position:fixed!important;inset:0!important;z-index:9999}" });
    }
    for (const [index, { t, say = "" }] of beats.entries()) {
      const missed = await page.evaluate(async (second) => {
        const { director, show } = window.specrailsFilm;
        const before = director.missing.length;
        await director.jump(second);
        show(second);
        return director.missing.slice(before);
      }, t);
      wrong.push(...missed.map((what) => `beat ${index}${say && ` "${say}"`}: ${what}`));
      if (!shots) continue;
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(pictures, `${String(index).padStart(2, "0")}-${say}.jpg`), type: "jpeg", quality: 80 });
    }
  } catch (error) {
    wrong.push(`it did not play: ${error.message.split("\n")[0]}`);
  } finally {
    await context.close();
  }
  return wrong;
}

for (const page of running ? [] : ["index.html", "desktop-demo/demo.html", "companion-demo/index.html"])
  if (!existsSync(join(ROOT, "dist", page))) {
    console.error(`✗ dist/${page} is not there: run npm run build first`);
    process.exit(1);
  }
const server = running ? undefined : await preview({ root: ROOT, logLevel: "error", preview: { host: "127.0.0.1", port: 8096, strictPort: false } });
const site = running ?? server.resolvedUrls.local[0];
const scenes = scenesFrom(await fetch(`${site}${SCENES_FILE}`).then((answer) => answer.text()));
const waiting = films
  .map((film) => ({ film, scene: scenesOf(readFileSync(join(ROOT, "src/films/episodes", `${film}.ts`), "utf8")).find((needed) => !scenes.includes(needed)) }))
  .filter(({ scene }) => scene);
if (waiting.length) console.log(`Not played, this demo does not have the scene they need: ${waiting.map(({ film, scene }) => `${film} (${scene})`).join(", ")}`);
const browser = await chromium.launch();
const showings = films.filter((name) => !waiting.some(({ film }) => film === name)).flatMap((film) => languages.map((language) => ({ film, language })));
const total = showings.length;
let failures = 0;
const started = Date.now();
await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    for (let next = showings.shift(); next; next = showings.shift()) {
      const wrong = await rehearse(browser, site, next.film, next.language);
      if (wrong.length) failures += 1;
      for (const what of wrong) console.error(`✗ ${next.film} in ${next.language}: ${what}`);
    }
  }),
);
await browser.close();
await server?.close();
console.log(`${total - failures} of ${total} films play whole (${Math.round((Date.now() - started) / 1000)} s)`);
process.exit(failures ? 1 : 0);
