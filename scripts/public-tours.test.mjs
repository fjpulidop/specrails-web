import { createHash } from "node:crypto";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "vite";
import { chromium, expect } from "@playwright/test";

let browser, server, baseURL;
before(async () => {
  server = await createServer({ mode: "test", cacheDir: ".cache/tours", server: { host: "127.0.0.1", port: 0, hmr: false } });
  await server.listen();
  baseURL = server.resolvedUrls.local[0];
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function visit(t, mobile) {
  const page = await browser.newPage({
    baseURL, locale: "en", reducedMotion: "reduce",
    viewport: mobile ? { width: 375, height: 812 } : { width: 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
  page.setDefaultTimeout(6000);
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

const inventory = readFileSync("docs/auditoria/inventario.tsv", "utf8").split("\n").map(row => row.split("\t"));
const routes = inventory.filter(([type, url]) => type === "demo" && url.startsWith("/#"));
test("C1 public captures, posters and replica links", async t => {
  const page = await visit(t, false);
  await page.goto("/companion");
  const shots = inventory.filter(([type]) => type === "captura");
  assert.equal(shots.length, 17);
  const hashes = new Map(readFileSync("docs/auditoria/preview-sha256.txt", "utf8").trim().split("\n").map(line => {
    const [sha, file] = line.split("  ");
    return [file, sha];
  }));
  assert.equal(hashes.size, 11);
  const retired = /^\/(hero-hub-screenshot\.webp|hub\/hub-(analytics|dashboard|jobs)\.png|product\/specrails-(dashboard|loops)-real\.png)$/;
  for (const [, url] of shots) {
    const response = await page.request.get(url, { headers: { Accept: "image/*" } });
    if (retired.test(url)) {
      assert.equal(response.status(), 404, url);
      continue;
    }
    assert.equal(response.status(), 200, url);
    assert.match(response.headers()["content-type"], /^image\//);
    const digest = createHash("sha256").update(await response.body()).digest("hex");
    assert.equal(digest, hashes.get("public" + url), url);
    if (url.startsWith("/companion/")) {
      const img = page.locator('img[src^="' + url + '"]');
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(image => image.decode());
      assert.equal(await img.evaluate(image => image.naturalWidth), 603);
    }
  }
  for (const [, url] of inventory.filter(([type]) => type === "réplica")) {
    await page.goto(url);
    await expect(page.locator("[data-tour]")).toHaveAttribute("data-tour", url.split("/").pop());
    await expect(page.locator("[data-tour]")).toContainText("Simulation");
  }
});

for (const mobile of [false, true]) {
  const device = mobile ? "phone" : "desktop";
  const press = button => mobile ? button.tap() : button.click();
  test("C2 seven public tours on " + device, async t => {
    const page = await visit(t, mobile);
    assert.equal(routes.length, 7);
    for (const [, url] of routes) {
      await page.goto(url);
      const id = url.split("-").pop();
      const tour = page.locator('[data-tour="' + id + '"]');
      await expect(tour).toContainText("Simulation · sample data");
      const button = name => tour.getByRole("button", { name, exact: true });
      const choose = name => press(button(name));
      const result = text => expect(tour).toContainText(text);
      switch (id) {
        case "intent":
          await expect(button("Save as Spec")).toBeDisabled();
          await expect(button("Build it live")).toHaveCount(0);
          await choose("Filtered");
          await press(tour.getByRole("checkbox"));
          await tour.getByRole("textbox").fill("Export sales");
          await expect(button("Save as Spec")).toBeDisabled();
          await press(tour.getByRole("checkbox"));
          await choose("Save as Spec");
          await result("Export sales");
          await choose("Build it live");
          await result("Plan → Implement → Verify");
          break;
        case "rails":
          await choose("Launch on a rail");
          await result("Supervisor · 30 min · $5");
          break;
        case "loops":
          await choose("Check evidence");
          await result("12/12");
          await choose("Independent review");
          await choose("Approve delivery");
          await result("Draft PR · awaiting merge");
          break;
        case "providers":
          await result("Waiting for quota");
          await choose("Kimi");
          await result("Kimi · Running");
          break;
        case "observability":
          await choose("90d");
          await result("$87.00");
          await choose("Raise limit");
          await result("$3 / $5");
          break;
        case "mcp":
          await choose("specrails_inbox(list)");
          await result("on_review");
          await choose("specrails_overview(app)");
          await result("projects");
          break;
        case "projects":
          await choose("Empty repository");
          await result("∅");
          await choose("New mission");
          await result("Intent · Export orders");
          break;
        default: assert.fail(id);
      }
      assert.ok(await tour.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth), url);
    }
  });

  test("C3 Companion on " + device, async t => {
    const page = await visit(t, mobile);
    for (const url of ["/", "/companion"]) {
      await page.goto(url);
      const phone = page.locator('[aria-roledescription="phone"]');
      await expect(phone).toContainText("Simulation · sample data");
      await expect(page.getByText(/PWA demo is read-only.*pair a compatible Desktop/).first()).toBeVisible();
      await expect(page.locator('a[href="/companion-app/"]').first()).toBeAttached();
      const calls = [];
      const record = request => {
        if (request.method() !== "GET" || ["xhr", "fetch"].includes(request.resourceType())) calls.push(request.url());
      };
      page.on("request", record);
      await press(page.getByRole("button", { name: /Resume on Desktop/ }));
      await expect(phone).toContainText("Recover work and merge on Desktop");
      await expect(phone.locator('[data-tap="run-continue"],[data-tap="option-jobs"]')).toHaveCount(0);
      await press(page.getByRole("button", { name: /Decide a delivery/ }));
      await press(phone.locator('[data-tap="create-pr"]'));
      await expect(phone.getByRole("dialog")).toContainText(/No real changes.*real pull request.*pair a compatible Desktop.*permission.*create the PR/);
      await press(phone.getByRole("button", { name: "Yes, go ahead" }));
      await expect(phone).toContainText("Pull request open");
      await expect(phone.getByText("Simulation · sample data")).toBeVisible();
      page.off("request", record);
      assert.deepEqual(calls, []);
    }
  });
}

test("C1 published PWA demo explains and enforces read-only sample data", async t => {
  const page = await browser.newPage({ baseURL, locale: "en", isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  await page.goto("/companion");
  await page.locator('a[href="/companion-app/"]').first().click();
  await page.waitForURL("https://specrails.dev/companion-app/");
  // Flutter exposes its controls after activating accessibility.
  await page.getByRole("button", { name: "Enable accessibility" }).evaluate(el => el.click());
  const button = name => page.getByRole("button", { name });
  await button(/^Demo .*sample data/).click();
  await expect(page.locator("body")).toContainText(/demo uses sample data.*actions .*are disabled/i);
  await button("Continue to the demo").click();
  await expect(page.getByRole("group", { name: /2 Demo/ })).toBeVisible();
  await button(/^Need you/).click();
  await expect(button(/Inbox Demo/)).toBeVisible();
  await button("Create draft PR").click();
  await expect(page.locator("body")).toContainText(/Demo mode .*actions are disabled.*Pair with Specrails Desktop/);
});
