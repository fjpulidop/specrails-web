/// <reference types="node" />
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getDocs, getDocBySlug, loadDocContent, resolveDocHref, searchDocs } from "@/lib/docs-registry";
import { guideRedirects } from "@/lib/docs-redirects";
import { LANGUAGE_IDS } from "@/lib/i18n";
import { DEMO_COPY } from "@/lib/demo-copy";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { DOWNLOAD_COPY } from "@/lib/download-copy";
import { COMPANION_COPY } from "@/lib/companion-copy";

const read = (file: string) => readFileSync(file, "utf8");
const { desktop } = JSON.parse(read("docs/auditoria/referencia.json"));
const adapted = JSON.parse(read("docs/auditoria/adaptaciones.json"));
const permissions = {
  en: "Missions and decisions on the phone require access to every project",
  es: "Las misiones y las decisiones desde el móvil requieren acceso a todos los proyectos",
  fr: "Les missions et les décisions sur mobile exigent l’accès à tous les projets",
  de: "Missionen und Entscheidungen am Handy erfordern Zugriff auf alle Projekte",
  it: "Le missioni e le decisioni da telefono richiedono accesso a tutti i progetti",
  pt: "As missões e as decisões no telemóvel exigem acesso a todos os projetos",
  zh: "手机上的任务和决策都需要访问所有项目",
  ja: "スマートフォンでのミッションと判断には全プロジェクトへのアクセスが必要です",
};
const save = {
  en: "Save as Spec", es: "Guardar como Spec", de: "Als Spec speichern",
  fr: "Enregistrer comme Spec", pt: "Guardar como Spec", it: "Salva come Spec",
  ja: "Specとして保存", zh: "保存为 Spec",
};

const articleEn = (slug: string) => read("src/content/guide/en/" + getDocBySlug(slug)!.key);

describe("Published guide", () => {
  for (const language of LANGUAGE_IDS) {
    const docs = getDocs(language);
    const article = (slug: string) => read("src/content/guide/" + language + "/" + getDocBySlug(slug, language)!.key);
    it(`covers the publication audit in ${language}`, () => {
      const copy = PRODUCT_COPY[language];
      const demo = DEMO_COPY[language];
      expect(demo.tabs.intent.body).toContain(save[language]);
      expect(MOBILE_COPY[language].lead).toContain(demo.tryIt);
      expect(COMPANION_COPY[language].caption).toContain(demo.tryIt);
      for (const scene of Object.values(demo.tabs)) {
        expect(scene.hint).toContain("Desktop 4");
        expect(scene.body).toMatch(/^Desktop 4 · /);
      }
      expect(copy.steps[1].body).toContain(save[language]);
      expect(copy.steps[3].body).toContain("PR");
      expect(JSON.stringify(copy)).not.toMatch(/loop builder|\bloops?\b/i);
      for (const name of ["Claude", "Codex", "Gemini", "Kimi", "OpenAI", "Git", "Desktop"]) {
        expect(DOWNLOAD_COPY[language].included).toContain(name);
        expect(article("getting-started")).toContain(name);
      }
      expect(copy.companionBody).toContain("1.0.1+5");
      expect(COMPANION_COPY[language].caption).toContain("PWA");
      expect(COMPANION_COPY[language].screensNote).toContain("2026");
      expect(article("integrations-webhooks")).toContain("X-Specrails-Signature");
      expect(article("integrations-plugins")).toContain("Tapflow");
      expect(article("building-agent-safety-policy")).toContain("--force-with-lease");
    });

    it(`preserves the release instructions and bounds mobile actions in ${language}`, async () => {
      expect(docs.map(doc => language + "/" + doc.key).sort())
        .toEqual(Object.keys(desktop).filter(key => key.startsWith(language + "/")).sort());
      for (const doc of docs) {
        expect(doc.isFallback).toBe(false);
        const body = await loadDocContent(doc);
        const path = language + "/" + doc.key;
        // The adapted release also pins complete wording, including permission
        // negations and the order of the pairing steps, in each language.
        if (adapted[path]) expect(createHash("sha256").update(body.trim()).digest("hex"), path).toBe(adapted[path]);
        if (doc.slug === "getting-started") {
          expect(body).toContain("{#core-is-built-into-desktop}");
          const engine = body.split("\n").find(line => line.includes("Specrails Core 7"))!;
          expect(engine).toMatch(/Claude Code.*Codex.*Gemini.*Kimi.*OpenAI.*(Git.*Desktop|Desktop.*Git)/);
          expect(DOWNLOAD_COPY[language].included).toContain(engine);
        } else if (doc.slug === "getting-started-installing-and-first-run") {
          expect(body).toMatch(/Node.js 20.19\+.*Git.*CLI.*OpenAI/s);
          expect(body).toContain("npm install -g specrails-desktop");
        } else if (["missions-first-mission", "missions-browser-and-capture"].includes(doc.slug)) {
          expect(body).toContain(article("integrations-ai-providers").split("\n")[33].slice(2));
        } else if (doc.slug === "integrations-mobile-companion") {
          for (const term of ["1.0.1+5", "4.0.0", language === "zh" ? "两个二维码" : "QR", "MCP", "60", "90", "Tailscale", "https://specrails.dev/companion-app/"])
            expect(body, path).toContain(term);
          expect(body).toContain(permissions[language]);
          expect(body).toContain(PRODUCT_COPY[language].companionBody);
          expect(body).toContain(article("integrations-ai-providers").split("\n")[33].slice(2));
          expect(body).not.toContain(save[language]);
          expect(body).not.toContain("#merging");
        } else {
          const [original, warning] = body.split("\n\n> [Companion](../integrations/4-mobile-companion.md) · ");
          if (["building-live-or-alone", "getting-started-the-inbox", "getting-started-glossary"].includes(doc.slug))
            expect(warning).toContain(PRODUCT_COPY[language].companionBody);
          expect(createHash("sha256").update(original.trim()).digest("hex"), path).toBe(desktop[path]);
        }
      }
      const intent = article("missions-from-intent-to-spec");
      expect(intent.indexOf(save[language])).toBeGreaterThan(0);
      expect(intent.indexOf(save[language])).toBeLessThan(intent.indexOf("1-live-or-alone.md"));
      expect(article("integrations-ai-providers")).toMatch(/64\s*k/i);
    });

    it(`resolves translated search, links and fragments in ${language}`, () => {
      for (const [query, slug] of [[save[language], "missions-from-intent-to-spec"], ["Kimi", "integrations-ai-providers"],
        ["OpenAI", "integrations-ai-providers"], ["Webhooks", "integrations-webhooks"], ["Tapflow", "integrations-plugins"]]) {
        expect(searchDocs(query, language).map(doc => doc.slug), query).toContain(slug);
      }
      for (const doc of docs) {
        for (const [, href] of article(doc.slug).matchAll(/\]\(([^)]+\.md(?:#[^)]+)?)\)/g)) {
          const [url, fragment] = resolveDocHref(href, doc).split("#");
          if (href.startsWith("https://")) {
            expect(url).toBe("https://specrails.dev/for-agents/mcp.md");
            continue;
          }
          expect(url).toMatch(/^\/docs\//);
          const target = url.slice(6);
          expect(getDocBySlug(target, language), href).toBeDefined();
          if (fragment) expect(article(target), href).toContain("{#" + fragment + "}");
        }
      }
    });
  }

  it("maps every audit finding to the published correction or documented exception", () => {
    const report = read("docs/auditoria/actualizacion.md");
    const fixes = {
      F1: ["missions-from-intent-to-spec", "building-live-or-alone"],
      F2: ["building-verification-review-and-delivery", "missions-organize-missions", "building-agent-safety-policy"],
      F3: ["building-rules-and-limits", "building-chains", "building-checkouts-and-ports"],
      F4: ["getting-started-adding-your-first-project", "getting-started-the-inbox", "getting-started-glossary"],
      F5: ["getting-started", "integrations-ai-providers", "missions-steering-and-receipts"],
      F6: ["insights-spend-and-limits", "building-verification-review-and-delivery", "settings-telemetry-and-diagnostics"],
      F7: ["integrations-mobile-companion"],
      F8: ["integrations-mcp-server"],
      F9: ["integrations-webhooks", "integrations-plugins"],
    };
    expect(Object.keys(adapted)).toHaveLength(5 * LANGUAGE_IDS.length);
    for (const [finding, slugs] of Object.entries(fixes)) {
      const row = report.split("\n").find(line => line.startsWith("| " + finding + " |"))!;
      for (const slug of slugs) {
        expect(row).toContain("/docs/" + slug);
        for (const lang of LANGUAGE_IDS) {
          const doc = getDocBySlug(slug, lang)!;
          expect(doc.contentLanguage).toBe(lang);
          const key = lang + "/" + doc.key;
          expect(adapted[key] ?? desktop[key]).toMatch(/^[a-f0-9]{64}$/);
        }
      }
    }
    expect(report).toMatch(/F7 .*PWA 1.0.1\+5.*ausentes.*escritorio.*solo lectura/);
    expect(report).toMatch(/F9 .*Agent Chat.*no se confirmó/);
    expect(articleEn("missions-from-intent-to-spec")).toMatch(/Accept the criteria.*open questions.*Save as Spec.*Build it live.*Launch on a rail/s);
    expect(articleEn("building-live-or-alone")).toMatch(/amends a criterion.*opens the pull request.*supervisor/s);
    expect(articleEn("building-verification-review-and-delivery")).toMatch(/independent review.*Already failing before.*Passed on a second try.*no remote.*checks pass/s);
    expect(articleEn("building-chains")).toContain("one branch and end in one pull request");
    expect(articleEn("getting-started-adding-your-first-project")).toMatch(/empty Git repository.*opens a mission.*Context only/s);
    expect(articleEn("insights-spend-and-limits")).toMatch(/daily, weekly and monthly.*built alone wait.*Building live goes on/s);
    expect(articleEn("integrations-webhooks")).toMatch(/Spec delivered.*Optionally.*X-Specrails-Signature.*test ping/s);
  });

  it("keeps all 47 earlier routes and both older aliases reachable", () => {
    const paths = read("docs/auditoria/inventario.tsv").split("\n").filter(row => row.startsWith("guía\t/docs/"));
    const slugs = new Set(paths.map(row => row.split("\t")[1].slice(6)));
    expect(slugs.size).toBe(47);
    for (const slug of [...slugs, "missions-flow-mode", "pipeline-batch-implement-and-multi-feature"]) {
      expect(getDocBySlug(guideRedirects[slug] ?? slug), slug).toBeDefined();
    }
  });

  it("publishes the external Desktop catalog and read-only connection checks", () => {
    const md = read("public/for-agents/mcp.md");
    const html = read("public/for-agents/index.html");
    expect(md).toBe(read("src/content/for-agents/mcp.md"));
    const names = ["overview","inbox","wait","projects","specs","missions","insights","settings","providers","integrations","system"];
    expect([...md.matchAll(/^\| `specrails_(\w+)` \|/gm)].map(m => m[1])).toEqual(names);
    for (const name of names) expect(html).toContain("<code>specrails_" + name + "</code>");
    for (const term of ["tools/list", "specrails_overview(app)", "specrails_specs(record)", "specrails_wait(until"])
      for (const page of [html, md]) expect(page).toContain(term);
    for (const client of ["claude", "codex"]) expect(md).toContain("connect --client " + client);
    expect(md + html + read("public/llms.txt")).not.toMatch(/specrails_runs|loops_list/);
  });
});
