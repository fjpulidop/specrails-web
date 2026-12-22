import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

// The signaling mailbox, run by PHP's own server. Skipped where PHP is not installed.
const hasPhp = spawnSync("php", ["-v"]).status === 0;
const port = 5900 + Math.floor(Math.random() * 90);
const base = `http://127.0.0.1:${port}/companion-signal.php`;
let server;
let temp;

async function mailbox(room, slot, body) {
  const response = await fetch(`${base}?room=${room}&slot=${slot}`, body === undefined ? {} : { method: "POST", body });
  return { status: response.status, text: await response.text(), retryAfter: response.headers.get("retry-after") };
}

test.before(async () => {
  if (!hasPhp) return;
  temp = mkdtempSync(path.join(tmpdir(), "signal-"));
  server = spawn("php", ["-d", `sys_temp_dir=${temp}`, "-S", `127.0.0.1:${port}`, "-t", "public"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { await fetch(base); return; } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  throw new Error("php server did not start");
});

test.after(() => {
  server?.kill();
  if (temp) rmSync(temp, { recursive: true, force: true });
});

test("hands a blob over once, per room and slot", { skip: !hasPhp }, async () => {
  assert.equal((await mailbox("device-0001", "offer", "OFFER")).status, 204);
  assert.deepEqual(await mailbox("device-0001", "answer"), { status: 204, text: "", retryAfter: null });
  assert.equal((await mailbox("device-0001", "offer")).text, "OFFER");
  assert.equal((await mailbox("device-0001", "offer")).status, 204);
  assert.equal((await mailbox("bad", "offer")).status, 400);
  assert.equal((await mailbox("device-0001", "other")).status, 400);
});

test("a pairing code's offer is taken by whoever knows its room; guessing rooms is cut off", { skip: !hasPhp }, async () => {
  // The phone that typed the right code gets Desktop's offer at once.
  await mailbox("pair-RightRoomRightRoomRightRoom00", "offer", "DESKTOP_OFFER");
  assert.equal((await mailbox("pair-RightRoomRightRoomRightRoom00", "offer")).text, "DESKTOP_OFFER");

  // Asking about rooms with no offer is allowed 40 times in five minutes…
  for (let i = 0; i < 40; i++) {
    assert.equal((await mailbox(`pair-guess${String(i).padStart(4, "0")}guessguessguess`, "offer")).status, 204, `guess ${i}`);
  }
  // …then refused, even for a room that does hold an offer.
  await mailbox("pair-RightRoomRightRoomRightRoom00", "offer", "DESKTOP_OFFER");
  const refused = await mailbox("pair-RightRoomRightRoomRightRoom00", "offer");
  assert.equal(refused.status, 429);
  assert.ok(Number(refused.retryAfter) > 0 && Number(refused.retryAfter) <= 300);
  assert.equal((await mailbox("pair-guess9999guessguessguess", "offer")).status, 429);

  // Nothing else is limited: Desktop waiting for the answer, leaving its offer,
  // and every paired device's reconnect.
  for (let i = 0; i < 60; i++) assert.equal((await mailbox("pair-RightRoomRightRoomRightRoom00", "answer")).status, 204);
  assert.equal((await mailbox("pair-RightRoomRightRoomRightRoom00", "offer", "AGAIN")).status, 204);
  assert.equal((await mailbox("device-0001", "offer")).status, 204);
  assert.equal((await mailbox("device-0001", "req", "1")).status, 204);
  assert.equal((await mailbox("device-0001", "req")).text, "1");
});

test("once Companion has published its mailbox, this address runs that file", { skip: !hasPhp }, async () => {
  // A site with both files, as the host has after a Companion release.
  const site = mkdtempSync(path.join(tmpdir(), "signal-site-"));
  const sitePort = port + 100;
  cpSync("public/companion-signal.php", path.join(site, "companion-signal.php"));
  mkdirSync(path.join(site, "companion-app"));
  writeFileSync(path.join(site, "companion-app", "signal.php"), "<?php header('X-Mailbox: companion'); http_response_code(204);");
  const moved = spawn("php", ["-S", `127.0.0.1:${sitePort}`, "-t", site], { stdio: "ignore" });
  try {
    let response;
    for (let i = 0; i < 50 && !response; i++) {
      try { response = await fetch(`http://127.0.0.1:${sitePort}/companion-signal.php?room=device-0001&slot=offer`); } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
    }
    assert.equal(response.headers.get("x-mailbox"), "companion");
    // Nothing of the old copy ran after it (its CORS headers are its first lines).
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  } finally {
    moved.kill();
    rmSync(site, { recursive: true, force: true });
  }
});
