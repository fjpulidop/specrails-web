# Website verification and release

CI and Release share the same reusable workflow at the current commit. The
existing `test` and `secret-scan` jobs retain their identities. Node 22.22.3 and
npm lockfile caching keep the toolchain stable. Verification checks types,
generator behavior, full coverage, production and development dependencies, workflow syntax,
secrets and the production build (including generated guide freshness).

Release waits for all checks before release-please or FTP. The build job uploads
`verified-site-<commit>` only when called by Release; the deploy job downloads
that immutable artifact from its own workflow run. Hidden files such as
`.htaccess` are included. Deployment never installs dependencies or rebuilds. Both release and deployment
refuse to proceed if main has advanced beyond the verified commit.
Coverage and build artifacts expire after seven days.

| Trigger | Release metadata | Deployment |
| --- | --- | --- |
| Push to main | release-please after verification | Only if it creates a release |
| Manual main, force_deploy=true | Skipped | Verified main artifact |
| Manual main, force_deploy=false | release-please after verification | Only if it creates a release |
| Manual non-main | Skipped | Skipped |

`full_upload` is honored only on manual deployments: it uploads every file again
when the server no longer matches the deploy's state file, and deletes nothing.
`/companion-app/` is not part of this site's build: specrails-companion publishes
it, and the deploy excludes that folder. Release execution is
serialized and does not cancel an in-progress FTP transfer. Write permissions
belong only to release-please; validation and deployment have read-only repository
permissions. FTP credentials remain scoped to deployment steps. Standalone CI
cancels obsolete runs, while release validation has a separate concurrency key.

No release or deployment was triggered to validate these changes. Local checks
and actionlint validate the reviewable implementation; the first authorized
production run must still verify the live static documentation URLs described in
README.md. The workflow definition follows GitHub's [reusable workflow contract](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows).

The development toolchain uses Vite 7.3.6 and Vitest/coverage-v8 4.1.11. This
keeps the existing Vite plugin peer contracts while resolving the published
[Vitest mocker advisory](https://github.com/advisories/GHSA-82fw-gwwq-j7x9).
Vitest 4's source mapping exposes branches omitted by the older report; the
80% thresholds remain unchanged. Behavioral regressions cover invalid release
metadata, shared-request cancellation, platform fallback, video visibility,
autoplay rejection and reduced-motion behavior. No coverage exclusions were added.

## When the upload fails

The host sometimes does not answer GitHub's machines (`Timeout (control socket)`). Nothing is published then, and the *Deploy retry* workflow uploads again from another machine, up to three times. Any other failure, a wrong password included, is left for a person. If someone runs it again first, it steps aside.

The upload ends by checking the published site: the front page, the pages by their address, the Companion app, and the pairing mailbox (`/companion-signal.php`), which installed builds call to pair and reconnect.
