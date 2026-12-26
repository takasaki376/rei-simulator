import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const task='tasks/finish/v2-svg-align-42-transfers_new.md';
assert.ok(fs.existsSync(task),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-42-transfers_new.md'),'task no longer at root');
const body=fs.readFileSync(task,'utf8');
for(const s of ['- [x] **N01','- [x] **N02','- [x] **N03','実施記録','ui/finish','移動済み'])assert.ok(body.includes(s),'task record: '+s);
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');
assert.ok(index.includes('(finish/v2-svg-align-42-transfers_new.md)'),'index points to finish');
assert.ok(JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8')).screens?.some?.(x=>x.file==='tasks/finish/v2-svg-align-42-transfers_new.md')??fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8').includes('"file": "tasks/finish/v2-svg-align-42-transfers_new.md"'),'index json points to finish');
const design=fs.readFileSync('src/v2/screens/42-prepayment/PrepaymentDesignPage.tsx','utf8');
for(const s of ['候補はこの購入計画に登録した物件です','候補は返済先を除く、この購入計画に登録した物件です','返済期限（完済予定）は変えず','v2-prepayment-add'])assert.ok(design.includes(s),'design page: '+s);
const live=fs.readFileSync('src/v2/screens/42-prepayment/Prepayment42DataPage.tsx','utf8');
for(const s of ['返済期限（完済予定）は変えず','v2-prepayment-add','有効な変更は自動保存されます','キャンセルは保存済みデータを再読込し'])assert.ok(live.includes(s),'live page: '+s);
const css=fs.readFileSync('src/v2/common/styles/v2.css','utf8');
for(const s of ['.v2-prepayment-candidate-hint{display:block','.v2-prepayment-card .v2-input-wrap.readonly{background:#eef6f1}','.v2-prepayment-breakdown>summary::after','.v2-prepayment-page>.v2-prepayment-add{margin-bottom:24px}','.v2-prepayment-page{margin-inline:8px}','.v2-prepayment-page>.v2-actions .v2-button{width:auto}'])assert.ok(css.includes(s),'css: '+s);
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('42 `/v2/purchase-plan/transfers`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面42：繰上返済・資金充当'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面42のN01〜N03'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-42-transfers_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/prepayment42-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen42 completion: task/index/implementation/document references and '+links+' document links. SVG ui/finish move not performed (ui/ excluded). '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
