import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
export const root=new URL('../',import.meta.url);
export const catalogPath='content/learning-catalog.json';
export const records=c=>[...(c.themes||[]),...(c.standaloneVideos||[])];
export const issued=c=>[...records(c),...(c.videoIdReservations||[])];
export const portalListed=v=>v.status==='published' && v.ready===true;
const ensure=(ok,message)=>{if(!ok)throw Error(message);};
export function validateCatalog(c,previous){
 ensure(c.schema_version===1,'Unsupported catalog schema');
 ensure(Array.isArray(c.themes)&&Array.isArray(c.standaloneVideos)&&Array.isArray(c.videoIdReservations),'Missing registry arrays');
 const all=issued(c),nums=new Set(),ids=new Set();
 for(const v of all){
  ensure(typeof v.id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.id),'Invalid learning id');
  ensure(!ids.has(v.id),`Duplicate learning id: ${v.id}`);ids.add(v.id);
  ensure(typeof v.video_id==='string'&&/^(SYS|DAY|SET|LES|Q|OUT)-(?:0[1-9]|[1-9][0-9]+)$/.test(v.video_id),`Invalid video_id: ${v.video_id}`);
  ensure(!nums.has(v.video_id),`Duplicate video_id: ${v.video_id}`);nums.add(v.video_id);
  ensure(Number.isSafeInteger(v.revision)&&v.revision>0,`Invalid revision: ${v.id}`);
  if(c.videoIdReservations.includes(v)){
   ensure(['reserved','cancelled'].includes(v.status),`Invalid reservation status: ${v.id}`);
   continue;
  }
  ensure(['published','retired'].includes(v.status),`Invalid status: ${v.id}`);
  ensure(typeof v.ready==='boolean'&&(v.status!=='retired'||v.ready===false),`Invalid ready/status: ${v.id}`);
  ensure(Array.isArray(v.topic_ids)&&v.topic_ids.every(t=>typeof t==='string'&&t.length>0&&t.trim()===t)&&new Set(v.topic_ids).size===v.topic_ids.length,`Invalid topic_ids: ${v.id}`);
  ensure(Array.isArray(v.audiences)&&v.audiences.length>0&&v.audiences.every(x=>['instructor','customer','trial_customer'].includes(x))&&new Set(v.audiences).size===v.audiences.length,`Invalid audiences: ${v.id}`);
  ensure(v.access&&['public','protected','unpublished'].includes(v.access.visibility)&&Array.isArray(v.access.required_roles)&&v.access.required_roles.every(x=>typeof x==='string'&&x.trim().length>0),`Invalid access: ${v.id}`);
  ensure(v.access.visibility!=='public'||v.access.required_roles.length===0,`Public media cannot enforce roles: ${v.id}`);
  ensure(typeof v.ai_guidance?.enabled==='boolean'&&['standard','context_only'].includes(v.ai_guidance.mode)&&Array.isArray(v.ai_guidance.contexts)&&v.ai_guidance.contexts.every(x=>typeof x==='string'&&x.trim().length>0),`Invalid AI guidance: ${v.id}`);
  ensure(v.ai_guidance.mode!=='context_only'||v.ai_guidance.contexts.length>0,`Context required: ${v.id}`);
  ensure(!v.ai_guidance.enabled||(portalListed(v)&&v.access.visibility==='public'),`AI guidance unavailable: ${v.id}`);
  ensure(typeof v.title==='string'&&v.title.trim()&&Number.isFinite(v.duration_seconds)&&v.duration_seconds>0,`Invalid title/duration: ${v.id}`);
  ensure(/^\.\.\/videos\/lr-[a-z0-9-]+\.mp4$/.test(v.video)&&/^\.\.\/assets\/lr-[a-z0-9-]+\.png$/.test(v.poster),`Invalid media paths: ${v.id}`);
  ensure(/^[a-f0-9]{64}$/.test(v.media_sha256),`Invalid media hash: ${v.id}`);
  ensure(typeof v.detail_page==='string'&&/^(?:v2\/basics\/[a-z0-9-]+\.html|guide\/nyuukai\.html)$/.test(v.detail_page),`Invalid detail page: ${v.id}`);
  ensure(!c.themes.includes(v)||c.categories.some(x=>x.id===v.category),`Unknown category: ${v.id}`);
  if(v.status==='retired'){
   ensure(/^\d{4}-\d{2}-\d{2}$/.test(v.retiredAt||'')&&typeof v.reason==='string'&&v.reason.trim(),`Missing retirement record: ${v.id}`);
   if(v.replacement_video_id)ensure(v.replacement_video_id!==v.video_id&&records(c).some(x=>x.video_id===v.replacement_video_id&&x.status==='published'),`Invalid replacement: ${v.id}`);
  }
 }
 ensure(c.standaloneVideos.length===1&&c.standaloneVideos[0].id==='system-guide','System guide must remain standalone');
 if(previous){
  for(const old of issued(previous)){
   const v=all.find(x=>x.video_id===old.video_id);
   ensure(v&&v.id===old.id,`Issued number removed or reassigned: ${old.video_id}`);
   ensure(v.revision>=old.revision,`Revision decreased: ${old.id}`);
   if(['retired','cancelled'].includes(old.status))ensure(v.status===old.status,`Retired/cancelled number reused: ${old.video_id}`);
   if(['published','retired'].includes(old.status)){
    ensure(['published','retired'].includes(v.status),`Published record became reservation: ${old.id}`);
    ensure(v.video===old.video&&v.detail_page===old.detail_page,`Fixed URL changed: ${old.id}`);
    if(v.media_sha256!==old.media_sha256)ensure(v.revision>old.revision,`Media replacement requires revision increment: ${old.id}`);
   }
  }
 }
 return c;
}
export function nextVideoId(c,prefix){
 ensure(['SYS','DAY','SET','LES','Q','OUT'].includes(prefix),'Unknown prefix');
 const max=Math.max(0,...issued(c).filter(v=>v.video_id.startsWith(prefix+'-')).map(v=>Number(v.video_id.split('-')[1])));
 return `${prefix}-${String(max+1).padStart(2,'0')}`;
}
export function canGuide(v,{audience,context}={}){
 return portalListed(v)&&v.access.visibility==='public'&&v.access.required_roles.length===0&&v.ai_guidance.enabled&&v.audiences.includes(audience)&&(v.ai_guidance.mode==='standard'||v.ai_guidance.contexts.includes(context));
}
export async function verifyFiles(c){
 for(const v of records(c).filter(portalListed)){
  ensure(v.access.visibility==='public','Protected media delivery requires a separate access-control implementation');
  const file=await readFile(new URL(v.video.replace('../',''),root));
  ensure(createHash('sha256').update(file).digest('hex')===v.media_sha256,`Media hash mismatch: ${v.id}`);
  await readFile(new URL(v.poster.replace('../',''),root));await readFile(new URL(v.detail_page,root));
 }
}
export async function loadCurrent(){return JSON.parse(await readFile(new URL(catalogPath,root),'utf8'));}
export async function loadBaseline(ref='HEAD'){
 ensure(/^[A-Za-z0-9_./~^+-]+$/.test(ref)&&!ref.startsWith('-'),'Invalid baseline ref');
 const old=JSON.parse(execFileSync('git',['show',`${ref}:${catalogPath}`],{cwd:root,encoding:'utf8'}));
 if(old.schema_version===1)return old;
 // One-time migration: trust the approved immutable proposal for numbers, not working-tree assignments.
 const initial=JSON.parse(execFileSync('git',['show',`${ref}:docs/archive/video-id-initial-proposal/video_ids.json`],{cwd:root,encoding:'utf8'}));
 const rows=[...old.themes,{id:'system-guide',video:'../videos/lr-system-guide.mp4'}];
 return {themes:rows.map(v=>{const number=initial.find(x=>`../videos/${x.file}`===v.video);ensure(number,'Unknown bootstrap media');return {id:v.id,video_id:number.id,revision:1,status:'reserved'};})};
}
