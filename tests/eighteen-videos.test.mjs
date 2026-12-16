import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('the complete 18-video set has unique media, checked bytes and reachable learning cards',async()=>{
 const catalog=JSON.parse(await read('content/learning-catalog.json'));
 const records=JSON.parse(await read('docs/review/video-verification-2026-12-16.json'));
 assert.equal(records.length,18);assert.equal(new Set(records.map(r=>r.file)).size,18);assert.equal(catalog.themes.length,17);
 for(const record of records){
  const actual=createHash('sha256').update(await readFile(new URL('videos/'+record.file,root))).digest('hex');assert.equal(actual,record.sha256);
  const page=await read(record.page);assert.ok(page.includes('../videos/'+record.file),record.id);
  if(record.id!=='system-guide'){
   const theme=catalog.themes.find(t=>t.id===record.id);assert.ok(theme);
   const category=await read('basics/'+theme.category+'.html');assert.ok(category.includes(`href="${theme.id}.html"`));
  }
 }
});
test('initial setup and enrollment invitations stay grouped under daily tasks without a new page level',async()=>{
 const html=await read('basics/tasks.html');
 assert.equal((html.match(/class="theme-tile"/g)||[]).length,6);
 const split=html.indexOf('id="group-initial"');assert.ok(split>0);
 assert.ok(html.indexOf('href="kadaikyoku.html"')<split);
 assert.ok(html.indexOf('href="lineworks-setup.html"')>split);
 assert.ok(html.indexOf('href="lineworks-invite.html"')>split);
 assert.doesNotMatch(html,/予告：|準備中/);
});
test('daily actions reuse real execution destinations and disclose the group-specific daily-report entry',async()=>{
 const portal=JSON.parse(await read('content/new-portal-data.json'));
 const kadai=portal.categories.flatMap(c=>c.items).find(i=>i.id==='a-1').url;
 const html=await read('new/after-lesson.html');assert.match(html,/<h1>今日やること<\/h1>/);assert.ok(html.includes(kadai));assert.match(html,/daily-report-action/);assert.match(html,/自分の講師グループ/);
 assert.ok((await read('basics/kadaikyoku.html')).includes(kadai.replaceAll('&','&amp;')));
 for(const id of ['lineworks-setup','lineworks-invite']){const page=await read('basics/'+id+'.html');assert.match(page,/操作する場所：LINE WORKSアプリ/);assert.doesNotMatch(page,/href="#"|lineworks:\/\//);}
});
test('all 54 proposed headings are marked for review and preserve their original points',async()=>{
 const entries=JSON.parse(await read('content/heading-proposals.json'));assert.equal(entries.length,18);
 for(const entry of entries){assert.equal(entry.headings.length,3);assert.equal(entry.originalPoints.length,3);assert.equal(entry.status,'review');assert.ok(await read(entry.source));}
 const html=await read('new/headings-review.html');assert.equal((html.match(/class="proposal-pair"/g)||[]).length,54);assert.match(html,/未適用/);
});
