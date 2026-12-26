import fs from 'node:fs';import assert from 'node:assert/strict';
// SVG ui/finish moves are intentionally not done in this sparse checkout;
// this check covers the task record and document links only.
const task='tasks/finish/v2-svg-align-22-cf_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-22-cf_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=5;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('[x] **F01')&&text.includes('[x] **F02'));
assert.ok(text.includes('SVGのui/finish移動は未実施'));
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-22-cf_new.md)'));
assert.ok(fs.existsSync('src/v2/screens/22-cf/Cf22Page.tsx')&&fs.existsSync('src/v2/screens/22-cf/cf22Model.ts'));
assert.ok(fs.readFileSync('src/v2/common/data/DataPages.tsx','utf8').includes('Cf22Page'));
const verification=JSON.parse(fs.readFileSync('tmp/cf22-alignment/verification.json','utf8'));
for(const width of [1440,480])for(const name of ['initial','unavailable'])assert.ok(verification.records.some(v=>v.name===name&&v.width===width&&v.file),name+width);
console.log('PASS screen22: task checks and finish location, index link, implementation entry, screenshot records. SVG ui/finish move not performed (sparse checkout).');
