import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {visibleCategories} from '../scripts/build-learning.mjs';

test('the three-category map remains visible with zero or one delivered video', async () => {
 const catalog = JSON.parse(await readFile(new URL('../content/learning-catalog.json',import.meta.url),'utf8'));
 const titles=['日々やること','レッスン','生徒に聞かれるし間違えてはいけないこと'];
 assert.deepEqual(visibleCategories(catalog).map(c=>c.title),titles);
 assert.deepEqual(visibleCategories({...catalog,themes:[]}).map(c=>c.title),titles);
 for(const category of catalog.categories) {
  const html=await readFile(new URL(`../basics/${category.id}.html`,import.meta.url),'utf8');
  assert.equal((html.match(/class="pending-topics"/g)||[]).length,category.preview ? 1 : 0);
  assert.doesNotMatch(html,/pending-card|準備中/);
 }
});
