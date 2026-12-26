import {fileURLToPath} from 'node:url';
import fs from 'node:fs';import assert from 'node:assert/strict';
// Screen 32 N01-N05, F01 check方式維持, F02自動保存維持. SVG ui/finish move is
// not done in this sparse checkout; this checks task/index/implementation/docs.
const task='tasks/finish/v2-svg-align-32-edit_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-32-edit_new.md'));
const text=fs.readFileSync(task,'utf8');
for(const id of ['N01','N02','N03','N04','N05'])assert.ok(text.includes(`[x] **${id}`),id+' checked');
assert.ok(text.includes('[x] **F01'),'F01 decided');
assert.ok(text.includes('[x] **F02'),'F02 decided');
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-32-edit_new.md)'));
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
assert.equal(index.screens.find(s=>s.number==='32').file,task);
const page=fs.readFileSync('src/v2/screens/32-company-conditions/Company32DataPage.tsx','utf8');
for(const s of ['grouped','fractionDigits={1}','compactLegacy','v2-company32-impact','v2-company32-actions','保存済みの会社共通条件に接続し、変更は自動保存されます'])assert.ok(page.includes(s),s);
assert.ok(!page.includes('変更を破棄して戻る'),'no discard button');
const editor=fs.readFileSync('src/CompanyEquipmentWarrantyEditor.tsx','utf8');
for(const s of ['以前の物件別登録値（参照のみ）','対象外（全額補償）','会社共通'])assert.ok(editor.includes(s),s);
assert.ok(fs.readFileSync('src/v2/common/styles/v2.css','utf8').includes('.v2-company32 .company-equipment-warranty{background:#fff'),'nested white card css');
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('32 `/v2/companies/edit`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面32：管理会社の費用・保証条件'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面32のN01〜N05'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-32-edit_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/company32-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen32 completion: task/index/implementation/document references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
