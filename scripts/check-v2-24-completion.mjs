import fs from 'node:fs';import assert from 'node:assert/strict';
// SVG ui/finish moves are intentionally not done in this sparse checkout.
const task='tasks/finish/v2-svg-align-24-scenario-settings_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-24-scenario-settings_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=6;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('ui/finish移動は未実施'));
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-24-scenario-settings_new.md)'));
const page=fs.readFileSync('src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx','utf8');
for(const s of ['calculateV2PropertyResults','この期間の適用結果を確認','編集中'])assert.ok(page.includes(s),s);
assert.ok(fs.readFileSync('src/v2/screens/24-scenario-settings/Scenario24Frame.tsx','utf8').includes('MoneyClassificationPanel'));
const verification=JSON.parse(fs.readFileSync('tmp/scenario24-alignment/verification.json','utf8'));
for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);
console.log('PASS screen24 completion: task/index/implementation references and screenshot records. SVG ui/finish move not done (sparse checkout).');
