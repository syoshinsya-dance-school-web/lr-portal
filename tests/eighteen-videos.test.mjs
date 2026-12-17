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
   const category=await read('basics/'+(theme.category === "lesson" ? "lesson-guide" : theme.category)+'.html');assert.ok(category.includes(`href="${theme.id}.html"`));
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
test('51 approved headings appear with the original points and the system guide stays video only',async()=>{
 const entries=JSON.parse(await read('content/heading-proposals.json'));assert.equal(entries.length,18);
 for(const entry of entries){assert.equal(entry.headings.length,entry.id==='system-guide'?0:3);assert.equal(entry.originalPoints.length,entry.id==='system-guide'?0:3);assert.equal(entry.status,entry.id==='system-guide'?'video_only':'approved');assert.ok(await read(entry.source));}
 const html=await read('new/headings-review.html');assert.equal((html.match(/class="proposal-pair"/g)||[]).length,51);assert.match(html,/本画面へ適用済み/);
 for(const entry of entries.filter(e=>e.status==='approved')){const page=await read('basics/'+entry.id+'.html');assert.equal((page.match(/class="point-heading"/g)||[]).length,3);assert.equal((page.match(/class="point-original"/g)||[]).length,3);for(const heading of entry.headings)assert.ok(page.includes(heading));const source=await read(entry.source);const original=source.match(/<ol class="points">([\s\S]*?)<\/ol>/)[1];for(const match of original.matchAll(/<li>([\s\S]*?)<\/li>/g))assert.ok(page.includes(match[1]),entry.id+' retains original point');}
});
test('review corrections match the current invitation UI and keep withdrawal decisions with the office',async()=>{
 const invite=await read('basics/lineworks-invite.html');assert.match(invite,/グループ名をタップ→「招待」→メンバー選択の「外部」タブ/);assert.doesNotMatch(invite,/右上「三」|外部メンバーを招待/);
 const withdrawal=await read('basics/taikai.html');assert.match(withdrawal,/講師は未払いを確認できない/);assert.match(withdrawal,/自分で退会可否を判断せず、確認は事務局へ案内/);
 const proposals=JSON.parse(await read('content/heading-proposals.json'));
 const system=proposals.find(p=>p.id==='system-guide');assert.equal(system.status,'video_only');assert.equal(system.headings.length,0);assert.equal(system.originalPoints.length,0);
 const last=proposals.find(p=>p.id==='taikai');assert.equal(last.headings[2],'休会制度なし。未払いの確認は事務局へ');
 const review=await read('new/headings-review.html');assert.doesNotMatch(review,/お支払いいただきます|担当講師にご確認ください/);
});
