import {readFile,writeFile} from 'node:fs/promises';
import {shellPage} from './build-learning.mjs';
const root=new URL('../',import.meta.url);
const body=await readFile(new URL('content/headings-review-body.html',root),'utf8');
await writeFile(new URL('new/headings-review.html',root),shellPage('動画の見出し案・全18本',[{title:'確認用資料'}],null,body));
