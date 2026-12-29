import {referenceAvailableOrExternal} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const inventory=JSON.parse(fs.readFileSync('docs/screen-list.json','utf8'));
const manifest=JSON.parse(fs.readFileSync('docs/v2-design-sources.json','utf8'));
const routes=fs.readdirSync('src/app/v2',{recursive:true}).filter(f=>path.basename(f)==='page.tsx').map(f=>'/v2'+('/'+f.replaceAll('\\','/')).replace(/\/page\.tsx$/,'')).sort();
assert.deepEqual(inventory.screens.map(s=>s.route).sort(),routes);
for(const screen of inventory.screens){
 assert.ok(screen.number&&screen.title&&screen.summary&&screen.normal,screen.route);
 const source=manifest.screens.find(s=>s.route===screen.route);
 if(source){assert.equal(screen.svg,source.archive);assert.ok(screen.svg.startsWith('ui/finish/'));assert.ok(referenceAvailableOrExternal(screen.svg));}
 else{assert.equal(screen.route,'/v2/purchase-conditions');assert.equal(screen.svg,null);}
 for(const file of screen.variants)assert.ok(referenceAvailableOrExternal(file),file);
}
// 2026-12-29受領の購入計画関連SVG：索引と件数・ファイル名が一致すること（生成側でも検証）。
const planFiles=inventory.screens.flatMap(s=>s.planReceipt20261229??[]);
assert.equal(planFiles.length,52,'planReceipt20261229 total');
assert.equal(new Set(planFiles.map(f=>f.file)).size,52,'planReceipt20261229 unique');
for(const f of planFiles){assert.ok(f.file.startsWith('ui/')&&!f.file.startsWith('ui/finish/'),f.file);assert.ok(f.plannedScreen,f.file);}
assert.equal(inventory.purchasePlanReceipt20261229.total,53);
assert.ok(inventory.purchasePlanReceipt20261229.commonNote.startsWith('ui/'));
// ui/全体がsparse checkoutで除外されている環境では、ui直下参照の実在確認をSKIPする。
// ui/が存在する通常チェックアウトでは従来どおり厳密に確認する（finish配下は外部保管として常にSKIP可）。
const uiAbsent=!fs.existsSync('ui');
let uiSkipped=0;
const referenceOk=file=>{
 const target=path.resolve(file);
 if(uiAbsent&&target.startsWith(path.resolve('ui')+path.sep)&&!fs.existsSync(target)){uiSkipped++;return true;}
 return referenceAvailableOrExternal(file);
};
for(const f of [...planFiles.map(f=>f.file),inventory.purchasePlanReceipt20261229.commonNote])assert.ok(referenceOk(f),f);
let count=0;
for(const file of ['docs/screen-list.md','docs/requirements-and-specification.md','doc/README.md']){
 for(const match of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){
  let href=match[1].replace(/^<|>$/g,'');if(/^(https?:|mailto:|#)/.test(href))continue;
  href=decodeURIComponent(href).split(/[?#]/)[0];if(!href)continue;
  assert.ok(referenceOk(path.resolve(path.dirname(file),href)),file+' -> '+href);count++;
 }
}
console.log(`PASS ${routes.length} v2 routes, finish SVG references, 53 purchase-plan receipt SVGs and ${count} document links.`+(uiSkipped?` SKIP ${uiSkipped} ui/ references (sparse checkout without ui/; existence not verified).`:''));
