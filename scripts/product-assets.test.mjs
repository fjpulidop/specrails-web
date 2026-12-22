import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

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
  it("has every still screen of Companion in every language of the site", () => {
    const source = readFileSync(resolve("src/lib/companion-screens.ts"), "utf8");
    const names = [...source.matchAll(/_SCREENS = \[(.*?)\]/g)].flatMap(([, list]) => JSON.parse(`[${list}]`));
    assert.equal(names.length, 7);
    const languages = JSON.parse(readFileSync(resolve("src/lib/i18n.tsx"), "utf8").match(/LANGUAGE_IDS = (\[.*?\])/)[1]);
    for (const language of languages) {
      for (const name of ["home", "home-light", ...names]) {
        const picture = read(`companion/${language}/${name}.webp`);
        assert.equal(picture.subarray(8, 12).toString(), "WEBP", `${language}/${name}`);
        assert.ok(picture.length > 5_000, `${language}/${name} is empty`);
      }
    }
  });
});
