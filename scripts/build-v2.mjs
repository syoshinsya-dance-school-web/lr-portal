import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const output=new URL('v2/',root);
const faq=new URL('../../lr-faq/',import.meta.url);
for(const folder of ['new','basics','assets','videos']){
 await mkdir(new URL(folder+'/',output),{recursive:true});
 for(const file of await readdir(new URL(folder+'/',root))){
  if(!/\.(?:html|css|mjs|png|mp4)$/.test(file))continue;
  const src=new URL(folder+'/'+file,root),dest=new URL(folder+'/'+file,output);
  if(file.endsWith('.html')){
   let html=await readFile(src,'utf8');
   if(folder==='new' && file==='faq.html')html=html.replaceAll('https://syoshinsya-dance-school-web.github.io/lr-faq/','../faq/');
   await writeFile(dest,html);
  }else await copyFile(src,dest);
 }
}
await mkdir(new URL('faq/',output),{recursive:true});
let html=await readFile(new URL('index.html',faq),'utf8');
html=html.replaceAll('../lr-portal/new/index.html','../new/index.html');
// Keep the pending-condition notices already shown in the deployed FAQ.
html=html.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">');
html=html.replace("    const paragraphs=item.a.split", `    const pendingNotice=["2-2", "2-4", "2-6", "2-7", "3-2", "4-1", "4-3", "8-2"].includes(item.id) ? '<p class="pending-notice">この項目は条件確認待ちです。従来の文面を表示しています。</p>' : '';\n    const paragraphs=item.a.split`);
html=html.replace('<div class="answer-a-label">回答</div>','<div class="answer-a-label">回答</div>${pendingNotice}');

await writeFile(new URL('faq/index.html',output),html);
await copyFile(new URL('faq-data.json',faq),new URL('faq/faq-data.json',output));
await copyFile(new URL('faq-refresh.css',faq),new URL('faq/faq-refresh.css',output));
const deployedNoticeStyles='\n.pending-notice{padding:14px;background:#fff3b0;border:1px solid #e2cc71;border-radius:12px;margin-bottom:20px;font-size:15px;color:#58451d}\n';
await writeFile(new URL('faq/faq-refresh.css',output),(await readFile(new URL('faq-refresh.css',faq),'utf8'))+deployedNoticeStyles);

// Data retains its canonical public URL. Render only this exact trusted video locally.
html=await readFile(new URL('faq/index.html',output),'utf8');
html=html.replace('href="${escape(video.url)}"','href="../basics/hikitsugi.html"');
await writeFile(new URL('faq/index.html',output),html);
console.log('Built v2/ (20 explanation videos, FAQ and existing example links)');
