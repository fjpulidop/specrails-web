// Run with the web app open locally. Only simulated projects are used.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, rmSync } from "node:fs";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    baseURL: process.argv[2] ?? "http://localhost:5187",
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 3, locale: "en", reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  await page.goto("/companion");
  const phone = page.locator("[data-companion-theme]");
  const tap = id => phone.locator('[data-tap="' + id + '"]').click();
  async function capture(name) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const path = ".preview-" + process.pid + ".png";
    await phone.screenshot({ path, animations: "disabled" });
    execFileSync("cwebp", ["-quiet", "-q", "89", "-resize", "603", "1311", path, "-o", "public/companion/screen-" + name + ".webp"]);
    rmSync(path);
  }
  for (const [name, title] of Object.entries({
    delivery: "Decide a delivery", inbox: "Answer what needs you",
    recover: "Resume on Desktop", mission: "Steer a live mission",
  })) {
    await page.getByRole("button", { name: new RegExp(title) }).click();
    await capture(name);
  }
  await tap("section-analytics");
  await capture("analytics");
  await tap("section-board");
  await phone.getByText("Rails", { exact: true }).click();
  await capture("rails");
  await tap("menu-button");
  await capture("search");

  // Preserve the actual first frame and identify the edition even on direct links.
  for (const clip of ["mission-control", "board", "loop-builder"]) {
    const file = "specrails-" + clip + "-real";
    await page.setContent(`<style>
      body{margin:0;background:#111119;color:white;font:500 24px system-ui}
      main{width:1440px;height:854px;display:grid;grid-template-rows:74px 1fr}
      header{display:flex;justify-content:space-between;align-items:center;padding:0 40px}
      video{width:100%;height:780px;object-fit:contain}
    </style><main><header>Specrails Desktop · Archive<span>Earlier version · Sample data</span></header>
    <video muted preload="auto" src="data:video/webm;base64,${readFileSync(`docs/auditoria/1.23/product/${file}.webm`).toString("base64")}"></video></main>`);
    await page.waitForFunction(() => document.querySelector("video")?.readyState >= 2);
    const path = "public/product/" + file + ".png";
    await page.locator("main").screenshot({ path, scale: "css" });
    if (clip === "mission-control") copyFileSync(path, "public/product/specrails-mission-control-preview.png");
  }
} finally {
  await browser.close();
}
