import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../review/president-20261216/',import.meta.url);
async function pages(folder=root){const result=[];for(const entry of await readdir(folder,{withFileTypes:true})){const path=new URL(entry.name+(entry.isDirectory()?'/':''),folder);if(entry.isDirectory())result.push(...await pages(path));else if(entry.name.endsWith('.html'))result.push(path);}return result;}
test('full review starts at the portal and every local page link stays within the review snapshot',async()=>{
 assert.match(await readFile(new URL('index.html',root),'utf8'),/url=new\/index.html/);
 for(const page of await pages()){
  const html=await readFile(page,'utf8');assert.match(html,/noindex,nofollow/);
  for(const [,value] of html.replace(/<script[\s\S]*?<\/script>/g,'').matchAll(/(?:href|src|poster)="([^"]+)"/g)){
   if(/^(?:https?:|tel:|#)/.test(value))continue;
   const target=new URL(value.replaceAll('&amp;','&'),page);target.hash='';target.search='';
   assert.ok(target.pathname.startsWith(root.pathname),page.pathname+': '+value);
   const info=await stat(target);assert.ok(info.isFile() || (info.isDirectory()&&(await stat(new URL('index.html',target))).isFile()));
  }
 }
});
test('manual card sits after the four main tiles; FAQ returns to portal without a duplicate manual button',async()=>{
 const top=await readFile(new URL('new/index.html',root),'utf8');assert.match(top,/class="resource-card" href="manuals.html"/);
 const nav=top.match(/<nav class="tile-grid" aria-label="新ポータルの入口">([\s\S]*?)<\/nav>/)[1];assert.equal((nav.match(/class="category-tile /g)||[]).length,4);
 assert.ok(top.indexOf('class="resource-section"')>top.indexOf(nav));
 const faq=await readFile(new URL('faq/index.html',root),'utf8');assert.match(faq,/href="\.\.\/new\/index.html"/);assert.doesNotMatch(faq,/href="manuals.html"/);
 assert.match(await readFile(new URL('new/faq.html',root),'utf8'),/href="\.\.\/faq\//);
});
test('all 18 published review videos match the delivered local files byte for byte',async()=>{
 const files=(await readdir(new URL('videos/',root))).filter(f=>f.endsWith('.mp4'));assert.equal(files.length,18);
 for(const file of files){const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(await readFile(new URL('videos/'+file,root))),hash(await readFile(new URL('../videos/'+file,import.meta.url))),file);}
});
