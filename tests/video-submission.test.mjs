import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {videoSubmissionItems,SAITAMA_VIDEO_URL} from '../video-submission.mjs';
const data=JSON.parse(await readFile(new URL('../portal-data.json',import.meta.url),'utf8'));
const today=data.categories.find(c=>c.id==='today');
test('published setting enables Saitama while disabled or invalid settings preserve the existing entries',()=>{
 assert.equal(data.videoSubmission.saitamaEnabled,true);
 assert.equal(data.videoSubmission.osakaEnabled,true);
 assert.equal(data.videoSubmission.tokyoEnabled,true);
 assert.equal(data.videoSubmission.chibaEnabled,true);
 assert.equal(data.videoSubmission.aichiEnabled,true);
 assert.equal(data.videoSubmission.kyotoEnabled,true);
 assert.equal(data.videoSubmission.hyogoEnabled,true);
 assert.equal(data.videoSubmission.fukuokaEnabled,true);
 assert.strictEqual(videoSubmissionItems(today.items,{saitamaEnabled:false}),today.items);
 for(const setting of [undefined,{},null,{saitamaEnabled:'true'},{saitamaEnabled:1}])assert.strictEqual(videoSubmissionItems(today.items,setting),today.items);
});
test('published enabled branches use the live selection portal and leave every other card unchanged',()=>{
 const before=structuredClone(data),items=videoSubmissionItems(today.items,data.videoSubmission);
 assert.equal(items.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉・愛知・京都・兵庫・福岡の動画提出');
 assert.match(items.find(i=>i.id==='t-2-saitama').desc,/Googleログイン不要/);
 assert.equal(items.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 const legacy=items.find(i=>i.id==='t-2');
 assert.equal(legacy.title,'【提出】その他の支部のレッスン動画');
 assert.match(legacy.desc,/埼玉・大阪・東京・千葉・愛知・京都・兵庫・福岡以外/);
 assert.equal(legacy.url,today.items.find(i=>i.id==='t-2').url);
 assert.equal(legacy.type,'form');
 for(const category of data.categories.filter(c=>c.id!=='today'))assert.deepEqual(videoSubmissionItems(category.items,data.videoSubmission),category.items);
 assert.deepEqual(data,before);
});
test('Osaka rollback preserves Saitama and independently disabled branches remain on the original form',()=>{
 const saitama=videoSubmissionItems(today.items,{saitamaEnabled:true,osakaEnabled:false});
 assert.equal(saitama.find(i=>i.id==='t-2-saitama').title,'埼玉の動画提出');
 assert.match(saitama.find(i=>i.id==='t-2').desc,/埼玉以外/);
 const osaka=videoSubmissionItems(today.items,{saitamaEnabled:false,osakaEnabled:true});
 assert.equal(osaka.find(i=>i.id==='t-2-saitama').title,'大阪の動画提出');
 assert.match(osaka.find(i=>i.id==='t-2').desc,/大阪以外/);
 for(const osakaEnabled of [false,'true',1,[],{}])assert.strictEqual(videoSubmissionItems(today.items,{osakaEnabled}),today.items);
 assert.strictEqual(videoSubmissionItems(today.items,{saitamaEnabled:false,osakaEnabled:false}),today.items);
});
test('enabled setting splits only the existing video entry into production Saitama and the unchanged legacy form',()=>{
 const original=structuredClone(today.items),items=videoSubmissionItems(today.items,{saitamaEnabled:true});
 assert.equal(items.length,today.items.length+1);
 const saitama=items.find(i=>i.id==='t-2-saitama'),legacy=items.find(i=>i.id==='t-2');
 assert.equal(saitama.url,SAITAMA_VIDEO_URL);assert.equal(saitama.type,'link');
 assert.equal(legacy.url,original.find(i=>i.id==='t-2').url);assert.equal(legacy.type,'form');
 assert.deepEqual(items.filter(i=>!i.id.startsWith('t-2')),original.filter(i=>i.id!=='t-2'));
 assert.deepEqual(today.items,original);
 assert.ok(!items.some(i=>i.url.includes('dev-20260824')||i.url.includes('/_staging')||i.url.includes('/__ops')));
});
test('rollback restores the original one-button entry without routing existing or in-flight submissions',()=>{
 const active=videoSubmissionItems(today.items,{saitamaEnabled:true});assert.equal(active.filter(i=>i.id.startsWith('t-2')).length,2);
 const stopped=videoSubmissionItems(today.items,{saitamaEnabled:false});assert.strictEqual(stopped,today.items);
 assert.equal(stopped.filter(i=>i.id.startsWith('t-2')).length,1);
});

test('Tokyo can be disabled independently and invalid values never enable it',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true};
 for(const tokyoEnabled of [false,undefined,'true',1,[],{}]){
  const items=videoSubmissionItems(today.items,{...baseline,tokyoEnabled});
  assert.equal(items.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪の動画提出');
  assert.match(items.find(i=>i.id==='t-2').desc,/埼玉・大阪以外/);
 }
 const onlyTokyo=videoSubmissionItems(today.items,{tokyoEnabled:true});
 assert.equal(onlyTokyo.find(i=>i.id==='t-2-saitama').title,'東京の動画提出');
 assert.equal(onlyTokyo.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(onlyTokyo.find(i=>i.id==='t-2').url,today.items.find(i=>i.id==='t-2').url);
});


test('Chiba rollout and rollback preserve the three active branches and every unrelated entry',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true,tokyoEnabled:true};
 const previous=videoSubmissionItems(today.items,baseline);
 for(const chibaEnabled of [false,undefined,'true',1,[],{}]){
  assert.deepEqual(videoSubmissionItems(today.items,{...baseline,chibaEnabled}),previous);
 }
 const active=videoSubmissionItems(today.items,{...baseline,chibaEnabled:true});
 assert.equal(active.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉の動画提出');
 assert.equal(active.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(active.find(i=>i.id==='t-2').url,previous.find(i=>i.id==='t-2').url);
 assert.deepEqual(active.filter(i=>!i.id.startsWith('t-2')),previous.filter(i=>!i.id.startsWith('t-2')));
 const only=videoSubmissionItems(today.items,{chibaEnabled:true});
 assert.equal(only.find(i=>i.id==='t-2-saitama').title,'千葉の動画提出');
 assert.equal(only.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
});


test('Aichi rollout and rollback preserve all four active branches and unrelated cards',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true,tokyoEnabled:true,chibaEnabled:true};
 const previous=videoSubmissionItems(today.items,baseline);
 for(const aichiEnabled of [false,undefined,null,'true',1,[],{}]){
  assert.deepEqual(videoSubmissionItems(today.items,{...baseline,aichiEnabled}),previous);
 }
 const active=videoSubmissionItems(today.items,{...baseline,aichiEnabled:true});
 assert.equal(active.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉・愛知の動画提出');
 assert.equal(active.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(active.find(i=>i.id==='t-2').url,previous.find(i=>i.id==='t-2').url);
 assert.equal(active.find(i=>i.id==='t-2').type,'form');
 assert.deepEqual(active.filter(i=>!i.id.startsWith('t-2')),previous.filter(i=>!i.id.startsWith('t-2')));
 for(const category of data.categories.filter(c=>c.id!=='today')){
  assert.deepEqual(videoSubmissionItems(category.items,{...baseline,aichiEnabled:true}),category.items);
 }
 const only=videoSubmissionItems(today.items,{aichiEnabled:true});
 assert.equal(only.find(i=>i.id==='t-2-saitama').title,'愛知の動画提出');
 assert.equal(only.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
});


test('Kyoto rollout and rollback preserve the five active branches and every other card',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true,tokyoEnabled:true,chibaEnabled:true,aichiEnabled:true};
 const previous=videoSubmissionItems(today.items,baseline);
 for(const kyotoEnabled of [false,undefined,null,'true',1,[],{}]){
  assert.deepEqual(videoSubmissionItems(today.items,{...baseline,kyotoEnabled}),previous);
 }
 const active=videoSubmissionItems(today.items,{...baseline,kyotoEnabled:true});
 assert.equal(active.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉・愛知・京都の動画提出');
 assert.equal(active.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(active.find(i=>i.id==='t-2').url,previous.find(i=>i.id==='t-2').url);
 assert.equal(active.find(i=>i.id==='t-2').type,'form');
 assert.deepEqual(active.filter(i=>!i.id.startsWith('t-2')),previous.filter(i=>!i.id.startsWith('t-2')));
 for(const category of data.categories.filter(c=>c.id!=='today')){
  assert.deepEqual(videoSubmissionItems(category.items,{...baseline,kyotoEnabled:true}),category.items);
 }
 const only=videoSubmissionItems(today.items,{kyotoEnabled:true});
 assert.equal(only.find(i=>i.id==='t-2-saitama').title,'京都の動画提出');
 assert.equal(only.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
});


test('Hyogo rollout and rollback preserve all six branches and unrelated cards',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true,tokyoEnabled:true,chibaEnabled:true,aichiEnabled:true,kyotoEnabled:true};
 const previous=videoSubmissionItems(today.items,baseline);
 for(const hyogoEnabled of [false,undefined,null,'true',1,[],{}]){
  assert.deepEqual(videoSubmissionItems(today.items,{...baseline,hyogoEnabled}),previous);
 }
 const active=videoSubmissionItems(today.items,{...baseline,hyogoEnabled:true});
 assert.equal(active.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉・愛知・京都・兵庫の動画提出');
 assert.equal(active.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(active.find(i=>i.id==='t-2').url,previous.find(i=>i.id==='t-2').url);
 assert.equal(active.find(i=>i.id==='t-2').type,'form');
 assert.deepEqual(active.filter(i=>!i.id.startsWith('t-2')),previous.filter(i=>!i.id.startsWith('t-2')));
 for(const category of data.categories.filter(c=>c.id!=='today')){
  assert.deepEqual(videoSubmissionItems(category.items,{...baseline,hyogoEnabled:true}),category.items);
 }
 const only=videoSubmissionItems(today.items,{hyogoEnabled:true});
 assert.equal(only.find(i=>i.id==='t-2-saitama').title,'兵庫の動画提出');
 assert.equal(only.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
});


test('Fukuoka rollout and rollback preserve all seven branches and unrelated cards',()=>{
 const baseline={saitamaEnabled:true,osakaEnabled:true,tokyoEnabled:true,chibaEnabled:true,aichiEnabled:true,kyotoEnabled:true,hyogoEnabled:true};
 const previous=videoSubmissionItems(today.items,baseline);
 for(const fukuokaEnabled of [false,undefined,null,'true',1,[],{}])assert.deepEqual(videoSubmissionItems(today.items,{...baseline,fukuokaEnabled}),previous);
 const active=videoSubmissionItems(today.items,{...baseline,fukuokaEnabled:true});
 assert.equal(active.find(i=>i.id==='t-2-saitama').title,'埼玉・大阪・東京・千葉・愛知・京都・兵庫・福岡の動画提出');
 assert.equal(active.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
 assert.equal(active.find(i=>i.id==='t-2').url,previous.find(i=>i.id==='t-2').url);
 assert.equal(active.find(i=>i.id==='t-2').type,'form');
 assert.deepEqual(active.filter(i=>!i.id.startsWith('t-2')),previous.filter(i=>!i.id.startsWith('t-2')));
 for(const category of data.categories.filter(c=>c.id!=='today'))assert.deepEqual(videoSubmissionItems(category.items,{...baseline,fukuokaEnabled:true}),category.items);
 const only=videoSubmissionItems(today.items,{fukuokaEnabled:true});
 assert.equal(only.find(i=>i.id==='t-2-saitama').title,'福岡の動画提出');
 assert.equal(only.find(i=>i.id==='t-2-saitama').url,SAITAMA_VIDEO_URL);
});
