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
let count=0;
for(const file of ['docs/screen-list.md','docs/requirements-and-specification.md','doc/README.md']){
 for(const match of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){
  let href=match[1].replace(/^<|>$/g,'');if(/^(https?:|mailto:|#)/.test(href))continue;
  href=decodeURIComponent(href).split(/[?#]/)[0];if(!href)continue;
  assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(file),href)),file+' -> '+href);count++;
 }
}
console.log(`PASS ${routes.length} v2 routes, finish SVG references and ${count} document links.`);
