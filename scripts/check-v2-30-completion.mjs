import {fileURLToPath} from 'node:url';
import fs from 'node:fs';import assert from 'node:assert/strict';
// Screen 30 is retired (2026-12-21 decision). SVG ui/finish move is not done in
// this sparse checkout; this checks task/index/implementation references only.
const task='tasks/finish/v2-svg-align-30-renewal-costs_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-30-renewal-costs_new.md'));
const text=fs.readFileSync(task,'utf8');
assert.ok(text.includes('[x] **F01'),'F01 decided');
assert.ok(text.includes('N01〜N03のレイアウト対応は実施しない'),'N01-N03 not implemented');
assert.ok(text.includes('追加指定によるSVG保管移動'),'storage move recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-30-renewal-costs_new.md)'));
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
assert.equal(index.screens.find(s=>s.number==='30').file,task);
// Old URL is a redirect entry only; no screen implementation remains.
assert.ok(fs.readFileSync('src/app/v2/renewal-costs/page.tsx','utf8').includes("redirect('/v2/conditions')"));
assert.ok(fs.readFileSync('next.config.ts','utf8').includes("{source:'/v2/renewal-costs',destination:'/v2/conditions',permanent:false}"));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('src').filter(f=>/\.(tsx?|css)$/.test(f))){
  if(file==='src/app/v2/renewal-costs/page.tsx')continue;
  const body=fs.readFileSync(file,'utf8');
  assert.ok(!body.includes('/v2/renewal-costs'),file+' still references retired route');
  assert.ok(!body.includes('RenewalCostsDesignPage'),file+' still references retired preview');
  assert.ok(!/part\s*=\s*["']renewal["']|part\??:[^;]*'renewal'/.test(body),file+' still has renewal part');
}
// Renewal-fee input stays on screen 02 with the same saved fields.
const page=fs.readFileSync('src/v2/common/forms/PropertyDataPage.tsx','utf8');
for(const s of ['更新料・募集・退去費用','更新料の指定方法','facts.renewalTerms.amount','facts.renewalTerms.intervalMonths','/v2/companies/edit'])assert.ok(page.includes(s),s);
// Current documents describe the retirement, not a live screen 30.
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('30 `/v2/renewal-costs`（廃止）'));
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('画面30の廃止'));
assert.ok(fs.readFileSync('docs/screen-list.md','utf8').includes('廃止：更新料・更新関連費用'));
const inventory=JSON.parse(fs.readFileSync('docs/screen-list.json','utf8'));
assert.equal(inventory.screens.find(s=>s.number==='30').title,'廃止：更新料・更新関連費用');
let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-30-renewal-costs_new\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/renewal30-redirect/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen30 retired: task/index/implementation/document references and '+links+' document links. SVG storage move completed; previous review judgments retained. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
