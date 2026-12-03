import { describe, it, expect } from "vitest";
import { articleLoaders } from "@/lib/docs-loaders";
import index from "@/lib/docs-generated.json";

// Every shipped translation must load and be the current revision of its article.
describe("docs-loaders", () => {
  it("loads every current article with its title", async () => {
    const keys = Object.keys(articleLoaders);
    const expected = index.entries.flatMap((entry) => Object.keys(entry.translations).map((language) => `${language}/${entry.key}`));
    expect(keys.sort()).toEqual(expected.sort());
    for (const key of keys) {
      const content = await articleLoaders[key]();
      expect(content.startsWith(`<!-- guide-revision: ${index.revision} -->`), key).toBe(true);
      const [language, ...rest] = key.split("/");
      const entry = index.entries.find((candidate) => candidate.key === rest.join("/"))!;
      expect(content, key).toContain(`# ${(entry.translations as Record<string, { title: string }>)[language].title}`);
    }
  });
});
