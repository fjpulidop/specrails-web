// Run with the path to a Desktop checkout with client dependencies installed.
// Only the tagged tree is rendered. The shell and data hooks use sample data.
import { createServer } from "vite";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, existsSync, symlinkSync, writeFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const repo = path.resolve(process.argv[2]);
const tag = "v4.0.0";
const revision = execFileSync("git",["-C",repo,"rev-parse",tag+"^{}"],{encoding:"utf8"}).trim();
assert.equal(revision,"f34680fa6432ddf9eb48303b949bcca65bcd0a50");
const scratch = path.resolve(".cache/d4");
const root = path.join(scratch,"client");
mkdirSync(scratch,{recursive:true});
execFileSync("tar",["-xf","-","-C",scratch],{input:execFileSync("git",["-C",repo,"archive",tag,"client/src","client/package.json","client/tsconfig.json","client/tsconfig.node.json"],{maxBuffer:200e6})});
for (const dir of ["client/node_modules","node_modules"]) {
  if (!existsSync(path.join(scratch,dir))) symlinkSync(path.join(repo,dir),path.join(scratch,dir));
}
const require = createRequire(root+"/package.json");
const tailwind = (await import(require.resolve("@tailwindcss/vite"))).default;
copyFileSync("scripts/recordings/desktop4.tsx",root+"/capture.tsx");
writeFileSync(root+"/index.html",`<!doctype html><html data-theme="specrails"><body class="bg-background text-foreground">
<div id="sample-root" class="fixed bottom-4 left-4 right-4 bg-card rounded-xl p-3"></div><script type="module" src="/capture.tsx"></script></body></html>`);
const providers = ["claude","codex"].map((providerId,i) => ({
  providerId, installed:true, availability:"available", refreshState:"idle", freshness:"fresh", observedAt:new Date().toISOString(),
  source:i?"app-server":"oauth", windows:[{id:"session",label:"session",scope:"account",usedPercent:i?28:85,durationMinutes:300,
    resetsAt:new Date(Date.now()+3600000).toISOString()}],
}));
const hooks = {
  useSpecStanding:`import {specRecord,standingOf} from "/src/features/specs/components/spec-panel/__tests__/spec-panel-fixtures";
    export const useSpecStanding=()=>({standing:standingOf(specRecord({id:12,title:"SHOP-12",problem:"2 × €19",outcome:"1 × €19",
    constraints:[],criteria:[{id:"C1",text:"1 × €19",kind:"checkable",accepted:true,proposedBy:"person"}]}))})`,
  useSpecChains:"export const useChainOfSpec=()=>null;export const useSpecChains=()=>[]",
  useProviderQuota:"export const useProviderQuotas=()=>[]",
  useSubscriptionUsage:`export const useSubscriptionUsage=()=>({snapshot:{providers:${JSON.stringify(providers)}},refresh:()=>{}})`,
};
const server = await createServer({root,configFile:false,optimizeDeps:{entries:["capture.tsx"]},cacheDir:scratch+"/vite",define:{__WS_URL__:'""'},
  server:{host:"127.0.0.1",port:0,hmr:false,fs:{allow:[scratch,repo+"/client/node_modules",repo+"/node_modules"]}},
  plugins:[tailwind(),{name:"sample",enforce:"pre",transform(code,id) {
    if (id.endsWith("spec-panel-fixtures.ts")) return code.replace("import { vi } from 'vitest'","");
    return hooks[path.basename(id,".ts")];
  }}]});
const browser = await chromium.launch();
const out = "docs/auditoria/desktop4";
mkdirSync(out,{recursive:true});
const frames = {};
try {
  await server.listen();
  const page = await browser.newPage({viewport:{width:440,height:640},deviceScaleFactor:2,locale:"en",reducedMotion:"reduce"});
  page.setDefaultTimeout(12000);
  page.on("pageerror", e=>console.error(e.message));
  page.on("console",m=>{if(m.type()==="error") console.error(m.text().slice(0,200))});
  await page.route("**/*",route=>route.request().url().startsWith(server.resolvedUrls.local[0])?route.continue():route.abort());
  async function shot(name, locator) {
    await page.waitForTimeout(500);
    const file = out+"/"+name+".webp";
    const box = await locator.boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= page.viewportSize().height, name+" outside viewport");
    await locator.screenshot({path:scratch+"/frame.png",animations:"disabled"});
    execFileSync("cwebp",["-quiet","-q","92",scratch+"/frame.png","-o",file]);
    frames[name]={file,sha256:createHash("sha256").update(readFileSync(file)).digest("hex"),text:await locator.innerText(),capturedAt:new Date().toISOString()};
    if (name === "usage") {
      // Save normalized text bounds so the published pixels can be checked independently.
      frames[name].readings = await locator.evaluate(panel => {
        const bounds = panel.getBoundingClientRect();
        const nodes = document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);
        const readings = [];
        while (nodes.nextNode()) {
          const label = nodes.currentNode.textContent;
          if (!/85%|28%|Resets in/.test(label)) continue;
          const range = document.createRange();
          range.selectNodeContents(nodes.currentNode);
          const rect = range.getBoundingClientRect();
          readings.push({label, x:(rect.left-bounds.left)/bounds.width,y:(rect.top-bounds.top)/bounds.height,
            w:rect.width/bounds.width,h:rect.height/bounds.height});
        }
        return readings;
      });
      console.log(frames[name].readings);
    }
    console.log(name,frames[name].text);
  }
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByTestId("agent-runtime-selector").click();
  await page.locator('[role="dialog"] button').last().click();
  await shot("providers",page.locator('[role="dialog"]'));
  await page.keyboard.press("Escape");
  assert.equal(await page.getByTestId("usage-meter").count(),2);
  await shot("rings",page.locator("#sample-root"));
  await page.getByTestId("usage-trigger").click();
  await shot("usage",page.locator("[data-usage-menu]"));
  await page.goto(server.resolvedUrls.local[0]+"?board");
  await page.getByTestId("spec-build-live").waitFor();
  await page.getByTestId("spec-build-alone").waitFor();
  await page.getByTestId("spec-criterion").waitFor();
  await shot("board",page.locator("#sample-root"));
  await shot("criteria",page.getByTestId("spec-criteria"));
  writeFileSync(out+"/capture.json",JSON.stringify({tag,revision,sampleData:true,frames},null,2)+"\n");
} finally {
  await browser.close();
  await server.close();
}
