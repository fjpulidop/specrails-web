import { createHash } from "node:crypto";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const series = JSON.parse(readFileSync("src/lib/episodes.json"));
const inventory = readFileSync("docs/auditoria/inventario.tsv","utf8").split("\n").map(row => row.split("\t"));
const episodes = inventory.filter(([type]) => type === "episodio");
let browser, server, baseURL;
before(async () => {
  server = await createServer({ mode:"test", cacheDir:".cache/episodes", server:{ host:"127.0.0.1", port:0, hmr:false } });
  await server.listen();
  baseURL = server.resolvedUrls.local[0];
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test("C1 audited releases and replacements", async () => {
  assert.equal(episodes.length, 10);
  assert.deepEqual(readdirSync("public/videos").filter(name => name.endsWith(".html")).sort(),
    episodes.map(([,url]) => url.split("/").pop()));
  const retired = inventory.filter(([type]) => type === "grabación");
  assert.equal(retired.length,6);
  for (const [,url] of retired) {
    const response = await fetch(new URL(url,baseURL), {headers:{Accept:"video/*"}});
    assert.equal(response.status,404,url);
  }
  const topics = [/Save as Spec.*independent review/, /cloning.*empty repository/, /criterion.*saved Spec/,
    /proof.*checks.*independent review/, /Connect.*mcp doctor/, /Jira.*statuses.*synced Spec.*rail/,
    /desktop QR.*phone QR/, /same branch.*checks.*merge/, /usage ring.*reset.*waits.*rule/, /independent.*chain.*one pull request/];
  topics.forEach((topic,i) => assert.match(series.locales.en.episodes["ep"+i].steps.join(" "),topic));
});

test("C2 standalone players match every localized script and the reference edition", async () => {
  execFileSync(process.execPath, ["scripts/episodes.mjs","--check"]);
  assert.equal(series.version,"4.0.0");
  assert.equal(series.date,"2026-12-20");
  const page = await browser.newPage({ baseURL, viewport:{ width:335,height:188 } });
  for (const [i,[,url,languages]] of episodes.entries()) {
    for (const lang of languages.split(" ")) {
      const copy = series.locales[lang].episodes["ep"+i];
      const response = await page.goto(url + "?lang=" + lang);
      assert.equal(response.status(),200);
      assert.equal(await page.title(),copy.title);
      await expect(page.locator("html")).toHaveAttribute("lang",lang);
      await expect(page.locator("header")).toContainText(series.version+" · "+series.date);
      assert.equal(copy.steps.length,[0,2].includes(i) ? 6 : 4);
      const scenes = await page.evaluate(seconds => {
        const input = document.querySelector("input");
        const main = document.querySelector("main");
        return Array.from(document.querySelectorAll("li"), (_,i) => {
          input.value = i * seconds;
          input.dispatchEvent(new Event("input"));
          return [document.querySelector("p").textContent, document.querySelector("code").textContent, main.scrollHeight <= main.clientHeight+1, document.querySelectorAll("li")[i].className];
        });
      },series.seconds);
      assert.deepEqual(scenes,copy.steps.map((text,j) => [text,series.examples["ep"+i][j],true,"active"]),url+lang);
    }
  }
  await page.close();
});

for (const mobile of [false,true]) test("C3 /learn " + (mobile ? "mobile" : "desktop"), async t => {
  const page = await browser.newPage({ baseURL, locale:"en", isMobile:mobile, hasTouch:mobile,
    viewport: mobile ? {width:375,height:812} : {width:1440,height:900}, reducedMotion:"reduce" });
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror",error => errors.push(error.message));
  page.on("response",response => {
    if (response.url().startsWith(baseURL) && response.status() >= 400) errors.push(response.url());
  });
  await page.route("**/*",route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
  await page.goto("/learn");
  const press = locator => mobile ? locator.tap() : locator.click();
  const frame = page.frameLocator("iframe");
  const seek = frame.locator("input");
  for (const [i,[,url]] of episodes.entries()) {
    const copy = series.locales.en.episodes["ep"+i];
    await press(page.getByRole("button",{ name: (i ? "Next episode: " : "Play episode: ") + copy.title, exact:true }));
    await expect(page.locator("iframe")).toHaveAttribute("src",url+"?lang=en&embed=1");
    await expect(frame.locator("h1")).toHaveText(copy.title);
    await expect(seek).toHaveAttribute("max",String(copy.steps.length * 7));
    await expect(page.locator("section").filter({has:page.locator("iframe")}).first()).toContainText("0:"+copy.steps.length * 7);
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0.1);
    await press(frame.locator("#toggle"));
    await expect(frame.locator("#toggle")).toHaveAccessibleName("Play episode");
    const paused = await seek.inputValue();
    await press(page.getByRole("button",{name:"Full screen",exact:true}));
    await page.waitForFunction(() => document.fullscreenElement || document.querySelector("iframe").clientHeight >= innerHeight-2);
    assert.equal(await seek.inputValue(),paused);
    await press(frame.locator("#toggle"));
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(Number(paused)+0.1);
    await page.evaluate(() => document.exitFullscreen());
    await press(page.locator("details summary"));
    for (const step of copy.steps) await expect(page.locator("details")).toContainText(step);
    const music = await page.request.get(url.replace(".html","-music.m4a"));
    assert.equal(music.status(),200);
    assert.match(music.headers()["content-type"],/^(audio|video)\//);
  }
  assert.deepEqual(errors,[]);
});

test("C3 direct links play, pause and expand without the parent page", async t => {
  const page = await browser.newPage({baseURL, viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true});
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  for (const [,url] of episodes) {
    await page.goto(url+"?lang=es");
    await page.locator("#toggle").tap();
    const range = page.locator("input");
    await expect.poll(async () => Number(await range.inputValue())).toBeGreaterThan(0);
    await page.locator("#toggle").tap();
    await expect(page.locator("#toggle")).toHaveAccessibleName("Reproducir episodio");
    const paused = await range.inputValue();
    await page.getByRole("button",{name:"Pantalla completa"}).tap();
    await page.waitForFunction(() => !!document.fullscreenElement);
    assert.equal(await range.inputValue(),paused);
    await page.locator("#expand").tap();
    await page.waitForFunction(() => !document.fullscreenElement);
  }
});

test("C1 Desktop footage and conditions for saving an Intent", async t => {
  const page = await browser.newPage({baseURL});
  t.after(() => page.close());
  const {frames} = JSON.parse(readFileSync("docs/auditoria/desktop4/capture.json"));
  for (const [episode, second, name, content] of [
    [8,0,"providers",/Claude Code.*Codex.*Local/s], [8,4,"rings",/Sonnet/],
    [8,7,"usage",/85%.*Resets.*28%/s], [5,14,"criteria",/Criteria.*C1/s],
    [5,21,"board",/Saved.*Criteria.*C1.*Launch on a rail.*Build it live/s],
  ]) {
    await page.goto(episodes[episode][1]+"?lang=en");
    await page.locator("input").evaluate((input,value) => {
      input.value = value;
      input.dispatchEvent(new Event("input"));
    },second);
    const img = page.locator("img");
    await expect(img).toBeVisible();
    await img.evaluate(image => image.decode());
    const frame = frames[name];
    assert.match(frame.text,content);
    assert.equal(await img.getAttribute("src"),"data:image/webp;base64,"+readFileSync(frame.file).toString("base64"));
    await img.click();
    await expect(img).toHaveClass("zoom");
  }
  for (const lang of Object.keys(series.locales)) {
    const {ep0,ep2} = series.locales[lang].episodes;
    assert.deepEqual(ep0.steps.slice(2,4),ep2.steps.slice(3,5));
    const requirements = {
      en:/Accept.*criteria.*questions.*delegate.*fresh reader.*resolve.*Save as Spec/,
      es:/Acepta.*criterios.*delega.*preguntas.*lector nuevo.*resuelve.*Guardar como Spec/,
      de:/Akzeptiere.*Kriterien.*delegiere.*Fragen.*Zweitlesung.*Hinweise.*Speichern als Spec/,
      fr:/Acceptez.*critères.*questions.*déléguez.*relecture.*remarques.*comme Spec/,
      it:/Accetta.*criteri.*domande.*delegale.*rilettura.*segnalazioni.*come Spec/,
      pt:/Aceite.*critérios.*delegue.*perguntas.*novo leitor.*marcações.*como Spec/,
      zh:/接受.*条件.*问题.*智能体.*新读者.*标记.*保存为 Spec/,
      ja:/基準.*承認.*質問.*委任.*読み手.*指摘.*Spec として保存/,
    };
    assert.match(ep0.steps.slice(2,4).join(" "),requirements[lang]);
  }
});

test("C2 published players and Desktop frames match the dated captures", () => {
  const captures = JSON.parse(readFileSync("docs/auditoria/desktop4/episodes.json"));
  const desktop = JSON.parse(readFileSync("docs/auditoria/desktop4/capture.json"));
  const checkFile = (file,sha256) => assert.equal(createHash("sha256").update(readFileSync(file)).digest("hex"),sha256,file);
  assert.equal(desktop.revision,"f34680fa6432ddf9eb48303b949bcca65bcd0a50");
  assert.equal(desktop.tag,"v"+series.version);
  for (const frame of Object.values(desktop.frames)) {
    assert.equal(frame.capturedAt.slice(0,10),series.date);
    checkFile(frame.file,frame.sha256);
  }
  assert.equal(captures.length,10);
  captures.forEach((capture,i) => {
    assert.equal(capture.file,episodes[i][4]);
    checkFile(capture.file,capture.sha256);
    assert.equal(capture.tag,desktop.tag);
    assert.equal(capture.revision,desktop.revision);
    assert.equal(capture.capturedAt.slice(0,10),series.date);
    assert.equal(capture.duration,capture.frames.length*7);
    assert.deepEqual(capture.frames.map(f=>f.caption),series.locales.en.episodes["ep"+i].steps);
    capture.frames.forEach(({second,image,sha256},j) => {
      assert.equal(second,7*j);
      checkFile(image,sha256);
    });
  });
});

test("C2 /learn posters, duration, descriptions and full transcripts in all languages", async t => {
  const page = await browser.newPage({baseURL,reducedMotion:"reduce"});
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  await page.route("**/*",route=>route.request().url().startsWith(baseURL)?route.continue():route.abort());
  await page.addInitScript(() => window === top && localStorage.setItem("specrails-web:language",location.search.slice(1)));
  for (const lang of episodes[0][2].split(" ")) {
    await page.goto("/learn?"+lang);
    const section = page.locator("section[aria-labelledby=featured-title]");
    for (const [i,[,url]] of episodes.entries()) {
      const copy = series.locales[lang].episodes["ep"+i];
      const poster = i ? page.locator("#episodes li").filter({has:page.locator("h3",{hasText:copy.title})}) : section;
      await expect(poster).toContainText("EP.0"+i);
      const artwork = await poster.locator('div[aria-hidden=true] > svg').evaluateAll(nodes=>nodes.map(node=>node.getAttribute("class").split(" ")[1]));
      await poster.locator("button").filter({hasText:i?copy.title:"EP.00"}).evaluate(el=>el.click());
      const frame = page.frameLocator("iframe");
      await expect(page.locator("iframe")).toHaveAttribute("src",url+"?lang="+lang+"&embed=1");
      await expect(frame.locator("h1")).toHaveText(copy.title);
      await expect(section.locator("h2")).toHaveText(copy.title);
      const symbols = await frame.locator("li svg").evaluateAll(nodes=>nodes.map(node=>node.getAttribute("class").split(" ")[1]));
      assert.equal(symbols.length,copy.steps.length);
      assert.deepEqual(artwork,symbols);
      await expect(section).toContainText(copy.steps.slice(0,2).join(" "));
      await expect(section).toContainText("0:"+await frame.locator("input").getAttribute("max"));
      await expect(section.locator("time")).toHaveText(series.date);
      await section.locator("summary").evaluate(el=>el.click());
      await expect(section.locator("details li")).toHaveText(copy.steps.map((step,j)=>
        "0:"+String(j*7).padStart(2,"0")+step+series.examples["ep"+i][j]));
    }
  }
});

test("C1 ep8 visibly renders both percentages and reset times", async t => {
  const {frames:{usage}} = JSON.parse(readFileSync("docs/auditoria/desktop4/capture.json"));
  assert.deepEqual(usage.readings.map(r=>r.label),["85%","Resets in 1h","28%","Resets in 1h"]);
  const page = await browser.newPage({baseURL,viewport:{width:1440,height:900},reducedMotion:"reduce"});
  t.after(() => page.close());
  await page.goto(episodes[8][1]+"?lang=es");
  await page.locator("input").evaluate(input => {
    input.value = 7;
    input.dispatchEvent(new Event("input"));
  });
  const image = page.locator("img");
  await image.evaluate(el=>el.decode());
  // Sample the browser's composited output, including any clipping or overlays.
  const pixels = await image.screenshot();
  const results = await page.evaluate(async ({png,readings}) => {
    const shot = new Image();
    shot.src = "data:image/png;base64,"+png;
    await shot.decode();
    const canvas = document.createElement("canvas");
    canvas.width = shot.width;
    canvas.height = shot.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(shot,0,0);
    const scale = Math.min(shot.width/320,shot.height/287);
    const width = 320*scale, height = 287*scale;
    return readings.map(({x,y,w,h}) => {
      const {data} = ctx.getImageData((shot.width-width)/2+x*width,(shot.height-height)/2+y*height,w*width,h*height);
      let light=0,dark=0;
      for(let i=0;i<data.length;i+=4) {
        const luminance = (data[i]+data[i+1]+data[i+2])/3;
        if(luminance>95) light++;
        if(luminance<45) dark++;
      }
      return {ink:4*light/data.length,background:4*dark/data.length};
    });
  },{png:pixels.toString("base64"),readings:usage.readings});
  results.forEach(({ink,background},i)=>{
    assert.ok(ink>0.04 && background>0.4,usage.readings[i].label+" "+JSON.stringify({ink,background}));
  });
});
