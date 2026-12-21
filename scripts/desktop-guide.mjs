import { readFile, readdir } from 'node:fs/promises';
import { posix, resolve } from 'node:path';
import routes from './guide-routes.json' with { type: 'json' };
import copy from './guide-copy.json' with { type: 'json' };

// Desktop groups building and mission topics differently. Keep published web
// URLs stable. A #N mapping also publishes the Nth h2 as a focused article.
const destinations = new Map(Object.entries(routes).map(([to, from]) => [from, to]));

// Give focused articles a navigable next step from the same source.
const relatedSections = {
  'missions/2-from-intent-to-spec.md#4': [5, 6],
  'missions/2-from-intent-to-spec.md#6': [2, 5],
  'missions/6-organize-missions.md#2': [5, 6],
  'missions/6-organize-missions.md#5': [2, 6],
  'missions/6-organize-missions.md#6': [2, 5],
  'integrations/2-plugins.md#3': [1],
};

function adapt(source, article, target, language) {
  const [file, section] = source.split('#');
  const words = copy[language];
  let body = article.replace(/, Gemini(?:,| or| o| ou| oder) Kimi|、Gemini(?:、| 或 )Kimi/g, '');
  if (/gemini|kimi/i.test(body)) throw new Error(`Review provider examples in ${language}/${file}`);
  if (file === 'integrations/1-ai-providers.md') {
    body = body.replace(/^3\. .+$/m, `3. ${words.mission}\n\n${words.agents}`)
      .replace(/^- .*64k.*$/m, `- ${words.context}`);
  }
  if (file === 'missions/6-organize-missions.md') {
    body = body.replace(/^(## .*\{#sub-agents\}.*\n\n[^\n]+)/m, `$1\n\n${words.agents}`);
  }
  if (file === 'integrations/4-mobile-companion.md') {
    body = body.replace(/^(.*specrails\.dev\/companion-app.*\n)- .+$/m, `$1- ${words.demo}`)
      .replace(/^.*specrails\.dev(?!\/companion-app).*$/m, words.signal)
      .replace(/^(.*\(5-mcp-server\.md\).*\n\n).+$/m, `$1${words.cost}`);
  }
  if (section) {
    const sections = body.split(/^## /m);
    const excerpt = sections[Number(section)];
    if (!excerpt) throw new Error(`Missing guide section ${source}`);
    const title = body.split('\n')[0].replace(/^# | \{#.*\}$/g, '');
    const related = relatedSections[source].map(index => {
      if (!sections[index]) throw new Error(`Missing related section ${file}#${index}`);
      return '## ' + sections[index].trim();
    });
    body = `# ${excerpt.trim()}\n\n${related.join('\n\n')}\n\n[${title}](${posix.basename(file)})\n`;
  }
  return body.replace(/\]\((?![a-z]+:)([^)#\s]+\.md)(?=[)#])/gi, (_, link) => {
    const key = posix.join(posix.dirname(file), link);
    return '](' + posix.relative(posix.dirname(target), destinations.get(key) ?? key);
  });
}

export async function desktopArticles(root, language, categories) {
  const folder = resolve(root, language);
  const articles = new Map();
  const current = (await readdir(folder)).includes('building');
  for (const category of current ? categories.filter(c => !['pipeline', 'agents'].includes(c)).concat('building') : categories) {
    for (const file of await readdir(resolve(folder, category))) {
      const key = `${category}/${file}`;
      articles.set(key, await readFile(resolve(folder, key), 'utf8'));
    }
  }
  if (!current) return articles;
  const pages = new Map();
  for (const source of new Set([...articles.keys(), ...destinations.keys()])) {
    const target = destinations.get(source) ?? source;
    const article = articles.get(source.split('#')[0]);
    if (!article || pages.has(target)) throw new Error(`Review Desktop guide mapping for ${source}`);
    pages.set(target, adapt(source, article, target, language));
  }
  return pages;
}
