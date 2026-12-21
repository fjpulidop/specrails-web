import { execFileSync } from "node:child_process";
import { readFileSync, renameSync } from "node:fs";

// Six seconds on the opening page, seven per action and two closing cards.
for (const id of process.argv.slice(2)) {
  const base = "public/videos/ep" + id;
  const duration = 18 + 7 * JSON.parse(readFileSync(base + ".json")).length;
  const out = base + "-mix.mp4";
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    base + ".mp4",
    "-i",
    "public/videos/specrails-ep" + id + "-music.m4a",
    "-vf",
    "tpad=start_mode=clone:start_duration=6:stop_mode=clone:stop_duration=12",
    "-af",
    "afade=t=out:st=" + (duration - 3) + ":d=3",
    "-t",
    String(duration),
    "-c:v",
    "libx264",
    "-crf",
    "13",
    "-pix_fmt",
    "yuv420p",
    "-g",
    "16",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    out,
  ]);
  renameSync(out, base + ".mp4");
}
