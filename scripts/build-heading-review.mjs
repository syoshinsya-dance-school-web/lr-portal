import {readFile,writeFile} from 'node:fs/promises';
import {shellPage} from './build-learning.mjs';
const root=new URL('../',import.meta.url);
const entries=JSON.parse(await readFile(new URL('content/heading-proposals.json',root),'utf8'));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count=entries.reduce((n,e)=>n+e.headings.length,0);
let body=`<p class="review-label">富田確認済み／本画面へ適用済み</p><p class="lead">全${entries.length}本の確認資料・見出し${count}案</p><p>基本システムは動画のみ。残る${entries.length-1}本は、見出し案と要点原文を並べています。承認済みの見出しを本画面に適用しました。要点原文も常に表示します。</p><p class="note">当日の決まり③：翌朝7時まで押せるのはチェックインです。日報は当日中のままです。</p>`;
const md=[`# 全${entries.length}本の確認資料・見出し${count}案（最新版）`,'',`基本システムは動画のみ。${entries.length-1}本×3の見出しを原文と併記。見出しは本画面へ適用済み。原文も保持。`,'','確認担当：富田→企画AIで一括確認。業務判断は富田が最終判断。','','修正：7-2は招待動画55〜58秒の画面を確認して原文も更新。18-3は未払い確認を事務局へ案内し、講師が退会可否を判断しないことを補足。1は体験者向け要点の流用を取りやめる。','','日報期限は当日中。「翌朝7時まで」はチェックインだけに適用。',''];
for(const [index,e] of entries.entries()){
 body+=`<section class="panel"><h2>${index+1}. ${escape(e.title)}</h2>`;md.push(`## ${index+1}. ${e.title}`,'');
 if(e.status==='video_only'){body+=`<p>${escape(e.note)}</p>`;md.push(e.note,'');}
 else{
  md.push('| # | 確認済み見出し | 要点原文 |','|---|---|---|');
  for(const [i,heading] of e.headings.entries()){
   body+=`<div class="proposal-pair"><strong>${i+1}. ${escape(heading)}</strong><p>原文：${escape(e.originalPoints[i])}</p></div>`;
   md.push(`| ${i+1} | ${heading.replaceAll('|','\\|')} | ${e.originalPoints[i].replaceAll('|','\\|')} |`);
  }
  md.push('','状態：確認済み・本画面へ適用済み','');
 }
 body+='</section>';
}
await writeFile(new URL('content/headings-review-body.html',root),body);
await writeFile(new URL('docs/review/video-headings-current.md',root),md.join('\n'));
await writeFile(new URL('new/headings-review.html',root),shellPage(`動画の見出し案・全${entries.length}本`,[{title:'確認用資料'}],null,body));
