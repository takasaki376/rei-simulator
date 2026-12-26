import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const task='tasks/finish/v2-svg-align-44-statements_new.md';
assert.ok(fs.existsSync(task),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-44-statements_new.md'),'task no longer at root');
const body=fs.readFileSync(task,'utf8');
for(const s of ['- [x] **N01','- [x] **N02','- [x] **N03','- [x] **N04','- [x] **N05','実施記録','ui/finish','移動済み'])assert.ok(body.includes(s),'task record: '+s);
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');
assert.ok(index.includes('(finish/v2-svg-align-44-statements_new.md)'),'index points to finish');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8').includes('"file": "tasks/finish/v2-svg-align-44-statements_new.md"'),'index json points to finish');
const live=fs.readFileSync('src/v2/screens/44-plan-statements/PlanStatements44DataPage.tsx','utf8');
for(const s of ['← 購入計画へ戻る','v2-plan44-nav','label="表示年"','label="表示区分"','PlanMoneySummary','hideZeroLines','v2-plan44-target','年の状態','v2-plan44-state-select','data-expanded-properties','v2-plan44-annual-table','v2-plan44-property-meta','v2-plan44-negative','通常の運用収支','label="Excel用にコピー"','minimumFractionDigits:1','毎月の運用収支','定期・一時的な収支','本業税効果込み（参考）'])assert.ok(live.includes(s),'live page: '+s);
assert.ok(live.indexOf('<PlanMoneySummary')<live.indexOf('v2-plan44-target'),'money summary before target band');
const css=fs.readFileSync('src/v2/common/styles/v2.css','utf8');
for(const s of ['.v2-plan44 .v2-plan44-nav{align-items:center;gap:24px;padding:14px 18px;flex-wrap:nowrap;overflow-x:auto;background:#fff}','.v2-plan44-annual-table{max-height:420px;overflow:auto}','.v2-plan44-negative{color:#b52d24}','.v2-plan44-state-select{display:flex'])assert.ok(css.includes(s),'css: '+s);
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('44 `/v2/purchase-plan/statements`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面44：購入計画の年次・財務明細'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面44のN01〜N05'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-44-statements_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/statements44-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen44 completion: task/index/implementation/document references and '+links+' document links. SVG ui/finish move not performed (ui/ excluded). '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
