#!/usr/bin/env node
/*
 * The demos and the films of this site are the real apps. Each release of Specrails Desktop and of
 * Companion carries its demo build; demos.json says which release of each one the site shows.
 *
 *   node scripts/demos.mjs                          puts the pinned demos in public/ (before every build)
 *   node scripts/demos.mjs --require                the same, and fails when one is not pinned (what is published)
 *   node scripts/demos.mjs pin desktop v4.1.0       shows that release from now on
 *
 * A demo built by hand and copied into its folder is left alone while none is pinned, to work on both at once.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RECEIPT = "release.json";
const VERSION = /^v\d+\.\d+\.\d+$/;

export const addressOf = (demo, version = demo.version) => `https://github.com/${demo.repository}/releases/download/${version}/${demo.asset}`;
export const readPins = (root = ROOT) => JSON.parse(readFileSync(join(root, "demos.json"), "utf8"));

async function download(url, fetcher) {
  let failure;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetcher(url, { signal: AbortSignal.timeout(60_000) });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      failure = new Error(`${url} answered ${response.status}`);
      if (response.status === 404) break;
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

/** Puts one demo in its folder; says what it did. */
export async function putDemo(name, demo, { root = ROOT, require = false, fetcher = fetch } = {}) {
  const folder = join(root, "public", demo.folder);
  if (!demo.version) {
    if (require) throw new Error(`demos.json pins no release of ${name}: node scripts/demos.mjs pin ${name} vX.Y.Z`);
    return existsSync(join(folder, demo.page)) ? `${name}: the build already in public/${demo.folder}` : `${name}: none pinned, its demo will not open`;
  }
  if (!VERSION.test(demo.version) || !/^[0-9a-f]{64}$/.test(demo.sha256 ?? "")) throw new Error(`demos.json: ${name} needs a version like v1.2.3 and its sha256`);
  const receipt = join(folder, RECEIPT);
  if (existsSync(receipt) && JSON.parse(readFileSync(receipt, "utf8")).sha256 === demo.sha256) return `${name}: ${demo.version}, already there`;

  const bytes = await download(addressOf(demo), fetcher);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (sha256 !== demo.sha256) throw new Error(`${name} ${demo.version} is not the file that was pinned (sha256 ${sha256})`);
  mkdirSync(join(root, "public"), { recursive: true });
  // Unpacked beside its place and then moved: a failure half way leaves the one that was there.
  const work = mkdtempSync(join(root, "public", `.${demo.folder}-`));
  try {
    const archive = join(work, demo.asset);
    const files = join(work, "files");
    writeFileSync(archive, bytes);
    mkdirSync(files);
    execFileSync("tar", ["-xzf", archive, "-C", files]);
    if (!existsSync(join(files, demo.page))) throw new Error(`${name} ${demo.version} has no ${demo.page}`);
    writeFileSync(join(files, RECEIPT), `${JSON.stringify({ version: demo.version, sha256 })}\n`);
    rmSync(folder, { recursive: true, force: true });
    renameSync(files, folder);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  return `${name}: ${demo.version}`;
}

/** Shows another release from now on: its checksum is taken from the file and compared with the one published beside it. */
export async function pinDemo(name, version, { root = ROOT, fetcher = fetch } = {}) {
  const pins = readPins(root);
  const demo = pins[name];
  if (!demo) throw new Error(`Unknown app "${name}": ${Object.keys(pins).join(" or ")}`);
  if (!VERSION.test(version ?? "")) throw new Error("Say a version like v1.2.3");
  const url = addressOf(demo, version);
  const [bytes, published] = await Promise.all([download(url, fetcher), download(`${url}.sha256`, fetcher)]);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (published.toString("utf8").trim().split(/\s+/)[0] !== sha256) throw new Error(`${name} ${version} does not match its published checksum`);
  pins[name] = { ...demo, version, sha256 };
  writeFileSync(join(root, "demos.json"), `${JSON.stringify(pins, null, 2)}\n`);
  return `${name}: ${version} pinned`;
}

async function main([command, ...rest]) {
  if (command === "pin") return console.log(await pinDemo(rest[0], rest[1]));
  const require = command === "--require" || process.env.REQUIRE_DEMOS === "true";
  for (const line of await Promise.all(Object.entries(readPins()).map(([name, demo]) => putDemo(name, demo, { require })))) console.log(line);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`✗ ${error.message}`);
    process.exit(1);
  });
}
