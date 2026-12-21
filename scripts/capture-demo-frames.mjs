// Inputs: a client/vite.demo.config.ts build (tour autoplay off) and Flutter
// build/web (--no-web-resources-cdn). See docs/demo-evidence.md for revisions.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { rmSync, mkdirSync, copyFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [desktop, companion] = process.argv.slice(2);
if (!desktop || !companion) throw Error("Pass the Desktop and Companion build directories");
const browser = await chromium.launch();
const desktopPaths = [
  "sd bFilters sfilters 331,196 566,574 sbackend",
  "tMission sm 912,537 sproblem",
  "tMission 1177,450 smodel",
  "tMission 740,534 scommands",
  "tMission 640,535 sref",
  "1149,162 schain 1064,197 srename",
  "1260,317 sactions",
  "bSettings ssettings 214,382 sproviders 1110,474 slocal",
  "bSettings 214,382 1050,302 scli",
  "bSettings 215,444 smcp 216,473 smobile",
  "bAll-projects 1650 s7 868,100 1650 san 917,93 1650 s90",
  "102,250 sadd 510,500 sexisting",
  "102,250 760,500 snew",
];
const phonePaths = [
  "sstart bMenu ssearch bCheckout smission",
  "bMenu bReview sreview",
  "bRedesign sinbox 120,367 soptions",
  "bRedesign 260,210 snetwork",
  "bMenu bacme sproject 285,843 sanalytics 200,843 sboard 308,78 srails",
  "bMenu bacme 315,23 squota",
  "bMenu bacme 200,843 295,178 sclosed",
  "bMenu bacme 200,843 155,740 sdelivery 362,87 sintentmore",
  "bMenu bacme 200,843 155,251 srecover 362,119 smore",
  "bMenu bacme 200,843 159,438 ssaved",
  "bMenu bacme 200,843 150,352 sworking",
];
const aliases = {
  m: ["product/specrails-mission-control-real", "product/specrails-mission-control-preview"],
  d: ["product/specrails-board-real", "product/specrails-dashboard-real", "hub/hub-dashboard"],
  chain: ["product/specrails-loops-real", "product/specrails-loop-builder-real"],
  an: ["hub/hub-analytics"],
  actions: ["hub/hub-jobs"],
};

async function capture(sequence, phone, theme) {
  const root = path.resolve(phone ? companion : desktop);
  const dir = (phone ? "public/companion" : "public/demos") + (theme === "light" ? "/light" : "");
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({
    viewport: phone ? { width: 402, height: 874 } : { width: 1280, height: 800 },
    deviceScaleFactor: 1.5,
    colorScheme: theme,
    locale: "en-US",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error));
  try {
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== "http://localhost") return route.abort();
      const file = path.resolve(root, "." + decodeURIComponent(url.pathname).replace("/desktop-demo/", "/"));
      if (!file.startsWith(root + path.sep)) return route.abort();
      return route.fulfill({ path: file }).catch(() => route.abort());
    });
    await page.goto("http://localhost/" + (phone ? "index.html" : "desktop-demo/demo.html"));
    if (phone) {
      await page.locator("flt-semantics-placeholder").evaluate((e) => e.click());
      await page.getByRole("button", { name: "Dismiss" }).click();
      await page.getByRole("button", { name: "Demo" }).first().click();
      await page.getByRole("button", { name: "Continue to the demo" }).click();
      await page.waitForTimeout(900);
    } else {
      await page.getByRole("button", { name: "Add project" }).waitFor();
      await page.waitForTimeout(1100);
      // The demo entry suppresses pointer events while the scripted tour runs.
      await page.addStyleTag({ content: "body * {pointer-events:auto!important}" });
      await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme === "light" ? "graphite-light" : "graphite";
        const original = window.fetch;
        window.fetch = async (url, ...args) => {
          // Fixtures in ProviderConnectionsCard.test.tsx and McpSettingsSection.test.tsx.
          if (String(url).includes("runtime-providers"))
            return Response.json({
              providers: [
                { id: "claude", kind: "cli", cli: "claude" },
                {
                  id: "local",
                  kind: "openai-compatible",
                  baseUrl: "http://192.168.68.74:8080/v1",
                  apiKeyEnv: "LOCAL_OLLAMA_API_KEY",
                },
              ],
              status: {
                claude: { installed: true, executable: true, version: "2.1.198", authState: "authenticated" },
                local: { reachable: true, authState: "authenticated", models: ["qwen3.5-9b:latest"], latencyMs: 80 },
              },
            });
          if (String(url).includes("mcp-admin"))
            return Response.json({
              enabled: false,
              running: false,
              activeSessions: 0,
              toolCount: 5,
              tiers: { write: false, aiSpawn: false, destructive: false },
            });
          if (String(url).includes("webhooks")) return Response.json({ webhooks: [] });
          if (String(url).includes("/agent/models"))
            return Response.json({
              models: [{ value: "sonnet", label: "Sonnet", default: true }],
              efforts: ["low", "medium", "high"],
              supportsImageInput: false,
            });
          return original(url, ...args);
        };
      }, theme);
      await page.waitForTimeout(350);
    }
    for (const step of sequence.split(" ")) {
      if (step.startsWith("s")) {
        if (errors.length) throw errors[0];
        const name = step.slice(1);
        const output = dir + "/" + (phone ? "screen-" : "") + name + ".webp";
        const png = await page.screenshot({ animations: "disabled" });
        const file = output + ".png";
        writeFileSync(file, png);
        try {
          execFileSync("cwebp", ["-quiet", "-q", "93", file, "-o", output]);
        } finally {
          rmSync(file);
        }
        if (!phone && theme === "dark") {
          for (const alias of aliases[name] ?? []) writeFileSync("public/" + alias + ".png", png);
          if (name === "d") copyFileSync(output, "public/hero-hub-screenshot.webp");
        }
      } else if (step.includes(",")) await page.mouse.click(...step.split(",").map(Number));
      else if (step.startsWith("b"))
        await page
          .getByRole("button", { name: step.slice(1) })
          .first()
          .click();
      else if (/^[0-9]+$/.test(step)) await page.waitForTimeout(Number(step));
      else await page.getByText(step.slice(1), { exact: true }).first().click();
      await page.waitForTimeout(650);
    }
  } finally {
    await page.close();
  }
}
try {
  for (const [phone, paths] of [
    [false, desktopPaths],
    [true, phonePaths],
  ]) {
    const work = ["light", "dark"].flatMap((theme) => paths.map((sequence) => () => capture(sequence, phone, theme)));
    while (work.length) await Promise.all(work.splice(0, 4).map((run) => run()));
  }
} finally {
  await browser.close();
}
