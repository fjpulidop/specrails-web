import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { prepareDemo } from "./prepare-demo.mjs";

const [desktop, companion, ...only] = process.argv.slice(2);
// Each group starts with a fresh demo. A leading + sets up the shot off camera.
const episodes = [
  [["Board", "Filters", [331, 196], [566, 574]]],
  [
    ["Add project", [510, 500]],
    ["Add project", [760, 500]],
  ],
  [
    ["Mission", [640, 535]],
    ["+Mission", [740, 534]],
    ["+Mission", [1177, 450]],
  ],
  [
    [
      [1149, 162],
      [1064, 197],
    ],
    [
      [1149, 162],
      [1260, 317],
    ],
  ],
  [["Settings", [215, 444], [216, 473]]],
  [["Plugins", "Global", "Project", "All"]],
  [["Menu", "acme", [200, 843], [308, 78]]],
  [["+Menu", "+acme", [200, 843], [155, 740], [362, 87]]],
  [
    ["Redesign", [120, 367]],
    ["Redesign", [260, 210]],
  ],
  [["All-projects", [868, 100], [917, 93]]],
];
const browser = await chromium.launch();
async function record(id) {
  const phone = id >= 6 && id <= 8;
  const viewport = phone
    ? { width: 402, height: 874 }
    : { width: 1280, height: 800 };
  const dir = mkdtempSync("node_modules/learn-");
  const points = [];
  let index = 0;
  try {
    for (const group of episodes[id]) {
      const page = await browser.newPage({
        viewport,
        locale: "en-US",
        colorScheme: "dark",
      });
      page.setDefaultTimeout(30000);
      try {
        await prepareDemo(
          page,
          path.resolve(phone ? companion : desktop),
          phone,
          "dark",
        );
        for (const step of group) {
          const setup = typeof step === "string" && step.startsWith("+");
          const name = setup ? step.slice(1) : step;
          let point = name;
          if (!Array.isArray(name)) {
            const item = (
              [
                "Settings",
                "Filters",
                "Menu",
                "acme",
                "Redesign",
                "All-projects",
                "Add project",
              ].includes(name)
                ? page.getByRole("button", { name })
                : page.getByText(name, { exact: true })
            ).first();
            await item.waitFor();
            const box = await item.boundingBox();
            point = [
              Math.round(box.x + box.width / 2),
              Math.round(box.y + box.height / 2),
            ];
          }
          const click = () => page.mouse.click(...point);
          if (setup) {
            await click();
            await page.waitForTimeout(800);
            continue;
          }
          points.push(point);
          // Sample the real transition and hold the final frame for reading.
          const start = performance.now();
          for (let frame = 0; frame < 32; frame++) {
            await page.waitForTimeout(
              Math.max(0, start + frame * 125 - performance.now()),
            );
            if (frame === 8) await click();
            await page.screenshot({
              path: path.join(dir, String(index++).padStart(4, "0") + ".png"),
            });
          }
          console.log(
            id,
            step,
            point,
            (await page.locator("body").innerText()).slice(-100),
          );
          index += 24;
        }
      } finally {
        await page.close();
      }
    }
    const list = points.flatMap((_, i) =>
      Array.from(
        { length: 56 },
        (_, j) =>
          "file '" +
          String(i * 56 + Math.min(j, 31)).padStart(4, "0") +
          ".png'",
      ),
    );
    writeFileSync(dir + "/frames.txt", list.join("\n"));
    execFileSync("ffmpeg", [
      "-loglevel",
      "error",
      "-y",
      "-r",
      "8",
      "-f",
      "concat",
      "-i",
      dir + "/frames.txt",
      "-c:v",
      "libx264",
      "-crf",
      "13",
      "-pix_fmt",
      "yuv420p",
      "-g",
      "16",
      "-movflags",
      "+faststart",
      "public/videos/ep" + id + ".mp4",
    ]);
    writeFileSync(
      "public/videos/ep" + id + ".json",
      JSON.stringify(points) + "\n",
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
try {
  const ids = only.length ? only.map(Number) : episodes.map((_, i) => i);
  while (ids.length)
    await Promise.all(
      ids.splice(0, 2).map(async (id) => {
        try {
          await record(id);
        } catch (e) {
          console.error(id, e);
          process.exitCode = 1;
        }
      }),
    );
} finally {
  await browser.close();
}
