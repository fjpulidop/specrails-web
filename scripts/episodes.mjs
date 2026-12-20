// Generate standalone players for direct links as well as /learn embeds.
import { readFileSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { icons } from "../src/lib/episode-icons.js";

const { version, date, seconds, examples, frames: sequences, locales } = JSON.parse(readFileSync("src/lib/episodes.json"));
const capture = JSON.parse(readFileSync("docs/auditoria/desktop4/capture.json"));
const template = readFileSync("scripts/episode.html", "utf8");
for (const [episode, sequence] of icons.entries()) {
  const translations = Object.fromEntries(Object.entries(locales).map(([lang, { episodes, ...labels }]) =>
    [lang, { ...labels, ...episodes["ep" + episode] }]));
  const frames = {};
  const names = episode === 8 ? ["providers", "rings", "usage"] : episode === 5 ? ["board", "criteria"] : [];
  for (const name of names) {
    const frame = capture.frames[name];
    frames[name] = "data:image/webp;base64," + readFileSync(frame.file).toString("base64");
  }
  const html = template
    .replace("{{frames}}", JSON.stringify(frames))
    .replace("{{data}}", JSON.stringify({ episode, seconds, version, date, sequence: sequences["ep"+episode], examples: examples["ep"+episode], translations }).replaceAll("<", "\\u003c"))
    .replace("{{icons}}", sequence.map(icon => '<li>' + renderToStaticMarkup(createElement(icon)) + '</li>').join(""));
  const path = "public/videos/specrails-ep" + episode + ".html";
  if (process.argv.includes("--check")) {
    if (readFileSync(path, "utf8") !== html) throw new Error(path + " is stale. Run node scripts/episodes.mjs");
  } else writeFileSync(path, html);
}
