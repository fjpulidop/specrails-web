#!/usr/bin/env node
/*
 * Runs a failed upload again when the host did not answer or cut the connection, which it does to GitHub's
 * machines now and then. It looks at why each job failed, not only at which: a wrong password, a wrong
 * address or a failed test would fail again, and is left for a person.
 *
 *   GITHUB_TOKEN=… GITHUB_REPOSITORY=owner/name RUN_ID=… RUN_ATTEMPT=… node scripts/retry-upload.mjs "<step>" …
 *
 * The steps named are the ones that talk to the host.
 */
import { pathToFileURL } from "node:url";

const CUT = /Timeout \((control|data) socket\)|\b(ECONNRESET|ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|EPIPE)\b|curl: \((7|28|35|52|55|56)\)/;

/** Whether every failed job failed in one of `steps`, and because of the network. */
export function wasCut(failed, steps) {
  return failed.length > 0 && failed.every(({ step, log }) => steps.includes(step) && CUT.test(log));
}

export async function retryUpload({ request, run, attempt, steps, wait }) {
  const { jobs } = await (await request(`${run}/attempts/${attempt}/jobs?per_page=100`)).json();
  const failed = await Promise.all(
    jobs
      .filter((job) => job.conclusion === "failure")
      .map(async (job) => ({
        name: job.name,
        step: job.steps.find((one) => one.conclusion === "failure")?.name,
        log: await (await request(`/actions/jobs/${job.id}/logs`)).text(),
      })),
  );
  const what = failed.map(({ name, step }) => `${name}: ${step}`).join("; ") || "nothing";
  if (!wasCut(failed, steps)) return `Left for a person. Failed: ${what}`;
  await wait();
  const started = async () => {
    const now = await (await request(run)).json();
    return now.run_attempt > attempt || now.status !== "completed";
  };
  if (await started()) return "Someone has already run it again.";
  try {
    await request(`${run}/rerun-failed-jobs`, { method: "POST" });
  } catch (error) {
    // Someone was a moment faster.
    if (await started()) return "Someone has already run it again.";
    throw error;
  }
  return `Running again after a cut connection. Failed: ${what}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, RUN_ID, RUN_ATTEMPT } = process.env;
  const request = async (path, options = {}) => {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
      ...options,
      headers: { accept: "application/vnd.github+json", authorization: `Bearer ${GITHUB_TOKEN}` },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${options.method ?? "GET"} ${path}`);
    return response;
  };
  const wait = () => new Promise((resolve) => setTimeout(resolve, 45_000));
  console.log(await retryUpload({ request, run: `/actions/runs/${RUN_ID}`, attempt: Number(RUN_ATTEMPT), steps: process.argv.slice(2), wait }));
}
