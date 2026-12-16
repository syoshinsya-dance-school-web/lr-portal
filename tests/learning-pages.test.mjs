import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat, readdir} from 'node:fs/promises';
import {createPreviewServer, sitePath} from '../scripts/preview.mjs';
const root = new URL('../', import.meta.url);

test('all learning page links, scripts, posters and media resolve within the Pages project', async () => {
 const pages = ['index.html', 'guide/nyuukai.html', ...(await readdir(new URL('basics/',root))).filter(p=>p.endsWith('.html')).map(p=>'basics/'+p), ...(await readdir(new URL('new/',root))).filter(p=>p.endsWith('.html')).map(p=>'new/'+p)];
 for (const path of pages) {
  const html = await readFile(new URL(path,root),'utf8');
  for (const [, value] of html.matchAll(/(?:href|src|poster)="([^"#]+)"/g)) {
   if (/^(?:https?:|tel:)/.test(value)) continue;
   const url = new URL(value,new URL(path,root));
   assert.ok(url.pathname.startsWith(root.pathname), value);
   assert.ok((await stat(url)).isFile(), `${path}: ${value}`);
  }
 }
});

test('legacy portal removes retired daily instructions, places trial video third and preserves remaining entries', async () => {
 const data = JSON.parse(await readFile(new URL('portal-data.json',root),'utf8'));
 const baseline = JSON.parse(await readFile(new URL('tests/fixtures/legacy-portal.json',root),'utf8'));
 const added = data.categories.flatMap(c => c.items).find(i => i.id === 't-3-video');
 assert.equal(added.url,'./basics/nippo-taiken.html');
 const original = structuredClone(data);
 for (const category of original.categories) category.items = category.items.filter(i => !['t-3-video','m-taiken-taio-video','t-checkin-video'].includes(i.id));
 for (const c of original.categories) for (const i of c.items) { delete i.badgeColor; delete i.icon; }
 for (const c of baseline.categories) c.items=c.items.filter(i=>i.id!=='t-3');
 baseline.categories[0].items.find(i=>i.id==='t-1').title='【出欠】チェックイン-hacomono';
 assert.deepEqual(original,baseline);
 assert.equal(data.categories.find(c=>c.id==='manual').items[2].id,'m-taiken-taio-video');
 assert.ok(!data.categories.flatMap(c=>c.items).some(i=>i.id==='t-3'));
 const index = await readFile(new URL('index.html',root));
 const today = data.categories.find(c=>c.id==='today').items;
 assert.deepEqual(today.map(i=>i.id),['t-1','t-checkin-video','t-2','t-3-video']);
 assert.match(today[0].url,/hacomono/);
 assert.equal(today[1].url,'./basics/checkin.html');
 assert.equal(today.at(-1).badgeColor,'#7e22ce');
 const html = await readFile(new URL('basics/nippo-taiken.html',root),'utf8');
 assert.doesNotMatch(html,/liff\.line\.me|\?instructor=|\?entry=/);
 assert.match(html,/自分の講師グループ/);
 assert.match(html,/今日の日報/);
});

test('preview serves media byte ranges and Pages subpaths without exposing repository files', async t => {
 const server = createPreviewServer();
 await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
 t.after(() => new Promise(resolve => server.close(resolve)));
 const base = `http://127.0.0.1:${server.address().port}`;
 for (const path of ['/lr-portal/','/lr-portal/basics/','/lr-portal/basics/tasks.html','/lr-portal/new/index.html','/lr-portal/guide/nyuukai.html','/assets/learning.css','/lr-faq/','/lr-faq/faq-data.json','/lr-faq/faq-refresh.css']) {
  const response = await fetch(base+path); assert.equal(response.status,200,path); await response.arrayBuffer();
 }
 const faqEntry=await (await fetch(base+'/lr-portal/new/faq.html')).text();assert.ok(faqEntry.includes('href="/lr-faq/#category=kyukai&amp;question=3-3"'));
 const response = await fetch(base+'/lr-portal/videos/lr-nippo-taiken.mp4',{headers:{Range:'bytes=0-127'}});
 assert.equal(response.status,206);
 assert.equal(response.headers.get('content-type'),'video/mp4');
 assert.match(response.headers.get('content-range'),/^bytes 0-127\/\d+$/);
 assert.equal((await response.arrayBuffer()).byteLength,128);
 const expected = (await readFile(new URL('videos/lr-nippo-taiken.mp4',root))).subarray(0,128);
 const first = await fetch(base+'/videos/lr-nippo-taiken.mp4',{headers:{Range:'bytes=0-127'}});
 assert.deepEqual(Buffer.from(await first.arrayBuffer()),expected);
 const invalid = await fetch(base+'/videos/lr-nippo-taiken.mp4',{headers:{Range:'bytes=999999999-'}});
 assert.equal(invalid.status,416);
 for (const path of ['/lr-faq/README.md','/lr-faq/.git/config','/lr-faq/docs/content-baseline.md','/AGENTS.md','/.git/config','/docs/osaka-video-cutover.md','/assets/../../README.md','/assets/%2e%2e%2fREADME.md','/%ZZ']) {
  const response = await fetch(base+path); assert.equal(response.status,404,path); await response.arrayBuffer();
 }
 assert.equal(sitePath('/assets/../README.md'),null);
});
