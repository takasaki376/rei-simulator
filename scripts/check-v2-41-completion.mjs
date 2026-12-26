import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const task='tasks/finish/v2-svg-align-41-property_new.md';
assert.ok(fs.existsSync(task),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-41-property_new.md'),'task no longer at root');
const body=fs.readFileSync(task,'utf8');
for(const s of ['- [x] **N01','- [x] **N02','- [x] **N03','実施記録','ui/finish','480'])assert.ok(body.includes(s),'task record: '+s);
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');
assert.ok(index.includes('(finish/v2-svg-align-41-property_new.md)'),'index points to finish');
const page=fs.readFileSync('src/v2/screens/41-plan-property/PlanProperty41Page.tsx','utf8');
for(const s of ['v2-plan41-label-row','登録済みの売却条件に戻す','登録値に戻す','内訳は、頭金','内訳は登録されていません','この購入計画だけの設定','個別物件の入力値は参照し、計画固有の変更は分けて保存します'])assert.ok(page.includes(s),'page: '+s);
const css=fs.readFileSync('src/v2/common/styles/v2.css','utf8');
for(const s of ['.v2-plan41-label-row{display:flex','.v2-plan41-scope{display:flex','.v2-plan-property41>.v2-actions{flex-direction:column'])assert.ok(css.includes(s),'css: '+s);
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('41 `/v2/purchase-plan/property`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面41：購入計画の物件条件'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面41のN01〜N03'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-41-property_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/property41-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen41 completion: task/index/implementation/document references and '+links+' document links. SVG storage move completed; previous review judgments retained; 480 source not received. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
