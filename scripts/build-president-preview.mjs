import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const output=new URL('review/president-20261216/',root);
const faq=new URL('../../lr-faq/',import.meta.url);
await mkdir(output,{recursive:true});
for(const folder of ['new','basics','assets','videos']){
 await mkdir(new URL(folder+'/',output),{recursive:true});
 for(const file of await readdir(new URL(folder+'/',root))){
  if(folder==='new' && file==='headings-review.html')continue;
  if(!/\.(?:html|css|mjs|png|mp4)$/.test(file))continue;
  const source=new URL(folder+'/'+file,root),dest=new URL(folder+'/'+file,output);
  if(file.endsWith('.html')){
   let body=await readFile(source,'utf8');
   body=body.replaceAll('Lr · 講師向け','Lr · 社長確認用');
   body=body.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">');
   if(folder==='new' && file==='faq.html')body=body.replaceAll('https://syoshinsya-dance-school-web.github.io/lr-faq/','../faq/');
   await writeFile(dest,body);
  }else await copyFile(source,dest);
 }
}
await mkdir(new URL('faq/',output),{recursive:true});
let faqHtml=await readFile(new URL('review/president-20261216/index.html',faq),'utf8');
faqHtml=faqHtml.replace('<a class="portal-return" href="manuals.html">マニュアル・資料を開く →</a>\n','');
faqHtml=faqHtml.replaceAll('<a class="portal-return" href="#">← 確認用FAQトップへ</a>','<a class="portal-return" href="../new/index.html">← ポータルへ</a>');
faqHtml=faqHtml.replaceAll('<a href="#">確認用FAQ</a>','<a href="../new/index.html">ポータル</a>');
await writeFile(new URL('faq/index.html',output),faqHtml);
await copyFile(new URL('faq-data.json',faq),new URL('faq/faq-data.json',output));
await copyFile(new URL('review/president-20261216/faq-refresh.css',faq),new URL('faq/faq-refresh.css',output));
await writeFile(new URL('index.html',output),'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta http-equiv="refresh" content="0;url=new/index.html"><title>Lr 講師ポータル 社長確認用</title></head><body><a href="new/index.html">Lr 講師ポータルを開く</a></body></html>');
console.log('President preview built: '+output.pathname);
