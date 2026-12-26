import fs from 'node:fs';import assert from 'node:assert/strict';
// SVG ui/finish moves are intentionally not done in this sparse checkout;
// this check covers the task record and document links only.
const task='tasks/finish/v2-svg-align-23-income-details_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-23-income-details_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=4;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('ui/finish移動は未実施'));
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-23-income-details_new.md)'));
assert.ok(fs.readFileSync('src/v2/screens/23-income-details/Income23Page.tsx','utf8').includes('MoneyClassificationPanel'));
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/income23-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen23: task/index/implementation references. SVG ui/finish move not done (sparse checkout). '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
