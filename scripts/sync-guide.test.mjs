import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { buildGuideIndex, buildSitemap, buildArticleLoaders, syncGuide, GUIDE_CATEGORIES, GUIDE_REVISION } from './sync-guide.mjs';
const current = '# Current guide\n\nCurrent product description.\n\n## Check the result\n\nRead the source.';
const marker = `<!-- guide-revision: ${GUIDE_REVISION} -->\n\n`;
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
 assert.equal(index.entries.length,GUIDE_CATEGORIES.length);assert.equal(index.entries[0].translations.fr,undefined);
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
 const sitemap=buildSitemap(index);for(const page of ['companion','cloud','learn'])assert.match(sitemap,new RegExp(`<loc>https://specrails.dev/${page}</loc>`));assert.doesNotMatch(sitemap,/<loc>[^<]*\/(core|agents)<\/loc>/);
 const file=resolve(root,'public/sitemap.xml');await writeFile(file,'old');await assert.rejects(syncGuide(root,true),/Outdated public\/sitemap.xml/);assert.equal(await readFile(file,'utf8'),'old');
});
test('the committed guide and sitemap match all current article metadata',async()=>{
 const root=resolve(import.meta.dirname,'..');const index=await syncGuide(root,true);
 assert.equal(index.entries.length,46);
 assert.ok(index.entries.every(entry=>entry.translations.en&&entry.translations.es));
 for(const language of ['fr','de','pt','it','zh','ja']) assert.equal(index.entries.filter(entry=>entry.translations[language]).length,46);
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
 assert.match(index, /needs no account\. Specrails Cloud is optional/);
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
