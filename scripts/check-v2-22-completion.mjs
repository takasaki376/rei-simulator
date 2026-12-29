import {referenceAvailableOrExternal, assertArchiveHash} from './lib/external-svg-storage.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import path from 'node:path';
// SVG ui/finish moves are intentionally not done in this sparse checkout;
// this check covers the task record and document links only.
const task='tasks/finish/v2-svg-align-22-cf_new.md';
assert.ok(referenceAvailableOrExternal(task));assert.ok(!fs.existsSync('tasks/v2-svg-align-22-cf_new.md'));
const text=fs.readFileSync(task,'utf8');
for(let i=1;i<=5;i++)assert.ok(text.includes(`[x] **N0${i}`),'N0'+i);
assert.ok(text.includes('[x] **F01')&&text.includes('[x] **F02'));
assert.ok(text.includes('追加指定によるSVG保管移動'));
assert.ok(fs.readFileSync('tasks/v2-svg-alignment-index.md','utf8').includes('(finish/v2-svg-align-22-cf_new.md)'));
assert.ok(referenceAvailableOrExternal('src/v2/screens/22-cf/Cf22Page.tsx')&&fs.existsSync('src/v2/screens/22-cf/cf22Model.ts'));
assert.ok(fs.readFileSync('src/v2/common/data/DataPages.tsx','utf8').includes('Cf22Page'));
const manifest=JSON.parse(fs.readFileSync('docs/svg-finish-moves-22-storage-2026-12-26.json','utf8')),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
assert.equal(manifest.moves.length,12);for(const m of manifest.moves){assert.ok(!fs.existsSync(m.from));assert.ok(m.to.startsWith('ui/finish/'));assertArchiveHash(m.to,m.sha256);assert.equal(m.kind,'storage-only-user-requested');if(m.preservedOriginal)assertArchiveHash(m.preservedOriginal,m.preservedOriginalSha256);}
assert.equal(fs.readdirSync('ui').filter(n=>/^22-.*\.svg$/.test(n)).length,0);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);let links=0;
for(const file of ['doc','docs','tasks'].flatMap(walk).filter(f=>f.endsWith('.md')))for(const m of fs.readFileSync(file,'utf8').matchAll(/\]\((<[^>]+>|[^)\s]+)\)/g)){const link=m[1].replace(/^<|>$/g,'').split(/[?#]/)[0];if(!/(?:22-[^/]+\.svg|v2-svg-align-22-cf_new\.md)$/.test(link))continue;assert.ok(referenceAvailableOrExternal(path.resolve(path.dirname(file),decodeURIComponent(link))),file+' -> '+link);links++;}
if(!process.argv.includes('--storage-only')){const verification=JSON.parse(fs.readFileSync('tmp/cf22-alignment/verification.json','utf8'));for(const width of [1440,480])for(const name of ['initial','unavailable'])assert.ok(verification.records.some(v=>v.name===name&&v.width===width&&v.file),name+width);}
console.log('PASS screen22: 12 storage-only SVG moves/hashes, no remaining ui files, task/index/implementation references, '+links+' document links. '+(process.argv.includes('--storage-only')?'Prior browser evidence not revalidated.':'Screenshot records checked.'));
