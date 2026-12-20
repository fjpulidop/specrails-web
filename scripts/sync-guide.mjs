import { webGuide } from './guide-web.mjs';
import { syncAgentDocs } from './sync-agent-docs.mjs';
import { mkdir, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { resolve, dirname, posix } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

export const GUIDE_REVISION = 'desktop-4';
export const GUIDE_LANGUAGES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'zh', 'ja'];
export const GUIDE_CATEGORIES = ['getting-started', 'missions', 'specs', 'building', 'insights', 'integrations', 'settings'];
const marker = `<!-- guide-revision: ${GUIDE_REVISION} -->`;
export function guideSlug(category, sourceSlug) {
  return category === 'getting-started' && sourceSlug === 'what-is-specrails' ? 'getting-started' : `${category}-${sourceSlug}`;
}
// The guide is written once, in Desktop's docs/guide; this site imports it (--desktop-source).
// A heading may carry a fixed anchor, `## Title {#anchor}`, which is not part of the title.
const headingText = text => text.replace(/\s*\{#[a-z0-9-]+\}\s*$/i, '').trim();
async function desktopGuide(desktopSource) {
  const root = resolve(desktopSource, 'docs/guide');
  const pages = new Map();
  for (const language of GUIDE_LANGUAGES) for (const category of GUIDE_CATEGORIES) {
    for (const file of await readdir(resolve(root, language, category))) {
      const key = `${language}/${category}/${file}`;
      pages.set(key, `${marker}\n\n${webGuide(key, await readFile(resolve(root, key), 'utf8'))}`);
    }
  }
  return pages;
}
export async function importGuide(projectRoot, desktopSource, check = false) {
  const guideRoot = resolve(projectRoot, 'src/content/guide');
  const pages = await desktopGuide(desktopSource);
  if (check) {
    for (const [key, content] of pages) {
      if (await readFile(resolve(guideRoot, key), 'utf8').catch(() => '') !== content) throw new Error(`Guide differs from Desktop: ${key}`);
    }
    return;
  }
  for (const language of GUIDE_LANGUAGES) await rm(resolve(guideRoot, language), { recursive: true, force: true });
  for (const [key, content] of pages) {
    await mkdir(dirname(resolve(guideRoot, key)), { recursive: true });
    await writeFile(resolve(guideRoot, key), content);
  }
}
function metadata(content) {
  const title = headingText(content.match(/^# (.+)$/m)?.[1] ?? '');
  const description = content.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(s => s.trim()).find(s => s && !s.startsWith('#'));
  if (!title || !description) throw new Error('Guide needs a title and opening description');
  return { title, description: description.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''), headings: [...content.matchAll(/^##+ (.+)$/gm)].map(m => headingText(m[1])) };
}
export async function buildGuideIndex(root) {
  const entries = [];
  const articles = [];
  for (const category of GUIDE_CATEGORIES) {
    const files = (await readdir(resolve(root, 'en', category))).filter(s => /^\d+-.+\.md$/.test(s)).sort((a,b) => a.localeCompare(b, 'en', {numeric:true}));
    for (const file of files) {
      const sourceSlug = file.replace(/^\d+-/, '').replace(/\.md$/, '');
      const entry = { key: `${category}/${file}`, slug: guideSlug(category, sourceSlug), sourceSlug, category, translations: {} };
      for (const language of GUIDE_LANGUAGES) {
        let content;
        try { content = await readFile(resolve(root, language, entry.key), 'utf8'); }
        catch (error) { if (error.code === 'ENOENT' && language !== 'en' && language !== 'es') continue; throw error; }
        if (!content.startsWith(marker)) {
          if (language === 'en' || language === 'es') throw new Error(`Stale required guide: ${language}/${entry.key}`);
          continue; // Stale translations never become the current product's instructions.
        }
        entry.translations[language] = metadata(content);
        // Index UI labels without shipping entire article bodies in the search bundle.
        const labels = [...content.matchAll(/\*\*([^*\n]+)\*\*/g)].map(match => match[1]);
        labels.push(...(content.match(/Claude Code|Codex|Gemini|Kimi|OpenAI|Tapflow|Webhooks|Companion/g) ?? []));
        if (labels.length) entry.translations[language].labels = [...new Set(labels)];
        articles.push({ key: `${language}/${entry.key}`, content });
      }
      entries.push(entry);
    }
  }
  const slugs = new Set(entries.map(e => e.slug));
  const files = new Set(entries.map(e => e.key));
  if (slugs.size !== entries.length) throw new Error('Duplicate documentation route');
  for (const {key, content} of articles) {
    for (const match of content.matchAll(/\]\((\/docs(?:\/[^)#?\s]*)?)[^)]*\)/g)) {
      if (match[1] !== '/docs' && !slugs.has(match[1].slice('/docs/'.length))) throw new Error(`Broken guide link in ${key}: ${match[1]}`);
    }
    // Links between pages name the file, so they also work on GitHub and inside Desktop.
    const [, category] = key.split('/');
    for (const match of content.matchAll(/\]\((?!#|\/|[a-z][a-z0-9+.-]*:)([^)#?\s]+)[^)]*\)/gi)) {
      if (!files.has(posix.join(category, match[1]))) throw new Error(`Broken guide link in ${key}: ${match[1]}`);
    }
  }
  return { revision: GUIDE_REVISION, entries };
}
export function buildSitemap(index) {
  const paths = ['/', '/download', '/companion', '/privacy', '/docs', ...index.entries.map(e => `/docs/${e.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>https://specrails.dev${path}</loc></url>`).join('\n')}\n</urlset>\n`;
}
export function buildArticleLoaders(index) {
  const loaders = index.entries.flatMap(entry => Object.keys(entry.translations).map(language => {
    const key = `${language}/${entry.key}`;
    return `  ${JSON.stringify(key)}: () => import(${JSON.stringify(`../content/guide/${key}?raw`)}).then(module => module.default),`;
  }));
  return `// Generated by scripts/sync-guide.mjs; only current translations are shipped.\nexport const articleLoaders: Record<string, () => Promise<string>> = {\n${loaders.join('\n')}\n};\n`;
}
export async function syncGuide(projectRoot, check = false, desktopSource) {
  if (desktopSource) await importGuide(projectRoot, desktopSource, check);
  const index = await buildGuideIndex(resolve(projectRoot, 'src/content/guide'));
  for (const [file, expected] of [
    ['src/lib/docs-generated.json', `${JSON.stringify(index, null, 2)}\n`],
    ['public/sitemap.xml', buildSitemap(index)],
    ['src/lib/docs-loaders.ts', buildArticleLoaders(index)],
  ]) {
    const path = resolve(projectRoot, file);
    if (check) {
      let actual = ''; try { actual = await readFile(path, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
      if (actual !== expected) throw new Error(`Outdated ${file}; run node scripts/sync-guide.mjs`);
    } else await writeFile(path, expected);
  }
  await syncAgentDocs(projectRoot, check, desktopSource);
  return index;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    const sourceArg = process.argv.indexOf('--desktop-source');
    if (sourceArg !== -1 && (!process.argv[sourceArg + 1] || process.argv[sourceArg + 1].startsWith('--'))) throw new Error('--desktop-source requires a Desktop checkout path');
    const desktopSource = sourceArg === -1 ? undefined : resolve(process.argv[sourceArg + 1]);
    const index = await syncGuide(root, process.argv.includes('--check'), desktopSource);
    console.log(`Guide ${process.argv.includes('--check') ? 'checked' : 'generated'}: ${index.entries.length} routes`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
