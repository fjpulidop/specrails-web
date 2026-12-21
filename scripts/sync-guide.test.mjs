import { createHash } from 'node:crypto';
import reviewed from './guide-reviewed.json' with { type: 'json' };
import notes from './guide-copy.json' with { type: 'json' };
import routes from './guide-routes.json' with { type: 'json' };
import { desktopArticles } from './desktop-guide.mjs';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { buildGuideIndex, buildSitemap, buildArticleLoaders, syncGuide, GUIDE_CATEGORIES, GUIDE_LANGUAGES } from './sync-guide.mjs';
const current = '# Current guide\n\nCurrent product description.\n\n## Check the result\n\nRead the source.';
const marker = '<!-- guide-revision: mission-first-v1 -->\n\n';
async function fixture(t) {
 const root = await mkdtemp(resolve(tmpdir(),'specrails-guide-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 for (const category of GUIDE_CATEGORIES) for (const language of ['en','es']) {
  const dir=resolve(root,'src/content/guide',language,category); await mkdir(dir,{recursive:true});
  await writeFile(resolve(dir,'1-example.md'), marker+current);
 }
 await mkdir(resolve(root,'src/content/for-agents'),{recursive:true});
 for (const name of ['mcp.md']) await writeFile(resolve(root,'src/content/for-agents',name),current);
 await mkdir(resolve(root,'src/lib'),{recursive:true});await mkdir(resolve(root,'public'));
 return root;
}
test('generates only current translations and preserves a lightweight search index',async t=>{
 const root=await fixture(t);const dir=resolve(root,'src/content/guide/fr/getting-started');await mkdir(dir,{recursive:true});
 await writeFile(resolve(dir,'1-example.md'),'# Obsolete\n\nOld instructions');
 const index=await buildGuideIndex(resolve(root,'src/content/guide'));
 assert.equal(index.entries.length,8);assert.equal(index.entries[0].translations.fr,undefined);
 assert.doesNotMatch(buildArticleLoaders(index),/guide\/fr\//);
 assert.match(buildArticleLoaders(index), /guide\/en\/getting-started\/1-example.md\?raw/);
 assert.deepEqual(index.entries[0].translations.en.headings,['Check the result']);assert.equal('content' in index.entries[0],false);
 await writeFile(resolve(dir,'1-example.md'),marker+'# Guide actuel\n\nDescription actuelle.');
 assert.equal((await buildGuideIndex(resolve(root,'src/content/guide'))).entries[0].translations.fr.title,'Guide actuel');
});
test('rejects required stale translations and broken internal links',async t=>{
 const root=await fixture(t);const file=resolve(root,'src/content/guide/es/specs/1-example.md');
 await writeFile(file,current);await assert.rejects(buildGuideIndex(resolve(root,'src/content/guide')),/Stale required guide/);
 await writeFile(file,marker+current+'\n[missing](/docs/missing)');await assert.rejects(buildGuideIndex(resolve(root,'src/content/guide')),/Broken guide link/);
 await writeFile(file,marker+current+'\n[page](../missions/1-example.md#check) [web](https://specrails.dev) [here](#check)');await buildGuideIndex(resolve(root,'src/content/guide'));
 await writeFile(file,marker+current+'\n[missing](../missions/2-missing.md)');await assert.rejects(buildGuideIndex(resolve(root,'src/content/guide')),/Broken guide link/);
});
test('imports the guide from Desktop, its only source',async t=>{
 const root=await fixture(t);const desktop=await mkdtemp(resolve(tmpdir(),'specrails-desktop-'));t.after(()=>rm(desktop,{recursive:true,force:true}));
 for(const language of ['en','es','fr','de','pt','it','zh','ja']) for(const category of GUIDE_CATEGORIES){
  const dir=resolve(desktop,'docs/guide',language,category);await mkdir(dir,{recursive:true});
  await writeFile(resolve(dir,'1-page.md'),'# Title {#fixed}\n\nOpening.\n\n## Section {#part}\n');
 }
 await mkdir(resolve(desktop,'docs/agents'),{recursive:true});await writeFile(resolve(desktop,'docs/agents/mcp.md'),current);
 const index=await syncGuide(root,false,desktop);
 assert.deepEqual(index.entries[0].translations.ja,{title:'Title',description:'Opening.',headings:['Section']});
 await assert.rejects(readFile(resolve(root,'src/content/guide/en/specs/1-example.md')),{code:'ENOENT'});
 await syncGuide(root,true,desktop);
 await writeFile(resolve(desktop,'docs/guide/en/specs/1-page.md'),'# Changed\n\nOpening.');
 await assert.rejects(syncGuide(root,true,desktop),/Guide differs from Desktop: en\/specs\/1-page.md/);
});
test('check detects stale metadata and sitemap without rewriting either',async t=>{
 const root=await fixture(t);const index=await syncGuide(root);await syncGuide(root,true);
 const sitemap=buildSitemap(index);assert.match(sitemap,/<loc>https:\/\/specrails.dev\/companion<\/loc>/);assert.doesNotMatch(sitemap,/<loc>[^<]*\/(core|agents)<\/loc>/);
 const file=resolve(root,'public/sitemap.xml');await writeFile(file,'old');await assert.rejects(syncGuide(root,true),/Outdated public\/sitemap.xml/);assert.equal(await readFile(file,'utf8'),'old');
});
test('the committed guide and sitemap match all current article metadata',async()=>{
 const root=resolve(import.meta.dirname,'..');const index=await syncGuide(root,true);
 assert.equal(index.entries.length,47);
 assert.ok(index.entries.every(entry=>entry.translations.en&&entry.translations.es));
 for(const language of ['fr','de','pt','it','zh','ja']) assert.equal(index.entries.filter(entry=>entry.translations[language]).length,47);
});

test('publishes static agent runbooks without unrelated content and detects body drift', async t => {
 const root = await fixture(t);
 await writeFile(resolve(root, 'src/content/for-agents/private.md'), '# Do not publish');
 await syncGuide(root);
 const published = resolve(root, 'public/for-agents/mcp.md');
 assert.equal(await readFile(published, 'utf8'), current);
 await assert.rejects(readFile(resolve(root, 'public/for-agents/private.md')), { code: 'ENOENT' });
 const index = await readFile(resolve(root, 'public/llms.txt'), 'utf8');
 assert.match(index, /https:\/\/specrails.dev\/for-agents\/mcp.md/);
 assert.match(index, /Specrails Core \(the `specrails-core` package\) is the engine built into Desktop, not a standalone product/);
 assert.match(index, /Do not tell people to install `specrails-core` or run `npx specrails-core`/);
 const html = await readFile(resolve(root, 'public/for-agents/index.html'), 'utf8');
 assert.doesNotMatch(html, /<script/i);
 assert.match(html, /href="\/for-agents\/mcp.md"/);
 await writeFile(resolve(root, 'src/content/for-agents/mcp.md'), current + '\nNew instructions.');
 await assert.rejects(syncGuide(root, true), /Outdated public\/for-agents\/mcp.md/);
 assert.equal(await readFile(published, 'utf8'), current);
 await syncGuide(root);
 await syncGuide(root, true);
});

test('explicit Desktop import preserves unrelated files and check never imports', async t => {
 const root = await fixture(t);
 const desktop = await fixture(t);
 await mkdir(resolve(desktop, 'docs/agents'), { recursive: true });
 for (const name of ['mcp.md']) await writeFile(resolve(desktop, 'docs/agents', name), current + '\nDesktop source.');
 for (const language of ['en','es','fr','de','pt','it','zh','ja']) for (const category of GUIDE_CATEGORIES) {
  await mkdir(resolve(desktop, 'docs/guide', language, category), { recursive: true });
  await writeFile(resolve(desktop, 'docs/guide', language, category, '1-example.md'), current);
 }
 const untouched = resolve(root, 'src/content/for-agents/local.md');
 await writeFile(untouched, 'Keep this file');
 await assert.rejects(syncGuide(root, true, desktop));
 assert.equal(await readFile(resolve(root, 'src/content/for-agents/mcp.md'), 'utf8'), current);
 await syncGuide(root, false, desktop);
 await syncGuide(root, true, desktop);
 assert.equal(await readFile(resolve(root, 'public/for-agents/mcp.md'), 'utf8'), current + '\nDesktop source.');
 assert.equal(await readFile(untouched, 'utf8'), 'Keep this file');
});

const project = resolve(import.meta.dirname, '..');
const guide = resolve(project, 'src/content/guide');
const readPage = (lang, key) => readFile(resolve(guide, lang, key), 'utf8');

test('guide evidence traces each route and Companion journey to reviewed code', async () => {
  const evidence = await readFile(resolve(project, 'docs/guide-evidence.md'), 'utf8');
  assert.match(evidence, /Desktop · main `[a-f0-9]{40}`/);
  assert.match(evidence, /Companion · main `[a-f0-9]{40}`/);
  const rows = evidence.split('\n').filter(line => line.startsWith('| '));
  const { entries } = await buildGuideIndex(guide);
  for (const { key } of entries) {
    const row = rows.find(line => line.startsWith(`| ${key} | D | ${routes[key] ?? key} | `));
    assert.ok(row, key);
    assert.match(row, /`(?:server|client)\/.+\.tsx?`.* \| .+ \|$/);
  }
  const journeys = {
    'for-agents/mcp.md': ['client/src/features/settings/components/McpConnectCard.tsx', 'mcp-bridge/src/bridge.ts'],
    'for-agents/mcp.md · Conexión y diagnóstico': ['server/mcp/connect/connect.ts', 'server/mcp/connect/doctor.ts', 'server/mcp/connect/verify.ts'],
    'for-agents/mcp.md · Permisos, previsión y confirmaciones': ['server/mcp/v2/core/decision-state.ts', 'server/mcp/v2/core/forecast.ts', 'server/mcp/v2/core/confirm.ts'],
    'for-agents/mcp.md · Estado, espera y bandeja': ['server/mcp/v2/tools/overview.ts', 'server/mcp/v2/tools/wait.ts', 'server/mcp/v2/tools/inbox.ts'],
    'for-agents/mcp.md · Proyectos, Specs y misiones': ['server/mcp/v2/tools/projects.ts', 'server/mcp/v2/tools/specs.ts', 'server/mcp/v2/tools/spec-records.ts', 'server/mcp/v2/tools/missions.ts'],
    'for-agents/mcp.md · Analíticas, ajustes e integraciones': ['server/mcp/v2/tools/insights.ts', 'server/mcp/v2/tools/settings.ts', 'server/mcp/v2/tools/providers.ts', 'server/mcp/v2/tools/integrations.ts', 'server/mcp/v2/tools/system.ts'],
    'for-agents/mcp.md · Catálogo, instrucciones y guías': ['server/mcp/v2/core/registry.ts', 'server/mcp/v2/docs-reference.ts', 'server/mcp/v2/instructions.ts', 'server/mcp/v2/prompts.ts', 'server/mcp/v2/guide.ts'],
    'integrations/4-mobile-companion.md · Inicio y demo': ['lib/features/welcome/welcome_flow.dart', 'lib/data/demo_repository.dart', 'lib/data/demo_mcp_client.dart'],
    'integrations/4-mobile-companion.md · QR, código y reconexión': ['lib/features/pairing/pairing_screen.dart', 'lib/data/code_pairing_service.dart', 'lib/data/pairing_service.dart', 'lib/data/signaling_reconnect.dart', 'lib/data/reconnect_controller.dart'],
    'integrations/4-mobile-companion.md · Menú, búsqueda y navegación': ['lib/features/shell/companion_shell.dart', 'lib/features/home/home_screen.dart', 'lib/features/search/global_search.dart'],
    'integrations/4-mobile-companion.md · Misiones, adjuntos y uso': ['lib/features/missions/missions_screen.dart', 'lib/features/missions/mission_actions.dart', 'lib/features/missions/mission_attachments.dart', 'lib/features/missions/usage_pill.dart', 'lib/features/missions/model_picker.dart'],
    'integrations/4-mobile-companion.md · Intent, revisión y lanzamiento': ['lib/features/specs/spec_intent_editor.dart', 'lib/features/specs/spec_launch_sheet.dart', 'lib/features/specs/spec_panel.dart'],
    'integrations/4-mobile-companion.md · Tablero, cadenas y entrega': ['lib/features/board/specs_columns_board.dart', 'lib/features/specs/spec_rails_list.dart', 'lib/features/specs/spec_chain.dart', 'lib/features/specs/spec_merge.dart'],
    'integrations/4-mobile-companion.md · Avisos y bandeja': ['lib/features/inbox/inbox_screen.dart', 'lib/data/spec_notifications.dart', 'lib/data/outcome_notifications.dart'],
    'integrations/4-mobile-companion.md · Proyecto, código y papelera': ['lib/features/project/project_settings_screen.dart', 'lib/features/code/code_explorer_screen.dart', 'lib/features/project/project_trash_screen.dart'],
    'integrations/4-mobile-companion.md · Analíticas, tema y dispositivos': ['lib/features/analytics/analytics_tab.dart', 'lib/features/settings/settings_screen.dart'],
    'integrations/4-mobile-companion.md · Permisos y conexión': ['lib/data/mcp_client.dart', 'lib/data/connection_manager.dart', 'lib/data/webrtc_transport.dart'],
  };
  const mobile = rows.filter(row => row.includes(' | C | '));
  assert.equal(mobile.length, 10);
  for (const [journey, files] of Object.entries(journeys)) {
    const app = journey.startsWith('for-agents/') ? 'D' : 'C';
    const matches = rows.filter(row => row.startsWith(`| ${journey} | ${app} | `));
    assert.equal(matches.length, 1, journey);
    for (const file of files) assert.ok(matches[0].includes('`' + file + '`'), journey + ' / ' + file);
    assert.ok(matches[0].split('|')[5].trim(), journey);
  }
  const permissions = rows.find(row => row.startsWith('| integrations/4-mobile-companion.md | D'));
  assert.match(permissions, /decision-state\.ts.*tools\/missions\.ts/);
});

// Desktop mobile-pair-code.ts sets the lifetime to 3 minutes and consumes
// the code on use. Most translations express both limits without digits.
const pairingLimits = {
  en: 'valid for three minutes and only once',
  es: 'válido tres minutos y una sola vez',
  fr: 'valable trois minutes et une seule fois',
  de: 'drei Minuten und nur einmal gültig',
  pt: 'válido três minutos e uma só vez',
  it: 'valido tre minuti e una sola volta',
  zh: '有效期三分钟，且只能使用一次',
  ja: '3 分間、1 回だけ有効',
};

function checkPairing(lang, body) {
  const paragraph = body.split('\n\n').find(text => /8.*4/.test(text));
  assert.ok(paragraph?.includes(pairingLimits[lang]), lang + ': expected ' + pairingLimits[lang]);
}

test('guide translations reject an extended or reusable pairing code', async () => {
  const body = await readPage('es', 'integrations/4-mobile-companion.md');
  for (const change of ['válido treinta minutos y una sola vez', 'válido tres minutos y reutilizable']) {
    assert.throws(() => checkPairing('es', body.replace(pairingLimits.es, change)), /válido tres minutos/);
  }
});

test('guide distinguishes detection, task choices and pairing in all languages', async () => {
  for (const lang of GUIDE_LANGUAGES) {
    const providers = await readPage(lang, 'integrations/1-ai-providers.md');
    const agents = await readPage(lang, 'agents/1-meet-the-agents.md');
    const mobile = await readPage(lang, 'integrations/4-mobile-companion.md');
    const { agents: limits, mission, demo, signal } = notes[lang];
    assert.match(providers, /4096.*32768/);
    assert.doesNotMatch(providers, /64k/i);
    assert.ok(providers.includes(notes[lang].context), lang);
    assert.ok(mobile.includes(notes[lang].cost), lang);
    assert.match(limits, /Claude Code.*Codex.*Claude.*Codex/);
    assert.ok(providers.includes(mission) && providers.includes(limits) && agents.includes(limits), lang);
    assert.ok(mobile.includes(demo) && mobile.includes(signal), lang);
    checkPairing(lang, mobile);
    assert.match(mobile, /(?:QR|二维码)[\s\S]+8.*4/);
    if (lang === 'es') {
      assert.match(providers, /Cada tarea tiene sus propias opciones/);
      assert.match(mobile, /sin emparejar.*tus proyectos, empareja/);
    }
  }
});

test('guide translations preserve headings, links and published article structure', async () => {
  const { entries } = await buildGuideIndex(guide);
  const shape = body => ({
    paragraphs: body.trim().split(/\n\n/).length,
    steps: body.match(/^(?:- |\d+\. )/gm)?.length ?? 0,
    commands: [...body.matchAll(/`([^`\n]+)`/g)].map(m => m[1]).sort(),
    levels: [...body.matchAll(/^(#+) /gm)].map(m => m[1]),
    links: [...body.matchAll(/\]\(([^)]+\.md[^)]*)\)/g)].map(m => m[1]).sort(),
  });
  for (const { key } of entries) {
    const english = await readPage('en', key);
    const reference = shape(english);
    assert.ok(reference.levels.includes('##'), key);
    const numbers = text => text.match(/\d+/g) ?? [];
    for (const lang of GUIDE_LANGUAGES) {
      const body = await readPage(lang, key);
      assert.doesNotMatch(body, /gemini|kimi/i);
      // Japanese also uses digits for counts written as words in English.
      const values = numbers(body);
      for (const value of numbers(english)) {
        const index = values.indexOf(value);
        assert.ok(index >= 0, lang + '/' + key + ' missing ' + value);
        values.splice(index, 1);
      }
      if (lang !== 'ja') assert.deepEqual(values, [], lang + '/' + key);
      assert.deepEqual(shape(body), reference, lang + '/' + key);
      // A word-only change (e.g. removing a negation) leaves structure and
      // numbers intact. Keep this baseline independent of docs:sync.
      const digest = createHash('sha256').update(body.replaceAll('\r\n', '\n')).digest('hex');
      assert.equal(digest, reviewed[key][lang], 'Review translated conditions in ' + lang + '/' + key);
    }
  }
});

test('Desktop import keeps web routes, cross-section anchors and localized limits', async t => {
  const root = await fixture(t);
  const input = resolve(root, 'desktop/docs/guide');
  for (const category of ['getting-started','missions','building','specs','insights','settings','integrations']) {
    await mkdir(resolve(input, 'es', category), { recursive: true });
  }
  for (const source of new Set(Object.values(routes).map(value => value.split('#')[0]))) {
    await writeFile(resolve(input, 'es', source), '# Página\n\n' +
      Array.from({length: 6}, (_, i) => `## Tema ${i+1}\n\nTexto.\n`).join('\n'));
  }
  await writeFile(resolve(input, 'es/integrations/1-ai-providers.md'),
    '# Proveedores\n\n3. Elegir\n\n[Entrega](../building/3-verification-review-and-delivery.md#merging)');
  await writeFile(resolve(input, 'es/integrations/4-mobile-companion.md'),
    '# Companion\n\n- specrails.dev/companion-app\n- Demo\n\nBuzón en specrails.dev');
  const pages = await desktopArticles(input, 'es', GUIDE_CATEGORIES);
  assert.match(pages.get('specs/2-add-spec-quick-mode.md'), /^# Tema 6\n/);
  const providers = pages.get('integrations/1-ai-providers.md');
  assert.ok(providers.includes(notes.es.agents));
  assert.ok(providers.includes('../missions/3-review-and-delivery.md#merging'));
  const mobile = pages.get('integrations/4-mobile-companion.md');
  assert.ok(mobile.includes(notes.es.demo) && mobile.includes(notes.es.signal));
});

test('guide translations retain operational conditions across Desktop and Companion', async () => {
  // Check meaning-bearing clauses independently of the importer's own strings.
  const conditions = {
    en: ['Attachments do not work', 'Missions need access to every project', 'one branch and end in one pull request', 'needs macOS on Apple Silicon'],
    es: ['adjuntos no funcionan', 'misiones necesitan acceso a todos los proyectos', 'una rama y terminan en una sola pull request', 'Necesita macOS en Apple Silicon'],
    fr: ['pièces jointes ne fonctionnent pas', "missions ont besoin d'accéder à tous les projets", 'une seule branche et se terminent par une seule pull request', 'nécessite macOS sur Apple Silicon'],
    it: ['allegati non funzionano', 'missioni richiedono l’accesso a ogni progetto', 'un solo branch e finiscono in una sola pull request', 'Richiede macOS su Apple Silicon'],
    pt: ['anexos não funcionam', 'missões precisam de acesso a todos os projetos', 'num só ramo e acabam num só pull request', 'Requer macOS em Apple Silicon'],
    de: ['Anhänge funktionieren mit lokalen Engines nicht', 'Missionen brauchen Zugriff auf alle Projekte', 'einem Branch gebaut und enden in einem Pull Request', 'braucht macOS auf Apple Silicon'],
    zh: ['附件不适用于本地引擎', '任务需要能访问所有项目', '同一个分支上一个接一个地构建，最后形成一个拉取请求', '需要 Apple Silicon 的 macOS'],
    ja: ['添付ファイルは使えません', 'すべてのプロジェクトへのアクセスが必要', '1 つのブランチで次々に実装され、最後はSpecごとのセクションを持つ 1 つの pull request', 'Apple Silicon の macOS が必要'],
  };
  for (const lang of GUIDE_LANGUAGES) {
    const [attachments, scope, chain, platform] = conditions[lang];
    for (const [file, clause] of [
      ['integrations/1-ai-providers.md', attachments],
      ['integrations/4-mobile-companion.md', scope],
      ['pipeline/5-the-loop-builder.md', chain],
      ['integrations/7-mobile-app-testing.md', platform],
      ['integrations/2-plugins.md', platform],
    ]) assert.ok((await readPage(lang, file)).includes(clause), lang + '/' + file + ': ' + clause);
  }
});
