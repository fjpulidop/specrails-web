/*
 * Takes the still pictures of Companion the site shows (`public/companion-pictures/<language>`)
 * from its demo build, paired with the Desktop one, in every language:
 *
 *   npm run dev                                    # in another terminal, with both demos in public/
 *   node scripts/companion-screens.mjs [address] [language …]
 *
 * Each picture is where a walk of `companion-walks.json` ends. Afterwards, bump
 * the version in `src/lib/companion-screens.ts`.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const root = new URL("../", import.meta.url);
const [address = "http://localhost:8080", ...asked] = process.argv.slice(2);
const languages = asked.length ? asked : ["en", "es", "fr", "de", "pt", "it", "zh", "ja"];
const walks = JSON.parse(await readFile(new URL("src/components/demos/companion-walks.json", root), "utf8"));
const pictures = { merge: walks.moments[0], question: walks.moments[1], chain: walks.moments[2], stopped: walks.moments[3], board: walks.more[0], analytics: walks.more[2], search: walks.more[1] };
/** What is typed in the search, which every language finds something for. */
const LOOKED_FOR = { en: "invoice", es: "factura", fr: "facture", de: "Rechnung", pt: "fatura", it: "fattura", zh: "发票", ja: "請求" };
const WIDTH = 603;

const browser = await chromium.launch();

/** A picture of an element, as a WebP of `WIDTH` points. The browser has the encoder. */
async function picture(page, element, folder, name) {
  const png = (await element.screenshot()).toString("base64");
  const webp = await page.evaluate(async ([data, width]) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((width * image.naturalHeight) / image.naturalWidth);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.86).split(",")[1];
  }, [png, WIDTH]);
  await writeFile(new URL(`${name}.webp`, folder), Buffer.from(webp, "base64"));
}

async function open(language, path, options) {
  const page = await browser.newPage({ deviceScaleFactor: 2, colorScheme: "dark", ...options });
  await page.addInitScript((value) => localStorage.setItem("specrails-web:language", value), language);
  await page.goto(address + path);
  return page;
}

/** What a phone shows until the app is asked for: its first screen, in the theme of the page. */
async function takeHome(language, folder) {
  for (const colorScheme of ["dark", "light"]) {
    const page = await open(language, "/", { viewport: { width: 442, height: 900 }, isMobile: true, hasTouch: true, colorScheme });
    await page.locator("#companion button").first().tap();
    await page.locator("#companion [role=status]").first().waitFor({ state: "detached", timeout: 60_000 });
    await page.waitForTimeout(3500);
    await picture(page, page.locator("#companion [data-companion-theme]"), folder, colorScheme === "light" ? "home-light" : "home");
    await page.close();
  }
}

async function take(language) {
  const folder = new URL(`public/companion-pictures/${language}/`, root);
  await mkdir(folder, { recursive: true });
  await Promise.all([takeHome(language, folder), takeWalks(language, folder)]);
  console.log(`✓ ${language}`);
}

async function takeWalks(language, folder) {
  const page = await open(language, "/#demo-companion", { viewport: { width: 1440, height: 1100 } });
  const app = page.locator('#demo-panel iframe[title^="Specrails Companion"]');
  await app.waitFor();
  const phone = page.locator("#demo-panel [data-companion-theme] > div");
  await page.locator("#demo-panel [role=status]").first().waitFor({ state: "detached", timeout: 60_000 });
  await page.waitForTimeout(3000);
  const inside = await (await app.elementHandle()).contentFrame();

  const press = async (target) => {
    let place = null;
    for (let tries = 0; !place && tries < 40; tries += 1) {
      place = await inside.evaluate((wanted) => {
        const rect = window.specrailsDemo.find(wanted);
        if (!rect) window.specrailsDemo.reveal(wanted);
        return rect && { x: rect.x, y: rect.y, w: rect.w, h: rect.h, width: window.innerWidth };
      }, target);
      if (!place) await page.waitForTimeout(150);
    }
    if (!place) throw new Error(`${language}: ${JSON.stringify(target)} is not on the screen`);
    const box = await app.boundingBox();
    const scale = box.width / place.width;
    await page.mouse.click(box.x + (place.x + place.w / 2) * scale, box.y + (place.y + place.h / 2) * scale);
    await page.waitForTimeout(700);
  };

  for (const [name, steps] of Object.entries(pictures)) {
    await inside.evaluate(() => window.specrailsDemo.start());
    await page.waitForTimeout(500);
    for (const step of steps) await press(step);
    if (name === "search") await page.keyboard.type(LOOKED_FOR[language]);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(1500);
    await picture(page, phone, folder, name);
  }
  await page.close();
}

// A few at a time: each one is two whole apps.
const queue = [...languages];
let failed = false;
await Promise.all(Array.from({ length: Math.min(3, queue.length) }, async () => {
  for (let language = queue.shift(); language; language = queue.shift()) {
    await take(language).catch((error) => {
      failed = true;
      console.error(`✗ ${language}: ${error.message}`);
    });
  }
}));
await browser.close();
if (failed) process.exit(1);
