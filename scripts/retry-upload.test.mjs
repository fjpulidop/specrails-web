import assert from "node:assert/strict";
import test from "node:test";
import { retryUpload, wasCut } from "./retry-upload.mjs";

const UPLOAD = "Upload";
const cut = "##[error]Error: Timeout (control socket)";

/** GitHub, with one failed job, and what the run says each time it is asked for. */
function github({ step = UPLOAD, log = cut, runs = [{ run_attempt: 1, status: "completed" }], refuse = false } = {}) {
  const asked = [];
  const request = async (path, options = {}) => {
    asked.push(`${options.method ?? "GET"} ${path}`);
    if (options.method === "POST" && refuse) throw new Error("GitHub answered 403");
    if (path.endsWith("/logs")) return new Response(log);
    if (path.includes("/jobs")) return Response.json({ jobs: [{ id: 1, name: "tests", conclusion: "success", steps: [] }, { id: 7, name: "deploy", conclusion: "failure", steps: [{ name: "Set up", conclusion: "success" }, { name: step, conclusion: "failure" }] }] });
    return Response.json(runs.length > 1 ? runs.shift() : runs[0]);
  };
  return { asked, go: () => retryUpload({ request, run: "/actions/runs/5", attempt: 1, steps: [UPLOAD], wait: async () => undefined }) };
}
const reran = ({ asked }) => asked.includes("POST /actions/runs/5/rerun-failed-jobs");

test("runs the upload again when the host did not answer or cut it", async () => {
  for (const log of [cut, "Error: Client is closed because read ECONNRESET (data socket)", "curl: (28) Connection timed out after 60001 milliseconds"]) {
    const hub = github({ log });
    assert.match(await hub.go(), /^Running again/);
    assert.ok(reran(hub), log);
  }
});

test("leaves for a person what would fail again", async () => {
  for (const one of [{ log: "curl: (6) Could not resolve host: ftp" }, { log: "Error: 530 Login incorrect" }, { step: "Smoke test", log: cut }]) {
    const hub = github(one);
    assert.match(await hub.go(), /^Left for a person/);
    assert.ok(!reran(hub), JSON.stringify(one));
  }
  assert.equal(wasCut([], [UPLOAD]), false);
  assert.equal(wasCut([{ step: UPLOAD, log: cut }, { step: "Tests", log: "" }], [UPLOAD]), false);
});

test("does not fail when someone ran it again first", async () => {
  const before = github({ runs: [{ run_attempt: 2, status: "in_progress" }] });
  assert.equal(await before.go(), "Someone has already run it again.");
  assert.ok(!reran(before));
  const meanwhile = github({ refuse: true, runs: [{ run_attempt: 1, status: "completed" }, { run_attempt: 2, status: "queued" }] });
  assert.equal(await meanwhile.go(), "Someone has already run it again.");
});

test("fails when GitHub refuses for another reason", async () => {
  await assert.rejects(github({ refuse: true }).go(), /403/);
});
