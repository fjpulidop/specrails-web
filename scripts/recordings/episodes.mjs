// Capture the distributed HTML itself, without a dev server or remote services.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const directory = "docs/auditoria/desktop4";
const {tag,revision} = JSON.parse(readFileSync(directory+"/capture.json"));
const hash = data => createHash("sha256").update(data).digest("hex");
const browser = await chromium.launch();
const captures = [];
try {
  const page = await browser.newPage({viewport:{width:960,height:540},reducedMotion:"reduce"});
  for (let i=0;i<10;i++) {
    const file = "public/videos/specrails-ep"+i+".html";
    await page.goto(pathToFileURL(file)+"?lang=en");
    const header = await page.locator("header").innerText();
    const capturedAt = new Date().toISOString();
    assert.ok(header.includes(tag.slice(1)) && header.includes(capturedAt.slice(0,10)));
    const duration = Number(await page.locator("input").getAttribute("max"));
    const frames = [];
    for (let second=0;second<duration;second+=7) {
      await page.locator("input").evaluate((input,value) => {
        input.value = value;
        input.dispatchEvent(new Event("input"));
      },second);
      if (await page.locator("img").isVisible()) await page.locator("img").evaluate(img=>img.decode());
      const image = directory+"/ep"+i+"-"+second+".jpg";
      const bytes = await page.screenshot({path:image,quality:84});
      frames.push({second,image,sha256:hash(bytes),caption:await page.locator("p").innerText()});
    }
    captures.push({file,sha256:hash(readFileSync(file)),capturedAt,tag,revision,duration,frames});
  }
  writeFileSync(directory+"/episodes.json",JSON.stringify(captures,null,2)+"\n");
} finally {
  await browser.close();
}
