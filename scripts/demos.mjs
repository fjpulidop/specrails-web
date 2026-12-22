#!/usr/bin/env node
/*
 * The demos and the films of this site are the real apps. Each release of Specrails Desktop and of
 * Companion carries its demo build, and every build of the site takes the latest one.
 *
 *   node scripts/demos.mjs              puts the latest demos in public/ (before every build)
 *   node scripts/demos.mjs --require    the same, and fails when one cannot be had (what is published)
 *
 * A demo built by hand and copied into its folder is left alone, to work on an app and the site at once;
 * delete the folder to go back to the released one.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RECEIPT = "release.json";
const VERSION = /^v(\d+)\.(\d+)\.(\d+)$/;

export const DEMOS = {
  desktop: { repository: "fjpulidop/specrails-desktop", asset: "specrails-desktop-web-demo.tar.gz", folder: "desktop-demo", page: "demo.html" },
  companion: { repository: "fjpulidop/specrails-companion", asset: "specrails-companion-web-demo.tar.gz", folder: "companion-demo", page: "index.html" },
};

export const addressOf = (demo, version) => `https://github.com/${demo.repository}/releases/download/${version}/${demo.asset}`;
export const releasesOf = (demo) => `https://api.github.com/repos/${demo.repository}/releases?per_page=30`;

async function download(url, fetcher, headers) {
  let failure;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetcher(url, { headers, signal: AbortSignal.timeout(60_000) });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      failure = new Error(`${url} answered ${response.status}`);
      if (response.status === 404) break;
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

/** The highest version whose demo is there to download: a release gets its files some time after it is made. */
export async function latestVersion(demo, { fetcher = fetch, token = process.env.GITHUB_TOKEN } = {}) {
  const headers = { accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) };
  const releases = JSON.parse((await download(releasesOf(demo), fetcher, headers)).toString("utf8"));
  const parts = (version) => VERSION.exec(version).slice(1).map(Number);
  const versions = releases
    .filter(({ draft, prerelease, tag_name: tag }) => !draft && !prerelease && VERSION.test(tag))
    .filter(({ assets }) => [demo.asset, `${demo.asset}.sha256`].every((name) => assets.some((asset) => asset.name === name)))
    .map(({ tag_name: tag }) => tag)
    .sort((a, b) => {
      const [left, right] = [parts(a), parts(b)];
      return right[0] - left[0] || right[1] - left[1] || right[2] - left[2];
    });
  if (!versions.length) throw new Error(`no release of ${demo.repository} carries ${demo.asset}`);
  return versions[0];
}

/** Puts one demo in its folder; says what it did. */
export async function putDemo(name, demo, { root = ROOT, require = false, fetcher = fetch, token } = {}) {
  const folder = join(root, "public", demo.folder);
  const receipt = join(folder, RECEIPT);
  const there = existsSync(join(folder, demo.page));
  if (there && !existsSync(receipt) && !require) return `${name}: the build put by hand in public/${demo.folder}`;
  let version;
  let bytes;
  try {
    version = await latestVersion(demo, { fetcher, token });
    if (there && existsSync(receipt) && JSON.parse(readFileSync(receipt, "utf8")).version === version) return `${name}: ${version}, already there`;
    const url = addressOf(demo, version);
    const [file, published] = await Promise.all([download(url, fetcher), download(`${url}.sha256`, fetcher)]);
    if (published.toString("utf8").trim().split(/\s+/)[0] !== createHash("sha256").update(file).digest("hex")) throw new Error(`${name} ${version} does not match its published checksum`);
    bytes = file;
  } catch (error) {
    if (require) throw error;
    return `${name}: ${there ? "the one that was there stays" : "its demo will not open"} (${error.message})`;
  }

  mkdirSync(join(root, "public"), { recursive: true });
  // Unpacked beside its place and then moved: a failure half way leaves the one that was there.
  const work = mkdtempSync(join(root, "public", `.${demo.folder}-`));
  try {
    const archive = join(work, demo.asset);
    const files = join(work, "files");
    writeFileSync(archive, bytes);
    mkdirSync(files);
    execFileSync("tar", ["-xzf", archive, "-C", files]);
    if (!existsSync(join(files, demo.page))) throw new Error(`${name} ${version} has no ${demo.page}`);
    writeFileSync(join(files, RECEIPT), `${JSON.stringify({ version })}\n`);
    rmSync(folder, { recursive: true, force: true });
    renameSync(files, folder);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  return `${name}: ${version}`;
}

async function main(args) {
  const require = args.includes("--require") || process.env.REQUIRE_DEMOS === "true";
  for (const line of await Promise.all(Object.entries(DEMOS).map(([name, demo]) => putDemo(name, demo, { require })))) console.log(line);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`✗ ${error.message}`);
    process.exit(1);
  });
}
