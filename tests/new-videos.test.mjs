import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createPreviewServer} from '../scripts/preview.mjs';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root),'utf8');
test('new videos preserve the trial flow and keep handover out of daily actions',async()=>{
 const lesson=await read('v2/basics/lesson-guide.html');
 assert.ok(lesson.indexOf('href="nyuukai-talk.html"')>lesson.indexOf('href="taiken-taio.html"'));
 assert.match(await read('v2/basics/lesson.html'),/8本の動画/);
 const tasks=await read('v2/basics/tasks.html');
 assert.ok(tasks.indexOf('id="group-handover"')>tasks.indexOf('href="lineworks-invite.html"'));
 assert.match(tasks,/担当を引き継ぐとき/);assert.match(tasks,/前任講師向け/);
 assert.doesNotMatch(await read('v2/new/after-lesson.html'),/hikitsugi|nyuukai-talk/);
 assert.match(await read('v2/basics/taiken-taio.html'),/href="nyuukai-talk.html">入会案内を詳しく見る/);
 assert.match(await read('v2/basics/taiken-taio.html'),/href="nippo-taiken.html"/);
 assert.match(await read('v2/basics/nyuukai-talk.html'),/体験者に見せるルール動画を開く/);
});
test('v2 local assets and links resolve; all 20 delivered videos are included',async()=>{
 const files=await readdir(new URL('v2/videos/',root));assert.equal(files.filter(f=>f.endsWith('.mp4')).length,20);
 for(const folder of ['new','basics'])for(const file of (await readdir(new URL('v2/'+folder+'/',root))).filter(f=>f.endsWith('.html'))){
  const page=new URL('v2/'+folder+'/'+file,root),html=await readFile(page,'utf8');
  for(const [,value] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
   if(/^(?:https?:|#|tel:)/.test(value))continue;
   const target=new URL(value.replaceAll('&amp;','&'),page);target.hash='';target.search='';
   const info=await stat(target);assert.ok(info.isFile()||(info.isDirectory()&&(await stat(new URL('index.html',target))).isFile()),value);
  }
 }
 const data=JSON.parse(await read('v2/faq/faq-data.json'));const item=data.categories.flatMap(c=>c.items).find(i=>i.id==='5-1');
 assert.equal(item.q,'担当講師が退任するときは、何をしますか？');
 assert.equal(item.a,'退任する講師は、後任への引き継ぎを2回行ってください。生徒への告知は1回目の引き継ぎ時に行います。それまでは講師から生徒への告知を控えてください。');
 assert.equal(item.relatedVideos[0].url,'https://syoshinsya-dance-school-web.github.io/lr-portal/v2/basics/hikitsugi.html');
 const html=await read('v2/faq/index.html');assert.match(html,/aria-label="関連する動画"/);assert.match(html,/条件確認待ちです/);assert.match(html,/\$\{pendingNotice\}/);assert.match(html,/href="\.\.\/basics\/hikitsugi.html"/);
});
test('v2 preview serves actual pages and video ranges while denying private files',async t=>{
 const server=createPreviewServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}/lr-portal/v2/`;
 for(const path of ['new/index.html','basics/tasks.html','basics/nyuukai-talk.html','basics/hikitsugi.html','faq/','faq/faq-data.json']){const res=await fetch(base+path);assert.equal(res.status,200,path);await res.arrayBuffer();}
 for(const file of ['lr-hikitsugi.mp4','lr-nyuukai-talk.mp4']){const res=await fetch(base+'videos/'+file,{headers:{Range:'bytes=0-127'}});assert.equal(res.status,206);assert.equal((await res.arrayBuffer()).byteLength,128);}
 for(const path of ['docs/portal-spec.md','.git/config','faq/README.md','assets/%2e%2e%2fREADME.md']){const res=await fetch(base+path);assert.equal(res.status,404,path);await res.arrayBuffer();}
});
