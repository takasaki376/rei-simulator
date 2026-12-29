import {fileURLToPath} from 'node:url';
import fs from 'node:fs';import assert from 'node:assert/strict';
// Screen 51 is retired (2026-12-21 decision). SVG ui/finish move is not done in
// this sparse checkout; this checks task/index/implementation references only.
const task='tasks/finish/v2-svg-align-51-sale-applied_new.md';
assert.ok(fs.existsSync(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-51-sale-applied_new.md'));
const text=fs.readFileSync(task,'utf8');
assert.ok(text.includes('[x] **F01'),'F01 decided');
assert.ok(text.includes('N01のレイアウト対応は実施しない'),'N01 not implemented');
assert.ok(text.includes('ui/finish移動は未実施'),'SVG move not done recorded');
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-51-sale-applied_new.md)'));
const index=JSON.parse(fs.readFileSync('tasks/v2-svg-alignment-index.json','utf8'));
assert.equal(index.screens.find(s=>s.number==='51').file,task);
// Old URL is a redirect entry only; no screen implementation remains.
assert.ok(fs.readFileSync('src/app/v2/sale-applied/page.tsx','utf8').includes("redirect('/v2')"));
assert.ok(fs.readFileSync('next.config.ts','utf8').includes("{source:'/v2/sale-applied',destination:'/v2',permanent:false}"));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
for(const file of walk('src').filter(f=>/\\.(tsx?|css)$/.test(f))){
  if(file==='src/app/v2/sale-applied/page.tsx')continue;
  const body=fs.readFileSync(file,'utf8');
  assert.ok(!body.includes('/v2/sale-applied'),file+' still references retired route');
  assert.ok(!body.includes('appliedPreview'),file+' still references retired preview');
}
// Reference-price display and the preview confirmation flow stay intact.
assert.ok(fs.readFileSync('src/v2/screens/50-sale-confirmation/SaleConfirmation.tsx','utf8').includes("router.push('/v2?preview=design')"));
assert.ok(fs.readFileSync('src/v2/screens/28-sale-basis/SaleBasis28Page.tsx','utf8').includes('/v2/sale-reference/confirm'));
assert.ok(fs.readFileSync('src/v2/screens/12-sale-reference/Model12Layout.tsx','utf8').includes('この価格を想定売却価格へ反映'));
// Current documents describe the retirement, not a live screen 51.
assert.ok(fs.readFileSync('doc/current-screen-specification.md','utf8').includes('51 `/v2/sale-applied`（廃止）'));
assert.ok(fs.readFileSync('docs/requirements-and-specification.md','utf8').includes('画面51の廃止'));
assert.ok(fs.readFileSync('docs/screen-list.md','utf8').includes('廃止：参考価格の反映後'));
const inventory=JSON.parse(fs.readFileSync('docs/screen-list.json','utf8'));
assert.equal(inventory.screens.find(s=>s.number==='51').title,'廃止：参考価格の反映後');
let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\\]\\((<[^>]+>|[^)\\s]+)\\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/v2-svg-align-51-sale-applied_new\\.md$/.test(link))continue;assert.ok(fs.existsSync(fileURLToPath(new URL(link,'file:///'+process.cwd()+'/'+file))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/sale51-deletion/verification.json','utf8'));for(const width of [1440,480])assert.ok(verification.records.some(v=>v.name==='initial'&&v.width===width&&v.file),'initial'+width);}
console.log('PASS screen51 retired: task/index/implementation/document references and '+links+' document links. SVG ui/finish move not done (sparse checkout). '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
