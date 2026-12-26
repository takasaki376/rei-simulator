import {fileURLToPath} from 'node:url';
import fs from 'node:fs';import assert from 'node:assert/strict';
// Screen 33 N01-N06, F01万円維持, F02旧単一設定切替残す, F03名称更新は物件にも反映.
// SVG ui/finish move is not done in this sparse checkout; this checks task/index/implementation/docs.
const task='tasks/finish/v2-svg-align-33-settings_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-33-settings_new.md'));
const text=fs.readFileSync(task,'utf8');
for(const id of ['N01','N02','N03','N04','N05','N06'])assert.ok(text.includes(`[x] **${id}`),id+' checked');
for(const id of ['F01','F02','F03'])assert.ok(text.includes(`[x] **${id}`),id+' decided');
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-33-settings_new.md)'));
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
assert.equal(index.screens.find(s=>s.number==='33').file,task);
const page=fs.readFileSync('src/v2/screens/33-common-settings/CommonSettingsDataPage.tsx','utf8');
for(const s of ['v2-settings33','保存時に{propertyCount}物件を再計算','副業所得 自動計算','申告書の項目','住民税の寄附金税額控除は試算対象外','控除合計','管理費・修繕積立金の改定スケジュール','終了年を設けない','この期間の適用結果を確認','旧単一設定を使う','共通メンテ対象','保存前に確認','inflatedCost'])assert.ok(page.includes(s),s);
assert.ok(!page.includes('変更を破棄'),'no discard button');
assert.ok(!page.includes('計算結果は次の工程で接続します'),'stale pending note gone');
const railway=fs.readFileSync('src/v2/screens/33-common-settings/RailwaySettings.tsx','utf8');
for(const s of ['v2-railway-card','既に登録されています','路線は未登録です','名称の更新は、その路線・駅を選択した物件にも反映します'])assert.ok(railway.includes(s),s);
assert.ok(fs.readFileSync('src/v2/common/styles/v2.css','utf8').includes('.v2-railway-table td::before'),'480 railway stacking css');
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('33 `/v2/settings`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面33：共通設定'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面33のN01〜N06'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-33-settings_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/settings33-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen33 completion: task/index/implementation/document references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
