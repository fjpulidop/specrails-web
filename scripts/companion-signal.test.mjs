import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

// The old address of the pairing mailbox, run by PHP's own server. Skipped where PHP is not installed.
// What the mailbox does is tested where it lives, in the Companion repository.
const hasPhp = spawnSync("php", ["-v"]).status === 0;

/** A site with this repository's file and, at Companion's place, the one given. */
async function ask(companion) {
  const site = mkdtempSync(path.join(tmpdir(), "signal-site-"));
  const port = 5900 + Math.floor(Math.random() * 500);
  cpSync("public/companion-signal.php", path.join(site, "companion-signal.php"));
  if (companion) {
    mkdirSync(path.join(site, "companion-app"));
    writeFileSync(path.join(site, "companion-app", "signal.php"), companion);
  }
  const server = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", site], { stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) {
      try {
        const response = await fetch(`http://127.0.0.1:${port}/companion-signal.php?room=device-0001&slot=offer`);
        return { status: response.status, mailbox: response.headers.get("x-mailbox"), origin: response.headers.get("access-control-allow-origin"), text: await response.text() };
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
    throw new Error("php server did not start");
  } finally {
    server.kill();
    rmSync(site, { recursive: true, force: true });
  }
}

test("this address runs Companion's mailbox, whatever that file declares", { skip: !hasPhp }, async () => {
  // Names as in the real file: declaring one of them here too made every request an error 500.
  const companion = `<?php
const SIGNAL_TTL = 60;
const SIGNAL_MAX_BYTES = 200000;
const PAIR_MISS_LIMIT = 40;
const PAIR_MISS_WINDOW = 300;
function signal_fail(int $code, string $msg): void { http_response_code($code); exit; }
header('X-Mailbox: ' . SIGNAL_TTL . $_GET['room'] . $_GET['slot']);
http_response_code(204);`;
  assert.deepEqual(await ask(companion), { status: 204, mailbox: "60device-0001offer", origin: null, text: "" });
});

test("it declares nothing of its own, so it can never clash with that file", () => {
  const { stdout, status } = spawnSync("grep", ["-nE", "^[[:space:]]*(function|const|class|define)", "public/companion-signal.php"], { encoding: "utf8" });
  assert.equal(status, 1, stdout);
});

test("without Companion on the host it says so, in a way a page can read", { skip: !hasPhp }, async () => {
  const { status, origin, text } = await ask();
  assert.equal(status, 503);
  assert.equal(origin, "*");
  assert.deepEqual(JSON.parse(text), { error: "mailbox not published" });
});
