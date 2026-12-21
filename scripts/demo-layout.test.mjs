import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { build } from "vite";

// Chromium styles measured with the same selectors on ca5e751.
const baseline = JSON.parse(readFileSync(new URL("./demo-layout.json", import.meta.url)));
const extract = (el) => {
  const style = getComputedStyle(el),
    r = el.getBoundingClientRect();
  return [
    Math.round(r.x),
    Math.round(r.y - (el.closest("#companion, #demo-panel, #hero, main")?.getBoundingClientRect().y ?? 0)),
    Math.round(r.width),
    Math.round(r.height),
    ...[
      "fontFamily",
      "fontSize",
      "color",
      "backgroundColor",
      "borderRadius",
      "boxShadow",
      "animationName",
      "transitionDuration",
    ].map((k) => style[k]),
  ];
};
test("preserves the landing and Companion frames on desktop and phone", async () => {
  const dir = path.resolve(".cache/layout-test-" + process.pid);
  await build({ logLevel: "error", build: { outDir: dir } });
  const browser = await chromium.launch();
  try {
    const result = {};
    for (const width of [1440, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 1000 },
        colorScheme: "light",
        reducedMotion: "reduce",
        locale: "en-US",
      });
      p.setDefaultTimeout(8000);
      await p.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname !== "localhost") return route.abort();
        const file = path.join(dir, url.pathname);
        return route.fulfill({
          path: existsSync(file) && statSync(file).isFile() ? file : path.join(dir, "index.html"),
        });
      });
      for (const page of ["/", "/companion"]) {
        await p.goto("http://localhost" + page);
        await p.waitForSelector("[aria-roledescription=phone]");
        await p.evaluate(() => document.fonts.ready);
        await p.locator("[data-screen] img").evaluate((img) => img.decode());
        if (page === "/" && width === 1440) await p.waitForSelector("[data-desktop-screen=m]");
        for (const selector of [
          "h1",
          "[aria-roledescription=phone]",
          "#companion .app-replica",
          "#demo-panel .app-replica",
          "[data-companion-theme]",
          "[data-companion-theme] .bg-companion-island",
          "[data-companion-theme] .bg-companion-island + span",
          "[data-companion-theme] span[class*='w-[134px]']",
        ]) {
          const key = width + page + selector;
          const element = p.locator(selector).first();
          if (await element.count()) result[key] = await element.evaluate(extract);
        }
        if (page === "/" && width === 1440) {
          for (const id of ["intent", "rails", "loops", "providers", "observability", "mcp", "projects"]) {
            await p.locator("#demo-tab-" + id).click();
            const frames = p.locator("#demo-panel .app-replica");
            await frames.first().waitFor();
            assert.equal(await frames.count(), id === "mcp" ? 2 : 1);
            result[id] = await frames.first().evaluate(extract);
            if (id === "mcp") result["mcp-board"] = await frames.nth(1).evaluate(extract);
            await p.locator("[data-desktop-screen] img").evaluate((img) => img.decode());
          }
        }
        if (width === 390 && page === "/") {
          for (const [index, id] of ["intent", "rails", "loops"].entries()) {
            await p.locator("#product [aria-pressed]").nth(index).click();
            const iframe = p.locator('iframe[src="/replica/' + id + '"]');
            await iframe.waitFor();
            const app = iframe.contentFrame().locator(".app-replica").first();
            await app.waitFor();
            result["iframe-" + id] = await iframe.evaluate(extract);
            result["replica-" + id] = await app.evaluate(extract);
          }
        }
        if (width === 1440 && page === "/") await checkControls(p);
        await checkPhone(p);
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      }
      if (width === 1440) await checkMotion(p);
      await p.close();
    }
    assert.deepEqual(result, baseline);
  } finally {
    await browser.close();
    rmSync(dir, { recursive: true });
  }
});

// Centres of words in the light client images, independently read with
// Tesseract (TSV, --psm 11). These are source image pixels, not hit regions.
async function hit(page, file, x, y, label, click = true) {
  const img = page
    .locator("[data-desktop-screen] img, [data-screen] img")
    .and(page.locator('img[src*="/' + file + '.webp"]'))
    .first();
  await img.evaluate(async (el) => {
    // Finish scroll anchoring before reading the absolute pointer position.
    el.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await img.scrollIntoViewIfNeeded();
  await img.evaluate((el) => el.decode());
  const point = await img.evaluate(
    (el, [x, y]) => {
      const rect = el.getBoundingClientRect();
      const px = rect.left + (x * rect.width) / el.naturalWidth;
      const py = rect.top + (y * rect.height) / el.naturalHeight;
      return {
        x: px,
        y: py,
        name: document.elementFromPoint(px, py)?.closest("button")?.getAttribute("aria-label") ?? null,
      };
    },
    [x, y],
  );
  assert.equal(point.name, label, file + " at " + x + "," + y);
  if (click) {
    await page.mouse.click(point.x, point.y);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  }
}

async function checkControls(p) {
  await p.locator("#demo-tab-intent").click();
  await hit(p, "m", 1457, 806, "Start from a problem");
  const field = p.locator("[data-desktop-screen] textarea");
  await field.focus();
  assert.match(await field.inputValue(), /^I want to solve this problem:/);
  await field.press("End");
  await field.pressSequentially("checkout @");
  await hit(p, "ref", 612, 494, "my-saas-app");
  assert.match(await field.inputValue(), /^I want to solve this problem: checkout @my-saas-app/);
  await hit(p, "m", 941, 805, "Reference a spec");
  await p.locator("[data-desktop-screen=ref]").waitFor();
  for (const [id, file, x, y, label, next] of [
    ["rails", "d", 858, 89, "Filters", "filters"],
    ["loops", "d", 1739, 246, "More actions for this chain", "chain"],
    ["loops", "chain", 1571, 299, "Rename", "rename"],
    ["providers", "providers", 1604, 455, "Add CLI provider", "cli"],
    ["observability", "an", 1383, 148, "90d", "90"],
    ["mcp", "settings", 291, 664, "MCP", "mcp"],
    ["projects", "add", 672, 745, "Existing project", "existing"],
  ]) {
    if (file !== "chain") await p.locator("#demo-tab-" + id).click();
    await hit(p, file, x, y, label);
    await p.locator('[data-desktop-screen="' + next + '"]').waitFor();
  }
}

async function checkPhone(p) {
  const phone = p.locator("[data-screen]");
  const dimensions = await phone.locator("img").evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return [rect.width / rect.height, el.naturalWidth / el.naturalHeight];
  });
  assert.ok(Math.abs(dimensions[0] - dimensions[1]) < 0.001);
  await p.getByRole("button", { name: /Review an Intent/ }).click();
  await hit(p, "screen-delivery", 162, 1266, null, false);
  assert.equal(await phone.getByRole("button", { name: "Add a criterion" }).count(), 0);
  await hit(p, "screen-delivery", 465, 804, "Accept");
  await phone
    .getByRole("status")
    .filter({ hasText: /Read-only demo/ })
    .waitFor();
  assert.match(await phone.getByRole("status").innerText(), /Read-only demo/);
  await p.getByRole("button", { name: /Inspect a stopped Spec/ }).click();
  await hit(p, "screen-recover", 118, 1099, "Discard");
  await phone
    .getByRole("status")
    .filter({ hasText: /Read-only demo/ })
    .waitFor();
  assert.match(await phone.getByRole("status").innerText(), /Read-only demo/);
  await phone.getByRole("button", { name: "Back" }).click();
  await hit(p, "screen-board", 510, 663, "#12 · Saved", false);
  const board = await phone.locator("img").boundingBox();
  const drag = (x, y) =>
    p.mouse.move(board.x + (board.width * x) / 603, board.y + (board.height * y) / 1311, { steps: 5 });
  await drag(60, 646);
  await p.mouse.down();
  await drag(432, 271);
  await p.mouse.up();
  assert.equal(await phone.getAttribute("data-screen"), "board");
  await phone
    .getByRole("status")
    .filter({ hasText: /Read-only demo/ })
    .waitFor();
  assert.match(await phone.getByRole("status").innerText(), /Read-only demo/);
  await hit(p, "screen-board", 510, 663, "#12 · Saved");
  await phone.getByRole("button", { name: "Back" }).click();
  await hit(p, "screen-board", 432, 271, "Closed");
  await p.locator("[data-screen=closed]").waitFor();
}

async function checkMotion(p) {
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto("http://localhost/#demo-mcp");
  const beam = p.locator("[data-beam]");
  await beam.waitFor();
  await beam.scrollIntoViewIfNeeded();
  assert.equal(await beam.evaluate((el) => getComputedStyle(el).opacity), "0");
  await beam.evaluate((el) => {
    el.addEventListener("animationstart", (event) => {
      el.dataset.curve = getComputedStyle(event.target).animationTimingFunction;
    });
    el.addEventListener("animationend", (e) => (el.dataset.end = e.animationName + "/" + e.elapsedTime));
  });
  await p.waitForFunction(() => document.querySelector("[data-beam]")?.dataset.end);
  assert.equal(await beam.getAttribute("data-curve"), "cubic-bezier(0.22, 0.9, 0.25, 1)");
  assert.equal(await beam.evaluate((el) => getComputedStyle(el).transitionDuration), "0.3s");
  assert.equal(await beam.getAttribute("data-end"), "rail-travel/0.8");
  await p.waitForFunction(() => getComputedStyle(document.querySelector("[data-beam]")).opacity === "0");
}
