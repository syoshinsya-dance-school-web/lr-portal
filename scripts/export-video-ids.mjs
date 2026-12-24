import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {root,records,portalListed,loadCurrent,loadBaseline,validateCatalog,verifyFiles} from './video-registry.mjs';
const base='https://syoshinsya-dance-school-web.github.io/lr-portal/';
export function exportData(c){
 return {schema_version:1,policy:'metadata_only_no_access_control',videos:records(c).map(v=>({video_id:v.video_id,learning_id:v.id,topic_ids:v.topic_ids,title:v.title,audiences:v.audiences,access:v.access,duration_seconds:v.duration_seconds,detail_page_url:v.status==='retired'?null:new URL(v.detail_page,base).href,thumbnail_url:v.status==='retired'?null:new URL(v.poster.replace('../','v2/'),base).href,revision:v.revision,status:v.status,portal_listed:portalListed(v),ai_guidance:v.ai_guidance})),reservations:c.videoIdReservations.map(v=>({video_id:v.video_id,learning_id:v.id,revision:v.revision,status:v.status}))};
}
export async function exportVideoIds({check=false,baseline='HEAD'}={}){
 const c=validateCatalog(await loadCurrent(),await loadBaseline(baseline));await verifyFiles(c);
 const data=exportData(c),md=['# Lr動画ID台帳（自動生成・編集禁止）','','正本：content/learning-catalog.json。AI案内は今回すべて無効。公開状態とAI案内許可は別。','','| 動画番号 | 教材ID | タイトル | 秒 | revision | 状態 | 掲載 | AI案内 | 案内条件 |','|---|---|---|---:|---:|---|---|---|---|',...data.videos.map(v=>`| ${v.video_id} | ${v.learning_id} | ${v.title.replaceAll('|','\\|')} | ${v.duration_seconds} | ${v.revision} | ${v.status} | ${v.portal_listed} | ${v.ai_guidance.enabled} | ${v.ai_guidance.mode} |`),'','## 予約・中止番号','',...data.reservations.map(v=>`- ${v.video_id} / ${v.learning_id} / ${v.status}`),''].join('\n').trimEnd()+'\n';
 const outputs={'content/generated/video_ids.json':JSON.stringify(data,null,2)+'\n','docs/generated/video-id-ledger.md':md};
 for(const [path,body] of Object.entries(outputs)){
  const url=new URL(path,root);if(check){if(await readFile(url,'utf8')!==body)throw Error(`Stale generated file: ${path}`);}else{await mkdir(new URL('./',url),{recursive:true});await writeFile(url,body);}
 }
 return data;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const at=process.argv.indexOf('--baseline');const data=await exportVideoIds({check:process.argv.includes('--check'),baseline:at>=0?process.argv[at+1]:'HEAD'});console.log(`Video ledger ${process.argv.includes('--check')?'checked':'generated'}: ${data.videos.length}`);
}
