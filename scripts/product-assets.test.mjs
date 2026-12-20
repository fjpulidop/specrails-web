import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
const RECORDINGS = ["specrails-mission-control-real", "specrails-board-real", "specrails-loop-builder-real"].map(file => ({ file }));

const read = (file) => readFileSync(resolve("public", file));
describe("Published product assets", () => {
  it("declares video MIME types for the production Apache/LiteSpeed host", () => {
    const config = read(".htaccess").toString();
    const mimeBlock = config.match(/<IfModule mod_mime\.c>([\s\S]*?)<\/IfModule>/)?.[1];
    assert.ok(mimeBlock, "production needs mod_mime configuration");
    assert.match(mimeBlock, /^\s*AddType\s+video\/mp4\s+\.mp4\s*$/m);
    assert.match(mimeBlock, /^\s*AddType\s+video\/webm\s+\.webm\s*$/m);
  });
  it("leaves the Companion app, published by its own repository, alone", () => {
    assert.equal(existsSync(resolve("public/companion-app")), false, "specrails-companion publishes /companion-app/; do not commit a copy");
    const workflow = readFileSync(resolve(".github/workflows/release.yml"), "utf8");
    const code = workflow.replace(/^\s*#.*$/gm, "");
    assert.doesNotMatch(code, /dangerous-clean-slate/, "a clean slate deletes excluded folders too");
    const deploys = code.split(/uses: SamKirkland\/FTP-Deploy-Action@/).slice(1).map((step) => step.split(/\n {6}- /)[0]);
    assert.ok(deploys.length > 0);
    for (const step of deploys) {
      const exclude = step.match(/exclude: \|\n((?: {12}.*\n)+)/)?.[1].split("\n").map((line) => line.trim());
      for (const pattern of ["**/.git*", "**/.git*/**", "**/node_modules/**", "companion-app/**"]) {
        assert.ok(exclude?.includes(pattern), `every FTP deploy must exclude ${pattern}`);
      }
    }
  });
  it("preserves both archived formats and a labelled poster for each retired recording", () => {
    const manifest = JSON.parse(readFileSync("docs/auditoria/1.23/product/recordings.json").toString());
    assert.equal(manifest.sampleData, true);
    assert.equal(manifest.theme, "specrails");
    assert.match(manifest.desktopCommit, /^[a-f0-9]{40}$/);
    for (const clip of RECORDINGS) {
      assert.ok(manifest.recordings.find((item) => item.file === clip.file));
      assert.ok(read(`product/${clip.file}.png`).length > 10_000);
      for (const extension of ["mp4", "webm"]) {
        const name = `product/${clip.file}.${extension}`;
        assert.ok(readFileSync("docs/auditoria/1.23/" + name).length > 10_000);
        assert.equal(existsSync("public/" + name), false);
      }
    }
  });
});
