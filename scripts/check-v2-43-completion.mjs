import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const task='tasks/finish/v2-svg-align-43-repayment-comparison_new.md';
assert.ok(fs.existsSync(task),'task moved to finish');
assert.ok(!fs.existsSync('tasks/v2-svg-align-43-repayment-comparison_new.md'),'task no longer at root');
const body=fs.readFileSync(task,'utf8');
for(const s of ['- [x] **N01','- [x] **N02','- [x] **N03','- [x] **N04','実施記録','ui/finish','移動済み'])assert.ok(body.includes(s),'task record: '+s);
const index=fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8');
assert.ok(index.includes('(finish/v2-svg-align-43-repayment-comparison_new.md)'),'index points to finish');
assert.ok(JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8')).screens?.some?.(x=>x.file==='tasks/finish/v2-svg-align-43-repayment-comparison_new.md')??fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8').includes('"file": "tasks/finish/v2-svg-align-43-repayment-comparison_new.md"'),'index json points to finish');
const live=fs.readFileSync('src/v2/screens/43-repayment-comparison/RepaymentComparison43DataPage.tsx','utf8');
for(const s of ['label="表示年"','v2-compare43-nav','PlanMoneySummary','hideZeroLines','返済額軽減型では翌月から通常返済額が減り','保存済みの入力条件に基づく概算です','minimumFractionDigits:1'])assert.ok(live.includes(s),'live page: '+s);
assert.ok(!live.includes('期間短縮型'),'no period-shortening explanation');
assert.ok(live.indexOf('<PlanMoneySummary')<live.indexOf('v2-compare43-metrics'),'money summary before metrics');
const css=fs.readFileSync('src/v2/common/styles/v2.css','utf8');
for(const s of ['.v2-compare43-year select{width:100%}','.v2-compare43 .v2-compare43-nav{align-items:center;gap:24px;padding:14px 18px;flex-wrap:nowrap;overflow-x:auto;background:#fff}','min-width:806px','min-width:860px'])assert.ok(css.includes(s),'css: '+s);
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('43 `/v2/purchase-plan/repayment-comparison`'),'current spec row');
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('## 画面43：繰上返済あり・なし比較'),'requirements section');
assert.ok(fs.readFileSync('doc/README.md','utf8').includes('画面43のN01〜N04'),'readme entry');
let links=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('tasks').filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-43-repayment-comparison_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/repayment43-alignment/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen43 completion: task/index/implementation/document references and '+links+' document links. SVG ui/finish move not performed (ui/ excluded). '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
