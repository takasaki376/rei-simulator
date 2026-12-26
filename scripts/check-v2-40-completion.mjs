import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const task='tasks/finish/v2-svg-align-40-plans_new.md';
assert.ok(fs.existsSync(task),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-40-plans_new.md'),'task no longer at root');
const body=fs.readFileSync(task,'utf8');
for(const s of ['- [x] **N01','- [x] **N02','- [x] **N03','実施記録','ui/finish'])assert.ok(body.includes(s),'task record: '+s);
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');
assert.ok(index.includes('(finish/v2-svg-align-40-plans_new.md)'),'index points to finish');
const page=fs.readFileSync('src/v2/screens/40-plan-management/PlanManagement40Page.tsx','utf8');
assert.ok(!page.includes('更新日')&&!page.includes('未記録'),'no update-date column or fabricated date');
assert.ok(page.includes('プランを切り替えても、物件の基本条件は共通です'),'common-conditions band');
const css=fs.readFileSync('src/v2/common/styles/v2.css','utf8');
for(const s of ['.v2-plan40-actions{flex-direction:column','.v2-plan40-table-scroll{overflow-x:scroll','th:nth-child(1){width:396px}'])assert.ok(css.includes(s),'css: '+s);
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('40 `/v2/purchase-plan/plans`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面40：購入プランを管理'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面40のN01〜N03'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-40-plans_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/plans40-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen40 completion: task/index/implementation/document references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
