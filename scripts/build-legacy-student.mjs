import {readFile,writeFile} from 'node:fs/promises';
import {shellPage} from './build-learning.mjs';
const root=new URL('../',import.meta.url);
const entries=JSON.parse(await readFile(new URL('content/legacy-student-videos.json',root),'utf8'));
const data=JSON.parse(await readFile(new URL('portal-data.json',root),'utf8'));
const category=data.categories.find(c=>c.id==='student');
const ids=new Set(entries.map(e=>'s-video-'+e.id));
category.items=category.items.filter(i=>i.id!=='s-2'&&!ids.has(i.id));
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const e of entries){
 category.items.push({id:'s-video-'+e.id,title:'【動画】'+e.title,desc:`要点3つと約${e.duration}秒の説明`,type:'link',url:`./basics/${e.id}.html`,badgeColor:e.color,icon:'▶'});
 const video=`<video controls playsinline preload="metadata" aria-label="${escape(e.title)}の説明動画"><source src="../videos/${e.video}" type="video/mp4">動画を再生できません。<a href="../videos/${e.video}">動画を直接開く</a></video>`;
 const body=`<p class="lead">約${e.duration}秒 · 講師向けの説明動画</p>${video}<section class="panel" aria-labelledby="key-points"><h2 id="key-points">覚えるのは、この3つ</h2><ol class="points">${e.points.map(p=>`<li>${escape(p)}</li>`).join('')}</ol></section><a class="back bottom-back" href="../index.html">← 旧ポータルへ</a>`;
 await writeFile(new URL(`basics/${e.id}.html`,root),shellPage(e.title,[{title:'旧ポータル',href:'../index.html'},{title:category.label},{title:e.title}],{title:'旧ポータル',href:'../index.html'},body));
}
await writeFile(new URL('portal-data.json',root),JSON.stringify(data,null,2)+'\n');
