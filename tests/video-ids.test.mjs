import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {root,loadCurrent,loadBaseline,validateCatalog,records,verifyFiles,nextVideoId,portalListed,canGuide} from '../scripts/video-registry.mjs';
import {exportData,exportVideoIds} from '../scripts/export-video-ids.mjs';
const catalog=await loadCurrent(),clone=()=>structuredClone(catalog);
test('20 approved IDs retain existing learning identities, paths and order',async()=>{
 const initial=JSON.parse(await readFile(new URL('../docs/archive/video-id-initial-proposal/video_ids.json',import.meta.url),'utf8'));
 assert.equal(records(catalog).length,20);assert.equal(catalog.themes.length,19);
 for(const expected of initial)assert.equal(records(catalog).find(x=>x.video.endsWith('/'+expected.file)).video_id,expected.id);
 const baseline=await loadBaseline();assert.doesNotThrow(()=>validateCatalog(catalog,baseline));
 await verifyFiles(catalog);
 for(const v of records(catalog)){assert.equal(v.revision,1);assert.deepEqual(v.topic_ids,[]);assert.equal(v.ai_guidance.enabled,false);}
});
test('multiple topic IDs and empty topic IDs work; malformed or duplicate topics fail',()=>{
 const c=clone();c.themes[0].topic_ids=['opaque-topic-one','opaque-topic-two'];assert.doesNotThrow(()=>validateCatalog(c,catalog));
 for(const value of [['a','a'],[''],[' x '],{},[5]]){c.themes[0].topic_ids=value;assert.throws(()=>validateCatalog(c,catalog),/topic_ids/);}
});
test('duplicate numbers, IDs, malformed numbers and invalid revisions fail',()=>{
 for(const [field,value] of [['video_id','DAY-01'],['id','checkin'],['video_id','DAY-00'],['revision',0],['revision',1.5]]){
  const c=clone();c.themes[0][field]=value;assert.throws(()=>validateCatalog(c,catalog));
 }
});
test('history rejects removal, reassignment, renumbering, URL changes and revision rollback',()=>{
 const cases=[c=>c.themes.shift(),c=>c.themes[0].video_id='DAY-05',c=>c.themes[0].id='different',c=>c.themes[0].detail_page='v2/basics/different.html',c=>c.themes[0].video='../videos/lr-different.mp4'];
 for(const edit of cases){const c=clone();edit(c);assert.throws(()=>validateCatalog(c,catalog));}
 const previous=clone();previous.themes[0].revision=2;assert.throws(()=>validateCatalog(catalog,previous),/Revision decreased/);
});
test('media replacement increments revision and actual media hash is verified',async()=>{
 const c=clone();c.themes[0].media_sha256='a'.repeat(64);assert.throws(()=>validateCatalog(c,catalog),/revision increment/);
 c.themes[0].revision=2;assert.doesNotThrow(()=>validateCatalog(c,catalog));await assert.rejects(()=>verifyFiles(c),/hash mismatch/);
});
test('retired numbers remain recorded, unlisted, unavailable to AI and cannot be reactivated',()=>{
 const c=clone();Object.assign(c.themes[0],{status:'retired',ready:false,retiredAt:'2026-12-24',reason:'Replaced'});
 validateCatalog(c,catalog);assert.equal(portalListed(c.themes[0]),false);
 assert.equal(exportData(c).videos.find(v=>v.video_id==='DAY-02').detail_page_url,null);
 assert.throws(()=>validateCatalog(catalog,c),/reused/);
 c.themes[0].ready=true;assert.throws(()=>validateCatalog(c,catalog),/ready/);
});
test('allocation includes reservations and cancellations and supports numbers above 99',()=>{
 const c=clone();assert.equal(nextVideoId(c,'LES'),'LES-09');
 c.videoIdReservations.push({id:'future-topic',video_id:'LES-09',revision:1,status:'reserved'});validateCatalog(c,catalog);assert.equal(nextVideoId(c,'LES'),'LES-10');
 const reserved=structuredClone(c);c.videoIdReservations[0].status='cancelled';validateCatalog(c,reserved);
 assert.throws(()=>validateCatalog(reserved,c),/reused/);
 c.videoIdReservations[0].video_id='LES-99';assert.equal(nextVideoId(c,'LES'),'LES-100');
 assert.throws(()=>validateCatalog(c,reserved),/removed/);
});
test('reservation is consumed only by the same learning ID and number',()=>{
 const prev=clone(),c=clone();prev.themes=prev.themes.filter(x=>x.id!=='nyuukai-talk');prev.videoIdReservations.push({id:'nyuukai-talk',video_id:'LES-08',revision:1,status:'reserved'});
 validateCatalog(c,prev);c.themes.find(x=>x.id==='nyuukai-talk').id='another';assert.throws(()=>validateCatalog(c,prev),/reassigned/);
});
test('AI policy is denied by default and checks audience, publication, access and explicit context',()=>{
 const c=clone(),v=c.themes.find(x=>x.id==='hikitsugi');assert.equal(canGuide(v,{audience:'instructor',context:'instructor_handover'}),false);
 v.ai_guidance.enabled=true;validateCatalog(c,catalog);
 assert.equal(canGuide(v,{audience:'instructor'}),false);assert.equal(canGuide(v,{audience:'customer',context:'instructor_handover'}),false);
 assert.equal(canGuide(v,{audience:'instructor',context:'instructor_handover'}),true);
 v.ready=false;assert.equal(canGuide(v,{audience:'instructor',context:'instructor_handover'}),false);assert.throws(()=>validateCatalog(c,catalog),/AI guidance unavailable/);
 v.ready=true;v.access.visibility='protected';v.access.required_roles=['instructor'];assert.equal(canGuide(v,{audience:'instructor',context:'instructor_handover'}),false);assert.throws(()=>validateCatalog(c,catalog));
});
test('generated export is current and includes the integration contract for all 20 records',async()=>{
 const d=await exportVideoIds({check:true});assert.equal(d.videos.length,20);assert.equal(d.schema_version,1);
 for(const v of d.videos)for(const k of ['video_id','learning_id','topic_ids','title','audiences','access','duration_seconds','detail_page_url','thumbnail_url','revision','status','portal_listed','ai_guidance'])assert.ok(Object.hasOwn(v,k),k);
 assert.equal(d.videos.find(x=>x.video_id==='SYS-01').detail_page_url,'https://syoshinsya-dance-school-web.github.io/lr-portal/v2/basics/index.html');
 assert.equal(d.videos.find(x=>x.video_id==='OUT-01').ai_guidance.mode,'context_only');
});
test('registry-based page generator leaves current rendered pages unchanged',async()=>{
 for(const file of ['basics/index.html','basics/tasks.html','basics/lesson-guide.html','new/index.html']){
  const committed=execFileSync('git',['show',`2a0883c:${file}`],{cwd:root});assert.deepEqual(await readFile(new URL(file,root)),committed,file);
 }
});
