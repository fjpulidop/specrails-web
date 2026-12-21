import { execFileSync } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { build } from "vite";

const read = (file) => readFileSync(file, "utf8");
const series = JSON.parse(read("public/videos/episodes.json"));
const episodes = series.en;
const originalCounts = [14, 9, 9, 13, 11, 10, 15, 12, 15, 16];
test("audit covers the previous cut and each replacement at playback time", () => {
  const doc = read("docs/learn-audit.md");
  for (const hash of [
    "3d84adf75536d2051b031a6fb7ec6d44f16bde3d",
    "431fd50f4a42720534ecb7f0607e956a1f6230e3",
  ])
    assert.ok(doc.includes(hash));
  // Pin the reviewed association, including what was advertised at that time.
  const original = JSON.parse(read("scripts/learn-original.json"));
  const oldRows = doc.split("\n").filter((l) => l.endsWith("desactualizada |"));
  assert.deepEqual(
    oldRows,
    original.shots.map(([id, time, caption, product, key, action]) => {
      assert.notEqual(action, caption);
      const location = (
        product === "C" ? original.companion : original.desktop
      )[key];
      assert.ok(location);
      return `| ${id} | ${time} | ${action} | ${product} | \`${location}\` | desactualizada |`;
    }),
  );
  for (const [id, { cues }] of series.es.entries()) {
    const rows = doc.split("\n").filter((l) => l.startsWith("| " + id + " |"));
    assert.equal(
      rows.filter((r) => r.endsWith("desactualizada |")).length,
      originalCounts[id],
    );
    assert.equal(rows.length, originalCounts[id] + cues.length);
    for (const line of rows)
      assert.match(
        line,
        /\| \d:\d\d(\.\d)?–\d:\d\d(\.\d)? \| .+ \| [CD] \| `.+\.(tsx|dart|ts)` \| (desactualizada|vigente) \|$/,
      );
    cues.forEach((text, i) =>
      assert.ok(
        rows.some(
          (l) =>
            l.includes("0:" + String(6 + 7 * i).padStart(2, "0") + "–") &&
            l.includes(text) &&
            l.endsWith(" vigente |"),
        ),
      ),
    );
  }
});
test("recorded picture and music have the published duration and device aspect ratio", () => {
  for (const [id, entry] of episodes.entries()) {
    const { streams } = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,width,height,duration",
        "-of",
        "json",
        "public/videos/ep" + id + ".mp4",
      ]),
    );
    const video = streams.find((s) => s.codec_type === "video");
    assert.deepEqual(
      [video.width, video.height],
      id >= 6 && id <= 8 ? [402, 874] : [1280, 800],
    );
    for (const type of ["audio", "video"])
      assert.equal(
        Number(streams.find((s) => s.codec_type === type).duration),
        18 + 7 * entry.cues.length,
      );
  }
});
test("each recording has one caption per action in every language", () => {
  assert.equal(episodes.length, 10);
  assert.deepEqual(
    Object.keys(series).sort(),
    "de en es fr it ja pt zh".split(" "),
  );
  for (const localized of Object.values(series)) {
    assert.equal(localized.length, episodes.length);
    localized.forEach(({ title, summary, cues }, id) => {
      const points = JSON.parse(read("public/videos/ep" + id + ".json"));
      assert.equal(cues.length, points.length);
      for (const line of [title, summary, ...cues]) assert.ok(line.trim());
    });
  }
});

test("Learn plays, pauses, expands and ends each film on desktop and mobile", async () => {
  const dir = path.resolve(".cache/learn-" + process.pid);
  await build({ logLevel: "error", build: { outDir: dir } });
  const browser = await chromium.launch();
  try {
    for (const width of [1440, 390]) {
      const mobile = width === 390;
      const p = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 1000 },
        isMobile: mobile,
        hasTouch: mobile,
        locale: "en-US",
      });
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (error) => {
        errors.push(error);
        console.error(error);
      });
      await p.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname !== "localhost") return route.abort();
        const file = path.join(
          dir,
          url.pathname === "/learn" ? "index.html" : url.pathname,
        );
        if (file.endsWith(".mp4")) {
          const body = readFileSync(file);
          const start = Number(
            route
              .request()
              .headers()
              .range?.match(/bytes=(\d+)/)?.[1] ?? 0,
          );
          return route.fulfill({
            status: 206,
            contentType: "video/mp4",
            headers: {
              "accept-ranges": "bytes",
              "content-range": `bytes ${start}-${body.length - 1}/${body.length}`,
            },
            body: body.subarray(start),
          });
        }
        return route.fulfill({ path: file }).catch(() => route.abort());
      });
      await p.addInitScript(() => {
        const original = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (
          text,
          x,
          y,
          ...rest
        ) {
          if (this.canvas.id === "cv") {
            if (this.font.includes("Kalam")) this.canvas.lastNote = text;
            if (this.font.includes("Newsreader") && x === 100) {
              const { top, height } = this.canvas.getBoundingClientRect();
              this.canvas.captionTop = Math.min(
                this.canvas.captionTop ?? Infinity,
                top + (height * (y - 20)) / 1080,
              );
            }
          }
          return original.call(this, text, x, y, ...rest);
        };
      });
      await p.goto("http://localhost/learn");
      if (mobile)
        await p.evaluate(() => {
          HTMLElement.prototype.requestFullscreen = undefined;
          HTMLElement.prototype.webkitRequestFullscreen = undefined;
        });
      for (const [id, entry] of episodes.entries()) {
        await p
          .getByRole("button", {
            name: "Play episode: " + entry.title,
            exact: true,
          })
          .click();
        // The episode cards scroll the page smoothly back to the player.
        // Wait for that motion to finish before sending native touch events.
        await p.waitForFunction(() => {
          const y = document
            .querySelector("iframe")
            ?.getBoundingClientRect().top;
          if (y === undefined || y < 0 || y > innerHeight / 2) return false;
          window.stillFrames =
            window.lastPlayerY === y ? window.stillFrames + 1 : 0;
          window.lastPlayerY = y;
          return window.stillFrames >= 4;
        });
        const frame = p.frameLocator("iframe");
        const video = frame.locator("video");
        const control = frame.locator("#pause");
        await control.waitFor();
        await frame
          .getByRole("button", { name: "Pause", exact: true })
          .waitFor();
        const canvas = frame.locator("canvas");
        assert.deepEqual(
          await canvas.evaluate((c) =>
            Array.from(c.getContext("2d").getImageData(458, 300, 1, 1).data),
          ),
          [38, 36, 34, 255],
        );
        await video.evaluate((v) => {
          v.currentTime = 9;
        });
        await frame
          .getByRole("button", { name: "Pause", exact: true })
          .waitFor();
        const click = (locator) => (mobile ? locator.tap() : locator.click());
        await click(control);
        const paused = await video.evaluate((v) => [
          v.paused,
          v.currentTime,
          v.duration,
        ]);
        assert.equal(paused[0], true);
        assert.equal(paused[2], 18 + 7 * entry.cues.length);
        assert.ok(paused[1] >= 9);
        const inline = await canvas.evaluate((c) => {
          const button = document
            .querySelector("#pause")
            .getBoundingClientRect();
          return { bottom: button.bottom, top: c.captionTop, note: c.lastNote };
        });
        assert.ok(Number.isFinite(inline.top) && inline.bottom < inline.top);
        assert.ok(inline.note);
        // Measure the actual outer button, including its backdrop, in the
        // same coordinate space as each recorded click, before expanding.
        const bounds = await canvas.boundingBox();
        const close = await p
          .getByRole("button", { name: "Close player" })
          .boundingBox();
        const playPause = await control.boundingBox();
        const clicks = JSON.parse(read(`public/videos/ep${id}.json`));
        const phone = id >= 6 && id <= 8;
        const scale = phone ? 843.6 / 961 : 1345.2 / 1280;
        for (const button of [close, playPause]) {
          assert.ok(
            button.x + button.width <= bounds.x + (bounds.width * 458) / 1920,
          );
          for (const [x, y] of clicks) {
            const cx =
              bounds.x +
              (bounds.width * (1162.6 + (x - (phone ? 201 : 640)) * scale)) /
                1920;
            const cy =
              bounds.y +
              (bounds.height * (539.8 + (y - (phone ? 421.5 : 400)) * scale)) /
                1080;
            assert.ok(
              cx > button.x + button.width + 6 ||
                cx < button.x - 6 ||
                cy > button.y + button.height + 6 ||
                cy < button.y - 6,
              `EP${id} covered click ${x},${y}`,
            );
          }
        }
        assert.ok(close.y + close.height <= playPause.y);
        const seek = (seconds) =>
          video.evaluate(
            (v, t) =>
              new Promise((resolve) => {
                v.addEventListener("seeked", () => resolve(), { once: true });
                v.currentTime = t;
              }),
            seconds,
          );
        const markerPixels = () =>
          canvas.evaluate((c) => {
            const pixels = c
              .getContext("2d")
              .getImageData(490, 118, 1345, 843).data;
            let count = 0;
            for (let k = 0; k < pixels.length; k += 4)
              if (
                pixels[k] === 229 &&
                pixels[k + 1] === 143 &&
                pixels[k + 2] === 101
              )
                count++;
            return count;
          });
        await seek(6.2);
        const early = await markerPixels();
        await seek(6.91);
        assert.ok(
          (await markerPixels()) > early + 80,
          "the hand-drawn marker grows around the control",
        );
        await seek(paused[1]);
        if (id >= 6 && id <= 8) {
          const chrome = await canvas.evaluate((c) => {
            const ctx = c.getContext("2d");
            return [
              [1163, 952],
              [1284, 145],
              [980, 490],
              [1500, 490],
            ].map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[0]);
          });
          assert.ok(
            chrome[0] > 180 && chrome[1] > 200,
            "home indicator and battery",
          );
          assert.equal(chrome[2], 11, "Companion bezel");
          assert.equal(chrome[3], 19, "outside the frame");
        } else {
          assert.ok(
            await canvas.evaluate(
              (c) =>
                c.getContext("2d").getImageData(475, 600, 1, 1).data[0] < 19,
            ),
            "Desktop shadow",
          );
        }
        await p
          .getByRole("button", { name: "Full screen", exact: true })
          .click();
        await p.waitForFunction(
          () => document.querySelector("iframe").clientWidth >= innerWidth - 3,
        );
        const box = await canvas.boundingBox();
        assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.01);
        assert.deepEqual(
          await canvas.evaluate((c) => {
            const ctx = c.getContext("2d");
            return [
              c.width,
              c.height,
              ...ctx.getImageData(20, 100, 1, 1).data,
              ...ctx.getImageData(458, 300, 1, 1).data,
            ];
          }),
          // The original Desktop shadow darkens the divider. The narrow phone does not reach it.
          [
            1920,
            1080,
            19,
            18,
            17,
            255,
            ...(id >= 6 && id <= 8 ? [38, 36, 34] : [35, 33, 31]),
            255,
          ],
        );
        assert.equal(await video.evaluate((v) => v.currentTime), paused[1]);
        await click(control);
        await video.evaluate(
          (v) =>
            new Promise((resolve) => {
              const check = () => {
                if (v.currentTime > 9.2 && !v.paused) resolve();
                else requestAnimationFrame(check);
              };
              check();
            }),
        );
        if (mobile)
          await p.getByRole("button", { name: "Close player" }).click();
        else await p.evaluate(() => document.exitFullscreen());
        await video.evaluate((v) => {
          v.currentTime = v.duration - 0.15;
        });
        await p.getByRole("button", { name: "Replay", exact: true }).waitFor();
        assert.deepEqual(errors, []);
      }
      await p.close();
    }
  } finally {
    await browser.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

// Read the recorded pixels, independently of the caption and pointer metadata.
test("captions describe visible controls and states in all 37 shots", () => {
  // Reviewed translations and the matching UI text stay together. This fixture
  // is independent of the public copy and is never read by the player.
  const text = JSON.parse(read("scripts/learn-shots.json"));
  assert.equal(text.length, episodes.length);
  for (const [id, patterns] of text.entries()) {
    assert.equal(episodes[id].cues.length, patterns.length);
    for (const [i, shot] of patterns.entries()) {
      const expected = new RegExp(shot.visible);
      const published = Object.fromEntries(
        Object.entries(series).map(([lang, localized]) => [
          lang,
          localized[id].cues[i],
        ]),
      );
      assert.deepEqual(
        published,
        shot.captions,
        "EP" + id + " caption for " + shot.visible,
      );
      const png = execFileSync(
        "ffmpeg",
        [
          "-loglevel",
          "error",
          "-ss",
          String(11 + i * 7),
          "-i",
          `public/videos/ep${id}.mp4`,
          "-frames:v",
          "1",
          "-vf",
          "scale=iw*2:ih*2,negate",
          "-f",
          "image2pipe",
          "-vcodec",
          "png",
          "-",
        ],
        { maxBuffer: 8000000 },
      );
      const screen = execFileSync(
        "tesseract",
        ["stdin", "stdout", "--psm", id === 1 && i % 2 === 0 ? "6" : "11"],
        { input: png },
      )
        .toString()
        .replace(/\s+/g, " ");
      assert.match(
        screen,
        expected,
        `EP${id}, ${i}: ${episodes[id].cues[i]} — ${screen}`,
      );
      if (id === 9 && i > 0) {
        const days = screen.match(/Last (\d+) days/)[1];
        for (const caption of Object.values(published))
          assert.ok(caption.includes(days + "d"));
      }
      if (id === 5 && i === 1) assert.doesNotMatch(screen, /Jira/);
      if (id === 5 && i === 2) assert.doesNotMatch(screen, /Headroom/);
    }
  }
});
