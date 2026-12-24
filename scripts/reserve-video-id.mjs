import {open,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {root,loadCurrent,loadBaseline,validateCatalog,nextVideoId,issued} from './video-registry.mjs';
const [prefix,id,...flags]=process.argv.slice(2);
if(!prefix||!id||flags.some(f=>f!=='--write'))throw Error('Usage: node scripts/reserve-video-id.mjs LES new-learning-id [--write]');
const lock=new URL('content/.video-id-reservation.lock',root),path=new URL('content/learning-catalog.json',root),tmp=new URL('content/.video-id-catalog.tmp',root);
let handle;
try{
 handle=await open(lock,'wx');const original=await readFile(path,'utf8');const c=validateCatalog(await loadCurrent(),await loadBaseline());
 if(issued(c).some(v=>v.id===id))throw Error('Learning ID already issued or reserved');
 const reservation={id,video_id:nextVideoId(c,prefix),revision:1,status:'reserved'};c.videoIdReservations.push(reservation);validateCatalog(c,await loadBaseline());
 if(flags.includes('--write')){
  if(await readFile(path,'utf8')!==original)throw Error('Catalog changed during reservation');
  await writeFile(tmp,JSON.stringify(c,null,2)+'\n');await rename(tmp,path);
 }
 console.log(JSON.stringify({mode:flags.includes('--write')?'reserved':'preview_only',...reservation},null,2));
}finally{if(handle){await handle.close();await unlink(lock);await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e;});}}
